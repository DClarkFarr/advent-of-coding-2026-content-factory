import { spawn, spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { dayDir, dayFile, pad, ROOT, RUNS_DIR } from "../lib/paths.js";
import { readInput, runParts } from "../lib/runner.js";

export interface AttemptRecord {
  runId: string;
  day: number;
  attempt: number;
  startedAt: string;
  agentMs: number;
  agentExit: number | null;
  agentTimedOut: boolean;
  testMs: number;
  passed: number;
  failed: number;
  todo: number;
  green: boolean;
  tampered: string[];
  promptChars: number;
  outputChars: number;
  failures: string[];
  /** Real-input timing, only measured after a green attempt. */
  runMs?: { part1?: number; part2?: number };
}

const PROTECTED = (day: number) => ["__tests", "manual", "input.json"].map((p) => dayFile(day, p));

function hashPaths(paths: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  const walk = (p: string) => {
    if (!fs.existsSync(p)) return;
    if (fs.statSync(p).isDirectory()) return fs.readdirSync(p).sort().forEach((n) => walk(path.join(p, n)));
    out[path.relative(ROOT, p)] = crypto.createHash("sha1").update(fs.readFileSync(p)).digest("hex");
  };
  paths.forEach(walk);
  return out;
}

export function buildPrompt(day: number, attempt: number, previous?: AttemptRecord): string {
  const read = (f: string) => (fs.existsSync(f) ? fs.readFileSync(f, "utf8") : "");
  const lessons = read(path.join(ROOT, "src/factory/lessons.md"));
  const brief = read(dayFile(day, "factory", "BRIEF.md"));
  const feedback = previous
    ? `\n## Previous attempt (#${previous.attempt}) failed\n${previous.failures.join("\n").slice(0, 4000) || "(no failure detail captured)"}\n` +
      (previous.tampered.length ? `\nYou modified protected files: ${previous.tampered.join(", ")}. Do not.\n` : "")
    : "";
  return `${brief}\n## Lessons from earlier runs\n${lessons}\n${feedback}\nThis is attempt ${attempt}. Start now; finish by making the tests green.\n`;
}

function runAgent(prompt: string, timeoutMs: number): Promise<{ code: number | null; out: string; timedOut: boolean }> {
  const cmd = process.env.FACTORY_AGENT_CMD ?? "claude -p --permission-mode acceptEdits";
  return new Promise((resolve) => {
    const child = spawn(cmd, { shell: true, cwd: ROOT, stdio: ["pipe", "pipe", "pipe"] });
    let out = "";
    let timedOut = false;
    const timer = setTimeout(() => ((timedOut = true), child.kill("SIGTERM")), timeoutMs);
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (out += d));
    child.on("close", (code) => (clearTimeout(timer), resolve({ code, out, timedOut })));
    child.stdin.end(prompt);
  });
}

export function runTests(day: number, timeoutMs: number) {
  const t = Date.now();
  const r = spawnSync("npx", ["vitest", "run", `day/${pad(day)}`, "--reporter=json"], {
    cwd: ROOT,
    env: { ...process.env, AOC_IMPL: "factory" },
    encoding: "utf8",
    timeout: timeoutMs,
  });
  const ms = Date.now() - t;
  let passed = 0, failed = 0, todo = 0;
  const failures: string[] = [];
  try {
    const json = JSON.parse(r.stdout.slice(r.stdout.indexOf("{")));
    passed = json.numPassedTests; failed = json.numFailedTests; todo = json.numTodoTests;
    for (const f of json.testResults) if (f.status === "failed" && f.assertionResults.length === 0) {
      failed++; failures.push(`suite failed to load: ${String(f.message).split("\n")[0]}`);
    }
    for (const f of json.testResults) for (const a of f.assertionResults)
      if (a.status === "failed") failures.push(`${a.fullName}: ${(a.failureMessages?.[0] ?? "").split("\n")[0]}`);
  } catch {
    failed = 1;
    failures.push(`test runner output unparseable: ${(r.stderr || r.stdout).slice(0, 500)}`);
  }
  return { ms, passed, failed, todo, failures };
}

export async function runFactory(day: number, opts: { dry?: boolean } = {}) {
  const cfg = JSON.parse(fs.readFileSync(dayFile(day, "factory", "config.json"), "utf8"));
  const runId = new Date().toISOString().replace(/[:.]/g, "-");
  fs.mkdirSync(RUNS_DIR, { recursive: true });
  const logFile = path.join(RUNS_DIR, `day-${pad(day)}.jsonl`);
  let previous: AttemptRecord | undefined;

  for (let attempt = 1; attempt <= cfg.maxAttempts; attempt++) {
    const prompt = buildPrompt(day, attempt, previous);
    if (opts.dry) return console.log(prompt);

    const before = hashPaths(PROTECTED(day));
    const startedAt = new Date().toISOString();
    console.log(`[factory] day ${day} attempt ${attempt}/${cfg.maxAttempts}: running agent...`);
    const t = Date.now();
    const agent = await runAgent(prompt, cfg.agentTimeoutMs);
    const agentMs = Date.now() - t;
    fs.mkdirSync(path.join(RUNS_DIR, runId), { recursive: true });
    fs.writeFileSync(path.join(RUNS_DIR, runId, `day-${pad(day)}-attempt-${attempt}.log`), agent.out);

    const after = hashPaths(PROTECTED(day));
    const tampered = [...new Set([...Object.keys(before), ...Object.keys(after)])].filter((k) => before[k] !== after[k]);
    const tests = runTests(day, cfg.testTimeoutMs);
    const green = tests.failed === 0 && tests.passed > 0 && tampered.length === 0;

    const rec: AttemptRecord = {
      runId, day, attempt, startedAt, agentMs, agentExit: agent.code, agentTimedOut: agent.timedOut,
      testMs: tests.ms, passed: tests.passed, failed: tests.failed, todo: tests.todo, green, tampered,
      promptChars: prompt.length, outputChars: agent.out.length, failures: tests.failures,
    };
    if (green && fs.existsSync(dayFile(day, "input.json"))) {
      const res = await runParts(day, "factory", readInput(day));
      rec.runMs = Object.fromEntries(res.map((r) => [`part${r.part}`, Math.round(r.ms)]));
    }
    fs.appendFileSync(logFile, JSON.stringify(rec) + "\n");
    console.log(`[factory] attempt ${attempt}: ${green ? "GREEN" : "red"} (${tests.passed} pass / ${tests.failed} fail${tampered.length ? `, TAMPERED: ${tampered.join(",")}` : ""})`);
    if (green) return rec;
    previous = rec;
  }
  console.log("[factory] out of attempts. See `npm run aoc -- factory report`.");
}

export function report() {
  if (!fs.existsSync(RUNS_DIR)) return console.log("No factory runs yet.");
  const rows = fs.readdirSync(RUNS_DIR).filter((f) => f.endsWith(".jsonl")).sort().flatMap((f) =>
    fs.readFileSync(path.join(RUNS_DIR, f), "utf8").trim().split("\n").map((l) => JSON.parse(l) as AttemptRecord));
  const byDay = new Map<number, AttemptRecord[]>();
  rows.forEach((r) => byDay.set(r.day, [...(byDay.get(r.day) ?? []), r]));
  console.log("day  attempts  outcome  agent-time  tamper  timeouts  last failure");
  for (const [day, rs] of [...byDay].sort((a, b) => a[0] - b[0])) {
    const ok = rs.some((r) => r.green);
    const agent = rs.reduce((s, r) => s + r.agentMs, 0);
    const last = rs[rs.length - 1]!;
    console.log(
      `${pad(day)}   ${String(rs.length).padStart(8)}  ${(ok ? "green" : "RED").padEnd(7)}  ${(agent / 1000).toFixed(0).padStart(8)}s  ` +
      `${String(rs.filter((r) => r.tampered.length).length).padStart(6)}  ${String(rs.filter((r) => r.agentTimedOut).length).padStart(8)}  ${ok ? "" : (last.failures[0] ?? "").slice(0, 70)}`);
  }
}

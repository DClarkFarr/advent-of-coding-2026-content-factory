import { spawn } from "node:child_process";
import fs from "node:fs";
import { dayFile } from "./paths.js";
import { ROOT } from "./paths.js";

export interface Example { input: string; expected: string | number }
export interface Examples { part1: Example[]; part2: Example[] }

const PROMPT = (instructions: string) => `You are extracting test cases from an Advent of Code puzzle description.

Return ONLY a JSON object, no prose, no code fences, with this exact shape:
{"part1":[{"input":"<string>","expected":<number or string>}],"part2":[...]}

Rules:
- A test case is a worked example where the text states the FINAL ANSWER the puzzle asks for, for that part.
- "input" is the example input exactly as the program would receive it: verbatim text, newlines as \\n, no trailing newline,
  no added markers (strip ^ position markers, annotations and commentary that are not part of the input).
- "expected" is that final answer as a JSON number if numeric, else a string. Never an intermediate value.
- Use part1 for the first puzzle and part2 for "Part Two". If Part Two is not present, return "part2":[].
- If an example is reused for part 2 with a different answer, include it under part2 with the same input.
- If a worked example shows steps but no final answer for the part, skip it. Do not invent or compute answers.
- Prefer granular cases. When the text gives a per-item result for a multi-item example (e.g. each line/barcode/row has its
  own stated value and the puzzle total is their sum), emit one case per item, each with that item's own input and value,
  FIRST, in the order the text presents them. Then emit the combined example (full input, stated total) as the LAST case.
  Only split when the text states each item's value; never derive a per-item value yourself.
- Never include the user's real puzzle input.

PUZZLE TEXT:
${instructions}`;

export const debugLogPath = (day: number) => dayFile(day, "__tests", "examples.agent.log");

export class AgentError extends Error {
  constructor(msg: string, public cmd: string, public code: number | null, public stdout: string, public stderr: string) {
    super(msg);
  }
}

function runAgent(prompt: string, verbose: boolean): Promise<{ out: string; cmd: string }> {
  const cmd = process.env.FACTORY_AGENT_CMD ?? "claude -p";
  if (verbose) console.error(`[examples] cwd: ${ROOT}\n[examples] cmd: ${cmd}\n[examples] prompt: ${prompt.length} chars`);
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, { shell: true, cwd: ROOT, stdio: ["pipe", "pipe", "pipe"] });
    let out = "", err = "";
    child.stdout.on("data", (d) => { out += d; if (verbose) process.stderr.write(`[agent stdout] ${d}`); });
    child.stderr.on("data", (d) => { err += d; if (verbose) process.stderr.write(`[agent stderr] ${d}`); });
    child.on("error", (e) => reject(new AgentError(`could not start agent: ${e.message}`, cmd, null, out, err)));
    child.on("close", (code, signal) =>
      code === 0
        ? resolve({ out, cmd })
        : reject(new AgentError(`agent exited ${code ?? `by signal ${signal}`}${code === 127 ? " (command not found - set FACTORY_AGENT_CMD to the full path)" : ""}`, cmd, code, out, err)));
    child.stdin.on("error", () => {}); // agent may exit before reading the prompt
    child.stdin.end(prompt);
  });
}

export function parseExamples(text: string): Examples {
  const start = text.indexOf("{"), end = text.lastIndexOf("}");
  if (start < 0 || end < 0) throw new Error("agent returned no JSON");
  const json = JSON.parse(text.slice(start, end + 1));
  const check = (xs: unknown): Example[] => {
    if (!Array.isArray(xs)) throw new Error("part is not an array");
    return xs.map((x) => {
      if (typeof x?.input !== "string" || !(typeof x?.expected === "number" || typeof x?.expected === "string"))
        throw new Error(`bad example: ${JSON.stringify(x)}`);
      return { input: x.input.replace(/\n+$/, ""), expected: x.expected };
    });
  };
  return { part1: check(json.part1 ?? []), part2: check(json.part2 ?? []) };
}

/** Ask the agent to extract examples; returns the proposal (does not write). */
export async function proposeExamples(day: number, verbose = false): Promise<Examples> {
  const instructions = fs.readFileSync(dayFile(day, "instructions.md"), "utf8");
  const prompt = PROMPT(instructions);
  const log = (body: string) => fs.writeFileSync(debugLogPath(day), body);
  let out: string, cmd: string;
  try {
    ({ out, cmd } = await runAgent(prompt, verbose));
  } catch (e) {
    if (e instanceof AgentError) {
      log(`cmd: ${e.cmd}\nexit: ${e.code}\n\n--- stdout ---\n${e.stdout}\n\n--- stderr ---\n${e.stderr}\n`);
      const detail = (e.stderr.trim() || e.stdout.trim() || "(agent printed nothing)").slice(0, 500);
      throw new Error(`${e.message}\n  cmd: ${e.cmd}\n  output: ${detail}\n  full log: ${debugLogPath(day)}`);
    }
    throw e;
  }
  log(`cmd: ${cmd}\nexit: 0\n\n--- stdout ---\n${out}\n`);
  try {
    return parseExamples(out);
  } catch (e) {
    throw new Error(`${(e as Error).message}\n  raw agent output saved: ${debugLogPath(day)}`);
  }
}

export const examplesPath = (day: number) => dayFile(day, "__tests", "examples.json");
export const proposedPath = (day: number) => dayFile(day, "__tests", "examples.proposed.json");

export function readExamples(day: number): Examples {
  return fs.existsSync(examplesPath(day)) ? JSON.parse(fs.readFileSync(examplesPath(day), "utf8")) : { part1: [], part2: [] };
}

/** Merge: keep existing, append proposed cases not already present (same input+expected). */
export function mergeExamples(existing: Examples, proposed: Examples): Examples {
  const merge = (a: Example[], b: Example[]) => [
    ...a,
    ...b.filter((n) => !a.some((o) => o.input === n.input && String(o.expected) === String(n.expected))),
  ];
  return { part1: merge(existing.part1, proposed.part1), part2: merge(existing.part2, proposed.part2) };
}

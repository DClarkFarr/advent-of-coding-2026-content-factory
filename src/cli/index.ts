#!/usr/bin/env tsx
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import { fetchInput, fetchInstructions } from "../lib/aoc.js";
import { loadEnv, year } from "../lib/env.js";
import { dayFile, ROOT } from "../lib/paths.js";
import { readInput, runParts } from "../lib/runner.js";
import { scaffoldDay } from "../lib/scaffold.js";
import { IMPLS, type Impl } from "../lib/types.js";
import { examplesPath, mergeExamples, proposeExamples, proposedPath, readExamples } from "../lib/examples.js";
import { report, runFactory } from "../factory/loop.js";

loadEnv();

const HELP = `aoc - Advent of Code CLI   (npm run aoc -- <command>)

  init <day|all>                 scaffold day/NN (tests, manual/, factory/)
  fetch <day|all> [--input|--text]   pull instructions.md and/or input.json (needs AOC_SESSION for input)
  examples <day|all> [--write] [--verbose]   AI-extract worked examples from instructions.md (preview; --write merges into __tests/examples.json)
  run <day> [manual|factory|both] [--part 1|2]   run a solution against input.json, with timings
  test <day|all> [manual|factory] [--part 1|2] [--limit S [E]]   run tests (examples + known answers)
  bench <day> [n=20]             time each implementation over n runs
  factory <day> [--dry]          run the software factory loop for a day
  factory report                 summarize factory run telemetry
`;

const days = (a?: string) => (a === "all" ? Array.from({ length: 12 }, (_, i) => i + 1) : [Number(a)]);
const impls = (a?: string): Impl[] => (a === "manual" || a === "factory" ? [a] : IMPLS);
const [cmd, ...rest] = process.argv.slice(2);
const flag = (n: string) => rest.includes(`--${n}`);
const arg = (n: string) => { const i = rest.indexOf(`--${n}`); return i >= 0 ? rest[i + 1] : undefined; };
// Positional args: everything except flags and the values that belong to --part / --limit.
const pos: string[] = [];
let limit: string | undefined;
for (let i = 0; i < rest.length; i++) {
  const r = rest[i]!;
  if (r === "--part") i++;
  else if (r === "--limit") {
    const nums: string[] = [];
    while (nums.length < 2 && /^\d+$/.test(rest[i + 1] ?? "")) nums.push(rest[++i]!);
    if (nums.length === 0) { console.error("--limit needs a start (and optional end), e.g. --limit 2 or --limit 2 3"); process.exit(1); }
    limit = nums.join("-");
  } else if (!r.startsWith("--")) pos.push(r);
}

function checkDay(d: number) {
  if (!Number.isInteger(d) || d < 1 || d > 12) { console.error(`Invalid day. Use 1-12 or "all".`); process.exit(1); }
}

async function main() {
  switch (cmd) {
    case "init":
      for (const d of days(pos[0])) {
        checkDay(d);
        const c = scaffoldDay(d);
        console.log(`day ${d}: ${c.length ? "created " + c.join(", ") : "already scaffolded"}`);
      }
      break;
    case "fetch":
      for (const d of days(pos[0])) {
        checkDay(d);
        scaffoldDay(d);
        if (!flag("input")) {
          fs.writeFileSync(dayFile(d, "instructions.md"), await fetchInstructions(year(), d));
          console.log(`day ${d}: wrote instructions.md`);
        }
        if (!flag("text")) {
          fs.writeFileSync(dayFile(d, "input.json"), JSON.stringify(await fetchInput(year(), d), null, 2) + "\n");
          console.log(`day ${d}: wrote input.json`);
        }
      }
      break;
    case "examples":
      for (const d of days(pos[0])) {
        checkDay(d);
        console.log(`day ${d}: asking agent to extract examples...`);
        const proposed = await proposeExamples(d, flag("verbose"));
        const merged = mergeExamples(readExamples(d), proposed);
        console.log(JSON.stringify(proposed, null, 2));
        if (flag("write")) {
          fs.writeFileSync(examplesPath(d), JSON.stringify(merged, null, 2) + "\n");
          console.log(`day ${d}: merged into examples.json (${merged.part1.length} part1, ${merged.part2.length} part2)`);
        } else {
          fs.writeFileSync(proposedPath(d), JSON.stringify(proposed, null, 2) + "\n");
          console.log(`day ${d}: saved preview to __tests/examples.proposed.json. Re-run with --write to apply.`);
        }
      }
      break;
    case "run": {
      const d = Number(pos[0]); checkDay(d);
      const input = readInput(d);
      const p = arg("part");
      if (p && p !== "1" && p !== "2") { console.error("--part must be 1 or 2"); process.exit(1); }
      for (const impl of impls(pos[1])) {
        for (const r of await runParts(d, impl, input, p ? [Number(p) as 1 | 2] : [1, 2]))
          console.log(`day ${d} ${impl.padEnd(7)} part${r.part}: ${r.error ? `ERROR ${r.error}` : r.answer}  (${r.ms.toFixed(1)}ms)`);
      }
      break;
    }
    case "test": {
      const d = pos[0] === "all" ? "" : `day/${String(Number(pos[0])).padStart(2, "0")}`;
      if (d) checkDay(Number(pos[0]));
      const impl = pos[1];
      const part = arg("part");
      if (part && part !== "1" && part !== "2") { console.error("--part must be 1 or 2"); process.exit(1); }
      const r = spawnSync("npx", ["vitest", "run", ...(d ? [d] : [])], {
        cwd: ROOT, stdio: "inherit", env: { ...process.env, ...(impl ? { AOC_IMPL: impl } : {}), ...(limit ? { AOC_LIMIT: limit } : {}), ...(arg("part") ? { AOC_PART: arg("part")! } : {}) },
      });
      process.exit(r.status ?? 1);
    }
    case "bench": {
      const d = Number(pos[0]); checkDay(d);
      const n = Number(pos[1] ?? 20);
      const input = readInput(d);
      for (const impl of IMPLS) for (const part of [1, 2] as const) {
        const times: number[] = [];
        let failed = false;
        for (let i = 0; i < n && !failed; i++) {
          const [r] = await runParts(d, impl, input, [part]);
          if (r!.error) { console.log(`day ${d} ${impl} part${part}: ${r!.error}`); failed = true; } else times.push(r!.ms);
        }
        if (!failed) { times.sort((a, b) => a - b); console.log(`day ${d} ${impl.padEnd(7)} part${part}: median ${times[Math.floor(n / 2)]!.toFixed(2)}ms  min ${times[0]!.toFixed(2)}ms  max ${times[n - 1]!.toFixed(2)}ms`); }
      }
      break;
    }
    case "factory":
      if (pos[0] === "report") report();
      else { checkDay(Number(pos[0])); await runFactory(Number(pos[0]), { dry: flag("dry") }); }
      break;
    default:
      console.log(HELP);
  }
}

main().catch((e) => { console.error(e.message ?? e); process.exit(1); });

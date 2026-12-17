import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { dayFile } from "./paths.js";
import { loadSolution, readInput } from "./runner.js";
import { toPuzzleInput } from "./aoc.js";
import { IMPLS, type Impl } from "./types.js";

interface Example { input: string; expected: string | number }
interface Examples { part1: Example[]; part2: Example[] }
interface Answers { part1?: string | number; part2?: string | number }

const readJson = <T>(f: string, fallback: T): T =>
  fs.existsSync(f) ? (JSON.parse(fs.readFileSync(f, "utf8")) as T) : fallback;

/** AOC_LIMIT="2" or "2-3": 1-based, inclusive range of examples to run (per part). */
function parseLimit(): ((n: number) => boolean) | undefined {
  const m = process.env.AOC_LIMIT?.match(/^(\d+)(?:-(\d+))?$/);
  if (!m) return undefined;
  const start = Number(m[1]), end = m[2] ? Number(m[2]) : start;
  return (n) => n >= start && n <= end;
}

/**
 * One shared test suite per day, run against every implementation (manual + factory).
 * Restrict with AOC_IMPL=manual|factory.
 *  - examples.json : worked examples from the puzzle text  { part1:[{input,expected}], part2:[...] }
 *  - answers.json  : accepted real answers (regression guard)  { part1, part2 }
 */
export function describeDay(day: number) {
  const only = process.env.AOC_IMPL as Impl | undefined;
  const examples = readJson<Examples>(dayFile(day, "__tests", "examples.json"), { part1: [], part2: [] });
  const answers = readJson<Answers>(dayFile(day, "__tests", "answers.json"), {});
  const inLimit = parseLimit();
  const onlyPart = process.env.AOC_PART ? (Number(process.env.AOC_PART) as 1 | 2) : undefined;
  const hasInput = fs.existsSync(dayFile(day, "input.json"));

  for (const impl of IMPLS.filter((i) => !only || i === only)) {
    describe(`day ${day} [${impl}]`, () => {
      for (const part of [1, 2] as const) {
        if (onlyPart && part !== onlyPart) continue;
        const cases = examples[`part${part}`];
        if (cases.length === 0) it.todo(`part ${part}: add examples to __tests/examples.json`);
        cases.forEach((c, i) => {
          if (inLimit && !inLimit(i + 1)) return;
          it(`part ${part} example ${i + 1}`, async () => {
            const sol = await loadSolution(day, impl);
            const input = toPuzzleInput(0, day, c.input);
            expect(String(await (part === 1 ? sol.part1 : sol.part2)(input))).toBe(String(c.expected));
          });
        });
        const known = answers[`part${part}`];
        if (known !== undefined && hasInput && !inLimit)
          it(`part ${part} real input`, async () => {
            const sol = await loadSolution(day, impl);
            expect(String(await (part === 1 ? sol.part1 : sol.part2)(readInput(day)))).toBe(String(known));
          });
      }
    });
  }
}

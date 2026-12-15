import fs from "node:fs";
import { pathToFileURL } from "node:url";
import { dayFile, solutionPath } from "./paths.js";
import type { Answer, Impl, PuzzleInput, Solution } from "./types.js";

export function readInput(day: number): PuzzleInput {
  const f = dayFile(day, "input.json");
  if (!fs.existsSync(f)) throw new Error(`Missing ${f}. Run: npm run aoc -- fetch ${day}`);
  return JSON.parse(fs.readFileSync(f, "utf8"));
}

export async function loadSolution(day: number, impl: Impl): Promise<Solution> {
  return (await import(pathToFileURL(solutionPath(day, impl)).href)) as Solution;
}

export interface PartResult {
  part: 1 | 2;
  answer?: Answer;
  error?: string;
  ms: number;
}

export async function runParts(day: number, impl: Impl, input: PuzzleInput, parts: (1 | 2)[] = [1, 2]) {
  const sol = await loadSolution(day, impl);
  const out: PartResult[] = [];
  for (const part of parts) {
    const t = performance.now();
    try {
      const answer = await (part === 1 ? sol.part1 : sol.part2)(input);
      out.push({ part, answer, ms: performance.now() - t });
    } catch (e) {
      out.push({ part, error: (e as Error).message, ms: performance.now() - t });
    }
  }
  return out;
}

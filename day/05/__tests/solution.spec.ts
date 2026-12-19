import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { describeDay } from "../../../src/lib/testkit.js";
import { dayFile } from "../../../src/lib/paths.js";
import { loadSolution } from "../../../src/lib/runner.js";
import { toPuzzleInput } from "../../../src/lib/aoc.js";
import { IMPLS, type Impl, type PuzzleInput } from "../../../src/lib/types.js";

// Shared by manual + factory. Filter with AOC_IMPL=manual|factory.
describeDay(5);

/**
 * Extra exports each implementation must provide (beyond part1/part2):
 *   press(button: string, value: number): number     apply one button, e.g. press("[oct]", 123) === 173
 *   reachable(input: PuzzleInput, presses: number): number[]   every distinct number reachable in <= presses
 */
interface Day5Helpers {
  press: (button: string, value: number) => number;
  reachable: (input: PuzzleInput, presses: number) => number[];
}

const readJson = <T>(f: string): T => JSON.parse(fs.readFileSync(dayFile(5, "__tests", f), "utf8"));
const buttonCases = readJson<{ button: string; from: number; to: number }[]>("buttons.json");
const reach = readJson<{ buttons: string; presses: number; paths: Record<string, string> }>("reachable.json");
const parseSeq = (s: string) => s.match(/\[[^\]]+\]/g) ?? [];

async function helpers(impl: Impl): Promise<Day5Helpers> {
  const sol = (await loadSolution(5, impl)) as unknown as Partial<Day5Helpers>;
  if (typeof sol.press !== "function" || typeof sol.reachable !== "function")
    throw new Error(`day 5 [${impl}] must export press() and reachable()`);
  return sol as Day5Helpers;
}

const only = process.env.AOC_IMPL as Impl | undefined;
for (const impl of IMPLS.filter((i) => !only || i === only)) {
  describe(`day 5 helpers [${impl}]`, () => {
    describe("single button presses", () => {
      for (const c of buttonCases)
        it(`${c.button} on ${c.from} -> ${c.to}`, async () => {
          expect((await helpers(impl)).press(c.button, c.from)).toBe(c.to);
        });
    });

    describe("example combos produce each number", () => {
      for (const [n, seq] of Object.entries(reach.paths))
        it(`${n}: ${seq}`, async () => {
          const { press } = await helpers(impl);
          expect(parseSeq(seq).reduce((v, b) => press(b, v), 0)).toBe(Number(n));
        });
    });

    describe("button permutations", () => {
      const expected = Object.keys(reach.paths).map(Number).sort((a, b) => a - b);

      it("reaches exactly the example numbers within 3 presses", async () => {
        const { reachable } = await helpers(impl);
        const got = [...new Set(reachable(toPuzzleInput(0, 5, reach.buttons), reach.presses))].sort((a, b) => a - b);
        const missing = expected.filter((n) => !got.includes(n));
        const extra = got.filter((n) => !expected.includes(n));
        expect({ missing, extra }).toEqual({ missing: [], extra: [] });
      });

      it("0 presses reaches only 0", async () => {
        const { reachable } = await helpers(impl);

        const buttons = reach.buttons.slice(1);
        expect(reachable(toPuzzleInput(0, 5, buttons), 0)).toEqual([0]);
      });

      it("1 press reaches only single-button results", async () => {
        const { reachable } = await helpers(impl);
        const puzzleInput = toPuzzleInput(0, 5, reach.buttons);

        const reachableButtons = reachable(puzzleInput, 1);
        const got = [...new Set(reachableButtons)].sort((a, b) => a - b);
        expect(got).toEqual([0, 9]); // from 0: [9]->9, [*9]/[/2]/[1->9]/[oct]/[bksp] all stay 0
      });
    });
  });
}

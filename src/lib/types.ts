export type Answer = string | number;

/** Standardized puzzle input, stored in day/NN/input.json */
export interface PuzzleInput {
  year: number;
  day: number;
  fetchedAt: string;
  /** Input text with the trailing newline trimmed. */
  raw: string;
  /** raw split on newlines. */
  lines: string[];
}

export type Solver = (input: PuzzleInput) => Answer | Promise<Answer>;

/** Contract every day/NN/{manual,factory}/solution.ts must satisfy. */
export interface Solution {
  part1: Solver;
  part2: Solver;
}

export type Impl = "manual" | "factory";
export const IMPLS: Impl[] = ["manual", "factory"];

export class NotImplemented extends Error {
  constructor(what = "not implemented") {
    super(what);
    this.name = "NotImplemented";
  }
}

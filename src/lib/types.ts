export type Answer = string | number;

/** Coordinates for a location: [x, y] */
export type Coord = [number, number];

/** Reference location for coordinate puzzles */
export interface LocationRef {
  name: string;
  coord: Coord;
}

/** Standardized puzzle input, stored in day/NN/input.json */
export interface PuzzleInput {
  year: number;
  day: number;
  fetchedAt: string;
  /** Input text with the trailing newline trimmed. */
  raw: string;
  /** raw split on newlines. */
  lines: string[];
  /** Optional: target location name (e.g., "SHOVEL" for day 7) */
  targetName?: string;
  /** Optional: reference locations and their known coordinates for triangulation */
  references?: LocationRef[];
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

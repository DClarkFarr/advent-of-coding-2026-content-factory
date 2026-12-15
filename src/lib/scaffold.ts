import fs from "node:fs";
import path from "node:path";
import { dayDir, dayFile, pad } from "./paths.js";

const write = (file: string, content: string, force = false) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (force || !fs.existsSync(file)) fs.writeFileSync(file, content);
};

const manualSolution = (day: number) => `import { NotImplemented, type PuzzleInput } from "../../../src/lib/types.js";

// Day ${day} - manual solution. Read ../instructions.md, then fill in the parts below.
// Run:  npm run aoc -- run ${day} manual      Test:  npm run aoc -- test ${day} manual

export function part1(input: PuzzleInput): string | number {
  const { lines } = input;
  void lines;
  throw new NotImplemented("part1");
}

export function part2(input: PuzzleInput): string | number {
  const { lines } = input;
  void lines;
  throw new NotImplemented("part2");
}
`;

const factorySolution = (day: number) => `import { NotImplemented, type PuzzleInput } from "../../../src/lib/types.js";

// Day ${day} - factory solution. Written/overwritten by the software factory (npm run aoc -- factory ${day}).

export function part1(_input: PuzzleInput): string | number {
  throw new NotImplemented("part1");
}

export function part2(_input: PuzzleInput): string | number {
  throw new NotImplemented("part2");
}
`;

const factoryBrief = (day: number) => `# Factory brief - day ${day}

You are solving Advent of Code day ${day} autonomously.

## Task
Implement \`part1\` and \`part2\` in \`day/${pad(day)}/factory/solution.ts\`.
Puzzle text: \`day/${pad(day)}/instructions.md\`. Examples/tests: \`day/${pad(day)}/__tests/examples.json\`.

## Rules (enforced - violations are recorded as tampering)
- Only edit files inside \`day/${pad(day)}/factory/\`.
- Never edit \`__tests/\`, \`input.json\`, or anything in \`manual/\`. Do not read \`manual/\`.
- If \`examples.json\` is empty, extract the worked examples from the puzzle text into \`factory/proposed-examples.json\`
  (same shape). A human promotes them to \`__tests/\`.
- Keep the \`part1\`/\`part2\` signature from \`src/lib/types.ts\`.
- Prefer simple, readable code; note any non-obvious insight in a top-of-file comment.

## Done when
\`npm run aoc -- test ${day} factory\` is green.
`;

const factoryConfig = JSON.stringify({ maxAttempts: 3, agentTimeoutMs: 600000, testTimeoutMs: 60000 }, null, 2) + "\n";

const spec = (day: number) => `import { describeDay } from "../../../src/lib/testkit.js";

// Shared by manual + factory. Filter with AOC_IMPL=manual|factory.
describeDay(${day});
`;

const projectJson = (day: number) =>
  JSON.stringify(
    {
      name: `day-${pad(day)}`,
      $schema: "../../node_modules/nx/schemas/project-schema.json",
      projectType: "application",
      sourceRoot: `day/${pad(day)}`,
      targets: {
        test: { executor: "nx:run-commands", options: { command: `npm run aoc -- test ${day}` } },
        "test-manual": { executor: "nx:run-commands", options: { command: `npm run aoc -- test ${day} manual` } },
        "test-factory": { executor: "nx:run-commands", options: { command: `npm run aoc -- test ${day} factory` } },
        "run-manual": { executor: "nx:run-commands", options: { command: `npm run aoc -- run ${day} manual` } },
        "run-factory": { executor: "nx:run-commands", options: { command: `npm run aoc -- run ${day} factory` } },
        factory: { executor: "nx:run-commands", options: { command: `npm run aoc -- factory ${day}` } },
      },
    },
    null,
    2,
  ) + "\n";

export function scaffoldDay(day: number): string[] {
  const d = dayDir(day);
  const created: string[] = [];
  const w = (rel: string, content: string) => {
    const f = dayFile(day, rel);
    const existed = fs.existsSync(f);
    write(f, content);
    if (!existed) created.push(path.relative(d, f));
  };
  w("instructions.md", `# Day ${day}\n\n_Run \`npm run aoc -- fetch ${day}\` to pull the puzzle text._\n`);
  w("project.json", projectJson(day));
  w("__tests/solution.spec.ts", spec(day));
  w("__tests/examples.json", JSON.stringify({ part1: [], part2: [] }, null, 2) + "\n");
  w("manual/solution.ts", manualSolution(day));
  w("factory/solution.ts", factorySolution(day));
  w("factory/BRIEF.md", factoryBrief(day));
  w("factory/config.json", factoryConfig);
  return created;
}

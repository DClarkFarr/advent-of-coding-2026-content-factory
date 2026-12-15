# Factory brief - day 1

You are solving Advent of Code day 1 autonomously.

## Task
Implement `part1` and `part2` in `day/01/factory/solution.ts`.
Puzzle text: `day/01/instructions.md`. Examples/tests: `day/01/__tests/examples.json`.

## Rules (enforced - violations are recorded as tampering)
- Only edit files inside `day/01/factory/`.
- Never edit `__tests/`, `input.json`, or anything in `manual/`. Do not read `manual/`.
- If `examples.json` is empty, extract the worked examples from the puzzle text into `factory/proposed-examples.json`
  (same shape). A human promotes them to `__tests/`.
- Keep the `part1`/`part2` signature from `src/lib/types.ts`.
- Prefer simple, readable code; note any non-obvious insight in a top-of-file comment.

## Done when
`npm run aoc -- test 1 factory` is green.

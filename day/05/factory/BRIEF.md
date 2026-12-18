# Factory brief - day 5

You are solving Advent of Code day 5 autonomously.

## Task
Implement `part1` and `part2` in `day/05/factory/solution.ts`.
Puzzle text: `day/05/instructions.md`. Examples/tests: `day/05/__tests/examples.json`.

## Rules (enforced - violations are recorded as tampering)
- Only edit files inside `day/05/factory/`.
- Never edit `__tests/`, `input.json`, or anything in `manual/`. Do not read `manual/`.
- If `examples.json` is empty, extract the worked examples from the puzzle text into `factory/proposed-examples.json`
  (same shape). A human promotes them to `__tests/`.
- Keep the `part1`/`part2` signature from `src/lib/types.ts`.
- Prefer simple, readable code; note any non-obvious insight in a top-of-file comment.

## Extra exports required by `__tests/solution.spec.ts`
- `press(button: string, value: number): number` - apply one button such as `"[oct]"` or `"[1->9]"` to a value.
- `reachable(input: PuzzleInput, presses: number): number[]` - every distinct number reachable in at most `presses` presses from 0.
- `part1` should be the sum of `reachable(input, 3)`.

## Done when
`npm run aoc -- test 5 factory` is green.

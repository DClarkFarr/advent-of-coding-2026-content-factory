# Advent of Code 2026 - manual vs. software factory

12 days, each solved twice (`day/NN/manual` by hand, `day/NN/factory` by an agent loop) and judged by one shared test suite.
Node 22+, TypeScript, Nx, Vitest. New to the factory idea? Start with **[FACTORY.md](FACTORY.md)**.

## Setup

```bash
npm install
cp .env.example .env     # then set AOC_SESSION (the "session" cookie from adventofcode.com)
npm run aoc              # print help
```

`.env` is gitignored. `AOC_SESSION` is a login credential, so don't share it.

## Layout

```
day/NN/
  instructions.md        puzzle text (from the site)
  input.json             standardized input {year, day, raw, lines}   (gitignored)
  __tests/
    examples.json        worked examples:  {"part1":[{"input","expected"}], "part2":[...]}
    answers.json         your accepted real answers: {"part1": 123, "part2": 456}  (optional)
    solution.spec.ts     one suite, run against both manual and factory
  manual/solution.ts     you
  factory/               solution.ts, BRIEF.md (agent task), config.json (attempt/time budgets)
src/cli, src/lib         the CLI and helpers
src/factory              factory loop, telemetry, lessons.md
```

Every `solution.ts` exports `part1(input)` and `part2(input)`; `input` has `.raw` (text) and `.lines` (array).
The CLI is run as `npm run aoc -- <command>`. All commands accept a day `1`-`12` (some also `all`).

## Daily workflow

```bash
npm run aoc -- fetch 3 --text       # 1. refresh instructions (part 2 appears after you submit part 1)
npm run aoc -- examples 3           # 2. AI-extract worked examples (preview), review the output
npm run aoc -- examples 3 --write   #    ...then merge them into __tests/examples.json
npm run aoc -- test 3 manual        # 3. solve in day/03/manual/solution.ts until green
npm run aoc -- run 3 manual         # 4. get the real answer, submit it on the site
#                                   # 5. put accepted answers in __tests/answers.json
npm run aoc -- factory 3 --dry      # 6. preview the factory prompt...
npm run aoc -- factory 3            #    ...then let the factory attempt it
npm run aoc -- factory report       # 7. compare runs
```

## Commands

### Setup and data

```bash
npm run aoc -- init 5               # scaffold one day (idempotent; never overwrites)
npm run aoc -- init all             # scaffold days 1-12
npm run aoc -- fetch all            # instructions.md + input.json for every day
npm run aoc -- fetch 4 --text       # instructions only (public, no cookie needed; includes part 2 once unlocked)
npm run aoc -- fetch 4 --input      # input.json only
```

`fetch` overwrites `instructions.md`, so keep your notes somewhere else.

### Examples (AI-assisted)

```bash
npm run aoc -- examples 3           # agent reads instructions.md, saves __tests/examples.proposed.json, writes nothing else
npm run aoc -- examples 3 --write   # merge into examples.json (adds new cases, keeps existing ones)
npm run aoc -- examples all
```

Uses `FACTORY_AGENT_CMD` (default `claude -p`). Always skim the proposal against the puzzle text; a wrong example makes a wrong test.

### Test

Checks the worked examples, plus your real answers if `answers.json` exists.

```bash
npm run aoc -- test 2                       # both implementations
npm run aoc -- test 2 manual                # manual only  (or: factory)
npm run aoc -- test all                     # every day
npm run aoc -- test 2 manual --part 2       # part 2 only
npm run aoc -- test 2 manual --limit 2      # only example #2 (1-based, per part)
npm run aoc -- test 2 manual --limit 2 3    # examples #2 through #3, inclusive
npm run aoc -- test 2 manual --part 2 --limit 3   # flags combine
```

- `--limit` skips the real-input check in `answers.json`, so a focused run stays focused.
- A limit beyond the number of examples fails with "No test found".
- Under the hood these flags set `AOC_IMPL`, `AOC_PART` and `AOC_LIMIT`, so `AOC_IMPL=manual npx vitest run day/02` works too.

### Run on your real input

```bash
npm run aoc -- run 2 manual             # both parts, with timings
npm run aoc -- run 2 manual --part 2    # one part
npm run aoc -- run 2 both               # manual and factory side by side
npm run aoc -- bench 2 50               # median/min/max over 50 runs, each implementation and part
```

### Factory

```bash
npm run aoc -- factory 3 --dry      # print the exact prompt that would be sent, run nothing
npm run aoc -- factory 3            # loop: agent -> tests -> telemetry -> retry with failures
npm run aoc -- factory report       # per-day attempts, outcome, agent time, tamper/timeouts
```

Telemetry goes to `factory-runs/` (gitignored). Add general lessons to `src/factory/lessons.md` after reviewing failures.

### Nx

Each day is an Nx project with the same targets:

```bash
npx nx run day-05:test-manual
npx nx run day-05:test-factory
npx nx run day-05:run-manual
npx nx run day-05:factory
npx nx run-many -t test-factory
```

## Configuration (`.env`)

| Variable | Purpose |
|---|---|
| `AOC_SESSION` | session cookie, needed for `fetch` of inputs |
| `AOC_YEAR` | puzzle year (default 2026) |
| `FACTORY_AGENT_CMD` | command that reads a prompt on stdin, e.g. `claude -p --permission-mode acceptEdits`. Use the full path if `claude` isn't on your PATH. Also used by `examples`. |

## Notes

- `input.json` is gitignored: AoC asks that puzzle inputs and text not be shared. Consider keeping the repo private.
- AoC asks that AI not be used for leaderboard times; run the factory after submitting manually.

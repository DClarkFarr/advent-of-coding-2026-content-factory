# Advent of Code 2026 - manual vs. software factory

12 days, each solved twice (`day/NN/manual`, `day/NN/factory`) against one shared test suite.
Node 22+, TypeScript, Nx, Vitest. **Start with [FACTORY.md](FACTORY.md).**

```bash
npm install
cp .env.example .env              # add AOC_SESSION
npm run aoc                       # help
npm run aoc -- fetch 1 --text           # instructions.md + input.json
npm run aoc -- test 1 manual
npm run aoc -- run 1 both
npm run aoc -- factory 1 --dry    # preview the agent prompt
npm run aoc -- factory 1
npm run aoc -- factory report
npm run aoc -- examples 1 --write    # merge into examples.json
```

```
day/NN/
  instructions.md      puzzle text (from the site)
  input.json           standardized input {year, day, raw, lines}  (gitignored)
  __tests/             examples.json, answers.json, solution.spec.ts - shared by both impls
  manual/solution.ts   you
  factory/             solution.ts, BRIEF.md (agent task), config.json (budgets)
src/cli, src/lib       CLI + helpers        src/factory   loop, telemetry, lessons.md
```

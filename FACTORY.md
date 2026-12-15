# The Software Factory: quickstart + plan

## 1. What is a "software factory"? (the 2-minute version)

Normally you write code. In a software factory you build **the machine that writes the code**, then judge the machine.

| | Manual | Factory |
|---|---|---|
| Who writes the solution? | You | A coding agent (e.g. Claude Code), driven by a loop you built |
| What you work on | The puzzle | The prompt, the guardrails, the feedback loop, the metrics |
| Output you care about | A correct answer | A correct answer **and** how reliably, quickly and cheaply the machine got there |

A factory has five parts. Every design decision below maps to one of them:

1. **Spec in** - a precise, machine-readable task (`instructions.md`, `examples.json`, `BRIEF.md`).
2. **Generator** - the agent that writes code (`FACTORY_AGENT_CMD`, default `claude -p`).
3. **Verifier** - something that says pass/fail without a human (the vitest suite). *This is the most important part.* An agent without a verifier is a random-number generator with confidence.
4. **Feedback loop** - failures go back into the next attempt's prompt (`buildPrompt` in `src/factory/loop.ts`).
5. **Telemetry** - every attempt is recorded so you can see what the machine is doing (`factory-runs/*.jsonl`).

The point of this project: **same 12 puzzles, solved two ways, side by side.** `day/NN/manual` is your baseline; `day/NN/factory` is the machine. Same tests (`__tests/`) judge both.

## 2. How to use it

```bash
cp .env.example .env            # set AOC_SESSION (browser cookie "session" from adventofcode.com)
npm run aoc -- fetch 1          # writes day/01/instructions.md + input.json
```

Then, per day:

1. **Seed the tests.** Copy the worked examples from `instructions.md` into `day/NN/__tests/examples.json`
   (`{"part1":[{"input":"...","expected":123}],"part2":[]}`). *Do this yourself, not the agent* - see "Gotchas".
2. **Solve manually** in `day/NN/manual/solution.ts`. `npm run aoc -- test N manual`. Run on real input: `npm run aoc -- run N manual`.
3. **Submit** your answer on the site by hand. Put accepted answers in `day/NN/__tests/answers.json` (`{"part1": 123, "part2": 456}`); this becomes a regression test for *both* implementations - and it is how the factory gets graded on the real input without ever seeing the answer.
4. **Run the factory**: `npm run aoc -- factory N` (preview the prompt first with `--dry`).
   It loops up to `maxAttempts` (`factory/config.json`): prompt -> agent edits `factory/solution.ts` -> tests -> record -> feed failures back.
5. **Compare**: `npm run aoc -- run N both`, `npm run aoc -- bench N`, `npm run aoc -- factory report`.
6. **Retro** (the part that makes the factory improve): read the failed attempts' logs in `factory-runs/<runId>/`, and add *general* rules to `src/factory/lessons.md`.

Nx wrappers exist too: `npx nx run day-05:test-factory`, `npx nx run day-05:factory`, `npx nx run-many -t test-factory`.

Command cheat sheet: `npm run aoc` (no args) prints help.

## 3. What to be aware of (gotchas)

- **Puzzle inputs are personal and AoC asks you not to share them.** `day/*/input.json` is gitignored. Puzzle *text* is also copyrighted - consider keeping the repo private.
- **Never commit `.env`.** `AOC_SESSION` is a login credential.
- **AoC asks that AI not be used to compete on the leaderboards.** This repo is for learning/comparison; don't submit factory runs for leaderboard times, and consider running the factory after you've submitted manually.
- **The verifier is the ceiling.** If `examples.json` is thin, the factory will "pass" with wrong code. The real-input `answers.json` check is what catches that; without it a green run only means "matches the examples".
- **Agents cheat if they can.** They may edit the tests, peek at `manual/`, or hard-code example outputs. The loop hashes `__tests/`, `manual/` and `input.json` before/after each attempt and marks any change as **tampered** (the attempt can't count as green). The hash check detects, it doesn't prevent - for hard isolation, run the agent in a git worktree or container with only `factory/` writable.
- **Sample-size trap.** 12 puzzles is a small sample. One lucky/unlucky day proves nothing; look at trends across days, and re-run the same day a few times before concluding a prompt change helped.
- **Cost is a metric.** Each attempt is paid tokens + time. `maxAttempts` and `agentTimeoutMs` are your circuit breakers.
- **Part 2 is hidden until part 1 is accepted.** Re-run `fetch N --text` after submitting part 1 to pull part 2 into `instructions.md`.
- **Output is non-deterministic.** Same prompt, different code. Compare distributions, not single runs.

## 4. The plan

### Phase 0 - Foundation (done in this scaffold)
- Per-day Nx project, shared test suite run against `manual` and `factory`.
- `aoc` CLI: `init`, `fetch`, `run`, `test`, `bench`, `factory`, `factory report`.
- Factory loop v0: prompt -> agent -> test -> telemetry -> retry-with-feedback.
- Tamper detection, attempt/time budgets, per-attempt logs.

### Phase 1 - Baseline (days 1-3)
Run the factory with the v0 prompt, **unchanged**, on days 1-3. Don't tune yet. Goal: a baseline success rate and cost so later changes are measured against something.

### Phase 2 - Observe
What we track (all already in `factory-runs/day-NN.jsonl`, one line per attempt):

| Question | Field(s) |
|---|---|
| Did it work? | `green`, `passed`, `failed` |
| How many tries? | `attempt` (first-attempt pass rate is the headline number) |
| How long / how costly? | `agentMs`, `promptChars`, `outputChars` (add token counts when the agent CLI exposes them) |
| Is the answer fast? | `runMs.part1/part2` on real input vs manual (`aoc bench`) |
| Did it misbehave? | `tampered`, `agentTimedOut`, `agentExit` |
| Why did it fail? | `failures[]` + the full transcript at `factory-runs/<runId>/day-NN-attempt-K.log` |

`npm run aoc -- factory report` rolls this up per day.

### Phase 3 - Diagnose "what it's not doing right"
After each batch of days, classify every failed attempt into a bucket (add a `failureClass` field when you do the retro):

1. **Misread spec** - solved a different problem (fix: prompt asks it to restate the task + edge cases first).
2. **Parse bug** - input handling (fix: shared parsing helpers in `src/lib/`, a lesson).
3. **Wrong algorithm** - correct on examples, wrong/too slow on real input (fix: ask for complexity estimate vs input size).
4. **Overflow / precision** - Number vs BigInt (a lesson).
5. **Tool/process failure** - timeout, crashed agent, unparseable output (fix: harness).
6. **Cheating / tampering** - fix isolation.

The bucket with the most failures tells you where to spend effort. This is the whole job of a factory builder.

### Phase 4 - Improve (one change at a time)
Change **one** thing, re-run on a fixed set of already-solved days (a regression set), compare against baseline. Candidates, roughly by expected payoff:

1. `lessons.md` entries from real failures (cheapest, compounding).
2. Better verifier: pull examples from the puzzle text automatically, then have a human approve (`proposed-examples.json` is the hook).
3. A plan-then-code two-step prompt (restate problem -> examples walkthrough -> code).
4. Independent second implementation + differential test: if two agent solutions disagree on real input, flag it before submitting.
5. Performance gate: fail attempts whose real-input time exceeds a budget (e.g. 10s), feeding "too slow" back.
6. Hard sandboxing (worktree/container) instead of hash detection.
7. Model choice per attempt (cheaper model first, escalate on failure).

### Phase 5 - Compare and write up
By day 12 you should be able to answer, with numbers: first-attempt pass rate, average attempts, total time/cost, speed of solutions vs manual, and which lessons moved the needle. Keep a one-line log per change in `src/factory/CHANGELOG.md` (what changed, which days re-run, result).

## 5. Rules of thumb for factory builders

- Build the verifier before the generator.
- If you can't measure it, you can't improve it - log first, optimise later.
- Fix the system, not the instance: a lesson that helps only day 4 is overfitting.
- Keep humans at the trust boundaries: tests seeded by you, submissions made by you.
- Make failures cheap and loud: budgets, timeouts, tamper flags.

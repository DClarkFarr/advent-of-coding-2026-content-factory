# Factory lessons (included in every agent prompt)

Add short, general, imperative rules here after reviewing `npm run aoc -- factory report`.
Each lesson should come from an observed failure, not a guess. Prune ones that stop mattering.

- Read the whole puzzle text, including part 2 if present, before coding.
- Parse input defensively: trim, handle a final blank line, handle CRLF.
- Numbers can exceed 2^53 - use BigInt when sums/products may get large.
- Verify against every worked example before concluding; examples often hide edge cases.

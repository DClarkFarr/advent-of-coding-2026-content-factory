import { NotImplemented, type PuzzleInput } from "../../../src/lib/types.js";

// Day 1 - manual solution. Read ../instructions.md, then fill in the parts below.
// Run:  npm run aoc -- run 1 manual      Test:  npm run aoc -- test 1 manual

function sumValues(xs: number[]){
  return xs.reduce((acc, number) => {
    if(!acc){
      return number
    }

    return acc * number;
  })
}
function getSortedValues(lines: string[]){
  const map = new Map<string, number>();

  for(let i = 0; i < lines.length; i++){
    const line = lines[i];
    if(!line){
      continue;
    }

    map.set(line, (map.get(line) ?? 0) + 1);
    
  }

  return  Array.from(map.entries())
    .sort((a, b) => {
      return b[1] - a[1]
    })
    .map(v => Number(v[0]))
}

export function part1(input: PuzzleInput): string | number {
  const { lines } = input;
  
  const values = getSortedValues(lines).slice(0, 3)
  
  return sumValues(values)
}

export function part2(input: PuzzleInput): string | number {
  const { lines } = input;

  const values = getSortedValues(lines).slice(-3);

  return sumValues(values);
}

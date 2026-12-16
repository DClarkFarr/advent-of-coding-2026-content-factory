import { NotImplemented, type PuzzleInput } from "../../../src/lib/types.js";

// Day 2 - manual solution. Read ../instructions.md, then fill in the parts below.
// Run:  npm run aoc -- run 2 manual      Test:  npm run aoc -- test 2 manual

/*
A robot with program roygbv would travel a total distance of 11.
A robot with program vbgyor would travel a total distance of 30.
A robot with program vvvvvv would travel a total distance of 35.
*/

const BASE_STRING = "roygbv";

const getCharAtPos = (position: number) => {
  if(position === 0){
    return BASE_STRING[0];
  }
  return BASE_STRING[position % BASE_STRING.length];
};

const stepsToTargetChar = (startingPosition: number, targetCharacter: string) => {
  let stepsTaken = 1;

  let nextChar = getCharAtPos(startingPosition + stepsTaken);

  while (nextChar !== targetCharacter) {
    stepsTaken++
    nextChar = getCharAtPos(startingPosition + stepsTaken);
    if (stepsTaken > 10) {
      throw new Error("Steps taken should never get above 6");
    }
  }

  return stepsTaken;
}
function calculateDistance(line: string){
  let pos = 0;
  const chars = line.split('');

  
  chars.forEach((char) => {
    const stepsNeeded = stepsToTargetChar(pos, char);
    // console.log("at pos", pos, '(', getCharAtPos(pos), ')', 'char', char, 'was ', stepsNeeded, 'steps away');
    pos += stepsNeeded;
  })

  return pos;
}

export function part1(input: PuzzleInput): string | number {
  const { lines } = input;
  
  
  return calculateDistance(lines[0] ?? '');
}

export function part2(input: PuzzleInput): string | number {
  const { lines } = input;
  void lines;
  throw new NotImplemented("part2");
}

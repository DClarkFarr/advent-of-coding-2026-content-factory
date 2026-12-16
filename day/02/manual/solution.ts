import { NotImplemented, type PuzzleInput } from "../../../src/lib/types.js";

// Day 2 - manual solution. Read ../instructions.md, then fill in the parts below.
// Run:  npm run aoc -- run 2 manual      Test:  npm run aoc -- test 2 manual

/*
Part 1:
A robot with program roygbv would travel a total distance of 11.
A robot with program vbgyor would travel a total distance of 30.
A robot with program vvvvvv would travel a total distance of 35.
*/

/**
 * Part 2
 * The program vrvbvg could be rearranged into rvvvbg, a total distance of _33_.
 * The program groovyyoyo could be rearranged for a total distance of _55_.
 * The program roygbvroygbvroygbv could be rearranged for a total distance of _103_.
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

function reverseSortLine(line: string){
  const chars = line.split('');

  const map = Object.fromEntries(BASE_STRING.split('').reverse().map((val, index) => [val, index]))
  // console.log('got map', map);

  return chars.sort((a, b) => {
    if(a === b){
      return 0;
    }
    if(a === 'r'){
      return -1
    }
    if(b === 'r'){
      return 1
    }

    if(map[b] === undefined){
      throw new Error('map at b not found: ' + b);
    }

    if (map[a] === undefined) {
      throw new Error("map at a not found: " + a);
    }

    return map[a] - map[b];
  }).join('');
}

export function part1(input: PuzzleInput): string | number {
  const { lines } = input;
  
  
  return calculateDistance(lines[0] ?? '');
}

export function part2(input: PuzzleInput): string | number {
  const { lines } = input;

  return calculateDistance(reverseSortLine(lines[0] ?? ''));
}

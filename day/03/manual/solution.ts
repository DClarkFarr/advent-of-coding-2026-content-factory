import { NotImplemented, type PuzzleInput } from "../../../src/lib/types.js";

// Day 3 - manual solution. Read ../instructions.md, then fill in the parts below.
// Run:  npm run aoc -- run 3 manual      Test:  npm run aoc -- test 3 manual


function linesToGrid(lines: string[]){
  return lines.map((line) => line.split(''))
}

function spliceGrid(fullGrid: string[][], y1: number, x1: number, x2: number): string[][] | null{
  const size = x2-x1;
  const y2 = y1 + size;

  if(y2 >= fullGrid.length){
    // console.log('splice grid aborted', {x1, x2, y1, y2, size, gridLength: fullGrid.length})
    return null;
  }

  const rows = fullGrid.slice(y1, y2 + 1);

  return rows.map((row) => row.slice(x1, x2 + 1));
}

function isSquareGrid(grid: string[][]){
  const getEnds = <T>(line: T[]): [T, T] => {
    return [line[0] as T, line[line.length -1] as T];
  }

  const corners = getEnds(grid).flatMap((line) => {
    return getEnds(line);
  });

  return corners.every((c) => c === '#');

}

function countMatchesOnLine(grid: string[][], gridRow: number){
  let matches = 0;

  const line = grid[gridRow];
  if(!line){
    throw new Error('could not find grid line at position ' + gridRow)
  }

  const matchedIndexes = [...line].map((char, index) => char === '#' ? index : null).filter((v) => v !== null);


  while(matchedIndexes.length > 1){
    const x1 = matchedIndexes.shift() as number;

    for(let i = 0; i < matchedIndexes.length; i++){
      const x2 = matchedIndexes[i] as number;
      const subGrid = spliceGrid(grid, gridRow, x1, x2);

      if(!subGrid){
        continue;
      }
      const isSquare = isSquareGrid(subGrid);

      if(isSquare){
        matches++;
      }
      // console.log({
      //   gridRow,
      //   x1, x2,
      //   isSquare,
      // }, 'got sub grid', subGrid);
    }
  }

  return matches;
}

function countSquaresInGrd(grid: string[][]){
  // console.log('got grid', grid);

  let matches = 0;
  for(let i = 0; i < grid.length - 1; i++){
    matches += countMatchesOnLine(grid, i);
  }

  return matches;
}

export function part1(input: PuzzleInput): string | number {
  const { lines } = input;
  
  return countSquaresInGrd(linesToGrid(lines));
}

export function part2(input: PuzzleInput): string | number {
  const { lines } = input;
  void lines;
  throw new NotImplemented("part2");
}

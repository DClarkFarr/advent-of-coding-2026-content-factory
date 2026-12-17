import { NotImplemented, type PuzzleInput } from "../../../src/lib/types.js";

// Day 3 - manual solution. Read ../instructions.md, then fill in the parts below.
// Run:  npm run aoc -- run 3 manual      Test:  npm run aoc -- test 3 manual


function linesToGrid(lines: string[]){
  return lines.map((line) => line.split(''))
}

function sliceGrid(fullGrid: string[][], y1: number, x1: number, y2: number, x2: number): string[][] | null{
  const rows = fullGrid.slice(y1, y2 + 1);
  return rows.map((row) => row.slice(x1, x2 + 1));
}

type Coord = {
  x: number;
  y: number;
}

function lineToIndexes(line: string[]){
  return line
    .map((char, index) => (char === "#" ? index : null))
    .filter((v) => v !== null) as number[];
}

function gridMatchesToCoordinates(grid: string[][], yOffset = 0, xOffset = 0){

  const pairs: Coord[] = [];

  for(let y = 0; y < grid.length; y++){
    const lineMatchedIndexes = lineToIndexes(grid[y] as string[]);

    for(let xi = 0; xi < lineMatchedIndexes.length; xi++){
      const x = lineMatchedIndexes[xi] as number;

      pairs.push({
        y: y + yOffset,
        x: x + xOffset,
      })
    }
  }

  return pairs;
}

function isValidX2(grid: string[][], x1: Coord, x2: Coord){
  const xOffset = x2.x - x1.x;
  const yOffset = x2.y - x1.y;

  return xOffset + yOffset <= grid.length;
}

function getX2Coordinates(grid: string[][], gridRow: number, x1: number){
  const gridToSearchForX2 = sliceGrid(grid, gridRow, x1 + 1, (grid[0] as string[]).length - 1, grid.length - 1);
  if(!gridToSearchForX2){
    return [];
  }

  return gridMatchesToCoordinates(gridToSearchForX2, gridRow, x1 + 1).filter((x2) => isValidX2(grid, {y: gridRow, x: x1}, x2));
}

function getPossibleFirstCornersOnLine(line: string[]){
  const matched = line
    .map((char, index) => (char === "#" ? index : null))
    .filter((v, index) => v !== null && index < line.length - 1) as number[];

  return matched;
}

function coordIsTree(grid: string[][], coord: Coord){
  return grid?.[coord.y]?.[coord.x] === '#';
}

function isValidTrueSquare(grid: string[][], x1: Coord, x2: Coord) {
  const xOffset = x2.x - x1.x;
  const yOffset = x2.y - x1.y;

  const y1: Coord = { y: x1.y + xOffset, x: x1.x };
  const y2: Coord = { y: x2.y + xOffset, x: x2.x };

  const valid =  yOffset === 0 && coordIsTree(grid, y1) && coordIsTree(grid, y2);
  // console.log("isValidTrueSquare", grid, {
  //   x1,
  //   x2,
  //   y1,
  //   y2,
  //   xOffset,
  //   yOffset,
  //   valid,
  // });

  return valid;
}

function isValidSquare(grid: string[][], x1: Coord, x2: Coord){

  const yOffset = x2.y - x1.y;
  const xOffset = x2.x - x1.x;

  const y1: Coord = { y: x1.y + xOffset, x: x1.x - yOffset};
  const y2: Coord = { y: x2.y + xOffset, x: x2.x - yOffset};

  const valid = coordIsTree(grid, y1) && coordIsTree(grid, y2);

  // console.log("isValidSquare", grid, {
  //   x1,
  //   x2,
  //   y1,
  //   y2,
  //   yOffset,
  //   xOffset,
  //   valid,
  // });

  return valid;

}
function countMatchesOnLine(grid: string[][], gridRow: number, isTrueSquare = false){
  let matches = 0;

  const line = grid[gridRow];
  if(!line){
    throw new Error('could not find grid line at position ' + gridRow)
  }

  const matchedIndexes = getPossibleFirstCornersOnLine(line)

    
  for(let i = 0; i < matchedIndexes.length; i++){
    const x1 = matchedIndexes[i] as number;
    const x2Coordinates = getX2Coordinates(grid, gridRow, x1);

    for(let j = 0; j < x2Coordinates.length; j++){
      const x2Coord = x2Coordinates[j] as Coord;
      const valid = isTrueSquare
        ? isValidTrueSquare(grid, { y: gridRow , x: x1}, x2Coord)
        : isValidSquare(grid, { y: gridRow, x: x1 }, x2Coord);

      if (valid) {
        matches++;
      }
    }
    // console.log("got", x2Coordinates, "from", { grid, gridRow, x1 });
  }

  return matches;
}

function countSquaresInGrd(grid: string[][], isTrueSquare = false){
  // console.log('got grid', grid);

  let matches = 0;
  for(let i = 0; i < grid.length - 1; i++){
    matches += countMatchesOnLine(grid, i, isTrueSquare);
  }

  return matches;
}

export function part1(input: PuzzleInput): string | number {
  const { lines } = input;
  
  return countSquaresInGrd(linesToGrid(lines), true);
}

export function part2(input: PuzzleInput): string | number {
  const { lines } = input;
  return countSquaresInGrd(linesToGrid(lines));
}

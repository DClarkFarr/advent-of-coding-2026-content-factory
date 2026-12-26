import { NotImplemented, type PuzzleInput } from "../../../src/lib/types.js";

// Day 6 - manual solution. Read ../instructions.md, then fill in the parts below.
// Run:  npm run aoc -- run 6 manual      Test:  npm run aoc -- test 6 manual

class Matrix {
  map: Map<number, number[]>;
  corners: number[];

  // corner > { [node]: distance}
  bfs: Map<number, Map<number, number>>;

  constructor() {
    this.map = new Map();
    this.corners = [];

    this.bfs = new Map();
  }

  addConnection(id1: number, id2: number) {
    if (isNaN(id1) || isNaN(id2)) {
      throw new Error(
        "Add connection must be given numbers. Given: " + id1 + " and " + id2,
      );
    }

    this.setKeyValue(id1, id2);
    this.setKeyValue(id2, id1);
  }

  setKeyValue(key: number, value: number) {
    if (!this.map.has(key)) {
      this.map.set(key, [value]);
    } else {
      this.map.get(key)?.push(value);
    }
  }

  findCorners() {
    const corners: number[] = [];
    for (const [key, values] of this.map.entries()) {
      if (values.length === 2) {
        corners.push(key);
      }
    }

    return corners;
  }

  applyCorners() {
    this.corners = this.findCorners();
  }

  applyBfs() {
    for (const cell of this.map.keys()) {
      this.calculateBfsForCell(cell);
    }
  }

  calculateBfsForCell(cell: number) {
    const visited = new Set<number>();
    visited.add(cell);
    let queue: { node: number; level: number }[] = [{ node: cell, level: 1 }];
    let count = 0;

    // node     distance
    const distanceMap = new Map<number, number>();
    distanceMap.set(cell, 1);

    while (queue.length) {
      count++;
      if (count >= this.map.size + 1) {
        console.log("count", count, "hit", this.map.size);
        break;
      }
      const queued = queue.shift();
      if (!queued) {
        throw new Error("Invalid node: " + queued);
      }

      const neighbors = this.map.get(queued.node) as number[];

      // console.log('while',count, 'node', node, 'neighbors', neighbors, 'order', order)
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push({ node: neighbor, level: queued.level + 1 });
          distanceMap.set(neighbor, queued.level + 1);
        }
      }
    }

    // console.log('got distanceMap', distanceMap, 'for corner', corner);

    this.bfs.set(cell, distanceMap);
  }

  findCenter() {
    // node -> totalCornerCount
    // map the greatest distance of every node to it's farthest corner
    const map = new Map<number, number>();

    for (const node of this.map.keys()) {
      const distances: number[] = [];

      for (const corner of this.corners) {
        const distanceMap = this.bfs.get(corner);
        if (!distanceMap) {
          throw new Error(
            "could not find bfs distanceMap for corner: " + corner,
          );
        }

        const orderPos = distanceMap.get(node) || 0;
        if (orderPos < 1) {
          throw new Error(
            "node: " + node + " not found in corner order: " + corner,
          );
        }

        distances.push(orderPos);
      }
      map.set(node, Math.max(...distances));
    }

    const arr = Array.from(map.entries());
    arr.sort((a, b) => {
      return a[1] - b[1];
    });

    // console.log('got arr', arr, 'and corners', this.corners)
    // center will have the least distance to every corner
    return arr[0]?.[0] as number;
  }

  toGrid(cornerIndex = 0, rotate = false) {
    const chosenCorner = this.corners.at(cornerIndex);
    if (chosenCorner === undefined) {
      throw new Error(
        `Could not create grid. Corner not found: ${chosenCorner} at index: ${cornerIndex}`,
      );
    }

    const otherCornerTuples = this.corners
      .filter((c) => c !== chosenCorner)
      .map((c) => [c, this.bfs.get(chosenCorner)?.get(c)] as [number, number])
      .sort((a, b) => {
        return a[1] - b[1];
      });

    const gridSize = Math.sqrt(this.map.size);
    const grid = new Grid(gridSize);

    // set top left corner
    grid.setCell(chosenCorner, 10, 20);

    // get furthest corner
    const furthest = otherCornerTuples.pop();
    if (!furthest) {
      throw new Error("furtest corner not found");
    }

    grid.setCell(furthest[0], 10 + gridSize - 1, 20 + gridSize - 1);

    if (rotate) {
      otherCornerTuples.reverse();
    }

    const topRight = otherCornerTuples.shift();
    const bottomLeft = otherCornerTuples.shift();

    if (!topRight || !bottomLeft) {
      throw new Error("did not find initial corners");
    }

    grid.setCell(topRight[0], 10, 20 + gridSize - 1);
    grid.setCell(bottomLeft[0], 10 + gridSize - 1, 20);

    const cornerCoords = grid.calculateCorners();

    const visited = Array.from(grid.cellMap.values()).map((v) => v?.node).filter(Boolean)
    const queue: {from: number, to: number}[] = [];

    //preload queue
    this.map.get(chosenCorner)?.forEach((node) => {
      queue.push({from: chosenCorner, to: node})
    })

    // do the loop
    let count = 0;
    while(queue.length){
      if( count > this.map.size){
        throw new Error('While loop exceeded max repetitions');
      }
      count++;

      const shifted = queue.shift();

      if(!shifted){
        console.log('empty shifted');
        break;
      }

      visited.push(shifted.to);

      // all from to bfs maps
      const fromCoordsMap = this.bfs.get(shifted.from);
      const toCoordsMap = this.bfs.get(shifted.to)

      if(!fromCoordsMap || !toCoordsMap){
        throw new Error('Empty from or to coords');
      }

      // get just the corner distances
      const fromCoords = Array.from(Object.entries(cornerCoords) as [keyof Corners, number][]).reduce((acc, [pos, node]) => {
        return {...acc, [pos]: fromCoordsMap.get(node) as number};
      }, {} as Record<keyof Corners, number>);

      const toCoords = Array.from(Object.entries(cornerCoords) as [keyof Corners, number][]).reduce((acc, [pos, node]) => {
        return {...acc, [pos]: toCoordsMap.get(node) as number};
      }, {} as Record<keyof Corners, number>);

      const cornerKeys = ['topLeft', 'topRight', 'bottomLeft', 'bottomRight'] as (keyof Corners)[];

      // fixture out how corners are changing
      // there's a pattern of right-left, it's always the inverse for top and bottom or for left to right.
      // so just see what the top is doing, to decide if moving left or right.
      const movement = cornerKeys.reduce((acc, key) => {
        return {...acc, [key]: toCoords[key] - fromCoords[key]}
      }, {} as Record<keyof Corners, number>)

      // console.log('got coords', shifted.from, fromCoords, 'to', shifted.to, toCoords, '=', movement);
      
      let direction: 'down' | 'left' | 'unknown' = 'unknown';
      const tops = movement.topLeft - movement.topRight;
      

      if(tops === 2){
        direction = 'left';
      }else if(tops == 0){
        direction = 'down';
      }

      if(direction === 'unknown'){
        throw new Error(`Failed to get direction from ${shifted.from} to ${shifted.to}: ${direction}`)
      }

      // console.log('got coords', shifted.from, 'to', shifted.to, '=', movement, '/', direction);
      const prevCell = grid.cellMap.get(shifted.from);
      if(!prevCell){
        throw new Error('Prev cell was not set');
      }
      grid.setCell(shifted.to, prevCell.y + (!!tops ? 0 : 1), prevCell.x + (!!tops ? 1 : 0))

      const neighbors = this.map.get(shifted.to) ?? [];

      neighbors.forEach((neighbor) => {
        if(visited.includes(neighbor)){
          return;
        }
        visited.push(neighbor);
        queue.push({from: shifted.to, to: neighbor})
      })

    }
    

    return grid;
  }
}

type GridCell = { node: number; y: number; x: number }

type Corners = {
  topLeft: number;
  topRight: number;
  bottomLeft: number;
  bottomRight: number;
}

class Grid {
  size: number;
  cellMap: Map<number, GridCell | undefined>;

  constructor(size: number) {
    this.size = size;

    this.cellMap = this.initCellMap();
  }

  initCellMap() {
    const cells = this.size * this.size;

    const map = new Map<
      number,
      { node: number; y: number; x: number } | undefined
    >();

    for (let i = 1; i < cells + 1; i++) {
      map.set(i, undefined);
    }

    return map;
  }

  setCell(node: number, y: number, x: number) {
    this.cellMap.set(node, { node, y, x });
  }

  calculateCorners(): Corners {
    let topLeft: number = 0;
    let topRight: number = 0;
    let bottomLeft: number = 0;
    let bottomRight: number = 0;

    const minY = 10;
    const minX = 20;

    this.cellMap.forEach((value) => {
      if (!value) {
        return;
      }
      const { node, y, x } = value;
      if (x === minX) {
        // left
        if (y === minY) {
          // top
          topLeft = node;
        } else {
          bottomLeft = node;
        }
      } else {
        // right
        if (y === minY) {
          topRight = node;
        } else {
          bottomRight = node;
        }
      }
    });

    return {
      topLeft,
      topRight,
      bottomLeft,
      bottomRight,
    };
  }


  toGridCells(){
    const values = Array.from(this.cellMap.values())

    assertIsPopulatedGridCellArray(values);
    

    values.sort((a, b) => {
      const yDiff = a.y - b.y;
      const xDiff = a.x - b.x;

      if(yDiff === 0){
        return xDiff
      }

      return yDiff;
    });

    return values;
  }

  toYXGrid(){
    const values = this.toGridCells();

    const map: Record<number, Record<number, number>>  = {}
    values.forEach((value) => {
      if(!map[value.y]){
        map[value.y] = {}
      }

      const yCell = map[value.y];
      if(yCell){
        yCell[value.x] = value.node;
      }
    })

    return map;
  }

  to3dArray(){
    const values = this.toGridCells();

    // console.log('sorted values', values);

    const arrayGrid: number[][] = [];

    while(values.length){
      const spliced = values.splice(0, this.size)
      arrayGrid.push(spliced.map((v) => v.node))
    }

    return arrayGrid;
  }

  cellToCoordsString(cell: number){
    const coords = this.cellMap.get(cell);
    if(!coords){
      return '';
    }

    return [coords.y, coords.x].join();
  }
}


function assertIsPopulatedGridCellArray(values: (GridCell | undefined)[]): asserts values is GridCell[] {
  if( values.some((v) => v === undefined)){
    throw new Error('Cannot cconvert cell map to 3d array')
  }
}

function linesToAdjacencyList(lines: string[]) {
  const matrix = new Matrix();

  for (const line of lines) {
    const [id, connectionsStr] = line.split("-");
    const connections = connectionsStr?.split(",") as string[];

    // console.log('got', id, 'and', connections, 'from', line);

    if (!id) {
      throw new Error("ID not found for line: " + line);
    }

    for (const connection of connections) {
      matrix.addConnection(Number(id), Number(connection));
    }
  }

  return matrix;
}

export function part1(input: PuzzleInput): string | number {
  const { lines } = input;
  const matrix = linesToAdjacencyList(lines);
  matrix.applyCorners();
  matrix.applyBfs();

  const center = matrix.findCenter();

  console.log('got center', center);

  return center;
}

export function part2(input: PuzzleInput): string | number {
  const { lines } = input;
  const matrix = linesToAdjacencyList(lines);
  matrix.applyCorners();
  matrix.applyBfs();

  const grid = matrix.toGrid(1);

  return grid.cellToCoordsString(7);
}

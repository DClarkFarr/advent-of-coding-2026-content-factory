import { NotImplemented, type PuzzleInput } from "../../../src/lib/types.js";

// Day 6 - manual solution. Read ../instructions.md, then fill in the parts below.
// Run:  npm run aoc -- run 6 manual      Test:  npm run aoc -- test 6 manual

class Matrix {
  map: Map<number, number[]>
  corners: number[];

  // corner > { [node]: distance}
  bfs: Map<number, Map<number, number>>

  constructor(){
    this.map = new Map();
    this.corners = [];

    this.bfs = new Map();
  }

  addConnection(id1: number, id2: number){
    if(isNaN(id1) || isNaN(id2)){
      throw new Error('Add connection must be given numbers. Given: ' + id1 + ' and ' + id2)
    }

    this.setKeyValue(id1, id2);
    this.setKeyValue(id2, id1);
  }

  setKeyValue(key: number, value: number){
    if(!this.map.has(key)){
      this.map.set(key, [value])
    }else{
      this.map.get(key)?.push(value)
    }
  }

  findCorners(){
    const corners: number[] = [];
    for (const [key, values] of this.map.entries()){
      if(values.length === 2){
        corners.push(key);
      }
    }

    return corners;
  }

  applyCorners(){
    this.corners = this.findCorners();
  }

  applyBfs(){
    for(const corner of this.corners){
      this.calculateBfsForCorner(corner)
    }
  }

  calculateBfsForCorner(corner: number){
    const visited = new Set<number>()
    visited.add(corner);
    let queue: {node: number, level: number}[] = [{node: corner, level: 1}];
    let count = 0;
    
    // node     distance
    const distanceMap = new Map<number, number>();
    distanceMap.set(corner, 1);

    while( queue.length ){
      count++;
      if( count >= this.map.size + 1){
        console.log('count', count, 'hit', this.map.size);
        break;
      }
      const queued = queue.shift();
      if (!queued) {
        throw new Error("Invalid node: " + queued);
      }
      
      const neighbors = this.map.get(queued.node) as number[];

      // console.log('while',count, 'node', node, 'neighbors', neighbors, 'order', order)
      for(const neighbor of neighbors){
        if(!visited.has(neighbor)){
          visited.add(neighbor);
          queue.push({node: neighbor, level: queued.level + 1});
          distanceMap.set(neighbor, queued.level + 1);
        }
      }
    }

    // console.log('got distanceMap', distanceMap, 'for corner', corner);

    this.bfs.set(corner, distanceMap);
  }

  findCenter(){

    // node -> totalCornerCount
    const map = new Map<number, number>();

    for(const node of this.map.keys()){
      const distances: number[] = [];

      if(this.bfs.has(node)){
        // it's a corner
        continue;
      }

      for(const corner of this.corners){
        const distanceMap = this.bfs.get(corner);
        if(!distanceMap){
          throw new Error('could not find bfs distanceMap for corner: ' + corner);
        }

        const orderPos = distanceMap.get(node) || 0
        if(orderPos < 1){
          throw new Error('node: ' + node + ' not found in corner order: ' + corner)
        }

        distances.push(orderPos);
      }  
      map.set(node, Math.max(...distances));
    }

    const arr = Array.from(map.entries())
    arr.sort((a, b) => {
      return a[1] - b[1]
    })

    // console.log('got arr', arr, 'and corners', this.corners)
    return arr[0]?.[0] as number;
  }


  toGrid(cornerIndex = 0, rotate = false){
    const chosenCorner = this.corners.at(cornerIndex);
    if(chosenCorner === undefined){
      throw new Error(`Could not create grid. Corner not found: ${chosenCorner} at index: ${cornerIndex}`)
    }

    const otherCornerTuples = this.corners
      .filter((c) => c !== chosenCorner)
      .map((c) => ([c, this.bfs.get(chosenCorner)?.get(c)] as [number, number] ))
      .sort((a, b) => {
        return a[1] - b[1]
      });
    
    const gridSize = Math.sqrt(this.map.size);
    const grid = new Grid(gridSize);

    // set top left corner
    grid.setCell(chosenCorner, 10, 20);

    // get furthest corner
    const furthest = otherCornerTuples.pop();
    if(!furthest){
      throw new Error('furtest corner not found');
    }

    grid.setCell(furthest[0], 10 + gridSize - 1, 20 + gridSize - 1);

    if(rotate){
      otherCornerTuples.reverse();
    }

    const topRight = otherCornerTuples.shift();
    const bottomLeft = otherCornerTuples.shift();

    if(!topRight || !bottomLeft){
      throw new Error('did not find initial corners');
    }

    grid.setCell(topRight[0], 10, 20 + gridSize - 1);
    grid.setCell(bottomLeft[0], 10 + gridSize - 1, 20);

    const cornerCoords = grid.calculateCorners();

    console.log("corners", cornerCoords, grid);

    const getSquareToTheLeft = (currentCell: number) => {
      // unmapped neighbors
      const neighbors = this.map.get(currentCell)
        ?.filter((node) => !grid.cellMap.get(node))
        ?.map(((node) => ({
          node,
          topRight: this.bfs.get(chosenCorner)?.get(cornerCoords.topRight),
          bottomLeft: this.bfs.get(chosenCorner)?.get(cornerCoords.bottomLeft),
          bottomRight: this.bfs.get(chosenCorner)?.get(cornerCoords.bottomRight),
        })));

      // NOTE TO SELF
      // WE NEED TO DO A BFS SEARCH FOR EVERY CELL
      console.log('got neighbors', neighbors);
    }
    // build top row
    let found = getSquareToTheLeft(cornerCoords.topLeft);
    let fCount = 0;
    while(found){
      fCount++;
      if(fCount > gridSize){
        throw new Error('grid never broke');
      }

    }

    


    for(let row = 1; row < gridSize; row++){
      
    }
  }
}

class Grid {
  size: number;
  cellMap: Map<number, { node: number, y: number; x: number } | undefined>;

  constructor(size: number) {
    this.size = size;

    this.cellMap = this.initCellMap();
  }

  initCellMap() {
    const cells = this.size * this.size;

    const map = new Map<number, { node: number; y: number; x: number } | undefined>();

    for (let i = 1; i < cells + 1; i++) {
      map.set(i, undefined);
    }

    return map;
  }

  setCell(node: number, y: number, x: number) {
    this.cellMap.set(node, { node, y, x });
  }

  calculateCorners(){
    let topLeft: number = 0;
    let topRight: number = 0;
    let bottomLeft: number = 0;
    let bottomRight: number = 0;

    const minY = 10;
    const minX = 20;

    this.cellMap.forEach((value) => {
      if(!value){
        return;
      }
      const { node, y, x } = value;
      if(x === minX){
        // left
        if(y === minY){
          // top
          topLeft = node;
        }else{
          bottomLeft = node;
        }
      }else{
        // right
        if(y === minY){
          topRight = node;
        }else{
          bottomRight = node;
        }
      }
    })

    return {
      topLeft,
      topRight,
      bottomLeft,
      bottomRight,
    }

  }
}

function linesToAdjacencyList(lines: string[]){
  const matrix = new Matrix();

  for(const line of lines){
    const [id, connectionsStr] = line.split('-')
    const connections = connectionsStr?.split(',') as string[];

    // console.log('got', id, 'and', connections, 'from', line);

    if(!id){
      throw new Error('ID not found for line: ' + line);
    }

    for(const connection of connections){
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

  return center;
}


export function part2(input: PuzzleInput): string | number {
  const { lines } = input;
  const matrix = linesToAdjacencyList(lines);
  matrix.applyCorners();
  matrix.applyBfs();

  const grid = matrix.toGrid(1);

}

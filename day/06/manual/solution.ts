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
  const grid = linesToAdjacencyList(lines);
  grid.applyCorners();
  grid.applyBfs();

  const center = grid.findCenter();

  return center;
}


export function part2(input: PuzzleInput): string | number {
  const { lines } = input;
  void lines;
  throw new NotImplemented("part2");
}

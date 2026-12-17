import { NotImplemented, type PuzzleInput } from "../../../src/lib/types.js";

// Day 4 - manual solution. Read ../instructions.md, then fill in the parts below.
// Run:  npm run aoc -- run 4 manual      Test:  npm run aoc -- test 4 manual

const MAX_LENGTH = 10;

function getCharKnownIndexes(chars: string[], char: string){
  const indexes: number[] = [];

  let idx = chars.indexOf(char);
  while(idx !== -1){
    indexes.push(idx);
    idx = chars.indexOf(char, idx + 1);
  }

  return indexes;
}

type CharRepeatMatch = {
  offset: number;
};

type CharData = {
  char: string;
  occurrences: number[];
  offsets: number[]
}

function sortCharDataArray(arr: CharData[]){
  return arr.sort((a, b) => {
    const mina = Math.min(...a.offsets);
    const minb = Math.min(...b.offsets);

    return mina - minb;
  })
}
function mapCharPositionsForPatternLength(chars: string[], patternLength: number){
  const uniqueChars = getUniqueChars(chars);

  const possibleRepeats = Math.ceil(MAX_LENGTH / patternLength);

  const allChars: CharData[] = [];

  for (let ui = 0; ui < uniqueChars.length; ui++) {
    const uchar = uniqueChars[ui] as string;
    const charKnownIndexes = getCharKnownIndexes(chars, uchar);

    const charData: CharData = {
      char: uchar,
      occurrences: charKnownIndexes,
      offsets: [],
    };

    allChars.push(charData);

    for (let offset = 0; offset < possibleRepeats + 1; offset++) {
      if(patternLength === 5){
        console.log('pl5 checking', uchar, 'against offset', offset, 'against known indexes', charKnownIndexes)
      }
      if (
        charKnownIndexes.every((idx) => {
          const val = (idx - offset) % patternLength === 0;
          
          return val
        })
      ) {
        charData.offsets.push(offset);
      }
    }

    if(patternLength === 5){
      console.log('at 5, we found', allChars)
    }
  }

  

  return allChars.every(ac => ac.offsets.length > 0) ? sortCharDataArray(allChars) : false;
}

function getUniqueChars(chars: string[]){
  return Array.from(new Set(chars.filter((char) => char !== "?")));
}
function findShortestRepeatingPattern(line: string){
  const chars = line.split('');
  const uniqueChars = getUniqueChars(chars);
  console.log('got unique chars', uniqueChars, 'from', line);
  const minSteps = uniqueChars.length;
  const maxSteps = MAX_LENGTH;

  for(let steps = minSteps; steps < maxSteps + 1; steps++){
    const resolvedChars = mapCharPositionsForPatternLength(chars, steps);
    
    console.log('resolved chars for steps:', steps, 'found:', !!resolvedChars)
    if(resolvedChars){
      // resolvedChars.map(console.log);
      // console.log('step', steps, 'got resolved chars', JSON.stringify(resolvedChars));

      // build the pattern;

      const seedArray = Array.from<string>({length: steps}).fill('?');
      resolvedChars.forEach((resolvedChar) => {
        let placed = false;
        for(let m = 0; m < resolvedChar.offsets.length; m++){
          const offset = resolvedChar.offsets[m];
          if (offset === undefined) {
            throw new Error("Match not found");
          }

          if(seedArray[offset] !== '?'){
            console.log(resolvedChar.char, 'couldnt be placed in seed array', seedArray, 'because offset', offset, 'was taken. Trying again');
            continue;
          }

          seedArray[offset] = resolvedChar.char;
          placed = true;
          break;
        }
      })

      if(seedArray.indexOf('?') === -1){
        console.log('returning final seed array', seedArray)
        return seedArray;
      }
    }
  }

  console.log('line', line, 'found no pattern');
  return [];
}

export function part1(input: PuzzleInput): string | number {
  const { lines } = input;
  let totalInstructions = 0;
  lines.forEach((line) => {
    totalInstructions += findShortestRepeatingPattern(line).length;
  })

  return totalInstructions;
}

export function part2(input: PuzzleInput): string | number {
  const { lines } = input;
  void lines;
  throw new NotImplemented("part2");
}

import { NotImplemented, type PuzzleInput } from "../../../src/lib/types.js";

// Day 4 - manual solution. Read ../instructions.md, then fill in the parts below.
// Run:  npm run aoc -- run 4 manual      Test:  npm run aoc -- test 4 manual
// o??v???y
// ovyvoovy
// o?yv?o?y

// oy?
// vy?
// oy

function getCharKnownIndexes(chars: string[], char: string) {
  const indexes: number[] = [];

  let idx = chars.indexOf(char);
  while (idx !== -1) {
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
  offsets: number[];
};

function sortCharDataArray(arr: CharData[]) {
  return arr.sort((a, b) => {
    const mina = Math.min(...a.offsets);
    const minb = Math.min(...b.offsets);

    return mina - minb;
  });
}

function getUniqueIndexMap(
  indexesMap: Map<string, number[]>,
  patternLength: number,
) {
  const uniqueIndexesMap = new Map<number, Map<string, number[]>>();

  const addUniqueIndexMapValue = (
    offset: number,
    char: string,
    index: number,
  ) => {
    const offsetMap = uniqueIndexesMap.get(offset);
    if (!offsetMap) {
      uniqueIndexesMap.set(
        offset,
        new Map<string, number[]>([[char, [index]]]),
      );
    } else {
      const indexes = offsetMap.get(char);
      if (!indexes) {
        offsetMap.set(char, [index]);
      } else {
        offsetMap.set(char, [...indexes, index]);
      }
    }
  };

  for (const [char, indexes] of indexesMap) {
    for (const index of indexes) {
      // (index / x) + offset = patternLength
      if (index < patternLength) {
        addUniqueIndexMapValue(0, char, index);
      } else {
        addUniqueIndexMapValue(index % patternLength, char, index);
      }
    }
  }

  return uniqueIndexesMap;
}
function mapCharPositionsForPatternLength(
  chars: string[],
  patternLength: number,
) {
  const indexesMap = getCharIndexes(chars);

  return getUniqueIndexMap(indexesMap, patternLength);
}

function getUniqueChars(chars: string[]) {
  return Array.from(new Set(chars.filter((char) => char !== "?")));
}
function getCharIndexes(chars: string[], wildCardOnly = false) {
  const map = new Map<string, number[]>();

  chars.forEach((char, idx) => {
    if (!((wildCardOnly && char === "?") || (!wildCardOnly && char !== "?"))) {
      return;
    }
    const curr = map.get(char);
    if (!curr) {
      map.set(char, [idx]);
    } else {
      map.set(char, [...curr, idx]);
    }
  });

  return map;
}
function canRepeatWildCards(chars: string[], patternLength: number) {
  const map = getCharIndexes(chars, true);

  const wildcardIndexes = map.get("?");
  if (!wildcardIndexes) {
    throw new Error("Wildcard indexes empty when checking wildcards");
  }

  const wildcardUniqueIndexes = getUniqueIndexMap(map, patternLength);

  const reps = Math.ceil(chars.length / patternLength);
  for (const [offset, offsetMap] of wildcardUniqueIndexes) {
    for (const [char, indexes] of offsetMap) {
      for (const index of indexes) {
        const baseIndex = index < patternLength ? index : index % patternLength;
        for (let rep = 0; rep < reps; rep++) {
          const targetIndex = patternLength * rep + baseIndex;

          // console.log('checking targetIndex', targetIndex, '(', chars[targetIndex], ')', 'against', chars.join(''))
          if (targetIndex >= chars.length) {
            continue;
          }
          if (chars[targetIndex] !== "?") {
            return false;
          }
        }
      }
    }
  }

  return true;
}

function patternRepeatsWithWildcards(chars: string[], patternLength: number) {
  const toSplice = [...chars];
  const groups: string[][] = [];

  if(!patternLength){
    throw new Error('got a 0 pattern length');
  }

  while (toSplice.length) {
    groups.push(toSplice.splice(0, patternLength));
  }

  const sliceGroups = (groups: string[][], index: number) => {
    const arr: (string | undefined)[] = [];
    groups.forEach((group) => {
      arr.push(group[index]);
    });

    return arr;
  };

  for (let i = 0; i < patternLength; i++) {
    const slice = sliceGroups(groups, i).filter(Boolean) as string[];
    const firstRealChar = slice.find(
      (char) => char !== "?" && char !== undefined,
    );

    // console.log(
    //   "got slice",
    //   slice,
    //   "from groups",
    //   groups,
    //   "for patternLength",
    //   patternLength,
    //   "and realchar",
    //   firstRealChar,
    // );

    if (
      !slice.every(
        (char) => char === firstRealChar || char === undefined || char === "?",
      )
    ) {
      return false;
    }
  }

  return true;
}

function findShortestRepeatingPattern(line: string) {
  const chars = line.split("");
  const uniqueChars = getUniqueChars(chars);
  // console.log("got unique chars", uniqueChars, "from", line);
  const minSteps = uniqueChars.length;
  const maxSteps = line.length;

  // console.log("parsing", uniqueChars, { minSteps, maxSteps }, "from", line);
  if(!uniqueChars.length){
    return 1;
  }

  for (
    let patternLength = minSteps;
    patternLength < maxSteps + 1;
    patternLength++
  ) {

    if (!patternRepeatsWithWildcards(chars, patternLength)) {
      // console.log('non viable pattern', chars.join(''), 'at pattern length', patternLength);
      continue;
    }
    
    const resolvedChars = mapCharPositionsForPatternLength(
      chars,
      patternLength,
    );

    // console.log("start patternLength", patternLength, resolvedChars);

    const seedArray = [...chars];
    const reps = Math.ceil(maxSteps / patternLength);
    // console.log("max reps", reps);
    for (const [offset, offsetMap] of resolvedChars) {
      for (const [char, indexes] of offsetMap) {
        for (const index of indexes) {
          const baseIndex =
            index < patternLength ? index : index % patternLength;
          for (let rep = 0; rep < reps; rep++) {
            const targetIndex = patternLength * rep + baseIndex;

            const output = [...seedArray];
            output.splice(targetIndex, 1, `<${char}>`);

            // console.log(
            //   "offset",
            //   offset,
            //   "char",
            //   char,
            //   "rep",
            //   rep,
            //   "index",
            //   index,
            //   "baseIndex",
            //   baseIndex,
            //   "=",
            //   targetIndex,
            //   ", ",
            //   seedArray[targetIndex] === "?" ? "set" : "-",
            //   "source:",
            //   output.join(""),
            // );
            if (seedArray[targetIndex] === "?") {
              seedArray[targetIndex] = char;
            }
          }
        }
      }
    }

    // console.log("resolved chars for patternLength:", seedArray.join(""));

    if (seedArray.indexOf("?") === -1) {
      // console.log("line", line, "->", seedArray.join(), "=", patternLength);
      return patternLength;
    }

    // see if blank spaces are compatible
    if (
      canRepeatWildCards(seedArray, patternLength) &&
      patternRepeatsWithWildcards(seedArray, patternLength)
    ) {
      // console.log("line", line, "->", seedArray.join(""), "=", patternLength);
      return patternLength;
    }
  }

  console.warn("line", line, "found no pattern");
  return 0;
}

export function part1(input: PuzzleInput): string | number {
  const { lines } = input;
  let totalInstructions = 0;
  lines.forEach((line) => {
    totalInstructions += findShortestRepeatingPattern2(line);
  });

  return totalInstructions;
}


function findShortestRepeatingPattern2(line: string){
  const chars = line.split("");
  const uniqueChars = getUniqueChars(chars);
  // console.log("got unique chars", uniqueChars, "from", line);
  const minSteps = uniqueChars.length;
  const maxSteps = line.length;

  // console.log("parsing", uniqueChars, { minSteps, maxSteps }, "from", line);
  if (!uniqueChars.length) {
    return 1;
  }

  for (
    let patternLength = minSteps;
    patternLength < maxSteps;
    patternLength++
  ) {

    if (patternRepeatsWithWildcards(chars, patternLength)) {
      return patternLength
    }
  }

  console.log('not matched!');
  return 0;
}

export function part2(input: PuzzleInput): string | number {
  const { lines } = input;

  const totalInstructions = findShortestRepeatingPattern2(lines.join(''));

  return totalInstructions;
}


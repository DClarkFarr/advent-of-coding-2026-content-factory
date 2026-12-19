import { NotImplemented, type PuzzleInput } from "../../../src/lib/types.js";

// Day 5 - manual solution. Read ../instructions.md, then fill in the parts below.
// Run:  npm run aoc -- run 5 manual      Test:  npm run aoc -- test 5 manual
//
// Besides part1/part2, __tests/solution.spec.ts needs press() and reachable() exported.

type Button = `${number}` | `*${number}` | `/${number}` | `${number}->${number}` | 'oct' | 'bksp'
type ButtonWrapped = `[${Button}]`;

const MAX_DIGITS = 4;

function buttonToCommand(button: ButtonWrapped | Button){
  const command = button.replace(/^\[|\]$/g, '') as Button;

  return command;
}

function parseCommandType(command: Button){
  if( command.match(/^\d+$/) ){
    // bure number
    return {
      type: 'append',
      value: Number(command),
      command,
    } as const
  }

  let matchMultiply = command.match(/^\*(\d+)/)
  if ( matchMultiply ) {
    return {
      type: "multiply",
      value: Number(matchMultiply[1]),
      command,
    } as const;
  }

  let matchDivide = command.match(/^\/(\d+)/);
  if (matchDivide) {
    return {
      type: "divide",
      value: Number(matchDivide[1]),
      command,
    } as const;
  }

  let matchReplace = command.match(/(?<from>\d+)->(?<to>\d+)/);
  if(matchReplace){
    return {
      type: "replace",
      command,
      from: Number(matchReplace?.groups?.from),
      to: Number(matchReplace?.groups?.to),
    } as const;
  }

  if(command === 'oct'){
    return {
      type: "oct",
      command,
      value: null,
    } as const;
  }

  if(command === 'bksp'){
    return {
      type: "bksp",
      command,
      value: null,
    } as const;
  }

  throw new Error('unrecognzied command: ' + command);
}
function applyButtonToValue(button: ButtonWrapped | Button, value: number){
  const command = buttonToCommand(button);

  const parsed = parseCommandType(command);

  switch(parsed.type){

    case 'append':
      if( Number(value) === 0){
        return parsed.value;
      }
      return Number(String(value) + String(parsed.value));
    case 'multiply':
      return value * parsed.value;
    case 'divide':
      return Math.floor(value / parsed.value)
    case 'bksp':
      if( String(value).length < 2 ){
        return 0;
      }
      return Number( String(value).slice(0, -1) ) || 0;
    case 'oct':
      const converted = Number(parseInt(String(value), 10).toString(8));
      return converted;
    case 'replace':
      const regex = new RegExp(`${parsed.from}`, 'g')
      const res = Number(String(value).replace(regex, String(parsed.to)));
      return res;
    default: 
      throw new Error('unrecognized parse type: ' + JSON.stringify(parsed) );

  }
}

/** Apply one button, e.g. press("[oct]", 123) === 173. */
export function press(button: string, value: number): number {
  // console.log(
  //   "test button",
  //   button,
  //   "for value",
  //   value,
  //   "got",
  //   buttonToCommand(button as ButtonWrapped),
  //   "=",
  //   applyButtonToValue(button as ButtonWrapped, value)
  // );

  const result =  applyButtonToValue(button as ButtonWrapped, value);
  return result;
}

function applyCommandChain(buttons: (ButtonWrapped | Button)[]){

  return buttons.reduce((acc, button) => {
    const res =  applyButtonToValue(button, acc);
    if (String(res).length > MAX_DIGITS){
      return acc;
    }
      // console.log('button chain, got', res, 'from', button, 'and', acc);
      return res;
  }, 0)

}

function parseLineToButtons(line: string){
  const buttons = line.match(/\[[^\]]+\]/g) ?? [];

  return buttons as ButtonWrapped[];
}

function permutateVariations(acc: Button[], options: Button[], max: number, variations: Button[][]){
  if(acc.length >= max){
    return variations.push(acc);
  }

  return options.map((option) => {
    permutateVariations([...acc, option], options, max, variations);
  });

}
function permutateButtons(buttons: ButtonWrapped[], max: number){
  const commands = buttons.map((button) => parseCommandType(buttonToCommand(button)));
  const allButtons = commands.map((cmd) => cmd.command);

  const variations: Button[][] = [];

  for(let i = 1; i < max + 1; i++){
    allButtons.forEach((start) => {
      permutateVariations([start], allButtons, i, variations);
    });
  }


  // console.log(
  //   "all commands",
  //   allButtons,
  //   "startableCommands",
  //   startableCommands,
  // );
  // console.log("got variations", variations);

  return variations;
}

/** Every distinct number reachable from 0 in at most `presses` presses of the buttons in `input`. */
export function reachable(input: PuzzleInput, presses: number): number[] {
  const buttons = parseLineToButtons(input.raw);

  const permutatedButtons = permutateButtons(buttons, presses);

  const set = new Set([0]);

  permutatedButtons.forEach((buttonChain) => {
    const value = applyCommandChain(buttonChain);
    set.add(value);
  })

  // const tuples = permutatedButtons
  //   .map((buttons, index) => {
  //     return [
  //       values[index],
  //       buttons.map((v) => `[${v}]`).join(""),
  //     ] as unknown as [number, number];
  //   })
  //   .sort((a, b) => {
  //     return a[0] - b[0];
  //   });

  // console.log('tuples', tuples);
  
  // const map = new Map(tuples);

  // console.log('map', map);

  return Array.from(set);
}

export function anyReachable(input: PuzzleInput): number{
  const buttons = parseLineToButtons(input.raw);

  const seen = new Set([0]);
  let frontier = [0];
  while (frontier.length) {
    const next: number[] = [];
    for (const v of frontier)
      for (const b of buttons) {
        const n = applyButtonToValue(b, v); // your press + "over 4 digits => unchanged"
        if( String(n).length > MAX_DIGITS ){
          continue;
        }
        if (!seen.has(n)) {
          seen.add(n);
          next.push(n);
        }
      }
    frontier = next;
  }
  return [...seen].reduce((a, b) => a + b, 0);
}

export function part1(input: PuzzleInput): string | number {
  const values =  reachable(input, 3);

  return values.reduce((acc, value) => acc+value, 0);
}

export function part2(input: PuzzleInput): string | number {
  const values = anyReachable(input);

  return values;
}

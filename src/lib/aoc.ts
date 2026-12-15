import TurndownService from "turndown";
import type { PuzzleInput } from "./types.js";

const UA = "adventofcode-personal-cli";

async function get(url: string): Promise<string> {
  const session = process.env.AOC_SESSION;
  const res = await fetch(url, {
    headers: { "User-Agent": UA, ...(session ? { Cookie: `session=${session}` } : {}) },
  });
  if (!res.ok) throw new Error(`GET ${url} -> ${res.status} ${res.statusText}`);
  return res.text();
}

export async function fetchInstructions(year: number, day: number): Promise<string> {
  const html = await get(`https://adventofcode.com/${year}/day/${day}`);
  const articles = [...html.matchAll(/<article class="day-desc">([\s\S]*?)<\/article>/g)].map((m) => m[1]!);
  if (articles.length === 0) throw new Error("No puzzle text found on page (not unlocked yet?)");
  const td = new TurndownService({ headingStyle: "atx", codeBlockStyle: "fenced" });
  const body = articles.map((a) => td.turndown(a)).join("\n\n");
  return `<!-- source: https://adventofcode.com/${year}/day/${day} -->\n\n${body}\n`;
}

export async function fetchInput(year: number, day: number): Promise<PuzzleInput> {
  if (!process.env.AOC_SESSION) throw new Error("AOC_SESSION is not set (see .env.example)");
  const text = await get(`https://adventofcode.com/${year}/day/${day}/input`);
  return toPuzzleInput(year, day, text);
}

export function toPuzzleInput(year: number, day: number, text: string): PuzzleInput {
  const raw = text.replace(/\r\n/g, "\n").replace(/\n+$/, "");
  return { year, day, fetchedAt: new Date().toISOString(), raw, lines: raw.split("\n") };
}

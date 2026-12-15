import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./paths.js";

/** Minimal .env loader (avoids a dependency). Existing process env wins. */
export function loadEnv() {
  const file = path.join(ROOT, ".env");
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (m && m[1] && process.env[m[1]] === undefined) process.env[m[1]] = m[2]!.replace(/^["']|["']$/g, "");
  }
}

export const year = () => Number(process.env.AOC_YEAR ?? 2026);

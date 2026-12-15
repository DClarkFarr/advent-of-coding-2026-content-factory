import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const pad = (day: number) => String(day).padStart(2, "0");
export const dayDir = (day: number) => path.join(ROOT, "day", pad(day));
export const dayFile = (day: number, ...p: string[]) => path.join(dayDir(day), ...p);
export const solutionPath = (day: number, impl: string) => dayFile(day, impl, "solution.ts");
export const RUNS_DIR = path.join(ROOT, "factory-runs");

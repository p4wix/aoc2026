import path from "node:path";
import { fileURLToPath } from "node:url";

export const YEAR = 2026;
export const DAYS = 12;

const engineDir = path.dirname(fileURLToPath(import.meta.url));

/** Project root. AOC_ROOT lets the tests work on a throwaway copy. */
export const ROOT = process.env.AOC_ROOT ?? path.resolve(engineDir, "..");

export const pad = (day) => String(day).padStart(2, "0");
export const dayDir = (day) => path.join(ROOT, "src", `day${pad(day)}`);
export const dayFile = (day, name) => path.join(dayDir(day), name);
export const puzzleUrl = (day) =>
  `https://adventofcode.com/${YEAR}/day/${day}`;

/** Puzzles unlock at midnight EST (05:00 UTC). */
export const unlockTime = (day) => Date.UTC(YEAR, 11, day, 5);

export const latestDay = (now = Date.now()) => {
  let latest = 1;
  for (let day = 1; day <= DAYS; day++) {
    if (now >= unlockTime(day)) latest = day;
  }
  return latest;
};

export const loadEnv = () => {
  try {
    process.loadEnvFile(path.join(ROOT, ".env"));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
};

// Creating day folders and downloading everything that belongs to them.

import fs from "node:fs";
import path from "node:path";
import { DAYS, ROOT, dayDir, dayFile, pad, unlockTime } from "./config.js";
import { AocError, getInput, getPuzzle } from "./client.js";
import { updateReadme } from "./readme.js";
import { getDay, loadState, markSolved, saveState } from "./state.js";
import { dim, formatWait, green, yellow } from "./term.js";

const hasContent = (file) => fs.existsSync(file) && fs.statSync(file).size > 0;

export const readExpected = (day) => {
  const file = dayFile(day, "expected.json");
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {};
};

export const ensureDay = (day) => {
  const solution = dayFile(day, "solution.js");
  if (fs.existsSync(solution)) return false;
  fs.mkdirSync(dayDir(day), { recursive: true });
  fs.copyFileSync(path.join(ROOT, "src", "template", "solution.js"), solution);
  return true;
};

const saveExamples = (day, puzzle, force) => {
  const [first, second] = puzzle.parts;
  const files = [["example.txt", first?.example]];
  if (second?.example && second.example !== first?.example) {
    files.push(["example2.txt", second.example]);
  }
  for (const [name, content] of files) {
    const file = dayFile(day, name);
    if (content && (force || !hasContent(file))) {
      fs.writeFileSync(file, `${content}\n`);
      console.log(green(`✓ ${name} saved`));
    }
  }

  // Values edited by hand win over scraped ones unless --force is used.
  const expected = readExpected(day);
  puzzle.parts.forEach((part, index) => {
    const key = `part${index + 1}`;
    if (part.expected && (force || expected[key] === undefined)) {
      expected[key] = part.expected;
      console.log(dim(`  expected ${key} example answer: ${part.expected}`));
    }
  });
  expected.parts = puzzle.parts.length;
  fs.writeFileSync(
    dayFile(day, "expected.json"),
    `${JSON.stringify(expected, null, 2)}\n`,
  );
};

/** Picks up the title and any stars already collected on the website. */
const syncProgress = (day, puzzle) => {
  const state = loadState();
  const entry = getDay(state, day);
  entry.title = puzzle.title ?? entry.title;
  puzzle.answers.forEach((answer, index) => {
    markSolved(entry[`part${index + 1}`], answer);
  });
  if (day === DAYS && puzzle.complete) markSolved(entry.part2);
  saveState(state);
  updateReadme();
};

/**
 * Downloads whatever is missing for a day. The puzzle page is requested again
 * only when part 2 has just been unlocked, or when `refresh` / `force` is set.
 */
export const fetchDay = async (day, { refresh = false, force = false } = {}) => {
  const wait = unlockTime(day) - Date.now();
  if (wait > 0) {
    throw new AocError(`Day ${day} unlocks in ${formatWait(wait)}.`);
  }
  ensureDay(day);

  const input = dayFile(day, "input.txt");
  if (!hasContent(input)) {
    fs.writeFileSync(input, await getInput(day));
    console.log(green(`✓ input for day ${pad(day)} saved`));
  }

  const seen = readExpected(day).parts;
  const part1Solved = getDay(loadState(), day).part1.solved;
  const unlockedPart2 = seen < 2 && part1Solved && day < DAYS;
  if (!refresh && !force && seen !== undefined && !unlockedPart2) return;

  const puzzle = await getPuzzle(day);
  if (puzzle.parts.length === 0) {
    console.log(yellow("Could not read the puzzle page, skipping examples."));
    return;
  }
  saveExamples(day, puzzle, force);
  syncProgress(day, puzzle);
};

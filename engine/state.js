import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./config.js";

const file = () => path.join(ROOT, "progress.json");

const emptyPart = () => ({
  solved: false,
  answer: null, // accepted by adventofcode.com
  result: null, // produced by the latest run
  time: null,
  wrong: [],
  tooLow: null,
  tooHigh: null,
});

export const loadState = () => {
  if (!fs.existsSync(file())) return { cooldownUntil: 0, days: {} };
  return JSON.parse(fs.readFileSync(file(), "utf8"));
};

export const saveState = (state) => {
  const temp = `${file()}.tmp`;
  fs.writeFileSync(temp, `${JSON.stringify(state, null, 2)}\n`);
  fs.renameSync(temp, file());
};

export const getDay = (state, day) =>
  (state.days[day] ??= {
    title: null,
    part1: emptyPart(),
    part2: emptyPart(),
  });

export const markSolved = (part, answer = null) => {
  part.solved = true;
  part.answer = answer ?? part.answer;
};

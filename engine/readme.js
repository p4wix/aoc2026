import fs from "node:fs";
import path from "node:path";
import { DAYS, ROOT, pad, puzzleUrl } from "./config.js";
import { loadState } from "./state.js";
import { formatTime } from "./term.js";

const MARKERS = /(<!--PROGRESS-->)[\s\S]*(<!--\/PROGRESS-->)/;

export const progressTable = (state) => {
  const rows = [];
  let stars = 0;
  let total = 0;

  for (let day = 1; day <= DAYS; day++) {
    const entry = state.days[day];
    if (!entry) continue;
    const parts = [entry.part1, entry.part2];
    const solved = parts.filter((part) => part.solved);
    stars += solved.length;
    const times = parts.map((part) => {
      if (!part.solved || part.time === null) return "-";
      total += part.time;
      return formatTime(part.time);
    });
    const title = (entry.title ?? `Day ${day}`).replaceAll("|", "\\|");
    rows.push(
      `| [${pad(day)}](src/day${pad(day)}/solution.js) | [${title}](${puzzleUrl(day)}) | ${"⭐".repeat(solved.length)} | ${times[0]} | ${times[1]} |`,
    );
  }

  return [
    `**Stars: ${stars}/${DAYS * 2}** · total time: ${formatTime(total)}`,
    "",
    "| Day | Puzzle | Stars | Part 1 | Part 2 |",
    "| --- | ------ | ----- | -----: | -----: |",
    ...rows,
  ].join("\n");
};

export const updateReadme = () => {
  const file = path.join(ROOT, "README.md");
  if (!fs.existsSync(file)) return;
  const readme = fs.readFileSync(file, "utf8");
  const table = progressTable(loadState());
  fs.writeFileSync(
    file,
    readme.replace(MARKERS, (_, open, close) => `${open}\n\n${table}\n\n${close}`),
  );
};

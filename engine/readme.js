import fs from "node:fs";
import path from "node:path";
import { DAYS, ROOT, pad, puzzleUrl } from "./config.js";
import { loadState } from "./state.js";
import { formatTime } from "./term.js";

const STAR = "%E2%98%85"; // ★
const NO_STAR = "%E2%98%86"; // ☆
const COLORS = ["gray", "yellow", "green"]; // by number of stars

/** One badge per day, linking to the solution once it has a star. */
export const dayBadges = (state) =>
  Array.from({ length: DAYS }, (_, index) => {
    const day = pad(index + 1);
    const entry = state.days[index + 1];
    const stars = [entry?.part1, entry?.part2].filter((p) => p?.solved).length;
    const icons = STAR.repeat(stars) + NO_STAR.repeat(2 - stars);
    const badge = `![Day ${day}](https://badgen.net/badge/${day}/${icons}/${COLORS[stars]})`;
    return stars ? `[${badge}](src/day${day})` : badge;
  }).join("\n");

/** Replaces everything between <!--NAME--> and <!--/NAME-->. */
const fillSection = (text, name, content) =>
  text.replace(
    new RegExp(`<!--${name}-->[\\s\\S]*?<!--/${name}-->`),
    () => `<!--${name}-->\n\n${content}\n\n<!--/${name}-->`,
  );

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
  const state = loadState();
  let readme = fs.readFileSync(file, "utf8");
  readme = fillSection(readme, "SOLUTIONS", dayBadges(state));
  readme = fillSection(readme, "RESULTS", progressTable(state));
  fs.writeFileSync(file, readme);
};

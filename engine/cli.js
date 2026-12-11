#!/usr/bin/env node
import fs from "node:fs";
import { DAYS, dayFile, latestDay, loadEnv, pad } from "./config.js";
import { AocError } from "./client.js";
import { fetchDay } from "./days.js";
import { updateReadme } from "./readme.js";
import { runDay } from "./runner.js";
import { getDay, loadState } from "./state.js";
import { submit } from "./submit.js";
import { bold, dim, formatTime, green, red, yellow } from "./term.js";
import { dev } from "./watch.js";

const HELP = `
Advent of Code runner. Without a day number the latest unlocked one is used.

  npm start [day]              watch mode: download, run on save, send
  npm run solve [day]          run once
  npm run submit [day]         run and send the first unsolved part
  npm start fetch [day]        download input and examples, sync stars
  npm start fetch [day] force  same, overwriting local examples
  npm run all                  run every day, check answers and timings
  npm start readme             rebuild the progress table
`;

const runAll = async () => {
  let total = 0;
  let broken = 0;
  console.log(bold("Day   Part 1            Part 2"));

  for (let day = 1; day <= DAYS; day++) {
    if (!fs.existsSync(dayFile(day, "solution.js"))) continue;
    const { parts, ok } = await runDay(day, { quiet: true });
    const entry = getDay(loadState(), day);
    const cells = [1, 2].map((part) => {
      const run = parts[part];
      const { answer } = entry[`part${part}`];
      if (!ok || run?.error || run?.testsFailed) {
        broken++;
        return [red, "✗ failing"];
      }
      if (!run?.answer) return [dim, "-"];
      total += run.time;
      if (answer === null) return [yellow, `? ${formatTime(run.time)}`];
      if (run.answer !== answer) {
        broken++;
        return [red, "✗ wrong answer"];
      }
      return [green, `✓ ${formatTime(run.time)}`];
    });
    console.log(
      `${pad(day)}    ${cells.map(([color, text]) => color(text.padEnd(18))).join("")}`,
    );
  }

  console.log(`\nTotal time: ${formatTime(total)}`);
  updateReadme();
  if (broken) process.exitCode = 1;
};

const parseDay = (text) => {
  if (text === undefined) return latestDay();
  const day = Number(text);
  if (!Number.isInteger(day) || day < 1 || day > DAYS) {
    throw new AocError(`Day must be a number from 1 to ${DAYS}.`);
  }
  return day;
};

const main = async () => {
  loadEnv();
  const args = process.argv.slice(2);
  const command = args[0] === undefined || /^\d+$/.test(args[0]) ? "dev" : args.shift();
  const force = args.some((arg) => arg === "force" || arg === "--force");
  const dayArg = args.find((arg) => arg !== "force" && arg !== "--force");

  switch (command) {
    case "dev":
      return dev(parseDay(dayArg));
    case "run": {
      const day = parseDay(dayArg);
      await prepare(day);
      const { ok } = await runDay(day);
      if (!ok) process.exitCode = 1;
      return;
    }
    case "submit": {
      const day = parseDay(dayArg);
      await prepare(day);
      const { parts } = await runDay(day);
      console.log();
      await submit(day, parts, { force });
      return;
    }
    case "fetch":
      return fetchDay(parseDay(dayArg), { refresh: true, force });
    case "all":
      return runAll();
    case "readme":
      return updateReadme();
    default:
      console.log(HELP);
  }
};

/** Download if possible, but still allow offline runs on existing files. */
const prepare = async (day) => {
  try {
    await fetchDay(day);
  } catch (error) {
    if (!(error instanceof AocError)) throw error;
    console.log(yellow(error.message));
    if (!fs.existsSync(dayFile(day, "solution.js"))) throw error;
  }
};

main().catch((error) => {
  console.error(red(error instanceof AocError ? error.message : error.stack));
  process.exitCode = 1;
});

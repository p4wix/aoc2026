// Interactive mode: rerun on every save, send answers with a single key.

import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { spawn } from "node:child_process";
import { ROOT, dayDir, pad, puzzleUrl, unlockTime } from "./config.js";
import { ensureDay, fetchDay } from "./days.js";
import { record, startRun } from "./runner.js";
import { submit } from "./submit.js";
import { bold, cyan, dim, formatWait, green, red, yellow } from "./term.js";

const HELP = `
  ${bold("enter")}      run again
  ${bold("s")}          send the first unsolved part
  ${bold("s!")}         send even if the example fails
  ${bold("s ANSWER")}   send an answer typed by hand
  ${bold("f")}          download the puzzle page again (examples, stars)
  ${bold("o")}          open the puzzle in the browser
  ${bold("q")}          quit
`;

const openInBrowser = (url) => {
  const [command, ...args] =
    process.platform === "darwin"
      ? ["open", url]
      : process.platform === "win32"
        ? ["cmd", "/c", "start", "", url]
        : ["xdg-open", url];
  spawn(command, args, { stdio: "ignore", detached: true })
    .on("error", () => console.log(url))
    .unref();
};

/** Changes only when a file that affects this day actually changed. */
const snapshot = (day) =>
  [dayDir(day), path.join(ROOT, "src", "utils")]
    .filter((dir) => fs.existsSync(dir))
    .flatMap((dir) =>
      fs
        .readdirSync(dir, { recursive: true })
        .filter((name) => /\.(m?js|json|txt)$/.test(name))
        .map((name) => {
          const stat = fs.statSync(path.join(dir, name), {
            throwIfNoEntry: false,
          });
          return `${dir}/${name}:${stat?.mtimeMs}:${stat?.size}`;
        }),
    )
    .join("|");

export const dev = async (day) => {
  if (ensureDay(day)) {
    console.log(green(`Created src/day${pad(day)}/solution.js`));
  }

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: `${cyan("›")} `,
  });

  let current = null;
  let latest = null; // result of the last finished run
  let seen = "";

  const showPrompt = () => {
    console.log(dim("\n[enter] run  [s] send  [f] fetch  [o] open  [h] help  [q] quit"));
    rl.prompt();
  };

  const run = async ({ clear = true } = {}) => {
    current?.kill();
    if (clear) console.clear();
    seen = snapshot(day);
    latest = null;
    const started = startRun(day);
    current = started;
    const result = await started.done;
    if (current !== started) return; // replaced by a newer run
    current = null;
    latest = result;
    record(day, result.parts);
    showPrompt();
  };

  const tryFetch = async (options) => {
    try {
      await fetchDay(day, options);
    } catch (error) {
      console.log(red(error.message));
    }
  };

  const send = async (options) => {
    if (!latest) {
      console.log(yellow("Still running, wait for the result."));
      return rl.prompt();
    }
    try {
      if (await submit(day, latest.parts, options)) {
        run({ clear: false }); // not awaited: the keyboard must stay usable
        return;
      }
    } catch (error) {
      console.log(red(error.message));
    }
    showPrompt();
  };

  let busy = false;
  const handle = async (line) => {
    const [command = "", ...rest] = line.trim().split(/\s+/);
    switch (command.toLowerCase()) {
      case "":
      case "r":
        return run();
      case "s":
      case "send":
        return send({ manual: rest.join(" ") || undefined });
      case "s!":
        return send({ force: true });
      case "f":
      case "fetch":
        await tryFetch({ refresh: true });
        return run({ clear: false });
      case "o":
      case "open":
        openInBrowser(puzzleUrl(day));
        return rl.prompt();
      case "q":
      case "quit":
        return rl.close();
      default:
        console.log(HELP);
        return rl.prompt();
    }
  };

  rl.on("line", async (line) => {
    if (busy) return;
    // A running solution must not block other commands, so only sending locks.
    busy = /^\s*s/i.test(line);
    try {
      await handle(line);
    } finally {
      busy = false;
    }
  });
  rl.on("close", () => {
    current?.kill();
    process.exit(0);
  });

  const wait = unlockTime(day) - Date.now();
  if (wait > 0) {
    console.log(yellow(`Day ${day} unlocks in ${formatWait(wait)}, input will download by itself.`));
    // setTimeout overflows above ~24 days.
    if (wait < 2 ** 31 - 5000) {
      setTimeout(async () => {
        await tryFetch();
        await run();
      }, wait + 2000);
    }
  } else {
    await tryFetch();
  }
  // Watch before the first run finishes, so that saving a fix can interrupt
  // a solution stuck in an endless loop.
  let timer;
  fs.watch(path.join(ROOT, "src"), { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (snapshot(day) !== seen) run();
    }, 120);
  });
  await run({ clear: false });
};

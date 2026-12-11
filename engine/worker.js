// Runs one day's solution in its own process, so that an infinite loop can be
// killed and every run starts with a fresh module cache.

import fs from "node:fs";
import { pathToFileURL } from "node:url";
import { dayFile, loadEnv, pad } from "./config.js";
import { readExpected } from "./days.js";
import { getDay, loadState } from "./state.js";
import { bold, cyan, dim, formatTime, green, red, yellow } from "./term.js";

loadEnv();

const day = Number(process.argv[2]);
const quiet = process.argv.includes("--quiet");
const print = (...args) => quiet || console.log(...args);
const send = (message) =>
  new Promise((resolve) =>
    process.send ? process.send(message, resolve) : resolve(),
  );

const normalize = (text) => text.replace(/\r/g, "").replace(/\n+$/, "");

const readText = (name) => {
  const file = dayFile(day, name);
  if (!fs.existsSync(file)) return null;
  return normalize(fs.readFileSync(file, "utf8")) || null;
};

const toAnswer = (value) => {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value === "number" && !Number.isFinite(value)) {
    throw new Error(`Solution returned ${value}`);
  }
  if (!["string", "number", "bigint"].includes(typeof value)) {
    throw new Error(`Solution should return a string or number, got ${typeof value}`);
  }
  return String(value);
};

const solve = async (solution, part, raw, isExample) => {
  const fn = solution[`part${part}`];
  if (!fn) return { answer: null, time: 0 };
  const context = { isExample, part };
  const start = performance.now();
  const data = solution.parse ? await solution.parse(raw, context) : raw;
  const value = await fn(data, context);
  return { answer: toAnswer(value), time: performance.now() - start };
};

const testsFor = (solution, part, expected) => {
  const key = `part${part}`;
  const tests = [];
  const example =
    (part === 2 && readText("example2.txt")) || readText("example.txt");
  if (example && expected[key] !== undefined) {
    tests.push({ name: "example", input: example, expected: expected[key] });
  }
  (solution.tests ?? []).forEach((test, index) => {
    if (test[key] === undefined) return;
    tests.push({
      name: test.name ?? `test ${index + 1}`,
      input: normalize(test.input),
      expected: test[key],
    });
  });
  return tests;
};

const showError = (error) => {
  print(red(`  ✗ ${error.stack?.split("\n").slice(0, 6).join("\n    ") ?? error}`));
};

const runPart = async (solution, part, input, expected, known) => {
  print(bold(`Part ${part}`));
  let testsFailed = false;

  for (const test of testsFor(solution, part, expected)) {
    try {
      const { answer, time } = await solve(solution, part, test.input, true);
      if (answer === null) {
        print(dim(`  - ${test.name}: no answer yet`));
      } else if (answer === String(test.expected)) {
        print(`  ${green("✓")} ${test.name}: ${answer} ${dim(formatTime(time))}`);
      } else {
        testsFailed = true;
        print(`  ${red("✗")} ${test.name}: got ${red(answer)}, expected ${green(test.expected)}`);
      }
    } catch (error) {
      testsFailed = true;
      print(`  ${red("✗")} ${test.name} crashed`);
      showError(error);
    }
  }

  if (input === null) return { part, answer: null, time: null, testsFailed };

  try {
    const { answer, time } = await solve(solution, part, input, false);
    if (answer === null) {
      print(dim("  - input: no answer yet"));
    } else {
      let verdict = "";
      if (known.answer !== null) {
        verdict =
          answer === known.answer
            ? green("✓ accepted answer")
            : red(`✗ accepted answer is ${known.answer}`);
      } else if (known.wrong.includes(answer)) {
        verdict = red("✗ already rejected");
      }
      const shown = answer.includes("\n") ? `\n${answer}\n` : cyan(bold(answer));
      print(`  → ${shown}  ${dim(formatTime(time))}  ${verdict}`);
    }
    return { part, answer, time, testsFailed };
  } catch (error) {
    showError(error);
    return { part, answer: null, time: null, testsFailed, error: String(error) };
  }
};

const main = async () => {
  const solution = await import(pathToFileURL(dayFile(day, "solution.js")));
  const entry = getDay(loadState(), day);
  const expected = readExpected(day);
  const input = readText("input.txt");

  print(bold(`Day ${pad(day)}${entry.title ? ` - ${entry.title}` : ""}`));
  if (input === null) print(yellow("No input.txt yet, running examples only."));

  for (const part of [1, 2]) {
    print();
    await send(
      await runPart(solution, part, input, expected, entry[`part${part}`]),
    );
  }
};

let exitCode = 0;
try {
  await main();
} catch (error) {
  console.error(red(error.stack ?? error));
  exitCode = 1;
}
// Some libraries (z3-solver for one) keep threads alive, so exit explicitly.
process.stdout.write("", () => process.exit(exitCode));

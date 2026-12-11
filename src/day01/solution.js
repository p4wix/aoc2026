import { lines } from "../utils/index.js";

/** Runs before each part. Line endings and trailing newlines are cleaned up. */
export const parse = (input) => lines(input);

/** `isExample` helps when the example uses different constants than the input. */
export function part1(data, { isExample }) {
  return;
}

export function part2(data, { isExample }) {
  return;
}

// The example from the puzzle page is tested automatically
// (example.txt + expected.json). Add your own cases here if you need more.
export const tests = [
  // { name: "edge case", input: `...`, part1: 0, part2: 0 },
];

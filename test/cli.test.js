// Drives the real CLI against a fake adventofcode.com.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";

const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const run = promisify(execFile);

const partOne =
  '<article class="day-desc"><h2>--- Day 1: Sums ---</h2><p>For example:</p>' +
  "<pre><code>2\n3\n</code></pre><p>The total is <code><em>5</em></code>.</p></article>";
const partTwo =
  '<article class="day-desc"><p>Now multiply, giving <code><em>6</em></code>.</p></article>';

const fakeAoc = () => {
  const log = [];
  let solved = false;
  const server = http.createServer(async (request, response) => {
    log.push(`${request.method} ${request.url}`);
    if (request.url.endsWith("/input")) return response.end("10\n20\n30\n");
    if (request.method === "GET") {
      const answer = "<p>Your puzzle answer was <code>60</code>.</p>";
      return response.end(solved ? partOne + answer + partTwo : partOne);
    }
    let body = "";
    for await (const chunk of request) body += chunk;
    const value = new URLSearchParams(body).get("answer");
    solved = value === "60";
    const text = solved
      ? "That's the right answer!"
      : "That's not the right answer; your answer is too low.";
    response.end(`<main><article><p>${text}</p></article></main>`);
  });
  return { server, log };
};

test("fetch, test, submit and unlock part 2", async (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "aoc-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  for (const dir of ["src/template", "src/utils"]) {
    fs.cpSync(path.join(project, dir), path.join(root, dir), { recursive: true });
  }
  fs.copyFileSync(path.join(project, "README.md"), path.join(root, "README.md"));
  fs.writeFileSync(path.join(root, "package.json"), '{"type":"module"}');

  const { server, log } = fakeAoc();
  await new Promise((resolve) => server.listen(0, resolve));
  t.after(() => server.close());

  const aoc = async (...args) => {
    const { stdout } = await run(
      process.execPath,
      [path.join(project, "engine", "cli.js"), ...args],
      {
        env: {
          ...process.env,
          NO_COLOR: "1",
          FORCE_COLOR: "0",
          AOC_ROOT: root,
          AOC_BASE_URL: `http://localhost:${server.address().port}`,
          AOC_SESSION_KEY: "test",
        },
      },
    );
    return stdout;
  };
  const file = (name) => fs.readFileSync(path.join(root, name), "utf8");
  const solve = (part1, part2 = "") =>
    fs.writeFileSync(
      path.join(root, "src/day01/solution.js"),
      `import { ints, sum, product } from "../utils/index.js";
       export const parse = ints;
       export function part1(n) { ${part1} }
       export function part2(n) { ${part2} }`,
    );

  // Fresh day: everything gets downloaded.
  await aoc("fetch", "1");
  assert.equal(file("src/day01/input.txt"), "10\n20\n30\n");
  assert.equal(file("src/day01/example.txt"), "2\n3\n");
  assert.equal(JSON.parse(file("src/day01/expected.json")).part1, "5");
  assert.match(await aoc("run", "1"), /Day 01 - Sums/);

  // A failing example stops the submission.
  solve("return sum(n) - 1;");
  assert.match(await aoc("submit", "1"), /fails its example/);
  assert.ok(!log.some((line) => line.startsWith("POST")));

  // A wrong answer is remembered and never sent twice.
  assert.match(await aoc("submit", "1", "force"), /Wrong answer \(too low\)/);
  assert.match(await aoc("submit", "1", "force"), /already rejected/);
  assert.equal(log.filter((line) => line.startsWith("POST")).length, 1);

  // The right answer collects a star and downloads part 2.
  solve("return sum(n);", "return product(n);");
  const output = await aoc("submit", "1");
  assert.match(output, /✓ example: 5/);
  assert.match(output, /Part 1 solved/);
  assert.equal(JSON.parse(file("src/day01/expected.json")).part2, "6");
  assert.match(file("README.md"), /Stars: 1\/24/);
  assert.match(
    file("README.md"),
    /badge\/01\/%E2%98%85%E2%98%86\/yellow\)\]\(src\/day01\)/,
  );

  assert.match(await aoc("run", "1"), /✓ accepted answer/);
  assert.match(await aoc("all"), /01 +✓/);

  // Nothing is downloaded again once it is on disk.
  const requests = log.length;
  await aoc("run", "1");
  assert.equal(log.length, requests);
});

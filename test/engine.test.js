import { test } from "node:test";
import assert from "node:assert/strict";
import { parsePuzzle, parseSubmitResponse } from "../engine/html.js";
import { rejectReason } from "../engine/submit.js";
import { latestDay } from "../engine/config.js";

const article = (body) => `<article class="day-desc">${body}</article>`;

test("parsePuzzle finds the title, example and expected answer", () => {
  const puzzle = parsePuzzle(
    article(
      "<h2>--- Day 1: Secret Entrance ---</h2><p>The dial shows <code><em>0</em></code>.</p>" +
        "<p>For example, suppose you had:</p>\n<pre><code>a -&gt; b\n<em>c</em>\n</code></pre>" +
        "<p>So the password in this example is <code><em>3</em></code>.</p>",
    ),
  );
  assert.equal(puzzle.title, "Secret Entrance");
  assert.deepEqual(puzzle.parts, [{ example: "a -> b\nc", expected: "3" }]);
});

test("parsePuzzle ignores diagrams in part 2 and reads solved answers", () => {
  const puzzle = parsePuzzle(
    article("<p>For example:</p><pre><code>1\n</code></pre><em><code>1</code></em>") +
      "<p>Your puzzle answer was <code>1150</code>.</p>" +
      article("<p>The dial moves like this:</p><pre><code>x\n</code></pre><code><em>6</em></code>"),
  );
  assert.deepEqual(puzzle.parts[1], { example: null, expected: "6" });
  assert.deepEqual(puzzle.answers, ["1150"]);
});

test("parseSubmitResponse understands every kind of reply", () => {
  const reply = (text) => parseSubmitResponse(`<main><article><p>${text}</p></article></main>`);

  assert.equal(reply("That's the right answer!").status, "correct");

  const wrong = reply("That's not the right answer; your answer is too low. Please wait one minute before trying again.");
  assert.deepEqual([wrong.status, wrong.hint, wrong.waitMs], ["wrong", "low", 60_000]);

  assert.equal(reply("That's not the right answer. Please wait 5 minutes.").waitMs, 300_000);

  const early = reply("You gave an answer too recently. You have 4m 33s left to wait.");
  assert.deepEqual([early.status, early.waitMs], ["wait", 273_000]);

  assert.equal(reply("You don't seem to be solving the right level.").status, "done");
});

test("rejectReason blocks answers that cannot be right", () => {
  const part = { wrong: ["50"], tooLow: "10", tooHigh: "100" };
  assert.match(rejectReason(part, "50"), /already rejected/);
  assert.match(rejectReason(part, "10"), /too low/);
  assert.match(rejectReason(part, "12345678901234567890"), /too high/);
  assert.match(rejectReason(part, "##\n#."), /ASCII/);
  assert.equal(rejectReason(part, "60"), null);
  assert.equal(rejectReason(part, "ABCDEF"), null);
});

test("latestDay follows the midnight EST unlock", () => {
  assert.equal(latestDay(Date.UTC(2026, 10, 20)), 1);
  assert.equal(latestDay(Date.UTC(2026, 11, 3, 4, 59)), 2);
  assert.equal(latestDay(Date.UTC(2026, 11, 3, 5, 0)), 3);
  assert.equal(latestDay(Date.UTC(2026, 11, 30)), 12);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  Grid,
  PriorityQueue,
  UnionFind,
  bfs,
  blocks,
  combinations,
  dijkstra,
  digits,
  ints,
  lcm,
  mergeRanges,
  mod,
  uints,
} from "../src/utils/index.js";

test("parsing helpers", () => {
  assert.deepEqual(ints("x=-3, y=14"), [-3, 14]);
  assert.deepEqual(uints("3-14"), [3, 14]);
  assert.deepEqual(digits("4071"), [4, 0, 7, 1]);
  assert.deepEqual(blocks("a\nb\n\nc"), ["a\nb", "c"]);
});

test("math helpers", () => {
  assert.equal(mod(-1, 100), 99);
  assert.equal(lcm(4, 6), 12);
});

test("grid", () => {
  const grid = Grid.from("ab\ncd");
  assert.deepEqual(grid.find("c"), [0, 1]);
  assert.equal(grid.neighbors(0, 0).length, 2);
  assert.equal(grid.get(5, 5), undefined);
  const copy = grid.clone();
  copy.set(0, 0, "z");
  assert.equal(grid.toString(), "ab\ncd");
  assert.equal(copy.toString(), "zb\ncd");
});

test("collections", () => {
  assert.equal([...combinations([1, 2, 3, 4], 2)].length, 6);
  assert.deepEqual(mergeRanges([[5, 7], [1, 2], [3, 4], [10, 11]]), [[1, 7], [10, 11]]);

  const sets = new UnionFind(4);
  assert.equal(sets.union(0, 1), true);
  assert.equal(sets.union(1, 0), false);
  assert.equal(sets.count, 3);

  const queue = new PriorityQueue();
  [5, 1, 4, 2, 3].forEach((n) => queue.push(n, n));
  const order = [];
  while (queue.size) order.push(queue.pop().value);
  assert.deepEqual(order, [1, 2, 3, 4, 5]);
});

test("searching", () => {
  const next = (n) => (n < 5 ? [n + 1] : []);
  assert.equal(bfs(0, next).get("5"), 5);

  const graph = { a: [["b", 5], ["c", 1]], c: [["b", 1]], b: [] };
  assert.equal(dijkstra("a", (n) => graph[n], (n) => n === "b"), 2);
  assert.equal(dijkstra("b", (n) => graph[n], (n) => n === "a"), null);
});

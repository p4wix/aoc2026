import { PriorityQueue } from "./collections.js";

/**
 * Shortest number of steps from `start` to every reachable node.
 * `next(node)` returns neighbours, `key(node)` identifies a node.
 */
export const bfs = (start, next, key = String) => {
  const distances = new Map([[key(start), 0]]);
  const queue = [start];
  for (let head = 0; head < queue.length; head++) {
    const node = queue[head];
    const distance = distances.get(key(node));
    for (const neighbor of next(node)) {
      const id = key(neighbor);
      if (distances.has(id)) continue;
      distances.set(id, distance + 1);
      queue.push(neighbor);
    }
  }
  return distances;
};

/**
 * Cheapest cost from `start` to the first node where `isGoal` is true, or null.
 * `next(node)` returns [neighbor, cost] pairs.
 */
export const dijkstra = (start, next, isGoal, key = String) => {
  const best = new Map([[key(start), 0]]);
  const queue = new PriorityQueue();
  queue.push(start, 0);
  while (queue.size > 0) {
    const { value: node, priority: cost } = queue.pop();
    if (cost > best.get(key(node))) continue;
    if (isGoal(node)) return cost;
    for (const [neighbor, step] of next(node)) {
      const id = key(neighbor);
      const total = cost + step;
      if (total < (best.get(id) ?? Infinity)) {
        best.set(id, total);
        queue.push(neighbor, total);
      }
    }
  }
  return null;
};

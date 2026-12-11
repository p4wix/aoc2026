/** Map of value -> number of occurrences. */
export const counter = (values) => {
  const counts = new Map();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return counts;
};

/** Caches results by arguments. Call the returned function recursively. */
export const memo = (fn, key = (...args) => args.join(",")) => {
  const cache = new Map();
  return (...args) => {
    const id = key(...args);
    if (!cache.has(id)) cache.set(id, fn(...args));
    return cache.get(id);
  };
};

export function* combinations(values, size, start = 0) {
  if (size === 0) {
    yield [];
    return;
  }
  for (let i = start; i <= values.length - size; i++) {
    for (const rest of combinations(values, size - 1, i + 1)) {
      yield [values[i], ...rest];
    }
  }
}

/** Merges inclusive [start, end] ranges, including adjacent ones. */
export const mergeRanges = (ranges) => {
  const merged = [];
  for (const [start, end] of [...ranges].sort((a, b) => a[0] - b[0])) {
    const last = merged.at(-1);
    if (last && start <= last[1] + 1) last[1] = Math.max(last[1], end);
    else merged.push([start, end]);
  }
  return merged;
};

/** Disjoint sets over the indices 0..n-1. */
export class UnionFind {
  constructor(n) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.size = Array(n).fill(1);
    this.count = n;
  }

  find(i) {
    while (this.parent[i] !== i) {
      this.parent[i] = this.parent[this.parent[i]];
      i = this.parent[i];
    }
    return i;
  }

  /** Returns false when both were already in the same set. */
  union(a, b) {
    let x = this.find(a);
    let y = this.find(b);
    if (x === y) return false;
    if (this.size[x] < this.size[y]) [x, y] = [y, x];
    this.parent[y] = x;
    this.size[x] += this.size[y];
    this.count--;
    return true;
  }
}

/** Binary heap, smallest priority first. */
export class PriorityQueue {
  items = [];

  get size() {
    return this.items.length;
  }

  push(value, priority) {
    const items = this.items;
    let i = items.length;
    while (i > 0) {
      const up = (i - 1) >> 1;
      if (items[up].priority <= priority) break;
      items[i] = items[up];
      i = up;
    }
    items[i] = { value, priority };
  }

  /** Returns { value, priority } or undefined when empty. */
  pop() {
    const items = this.items;
    const top = items[0];
    const last = items.pop();
    if (items.length === 0) return top;
    let i = 0;
    while (2 * i + 1 < items.length) {
      let child = 2 * i + 1;
      if (
        child + 1 < items.length &&
        items[child + 1].priority < items[child].priority
      ) {
        child++;
      }
      if (items[child].priority >= last.priority) break;
      items[i] = items[child];
      i = child;
    }
    items[i] = last;
    return top;
  }
}

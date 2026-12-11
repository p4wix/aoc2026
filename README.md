# 🎄 Advent of Code 2026 🎄

Solutions in JavaScript with a small runner of my own. No dependencies,
only Node 22 or newer.

## Solutions

<!--SOLUTIONS-->

![Day 01](https://badgen.net/badge/01/%E2%98%86%E2%98%86/gray)
![Day 02](https://badgen.net/badge/02/%E2%98%86%E2%98%86/gray)
![Day 03](https://badgen.net/badge/03/%E2%98%86%E2%98%86/gray)
![Day 04](https://badgen.net/badge/04/%E2%98%86%E2%98%86/gray)
![Day 05](https://badgen.net/badge/05/%E2%98%86%E2%98%86/gray)
![Day 06](https://badgen.net/badge/06/%E2%98%86%E2%98%86/gray)
![Day 07](https://badgen.net/badge/07/%E2%98%86%E2%98%86/gray)
![Day 08](https://badgen.net/badge/08/%E2%98%86%E2%98%86/gray)
![Day 09](https://badgen.net/badge/09/%E2%98%86%E2%98%86/gray)
![Day 10](https://badgen.net/badge/10/%E2%98%86%E2%98%86/gray)
![Day 11](https://badgen.net/badge/11/%E2%98%86%E2%98%86/gray)
![Day 12](https://badgen.net/badge/12/%E2%98%86%E2%98%86/gray)

<!--/SOLUTIONS-->

_Click a badge to go to the specific day._

## Results

<!--RESULTS-->

**Stars: 0/24** · total time: 0µs

| Day | Puzzle | Stars | Part 1 | Part 2 |
| --- | ------ | ----- | -----: | -----: |
| [01](src/day01/solution.js) | [Dusty Shed](https://adventofcode.com/2026/day/1) |  | - | - |

<!--/RESULTS-->

## Setup

```sh
cp .env.example .env
```

Log in to [adventofcode.com](https://adventofcode.com), copy the value of the
`session` cookie (DevTools → Application → Cookies) and paste it into `.env`:

```
AOC_SESSION_KEY=53616c7465645f5f...
```

There is nothing to install.

## Solving

```sh
npm start        # latest unlocked day
npm start 3      # a specific day
```

This creates `src/day03/solution.js` from the template, downloads your input and
the example from the puzzle page, then reruns everything on each save:

```
Day 03 - Puzzle Title

Part 1
  ✓ example: 357 412µs
  → 17435  2.51ms

Part 2
  - example: no answer yet
  - input: no answer yet
```

| Key        | What it does                                 |
| ---------- | -------------------------------------------- |
| `enter`    | run again                                    |
| `s`        | send the first unsolved part                 |
| `s!`       | send even though the example fails           |
| `s ANSWER` | send an answer typed by hand (ASCII letters) |
| `f`        | download the puzzle page again               |
| `o`        | open the puzzle in the browser               |
| `q`        | quit                                         |

After part 1 is accepted, part 2 and its example are downloaded automatically.
Started before midnight EST (06:00 in Poland), the runner waits and downloads the
input as soon as the puzzle unlocks.

## Other commands

```sh
npm run solve 3             # run once
npm run submit 3            # run and send
npm start fetch 3           # download again and sync stars from the website
npm start fetch 3 force     # also overwrite local example files
npm run all                 # run all days, verify answers and timings
npm test                    # tests of the runner and utils
```

## Writing a solution

```js
import { lines, ints, sum } from "../utils/index.js";

export const parse = (input) => lines(input).map(ints);

export function part1(rows, { isExample }) {
  return sum(rows.map((row) => row[0]));
}

export function part2(rows) {}
```

- `parse` runs separately for each part, so mutating the data is safe.
- A part can be `async`. Returning nothing means "not solved yet".
- `isExample` is for puzzles where the example uses other constants than the
  real input.
- Need a library? `npm i <name>` in the root and import it.

The example is scraped from the puzzle text, which is guesswork. If it looks
wrong, edit `example.txt`, `example2.txt` (only for a different part 2 example)
or `expected.json` in the day folder.

### Utils

| File             | Contents                                                         |
| ---------------- | ---------------------------------------------------------------- |
| `parse.js`       | `lines`, `blocks`, `ints`, `uints`, `digits`                     |
| `math.js`        | `sum`, `product`, `mod`, `gcd`, `lcm`                            |
| `grid.js`        | `Grid`, `DIRS4`, `DIRS8`                                         |
| `collections.js` | `counter`, `memo`, `combinations`, `mergeRanges`, `UnionFind`, `PriorityQueue` |
| `search.js`      | `bfs`, `dijkstra`                                                |

## Sending answers safely

The runner remembers rejected answers and "too high" / "too low" hints, refuses
to send a value that cannot be right, and respects the cooldown even after a
restart.

Puzzle inputs, examples and `.env` are ignored by git, because Advent of Code
[asks not to redistribute them](https://adventofcode.com/about#faq_copying).

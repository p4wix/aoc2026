// prettier-ignore
export const DIRS4 = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // up, right, down, left
// prettier-ignore
export const DIRS8 = [...DIRS4, [1, -1], [1, 1], [-1, 1], [-1, -1]];

export class Grid {
  constructor(rows) {
    this.rows = rows;
    this.height = rows.length;
    this.width = Math.max(0, ...rows.map((row) => row.length));
  }

  static from(text, map = (char) => char) {
    return new Grid(text.split("\n").map((line) => [...line].map(map)));
  }

  has(x, y) {
    return y >= 0 && y < this.height && x >= 0 && x < this.rows[y].length;
  }

  get(x, y) {
    return this.rows[y]?.[x];
  }

  set(x, y, value) {
    if (this.has(x, y)) this.rows[y][x] = value;
  }

  *cells() {
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.rows[y].length; x++) {
        yield [x, y, this.rows[y][x]];
      }
    }
  }

  /** Positions of every cell equal to `value`. */
  findAll(value) {
    return [...this.cells()]
      .filter((cell) => cell[2] === value)
      .map(([x, y]) => [x, y]);
  }

  find(value) {
    return this.findAll(value)[0];
  }

  /** Neighbours that are inside the grid, as [x, y, value]. */
  neighbors(x, y, dirs = DIRS4) {
    return dirs
      .map(([dx, dy]) => [x + dx, y + dy])
      .filter(([nx, ny]) => this.has(nx, ny))
      .map(([nx, ny]) => [nx, ny, this.rows[ny][nx]]);
  }

  clone() {
    return new Grid(this.rows.map((row) => [...row]));
  }

  toString() {
    return this.rows.map((row) => row.join("")).join("\n");
  }
}

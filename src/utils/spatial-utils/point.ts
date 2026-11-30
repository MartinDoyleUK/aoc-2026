import { parseColRow } from './col-row.ts';
import { type ColRow } from './spatial-types.ts';
import { CARDINAL_VECTORS, Vector } from './vector.ts';

type ApplyVectorOptions = {
  /**
   * `true` subtracts the vector instead of adding it (default `false`).
   */
  reverse?: boolean;
};

/**
 * Immutable 2D point, addressed by `{ row, col }`.
 *
 * A `Point` can be constructed from:
 * - a `{ row, col }` object,
 * - a `"row,col"` string (e.g. `"3,5"`),
 * - or a `Symbol.for('row,col')`.
 */
export class Point {
  /**
   * Column index for this point.
   */
  public get col(): number {
    return this.#col;
  }

  /**
   * Stable symbol identifier based on the point string representation.
   */
  public get id(): symbol {
    return Symbol.for(this.toString());
  }

  /**
   * Row index for this point.
   */
  public get row(): number {
    return this.#row;
  }

  #col: number;

  #row: number;

  /**
   * Create a point from `{ row, col }`, a `"row,col"` string, or `Symbol.for('row,col')`.
   * @param params - Coordinates as an object, string, or symbol.
   * @throws SyntaxError when a string/symbol cannot be parsed.
   * @example
   * new Point({ row: 1, col: 2 });
   * new Point('1,2');
   * new Point(Symbol.for('1,2'));
   */
  public constructor(params: ColRow | string | symbol) {
    const { col, row } = parseColRow(params, 'Point');
    this.#col = col;
    this.#row = row;
  }

  /**
   * Order two points by row, then by column, for use with `sort`.
   * @param a - The first point.
   * @param b - The second point.
   * @returns A negative number when `a` comes first, a positive number when `b` does, and `0` when they are equal.
   * @example
   * points.toSorted(Point.compare);
   */
  public static compare(a: Point, b: Point): number {
    if (a.col === b.col && a.row === b.row) {
      return 0;
    } else if (a.row < b.row) {
      return -1;
    } else if (a.row > b.row) {
      return 1;
    } else if (a.col < b.col) {
      return -1;
    } else {
      return 1;
    }
  }

  /**
   * Create a Point from a column and row object.
   * @param params - Object containing col and row coordinates.
   * @param params.col - The column index.
   * @param params.row - The row index.
   * @returns A new Point instance.
   * @example
   * const point = Point.fromColRow({ col: 3, row: 7 });
   */
  public static fromColRow({ col, row }: ColRow): Point {
    return new Point({ col, row });
  }

  /**
   * Create a Point from a Symbol identifier.
   * The symbol description must be in "row,col" format.
   * @param id - Symbol with description in "row,col" format.
   * @returns A new Point instance.
   * @throws SyntaxError if the symbol has no description or cannot be parsed.
   * @example
   * const point = Point.fromId(Symbol.for('7,3'));
   */
  public static fromId(id: symbol): Point {
    return new Point(id);
  }

  /**
   * Create a Point from a string in "row,col" format.
   * @param id - String in "row,col" format.
   * @returns A new Point instance.
   * @throws SyntaxError if the string cannot be parsed.
   * @example
   * const point = Point.fromString('7,3');
   */
  public static fromString(id: string): Point {
    return new Point(id);
  }

  /**
   * Move the point by a vector.
   * @param vector - The vector to apply.
   * @param options - Optional settings.
   * @param options.reverse - When `true`, subtract the vector instead.
   * @returns A new translated `Point`.
   * @example
   * new Point({ row: 1, col: 1 }).applyVector(new Vector({ row: 0, col: 2 })); // => Point(1,3)
   * new Point({ row: 1, col: 1 }).applyVector(new Vector({ row: 0, col: 2 }), { reverse: true }); // => Point(1,-1)
   */
  public applyVector(
    vector: Vector,
    { reverse = false }: ApplyVectorOptions = {},
  ): Point {
    const newCol = reverse ? this.#col - vector.col : this.#col + vector.col;
    const newRow = reverse ? this.#row - vector.row : this.#row + vector.row;

    return new Point({ col: newCol, row: newRow });
  }

  /**
   * Check whether another point has the same row and column.
   * @param other - The point to compare against.
   * @returns `true` when both row and col match.
   */
  public equals(other: Point): boolean {
    return this.#col === other.#col && this.#row === other.#row;
  }

  /**
   * Calculate the Euclidean distance to another point.
   * @param point - The destination point.
   * @returns The straight-line distance.
   * @example
   * new Point({ row: 0, col: 0 }).getDistanceTo(new Point({ row: 3, col: 4 })); // => 5
   */
  public getDistanceTo(point: Point): number {
    const vector = this.getVectorTo(point);
    return Math.hypot(vector.col, vector.row);
  }

  /**
   * Get the vector needed to travel from this point to another point.
   * @param point - The destination point.
   * @returns A `Vector` representing the delta.
   */
  public getVectorTo(point: Point): Vector {
    return new Vector({
      col: point.col - this.#col,
      row: point.row - this.#row,
    });
  }

  /**
   * Get all neighbouring points in the given directions. Note that it does not check for the validity of the points returned.
   * @param directions - The directions to check (defaults to cardinal directions).
   * @returns An array of adjacent points.
   * @example
   * const p = new Point({ row: 1, col: 1 });
   * p.getNeighbours(); // => [Point(0,1), Point(1,2), Point(2,1), Point(1,0)]
   */
  public getNeighbours(directions: Vector[] = CARDINAL_VECTORS): Point[] {
    return directions.map((dir) => this.applyVector(dir));
  }

  /**
   * String representation suitable for JSON logging.
   * @returns `"Point(row,col)"`.
   */
  public toJSON(): string {
    return `Point(${this.toString()})`;
  }

  /**
   * Convert the point to `"row,col"` form. This is also what a template
   * literal uses, so `${point}` gives the same text.
   * @returns The coordinate string.
   * @example
   * new Point({ row: 3, col: 5 }).toString(); // => "3,5"
   */
  public toString(): string {
    return `${this.#row},${this.#col}`;
  }
}

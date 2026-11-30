import { Point } from './point.ts';
import { CARDINAL_VECTORS, type Vector, VECTORS } from './vector.ts';

type GridDataMap<TGridData> = Map<number, Map<number, TGridData>>;

type GridTraversalFn<TCustomContext, TGridData> = (options: {
  customContext?: TCustomContext;
  debug?: boolean;
  directions?: Vector[];
  multipath: boolean;
  onVisit: (
    info: StandardTraversalContext & TCustomContext & VisitInfo<TGridData>,
  ) => VisitResult;
  skipEmpty?: boolean;
  start: Point;
  traversalType: 'bfs' | 'dfs';
}) => StandardTraversalContext & TCustomContext;

type SetOptions = {
  /**
   * `true` throws when the point is outside the grid instead of growing the
   * grid to fit it (default `false`).
   */
  strictBounds?: boolean;
};

type PointAndValue<TGridData> = {
  point: Point;
  value?: TGridData;
};

type StandardTraversalContext = {
  directions: Vector[];
  globalVisited: Set<string>;
};

/**
 * One entry in the traversal's to-do list. A step records only where it came
 * from, so the full path is rebuilt on demand by following `cameFrom` back to
 * the start, and nothing is copied when a step is queued.
 */
type TraversalStep<TGridData> = {
  cameFrom: TraversalStep<TGridData> | undefined;
  key: string;
  pointAndValue: PointAndValue<TGridData>;
};

type VisitInfo<TGridData> = {
  path: PointAndValue<TGridData>[];
  thisPathVisited: Set<string>;
  thisPointAndValue: PointAndValue<TGridData>;
};

type VisitResult = { abort: boolean; visitNeighbours: boolean };

const pointAndValueToString = <TGridData>(
  pointAndValue: PointAndValue<TGridData>,
): string => {
  const { point, value } = pointAndValue;
  return `${point.row},${point.col}=${value}`;
};

const pathToString = <TGridData>(path: PointAndValue<TGridData>[]): string => {
  if (!path || path.length === 0) {
    return '<empty>';
  }

  return path.map(({ point: { col, row } }) => `${row},${col}`).join('=>');
};

/**
 * Convert visit information (used during traversal) into a readable string.
 * @param visitInfo - The visitation context from {@link Grid.traverse}.
 * @returns A formatted string describing the visited point and path.
 */
export const visitInfoToString = <TGridData>(
  visitInfo: VisitInfo<TGridData>,
): string => {
  const { path, thisPointAndValue } = visitInfo;
  return `${pointAndValueToString(thisPointAndValue)} (path=${pathToString<TGridData>(path)})`;
};

/**
 * A sparse 2D grid wrapper with convenience helpers and traversal support.
 * The grid stores values by `{ row, col }` coordinates and exposes:
 * - random access via {@link Grid.at},
 * - bounds checks via {@link Grid.boundsContain},
 * - iteration via `for...of`,
 * - and BFS/DFS traversal via {@link Grid.traverse}.
 * @template TGridData - The type stored at each grid cell.
 * @template TTraversalContext - Additional context merged into traversal callbacks.
 */
export class Grid<
  TGridData,
  TTraversalContext extends Record<string, unknown> = {},
> {
  /**
   * The number of columns currently represented in the grid.
   */
  public get numCols() {
    return this.#numCols;
  }

  /**
   * The number of rows currently represented in the grid.
   */
  public get numRows() {
    return this.#numRows;
  }

  #data: GridDataMap<TGridData> = new Map();

  #numCols = 0;

  #numRows = 0;

  /**
   * Create a new grid from a 2D array of data.
   * @param gridData - A rectangular or ragged matrix of values.
   * @example
   * const grid = new Grid([
   *   [1, 2],
   *   [3, 4],
   * ]);
   */
  public constructor(gridData: TGridData[][]) {
    this.#numRows = gridData.length;

    for (let row = 0; row < gridData.length; row++) {
      const nextRow = this.#data.get(row) ?? new Map<number, TGridData>();

      for (let col = 0; col < gridData[row]!.length; col++) {
        if (col + 1 > this.#numCols) {
          this.#numCols = col + 1;
        }

        nextRow.set(col, gridData[row]![col]!);
      }

      this.#data.set(row, nextRow);
    }
  }

  /**
   * Retrieve the value stored at a point.
   * @param point - The point to read (optional; `undefined` returns `undefined`).
   * @returns The stored value, or `undefined` if out of bounds or empty.
   * @example
   * grid.at(new Point({ row: 0, col: 1 }));
   */
  public at(point?: Point): TGridData | undefined {
    if (!point) {
      return undefined;
    }

    return this.#data.get(point.row)?.get(point.col);
  }

  /**
   * Check whether a point falls within the current grid bounds.
   * @param point - The point to evaluate.
   * @returns `true` if the point is inside the grid rectangle.
   */
  public boundsContain(point: Point): boolean {
    const { col, row } = point;
    return row >= 0 && row < this.#numRows && col >= 0 && col < this.#numCols;
  }

  /**
   * Check whether a value exists at the given point.
   * @param point - The point to check.
   * @returns `true` if a value is present at the point.
   */
  public exists(point: Point): boolean {
    const rowExists = this.#data.has(point.row);
    return rowExists && this.#data.get(point.row)!.has(point.col);
  }

  /**
   * Get all valid neighbours of a point in the specified directions.
   * Only neighbours that fall within the grid bounds are returned.
   * @param point - The point whose neighbours to retrieve.
   * @param directions - The directional vectors to check (e.g., cardinal or diagonal directions) - defaults to cardinal if not supplied.
   * @returns An array of neighbour points and their values, filtered to only include points within bounds.
   * @example
   * const neighbours = grid.getNeighbours(
   *   new Point({ row: 1, col: 1 }),
   *   [VECTORS.N, VECTORS.E, VECTORS.S, VECTORS.W]
   * );
   */
  public getNeighbours(
    point: Point,
    directions: Vector[] = CARDINAL_VECTORS,
  ): PointAndValue<TGridData>[] {
    const neighbourPoints = point.getNeighbours(directions);
    const validPoints = neighbourPoints.filter((nextPoint) =>
      this.boundsContain(nextPoint),
    );
    return validPoints.map((neighbour) => ({
      point: neighbour,
      value: this.at(neighbour),
    }));
  }

  /**
   * Set the value at a given point.
   * If the point is outside the current bounds, the grid dimensions are expanded
   * unless `strictBounds` is `true`, in which case an error is thrown.
   * @param point - The point to set.
   * @param value - The value to store at that point.
   * @param options - Optional settings.
   * @param options.strictBounds - If `true`, throw an error when the point is out of bounds (default: `false`).
   * @throws RangeError if the point has a negative row or column: the grid starts at `0,0` and only grows down and to the right.
   * @throws Error if `strictBounds` is `true` and the point is outside the grid bounds.
   * @example
   * grid.set(point, '#'); // grows the grid if the point is outside it
   * grid.set(point, '#', { strictBounds: true }); // throws instead
   */
  public set(
    point: Point,
    value: TGridData,
    { strictBounds = false }: SetOptions = {},
  ): void {
    if (point.row < 0 || point.col < 0) {
      throw new RangeError(
        `Point ${point.toString()} has a negative coordinate; a grid starts at 0,0`,
      );
    }

    if (strictBounds && !this.boundsContain(point)) {
      throw new Error(
        `Point ${point.toString()} is out of bounds (grid is ${this.#numRows}x${this.#numCols})`,
      );
    }

    const rowMap = this.#data.get(point.row) ?? new Map<number, TGridData>();
    rowMap.set(point.col, value);
    this.#data.set(point.row, rowMap);

    // Expand bounds if necessary
    if (point.row >= this.#numRows) {
      this.#numRows = point.row + 1;
    }

    if (point.col >= this.#numCols) {
      this.#numCols = point.col + 1;
    }
  }

  /**
   * Iterate over the populated cells in row-major order: top row first, and
   * left to right within a row, whatever order the cells were added in.
   * @example
   * for (const { point, value } of grid) {
   *   // ...
   * }
   */
  *[Symbol.iterator]() {
    // Walk the coordinates in order and yield the cells that hold a value.
    // Walking the maps themselves would give insertion order, which stops
    // being row-major as soon as set() adds a cell out of sequence.
    for (let row = 0; row < this.#numRows; row++) {
      const rowMap = this.#data.get(row);
      if (rowMap === undefined) {
        continue;
      }

      for (let col = 0; col < this.#numCols; col++) {
        if (rowMap.has(col)) {
          yield {
            col,
            point: new Point({ col, row }),
            row,
            value: rowMap.get(col) as TGridData,
          };
        }
      }
    }
  }

  /**
   * Render the grid as a multi-line string.
   * Missing cells (e.g. in ragged input) are rendered as `.` to make
   * irregular shapes visually obvious.
   * @param mapper - Optional transform for each stored value.
   * @returns A string representation of the grid, one row per line.
   * @example
   * const grid = new Grid([
   *   [1, 2],
   *   [3, 4],
   * ]);
   * grid.toString(); // "12\n34"
   * // Using a mapper
   * grid.toString((value) => (value === 1 ? '#' : '.')); // "#.\n.."
   */
  public toString(mapper?: (value: TGridData) => string): string {
    const rows: string[] = [];
    for (let row = 0; row < this.#numRows; row++) {
      let rowStr = '';
      for (let col = 0; col < this.#numCols; col++) {
        const value = this.#data.get(row)?.get(col);
        if (value === undefined) {
          rowStr += '.';
        } else {
          rowStr += mapper ? mapper(value) : String(value);
        }
      }

      rows.push(rowStr);
    }

    return rows.join('\n');
  }

  /**
   * Traverse the grid using BFS or DFS starting from a given point.
   * The traversal is driven entirely by the `onVisit` callback, which can:
   * - stop the traversal early (`abort: true`),
   * - or prevent visiting neighbours for a node (`visitNeighbours: false`).
   * In addition to the current point and value, your callback receives:
   * - `path` – the path of `(point, value)` pairs taken to reach this node,
   * - `thisPathVisited` – a set of points visited on this path (used when `multipath` is `true`),
   * - `globalVisited` – a set of all points visited so far,
   * - `directions` – the vectors used to explore neighbours.
   * @param options - The traversal to run.
   * @param options.start - The starting point for traversal.
   * @param options.traversalType - `'bfs'` for breadth-first search or `'dfs'` for depth-first search.
   * @param options.customContext - Custom context to merge into traversal callbacks.
   * @param options.debug - Whether to log each visit for debugging.
   * @param options.directions - The directions to use when exploring neighbours.
   * @param options.multipath - When `true`, track per-path visited state instead of global only.
   * @param options.skipEmpty - When `true`, skip visiting coordinates where {@link Grid.exists} is false.
   * @param options.onVisit - Callback invoked for each visited node.
   * @example
   * // Count reachable cells from the top-left corner
   * const grid = linesToNumberGrid(['123', '456']);
   * let count = 0;
   * grid.traverse({
   *   multipath: false,
   *   onVisit: () => {
   *     count++;
   *     return { abort: false, visitNeighbours: true };
   *   },
   *   start: new Point({ row: 0, col: 0 }),
   *   traversalType: 'bfs',
   * });
   */
  public traverse: GridTraversalFn<TTraversalContext, TGridData> = ({
    customContext = {} as TTraversalContext,
    debug = false,
    directions = [VECTORS.N, VECTORS.E, VECTORS.S, VECTORS.W],
    multipath,
    onVisit,
    skipEmpty = false,
    start,
    traversalType,
  }) => {
    const globalVisited = new Set<string>();
    const standardContext: StandardTraversalContext = {
      directions,
      globalVisited,
    };
    const context: StandardTraversalContext & TTraversalContext = {
      ...customContext,
      ...standardContext,
    };

    // The steps that led to a step, oldest first, not including the step itself
    const getPathTo = (
      step: TraversalStep<TGridData>,
    ): PointAndValue<TGridData>[] => {
      const path: PointAndValue<TGridData>[] = [];
      for (
        let previous = step.cameFrom;
        previous !== undefined;
        previous = previous.cameFrom
      ) {
        path.push(previous.pointAndValue);
      }

      return path.toReversed();
    };

    // Whether a point is the step itself or anywhere on the path that led to it
    const isOnPathTo = (
      step: TraversalStep<TGridData>,
      key: string,
    ): boolean => {
      for (
        let current: TraversalStep<TGridData> | undefined = step;
        current !== undefined;
        current = current.cameFrom
      ) {
        if (current.key === key) {
          return true;
        }
      }

      return false;
    };

    const visit = (step: TraversalStep<TGridData>): VisitResult => {
      // The path and its set are only worked out if the callback asks for them
      let path: PointAndValue<TGridData>[] | undefined;
      const visitInfo: VisitInfo<TGridData> = {
        get path() {
          path ??= getPathTo(step);
          return path;
        },
        get thisPathVisited() {
          return new Set(
            this.path.map((pathStep) => pathStep.point.toString()),
          );
        },
        thisPointAndValue: step.pointAndValue,
      };

      const visitResult = onVisit(
        Object.defineProperties(
          { ...context },
          Object.getOwnPropertyDescriptors(visitInfo),
        ) as StandardTraversalContext &
          TTraversalContext &
          VisitInfo<TGridData>,
      );

      if (debug) {
        console.log(
          `Visiting ${visitInfoToString(visitInfo)} ... ${visitResult.visitNeighbours ? '✅' : '❌'}`,
        );
      }

      return visitResult;
    };

    const toVisit: TraversalStep<TGridData>[] = [];
    if (!skipEmpty || this.exists(start)) {
      toVisit.push({
        cameFrom: undefined,
        key: start.toString(),
        pointAndValue: { point: start, value: this.at(start) },
      });
    }

    // Breadth-first takes the oldest step, depth-first the newest. Taking the
    // oldest by moving an index along the array costs nothing; `shift()` would
    // move every remaining step down one place each time.
    let nextIndex = 0;
    const takeNextStep =
      traversalType === 'bfs'
        ? () => toVisit[nextIndex++]
        : () => toVisit.pop();

    let thisStep: TraversalStep<TGridData> | undefined;
    while ((thisStep = takeNextStep()) !== undefined) {
      // Without multipath a point is visited once, however many routes reach it
      if (!multipath && globalVisited.has(thisStep.key)) {
        continue;
      }

      globalVisited.add(thisStep.key);
      const { abort, visitNeighbours } = visit(thisStep);
      if (abort) {
        break;
      }

      if (!visitNeighbours) {
        continue;
      }

      for (const nextDir of directions) {
        const nextNeighbour = thisStep.pointAndValue.point.applyVector(nextDir);
        if (skipEmpty && !this.exists(nextNeighbour)) {
          continue;
        }

        if (!this.boundsContain(nextNeighbour)) {
          continue;
        }

        // With multipath a route may not cross itself. Without it, a point
        // already visited would only be skipped later, so do not queue it.
        const key = nextNeighbour.toString();
        const alreadySeen = multipath
          ? isOnPathTo(thisStep, key)
          : globalVisited.has(key);
        if (!alreadySeen) {
          toVisit.push({
            cameFrom: thisStep,
            key,
            pointAndValue: {
              point: nextNeighbour,
              value: this.at(nextNeighbour),
            },
          });
        }
      }
    }

    return context;
  };
}

import { toCacheKey } from '../function-utils.ts';
import { PriorityQueue } from '../priority-queue.ts';

/**
 * A neighbour of a node, with the cost of the step to reach it.
 */
export type CostedNeighbour<TNode> = {
  cost: number;
  node: TNode;
};

/**
 * What a search found.
 */
export type SearchResult<TNode> = {
  /**
   * The cheapest cost from the start to a node, or `undefined` if the search
   * did not reach it. For a breadth-first search the cost is the number of steps.
   */
  getCostTo: (node: TNode) => number | undefined;
  /**
   * The cheapest route from the start to a node, both ends included, or
   * `undefined` if the search did not reach it.
   */
  getPathTo: (node: TNode) => TNode[] | undefined;
  /**
   * The first node for which `isGoal` returned `true`, if there was one.
   */
  goal: TNode | undefined;
  /**
   * The cost of reaching {@link SearchResult.goal}, or `undefined` without one.
   */
  goalCost: number | undefined;
  /**
   * How many different nodes the search reached, the start included.
   */
  numReached: number;
};

type BreadthFirstSearchOptions<TNode> = CommonSearchOptions<TNode> & {
  /**
   * The nodes one step away from a node.
   */
  getNeighbours: (node: TNode) => Iterable<TNode>;
};

type CommonSearchOptions<TNode> = {
  /**
   * Turn a node into a string that is the same for equal nodes. The default,
   * `toCacheKey`, compares strings, numbers, `Point`s, plain objects and
   * arrays by value. Pass your own for speed, e.g. `` ({ col, row }) => `${row},${col}` ``.
   */
  getKey?: (node: TNode) => string;
  /**
   * Stop as soon as this returns `true` for a node. Without it the search
   * visits everything reachable.
   */
  isGoal?: (node: TNode) => boolean;
  /**
   * Where the search begins.
   */
  start: TNode;
};

type DijkstraOptions<TNode> = CommonSearchOptions<TNode> & {
  /**
   * The nodes one step away from a node, each with the cost of that step.
   * A cost may be zero but never negative.
   */
  getNeighbours: (node: TNode) => Iterable<CostedNeighbour<TNode>>;
};

// What a search knows about a node it has reached
type Reached<TNode> = {
  cameFromKey: string | undefined;
  cost: number;
  node: TNode;
};

const buildResult = <TNode>(
  reached: Map<string, Reached<TNode>>,
  getKey: (node: TNode) => string,
  goal: TNode | undefined,
): SearchResult<TNode> => {
  const getCostTo = (node: TNode) => reached.get(getKey(node))?.cost;

  const getPathTo = (node: TNode) => {
    const path: TNode[] = [];
    let current = reached.get(getKey(node));
    if (current === undefined) {
      return undefined;
    }

    // Follow each node back to the one it was reached from, then reverse
    while (current !== undefined) {
      path.push(current.node);
      current =
        current.cameFromKey === undefined
          ? undefined
          : reached.get(current.cameFromKey);
    }

    return path.toReversed();
  };

  return {
    getCostTo,
    getPathTo,
    goal,
    goalCost: goal === undefined ? undefined : getCostTo(goal),
    numReached: reached.size,
  };
};

/**
 * Explore outwards from a start node one step at a time, nearest nodes first.
 * Use it when every step costs the same: the first time it reaches a node is
 * by a route with the fewest steps.
 *
 * The graph does not have to exist up front. `getNeighbours` is asked for a
 * node's neighbours only when the search gets there, so the "nodes" can be
 * puzzle states that are worked out on the fly.
 * @template TNode - The type of a node: a string, a number, a `Point`, or a plain object describing a state.
 * @param options - The search to run.
 * @param options.start - Where the search begins.
 * @param options.getNeighbours - The nodes one step away from a node.
 * @param options.isGoal - Stop as soon as this returns `true` for a node.
 * @param options.getKey - Turn a node into a string that is the same for equal nodes.
 * @returns The costs (numbers of steps) and routes the search found.
 * @example
 * // Fewest steps through a maze held in a Grid<string>, avoiding walls
 * const result = breadthFirstSearch({
 *   getNeighbours: (point) =>
 *     grid
 *       .getNeighbours(point, CARDINAL_VECTORS)
 *       .filter(({ value }) => value !== '#')
 *       .map(({ point: neighbour }) => neighbour),
 *   isGoal: (point) => point.equals(end),
 *   start,
 * });
 * result.goalCost; // => the number of steps, or undefined if there is no way through
 * result.getPathTo(end); // => [start, ..., end]
 */
export const breadthFirstSearch = <TNode>({
  getKey = toCacheKey,
  getNeighbours,
  isGoal,
  start,
}: BreadthFirstSearchOptions<TNode>): SearchResult<TNode> => {
  const reached = new Map<string, Reached<TNode>>([
    [getKey(start), { cameFromKey: undefined, cost: 0, node: start }],
  ]);

  // A queue read by moving an index along it: first in, first out
  const toVisit: Array<{ key: string; node: TNode }> = [
    { key: getKey(start), node: start },
  ];

  for (const { key, node } of toVisit) {
    if (isGoal?.(node)) {
      return buildResult(reached, getKey, node);
    }

    const { cost } = reached.get(key)!;
    for (const neighbour of getNeighbours(node)) {
      const neighbourKey = getKey(neighbour);
      if (!reached.has(neighbourKey)) {
        reached.set(neighbourKey, {
          cameFromKey: key,
          cost: cost + 1,
          node: neighbour,
        });
        toVisit.push({ key: neighbourKey, node: neighbour });
      }
    }
  }

  return buildResult(reached, getKey, undefined);
};

/**
 * Find the cheapest routes from a start node when steps have different costs
 * (Dijkstra's algorithm). It always continues from the cheapest node it has
 * not yet finished, so the first time it takes a node from the queue, that
 * node's cost is final.
 *
 * As with {@link breadthFirstSearch}, the graph can be worked out on the fly:
 * `getNeighbours` is only asked about nodes the search reaches.
 * @template TNode - The type of a node: a string, a number, a `Point`, or a plain object describing a state.
 * @param options - The search to run.
 * @param options.start - Where the search begins.
 * @param options.getNeighbours - The nodes one step away from a node, each with the cost of that step.
 * @param options.isGoal - Stop as soon as this returns `true` for a node. Its cost is then final.
 * @param options.getKey - Turn a node into a string that is the same for equal nodes.
 * @returns The costs and routes the search found.
 * @throws RangeError if a step has a negative cost, which Dijkstra's algorithm cannot handle.
 * @example
 * // Cheapest route across a Grid<number> where each cell's value is the cost of entering it
 * const result = dijkstra({
 *   getNeighbours: (point) =>
 *     grid
 *       .getNeighbours(point, CARDINAL_VECTORS)
 *       .map(({ point: neighbour, value }) => ({ cost: value ?? 0, node: neighbour })),
 *   isGoal: (point) => point.equals(end),
 *   start,
 * });
 * result.goalCost; // => the lowest total cost
 * @example
 * // A state search: position plus the direction you are facing
 * const result = dijkstra({
 *   getNeighbours: ({ facing, position }) => [
 *     { cost: 1, node: { facing, position: position.applyVector(facing) } },
 *     { cost: 1000, node: { facing: turnLeft(facing), position } },
 *   ],
 *   isGoal: ({ position }) => position.equals(end),
 *   start: { facing: VECTORS.E, position: startPoint },
 * });
 */
export const dijkstra = <TNode>({
  getKey = toCacheKey,
  getNeighbours,
  isGoal,
  start,
}: DijkstraOptions<TNode>): SearchResult<TNode> => {
  const reached = new Map<string, Reached<TNode>>([
    [getKey(start), { cameFromKey: undefined, cost: 0, node: start }],
  ]);

  const toVisit = new PriorityQueue<{ key: string; node: TNode }>();
  toVisit.enqueue({ priority: 0, value: { key: getKey(start), node: start } });

  let next = toVisit.dequeue();
  for (; next !== undefined; next = toVisit.dequeue()) {
    const {
      priority: cost,
      value: { key, node },
    } = next;

    // A node is queued again each time a cheaper route to it turns up. The
    // dearer entries are still in the queue; skip them when they surface.
    if (cost > reached.get(key)!.cost) {
      continue;
    }

    if (isGoal?.(node)) {
      return buildResult(reached, getKey, node);
    }

    for (const { cost: stepCost, node: neighbour } of getNeighbours(node)) {
      if (stepCost < 0) {
        throw new RangeError(
          `Step from ${key} to ${getKey(neighbour)} has a negative cost (${stepCost}), which Dijkstra's algorithm cannot handle`,
        );
      }

      const neighbourKey = getKey(neighbour);
      const neighbourCost = cost + stepCost;
      const knownCost = reached.get(neighbourKey)?.cost ?? Infinity;
      if (neighbourCost < knownCost) {
        reached.set(neighbourKey, {
          cameFromKey: key,
          cost: neighbourCost,
          node: neighbour,
        });
        toVisit.enqueue({
          priority: neighbourCost,
          value: { key: neighbourKey, node: neighbour },
        });
      }
    }
  }

  return buildResult(reached, getKey, undefined);
};

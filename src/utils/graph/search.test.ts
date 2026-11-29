import { describe, expect, it } from 'vitest';

import {
  CARDINAL_VECTORS,
  linesToNumberGrid,
  linesToStringGrid,
  Point,
} from '../spatial-utils/index.ts';

import { breadthFirstSearch, dijkstra } from './search.ts';
import { WeightedGraph } from './weighted-graph.ts';

// a - b - c - d, plus a shortcut a - e - d
const LINKS: Record<string, string[]> = {
  a: ['b', 'e'],
  b: ['a', 'c'],
  c: ['b', 'd'],
  d: ['c', 'e'],
  e: ['a', 'd'],
  island: [],
};
const getLinked = (node: string) => LINKS[node] ?? [];

describe('breadthFirstSearch()', () => {
  it('should count the fewest steps from the start to every node it reaches', () => {
    const result = breadthFirstSearch({ getNeighbours: getLinked, start: 'a' });

    expect(result.getCostTo('a')).toBe(0);
    expect(result.getCostTo('b')).toBe(1);
    expect(result.getCostTo('e')).toBe(1);
    expect(result.getCostTo('c')).toBe(2);
    expect(result.getCostTo('d')).toBe(2);
    expect(result.numReached).toBe(5);
  });

  it('should report the route with the fewest steps, both ends included', () => {
    const result = breadthFirstSearch({ getNeighbours: getLinked, start: 'a' });

    expect(result.getPathTo('a')).toEqual(['a']);
    expect(result.getPathTo('d')).toEqual(['a', 'e', 'd']);
  });

  it('should report nothing for a node it cannot reach', () => {
    const result = breadthFirstSearch({ getNeighbours: getLinked, start: 'a' });

    expect(result.getCostTo('island')).toBeUndefined();
    expect(result.getPathTo('island')).toBeUndefined();
  });

  it('should stop at the first goal and report it', () => {
    const asked: string[] = [];
    const result = breadthFirstSearch({
      getNeighbours: (node: string) => {
        asked.push(node);
        return getLinked(node);
      },
      isGoal: (node) => node === 'e',
      start: 'a',
    });

    expect(result.goal).toBe('e');
    expect(result.goalCost).toBe(1);
    // It never needed to look beyond the start's neighbours
    expect(asked).toEqual(['a', 'b']);
  });

  it('should report no goal when the goal cannot be reached', () => {
    const result = breadthFirstSearch({
      getNeighbours: getLinked,
      isGoal: (node) => node === 'island',
      start: 'a',
    });

    expect(result.goal).toBeUndefined();
    expect(result.goalCost).toBeUndefined();
    expect(result.numReached).toBe(5);
  });

  it('should treat equal Points as the same node', () => {
    const grid = linesToStringGrid(['S.#', '.##', '..E']);
    const end = new Point({ col: 2, row: 2 });

    const result = breadthFirstSearch({
      getNeighbours: (point: Point) =>
        grid
          .getNeighbours(point, CARDINAL_VECTORS)
          .filter(({ value }) => value !== '#')
          .map(({ point: neighbour }) => neighbour),
      isGoal: (point) => point.equals(end),
      start: new Point({ col: 0, row: 0 }),
    });

    expect(result.goalCost).toBe(4);
    expect(result.getPathTo(end)?.map(String)).toEqual([
      '0,0',
      '1,0',
      '2,0',
      '2,1',
      '2,2',
    ]);
  });

  it('should use getKey to decide which nodes are the same', () => {
    // Nodes are numbers, but getKey says only their remainder mod 3 matters
    const result = breadthFirstSearch({
      getKey: (node: number) => `${node % 3}`,
      getNeighbours: (node: number) => [node + 1],
      start: 0,
    });

    expect(result.numReached).toBe(3);
    expect(result.getCostTo(5)).toBe(2);
  });
});

describe('dijkstra()', () => {
  // a -> b costs 7, b -> c costs 2, a -> c costs 10, c -> d costs 1
  const graph = new WeightedGraph<string>();
  graph.addEdge('a', 'b', { cost: 7 });
  graph.addEdge('b', 'c', { cost: 2 });
  graph.addEdge('a', 'c', { cost: 10 });
  graph.addEdge('c', 'd', { cost: 1 });
  graph.addNode('island');

  it('should find the cheapest cost to every node, not the fewest steps', () => {
    const result = dijkstra({
      getNeighbours: (node: string) => graph.getNeighbours(node),
      start: 'a',
    });

    expect(result.getCostTo('a')).toBe(0);
    expect(result.getCostTo('b')).toBe(7);
    // a -> b -> c (9) beats the direct a -> c (10)
    expect(result.getCostTo('c')).toBe(9);
    expect(result.getCostTo('d')).toBe(10);
    expect(result.numReached).toBe(4);
  });

  it('should report the cheapest route, both ends included', () => {
    const result = dijkstra({
      getNeighbours: (node: string) => graph.getNeighbours(node),
      start: 'a',
    });

    expect(result.getPathTo('d')).toEqual(['a', 'b', 'c', 'd']);
    expect(result.getPathTo('island')).toBeUndefined();
  });

  it('should stop at the goal with its final cost', () => {
    const result = dijkstra({
      getNeighbours: (node: string) => graph.getNeighbours(node),
      isGoal: (node) => node === 'c',
      start: 'a',
    });

    expect(result.goal).toBe('c');
    expect(result.goalCost).toBe(9);
    // d is only reachable through c, and the search stopped at c
    expect(result.getCostTo('d')).toBeUndefined();
  });

  it('should report no goal when the goal cannot be reached', () => {
    const result = dijkstra({
      getNeighbours: (node: string) => graph.getNeighbours(node),
      isGoal: (node) => node === 'island',
      start: 'a',
    });

    expect(result.goal).toBeUndefined();
    expect(result.goalCost).toBeUndefined();
  });

  it('should allow steps that cost nothing', () => {
    const free = new WeightedGraph<string>();
    free.addEdge('a', 'b', { cost: 0 });
    free.addEdge('b', 'c', { cost: 0 });

    const result = dijkstra({
      getNeighbours: (node: string) => free.getNeighbours(node),
      start: 'a',
    });

    expect(result.getCostTo('c')).toBe(0);
  });

  it('should refuse a negative step cost', () => {
    const negative = new WeightedGraph<string>();
    negative.addEdge('a', 'b', { cost: -1 });

    expect(() =>
      dijkstra({
        getNeighbours: (node: string) => negative.getNeighbours(node),
        start: 'a',
      }),
    ).toThrow(RangeError);
  });

  it('should find the cheapest route across a grid of entry costs', () => {
    const grid = linesToNumberGrid(['1999', '1199', '9111', '9991']);
    const end = new Point({ col: 3, row: 3 });

    const result = dijkstra({
      getNeighbours: (point: Point) =>
        grid
          .getNeighbours(point, CARDINAL_VECTORS)
          .map(({ point: neighbour, value }) => ({
            cost: value ?? 0,
            node: neighbour,
          })),
      isGoal: (point) => point.equals(end),
      start: new Point({ col: 0, row: 0 }),
    });

    // Down, right, down, right, right, down: six cells, each costing 1 to enter
    expect(result.goalCost).toBe(6);
    expect(result.getPathTo(end)).toHaveLength(7);
  });

  it('should search states that are plain objects, compared by value', () => {
    // Walk along a number line; turning round is dear, stepping is cheap
    type State = { facing: -1 | 1; position: number };

    const result = dijkstra({
      getNeighbours: ({ facing, position }: State) => [
        { cost: 1, node: { facing, position: position + facing } },
        { cost: 5, node: { facing: (facing * -1) as -1 | 1, position } },
      ],
      isGoal: ({ position }) => position === -2,
      start: { facing: 1, position: 0 } as State,
    });

    // Turn (5) then two steps (2)
    expect(result.goalCost).toBe(7);
    expect(result.goal).toEqual({ facing: -1, position: -2 });
  });
});

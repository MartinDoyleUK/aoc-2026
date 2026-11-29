import { describe, expect, it } from 'vitest';

import { Point } from '../spatial-utils/index.ts';

import { WeightedGraph } from './weighted-graph.ts';

describe('WeightedGraph', () => {
  it('should start empty', () => {
    const graph = new WeightedGraph<string>();

    expect(graph.nodes).toEqual([]);
    expect(graph.has('a')).toBe(false);
    expect(graph.getNeighbours('a')).toEqual([]);
    expect(graph.getNeighbourNodes('a')).toEqual([]);
  });

  it('should connect two nodes both ways at a cost of 1 by default', () => {
    const graph = new WeightedGraph<string>();
    graph.addEdge('a', 'b');

    expect(graph.nodes).toEqual(['a', 'b']);
    expect(graph.getNeighbours('a')).toEqual([{ cost: 1, node: 'b' }]);
    expect(graph.getNeighbours('b')).toEqual([{ cost: 1, node: 'a' }]);
  });

  it('should connect one way only when the edge is directed', () => {
    const graph = new WeightedGraph<string>();
    graph.addEdge('a', 'b', { cost: 4, directed: true });

    expect(graph.getNeighbours('a')).toEqual([{ cost: 4, node: 'b' }]);
    expect(graph.getNeighbours('b')).toEqual([]);
    expect(graph.has('b')).toBe(true);
  });

  it('should replace the cost when the same edge is added again', () => {
    const graph = new WeightedGraph<string>();
    graph.addEdge('a', 'b', { cost: 4 });
    graph.addEdge('a', 'b', { cost: 9 });

    expect(graph.getNeighbours('a')).toEqual([{ cost: 9, node: 'b' }]);
    expect(graph.nodes).toEqual(['a', 'b']);
  });

  it('should list neighbours without their costs', () => {
    const graph = new WeightedGraph<string>();
    graph.addEdge('a', 'b', { cost: 4 });
    graph.addEdge('a', 'c', { cost: 2 });

    expect(graph.getNeighbourNodes('a')).toEqual(['b', 'c']);
  });

  it('should hold a node with no connections', () => {
    const graph = new WeightedGraph<string>();
    graph.addNode('alone');
    graph.addNode('alone');

    expect(graph.nodes).toEqual(['alone']);
    expect(graph.getNeighbours('alone')).toEqual([]);
  });

  it('should treat equal Points as the same node', () => {
    const graph = new WeightedGraph<Point>();
    graph.addEdge(new Point('0,0'), new Point('0,1'));
    graph.addEdge(new Point('0,1'), new Point('0,2'));

    expect(graph.nodes).toHaveLength(3);
    expect(graph.getNeighbourNodes(new Point('0,1')).map(String)).toEqual([
      '0,0',
      '0,2',
    ]);
  });
});

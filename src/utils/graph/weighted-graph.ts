import { toCacheKey } from '../function-utils.ts';

import { type CostedNeighbour } from './search.ts';

type AddEdgeOptions = {
  /**
   * The cost of travelling along the edge (default `1`).
   */
  cost?: number;
  // cost?: number | ((beforeCost: number, value: unknown) => number);
  /**
   * The "value" of a node, if there is one.
   */
  value?: unknown;
  /**
   * `true` makes the edge one-way, from the first node to the second. The
   * default, `false`, adds it in both directions.
   */
  directed?: boolean;
};

// A node and the edges leaving it, keyed by the neighbour's key
type NodeEntry<TNode> = {
  edges: Map<string, CostedNeighbour<TNode>>;
  node: TNode;
};

/**
 * A graph built from a list of connections, where each connection can carry a
 * cost and can run one way or both ways. Unlike the `Graph` class it has no root
 * and may contain cycles.
 *
 * Nodes are compared by value (through `toCacheKey`), so strings, numbers,
 * `Point`s and plain objects all work as nodes.
 *
 * Pass {@link WeightedGraph.getNeighbours} or {@link WeightedGraph.getNeighbourNodes}
 * to the search helpers to find routes through it.
 * @template TNode - The type of a node.
 * @example
 * const graph = new WeightedGraph<string>();
 * graph.addEdge('a', 'b', { cost: 7 });
 * graph.addEdge('b', 'c', { cost: 2 });
 * graph.addEdge('a', 'c', { cost: 10 });
 *
 * const result = dijkstra({
 *   getNeighbours: (node) => graph.getNeighbours(node),
 *   isGoal: (node) => node === 'c',
 *   start: 'a',
 * });
 * result.goalCost; // => 9
 * result.getPathTo('c'); // => ['a', 'b', 'c']
 */
export class WeightedGraph<TNode> {
  /**
   * Every node in the graph, in the order they were first mentioned.
   */
  public get nodes(): TNode[] {
    return [...this.#entries.values()].map(({ node }) => node);
  }

  #entries = new Map<string, NodeEntry<TNode>>();

  /**
   * Connect two nodes, adding either of them to the graph if it is new.
   * Adding the same connection again replaces its cost.
   * @param from - The node the edge leaves.
   * @param to - The node the edge arrives at.
   * @param options - Optional settings.
   * @param options.cost - The cost of travelling along the edge (default `1`).
   * @param options.directed - `true` for a one-way edge (default `false`: both ways).
   */
  public addEdge(
    from: TNode,
    to: TNode,
    { cost = 1, directed = false }: AddEdgeOptions = {},
  ): void {
    const fromEntry = this.#getOrAddEntry(from);
    const toEntry = this.#getOrAddEntry(to);

    fromEntry.edges.set(toCacheKey(to), { cost, node: to });
    if (!directed) {
      toEntry.edges.set(toCacheKey(from), { cost, node: from });
    }
  }

  /**
   * Add a node with no connections. Does nothing if the node is already there.
   * @param node - The node to add.
   */
  public addNode(node: TNode): void {
    this.#getOrAddEntry(node);
  }

  /**
   * The nodes one step away from a node, without the costs. This is the
   * shape `breadthFirstSearch` asks for.
   * @param node - The node to look from.
   * @returns The neighbouring nodes, or an empty array for an unknown node.
   */
  public getNeighbourNodes(node: TNode): TNode[] {
    return this.getNeighbours(node).map(({ node: neighbour }) => neighbour);
  }

  /**
   * The nodes one step away from a node, each with the cost of that step.
   * This is the shape `dijkstra` asks for.
   * @param node - The node to look from.
   * @returns The neighbours and costs, or an empty array for an unknown node.
   */
  public getNeighbours(node: TNode): CostedNeighbour<TNode>[] {
    return [...(this.#entries.get(toCacheKey(node))?.edges.values() ?? [])];
  }

  /**
   * Check whether a node is in the graph.
   * @param node - The node to look for.
   * @returns `true` if the node has been added, directly or as the end of an edge.
   */
  public has(node: TNode): boolean {
    return this.#entries.has(toCacheKey(node));
  }

  #getOrAddEntry(node: TNode): NodeEntry<TNode> {
    const key = toCacheKey(node);
    let entry = this.#entries.get(key);
    if (entry === undefined) {
      entry = { edges: new Map(), node };
      this.#entries.set(key, entry);
    }

    return entry;
  }
}

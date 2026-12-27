---
title: graph
description: Early. Graphs, traversals and shortest paths. 225 public items.
---

```sh
blood pkg add graph
```

This page has the README from [pkg/graph](https://github.com/anomalyco/blood/tree/v0.0.24/pkg/graph) at v0.0.24, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

`graph` provides directed and undirected graphs and core graph algorithms in pure Blood: `caps: []`, no FFI, and zero `unsafe`.

## Representations

Both representations use dense `0..node_count` `u32` node indices (`NodeId`) and `u32` edge indices (`EdgeId`):

- **Dynamic SoA adjacency: `DiGraph<N, E>`, `UnGraph<N, E>`** — store packed 8-byte `Link { node: u32, next: u32 }` entries separately from node weights `N`, edge weights `E`, and symmetric packed 8-byte `NodeHead { head: u32, deg: u32 }` arrays (`out_adj`/`in_adj` on `DiGraph`, `adj` on `UnGraph`). Support parallel edges and self-loops, `O(1)` `out_degree`/`in_degree`/`degree`, `O(1)` zero-allocation in-place `DiGraph.reverse`, and dense swap-remove (`remove_edge`, `remove_node`). `UnGraph` stores two half-edges per non-loop edge and one linked entry for a self-loop.
- **Static CSR: `CsrDiGraph<N, E>`, `CsrUnGraph<N, E>`** — built via `from_edges`/`from_weighted_edges` (`O(V + E)` counting sort) or `DiGraph.to_csr`/`UnGraph.to_csr`. Store neighbors and weights in contiguous slices with zero pointer chasing, preserving parallel edges and self-loops.

## API overview

| Area | Operations | Notes |
|---|---|---|
| Core types | `NodeId`, `EdgeId`, `EdgeRef`, `Error`, `Components`, `BfsTree`, `DistancesU64`, `ShortestPathsU64`, `DistancesF64`, `ShortestPathsF64`, `ShortestPathsI64`, `PathU64`, `PathF64` | Typed `fails { Error }`; no panics on invalid IDs, negative weights, NaN/Inf, or overflow |
| Graphs | `DiGraph<N, E>`, `UnGraph<N, E>`, `CsrDiGraph<N, E>`, `CsrUnGraph<N, E>` | `add_node`, `add_edge`, `remove_edge`, `remove_node`, `out_degree`/`in_degree`/`degree` (`O(1)`), `find_edge` (shorter-list), `DiGraph.reverse`, `to_csr`, `for_each_*` (zero-alloc) |
| Traversal & connectivity | `bfs`, `bfs_tree`, `dfs_preorder`, `dfs_postorder`, `has_path`, `connected_component_count`, `connected_components`, `is_cyclic` | Iterative, no recursion |
| Shortest paths | `dijkstra_distances_{u64,f64}`, `dijkstra_{u64,f64}`, `dijkstra_{u64,f64}_to`, `dijkstra_u64_by`, `bidirectional_dijkstra_u64`, `bidirectional_dijkstra_cost_u64`, `astar_u64`, `bellman_ford_{i64,f64}` | Specialized paths for `u64`, `f64`, and signed `i64`; `dijkstra_u64_by` accepts arbitrary edge types |
| Ordering & components | `toposort`, `is_acyclic`, `is_cyclic`, `tarjan_scc` | `toposort` returns a verified cycle witness on `Error.Cycle`; iterative Tarjan SCC packs results into one flat `Components` buffer in reverse topological order |

## Example

```blood show
let g: graph.DiGraph<(), u64> = graph.DiGraph.with_capacity<(), u64>(4, 4)
let a: graph.NodeId = g.add_node(())?
let b: graph.NodeId = g.add_node(())?
let c: graph.NodeId = g.add_node(())?
let _ = g.add_edge(a, b, 3u64)?
let _ = g.add_edge(b, c, 4u64)?
let _ = g.add_edge(a, c, 10u64)?

let path: Option<graph.PathU64> = g.dijkstra_u64_to(a, c)? // Some(PathU64 { cost: 7, nodes: [a, b, c] })
let order: Vec<graph.NodeId> = g.toposort()?               // [a, b, c]
let sccs: graph.Components = g.tarjan_scc()                // 3 singleton SCCs (sinks first)
```

## Limitations and trade-offs

- Dynamic construction and edge removal pay for `O(1)` degree maintenance, separate SoA link storage, and checked `fails { Error }` validation; packing `(head, deg)` symmetrically into 8-byte `NodeHead` halves random node cache misses during construction/removal and keeps `DiGraph.reverse` `O(1)` zero-alloc at the cost of wider per-node head reads on deep random traversals. Single-pair `u64` shortest-path queries (`dijkstra_u64_to`, `bidirectional_dijkstra*_u64`, `astar_u64`) return `.None` when `goal` is unreachable even if an unrelated branch overflows, return `.Some` when a finite shortest path exists, and fail `Error.DistanceOverflow` only when `goal` is reachable and every path overflows `u64.MAX - 1`.
- Bidirectional Dijkstra uses a 4-bit-flagged `SparseDistMap` sized initially for `O(sqrt(V))` entries (growing up to `O(V)` in the worst case). `start == goal` returns cost `0`.
- Node and edge indices are `u32`: `MAX_NODES = u32.MAX`, `MAX_UNDIRECTED_EDGES = (u32.MAX - 1) / 2`. Removing a node or edge swap-removes the last live element into the freed slot, invalidating saved IDs of the moved last element; there is no generational `StableGraph` yet.
- All-pairs shortest paths (Floyd-Warshall / Johnson), minimum spanning trees, and max-flow are not included.
- `astar_u64` requires a deterministic, admissible heuristic (`h(v) <= d*(v, goal)`) for optimality and reopens closed nodes when a strictly shorter `g`-score is found, so inconsistent admissible heuristics stay optimal; with a consistent heuristic, nodes reopen only when `g + h` saturates at `u64.MAX - 1` and creates a priority tie.
- `dijkstra_f64_to` assumes non-negative finite weights and stops as soon as `start == goal` or `goal` is popped; only edges scanned before stopping are checked for negative, non-finite, or overflowing weights (use `dijkstra_f64` for full reachable validation or `bellman_ford_f64` for negative weights).

## Verification

```sh
blood test pkg/graph/
```

## API

Generated with `blood map` and `blood show` from blood 0.0.24. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="graph-BfsTree"><a class="ref-name" href="#graph-BfsTree">graph.BfsTree</a><a class="ref-of" href="#of-graph-BfsTree">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L266" target="_blank" rel="noopener" title="graph.BfsTree on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub struct BfsTree
```

Unweighted shortest-path tree computed by BFS from a single `start` node.

<div class="ref-members" id="of-graph-BfsTree">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="graph-BfsTree-distance" data-of="graph.BfsTree"><a class="ref-name" href="#graph-BfsTree-distance">graph.BfsTree.distance</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L290" target="_blank" rel="noopener" title="graph.BfsTree.distance on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn BfsTree.distance(t: BfsTree, node: NodeId) -> Option<u64>
```

<div class="ref-item" id="graph-BfsTree-is_reachable" data-of="graph.BfsTree"><a class="ref-name" href="#graph-BfsTree-is_reachable">graph.BfsTree.is_reachable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L284" target="_blank" rel="noopener" title="graph.BfsTree.is_reachable on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn BfsTree.is_reachable(t: BfsTree, node: NodeId) -> bool
```

<div class="ref-item" id="graph-BfsTree-path_to" data-of="graph.BfsTree"><a class="ref-name" href="#graph-BfsTree-path_to">graph.BfsTree.path_to</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L309" target="_blank" rel="noopener" title="graph.BfsTree.path_to on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn BfsTree.path_to(t: BfsTree, target: NodeId) -> Option<Vec<NodeId>>
```

<div class="ref-item" id="graph-BfsTree-predecessor" data-of="graph.BfsTree"><a class="ref-name" href="#graph-BfsTree-predecessor">graph.BfsTree.predecessor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L300" target="_blank" rel="noopener" title="graph.BfsTree.predecessor on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn BfsTree.predecessor(t: BfsTree, node: NodeId) -> Option<NodeId>
```

<div class="ref-item" id="graph-BfsTree-reached_count" data-of="graph.BfsTree"><a class="ref-name" href="#graph-BfsTree-reached_count">graph.BfsTree.reached_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L279" target="_blank" rel="noopener" title="graph.BfsTree.reached_count on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn BfsTree.reached_count(t: BfsTree) -> u64
```

<div class="ref-item" id="graph-BfsTree-start" data-of="graph.BfsTree"><a class="ref-name" href="#graph-BfsTree-start">graph.BfsTree.start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L274" target="_blank" rel="noopener" title="graph.BfsTree.start on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn BfsTree.start(t: BfsTree) -> NodeId
```

</div>

<div class="ref-item" id="graph-Components"><a class="ref-name" href="#graph-Components">graph.Components</a><a class="ref-of" href="#of-graph-Components">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L184" target="_blank" rel="noopener" title="graph.Components on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub struct Components
```

Partition of a graph's nodes into disjoint components (strongly connected components for
`tarjan_scc`, weakly connected components for `DiGraph.connected_components`, and connected
components for `UnGraph.connected_components`).

All components are stored flat in a single contiguous `nodes` buffer indexed by `offsets`
(zero per-component heap allocations).

<div class="ref-members" id="of-graph-Components">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="graph-Components-component" data-of="graph.Components"><a class="ref-name" href="#graph-Components-component">graph.Components.component</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L212" target="_blank" rel="noopener" title="graph.Components.component on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn Components.component(c: Components, index: u64) -> [NodeId]
```

Zero-copy slice of nodes belonging to component `index`.
Traps `bounds_check` if `index >= c.len()`.

<div class="ref-item" id="graph-Components-component_of" data-of="graph.Components"><a class="ref-name" href="#graph-Components-component_of">graph.Components.component_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L231" target="_blank" rel="noopener" title="graph.Components.component_of on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn Components.component_of(c: Components, node: NodeId) -> u64 fails { Error }
```

Component index (`0..c.len()`) containing `node`.

<div class="ref-item" id="graph-Components-component_view" data-of="graph.Components"><a class="ref-name" href="#graph-Components-component_view">graph.Components.component_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L220" target="_blank" rel="noopener" title="graph.Components.component_view on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn Components.component_view(c: Components, index: u64) -> Option<[NodeId]>
```

Zero-copy slice of nodes belonging to component `index`, or `None` when out of range.

<div class="ref-item" id="graph-Components-is_empty" data-of="graph.Components"><a class="ref-name" href="#graph-Components-is_empty">graph.Components.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L199" target="_blank" rel="noopener" title="graph.Components.is_empty on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn Components.is_empty(c: Components) -> bool
```

Whether the graph had zero nodes (and therefore zero components).

<div class="ref-item" id="graph-Components-len" data-of="graph.Components"><a class="ref-name" href="#graph-Components-len">graph.Components.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L192" target="_blank" rel="noopener" title="graph.Components.len on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn Components.len(c: Components) -> u64
```

Number of components in `c`.

<div class="ref-item" id="graph-Components-node_count" data-of="graph.Components"><a class="ref-name" href="#graph-Components-node_count">graph.Components.node_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L205" target="_blank" rel="noopener" title="graph.Components.node_count on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn Components.node_count(c: Components) -> u64
```

Total number of nodes partitioned by `c`.

<div class="ref-item" id="graph-Components-same_component" data-of="graph.Components"><a class="ref-name" href="#graph-Components-same_component">graph.Components.same_component</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L241" target="_blank" rel="noopener" title="graph.Components.same_component on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn Components.same_component(c: Components, a: NodeId, b: NodeId) -> bool fails { Error }
```

Whether `a` and `b` belong to the same component.

<div class="ref-item" id="graph-Components-to_vecs" data-of="graph.Components"><a class="ref-name" href="#graph-Components-to_vecs">graph.Components.to_vecs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L248" target="_blank" rel="noopener" title="graph.Components.to_vecs on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn Components.to_vecs(c: Components) -> Vec<Vec<NodeId>>
```

Materializes every component as an owned `Vec<Vec<NodeId>>`.

</div>

<div class="ref-item" id="graph-CsrDiGraph"><a class="ref-name" href="#graph-CsrDiGraph">graph.CsrDiGraph</a><a class="ref-of" href="#of-graph-CsrDiGraph">33 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/csr.blood#L10" target="_blank" rel="noopener" title="graph.CsrDiGraph on GitHub">pkg/graph/csr.blood ↗</a></div>

```blood sig
pub struct CsrDiGraph<N, E>
```

Static directed graph in Compressed Sparse Row (CSR) layout.

<div class="ref-members" id="of-graph-CsrDiGraph">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="graph-CsrDiGraph-astar_u64" data-of="graph.CsrDiGraph"><a class="ref-name" href="#graph-CsrDiGraph-astar_u64">graph.CsrDiGraph.astar_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2191" target="_blank" rel="noopener" title="graph.CsrDiGraph.astar_u64 on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn CsrDiGraph.astar_u64<N>(g: CsrDiGraph<N, u64>, start: NodeId, goal: NodeId, heuristic: NodeId -> u64 from { heuristic }) -> Option<PathU64> fails { Error }
```

Finds a shortest `u64`-weighted path from `start` to `goal` using A*.

Guarantees optimality when `heuristic` is deterministic and admissible (never overestimates
the true remaining distance to `goal`). Closed nodes are reopened whenever a strictly shorter
`g`-score is discovered, so inconsistent admissible heuristics still return an optimal path;
with a consistent heuristic, nodes reopen only when `g + h` saturates at `u64.MAX - 1` and
creates a priority tie. Fails `Error.DistanceOverflow` only when `goal` is reachable and
every path overflows `u64.MAX - 1`.

<div class="ref-item" id="graph-CsrDiGraph-bellman_ford_f64" data-of="graph.CsrDiGraph"><a class="ref-name" href="#graph-CsrDiGraph-bellman_ford_f64">graph.CsrDiGraph.bellman_ford_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2235" target="_blank" rel="noopener" title="graph.CsrDiGraph.bellman_ford_f64 on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn CsrDiGraph.bellman_ford_f64<N>(g: CsrDiGraph<N, f64>, start: NodeId) -> ShortestPathsF64 fails { Error }
```

Computes single-source `f64` shortest paths via Bellman-Ford. Relaxations run in rounded
binary64 first; a reachable negative cycle completely absorbed by rounding (so `dist[u] + w`
never strictly decreases `dist[v]`, such as `2^60 + (-1.0)`) does not trigger the exact
cycle-resolution fallback.
`Error.NonFiniteWeight` reports the CSR adjacency slot index in `edge`.

<div class="ref-item" id="graph-CsrDiGraph-bellman_ford_i64" data-of="graph.CsrDiGraph"><a class="ref-name" href="#graph-CsrDiGraph-bellman_ford_i64">graph.CsrDiGraph.bellman_ford_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2226" target="_blank" rel="noopener" title="graph.CsrDiGraph.bellman_ford_i64 on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn CsrDiGraph.bellman_ford_i64<N>(g: CsrDiGraph<N, i64>, start: NodeId) -> ShortestPathsI64 fails { Error }
```

<div class="ref-item" id="graph-CsrDiGraph-bfs" data-of="graph.CsrDiGraph"><a class="ref-name" href="#graph-CsrDiGraph-bfs">graph.CsrDiGraph.bfs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/traversal.blood#L593" target="_blank" rel="noopener" title="graph.CsrDiGraph.bfs on GitHub">pkg/graph/traversal.blood ↗</a></div>

```blood sig
pub fn CsrDiGraph.bfs<N, E>(g: CsrDiGraph<N, E>, start: NodeId) -> Vec<NodeId> fails { Error }
```

<div class="ref-item" id="graph-CsrDiGraph-bfs_tree" data-of="graph.CsrDiGraph"><a class="ref-name" href="#graph-CsrDiGraph-bfs_tree">graph.CsrDiGraph.bfs_tree</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/traversal.blood#L597" target="_blank" rel="noopener" title="graph.CsrDiGraph.bfs_tree on GitHub">pkg/graph/traversal.blood ↗</a></div>

```blood sig
pub fn CsrDiGraph.bfs_tree<N, E>(g: CsrDiGraph<N, E>, start: NodeId) -> BfsTree fails { Error }
```

<div class="ref-item" id="graph-CsrDiGraph-connected_component_count" data-of="graph.CsrDiGraph"><a class="ref-name" href="#graph-CsrDiGraph-connected_component_count">graph.CsrDiGraph.connected_component_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/traversal.blood#L613" target="_blank" rel="noopener" title="graph.CsrDiGraph.connected_component_count on GitHub">pkg/graph/traversal.blood ↗</a></div>

```blood sig
pub fn CsrDiGraph.connected_component_count<N, E>(g: CsrDiGraph<N, E>) -> u64
```

<div class="ref-item" id="graph-CsrDiGraph-connected_components" data-of="graph.CsrDiGraph"><a class="ref-name" href="#graph-CsrDiGraph-connected_components">graph.CsrDiGraph.connected_components</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/traversal.blood#L621" target="_blank" rel="noopener" title="graph.CsrDiGraph.connected_components on GitHub">pkg/graph/traversal.blood ↗</a></div>

```blood sig
pub fn CsrDiGraph.connected_components<N, E>(g: CsrDiGraph<N, E>) -> Components
```

<div class="ref-item" id="graph-CsrDiGraph-contains_edge" data-of="graph.CsrDiGraph"><a class="ref-name" href="#graph-CsrDiGraph-contains_edge">graph.CsrDiGraph.contains_edge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/csr.blood#L217" target="_blank" rel="noopener" title="graph.CsrDiGraph.contains_edge on GitHub">pkg/graph/csr.blood ↗</a></div>

```blood sig
pub fn CsrDiGraph.contains_edge<N, E>(g: CsrDiGraph<N, E>, from: NodeId, to: NodeId) -> bool
```

Whether `g` contains an edge `from -> to`.

<div class="ref-item" id="graph-CsrDiGraph-dfs_postorder" data-of="graph.CsrDiGraph"><a class="ref-name" href="#graph-CsrDiGraph-dfs_postorder">graph.CsrDiGraph.dfs_postorder</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/traversal.blood#L605" target="_blank" rel="noopener" title="graph.CsrDiGraph.dfs_postorder on GitHub">pkg/graph/traversal.blood ↗</a></div>

```blood sig
pub fn CsrDiGraph.dfs_postorder<N, E>(g: CsrDiGraph<N, E>, start: NodeId) -> Vec<NodeId> fails { Error }
```

<div class="ref-item" id="graph-CsrDiGraph-dfs_preorder" data-of="graph.CsrDiGraph"><a class="ref-name" href="#graph-CsrDiGraph-dfs_preorder">graph.CsrDiGraph.dfs_preorder</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/traversal.blood#L601" target="_blank" rel="noopener" title="graph.CsrDiGraph.dfs_preorder on GitHub">pkg/graph/traversal.blood ↗</a></div>

```blood sig
pub fn CsrDiGraph.dfs_preorder<N, E>(g: CsrDiGraph<N, E>, start: NodeId) -> Vec<NodeId> fails { Error }
```

<div class="ref-item" id="graph-CsrDiGraph-dijkstra_distances_f64" data-of="graph.CsrDiGraph"><a class="ref-name" href="#graph-CsrDiGraph-dijkstra_distances_f64">graph.CsrDiGraph.dijkstra_distances_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2201" target="_blank" rel="noopener" title="graph.CsrDiGraph.dijkstra_distances_f64 on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn CsrDiGraph.dijkstra_distances_f64<N>(g: CsrDiGraph<N, f64>, start: NodeId) -> DistancesF64 fails { Error }
```

Computes single-source `f64` Dijkstra distances; weight errors report the CSR slot index in `edge`.

<div class="ref-item" id="graph-CsrDiGraph-dijkstra_distances_u64" data-of="graph.CsrDiGraph"><a class="ref-name" href="#graph-CsrDiGraph-dijkstra_distances_u64">graph.CsrDiGraph.dijkstra_distances_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2167" target="_blank" rel="noopener" title="graph.CsrDiGraph.dijkstra_distances_u64 on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn CsrDiGraph.dijkstra_distances_u64<N>(g: CsrDiGraph<N, u64>, start: NodeId) -> DistancesU64 fails { Error }
```

<div class="ref-item" id="graph-CsrDiGraph-dijkstra_f64" data-of="graph.CsrDiGraph"><a class="ref-name" href="#graph-CsrDiGraph-dijkstra_f64">graph.CsrDiGraph.dijkstra_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2206" target="_blank" rel="noopener" title="graph.CsrDiGraph.dijkstra_f64 on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn CsrDiGraph.dijkstra_f64<N>(g: CsrDiGraph<N, f64>, start: NodeId) -> ShortestPathsF64 fails { Error }
```

Computes single-source `f64` Dijkstra paths; weight errors report the CSR slot index in `edge`.

<div class="ref-item" id="graph-CsrDiGraph-dijkstra_f64_to" data-of="graph.CsrDiGraph"><a class="ref-name" href="#graph-CsrDiGraph-dijkstra_f64_to">graph.CsrDiGraph.dijkstra_f64_to</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2218" target="_blank" rel="noopener" title="graph.CsrDiGraph.dijkstra_f64_to on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn CsrDiGraph.dijkstra_f64_to<N>(g: CsrDiGraph<N, f64>, start: NodeId, goal: NodeId) -> Option<PathF64> fails { Error }
```

Finds a shortest `f64`-weighted path from `start` to `goal` assuming non-negative finite
weights, stopping early when `start == goal` or as soon as `goal` is popped.

Only edges scanned before stopping are checked for `Error.NegativeWeight`,
`Error.NonFiniteWeight`, and `Error.DistanceOverflow`; negative or non-finite edges outside
the settled prefix are not inspected. Use `dijkstra_f64` to validate the full reachable
subgraph, or `bellman_ford_f64` when negative weights may be present. Weight errors report
the CSR adjacency slot index in `edge`.

<div class="ref-item" id="graph-CsrDiGraph-dijkstra_u64" data-of="graph.CsrDiGraph"><a class="ref-name" href="#graph-CsrDiGraph-dijkstra_u64">graph.CsrDiGraph.dijkstra_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2171" target="_blank" rel="noopener" title="graph.CsrDiGraph.dijkstra_u64 on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn CsrDiGraph.dijkstra_u64<N>(g: CsrDiGraph<N, u64>, start: NodeId) -> ShortestPathsU64 fails { Error }
```

<div class="ref-item" id="graph-CsrDiGraph-dijkstra_u64_to" data-of="graph.CsrDiGraph"><a class="ref-name" href="#graph-CsrDiGraph-dijkstra_u64_to">graph.CsrDiGraph.dijkstra_u64_to</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2175" target="_blank" rel="noopener" title="graph.CsrDiGraph.dijkstra_u64_to on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn CsrDiGraph.dijkstra_u64_to<N>(g: CsrDiGraph<N, u64>, start: NodeId, goal: NodeId) -> Option<PathU64> fails { Error }
```

<div class="ref-item" id="graph-CsrDiGraph-edge_count" data-of="graph.CsrDiGraph"><a class="ref-name" href="#graph-CsrDiGraph-edge_count">graph.CsrDiGraph.edge_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/csr.blood#L159" target="_blank" rel="noopener" title="graph.CsrDiGraph.edge_count on GitHub">pkg/graph/csr.blood ↗</a></div>

```blood sig
pub fn CsrDiGraph.edge_count<N, E>(g: CsrDiGraph<N, E>) -> u64
```

<div class="ref-item" id="graph-CsrDiGraph-edge_weights_of" data-of="graph.CsrDiGraph"><a class="ref-name" href="#graph-CsrDiGraph-edge_weights_of">graph.CsrDiGraph.edge_weights_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/csr.blood#L190" target="_blank" rel="noopener" title="graph.CsrDiGraph.edge_weights_of on GitHub">pkg/graph/csr.blood ↗</a></div>

```blood sig
pub fn CsrDiGraph.edge_weights_of<N, E>(g: CsrDiGraph<N, E>, node: NodeId) -> [E] fails { Error }
```

Zero-copy slice of outgoing edge weights for `node`, aligned with `CsrDiGraph.neighbor_ids_raw`.

<div class="ref-item" id="graph-CsrDiGraph-for_each_neighbor" data-of="graph.CsrDiGraph"><a class="ref-name" href="#graph-CsrDiGraph-for_each_neighbor">graph.CsrDiGraph.for_each_neighbor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/csr.blood#L209" target="_blank" rel="noopener" title="graph.CsrDiGraph.for_each_neighbor on GitHub">pkg/graph/csr.blood ↗</a></div>

```blood sig
pub fn CsrDiGraph.for_each_neighbor<N, E>(g: CsrDiGraph<N, E>, node: NodeId, f: |NodeId| -> () from { f }) fails { Error }
```

Invokes `f(neighbor)` for each outgoing neighbor of `node` without allocating.

<div class="ref-item" id="graph-CsrDiGraph-from_edges" data-of="graph.CsrDiGraph"><a class="ref-name" href="#graph-CsrDiGraph-from_edges">graph.CsrDiGraph.from_edges</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/csr.blood#L19" target="_blank" rel="noopener" title="graph.CsrDiGraph.from_edges on GitHub">pkg/graph/csr.blood ↗</a></div>

```blood sig
pub fn CsrDiGraph.from_edges(node_count: u64, edges: [(NodeId, NodeId)]) -> CsrDiGraph<(), ()> fails { Error }
```

Builds an unweighted `CsrDiGraph<(), ()>` from `node_count` nodes and an edge list in
`O(V + E)` time via counting sort. Parallel edges and self-loops are preserved.

<div class="ref-item" id="graph-CsrDiGraph-from_weighted_edges" data-of="graph.CsrDiGraph"><a class="ref-name" href="#graph-CsrDiGraph-from_weighted_edges">graph.CsrDiGraph.from_weighted_edges</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/csr.blood#L65" target="_blank" rel="noopener" title="graph.CsrDiGraph.from_weighted_edges on GitHub">pkg/graph/csr.blood ↗</a></div>

```blood sig
pub fn CsrDiGraph.from_weighted_edges<E: std.Clone>(node_count: u64, edges: [(NodeId, NodeId, E)]) -> CsrDiGraph<(), E> fails { Error }
```

Builds a weighted `CsrDiGraph<(), E>` from `node_count` nodes and weighted edges in `O(V + E)`
time via counting sort. Parallel edges and self-loops are preserved.

<div class="ref-item" id="graph-CsrDiGraph-has_path" data-of="graph.CsrDiGraph"><a class="ref-name" href="#graph-CsrDiGraph-has_path">graph.CsrDiGraph.has_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/traversal.blood#L609" target="_blank" rel="noopener" title="graph.CsrDiGraph.has_path on GitHub">pkg/graph/traversal.blood ↗</a></div>

```blood sig
pub fn CsrDiGraph.has_path<N, E>(g: CsrDiGraph<N, E>, from: NodeId, to: NodeId) -> bool fails { Error }
```

<div class="ref-item" id="graph-CsrDiGraph-is_acyclic" data-of="graph.CsrDiGraph"><a class="ref-name" href="#graph-CsrDiGraph-is_acyclic">graph.CsrDiGraph.is_acyclic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/topo_scc.blood#L295" target="_blank" rel="noopener" title="graph.CsrDiGraph.is_acyclic on GitHub">pkg/graph/topo_scc.blood ↗</a></div>

```blood sig
pub fn CsrDiGraph.is_acyclic<N, E>(g: CsrDiGraph<N, E>) -> bool
```

<div class="ref-item" id="graph-CsrDiGraph-is_cyclic" data-of="graph.CsrDiGraph"><a class="ref-name" href="#graph-CsrDiGraph-is_cyclic">graph.CsrDiGraph.is_cyclic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/topo_scc.blood#L306" target="_blank" rel="noopener" title="graph.CsrDiGraph.is_cyclic on GitHub">pkg/graph/topo_scc.blood ↗</a></div>

```blood sig
pub fn CsrDiGraph.is_cyclic<N, E>(g: CsrDiGraph<N, E>) -> bool
```

<div class="ref-item" id="graph-CsrDiGraph-is_empty" data-of="graph.CsrDiGraph"><a class="ref-name" href="#graph-CsrDiGraph-is_empty">graph.CsrDiGraph.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/csr.blood#L164" target="_blank" rel="noopener" title="graph.CsrDiGraph.is_empty on GitHub">pkg/graph/csr.blood ↗</a></div>

```blood sig
pub fn CsrDiGraph.is_empty<N, E>(g: CsrDiGraph<N, E>) -> bool
```

<div class="ref-item" id="graph-CsrDiGraph-neighbor_ids_raw" data-of="graph.CsrDiGraph"><a class="ref-name" href="#graph-CsrDiGraph-neighbor_ids_raw">graph.CsrDiGraph.neighbor_ids_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/csr.blood#L181" target="_blank" rel="noopener" title="graph.CsrDiGraph.neighbor_ids_raw on GitHub">pkg/graph/csr.blood ↗</a></div>

```blood sig
pub fn CsrDiGraph.neighbor_ids_raw<N, E>(g: CsrDiGraph<N, E>, node: NodeId) -> [u32] fails { Error }
```

Zero-copy slice of raw neighbor node indices (`u32`) for `node`.

<div class="ref-item" id="graph-CsrDiGraph-neighbors" data-of="graph.CsrDiGraph"><a class="ref-name" href="#graph-CsrDiGraph-neighbors">graph.CsrDiGraph.neighbors</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/csr.blood#L198" target="_blank" rel="noopener" title="graph.CsrDiGraph.neighbors on GitHub">pkg/graph/csr.blood ↗</a></div>

```blood sig
pub fn CsrDiGraph.neighbors<N, E>(g: CsrDiGraph<N, E>, node: NodeId) -> Vec<NodeId> fails { Error }
```

Collects all outgoing neighbors of `node`.

<div class="ref-item" id="graph-CsrDiGraph-node_count" data-of="graph.CsrDiGraph"><a class="ref-name" href="#graph-CsrDiGraph-node_count">graph.CsrDiGraph.node_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/csr.blood#L154" target="_blank" rel="noopener" title="graph.CsrDiGraph.node_count on GitHub">pkg/graph/csr.blood ↗</a></div>

```blood sig
pub fn CsrDiGraph.node_count<N, E>(g: CsrDiGraph<N, E>) -> u64
```

<div class="ref-item" id="graph-CsrDiGraph-node_weight" data-of="graph.CsrDiGraph"><a class="ref-name" href="#graph-CsrDiGraph-node_weight">graph.CsrDiGraph.node_weight</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/csr.blood#L169" target="_blank" rel="noopener" title="graph.CsrDiGraph.node_weight on GitHub">pkg/graph/csr.blood ↗</a></div>

```blood sig
pub fn CsrDiGraph.node_weight<N, E>(g: CsrDiGraph<N, E>, node: NodeId) -> Option<view N>
```

<div class="ref-item" id="graph-CsrDiGraph-out_degree" data-of="graph.CsrDiGraph"><a class="ref-name" href="#graph-CsrDiGraph-out_degree">graph.CsrDiGraph.out_degree</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/csr.blood#L174" target="_blank" rel="noopener" title="graph.CsrDiGraph.out_degree on GitHub">pkg/graph/csr.blood ↗</a></div>

```blood sig
pub fn CsrDiGraph.out_degree<N, E>(g: CsrDiGraph<N, E>, node: NodeId) -> u64 fails { Error }
```

<div class="ref-item" id="graph-CsrDiGraph-reversed" data-of="graph.CsrDiGraph"><a class="ref-name" href="#graph-CsrDiGraph-reversed">graph.CsrDiGraph.reversed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/csr.blood#L236" target="_blank" rel="noopener" title="graph.CsrDiGraph.reversed on GitHub">pkg/graph/csr.blood ↗</a></div>

```blood sig
pub fn CsrDiGraph.reversed<N: std.Clone, E: std.Clone>(g: CsrDiGraph<N, E>) -> CsrDiGraph<N, E>
```

Returns a new `CsrDiGraph` with every directed edge reversed in `O(V + E)` time.

<div class="ref-item" id="graph-CsrDiGraph-tarjan_scc" data-of="graph.CsrDiGraph"><a class="ref-name" href="#graph-CsrDiGraph-tarjan_scc">graph.CsrDiGraph.tarjan_scc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/topo_scc.blood#L310" target="_blank" rel="noopener" title="graph.CsrDiGraph.tarjan_scc on GitHub">pkg/graph/topo_scc.blood ↗</a></div>

```blood sig
pub fn CsrDiGraph.tarjan_scc<N, E>(g: CsrDiGraph<N, E>) -> Components
```

<div class="ref-item" id="graph-CsrDiGraph-toposort" data-of="graph.CsrDiGraph"><a class="ref-name" href="#graph-CsrDiGraph-toposort">graph.CsrDiGraph.toposort</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/topo_scc.blood#L280" target="_blank" rel="noopener" title="graph.CsrDiGraph.toposort on GitHub">pkg/graph/topo_scc.blood ↗</a></div>

```blood sig
pub fn CsrDiGraph.toposort<N, E>(g: CsrDiGraph<N, E>) -> Vec<NodeId> fails { Error }
```

</div>

<div class="ref-item" id="graph-CsrUnGraph"><a class="ref-name" href="#graph-CsrUnGraph">graph.CsrUnGraph</a><a class="ref-of" href="#of-graph-CsrUnGraph">31 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/csr.blood#L295" target="_blank" rel="noopener" title="graph.CsrUnGraph on GitHub">pkg/graph/csr.blood ↗</a></div>

```blood sig
pub struct CsrUnGraph<N, E>
```

Static undirected graph in symmetric Compressed Sparse Row (CSR) layout.
Each non-loop edge `{u, v}` appears once in `u`'s slice and once in `v`'s slice;
each self-loop `{u, u}` appears once in `u`'s slice.

<div class="ref-members" id="of-graph-CsrUnGraph">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="graph-CsrUnGraph-astar_u64" data-of="graph.CsrUnGraph"><a class="ref-name" href="#graph-CsrUnGraph-astar_u64">graph.CsrUnGraph.astar_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2284" target="_blank" rel="noopener" title="graph.CsrUnGraph.astar_u64 on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn CsrUnGraph.astar_u64<N>(g: CsrUnGraph<N, u64>, start: NodeId, goal: NodeId, heuristic: NodeId -> u64 from { heuristic }) -> Option<PathU64> fails { Error }
```

Finds a shortest `u64`-weighted path from `start` to `goal` using A*.

Guarantees optimality when `heuristic` is deterministic and admissible (never overestimates
the true remaining distance to `goal`). Closed nodes are reopened whenever a strictly shorter
`g`-score is discovered, so inconsistent admissible heuristics still return an optimal path;
with a consistent heuristic, nodes reopen only when `g + h` saturates at `u64.MAX - 1` and
creates a priority tie. Fails `Error.DistanceOverflow` only when `goal` is reachable and
every path overflows `u64.MAX - 1`.

<div class="ref-item" id="graph-CsrUnGraph-bellman_ford_f64" data-of="graph.CsrUnGraph"><a class="ref-name" href="#graph-CsrUnGraph-bellman_ford_f64">graph.CsrUnGraph.bellman_ford_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2331" target="_blank" rel="noopener" title="graph.CsrUnGraph.bellman_ford_f64 on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn CsrUnGraph.bellman_ford_f64<N>(g: CsrUnGraph<N, f64>, start: NodeId) -> ShortestPathsF64 fails { Error }
```

Computes single-source `f64` shortest paths via Bellman-Ford. Relaxations run in rounded
binary64 first; a reachable negative cycle completely absorbed by rounding (so `dist[u] + w`
never strictly decreases `dist[v]`, such as `2^60 + (-1.0)`) does not trigger the exact
cycle-resolution fallback.
`Error.NonFiniteWeight` reports the CSR adjacency slot index in `edge` (which can be
`>= edge_count()`).

<div class="ref-item" id="graph-CsrUnGraph-bellman_ford_i64" data-of="graph.CsrUnGraph"><a class="ref-name" href="#graph-CsrUnGraph-bellman_ford_i64">graph.CsrUnGraph.bellman_ford_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2321" target="_blank" rel="noopener" title="graph.CsrUnGraph.bellman_ford_i64 on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn CsrUnGraph.bellman_ford_i64<N>(g: CsrUnGraph<N, i64>, start: NodeId) -> ShortestPathsI64 fails { Error }
```

<div class="ref-item" id="graph-CsrUnGraph-bfs" data-of="graph.CsrUnGraph"><a class="ref-name" href="#graph-CsrUnGraph-bfs">graph.CsrUnGraph.bfs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/traversal.blood#L626" target="_blank" rel="noopener" title="graph.CsrUnGraph.bfs on GitHub">pkg/graph/traversal.blood ↗</a></div>

```blood sig
pub fn CsrUnGraph.bfs<N, E>(g: CsrUnGraph<N, E>, start: NodeId) -> Vec<NodeId> fails { Error }
```

<div class="ref-item" id="graph-CsrUnGraph-bfs_tree" data-of="graph.CsrUnGraph"><a class="ref-name" href="#graph-CsrUnGraph-bfs_tree">graph.CsrUnGraph.bfs_tree</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/traversal.blood#L630" target="_blank" rel="noopener" title="graph.CsrUnGraph.bfs_tree on GitHub">pkg/graph/traversal.blood ↗</a></div>

```blood sig
pub fn CsrUnGraph.bfs_tree<N, E>(g: CsrUnGraph<N, E>, start: NodeId) -> BfsTree fails { Error }
```

<div class="ref-item" id="graph-CsrUnGraph-bidirectional_dijkstra_cost_u64" data-of="graph.CsrUnGraph"><a class="ref-name" href="#graph-CsrUnGraph-bidirectional_dijkstra_cost_u64">graph.CsrUnGraph.bidirectional_dijkstra_cost_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2267" target="_blank" rel="noopener" title="graph.CsrUnGraph.bidirectional_dijkstra_cost_u64 on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn CsrUnGraph.bidirectional_dijkstra_cost_u64<N>(g: CsrUnGraph<N, u64>, start: NodeId, goal: NodeId) -> Option<u64> fails { Error }
```

Cost-only bidirectional Dijkstra on `CsrUnGraph<N, u64>` (skips path reconstruction).

<div class="ref-item" id="graph-CsrUnGraph-bidirectional_dijkstra_u64" data-of="graph.CsrUnGraph"><a class="ref-name" href="#graph-CsrUnGraph-bidirectional_dijkstra_u64">graph.CsrUnGraph.bidirectional_dijkstra_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2257" target="_blank" rel="noopener" title="graph.CsrUnGraph.bidirectional_dijkstra_u64 on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn CsrUnGraph.bidirectional_dijkstra_u64<N>(g: CsrUnGraph<N, u64>, start: NodeId, goal: NodeId) -> Option<PathU64> fails { Error }
```

<div class="ref-item" id="graph-CsrUnGraph-connected_component_count" data-of="graph.CsrUnGraph"><a class="ref-name" href="#graph-CsrUnGraph-connected_component_count">graph.CsrUnGraph.connected_component_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/traversal.blood#L646" target="_blank" rel="noopener" title="graph.CsrUnGraph.connected_component_count on GitHub">pkg/graph/traversal.blood ↗</a></div>

```blood sig
pub fn CsrUnGraph.connected_component_count<N, E>(g: CsrUnGraph<N, E>) -> u64
```

<div class="ref-item" id="graph-CsrUnGraph-connected_components" data-of="graph.CsrUnGraph"><a class="ref-name" href="#graph-CsrUnGraph-connected_components">graph.CsrUnGraph.connected_components</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/traversal.blood#L654" target="_blank" rel="noopener" title="graph.CsrUnGraph.connected_components on GitHub">pkg/graph/traversal.blood ↗</a></div>

```blood sig
pub fn CsrUnGraph.connected_components<N, E>(g: CsrUnGraph<N, E>) -> Components
```

<div class="ref-item" id="graph-CsrUnGraph-contains_edge" data-of="graph.CsrUnGraph"><a class="ref-name" href="#graph-CsrUnGraph-contains_edge">graph.CsrUnGraph.contains_edge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/csr.blood#L521" target="_blank" rel="noopener" title="graph.CsrUnGraph.contains_edge on GitHub">pkg/graph/csr.blood ↗</a></div>

```blood sig
pub fn CsrUnGraph.contains_edge<N, E>(g: CsrUnGraph<N, E>, a: NodeId, b: NodeId) -> bool
```

<div class="ref-item" id="graph-CsrUnGraph-degree" data-of="graph.CsrUnGraph"><a class="ref-name" href="#graph-CsrUnGraph-degree">graph.CsrUnGraph.degree</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/csr.blood#L483" target="_blank" rel="noopener" title="graph.CsrUnGraph.degree on GitHub">pkg/graph/csr.blood ↗</a></div>

```blood sig
pub fn CsrUnGraph.degree<N, E>(g: CsrUnGraph<N, E>, node: NodeId) -> u64 fails { Error }
```

<div class="ref-item" id="graph-CsrUnGraph-dfs_postorder" data-of="graph.CsrUnGraph"><a class="ref-name" href="#graph-CsrUnGraph-dfs_postorder">graph.CsrUnGraph.dfs_postorder</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/traversal.blood#L638" target="_blank" rel="noopener" title="graph.CsrUnGraph.dfs_postorder on GitHub">pkg/graph/traversal.blood ↗</a></div>

```blood sig
pub fn CsrUnGraph.dfs_postorder<N, E>(g: CsrUnGraph<N, E>, start: NodeId) -> Vec<NodeId> fails { Error }
```

<div class="ref-item" id="graph-CsrUnGraph-dfs_preorder" data-of="graph.CsrUnGraph"><a class="ref-name" href="#graph-CsrUnGraph-dfs_preorder">graph.CsrUnGraph.dfs_preorder</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/traversal.blood#L634" target="_blank" rel="noopener" title="graph.CsrUnGraph.dfs_preorder on GitHub">pkg/graph/traversal.blood ↗</a></div>

```blood sig
pub fn CsrUnGraph.dfs_preorder<N, E>(g: CsrUnGraph<N, E>, start: NodeId) -> Vec<NodeId> fails { Error }
```

<div class="ref-item" id="graph-CsrUnGraph-dijkstra_distances_f64" data-of="graph.CsrUnGraph"><a class="ref-name" href="#graph-CsrUnGraph-dijkstra_distances_f64">graph.CsrUnGraph.dijkstra_distances_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2295" target="_blank" rel="noopener" title="graph.CsrUnGraph.dijkstra_distances_f64 on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn CsrUnGraph.dijkstra_distances_f64<N>(g: CsrUnGraph<N, f64>, start: NodeId) -> DistancesF64 fails { Error }
```

Computes single-source `f64` Dijkstra distances; weight errors report the CSR slot index in
`edge` (which can be `>= edge_count()`).

<div class="ref-item" id="graph-CsrUnGraph-dijkstra_distances_u64" data-of="graph.CsrUnGraph"><a class="ref-name" href="#graph-CsrUnGraph-dijkstra_distances_u64">graph.CsrUnGraph.dijkstra_distances_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2241" target="_blank" rel="noopener" title="graph.CsrUnGraph.dijkstra_distances_u64 on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn CsrUnGraph.dijkstra_distances_u64<N>(g: CsrUnGraph<N, u64>, start: NodeId) -> DistancesU64 fails { Error }
```

<div class="ref-item" id="graph-CsrUnGraph-dijkstra_f64" data-of="graph.CsrUnGraph"><a class="ref-name" href="#graph-CsrUnGraph-dijkstra_f64">graph.CsrUnGraph.dijkstra_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2301" target="_blank" rel="noopener" title="graph.CsrUnGraph.dijkstra_f64 on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn CsrUnGraph.dijkstra_f64<N>(g: CsrUnGraph<N, f64>, start: NodeId) -> ShortestPathsF64 fails { Error }
```

Computes single-source `f64` Dijkstra paths; weight errors report the CSR slot index in
`edge` (which can be `>= edge_count()`).

<div class="ref-item" id="graph-CsrUnGraph-dijkstra_f64_to" data-of="graph.CsrUnGraph"><a class="ref-name" href="#graph-CsrUnGraph-dijkstra_f64_to">graph.CsrUnGraph.dijkstra_f64_to</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2313" target="_blank" rel="noopener" title="graph.CsrUnGraph.dijkstra_f64_to on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn CsrUnGraph.dijkstra_f64_to<N>(g: CsrUnGraph<N, f64>, start: NodeId, goal: NodeId) -> Option<PathF64> fails { Error }
```

Finds a shortest `f64`-weighted path from `start` to `goal` assuming non-negative finite
weights, stopping early when `start == goal` or as soon as `goal` is popped.

Only edges scanned before stopping are checked for `Error.NegativeWeight`,
`Error.NonFiniteWeight`, and `Error.DistanceOverflow`; negative or non-finite edges outside
the settled prefix are not inspected. Use `dijkstra_f64` to validate the full reachable
subgraph, or `bellman_ford_f64` when negative weights may be present. Weight errors report
the CSR adjacency slot index in `edge` (which can be `>= edge_count()`).

<div class="ref-item" id="graph-CsrUnGraph-dijkstra_u64" data-of="graph.CsrUnGraph"><a class="ref-name" href="#graph-CsrUnGraph-dijkstra_u64">graph.CsrUnGraph.dijkstra_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2245" target="_blank" rel="noopener" title="graph.CsrUnGraph.dijkstra_u64 on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn CsrUnGraph.dijkstra_u64<N>(g: CsrUnGraph<N, u64>, start: NodeId) -> ShortestPathsU64 fails { Error }
```

<div class="ref-item" id="graph-CsrUnGraph-dijkstra_u64_to" data-of="graph.CsrUnGraph"><a class="ref-name" href="#graph-CsrUnGraph-dijkstra_u64_to">graph.CsrUnGraph.dijkstra_u64_to</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2249" target="_blank" rel="noopener" title="graph.CsrUnGraph.dijkstra_u64_to on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn CsrUnGraph.dijkstra_u64_to<N>(g: CsrUnGraph<N, u64>, start: NodeId, goal: NodeId) -> Option<PathU64> fails { Error }
```

<div class="ref-item" id="graph-CsrUnGraph-edge_count" data-of="graph.CsrUnGraph"><a class="ref-name" href="#graph-CsrUnGraph-edge_count">graph.CsrUnGraph.edge_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/csr.blood#L468" target="_blank" rel="noopener" title="graph.CsrUnGraph.edge_count on GitHub">pkg/graph/csr.blood ↗</a></div>

```blood sig
pub fn CsrUnGraph.edge_count<N, E>(g: CsrUnGraph<N, E>) -> u64
```

<div class="ref-item" id="graph-CsrUnGraph-edge_weights_of" data-of="graph.CsrUnGraph"><a class="ref-name" href="#graph-CsrUnGraph-edge_weights_of">graph.CsrUnGraph.edge_weights_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/csr.blood#L497" target="_blank" rel="noopener" title="graph.CsrUnGraph.edge_weights_of on GitHub">pkg/graph/csr.blood ↗</a></div>

```blood sig
pub fn CsrUnGraph.edge_weights_of<N, E>(g: CsrUnGraph<N, E>, node: NodeId) -> [E] fails { Error }
```

<div class="ref-item" id="graph-CsrUnGraph-for_each_neighbor" data-of="graph.CsrUnGraph"><a class="ref-name" href="#graph-CsrUnGraph-for_each_neighbor">graph.CsrUnGraph.for_each_neighbor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/csr.blood#L514" target="_blank" rel="noopener" title="graph.CsrUnGraph.for_each_neighbor on GitHub">pkg/graph/csr.blood ↗</a></div>

```blood sig
pub fn CsrUnGraph.for_each_neighbor<N, E>(g: CsrUnGraph<N, E>, node: NodeId, f: |NodeId| -> () from { f }) fails { Error }
```

<div class="ref-item" id="graph-CsrUnGraph-from_edges" data-of="graph.CsrUnGraph"><a class="ref-name" href="#graph-CsrUnGraph-from_edges">graph.CsrUnGraph.from_edges</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/csr.blood#L304" target="_blank" rel="noopener" title="graph.CsrUnGraph.from_edges on GitHub">pkg/graph/csr.blood ↗</a></div>

```blood sig
pub fn CsrUnGraph.from_edges(node_count: u64, edges: [(NodeId, NodeId)]) -> CsrUnGraph<(), ()> fails { Error }
```

Builds an unweighted `CsrUnGraph` from `node_count` nodes and undirected edges in `O(V + E)`.

<div class="ref-item" id="graph-CsrUnGraph-from_weighted_edges" data-of="graph.CsrUnGraph"><a class="ref-name" href="#graph-CsrUnGraph-from_weighted_edges">graph.CsrUnGraph.from_weighted_edges</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/csr.blood#L361" target="_blank" rel="noopener" title="graph.CsrUnGraph.from_weighted_edges on GitHub">pkg/graph/csr.blood ↗</a></div>

```blood sig
pub fn CsrUnGraph.from_weighted_edges<E: std.Clone>(node_count: u64, edges: [(NodeId, NodeId, E)]) -> CsrUnGraph<(), E> fails { Error }
```

Builds a weighted `CsrUnGraph` from `node_count` nodes and undirected weighted edges.

<div class="ref-item" id="graph-CsrUnGraph-has_path" data-of="graph.CsrUnGraph"><a class="ref-name" href="#graph-CsrUnGraph-has_path">graph.CsrUnGraph.has_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/traversal.blood#L642" target="_blank" rel="noopener" title="graph.CsrUnGraph.has_path on GitHub">pkg/graph/traversal.blood ↗</a></div>

```blood sig
pub fn CsrUnGraph.has_path<N, E>(g: CsrUnGraph<N, E>, from: NodeId, to: NodeId) -> bool fails { Error }
```

<div class="ref-item" id="graph-CsrUnGraph-is_cyclic" data-of="graph.CsrUnGraph"><a class="ref-name" href="#graph-CsrUnGraph-is_cyclic">graph.CsrUnGraph.is_cyclic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/traversal.blood#L659" target="_blank" rel="noopener" title="graph.CsrUnGraph.is_cyclic on GitHub">pkg/graph/traversal.blood ↗</a></div>

```blood sig
pub fn CsrUnGraph.is_cyclic<N, E>(g: CsrUnGraph<N, E>) -> bool
```

<div class="ref-item" id="graph-CsrUnGraph-is_empty" data-of="graph.CsrUnGraph"><a class="ref-name" href="#graph-CsrUnGraph-is_empty">graph.CsrUnGraph.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/csr.blood#L473" target="_blank" rel="noopener" title="graph.CsrUnGraph.is_empty on GitHub">pkg/graph/csr.blood ↗</a></div>

```blood sig
pub fn CsrUnGraph.is_empty<N, E>(g: CsrUnGraph<N, E>) -> bool
```

<div class="ref-item" id="graph-CsrUnGraph-neighbor_ids_raw" data-of="graph.CsrUnGraph"><a class="ref-name" href="#graph-CsrUnGraph-neighbor_ids_raw">graph.CsrUnGraph.neighbor_ids_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/csr.blood#L489" target="_blank" rel="noopener" title="graph.CsrUnGraph.neighbor_ids_raw on GitHub">pkg/graph/csr.blood ↗</a></div>

```blood sig
pub fn CsrUnGraph.neighbor_ids_raw<N, E>(g: CsrUnGraph<N, E>, node: NodeId) -> [u32] fails { Error }
```

<div class="ref-item" id="graph-CsrUnGraph-neighbors" data-of="graph.CsrUnGraph"><a class="ref-name" href="#graph-CsrUnGraph-neighbors">graph.CsrUnGraph.neighbors</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/csr.blood#L504" target="_blank" rel="noopener" title="graph.CsrUnGraph.neighbors on GitHub">pkg/graph/csr.blood ↗</a></div>

```blood sig
pub fn CsrUnGraph.neighbors<N, E>(g: CsrUnGraph<N, E>, node: NodeId) -> Vec<NodeId> fails { Error }
```

<div class="ref-item" id="graph-CsrUnGraph-node_count" data-of="graph.CsrUnGraph"><a class="ref-name" href="#graph-CsrUnGraph-node_count">graph.CsrUnGraph.node_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/csr.blood#L463" target="_blank" rel="noopener" title="graph.CsrUnGraph.node_count on GitHub">pkg/graph/csr.blood ↗</a></div>

```blood sig
pub fn CsrUnGraph.node_count<N, E>(g: CsrUnGraph<N, E>) -> u64
```

<div class="ref-item" id="graph-CsrUnGraph-node_weight" data-of="graph.CsrUnGraph"><a class="ref-name" href="#graph-CsrUnGraph-node_weight">graph.CsrUnGraph.node_weight</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/csr.blood#L478" target="_blank" rel="noopener" title="graph.CsrUnGraph.node_weight on GitHub">pkg/graph/csr.blood ↗</a></div>

```blood sig
pub fn CsrUnGraph.node_weight<N, E>(g: CsrUnGraph<N, E>, node: NodeId) -> Option<view N>
```

</div>

<div class="ref-item" id="graph-DiGraph"><a class="ref-name" href="#graph-DiGraph">graph.DiGraph</a><a class="ref-of" href="#of-graph-DiGraph">51 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L680" target="_blank" rel="noopener" title="graph.DiGraph on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub struct DiGraph<N, E>
```

Dynamic directed graph with dense `0..node_count` `NodeId`s, arbitrary node weights `N`,
edge weights `E`, parallel edges, self-loops, `O(1)` outgoing/incoming degree queries, and
`O(1)` zero-allocation in-place `reverse`.

Packs `(head, deg)` into symmetric 8-byte `out_adj` / `in_adj` arrays so `add_edge` and
`remove_edge` touch only two node cache lines, `add_node` pushes to three node vectors,
and `DiGraph.reverse` swaps two `Vec` handles in `O(1)`.

<div class="ref-members" id="of-graph-DiGraph">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="graph-DiGraph-add_edge" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-add_edge">graph.DiGraph.add_edge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L750" target="_blank" rel="noopener" title="graph.DiGraph.add_edge on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn DiGraph.add_edge<N, E>(mut g: DiGraph<N, E>, from: NodeId, to: NodeId, move weight: E) -> EdgeId fails { Error }
```

<div class="ref-item" id="graph-DiGraph-add_node" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-add_node">graph.DiGraph.add_node</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L736" target="_blank" rel="noopener" title="graph.DiGraph.add_node on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn DiGraph.add_node<N, E>(mut g: DiGraph<N, E>, move weight: N) -> NodeId fails { Error }
```

<div class="ref-item" id="graph-DiGraph-astar_u64" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-astar_u64">graph.DiGraph.astar_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2028" target="_blank" rel="noopener" title="graph.DiGraph.astar_u64 on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn DiGraph.astar_u64<N>(g: DiGraph<N, u64>, start: NodeId, goal: NodeId, heuristic: NodeId -> u64 from { heuristic }) -> Option<PathU64> fails { Error }
```

Finds a shortest `u64`-weighted path from `start` to `goal` using A*.

Guarantees optimality when `heuristic` is deterministic and admissible (never overestimates
the true remaining distance to `goal`). Closed nodes are reopened whenever a strictly shorter
`g`-score is discovered, so inconsistent admissible heuristics still return an optimal path;
with a consistent heuristic, nodes reopen only when `g + h` saturates at `u64.MAX - 1` and
creates a priority tie. Fails `Error.DistanceOverflow` only when `goal` is reachable and
every path overflows `u64.MAX - 1`.

<div class="ref-item" id="graph-DiGraph-bellman_ford_f64" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-bellman_ford_f64">graph.DiGraph.bellman_ford_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2072" target="_blank" rel="noopener" title="graph.DiGraph.bellman_ford_f64 on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn DiGraph.bellman_ford_f64<N>(g: DiGraph<N, f64>, start: NodeId) -> ShortestPathsF64 fails { Error }
```

Computes single-source `f64` shortest paths via Bellman-Ford. Relaxations run in rounded
binary64 first; a reachable negative cycle completely absorbed by rounding (so `dist[u] + w`
never strictly decreases `dist[v]`, such as `2^60 + (-1.0)`) does not trigger the exact
cycle-resolution fallback.

<div class="ref-item" id="graph-DiGraph-bellman_ford_i64" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-bellman_ford_i64">graph.DiGraph.bellman_ford_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2064" target="_blank" rel="noopener" title="graph.DiGraph.bellman_ford_i64 on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn DiGraph.bellman_ford_i64<N>(g: DiGraph<N, i64>, start: NodeId) -> ShortestPathsI64 fails { Error }
```

<div class="ref-item" id="graph-DiGraph-bfs" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-bfs">graph.DiGraph.bfs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/traversal.blood#L518" target="_blank" rel="noopener" title="graph.DiGraph.bfs on GitHub">pkg/graph/traversal.blood ↗</a></div>

```blood sig
pub fn DiGraph.bfs<N, E>(g: DiGraph<N, E>, start: NodeId) -> Vec<NodeId> fails { Error }
```

<div class="ref-item" id="graph-DiGraph-bfs_tree" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-bfs_tree">graph.DiGraph.bfs_tree</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/traversal.blood#L522" target="_blank" rel="noopener" title="graph.DiGraph.bfs_tree on GitHub">pkg/graph/traversal.blood ↗</a></div>

```blood sig
pub fn DiGraph.bfs_tree<N, E>(g: DiGraph<N, E>, start: NodeId) -> BfsTree fails { Error }
```

<div class="ref-item" id="graph-DiGraph-bidirectional_dijkstra_cost_u64" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-bidirectional_dijkstra_cost_u64">graph.DiGraph.bidirectional_dijkstra_cost_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2012" target="_blank" rel="noopener" title="graph.DiGraph.bidirectional_dijkstra_cost_u64 on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn DiGraph.bidirectional_dijkstra_cost_u64<N>(g: DiGraph<N, u64>, start: NodeId, goal: NodeId) -> Option<u64> fails { Error }
```

Cost-only bidirectional Dijkstra on `DiGraph<N, u64>` (skips path reconstruction).

<div class="ref-item" id="graph-DiGraph-bidirectional_dijkstra_u64" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-bidirectional_dijkstra_u64">graph.DiGraph.bidirectional_dijkstra_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2003" target="_blank" rel="noopener" title="graph.DiGraph.bidirectional_dijkstra_u64 on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn DiGraph.bidirectional_dijkstra_u64<N>(g: DiGraph<N, u64>, start: NodeId, goal: NodeId) -> Option<PathU64> fails { Error }
```

<div class="ref-item" id="graph-DiGraph-clear" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-clear">graph.DiGraph.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L726" target="_blank" rel="noopener" title="graph.DiGraph.clear on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn DiGraph.clear<N, E>(mut g: DiGraph<N, E>)
```

<div class="ref-item" id="graph-DiGraph-connected_component_count" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-connected_component_count">graph.DiGraph.connected_component_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/traversal.blood#L539" target="_blank" rel="noopener" title="graph.DiGraph.connected_component_count on GitHub">pkg/graph/traversal.blood ↗</a></div>

```blood sig
pub fn DiGraph.connected_component_count<N, E>(g: DiGraph<N, E>) -> u64
```

Number of weakly connected components in `g` via sequential Union-Find.

<div class="ref-item" id="graph-DiGraph-connected_components" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-connected_components">graph.DiGraph.connected_components</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/traversal.blood#L548" target="_blank" rel="noopener" title="graph.DiGraph.connected_components on GitHub">pkg/graph/traversal.blood ↗</a></div>

```blood sig
pub fn DiGraph.connected_components<N, E>(g: DiGraph<N, E>) -> Components
```

Weakly connected components of `g` (treating edges as undirected).

<div class="ref-item" id="graph-DiGraph-contains_edge" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-contains_edge">graph.DiGraph.contains_edge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L948" target="_blank" rel="noopener" title="graph.DiGraph.contains_edge on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn DiGraph.contains_edge<N, E>(g: DiGraph<N, E>, from: NodeId, to: NodeId) -> bool
```

<div class="ref-item" id="graph-DiGraph-dfs_postorder" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-dfs_postorder">graph.DiGraph.dfs_postorder</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/traversal.blood#L530" target="_blank" rel="noopener" title="graph.DiGraph.dfs_postorder on GitHub">pkg/graph/traversal.blood ↗</a></div>

```blood sig
pub fn DiGraph.dfs_postorder<N, E>(g: DiGraph<N, E>, start: NodeId) -> Vec<NodeId> fails { Error }
```

<div class="ref-item" id="graph-DiGraph-dfs_preorder" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-dfs_preorder">graph.DiGraph.dfs_preorder</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/traversal.blood#L526" target="_blank" rel="noopener" title="graph.DiGraph.dfs_preorder on GitHub">pkg/graph/traversal.blood ↗</a></div>

```blood sig
pub fn DiGraph.dfs_preorder<N, E>(g: DiGraph<N, E>, start: NodeId) -> Vec<NodeId> fails { Error }
```

<div class="ref-item" id="graph-DiGraph-dijkstra_distances_f64" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-dijkstra_distances_f64">graph.DiGraph.dijkstra_distances_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2037" target="_blank" rel="noopener" title="graph.DiGraph.dijkstra_distances_f64 on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn DiGraph.dijkstra_distances_f64<N>(g: DiGraph<N, f64>, start: NodeId) -> DistancesF64 fails { Error }
```

<div class="ref-item" id="graph-DiGraph-dijkstra_distances_u64" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-dijkstra_distances_u64">graph.DiGraph.dijkstra_distances_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L1991" target="_blank" rel="noopener" title="graph.DiGraph.dijkstra_distances_u64 on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn DiGraph.dijkstra_distances_u64<N>(g: DiGraph<N, u64>, start: NodeId) -> DistancesU64 fails { Error }
```

<div class="ref-item" id="graph-DiGraph-dijkstra_f64" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-dijkstra_f64">graph.DiGraph.dijkstra_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2041" target="_blank" rel="noopener" title="graph.DiGraph.dijkstra_f64 on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn DiGraph.dijkstra_f64<N>(g: DiGraph<N, f64>, start: NodeId) -> ShortestPathsF64 fails { Error }
```

<div class="ref-item" id="graph-DiGraph-dijkstra_f64_to" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-dijkstra_f64_to">graph.DiGraph.dijkstra_f64_to</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2052" target="_blank" rel="noopener" title="graph.DiGraph.dijkstra_f64_to on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn DiGraph.dijkstra_f64_to<N>(g: DiGraph<N, f64>, start: NodeId, goal: NodeId) -> Option<PathF64> fails { Error }
```

Finds a shortest `f64`-weighted path from `start` to `goal` assuming non-negative finite
weights, stopping early when `start == goal` or as soon as `goal` is popped.

Only edges scanned before stopping are checked for `Error.NegativeWeight`,
`Error.NonFiniteWeight`, and `Error.DistanceOverflow`; negative or non-finite edges outside
the settled prefix are not inspected. Use `dijkstra_f64` to validate the full reachable
subgraph, or `bellman_ford_f64` when negative weights may be present.

<div class="ref-item" id="graph-DiGraph-dijkstra_u64" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-dijkstra_u64">graph.DiGraph.dijkstra_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L1995" target="_blank" rel="noopener" title="graph.DiGraph.dijkstra_u64 on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn DiGraph.dijkstra_u64<N>(g: DiGraph<N, u64>, start: NodeId) -> ShortestPathsU64 fails { Error }
```

<div class="ref-item" id="graph-DiGraph-dijkstra_u64_by" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-dijkstra_u64_by">graph.DiGraph.dijkstra_u64_by</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2056" target="_blank" rel="noopener" title="graph.DiGraph.dijkstra_u64_by on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn DiGraph.dijkstra_u64_by<N, E>(g: DiGraph<N, E>, start: NodeId, weight_of: (view E) -> u64 from { weight_of }) -> ShortestPathsU64 fails { Error }
```

<div class="ref-item" id="graph-DiGraph-dijkstra_u64_to" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-dijkstra_u64_to">graph.DiGraph.dijkstra_u64_to</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L1999" target="_blank" rel="noopener" title="graph.DiGraph.dijkstra_u64_to on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn DiGraph.dijkstra_u64_to<N>(g: DiGraph<N, u64>, start: NodeId, goal: NodeId) -> Option<PathU64> fails { Error }
```

<div class="ref-item" id="graph-DiGraph-edge_count" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-edge_count">graph.DiGraph.edge_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L717" target="_blank" rel="noopener" title="graph.DiGraph.edge_count on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn DiGraph.edge_count<N, E>(g: DiGraph<N, E>) -> u64
```

<div class="ref-item" id="graph-DiGraph-edge_endpoints" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-edge_endpoints">graph.DiGraph.edge_endpoints</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L886" target="_blank" rel="noopener" title="graph.DiGraph.edge_endpoints on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn DiGraph.edge_endpoints<N, E>(g: DiGraph<N, E>, edge: EdgeId) -> Option<(NodeId, NodeId)>
```

<div class="ref-item" id="graph-DiGraph-edge_weight" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-edge_weight">graph.DiGraph.edge_weight</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L872" target="_blank" rel="noopener" title="graph.DiGraph.edge_weight on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn DiGraph.edge_weight<N, E>(g: DiGraph<N, E>, edge: EdgeId) -> Option<view E>
```

<div class="ref-item" id="graph-DiGraph-edges_from" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-edges_from">graph.DiGraph.edges_from</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L980" target="_blank" rel="noopener" title="graph.DiGraph.edges_from on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn DiGraph.edges_from<N, E>(g: DiGraph<N, E>, node: NodeId) -> Vec<EdgeRef> fails { Error }
```

<div class="ref-item" id="graph-DiGraph-edges_to" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-edges_to">graph.DiGraph.edges_to</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L994" target="_blank" rel="noopener" title="graph.DiGraph.edges_to on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn DiGraph.edges_to<N, E>(g: DiGraph<N, E>, node: NodeId) -> Vec<EdgeRef> fails { Error }
```

<div class="ref-item" id="graph-DiGraph-find_edge" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-find_edge">graph.DiGraph.find_edge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L914" target="_blank" rel="noopener" title="graph.DiGraph.find_edge on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn DiGraph.find_edge<N, E>(g: DiGraph<N, E>, from: NodeId, to: NodeId) -> Option<EdgeId>
```

<div class="ref-item" id="graph-DiGraph-for_each_in_edge" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-for_each_in_edge">graph.DiGraph.for_each_in_edge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L1033" target="_blank" rel="noopener" title="graph.DiGraph.for_each_in_edge on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn DiGraph.for_each_in_edge<N, E>(g: DiGraph<N, E>, node: NodeId, f: |EdgeId, NodeId| -> () from { f }) fails { Error }
```

<div class="ref-item" id="graph-DiGraph-for_each_neighbor" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-for_each_neighbor">graph.DiGraph.for_each_neighbor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L1009" target="_blank" rel="noopener" title="graph.DiGraph.for_each_neighbor on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn DiGraph.for_each_neighbor<N, E>(g: DiGraph<N, E>, node: NodeId, f: |NodeId| -> () from { f }) fails { Error }
```

<div class="ref-item" id="graph-DiGraph-for_each_out_edge" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-for_each_out_edge">graph.DiGraph.for_each_out_edge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L1021" target="_blank" rel="noopener" title="graph.DiGraph.for_each_out_edge on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn DiGraph.for_each_out_edge<N, E>(g: DiGraph<N, E>, node: NodeId, f: |EdgeId, NodeId| -> () from { f }) fails { Error }
```

<div class="ref-item" id="graph-DiGraph-has_path" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-has_path">graph.DiGraph.has_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/traversal.blood#L534" target="_blank" rel="noopener" title="graph.DiGraph.has_path on GitHub">pkg/graph/traversal.blood ↗</a></div>

```blood sig
pub fn DiGraph.has_path<N, E>(g: DiGraph<N, E>, from: NodeId, to: NodeId) -> bool fails { Error }
```

<div class="ref-item" id="graph-DiGraph-in_degree" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-in_degree">graph.DiGraph.in_degree</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L905" target="_blank" rel="noopener" title="graph.DiGraph.in_degree on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn DiGraph.in_degree<N, E>(g: DiGraph<N, E>, node: NodeId) -> u64 fails { Error }
```

<div class="ref-item" id="graph-DiGraph-in_neighbors" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-in_neighbors">graph.DiGraph.in_neighbors</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L966" target="_blank" rel="noopener" title="graph.DiGraph.in_neighbors on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn DiGraph.in_neighbors<N, E>(g: DiGraph<N, E>, node: NodeId) -> Vec<NodeId> fails { Error }
```

<div class="ref-item" id="graph-DiGraph-is_acyclic" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-is_acyclic">graph.DiGraph.is_acyclic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/topo_scc.blood#L261" target="_blank" rel="noopener" title="graph.DiGraph.is_acyclic on GitHub">pkg/graph/topo_scc.blood ↗</a></div>

```blood sig
pub fn DiGraph.is_acyclic<N, E>(g: DiGraph<N, E>) -> bool
```

<div class="ref-item" id="graph-DiGraph-is_cyclic" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-is_cyclic">graph.DiGraph.is_cyclic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/topo_scc.blood#L272" target="_blank" rel="noopener" title="graph.DiGraph.is_cyclic on GitHub">pkg/graph/topo_scc.blood ↗</a></div>

```blood sig
pub fn DiGraph.is_cyclic<N, E>(g: DiGraph<N, E>) -> bool
```

<div class="ref-item" id="graph-DiGraph-is_empty" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-is_empty">graph.DiGraph.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L722" target="_blank" rel="noopener" title="graph.DiGraph.is_empty on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn DiGraph.is_empty<N, E>(g: DiGraph<N, E>) -> bool
```

<div class="ref-item" id="graph-DiGraph-neighbors" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-neighbors">graph.DiGraph.neighbors</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L952" target="_blank" rel="noopener" title="graph.DiGraph.neighbors on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn DiGraph.neighbors<N, E>(g: DiGraph<N, E>, node: NodeId) -> Vec<NodeId> fails { Error }
```

<div class="ref-item" id="graph-DiGraph-new" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-new">graph.DiGraph.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L689" target="_blank" rel="noopener" title="graph.DiGraph.new on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn DiGraph.new<N, E>() -> DiGraph<N, E>
```

<div class="ref-item" id="graph-DiGraph-node_count" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-node_count">graph.DiGraph.node_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L712" target="_blank" rel="noopener" title="graph.DiGraph.node_count on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn DiGraph.node_count<N, E>(g: DiGraph<N, E>) -> u64
```

<div class="ref-item" id="graph-DiGraph-node_weight" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-node_weight">graph.DiGraph.node_weight</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L862" target="_blank" rel="noopener" title="graph.DiGraph.node_weight on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn DiGraph.node_weight<N, E>(g: DiGraph<N, E>, node: NodeId) -> Option<view N>
```

<div class="ref-item" id="graph-DiGraph-out_degree" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-out_degree">graph.DiGraph.out_degree</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L895" target="_blank" rel="noopener" title="graph.DiGraph.out_degree on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn DiGraph.out_degree<N, E>(g: DiGraph<N, E>, node: NodeId) -> u64 fails { Error }
```

<div class="ref-item" id="graph-DiGraph-remove_edge" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-remove_edge">graph.DiGraph.remove_edge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L777" target="_blank" rel="noopener" title="graph.DiGraph.remove_edge on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn DiGraph.remove_edge<N, E>(mut g: DiGraph<N, E>, edge: EdgeId) -> E fails { Error }
```

<div class="ref-item" id="graph-DiGraph-remove_node" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-remove_node">graph.DiGraph.remove_node</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L812" target="_blank" rel="noopener" title="graph.DiGraph.remove_node on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn DiGraph.remove_node<N, E>(mut g: DiGraph<N, E>, node: NodeId) -> N fails { Error }
```

<div class="ref-item" id="graph-DiGraph-reverse" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-reverse">graph.DiGraph.reverse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L851" target="_blank" rel="noopener" title="graph.DiGraph.reverse on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn DiGraph.reverse<N, E>(mut g: DiGraph<N, E>)
```

Reverses every edge in `g` in place in `O(1)` time and zero allocations.

<div class="ref-item" id="graph-DiGraph-set_edge_weight" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-set_edge_weight">graph.DiGraph.set_edge_weight</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L876" target="_blank" rel="noopener" title="graph.DiGraph.set_edge_weight on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn DiGraph.set_edge_weight<N, E>(mut g: DiGraph<N, E>, edge: EdgeId, move weight: E) -> E fails { Error }
```

<div class="ref-item" id="graph-DiGraph-set_node_weight" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-set_node_weight">graph.DiGraph.set_node_weight</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L866" target="_blank" rel="noopener" title="graph.DiGraph.set_node_weight on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn DiGraph.set_node_weight<N, E>(mut g: DiGraph<N, E>, node: NodeId, move weight: N) -> N fails { Error }
```

<div class="ref-item" id="graph-DiGraph-tarjan_scc" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-tarjan_scc">graph.DiGraph.tarjan_scc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/topo_scc.blood#L276" target="_blank" rel="noopener" title="graph.DiGraph.tarjan_scc on GitHub">pkg/graph/topo_scc.blood ↗</a></div>

```blood sig
pub fn DiGraph.tarjan_scc<N, E>(g: DiGraph<N, E>) -> Components
```

<div class="ref-item" id="graph-DiGraph-to_csr" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-to_csr">graph.DiGraph.to_csr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/csr.blood#L124" target="_blank" rel="noopener" title="graph.DiGraph.to_csr on GitHub">pkg/graph/csr.blood ↗</a></div>

```blood sig
pub fn DiGraph.to_csr<N: std.Clone, E: std.Clone>(g: DiGraph<N, E>) -> CsrDiGraph<N, E>
```

Converts a dynamic `DiGraph` into a compact `CsrDiGraph` in `O(V + E)` time, cloning
node and edge weights.

<div class="ref-item" id="graph-DiGraph-toposort" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-toposort">graph.DiGraph.toposort</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/topo_scc.blood#L246" target="_blank" rel="noopener" title="graph.DiGraph.toposort on GitHub">pkg/graph/topo_scc.blood ↗</a></div>

```blood sig
pub fn DiGraph.toposort<N, E>(g: DiGraph<N, E>) -> Vec<NodeId> fails { Error }
```

<div class="ref-item" id="graph-DiGraph-with_capacity" data-of="graph.DiGraph"><a class="ref-name" href="#graph-DiGraph-with_capacity">graph.DiGraph.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L700" target="_blank" rel="noopener" title="graph.DiGraph.with_capacity on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn DiGraph.with_capacity<N, E>(node_cap: u64, edge_cap: u64) -> DiGraph<N, E>
```

</div>

<div class="ref-item" id="graph-DistancesF64"><a class="ref-name" href="#graph-DistancesF64">graph.DistancesF64</a><a class="ref-of" href="#of-graph-DistancesF64">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L411" target="_blank" rel="noopener" title="graph.DistancesF64 on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub struct DistancesF64
```

Distance-only single-source shortest-path result for `f64` weights.

<div class="ref-members" id="of-graph-DistancesF64">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="graph-DistancesF64-distance" data-of="graph.DistancesF64"><a class="ref-name" href="#graph-DistancesF64-distance">graph.DistancesF64.distance</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L428" target="_blank" rel="noopener" title="graph.DistancesF64.distance on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn DistancesF64.distance(d: DistancesF64, node: NodeId) -> Option<f64>
```

<div class="ref-item" id="graph-DistancesF64-is_reachable" data-of="graph.DistancesF64"><a class="ref-name" href="#graph-DistancesF64-is_reachable">graph.DistancesF64.is_reachable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L422" target="_blank" rel="noopener" title="graph.DistancesF64.is_reachable on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn DistancesF64.is_reachable(d: DistancesF64, node: NodeId) -> bool
```

<div class="ref-item" id="graph-DistancesF64-reached_count" data-of="graph.DistancesF64"><a class="ref-name" href="#graph-DistancesF64-reached_count">graph.DistancesF64.reached_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L437" target="_blank" rel="noopener" title="graph.DistancesF64.reached_count on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn DistancesF64.reached_count(d: DistancesF64) -> u64
```

<div class="ref-item" id="graph-DistancesF64-start" data-of="graph.DistancesF64"><a class="ref-name" href="#graph-DistancesF64-start">graph.DistancesF64.start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L417" target="_blank" rel="noopener" title="graph.DistancesF64.start on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn DistancesF64.start(d: DistancesF64) -> NodeId
```

</div>

<div class="ref-item" id="graph-DistancesU64"><a class="ref-name" href="#graph-DistancesU64">graph.DistancesU64</a><a class="ref-of" href="#of-graph-DistancesU64">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L314" target="_blank" rel="noopener" title="graph.DistancesU64 on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub struct DistancesU64
```

Distance-only single-source shortest-path result for `u64` weights (no predecessor array).

<div class="ref-members" id="of-graph-DistancesU64">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="graph-DistancesU64-distance" data-of="graph.DistancesU64"><a class="ref-name" href="#graph-DistancesU64-distance">graph.DistancesU64.distance</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L331" target="_blank" rel="noopener" title="graph.DistancesU64.distance on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn DistancesU64.distance(d: DistancesU64, node: NodeId) -> Option<u64>
```

<div class="ref-item" id="graph-DistancesU64-is_reachable" data-of="graph.DistancesU64"><a class="ref-name" href="#graph-DistancesU64-is_reachable">graph.DistancesU64.is_reachable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L325" target="_blank" rel="noopener" title="graph.DistancesU64.is_reachable on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn DistancesU64.is_reachable(d: DistancesU64, node: NodeId) -> bool
```

<div class="ref-item" id="graph-DistancesU64-raw" data-of="graph.DistancesU64"><a class="ref-name" href="#graph-DistancesU64-raw">graph.DistancesU64.raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L352" target="_blank" rel="noopener" title="graph.DistancesU64.raw on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn DistancesU64.raw(d: DistancesU64) -> [u64]
```

<div class="ref-item" id="graph-DistancesU64-reached_count" data-of="graph.DistancesU64"><a class="ref-name" href="#graph-DistancesU64-reached_count">graph.DistancesU64.reached_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L340" target="_blank" rel="noopener" title="graph.DistancesU64.reached_count on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn DistancesU64.reached_count(d: DistancesU64) -> u64
```

<div class="ref-item" id="graph-DistancesU64-start" data-of="graph.DistancesU64"><a class="ref-name" href="#graph-DistancesU64-start">graph.DistancesU64.start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L320" target="_blank" rel="noopener" title="graph.DistancesU64.start on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn DistancesU64.start(d: DistancesU64) -> NodeId
```

</div>

<div class="ref-item" id="graph-EdgeId"><a class="ref-name" href="#graph-EdgeId">graph.EdgeId</a><a class="ref-of" href="#of-graph-EdgeId">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L61" target="_blank" rel="noopener" title="graph.EdgeId on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub struct EdgeId { raw: u32 }
```

Compact `u32` edge identifier (`0..edge_count` on dynamic graphs; on CSR `f64`
shortest-path errors, holds the CSR adjacency slot index instead, see `Error.NegativeWeight`).

<div class="ref-members" id="of-graph-EdgeId">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="graph-EdgeId-from_u32" data-of="graph.EdgeId"><a class="ref-name" href="#graph-EdgeId-from_u32">graph.EdgeId.from_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L77" target="_blank" rel="noopener" title="graph.EdgeId.from_u32 on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn EdgeId.from_u32(raw: u32) -> EdgeId
```

Constructs an `EdgeId` directly from a `u32` raw index.

<div class="ref-item" id="graph-EdgeId-index" data-of="graph.EdgeId"><a class="ref-name" href="#graph-EdgeId-index">graph.EdgeId.index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L83" target="_blank" rel="noopener" title="graph.EdgeId.index on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn EdgeId.index(id: EdgeId) -> u64
```

Returns the zero-based `u64` index of `id`.

<div class="ref-item" id="graph-EdgeId-new" data-of="graph.EdgeId"><a class="ref-name" href="#graph-EdgeId-new">graph.EdgeId.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L68" target="_blank" rel="noopener" title="graph.EdgeId.new on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn EdgeId.new(index: u64) -> EdgeId fails { Error }
```

Constructs an `EdgeId` from a `u64` index, failing `Error.CapacityExceeded` when
`index >= MAX_DIRECTED_EDGES`.

</div>

<div class="ref-item" id="graph-EdgeRef"><a class="ref-name" href="#graph-EdgeRef">graph.EdgeRef</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L89" target="_blank" rel="noopener" title="graph.EdgeRef on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub struct EdgeRef { id: EdgeId, from: NodeId, to: NodeId }
```

Snapshot of an edge's identifier and endpoints `(from, to)`.

<div class="ref-item" id="graph-NodeId"><a class="ref-name" href="#graph-NodeId">graph.NodeId</a><a class="ref-of" href="#of-graph-NodeId">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L32" target="_blank" rel="noopener" title="graph.NodeId on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub struct NodeId { raw: u32 }
```

Compact `u32` node identifier (`0..node_count`).

<div class="ref-members" id="of-graph-NodeId">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="graph-NodeId-from_u32" data-of="graph.NodeId"><a class="ref-name" href="#graph-NodeId-from_u32">graph.NodeId.from_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L48" target="_blank" rel="noopener" title="graph.NodeId.from_u32 on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn NodeId.from_u32(raw: u32) -> NodeId
```

Constructs a `NodeId` directly from a `u32` raw index.

<div class="ref-item" id="graph-NodeId-index" data-of="graph.NodeId"><a class="ref-name" href="#graph-NodeId-index">graph.NodeId.index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L54" target="_blank" rel="noopener" title="graph.NodeId.index on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn NodeId.index(id: NodeId) -> u64
```

Returns the zero-based `u64` index of `id`.

<div class="ref-item" id="graph-NodeId-new" data-of="graph.NodeId"><a class="ref-name" href="#graph-NodeId-new">graph.NodeId.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L39" target="_blank" rel="noopener" title="graph.NodeId.new on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn NodeId.new(index: u64) -> NodeId fails { Error }
```

Constructs a `NodeId` from a `u64` index, failing `Error.CapacityExceeded` when
`index >= MAX_NODES`.

</div>

<div class="ref-item" id="graph-PathF64"><a class="ref-name" href="#graph-PathF64">graph.PathF64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L563" target="_blank" rel="noopener" title="graph.PathF64 on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub struct PathF64 { cost: f64, nodes: std.Vec<NodeId> }
```

A single shortest path with `f64` total cost.

<div class="ref-item" id="graph-PathU64"><a class="ref-name" href="#graph-PathU64">graph.PathU64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L556" target="_blank" rel="noopener" title="graph.PathU64 on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub struct PathU64 { cost: u64, nodes: std.Vec<NodeId> }
```

A single shortest path with `u64` total cost.

<div class="ref-item" id="graph-ShortestPathsF64"><a class="ref-name" href="#graph-ShortestPathsF64">graph.ShortestPathsF64</a><a class="ref-of" href="#of-graph-ShortestPathsF64">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L449" target="_blank" rel="noopener" title="graph.ShortestPathsF64 on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub struct ShortestPathsF64
```

Single-source shortest paths with `f64` edge weights (Dijkstra or Bellman-Ford).

<div class="ref-members" id="of-graph-ShortestPathsF64">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="graph-ShortestPathsF64-distance" data-of="graph.ShortestPathsF64"><a class="ref-name" href="#graph-ShortestPathsF64-distance">graph.ShortestPathsF64.distance</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L467" target="_blank" rel="noopener" title="graph.ShortestPathsF64.distance on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn ShortestPathsF64.distance(sp: ShortestPathsF64, node: NodeId) -> Option<f64>
```

<div class="ref-item" id="graph-ShortestPathsF64-is_reachable" data-of="graph.ShortestPathsF64"><a class="ref-name" href="#graph-ShortestPathsF64-is_reachable">graph.ShortestPathsF64.is_reachable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L461" target="_blank" rel="noopener" title="graph.ShortestPathsF64.is_reachable on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn ShortestPathsF64.is_reachable(sp: ShortestPathsF64, node: NodeId) -> bool
```

<div class="ref-item" id="graph-ShortestPathsF64-path_to" data-of="graph.ShortestPathsF64"><a class="ref-name" href="#graph-ShortestPathsF64-path_to">graph.ShortestPathsF64.path_to</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L497" target="_blank" rel="noopener" title="graph.ShortestPathsF64.path_to on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn ShortestPathsF64.path_to(sp: ShortestPathsF64, target: NodeId) -> Option<Vec<NodeId>>
```

<div class="ref-item" id="graph-ShortestPathsF64-predecessor" data-of="graph.ShortestPathsF64"><a class="ref-name" href="#graph-ShortestPathsF64-predecessor">graph.ShortestPathsF64.predecessor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L477" target="_blank" rel="noopener" title="graph.ShortestPathsF64.predecessor on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn ShortestPathsF64.predecessor(sp: ShortestPathsF64, node: NodeId) -> Option<NodeId>
```

<div class="ref-item" id="graph-ShortestPathsF64-reached_count" data-of="graph.ShortestPathsF64"><a class="ref-name" href="#graph-ShortestPathsF64-reached_count">graph.ShortestPathsF64.reached_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L486" target="_blank" rel="noopener" title="graph.ShortestPathsF64.reached_count on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn ShortestPathsF64.reached_count(sp: ShortestPathsF64) -> u64
```

<div class="ref-item" id="graph-ShortestPathsF64-start" data-of="graph.ShortestPathsF64"><a class="ref-name" href="#graph-ShortestPathsF64-start">graph.ShortestPathsF64.start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L456" target="_blank" rel="noopener" title="graph.ShortestPathsF64.start on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn ShortestPathsF64.start(sp: ShortestPathsF64) -> NodeId
```

</div>

<div class="ref-item" id="graph-ShortestPathsI64"><a class="ref-name" href="#graph-ShortestPathsI64">graph.ShortestPathsI64</a><a class="ref-of" href="#of-graph-ShortestPathsI64">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L502" target="_blank" rel="noopener" title="graph.ShortestPathsI64 on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub struct ShortestPathsI64
```

Single-source shortest paths with signed `i64` edge weights (Bellman-Ford).

<div class="ref-members" id="of-graph-ShortestPathsI64">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="graph-ShortestPathsI64-distance" data-of="graph.ShortestPathsI64"><a class="ref-name" href="#graph-ShortestPathsI64-distance">graph.ShortestPathsI64.distance</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L521" target="_blank" rel="noopener" title="graph.ShortestPathsI64.distance on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn ShortestPathsI64.distance(sp: ShortestPathsI64, node: NodeId) -> Option<i64>
```

<div class="ref-item" id="graph-ShortestPathsI64-is_reachable" data-of="graph.ShortestPathsI64"><a class="ref-name" href="#graph-ShortestPathsI64-is_reachable">graph.ShortestPathsI64.is_reachable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L515" target="_blank" rel="noopener" title="graph.ShortestPathsI64.is_reachable on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn ShortestPathsI64.is_reachable(sp: ShortestPathsI64, node: NodeId) -> bool
```

<div class="ref-item" id="graph-ShortestPathsI64-path_to" data-of="graph.ShortestPathsI64"><a class="ref-name" href="#graph-ShortestPathsI64-path_to">graph.ShortestPathsI64.path_to</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L550" target="_blank" rel="noopener" title="graph.ShortestPathsI64.path_to on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn ShortestPathsI64.path_to(sp: ShortestPathsI64, target: NodeId) -> Option<Vec<NodeId>>
```

<div class="ref-item" id="graph-ShortestPathsI64-predecessor" data-of="graph.ShortestPathsI64"><a class="ref-name" href="#graph-ShortestPathsI64-predecessor">graph.ShortestPathsI64.predecessor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L530" target="_blank" rel="noopener" title="graph.ShortestPathsI64.predecessor on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn ShortestPathsI64.predecessor(sp: ShortestPathsI64, node: NodeId) -> Option<NodeId>
```

<div class="ref-item" id="graph-ShortestPathsI64-reached_count" data-of="graph.ShortestPathsI64"><a class="ref-name" href="#graph-ShortestPathsI64-reached_count">graph.ShortestPathsI64.reached_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L539" target="_blank" rel="noopener" title="graph.ShortestPathsI64.reached_count on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn ShortestPathsI64.reached_count(sp: ShortestPathsI64) -> u64
```

<div class="ref-item" id="graph-ShortestPathsI64-start" data-of="graph.ShortestPathsI64"><a class="ref-name" href="#graph-ShortestPathsI64-start">graph.ShortestPathsI64.start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L510" target="_blank" rel="noopener" title="graph.ShortestPathsI64.start on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn ShortestPathsI64.start(sp: ShortestPathsI64) -> NodeId
```

</div>

<div class="ref-item" id="graph-ShortestPathsU64"><a class="ref-name" href="#graph-ShortestPathsU64">graph.ShortestPathsU64</a><a class="ref-of" href="#of-graph-ShortestPathsU64">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L358" target="_blank" rel="noopener" title="graph.ShortestPathsU64 on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub struct ShortestPathsU64
```

Single-source shortest paths with `u64` edge weights, supporting `O(1)` distance lookup
and full path reconstruction.

<div class="ref-members" id="of-graph-ShortestPathsU64">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="graph-ShortestPathsU64-distance" data-of="graph.ShortestPathsU64"><a class="ref-name" href="#graph-ShortestPathsU64-distance">graph.ShortestPathsU64.distance</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L376" target="_blank" rel="noopener" title="graph.ShortestPathsU64.distance on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn ShortestPathsU64.distance(sp: ShortestPathsU64, node: NodeId) -> Option<u64>
```

<div class="ref-item" id="graph-ShortestPathsU64-is_reachable" data-of="graph.ShortestPathsU64"><a class="ref-name" href="#graph-ShortestPathsU64-is_reachable">graph.ShortestPathsU64.is_reachable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L370" target="_blank" rel="noopener" title="graph.ShortestPathsU64.is_reachable on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn ShortestPathsU64.is_reachable(sp: ShortestPathsU64, node: NodeId) -> bool
```

<div class="ref-item" id="graph-ShortestPathsU64-path_to" data-of="graph.ShortestPathsU64"><a class="ref-name" href="#graph-ShortestPathsU64-path_to">graph.ShortestPathsU64.path_to</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L406" target="_blank" rel="noopener" title="graph.ShortestPathsU64.path_to on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn ShortestPathsU64.path_to(sp: ShortestPathsU64, target: NodeId) -> Option<Vec<NodeId>>
```

<div class="ref-item" id="graph-ShortestPathsU64-predecessor" data-of="graph.ShortestPathsU64"><a class="ref-name" href="#graph-ShortestPathsU64-predecessor">graph.ShortestPathsU64.predecessor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L386" target="_blank" rel="noopener" title="graph.ShortestPathsU64.predecessor on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn ShortestPathsU64.predecessor(sp: ShortestPathsU64, node: NodeId) -> Option<NodeId>
```

<div class="ref-item" id="graph-ShortestPathsU64-reached_count" data-of="graph.ShortestPathsU64"><a class="ref-name" href="#graph-ShortestPathsU64-reached_count">graph.ShortestPathsU64.reached_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L395" target="_blank" rel="noopener" title="graph.ShortestPathsU64.reached_count on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn ShortestPathsU64.reached_count(sp: ShortestPathsU64) -> u64
```

<div class="ref-item" id="graph-ShortestPathsU64-start" data-of="graph.ShortestPathsU64"><a class="ref-name" href="#graph-ShortestPathsU64-start">graph.ShortestPathsU64.start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L365" target="_blank" rel="noopener" title="graph.ShortestPathsU64.start on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn ShortestPathsU64.start(sp: ShortestPathsU64) -> NodeId
```

</div>

<div class="ref-item" id="graph-UnGraph"><a class="ref-name" href="#graph-UnGraph">graph.UnGraph</a><a class="ref-of" href="#of-graph-UnGraph">43 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L1048" target="_blank" rel="noopener" title="graph.UnGraph on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub struct UnGraph<N, E>
```

<div class="ref-members" id="of-graph-UnGraph">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="graph-UnGraph-add_edge" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-add_edge">graph.UnGraph.add_edge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L1108" target="_blank" rel="noopener" title="graph.UnGraph.add_edge on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn UnGraph.add_edge<N, E>(mut g: UnGraph<N, E>, a: NodeId, b: NodeId, move weight: E) -> EdgeId fails { Error }
```

<div class="ref-item" id="graph-UnGraph-add_node" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-add_node">graph.UnGraph.add_node</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L1096" target="_blank" rel="noopener" title="graph.UnGraph.add_node on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn UnGraph.add_node<N, E>(mut g: UnGraph<N, E>, move weight: N) -> NodeId fails { Error }
```

<div class="ref-item" id="graph-UnGraph-astar_u64" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-astar_u64">graph.UnGraph.astar_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2117" target="_blank" rel="noopener" title="graph.UnGraph.astar_u64 on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn UnGraph.astar_u64<N>(g: UnGraph<N, u64>, start: NodeId, goal: NodeId, heuristic: NodeId -> u64 from { heuristic }) -> Option<PathU64> fails { Error }
```

Finds a shortest `u64`-weighted path from `start` to `goal` using A*.

Guarantees optimality when `heuristic` is deterministic and admissible (never overestimates
the true remaining distance to `goal`). Closed nodes are reopened whenever a strictly shorter
`g`-score is discovered, so inconsistent admissible heuristics still return an optimal path;
with a consistent heuristic, nodes reopen only when `g + h` saturates at `u64.MAX - 1` and
creates a priority tie. Fails `Error.DistanceOverflow` only when `goal` is reachable and
every path overflows `u64.MAX - 1`.

<div class="ref-item" id="graph-UnGraph-bellman_ford_f64" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-bellman_ford_f64">graph.UnGraph.bellman_ford_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2161" target="_blank" rel="noopener" title="graph.UnGraph.bellman_ford_f64 on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn UnGraph.bellman_ford_f64<N>(g: UnGraph<N, f64>, start: NodeId) -> ShortestPathsF64 fails { Error }
```

Computes single-source `f64` shortest paths via Bellman-Ford. Relaxations run in rounded
binary64 first; a reachable negative cycle completely absorbed by rounding (so `dist[u] + w`
never strictly decreases `dist[v]`, such as `2^60 + (-1.0)`) does not trigger the exact
cycle-resolution fallback.

<div class="ref-item" id="graph-UnGraph-bellman_ford_i64" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-bellman_ford_i64">graph.UnGraph.bellman_ford_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2153" target="_blank" rel="noopener" title="graph.UnGraph.bellman_ford_i64 on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn UnGraph.bellman_ford_i64<N>(g: UnGraph<N, i64>, start: NodeId) -> ShortestPathsI64 fails { Error }
```

<div class="ref-item" id="graph-UnGraph-bfs" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-bfs">graph.UnGraph.bfs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/traversal.blood#L553" target="_blank" rel="noopener" title="graph.UnGraph.bfs on GitHub">pkg/graph/traversal.blood ↗</a></div>

```blood sig
pub fn UnGraph.bfs<N, E>(g: UnGraph<N, E>, start: NodeId) -> Vec<NodeId> fails { Error }
```

<div class="ref-item" id="graph-UnGraph-bfs_tree" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-bfs_tree">graph.UnGraph.bfs_tree</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/traversal.blood#L557" target="_blank" rel="noopener" title="graph.UnGraph.bfs_tree on GitHub">pkg/graph/traversal.blood ↗</a></div>

```blood sig
pub fn UnGraph.bfs_tree<N, E>(g: UnGraph<N, E>, start: NodeId) -> BfsTree fails { Error }
```

<div class="ref-item" id="graph-UnGraph-bidirectional_dijkstra_cost_u64" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-bidirectional_dijkstra_cost_u64">graph.UnGraph.bidirectional_dijkstra_cost_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2100" target="_blank" rel="noopener" title="graph.UnGraph.bidirectional_dijkstra_cost_u64 on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn UnGraph.bidirectional_dijkstra_cost_u64<N>(g: UnGraph<N, u64>, start: NodeId, goal: NodeId) -> Option<u64> fails { Error }
```

Cost-only bidirectional Dijkstra on `UnGraph<N, u64>` (skips path reconstruction).

<div class="ref-item" id="graph-UnGraph-bidirectional_dijkstra_u64" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-bidirectional_dijkstra_u64">graph.UnGraph.bidirectional_dijkstra_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2090" target="_blank" rel="noopener" title="graph.UnGraph.bidirectional_dijkstra_u64 on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn UnGraph.bidirectional_dijkstra_u64<N>(g: UnGraph<N, u64>, start: NodeId, goal: NodeId) -> Option<PathU64> fails { Error }
```

<div class="ref-item" id="graph-UnGraph-clear" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-clear">graph.UnGraph.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L1088" target="_blank" rel="noopener" title="graph.UnGraph.clear on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn UnGraph.clear<N, E>(mut g: UnGraph<N, E>)
```

<div class="ref-item" id="graph-UnGraph-connected_component_count" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-connected_component_count">graph.UnGraph.connected_component_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/traversal.blood#L574" target="_blank" rel="noopener" title="graph.UnGraph.connected_component_count on GitHub">pkg/graph/traversal.blood ↗</a></div>

```blood sig
pub fn UnGraph.connected_component_count<N, E>(g: UnGraph<N, E>) -> u64
```

Number of connected components in `UnGraph` via sequential Union-Find.

<div class="ref-item" id="graph-UnGraph-connected_components" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-connected_components">graph.UnGraph.connected_components</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/traversal.blood#L583" target="_blank" rel="noopener" title="graph.UnGraph.connected_components on GitHub">pkg/graph/traversal.blood ↗</a></div>

```blood sig
pub fn UnGraph.connected_components<N, E>(g: UnGraph<N, E>) -> Components
```

Connected components of `UnGraph`.

<div class="ref-item" id="graph-UnGraph-contains_edge" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-contains_edge">graph.UnGraph.contains_edge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L1279" target="_blank" rel="noopener" title="graph.UnGraph.contains_edge on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn UnGraph.contains_edge<N, E>(g: UnGraph<N, E>, a: NodeId, b: NodeId) -> bool
```

<div class="ref-item" id="graph-UnGraph-degree" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-degree">graph.UnGraph.degree</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L1247" target="_blank" rel="noopener" title="graph.UnGraph.degree on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn UnGraph.degree<N, E>(g: UnGraph<N, E>, node: NodeId) -> u64 fails { Error }
```

<div class="ref-item" id="graph-UnGraph-dfs_postorder" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-dfs_postorder">graph.UnGraph.dfs_postorder</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/traversal.blood#L565" target="_blank" rel="noopener" title="graph.UnGraph.dfs_postorder on GitHub">pkg/graph/traversal.blood ↗</a></div>

```blood sig
pub fn UnGraph.dfs_postorder<N, E>(g: UnGraph<N, E>, start: NodeId) -> Vec<NodeId> fails { Error }
```

<div class="ref-item" id="graph-UnGraph-dfs_preorder" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-dfs_preorder">graph.UnGraph.dfs_preorder</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/traversal.blood#L561" target="_blank" rel="noopener" title="graph.UnGraph.dfs_preorder on GitHub">pkg/graph/traversal.blood ↗</a></div>

```blood sig
pub fn UnGraph.dfs_preorder<N, E>(g: UnGraph<N, E>, start: NodeId) -> Vec<NodeId> fails { Error }
```

<div class="ref-item" id="graph-UnGraph-dijkstra_distances_f64" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-dijkstra_distances_f64">graph.UnGraph.dijkstra_distances_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2126" target="_blank" rel="noopener" title="graph.UnGraph.dijkstra_distances_f64 on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn UnGraph.dijkstra_distances_f64<N>(g: UnGraph<N, f64>, start: NodeId) -> DistancesF64 fails { Error }
```

<div class="ref-item" id="graph-UnGraph-dijkstra_distances_u64" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-dijkstra_distances_u64">graph.UnGraph.dijkstra_distances_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2078" target="_blank" rel="noopener" title="graph.UnGraph.dijkstra_distances_u64 on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn UnGraph.dijkstra_distances_u64<N>(g: UnGraph<N, u64>, start: NodeId) -> DistancesU64 fails { Error }
```

<div class="ref-item" id="graph-UnGraph-dijkstra_f64" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-dijkstra_f64">graph.UnGraph.dijkstra_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2130" target="_blank" rel="noopener" title="graph.UnGraph.dijkstra_f64 on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn UnGraph.dijkstra_f64<N>(g: UnGraph<N, f64>, start: NodeId) -> ShortestPathsF64 fails { Error }
```

<div class="ref-item" id="graph-UnGraph-dijkstra_f64_to" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-dijkstra_f64_to">graph.UnGraph.dijkstra_f64_to</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2141" target="_blank" rel="noopener" title="graph.UnGraph.dijkstra_f64_to on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn UnGraph.dijkstra_f64_to<N>(g: UnGraph<N, f64>, start: NodeId, goal: NodeId) -> Option<PathF64> fails { Error }
```

Finds a shortest `f64`-weighted path from `start` to `goal` assuming non-negative finite
weights, stopping early when `start == goal` or as soon as `goal` is popped.

Only edges scanned before stopping are checked for `Error.NegativeWeight`,
`Error.NonFiniteWeight`, and `Error.DistanceOverflow`; negative or non-finite edges outside
the settled prefix are not inspected. Use `dijkstra_f64` to validate the full reachable
subgraph, or `bellman_ford_f64` when negative weights may be present.

<div class="ref-item" id="graph-UnGraph-dijkstra_u64" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-dijkstra_u64">graph.UnGraph.dijkstra_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2082" target="_blank" rel="noopener" title="graph.UnGraph.dijkstra_u64 on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn UnGraph.dijkstra_u64<N>(g: UnGraph<N, u64>, start: NodeId) -> ShortestPathsU64 fails { Error }
```

<div class="ref-item" id="graph-UnGraph-dijkstra_u64_by" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-dijkstra_u64_by">graph.UnGraph.dijkstra_u64_by</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2145" target="_blank" rel="noopener" title="graph.UnGraph.dijkstra_u64_by on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn UnGraph.dijkstra_u64_by<N, E>(g: UnGraph<N, E>, start: NodeId, weight_of: (view E) -> u64 from { weight_of }) -> ShortestPathsU64 fails { Error }
```

<div class="ref-item" id="graph-UnGraph-dijkstra_u64_to" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-dijkstra_u64_to">graph.UnGraph.dijkstra_u64_to</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood#L2086" target="_blank" rel="noopener" title="graph.UnGraph.dijkstra_u64_to on GitHub">pkg/graph/shortest.blood ↗</a></div>

```blood sig
pub fn UnGraph.dijkstra_u64_to<N>(g: UnGraph<N, u64>, start: NodeId, goal: NodeId) -> Option<PathU64> fails { Error }
```

<div class="ref-item" id="graph-UnGraph-edge_count" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-edge_count">graph.UnGraph.edge_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L1079" target="_blank" rel="noopener" title="graph.UnGraph.edge_count on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn UnGraph.edge_count<N, E>(g: UnGraph<N, E>) -> u64
```

<div class="ref-item" id="graph-UnGraph-edge_endpoints" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-edge_endpoints">graph.UnGraph.edge_endpoints</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L1237" target="_blank" rel="noopener" title="graph.UnGraph.edge_endpoints on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn UnGraph.edge_endpoints<N, E>(g: UnGraph<N, E>, edge: EdgeId) -> Option<(NodeId, NodeId)>
```

<div class="ref-item" id="graph-UnGraph-edge_weight" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-edge_weight">graph.UnGraph.edge_weight</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L1223" target="_blank" rel="noopener" title="graph.UnGraph.edge_weight on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn UnGraph.edge_weight<N, E>(g: UnGraph<N, E>, edge: EdgeId) -> Option<view E>
```

<div class="ref-item" id="graph-UnGraph-edges_of" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-edges_of">graph.UnGraph.edges_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L1297" target="_blank" rel="noopener" title="graph.UnGraph.edges_of on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn UnGraph.edges_of<N, E>(g: UnGraph<N, E>, node: NodeId) -> Vec<EdgeRef> fails { Error }
```

<div class="ref-item" id="graph-UnGraph-find_edge" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-find_edge">graph.UnGraph.find_edge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L1256" target="_blank" rel="noopener" title="graph.UnGraph.find_edge on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn UnGraph.find_edge<N, E>(g: UnGraph<N, E>, a: NodeId, b: NodeId) -> Option<EdgeId>
```

<div class="ref-item" id="graph-UnGraph-for_each_edge" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-for_each_edge">graph.UnGraph.for_each_edge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L1324" target="_blank" rel="noopener" title="graph.UnGraph.for_each_edge on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn UnGraph.for_each_edge<N, E>(g: UnGraph<N, E>, node: NodeId, f: |EdgeId, NodeId| -> () from { f }) fails { Error }
```

<div class="ref-item" id="graph-UnGraph-for_each_neighbor" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-for_each_neighbor">graph.UnGraph.for_each_neighbor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L1312" target="_blank" rel="noopener" title="graph.UnGraph.for_each_neighbor on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn UnGraph.for_each_neighbor<N, E>(g: UnGraph<N, E>, node: NodeId, f: |NodeId| -> () from { f }) fails { Error }
```

<div class="ref-item" id="graph-UnGraph-has_path" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-has_path">graph.UnGraph.has_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/traversal.blood#L569" target="_blank" rel="noopener" title="graph.UnGraph.has_path on GitHub">pkg/graph/traversal.blood ↗</a></div>

```blood sig
pub fn UnGraph.has_path<N, E>(g: UnGraph<N, E>, from: NodeId, to: NodeId) -> bool fails { Error }
```

<div class="ref-item" id="graph-UnGraph-is_cyclic" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-is_cyclic">graph.UnGraph.is_cyclic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/traversal.blood#L589" target="_blank" rel="noopener" title="graph.UnGraph.is_cyclic on GitHub">pkg/graph/traversal.blood ↗</a></div>

```blood sig
pub fn UnGraph.is_cyclic<N, E>(g: UnGraph<N, E>) -> bool
```

Whether `UnGraph` contains any cycle (including self-loops and parallel edges).

<div class="ref-item" id="graph-UnGraph-is_empty" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-is_empty">graph.UnGraph.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L1084" target="_blank" rel="noopener" title="graph.UnGraph.is_empty on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn UnGraph.is_empty<N, E>(g: UnGraph<N, E>) -> bool
```

<div class="ref-item" id="graph-UnGraph-neighbors" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-neighbors">graph.UnGraph.neighbors</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L1283" target="_blank" rel="noopener" title="graph.UnGraph.neighbors on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn UnGraph.neighbors<N, E>(g: UnGraph<N, E>, node: NodeId) -> Vec<NodeId> fails { Error }
```

<div class="ref-item" id="graph-UnGraph-new" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-new">graph.UnGraph.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L1055" target="_blank" rel="noopener" title="graph.UnGraph.new on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn UnGraph.new<N, E>() -> UnGraph<N, E>
```

<div class="ref-item" id="graph-UnGraph-node_count" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-node_count">graph.UnGraph.node_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L1074" target="_blank" rel="noopener" title="graph.UnGraph.node_count on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn UnGraph.node_count<N, E>(g: UnGraph<N, E>) -> u64
```

<div class="ref-item" id="graph-UnGraph-node_weight" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-node_weight">graph.UnGraph.node_weight</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L1213" target="_blank" rel="noopener" title="graph.UnGraph.node_weight on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn UnGraph.node_weight<N, E>(g: UnGraph<N, E>, node: NodeId) -> Option<view N>
```

<div class="ref-item" id="graph-UnGraph-remove_edge" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-remove_edge">graph.UnGraph.remove_edge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L1142" target="_blank" rel="noopener" title="graph.UnGraph.remove_edge on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn UnGraph.remove_edge<N, E>(mut g: UnGraph<N, E>, edge: EdgeId) -> E fails { Error }
```

<div class="ref-item" id="graph-UnGraph-remove_node" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-remove_node">graph.UnGraph.remove_node</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L1182" target="_blank" rel="noopener" title="graph.UnGraph.remove_node on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn UnGraph.remove_node<N, E>(mut g: UnGraph<N, E>, node: NodeId) -> N fails { Error }
```

<div class="ref-item" id="graph-UnGraph-set_edge_weight" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-set_edge_weight">graph.UnGraph.set_edge_weight</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L1227" target="_blank" rel="noopener" title="graph.UnGraph.set_edge_weight on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn UnGraph.set_edge_weight<N, E>(mut g: UnGraph<N, E>, edge: EdgeId, move weight: E) -> E fails { Error }
```

<div class="ref-item" id="graph-UnGraph-set_node_weight" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-set_node_weight">graph.UnGraph.set_node_weight</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L1217" target="_blank" rel="noopener" title="graph.UnGraph.set_node_weight on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn UnGraph.set_node_weight<N, E>(mut g: UnGraph<N, E>, node: NodeId, move weight: N) -> N fails { Error }
```

<div class="ref-item" id="graph-UnGraph-to_csr" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-to_csr">graph.UnGraph.to_csr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/csr.blood#L432" target="_blank" rel="noopener" title="graph.UnGraph.to_csr on GitHub">pkg/graph/csr.blood ↗</a></div>

```blood sig
pub fn UnGraph.to_csr<N: std.Clone, E: std.Clone>(g: UnGraph<N, E>) -> CsrUnGraph<N, E>
```

Converts a dynamic `UnGraph` into a compact `CsrUnGraph` in `O(V + E)` time.

<div class="ref-item" id="graph-UnGraph-with_capacity" data-of="graph.UnGraph"><a class="ref-name" href="#graph-UnGraph-with_capacity">graph.UnGraph.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L1064" target="_blank" rel="noopener" title="graph.UnGraph.with_capacity on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub fn UnGraph.with_capacity<N, E>(node_cap: u64, edge_cap: u64) -> UnGraph<N, E>
```

</div>


## Enums

<div class="ref-item" id="graph-Error"><a class="ref-name" href="#graph-Error">graph.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L97" target="_blank" rel="noopener" title="graph.Error on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub enum Error { InvalidNode { node: NodeId, node_count: u64 }, InvalidEdge { edge: EdgeId, edge_count: u64 }, CapacityExceeded, Cycle { node: NodeId }, NegativeWeight { edge: EdgeId }, NonFiniteWeight { edge: EdgeId }, NegativeCycle { node: NodeId }, DistanceOverflow }
```

Typed failure modes for graph construction, mutation, and algorithms.

- `InvalidNode { node: NodeId, node_count: u64 }`: Node identifier is outside `0..node_count`.
- `InvalidEdge { edge: EdgeId, edge_count: u64 }`: Edge identifier is outside `0..edge_count`.
- `CapacityExceeded`: Graph size would exceed the 32-bit index sentinel limit.
- `Cycle { node: NodeId }`: Directed graph contains a cycle; `node` belongs to a directed cycle.
- `NegativeWeight { edge: EdgeId }`: Dijkstra encountered a negative edge weight. On `CsrDiGraph` and `CsrUnGraph`, `edge` is the CSR adjacency slot index (not the original insertion ID), so on `CsrUnGraph` it can be `>= edge_count()` (up to `2 * edge_count() - 1`).
- `NonFiniteWeight { edge: EdgeId }`: Floating-point shortest-path algorithm encountered a NaN or infinite weight. On `CsrDiGraph` and `CsrUnGraph`, `edge` is the CSR adjacency slot index as in `Error.NegativeWeight`.
- `NegativeCycle { node: NodeId }`: Bellman-Ford detected a reachable negative-weight cycle involving `node`.
- `DistanceOverflow`: Accumulated shortest-path distance overflowed its numeric representation.


## Constants

<div class="ref-item" id="graph-MAX_DIRECTED_EDGES"><a class="ref-name" href="#graph-MAX_DIRECTED_EDGES">graph.MAX_DIRECTED_EDGES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L24" target="_blank" rel="noopener" title="graph.MAX_DIRECTED_EDGES on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub const MAX_DIRECTED_EDGES: u64
```

Maximum number of edges in a directed graph (`u32.MAX`).

<div class="ref-item" id="graph-MAX_NODES"><a class="ref-name" href="#graph-MAX_NODES">graph.MAX_NODES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L21" target="_blank" rel="noopener" title="graph.MAX_NODES on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub const MAX_NODES: u64
```

Maximum number of nodes in any graph (`u32.MAX`, leaving `NONE_IDX` as sentinel).

<div class="ref-item" id="graph-MAX_UNDIRECTED_EDGES"><a class="ref-name" href="#graph-MAX_UNDIRECTED_EDGES">graph.MAX_UNDIRECTED_EDGES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood#L28" target="_blank" rel="noopener" title="graph.MAX_UNDIRECTED_EDGES on GitHub">pkg/graph/graph.blood ↗</a></div>

```blood sig
pub const MAX_UNDIRECTED_EDGES: u64
```

Maximum number of edges in an undirected graph (`(u32.MAX - 1) / 2`, because each edge stores
two half-edges).


## Trait implementations

<p class="ref-impls"><code id="graph-Eq_for_EdgeId">Eq for graph.EdgeId</code> <code id="graph-Eq_for_EdgeRef">Eq for graph.EdgeRef</code> <code id="graph-Eq_for_Error">Eq for graph.Error</code> <code id="graph-Eq_for_Link">Eq for graph.Link</code> <code id="graph-Eq_for_NodeHead">Eq for graph.NodeHead</code> <code id="graph-Eq_for_NodeId">Eq for graph.NodeId</code> <code id="graph-Eq_for_PairOutcome">Eq for graph.PairOutcome</code> <code id="graph-Eq_for_PathF64">Eq for graph.PathF64</code> <code id="graph-Eq_for_PathMode">Eq for graph.PathMode</code> <code id="graph-Eq_for_PathU64">Eq for graph.PathU64</code> <code id="graph-Eq_for_TarjanState">Eq for graph.TarjanState</code> <code id="graph-Hash_for_EdgeId">Hash for graph.EdgeId</code> <code id="graph-Hash_for_EdgeRef">Hash for graph.EdgeRef</code> <code id="graph-Hash_for_NodeId">Hash for graph.NodeId</code> <code id="graph-HeapKey_for_f64">HeapKey for f64</code> <code id="graph-HeapKey_for_u64">HeapKey for u64</code> <code id="graph-Ord_for_EdgeId">Ord for graph.EdgeId</code> <code id="graph-Ord_for_EdgeRef">Ord for graph.EdgeRef</code> <code id="graph-Ord_for_NodeId">Ord for graph.NodeId</code> <code id="graph-OutAdj_for_CsrAdj">OutAdj for graph.CsrAdj</code> <code id="graph-OutAdj_for_LinkedAdj">OutAdj for graph.LinkedAdj</code> <code id="graph-PredecessorLookup_for_PredecessorTable">PredecessorLookup for graph.PredecessorTable</code> <code id="graph-PredecessorLookup_for_SparseDistMap">PredecessorLookup for graph.SparseDistMap</code> <code id="graph-PredecessorSink_for_NoPredecessors">PredecessorSink for graph.NoPredecessors</code> <code id="graph-PredecessorSink_for_PredecessorTable">PredecessorSink for graph.PredecessorTable</code> <code id="graph-Show_for_EdgeId">Show for graph.EdgeId</code> <code id="graph-Show_for_EdgeRef">Show for graph.EdgeRef</code> <code id="graph-Show_for_Error">Show for graph.Error</code> <code id="graph-Show_for_NodeId">Show for graph.NodeId</code> <code id="graph-Show_for_PathF64">Show for graph.PathF64</code> <code id="graph-Show_for_PathU64">Show for graph.PathU64</code> <code id="graph-SparseDistMap-Eq_for_Slot">Eq for graph.SparseDistMap.Slot</code> <code id="graph-WeightedAdj_for_CsrWeightedAdj">impl&lt;W> WeightedAdj&lt;W> for graph.CsrWeightedAdj&lt;W></code> <code id="graph-WeightedAdj_for_LinkedWeightedAdj">impl&lt;W> WeightedAdj&lt;W> for graph.LinkedWeightedAdj&lt;W></code></p>


## Files

| File | Items |
|---|---|
| [pkg/graph/csr.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/csr.blood) | 29 |
| [pkg/graph/graph.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/graph.blood) | 114 |
| [pkg/graph/shortest.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/shortest.blood) | 44 |
| [pkg/graph/topo_scc.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/topo_scc.blood) | 8 |
| [pkg/graph/traversal.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/graph/traversal.blood) | 30 |

# blood-compute-graph

A compute DAG planner and scratch-memory allocator for Blood 0.0.19.

This package is intentionally separate from the official `graph` package
(general graph traversal and shortest paths). `compute_graph` plans a compute
kernel's execution: you declare input, output and scratch tensors, register
ordered operations that read/write them and may declare dependencies, and the
planner

- validates tensor flow and rejects malformed graphs with `compute_graph.Error`;
- combines explicit dependencies with implicit producer-to-consumer data edges;
- detects dependency cycles (including self-cycles) and reports a concrete
  cycle path;
- produces a deterministic topological schedule;
- computes inclusive scratch lifetimes and reuses arena slots whose lifetimes do
  not overlap;
- honours per-tensor alignment, reports each scratch tensor's byte offset and
  the arena's peak byte count, and rejects plans that exceed a byte budget;
- provides `chunks(start, end, max_batch)` for bounded sequential dispatch
  scheduling with non-overlapping half-open ranges.

It is a pure Blood library with no dependencies, FFI, filesystem access or
runtime services.

## Layout

```text
workspace.blood                  Workspace { members: ["compute_graph"] }
Makefile                         check / lint / test / release-test / verify
compute_graph/
  package.blood                  Package { name: "compute_graph" }
  compute_graph.blood            Planner and chunks utility
  compute_graph_tests.blood      29 correctness and failure tests
README.md
.gitignore
```

## Build and test

Requires Blood 0.0.19. The Makefile invokes `~/.blood/bin/blood` by default;
override with `make BLOOD=/path/to/blood ...`.

```sh
make check          # blood check
make lint           # blood lint
make test           # blood test (debug)
make release-test   # blood test --release
make verify         # check + lint + debug tests + release tests
make clean          # remove .blood
```

## Quick start

```blood
namespace demo

pub fn plan_mlp() -> compute_graph.Plan fails { compute_graph.Error } {
    let g = compute_graph.Graph.new()
    let x = g.input("x", 4096, 64)?        // id 0, external
    let w = g.input("w", 16384, 64)?       // id 1, external
    let hidden = g.scratch("hidden", 4096, 64)?  // id 2, in arena
    let out = g.scratch("out", 4096, 64)?        // id 3, in arena
    let y = g.output("y", 4096, 64)?       // id 4, external

    let matmul = g.op("matmul", [], [x, w], [hidden])?  // id 0
    let relu = g.op("relu", [], [hidden], [out])?       // id 1
    let store = g.op("store", [], [out], [y])?          // id 2

    g.plan(8192)
}

pub fn summarize(plan: compute_graph.Plan) -> (Vec<u64>, Vec<str>, u64) {
    let order = plan.schedule()             // [0, 1, 2]
    let names = plan.schedule_names()       // ["matmul", "relu", "store"]
    let peak = plan.peak_bytes()            // 8192
    (order, names, peak)
}

// For the tensor ids above:
// plan.offset(2) == .Some(0), plan.offset(3) == .Some(4096),
// plan.offset(0) == .None (inputs/outputs stay outside the arena).
// plan.lifetime(2) == .Some((0, 1)), plan.lifetime(3) == .Some((1, 2)).
```

Bounded sequential dispatch:

```blood
let batches = compute_graph.chunks(0, 10, 4)?
// [Chunk { start: 0, end: 4 }, Chunk { start: 4, end: 8 }, Chunk { start: 8, end: 10 }]
```

## Public API

All fallible functions fail with:

```blood
pub struct Error { pub message: str }
```

### `chunks` and `Chunk`

```blood
pub const MAX_CHUNKS: u64 = 1_048_576

@derive(Copy, Eq)
pub struct Chunk { pub start: u64, pub end: u64 }

pub fn chunks(start: u64, end: u64, max_batch: u64) -> Vec<Chunk> fails { Error }
```

`chunks` splits the half-open index range `[start, end)` into consecutive
half-open chunks with the following contract:

- `start == 0` is allowed; any `start <= end` is accepted, including the empty
  range `start == end`, which returns an empty `Vec`.
- Every chunk has `start < end`, a length of at most `max_batch`, and the
  chunks are ordered, contiguous, and never overlap.
- Every chunk except possibly the last has length exactly `max_batch`; the last
  ends at `end`.
- Large values near `std.u64.MAX` are safe: the implementation never computes
  `start + max_batch` or `end + max_batch`, so no valid range overflows.
- It fails with `Error` when `start > end`, when `max_batch == 0` (even for an
  empty range), or when the number of required batches
  `ceil((end - start) / max_batch)` exceeds `MAX_CHUNKS` (checked before any
  allocation).

### `Graph` builder

Tensors and operations are numbered from zero in insertion order. Names must be
non-empty and unique within their kind (tensor names are unique across all
three tensor kinds; operation names are unique among operations). Invalid
additions fail without changing the graph or consuming an id.

```blood
pub fn Graph.new() -> Graph

pub fn Graph.input(mut g: Graph, name: str, bytes: u64, alignment: u64) -> u64 fails { Error }
pub fn Graph.output(mut g: Graph, name: str, bytes: u64, alignment: u64) -> u64 fails { Error }
pub fn Graph.scratch(mut g: Graph, name: str, bytes: u64, alignment: u64) -> u64 fails { Error }

pub fn Graph.op(
    mut g: Graph,
    name: str,
    deps: [u64],
    reads: [u64],
    writes: [u64],
) -> u64 fails { Error }

pub fn Graph.depend(mut g: Graph, op: u64, dep: u64) -> () fails { Error }

pub fn Graph.plan(g: Graph, budget_bytes: u64) -> Plan fails { Error }
```

- **Input** tensors are external and read-only; no operation may write them.
  Inputs may be read any number of times (including zero) and are never placed
  in the arena.
- **Output** tensors are external and must be written by exactly one operation.
  They may also be read by other operations, which creates the usual implicit
  producer-before-reader edge. They are never placed in the arena.
- **Scratch** tensors are intermediate values placed in the arena. Each must be
  written by exactly one operation and read by at least one other operation.

Tensor declarations require `bytes > 0` and `alignment` to be a power of two
(`1`, `2`, `4`, ..., `2^63`).

`Graph.op` rules:

- `deps` must name already-registered operations; duplicate dependencies are
  collapsed.
- `reads` and `writes` must name existing tensors; an operation may not list a
  tensor twice in `reads` or twice in `writes`, may not both read and write the
  same tensor, and may not write an input. Multiple writes (a multi-output
  operation) are allowed. Empty `reads`/`writes`/`deps` are allowed.
- `Graph.depend(op, dep)` adds "`op` runs after `dep`" after both operations
  exist. It accepts forward references and self-dependencies so that
  `Graph.plan` can report cycles; duplicate edges are ignored.

### `Plan` result

```blood
pub fn Plan.schedule(p: Plan) -> Vec<u64>                 // op ids, execution order
pub fn Plan.schedule_names(p: Plan) -> Vec<str>           // same order, op names
pub fn Plan.op_count(p: Plan) -> u64
pub fn Plan.tensor_count(p: Plan) -> u64
pub fn Plan.peak_bytes(p: Plan) -> u64                    // arena high-water mark
pub fn Plan.offset(p: Plan, tensor: u64) -> Option<u64>   // .Some(off) for scratch
pub fn Plan.lifetime(p: Plan, tensor: u64) -> Option<(u64, u64)> // inclusive [first, last]
```

- `schedule()` returns every operation id exactly once.
- `offset(tensor)` returns the arena byte offset for scratch tensors and
  `.None` for inputs, outputs and out-of-range ids.
- `lifetime(tensor)` returns the inclusive schedule-position range of a scratch
  tensor: `first` is the producing operation's step and `last` is the latest
  consuming operation's step. It returns `.None` for non-scratch or unknown
  tensors.
- `peak_bytes()` is the maximum `offset + bytes` over all scratch allocations,
  or `0` when there are no scratch tensors.

## Planning algorithm and guarantees

`Graph.plan(g, budget_bytes)` runs these steps in order:

1. **Tensor flow validation.** Every output must have exactly one producer.
   Every scratch tensor must have exactly one producer and at least one
   consumer. Inputs must have no producer.
2. **Dependency graph.** Explicit dependencies are combined with implicit data
   edges: the producer of every scratch/output tensor must run before every
   operation that reads that tensor. Edges are deduplicated.
3. **Cycle detection and scheduling.** Kahn's algorithm with a binary min-heap
   keyed by operation id yields the lexicographically smallest topological
   order by id: whenever several operations are ready, the lowest id runs first.
   If not all operations can be scheduled, a cycle exists. The planner walks
   backwards through unscheduled predecessors (each such node has at least one)
   to isolate a concrete cycle and fails with a message such as
   `dependency cycle detected: a -> b -> a`.
4. **Lifetimes.** With `pos[op]` the operation's step in the schedule, a scratch
   tensor produced by `p` and read by operations `c1, c2, ...` is live on the
   inclusive interval `[pos[p], max(pos[c1], pos[c2], ...)]`. Producer ordering
   guarantees `first < last`.
5. **Arena packing.** Scratch tensors are placed in order of decreasing byte
   size, then earlier lifetime start, then earlier lifetime end, then tensor id.
   Each tensor is placed at the lowest offset that is a multiple of its
   alignment and whose byte range `[offset, offset + bytes)` does not overlap
   any already-placed tensor whose lifetime overlaps its own (inclusive
   intervals). A gap between already-placed ranges is used when the tensor fits
   and is aligned there.
6. **Budget.** The resulting peak must satisfy `peak_bytes <= budget_bytes`.
   Otherwise planning fails with a message of the form
   `memory budget exceeded: plan needs N bytes but budget is M bytes`.

Guarantees for every returned plan:

- The schedule contains every operation once and respects every explicit
  dependency and every producer-before-consumer data edge.
- Every scratch offset is a multiple of that tensor's alignment.
- Any two scratch tensors whose inclusive lifetimes overlap have disjoint byte
  ranges. Because lifetimes are inclusive, two scratch tensors touched in the
  same step never alias: an operation may read its inputs while writing its
  outputs. Reuse requires one lifetime to end strictly before the other begins
  (`old.end < new.start`).
- `peak_bytes == max(offset + bytes)` over scratch tensors and is at most the
  supplied budget.
- Planning is deterministic and does not mutate the graph. A failed plan (for
  example, an over-budget attempt) leaves the graph reusable.

### Slot reuse and alignment examples

- **Ping-pong chain.** `a` is used by ops 0-1, `b` by 1-2, `c` by 2-3: `a` and
  `c` share offset 0 because `a`'s lifetime ends at 1, strictly before `c`
  starts at 2. `b` overlaps both neighbours at the shared steps and gets its own
  slot.
- **Alignment padding.** Scratch `a` (10 bytes, align 16) at step 0-1 and `b`
  (8 bytes, align 8) at step 1-2 overlap at step 1. `a` is placed at 0; `b`
  cannot reuse 0 and is padded to offset 16, so peak is 24 rather than 18.
- **Gap filling.** If `big1` occupies `0..40` and `big2` (align 64) occupies
  `64..104`, a small 16-byte tensor aligned to 8 that overlaps both is placed in
  the gap at `40..56`; peak stays 104.

The packer is a deterministic greedy allocator (largest-first, lowest aligned
fitting offset), not an exact optimisation solver. A returned plan can always be
trusted; when a tight budget fails, the error reports the peak the greedy
packing needs.

### Failure summary

| Situation | Result |
| --- | --- |
| Empty tensor/operation name, duplicate tensor/operation name | `Error` from the declaring method; graph unchanged |
| `bytes == 0`, `alignment == 0`, alignment not a power of two | `Error` from `input`/`output`/`scratch` |
| Dependency on unknown operation id | `Error` from `Graph.op` (or `Graph.depend`) |
| Read/write of unknown tensor id, duplicate read/write id | `Error` from `Graph.op` |
| Writing an input, or reading and writing the same tensor | `Error` from `Graph.op` |
| Scratch never written, scratch never read, scratch written twice | `Error` from `Graph.plan` |
| Output never written or written twice | `Error` from `Graph.plan` |
| Dependency cycle, including self-dependency and data/explicit mixed cycles | `Error` from `Graph.plan` with `dependency cycle detected: ...` |
| Arena offset arithmetic overflows `u64` | `Error` from `Graph.plan` (`... overflows u64`) |
| `peak_bytes > budget_bytes` | `Error` from `Graph.plan` (`memory budget exceeded: ...`) |
| `chunks` with `start > end`, `max_batch == 0`, or more than `MAX_CHUNKS` batches | `Error` from `chunks` |

There is no silent wraparound: byte counts, aligned offsets, chunk counts and
chunk endpoints are all computed without overflowing `u64`.

## Tests

`compute_graph/compute_graph_tests.blood` contains 29 tests, run in both debug
and release modes by `make verify`:

- **chunks:** zero-based/non-zero starts, exact multiples, short final batches,
  batches larger than the range, single-index ranges, empty ranges, inverted
  ranges, `max_batch == 0`, values near `std.u64.MAX`, the exact `MAX_CHUNKS`
  boundary, rejection just above the limit, and an exhaustive grid checking
  coverage, order, length bounds and non-overlap.
- **Scheduling and integration:** README MLP example (exact 8192-byte arena and
  budget rejection at 8191), empty graph, linear chain, implicit data edge
  overcoming insertion order, forward `depend` references, duplicate edges,
  min-id tie-breaking, determinism across repeated plans, out-of-order
  declarations.
- **Memory:** lifetime-based slot reuse in a ping-pong chain, inclusive
  overlap preventing reuse, alignment padding, gap filling, diamond packing,
  byte-exact budget acceptance, budget rejection (budget zero, one byte short,
  huge budgets), `u64::MAX`-sized scratch, overflow detection, and reuse of the
  graph after a failed plan.
- **Failure cases:** every tensor validation error, every operation validation
  error, `depend` range errors, all tensor-flow errors (unwritten/unread/duplicate
  producers, missing output producer), explicit two-op cycles, self-cycles,
  mixed data/explicit cycles, three-op cycles, and a cycle hidden behind a
  non-cyclic tail.

## Reusing in another workspace

Copy or vendor the `compute_graph/` directory into the consuming workspace,
list it as a member, and declare the dependency:

```blood
// workspace.blood
Workspace {
    members: ["app", "compute_graph"]
}
```

```blood
// app/package.blood
Package {
    name: "app"
    deps: [Dep { name: "compute_graph" }]
}
```

Then call the API as `compute_graph.Graph.new()`, `g.plan(budget)`,
`compute_graph.chunks(...)`, and so on.

## Scope and limitations

- Inputs and outputs are caller-owned external buffers; only scratch tensors
  consume arena bytes.
- Zero-byte tensors are rejected; use an absent tensor instead.
- One tensor has at most one producing operation (SSA-style scratch), so an
  in-place update is expressed by writing a new scratch tensor that may alias
  the old slot only when their lifetimes are strictly disjoint.
- The arena starts at offset 0; alignments are relative to the arena base, so
  the caller should back the arena with storage aligned to the maximum tensor
  alignment when the underlying device requires it.
- `Plan` returns offsets and sizes by tensor id; tensor byte sizes and
  alignments are the values supplied when the graph was built.

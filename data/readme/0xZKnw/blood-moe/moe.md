# blood-moe

Dependency-free mixture-of-experts routing and dispatch primitives for Blood
0.0.19. The package provides deterministic top-k routing with stable softmax
weights, expert-major CSR grouping, token gather/scatter, weighted aggregation,
and an optional shared-expert term. All tensors are flat `f32` storage, combine
arithmetic is accumulated in `f64`, and invalid shapes or values return checked
`moe.Error` failures instead of panicking or emitting non-finite results.

There are no third-party dependencies, FFI bindings, GPU calls, model code, or
application-specific assumptions.

## Layout

```text
workspace.blood
moe/
  package.blood     package "moe", source root "."
  moe.blood         reusable routing, grouping, gather/scatter and aggregation
  moe_tests.blood   hand-computed, reference, error and limit tests
Makefile
README.md
.gitignore
```

## Build and test

Requires Blood 0.0.19. The Makefile uses `BLOOD` when set; otherwise it prefers
`blood` on `PATH` and falls back to `~/.blood/bin/blood`:

```sh
make test           # blood test
make test-release   # blood test --release
make check          # type and ownership check
make lint           # soundness/style lint
make verify         # check + lint + debug/release tests
make clean
```

Equivalent raw commands from this directory:

```sh
blood check          # or: ~/.blood/bin/blood check
blood lint
blood test
blood test --release
```

### Reusing in another workspace

Blood 0.0.19 workspace members must be real directories inside the consuming
checkout. Copy or vendor `moe/` into that workspace, list it as a member, and
declare the dependency (or point to the package directory with
`Dep { name: "moe", source: .Path { path: "..." } }`):

```blood
// workspace.blood
Workspace {
    members: ["app", "moe"]
}
```

```blood
// app/package.blood
Package {
    name: "app"
    deps: [Dep { name: "moe" }]
}
```

Then call the API from package `app` as `moe.top_k_route(...)`,
`moe.group_indices(...)`, and so on.

## API

```blood
pub const MAX_ELEMENTS: u64 = 16_777_216

pub struct Error { pub message: str }

pub struct Routing {
    pub indices: Vec<u64>,   // [tokens * top_k], token-major [token][slot]
    pub weights: Vec<f32>,   // [tokens * top_k], token-major [token][slot]
}

pub struct Grouping {
    pub tokens: u64,
    pub experts: u64,
    pub top_k: u64,
    pub offsets: Vec<u64>,         // [experts + 1], CSR prefix sums
    pub token_indices: Vec<u64>,   // [tokens * top_k], expert-major order
    pub slot_indices: Vec<u64>,    // [tokens * top_k], expert-major order
}

pub fn top_k_route(
    logits: [f32], tokens: u64, experts: u64, top_k: u64,
) -> Routing fails { Error }

pub fn group_indices(
    indices: [u64], tokens: u64, experts: u64, top_k: u64,
) -> Grouping fails { Error }

pub fn gather_grouped(
    x: [f32], grouping: Grouping, dim: u64,
) -> Vec<f32> fails { Error }

pub fn scatter_weighted(
    grouped_outputs: [f32], grouping: Grouping, weights: [f32], dim: u64,
) -> Vec<f32> fails { Error }

pub fn aggregate(
    grouped_outputs: [f32], grouping: Grouping, weights: [f32], dim: u64,
    shared: [f32], shared_weight: f32,
) -> Vec<f32> fails { Error }
```

### End-to-end flow

```blood
// logits: [tokens][experts], x: [tokens][dim]
let route = moe.top_k_route(logits, tokens, experts, top_k)?
let grouping = moe.group_indices(route.indices, tokens, experts, top_k)?
let grouped_x = moe.gather_grouped(x, grouping, dim)?

// Run expert e on grouped_x rows grouping.offsets[e] .. grouping.offsets[e + 1]
// to produce grouped_outputs with shape [tokens * top_k][dim].
let y = moe.aggregate(
    grouped_outputs, grouping, route.weights, dim, shared_outputs, shared_weight,
)?
```

`grouped_x` and `grouped_outputs` share the same expert-major row order, so any
per-expert row transform can run directly on contiguous CSR slices.

### `top_k_route(logits, tokens, experts, top_k)`

`logits` is flat token-major `[tokens][experts]` and must contain only finite
`f32` values. `tokens > 0`, `experts > 0`, and `1 <= top_k <= experts` are
required, and the logits length must be exactly `tokens * experts`.

For each token, the `top_k` largest logits are selected. Selection is stable:
equal logits prefer the smaller expert index, and selected slots are emitted in
descending logit order. The selected logits alone are softmaxed in `f64` after
subtracting the maximum selected logit, then normalized across the selected
experts only. Returned weights are finite `f32` values that sum to one per token
(up to `f32` rounding). Result arrays are token-major `[token][slot]`.

### `group_indices(indices, tokens, experts, top_k)`

Converts token-major assignments `[tokens][top_k]` into expert-major CSR order.
Every index must be less than `experts`; `top_k` must be positive and at most
`experts`. `offsets` has length `experts + 1`, starts at zero, is non-decreasing,
and ends at `tokens * top_k`. Expert `e` owns positions
`offsets[e] .. offsets[e + 1]`. Within an expert, assignments remain in
ascending `(token, slot)` order (stable grouping). Experts with no assignments
have empty, equal adjacent offsets.

### `gather_grouped(x, grouping, dim)`

`x` is `[tokens][dim]` and finite. The result is `[tokens * top_k][dim]` in
expert-major grouped order: position `p` is row `grouping.token_indices[p]` of
`x`. An expert handling CSR slice `offsets[e] .. offsets[e + 1]` therefore reads
contiguous rows `grouped[offsets[e] * dim .. offsets[e + 1] * dim]`.

The grouping is revalidated before use: dimensions must be positive, the
assignment count must match, offsets must be well formed, token/slot indices
must be in range, and each `(token, slot)` pair must appear exactly once.

### `scatter_weighted(grouped_outputs, grouping, weights, dim)`

`grouped_outputs` is `[tokens * top_k][dim]` in the same grouped order produced
by `gather_grouped` (or any expert-major order described by `grouping`).
`weights` is token-major `[tokens][top_k]`, matching `Routing.weights`. Each
token output row is the weighted sum of that token's assigned rows:

```text
out[t][d] = sum over slot k of weights[t][k] * grouped_outputs[pos(t, k)][d]
```

Accumulation is in `f64`, and the result is narrowed to finite `f32`. Weights
must be finite and non-negative; they are not normalized or renormalized here.
The grouping is revalidated as in `gather_grouped`.

### `aggregate(..., shared, shared_weight)`

Performs `scatter_weighted` and optionally adds a shared expert. `shared` is
either empty (disabled) or finite `[tokens][dim]`. In the non-empty case:

```text
out[t][d] += shared_weight * shared[t][d]
```

`shared_weight` must be finite and non-negative even when `shared` is empty.
The combined value is computed in `f64` and narrowed to finite `f32`.

## Validation and numeric policy

- Every tensor and output shape is checked with overflow-safe `u64` products
  before indexing or allocation. Any single input or output tensor is limited to
  `MAX_ELEMENTS = 16_777_216` `f32` elements (64 MiB). Counts that would exceed
  the limit or overflow `u64` return `Error`, never wrap or panic.
- Zero dimensions, empty required tensors, mismatched lengths, invalid `top_k`,
  out-of-range experts/tokens/slots, duplicate grouping assignments, malformed
  offsets, negative weights, and negative shared weights return `Error`.
- Non-finite `logits`, `x`, `grouped_outputs`, `weights`, `shared` values, and
  non-finite scalars return `Error`. Inputs are validated before any output is
  produced.
- Top-k tie-breaking is deterministic (lower expert index wins). Softmax
  subtracts the maximum selected logit in `f64`, so equal or very large finite
  logits do not overflow or produce `NaN`.
- Gather output is narrowed from input values without arithmetic. Scatter and
  aggregate accumulate in `f64`; if a final value overflows `f32` to infinity,
  the call returns `Error` instead of emitting a non-finite result.
- Error messages are descriptive diagnostics. Match on the `moe.Error` type, not
  on exact message text.

## Tests

`moe/moe_tests.blood` contains 13 tests covering:

- Hand-computed top-k routing with tied logits, tie-breaking order and softmax
  weights.
- Stable softmax on tied, huge-magnitude (`±3e38`) and widely separated logits.
- An independent rank-counting routing reference across several
  `(tokens, experts, top_k)` shapes, including `top_k == experts`.
- Hand-computed CSR grouping, stable within-expert ordering, and empty experts.
- Gather reordering into expert-major order.
- Hand-computed weighted scatter and optional shared-expert aggregation.
- An independent end-to-end reference pipeline (route, group, gather, simulated
  expert transform, weighted aggregate, optional shared expert) across multiple
  shapes.
- Invalid dimensions, shape-product limits and overflow, out-of-range indices,
  malformed groupings (offsets, lengths, ranges, duplicates), negative or
  non-finite weights, non-finite inputs, and output overflow.

## Limitations

- CPU reference implementation only: scalar loops, no SIMD, BLAS, threading, or
  GPU acceleration.
- Routing is per token with no batch dimensions beyond the flat token count, no
  capacity factor, token dropping, load-balancing loss, noise, or auxiliary
  biases. Grouping allows uneven and empty expert loads.
- Experts are not executed by this package; callers apply their own matmuls or
  transforms to the contiguous grouped rows.
- Top-k selection is `O(tokens * top_k * experts)` and uses a per-token boolean
  mask of length `experts`. Routing logits are limited to `MAX_ELEMENTS` total.
- No backward pass, autodiff, quantization, sparse storage, or communication.
- Grouping metadata is public so callers can inspect or construct it, but every
  consuming primitive revalidates it; malformed metadata is rejected rather than
  trusted.

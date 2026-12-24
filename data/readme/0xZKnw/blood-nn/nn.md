# blood-nn

Dependency-free CPU neural-network primitives for Blood 0.0.19. The package uses
flat `Vec<f32>` / `[f32]` tensors, performs range-sensitive arithmetic in `f64`,
and returns checked `nn.Error` failures instead of panics, `NaN`, or infinities.

The workspace contains one library member, `nn/`, with package name `nn` and
namespace `nn`. There are no third-party dependencies, FFI bindings, GPU calls,
or model downloads.

## Layout

```text
workspace.blood
nn/
  package.blood     package "nn", source root "."
  nn.blood          reusable primitives
  nn_tests.blood    numeric, reference, shape, error, and decode tests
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
blood test          # or: ~/.blood/bin/blood test
blood check
blood lint
```

### Reusing in another workspace

Blood 0.0.19 workspace members must be real directories inside the consuming
checkout. Copy or vendor `nn/` into that workspace, list it as a member, and
declare the dependency (or point to the package directory with
`Dep { name: "nn", source: .Path { path: "..." } }`):

```blood
// workspace.blood
Workspace {
    members: ["app", "nn"]
}
```

```blood
// app/package.blood
Package {
    name: "app"
    deps: [Dep { name: "nn" }]
}
```

Then call the API from package `app` as `nn.rms_norm(...)`,
`nn.KvCache.new(...)`, and so on.

## API

```blood
pub const MAX_ELEMENTS: u64 = 16_777_216

pub struct Error { pub message: str }

pub fn rms_norm(x: [f32], weight: [f32], eps: f32) -> Vec<f32> fails { Error }
pub fn rope(x: [f32], heads: u64, pos: u64, theta: f32) -> Vec<f32> fails { Error }
pub fn swiglu(gate: [f32], up: [f32]) -> Vec<f32> fails { Error }

pub fn attention(
    q: [f32], k: [f32], v: [f32],
    seq_len: u64, query_heads: u64, kv_heads: u64, head_dim: u64,
) -> Vec<f32> fails { Error }

pub fn prefill(
    q: [f32], k: [f32], v: [f32],
    seq_len: u64, query_heads: u64, kv_heads: u64, head_dim: u64,
) -> Vec<f32> fails { Error }

pub struct KvCache { /* private bounded K/V storage */ }

pub fn KvCache.new(max_seq: u64, kv_heads: u64, head_dim: u64) -> KvCache fails { Error }
pub fn KvCache.step(mut c: KvCache, q: [f32], k: [f32], v: [f32]) -> Vec<f32> fails { Error }
pub fn KvCache.len(c: KvCache) -> u64
pub fn KvCache.max_seq(c: KvCache) -> u64
pub fn KvCache.kv_heads(c: KvCache) -> u64
pub fn KvCache.head_dim(c: KvCache) -> u64
pub fn KvCache.reset(mut c: KvCache)
```

Blood 0.0.19 has no `self` keyword: a method names its receiver like any other
parameter. The cache step is therefore declared with `mut c: KvCache` and called
with the required method syntax `cache.step(q, k, v)?`. All methods are called by
dot syntax; there are no classes or heap objects beyond `Vec<f32>` storage.

### Tensors and layouts

- One-dimensional vectors are flat, contiguous `f32` values.
- Query tensors are token-major: `[seq_len][query_heads][head_dim]`, indexed as
  `(token * query_heads + head) * head_dim + dim`.
- Key and value tensors are token-major:
  `[seq_len][kv_heads][head_dim]`, indexed as
  `(token * kv_heads + head) * head_dim + dim`.
- A single decode query is `[query_heads][head_dim]`; single decode K/V vectors
  are `[kv_heads][head_dim]`.
- Outputs preserve the matching query layout and length.

### `rms_norm(x, weight, eps)`

Returns one vector `y[i] = x[i] * weight[i] / sqrt(mean(x^2) + eps)`. `x` and
`weight` must be non-empty, have equal length, and contain only finite `f32`
values. `eps` must be finite and non-negative. With `eps == 0`, an all-zero `x`
has zero RMS and is rejected as undefined; a non-zero `x` works with `eps == 0`.
The sum of squares and normalization are computed in `f64`, so large and tiny
`f32` magnitudes do not overflow or underflow intermediate squares.

### `rope(x, heads, pos, theta)`

Interleaved rotary position embedding for one token. `x` has shape
`[heads][head_dim]`; `heads > 0`, `head_dim >= 2` and even, and `x.len()` must be
exactly `heads * head_dim`. Each adjacent pair `(x[2k], x[2k+1])` within a head is
rotated by angle `pos * theta^(-2k/head_dim)`, with `theta` finite and positive
(for example `10000.0`). All heads use the same rotation. `pos == 0` is the
identity. Angles, sine, and cosine are evaluated in `f64`; output values are
narrowed back to finite `f32`.

### `swiglu(gate, up)`

Returns `silu(gate[i]) * up[i]` with `silu(g) = g / (1 + exp(-g))`. Both slices
must be non-empty, equal length, and finite. The sigmoid uses the stable
non-negative/negative split so large-magnitude gate values stay finite; the
product is formed in `f64`.

### `attention(q, k, v, seq_len, query_heads, kv_heads, head_dim)`

Causal grouped-query scaled dot-product attention for one sequence (batch size
one). All four dimensions must be positive; `query_heads` must be a positive
multiple of `kv_heads`. Let `group_size = query_heads / kv_heads`. Query head
`h` uses KV head `kh = h / group_size`, so query heads
`0..group_size-1` share KV head `0`, the next contiguous block shares KV head
`1`, and so on.

For query position `t`, only key/value positions `0..=t` are visible (absolute
causal mask including the diagonal). Each logit is
`dot(q[t,h], k[s,kh]) / sqrt(head_dim)`, softmax is computed with a max-logit
subtraction, and the output is the corresponding weighted sum of
`v[s,kh]`. Shapes must match the exact products
`seq_len * query_heads * head_dim` for `q` and `seq_len * kv_heads * head_dim`
for both `k` and `v`. Returns a vector in the same layout and length as `q`.

### `prefill(...)`

Reference full-sequence causal attention with the same arguments, layout, and
result as `attention`. It is intended as the prefill reference against which
incremental `KvCache.step` output is checked; it shares the attention
implementation.

### `KvCache`

`KvCache.new(max_seq, kv_heads, head_dim)` validates positive dimensions and
allocates bounded K and V storage for `max_seq * kv_heads * head_dim` elements
per plane. `KvCache.step(mut c, q, k, v)`:

1. Infers `query_heads = q.len() / head_dim`; `q.len()` must be divisible by
   `head_dim`, and the inferred count must be a positive multiple of `kv_heads`.
2. Requires `k.len() == v.len() == kv_heads * head_dim`.
3. Requires available capacity (`len < max_seq`) and finite inputs.
4. Attends `q` to all previously stored tokens plus the current token, using
   contiguous GQA grouping and causal self-attention. The new token is the last
   position.
5. Appends the current `k` and `v` and advances the logical length by one.
6. Returns the query token output `[query_heads][head_dim]`.

Any validation or arithmetic failure happens before commitment, so a failed
step leaves the cache length and contents unchanged. `KvCache.len` reports the
number of stored tokens; `KvCache.max_seq`, `kv_heads`, and `head_dim` report
configuration; `KvCache.reset` clears the sequence logically while keeping its
allocation. Query heads may be chosen per step as long as each step's inferred
count is a multiple of the cache's fixed `kv_heads`.

## Validation and numeric policy

- Shape products are checked before indexing or allocation. Every tensor and
  each KV-cache plane is limited to `MAX_ELEMENTS = 16_777_216` `f32` elements
  (64 MiB per plane; a full cache holds two planes, up to 128 MiB). Products that
  would exceed the limit or overflow `u64` return `Error`, never wrap or panic.
- Zero dimensions, empty vectors, mismatched lengths, non-finite inputs, and
  invalid parameters (`eps < 0`, `theta <= 0`, non-finite scalars) return
  `Error`.
- Dot products, sum of squares, sigmoid exponentials, softmax, and weighted
  sums use `f64`. Softmax subtracts the row maximum. Results are narrowed to
  `f32` only after finite checks; overflow to `Inf` or `NaN` returns `Error`
  instead of emitting non-finite output.
- Error messages are descriptive diagnostics. Match on the `nn.Error` type,
  not on exact message text.

## Tests

`nn/nn_tests.blood` contains 18 tests covering:

- Hand-computed RMSNorm, interleaved RoPE, SwiGLU, and causal attention values.
- f64 stability for wide-range RMSNorm inputs, saturating SwiGLU gates, and
  attention logits that would overflow `f32`.
- Independent test-side references for multi-head RoPE and grouped-query
  attention.
- Contiguous KV grouping, query-head count inferred from `q.len()`, causal
  self-attention, capacity exhaustion, reset, and unchanged state after failed
  steps.
- `prefill`/`attention` agreement with token-by-token `KvCache.step` decode
  across several GQA shapes.
- Shape, parameter, non-finite input, limit, overflow, and cache-allocation
  errors.

## Limitations

- CPU reference implementation only: scalar loops, no SIMD, BLAS, threading, or
  GPU acceleration.
- Single sequence only (no batch dimension), no attention dropout, no custom
  bias/ALiBi masks, no sliding-window attention, and no backward pass/training.
- `attention` is quadratic in sequence length (`O(seq_len^2 * query_heads *
  head_dim)`) and allocates `O(seq_len)` scratch. `KvCache.step` is
  `O(cached_len * query_heads * head_dim)` per token.
- RoPE handles one token per call; callers rotate each prefill token separately.
  Extreme `pos` values are limited by `f64` trigonometric argument reduction, not
  arbitrary-precision angle reduction.
- Tensors are capped at `MAX_ELEMENTS`; there is no sparse, quantized, or
  non-`f32` storage. All inputs and outputs must be finite.
- `KvCache` stores all steps for a single sequence and has no eviction, paging,
  or prefix sharing.

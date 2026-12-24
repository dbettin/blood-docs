# blood-kv-cache

Model-agnostic, reusable paged KV-cache storage for Blood 0.0.19. The package is
pure Blood with no dependencies, no FFI, no GPU calls, and no model-specific
constants: callers choose layers, capacity, width, page size, and element size.

It provides:

- a real **paged FP32 CPU cache** (`PagedKv`) with bounded memory, page tables,
  on-demand physical pages, recycling, multiple views, prefix sharing through
  copy-on-write forks, truncation, and binary snapshot/restore;
- an optional **int8-quantized paged cache** (`Q8Kv`) with per-token, per-layer
  symmetric scales and the same bounded, lazy, recycling page model;
- two small **adapter helpers**: `reusable_prefix` for strict token-prefix reuse
  and `storage_bytes` for checked K + V byte accounting.

Every fallible operation returns `Error { pub message: str }`; shape, range,
budget, finiteness, and allocation checks happen before mutation, so failed
calls leave the cache unchanged.

## Layout

```text
workspace.blood                    Workspace { members: ["kv_cache"] }
kv_cache/
  package.blood                    Package { name: "kv_cache", src: "." }
  kv_cache.blood                   library (namespace kv_cache)
  kv_cache_tests.blood             30 tests (namespace kv_cache.tests)
Makefile                           test / test-release / check / lint / verify / clean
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
make verify         # check + lint + debug and release tests
make clean
```

Equivalent raw commands from this directory:

```sh
~/.blood/bin/blood test
~/.blood/bin/blood test --release
~/.blood/bin/blood check
~/.blood/bin/blood lint
```

The tests execute on Blood's native engine (the test bodies use heap
collections, which the VM engine refuses for host-effect tests).

### Reusing in another workspace

Blood 0.0.19 workspace members must be real directories inside the consuming
checkout. Copy or vendor `kv_cache/` into that workspace, list it as a member,
and declare the dependency:

```blood
// workspace.blood
Workspace {
    members: ["app", "kv_cache"]
}
```

```blood
// app/package.blood
Package {
    name: "app"
    deps: [Dep { name: "kv_cache" }]
}
```

Call the API from package `app` as `kv_cache.reusable_prefix(...)`,
`kv_cache.storage_bytes(...)`, `kv_cache.PagedKv.new(...)`, and so on. Blood
0.0.19 has no `self` keyword: methods name their receiver as a parameter and are
called with dot syntax (`cache.append(view, k, v)?`).

## Adapter helpers

These two free functions are the small, stable surface for a GPU or scheduler
adapter that only needs cache policy.

### `reusable_prefix(cached: [u32], incoming: [u32]) -> u64`

Returns **exactly `cached.len()`** when all of the following hold:

1. `cached` is non-empty;
2. `incoming` starts with every element of `cached`
   (`incoming[0..cached.len()] == cached`);
3. `incoming.len() > cached.len()`.

In every other case it returns `0`: empty `cached`, any mismatch in the cached
span, `incoming` shorter than or equal in length to `cached`, or `incoming`
equal to `cached`.

The strict inequality is intentional. The last cached token's state must be
evaluated against an uncached token, so a hybrid state (for example recurrent
layers plus attention) never has to be rewound to an earlier position. Reuse is
all-or-nothing: a partial common prefix shorter than `cached` is never returned.
The function is total, allocates nothing, and assumes no model or tokenizer
layout.

### `storage_bytes(layers, capacity, width, element_bytes) -> u64 fails { Error }`

Returns the byte size of both planes, `2 * layers * capacity * width *
element_bytes`, using checked `u64` arithmetic:

- K bytes and V bytes are each computed with a checked multiplication and then
  added with a checked addition, so either plane or the sum may fail with
  `Error` on overflow;
- zero in any argument yields `0` (no overflow is reported when a zero factor
  makes the mathematical product zero);
- `element_bytes` is caller supplied (`4` for `f32`, `2` for `bf16`/`f16`, `1`
  for an 8-bit format, etc.); no element size is assumed.

This is a flat, unpaged figure. `PagedKv` rounds capacity up to whole pages and
reserves what its vectors actually allocate; use `reserved_bytes()` for that.

## Paged FP32 cache: `PagedKv`

### Construction and configuration

```blood
pub fn PagedKv.new(layers, capacity, width, page_size) -> PagedKv fails { Error }
pub fn PagedKv.with_budget(layers, capacity, width, page_size, max_plane_elements)
    -> PagedKv fails { Error }
```

- `layers > 0`: how many layers each token stores.
- `capacity > 0`: maximum tokens any single view may hold.
- `width > 0`: `f32` values per layer per token (for example, whatever product
  of KV heads and head dimension the caller uses; the package never interprets
  it).
- `page_size > 0`: tokens per physical page.

Derived values: `max_pages = ceil(capacity / page_size)` and
`plane_elems = max_pages * layers * page_size * width` (one K or V plane,
including unused slots in the last page).

`with_budget` fails unless all dimensions are positive, `max_plane_elements` is
positive and at most `MAX_PLANE_ELEMENTS`, `max_pages <= MAX_PAGES`,
`plane_elems <= max_plane_elements`, and the actual reserved capacities of the K
and V vectors are each at most `max_plane_elements`. `new(...)` uses
`MAX_PLANE_ELEMENTS`.

Blood's `Vec.with_capacity` may reserve more capacity than requested (for
example, on Blood 0.0.19 requesting 72 `f32` slots reserves 96). The budget is
therefore checked against the **actual** reserved capacity, not only the
logical plane size. `reserved_bytes()` reports the true reservation and is at
most `2 * max_plane_elements * 4` bytes. Vector lengths start at zero and grow
only when fresh physical pages are touched, so an empty cache reserves without
committing its pages.

A new pool has one live, empty view with id `0`. Views are independent sequence
branches inside one pool; each has the pool's per-view `capacity` and its own
page table.

### Accessors

| Function | Meaning |
|---|---|
| `PagedKv.layers(c)`, `.capacity(c)`, `.width(c)`, `.page_size(c)` | configuration |
| `PagedKv.max_pages(c)` | `ceil(capacity / page_size)` |
| `PagedKv.plane_capacity(c)` | `max_pages * layers * page_size * width` floats per plane |
| `PagedKv.reserved_bytes(c)` | `(keys.cap() + values.cap()) * 4`, fixed at construction |
| `PagedKv.resident_bytes(c)` | `(keys.len() + values.len()) * 4`; grows only with fresh pages, never above reserved |
| `PagedKv.live_pages(c)` / `.peak_pages(c)` | referenced physical pages now / high-water mark |
| `PagedKv.logical_pages(c)` | sum of page-table entries over live views |
| `PagedKv.views(c)` | live views |
| `PagedKv.len(c, view)` / `.is_empty(c, view)` | view length; fail for missing/released views |

### Data layout

Each token's K and V are flat `[layers][width]` vectors (`layers * width`
floats each). Inside a physical page, the layout is:

```text
keys[phys * page_elems + layer * layer_elems + slot * width + elem]
```

where `page_elems = layers * page_size * width`, `layer_elems = page_size *
width`, and `slot` is the token's offset inside its logical page. Values are
written and read element by element; there is no padding, no alignment
assumption, and no stride beyond the formula above.

### Appending and reading

```blood
pub fn PagedKv.append(mut c, view, k: [f32], v: [f32]) -> u64 fails { Error }
pub fn PagedKv.k(c, view, token) -> Vec<f32> fails { Error }
pub fn PagedKv.v(c, view, token) -> Vec<f32> fails { Error }
pub fn PagedKv.token(c, view, token) -> TokenKv fails { Error }
pub fn PagedKv.range(c, view, start, count) -> TokenKv fails { Error }
```

`TokenKv { pub k: Vec<f32>, pub v: Vec<f32> }` owns both vectors.

- `append` places the token at position `len(view)` and returns the new length
  (`len + 1`). `k` and `v` must each have exactly `layers * width` finite
  values, the view must be live, and `len < capacity`.
- If `pos / page_size` equals the current page-table length, a new logical page
  is added and a physical page is taken from the free pool (recycled first,
  otherwise fresh with zeroed slots). Otherwise the token goes into its existing
  page; if that page is shared (`refs > 1`), the whole page is copied to a free
  physical page first (copy-on-write, see below).
- All validation, logical-page budget, and free-page availability are checked
  before any mutation. Missing free pages, a full view, wrong shapes, non-finite
  values (`NaN`, `±Inf`), or a missing/released view return `Error` and leave
  the pool, views, and data untouched.
- `k` / `v` / `token` copy the stored vectors for `token < len`; out-of-range
  tokens and invalid views fail.
- `range(c, view, start, count)` copies `count` consecutive tokens into owned
  `[count][layers][width]` K and V vectors, so token `i`, layer `l`, element `w`
  is at `(i * layers + l) * width + w`. `start + count <= len` is required
  (`count == 0` returns empty vectors); bad ranges fail before copying.

### Truncation and page recycling

```blood
pub fn PagedKv.truncate(mut c, view, len) -> () fails { Error }
```

Keeps the first `len` tokens. `len` must be at most the view's current length
(equal is a no-op; larger fails without mutation). Logical pages wholly beyond
`len` are detached and unreferenced: a page is pushed to the free list only when
its last reference disappears, so other views sharing those pages are
unaffected. A trailing partial page keeps its storage and references; later
appends overwrite slots past `len`, using copy-on-write if the page is still
shared. Freed physical pages are reused LIFO by later appends or copy-on-write,
so residency (`resident_bytes`) tracks only fresh pages ever touched and stays
at or below the fixed `reserved_bytes`.

### Prefix sharing: `fork`, copy-on-write, and `release`

```blood
pub fn PagedKv.fork(mut c, view, prefix_len) -> u64 fails { Error }
pub fn PagedKv.release(mut c, view) -> () fails { Error }
```

`fork` creates a new view that shares the first `prefix_len` tokens of `view`:

- `prefix_len` may be `0` (an independent empty branch) or any value up to the
  source view's current length, including a position inside a page.
- The child copies only the page-table entries needed for `ceil(prefix_len /
  page_size)` logical pages and increments the reference count of each shared
  physical page. No K/V data is copied; `resident_bytes()` and `live_pages()`
  do not change.
- The returned value is the new view id (a freed slot from `release` is reused
  before growing the view table). `fork` fails atomically for an invalid view,
  `prefix_len > len`, no reusable/free view slot under `MAX_VIEWS`, or when
  `logical_pages + needed > MAX_LOGICAL_PAGES`.

Every physical page has a reference count. When a view appends into a page whose
count is greater than one, the pool copies the entire page (K and V, all layers
and slots) into a free physical page, decrements the old page's count, and
points the appending view at the copy before writing. Other views keep the
original page, so branches never observe each other's writes. Copy-on-write
requires one free physical page; if the pool has none, the append fails and
nothing changes. If the pool had exactly one free page, the copy consumes it,
so the pool is full for any later new logical page until a page is released.

`release` drops all references held by a view, marks it released, clears its
length, and recycles pages whose count reaches zero. The id becomes invalid for
every operation and is reused by a later `fork`; releasing it again fails.
Releasing every view leaves a live pool with zero views, zero live pages, and
zero logical pages (its storage reservation and residency remain until the
value is dropped).

A page is only freed when its count reaches zero. Because references live in the
same pool as the pages, counts are always exact; `refs` is bounded by
`MAX_VIEWS = 1024`.

### Snapshots

```blood
pub fn PagedKv.snapshot(c, view) -> Vec<u8> fails { Error }
pub fn PagedKv.restore(data: [u8]) -> PagedKv fails { Error }
pub fn PagedKv.restore_with_budget(data: [u8], max_plane_elements)
    -> PagedKv fails { Error }
```

`snapshot` serializes only the selected view's logical tokens (in token order),
not other views, page tables, freed pages, or unused page slots. Format, all
little-endian:

| Offset | Size | Field |
|---|---|---|
| 0 | 8 | magic `SNAPSHOT_MAGIC` = ASCII `BKVCACHE` (`0x4548434143564B42` as a LE `u64`) |
| 8 | 8 | `layers` |
| 16 | 8 | `capacity` (pool per-view capacity) |
| 24 | 8 | `width` |
| 32 | 8 | `page_size` |
| 40 | 8 | token length `len` |
| 48 | `len * layers * width * 4` | K values, token-major `[len][layers][width]`, each an IEEE-754 `u32` bit pattern LE |
| `48 + K bytes` | same size | V values, same layout |

Total size is `48 + 2 * len * layers * width * 4` bytes. Floats go through
`to_bits` / `from_bits`, preserving finite values bit-for-bit, including signed
zeros, subnormals, and maximum finite magnitudes.

`restore` uses `MAX_PLANE_ELEMENTS`; `restore_with_budget` accepts an explicit
per-plane element bound with the same meaning as `with_budget`. Restore
rebuilds a new independent pool with the snapshot's configuration, one live
view (id `0`) holding the tokens, and no other views. It rejects, without
returning a partial pool:

- input shorter than 48 bytes, a wrong magic value, or truncated header fields;
- any invalid dimension, page count over `MAX_PAGES`, overflow, or logical plane
  larger than the budget;
- a budget smaller than the allocator-rounded reserved capacity of the planes;
- `len > capacity`;
- a byte length not exactly `48 + 2 * len * layers * width * 4` (short or with
  trailing bytes);
- any non-finite K or V value in the payload.

An empty snapshot is exactly its 48-byte header; restoring it yields an empty
cache with the same configuration and reservation, ready to append. Snapshots
of forked or copy-on-write branches contain only that branch's own tokens.

## Optional quantized cache: `Q8Kv`

`Q8Kv` is a single-view, int8-quantized paged cache sharing the paging model
(bounded pool, lazy fresh pages, recycling, truncation, failure atomicity). It
does not implement snapshots, `fork`, `release`, or COW; use `PagedKv` when
bit-exact FP32 values, branching, or serialization are required.

```blood
pub const MAX_Q8_ELEMENTS: u64 = 8_388_608

pub fn Q8Kv.new(layers, capacity, width, page_size) -> Q8Kv fails { Error }
pub fn Q8Kv.with_budget(layers, capacity, width, page_size, max_plane_elements)
    -> Q8Kv fails { Error }
pub fn Q8Kv.append(mut c, k: [f32], v: [f32]) -> u64 fails { Error }
pub fn Q8Kv.k(c, token) -> Vec<f32> fails { Error }
pub fn Q8Kv.v(c, token) -> Vec<f32> fails { Error }
pub fn Q8Kv.token(c, token) -> TokenKv fails { Error }
pub fn Q8Kv.truncate(mut c, len) fails { Error }

pub fn Q8Kv.layers(c) -> u64          pub fn Q8Kv.capacity(c) -> u64
pub fn Q8Kv.width(c) -> u64           pub fn Q8Kv.page_size(c) -> u64
pub fn Q8Kv.max_pages(c) -> u64       pub fn Q8Kv.len(c) -> u64
pub fn Q8Kv.plane_capacity(c) -> u64  pub fn Q8Kv.scale_capacity(c) -> u64
pub fn Q8Kv.reserved_bytes(c) -> u64  pub fn Q8Kv.resident_bytes(c) -> u64
pub fn Q8Kv.live_pages(c) -> u64      pub fn Q8Kv.peak_pages(c) -> u64
```

### Quantization

Each physical page stores, for K and for V separately:

- one `i8` code per `(layer, slot, element)` (layout identical to `PagedKv`
  codes: `phys * page_elems + layer * layer_elems + slot * width + elem`);
- one `f32` scale per `(layer, slot)` at
  `phys * scale_page_elems + layer * page_size + slot`, where
  `scale_page_elems = layers * page_size`.

Quantization is symmetric per token and layer. For a layer's `width` values,
`m = max(|x|)` is computed in `f64`, `scale = f32(m / 127)` is formed, and the
scale is stepped down by one `f32` when rounding would make `127 * scale > m`.
Each element becomes `code = round(x / scale)` clamped to `[-127, 127]`, stored
as `i8`. An all-zero layer, or one whose scale underflows to zero, stores zero
codes and a zero scale. Reads return `code * scale` narrowed to `f32`; values
are always finite and, for a normal non-zero scale, within about `scale / 2` of
the original (half an int8 step). Because `scale` is rounded down, `code * scale`
never exceeds the layer's maximum magnitude, so even `f32::MAX` inputs cannot
dequantize to infinity.

`k`, `v`, `token`, and `truncate` behave like their `PagedKv` counterparts
without a view argument. `append` validates shapes, finiteness, capacity, and
free-page availability before quantizing or writing anything, so failures leave
the cache unchanged.

### Quantized memory accounting

With `max_pages = ceil(capacity / page_size)`:

- code plane: `max_pages * layers * page_size * width` `i8` slots per K/V;
- scale plane: `max_pages * layers * page_size` `f32` slots per K/V.

`with_budget` requires both logical plane sizes and all four actual reserved
vector capacities (`k_codes`, `v_codes`, `k_scales`, `v_scales`) to be at most
`max_plane_elements`, which must be positive and at most `MAX_Q8_ELEMENTS = 8
388 608`. `reserved_bytes()` reports actual reserved code bytes plus 4 bytes per
reserved scale, at most `10 * max_plane_elements` (80 MiB by default).
`resident_bytes()` grows only as fresh pages are touched and never exceeds the
reservation.

## Memory bounds, validation, and failure policy

| Bound | Value | Applies to |
|---|---|---|
| `MAX_PLANE_ELEMENTS` | 16,777,216 | reserved `f32` slots per K or V plane of `PagedKv` (64 MiB per plane, 128 MiB for K+V) |
| `MAX_PAGES` | 1,048,576 | distinct physical pages in one pool (and `max_pages` per pool) |
| `MAX_LOGICAL_PAGES` | 1,048,576 | total page-table entries across live views (8 MiB of entries before vector rounding) |
| `MAX_VIEWS` | 1024 | simultaneously live views; also bounds page reference counts |
| `MAX_Q8_ELEMENTS` | 8,388,608 | reserved slots in each `Q8Kv` code plane (`i8`) and scale plane (`f32`); at most 80 MiB of data |

- All size arithmetic (`layers * capacity * width`, page rounding, plane sizes,
  snapshot sizes) is checked; overflow becomes `Error`, never a trap or wrap.
- Pool data vectors reserve their capacity once and never grow beyond it; freed
  pages are recycled. `resident_bytes() <= reserved_bytes()` always holds, and
  `reserved_bytes()` is fixed for the pool's lifetime.
- `refs`, `free_pages`, and view page tables are bounded by the constants above;
  page tables grow only with written logical pages.
- Failure atomicity: validation, budget checks, and free-page checks precede
  mutation in `append`, `truncate`, `fork`, `release`, `snapshot`, `restore`,
  and `Q8Kv.append`. Failed calls leave lengths, page tables, reference counts,
  pool counters, and stored values unchanged.
- `Error` messages are descriptive diagnostics; match on `kv_cache.Error`, not
  on exact message text.

## Tests

`kv_cache/kv_cache_tests.blood` contains 30 tests covering:

- the exact `reusable_prefix` contract: empty, equal, shorter, longer, first /
  middle / last mismatch, zero tokens, full `u32` values, and long prefixes;
- `storage_bytes` across element sizes, zero dimensions, K-plane, V-plane, and
  K+V sum overflow boundaries;
- `PagedKv` construction and budget validation, page rounding, lazy residency,
  and capacity exhaustion;
- exact reference agreement of `k`, `v`, `token`, and `range` over many
  `(layers, capacity, width, page_size)` combinations;
- rejection and atomicity for wrong shapes, non-finite K/V, bad views, bad
  ranges, full views, invalid truncations, bad forks, released views, and
  exhausted page pools;
- truncation with partial pages, page recycling, zero-length truncation, and
  bounded residency;
- prefix sharing (`fork`), copy-on-write isolation in full and partial pages,
  copy-on-write through recycled pages, shared-page truncation, reference
  release, view-slot reuse, the `MAX_VIEWS` limit, and multi-branch fan-out;
- snapshot/restore round-trips, header fields, token-major payload ordering,
  bit-exact preservation of signed zeros, subnormals, and large finite values,
  empty snapshots, COW-branch snapshots, one-token pages, and restored-pool
  independence;
- restore rejection of truncated/oversized data, bad magic, invalid
  dimensions, length mismatches, tight budgets, and non-finite payload values;
- `Q8Kv` budget validation, int8 half-step error bounds, zero layers, large
  finite values, exact layer behavior, page recycling, truncation, and atomic
  rejection of bad appends;
- an end-to-end adapter-style workflow: strict `reusable_prefix` reuse, a
  forked continuation view, re-evaluation of the last cached token when the
  prompt is unchanged, snapshot/restore of the continuation, and atomic
  rejection once the physical pool is full.

## No model assumptions and limitations

- No model architecture, head count, head dimension, RoPE, tokenizer, or
  attention kernel is assumed. `layers` and `width` are arbitrary positive
  counts, and `storage_bytes` takes a caller-supplied `element_bytes`.
- CPU-only scalar implementation: no SIMD, BLAS, threading, async, or GPU
  calls. It is intended as reusable storage and policy, not as a fast attention
  kernel.
- Snapshots are in-memory `Vec<u8>` values; there is no file I/O in the package.
  Snapshot/restore and prefix sharing apply to `PagedKv` only.
- `Q8Kv` quantization is symmetric per token per layer; it does not use
  per-group scales, zero points, or mixed precision, and it has no snapshot or
  branch-sharing support.
- Pools are explicitly sized; there is no eviction policy, TTL, or global
  scheduler. A pool can hold at most `MAX_PAGES` distinct physical pages, and an
  appends/copy-on-write that would exceed that limit fails with `Error`.
- Deep-copying or dropping a `PagedKv` value is ordinary Blood ownership; there
  is no destructor protocol for sharing one pool across independent owners.

---
title: std/slice
description: Operations on slices.
---

`std/slice` has 37 public items in blood 0.0.24. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Functions

<div class="ref-item" id="std-slice-all"><a class="ref-name" href="#std-slice-all">std.slice.all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood#L2482" target="_blank" rel="noopener" title="std.slice.all on GitHub">std/slice.blood ↗</a></div>

```blood sig
pub fn std.slice.all<T: ?Discard>(s: [T], pred: |T| -> bool) -> bool
```

Whether every item passes `pred`. Stops at the first that does not.

<div class="ref-item" id="std-slice-any"><a class="ref-name" href="#std-slice-any">std.slice.any</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood#L2473" target="_blank" rel="noopener" title="std.slice.any on GitHub">std/slice.blood ↗</a></div>

```blood sig
pub fn std.slice.any<T: ?Discard>(s: [T], pred: |T| -> bool) -> bool
```

Whether any item passes `pred`. Stops at the first that does.

<div class="ref-item" id="std-slice-binary_search_by"><a class="ref-name" href="#std-slice-binary_search_by">std.slice.binary_search_by</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood#L2495" target="_blank" rel="noopener" title="std.slice.binary_search_by on GitHub">std/slice.blood ↗</a></div>

```blood sig
pub fn std.slice.binary_search_by<T: ?Discard>(xs: [T], cmp: |T| -> Ordering fails E) -> u64 fails { NotFound, E }
```

The index of the item `cmp` calls equal in `xs`, which is sorted by `cmp`, or `NotFound`:
`[0, 10, 20].binary_search_by(|x: u64| -> std.Ordering { x.cmp(20) })` is 2. A sorted `Vec<T>`
searches through `v.view_of().binary_search_by(..)`, and `Vec.binary_search` is the same
bisection over `std.Ord.cmp`. With repeated items the index returned is any one of them.

<div class="ref-item" id="std-slice-chunks_mut_each"><a class="ref-name" href="#std-slice-chunks_mut_each">std.slice.chunks_mut_each</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood#L2533" target="_blank" rel="noopener" title="std.slice.chunks_mut_each on GitHub">std/slice.blood ↗</a></div>

```blood sig
pub fn std.slice.chunks_mut_each<T>(mut items: [T], chunk_len: u64, f: |u64, mut [T]| -> () from {})
```

Runs `f(chunk_idx, mut chunk)` on consecutive disjoint mutable sub-slices of `items`, each
of length `chunk_len` (the last chunk shorter when `items.len` is not a multiple).
Traps `requires_violation` when `chunk_len == 0`; does nothing when `items.len == 0`.

<div class="ref-item" id="std-slice-cmp"><a class="ref-name" href="#std-slice-cmp">std.slice.cmp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood#L2277" target="_blank" rel="noopener" title="std.slice.cmp on GitHub">std/slice.blood ↗</a></div>

```blood sig
pub fn std.slice.cmp<T: std.Ord + ?Discard>(a: [T], b: [T]) -> Ordering
```

Lexicographic order: the first item that differs decides, and a prefix comes first. For
`[u8]` this is byte order, the order `std.text.cmp` gives `str`.

<div class="ref-item" id="std-slice-copy_bytes"><a class="ref-name" href="#std-slice-copy_bytes">std.slice.copy_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood#L107" target="_blank" rel="noopener" title="std.slice.copy_bytes on GitHub">std/slice.blood ↗</a></div>

```blood sig
pub fn std.slice.copy_bytes(mut dst: [u8], src: [u8]) -> u64
```

Copies `n = min(dst.len, src.len)` bytes from `src[0..n]` into `dst[0..n]` and returns `n`,
leaving `dst[n..]` as it was: the bulk `[u8]` form of [`std.slice.copy_from`](std-slice.html#std-slice-copy_from), for the C-ABI
out-buffer a `--cdylib` library fills (UFCS `dst.copy_bytes(src)`). The slices must not
overlap, as borrowing states. Copies inline with overlapping `u8x16`/`u64`/`u32` loads and
stores (or direct byte moves for `0..=3`) below 32 bytes, and delegates `>= 32` bytes to a 2x32-byte SIMD
loop, so neither read nor write passes `n`: no allocation and nothing to fail.

<div class="ref-item" id="std-slice-copy_from"><a class="ref-name" href="#std-slice-copy_from">std.slice.copy_from</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood#L39" target="_blank" rel="noopener" title="std.slice.copy_from on GitHub">std/slice.blood ↗</a></div>

```blood sig
pub fn std.slice.copy_from<T: std.Copy>(mut dst: [T], src: [T]) -> u64
```

Copies `n = min(dst.len, src.len)` items from `src[0..n]` into `dst[0..n]` and returns `n`,
leaving `dst[n..]` as it was. Takes `mut dst` first so UFCS `dst.copy_from(src)` reads
naturally alongside `Bytes.copy_from_slice`. The two slices must not overlap, which borrowing
already states; a range that does is [`std.slice.copy_within`](std-slice.html#std-slice-copy_within), [`std.Vec.copy_within`](std-vec.html#std-Vec-copy_within),
`std.bytes.Bytes.copy_within` or `std.buf.copy_within`.
Four items per step and one item for the tail, so LLVM sees a bulk copy loop and lowers it to a
word move for `Copy` elements; there is no allocation and nothing to fail.

<div class="ref-item" id="std-slice-copy_within"><a class="ref-name" href="#std-slice-copy_within">std.slice.copy_within</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood#L65" target="_blank" rel="noopener" title="std.slice.copy_within on GitHub">std/slice.blood ↗</a></div>

```blood sig
pub fn std.slice.copy_within<T: std.Copy>(mut xs: [T], at: u64, from: u64, count: u64) requires at <= xs.len && count <= xs.len - at && from <= xs.len && count <= xs.len - from { if count == 0u64 || at == from { return }; if at < from { let i: u64 = 0u64; if count >= 4u64 { let end4: u64 = count - 4u64; while i <= end4 { xs[at + i] = xs[from + i]; xs[at + i + 1u64] = xs[from + i + 1u64]; xs[at + i + 2u64] = xs[from + i + 2u64]; xs[at + i + 3u64] = xs[from + i + 3u64]; i += 4u64; } }; while i < count { xs[at + i] = xs[from + i]; i += 1u64; } } else { let i: u64 = count; while i >= 4u64 { i -= 4u64; xs[at + i + 3u64] = xs[from + i + 3u64]; xs[at + i + 2u64] = xs[from + i + 2u64]; xs[at + i + 1u64] = xs[from + i + 1u64]; xs[at + i] = xs[from + i]; }; while i > 0u64 { i -= 1u64; xs[at + i] = xs[from + i]; } } }
```

Copies `count` items from `xs[from..from + count]` to `xs[at..at + count]` in place, including
overlapping ranges (`at < from` copies forward; `at > from` copies backward). Parameter order
`(mut xs, at, from, count)` matches [`std.buf.copy_within`](std-vec.html#std-buf-copy_within) and [`std.Vec.copy_within`](std-vec.html#std-Vec-copy_within). Traps
`requires_violation` when `at`, `from`, or either end passes `xs.len`. Allocates nothing and
cannot fail.

<div class="ref-item" id="std-slice-eq"><a class="ref-name" href="#std-slice-eq">std.slice.eq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood#L2170" target="_blank" rel="noopener" title="std.slice.eq on GitHub">std/slice.blood ↗</a></div>

```blood sig
pub fn std.slice.eq<T: std.Eq + ?Discard>(a: [T], b: [T]) -> bool
```

Slices compare, order and hash by their items. `std.Vec<T>`'s `Eq`, `Ord` and `Hash`
are these over `std.Vec.view_of`, so a `Vec<u8>` is an owned byte string that keys a `Map`
and sorts, and a borrowed `[u8]` finds its entry without a copy (`std.Map.index_of_slice`).

Whether `a` and `b` hold equal items in the same order.

<div class="ref-item" id="std-slice-fill"><a class="ref-name" href="#std-slice-fill">std.slice.fill</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood#L25" target="_blank" rel="noopener" title="std.slice.fill on GitHub">std/slice.blood ↗</a></div>

```blood sig
pub fn std.slice.fill<T: std.Clone>(mut xs: [T], x: T)
```

Sets every element of `xs` to a clone of `x` without allocating a new backing buffer, matching
[`std.buf.fill`](std-vec.html#std-buf-fill). Works on `mut [T]` slices and fixed `[T; N]` arrays (auto-borrowed).

<div class="ref-item" id="std-slice-find_index"><a class="ref-name" href="#std-slice-find_index">std.slice.find_index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood#L2464" target="_blank" rel="noopener" title="std.slice.find_index on GitHub">std/slice.blood ↗</a></div>

```blood sig
pub fn std.slice.find_index<T: ?Discard>(s: [T], pred: |T| -> bool) -> Option<u64>
```

The index of the first item that passes `pred`, if any. Stops at the first match.

<div class="ref-item" id="std-slice-for_each"><a class="ref-name" href="#std-slice-for_each">std.slice.for_each</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood#L2457" target="_blank" rel="noopener" title="std.slice.for_each on GitHub">std/slice.blood ↗</a></div>

```blood sig
pub fn std.slice.for_each<T: ?Discard>(s: [T], f: |T| -> ())
```

Runs `f` on every item of `s` in order, borrowing each item without copying.

<div class="ref-item" id="std-slice-hash"><a class="ref-name" href="#std-slice-hash">std.slice.hash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood#L2392" target="_blank" rel="noopener" title="std.slice.hash on GitHub">std/slice.blood ↗</a></div>

```blood sig
pub fn std.slice.hash<T: std.Hash + ?Discard>(xs: [T]) -> u64
```

Hashes `xs` from its items' hashes: byte-valued slices (`[u8]`, `Vec<u8>`) fold 8-byte words
through `wy_fold` identically to `str`, while wider item slices fold 64-bit item hashes
with FNV-1a from `std.hash.FNV_BASIS`.

<div class="ref-item" id="std-slice-is_empty"><a class="ref-name" href="#std-slice-is_empty">std.slice.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood#L17" target="_blank" rel="noopener" title="std.slice.is_empty on GitHub">std/slice.blood ↗</a></div>

```blood sig
pub fn std.slice.is_empty<T: ?Discard>(xs: [T]) -> bool
```

Whether the slice holds no elements, at the same one header read.

<div class="ref-item" id="std-slice-len"><a class="ref-name" href="#std-slice-len">std.slice.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood#L14" target="_blank" rel="noopener" title="std.slice.len on GitHub">std/slice.blood ↗</a></div>

```blood sig
pub fn std.slice.len<T: ?Discard>(xs: [T]) -> u64 = @intrinsic("slice_len")
```

The length in elements: one `slice_len` header read, with no copy and no allocation, so
`xs.len()` is the `.len` field it replaces. A `[T]` slice, a `mut [T]` and a
`[T; N]` array (auto-borrowed) all reach it.

<div class="ref-item" id="std-slice-new"><a class="ref-name" href="#std-slice-new">std.slice.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood#L5" target="_blank" rel="noopener" title="std.slice.new on GitHub">std/slice.blood ↗</a></div>

```blood sig
pub fn std.slice.new<T>(len: u64, init: T) -> [T] needs { std.mem.Arena } = @intrinsic("region_slice_new")
```

<div class="ref-item" id="std-slice-partition_point"><a class="ref-name" href="#std-slice-partition_point">std.slice.partition_point</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood#L2514" target="_blank" rel="noopener" title="std.slice.partition_point on GitHub">std/slice.blood ↗</a></div>

```blood sig
pub fn std.slice.partition_point<T: ?Discard>(xs: [T], pred: |T| -> bool fails E) -> u64 fails E
```

How many leading items `pred` accepts in `xs`, where `pred` is true for a prefix and false for
the rest (the shape a sorted list has): `[1, 2, 3, 4].partition_point(|x: u64| -> bool { x < 3 })`
is 2, and it is where an insertion belongs to keep the list sorted. Zero and the length are
both answers, so an empty list, an all-passing list and an all-failing one need no special case.

<div class="ref-item" id="std-slice-rotate"><a class="ref-name" href="#std-slice-rotate">std.slice.rotate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood#L2132" target="_blank" rel="noopener" title="std.slice.rotate on GitHub">std/slice.blood ↗</a></div>

```blood sig
pub fn std.slice.rotate<T: ?Discard>(mut xs: [T], a: u64, m: u64, b: u64)
```

<div class="ref-item" id="std-slice-sort"><a class="ref-name" href="#std-slice-sort">std.slice.sort</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood#L220" target="_blank" rel="noopener" title="std.slice.sort on GitHub">std/slice.blood ↗</a></div>

```blood sig
pub fn std.slice.sort<T: std.Ord>(mut xs: [T])
```

Sorts `xs` in place by `std.Ord.cmp`, keeping equal items in order, with zero element copies.
Shares the single sort core with [`std.slice.sort_by`](std-slice.html#std-slice-sort_by), specialized to direct `std.Ord.cmp`
(zero indirect closure calls, zero heap allocations up to `SORT_STACK_MAX` items or on
already-sorted / strictly-descending slices).

<div class="ref-item" id="std-slice-sort_by"><a class="ref-name" href="#std-slice-sort_by">std.slice.sort_by</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood#L231" target="_blank" rel="noopener" title="std.slice.sort_by on GitHub">std/slice.blood ↗</a></div>

```blood sig
pub fn std.slice.sort_by<T>(mut xs: [T], cmp: |T, T| -> Ordering fails E) fails E
```

Sorts `xs` in place by `cmp`, keeping equal items in their order. At or below
`SORT_STACK_MAX` items it allocates nothing, merging `u8` indices in two 256-byte stack
arrays (`O(n log n)` comparisons and `O(n)` moves). Above it, one pair of `n`-index `u32`
planes is allocated via [`std.slice.sort_indexed_by`](std-slice.html#std-slice-sort_indexed_by) (falling back stably to
`slice_insertion_sort_by` above `std.u32.MAX`). A `cmp` that fails stops the sort with
`xs` untouched for `xs.len <= std.u32.MAX`.

<div class="ref-item" id="std-slice-sort_f32"><a class="ref-name" href="#std-slice-sort_f32">std.slice.sort_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood#L3430" target="_blank" rel="noopener" title="std.slice.sort_f32 on GitHub">std/slice.blood ↗</a></div>

```blood sig
pub fn std.slice.sort_f32(mut xs: [f32])
```

Sorts IEEE-754 `f32` `xs` smallest first in place under the same total order and exact-bit
contract as [`std.slice.sort_f64`](std-slice.html#std-slice-sort_f64).

<div class="ref-item" id="std-slice-sort_f32_stable"><a class="ref-name" href="#std-slice-sort_f32_stable">std.slice.sort_f32_stable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood#L3633" target="_blank" rel="noopener" title="std.slice.sort_f32_stable on GitHub">std/slice.blood ↗</a></div>

```blood sig
pub fn std.slice.sort_f32_stable(mut xs: [f32])
```

Stably sorts `f32` `xs` in ascending `std.Ord.cmp` order; same contract as
[`std.slice.sort_f64_stable`](std-slice.html#std-slice-sort_f64_stable).

<div class="ref-item" id="std-slice-sort_f64"><a class="ref-name" href="#std-slice-sort_f64">std.slice.sort_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood#L3424" target="_blank" rel="noopener" title="std.slice.sort_f64 on GitHub">std/slice.blood ↗</a></div>

```blood sig
pub fn std.slice.sort_f64(mut xs: [f64])
```

Sorts IEEE-754 `f64` `xs` smallest first in place, matching `std.Ord.cmp` exactly: finite
values and infinities ascend by value (`-0.0` and `+0.0` are equal), every NaN sorts after
every number and compares equal to every other NaN, and each element's exact bits (including
NaN payloads and signed zeros) are preserved.

<div class="ref-item" id="std-slice-sort_f64_stable"><a class="ref-name" href="#std-slice-sort_f64_stable">std.slice.sort_f64_stable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood#L3629" target="_blank" rel="noopener" title="std.slice.sort_f64_stable on GitHub">std/slice.blood ↗</a></div>

```blood sig
pub fn std.slice.sort_f64_stable(mut xs: [f64])
```

Stably sorts `f64` `xs` in ascending `std.Ord.cmp` order: `-0.0`/`+0.0` and all NaNs keep
input order relative to each other, and every element's exact bits are preserved.

<div class="ref-item" id="std-slice-sort_i32"><a class="ref-name" href="#std-slice-sort_i32">std.slice.sort_i32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood#L3416" target="_blank" rel="noopener" title="std.slice.sort_i32 on GitHub">std/slice.blood ↗</a></div>

```blood sig
pub fn std.slice.sort_i32(mut xs: [i32])
```

Sorts signed 32-bit `xs` smallest first (`i32.MIN ..= i32.MAX`) in place via sign-bit-flipped
radix projection over the shared scalar radix pipeline (zero extra passes, zero heap allocations
on uniform distributions up to 4096 items).

<div class="ref-item" id="std-slice-sort_i32_stable"><a class="ref-name" href="#std-slice-sort_i32_stable">std.slice.sort_i32_stable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood#L3625" target="_blank" rel="noopener" title="std.slice.sort_i32_stable on GitHub">std/slice.blood ↗</a></div>

```blood sig
pub fn std.slice.sort_i32_stable(mut xs: [i32])
```

Stably sorts `i32` `xs` smallest first in place via four 8-bit stable LSD radix passes.

<div class="ref-item" id="std-slice-sort_i64"><a class="ref-name" href="#std-slice-sort_i64">std.slice.sort_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood#L3402" target="_blank" rel="noopener" title="std.slice.sort_i64 on GitHub">std/slice.blood ↗</a></div>

```blood sig
pub fn std.slice.sort_i64(mut xs: [i64])
```

Sorts signed 64-bit `xs` smallest first (`i64.MIN ..= i64.MAX`) in place via sign-bit-flipped
radix projection over the shared scalar radix pipeline (zero extra passes, zero heap allocations
on uniform distributions up to 4096 items).

<div class="ref-item" id="std-slice-sort_i64_stable"><a class="ref-name" href="#std-slice-sort_i64_stable">std.slice.sort_i64_stable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood#L3619" target="_blank" rel="noopener" title="std.slice.sort_i64_stable on GitHub">std/slice.blood ↗</a></div>

```blood sig
pub fn std.slice.sort_i64_stable(mut xs: [i64])
```

Stably sorts `i64` `xs` smallest first in place via the shared 8-bit stable LSD radix core.

<div class="ref-item" id="std-slice-sort_indexed_by"><a class="ref-name" href="#std-slice-sort_indexed_by">std.slice.sort_indexed_by</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood#L249" target="_blank" rel="noopener" title="std.slice.sort_indexed_by on GitHub">std/slice.blood ↗</a></div>

```blood sig
pub fn std.slice.sort_indexed_by<T>(mut xs: [T], cmp: |T, T| -> Ordering fails E) fails E
```

[`std.slice.sort_by`](std-slice.html#std-slice-sort_by) above `SORT_STACK_MAX` items (up to `std.u32.MAX` items). It allocates
one pair of `n`-index `u32` planes and merges those: indices move, never items, so an item is
swapped once, in the final cycle pass. A `cmp` that fails stops the sort with `xs` untouched.
Slices longer than `std.u32.MAX` fall back stably to `slice_insertion_sort_by` so `u32`
index casts and `2 * n` sizing can never wrap.

<div class="ref-item" id="std-slice-sort_u32"><a class="ref-name" href="#std-slice-sort_u32">std.slice.sort_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood#L3409" target="_blank" rel="noopener" title="std.slice.sort_u32 on GitHub">std/slice.blood ↗</a></div>

```blood sig
pub fn std.slice.sort_u32(mut xs: [u32])
```

Sorts unsigned 32-bit `xs` smallest first in place over the shared scalar radix pipeline
(`16 KiB` stack scratch at `n = 4096`, 4-byte single-histogram LSD fallback, zero heap
allocations on uniform distributions up to 4096 items).

<div class="ref-item" id="std-slice-sort_u32_stable"><a class="ref-name" href="#std-slice-sort_u32_stable">std.slice.sort_u32_stable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood#L3622" target="_blank" rel="noopener" title="std.slice.sort_u32_stable on GitHub">std/slice.blood ↗</a></div>

```blood sig
pub fn std.slice.sort_u32_stable(mut xs: [u32])
```

Stably sorts `u32` `xs` smallest first in place via four 8-bit stable LSD radix passes.

<div class="ref-item" id="std-slice-sort_u64"><a class="ref-name" href="#std-slice-sort_u64">std.slice.sort_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood#L3395" target="_blank" rel="noopener" title="std.slice.sort_u64 on GitHub">std/slice.blood ↗</a></div>

```blood sig
pub fn std.slice.sort_u64(mut xs: [u64])
```

Sorts `xs` smallest first in place: register-carried insertion below 64 items; O(n) fast exit
on already-sorted, reverse-sorted, or all-equal inputs; zero-allocation top-differing-bits MSD
scatter + branchless register-window finish up to 4096 items (and 1-buffer heap MSD up to 16384
items) when keys distribute within `<= 32` items/bucket; otherwise single-histogram skipped-lane
LSD radix sort (`<= u32.MAX` items) or [`std.slice.sort_unstable`](std-slice.html#std-slice-sort_unstable).

<div class="ref-item" id="std-slice-sort_u64_stable"><a class="ref-name" href="#std-slice-sort_u64_stable">std.slice.sort_u64_stable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood#L3616" target="_blank" rel="noopener" title="std.slice.sort_u64_stable on GitHub">std/slice.blood ↗</a></div>

```blood sig
pub fn std.slice.sort_u64_stable(mut xs: [u64])
```

Stably sorts `u64` `xs` smallest first in place via 8-bit LSD radix passes with uniform-byte
skipping; uses one scratch buffer for `len >= 256` and the in-place stable sort below that.

<div class="ref-item" id="std-slice-sort_unstable"><a class="ref-name" href="#std-slice-sort_unstable">std.slice.sort_unstable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood#L1636" target="_blank" rel="noopener" title="std.slice.sort_unstable on GitHub">std/slice.blood ↗</a></div>

```blood sig
pub fn std.slice.sort_unstable<T: std.Ord>(mut xs: [T])
```

Sorts `xs` in place by `std.Ord.cmp`, allocating nothing on the heap and copying no item.
Equal items may change order. Sorted, reversed, all-equal or nearly sorted slices finish in one
direct `std.Ord.cmp` pass; native `u64`/`i64`/`f64` slices (`len <= u32.MAX`) run register
sorting networks plus branchless merge below `64` (`<= 64` for `f64`), try a zero-allocation stack
MSD pass up to `4096` items (`8`-bit `<= 256`, `10`-bit `<= 1024`, `12`-bit `<= 4096`), and
otherwise (for `len >= 512`) run a zero-allocation 6-bit buffered block-wise in-place MSD radix sort
reusing a single 32 KiB stack buffer; native `u32`/`i32`/`f32` slices (`len <= u32.MAX`) share the
same small/stack tiers and use a zero-allocation 6-bit buffered block-wise in-place MSD radix sort
above `4096`, and native out-of-order 24-byte `str` slices (`len >= 512`) run an iterative zero-allocation 257-bucket MSD
radix sort;
all other slices run `sort_unstable_core_by` specialized to `UseOrd`, with O(n log n) worst case.

<div class="ref-item" id="std-slice-sort_unstable_by"><a class="ref-name" href="#std-slice-sort_unstable_by">std.slice.sort_unstable_by</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood#L1773" target="_blank" rel="noopener" title="std.slice.sort_unstable_by on GitHub">std/slice.blood ↗</a></div>

```blood sig
pub fn std.slice.sort_unstable_by<T>(mut xs: [T], cmp: |T, T| -> Ordering fails E) fails E
```

Sorts `xs` in place by `cmp`, allocating nothing and copying no item. Equal items may change
order. Same pattern-defeating quicksort as `sort_unstable`: O(n log n) worst case, recursing
only on the shorter partition so call depth stays `<= floor(log2(n))`. Items that
already run up or down are left alone (one reversal for down), and a run of one value is one
pass rather than `log n`, so sorted, reversed and all-equal slices sort in O(n).

<div class="ref-item" id="std-slice-swap"><a class="ref-name" href="#std-slice-swap">std.slice.swap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood#L19" target="_blank" rel="noopener" title="std.slice.swap on GitHub">std/slice.blood ↗</a></div>

```blood sig
pub fn std.slice.swap<T: ?Discard>(mut xs: [T], i: u64, j: u64)
```

<div class="ref-item" id="std-slice-to_vec"><a class="ref-name" href="#std-slice-to_vec">std.slice.to_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood#L2447" target="_blank" rel="noopener" title="std.slice.to_vec on GitHub">std/slice.blood ↗</a></div>

```blood sig
pub fn std.slice.to_vec<T: std.Clone>(xs: [T]) -> Vec<T>
```

A new `Vec` of the items in one buffer the length of `xs`, so the copy never regrows it:
concrete or `std.Copy + std.Storable`-bounded calls copy plain items in bulk, while owning,
non-`Copy` affine, borrow-bearing, and `std.Clone`-only generic callers clone one item at a
time, as `std.Clone` says they may.


## Trait implementations

<p class="ref-impls"><code id="std-Hash_for_slice_T">impl&lt;T: std.Hash + ?Discard> std.Hash for [T]</code> <code id="std-RadixKey_for_UseRadix">impl&lt;T: RadixWord> RadixKey&lt;T> for std.UseRadix&lt;T></code> <code id="std-RadixKey_for_UseStableRadix">impl&lt;T: RadixWord> RadixKey&lt;T> for std.UseStableRadix&lt;T></code> <code id="std-RadixWord_for_f32">RadixWord for f32</code> <code id="std-RadixWord_for_f64">RadixWord for f64</code> <code id="std-RadixWord_for_i32">RadixWord for i32</code> <code id="std-RadixWord_for_i64">RadixWord for i64</code> <code id="std-RadixWord_for_u32">RadixWord for u32</code> <code id="std-RadixWord_for_u64">RadixWord for u64</code> <code id="std-SortOrder_for_UseClosure">impl&lt;T> SortOrder&lt;T> for std.UseClosure&lt;T></code> <code id="std-SortOrder_for_UseOrd">impl&lt;T: std.Ord> SortOrder&lt;T> for std.UseOrd&lt;T></code></p>


## Files

| File | Items |
|---|---|
| [std/slice.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/slice.blood) | 37 |

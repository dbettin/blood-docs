---
title: std/slice
description: Operations on slices. 37 public items, generated from blood's own signatures and doc comments.
---

Generated with `blood map --sig --docs` from blood 0.0.19. Parameters borrow unless the signature says `mut` or `move`. Look one up offline with `blood show --docs NAME`.

| File | Items |
|---|---|
| [std/slice.blood](#std-slice-blood) | 37 |

## std/slice.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-slice-all"><a class="ref-name" href="#std-slice-all">std.slice.all</a></div>

```blood sig
pub fn std.slice.all<T: ?Discard>(s: [T], pred: |T| -> bool) -> bool
```

Whether every item passes `pred`.

<div class="ref-item" id="std-slice-any"><a class="ref-name" href="#std-slice-any">std.slice.any</a></div>

```blood sig
pub fn std.slice.any<T: ?Discard>(s: [T], pred: |T| -> bool) -> bool
```

Whether any item passes `pred`.

<div class="ref-item" id="std-slice-binary_search_by"><a class="ref-name" href="#std-slice-binary_search_by">std.slice.binary_search_by</a></div>

```blood sig
pub fn std.slice.binary_search_by<T: ?Discard>(xs: [T], cmp: |T| -> Ordering fails E) -> u64 fails { NotFound, E }
```

The index of the item `cmp` calls equal in `xs`, which is sorted by `cmp`, or `NotFound`: `[0, 10, 20].binary_search_by(|x: u64| -> std.Ordering { x.cmp(20) })` is 2.

<div class="ref-item" id="std-slice-chunks_mut_each"><a class="ref-name" href="#std-slice-chunks_mut_each">std.slice.chunks_mut_each</a></div>

```blood sig
pub fn std.slice.chunks_mut_each<T>(mut items: [T], chunk_len: u64, f: |u64, mut [T]| -> () from {})
```

Runs `f(chunk_idx, mut chunk)` on consecutive disjoint mutable sub-slices of `items`, each of length `chunk_len` (the last chunk shorter when `items.len` is not a multiple).

<div class="ref-item" id="std-slice-cmp"><a class="ref-name" href="#std-slice-cmp">std.slice.cmp</a></div>

```blood sig
pub fn std.slice.cmp<T: std.Ord + ?Discard>(a: [T], b: [T]) -> Ordering
```

Lexicographic order: the first item that differs decides, and a prefix comes first.

<div class="ref-item" id="std-slice-copy_bytes"><a class="ref-name" href="#std-slice-copy_bytes">std.slice.copy_bytes</a></div>

```blood sig
pub fn std.slice.copy_bytes(mut dst: [u8], src: [u8]) -> u64
```

Copies `n = min(dst.len, src.len)` bytes from `src[0..n]` into `dst[0..n]` and returns `n`, leaving `dst[n..]` as it was: the bulk `[u8]` form of [`std.slice.copy_from`](std-slice.html#std-slice-copy_from), for the C-ABI out-buffer a `--cdylib` library fills (UFCS `dst.copy_bytes(src)`).

<div class="ref-item" id="std-slice-copy_from"><a class="ref-name" href="#std-slice-copy_from">std.slice.copy_from</a></div>

```blood sig
pub fn std.slice.copy_from<T: std.Copy>(mut dst: [T], src: [T]) -> u64
```

Copies `n = min(dst.len, src.len)` items from `src[0..n]` into `dst[0..n]` and returns `n`, leaving `dst[n..]` as it was.

<div class="ref-item" id="std-slice-copy_within"><a class="ref-name" href="#std-slice-copy_within">std.slice.copy_within</a></div>

```blood sig
pub fn std.slice.copy_within<T: std.Copy>(mut xs: [T], at: u64, from: u64, count: u64) requires at <= xs.len && count <= xs.len - at && from <= xs.len && count <= xs.len - from { if count == 0u64 || at == from { return }; if at < from { let i: u64 = 0u64; if count >= 4u64 { let end4: u64 = count - 4u64; while i <= end4 { xs[at + i] = xs[from + i]; xs[at + i + 1u64] = xs[from + i + 1u64]; xs[at + i + 2u64] = xs[from + i + 2u64]; xs[at + i + 3u64] = xs[from + i + 3u64]; i += 4u64; } }; while i < count { xs[at + i] = xs[from + i]; i += 1u64; } } else { let i: u64 = count; while i >= 4u64 { i -= 4u64; xs[at + i + 3u64] = xs[from + i + 3u64]; xs[at + i + 2u64] = xs[from + i + 2u64]; xs[at + i + 1u64] = xs[from + i + 1u64]; xs[at + i] = xs[from + i]; }; while i > 0u64 { i -= 1u64; xs[at + i] = xs[from + i]; } } }
```

Copies `count` items from `xs[from..from + count]` to `xs[at..at + count]` in place, including overlapping ranges (`at < from` copies forward; `at > from` copies backward).

<div class="ref-item" id="std-slice-eq"><a class="ref-name" href="#std-slice-eq">std.slice.eq</a></div>

```blood sig
pub fn std.slice.eq<T: std.Eq + ?Discard>(a: [T], b: [T]) -> bool
```

Slices compare, order and hash by their items.

<div class="ref-item" id="std-slice-fill"><a class="ref-name" href="#std-slice-fill">std.slice.fill</a></div>

```blood sig
pub fn std.slice.fill<T: std.Clone>(mut xs: [T], x: T)
```

Sets every element of `xs` to a clone of `x` without allocating a new backing buffer, matching [`std.buf.fill`](std-vec.html#std-buf-fill).

<div class="ref-item" id="std-slice-find_index"><a class="ref-name" href="#std-slice-find_index">std.slice.find_index</a></div>

```blood sig
pub fn std.slice.find_index<T: ?Discard>(s: [T], pred: |T| -> bool) -> Option<u64>
```

The index of the first item that passes `pred`, if any.

<div class="ref-item" id="std-slice-for_each"><a class="ref-name" href="#std-slice-for_each">std.slice.for_each</a></div>

```blood sig
pub fn std.slice.for_each<T: ?Discard>(s: [T], f: |T| -> ())
```

Runs `f` on every item of `s` in order, borrowing each item without copying.

<div class="ref-item" id="std-slice-hash"><a class="ref-name" href="#std-slice-hash">std.slice.hash</a></div>

```blood sig
pub fn std.slice.hash<T: std.Hash + ?Discard>(xs: [T]) -> u64
```

Hashes `xs` from its items' hashes: byte-valued slices (`[u8]`, `Vec<u8>`) fold 8-byte words through `wy_fold` identically to `str`, while wider item slices fold 64-bit item hashes with FNV-1a from `std.hash.FNV_BASIS`.

<div class="ref-item" id="std-slice-is_empty"><a class="ref-name" href="#std-slice-is_empty">std.slice.is_empty</a></div>

```blood sig
pub fn std.slice.is_empty<T: ?Discard>(xs: [T]) -> bool
```

Whether the slice holds no elements, at the same one header read.

<div class="ref-item" id="std-slice-len"><a class="ref-name" href="#std-slice-len">std.slice.len</a></div>

```blood sig
pub fn std.slice.len<T: ?Discard>(xs: [T]) -> u64 = @intrinsic("slice_len")
```

The length in elements: one `slice_len` header read, with no copy and no allocation, so `xs.len()` is the `.len` field it replaces.

<div class="ref-item" id="std-slice-new"><a class="ref-name" href="#std-slice-new">std.slice.new</a></div>

```blood sig
pub fn std.slice.new<T>(len: u64, init: T) -> [T] needs { std.mem.Arena } = @intrinsic("region_slice_new")
```

<div class="ref-item" id="std-slice-partition_point"><a class="ref-name" href="#std-slice-partition_point">std.slice.partition_point</a></div>

```blood sig
pub fn std.slice.partition_point<T: ?Discard>(xs: [T], pred: |T| -> bool fails E) -> u64 fails E
```

How many leading items `pred` accepts in `xs`, where `pred` is true for a prefix and false for the rest (the shape a sorted list has): `[1, 2, 3, 4].partition_point(|x: u64| -> bool { x < 3 })` is 2, and it is where an insertion belongs to keep the list sorted.

<div class="ref-item" id="std-slice-rotate"><a class="ref-name" href="#std-slice-rotate">std.slice.rotate</a></div>

```blood sig
pub fn std.slice.rotate<T: ?Discard>(mut xs: [T], a: u64, m: u64, b: u64)
```

<div class="ref-item" id="std-slice-sort"><a class="ref-name" href="#std-slice-sort">std.slice.sort</a></div>

```blood sig
pub fn std.slice.sort<T: std.Ord>(mut xs: [T])
```

Sorts `xs` in place by `std.Ord.cmp`, keeping equal items in order, with zero element copies.

<div class="ref-item" id="std-slice-sort_by"><a class="ref-name" href="#std-slice-sort_by">std.slice.sort_by</a></div>

```blood sig
pub fn std.slice.sort_by<T>(mut xs: [T], cmp: |T, T| -> Ordering fails E) fails E
```

Sorts `xs` in place by `cmp`, keeping equal items in their order.

<div class="ref-item" id="std-slice-sort_f32"><a class="ref-name" href="#std-slice-sort_f32">std.slice.sort_f32</a></div>

```blood sig
pub fn std.slice.sort_f32(mut xs: [f32])
```

Sorts IEEE-754 `f32` `xs` smallest first in place under the same total order and exact-bit contract as [`std.slice.sort_f64`](std-slice.html#std-slice-sort_f64).

<div class="ref-item" id="std-slice-sort_f32_stable"><a class="ref-name" href="#std-slice-sort_f32_stable">std.slice.sort_f32_stable</a></div>

```blood sig
pub fn std.slice.sort_f32_stable(mut xs: [f32])
```

Stably sorts `f32` `xs` in ascending `std.Ord.cmp` order; same contract as [`std.slice.sort_f64_stable`](std-slice.html#std-slice-sort_f64_stable).

<div class="ref-item" id="std-slice-sort_f64"><a class="ref-name" href="#std-slice-sort_f64">std.slice.sort_f64</a></div>

```blood sig
pub fn std.slice.sort_f64(mut xs: [f64])
```

Sorts IEEE-754 `f64` `xs` smallest first in place, matching `std.Ord.cmp` exactly: finite values and infinities ascend by value (`-0.0` and `+0.0` are equal), every NaN sorts after every number and compares equal to every other NaN, and each element's exact bits (including NaN payloads and signed zeros) are preserved.

<div class="ref-item" id="std-slice-sort_f64_stable"><a class="ref-name" href="#std-slice-sort_f64_stable">std.slice.sort_f64_stable</a></div>

```blood sig
pub fn std.slice.sort_f64_stable(mut xs: [f64])
```

Stably sorts `f64` `xs` in ascending `std.Ord.cmp` order: `-0.0`/`+0.0` and all NaNs keep input order relative to each other, and every element's exact bits are preserved.

<div class="ref-item" id="std-slice-sort_i32"><a class="ref-name" href="#std-slice-sort_i32">std.slice.sort_i32</a></div>

```blood sig
pub fn std.slice.sort_i32(mut xs: [i32])
```

Sorts signed 32-bit `xs` smallest first (`i32.MIN ..= i32.MAX`) in place via sign-bit-flipped radix projection over the shared scalar radix pipeline (zero extra passes, zero heap allocations on uniform distributions up to 4096 items).

<div class="ref-item" id="std-slice-sort_i32_stable"><a class="ref-name" href="#std-slice-sort_i32_stable">std.slice.sort_i32_stable</a></div>

```blood sig
pub fn std.slice.sort_i32_stable(mut xs: [i32])
```

Stably sorts `i32` `xs` smallest first in place via four 8-bit stable LSD radix passes.

<div class="ref-item" id="std-slice-sort_i64"><a class="ref-name" href="#std-slice-sort_i64">std.slice.sort_i64</a></div>

```blood sig
pub fn std.slice.sort_i64(mut xs: [i64])
```

Sorts signed 64-bit `xs` smallest first (`i64.MIN ..= i64.MAX`) in place via sign-bit-flipped radix projection over the shared scalar radix pipeline (zero extra passes, zero heap allocations on uniform distributions up to 4096 items).

<div class="ref-item" id="std-slice-sort_i64_stable"><a class="ref-name" href="#std-slice-sort_i64_stable">std.slice.sort_i64_stable</a></div>

```blood sig
pub fn std.slice.sort_i64_stable(mut xs: [i64])
```

Stably sorts `i64` `xs` smallest first in place via the shared 8-bit stable LSD radix core.

<div class="ref-item" id="std-slice-sort_indexed_by"><a class="ref-name" href="#std-slice-sort_indexed_by">std.slice.sort_indexed_by</a></div>

```blood sig
pub fn std.slice.sort_indexed_by<T>(mut xs: [T], cmp: |T, T| -> Ordering fails E) fails E
```

[`std.slice.sort_by`](std-slice.html#std-slice-sort_by) above `SORT_STACK_MAX` items (up to `std.u32.MAX` items).

<div class="ref-item" id="std-slice-sort_u32"><a class="ref-name" href="#std-slice-sort_u32">std.slice.sort_u32</a></div>

```blood sig
pub fn std.slice.sort_u32(mut xs: [u32])
```

Sorts unsigned 32-bit `xs` smallest first in place over the shared scalar radix pipeline (`16 KiB` stack scratch at `n = 4096`, 4-byte single-histogram LSD fallback, zero heap allocations on uniform distributions up to 4096 items).

<div class="ref-item" id="std-slice-sort_u32_stable"><a class="ref-name" href="#std-slice-sort_u32_stable">std.slice.sort_u32_stable</a></div>

```blood sig
pub fn std.slice.sort_u32_stable(mut xs: [u32])
```

Stably sorts `u32` `xs` smallest first in place via four 8-bit stable LSD radix passes.

<div class="ref-item" id="std-slice-sort_u64"><a class="ref-name" href="#std-slice-sort_u64">std.slice.sort_u64</a></div>

```blood sig
pub fn std.slice.sort_u64(mut xs: [u64])
```

Sorts `xs` smallest first in place: register-carried insertion below 64 items; O(n) fast exit on already-sorted, reverse-sorted, or all-equal inputs; zero-allocation top-differing-bits MSD scatter + branchless register-window finish up to 4096 items (and 1-buffer heap MSD up to 16384 items) when keys distribute within `<= 32` items/bucket; otherwise single-histogram skipped-lane LSD radix sort (`<= u32.MAX` items) or [`std.slice.sort_unstable`](std-slice.html#std-slice-sort_unstable).

<div class="ref-item" id="std-slice-sort_u64_stable"><a class="ref-name" href="#std-slice-sort_u64_stable">std.slice.sort_u64_stable</a></div>

```blood sig
pub fn std.slice.sort_u64_stable(mut xs: [u64])
```

Stably sorts `u64` `xs` smallest first in place via 8-bit LSD radix passes with uniform-byte skipping; uses one scratch buffer for `len >= 256` and the in-place stable sort below that.

<div class="ref-item" id="std-slice-sort_unstable"><a class="ref-name" href="#std-slice-sort_unstable">std.slice.sort_unstable</a></div>

```blood sig
pub fn std.slice.sort_unstable<T: std.Ord>(mut xs: [T])
```

Sorts `xs` in place by `std.Ord.cmp`, allocating nothing on the heap and copying no item.

<div class="ref-item" id="std-slice-sort_unstable_by"><a class="ref-name" href="#std-slice-sort_unstable_by">std.slice.sort_unstable_by</a></div>

```blood sig
pub fn std.slice.sort_unstable_by<T>(mut xs: [T], cmp: |T, T| -> Ordering fails E) fails E
```

Sorts `xs` in place by `cmp`, allocating nothing and copying no item.

<div class="ref-item" id="std-slice-swap"><a class="ref-name" href="#std-slice-swap">std.slice.swap</a></div>

```blood sig
pub fn std.slice.swap<T: ?Discard>(mut xs: [T], i: u64, j: u64)
```

<div class="ref-item" id="std-slice-to_vec"><a class="ref-name" href="#std-slice-to_vec">std.slice.to_vec</a></div>

```blood sig
pub fn std.slice.to_vec<T: std.Clone>(xs: [T]) -> Vec<T>
```

A new `Vec` of the items in one buffer the length of `xs`, so the copy never regrows it: an owning item still allocates its own copy, as `std.Clone` says it may.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>impl&lt;T: std.Hash + ?Discard> std.Hash for [T]</code> <code>impl&lt;T: RadixWord> RadixKey&lt;T> for UseRadix&lt;T></code> <code>impl&lt;T: RadixWord> RadixKey&lt;T> for UseStableRadix&lt;T></code> <code>RadixWord for f32</code> <code>RadixWord for f64</code> <code>RadixWord for i32</code> <code>RadixWord for i64</code> <code>RadixWord for u32</code> <code>RadixWord for u64</code> <code>impl&lt;T> SortOrder&lt;T> for UseClosure&lt;T></code> <code>impl&lt;T: std.Ord> SortOrder&lt;T> for UseOrd&lt;T></code></p>


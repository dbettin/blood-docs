---
title: std/vec
description: Vec, VecDeque and vector algorithms.
---

`std/vec` has 128 public items in blood 0.0.27. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="std-NonEmptyVec"><a class="ref-name" href="#std-NonEmptyVec">std.NonEmptyVec</a><a class="ref-of" href="#of-std-NonEmptyVec">19 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/non_empty.blood#L11" target="_blank" rel="noopener" title="std.NonEmptyVec on GitHub">std/vec/non_empty.blood ↗</a></div>

```blood sig
pub struct std.NonEmptyVec<T>
```

A contiguous, owned vector that always holds at least one item (`len() >= 1`).

Uses the same 24-byte `{ ptr, len, cap }` layout as `std.Vec<T>` with no reference count.

<div class="ref-members" id="of-std-NonEmptyVec">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-NonEmptyVec-as_slice" data-of="std.NonEmptyVec"><a class="ref-name" href="#std-NonEmptyVec-as_slice">std.NonEmptyVec.as_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/non_empty.blood#L174" target="_blank" rel="noopener" title="std.NonEmptyVec.as_slice on GitHub">std/vec/non_empty.blood ↗</a></div>

```blood sig
pub fn std.NonEmptyVec.as_slice<T>(v: std.NonEmptyVec<T>) -> [T] from { v }
```

Borrows all items of `v` as a read-only slice without copying.

<div class="ref-item" id="std-NonEmptyVec-as_slice_mut" data-of="std.NonEmptyVec"><a class="ref-name" href="#std-NonEmptyVec-as_slice_mut">std.NonEmptyVec.as_slice_mut</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/non_empty.blood#L180" target="_blank" rel="noopener" title="std.NonEmptyVec.as_slice_mut on GitHub">std/vec/non_empty.blood ↗</a></div>

```blood sig
pub fn std.NonEmptyVec.as_slice_mut<T>(mut v: std.NonEmptyVec<T>) -> [T] from { v }
```

Borrows all items of `v` as a mutable slice, copying first when backed by static storage.

<div class="ref-item" id="std-NonEmptyVec-fill" data-of="std.NonEmptyVec"><a class="ref-name" href="#std-NonEmptyVec-fill">std.NonEmptyVec.fill</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/non_empty.blood#L167" target="_blank" rel="noopener" title="std.NonEmptyVec.fill on GitHub">std/vec/non_empty.blood ↗</a></div>

```blood sig
pub fn std.NonEmptyVec.fill<T: std.Clone>(mut v: std.NonEmptyVec<T>, x: T)
```

Replaces every item in `v` with a clone of `x`, keeping `v.len()` unchanged.

<div class="ref-item" id="std-NonEmptyVec-filled" data-of="std.NonEmptyVec"><a class="ref-name" href="#std-NonEmptyVec-filled">std.NonEmptyVec.filled</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/non_empty.blood#L28" target="_blank" rel="noopener" title="std.NonEmptyVec.filled on GitHub">std/vec/non_empty.blood ↗</a></div>

```blood sig
pub fn std.NonEmptyVec.filled<T: std.Clone>(n: std.NonZeroU64, move x: T) -> std.NonEmptyVec<T>
```

A vector holding `n` copies of `x` in one allocation.

<div class="ref-item" id="std-NonEmptyVec-first" data-of="std.NonEmptyVec"><a class="ref-name" href="#std-NonEmptyVec-first">std.NonEmptyVec.first</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/non_empty.blood#L86" target="_blank" rel="noopener" title="std.NonEmptyVec.first on GitHub">std/vec/non_empty.blood ↗</a></div>

```blood sig
pub fn std.NonEmptyVec.first<T>(v: std.NonEmptyVec<T>) -> view T from { v }
```

Borrows the first item in place as `view T` without copying.

<div class="ref-item" id="std-NonEmptyVec-from_vec" data-of="std.NonEmptyVec"><a class="ref-name" href="#std-NonEmptyVec-from_vec">std.NonEmptyVec.from_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/non_empty.blood#L38" target="_blank" rel="noopener" title="std.NonEmptyVec.from_vec on GitHub">std/vec/non_empty.blood ↗</a></div>

```blood sig
pub fn std.NonEmptyVec.from_vec<T>(move v: std.Vec<T>) -> std.Result<std.NonEmptyVec<T>, std.Vec<T>>
```

Wraps `v` without copying when non-empty, or returns `Err { error: v }` preserving `v`'s
reserved capacity when empty.

<div class="ref-item" id="std-NonEmptyVec-get" data-of="std.NonEmptyVec"><a class="ref-name" href="#std-NonEmptyVec-get">std.NonEmptyVec.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/non_empty.blood#L76" target="_blank" rel="noopener" title="std.NonEmptyVec.get on GitHub">std/vec/non_empty.blood ↗</a></div>

```blood sig
pub fn std.NonEmptyVec.get<T>(v: std.NonEmptyVec<T>, i: u64) -> std.Option<view T> from { v }
```

Borrows item `i` in place as `view T` without copying, or `None` when `i >= v.len()`.

<div class="ref-item" id="std-NonEmptyVec-get_masked" data-of="std.NonEmptyVec"><a class="ref-name" href="#std-NonEmptyVec-get_masked">std.NonEmptyVec.get_masked</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/non_empty.blood#L102" target="_blank" rel="noopener" title="std.NonEmptyVec.get_masked on GitHub">std/vec/non_empty.blood ↗</a></div>

```blood sig
pub fn std.NonEmptyVec.get_masked<T>(v: std.NonEmptyVec<T>, idx: u64) -> view T from { v }
```

Borrows item `idx & (v.len() - 1)` in place as `view T` without copying.

Because `v.len() >= 1`, `idx & (v.len() - 1)` is always strictly less than `v.len()`. It
equals `idx % v.len()` only when `v.len()` is a power of two.

<div class="ref-item" id="std-NonEmptyVec-into_vec" data-of="std.NonEmptyVec"><a class="ref-name" href="#std-NonEmptyVec-into_vec">std.NonEmptyVec.into_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/non_empty.blood#L52" target="_blank" rel="noopener" title="std.NonEmptyVec.into_vec on GitHub">std/vec/non_empty.blood ↗</a></div>

```blood sig
pub fn std.NonEmptyVec.into_vec<T>(move v: std.NonEmptyVec<T>) -> std.Vec<T>
```

Unwraps `v` into a `std.Vec<T>` without copying or reallocating.

<div class="ref-item" id="std-NonEmptyVec-last" data-of="std.NonEmptyVec"><a class="ref-name" href="#std-NonEmptyVec-last">std.NonEmptyVec.last</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/non_empty.blood#L92" target="_blank" rel="noopener" title="std.NonEmptyVec.last on GitHub">std/vec/non_empty.blood ↗</a></div>

```blood sig
pub fn std.NonEmptyVec.last<T>(v: std.NonEmptyVec<T>) -> view T from { v }
```

Borrows the last item in place as `view T` without copying.

<div class="ref-item" id="std-NonEmptyVec-len" data-of="std.NonEmptyVec"><a class="ref-name" href="#std-NonEmptyVec-len">std.NonEmptyVec.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/non_empty.blood#L58" target="_blank" rel="noopener" title="std.NonEmptyVec.len on GitHub">std/vec/non_empty.blood ↗</a></div>

```blood sig
pub fn std.NonEmptyVec.len<T>(v: std.NonEmptyVec<T>) -> u64
```

Number of items in `v` (always at least `1`).

<div class="ref-item" id="std-NonEmptyVec-one" data-of="std.NonEmptyVec"><a class="ref-name" href="#std-NonEmptyVec-one">std.NonEmptyVec.one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/non_empty.blood#L19" target="_blank" rel="noopener" title="std.NonEmptyVec.one on GitHub">std/vec/non_empty.blood ↗</a></div>

```blood sig
pub fn std.NonEmptyVec.one<T>(move x: T) -> std.NonEmptyVec<T>
```

A one-item vector holding `x`.

<div class="ref-item" id="std-NonEmptyVec-pop" data-of="std.NonEmptyVec"><a class="ref-name" href="#std-NonEmptyVec-pop">std.NonEmptyVec.pop</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/non_empty.blood#L147" target="_blank" rel="noopener" title="std.NonEmptyVec.pop on GitHub">std/vec/non_empty.blood ↗</a></div>

```blood sig
pub fn std.NonEmptyVec.pop<T>(mut v: std.NonEmptyVec<T>) -> std.Option<T>
```

Removes and returns the last item, or returns `None` when `v.len() == 1` so `v` stays
non-empty.

<div class="ref-item" id="std-NonEmptyVec-push" data-of="std.NonEmptyVec"><a class="ref-name" href="#std-NonEmptyVec-push">std.NonEmptyVec.push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/non_empty.blood#L140" target="_blank" rel="noopener" title="std.NonEmptyVec.push on GitHub">std/vec/non_empty.blood ↗</a></div>

```blood sig
pub fn std.NonEmptyVec.push<T>(mut v: std.NonEmptyVec<T>, move x: T)
```

Appends `x` to the back of `v`.

<div class="ref-item" id="std-NonEmptyVec-reserve" data-of="std.NonEmptyVec"><a class="ref-name" href="#std-NonEmptyVec-reserve">std.NonEmptyVec.reserve</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/non_empty.blood#L65" target="_blank" rel="noopener" title="std.NonEmptyVec.reserve on GitHub">std/vec/non_empty.blood ↗</a></div>

```blood sig
pub fn std.NonEmptyVec.reserve<T>(mut v: std.NonEmptyVec<T>, spare: u64)
```

Ensures room for at least `spare` more items without changing the length.
Traps `integer_overflow` if `v.len() + spare` overflows `u64`.

<div class="ref-item" id="std-NonEmptyVec-set" data-of="std.NonEmptyVec"><a class="ref-name" href="#std-NonEmptyVec-set">std.NonEmptyVec.set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/non_empty.blood#L120" target="_blank" rel="noopener" title="std.NonEmptyVec.set on GitHub">std/vec/non_empty.blood ↗</a></div>

```blood sig
pub fn std.NonEmptyVec.set<T>(mut v: std.NonEmptyVec<T>, idx: u64, move x: T) fails { std.NotFound }
```

Replaces item `idx` with `x`, or fails with `std.NotFound` when `idx >= v.len()`.
Drops `x` when returning `std.NotFound`.

<div class="ref-item" id="std-NonEmptyVec-set_masked" data-of="std.NonEmptyVec"><a class="ref-name" href="#std-NonEmptyVec-set_masked">std.NonEmptyVec.set_masked</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/non_empty.blood#L112" target="_blank" rel="noopener" title="std.NonEmptyVec.set_masked on GitHub">std/vec/non_empty.blood ↗</a></div>

```blood sig
pub fn std.NonEmptyVec.set_masked<T>(mut v: std.NonEmptyVec<T>, idx: u64, move x: T)
```

Replaces item `idx & (v.len() - 1)` with `x`, dropping the previous item.

Because `v.len() >= 1`, `idx & (v.len() - 1)` is always strictly less than `v.len()`. It
equals `idx % v.len()` only when `v.len()` is a power of two.

<div class="ref-item" id="std-NonEmptyVec-swap" data-of="std.NonEmptyVec"><a class="ref-name" href="#std-NonEmptyVec-swap">std.NonEmptyVec.swap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/non_empty.blood#L134" target="_blank" rel="noopener" title="std.NonEmptyVec.swap on GitHub">std/vec/non_empty.blood ↗</a></div>

```blood sig
pub fn std.NonEmptyVec.swap<T>(mut v: std.NonEmptyVec<T>, i: u64, j: u64)
```

Swaps items `i` and `j` bitwise in place with zero copies. Traps `bounds_check` past the end.

<div class="ref-item" id="std-NonEmptyVec-truncate" data-of="std.NonEmptyVec"><a class="ref-name" href="#std-NonEmptyVec-truncate">std.NonEmptyVec.truncate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/non_empty.blood#L159" target="_blank" rel="noopener" title="std.NonEmptyVec.truncate on GitHub">std/vec/non_empty.blood ↗</a></div>

```blood sig
pub fn std.NonEmptyVec.truncate<T>(mut v: std.NonEmptyVec<T>, len: std.NonZeroU64)
```

Keeps the first `len` items and drops the rest in place, preserving capacity for heap-backed
buffers (a static `cap == 0` buffer of owning items copies its kept prefix). Does nothing when
`len >= v.len()`.

</div>

<div class="ref-item" id="std-Vec"><a class="ref-name" href="#std-Vec">std.Vec</a><a class="ref-of" href="#of-std-Vec">70 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L99" target="_blank" rel="noopener" title="std.Vec on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub struct std.Vec<T> { items: buf<T> }
```

<div class="ref-members" id="of-std-Vec">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-Vec-all" data-of="std.Vec"><a class="ref-name" href="#std-Vec-all">std.Vec.all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/find.blood#L12" target="_blank" rel="noopener" title="std.Vec.all on GitHub">std/vec/find.blood ↗</a></div>

```blood sig
pub fn std.Vec.all<T: ?Discard>(v: Vec<T>, pred: |T| -> bool) -> bool
```

Whether every item passes `pred`. Stops at the first that does not.

<div class="ref-item" id="std-Vec-any" data-of="std.Vec"><a class="ref-name" href="#std-Vec-any">std.Vec.any</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/find.blood#L5" target="_blank" rel="noopener" title="std.Vec.any on GitHub">std/vec/find.blood ↗</a></div>

```blood sig
pub fn std.Vec.any<T: ?Discard>(v: Vec<T>, pred: |T| -> bool) -> bool
```

<div class="ref-item" id="std-Vec-append_cloned" data-of="std.Vec"><a class="ref-name" href="#std-Vec-append_cloned">std.Vec.append_cloned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L693" target="_blank" rel="noopener" title="std.Vec.append_cloned on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.append_cloned<T: std.Clone>(mut v: std.Vec<T>, more: std.Vec<T>)
```

Reserves once and appends clones of `more`'s items in order, leaving `more` intact.

<div class="ref-item" id="std-Vec-append_copy" data-of="std.Vec"><a class="ref-name" href="#std-Vec-append_copy">std.Vec.append_copy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L703" target="_blank" rel="noopener" title="std.Vec.append_copy on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.append_copy<T: std.Copy>(mut v: std.Vec<T>, more: std.Vec<T>)
```

Appends a copy of every item of `more` in order with one move of `n` items, for a `std.Copy`
item: `append_cloned` takes any `std.Clone` item and copies it one at a time.

<div class="ref-item" id="std-Vec-append_move" data-of="std.Vec"><a class="ref-name" href="#std-Vec-append_move">std.Vec.append_move</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/ops.blood#L33" target="_blank" rel="noopener" title="std.Vec.append_move on GitHub">std/vec/ops.blood ↗</a></div>

```blood sig
pub fn std.Vec.append_move<T>(mut v: Vec<T>, move more: Vec<T>)
```

Appends every item of `more` into `v` by move, front to back (zero element clones, works for
any `T` including owning types). An empty `v` steals `more`'s buffer in O(1), dropping any
capacity `v` had reserved; otherwise `v` reserves room once and drains `more` in order.

<div class="ref-item" id="std-Vec-binary_search" data-of="std.Vec"><a class="ref-name" href="#std-Vec-binary_search">std.Vec.binary_search</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L763" target="_blank" rel="noopener" title="std.Vec.binary_search on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.binary_search<T: std.Ord + ?Discard>(v: std.Vec<T>, x: T) -> u64 fails { std.NotFound }
```

The index of an item equal to `x` in `v`, which is sorted, or `NotFound`: `[0, 10, 20]`
finds `20` at 2 and fails on `5`.

<div class="ref-item" id="std-Vec-cap" data-of="std.Vec"><a class="ref-name" href="#std-Vec-cap">std.Vec.cap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L224" target="_blank" rel="noopener" title="std.Vec.cap on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.cap<T: ?Discard>(v: std.Vec<T>) -> u64
```

How many items `v` can hold before it grows (guard bytes not counted). Returns `0` for an
empty vector with no backing allocation, and `v.len()` for static or `const` literals (whose
header capacity is `0`). Always satisfies `v.cap() >= v.len()`; returns at least `req` after
`with_capacity(req)` and at least `len + spare` after `reserve(spare)`, and stays preserved
across `pop`, `truncate`, and `clear` on uniquely owned heap-backed vectors. Under the BIR VM,
returns the VM's tracked logical capacity (matching `try_push`; `v.len()` for shared or
non-tip buffers). Exact slack above the requested count is engine- and allocator-defined, and
may vary across build modes, `BLOOD_RT_GUARD=1`, and the BIR VM (a `const` calling `cap()`
bakes the BIR VM's value).

<div class="ref-item" id="std-Vec-clear" data-of="std.Vec"><a class="ref-name" href="#std-Vec-clear">std.Vec.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L680" target="_blank" rel="noopener" title="std.Vec.clear on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.clear<T>(mut v: std.Vec<T>)
```

Removes every item and keeps the block, as `truncate(0)` does, so a list cleared and refilled
each round allocates once.

<div class="ref-item" id="std-Vec-contains" data-of="std.Vec"><a class="ref-name" href="#std-Vec-contains">std.Vec.contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L552" target="_blank" rel="noopener" title="std.Vec.contains on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.contains<T: std.Eq + ?Discard>(v: std.Vec<T>, x: T) -> bool
```

<div class="ref-item" id="std-Vec-copy_within" data-of="std.Vec"><a class="ref-name" href="#std-Vec-copy_within">std.Vec.copy_within</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L718" target="_blank" rel="noopener" title="std.Vec.copy_within on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.copy_within<T: std.Copy>(mut v: std.Vec<T>, at: u64, from: u64, count: u64) requires at <= v.len() && count <= v.len() - at && from <= v.len() && count <= v.len() - from
```

Copies `count` items from `v[from..from + count]` to `v[at..at + count]` within `0..v.len()`
in one overlap-safe move, for a `std.Copy` item. Parameter order `(mut v, at, from, count)`
matches [`std.buf.copy_within`](std-vec.html#std-buf-copy_within) and [`std.slice.copy_within`](std-slice.html#std-slice-copy_within). Unlike [`std.buf.copy_within`](std-vec.html#std-buf-copy_within),
it never grows `v` into spare capacity; traps `requires_violation` when `at`, `from`, or
either end passes `v.len()`.

<div class="ref-item" id="std-Vec-count" data-of="std.Vec"><a class="ref-name" href="#std-Vec-count">std.Vec.count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/find.blood#L26" target="_blank" rel="noopener" title="std.Vec.count on GitHub">std/vec/find.blood ↗</a></div>

```blood sig
pub fn std.Vec.count<T: ?Discard>(v: Vec<T>, pred: |T| -> bool) -> u64
```

How many items pass `pred`.

<div class="ref-item" id="std-Vec-dedup" data-of="std.Vec"><a class="ref-name" href="#std-Vec-dedup">std.Vec.dedup</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L818" target="_blank" rel="noopener" title="std.Vec.dedup on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.dedup<T: std.Eq>(mut v: std.Vec<T>)
```

<div class="ref-item" id="std-Vec-dedup_by" data-of="std.Vec"><a class="ref-name" href="#std-Vec-dedup_by">std.Vec.dedup_by</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L853" target="_blank" rel="noopener" title="std.Vec.dedup_by on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.dedup_by<T>(mut v: std.Vec<T>, same: |T, T| -> bool fails E) fails E
```

Drops each item `same` says matches the last item kept, in place. If `same` fails,
earlier duplicates are still dropped. The failing item and the untouched tail
follow the kept items in their original order.

<div class="ref-item" id="std-Vec-drain_with" data-of="std.Vec"><a class="ref-name" href="#std-Vec-drain_with">std.Vec.drain_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L163" target="_blank" rel="noopener" title="std.Vec.drain_with on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.drain_with<T: ?Discard>(move v: std.Vec<T>, f: |move T| -> () from { f })
```

Consumes `v`, passing each item by `move` to `f` in order so linear items are disposed.

<div class="ref-item" id="std-Vec-drop_front" data-of="std.Vec"><a class="ref-name" href="#std-Vec-drop_front">std.Vec.drop_front</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L741" target="_blank" rel="noopener" title="std.Vec.drop_front on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.drop_front<T>(mut v: std.Vec<T>, n: u64)
```

Removes the first `n` items (every item when `n` is past the end), unsharing once via
`buf.slice_mut` and shifting the rest down in place: a queue's `q.drop_front(1)`.

<div class="ref-item" id="std-Vec-extend" data-of="std.Vec"><a class="ref-name" href="#std-Vec-extend">std.Vec.extend</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/ops.blood#L9" target="_blank" rel="noopener" title="std.Vec.extend on GitHub">std/vec/ops.blood ↗</a></div>

```blood sig
pub fn std.Vec.extend<T, I: std.Iter<T>>(mut v: Vec<T>, move it: I)
```

Appends every item `it` yields, in order: `v.extend(0..3)`, `v.extend(s.chars())`. `append_cloned`, `append_copy`, and `append_move` take a `Vec`, such as `m.keys()`.

<div class="ref-item" id="std-Vec-filled" data-of="std.Vec"><a class="ref-name" href="#std-Vec-filled">std.Vec.filled</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L196" target="_blank" rel="noopener" title="std.Vec.filled on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.filled<T: std.Clone>(n: u64, move x: T) -> std.Vec<T>
```

`n` copies of `x`: `Vec.filled(8, 0u64)`. A short list is a literal instead:
`let v: std.Vec<u64> = [1, 2, 3];`.

<div class="ref-item" id="std-Vec-filter" data-of="std.Vec"><a class="ref-name" href="#std-Vec-filter">std.Vec.filter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L915" target="_blank" rel="noopener" title="std.Vec.filter on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.filter<T: std.Clone>(v: std.Vec<T>, keep: (T) -> bool) -> std.Vec<T>
```

Builds a new `Vec` with copies of the items `keep` accepts, in order, in one buffer the
length of `v`: a filter keeps at most that many, and the run of `push`es never regrows it.
Use `retain` to filter any `Vec<T>` in place with zero copies.

<div class="ref-item" id="std-Vec-find" data-of="std.Vec"><a class="ref-name" href="#std-Vec-find">std.Vec.find</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/find.blood#L19" target="_blank" rel="noopener" title="std.Vec.find on GitHub">std/vec/find.blood ↗</a></div>

```blood sig
pub fn std.Vec.find<T: std.Clone>(v: Vec<T>, pred: |T| -> bool) -> Option<T>
```

The first item that passes `pred`, if any.

<div class="ref-item" id="std-Vec-find_index" data-of="std.Vec"><a class="ref-name" href="#std-Vec-find_index">std.Vec.find_index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L925" target="_blank" rel="noopener" title="std.Vec.find_index on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.find_index<T: ?Discard>(v: std.Vec<T>, pred: (T) -> bool) -> std.Option<u64>
```

The index of the first item that passes `pred`, if any. Stops at the first match.

<div class="ref-item" id="std-Vec-fold" data-of="std.Vec"><a class="ref-name" href="#std-Vec-fold">std.Vec.fold</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L893" target="_blank" rel="noopener" title="std.Vec.fold on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.fold<T: ?Discard, U>(v: std.Vec<T>, move init: U, f: |U, T| -> U from { f }) -> U
```

Folds `v` from left to right starting from `init`, passing each item to `f` without copying.

<div class="ref-item" id="std-Vec-for_each" data-of="std.Vec"><a class="ref-name" href="#std-Vec-for_each">std.Vec.for_each</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L885" target="_blank" rel="noopener" title="std.Vec.for_each on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.for_each<T: ?Discard>(v: std.Vec<T>, f: (T) -> ())
```

Runs `f` on every item of `v` in order, borrowing each item without copying.

<div class="ref-item" id="std-Vec-from_fn" data-of="std.Vec"><a class="ref-name" href="#std-Vec-from_fn">std.Vec.from_fn</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L203" target="_blank" rel="noopener" title="std.Vec.from_fn on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.from_fn<T>(n: u64, f: |u64| -> T from { f } fails E) -> Vec<T> fails E
```

Calls `f` once per index in `0..n`, in order, stopping on the first failure.
Unlike `Vec.filled`, each slot can own a freshly constructed value.

<div class="ref-item" id="std-Vec-get" data-of="std.Vec"><a class="ref-name" href="#std-Vec-get">std.Vec.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L455" target="_blank" rel="noopener" title="std.Vec.get on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.get<T: std.Clone>(v: std.Vec<T>, i: u64) -> T fails { std.NotFound }
```

An owned copy of item `i`, or `NotFound` past the end. Indexing borrows instead.

<div class="ref-item" id="std-Vec-get_cloned" data-of="std.Vec"><a class="ref-name" href="#std-Vec-get_cloned">std.Vec.get_cloned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L475" target="_blank" rel="noopener" title="std.Vec.get_cloned on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.get_cloned<T: std.Clone>(v: std.Vec<T>, i: u64) -> std.Option<T>
```

An owned clone of item `i`, or `None` past the end. The clone is explicit and names its cost;
[`std.Vec.get_view`](std-vec.html#std-Vec-get_view) borrows the element instead.

<div class="ref-item" id="std-Vec-get_view" data-of="std.Vec"><a class="ref-name" href="#std-Vec-get_view">std.Vec.get_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L465" target="_blank" rel="noopener" title="std.Vec.get_view on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.get_view<T>(v: std.Vec<T>, i: u64) -> std.Option<view T>
```

Borrows item `i` in place as `view T` without copying, or `None` past the end. This is the
non-failing read the Collection Access Law names.

<div class="ref-item" id="std-Vec-index_of" data-of="std.Vec"><a class="ref-name" href="#std-Vec-index_of">std.Vec.index_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L524" target="_blank" rel="noopener" title="std.Vec.index_of on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.index_of<T: std.Eq + ?Discard>(v: std.Vec<T>, x: T) -> u64 fails { std.NotFound }
```

The index of the first item equal to `x`, or `NotFound`.

<div class="ref-item" id="std-Vec-insert" data-of="std.Vec"><a class="ref-name" href="#std-Vec-insert">std.Vec.insert</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L569" target="_blank" rel="noopener" title="std.Vec.insert on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.insert<T>(mut v: std.Vec<T>, i: u64, move x: T) fails { std.NotFound }
```

Inserts `x` before item `i` (at the end when `i` is the length), unsharing once via
`buf.slice_mut` and shifting the tail up in place, or `NotFound` past the end.

<div class="ref-item" id="std-Vec-insert_copy" data-of="std.Vec"><a class="ref-name" href="#std-Vec-insert_copy">std.Vec.insert_copy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L592" target="_blank" rel="noopener" title="std.Vec.insert_copy on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.insert_copy<T: std.Copy>(mut v: std.Vec<T>, i: u64, move x: T) fails { std.NotFound }
```

Inserts `x` before item `i` (at the end when `i` is the length) with one move of the tail and
a store into the hole, for a `std.Copy` item: `insert` takes any item and shifts the tail with
swaps, and only a bitwise item may be written into the hole it opened.

<div class="ref-item" id="std-Vec-insert_top_k" data-of="std.Vec"><a class="ref-name" href="#std-Vec-insert_top_k">std.Vec.insert_top_k</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L933" target="_blank" rel="noopener" title="std.Vec.insert_top_k on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.insert_top_k<T>(mut v: std.Vec<T>, move cand: T, limit: u64, beats: (T, T) -> bool)
```

Inserts `cand` into `v`, keeping at most `limit` best items ordered by `beats` (`a` ahead
of `b`), with zero element copies once `v` has capacity `limit`. Equal items keep their arrival
order. A `v` already over `limit` is cut to it first.

<div class="ref-item" id="std-Vec-into_empty" data-of="std.Vec"><a class="ref-name" href="#std-Vec-into_empty">std.Vec.into_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L152" target="_blank" rel="noopener" title="std.Vec.into_empty on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.into_empty<T: ?Discard>(move v: std.Vec<T>) -> std.Result<(), std.Vec<T>>
```

Consumes an empty vector (including one with linear items `<T: ?Discard>`), freeing its
backing buffer. If `v` still holds items, returns `Err { error: v }` intact.

<div class="ref-item" id="std-Vec-is_empty" data-of="std.Vec"><a class="ref-name" href="#std-Vec-is_empty">std.Vec.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/ops.blood#L4" target="_blank" rel="noopener" title="std.Vec.is_empty on GitHub">std/vec/ops.blood ↗</a></div>

```blood sig
pub fn std.Vec.is_empty<T: ?Discard>(v: Vec<T>) -> bool
```

<div class="ref-item" id="std-Vec-is_empty_linear" data-of="std.Vec"><a class="ref-name" href="#std-Vec-is_empty_linear">std.Vec.is_empty_linear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L128" target="_blank" rel="noopener" title="std.Vec.is_empty_linear on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.is_empty_linear<T: ?Discard>(v: std.Vec<T>) -> bool
```

Whether a possibly-linear vector (`<T: ?Discard>`) currently holds zero items.

<div class="ref-item" id="std-Vec-len" data-of="std.Vec"><a class="ref-name" href="#std-Vec-len">std.Vec.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L210" target="_blank" rel="noopener" title="std.Vec.len on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.len<T: ?Discard>(v: std.Vec<T>) -> u64
```

<div class="ref-item" id="std-Vec-len_linear" data-of="std.Vec"><a class="ref-name" href="#std-Vec-len_linear">std.Vec.len_linear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L122" target="_blank" rel="noopener" title="std.Vec.len_linear on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.len_linear<T: ?Discard>(v: std.Vec<T>) -> u64
```

Number of items in a possibly-linear vector (`<T: ?Discard>`).

<div class="ref-item" id="std-Vec-map" data-of="std.Vec"><a class="ref-name" href="#std-Vec-map">std.Vec.map</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L903" target="_blank" rel="noopener" title="std.Vec.map on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.map<T: ?Discard, U: ?Discard>(v: std.Vec<T>, f: |T| -> U from { f }) -> std.Vec<U>
```

Builds a new `Vec` by applying `f` to every item of `v` in order.

<div class="ref-item" id="std-Vec-new" data-of="std.Vec"><a class="ref-name" href="#std-Vec-new">std.Vec.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L110" target="_blank" rel="noopener" title="std.Vec.new on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.new<T: ?Discard>() -> std.Vec<T>
```

<div class="ref-item" id="std-Vec-new_linear" data-of="std.Vec"><a class="ref-name" href="#std-Vec-new_linear">std.Vec.new_linear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L116" target="_blank" rel="noopener" title="std.Vec.new_linear on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.new_linear<T: ?Discard>() -> std.Vec<T>
```

An empty vector whose items may own linear resources (`<T: ?Discard>`).

<div class="ref-item" id="std-Vec-pop" data-of="std.Vec"><a class="ref-name" href="#std-Vec-pop">std.Vec.pop</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L435" target="_blank" rel="noopener" title="std.Vec.pop on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.pop<T: ?Discard>(mut v: std.Vec<T>) -> T fails { std.NotFound }
```

Removes and returns the last item, or `NotFound` when `v` is empty.

<div class="ref-item" id="std-Vec-pop_linear" data-of="std.Vec"><a class="ref-name" href="#std-Vec-pop_linear">std.Vec.pop_linear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L140" target="_blank" rel="noopener" title="std.Vec.pop_linear on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.pop_linear<T: ?Discard>(mut v: std.Vec<T>) -> T fails { std.NotFound }
```

Removes and returns the last possibly-linear item of `v`, or `NotFound` when empty.

<div class="ref-item" id="std-Vec-push" data-of="std.Vec"><a class="ref-name" href="#std-Vec-push">std.Vec.push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L246" target="_blank" rel="noopener" title="std.Vec.push on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.push<T: ?Discard>(mut v: std.Vec<T>, move x: T)
```

<div class="ref-item" id="std-Vec-push_bytes" data-of="std.Vec"><a class="ref-name" href="#std-Vec-push_bytes">std.Vec.push_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L337" target="_blank" rel="noopener" title="std.Vec.push_bytes on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.push_bytes(mut v: std.Vec<u8>, bytes: [u8])
```

Appends every byte of `bytes`. Copies up to 16 bytes inline and longer slices in bulk.
Repeated appends cost amortised O(1) per byte.

<div class="ref-item" id="std-Vec-push_linear" data-of="std.Vec"><a class="ref-name" href="#std-Vec-push_linear">std.Vec.push_linear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L134" target="_blank" rel="noopener" title="std.Vec.push_linear on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.push_linear<T: ?Discard>(mut v: std.Vec<T>, move x: T)
```

Appends a possibly-linear item `x` to `v` (`<T: ?Discard>`).

<div class="ref-item" id="std-Vec-remove" data-of="std.Vec"><a class="ref-name" href="#std-Vec-remove">std.Vec.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L620" target="_blank" rel="noopener" title="std.Vec.remove on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.remove<T: ?Discard>(mut v: std.Vec<T>, i: u64) -> T fails { std.NotFound }
```

Removes item `i` and returns it, shifting the tail down in place, or `NotFound` past the end.

<div class="ref-item" id="std-Vec-remove_copy" data-of="std.Vec"><a class="ref-name" href="#std-Vec-remove_copy">std.Vec.remove_copy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L648" target="_blank" rel="noopener" title="std.Vec.remove_copy on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.remove_copy<T: std.Copy>(mut v: std.Vec<T>, i: u64) -> T fails { std.NotFound }
```

Removes item `i` and returns it with one move of the tail, for a `std.Copy` item: the bitwise
copy of the item costs nothing, and `truncate` drops the duplicate the move left at the end
(no drop for a bitwise item). `remove` keeps the order for any item by swapping the tail down
one place at a time.

<div class="ref-item" id="std-Vec-replace" data-of="std.Vec"><a class="ref-name" href="#std-Vec-replace">std.Vec.replace</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L497" target="_blank" rel="noopener" title="std.Vec.replace on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.replace<T: std.Storable>(mut v: std.Vec<T>, i: u64, move x: T) -> T fails { std.NotFound }
```

Replaces item `i` with `x` in place and returns its previous value, in O(1) with zero copies
or allocation, or `NotFound` past the end (dropping `x`). Like [`std.mem.replace`](std-mem.html#std-mem-replace), `T` must
be `std.Storable`; for `linear` elements (`?Discard`), call `std.mem.replace(mut v[i], move x)`
directly (traps `bounds_check` past the end so `x` is never discarded).

<div class="ref-item" id="std-Vec-reserve" data-of="std.Vec"><a class="ref-name" href="#std-Vec-reserve">std.Vec.reserve</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L177" target="_blank" rel="noopener" title="std.Vec.reserve on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.reserve<T: ?Discard>(mut v: std.Vec<T>, spare: u64)
```

Room for `spare` more items without changing the length.

<div class="ref-item" id="std-Vec-reserve_u8" data-of="std.Vec"><a class="ref-name" href="#std-Vec-reserve_u8">std.Vec.reserve_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L185" target="_blank" rel="noopener" title="std.Vec.reserve_u8 on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.reserve_u8(mut v: std.Vec<u8>, spare: u64)
```

<div class="ref-item" id="std-Vec-retain" data-of="std.Vec"><a class="ref-name" href="#std-Vec-retain">std.Vec.retain</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L836" target="_blank" rel="noopener" title="std.Vec.retain on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.retain<T>(mut v: std.Vec<T>, keep: |T| -> bool fails E) fails E
```

Keeps the items `keep` accepts, in order, and drops the rest. If `keep` fails,
earlier rejections still take effect. The failing item and the untouched tail
follow the kept items in their original order.

<div class="ref-item" id="std-Vec-reverse" data-of="std.Vec"><a class="ref-name" href="#std-Vec-reverse">std.Vec.reverse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L869" target="_blank" rel="noopener" title="std.Vec.reverse on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.reverse<T: ?Discard>(mut v: std.Vec<T>)
```

Reverses the items in place: `[1, 2, 3]` becomes `[3, 2, 1]`.

<div class="ref-item" id="std-Vec-set" data-of="std.Vec"><a class="ref-name" href="#std-Vec-set">std.Vec.set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L484" target="_blank" rel="noopener" title="std.Vec.set on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.set<T>(mut v: std.Vec<T>, i: u64, move x: T) fails { std.NotFound }
```

Replaces item `i`, or `NotFound` past the end.

<div class="ref-item" id="std-Vec-slice" data-of="std.Vec"><a class="ref-name" href="#std-Vec-slice">std.Vec.slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L728" target="_blank" rel="noopener" title="std.Vec.slice on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.slice<T: std.Clone>(v: std.Vec<T>, from: u64, to: u64) -> std.Vec<T>
```

A new `Vec` holding a copy of items `from..to`: `[a, b, c, d].slice(1, 3)` is `[b, c]`, and
`v.slice(k, v.len())` is the tail. Traps `bounds_check` when `from > to` or `to` is past the
end, like `xs[from..to]`.

<div class="ref-item" id="std-Vec-slice_mut" data-of="std.Vec"><a class="ref-name" href="#std-Vec-slice_mut">std.Vec.slice_mut</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L735" target="_blank" rel="noopener" title="std.Vec.slice_mut on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.slice_mut<T>(mut v: std.Vec<T>, from: u64, to: u64) -> [T]
```

Borrows `v[from..to]` as a mutable slice, copying first when shared. Traps `bounds_check`
when `from > to` or `to` is past the end.

<div class="ref-item" id="std-Vec-sort" data-of="std.Vec"><a class="ref-name" href="#std-Vec-sort">std.Vec.sort</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L545" target="_blank" rel="noopener" title="std.Vec.sort on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.sort<T: std.Ord>(mut v: std.Vec<T>)
```

Sorts `v` in place by `std.Ord.cmp`, keeping equal items in order, with zero element copies:
delegates to [`std.slice.sort`](std-slice.html#std-slice-sort) (zero-alloc stack `u8` index planes up to 256 items, else `buf<u32>`).

<div class="ref-item" id="std-Vec-sort_by" data-of="std.Vec"><a class="ref-name" href="#std-Vec-sort_by">std.Vec.sort_by</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L779" target="_blank" rel="noopener" title="std.Vec.sort_by on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.sort_by<T>(mut v: std.Vec<T>, cmp: |T, T| -> std.Ordering fails E) fails E
```

Sorts `v` in place by `cmp`, keeping equal items in order, with zero element copies:
delegates to `std.slice.sort_by` (stack `u8` index planes up to 256 items, else `buf<u32>`).

<div class="ref-item" id="std-Vec-sort_u64" data-of="std.Vec"><a class="ref-name" href="#std-Vec-sort_u64">std.Vec.sort_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/ops.blood#L23" target="_blank" rel="noopener" title="std.Vec.sort_u64 on GitHub">std/vec/ops.blood ↗</a></div>

```blood sig
pub fn std.Vec.sort_u64(mut v: Vec<u64>)
```

Sorts `v` smallest first in place via [`std.slice.sort_u64`](std-slice.html#std-slice-sort_u64).

<div class="ref-item" id="std-Vec-sort_unstable" data-of="std.Vec"><a class="ref-name" href="#std-Vec-sort_unstable">std.Vec.sort_unstable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L789" target="_blank" rel="noopener" title="std.Vec.sort_unstable on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.sort_unstable<T: std.Ord>(mut v: std.Vec<T>)
```

Sorts `v` in place by `std.Ord.cmp` without keeping equal items in order, allocating nothing
and copying no item: `std.slice.sort_unstable` over its items, which leaves a list that
already runs up or down (or holds one value) in one pass.

<div class="ref-item" id="std-Vec-sort_unstable_by" data-of="std.Vec"><a class="ref-name" href="#std-Vec-sort_unstable_by">std.Vec.sort_unstable_by</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L796" target="_blank" rel="noopener" title="std.Vec.sort_unstable_by on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.sort_unstable_by<T>(mut v: std.Vec<T>, cmp: |T, T| -> std.Ordering fails E) fails E
```

Sorts `v` in place by `cmp` without keeping equal items in order, allocating nothing and
copying no item: `std.slice.sort_unstable_by` over its items.

<div class="ref-item" id="std-Vec-swap" data-of="std.Vec"><a class="ref-name" href="#std-Vec-swap">std.Vec.swap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L518" target="_blank" rel="noopener" title="std.Vec.swap on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.swap<T: ?Discard>(mut v: std.Vec<T>, i: u64, j: u64)
```

Swaps items `i` and `j` in place with zero copies. Traps `bounds_check` past the end.

<div class="ref-item" id="std-Vec-swap_remove" data-of="std.Vec"><a class="ref-name" href="#std-Vec-swap_remove">std.Vec.swap_remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L665" target="_blank" rel="noopener" title="std.Vec.swap_remove on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.swap_remove<T: ?Discard>(mut v: std.Vec<T>, i: u64) -> T fails { std.NotFound }
```

Removes item `i` and returns it, moving the last item into its place so the items behind
it are never copied: `[a, b, c].swap_remove(1)` is `[a, c]` and gives `b`. The order of the
items after `i` is not kept; `remove` keeps it, and `NotFound` means `i` is past the end.

<div class="ref-item" id="std-Vec-take" data-of="std.Vec"><a class="ref-name" href="#std-Vec-take">std.Vec.take</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L509" target="_blank" rel="noopener" title="std.Vec.take on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.take<T: std.Default + std.Storable + ?Discard>(mut v: std.Vec<T>, i: u64) -> T fails { std.NotFound }
```

Moves out item `i` and leaves `std.Default.default()` in its place, or `NotFound` past the end
without constructing a default. Matches [`std.mem.take`](std-mem.html#std-mem-take) (`std.Default + std.Storable + ?Discard`),
so linear slots with a default (such as `Option<T>`) work too.

<div class="ref-item" id="std-Vec-truncate" data-of="std.Vec"><a class="ref-name" href="#std-Vec-truncate">std.Vec.truncate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L688" target="_blank" rel="noopener" title="std.Vec.truncate on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.truncate<T>(mut v: std.Vec<T>, len: u64)
```

Keeps the first `len` items and drops the rest, in place and without allocating while `v` is
the only copy: `std.buf.truncate` behind the list's own spelling, so a frame refills one
list every render.

<div class="ref-item" id="std-Vec-try_pop" data-of="std.Vec"><a class="ref-name" href="#std-Vec-try_pop">std.Vec.try_pop</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L446" target="_blank" rel="noopener" title="std.Vec.try_pop on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.try_pop<T: ?Discard>(mut v: std.Vec<T>) -> std.Option<T>
```

Removes and returns the last item, or `None` when `v` is empty.
Non-failing counterpart to [`std.Vec.pop`](std-vec.html#std-Vec-pop).

<div class="ref-item" id="std-Vec-try_push" data-of="std.Vec"><a class="ref-name" href="#std-Vec-try_push">std.Vec.try_push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L258" target="_blank" rel="noopener" title="std.Vec.try_push on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.try_push<T: ?Discard>(mut v: std.Vec<T>, move x: T) -> std.Result<(), T>
```

Appends `x` without growing or copying on write `v` itself when it has spare capacity,
returning `Ok { value: () }`; otherwise (full, empty with zero capacity, or backed by static
storage) leaves `v` unchanged and returns `Err { error: x }` intact without allocating.
Obtaining mutable access through an indexed projection into a statically backed outer buffer
still copies that outer container on write, even on `Err`. Allocators may round reserved
capacity up past the requested count; because spare capacity depends on host allocator state,
this call is non-deterministic (staged `const` initializers and native compile-time evaluation reject both direct and indirect calls, and tests reaching it are not cached).

<div class="ref-item" id="std-Vec-try_remove" data-of="std.Vec"><a class="ref-name" href="#std-Vec-try_remove">std.Vec.try_remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L631" target="_blank" rel="noopener" title="std.Vec.try_remove on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.try_remove<T: ?Discard>(mut v: std.Vec<T>, i: u64) -> std.Option<T>
```

Removes item `i` and returns it, shifting the tail down in place, or `None` past the end.
Non-failing counterpart to [`std.Vec.remove`](std-vec.html#std-Vec-remove).

<div class="ref-item" id="std-Vec-view_linear" data-of="std.Vec"><a class="ref-name" href="#std-Vec-view_linear">std.Vec.view_linear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L146" target="_blank" rel="noopener" title="std.Vec.view_linear on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.view_linear<T: ?Discard>(v: std.Vec<T>) -> [T]
```

Borrows `v[0..v.len()]` as a read-only slice for `<T: ?Discard>`.

<div class="ref-item" id="std-Vec-with_capacity" data-of="std.Vec"><a class="ref-name" href="#std-Vec-with_capacity">std.Vec.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L170" target="_blank" rel="noopener" title="std.Vec.with_capacity on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.with_capacity<T: ?Discard>(cap: u64) -> std.Vec<T>
```

An empty vector with room for at least `cap` items.

<div class="ref-item" id="std-Vec-with_capacity_default" data-of="std.Vec"><a class="ref-name" href="#std-Vec-with_capacity_default">std.Vec.with_capacity_default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L189" target="_blank" rel="noopener" title="std.Vec.with_capacity_default on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.with_capacity_default<T: std.Default + ?Discard>(cap: u64) -> std.Vec<T>
```

<div class="ref-item" id="std-Vec-with_capacity_u8" data-of="std.Vec"><a class="ref-name" href="#std-Vec-with_capacity_u8">std.Vec.with_capacity_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L181" target="_blank" rel="noopener" title="std.Vec.with_capacity_u8 on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.with_capacity_u8(cap: u64) -> std.Vec<u8>
```

<div class="ref-item" id="std-Vec-write_zeroed_u8" data-of="std.Vec"><a class="ref-name" href="#std-Vec-write_zeroed_u8">std.Vec.write_zeroed_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L280" target="_blank" rel="noopener" title="std.Vec.write_zeroed_u8 on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.Vec.write_zeroed_u8(mut v: std.Vec<u8>, max_add: u64, f: |mut [u8]| -> u64 fails E) -> u64 fails E
```

Ensures room for `max_add` bytes past `v.len()`, zero-fills `len..len + max_add` before calling
`f`, passes that mutable slice (of exact length `max_add`) to `f` for random-access writes, and
commits the `n` bytes `f` reports writing (`n <= max_add`). If `f` fails or exits early,
`v.len()` is restored to its prior length. Traps `bounds_check` if `n > max_add` after restoring
the prior length, and `integer_overflow` if `v.len() + max_add` overflows.

</div>

<div class="ref-item" id="std-VecDeque"><a class="ref-name" href="#std-VecDeque">std.VecDeque</a><a class="ref-of" href="#of-std-VecDeque">13 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/deque.blood#L39" target="_blank" rel="noopener" title="std.VecDeque on GitHub">std/vec/deque.blood ↗</a></div>

```blood sig
pub struct std.VecDeque<T>
```

Double-ended queue backed by two dense `buf<T>` stacks (`front` at `0` reversed, `back` at `1`
forward).

Logical index `i` maps to `ends[0][ends[0].len() - 1 - i]` when `i < ends[0].len()` and to
`ends[1][i - ends[0].len()]` otherwise:
- Both buffers store live `T` values densely with no `Option<T>` wrapper, `Copy`, `Clone`, or
  `Default` bound on `T`; element drops and structural `.clone()` follow `buf<T>` directly.
- `front`, `back`, and `get` project directly through `buf.get` into `std.Option<view T>`
  without matching through an enum slot payload (which the borrow checker refuses as
  `view_escapes`).
- Storing the two handles in a 2-element array lets unidirectional refills exchange them via
  `std.slice.swap` (scalar `SwapPlaces` rather than a 24-byte `memcpy`) without taking the
  deque's address in a `noinline` refill helper, keeping hot-loop handles register-promotable.
- `cap` is always `0` or a power of two in `VD_MIN_CAP..=VD_MAX_CAP`, and
  `ends[0].len() + ends[1].len() <= cap`. `with_capacity` and `clear` reserve both stacks to
  `cap`, so pushing, popping, and clearing up to that initial `cap` performs zero extra
  allocations; subsequent growth via `push_back`/`push_front` advances `cap` while each stack
  grows lazily. Deques created with `new` allocate each stack lazily on `buf.push`, avoiding
  an eager cold-helper escape and skipping a second buffer on unidirectional fill-and-drain or
  single-item cycles until `push_front`, a balanced split, or `clear`.

<div class="ref-members" id="of-std-VecDeque">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-VecDeque-back" data-of="std.VecDeque"><a class="ref-name" href="#std-VecDeque-back">std.VecDeque.back</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/deque.blood#L260" target="_blank" rel="noopener" title="std.VecDeque.back on GitHub">std/vec/deque.blood ↗</a></div>

```blood sig
pub fn std.VecDeque.back<T>(d: std.VecDeque<T>) -> Option<view T>
```

Borrows the back item in place as `view T` without copying, or `None` when empty.

<div class="ref-item" id="std-VecDeque-capacity" data-of="std.VecDeque"><a class="ref-name" href="#std-VecDeque-capacity">std.VecDeque.capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/deque.blood#L199" target="_blank" rel="noopener" title="std.VecDeque.capacity on GitHub">std/vec/deque.blood ↗</a></div>

```blood sig
pub fn std.VecDeque.capacity<T>(d: std.VecDeque<T>) -> u64
```

The logical capacity (`0` or a power of two in `VD_MIN_CAP..=VD_MAX_CAP`), always `>= len()`.
`with_capacity` and `clear` reserve both stacks to this count; `new()` deques (and growth past
the initial reservation via `push_back`/`push_front`) grow each stack lazily via `buf.push`.

<div class="ref-item" id="std-VecDeque-clear" data-of="std.VecDeque"><a class="ref-name" href="#std-VecDeque-clear">std.VecDeque.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/deque.blood#L292" target="_blank" rel="noopener" title="std.VecDeque.clear on GitHub">std/vec/deque.blood ↗</a></div>

```blood sig
pub fn std.VecDeque.clear<T>(mut d: std.VecDeque<T>)
```

Removes every item while keeping `capacity()` and ensuring both stacks are reserved to it, so
a deque cleared and refilled up to `capacity()` across rounds reuses its storage without
allocating. An empty zero-capacity deque performs no allocation.

<div class="ref-item" id="std-VecDeque-front" data-of="std.VecDeque"><a class="ref-name" href="#std-VecDeque-front">std.VecDeque.front</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/deque.blood#L247" target="_blank" rel="noopener" title="std.VecDeque.front on GitHub">std/vec/deque.blood ↗</a></div>

```blood sig
pub fn std.VecDeque.front<T>(d: std.VecDeque<T>) -> Option<view T>
```

Borrows the front item in place as `view T` without copying, or `None` when empty.

<div class="ref-item" id="std-VecDeque-get" data-of="std.VecDeque"><a class="ref-name" href="#std-VecDeque-get">std.VecDeque.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/deque.blood#L275" target="_blank" rel="noopener" title="std.VecDeque.get on GitHub">std/vec/deque.blood ↗</a></div>

```blood sig
pub fn std.VecDeque.get<T>(d: std.VecDeque<T>, idx: u64) -> Option<view T>
```

Borrows the item at logical index `idx` (`0` is the front) in place as `view T` without
copying, or `None` when `idx >= d.len()`.

<div class="ref-item" id="std-VecDeque-is_empty" data-of="std.VecDeque"><a class="ref-name" href="#std-VecDeque-is_empty">std.VecDeque.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/deque.blood#L191" target="_blank" rel="noopener" title="std.VecDeque.is_empty on GitHub">std/vec/deque.blood ↗</a></div>

```blood sig
pub fn std.VecDeque.is_empty<T>(d: std.VecDeque<T>) -> bool
```

Whether the deque currently holds zero items.

<div class="ref-item" id="std-VecDeque-len" data-of="std.VecDeque"><a class="ref-name" href="#std-VecDeque-len">std.VecDeque.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/deque.blood#L185" target="_blank" rel="noopener" title="std.VecDeque.len on GitHub">std/vec/deque.blood ↗</a></div>

```blood sig
pub fn std.VecDeque.len<T>(d: std.VecDeque<T>) -> u64
```

The number of items currently in the deque.

<div class="ref-item" id="std-VecDeque-new" data-of="std.VecDeque"><a class="ref-name" href="#std-VecDeque-new">std.VecDeque.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/deque.blood#L160" target="_blank" rel="noopener" title="std.VecDeque.new on GitHub">std/vec/deque.blood ↗</a></div>

```blood sig
pub fn std.VecDeque.new<T>() -> std.VecDeque<T>
```

An empty deque with zero capacity; allocates nothing until the first push.

<div class="ref-item" id="std-VecDeque-pop_back" data-of="std.VecDeque"><a class="ref-name" href="#std-VecDeque-pop_back">std.VecDeque.pop_back</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/deque.blood#L229" target="_blank" rel="noopener" title="std.VecDeque.pop_back on GitHub">std/vec/deque.blood ↗</a></div>

```blood sig
pub fn std.VecDeque.pop_back<T>(mut d: std.VecDeque<T>) -> Option<T>
```

Removes and returns the back item, or `None` when empty, in O(1) amortized time.

<div class="ref-item" id="std-VecDeque-pop_front" data-of="std.VecDeque"><a class="ref-name" href="#std-VecDeque-pop_front">std.VecDeque.pop_front</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/deque.blood#L238" target="_blank" rel="noopener" title="std.VecDeque.pop_front on GitHub">std/vec/deque.blood ↗</a></div>

```blood sig
pub fn std.VecDeque.pop_front<T>(mut d: std.VecDeque<T>) -> Option<T>
```

Removes and returns the front item, or `None` when empty, in O(1) amortized time.

<div class="ref-item" id="std-VecDeque-push_back" data-of="std.VecDeque"><a class="ref-name" href="#std-VecDeque-push_back">std.VecDeque.push_back</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/deque.blood#L206" target="_blank" rel="noopener" title="std.VecDeque.push_back on GitHub">std/vec/deque.blood ↗</a></div>

```blood sig
pub fn std.VecDeque.push_back<T>(mut d: std.VecDeque<T>, move x: T)
```

Appends `x` to the back of the deque in O(1) amortized time.

<div class="ref-item" id="std-VecDeque-push_front" data-of="std.VecDeque"><a class="ref-name" href="#std-VecDeque-push_front">std.VecDeque.push_front</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/deque.blood#L218" target="_blank" rel="noopener" title="std.VecDeque.push_front on GitHub">std/vec/deque.blood ↗</a></div>

```blood sig
pub fn std.VecDeque.push_front<T>(mut d: std.VecDeque<T>, move x: T)
```

Prepends `x` to the front of the deque in O(1) amortized time.

<div class="ref-item" id="std-VecDeque-with_capacity" data-of="std.VecDeque"><a class="ref-name" href="#std-VecDeque-with_capacity">std.VecDeque.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/deque.blood#L171" target="_blank" rel="noopener" title="std.VecDeque.with_capacity on GitHub">std/vec/deque.blood ↗</a></div>

```blood sig
pub fn std.VecDeque.with_capacity<T>(n: u64) -> std.VecDeque<T>
```

An empty deque with room for at least `n` items (rounded up to a power of two).
Passing `0` allocates nothing, matching `std.VecDeque.new`.

</div>


## Methods

<p class="ref-owner" id="of-std-buf">std.buf</p>

<div class="ref-item" id="std-buf-clear"><a class="ref-name" href="#std-buf-clear">std.buf.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L60" target="_blank" rel="noopener" title="std.buf.clear on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.buf.clear<T>(mut b: buf<T>)
```

Removes every item and keeps the block, as `truncate(0)` does, so a buffer cleared and
refilled each round allocates once (assign `b = std.buf.new<T>()` to release backing memory).

<div class="ref-item" id="std-buf-copy_from_slice"><a class="ref-name" href="#std-buf-copy_from_slice">std.buf.copy_from_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L82" target="_blank" rel="noopener" title="std.buf.copy_from_slice on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.buf.copy_from_slice<T: std.Copy>(mut b: buf<T>, at: u64, xs: [T], from: u64, count: u64)
```

Copies `count` items from `xs[from..]` to `b[at..]` in one move, for a `std.Copy` item: the
length grows to cover a write past it (a bulk append), it never writes past capacity, and
overlap is safe. An owning item (`str`, `Vec`) has no bulk move, so `<T: std.Clone>` code
copies it one item at a time.

<div class="ref-item" id="std-buf-copy_from_str"><a class="ref-name" href="#std-buf-copy_from_str">std.buf.copy_from_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L84" target="_blank" rel="noopener" title="std.buf.copy_from_str on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.buf.copy_from_str(mut b: buf<u8>, at: u64, s: str, from: u64, count: u64)
```

The same byte copy from UTF-8 string storage. Offsets count bytes, not characters.

<div class="ref-item" id="std-buf-copy_within"><a class="ref-name" href="#std-buf-copy_within">std.buf.copy_within</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L87" target="_blank" rel="noopener" title="std.buf.copy_within on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.buf.copy_within<T: std.Copy>(mut b: buf<T>, at: u64, from: u64, count: u64)
```

Moves `count` items from `b[from..]` to `b[at..]` in one move, including overlapping ranges,
and grows the length to cover a write past it, for a `std.Copy` item.

<div class="ref-item" id="std-buf-fill"><a class="ref-name" href="#std-buf-fill">std.buf.fill</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L51" target="_blank" rel="noopener" title="std.buf.fill on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.buf.fill<T: std.Clone>(mut b: buf<T>, x: T)
```

Sets every item to `x`, keeping `b`'s length: `seen_key.fill(0)` clears a reused table
without allocating. On a `Vec`, call `v.items.fill(x)` today (`items` is not marked `pub`); on
a slice, call [`std.slice.fill`](std-slice.html#std-slice-fill).

<div class="ref-item" id="std-buf-filled"><a class="ref-name" href="#std-buf-filled">std.buf.filled</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L10" target="_blank" rel="noopener" title="std.buf.filled on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.buf.filled<T: std.Clone>(n: u64, move x: T) -> buf<T>
```

`n` copies of `x` in one allocation, or an empty buffer when `n` is zero.

<div class="ref-item" id="std-buf-get"><a class="ref-name" href="#std-buf-get">std.buf.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L14" target="_blank" rel="noopener" title="std.buf.get on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.buf.get<T>(b: buf<T>, i: u64) -> T
```

Borrows item `i`; plain bits copy. An owning result needs an explicit `.clone()`.
Traps `bounds_check` past the end.

<div class="ref-item" id="std-buf-len"><a class="ref-name" href="#std-buf-len">std.buf.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L11" target="_blank" rel="noopener" title="std.buf.len on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.buf.len<T: ?Discard>(b: buf<T>) -> u64
```

<div class="ref-item" id="std-buf-new"><a class="ref-name" href="#std-buf-new">std.buf.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L8" target="_blank" rel="noopener" title="std.buf.new on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.buf.new<T: ?Discard>() -> buf<T>
```

An empty buffer.

<div class="ref-item" id="std-buf-one"><a class="ref-name" href="#std-buf-one">std.buf.one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L32" target="_blank" rel="noopener" title="std.buf.one on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.buf.one<T: ?Discard>(move x: T) -> buf<T>
```

A buffer holding just `x`, one heap allocation: `std.buf.one(7u64)` is a one-item `buf<u64>`.
It takes `x` by `move`, since `filled(1, x)` would repeat a borrowed `x`.

<div class="ref-item" id="std-buf-pop"><a class="ref-name" href="#std-buf-pop">std.buf.pop</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L47" target="_blank" rel="noopener" title="std.buf.pop on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.buf.pop<T: ?Discard>(mut b: buf<T>) -> T
```

Removes and returns the last item. Traps `bounds_check` when `b` is empty.

<div class="ref-item" id="std-buf-push"><a class="ref-name" href="#std-buf-push">std.buf.push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L20" target="_blank" rel="noopener" title="std.buf.push on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.buf.push<T: ?Discard>(mut b: buf<T>, move x: T)
```

<div class="ref-item" id="std-buf-push_le"><a class="ref-name" href="#std-buf-push_le">std.buf.push_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L360" target="_blank" rel="noopener" title="std.buf.push_le on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.buf.push_le(mut b: buf<u8>, x: u64, width: u64) requires width <= 8
```

Appends the low `width` bytes of `x`, least significant first: one unaligned word store for
2, 4 or 8 bytes, a byte at a time for any other width.

<div class="ref-item" id="std-buf-push_str"><a class="ref-name" href="#std-buf-push_str">std.buf.push_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L374" target="_blank" rel="noopener" title="std.buf.push_str on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.buf.push_str(mut b: buf<u8>, s: str)
```

Appends every byte of `s` with one copy, growing once for the whole string.

<div class="ref-item" id="std-buf-reserve"><a class="ref-name" href="#std-buf-reserve">std.buf.reserve</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L39" target="_blank" rel="noopener" title="std.buf.reserve on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.buf.reserve<T: ?Discard>(mut b: buf<T>, spare: u64)
```

Room for `spare` more items without changing the length.

<div class="ref-item" id="std-buf-set"><a class="ref-name" href="#std-buf-set">std.buf.set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L16" target="_blank" rel="noopener" title="std.buf.set on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.buf.set<T>(mut b: buf<T>, i: u64, move x: T)
```

Replaces item `i`. Traps `bounds_check` past the end.

<div class="ref-item" id="std-buf-slice"><a class="ref-name" href="#std-buf-slice">std.buf.slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L90" target="_blank" rel="noopener" title="std.buf.slice on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.buf.slice<T: ?Discard>(b: buf<T>, start: u64, end: u64) -> [T]
```

<div class="ref-item" id="std-buf-slice_mut"><a class="ref-name" href="#std-buf-slice_mut">std.buf.slice_mut</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L96" target="_blank" rel="noopener" title="std.buf.slice_mut on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.buf.slice_mut<T>(mut b: buf<T>, start: u64, end: u64) -> [T]
```

Borrows `b[start..end]` as a mutable region slice of any item type, copying first when shared.
The unshare happens once, here; writes through the slice are plain stores, so a loop that
writes many items pays one check rather than one per item.

<div class="ref-item" id="std-buf-slice_u8"><a class="ref-name" href="#std-buf-slice_u8">std.buf.slice_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L89" target="_blank" rel="noopener" title="std.buf.slice_u8 on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.buf.slice_u8(b: buf<u8>, start: u64, end: u64) -> [u8]
```

Borrows `b[start..end]` as a read-only region slice without copying.

<div class="ref-item" id="std-buf-slice_u8_mut"><a class="ref-name" href="#std-buf-slice_u8_mut">std.buf.slice_u8_mut</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L92" target="_blank" rel="noopener" title="std.buf.slice_u8_mut on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.buf.slice_u8_mut(mut b: buf<u8>, start: u64, end: u64) -> [u8]
```

Borrows `b[start..end]` as a mutable region slice, copying first when shared.

<div class="ref-item" id="std-buf-swap"><a class="ref-name" href="#std-buf-swap">std.buf.swap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L19" target="_blank" rel="noopener" title="std.buf.swap on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.buf.swap<T: ?Discard>(mut b: buf<T>, i: u64, j: u64)
```

Swaps items `i` and `j` bitwise in place with zero copies, retains, or drops.
Traps `bounds_check` past the end.

<div class="ref-item" id="std-buf-truncate"><a class="ref-name" href="#std-buf-truncate">std.buf.truncate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L68" target="_blank" rel="noopener" title="std.buf.truncate on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.buf.truncate<T>(mut b: buf<T>, len: u64)
```

Keeps the first `len` items and drops the rest, in place and without allocating for heap
buffers (a static `cap == 0` buffer of owning elements truncated to `len > 0` copies its kept
prefix; `len == 0` resets to empty without allocating). A `len` at or past the
current length changes nothing. This is how a frame reuses one buffer every render:
`std.buf.truncate<ui.Node>(mut nodes, 0)` then push the new frame.

<div class="ref-item" id="std-buf-try_push"><a class="ref-name" href="#std-buf-try_push">std.buf.try_push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood#L28" target="_blank" rel="noopener" title="std.buf.try_push on GitHub">std/vec.blood ↗</a></div>

```blood sig
pub fn std.buf.try_push<T: ?Discard>(mut b: buf<T>, move x: T) -> std.Result<(), T>
```

Appends `x` without growing or copying on write `b` itself when it has spare capacity,
returning `Ok { value: () }`; otherwise (full, empty with zero capacity, or backed by static
storage) leaves `b` unchanged and returns `Err { error: x }` intact without allocating.
Obtaining mutable access through an indexed projection into a statically backed outer buffer
still copies that outer container on write, even on `Err`. Allocators may round reserved
capacity up past the requested count; because spare capacity depends on host allocator state,
this call is non-deterministic (staged `const` initializers and native compile-time evaluation reject both direct and indirect calls, and tests reaching it are not cached).


## Trait implementations

<p class="ref-impls"><code id="std-Default_for_Vec">impl&lt;T: ?Discard> std.Default for std.Vec&lt;T></code> <code id="std-Default_for_VecDeque">impl&lt;T> std.Default for std.VecDeque&lt;T></code> <code id="std-Eq_for_buf_T">impl&lt;T: std.Eq + ?Discard> std.Eq for buf&lt;T></code> <code id="std-Eq_for_Vec">impl&lt;T: std.Eq + ?Discard> std.Eq for std.Vec&lt;T></code> <code id="std-Hash_for_Vec">impl&lt;T: std.Hash + ?Discard> std.Hash for std.Vec&lt;T></code> <code id="std-Ord_for_Vec">impl&lt;T: std.Ord + ?Discard> std.Ord for std.Vec&lt;T></code> <code id="std-Show_for_Vec">impl&lt;T: std.Show + ?Discard> std.Show for std.Vec&lt;T></code></p>


## Files

| File | Items |
|---|---|
| [std/vec.blood](https://github.com/anomalyco/blood/blob/v0.0.27/std/vec.blood) | 86 |
| [std/vec/deque.blood](https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/deque.blood) | 14 |
| [std/vec/find.blood](https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/find.blood) | 4 |
| [std/vec/non_empty.blood](https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/non_empty.blood) | 20 |
| [std/vec/ops.blood](https://github.com/anomalyco/blood/blob/v0.0.27/std/vec/ops.blood) | 4 |

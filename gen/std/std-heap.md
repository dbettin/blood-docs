---
title: std/heap
description: BinaryHeap, a priority queue.
---

`std/heap` has 18 public items in blood 0.0.25. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="std-BinaryHeap"><a class="ref-name" href="#std-BinaryHeap">std.BinaryHeap</a><a class="ref-of" href="#of-std-BinaryHeap">14 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/heap/binary_heap.blood#L57" target="_blank" rel="noopener" title="std.BinaryHeap on GitHub">std/heap/binary_heap.blood ↗</a></div>

```blood sig
pub struct std.BinaryHeap<T>
```

A priority queue implemented as an implicit 4-ary max-heap backed by `Vec<T>`.

The greatest element according to [`std.Ord`](std-num.html#std-Ord) stays at index `0` and is inspected in `O(1)`
via [`std.BinaryHeap.peek_view`](std-heap.html#std-BinaryHeap-peek_view) or [`std.BinaryHeap.peek_cloned`](std-heap.html#std-BinaryHeap-peek_cloned). For a min-heap, store
[`std.Reverse`](std-heap.html#std-Reverse) values (`std.BinaryHeap<std.Reverse<T>>`).

- Elements are stored densely with no `Option<T>`, `Copy`, `Clone`, `Default`, or `Storable`
  bound on the struct or core mutators; structural `.clone()` follows `Vec<T>` directly when
  `T: Clone`.
- `push`, `pop`, and `replace_top` shift elements along a single root-to-leaf path of height
  at most `ceil(log4 n)` (for `n >= 1`) with one move per level (no redundant swaps and no element clones).
- `cap` tracks the logical capacity in elements (`0` when empty and unreserved, otherwise
  rounded with `std.rt.buf_cap` on growth, or initialized to `xs.len()` by
  [`std.BinaryHeap.from_vec`](std-heap.html#std-BinaryHeap-from_vec), leaving any spare capacity in `xs` untracked). Pushing
  up to `capacity()` on an uncloned heap performs zero allocations.

<div class="ref-members" id="of-std-BinaryHeap">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-BinaryHeap-capacity" data-of="std.BinaryHeap"><a class="ref-name" href="#std-BinaryHeap-capacity">std.BinaryHeap.capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/heap/binary_heap.blood#L269" target="_blank" rel="noopener" title="std.BinaryHeap.capacity on GitHub">std/heap/binary_heap.blood ↗</a></div>

```blood sig
pub fn std.BinaryHeap.capacity<T>(h: std.BinaryHeap<T>) -> u64
```

The tracked capacity in items, always `>= len()`. Pushing up to this count on an uncloned
heap (or after [`std.BinaryHeap.clear`](std-heap.html#std-BinaryHeap-clear)) performs no allocation.

<div class="ref-item" id="std-BinaryHeap-clear" data-of="std.BinaryHeap"><a class="ref-name" href="#std-BinaryHeap-clear">std.BinaryHeap.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/heap/binary_heap.blood#L347" target="_blank" rel="noopener" title="std.BinaryHeap.clear on GitHub">std/heap/binary_heap.blood ↗</a></div>

```blood sig
pub fn std.BinaryHeap.clear<T>(mut h: std.BinaryHeap<T>)
```

Removes every item while keeping `capacity()` and retaining (or, after a shrink-on-clone,
restoring) its reserved backing storage. An empty zero-capacity heap allocates nothing.

<div class="ref-item" id="std-BinaryHeap-from_vec" data-of="std.BinaryHeap"><a class="ref-name" href="#std-BinaryHeap-from_vec">std.BinaryHeap.from_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/heap/binary_heap.blood#L238" target="_blank" rel="noopener" title="std.BinaryHeap.from_vec on GitHub">std/heap/binary_heap.blood ↗</a></div>

```blood sig
pub fn std.BinaryHeap.from_vec<T: Ord>(move xs: Vec<T>) -> std.BinaryHeap<T>
```

Turns `xs` into a max-heap in place using Floyd's `O(n)` bottom-up heapify, with zero
element clones and no allocation. Records `xs.len()` as the initial `capacity()`.

<div class="ref-item" id="std-BinaryHeap-into_sorted_vec" data-of="std.BinaryHeap"><a class="ref-name" href="#std-BinaryHeap-into_sorted_vec">std.BinaryHeap.into_sorted_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/heap/binary_heap.blood#L359" target="_blank" rel="noopener" title="std.BinaryHeap.into_sorted_vec on GitHub">std/heap/binary_heap.blood ↗</a></div>

```blood sig
pub fn std.BinaryHeap.into_sorted_vec<T: Ord>(move h: std.BinaryHeap<T>) -> Vec<T>
```

Consumes `h` and returns its items sorted in ascending order (for a `std.Reverse<T>` heap,
ascending in `Reverse`, i.e. descending in `T`) via `O(n log n)` in-place heapsort with no
allocation or element clones.

<div class="ref-item" id="std-BinaryHeap-into_vec" data-of="std.BinaryHeap"><a class="ref-name" href="#std-BinaryHeap-into_vec">std.BinaryHeap.into_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/heap/binary_heap.blood#L386" target="_blank" rel="noopener" title="std.BinaryHeap.into_vec on GitHub">std/heap/binary_heap.blood ↗</a></div>

```blood sig
pub fn std.BinaryHeap.into_vec<T>(move h: std.BinaryHeap<T>) -> Vec<T>
```

Consumes `h` and returns the underlying `Vec<T>` in arbitrary heap order in `O(1)` time.

<div class="ref-item" id="std-BinaryHeap-is_empty" data-of="std.BinaryHeap"><a class="ref-name" href="#std-BinaryHeap-is_empty">std.BinaryHeap.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/heap/binary_heap.blood#L262" target="_blank" rel="noopener" title="std.BinaryHeap.is_empty on GitHub">std/heap/binary_heap.blood ↗</a></div>

```blood sig
pub fn std.BinaryHeap.is_empty<T>(h: std.BinaryHeap<T>) -> bool
```

Whether the heap currently holds zero items.

<div class="ref-item" id="std-BinaryHeap-len" data-of="std.BinaryHeap"><a class="ref-name" href="#std-BinaryHeap-len">std.BinaryHeap.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/heap/binary_heap.blood#L256" target="_blank" rel="noopener" title="std.BinaryHeap.len on GitHub">std/heap/binary_heap.blood ↗</a></div>

```blood sig
pub fn std.BinaryHeap.len<T>(h: std.BinaryHeap<T>) -> u64
```

The number of items currently stored in the heap.

<div class="ref-item" id="std-BinaryHeap-new" data-of="std.BinaryHeap"><a class="ref-name" href="#std-BinaryHeap-new">std.BinaryHeap.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/heap/binary_heap.blood#L220" target="_blank" rel="noopener" title="std.BinaryHeap.new on GitHub">std/heap/binary_heap.blood ↗</a></div>

```blood sig
pub fn std.BinaryHeap.new<T>() -> std.BinaryHeap<T>
```

An empty heap with zero capacity; allocates nothing until the first push.

<div class="ref-item" id="std-BinaryHeap-peek_cloned" data-of="std.BinaryHeap"><a class="ref-name" href="#std-BinaryHeap-peek_cloned">std.BinaryHeap.peek_cloned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/heap/binary_heap.blood#L282" target="_blank" rel="noopener" title="std.BinaryHeap.peek_cloned on GitHub">std/heap/binary_heap.blood ↗</a></div>

```blood sig
pub fn std.BinaryHeap.peek_cloned<T: Clone>(h: std.BinaryHeap<T>) -> Option<T>
```

Returns an owned clone of the greatest item, or `None` when empty. Use
[`std.BinaryHeap.peek_view`](std-heap.html#std-BinaryHeap-peek_view) to inspect the top without cloning.

<div class="ref-item" id="std-BinaryHeap-peek_view" data-of="std.BinaryHeap"><a class="ref-name" href="#std-BinaryHeap-peek_view">std.BinaryHeap.peek_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/heap/binary_heap.blood#L275" target="_blank" rel="noopener" title="std.BinaryHeap.peek_view on GitHub">std/heap/binary_heap.blood ↗</a></div>

```blood sig
pub fn std.BinaryHeap.peek_view<T>(h: std.BinaryHeap<T>) -> Option<view T>
```

Borrows the greatest item in place as `view T` without copying, or `None` when empty.

<div class="ref-item" id="std-BinaryHeap-pop" data-of="std.BinaryHeap"><a class="ref-name" href="#std-BinaryHeap-pop">std.BinaryHeap.pop</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/heap/binary_heap.blood#L309" target="_blank" rel="noopener" title="std.BinaryHeap.pop on GitHub">std/heap/binary_heap.blood ↗</a></div>

```blood sig
pub fn std.BinaryHeap.pop<T: Ord>(mut h: std.BinaryHeap<T>) -> Option<T>
```

Removes and returns the greatest item in `O(log n)` time, or `None` when empty, with zero
element clones.

<div class="ref-item" id="std-BinaryHeap-push" data-of="std.BinaryHeap"><a class="ref-name" href="#std-BinaryHeap-push">std.BinaryHeap.push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/heap/binary_heap.blood#L290" target="_blank" rel="noopener" title="std.BinaryHeap.push on GitHub">std/heap/binary_heap.blood ↗</a></div>

```blood sig
pub fn std.BinaryHeap.push<T: Ord>(mut h: std.BinaryHeap<T>, move x: T)
```

Inserts `x` into the heap in `O(log n)` time using hole-sifting (one store per promoted
ancestor along the root-to-leaf path, avoiding redundant swaps and element clones).

<div class="ref-item" id="std-BinaryHeap-replace_top" data-of="std.BinaryHeap"><a class="ref-name" href="#std-BinaryHeap-replace_top">std.BinaryHeap.replace_top</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/heap/binary_heap.blood#L321" target="_blank" rel="noopener" title="std.BinaryHeap.replace_top on GitHub">std/heap/binary_heap.blood ↗</a></div>

```blood sig
pub fn std.BinaryHeap.replace_top<T: Ord>(mut h: std.BinaryHeap<T>, move x: T) -> Option<T>
```

Replaces the greatest item with `x` and restores heap order in a single `O(log n)`
sift-down, returning the previous maximum without allocating or cloning. When `h` is empty,
inserts `x` as the sole item and returns `None`.

<div class="ref-item" id="std-BinaryHeap-with_capacity" data-of="std.BinaryHeap"><a class="ref-name" href="#std-BinaryHeap-with_capacity">std.BinaryHeap.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/heap/binary_heap.blood#L227" target="_blank" rel="noopener" title="std.BinaryHeap.with_capacity on GitHub">std/heap/binary_heap.blood ↗</a></div>

```blood sig
pub fn std.BinaryHeap.with_capacity<T>(n: u64) -> std.BinaryHeap<T>
```

An empty heap with room for at least `n` items (rounded up with `std.rt.buf_cap`). Passing
`0` allocates nothing, matching [`std.BinaryHeap.new`](std-heap.html#std-BinaryHeap-new).

</div>

<div class="ref-item" id="std-Reverse"><a class="ref-name" href="#std-Reverse">std.Reverse</a><a class="ref-of" href="#of-std-Reverse">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/heap/binary_heap.blood#L12" target="_blank" rel="noopener" title="std.Reverse on GitHub">std/heap/binary_heap.blood ↗</a></div>

```blood sig
pub struct std.Reverse<T> { value: T }
```

Wrapper that reverses the [`std.Ord`](std-num.html#std-Ord) order of `T`. Store `std.Reverse<T>` in a
[`std.BinaryHeap`](std-heap.html#std-BinaryHeap) to get a min-heap (or pass it to a sort) with zero code duplication and
no runtime branch in sifting. Unordered values such as floating-point `NaN` stay unordered.

- `value: T`: The wrapped value.

<div class="ref-members" id="of-std-Reverse">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-Reverse-into_inner" data-of="std.Reverse"><a class="ref-name" href="#std-Reverse-into_inner">std.Reverse.into_inner</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/heap/binary_heap.blood#L25" target="_blank" rel="noopener" title="std.Reverse.into_inner on GitHub">std/heap/binary_heap.blood ↗</a></div>

```blood sig
pub fn std.Reverse.into_inner<T>(move r: std.Reverse<T>) -> T
```

Consumes `r` and returns its wrapped value without copying.

<div class="ref-item" id="std-Reverse-new" data-of="std.Reverse"><a class="ref-name" href="#std-Reverse-new">std.Reverse.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/heap/binary_heap.blood#L19" target="_blank" rel="noopener" title="std.Reverse.new on GitHub">std/heap/binary_heap.blood ↗</a></div>

```blood sig
pub fn std.Reverse.new<T>(move value: T) -> std.Reverse<T>
```

Wraps `value` so its [`std.Ord`](std-num.html#std-Ord) ordering is reversed, moving it in without copying.

</div>


## Trait implementations

<p class="ref-impls"><code id="std-Default_for_BinaryHeap">impl&lt;T> Default for std.BinaryHeap&lt;T></code> <code id="std-Default_for_Reverse">impl&lt;T> Default for std.Reverse&lt;T></code> <code id="std-Eq_for_Reverse">impl&lt;T> Eq for std.Reverse&lt;T></code> <code id="std-Hash_for_Reverse">impl&lt;T> Hash for std.Reverse&lt;T></code> <code id="std-Ord_for_Reverse">impl&lt;T: Ord> Ord for std.Reverse&lt;T></code> <code id="std-Show_for_Reverse">impl&lt;T> Show for std.Reverse&lt;T></code></p>


## Files

| File | Items |
|---|---|
| [std/heap/binary_heap.blood](https://github.com/anomalyco/blood/blob/v0.0.25/std/heap/binary_heap.blood) | 18 |

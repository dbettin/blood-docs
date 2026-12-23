---
title: std/heap
description: BinaryHeap, a priority queue. 18 public items, generated from blood's own signatures and doc comments.
---

Generated with `blood map --sig --docs` from blood 0.0.19. Parameters borrow unless the signature says `mut` or `move`. Look one up offline with `blood show --docs NAME`.

| File | Items |
|---|---|
| [std/heap/binary_heap.blood](#std-heap-binary-heap-blood) | 18 |

## std/heap/binary_heap.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-BinaryHeap"><a class="ref-name" href="#std-BinaryHeap">std.BinaryHeap</a></div>

```blood sig
pub struct std.BinaryHeap<T>
```

A priority queue implemented as an implicit 4-ary max-heap backed by `Vec<T>`.

<div class="ref-item" id="std-Reverse"><a class="ref-name" href="#std-Reverse">std.Reverse</a></div>

```blood sig
pub struct std.Reverse<T>
```

Wrapper that reverses the [`std.Ord`](std-num.html#std-Ord) order of `T`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-BinaryHeap-capacity"><a class="ref-name" href="#std-BinaryHeap-capacity">std.BinaryHeap.capacity</a></div>

```blood sig
pub fn std.BinaryHeap.capacity<T>(h: std.BinaryHeap<T>) -> u64
```

The tracked capacity in items, always `>= len()`.

<div class="ref-item" id="std-BinaryHeap-clear"><a class="ref-name" href="#std-BinaryHeap-clear">std.BinaryHeap.clear</a></div>

```blood sig
pub fn std.BinaryHeap.clear<T>(mut h: std.BinaryHeap<T>)
```

Removes every item while keeping `capacity()` and retaining (or, after a shrink-on-clone, restoring) its reserved backing storage.

<div class="ref-item" id="std-BinaryHeap-from_vec"><a class="ref-name" href="#std-BinaryHeap-from_vec">std.BinaryHeap.from_vec</a></div>

```blood sig
pub fn std.BinaryHeap.from_vec<T: Ord>(move xs: Vec<T>) -> std.BinaryHeap<T>
```

Turns `xs` into a max-heap in place using Floyd's `O(n)` bottom-up heapify, with zero element clones and no allocation.

<div class="ref-item" id="std-BinaryHeap-into_sorted_vec"><a class="ref-name" href="#std-BinaryHeap-into_sorted_vec">std.BinaryHeap.into_sorted_vec</a></div>

```blood sig
pub fn std.BinaryHeap.into_sorted_vec<T: Ord>(move h: std.BinaryHeap<T>) -> Vec<T>
```

Consumes `h` and returns its items sorted in ascending order (for a `std.Reverse<T>` heap, ascending in `Reverse`, i.e.

<div class="ref-item" id="std-BinaryHeap-into_vec"><a class="ref-name" href="#std-BinaryHeap-into_vec">std.BinaryHeap.into_vec</a></div>

```blood sig
pub fn std.BinaryHeap.into_vec<T>(move h: std.BinaryHeap<T>) -> Vec<T>
```

Consumes `h` and returns the underlying `Vec<T>` in arbitrary heap order in `O(1)` time.

<div class="ref-item" id="std-BinaryHeap-is_empty"><a class="ref-name" href="#std-BinaryHeap-is_empty">std.BinaryHeap.is_empty</a></div>

```blood sig
pub fn std.BinaryHeap.is_empty<T>(h: std.BinaryHeap<T>) -> bool
```

Whether the heap currently holds zero items.

<div class="ref-item" id="std-BinaryHeap-len"><a class="ref-name" href="#std-BinaryHeap-len">std.BinaryHeap.len</a></div>

```blood sig
pub fn std.BinaryHeap.len<T>(h: std.BinaryHeap<T>) -> u64
```

The number of items currently stored in the heap.

<div class="ref-item" id="std-BinaryHeap-new"><a class="ref-name" href="#std-BinaryHeap-new">std.BinaryHeap.new</a></div>

```blood sig
pub fn std.BinaryHeap.new<T>() -> std.BinaryHeap<T>
```

An empty heap with zero capacity; allocates nothing until the first push.

<div class="ref-item" id="std-BinaryHeap-peek_cloned"><a class="ref-name" href="#std-BinaryHeap-peek_cloned">std.BinaryHeap.peek_cloned</a></div>

```blood sig
pub fn std.BinaryHeap.peek_cloned<T: Clone>(h: std.BinaryHeap<T>) -> Option<T>
```

Returns an owned clone of the greatest item, or `None` when empty.

<div class="ref-item" id="std-BinaryHeap-peek_view"><a class="ref-name" href="#std-BinaryHeap-peek_view">std.BinaryHeap.peek_view</a></div>

```blood sig
pub fn std.BinaryHeap.peek_view<T>(h: std.BinaryHeap<T>) -> Option<view T>
```

Borrows the greatest item in place as `view T` without copying, or `None` when empty.

<div class="ref-item" id="std-BinaryHeap-pop"><a class="ref-name" href="#std-BinaryHeap-pop">std.BinaryHeap.pop</a></div>

```blood sig
pub fn std.BinaryHeap.pop<T: Ord>(mut h: std.BinaryHeap<T>) -> Option<T>
```

Removes and returns the greatest item in `O(log n)` time, or `None` when empty, with zero element clones.

<div class="ref-item" id="std-BinaryHeap-push"><a class="ref-name" href="#std-BinaryHeap-push">std.BinaryHeap.push</a></div>

```blood sig
pub fn std.BinaryHeap.push<T: Ord>(mut h: std.BinaryHeap<T>, move x: T)
```

Inserts `x` into the heap in `O(log n)` time using hole-sifting (one store per promoted ancestor along the root-to-leaf path, avoiding redundant swaps and element clones).

<div class="ref-item" id="std-BinaryHeap-replace_top"><a class="ref-name" href="#std-BinaryHeap-replace_top">std.BinaryHeap.replace_top</a></div>

```blood sig
pub fn std.BinaryHeap.replace_top<T: Ord>(mut h: std.BinaryHeap<T>, move x: T) -> Option<T>
```

Replaces the greatest item with `x` and restores heap order in a single `O(log n)` sift-down, returning the previous maximum without allocating or cloning.

<div class="ref-item" id="std-BinaryHeap-with_capacity"><a class="ref-name" href="#std-BinaryHeap-with_capacity">std.BinaryHeap.with_capacity</a></div>

```blood sig
pub fn std.BinaryHeap.with_capacity<T>(n: u64) -> std.BinaryHeap<T>
```

An empty heap with room for at least `n` items (rounded up with `std.rt.buf_cap`).

<div class="ref-item" id="std-Reverse-into_inner"><a class="ref-name" href="#std-Reverse-into_inner">std.Reverse.into_inner</a></div>

```blood sig
pub fn std.Reverse.into_inner<T>(move r: std.Reverse<T>) -> T
```

Consumes `r` and returns its wrapped value without copying.

<div class="ref-item" id="std-Reverse-new"><a class="ref-name" href="#std-Reverse-new">std.Reverse.new</a></div>

```blood sig
pub fn std.Reverse.new<T>(move value: T) -> std.Reverse<T>
```

Wraps `value` so its [`std.Ord`](std-num.html#std-Ord) ordering is reversed, moving it in without copying.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>impl&lt;T> Default for std.BinaryHeap&lt;T></code> <code>impl&lt;T> Default for std.Reverse&lt;T></code> <code>impl&lt;T> Eq for std.Reverse&lt;T></code> <code>impl&lt;T> Hash for std.Reverse&lt;T></code> <code>impl&lt;T: Ord> Ord for std.Reverse&lt;T></code> <code>impl&lt;T> Show for std.Reverse&lt;T></code></p>


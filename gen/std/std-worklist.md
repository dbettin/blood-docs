---
title: std/worklist
description: IdSet and dense ID worklists for graph algorithms. 21 public items, generated from blood's own signatures and doc comments.
---

Generated with `blood map --sig --docs` from blood 0.0.19. Parameters borrow unless the signature says `mut` or `move`. Look one up offline with `blood show --docs NAME`.

| File | Items |
|---|---|
| [std/worklist.blood](#std-worklist-blood) | 21 |

## std/worklist.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-IdSet"><a class="ref-name" href="#std-IdSet">std.IdSet</a></div>

```blood sig
pub struct std.IdSet
```

A set of `u32` IDs stored densely in a [`std.BitSet`](std-bit.html#std-BitSet) for `id < cap` and sparsely in a `std.Set<u32>` for `id >= cap`.

<div class="ref-item" id="std-Worklist"><a class="ref-name" href="#std-Worklist">std.Worklist</a></div>

```blood sig
pub struct std.Worklist
```

A deduplicated FIFO worklist of `u64` IDs for BFS and reachability traversals.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-IdSet-DEFAULT_CAP"><a class="ref-name" href="#std-IdSet-DEFAULT_CAP">std.IdSet.DEFAULT_CAP</a></div>

```blood sig
pub const std.IdSet.DEFAULT_CAP: u32
```

Default exclusive upper bound for dense bitset storage in [`std.IdSet`](std-worklist.html#std-IdSet) (`4096` IDs = `512` bytes when populated).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-IdSet-clear"><a class="ref-name" href="#std-IdSet-clear">std.IdSet.clear</a></div>

```blood sig
pub fn std.IdSet.clear(mut s: std.IdSet)
```

Removes every ID from `s` while retaining its dense threshold and backing capacity for reuse.

<div class="ref-item" id="std-IdSet-contains"><a class="ref-name" href="#std-IdSet-contains">std.IdSet.contains</a></div>

```blood sig
pub fn std.IdSet.contains(s: std.IdSet, id: u32) -> bool
```

Whether `id` is currently in `s` (`O(1)`).

<div class="ref-item" id="std-IdSet-insert"><a class="ref-name" href="#std-IdSet-insert">std.IdSet.insert</a></div>

```blood sig
pub fn std.IdSet.insert(mut s: std.IdSet, id: u32) -> bool
```

Inserts `id` into `s`, returning `true` iff `id` was not already present (matching `std.Set.insert`).

<div class="ref-item" id="std-IdSet-is_empty"><a class="ref-name" href="#std-IdSet-is_empty">std.IdSet.is_empty</a></div>

```blood sig
pub fn std.IdSet.is_empty(s: std.IdSet) -> bool
```

Whether `s` contains zero IDs (`O(1)`).

<div class="ref-item" id="std-IdSet-len"><a class="ref-name" href="#std-IdSet-len">std.IdSet.len</a></div>

```blood sig
pub fn std.IdSet.len(s: std.IdSet) -> u64
```

Number of distinct IDs in `s` (`O(dense words)` via [`std.BitSet.len`](std-bit.html#std-BitSet-len) plus `O(1)`).

<div class="ref-item" id="std-IdSet-new"><a class="ref-name" href="#std-IdSet-new">std.IdSet.new</a></div>

```blood sig
pub fn std.IdSet.new() -> std.IdSet
```

Creates an empty `IdSet` using [`std.IdSet.DEFAULT_CAP`](std-worklist.html#std-IdSet-DEFAULT_CAP) as its dense threshold.

<div class="ref-item" id="std-IdSet-remove"><a class="ref-name" href="#std-IdSet-remove">std.IdSet.remove</a></div>

```blood sig
pub fn std.IdSet.remove(mut s: std.IdSet, id: u32) -> bool
```

Removes `id` from `s`, returning `true` iff `id` was present.

<div class="ref-item" id="std-IdSet-with_dense_cap"><a class="ref-name" href="#std-IdSet-with_dense_cap">std.IdSet.with_dense_cap</a></div>

```blood sig
pub fn std.IdSet.with_dense_cap(cap: u32) -> std.IdSet
```

Creates an empty `IdSet` that stores `id < cap` in the dense bitset and `id >= cap` in the sparse set.

<div class="ref-item" id="std-Worklist-clear"><a class="ref-name" href="#std-Worklist-clear">std.Worklist.clear</a></div>

```blood sig
pub fn std.Worklist.clear(mut w: std.Worklist)
```

Clears both the queue and the seen set while retaining backing capacity for reuse across traversals.

<div class="ref-item" id="std-Worklist-has_seen"><a class="ref-name" href="#std-Worklist-has_seen">std.Worklist.has_seen</a></div>

```blood sig
pub fn std.Worklist.has_seen(w: std.Worklist, id: u64) -> bool
```

Whether `id` has been pushed or marked seen since creation or the last [`std.Worklist.clear`](std-worklist.html#std-Worklist-clear) (including IDs that have already been popped).

<div class="ref-item" id="std-Worklist-is_empty"><a class="ref-name" href="#std-Worklist-is_empty">std.Worklist.is_empty</a></div>

```blood sig
pub fn std.Worklist.is_empty(w: std.Worklist) -> bool
```

Whether the queue has no remaining items (`O(1)`).

<div class="ref-item" id="std-Worklist-len"><a class="ref-name" href="#std-Worklist-len">std.Worklist.len</a></div>

```blood sig
pub fn std.Worklist.len(w: std.Worklist) -> u64
```

Number of items currently waiting in the queue (not counting popped or `mark_seen`-only IDs).

<div class="ref-item" id="std-Worklist-mark_seen"><a class="ref-name" href="#std-Worklist-mark_seen">std.Worklist.mark_seen</a></div>

```blood sig
pub fn std.Worklist.mark_seen(mut w: std.Worklist, id: u64) -> bool
```

Marks `id` seen without enqueueing it, returning `true` iff `id` was not already seen.

<div class="ref-item" id="std-Worklist-new"><a class="ref-name" href="#std-Worklist-new">std.Worklist.new</a></div>

```blood sig
pub fn std.Worklist.new() -> std.Worklist
```

Creates an empty `Worklist` without allocating until the first push or mark.

<div class="ref-item" id="std-Worklist-pop"><a class="ref-name" href="#std-Worklist-pop">std.Worklist.pop</a></div>

```blood sig
pub fn std.Worklist.pop(mut w: std.Worklist) -> std.Option<u64>
```

Removes and returns the oldest queued ID, or `std.Option.None` when the queue is empty.

<div class="ref-item" id="std-Worklist-push"><a class="ref-name" href="#std-Worklist-push">std.Worklist.push</a></div>

```blood sig
pub fn std.Worklist.push(mut w: std.Worklist, id: u64) -> bool
```

Marks `id` seen and appends it to the back of the queue iff it has not been seen yet.

<div class="ref-item" id="std-Worklist-seen_len"><a class="ref-name" href="#std-Worklist-seen_len">std.Worklist.seen_len</a></div>

```blood sig
pub fn std.Worklist.seen_len(w: std.Worklist) -> u64
```

Total number of distinct IDs ever seen since creation or the last [`std.Worklist.clear`](std-worklist.html#std-Worklist-clear).

<div class="ref-item" id="std-Worklist-with_capacity"><a class="ref-name" href="#std-Worklist-with_capacity">std.Worklist.with_capacity</a></div>

```blood sig
pub fn std.Worklist.with_capacity(cap: u64) -> std.Worklist
```

Creates an empty `Worklist` sized for roughly `cap` IDs.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Default for std.IdSet</code> <code>std.Default for std.Worklist</code></p>


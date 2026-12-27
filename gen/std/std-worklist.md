---
title: std/worklist
description: IdSet and dense ID worklists for graph algorithms.
---

`std/worklist` has 21 public items in blood 0.0.25. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="std-IdSet"><a class="ref-name" href="#std-IdSet">std.IdSet</a><a class="ref-of" href="#of-std-IdSet">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/worklist.blood#L120" target="_blank" rel="noopener" title="std.IdSet on GitHub">std/worklist.blood ↗</a></div>

```blood sig
pub struct std.IdSet
```

A set of `u32` IDs stored densely in a [`std.BitSet`](std-bit.html#std-BitSet) for `id < cap` and sparsely in a
`std.Set<u32>` for `id >= cap`.

Dense IDs pack `64` per `u64` word (`8x` tighter than `buf<bool>`), while sparse or sentinel
IDs up to `std.u32.MAX` never force a giant bitset allocation.

<div class="ref-members" id="of-std-IdSet">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-IdSet-clear" data-of="std.IdSet"><a class="ref-name" href="#std-IdSet-clear">std.IdSet.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/worklist.blood#L185" target="_blank" rel="noopener" title="std.IdSet.clear on GitHub">std/worklist.blood ↗</a></div>

```blood sig
pub fn std.IdSet.clear(mut s: std.IdSet)
```

Removes every ID from `s` while retaining its dense threshold and backing capacity for reuse.

<div class="ref-item" id="std-IdSet-contains" data-of="std.IdSet"><a class="ref-name" href="#std-IdSet-contains">std.IdSet.contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/worklist.blood#L154" target="_blank" rel="noopener" title="std.IdSet.contains on GitHub">std/worklist.blood ↗</a></div>

```blood sig
pub fn std.IdSet.contains(s: std.IdSet, id: u32) -> bool
```

Whether `id` is currently in `s` (`O(1)`).

<div class="ref-item" id="std-IdSet-insert" data-of="std.IdSet"><a class="ref-name" href="#std-IdSet-insert">std.IdSet.insert</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/worklist.blood#L161" target="_blank" rel="noopener" title="std.IdSet.insert on GitHub">std/worklist.blood ↗</a></div>

```blood sig
pub fn std.IdSet.insert(mut s: std.IdSet, id: u32) -> bool
```

Inserts `id` into `s`, returning `true` iff `id` was not already present (matching
`std.Set.insert`).

<div class="ref-item" id="std-IdSet-is_empty" data-of="std.IdSet"><a class="ref-name" href="#std-IdSet-is_empty">std.IdSet.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/worklist.blood#L179" target="_blank" rel="noopener" title="std.IdSet.is_empty on GitHub">std/worklist.blood ↗</a></div>

```blood sig
pub fn std.IdSet.is_empty(s: std.IdSet) -> bool
```

Whether `s` contains zero IDs (`O(1)`).

<div class="ref-item" id="std-IdSet-len" data-of="std.IdSet"><a class="ref-name" href="#std-IdSet-len">std.IdSet.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/worklist.blood#L173" target="_blank" rel="noopener" title="std.IdSet.len on GitHub">std/worklist.blood ↗</a></div>

```blood sig
pub fn std.IdSet.len(s: std.IdSet) -> u64
```

Number of distinct IDs in `s` (`O(1)`).

<div class="ref-item" id="std-IdSet-new" data-of="std.IdSet"><a class="ref-name" href="#std-IdSet-new">std.IdSet.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/worklist.blood#L131" target="_blank" rel="noopener" title="std.IdSet.new on GitHub">std/worklist.blood ↗</a></div>

```blood sig
pub fn std.IdSet.new() -> std.IdSet
```

Creates an empty `IdSet` using [`std.IdSet.DEFAULT_CAP`](std-worklist.html#std-IdSet-DEFAULT_CAP) as its dense threshold.
Allocates nothing until the first insert.

<div class="ref-item" id="std-IdSet-remove" data-of="std.IdSet"><a class="ref-name" href="#std-IdSet-remove">std.IdSet.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/worklist.blood#L167" target="_blank" rel="noopener" title="std.IdSet.remove on GitHub">std/worklist.blood ↗</a></div>

```blood sig
pub fn std.IdSet.remove(mut s: std.IdSet, id: u32) -> bool
```

Removes `id` from `s`, returning `true` iff `id` was present.

<div class="ref-item" id="std-IdSet-with_dense_cap" data-of="std.IdSet"><a class="ref-name" href="#std-IdSet-with_dense_cap">std.IdSet.with_dense_cap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/worklist.blood#L145" target="_blank" rel="noopener" title="std.IdSet.with_dense_cap on GitHub">std/worklist.blood ↗</a></div>

```blood sig
pub fn std.IdSet.with_dense_cap(cap: u32) -> std.IdSet
```

Creates an empty `IdSet` that stores `id < cap` in the dense bitset and `id >= cap` in the
sparse set.

`cap` is clamped to [`std.BitSet.MAX_BITS`](std-bit.html#std-BitSet-MAX_BITS) (`1_073_741_824`) so no dense insert can ever
exceed the bitset ceiling, and eager bitset pre-reservation is clamped to
`min(cap, std.IdSet.DEFAULT_CAP)` so large thresholds grow lazily instead of allocating
`cap / 8` bytes up front. Passing `0` yields a pure sparse set with no allocation.

</div>

<div class="ref-item" id="std-Worklist"><a class="ref-name" href="#std-Worklist">std.Worklist</a><a class="ref-of" href="#of-std-Worklist">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/worklist.blood#L208" target="_blank" rel="noopener" title="std.Worklist on GitHub">std/worklist.blood ↗</a></div>

```blood sig
pub struct std.Worklist
```

A deduplicated FIFO worklist of `u64` IDs for BFS and reachability traversals.

Deduplication is **ever-seen** since creation or the last [`std.Worklist.clear`](std-worklist.html#std-Worklist-clear): calling
[`std.Worklist.push`](std-worklist.html#std-Worklist-push) marks an ID seen and enqueues it at the back only if it has not been
pushed or passed to [`std.Worklist.mark_seen`](std-worklist.html#std-Worklist-mark_seen) before. Popping an ID does not remove it from
the seen set, so cyclic graphs terminate without revisiting nodes; call
[`std.Worklist.clear`](std-worklist.html#std-Worklist-clear) to reset both the queue and the seen set while reusing allocations.

Backed by [`std.VecDeque`](std-vec.html#std-VecDeque) plus the shared dense-or-sparse seen set (bit-packed below the
dense threshold, spilling to `std.Set<u64>` at or above it), so sparse IDs up to
`std.u64.MAX` never allocate a giant bitset.

<div class="ref-members" id="of-std-Worklist">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-Worklist-clear" data-of="std.Worklist"><a class="ref-name" href="#std-Worklist-clear">std.Worklist.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/worklist.blood#L292" target="_blank" rel="noopener" title="std.Worklist.clear on GitHub">std/worklist.blood ↗</a></div>

```blood sig
pub fn std.Worklist.clear(mut w: std.Worklist)
```

Clears both the queue and the seen set while retaining backing capacity for reuse across
traversals. Previously seen IDs can be pushed again after `clear`.

<div class="ref-item" id="std-Worklist-has_seen" data-of="std.Worklist"><a class="ref-name" href="#std-Worklist-has_seen">std.Worklist.has_seen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/worklist.blood#L259" target="_blank" rel="noopener" title="std.Worklist.has_seen on GitHub">std/worklist.blood ↗</a></div>

```blood sig
pub fn std.Worklist.has_seen(w: std.Worklist, id: u64) -> bool
```

Whether `id` has been pushed or marked seen since creation or the last [`std.Worklist.clear`](std-worklist.html#std-Worklist-clear)
(including IDs that have already been popped).

<div class="ref-item" id="std-Worklist-is_empty" data-of="std.Worklist"><a class="ref-name" href="#std-Worklist-is_empty">std.Worklist.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/worklist.blood#L285" target="_blank" rel="noopener" title="std.Worklist.is_empty on GitHub">std/worklist.blood ↗</a></div>

```blood sig
pub fn std.Worklist.is_empty(w: std.Worklist) -> bool
```

Whether the queue has no remaining items (`O(1)`). May be `true` while [`std.Worklist.seen_len`](std-worklist.html#std-Worklist-seen_len)
is non-zero after draining or calling [`std.Worklist.mark_seen`](std-worklist.html#std-Worklist-mark_seen).

<div class="ref-item" id="std-Worklist-len" data-of="std.Worklist"><a class="ref-name" href="#std-Worklist-len">std.Worklist.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/worklist.blood#L272" target="_blank" rel="noopener" title="std.Worklist.len on GitHub">std/worklist.blood ↗</a></div>

```blood sig
pub fn std.Worklist.len(w: std.Worklist) -> u64
```

Number of items currently waiting in the queue (not counting popped or `mark_seen`-only IDs).

<div class="ref-item" id="std-Worklist-mark_seen" data-of="std.Worklist"><a class="ref-name" href="#std-Worklist-mark_seen">std.Worklist.mark_seen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/worklist.blood#L266" target="_blank" rel="noopener" title="std.Worklist.mark_seen on GitHub">std/worklist.blood ↗</a></div>

```blood sig
pub fn std.Worklist.mark_seen(mut w: std.Worklist, id: u64) -> bool
```

Marks `id` seen without enqueueing it, returning `true` iff `id` was not already seen.
Useful for pre-excluding nodes before a traversal starts.

<div class="ref-item" id="std-Worklist-new" data-of="std.Worklist"><a class="ref-name" href="#std-Worklist-new">std.Worklist.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/worklist.blood#L215" target="_blank" rel="noopener" title="std.Worklist.new on GitHub">std/worklist.blood ↗</a></div>

```blood sig
pub fn std.Worklist.new() -> std.Worklist
```

Creates an empty `Worklist` without allocating until the first push or mark.

<div class="ref-item" id="std-Worklist-pop" data-of="std.Worklist"><a class="ref-name" href="#std-Worklist-pop">std.Worklist.pop</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/worklist.blood#L252" target="_blank" rel="noopener" title="std.Worklist.pop on GitHub">std/worklist.blood ↗</a></div>

```blood sig
pub fn std.Worklist.pop(mut w: std.Worklist) -> std.Option<u64>
```

Removes and returns the oldest queued ID, or `std.Option.None` when the queue is empty.
Does not clear `id` from the seen set.

<div class="ref-item" id="std-Worklist-push" data-of="std.Worklist"><a class="ref-name" href="#std-Worklist-push">std.Worklist.push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/worklist.blood#L241" target="_blank" rel="noopener" title="std.Worklist.push on GitHub">std/worklist.blood ↗</a></div>

```blood sig
pub fn std.Worklist.push(mut w: std.Worklist, id: u64) -> bool
```

Marks `id` seen and appends it to the back of the queue iff it has not been seen yet.
Returns `true` iff `id` was newly queued.

<div class="ref-item" id="std-Worklist-seen_len" data-of="std.Worklist"><a class="ref-name" href="#std-Worklist-seen_len">std.Worklist.seen_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/worklist.blood#L278" target="_blank" rel="noopener" title="std.Worklist.seen_len on GitHub">std/worklist.blood ↗</a></div>

```blood sig
pub fn std.Worklist.seen_len(w: std.Worklist) -> u64
```

Total number of distinct IDs ever seen since creation or the last [`std.Worklist.clear`](std-worklist.html#std-Worklist-clear).

<div class="ref-item" id="std-Worklist-with_capacity" data-of="std.Worklist"><a class="ref-name" href="#std-Worklist-with_capacity">std.Worklist.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/worklist.blood#L229" target="_blank" rel="noopener" title="std.Worklist.with_capacity on GitHub">std/worklist.blood ↗</a></div>

```blood sig
pub fn std.Worklist.with_capacity(cap: u64) -> std.Worklist
```

Creates an empty `Worklist` sized for roughly `cap` IDs.

Eager pre-reservation for both the queue and the dense seen bitset is clamped to
`min(cap, 4096)` so huge or untrusted capacities never trap or allocate eagerly. IDs below
`clamp(cap, 4096, std.BitSet.MAX_BITS)` stay in the dense bitset and larger IDs spill to
`std.Set<u64>`. Passing `0` allocates nothing, matching [`std.Worklist.new`](std-worklist.html#std-Worklist-new).

</div>


## Constants

<div class="ref-item" id="std-IdSet-DEFAULT_CAP"><a class="ref-name" href="#std-IdSet-DEFAULT_CAP">std.IdSet.DEFAULT_CAP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/worklist.blood#L126" target="_blank" rel="noopener" title="std.IdSet.DEFAULT_CAP on GitHub">std/worklist.blood ↗</a></div>

```blood sig
pub const std.IdSet.DEFAULT_CAP: u32
```

Default exclusive upper bound for dense bitset storage in [`std.IdSet`](std-worklist.html#std-IdSet) (`4096` IDs = `512`
bytes when populated).


## Trait implementations

<p class="ref-impls"><code id="std-Default_for_IdSet">std.Default for std.IdSet</code> <code id="std-Default_for_Worklist">std.Default for std.Worklist</code></p>


## Files

| File | Items |
|---|---|
| [std/worklist.blood](https://github.com/anomalyco/blood/blob/v0.0.25/std/worklist.blood) | 21 |

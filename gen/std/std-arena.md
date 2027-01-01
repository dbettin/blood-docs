---
title: std/arena
description: std.mem.Arena: scratch memory freed all at once when a provide block ends.
---

`std/arena` has 43 public items in blood 0.0.30. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Traits

<div class="ref-item" id="std-arena-Ordinal"><a class="ref-name" href="#std-arena-Ordinal">std.arena.Ordinal</a><a class="ref-of" href="#of-std-arena-Ordinal">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L23" target="_blank" rel="noopener" title="std.arena.Ordinal on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub trait std.arena.Ordinal
```

Dense table coordinate convertible to and from a zero-based `u64` index.

Derive with `@derive(std.arena.Ordinal)` on any non-linear single-field struct wrapping
`u8`, `u16`, `u32`, `u64`, or a non-generic refinement of one (such as `NonMaxU32`), or on
any non-linear fieldless enum with at least one variant (phantom type parameters are allowed
and receive no `Ordinal` bound).

<div class="ref-members" id="of-std-arena-Ordinal">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-arena-Ordinal-index" data-of="std.arena.Ordinal"><a class="ref-name" href="#std-arena-Ordinal-index">std.arena.Ordinal.index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L25" target="_blank" rel="noopener" title="std.arena.Ordinal.index on GitHub">std/arena.blood ↗</a></div>

```blood sig
fn std.arena.Ordinal.index(id: Self) -> u64
```

<div class="ref-item" id="std-arena-Ordinal-of" data-of="std.arena.Ordinal"><a class="ref-name" href="#std-arena-Ordinal-of">std.arena.Ordinal.of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L24" target="_blank" rel="noopener" title="std.arena.Ordinal.of on GitHub">std/arena.blood ↗</a></div>

```blood sig
fn std.arena.Ordinal.of(value: u64) -> Self from {}
```

</div>


## Structs

<div class="ref-item" id="std-arena-Arena"><a class="ref-name" href="#std-arena-Arena">std.arena.Arena</a><a class="ref-of" href="#of-std-arena-Arena">25 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L225" target="_blank" rel="noopener" title="std.arena.Arena on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub struct std.arena.Arena<Id, T>
```

Dense contiguous storage indexed strictly by a typed ordinal `Id`.

The backing `buf<T>` is private so callers cannot index it with raw integers or mix IDs from
two arenas.

<div class="ref-members" id="of-std-arena-Arena">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-arena-Arena-alloc" data-of="std.arena.Arena"><a class="ref-name" href="#std-arena-Arena-alloc">std.arena.Arena.alloc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L271" target="_blank" rel="noopener" title="std.arena.Arena.alloc on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.arena.Arena.alloc<Id: Ordinal, T>(mut a: Arena<Id, T>, move value: T) -> Id
```

Appends `value` to `a` and returns its freshly assigned typed `Id`.

`a` is a uniquely owned local here, so its buffer is uniquely referenced and the push grows in
place; nothing is copied out of the arena.

<div class="ref-item" id="std-arena-Arena-at" data-of="std.arena.Arena"><a class="ref-name" href="#std-arena-Arena-at">std.arena.Arena.at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L308" target="_blank" rel="noopener" title="std.arena.Arena.at on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.arena.Arena.at<Id: Ordinal, T: std.Clone>(a: Arena<Id, T>, id: Id) -> T
```

Direct read of `id`; traps `bounds_check` if `id` is outside `0..a.len()`.

<div class="ref-item" id="std-arena-Arena-at_view" data-of="std.arena.Arena"><a class="ref-name" href="#std-arena-Arena-at_view">std.arena.Arena.at_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L316" target="_blank" rel="noopener" title="std.arena.Arena.at_view on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.arena.Arena.at_view<I: Ordinal, T>(a: Arena<I, T>, id: I) -> view T from { a }
```

Direct borrow of the entry at `id` in place as `view T` without copying; traps `bounds_check`
if `id` is outside `0..a.len()`. Requires no `std.Clone` bound; pairs with `Arena.at` and
`Arena.get_view`.

<div class="ref-item" id="std-arena-Arena-clear" data-of="std.arena.Arena"><a class="ref-name" href="#std-arena-Arena-clear">std.arena.Arena.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L373" target="_blank" rel="noopener" title="std.arena.Arena.clear on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.arena.Arena.clear<Id, T>(mut a: Arena<Id, T>)
```

Removes every entry from `a` and keeps the backing block, so an arena cleared and refilled
each round allocates once (assign `Arena.new()` to release backing memory).

<div class="ref-item" id="std-arena-Arena-contains" data-of="std.arena.Arena"><a class="ref-name" href="#std-arena-Arena-contains">std.arena.Arena.contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L279" target="_blank" rel="noopener" title="std.arena.Arena.contains on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.arena.Arena.contains<Id: Ordinal, T>(a: Arena<Id, T>, id: Id) -> bool
```

Whether `id` lies within `0..a.len()`.

<div class="ref-item" id="std-arena-Arena-ensure_for" data-of="std.arena.Arena"><a class="ref-name" href="#std-arena-Arena-ensure_for">std.arena.Arena.ensure_for</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L362" target="_blank" rel="noopener" title="std.arena.Arena.ensure_for on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.arena.Arena.ensure_for<Id: Ordinal, T: std.Clone>(mut a: Arena<Id, T>, id: Id, fill: T)
```

Grows `a` with copies of `fill` until `id` is in bounds (convenient for compiler side tables).

<div class="ref-item" id="std-arena-Arena-filled" data-of="std.arena.Arena"><a class="ref-name" href="#std-arena-Arena-filled">std.arena.Arena.filled</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L243" target="_blank" rel="noopener" title="std.arena.Arena.filled on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.arena.Arena.filled<Id, T: std.Clone>(n: u64, move value: T) -> Arena<Id, T>
```

Creates an arena pre-filled with `n` copies of `value` (useful for side tables keyed by `Id`).

<div class="ref-item" id="std-arena-Arena-first_id" data-of="std.arena.Arena"><a class="ref-name" href="#std-arena-Arena-first_id">std.arena.Arena.first_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L389" target="_blank" rel="noopener" title="std.arena.Arena.first_id on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.arena.Arena.first_id<Id: Ordinal, T>(a: Arena<Id, T>) -> Option<Id>
```

The first valid `Id` (`Ordinal.of(0)`), or `None` if `a` is empty.

<div class="ref-item" id="std-arena-Arena-from_vec" data-of="std.arena.Arena"><a class="ref-name" href="#std-arena-Arena-from_vec">std.arena.Arena.from_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L248" target="_blank" rel="noopener" title="std.arena.Arena.from_vec on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.arena.Arena.from_vec<Id, T>(move vec: Vec<T>) -> Arena<Id, T>
```

Wraps an existing `std.Vec<T>` as a typed-ID arena without copying.

<div class="ref-item" id="std-arena-Arena-get" data-of="std.arena.Arena"><a class="ref-name" href="#std-arena-Arena-get">std.arena.Arena.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L285" target="_blank" rel="noopener" title="std.arena.Arena.get on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.arena.Arena.get<Id: Ordinal, T: std.Clone>(a: Arena<Id, T>, id: Id) -> Option<T>
```

Bounds-checked read of `id`, returning `None` when `id` is out of range.

<div class="ref-item" id="std-arena-Arena-get_view" data-of="std.arena.Arena"><a class="ref-name" href="#std-arena-Arena-get_view">std.arena.Arena.get_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L297" target="_blank" rel="noopener" title="std.arena.Arena.get_view on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.arena.Arena.get_view<Id: Ordinal, T>(a: Arena<Id, T>, id: Id) -> std.Option<view T>
```

Borrows the entry at `id` in place as `view T` without copying, or `None` when out of range.
Requires no `std.Clone` bound; matches [`std.Vec.get_view`](std-vec.html#std-Vec-get_view).

<div class="ref-item" id="std-arena-Arena-ids" data-of="std.arena.Arena"><a class="ref-name" href="#std-arena-Arena-ids">std.arena.Arena.ids</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L408" target="_blank" rel="noopener" title="std.arena.Arena.ids on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.arena.Arena.ids<Id: Ordinal, T>(a: Arena<Id, T>) -> Vec<Id>
```

Returns all valid `Id`s in `0..a.len()` in ascending ordinal order.

<div class="ref-item" id="std-arena-Arena-is_empty" data-of="std.arena.Arena"><a class="ref-name" href="#std-arena-Arena-is_empty">std.arena.Arena.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L262" target="_blank" rel="noopener" title="std.arena.Arena.is_empty on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.arena.Arena.is_empty<Id, T>(a: Arena<Id, T>) -> bool
```

Whether `a` contains no entries.

<div class="ref-item" id="std-arena-Arena-last_id" data-of="std.arena.Arena"><a class="ref-name" href="#std-arena-Arena-last_id">std.arena.Arena.last_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L398" target="_blank" rel="noopener" title="std.arena.Arena.last_id on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.arena.Arena.last_id<Id: Ordinal, T>(a: Arena<Id, T>) -> Option<Id>
```

The last valid `Id` (`Ordinal.of(len - 1)`), or `None` if `a` is empty.

<div class="ref-item" id="std-arena-Arena-len" data-of="std.arena.Arena"><a class="ref-name" href="#std-arena-Arena-len">std.arena.Arena.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L256" target="_blank" rel="noopener" title="std.arena.Arena.len on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.arena.Arena.len<Id, T>(a: Arena<Id, T>) -> u64
```

Number of entries currently stored in `a`.

<div class="ref-item" id="std-arena-Arena-new" data-of="std.arena.Arena"><a class="ref-name" href="#std-arena-Arena-new">std.arena.Arena.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L230" target="_blank" rel="noopener" title="std.arena.Arena.new on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.arena.Arena.new<Id, T>() -> Arena<Id, T>
```

Creates an empty arena whose first `alloc` returns `Ordinal.of(0)`.

<div class="ref-item" id="std-arena-Arena-next_id" data-of="std.arena.Arena"><a class="ref-name" href="#std-arena-Arena-next_id">std.arena.Arena.next_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L384" target="_blank" rel="noopener" title="std.arena.Arena.next_id on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.arena.Arena.next_id<Id: Ordinal, T>(a: Arena<Id, T>) -> Id
```

The `Id` that the next `alloc` call will return.

<div class="ref-item" id="std-arena-Arena-set" data-of="std.arena.Arena"><a class="ref-name" href="#std-arena-Arena-set">std.arena.Arena.set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L322" target="_blank" rel="noopener" title="std.arena.Arena.set on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.arena.Arena.set<Id: Ordinal, T>(mut a: Arena<Id, T>, id: Id, move value: T) fails { NotFound }
```

Bounds-checked replacement of the entry at `id`; fails `std.NotFound` if out of range.

<div class="ref-item" id="std-arena-Arena-set_at" data-of="std.arena.Arena"><a class="ref-name" href="#std-arena-Arena-set_at">std.arena.Arena.set_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L332" target="_blank" rel="noopener" title="std.arena.Arena.set_at on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.arena.Arena.set_at<Id: Ordinal, T>(mut a: Arena<Id, T>, id: Id, move value: T)
```

Direct replacement of the entry at `id`; traps `bounds_check` if out of range.

<div class="ref-item" id="std-arena-Arena-truncate" data-of="std.arena.Arena"><a class="ref-name" href="#std-arena-Arena-truncate">std.arena.Arena.truncate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L378" target="_blank" rel="noopener" title="std.arena.Arena.truncate on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.arena.Arena.truncate<Id, T>(mut a: Arena<Id, T>, len: u64)
```

Truncates `a` to at most `len` entries (no-op if `len >= a.len()`).

<div class="ref-item" id="std-arena-Arena-update" data-of="std.arena.Arena"><a class="ref-name" href="#std-arena-Arena-update">std.arena.Arena.update</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L338" target="_blank" rel="noopener" title="std.arena.Arena.update on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.arena.Arena.update<I: Ordinal, T>(mut a: Arena<I, T>, id: I, f: |mut T| -> () fails E) fails { NotFound, E }
```

Bounds-checked in-place update of the entry at `id` without cloning; fails `NotFound` if out
of range. Pairs with `Arena.set`.

<div class="ref-item" id="std-arena-Arena-update_at" data-of="std.arena.Arena"><a class="ref-name" href="#std-arena-Arena-update_at">std.arena.Arena.update_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L352" target="_blank" rel="noopener" title="std.arena.Arena.update_at on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.arena.Arena.update_at<I: Ordinal, T>(mut a: Arena<I, T>, id: I, f: |mut T| -> () fails E) fails E
```

Direct in-place update of the entry at `id` without cloning; traps `bounds_check` if out of
range. Pairs with `Arena.set_at`.

<div class="ref-item" id="std-arena-Arena-values" data-of="std.arena.Arena"><a class="ref-name" href="#std-arena-Arena-values">std.arena.Arena.values</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L418" target="_blank" rel="noopener" title="std.arena.Arena.values on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.arena.Arena.values<Id, T: std.Clone>(a: Arena<Id, T>) -> Vec<T>
```

Returns a `std.Vec<T>` view (COW-shared) of the entries in ordinal order.

<div class="ref-item" id="std-arena-Arena-values_view" data-of="std.arena.Arena"><a class="ref-name" href="#std-arena-Arena-values_view">std.arena.Arena.values_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L425" target="_blank" rel="noopener" title="std.arena.Arena.values_view on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.arena.Arena.values_view<I, T>(a: Arena<I, T>) -> [T]
```

Returns the entries in ordinal order as a borrowed slice with no copy, allocation, or
`std.Clone` bound. Pairs with `Arena.values` and matches [`std.Map.values_view`](std-map.html#std-Map-values_view).

<div class="ref-item" id="std-arena-Arena-with_capacity" data-of="std.arena.Arena"><a class="ref-name" href="#std-arena-Arena-with_capacity">std.arena.Arena.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L236" target="_blank" rel="noopener" title="std.arena.Arena.with_capacity on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.arena.Arena.with_capacity<Id, T>(cap: u64) -> Arena<Id, T>
```

Creates an empty arena with space reserved for `cap` elements.

</div>

<div class="ref-item" id="std-arena-SlabArena"><a class="ref-name" href="#std-arena-SlabArena">std.arena.SlabArena</a><a class="ref-of" href="#of-std-arena-SlabArena">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L462" target="_blank" rel="noopener" title="std.arena.SlabArena on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub struct std.arena.SlabArena
```

Chained 1 MiB slab bump allocator backed by `std.rt.slab_*`.

Allocates in 1 MiB segments (`std.rt.ARENA_SLAB_BYTES`) with 3-instruction fast-path bumping,
chaining fresh segments only on overflow; `reset` frees overflow segments and rewinds the base
1 MiB slab for zero-syscall reuse, and `free` releases the entire chain.

Linear via `guard`: a chain is one owned resource, so copying it (two `free`s on one chain,
then a use-after-free) or dropping it without `free` (a silent 1 MiB+ leak) is a check error.
`alloc_bytes` and `reset` borrow it inout, so the caller keeps that one owner throughout.

<div class="ref-members" id="of-std-arena-SlabArena">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-arena-SlabArena-alloc_bytes" data-of="std.arena.SlabArena"><a class="ref-name" href="#std-arena-SlabArena-alloc_bytes">std.arena.SlabArena.alloc_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L476" target="_blank" rel="noopener" title="std.arena.SlabArena.alloc_bytes on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.arena.SlabArena.alloc_bytes(mut s: SlabArena, bytes: u64, align: u64) -> u64
```

<div class="ref-item" id="std-arena-SlabArena-capacity" data-of="std.arena.SlabArena"><a class="ref-name" href="#std-arena-SlabArena-capacity">std.arena.SlabArena.capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L507" target="_blank" rel="noopener" title="std.arena.SlabArena.capacity on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.arena.SlabArena.capacity(s: SlabArena) -> u64
```

<div class="ref-item" id="std-arena-SlabArena-free" data-of="std.arena.SlabArena"><a class="ref-name" href="#std-arena-SlabArena-free">std.arena.SlabArena.free</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L487" target="_blank" rel="noopener" title="std.arena.SlabArena.free on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.arena.SlabArena.free(move s: SlabArena)
```

Releases the whole chain, consuming the arena: a chain is freed exactly once.

<div class="ref-item" id="std-arena-SlabArena-new" data-of="std.arena.SlabArena"><a class="ref-name" href="#std-arena-SlabArena-new">std.arena.SlabArena.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L467" target="_blank" rel="noopener" title="std.arena.SlabArena.new on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.arena.SlabArena.new() -> SlabArena
```

<div class="ref-item" id="std-arena-SlabArena-reset" data-of="std.arena.SlabArena"><a class="ref-name" href="#std-arena-SlabArena-reset">std.arena.SlabArena.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L482" target="_blank" rel="noopener" title="std.arena.SlabArena.reset on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.arena.SlabArena.reset(mut s: SlabArena)
```

<div class="ref-item" id="std-arena-SlabArena-segments" data-of="std.arena.SlabArena"><a class="ref-name" href="#std-arena-SlabArena-segments">std.arena.SlabArena.segments</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L497" target="_blank" rel="noopener" title="std.arena.SlabArena.segments on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.arena.SlabArena.segments(s: SlabArena) -> u64
```

<div class="ref-item" id="std-arena-SlabArena-used" data-of="std.arena.SlabArena"><a class="ref-name" href="#std-arena-SlabArena-used">std.arena.SlabArena.used</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L502" target="_blank" rel="noopener" title="std.arena.SlabArena.used on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.arena.SlabArena.used(s: SlabArena) -> u64
```

<div class="ref-item" id="std-arena-SlabArena-with_min_bytes" data-of="std.arena.SlabArena"><a class="ref-name" href="#std-arena-SlabArena-with_min_bytes">std.arena.SlabArena.with_min_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L471" target="_blank" rel="noopener" title="std.arena.SlabArena.with_min_bytes on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.arena.SlabArena.with_min_bytes(min_bytes: u64) -> SlabArena
```

</div>


## Functions

<div class="ref-item" id="std-arena-check_ordinal_bound"><a class="ref-name" href="#std-arena-check_ordinal_bound">std.arena.check_ordinal_bound</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L48" target="_blank" rel="noopener" title="std.arena.check_ordinal_bound on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.arena.check_ordinal_bound(value: u64, count: u64) requires value < count
```

Traps `requires_violation` when `value >= count`; used by derived fieldless-enum `Ordinal.of`.

<div class="ref-item" id="std-arena-narrow_u16"><a class="ref-name" href="#std-arena-narrow_u16">std.arena.narrow_u16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L36" target="_blank" rel="noopener" title="std.arena.narrow_u16 on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.arena.narrow_u16(value: u64) -> u16 requires value <= 65535u64
```

Checked narrowing from a `u64` table length/index to `u16` for compact 2-byte IDs.

<div class="ref-item" id="std-arena-narrow_u32"><a class="ref-name" href="#std-arena-narrow_u32">std.arena.narrow_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L42" target="_blank" rel="noopener" title="std.arena.narrow_u32 on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.arena.narrow_u32(value: u64) -> u32 requires value <= std.u32.MAX_U64
```

Checked narrowing from a `u64` table length/index to `u32` for compact 4-byte IDs.

<div class="ref-item" id="std-arena-narrow_u8"><a class="ref-name" href="#std-arena-narrow_u8">std.arena.narrow_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L30" target="_blank" rel="noopener" title="std.arena.narrow_u8 on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.arena.narrow_u8(value: u64) -> u8 requires value <= 255u64
```

Checked narrowing from a `u64` table length/index to `u8` for compact 1-byte IDs.

<div class="ref-item" id="std-meta-derive_ordinal"><a class="ref-name" href="#std-meta-derive_ordinal">std.meta.derive_ordinal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood#L195" target="_blank" rel="noopener" title="std.meta.derive_ordinal on GitHub">std/arena.blood ↗</a></div>

```blood sig
pub fn std.meta.derive_ordinal(s: std.meta.Schema) -> std.meta.DerivePlan
```

Deriver for `@derive(std.arena.Ordinal)`: emits `of` and `index` for a non-linear
single-field unsigned integer struct (or a non-generic refinement of one) or a non-linear
fieldless enum with at least one variant (phantom type parameters receive no `Ordinal` bound).

Narrower widths trap `requires_violation` via `narrow_u*` when out of range; refined fields
preserve their unshifted numeric value and check the refinement predicate in `of` (trapping
on violation), so `NonMaxU*` fits zero-based `Arena` IDs directly while `NonZeroU*` traps on
`0`. Fieldless enums trap `requires_violation` via `check_ordinal_bound` when `value >= N`.


## Trait implementations

<p class="ref-impls"><code id="std-arena-bind_Pack_for_Arena">impl&lt;Id, T: bind.Pack> bind.Pack for std.arena.Arena&lt;Id, T></code> <code id="std-arena-Eq_for_Arena">impl&lt;Id, T: std.Eq> std.Eq for std.arena.Arena&lt;Id, T></code></p>


## Files

| File | Items |
|---|---|
| [std/arena.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/arena.blood) | 43 |

---
title: std/slot_map
description: SlotMap: values under stable keys, with O(1) insert, lookup and removal.
---

`std/slot_map` has 20 public items in blood 0.0.28. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="std-SlotMap"><a class="ref-name" href="#std-SlotMap">std.SlotMap</a><a class="ref-of" href="#of-std-SlotMap">16 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/slot_map.blood#L64" target="_blank" rel="noopener" title="std.SlotMap on GitHub">std/slot_map.blood ↗</a></div>

```blood sig
pub struct std.SlotMap<T>
```

Values of type `T` under keys the map assigns. Every operation but `SlotMap.clear` and
`SlotMap.retain` is O(1) (insertion amortized), and a map that shrinks and refills allocates
nothing.

<div class="ref-members" id="of-std-SlotMap">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-SlotMap-clear" data-of="std.SlotMap"><a class="ref-name" href="#std-SlotMap-clear">std.SlotMap.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/slot_map.blood#L219" target="_blank" rel="noopener" title="std.SlotMap.clear on GitHub">std/slot_map.blood ↗</a></div>

```blood sig
pub fn std.SlotMap.clear<T>(mut m: SlotMap<T>)
```

Removes every value and keeps the memory. Keys handed out before stay stale.

<div class="ref-item" id="std-SlotMap-contains" data-of="std.SlotMap"><a class="ref-name" href="#std-SlotMap-contains">std.SlotMap.contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/slot_map.blood#L133" target="_blank" rel="noopener" title="std.SlotMap.contains on GitHub">std/slot_map.blood ↗</a></div>

```blood sig
pub fn std.SlotMap.contains<T: ?Discard>(m: SlotMap<T>, key: SlotMap.Key<T>) -> bool
```

Whether `key` still names a value in `m`.

<div class="ref-item" id="std-SlotMap-get_view" data-of="std.SlotMap"><a class="ref-name" href="#std-SlotMap-get_view">std.SlotMap.get_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/slot_map.blood#L137" target="_blank" rel="noopener" title="std.SlotMap.get_view on GitHub">std/slot_map.blood ↗</a></div>

```blood sig
pub fn std.SlotMap.get_view<T: ?Discard>(m: SlotMap<T>, key: SlotMap.Key<T>) -> Option<view T>
```

Borrows `key`'s value in place, or `None` when `key` is stale.

<div class="ref-item" id="std-SlotMap-index_of" data-of="std.SlotMap"><a class="ref-name" href="#std-SlotMap-index_of">std.SlotMap.index_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/slot_map.blood#L124" target="_blank" rel="noopener" title="std.SlotMap.index_of on GitHub">std/slot_map.blood ↗</a></div>

```blood sig
pub fn std.SlotMap.index_of<T: ?Discard>(m: SlotMap<T>, key: SlotMap.Key<T>) -> Option<u64>
```

Where `key`'s value sits in `SlotMap.values_view`, or `None` when `key` is stale. The position
holds until the next removal, which is long enough to read a column kept beside the map.

<div class="ref-item" id="std-SlotMap-insert" data-of="std.SlotMap"><a class="ref-name" href="#std-SlotMap-insert">std.SlotMap.insert</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/slot_map.blood#L115" target="_blank" rel="noopener" title="std.SlotMap.insert on GitHub">std/slot_map.blood ↗</a></div>

```blood sig
pub fn std.SlotMap.insert<T: ?Discard>(mut m: SlotMap<T>, move value: T) -> SlotMap.Key<T>
```

Stores `value` and returns the key that finds it until it is removed.

Traps past `u32.MAX` slots.

<div class="ref-item" id="std-SlotMap-into_values" data-of="std.SlotMap"><a class="ref-name" href="#std-SlotMap-into_values">std.SlotMap.into_values</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/slot_map.blood#L226" target="_blank" rel="noopener" title="std.SlotMap.into_values on GitHub">std/slot_map.blood ↗</a></div>

```blood sig
pub fn std.SlotMap.into_values<T: ?Discard>(move m: SlotMap<T>) -> Vec<T>
```

Ends the map and hands over its values, in the order of `SlotMap.values_view`. This is how a map
of `linear` values ends.

<div class="ref-item" id="std-SlotMap-is_empty" data-of="std.SlotMap"><a class="ref-name" href="#std-SlotMap-is_empty">std.SlotMap.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/slot_map.blood#L88" target="_blank" rel="noopener" title="std.SlotMap.is_empty on GitHub">std/slot_map.blood ↗</a></div>

```blood sig
pub fn std.SlotMap.is_empty<T: ?Discard>(m: SlotMap<T>) -> bool
```

Whether `m` holds no values.

<div class="ref-item" id="std-SlotMap-keys_view" data-of="std.SlotMap"><a class="ref-name" href="#std-SlotMap-keys_view">std.SlotMap.keys_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/slot_map.blood#L204" target="_blank" rel="noopener" title="std.SlotMap.keys_view on GitHub">std/slot_map.blood ↗</a></div>

```blood sig
pub fn std.SlotMap.keys_view<T: ?Discard>(m: SlotMap<T>) -> [SlotMap.Key<T>]
```

The key of each value in `SlotMap.values_view`, in the same order.

<div class="ref-item" id="std-SlotMap-len" data-of="std.SlotMap"><a class="ref-name" href="#std-SlotMap-len">std.SlotMap.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/slot_map.blood#L84" target="_blank" rel="noopener" title="std.SlotMap.len on GitHub">std/slot_map.blood ↗</a></div>

```blood sig
pub fn std.SlotMap.len<T: ?Discard>(m: SlotMap<T>) -> u64
```

Number of values stored in `m`.

<div class="ref-item" id="std-SlotMap-new" data-of="std.SlotMap"><a class="ref-name" href="#std-SlotMap-new">std.SlotMap.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/slot_map.blood#L73" target="_blank" rel="noopener" title="std.SlotMap.new on GitHub">std/slot_map.blood ↗</a></div>

```blood sig
pub fn std.SlotMap.new<T: ?Discard>() -> SlotMap<T>
```

Creates an empty map without allocating.

<div class="ref-item" id="std-SlotMap-remove" data-of="std.SlotMap"><a class="ref-name" href="#std-SlotMap-remove">std.SlotMap.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/slot_map.blood#L181" target="_blank" rel="noopener" title="std.SlotMap.remove on GitHub">std/slot_map.blood ↗</a></div>

```blood sig
pub fn std.SlotMap.remove<T: ?Discard>(mut m: SlotMap<T>, key: SlotMap.Key<T>) -> Option<T>
```

Takes `key`'s value out, or answers `None` when `key` is stale. The last value moves into the
gap.

<div class="ref-item" id="std-SlotMap-retain" data-of="std.SlotMap"><a class="ref-name" href="#std-SlotMap-retain">std.SlotMap.retain</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/slot_map.blood#L208" target="_blank" rel="noopener" title="std.SlotMap.retain on GitHub">std/slot_map.blood ↗</a></div>

```blood sig
pub fn std.SlotMap.retain<T>(mut m: SlotMap<T>, keep: |T| -> bool fails E) fails E
```

Removes every value `keep` answers `false` for. Each value is asked once; when `keep` fails, the
values already refused are gone and the rest stay.

<div class="ref-item" id="std-SlotMap-update" data-of="std.SlotMap"><a class="ref-name" href="#std-SlotMap-update">std.SlotMap.update</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/slot_map.blood#L146" target="_blank" rel="noopener" title="std.SlotMap.update on GitHub">std/slot_map.blood ↗</a></div>

```blood sig
pub fn std.SlotMap.update<T: ?Discard>(mut m: SlotMap<T>, key: SlotMap.Key<T>, f: |mut T| -> () fails E) fails { NotFound, E }
```

Updates `key`'s value in place; fails `NotFound` when `key` is stale. Pairs with
`SlotMap.get_view`, as [`std.arena.Arena.update`](std-arena.html#std-arena-Arena-update).

<div class="ref-item" id="std-SlotMap-values_mut" data-of="std.SlotMap"><a class="ref-name" href="#std-SlotMap-values_mut">std.SlotMap.values_mut</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/slot_map.blood#L197" target="_blank" rel="noopener" title="std.SlotMap.values_mut on GitHub">std/slot_map.blood ↗</a></div>

```blood sig
pub fn std.SlotMap.values_mut<T>(mut m: SlotMap<T>) -> [T]
```

Every value for changing in place, in the order of `SlotMap.values_view`.

<div class="ref-item" id="std-SlotMap-values_view" data-of="std.SlotMap"><a class="ref-name" href="#std-SlotMap-values_view">std.SlotMap.values_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/slot_map.blood#L193" target="_blank" rel="noopener" title="std.SlotMap.values_view on GitHub">std/slot_map.blood ↗</a></div>

```blood sig
pub fn std.SlotMap.values_view<T: ?Discard>(m: SlotMap<T>) -> [T]
```

Every value, contiguous, in no promised order.

<div class="ref-item" id="std-SlotMap-with_capacity" data-of="std.SlotMap"><a class="ref-name" href="#std-SlotMap-with_capacity">std.SlotMap.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/slot_map.blood#L76" target="_blank" rel="noopener" title="std.SlotMap.with_capacity on GitHub">std/slot_map.blood ↗</a></div>

```blood sig
pub fn std.SlotMap.with_capacity<T: ?Discard>(cap: u64) -> SlotMap<T>
```

Creates an empty map with room for `cap` values.

</div>

<div class="ref-item" id="std-SlotMap-Key"><a class="ref-name" href="#std-SlotMap-Key">std.SlotMap.Key</a><a class="ref-of" href="#of-std-SlotMap-Key">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/slot_map.blood#L21" target="_blank" rel="noopener" title="std.SlotMap.Key on GitHub">std/slot_map.blood ↗</a></div>

```blood sig
pub struct std.SlotMap.Key<T>
```

Names one value of one `SlotMap` for as long as that value stays in it. The element type only
stops keys of different maps from mixing by accident: two `SlotMap<T>` of the same `T` hand out
equal keys, so keep each key with its map.

<div class="ref-members" id="of-std-SlotMap-Key">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-SlotMap-Key-from_raw" data-of="std.SlotMap.Key"><a class="ref-name" href="#std-SlotMap-Key-from_raw">std.SlotMap.Key.from_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/slot_map.blood#L46" target="_blank" rel="noopener" title="std.SlotMap.Key.from_raw on GitHub">std/slot_map.blood ↗</a></div>

```blood sig
pub fn std.SlotMap.Key.from_raw<T: ?Discard>(raw: u64) -> Option<SlotMap.Key<T>>
```

The key `SlotMap.Key.raw` came from, or `None` for a word no map ever hands out. Words are easy
to guess and a guessed one can name a live value, so a word from a peer is input, not permission.

<div class="ref-item" id="std-SlotMap-Key-raw" data-of="std.SlotMap.Key"><a class="ref-name" href="#std-SlotMap-Key-raw">std.SlotMap.Key.raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/slot_map.blood#L41" target="_blank" rel="noopener" title="std.SlotMap.Key.raw on GitHub">std/slot_map.blood ↗</a></div>

```blood sig
pub fn std.SlotMap.Key.raw<T: ?Discard>(k: SlotMap.Key<T>) -> u64
```

This key as one word, for a poll token or a timer payload. Never zero.

</div>


## Trait implementations

<p class="ref-impls"><code id="std-Eq_for_SlotMap_Key">impl&lt;T: ?Discard> std.Eq for std.SlotMap.Key&lt;T></code> <code id="std-Hash_for_SlotMap_Key">impl&lt;T: ?Discard> std.Hash for std.SlotMap.Key&lt;T></code> <code id="std-Show_for_SlotMap_Key">impl&lt;T: ?Discard> std.Show for std.SlotMap.Key&lt;T></code></p>


## Files

| File | Items |
|---|---|
| [std/slot_map.blood](https://github.com/anomalyco/blood/blob/v0.0.28/std/slot_map.blood) | 20 |

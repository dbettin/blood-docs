---
title: std/btree
description: BTreeMap and BTreeSet, ordered by std.Ord.
---

`std/btree` has 38 public items in blood 0.0.30. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="std-BTreeMap"><a class="ref-name" href="#std-BTreeMap">std.BTreeMap</a><a class="ref-of" href="#of-std-BTreeMap">20 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/btree.blood#L73" target="_blank" rel="noopener" title="std.BTreeMap on GitHub">std/btree/btree.blood ↗</a></div>

```blood sig
pub struct std.BTreeMap<K, V>
```

An ordered map from keys `K` to values `V` sorted by `std.Ord`.

Lookup, insert, and remove run in `O(log N)` time with zero element clones (keys and values
are moved in place on insert/remove and borrowed on read). Callers needing owned copies of
stored entries invoke the explicit `*_cloned` methods. Operations that neither drop nor clone
stored values also accept `linear` values (`V: ?Discard`); insert with [`std.BTreeMap.replace`](std-btree.html#std-BTreeMap-replace)
and consume remaining values with [`std.BTreeMap.into_values`](std-btree.html#std-BTreeMap-into_values).

<div class="ref-members" id="of-std-BTreeMap">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-BTreeMap-clear" data-of="std.BTreeMap"><a class="ref-name" href="#std-BTreeMap-clear">std.BTreeMap.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/btree.blood#L726" target="_blank" rel="noopener" title="std.BTreeMap.clear on GitHub">std/btree/btree.blood ↗</a></div>

```blood sig
pub fn std.BTreeMap.clear<K, V>(mut m: BTreeMap<K, V>)
```

Removes every entry from `m`, dropping all keys and values while keeping the outer arena
buffer capacities for reuse.

<div class="ref-item" id="std-BTreeMap-contains" data-of="std.BTreeMap"><a class="ref-name" href="#std-BTreeMap-contains">std.BTreeMap.contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/btree.blood#L757" target="_blank" rel="noopener" title="std.BTreeMap.contains on GitHub">std/btree/btree.blood ↗</a></div>

```blood sig
pub fn std.BTreeMap.contains<K: std.Ord, V: ?Discard>(m: BTreeMap<K, V>, k: K) -> bool
```

Returns `true` when `m` contains an entry equal to `k` under `std.Ord`.

<div class="ref-item" id="std-BTreeMap-entries_cloned" data-of="std.BTreeMap"><a class="ref-name" href="#std-BTreeMap-entries_cloned">std.BTreeMap.entries_cloned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/iter.blood#L122" target="_blank" rel="noopener" title="std.BTreeMap.entries_cloned on GitHub">std/btree/iter.blood ↗</a></div>

```blood sig
pub fn std.BTreeMap.entries_cloned<K: std.Clone, V: std.Clone>(m: BTreeMap<K, V>) -> Vec<(K, V)>
```

Returns owned clones of all `(key, value)` pairs in `m` in ascending key order.

<div class="ref-item" id="std-BTreeMap-first_key_value_cloned" data-of="std.BTreeMap"><a class="ref-name" href="#std-BTreeMap-first_key_value_cloned">std.BTreeMap.first_key_value_cloned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/btree.blood#L882" target="_blank" rel="noopener" title="std.BTreeMap.first_key_value_cloned on GitHub">std/btree/btree.blood ↗</a></div>

```blood sig
pub fn std.BTreeMap.first_key_value_cloned<K: std.Clone, V: std.Clone>(m: BTreeMap<K, V>) -> Option<(K, V)>
```

Returns an owned clone of the smallest `(key, value)` pair in `m`, or `None` when empty.

<div class="ref-item" id="std-BTreeMap-for_each" data-of="std.BTreeMap"><a class="ref-name" href="#std-BTreeMap-for_each">std.BTreeMap.for_each</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/iter.blood#L19" target="_blank" rel="noopener" title="std.BTreeMap.for_each on GitHub">std/btree/iter.blood ↗</a></div>

```blood sig
pub fn std.BTreeMap.for_each<K, V: ?Discard>(m: BTreeMap<K, V>, f: (K, V) -> () fails E) fails E
```

Calls `f` on every `(key, value)` pair in `m` in ascending key order, borrowing each entry
without cloning or allocating traversal state.

<div class="ref-item" id="std-BTreeMap-for_each_range" data-of="std.BTreeMap"><a class="ref-name" href="#std-BTreeMap-for_each_range">std.BTreeMap.for_each_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/iter.blood#L60" target="_blank" rel="noopener" title="std.BTreeMap.for_each_range on GitHub">std/btree/iter.blood ↗</a></div>

```blood sig
pub fn std.BTreeMap.for_each_range<K: std.Ord, V: ?Discard>(m: BTreeMap<K, V>, lo: Bound<K>, hi: Bound<K>, f: (K, V) -> () fails E) fails E
```

Calls `f` on every `(key, value)` pair in `m` whose key falls within `(lo, hi)` (according to
each [`std.Bound`](std-btree.html#std-Bound)), in ascending key order, borrowing each entry without cloning. Empty or
inverted ranges visit zero entries.

<div class="ref-item" id="std-BTreeMap-get_cloned" data-of="std.BTreeMap"><a class="ref-name" href="#std-BTreeMap-get_cloned">std.BTreeMap.get_cloned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/btree.blood#L749" target="_blank" rel="noopener" title="std.BTreeMap.get_cloned on GitHub">std/btree/btree.blood ↗</a></div>

```blood sig
pub fn std.BTreeMap.get_cloned<K: std.Ord, V: std.Clone>(m: BTreeMap<K, V>, k: K) -> Option<V>
```

Returns an owned clone of the value stored for `k`, or `None` when `k` is absent. Prefer
[`std.BTreeMap.get_view`](std-btree.html#std-BTreeMap-get_view) when a read borrow suffices.

<div class="ref-item" id="std-BTreeMap-get_view" data-of="std.BTreeMap"><a class="ref-name" href="#std-BTreeMap-get_view">std.BTreeMap.get_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/btree.blood#L740" target="_blank" rel="noopener" title="std.BTreeMap.get_view on GitHub">std/btree/btree.blood ↗</a></div>

```blood sig
pub fn std.BTreeMap.get_view<K: std.Ord, V: ?Discard>(m: BTreeMap<K, V>, k: K) -> Option<view V>
```

Borrows the value stored for `k` in place as `view V` without cloning, or `None` when `k` is
absent.

<div class="ref-item" id="std-BTreeMap-insert" data-of="std.BTreeMap"><a class="ref-name" href="#std-BTreeMap-insert">std.BTreeMap.insert</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/btree.blood#L799" target="_blank" rel="noopener" title="std.BTreeMap.insert on GitHub">std/btree/btree.blood ↗</a></div>

```blood sig
pub fn std.BTreeMap.insert<K: std.Ord, V>(mut m: BTreeMap<K, V>, move k: K, move v: V)
```

Sets the value at `k`: inserts `(k, v)` when absent, or overwrites its value in place without
cloning or splitting (keeping the existing key instance) and discards the previous value. Use
[`std.BTreeMap.replace`](std-btree.html#std-BTreeMap-replace) when the previous value is needed or when `V` is `linear`.

<div class="ref-item" id="std-BTreeMap-into_values" data-of="std.BTreeMap"><a class="ref-name" href="#std-BTreeMap-into_values">std.BTreeMap.into_values</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/iter.blood#L130" target="_blank" rel="noopener" title="std.BTreeMap.into_values on GitHub">std/btree/iter.blood ↗</a></div>

```blood sig
pub fn std.BTreeMap.into_values<K, V: ?Discard>(move m: BTreeMap<K, V>) -> Vec<V>
```

Consumes `m` and returns its values in ascending key order without cloning or allocating,
reusing the map's value buffer. This is how a `BTreeMap` of `linear` values ends.

<div class="ref-item" id="std-BTreeMap-is_empty" data-of="std.BTreeMap"><a class="ref-name" href="#std-BTreeMap-is_empty">std.BTreeMap.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/btree.blood#L722" target="_blank" rel="noopener" title="std.BTreeMap.is_empty on GitHub">std/btree/btree.blood ↗</a></div>

```blood sig
pub fn std.BTreeMap.is_empty<K, V: ?Discard>(m: BTreeMap<K, V>) -> bool
```

Returns `true` when `m` holds zero entries.

<div class="ref-item" id="std-BTreeMap-keys_cloned" data-of="std.BTreeMap"><a class="ref-name" href="#std-BTreeMap-keys_cloned">std.BTreeMap.keys_cloned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/iter.blood#L106" target="_blank" rel="noopener" title="std.BTreeMap.keys_cloned on GitHub">std/btree/iter.blood ↗</a></div>

```blood sig
pub fn std.BTreeMap.keys_cloned<K: std.Clone, V: ?Discard>(m: BTreeMap<K, V>) -> Vec<K>
```

Returns owned clones of all keys in `m` in ascending order.

<div class="ref-item" id="std-BTreeMap-last_key_value_cloned" data-of="std.BTreeMap"><a class="ref-name" href="#std-BTreeMap-last_key_value_cloned">std.BTreeMap.last_key_value_cloned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/btree.blood#L890" target="_blank" rel="noopener" title="std.BTreeMap.last_key_value_cloned on GitHub">std/btree/btree.blood ↗</a></div>

```blood sig
pub fn std.BTreeMap.last_key_value_cloned<K: std.Clone, V: std.Clone>(m: BTreeMap<K, V>) -> Option<(K, V)>
```

Returns an owned clone of the largest `(key, value)` pair in `m`, or `None` when empty.

<div class="ref-item" id="std-BTreeMap-len" data-of="std.BTreeMap"><a class="ref-name" href="#std-BTreeMap-len">std.BTreeMap.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/btree.blood#L718" target="_blank" rel="noopener" title="std.BTreeMap.len on GitHub">std/btree/btree.blood ↗</a></div>

```blood sig
pub fn std.BTreeMap.len<K, V: ?Discard>(m: BTreeMap<K, V>) -> u64
```

Returns the number of entries stored in `m`.

<div class="ref-item" id="std-BTreeMap-new" data-of="std.BTreeMap"><a class="ref-name" href="#std-BTreeMap-new">std.BTreeMap.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/btree.blood#L703" target="_blank" rel="noopener" title="std.BTreeMap.new on GitHub">std/btree/btree.blood ↗</a></div>

```blood sig
pub fn std.BTreeMap.new<K, V: ?Discard>() -> BTreeMap<K, V>
```

Returns an empty `BTreeMap`. Allocates nothing until the first insertion.

<div class="ref-item" id="std-BTreeMap-pop_first" data-of="std.BTreeMap"><a class="ref-name" href="#std-BTreeMap-pop_first">std.BTreeMap.pop_first</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/iter.blood#L6" target="_blank" rel="noopener" title="std.BTreeMap.pop_first on GitHub">std/btree/iter.blood ↗</a></div>

```blood sig
pub fn std.BTreeMap.pop_first<K, V: ?Discard>(mut m: BTreeMap<K, V>) -> Option<(K, V)>
```

Removes and returns the smallest `(key, value)` pair in `m` without cloning, or `None` when
empty.

<div class="ref-item" id="std-BTreeMap-pop_last" data-of="std.BTreeMap"><a class="ref-name" href="#std-BTreeMap-pop_last">std.BTreeMap.pop_last</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/iter.blood#L12" target="_blank" rel="noopener" title="std.BTreeMap.pop_last on GitHub">std/btree/iter.blood ↗</a></div>

```blood sig
pub fn std.BTreeMap.pop_last<K, V: ?Discard>(mut m: BTreeMap<K, V>) -> Option<(K, V)>
```

Removes and returns the largest `(key, value)` pair in `m` without cloning, or `None` when
empty.

<div class="ref-item" id="std-BTreeMap-range_cloned" data-of="std.BTreeMap"><a class="ref-name" href="#std-BTreeMap-range_cloned">std.BTreeMap.range_cloned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/iter.blood#L98" target="_blank" rel="noopener" title="std.BTreeMap.range_cloned on GitHub">std/btree/iter.blood ↗</a></div>

```blood sig
pub fn std.BTreeMap.range_cloned<K: std.Ord + std.Clone, V: std.Clone>(m: BTreeMap<K, V>, lo: Bound<K>, hi: Bound<K>) -> Vec<(K, V)>
```

Returns owned clones of all `(key, value)` pairs whose key falls within `(lo, hi)` in ascending
key order. Empty or inverted ranges return an empty `Vec`.

<div class="ref-item" id="std-BTreeMap-remove" data-of="std.BTreeMap"><a class="ref-name" href="#std-BTreeMap-remove">std.BTreeMap.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/btree.blood#L837" target="_blank" rel="noopener" title="std.BTreeMap.remove on GitHub">std/btree/btree.blood ↗</a></div>

```blood sig
pub fn std.BTreeMap.remove<K: std.Ord, V: ?Discard>(mut m: BTreeMap<K, V>, k: K) -> Option<V>
```

Removes the entry matching `k` from `m` and returns its value without cloning, or `None` when
`k` is absent (leaving the tree untouched).

<div class="ref-item" id="std-BTreeMap-replace" data-of="std.BTreeMap"><a class="ref-name" href="#std-BTreeMap-replace">std.BTreeMap.replace</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/btree.blood#L818" target="_blank" rel="noopener" title="std.BTreeMap.replace on GitHub">std/btree/btree.blood ↗</a></div>

```blood sig
pub fn std.BTreeMap.replace<K: std.Ord, V: ?Discard>(mut m: BTreeMap<K, V>, move k: K, move v: V) -> Option<V>
```

Replaces the value at `k` in place (inserting `(k, v)` when absent) without cloning or
splitting, keeping the existing key instance. Returns `Some(old_value)` when `k` was already
present, or `None` otherwise.

</div>

<div class="ref-item" id="std-BTreeSet"><a class="ref-name" href="#std-BTreeSet">std.BTreeSet</a><a class="ref-of" href="#of-std-BTreeSet">15 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/set.blood#L5" target="_blank" rel="noopener" title="std.BTreeSet on GitHub">std/btree/set.blood ↗</a></div>

```blood sig
pub struct std.BTreeSet<T>
```

An ordered set of unique items `T` sorted by `std.Ord`, backed by `BTreeMap<T, ()>`.

<div class="ref-members" id="of-std-BTreeSet">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-BTreeSet-clear" data-of="std.BTreeSet"><a class="ref-name" href="#std-BTreeSet-clear">std.BTreeSet.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/set.blood#L21" target="_blank" rel="noopener" title="std.BTreeSet.clear on GitHub">std/btree/set.blood ↗</a></div>

```blood sig
pub fn std.BTreeSet.clear<T>(mut s: BTreeSet<T>)
```

Removes every item from `s`, keeping outer arena buffer capacities for reuse.

<div class="ref-item" id="std-BTreeSet-contains" data-of="std.BTreeSet"><a class="ref-name" href="#std-BTreeSet-contains">std.BTreeSet.contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/set.blood#L25" target="_blank" rel="noopener" title="std.BTreeSet.contains on GitHub">std/btree/set.blood ↗</a></div>

```blood sig
pub fn std.BTreeSet.contains<T: std.Ord>(s: BTreeSet<T>, v: T) -> bool
```

Returns `true` when `s` contains an item equal to `v` under `std.Ord`.

<div class="ref-item" id="std-BTreeSet-first_cloned" data-of="std.BTreeSet"><a class="ref-name" href="#std-BTreeSet-first_cloned">std.BTreeSet.first_cloned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/set.blood#L41" target="_blank" rel="noopener" title="std.BTreeSet.first_cloned on GitHub">std/btree/set.blood ↗</a></div>

```blood sig
pub fn std.BTreeSet.first_cloned<T: std.Clone>(s: BTreeSet<T>) -> Option<T>
```

Returns an owned clone of the smallest item in `s`, or `None` when empty.

<div class="ref-item" id="std-BTreeSet-for_each" data-of="std.BTreeSet"><a class="ref-name" href="#std-BTreeSet-for_each">std.BTreeSet.for_each</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/set.blood#L68" target="_blank" rel="noopener" title="std.BTreeSet.for_each on GitHub">std/btree/set.blood ↗</a></div>

```blood sig
pub fn std.BTreeSet.for_each<T>(s: BTreeSet<T>, f: |T| -> () fails E) fails E
```

Calls `f` on every item in `s` in ascending order, borrowing each without cloning.

<div class="ref-item" id="std-BTreeSet-for_each_range" data-of="std.BTreeSet"><a class="ref-name" href="#std-BTreeSet-for_each_range">std.BTreeSet.for_each_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/set.blood#L84" target="_blank" rel="noopener" title="std.BTreeSet.for_each_range on GitHub">std/btree/set.blood ↗</a></div>

```blood sig
pub fn std.BTreeSet.for_each_range<T: std.Ord>(s: BTreeSet<T>, lo: Bound<T>, hi: Bound<T>, f: |T| -> () fails E) fails E
```

Calls `f` on every item in `s` within `(lo, hi)` in ascending order, borrowing each without
cloning. Empty or inverted ranges visit zero items.

<div class="ref-item" id="std-BTreeSet-insert" data-of="std.BTreeSet"><a class="ref-name" href="#std-BTreeSet-insert">std.BTreeSet.insert</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/set.blood#L30" target="_blank" rel="noopener" title="std.BTreeSet.insert on GitHub">std/btree/set.blood ↗</a></div>

```blood sig
pub fn std.BTreeSet.insert<T: std.Ord>(mut s: BTreeSet<T>, move v: T) -> bool
```

Inserts `v` into `s`, returning `true` if `v` was newly added or `false` if an equal item was
already present (keeping the existing item).

<div class="ref-item" id="std-BTreeSet-is_empty" data-of="std.BTreeSet"><a class="ref-name" href="#std-BTreeSet-is_empty">std.BTreeSet.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/set.blood#L18" target="_blank" rel="noopener" title="std.BTreeSet.is_empty on GitHub">std/btree/set.blood ↗</a></div>

```blood sig
pub fn std.BTreeSet.is_empty<T>(s: BTreeSet<T>) -> bool
```

Returns `true` when `s` holds zero items.

<div class="ref-item" id="std-BTreeSet-last_cloned" data-of="std.BTreeSet"><a class="ref-name" href="#std-BTreeSet-last_cloned">std.BTreeSet.last_cloned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/set.blood#L48" target="_blank" rel="noopener" title="std.BTreeSet.last_cloned on GitHub">std/btree/set.blood ↗</a></div>

```blood sig
pub fn std.BTreeSet.last_cloned<T: std.Clone>(s: BTreeSet<T>) -> Option<T>
```

Returns an owned clone of the largest item in `s`, or `None` when empty.

<div class="ref-item" id="std-BTreeSet-len" data-of="std.BTreeSet"><a class="ref-name" href="#std-BTreeSet-len">std.BTreeSet.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/set.blood#L14" target="_blank" rel="noopener" title="std.BTreeSet.len on GitHub">std/btree/set.blood ↗</a></div>

```blood sig
pub fn std.BTreeSet.len<T>(s: BTreeSet<T>) -> u64
```

Returns the number of items stored in `s`.

<div class="ref-item" id="std-BTreeSet-new" data-of="std.BTreeSet"><a class="ref-name" href="#std-BTreeSet-new">std.BTreeSet.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/set.blood#L10" target="_blank" rel="noopener" title="std.BTreeSet.new on GitHub">std/btree/set.blood ↗</a></div>

```blood sig
pub fn std.BTreeSet.new<T>() -> BTreeSet<T>
```

Returns an empty `BTreeSet`. Allocates nothing until the first insertion.

<div class="ref-item" id="std-BTreeSet-pop_first" data-of="std.BTreeSet"><a class="ref-name" href="#std-BTreeSet-pop_first">std.BTreeSet.pop_first</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/set.blood#L56" target="_blank" rel="noopener" title="std.BTreeSet.pop_first on GitHub">std/btree/set.blood ↗</a></div>

```blood sig
pub fn std.BTreeSet.pop_first<T>(mut s: BTreeSet<T>) -> Option<T>
```

Removes and returns the smallest item in `s` without cloning, or `None` when empty.

<div class="ref-item" id="std-BTreeSet-pop_last" data-of="std.BTreeSet"><a class="ref-name" href="#std-BTreeSet-pop_last">std.BTreeSet.pop_last</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/set.blood#L62" target="_blank" rel="noopener" title="std.BTreeSet.pop_last on GitHub">std/btree/set.blood ↗</a></div>

```blood sig
pub fn std.BTreeSet.pop_last<T>(mut s: BTreeSet<T>) -> Option<T>
```

Removes and returns the largest item in `s` without cloning, or `None` when empty.

<div class="ref-item" id="std-BTreeSet-range_cloned" data-of="std.BTreeSet"><a class="ref-name" href="#std-BTreeSet-range_cloned">std.BTreeSet.range_cloned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/set.blood#L98" target="_blank" rel="noopener" title="std.BTreeSet.range_cloned on GitHub">std/btree/set.blood ↗</a></div>

```blood sig
pub fn std.BTreeSet.range_cloned<T: std.Ord + std.Clone>(s: BTreeSet<T>, lo: Bound<T>, hi: Bound<T>) -> Vec<T>
```

Returns owned clones of all items in `s` within `(lo, hi)` in ascending order. Empty or
inverted ranges return an empty `Vec`.

<div class="ref-item" id="std-BTreeSet-remove" data-of="std.BTreeSet"><a class="ref-name" href="#std-BTreeSet-remove">std.BTreeSet.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/set.blood#L38" target="_blank" rel="noopener" title="std.BTreeSet.remove on GitHub">std/btree/set.blood ↗</a></div>

```blood sig
pub fn std.BTreeSet.remove<T: std.Ord>(mut s: BTreeSet<T>, v: T) -> bool
```

Removes the item matching `v` from `s`, returning `true` if it was present.

<div class="ref-item" id="std-BTreeSet-to_vec_cloned" data-of="std.BTreeSet"><a class="ref-name" href="#std-BTreeSet-to_vec_cloned">std.BTreeSet.to_vec_cloned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/set.blood#L106" target="_blank" rel="noopener" title="std.BTreeSet.to_vec_cloned on GitHub">std/btree/set.blood ↗</a></div>

```blood sig
pub fn std.BTreeSet.to_vec_cloned<T: std.Clone>(s: BTreeSet<T>) -> Vec<T>
```

Returns owned clones of all items in `s` in ascending order.

</div>


## Enums

<div class="ref-item" id="std-Bound"><a class="ref-name" href="#std-Bound">std.Bound</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/btree.blood#L44" target="_blank" rel="noopener" title="std.Bound on GitHub">std/btree/btree.blood ↗</a></div>

```blood sig
pub enum std.Bound<T> { Unbounded, Included { value: T }, Excluded { value: T } }
```

One endpoint of an ordered range query on [`std.BTreeMap`](std-btree.html#std-BTreeMap) or [`std.BTreeSet`](std-btree.html#std-BTreeSet).

- `Unbounded`: No limit on this side of the range.
- `Included { value: T }`: Includes the endpoint key `value`.
- `Excluded { value: T }`: Excludes the endpoint key `value`.


## Trait implementations

<p class="ref-impls"><code id="std-Default_for_BTreeMap">impl&lt;K, V: ?Discard> std.Default for std.BTreeMap&lt;K, V></code> <code id="std-Default_for_BTreeSet">impl&lt;T> std.Default for std.BTreeSet&lt;T></code> <code id="std-Eq_for_Bound">impl&lt;T> Eq for std.Bound&lt;T></code> <code id="std-Eq_for_BTreeMap">impl&lt;K: std.Eq, V: std.Eq + ?Discard> std.Eq for std.BTreeMap&lt;K, V></code> <code id="std-Eq_for_BTreeSet">impl&lt;T: std.Eq> std.Eq for std.BTreeSet&lt;T></code> <code id="std-Hash_for_Bound">impl&lt;T> Hash for std.Bound&lt;T></code> <code id="std-Show_for_Bound">impl&lt;T> Show for std.Bound&lt;T></code> <code id="std-Show_for_BTreeMap">impl&lt;K: std.Show, V: std.Show + ?Discard> std.Show for std.BTreeMap&lt;K, V></code> <code id="std-Show_for_BTreeSet">impl&lt;T: std.Show> std.Show for std.BTreeSet&lt;T></code></p>


## Files

| File | Items |
|---|---|
| [std/btree/btree.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/btree.blood) | 14 |
| [std/btree/iter.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/iter.blood) | 8 |
| [std/btree/set.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/btree/set.blood) | 16 |

---
title: std/map
description: Map, Set, OrderedMap and SecureMap.
---

`std/map` has 139 public items in blood 0.0.30. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Traits

<div class="ref-item" id="std-SipHash"><a class="ref-name" href="#std-SipHash">std.SipHash</a><a class="ref-of" href="#of-std-SipHash">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L60" target="_blank" rel="noopener" title="std.SipHash on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
pub trait std.SipHash
```

Keyed hash feeding a value's full raw bytes directly into `std.crypto.SipKey.hash13`.

<div class="ref-members" id="of-std-SipHash">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-SipHash-sip_hash" data-of="std.SipHash"><a class="ref-name" href="#std-SipHash-sip_hash">std.SipHash.sip_hash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L61" target="_blank" rel="noopener" title="std.SipHash.sip_hash on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
fn std.SipHash.sip_hash(x: Self, key: std.crypto.SipKey) -> u64
```

</div>


## Structs

<div class="ref-item" id="std-Map"><a class="ref-name" href="#std-Map">std.Map</a><a class="ref-of" href="#of-std-Map">55 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map.blood#L34" target="_blank" rel="noopener" title="std.Map on GitHub">std/map.blood ↗</a></div>

```blood sig
pub struct std.Map<K, V>
```

Iteration follows insertion order until [`std.Map.remove`](std-map.html#std-Map-remove) moves the last entry into the
hole. Use [`std.Map.shift_remove`](std-map.html#std-Map-shift_remove) to preserve order on removal.

The map uses a fast deterministic unseeded hash (`std.Hash` + `swar_mix`), well suited to
trusted compiler/CLI keys and `const` VM evaluation. Not
HashDoS-safe: use `std.SecureMap` for untrusted keys. The same goes for `std.Set<T>`, which
wraps `std.Map<T, ()>`.

<div class="ref-members" id="of-std-Map">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-Map-capacity" data-of="std.Map"><a class="ref-name" href="#std-Map-capacity">std.Map.capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map.blood#L253" target="_blank" rel="noopener" title="std.Map.capacity on GitHub">std/map.blood ↗</a></div>

```blood sig
pub fn std.Map.capacity<K, V>(m: std.Map<K, V>) -> u64
```

The slots the table holds, so a caller can tell a pre-sized map from a grown one.

<div class="ref-item" id="std-Map-clear" data-of="std.Map"><a class="ref-name" href="#std-Map-clear">std.Map.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map.blood#L315" target="_blank" rel="noopener" title="std.Map.clear on GitHub">std/map.blood ↗</a></div>

```blood sig
pub fn std.Map.clear<K, V>(mut m: std.Map<K, V>)
```

Removes every entry while keeping the allocated buffers and slot table capacity, so a map
cleared and refilled across rounds allocates once.

<div class="ref-item" id="std-Map-contains" data-of="std.Map"><a class="ref-name" href="#std-Map-contains">std.Map.contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map.blood#L611" target="_blank" rel="noopener" title="std.Map.contains on GitHub">std/map.blood ↗</a></div>

```blood sig
pub fn std.Map.contains<K: std.Eq + std.Hash, V>(m: std.Map<K, V>, k: K) -> bool
```

<div class="ref-item" id="std-Map-contains_bytes" data-of="std.Map"><a class="ref-name" href="#std-Map-contains_bytes">std.Map.contains_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map.blood#L624" target="_blank" rel="noopener" title="std.Map.contains_bytes on GitHub">std/map.blood ↗</a></div>

```blood sig
pub fn std.Map.contains_bytes<V>(m: std.Map<str, V>, key: [u8]) -> bool
```

Whether `m` contains `key`, probed by borrowed `[u8]` with zero allocations; non-UTF-8 byte
slices safely return `false`.

<div class="ref-item" id="std-Map-contains_str" data-of="std.Map"><a class="ref-name" href="#std-Map-contains_str">std.Map.contains_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map.blood#L617" target="_blank" rel="noopener" title="std.Map.contains_str on GitHub">std/map.blood ↗</a></div>

```blood sig
pub fn std.Map.contains_str<V>(m: std.Map<str, V>, key: str) -> bool
```

Whether `m` contains `key`, probed by borrowed `view str` with zero allocations.

<div class="ref-item" id="std-Map-ensure" data-of="std.Map"><a class="ref-name" href="#std-Map-ensure">std.Map.ensure</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ops.blood#L81" target="_blank" rel="noopener" title="std.Map.ensure on GitHub">std/map/ops.blood ↗</a></div>

```blood sig
pub fn std.Map.ensure<K: std.Eq + std.Hash, V>(mut m: Map<K, V>, move k: K, move init: V) -> u64
```

Ensures `k` is present (inserting `init` when absent) in a single probe and returns its entry
index `i`, so callers can change that entry in place with zero COW clone and zero rehash.

<div class="ref-item" id="std-Map-ensure_default" data-of="std.Map"><a class="ref-name" href="#std-Map-ensure_default">std.Map.ensure_default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ops.blood#L119" target="_blank" rel="noopener" title="std.Map.ensure_default on GitHub">std/map/ops.blood ↗</a></div>

```blood sig
pub fn std.Map.ensure_default<K: std.Eq + std.Hash, V: std.Default>(mut m: Map<K, V>, move k: K) -> u64
```

Ensures `k` is present (inserting `V.default()` on a miss) in a single probe and returns its
entry index `i` for zero-COW in-place mutation of that entry (e.g. `m.push_at(i, x)`).

<div class="ref-item" id="std-Map-ensure_str" data-of="std.Map"><a class="ref-name" href="#std-Map-ensure_str">std.Map.ensure_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ops.blood#L106" target="_blank" rel="noopener" title="std.Map.ensure_str on GitHub">std/map/ops.blood ↗</a></div>

```blood sig
pub fn std.Map.ensure_str<V>(mut m: Map<str, V>, key: view str, move val: V) -> u64
```

Ensures `key` is present in a `Map<str, V>` by borrowed `view str` in a single probe: zero
string clone and zero heap allocations on hit; allocates an owned `str` key only on a miss.

<div class="ref-item" id="std-Map-entries" data-of="std.Map"><a class="ref-name" href="#std-Map-entries">std.Map.entries</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/table.blood#L304" target="_blank" rel="noopener" title="std.Map.entries on GitHub">std/map/table.blood ↗</a></div>

```blood sig
pub fn std.Map.entries<K: std.Clone, V: std.Clone>(m: Map<K, V>) -> Vec<(K, V)>
```

An owned copy of the entries as `(key, value)` pairs in entry order, cloning each one;
[`std.Map.into_entries`](std-map.html#std-Map-into_entries) moves them out instead and asks nothing of `K` or `V`.

<div class="ref-item" id="std-Map-find" data-of="std.Map"><a class="ref-name" href="#std-Map-find">std.Map.find</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map.blood#L665" target="_blank" rel="noopener" title="std.Map.find on GitHub">std/map.blood ↗</a></div>

```blood sig
pub fn std.Map.find<K, V>(m: std.Map<K, V>, h: u64, is: |K| -> bool) -> u64 fails { std.NotFound }
```

The entry index of the key `is` accepts, probing from `h`, or `NotFound`. `h` must be the
`std.Hash.hash` the wanted key has, so anything that hashes and compares like the key can
look it up.

<div class="ref-item" id="std-Map-for_each" data-of="std.Map"><a class="ref-name" href="#std-Map-for_each">std.Map.for_each</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/table.blood#L273" target="_blank" rel="noopener" title="std.Map.for_each on GitHub">std/map/table.blood ↗</a></div>

```blood sig
pub fn std.Map.for_each<K, V>(m: Map<K, V>, f: |K, V| -> () fails E) fails E
```

Runs `f` on every `(key, value)` entry of `m` in entry order, borrowing each without copying.

<div class="ref-item" id="std-Map-for_each_mut" data-of="std.Map"><a class="ref-name" href="#std-Map-for_each_mut">std.Map.for_each_mut</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/table.blood#L292" target="_blank" rel="noopener" title="std.Map.for_each_mut on GitHub">std/map/table.blood ↗</a></div>

```blood sig
pub fn std.Map.for_each_mut<K, V>(mut m: Map<K, V>, f: |K, mut V| -> () fails E) fails E
```

Runs `f` on every `(key, mut value)` entry of `m` in entry order, borrowing each key and
lending each value in place, so no key or value is cloned and no cached hash goes stale.

<div class="ref-item" id="std-Map-get" data-of="std.Map"><a class="ref-name" href="#std-Map-get">std.Map.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map.blood#L506" target="_blank" rel="noopener" title="std.Map.get on GitHub">std/map.blood ↗</a></div>

```blood sig
pub fn std.Map.get<K: std.Eq + std.Hash, V: std.Clone>(m: std.Map<K, V>, k: K) -> V fails { std.NotFound }
```

Returns a clone of the value at `k`, or `NotFound`. Checks the home group inline instead of
forwarding through `seek`, avoiding the `NO_ENTRY` merge jump on hit and saving one generic
`available_externally` leaf slot per `Map<K, V>` instantiation in caller shards.

<div class="ref-item" id="std-Map-get_cloned" data-of="std.Map"><a class="ref-name" href="#std-Map-get_cloned">std.Map.get_cloned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map.blood#L583" target="_blank" rel="noopener" title="std.Map.get_cloned on GitHub">std/map.blood ↗</a></div>

```blood sig
pub fn std.Map.get_cloned<K: std.Eq + std.Hash, V: std.Clone>(m: std.Map<K, V>, k: K) -> std.Option<V>
```

An owned clone of the value at `k`, or `None` when the map does not hold it. The clone is
explicit and names its cost; [`std.Map.get_view`](std-map.html#std-Map-get_view) borrows the value instead and copies nothing.

<div class="ref-item" id="std-Map-get_cloned_str" data-of="std.Map"><a class="ref-name" href="#std-Map-get_cloned_str">std.Map.get_cloned_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map.blood#L591" target="_blank" rel="noopener" title="std.Map.get_cloned_str on GitHub">std/map.blood ↗</a></div>

```blood sig
pub fn std.Map.get_cloned_str<V: std.Clone>(m: std.Map<str, V>, key: str) -> std.Option<V>
```

An owned clone of the value at `key` in a `Map<str, V>`, probed by borrowed `view str` so the
key costs no clone; [`std.Map.get_view_str`](std-map.html#std-Map-get_view_str) borrows the value instead.

<div class="ref-item" id="std-Map-get_or_insert_with" data-of="std.Map"><a class="ref-name" href="#std-Map-get_or_insert_with">std.Map.get_or_insert_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/table.blood#L375" target="_blank" rel="noopener" title="std.Map.get_or_insert_with on GitHub">std/map/table.blood ↗</a></div>

```blood sig
pub fn std.Map.get_or_insert_with<K: std.Eq + std.Hash, V: std.Clone>(mut m: Map<K, V>, move k: K, make: || -> V fails E) -> V fails E
```

The value at `k`, first inserting `make()` there when `k` has none (`make` runs only then):
`std.Map.get_or_insert_with<str, u64>(mut counts, w, || -> u64 { 0 })`.

<div class="ref-item" id="std-Map-get_str" data-of="std.Map"><a class="ref-name" href="#std-Map-get_str">std.Map.get_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map.blood#L539" target="_blank" rel="noopener" title="std.Map.get_str on GitHub">std/map.blood ↗</a></div>

```blood sig
pub fn std.Map.get_str<V: std.Clone>(m: std.Map<str, V>, key: str) -> V fails { std.NotFound }
```

Looks up `key` in a `Map<str, V>` by borrowed `view str` without cloning `key`.

<div class="ref-item" id="std-Map-get_view" data-of="std.Map"><a class="ref-name" href="#std-Map-get_view">std.Map.get_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map.blood#L598" target="_blank" rel="noopener" title="std.Map.get_view on GitHub">std/map.blood ↗</a></div>

```blood sig
pub fn std.Map.get_view<K: std.Eq + std.Hash, V>(m: std.Map<K, V>, k: K) -> std.Option<view V>
```

Borrows the value at `k` in place as `view V` without copying, or `None` when absent.

<div class="ref-item" id="std-Map-get_view_str" data-of="std.Map"><a class="ref-name" href="#std-Map-get_view_str">std.Map.get_view_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map.blood#L605" target="_blank" rel="noopener" title="std.Map.get_view_str on GitHub">std/map.blood ↗</a></div>

```blood sig
pub fn std.Map.get_view_str<V>(m: std.Map<str, V>, key: str) -> std.Option<view V>
```

Borrows the value at `key` in a `Map<str, V>` as `view V` by borrowed `view str` with zero copies.

<div class="ref-item" id="std-Map-index_of" data-of="std.Map"><a class="ref-name" href="#std-Map-index_of">std.Map.index_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map.blood#L642" target="_blank" rel="noopener" title="std.Map.index_of on GitHub">std/map.blood ↗</a></div>

```blood sig
pub fn std.Map.index_of<K: std.Eq + std.Hash, V>(m: std.Map<K, V>, k: K) -> u64 fails { std.NotFound }
```

The entry index of `k`, or `NotFound`.

<div class="ref-item" id="std-Map-index_of_opt" data-of="std.Map"><a class="ref-name" href="#std-Map-index_of_opt">std.Map.index_of_opt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ops.blood#L6" target="_blank" rel="noopener" title="std.Map.index_of_opt on GitHub">std/map/ops.blood ↗</a></div>

```blood sig
pub fn std.Map.index_of_opt<K: std.Eq + std.Hash, V>(m: Map<K, V>, k: K) -> Option<u64>
```

<div class="ref-item" id="std-Map-index_of_slice" data-of="std.Map"><a class="ref-name" href="#std-Map-index_of_slice">std.Map.index_of_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map.blood#L657" target="_blank" rel="noopener" title="std.Map.index_of_slice on GitHub">std/map.blood ↗</a></div>

```blood sig
pub fn std.Map.index_of_slice<T: std.Eq + std.Hash, V>(m: std.Map<std.Vec<T>, V>, k: [T]) -> u64 fails { std.NotFound }
```

The entry index of the key that equals the borrowed `k`, or `NotFound`, without copying
`k`: `std.Map.index_of_slice<u8, u64>(counts, line[a..b])` looks up raw bytes.

<div class="ref-item" id="std-Map-index_of_slice_opt" data-of="std.Map"><a class="ref-name" href="#std-Map-index_of_slice_opt">std.Map.index_of_slice_opt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ops.blood#L20" target="_blank" rel="noopener" title="std.Map.index_of_slice_opt on GitHub">std/map/ops.blood ↗</a></div>

```blood sig
pub fn std.Map.index_of_slice_opt<T: std.Eq + std.Hash, V>(m: Map<Vec<T>, V>, k: [T]) -> Option<u64>
```

The entry index matching the borrowed slice `k`, or `None`, without copying the key.

<div class="ref-item" id="std-Map-index_of_str" data-of="std.Map"><a class="ref-name" href="#std-Map-index_of_str">std.Map.index_of_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map.blood#L649" target="_blank" rel="noopener" title="std.Map.index_of_str on GitHub">std/map.blood ↗</a></div>

```blood sig
pub fn std.Map.index_of_str<V>(m: std.Map<str, V>, key: str) -> u64 fails { std.NotFound }
```

The entry index of `key` in a `Map<str, V>` by borrowed `view str`, or `NotFound`.

<div class="ref-item" id="std-Map-index_of_str_opt" data-of="std.Map"><a class="ref-name" href="#std-Map-index_of_str_opt">std.Map.index_of_str_opt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ops.blood#L13" target="_blank" rel="noopener" title="std.Map.index_of_str_opt on GitHub">std/map/ops.blood ↗</a></div>

```blood sig
pub fn std.Map.index_of_str_opt<V>(m: Map<str, V>, key: str) -> Option<u64>
```

The entry index of `key` in a `Map<str, V>` by borrowed `view str`, as `Option<u64>`.

<div class="ref-item" id="std-Map-insert" data-of="std.Map"><a class="ref-name" href="#std-Map-insert">std.Map.insert</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/writes.blood#L350" target="_blank" rel="noopener" title="std.Map.insert on GitHub">std/map/writes.blood ↗</a></div>

```blood sig
pub fn std.Map.insert<K: std.Eq + std.Hash, V>(mut m: Map<K, V>, move k: K, move v: V)
```

Sets the value at `k`: a new key goes last, an existing one keeps its place.

<div class="ref-item" id="std-Map-insert_str_view" data-of="std.Map"><a class="ref-name" href="#std-Map-insert_str_view">std.Map.insert_str_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/writes.blood#L358" target="_blank" rel="noopener" title="std.Map.insert_str_view on GitHub">std/map/writes.blood ↗</a></div>

```blood sig
pub fn std.Map.insert_str_view<V>(mut m: Map<str, V>, key: view str, move val: V)
```

Sets the value at `key` using a borrowed `view str`: zero string clone on hit, allocates an
owned `str` key only on a miss. Kept unannotated so `index_of_str_opt` + `insert_str_view`
caller loops do not inline a second `probe_str_home` copy onto their hot hit path.

<div class="ref-item" id="std-Map-into_entries" data-of="std.Map"><a class="ref-name" href="#std-Map-into_entries">std.Map.into_entries</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/table.blood#L315" target="_blank" rel="noopener" title="std.Map.into_entries on GitHub">std/map/table.blood ↗</a></div>

```blood sig
pub fn std.Map.into_entries<K, V>(move m: Map<K, V>) -> Vec<(K, V)>
```

Consumes `m` and moves every `(key, value)` pair out in entry order, so neither `K` nor `V`
needs `Clone`: the pops come off the tail and one `reverse` restores entry order.

<div class="ref-item" id="std-Map-is_empty" data-of="std.Map"><a class="ref-name" href="#std-Map-is_empty">std.Map.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map.blood#L308" target="_blank" rel="noopener" title="std.Map.is_empty on GitHub">std/map.blood ↗</a></div>

```blood sig
pub fn std.Map.is_empty<K, V>(m: std.Map<K, V>) -> bool
```

<div class="ref-item" id="std-Map-keys" data-of="std.Map"><a class="ref-name" href="#std-Map-keys">std.Map.keys</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map.blood#L631" target="_blank" rel="noopener" title="std.Map.keys on GitHub">std/map.blood ↗</a></div>

```blood sig
pub fn std.Map.keys<K: std.Clone, V>(m: std.Map<K, V>) -> std.Vec<K>
```

An owned copy of the map's keys, for a caller that keeps them; [`std.Map.keys_view`](std-map.html#std-Map-keys_view) borrows
the same entries without allocating.

<div class="ref-item" id="std-Map-keys_view" data-of="std.Map"><a class="ref-name" href="#std-Map-keys_view">std.Map.keys_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map.blood#L325" target="_blank" rel="noopener" title="std.Map.keys_view on GitHub">std/map.blood ↗</a></div>

```blood sig
pub fn std.Map.keys_view<K, V>(m: std.Map<K, V>) -> [K]
```

The keys in insertion order as a borrowed slice: no copy and no allocation, for a reader that
only walks them. A later write to `m` that moves an entry ends the view's life.

<div class="ref-item" id="std-Map-len" data-of="std.Map"><a class="ref-name" href="#std-Map-len">std.Map.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map.blood#L303" target="_blank" rel="noopener" title="std.Map.len on GitHub">std/map.blood ↗</a></div>

```blood sig
pub fn std.Map.len<K, V>(m: std.Map<K, V>) -> u64
```

<div class="ref-item" id="std-Map-lookup" data-of="std.Map"><a class="ref-name" href="#std-Map-lookup">std.Map.lookup</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map.blood#L548" target="_blank" rel="noopener" title="std.Map.lookup on GitHub">std/map.blood ↗</a></div>

```blood sig
pub fn std.Map.lookup<K: std.Eq + std.Hash, V: std.Clone>(m: std.Map<K, V>, k: K) -> std.Option<V>
```

An owned clone of the value at `k`, or `None` when the map does not hold it.
Delegates to [`std.Map.get_cloned`](std-map.html#std-Map-get_cloned); prefer [`std.Map.get_cloned`](std-map.html#std-Map-get_cloned) to name the clone or
[`std.Map.get_view`](std-map.html#std-Map-get_view) to borrow the value instead without copying.

<div class="ref-item" id="std-Map-lookup_bytes" data-of="std.Map"><a class="ref-name" href="#std-Map-lookup_bytes">std.Map.lookup_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map.blood#L575" target="_blank" rel="noopener" title="std.Map.lookup_bytes on GitHub">std/map.blood ↗</a></div>

```blood sig
pub fn std.Map.lookup_bytes<V: std.Clone>(m: std.Map<str, V>, key: [u8]) -> std.Option<V>
```

An owned clone of the value at `key` in a `Map<str, V>`, probed by borrowed `[u8]` without
allocating or copying the key, or `None` when absent (including for non-UTF-8 byte slices).

<div class="ref-item" id="std-Map-lookup_str" data-of="std.Map"><a class="ref-name" href="#std-Map-lookup_str">std.Map.lookup_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map.blood#L568" target="_blank" rel="noopener" title="std.Map.lookup_str on GitHub">std/map.blood ↗</a></div>

```blood sig
pub fn std.Map.lookup_str<V: std.Clone>(m: std.Map<str, V>, key: str) -> std.Option<V>
```

An owned clone of the value at `key` in a `Map<str, V>`, probed by borrowed `view str` without
cloning `key`, or `None` when absent. Delegates to [`std.Map.get_cloned_str`](std-map.html#std-Map-get_cloned_str); prefer
[`std.Map.get_cloned_str`](std-map.html#std-Map-get_cloned_str) to name the clone or [`std.Map.get_view_str`](std-map.html#std-Map-get_view_str) to borrow the value
instead without copying.

<div class="ref-item" id="std-Map-modify" data-of="std.Map"><a class="ref-name" href="#std-Map-modify">std.Map.modify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/table.blood#L491" target="_blank" rel="noopener" title="std.Map.modify on GitHub">std/map/table.blood ↗</a></div>

```blood sig
pub fn std.Map.modify<K: std.Eq + std.Hash, V>(mut m: Map<K, V>, k: K, f: |mut V| -> () fails E) -> bool fails E
```

Runs `f` on the value at `k` lent as `mut` in place when `k` is present, without cloning
the key or value or rehashing. Returns `true` when `k` was found and updated, or `false`
when `k` is absent.

<div class="ref-item" id="std-Map-new" data-of="std.Map"><a class="ref-name" href="#std-Map-new">std.Map.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map.blood#L227" target="_blank" rel="noopener" title="std.Map.new on GitHub">std/map.blood ↗</a></div>

```blood sig
pub fn std.Map.new<K, V>() -> std.Map<K, V>
```

An empty map. There's no map literal, so fill it with `insert`.

<div class="ref-item" id="std-Map-pop_at" data-of="std.Map"><a class="ref-name" href="#std-Map-pop_at">std.Map.pop_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ops.blood#L163" target="_blank" rel="noopener" title="std.Map.pop_at on GitHub">std/map/ops.blood ↗</a></div>

```blood sig
pub fn std.Map.pop_at<K, T>(mut m: Map<K, Vec<T>>, i: u64) -> T fails { NotFound }
```

Removes and returns the last item of the `Vec<T>` at entry index `i`, or `NotFound` when it is
empty; the whole `Vec` stays where it is. Traps `bounds_check` past the end.

<div class="ref-item" id="std-Map-push_at" data-of="std.Map"><a class="ref-name" href="#std-Map-push_at">std.Map.push_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ops.blood#L157" target="_blank" rel="noopener" title="std.Map.push_at on GitHub">std/map/ops.blood ↗</a></div>

```blood sig
pub fn std.Map.push_at<K, T>(mut m: Map<K, Vec<T>>, i: u64, move item: T)
```

Appends `item` to the `Vec<T>` at entry index `i`: the append when the caller already probed.
Traps `bounds_check` past the end.

<div class="ref-item" id="std-Map-push_entry" data-of="std.Map"><a class="ref-name" href="#std-Map-push_entry">std.Map.push_entry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ops.blood#L149" target="_blank" rel="noopener" title="std.Map.push_entry on GitHub">std/map/ops.blood ↗</a></div>

```blood sig
pub fn std.Map.push_entry<K: std.Eq + std.Hash, T>(mut m: Map<K, Vec<T>>, move k: K, move item: T)
```

Appends `item` to the `Vec<T>` stored at `k` in place with zero COW clone, creating an
empty `Vec<T>` first when `k` is absent.

<div class="ref-item" id="std-Map-put" data-of="std.Map"><a class="ref-name" href="#std-Map-put">std.Map.put</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ops.blood#L182" target="_blank" rel="noopener" title="std.Map.put on GitHub">std/map/ops.blood ↗</a></div>

```blood sig
pub fn std.Map.put<K: std.Eq + std.Hash, V>(mut m: Map<K, V>, move k: K, move v: V) -> u64
```

Sets the value at `k`, replacing an existing entry where it stands and appending a new one last,
and returns its entry index: one probe where `index_of_opt` then `insert` probes twice.
Places proven misses across all 16 lanes of the home SIMD group without reloading `m.table.ctrl` for
the emptiness check, and defers `h2` + `hash_lo` hits (passing the candidate entry index as a
hint) and multi-match collisions to `std.Map.put_slow` so inline `put` and [`std.Map.insert`](std-map.html#std-Map-insert)
stay free of `Eq`/`values.set` spills.

<div class="ref-item" id="std-Map-remove" data-of="std.Map"><a class="ref-name" href="#std-Map-remove">std.Map.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/writes.blood#L424" target="_blank" rel="noopener" title="std.Map.remove on GitHub">std/map/writes.blood ↗</a></div>

```blood sig
pub fn std.Map.remove<K: std.Eq + std.Hash, V>(mut m: Map<K, V>, k: K) -> Option<V>
```

Removes the entry at `k` and returns its value, or `None` when `k` has none: the last entry
moves into the hole, so its cached hash finds its slot and no key is hashed again. Iteration
order is insertion order until a remove; `shift_remove` keeps it. Checks empty tables and a
home group with no `h2` match and an empty (`0x80`) lane inline so misses avoid calling
`std.Map.remove_slow` and constructing a wide `Option<V>` over `sret`.

<div class="ref-item" id="std-Map-replace" data-of="std.Map"><a class="ref-name" href="#std-Map-replace">std.Map.replace</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ops.blood#L255" target="_blank" rel="noopener" title="std.Map.replace on GitHub">std/map/ops.blood ↗</a></div>

```blood sig
pub fn std.Map.replace<K: std.Eq + std.Hash, V>(mut m: Map<K, V>, move k: K, move v: V) -> Option<V>
```

Replaces the value at `k` in place in a single probe (inserting when absent) and returns the
uniquely owned previous value, preserving insertion order with zero rehash or value copy on hit.
On a proven miss (no matching lane in the 16-slot home group, no tombstones, and a free lane in
that group), commits inline via `map_commit_home` without calling `std.Map.replace_slow`.

<div class="ref-item" id="std-Map-reserve" data-of="std.Map"><a class="ref-name" href="#std-Map-reserve">std.Map.reserve</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map.blood#L268" target="_blank" rel="noopener" title="std.Map.reserve on GitHub">std/map.blood ↗</a></div>

```blood sig
pub fn std.Map.reserve<K, V>(mut m: std.Map<K, V>, additional: u64)
```

Makes room for `additional` more entries with at most one allocation per backing buffer: the
table is rebuilt once at the capacity those entries need, `keys` and `hash_lo` reserve
`additional` slots, and `values` reserves `additional + 1` slots (leaving one scratch slot for
`replace` without over-allocating to the full slot count), so the inserts that follow neither
rebuild the table nor grow a row.
A table that already has the slots, `additional` empty ones, and tombstones below the
early-rebuild threshold (`map_need_reindex_on_tomb`) keeps its index; anything else is rebuilt
at `max(cur_cap, need_cap)` so tombstones are reclaimed without shrinking. `n + additional`
saturates rather than wrapping: a request reaching [`std.Map.MAX_LOAD`](std-map.html#std-Map-MAX_LOAD) traps in
`capacity_for`.

<div class="ref-item" id="std-Map-retain" data-of="std.Map"><a class="ref-name" href="#std-Map-retain">std.Map.retain</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/table.blood#L363" target="_blank" rel="noopener" title="std.Map.retain on GitHub">std/map/table.blood ↗</a></div>

```blood sig
pub fn std.Map.retain<K: std.Eq + std.Hash, V>(mut m: Map<K, V>, keep: |K, V| -> bool fails E) fails E
```

Keeps the entries `keep` accepts and drops the rest, in place. Every verdict is recorded
before anything moves, so a `keep` that fails leaves `m` exactly as it was: no survivor can
overwrite an entry the loop never visited, and no key is ever stored twice. A rejected entry's
slot is erased from its cached `hash_lo` word and a survivor that moves is reseated the same
way, so the table is repaired in place with one small allocation and no rebuild.

<div class="ref-item" id="std-Map-shift_remove" data-of="std.Map"><a class="ref-name" href="#std-Map-shift_remove">std.Map.shift_remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/writes.blood#L514" target="_blank" rel="noopener" title="std.Map.shift_remove on GitHub">std/map/writes.blood ↗</a></div>

```blood sig
pub fn std.Map.shift_remove<K: std.Eq + std.Hash, V>(mut m: Map<K, V>, k: K) -> Option<V>
```

Removes the entry at `k` and returns its value, or `None` when `k` has none. The later
entries move up one in place, so each remaining entry keeps its place with zero copies and
one pass over the slot table, and no key is hashed again.

<div class="ref-item" id="std-Map-take_or" data-of="std.Map"><a class="ref-name" href="#std-Map-take_or">std.Map.take_or</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ops.blood#L302" target="_blank" rel="noopener" title="std.Map.take_or on GitHub">std/map/ops.blood ↗</a></div>

```blood sig
pub fn std.Map.take_or<K: std.Eq + std.Hash, V>(mut m: Map<K, V>, k: K, move fallback: V) -> V
```

Removes and returns the value at `k` without cloning it, or `fallback` when `k` is absent.
[`std.Map.remove`](std-map.html#std-Map-remove) moves the last entry into the hole, which can change iteration order.
Reinserting `k` appends it. To update in place, use [`std.Map.with_value_mut`](std-map.html#std-Map-with_value_mut) by index
or [`std.Map.update_or_insert`](std-map.html#std-Map-update_or_insert) or [`std.Map.replace`](std-map.html#std-Map-replace) by key. To remove while preserving
order, use [`std.Map.shift_remove`](std-map.html#std-Map-shift_remove).

<div class="ref-item" id="std-Map-take_or_default" data-of="std.Map"><a class="ref-name" href="#std-Map-take_or_default">std.Map.take_or_default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ops.blood#L309" target="_blank" rel="noopener" title="std.Map.take_or_default on GitHub">std/map/ops.blood ↗</a></div>

```blood sig
pub fn std.Map.take_or_default<K: std.Eq + std.Hash, V: std.Default>(mut m: Map<K, V>, k: K) -> V
```

Like [`std.Map.take_or`](std-map.html#std-Map-take_or), but returns `V.default()` when `k` is absent.
[`std.Map.remove`](std-map.html#std-Map-remove) moves the last entry into the hole; reinserting `k` appends it.
Use [`std.Map.shift_remove`](std-map.html#std-Map-shift_remove) to preserve order on removal.

<div class="ref-item" id="std-Map-update_or_insert" data-of="std.Map"><a class="ref-name" href="#std-Map-update_or_insert">std.Map.update_or_insert</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/table.blood#L389" target="_blank" rel="noopener" title="std.Map.update_or_insert on GitHub">std/map/table.blood ↗</a></div>

```blood sig
pub fn std.Map.update_or_insert<K: std.Eq + std.Hash, V>(mut m: Map<K, V>, move k: K, make: || -> V from { make } fails E, update: |mut V| -> () fails E) -> u64 fails E
```

Updates the value at `k` in place with `update` when present, or inserts `make()` when
absent, in a single probe with no key rehash and no `Clone` requirement on `V`.
Returns the entry index of `k` so callers can keep reading or mutating without probing again.

<div class="ref-item" id="std-Map-update_or_insert_str" data-of="std.Map"><a class="ref-name" href="#std-Map-update_or_insert_str">std.Map.update_or_insert_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/table.blood#L413" target="_blank" rel="noopener" title="std.Map.update_or_insert_str on GitHub">std/map/table.blood ↗</a></div>

```blood sig
pub fn std.Map.update_or_insert_str<V>(mut m: Map<str, V>, key: view str, make: || -> V from { make } fails E, update: |mut V| -> () fails E) -> u64 fails E
```

Updates the value at borrowed `key` in a `Map<str, V>` in place with `update` when present,
or inserts `make()` (cloning `key` into an owned `str` only on a miss) when absent, in a
single probe with zero heap allocations on hit and no `Clone` requirement on `V`.
Returns the entry index of `key`.

<div class="ref-item" id="std-Map-values" data-of="std.Map"><a class="ref-name" href="#std-Map-values">std.Map.values</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map.blood#L636" target="_blank" rel="noopener" title="std.Map.values on GitHub">std/map.blood ↗</a></div>

```blood sig
pub fn std.Map.values<K, V: std.Clone>(m: std.Map<K, V>) -> std.Vec<V>
```

An owned copy of the map's values; [`std.Map.values_view`](std-map.html#std-Map-values_view) borrows them instead.

<div class="ref-item" id="std-Map-values_view" data-of="std.Map"><a class="ref-name" href="#std-Map-values_view">std.Map.values_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map.blood#L330" target="_blank" rel="noopener" title="std.Map.values_view on GitHub">std/map.blood ↗</a></div>

```blood sig
pub fn std.Map.values_view<K, V>(m: std.Map<K, V>) -> [V]
```

The values in insertion order as a borrowed slice: no copy and no allocation.

<div class="ref-item" id="std-Map-values_view_mut" data-of="std.Map"><a class="ref-name" href="#std-Map-values_view_mut">std.Map.values_view_mut</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/table.blood#L298" target="_blank" rel="noopener" title="std.Map.values_view_mut on GitHub">std/map/table.blood ↗</a></div>

```blood sig
pub fn std.Map.values_view_mut<K, V>(mut m: Map<K, V>) -> [V]
```

The values in entry order as a mutable borrowed slice: no copy and no allocation. The keys
stay sealed to `std`, so an entry's cached `hash_lo` word cannot go stale through this view.

<div class="ref-item" id="std-Map-with_capacity" data-of="std.Map"><a class="ref-name" href="#std-Map-with_capacity">std.Map.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map.blood#L246" target="_blank" rel="noopener" title="std.Map.with_capacity on GitHub">std/map.blood ↗</a></div>

```blood sig
pub fn std.Map.with_capacity<K, V>(n: u64) -> std.Map<K, V>
```

A map with room for `n` entries up front (when `n > 0`, at most one allocation per backing
buffer: `ctrl`, `idx`, `keys`, `values`, and `hash_lo`): the table is sized for `n` at 75% max
load (87.5% from 262,144 slots up) and the entry rows are reserved, so `n` inserts rebuild no
table and grow no row. Traps when `n` reaches [`std.Map.MAX_LOAD`](std-map.html#std-Map-MAX_LOAD).
It needs no `K: std.Eq + std.Hash` because it looks nothing up:
`std.Map.with_capacity<str, u64>(64)`.

<div class="ref-item" id="std-Map-with_value_mut" data-of="std.Map"><a class="ref-name" href="#std-Map-with_value_mut">std.Map.with_value_mut</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ops.blood#L170" target="_blank" rel="noopener" title="std.Map.with_value_mut on GitHub">std/map/ops.blood ↗</a></div>

```blood sig
pub fn std.Map.with_value_mut<K, V>(mut m: Map<K, V>, i: u64, f: |mut V| -> ())
```

Runs `f` on the value at entry index `i` lent as `mut`, in place and without copying the entry:
a nested container or a scalar is changed where the table holds it. Traps `bounds_check` past
the end.

</div>

<div class="ref-item" id="std-OrderedMap"><a class="ref-name" href="#std-OrderedMap">std.OrderedMap</a><a class="ref-of" href="#of-std-OrderedMap">24 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ordered.blood#L35" target="_blank" rel="noopener" title="std.OrderedMap on GitHub">std/map/ordered.blood ↗</a></div>

```blood sig
pub struct std.OrderedMap<K, V>
```

A map of keys and values that iterates in insertion order, updates in place and removes in O(1)
amortized time: lazy `order`/`seat`/`rank` track insertion order and a 16-way SIMD SwissTable
(`ctrl` + `idx`) backs lookups at 75% max load.
Backed by a fast deterministic unseeded hash (`std.Hash` + `swar_mix`). Do not feed untrusted
internet keys into `std.OrderedMap`; use `std.SecureMap`.

<div class="ref-members" id="of-std-OrderedMap">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-OrderedMap-at_index" data-of="std.OrderedMap"><a class="ref-name" href="#std-OrderedMap-at_index">std.OrderedMap.at_index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ordered.blood#L614" target="_blank" rel="noopener" title="std.OrderedMap.at_index on GitHub">std/map/ordered.blood ↗</a></div>

```blood sig
pub fn std.OrderedMap.at_index<K: std.Clone, V: std.Clone>(m: std.OrderedMap<K, V>, i: u64) -> (K, V) fails { NotFound }
```

The `(key, value)` pair at insertion position `i`, or `NotFound` past the last.

<div class="ref-item" id="std-OrderedMap-capacity" data-of="std.OrderedMap"><a class="ref-name" href="#std-OrderedMap-capacity">std.OrderedMap.capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ordered.blood#L357" target="_blank" rel="noopener" title="std.OrderedMap.capacity on GitHub">std/map/ordered.blood ↗</a></div>

```blood sig
pub fn std.OrderedMap.capacity<K, V>(m: std.OrderedMap<K, V>) -> u64
```

The slots the table holds, so a caller can tell a pre-sized map from a grown one.

<div class="ref-item" id="std-OrderedMap-clear" data-of="std.OrderedMap"><a class="ref-name" href="#std-OrderedMap-clear">std.OrderedMap.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ordered.blood#L369" target="_blank" rel="noopener" title="std.OrderedMap.clear on GitHub">std/map/ordered.blood ↗</a></div>

```blood sig
pub fn std.OrderedMap.clear<K, V>(mut m: std.OrderedMap<K, V>)
```

Removes every entry while keeping the allocated rows and slot table, so a map cleared and
refilled across rounds allocates once.

<div class="ref-item" id="std-OrderedMap-contains" data-of="std.OrderedMap"><a class="ref-name" href="#std-OrderedMap-contains">std.OrderedMap.contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ordered.blood#L381" target="_blank" rel="noopener" title="std.OrderedMap.contains on GitHub">std/map/ordered.blood ↗</a></div>

```blood sig
pub fn std.OrderedMap.contains<K: std.Eq + std.Hash, V>(m: std.OrderedMap<K, V>, k: K) -> bool
```

<div class="ref-item" id="std-OrderedMap-entries" data-of="std.OrderedMap"><a class="ref-name" href="#std-OrderedMap-entries">std.OrderedMap.entries</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ordered.blood#L537" target="_blank" rel="noopener" title="std.OrderedMap.entries on GitHub">std/map/ordered.blood ↗</a></div>

```blood sig
pub fn std.OrderedMap.entries<K: std.Clone, V: std.Clone>(m: std.OrderedMap<K, V>) -> Vec<(K, V)>
```

An owned copy of every `(key, value)` pair in insertion order: the shape a map literal has.

<div class="ref-item" id="std-OrderedMap-for_each" data-of="std.OrderedMap"><a class="ref-name" href="#std-OrderedMap-for_each">std.OrderedMap.for_each</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ordered.blood#L580" target="_blank" rel="noopener" title="std.OrderedMap.for_each on GitHub">std/map/ordered.blood ↗</a></div>

```blood sig
pub fn std.OrderedMap.for_each<K, V>(m: std.OrderedMap<K, V>, f: |K, V| -> () fails E) fails E
```

Runs `f` on every `(key, value)` pair in insertion order, borrowing each without copying.

<div class="ref-item" id="std-OrderedMap-for_each_mut" data-of="std.OrderedMap"><a class="ref-name" href="#std-OrderedMap-for_each_mut">std.OrderedMap.for_each_mut</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ordered.blood#L596" target="_blank" rel="noopener" title="std.OrderedMap.for_each_mut on GitHub">std/map/ordered.blood ↗</a></div>

```blood sig
pub fn std.OrderedMap.for_each_mut<K, V>(mut m: std.OrderedMap<K, V>, f: |K, mut V| -> () fails E) fails E
```

Runs `f` on every `(key, mut value)` pair in insertion order, lending each value in place.

<div class="ref-item" id="std-OrderedMap-get" data-of="std.OrderedMap"><a class="ref-name" href="#std-OrderedMap-get">std.OrderedMap.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ordered.blood#L387" target="_blank" rel="noopener" title="std.OrderedMap.get on GitHub">std/map/ordered.blood ↗</a></div>

```blood sig
pub fn std.OrderedMap.get<K: std.Eq + std.Hash, V: std.Clone>(m: std.OrderedMap<K, V>, k: K) -> V fails { NotFound }
```

The value at `k`, or `NotFound` when the map does not hold it.

<div class="ref-item" id="std-OrderedMap-get_cloned" data-of="std.OrderedMap"><a class="ref-name" href="#std-OrderedMap-get_cloned">std.OrderedMap.get_cloned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ordered.blood#L395" target="_blank" rel="noopener" title="std.OrderedMap.get_cloned on GitHub">std/map/ordered.blood ↗</a></div>

```blood sig
pub fn std.OrderedMap.get_cloned<K: std.Eq + std.Hash, V: std.Clone>(m: std.OrderedMap<K, V>, k: K) -> Option<V>
```

An owned clone of the value at `k`, or `None` when the map does not hold it. The clone is
explicit and names its cost; [`std.OrderedMap.get_view`](std-map.html#std-OrderedMap-get_view) borrows the value instead and copies
nothing.

<div class="ref-item" id="std-OrderedMap-get_view" data-of="std.OrderedMap"><a class="ref-name" href="#std-OrderedMap-get_view">std.OrderedMap.get_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ordered.blood#L401" target="_blank" rel="noopener" title="std.OrderedMap.get_view on GitHub">std/map/ordered.blood ↗</a></div>

```blood sig
pub fn std.OrderedMap.get_view<K: std.Eq + std.Hash, V>(m: std.OrderedMap<K, V>, k: K) -> Option<view V>
```

Borrows the value at `k` in place as `view V` without copying, or `None` when it is absent.

<div class="ref-item" id="std-OrderedMap-insert" data-of="std.OrderedMap"><a class="ref-name" href="#std-OrderedMap-insert">std.OrderedMap.insert</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ordered.blood#L408" target="_blank" rel="noopener" title="std.OrderedMap.insert on GitHub">std/map/ordered.blood ↗</a></div>

```blood sig
pub fn std.OrderedMap.insert<K: std.Eq + std.Hash, V>(mut m: std.OrderedMap<K, V>, move k: K, move v: V)
```

Sets the value at `k`: a new key goes last, an existing one keeps its place and overwrites its
value in place. Neither key nor value is cloned, and the stored key stays the owned instance.

<div class="ref-item" id="std-OrderedMap-into_entries" data-of="std.OrderedMap"><a class="ref-name" href="#std-OrderedMap-into_entries">std.OrderedMap.into_entries</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ordered.blood#L552" target="_blank" rel="noopener" title="std.OrderedMap.into_entries on GitHub">std/map/ordered.blood ↗</a></div>

```blood sig
pub fn std.OrderedMap.into_entries<K, V>(move m: std.OrderedMap<K, V>) -> Vec<(K, V)>
```

Consumes `m` and moves every `(key, value)` pair out in insertion order without `Clone`.

<div class="ref-item" id="std-OrderedMap-is_empty" data-of="std.OrderedMap"><a class="ref-name" href="#std-OrderedMap-is_empty">std.OrderedMap.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ordered.blood#L364" target="_blank" rel="noopener" title="std.OrderedMap.is_empty on GitHub">std/map/ordered.blood ↗</a></div>

```blood sig
pub fn std.OrderedMap.is_empty<K, V>(m: std.OrderedMap<K, V>) -> bool
```

<div class="ref-item" id="std-OrderedMap-key_at" data-of="std.OrderedMap"><a class="ref-name" href="#std-OrderedMap-key_at">std.OrderedMap.key_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ordered.blood#L621" target="_blank" rel="noopener" title="std.OrderedMap.key_at on GitHub">std/map/ordered.blood ↗</a></div>

```blood sig
pub fn std.OrderedMap.key_at<K: std.Clone, V>(m: std.OrderedMap<K, V>, i: u64) -> K fails { NotFound }
```

The key at insertion position `i`, or `NotFound` past the last.

<div class="ref-item" id="std-OrderedMap-key_view_at" data-of="std.OrderedMap"><a class="ref-name" href="#std-OrderedMap-key_view_at">std.OrderedMap.key_view_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ordered.blood#L635" target="_blank" rel="noopener" title="std.OrderedMap.key_view_at on GitHub">std/map/ordered.blood ↗</a></div>

```blood sig
pub fn std.OrderedMap.key_view_at<K, V>(m: std.OrderedMap<K, V>, i: u64) -> Option<view K>
```

Borrows the key at insertion position `i` as `view K`, or `None` past the last.

<div class="ref-item" id="std-OrderedMap-keys" data-of="std.OrderedMap"><a class="ref-name" href="#std-OrderedMap-keys">std.OrderedMap.keys</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ordered.blood#L513" target="_blank" rel="noopener" title="std.OrderedMap.keys on GitHub">std/map/ordered.blood ↗</a></div>

```blood sig
pub fn std.OrderedMap.keys<K: std.Clone, V>(m: std.OrderedMap<K, V>) -> Vec<K>
```

An owned copy of the keys in insertion order, for a caller that keeps them.

<div class="ref-item" id="std-OrderedMap-len" data-of="std.OrderedMap"><a class="ref-name" href="#std-OrderedMap-len">std.OrderedMap.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ordered.blood#L361" target="_blank" rel="noopener" title="std.OrderedMap.len on GitHub">std/map/ordered.blood ↗</a></div>

```blood sig
pub fn std.OrderedMap.len<K, V>(m: std.OrderedMap<K, V>) -> u64
```

The number of live entries: what `entries` holds in order.

<div class="ref-item" id="std-OrderedMap-new" data-of="std.OrderedMap"><a class="ref-name" href="#std-OrderedMap-new">std.OrderedMap.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ordered.blood#L333" target="_blank" rel="noopener" title="std.OrderedMap.new on GitHub">std/map/ordered.blood ↗</a></div>

```blood sig
pub fn std.OrderedMap.new<K, V>() -> std.OrderedMap<K, V>
```

The empty map: no rows and no slot table, so it allocates nothing until the first insert.

<div class="ref-item" id="std-OrderedMap-remove" data-of="std.OrderedMap"><a class="ref-name" href="#std-OrderedMap-remove">std.OrderedMap.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ordered.blood#L465" target="_blank" rel="noopener" title="std.OrderedMap.remove on GitHub">std/map/ordered.blood ↗</a></div>

```blood sig
pub fn std.OrderedMap.remove<K: std.Eq + std.Hash, V>(mut m: std.OrderedMap<K, V>, k: K) -> Option<V>
```

Removes the entry at `k` and returns its value, or `None` when absent. The slot becomes empty
(or a tombstone if its 16-slot group is full) and the order position becomes a hole in O(1),
the last cell moves into the hole, and the rows compact once holes reach half.

<div class="ref-item" id="std-OrderedMap-replace" data-of="std.OrderedMap"><a class="ref-name" href="#std-OrderedMap-replace">std.OrderedMap.replace</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ordered.blood#L448" target="_blank" rel="noopener" title="std.OrderedMap.replace on GitHub">std/map/ordered.blood ↗</a></div>

```blood sig
pub fn std.OrderedMap.replace<K: std.Eq + std.Hash, V>(mut m: std.OrderedMap<K, V>, move k: K, move v: V) -> Option<V>
```

Replaces the value at `k` in place in a single probe (inserting when absent) and returns the
uniquely owned previous value, preserving insertion order with zero rehash or value copy on hit.

<div class="ref-item" id="std-OrderedMap-value_at" data-of="std.OrderedMap"><a class="ref-name" href="#std-OrderedMap-value_at">std.OrderedMap.value_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ordered.blood#L628" target="_blank" rel="noopener" title="std.OrderedMap.value_at on GitHub">std/map/ordered.blood ↗</a></div>

```blood sig
pub fn std.OrderedMap.value_at<K, V: std.Clone>(m: std.OrderedMap<K, V>, i: u64) -> V fails { NotFound }
```

The value at insertion position `i`, or `NotFound` past the last.

<div class="ref-item" id="std-OrderedMap-value_view_at" data-of="std.OrderedMap"><a class="ref-name" href="#std-OrderedMap-value_view_at">std.OrderedMap.value_view_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ordered.blood#L642" target="_blank" rel="noopener" title="std.OrderedMap.value_view_at on GitHub">std/map/ordered.blood ↗</a></div>

```blood sig
pub fn std.OrderedMap.value_view_at<K, V>(m: std.OrderedMap<K, V>, i: u64) -> Option<view V>
```

Borrows the value at insertion position `i` as `view V`, or `None` past the last.

<div class="ref-item" id="std-OrderedMap-values" data-of="std.OrderedMap"><a class="ref-name" href="#std-OrderedMap-values">std.OrderedMap.values</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ordered.blood#L525" target="_blank" rel="noopener" title="std.OrderedMap.values on GitHub">std/map/ordered.blood ↗</a></div>

```blood sig
pub fn std.OrderedMap.values<K, V: std.Clone>(m: std.OrderedMap<K, V>) -> Vec<V>
```

An owned copy of the values in insertion order; `get_view` borrows one instead.

<div class="ref-item" id="std-OrderedMap-with_capacity" data-of="std.OrderedMap"><a class="ref-name" href="#std-OrderedMap-with_capacity">std.OrderedMap.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ordered.blood#L343" target="_blank" rel="noopener" title="std.OrderedMap.with_capacity on GitHub">std/map/ordered.blood ↗</a></div>

```blood sig
pub fn std.OrderedMap.with_capacity<K, V>(n: u64) -> std.OrderedMap<K, V>
```

A map with slot room for `n` entries (`n < OM_MAX_ENTRIES`, trapping on overflow before
allocating), so `n` inserts rebuild no table and grow no row; a `replace` hit hands its old
value back through one spare `values` cell.

</div>

<div class="ref-item" id="std-SecureMap"><a class="ref-name" href="#std-SecureMap">std.SecureMap</a><a class="ref-of" href="#of-std-SecureMap">31 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L108" target="_blank" rel="noopener" title="std.SecureMap on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
pub struct std.SecureMap<K, V>
```

Keyed hash map defending untrusted-key workloads against algorithmic hash-flooding (HashDoS).

<div class="ref-members" id="of-std-SecureMap">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-SecureMap-capacity_bytes" data-of="std.SecureMap"><a class="ref-name" href="#std-SecureMap-capacity_bytes">std.SecureMap.capacity_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L162" target="_blank" rel="noopener" title="std.SecureMap.capacity_bytes on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
pub fn std.SecureMap.capacity_bytes<K, V>(cap: u64) -> Option<u64>
```

Returns the logical backing-buffer payload bytes requested by
`SecureMap.with_key_and_capacity` and `SecureMap.with_capacity`: `cap` `keys`, `cap + 1`
`values` (one spare overwrite slot), `cap` `u64` `hashes`, `u64` `slots` (power of two, at
least 8, at most 75% load), and `ctrl` (one byte per slot plus its 8-byte mirror). Returns
`.Some(0)` for `cap == 0` (`with_key_and_capacity` allocates nothing), and `.None` when `cap`
exceeds the maximum entry count (`0xc0_0000_0000`) or the `u64` byte sum overflows. Excludes
`std.mem.size_of<SecureMap<K, V>>()`, heap payloads owned by `K` or `V`, host allocator
headers and overhead, per-buffer 8-byte trailing guard bytes, and `Vec`/`buf` size-class
capacity or block rounding.

<div class="ref-item" id="std-SecureMap-clear" data-of="std.SecureMap"><a class="ref-name" href="#std-SecureMap-clear">std.SecureMap.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L538" target="_blank" rel="noopener" title="std.SecureMap.clear on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
pub fn std.SecureMap.clear<K, V>(mut m: SecureMap<K, V>)
```

Remove every entry while preserving the map's `SipKey` and allocated slot capacity.

<div class="ref-item" id="std-SecureMap-contains" data-of="std.SecureMap"><a class="ref-name" href="#std-SecureMap-contains">std.SecureMap.contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L186" target="_blank" rel="noopener" title="std.SecureMap.contains on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
pub fn std.SecureMap.contains<K: Eq + SipHash, V>(m: SecureMap<K, V>, k: K) -> bool
```

<div class="ref-item" id="std-SecureMap-contains_str" data-of="std.SecureMap"><a class="ref-name" href="#std-SecureMap-contains_str">std.SecureMap.contains_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L245" target="_blank" rel="noopener" title="std.SecureMap.contains_str on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
pub fn std.SecureMap.contains_str<V>(m: SecureMap<str, V>, key: str) -> bool
```

Whether `m` contains `key`, probed by borrowed `view str` with zero allocations.

<div class="ref-item" id="std-SecureMap-ensure_str" data-of="std.SecureMap"><a class="ref-name" href="#std-SecureMap-ensure_str">std.SecureMap.ensure_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L364" target="_blank" rel="noopener" title="std.SecureMap.ensure_str on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
pub fn std.SecureMap.ensure_str<V>(mut m: SecureMap<str, V>, key: view str, move val: V) -> u64
```

Ensures `key` is present in a `SecureMap<str, V>` by borrowed `view str` in a single probe:
zero string clone, zero heap allocations, and no value overwrite on hit; allocates an owned
`str` key and inserts `val` only on a miss. Returns the entry index.

<div class="ref-item" id="std-SecureMap-for_each" data-of="std.SecureMap"><a class="ref-name" href="#std-SecureMap-for_each">std.SecureMap.for_each</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L549" target="_blank" rel="noopener" title="std.SecureMap.for_each on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
pub fn std.SecureMap.for_each<K, V>(m: SecureMap<K, V>, f: |K, V| -> () fails E) fails E
```

Runs `f` on every `(key, value)` entry in entry order, borrowing each without copying.

<div class="ref-item" id="std-SecureMap-get" data-of="std.SecureMap"><a class="ref-name" href="#std-SecureMap-get">std.SecureMap.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L206" target="_blank" rel="noopener" title="std.SecureMap.get on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
pub fn std.SecureMap.get<K: Eq + SipHash, V: Clone>(m: SecureMap<K, V>, k: K) -> V fails { NotFound }
```

Return a clone of the value for `k`, or fail with `std.NotFound`.

<div class="ref-item" id="std-SecureMap-get_cloned" data-of="std.SecureMap"><a class="ref-name" href="#std-SecureMap-get_cloned">std.SecureMap.get_cloned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L214" target="_blank" rel="noopener" title="std.SecureMap.get_cloned on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
pub fn std.SecureMap.get_cloned<K: Eq + SipHash, V: Clone>(m: SecureMap<K, V>, k: K) -> Option<V>
```

An owned clone of the value for `k`, or `.None` when absent. The clone is explicit and names
its cost; `SecureMap.get_view` borrows the value instead and copies nothing.

<div class="ref-item" id="std-SecureMap-get_cloned_str" data-of="std.SecureMap"><a class="ref-name" href="#std-SecureMap-get_cloned_str">std.SecureMap.get_cloned_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L229" target="_blank" rel="noopener" title="std.SecureMap.get_cloned_str on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
pub fn std.SecureMap.get_cloned_str<V: Clone>(m: SecureMap<str, V>, key: str) -> Option<V>
```

An owned clone of the value at `key` in a `SecureMap<str, V>`, probed by borrowed `view str`
without cloning `key`, or `.None` when absent; `SecureMap.get_view_str` borrows instead.

<div class="ref-item" id="std-SecureMap-get_view" data-of="std.SecureMap"><a class="ref-name" href="#std-SecureMap-get_view">std.SecureMap.get_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L221" target="_blank" rel="noopener" title="std.SecureMap.get_view on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
pub fn std.SecureMap.get_view<K: Eq + SipHash, V>(m: SecureMap<K, V>, k: K) -> Option<view V>
```

Borrows the value at `k` in place as `view V` without copying, or `.None` when absent.

<div class="ref-item" id="std-SecureMap-get_view_str" data-of="std.SecureMap"><a class="ref-name" href="#std-SecureMap-get_view_str">std.SecureMap.get_view_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L238" target="_blank" rel="noopener" title="std.SecureMap.get_view_str on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
pub fn std.SecureMap.get_view_str<V>(m: SecureMap<str, V>, key: str) -> Option<view V>
```

Borrows the value at `key` in a `SecureMap<str, V>` as `view V` by borrowed `view str` with
zero copies, or `.None` when absent.

<div class="ref-item" id="std-SecureMap-index_of_slice" data-of="std.SecureMap"><a class="ref-name" href="#std-SecureMap-index_of_slice">std.SecureMap.index_of_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L259" target="_blank" rel="noopener" title="std.SecureMap.index_of_slice on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
pub fn std.SecureMap.index_of_slice<V>(m: SecureMap<Vec<u8>, V>, k: [u8]) -> u64 fails { NotFound }
```

The entry index of the `Vec<u8>` key matching borrowed `k`, or `std.NotFound`, hashed with
`m`'s `SipKey` without copying or allocating `k`.

<div class="ref-item" id="std-SecureMap-index_of_slice_opt" data-of="std.SecureMap"><a class="ref-name" href="#std-SecureMap-index_of_slice_opt">std.SecureMap.index_of_slice_opt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L267" target="_blank" rel="noopener" title="std.SecureMap.index_of_slice_opt on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
pub fn std.SecureMap.index_of_slice_opt<V>(m: SecureMap<Vec<u8>, V>, k: [u8]) -> Option<u64>
```

The entry index of the `Vec<u8>` key matching borrowed `k`, or `.None`, hashed with `m`'s
`SipKey` without copying or allocating `k`.

<div class="ref-item" id="std-SecureMap-index_of_str_opt" data-of="std.SecureMap"><a class="ref-name" href="#std-SecureMap-index_of_str_opt">std.SecureMap.index_of_str_opt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L251" target="_blank" rel="noopener" title="std.SecureMap.index_of_str_opt on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
pub fn std.SecureMap.index_of_str_opt<V>(m: SecureMap<str, V>, key: str) -> Option<u64>
```

The entry index of `key` in a `SecureMap<str, V>` by borrowed `view str`, or `.None`.

<div class="ref-item" id="std-SecureMap-insert" data-of="std.SecureMap"><a class="ref-name" href="#std-SecureMap-insert">std.SecureMap.insert</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L288" target="_blank" rel="noopener" title="std.SecureMap.insert on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
pub fn std.SecureMap.insert<K: Eq + SipHash, V>(mut m: SecureMap<K, V>, move k: K, move v: V)
```

Sets `k` to `v`: a new key goes last and an existing one keeps its place, the same split
`std.Map.insert` makes.

<div class="ref-item" id="std-SecureMap-is_empty" data-of="std.SecureMap"><a class="ref-name" href="#std-SecureMap-is_empty">std.SecureMap.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L184" target="_blank" rel="noopener" title="std.SecureMap.is_empty on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
pub fn std.SecureMap.is_empty<K, V>(m: SecureMap<K, V>) -> bool
```

<div class="ref-item" id="std-SecureMap-keys" data-of="std.SecureMap"><a class="ref-name" href="#std-SecureMap-keys">std.SecureMap.keys</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L187" target="_blank" rel="noopener" title="std.SecureMap.keys on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
pub fn std.SecureMap.keys<K: Clone, V>(m: SecureMap<K, V>) -> Vec<K>
```

<div class="ref-item" id="std-SecureMap-keys_view" data-of="std.SecureMap"><a class="ref-name" href="#std-SecureMap-keys_view">std.SecureMap.keys_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L193" target="_blank" rel="noopener" title="std.SecureMap.keys_view on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
pub fn std.SecureMap.keys_view<K, V>(m: SecureMap<K, V>) -> [K]
```

The keys in entry order as a borrowed slice without copying or allocating. A later write to
`m` that inserts, removes, or moves entries ends the view's life.

<div class="ref-item" id="std-SecureMap-len" data-of="std.SecureMap"><a class="ref-name" href="#std-SecureMap-len">std.SecureMap.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L182" target="_blank" rel="noopener" title="std.SecureMap.len on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
pub fn std.SecureMap.len<K, V>(m: SecureMap<K, V>) -> u64
```

<div class="ref-item" id="std-SecureMap-new" data-of="std.SecureMap"><a class="ref-name" href="#std-SecureMap-new">std.SecureMap.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L121" target="_blank" rel="noopener" title="std.SecureMap.new on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
pub fn std.SecureMap.new<K, V>() -> SecureMap<K, V> needs { std.sys.Random } fails { std.sys.IoError }
```

Create an empty `SecureMap` seeded with a fresh 128-bit key from `std.sys.Random`.

<div class="ref-item" id="std-SecureMap-push_at" data-of="std.SecureMap"><a class="ref-name" href="#std-SecureMap-push_at">std.SecureMap.push_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L275" target="_blank" rel="noopener" title="std.SecureMap.push_at on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
pub fn std.SecureMap.push_at<K, T>(mut m: SecureMap<K, Vec<T>>, i: u64, move item: T)
```

Appends `item` to the `Vec<T>` at entry index `i` without touching keys or table slots.
Traps `bounds_check` past the end.

<div class="ref-item" id="std-SecureMap-put" data-of="std.SecureMap"><a class="ref-name" href="#std-SecureMap-put">std.SecureMap.put</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L298" target="_blank" rel="noopener" title="std.SecureMap.put on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
pub fn std.SecureMap.put<K: Eq + SipHash, V>(mut m: SecureMap<K, V>, move k: K, move v: V) -> u64
```

Sets `k` to `v` and returns its entry index, like `std.Map.put`: a new key goes last, an
existing one keeps its place, so one probe both writes and addresses the entry. One control
window at the home slot settles an overwrite of its first match and a new key with a free slot
in reach; collisions, longer runs and growth go out of line. A match in the home lane reads
slot `home` itself, as `sm_seek` does.

<div class="ref-item" id="std-SecureMap-remove" data-of="std.SecureMap"><a class="ref-name" href="#std-SecureMap-remove">std.SecureMap.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L445" target="_blank" rel="noopener" title="std.SecureMap.remove on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
pub fn std.SecureMap.remove<K: Eq + SipHash, V>(mut m: SecureMap<K, V>, k: K) -> Option<V>
```

Remove `k` via backward-shift deletion and return its value, or `.None` when absent. The last
entry moves into the gap, so the order changes.

<div class="ref-item" id="std-SecureMap-retain" data-of="std.SecureMap"><a class="ref-name" href="#std-SecureMap-retain">std.SecureMap.retain</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L560" target="_blank" rel="noopener" title="std.SecureMap.retain on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
pub fn std.SecureMap.retain<K: Eq + SipHash, V>(mut m: SecureMap<K, V>, keep: |K, V| -> bool fails E) fails E
```

Keeps the entries `keep` accepts and drops the rest, in place. Every verdict is recorded
before anything moves, so a `keep` that fails leaves `m` exactly as it was. The kept entries can
change order.

<div class="ref-item" id="std-SecureMap-values" data-of="std.SecureMap"><a class="ref-name" href="#std-SecureMap-values">std.SecureMap.values</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L188" target="_blank" rel="noopener" title="std.SecureMap.values on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
pub fn std.SecureMap.values<K, V: Clone>(m: SecureMap<K, V>) -> Vec<V>
```

<div class="ref-item" id="std-SecureMap-values_view" data-of="std.SecureMap"><a class="ref-name" href="#std-SecureMap-values_view">std.SecureMap.values_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L197" target="_blank" rel="noopener" title="std.SecureMap.values_view on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
pub fn std.SecureMap.values_view<K, V>(m: SecureMap<K, V>) -> [V]
```

The values in entry order as a borrowed slice without copying or allocating.

<div class="ref-item" id="std-SecureMap-values_view_mut" data-of="std.SecureMap"><a class="ref-name" href="#std-SecureMap-values_view_mut">std.SecureMap.values_view_mut</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L202" target="_blank" rel="noopener" title="std.SecureMap.values_view_mut on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
pub fn std.SecureMap.values_view_mut<K, V>(mut m: SecureMap<K, V>) -> [V]
```

The values in entry order as a mutable borrowed slice without copying or allocating. Keys
stay sealed, so cached hashes, slots, and control bytes cannot go stale through this view.

<div class="ref-item" id="std-SecureMap-with_capacity" data-of="std.SecureMap"><a class="ref-name" href="#std-SecureMap-with_capacity">std.SecureMap.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L133" target="_blank" rel="noopener" title="std.SecureMap.with_capacity on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
pub fn std.SecureMap.with_capacity<K, V>(cap: u64) -> SecureMap<K, V> needs { std.sys.Random } fails { std.sys.IoError }
```

Create a `SecureMap` with room for at least `cap` entries and a fresh OS random `SipKey`.

<div class="ref-item" id="std-SecureMap-with_key" data-of="std.SecureMap"><a class="ref-name" href="#std-SecureMap-with_key">std.SecureMap.with_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L128" target="_blank" rel="noopener" title="std.SecureMap.with_key on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
pub fn std.SecureMap.with_key<K, V>(key: std.crypto.SipKey) -> SecureMap<K, V>
```

Create an empty `SecureMap` with an explicit `SipKey` (deterministic; `const`-VM safe).

<div class="ref-item" id="std-SecureMap-with_key_and_capacity" data-of="std.SecureMap"><a class="ref-name" href="#std-SecureMap-with_key_and_capacity">std.SecureMap.with_key_and_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L139" target="_blank" rel="noopener" title="std.SecureMap.with_key_and_capacity on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
pub fn std.SecureMap.with_key_and_capacity<K, V>(key: std.crypto.SipKey, cap: u64) -> SecureMap<K, V>
```

Create a `SecureMap` with an explicit `SipKey` and room for at least `cap` entries.

<div class="ref-item" id="std-SecureMap-with_value_mut" data-of="std.SecureMap"><a class="ref-name" href="#std-SecureMap-with_value_mut">std.SecureMap.with_value_mut</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L281" target="_blank" rel="noopener" title="std.SecureMap.with_value_mut on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
pub fn std.SecureMap.with_value_mut<K, V>(mut m: SecureMap<K, V>, i: u64, f: |mut V| -> ())
```

Runs `f` on the value at entry index `i` lent as `mut`, in place and without copying the
entry or touching keys or table slots. Traps `bounds_check` past the end.

</div>

<div class="ref-item" id="std-Set"><a class="ref-name" href="#std-Set">std.Set</a><a class="ref-of" href="#of-std-Set">18 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/table.blood#L542" target="_blank" rel="noopener" title="std.Set on GitHub">std/map/table.blood ↗</a></div>

```blood sig
pub struct std.Set<T>
```

A set of items: a `Map` with no values.

<div class="ref-members" id="of-std-Set">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-Set-capacity" data-of="std.Set"><a class="ref-name" href="#std-Set-capacity">std.Set.capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/table.blood#L557" target="_blank" rel="noopener" title="std.Set.capacity on GitHub">std/map/table.blood ↗</a></div>

```blood sig
pub fn std.Set.capacity<T>(s: Set<T>) -> u64
```

The slots the underlying table holds, matching [`std.Map.capacity`](std-map.html#std-Map-capacity).

<div class="ref-item" id="std-Set-clear" data-of="std.Set"><a class="ref-name" href="#std-Set-clear">std.Set.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/table.blood#L584" target="_blank" rel="noopener" title="std.Set.clear on GitHub">std/map/table.blood ↗</a></div>

```blood sig
pub fn std.Set.clear<T>(mut s: Set<T>)
```

Removes every item while keeping the allocated table capacity.

<div class="ref-item" id="std-Set-contains" data-of="std.Set"><a class="ref-name" href="#std-Set-contains">std.Set.contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/table.blood#L588" target="_blank" rel="noopener" title="std.Set.contains on GitHub">std/map/table.blood ↗</a></div>

```blood sig
pub fn std.Set.contains<T: std.Eq + std.Hash>(s: Set<T>, x: T) -> bool
```

<div class="ref-item" id="std-Set-contains_bytes" data-of="std.Set"><a class="ref-name" href="#std-Set-contains_bytes">std.Set.contains_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/table.blood#L601" target="_blank" rel="noopener" title="std.Set.contains_bytes on GitHub">std/map/table.blood ↗</a></div>

```blood sig
pub fn std.Set.contains_bytes(s: Set<str>, key: [u8]) -> bool
```

Whether `s` contains `key`, probed by borrowed `[u8]` with zero allocations; non-UTF-8 byte
slices safely return `false`.

<div class="ref-item" id="std-Set-contains_str" data-of="std.Set"><a class="ref-name" href="#std-Set-contains_str">std.Set.contains_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/table.blood#L594" target="_blank" rel="noopener" title="std.Set.contains_str on GitHub">std/map/table.blood ↗</a></div>

```blood sig
pub fn std.Set.contains_str(s: Set<str>, key: str) -> bool
```

Whether `s` contains `key`, probed by borrowed `view str` with zero allocations.

<div class="ref-item" id="std-Set-for_each" data-of="std.Set"><a class="ref-name" href="#std-Set-for_each">std.Set.for_each</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/table.blood#L646" target="_blank" rel="noopener" title="std.Set.for_each on GitHub">std/map/table.blood ↗</a></div>

```blood sig
pub fn std.Set.for_each<T>(s: Set<T>, f: |T| -> () fails E) fails E
```

Runs `f` on every item of `s` in entry order, borrowing each without copying.

<div class="ref-item" id="std-Set-insert" data-of="std.Set"><a class="ref-name" href="#std-Set-insert">std.Set.insert</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/table.blood#L607" target="_blank" rel="noopener" title="std.Set.insert on GitHub">std/map/table.blood ↗</a></div>

```blood sig
pub fn std.Set.insert<T: std.Eq + std.Hash>(mut s: Set<T>, move x: T) -> bool
```

Adds `x` last; whether it was new (an item already there keeps its place):
`if std.Set.insert<str>(mut seen, name) { .. first time .. }`.

<div class="ref-item" id="std-Set-insert_str_view" data-of="std.Set"><a class="ref-name" href="#std-Set-insert_str_view">std.Set.insert_str_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/table.blood#L617" target="_blank" rel="noopener" title="std.Set.insert_str_view on GitHub">std/map/table.blood ↗</a></div>

```blood sig
pub fn std.Set.insert_str_view(mut s: Set<str>, key: view str) -> bool
```

Adds `key` last using a borrowed `view str`; whether it was new (an item already there keeps
its place). Single probe: zero string clone and zero heap allocations on hit; allocates an
owned `str` key only on a miss, matching [`std.Map.insert_str_view`](std-map.html#std-Map-insert_str_view).

<div class="ref-item" id="std-Set-is_empty" data-of="std.Set"><a class="ref-name" href="#std-Set-is_empty">std.Set.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/table.blood#L579" target="_blank" rel="noopener" title="std.Set.is_empty on GitHub">std/map/table.blood ↗</a></div>

```blood sig
pub fn std.Set.is_empty<T>(s: Set<T>) -> bool
```

<div class="ref-item" id="std-Set-items" data-of="std.Set"><a class="ref-name" href="#std-Set-items">std.Set.items</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/table.blood#L635" target="_blank" rel="noopener" title="std.Set.items on GitHub">std/map/table.blood ↗</a></div>

```blood sig
pub fn std.Set.items<T: std.Clone>(s: Set<T>) -> Vec<T>
```

A copy of the set's items.

<div class="ref-item" id="std-Set-items_view" data-of="std.Set"><a class="ref-name" href="#std-Set-items_view">std.Set.items_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/table.blood#L640" target="_blank" rel="noopener" title="std.Set.items_view on GitHub">std/map/table.blood ↗</a></div>

```blood sig
pub fn std.Set.items_view<T>(s: Set<T>) -> [T]
```

The set's items in entry order as a borrowed slice, without copying or allocating.

<div class="ref-item" id="std-Set-len" data-of="std.Set"><a class="ref-name" href="#std-Set-len">std.Set.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/table.blood#L574" target="_blank" rel="noopener" title="std.Set.len on GitHub">std/map/table.blood ↗</a></div>

```blood sig
pub fn std.Set.len<T>(s: Set<T>) -> u64
```

<div class="ref-item" id="std-Set-new" data-of="std.Set"><a class="ref-name" href="#std-Set-new">std.Set.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/table.blood#L546" target="_blank" rel="noopener" title="std.Set.new on GitHub">std/map/table.blood ↗</a></div>

```blood sig
pub fn std.Set.new<T>() -> Set<T>
```

<div class="ref-item" id="std-Set-remove" data-of="std.Set"><a class="ref-name" href="#std-Set-remove">std.Set.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/table.blood#L624" target="_blank" rel="noopener" title="std.Set.remove on GitHub">std/map/table.blood ↗</a></div>

```blood sig
pub fn std.Set.remove<T: std.Eq + std.Hash>(mut s: Set<T>, x: T) -> bool
```

Removes `x` and reports whether it was there. The last item moves into the hole, which
can change iteration order. Use [`std.Set.shift_remove`](std-map.html#std-Set-shift_remove) to preserve it.

<div class="ref-item" id="std-Set-reserve" data-of="std.Set"><a class="ref-name" href="#std-Set-reserve">std.Set.reserve</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/table.blood#L563" target="_blank" rel="noopener" title="std.Set.reserve on GitHub">std/map/table.blood ↗</a></div>

```blood sig
pub fn std.Set.reserve<T>(mut s: Set<T>, additional: u64)
```

Makes room for `additional` more items with at most one allocation per backing buffer, as
[`std.Map.reserve`](std-map.html#std-Map-reserve) does.

<div class="ref-item" id="std-Set-retain" data-of="std.Set"><a class="ref-name" href="#std-Set-retain">std.Set.retain</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/table.blood#L655" target="_blank" rel="noopener" title="std.Set.retain on GitHub">std/map/table.blood ↗</a></div>

```blood sig
pub fn std.Set.retain<T: std.Eq + std.Hash>(mut s: Set<T>, keep: |T| -> bool fails E) fails E
```

Keeps the items `keep` accepts and drops the rest in place; if `keep` fails, `s` is untouched.

<div class="ref-item" id="std-Set-shift_remove" data-of="std.Set"><a class="ref-name" href="#std-Set-shift_remove">std.Set.shift_remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/table.blood#L630" target="_blank" rel="noopener" title="std.Set.shift_remove on GitHub">std/map/table.blood ↗</a></div>

```blood sig
pub fn std.Set.shift_remove<T: std.Eq + std.Hash>(mut s: Set<T>, x: T) -> bool
```

Removes `x` and reports whether it was there, keeping every item in order: the later items
move up one, so this costs the set's size.

<div class="ref-item" id="std-Set-with_capacity" data-of="std.Set"><a class="ref-name" href="#std-Set-with_capacity">std.Set.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/table.blood#L552" target="_blank" rel="noopener" title="std.Set.with_capacity on GitHub">std/map/table.blood ↗</a></div>

```blood sig
pub fn std.Set.with_capacity<T>(n: u64) -> Set<T>
```

A set with room for `n` items up front (when `n > 0`, at most one allocation per backing
buffer of the underlying `Map<T, ()>`), by the same rule as [`std.Map.with_capacity`](std-map.html#std-Map-with_capacity).

</div>


## Functions

<div class="ref-item" id="std-json-decode_secure_map"><a class="ref-name" href="#std-json-decode_secure_map">std.json.decode_secure_map</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L887" target="_blank" rel="noopener" title="std.json.decode_secure_map on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
pub fn std.json.decode_secure_map<T: std.Json>(text: str) -> std.SecureMap<str, T> needs { std.sys.Random } fails { std.json.Bad, std.sys.IoError }
```

The `SecureMap<str, T>` that `text` holds, with nothing but whitespace after it, seeded with
a fresh `std.sys.Random` `SipKey`: the HashDoS-safe counterpart of `std.json.decode<Map<str, T>>`.
The fresh key protects only this outer object's keys; an ordinary `Map` nested inside `T`
still uses deterministic hashing.

<div class="ref-item" id="std-json-decode_secure_map_bytes"><a class="ref-name" href="#std-json-decode_secure_map_bytes">std.json.decode_secure_map_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L877" target="_blank" rel="noopener" title="std.json.decode_secure_map_bytes on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
pub fn std.json.decode_secure_map_bytes<T: std.Json>(bytes: [u8]) -> std.SecureMap<str, T> needs { std.sys.Random } fails { std.json.Bad, std.sys.IoError }
```

Reads one JSON object from `bytes` into a new `SecureMap<str, T>` seeded with a fresh
`std.sys.Random` `SipKey`: the HashDoS-safe counterpart of `std.json.decode<Map<str, T>>`.
The fresh key protects only this outer object's keys; an ordinary `Map` nested inside `T`
still uses deterministic hashing.

<div class="ref-item" id="std-json-decode_secure_map_bytes_with_key"><a class="ref-name" href="#std-json-decode_secure_map_bytes_with_key">std.json.decode_secure_map_bytes_with_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L867" target="_blank" rel="noopener" title="std.json.decode_secure_map_bytes_with_key on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
pub fn std.json.decode_secure_map_bytes_with_key<T: std.Json>(bytes: [u8], key: std.crypto.SipKey) -> std.SecureMap<str, T> fails { std.json.Bad }
```

Reads one JSON object from `bytes` into a new `SecureMap<str, T>` keyed by `key`, with
duplicate keys keeping the last value and only trailing JSON whitespace allowed. Deterministic:
for tests, wasm32, or reproducible callers only. Never pass a fixed key for untrusted input;
use [`std.json.decode_secure_map`](std-map.html#std-json-decode_secure_map) or [`std.json.decode_secure_map_bytes`](std-map.html#std-json-decode_secure_map_bytes) instead.

<div class="ref-item" id="std-json-encode_secure_map"><a class="ref-name" href="#std-json-encode_secure_map">std.json.encode_secure_map</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood#L837" target="_blank" rel="noopener" title="std.json.encode_secure_map on GitHub">std/map/secure.blood ↗</a></div>

```blood sig
pub fn std.json.encode_secure_map<T: std.Json>(m: std.SecureMap<str, T>) -> str
```

`m` as JSON object text in entry order, with the same 256-byte zeroed stack scratch, heap
fallback, saturation guard, and UTF-8 repair as [`std.json.encode`](std-json.html#std-json-encode) against a hostile
`T: std.Json` writer. Output is treated as UTF-8 by construction only when `T` is
[`std.json.Value`](std-json.html#std-json-Value) (keys are valid `str` and punctuation is ASCII).


## Constants

<div class="ref-item" id="std-Map-MAX_LOAD"><a class="ref-name" href="#std-Map-MAX_LOAD">std.Map.MAX_LOAD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/map.blood#L74" target="_blank" rel="noopener" title="std.Map.MAX_LOAD on GitHub">std/map.blood ↗</a></div>

```blood sig
pub const std.Map.MAX_LOAD: u64
```

Exclusive upper bound on entry count (`n < std.Map.MAX_LOAD`): 87.5% of 2^32 slots, the
largest table whose slot indices fit in `u32`. Also governs [`std.Set`](std-map.html#std-Set), which wraps
[`std.Map`](std-map.html#std-Map) ([`std.OrderedMap`](std-map.html#std-OrderedMap) keeps its own lower 75%-load cap).


## Trait implementations

<p class="ref-impls"><code id="std-Default_for_Map">impl&lt;K, V> std.Default for std.Map&lt;K, V></code> <code id="std-Default_for_OrderedMap">impl&lt;K, V> std.Default for std.OrderedMap&lt;K, V></code> <code id="std-Default_for_Set">impl&lt;T> std.Default for std.Set&lt;T></code> <code id="std-Eq_for_Map">impl&lt;K: std.Eq + std.Hash, V: std.Eq> std.Eq for std.Map&lt;K, V></code> <code id="std-Eq_for_OrderedMap">impl&lt;K: std.Eq, V: std.Eq> std.Eq for std.OrderedMap&lt;K, V></code> <code id="std-Eq_for_Set">impl&lt;T: std.Eq + std.Hash> std.Eq for std.Set&lt;T></code> <code id="std-Show_for_Map">impl&lt;K: std.Show, V: std.Show> std.Show for std.Map&lt;K, V></code> <code id="std-Show_for_OrderedMap">impl&lt;K: std.Show, V: std.Show> std.Show for std.OrderedMap&lt;K, V></code> <code id="std-Show_for_Set">impl&lt;T: std.Show> std.Show for std.Set&lt;T></code> <code id="std-SipHash_for_bool">SipHash for bool</code> <code id="std-SipHash_for_bytes_Bytes">SipHash for std.bytes.Bytes</code> <code id="std-SipHash_for_i16">SipHash for i16</code> <code id="std-SipHash_for_i32">SipHash for i32</code> <code id="std-SipHash_for_i64">SipHash for i64</code> <code id="std-SipHash_for_i8">SipHash for i8</code> <code id="std-SipHash_for_slice_u8">SipHash for [u8]</code> <code id="std-SipHash_for_str">SipHash for str</code> <code id="std-SipHash_for_u16">SipHash for u16</code> <code id="std-SipHash_for_u32">SipHash for u32</code> <code id="std-SipHash_for_u64">SipHash for u64</code> <code id="std-SipHash_for_u8">SipHash for u8</code> <code id="std-SipHash_for_Vec_u8">SipHash for std.Vec&lt;u8></code></p>


## Files

| File | Items |
|---|---|
| [std/map.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/map.blood) | 29 |
| [std/map/ops.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ops.blood) | 14 |
| [std/map/ordered.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/map/ordered.blood) | 25 |
| [std/map/secure.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/map/secure.blood) | 38 |
| [std/map/table.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/map/table.blood) | 29 |
| [std/map/writes.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/map/writes.blood) | 4 |

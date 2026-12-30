---
title: std/algebra
description: Set and map algebra: union, intersection, difference, filter and map_values.
---

`std/algebra` has 13 public items in blood 0.0.27. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Methods

<p class="ref-owner" id="of-std-Map">std.Map</p>

<div class="ref-item" id="std-Map-difference"><a class="ref-name" href="#std-Map-difference">std.Map.difference</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/algebra/map_algebra.blood#L138" target="_blank" rel="noopener" title="std.Map.difference on GitHub">std/algebra/map_algebra.blood ↗</a></div>

```blood sig
pub fn std.Map.difference<K: std.Eq + std.Hash, V, W>(move a: Map<K, V>, b: Map<K, W>) -> Map<K, V>
```

The entries of `a` whose keys are not in `b`, consuming `a` and borrowing `b` without cloning.
Preserves the relative order of surviving entries from `a`.

<div class="ref-item" id="std-Map-filter"><a class="ref-name" href="#std-Map-filter">std.Map.filter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/algebra/map_algebra.blood#L172" target="_blank" rel="noopener" title="std.Map.filter on GitHub">std/algebra/map_algebra.blood ↗</a></div>

```blood sig
pub fn std.Map.filter<K, V>(move m: Map<K, V>, pred: |K, V| -> bool fails E) -> Map<K, V> fails E
```

The entries of `m` for which `pred(k, v)` returns `true`, consuming `m` without cloning.
Preserves the relative order of surviving entries.

<div class="ref-item" id="std-Map-intersection_with"><a class="ref-name" href="#std-Map-intersection_with">std.Map.intersection_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/algebra/map_algebra.blood#L91" target="_blank" rel="noopener" title="std.Map.intersection_with on GitHub">std/algebra/map_algebra.blood ↗</a></div>

```blood sig
pub fn std.Map.intersection_with<K: std.Eq + std.Hash, V, W, U>(move a: Map<K, V>, move b: Map<K, W>, combine: |move V, move W| -> U fails E) -> Map<K, U> fails E
```

The entries whose keys appear in both `a` and `b`, consuming both without cloning.
Each shared key's value is `combine(move left, move right)` where `left` comes from `a`
and `right` comes from `b`; `combine` is called only for shared keys.
Iterates the smaller map and probes the larger one.

<div class="ref-item" id="std-Map-map_values"><a class="ref-name" href="#std-Map-map_values">std.Map.map_values</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/algebra/map_algebra.blood#L152" target="_blank" rel="noopener" title="std.Map.map_values on GitHub">std/algebra/map_algebra.blood ↗</a></div>

```blood sig
pub fn std.Map.map_values<K, V, U>(move m: Map<K, V>, f: |move V| -> U fails E) -> Map<K, U> fails E
```

Builds a `Map<K, U>` with the same keys and order as `m`, replacing each value with
`f(move v)`. Consumes `m` without cloning and reuses the hash index without rehashing.

<div class="ref-item" id="std-Map-union_with"><a class="ref-name" href="#std-Map-union_with">std.Map.union_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/algebra/map_algebra.blood#L30" target="_blank" rel="noopener" title="std.Map.union_with on GitHub">std/algebra/map_algebra.blood ↗</a></div>

```blood sig
pub fn std.Map.union_with<K: std.Eq + std.Hash, V>(move a: Map<K, V>, move b: Map<K, V>, combine: |move V, move V| -> V fails E) -> Map<K, V> fails E
```

Combines `a` and `b` into one map, consuming both without cloning.
Keys present in only one map keep their value; keys present in both take
`combine(move left, move right)` where `left` comes from `a` and `right` comes from `b`.
Preserves the order of `a`'s keys followed by keys only in `b` in `b`'s order.

<p class="ref-owner" id="of-std-Set">std.Set</p>

<div class="ref-item" id="std-Set-append"><a class="ref-name" href="#std-Set-append">std.Set.append</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/algebra/set_ops.blood#L95" target="_blank" rel="noopener" title="std.Set.append on GitHub">std/algebra/set_ops.blood ↗</a></div>

```blood sig
pub fn std.Set.append<T: std.Eq + std.Hash>(mut s: Set<T>, move other: Set<T>)
```

Moves every element of `other` into `s` in `other`'s entry order without cloning, stealing
`other` in O(1) when `s` is empty. Existing elements keep their place.

<div class="ref-item" id="std-Set-difference"><a class="ref-name" href="#std-Set-difference">std.Set.difference</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/algebra/set_ops.blood#L119" target="_blank" rel="noopener" title="std.Set.difference on GitHub">std/algebra/set_ops.blood ↗</a></div>

```blood sig
pub fn std.Set.difference<T: std.Eq + std.Hash>(move a: Set<T>, b: Set<T>) -> Set<T>
```

The elements in `a` that are not in `b`, consuming `a` and borrowing `b` without cloning.
Preserves the relative order of surviving elements from `a`.

<div class="ref-item" id="std-Set-intersection"><a class="ref-name" href="#std-Set-intersection">std.Set.intersection</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/algebra/set_ops.blood#L108" target="_blank" rel="noopener" title="std.Set.intersection on GitHub">std/algebra/set_ops.blood ↗</a></div>

```blood sig
pub fn std.Set.intersection<T: std.Eq + std.Hash>(move a: Set<T>, move b: Set<T>) -> Set<T>
```

The elements in both `a` and `b`, consuming both without cloning.
Iterates the smaller set and probes the larger one.

<div class="ref-item" id="std-Set-is_disjoint"><a class="ref-name" href="#std-Set-is_disjoint">std.Set.is_disjoint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/algebra/set_ops.blood#L154" target="_blank" rel="noopener" title="std.Set.is_disjoint on GitHub">std/algebra/set_ops.blood ↗</a></div>

```blood sig
pub fn std.Set.is_disjoint<T: std.Eq + std.Hash>(a: Set<T>, b: Set<T>) -> bool
```

Whether `a` and `b` share no elements. Iterates the smaller set.

<div class="ref-item" id="std-Set-is_subset"><a class="ref-name" href="#std-Set-is_subset">std.Set.is_subset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/algebra/set_ops.blood#L138" target="_blank" rel="noopener" title="std.Set.is_subset on GitHub">std/algebra/set_ops.blood ↗</a></div>

```blood sig
pub fn std.Set.is_subset<T: std.Eq + std.Hash>(a: Set<T>, b: Set<T>) -> bool
```

Whether every element of `a` is also in `b`.
Returns `false` immediately when `a.len() > b.len()`.

<div class="ref-item" id="std-Set-is_superset"><a class="ref-name" href="#std-Set-is_superset">std.Set.is_superset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/algebra/set_ops.blood#L149" target="_blank" rel="noopener" title="std.Set.is_superset on GitHub">std/algebra/set_ops.blood ↗</a></div>

```blood sig
pub fn std.Set.is_superset<T: std.Eq + std.Hash>(a: Set<T>, b: Set<T>) -> bool
```

Whether `a` contains every element of `b`.

<div class="ref-item" id="std-Set-symmetric_difference"><a class="ref-name" href="#std-Set-symmetric_difference">std.Set.symmetric_difference</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/algebra/set_ops.blood#L126" target="_blank" rel="noopener" title="std.Set.symmetric_difference on GitHub">std/algebra/set_ops.blood ↗</a></div>

```blood sig
pub fn std.Set.symmetric_difference<T: std.Eq + std.Hash>(move a: Set<T>, move b: Set<T>) -> Set<T>
```

The elements in either `a` or `b` but not both, consuming both without cloning.
Drains the smaller set against the larger one.

<div class="ref-item" id="std-Set-union"><a class="ref-name" href="#std-Set-union">std.Set.union</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/algebra/set_ops.blood#L101" target="_blank" rel="noopener" title="std.Set.union on GitHub">std/algebra/set_ops.blood ↗</a></div>

```blood sig
pub fn std.Set.union<T: std.Eq + std.Hash>(move a: Set<T>, move b: Set<T>) -> Set<T>
```

The elements in `a` or `b` (or both), consuming both without cloning.
Keeps `a`'s elements in order followed by elements only in `b` in `b`'s order.


## Files

| File | Items |
|---|---|
| [std/algebra/map_algebra.blood](https://github.com/anomalyco/blood/blob/v0.0.27/std/algebra/map_algebra.blood) | 5 |
| [std/algebra/set_ops.blood](https://github.com/anomalyco/blood/blob/v0.0.27/std/algebra/set_ops.blood) | 8 |

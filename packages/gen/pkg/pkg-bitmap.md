---
title: bitmap
description: Early. Roaring bitmaps. 89 public items.
---

```sh
blood pkg add bitmap
```

This page has the README from [pkg/bitmap](https://github.com/anomalyco/blood/tree/v0.0.28/pkg/bitmap) at v0.0.28, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Pure-Blood Roaring (32-bit and 64-bit) bitmaps with SIMD-accelerated set operations, `std.BitSet` interoperability, and portable Roaring Format Specification wire interoperability. `caps: []`, zero FFI, zero `unsafe`, no dependencies beyond `std`.

## Types

| Type | Domain | Representation | Wire format |
| --- | --- | --- | --- |
| `Roaring` | `0..=u32.MAX` | Sorted `keys: Vec<u16>` + inline `Container` (`Array`, `Bitset`, `Run`); bitsets canonical little-endian (`bit i` at `bytes[i >> 3] & (1 << (i & 7))`) | Standard 32-bit Roaring Portable Spec (`12346` / `12347`) |
| `Roaring64` | `0..=u64.MAX` | Sorted `highs: Vec<u32>` + `buckets: Vec<Roaring>` | Standard 64-bit Roaring Portable Spec |

## API

### `Roaring`

- Construction: `Roaring.new`, `with_capacity`, `from_sorted`, `from_slice`, `from_range`, `from_bitset`, `to_bitset`
- Mutation: `insert`, `insert_many`, `remove`, `insert_range`, `remove_range`, `flip_range`, `clear`, `run_optimize`, `remove_run_compression`
- Queries: `contains`, `contains_range`, `len`, `is_empty`, `container_count`, `stats` (`Roaring.Stats`), `min`, `max`, `next_set`, `rank`, `select`, `range_cardinality`
- Set ops: `union`, `intersection`, `difference`, `symmetric_difference`, `*_with`, `union_many`, `intersection_many`, `*_count`, `is_disjoint`, `is_subset`, `is_superset`
- Iteration: `for_each`, `to_vec`, `iter` (`Roaring.Iter.next`)
- Portable wire interop: `portable_size`, `encode_portable`, `encode_portable_into`, `decode_portable`, `decode_portable_prefix`
  - Strict decoding rejects truncated streams, invalid cookies, unsorted/duplicate keys, mismatched offset tables, unsorted/duplicate array elements, overlapping/adjacent/out-of-bounds runs, header/payload cardinality mismatches, and trailing bytes.

### `Roaring64`

- `new`, `from_sorted`, `is_empty`, `len`, `contains`, `insert`, `remove`, `run_optimize`, `min`, `max`, `rank`, `select`, `union`, `intersection`, `difference`, `symmetric_difference`, `for_each`, `to_vec`, `portable_size`, `encode_portable`, `encode_portable_into`, `decode_portable`, `decode_portable_prefix`

### Traits & allocation

- `Roaring` and `Roaring64`: `std.Eq`, `std.Hash` (representation-independent across `Array`/`Bitset`/`Run`), `std.Default`, `std.Show`.
- Zero heap allocation (on `Roaring`, and where supported on `Roaring64`): `contains`, `len`, `min`, `max`, `next_set`, `rank`, `select`, `range_cardinality`, `contains_range`, `intersection_count`, `union_count`, `difference_count`, `symmetric_difference_count`, `is_disjoint`, `is_subset`, `is_superset`.

## Example

```blood show
let a = bitmap.Roaring.from_sorted([1u32, 2u32, 3u32, 100000u32])
let b = bitmap.Roaring.from_range(2u64, 50000u64)?
let inter = bitmap.Roaring.intersection(a, b)
let _ = b.run_optimize()
let wire = b.encode_portable()
let decoded = bitmap.Roaring.decode_portable(wire.view_of())?
assert decoded == b && inter.len() == 2u64
```

## Limitations

- `Roaring.to_bitset` rejects bits `>= std.BitSet.MAX_BITS` (`2^30`, `128 MiB`) with `Error.IndexOutOfRange`; dense bitmaps live in `std.BitSet`.
- `Roaring.decode_portable` recomputes and validates exact popcount for every bitset container, strict monotonicity for every array container, and exact offset table parity on untrusted wire bytes.
- `Roaring64` stores distinct high-32 buckets in a sorted `Vec<u32>`. Lookups and set merges are `O(log B)` / `O(B)`, and `from_sorted` is `O(n)`, but random single-element insertions across very large numbers of distinct high-32 prefixes incur `O(B)` array shifts.
- No frozen/mmap zero-copy views or copy-on-write sharing: bitmaps are single-owner values with explicit `.clone()`; frozen zero-copy deserialization is not implemented.
- Blood's zero-`unsafe` `Vec.filled` zero-initializes newly allocated 8 KiB bitset buffers before SIMD writes overwrite them.

## API

Generated with `blood map` and `blood show` from blood 0.0.28. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="bitmap-Roaring"><a class="ref-name" href="#bitmap-Roaring">bitmap.Roaring</a><a class="ref-of" href="#of-bitmap-Roaring">53 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L8" target="_blank" rel="noopener" title="bitmap.Roaring on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub struct bitmap.Roaring
```

A compressed 32-bit unsigned integer set (`0..=u32.MAX`) storing 16-bit chunks in
adaptive `Array` (`<= 4096`), `Bitset` (`> 4096`), or `Run` (RLE) containers.

<div class="ref-members" id="of-bitmap-Roaring">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bitmap-Roaring-clear" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-clear">bitmap.Roaring.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L1023" target="_blank" rel="noopener" title="bitmap.Roaring.clear on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.clear(mut r: Roaring)
```

Removes all elements from `r`.

<div class="ref-item" id="bitmap-Roaring-container_count" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-container_count">bitmap.Roaring.container_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L456" target="_blank" rel="noopener" title="bitmap.Roaring.container_count on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.container_count(r: Roaring) -> u64
```

Number of active 16-bit containers in `r`.

<div class="ref-item" id="bitmap-Roaring-contains" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-contains">bitmap.Roaring.contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L520" target="_blank" rel="noopener" title="bitmap.Roaring.contains on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.contains(r: Roaring, x: u32) -> bool
```

Whether `x` is present in `r`.

<div class="ref-item" id="bitmap-Roaring-contains_range" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-contains_range">bitmap.Roaring.contains_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L1169" target="_blank" rel="noopener" title="bitmap.Roaring.contains_range on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.contains_range(r: Roaring, start: u64, end: u64) -> bool
```

Whether every value in half-open `[start, end)` is present in `r`.

<div class="ref-item" id="bitmap-Roaring-decode_portable" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-decode_portable">bitmap.Roaring.decode_portable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/portable.blood#L454" target="_blank" rel="noopener" title="bitmap.Roaring.decode_portable on GitHub">pkg/bitmap/portable.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.decode_portable(bytes: [u8]) -> Roaring fails { Error }
```

Strictly decodes a standard 32-bit Roaring portable bitmap, rejecting any trailing bytes.

<div class="ref-item" id="bitmap-Roaring-decode_portable_prefix" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-decode_portable_prefix">bitmap.Roaring.decode_portable_prefix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/portable.blood#L326" target="_blank" rel="noopener" title="bitmap.Roaring.decode_portable_prefix on GitHub">pkg/bitmap/portable.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.decode_portable_prefix(bytes: [u8]) -> (Roaring, u64) fails { Error }
```

Strictly decodes one standard 32-bit Roaring portable bitmap from the prefix of `bytes`,
returning `(bitmap, bytes_consumed)`.

Validates header cookies, container count bounds, strictly ascending keys, exact offset table
consistency (when present), strictly ascending array entries, disjoint non-adjacent runs within
`0..=65535`, and exact cardinality parity with every container's header descriptor.

<div class="ref-item" id="bitmap-Roaring-difference" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-difference">bitmap.Roaring.difference</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L1459" target="_blank" rel="noopener" title="bitmap.Roaring.difference on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.difference(a: Roaring, b: Roaring) -> Roaring
```

Returns `a \ b` as a new `Roaring` bitmap.

<div class="ref-item" id="bitmap-Roaring-difference_count" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-difference_count">bitmap.Roaring.difference_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L1830" target="_blank" rel="noopener" title="bitmap.Roaring.difference_count on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.difference_count(a: Roaring, b: Roaring) -> u64
```

Exact cardinality of `a \ b` without allocating.

<div class="ref-item" id="bitmap-Roaring-difference_with" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-difference_with">bitmap.Roaring.difference_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L1645" target="_blank" rel="noopener" title="bitmap.Roaring.difference_with on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.difference_with(mut a: Roaring, b: Roaring)
```

Replaces `a` with `a \ b` in place.

<div class="ref-item" id="bitmap-Roaring-encode_portable" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-encode_portable">bitmap.Roaring.encode_portable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/portable.blood#L145" target="_blank" rel="noopener" title="bitmap.Roaring.encode_portable on GitHub">pkg/bitmap/portable.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.encode_portable(r: Roaring) -> Vec<u8>
```

Encodes `r` into a newly allocated standard 32-bit Roaring portable byte vector.

<div class="ref-item" id="bitmap-Roaring-encode_portable_into" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-encode_portable_into">bitmap.Roaring.encode_portable_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/portable.blood#L38" target="_blank" rel="noopener" title="bitmap.Roaring.encode_portable_into on GitHub">pkg/bitmap/portable.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.encode_portable_into(r: Roaring, mut out: Vec<u8>)
```

Appends the standard 32-bit Roaring portable encoding of `r` onto `out`.

<div class="ref-item" id="bitmap-Roaring-flip_range" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-flip_range">bitmap.Roaring.flip_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L1017" target="_blank" rel="noopener" title="bitmap.Roaring.flip_range on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.flip_range(mut r: Roaring, start: u64, end: u64)
```

Flips every bit in half-open `[start, end)` (`0 <= start <= end <= 2^32`).

<div class="ref-item" id="bitmap-Roaring-for_each" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-for_each">bitmap.Roaring.for_each</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L1198" target="_blank" rel="noopener" title="bitmap.Roaring.for_each on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.for_each(r: Roaring, f: |u32| -> () fails E) fails E
```

Calls `f` on every element of `r` in ascending order.

<div class="ref-item" id="bitmap-Roaring-from_bitset" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-from_bitset">bitmap.Roaring.from_bitset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L343" target="_blank" rel="noopener" title="bitmap.Roaring.from_bitset on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.from_bitset(s: std.BitSet) -> Roaring
```

Converts a `std.BitSet` into a `Roaring` bitmap.
Infallible because `std.BitSet.MAX_BITS` (`2^30`) fits in `u32`.

<div class="ref-item" id="bitmap-Roaring-from_range" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-from_range">bitmap.Roaring.from_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L302" target="_blank" rel="noopener" title="bitmap.Roaring.from_range on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.from_range(start: u64, end: u64) -> Roaring fails { Error }
```

Builds a `Roaring` bitmap containing every `u32` in half-open `[start, end)`
(`0 <= start <= end <= 2^32`).

<div class="ref-item" id="bitmap-Roaring-from_slice" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-from_slice">bitmap.Roaring.from_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L277" target="_blank" rel="noopener" title="bitmap.Roaring.from_slice on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.from_slice(xs: [u32]) -> Roaring
```

Builds a `Roaring` bitmap from an arbitrary (possibly unsorted) slice of `u32` values.

<div class="ref-item" id="bitmap-Roaring-from_sorted" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-from_sorted">bitmap.Roaring.from_sorted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L128" target="_blank" rel="noopener" title="bitmap.Roaring.from_sorted on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.from_sorted(xs: [u32]) -> Roaring
```

Builds a `Roaring` bitmap from a non-decreasing slice of `u32` values (duplicates allowed) in
linear `O(n)` time without per-element binary search.
Traps if `xs` is not sorted in non-decreasing order; use `Roaring.from_slice` for unsorted input.

<div class="ref-item" id="bitmap-Roaring-insert" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-insert">bitmap.Roaring.insert</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L532" target="_blank" rel="noopener" title="bitmap.Roaring.insert on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.insert(mut r: Roaring, x: u32) -> bool
```

Inserts `x` into `r`, returning `true` iff `x` was newly inserted.

<div class="ref-item" id="bitmap-Roaring-insert_many" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-insert_many">bitmap.Roaring.insert_many</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L900" target="_blank" rel="noopener" title="bitmap.Roaring.insert_many on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.insert_many(mut r: Roaring, xs: [u32])
```

Inserts every value in `xs` into `r` (duplicates allowed).
Non-decreasing inputs are merged without copying; unsorted inputs are sorted in a temporary
buffer first so each 16-bit container run is merged in one pass.

<div class="ref-item" id="bitmap-Roaring-insert_range" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-insert_range">bitmap.Roaring.insert_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L993" target="_blank" rel="noopener" title="bitmap.Roaring.insert_range on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.insert_range(mut r: Roaring, start: u64, end: u64)
```

Inserts every value in half-open `[start, end)` (`0 <= start <= end <= 2^32`).

<div class="ref-item" id="bitmap-Roaring-intersection" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-intersection">bitmap.Roaring.intersection</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L1397" target="_blank" rel="noopener" title="bitmap.Roaring.intersection on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.intersection(a: Roaring, b: Roaring) -> Roaring
```

Returns `a ∩ b` as a new `Roaring` bitmap, using galloping key search when container counts are skewed.

<div class="ref-item" id="bitmap-Roaring-intersection_count" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-intersection_count">bitmap.Roaring.intersection_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L1776" target="_blank" rel="noopener" title="bitmap.Roaring.intersection_count on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.intersection_count(a: Roaring, b: Roaring) -> u64
```

Exact cardinality of `a ∩ b` without allocating.

<div class="ref-item" id="bitmap-Roaring-intersection_many" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-intersection_many">bitmap.Roaring.intersection_many</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L1730" target="_blank" rel="noopener" title="bitmap.Roaring.intersection_many on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.intersection_many(bitmaps: [Roaring]) -> Roaring
```

Computes the intersection of a slice of `Roaring` bitmaps, intersecting smallest inputs first
and short-circuiting immediately when the intersection becomes empty.

<div class="ref-item" id="bitmap-Roaring-intersection_with" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-intersection_with">bitmap.Roaring.intersection_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L1607" target="_blank" rel="noopener" title="bitmap.Roaring.intersection_with on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.intersection_with(mut a: Roaring, b: Roaring)
```

Replaces `a` with `a ∩ b` in place.

<div class="ref-item" id="bitmap-Roaring-is_disjoint" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-is_disjoint">bitmap.Roaring.is_disjoint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L1843" target="_blank" rel="noopener" title="bitmap.Roaring.is_disjoint on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.is_disjoint(a: Roaring, b: Roaring) -> bool
```

Whether `a ∩ b == ∅` without allocating.

<div class="ref-item" id="bitmap-Roaring-is_empty" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-is_empty">bitmap.Roaring.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L462" target="_blank" rel="noopener" title="bitmap.Roaring.is_empty on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.is_empty(r: Roaring) -> bool
```

Whether `r` contains zero elements (`O(1)`).

<div class="ref-item" id="bitmap-Roaring-is_subset" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-is_subset">bitmap.Roaring.is_subset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L1876" target="_blank" rel="noopener" title="bitmap.Roaring.is_subset on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.is_subset(a: Roaring, b: Roaring) -> bool
```

Whether every element of `a` is contained in `b` (`a ⊆ b`) without allocating.

<div class="ref-item" id="bitmap-Roaring-is_superset" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-is_superset">bitmap.Roaring.is_superset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L1904" target="_blank" rel="noopener" title="bitmap.Roaring.is_superset on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.is_superset(a: Roaring, b: Roaring) -> bool
```

Whether every element of `b` is contained in `a` (`a ⊇ b`) without allocating.

<div class="ref-item" id="bitmap-Roaring-iter" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-iter">bitmap.Roaring.iter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L1222" target="_blank" rel="noopener" title="bitmap.Roaring.iter on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.iter(r: Roaring) -> Roaring.Iter
```

Creates a pull iterator over `r` in ascending order.

<div class="ref-item" id="bitmap-Roaring-len" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-len">bitmap.Roaring.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L468" target="_blank" rel="noopener" title="bitmap.Roaring.len on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.len(r: Roaring) -> u64
```

Exact total number of elements in `r` (`O(containers)`).

<div class="ref-item" id="bitmap-Roaring-max" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-max">bitmap.Roaring.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L1079" target="_blank" rel="noopener" title="bitmap.Roaring.max on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.max(r: Roaring) -> Option<u32>
```

Largest element in `r`, or `None` when empty.

<div class="ref-item" id="bitmap-Roaring-min" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-min">bitmap.Roaring.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L1070" target="_blank" rel="noopener" title="bitmap.Roaring.min on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.min(r: Roaring) -> Option<u32>
```

Smallest element in `r`, or `None` when empty.

<div class="ref-item" id="bitmap-Roaring-new" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-new">bitmap.Roaring.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L73" target="_blank" rel="noopener" title="bitmap.Roaring.new on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.new() -> Roaring
```

Creates an empty `Roaring` bitmap without allocating.

<div class="ref-item" id="bitmap-Roaring-next_set" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-next_set">bitmap.Roaring.next_set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L1090" target="_blank" rel="noopener" title="bitmap.Roaring.next_set on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.next_set(r: Roaring, from: u32) -> Option<u32>
```

Smallest element `>= from` in `r`, or `None` if none exists.

<div class="ref-item" id="bitmap-Roaring-portable_size" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-portable_size">bitmap.Roaring.portable_size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/portable.blood#L18" target="_blank" rel="noopener" title="bitmap.Roaring.portable_size on GitHub">pkg/bitmap/portable.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.portable_size(r: Roaring) -> u64
```

Exact serialized byte size of `r` in the standard 32-bit Roaring portable format.

<div class="ref-item" id="bitmap-Roaring-range_cardinality" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-range_cardinality">bitmap.Roaring.range_cardinality</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L1148" target="_blank" rel="noopener" title="bitmap.Roaring.range_cardinality on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.range_cardinality(r: Roaring, start: u64, end: u64) -> u64
```

Number of elements in half-open `[start, end)`.

<div class="ref-item" id="bitmap-Roaring-rank" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-rank">bitmap.Roaring.rank</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L1114" target="_blank" rel="noopener" title="bitmap.Roaring.rank on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.rank(r: Roaring, x: u32) -> u64
```

Number of elements `<= x` in `r` (matching CRoaring's `roaring_bitmap_rank`).

<div class="ref-item" id="bitmap-Roaring-remove" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-remove">bitmap.Roaring.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L945" target="_blank" rel="noopener" title="bitmap.Roaring.remove on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.remove(mut r: Roaring, x: u32) -> bool
```

Removes `x` from `r`, returning `true` iff `x` was present.

<div class="ref-item" id="bitmap-Roaring-remove_range" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-remove_range">bitmap.Roaring.remove_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L998" target="_blank" rel="noopener" title="bitmap.Roaring.remove_range on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.remove_range(mut r: Roaring, start: u64, end: u64)
```

Removes every value in half-open `[start, end)`.

<div class="ref-item" id="bitmap-Roaring-remove_run_compression" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-remove_run_compression">bitmap.Roaring.remove_run_compression</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L1052" target="_blank" rel="noopener" title="bitmap.Roaring.remove_run_compression on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.remove_run_compression(mut r: Roaring) -> bool
```

Converts every `Run` container back into `Array` or `Bitset`. Returns `true` iff any container changed.

<div class="ref-item" id="bitmap-Roaring-run_optimize" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-run_optimize">bitmap.Roaring.run_optimize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L1030" target="_blank" rel="noopener" title="bitmap.Roaring.run_optimize on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.run_optimize(mut r: Roaring) -> bool
```

Optimizes every container to its smallest serialized representation (`Array`, `Bitset`, or `Run`).
Returns `true` iff at least one container is a `Run` container after optimization.

<div class="ref-item" id="bitmap-Roaring-select" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-select">bitmap.Roaring.select</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L1132" target="_blank" rel="noopener" title="bitmap.Roaring.select on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.select(r: Roaring, k: u64) -> Option<u32>
```

0-based `k`-th smallest element in `r`, or `None` when `k >= r.len()`
(matching CRoaring's `roaring_bitmap_select`).

<div class="ref-item" id="bitmap-Roaring-stats" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-stats">bitmap.Roaring.stats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L478" target="_blank" rel="noopener" title="bitmap.Roaring.stats on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.stats(r: Roaring) -> Roaring.Stats
```

Collects container-type and cardinality breakdown statistics for `r`.

<div class="ref-item" id="bitmap-Roaring-symmetric_difference" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-symmetric_difference">bitmap.Roaring.symmetric_difference</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L1501" target="_blank" rel="noopener" title="bitmap.Roaring.symmetric_difference on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.symmetric_difference(a: Roaring, b: Roaring) -> Roaring
```

Returns `a △ b` as a new `Roaring` bitmap.

<div class="ref-item" id="bitmap-Roaring-symmetric_difference_count" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-symmetric_difference_count">bitmap.Roaring.symmetric_difference_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L1836" target="_blank" rel="noopener" title="bitmap.Roaring.symmetric_difference_count on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.symmetric_difference_count(a: Roaring, b: Roaring) -> u64
```

Exact cardinality of `a △ b` without allocating.

<div class="ref-item" id="bitmap-Roaring-symmetric_difference_with" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-symmetric_difference_with">bitmap.Roaring.symmetric_difference_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L1697" target="_blank" rel="noopener" title="bitmap.Roaring.symmetric_difference_with on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.symmetric_difference_with(mut a: Roaring, b: Roaring)
```

Replaces `a` with `a △ b` in place.

<div class="ref-item" id="bitmap-Roaring-to_bitset" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-to_bitset">bitmap.Roaring.to_bitset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L389" target="_blank" rel="noopener" title="bitmap.Roaring.to_bitset on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.to_bitset(r: Roaring) -> std.BitSet fails { Error }
```

Converts a `Roaring` bitmap into a `std.BitSet`.
Fails with `Error.IndexOutOfRange` if `max >= std.BitSet.MAX_BITS`.

<div class="ref-item" id="bitmap-Roaring-to_vec" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-to_vec">bitmap.Roaring.to_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L1207" target="_blank" rel="noopener" title="bitmap.Roaring.to_vec on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.to_vec(r: Roaring) -> Vec<u32>
```

Collects all elements of `r` in ascending order into a `Vec<u32>`.

<div class="ref-item" id="bitmap-Roaring-union" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-union">bitmap.Roaring.union</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L1391" target="_blank" rel="noopener" title="bitmap.Roaring.union on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.union(a: Roaring, b: Roaring) -> Roaring
```

Returns `a ∪ b` as a new `Roaring` bitmap.

<div class="ref-item" id="bitmap-Roaring-union_count" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-union_count">bitmap.Roaring.union_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L1824" target="_blank" rel="noopener" title="bitmap.Roaring.union_count on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.union_count(a: Roaring, b: Roaring) -> u64
```

Exact cardinality of `a ∪ b` without allocating.

<div class="ref-item" id="bitmap-Roaring-union_many" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-union_many">bitmap.Roaring.union_many</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L1704" target="_blank" rel="noopener" title="bitmap.Roaring.union_many on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.union_many(bitmaps: [Roaring]) -> Roaring
```

Computes the union of a slice of `Roaring` bitmaps.

<div class="ref-item" id="bitmap-Roaring-union_with" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-union_with">bitmap.Roaring.union_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L1601" target="_blank" rel="noopener" title="bitmap.Roaring.union_with on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.union_with(mut a: Roaring, b: Roaring)
```

Replaces `a` with `a ∪ b` in place.

<div class="ref-item" id="bitmap-Roaring-with_capacity" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-with_capacity">bitmap.Roaring.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L113" target="_blank" rel="noopener" title="bitmap.Roaring.with_capacity on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.with_capacity(containers: u64) -> Roaring
```

Creates an empty `Roaring` bitmap with capacity pre-reserved for `containers` 16-bit chunks.

</div>

<div class="ref-item" id="bitmap-Roaring-Iter"><a class="ref-name" href="#bitmap-Roaring-Iter">bitmap.Roaring.Iter</a><a class="ref-of" href="#of-bitmap-Roaring-Iter">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L28" target="_blank" rel="noopener" title="bitmap.Roaring.Iter on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub struct bitmap.Roaring.Iter
```

Pull iterator over the elements of a `Roaring` bitmap in ascending order.

<div class="ref-members" id="of-bitmap-Roaring-Iter">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bitmap-Roaring-Iter-next" data-of="bitmap.Roaring.Iter"><a class="ref-name" href="#bitmap-Roaring-Iter-next">bitmap.Roaring.Iter.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L1240" target="_blank" rel="noopener" title="bitmap.Roaring.Iter.next on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring.Iter.next(mut it: Roaring.Iter) -> Option<u32>
```

Yields the next element from `it`, or `None` when exhausted.

</div>

<div class="ref-item" id="bitmap-Roaring-Stats"><a class="ref-name" href="#bitmap-Roaring-Stats">bitmap.Roaring.Stats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood#L15" target="_blank" rel="noopener" title="bitmap.Roaring.Stats on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub struct bitmap.Roaring.Stats { container_count: u64, array_containers: u64, bitset_containers: u64, run_containers: u64, array_values: u64, bitset_values: u64, run_values: u64, total_runs: u64, cardinality: u64 }
```

Summary statistics for a `Roaring` bitmap.

<div class="ref-item" id="bitmap-Roaring64"><a class="ref-name" href="#bitmap-Roaring64">bitmap.Roaring64</a><a class="ref-of" href="#of-bitmap-Roaring64">23 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring64.blood#L13" target="_blank" rel="noopener" title="bitmap.Roaring64 on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub struct bitmap.Roaring64
```

A compressed 64-bit unsigned integer set (`0..=u64.MAX`) grouping values by their high 32 bits
into canonical non-empty 32-bit `Roaring` bitmaps.

<div class="ref-members" id="of-bitmap-Roaring64">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bitmap-Roaring64-contains" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-contains">bitmap.Roaring64.contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring64.blood#L175" target="_blank" rel="noopener" title="bitmap.Roaring64.contains on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring64.contains(r: Roaring64, x: u64) -> bool
```

Whether `x` is present in `r`.

<div class="ref-item" id="bitmap-Roaring64-decode_portable" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-decode_portable">bitmap.Roaring64.decode_portable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring64.blood#L521" target="_blank" rel="noopener" title="bitmap.Roaring64.decode_portable on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring64.decode_portable(bytes: [u8]) -> Roaring64 fails { Error }
```

Strictly decodes a 64-bit Roaring portable bitmap, rejecting trailing bytes.

<div class="ref-item" id="bitmap-Roaring64-decode_portable_prefix" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-decode_portable_prefix">bitmap.Roaring64.decode_portable_prefix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring64.blood#L474" target="_blank" rel="noopener" title="bitmap.Roaring64.decode_portable_prefix on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring64.decode_portable_prefix(bytes: [u8]) -> (Roaring64, u64) fails { Error }
```

Strictly decodes a 64-bit Roaring portable bitmap from the prefix of `bytes`.

Empty 32-bit bucket bitmaps are consumed and checked for strictly ascending high keys, then
skipped so the returned `Roaring64` keeps only non-empty buckets.

<div class="ref-item" id="bitmap-Roaring64-difference" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-difference">bitmap.Roaring64.difference</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring64.blood#L412" target="_blank" rel="noopener" title="bitmap.Roaring64.difference on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring64.difference(a: Roaring64, b: Roaring64) -> Roaring64
```

Returns `a \ b`.

<div class="ref-item" id="bitmap-Roaring64-encode_portable" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-encode_portable">bitmap.Roaring64.encode_portable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring64.blood#L464" target="_blank" rel="noopener" title="bitmap.Roaring64.encode_portable on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring64.encode_portable(r: Roaring64) -> Vec<u8>
```

Encodes `r` into a newly allocated 64-bit Roaring portable byte vector.

<div class="ref-item" id="bitmap-Roaring64-encode_portable_into" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-encode_portable_into">bitmap.Roaring64.encode_portable_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring64.blood#L446" target="_blank" rel="noopener" title="bitmap.Roaring64.encode_portable_into on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring64.encode_portable_into(r: Roaring64, mut out: Vec<u8>)
```

Encodes `r` into the official 64-bit Roaring Format Specification portable wire format.

<div class="ref-item" id="bitmap-Roaring64-for_each" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-for_each">bitmap.Roaring64.for_each</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring64.blood#L422" target="_blank" rel="noopener" title="bitmap.Roaring64.for_each on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring64.for_each(r: Roaring64, f: |u64| -> () fails E) fails E
```

Calls `f` on every element in `r` in ascending order.

<div class="ref-item" id="bitmap-Roaring64-from_sorted" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-from_sorted">bitmap.Roaring64.from_sorted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring64.blood#L69" target="_blank" rel="noopener" title="bitmap.Roaring64.from_sorted on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring64.from_sorted(xs: [u64]) -> Roaring64
```

Builds a `Roaring64` bitmap from a non-decreasing slice of `u64` values (duplicates allowed),
streaming directly by 16-bit container chunks without allocating an intermediate `Vec<u32>` copy.
Traps if `xs` is not sorted in non-decreasing order.

<div class="ref-item" id="bitmap-Roaring64-insert" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-insert">bitmap.Roaring64.insert</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring64.blood#L184" target="_blank" rel="noopener" title="bitmap.Roaring64.insert on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring64.insert(mut r: Roaring64, x: u64) -> bool
```

Inserts `x` into `r`, returning `true` iff `x` was newly inserted.

<div class="ref-item" id="bitmap-Roaring64-intersection" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-intersection">bitmap.Roaring64.intersection</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring64.blood#L394" target="_blank" rel="noopener" title="bitmap.Roaring64.intersection on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring64.intersection(a: Roaring64, b: Roaring64) -> Roaring64
```

Returns `a ∩ b`.

<div class="ref-item" id="bitmap-Roaring64-is_empty" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-is_empty">bitmap.Roaring64.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring64.blood#L159" target="_blank" rel="noopener" title="bitmap.Roaring64.is_empty on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring64.is_empty(r: Roaring64) -> bool
```

Whether `r` contains zero elements (`O(1)`).

<div class="ref-item" id="bitmap-Roaring64-len" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-len">bitmap.Roaring64.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring64.blood#L164" target="_blank" rel="noopener" title="bitmap.Roaring64.len on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring64.len(r: Roaring64) -> u64
```

Exact total number of elements in `r`.

<div class="ref-item" id="bitmap-Roaring64-max" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-max">bitmap.Roaring64.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring64.blood#L246" target="_blank" rel="noopener" title="bitmap.Roaring64.max on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring64.max(r: Roaring64) -> Option<u64>
```

Largest element in `r`, or `None` when empty.

<div class="ref-item" id="bitmap-Roaring64-min" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-min">bitmap.Roaring64.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring64.blood#L235" target="_blank" rel="noopener" title="bitmap.Roaring64.min on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring64.min(r: Roaring64) -> Option<u64>
```

Smallest element in `r`, or `None` when empty.

<div class="ref-item" id="bitmap-Roaring64-new" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-new">bitmap.Roaring64.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring64.blood#L62" target="_blank" rel="noopener" title="bitmap.Roaring64.new on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring64.new() -> Roaring64
```

Creates an empty 64-bit Roaring bitmap without allocating.

<div class="ref-item" id="bitmap-Roaring64-portable_size" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-portable_size">bitmap.Roaring64.portable_size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring64.blood#L437" target="_blank" rel="noopener" title="bitmap.Roaring64.portable_size on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring64.portable_size(r: Roaring64) -> u64
```

Exact serialized byte length in the official 64-bit Roaring portable format.

<div class="ref-item" id="bitmap-Roaring64-rank" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-rank">bitmap.Roaring64.rank</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring64.blood#L260" target="_blank" rel="noopener" title="bitmap.Roaring64.rank on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring64.rank(r: Roaring64, x: u64) -> u64
```

Number of elements `<= x` in `r`.

<div class="ref-item" id="bitmap-Roaring64-remove" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-remove">bitmap.Roaring64.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring64.blood#L204" target="_blank" rel="noopener" title="bitmap.Roaring64.remove on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring64.remove(mut r: Roaring64, x: u64) -> bool
```

Removes `x` from `r`, returning `true` iff `x` was present.

<div class="ref-item" id="bitmap-Roaring64-run_optimize" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-run_optimize">bitmap.Roaring64.run_optimize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring64.blood#L224" target="_blank" rel="noopener" title="bitmap.Roaring64.run_optimize on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring64.run_optimize(mut r: Roaring64) -> bool
```

Optimizes all underlying 32-bit buckets for run compression.

<div class="ref-item" id="bitmap-Roaring64-select" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-select">bitmap.Roaring64.select</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring64.blood#L277" target="_blank" rel="noopener" title="bitmap.Roaring64.select on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring64.select(r: Roaring64, k: u64) -> Option<u64>
```

0-based `k`-th smallest element in `r`, or `None` when `k >= r.len()`.

<div class="ref-item" id="bitmap-Roaring64-symmetric_difference" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-symmetric_difference">bitmap.Roaring64.symmetric_difference</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring64.blood#L417" target="_blank" rel="noopener" title="bitmap.Roaring64.symmetric_difference on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring64.symmetric_difference(a: Roaring64, b: Roaring64) -> Roaring64
```

Returns `a △ b`.

<div class="ref-item" id="bitmap-Roaring64-to_vec" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-to_vec">bitmap.Roaring64.to_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring64.blood#L430" target="_blank" rel="noopener" title="bitmap.Roaring64.to_vec on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring64.to_vec(r: Roaring64) -> Vec<u64>
```

Collects all elements of `r` in ascending order into a `Vec<u64>`.

<div class="ref-item" id="bitmap-Roaring64-union" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-union">bitmap.Roaring64.union</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring64.blood#L369" target="_blank" rel="noopener" title="bitmap.Roaring64.union on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn bitmap.Roaring64.union(a: Roaring64, b: Roaring64) -> Roaring64
```

Returns `a ∪ b`.

</div>


## Enums

<div class="ref-item" id="bitmap-Error"><a class="ref-name" href="#bitmap-Error">bitmap.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/error.blood#L27" target="_blank" rel="noopener" title="bitmap.Error on GitHub">pkg/bitmap/error.blood ↗</a></div>

```blood sig
pub enum bitmap.Error { UnexpectedEof { at: u64 }, InvalidCookie { cookie: u32 }, TooManyContainers { count: u64 }, UnsortedKeys { index: u64 }, InvalidOffset { index: u64, offset: u64 }, InvalidContainerData { index: u64 }, CardinalityMismatch { index: u64, expected: u32, actual: u32 }, TrailingBytes { consumed: u64, total: u64 }, IndexOutOfRange { index: u64 }, InvalidRange { start: u64, end: u64 } }
```

Errors returned by bitmap codecs and validated operations.

- `UnexpectedEof { at: u64 }`: Input ended before the declared header or payload completed.
- `InvalidCookie { cookie: u32 }`: Unrecognized Roaring portable format cookie.
- `TooManyContainers { count: u64 }`: Declared container or bucket count exceeds the valid upper bound.
- `UnsortedKeys { index: u64 }`: Container or bucket keys are not strictly ascending.
- `InvalidOffset { index: u64, offset: u64 }`: Container offset in the portable offset header does not match payload layout.
- `InvalidContainerData { index: u64 }`: Container payload violates canonical invariants (unsorted array, invalid/adjacent runs).
- `CardinalityMismatch { index: u64, expected: u32, actual: u32 }`: Container payload cardinality does not match the header's declared cardinality.
- `TrailingBytes { consumed: u64, total: u64 }`: Unconsumed trailing bytes remained after decoding a complete bitmap.
- `IndexOutOfRange { index: u64 }`: Bit index is at or above `std.BitSet.MAX_BITS`.
- `InvalidRange { start: u64, end: u64 }`: Range bounds are invalid (`start > end` or out of representable domain).


## Constants

<div class="ref-item" id="bitmap-ARRAY_MAX_LEN"><a class="ref-name" href="#bitmap-ARRAY_MAX_LEN">bitmap.ARRAY_MAX_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/error.blood#L5" target="_blank" rel="noopener" title="bitmap.ARRAY_MAX_LEN on GitHub">pkg/bitmap/error.blood ↗</a></div>

```blood sig
pub const bitmap.ARRAY_MAX_LEN: u64
```

Maximum number of elements stored in a Roaring array container before promoting to a bitset.

<div class="ref-item" id="bitmap-BITSET_BYTES"><a class="ref-name" href="#bitmap-BITSET_BYTES">bitmap.BITSET_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/error.blood#L11" target="_blank" rel="noopener" title="bitmap.BITSET_BYTES on GitHub">pkg/bitmap/error.blood ↗</a></div>

```blood sig
pub const bitmap.BITSET_BYTES: u64
```

Number of bytes in a Roaring bitset container (`1024 * 8`).

<div class="ref-item" id="bitmap-BITSET_WORDS"><a class="ref-name" href="#bitmap-BITSET_WORDS">bitmap.BITSET_WORDS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/error.blood#L8" target="_blank" rel="noopener" title="bitmap.BITSET_WORDS on GitHub">pkg/bitmap/error.blood ↗</a></div>

```blood sig
pub const bitmap.BITSET_WORDS: u64
```

Number of `u64` words in a Roaring bitset container (`65536 / 64`).

<div class="ref-item" id="bitmap-MAX_CONTAINERS"><a class="ref-name" href="#bitmap-MAX_CONTAINERS">bitmap.MAX_CONTAINERS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/error.blood#L14" target="_blank" rel="noopener" title="bitmap.MAX_CONTAINERS on GitHub">pkg/bitmap/error.blood ↗</a></div>

```blood sig
pub const bitmap.MAX_CONTAINERS: u64
```

Maximum number of containers in a 32-bit Roaring bitmap (`2^16`).

<div class="ref-item" id="bitmap-NO_OFFSET_THRESHOLD"><a class="ref-name" href="#bitmap-NO_OFFSET_THRESHOLD">bitmap.NO_OFFSET_THRESHOLD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/error.blood#L23" target="_blank" rel="noopener" title="bitmap.NO_OFFSET_THRESHOLD on GitHub">pkg/bitmap/error.blood ↗</a></div>

```blood sig
pub const bitmap.NO_OFFSET_THRESHOLD: u64
```

Container count threshold at which the portable run-format header includes the offset table.

<div class="ref-item" id="bitmap-SERIAL_COOKIE"><a class="ref-name" href="#bitmap-SERIAL_COOKIE">bitmap.SERIAL_COOKIE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/error.blood#L20" target="_blank" rel="noopener" title="bitmap.SERIAL_COOKIE on GitHub">pkg/bitmap/error.blood ↗</a></div>

```blood sig
pub const bitmap.SERIAL_COOKIE: u32
```

Portable Roaring format cookie (low 16 bits) when run containers may be present.

<div class="ref-item" id="bitmap-SERIAL_COOKIE_NO_RUN"><a class="ref-name" href="#bitmap-SERIAL_COOKIE_NO_RUN">bitmap.SERIAL_COOKIE_NO_RUN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/error.blood#L17" target="_blank" rel="noopener" title="bitmap.SERIAL_COOKIE_NO_RUN on GitHub">pkg/bitmap/error.blood ↗</a></div>

```blood sig
pub const bitmap.SERIAL_COOKIE_NO_RUN: u32
```

Portable Roaring format cookie when no run containers are present.


## Trait implementations

<p class="ref-impls"><code id="bitmap-Default_for_Container">std.Default for bitmap.Container</code> <code id="bitmap-Default_for_Roaring">std.Default for bitmap.Roaring</code> <code id="bitmap-Default_for_Roaring64">std.Default for bitmap.Roaring64</code> <code id="bitmap-Eq_for_Error">std.Eq for bitmap.Error</code> <code id="bitmap-Eq_for_Roaring">std.Eq for bitmap.Roaring</code> <code id="bitmap-Eq_for_Roaring64">std.Eq for bitmap.Roaring64</code> <code id="bitmap-Hash_for_Roaring">std.Hash for bitmap.Roaring</code> <code id="bitmap-Hash_for_Roaring64">std.Hash for bitmap.Roaring64</code> <code id="bitmap-Roaring-Eq_for_Stats">std.Eq for bitmap.Roaring.Stats</code> <code id="bitmap-Roaring-Show_for_Stats">std.Show for bitmap.Roaring.Stats</code> <code id="bitmap-Show_for_Error">std.Show for bitmap.Error</code> <code id="bitmap-Show_for_Roaring">std.Show for bitmap.Roaring</code> <code id="bitmap-Show_for_Roaring64">std.Show for bitmap.Roaring64</code></p>


## Files

| File | Items |
|---|---|
| [pkg/bitmap/container.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/container.blood) | 0 |
| [pkg/bitmap/error.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/error.blood) | 8 |
| [pkg/bitmap/portable.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/portable.blood) | 5 |
| [pkg/bitmap/roaring.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring.blood) | 52 |
| [pkg/bitmap/roaring64.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/bitmap/roaring64.blood) | 24 |

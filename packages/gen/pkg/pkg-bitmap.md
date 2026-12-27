---
title: bitmap
description: Early. Dense and Roaring bitmaps. 144 public items.
---

```sh
blood pkg add bitmap
```

This page has the README from [pkg/bitmap](https://github.com/anomalyco/blood/tree/v0.0.24/pkg/bitmap) at v0.0.24, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Pure-Blood dense and Roaring (32-bit and 64-bit) bitmaps with SIMD-accelerated set operations and portable Roaring Format Specification wire interoperability. `caps: []`, zero FFI, zero `unsafe`, no dependencies beyond `std`.

## Types

| Type | Domain | Representation | Wire format |
| --- | --- | --- | --- |
| `Dense` | `0..Dense.MAX_BITS` (`2^30`) | Canonical trimmed `Vec<u64>` (no trailing zero words) | Portable little-endian `"BDNS"` v1 |
| `Roaring` | `0..=u32.MAX` | Sorted `keys: Vec<u16>` + inline `Container` (`Array`, `Bitset`, `Run`); bitsets canonical little-endian (`bit i` at `bytes[i >> 3] & (1 << (i & 7))`) | Standard 32-bit Roaring Portable Spec (`12346` / `12347`) |
| `Roaring64` | `0..=u64.MAX` | Sorted `highs: Vec<u32>` + `buckets: Vec<Roaring>` | Standard 64-bit Roaring Portable Spec |

## API

### `Dense`

- Construction: `Dense.new`, `with_capacity`, `from_words`, `from_range`, `from_slice`
- Mutation: `insert`, `remove`, `toggle`, `insert_range`, `remove_range`, `flip_range`, `clear`, `shrink_to_fit`
- Queries: `contains`, `len`, `word_len`, `is_empty`, `words`, `min`, `max`, `next_set`, `rank`, `select`, `range_cardinality`, `contains_range`
- Set ops: `union`, `intersection`, `difference`, `symmetric_difference`, `*_with`, `*_count`, `is_disjoint`, `is_subset`, `is_superset`
- Iteration & codec: `for_each`, `to_vec`, `iter` (`Dense.Iter.next`), `encoded_size`, `encode`, `encode_into`, `decode`, `decode_prefix`
- Traits: `std.Eq`, `std.Hash`, `std.Default`, `std.Show`

### `Roaring`

- Construction: `Roaring.new`, `with_capacity`, `from_sorted`, `from_slice`, `from_range`, `from_dense`, `to_dense`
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
- Zero heap allocation (on `Dense`/`Roaring`, and where supported on `Roaring64`): `contains`, `len`, `min`, `max`, `next_set`, `rank`, `select`, `range_cardinality`, `contains_range`, `intersection_count`, `union_count`, `difference_count`, `symmetric_difference_count`, `is_disjoint`, `is_subset`, `is_superset`.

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

- `Dense` caps backing storage at `Dense.MAX_WORDS = 16_777_216` (`128 MiB`, matching `std.BitSet`); bits must be `< 2^30` (`>= Dense.MAX_BITS` rejected), bounding memory on untrusted indices.
- `Roaring.decode_portable` recomputes and validates exact popcount for every bitset container, strict monotonicity for every array container, and exact offset table parity on untrusted wire bytes.
- `Roaring64` stores distinct high-32 buckets in a sorted `Vec<u32>`. Lookups and set merges are `O(log B)` / `O(B)`, and `from_sorted` is `O(n)`, but random single-element insertions across very large numbers of distinct high-32 prefixes incur `O(B)` array shifts.
- No frozen/mmap zero-copy views or copy-on-write sharing: bitmaps are single-owner values with explicit `.clone()`; frozen zero-copy deserialization is not implemented.
- Blood's zero-`unsafe` `Vec.filled` zero-initializes newly allocated 8 KiB bitset buffers before SIMD writes overwrite them.

## API

Generated with `blood map` and `blood show` from blood 0.0.24. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="bitmap-Dense"><a class="ref-name" href="#bitmap-Dense">bitmap.Dense</a><a class="ref-of" href="#of-bitmap-Dense">48 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L18" target="_blank" rel="noopener" title="bitmap.Dense on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub struct Dense
```

Dynamically growing dense bitmap of `u64` indices packed 64 bits per `u64` word.

Canonical invariant: `words` never retains trailing zero words (`words.len() == 0` or
`words[words.len() - 1] != 0`).

<div class="ref-members" id="of-bitmap-Dense">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bitmap-Dense-clear" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-clear">bitmap.Dense.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L354" target="_blank" rel="noopener" title="bitmap.Dense.clear on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.clear(mut d: Dense)
```

Removes all bits while preserving allocated backing capacity.

<div class="ref-item" id="bitmap-Dense-contains" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-contains">bitmap.Dense.contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L184" target="_blank" rel="noopener" title="bitmap.Dense.contains on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.contains(d: Dense, bit: u64) -> bool
```

Whether bit `bit` is set in `d`.

<div class="ref-item" id="bitmap-Dense-contains_range" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-contains_range">bitmap.Dense.contains_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L481" target="_blank" rel="noopener" title="bitmap.Dense.contains_range on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.contains_range(d: Dense, start: u64, end: u64) -> bool
```

Whether every bit in half-open `[start, end)` is set in `d`.

<div class="ref-item" id="bitmap-Dense-decode" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-decode">bitmap.Dense.decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L942" target="_blank" rel="noopener" title="bitmap.Dense.decode on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.decode(bytes: [u8]) -> Dense fails { Error }
```

Decodes a `Dense` bitmap from an exact byte slice, rejecting trailing bytes.

<div class="ref-item" id="bitmap-Dense-decode_prefix" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-decode_prefix">bitmap.Dense.decode_prefix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L913" target="_blank" rel="noopener" title="bitmap.Dense.decode_prefix on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.decode_prefix(bytes: [u8]) -> (Dense, u64) fails { Error }
```

Decodes a `Dense` bitmap from the start of `bytes`, returning `(bitmap, bytes_consumed)`.

<div class="ref-item" id="bitmap-Dense-difference" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-difference">bitmap.Dense.difference</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L697" target="_blank" rel="noopener" title="bitmap.Dense.difference on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.difference(a: Dense, b: Dense) -> Dense
```

Returns `a \ b` as a new `Dense` bitmap.

<div class="ref-item" id="bitmap-Dense-difference_count" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-difference_count">bitmap.Dense.difference_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L814" target="_blank" rel="noopener" title="bitmap.Dense.difference_count on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.difference_count(a: Dense, b: Dense) -> u64
```

Cardinality of `a \ b` without allocating.

<div class="ref-item" id="bitmap-Dense-difference_with" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-difference_with">bitmap.Dense.difference_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L676" target="_blank" rel="noopener" title="bitmap.Dense.difference_with on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.difference_with(mut a: Dense, b: Dense)
```

Replaces `a` with `a \ b` in place.

<div class="ref-item" id="bitmap-Dense-encode" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-encode">bitmap.Dense.encode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L906" target="_blank" rel="noopener" title="bitmap.Dense.encode on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.encode(d: Dense) -> Vec<u8>
```

Encodes `d` into a newly allocated portable little-endian byte vector.

<div class="ref-item" id="bitmap-Dense-encode_into" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-encode_into">bitmap.Dense.encode_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L887" target="_blank" rel="noopener" title="bitmap.Dense.encode_into on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.encode_into(d: Dense, mut out: Vec<u8>)
```

Encodes `d` into portable little-endian bytes (`magic: u32, version: u32, word_len: u64, words: [u64 LE]`).

<div class="ref-item" id="bitmap-Dense-encoded_size" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-encoded_size">bitmap.Dense.encoded_size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L882" target="_blank" rel="noopener" title="bitmap.Dense.encoded_size on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.encoded_size(d: Dense) -> u64
```

Encoded byte length of `d` in the portable little-endian `Dense` wire format.

<div class="ref-item" id="bitmap-Dense-flip_range" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-flip_range">bitmap.Dense.flip_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L322" target="_blank" rel="noopener" title="bitmap.Dense.flip_range on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.flip_range(mut d: Dense, start: u64, end: u64)
```

Flips every bit in half-open `[start, end)` (clamped to `Dense.MAX_BITS`).

<div class="ref-item" id="bitmap-Dense-for_each" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-for_each">bitmap.Dense.for_each</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L514" target="_blank" rel="noopener" title="bitmap.Dense.for_each on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.for_each(d: Dense, f: |u64| -> () fails E) fails E
```

Calls `f` on every set bit index in ascending order.

<div class="ref-item" id="bitmap-Dense-from_range" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-from_range">bitmap.Dense.from_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L125" target="_blank" rel="noopener" title="bitmap.Dense.from_range on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.from_range(start: u64, end: u64) -> Dense fails { Error }
```

Creates a dense bitmap with every bit in half-open `[start, end)` set.

<div class="ref-item" id="bitmap-Dense-from_slice" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-from_slice">bitmap.Dense.from_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L135" target="_blank" rel="noopener" title="bitmap.Dense.from_slice on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.from_slice(bits: [u64]) -> Dense
```

Creates a dense bitmap containing all indices in `bits` (ignoring indices `>= Dense.MAX_BITS`).

<div class="ref-item" id="bitmap-Dense-from_words" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-from_words">bitmap.Dense.from_words</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L110" target="_blank" rel="noopener" title="bitmap.Dense.from_words on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.from_words(src: [u64]) -> Dense fails { Error }
```

Creates a dense bitmap from raw little-endian `u64` words (trailing zero words are trimmed).

<div class="ref-item" id="bitmap-Dense-insert" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-insert">bitmap.Dense.insert</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L195" target="_blank" rel="noopener" title="bitmap.Dense.insert on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.insert(mut d: Dense, bit: u64) -> bool
```

Sets `bit` in `d`, returning `true` iff `bit` was newly inserted (`false` if already set or
`bit >= Dense.MAX_BITS`).

<div class="ref-item" id="bitmap-Dense-insert_range" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-insert_range">bitmap.Dense.insert_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L259" target="_blank" rel="noopener" title="bitmap.Dense.insert_range on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.insert_range(mut d: Dense, start: u64, end: u64)
```

Sets every bit in half-open `[start, end)` (clamped to `Dense.MAX_BITS`; no-op when `start >= end`).

<div class="ref-item" id="bitmap-Dense-intersection" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-intersection">bitmap.Dense.intersection</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L652" target="_blank" rel="noopener" title="bitmap.Dense.intersection on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.intersection(a: Dense, b: Dense) -> Dense
```

Returns `a ∩ b` as a new `Dense` bitmap.

<div class="ref-item" id="bitmap-Dense-intersection_count" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-intersection_count">bitmap.Dense.intersection_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L783" target="_blank" rel="noopener" title="bitmap.Dense.intersection_count on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.intersection_count(a: Dense, b: Dense) -> u64
```

Cardinality of `a ∩ b` without allocating.

<div class="ref-item" id="bitmap-Dense-intersection_with" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-intersection_with">bitmap.Dense.intersection_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L629" target="_blank" rel="noopener" title="bitmap.Dense.intersection_with on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.intersection_with(mut a: Dense, b: Dense)
```

Replaces `a` with `a ∩ b` in place.

<div class="ref-item" id="bitmap-Dense-is_disjoint" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-is_disjoint">bitmap.Dense.is_disjoint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L847" target="_blank" rel="noopener" title="bitmap.Dense.is_disjoint on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.is_disjoint(a: Dense, b: Dense) -> bool
```

Whether `a ∩ b` is empty without allocating.

<div class="ref-item" id="bitmap-Dense-is_empty" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-is_empty">bitmap.Dense.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L171" target="_blank" rel="noopener" title="bitmap.Dense.is_empty on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.is_empty(d: Dense) -> bool
```

Whether `d` contains zero set bits (`O(1)`).

<div class="ref-item" id="bitmap-Dense-is_subset" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-is_subset">bitmap.Dense.is_subset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L860" target="_blank" rel="noopener" title="bitmap.Dense.is_subset on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.is_subset(a: Dense, b: Dense) -> bool
```

Whether every bit in `a` is also set in `b`.

<div class="ref-item" id="bitmap-Dense-is_superset" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-is_superset">bitmap.Dense.is_superset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L876" target="_blank" rel="noopener" title="bitmap.Dense.is_superset on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.is_superset(a: Dense, b: Dense) -> bool
```

Whether every bit in `b` is also set in `a`.

<div class="ref-item" id="bitmap-Dense-iter" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-iter">bitmap.Dense.iter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L546" target="_blank" rel="noopener" title="bitmap.Dense.iter on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.iter(d: Dense) -> Dense.Iter
```

Returns a pull iterator over the set bits of `d` in ascending order.

<div class="ref-item" id="bitmap-Dense-len" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-len">bitmap.Dense.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L177" target="_blank" rel="noopener" title="bitmap.Dense.len on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.len(d: Dense) -> u64
```

Total number of set bits in `d`.

<div class="ref-item" id="bitmap-Dense-max" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-max">bitmap.Dense.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L383" target="_blank" rel="noopener" title="bitmap.Dense.max on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.max(d: Dense) -> Option<u64>
```

Largest set bit index in `d`, or `None` when empty.

<div class="ref-item" id="bitmap-Dense-min" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-min">bitmap.Dense.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L370" target="_blank" rel="noopener" title="bitmap.Dense.min on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.min(d: Dense) -> Option<u64>
```

Smallest set bit index in `d`, or `None` when empty.

<div class="ref-item" id="bitmap-Dense-new" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-new">bitmap.Dense.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L94" target="_blank" rel="noopener" title="bitmap.Dense.new on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.new() -> Dense
```

Creates an empty dense bitmap without allocating.

<div class="ref-item" id="bitmap-Dense-next_set" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-next_set">bitmap.Dense.next_set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L394" target="_blank" rel="noopener" title="bitmap.Dense.next_set on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.next_set(d: Dense, from: u64) -> Option<u64>
```

Smallest set bit index `>= from`, or `None` if none exists.

<div class="ref-item" id="bitmap-Dense-range_cardinality" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-range_cardinality">bitmap.Dense.range_cardinality</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L451" target="_blank" rel="noopener" title="bitmap.Dense.range_cardinality on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.range_cardinality(d: Dense, start: u64, end: u64) -> u64
```

Number of set bits in half-open `[start, end)`.

<div class="ref-item" id="bitmap-Dense-rank" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-rank">bitmap.Dense.rank</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L418" target="_blank" rel="noopener" title="bitmap.Dense.rank on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.rank(d: Dense, x: u64) -> u64
```

Number of set bits `<= x` in `d`.

<div class="ref-item" id="bitmap-Dense-remove" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-remove">bitmap.Dense.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L216" target="_blank" rel="noopener" title="bitmap.Dense.remove on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.remove(mut d: Dense, bit: u64) -> bool
```

Clears `bit` in `d`, returning `true` iff `bit` was previously set.

<div class="ref-item" id="bitmap-Dense-remove_range" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-remove_range">bitmap.Dense.remove_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L288" target="_blank" rel="noopener" title="bitmap.Dense.remove_range on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.remove_range(mut d: Dense, start: u64, end: u64)
```

Clears every bit in half-open `[start, end)`.

<div class="ref-item" id="bitmap-Dense-select" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-select">bitmap.Dense.select</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L435" target="_blank" rel="noopener" title="bitmap.Dense.select on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.select(d: Dense, k: u64) -> Option<u64>
```

0-based `k`-th smallest set bit in `d`, or `None` when `k >= d.len()`.

<div class="ref-item" id="bitmap-Dense-shrink_to_fit" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-shrink_to_fit">bitmap.Dense.shrink_to_fit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L359" target="_blank" rel="noopener" title="bitmap.Dense.shrink_to_fit on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.shrink_to_fit(mut d: Dense)
```

Shrinks the backing word buffer to its active word length.

<div class="ref-item" id="bitmap-Dense-symmetric_difference" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-symmetric_difference">bitmap.Dense.symmetric_difference</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L751" target="_blank" rel="noopener" title="bitmap.Dense.symmetric_difference on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.symmetric_difference(a: Dense, b: Dense) -> Dense
```

Returns `a △ b` as a new `Dense` bitmap.

<div class="ref-item" id="bitmap-Dense-symmetric_difference_count" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-symmetric_difference_count">bitmap.Dense.symmetric_difference_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L830" target="_blank" rel="noopener" title="bitmap.Dense.symmetric_difference_count on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.symmetric_difference_count(a: Dense, b: Dense) -> u64
```

Cardinality of `a △ b` without allocating.

<div class="ref-item" id="bitmap-Dense-symmetric_difference_with" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-symmetric_difference_with">bitmap.Dense.symmetric_difference_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L726" target="_blank" rel="noopener" title="bitmap.Dense.symmetric_difference_with on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.symmetric_difference_with(mut a: Dense, b: Dense)
```

Replaces `a` with `a △ b` in place.

<div class="ref-item" id="bitmap-Dense-to_vec" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-to_vec">bitmap.Dense.to_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L527" target="_blank" rel="noopener" title="bitmap.Dense.to_vec on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.to_vec(d: Dense) -> Vec<u64>
```

Collects all set bit indices in ascending order into a `Vec<u64>`.

<div class="ref-item" id="bitmap-Dense-toggle" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-toggle">bitmap.Dense.toggle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L237" target="_blank" rel="noopener" title="bitmap.Dense.toggle on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.toggle(mut d: Dense, bit: u64) -> bool
```

Flips `bit` in `d`, returning its new state (`true` if now set, `false` if now clear or out of bounds).

<div class="ref-item" id="bitmap-Dense-union" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-union">bitmap.Dense.union</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L599" target="_blank" rel="noopener" title="bitmap.Dense.union on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.union(a: Dense, b: Dense) -> Dense
```

Returns `a ∪ b` as a new `Dense` bitmap.

<div class="ref-item" id="bitmap-Dense-union_count" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-union_count">bitmap.Dense.union_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L796" target="_blank" rel="noopener" title="bitmap.Dense.union_count on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.union_count(a: Dense, b: Dense) -> u64
```

Cardinality of `a ∪ b` without allocating.

<div class="ref-item" id="bitmap-Dense-union_with" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-union_with">bitmap.Dense.union_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L576" target="_blank" rel="noopener" title="bitmap.Dense.union_with on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.union_with(mut a: Dense, b: Dense)
```

Replaces `a` with `a ∪ b` in place.

<div class="ref-item" id="bitmap-Dense-with_capacity" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-with_capacity">bitmap.Dense.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L100" target="_blank" rel="noopener" title="bitmap.Dense.with_capacity on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.with_capacity(bits: u64) -> Dense
```

Creates an empty dense bitmap with capacity pre-reserved for `bits` bits.

<div class="ref-item" id="bitmap-Dense-word_len" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-word_len">bitmap.Dense.word_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L165" target="_blank" rel="noopener" title="bitmap.Dense.word_len on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.word_len(d: Dense) -> u64
```

Number of active `u64` backing words in `d`.

<div class="ref-item" id="bitmap-Dense-words" data-of="bitmap.Dense"><a class="ref-name" href="#bitmap-Dense-words">bitmap.Dense.words</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L159" target="_blank" rel="noopener" title="bitmap.Dense.words on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.words(d: Dense) -> [u64]
```

Borrows the canonical trimmed backing `u64` words of `d`.

</div>

<div class="ref-item" id="bitmap-Dense-Iter"><a class="ref-name" href="#bitmap-Dense-Iter">bitmap.Dense.Iter</a><a class="ref-of" href="#of-bitmap-Dense-Iter">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L23" target="_blank" rel="noopener" title="bitmap.Dense.Iter on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub struct Dense.Iter
```

Pull iterator over the set bit indices of a `Dense` bitmap in ascending order.

<div class="ref-members" id="of-bitmap-Dense-Iter">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bitmap-Dense-Iter-next" data-of="bitmap.Dense.Iter"><a class="ref-name" href="#bitmap-Dense-Iter-next">bitmap.Dense.Iter.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L554" target="_blank" rel="noopener" title="bitmap.Dense.Iter.next on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub fn Dense.Iter.next(mut it: Dense.Iter) -> Option<u64>
```

Yields the next set bit index from `it`, or `None` when exhausted.

</div>

<div class="ref-item" id="bitmap-Roaring"><a class="ref-name" href="#bitmap-Roaring">bitmap.Roaring</a><a class="ref-of" href="#of-bitmap-Roaring">53 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L8" target="_blank" rel="noopener" title="bitmap.Roaring on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub struct Roaring
```

A compressed 32-bit unsigned integer set (`0..=u32.MAX`) storing 16-bit chunks in
adaptive `Array` (`<= 4096`), `Bitset` (`> 4096`), or `Run` (RLE) containers.

<div class="ref-members" id="of-bitmap-Roaring">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bitmap-Roaring-clear" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-clear">bitmap.Roaring.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L636" target="_blank" rel="noopener" title="bitmap.Roaring.clear on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.clear(mut r: Roaring)
```

Removes all elements from `r`.

<div class="ref-item" id="bitmap-Roaring-container_count" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-container_count">bitmap.Roaring.container_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L362" target="_blank" rel="noopener" title="bitmap.Roaring.container_count on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.container_count(r: Roaring) -> u64
```

Number of active 16-bit containers in `r`.

<div class="ref-item" id="bitmap-Roaring-contains" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-contains">bitmap.Roaring.contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L426" target="_blank" rel="noopener" title="bitmap.Roaring.contains on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.contains(r: Roaring, x: u32) -> bool
```

Whether `x` is present in `r`.

<div class="ref-item" id="bitmap-Roaring-contains_range" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-contains_range">bitmap.Roaring.contains_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L789" target="_blank" rel="noopener" title="bitmap.Roaring.contains_range on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.contains_range(r: Roaring, start: u64, end: u64) -> bool
```

Whether every value in half-open `[start, end)` is present in `r`.

<div class="ref-item" id="bitmap-Roaring-decode_portable" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-decode_portable">bitmap.Roaring.decode_portable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/portable.blood#L454" target="_blank" rel="noopener" title="bitmap.Roaring.decode_portable on GitHub">pkg/bitmap/portable.blood ↗</a></div>

```blood sig
pub fn Roaring.decode_portable(bytes: [u8]) -> Roaring fails { Error }
```

Strictly decodes a standard 32-bit Roaring portable bitmap, rejecting any trailing bytes.

<div class="ref-item" id="bitmap-Roaring-decode_portable_prefix" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-decode_portable_prefix">bitmap.Roaring.decode_portable_prefix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/portable.blood#L326" target="_blank" rel="noopener" title="bitmap.Roaring.decode_portable_prefix on GitHub">pkg/bitmap/portable.blood ↗</a></div>

```blood sig
pub fn Roaring.decode_portable_prefix(bytes: [u8]) -> (Roaring, u64) fails { Error }
```

Strictly decodes one standard 32-bit Roaring portable bitmap from the prefix of `bytes`,
returning `(bitmap, bytes_consumed)`.

Validates header cookies, container count bounds, strictly ascending keys, exact offset table
consistency (when present), strictly ascending array entries, disjoint non-adjacent runs within
`0..=65535`, and exact cardinality parity with every container's header descriptor.

<div class="ref-item" id="bitmap-Roaring-difference" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-difference">bitmap.Roaring.difference</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L1061" target="_blank" rel="noopener" title="bitmap.Roaring.difference on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.difference(a: Roaring, b: Roaring) -> Roaring
```

Returns `a \ b` as a new `Roaring` bitmap.

<div class="ref-item" id="bitmap-Roaring-difference_count" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-difference_count">bitmap.Roaring.difference_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L1535" target="_blank" rel="noopener" title="bitmap.Roaring.difference_count on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.difference_count(a: Roaring, b: Roaring) -> u64
```

Exact cardinality of `a \ b` without allocating.

<div class="ref-item" id="bitmap-Roaring-difference_with" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-difference_with">bitmap.Roaring.difference_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L1270" target="_blank" rel="noopener" title="bitmap.Roaring.difference_with on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.difference_with(mut a: Roaring, b: Roaring)
```

Replaces `a` with `a \ b` in place.

<div class="ref-item" id="bitmap-Roaring-encode_portable" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-encode_portable">bitmap.Roaring.encode_portable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/portable.blood#L145" target="_blank" rel="noopener" title="bitmap.Roaring.encode_portable on GitHub">pkg/bitmap/portable.blood ↗</a></div>

```blood sig
pub fn Roaring.encode_portable(r: Roaring) -> Vec<u8>
```

Encodes `r` into a newly allocated standard 32-bit Roaring portable byte vector.

<div class="ref-item" id="bitmap-Roaring-encode_portable_into" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-encode_portable_into">bitmap.Roaring.encode_portable_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/portable.blood#L38" target="_blank" rel="noopener" title="bitmap.Roaring.encode_portable_into on GitHub">pkg/bitmap/portable.blood ↗</a></div>

```blood sig
pub fn Roaring.encode_portable_into(r: Roaring, mut out: Vec<u8>)
```

Appends the standard 32-bit Roaring portable encoding of `r` onto `out`.

<div class="ref-item" id="bitmap-Roaring-flip_range" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-flip_range">bitmap.Roaring.flip_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L599" target="_blank" rel="noopener" title="bitmap.Roaring.flip_range on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.flip_range(mut r: Roaring, start: u64, end: u64)
```

Flips every bit in half-open `[start, end)` (`0 <= start <= end <= 2^32`).

<div class="ref-item" id="bitmap-Roaring-for_each" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-for_each">bitmap.Roaring.for_each</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L822" target="_blank" rel="noopener" title="bitmap.Roaring.for_each on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.for_each(r: Roaring, f: |u32| -> () fails E) fails E
```

Calls `f` on every element of `r` in ascending order.

<div class="ref-item" id="bitmap-Roaring-from_dense" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-from_dense">bitmap.Roaring.from_dense</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L249" target="_blank" rel="noopener" title="bitmap.Roaring.from_dense on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.from_dense(d: Dense) -> Roaring fails { Error }
```

Converts a `Dense` bitmap into a `Roaring` bitmap (failing `IndexOutOfRange` if any bit `>= 2^32`).

<div class="ref-item" id="bitmap-Roaring-from_range" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-from_range">bitmap.Roaring.from_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L214" target="_blank" rel="noopener" title="bitmap.Roaring.from_range on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.from_range(start: u64, end: u64) -> Roaring fails { Error }
```

Builds a `Roaring` bitmap containing every `u32` in half-open `[start, end)`
(`0 <= start <= end <= 2^32`).

<div class="ref-item" id="bitmap-Roaring-from_slice" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-from_slice">bitmap.Roaring.from_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L206" target="_blank" rel="noopener" title="bitmap.Roaring.from_slice on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.from_slice(xs: [u32]) -> Roaring
```

Builds a `Roaring` bitmap from an arbitrary (possibly unsorted) slice of `u32` values.

<div class="ref-item" id="bitmap-Roaring-from_sorted" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-from_sorted">bitmap.Roaring.from_sorted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L128" target="_blank" rel="noopener" title="bitmap.Roaring.from_sorted on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.from_sorted(xs: [u32]) -> Roaring
```

Builds a `Roaring` bitmap from a non-decreasing slice of `u32` values (duplicates allowed) in
linear `O(n)` time without per-element binary search.
Traps if `xs` is not sorted in non-decreasing order; use `Roaring.from_slice` for unsorted input.

<div class="ref-item" id="bitmap-Roaring-insert" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-insert">bitmap.Roaring.insert</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L438" target="_blank" rel="noopener" title="bitmap.Roaring.insert on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.insert(mut r: Roaring, x: u32) -> bool
```

Inserts `x` into `r`, returning `true` iff `x` was newly inserted.

<div class="ref-item" id="bitmap-Roaring-insert_many" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-insert_many">bitmap.Roaring.insert_many</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L471" target="_blank" rel="noopener" title="bitmap.Roaring.insert_many on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.insert_many(mut r: Roaring, xs: [u32])
```

Inserts every value in `xs` into `r`, caching the most recently accessed container index to
skip repeated high-key binary searches on clustered inputs.

<div class="ref-item" id="bitmap-Roaring-insert_range" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-insert_range">bitmap.Roaring.insert_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L538" target="_blank" rel="noopener" title="bitmap.Roaring.insert_range on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.insert_range(mut r: Roaring, start: u64, end: u64)
```

Inserts every value in half-open `[start, end)` (`0 <= start <= end <= 2^32`).

<div class="ref-item" id="bitmap-Roaring-intersection" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-intersection">bitmap.Roaring.intersection</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L983" target="_blank" rel="noopener" title="bitmap.Roaring.intersection on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.intersection(a: Roaring, b: Roaring) -> Roaring
```

Returns `a ∩ b` as a new `Roaring` bitmap, using galloping key search when container counts are skewed.

<div class="ref-item" id="bitmap-Roaring-intersection_count" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-intersection_count">bitmap.Roaring.intersection_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L1471" target="_blank" rel="noopener" title="bitmap.Roaring.intersection_count on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.intersection_count(a: Roaring, b: Roaring) -> u64
```

Exact cardinality of `a ∩ b` without allocating.

<div class="ref-item" id="bitmap-Roaring-intersection_many" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-intersection_many">bitmap.Roaring.intersection_many</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L1425" target="_blank" rel="noopener" title="bitmap.Roaring.intersection_many on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.intersection_many(bitmaps: [Roaring]) -> Roaring
```

Computes the intersection of a slice of `Roaring` bitmaps, intersecting smallest inputs first
and short-circuiting immediately when the intersection becomes empty.

<div class="ref-item" id="bitmap-Roaring-intersection_with" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-intersection_with">bitmap.Roaring.intersection_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L1232" target="_blank" rel="noopener" title="bitmap.Roaring.intersection_with on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.intersection_with(mut a: Roaring, b: Roaring)
```

Replaces `a` with `a ∩ b` in place.

<div class="ref-item" id="bitmap-Roaring-is_disjoint" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-is_disjoint">bitmap.Roaring.is_disjoint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L1548" target="_blank" rel="noopener" title="bitmap.Roaring.is_disjoint on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.is_disjoint(a: Roaring, b: Roaring) -> bool
```

Whether `a ∩ b == ∅` without allocating.

<div class="ref-item" id="bitmap-Roaring-is_empty" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-is_empty">bitmap.Roaring.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L368" target="_blank" rel="noopener" title="bitmap.Roaring.is_empty on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.is_empty(r: Roaring) -> bool
```

Whether `r` contains zero elements (`O(1)`).

<div class="ref-item" id="bitmap-Roaring-is_subset" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-is_subset">bitmap.Roaring.is_subset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L1581" target="_blank" rel="noopener" title="bitmap.Roaring.is_subset on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.is_subset(a: Roaring, b: Roaring) -> bool
```

Whether every element of `a` is contained in `b` (`a ⊆ b`) without allocating.

<div class="ref-item" id="bitmap-Roaring-is_superset" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-is_superset">bitmap.Roaring.is_superset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L1609" target="_blank" rel="noopener" title="bitmap.Roaring.is_superset on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.is_superset(a: Roaring, b: Roaring) -> bool
```

Whether every element of `b` is contained in `a` (`a ⊇ b`) without allocating.

<div class="ref-item" id="bitmap-Roaring-iter" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-iter">bitmap.Roaring.iter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L846" target="_blank" rel="noopener" title="bitmap.Roaring.iter on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.iter(r: Roaring) -> Roaring.Iter
```

Creates a pull iterator over `r` in ascending order.

<div class="ref-item" id="bitmap-Roaring-len" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-len">bitmap.Roaring.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L374" target="_blank" rel="noopener" title="bitmap.Roaring.len on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.len(r: Roaring) -> u64
```

Exact total number of elements in `r` (`O(containers)`).

<div class="ref-item" id="bitmap-Roaring-max" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-max">bitmap.Roaring.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L692" target="_blank" rel="noopener" title="bitmap.Roaring.max on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.max(r: Roaring) -> Option<u32>
```

Largest element in `r`, or `None` when empty.

<div class="ref-item" id="bitmap-Roaring-min" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-min">bitmap.Roaring.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L683" target="_blank" rel="noopener" title="bitmap.Roaring.min on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.min(r: Roaring) -> Option<u32>
```

Smallest element in `r`, or `None` when empty.

<div class="ref-item" id="bitmap-Roaring-new" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-new">bitmap.Roaring.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L73" target="_blank" rel="noopener" title="bitmap.Roaring.new on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.new() -> Roaring
```

Creates an empty `Roaring` bitmap without allocating.

<div class="ref-item" id="bitmap-Roaring-next_set" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-next_set">bitmap.Roaring.next_set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L703" target="_blank" rel="noopener" title="bitmap.Roaring.next_set on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.next_set(r: Roaring, from: u32) -> Option<u32>
```

Smallest element `>= from` in `r`, or `None` if none exists.

<div class="ref-item" id="bitmap-Roaring-portable_size" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-portable_size">bitmap.Roaring.portable_size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/portable.blood#L18" target="_blank" rel="noopener" title="bitmap.Roaring.portable_size on GitHub">pkg/bitmap/portable.blood ↗</a></div>

```blood sig
pub fn Roaring.portable_size(r: Roaring) -> u64
```

Exact serialized byte size of `r` in the standard 32-bit Roaring portable format.

<div class="ref-item" id="bitmap-Roaring-range_cardinality" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-range_cardinality">bitmap.Roaring.range_cardinality</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L761" target="_blank" rel="noopener" title="bitmap.Roaring.range_cardinality on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.range_cardinality(r: Roaring, start: u64, end: u64) -> u64
```

Number of elements in half-open `[start, end)`.

<div class="ref-item" id="bitmap-Roaring-rank" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-rank">bitmap.Roaring.rank</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L727" target="_blank" rel="noopener" title="bitmap.Roaring.rank on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.rank(r: Roaring, x: u32) -> u64
```

Number of elements `<= x` in `r` (matching CRoaring's `roaring_bitmap_rank`).

<div class="ref-item" id="bitmap-Roaring-remove" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-remove">bitmap.Roaring.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L515" target="_blank" rel="noopener" title="bitmap.Roaring.remove on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.remove(mut r: Roaring, x: u32) -> bool
```

Removes `x` from `r`, returning `true` iff `x` was present.

<div class="ref-item" id="bitmap-Roaring-remove_range" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-remove_range">bitmap.Roaring.remove_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L566" target="_blank" rel="noopener" title="bitmap.Roaring.remove_range on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.remove_range(mut r: Roaring, start: u64, end: u64)
```

Removes every value in half-open `[start, end)`.

<div class="ref-item" id="bitmap-Roaring-remove_run_compression" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-remove_run_compression">bitmap.Roaring.remove_run_compression</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L665" target="_blank" rel="noopener" title="bitmap.Roaring.remove_run_compression on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.remove_run_compression(mut r: Roaring) -> bool
```

Converts every `Run` container back into `Array` or `Bitset`. Returns `true` iff any container changed.

<div class="ref-item" id="bitmap-Roaring-run_optimize" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-run_optimize">bitmap.Roaring.run_optimize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L643" target="_blank" rel="noopener" title="bitmap.Roaring.run_optimize on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.run_optimize(mut r: Roaring) -> bool
```

Optimizes every container to its smallest serialized representation (`Array`, `Bitset`, or `Run`).
Returns `true` iff at least one container is a `Run` container after optimization.

<div class="ref-item" id="bitmap-Roaring-select" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-select">bitmap.Roaring.select</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L745" target="_blank" rel="noopener" title="bitmap.Roaring.select on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.select(r: Roaring, k: u64) -> Option<u32>
```

0-based `k`-th smallest element in `r`, or `None` when `k >= r.len()`
(matching CRoaring's `roaring_bitmap_select`).

<div class="ref-item" id="bitmap-Roaring-stats" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-stats">bitmap.Roaring.stats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L384" target="_blank" rel="noopener" title="bitmap.Roaring.stats on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.stats(r: Roaring) -> Roaring.Stats
```

Collects container-type and cardinality breakdown statistics for `r`.

<div class="ref-item" id="bitmap-Roaring-symmetric_difference" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-symmetric_difference">bitmap.Roaring.symmetric_difference</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L1103" target="_blank" rel="noopener" title="bitmap.Roaring.symmetric_difference on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.symmetric_difference(a: Roaring, b: Roaring) -> Roaring
```

Returns `a △ b` as a new `Roaring` bitmap.

<div class="ref-item" id="bitmap-Roaring-symmetric_difference_count" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-symmetric_difference_count">bitmap.Roaring.symmetric_difference_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L1541" target="_blank" rel="noopener" title="bitmap.Roaring.symmetric_difference_count on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.symmetric_difference_count(a: Roaring, b: Roaring) -> u64
```

Exact cardinality of `a △ b` without allocating.

<div class="ref-item" id="bitmap-Roaring-symmetric_difference_with" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-symmetric_difference_with">bitmap.Roaring.symmetric_difference_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L1322" target="_blank" rel="noopener" title="bitmap.Roaring.symmetric_difference_with on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.symmetric_difference_with(mut a: Roaring, b: Roaring)
```

Replaces `a` with `a △ b` in place.

<div class="ref-item" id="bitmap-Roaring-to_dense" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-to_dense">bitmap.Roaring.to_dense</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L297" target="_blank" rel="noopener" title="bitmap.Roaring.to_dense on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.to_dense(r: Roaring) -> Dense fails { Error }
```

Converts a `Roaring` bitmap into a `Dense` bitmap (failing `IndexOutOfRange` if `max >= Dense.MAX_BITS`).

<div class="ref-item" id="bitmap-Roaring-to_vec" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-to_vec">bitmap.Roaring.to_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L831" target="_blank" rel="noopener" title="bitmap.Roaring.to_vec on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.to_vec(r: Roaring) -> Vec<u32>
```

Collects all elements of `r` in ascending order into a `Vec<u32>`.

<div class="ref-item" id="bitmap-Roaring-union" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-union">bitmap.Roaring.union</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L930" target="_blank" rel="noopener" title="bitmap.Roaring.union on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.union(a: Roaring, b: Roaring) -> Roaring
```

Returns `a ∪ b` as a new `Roaring` bitmap.

<div class="ref-item" id="bitmap-Roaring-union_count" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-union_count">bitmap.Roaring.union_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L1529" target="_blank" rel="noopener" title="bitmap.Roaring.union_count on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.union_count(a: Roaring, b: Roaring) -> u64
```

Exact cardinality of `a ∪ b` without allocating.

<div class="ref-item" id="bitmap-Roaring-union_many" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-union_many">bitmap.Roaring.union_many</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L1399" target="_blank" rel="noopener" title="bitmap.Roaring.union_many on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.union_many(bitmaps: [Roaring]) -> Roaring
```

Computes the union of a slice of `Roaring` bitmaps.

<div class="ref-item" id="bitmap-Roaring-union_with" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-union_with">bitmap.Roaring.union_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L1169" target="_blank" rel="noopener" title="bitmap.Roaring.union_with on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.union_with(mut a: Roaring, b: Roaring)
```

Replaces `a` with `a ∪ b` in place.

<div class="ref-item" id="bitmap-Roaring-with_capacity" data-of="bitmap.Roaring"><a class="ref-name" href="#bitmap-Roaring-with_capacity">bitmap.Roaring.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L113" target="_blank" rel="noopener" title="bitmap.Roaring.with_capacity on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.with_capacity(containers: u64) -> Roaring
```

Creates an empty `Roaring` bitmap with capacity pre-reserved for `containers` 16-bit chunks.

</div>

<div class="ref-item" id="bitmap-Roaring-Iter"><a class="ref-name" href="#bitmap-Roaring-Iter">bitmap.Roaring.Iter</a><a class="ref-of" href="#of-bitmap-Roaring-Iter">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L28" target="_blank" rel="noopener" title="bitmap.Roaring.Iter on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub struct Roaring.Iter
```

Pull iterator over the elements of a `Roaring` bitmap in ascending order.

<div class="ref-members" id="of-bitmap-Roaring-Iter">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bitmap-Roaring-Iter-next" data-of="bitmap.Roaring.Iter"><a class="ref-name" href="#bitmap-Roaring-Iter-next">bitmap.Roaring.Iter.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L864" target="_blank" rel="noopener" title="bitmap.Roaring.Iter.next on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub fn Roaring.Iter.next(mut it: Roaring.Iter) -> Option<u32>
```

Yields the next element from `it`, or `None` when exhausted.

</div>

<div class="ref-item" id="bitmap-Roaring-Stats"><a class="ref-name" href="#bitmap-Roaring-Stats">bitmap.Roaring.Stats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood#L15" target="_blank" rel="noopener" title="bitmap.Roaring.Stats on GitHub">pkg/bitmap/roaring.blood ↗</a></div>

```blood sig
pub struct Roaring.Stats { container_count: u64, array_containers: u64, bitset_containers: u64, run_containers: u64, array_values: u64, bitset_values: u64, run_values: u64, total_runs: u64, cardinality: u64 }
```

Summary statistics for a `Roaring` bitmap.

<div class="ref-item" id="bitmap-Roaring64"><a class="ref-name" href="#bitmap-Roaring64">bitmap.Roaring64</a><a class="ref-of" href="#of-bitmap-Roaring64">23 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring64.blood#L13" target="_blank" rel="noopener" title="bitmap.Roaring64 on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub struct Roaring64
```

A compressed 64-bit unsigned integer set (`0..=u64.MAX`) grouping values by their high 32 bits
into canonical non-empty 32-bit `Roaring` bitmaps.

<div class="ref-members" id="of-bitmap-Roaring64">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bitmap-Roaring64-contains" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-contains">bitmap.Roaring64.contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring64.blood#L155" target="_blank" rel="noopener" title="bitmap.Roaring64.contains on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn Roaring64.contains(r: Roaring64, x: u64) -> bool
```

Whether `x` is present in `r`.

<div class="ref-item" id="bitmap-Roaring64-decode_portable" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-decode_portable">bitmap.Roaring64.decode_portable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring64.blood#L447" target="_blank" rel="noopener" title="bitmap.Roaring64.decode_portable on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn Roaring64.decode_portable(bytes: [u8]) -> Roaring64 fails { Error }
```

Strictly decodes a 64-bit Roaring portable bitmap, rejecting trailing bytes.

<div class="ref-item" id="bitmap-Roaring64-decode_portable_prefix" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-decode_portable_prefix">bitmap.Roaring64.decode_portable_prefix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring64.blood#L399" target="_blank" rel="noopener" title="bitmap.Roaring64.decode_portable_prefix on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn Roaring64.decode_portable_prefix(bytes: [u8]) -> (Roaring64, u64) fails { Error }
```

Strictly decodes a 64-bit Roaring portable bitmap from the prefix of `bytes`.

<div class="ref-item" id="bitmap-Roaring64-difference" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-difference">bitmap.Roaring64.difference</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring64.blood#L340" target="_blank" rel="noopener" title="bitmap.Roaring64.difference on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn Roaring64.difference(a: Roaring64, b: Roaring64) -> Roaring64
```

Returns `a \ b`.

<div class="ref-item" id="bitmap-Roaring64-encode_portable" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-encode_portable">bitmap.Roaring64.encode_portable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring64.blood#L392" target="_blank" rel="noopener" title="bitmap.Roaring64.encode_portable on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn Roaring64.encode_portable(r: Roaring64) -> Vec<u8>
```

Encodes `r` into a newly allocated 64-bit Roaring portable byte vector.

<div class="ref-item" id="bitmap-Roaring64-encode_portable_into" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-encode_portable_into">bitmap.Roaring64.encode_portable_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring64.blood#L374" target="_blank" rel="noopener" title="bitmap.Roaring64.encode_portable_into on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn Roaring64.encode_portable_into(r: Roaring64, mut out: Vec<u8>)
```

Encodes `r` into the official 64-bit Roaring Format Specification portable wire format.

<div class="ref-item" id="bitmap-Roaring64-for_each" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-for_each">bitmap.Roaring64.for_each</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring64.blood#L350" target="_blank" rel="noopener" title="bitmap.Roaring64.for_each on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn Roaring64.for_each(r: Roaring64, f: |u64| -> () fails E) fails E
```

Calls `f` on every element in `r` in ascending order.

<div class="ref-item" id="bitmap-Roaring64-from_sorted" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-from_sorted">bitmap.Roaring64.from_sorted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring64.blood#L45" target="_blank" rel="noopener" title="bitmap.Roaring64.from_sorted on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn Roaring64.from_sorted(xs: [u64]) -> Roaring64
```

Builds a `Roaring64` bitmap from a non-decreasing slice of `u64` values (duplicates allowed),
streaming directly by 16-bit container chunks without allocating an intermediate `Vec<u32>` copy.
Traps if `xs` is not sorted in non-decreasing order.

<div class="ref-item" id="bitmap-Roaring64-insert" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-insert">bitmap.Roaring64.insert</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring64.blood#L164" target="_blank" rel="noopener" title="bitmap.Roaring64.insert on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn Roaring64.insert(mut r: Roaring64, x: u64) -> bool
```

Inserts `x` into `r`, returning `true` iff `x` was newly inserted.

<div class="ref-item" id="bitmap-Roaring64-intersection" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-intersection">bitmap.Roaring64.intersection</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring64.blood#L335" target="_blank" rel="noopener" title="bitmap.Roaring64.intersection on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn Roaring64.intersection(a: Roaring64, b: Roaring64) -> Roaring64
```

Returns `a ∩ b`.

<div class="ref-item" id="bitmap-Roaring64-is_empty" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-is_empty">bitmap.Roaring64.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring64.blood#L139" target="_blank" rel="noopener" title="bitmap.Roaring64.is_empty on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn Roaring64.is_empty(r: Roaring64) -> bool
```

Whether `r` contains zero elements (`O(1)`).

<div class="ref-item" id="bitmap-Roaring64-len" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-len">bitmap.Roaring64.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring64.blood#L144" target="_blank" rel="noopener" title="bitmap.Roaring64.len on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn Roaring64.len(r: Roaring64) -> u64
```

Exact total number of elements in `r`.

<div class="ref-item" id="bitmap-Roaring64-max" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-max">bitmap.Roaring64.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring64.blood#L226" target="_blank" rel="noopener" title="bitmap.Roaring64.max on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn Roaring64.max(r: Roaring64) -> Option<u64>
```

Largest element in `r`, or `None` when empty.

<div class="ref-item" id="bitmap-Roaring64-min" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-min">bitmap.Roaring64.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring64.blood#L215" target="_blank" rel="noopener" title="bitmap.Roaring64.min on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn Roaring64.min(r: Roaring64) -> Option<u64>
```

Smallest element in `r`, or `None` when empty.

<div class="ref-item" id="bitmap-Roaring64-new" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-new">bitmap.Roaring64.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring64.blood#L38" target="_blank" rel="noopener" title="bitmap.Roaring64.new on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn Roaring64.new() -> Roaring64
```

Creates an empty 64-bit Roaring bitmap without allocating.

<div class="ref-item" id="bitmap-Roaring64-portable_size" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-portable_size">bitmap.Roaring64.portable_size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring64.blood#L365" target="_blank" rel="noopener" title="bitmap.Roaring64.portable_size on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn Roaring64.portable_size(r: Roaring64) -> u64
```

Exact serialized byte length in the official 64-bit Roaring portable format.

<div class="ref-item" id="bitmap-Roaring64-rank" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-rank">bitmap.Roaring64.rank</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring64.blood#L240" target="_blank" rel="noopener" title="bitmap.Roaring64.rank on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn Roaring64.rank(r: Roaring64, x: u64) -> u64
```

Number of elements `<= x` in `r`.

<div class="ref-item" id="bitmap-Roaring64-remove" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-remove">bitmap.Roaring64.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring64.blood#L184" target="_blank" rel="noopener" title="bitmap.Roaring64.remove on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn Roaring64.remove(mut r: Roaring64, x: u64) -> bool
```

Removes `x` from `r`, returning `true` iff `x` was present.

<div class="ref-item" id="bitmap-Roaring64-run_optimize" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-run_optimize">bitmap.Roaring64.run_optimize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring64.blood#L204" target="_blank" rel="noopener" title="bitmap.Roaring64.run_optimize on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn Roaring64.run_optimize(mut r: Roaring64) -> bool
```

Optimizes all underlying 32-bit buckets for run compression.

<div class="ref-item" id="bitmap-Roaring64-select" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-select">bitmap.Roaring64.select</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring64.blood#L257" target="_blank" rel="noopener" title="bitmap.Roaring64.select on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn Roaring64.select(r: Roaring64, k: u64) -> Option<u64>
```

0-based `k`-th smallest element in `r`, or `None` when `k >= r.len()`.

<div class="ref-item" id="bitmap-Roaring64-symmetric_difference" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-symmetric_difference">bitmap.Roaring64.symmetric_difference</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring64.blood#L345" target="_blank" rel="noopener" title="bitmap.Roaring64.symmetric_difference on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn Roaring64.symmetric_difference(a: Roaring64, b: Roaring64) -> Roaring64
```

Returns `a △ b`.

<div class="ref-item" id="bitmap-Roaring64-to_vec" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-to_vec">bitmap.Roaring64.to_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring64.blood#L358" target="_blank" rel="noopener" title="bitmap.Roaring64.to_vec on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn Roaring64.to_vec(r: Roaring64) -> Vec<u64>
```

Collects all elements of `r` in ascending order into a `Vec<u64>`.

<div class="ref-item" id="bitmap-Roaring64-union" data-of="bitmap.Roaring64"><a class="ref-name" href="#bitmap-Roaring64-union">bitmap.Roaring64.union</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring64.blood#L330" target="_blank" rel="noopener" title="bitmap.Roaring64.union on GitHub">pkg/bitmap/roaring64.blood ↗</a></div>

```blood sig
pub fn Roaring64.union(a: Roaring64, b: Roaring64) -> Roaring64
```

Returns `a ∪ b`.

</div>


## Enums

<div class="ref-item" id="bitmap-Error"><a class="ref-name" href="#bitmap-Error">bitmap.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/error.blood#L33" target="_blank" rel="noopener" title="bitmap.Error on GitHub">pkg/bitmap/error.blood ↗</a></div>

```blood sig
pub enum Error { UnexpectedEof { at: u64 }, InvalidCookie { cookie: u32 }, UnsupportedVersion { version: u32 }, TooManyContainers { count: u64 }, UnsortedKeys { index: u64 }, InvalidOffset { index: u64, offset: u64 }, InvalidContainerData { index: u64 }, CardinalityMismatch { index: u64, expected: u32, actual: u32 }, TrailingBytes { consumed: u64, total: u64 }, IndexOutOfRange { index: u64 }, InvalidRange { start: u64, end: u64 } }
```

Errors returned by bitmap codecs and validated operations.

- `UnexpectedEof { at: u64 }`: Input ended before the declared header or payload completed.
- `InvalidCookie { cookie: u32 }`: Unrecognized magic number or Roaring portable format cookie.
- `UnsupportedVersion { version: u32 }`: Unsupported format version in a `Dense` encoded stream.
- `TooManyContainers { count: u64 }`: Declared container, word, or bucket count exceeds the valid upper bound.
- `UnsortedKeys { index: u64 }`: Container or bucket keys are not strictly ascending.
- `InvalidOffset { index: u64, offset: u64 }`: Container offset in the portable offset header does not match payload layout.
- `InvalidContainerData { index: u64 }`: Container payload violates canonical invariants (unsorted array, invalid/adjacent runs, empty bucket).
- `CardinalityMismatch { index: u64, expected: u32, actual: u32 }`: Container payload cardinality does not match the header's declared cardinality.
- `TrailingBytes { consumed: u64, total: u64 }`: Unconsumed trailing bytes remained after decoding a complete bitmap.
- `IndexOutOfRange { index: u64 }`: Bit index exceeds `Dense.MAX_BITS` or `u32.MAX`.
- `InvalidRange { start: u64, end: u64 }`: Range bounds are invalid (`start > end` or out of representable domain).


## Constants

<div class="ref-item" id="bitmap-ARRAY_MAX_LEN"><a class="ref-name" href="#bitmap-ARRAY_MAX_LEN">bitmap.ARRAY_MAX_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/error.blood#L5" target="_blank" rel="noopener" title="bitmap.ARRAY_MAX_LEN on GitHub">pkg/bitmap/error.blood ↗</a></div>

```blood sig
pub const ARRAY_MAX_LEN: u64
```

Maximum number of elements stored in a Roaring array container before promoting to a bitset.

<div class="ref-item" id="bitmap-BITSET_BYTES"><a class="ref-name" href="#bitmap-BITSET_BYTES">bitmap.BITSET_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/error.blood#L11" target="_blank" rel="noopener" title="bitmap.BITSET_BYTES on GitHub">pkg/bitmap/error.blood ↗</a></div>

```blood sig
pub const BITSET_BYTES: u64
```

Number of bytes in a Roaring bitset container (`1024 * 8`).

<div class="ref-item" id="bitmap-BITSET_WORDS"><a class="ref-name" href="#bitmap-BITSET_WORDS">bitmap.BITSET_WORDS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/error.blood#L8" target="_blank" rel="noopener" title="bitmap.BITSET_WORDS on GitHub">pkg/bitmap/error.blood ↗</a></div>

```blood sig
pub const BITSET_WORDS: u64
```

Number of `u64` words in a Roaring bitset container (`65536 / 64`).

<div class="ref-item" id="bitmap-DENSE_MAGIC"><a class="ref-name" href="#bitmap-DENSE_MAGIC">bitmap.DENSE_MAGIC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/error.blood#L26" target="_blank" rel="noopener" title="bitmap.DENSE_MAGIC on GitHub">pkg/bitmap/error.blood ↗</a></div>

```blood sig
pub const DENSE_MAGIC: u32
```

Magic bytes for `Dense.encode` / `Dense.decode` (`"BDNS"` little-endian = `0x534E4442`).

<div class="ref-item" id="bitmap-DENSE_VERSION"><a class="ref-name" href="#bitmap-DENSE_VERSION">bitmap.DENSE_VERSION</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/error.blood#L29" target="_blank" rel="noopener" title="bitmap.DENSE_VERSION on GitHub">pkg/bitmap/error.blood ↗</a></div>

```blood sig
pub const DENSE_VERSION: u32
```

Current wire format version for `Dense.encode` / `Dense.decode`.

<div class="ref-item" id="bitmap-Dense-MAX_BITS"><a class="ref-name" href="#bitmap-Dense-MAX_BITS">bitmap.Dense.MAX_BITS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L9" target="_blank" rel="noopener" title="bitmap.Dense.MAX_BITS on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub const Dense.MAX_BITS: u64
```

Exclusive upper bound on valid bit indices (`1_073_741_824` bits, `0..Dense.MAX_BITS`).

<div class="ref-item" id="bitmap-Dense-MAX_WORDS"><a class="ref-name" href="#bitmap-Dense-MAX_WORDS">bitmap.Dense.MAX_WORDS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood#L6" target="_blank" rel="noopener" title="bitmap.Dense.MAX_WORDS on GitHub">pkg/bitmap/dense.blood ↗</a></div>

```blood sig
pub const Dense.MAX_WORDS: u64
```

Maximum number of `u64` words a `Dense` bitmap may hold (`16_777_216` words = `128 MiB`).

<div class="ref-item" id="bitmap-MAX_CONTAINERS"><a class="ref-name" href="#bitmap-MAX_CONTAINERS">bitmap.MAX_CONTAINERS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/error.blood#L14" target="_blank" rel="noopener" title="bitmap.MAX_CONTAINERS on GitHub">pkg/bitmap/error.blood ↗</a></div>

```blood sig
pub const MAX_CONTAINERS: u64
```

Maximum number of containers in a 32-bit Roaring bitmap (`2^16`).

<div class="ref-item" id="bitmap-NO_OFFSET_THRESHOLD"><a class="ref-name" href="#bitmap-NO_OFFSET_THRESHOLD">bitmap.NO_OFFSET_THRESHOLD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/error.blood#L23" target="_blank" rel="noopener" title="bitmap.NO_OFFSET_THRESHOLD on GitHub">pkg/bitmap/error.blood ↗</a></div>

```blood sig
pub const NO_OFFSET_THRESHOLD: u64
```

Container count threshold at which the portable run-format header includes the offset table.

<div class="ref-item" id="bitmap-SERIAL_COOKIE"><a class="ref-name" href="#bitmap-SERIAL_COOKIE">bitmap.SERIAL_COOKIE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/error.blood#L20" target="_blank" rel="noopener" title="bitmap.SERIAL_COOKIE on GitHub">pkg/bitmap/error.blood ↗</a></div>

```blood sig
pub const SERIAL_COOKIE: u32
```

Portable Roaring format cookie (low 16 bits) when run containers may be present.

<div class="ref-item" id="bitmap-SERIAL_COOKIE_NO_RUN"><a class="ref-name" href="#bitmap-SERIAL_COOKIE_NO_RUN">bitmap.SERIAL_COOKIE_NO_RUN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/error.blood#L17" target="_blank" rel="noopener" title="bitmap.SERIAL_COOKIE_NO_RUN on GitHub">pkg/bitmap/error.blood ↗</a></div>

```blood sig
pub const SERIAL_COOKIE_NO_RUN: u32
```

Portable Roaring format cookie when no run containers are present.


## Trait implementations

<p class="ref-impls"><code id="bitmap-Default_for_Container">std.Default for bitmap.Container</code> <code id="bitmap-Default_for_Dense">std.Default for bitmap.Dense</code> <code id="bitmap-Default_for_Roaring">std.Default for bitmap.Roaring</code> <code id="bitmap-Default_for_Roaring64">std.Default for bitmap.Roaring64</code> <code id="bitmap-Eq_for_Dense">std.Eq for bitmap.Dense</code> <code id="bitmap-Eq_for_Error">std.Eq for bitmap.Error</code> <code id="bitmap-Eq_for_Roaring">std.Eq for bitmap.Roaring</code> <code id="bitmap-Eq_for_Roaring64">std.Eq for bitmap.Roaring64</code> <code id="bitmap-Hash_for_Dense">std.Hash for bitmap.Dense</code> <code id="bitmap-Hash_for_Roaring">std.Hash for bitmap.Roaring</code> <code id="bitmap-Hash_for_Roaring64">std.Hash for bitmap.Roaring64</code> <code id="bitmap-Roaring-Eq_for_Stats">std.Eq for bitmap.Roaring.Stats</code> <code id="bitmap-Roaring-Show_for_Stats">std.Show for bitmap.Roaring.Stats</code> <code id="bitmap-Show_for_Dense">std.Show for bitmap.Dense</code> <code id="bitmap-Show_for_Error">std.Show for bitmap.Error</code> <code id="bitmap-Show_for_Roaring">std.Show for bitmap.Roaring</code> <code id="bitmap-Show_for_Roaring64">std.Show for bitmap.Roaring64</code></p>


## Files

| File | Items |
|---|---|
| [pkg/bitmap/container.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/container.blood) | 0 |
| [pkg/bitmap/dense.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/dense.blood) | 53 |
| [pkg/bitmap/error.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/error.blood) | 10 |
| [pkg/bitmap/portable.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/portable.blood) | 5 |
| [pkg/bitmap/roaring.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring.blood) | 52 |
| [pkg/bitmap/roaring64.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/bitmap/roaring64.blood) | 24 |

---
title: sketch
description: Early. Bloom and cuckoo filters, HyperLogLog, Count-Min and KLL. 132 public items.
---

```sh
blood pkg add sketch
```

This page has the README from [pkg/sketch](https://github.com/anomalyco/blood/tree/v0.0.26/pkg/sketch) at v0.0.26, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Probabilistic data structures and streaming sketches in pure Blood. `caps: []`, zero FFI, zero `unsafe`.

```blood show
let bf = sketch.Bloom.with_fpr(100_000u64, 0.01, 42u64)?
bf.insert_bytes("key")
let hit = bf.contains_bytes("key")
```

All five structures are deterministic with an explicit `seed: u64`, serializable, and use `sketch.Error`:

```blood show
pub enum Error {
    InvalidParameter, IncompatibleSketch, FilterFull,
    EmptySketch, InvalidQuantile, InvalidSplitPoints, MalformedEncoding { at: u64 },
    CountOverflow,
}
pub fn hash64_u64(key: u64, seed: u64) -> u64
pub fn hash128_u64(key: u64, seed: u64) -> (u64, u64)
pub fn hash64_bytes(data: [u8], seed: u64) -> u64
pub fn hash128_bytes(data: [u8], seed: u64) -> (u64, u64)
```

## Structures

- **`Bloom`** — approximate set membership. 512-bit cache-line blocked Bloom filter with a branchless 8-lane fast path, general `k`-probe path, and exact Poisson-averaged FPR sizing. `Bloom.with_fpr(n, fpr, seed)` targets an expected FPR of at most `fpr` up to `n` items (empirical FPR may vary slightly around the target). Supports `insert_u64`, `insert_bytes`, `contains_*`, `merge`, `intersect`, and `estimate_count`. Zero false negatives.
- **`Cuckoo`** — membership with deletion. 4-slot buckets, fused dual-bucket branchless SWAR lookup (`Bits8`/`Bits16` in zero-bounds-check `buf<u64>`, `Bits12` packed), `hash64_u64` hashing for `u64` keys, deterministic eviction, and transactional rollback on `Error.FilterFull`. Construct with `Cuckoo.with_fpr(n, fpr, seed)` or `Cuckoo.with_fingerprint(n, bits, seed)`. Supports `insert_*`, `contains_*`, and `remove_*`. Zero false negatives for remaining inserted elements, including after deletions of other elements and failed inserts. FPR upper bounds at up to ~95.5% load: `Bits8` ~3.1%, `Bits12` ~0.20%, `Bits16` ~0.012%.
- **`HyperLogLog`** — cardinality estimation. One-byte dense registers (`p in 4..=18`). Unmerged `estimate()` uses O(1) HIP (~`0.836/sqrt(m)` RSE); after `merge`, it uses Ertl's unbiased tau/sigma estimator (~`1.039/sqrt(m)` RSE across `0..10^15`). `estimate_ertl()` always returns the strictly order-independent register-only estimate. `to_bytes()` selects the smallest lossless encoding: sparse pairs, 4-bit base+delta+exceptions, or raw fallback. Construct with `HyperLogLog.new(p, seed)` or `HyperLogLog.with_error(eps, seed)`.
- **`CountMin`** — point-frequency and inner-product estimation. Single 128-bit hash, iterative double hashing with division-free Lemire range reduction, and saturating `u64` counters. `estimate(x) >= true_count(x)` always within the representable `u64` range (counters saturate on overflow). Standard `add_*` satisfies `estimate(x) - true_count(x) <= eps * N` with probability `>= 1 - delta` (before saturation), and supports linear `merge` and saturating `inner_product`. `add_conservative_*` raises only counters below `min_row + count`, sharply reducing overestimation on skewed streams while preserving non-underestimation. Construct with `CountMin.with_error(eps, delta, seed)` or `CountMin.with_dimensions(w, d, seed)`.
- **`Kll`** — streaming quantile, rank, CDF, and PMF estimation. Contiguous downward-growing level 0, precomputed exact integer `(2/3)^d` capacities (`min_m = 8`), 8-element sorting network, tiered zero-alloc compaction merge, zero-scratch in-place `KllView`, zero-alloc direct `Kll.rank`, branchless binary search, and compact wire codec. Ignores `NaN` on `add`, tracks exact `min`/`max`, is exact while `n <= k`, preserves exact weight conservation across compactions and merges (including cross-`k` merges), and achieves ~`1.65 / k` normalized rank error at 99% confidence (~0.825% at `k = 200`). `Kll.rank` matches `KllView.rank` bit-for-bit. Construct with `Kll.new(k, seed)` or `Kll.with_error(eps, seed)`.

Same inputs + same seed produce bit-identical state, estimates, and `to_bytes()` output across debug and release builds.

## API

```blood show
// Bloom
let bf = sketch.Bloom.with_fpr(100_000u64, 0.01, 42u64)?
bf.insert_u64(123u64)
bf.insert_bytes("key")
let hit = bf.contains_bytes("key")
bf.merge(other)?

// Cuckoo
let cf = sketch.Cuckoo.with_fpr(100_000u64, 0.001, 42u64)?
// or: Cuckoo.with_fingerprint(n, .Bits12, seed)
cf.insert_u64(123u64)?
let present = cf.contains_u64(123u64)
let removed = cf.remove_u64(123u64)

// HyperLogLog
let hll = sketch.HyperLogLog.new(12u8, 42u64)?
// or: HyperLogLog.with_error(0.02, 42u64)
hll.add_u64(123u64)
hll.add_bytes("user-42")
let distinct = hll.estimate()
hll.merge(other)?

// CountMin
let cm = sketch.CountMin.with_error(0.001, 0.01, 42u64)?
// or: CountMin.with_dimensions(w, d, seed)
cm.add_u64(7u64, 1u64)                 // linear, mergeable
cm.add_conservative_u64(7u64, 1u64)    // lower overestimation
let freq = cm.estimate_u64(7u64)

// KLL
let kll = sketch.Kll.new(200u16, 42u64)?
// or: Kll.with_error(0.01, 42u64)
kll.add(12.5)?
kll.add_slice([13.5, 14.5])?
kll.merge(other)?
let rank = kll.rank(12.5, .Inclusive)?
let view = kll.sorted_view()
let p99 = view.quantile(0.99)?
```

All five types implement `clear()`, `memory_bytes()`, `to_bytes() -> Vec<u8>`, and `from_bytes([u8]) -> Self fails { Error }`.

## Limitations

- **Non-cryptographic hashing:** `hash64_*` and `hash128_*` (including `Cuckoo`'s `*_u64` methods, which use `hash64_u64`) optimize streaming speed and uniformity, not adversarial collision resistance. Callers facing untrusted input should pre-hash keys with `std.hash.blake3` and use the `*_hash` entry points.
- **`Bloom` memory overhead:** 512-bit cache-line blocking trades ~5.4% extra memory at 1% FPR (up to ~14% at 0.01% FPR) for single-cache-line lookups; at ultra-low FPRs where wire size matters more than lookup latency, a classic scattered Bloom filter or 16-bit Cuckoo filter is more compact.
- **`Cuckoo` deletion:** Deleting an element that was never inserted can erase a colliding fingerprint belonging to another element (standard Cuckoo behavior). Runtime `FingerprintBits` dispatch and `Bits12` byte-slice bounds checks affect the miss path.
- **`HyperLogLog` in-RAM footprint:** `to_bytes()` is compact (~341 B at `n=100`, ~2,099 B dense at `p=12`), but live sketches always hold the dense `2^p`-byte register array (`4,096 B` at `p=12`) rather than promoting from a sparse list or packing 4-bit nibbles in RAM. Unmerged HIP estimation depends slightly on insertion order; use `estimate_ertl()` for strict order-independence.
- **`CountMin` conservative updates:** `add_conservative_*` is non-linear; merging two conservatively updated sketches still never underestimates, but loses exact linearity relative to a single stream.
- **`Kll` scope:** Specializes on `f64`. Persists `seed` + `rng_state`, so an empty sketch serializes to 24 bytes to preserve deterministic compaction across round-trips. `add`, `add_slice`, and `merge` fail `Error.CountOverflow` without modifying the sketch when the 64-bit observation count would exceed `u64.MAX` (`add` still ignores `NaN`).

## Verification

```sh
blood check pkg/sketch/
blood test pkg/sketch/
blood lint pkg/sketch/
```

## API

Generated with `blood map` and `blood show` from blood 0.0.26. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="sketch-Bloom"><a class="ref-name" href="#sketch-Bloom">sketch.Bloom</a><a class="ref-of" href="#of-sketch-Bloom">21 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/bloom.blood#L42" target="_blank" rel="noopener" title="sketch.Bloom on GitHub">pkg/sketch/bloom.blood ↗</a></div>

```blood sig
pub struct sketch.Bloom
```

512-bit cache-line blocked Bloom filter.

Guarantees **zero false negatives**: every inserted element always reports `true` from
`contains_*`. False positives occur at approximately the configured rate `fpr` up to
`expected_items`.

<div class="ref-members" id="of-sketch-Bloom">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sketch-Bloom-bit_count" data-of="sketch.Bloom"><a class="ref-name" href="#sketch-Bloom-bit_count">sketch.Bloom.bit_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/bloom.blood#L224" target="_blank" rel="noopener" title="sketch.Bloom.bit_count on GitHub">pkg/sketch/bloom.blood ↗</a></div>

```blood sig
pub fn sketch.Bloom.bit_count(b: Bloom) -> u64
```

Total bit capacity (`block_count * 512`).

<div class="ref-item" id="sketch-Bloom-block_count" data-of="sketch.Bloom"><a class="ref-name" href="#sketch-Bloom-block_count">sketch.Bloom.block_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/bloom.blood#L220" target="_blank" rel="noopener" title="sketch.Bloom.block_count on GitHub">pkg/sketch/bloom.blood ↗</a></div>

```blood sig
pub fn sketch.Bloom.block_count(b: Bloom) -> u64
```

Number of 512-bit cache-line blocks.

<div class="ref-item" id="sketch-Bloom-clear" data-of="sketch.Bloom"><a class="ref-name" href="#sketch-Bloom-clear">sketch.Bloom.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/bloom.blood#L258" target="_blank" rel="noopener" title="sketch.Bloom.clear on GitHub">pkg/sketch/bloom.blood ↗</a></div>

```blood sig
pub fn sketch.Bloom.clear(mut b: Bloom)
```

Resets all bits to zero without reallocating.

<div class="ref-item" id="sketch-Bloom-contains_bytes" data-of="sketch.Bloom"><a class="ref-name" href="#sketch-Bloom-contains_bytes">sketch.Bloom.contains_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/bloom.blood#L399" target="_blank" rel="noopener" title="sketch.Bloom.contains_bytes on GitHub">pkg/sketch/bloom.blood ↗</a></div>

```blood sig
pub fn sketch.Bloom.contains_bytes(b: Bloom, data: [u8]) -> bool
```

Tests whether a byte slice may be in the filter.

<div class="ref-item" id="sketch-Bloom-contains_hash" data-of="sketch.Bloom"><a class="ref-name" href="#sketch-Bloom-contains_hash">sketch.Bloom.contains_hash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/bloom.blood#L369" target="_blank" rel="noopener" title="sketch.Bloom.contains_hash on GitHub">pkg/sketch/bloom.blood ↗</a></div>

```blood sig
pub fn sketch.Bloom.contains_hash(b: Bloom, h: u64) -> bool
```

Tests whether a precomputed 64-bit hash `h` may be in the filter.

<div class="ref-item" id="sketch-Bloom-contains_u64" data-of="sketch.Bloom"><a class="ref-name" href="#sketch-Bloom-contains_u64">sketch.Bloom.contains_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/bloom.blood#L387" target="_blank" rel="noopener" title="sketch.Bloom.contains_u64 on GitHub">pkg/sketch/bloom.blood ↗</a></div>

```blood sig
pub fn sketch.Bloom.contains_u64(b: Bloom, key: u64) -> bool
```

Tests whether a `u64` key may be in the filter.

<div class="ref-item" id="sketch-Bloom-estimate_count" data-of="sketch.Bloom"><a class="ref-name" href="#sketch-Bloom-estimate_count">sketch.Bloom.estimate_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/bloom.blood#L267" target="_blank" rel="noopener" title="sketch.Bloom.estimate_count on GitHub">pkg/sketch/bloom.blood ↗</a></div>

```blood sig
pub fn sketch.Bloom.estimate_count(b: Bloom) -> f64
```

Estimates the number of distinct elements inserted from the filter's fill ratio
(`-(m / k) * ln(1 - X / m)`).

<div class="ref-item" id="sketch-Bloom-from_bytes" data-of="sketch.Bloom"><a class="ref-name" href="#sketch-Bloom-from_bytes">sketch.Bloom.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/bloom.blood#L450" target="_blank" rel="noopener" title="sketch.Bloom.from_bytes on GitHub">pkg/sketch/bloom.blood ↗</a></div>

```blood sig
pub fn sketch.Bloom.from_bytes(bytes: [u8]) -> Bloom fails { Error }
```

Deserializes a Bloom filter from bytes produced by `Bloom.to_bytes`.

<div class="ref-item" id="sketch-Bloom-insert_bytes" data-of="sketch.Bloom"><a class="ref-name" href="#sketch-Bloom-insert_bytes">sketch.Bloom.insert_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/bloom.blood#L393" target="_blank" rel="noopener" title="sketch.Bloom.insert_bytes on GitHub">pkg/sketch/bloom.blood ↗</a></div>

```blood sig
pub fn sketch.Bloom.insert_bytes(mut b: Bloom, data: [u8])
```

Inserts a byte slice into the filter.

<div class="ref-item" id="sketch-Bloom-insert_hash" data-of="sketch.Bloom"><a class="ref-name" href="#sketch-Bloom-insert_hash">sketch.Bloom.insert_hash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/bloom.blood#L356" target="_blank" rel="noopener" title="sketch.Bloom.insert_hash on GitHub">pkg/sketch/bloom.blood ↗</a></div>

```blood sig
pub fn sketch.Bloom.insert_hash(mut b: Bloom, h: u64)
```

Inserts a precomputed 64-bit hash `h` into the filter.

<div class="ref-item" id="sketch-Bloom-insert_u64" data-of="sketch.Bloom"><a class="ref-name" href="#sketch-Bloom-insert_u64">sketch.Bloom.insert_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/bloom.blood#L381" target="_blank" rel="noopener" title="sketch.Bloom.insert_u64 on GitHub">pkg/sketch/bloom.blood ↗</a></div>

```blood sig
pub fn sketch.Bloom.insert_u64(mut b: Bloom, key: u64)
```

Inserts a `u64` key into the filter.

<div class="ref-item" id="sketch-Bloom-intersect" data-of="sketch.Bloom"><a class="ref-name" href="#sketch-Bloom-intersect">sketch.Bloom.intersect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/bloom.blood#L417" target="_blank" rel="noopener" title="sketch.Bloom.intersect on GitHub">pkg/sketch/bloom.blood ↗</a></div>

```blood sig
pub fn sketch.Bloom.intersect(mut b: Bloom, other: Bloom) fails { Error }
```

In-place set intersection (`b &= other`). Both filters must share `block_count`, `num_hashes`, and `seed`.

<div class="ref-item" id="sketch-Bloom-is_empty" data-of="sketch.Bloom"><a class="ref-name" href="#sketch-Bloom-is_empty">sketch.Bloom.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/bloom.blood#L249" target="_blank" rel="noopener" title="sketch.Bloom.is_empty on GitHub">pkg/sketch/bloom.blood ↗</a></div>

```blood sig
pub fn sketch.Bloom.is_empty(b: Bloom) -> bool
```

Returns `true` when no bits are set.

<div class="ref-item" id="sketch-Bloom-memory_bytes" data-of="sketch.Bloom"><a class="ref-name" href="#sketch-Bloom-memory_bytes">sketch.Bloom.memory_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/bloom.blood#L236" target="_blank" rel="noopener" title="sketch.Bloom.memory_bytes on GitHub">pkg/sketch/bloom.blood ↗</a></div>

```blood sig
pub fn sketch.Bloom.memory_bytes(b: Bloom) -> u64
```

Heap memory occupied by the filter bit array in bytes (`block_count * 64`).

<div class="ref-item" id="sketch-Bloom-merge" data-of="sketch.Bloom"><a class="ref-name" href="#sketch-Bloom-merge">sketch.Bloom.merge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/bloom.blood#L404" target="_blank" rel="noopener" title="sketch.Bloom.merge on GitHub">pkg/sketch/bloom.blood ↗</a></div>

```blood sig
pub fn sketch.Bloom.merge(mut b: Bloom, other: Bloom) fails { Error }
```

In-place set union (`b |= other`). Both filters must share `block_count`, `num_hashes`, and `seed`.

<div class="ref-item" id="sketch-Bloom-num_hashes" data-of="sketch.Bloom"><a class="ref-name" href="#sketch-Bloom-num_hashes">sketch.Bloom.num_hashes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/bloom.blood#L228" target="_blank" rel="noopener" title="sketch.Bloom.num_hashes on GitHub">pkg/sketch/bloom.blood ↗</a></div>

```blood sig
pub fn sketch.Bloom.num_hashes(b: Bloom) -> u32
```

Number of bit probes per element.

<div class="ref-item" id="sketch-Bloom-popcount" data-of="sketch.Bloom"><a class="ref-name" href="#sketch-Bloom-popcount">sketch.Bloom.popcount</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/bloom.blood#L239" target="_blank" rel="noopener" title="sketch.Bloom.popcount on GitHub">pkg/sketch/bloom.blood ↗</a></div>

```blood sig
pub fn sketch.Bloom.popcount(b: Bloom) -> u64
```

Total number of set bits across the filter.

<div class="ref-item" id="sketch-Bloom-seed" data-of="sketch.Bloom"><a class="ref-name" href="#sketch-Bloom-seed">sketch.Bloom.seed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/bloom.blood#L232" target="_blank" rel="noopener" title="sketch.Bloom.seed on GitHub">pkg/sketch/bloom.blood ↗</a></div>

```blood sig
pub fn sketch.Bloom.seed(b: Bloom) -> u64
```

Hash seed.

<div class="ref-item" id="sketch-Bloom-to_bytes" data-of="sketch.Bloom"><a class="ref-name" href="#sketch-Bloom-to_bytes">sketch.Bloom.to_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/bloom.blood#L430" target="_blank" rel="noopener" title="sketch.Bloom.to_bytes on GitHub">pkg/sketch/bloom.blood ↗</a></div>

```blood sig
pub fn sketch.Bloom.to_bytes(b: Bloom) -> Vec<u8>
```

Serializes the Bloom filter into its canonical little-endian binary format.

<div class="ref-item" id="sketch-Bloom-with_blocks" data-of="sketch.Bloom"><a class="ref-name" href="#sketch-Bloom-with_blocks">sketch.Bloom.with_blocks</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/bloom.blood#L209" target="_blank" rel="noopener" title="sketch.Bloom.with_blocks on GitHub">pkg/sketch/bloom.blood ↗</a></div>

```blood sig
pub fn sketch.Bloom.with_blocks(num_blocks: u64, num_hashes: u32, seed: u64) -> Bloom fails { Error }
```

Creates a blocked Bloom filter with an explicit count of 512-bit blocks (`>= 1`) and
`num_hashes` in `1..=24`.

<div class="ref-item" id="sketch-Bloom-with_fpr" data-of="sketch.Bloom"><a class="ref-name" href="#sketch-Bloom-with_fpr">sketch.Bloom.with_fpr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/bloom.blood#L141" target="_blank" rel="noopener" title="sketch.Bloom.with_fpr on GitHub">pkg/sketch/bloom.blood ↗</a></div>

```blood sig
pub fn sketch.Bloom.with_fpr(expected_items: u64, target_fpr: f64, seed: u64) -> Bloom fails { Error }
```

Creates a blocked Bloom filter sized for `expected_items` at false-positive rate `target_fpr`
(`0.0 < target_fpr < 1.0`) using deterministic hash `seed`.

Automatically picks the branchless 8-lane split-block mode (`num_hashes == 8`) whenever it is
within 4% of the minimum-memory `k` (covering `0.0008 <= target_fpr <= 0.03`), and otherwise
chooses the minimum-memory `k` in `1..=24` within a single 512-bit cache-line block.

</div>

<div class="ref-item" id="sketch-CountMin"><a class="ref-name" href="#sketch-CountMin">sketch.CountMin</a><a class="ref-of" href="#of-sketch-CountMin">23 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/count_min.blood#L24" target="_blank" rel="noopener" title="sketch.CountMin on GitHub">pkg/sketch/count_min.blood ↗</a></div>

```blood sig
pub struct sketch.CountMin
```

Count-Min Sketch with `depth × width` saturating `u64` counters.

<div class="ref-members" id="of-sketch-CountMin">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sketch-CountMin-add_bytes" data-of="sketch.CountMin"><a class="ref-name" href="#sketch-CountMin-add_bytes">sketch.CountMin.add_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/count_min.blood#L196" target="_blank" rel="noopener" title="sketch.CountMin.add_bytes on GitHub">pkg/sketch/count_min.blood ↗</a></div>

```blood sig
pub fn sketch.CountMin.add_bytes(mut cm: CountMin, data: [u8], count: u64)
```

<div class="ref-item" id="sketch-CountMin-add_conservative_bytes" data-of="sketch.CountMin"><a class="ref-name" href="#sketch-CountMin-add_conservative_bytes">sketch.CountMin.add_conservative_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/count_min.blood#L202" target="_blank" rel="noopener" title="sketch.CountMin.add_conservative_bytes on GitHub">pkg/sketch/count_min.blood ↗</a></div>

```blood sig
pub fn sketch.CountMin.add_conservative_bytes(mut cm: CountMin, data: [u8], count: u64)
```

<div class="ref-item" id="sketch-CountMin-add_conservative_hash" data-of="sketch.CountMin"><a class="ref-name" href="#sketch-CountMin-add_conservative_hash">sketch.CountMin.add_conservative_hash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/count_min.blood#L166" target="_blank" rel="noopener" title="sketch.CountMin.add_conservative_hash on GitHub">pkg/sketch/count_min.blood ↗</a></div>

```blood sig
pub fn sketch.CountMin.add_conservative_hash(mut cm: CountMin, h1: u64, h2: u64, count: u64)
```

Conservative update (Estan & Varghese) using a precomputed 128-bit hash `(h1, h2)`.

Raises each row's counter only up to `min_r(table[r, col_r]) + count`, significantly lowering
overestimation on skewed streams while keeping `estimate(x) >= true_count(x)`.

<div class="ref-item" id="sketch-CountMin-add_conservative_u64" data-of="sketch.CountMin"><a class="ref-name" href="#sketch-CountMin-add_conservative_u64">sketch.CountMin.add_conservative_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/count_min.blood#L184" target="_blank" rel="noopener" title="sketch.CountMin.add_conservative_u64 on GitHub">pkg/sketch/count_min.blood ↗</a></div>

```blood sig
pub fn sketch.CountMin.add_conservative_u64(mut cm: CountMin, key: u64, count: u64)
```

<div class="ref-item" id="sketch-CountMin-add_hash" data-of="sketch.CountMin"><a class="ref-name" href="#sketch-CountMin-add_hash">sketch.CountMin.add_hash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/count_min.blood#L156" target="_blank" rel="noopener" title="sketch.CountMin.add_hash on GitHub">pkg/sketch/count_min.blood ↗</a></div>

```blood sig
pub fn sketch.CountMin.add_hash(mut cm: CountMin, h1: u64, h2: u64, count: u64)
```

Standard linear Count-Min increment using a precomputed 128-bit hash `(h1, h2)`.

<div class="ref-item" id="sketch-CountMin-add_u64" data-of="sketch.CountMin"><a class="ref-name" href="#sketch-CountMin-add_u64">sketch.CountMin.add_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/count_min.blood#L178" target="_blank" rel="noopener" title="sketch.CountMin.add_u64 on GitHub">pkg/sketch/count_min.blood ↗</a></div>

```blood sig
pub fn sketch.CountMin.add_u64(mut cm: CountMin, key: u64, count: u64)
```

<div class="ref-item" id="sketch-CountMin-clear" data-of="sketch.CountMin"><a class="ref-name" href="#sketch-CountMin-clear">sketch.CountMin.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/count_min.blood#L86" target="_blank" rel="noopener" title="sketch.CountMin.clear on GitHub">pkg/sketch/count_min.blood ↗</a></div>

```blood sig
pub fn sketch.CountMin.clear(mut cm: CountMin)
```

Resets all counters and total count to zero without reallocating.

<div class="ref-item" id="sketch-CountMin-depth" data-of="sketch.CountMin"><a class="ref-name" href="#sketch-CountMin-depth">sketch.CountMin.depth</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/count_min.blood#L66" target="_blank" rel="noopener" title="sketch.CountMin.depth on GitHub">pkg/sketch/count_min.blood ↗</a></div>

```blood sig
pub fn sketch.CountMin.depth(cm: CountMin) -> u64
```

<div class="ref-item" id="sketch-CountMin-estimate_bytes" data-of="sketch.CountMin"><a class="ref-name" href="#sketch-CountMin-estimate_bytes">sketch.CountMin.estimate_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/count_min.blood#L208" target="_blank" rel="noopener" title="sketch.CountMin.estimate_bytes on GitHub">pkg/sketch/count_min.blood ↗</a></div>

```blood sig
pub fn sketch.CountMin.estimate_bytes(cm: CountMin, data: [u8]) -> u64
```

<div class="ref-item" id="sketch-CountMin-estimate_hash" data-of="sketch.CountMin"><a class="ref-name" href="#sketch-CountMin-estimate_hash">sketch.CountMin.estimate_hash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/count_min.blood#L173" target="_blank" rel="noopener" title="sketch.CountMin.estimate_hash on GitHub">pkg/sketch/count_min.blood ↗</a></div>

```blood sig
pub fn sketch.CountMin.estimate_hash(cm: CountMin, h1: u64, h2: u64) -> u64
```

Point-frequency estimate using a precomputed 128-bit hash `(h1, h2)`.

<div class="ref-item" id="sketch-CountMin-estimate_u64" data-of="sketch.CountMin"><a class="ref-name" href="#sketch-CountMin-estimate_u64">sketch.CountMin.estimate_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/count_min.blood#L190" target="_blank" rel="noopener" title="sketch.CountMin.estimate_u64 on GitHub">pkg/sketch/count_min.blood ↗</a></div>

```blood sig
pub fn sketch.CountMin.estimate_u64(cm: CountMin, key: u64) -> u64
```

<div class="ref-item" id="sketch-CountMin-from_bytes" data-of="sketch.CountMin"><a class="ref-name" href="#sketch-CountMin-from_bytes">sketch.CountMin.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/count_min.blood#L270" target="_blank" rel="noopener" title="sketch.CountMin.from_bytes on GitHub">pkg/sketch/count_min.blood ↗</a></div>

```blood sig
pub fn sketch.CountMin.from_bytes(bytes: [u8]) -> CountMin fails { Error }
```

Deserializes a Count-Min Sketch from bytes produced by `CountMin.to_bytes`.

<div class="ref-item" id="sketch-CountMin-inner_product" data-of="sketch.CountMin"><a class="ref-name" href="#sketch-CountMin-inner_product">sketch.CountMin.inner_product</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/count_min.blood#L227" target="_blank" rel="noopener" title="sketch.CountMin.inner_product on GitHub">pkg/sketch/count_min.blood ↗</a></div>

```blood sig
pub fn sketch.CountMin.inner_product(cm: CountMin, other: CountMin) -> u64 fails { Error }
```

Estimates the inner product `sum_x f_A(x) * f_B(x)` of two compatible Count-Min Sketches
(`min_r sum_c A[r, c] * B[r, c]`, saturating on overflow).

<div class="ref-item" id="sketch-CountMin-is_empty" data-of="sketch.CountMin"><a class="ref-name" href="#sketch-CountMin-is_empty">sketch.CountMin.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/count_min.blood#L75" target="_blank" rel="noopener" title="sketch.CountMin.is_empty on GitHub">pkg/sketch/count_min.blood ↗</a></div>

```blood sig
pub fn sketch.CountMin.is_empty(cm: CountMin) -> bool
```

<div class="ref-item" id="sketch-CountMin-memory_bytes" data-of="sketch.CountMin"><a class="ref-name" href="#sketch-CountMin-memory_bytes">sketch.CountMin.memory_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/count_min.blood#L79" target="_blank" rel="noopener" title="sketch.CountMin.memory_bytes on GitHub">pkg/sketch/count_min.blood ↗</a></div>

```blood sig
pub fn sketch.CountMin.memory_bytes(cm: CountMin) -> u64
```

Heap memory occupied by the counter table in bytes (`width * depth * 8`).

<div class="ref-item" id="sketch-CountMin-merge" data-of="sketch.CountMin"><a class="ref-name" href="#sketch-CountMin-merge">sketch.CountMin.merge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/count_min.blood#L214" target="_blank" rel="noopener" title="sketch.CountMin.merge on GitHub">pkg/sketch/count_min.blood ↗</a></div>

```blood sig
pub fn sketch.CountMin.merge(mut cm: CountMin, other: CountMin) fails { Error }
```

Element-wise saturating sum `cm += other`. Both sketches must share `width`, `depth`, and `seed`.

<div class="ref-item" id="sketch-CountMin-relative_error" data-of="sketch.CountMin"><a class="ref-name" href="#sketch-CountMin-relative_error">sketch.CountMin.relative_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/count_min.blood#L83" target="_blank" rel="noopener" title="sketch.CountMin.relative_error on GitHub">pkg/sketch/count_min.blood ↗</a></div>

```blood sig
pub fn sketch.CountMin.relative_error(cm: CountMin) -> f64
```

Relative additive error parameter `e / width`.

<div class="ref-item" id="sketch-CountMin-seed" data-of="sketch.CountMin"><a class="ref-name" href="#sketch-CountMin-seed">sketch.CountMin.seed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/count_min.blood#L72" target="_blank" rel="noopener" title="sketch.CountMin.seed on GitHub">pkg/sketch/count_min.blood ↗</a></div>

```blood sig
pub fn sketch.CountMin.seed(cm: CountMin) -> u64
```

<div class="ref-item" id="sketch-CountMin-to_bytes" data-of="sketch.CountMin"><a class="ref-name" href="#sketch-CountMin-to_bytes">sketch.CountMin.to_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/count_min.blood#L248" target="_blank" rel="noopener" title="sketch.CountMin.to_bytes on GitHub">pkg/sketch/count_min.blood ↗</a></div>

```blood sig
pub fn sketch.CountMin.to_bytes(cm: CountMin) -> Vec<u8>
```

Serializes the Count-Min Sketch into its canonical little-endian binary format.

<div class="ref-item" id="sketch-CountMin-total_count" data-of="sketch.CountMin"><a class="ref-name" href="#sketch-CountMin-total_count">sketch.CountMin.total_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/count_min.blood#L69" target="_blank" rel="noopener" title="sketch.CountMin.total_count on GitHub">pkg/sketch/count_min.blood ↗</a></div>

```blood sig
pub fn sketch.CountMin.total_count(cm: CountMin) -> u64
```

<div class="ref-item" id="sketch-CountMin-width" data-of="sketch.CountMin"><a class="ref-name" href="#sketch-CountMin-width">sketch.CountMin.width</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/count_min.blood#L63" target="_blank" rel="noopener" title="sketch.CountMin.width on GitHub">pkg/sketch/count_min.blood ↗</a></div>

```blood sig
pub fn sketch.CountMin.width(cm: CountMin) -> u64
```

<div class="ref-item" id="sketch-CountMin-with_dimensions" data-of="sketch.CountMin"><a class="ref-name" href="#sketch-CountMin-with_dimensions">sketch.CountMin.with_dimensions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/count_min.blood#L33" target="_blank" rel="noopener" title="sketch.CountMin.with_dimensions on GitHub">pkg/sketch/count_min.blood ↗</a></div>

```blood sig
pub fn sketch.CountMin.with_dimensions(width: u64, depth: u64, seed: u64) -> CountMin fails { Error }
```

Creates a Count-Min Sketch with explicit `width` (buckets per row) and `depth` (rows).

<div class="ref-item" id="sketch-CountMin-with_error" data-of="sketch.CountMin"><a class="ref-name" href="#sketch-CountMin-with_error">sketch.CountMin.with_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/count_min.blood#L47" target="_blank" rel="noopener" title="sketch.CountMin.with_error on GitHub">pkg/sketch/count_min.blood ↗</a></div>

```blood sig
pub fn sketch.CountMin.with_error(eps: f64, delta: f64, seed: u64) -> CountMin fails { Error }
```

Creates a Count-Min Sketch sized for additive error bound `eps * N` with failure probability
at most `delta` (`width = ceil(e / eps)`, `depth = ceil(ln(1 / delta))`).

</div>

<div class="ref-item" id="sketch-Cuckoo"><a class="ref-name" href="#sketch-Cuckoo">sketch.Cuckoo</a><a class="ref-of" href="#of-sketch-Cuckoo">22 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/cuckoo.blood#L39" target="_blank" rel="noopener" title="sketch.Cuckoo on GitHub">pkg/sketch/cuckoo.blood ↗</a></div>

```blood sig
pub struct sketch.Cuckoo
```

SWAR-accelerated Cuckoo filter with deletion and transactional rollback on overflow.

<div class="ref-members" id="of-sketch-Cuckoo">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sketch-Cuckoo-bucket_count" data-of="sketch.Cuckoo"><a class="ref-name" href="#sketch-Cuckoo-bucket_count">sketch.Cuckoo.bucket_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/cuckoo.blood#L151" target="_blank" rel="noopener" title="sketch.Cuckoo.bucket_count on GitHub">pkg/sketch/cuckoo.blood ↗</a></div>

```blood sig
pub fn sketch.Cuckoo.bucket_count(c: Cuckoo) -> u64
```

<div class="ref-item" id="sketch-Cuckoo-capacity" data-of="sketch.Cuckoo"><a class="ref-name" href="#sketch-Cuckoo-capacity">sketch.Cuckoo.capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/cuckoo.blood#L155" target="_blank" rel="noopener" title="sketch.Cuckoo.capacity on GitHub">pkg/sketch/cuckoo.blood ↗</a></div>

```blood sig
pub fn sketch.Cuckoo.capacity(c: Cuckoo) -> u64
```

Total slot capacity (`bucket_count * 4`).

<div class="ref-item" id="sketch-Cuckoo-clear" data-of="sketch.Cuckoo"><a class="ref-name" href="#sketch-Cuckoo-clear">sketch.Cuckoo.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/cuckoo.blood#L176" target="_blank" rel="noopener" title="sketch.Cuckoo.clear on GitHub">pkg/sketch/cuckoo.blood ↗</a></div>

```blood sig
pub fn sketch.Cuckoo.clear(mut c: Cuckoo)
```

Removes all fingerprints and resets the deterministic eviction state.

<div class="ref-item" id="sketch-Cuckoo-contains_bytes" data-of="sketch.Cuckoo"><a class="ref-name" href="#sketch-Cuckoo-contains_bytes">sketch.Cuckoo.contains_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/cuckoo.blood#L561" target="_blank" rel="noopener" title="sketch.Cuckoo.contains_bytes on GitHub">pkg/sketch/cuckoo.blood ↗</a></div>

```blood sig
pub fn sketch.Cuckoo.contains_bytes(c: Cuckoo, data: [u8]) -> bool
```

<div class="ref-item" id="sketch-Cuckoo-contains_hash" data-of="sketch.Cuckoo"><a class="ref-name" href="#sketch-Cuckoo-contains_hash">sketch.Cuckoo.contains_hash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/cuckoo.blood#L461" target="_blank" rel="noopener" title="sketch.Cuckoo.contains_hash on GitHub">pkg/sketch/cuckoo.blood ↗</a></div>

```blood sig
pub fn sketch.Cuckoo.contains_hash(c: Cuckoo, h: u64) -> bool
```

Tests whether a precomputed 64-bit hash `h` may be in the Cuckoo filter.

Fuses fingerprint extraction, parallel dual-bucket loads, and combined SWAR matching under one
`FingerprintBits` dispatch with zero bounds checks on `Bits8` and `Bits16`.

<div class="ref-item" id="sketch-Cuckoo-contains_u64" data-of="sketch.Cuckoo"><a class="ref-name" href="#sketch-Cuckoo-contains_u64">sketch.Cuckoo.contains_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/cuckoo.blood#L546" target="_blank" rel="noopener" title="sketch.Cuckoo.contains_u64 on GitHub">pkg/sketch/cuckoo.blood ↗</a></div>

```blood sig
pub fn sketch.Cuckoo.contains_u64(c: Cuckoo, key: u64) -> bool
```

<div class="ref-item" id="sketch-Cuckoo-fingerprint_bits" data-of="sketch.Cuckoo"><a class="ref-name" href="#sketch-Cuckoo-fingerprint_bits">sketch.Cuckoo.fingerprint_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/cuckoo.blood#L158" target="_blank" rel="noopener" title="sketch.Cuckoo.fingerprint_bits on GitHub">pkg/sketch/cuckoo.blood ↗</a></div>

```blood sig
pub fn sketch.Cuckoo.fingerprint_bits(c: Cuckoo) -> FingerprintBits
```

<div class="ref-item" id="sketch-Cuckoo-from_bytes" data-of="sketch.Cuckoo"><a class="ref-name" href="#sketch-Cuckoo-from_bytes">sketch.Cuckoo.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/cuckoo.blood#L607" target="_blank" rel="noopener" title="sketch.Cuckoo.from_bytes on GitHub">pkg/sketch/cuckoo.blood ↗</a></div>

```blood sig
pub fn sketch.Cuckoo.from_bytes(bytes: [u8]) -> Cuckoo fails { Error }
```

Deserializes a Cuckoo filter from bytes produced by `Cuckoo.to_bytes`.

<div class="ref-item" id="sketch-Cuckoo-insert_bytes" data-of="sketch.Cuckoo"><a class="ref-name" href="#sketch-Cuckoo-insert_bytes">sketch.Cuckoo.insert_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/cuckoo.blood#L556" target="_blank" rel="noopener" title="sketch.Cuckoo.insert_bytes on GitHub">pkg/sketch/cuckoo.blood ↗</a></div>

```blood sig
pub fn sketch.Cuckoo.insert_bytes(mut c: Cuckoo, data: [u8]) fails { Error }
```

<div class="ref-item" id="sketch-Cuckoo-insert_hash" data-of="sketch.Cuckoo"><a class="ref-name" href="#sketch-Cuckoo-insert_hash">sketch.Cuckoo.insert_hash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/cuckoo.blood#L441" target="_blank" rel="noopener" title="sketch.Cuckoo.insert_hash on GitHub">pkg/sketch/cuckoo.blood ↗</a></div>

```blood sig
pub fn sketch.Cuckoo.insert_hash(mut c: Cuckoo, h: u64) fails { Error }
```

Inserts a precomputed 64-bit hash `h` into the Cuckoo filter.

<div class="ref-item" id="sketch-Cuckoo-insert_u64" data-of="sketch.Cuckoo"><a class="ref-name" href="#sketch-Cuckoo-insert_u64">sketch.Cuckoo.insert_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/cuckoo.blood#L541" target="_blank" rel="noopener" title="sketch.Cuckoo.insert_u64 on GitHub">pkg/sketch/cuckoo.blood ↗</a></div>

```blood sig
pub fn sketch.Cuckoo.insert_u64(mut c: Cuckoo, key: u64) fails { Error }
```

<div class="ref-item" id="sketch-Cuckoo-is_empty" data-of="sketch.Cuckoo"><a class="ref-name" href="#sketch-Cuckoo-is_empty">sketch.Cuckoo.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/cuckoo.blood#L148" target="_blank" rel="noopener" title="sketch.Cuckoo.is_empty on GitHub">pkg/sketch/cuckoo.blood ↗</a></div>

```blood sig
pub fn sketch.Cuckoo.is_empty(c: Cuckoo) -> bool
```

<div class="ref-item" id="sketch-Cuckoo-len" data-of="sketch.Cuckoo"><a class="ref-name" href="#sketch-Cuckoo-len">sketch.Cuckoo.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/cuckoo.blood#L145" target="_blank" rel="noopener" title="sketch.Cuckoo.len on GitHub">pkg/sketch/cuckoo.blood ↗</a></div>

```blood sig
pub fn sketch.Cuckoo.len(c: Cuckoo) -> u64
```

<div class="ref-item" id="sketch-Cuckoo-load_factor" data-of="sketch.Cuckoo"><a class="ref-name" href="#sketch-Cuckoo-load_factor">sketch.Cuckoo.load_factor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/cuckoo.blood#L165" target="_blank" rel="noopener" title="sketch.Cuckoo.load_factor on GitHub">pkg/sketch/cuckoo.blood ↗</a></div>

```blood sig
pub fn sketch.Cuckoo.load_factor(c: Cuckoo) -> f64
```

Current occupancy ratio (`len / capacity`).

<div class="ref-item" id="sketch-Cuckoo-memory_bytes" data-of="sketch.Cuckoo"><a class="ref-name" href="#sketch-Cuckoo-memory_bytes">sketch.Cuckoo.memory_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/cuckoo.blood#L171" target="_blank" rel="noopener" title="sketch.Cuckoo.memory_bytes on GitHub">pkg/sketch/cuckoo.blood ↗</a></div>

```blood sig
pub fn sketch.Cuckoo.memory_bytes(c: Cuckoo) -> u64
```

Exact table memory in bytes (excluding any guard tail).

<div class="ref-item" id="sketch-Cuckoo-remove_bytes" data-of="sketch.Cuckoo"><a class="ref-name" href="#sketch-Cuckoo-remove_bytes">sketch.Cuckoo.remove_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/cuckoo.blood#L566" target="_blank" rel="noopener" title="sketch.Cuckoo.remove_bytes on GitHub">pkg/sketch/cuckoo.blood ↗</a></div>

```blood sig
pub fn sketch.Cuckoo.remove_bytes(mut c: Cuckoo, data: [u8]) -> bool
```

<div class="ref-item" id="sketch-Cuckoo-remove_hash" data-of="sketch.Cuckoo"><a class="ref-name" href="#sketch-Cuckoo-remove_hash">sketch.Cuckoo.remove_hash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/cuckoo.blood#L526" target="_blank" rel="noopener" title="sketch.Cuckoo.remove_hash on GitHub">pkg/sketch/cuckoo.blood ↗</a></div>

```blood sig
pub fn sketch.Cuckoo.remove_hash(mut c: Cuckoo, h: u64) -> bool
```

Removes one occurrence of a precomputed 64-bit hash `h`, returning `true` if a matching
fingerprint was removed.

Only delete elements known to have been inserted; deleting an uninserted element can clear a
colliding fingerprint of a distinct element.

<div class="ref-item" id="sketch-Cuckoo-remove_u64" data-of="sketch.Cuckoo"><a class="ref-name" href="#sketch-Cuckoo-remove_u64">sketch.Cuckoo.remove_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/cuckoo.blood#L551" target="_blank" rel="noopener" title="sketch.Cuckoo.remove_u64 on GitHub">pkg/sketch/cuckoo.blood ↗</a></div>

```blood sig
pub fn sketch.Cuckoo.remove_u64(mut c: Cuckoo, key: u64) -> bool
```

<div class="ref-item" id="sketch-Cuckoo-seed" data-of="sketch.Cuckoo"><a class="ref-name" href="#sketch-Cuckoo-seed">sketch.Cuckoo.seed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/cuckoo.blood#L161" target="_blank" rel="noopener" title="sketch.Cuckoo.seed on GitHub">pkg/sketch/cuckoo.blood ↗</a></div>

```blood sig
pub fn sketch.Cuckoo.seed(c: Cuckoo) -> u64
```

<div class="ref-item" id="sketch-Cuckoo-to_bytes" data-of="sketch.Cuckoo"><a class="ref-name" href="#sketch-Cuckoo-to_bytes">sketch.Cuckoo.to_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/cuckoo.blood#L571" target="_blank" rel="noopener" title="sketch.Cuckoo.to_bytes on GitHub">pkg/sketch/cuckoo.blood ↗</a></div>

```blood sig
pub fn sketch.Cuckoo.to_bytes(c: Cuckoo) -> Vec<u8>
```

Serializes the Cuckoo filter into its canonical little-endian binary format.

<div class="ref-item" id="sketch-Cuckoo-with_fingerprint" data-of="sketch.Cuckoo"><a class="ref-name" href="#sketch-Cuckoo-with_fingerprint">sketch.Cuckoo.with_fingerprint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/cuckoo.blood#L93" target="_blank" rel="noopener" title="sketch.Cuckoo.with_fingerprint on GitHub">pkg/sketch/cuckoo.blood ↗</a></div>

```blood sig
pub fn sketch.Cuckoo.with_fingerprint(capacity: u64, fp_bits: FingerprintBits, seed: u64) -> Cuckoo fails { Error }
```

Creates a Cuckoo filter sized to hold at least `capacity` items with explicit fingerprint width
and deterministic `seed`.

Rounds `num_buckets` up to a power of two targeting `<= 95.5%` load at `capacity` (matching
Fan et al. / `efficient/cuckoofilter`, where 4-slot buckets reliably sustain ~95.5% occupancy).

<div class="ref-item" id="sketch-Cuckoo-with_fpr" data-of="sketch.Cuckoo"><a class="ref-name" href="#sketch-Cuckoo-with_fpr">sketch.Cuckoo.with_fpr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/cuckoo.blood#L128" target="_blank" rel="noopener" title="sketch.Cuckoo.with_fpr on GitHub">pkg/sketch/cuckoo.blood ↗</a></div>

```blood sig
pub fn sketch.Cuckoo.with_fpr(capacity: u64, target_fpr: f64, seed: u64) -> Cuckoo fails { Error }
```

Creates a Cuckoo filter selecting the narrowest `FingerprintBits` (`Bits8`, `Bits12`, or
`Bits16`) whose theoretical upper-bound FPR (`8 / 2^f`) is at or below `target_fpr`.

Fails `Error.InvalidParameter` if `target_fpr` is `NaN`, `< 0.0001220703125` (`8 / 2^16`),
or `>= 1.0`.

</div>

<div class="ref-item" id="sketch-HyperLogLog"><a class="ref-name" href="#sketch-HyperLogLog">sketch.HyperLogLog</a><a class="ref-of" href="#of-sketch-HyperLogLog">18 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/hll.blood#L34" target="_blank" rel="noopener" title="sketch.HyperLogLog on GitHub">pkg/sketch/hll.blood ↗</a></div>

```blood sig
pub struct sketch.HyperLogLog
```

HyperLogLog distinct-count sketch (`1 byte` per register).

<div class="ref-members" id="of-sketch-HyperLogLog">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sketch-HyperLogLog-add_bytes" data-of="sketch.HyperLogLog"><a class="ref-name" href="#sketch-HyperLogLog-add_bytes">sketch.HyperLogLog.add_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/hll.blood#L179" target="_blank" rel="noopener" title="sketch.HyperLogLog.add_bytes on GitHub">pkg/sketch/hll.blood ↗</a></div>

```blood sig
pub fn sketch.HyperLogLog.add_bytes(mut h: HyperLogLog, data: [u8])
```

Adds a byte slice to the sketch.

<div class="ref-item" id="sketch-HyperLogLog-add_hash" data-of="sketch.HyperLogLog"><a class="ref-name" href="#sketch-HyperLogLog-add_hash">sketch.HyperLogLog.add_hash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/hll.blood#L153" target="_blank" rel="noopener" title="sketch.HyperLogLog.add_hash on GitHub">pkg/sketch/hll.blood ↗</a></div>

```blood sig
pub fn sketch.HyperLogLog.add_hash(mut h: HyperLogLog, hash: u64)
```

Adds a precomputed 64-bit hash `hash` to the sketch.

<div class="ref-item" id="sketch-HyperLogLog-add_u64" data-of="sketch.HyperLogLog"><a class="ref-name" href="#sketch-HyperLogLog-add_u64">sketch.HyperLogLog.add_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/hll.blood#L173" target="_blank" rel="noopener" title="sketch.HyperLogLog.add_u64 on GitHub">pkg/sketch/hll.blood ↗</a></div>

```blood sig
pub fn sketch.HyperLogLog.add_u64(mut h: HyperLogLog, key: u64)
```

Adds a `u64` key to the sketch.

<div class="ref-item" id="sketch-HyperLogLog-clear" data-of="sketch.HyperLogLog"><a class="ref-name" href="#sketch-HyperLogLog-clear">sketch.HyperLogLog.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/hll.blood#L117" target="_blank" rel="noopener" title="sketch.HyperLogLog.clear on GitHub">pkg/sketch/hll.blood ↗</a></div>

```blood sig
pub fn sketch.HyperLogLog.clear(mut h: HyperLogLog)
```

Resets all registers and HIP accumulators to empty without reallocating.

<div class="ref-item" id="sketch-HyperLogLog-estimate" data-of="sketch.HyperLogLog"><a class="ref-name" href="#sketch-HyperLogLog-estimate">sketch.HyperLogLog.estimate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/hll.blood#L250" target="_blank" rel="noopener" title="sketch.HyperLogLog.estimate on GitHub">pkg/sketch/hll.blood ↗</a></div>

```blood sig
pub fn sketch.HyperLogLog.estimate(h: HyperLogLog) -> f64
```

Estimated distinct cardinality: O(1) HIP estimate on unmerged sketches (~`0.836/sqrt(m)` RSE),
or Ertl's unbiased tau/sigma estimate after merging (~`1.039/sqrt(m)` RSE).

<div class="ref-item" id="sketch-HyperLogLog-estimate_ertl" data-of="sketch.HyperLogLog"><a class="ref-name" href="#sketch-HyperLogLog-estimate_ertl">sketch.HyperLogLog.estimate_ertl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/hll.blood#L217" target="_blank" rel="noopener" title="sketch.HyperLogLog.estimate_ertl on GitHub">pkg/sketch/hll.blood ↗</a></div>

```blood sig
pub fn sketch.HyperLogLog.estimate_ertl(h: HyperLogLog) -> f64
```

Order-independent register-only cardinality estimate using Ertl's improved tau/sigma estimator
(arXiv:1702.01284, Algorithm 4).

<div class="ref-item" id="sketch-HyperLogLog-from_bytes" data-of="sketch.HyperLogLog"><a class="ref-name" href="#sketch-HyperLogLog-from_bytes">sketch.HyperLogLog.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/hll.blood#L398" target="_blank" rel="noopener" title="sketch.HyperLogLog.from_bytes on GitHub">pkg/sketch/hll.blood ↗</a></div>

```blood sig
pub fn sketch.HyperLogLog.from_bytes(bytes: [u8]) -> HyperLogLog fails { Error }
```

Deserializes a HyperLogLog sketch from bytes produced by `HyperLogLog.to_bytes`.

<div class="ref-item" id="sketch-HyperLogLog-is_empty" data-of="sketch.HyperLogLog"><a class="ref-name" href="#sketch-HyperLogLog-is_empty">sketch.HyperLogLog.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/hll.blood#L105" target="_blank" rel="noopener" title="sketch.HyperLogLog.is_empty on GitHub">pkg/sketch/hll.blood ↗</a></div>

```blood sig
pub fn sketch.HyperLogLog.is_empty(h: HyperLogLog) -> bool
```

Returns `true` if no elements have been added.

<div class="ref-item" id="sketch-HyperLogLog-is_hip_active" data-of="sketch.HyperLogLog"><a class="ref-name" href="#sketch-HyperLogLog-is_hip_active">sketch.HyperLogLog.is_hip_active</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/hll.blood#L95" target="_blank" rel="noopener" title="sketch.HyperLogLog.is_hip_active on GitHub">pkg/sketch/hll.blood ↗</a></div>

```blood sig
pub fn sketch.HyperLogLog.is_hip_active(h: HyperLogLog) -> bool
```

Returns `true` when the O(1) HIP estimator is active (unmerged sketch).

<div class="ref-item" id="sketch-HyperLogLog-memory_bytes" data-of="sketch.HyperLogLog"><a class="ref-name" href="#sketch-HyperLogLog-memory_bytes">sketch.HyperLogLog.memory_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/hll.blood#L91" target="_blank" rel="noopener" title="sketch.HyperLogLog.memory_bytes on GitHub">pkg/sketch/hll.blood ↗</a></div>

```blood sig
pub fn sketch.HyperLogLog.memory_bytes(h: HyperLogLog) -> u64
```

<div class="ref-item" id="sketch-HyperLogLog-merge" data-of="sketch.HyperLogLog"><a class="ref-name" href="#sketch-HyperLogLog-merge">sketch.HyperLogLog.merge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/hll.blood#L263" target="_blank" rel="noopener" title="sketch.HyperLogLog.merge on GitHub">pkg/sketch/hll.blood ↗</a></div>

```blood sig
pub fn sketch.HyperLogLog.merge(mut h: HyperLogLog, other: HyperLogLog) fails { Error }
```

Merges `other` into `h` in place via 16-way SIMD byte-wise `max`.

Both sketches must have the same `precision` and `seed`. Preserves HIP when either operand
is empty; otherwise invalidates HIP so subsequent `estimate()` calls use Ertl's unbiased
register estimator.

<div class="ref-item" id="sketch-HyperLogLog-new" data-of="sketch.HyperLogLog"><a class="ref-name" href="#sketch-HyperLogLog-new">sketch.HyperLogLog.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/hll.blood#L45" target="_blank" rel="noopener" title="sketch.HyperLogLog.new on GitHub">pkg/sketch/hll.blood ↗</a></div>

```blood sig
pub fn sketch.HyperLogLog.new(precision: u8, seed: u64) -> HyperLogLog fails { Error }
```

Creates a HyperLogLog sketch with `2^precision` registers (`precision in 4..=18`).

<div class="ref-item" id="sketch-HyperLogLog-precision" data-of="sketch.HyperLogLog"><a class="ref-name" href="#sketch-HyperLogLog-precision">sketch.HyperLogLog.precision</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/hll.blood#L82" target="_blank" rel="noopener" title="sketch.HyperLogLog.precision on GitHub">pkg/sketch/hll.blood ↗</a></div>

```blood sig
pub fn sketch.HyperLogLog.precision(h: HyperLogLog) -> u8
```

<div class="ref-item" id="sketch-HyperLogLog-register_count" data-of="sketch.HyperLogLog"><a class="ref-name" href="#sketch-HyperLogLog-register_count">sketch.HyperLogLog.register_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/hll.blood#L85" target="_blank" rel="noopener" title="sketch.HyperLogLog.register_count on GitHub">pkg/sketch/hll.blood ↗</a></div>

```blood sig
pub fn sketch.HyperLogLog.register_count(h: HyperLogLog) -> u64
```

<div class="ref-item" id="sketch-HyperLogLog-relative_error" data-of="sketch.HyperLogLog"><a class="ref-name" href="#sketch-HyperLogLog-relative_error">sketch.HyperLogLog.relative_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/hll.blood#L99" target="_blank" rel="noopener" title="sketch.HyperLogLog.relative_error on GitHub">pkg/sketch/hll.blood ↗</a></div>

```blood sig
pub fn sketch.HyperLogLog.relative_error(h: HyperLogLog) -> f64
```

Theoretical relative standard error (`0.836 / sqrt(m)` when unmerged HIP, `1.039 / sqrt(m)`
after merge).

<div class="ref-item" id="sketch-HyperLogLog-seed" data-of="sketch.HyperLogLog"><a class="ref-name" href="#sketch-HyperLogLog-seed">sketch.HyperLogLog.seed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/hll.blood#L88" target="_blank" rel="noopener" title="sketch.HyperLogLog.seed on GitHub">pkg/sketch/hll.blood ↗</a></div>

```blood sig
pub fn sketch.HyperLogLog.seed(h: HyperLogLog) -> u64
```

<div class="ref-item" id="sketch-HyperLogLog-to_bytes" data-of="sketch.HyperLogLog"><a class="ref-name" href="#sketch-HyperLogLog-to_bytes">sketch.HyperLogLog.to_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/hll.blood#L304" target="_blank" rel="noopener" title="sketch.HyperLogLog.to_bytes on GitHub">pkg/sketch/hll.blood ↗</a></div>

```blood sig
pub fn sketch.HyperLogLog.to_bytes(h: HyperLogLog) -> Vec<u8>
```

Serializes the HyperLogLog sketch into its canonical compact lossless binary format.

Automatically selects the smallest lossless representation among:
- **Sparse (`codec = 1`):** sorted `(index, value)` pairs for empty or low-cardinality sketches.
- **4-bit base+delta (`codec = 2`):** `cur_min` + 4-bit nibbles (`0..14` inline, `15` escape)
  + sorted exception list (~2.18 KiB dense at `p = 12`, ~47% smaller than raw registers).
- **Raw (`codec = 0`):** `m` direct register bytes (fallback when exceptions are unusually dense).

<div class="ref-item" id="sketch-HyperLogLog-with_error" data-of="sketch.HyperLogLog"><a class="ref-name" href="#sketch-HyperLogLog-with_error">sketch.HyperLogLog.with_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/hll.blood#L64" target="_blank" rel="noopener" title="sketch.HyperLogLog.with_error on GitHub">pkg/sketch/hll.blood ↗</a></div>

```blood sig
pub fn sketch.HyperLogLog.with_error(rel_error: f64, seed: u64) -> HyperLogLog fails { Error }
```

Creates a HyperLogLog sketch choosing the smallest precision `p in 4..=18` whose merged
relative standard error (`1.04 / sqrt(2^p)`) is at or below `rel_error`.

</div>

<div class="ref-item" id="sketch-Kll"><a class="ref-name" href="#sketch-Kll">sketch.Kll</a><a class="ref-of" href="#of-sketch-Kll">24 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/kll.blood#L72" target="_blank" rel="noopener" title="sketch.Kll on GitHub">pkg/sketch/kll.blood ↗</a></div>

```blood sig
pub struct sketch.Kll
```

KLL streaming quantile sketch over `f64` values (NaNs are ignored on `add`).

<div class="ref-members" id="of-sketch-Kll">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sketch-Kll-add" data-of="sketch.Kll"><a class="ref-name" href="#sketch-Kll-add">sketch.Kll.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/kll.blood#L543" target="_blank" rel="noopener" title="sketch.Kll.add on GitHub">pkg/sketch/kll.blood ↗</a></div>

```blood sig
pub fn sketch.Kll.add(mut s: Kll, value: f64) fails { Error }
```

Inserts a single `f64` observation into the sketch. NaN values are ignored, including when
`s.count() == u64.MAX`. Fails `Error.CountOverflow` without modifying the sketch when a
non-NaN observation would push the count past `u64.MAX`.

<div class="ref-item" id="sketch-Kll-add_slice" data-of="sketch.Kll"><a class="ref-name" href="#sketch-Kll-add_slice">sketch.Kll.add_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/kll.blood#L562" target="_blank" rel="noopener" title="sketch.Kll.add_slice on GitHub">pkg/sketch/kll.blood ↗</a></div>

```blood sig
pub fn sketch.Kll.add_slice(mut s: Kll, values: [f64]) fails { Error }
```

Inserts every non-NaN observation in `values` into the sketch.

Atomic: fails `Error.CountOverflow` without modifying the sketch when the non-NaN entries
would push the count past `u64.MAX`.

<div class="ref-item" id="sketch-Kll-cdf" data-of="sketch.Kll"><a class="ref-name" href="#sketch-Kll-cdf">sketch.Kll.cdf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/kll.blood#L972" target="_blank" rel="noopener" title="sketch.Kll.cdf on GitHub">pkg/sketch/kll.blood ↗</a></div>

```blood sig
pub fn sketch.Kll.cdf(s: Kll, split_points: [f64], kind: RankKind) -> Vec<f64> fails { Error }
```

Cumulative distribution function at strictly increasing `split_points`.

<div class="ref-item" id="sketch-Kll-clear" data-of="sketch.Kll"><a class="ref-name" href="#sketch-Kll-clear">sketch.Kll.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/kll.blood#L236" target="_blank" rel="noopener" title="sketch.Kll.clear on GitHub">pkg/sketch/kll.blood ↗</a></div>

```blood sig
pub fn sketch.Kll.clear(mut s: Kll)
```

Resets the sketch to empty while keeping its `k` and `seed`.

<div class="ref-item" id="sketch-Kll-count" data-of="sketch.Kll"><a class="ref-name" href="#sketch-Kll-count">sketch.Kll.count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/kll.blood#L195" target="_blank" rel="noopener" title="sketch.Kll.count on GitHub">pkg/sketch/kll.blood ↗</a></div>

```blood sig
pub fn sketch.Kll.count(s: Kll) -> u64
```

<div class="ref-item" id="sketch-Kll-from_bytes" data-of="sketch.Kll"><a class="ref-name" href="#sketch-Kll-from_bytes">sketch.Kll.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/kll.blood#L1076" target="_blank" rel="noopener" title="sketch.Kll.from_bytes on GitHub">pkg/sketch/kll.blood ↗</a></div>

```blood sig
pub fn sketch.Kll.from_bytes(bytes: [u8]) -> Kll fails { Error }
```

Deserializes a KLL sketch from bytes produced by `Kll.to_bytes`.

<div class="ref-item" id="sketch-Kll-is_empty" data-of="sketch.Kll"><a class="ref-name" href="#sketch-Kll-is_empty">sketch.Kll.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/kll.blood#L198" target="_blank" rel="noopener" title="sketch.Kll.is_empty on GitHub">pkg/sketch/kll.blood ↗</a></div>

```blood sig
pub fn sketch.Kll.is_empty(s: Kll) -> bool
```

<div class="ref-item" id="sketch-Kll-k" data-of="sketch.Kll"><a class="ref-name" href="#sketch-Kll-k">sketch.Kll.k</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/kll.blood#L192" target="_blank" rel="noopener" title="sketch.Kll.k on GitHub">pkg/sketch/kll.blood ↗</a></div>

```blood sig
pub fn sketch.Kll.k(s: Kll) -> u16
```

<div class="ref-item" id="sketch-Kll-max" data-of="sketch.Kll"><a class="ref-name" href="#sketch-Kll-max">sketch.Kll.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/kll.blood#L230" target="_blank" rel="noopener" title="sketch.Kll.max on GitHub">pkg/sketch/kll.blood ↗</a></div>

```blood sig
pub fn sketch.Kll.max(s: Kll) -> f64 fails { Error }
```

Exact maximum observed value, failing `Error.EmptySketch` if empty.

<div class="ref-item" id="sketch-Kll-memory_bytes" data-of="sketch.Kll"><a class="ref-name" href="#sketch-Kll-memory_bytes">sketch.Kll.memory_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/kll.blood#L214" target="_blank" rel="noopener" title="sketch.Kll.memory_bytes on GitHub">pkg/sketch/kll.blood ↗</a></div>

```blood sig
pub fn sketch.Kll.memory_bytes(s: Kll) -> u64
```

Approximate heap memory used by the sketch buffers in bytes.

<div class="ref-item" id="sketch-Kll-merge" data-of="sketch.Kll"><a class="ref-name" href="#sketch-Kll-merge">sketch.Kll.merge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/kll.blood#L582" target="_blank" rel="noopener" title="sketch.Kll.merge on GitHub">pkg/sketch/kll.blood ↗</a></div>

```blood sig
pub fn sketch.Kll.merge(mut s: Kll, other: Kll) fails { Error }
```

Merges `other` into `s` in place, preserving the KLL rank error guarantee.

Works across arbitrary `k` values (retaining `s.k`). Fails `Error.CountOverflow` without
modifying `s` when `s.count() + other.count()` would exceed `u64.MAX`.

<div class="ref-item" id="sketch-Kll-min" data-of="sketch.Kll"><a class="ref-name" href="#sketch-Kll-min">sketch.Kll.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/kll.blood#L224" target="_blank" rel="noopener" title="sketch.Kll.min on GitHub">pkg/sketch/kll.blood ↗</a></div>

```blood sig
pub fn sketch.Kll.min(s: Kll) -> f64 fails { Error }
```

Exact minimum observed value, failing `Error.EmptySketch` if empty.

<div class="ref-item" id="sketch-Kll-new" data-of="sketch.Kll"><a class="ref-name" href="#sketch-Kll-new">sketch.Kll.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/kll.blood#L147" target="_blank" rel="noopener" title="sketch.Kll.new on GitHub">pkg/sketch/kll.blood ↗</a></div>

```blood sig
pub fn sketch.Kll.new(k: u16, seed: u64) -> Kll fails { Error }
```

Creates an empty KLL sketch with accuracy parameter `k` (`k >= 8`; default `200`) and
deterministic compaction `seed`.

<div class="ref-item" id="sketch-Kll-normalized_rank_error" data-of="sketch.Kll"><a class="ref-name" href="#sketch-Kll-normalized_rank_error">sketch.Kll.normalized_rank_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/kll.blood#L219" target="_blank" rel="noopener" title="sketch.Kll.normalized_rank_error on GitHub">pkg/sketch/kll.blood ↗</a></div>

```blood sig
pub fn sketch.Kll.normalized_rank_error(s: Kll) -> f64
```

Approximate 99%-confidence normalized rank error (`1.65 / k`, or `0.0` while exact).

<div class="ref-item" id="sketch-Kll-num_levels" data-of="sketch.Kll"><a class="ref-name" href="#sketch-Kll-num_levels">sketch.Kll.num_levels</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/kll.blood#L201" target="_blank" rel="noopener" title="sketch.Kll.num_levels on GitHub">pkg/sketch/kll.blood ↗</a></div>

```blood sig
pub fn sketch.Kll.num_levels(s: Kll) -> u32
```

<div class="ref-item" id="sketch-Kll-pmf" data-of="sketch.Kll"><a class="ref-name" href="#sketch-Kll-pmf">sketch.Kll.pmf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/kll.blood#L994" target="_blank" rel="noopener" title="sketch.Kll.pmf on GitHub">pkg/sketch/kll.blood ↗</a></div>

```blood sig
pub fn sketch.Kll.pmf(s: Kll, split_points: [f64], kind: RankKind) -> Vec<f64> fails { Error }
```

Probability mass function across bins defined by strictly increasing `split_points`.

<div class="ref-item" id="sketch-Kll-quantile" data-of="sketch.Kll"><a class="ref-name" href="#sketch-Kll-quantile">sketch.Kll.quantile</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/kll.blood#L905" target="_blank" rel="noopener" title="sketch.Kll.quantile on GitHub">pkg/sketch/kll.blood ↗</a></div>

```blood sig
pub fn sketch.Kll.quantile(s: Kll, q: f64) -> f64 fails { Error }
```

Convenience single-quantile query (builds a `KllView` once). Use `Kll.sorted_view` or
`Kll.quantiles` for multiple queries.

<div class="ref-item" id="sketch-Kll-quantiles" data-of="sketch.Kll"><a class="ref-name" href="#sketch-Kll-quantiles">sketch.Kll.quantiles</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/kll.blood#L915" target="_blank" rel="noopener" title="sketch.Kll.quantiles on GitHub">pkg/sketch/kll.blood ↗</a></div>

```blood sig
pub fn sketch.Kll.quantiles(s: Kll, qs: [f64]) -> Vec<f64> fails { Error }
```

Batch quantile query building one `KllView` for all requested ranks `qs`.

<div class="ref-item" id="sketch-Kll-rank" data-of="sketch.Kll"><a class="ref-name" href="#sketch-Kll-rank">sketch.Kll.rank</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/kll.blood#L929" target="_blank" rel="noopener" title="sketch.Kll.rank on GitHub">pkg/sketch/kll.blood ↗</a></div>

```blood sig
pub fn sketch.Kll.rank(s: Kll, value: f64, kind: RankKind) -> f64 fails { Error }
```

Zero-allocation normalized rank query directly across KLL levels.

Scans level 0 (or binary-searches it if sorted) and branchlessly binary-searches each
already-sorted level `1..num_levels`, returning the exact same value as
`s.sorted_view().rank(value, kind)` with zero heap allocations.

<div class="ref-item" id="sketch-Kll-retained_count" data-of="sketch.Kll"><a class="ref-name" href="#sketch-Kll-retained_count">sketch.Kll.retained_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/kll.blood#L208" target="_blank" rel="noopener" title="sketch.Kll.retained_count on GitHub">pkg/sketch/kll.blood ↗</a></div>

```blood sig
pub fn sketch.Kll.retained_count(s: Kll) -> u64
```

Number of sample items currently retained across all levels.

<div class="ref-item" id="sketch-Kll-seed" data-of="sketch.Kll"><a class="ref-name" href="#sketch-Kll-seed">sketch.Kll.seed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/kll.blood#L204" target="_blank" rel="noopener" title="sketch.Kll.seed on GitHub">pkg/sketch/kll.blood ↗</a></div>

```blood sig
pub fn sketch.Kll.seed(s: Kll) -> u64
```

<div class="ref-item" id="sketch-Kll-sorted_view" data-of="sketch.Kll"><a class="ref-name" href="#sketch-Kll-sorted_view">sketch.Kll.sorted_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/kll.blood#L730" target="_blank" rel="noopener" title="sketch.Kll.sorted_view on GitHub">pkg/sketch/kll.blood ↗</a></div>

```blood sig
pub fn sketch.Kll.sorted_view(s: Kll) -> KllView
```

Builds a reusable sorted weighted view of all retained items across all levels using only
two buffers (`values` + `cum_weights`, zero temporary allocations) via in-place backward
merges of the already-sorted levels `1..num_levels`.

<div class="ref-item" id="sketch-Kll-to_bytes" data-of="sketch.Kll"><a class="ref-name" href="#sketch-Kll-to_bytes">sketch.Kll.to_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/kll.blood#L1019" target="_blank" rel="noopener" title="sketch.Kll.to_bytes on GitHub">pkg/sketch/kll.blood ↗</a></div>

```blood sig
pub fn sketch.Kll.to_bytes(s: Kll) -> Vec<u8>
```

Serializes the KLL sketch into its compact canonical little-endian binary format:
- Empty sketch (`n == 0`): 24 bytes (`magic`, `version`, `flags`, `k`, `seed`, `rng_state`).
- Non-empty sketch: 56-byte header + `(num_levels - 1)` interior offsets (`u16` when
  `retained <= 65535`, else `u32`, omitting redundant `levels[0] = 0` and `levels[nl] = ret`)
  + `retained` `f64` items.

<div class="ref-item" id="sketch-Kll-with_error" data-of="sketch.Kll"><a class="ref-name" href="#sketch-Kll-with_error">sketch.Kll.with_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/kll.blood#L179" target="_blank" rel="noopener" title="sketch.Kll.with_error on GitHub">pkg/sketch/kll.blood ↗</a></div>

```blood sig
pub fn sketch.Kll.with_error(rank_error: f64, seed: u64) -> Kll fails { Error }
```

Creates a KLL sketch sized for normalized rank error `<= rank_error` (99% confidence,
`k = ceil(1.65 / rank_error)`, clamped below to `KLL_MIN_K` (`8`)).

Fails `Error.InvalidParameter` if `rank_error` is `NaN`, outside `(0.0, 1.0)`, or requires
`k > 65535`.

</div>

<div class="ref-item" id="sketch-KllView"><a class="ref-name" href="#sketch-KllView">sketch.KllView</a><a class="ref-of" href="#of-sketch-KllView">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/kll.blood#L88" target="_blank" rel="noopener" title="sketch.KllView on GitHub">pkg/sketch/kll.blood ↗</a></div>

```blood sig
pub struct sketch.KllView
```

Precomputed sorted weighted view of a `Kll` sketch for fast repeated quantile/rank queries.

<div class="ref-members" id="of-sketch-KllView">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="sketch-KllView-cdf" data-of="sketch.KllView"><a class="ref-name" href="#sketch-KllView-cdf">sketch.KllView.cdf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/kll.blood#L871" target="_blank" rel="noopener" title="sketch.KllView.cdf on GitHub">pkg/sketch/kll.blood ↗</a></div>

```blood sig
pub fn sketch.KllView.cdf(v: KllView, split_points: [f64], kind: RankKind) -> Vec<f64> fails { Error }
```

Computes the cumulative distribution function at strictly increasing `split_points`,
returning `split_points.len + 1` values (ending with `1.0`).

<div class="ref-item" id="sketch-KllView-count" data-of="sketch.KllView"><a class="ref-name" href="#sketch-KllView-count">sketch.KllView.count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/kll.blood#L832" target="_blank" rel="noopener" title="sketch.KllView.count on GitHub">pkg/sketch/kll.blood ↗</a></div>

```blood sig
pub fn sketch.KllView.count(v: KllView) -> u64
```

<div class="ref-item" id="sketch-KllView-is_empty" data-of="sketch.KllView"><a class="ref-name" href="#sketch-KllView-is_empty">sketch.KllView.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/kll.blood#L829" target="_blank" rel="noopener" title="sketch.KllView.is_empty on GitHub">pkg/sketch/kll.blood ↗</a></div>

```blood sig
pub fn sketch.KllView.is_empty(v: KllView) -> bool
```

<div class="ref-item" id="sketch-KllView-pmf" data-of="sketch.KllView"><a class="ref-name" href="#sketch-KllView-pmf">sketch.KllView.pmf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/kll.blood#L890" target="_blank" rel="noopener" title="sketch.KllView.pmf on GitHub">pkg/sketch/kll.blood ↗</a></div>

```blood sig
pub fn sketch.KllView.pmf(v: KllView, split_points: [f64], kind: RankKind) -> Vec<f64> fails { Error }
```

Computes the probability mass function across the `split_points.len + 1` bins defined by
strictly increasing `split_points` (entries sum to `1.0`).

<div class="ref-item" id="sketch-KllView-quantile" data-of="sketch.KllView"><a class="ref-name" href="#sketch-KllView-quantile">sketch.KllView.quantile</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/kll.blood#L841" target="_blank" rel="noopener" title="sketch.KllView.quantile on GitHub">pkg/sketch/kll.blood ↗</a></div>

```blood sig
pub fn sketch.KllView.quantile(v: KllView, q: f64) -> f64 fails { Error }
```

Returns the approximate quantile at normalized rank `q` (`0.0 <= q <= 1.0`).

Exact endpoints: `q == 0.0` returns `min_val`, `q == 1.0` returns `max_val`.

<div class="ref-item" id="sketch-KllView-rank" data-of="sketch.KllView"><a class="ref-name" href="#sketch-KllView-rank">sketch.KllView.rank</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/kll.blood#L856" target="_blank" rel="noopener" title="sketch.KllView.rank on GitHub">pkg/sketch/kll.blood ↗</a></div>

```blood sig
pub fn sketch.KllView.rank(v: KllView, value: f64, kind: RankKind) -> f64 fails { Error }
```

Returns the approximate normalized rank in `[0.0, 1.0]` of `value` under `kind`.

<div class="ref-item" id="sketch-KllView-retained_count" data-of="sketch.KllView"><a class="ref-name" href="#sketch-KllView-retained_count">sketch.KllView.retained_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/kll.blood#L835" target="_blank" rel="noopener" title="sketch.KllView.retained_count on GitHub">pkg/sketch/kll.blood ↗</a></div>

```blood sig
pub fn sketch.KllView.retained_count(v: KllView) -> u64
```

</div>


## Enums

<div class="ref-item" id="sketch-Error"><a class="ref-name" href="#sketch-Error">sketch.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/sketch.blood#L13" target="_blank" rel="noopener" title="sketch.Error on GitHub">pkg/sketch/sketch.blood ↗</a></div>

```blood sig
pub enum sketch.Error { InvalidParameter, IncompatibleSketch, FilterFull, EmptySketch, InvalidQuantile, InvalidSplitPoints, MalformedEncoding { at: u64 }, CountOverflow }
```

Typed failure modes shared across all `sketch` data structures and wire codecs.

- `InvalidParameter`: Parameter value is outside its valid domain (e.g. `fpr <= 0.0 || fpr >= 1.0`, `k < 8`, `precision < 4 || precision > 18`).
- `IncompatibleSketch`: Two sketches cannot be combined because their dimensions, seeds, or parameters differ.
- `FilterFull`: Cuckoo filter could not relocate fingerprints within the kick limit; state is unchanged.
- `EmptySketch`: Query requires at least one inserted item (e.g. `Kll.quantile` on an empty sketch).
- `InvalidQuantile`: Quantile rank is outside `[0.0, 1.0]` or is NaN.
- `InvalidSplitPoints`: Split points passed to `cdf` / `pmf` are non-monotonic or contain NaN.
- `MalformedEncoding { at: u64 }`: Serialized byte buffer has an invalid magic/version, truncated payload, trailing bytes, or corrupted header.
- `CountOverflow`: Operation would overflow the sketch's 64-bit observation counter (`u64.MAX`); state is unchanged.

<div class="ref-item" id="sketch-FingerprintBits"><a class="ref-name" href="#sketch-FingerprintBits">sketch.FingerprintBits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/cuckoo.blood#L29" target="_blank" rel="noopener" title="sketch.FingerprintBits on GitHub">pkg/sketch/cuckoo.blood ↗</a></div>

```blood sig
pub enum sketch.FingerprintBits { Bits8, Bits12, Bits16 }
```

Fingerprint bit width per slot (4 slots per bucket).

- `Bits8`: 8-bit fingerprints (~3.0% FPR at 95% load, 4 bytes/bucket).
- `Bits12`: 12-bit fingerprints (~0.20% FPR at 95% load, 6 bytes/bucket).
- `Bits16`: 16-bit fingerprints (~0.012% FPR at 95% load, 8 bytes/bucket).

<div class="ref-item" id="sketch-RankKind"><a class="ref-name" href="#sketch-RankKind">sketch.RankKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/kll.blood#L64" target="_blank" rel="noopener" title="sketch.RankKind on GitHub">pkg/sketch/kll.blood ↗</a></div>

```blood sig
pub enum sketch.RankKind { Inclusive, Exclusive }
```

Rank comparison convention for `Kll.rank`, `Kll.cdf`, and `KllView`.

- `Inclusive`: Fraction of items `<= value` (matches Apache DataSketches `INCLUSIVE`).
- `Exclusive`: Fraction of items `< value` (matches Apache DataSketches `EXCLUSIVE`).


## Functions

<div class="ref-item" id="sketch-hash128_bytes"><a class="ref-name" href="#sketch-hash128_bytes">sketch.hash128_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/sketch.blood#L127" target="_blank" rel="noopener" title="sketch.hash128_bytes on GitHub">pkg/sketch/sketch.blood ↗</a></div>

```blood sig
pub fn sketch.hash128_bytes(data: [u8], seed: u64) -> (u64, u64)
```

Fast, deterministic 128-bit hash `(h1, h2)` of a byte slice under `seed`.

<div class="ref-item" id="sketch-hash128_u64"><a class="ref-name" href="#sketch-hash128_u64">sketch.hash128_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/sketch.blood#L60" target="_blank" rel="noopener" title="sketch.hash128_u64 on GitHub">pkg/sketch/sketch.blood ↗</a></div>

```blood sig
pub fn sketch.hash128_u64(key: u64, seed: u64) -> (u64, u64)
```

Fast, deterministic 128-bit hash `(h1, h2)` of a `u64` key under `seed`.

<div class="ref-item" id="sketch-hash64_bytes"><a class="ref-name" href="#sketch-hash64_bytes">sketch.hash64_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/sketch.blood#L118" target="_blank" rel="noopener" title="sketch.hash64_bytes on GitHub">pkg/sketch/sketch.blood ↗</a></div>

```blood sig
pub fn sketch.hash64_bytes(data: [u8], seed: u64) -> u64
```

Fast, deterministic 64-bit hash of a byte slice under `seed`.

<div class="ref-item" id="sketch-hash64_u64"><a class="ref-name" href="#sketch-hash64_u64">sketch.hash64_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/sketch.blood#L52" target="_blank" rel="noopener" title="sketch.hash64_u64 on GitHub">pkg/sketch/sketch.blood ↗</a></div>

```blood sig
pub fn sketch.hash64_u64(key: u64, seed: u64) -> u64
```

Fast, deterministic 64-bit hash of a `u64` key under `seed` with full avalanche.


## Constants

<div class="ref-item" id="sketch-HLL_MAX_PRECISION"><a class="ref-name" href="#sketch-HLL_MAX_PRECISION">sketch.HLL_MAX_PRECISION</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/hll.blood#L23" target="_blank" rel="noopener" title="sketch.HLL_MAX_PRECISION on GitHub">pkg/sketch/hll.blood ↗</a></div>

```blood sig
pub const sketch.HLL_MAX_PRECISION: u8
```

<div class="ref-item" id="sketch-HLL_MIN_PRECISION"><a class="ref-name" href="#sketch-HLL_MIN_PRECISION">sketch.HLL_MIN_PRECISION</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/hll.blood#L22" target="_blank" rel="noopener" title="sketch.HLL_MIN_PRECISION on GitHub">pkg/sketch/hll.blood ↗</a></div>

```blood sig
pub const sketch.HLL_MIN_PRECISION: u8
```

<div class="ref-item" id="sketch-KLL_DEFAULT_K"><a class="ref-name" href="#sketch-KLL_DEFAULT_K">sketch.KLL_DEFAULT_K</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/kll.blood#L21" target="_blank" rel="noopener" title="sketch.KLL_DEFAULT_K on GitHub">pkg/sketch/kll.blood ↗</a></div>

```blood sig
pub const sketch.KLL_DEFAULT_K: u16
```

<div class="ref-item" id="sketch-KLL_MIN_K"><a class="ref-name" href="#sketch-KLL_MIN_K">sketch.KLL_MIN_K</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/kll.blood#L20" target="_blank" rel="noopener" title="sketch.KLL_MIN_K on GitHub">pkg/sketch/kll.blood ↗</a></div>

```blood sig
pub const sketch.KLL_MIN_K: u16
```


## Trait implementations

<p class="ref-impls"><code id="sketch-Eq_for_Error">Eq for sketch.Error</code> <code id="sketch-Eq_for_FingerprintBits">Eq for sketch.FingerprintBits</code> <code id="sketch-Eq_for_RankKind">Eq for sketch.RankKind</code> <code id="sketch-Show_for_Error">Show for sketch.Error</code> <code id="sketch-Show_for_FingerprintBits">Show for sketch.FingerprintBits</code> <code id="sketch-Show_for_RankKind">Show for sketch.RankKind</code></p>


## Files

| File | Items |
|---|---|
| [pkg/sketch/bloom.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/bloom.blood) | 22 |
| [pkg/sketch/count_min.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/count_min.blood) | 24 |
| [pkg/sketch/cuckoo.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/cuckoo.blood) | 24 |
| [pkg/sketch/hll.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/hll.blood) | 21 |
| [pkg/sketch/kll.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/kll.blood) | 36 |
| [pkg/sketch/sketch.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/sketch/sketch.blood) | 5 |

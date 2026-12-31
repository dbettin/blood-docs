---
title: std/hash_fast
description: FNV, CRC-32 hardware paths and the Hasher trait.
---

`std/hash_fast` has 24 public items in blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Traits

<div class="ref-item" id="std-hash-Hasher"><a class="ref-name" href="#std-hash-Hasher">std.hash.Hasher</a><a class="ref-of" href="#of-std-hash-Hasher">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/hash_fast.blood#L318" target="_blank" rel="noopener" title="std.hash.Hasher on GitHub">std/hash_fast.blood ↗</a></div>

```blood sig
pub trait std.hash.Hasher
```

A 64-bit byte-stream hash: `update` adds bytes any number of times, `finish` reads the digest of
everything written so far and leaves the hasher as it was. A table finishes one key at a time,
so what it takes is a hasher it can hand a key's parts to, and the choice between a fast one
(`WyHash`) and a plain one (`Fnv64`) belongs at the call site rather than in the table.

<div class="ref-members" id="of-std-hash-Hasher">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-hash-Hasher-finish" data-of="std.hash.Hasher"><a class="ref-name" href="#std-hash-Hasher-finish">std.hash.Hasher.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/hash_fast.blood#L320" target="_blank" rel="noopener" title="std.hash.Hasher.finish on GitHub">std/hash_fast.blood ↗</a></div>

```blood sig
fn std.hash.Hasher.finish(h: Self) -> u64
```

<div class="ref-item" id="std-hash-Hasher-update" data-of="std.hash.Hasher"><a class="ref-name" href="#std-hash-Hasher-update">std.hash.Hasher.update</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/hash_fast.blood#L319" target="_blank" rel="noopener" title="std.hash.Hasher.update on GitHub">std/hash_fast.blood ↗</a></div>

```blood sig
fn std.hash.Hasher.update(mut h: Self, bytes: [u8])
```

</div>


## Structs

<div class="ref-item" id="std-hash-Fnv64"><a class="ref-name" href="#std-hash-Fnv64">std.hash.Fnv64</a><a class="ref-of" href="#of-std-hash-Fnv64">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/hash_fast.blood#L326" target="_blank" rel="noopener" title="std.hash.Fnv64 on GitHub">std/hash_fast.blood ↗</a></div>

```blood sig
pub struct std.hash.Fnv64 { h: u64 }
```

FNV-1a as a hasher: `write` continues the hash, so `finish` is what `fnv1a` answers for the
same bytes and a table that stores FNV-1a digests keeps finding them.

<div class="ref-members" id="of-std-hash-Fnv64">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-hash-Fnv64-finish" data-of="std.hash.Fnv64"><a class="ref-name" href="#std-hash-Fnv64-finish">std.hash.Fnv64.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/hash_fast.blood#L343" target="_blank" rel="noopener" title="std.hash.Fnv64.finish on GitHub">std/hash_fast.blood ↗</a></div>

```blood sig
pub fn std.hash.Fnv64.finish(h: std.hash.Fnv64) -> u64
```

The digest of everything written: this hasher and `std.hash.fnv1a` agree.

<div class="ref-item" id="std-hash-Fnv64-new" data-of="std.hash.Fnv64"><a class="ref-name" href="#std-hash-Fnv64-new">std.hash.Fnv64.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/hash_fast.blood#L331" target="_blank" rel="noopener" title="std.hash.Fnv64.new on GitHub">std/hash_fast.blood ↗</a></div>

```blood sig
pub fn std.hash.Fnv64.new() -> std.hash.Fnv64
```

<div class="ref-item" id="std-hash-Fnv64-update" data-of="std.hash.Fnv64"><a class="ref-name" href="#std-hash-Fnv64-update">std.hash.Fnv64.update</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/hash_fast.blood#L337" target="_blank" rel="noopener" title="std.hash.Fnv64.update on GitHub">std/hash_fast.blood ↗</a></div>

```blood sig
pub fn std.hash.Fnv64.update(mut h: std.hash.Fnv64, bytes: [u8])
```

Adds `bytes` to the hash in progress.

</div>

<div class="ref-item" id="std-hash-WyHash"><a class="ref-name" href="#std-hash-WyHash">std.hash.WyHash</a><a class="ref-of" href="#of-std-hash-WyHash">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/hash_fast.blood#L382" target="_blank" rel="noopener" title="std.hash.WyHash on GitHub">std/hash_fast.blood ↗</a></div>

```blood sig
pub struct std.hash.WyHash { acc: u64, word: u64, n: u64, len: u64 }
```

wyhash, streaming: one multiply-fold per eight bytes, the bytes that do not fill a word kept
for `finish`, and the total length folded in at the end so a trailing zero stays part of the
key. This is wyhash's mixing core, not its one-shot function — the reference hashes a whole key
in one call and has no streaming form — so it is this library's own fast 64-bit hash, not
byte-equal to the reference's digest. Not for input an attacker picks.

<div class="ref-members" id="of-std-hash-WyHash">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-hash-WyHash-finish" data-of="std.hash.WyHash"><a class="ref-name" href="#std-hash-WyHash-finish">std.hash.WyHash.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/hash_fast.blood#L402" target="_blank" rel="noopener" title="std.hash.WyHash.finish on GitHub">std/hash_fast.blood ↗</a></div>

```blood sig
pub fn std.hash.WyHash.finish(h: std.hash.WyHash) -> u64
```

The digest of everything written: this hasher and `std.hash.wyhash` agree.

<div class="ref-item" id="std-hash-WyHash-new" data-of="std.hash.WyHash"><a class="ref-name" href="#std-hash-WyHash-new">std.hash.WyHash.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/hash_fast.blood#L390" target="_blank" rel="noopener" title="std.hash.WyHash.new on GitHub">std/hash_fast.blood ↗</a></div>

```blood sig
pub fn std.hash.WyHash.new(seed: u64) -> std.hash.WyHash
```

<div class="ref-item" id="std-hash-WyHash-update" data-of="std.hash.WyHash"><a class="ref-name" href="#std-hash-WyHash-update">std.hash.WyHash.update</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/hash_fast.blood#L396" target="_blank" rel="noopener" title="std.hash.WyHash.update on GitHub">std/hash_fast.blood ↗</a></div>

```blood sig
pub fn std.hash.WyHash.update(mut h: std.hash.WyHash, bytes: [u8])
```

Adds `bytes` to the hash in progress.

</div>


## Functions

<div class="ref-item" id="std-crc32_ieee_update"><a class="ref-name" href="#std-crc32_ieee_update">std.crc32_ieee_update</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/hash_fast.blood#L110" target="_blank" rel="noopener" title="std.crc32_ieee_update on GitHub">std/hash_fast.blood ↗</a></div>

```blood sig
fn std.crc32_ieee_update(crc: u32, d: [u8]) -> u32
```

The hardware CRC-32 update: takes and returns a finished CRC, like [`std.hash.crc32_from`](std-hash_fast.html#std-hash-crc32_from).

<div class="ref-item" id="std-hash-crc32"><a class="ref-name" href="#std-hash-crc32">std.hash.crc32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/hash_fast.blood#L59" target="_blank" rel="noopener" title="std.hash.crc32 on GitHub">std/hash_fast.blood ↗</a></div>

```blood sig
pub fn std.hash.crc32(d: [u8]) -> u32
```

The CRC-32 of gzip, PNG and zip (polynomial 0xEDB88320, reflected): `crc32` of the ASCII bytes
`123456789` is `0xcbf43926`.

<div class="ref-item" id="std-hash-crc32_from"><a class="ref-name" href="#std-hash-crc32_from">std.hash.crc32_from</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/hash_fast.blood#L71" target="_blank" rel="noopener" title="std.hash.crc32_from on GitHub">std/hash_fast.blood ↗</a></div>

```blood sig
pub fn std.hash.crc32_from(crc: u32, d: [u8]) -> u32
```

Continues a CRC-32: `crc32_from(crc32(a), b)` is the `crc32` of `a` followed by `b`.
Native builds take `@intrinsic("crc32_ieee_update")`: 128-bit carry-less folding with an
overlapping final 16-byte fold for 1..15 byte tails and Barrett reduction from 32 bytes up
(`pclmulqdq` behind a cached CPUID probe on x86-64, `pmull` on AArch64, direct on Apple silicon
and probed once on Linux and Windows). Inputs shorter than 32 bytes take `crc32_short_from`
(slicing-by-8 over `CRC32_T[0..8]`), staying below the intrinsic call and reduction crossover.
Wasm keeps [`std.hash.crc32_tables_from`](std-hash_fast.html#std-hash-crc32_tables_from).

<div class="ref-item" id="std-hash-crc32_tables_from"><a class="ref-name" href="#std-hash-crc32_tables_from">std.hash.crc32_tables_from</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/hash_fast.blood#L116" target="_blank" rel="noopener" title="std.hash.crc32_tables_from on GitHub">std/hash_fast.blood ↗</a></div>

```blood sig
fn std.hash.crc32_tables_from(crc: u32, d: [u8]) -> u32
```

The software CRC-32 that Wasm runs and the tests check on every target: inputs of at least
4 KiB run 4-way parallel slicing-by-8 across 1024-byte lanes (reusing `CRC32_T[0..8]` and
combining via precomputed GF(2) shift tables `M^8192`) to break the serial XOR dependency
chain, then finish the tail with slice-by-16.

<div class="ref-item" id="std-hash-fnv1a"><a class="ref-name" href="#std-hash-fnv1a">std.hash.fnv1a</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/hash_fast.blood#L11" target="_blank" rel="noopener" title="std.hash.fnv1a on GitHub">std/hash_fast.blood ↗</a></div>

```blood sig
pub fn std.hash.fnv1a(d: [u8]) -> u64
```

<div class="ref-item" id="std-hash-fnv1a_from"><a class="ref-name" href="#std-hash-fnv1a_from">std.hash.fnv1a_from</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/hash_fast.blood#L17" target="_blank" rel="noopener" title="std.hash.fnv1a_from on GitHub">std/hash_fast.blood ↗</a></div>

```blood sig
pub fn std.hash.fnv1a_from(start: u64, d: [u8]) -> u64
```

Continues an FNV-1a hash: `fnv1a_from(fnv1a(a), b)` is `fnv1a` of `a` followed by `b`, so a key
made of several parts hashes without being joined first.

<div class="ref-item" id="std-hash-fnv1a32"><a class="ref-name" href="#std-hash-fnv1a32">std.hash.fnv1a32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/hash_fast.blood#L33" target="_blank" rel="noopener" title="std.hash.fnv1a32 on GitHub">std/hash_fast.blood ↗</a></div>

```blood sig
pub fn std.hash.fnv1a32(d: [u8]) -> u32
```

FNV-1a, 32 bits, over the bytes of `d`: starts from [`std.hash.FNV32_BASIS`](std-hash_fast.html#std-hash-FNV32_BASIS) and mixes each
byte with [`std.hash.FNV32_PRIME`](std-hash_fast.html#std-hash-FNV32_PRIME).

<div class="ref-item" id="std-hash-fnv1a32_from"><a class="ref-name" href="#std-hash-fnv1a32_from">std.hash.fnv1a32_from</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/hash_fast.blood#L39" target="_blank" rel="noopener" title="std.hash.fnv1a32_from on GitHub">std/hash_fast.blood ↗</a></div>

```blood sig
pub fn std.hash.fnv1a32_from(start: u32, d: [u8]) -> u32
```

Continues a 32-bit FNV-1a hash: `fnv1a32_from(fnv1a32(a), b)` is `fnv1a32` of `a` followed
by `b`, so a key made of several parts hashes without being joined first.

<div class="ref-item" id="std-hash-mix64"><a class="ref-name" href="#std-hash-mix64">std.hash.mix64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/hash_fast.blood#L50" target="_blank" rel="noopener" title="std.hash.mix64 on GitHub">std/hash_fast.blood ↗</a></div>

```blood sig
pub fn std.hash.mix64(x: u64) -> u64
```

Scrambles a word so every input bit reaches every output bit (MurmurHash3's finisher): hashes
an integer key, or finishes a weaker hash before its low bits index a table. `mix64(0)` is 0.

<div class="ref-item" id="std-hash-wyhash"><a class="ref-name" href="#std-hash-wyhash">std.hash.wyhash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/hash_fast.blood#L492" target="_blank" rel="noopener" title="std.hash.wyhash on GitHub">std/hash_fast.blood ↗</a></div>

```blood sig
pub fn std.hash.wyhash(bytes: [u8], seed: u64) -> u64
```

The fast 64-bit hash of `bytes` under `seed`, direct one-shot path bit-identical to `WyHash`.

Like `WyHash`, this uses `wymix` and the original wyhash final4 secret words, not the upstream
one-shot algorithm: it folds 8-byte little-endian words in order, then finishes with its own
length and tail mix. Its digests differ from upstream wyhash and other libraries, so treat them
as specific to Blood. Non-cryptographic; do not use on untrusted input.

<div class="ref-item" id="std-hash-wymix"><a class="ref-name" href="#std-hash-wymix">std.hash.wymix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/hash_fast.blood#L364" target="_blank" rel="noopener" title="std.hash.wymix on GitHub">std/hash_fast.blood ↗</a></div>

```blood sig
pub fn std.hash.wymix(a: u64, b: u64) -> u64
```

`wymix(a, b)`: the low and high halves of the 64×64 product, xored. One multiply spreads both
operands over every output bit, and it is what each of wyhash's steps is made of.

Note that `wymix(0, 0) == 0` (and `wymix(a, 0) == 0` for any `a`), so callers mixing potentially
zero inputs should XOR in a non-zero salt first.


## Constants

<div class="ref-item" id="std-hash-FNV32_BASIS"><a class="ref-name" href="#std-hash-FNV32_BASIS">std.hash.FNV32_BASIS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/hash_fast.blood#L26" target="_blank" rel="noopener" title="std.hash.FNV32_BASIS on GitHub">std/hash_fast.blood ↗</a></div>

```blood sig
pub const std.hash.FNV32_BASIS: u32
```

32-bit FNV-1a offset basis (`0x811c_9dc5`).

<div class="ref-item" id="std-hash-FNV32_PRIME"><a class="ref-name" href="#std-hash-FNV32_PRIME">std.hash.FNV32_PRIME</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/hash_fast.blood#L28" target="_blank" rel="noopener" title="std.hash.FNV32_PRIME on GitHub">std/hash_fast.blood ↗</a></div>

```blood sig
pub const std.hash.FNV32_PRIME: u32
```

32-bit FNV-1a prime (`0x0100_0193`).


## Trait implementations

<p class="ref-impls"><code id="std-hash_Hasher_for_hash_Fnv64">std.hash.Hasher for std.hash.Fnv64</code> <code id="std-hash_Hasher_for_hash_WyHash">std.hash.Hasher for std.hash.WyHash</code></p>


## Files

| File | Items |
|---|---|
| [std/hash_fast.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/hash_fast.blood) | 24 |

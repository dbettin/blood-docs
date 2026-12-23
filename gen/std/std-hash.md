---
title: std/hash
description: BLAKE3 (unaudited), XXH64 and CRC-32C. 29 public items, generated from blood's own signatures and doc comments.
---

Generated with `blood map --sig --docs` from blood 0.0.19. Parameters borrow unless the signature says `mut` or `move`. Look one up offline with `blood show --docs NAME`.

| File | Items |
|---|---|
| [std/hash.blood](#std-hash-blood) | 29 |

## std/hash.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-hash-Blake3"><a class="ref-name" href="#std-hash-Blake3">std.hash.Blake3</a></div>

```blood sig
pub struct std.hash.Blake3
```

A BLAKE3 hash in progress.

<div class="ref-item" id="std-hash-Xxh64"><a class="ref-name" href="#std-hash-Xxh64">std.hash.Xxh64</a></div>

```blood sig
pub struct std.hash.Xxh64
```

Streaming 64-bit xxHash (`XXH64`).

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-hash-BLAKE3_CHUNK_LEN"><a class="ref-name" href="#std-hash-BLAKE3_CHUNK_LEN">std.hash.BLAKE3_CHUNK_LEN</a></div>

```blood sig
pub const std.hash.BLAKE3_CHUNK_LEN: u64
```

Bytes in one BLAKE3 chunk (1,024), the unit for [`std.hash.blake3_chunk_cv`](std-hash.html#std-hash-blake3_chunk_cv) and [`std.hash.blake3_subtree_cv`](std-hash.html#std-hash-blake3_subtree_cv).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-hash-blake3"><a class="ref-name" href="#std-hash-blake3">std.hash.blake3</a></div>

```blood sig
pub fn std.hash.blake3(bytes: [u8]) -> [u8; 32]
```

<div class="ref-item" id="std-hash-blake3_chunk_cv"><a class="ref-name" href="#std-hash-blake3_chunk_cv">std.hash.blake3_chunk_cv</a></div>

```blood sig
pub fn std.hash.blake3_chunk_cv(bytes: [u8], counter: u64) -> [u32; 8] requires bytes.len <= BLAKE3_CHUNK_LEN
```

Non-root chaining value of a single plain BLAKE3 chunk (`0..=BLAKE3_CHUNK_LEN` bytes) at chunk index `counter`.

<div class="ref-item" id="std-hash-blake3_derive_key"><a class="ref-name" href="#std-hash-blake3_derive_key">std.hash.blake3_derive_key</a></div>

```blood sig
pub fn std.hash.blake3_derive_key(context: str, material: [u8]) -> [u8; 32]
```

A 32-byte key derived from `material` for `context` (see `Blake3.derive_key`).

<div class="ref-item" id="std-hash-blake3_keyed"><a class="ref-name" href="#std-hash-blake3_keyed">std.hash.blake3_keyed</a></div>

```blood sig
pub fn std.hash.blake3_keyed(key: [u8; 32], bytes: [u8]) -> [u8; 32]
```

<div class="ref-item" id="std-hash-blake3_parent_cv"><a class="ref-name" href="#std-hash-blake3_parent_cv">std.hash.blake3_parent_cv</a></div>

```blood sig
pub fn std.hash.blake3_parent_cv(left: [u32; 8], right: [u32; 8]) -> [u32; 8]
```

Non-root parent chaining value merging two sibling plain BLAKE3 subtree chaining values.

<div class="ref-item" id="std-hash-blake3_parent_root"><a class="ref-name" href="#std-hash-blake3_parent_root">std.hash.blake3_parent_root</a></div>

```blood sig
pub fn std.hash.blake3_parent_root(left: [u32; 8], right: [u32; 8]) -> [u8; 32]
```

Final 32-byte plain BLAKE3 root digest for a tree whose two top-level subtrees have chaining values `left` and `right` (applies `PARENT | ROOT`).

<div class="ref-item" id="std-hash-blake3_subtree_cv"><a class="ref-name" href="#std-hash-blake3_subtree_cv">std.hash.blake3_subtree_cv</a></div>

```blood sig
pub fn std.hash.blake3_subtree_cv(bytes: [u8], counter: u64) -> [u32; 8] requires bytes.len >= BLAKE3_CHUNK_LEN && (bytes.len & (BLAKE3_CHUNK_LEN - 1u64)) == 0u64 && ((bytes.len >> 10u64) & ((bytes.len >> 10u64) - 1u64)) == 0u64 && (counter & ((bytes.len >> 10u64) - 1u64)) == 0u64
```

Non-root chaining value of a complete plain BLAKE3 subtree of `2^k` full 1,024-byte chunks starting at chunk index `counter` (aligned to `2^k`), using the native SIMD kernels (or 4-wide SIMD on `wasm32`).

<div class="ref-item" id="std-hash-blake3_tag"><a class="ref-name" href="#std-hash-blake3_tag">std.hash.blake3_tag</a></div>

```blood sig
fn std.hash.blake3_tag(key: [u32; 8], a: u64, b: u64, c: u64, e: u64) -> (u64, u64)
```

First two words of the derived key for four little-endian input words.

<div class="ref-item" id="std-hash-Blake3-derive_key"><a class="ref-name" href="#std-hash-Blake3-derive_key">std.hash.Blake3.derive_key</a></div>

```blood sig
pub fn std.hash.Blake3.derive_key(context: str) -> std.hash.Blake3
```

The key derivation function.

<div class="ref-item" id="std-hash-Blake3-derive_key_from_cv"><a class="ref-name" href="#std-hash-Blake3-derive_key_from_cv">std.hash.Blake3.derive_key_from_cv</a></div>

```blood sig
pub fn std.hash.Blake3.derive_key_from_cv(cv: [u32; 8]) -> std.hash.Blake3
```

A `derive_key` hasher initialized from a precomputed 8-word context chaining value (such as one folded at compile time with [`std.hash.derive_key_cv_short`](std-hash.html#std-hash-derive_key_cv_short)).

<div class="ref-item" id="std-hash-Blake3-finish"><a class="ref-name" href="#std-hash-Blake3-finish">std.hash.Blake3.finish</a></div>

```blood sig
pub fn std.hash.Blake3.finish(h: std.hash.Blake3) -> [u8; 32]
```

<div class="ref-item" id="std-hash-Blake3-finish_into"><a class="ref-name" href="#std-hash-Blake3-finish_into">std.hash.Blake3.finish_into</a></div>

```blood sig
pub fn std.hash.Blake3.finish_into(h: std.hash.Blake3, mut out: [u8])
```

Extended output: fills all of `out`, whose first 32 bytes are `finish`'s.

<div class="ref-item" id="std-hash-Blake3-keyed"><a class="ref-name" href="#std-hash-Blake3-keyed">std.hash.Blake3.keyed</a></div>

```blood sig
pub fn std.hash.Blake3.keyed(key: [u8; 32]) -> std.hash.Blake3
```

The keyed hash function: a MAC or a PRF under a 32-byte key.

<div class="ref-item" id="std-hash-Blake3-new"><a class="ref-name" href="#std-hash-Blake3-new">std.hash.Blake3.new</a></div>

```blood sig
pub fn std.hash.Blake3.new() -> std.hash.Blake3
```

The plain hash function.

<div class="ref-item" id="std-hash-Blake3-push_subtree_cv"><a class="ref-name" href="#std-hash-Blake3-push_subtree_cv">std.hash.Blake3.push_subtree_cv</a></div>

```blood sig
pub fn std.hash.Blake3.push_subtree_cv(mut h: std.hash.Blake3, cv: [u32; 8], shift: u64) requires h.blocks == 0 && h.block_len == 0 && shift < 54 && (h.chunks & ((1u64 << shift) - 1u64)) == 0 && h.chunks < (1u64 << 54) - (1u64 << shift)
```

Pushes the non-root chaining value `cv` of a complete `2^shift`-chunk subtree onto `h`.

<div class="ref-item" id="std-hash-Blake3-reset"><a class="ref-name" href="#std-hash-Blake3-reset">std.hash.Blake3.reset</a></div>

```blood sig
pub fn std.hash.Blake3.reset(mut h: std.hash.Blake3)
```

Resets `h` to its initial empty state (preserving its plain, keyed, or `derive_key` mode) without re-running key derivation or zeroing the unused subtree stack.

<div class="ref-item" id="std-hash-Blake3-update"><a class="ref-name" href="#std-hash-Blake3-update">std.hash.Blake3.update</a></div>

```blood sig
pub fn std.hash.Blake3.update(mut h: std.hash.Blake3, bytes: [u8])
```

Adds `bytes`: on wasm32 every >= 4-chunk batch goes through the 128-bit `compress_4chunks`; elsewhere 16-chunk, 8-chunk and 4-chunk parallel batches (with 16-wide transposed parent merges for any power-of-two batch alignment); then single chunks, then whole blocks; only the tail (under 64 bytes) is copied into `h.block`.

<div class="ref-item" id="std-hash-Blake3-volatile_zero"><a class="ref-name" href="#std-hash-Blake3-volatile_zero">std.hash.Blake3.volatile_zero</a></div>

```blood sig
pub fn std.hash.Blake3.volatile_zero(mut h: std.hash.Blake3)
```

Overwrites every field of `h` (including `key`, `cv`, `block`, all 54 `stack` slots past `depth`, and every flag and counter) with zeros in place so the optimizer cannot eliminate the wipe as a dead store.

<div class="ref-item" id="std-hash-crc32c"><a class="ref-name" href="#std-hash-crc32c">std.hash.crc32c</a></div>

```blood sig
pub fn std.hash.crc32c(d: [u8]) -> u32
```

CRC-32C (Castagnoli, reflected polynomial `0x82f6_3b78`, initial `0xffff_ffff`, final XOR `0xffff_ffff`) used by SCTP and iSCSI (RFC 3720 / RFC 4960): `crc32c("123456789")` is `0xe306_9283`.

<div class="ref-item" id="std-hash-crc32c_from"><a class="ref-name" href="#std-hash-crc32c_from">std.hash.crc32c_from</a></div>

```blood sig
pub fn std.hash.crc32c_from(crc: u32, d: [u8]) -> u32
```

Continues a CRC-32C checksum via 4-way parallel slicing-by-8 (`4x1024` and `4x64`), slicing-by-16, and a straight-line 0..15-byte tail: `crc32c_from(crc32c(a), b)` is `crc32c` of `a` followed by `b`, matching [`std.hash.crc32_from`](std-hash_fast.html#std-hash-crc32_from).

<div class="ref-item" id="std-hash-derive_key_cv"><a class="ref-name" href="#std-hash-derive_key_cv">std.hash.derive_key_cv</a></div>

```blood sig
fn std.hash.derive_key_cv(context: [u8]) -> [u32; 8]
```

<div class="ref-item" id="std-hash-derive_key_cv_short"><a class="ref-name" href="#std-hash-derive_key_cv_short">std.hash.derive_key_cv_short</a></div>

```blood sig
pub fn derive_key_cv_short(context: [u8]) -> [u32; 8] requires context.len <= BLOCK_LEN
```

Single-block (`context.len <= 64`) BLAKE3 derive-key chaining value.

<div class="ref-item" id="std-hash-xxh64"><a class="ref-name" href="#std-hash-xxh64">std.hash.xxh64</a></div>

```blood sig
pub fn std.hash.xxh64(data: [u8], seed: u64) -> u64
```

One-shot 64-bit xxHash (`XXH64`) over `data` with `seed`.

<div class="ref-item" id="std-hash-Xxh64-finish"><a class="ref-name" href="#std-hash-Xxh64-finish">std.hash.Xxh64.finish</a></div>

```blood sig
pub fn std.hash.Xxh64.finish(h: std.hash.Xxh64) -> u64
```

<div class="ref-item" id="std-hash-Xxh64-new"><a class="ref-name" href="#std-hash-Xxh64-new">std.hash.Xxh64.new</a></div>

```blood sig
pub fn std.hash.Xxh64.new(seed: u64) -> std.hash.Xxh64
```

<div class="ref-item" id="std-hash-Xxh64-update"><a class="ref-name" href="#std-hash-Xxh64-update">std.hash.Xxh64.update</a></div>

```blood sig
pub fn std.hash.Xxh64.update(mut h: std.hash.Xxh64, data: [u8])
```


---
title: std/hash
description: BLAKE3 (unaudited), XXH64 and CRC-32C.
---

`std/hash` has 29 public items in blood 0.0.24. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="std-hash-Blake3"><a class="ref-name" href="#std-hash-Blake3">std.hash.Blake3</a><a class="ref-of" href="#of-std-hash-Blake3">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/hash.blood#L1052" target="_blank" rel="noopener" title="std.hash.Blake3 on GitHub">std/hash.blood ↗</a></div>

```blood sig
pub struct std.hash.Blake3
```

A BLAKE3 hash in progress. `update` adds input any number of times; `finish` and
`finish_into` read the hash of everything added so far and leave the hasher as it was.

The current chunk is `cv` after `blocks` compressed blocks, and `block[0..block_len]` waits
for the next block. A full block is compressed only once more input follows it, since the
last block of all is the root's. `stack[0..depth]` holds the chaining values of the complete
subtrees to the left: 54 of them hold 2^54 chunks, the 2^64 bytes the counter can count.

<div class="ref-members" id="of-std-hash-Blake3">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-hash-Blake3-derive_key" data-of="std.hash.Blake3"><a class="ref-name" href="#std-hash-Blake3-derive_key">std.hash.Blake3.derive_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/hash.blood#L1124" target="_blank" rel="noopener" title="std.hash.Blake3.derive_key on GitHub">std/hash.blood ↗</a></div>

```blood sig
pub fn std.hash.Blake3.derive_key(context: str) -> std.hash.Blake3
```

The key derivation function. The context should be hardcoded, globally unique and
application-specific, such as `"blood 2026-11-09 def hash"`; the key material goes in through
`update`.

<div class="ref-item" id="std-hash-Blake3-derive_key_from_cv" data-of="std.hash.Blake3"><a class="ref-name" href="#std-hash-Blake3-derive_key_from_cv">std.hash.Blake3.derive_key_from_cv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/hash.blood#L1132" target="_blank" rel="noopener" title="std.hash.Blake3.derive_key_from_cv on GitHub">std/hash.blood ↗</a></div>

```blood sig
pub fn std.hash.Blake3.derive_key_from_cv(cv: [u32; 8]) -> std.hash.Blake3
```

A `derive_key` hasher initialized from a precomputed 8-word context chaining value (such as one
folded at compile time with [`std.hash.derive_key_cv_short`](std-hash.html#std-hash-derive_key_cv_short)). Uses BLAKE3's
`DERIVE_KEY_MATERIAL` flag; for a keyed MAC under a 32-byte key, use [`std.hash.Blake3.keyed`](std-hash.html#std-hash-Blake3-keyed).

<div class="ref-item" id="std-hash-Blake3-finish" data-of="std.hash.Blake3"><a class="ref-name" href="#std-hash-Blake3-finish">std.hash.Blake3.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/hash.blood#L1603" target="_blank" rel="noopener" title="std.hash.Blake3.finish on GitHub">std/hash.blood ↗</a></div>

```blood sig
pub fn std.hash.Blake3.finish(h: std.hash.Blake3) -> [u8; 32]
```

<div class="ref-item" id="std-hash-Blake3-finish_into" data-of="std.hash.Blake3"><a class="ref-name" href="#std-hash-Blake3-finish_into">std.hash.Blake3.finish_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/hash.blood#L1611" target="_blank" rel="noopener" title="std.hash.Blake3.finish_into on GitHub">std/hash.blood ↗</a></div>

```blood sig
pub fn std.hash.Blake3.finish_into(h: std.hash.Blake3, mut out: [u8])
```

Extended output: fills all of `out`, whose first 32 bytes are `finish`'s.

<div class="ref-item" id="std-hash-Blake3-keyed" data-of="std.hash.Blake3"><a class="ref-name" href="#std-hash-Blake3-keyed">std.hash.Blake3.keyed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/hash.blood#L1084" target="_blank" rel="noopener" title="std.hash.Blake3.keyed on GitHub">std/hash.blood ↗</a></div>

```blood sig
pub fn std.hash.Blake3.keyed(key: [u8; 32]) -> std.hash.Blake3
```

The keyed hash function: a MAC or a PRF under a 32-byte key.

<div class="ref-item" id="std-hash-Blake3-new" data-of="std.hash.Blake3"><a class="ref-name" href="#std-hash-Blake3-new">std.hash.Blake3.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/hash.blood#L1079" target="_blank" rel="noopener" title="std.hash.Blake3.new on GitHub">std/hash.blood ↗</a></div>

```blood sig
pub fn std.hash.Blake3.new() -> std.hash.Blake3
```

The plain hash function.

<div class="ref-item" id="std-hash-Blake3-push_subtree_cv" data-of="std.hash.Blake3"><a class="ref-name" href="#std-hash-Blake3-push_subtree_cv">std.hash.Blake3.push_subtree_cv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/hash.blood#L1218" target="_blank" rel="noopener" title="std.hash.Blake3.push_subtree_cv on GitHub">std/hash.blood ↗</a></div>

```blood sig
pub fn std.hash.Blake3.push_subtree_cv(mut h: std.hash.Blake3, cv: [u32; 8], shift: u64) requires h.blocks == 0 && h.block_len == 0 && shift < 54 && (h.chunks & ((1u64 << shift) - 1u64)) == 0 && h.chunks < (1u64 << 54) - (1u64 << shift)
```

Pushes the non-root chaining value `cv` of a complete `2^shift`-chunk subtree onto `h`.
`h` must be aligned to a `2^shift`-chunk boundary with no buffered partial block or chunk,
and at least one trailing byte must follow via [`std.hash.Blake3.update`](std-hash.html#std-hash-Blake3-update) before
[`std.hash.Blake3.finish`](std-hash.html#std-hash-Blake3-finish) so the final chunk carries `ROOT` rather than hashing an extra
trailing empty chunk.

<div class="ref-item" id="std-hash-Blake3-reset" data-of="std.hash.Blake3"><a class="ref-name" href="#std-hash-Blake3-reset">std.hash.Blake3.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/hash.blood#L1139" target="_blank" rel="noopener" title="std.hash.Blake3.reset on GitHub">std/hash.blood ↗</a></div>

```blood sig
pub fn std.hash.Blake3.reset(mut h: std.hash.Blake3)
```

Resets `h` to its initial empty state (preserving its plain, keyed, or `derive_key` mode)
without re-running key derivation or zeroing the unused subtree stack.

<div class="ref-item" id="std-hash-Blake3-update" data-of="std.hash.Blake3"><a class="ref-name" href="#std-hash-Blake3-update">std.hash.Blake3.update</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/hash.blood#L1419" target="_blank" rel="noopener" title="std.hash.Blake3.update on GitHub">std/hash.blood ↗</a></div>

```blood sig
pub fn std.hash.Blake3.update(mut h: std.hash.Blake3, bytes: [u8])
```

Adds `bytes`: on wasm32 every >= 4-chunk batch goes through the 128-bit `compress_4chunks`;
elsewhere 16-chunk, 8-chunk and 4-chunk parallel batches (with 16-wide transposed parent merges
for any power-of-two batch alignment); then single chunks, then whole blocks; only the tail
(under 64 bytes) is copied into `h.block`.

<div class="ref-item" id="std-hash-Blake3-volatile_zero" data-of="std.hash.Blake3"><a class="ref-name" href="#std-hash-Blake3-volatile_zero">std.hash.Blake3.volatile_zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/hash.blood#L1161" target="_blank" rel="noopener" title="std.hash.Blake3.volatile_zero on GitHub">std/hash.blood ↗</a></div>

```blood sig
pub fn std.hash.Blake3.volatile_zero(mut h: std.hash.Blake3)
```

Overwrites every field of `h` (including `key`, `cv`, `block`, all 54 `stack` slots past
`depth`, and every flag and counter) with zeros in place so the optimizer cannot eliminate the
wipe as a dead store. `block` is cleared with [`std.mem.volatile_zero`](std-mem.html#std-mem-volatile_zero); the word and scalar
fields are cleared directly in place and guarded by passing `h`'s address through an opaque
`black_box` (`~{memory}`) barrier (matching `std.crypto`'s `SipKey` wipe, with no byte-offset
arithmetic on BIR-VM cells).

This is not [`std.hash.Blake3.reset`](std-hash.html#std-hash-Blake3-reset): it clears `key` and `flags` too, leaving `h` scrubbed
rather than re-initialized. Construct a new `Blake3` to hash again; calling `volatile_zero`
more than once is safe. One-shot `blake3_keyed` and `blake3_derive_key` wipe their local
`Blake3`/key state before returning (best-effort for CPU registers and backend spill slots).

</div>

<div class="ref-item" id="std-hash-Xxh64"><a class="ref-name" href="#std-hash-Xxh64">std.hash.Xxh64</a><a class="ref-of" href="#of-std-hash-Xxh64">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/hash.blood#L2200" target="_blank" rel="noopener" title="std.hash.Xxh64 on GitHub">std/hash.blood ↗</a></div>

```blood sig
pub struct std.hash.Xxh64 { buf: [u8; 32], .. }
```

Streaming 64-bit xxHash (`XXH64`). `update` absorbs arbitrary byte slices; `finish`
returns the digest of everything added so far without consuming the hasher.

<div class="ref-members" id="of-std-hash-Xxh64">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-hash-Xxh64-finish" data-of="std.hash.Xxh64"><a class="ref-name" href="#std-hash-Xxh64-finish">std.hash.Xxh64.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/hash.blood#L2264" target="_blank" rel="noopener" title="std.hash.Xxh64.finish on GitHub">std/hash.blood ↗</a></div>

```blood sig
pub fn std.hash.Xxh64.finish(h: std.hash.Xxh64) -> u64
```

<div class="ref-item" id="std-hash-Xxh64-new" data-of="std.hash.Xxh64"><a class="ref-name" href="#std-hash-Xxh64-new">std.hash.Xxh64.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/hash.blood#L2213" target="_blank" rel="noopener" title="std.hash.Xxh64.new on GitHub">std/hash.blood ↗</a></div>

```blood sig
pub fn std.hash.Xxh64.new(seed: u64) -> std.hash.Xxh64
```

<div class="ref-item" id="std-hash-Xxh64-update" data-of="std.hash.Xxh64"><a class="ref-name" href="#std-hash-Xxh64-update">std.hash.Xxh64.update</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/hash.blood#L2227" target="_blank" rel="noopener" title="std.hash.Xxh64.update on GitHub">std/hash.blood ↗</a></div>

```blood sig
pub fn std.hash.Xxh64.update(mut h: std.hash.Xxh64, data: [u8])
```

</div>


## Functions

<div class="ref-item" id="std-hash-blake3"><a class="ref-name" href="#std-hash-blake3">std.hash.blake3</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/hash.blood#L1983" target="_blank" rel="noopener" title="std.hash.blake3 on GitHub">std/hash.blood ↗</a></div>

```blood sig
pub fn std.hash.blake3(bytes: [u8]) -> [u8; 32]
```

<div class="ref-item" id="std-hash-blake3_chunk_cv"><a class="ref-name" href="#std-hash-blake3_chunk_cv">std.hash.blake3_chunk_cv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/hash.blood#L1950" target="_blank" rel="noopener" title="std.hash.blake3_chunk_cv on GitHub">std/hash.blood ↗</a></div>

```blood sig
pub fn std.hash.blake3_chunk_cv(bytes: [u8], counter: u64) -> [u32; 8] requires bytes.len <= BLAKE3_CHUNK_LEN
```

Non-root chaining value of a single plain BLAKE3 chunk (`0..=BLAKE3_CHUNK_LEN` bytes) at
chunk index `counter`. For a single-chunk message that is itself the root, call
[`std.hash.blake3`](std-hash.html#std-hash-blake3) instead so the final block carries `ROOT`.

<div class="ref-item" id="std-hash-blake3_derive_key"><a class="ref-name" href="#std-hash-blake3_derive_key">std.hash.blake3_derive_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/hash.blood#L2106" target="_blank" rel="noopener" title="std.hash.blake3_derive_key on GitHub">std/hash.blood ↗</a></div>

```blood sig
pub fn std.hash.blake3_derive_key(context: str, material: [u8]) -> [u8; 32]
```

A 32-byte key derived from `material` for `context` (see `Blake3.derive_key`).

<div class="ref-item" id="std-hash-blake3_keyed"><a class="ref-name" href="#std-hash-blake3_keyed">std.hash.blake3_keyed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/hash.blood#L2080" target="_blank" rel="noopener" title="std.hash.blake3_keyed on GitHub">std/hash.blood ↗</a></div>

```blood sig
pub fn std.hash.blake3_keyed(key: [u8; 32], bytes: [u8]) -> [u8; 32]
```

<div class="ref-item" id="std-hash-blake3_parent_cv"><a class="ref-name" href="#std-hash-blake3_parent_cv">std.hash.blake3_parent_cv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/hash.blood#L1971" target="_blank" rel="noopener" title="std.hash.blake3_parent_cv on GitHub">std/hash.blood ↗</a></div>

```blood sig
pub fn std.hash.blake3_parent_cv(left: [u32; 8], right: [u32; 8]) -> [u32; 8]
```

Non-root parent chaining value merging two sibling plain BLAKE3 subtree chaining values.

<div class="ref-item" id="std-hash-blake3_parent_root"><a class="ref-name" href="#std-hash-blake3_parent_root">std.hash.blake3_parent_root</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/hash.blood#L1978" target="_blank" rel="noopener" title="std.hash.blake3_parent_root on GitHub">std/hash.blood ↗</a></div>

```blood sig
pub fn std.hash.blake3_parent_root(left: [u32; 8], right: [u32; 8]) -> [u8; 32]
```

Final 32-byte plain BLAKE3 root digest for a tree whose two top-level subtrees have chaining
values `left` and `right` (applies `PARENT | ROOT`). For single-chunk inputs
(`<= BLAKE3_CHUNK_LEN` bytes), call [`std.hash.blake3`](std-hash.html#std-hash-blake3) instead.

<div class="ref-item" id="std-hash-blake3_subtree_cv"><a class="ref-name" href="#std-hash-blake3_subtree_cv">std.hash.blake3_subtree_cv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/hash.blood#L1962" target="_blank" rel="noopener" title="std.hash.blake3_subtree_cv on GitHub">std/hash.blood ↗</a></div>

```blood sig
pub fn std.hash.blake3_subtree_cv(bytes: [u8], counter: u64) -> [u32; 8] requires bytes.len >= BLAKE3_CHUNK_LEN && (bytes.len & (BLAKE3_CHUNK_LEN - 1u64)) == 0u64 && ((bytes.len >> 10u64) & ((bytes.len >> 10u64) - 1u64)) == 0u64 && (counter & ((bytes.len >> 10u64) - 1u64)) == 0u64
```

Non-root chaining value of a complete plain BLAKE3 subtree of `2^k` full 1,024-byte chunks
starting at chunk index `counter` (aligned to `2^k`), using the native SIMD kernels (or 4-wide
SIMD on `wasm32`). For a partial or empty chunk, call [`std.hash.blake3_chunk_cv`](std-hash.html#std-hash-blake3_chunk_cv).

<div class="ref-item" id="std-hash-blake3_tag"><a class="ref-name" href="#std-hash-blake3_tag">std.hash.blake3_tag</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/hash.blood#L2094" target="_blank" rel="noopener" title="std.hash.blake3_tag on GitHub">std/hash.blood ↗</a></div>

```blood sig
fn std.hash.blake3_tag(key: [u32; 8], a: u64, b: u64, c: u64, e: u64) -> (u64, u64)
```

First two words of the derived key for four little-endian input words.
Keep fixed-size identities in registers. A known domain and type can
reduce the whole derivation to a pair of constants in the caller.

<div class="ref-item" id="std-hash-crc32c"><a class="ref-name" href="#std-hash-crc32c">std.hash.crc32c</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/hash.blood#L2440" target="_blank" rel="noopener" title="std.hash.crc32c on GitHub">std/hash.blood ↗</a></div>

```blood sig
pub fn std.hash.crc32c(d: [u8]) -> u32
```

CRC-32C (Castagnoli, reflected polynomial `0x82f6_3b78`, initial `0xffff_ffff`, final XOR
`0xffff_ffff`) used by SCTP and iSCSI (RFC 3720 / RFC 4960): `crc32c("123456789")` is
`0xe306_9283`.

<div class="ref-item" id="std-hash-crc32c_from"><a class="ref-name" href="#std-hash-crc32c_from">std.hash.crc32c_from</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/hash.blood#L2448" target="_blank" rel="noopener" title="std.hash.crc32c_from on GitHub">std/hash.blood ↗</a></div>

```blood sig
pub fn std.hash.crc32c_from(crc: u32, d: [u8]) -> u32
```

Continues a CRC-32C checksum via 4-way parallel slicing-by-8 (`4x1024` and `4x64`),
slicing-by-16, and a straight-line 0..15-byte tail: `crc32c_from(crc32c(a), b)` is `crc32c`
of `a` followed by `b`, matching [`std.hash.crc32_from`](std-hash_fast.html#std-hash-crc32_from). Pure Blood, zero heap allocations.

<div class="ref-item" id="std-hash-derive_key_cv"><a class="ref-name" href="#std-hash-derive_key_cv">std.hash.derive_key_cv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/hash.blood#L1113" target="_blank" rel="noopener" title="std.hash.derive_key_cv on GitHub">std/hash.blood ↗</a></div>

```blood sig
fn std.hash.derive_key_cv(context: [u8]) -> [u32; 8]
```

<div class="ref-item" id="std-hash-derive_key_cv_short"><a class="ref-name" href="#std-hash-derive_key_cv_short">std.hash.derive_key_cv_short</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/hash.blood#L1102" target="_blank" rel="noopener" title="std.hash.derive_key_cv_short on GitHub">std/hash.blood ↗</a></div>

```blood sig
pub fn derive_key_cv_short(context: [u8]) -> [u32; 8] requires context.len <= BLOCK_LEN
```

Single-block (`context.len <= 64`) BLAKE3 derive-key chaining value. Kept separate from
`derive_key_cv` so compile-time constants such as `std.hot.BOX_DOMAIN` stay pure without
pulling in the multi-block `Blake3.volatile_zero` (`atomic_addr` barrier) path.

<div class="ref-item" id="std-hash-xxh64"><a class="ref-name" href="#std-hash-xxh64">std.hash.xxh64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/hash.blood#L2284" target="_blank" rel="noopener" title="std.hash.xxh64 on GitHub">std/hash.blood ↗</a></div>

```blood sig
pub fn std.hash.xxh64(data: [u8], seed: u64) -> u64
```

One-shot 64-bit xxHash (`XXH64`) over `data` with `seed`.


## Constants

<div class="ref-item" id="std-hash-BLAKE3_CHUNK_LEN"><a class="ref-name" href="#std-hash-BLAKE3_CHUNK_LEN">std.hash.BLAKE3_CHUNK_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/hash.blood#L38" target="_blank" rel="noopener" title="std.hash.BLAKE3_CHUNK_LEN on GitHub">std/hash.blood ↗</a></div>

```blood sig
pub const std.hash.BLAKE3_CHUNK_LEN: u64
```

Bytes in one BLAKE3 chunk (1,024), the unit for [`std.hash.blake3_chunk_cv`](std-hash.html#std-hash-blake3_chunk_cv) and
[`std.hash.blake3_subtree_cv`](std-hash.html#std-hash-blake3_subtree_cv).


## Files

| File | Items |
|---|---|
| [std/hash.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/hash.blood) | 29 |

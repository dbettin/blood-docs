---
title: std/crypto
description: SHA-1/2/3, BLAKE2, AES-GCM, ChaCha20-Poly1305, Ed25519, X25519, HMAC, HKDF, Argon2. Unaudited.
---

`std/crypto` has 405 public items in blood 0.0.26. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Traits

<div class="ref-item" id="std-crypto-SecretBytes"><a class="ref-name" href="#std-crypto-SecretBytes">std.crypto.SecretBytes</a><a class="ref-of" href="#of-std-crypto-SecretBytes">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/secret.blood#L36" target="_blank" rel="noopener" title="std.crypto.SecretBytes on GitHub">std/crypto/secret.blood ↗</a></div>

```blood sig
pub trait std.crypto.SecretBytes
```

Borrows secret byte material as a read-only `[u8]` slice without copying.

<div class="ref-members" id="of-std-crypto-SecretBytes">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-crypto-SecretBytes-as_secret_bytes" data-of="std.crypto.SecretBytes"><a class="ref-name" href="#std-crypto-SecretBytes-as_secret_bytes">std.crypto.SecretBytes.as_secret_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/secret.blood#L37" target="_blank" rel="noopener" title="std.crypto.SecretBytes.as_secret_bytes on GitHub">std/crypto/secret.blood ↗</a></div>

```blood sig
fn std.crypto.SecretBytes.as_secret_bytes(x: Self) -> [u8] from x
```

</div>

<div class="ref-item" id="std-crypto-SecretStruct"><a class="ref-name" href="#std-crypto-SecretStruct">std.crypto.SecretStruct</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/secret.blood#L48" target="_blank" rel="noopener" title="std.crypto.SecretStruct on GitHub">std/crypto/secret.blood ↗</a></div>

```blood sig
pub trait std.crypto.SecretStruct
```

Opt-in marker trait for user-defined secret structs that may be borrowed through
`Secret.with_secret` and `Secret.with_secret_try`.

Blood's orphan rule prevents downstream code from implementing `SecretStruct` for `std`
`Copy`/`Clone` types (`[u8; N]`, `SipKey`, `Vec<u8>`, `std.bytes.Bytes`, tuples, scalars).
A user struct that implements `SecretStruct` promises it is neither `Copy` nor `Clone` and
keeps any inner `Copy` secret fields `priv`, so callers cannot project and copy them out of
`view T`.

<div class="ref-item" id="std-crypto-Wipe"><a class="ref-name" href="#std-crypto-Wipe">std.crypto.Wipe</a><a class="ref-of" href="#of-std-crypto-Wipe">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/secret.blood#L23" target="_blank" rel="noopener" title="std.crypto.Wipe on GitHub">std/crypto/secret.blood ↗</a></div>

```blood sig
pub trait std.crypto.Wipe
```

Overwrites secret storage in place using DSE-proof volatile or opaque-barrier stores that the
optimizer cannot eliminate as dead stores. `str` isn't `Wipe`: keep secret text in a
`Secret<Vec<u8>>`.

<div class="ref-members" id="of-std-crypto-Wipe">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-crypto-Wipe-wipe_blank" data-of="std.crypto.Wipe"><a class="ref-name" href="#std-crypto-Wipe-wipe_blank">std.crypto.Wipe.wipe_blank</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/secret.blood#L27" target="_blank" rel="noopener" title="std.crypto.Wipe.wipe_blank on GitHub">std/crypto/secret.blood ↗</a></div>

```blood sig
fn std.crypto.Wipe.wipe_blank() -> Self
```

The cleared value (zeroed bytes, an empty buffer) a fresh `Secret` slot starts as
before `Wipe.wipe_transfer` fills it.

<div class="ref-item" id="std-crypto-Wipe-wipe_in_place" data-of="std.crypto.Wipe"><a class="ref-name" href="#std-crypto-Wipe-wipe_in_place">std.crypto.Wipe.wipe_in_place</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/secret.blood#L24" target="_blank" rel="noopener" title="std.crypto.Wipe.wipe_in_place on GitHub">std/crypto/secret.blood ↗</a></div>

```blood sig
fn std.crypto.Wipe.wipe_in_place(mut x: Self)
```

<div class="ref-item" id="std-crypto-Wipe-wipe_transfer" data-of="std.crypto.Wipe"><a class="ref-name" href="#std-crypto-Wipe-wipe_transfer">std.crypto.Wipe.wipe_transfer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/secret.blood#L32" target="_blank" rel="noopener" title="std.crypto.Wipe.wipe_transfer on GitHub">std/crypto/secret.blood ↗</a></div>

```blood sig
fn std.crypto.Wipe.wipe_transfer(mut src: Self, mut dst: Self)
```

Moves the secret in `src` into `dst` without a whole-value stack copy or heap clone and
leaves `src` wiped (fixed-size values) or empty (owned buffers). An owned buffer `dst` is
wiped before it is replaced, so prior secret capacity never drops unwiped. Individual
scalars may still pass through registers or backend spill slots; that is up to codegen.

</div>


## Structs

<div class="ref-item" id="std-crypto-AesGcmHoisted"><a class="ref-name" href="#std-crypto-AesGcmHoisted">std.crypto.AesGcmHoisted</a><a class="ref-of" href="#of-std-crypto-AesGcmHoisted">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/aes_gcm.blood#L1433" target="_blank" rel="noopener" title="std.crypto.AesGcmHoisted on GitHub">std/crypto/aes_gcm.blood ↗</a></div>

```blood sig
pub struct std.crypto.AesGcmHoisted
```

One key's AES-GCM sealing state hoisted out of a multi-message loop: a copy of an
`AesGcmKey`'s compact round keys, GHASH subkey, and any cached hardware GHASH powers,
their 16-block bit-planes, and GHASH nibble tables for one `powers` (`1`, `4`, or `8`), bound together so a seal never pairs
tables with another key or aggregation width. Zero heap allocations; intentionally non-`Copy`
(about 8 KiB), so keep one in place, fill it with `AesGcmKey.prepare_hoisted`, and wipe it
with `AesGcmHoisted.zeroize`. Sealing from a zeroized state traps.

<div class="ref-members" id="of-std-crypto-AesGcmHoisted">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-crypto-AesGcmHoisted-new" data-of="std.crypto.AesGcmHoisted"><a class="ref-name" href="#std-crypto-AesGcmHoisted-new">std.crypto.AesGcmHoisted.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/aes_gcm.blood#L1441" target="_blank" rel="noopener" title="std.crypto.AesGcmHoisted.new on GitHub">std/crypto/aes_gcm.blood ↗</a></div>

```blood sig
pub fn std.crypto.AesGcmHoisted.new() -> AesGcmHoisted
```

A zeroized `AesGcmHoisted` ready for `AesGcmKey.prepare_hoisted`.

<div class="ref-item" id="std-crypto-AesGcmHoisted-seal_spans" data-of="std.crypto.AesGcmHoisted"><a class="ref-name" href="#std-crypto-AesGcmHoisted-seal_spans">std.crypto.AesGcmHoisted.seal_spans</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/aes_gcm.blood#L1485" target="_blank" rel="noopener" title="std.crypto.AesGcmHoisted.seal_spans on GitHub">std/crypto/aes_gcm.blood ↗</a></div>

```blood sig
pub fn std.crypto.AesGcmHoisted.seal_spans(h: AesGcmHoisted, nonce: [u8; 12], aad: [u8], s0: [u8], s1: [u8], s2: [u8], mut out: std.bytes.Bytes) fails { AeadError } requires (h.key.rounds == 10u8 || h.key.rounds == 14u8) && (h.powers == 1 || h.powers == 4 || h.powers == 8)
```

Seals three logical plaintext spans `(s0, s1, s2)` under the key `h` was prepared from; on
targets with AES instructions it seals from `h`'s compact round keys in hardware and leaves its
bit-planes and GHASH tables unread. Appends ciphertext followed by the 16-byte tag. Fails
`AeadError.InputTooLong` if plaintext exceeds `AES_GCM_MAX_LEN` or AAD exceeds
`AES_GCM_MAX_AAD`, leaving `out` untouched.

<div class="ref-item" id="std-crypto-AesGcmHoisted-zeroize" data-of="std.crypto.AesGcmHoisted"><a class="ref-name" href="#std-crypto-AesGcmHoisted-zeroize">std.crypto.AesGcmHoisted.zeroize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/aes_gcm.blood#L1446" target="_blank" rel="noopener" title="std.crypto.AesGcmHoisted.zeroize on GitHub">std/crypto/aes_gcm.blood ↗</a></div>

```blood sig
pub fn std.crypto.AesGcmHoisted.zeroize(mut h: AesGcmHoisted)
```

Volatile-zeroes `h`'s active bit-plane and GHASH table prefixes and its key copy in place.

</div>

<div class="ref-item" id="std-crypto-AesGcmKey"><a class="ref-name" href="#std-crypto-AesGcmKey">std.crypto.AesGcmKey</a><a class="ref-of" href="#of-std-crypto-AesGcmKey">12 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/aes_gcm.blood#L1354" target="_blank" rel="noopener" title="std.crypto.AesGcmKey on GitHub">std/crypto/aes_gcm.blood ↗</a></div>

```blood sig
pub struct std.crypto.AesGcmKey
```

Precomputed AES-128-GCM or AES-256-GCM key schedule (compact FIPS 197 round keys, GHASH subkey
`H = E_K(0^128)`, and—when hardware carry-less multiply is present—precomputed reflected powers
`H^1..H^16`), zero heap allocations.

Intentionally non-`Copy` so expanded round keys and GHASH powers are never copied implicitly.
Call `AesGcmKey.wipe` when finished, or wrap in a linear wipe guard / `Secret` (via its
`Wipe` impl). Opening with a wiped key fails closed with `AeadError.BadTag`; sealing or
hoisting from a wiped key traps.

<div class="ref-members" id="of-std-crypto-AesGcmKey">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-crypto-AesGcmKey-has_hw" data-of="std.crypto.AesGcmKey"><a class="ref-name" href="#std-crypto-AesGcmKey-has_hw">std.crypto.AesGcmKey.has_hw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/aes_gcm.blood#L1420" target="_blank" rel="noopener" title="std.crypto.AesGcmKey.has_hw on GitHub">std/crypto/aes_gcm.blood ↗</a></div>

```blood sig
pub fn std.crypto.AesGcmKey.has_hw(k: AesGcmKey) -> bool requires k.rounds == 10u8 || k.rounds == 14u8
```

Whether this target executes AES-CTR for `k` in hardware (so callers such as TLS may call
`AesGcmKey.seal_spans` directly without allocating or zeroing hoisted software bit-plane and
GHASH tables). Dispatch is invariant for a given process and target.

<div class="ref-item" id="std-crypto-AesGcmKey-init_in_place" data-of="std.crypto.AesGcmKey"><a class="ref-name" href="#std-crypto-AesGcmKey-init_in_place">std.crypto.AesGcmKey.init_in_place</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/aes_gcm.blood#L1379" target="_blank" rel="noopener" title="std.crypto.AesGcmKey.init_in_place on GitHub">std/crypto/aes_gcm.blood ↗</a></div>

```blood sig
pub fn std.crypto.AesGcmKey.init_in_place(mut k: AesGcmKey, key: [u8]) fails { AeadError }
```

Wipes `k`'s previous round keys and GHASH table in place, then expands `key` (16 or 32 bytes)
directly into `k` with zero heap allocation and no return copy. Fails
`AeadError.InvalidKeyLength` (leaving `k` wiped) for any other key length.

<div class="ref-item" id="std-crypto-AesGcmKey-is_wiped" data-of="std.crypto.AesGcmKey"><a class="ref-name" href="#std-crypto-AesGcmKey-is_wiped">std.crypto.AesGcmKey.is_wiped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/aes_gcm.blood#L1399" target="_blank" rel="noopener" title="std.crypto.AesGcmKey.is_wiped on GitHub">std/crypto/aes_gcm.blood ↗</a></div>

```blood sig
pub fn std.crypto.AesGcmKey.is_wiped(k: AesGcmKey) -> bool
```

Whether `k` is wiped: `rounds`, `ghash_ready`, and every byte of the round keys and GHASH table
are zero, so clearing `rounds` alone never reads as wiped while key material remains.

<div class="ref-item" id="std-crypto-AesGcmKey-new" data-of="std.crypto.AesGcmKey"><a class="ref-name" href="#std-crypto-AesGcmKey-new">std.crypto.AesGcmKey.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/aes_gcm.blood#L1368" target="_blank" rel="noopener" title="std.crypto.AesGcmKey.new on GitHub">std/crypto/aes_gcm.blood ↗</a></div>

```blood sig
pub fn std.crypto.AesGcmKey.new(key: [u8]) -> AesGcmKey fails { AeadError }
```

Expands a 16-byte (AES-128) or 32-byte (AES-256) `key` into a new `AesGcmKey`.
Fails `AeadError.InvalidKeyLength` for any other length.

<div class="ref-item" id="std-crypto-AesGcmKey-open" data-of="std.crypto.AesGcmKey"><a class="ref-name" href="#std-crypto-AesGcmKey-open">std.crypto.AesGcmKey.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/aes_gcm.blood#L1581" target="_blank" rel="noopener" title="std.crypto.AesGcmKey.open on GitHub">std/crypto/aes_gcm.blood ↗</a></div>

```blood sig
pub fn std.crypto.AesGcmKey.open(k: AesGcmKey, nonce: [u8], aad: [u8], sealed: [u8], mut out: std.bytes.Bytes) fails { AeadError }
```

Opens `sealed` (ciphertext then 16-byte tag) under `k`, appending plaintext to `out`.
Verifies the tag in constant time before writing any plaintext. Fails
`AeadError.InvalidNonceLength` when `nonce.len != 12`, `AeadError.InputTooLong` past
NIST SP 800-38D limits, or `AeadError.BadTag` on mismatch, truncation, or a wiped key,
leaving `out` untouched.

<div class="ref-item" id="std-crypto-AesGcmKey-planes_len" data-of="std.crypto.AesGcmKey"><a class="ref-name" href="#std-crypto-AesGcmKey-planes_len">std.crypto.AesGcmKey.planes_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/aes_gcm.blood#L1413" target="_blank" rel="noopener" title="std.crypto.AesGcmKey.planes_len on GitHub">std/crypto/aes_gcm.blood ↗</a></div>

```blood sig
pub fn std.crypto.AesGcmKey.planes_len(k: AesGcmKey) -> u64
```

Active prefix length in bytes of `AesGcmHoisted`'s 3840-byte bit-plane buffer filled by
`AesGcmKey.prepare_hoisted` (`2816` for AES-128, `3840` for AES-256, or `0` when wiped).

<div class="ref-item" id="std-crypto-AesGcmKey-prepare_hoisted" data-of="std.crypto.AesGcmKey"><a class="ref-name" href="#std-crypto-AesGcmKey-prepare_hoisted">std.crypto.AesGcmKey.prepare_hoisted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/aes_gcm.blood#L1460" target="_blank" rel="noopener" title="std.crypto.AesGcmKey.prepare_hoisted on GitHub">std/crypto/aes_gcm.blood ↗</a></div>

```blood sig
pub fn std.crypto.AesGcmKey.prepare_hoisted(k: AesGcmKey, mut h: AesGcmHoisted, powers: u64) requires (k.rounds == 10u8 || k.rounds == 14u8) && (powers == 1 || powers == 4 || powers == 8)
```

Zeroizes `h`, then fills it in place from `k`: a copy of `k`'s compact round keys, GHASH
subkey, and any cached hardware GHASH powers, and (when `AesGcmKey.has_hw` is false) their 16-block bit-planes and GHASH nibble
tables for `powers` (`1`, `4`, or `8`), once before sealing multiple messages with
`AesGcmHoisted.seal_spans`. On targets where `AesGcmKey.has_hw` is true, leaves `planes`
and `tbl` zeroed because `AesGcmHoisted.seal_spans` takes the hardware path directly.

<div class="ref-item" id="std-crypto-AesGcmKey-rounds" data-of="std.crypto.AesGcmKey"><a class="ref-name" href="#std-crypto-AesGcmKey-rounds">std.crypto.AesGcmKey.rounds</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/aes_gcm.blood#L1408" target="_blank" rel="noopener" title="std.crypto.AesGcmKey.rounds on GitHub">std/crypto/aes_gcm.blood ↗</a></div>

```blood sig
pub fn std.crypto.AesGcmKey.rounds(k: AesGcmKey) -> u8
```

Number of AES rounds (`10` for AES-128, `14` for AES-256, or `0` when wiped).

<div class="ref-item" id="std-crypto-AesGcmKey-seal" data-of="std.crypto.AesGcmKey"><a class="ref-name" href="#std-crypto-AesGcmKey-seal">std.crypto.AesGcmKey.seal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/aes_gcm.blood#L1522" target="_blank" rel="noopener" title="std.crypto.AesGcmKey.seal on GitHub">std/crypto/aes_gcm.blood ↗</a></div>

```blood sig
pub fn std.crypto.AesGcmKey.seal(k: AesGcmKey, nonce: [u8], aad: [u8], plain: [u8], mut out: std.bytes.Bytes) fails { AeadError } requires k.rounds == 10u8 || k.rounds == 14u8
```

Seals `plain` under `k`, appending ciphertext followed by the 16-byte tag.
Fails `AeadError.InvalidNonceLength` when `nonce.len != 12` or `AeadError.InputTooLong`
when `plain.len > AES_GCM_MAX_LEN` or `aad.len > AES_GCM_MAX_AAD`, leaving `out` untouched.
Never use a nonce twice with the same key: one repeat breaks the encryption.

<div class="ref-item" id="std-crypto-AesGcmKey-seal_into" data-of="std.crypto.AesGcmKey"><a class="ref-name" href="#std-crypto-AesGcmKey-seal_into">std.crypto.AesGcmKey.seal_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/aes_gcm.blood#L1544" target="_blank" rel="noopener" title="std.crypto.AesGcmKey.seal_into on GitHub">std/crypto/aes_gcm.blood ↗</a></div>

```blood sig
pub fn std.crypto.AesGcmKey.seal_into(k: AesGcmKey, nonce: [u8; 12], aad: [u8], plain: [u8], mut out: [u8]) fails { AeadError } requires (k.rounds == 10u8 || k.rounds == 14u8) && out.len >= 16 && out.len - 16 == plain.len
```

Seals `plain` under `k` into the caller-provided buffer `out` with zero heap allocation:
writes the ciphertext into `out[0..plain.len]` and the 16-byte tag into
`out[plain.len..plain.len + 16]`. Fails `AeadError.InputTooLong` when `plain.len` exceeds
`AES_GCM_MAX_LEN` or `aad.len` exceeds `AES_GCM_MAX_AAD`, leaving `out` untouched.
Uses hardware AES-CTR when present, otherwise the bit-sliced AES-CTR and GHASH paths.

<div class="ref-item" id="std-crypto-AesGcmKey-seal_spans" data-of="std.crypto.AesGcmKey"><a class="ref-name" href="#std-crypto-AesGcmKey-seal_spans">std.crypto.AesGcmKey.seal_spans</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/aes_gcm.blood#L1505" target="_blank" rel="noopener" title="std.crypto.AesGcmKey.seal_spans on GitHub">std/crypto/aes_gcm.blood ↗</a></div>

```blood sig
pub fn std.crypto.AesGcmKey.seal_spans(k: AesGcmKey, nonce: [u8; 12], aad: [u8], s0: [u8], s1: [u8], s2: [u8], mut out: std.bytes.Bytes) fails { AeadError } requires k.rounds == 10u8 || k.rounds == 14u8
```

Seals three logical plaintext spans `(s0, s1, s2)` under `k` without staging a contiguous
plaintext copy. Appends ciphertext followed by the 16-byte tag. Fails
`AeadError.InputTooLong` if plaintext exceeds `AES_GCM_MAX_LEN` or AAD exceeds
`AES_GCM_MAX_AAD`, leaving `out` untouched.

<div class="ref-item" id="std-crypto-AesGcmKey-wipe" data-of="std.crypto.AesGcmKey"><a class="ref-name" href="#std-crypto-AesGcmKey-wipe">std.crypto.AesGcmKey.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/aes_gcm.blood#L1389" target="_blank" rel="noopener" title="std.crypto.AesGcmKey.wipe on GitHub">std/crypto/aes_gcm.blood ↗</a></div>

```blood sig
pub fn std.crypto.AesGcmKey.wipe(mut k: AesGcmKey)
```

Overwrites `k`'s round keys, GHASH subkey, and cached GHASH powers in place via
`std.mem.volatile_zero` and marks `k` as wiped.

</div>

<div class="ref-item" id="std-crypto-Argon2Params"><a class="ref-name" href="#std-crypto-Argon2Params">std.crypto.Argon2Params</a><a class="ref-of" href="#of-std-crypto-Argon2Params">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/argon2.blood#L119" target="_blank" rel="noopener" title="std.crypto.Argon2Params on GitHub">std/crypto/argon2.blood ↗</a></div>

```blood sig
pub struct std.crypto.Argon2Params { mem_kib: u32, iterations: u32, parallelism: u32, variant: Argon2Variant }
```

Cost and variant parameters for RFC 9106 Argon2.

- `mem_kib: u32`: Memory size in KiB (`m`, number of 1024-byte blocks); must be `>= 8 * parallelism`. The internal matrix uses `m' = floor(m / (4 * p)) * 4 * p` blocks, while the original `mem_kib` is hashed into `H_0` per RFC 9106 §3.2. Callers accepting untrusted parameters must cap `mem_kib` before calling Argon2 to avoid memory exhaustion, and callers on 32-bit targets (such as `wasm32`) must keep `m' * 1024` within the target's address-space and allocator limits.
- `iterations: u32`: Number of passes over memory (`t`, `1..=2^32 - 1`).
- `parallelism: u32`: Degree of parallelism / lane count (`p`, `1..=16_777_215`).
- `variant: Argon2Variant`: Argon2 variant (`Argon2id` by default).

<div class="ref-members" id="of-std-crypto-Argon2Params">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-crypto-Argon2Params-rfc9106_first" data-of="std.crypto.Argon2Params"><a class="ref-name" href="#std-crypto-Argon2Params-rfc9106_first">std.crypto.Argon2Params.rfc9106_first</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/argon2.blood#L139" target="_blank" rel="noopener" title="std.crypto.Argon2Params.rfc9106_first on GitHub">std/crypto/argon2.blood ↗</a></div>

```blood sig
pub fn std.crypto.Argon2Params.rfc9106_first() -> Argon2Params
```

RFC 9106 §4 first recommended option (uniformly safe): `Argon2id`, `2 GiB` (`2_097_152` KiB),
`1` iteration, `4` lanes. Pair with a 16-byte random salt and 32-byte tag. Exceeds the
usable linear-memory limit on 32-bit targets such as `wasm32`.

<div class="ref-item" id="std-crypto-Argon2Params-rfc9106_second" data-of="std.crypto.Argon2Params"><a class="ref-name" href="#std-crypto-Argon2Params-rfc9106_second">std.crypto.Argon2Params.rfc9106_second</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/argon2.blood#L151" target="_blank" rel="noopener" title="std.crypto.Argon2Params.rfc9106_second on GitHub">std/crypto/argon2.blood ↗</a></div>

```blood sig
pub fn std.crypto.Argon2Params.rfc9106_second() -> Argon2Params
```

RFC 9106 §4 second recommended option (memory-constrained environments): `Argon2id`, `64 MiB`
(`65_536` KiB), `3` iterations, `4` lanes. Pair with a 16-byte random salt and 32-byte tag.

<div class="ref-item" id="std-crypto-Argon2Params-validate" data-of="std.crypto.Argon2Params"><a class="ref-name" href="#std-crypto-Argon2Params-validate">std.crypto.Argon2Params.validate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/argon2.blood#L162" target="_blank" rel="noopener" title="std.crypto.Argon2Params.validate on GitHub">std/crypto/argon2.blood ↗</a></div>

```blood sig
pub fn std.crypto.Argon2Params.validate(params: Argon2Params) fails { Argon2Error }
```

Validates `params` against RFC 9106 §3.1 bounds (`parallelism`, `iterations`, then `mem_kib`).
Does not enforce an application-level upper cap on `mem_kib` or `iterations`.

</div>

<div class="ref-item" id="std-crypto-Blake2b"><a class="ref-name" href="#std-crypto-Blake2b">std.crypto.Blake2b</a><a class="ref-of" href="#of-std-crypto-Blake2b">11 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2b.blood#L232" target="_blank" rel="noopener" title="std.crypto.Blake2b on GitHub">std/crypto/blake2b.blood ↗</a></div>

```blood sig
pub struct std.crypto.Blake2b
```

A running RFC 7693 BLAKE2b digest (`1..=64`-byte output, optional `0..=64`-byte key).

Intentionally non-`Copy` so keyed or intermediate state is never copied implicitly; call
`Blake2b.fork` to clone explicitly or `Blake2b.finish_into` to read an intermediate digest
without consuming the hasher. Wiped in place by `Blake2b.finish`, `Blake2b.finish_into_wipe`,
or `Blake2b.wipe`. Callers that want linear non-discardable enforcement can wrap it in
`Secret` via its `Wipe` implementation.

<div class="ref-members" id="of-std-crypto-Blake2b">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-crypto-Blake2b-finish" data-of="std.crypto.Blake2b"><a class="ref-name" href="#std-crypto-Blake2b-finish">std.crypto.Blake2b.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2b.blood#L405" target="_blank" rel="noopener" title="std.crypto.Blake2b.finish on GitHub">std/crypto/blake2b.blood ↗</a></div>

```blood sig
pub fn std.crypto.Blake2b.finish(mut h: Blake2b) -> [u8; 64] requires !h.wiped && h.out_len == BLAKE2B_OUT_LEN
```

Finishes a 64-byte `Blake2b` in place, wipes `h`, and returns the 64-byte digest.
For digest lengths other than `64`, call `Blake2b.finish_into` or `Blake2b.finish_into_wipe`.

<div class="ref-item" id="std-crypto-Blake2b-finish_into" data-of="std.crypto.Blake2b"><a class="ref-name" href="#std-crypto-Blake2b-finish_into">std.crypto.Blake2b.finish_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2b.blood#L391" target="_blank" rel="noopener" title="std.crypto.Blake2b.finish_into on GitHub">std/crypto/blake2b.blood ↗</a></div>

```blood sig
pub fn std.crypto.Blake2b.finish_into(h: Blake2b, mut out: [u8]) requires !h.wiped && out.len == h.out_len
```

Writes the digest of everything absorbed so far into `out` (`out.len() == h.out_len()`), leaving
`h` usable and wiping temporary stack copies before returning.

<div class="ref-item" id="std-crypto-Blake2b-finish_into_wipe" data-of="std.crypto.Blake2b"><a class="ref-name" href="#std-crypto-Blake2b-finish_into_wipe">std.crypto.Blake2b.finish_into_wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2b.blood#L380" target="_blank" rel="noopener" title="std.crypto.Blake2b.finish_into_wipe on GitHub">std/crypto/blake2b.blood ↗</a></div>

```blood sig
pub fn std.crypto.Blake2b.finish_into_wipe(mut h: Blake2b, mut out: [u8]) requires !h.wiped && out.len >= h.out_len
```

Finalizes `h` in place, writes `h.out_len()` bytes into `out[0..h.out_len()]` (leaving any
trailing bytes untouched), and wipes `h`.

<div class="ref-item" id="std-crypto-Blake2b-fork" data-of="std.crypto.Blake2b"><a class="ref-name" href="#std-crypto-Blake2b-fork">std.crypto.Blake2b.fork</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2b.blood#L366" target="_blank" rel="noopener" title="std.crypto.Blake2b.fork on GitHub">std/crypto/blake2b.blood ↗</a></div>

```blood sig
pub fn std.crypto.Blake2b.fork(h: Blake2b) -> Blake2b
```

Explicitly copies a running `Blake2b` state; callers should wipe both copies when keyed or
processing sensitive input.

<div class="ref-item" id="std-crypto-Blake2b-is_wiped" data-of="std.crypto.Blake2b"><a class="ref-name" href="#std-crypto-Blake2b-is_wiped">std.crypto.Blake2b.is_wiped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2b.blood#L303" target="_blank" rel="noopener" title="std.crypto.Blake2b.is_wiped on GitHub">std/crypto/blake2b.blood ↗</a></div>

```blood sig
pub fn std.crypto.Blake2b.is_wiped(h: Blake2b) -> bool
```

Whether `h` has been finished or wiped.

<div class="ref-item" id="std-crypto-Blake2b-new" data-of="std.crypto.Blake2b"><a class="ref-name" href="#std-crypto-Blake2b-new">std.crypto.Blake2b.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2b.blood#L244" target="_blank" rel="noopener" title="std.crypto.Blake2b.new on GitHub">std/crypto/blake2b.blood ↗</a></div>

```blood sig
pub fn std.crypto.Blake2b.new() -> Blake2b
```

Starts an empty unkeyed BLAKE2b-512 digest (`64`-byte output).

<div class="ref-item" id="std-crypto-Blake2b-new_keyed" data-of="std.crypto.Blake2b"><a class="ref-name" href="#std-crypto-Blake2b-new_keyed">std.crypto.Blake2b.new_keyed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2b.blood#L275" target="_blank" rel="noopener" title="std.crypto.Blake2b.new_keyed on GitHub">std/crypto/blake2b.blood ↗</a></div>

```blood sig
pub fn std.crypto.Blake2b.new_keyed(key: [u8], out_len: u64) -> Blake2b fails { Blake2bError }
```

Starts an empty keyed BLAKE2b digest using `key` (`0..=64` bytes) and producing `out_len` bytes
(`1..=64`). An empty `key` produces the unkeyed BLAKE2b parameter block (RFC 7693 §2.5).
Fails `Blake2bError.InvalidKeyLength` when `key.len() > 64`, then
`Blake2bError.InvalidOutputLength` when `out_len` is `0` or exceeds `64`.

<div class="ref-item" id="std-crypto-Blake2b-new_with_len" data-of="std.crypto.Blake2b"><a class="ref-name" href="#std-crypto-Blake2b-new_with_len">std.crypto.Blake2b.new_with_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2b.blood#L258" target="_blank" rel="noopener" title="std.crypto.Blake2b.new_with_len on GitHub">std/crypto/blake2b.blood ↗</a></div>

```blood sig
pub fn std.crypto.Blake2b.new_with_len(out_len: u64) -> Blake2b fails { Blake2bError }
```

Starts an empty unkeyed BLAKE2b digest producing `out_len` bytes (`1..=64`).
Fails `Blake2bError.InvalidOutputLength` when `out_len` is `0` or exceeds `64`.

<div class="ref-item" id="std-crypto-Blake2b-out_len" data-of="std.crypto.Blake2b"><a class="ref-name" href="#std-crypto-Blake2b-out_len">std.crypto.Blake2b.out_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2b.blood#L297" target="_blank" rel="noopener" title="std.crypto.Blake2b.out_len on GitHub">std/crypto/blake2b.blood ↗</a></div>

```blood sig
pub fn std.crypto.Blake2b.out_len(h: Blake2b) -> u64
```

Configured digest length in bytes (`1..=64`), or `0` after `h` has been wiped.

<div class="ref-item" id="std-crypto-Blake2b-update" data-of="std.crypto.Blake2b"><a class="ref-name" href="#std-crypto-Blake2b-update">std.crypto.Blake2b.update</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2b.blood#L311" target="_blank" rel="noopener" title="std.crypto.Blake2b.update on GitHub">std/crypto/blake2b.blood ↗</a></div>

```blood sig
pub fn std.crypto.Blake2b.update(mut h: Blake2b, data: [u8]) requires !h.wiped
```

Absorbs `data` of any length into `h`. A full 128-byte block remains buffered until at least one
more byte arrives so finalization can set the RFC 7693 §3.2 final-block flag. Refuses a wiped
state and traps if total compressed bytes (including the 128-byte padded key block in keyed mode)
would exceed `2^128 - 1`.

<div class="ref-item" id="std-crypto-Blake2b-wipe" data-of="std.crypto.Blake2b"><a class="ref-name" href="#std-crypto-Blake2b-wipe">std.crypto.Blake2b.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2b.blood#L353" target="_blank" rel="noopener" title="std.crypto.Blake2b.wipe on GitHub">std/crypto/blake2b.blood ↗</a></div>

```blood sig
pub fn std.crypto.Blake2b.wipe(mut h: Blake2b)
```

Overwrites the chaining state and partial block of `h` in place, clears counters and `out_len`,
and marks `h` wiped. Idempotent: wiping an already wiped state is safe.

</div>

<div class="ref-item" id="std-crypto-Blake2s"><a class="ref-name" href="#std-crypto-Blake2s">std.crypto.Blake2s</a><a class="ref-of" href="#of-std-crypto-Blake2s">11 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2s.blood#L254" target="_blank" rel="noopener" title="std.crypto.Blake2s on GitHub">std/crypto/blake2s.blood ↗</a></div>

```blood sig
pub struct std.crypto.Blake2s
```

A running RFC 7693 BLAKE2s digest (`1..=32`-byte output, optional `0..=32`-byte key).

Intentionally non-`Copy` so keyed or intermediate state is never copied implicitly; call
`Blake2s.fork` to clone explicitly or `Blake2s.finish_into` to read an intermediate digest
without consuming the hasher. Wiped in place by `Blake2s.finish`, `Blake2s.finish_into_wipe`,
or `Blake2s.wipe`. Callers that want linear non-discardable enforcement can wrap it in
`Secret` via its `Wipe` implementation.

<div class="ref-members" id="of-std-crypto-Blake2s">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-crypto-Blake2s-finish" data-of="std.crypto.Blake2s"><a class="ref-name" href="#std-crypto-Blake2s-finish">std.crypto.Blake2s.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2s.blood#L432" target="_blank" rel="noopener" title="std.crypto.Blake2s.finish on GitHub">std/crypto/blake2s.blood ↗</a></div>

```blood sig
pub fn std.crypto.Blake2s.finish(mut h: Blake2s) -> [u8; 32] requires !h.wiped && h.out_len == BLAKE2S_OUT_LEN
```

Finishes a 32-byte `Blake2s` in place, wipes `h`, and returns the 32-byte digest.
For digest lengths other than `32`, call `Blake2s.finish_into` or `Blake2s.finish_into_wipe`.

<div class="ref-item" id="std-crypto-Blake2s-finish_into" data-of="std.crypto.Blake2s"><a class="ref-name" href="#std-crypto-Blake2s-finish_into">std.crypto.Blake2s.finish_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2s.blood#L413" target="_blank" rel="noopener" title="std.crypto.Blake2s.finish_into on GitHub">std/crypto/blake2s.blood ↗</a></div>

```blood sig
pub fn std.crypto.Blake2s.finish_into(h: Blake2s, mut out: [u8]) requires !h.wiped && out.len == h.out_len
```

Writes the digest of everything absorbed so far into `out` (`out.len() == h.out_len()`), leaving
`h` usable and wiping temporary stack copies before returning.

<div class="ref-item" id="std-crypto-Blake2s-finish_into_wipe" data-of="std.crypto.Blake2s"><a class="ref-name" href="#std-crypto-Blake2s-finish_into_wipe">std.crypto.Blake2s.finish_into_wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2s.blood#L403" target="_blank" rel="noopener" title="std.crypto.Blake2s.finish_into_wipe on GitHub">std/crypto/blake2s.blood ↗</a></div>

```blood sig
pub fn std.crypto.Blake2s.finish_into_wipe(mut h: Blake2s, mut out: [u8]) requires !h.wiped && out.len >= h.out_len
```

Finalizes `h` in place, writes `h.out_len()` bytes into `out[0..h.out_len()]` (leaving any
trailing bytes untouched), and wipes `h`.

<div class="ref-item" id="std-crypto-Blake2s-fork" data-of="std.crypto.Blake2s"><a class="ref-name" href="#std-crypto-Blake2s-fork">std.crypto.Blake2s.fork</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2s.blood#L390" target="_blank" rel="noopener" title="std.crypto.Blake2s.fork on GitHub">std/crypto/blake2s.blood ↗</a></div>

```blood sig
pub fn std.crypto.Blake2s.fork(h: Blake2s) -> Blake2s
```

Explicitly copies a running `Blake2s` state; callers should wipe both copies when keyed or
processing sensitive input.

<div class="ref-item" id="std-crypto-Blake2s-is_wiped" data-of="std.crypto.Blake2s"><a class="ref-name" href="#std-crypto-Blake2s-is_wiped">std.crypto.Blake2s.is_wiped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2s.blood#L321" target="_blank" rel="noopener" title="std.crypto.Blake2s.is_wiped on GitHub">std/crypto/blake2s.blood ↗</a></div>

```blood sig
pub fn std.crypto.Blake2s.is_wiped(h: Blake2s) -> bool
```

Whether `h` has been finished or wiped.

<div class="ref-item" id="std-crypto-Blake2s-new" data-of="std.crypto.Blake2s"><a class="ref-name" href="#std-crypto-Blake2s-new">std.crypto.Blake2s.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2s.blood#L265" target="_blank" rel="noopener" title="std.crypto.Blake2s.new on GitHub">std/crypto/blake2s.blood ↗</a></div>

```blood sig
pub fn std.crypto.Blake2s.new() -> Blake2s
```

Starts an empty unkeyed BLAKE2s-256 digest (`32`-byte output).

<div class="ref-item" id="std-crypto-Blake2s-new_keyed" data-of="std.crypto.Blake2s"><a class="ref-name" href="#std-crypto-Blake2s-new_keyed">std.crypto.Blake2s.new_keyed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2s.blood#L294" target="_blank" rel="noopener" title="std.crypto.Blake2s.new_keyed on GitHub">std/crypto/blake2s.blood ↗</a></div>

```blood sig
pub fn std.crypto.Blake2s.new_keyed(key: [u8], out_len: u64) -> Blake2s fails { Blake2sError }
```

Starts an empty keyed BLAKE2s digest using `key` (`0..=32` bytes) and producing `out_len` bytes
(`1..=32`). An empty `key` produces the unkeyed BLAKE2s parameter block (RFC 7693 §2.5).
Fails `Blake2sError.InvalidKeyLength` when `key.len() > 32`, then
`Blake2sError.InvalidOutputLength` when `out_len` is `0` or exceeds `32`.

<div class="ref-item" id="std-crypto-Blake2s-new_with_len" data-of="std.crypto.Blake2s"><a class="ref-name" href="#std-crypto-Blake2s-new_with_len">std.crypto.Blake2s.new_with_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2s.blood#L278" target="_blank" rel="noopener" title="std.crypto.Blake2s.new_with_len on GitHub">std/crypto/blake2s.blood ↗</a></div>

```blood sig
pub fn std.crypto.Blake2s.new_with_len(out_len: u64) -> Blake2s fails { Blake2sError }
```

Starts an empty unkeyed BLAKE2s digest producing `out_len` bytes (`1..=32`).
Fails `Blake2sError.InvalidOutputLength` when `out_len` is `0` or exceeds `32`.

<div class="ref-item" id="std-crypto-Blake2s-out_len" data-of="std.crypto.Blake2s"><a class="ref-name" href="#std-crypto-Blake2s-out_len">std.crypto.Blake2s.out_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2s.blood#L315" target="_blank" rel="noopener" title="std.crypto.Blake2s.out_len on GitHub">std/crypto/blake2s.blood ↗</a></div>

```blood sig
pub fn std.crypto.Blake2s.out_len(h: Blake2s) -> u64
```

Configured digest length in bytes (`1..=32`), or `0` after `h` has been wiped.

<div class="ref-item" id="std-crypto-Blake2s-update" data-of="std.crypto.Blake2s"><a class="ref-name" href="#std-crypto-Blake2s-update">std.crypto.Blake2s.update</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2s.blood#L362" target="_blank" rel="noopener" title="std.crypto.Blake2s.update on GitHub">std/crypto/blake2s.blood ↗</a></div>

```blood sig
pub fn std.crypto.Blake2s.update(mut h: Blake2s, data: [u8]) requires !h.wiped
```

Absorbs `data` of any length into `h`. A full 64-byte block remains buffered until at least one
more byte arrives so finalization can set the RFC 7693 §3.2 final-block flag. Refuses a wiped
state and traps if total compressed bytes (including the 64-byte padded key block in keyed mode)
would exceed `std.u64.MAX`.

<div class="ref-item" id="std-crypto-Blake2s-wipe" data-of="std.crypto.Blake2s"><a class="ref-name" href="#std-crypto-Blake2s-wipe">std.crypto.Blake2s.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2s.blood#L378" target="_blank" rel="noopener" title="std.crypto.Blake2s.wipe on GitHub">std/crypto/blake2s.blood ↗</a></div>

```blood sig
pub fn std.crypto.Blake2s.wipe(mut h: Blake2s)
```

Overwrites the chaining state and partial block of `h` in place, clears counters and `out_len`,
and marks `h` wiped. Idempotent: wiping an already wiped state is safe.

</div>

<div class="ref-item" id="std-crypto-HmacSha256"><a class="ref-name" href="#std-crypto-HmacSha256">std.crypto.HmacSha256</a><a class="ref-of" href="#of-std-crypto-HmacSha256">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L182" target="_blank" rel="noopener" title="std.crypto.HmacSha256 on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub struct std.crypto.HmacSha256
```

A running RFC 2104 HMAC-SHA-256 state (`H((K ^ opad) || H((K ^ ipad) || text))`).

Intentionally non-`Copy` so the 240-byte key-derived state is never copied implicitly; call
`HmacSha256.fork` to clone explicitly or `HmacSha256.finish_into` to read an intermediate
tag. Wiped in place by `HmacSha256.finish`, `HmacSha256.finish_into_wipe`, or
`HmacSha256.wipe`. Callers that want linear non-discardable enforcement can wrap it in a
linear wipe guard or `Secret` (via its `Wipe` impl).

<div class="ref-members" id="of-std-crypto-HmacSha256">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-crypto-HmacSha256-finish" data-of="std.crypto.HmacSha256"><a class="ref-name" href="#std-crypto-HmacSha256-finish">std.crypto.HmacSha256.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L258" target="_blank" rel="noopener" title="std.crypto.HmacSha256.finish on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub fn std.crypto.HmacSha256.finish(mut m: HmacSha256) -> [u8; 32] requires !m.inner.is_wiped() && !m.outer.is_wiped()
```

Finishes `m` in place, wipes `m`, and returns the 32-byte MAC.

<div class="ref-item" id="std-crypto-HmacSha256-finish_into" data-of="std.crypto.HmacSha256"><a class="ref-name" href="#std-crypto-HmacSha256-finish_into">std.crypto.HmacSha256.finish_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L245" target="_blank" rel="noopener" title="std.crypto.HmacSha256.finish_into on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub fn std.crypto.HmacSha256.finish_into(m: HmacSha256, mut out: [u8]) requires !m.inner.is_wiped() && !m.outer.is_wiped() && out.len == HMAC_SHA256_LEN
```

Writes the 32-byte MAC of everything absorbed so far into `out`, leaving `m` usable and wiping
its temporary forked states.

<div class="ref-item" id="std-crypto-HmacSha256-finish_into_wipe" data-of="std.crypto.HmacSha256"><a class="ref-name" href="#std-crypto-HmacSha256-finish_into_wipe">std.crypto.HmacSha256.finish_into_wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L227" target="_blank" rel="noopener" title="std.crypto.HmacSha256.finish_into_wipe on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub fn std.crypto.HmacSha256.finish_into_wipe(mut m: HmacSha256, mut out: [u8]) requires !m.inner.is_wiped() && !m.outer.is_wiped() && out.len >= HMAC_SHA256_LEN
```

Writes the 32-byte MAC into `out[0..32]` and wipes `m` in place; any bytes at `out[32..]` are
left untouched so callers may reuse a larger scratch buffer.

<div class="ref-item" id="std-crypto-HmacSha256-fork" data-of="std.crypto.HmacSha256"><a class="ref-name" href="#std-crypto-HmacSha256-fork">std.crypto.HmacSha256.fork</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L239" target="_blank" rel="noopener" title="std.crypto.HmacSha256.fork on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub fn std.crypto.HmacSha256.fork(m: HmacSha256) -> HmacSha256
```

Explicitly copies a running HMAC-SHA-256 state; the caller should wipe both copies.

<div class="ref-item" id="std-crypto-HmacSha256-is_wiped" data-of="std.crypto.HmacSha256"><a class="ref-name" href="#std-crypto-HmacSha256-is_wiped">std.crypto.HmacSha256.is_wiped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L221" target="_blank" rel="noopener" title="std.crypto.HmacSha256.is_wiped on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub fn std.crypto.HmacSha256.is_wiped(m: HmacSha256) -> bool
```

Whether both key-derived states of `m` have been wiped.

<div class="ref-item" id="std-crypto-HmacSha256-new" data-of="std.crypto.HmacSha256"><a class="ref-name" href="#std-crypto-HmacSha256-new">std.crypto.HmacSha256.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L189" target="_blank" rel="noopener" title="std.crypto.HmacSha256.new on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub fn std.crypto.HmacSha256.new(key: [u8]) -> HmacSha256
```

Starts a streaming HMAC-SHA-256 keyed with `key` (empty keys are zero-padded; keys longer than
64 bytes are hashed first).

<div class="ref-item" id="std-crypto-HmacSha256-update" data-of="std.crypto.HmacSha256"><a class="ref-name" href="#std-crypto-HmacSha256-update">std.crypto.HmacSha256.update</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L208" target="_blank" rel="noopener" title="std.crypto.HmacSha256.update on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub fn std.crypto.HmacSha256.update(mut m: HmacSha256, data: [u8]) requires !m.inner.is_wiped()
```

Absorbs `data` into the running HMAC-SHA-256 state. Refuses a wiped state.

<div class="ref-item" id="std-crypto-HmacSha256-wipe" data-of="std.crypto.HmacSha256"><a class="ref-name" href="#std-crypto-HmacSha256-wipe">std.crypto.HmacSha256.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L214" target="_blank" rel="noopener" title="std.crypto.HmacSha256.wipe on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub fn std.crypto.HmacSha256.wipe(mut m: HmacSha256)
```

Overwrites both key-derived SHA-256 states of `m` in place.

</div>

<div class="ref-item" id="std-crypto-HmacSha384"><a class="ref-name" href="#std-crypto-HmacSha384">std.crypto.HmacSha384</a><a class="ref-of" href="#of-std-crypto-HmacSha384">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L321" target="_blank" rel="noopener" title="std.crypto.HmacSha384 on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub struct std.crypto.HmacSha384
```

A running RFC 2104 HMAC-SHA-384 state (48-byte tag, 128-byte key block); non-`Copy`, see `HmacSha256`.

<div class="ref-members" id="of-std-crypto-HmacSha384">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-crypto-HmacSha384-finish" data-of="std.crypto.HmacSha384"><a class="ref-name" href="#std-crypto-HmacSha384-finish">std.crypto.HmacSha384.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L377" target="_blank" rel="noopener" title="std.crypto.HmacSha384.finish on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub fn std.crypto.HmacSha384.finish(mut m: HmacSha384) -> [u8; 48] requires !m.inner.is_wiped() && !m.outer.is_wiped()
```

Finishes `m` in place, wipes `m`, and returns the 48-byte MAC.

<div class="ref-item" id="std-crypto-HmacSha384-finish_into" data-of="std.crypto.HmacSha384"><a class="ref-name" href="#std-crypto-HmacSha384-finish_into">std.crypto.HmacSha384.finish_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L370" target="_blank" rel="noopener" title="std.crypto.HmacSha384.finish_into on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub fn std.crypto.HmacSha384.finish_into(m: HmacSha384, mut out: [u8]) requires !m.inner.is_wiped() && !m.outer.is_wiped() && out.len == HMAC_SHA384_LEN
```

Writes the 48-byte MAC of everything absorbed so far into `out`, leaving `m` usable.

<div class="ref-item" id="std-crypto-HmacSha384-finish_into_wipe" data-of="std.crypto.HmacSha384"><a class="ref-name" href="#std-crypto-HmacSha384-finish_into_wipe">std.crypto.HmacSha384.finish_into_wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L358" target="_blank" rel="noopener" title="std.crypto.HmacSha384.finish_into_wipe on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub fn std.crypto.HmacSha384.finish_into_wipe(mut m: HmacSha384, mut out: [u8]) requires !m.inner.is_wiped() && !m.outer.is_wiped() && out.len >= HMAC_SHA384_LEN
```

Writes the 48-byte MAC into `out[0..48]` and wipes `m` in place; bytes at `out[48..]` stay intact.

<div class="ref-item" id="std-crypto-HmacSha384-fork" data-of="std.crypto.HmacSha384"><a class="ref-name" href="#std-crypto-HmacSha384-fork">std.crypto.HmacSha384.fork</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L365" target="_blank" rel="noopener" title="std.crypto.HmacSha384.fork on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub fn std.crypto.HmacSha384.fork(m: HmacSha384) -> HmacSha384
```

Explicitly copies a running HMAC-SHA-384 state; the caller should wipe both copies.

<div class="ref-item" id="std-crypto-HmacSha384-is_wiped" data-of="std.crypto.HmacSha384"><a class="ref-name" href="#std-crypto-HmacSha384-is_wiped">std.crypto.HmacSha384.is_wiped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L353" target="_blank" rel="noopener" title="std.crypto.HmacSha384.is_wiped on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub fn std.crypto.HmacSha384.is_wiped(m: HmacSha384) -> bool
```

Whether both key-derived states of `m` have been wiped.

<div class="ref-item" id="std-crypto-HmacSha384-new" data-of="std.crypto.HmacSha384"><a class="ref-name" href="#std-crypto-HmacSha384-new">std.crypto.HmacSha384.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L328" target="_blank" rel="noopener" title="std.crypto.HmacSha384.new on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub fn std.crypto.HmacSha384.new(key: [u8]) -> HmacSha384
```

Starts a streaming HMAC-SHA-384 keyed with `key` (empty keys are zero-padded; keys longer than
128 bytes are hashed first).

<div class="ref-item" id="std-crypto-HmacSha384-update" data-of="std.crypto.HmacSha384"><a class="ref-name" href="#std-crypto-HmacSha384-update">std.crypto.HmacSha384.update</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L340" target="_blank" rel="noopener" title="std.crypto.HmacSha384.update on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub fn std.crypto.HmacSha384.update(mut m: HmacSha384, data: [u8]) requires !m.inner.is_wiped()
```

Absorbs `data` into the running HMAC-SHA-384 state. Refuses a wiped state.

<div class="ref-item" id="std-crypto-HmacSha384-wipe" data-of="std.crypto.HmacSha384"><a class="ref-name" href="#std-crypto-HmacSha384-wipe">std.crypto.HmacSha384.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L346" target="_blank" rel="noopener" title="std.crypto.HmacSha384.wipe on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub fn std.crypto.HmacSha384.wipe(mut m: HmacSha384)
```

Overwrites both key-derived SHA-384 states of `m` in place.

</div>

<div class="ref-item" id="std-crypto-HmacSha512"><a class="ref-name" href="#std-crypto-HmacSha512">std.crypto.HmacSha512</a><a class="ref-of" href="#of-std-crypto-HmacSha512">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L399" target="_blank" rel="noopener" title="std.crypto.HmacSha512 on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub struct std.crypto.HmacSha512
```

A running RFC 2104 HMAC-SHA-512 state (64-byte tag, 128-byte key block); non-`Copy`, see `HmacSha256`.

<div class="ref-members" id="of-std-crypto-HmacSha512">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-crypto-HmacSha512-finish" data-of="std.crypto.HmacSha512"><a class="ref-name" href="#std-crypto-HmacSha512-finish">std.crypto.HmacSha512.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L455" target="_blank" rel="noopener" title="std.crypto.HmacSha512.finish on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub fn std.crypto.HmacSha512.finish(mut m: HmacSha512) -> [u8; 64] requires !m.inner.is_wiped() && !m.outer.is_wiped()
```

Finishes `m` in place, wipes `m`, and returns the 64-byte MAC.

<div class="ref-item" id="std-crypto-HmacSha512-finish_into" data-of="std.crypto.HmacSha512"><a class="ref-name" href="#std-crypto-HmacSha512-finish_into">std.crypto.HmacSha512.finish_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L448" target="_blank" rel="noopener" title="std.crypto.HmacSha512.finish_into on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub fn std.crypto.HmacSha512.finish_into(m: HmacSha512, mut out: [u8]) requires !m.inner.is_wiped() && !m.outer.is_wiped() && out.len == HMAC_SHA512_LEN
```

Writes the 64-byte MAC of everything absorbed so far into `out`, leaving `m` usable.

<div class="ref-item" id="std-crypto-HmacSha512-finish_into_wipe" data-of="std.crypto.HmacSha512"><a class="ref-name" href="#std-crypto-HmacSha512-finish_into_wipe">std.crypto.HmacSha512.finish_into_wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L436" target="_blank" rel="noopener" title="std.crypto.HmacSha512.finish_into_wipe on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub fn std.crypto.HmacSha512.finish_into_wipe(mut m: HmacSha512, mut out: [u8]) requires !m.inner.is_wiped() && !m.outer.is_wiped() && out.len >= HMAC_SHA512_LEN
```

Writes the 64-byte MAC into `out[0..64]` and wipes `m` in place; bytes at `out[64..]` stay intact.

<div class="ref-item" id="std-crypto-HmacSha512-fork" data-of="std.crypto.HmacSha512"><a class="ref-name" href="#std-crypto-HmacSha512-fork">std.crypto.HmacSha512.fork</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L443" target="_blank" rel="noopener" title="std.crypto.HmacSha512.fork on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub fn std.crypto.HmacSha512.fork(m: HmacSha512) -> HmacSha512
```

Explicitly copies a running HMAC-SHA-512 state; the caller should wipe both copies.

<div class="ref-item" id="std-crypto-HmacSha512-is_wiped" data-of="std.crypto.HmacSha512"><a class="ref-name" href="#std-crypto-HmacSha512-is_wiped">std.crypto.HmacSha512.is_wiped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L431" target="_blank" rel="noopener" title="std.crypto.HmacSha512.is_wiped on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub fn std.crypto.HmacSha512.is_wiped(m: HmacSha512) -> bool
```

Whether both key-derived states of `m` have been wiped.

<div class="ref-item" id="std-crypto-HmacSha512-new" data-of="std.crypto.HmacSha512"><a class="ref-name" href="#std-crypto-HmacSha512-new">std.crypto.HmacSha512.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L406" target="_blank" rel="noopener" title="std.crypto.HmacSha512.new on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub fn std.crypto.HmacSha512.new(key: [u8]) -> HmacSha512
```

Starts a streaming HMAC-SHA-512 keyed with `key` (empty keys are zero-padded; keys longer than
128 bytes are hashed first).

<div class="ref-item" id="std-crypto-HmacSha512-update" data-of="std.crypto.HmacSha512"><a class="ref-name" href="#std-crypto-HmacSha512-update">std.crypto.HmacSha512.update</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L418" target="_blank" rel="noopener" title="std.crypto.HmacSha512.update on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub fn std.crypto.HmacSha512.update(mut m: HmacSha512, data: [u8]) requires !m.inner.is_wiped()
```

Absorbs `data` into the running HMAC-SHA-512 state. Refuses a wiped state.

<div class="ref-item" id="std-crypto-HmacSha512-wipe" data-of="std.crypto.HmacSha512"><a class="ref-name" href="#std-crypto-HmacSha512-wipe">std.crypto.HmacSha512.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L424" target="_blank" rel="noopener" title="std.crypto.HmacSha512.wipe on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub fn std.crypto.HmacSha512.wipe(mut m: HmacSha512)
```

Overwrites both key-derived SHA-512 states of `m` in place.

</div>

<div class="ref-item" id="std-crypto-Keccak256"><a class="ref-name" href="#std-crypto-Keccak256">std.crypto.Keccak256</a><a class="ref-of" href="#of-std-crypto-Keccak256">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L887" target="_blank" rel="noopener" title="std.crypto.Keccak256 on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub struct std.crypto.Keccak256
```

A running legacy (pre-FIPS 202) Keccak-256 digest (`32`-byte output, `136`-byte rate, `0x01`
`pad10*1` padding without the FIPS 202 `01` SHA-3 domain suffix).

Intentionally non-`Copy` so intermediate sponge state is never copied implicitly; call
`Keccak256.fork` to clone explicitly or `Keccak256.finish_into` to snapshot without
consuming the hasher. Wrap in `Secret` via `Wipe` for linear non-discardable enforcement.

<div class="ref-members" id="of-std-crypto-Keccak256">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-crypto-Keccak256-finish" data-of="std.crypto.Keccak256"><a class="ref-name" href="#std-crypto-Keccak256-finish">std.crypto.Keccak256.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L922" target="_blank" rel="noopener" title="std.crypto.Keccak256.finish on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Keccak256.finish(mut h: Keccak256) -> [u8; 32] requires !h.inner.wiped
```

Finishes `h` in place, wipes `h`, and returns the 32-byte legacy Keccak-256 digest.

<div class="ref-item" id="std-crypto-Keccak256-finish_into" data-of="std.crypto.Keccak256"><a class="ref-name" href="#std-crypto-Keccak256-finish_into">std.crypto.Keccak256.finish_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L911" target="_blank" rel="noopener" title="std.crypto.Keccak256.finish_into on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Keccak256.finish_into(h: Keccak256, mut out: [u8]) requires !h.inner.wiped && out.len == KECCAK256_LEN
```

Writes the 32-byte digest of everything absorbed so far into `out`, leaving `h` usable.

<div class="ref-item" id="std-crypto-Keccak256-finish_into_wipe" data-of="std.crypto.Keccak256"><a class="ref-name" href="#std-crypto-Keccak256-finish_into_wipe">std.crypto.Keccak256.finish_into_wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L917" target="_blank" rel="noopener" title="std.crypto.Keccak256.finish_into_wipe on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Keccak256.finish_into_wipe(mut h: Keccak256, mut out: [u8]) requires !h.inner.wiped && out.len >= KECCAK256_LEN
```

Finalizes `h` in place, writes 32 bytes into `out[0..32]` (leaving trailing bytes untouched), and wipes `h`.

<div class="ref-item" id="std-crypto-Keccak256-fork" data-of="std.crypto.Keccak256"><a class="ref-name" href="#std-crypto-Keccak256-fork">std.crypto.Keccak256.fork</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L903" target="_blank" rel="noopener" title="std.crypto.Keccak256.fork on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Keccak256.fork(h: Keccak256) -> Keccak256 requires !h.inner.wiped
```

Explicitly copies a running legacy Keccak-256 state; wipe both copies when hashing sensitive input.

<div class="ref-item" id="std-crypto-Keccak256-is_wiped" data-of="std.crypto.Keccak256"><a class="ref-name" href="#std-crypto-Keccak256-is_wiped">std.crypto.Keccak256.is_wiped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L895" target="_blank" rel="noopener" title="std.crypto.Keccak256.is_wiped on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Keccak256.is_wiped(h: Keccak256) -> bool
```

Whether `h` has been finished or wiped.

<div class="ref-item" id="std-crypto-Keccak256-new" data-of="std.crypto.Keccak256"><a class="ref-name" href="#std-crypto-Keccak256-new">std.crypto.Keccak256.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L891" target="_blank" rel="noopener" title="std.crypto.Keccak256.new on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Keccak256.new() -> Keccak256
```

Starts an empty legacy Keccak-256 digest.

<div class="ref-item" id="std-crypto-Keccak256-update" data-of="std.crypto.Keccak256"><a class="ref-name" href="#std-crypto-Keccak256-update">std.crypto.Keccak256.update</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L899" target="_blank" rel="noopener" title="std.crypto.Keccak256.update on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Keccak256.update(mut h: Keccak256, data: [u8]) requires !h.inner.wiped
```

Absorbs `data` of any length into `h`. Refuses a wiped state.

<div class="ref-item" id="std-crypto-Keccak256-wipe" data-of="std.crypto.Keccak256"><a class="ref-name" href="#std-crypto-Keccak256-wipe">std.crypto.Keccak256.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L907" target="_blank" rel="noopener" title="std.crypto.Keccak256.wipe on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Keccak256.wipe(mut h: Keccak256)
```

Overwrites the sponge state of `h` in place and marks `h` wiped. Idempotent.

</div>

<div class="ref-item" id="std-crypto-ScryptParams"><a class="ref-name" href="#std-crypto-ScryptParams">std.crypto.ScryptParams</a><a class="ref-of" href="#of-std-crypto-ScryptParams">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/scrypt.blood#L92" target="_blank" rel="noopener" title="std.crypto.ScryptParams on GitHub">std/crypto/scrypt.blood ↗</a></div>

```blood sig
pub struct std.crypto.ScryptParams
```

Validated RFC 7914 scrypt cost parameters (`N = 2^log_n`, block size `r`, parallelization `p`).

Fields are private so every instance is guaranteed to satisfy `1 <= log_n <= 22`, `r >= 1`,
`log_n < 16 * r` (RFC 7914 §6 `N < 2^(128 * r / 8)`), `p >= 1`, `r * p < 2^30`, and the
`max_mem` cap passed to `ScryptParams.new`.

<div class="ref-members" id="of-std-crypto-ScryptParams">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-crypto-ScryptParams-interactive" data-of="std.crypto.ScryptParams"><a class="ref-name" href="#std-crypto-ScryptParams-interactive">std.crypto.ScryptParams.interactive</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/scrypt.blood#L152" target="_blank" rel="noopener" title="std.crypto.ScryptParams.interactive on GitHub">std/crypto/scrypt.blood ↗</a></div>

```blood sig
pub fn std.crypto.ScryptParams.interactive() -> ScryptParams
```

Interactive scrypt preset (`log_n = 15`, `r = 8`, `p = 1`; `N = 32_768`, ~32 MiB working memory).

<div class="ref-item" id="std-crypto-ScryptParams-log_n" data-of="std.crypto.ScryptParams"><a class="ref-name" href="#std-crypto-ScryptParams-log_n">std.crypto.ScryptParams.log_n</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/scrypt.blood#L165" target="_blank" rel="noopener" title="std.crypto.ScryptParams.log_n on GitHub">std/crypto/scrypt.blood ↗</a></div>

```blood sig
pub fn std.crypto.ScryptParams.log_n(params: ScryptParams) -> u8
```

Returns `log_n`, where `N = 2^log_n`.

<div class="ref-item" id="std-crypto-ScryptParams-memory_bytes" data-of="std.crypto.ScryptParams"><a class="ref-name" href="#std-crypto-ScryptParams-memory_bytes">std.crypto.ScryptParams.memory_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/scrypt.blood#L179" target="_blank" rel="noopener" title="std.crypto.ScryptParams.memory_bytes on GitHub">std/crypto/scrypt.blood ↗</a></div>

```blood sig
pub fn std.crypto.ScryptParams.memory_bytes(params: ScryptParams) -> u64
```

Returns the logical payload size in bytes of the `B`, `V`, and `XY` working buffers:
`128 * r * ((1 << log_n) + p + 2)` (excluding output, stack, allocator overhead, and spare
vector capacity).

<div class="ref-item" id="std-crypto-ScryptParams-new" data-of="std.crypto.ScryptParams"><a class="ref-name" href="#std-crypto-ScryptParams-new">std.crypto.ScryptParams.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/scrypt.blood#L139" target="_blank" rel="noopener" title="std.crypto.ScryptParams.new on GitHub">std/crypto/scrypt.blood ↗</a></div>

```blood sig
pub fn std.crypto.ScryptParams.new(log_n: u8, r: u32, p: u32, max_mem: u64 = SCRYPT_DEFAULT_MAX_MEM) -> ScryptParams fails { ScryptError }
```

Validates `(log_n, r, p)` against RFC 7914 §6 and ensures the logical `B`/`V`/`XY` payload size
`128 * r * ((1 << log_n) + p + 2)` does not exceed `max_mem` (default: 128 MiB).

Validation runs in order: `InvalidLogN` (global `1..=22` range), `InvalidBlockSize` (`r == 0`),
`InvalidLogN` (`log_n >= 16 * r`), `InvalidParallelism` (`p == 0` or `r * p >= 2^30`), then
`MemoryLimitExceeded`.

For untrusted inputs, `max_mem` alone does not prevent excessive CPU work (sequential cost
scales as `4 * N * r * p` Salsa20/8 calls, where `N = 1 << log_n`, even within the default
`max_mem`); see the module-level doc and enforce separate upper bounds on `log_n`, `r`, `p`,
and `N * r * p` (plus `out_len` when calling `scrypt`).

<div class="ref-item" id="std-crypto-ScryptParams-owasp" data-of="std.crypto.ScryptParams"><a class="ref-name" href="#std-crypto-ScryptParams-owasp">std.crypto.ScryptParams.owasp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/scrypt.blood#L159" target="_blank" rel="noopener" title="std.crypto.ScryptParams.owasp on GitHub">std/crypto/scrypt.blood ↗</a></div>

```blood sig
pub fn std.crypto.ScryptParams.owasp() -> ScryptParams
```

OWASP-recommended scrypt preset (`log_n = 15`, `r = 8`, `p = 3`; `N = 32_768`, ~32 MiB working
memory).

<div class="ref-item" id="std-crypto-ScryptParams-p" data-of="std.crypto.ScryptParams"><a class="ref-name" href="#std-crypto-ScryptParams-p">std.crypto.ScryptParams.p</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/scrypt.blood#L173" target="_blank" rel="noopener" title="std.crypto.ScryptParams.p on GitHub">std/crypto/scrypt.blood ↗</a></div>

```blood sig
pub fn std.crypto.ScryptParams.p(params: ScryptParams) -> u32
```

Returns the parallelization parameter `p`.

<div class="ref-item" id="std-crypto-ScryptParams-r" data-of="std.crypto.ScryptParams"><a class="ref-name" href="#std-crypto-ScryptParams-r">std.crypto.ScryptParams.r</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/scrypt.blood#L169" target="_blank" rel="noopener" title="std.crypto.ScryptParams.r on GitHub">std/crypto/scrypt.blood ↗</a></div>

```blood sig
pub fn std.crypto.ScryptParams.r(params: ScryptParams) -> u32
```

Returns the block-size parameter `r`.

</div>

<div class="ref-item" id="std-crypto-Secret"><a class="ref-name" href="#std-crypto-Secret">std.crypto.Secret</a><a class="ref-of" href="#of-std-crypto-Secret">17 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/secret.blood#L51" target="_blank" rel="noopener" title="std.crypto.Secret on GitHub">std/crypto/secret.blood ↗</a></div>

```blood sig
pub linear struct std.crypto.Secret<T>
```

Linear wrapper guarding heap-boxed secret material until it is explicitly wiped and consumed.

<div class="ref-members" id="of-std-crypto-Secret">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-crypto-Secret-ed25519_keygen" data-of="std.crypto.Secret"><a class="ref-name" href="#std-crypto-Secret-ed25519_keygen">std.crypto.Secret.ed25519_keygen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/secret.blood#L151" target="_blank" rel="noopener" title="std.crypto.Secret.ed25519_keygen on GitHub">std/crypto/secret.blood ↗</a></div>

```blood sig
pub fn std.crypto.Secret.ed25519_keygen() -> Secret<[u8; 32]> needs { std.sys.Random } fails { std.os.Errno }
```

Generate a fresh 32-byte Ed25519 seed from OS entropy directly into a heap-boxed
`Secret<[u8; 32]>`, wiping the temporary entropy buffer.

<div class="ref-item" id="std-crypto-Secret-ed25519_public" data-of="std.crypto.Secret"><a class="ref-name" href="#std-crypto-Secret-ed25519_public">std.crypto.Secret.ed25519_public</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/secret.blood#L162" target="_blank" rel="noopener" title="std.crypto.Secret.ed25519_public on GitHub">std/crypto/secret.blood ↗</a></div>

```blood sig
pub fn std.crypto.Secret.ed25519_public(s: Secret<[u8; 32]>) -> [u8; 32]
```

Derive the Ed25519 public key from a `Secret<[u8; 32]>` seed without copying the seed out.

<div class="ref-item" id="std-crypto-Secret-ed25519_sign_bytes" data-of="std.crypto.Secret"><a class="ref-name" href="#std-crypto-Secret-ed25519_sign_bytes">std.crypto.Secret.ed25519_sign_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/secret.blood#L168" target="_blank" rel="noopener" title="std.crypto.Secret.ed25519_sign_bytes on GitHub">std/crypto/secret.blood ↗</a></div>

```blood sig
pub fn std.crypto.Secret.ed25519_sign_bytes(s: Secret<[u8; 32]>, message: [u8]) -> [u8; 64]
```

Deterministically sign `message` with a `Secret<[u8; 32]>` Ed25519 seed without copying the
seed out.

<div class="ref-item" id="std-crypto-Secret-expose_bytes" data-of="std.crypto.Secret"><a class="ref-name" href="#std-crypto-Secret-expose_bytes">std.crypto.Secret.expose_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/secret.blood#L94" target="_blank" rel="noopener" title="std.crypto.Secret.expose_bytes on GitHub">std/crypto/secret.blood ↗</a></div>

```blood sig
pub fn std.crypto.Secret.expose_bytes<T: SecretBytes>(s: Secret<T>) -> [u8] from { s }
```

Borrow byte-backed secret material as a read-only `[u8]` slice tied to `s`. Because `[u8]` does
not implicitly convert to `[u8; N]`, callers cannot silently copy a fixed-size key array out.

<div class="ref-item" id="std-crypto-Secret-from_mut" data-of="std.crypto.Secret"><a class="ref-name" href="#std-crypto-Secret-from_mut">std.crypto.Secret.from_mut</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/secret.blood#L84" target="_blank" rel="noopener" title="std.crypto.Secret.from_mut on GitHub">std/crypto/secret.blood ↗</a></div>

```blood sig
pub fn std.crypto.Secret.from_mut<T: Wipe + std.Storable>(mut src: T) -> Secret<T>
```

Move a stack or owned secret into a heap-boxed `Secret<T>`, leaving `src` wiped or empty.

The heap slot starts as `Wipe.wipe_blank` and `Wipe.wipe_transfer` fills it straight from
`src`: fixed-size values are copied field by field or byte by byte into the slot and `src` is
zeroed in place, and owned buffers hand their allocation over. This removes the whole-value
stack copy and the heap clone; individual scalar register or frame spills (notably in
unoptimized or `--dev` codegen) remain backend-controlled. `T` needs no `std.Clone`.

<div class="ref-item" id="std-crypto-Secret-init_with" data-of="std.crypto.Secret"><a class="ref-name" href="#std-crypto-Secret-init_with">std.crypto.Secret.init_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/secret.blood#L70" target="_blank" rel="noopener" title="std.crypto.Secret.init_with on GitHub">std/crypto/secret.blood ↗</a></div>

```blood sig
pub fn std.crypto.Secret.init_with<T: Wipe>(move initial: T, init: |mut T| -> () from { init }) -> Secret<T>
```

Allocate the secret's heap slot with `initial` (typically zeros) and populate it directly in
place via `init`, so secret bytes never touch the caller's stack frame. Pass zeros: a secret
given as `initial` can leave a copy on the stack.

<div class="ref-item" id="std-crypto-Secret-new" data-of="std.crypto.Secret"><a class="ref-name" href="#std-crypto-Secret-new">std.crypto.Secret.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/secret.blood#L63" target="_blank" rel="noopener" title="std.crypto.Secret.new on GitHub">std/crypto/secret.blood ↗</a></div>

```blood sig
pub fn std.crypto.Secret.new<T: Wipe>(move value: T) -> Secret<T>
```

Wrap `value` in a heap-boxed linear `Secret<T>`. Prefer `Secret.init_with` or
`Secret.from_mut` for stack-allocated `copy` secrets so no unzeroed copy remains on the
caller's stack.

<div class="ref-item" id="std-crypto-Secret-sip_hash13" data-of="std.crypto.Secret"><a class="ref-name" href="#std-crypto-Secret-sip_hash13">std.crypto.Secret.sip_hash13</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/secret.blood#L130" target="_blank" rel="noopener" title="std.crypto.Secret.sip_hash13 on GitHub">std/crypto/secret.blood ↗</a></div>

```blood sig
pub fn std.crypto.Secret.sip_hash13(s: Secret<SipKey>, data: [u8]) -> u64
```

Compute SipHash-1-3 directly from a `Secret<SipKey>` without copying the key out.

<div class="ref-item" id="std-crypto-Secret-sip_hash13_le" data-of="std.crypto.Secret"><a class="ref-name" href="#std-crypto-Secret-sip_hash13_le">std.crypto.Secret.sip_hash13_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/secret.blood#L137" target="_blank" rel="noopener" title="std.crypto.Secret.sip_hash13_le on GitHub">std/crypto/secret.blood ↗</a></div>

```blood sig
pub fn std.crypto.Secret.sip_hash13_le(s: Secret<SipKey>, v: u64, n: u64) -> u64 requires n <= 8
```

Compute SipHash-1-3 over the low `n` (`0..=8`) little-endian bytes of `v` using `Secret<SipKey>`.

<div class="ref-item" id="std-crypto-Secret-sip_hash24" data-of="std.crypto.Secret"><a class="ref-name" href="#std-crypto-Secret-sip_hash24">std.crypto.Secret.sip_hash24</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/secret.blood#L144" target="_blank" rel="noopener" title="std.crypto.Secret.sip_hash24 on GitHub">std/crypto/secret.blood ↗</a></div>

```blood sig
pub fn std.crypto.Secret.sip_hash24(s: Secret<SipKey>, data: [u8]) -> u64
```

Compute SipHash-2-4 directly from a `Secret<SipKey>` without copying the key out.

<div class="ref-item" id="std-crypto-Secret-wipe" data-of="std.crypto.Secret"><a class="ref-name" href="#std-crypto-Secret-wipe">std.crypto.Secret.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/secret.blood#L183" target="_blank" rel="noopener" title="std.crypto.Secret.wipe on GitHub">std/crypto/secret.blood ↗</a></div>

```blood sig
pub fn std.crypto.Secret.wipe<T: Wipe>(move s: Secret<T>)
```

Overwrite the heap-boxed secret payload directly in place, free its slot, and consume the
linear `Secret<T>`.

<div class="ref-item" id="std-crypto-Secret-wipe_with" data-of="std.crypto.Secret"><a class="ref-name" href="#std-crypto-Secret-wipe_with">std.crypto.Secret.wipe_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/secret.blood#L193" target="_blank" rel="noopener" title="std.crypto.Secret.wipe_with on GitHub">std/crypto/secret.blood ↗</a></div>

```blood sig
pub fn std.crypto.Secret.wipe_with<T: Wipe>(move s: Secret<T>, f: |mut T| -> () from { f })
```

Run custom cleanup `f` on the heap-boxed secret payload in place, then unconditionally call
`Wipe.wipe_in_place` before freeing the slot and consuming the linear `Secret<T>`.
Requiring `T: Wipe` ensures a no-op closure cannot discharge linearity without wiping.

<div class="ref-item" id="std-crypto-Secret-with_bytes" data-of="std.crypto.Secret"><a class="ref-name" href="#std-crypto-Secret-with_bytes">std.crypto.Secret.with_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/secret.blood#L101" target="_blank" rel="noopener" title="std.crypto.Secret.with_bytes on GitHub">std/crypto/secret.blood ↗</a></div>

```blood sig
pub fn std.crypto.Secret.with_bytes<T: SecretBytes, R: ?Discard>(s: Secret<T>, f: |[u8]| -> R from { f }) -> R
```

Run `f` with a borrowed `[u8]` slice of `s` without copying or disarming linearity.

<div class="ref-item" id="std-crypto-Secret-with_bytes_try" data-of="std.crypto.Secret"><a class="ref-name" href="#std-crypto-Secret-with_bytes_try">std.crypto.Secret.with_bytes_try</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/secret.blood#L108" target="_blank" rel="noopener" title="std.crypto.Secret.with_bytes_try on GitHub">std/crypto/secret.blood ↗</a></div>

```blood sig
pub fn std.crypto.Secret.with_bytes_try<T: SecretBytes, R: ?Discard>(s: Secret<T>, f: |[u8]| -> R from { f } fails E) -> R fails E
```

Fallible variant of `Secret.with_bytes`.

<div class="ref-item" id="std-crypto-Secret-with_secret" data-of="std.crypto.Secret"><a class="ref-name" href="#std-crypto-Secret-with_secret">std.crypto.Secret.with_secret</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/secret.blood#L116" target="_blank" rel="noopener" title="std.crypto.Secret.with_secret on GitHub">std/crypto/secret.blood ↗</a></div>

```blood sig
pub fn std.crypto.Secret.with_secret<T: SecretStruct, R: ?Discard>(s: Secret<T>, f: |view T| -> R from { f }) -> R
```

Run `f` with a borrowed `view T` of a non-byte secret struct without disarming linearity.
`T` must opt into `SecretStruct`, whose contract keeps `view T` from being copied out.

<div class="ref-item" id="std-crypto-Secret-with_secret_try" data-of="std.crypto.Secret"><a class="ref-name" href="#std-crypto-Secret-with_secret_try">std.crypto.Secret.with_secret_try</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/secret.blood#L123" target="_blank" rel="noopener" title="std.crypto.Secret.with_secret_try on GitHub">std/crypto/secret.blood ↗</a></div>

```blood sig
pub fn std.crypto.Secret.with_secret_try<T: SecretStruct, R: ?Discard>(s: Secret<T>, f: |view T| -> R from { f } fails E) -> R fails E
```

Fallible variant of `Secret.with_secret`.

<div class="ref-item" id="std-crypto-Secret-zeroize" data-of="std.crypto.Secret"><a class="ref-name" href="#std-crypto-Secret-zeroize">std.crypto.Secret.zeroize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/secret.blood#L174" target="_blank" rel="noopener" title="std.crypto.Secret.zeroize on GitHub">std/crypto/secret.blood ↗</a></div>

```blood sig
pub fn std.crypto.Secret.zeroize<T: Wipe>(mut s: Secret<T>)
```

Overwrite the heap-boxed secret payload in place without consuming the linear wrapper.

</div>

<div class="ref-item" id="std-crypto-Sha1"><a class="ref-name" href="#std-crypto-Sha1">std.crypto.Sha1</a><a class="ref-of" href="#of-std-crypto-Sha1">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha1.blood#L337" target="_blank" rel="noopener" title="std.crypto.Sha1 on GitHub">std/crypto/sha1.blood ↗</a></div>

```blood sig
pub struct std.crypto.Sha1
```

A running FIPS 180-4 SHA-1 digest keeping native 32-bit chaining words and a 64-byte partial
block. Legacy formats only: SHA-1 is broken for collision resistance; use `Sha256` for
authentication or integrity against an attacker.

<div class="ref-members" id="of-std-crypto-Sha1">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-crypto-Sha1-finish" data-of="std.crypto.Sha1"><a class="ref-name" href="#std-crypto-Sha1-finish">std.crypto.Sha1.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha1.blood#L483" target="_blank" rel="noopener" title="std.crypto.Sha1.finish on GitHub">std/crypto/sha1.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha1.finish(mut h: Sha1) -> [u8; 20] requires !h.wiped
```

Finishes `h` in place, wipes `h`, and returns the 20-byte digest.

<div class="ref-item" id="std-crypto-Sha1-finish_into" data-of="std.crypto.Sha1"><a class="ref-name" href="#std-crypto-Sha1-finish_into">std.crypto.Sha1.finish_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha1.blood#L477" target="_blank" rel="noopener" title="std.crypto.Sha1.finish_into on GitHub">std/crypto/sha1.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha1.finish_into(h: Sha1, mut out: [u8]) requires !h.wiped && out.len == 20
```

Writes the digest of everything absorbed so far into `out`, leaving `h` usable.

<div class="ref-item" id="std-crypto-Sha1-finish_into_wipe" data-of="std.crypto.Sha1"><a class="ref-name" href="#std-crypto-Sha1-finish_into_wipe">std.crypto.Sha1.finish_into_wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha1.blood#L461" target="_blank" rel="noopener" title="std.crypto.Sha1.finish_into_wipe on GitHub">std/crypto/sha1.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha1.finish_into_wipe(mut h: Sha1, mut out: [u8]) requires !h.wiped && out.len >= 20
```

Pads `h` in place (FIPS 180-4 §5.1.1), writes the 20-byte big-endian digest into `out`,
and wipes `h`.

<div class="ref-item" id="std-crypto-Sha1-is_wiped" data-of="std.crypto.Sha1"><a class="ref-name" href="#std-crypto-Sha1-is_wiped">std.crypto.Sha1.is_wiped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha1.blood#L438" target="_blank" rel="noopener" title="std.crypto.Sha1.is_wiped on GitHub">std/crypto/sha1.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha1.is_wiped(h: Sha1) -> bool
```

Whether `h` has been finished or wiped and requires `Sha1.reset` before reuse.

<div class="ref-item" id="std-crypto-Sha1-new" data-of="std.crypto.Sha1"><a class="ref-name" href="#std-crypto-Sha1-new">std.crypto.Sha1.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha1.blood#L370" target="_blank" rel="noopener" title="std.crypto.Sha1.new on GitHub">std/crypto/sha1.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha1.new() -> Sha1
```

Starts an empty SHA-1 digest.

<div class="ref-item" id="std-crypto-Sha1-reset" data-of="std.crypto.Sha1"><a class="ref-name" href="#std-crypto-Sha1-reset">std.crypto.Sha1.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha1.blood#L430" target="_blank" rel="noopener" title="std.crypto.Sha1.reset on GitHub">std/crypto/sha1.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha1.reset(mut h: Sha1)
```

Restarts `h` from the FIPS 180-4 initial hash value after wiping its old state, so a digest
that was finished or wiped can absorb a new message.

<div class="ref-item" id="std-crypto-Sha1-update" data-of="std.crypto.Sha1"><a class="ref-name" href="#std-crypto-Sha1-update">std.crypto.Sha1.update</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha1.blood#L403" target="_blank" rel="noopener" title="std.crypto.Sha1.update on GitHub">std/crypto/sha1.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha1.update(mut h: Sha1, data: [u8]) requires !h.wiped
```

Absorbs `data` of any length, compressing full 64-byte blocks directly (using the 2-block SIMD
schedule whenever 128 or more aligned bytes remain) and wiping any temporary message schedule.
Refuses a wiped state: call `Sha1.reset` first to start a new message.

<div class="ref-item" id="std-crypto-Sha1-wipe" data-of="std.crypto.Sha1"><a class="ref-name" href="#std-crypto-Sha1-wipe">std.crypto.Sha1.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha1.blood#L420" target="_blank" rel="noopener" title="std.crypto.Sha1.wipe on GitHub">std/crypto/sha1.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha1.wipe(mut h: Sha1)
```

Overwrites the chaining state and partial block of `h` in place, resets counters, and marks
`h` wiped. Idempotent: wiping an already wiped state is always safe.

</div>

<div class="ref-item" id="std-crypto-Sha256"><a class="ref-name" href="#std-crypto-Sha256">std.crypto.Sha256</a><a class="ref-of" href="#of-std-crypto-Sha256">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha256.blood#L39" target="_blank" rel="noopener" title="std.crypto.Sha256 on GitHub">std/crypto/sha256.blood ↗</a></div>

```blood sig
pub struct std.crypto.Sha256
```

A running FIPS 180-4 SHA-256 digest keeping native 32-bit chaining words so
`sha256_blocks` compresses directly in place.

<div class="ref-members" id="of-std-crypto-Sha256">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-crypto-Sha256-finish" data-of="std.crypto.Sha256"><a class="ref-name" href="#std-crypto-Sha256-finish">std.crypto.Sha256.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha256.blood#L165" target="_blank" rel="noopener" title="std.crypto.Sha256.finish on GitHub">std/crypto/sha256.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha256.finish(mut h: Sha256) -> [u8; 32] requires !h.wiped
```

Finishes `h` in place, wipes `h`, and returns the 32-byte digest.

<div class="ref-item" id="std-crypto-Sha256-finish_into" data-of="std.crypto.Sha256"><a class="ref-name" href="#std-crypto-Sha256-finish_into">std.crypto.Sha256.finish_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha256.blood#L159" target="_blank" rel="noopener" title="std.crypto.Sha256.finish_into on GitHub">std/crypto/sha256.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha256.finish_into(h: Sha256, mut out: [u8]) requires !h.wiped && out.len == 32
```

Writes the digest of everything absorbed so far into `out`, leaving `h` usable.

<div class="ref-item" id="std-crypto-Sha256-finish_into_wipe" data-of="std.crypto.Sha256"><a class="ref-name" href="#std-crypto-Sha256-finish_into_wipe">std.crypto.Sha256.finish_into_wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha256.blood#L141" target="_blank" rel="noopener" title="std.crypto.Sha256.finish_into_wipe on GitHub">std/crypto/sha256.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha256.finish_into_wipe(mut h: Sha256, mut out: [u8]) requires !h.wiped && out.len >= 32
```

Pads `h` in place (FIPS 180-4 §5.1.1), writes the 32-byte big-endian digest into `out`,
and wipes `h`.

<div class="ref-item" id="std-crypto-Sha256-is_wiped" data-of="std.crypto.Sha256"><a class="ref-name" href="#std-crypto-Sha256-is_wiped">std.crypto.Sha256.is_wiped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha256.blood#L134" target="_blank" rel="noopener" title="std.crypto.Sha256.is_wiped on GitHub">std/crypto/sha256.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha256.is_wiped(h: Sha256) -> bool
```

Whether `h` has been finished or wiped and requires `Sha256.reset` before reuse.

<div class="ref-item" id="std-crypto-Sha256-new" data-of="std.crypto.Sha256"><a class="ref-name" href="#std-crypto-Sha256-new">std.crypto.Sha256.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha256.blood#L67" target="_blank" rel="noopener" title="std.crypto.Sha256.new on GitHub">std/crypto/sha256.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha256.new() -> Sha256
```

Starts an empty SHA-256 digest.

<div class="ref-item" id="std-crypto-Sha256-reset" data-of="std.crypto.Sha256"><a class="ref-name" href="#std-crypto-Sha256-reset">std.crypto.Sha256.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha256.blood#L126" target="_blank" rel="noopener" title="std.crypto.Sha256.reset on GitHub">std/crypto/sha256.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha256.reset(mut h: Sha256)
```

Restarts `h` from the FIPS 180-4 initial hash value after wiping its old state, so a digest
that was finished or wiped can absorb a new message.

<div class="ref-item" id="std-crypto-Sha256-update" data-of="std.crypto.Sha256"><a class="ref-name" href="#std-crypto-Sha256-update">std.crypto.Sha256.update</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha256.blood#L99" target="_blank" rel="noopener" title="std.crypto.Sha256.update on GitHub">std/crypto/sha256.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha256.update(mut h: Sha256, data: [u8]) requires !h.wiped
```

Absorbs `data` of any length, routing full 64-byte blocks directly to `sha256_blocks`.
Refuses a wiped state: call `Sha256.reset` first to start a new message.

<div class="ref-item" id="std-crypto-Sha256-wipe" data-of="std.crypto.Sha256"><a class="ref-name" href="#std-crypto-Sha256-wipe">std.crypto.Sha256.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha256.blood#L116" target="_blank" rel="noopener" title="std.crypto.Sha256.wipe on GitHub">std/crypto/sha256.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha256.wipe(mut h: Sha256)
```

Overwrites the chaining state and partial block of `h` in place, resets counters, and marks
`h` wiped. Idempotent: wiping an already wiped state is always safe.

</div>

<div class="ref-item" id="std-crypto-Sha3_224"><a class="ref-name" href="#std-crypto-Sha3_224">std.crypto.Sha3_224</a><a class="ref-of" href="#of-std-crypto-Sha3_224">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L554" target="_blank" rel="noopener" title="std.crypto.Sha3_224 on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub struct std.crypto.Sha3_224
```

A running FIPS 202 SHA3-224 digest (`28`-byte output, `144`-byte rate).

Intentionally non-`Copy` so intermediate sponge state is never copied implicitly; call
`Sha3_224.fork` to clone explicitly or `Sha3_224.finish_into` to snapshot without consuming
the hasher. Wrap in `Secret` via `Wipe` for linear non-discardable enforcement.

<div class="ref-members" id="of-std-crypto-Sha3_224">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-crypto-Sha3_224-finish" data-of="std.crypto.Sha3_224"><a class="ref-name" href="#std-crypto-Sha3_224-finish">std.crypto.Sha3_224.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L589" target="_blank" rel="noopener" title="std.crypto.Sha3_224.finish on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha3_224.finish(mut h: Sha3_224) -> [u8; 28] requires !h.inner.wiped
```

Finishes `h` in place, wipes `h`, and returns the 28-byte SHA3-224 digest.

<div class="ref-item" id="std-crypto-Sha3_224-finish_into" data-of="std.crypto.Sha3_224"><a class="ref-name" href="#std-crypto-Sha3_224-finish_into">std.crypto.Sha3_224.finish_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L578" target="_blank" rel="noopener" title="std.crypto.Sha3_224.finish_into on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha3_224.finish_into(h: Sha3_224, mut out: [u8]) requires !h.inner.wiped && out.len == SHA3_224_LEN
```

Writes the 28-byte digest of everything absorbed so far into `out`, leaving `h` usable.

<div class="ref-item" id="std-crypto-Sha3_224-finish_into_wipe" data-of="std.crypto.Sha3_224"><a class="ref-name" href="#std-crypto-Sha3_224-finish_into_wipe">std.crypto.Sha3_224.finish_into_wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L584" target="_blank" rel="noopener" title="std.crypto.Sha3_224.finish_into_wipe on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha3_224.finish_into_wipe(mut h: Sha3_224, mut out: [u8]) requires !h.inner.wiped && out.len >= SHA3_224_LEN
```

Finalizes `h` in place, writes 28 bytes into `out[0..28]` (leaving trailing bytes untouched), and wipes `h`.

<div class="ref-item" id="std-crypto-Sha3_224-fork" data-of="std.crypto.Sha3_224"><a class="ref-name" href="#std-crypto-Sha3_224-fork">std.crypto.Sha3_224.fork</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L570" target="_blank" rel="noopener" title="std.crypto.Sha3_224.fork on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha3_224.fork(h: Sha3_224) -> Sha3_224 requires !h.inner.wiped
```

Explicitly copies a running SHA3-224 state; wipe both copies when hashing sensitive input.

<div class="ref-item" id="std-crypto-Sha3_224-is_wiped" data-of="std.crypto.Sha3_224"><a class="ref-name" href="#std-crypto-Sha3_224-is_wiped">std.crypto.Sha3_224.is_wiped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L562" target="_blank" rel="noopener" title="std.crypto.Sha3_224.is_wiped on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha3_224.is_wiped(h: Sha3_224) -> bool
```

Whether `h` has been finished or wiped.

<div class="ref-item" id="std-crypto-Sha3_224-new" data-of="std.crypto.Sha3_224"><a class="ref-name" href="#std-crypto-Sha3_224-new">std.crypto.Sha3_224.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L558" target="_blank" rel="noopener" title="std.crypto.Sha3_224.new on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha3_224.new() -> Sha3_224
```

Starts an empty SHA3-224 digest.

<div class="ref-item" id="std-crypto-Sha3_224-update" data-of="std.crypto.Sha3_224"><a class="ref-name" href="#std-crypto-Sha3_224-update">std.crypto.Sha3_224.update</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L566" target="_blank" rel="noopener" title="std.crypto.Sha3_224.update on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha3_224.update(mut h: Sha3_224, data: [u8]) requires !h.inner.wiped
```

Absorbs `data` of any length into `h`. Refuses a wiped state.

<div class="ref-item" id="std-crypto-Sha3_224-wipe" data-of="std.crypto.Sha3_224"><a class="ref-name" href="#std-crypto-Sha3_224-wipe">std.crypto.Sha3_224.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L574" target="_blank" rel="noopener" title="std.crypto.Sha3_224.wipe on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha3_224.wipe(mut h: Sha3_224)
```

Overwrites the sponge state of `h` in place and marks `h` wiped. Idempotent.

</div>

<div class="ref-item" id="std-crypto-Sha3_256"><a class="ref-name" href="#std-crypto-Sha3_256">std.crypto.Sha3_256</a><a class="ref-of" href="#of-std-crypto-Sha3_256">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L606" target="_blank" rel="noopener" title="std.crypto.Sha3_256 on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub struct std.crypto.Sha3_256
```

A running FIPS 202 SHA3-256 digest (`32`-byte output, `136`-byte rate).

Intentionally non-`Copy` so intermediate sponge state is never copied implicitly; call
`Sha3_256.fork` to clone explicitly or `Sha3_256.finish_into` to snapshot without consuming
the hasher. Wrap in `Secret` via `Wipe` for linear non-discardable enforcement.

<div class="ref-members" id="of-std-crypto-Sha3_256">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-crypto-Sha3_256-finish" data-of="std.crypto.Sha3_256"><a class="ref-name" href="#std-crypto-Sha3_256-finish">std.crypto.Sha3_256.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L641" target="_blank" rel="noopener" title="std.crypto.Sha3_256.finish on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha3_256.finish(mut h: Sha3_256) -> [u8; 32] requires !h.inner.wiped
```

Finishes `h` in place, wipes `h`, and returns the 32-byte SHA3-256 digest.

<div class="ref-item" id="std-crypto-Sha3_256-finish_into" data-of="std.crypto.Sha3_256"><a class="ref-name" href="#std-crypto-Sha3_256-finish_into">std.crypto.Sha3_256.finish_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L630" target="_blank" rel="noopener" title="std.crypto.Sha3_256.finish_into on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha3_256.finish_into(h: Sha3_256, mut out: [u8]) requires !h.inner.wiped && out.len == SHA3_256_LEN
```

Writes the 32-byte digest of everything absorbed so far into `out`, leaving `h` usable.

<div class="ref-item" id="std-crypto-Sha3_256-finish_into_wipe" data-of="std.crypto.Sha3_256"><a class="ref-name" href="#std-crypto-Sha3_256-finish_into_wipe">std.crypto.Sha3_256.finish_into_wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L636" target="_blank" rel="noopener" title="std.crypto.Sha3_256.finish_into_wipe on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha3_256.finish_into_wipe(mut h: Sha3_256, mut out: [u8]) requires !h.inner.wiped && out.len >= SHA3_256_LEN
```

Finalizes `h` in place, writes 32 bytes into `out[0..32]` (leaving trailing bytes untouched), and wipes `h`.

<div class="ref-item" id="std-crypto-Sha3_256-fork" data-of="std.crypto.Sha3_256"><a class="ref-name" href="#std-crypto-Sha3_256-fork">std.crypto.Sha3_256.fork</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L622" target="_blank" rel="noopener" title="std.crypto.Sha3_256.fork on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha3_256.fork(h: Sha3_256) -> Sha3_256 requires !h.inner.wiped
```

Explicitly copies a running SHA3-256 state; wipe both copies when hashing sensitive input.

<div class="ref-item" id="std-crypto-Sha3_256-is_wiped" data-of="std.crypto.Sha3_256"><a class="ref-name" href="#std-crypto-Sha3_256-is_wiped">std.crypto.Sha3_256.is_wiped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L614" target="_blank" rel="noopener" title="std.crypto.Sha3_256.is_wiped on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha3_256.is_wiped(h: Sha3_256) -> bool
```

Whether `h` has been finished or wiped.

<div class="ref-item" id="std-crypto-Sha3_256-new" data-of="std.crypto.Sha3_256"><a class="ref-name" href="#std-crypto-Sha3_256-new">std.crypto.Sha3_256.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L610" target="_blank" rel="noopener" title="std.crypto.Sha3_256.new on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha3_256.new() -> Sha3_256
```

Starts an empty SHA3-256 digest.

<div class="ref-item" id="std-crypto-Sha3_256-update" data-of="std.crypto.Sha3_256"><a class="ref-name" href="#std-crypto-Sha3_256-update">std.crypto.Sha3_256.update</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L618" target="_blank" rel="noopener" title="std.crypto.Sha3_256.update on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha3_256.update(mut h: Sha3_256, data: [u8]) requires !h.inner.wiped
```

Absorbs `data` of any length into `h`. Refuses a wiped state.

<div class="ref-item" id="std-crypto-Sha3_256-wipe" data-of="std.crypto.Sha3_256"><a class="ref-name" href="#std-crypto-Sha3_256-wipe">std.crypto.Sha3_256.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L626" target="_blank" rel="noopener" title="std.crypto.Sha3_256.wipe on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha3_256.wipe(mut h: Sha3_256)
```

Overwrites the sponge state of `h` in place and marks `h` wiped. Idempotent.

</div>

<div class="ref-item" id="std-crypto-Sha3_384"><a class="ref-name" href="#std-crypto-Sha3_384">std.crypto.Sha3_384</a><a class="ref-of" href="#of-std-crypto-Sha3_384">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L658" target="_blank" rel="noopener" title="std.crypto.Sha3_384 on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub struct std.crypto.Sha3_384
```

A running FIPS 202 SHA3-384 digest (`48`-byte output, `104`-byte rate).

Intentionally non-`Copy` so intermediate sponge state is never copied implicitly; call
`Sha3_384.fork` to clone explicitly or `Sha3_384.finish_into` to snapshot without consuming
the hasher. Wrap in `Secret` via `Wipe` for linear non-discardable enforcement.

<div class="ref-members" id="of-std-crypto-Sha3_384">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-crypto-Sha3_384-finish" data-of="std.crypto.Sha3_384"><a class="ref-name" href="#std-crypto-Sha3_384-finish">std.crypto.Sha3_384.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L693" target="_blank" rel="noopener" title="std.crypto.Sha3_384.finish on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha3_384.finish(mut h: Sha3_384) -> [u8; 48] requires !h.inner.wiped
```

Finishes `h` in place, wipes `h`, and returns the 48-byte SHA3-384 digest.

<div class="ref-item" id="std-crypto-Sha3_384-finish_into" data-of="std.crypto.Sha3_384"><a class="ref-name" href="#std-crypto-Sha3_384-finish_into">std.crypto.Sha3_384.finish_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L682" target="_blank" rel="noopener" title="std.crypto.Sha3_384.finish_into on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha3_384.finish_into(h: Sha3_384, mut out: [u8]) requires !h.inner.wiped && out.len == SHA3_384_LEN
```

Writes the 48-byte digest of everything absorbed so far into `out`, leaving `h` usable.

<div class="ref-item" id="std-crypto-Sha3_384-finish_into_wipe" data-of="std.crypto.Sha3_384"><a class="ref-name" href="#std-crypto-Sha3_384-finish_into_wipe">std.crypto.Sha3_384.finish_into_wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L688" target="_blank" rel="noopener" title="std.crypto.Sha3_384.finish_into_wipe on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha3_384.finish_into_wipe(mut h: Sha3_384, mut out: [u8]) requires !h.inner.wiped && out.len >= SHA3_384_LEN
```

Finalizes `h` in place, writes 48 bytes into `out[0..48]` (leaving trailing bytes untouched), and wipes `h`.

<div class="ref-item" id="std-crypto-Sha3_384-fork" data-of="std.crypto.Sha3_384"><a class="ref-name" href="#std-crypto-Sha3_384-fork">std.crypto.Sha3_384.fork</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L674" target="_blank" rel="noopener" title="std.crypto.Sha3_384.fork on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha3_384.fork(h: Sha3_384) -> Sha3_384 requires !h.inner.wiped
```

Explicitly copies a running SHA3-384 state; wipe both copies when hashing sensitive input.

<div class="ref-item" id="std-crypto-Sha3_384-is_wiped" data-of="std.crypto.Sha3_384"><a class="ref-name" href="#std-crypto-Sha3_384-is_wiped">std.crypto.Sha3_384.is_wiped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L666" target="_blank" rel="noopener" title="std.crypto.Sha3_384.is_wiped on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha3_384.is_wiped(h: Sha3_384) -> bool
```

Whether `h` has been finished or wiped.

<div class="ref-item" id="std-crypto-Sha3_384-new" data-of="std.crypto.Sha3_384"><a class="ref-name" href="#std-crypto-Sha3_384-new">std.crypto.Sha3_384.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L662" target="_blank" rel="noopener" title="std.crypto.Sha3_384.new on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha3_384.new() -> Sha3_384
```

Starts an empty SHA3-384 digest.

<div class="ref-item" id="std-crypto-Sha3_384-update" data-of="std.crypto.Sha3_384"><a class="ref-name" href="#std-crypto-Sha3_384-update">std.crypto.Sha3_384.update</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L670" target="_blank" rel="noopener" title="std.crypto.Sha3_384.update on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha3_384.update(mut h: Sha3_384, data: [u8]) requires !h.inner.wiped
```

Absorbs `data` of any length into `h`. Refuses a wiped state.

<div class="ref-item" id="std-crypto-Sha3_384-wipe" data-of="std.crypto.Sha3_384"><a class="ref-name" href="#std-crypto-Sha3_384-wipe">std.crypto.Sha3_384.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L678" target="_blank" rel="noopener" title="std.crypto.Sha3_384.wipe on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha3_384.wipe(mut h: Sha3_384)
```

Overwrites the sponge state of `h` in place and marks `h` wiped. Idempotent.

</div>

<div class="ref-item" id="std-crypto-Sha3_512"><a class="ref-name" href="#std-crypto-Sha3_512">std.crypto.Sha3_512</a><a class="ref-of" href="#of-std-crypto-Sha3_512">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L710" target="_blank" rel="noopener" title="std.crypto.Sha3_512 on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub struct std.crypto.Sha3_512
```

A running FIPS 202 SHA3-512 digest (`64`-byte output, `72`-byte rate).

Intentionally non-`Copy` so intermediate sponge state is never copied implicitly; call
`Sha3_512.fork` to clone explicitly or `Sha3_512.finish_into` to snapshot without consuming
the hasher. Wrap in `Secret` via `Wipe` for linear non-discardable enforcement.

<div class="ref-members" id="of-std-crypto-Sha3_512">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-crypto-Sha3_512-finish" data-of="std.crypto.Sha3_512"><a class="ref-name" href="#std-crypto-Sha3_512-finish">std.crypto.Sha3_512.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L745" target="_blank" rel="noopener" title="std.crypto.Sha3_512.finish on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha3_512.finish(mut h: Sha3_512) -> [u8; 64] requires !h.inner.wiped
```

Finishes `h` in place, wipes `h`, and returns the 64-byte SHA3-512 digest.

<div class="ref-item" id="std-crypto-Sha3_512-finish_into" data-of="std.crypto.Sha3_512"><a class="ref-name" href="#std-crypto-Sha3_512-finish_into">std.crypto.Sha3_512.finish_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L734" target="_blank" rel="noopener" title="std.crypto.Sha3_512.finish_into on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha3_512.finish_into(h: Sha3_512, mut out: [u8]) requires !h.inner.wiped && out.len == SHA3_512_LEN
```

Writes the 64-byte digest of everything absorbed so far into `out`, leaving `h` usable.

<div class="ref-item" id="std-crypto-Sha3_512-finish_into_wipe" data-of="std.crypto.Sha3_512"><a class="ref-name" href="#std-crypto-Sha3_512-finish_into_wipe">std.crypto.Sha3_512.finish_into_wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L740" target="_blank" rel="noopener" title="std.crypto.Sha3_512.finish_into_wipe on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha3_512.finish_into_wipe(mut h: Sha3_512, mut out: [u8]) requires !h.inner.wiped && out.len >= SHA3_512_LEN
```

Finalizes `h` in place, writes 64 bytes into `out[0..64]` (leaving trailing bytes untouched), and wipes `h`.

<div class="ref-item" id="std-crypto-Sha3_512-fork" data-of="std.crypto.Sha3_512"><a class="ref-name" href="#std-crypto-Sha3_512-fork">std.crypto.Sha3_512.fork</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L726" target="_blank" rel="noopener" title="std.crypto.Sha3_512.fork on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha3_512.fork(h: Sha3_512) -> Sha3_512 requires !h.inner.wiped
```

Explicitly copies a running SHA3-512 state; wipe both copies when hashing sensitive input.

<div class="ref-item" id="std-crypto-Sha3_512-is_wiped" data-of="std.crypto.Sha3_512"><a class="ref-name" href="#std-crypto-Sha3_512-is_wiped">std.crypto.Sha3_512.is_wiped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L718" target="_blank" rel="noopener" title="std.crypto.Sha3_512.is_wiped on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha3_512.is_wiped(h: Sha3_512) -> bool
```

Whether `h` has been finished or wiped.

<div class="ref-item" id="std-crypto-Sha3_512-new" data-of="std.crypto.Sha3_512"><a class="ref-name" href="#std-crypto-Sha3_512-new">std.crypto.Sha3_512.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L714" target="_blank" rel="noopener" title="std.crypto.Sha3_512.new on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha3_512.new() -> Sha3_512
```

Starts an empty SHA3-512 digest.

<div class="ref-item" id="std-crypto-Sha3_512-update" data-of="std.crypto.Sha3_512"><a class="ref-name" href="#std-crypto-Sha3_512-update">std.crypto.Sha3_512.update</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L722" target="_blank" rel="noopener" title="std.crypto.Sha3_512.update on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha3_512.update(mut h: Sha3_512, data: [u8]) requires !h.inner.wiped
```

Absorbs `data` of any length into `h`. Refuses a wiped state.

<div class="ref-item" id="std-crypto-Sha3_512-wipe" data-of="std.crypto.Sha3_512"><a class="ref-name" href="#std-crypto-Sha3_512-wipe">std.crypto.Sha3_512.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L730" target="_blank" rel="noopener" title="std.crypto.Sha3_512.wipe on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha3_512.wipe(mut h: Sha3_512)
```

Overwrites the sponge state of `h` in place and marks `h` wiped. Idempotent.

</div>

<div class="ref-item" id="std-crypto-Sha384"><a class="ref-name" href="#std-crypto-Sha384">std.crypto.Sha384</a><a class="ref-of" href="#of-std-crypto-Sha384">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha512.blood#L70" target="_blank" rel="noopener" title="std.crypto.Sha384 on GitHub">std/crypto/sha512.blood ↗</a></div>

```blood sig
pub struct std.crypto.Sha384
```

A running FIPS 180-4 SHA-384 digest (48-byte output), distinct from `Sha512` so SHA-384 and
SHA-512 IVs and output widths cannot be cross-called.

<div class="ref-members" id="of-std-crypto-Sha384">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-crypto-Sha384-finish" data-of="std.crypto.Sha384"><a class="ref-name" href="#std-crypto-Sha384-finish">std.crypto.Sha384.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha512.blood#L602" target="_blank" rel="noopener" title="std.crypto.Sha384.finish on GitHub">std/crypto/sha512.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha384.finish(mut h: Sha384) -> [u8; 48] requires !h.inner.wiped
```

Finishes a SHA-384 state in place, wipes `h`, and returns the 48-byte digest.

<div class="ref-item" id="std-crypto-Sha384-finish_into" data-of="std.crypto.Sha384"><a class="ref-name" href="#std-crypto-Sha384-finish_into">std.crypto.Sha384.finish_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha512.blood#L589" target="_blank" rel="noopener" title="std.crypto.Sha384.finish_into on GitHub">std/crypto/sha512.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha384.finish_into(h: Sha384, mut out: [u8]) requires !h.inner.wiped && out.len == 48
```

Writes the SHA-384 digest of everything absorbed so far into `out`, leaving `h` usable.

<div class="ref-item" id="std-crypto-Sha384-finish_into_wipe" data-of="std.crypto.Sha384"><a class="ref-name" href="#std-crypto-Sha384-finish_into_wipe">std.crypto.Sha384.finish_into_wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha512.blood#L578" target="_blank" rel="noopener" title="std.crypto.Sha384.finish_into_wipe on GitHub">std/crypto/sha512.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha384.finish_into_wipe(mut h: Sha384, mut out: [u8]) requires !h.inner.wiped && out.len >= 48
```

Finishes a SHA-384 state in place into `out` and wipes `h`.

<div class="ref-item" id="std-crypto-Sha384-is_wiped" data-of="std.crypto.Sha384"><a class="ref-name" href="#std-crypto-Sha384-is_wiped">std.crypto.Sha384.is_wiped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha512.blood#L459" target="_blank" rel="noopener" title="std.crypto.Sha384.is_wiped on GitHub">std/crypto/sha512.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha384.is_wiped(h: Sha384) -> bool
```

Whether `h` has been finished or wiped and requires `Sha384.reset` before reuse.

<div class="ref-item" id="std-crypto-Sha384-new" data-of="std.crypto.Sha384"><a class="ref-name" href="#std-crypto-Sha384-new">std.crypto.Sha384.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha512.blood#L433" target="_blank" rel="noopener" title="std.crypto.Sha384.new on GitHub">std/crypto/sha512.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha384.new() -> Sha384
```

Starts an empty SHA-384 digest (SHA-512 compression with FIPS 180-4 §5.3.4 IV).

<div class="ref-item" id="std-crypto-Sha384-reset" data-of="std.crypto.Sha384"><a class="ref-name" href="#std-crypto-Sha384-reset">std.crypto.Sha384.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha512.blood#L453" target="_blank" rel="noopener" title="std.crypto.Sha384.reset on GitHub">std/crypto/sha512.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha384.reset(mut h: Sha384)
```

Restarts `h` from the FIPS 180-4 SHA-384 initial hash value after wiping its old state, so a
digest that was finished or wiped can absorb a new message.

<div class="ref-item" id="std-crypto-Sha384-update" data-of="std.crypto.Sha384"><a class="ref-name" href="#std-crypto-Sha384-update">std.crypto.Sha384.update</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha512.blood#L440" target="_blank" rel="noopener" title="std.crypto.Sha384.update on GitHub">std/crypto/sha512.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha384.update(mut h: Sha384, data: [u8]) requires !h.inner.wiped
```

Absorbs `data` of any length in 128-byte blocks. Refuses a wiped state: call
`Sha384.reset` first to start a new message.

<div class="ref-item" id="std-crypto-Sha384-wipe" data-of="std.crypto.Sha384"><a class="ref-name" href="#std-crypto-Sha384-wipe">std.crypto.Sha384.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha512.blood#L447" target="_blank" rel="noopener" title="std.crypto.Sha384.wipe on GitHub">std/crypto/sha512.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha384.wipe(mut h: Sha384)
```

Overwrites the chaining state and partial block of `h` in place, resets counters, and marks
`h` wiped. Idempotent: wiping an already wiped state is always safe.

</div>

<div class="ref-item" id="std-crypto-Sha512"><a class="ref-name" href="#std-crypto-Sha512">std.crypto.Sha512</a><a class="ref-of" href="#of-std-crypto-Sha512">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha512.blood#L59" target="_blank" rel="noopener" title="std.crypto.Sha512 on GitHub">std/crypto/sha512.blood ↗</a></div>

```blood sig
pub struct std.crypto.Sha512
```

A running FIPS 180-4 SHA-512 digest (64-byte output).

<div class="ref-members" id="of-std-crypto-Sha512">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-crypto-Sha512-finish" data-of="std.crypto.Sha512"><a class="ref-name" href="#std-crypto-Sha512-finish">std.crypto.Sha512.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha512.blood#L595" target="_blank" rel="noopener" title="std.crypto.Sha512.finish on GitHub">std/crypto/sha512.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha512.finish(mut h: Sha512) -> [u8; 64] requires !h.wiped
```

Finishes a SHA-512 state in place, wipes `h`, and returns the 64-byte digest.

<div class="ref-item" id="std-crypto-Sha512-finish_into" data-of="std.crypto.Sha512"><a class="ref-name" href="#std-crypto-Sha512-finish_into">std.crypto.Sha512.finish_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha512.blood#L583" target="_blank" rel="noopener" title="std.crypto.Sha512.finish_into on GitHub">std/crypto/sha512.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha512.finish_into(h: Sha512, mut out: [u8]) requires !h.wiped && out.len == 64
```

Writes the SHA-512 digest of everything absorbed so far into `out`, leaving `h` usable.

<div class="ref-item" id="std-crypto-Sha512-finish_into_wipe" data-of="std.crypto.Sha512"><a class="ref-name" href="#std-crypto-Sha512-finish_into_wipe">std.crypto.Sha512.finish_into_wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha512.blood#L573" target="_blank" rel="noopener" title="std.crypto.Sha512.finish_into_wipe on GitHub">std/crypto/sha512.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha512.finish_into_wipe(mut h: Sha512, mut out: [u8]) requires !h.wiped && out.len >= 64
```

Finishes a SHA-512 state in place into `out` and wipes `h`.

<div class="ref-item" id="std-crypto-Sha512-is_wiped" data-of="std.crypto.Sha512"><a class="ref-name" href="#std-crypto-Sha512-is_wiped">std.crypto.Sha512.is_wiped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha512.blood#L531" target="_blank" rel="noopener" title="std.crypto.Sha512.is_wiped on GitHub">std/crypto/sha512.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha512.is_wiped(h: Sha512) -> bool
```

Whether `h` has been finished or wiped and requires `Sha512.reset` before reuse.

<div class="ref-item" id="std-crypto-Sha512-new" data-of="std.crypto.Sha512"><a class="ref-name" href="#std-crypto-Sha512-new">std.crypto.Sha512.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha512.blood#L427" target="_blank" rel="noopener" title="std.crypto.Sha512.new on GitHub">std/crypto/sha512.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha512.new() -> Sha512
```

Starts an empty SHA-512 digest.

<div class="ref-item" id="std-crypto-Sha512-reset" data-of="std.crypto.Sha512"><a class="ref-name" href="#std-crypto-Sha512-reset">std.crypto.Sha512.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha512.blood#L525" target="_blank" rel="noopener" title="std.crypto.Sha512.reset on GitHub">std/crypto/sha512.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha512.reset(mut h: Sha512)
```

Restarts `h` from the FIPS 180-4 SHA-512 initial hash value after wiping its old state, so a
digest that was finished or wiped can absorb a new message.

<div class="ref-item" id="std-crypto-Sha512-update" data-of="std.crypto.Sha512"><a class="ref-name" href="#std-crypto-Sha512-update">std.crypto.Sha512.update</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha512.blood#L493" target="_blank" rel="noopener" title="std.crypto.Sha512.update on GitHub">std/crypto/sha512.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha512.update(mut h: Sha512, data: [u8]) requires !h.wiped
```

Absorbs `data` of any length in 128-byte blocks. Refuses a wiped state: call
`Sha512.reset` first to start a new message.

<div class="ref-item" id="std-crypto-Sha512-wipe" data-of="std.crypto.Sha512"><a class="ref-name" href="#std-crypto-Sha512-wipe">std.crypto.Sha512.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha512.blood#L508" target="_blank" rel="noopener" title="std.crypto.Sha512.wipe on GitHub">std/crypto/sha512.blood ↗</a></div>

```blood sig
pub fn std.crypto.Sha512.wipe(mut h: Sha512)
```

Overwrites the chaining state and partial block of `h` in place, resets counters, and marks
`h` wiped. Idempotent: wiping an already wiped state is always safe.

</div>

<div class="ref-item" id="std-crypto-Shake128"><a class="ref-name" href="#std-crypto-Shake128">std.crypto.Shake128</a><a class="ref-of" href="#of-std-crypto-Shake128">9 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L764" target="_blank" rel="noopener" title="std.crypto.Shake128 on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub struct std.crypto.Shake128
```

A running FIPS 202 SHAKE128 extendable-output function (`168`-byte rate, arbitrary output length).

Intentionally non-`Copy`. Absorb arbitrary input with `Shake128.update`, then draw arbitrary
output with one or more `Shake128.squeeze` calls. Once squeezing begins (including with an
empty slice), further `Shake128.update` calls trap `requires_violation`. Call
`Shake128.finish_into` to snapshot without advancing or consuming `h`, or
`Shake128.finish_into_wipe` / `Shake128.wipe` to zeroize the sponge state.

<div class="ref-members" id="of-std-crypto-Shake128">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-crypto-Shake128-finish_into" data-of="std.crypto.Shake128"><a class="ref-name" href="#std-crypto-Shake128-finish_into">std.crypto.Shake128.finish_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L803" target="_blank" rel="noopener" title="std.crypto.Shake128.finish_into on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Shake128.finish_into(h: Shake128, mut out: [u8]) requires !h.inner.wiped
```

Writes `out.len()` bytes from a forked copy of `h` into `out`, leaving `h` unchanged (still
absorbing if it was absorbing, or at the same squeeze offset if already squeezing).

<div class="ref-item" id="std-crypto-Shake128-finish_into_wipe" data-of="std.crypto.Shake128"><a class="ref-name" href="#std-crypto-Shake128-finish_into_wipe">std.crypto.Shake128.finish_into_wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L809" target="_blank" rel="noopener" title="std.crypto.Shake128.finish_into_wipe on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Shake128.finish_into_wipe(mut h: Shake128, mut out: [u8]) requires !h.inner.wiped
```

Squeezes `out.len()` bytes into `out` (finalizing absorption if needed) and wipes `h`.

<div class="ref-item" id="std-crypto-Shake128-fork" data-of="std.crypto.Shake128"><a class="ref-name" href="#std-crypto-Shake128-fork">std.crypto.Shake128.fork</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L794" target="_blank" rel="noopener" title="std.crypto.Shake128.fork on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Shake128.fork(h: Shake128) -> Shake128 requires !h.inner.wiped
```

Explicitly copies `h` (whether absorbing or squeezing); wipe both copies on sensitive input.

<div class="ref-item" id="std-crypto-Shake128-is_squeezing" data-of="std.crypto.Shake128"><a class="ref-name" href="#std-crypto-Shake128-is_squeezing">std.crypto.Shake128.is_squeezing</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L776" target="_blank" rel="noopener" title="std.crypto.Shake128.is_squeezing on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Shake128.is_squeezing(h: Shake128) -> bool
```

Whether `h` has transitioned from absorbing to squeezing.

<div class="ref-item" id="std-crypto-Shake128-is_wiped" data-of="std.crypto.Shake128"><a class="ref-name" href="#std-crypto-Shake128-is_wiped">std.crypto.Shake128.is_wiped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L772" target="_blank" rel="noopener" title="std.crypto.Shake128.is_wiped on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Shake128.is_wiped(h: Shake128) -> bool
```

Whether `h` has been wiped.

<div class="ref-item" id="std-crypto-Shake128-new" data-of="std.crypto.Shake128"><a class="ref-name" href="#std-crypto-Shake128-new">std.crypto.Shake128.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L768" target="_blank" rel="noopener" title="std.crypto.Shake128.new on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Shake128.new() -> Shake128
```

Starts an empty SHAKE128 sponge in the absorbing phase.

<div class="ref-item" id="std-crypto-Shake128-squeeze" data-of="std.crypto.Shake128"><a class="ref-name" href="#std-crypto-Shake128-squeeze">std.crypto.Shake128.squeeze</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L788" target="_blank" rel="noopener" title="std.crypto.Shake128.squeeze on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Shake128.squeeze(mut h: Shake128, mut out: [u8]) requires !h.inner.wiped
```

Squeezes `out.len()` bytes of SHAKE128 output into `out`, transitioning from absorbing to
squeezing on the first call (even when `out` is empty). Consecutive calls yield the same stream
as a single call of combined length. Refuses a wiped state.

<div class="ref-item" id="std-crypto-Shake128-update" data-of="std.crypto.Shake128"><a class="ref-name" href="#std-crypto-Shake128-update">std.crypto.Shake128.update</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L780" target="_blank" rel="noopener" title="std.crypto.Shake128.update on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Shake128.update(mut h: Shake128, data: [u8]) requires !h.inner.wiped && !h.inner.squeezing
```

Absorbs `data` into `h`. Traps `requires_violation` if `h` is wiped or already squeezing.

<div class="ref-item" id="std-crypto-Shake128-wipe" data-of="std.crypto.Shake128"><a class="ref-name" href="#std-crypto-Shake128-wipe">std.crypto.Shake128.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L798" target="_blank" rel="noopener" title="std.crypto.Shake128.wipe on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Shake128.wipe(mut h: Shake128)
```

Overwrites the sponge state of `h` in place and marks `h` wiped. Idempotent.

</div>

<div class="ref-item" id="std-crypto-Shake256"><a class="ref-name" href="#std-crypto-Shake256">std.crypto.Shake256</a><a class="ref-of" href="#of-std-crypto-Shake256">9 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L826" target="_blank" rel="noopener" title="std.crypto.Shake256 on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub struct std.crypto.Shake256
```

A running FIPS 202 SHAKE256 extendable-output function (`136`-byte rate, arbitrary output length).

Intentionally non-`Copy`. Absorb arbitrary input with `Shake256.update`, then draw arbitrary
output with one or more `Shake256.squeeze` calls. Once squeezing begins (including with an
empty slice), further `Shake256.update` calls trap `requires_violation`. Call
`Shake256.finish_into` to snapshot without advancing or consuming `h`, or
`Shake256.finish_into_wipe` / `Shake256.wipe` to zeroize the sponge state.

<div class="ref-members" id="of-std-crypto-Shake256">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-crypto-Shake256-finish_into" data-of="std.crypto.Shake256"><a class="ref-name" href="#std-crypto-Shake256-finish_into">std.crypto.Shake256.finish_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L865" target="_blank" rel="noopener" title="std.crypto.Shake256.finish_into on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Shake256.finish_into(h: Shake256, mut out: [u8]) requires !h.inner.wiped
```

Writes `out.len()` bytes from a forked copy of `h` into `out`, leaving `h` unchanged (still
absorbing if it was absorbing, or at the same squeeze offset if already squeezing).

<div class="ref-item" id="std-crypto-Shake256-finish_into_wipe" data-of="std.crypto.Shake256"><a class="ref-name" href="#std-crypto-Shake256-finish_into_wipe">std.crypto.Shake256.finish_into_wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L871" target="_blank" rel="noopener" title="std.crypto.Shake256.finish_into_wipe on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Shake256.finish_into_wipe(mut h: Shake256, mut out: [u8]) requires !h.inner.wiped
```

Squeezes `out.len()` bytes into `out` (finalizing absorption if needed) and wipes `h`.

<div class="ref-item" id="std-crypto-Shake256-fork" data-of="std.crypto.Shake256"><a class="ref-name" href="#std-crypto-Shake256-fork">std.crypto.Shake256.fork</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L856" target="_blank" rel="noopener" title="std.crypto.Shake256.fork on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Shake256.fork(h: Shake256) -> Shake256 requires !h.inner.wiped
```

Explicitly copies `h` (whether absorbing or squeezing); wipe both copies on sensitive input.

<div class="ref-item" id="std-crypto-Shake256-is_squeezing" data-of="std.crypto.Shake256"><a class="ref-name" href="#std-crypto-Shake256-is_squeezing">std.crypto.Shake256.is_squeezing</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L838" target="_blank" rel="noopener" title="std.crypto.Shake256.is_squeezing on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Shake256.is_squeezing(h: Shake256) -> bool
```

Whether `h` has transitioned from absorbing to squeezing.

<div class="ref-item" id="std-crypto-Shake256-is_wiped" data-of="std.crypto.Shake256"><a class="ref-name" href="#std-crypto-Shake256-is_wiped">std.crypto.Shake256.is_wiped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L834" target="_blank" rel="noopener" title="std.crypto.Shake256.is_wiped on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Shake256.is_wiped(h: Shake256) -> bool
```

Whether `h` has been wiped.

<div class="ref-item" id="std-crypto-Shake256-new" data-of="std.crypto.Shake256"><a class="ref-name" href="#std-crypto-Shake256-new">std.crypto.Shake256.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L830" target="_blank" rel="noopener" title="std.crypto.Shake256.new on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Shake256.new() -> Shake256
```

Starts an empty SHAKE256 sponge in the absorbing phase.

<div class="ref-item" id="std-crypto-Shake256-squeeze" data-of="std.crypto.Shake256"><a class="ref-name" href="#std-crypto-Shake256-squeeze">std.crypto.Shake256.squeeze</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L850" target="_blank" rel="noopener" title="std.crypto.Shake256.squeeze on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Shake256.squeeze(mut h: Shake256, mut out: [u8]) requires !h.inner.wiped
```

Squeezes `out.len()` bytes of SHAKE256 output into `out`, transitioning from absorbing to
squeezing on the first call (even when `out` is empty). Consecutive calls yield the same stream
as a single call of combined length. Refuses a wiped state.

<div class="ref-item" id="std-crypto-Shake256-update" data-of="std.crypto.Shake256"><a class="ref-name" href="#std-crypto-Shake256-update">std.crypto.Shake256.update</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L842" target="_blank" rel="noopener" title="std.crypto.Shake256.update on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Shake256.update(mut h: Shake256, data: [u8]) requires !h.inner.wiped && !h.inner.squeezing
```

Absorbs `data` into `h`. Traps `requires_violation` if `h` is wiped or already squeezing.

<div class="ref-item" id="std-crypto-Shake256-wipe" data-of="std.crypto.Shake256"><a class="ref-name" href="#std-crypto-Shake256-wipe">std.crypto.Shake256.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L860" target="_blank" rel="noopener" title="std.crypto.Shake256.wipe on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.Shake256.wipe(mut h: Shake256)
```

Overwrites the sponge state of `h` in place and marks `h` wiped. Idempotent.

</div>

<div class="ref-item" id="std-crypto-SipKey"><a class="ref-name" href="#std-crypto-SipKey">std.crypto.SipKey</a><a class="ref-of" href="#of-std-crypto-SipKey">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/siphash.blood#L20" target="_blank" rel="noopener" title="std.crypto.SipKey on GitHub">std/crypto/siphash.blood ↗</a></div>

```blood sig
pub struct std.crypto.SipKey
```

A 128-bit secret key for keyed SipHash (`k0` low word, `k1` high word, little-endian).

<div class="ref-members" id="of-std-crypto-SipKey">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-crypto-SipKey-from_bytes" data-of="std.crypto.SipKey"><a class="ref-name" href="#std-crypto-SipKey-from_bytes">std.crypto.SipKey.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/siphash.blood#L59" target="_blank" rel="noopener" title="std.crypto.SipKey.from_bytes on GitHub">std/crypto/siphash.blood ↗</a></div>

```blood sig
pub fn std.crypto.SipKey.from_bytes(key: [u8; 16]) -> SipKey
```

Construct a `SipKey` from 16 little-endian bytes (`key[0..8]` as `k0`, `key[8..16]` as `k1`).

<div class="ref-item" id="std-crypto-SipKey-hash13" data-of="std.crypto.SipKey"><a class="ref-name" href="#std-crypto-SipKey-hash13">std.crypto.SipKey.hash13</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/siphash.blood#L80" target="_blank" rel="noopener" title="std.crypto.SipKey.hash13 on GitHub">std/crypto/siphash.blood ↗</a></div>

```blood sig
pub fn std.crypto.SipKey.hash13(k: SipKey, data: [u8]) -> u64
```

Compute the 64-bit SipHash-1-3 digest of `data` under key `k`.

<div class="ref-item" id="std-crypto-SipKey-hash13_le" data-of="std.crypto.SipKey"><a class="ref-name" href="#std-crypto-SipKey-hash13_le">std.crypto.SipKey.hash13_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/siphash.blood#L91" target="_blank" rel="noopener" title="std.crypto.SipKey.hash13_le on GitHub">std/crypto/siphash.blood ↗</a></div>

```blood sig
pub fn std.crypto.SipKey.hash13_le(k: SipKey, v: u64, n: u64) -> u64 requires n <= 8
```

Compute the 64-bit SipHash-1-3 digest of the low `n` (`0..=8`) little-endian bytes of `v`.
Expands the SipRound steps directly with no helper call (depth 1): under `BLOOD_LTO=off`, only
direct `@inline(always)` callees bypass the cross-shard mirror budget, so a nested
`sip_round(mut v0..v3)` call can be forced out-of-line once a shard's mirror budget fills,
spilling `v0..v3` (`key ^ IV`) onto the caller's stack frame without wiping them.

<div class="ref-item" id="std-crypto-SipKey-hash24" data-of="std.crypto.SipKey"><a class="ref-name" href="#std-crypto-SipKey-hash24">std.crypto.SipKey.hash24</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/siphash.blood#L132" target="_blank" rel="noopener" title="std.crypto.SipKey.hash24 on GitHub">std/crypto/siphash.blood ↗</a></div>

```blood sig
pub fn std.crypto.SipKey.hash24(k: SipKey, data: [u8]) -> u64
```

Compute the 64-bit SipHash-2-4 digest of `data` under key `k`.

<div class="ref-item" id="std-crypto-SipKey-random" data-of="std.crypto.SipKey"><a class="ref-name" href="#std-crypto-SipKey-random">std.crypto.SipKey.random</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/siphash.blood#L67" target="_blank" rel="noopener" title="std.crypto.SipKey.random on GitHub">std/crypto/siphash.blood ↗</a></div>

```blood sig
pub fn std.crypto.SipKey.random() -> SipKey needs { std.sys.Random } fails { std.os.Errno }
```

Draw a fresh 128-bit `SipKey` from OS entropy (`std.sys.Random`) and wipe the scratch buffer.

</div>

<div class="ref-item" id="std-Redacted"><a class="ref-name" href="#std-Redacted">std.Redacted</a><a class="ref-of" href="#of-std-Redacted">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/redacted.blood#L22" target="_blank" rel="noopener" title="std.Redacted on GitHub">std/crypto/redacted.blood ↗</a></div>

```blood sig
pub struct std.Redacted<T>
```

Wrapper holding a sensitive `T` whose [`std.Show`](std-core.html#std-Show), `std.dbg`, and [`std.Json`](std-json.html#std-Json) output is
always `"<REDACTED>"`.

<div class="ref-members" id="of-std-Redacted">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-Redacted-eq_bytes" data-of="std.Redacted"><a class="ref-name" href="#std-Redacted-eq_bytes">std.Redacted.eq_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/redacted.blood#L49" target="_blank" rel="noopener" title="std.Redacted.eq_bytes on GitHub">std/crypto/redacted.blood ↗</a></div>

```blood sig
pub fn std.Redacted.eq_bytes<T: std.crypto.SecretBytes>(r: std.Redacted<T>, candidate: [u8]) -> bool
```

Whether the wrapped bytes equal `candidate` without early exit on content or length mismatch.

Passes `candidate` first to [`std.crypto.ct_eq`](std-crypto.html#std-crypto-ct_eq) so the loop runs `candidate.len()` times and
does not reveal the secret's length through iteration count. Inherits the empty-secret,
cache-line, and unbounded-`candidate` bounds documented on [`std.crypto.ct_eq`](std-crypto.html#std-crypto-ct_eq).

<div class="ref-item" id="std-Redacted-eq_str" data-of="std.Redacted"><a class="ref-name" href="#std-Redacted-eq_str">std.Redacted.eq_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/redacted.blood#L59" target="_blank" rel="noopener" title="std.Redacted.eq_str on GitHub">std/crypto/redacted.blood ↗</a></div>

```blood sig
pub fn std.Redacted.eq_str(r: std.Redacted<str>, candidate: str) -> bool
```

Whether the wrapped text equals `candidate` without early exit on content or length mismatch.

Passes `candidate` first to [`std.crypto.ct_eq`](std-crypto.html#std-crypto-ct_eq) so the loop runs `candidate.len()` times and
does not reveal the secret's length through iteration count. Inherits the empty-secret,
cache-line, and unbounded-`candidate` bounds documented on [`std.crypto.ct_eq`](std-crypto.html#std-crypto-ct_eq).

<div class="ref-item" id="std-Redacted-expose" data-of="std.Redacted"><a class="ref-name" href="#std-Redacted-expose">std.Redacted.expose</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/redacted.blood#L33" target="_blank" rel="noopener" title="std.Redacted.expose on GitHub">std/crypto/redacted.blood ↗</a></div>

```blood sig
pub fn std.Redacted.expose<T>(r: std.Redacted<T>) -> view T from { r }
```

Borrows the wrapped value in place without copying or removing the wrapper.

<div class="ref-item" id="std-Redacted-into_inner" data-of="std.Redacted"><a class="ref-name" href="#std-Redacted-into_inner">std.Redacted.into_inner</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/redacted.blood#L38" target="_blank" rel="noopener" title="std.Redacted.into_inner on GitHub">std/crypto/redacted.blood ↗</a></div>

```blood sig
pub fn std.Redacted.into_inner<T>(move r: std.Redacted<T>) -> T
```

Consumes `r` and returns the wrapped value.

<div class="ref-item" id="std-Redacted-new" data-of="std.Redacted"><a class="ref-name" href="#std-Redacted-new">std.Redacted.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/redacted.blood#L28" target="_blank" rel="noopener" title="std.Redacted.new on GitHub">std/crypto/redacted.blood ↗</a></div>

```blood sig
pub fn std.Redacted.new<T>(move value: T) -> std.Redacted<T>
```

Wraps `value` in a `std.Redacted<T>` with no heap allocation.

</div>


## Enums

<div class="ref-item" id="std-crypto-AeadError"><a class="ref-name" href="#std-crypto-AeadError">std.crypto.AeadError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/aead.blood#L33" target="_blank" rel="noopener" title="std.crypto.AeadError on GitHub">std/crypto/aead.blood ↗</a></div>

```blood sig
pub enum std.crypto.AeadError { BadTag, InvalidKeyLength, InvalidNonceLength, InputTooLong }
```

Failure returned by `std.crypto` AEAD seal/open and ChaCha20 keystream operations that accept
runtime-sized keys or nonces.

- `BadTag`: Authentication tag mismatch, truncated input (`sealed.len < AEAD_TAG_LEN`), or a wiped key.
- `InvalidKeyLength`: Key length is not accepted by the algorithm (for example, AES-GCM requires 16 or 32 bytes).
- `InvalidNonceLength`: Nonce length is not 12 bytes (`AEAD_NONCE_LEN`).
- `InputTooLong`: Plaintext, ciphertext, or AAD exceeds the algorithm's maximum length or 32-bit block counter.

<div class="ref-item" id="std-crypto-AeadOpenError"><a class="ref-name" href="#std-crypto-AeadOpenError">std.crypto.AeadOpenError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/aead.blood#L23" target="_blank" rel="noopener" title="std.crypto.AeadOpenError on GitHub">std/crypto/aead.blood ↗</a></div>

```blood sig
pub enum std.crypto.AeadOpenError { BadTag, InputTooLong }
```

Failure returned when opening an AEAD whose key and nonce sizes are fixed in the type.

- `BadTag`: Authentication tag mismatch or truncated input (`sealed.len < AEAD_TAG_LEN`).
- `InputTooLong`: Ciphertext or AAD exceeds the algorithm's maximum length or 32-bit block counter.

<div class="ref-item" id="std-crypto-AeadSealError"><a class="ref-name" href="#std-crypto-AeadSealError">std.crypto.AeadSealError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/aead.blood#L16" target="_blank" rel="noopener" title="std.crypto.AeadSealError on GitHub">std/crypto/aead.blood ↗</a></div>

```blood sig
pub enum std.crypto.AeadSealError { InputTooLong }
```

Failure returned when sealing with an AEAD whose key and nonce sizes are fixed in the type.

- `InputTooLong`: Plaintext exceeds the algorithm's maximum length or 32-bit block counter.

<div class="ref-item" id="std-crypto-Argon2Error"><a class="ref-name" href="#std-crypto-Argon2Error">std.crypto.Argon2Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/argon2.blood#L94" target="_blank" rel="noopener" title="std.crypto.Argon2Error on GitHub">std/crypto/argon2.blood ↗</a></div>

```blood sig
pub enum std.crypto.Argon2Error { InvalidParallelism, InvalidIterations, MemoryTooSmall, PasswordTooLong, SaltTooShort, SaltTooLong, SecretTooLong, AssociatedDataTooLong, TagTooShort, TagTooLong }
```

Failure returned when Argon2 parameters or input/output lengths violate RFC 9106 §3.1 or
this API's `ARGON2_MIN_SALT_LEN` policy.

- `InvalidParallelism`: `parallelism` is `0` or exceeds `ARGON2_MAX_PARALLELISM` (`2^24 - 1`).
- `InvalidIterations`: `iterations` is `0`.
- `MemoryTooSmall`: `mem_kib` is smaller than `8 * parallelism`.
- `PasswordTooLong`: `password.len()` exceeds `ARGON2_MAX_INPUT_LEN` (`2^32 - 1`).
- `SaltTooShort`: `salt.len()` is shorter than `ARGON2_MIN_SALT_LEN` (`8`).
- `SaltTooLong`: `salt.len()` exceeds `ARGON2_MAX_INPUT_LEN` (`2^32 - 1`).
- `SecretTooLong`: `secret.len()` exceeds `ARGON2_MAX_INPUT_LEN` (`2^32 - 1`).
- `AssociatedDataTooLong`: `associated_data.len()` exceeds `ARGON2_MAX_INPUT_LEN` (`2^32 - 1`).
- `TagTooShort`: Requested tag length is shorter than `ARGON2_MIN_TAG_LEN` (`4`).
- `TagTooLong`: Requested tag length exceeds `ARGON2_MAX_TAG_LEN` (`2^32 - 1`).

<div class="ref-item" id="std-crypto-Argon2Variant"><a class="ref-name" href="#std-crypto-Argon2Variant">std.crypto.Argon2Variant</a><a class="ref-of" href="#of-std-crypto-Argon2Variant">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/argon2.blood#L70" target="_blank" rel="noopener" title="std.crypto.Argon2Variant on GitHub">std/crypto/argon2.blood ↗</a></div>

```blood sig
pub enum std.crypto.Argon2Variant { Argon2d, Argon2i, Argon2id }
```

Argon2 variant identifier `y` (RFC 9106 §3.1, §3.2).

- `Argon2d`: Data-dependent memory indexing (`y = 0`); maximizes GPU/ASIC cracking resistance.
- `Argon2i`: Data-independent memory indexing (`y = 1`); resists trade-off side-channel attacks.
- `Argon2id`: Hybrid indexing (`y = 2`): data-independent for the first two slices of the first pass, data-dependent thereafter. Recommended default for password hashing (RFC 9106 §4).

<div class="ref-members" id="of-std-crypto-Argon2Variant">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-crypto-Argon2Variant-type_id" data-of="std.crypto.Argon2Variant"><a class="ref-name" href="#std-crypto-Argon2Variant-type_id">std.crypto.Argon2Variant.type_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/argon2.blood#L83" target="_blank" rel="noopener" title="std.crypto.Argon2Variant.type_id on GitHub">std/crypto/argon2.blood ↗</a></div>

```blood sig
pub fn std.crypto.Argon2Variant.type_id(variant: Argon2Variant) -> u32
```

Returns the RFC 9106 §3.2 numeric type identifier `y` (`0` = Argon2d, `1` = Argon2i,
`2` = Argon2id).

</div>

<div class="ref-item" id="std-crypto-Blake2bError"><a class="ref-name" href="#std-crypto-Blake2bError">std.crypto.Blake2bError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2b.blood#L31" target="_blank" rel="noopener" title="std.crypto.Blake2bError on GitHub">std/crypto/blake2b.blood ↗</a></div>

```blood sig
pub enum std.crypto.Blake2bError { InvalidOutputLength, InvalidKeyLength }
```

Failure returned when constructing or calling BLAKE2b with an out-of-range key or digest length.

- `InvalidOutputLength`: Requested digest length is `0` or exceeds `BLAKE2B_OUT_LEN` (`64`).
- `InvalidKeyLength`: Key length exceeds `BLAKE2B_MAX_KEY_LEN` (`64`).

<div class="ref-item" id="std-crypto-Blake2sError"><a class="ref-name" href="#std-crypto-Blake2sError">std.crypto.Blake2sError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2s.blood#L31" target="_blank" rel="noopener" title="std.crypto.Blake2sError on GitHub">std/crypto/blake2s.blood ↗</a></div>

```blood sig
pub enum std.crypto.Blake2sError { InvalidOutputLength, InvalidKeyLength }
```

Failure returned when constructing or calling BLAKE2s with an out-of-range key or digest length.

- `InvalidOutputLength`: Requested digest length is `0` or exceeds `BLAKE2S_OUT_LEN` (`32`).
- `InvalidKeyLength`: Key length exceeds `BLAKE2S_MAX_KEY_LEN` (`32`).

<div class="ref-item" id="std-crypto-HkdfError"><a class="ref-name" href="#std-crypto-HkdfError">std.crypto.HkdfError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hkdf.blood#L28" target="_blank" rel="noopener" title="std.crypto.HkdfError on GitHub">std/crypto/hkdf.blood ↗</a></div>

```blood sig
pub enum std.crypto.HkdfError { OutputTooLong }
```

Failure returned by HKDF-Expand when the requested output length exceeds `255 * HashLen`
(RFC 5869 §2.3).

<div class="ref-item" id="std-crypto-Pbkdf2Error"><a class="ref-name" href="#std-crypto-Pbkdf2Error">std.crypto.Pbkdf2Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/pbkdf2.blood#L46" target="_blank" rel="noopener" title="std.crypto.Pbkdf2Error on GitHub">std/crypto/pbkdf2.blood ↗</a></div>

```blood sig
pub enum std.crypto.Pbkdf2Error { InvalidIterations, EmptyOutput, OutputTooLong }
```

Failure returned when PBKDF2 parameters violate RFC 8018 §5.2 or request zero output bytes.

- `InvalidIterations`: `iterations` is `0` (RFC 8018 §5.2 requires `c >= 1`).
- `EmptyOutput`: Requested output length is `0`.
- `OutputTooLong`: Requested output length exceeds `(2^32 - 1) * hLen` (RFC 8018 §5.2).

<div class="ref-item" id="std-crypto-ScryptError"><a class="ref-name" href="#std-crypto-ScryptError">std.crypto.ScryptError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/scrypt.blood#L70" target="_blank" rel="noopener" title="std.crypto.ScryptError on GitHub">std/crypto/scrypt.blood ↗</a></div>

```blood sig
pub enum std.crypto.ScryptError { InvalidLogN, InvalidBlockSize, InvalidParallelism, MemoryLimitExceeded, EmptyOutput, OutputTooLong }
```

Failure returned when scrypt parameters violate RFC 7914 §6, exceed `max_mem`, or request an
invalid output length.

- `InvalidLogN`: `log_n` is outside `SCRYPT_MIN_LOG_N..=SCRYPT_MAX_LOG_N` (`1..=22`), or violates RFC 7914 §6's `N < 2^(128 * r / 8)` bound (`log_n >= 16 * r`, restricting `r == 1` to `log_n <= 15`).
- `InvalidBlockSize`: `r` is `0`.
- `InvalidParallelism`: `p` is `0` or `r * p > SCRYPT_MAX_RP` (`r * p >= 2^30`).
- `MemoryLimitExceeded`: Working memory `128 * r * ((1 << log_n) + p + 2)` exceeds `max_mem` or overflows `u64`.
- `EmptyOutput`: Requested output length is `0`.
- `OutputTooLong`: Requested output length exceeds `SCRYPT_MAX_OUT_LEN`.

<div class="ref-item" id="std-crypto-SignatureCheck"><a class="ref-name" href="#std-crypto-SignatureCheck">std.crypto.SignatureCheck</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/ed25519.blood#L9" target="_blank" rel="noopener" title="std.crypto.SignatureCheck on GitHub">std/crypto/ed25519.blood ↗</a></div>

```blood sig
pub enum std.crypto.SignatureCheck { Valid, Invalid }
```

<div class="ref-item" id="std-crypto-X25519Error"><a class="ref-name" href="#std-crypto-X25519Error">std.crypto.X25519Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/x25519.blood#L23" target="_blank" rel="noopener" title="std.crypto.X25519Error on GitHub">std/crypto/x25519.blood ↗</a></div>

```blood sig
pub enum std.crypto.X25519Error { LowOrderPoint }
```

Failure returned by `x25519_shared` and `x25519_shared_into`.

- `LowOrderPoint`: The peer's u-coordinate is a low-order point yielding the all-zero shared secret (RFC 7748 §6.1).


## Functions

<div class="ref-item" id="std-crypto-aes_gcm_open"><a class="ref-name" href="#std-crypto-aes_gcm_open">std.crypto.aes_gcm_open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/aes_gcm.blood#L1639" target="_blank" rel="noopener" title="std.crypto.aes_gcm_open on GitHub">std/crypto/aes_gcm.blood ↗</a></div>

```blood sig
pub fn std.crypto.aes_gcm_open(key: [u8], nonce: [u8], aad: [u8], sealed: [u8], mut out: std.bytes.Bytes) fails { AeadError }
```

One-shot AES-GCM (NIST SP 800-38D) open: `sealed` is ciphertext then 16-byte tag. Verifies the
tag in constant time before appending any plaintext. Fails `AeadError.InvalidKeyLength`,
`AeadError.InvalidNonceLength`, `AeadError.InputTooLong`, or `AeadError.BadTag` with
`out` untouched. For repeated operations under one key, prefer `AesGcmKey`.

<div class="ref-item" id="std-crypto-aes_gcm_seal"><a class="ref-name" href="#std-crypto-aes_gcm_seal">std.crypto.aes_gcm_seal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/aes_gcm.blood#L1615" target="_blank" rel="noopener" title="std.crypto.aes_gcm_seal on GitHub">std/crypto/aes_gcm.blood ↗</a></div>

```blood sig
pub fn std.crypto.aes_gcm_seal(key: [u8], nonce: [u8], aad: [u8], plain: [u8], mut out: std.bytes.Bytes) fails { AeadError }
```

One-shot AES-GCM (NIST SP 800-38D) seal: appends the ciphertext, as long as `plain`, then the
16-byte tag. `key` must be 16 or 32 bytes and `nonce` 12 bytes. Fails
`AeadError.InvalidKeyLength`, `AeadError.InvalidNonceLength`, or `AeadError.InputTooLong`
with `out` untouched. For repeated operations under one key, prefer `AesGcmKey`. Never use a
nonce twice with the same key: one repeat breaks the encryption.

<div class="ref-item" id="std-crypto-argon2"><a class="ref-name" href="#std-crypto-argon2">std.crypto.argon2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/argon2.blood#L726" target="_blank" rel="noopener" title="std.crypto.argon2 on GitHub">std/crypto/argon2.blood ↗</a></div>

```blood sig
pub fn std.crypto.argon2(password: [u8], salt: [u8], secret: [u8], associated_data: [u8], params: Argon2Params, out_len: u64) -> Vec<u8> fails { Argon2Error }
```

Derives an RFC 9106 Argon2 (v0x13) tag of length `out_len` (`4..=2^32 - 1`) into a newly
allocated `Vec<u8>`.

Validation runs in the same order as `argon2_into` before allocating either the output buffer
or the working memory matrix. On 32-bit targets (such as `wasm32`), callers must keep both
`params.mem_kib` and `out_len` within the target's address-space/allocator limit.

<div class="ref-item" id="std-crypto-argon2_into"><a class="ref-name" href="#std-crypto-argon2_into">std.crypto.argon2_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/argon2.blood#L707" target="_blank" rel="noopener" title="std.crypto.argon2_into on GitHub">std/crypto/argon2.blood ↗</a></div>

```blood sig
pub fn std.crypto.argon2_into(password: [u8], salt: [u8], secret: [u8], associated_data: [u8], params: Argon2Params, mut out: [u8]) fails { Argon2Error }
```

Derives an RFC 9106 Argon2 (v0x13) tag of length `out.len()` (`4..=2^32 - 1`) directly into
`out`, supporting optional `secret` (`K`) and `associated_data` (`X`) and selecting the variant
via `params.variant` (`Argon2d`, `Argon2i`, or `Argon2id`).

Validation runs in order — `params` (`parallelism`, `iterations`, `mem_kib`), `password`,
`salt`, `secret`, `associated_data`, then `out.len()` — before allocating the working memory
matrix or modifying `out`. On 32-bit targets (such as `wasm32`), callers must keep
`params.mem_kib` within the target's address-space/allocator limit (for example,
`Argon2Params.rfc9106_first`'s 2 GiB matrix exceeds `wasm32`'s limit).

<div class="ref-item" id="std-crypto-argon2id"><a class="ref-name" href="#std-crypto-argon2id">std.crypto.argon2id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/argon2.blood#L764" target="_blank" rel="noopener" title="std.crypto.argon2id on GitHub">std/crypto/argon2.blood ↗</a></div>

```blood sig
pub fn std.crypto.argon2id(password: [u8], salt: [u8], mem_kib: u32, iterations: u32, parallelism: u32, out_len: u64) -> Vec<u8> fails { Argon2Error }
```

Derives an RFC 9106 Argon2id (v0x13) tag with empty `secret` and `associated_data`, returning
a newly allocated `Vec<u8>` of length `out_len` (`4..=2^32 - 1`). Fails `Argon2Error` before
allocating.

<div class="ref-item" id="std-crypto-argon2id_into"><a class="ref-name" href="#std-crypto-argon2id_into">std.crypto.argon2id_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/argon2.blood#L744" target="_blank" rel="noopener" title="std.crypto.argon2id_into on GitHub">std/crypto/argon2.blood ↗</a></div>

```blood sig
pub fn std.crypto.argon2id_into(password: [u8], salt: [u8], mem_kib: u32, iterations: u32, parallelism: u32, mut out: [u8]) fails { Argon2Error }
```

Derives an RFC 9106 Argon2id (v0x13) tag with empty `secret` and `associated_data` directly
into `out` (`4..=2^32 - 1` bytes). Fails `Argon2Error` before allocating or modifying `out`.

<div class="ref-item" id="std-crypto-blake2b"><a class="ref-name" href="#std-crypto-blake2b">std.crypto.blake2b</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2b.blood#L548" target="_blank" rel="noopener" title="std.crypto.blake2b on GitHub">std/crypto/blake2b.blood ↗</a></div>

```blood sig
pub fn std.crypto.blake2b(data: [u8], out_len: u64) -> Vec<u8> fails { Blake2bError }
```

Computes unkeyed BLAKE2b(`data`) returning an owned `out_len`-byte (`1..=64`) digest.
Fails `Blake2bError.InvalidOutputLength` when `out_len` is `0` or `> 64`, before allocating.

<div class="ref-item" id="std-crypto-blake2b_512"><a class="ref-name" href="#std-crypto-blake2b_512">std.crypto.blake2b_512</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2b.blood#L498" target="_blank" rel="noopener" title="std.crypto.blake2b_512 on GitHub">std/crypto/blake2b.blood ↗</a></div>

```blood sig
pub fn std.crypto.blake2b_512(data: [u8]) -> [u8; 64]
```

Computes unkeyed BLAKE2b-512(`data`) in one call with zero heap allocations, wiping temporary
stack state before returning.

<div class="ref-item" id="std-crypto-blake2b_512_keyed"><a class="ref-name" href="#std-crypto-blake2b_512_keyed">std.crypto.blake2b_512_keyed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2b.blood#L507" target="_blank" rel="noopener" title="std.crypto.blake2b_512_keyed on GitHub">std/crypto/blake2b.blood ↗</a></div>

```blood sig
pub fn std.crypto.blake2b_512_keyed(key: [u8], data: [u8]) -> [u8; 64] fails { Blake2bError }
```

Computes keyed BLAKE2b-512(`key`, `data`) in one call with zero heap allocations, wiping
temporary stack state before returning. Fails `Blake2bError.InvalidKeyLength` when
`key.len() > 64`.

<div class="ref-item" id="std-crypto-blake2b_into"><a class="ref-name" href="#std-crypto-blake2b_into">std.crypto.blake2b_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2b.blood#L517" target="_blank" rel="noopener" title="std.crypto.blake2b_into on GitHub">std/crypto/blake2b.blood ↗</a></div>

```blood sig
pub fn std.crypto.blake2b_into(data: [u8], mut out: [u8]) fails { Blake2bError }
```

Computes unkeyed BLAKE2b(`data`) of length `out.len()` (`1..=64`) directly into `out` with zero
heap allocations, wiping temporary stack state before returning. Fails
`Blake2bError.InvalidOutputLength` without modifying `out` when `out.len()` is `0` or `> 64`.

<div class="ref-item" id="std-crypto-blake2b_keyed"><a class="ref-name" href="#std-crypto-blake2b_keyed">std.crypto.blake2b_keyed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2b.blood#L537" target="_blank" rel="noopener" title="std.crypto.blake2b_keyed on GitHub">std/crypto/blake2b.blood ↗</a></div>

```blood sig
pub fn std.crypto.blake2b_keyed(key: [u8], data: [u8], out_len: u64) -> Vec<u8> fails { Blake2bError }
```

Computes keyed BLAKE2b(`key`, `data`) returning an owned `out_len`-byte (`1..=64`) digest.
Fails `Blake2bError.InvalidKeyLength` when `key.len() > 64`, then
`Blake2bError.InvalidOutputLength` when `out_len` is `0` or `> 64`, before allocating.

<div class="ref-item" id="std-crypto-blake2b_keyed_into"><a class="ref-name" href="#std-crypto-blake2b_keyed_into">std.crypto.blake2b_keyed_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2b.blood#L527" target="_blank" rel="noopener" title="std.crypto.blake2b_keyed_into on GitHub">std/crypto/blake2b.blood ↗</a></div>

```blood sig
pub fn std.crypto.blake2b_keyed_into(key: [u8], data: [u8], mut out: [u8]) fails { Blake2bError }
```

Computes keyed BLAKE2b(`key`, `data`) of length `out.len()` (`1..=64`) directly into `out` with
zero heap allocations, wiping temporary stack state before returning. Fails
`Blake2bError.InvalidKeyLength` when `key.len() > 64`, then
`Blake2bError.InvalidOutputLength` when `out.len()` is `0` or `> 64`, without modifying `out`.

<div class="ref-item" id="std-crypto-blake2s"><a class="ref-name" href="#std-crypto-blake2s">std.crypto.blake2s</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2s.blood#L604" target="_blank" rel="noopener" title="std.crypto.blake2s on GitHub">std/crypto/blake2s.blood ↗</a></div>

```blood sig
pub fn std.crypto.blake2s(data: [u8], out_len: u64) -> Vec<u8> fails { Blake2sError }
```

Computes unkeyed BLAKE2s(`data`) returning an owned `out_len`-byte (`1..=32`) digest.
Fails `Blake2sError.InvalidOutputLength` when `out_len` is `0` or `> 32`, before allocating.

<div class="ref-item" id="std-crypto-blake2s_256"><a class="ref-name" href="#std-crypto-blake2s_256">std.crypto.blake2s_256</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2s.blood#L539" target="_blank" rel="noopener" title="std.crypto.blake2s_256 on GitHub">std/crypto/blake2s.blood ↗</a></div>

```blood sig
pub fn std.crypto.blake2s_256(data: [u8]) -> [u8; 32]
```

Computes unkeyed BLAKE2s-256(`data`) in one call with zero heap allocations, wiping temporary
stack state before returning.

<div class="ref-item" id="std-crypto-blake2s_256_keyed"><a class="ref-name" href="#std-crypto-blake2s_256_keyed">std.crypto.blake2s_256_keyed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2s.blood#L549" target="_blank" rel="noopener" title="std.crypto.blake2s_256_keyed on GitHub">std/crypto/blake2s.blood ↗</a></div>

```blood sig
pub fn std.crypto.blake2s_256_keyed(key: [u8], data: [u8]) -> [u8; 32] fails { Blake2sError }
```

Computes keyed BLAKE2s-256(`key`, `data`) in one call with zero heap allocations, wiping
temporary stack state before returning. Fails `Blake2sError.InvalidKeyLength` when
`key.len() > 32`.

<div class="ref-item" id="std-crypto-blake2s_into"><a class="ref-name" href="#std-crypto-blake2s_into">std.crypto.blake2s_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2s.blood#L564" target="_blank" rel="noopener" title="std.crypto.blake2s_into on GitHub">std/crypto/blake2s.blood ↗</a></div>

```blood sig
pub fn std.crypto.blake2s_into(data: [u8], mut out: [u8]) fails { Blake2sError }
```

Computes unkeyed BLAKE2s(`data`) of length `out.len()` (`1..=32`) directly into `out` with zero
heap allocations, wiping temporary stack state before returning. Fails
`Blake2sError.InvalidOutputLength` without modifying `out` when `out.len()` is `0` or `> 32`.

<div class="ref-item" id="std-crypto-blake2s_keyed"><a class="ref-name" href="#std-crypto-blake2s_keyed">std.crypto.blake2s_keyed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2s.blood#L589" target="_blank" rel="noopener" title="std.crypto.blake2s_keyed on GitHub">std/crypto/blake2s.blood ↗</a></div>

```blood sig
pub fn std.crypto.blake2s_keyed(key: [u8], data: [u8], out_len: u64) -> Vec<u8> fails { Blake2sError }
```

Computes keyed BLAKE2s(`key`, `data`) returning an owned `out_len`-byte (`1..=32`) digest.
Fails `Blake2sError.InvalidKeyLength` when `key.len() > 32`, then
`Blake2sError.InvalidOutputLength` when `out_len` is `0` or `> 32`, before allocating.

<div class="ref-item" id="std-crypto-blake2s_keyed_into"><a class="ref-name" href="#std-crypto-blake2s_keyed_into">std.crypto.blake2s_keyed_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2s.blood#L575" target="_blank" rel="noopener" title="std.crypto.blake2s_keyed_into on GitHub">std/crypto/blake2s.blood ↗</a></div>

```blood sig
pub fn std.crypto.blake2s_keyed_into(key: [u8], data: [u8], mut out: [u8]) fails { Blake2sError }
```

Computes keyed BLAKE2s(`key`, `data`) of length `out.len()` (`1..=32`) directly into `out` with
zero heap allocations, wiping temporary stack state before returning. Fails
`Blake2sError.InvalidKeyLength` when `key.len() > 32`, then
`Blake2sError.InvalidOutputLength` when `out.len()` is `0` or `> 32`, without modifying `out`.

<div class="ref-item" id="std-crypto-chacha20_block"><a class="ref-name" href="#std-crypto-chacha20_block">std.crypto.chacha20_block</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/chacha20_poly1305.blood#L611" target="_blank" rel="noopener" title="std.crypto.chacha20_block on GitHub">std/crypto/chacha20_poly1305.blood ↗</a></div>

```blood sig
pub fn std.crypto.chacha20_block(key: [u8; 32], counter: u32, nonce: [u8; 12], mut out: [u8]) requires out.len == 64
```

The ChaCha20 block function (RFC 8439 §2.3): the 64 keystream bytes of block `counter`.

<div class="ref-item" id="std-crypto-chacha20_poly1305_open"><a class="ref-name" href="#std-crypto-chacha20_poly1305_open">std.crypto.chacha20_poly1305_open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/chacha20_poly1305.blood#L1664" target="_blank" rel="noopener" title="std.crypto.chacha20_poly1305_open on GitHub">std/crypto/chacha20_poly1305.blood ↗</a></div>

```blood sig
pub fn std.crypto.chacha20_poly1305_open(key: [u8; 32], nonce: [u8; 12], aad: [u8], sealed: [u8], mut out: std.bytes.Bytes) fails { AeadOpenError }
```

AEAD_CHACHA20_POLY1305 decryption (RFC 8439 §2.8): `sealed` is ciphertext then 16-byte tag.
The tag is compared in constant time via `ct_eq16`; on mismatch (or `sealed` under 16
bytes), any plaintext written into `out`'s spare tail is wiped via `Bytes.truncate_zeroize`
and the call fails `AeadOpenError.BadTag` with `out` restored to its original length (on
the stitched path, `out` may still have reserved `sealed.len - 16` bytes of spare capacity).
Key and nonce lengths are enforced statically (`[u8; 32]` and `[u8; 12]`); fails
`AeadOpenError.InputTooLong` when `sealed.len - 16 > CHACHA20_POLY1305_MAX_LEN`. The
computed tag and cipher state are wiped before return on every path.

<div class="ref-item" id="std-crypto-chacha20_poly1305_open_into"><a class="ref-name" href="#std-crypto-chacha20_poly1305_open_into">std.crypto.chacha20_poly1305_open_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/chacha20_poly1305.blood#L1711" target="_blank" rel="noopener" title="std.crypto.chacha20_poly1305_open_into on GitHub">std/crypto/chacha20_poly1305.blood ↗</a></div>

```blood sig
pub fn std.crypto.chacha20_poly1305_open_into(key: [u8; 32], nonce: [u8; 12], aad: [u8], sealed: [u8], mut out: [u8]) fails { AeadOpenError } requires sealed.len >= 16 && out.len == sealed.len - 16
```

AEAD_CHACHA20_POLY1305 decryption into a caller-provided buffer with zero heap allocation
(RFC 8439 §2.8). Slice companion to `chacha20_poly1305_seal_into` and
`chacha20_poly1305_open`: `sealed` is ciphertext (`sealed.len - 16` bytes) followed by the
16-byte tag, and the caller must pass `sealed.len >= 16` (`AEAD_TAG_LEN`) with
`out.len == sealed.len - 16` (callers reading untrusted inputs shorter than 16 bytes must check
length first or use `chacha20_poly1305_open`). Fails `AeadOpenError.InputTooLong` when
`sealed.len - 16 > CHACHA20_POLY1305_MAX_LEN`, leaving `out` untouched. Otherwise verifies the
tag in constant time via `ct_eq16`; on mismatch, wipes all `out.len` bytes of `out` with
`std.mem.volatile_zero` so no unauthenticated plaintext remains before failing
`AeadOpenError.BadTag`. The computed tag and cipher state are wiped before return on every
path.

<div class="ref-item" id="std-crypto-chacha20_poly1305_seal"><a class="ref-name" href="#std-crypto-chacha20_poly1305_seal">std.crypto.chacha20_poly1305_seal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/chacha20_poly1305.blood#L1628" target="_blank" rel="noopener" title="std.crypto.chacha20_poly1305_seal on GitHub">std/crypto/chacha20_poly1305.blood ↗</a></div>

```blood sig
pub fn std.crypto.chacha20_poly1305_seal(key: [u8; 32], nonce: [u8; 12], aad: [u8], plain: [u8], mut out: std.bytes.Bytes) fails { AeadSealError }
```

AEAD_CHACHA20_POLY1305 encryption (RFC 8439 §2.8): appends the ciphertext, as long as
`plain`, then the 16-byte tag. The one-time Poly1305 key is the first 32 bytes of keystream
block 0 (§2.6), encryption starts at block 1, and the MAC covers `aad`, ciphertext, and both
lengths, each part zero-padded to 16 bytes. Key and nonce lengths are enforced statically
(`[u8; 32]` and `[u8; 12]`); fails `AeadSealError.InputTooLong` when
`plain.len > CHACHA20_POLY1305_MAX_LEN`, leaving `out` untouched. Never use a nonce twice with
the same key: one repeat breaks the encryption.

<div class="ref-item" id="std-crypto-chacha20_poly1305_seal_into"><a class="ref-name" href="#std-crypto-chacha20_poly1305_seal_into">std.crypto.chacha20_poly1305_seal_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/chacha20_poly1305.blood#L1642" target="_blank" rel="noopener" title="std.crypto.chacha20_poly1305_seal_into on GitHub">std/crypto/chacha20_poly1305.blood ↗</a></div>

```blood sig
pub fn std.crypto.chacha20_poly1305_seal_into(key: [u8; 32], nonce: [u8; 12], aad: [u8], plain: [u8], mut out: [u8]) fails { AeadSealError } requires out.len >= 16 && out.len - 16 == plain.len
```

AEAD_CHACHA20_POLY1305 encryption into a caller-provided buffer with zero heap allocation
(RFC 8439 §2.8): writes the ciphertext into `out[0..plain.len]` and the 16-byte tag into
`out[plain.len..plain.len + 16]`. Fails `AeadSealError.InputTooLong` when `plain.len`
exceeds `CHACHA20_POLY1305_MAX_LEN`, leaving `out` untouched.

<div class="ref-item" id="std-crypto-chacha20_poly1305_seal_spans"><a class="ref-name" href="#std-crypto-chacha20_poly1305_seal_spans">std.crypto.chacha20_poly1305_seal_spans</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/chacha20_poly1305.blood#L1589" target="_blank" rel="noopener" title="std.crypto.chacha20_poly1305_seal_spans on GitHub">std/crypto/chacha20_poly1305.blood ↗</a></div>

```blood sig
pub fn std.crypto.chacha20_poly1305_seal_spans(key: [u8; 32], nonce: [u8; 12], aad: [u8], s0: [u8], s1: [u8], s2: [u8], mut out: std.bytes.Bytes) fails { AeadSealError }
```

AEAD_CHACHA20_POLY1305 encryption (RFC 8439 §2.8) across three logical plaintext spans
`(s0, s1, s2)` without staging them into a contiguous plaintext buffer. Appends the
ciphertext followed by the 16-byte tag. Fails `AeadSealError.InputTooLong` if the combined
span length exceeds `CHACHA20_POLY1305_MAX_LEN`, leaving `out` untouched.

<div class="ref-item" id="std-crypto-chacha20_xor"><a class="ref-name" href="#std-crypto-chacha20_xor">std.crypto.chacha20_xor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/chacha20_poly1305.blood#L797" target="_blank" rel="noopener" title="std.crypto.chacha20_xor on GitHub">std/crypto/chacha20_poly1305.blood ↗</a></div>

```blood sig
pub fn std.crypto.chacha20_xor(key: [u8; 32], counter: u32, nonce: [u8], data: [u8], mut out: std.bytes.Bytes) fails { AeadError }
```

ChaCha20 encryption (RFC 8439 §2.4): appends `data` XOR the keystream starting at block
`counter`. Its own inverse. Fails `AeadError.InvalidNonceLength` when `nonce.len != 12` or
`AeadError.InputTooLong` when `data` would overflow the 32-bit block counter past
`2^32 - 1`, leaving `out` untouched.

<div class="ref-item" id="std-crypto-chacha20_xor_into"><a class="ref-name" href="#std-crypto-chacha20_xor_into">std.crypto.chacha20_xor_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/chacha20_poly1305.blood#L814" target="_blank" rel="noopener" title="std.crypto.chacha20_xor_into on GitHub">std/crypto/chacha20_poly1305.blood ↗</a></div>

```blood sig
pub fn std.crypto.chacha20_xor_into(key: [u8; 32], counter: u32, nonce: [u8; 12], data: [u8], mut out: [u8]) fails { AeadSealError } requires out.len == data.len
```

ChaCha20 encryption into a caller-provided buffer with zero heap allocation (RFC 8439 §2.4):
writes `data` XOR the keystream starting at block `counter` into `out`, its own inverse.
Fails `AeadSealError.InputTooLong` when `data` would overflow the 32-bit block counter past
`2^32 - 1`, leaving `out` untouched.

<div class="ref-item" id="std-crypto-ct_add_carry_u64"><a class="ref-name" href="#std-crypto-ct_add_carry_u64">std.crypto.ct_add_carry_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/ct.blood#L87" target="_blank" rel="noopener" title="std.crypto.ct_add_carry_u64 on GitHub">std/crypto/ct.blood ↗</a></div>

```blood sig
pub fn std.crypto.ct_add_carry_u64(a: u64, b: u64, carry: u64) -> (u64, u64)
```

Branchless `(low_sum, carry_out)` of `a + b + carry`, equal to `std.u64.add_carry` for a
`carry` of `0` or `1`; callers must pass only `0` or `1` (nonzero `carry` is treated as `1`
via `carry != 0u64`, with no runtime `requires` guard on a secret carry). `carry_out` is
always `0` or `1`.

Lowers through [`std.u64.carrying_add`](std-num.html#std-u64-carrying_add) (`@llvm.uadd.with.overflow.i64` on LLVM and branchless
flag capture on the direct native backends), eliminating conditional branches even under
`--opt 0` and `--dev` instead of relying on LLVM `SimplifyCFG` to fold `if` comparisons.
Widening `cout` via `std.u64.carrying_add(0u64, 0u64, cout)` keeps `bool` -> `u64` branchless
(until `@intrinsic("cast")` accepts `bool`) and folds away under `--release` so cross-shard
callers keep carry flags in registers (`add`/`adc`/`setb` on x86-64, `adds`/`adcs`/`cset` on
AArch64). Marked `@inline(always)` so callers fold literal `carry == 0`.

<div class="ref-item" id="std-crypto-ct_add_wide"><a class="ref-name" href="#std-crypto-ct_add_wide">std.crypto.ct_add_wide</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/ct.blood#L100" target="_blank" rel="noopener" title="std.crypto.ct_add_wide on GitHub">std/crypto/ct.blood ↗</a></div>

```blood sig
pub fn std.crypto.ct_add_wide(a: std.u64.Wide, b: std.u64.Wide) -> std.u64.Wide
```

Low 128 bits of `a + b`, with a branchless carry between words.

<div class="ref-item" id="std-crypto-ct_borrow_u64"><a class="ref-name" href="#std-crypto-ct_borrow_u64">std.crypto.ct_borrow_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/ct.blood#L95" target="_blank" rel="noopener" title="std.crypto.ct_borrow_u64 on GitHub">std/crypto/ct.blood ↗</a></div>

```blood sig
pub fn std.crypto.ct_borrow_u64(a: u64, b: u64, diff: u64) -> u64
```

Branchless borrow out (`0` or `1`) of unsigned `a - b` whose wrapped difference is `diff`.

<div class="ref-item" id="std-crypto-ct_carry_u64"><a class="ref-name" href="#std-crypto-ct_carry_u64">std.crypto.ct_carry_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/ct.blood#L72" target="_blank" rel="noopener" title="std.crypto.ct_carry_u64 on GitHub">std/crypto/ct.blood ↗</a></div>

```blood sig
pub fn std.crypto.ct_carry_u64(a: u64, b: u64, sum: u64) -> u64
```

Branchless carry out (`0` or `1`) of unsigned `a + b` whose wrapped sum is `sum`.

<div class="ref-item" id="std-crypto-ct_copy_if"><a class="ref-name" href="#std-crypto-ct_copy_if">std.crypto.ct_copy_if</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/ct.blood#L145" target="_blank" rel="noopener" title="std.crypto.ct_copy_if on GitHub">std/crypto/ct.blood ↗</a></div>

```blood sig
pub fn std.crypto.ct_copy_if(bit: u8, mut dst: [u8], src: [u8]) requires dst.len == src.len
```

Copies `src` over `dst` when `bit` is `1` and leaves `dst` unchanged when `bit` is `0`,
touching every byte either way; callers must pass only `0` or `1` for `bit` (no runtime
`requires` guard, to avoid branching on a secret bit).

<div class="ref-item" id="std-crypto-ct_eq"><a class="ref-name" href="#std-crypto-ct_eq">std.crypto.ct_eq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/ct.blood#L24" target="_blank" rel="noopener" title="std.crypto.ct_eq on GitHub">std/crypto/ct.blood ↗</a></div>

```blood sig
pub fn std.crypto.ct_eq(a: [u8], b: [u8]) -> bool
```

Whether `a` and `b` hold the same bytes, with no early exit on content or length mismatch.

Always executes `a.len` iterations without branching on byte contents or `a.len != b.len`.
When lengths are public (such as fixed-size MAC tags), argument order does not matter. When
`b.len` is secret, pass untrusted input as `a` and note three bounds of this contract:
- **Empty `b`:** when `a.len > 0`, one branch selects a 1-byte zero fallback slice instead of
  `b` so `src[0]` cannot trap, exposing whether `b.len == 0` vs `b.len > 0`.
- **Cache-line access pattern:** for `i >= b.len`, the read index clamps branchlessly back to
  `0`, so memory addresses snap to `b[0]` at `i == b.len`. If `b` spans multiple cache lines,
  cache-line, TLB, or prefetcher behavior can still reveal `b.len`; callers needing strict
  secret-length hiding should compare fixed-length keyed digests (such as HMAC) instead.
- **Unbounded `a`:** callers must bound untrusted `a.len` because the loop runs `a.len` times.

<div class="ref-item" id="std-crypto-ct_eq_fixed"><a class="ref-name" href="#std-crypto-ct_eq_fixed">std.crypto.ct_eq_fixed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/ct.blood#L44" target="_blank" rel="noopener" title="std.crypto.ct_eq_fixed on GitHub">std/crypto/ct.blood ↗</a></div>

```blood sig
pub fn std.crypto.ct_eq_fixed(a: [u8], b: [u8]) -> bool requires a.len == b.len
```

Whether equal-length slices `a` and `b` hold the same bytes, with no early exit and no
secret-tainted index clamping (comparing 8-byte little-endian words plus any trailing bytes so
every bounds-check branch depends solely on the public slice length, never on a `black_box`
index or byte content).

<div class="ref-item" id="std-crypto-ct_is_zero_u64"><a class="ref-name" href="#std-crypto-ct_is_zero_u64">std.crypto.ct_is_zero_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/ct.blood#L108" target="_blank" rel="noopener" title="std.crypto.ct_is_zero_u64 on GitHub">std/crypto/ct.blood ↗</a></div>

```blood sig
pub fn std.crypto.ct_is_zero_u64(x: u64) -> u64
```

`1` when `x` is zero and `0` otherwise, with no branch.

<div class="ref-item" id="std-crypto-ct_mask_u64"><a class="ref-name" href="#std-crypto-ct_mask_u64">std.crypto.ct_mask_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/ct.blood#L130" target="_blank" rel="noopener" title="std.crypto.ct_mask_u64 on GitHub">std/crypto/ct.blood ↗</a></div>

```blood sig
pub fn std.crypto.ct_mask_u64(bit: u64) -> u64
```

Opaque all-ones mask when `bit` is `1` and all-zeros when `bit` is `0`; callers must pass
only `0` or `1` (no runtime `requires` guard, to avoid branching on a secret bit).

<div class="ref-item" id="std-crypto-ct_pick_u64"><a class="ref-name" href="#std-crypto-ct_pick_u64">std.crypto.ct_pick_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/ct.blood#L134" target="_blank" rel="noopener" title="std.crypto.ct_pick_u64 on GitHub">std/crypto/ct.blood ↗</a></div>

```blood sig
pub fn std.crypto.ct_pick_u64(mask: u64, a: u64, b: u64) -> u64
```

Share one opaque mask from `ct_mask_u64` when selecting several words from the same bit.

<div class="ref-item" id="std-crypto-ct_select_u32"><a class="ref-name" href="#std-crypto-ct_select_u32">std.crypto.ct_select_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/ct.blood#L122" target="_blank" rel="noopener" title="std.crypto.ct_select_u32 on GitHub">std/crypto/ct.blood ↗</a></div>

```blood sig
pub fn std.crypto.ct_select_u32(bit: u32, a: u32, b: u32) -> u32
```

`a` when `bit` is `1` and `b` when it is `0`; callers must pass only `0` or `1`.

<div class="ref-item" id="std-crypto-ct_select_u64"><a class="ref-name" href="#std-crypto-ct_select_u64">std.crypto.ct_select_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/ct.blood#L138" target="_blank" rel="noopener" title="std.crypto.ct_select_u64 on GitHub">std/crypto/ct.blood ↗</a></div>

```blood sig
pub fn std.crypto.ct_select_u64(bit: u64, a: u64, b: u64) -> u64
```

`a` when `bit` is `1` and `b` when it is `0`; callers must pass only `0` or `1`.

<div class="ref-item" id="std-crypto-ct_select_u8"><a class="ref-name" href="#std-crypto-ct_select_u8">std.crypto.ct_select_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/ct.blood#L115" target="_blank" rel="noopener" title="std.crypto.ct_select_u8 on GitHub">std/crypto/ct.blood ↗</a></div>

```blood sig
pub fn std.crypto.ct_select_u8(bit: u8, a: u8, b: u8) -> u8
```

`a` when `bit` is `1` and `b` when it is `0`; callers must pass only `0` or `1`.

<div class="ref-item" id="std-crypto-ed_key_equal"><a class="ref-name" href="#std-crypto-ed_key_equal">std.crypto.ed_key_equal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/ed25519.blood#L13" target="_blank" rel="noopener" title="std.crypto.ed_key_equal on GitHub">std/crypto/ed25519.blood ↗</a></div>

```blood sig
pub fn std.crypto.ed_key_equal(a: [u8; 32], b: [u8; 32]) -> bool
```

Constant-time 32-byte equality (no early exit).

<div class="ref-item" id="std-crypto-ed25519_create_key_file"><a class="ref-name" href="#std-crypto-ed25519_create_key_file">std.crypto.ed25519_create_key_file</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/ed25519.blood#L183" target="_blank" rel="noopener" title="std.crypto.ed25519_create_key_file on GitHub">std/crypto/ed25519.blood ↗</a></div>

```blood sig
pub fn std.crypto.ed25519_create_key_file(path: str) -> [u8; 32] needs { std.os.Libc, std.sys.Random } fails { std.os.Errno }
```

Create a new Ed25519 seed file at `path` using `O_CREAT | O_EXCL` with mode `0600`,
syncing both the file and its parent directory, and returning the 32-byte public key.

<div class="ref-item" id="std-crypto-ed25519_keygen"><a class="ref-name" href="#std-crypto-ed25519_keygen">std.crypto.ed25519_keygen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/ed25519.blood#L172" target="_blank" rel="noopener" title="std.crypto.ed25519_keygen on GitHub">std/crypto/ed25519.blood ↗</a></div>

```blood sig
pub fn std.crypto.ed25519_keygen() -> [u8; 32] needs { std.sys.Random } fails { std.os.Errno }
```

Generate a fresh 32-byte Ed25519 seed from OS entropy (`std.sys.Random` / `getentropy`).

<div class="ref-item" id="std-crypto-ed25519_public"><a class="ref-name" href="#std-crypto-ed25519_public">std.crypto.ed25519_public</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/ed25519.blood#L92" target="_blank" rel="noopener" title="std.crypto.ed25519_public on GitHub">std/crypto/ed25519.blood ↗</a></div>

```blood sig
pub fn std.crypto.ed25519_public(seed: [u8; 32]) -> [u8; 32]
```

RFC 8032 Ed25519 public key derivation from a 32-byte secret seed; delegates to
`ed25519_public_slice`.

<div class="ref-item" id="std-crypto-ed25519_public_slice"><a class="ref-name" href="#std-crypto-ed25519_public_slice">std.crypto.ed25519_public_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/ed25519.blood#L72" target="_blank" rel="noopener" title="std.crypto.ed25519_public_slice on GitHub">std/crypto/ed25519.blood ↗</a></div>

```blood sig
pub fn std.crypto.ed25519_public_slice(seed: [u8]) -> [u8; 32] requires seed.len == 32
```

RFC 8032 Ed25519 public key derivation from a borrowed 32-byte secret seed slice using
constant-time scalar multiplication (`ed_scale_base_ct`). The seed reaches `Sha512.update`
directly, so no fixed-size array copy of it is materialised on the stack. `SHA-512(seed)` and
the clamped scalar are written straight into this frame's arrays (never a callee's `sret`
return slot) and zeroed before returning.

<div class="ref-item" id="std-crypto-ed25519_sign"><a class="ref-name" href="#std-crypto-ed25519_sign">std.crypto.ed25519_sign</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/ed25519.blood#L164" target="_blank" rel="noopener" title="std.crypto.ed25519_sign on GitHub">std/crypto/ed25519.blood ↗</a></div>

```blood sig
pub fn std.crypto.ed25519_sign(seed: [u8; 32], message: Vec<u8>) -> Vec<u8>
```

RFC 8032 Ed25519 deterministic signing returning an owned `Vec<u8>`; delegates to
`ed25519_sign_bytes`.

<div class="ref-item" id="std-crypto-ed25519_sign_bytes"><a class="ref-name" href="#std-crypto-ed25519_sign_bytes">std.crypto.ed25519_sign_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/ed25519.blood#L158" target="_blank" rel="noopener" title="std.crypto.ed25519_sign_bytes on GitHub">std/crypto/ed25519.blood ↗</a></div>

```blood sig
pub fn std.crypto.ed25519_sign_bytes(seed: [u8; 32], message: [u8]) -> [u8; 64]
```

Zero-allocation RFC 8032 Ed25519 deterministic signing from a 32-byte secret seed over a
borrowed `[u8]` message slice; delegates to `ed25519_sign_slice`.

<div class="ref-item" id="std-crypto-ed25519_sign_slice"><a class="ref-name" href="#std-crypto-ed25519_sign_slice">std.crypto.ed25519_sign_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/ed25519.blood#L102" target="_blank" rel="noopener" title="std.crypto.ed25519_sign_slice on GitHub">std/crypto/ed25519.blood ↗</a></div>

```blood sig
pub fn std.crypto.ed25519_sign_slice(seed: [u8], message: [u8]) -> [u8; 64] requires seed.len == 32
```

Zero-allocation RFC 8032 Ed25519 deterministic signing from a borrowed 32-byte secret seed
slice over a borrowed `[u8]` message slice, returning a 64-byte stack signature (`R || S`).
The seed reaches `Sha512.update` directly, so no fixed-size array copy of it is materialised on
the stack. Every secret intermediate (`SHA-512(seed)`, the clamped scalar, the nonce hash and
nonce) is written straight into this frame's arrays, never a callee's `sret` return slot, and
zeroed before returning.

<div class="ref-item" id="std-crypto-ed25519_verify"><a class="ref-name" href="#std-crypto-ed25519_verify">std.crypto.ed25519_verify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/ed25519.blood#L46" target="_blank" rel="noopener" title="std.crypto.ed25519_verify on GitHub">std/crypto/ed25519.blood ↗</a></div>

```blood sig
pub fn std.crypto.ed25519_verify(key: [u8; 32], message: Vec<u8>, signature: Vec<u8>) -> SignatureCheck
```

RFC 8032 Ed25519 verification over owned `Vec<u8>` buffers; delegates to `ed25519_verify_bytes`.

<div class="ref-item" id="std-crypto-ed25519_verify_bytes"><a class="ref-name" href="#std-crypto-ed25519_verify_bytes">std.crypto.ed25519_verify_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/ed25519.blood#L17" target="_blank" rel="noopener" title="std.crypto.ed25519_verify_bytes on GitHub">std/crypto/ed25519.blood ↗</a></div>

```blood sig
pub fn std.crypto.ed25519_verify_bytes(key: [u8; 32], message: [u8], signature: [u8]) -> SignatureCheck
```

Zero-allocation RFC 8032 Ed25519 verification over borrowed byte slices (and coerced `[u8; 64]`
signatures), enforcing canonical encodings, `S < L`, and a nonidentity prime-order key.

<div class="ref-item" id="std-crypto-hkdf_sha256_expand"><a class="ref-name" href="#std-crypto-hkdf_sha256_expand">std.crypto.hkdf_sha256_expand</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hkdf.blood#L288" target="_blank" rel="noopener" title="std.crypto.hkdf_sha256_expand on GitHub">std/crypto/hkdf.blood ↗</a></div>

```blood sig
pub fn std.crypto.hkdf_sha256_expand(prk: [u8], info: [u8], len: u64) -> Vec<u8> fails { HkdfError }
```

HKDF-Expand with SHA-256 (RFC 5869 §2.3), returning `len` output bytes.
Fails `HkdfError.OutputTooLong` before allocating when `len > 8160`.

<div class="ref-item" id="std-crypto-hkdf_sha256_expand_into"><a class="ref-name" href="#std-crypto-hkdf_sha256_expand_into">std.crypto.hkdf_sha256_expand_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hkdf.blood#L270" target="_blank" rel="noopener" title="std.crypto.hkdf_sha256_expand_into on GitHub">std/crypto/hkdf.blood ↗</a></div>

```blood sig
pub fn std.crypto.hkdf_sha256_expand_into(prk: [u8], info: [u8], mut okm: [u8]) fails { HkdfError }
```

HKDF-Expand with SHA-256 (RFC 5869 §2.3): fills `okm` in place with zero heap allocations.
Fails `HkdfError.OutputTooLong` without modifying `okm` when `okm.len > 8160`.

<div class="ref-item" id="std-crypto-hkdf_sha256_extract"><a class="ref-name" href="#std-crypto-hkdf_sha256_extract">std.crypto.hkdf_sha256_extract</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hkdf.blood#L258" target="_blank" rel="noopener" title="std.crypto.hkdf_sha256_extract on GitHub">std/crypto/hkdf.blood ↗</a></div>

```blood sig
pub fn std.crypto.hkdf_sha256_extract(salt: [u8], ikm: [u8]) -> [u8; 32]
```

HKDF-Extract with SHA-256 (RFC 5869 §2.2); an empty `salt` equals 32 zero bytes.

<div class="ref-item" id="std-crypto-hkdf_sha256_extract_into"><a class="ref-name" href="#std-crypto-hkdf_sha256_extract_into">std.crypto.hkdf_sha256_extract_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hkdf.blood#L241" target="_blank" rel="noopener" title="std.crypto.hkdf_sha256_extract_into on GitHub">std/crypto/hkdf.blood ↗</a></div>

```blood sig
pub fn std.crypto.hkdf_sha256_extract_into(salt: [u8], ikm: [u8], mut prk: [u8]) requires prk.len == HMAC_SHA256_LEN
```

HKDF-Extract with SHA-256 (RFC 5869 §2.2): writes `PRK = HMAC-SHA-256(salt, ikm)` into `prk`.
An empty `salt` equals 32 zero bytes because RFC 2104 §2 zero-pads keys shorter than a block.

<div class="ref-item" id="std-crypto-hkdf_sha384_expand"><a class="ref-name" href="#std-crypto-hkdf_sha384_expand">std.crypto.hkdf_sha384_expand</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hkdf.blood#L299" target="_blank" rel="noopener" title="std.crypto.hkdf_sha384_expand on GitHub">std/crypto/hkdf.blood ↗</a></div>

```blood sig
pub fn std.crypto.hkdf_sha384_expand(prk: [u8], info: [u8], len: u64) -> Vec<u8> fails { HkdfError }
```

HKDF-Expand with SHA-384 (RFC 5869 §2.3), returning `len` output bytes.
Fails `HkdfError.OutputTooLong` before allocating when `len > 12240`.

<div class="ref-item" id="std-crypto-hkdf_sha384_expand_into"><a class="ref-name" href="#std-crypto-hkdf_sha384_expand_into">std.crypto.hkdf_sha384_expand_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hkdf.blood#L276" target="_blank" rel="noopener" title="std.crypto.hkdf_sha384_expand_into on GitHub">std/crypto/hkdf.blood ↗</a></div>

```blood sig
pub fn std.crypto.hkdf_sha384_expand_into(prk: [u8], info: [u8], mut okm: [u8]) fails { HkdfError }
```

HKDF-Expand with SHA-384 (RFC 5869 §2.3): fills `okm` in place with zero heap allocations.
Fails `HkdfError.OutputTooLong` without modifying `okm` when `okm.len > 12240`.

<div class="ref-item" id="std-crypto-hkdf_sha384_extract"><a class="ref-name" href="#std-crypto-hkdf_sha384_extract">std.crypto.hkdf_sha384_extract</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hkdf.blood#L262" target="_blank" rel="noopener" title="std.crypto.hkdf_sha384_extract on GitHub">std/crypto/hkdf.blood ↗</a></div>

```blood sig
pub fn std.crypto.hkdf_sha384_extract(salt: [u8], ikm: [u8]) -> [u8; 48]
```

HKDF-Extract with SHA-384 (RFC 5869 §2.2); an empty `salt` equals 48 zero bytes.

<div class="ref-item" id="std-crypto-hkdf_sha384_extract_into"><a class="ref-name" href="#std-crypto-hkdf_sha384_extract_into">std.crypto.hkdf_sha384_extract_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hkdf.blood#L247" target="_blank" rel="noopener" title="std.crypto.hkdf_sha384_extract_into on GitHub">std/crypto/hkdf.blood ↗</a></div>

```blood sig
pub fn std.crypto.hkdf_sha384_extract_into(salt: [u8], ikm: [u8], mut prk: [u8]) requires prk.len == HMAC_SHA384_LEN
```

HKDF-Extract with SHA-384 (RFC 5869 §2.2): writes `PRK = HMAC-SHA-384(salt, ikm)` into `prk`.
An empty `salt` equals 48 zero bytes.

<div class="ref-item" id="std-crypto-hkdf_sha512_expand"><a class="ref-name" href="#std-crypto-hkdf_sha512_expand">std.crypto.hkdf_sha512_expand</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hkdf.blood#L310" target="_blank" rel="noopener" title="std.crypto.hkdf_sha512_expand on GitHub">std/crypto/hkdf.blood ↗</a></div>

```blood sig
pub fn std.crypto.hkdf_sha512_expand(prk: [u8], info: [u8], len: u64) -> Vec<u8> fails { HkdfError }
```

HKDF-Expand with SHA-512 (RFC 5869 §2.3), returning `len` output bytes.
Fails `HkdfError.OutputTooLong` before allocating when `len > 16320`.

<div class="ref-item" id="std-crypto-hkdf_sha512_expand_into"><a class="ref-name" href="#std-crypto-hkdf_sha512_expand_into">std.crypto.hkdf_sha512_expand_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hkdf.blood#L282" target="_blank" rel="noopener" title="std.crypto.hkdf_sha512_expand_into on GitHub">std/crypto/hkdf.blood ↗</a></div>

```blood sig
pub fn std.crypto.hkdf_sha512_expand_into(prk: [u8], info: [u8], mut okm: [u8]) fails { HkdfError }
```

HKDF-Expand with SHA-512 (RFC 5869 §2.3): fills `okm` in place with zero heap allocations.
Fails `HkdfError.OutputTooLong` without modifying `okm` when `okm.len > 16320`.

<div class="ref-item" id="std-crypto-hkdf_sha512_extract"><a class="ref-name" href="#std-crypto-hkdf_sha512_extract">std.crypto.hkdf_sha512_extract</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hkdf.blood#L266" target="_blank" rel="noopener" title="std.crypto.hkdf_sha512_extract on GitHub">std/crypto/hkdf.blood ↗</a></div>

```blood sig
pub fn std.crypto.hkdf_sha512_extract(salt: [u8], ikm: [u8]) -> [u8; 64]
```

HKDF-Extract with SHA-512 (RFC 5869 §2.2); an empty `salt` equals 64 zero bytes.

<div class="ref-item" id="std-crypto-hkdf_sha512_extract_into"><a class="ref-name" href="#std-crypto-hkdf_sha512_extract_into">std.crypto.hkdf_sha512_extract_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hkdf.blood#L253" target="_blank" rel="noopener" title="std.crypto.hkdf_sha512_extract_into on GitHub">std/crypto/hkdf.blood ↗</a></div>

```blood sig
pub fn std.crypto.hkdf_sha512_extract_into(salt: [u8], ikm: [u8], mut prk: [u8]) requires prk.len == HMAC_SHA512_LEN
```

HKDF-Extract with SHA-512 (RFC 5869 §2.2): writes `PRK = HMAC-SHA-512(salt, ikm)` into `prk`.
An empty `salt` equals 64 zero bytes.

<div class="ref-item" id="std-crypto-hmac_sha1"><a class="ref-name" href="#std-crypto-hmac_sha1">std.crypto.hmac_sha1</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L698" target="_blank" rel="noopener" title="std.crypto.hmac_sha1 on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub fn std.crypto.hmac_sha1(key: [u8], data: [u8]) -> [u8; 20]
```

Computes HMAC-SHA-1(`key`, `data`) in one call, wiping all temporary stack state.
For protocol requirements such as STUN/TURN `MESSAGE-INTEGRITY`; prefer `hmac_sha256` for
new designs.

<div class="ref-item" id="std-crypto-hmac_sha1_into"><a class="ref-name" href="#std-crypto-hmac_sha1_into">std.crypto.hmac_sha1_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L492" target="_blank" rel="noopener" title="std.crypto.hmac_sha1_into on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub fn std.crypto.hmac_sha1_into(key: [u8], data: [u8], mut out: [u8]) requires out.len == HMAC_SHA1_LEN
```

Computes HMAC-SHA-1(`key`, `data`) directly into `out`, wiping all temporary stack state
(RFC 2104 / RFC 2202, for protocol requirements such as STUN/TURN `MESSAGE-INTEGRITY` in
RFC 5389 / RFC 8489; prefer `hmac_sha256_into` for new designs).

<div class="ref-item" id="std-crypto-hmac_sha1_verify"><a class="ref-name" href="#std-crypto-hmac_sha1_verify">std.crypto.hmac_sha1_verify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L731" target="_blank" rel="noopener" title="std.crypto.hmac_sha1_verify on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub fn std.crypto.hmac_sha1_verify(key: [u8], data: [u8], tag: [u8]) -> bool
```

Verifies `tag` against HMAC-SHA-1(`key`, `data`) in constant time via `ct_eq_fixed`, wiping
the expected tag before returning. Returns `false` if `tag.len() != 20` (the tag length is
public).

<div class="ref-item" id="std-crypto-hmac_sha256"><a class="ref-name" href="#std-crypto-hmac_sha256">std.crypto.hmac_sha256</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L706" target="_blank" rel="noopener" title="std.crypto.hmac_sha256 on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub fn std.crypto.hmac_sha256(key: [u8], data: [u8]) -> [u8; 32]
```

Computes HMAC-SHA-256(`key`, `data`) in one call, wiping all temporary stack state.

<div class="ref-item" id="std-crypto-hmac_sha256_into"><a class="ref-name" href="#std-crypto-hmac_sha256_into">std.crypto.hmac_sha256_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L584" target="_blank" rel="noopener" title="std.crypto.hmac_sha256_into on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub fn std.crypto.hmac_sha256_into(key: [u8], data: [u8], mut out: [u8]) requires out.len == HMAC_SHA256_LEN
```

Computes HMAC-SHA-256(`key`, `data`) directly into `out`, wiping all temporary stack state.

Packs `ipad` and the first padded inner block (for messages `< 64` bytes) into one contiguous
128-byte scratch buffer so `< 56`-byte inputs execute a single two-block `sha256_blocks` call
(`56..63`-byte inputs follow with one trailing length-block call), and reuses the same buffer
for the two-block outer `opad || inner_digest || pad` call.

<div class="ref-item" id="std-crypto-hmac_sha256_verify"><a class="ref-name" href="#std-crypto-hmac_sha256_verify">std.crypto.hmac_sha256_verify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L742" target="_blank" rel="noopener" title="std.crypto.hmac_sha256_verify on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub fn std.crypto.hmac_sha256_verify(key: [u8], data: [u8], tag: [u8]) -> bool
```

Verifies `tag` against HMAC-SHA-256(`key`, `data`) in constant time via `ct_eq_fixed`, wiping
the expected tag before returning. Returns `false` if `tag.len != 32` (the tag length is public).

<div class="ref-item" id="std-crypto-hmac_sha384"><a class="ref-name" href="#std-crypto-hmac_sha384">std.crypto.hmac_sha384</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L714" target="_blank" rel="noopener" title="std.crypto.hmac_sha384 on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub fn std.crypto.hmac_sha384(key: [u8], data: [u8]) -> [u8; 48]
```

Computes HMAC-SHA-384(`key`, `data`) in one call, wiping all temporary stack state.

<div class="ref-item" id="std-crypto-hmac_sha384_into"><a class="ref-name" href="#std-crypto-hmac_sha384_into">std.crypto.hmac_sha384_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L685" target="_blank" rel="noopener" title="std.crypto.hmac_sha384_into on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub fn std.crypto.hmac_sha384_into(key: [u8], data: [u8], mut out: [u8]) requires out.len == HMAC_SHA384_LEN
```

Computes HMAC-SHA-384(`key`, `data`) directly into `out`, wiping all temporary stack state.

<div class="ref-item" id="std-crypto-hmac_sha384_verify"><a class="ref-name" href="#std-crypto-hmac_sha384_verify">std.crypto.hmac_sha384_verify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L753" target="_blank" rel="noopener" title="std.crypto.hmac_sha384_verify on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub fn std.crypto.hmac_sha384_verify(key: [u8], data: [u8], tag: [u8]) -> bool
```

Verifies `tag` against HMAC-SHA-384(`key`, `data`) in constant time via `ct_eq_fixed`, wiping
the expected tag before returning. Returns `false` if `tag.len != 48` (the tag length is public).

<div class="ref-item" id="std-crypto-hmac_sha512"><a class="ref-name" href="#std-crypto-hmac_sha512">std.crypto.hmac_sha512</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L722" target="_blank" rel="noopener" title="std.crypto.hmac_sha512 on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub fn std.crypto.hmac_sha512(key: [u8], data: [u8]) -> [u8; 64]
```

Computes HMAC-SHA-512(`key`, `data`) in one call, wiping all temporary stack state.

<div class="ref-item" id="std-crypto-hmac_sha512_into"><a class="ref-name" href="#std-crypto-hmac_sha512_into">std.crypto.hmac_sha512_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L690" target="_blank" rel="noopener" title="std.crypto.hmac_sha512_into on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub fn std.crypto.hmac_sha512_into(key: [u8], data: [u8], mut out: [u8]) requires out.len == HMAC_SHA512_LEN
```

Computes HMAC-SHA-512(`key`, `data`) directly into `out`, wiping all temporary stack state.

<div class="ref-item" id="std-crypto-hmac_sha512_verify"><a class="ref-name" href="#std-crypto-hmac_sha512_verify">std.crypto.hmac_sha512_verify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L764" target="_blank" rel="noopener" title="std.crypto.hmac_sha512_verify on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub fn std.crypto.hmac_sha512_verify(key: [u8], data: [u8], tag: [u8]) -> bool
```

Verifies `tag` against HMAC-SHA-512(`key`, `data`) in constant time via `ct_eq_fixed`, wiping
the expected tag before returning. Returns `false` if `tag.len != 64` (the tag length is public).

<div class="ref-item" id="std-crypto-keccak256"><a class="ref-name" href="#std-crypto-keccak256">std.crypto.keccak256</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L1014" target="_blank" rel="noopener" title="std.crypto.keccak256 on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.keccak256(data: [u8]) -> [u8; 32]
```

Computes legacy Keccak-256(`data`) in one call with zero heap allocations, wiping temporary
state.

<div class="ref-item" id="std-crypto-keccak256_into"><a class="ref-name" href="#std-crypto-keccak256_into">std.crypto.keccak256_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L1008" target="_blank" rel="noopener" title="std.crypto.keccak256_into on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.keccak256_into(data: [u8], mut out: [u8]) requires out.len == KECCAK256_LEN
```

Computes legacy Keccak-256(`data`) directly into `out` with zero heap allocations, wiping
temporary state.

<div class="ref-item" id="std-crypto-md5"><a class="ref-name" href="#std-crypto-md5">std.crypto.md5</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/md5.blood#L155" target="_blank" rel="noopener" title="std.crypto.md5 on GitHub">std/crypto/md5.blood ↗</a></div>

```blood sig
pub fn std.crypto.md5(data: [u8]) -> [u8; 16]
```

Computes RFC 1321 MD5(`data`) as its 16 little-endian digest bytes, wiping all temporary
stack state.

Legacy protocol compatibility only (e.g. TURN long-term credentials or non-cryptographic
checksums); do not use for passwords, signatures, or collision resistance.

<div class="ref-item" id="std-crypto-md5_into"><a class="ref-name" href="#std-crypto-md5_into">std.crypto.md5_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/md5.blood#L126" target="_blank" rel="noopener" title="std.crypto.md5_into on GitHub">std/crypto/md5.blood ↗</a></div>

```blood sig
pub fn std.crypto.md5_into(data: [u8], mut out: [u8]) requires out.len == MD5_LEN
```

Computes RFC 1321 MD5(`data`) directly into `out`, wiping all temporary stack state.
Per RFC 1321 §3.2, the appended 64-bit little-endian bit length keeps the low 64 bits of
`data.len() * 8`.

Legacy protocol compatibility only (e.g. TURN long-term credentials or non-cryptographic
checksums); do not use for passwords, signatures, or collision resistance.

<div class="ref-item" id="std-crypto-pbkdf2_hmac_sha1"><a class="ref-name" href="#std-crypto-pbkdf2_hmac_sha1">std.crypto.pbkdf2_hmac_sha1</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/pbkdf2.blood#L344" target="_blank" rel="noopener" title="std.crypto.pbkdf2_hmac_sha1 on GitHub">std/crypto/pbkdf2.blood ↗</a></div>

```blood sig
pub fn std.crypto.pbkdf2_hmac_sha1(password: [u8], salt: [u8], iterations: u32, out_len: u64) -> Vec<u8> fails { Pbkdf2Error }
```

Legacy/migration-only (e.g. RFC 8018 / WPA2 / existing hashes). Prefer `argon2id` for new
passwords or `pbkdf2_hmac_sha256` when PBKDF2 is required.

Derives a key of length `out_len` using PBKDF2-HMAC-SHA-1 (RFC 8018 §5.2) into a newly
allocated `Vec<u8>`. Validates `iterations >= 1` and `1 <= out_len <= PBKDF2_SHA1_MAX_LEN`
before allocating.

<div class="ref-item" id="std-crypto-pbkdf2_hmac_sha1_into"><a class="ref-name" href="#std-crypto-pbkdf2_hmac_sha1_into">std.crypto.pbkdf2_hmac_sha1_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/pbkdf2.blood#L288" target="_blank" rel="noopener" title="std.crypto.pbkdf2_hmac_sha1_into on GitHub">std/crypto/pbkdf2.blood ↗</a></div>

```blood sig
pub fn std.crypto.pbkdf2_hmac_sha1_into(password: [u8], salt: [u8], iterations: u32, mut out: [u8]) fails { Pbkdf2Error }
```

Legacy/migration-only (e.g. RFC 8018 / WPA2 / existing hashes). Prefer `argon2id_into` for
new passwords or `pbkdf2_hmac_sha256_into` when PBKDF2 is required.

Derives a key of length `out.len()` using PBKDF2-HMAC-SHA-1 (RFC 8018 §5.2) directly into `out`
with zero heap allocations. Validates `iterations >= 1` and `1 <= out.len() <= PBKDF2_SHA1_MAX_LEN`
before computing or writing `out`. Empty `password` and empty `salt` are allowed.

<div class="ref-item" id="std-crypto-pbkdf2_hmac_sha256"><a class="ref-name" href="#std-crypto-pbkdf2_hmac_sha256">std.crypto.pbkdf2_hmac_sha256</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/pbkdf2.blood#L195" target="_blank" rel="noopener" title="std.crypto.pbkdf2_hmac_sha256 on GitHub">std/crypto/pbkdf2.blood ↗</a></div>

```blood sig
pub fn std.crypto.pbkdf2_hmac_sha256(password: [u8], salt: [u8], iterations: u32, out_len: u64) -> Vec<u8> fails { Pbkdf2Error }
```

Derives a key of length `out_len` using PBKDF2-HMAC-SHA-256 (RFC 8018 §5.2) into a newly
allocated `Vec<u8>`.

Validates `iterations >= 1` and `1 <= out_len <= PBKDF2_SHA256_MAX_LEN` before allocating.

<div class="ref-item" id="std-crypto-pbkdf2_hmac_sha256_into"><a class="ref-name" href="#std-crypto-pbkdf2_hmac_sha256_into">std.crypto.pbkdf2_hmac_sha256_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/pbkdf2.blood#L141" target="_blank" rel="noopener" title="std.crypto.pbkdf2_hmac_sha256_into on GitHub">std/crypto/pbkdf2.blood ↗</a></div>

```blood sig
pub fn std.crypto.pbkdf2_hmac_sha256_into(password: [u8], salt: [u8], iterations: u32, mut out: [u8]) fails { Pbkdf2Error }
```

Derives a key of length `out.len()` using PBKDF2-HMAC-SHA-256 (RFC 8018 §5.2) directly into
`out` with zero heap allocations.

Validates `iterations >= 1` and `1 <= out.len() <= PBKDF2_SHA256_MAX_LEN` before computing or
writing `out`. Empty `password` and empty `salt` are allowed.

<div class="ref-item" id="std-crypto-pbkdf2_hmac_sha512"><a class="ref-name" href="#std-crypto-pbkdf2_hmac_sha512">std.crypto.pbkdf2_hmac_sha512</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/pbkdf2.blood#L268" target="_blank" rel="noopener" title="std.crypto.pbkdf2_hmac_sha512 on GitHub">std/crypto/pbkdf2.blood ↗</a></div>

```blood sig
pub fn std.crypto.pbkdf2_hmac_sha512(password: [u8], salt: [u8], iterations: u32, out_len: u64) -> Vec<u8> fails { Pbkdf2Error }
```

Derives a key of length `out_len` using PBKDF2-HMAC-SHA-512 (RFC 8018 §5.2) into a newly
allocated `Vec<u8>`.

Validates `iterations >= 1` and `1 <= out_len <= PBKDF2_SHA512_MAX_LEN` before allocating.

<div class="ref-item" id="std-crypto-pbkdf2_hmac_sha512_into"><a class="ref-name" href="#std-crypto-pbkdf2_hmac_sha512_into">std.crypto.pbkdf2_hmac_sha512_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/pbkdf2.blood#L214" target="_blank" rel="noopener" title="std.crypto.pbkdf2_hmac_sha512_into on GitHub">std/crypto/pbkdf2.blood ↗</a></div>

```blood sig
pub fn std.crypto.pbkdf2_hmac_sha512_into(password: [u8], salt: [u8], iterations: u32, mut out: [u8]) fails { Pbkdf2Error }
```

Derives a key of length `out.len()` using PBKDF2-HMAC-SHA-512 (RFC 8018 §5.2) directly into
`out` with zero heap allocations.

Validates `iterations >= 1` and `1 <= out.len() <= PBKDF2_SHA512_MAX_LEN` before computing or
writing `out`. Empty `password` and empty `salt` are allowed.

<div class="ref-item" id="std-crypto-poly1305_mac"><a class="ref-name" href="#std-crypto-poly1305_mac">std.crypto.poly1305_mac</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/chacha20_poly1305.blood#L1167" target="_blank" rel="noopener" title="std.crypto.poly1305_mac on GitHub">std/crypto/chacha20_poly1305.blood ↗</a></div>

```blood sig
pub fn std.crypto.poly1305_mac(key: [u8; 32], msg: [u8], mut tag: [u8]) requires tag.len == 16
```

Poly1305 (§2.5): the tag of `msg` under the one-time key `key`.

<div class="ref-item" id="std-crypto-scrypt"><a class="ref-name" href="#std-crypto-scrypt">std.crypto.scrypt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/scrypt.blood#L429" target="_blank" rel="noopener" title="std.crypto.scrypt on GitHub">std/crypto/scrypt.blood ↗</a></div>

```blood sig
pub fn std.crypto.scrypt(password: [u8], salt: [u8], params: ScryptParams, out_len: u64) -> Vec<u8> fails { ScryptError }
```

Derives a key of length `out_len` (`1..=SCRYPT_MAX_OUT_LEN`) using RFC 7914 scrypt into a newly
allocated `Vec<u8>`.

Validates `out_len` before allocating either the output buffer or working memory. Empty
`password` and empty `salt` are allowed.

<div class="ref-item" id="std-crypto-scrypt_into"><a class="ref-name" href="#std-crypto-scrypt_into">std.crypto.scrypt_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/scrypt.blood#L414" target="_blank" rel="noopener" title="std.crypto.scrypt_into on GitHub">std/crypto/scrypt.blood ↗</a></div>

```blood sig
pub fn std.crypto.scrypt_into(password: [u8], salt: [u8], params: ScryptParams, mut out: [u8]) fails { ScryptError }
```

Derives a key of length `out.len()` (`1..=SCRYPT_MAX_OUT_LEN`) using RFC 7914 scrypt directly
into `out`.

Validates `out.len()` before allocating working memory (`B`, `V`, `XY`) or modifying `out`.
Empty `password` and empty `salt` are allowed.

<div class="ref-item" id="std-crypto-sha1"><a class="ref-name" href="#std-crypto-sha1">std.crypto.sha1</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha1.blood#L549" target="_blank" rel="noopener" title="std.crypto.sha1 on GitHub">std/crypto/sha1.blood ↗</a></div>

```blood sig
pub fn std.crypto.sha1(data: [u8]) -> [u8; 20] requires data.len < (1u64 << 61)
```

SHA-1 of `data` as its 20 big-endian digest bytes.

<div class="ref-item" id="std-crypto-sha1_into"><a class="ref-name" href="#std-crypto-sha1_into">std.crypto.sha1_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha1.blood#L530" target="_blank" rel="noopener" title="std.crypto.sha1_into on GitHub">std/crypto/sha1.blood ↗</a></div>

```blood sig
pub fn std.crypto.sha1_into(data: [u8], mut out: [u8]) requires out.len == 20
```

Computes SHA-1(`data`) directly into `out` in one call, wiping temporary stack state.

<div class="ref-item" id="std-crypto-sha256"><a class="ref-name" href="#std-crypto-sha256">std.crypto.sha256</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha256.blood#L195" target="_blank" rel="noopener" title="std.crypto.sha256 on GitHub">std/crypto/sha256.blood ↗</a></div>

```blood sig
pub fn std.crypto.sha256(data: [u8]) -> [u8; 32]
```

Computes SHA-256(`data`) in one call, wiping temporary stack state.

<div class="ref-item" id="std-crypto-sha256_into"><a class="ref-name" href="#std-crypto-sha256_into">std.crypto.sha256_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha256.blood#L173" target="_blank" rel="noopener" title="std.crypto.sha256_into on GitHub">std/crypto/sha256.blood ↗</a></div>

```blood sig
pub fn std.crypto.sha256_into(data: [u8], mut out: [u8]) requires out.len == 32
```

Computes SHA-256(`data`) directly into `out` in one call, wiping temporary stack state.

<div class="ref-item" id="std-crypto-sha3_224"><a class="ref-name" href="#std-crypto-sha3_224">std.crypto.sha3_224</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L940" target="_blank" rel="noopener" title="std.crypto.sha3_224 on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.sha3_224(data: [u8]) -> [u8; 28]
```

Computes SHA3-224(`data`) in one call with zero heap allocations, wiping temporary state.

<div class="ref-item" id="std-crypto-sha3_224_into"><a class="ref-name" href="#std-crypto-sha3_224_into">std.crypto.sha3_224_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L935" target="_blank" rel="noopener" title="std.crypto.sha3_224_into on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.sha3_224_into(data: [u8], mut out: [u8]) requires out.len == SHA3_224_LEN
```

Computes SHA3-224(`data`) directly into `out` with zero heap allocations, wiping temporary state.

<div class="ref-item" id="std-crypto-sha3_256"><a class="ref-name" href="#std-crypto-sha3_256">std.crypto.sha3_256</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L952" target="_blank" rel="noopener" title="std.crypto.sha3_256 on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.sha3_256(data: [u8]) -> [u8; 32]
```

Computes SHA3-256(`data`) in one call with zero heap allocations, wiping temporary state.

<div class="ref-item" id="std-crypto-sha3_256_into"><a class="ref-name" href="#std-crypto-sha3_256_into">std.crypto.sha3_256_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L947" target="_blank" rel="noopener" title="std.crypto.sha3_256_into on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.sha3_256_into(data: [u8], mut out: [u8]) requires out.len == SHA3_256_LEN
```

Computes SHA3-256(`data`) directly into `out` with zero heap allocations, wiping temporary state.

<div class="ref-item" id="std-crypto-sha3_384"><a class="ref-name" href="#std-crypto-sha3_384">std.crypto.sha3_384</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L964" target="_blank" rel="noopener" title="std.crypto.sha3_384 on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.sha3_384(data: [u8]) -> [u8; 48]
```

Computes SHA3-384(`data`) in one call with zero heap allocations, wiping temporary state.

<div class="ref-item" id="std-crypto-sha3_384_into"><a class="ref-name" href="#std-crypto-sha3_384_into">std.crypto.sha3_384_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L959" target="_blank" rel="noopener" title="std.crypto.sha3_384_into on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.sha3_384_into(data: [u8], mut out: [u8]) requires out.len == SHA3_384_LEN
```

Computes SHA3-384(`data`) directly into `out` with zero heap allocations, wiping temporary state.

<div class="ref-item" id="std-crypto-sha3_512"><a class="ref-name" href="#std-crypto-sha3_512">std.crypto.sha3_512</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L976" target="_blank" rel="noopener" title="std.crypto.sha3_512 on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.sha3_512(data: [u8]) -> [u8; 64]
```

Computes SHA3-512(`data`) in one call with zero heap allocations, wiping temporary state.

<div class="ref-item" id="std-crypto-sha3_512_into"><a class="ref-name" href="#std-crypto-sha3_512_into">std.crypto.sha3_512_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L971" target="_blank" rel="noopener" title="std.crypto.sha3_512_into on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.sha3_512_into(data: [u8], mut out: [u8]) requires out.len == SHA3_512_LEN
```

Computes SHA3-512(`data`) directly into `out` with zero heap allocations, wiping temporary state.

<div class="ref-item" id="std-crypto-sha384"><a class="ref-name" href="#std-crypto-sha384">std.crypto.sha384</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha512.blood#L688" target="_blank" rel="noopener" title="std.crypto.sha384 on GitHub">std/crypto/sha512.blood ↗</a></div>

```blood sig
pub fn std.crypto.sha384(data: [u8]) -> [u8; 48]
```

Computes SHA-384(`data`) in one call, wiping temporary stack state.

<div class="ref-item" id="std-crypto-sha384_into"><a class="ref-name" href="#std-crypto-sha384_into">std.crypto.sha384_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha512.blood#L683" target="_blank" rel="noopener" title="std.crypto.sha384_into on GitHub">std/crypto/sha512.blood ↗</a></div>

```blood sig
pub fn std.crypto.sha384_into(data: [u8], mut out: [u8]) requires out.len == 48
```

Computes SHA-384(`data`) directly into `out` in one call, wiping temporary stack state.

<div class="ref-item" id="std-crypto-sha512"><a class="ref-name" href="#std-crypto-sha512">std.crypto.sha512</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha512.blood#L695" target="_blank" rel="noopener" title="std.crypto.sha512 on GitHub">std/crypto/sha512.blood ↗</a></div>

```blood sig
pub fn std.crypto.sha512(data: [u8]) -> [u8; 64]
```

Computes SHA-512(`data`) in one call, wiping temporary stack state.

<div class="ref-item" id="std-crypto-sha512_into"><a class="ref-name" href="#std-crypto-sha512_into">std.crypto.sha512_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha512.blood#L678" target="_blank" rel="noopener" title="std.crypto.sha512_into on GitHub">std/crypto/sha512.blood ↗</a></div>

```blood sig
pub fn std.crypto.sha512_into(data: [u8], mut out: [u8]) requires out.len == 64
```

Computes SHA-512(`data`) directly into `out` in one call, wiping temporary stack state.

<div class="ref-item" id="std-crypto-shake128"><a class="ref-name" href="#std-crypto-shake128">std.crypto.shake128</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L996" target="_blank" rel="noopener" title="std.crypto.shake128 on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.shake128(data: [u8], out_len: u64) -> Vec<u8>
```

Computes `out_len` bytes of SHAKE128(`data`) as an owned `Vec<u8>` (zero allocations when
`out_len == 0`), wiping temporary state before returning.

<div class="ref-item" id="std-crypto-shake128_into"><a class="ref-name" href="#std-crypto-shake128_into">std.crypto.shake128_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L984" target="_blank" rel="noopener" title="std.crypto.shake128_into on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.shake128_into(data: [u8], mut out: [u8])
```

Computes `out.len()` bytes of SHAKE128(`data`) directly into `out` with zero heap allocations,
wiping temporary state before returning.

<div class="ref-item" id="std-crypto-shake256"><a class="ref-name" href="#std-crypto-shake256">std.crypto.shake256</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L1002" target="_blank" rel="noopener" title="std.crypto.shake256 on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.shake256(data: [u8], out_len: u64) -> Vec<u8>
```

Computes `out_len` bytes of SHAKE256(`data`) as an owned `Vec<u8>` (zero allocations when
`out_len == 0`), wiping temporary state before returning.

<div class="ref-item" id="std-crypto-shake256_into"><a class="ref-name" href="#std-crypto-shake256_into">std.crypto.shake256_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L990" target="_blank" rel="noopener" title="std.crypto.shake256_into on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub fn std.crypto.shake256_into(data: [u8], mut out: [u8])
```

Computes `out.len()` bytes of SHAKE256(`data`) directly into `out` with zero heap allocations,
wiping temporary state before returning.

<div class="ref-item" id="std-crypto-siphash13"><a class="ref-name" href="#std-crypto-siphash13">std.crypto.siphash13</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/siphash.blood#L141" target="_blank" rel="noopener" title="std.crypto.siphash13 on GitHub">std/crypto/siphash.blood ↗</a></div>

```blood sig
pub fn std.crypto.siphash13(k0: u64, k1: u64, data: [u8]) -> u64
```

Compute the 64-bit SipHash-1-3 digest of `data` under the 128-bit key `(k0, k1)`.
Specialized directly (rather than routed through a shared helper) so rounds stay straight-line
and `sip_round` stays within the depth-3 cross-shard `@inline(always)` mirror limit.

<div class="ref-item" id="std-crypto-siphash24"><a class="ref-name" href="#std-crypto-siphash24">std.crypto.siphash24</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/siphash.blood#L163" target="_blank" rel="noopener" title="std.crypto.siphash24 on GitHub">std/crypto/siphash.blood ↗</a></div>

```blood sig
pub fn std.crypto.siphash24(k0: u64, k1: u64, data: [u8]) -> u64
```

Compute the 64-bit SipHash-2-4 digest of `data` under the 128-bit key `(k0, k1)`.
Specialized directly (rather than routed through a shared helper) so rounds stay straight-line
and `sip_round` stays within the depth-3 cross-shard `@inline(always)` mirror limit.

<div class="ref-item" id="std-crypto-x25519"><a class="ref-name" href="#std-crypto-x25519">std.crypto.x25519</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/x25519.blood#L69" target="_blank" rel="noopener" title="std.crypto.x25519 on GitHub">std/crypto/x25519.blood ↗</a></div>

```blood sig
pub fn std.crypto.x25519(k: [u8; 32], u: [u8; 32]) -> [u8; 32]
```

X25519(k, u) (RFC 7748 §5): `k` is clamped (decodeScalar25519) and the top bit of `u` is
ignored (decodeUCoordinate), as §5 says. The clamped scalar and the ladder's live points and
scratch slots are wiped before the answer is returned.

<div class="ref-item" id="std-crypto-x25519_public"><a class="ref-name" href="#std-crypto-x25519_public">std.crypto.x25519_public</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/x25519.blood#L130" target="_blank" rel="noopener" title="std.crypto.x25519_public on GitHub">std/crypto/x25519.blood ↗</a></div>

```blood sig
pub fn std.crypto.x25519_public(k: [u8; 32]) -> [u8; 32]
```

The public key X25519(k, 9) (§6.1), computed via the constant-time Ed25519 fixed-base comb
(`[k]B`, valid since clamped `k < 2^255`) and the birational map `u = (Z + Y) / (Z - Y)`.

<div class="ref-item" id="std-crypto-x25519_shared"><a class="ref-name" href="#std-crypto-x25519_shared">std.crypto.x25519_shared</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/x25519.blood#L174" target="_blank" rel="noopener" title="std.crypto.x25519_shared on GitHub">std/crypto/x25519.blood ↗</a></div>

```blood sig
pub fn std.crypto.x25519_shared(k: [u8; 32], peer: [u8; 32]) -> [u8; 32] fails { X25519Error }
```

Computes the X25519(k, peer) shared secret, failing `X25519Error.LowOrderPoint` when the
output is all zero (RFC 7748 §6.1).

<div class="ref-item" id="std-crypto-x25519_shared_into"><a class="ref-name" href="#std-crypto-x25519_shared_into">std.crypto.x25519_shared_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/x25519.blood#L158" target="_blank" rel="noopener" title="std.crypto.x25519_shared_into on GitHub">std/crypto/x25519.blood ↗</a></div>

```blood sig
pub fn std.crypto.x25519_shared_into(k: [u8; 32], peer: [u8; 32], mut out: [u8]) fails { X25519Error } requires out.len == X25519_KEY_LEN
```

Writes the X25519(k, peer) shared secret directly into `out`, failing
`X25519Error.LowOrderPoint` when the output is all zero (RFC 7748 §6.1).

The all-zero check uses `ct_is_zero_u64` over the OR of the 32 output bytes. `out` is
volatile-zeroed on every failure path, and the local staging buffer is volatile-zeroed before
returning on both success and failure. Callers wanting to avoid returning secret bytes through
`fails` (or copying into a linear `Secret`) should prefer this function over
`x25519_shared`.

<div class="ref-item" id="std-rt-crypto_volatile_zero_vec_u8"><a class="ref-name" href="#std-rt-crypto_volatile_zero_vec_u8">std.rt.crypto_volatile_zero_vec_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/secret.blood#L287" target="_blank" rel="noopener" title="std.rt.crypto_volatile_zero_vec_u8 on GitHub">std/crypto/secret.blood ↗</a></div>

```blood sig
pub fn std.rt.crypto_volatile_zero_vec_u8(mut v: Vec<u8>)
```

Overwrites the entire backing allocation `[0..cap)` of `v` (including spare tail bytes left
behind by `pop`, `truncate`, or `clear`) via `std.mem.volatile_zero` with zero reallocation,
then truncates `v` to length `0`.

Under the BIR VM (`std.perf.steps() != 0`), raw memory loads (`rt_load_u64`) are unavailable
and `heap_grow_bytes` zeroes any re-exposed capacity automatically, so the VM path zeroes
`[0..len)` via `std.mem.volatile_zero` and truncates to `0`. Natively `std.perf.steps()`
emits constant `0`, so LLVM `-O3` folds the VM branch away completely and zeroes `[0..cap)`
in place with zero heap allocations.


## Constants

<div class="ref-item" id="std-crypto-AEAD_NONCE_LEN"><a class="ref-name" href="#std-crypto-AEAD_NONCE_LEN">std.crypto.AEAD_NONCE_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/aead.blood#L9" target="_blank" rel="noopener" title="std.crypto.AEAD_NONCE_LEN on GitHub">std/crypto/aead.blood ↗</a></div>

```blood sig
pub const std.crypto.AEAD_NONCE_LEN: u64
```

Required nonce (IV) length in bytes for RFC 8439 ChaCha20-Poly1305 and 96-bit AES-GCM.

<div class="ref-item" id="std-crypto-AEAD_TAG_LEN"><a class="ref-name" href="#std-crypto-AEAD_TAG_LEN">std.crypto.AEAD_TAG_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/aead.blood#L12" target="_blank" rel="noopener" title="std.crypto.AEAD_TAG_LEN on GitHub">std/crypto/aead.blood ↗</a></div>

```blood sig
pub const std.crypto.AEAD_TAG_LEN: u64
```

Authentication tag length in bytes for RFC 8439 ChaCha20-Poly1305 and 96-bit AES-GCM.

<div class="ref-item" id="std-crypto-AES_BLOCK_LEN"><a class="ref-name" href="#std-crypto-AES_BLOCK_LEN">std.crypto.AES_BLOCK_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/aes.blood#L21" target="_blank" rel="noopener" title="std.crypto.AES_BLOCK_LEN on GitHub">std/crypto/aes.blood ↗</a></div>

```blood sig
pub const std.crypto.AES_BLOCK_LEN: u64
```

AES block size in bytes (FIPS 197 §5).

<div class="ref-item" id="std-crypto-AES_GCM_MAX_AAD"><a class="ref-name" href="#std-crypto-AES_GCM_MAX_AAD">std.crypto.AES_GCM_MAX_AAD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/aes_gcm.blood#L37" target="_blank" rel="noopener" title="std.crypto.AES_GCM_MAX_AAD on GitHub">std/crypto/aes_gcm.blood ↗</a></div>

```blood sig
pub const std.crypto.AES_GCM_MAX_AAD: u64
```

Maximum NIST SP 800-38D §5.2.1.1 AAD byte length: `2^61 - 1` bytes (`2^64 - 8` bits, so
`aad.len << 3` never overflows `u64`).

<div class="ref-item" id="std-crypto-AES_GCM_MAX_LEN"><a class="ref-name" href="#std-crypto-AES_GCM_MAX_LEN">std.crypto.AES_GCM_MAX_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/aes_gcm.blood#L33" target="_blank" rel="noopener" title="std.crypto.AES_GCM_MAX_LEN on GitHub">std/crypto/aes_gcm.blood ↗</a></div>

```blood sig
pub const std.crypto.AES_GCM_MAX_LEN: u64
```

Maximum NIST SP 800-38D §5.2.1.1 plaintext/ciphertext length: `2^36 - 32` bytes
(`2^32 - 2` 16-byte blocks; counter 1 is reserved for `J0`, counters `2..=2^32 - 1` encrypt).

<div class="ref-item" id="std-crypto-AES128_KEY_LEN"><a class="ref-name" href="#std-crypto-AES128_KEY_LEN">std.crypto.AES128_KEY_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/aes.blood#L17" target="_blank" rel="noopener" title="std.crypto.AES128_KEY_LEN on GitHub">std/crypto/aes.blood ↗</a></div>

```blood sig
pub const std.crypto.AES128_KEY_LEN: u64
```

AES-128 key length in bytes (FIPS 197 §5).

<div class="ref-item" id="std-crypto-AES256_KEY_LEN"><a class="ref-name" href="#std-crypto-AES256_KEY_LEN">std.crypto.AES256_KEY_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/aes.blood#L19" target="_blank" rel="noopener" title="std.crypto.AES256_KEY_LEN on GitHub">std/crypto/aes.blood ↗</a></div>

```blood sig
pub const std.crypto.AES256_KEY_LEN: u64
```

AES-256 key length in bytes (FIPS 197 §5).

<div class="ref-item" id="std-crypto-ARGON2_BLOCK_BYTES"><a class="ref-name" href="#std-crypto-ARGON2_BLOCK_BYTES">std.crypto.ARGON2_BLOCK_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/argon2.blood#L35" target="_blank" rel="noopener" title="std.crypto.ARGON2_BLOCK_BYTES on GitHub">std/crypto/argon2.blood ↗</a></div>

```blood sig
pub const std.crypto.ARGON2_BLOCK_BYTES: u64
```

Size of a single Argon2 memory block in bytes (1 KiB, RFC 9106 §3.1).

<div class="ref-item" id="std-crypto-ARGON2_BLOCK_WORDS"><a class="ref-name" href="#std-crypto-ARGON2_BLOCK_WORDS">std.crypto.ARGON2_BLOCK_WORDS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/argon2.blood#L38" target="_blank" rel="noopener" title="std.crypto.ARGON2_BLOCK_WORDS on GitHub">std/crypto/argon2.blood ↗</a></div>

```blood sig
pub const std.crypto.ARGON2_BLOCK_WORDS: u64
```

Size of a single Argon2 memory block in `u64` words (`128 * 8 = 1024` bytes).

<div class="ref-item" id="std-crypto-ARGON2_DEFAULT_TAG_LEN"><a class="ref-name" href="#std-crypto-ARGON2_DEFAULT_TAG_LEN">std.crypto.ARGON2_DEFAULT_TAG_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/argon2.blood#L66" target="_blank" rel="noopener" title="std.crypto.ARGON2_DEFAULT_TAG_LEN on GitHub">std/crypto/argon2.blood ↗</a></div>

```blood sig
pub const std.crypto.ARGON2_DEFAULT_TAG_LEN: u64
```

Recommended output tag length in bytes (256 bits, RFC 9106 §4).

<div class="ref-item" id="std-crypto-ARGON2_MAX_INPUT_LEN"><a class="ref-name" href="#std-crypto-ARGON2_MAX_INPUT_LEN">std.crypto.ARGON2_MAX_INPUT_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/argon2.blood#L63" target="_blank" rel="noopener" title="std.crypto.ARGON2_MAX_INPUT_LEN on GitHub">std/crypto/argon2.blood ↗</a></div>

```blood sig
pub const std.crypto.ARGON2_MAX_INPUT_LEN: u64
```

Maximum byte length of password, salt, secret, or associated data (`2^32 - 1`, RFC 9106 §3.1).

<div class="ref-item" id="std-crypto-ARGON2_MAX_PARALLELISM"><a class="ref-name" href="#std-crypto-ARGON2_MAX_PARALLELISM">std.crypto.ARGON2_MAX_PARALLELISM</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/argon2.blood#L47" target="_blank" rel="noopener" title="std.crypto.ARGON2_MAX_PARALLELISM on GitHub">std/crypto/argon2.blood ↗</a></div>

```blood sig
pub const std.crypto.ARGON2_MAX_PARALLELISM: u32
```

Maximum parallelism (lane count `p`, `2^24 - 1`, RFC 9106 §3.1).

<div class="ref-item" id="std-crypto-ARGON2_MAX_TAG_LEN"><a class="ref-name" href="#std-crypto-ARGON2_MAX_TAG_LEN">std.crypto.ARGON2_MAX_TAG_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/argon2.blood#L60" target="_blank" rel="noopener" title="std.crypto.ARGON2_MAX_TAG_LEN on GitHub">std/crypto/argon2.blood ↗</a></div>

```blood sig
pub const std.crypto.ARGON2_MAX_TAG_LEN: u64
```

Maximum output tag length in bytes (`2^32 - 1`, RFC 9106 §3.1).

<div class="ref-item" id="std-crypto-ARGON2_MIN_ITERATIONS"><a class="ref-name" href="#std-crypto-ARGON2_MIN_ITERATIONS">std.crypto.ARGON2_MIN_ITERATIONS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/argon2.blood#L50" target="_blank" rel="noopener" title="std.crypto.ARGON2_MIN_ITERATIONS on GitHub">std/crypto/argon2.blood ↗</a></div>

```blood sig
pub const std.crypto.ARGON2_MIN_ITERATIONS: u32
```

Minimum number of passes (`t`, RFC 9106 §3.1).

<div class="ref-item" id="std-crypto-ARGON2_MIN_PARALLELISM"><a class="ref-name" href="#std-crypto-ARGON2_MIN_PARALLELISM">std.crypto.ARGON2_MIN_PARALLELISM</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/argon2.blood#L44" target="_blank" rel="noopener" title="std.crypto.ARGON2_MIN_PARALLELISM on GitHub">std/crypto/argon2.blood ↗</a></div>

```blood sig
pub const std.crypto.ARGON2_MIN_PARALLELISM: u32
```

Minimum parallelism (lane count `p`, RFC 9106 §3.1).

<div class="ref-item" id="std-crypto-ARGON2_MIN_SALT_LEN"><a class="ref-name" href="#std-crypto-ARGON2_MIN_SALT_LEN">std.crypto.ARGON2_MIN_SALT_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/argon2.blood#L54" target="_blank" rel="noopener" title="std.crypto.ARGON2_MIN_SALT_LEN on GitHub">std/crypto/argon2.blood ↗</a></div>

```blood sig
pub const std.crypto.ARGON2_MIN_SALT_LEN: u64
```

Minimum salt length in bytes enforced by this API (RFC 9106 §3.1 permits `0..=2^32 - 1`
bytes and recommends 16 bytes for password hashing, with 8 bytes as a typical minimum).

<div class="ref-item" id="std-crypto-ARGON2_MIN_TAG_LEN"><a class="ref-name" href="#std-crypto-ARGON2_MIN_TAG_LEN">std.crypto.ARGON2_MIN_TAG_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/argon2.blood#L57" target="_blank" rel="noopener" title="std.crypto.ARGON2_MIN_TAG_LEN on GitHub">std/crypto/argon2.blood ↗</a></div>

```blood sig
pub const std.crypto.ARGON2_MIN_TAG_LEN: u64
```

Minimum output tag length in bytes (RFC 9106 §3.1; 32 bytes recommended).

<div class="ref-item" id="std-crypto-ARGON2_SYNC_POINTS"><a class="ref-name" href="#std-crypto-ARGON2_SYNC_POINTS">std.crypto.ARGON2_SYNC_POINTS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/argon2.blood#L41" target="_blank" rel="noopener" title="std.crypto.ARGON2_SYNC_POINTS on GitHub">std/crypto/argon2.blood ↗</a></div>

```blood sig
pub const std.crypto.ARGON2_SYNC_POINTS: u32
```

Number of synchronization slices per pass (RFC 9106 §3.1.2).

<div class="ref-item" id="std-crypto-ARGON2_VERSION_13"><a class="ref-name" href="#std-crypto-ARGON2_VERSION_13">std.crypto.ARGON2_VERSION_13</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/argon2.blood#L32" target="_blank" rel="noopener" title="std.crypto.ARGON2_VERSION_13 on GitHub">std/crypto/argon2.blood ↗</a></div>

```blood sig
pub const std.crypto.ARGON2_VERSION_13: u32
```

Argon2 algorithm version number `0x13` (decimal 19, RFC 9106 §3.2).

<div class="ref-item" id="std-crypto-BLAKE2B_BLOCK_LEN"><a class="ref-name" href="#std-crypto-BLAKE2B_BLOCK_LEN">std.crypto.BLAKE2B_BLOCK_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2b.blood#L21" target="_blank" rel="noopener" title="std.crypto.BLAKE2B_BLOCK_LEN on GitHub">std/crypto/blake2b.blood ↗</a></div>

```blood sig
pub const std.crypto.BLAKE2B_BLOCK_LEN: u64
```

BLAKE2b input block size in bytes (RFC 7693 §2.1).

<div class="ref-item" id="std-crypto-BLAKE2B_MAX_KEY_LEN"><a class="ref-name" href="#std-crypto-BLAKE2B_MAX_KEY_LEN">std.crypto.BLAKE2B_MAX_KEY_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2b.blood#L27" target="_blank" rel="noopener" title="std.crypto.BLAKE2B_MAX_KEY_LEN on GitHub">std/crypto/blake2b.blood ↗</a></div>

```blood sig
pub const std.crypto.BLAKE2B_MAX_KEY_LEN: u64
```

Maximum BLAKE2b key length in bytes (RFC 7693 §2.1, `0..=64`).

<div class="ref-item" id="std-crypto-BLAKE2B_OUT_LEN"><a class="ref-name" href="#std-crypto-BLAKE2B_OUT_LEN">std.crypto.BLAKE2B_OUT_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2b.blood#L24" target="_blank" rel="noopener" title="std.crypto.BLAKE2B_OUT_LEN on GitHub">std/crypto/blake2b.blood ↗</a></div>

```blood sig
pub const std.crypto.BLAKE2B_OUT_LEN: u64
```

Default (BLAKE2b-512) and maximum BLAKE2b digest length in bytes (RFC 7693 §2.1, `1..=64`).

<div class="ref-item" id="std-crypto-BLAKE2S_BLOCK_LEN"><a class="ref-name" href="#std-crypto-BLAKE2S_BLOCK_LEN">std.crypto.BLAKE2S_BLOCK_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2s.blood#L21" target="_blank" rel="noopener" title="std.crypto.BLAKE2S_BLOCK_LEN on GitHub">std/crypto/blake2s.blood ↗</a></div>

```blood sig
pub const std.crypto.BLAKE2S_BLOCK_LEN: u64
```

BLAKE2s input block size in bytes (RFC 7693 §2.1).

<div class="ref-item" id="std-crypto-BLAKE2S_MAX_KEY_LEN"><a class="ref-name" href="#std-crypto-BLAKE2S_MAX_KEY_LEN">std.crypto.BLAKE2S_MAX_KEY_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2s.blood#L27" target="_blank" rel="noopener" title="std.crypto.BLAKE2S_MAX_KEY_LEN on GitHub">std/crypto/blake2s.blood ↗</a></div>

```blood sig
pub const std.crypto.BLAKE2S_MAX_KEY_LEN: u64
```

Maximum BLAKE2s key length in bytes (RFC 7693 §2.1, `0..=32`).

<div class="ref-item" id="std-crypto-BLAKE2S_OUT_LEN"><a class="ref-name" href="#std-crypto-BLAKE2S_OUT_LEN">std.crypto.BLAKE2S_OUT_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2s.blood#L24" target="_blank" rel="noopener" title="std.crypto.BLAKE2S_OUT_LEN on GitHub">std/crypto/blake2s.blood ↗</a></div>

```blood sig
pub const std.crypto.BLAKE2S_OUT_LEN: u64
```

Default (BLAKE2s-256) and maximum BLAKE2s digest length in bytes (RFC 7693 §2.1, `1..=32`).

<div class="ref-item" id="std-crypto-CHACHA20_BLOCK_LEN"><a class="ref-name" href="#std-crypto-CHACHA20_BLOCK_LEN">std.crypto.CHACHA20_BLOCK_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/chacha20_poly1305.blood#L37" target="_blank" rel="noopener" title="std.crypto.CHACHA20_BLOCK_LEN on GitHub">std/crypto/chacha20_poly1305.blood ↗</a></div>

```blood sig
pub const std.crypto.CHACHA20_BLOCK_LEN: u64
```

ChaCha20 block size in bytes (RFC 8439 §2.3).

<div class="ref-item" id="std-crypto-CHACHA20_KEY_LEN"><a class="ref-name" href="#std-crypto-CHACHA20_KEY_LEN">std.crypto.CHACHA20_KEY_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/chacha20_poly1305.blood#L35" target="_blank" rel="noopener" title="std.crypto.CHACHA20_KEY_LEN on GitHub">std/crypto/chacha20_poly1305.blood ↗</a></div>

```blood sig
pub const std.crypto.CHACHA20_KEY_LEN: u64
```

ChaCha20 and AEAD_CHACHA20_POLY1305 key length in bytes (RFC 8439 §2.3, §2.8).

<div class="ref-item" id="std-crypto-CHACHA20_POLY1305_MAX_LEN"><a class="ref-name" href="#std-crypto-CHACHA20_POLY1305_MAX_LEN">std.crypto.CHACHA20_POLY1305_MAX_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/chacha20_poly1305.blood#L42" target="_blank" rel="noopener" title="std.crypto.CHACHA20_POLY1305_MAX_LEN on GitHub">std/crypto/chacha20_poly1305.blood ↗</a></div>

```blood sig
pub const std.crypto.CHACHA20_POLY1305_MAX_LEN: u64
```

Maximum RFC 8439 §2.8 AEAD plaintext/ciphertext length: `(2^32 - 1) * 64` bytes (block 0
derives the one-time Poly1305 key; counters `1..=2^32 - 1` encrypt).

<div class="ref-item" id="std-crypto-HKDF_MAX_BLOCKS"><a class="ref-name" href="#std-crypto-HKDF_MAX_BLOCKS">std.crypto.HKDF_MAX_BLOCKS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hkdf.blood#L17" target="_blank" rel="noopener" title="std.crypto.HKDF_MAX_BLOCKS on GitHub">std/crypto/hkdf.blood ↗</a></div>

```blood sig
pub const std.crypto.HKDF_MAX_BLOCKS: u64
```

Maximum number of HKDF-Expand output blocks allowed by RFC 5869 §2.3 (`1..=255`).

<div class="ref-item" id="std-crypto-HKDF_SHA256_MAX_LEN"><a class="ref-name" href="#std-crypto-HKDF_SHA256_MAX_LEN">std.crypto.HKDF_SHA256_MAX_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hkdf.blood#L19" target="_blank" rel="noopener" title="std.crypto.HKDF_SHA256_MAX_LEN on GitHub">std/crypto/hkdf.blood ↗</a></div>

```blood sig
pub const std.crypto.HKDF_SHA256_MAX_LEN: u64
```

Maximum HKDF-SHA-256 output length in bytes (`255 * 32 = 8160`).

<div class="ref-item" id="std-crypto-HKDF_SHA384_MAX_LEN"><a class="ref-name" href="#std-crypto-HKDF_SHA384_MAX_LEN">std.crypto.HKDF_SHA384_MAX_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hkdf.blood#L21" target="_blank" rel="noopener" title="std.crypto.HKDF_SHA384_MAX_LEN on GitHub">std/crypto/hkdf.blood ↗</a></div>

```blood sig
pub const std.crypto.HKDF_SHA384_MAX_LEN: u64
```

Maximum HKDF-SHA-384 output length in bytes (`255 * 48 = 12240`).

<div class="ref-item" id="std-crypto-HKDF_SHA512_MAX_LEN"><a class="ref-name" href="#std-crypto-HKDF_SHA512_MAX_LEN">std.crypto.HKDF_SHA512_MAX_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hkdf.blood#L23" target="_blank" rel="noopener" title="std.crypto.HKDF_SHA512_MAX_LEN on GitHub">std/crypto/hkdf.blood ↗</a></div>

```blood sig
pub const std.crypto.HKDF_SHA512_MAX_LEN: u64
```

Maximum HKDF-SHA-512 output length in bytes (`255 * 64 = 16320`).

<div class="ref-item" id="std-crypto-HMAC_SHA1_LEN"><a class="ref-name" href="#std-crypto-HMAC_SHA1_LEN">std.crypto.HMAC_SHA1_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L17" target="_blank" rel="noopener" title="std.crypto.HMAC_SHA1_LEN on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub const std.crypto.HMAC_SHA1_LEN: u64
```

HMAC-SHA-1 tag length in bytes (RFC 2104 / FIPS 180-4).

<div class="ref-item" id="std-crypto-HMAC_SHA256_LEN"><a class="ref-name" href="#std-crypto-HMAC_SHA256_LEN">std.crypto.HMAC_SHA256_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L19" target="_blank" rel="noopener" title="std.crypto.HMAC_SHA256_LEN on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub const std.crypto.HMAC_SHA256_LEN: u64
```

HMAC-SHA-256 tag length in bytes (RFC 2104 / FIPS 180-4).

<div class="ref-item" id="std-crypto-HMAC_SHA384_LEN"><a class="ref-name" href="#std-crypto-HMAC_SHA384_LEN">std.crypto.HMAC_SHA384_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L21" target="_blank" rel="noopener" title="std.crypto.HMAC_SHA384_LEN on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub const std.crypto.HMAC_SHA384_LEN: u64
```

HMAC-SHA-384 tag length in bytes (RFC 2104 / FIPS 180-4).

<div class="ref-item" id="std-crypto-HMAC_SHA512_LEN"><a class="ref-name" href="#std-crypto-HMAC_SHA512_LEN">std.crypto.HMAC_SHA512_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood#L23" target="_blank" rel="noopener" title="std.crypto.HMAC_SHA512_LEN on GitHub">std/crypto/hmac.blood ↗</a></div>

```blood sig
pub const std.crypto.HMAC_SHA512_LEN: u64
```

HMAC-SHA-512 tag length in bytes (RFC 2104 / FIPS 180-4).

<div class="ref-item" id="std-crypto-KECCAK256_LEN"><a class="ref-name" href="#std-crypto-KECCAK256_LEN">std.crypto.KECCAK256_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L54" target="_blank" rel="noopener" title="std.crypto.KECCAK256_LEN on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub const std.crypto.KECCAK256_LEN: u64
```

Legacy Keccak-256 digest length in bytes (pre-FIPS 202 `Keccak[512]`).

<div class="ref-item" id="std-crypto-KECCAK256_RATE"><a class="ref-name" href="#std-crypto-KECCAK256_RATE">std.crypto.KECCAK256_RATE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L57" target="_blank" rel="noopener" title="std.crypto.KECCAK256_RATE on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub const std.crypto.KECCAK256_RATE: u64
```

Legacy Keccak-256 sponge rate in bytes (`1088` bits, pre-FIPS 202 `Keccak[512]`).

<div class="ref-item" id="std-crypto-MD5_LEN"><a class="ref-name" href="#std-crypto-MD5_LEN">std.crypto.MD5_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/md5.blood#L16" target="_blank" rel="noopener" title="std.crypto.MD5_LEN on GitHub">std/crypto/md5.blood ↗</a></div>

```blood sig
pub const std.crypto.MD5_LEN: u64
```

MD5 digest length in bytes (RFC 1321).

<div class="ref-item" id="std-crypto-PBKDF2_SHA1_MAX_LEN"><a class="ref-name" href="#std-crypto-PBKDF2_SHA1_MAX_LEN">std.crypto.PBKDF2_SHA1_MAX_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/pbkdf2.blood#L36" target="_blank" rel="noopener" title="std.crypto.PBKDF2_SHA1_MAX_LEN on GitHub">std/crypto/pbkdf2.blood ↗</a></div>

```blood sig
pub const std.crypto.PBKDF2_SHA1_MAX_LEN: u64
```

Maximum PBKDF2-HMAC-SHA-1 derived key length in bytes (`(2^32 - 1) * 20`, RFC 8018 §5.2).

<div class="ref-item" id="std-crypto-PBKDF2_SHA256_MAX_LEN"><a class="ref-name" href="#std-crypto-PBKDF2_SHA256_MAX_LEN">std.crypto.PBKDF2_SHA256_MAX_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/pbkdf2.blood#L39" target="_blank" rel="noopener" title="std.crypto.PBKDF2_SHA256_MAX_LEN on GitHub">std/crypto/pbkdf2.blood ↗</a></div>

```blood sig
pub const std.crypto.PBKDF2_SHA256_MAX_LEN: u64
```

Maximum PBKDF2-HMAC-SHA-256 derived key length in bytes (`(2^32 - 1) * 32`, RFC 8018 §5.2).

<div class="ref-item" id="std-crypto-PBKDF2_SHA512_MAX_LEN"><a class="ref-name" href="#std-crypto-PBKDF2_SHA512_MAX_LEN">std.crypto.PBKDF2_SHA512_MAX_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/pbkdf2.blood#L42" target="_blank" rel="noopener" title="std.crypto.PBKDF2_SHA512_MAX_LEN on GitHub">std/crypto/pbkdf2.blood ↗</a></div>

```blood sig
pub const std.crypto.PBKDF2_SHA512_MAX_LEN: u64
```

Maximum PBKDF2-HMAC-SHA-512 derived key length in bytes (`(2^32 - 1) * 64`, RFC 8018 §5.2).

<div class="ref-item" id="std-crypto-POLY1305_KEY_LEN"><a class="ref-name" href="#std-crypto-POLY1305_KEY_LEN">std.crypto.POLY1305_KEY_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/chacha20_poly1305.blood#L39" target="_blank" rel="noopener" title="std.crypto.POLY1305_KEY_LEN on GitHub">std/crypto/chacha20_poly1305.blood ↗</a></div>

```blood sig
pub const std.crypto.POLY1305_KEY_LEN: u64
```

Poly1305 one-time key length in bytes (RFC 8439 §2.5).

<div class="ref-item" id="std-crypto-SCRYPT_DEFAULT_MAX_MEM"><a class="ref-name" href="#std-crypto-SCRYPT_DEFAULT_MAX_MEM">std.crypto.SCRYPT_DEFAULT_MAX_MEM</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/scrypt.blood#L59" target="_blank" rel="noopener" title="std.crypto.SCRYPT_DEFAULT_MAX_MEM on GitHub">std/crypto/scrypt.blood ↗</a></div>

```blood sig
pub const std.crypto.SCRYPT_DEFAULT_MAX_MEM: u64
```

Default working-memory cap enforced by `ScryptParams.new`: 128 MiB (`134_217_728` bytes;
fits up to `log_n = 16, r = 8, p = 2` including `B` and `XY`).

<div class="ref-item" id="std-crypto-SCRYPT_MAX_LOG_N"><a class="ref-name" href="#std-crypto-SCRYPT_MAX_LOG_N">std.crypto.SCRYPT_MAX_LOG_N</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/scrypt.blood#L46" target="_blank" rel="noopener" title="std.crypto.SCRYPT_MAX_LOG_N on GitHub">std/crypto/scrypt.blood ↗</a></div>

```blood sig
pub const std.crypto.SCRYPT_MAX_LOG_N: u8
```

Maximum base-2 logarithm of the scrypt CPU/memory cost `N = 2^log_n` (`N <= 2^22`, covering
RFC 7914 §12's `2^20` test vector).

<div class="ref-item" id="std-crypto-SCRYPT_MAX_OUT_LEN"><a class="ref-name" href="#std-crypto-SCRYPT_MAX_OUT_LEN">std.crypto.SCRYPT_MAX_OUT_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/scrypt.blood#L62" target="_blank" rel="noopener" title="std.crypto.SCRYPT_MAX_OUT_LEN on GitHub">std/crypto/scrypt.blood ↗</a></div>

```blood sig
pub const std.crypto.SCRYPT_MAX_OUT_LEN: u64
```

Maximum scrypt derived key length in bytes (equals `PBKDF2_SHA256_MAX_LEN`, RFC 7914 §6).

<div class="ref-item" id="std-crypto-SCRYPT_MAX_RP"><a class="ref-name" href="#std-crypto-SCRYPT_MAX_RP">std.crypto.SCRYPT_MAX_RP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/scrypt.blood#L55" target="_blank" rel="noopener" title="std.crypto.SCRYPT_MAX_RP on GitHub">std/crypto/scrypt.blood ↗</a></div>

```blood sig
pub const std.crypto.SCRYPT_MAX_RP: u64
```

Maximum product `r * p` (`r * p < 2^30`, RFC 7914 §6).

<div class="ref-item" id="std-crypto-SCRYPT_MIN_LOG_N"><a class="ref-name" href="#std-crypto-SCRYPT_MIN_LOG_N">std.crypto.SCRYPT_MIN_LOG_N</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/scrypt.blood#L42" target="_blank" rel="noopener" title="std.crypto.SCRYPT_MIN_LOG_N on GitHub">std/crypto/scrypt.blood ↗</a></div>

```blood sig
pub const std.crypto.SCRYPT_MIN_LOG_N: u8
```

Minimum base-2 logarithm of the scrypt CPU/memory cost `N = 2^log_n` (`N >= 2`, RFC 7914 §6).

<div class="ref-item" id="std-crypto-SCRYPT_MIN_P"><a class="ref-name" href="#std-crypto-SCRYPT_MIN_P">std.crypto.SCRYPT_MIN_P</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/scrypt.blood#L52" target="_blank" rel="noopener" title="std.crypto.SCRYPT_MIN_P on GitHub">std/crypto/scrypt.blood ↗</a></div>

```blood sig
pub const std.crypto.SCRYPT_MIN_P: u32
```

Minimum scrypt parallelization parameter `p` (RFC 7914 §6).

<div class="ref-item" id="std-crypto-SCRYPT_MIN_R"><a class="ref-name" href="#std-crypto-SCRYPT_MIN_R">std.crypto.SCRYPT_MIN_R</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/scrypt.blood#L49" target="_blank" rel="noopener" title="std.crypto.SCRYPT_MIN_R on GitHub">std/crypto/scrypt.blood ↗</a></div>

```blood sig
pub const std.crypto.SCRYPT_MIN_R: u32
```

Minimum scrypt block-size parameter `r` (RFC 7914 §6).

<div class="ref-item" id="std-crypto-SHA3_224_LEN"><a class="ref-name" href="#std-crypto-SHA3_224_LEN">std.crypto.SHA3_224_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L24" target="_blank" rel="noopener" title="std.crypto.SHA3_224_LEN on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub const std.crypto.SHA3_224_LEN: u64
```

SHA3-224 digest length in bytes (FIPS 202 §6.1).

<div class="ref-item" id="std-crypto-SHA3_224_RATE"><a class="ref-name" href="#std-crypto-SHA3_224_RATE">std.crypto.SHA3_224_RATE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L27" target="_blank" rel="noopener" title="std.crypto.SHA3_224_RATE on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub const std.crypto.SHA3_224_RATE: u64
```

SHA3-224 sponge rate in bytes (`1152` bits, FIPS 202 §6.1).

<div class="ref-item" id="std-crypto-SHA3_256_LEN"><a class="ref-name" href="#std-crypto-SHA3_256_LEN">std.crypto.SHA3_256_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L30" target="_blank" rel="noopener" title="std.crypto.SHA3_256_LEN on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub const std.crypto.SHA3_256_LEN: u64
```

SHA3-256 digest length in bytes (FIPS 202 §6.1).

<div class="ref-item" id="std-crypto-SHA3_256_RATE"><a class="ref-name" href="#std-crypto-SHA3_256_RATE">std.crypto.SHA3_256_RATE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L33" target="_blank" rel="noopener" title="std.crypto.SHA3_256_RATE on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub const std.crypto.SHA3_256_RATE: u64
```

SHA3-256 sponge rate in bytes (`1088` bits, FIPS 202 §6.1).

<div class="ref-item" id="std-crypto-SHA3_384_LEN"><a class="ref-name" href="#std-crypto-SHA3_384_LEN">std.crypto.SHA3_384_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L36" target="_blank" rel="noopener" title="std.crypto.SHA3_384_LEN on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub const std.crypto.SHA3_384_LEN: u64
```

SHA3-384 digest length in bytes (FIPS 202 §6.1).

<div class="ref-item" id="std-crypto-SHA3_384_RATE"><a class="ref-name" href="#std-crypto-SHA3_384_RATE">std.crypto.SHA3_384_RATE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L39" target="_blank" rel="noopener" title="std.crypto.SHA3_384_RATE on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub const std.crypto.SHA3_384_RATE: u64
```

SHA3-384 sponge rate in bytes (`832` bits, FIPS 202 §6.1).

<div class="ref-item" id="std-crypto-SHA3_512_LEN"><a class="ref-name" href="#std-crypto-SHA3_512_LEN">std.crypto.SHA3_512_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L42" target="_blank" rel="noopener" title="std.crypto.SHA3_512_LEN on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub const std.crypto.SHA3_512_LEN: u64
```

SHA3-512 digest length in bytes (FIPS 202 §6.1).

<div class="ref-item" id="std-crypto-SHA3_512_RATE"><a class="ref-name" href="#std-crypto-SHA3_512_RATE">std.crypto.SHA3_512_RATE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L45" target="_blank" rel="noopener" title="std.crypto.SHA3_512_RATE on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub const std.crypto.SHA3_512_RATE: u64
```

SHA3-512 sponge rate in bytes (`576` bits, FIPS 202 §6.1).

<div class="ref-item" id="std-crypto-SHAKE128_RATE"><a class="ref-name" href="#std-crypto-SHAKE128_RATE">std.crypto.SHAKE128_RATE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L48" target="_blank" rel="noopener" title="std.crypto.SHAKE128_RATE on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub const std.crypto.SHAKE128_RATE: u64
```

SHAKE128 sponge rate in bytes (`1344` bits, FIPS 202 §6.2).

<div class="ref-item" id="std-crypto-SHAKE256_RATE"><a class="ref-name" href="#std-crypto-SHAKE256_RATE">std.crypto.SHAKE256_RATE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood#L51" target="_blank" rel="noopener" title="std.crypto.SHAKE256_RATE on GitHub">std/crypto/sha3.blood ↗</a></div>

```blood sig
pub const std.crypto.SHAKE256_RATE: u64
```

SHAKE256 sponge rate in bytes (`1088` bits, FIPS 202 §6.2).

<div class="ref-item" id="std-crypto-X25519_KEY_LEN"><a class="ref-name" href="#std-crypto-X25519_KEY_LEN">std.crypto.X25519_KEY_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/x25519.blood#L19" target="_blank" rel="noopener" title="std.crypto.X25519_KEY_LEN on GitHub">std/crypto/x25519.blood ↗</a></div>

```blood sig
pub const std.crypto.X25519_KEY_LEN: u64
```

X25519 scalar, public key, and shared-secret length in bytes (RFC 7748 §5).


## Trait implementations

<p class="ref-impls"><code id="std-crypto-Eq_for_A2WriteMode">std.Eq for std.crypto.A2WriteMode</code> <code id="std-crypto-Eq_for_AeadError">std.Eq for std.crypto.AeadError</code> <code id="std-crypto-Eq_for_AeadOpenError">std.Eq for std.crypto.AeadOpenError</code> <code id="std-crypto-Eq_for_AeadSealError">std.Eq for std.crypto.AeadSealError</code> <code id="std-crypto-Eq_for_Argon2Error">std.Eq for std.crypto.Argon2Error</code> <code id="std-crypto-Eq_for_Argon2Params">std.Eq for std.crypto.Argon2Params</code> <code id="std-crypto-Eq_for_Argon2Variant">std.Eq for std.crypto.Argon2Variant</code> <code id="std-crypto-Eq_for_Blake2bError">std.Eq for std.crypto.Blake2bError</code> <code id="std-crypto-Eq_for_Blake2sError">std.Eq for std.crypto.Blake2sError</code> <code id="std-crypto-Eq_for_HkdfError">std.Eq for std.crypto.HkdfError</code> <code id="std-crypto-Eq_for_Pbkdf2Error">std.Eq for std.crypto.Pbkdf2Error</code> <code id="std-crypto-Eq_for_ScryptError">std.Eq for std.crypto.ScryptError</code> <code id="std-crypto-Eq_for_ScryptParams">std.Eq for std.crypto.ScryptParams</code> <code id="std-crypto-Eq_for_SignatureCheck">Eq for std.crypto.SignatureCheck</code> <code id="std-crypto-Eq_for_X25519Error">std.Eq for std.crypto.X25519Error</code> <code id="std-crypto-SecretBytes_for_array_12_u8">SecretBytes for [u8; 12]</code> <code id="std-crypto-SecretBytes_for_array_16_u8">SecretBytes for [u8; 16]</code> <code id="std-crypto-SecretBytes_for_array_32_u8">SecretBytes for [u8; 32]</code> <code id="std-crypto-SecretBytes_for_array_48_u8">SecretBytes for [u8; 48]</code> <code id="std-crypto-SecretBytes_for_array_64_u8">SecretBytes for [u8; 64]</code> <code id="std-crypto-SecretBytes_for_bytes_Bytes">SecretBytes for std.bytes.Bytes</code> <code id="std-crypto-SecretBytes_for_Vec_u8">SecretBytes for std.Vec&lt;u8></code> <code id="std-crypto-Show_for_AeadError">std.Show for std.crypto.AeadError</code> <code id="std-crypto-Show_for_AeadOpenError">std.Show for std.crypto.AeadOpenError</code> <code id="std-crypto-Show_for_AeadSealError">std.Show for std.crypto.AeadSealError</code> <code id="std-crypto-Show_for_AesGcmKey">std.Show for std.crypto.AesGcmKey</code> <code id="std-crypto-Show_for_Argon2Error">std.Show for std.crypto.Argon2Error</code> <code id="std-crypto-Show_for_Argon2Params">std.Show for std.crypto.Argon2Params</code> <code id="std-crypto-Show_for_Argon2Variant">std.Show for std.crypto.Argon2Variant</code> <code id="std-crypto-Show_for_Blake2bError">std.Show for std.crypto.Blake2bError</code> <code id="std-crypto-Show_for_Blake2sError">std.Show for std.crypto.Blake2sError</code> <code id="std-crypto-Show_for_HkdfError">std.Show for std.crypto.HkdfError</code> <code id="std-crypto-Show_for_Pbkdf2Error">std.Show for std.crypto.Pbkdf2Error</code> <code id="std-crypto-Show_for_ScryptError">std.Show for std.crypto.ScryptError</code> <code id="std-crypto-Show_for_ScryptParams">std.Show for std.crypto.ScryptParams</code> <code id="std-crypto-Show_for_Secret">impl&lt;T: ?Discard> std.Show for std.crypto.Secret&lt;T></code> <code id="std-crypto-Show_for_SipKey">std.Show for std.crypto.SipKey</code> <code id="std-crypto-Show_for_X25519Error">std.Show for std.crypto.X25519Error</code> <code id="std-crypto-Wipe_for_AesGcmKey">Wipe for std.crypto.AesGcmKey</code> <code id="std-crypto-Wipe_for_array_12_u8">Wipe for [u8; 12]</code> <code id="std-crypto-Wipe_for_array_16_u8">Wipe for [u8; 16]</code> <code id="std-crypto-Wipe_for_array_32_u8">Wipe for [u8; 32]</code> <code id="std-crypto-Wipe_for_array_48_u8">Wipe for [u8; 48]</code> <code id="std-crypto-Wipe_for_array_64_u8">Wipe for [u8; 64]</code> <code id="std-crypto-Wipe_for_Blake2b">Wipe for std.crypto.Blake2b</code> <code id="std-crypto-Wipe_for_Blake2s">Wipe for std.crypto.Blake2s</code> <code id="std-crypto-Wipe_for_bytes_Bytes">Wipe for std.bytes.Bytes</code> <code id="std-crypto-Wipe_for_HmacSha256">Wipe for std.crypto.HmacSha256</code> <code id="std-crypto-Wipe_for_HmacSha384">Wipe for std.crypto.HmacSha384</code> <code id="std-crypto-Wipe_for_HmacSha512">Wipe for std.crypto.HmacSha512</code> <code id="std-crypto-Wipe_for_Keccak256">Wipe for std.crypto.Keccak256</code> <code id="std-crypto-Wipe_for_Sha3_224">Wipe for std.crypto.Sha3_224</code> <code id="std-crypto-Wipe_for_Sha3_256">Wipe for std.crypto.Sha3_256</code> <code id="std-crypto-Wipe_for_Sha3_384">Wipe for std.crypto.Sha3_384</code> <code id="std-crypto-Wipe_for_Sha3_512">Wipe for std.crypto.Sha3_512</code> <code id="std-crypto-Wipe_for_Shake128">Wipe for std.crypto.Shake128</code> <code id="std-crypto-Wipe_for_Shake256">Wipe for std.crypto.Shake256</code> <code id="std-crypto-Wipe_for_SipKey">Wipe for std.crypto.SipKey</code> <code id="std-crypto-Wipe_for_Vec_u8">Wipe for std.Vec&lt;u8></code> <code id="std-Json_for_Redacted">impl&lt;T: std.Json> std.Json for std.Redacted&lt;T></code> <code id="std-Show_for_Redacted">impl&lt;T: ?Discard> std.Show for std.Redacted&lt;T></code></p>


## Files

| File | Items |
|---|---|
| [std/crypto/aead.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/aead.blood) | 5 |
| [std/crypto/aes_gcm.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/aes_gcm.blood) | 21 |
| [std/crypto/aes.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/aes.blood) | 3 |
| [std/crypto/argon2.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/argon2.blood) | 23 |
| [std/crypto/blake2b.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2b.blood) | 22 |
| [std/crypto/blake2s.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/blake2s.blood) | 22 |
| [std/crypto/chacha20_poly1305.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/chacha20_poly1305.blood) | 13 |
| [std/crypto/ct.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/ct.blood) | 13 |
| [std/crypto/ed25519.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/ed25519.blood) | 11 |
| [std/crypto/hkdf.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hkdf.blood) | 17 |
| [std/crypto/hmac.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/hmac.blood) | 43 |
| [std/crypto/md5.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/md5.blood) | 3 |
| [std/crypto/pbkdf2.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/pbkdf2.blood) | 10 |
| [std/crypto/redacted.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/redacted.blood) | 6 |
| [std/crypto/scrypt.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/scrypt.blood) | 18 |
| [std/crypto/secret.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/secret.blood) | 26 |
| [std/crypto/sha1.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha1.blood) | 11 |
| [std/crypto/sha256.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha256.blood) | 11 |
| [std/crypto/sha3.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha3.blood) | 91 |
| [std/crypto/sha512.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/sha512.blood) | 22 |
| [std/crypto/siphash.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/siphash.blood) | 8 |
| [std/crypto/x25519.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/crypto/x25519.blood) | 6 |

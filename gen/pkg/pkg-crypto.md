---
title: crypto
description: Early. Swappable `Crypto` service. 100 public items.
---

```sh
blood pkg add crypto
```

This page has the README from [pkg/crypto](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/crypto) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

| Package | What it does |
|---|---|
| `crypto` | Early. Swappable `Crypto` service. |
| `crypto.awslc` | Early. AWS-LC and Argon2 `crypto.Crypto`. |

> [!WARNING]
> **EARLY PRE-ALPHA and UNAUDITED. Do not use in production.** APIs will change.

Capability-free, swappable cryptography interface (`caps: []`, no FFI) built around the shareable
`crypto.Crypto` service, flat `crypto.Error`, fail-closed `crypto.Disabled`, and the opt-in
pure-Blood `crypto.Unaudited` layer.

## Wiring and capabilities

`crypto.Crypto` declares **no `default` layer** and is **not** included in `std.sys.Host`.
Callers must explicitly choose a backend at an entry point or test:

```blood show
provide { crypto.Unaudited } {
    let tag = crypto.hmac.sha256(b"key", b"message")?
}
```

`crypto.Unaudited` delegates to `std.crypto` and is strictly unaudited pure Blood, not for
production; it fails `crypto.Error.Unsupported` for all RSA, P-256, and P-384 operations (no
unaudited pure-Blood RSA or ECDSA math). `crypto.Disabled` fails every fallible operation with
`crypto.Error.Unsupported` and returns `false` from `ed25519_verify`. Native or test backends
implement `crypto.Crypto` directly and may report `crypto.Error.Unsupported` or
`crypto.Error.Backend`.

`pkg/crypto` keeps `caps: []` (`test_caps: [.Scheduler]` is used only by its own concurrency test).
Key-generation helpers (`generate()`) and `Crypto.random_bytes` are intentionally omitted so
depending on `crypto` never pulls in `.Random`; callers obtain entropy from `std.sys.Random`, pass
the bytes to `from_bytes`, and wipe their temporary buffer.

`std.crypto` remains pure Blood for non-secret hashing (such as SHA-256, SHA-512, SHA-3, and
BLAKE2) and low-level primitives that do not need backend swapping.

## Sub-namespaces

| Namespace | Main items | Notes |
| --- | --- | --- |
| `crypto` | `Crypto`, `Disabled`, `Unaudited`, `Error` | Shareable service, fail-closed and opt-in layers, flat error enum |
| `crypto.hmac` | `sha256`, `sha384`, `sha512` | RFC 2104 HMAC returning fixed-size arrays |
| `crypto.pbkdf2` | `sha256`, `sha256_into` | RFC 8018 PBKDF2-HMAC-SHA-256 |
| `crypto.argon2` | `Variant`, `Params`, `hash`, `hash_into` | RFC 9106 Argon2 (v0x13) |
| `crypto.ed25519` | `SecretKey`, `PublicKey`, `Signature` | RFC 8032; `SecretKey` is linear |
| `crypto.aes_gcm` | `Key`, `Nonce` | AES-128/256-GCM (96-bit nonce, 128-bit tag) |
| `crypto.rsa` | `Digest`, `Padding`, `SecretKey`, `PublicKey` | PKCS#1 v1.5 and PSS (2048..=8192-bit, PKCS#8 DER); `SecretKey` is linear |
| `crypto.p256` | `SecretKey`, `PublicKey`, `Signature` | NIST P-256 ECDSA-SHA-256 (64 B IEEE P1363 `r \|\| s`); `SecretKey` is linear |
| `crypto.p384` | `SecretKey`, `PublicKey`, `Signature` | NIST P-384 ECDSA-SHA-384 (96 B IEEE P1363 `r \|\| s`, non-`Copy`); `SecretKey` is linear |

`ed25519.SecretKey`, `aes_gcm.Key`, `rsa.SecretKey`, `p256.SecretKey`, and `p384.SecretKey` are
`linear`, store key material in a heap-boxed `std.crypto.Secret<...>`, format as `"<REDACTED>"`
via `std.Show`, and must be consumed with `.wipe()`. `crypto.Error` carries no secret bytes or
messages.

## Argon2 parameter types

`crypto.argon2.Params` and `crypto.argon2.Variant` are decoupled from `std.crypto.Argon2*` so
`crypto.Crypto` and native backends do not depend on `std.crypto`'s Argon2 types, and to avoid
`Argon2*` name stutter inside `crypto.argon2`. `Params {}` uses the RFC 9106 section 4
second-recommended defaults (`Argon2id`, 65,536 KiB, 3 iterations, 4 lanes). Callers accepting
untrusted `mem_kib`, `iterations`, or `out_len` must enforce their own upper bounds, and 32-bit
targets such as `wasm32` must stay within linear-memory limits.

## crypto.awslc

> [!WARNING]
> **EARLY PRE-ALPHA and UNAUDITED bindings.** APIs will change. Upstream AWS-LC and reference
> Argon2 are maintained separately; these Blood bindings, `crypto_shim.c`, and
> `crypto_asym_shim.c` are unaudited. This
> package makes **no FIPS validation claim**.

AWS-LC + reference Argon2 backend for [`crypto.Crypto`](pkg-crypto) (`pkg/crypto`), exposing
`crypto.awslc.Sys` and `crypto.awslc.Live` over pinned, symbol-prefixed static archives from
[`anomalyco/awslc`](https://github.com/anomalyco/awslc) (`v5.19.0-1`: AWS-LC `v5.19.0` prefixed
with `anomaly_awslc_`, `phc-winner-argon2` `20190702` prefixed with `anomaly_argon2_`).

### Platforms and native dependency

- **Pinned prebuilt archives (`Ffi.archives`):** `linux-x64`, `linux-arm64`, `macos-arm64`,
  `macos-x64`, `windows-x64`, `ios-arm64`, `ios-sim-arm64`, and `android-arm64`. Blood downloads
  only the archive for the target being built into `<pkg_cache>/native/<sha256>/` and verifies its
  SHA-256 before unpacking. No system OpenSSL, CMake, NASM, Perl, or Go is required, and the
  resulting binary does not dynamically link `libssl` or `libcrypto`.
- **Shared archive with `tls.awslc`:** `crypto.awslc` and `tls.awslc` pin the exact same
  `awslc-5.19.0-1` archive SHA-256s, so they share one cache entry and link cleanly in the same
  binary.
- **Capabilities and trust boundary:** `crypto.awslc` declares `caps: [.Random]` for AWS-LC's own
  OS-seeded DRBG (used for ECDSA nonces, RSA-PSS salt, and RSA blinding; `Live` does not add
  `std.sys.Random` to `needs` and does not obey a mocked `std.sys.Random`). It implements all 19
  `crypto.Crypto` operations (`test_caps: [.Scheduler]` is used only by its own concurrency test),
  uses zero `std.Unsafe`, and restricts `ffi.symbols` to the 14 `blood_crypto_*` functions. All raw
  operations on `Sys` are `priv fn`. Linking this package executes trusted native C code from
  `crypto_shim.c`, `crypto_asym_shim.c`, `libanomaly_awslc_crypto`, and `libanomaly_argon2` with
  host process privileges; Blood does not sandbox foreign code.

### Wiring

There is no `default` layer and no silent fallback to `crypto.Unaudited`. Opt in with
`allow_ffi: true` on the dependency edge (or a root `Grant` for transitive use):

```blood show
Package {
    name: "my_app"
    caps: [.Random]
    deps: [
        Dep { name: "crypto" },
        Dep { name: "crypto.awslc", allow_ffi: true, caps: [.Random] },
    ]
}
```

Wire both `crypto.awslc.Sys` and `crypto.awslc.Live` at an authorized root (`main` or `test`):

```blood show
provide { crypto.awslc.Sys, crypto.awslc.Live } {
    let tag = crypto.hmac.sha256(b"key", b"message")?
}
```

### Operations and limits

| Operation | Native API | Notes |
| --- | --- | --- |
| `hmac_sha{256,384,512}` | `HMAC` | Empty key and data supported; `size_t` lengths |
| `pbkdf2_sha256_into` | `PKCS5_PBKDF2_HMAC` | `iterations` in `1..=2_147_483_647` (`INT_MAX`) |
| `argon2_hash_into` | `argon2_ctx` (`libanomaly_argon2`) | Argon2d/i/id, v`0x13`, `lanes = parallelism`, `threads = 1` |
| `ed25519_{public_key,sign,verify}` | `ED25519_keypair_from_seed`, `ED25519_sign`, `ED25519_verify` | Stack-only; see strictness note below |
| `aes_gcm_{seal,open}_into` | `EVP_AEAD_CTX_seal`, `EVP_AEAD_CTX_open_gather` | 12 B nonce, 16 B tag, `size_t` lengths |
| `rsa_{public_key,sign,verify}` | `EVP_parse_private_key`, `EVP_DigestSign`, `EVP_DigestVerify` | Strict PKCS#8 DER, `2048..=8192`-bit odd `n`, odd `65537 <= e < 2^33`, PKCS#1 v1.5 and PSS (MGF1 = digest, `salt_len = digest_len`) |
| `p256_{public_key,sign,verify}` | `EC_POINT_mul`, `EC_POINT_oct2point`, `ECDSA_do_{sign,verify}` | SHA-256, 64 B IEEE P1363 `r \|\| s`, on-curve and non-identity check |
| `p384_{public_key,sign,verify}` | `EC_POINT_mul`, `EC_POINT_oct2point`, `ECDSA_do_{sign,verify}` | SHA-384, 96 B IEEE P1363 `r \|\| s`, on-curve and non-identity check |

- **Stateless and thread-safe:** unlike OpenSSL 3, AWS-LC needs no `OSSL_LIB_CTX`, provider
  fetching, or `OPENSSL_CONF` suppression. Every C call clears `ERR_clear_error()` on entry and exit
  and zeroizes temporary secret buffers (such as the 64-byte expanded Ed25519 private key) and
  failed outputs with `OPENSSL_cleanse`.
- **Argon2:** runs all `parallelism` lanes sequentially on the calling thread (`threads = 1`) so
  output matches RFC 9106 identically without spawning hidden OS threads.
- **PBKDF2 iterations:** AWS-LC's `PKCS5_PBKDF2_HMAC` rejects `iterations > INT_MAX`
  (`2_147_483_647`); `live.blood` fails `crypto.Error.InvalidParams` before calling `Sys`.
- **AES-GCM error hygiene:** `live.blood` enforces 16/32-byte keys, `sealed.len() >= 16`, NIST
  SP 800-38D plaintext/ciphertext/AAD limits, and output-length overflow before touching `out`.
  Failures (`crypto.Error.AuthFailed` or `crypto.Error.Backend`) leave `out`'s length, contents, and
  capacity unchanged with zero unauthenticated plaintext exposed.

### Ed25519 strictness vs `crypto.Unaudited`

`ed25519_verify` first validates the public key `A` with `std.crypto.ed25519_public_key_valid`
(an unaudited pure-Blood check rejecting identity, small-order, mixed-order, and non-canonical
encodings identically to `crypto.Unaudited`), then delegates to AWS-LC's `ED25519_verify`
(cofactorless `S * B - k * A == R`
check, returning `true` strictly when AWS-LC returns `1`), which also rejects `S >= L`,
non-canonical `R`, and cofactored-only signatures.

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="crypto-aes_gcm-Key"><a class="ref-name" href="#crypto-aes_gcm-Key">crypto.aes_gcm.Key</a><a class="ref-of" href="#of-crypto-aes_gcm-Key">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/aes_gcm/lib.blood#L12" target="_blank" rel="noopener" title="crypto.aes_gcm.Key on GitHub">pkg/crypto/aes_gcm/lib.blood ↗</a></div>

```blood sig
pub linear struct crypto.aes_gcm.Key
```

Linear AES-128-GCM (16-byte) or AES-256-GCM (32-byte) key.

Stores key material in a heap-boxed `std.crypto.Secret<[u8; 32]>`. Implicit copies and silent
drops are refused; consume every `Key` with `Key.wipe`. Formats as `"<REDACTED>"` via
`std.Show`. Never reuse a `Nonce` with the same `Key`.

<div class="ref-members" id="of-crypto-aes_gcm-Key">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="crypto-aes_gcm-Key-from_bytes" data-of="crypto.aes_gcm.Key"><a class="ref-name" href="#crypto-aes_gcm-Key-from_bytes">crypto.aes_gcm.Key.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/aes_gcm/lib.blood#L24" target="_blank" rel="noopener" title="crypto.aes_gcm.Key.from_bytes on GitHub">pkg/crypto/aes_gcm/lib.blood ↗</a></div>

```blood sig
pub fn crypto.aes_gcm.Key.from_bytes(bytes: [u8]) -> Key fails { crypto.Error }
```

Copies a 16-byte (AES-128) or 32-byte (AES-256) key slice directly into a heap-boxed linear
`Key` without an extra stack-array copy. Fails `crypto.Error.InvalidKeyLength` for any other
length. The caller remains responsible for wiping its own source buffer.

<div class="ref-item" id="crypto-aes_gcm-Key-open" data-of="crypto.aes_gcm.Key"><a class="ref-name" href="#crypto-aes_gcm-Key-open">crypto.aes_gcm.Key.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/aes_gcm/lib.blood#L83" target="_blank" rel="noopener" title="crypto.aes_gcm.Key.open on GitHub">pkg/crypto/aes_gcm/lib.blood ↗</a></div>

```blood sig
pub fn crypto.aes_gcm.Key.open(k: Key, nonce: Nonce, aad: [u8], sealed: [u8]) -> Vec<u8> needs { crypto.Crypto } fails { crypto.Error }
```

Opens `sealed` (`ciphertext || 16-byte tag`) with `aad` and `nonce` under `k`, returning the
authenticated plaintext in a new `Vec<u8>`. Wipes the output buffer on error.

<div class="ref-item" id="crypto-aes_gcm-Key-open_into" data-of="crypto.aes_gcm.Key"><a class="ref-name" href="#crypto-aes_gcm-Key-open_into">crypto.aes_gcm.Key.open_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/aes_gcm/lib.blood#L70" target="_blank" rel="noopener" title="crypto.aes_gcm.Key.open_into on GitHub">pkg/crypto/aes_gcm/lib.blood ↗</a></div>

```blood sig
pub fn crypto.aes_gcm.Key.open_into(k: Key, nonce: Nonce, aad: [u8], sealed: [u8], mut out: Vec<u8>) needs { crypto.Crypto } fails { crypto.Error }
```

Opens `sealed` (`ciphertext || 16-byte tag`) with `aad` and `nonce` under `k`, appending the
authenticated plaintext to `out`.

Fails `crypto.Error.AuthFailed` on tag mismatch or `sealed.len() < 16`, leaving `out` untouched
with zero unauthenticated plaintext exposed. Never reuse a `Nonce` with the same `Key`.

<div class="ref-item" id="crypto-aes_gcm-Key-seal" data-of="crypto.aes_gcm.Key"><a class="ref-name" href="#crypto-aes_gcm-Key-seal">crypto.aes_gcm.Key.seal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/aes_gcm/lib.blood#L52" target="_blank" rel="noopener" title="crypto.aes_gcm.Key.seal on GitHub">pkg/crypto/aes_gcm/lib.blood ↗</a></div>

```blood sig
pub fn crypto.aes_gcm.Key.seal(k: Key, nonce: Nonce, aad: [u8], plain: [u8]) -> Vec<u8> needs { crypto.Crypto } fails { crypto.Error }
```

Seals `plain` with `aad` and `nonce` under `k`, returning `ciphertext || 16-byte tag` in a new
`Vec<u8>`. Never reuse a `Nonce` with the same `Key`.

<div class="ref-item" id="crypto-aes_gcm-Key-seal_into" data-of="crypto.aes_gcm.Key"><a class="ref-name" href="#crypto-aes_gcm-Key-seal_into">crypto.aes_gcm.Key.seal_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/aes_gcm/lib.blood#L39" target="_blank" rel="noopener" title="crypto.aes_gcm.Key.seal_into on GitHub">pkg/crypto/aes_gcm/lib.blood ↗</a></div>

```blood sig
pub fn crypto.aes_gcm.Key.seal_into(k: Key, nonce: Nonce, aad: [u8], plain: [u8], mut out: Vec<u8>) needs { crypto.Crypto } fails { crypto.Error }
```

Seals `plain` with `aad` and `nonce` under `k`, appending `ciphertext || 16-byte tag` to `out`.

Leaves `out` untouched on error. Never reuse a `Nonce` with the same `Key`.

<div class="ref-item" id="crypto-aes_gcm-Key-wipe" data-of="crypto.aes_gcm.Key"><a class="ref-name" href="#crypto-aes_gcm-Key-wipe">crypto.aes_gcm.Key.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/aes_gcm/lib.blood#L97" target="_blank" rel="noopener" title="crypto.aes_gcm.Key.wipe on GitHub">pkg/crypto/aes_gcm/lib.blood ↗</a></div>

```blood sig
pub fn crypto.aes_gcm.Key.wipe(move k: Key)
```

Overwrites the stored key bytes in place with volatile zero stores and consumes `k`.

</div>

<div class="ref-item" id="crypto-aes_gcm-Nonce"><a class="ref-name" href="#crypto-aes_gcm-Nonce">crypto.aes_gcm.Nonce</a><a class="ref-of" href="#of-crypto-aes_gcm-Nonce">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/aes_gcm/lib.blood#L104" target="_blank" rel="noopener" title="crypto.aes_gcm.Nonce on GitHub">pkg/crypto/aes_gcm/lib.blood ↗</a></div>

```blood sig
pub struct crypto.aes_gcm.Nonce
```

12-byte (96-bit) AES-GCM nonce. Never reuse a `Nonce` with the same `Key`.

<div class="ref-members" id="of-crypto-aes_gcm-Nonce">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="crypto-aes_gcm-Nonce-from_bytes" data-of="crypto.aes_gcm.Nonce"><a class="ref-name" href="#crypto-aes_gcm-Nonce-from_bytes">crypto.aes_gcm.Nonce.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/aes_gcm/lib.blood#L116" target="_blank" rel="noopener" title="crypto.aes_gcm.Nonce.from_bytes on GitHub">pkg/crypto/aes_gcm/lib.blood ↗</a></div>

```blood sig
pub fn crypto.aes_gcm.Nonce.from_bytes(bytes: [u8]) -> Nonce fails { crypto.Error }
```

Copies a 12-byte slice into a `Nonce`, failing `crypto.Error.InvalidNonceLength` when
`bytes.len() != 12`.

<div class="ref-item" id="crypto-aes_gcm-Nonce-new" data-of="crypto.aes_gcm.Nonce"><a class="ref-name" href="#crypto-aes_gcm-Nonce-new">crypto.aes_gcm.Nonce.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/aes_gcm/lib.blood#L110" target="_blank" rel="noopener" title="crypto.aes_gcm.Nonce.new on GitHub">pkg/crypto/aes_gcm/lib.blood ↗</a></div>

```blood sig
pub fn crypto.aes_gcm.Nonce.new(bytes: [u8; 12]) -> Nonce
```

Wraps a 12-byte nonce array.

<div class="ref-item" id="crypto-aes_gcm-Nonce-to_bytes" data-of="crypto.aes_gcm.Nonce"><a class="ref-name" href="#crypto-aes_gcm-Nonce-to_bytes">crypto.aes_gcm.Nonce.to_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/aes_gcm/lib.blood#L125" target="_blank" rel="noopener" title="crypto.aes_gcm.Nonce.to_bytes on GitHub">pkg/crypto/aes_gcm/lib.blood ↗</a></div>

```blood sig
pub fn crypto.aes_gcm.Nonce.to_bytes(nonce: Nonce) -> [u8; 12]
```

Returns the 12 nonce bytes.

</div>

<div class="ref-item" id="crypto-argon2-Params"><a class="ref-name" href="#crypto-argon2-Params">crypto.argon2.Params</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/argon2/lib.blood#L32" target="_blank" rel="noopener" title="crypto.argon2.Params on GitHub">pkg/crypto/argon2/lib.blood ↗</a></div>

```blood sig
pub struct crypto.argon2.Params { mem_kib: u32, iterations: u32, parallelism: u32, variant: Variant }
```

Cost and variant parameters for RFC 9106 Argon2.

Defaults match the RFC 9106 section 4 second-recommended option (`Argon2id`, 64 MiB /
`65_536` KiB, 3 iterations, 4 lanes). Decoupled from `std.crypto.Argon2*` so
`crypto.Crypto` and native backends do not depend on `std.crypto`'s Argon2 types and avoid
`Argon2*` stutter.

Callers accepting untrusted `mem_kib` (or `iterations`) must enforce an application-level upper
cap to avoid memory or CPU exhaustion, and 32-bit targets such as `wasm32` must stay within
linear-memory limits.

- `mem_kib: u32`: Memory size in KiB (`1024`-byte blocks); must be at least `8 * parallelism`.
- `iterations: u32`: Number of passes over memory (`1..=2^32 - 1`).
- `parallelism: u32`: Degree of parallelism / lane count (`1..=16_777_215`).
- `variant: Variant`: Argon2 variant (`Variant.Argon2id` by default).

<div class="ref-item" id="crypto-ed25519-PublicKey"><a class="ref-name" href="#crypto-ed25519-PublicKey">crypto.ed25519.PublicKey</a><a class="ref-of" href="#of-crypto-ed25519-PublicKey">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/ed25519/lib.blood#L70" target="_blank" rel="noopener" title="crypto.ed25519.PublicKey on GitHub">pkg/crypto/ed25519/lib.blood ↗</a></div>

```blood sig
pub struct crypto.ed25519.PublicKey
```

32-byte RFC 8032 Ed25519 public key encoding.

Construction checks length only, not curve validity; `PublicKey.verify` validates the key and
fails closed to `false`.

<div class="ref-members" id="of-crypto-ed25519-PublicKey">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="crypto-ed25519-PublicKey-from_bytes" data-of="crypto.ed25519.PublicKey"><a class="ref-name" href="#crypto-ed25519-PublicKey-from_bytes">crypto.ed25519.PublicKey.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/ed25519/lib.blood#L82" target="_blank" rel="noopener" title="crypto.ed25519.PublicKey.from_bytes on GitHub">pkg/crypto/ed25519/lib.blood ↗</a></div>

```blood sig
pub fn crypto.ed25519.PublicKey.from_bytes(bytes: [u8]) -> PublicKey fails { crypto.Error }
```

Copies a 32-byte slice into a `PublicKey`, failing `crypto.Error.InvalidKeyLength` when
`bytes.len() != 32`. Checks length only, not curve validity.

<div class="ref-item" id="crypto-ed25519-PublicKey-new" data-of="crypto.ed25519.PublicKey"><a class="ref-name" href="#crypto-ed25519-PublicKey-new">crypto.ed25519.PublicKey.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/ed25519/lib.blood#L76" target="_blank" rel="noopener" title="crypto.ed25519.PublicKey.new on GitHub">pkg/crypto/ed25519/lib.blood ↗</a></div>

```blood sig
pub fn crypto.ed25519.PublicKey.new(bytes: [u8; 32]) -> PublicKey
```

Wraps a 32-byte public key array. Checks length only (via the type), not curve validity.

<div class="ref-item" id="crypto-ed25519-PublicKey-to_bytes" data-of="crypto.ed25519.PublicKey"><a class="ref-name" href="#crypto-ed25519-PublicKey-to_bytes">crypto.ed25519.PublicKey.to_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/ed25519/lib.blood#L91" target="_blank" rel="noopener" title="crypto.ed25519.PublicKey.to_bytes on GitHub">pkg/crypto/ed25519/lib.blood ↗</a></div>

```blood sig
pub fn crypto.ed25519.PublicKey.to_bytes(pk: PublicKey) -> [u8; 32]
```

Returns the 32 encoded public key bytes.

<div class="ref-item" id="crypto-ed25519-PublicKey-verify" data-of="crypto.ed25519.PublicKey"><a class="ref-name" href="#crypto-ed25519-PublicKey-verify">crypto.ed25519.PublicKey.verify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/ed25519/lib.blood#L98" target="_blank" rel="noopener" title="crypto.ed25519.PublicKey.verify on GitHub">pkg/crypto/ed25519/lib.blood ↗</a></div>

```blood sig
pub fn crypto.ed25519.PublicKey.verify(pk: PublicKey, message: [u8], signature: Signature) -> bool needs { crypto.Crypto }
```

Verifies `signature` over `message` under `pk`, checking curve validity and failing closed to
`false` on an invalid key, invalid signature, or backend error.

</div>

<div class="ref-item" id="crypto-ed25519-SecretKey"><a class="ref-name" href="#crypto-ed25519-SecretKey">crypto.ed25519.SecretKey</a><a class="ref-of" href="#of-crypto-ed25519-SecretKey">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/ed25519/lib.blood#L12" target="_blank" rel="noopener" title="crypto.ed25519.SecretKey on GitHub">pkg/crypto/ed25519/lib.blood ↗</a></div>

```blood sig
pub linear struct crypto.ed25519.SecretKey
```

Linear 32-byte RFC 8032 Ed25519 secret seed.

Stores the seed in a heap-boxed `std.crypto.Secret<[u8; 32]>`. Implicit copies and silent drops
are refused; consume every `SecretKey` with `SecretKey.wipe`. Formats as `"<REDACTED>"` via
`std.Show`.

<div class="ref-members" id="of-crypto-ed25519-SecretKey">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="crypto-ed25519-SecretKey-from_bytes" data-of="crypto.ed25519.SecretKey"><a class="ref-name" href="#crypto-ed25519-SecretKey-from_bytes">crypto.ed25519.SecretKey.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/ed25519/lib.blood#L36" target="_blank" rel="noopener" title="crypto.ed25519.SecretKey.from_bytes on GitHub">pkg/crypto/ed25519/lib.blood ↗</a></div>

```blood sig
pub fn crypto.ed25519.SecretKey.from_bytes(bytes: [u8]) -> SecretKey fails { crypto.Error }
```

Copies a 32-byte Ed25519 seed slice directly into a heap-boxed linear `SecretKey` without an
extra stack-array copy. Fails `crypto.Error.InvalidKeyLength` when `bytes.len() != 32`.

The caller remains responsible for wiping its own source buffer.

<div class="ref-item" id="crypto-ed25519-SecretKey-new" data-of="crypto.ed25519.SecretKey"><a class="ref-name" href="#crypto-ed25519-SecretKey-new">crypto.ed25519.SecretKey.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/ed25519/lib.blood#L25" target="_blank" rel="noopener" title="crypto.ed25519.SecretKey.new on GitHub">pkg/crypto/ed25519/lib.blood ↗</a></div>

```blood sig
pub fn crypto.ed25519.SecretKey.new(seed: [u8; 32]) -> SecretKey
```

Wraps a 32-byte Ed25519 `seed` in a linear `SecretKey`.

Like `std.crypto.Secret.new`, taking a fixed-size array by value does not erase the caller's
copy; the caller is responsible for wiping its own stack copy of `seed` (for example with
`std.mem.volatile_zero`). Prefer `SecretKey.from_bytes` when reading from a borrowed slice.

<div class="ref-item" id="crypto-ed25519-SecretKey-public_key" data-of="crypto.ed25519.SecretKey"><a class="ref-name" href="#crypto-ed25519-SecretKey-public_key">crypto.ed25519.SecretKey.public_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/ed25519/lib.blood#L46" target="_blank" rel="noopener" title="crypto.ed25519.SecretKey.public_key on GitHub">pkg/crypto/ed25519/lib.blood ↗</a></div>

```blood sig
pub fn crypto.ed25519.SecretKey.public_key(sk: SecretKey) -> PublicKey needs { crypto.Crypto } fails { crypto.Error }
```

Derives the Ed25519 `PublicKey` for `sk` without copying the seed onto the stack.

<div class="ref-item" id="crypto-ed25519-SecretKey-sign" data-of="crypto.ed25519.SecretKey"><a class="ref-name" href="#crypto-ed25519-SecretKey-sign">crypto.ed25519.SecretKey.sign</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/ed25519/lib.blood#L53" target="_blank" rel="noopener" title="crypto.ed25519.SecretKey.sign on GitHub">pkg/crypto/ed25519/lib.blood ↗</a></div>

```blood sig
pub fn crypto.ed25519.SecretKey.sign(sk: SecretKey, message: [u8]) -> Signature needs { crypto.Crypto } fails { crypto.Error }
```

Deterministically signs `message` with `sk` without copying the seed onto the stack.

<div class="ref-item" id="crypto-ed25519-SecretKey-wipe" data-of="crypto.ed25519.SecretKey"><a class="ref-name" href="#crypto-ed25519-SecretKey-wipe">crypto.ed25519.SecretKey.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/ed25519/lib.blood#L60" target="_blank" rel="noopener" title="crypto.ed25519.SecretKey.wipe on GitHub">pkg/crypto/ed25519/lib.blood ↗</a></div>

```blood sig
pub fn crypto.ed25519.SecretKey.wipe(move sk: SecretKey)
```

Overwrites the stored seed in place with volatile zero stores and consumes `sk`.

</div>

<div class="ref-item" id="crypto-ed25519-Signature"><a class="ref-name" href="#crypto-ed25519-Signature">crypto.ed25519.Signature</a><a class="ref-of" href="#of-crypto-ed25519-Signature">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/ed25519/lib.blood#L110" target="_blank" rel="noopener" title="crypto.ed25519.Signature on GitHub">pkg/crypto/ed25519/lib.blood ↗</a></div>

```blood sig
pub struct crypto.ed25519.Signature
```

64-byte RFC 8032 Ed25519 signature encoding (`R || S`).

Construction checks length only, not canonical encoding or scalar bounds.

<div class="ref-members" id="of-crypto-ed25519-Signature">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="crypto-ed25519-Signature-from_bytes" data-of="crypto.ed25519.Signature"><a class="ref-name" href="#crypto-ed25519-Signature-from_bytes">crypto.ed25519.Signature.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/ed25519/lib.blood#L122" target="_blank" rel="noopener" title="crypto.ed25519.Signature.from_bytes on GitHub">pkg/crypto/ed25519/lib.blood ↗</a></div>

```blood sig
pub fn crypto.ed25519.Signature.from_bytes(bytes: [u8]) -> Signature fails { crypto.Error }
```

Copies a 64-byte slice into a `Signature`, failing `crypto.Error.InvalidSignatureLength` when
`bytes.len() != 64`. Checks length only, not encoding validity.

<div class="ref-item" id="crypto-ed25519-Signature-new" data-of="crypto.ed25519.Signature"><a class="ref-name" href="#crypto-ed25519-Signature-new">crypto.ed25519.Signature.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/ed25519/lib.blood#L116" target="_blank" rel="noopener" title="crypto.ed25519.Signature.new on GitHub">pkg/crypto/ed25519/lib.blood ↗</a></div>

```blood sig
pub fn crypto.ed25519.Signature.new(bytes: [u8; 64]) -> Signature
```

Wraps a 64-byte signature array. Checks length only (via the type), not encoding validity.

<div class="ref-item" id="crypto-ed25519-Signature-to_bytes" data-of="crypto.ed25519.Signature"><a class="ref-name" href="#crypto-ed25519-Signature-to_bytes">crypto.ed25519.Signature.to_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/ed25519/lib.blood#L131" target="_blank" rel="noopener" title="crypto.ed25519.Signature.to_bytes on GitHub">pkg/crypto/ed25519/lib.blood ↗</a></div>

```blood sig
pub fn crypto.ed25519.Signature.to_bytes(signature: Signature) -> [u8; 64]
```

Returns the 64 encoded signature bytes.

</div>

<div class="ref-item" id="crypto-p256-PublicKey"><a class="ref-name" href="#crypto-p256-PublicKey">crypto.p256.PublicKey</a><a class="ref-of" href="#of-crypto-p256-PublicKey">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/p256/lib.blood#L101" target="_blank" rel="noopener" title="crypto.p256.PublicKey on GitHub">pkg/crypto/p256/lib.blood ↗</a></div>

```blood sig
pub struct crypto.p256.PublicKey
```

64-byte NIST P-256 affine public key coordinates (`x || y`, unsigned big-endian, 32 bytes each).

Construction checks coordinate lengths and `x < p && y < p`; `PublicKey.verify` validates that
the point lies on P-256 and is not the point at infinity.

<div class="ref-members" id="of-crypto-p256-PublicKey">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="crypto-p256-PublicKey-from_uncompressed" data-of="crypto.p256.PublicKey"><a class="ref-name" href="#crypto-p256-PublicKey-from_uncompressed">crypto.p256.PublicKey.from_uncompressed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/p256/lib.blood#L125" target="_blank" rel="noopener" title="crypto.p256.PublicKey.from_uncompressed on GitHub">pkg/crypto/p256/lib.blood ↗</a></div>

```blood sig
pub fn crypto.p256.PublicKey.from_uncompressed(bytes: [u8]) -> PublicKey fails { crypto.Error }
```

Constructs a P-256 `PublicKey` from a 65-byte SEC 1 uncompressed point (`0x04 || x || y`).

Fails `crypto.Error.InvalidKeyLength` when `bytes.len() != 65`, and `crypto.Error.InvalidKey`
when `bytes[0] != 0x04` or either coordinate is `>= p`.

<div class="ref-item" id="crypto-p256-PublicKey-from_xy" data-of="crypto.p256.PublicKey"><a class="ref-name" href="#crypto-p256-PublicKey-from_xy">crypto.p256.PublicKey.from_xy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/p256/lib.blood#L110" target="_blank" rel="noopener" title="crypto.p256.PublicKey.from_xy on GitHub">pkg/crypto/p256/lib.blood ↗</a></div>

```blood sig
pub fn crypto.p256.PublicKey.from_xy(x: [u8], y: [u8]) -> PublicKey fails { crypto.Error }
```

Constructs a P-256 `PublicKey` from 32-byte big-endian affine coordinates `x` and `y`.

Fails `crypto.Error.InvalidKeyLength` when either slice is not 32 bytes, and
`crypto.Error.InvalidKey` when `x >= p` or `y >= p`. On-curve and non-identity validation runs
in the backend during `PublicKey.verify`.

<div class="ref-item" id="crypto-p256-PublicKey-to_uncompressed" data-of="crypto.p256.PublicKey"><a class="ref-name" href="#crypto-p256-PublicKey-to_uncompressed">crypto.p256.PublicKey.to_uncompressed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/p256/lib.blood#L138" target="_blank" rel="noopener" title="crypto.p256.PublicKey.to_uncompressed on GitHub">pkg/crypto/p256/lib.blood ↗</a></div>

```blood sig
pub fn crypto.p256.PublicKey.to_uncompressed(pk: PublicKey) -> [u8; 65]
```

Returns the 65-byte SEC 1 uncompressed point encoding (`0x04 || x || y`).

<div class="ref-item" id="crypto-p256-PublicKey-to_xy" data-of="crypto.p256.PublicKey"><a class="ref-name" href="#crypto-p256-PublicKey-to_xy">crypto.p256.PublicKey.to_xy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/p256/lib.blood#L133" target="_blank" rel="noopener" title="crypto.p256.PublicKey.to_xy on GitHub">pkg/crypto/p256/lib.blood ↗</a></div>

```blood sig
pub fn crypto.p256.PublicKey.to_xy(pk: PublicKey) -> [u8; 64]
```

Returns the 64-byte `x || y` affine coordinate encoding.

<div class="ref-item" id="crypto-p256-PublicKey-verify" data-of="crypto.p256.PublicKey"><a class="ref-name" href="#crypto-p256-PublicKey-verify">crypto.p256.PublicKey.verify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/p256/lib.blood#L150" target="_blank" rel="noopener" title="crypto.p256.PublicKey.verify on GitHub">pkg/crypto/p256/lib.blood ↗</a></div>

```blood sig
pub fn crypto.p256.PublicKey.verify(pk: PublicKey, message: [u8], signature: Signature) -> bool needs { crypto.Crypto } fails { crypto.Error }
```

Verifies an ECDSA-P256-SHA256 `signature` over `message` under `pk`.

Fails `crypto.Error.InvalidKey` if `pk` is off-curve or the point at infinity. Returns `false`
for an invalid signature (including `r` or `s` outside `1..n`).

</div>

<div class="ref-item" id="crypto-p256-SecretKey"><a class="ref-name" href="#crypto-p256-SecretKey">crypto.p256.SecretKey</a><a class="ref-of" href="#of-crypto-p256-SecretKey">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/p256/lib.blood#L50" target="_blank" rel="noopener" title="crypto.p256.SecretKey on GitHub">pkg/crypto/p256/lib.blood ↗</a></div>

```blood sig
pub linear struct crypto.p256.SecretKey
```

Linear 32-byte NIST P-256 secret scalar `d` (`1 <= d < n`, unsigned big-endian).

Stores the scalar in a heap-boxed `std.crypto.Secret<[u8; 32]>`. Implicit copies and silent
drops are refused; consume every `SecretKey` with `SecretKey.wipe`. Formats as `"<REDACTED>"`
via `std.Show`.

<div class="ref-members" id="of-crypto-p256-SecretKey">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="crypto-p256-SecretKey-from_bytes" data-of="crypto.p256.SecretKey"><a class="ref-name" href="#crypto-p256-SecretKey-from_bytes">crypto.p256.SecretKey.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/p256/lib.blood#L63" target="_blank" rel="noopener" title="crypto.p256.SecretKey.from_bytes on GitHub">pkg/crypto/p256/lib.blood ↗</a></div>

```blood sig
pub fn crypto.p256.SecretKey.from_bytes(bytes: [u8]) -> SecretKey fails { crypto.Error }
```

Copies a 32-byte big-endian P-256 scalar slice directly into a heap-boxed linear `SecretKey`
without an extra stack-array copy.

Fails `crypto.Error.InvalidKeyLength` when `bytes.len() != 32`, and `crypto.Error.InvalidKey`
when `d == 0` or `d >= n`. The caller remains responsible for wiping its own source buffer.

<div class="ref-item" id="crypto-p256-SecretKey-public_key" data-of="crypto.p256.SecretKey"><a class="ref-name" href="#crypto-p256-SecretKey-public_key">crypto.p256.SecretKey.public_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/p256/lib.blood#L76" target="_blank" rel="noopener" title="crypto.p256.SecretKey.public_key on GitHub">pkg/crypto/p256/lib.blood ↗</a></div>

```blood sig
pub fn crypto.p256.SecretKey.public_key(sk: SecretKey) -> PublicKey needs { crypto.Crypto } fails { crypto.Error }
```

Derives the P-256 `PublicKey` (`d * G`) for `sk` without copying the scalar onto the stack.

<div class="ref-item" id="crypto-p256-SecretKey-sign" data-of="crypto.p256.SecretKey"><a class="ref-name" href="#crypto-p256-SecretKey-sign">crypto.p256.SecretKey.sign</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/p256/lib.blood#L84" target="_blank" rel="noopener" title="crypto.p256.SecretKey.sign on GitHub">pkg/crypto/p256/lib.blood ↗</a></div>

```blood sig
pub fn crypto.p256.SecretKey.sign(sk: SecretKey, message: [u8]) -> Signature needs { crypto.Crypto } fails { crypto.Error }
```

Signs `message` with ECDSA-P256-SHA256 using `sk` without copying the scalar onto the stack.

<div class="ref-item" id="crypto-p256-SecretKey-wipe" data-of="crypto.p256.SecretKey"><a class="ref-name" href="#crypto-p256-SecretKey-wipe">crypto.p256.SecretKey.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/p256/lib.blood#L91" target="_blank" rel="noopener" title="crypto.p256.SecretKey.wipe on GitHub">pkg/crypto/p256/lib.blood ↗</a></div>

```blood sig
pub fn crypto.p256.SecretKey.wipe(move sk: SecretKey)
```

Overwrites the stored scalar in place with volatile zero stores and consumes `sk`.

</div>

<div class="ref-item" id="crypto-p256-Signature"><a class="ref-name" href="#crypto-p256-Signature">crypto.p256.Signature</a><a class="ref-of" href="#of-crypto-p256-Signature">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/p256/lib.blood#L162" target="_blank" rel="noopener" title="crypto.p256.Signature on GitHub">pkg/crypto/p256/lib.blood ↗</a></div>

```blood sig
pub struct crypto.p256.Signature
```

64-byte IEEE P1363 ECDSA-P256 signature (`r || s`, unsigned big-endian, 32 bytes each).

Construction checks length only, not scalar bounds (`1..n`).

<div class="ref-members" id="of-crypto-p256-Signature">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="crypto-p256-Signature-from_bytes" data-of="crypto.p256.Signature"><a class="ref-name" href="#crypto-p256-Signature-from_bytes">crypto.p256.Signature.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/p256/lib.blood#L168" target="_blank" rel="noopener" title="crypto.p256.Signature.from_bytes on GitHub">pkg/crypto/p256/lib.blood ↗</a></div>

```blood sig
pub fn crypto.p256.Signature.from_bytes(bytes: [u8]) -> Signature fails { crypto.Error }
```

Copies a 64-byte `r || s` slice into a `Signature`, failing
`crypto.Error.InvalidSignatureLength` when `bytes.len() != 64`.

<div class="ref-item" id="crypto-p256-Signature-to_bytes" data-of="crypto.p256.Signature"><a class="ref-name" href="#crypto-p256-Signature-to_bytes">crypto.p256.Signature.to_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/p256/lib.blood#L177" target="_blank" rel="noopener" title="crypto.p256.Signature.to_bytes on GitHub">pkg/crypto/p256/lib.blood ↗</a></div>

```blood sig
pub fn crypto.p256.Signature.to_bytes(sig: Signature) -> [u8; 64]
```

Returns the 64 encoded `r || s` signature bytes.

</div>

<div class="ref-item" id="crypto-p384-PublicKey"><a class="ref-name" href="#crypto-p384-PublicKey">crypto.p384.PublicKey</a><a class="ref-of" href="#of-crypto-p384-PublicKey">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/p384/lib.blood#L106" target="_blank" rel="noopener" title="crypto.p384.PublicKey on GitHub">pkg/crypto/p384/lib.blood ↗</a></div>

```blood sig
pub struct crypto.p384.PublicKey
```

96-byte NIST P-384 affine public key coordinates (`x || y`, unsigned big-endian, 48 bytes each).

Omits `Copy` because the value exceeds 64 bytes. Construction checks coordinate lengths and
`x < p && y < p`; `PublicKey.verify` validates that the point lies on P-384 and is not the
point at infinity.

<div class="ref-members" id="of-crypto-p384-PublicKey">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="crypto-p384-PublicKey-from_uncompressed" data-of="crypto.p384.PublicKey"><a class="ref-name" href="#crypto-p384-PublicKey-from_uncompressed">crypto.p384.PublicKey.from_uncompressed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/p384/lib.blood#L130" target="_blank" rel="noopener" title="crypto.p384.PublicKey.from_uncompressed on GitHub">pkg/crypto/p384/lib.blood ↗</a></div>

```blood sig
pub fn crypto.p384.PublicKey.from_uncompressed(bytes: [u8]) -> PublicKey fails { crypto.Error }
```

Constructs a P-384 `PublicKey` from a 97-byte SEC 1 uncompressed point (`0x04 || x || y`).

Fails `crypto.Error.InvalidKeyLength` when `bytes.len() != 97`, and `crypto.Error.InvalidKey`
when `bytes[0] != 0x04` or either coordinate is `>= p`.

<div class="ref-item" id="crypto-p384-PublicKey-from_xy" data-of="crypto.p384.PublicKey"><a class="ref-name" href="#crypto-p384-PublicKey-from_xy">crypto.p384.PublicKey.from_xy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/p384/lib.blood#L115" target="_blank" rel="noopener" title="crypto.p384.PublicKey.from_xy on GitHub">pkg/crypto/p384/lib.blood ↗</a></div>

```blood sig
pub fn crypto.p384.PublicKey.from_xy(x: [u8], y: [u8]) -> PublicKey fails { crypto.Error }
```

Constructs a P-384 `PublicKey` from 48-byte big-endian affine coordinates `x` and `y`.

Fails `crypto.Error.InvalidKeyLength` when either slice is not 48 bytes, and
`crypto.Error.InvalidKey` when `x >= p` or `y >= p`. On-curve and non-identity validation runs
in the backend during `PublicKey.verify`.

<div class="ref-item" id="crypto-p384-PublicKey-to_uncompressed" data-of="crypto.p384.PublicKey"><a class="ref-name" href="#crypto-p384-PublicKey-to_uncompressed">crypto.p384.PublicKey.to_uncompressed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/p384/lib.blood#L143" target="_blank" rel="noopener" title="crypto.p384.PublicKey.to_uncompressed on GitHub">pkg/crypto/p384/lib.blood ↗</a></div>

```blood sig
pub fn crypto.p384.PublicKey.to_uncompressed(pk: PublicKey) -> [u8; 97]
```

Returns the 97-byte SEC 1 uncompressed point encoding (`0x04 || x || y`).

<div class="ref-item" id="crypto-p384-PublicKey-to_xy" data-of="crypto.p384.PublicKey"><a class="ref-name" href="#crypto-p384-PublicKey-to_xy">crypto.p384.PublicKey.to_xy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/p384/lib.blood#L138" target="_blank" rel="noopener" title="crypto.p384.PublicKey.to_xy on GitHub">pkg/crypto/p384/lib.blood ↗</a></div>

```blood sig
pub fn crypto.p384.PublicKey.to_xy(pk: PublicKey) -> [u8; 96]
```

Returns the 96-byte `x || y` affine coordinate encoding.

<div class="ref-item" id="crypto-p384-PublicKey-verify" data-of="crypto.p384.PublicKey"><a class="ref-name" href="#crypto-p384-PublicKey-verify">crypto.p384.PublicKey.verify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/p384/lib.blood#L155" target="_blank" rel="noopener" title="crypto.p384.PublicKey.verify on GitHub">pkg/crypto/p384/lib.blood ↗</a></div>

```blood sig
pub fn crypto.p384.PublicKey.verify(pk: PublicKey, message: [u8], signature: Signature) -> bool needs { crypto.Crypto } fails { crypto.Error }
```

Verifies an ECDSA-P384-SHA384 `signature` over `message` under `pk`.

Fails `crypto.Error.InvalidKey` if `pk` is off-curve or the point at infinity. Returns `false`
for an invalid signature (including `r` or `s` outside `1..n`).

</div>

<div class="ref-item" id="crypto-p384-SecretKey"><a class="ref-name" href="#crypto-p384-SecretKey">crypto.p384.SecretKey</a><a class="ref-of" href="#of-crypto-p384-SecretKey">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/p384/lib.blood#L54" target="_blank" rel="noopener" title="crypto.p384.SecretKey on GitHub">pkg/crypto/p384/lib.blood ↗</a></div>

```blood sig
pub linear struct crypto.p384.SecretKey
```

Linear 48-byte NIST P-384 secret scalar `d` (`1 <= d < n`, unsigned big-endian).

Stores the scalar in a heap-boxed `std.crypto.Secret<[u8; 48]>`. Implicit copies and silent
drops are refused; consume every `SecretKey` with `SecretKey.wipe`. Formats as `"<REDACTED>"`
via `std.Show`.

<div class="ref-members" id="of-crypto-p384-SecretKey">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="crypto-p384-SecretKey-from_bytes" data-of="crypto.p384.SecretKey"><a class="ref-name" href="#crypto-p384-SecretKey-from_bytes">crypto.p384.SecretKey.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/p384/lib.blood#L67" target="_blank" rel="noopener" title="crypto.p384.SecretKey.from_bytes on GitHub">pkg/crypto/p384/lib.blood ↗</a></div>

```blood sig
pub fn crypto.p384.SecretKey.from_bytes(bytes: [u8]) -> SecretKey fails { crypto.Error }
```

Copies a 48-byte big-endian P-384 scalar slice directly into a heap-boxed linear `SecretKey`
without an extra stack-array copy.

Fails `crypto.Error.InvalidKeyLength` when `bytes.len() != 48`, and `crypto.Error.InvalidKey`
when `d == 0` or `d >= n`. The caller remains responsible for wiping its own source buffer.

<div class="ref-item" id="crypto-p384-SecretKey-public_key" data-of="crypto.p384.SecretKey"><a class="ref-name" href="#crypto-p384-SecretKey-public_key">crypto.p384.SecretKey.public_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/p384/lib.blood#L80" target="_blank" rel="noopener" title="crypto.p384.SecretKey.public_key on GitHub">pkg/crypto/p384/lib.blood ↗</a></div>

```blood sig
pub fn crypto.p384.SecretKey.public_key(sk: SecretKey) -> PublicKey needs { crypto.Crypto } fails { crypto.Error }
```

Derives the P-384 `PublicKey` (`d * G`) for `sk` without copying the scalar onto the stack.

<div class="ref-item" id="crypto-p384-SecretKey-sign" data-of="crypto.p384.SecretKey"><a class="ref-name" href="#crypto-p384-SecretKey-sign">crypto.p384.SecretKey.sign</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/p384/lib.blood#L88" target="_blank" rel="noopener" title="crypto.p384.SecretKey.sign on GitHub">pkg/crypto/p384/lib.blood ↗</a></div>

```blood sig
pub fn crypto.p384.SecretKey.sign(sk: SecretKey, message: [u8]) -> Signature needs { crypto.Crypto } fails { crypto.Error }
```

Signs `message` with ECDSA-P384-SHA384 using `sk` without copying the scalar onto the stack.

<div class="ref-item" id="crypto-p384-SecretKey-wipe" data-of="crypto.p384.SecretKey"><a class="ref-name" href="#crypto-p384-SecretKey-wipe">crypto.p384.SecretKey.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/p384/lib.blood#L95" target="_blank" rel="noopener" title="crypto.p384.SecretKey.wipe on GitHub">pkg/crypto/p384/lib.blood ↗</a></div>

```blood sig
pub fn crypto.p384.SecretKey.wipe(move sk: SecretKey)
```

Overwrites the stored scalar in place with volatile zero stores and consumes `sk`.

</div>

<div class="ref-item" id="crypto-p384-Signature"><a class="ref-name" href="#crypto-p384-Signature">crypto.p384.Signature</a><a class="ref-of" href="#of-crypto-p384-Signature">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/p384/lib.blood#L168" target="_blank" rel="noopener" title="crypto.p384.Signature on GitHub">pkg/crypto/p384/lib.blood ↗</a></div>

```blood sig
pub struct crypto.p384.Signature
```

96-byte IEEE P1363 ECDSA-P384 signature (`r || s`, unsigned big-endian, 48 bytes each).

Omits `Copy` because the value exceeds 64 bytes. Construction checks length only, not scalar
bounds (`1..n`).

<div class="ref-members" id="of-crypto-p384-Signature">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="crypto-p384-Signature-from_bytes" data-of="crypto.p384.Signature"><a class="ref-name" href="#crypto-p384-Signature-from_bytes">crypto.p384.Signature.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/p384/lib.blood#L174" target="_blank" rel="noopener" title="crypto.p384.Signature.from_bytes on GitHub">pkg/crypto/p384/lib.blood ↗</a></div>

```blood sig
pub fn crypto.p384.Signature.from_bytes(bytes: [u8]) -> Signature fails { crypto.Error }
```

Copies a 96-byte `r || s` slice into a `Signature`, failing
`crypto.Error.InvalidSignatureLength` when `bytes.len() != 96`.

<div class="ref-item" id="crypto-p384-Signature-to_bytes" data-of="crypto.p384.Signature"><a class="ref-name" href="#crypto-p384-Signature-to_bytes">crypto.p384.Signature.to_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/p384/lib.blood#L183" target="_blank" rel="noopener" title="crypto.p384.Signature.to_bytes on GitHub">pkg/crypto/p384/lib.blood ↗</a></div>

```blood sig
pub fn crypto.p384.Signature.to_bytes(sig: Signature) -> [u8; 96]
```

Returns the 96 encoded `r || s` signature bytes.

</div>

<div class="ref-item" id="crypto-rsa-PublicKey"><a class="ref-name" href="#crypto-rsa-PublicKey">crypto.rsa.PublicKey</a><a class="ref-of" href="#of-crypto-rsa-PublicKey">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/rsa/lib.blood#L56" target="_blank" rel="noopener" title="crypto.rsa.PublicKey on GitHub">pkg/crypto/rsa/lib.blood ↗</a></div>

```blood sig
pub struct crypto.rsa.PublicKey
```

RSA public key holding minimal unsigned big-endian modulus `n` and exponent `e`.

Enforces a `2048..=8192`-bit odd modulus `n` and an odd public exponent `e` with
`65537 <= e < 2^33` (at most 5 bytes, always strictly less than `n`).

<div class="ref-members" id="of-crypto-rsa-PublicKey">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="crypto-rsa-PublicKey-exponent" data-of="crypto.rsa.PublicKey"><a class="ref-name" href="#crypto-rsa-PublicKey-exponent">crypto.rsa.PublicKey.exponent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/rsa/lib.blood#L105" target="_blank" rel="noopener" title="crypto.rsa.PublicKey.exponent on GitHub">pkg/crypto/rsa/lib.blood ↗</a></div>

```blood sig
pub fn crypto.rsa.PublicKey.exponent(pk: PublicKey) -> [u8] from { pk }
```

Borrows the minimal unsigned big-endian public exponent `e` (no leading `0x00` byte).

<div class="ref-item" id="crypto-rsa-PublicKey-from_components" data-of="crypto.rsa.PublicKey"><a class="ref-name" href="#crypto-rsa-PublicKey-from_components">crypto.rsa.PublicKey.from_components</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/rsa/lib.blood#L67" target="_blank" rel="noopener" title="crypto.rsa.PublicKey.from_components on GitHub">pkg/crypto/rsa/lib.blood ↗</a></div>

```blood sig
pub fn crypto.rsa.PublicKey.from_components(modulus: [u8], exponent: [u8]) -> PublicKey fails { crypto.Error }
```

Constructs an RSA `PublicKey` from unsigned big-endian `modulus` and `exponent` slices.

Strips any leading `0x00` bytes from both inputs (for example ASN.1 DER sign-padding bytes).
Fails `crypto.Error.InvalidKey` unless the stripped modulus is an odd integer of `2048..=8192`
bits and the stripped exponent is an odd integer with `65537 <= e < 2^33` (which also ensures
`e < n`).

<div class="ref-item" id="crypto-rsa-PublicKey-modulus" data-of="crypto.rsa.PublicKey"><a class="ref-name" href="#crypto-rsa-PublicKey-modulus">crypto.rsa.PublicKey.modulus</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/rsa/lib.blood#L99" target="_blank" rel="noopener" title="crypto.rsa.PublicKey.modulus on GitHub">pkg/crypto/rsa/lib.blood ↗</a></div>

```blood sig
pub fn crypto.rsa.PublicKey.modulus(pk: PublicKey) -> [u8] from { pk }
```

Borrows the minimal unsigned big-endian modulus `n` (no leading `0x00` byte).

<div class="ref-item" id="crypto-rsa-PublicKey-verify" data-of="crypto.rsa.PublicKey"><a class="ref-name" href="#crypto-rsa-PublicKey-verify">crypto.rsa.PublicKey.verify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/rsa/lib.blood#L114" target="_blank" rel="noopener" title="crypto.rsa.PublicKey.verify on GitHub">pkg/crypto/rsa/lib.blood ↗</a></div>

```blood sig
pub fn crypto.rsa.PublicKey.verify(pk: PublicKey, padding: Padding, digest: Digest, message: [u8], signature: [u8]) -> bool needs { crypto.Crypto } fails { crypto.Error }
```

Verifies `signature` over `message` under `pk` with the given `padding` and `digest`.

Returns `false` when `signature` is invalid (including wrong byte length) and fails
`crypto.Error` on an invalid key, unsupported backend, or backend failure.

</div>

<div class="ref-item" id="crypto-rsa-SecretKey"><a class="ref-name" href="#crypto-rsa-SecretKey">crypto.rsa.SecretKey</a><a class="ref-of" href="#of-crypto-rsa-SecretKey">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/rsa/lib.blood#L136" target="_blank" rel="noopener" title="crypto.rsa.SecretKey on GitHub">pkg/crypto/rsa/lib.blood ↗</a></div>

```blood sig
pub linear struct crypto.rsa.SecretKey
```

Linear PKCS#8 DER-encoded RSA private key (`PrivateKeyInfo`, RFC 5208 / RFC 5958).

Stores the DER bytes in a heap-boxed `std.crypto.Secret<Vec<u8>>`. Implicit copies and silent
drops are refused; consume every `SecretKey` with `SecretKey.wipe`. Formats as `"<REDACTED>"`
via `std.Show`.

<div class="ref-members" id="of-crypto-rsa-SecretKey">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="crypto-rsa-SecretKey-from_pkcs8_der" data-of="crypto.rsa.SecretKey"><a class="ref-name" href="#crypto-rsa-SecretKey-from_pkcs8_der">crypto.rsa.SecretKey.from_pkcs8_der</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/rsa/lib.blood#L152" target="_blank" rel="noopener" title="crypto.rsa.SecretKey.from_pkcs8_der on GitHub">pkg/crypto/rsa/lib.blood ↗</a></div>

```blood sig
pub fn crypto.rsa.SecretKey.from_pkcs8_der(der: [u8]) -> SecretKey fails { crypto.Error }
```

Copies an unencrypted PKCS#8 DER `PrivateKeyInfo` slice into a heap-boxed linear `SecretKey`.

Checks only that `der` is non-empty and at most 16,384 bytes (failing
`crypto.Error.InvalidKey` otherwise). The active `crypto.Crypto` backend strictly parses and
validates the PKCS#8 DER encoding, RSA OID, key consistency, and `2048..=8192`-bit odd modulus
/ odd `65537 <= e < 2^33` bounds on `SecretKey.public_key` and `SecretKey.sign`.

The caller remains responsible for wiping its own source buffer.

<div class="ref-item" id="crypto-rsa-SecretKey-public_key" data-of="crypto.rsa.SecretKey"><a class="ref-name" href="#crypto-rsa-SecretKey-public_key">crypto.rsa.SecretKey.public_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/rsa/lib.blood#L164" target="_blank" rel="noopener" title="crypto.rsa.SecretKey.public_key on GitHub">pkg/crypto/rsa/lib.blood ↗</a></div>

```blood sig
pub fn crypto.rsa.SecretKey.public_key(sk: SecretKey) -> PublicKey needs { crypto.Crypto } fails { crypto.Error }
```

Extracts and validates the RSA `PublicKey` for `sk`.

<div class="ref-item" id="crypto-rsa-SecretKey-sign" data-of="crypto.rsa.SecretKey"><a class="ref-name" href="#crypto-rsa-SecretKey-sign">crypto.rsa.SecretKey.sign</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/rsa/lib.blood#L172" target="_blank" rel="noopener" title="crypto.rsa.SecretKey.sign on GitHub">pkg/crypto/rsa/lib.blood ↗</a></div>

```blood sig
pub fn crypto.rsa.SecretKey.sign(sk: SecretKey, padding: Padding, digest: Digest, message: [u8]) -> Vec<u8> needs { crypto.Crypto } fails { crypto.Error }
```

Signs `message` with `sk` using `padding` and `digest`.

<div class="ref-item" id="crypto-rsa-SecretKey-wipe" data-of="crypto.rsa.SecretKey"><a class="ref-name" href="#crypto-rsa-SecretKey-wipe">crypto.rsa.SecretKey.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/rsa/lib.blood#L183" target="_blank" rel="noopener" title="crypto.rsa.SecretKey.wipe on GitHub">pkg/crypto/rsa/lib.blood ↗</a></div>

```blood sig
pub fn crypto.rsa.SecretKey.wipe(move sk: SecretKey)
```

Overwrites the stored PKCS#8 DER buffer in place with volatile zero stores and consumes `sk`.

</div>


## Enums

<div class="ref-item" id="crypto-argon2-Variant"><a class="ref-name" href="#crypto-argon2-Variant">crypto.argon2.Variant</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/argon2/lib.blood#L12" target="_blank" rel="noopener" title="crypto.argon2.Variant on GitHub">pkg/crypto/argon2/lib.blood ↗</a></div>

```blood sig
pub enum crypto.argon2.Variant { Argon2d, Argon2i, Argon2id }
```

Argon2 variant identifier (RFC 9106 section 3.1).

- `Argon2d`: Data-dependent memory indexing (`y = 0`).
- `Argon2i`: Data-independent memory indexing (`y = 1`).
- `Argon2id`: Hybrid indexing (`y = 2`); recommended default for password hashing (RFC 9106 section 4).

<div class="ref-item" id="crypto-Error"><a class="ref-name" href="#crypto-Error">crypto.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/service.blood#L16" target="_blank" rel="noopener" title="crypto.Error on GitHub">pkg/crypto/service.blood ↗</a></div>

```blood sig
pub enum crypto.Error { AuthFailed, InputTooLong, InvalidKey, InvalidKeyLength, InvalidNonceLength, InvalidSignatureLength, InvalidOutputLength, InvalidParams, Unsupported, Backend }
```

Failure reported by `crypto.Crypto` operations and `pkg/crypto` constructors.

Variants carry no payloads so secret material and backend diagnostics cannot leak through error
values.

- `AuthFailed`: AEAD authentication tag mismatch or truncated sealed input (shorter than 16 bytes).
- `InputTooLong`: Input (plaintext, ciphertext, AAD, password, or salt) exceeds the algorithm's length limit.
- `InvalidKey`: Key material is malformed, out of range, off-curve, identity, or fails algorithm bounds.
- `InvalidKeyLength`: Key or seed byte length does not match the algorithm's accepted sizes.
- `InvalidNonceLength`: Nonce byte length is not 12 bytes.
- `InvalidSignatureLength`: Signature byte length does not match the algorithm's expected length.
- `InvalidOutputLength`: Requested derived-output length is outside the algorithm's accepted range.
- `InvalidParams`: Algorithm parameters (or minimum salt length) are invalid.
- `Unsupported`: The active backend does not implement the requested operation or variant (for example, a native backend lacking Argon2id).
- `Backend`: The active backend reported an internal or native-library failure.

<div class="ref-item" id="crypto-rsa-Digest"><a class="ref-name" href="#crypto-rsa-Digest">crypto.rsa.Digest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/rsa/lib.blood#L15" target="_blank" rel="noopener" title="crypto.rsa.Digest on GitHub">pkg/crypto/rsa/lib.blood ↗</a></div>

```blood sig
pub enum crypto.rsa.Digest { Sha256, Sha384, Sha512 }
```

Hash algorithm paired with an RSA signature.

- `Sha256`: SHA-256 (32-byte digest).
- `Sha384`: SHA-384 (48-byte digest).
- `Sha512`: SHA-512 (64-byte digest).

<div class="ref-item" id="crypto-rsa-Padding"><a class="ref-name" href="#crypto-rsa-Padding">crypto.rsa.Padding</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/rsa/lib.blood#L26" target="_blank" rel="noopener" title="crypto.rsa.Padding on GitHub">pkg/crypto/rsa/lib.blood ↗</a></div>

```blood sig
pub enum crypto.rsa.Padding { Pkcs1v15, Pss }
```

RSA signature padding scheme.

- `Pkcs1v15`: RSASSA-PKCS1-v1_5 (RFC 8017 section 8.2).
- `Pss`: RSASSA-PSS (RFC 8017 section 8.1) using MGF1 with the same digest and `salt_len == digest_len` (matching RFC 7518 section 3.5).


## Services

<div class="ref-item" id="crypto-awslc-Sys"><a class="ref-name" href="#crypto-awslc-Sys">crypto.awslc.Sys</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/awslc/sys.blood#L56" target="_blank" rel="noopener" title="crypto.awslc.Sys on GitHub">pkg/crypto/awslc/sys.blood ↗</a></div>

```blood sig
pub shareable extern service crypto.awslc.Sys
```

Narrow `extern service` binding the exact 14 `blood_crypto_*` C symbols from `crypto_shim.c`
and `crypto_asym_shim.c`.

All operations are private to `crypto.awslc`. Wire
`provide { crypto.awslc.Sys, crypto.awslc.Live }` at an authorized root with `allow_ffi: true`
on the dependency edge.

<div class="ref-item" id="crypto-Crypto"><a class="ref-name" href="#crypto-Crypto">crypto.Crypto</a><a class="ref-of" href="#of-crypto-Crypto">19 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/service.blood#L46" target="_blank" rel="noopener" title="crypto.Crypto on GitHub">pkg/crypto/service.blood ↗</a></div>

```blood sig
pub shareable service crypto.Crypto
```

Shareable cryptographic backend service with no `default` layer (not in `std.sys.Host`).

Callers opt into a concrete implementation explicitly via `provide` (for example,
`provide { crypto.Unaudited }`). Prefer the typed wrappers under `crypto.hmac`,
`crypto.pbkdf2`, `crypto.argon2`, `crypto.ed25519`, `crypto.aes_gcm`, `crypto.rsa`,
`crypto.p256`, and `crypto.p384`.

<div class="ref-members" id="of-crypto-Crypto">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="crypto-Crypto-aes_gcm_open_into" data-of="crypto.Crypto"><a class="ref-name" href="#crypto-Crypto-aes_gcm_open_into">crypto.Crypto.aes_gcm_open_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/service.blood#L124" target="_blank" rel="noopener" title="crypto.Crypto.aes_gcm_open_into on GitHub">pkg/crypto/service.blood ↗</a></div>

```blood sig
fn crypto.Crypto.aes_gcm_open_into(key: [u8], nonce: [u8; 12], aad: [u8], sealed: [u8], mut out: std.Vec<u8>) fails { Error }
```

Opens `sealed` (`ciphertext || 16-byte tag`) with NIST SP 800-38D AES-GCM and appends the
authenticated plaintext to `out`.

Accepts a 16- or 32-byte `key` (otherwise fails `Error.InvalidKeyLength`), fails
`Error.InputTooLong` past NIST SP 800-38D ciphertext or AAD limits, and fails
`Error.AuthFailed` on tag mismatch or `sealed.len() < 16`. Leaves `out` untouched on error
with zero unauthenticated plaintext exposed. Never reuse a `nonce` with the same `key`.

<div class="ref-item" id="crypto-Crypto-aes_gcm_seal_into" data-of="crypto.Crypto"><a class="ref-name" href="#crypto-Crypto-aes_gcm_seal_into">crypto.Crypto.aes_gcm_seal_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/service.blood#L109" target="_blank" rel="noopener" title="crypto.Crypto.aes_gcm_seal_into on GitHub">pkg/crypto/service.blood ↗</a></div>

```blood sig
fn crypto.Crypto.aes_gcm_seal_into(key: [u8], nonce: [u8; 12], aad: [u8], plain: [u8], mut out: std.Vec<u8>) fails { Error }
```

Seals `plain` with NIST SP 800-38D AES-GCM and appends `ciphertext || 16-byte tag` to
`out`.

Accepts a 16- or 32-byte `key` (otherwise fails `Error.InvalidKeyLength`) and fails
`Error.InputTooLong` past NIST SP 800-38D plaintext or AAD limits. Leaves `out` untouched
on error. Never reuse a `nonce` with the same `key`: one repeat breaks confidentiality and
authenticity.

<div class="ref-item" id="crypto-Crypto-argon2_hash_into" data-of="crypto.Crypto"><a class="ref-name" href="#crypto-Crypto-argon2_hash_into">crypto.Crypto.argon2_hash_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/service.blood#L73" target="_blank" rel="noopener" title="crypto.Crypto.argon2_hash_into on GitHub">pkg/crypto/service.blood ↗</a></div>

```blood sig
fn crypto.Crypto.argon2_hash_into(password: [u8], salt: [u8], params: crypto.argon2.Params, mut out: [u8]) fails { Error }
```

Derives `out.len()` bytes of RFC 9106 Argon2 (version `0x13`) with empty secret and empty
associated data into `out`.

Fails `Error.InvalidParams` on invalid cost parameters or a salt shorter than 8 bytes,
`Error.InputTooLong` when `password` or `salt` exceeds `2^32 - 1` bytes, and
`Error.InvalidOutputLength` when `out.len()` is outside `4..=2^32 - 1`.

<div class="ref-item" id="crypto-Crypto-ed25519_public_key" data-of="crypto.Crypto"><a class="ref-name" href="#crypto-Crypto-ed25519_public_key">crypto.Crypto.ed25519_public_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/service.blood#L85" target="_blank" rel="noopener" title="crypto.Crypto.ed25519_public_key on GitHub">pkg/crypto/service.blood ↗</a></div>

```blood sig
fn crypto.Crypto.ed25519_public_key(seed: [u8]) -> [u8; 32] fails { Error }
```

Derives the 32-byte RFC 8032 Ed25519 public key from a 32-byte secret `seed`.

Takes `seed: [u8]` rather than `[u8; 32]` so `std.crypto.Secret<[u8; 32]>.expose_bytes()`
does not copy the seed onto the stack. Fails `Error.InvalidKeyLength` when
`seed.len() != 32`.

<div class="ref-item" id="crypto-Crypto-ed25519_sign" data-of="crypto.Crypto"><a class="ref-name" href="#crypto-Crypto-ed25519_sign">crypto.Crypto.ed25519_sign</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/service.blood#L92" target="_blank" rel="noopener" title="crypto.Crypto.ed25519_sign on GitHub">pkg/crypto/service.blood ↗</a></div>

```blood sig
fn crypto.Crypto.ed25519_sign(seed: [u8], message: [u8]) -> [u8; 64] fails { Error }
```

Deterministically signs `message` with a 32-byte RFC 8032 Ed25519 secret `seed`.

Takes `seed: [u8]` rather than `[u8; 32]` so `std.crypto.Secret<[u8; 32]>.expose_bytes()`
does not copy the seed onto the stack. Fails `Error.InvalidKeyLength` when
`seed.len() != 32`.

<div class="ref-item" id="crypto-Crypto-ed25519_verify" data-of="crypto.Crypto"><a class="ref-name" href="#crypto-Crypto-ed25519_verify">crypto.Crypto.ed25519_verify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/service.blood#L100" target="_blank" rel="noopener" title="crypto.Crypto.ed25519_verify on GitHub">pkg/crypto/service.blood ↗</a></div>

```blood sig
fn crypto.Crypto.ed25519_verify(public_key: [u8; 32], message: [u8], signature: [u8; 64]) -> bool
```

Verifies an RFC 8032 Ed25519 `signature` over `message` under `public_key`.

Fails closed to `false` on an invalid public key, invalid signature, or backend error.
For strictness parity across backends, `crypto.Unaudited` enforces canonical point
encodings, `S < L`, and a non-identity prime-order public key; other backends should match
RFC 8032 strictness (and document any difference on small-order or non-canonical inputs).

<div class="ref-item" id="crypto-Crypto-hmac_sha256" data-of="crypto.Crypto"><a class="ref-name" href="#crypto-Crypto-hmac_sha256">crypto.Crypto.hmac_sha256</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/service.blood#L48" target="_blank" rel="noopener" title="crypto.Crypto.hmac_sha256 on GitHub">pkg/crypto/service.blood ↗</a></div>

```blood sig
fn crypto.Crypto.hmac_sha256(key: [u8], data: [u8]) -> [u8; 32] fails { Error }
```

Computes the 32-byte RFC 2104 HMAC-SHA-256 tag of `data` under `key`.

<div class="ref-item" id="crypto-Crypto-hmac_sha384" data-of="crypto.Crypto"><a class="ref-name" href="#crypto-Crypto-hmac_sha384">crypto.Crypto.hmac_sha384</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/service.blood#L51" target="_blank" rel="noopener" title="crypto.Crypto.hmac_sha384 on GitHub">pkg/crypto/service.blood ↗</a></div>

```blood sig
fn crypto.Crypto.hmac_sha384(key: [u8], data: [u8]) -> [u8; 48] fails { Error }
```

Computes the 48-byte RFC 2104 HMAC-SHA-384 tag of `data` under `key`.

<div class="ref-item" id="crypto-Crypto-hmac_sha512" data-of="crypto.Crypto"><a class="ref-name" href="#crypto-Crypto-hmac_sha512">crypto.Crypto.hmac_sha512</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/service.blood#L54" target="_blank" rel="noopener" title="crypto.Crypto.hmac_sha512 on GitHub">pkg/crypto/service.blood ↗</a></div>

```blood sig
fn crypto.Crypto.hmac_sha512(key: [u8], data: [u8]) -> [u8; 64] fails { Error }
```

Computes the 64-byte RFC 2104 HMAC-SHA-512 tag of `data` under `key`.

<div class="ref-item" id="crypto-Crypto-p256_public_key" data-of="crypto.Crypto"><a class="ref-name" href="#crypto-Crypto-p256_public_key">crypto.Crypto.p256_public_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/service.blood#L174" target="_blank" rel="noopener" title="crypto.Crypto.p256_public_key on GitHub">pkg/crypto/service.blood ↗</a></div>

```blood sig
fn crypto.Crypto.p256_public_key(scalar: [u8]) -> [u8; 64] fails { Error }
```

Derives the 64-byte NIST P-256 affine public key (`x || y`) from a 32-byte big-endian
secret `scalar`.

Takes `scalar: [u8]` so `std.crypto.Secret<[u8; 32]>.expose_bytes()` does not copy the
scalar onto the stack. Fails `Error.InvalidKeyLength` when `scalar.len() != 32`, and
`Error.InvalidKey` when `scalar == 0` or `scalar >= n`.

<div class="ref-item" id="crypto-Crypto-p256_sign" data-of="crypto.Crypto"><a class="ref-name" href="#crypto-Crypto-p256_sign">crypto.Crypto.p256_sign</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/service.blood#L181" target="_blank" rel="noopener" title="crypto.Crypto.p256_sign on GitHub">pkg/crypto/service.blood ↗</a></div>

```blood sig
fn crypto.Crypto.p256_sign(scalar: [u8], message: [u8]) -> [u8; 64] fails { Error }
```

Signs `message` with ECDSA-P256-SHA256 using a 32-byte big-endian secret `scalar`,
returning a 64-byte IEEE P1363 `r || s` signature.

Fails `Error.InvalidKeyLength` when `scalar.len() != 32`, and `Error.InvalidKey` when
`scalar == 0` or `scalar >= n`.

<div class="ref-item" id="crypto-Crypto-p256_verify" data-of="crypto.Crypto"><a class="ref-name" href="#crypto-Crypto-p256_verify">crypto.Crypto.p256_verify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/service.blood#L189" target="_blank" rel="noopener" title="crypto.Crypto.p256_verify on GitHub">pkg/crypto/service.blood ↗</a></div>

```blood sig
fn crypto.Crypto.p256_verify(public_xy: [u8; 64], message: [u8], signature: [u8; 64]) -> bool fails { Error }
```

Verifies a 64-byte IEEE P1363 `r || s` ECDSA-P256-SHA256 `signature` over `message` under
the 64-byte affine `public_xy` (`x || y`).

Fails `Error.InvalidKey` when `public_xy` has coordinates `>= p`, is off-curve, or is the
point at infinity. Returns `false` on an invalid signature (including `r` or `s` outside
`1..n`).

<div class="ref-item" id="crypto-Crypto-p384_public_key" data-of="crypto.Crypto"><a class="ref-name" href="#crypto-Crypto-p384_public_key">crypto.Crypto.p384_public_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/service.blood#L197" target="_blank" rel="noopener" title="crypto.Crypto.p384_public_key on GitHub">pkg/crypto/service.blood ↗</a></div>

```blood sig
fn crypto.Crypto.p384_public_key(scalar: [u8]) -> [u8; 96] fails { Error }
```

Derives the 96-byte NIST P-384 affine public key (`x || y`) from a 48-byte big-endian
secret `scalar`.

Takes `scalar: [u8]` so `std.crypto.Secret<[u8; 48]>.expose_bytes()` does not copy the
scalar onto the stack. Fails `Error.InvalidKeyLength` when `scalar.len() != 48`, and
`Error.InvalidKey` when `scalar == 0` or `scalar >= n`.

<div class="ref-item" id="crypto-Crypto-p384_sign" data-of="crypto.Crypto"><a class="ref-name" href="#crypto-Crypto-p384_sign">crypto.Crypto.p384_sign</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/service.blood#L204" target="_blank" rel="noopener" title="crypto.Crypto.p384_sign on GitHub">pkg/crypto/service.blood ↗</a></div>

```blood sig
fn crypto.Crypto.p384_sign(scalar: [u8], message: [u8]) -> [u8; 96] fails { Error }
```

Signs `message` with ECDSA-P384-SHA384 using a 48-byte big-endian secret `scalar`,
returning a 96-byte IEEE P1363 `r || s` signature.

Fails `Error.InvalidKeyLength` when `scalar.len() != 48`, and `Error.InvalidKey` when
`scalar == 0` or `scalar >= n`.

<div class="ref-item" id="crypto-Crypto-p384_verify" data-of="crypto.Crypto"><a class="ref-name" href="#crypto-Crypto-p384_verify">crypto.Crypto.p384_verify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/service.blood#L212" target="_blank" rel="noopener" title="crypto.Crypto.p384_verify on GitHub">pkg/crypto/service.blood ↗</a></div>

```blood sig
fn crypto.Crypto.p384_verify(public_xy: [u8; 96], message: [u8], signature: [u8; 96]) -> bool fails { Error }
```

Verifies a 96-byte IEEE P1363 `r || s` ECDSA-P384-SHA384 `signature` over `message` under
the 96-byte affine `public_xy` (`x || y`).

Fails `Error.InvalidKey` when `public_xy` has coordinates `>= p`, is off-curve, or is the
point at infinity. Returns `false` on an invalid signature (including `r` or `s` outside
`1..n`).

<div class="ref-item" id="crypto-Crypto-pbkdf2_sha256_into" data-of="crypto.Crypto"><a class="ref-name" href="#crypto-Crypto-pbkdf2_sha256_into">crypto.Crypto.pbkdf2_sha256_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/service.blood#L60" target="_blank" rel="noopener" title="crypto.Crypto.pbkdf2_sha256_into on GitHub">pkg/crypto/service.blood ↗</a></div>

```blood sig
fn crypto.Crypto.pbkdf2_sha256_into(password: [u8], salt: [u8], iterations: u32, mut out: [u8]) fails { Error }
```

Derives `out.len()` bytes of RFC 8018 section 5.2 PBKDF2-HMAC-SHA-256 into `out`.

Fails `Error.InvalidParams` when `iterations == 0`, and `Error.InvalidOutputLength` when
`out.len() == 0` or `out.len() > (2^32 - 1) * 32`.

<div class="ref-item" id="crypto-Crypto-rsa_public_key" data-of="crypto.Crypto"><a class="ref-name" href="#crypto-Crypto-rsa_public_key">crypto.Crypto.rsa_public_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/service.blood#L166" target="_blank" rel="noopener" title="crypto.Crypto.rsa_public_key on GitHub">pkg/crypto/service.blood ↗</a></div>

```blood sig
fn crypto.Crypto.rsa_public_key(pkcs8_der: [u8]) -> (std.Vec<u8>, std.Vec<u8>) fails { Error }
```

Extracts the minimal unsigned big-endian `(modulus, exponent)` (no leading `0x00` bytes)
from an unencrypted PKCS#8 DER RSA `PrivateKeyInfo` (`pkcs8_der`, `1..=16_384` bytes).

Applies the same `1..=16_384`-byte length, strict PKCS#8, and key-bounds
(`2048..=8192`-bit odd modulus, odd `65537 <= e < 2^33`) checks as `rsa_sign`, failing
`Error.InvalidKey` on rejection.

<div class="ref-item" id="crypto-Crypto-rsa_sign" data-of="crypto.Crypto"><a class="ref-name" href="#crypto-Crypto-rsa_sign">crypto.Crypto.rsa_sign</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/service.blood#L153" target="_blank" rel="noopener" title="crypto.Crypto.rsa_sign on GitHub">pkg/crypto/service.blood ↗</a></div>

```blood sig
fn crypto.Crypto.rsa_sign(pkcs8_der: [u8], padding: crypto.rsa.Padding, digest: crypto.rsa.Digest, message: [u8]) -> std.Vec<u8> fails { Error }
```

Signs `message` with an unencrypted PKCS#8 DER RSA `PrivateKeyInfo` (`pkcs8_der`,
`1..=16_384` bytes).

Fails `Error.InvalidKey` on empty or `> 16_384`-byte input, malformed DER, trailing bytes,
non-RSA OIDs, inconsistent key parameters, or keys outside the `2048..=8192`-bit odd modulus
/ odd `65537 <= e < 2^33` bounds.

<div class="ref-item" id="crypto-Crypto-rsa_verify" data-of="crypto.Crypto"><a class="ref-name" href="#crypto-Crypto-rsa_verify">crypto.Crypto.rsa_verify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/service.blood#L138" target="_blank" rel="noopener" title="crypto.Crypto.rsa_verify on GitHub">pkg/crypto/service.blood ↗</a></div>

```blood sig
fn crypto.Crypto.rsa_verify(modulus: [u8], exponent: [u8], padding: crypto.rsa.Padding, digest: crypto.rsa.Digest, message: [u8], signature: [u8]) -> bool fails { Error }
```

Verifies an RSA `signature` over `message` under unsigned big-endian `modulus` and
`exponent` (leading `0x00` bytes stripped).

Fails `Error.InvalidKey` unless `modulus` is a `2048..=8192`-bit odd integer and `exponent`
is an odd integer with `65537 <= e < 2^33`. Returns `false` when `signature` is invalid
(including wrong byte length).

</div>


## Layers

<div class="ref-item" id="crypto-awslc-Live"><a class="ref-name" href="#crypto-awslc-Live">crypto.awslc.Live</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/awslc/live.blood#L207" target="_blank" rel="noopener" title="crypto.awslc.Live on GitHub">pkg/crypto/awslc/live.blood ↗</a></div>

```blood sig
pub layer crypto.awslc.Live: crypto.Crypto needs { Sys }
```

AWS-LC + reference Argon2 layer implementing all 19 `crypto.Crypto` operations.

Wire explicitly at a root with `provide { crypto.awslc.Sys, crypto.awslc.Live }`. There is no
`default` layer and no fallback to `crypto.Unaudited`. Makes no FIPS validation claim.

- **Stateless and thread-safe:** AWS-LC requires no `OSSL_LIB_CTX`, provider loading, or
  config-file suppression. Every operation uses per-call AWS-LC state (or per-call Argon2
  working memory) and clears `ERR_clear_error()` on entry and exit.
- **Randomness:** ECDSA nonces, RSA-PSS salt, and RSA blinding use AWS-LC's own OS-seeded DRBG
  (reflected by `caps: [.Random]` in `package.blood`); `Live` does not add `std.sys.Random` to
  `needs` and does not obey a mocked `std.sys.Random`.
- **PBKDF2 limit:** AWS-LC's `PKCS5_PBKDF2_HMAC` rejects `iterations > INT_MAX`
  (`2_147_483_647`), which `Live` maps to `crypto.Error.InvalidParams`. Password, salt, and
  output lengths use `size_t` (up to `std.crypto.PBKDF2_SHA256_MAX_LEN`).
- **Argon2:** implements Argon2d, Argon2i, and Argon2id (version `0x13`) via
  `libanomaly_argon2` (`argon2_ctx`) with `lanes = parallelism` and `threads = 1` so no OS
  threads are spawned inside a `caps: []` call.
- **Ed25519 strictness:** `ed25519_verify` checks `std.crypto.ed25519_public_key_valid` before
  delegating to AWS-LC's `ED25519_verify`, matching `crypto.Unaudited` on public-key strictness.

<div class="ref-item" id="crypto-Disabled"><a class="ref-name" href="#crypto-Disabled">crypto.Disabled</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/service.blood#L219" target="_blank" rel="noopener" title="crypto.Disabled on GitHub">pkg/crypto/service.blood ↗</a></div>

```blood sig
pub layer crypto.Disabled: Crypto
```

Fail-closed `Crypto` layer for programs and tests that disable cryptographic operations.

Requires no host capabilities and links no FFI. Every fallible operation fails with
`Error.Unsupported`, and `ed25519_verify` returns `false`.

<div class="ref-item" id="crypto-Unaudited"><a class="ref-name" href="#crypto-Unaudited">crypto.Unaudited</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/unaudited.blood#L56" target="_blank" rel="noopener" title="crypto.Unaudited on GitHub">pkg/crypto/unaudited.blood ↗</a></div>

```blood sig
pub layer crypto.Unaudited: Crypto
```

Unaudited pure-Blood `Crypto` layer backed by `std.crypto`.

**Not for production.** Stateless and capability-free (`needs {}`); callers must opt in
explicitly with `provide { crypto.Unaudited }`. RSA, P-256, and P-384 operations are
intentionally omitted (no unaudited pure-Blood RSA/ECDSA math) and fail `Error.Unsupported`;
provide `crypto.awslc.Live` for those algorithms.


## Functions

<div class="ref-item" id="crypto-argon2-hash"><a class="ref-name" href="#crypto-argon2-hash">crypto.argon2.hash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/argon2/lib.blood#L63" target="_blank" rel="noopener" title="crypto.argon2.hash on GitHub">pkg/crypto/argon2/lib.blood ↗</a></div>

```blood sig
pub fn crypto.argon2.hash(password: [u8], salt: [u8], params: Params = Params {}, out_len: u64 = 32) -> Vec<u8> needs { crypto.Crypto } fails { crypto.Error }
```

Derives `out_len` bytes of RFC 9106 Argon2 (version `0x13`) with empty secret and associated
data into a newly allocated `Vec<u8>`.

Checks `out_len` (`std.crypto.ARGON2_MIN_TAG_LEN..=std.crypto.ARGON2_MAX_TAG_LEN`,
`4..=2^32 - 1`) before allocating, delegates `params`, `password`, and `salt` validation to
`crypto.Crypto.argon2_hash_into`, and wipes the output buffer on error. Callers accepting
untrusted `mem_kib`, `iterations`, or `out_len` must cap them beforehand, and 32-bit targets
such as `wasm32` must stay within linear-memory limits.

<div class="ref-item" id="crypto-argon2-hash_into"><a class="ref-name" href="#crypto-argon2-hash_into">crypto.argon2.hash_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/argon2/lib.blood#L46" target="_blank" rel="noopener" title="crypto.argon2.hash_into on GitHub">pkg/crypto/argon2/lib.blood ↗</a></div>

```blood sig
pub fn crypto.argon2.hash_into(password: [u8], salt: [u8], params: Params, mut out: [u8]) needs { crypto.Crypto } fails { crypto.Error }
```

Derives `out.len()` bytes of RFC 9106 Argon2 (version `0x13`) with empty secret and associated
data directly into `out`.

<div class="ref-item" id="crypto-hmac-sha256"><a class="ref-name" href="#crypto-hmac-sha256">crypto.hmac.sha256</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/hmac/lib.blood#L11" target="_blank" rel="noopener" title="crypto.hmac.sha256 on GitHub">pkg/crypto/hmac/lib.blood ↗</a></div>

```blood sig
pub fn crypto.hmac.sha256(key: [u8], data: [u8]) -> [u8; 32] needs { crypto.Crypto } fails { crypto.Error }
```

Computes the 32-byte RFC 2104 HMAC-SHA-256 tag of `data` under `key`.

<div class="ref-item" id="crypto-hmac-sha384"><a class="ref-name" href="#crypto-hmac-sha384">crypto.hmac.sha384</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/hmac/lib.blood#L17" target="_blank" rel="noopener" title="crypto.hmac.sha384 on GitHub">pkg/crypto/hmac/lib.blood ↗</a></div>

```blood sig
pub fn crypto.hmac.sha384(key: [u8], data: [u8]) -> [u8; 48] needs { crypto.Crypto } fails { crypto.Error }
```

Computes the 48-byte RFC 2104 HMAC-SHA-384 tag of `data` under `key`.

<div class="ref-item" id="crypto-hmac-sha512"><a class="ref-name" href="#crypto-hmac-sha512">crypto.hmac.sha512</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/hmac/lib.blood#L23" target="_blank" rel="noopener" title="crypto.hmac.sha512 on GitHub">pkg/crypto/hmac/lib.blood ↗</a></div>

```blood sig
pub fn crypto.hmac.sha512(key: [u8], data: [u8]) -> [u8; 64] needs { crypto.Crypto } fails { crypto.Error }
```

Computes the 64-byte RFC 2104 HMAC-SHA-512 tag of `data` under `key`.

<div class="ref-item" id="crypto-pbkdf2-sha256"><a class="ref-name" href="#crypto-pbkdf2-sha256">crypto.pbkdf2.sha256</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/pbkdf2/lib.blood#L29" target="_blank" rel="noopener" title="crypto.pbkdf2.sha256 on GitHub">pkg/crypto/pbkdf2/lib.blood ↗</a></div>

```blood sig
pub fn crypto.pbkdf2.sha256(password: [u8], salt: [u8], iterations: u32, out_len: u64) -> Vec<u8> needs { crypto.Crypto } fails { crypto.Error }
```

Derives `out_len` bytes of PBKDF2-HMAC-SHA-256 into a newly allocated `Vec<u8>`.

Checks `1 <= out_len <= std.crypto.PBKDF2_SHA256_MAX_LEN` before allocating, delegates
`iterations` validation to `crypto.Crypto.pbkdf2_sha256_into`, and wipes the output buffer on
error. Callers accepting untrusted `iterations` or `out_len` must enforce their own
application-level upper bounds (and stay within address-space limits on 32-bit targets such as
`wasm32`).

<div class="ref-item" id="crypto-pbkdf2-sha256_into"><a class="ref-name" href="#crypto-pbkdf2-sha256_into">crypto.pbkdf2.sha256_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/pbkdf2/lib.blood#L13" target="_blank" rel="noopener" title="crypto.pbkdf2.sha256_into on GitHub">pkg/crypto/pbkdf2/lib.blood ↗</a></div>

```blood sig
pub fn crypto.pbkdf2.sha256_into(password: [u8], salt: [u8], iterations: u32, mut out: [u8]) needs { crypto.Crypto } fails { crypto.Error }
```

Derives `out.len()` bytes of PBKDF2-HMAC-SHA-256 directly into `out`.

Fails `crypto.Error.InvalidParams` when `iterations == 0`, and
`crypto.Error.InvalidOutputLength` when `out.len() == 0` or exceeds
`std.crypto.PBKDF2_SHA256_MAX_LEN` (`(2^32 - 1) * 32`).


## Trait implementations

<p class="ref-impls"><code id="crypto-aes_gcm-Eq_for_Nonce">std.Eq for crypto.aes_gcm.Nonce</code> <code id="crypto-aes_gcm-Hash_for_Nonce">std.Hash for crypto.aes_gcm.Nonce</code> <code id="crypto-aes_gcm-Show_for_Key">std.Show for crypto.aes_gcm.Key</code> <code id="crypto-aes_gcm-Show_for_Nonce">std.Show for crypto.aes_gcm.Nonce</code> <code id="crypto-argon2-Eq_for_Params">std.Eq for crypto.argon2.Params</code> <code id="crypto-argon2-Eq_for_Variant">std.Eq for crypto.argon2.Variant</code> <code id="crypto-argon2-Show_for_Params">std.Show for crypto.argon2.Params</code> <code id="crypto-argon2-Show_for_Variant">std.Show for crypto.argon2.Variant</code> <code id="crypto-ed25519-Eq_for_PublicKey">std.Eq for crypto.ed25519.PublicKey</code> <code id="crypto-ed25519-Eq_for_Signature">std.Eq for crypto.ed25519.Signature</code> <code id="crypto-ed25519-Hash_for_PublicKey">std.Hash for crypto.ed25519.PublicKey</code> <code id="crypto-ed25519-Hash_for_Signature">std.Hash for crypto.ed25519.Signature</code> <code id="crypto-ed25519-Show_for_PublicKey">std.Show for crypto.ed25519.PublicKey</code> <code id="crypto-ed25519-Show_for_SecretKey">std.Show for crypto.ed25519.SecretKey</code> <code id="crypto-ed25519-Show_for_Signature">std.Show for crypto.ed25519.Signature</code> <code id="crypto-Eq_for_Error">std.Eq for crypto.Error</code> <code id="crypto-Hash_for_Error">std.Hash for crypto.Error</code> <code id="crypto-p256-Eq_for_PublicKey">std.Eq for crypto.p256.PublicKey</code> <code id="crypto-p256-Eq_for_Signature">std.Eq for crypto.p256.Signature</code> <code id="crypto-p256-Hash_for_PublicKey">std.Hash for crypto.p256.PublicKey</code> <code id="crypto-p256-Hash_for_Signature">std.Hash for crypto.p256.Signature</code> <code id="crypto-p256-Show_for_PublicKey">std.Show for crypto.p256.PublicKey</code> <code id="crypto-p256-Show_for_SecretKey">std.Show for crypto.p256.SecretKey</code> <code id="crypto-p256-Show_for_Signature">std.Show for crypto.p256.Signature</code> <code id="crypto-p384-Eq_for_PublicKey">std.Eq for crypto.p384.PublicKey</code> <code id="crypto-p384-Eq_for_Signature">std.Eq for crypto.p384.Signature</code> <code id="crypto-p384-Hash_for_PublicKey">std.Hash for crypto.p384.PublicKey</code> <code id="crypto-p384-Hash_for_Signature">std.Hash for crypto.p384.Signature</code> <code id="crypto-p384-Show_for_PublicKey">std.Show for crypto.p384.PublicKey</code> <code id="crypto-p384-Show_for_SecretKey">std.Show for crypto.p384.SecretKey</code> <code id="crypto-p384-Show_for_Signature">std.Show for crypto.p384.Signature</code> <code id="crypto-rsa-Eq_for_Digest">std.Eq for crypto.rsa.Digest</code> <code id="crypto-rsa-Eq_for_Padding">std.Eq for crypto.rsa.Padding</code> <code id="crypto-rsa-Eq_for_PublicKey">std.Eq for crypto.rsa.PublicKey</code> <code id="crypto-rsa-Hash_for_Digest">std.Hash for crypto.rsa.Digest</code> <code id="crypto-rsa-Hash_for_Padding">std.Hash for crypto.rsa.Padding</code> <code id="crypto-rsa-Hash_for_PublicKey">std.Hash for crypto.rsa.PublicKey</code> <code id="crypto-rsa-Show_for_Digest">std.Show for crypto.rsa.Digest</code> <code id="crypto-rsa-Show_for_Padding">std.Show for crypto.rsa.Padding</code> <code id="crypto-rsa-Show_for_PublicKey">std.Show for crypto.rsa.PublicKey</code> <code id="crypto-rsa-Show_for_SecretKey">std.Show for crypto.rsa.SecretKey</code> <code id="crypto-Show_for_Error">std.Show for crypto.Error</code></p>


## Files

| File | Items |
|---|---|
| [pkg/crypto/aes_gcm/lib.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/aes_gcm/lib.blood) | 11 |
| [pkg/crypto/argon2/lib.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/argon2/lib.blood) | 4 |
| [pkg/crypto/awslc/live.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/awslc/live.blood) | 1 |
| [pkg/crypto/awslc/sys.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/awslc/sys.blood) | 1 |
| [pkg/crypto/ed25519/lib.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/ed25519/lib.blood) | 15 |
| [pkg/crypto/hmac/lib.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/hmac/lib.blood) | 3 |
| [pkg/crypto/p256/lib.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/p256/lib.blood) | 14 |
| [pkg/crypto/p384/lib.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/p384/lib.blood) | 14 |
| [pkg/crypto/pbkdf2/lib.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/pbkdf2/lib.blood) | 2 |
| [pkg/crypto/rsa/lib.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/rsa/lib.blood) | 12 |
| [pkg/crypto/service.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/service.blood) | 22 |
| [pkg/crypto/unaudited.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/unaudited.blood) | 1 |

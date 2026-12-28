---
title: crypto
description: Early. Swappable `Crypto` service. 50 public items.
---

```sh
blood pkg add crypto
```

This page has the README from [pkg/crypto](https://github.com/anomalyco/blood/tree/v0.0.26/pkg/crypto) at v0.0.26, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

| Package | What it does |
|---|---|
| `crypto` | Early. Swappable `Crypto` service. |
| `crypto.openssl` | Early. Linux OpenSSL 3 `crypto.Crypto`. |

> [!WARNING]
> **EARLY PRE-ALPHA and UNAUDITED. Do not use in production.** APIs will change.

Capability-free, swappable cryptography interface (`caps: []`, no FFI) built around the shareable
`crypto.Crypto` service, flat `crypto.Error`, and the opt-in pure-Blood `crypto.Unaudited` layer.

## Wiring and capabilities

`crypto.Crypto` declares **no `default` layer** and is **not** included in `std.sys.Host`.
Callers must explicitly choose a backend at an entry point or test:

```blood show
provide { crypto.Unaudited } {
    let tag = crypto.hmac.sha256(b"key", b"message")?
}
```

`crypto.Unaudited` delegates to `std.crypto` and is strictly unaudited pure Blood, not for
production. Native or test backends implement `crypto.Crypto` directly and may report
`crypto.Error.Unsupported` (for example, when a backend lacks Argon2id) or `crypto.Error.Backend`.

`pkg/crypto` keeps `caps: []` (`test_caps: [.Scheduler]` is used only by its own concurrency test).
Key-generation helpers (`generate()`) and `Crypto.random_bytes` are intentionally omitted so
depending on `crypto` never pulls in `.Random`; callers obtain entropy from `std.sys.Random`, pass
the bytes to `from_bytes`, and wipe their temporary buffer.

`std.crypto` remains pure Blood for non-secret hashing (such as SHA-256, SHA-512, SHA-3, and
BLAKE2) and low-level primitives that do not need backend swapping.

## Sub-namespaces

| Namespace | Main items | Notes |
| --- | --- | --- |
| `crypto` | `Crypto`, `Unaudited`, `Error` | Shareable service, opt-in layer, flat error enum |
| `crypto.hmac` | `sha256`, `sha384`, `sha512` | RFC 2104 HMAC returning fixed-size arrays |
| `crypto.pbkdf2` | `sha256`, `sha256_into` | RFC 8018 PBKDF2-HMAC-SHA-256 |
| `crypto.argon2` | `Variant`, `Params`, `hash`, `hash_into` | RFC 9106 Argon2 (v0x13) |
| `crypto.ed25519` | `SecretKey`, `PublicKey`, `Signature` | RFC 8032; `SecretKey` is linear |
| `crypto.aes_gcm` | `Key`, `Nonce` | AES-128/256-GCM (96-bit nonce, 128-bit tag) |

`ed25519.SecretKey` and `aes_gcm.Key` are `linear`, store key material in a heap-boxed
`std.crypto.Secret<[u8; 32]>`, format as `"<REDACTED>"` via `std.Show`, and must be consumed with
`.wipe()`. `crypto.Error` carries no secret bytes or messages.

## Argon2 parameter types

`crypto.argon2.Params` and `crypto.argon2.Variant` are decoupled from `std.crypto.Argon2*` so
`crypto.Crypto` and native backends do not depend on `std.crypto`'s Argon2 types, and to avoid
`Argon2*` name stutter inside `crypto.argon2`. `Params {}` uses the RFC 9106 section 4
second-recommended defaults (`Argon2id`, 65,536 KiB, 3 iterations, 4 lanes). Callers accepting
untrusted `mem_kib`, `iterations`, or `out_len` must enforce their own upper bounds, and 32-bit
targets such as `wasm32` must stay within linear-memory limits.

## crypto.openssl

> [!WARNING]
> **EARLY PRE-ALPHA and UNAUDITED bindings.** APIs will change. Upstream OpenSSL `libcrypto` is
> maintained separately; these Blood bindings and `crypto_shim.c` are unaudited. This package loads
> OpenSSL's `default` provider and makes **no FIPS validation claim**.

Linux-only OpenSSL 3.0+ (`libcrypto`) backend for [`crypto.Crypto`](pkg-crypto) (`pkg/crypto`), exposing
`crypto.openssl.Sys` and `crypto.openssl.Live`.

### Platform and native dependency

- **Linux only:** `package.blood` defines only a `linux` `Link` entry compiling `crypto_shim.c`
  (`-std=c11 -Wall -Wextra -O2`) and linking `-lcrypto` (for example `libssl-dev` on Debian/Ubuntu,
  OpenSSL 3.0 or newer, built with `OPENSSL_THREADS`, enforced at compile time in
  `crypto_shim.c`). There are no `macos` or `windows` `Link` entries.
- **Capabilities and trust boundary:** `crypto.openssl` declares `caps: []` (all 10 `crypto.Crypto`
  operations are deterministic; `test_caps: [.Scheduler]` is used only by its own concurrency test),
  uses zero `std.Unsafe`, and restricts `ffi.symbols` to the 9 `blood_crypto_*` functions. All raw
  operations on `Sys` are `priv fn`. Linking this package executes trusted native C code from
  `crypto_shim.c` and `libcrypto` with host process privileges; Blood does not sandbox foreign code.

### Wiring

There is no `default` layer and no silent fallback to `crypto.Unaudited`. Opt in with
`allow_ffi: true` on the dependency edge (or a root `Grant` for transitive use):

```blood show
Package {
    name: "my_app"
    caps: []
    deps: [
        Dep { name: "crypto" },
        Dep { name: "crypto.openssl", allow_ffi: true },
    ]
}
```

Wire both `crypto.openssl.Sys` and `crypto.openssl.Live` at an authorized root (`main` or `test`):

```blood show
provide { crypto.openssl.Sys, crypto.openssl.Live } {
    let tag = crypto.hmac.sha256(b"key", b"message")?
}
```

### Context isolation and OpenSSL initialization

- **One-shot process-wide init:** creating a context calls
  `OPENSSL_init_crypto(OPENSSL_INIT_NO_LOAD_CONFIG, NULL)` before any other OpenSSL call so
  OpenSSL skips loading `OPENSSL_CONF` / default config files. Because OpenSSL's global
  initialization is one-shot per process, whichever component calls `OPENSSL_init_crypto` first
  determines global config loading for the whole process (if `Live` runs first, later callers in
  the same process will not trigger automatic default config loading; if another library already
  initialized OpenSSL, that earlier initialization stands).
- **Per-`provide` isolation:** each `provide` scope allocates its own `OSSL_LIB_CTX` (without
  calling `OSSL_LIB_CTX_load_config`), loads only the `default` provider, and pre-fetches `HMAC`,
  `PBKDF2`, `AES-128-GCM`, and `AES-256-GCM`. If context creation fails, `Live` does not trap;
  every OpenSSL-backed operation fails closed after input validation (`crypto.Error.Backend`, or
  `false` for `ed25519_verify`).
- **Concurrency and teardown:** `Live` holds the immutable, thread-safe context handle in an
  affine, non-copyable `std.sync.Atomic<u64>` with no per-call Blood-side lock, never lets it
  escape, and frees it once by `move` via `defer` when the `provide` scope exits. Because forked
  tasks borrow that state rather than copying it, the compiler rejects tasks that could outlive
  `provide` into an enclosing `scope` (such as returning a `Task` or calling `Task.cancel` without
  an inner `scope`). Every C call clears the OpenSSL error queue on entry and calls
  `ERR_clear_error()` followed by `OPENSSL_thread_stop_ex(libctx)` (which may acquire an internal
  OpenSSL lock) on every exit path so persistent worker threads (such as `std.tasks.PoolTasks`) do
  not retain per-thread state past `OSSL_LIB_CTX_free`.

### Operations and limits

| Operation | OpenSSL 3 API | Notes |
| --- | --- | --- |
| `hmac_sha{256,384,512}` | `EVP_MAC` (`HMAC`) | Empty key and data supported; key `<= INT_MAX` |
| `pbkdf2_sha256_into` | `EVP_KDF` (`PBKDF2`) | `PKCS5 = 1`; pass, salt, out `<= INT_MAX` |
| `argon2_hash_into` | None | Always fails `crypto.Error.Unsupported` |
| `ed25519_{public_key,sign,verify}` | `EVP_PKEY` / `EVP_Digest*` | See strictness table below |
| `aes_gcm_{seal,open}_into` | `EVP_CIPHER` (AES-GCM) | 12 B nonce, 16 B tag, `<= 1 GiB` chunks |

- **Argon2:** `argon2_hash_into` (and therefore `crypto.argon2.hash_into`, plus
  `crypto.argon2.hash` for valid output lengths) unconditionally fails with
  `crypto.Error.Unsupported` and leaves `out` untouched. OpenSSL 3.0.x lacks Argon2, and this
  package does not include a version-gated OpenSSL 3.2+ branch.
- **HMAC / PBKDF2 length limits:** OpenSSL 3.0's internal `HMAC_Init_ex` takes an `int` key length,
  and its `PBKDF2` implementation (called with `OSSL_KDF_PARAM_PKCS5 = 1`) narrows password, salt,
  and output lengths to `int` (`INT_MAX = 2_147_483_647` bytes on Linux). `live.blood` validates all
  four limits before calling `Sys`: HMAC keys, PBKDF2 passwords, and PBKDF2 salts above `INT_MAX`
  fail `crypto.Error.InputTooLong`, and PBKDF2 output lengths above `INT_MAX` (tighter than
  `std.crypto.PBKDF2_SHA256_MAX_LEN`) fail `crypto.Error.InvalidOutputLength`. `crypto_shim.c` keeps
  matching C-ABI safety guards and asserts `INT_MAX == 2147483647`.
- **AES-GCM error hygiene:** `live.blood` enforces 16/32-byte keys, `sealed.len() >= 16`, NIST
  SP 800-38D plaintext/ciphertext/AAD limits, and output-length overflow before touching `out`.
  Empty-plaintext opens never resize `out`. When `out.cap()` already fits the result, `live.blood`
  writes directly into `out`'s tail and on error wipes and truncates back via
  `std.Vec.truncate_zeroize` (alongside `OPENSSL_cleanse` in `crypto_shim.c`). When appending would
  grow `out`, `live.blood` stages into a private `Vec<u8>`, wiping it with
  `std.crypto.Wipe.wipe_in_place` on error (and after appending on success, or moving it directly
  into an empty zero-capacity `out`). Failures (`crypto.Error.AuthFailed` or `crypto.Error.Backend`)
  leave `out`'s length, contents, and capacity unchanged with zero unauthenticated plaintext
  exposed.
- **No FIPS claim:** this package loads only the `default` provider (never `fips`) and has not been
  evaluated or validated under FIPS 140.

### Ed25519 strictness vs `crypto.Unaudited`

`ed25519_verify` delegates directly to OpenSSL's `EVP_DigestVerify` and returns `true` strictly
when OpenSSL returns `1`. Observed on OpenSSL 3.0.13 (where `k = SHA-512(R || A || M) mod L` and
OpenSSL checks the cofactorless equation `S * B - k * A == R` by comparing the canonically encoded
left-hand side against `R`):

| Input class (equation-valid where noted) | `crypto.Unaudited` | `crypto.openssl.Live` (3.0.13) |
| --- | --- | --- |
| `S >= L` (`s + L`, `s + 2L`, `S = L` with `A = R = O`) | Rejects | Rejects |
| Non-canonical `R` (`y = p + 1`, or `y = 1` with sign bit `1`) | Rejects | Rejects |
| Cofactored-only (`8*S*B == 8*(R + k*A)`, `S*B != R + k*A`) | Rejects | Rejects |
| Non-canonical `A` with `y >= p` (`y = p`, `y = p + 1`) | Rejects | Accepts when `S*B == R + k*A` |
| Non-canonical `A`, `x = 0`, sign `1` (`y = 1`, `p - 1`) | Rejects | Accepts if `S*B == R + k*A` |
| Identity public key `A = O` (`R = O`, `S = 0`) | Rejects | Accepts |
| Small-order `A` (orders 2, 4, 8; `R = O`, `S = 0`) | Rejects | Accepts when `k mod ord(A) == 0` |
| Mixed-order `A` (order `2L`, `A = B + T2`) | Rejects | Accepts when `S*B == R + k*A` |

Callers that require canonical, non-identity, prime-order public keys across backends (for example
consensus or untrusted-key protocols) must validate public keys before calling `verify` or account
for OpenSSL's verification rules.

## API

Generated with `blood map` and `blood show` from blood 0.0.26. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="crypto-aes_gcm-Key"><a class="ref-name" href="#crypto-aes_gcm-Key">crypto.aes_gcm.Key</a><a class="ref-of" href="#of-crypto-aes_gcm-Key">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/aes_gcm/lib.blood#L12" target="_blank" rel="noopener" title="crypto.aes_gcm.Key on GitHub">pkg/crypto/aes_gcm/lib.blood ↗</a></div>

```blood sig
pub linear struct crypto.aes_gcm.Key
```

Linear AES-128-GCM (16-byte) or AES-256-GCM (32-byte) key.

Stores key material in a heap-boxed `std.crypto.Secret<[u8; 32]>`. Implicit copies and silent
drops are refused; consume every `Key` with `Key.wipe`. Formats as `"<REDACTED>"` via
`std.Show`. Never reuse a `Nonce` with the same `Key`.

<div class="ref-members" id="of-crypto-aes_gcm-Key">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="crypto-aes_gcm-Key-from_bytes" data-of="crypto.aes_gcm.Key"><a class="ref-name" href="#crypto-aes_gcm-Key-from_bytes">crypto.aes_gcm.Key.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/aes_gcm/lib.blood#L24" target="_blank" rel="noopener" title="crypto.aes_gcm.Key.from_bytes on GitHub">pkg/crypto/aes_gcm/lib.blood ↗</a></div>

```blood sig
pub fn crypto.aes_gcm.Key.from_bytes(bytes: [u8]) -> Key fails { crypto.Error }
```

Copies a 16-byte (AES-128) or 32-byte (AES-256) key slice directly into a heap-boxed linear
`Key` without an extra stack-array copy. Fails `crypto.Error.InvalidKeyLength` for any other
length. The caller remains responsible for wiping its own source buffer.

<div class="ref-item" id="crypto-aes_gcm-Key-open" data-of="crypto.aes_gcm.Key"><a class="ref-name" href="#crypto-aes_gcm-Key-open">crypto.aes_gcm.Key.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/aes_gcm/lib.blood#L83" target="_blank" rel="noopener" title="crypto.aes_gcm.Key.open on GitHub">pkg/crypto/aes_gcm/lib.blood ↗</a></div>

```blood sig
pub fn crypto.aes_gcm.Key.open(k: Key, nonce: Nonce, aad: [u8], sealed: [u8]) -> Vec<u8> needs { crypto.Crypto } fails { crypto.Error }
```

Opens `sealed` (`ciphertext || 16-byte tag`) with `aad` and `nonce` under `k`, returning the
authenticated plaintext in a new `Vec<u8>`. Wipes the output buffer on error.

<div class="ref-item" id="crypto-aes_gcm-Key-open_into" data-of="crypto.aes_gcm.Key"><a class="ref-name" href="#crypto-aes_gcm-Key-open_into">crypto.aes_gcm.Key.open_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/aes_gcm/lib.blood#L70" target="_blank" rel="noopener" title="crypto.aes_gcm.Key.open_into on GitHub">pkg/crypto/aes_gcm/lib.blood ↗</a></div>

```blood sig
pub fn crypto.aes_gcm.Key.open_into(k: Key, nonce: Nonce, aad: [u8], sealed: [u8], mut out: Vec<u8>) needs { crypto.Crypto } fails { crypto.Error }
```

Opens `sealed` (`ciphertext || 16-byte tag`) with `aad` and `nonce` under `k`, appending the
authenticated plaintext to `out`.

Fails `crypto.Error.AuthFailed` on tag mismatch or `sealed.len() < 16`, leaving `out` untouched
with zero unauthenticated plaintext exposed. Never reuse a `Nonce` with the same `Key`.

<div class="ref-item" id="crypto-aes_gcm-Key-seal" data-of="crypto.aes_gcm.Key"><a class="ref-name" href="#crypto-aes_gcm-Key-seal">crypto.aes_gcm.Key.seal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/aes_gcm/lib.blood#L52" target="_blank" rel="noopener" title="crypto.aes_gcm.Key.seal on GitHub">pkg/crypto/aes_gcm/lib.blood ↗</a></div>

```blood sig
pub fn crypto.aes_gcm.Key.seal(k: Key, nonce: Nonce, aad: [u8], plain: [u8]) -> Vec<u8> needs { crypto.Crypto } fails { crypto.Error }
```

Seals `plain` with `aad` and `nonce` under `k`, returning `ciphertext || 16-byte tag` in a new
`Vec<u8>`. Never reuse a `Nonce` with the same `Key`.

<div class="ref-item" id="crypto-aes_gcm-Key-seal_into" data-of="crypto.aes_gcm.Key"><a class="ref-name" href="#crypto-aes_gcm-Key-seal_into">crypto.aes_gcm.Key.seal_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/aes_gcm/lib.blood#L39" target="_blank" rel="noopener" title="crypto.aes_gcm.Key.seal_into on GitHub">pkg/crypto/aes_gcm/lib.blood ↗</a></div>

```blood sig
pub fn crypto.aes_gcm.Key.seal_into(k: Key, nonce: Nonce, aad: [u8], plain: [u8], mut out: Vec<u8>) needs { crypto.Crypto } fails { crypto.Error }
```

Seals `plain` with `aad` and `nonce` under `k`, appending `ciphertext || 16-byte tag` to `out`.

Leaves `out` untouched on error. Never reuse a `Nonce` with the same `Key`.

<div class="ref-item" id="crypto-aes_gcm-Key-wipe" data-of="crypto.aes_gcm.Key"><a class="ref-name" href="#crypto-aes_gcm-Key-wipe">crypto.aes_gcm.Key.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/aes_gcm/lib.blood#L97" target="_blank" rel="noopener" title="crypto.aes_gcm.Key.wipe on GitHub">pkg/crypto/aes_gcm/lib.blood ↗</a></div>

```blood sig
pub fn crypto.aes_gcm.Key.wipe(move k: Key)
```

Overwrites the stored key bytes in place with volatile zero stores and consumes `k`.

</div>

<div class="ref-item" id="crypto-aes_gcm-Nonce"><a class="ref-name" href="#crypto-aes_gcm-Nonce">crypto.aes_gcm.Nonce</a><a class="ref-of" href="#of-crypto-aes_gcm-Nonce">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/aes_gcm/lib.blood#L104" target="_blank" rel="noopener" title="crypto.aes_gcm.Nonce on GitHub">pkg/crypto/aes_gcm/lib.blood ↗</a></div>

```blood sig
pub struct crypto.aes_gcm.Nonce
```

12-byte (96-bit) AES-GCM nonce. Never reuse a `Nonce` with the same `Key`.

<div class="ref-members" id="of-crypto-aes_gcm-Nonce">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="crypto-aes_gcm-Nonce-from_bytes" data-of="crypto.aes_gcm.Nonce"><a class="ref-name" href="#crypto-aes_gcm-Nonce-from_bytes">crypto.aes_gcm.Nonce.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/aes_gcm/lib.blood#L116" target="_blank" rel="noopener" title="crypto.aes_gcm.Nonce.from_bytes on GitHub">pkg/crypto/aes_gcm/lib.blood ↗</a></div>

```blood sig
pub fn crypto.aes_gcm.Nonce.from_bytes(bytes: [u8]) -> Nonce fails { crypto.Error }
```

Copies a 12-byte slice into a `Nonce`, failing `crypto.Error.InvalidNonceLength` when
`bytes.len() != 12`.

<div class="ref-item" id="crypto-aes_gcm-Nonce-new" data-of="crypto.aes_gcm.Nonce"><a class="ref-name" href="#crypto-aes_gcm-Nonce-new">crypto.aes_gcm.Nonce.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/aes_gcm/lib.blood#L110" target="_blank" rel="noopener" title="crypto.aes_gcm.Nonce.new on GitHub">pkg/crypto/aes_gcm/lib.blood ↗</a></div>

```blood sig
pub fn crypto.aes_gcm.Nonce.new(bytes: [u8; 12]) -> Nonce
```

Wraps a 12-byte nonce array.

<div class="ref-item" id="crypto-aes_gcm-Nonce-to_bytes" data-of="crypto.aes_gcm.Nonce"><a class="ref-name" href="#crypto-aes_gcm-Nonce-to_bytes">crypto.aes_gcm.Nonce.to_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/aes_gcm/lib.blood#L125" target="_blank" rel="noopener" title="crypto.aes_gcm.Nonce.to_bytes on GitHub">pkg/crypto/aes_gcm/lib.blood ↗</a></div>

```blood sig
pub fn crypto.aes_gcm.Nonce.to_bytes(nonce: Nonce) -> [u8; 12]
```

Returns the 12 nonce bytes.

</div>

<div class="ref-item" id="crypto-argon2-Params"><a class="ref-name" href="#crypto-argon2-Params">crypto.argon2.Params</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/argon2/lib.blood#L32" target="_blank" rel="noopener" title="crypto.argon2.Params on GitHub">pkg/crypto/argon2/lib.blood ↗</a></div>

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

<div class="ref-item" id="crypto-ed25519-PublicKey"><a class="ref-name" href="#crypto-ed25519-PublicKey">crypto.ed25519.PublicKey</a><a class="ref-of" href="#of-crypto-ed25519-PublicKey">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/ed25519/lib.blood#L70" target="_blank" rel="noopener" title="crypto.ed25519.PublicKey on GitHub">pkg/crypto/ed25519/lib.blood ↗</a></div>

```blood sig
pub struct crypto.ed25519.PublicKey
```

32-byte RFC 8032 Ed25519 public key encoding.

Construction checks length only, not curve validity; `PublicKey.verify` validates the key and
fails closed to `false`.

<div class="ref-members" id="of-crypto-ed25519-PublicKey">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="crypto-ed25519-PublicKey-from_bytes" data-of="crypto.ed25519.PublicKey"><a class="ref-name" href="#crypto-ed25519-PublicKey-from_bytes">crypto.ed25519.PublicKey.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/ed25519/lib.blood#L82" target="_blank" rel="noopener" title="crypto.ed25519.PublicKey.from_bytes on GitHub">pkg/crypto/ed25519/lib.blood ↗</a></div>

```blood sig
pub fn crypto.ed25519.PublicKey.from_bytes(bytes: [u8]) -> PublicKey fails { crypto.Error }
```

Copies a 32-byte slice into a `PublicKey`, failing `crypto.Error.InvalidKeyLength` when
`bytes.len() != 32`. Checks length only, not curve validity.

<div class="ref-item" id="crypto-ed25519-PublicKey-new" data-of="crypto.ed25519.PublicKey"><a class="ref-name" href="#crypto-ed25519-PublicKey-new">crypto.ed25519.PublicKey.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/ed25519/lib.blood#L76" target="_blank" rel="noopener" title="crypto.ed25519.PublicKey.new on GitHub">pkg/crypto/ed25519/lib.blood ↗</a></div>

```blood sig
pub fn crypto.ed25519.PublicKey.new(bytes: [u8; 32]) -> PublicKey
```

Wraps a 32-byte public key array. Checks length only (via the type), not curve validity.

<div class="ref-item" id="crypto-ed25519-PublicKey-to_bytes" data-of="crypto.ed25519.PublicKey"><a class="ref-name" href="#crypto-ed25519-PublicKey-to_bytes">crypto.ed25519.PublicKey.to_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/ed25519/lib.blood#L91" target="_blank" rel="noopener" title="crypto.ed25519.PublicKey.to_bytes on GitHub">pkg/crypto/ed25519/lib.blood ↗</a></div>

```blood sig
pub fn crypto.ed25519.PublicKey.to_bytes(pk: PublicKey) -> [u8; 32]
```

Returns the 32 encoded public key bytes.

<div class="ref-item" id="crypto-ed25519-PublicKey-verify" data-of="crypto.ed25519.PublicKey"><a class="ref-name" href="#crypto-ed25519-PublicKey-verify">crypto.ed25519.PublicKey.verify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/ed25519/lib.blood#L98" target="_blank" rel="noopener" title="crypto.ed25519.PublicKey.verify on GitHub">pkg/crypto/ed25519/lib.blood ↗</a></div>

```blood sig
pub fn crypto.ed25519.PublicKey.verify(pk: PublicKey, message: [u8], signature: Signature) -> bool needs { crypto.Crypto }
```

Verifies `signature` over `message` under `pk`, checking curve validity and failing closed to
`false` on an invalid key, invalid signature, or backend error.

</div>

<div class="ref-item" id="crypto-ed25519-SecretKey"><a class="ref-name" href="#crypto-ed25519-SecretKey">crypto.ed25519.SecretKey</a><a class="ref-of" href="#of-crypto-ed25519-SecretKey">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/ed25519/lib.blood#L12" target="_blank" rel="noopener" title="crypto.ed25519.SecretKey on GitHub">pkg/crypto/ed25519/lib.blood ↗</a></div>

```blood sig
pub linear struct crypto.ed25519.SecretKey
```

Linear 32-byte RFC 8032 Ed25519 secret seed.

Stores the seed in a heap-boxed `std.crypto.Secret<[u8; 32]>`. Implicit copies and silent drops
are refused; consume every `SecretKey` with `SecretKey.wipe`. Formats as `"<REDACTED>"` via
`std.Show`.

<div class="ref-members" id="of-crypto-ed25519-SecretKey">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="crypto-ed25519-SecretKey-from_bytes" data-of="crypto.ed25519.SecretKey"><a class="ref-name" href="#crypto-ed25519-SecretKey-from_bytes">crypto.ed25519.SecretKey.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/ed25519/lib.blood#L36" target="_blank" rel="noopener" title="crypto.ed25519.SecretKey.from_bytes on GitHub">pkg/crypto/ed25519/lib.blood ↗</a></div>

```blood sig
pub fn crypto.ed25519.SecretKey.from_bytes(bytes: [u8]) -> SecretKey fails { crypto.Error }
```

Copies a 32-byte Ed25519 seed slice directly into a heap-boxed linear `SecretKey` without an
extra stack-array copy. Fails `crypto.Error.InvalidKeyLength` when `bytes.len() != 32`.

The caller remains responsible for wiping its own source buffer.

<div class="ref-item" id="crypto-ed25519-SecretKey-new" data-of="crypto.ed25519.SecretKey"><a class="ref-name" href="#crypto-ed25519-SecretKey-new">crypto.ed25519.SecretKey.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/ed25519/lib.blood#L25" target="_blank" rel="noopener" title="crypto.ed25519.SecretKey.new on GitHub">pkg/crypto/ed25519/lib.blood ↗</a></div>

```blood sig
pub fn crypto.ed25519.SecretKey.new(seed: [u8; 32]) -> SecretKey
```

Wraps a 32-byte Ed25519 `seed` in a linear `SecretKey`.

Like `std.crypto.Secret.new`, taking a fixed-size array by value does not erase the caller's
copy; the caller is responsible for wiping its own stack copy of `seed` (for example with
`std.mem.volatile_zero`). Prefer `SecretKey.from_bytes` when reading from a borrowed slice.

<div class="ref-item" id="crypto-ed25519-SecretKey-public_key" data-of="crypto.ed25519.SecretKey"><a class="ref-name" href="#crypto-ed25519-SecretKey-public_key">crypto.ed25519.SecretKey.public_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/ed25519/lib.blood#L46" target="_blank" rel="noopener" title="crypto.ed25519.SecretKey.public_key on GitHub">pkg/crypto/ed25519/lib.blood ↗</a></div>

```blood sig
pub fn crypto.ed25519.SecretKey.public_key(sk: SecretKey) -> PublicKey needs { crypto.Crypto } fails { crypto.Error }
```

Derives the Ed25519 `PublicKey` for `sk` without copying the seed onto the stack.

<div class="ref-item" id="crypto-ed25519-SecretKey-sign" data-of="crypto.ed25519.SecretKey"><a class="ref-name" href="#crypto-ed25519-SecretKey-sign">crypto.ed25519.SecretKey.sign</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/ed25519/lib.blood#L53" target="_blank" rel="noopener" title="crypto.ed25519.SecretKey.sign on GitHub">pkg/crypto/ed25519/lib.blood ↗</a></div>

```blood sig
pub fn crypto.ed25519.SecretKey.sign(sk: SecretKey, message: [u8]) -> Signature needs { crypto.Crypto } fails { crypto.Error }
```

Deterministically signs `message` with `sk` without copying the seed onto the stack.

<div class="ref-item" id="crypto-ed25519-SecretKey-wipe" data-of="crypto.ed25519.SecretKey"><a class="ref-name" href="#crypto-ed25519-SecretKey-wipe">crypto.ed25519.SecretKey.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/ed25519/lib.blood#L60" target="_blank" rel="noopener" title="crypto.ed25519.SecretKey.wipe on GitHub">pkg/crypto/ed25519/lib.blood ↗</a></div>

```blood sig
pub fn crypto.ed25519.SecretKey.wipe(move sk: SecretKey)
```

Overwrites the stored seed in place with volatile zero stores and consumes `sk`.

</div>

<div class="ref-item" id="crypto-ed25519-Signature"><a class="ref-name" href="#crypto-ed25519-Signature">crypto.ed25519.Signature</a><a class="ref-of" href="#of-crypto-ed25519-Signature">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/ed25519/lib.blood#L110" target="_blank" rel="noopener" title="crypto.ed25519.Signature on GitHub">pkg/crypto/ed25519/lib.blood ↗</a></div>

```blood sig
pub struct crypto.ed25519.Signature
```

64-byte RFC 8032 Ed25519 signature encoding (`R || S`).

Construction checks length only, not canonical encoding or scalar bounds.

<div class="ref-members" id="of-crypto-ed25519-Signature">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="crypto-ed25519-Signature-from_bytes" data-of="crypto.ed25519.Signature"><a class="ref-name" href="#crypto-ed25519-Signature-from_bytes">crypto.ed25519.Signature.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/ed25519/lib.blood#L122" target="_blank" rel="noopener" title="crypto.ed25519.Signature.from_bytes on GitHub">pkg/crypto/ed25519/lib.blood ↗</a></div>

```blood sig
pub fn crypto.ed25519.Signature.from_bytes(bytes: [u8]) -> Signature fails { crypto.Error }
```

Copies a 64-byte slice into a `Signature`, failing `crypto.Error.InvalidSignatureLength` when
`bytes.len() != 64`. Checks length only, not encoding validity.

<div class="ref-item" id="crypto-ed25519-Signature-new" data-of="crypto.ed25519.Signature"><a class="ref-name" href="#crypto-ed25519-Signature-new">crypto.ed25519.Signature.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/ed25519/lib.blood#L116" target="_blank" rel="noopener" title="crypto.ed25519.Signature.new on GitHub">pkg/crypto/ed25519/lib.blood ↗</a></div>

```blood sig
pub fn crypto.ed25519.Signature.new(bytes: [u8; 64]) -> Signature
```

Wraps a 64-byte signature array. Checks length only (via the type), not encoding validity.

<div class="ref-item" id="crypto-ed25519-Signature-to_bytes" data-of="crypto.ed25519.Signature"><a class="ref-name" href="#crypto-ed25519-Signature-to_bytes">crypto.ed25519.Signature.to_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/ed25519/lib.blood#L131" target="_blank" rel="noopener" title="crypto.ed25519.Signature.to_bytes on GitHub">pkg/crypto/ed25519/lib.blood ↗</a></div>

```blood sig
pub fn crypto.ed25519.Signature.to_bytes(signature: Signature) -> [u8; 64]
```

Returns the 64 encoded signature bytes.

</div>


## Enums

<div class="ref-item" id="crypto-argon2-Variant"><a class="ref-name" href="#crypto-argon2-Variant">crypto.argon2.Variant</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/argon2/lib.blood#L12" target="_blank" rel="noopener" title="crypto.argon2.Variant on GitHub">pkg/crypto/argon2/lib.blood ↗</a></div>

```blood sig
pub enum crypto.argon2.Variant { Argon2d, Argon2i, Argon2id }
```

Argon2 variant identifier (RFC 9106 section 3.1).

- `Argon2d`: Data-dependent memory indexing (`y = 0`).
- `Argon2i`: Data-independent memory indexing (`y = 1`).
- `Argon2id`: Hybrid indexing (`y = 2`); recommended default for password hashing (RFC 9106 section 4).

<div class="ref-item" id="crypto-Error"><a class="ref-name" href="#crypto-Error">crypto.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/service.blood#L16" target="_blank" rel="noopener" title="crypto.Error on GitHub">pkg/crypto/service.blood ↗</a></div>

```blood sig
pub enum crypto.Error { AuthFailed, InputTooLong, InvalidKeyLength, InvalidNonceLength, InvalidSignatureLength, InvalidOutputLength, InvalidParams, Unsupported, Backend }
```

Failure reported by `crypto.Crypto` operations and `pkg/crypto` constructors.

Variants carry no payloads so secret material and backend diagnostics cannot leak through error
values.

- `AuthFailed`: AEAD authentication tag mismatch or truncated sealed input (shorter than 16 bytes).
- `InputTooLong`: Input (plaintext, ciphertext, AAD, password, or salt) exceeds the algorithm's length limit.
- `InvalidKeyLength`: Key or seed byte length does not match the algorithm's accepted sizes.
- `InvalidNonceLength`: Nonce byte length is not 12 bytes.
- `InvalidSignatureLength`: Signature byte length is not 64 bytes.
- `InvalidOutputLength`: Requested derived-output length is outside the algorithm's accepted range.
- `InvalidParams`: Algorithm parameters (or minimum salt length) are invalid.
- `Unsupported`: The active backend does not implement the requested operation or variant (for example, a native backend lacking Argon2id).
- `Backend`: The active backend reported an internal or native-library failure.


## Services

<div class="ref-item" id="crypto-Crypto"><a class="ref-name" href="#crypto-Crypto">crypto.Crypto</a><a class="ref-of" href="#of-crypto-Crypto">10 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/service.blood#L43" target="_blank" rel="noopener" title="crypto.Crypto on GitHub">pkg/crypto/service.blood ↗</a></div>

```blood sig
pub shareable service crypto.Crypto
```

Shareable cryptographic backend service with no `default` layer (not in `std.sys.Host`).

Callers opt into a concrete implementation explicitly via `provide` (for example,
`provide { crypto.Unaudited }`). Prefer the typed wrappers under `crypto.hmac`,
`crypto.pbkdf2`, `crypto.argon2`, `crypto.ed25519`, and `crypto.aes_gcm`.

<div class="ref-members" id="of-crypto-Crypto">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="crypto-Crypto-aes_gcm_open_into" data-of="crypto.Crypto"><a class="ref-name" href="#crypto-Crypto-aes_gcm_open_into">crypto.Crypto.aes_gcm_open_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/service.blood#L121" target="_blank" rel="noopener" title="crypto.Crypto.aes_gcm_open_into on GitHub">pkg/crypto/service.blood ↗</a></div>

```blood sig
fn crypto.Crypto.aes_gcm_open_into(key: [u8], nonce: [u8; 12], aad: [u8], sealed: [u8], mut out: std.Vec<u8>) fails { Error }
```

Opens `sealed` (`ciphertext || 16-byte tag`) with NIST SP 800-38D AES-GCM and appends the
authenticated plaintext to `out`.

Accepts a 16- or 32-byte `key` (otherwise fails `Error.InvalidKeyLength`), fails
`Error.InputTooLong` past NIST SP 800-38D ciphertext or AAD limits, and fails
`Error.AuthFailed` on tag mismatch or `sealed.len() < 16`. Leaves `out` untouched on error
with zero unauthenticated plaintext exposed. Never reuse a `nonce` with the same `key`.

<div class="ref-item" id="crypto-Crypto-aes_gcm_seal_into" data-of="crypto.Crypto"><a class="ref-name" href="#crypto-Crypto-aes_gcm_seal_into">crypto.Crypto.aes_gcm_seal_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/service.blood#L106" target="_blank" rel="noopener" title="crypto.Crypto.aes_gcm_seal_into on GitHub">pkg/crypto/service.blood ↗</a></div>

```blood sig
fn crypto.Crypto.aes_gcm_seal_into(key: [u8], nonce: [u8; 12], aad: [u8], plain: [u8], mut out: std.Vec<u8>) fails { Error }
```

Seals `plain` with NIST SP 800-38D AES-GCM and appends `ciphertext || 16-byte tag` to
`out`.

Accepts a 16- or 32-byte `key` (otherwise fails `Error.InvalidKeyLength`) and fails
`Error.InputTooLong` past NIST SP 800-38D plaintext or AAD limits. Leaves `out` untouched
on error. Never reuse a `nonce` with the same `key`: one repeat breaks confidentiality and
authenticity.

<div class="ref-item" id="crypto-Crypto-argon2_hash_into" data-of="crypto.Crypto"><a class="ref-name" href="#crypto-Crypto-argon2_hash_into">crypto.Crypto.argon2_hash_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/service.blood#L70" target="_blank" rel="noopener" title="crypto.Crypto.argon2_hash_into on GitHub">pkg/crypto/service.blood ↗</a></div>

```blood sig
fn crypto.Crypto.argon2_hash_into(password: [u8], salt: [u8], params: crypto.argon2.Params, mut out: [u8]) fails { Error }
```

Derives `out.len()` bytes of RFC 9106 Argon2 (version `0x13`) with empty secret and empty
associated data into `out`.

Fails `Error.InvalidParams` on invalid cost parameters or a salt shorter than 8 bytes,
`Error.InputTooLong` when `password` or `salt` exceeds `2^32 - 1` bytes, and
`Error.InvalidOutputLength` when `out.len()` is outside `4..=2^32 - 1`.

<div class="ref-item" id="crypto-Crypto-ed25519_public_key" data-of="crypto.Crypto"><a class="ref-name" href="#crypto-Crypto-ed25519_public_key">crypto.Crypto.ed25519_public_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/service.blood#L82" target="_blank" rel="noopener" title="crypto.Crypto.ed25519_public_key on GitHub">pkg/crypto/service.blood ↗</a></div>

```blood sig
fn crypto.Crypto.ed25519_public_key(seed: [u8]) -> [u8; 32] fails { Error }
```

Derives the 32-byte RFC 8032 Ed25519 public key from a 32-byte secret `seed`.

Takes `seed: [u8]` rather than `[u8; 32]` so `std.crypto.Secret<[u8; 32]>.expose_bytes()`
does not copy the seed onto the stack. Fails `Error.InvalidKeyLength` when
`seed.len() != 32`.

<div class="ref-item" id="crypto-Crypto-ed25519_sign" data-of="crypto.Crypto"><a class="ref-name" href="#crypto-Crypto-ed25519_sign">crypto.Crypto.ed25519_sign</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/service.blood#L89" target="_blank" rel="noopener" title="crypto.Crypto.ed25519_sign on GitHub">pkg/crypto/service.blood ↗</a></div>

```blood sig
fn crypto.Crypto.ed25519_sign(seed: [u8], message: [u8]) -> [u8; 64] fails { Error }
```

Deterministically signs `message` with a 32-byte RFC 8032 Ed25519 secret `seed`.

Takes `seed: [u8]` rather than `[u8; 32]` so `std.crypto.Secret<[u8; 32]>.expose_bytes()`
does not copy the seed onto the stack. Fails `Error.InvalidKeyLength` when
`seed.len() != 32`.

<div class="ref-item" id="crypto-Crypto-ed25519_verify" data-of="crypto.Crypto"><a class="ref-name" href="#crypto-Crypto-ed25519_verify">crypto.Crypto.ed25519_verify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/service.blood#L97" target="_blank" rel="noopener" title="crypto.Crypto.ed25519_verify on GitHub">pkg/crypto/service.blood ↗</a></div>

```blood sig
fn crypto.Crypto.ed25519_verify(public_key: [u8; 32], message: [u8], signature: [u8; 64]) -> bool
```

Verifies an RFC 8032 Ed25519 `signature` over `message` under `public_key`.

Fails closed to `false` on an invalid public key, invalid signature, or backend error.
For strictness parity across backends, `crypto.Unaudited` enforces canonical point
encodings, `S < L`, and a non-identity prime-order public key; other backends should match
RFC 8032 strictness (and document any difference on small-order or non-canonical inputs).

<div class="ref-item" id="crypto-Crypto-hmac_sha256" data-of="crypto.Crypto"><a class="ref-name" href="#crypto-Crypto-hmac_sha256">crypto.Crypto.hmac_sha256</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/service.blood#L45" target="_blank" rel="noopener" title="crypto.Crypto.hmac_sha256 on GitHub">pkg/crypto/service.blood ↗</a></div>

```blood sig
fn crypto.Crypto.hmac_sha256(key: [u8], data: [u8]) -> [u8; 32] fails { Error }
```

Computes the 32-byte RFC 2104 HMAC-SHA-256 tag of `data` under `key`.

<div class="ref-item" id="crypto-Crypto-hmac_sha384" data-of="crypto.Crypto"><a class="ref-name" href="#crypto-Crypto-hmac_sha384">crypto.Crypto.hmac_sha384</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/service.blood#L48" target="_blank" rel="noopener" title="crypto.Crypto.hmac_sha384 on GitHub">pkg/crypto/service.blood ↗</a></div>

```blood sig
fn crypto.Crypto.hmac_sha384(key: [u8], data: [u8]) -> [u8; 48] fails { Error }
```

Computes the 48-byte RFC 2104 HMAC-SHA-384 tag of `data` under `key`.

<div class="ref-item" id="crypto-Crypto-hmac_sha512" data-of="crypto.Crypto"><a class="ref-name" href="#crypto-Crypto-hmac_sha512">crypto.Crypto.hmac_sha512</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/service.blood#L51" target="_blank" rel="noopener" title="crypto.Crypto.hmac_sha512 on GitHub">pkg/crypto/service.blood ↗</a></div>

```blood sig
fn crypto.Crypto.hmac_sha512(key: [u8], data: [u8]) -> [u8; 64] fails { Error }
```

Computes the 64-byte RFC 2104 HMAC-SHA-512 tag of `data` under `key`.

<div class="ref-item" id="crypto-Crypto-pbkdf2_sha256_into" data-of="crypto.Crypto"><a class="ref-name" href="#crypto-Crypto-pbkdf2_sha256_into">crypto.Crypto.pbkdf2_sha256_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/service.blood#L57" target="_blank" rel="noopener" title="crypto.Crypto.pbkdf2_sha256_into on GitHub">pkg/crypto/service.blood ↗</a></div>

```blood sig
fn crypto.Crypto.pbkdf2_sha256_into(password: [u8], salt: [u8], iterations: u32, mut out: [u8]) fails { Error }
```

Derives `out.len()` bytes of RFC 8018 section 5.2 PBKDF2-HMAC-SHA-256 into `out`.

Fails `Error.InvalidParams` when `iterations == 0`, and `Error.InvalidOutputLength` when
`out.len() == 0` or `out.len() > (2^32 - 1) * 32`.

</div>

<div class="ref-item" id="crypto-openssl-Sys"><a class="ref-name" href="#crypto-openssl-Sys">crypto.openssl.Sys</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/openssl/sys.blood#L47" target="_blank" rel="noopener" title="crypto.openssl.Sys on GitHub">pkg/crypto/openssl/sys.blood ↗</a></div>

```blood sig
pub shareable extern service crypto.openssl.Sys
```

Narrow `extern service` binding the exact 9 `blood_crypto_*` C symbols from `crypto_shim.c`.

All operations are private to `crypto.openssl`. Wire
`provide { crypto.openssl.Sys, crypto.openssl.Live }` at an authorized root on Linux with
`allow_ffi: true` on the dependency edge.


## Layers

<div class="ref-item" id="crypto-openssl-Live"><a class="ref-name" href="#crypto-openssl-Live">crypto.openssl.Live</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/openssl/live.blood#L232" target="_blank" rel="noopener" title="crypto.openssl.Live on GitHub">pkg/crypto/openssl/live.blood ↗</a></div>

```blood sig
pub layer crypto.openssl.Live: crypto.Crypto needs { Sys }
```

Linux-only OpenSSL 3.0+ (`libcrypto`) layer implementing `crypto.Crypto`.

Wire explicitly at a root with `provide { crypto.openssl.Sys, crypto.openssl.Live }`. There is
no `default` layer and no fallback to `crypto.Unaudited`. Loads only OpenSSL's `default`
provider in an isolated per-`provide` `OSSL_LIB_CTX` and makes no FIPS validation claim.

- **Initialization:** calls `OPENSSL_init_crypto(OPENSSL_INIT_NO_LOAD_CONFIG, NULL)` (one-shot
  per process). If context creation fails, `Live` does not trap; every OpenSSL-backed operation
  fails closed with `crypto.Error.Backend` after input validation (`ed25519_verify` returns
  `false`).
- **Concurrency and teardown:** `Live` holds the immutable, thread-safe context handle in a
  non-copyable `std.sync.Atomic<u64>` with no per-call Blood-side lock (OpenSSL's
  `OPENSSL_thread_stop_ex` may acquire an internal OpenSSL lock), never lets it escape, and
  consumes it once via `defer` when the `provide` scope exits. Forked tasks borrow that state
  rather than copying it, so the compiler rejects tasks that could outlive `provide` into an
  outer `scope`.
- **Length limits:** because OpenSSL 3.0 narrows these lengths to C `int` (`2_147_483_647` bytes
  on Linux), HMAC keys, PBKDF2 passwords, and PBKDF2 salts above `INT_MAX` fail with
  `crypto.Error.InputTooLong`, and PBKDF2 outputs above `INT_MAX` (tighter than
  `std.crypto.PBKDF2_SHA256_MAX_LEN`) fail with `crypto.Error.InvalidOutputLength`.
- **Argon2:** `argon2_hash_into` unconditionally fails with `crypto.Error.Unsupported` and
  leaves `out` untouched because OpenSSL 3.0.x does not provide Argon2.
- **Ed25519 strictness:** `ed25519_verify` delegates directly to OpenSSL and rejects `S >= L`,
  non-canonical `R`, and cofactored-only signatures, but on OpenSSL 3.0 it accepts
  non-canonical, identity, small-order, and mixed-order public keys when the cofactorless
  equation holds (unlike `crypto.Unaudited`; see `README.md`).

<div class="ref-item" id="crypto-Unaudited"><a class="ref-name" href="#crypto-Unaudited">crypto.Unaudited</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/unaudited.blood#L54" target="_blank" rel="noopener" title="crypto.Unaudited on GitHub">pkg/crypto/unaudited.blood ↗</a></div>

```blood sig
pub layer crypto.Unaudited: Crypto
```

Unaudited pure-Blood `Crypto` layer backed by `std.crypto`.

**Not for production.** Stateless and capability-free (`needs {}`); callers must opt in
explicitly with `provide { crypto.Unaudited }`.


## Functions

<div class="ref-item" id="crypto-argon2-hash"><a class="ref-name" href="#crypto-argon2-hash">crypto.argon2.hash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/argon2/lib.blood#L63" target="_blank" rel="noopener" title="crypto.argon2.hash on GitHub">pkg/crypto/argon2/lib.blood ↗</a></div>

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

<div class="ref-item" id="crypto-argon2-hash_into"><a class="ref-name" href="#crypto-argon2-hash_into">crypto.argon2.hash_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/argon2/lib.blood#L46" target="_blank" rel="noopener" title="crypto.argon2.hash_into on GitHub">pkg/crypto/argon2/lib.blood ↗</a></div>

```blood sig
pub fn crypto.argon2.hash_into(password: [u8], salt: [u8], params: Params, mut out: [u8]) needs { crypto.Crypto } fails { crypto.Error }
```

Derives `out.len()` bytes of RFC 9106 Argon2 (version `0x13`) with empty secret and associated
data directly into `out`.

<div class="ref-item" id="crypto-hmac-sha256"><a class="ref-name" href="#crypto-hmac-sha256">crypto.hmac.sha256</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/hmac/lib.blood#L11" target="_blank" rel="noopener" title="crypto.hmac.sha256 on GitHub">pkg/crypto/hmac/lib.blood ↗</a></div>

```blood sig
pub fn crypto.hmac.sha256(key: [u8], data: [u8]) -> [u8; 32] needs { crypto.Crypto } fails { crypto.Error }
```

Computes the 32-byte RFC 2104 HMAC-SHA-256 tag of `data` under `key`.

<div class="ref-item" id="crypto-hmac-sha384"><a class="ref-name" href="#crypto-hmac-sha384">crypto.hmac.sha384</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/hmac/lib.blood#L17" target="_blank" rel="noopener" title="crypto.hmac.sha384 on GitHub">pkg/crypto/hmac/lib.blood ↗</a></div>

```blood sig
pub fn crypto.hmac.sha384(key: [u8], data: [u8]) -> [u8; 48] needs { crypto.Crypto } fails { crypto.Error }
```

Computes the 48-byte RFC 2104 HMAC-SHA-384 tag of `data` under `key`.

<div class="ref-item" id="crypto-hmac-sha512"><a class="ref-name" href="#crypto-hmac-sha512">crypto.hmac.sha512</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/hmac/lib.blood#L23" target="_blank" rel="noopener" title="crypto.hmac.sha512 on GitHub">pkg/crypto/hmac/lib.blood ↗</a></div>

```blood sig
pub fn crypto.hmac.sha512(key: [u8], data: [u8]) -> [u8; 64] needs { crypto.Crypto } fails { crypto.Error }
```

Computes the 64-byte RFC 2104 HMAC-SHA-512 tag of `data` under `key`.

<div class="ref-item" id="crypto-pbkdf2-sha256"><a class="ref-name" href="#crypto-pbkdf2-sha256">crypto.pbkdf2.sha256</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/pbkdf2/lib.blood#L29" target="_blank" rel="noopener" title="crypto.pbkdf2.sha256 on GitHub">pkg/crypto/pbkdf2/lib.blood ↗</a></div>

```blood sig
pub fn crypto.pbkdf2.sha256(password: [u8], salt: [u8], iterations: u32, out_len: u64) -> Vec<u8> needs { crypto.Crypto } fails { crypto.Error }
```

Derives `out_len` bytes of PBKDF2-HMAC-SHA-256 into a newly allocated `Vec<u8>`.

Checks `1 <= out_len <= std.crypto.PBKDF2_SHA256_MAX_LEN` before allocating, delegates
`iterations` validation to `crypto.Crypto.pbkdf2_sha256_into`, and wipes the output buffer on
error. Callers accepting untrusted `iterations` or `out_len` must enforce their own
application-level upper bounds (and stay within address-space limits on 32-bit targets such as
`wasm32`).

<div class="ref-item" id="crypto-pbkdf2-sha256_into"><a class="ref-name" href="#crypto-pbkdf2-sha256_into">crypto.pbkdf2.sha256_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/pbkdf2/lib.blood#L13" target="_blank" rel="noopener" title="crypto.pbkdf2.sha256_into on GitHub">pkg/crypto/pbkdf2/lib.blood ↗</a></div>

```blood sig
pub fn crypto.pbkdf2.sha256_into(password: [u8], salt: [u8], iterations: u32, mut out: [u8]) needs { crypto.Crypto } fails { crypto.Error }
```

Derives `out.len()` bytes of PBKDF2-HMAC-SHA-256 directly into `out`.

Fails `crypto.Error.InvalidParams` when `iterations == 0`, and
`crypto.Error.InvalidOutputLength` when `out.len() == 0` or exceeds
`std.crypto.PBKDF2_SHA256_MAX_LEN` (`(2^32 - 1) * 32`).


## Trait implementations

<p class="ref-impls"><code id="crypto-aes_gcm-Eq_for_Nonce">std.Eq for crypto.aes_gcm.Nonce</code> <code id="crypto-aes_gcm-Hash_for_Nonce">std.Hash for crypto.aes_gcm.Nonce</code> <code id="crypto-aes_gcm-Show_for_Key">std.Show for crypto.aes_gcm.Key</code> <code id="crypto-aes_gcm-Show_for_Nonce">std.Show for crypto.aes_gcm.Nonce</code> <code id="crypto-argon2-Eq_for_Params">std.Eq for crypto.argon2.Params</code> <code id="crypto-argon2-Eq_for_Variant">std.Eq for crypto.argon2.Variant</code> <code id="crypto-argon2-Show_for_Params">std.Show for crypto.argon2.Params</code> <code id="crypto-argon2-Show_for_Variant">std.Show for crypto.argon2.Variant</code> <code id="crypto-ed25519-Eq_for_PublicKey">std.Eq for crypto.ed25519.PublicKey</code> <code id="crypto-ed25519-Eq_for_Signature">std.Eq for crypto.ed25519.Signature</code> <code id="crypto-ed25519-Hash_for_PublicKey">std.Hash for crypto.ed25519.PublicKey</code> <code id="crypto-ed25519-Hash_for_Signature">std.Hash for crypto.ed25519.Signature</code> <code id="crypto-ed25519-Show_for_PublicKey">std.Show for crypto.ed25519.PublicKey</code> <code id="crypto-ed25519-Show_for_SecretKey">std.Show for crypto.ed25519.SecretKey</code> <code id="crypto-ed25519-Show_for_Signature">std.Show for crypto.ed25519.Signature</code> <code id="crypto-Eq_for_Error">std.Eq for crypto.Error</code> <code id="crypto-Hash_for_Error">std.Hash for crypto.Error</code> <code id="crypto-Show_for_Error">std.Show for crypto.Error</code></p>


## Files

| File | Items |
|---|---|
| [pkg/crypto/aes_gcm/lib.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/aes_gcm/lib.blood) | 11 |
| [pkg/crypto/argon2/lib.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/argon2/lib.blood) | 4 |
| [pkg/crypto/ed25519/lib.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/ed25519/lib.blood) | 15 |
| [pkg/crypto/hmac/lib.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/hmac/lib.blood) | 3 |
| [pkg/crypto/openssl/live.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/openssl/live.blood) | 1 |
| [pkg/crypto/openssl/sys.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/openssl/sys.blood) | 1 |
| [pkg/crypto/pbkdf2/lib.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/pbkdf2/lib.blood) | 2 |
| [pkg/crypto/service.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/service.blood) | 12 |
| [pkg/crypto/unaudited.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/crypto/unaudited.blood) | 1 |

---
title: secp256k1
description: Early. ECDSA verification and key recovery, through `libsecp256k1`. 40 public items.
---

```sh
blood pkg add secp256k1
```

This page has the README from [pkg/secp256k1](https://github.com/anomalyco/blood/tree/v0.0.26/pkg/secp256k1) at v0.0.26, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

> [!WARNING]
> **The Blood `pkg/secp256k1` bindings are early pre-alpha and unaudited. Do not use them in production.** APIs will change. Upstream `bitcoin-core/secp256k1` is maintained and reviewed separately (see upstream for its review status); these Blood bindings and wrappers have not yet been independently audited.

Narrow trusted Blood bindings to bitcoin-core [`libsecp256k1`](https://github.com/bitcoin-core/secp256k1) (`namespace secp256k1`) for:

- **Public key handling:** decoding compressed (33-byte), uncompressed (65-byte), and general SEC1 public keys; canonical compressed and uncompressed serialization; canonical equality and lexicographic ordering (`PublicKey.equals`, `PublicKey.compare`).
- **ECDSA verification & normalization:** compact (64-byte) and strict ASN.1 DER signature decoding/serialization, lower-S normalization, and strict lower-S ECDSA verification (`std.crypto.SignatureCheck`).
- **ECDSA public key recovery:** recoverable signature decoding/serialization (`RecoveryId` in `0..=3`), conversion to standard signatures (`RecoverableSignature.to_signature`), and signer public key recovery (`secp256k1_ecdsa_recover`).

`PublicKey`, `Signature`, and `RecoverableSignature` retain `libsecp256k1`'s parsed opaque structs directly (`64`, `64`, and `65` bytes) so repeated `verify`, `recover`, `normalized`, and serialization calls avoid re-parsing or recomputing field square roots.

This package is strictly curve-level secp256k1 + ECDSA. It does **not** include Ethereum/EVM address derivation, Keccak hashing, or Ethereum `v = 27/28`/EIP-155 encoding.

## Native dependency setup (`libsecp256k1`)

`pkg/secp256k1/package.blood` links `libsecp256k1` (`linux`/`macos`: `secp256k1`, `windows`: `libsecp256k1`) with zero bundled C sources and zero headers required at compile time. The linked library must be built with the **ECDSA recovery module enabled** (`-DSECP256K1_ENABLE_MODULE_RECOVERY=ON` with CMake, or `--enable-module-recovery` with Autotools).

### Local / temporary build (no global install)

Build static `libsecp256k1.a` in a temporary directory and pass it to the linker via `LIBRARY_PATH`:

```sh
SECP_DIR="/tmp/secp256k1-build"
git clone --depth 1 --branch v0.7.1 https://github.com/bitcoin-core/secp256k1.git "$SECP_DIR/src"
cmake -S "$SECP_DIR/src" -B "$SECP_DIR/build" \
  -DCMAKE_INSTALL_PREFIX="$SECP_DIR/prefix" \
  -DCMAKE_BUILD_TYPE=Release \
  -DBUILD_SHARED_LIBS=OFF \
  -DSECP256K1_ENABLE_MODULE_RECOVERY=ON \
  -DSECP256K1_BUILD_TESTS=OFF \
  -DSECP256K1_BUILD_EXHAUSTIVE_TESTS=OFF \
  -DSECP256K1_BUILD_BENCHMARK=OFF \
  -DSECP256K1_BUILD_EXAMPLES=OFF
cmake --build "$SECP_DIR/build" -j
cmake --install "$SECP_DIR/build"

# Type-check, lint, and run tests against an isolated store DB:
blood --db /tmp/blood-secp256k1-db check pkg/secp256k1/
blood --db /tmp/blood-secp256k1-db lint pkg/secp256k1/
LIBRARY_PATH="$SECP_DIR/prefix/lib" blood --db /tmp/blood-secp256k1-db test pkg/secp256k1/
```

If you build a shared library (`-DBUILD_SHARED_LIBS=ON`) instead of a static archive, also pass `DYLD_LIBRARY_PATH="$SECP_DIR/prefix/lib"` on macOS or `LD_LIBRARY_PATH="$SECP_DIR/prefix/lib"` on Linux at runtime.

### System install (optional)

If your OS package manager provides `libsecp256k1` (with `secp256k1_ecdsa_recover` enabled) in standard linker search paths (`/usr/lib`, `/usr/local/lib`, or via `LIBRARY_PATH=/opt/homebrew/lib` on Apple Silicon macOS), no extra build step is needed beyond having `libsecp256k1.a` or `libsecp256k1.{so,dylib}` reachable by the linker. On Windows (MSVC — `cl.exe`, `clang-cl`, or `vcpkg`), place `libsecp256k1.lib` (and `libsecp256k1-<soversion>.dll`, e.g. `libsecp256k1-6.dll` for `v0.7.x`, if shared) on `LIB` / `PATH`.

## Using `pkg/secp256k1` from another package

Downstream packages must opt into native FFI explicitly on their dependency edge: `Dep { name: "secp256k1", allow_ffi: true }`. A non-external root package that wires `provide { secp256k1.Native }` directly in its root `main` (matching `pkg.entry`) or a root `test` body needs only that direct ordinary dependency grant and no `ffi: Ffi {}` block. That waiver does not cover plain helpers, nested closures or tasks, `test_deps`, transitive dependencies (which may also need a root `Grant`), non-root or external packages, secondary `main`s, or `@export`/`@c_fn` functions. Adding `ffi: Ffi {}` does not by itself authorize a plain helper or nested closure/task to originate `provide { secp256k1.Native }` — instead, declare `needs { secp256k1.Native }` on helpers and provide it at the root outside the call or worker callback. Avoid adding an unnecessary `ffi: Ffi {}` block in the direct-root case, since it grants broader root FFI authority (such as the root's own FFI, `std.os.Libc`, and eligibility to provide `std.Unsafe` in a local non-external root; see `docs/blood-defaults.md`) than the `allow_ffi: true` dependency edge alone.

```blood show
Package {
    name: "my_app"
    deps: [Dep { name: "secp256k1", allow_ffi: true }]
}
```

```blood show
provide { secp256k1.Native } {
    let ctx = secp256k1.Context.open()?
    defer ctx.close()

    let key = secp256k1.PublicKey.decode(ctx, key_bytes)?
    let msg = secp256k1.Message.from_bytes(digest32)?
    let sig = secp256k1.Signature.decode_compact(ctx, sig_bytes)?
    if ctx.verify(msg, sig, key) is std.crypto.SignatureCheck.Valid {
        // signature is valid and lower-S
    }
}
```

## Interoperability and error behavior

- **SEC1 public key formats:** `PublicKey.decode` accepts compressed (33 bytes, `0x02`/`0x03`), uncompressed (65 bytes, `0x04`), and parity-checked hybrid (65 bytes, `0x06`/`0x07`) encodings matching `libsecp256k1`. Use `PublicKey.decode_compressed` or `PublicKey.decode_uncompressed` to require a single canonical wire format and reject hybrid keys.
- **Strict DER parsing and clamping:** `Signature.decode_der` delegates to `secp256k1_ecdsa_signature_parse_der`, rejecting BER and non-canonical DER syntax (non-minimal lengths, extra `0x00`/`0xFF` integer padding, indefinite lengths, wrong tags, trailing bytes) with `Error.InvalidSignature`. Matching `libsecp256k1`, syntactically valid strict DER with negative integers, integers `>= n`, or components exceeding 32 significant bytes is accepted with each offending component independently clamped to `0` (such signatures always return `SignatureCheck.Invalid` from `Context.verify`).
- **Unnormalized external signatures (e.g. OpenSSL):** Libraries such as OpenSSL produce ECDSA signatures with either low-S or high-S. `Context.verify` rejects high-S signatures strictly; call `Signature.normalized` before `Context.verify` only when your protocol explicitly permits malleable signatures.
- **Message digest reduction:** Matching SEC 1 and `libsecp256k1`, `Context.verify` and `Context.recover` reduce the 32-byte big-endian `Message` digest modulo the curve order `n` (so digests `>= n` behave identically to `digest mod n`).
- **In-process vs. wire portability:** `PublicKey`, `Signature`, and `RecoverableSignature` may be reused across distinct `Context` instances within the same process, but their internal bytes are opaque and not portable across processes, platforms, or `libsecp256k1` versions. Serialize with `to_compressed`, `to_uncompressed`, `to_compact`, or `to_der` for storage or network interchange.
- **Error mapping:**
  - `Error.ContextInitFailed` — `secp256k1_context_create` returned `NULL`.
  - `Error.InvalidLength` — input slice length did not match the expected fixed size (`32`, `33`, `64`, `65`, or non-empty for DER).
  - `Error.InvalidPublicKey` — invalid SEC1 prefix, field coordinate `>= p`, point at infinity, hybrid parity mismatch, or off-curve point.
  - `Error.InvalidSignature` — compact scalar `>= n` or malformed/non-canonical ASN.1 DER syntax.
  - `Error.InvalidRecoveryId` — raw recovery ID outside `0..=3`.
  - `Error.RecoveryFailed` — recovery failed (`R == 0`, `S == 0`, `R >= p - n` with `Id2`/`Id3`, or no curve point for the signature).

## Trust boundaries and safety notes

- **Trusted native code (`allow_ffi: true`):** `libsecp256k1` runs as native C code in the same process; Blood's capability system does not sandbox foreign C libraries. `pkg/secp256k1` declares `caps: []` (no ambient OS capabilities), uses zero `std.Unsafe`, and restricts `ffi.symbols` to the exact 14 C symbols required for context management, public key parsing/serialization, ECDSA signature parsing/serialization/normalization/verification, and ECDSA recovery. No secret-key, signing, RNG, or callback-mutation symbols are bound.
- **No illegal-argument aborts from safe callers:** `libsecp256k1` invokes its default aborting illegal-argument callback if passed `NULL` pointers, invalid flags, undersized buffers, or recovery IDs outside `0..=3`. Every public wrapper in `pkg/secp256k1` validates slice lengths (`> 0` / exact fixed lengths), `RecoveryId` variants (`Id0..Id3`), and buffer capacities before calling C, and uses a `linear` `Context` handle so contexts cannot be used after destruction or double-freed.
- **Thread safety:** `Native` is `shareable` because `Context.close` consumes `move ctx` exclusively while every verification, parsing, serialization, and recovery call takes a read-only `const secp256k1_context *`, which `libsecp256k1` guarantees is safe for concurrent use across threads. `Context` itself is a `linear` handle and not `std.Shareable`: concurrent read-only use is allowed through concrete scoped worker borrows such as a `std.tasks.par_map` callback, not through `std.Shareable`-bounded APIs.
- **Pre-hashed digests:** `Message` holds a 32-byte digest. Callers are responsible for hashing application data with a cryptographic hash function (e.g. `std.crypto.sha256`) before verifying or recovering.
- **Malleability (low-S vs. high-S):** `Context.verify` enforces `libsecp256k1`'s strict lower-S rule and rejects high-S signatures as `SignatureCheck.Invalid`. Matching `libsecp256k1`, `Context.recover` recovers keys from both lower-S and high-S signatures; callers that require non-malleable recovery should inspect `signature.to_signature(ctx).normalized(ctx).was_high_s`.
- **Target support:** Requires a native `libsecp256k1` archive/shared library for the target platform. Auto-linking covers Linux, macOS, and Windows (MSVC) only; other targets (including `android-arm64`, Apple app `--staticlib` targets, and `wasm32-*` with a prebuilt archive) do not auto-link `libsecp256k1` because Blood's `Ffi` manifest schema does not yet declare a separate non-Windows fallback. Pure WebAssembly builds without a linked `libsecp256k1` object are not supported.

## API

Generated with `blood map` and `blood show` from blood 0.0.26. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="secp256k1-Context"><a class="ref-name" href="#secp256k1-Context">secp256k1.Context</a><a class="ref-of" href="#of-secp256k1-Context">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/ffi.blood#L38" target="_blank" rel="noopener" title="secp256k1.Context on GitHub">pkg/secp256k1/ffi.blood ↗</a></div>

```blood sig
pub linear struct secp256k1.Context
```

Opaque linear handle owning a dynamically allocated `secp256k1_context *`.

Open with `Context.open` and release once with `Context.close` (typically via
`defer ctx.close()`). A single `Context` can be reused across arbitrarily many key parsing,
verification, and recovery calls. `Context` is `linear` and not `std.Shareable`: concurrent
read-only use is allowed through concrete scoped worker borrows such as a `std.tasks.par_map`
callback, not through `std.Shareable`-bounded APIs.

<div class="ref-members" id="of-secp256k1-Context">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="secp256k1-Context-close" data-of="secp256k1.Context"><a class="ref-name" href="#secp256k1-Context-close">secp256k1.Context.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L200" target="_blank" rel="noopener" title="secp256k1.Context.close on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub fn secp256k1.Context.close(move ctx: Context) needs { Native }
```

Destroy a `libsecp256k1` context opened with `Context.open`.

<div class="ref-item" id="secp256k1-Context-open" data-of="secp256k1.Context"><a class="ref-name" href="#secp256k1-Context-open">secp256k1.Context.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L192" target="_blank" rel="noopener" title="secp256k1.Context.open on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub fn secp256k1.Context.open() -> Context needs { Native } fails { Error }
```

Open a new `libsecp256k1` verification/recovery context.

Release the returned linear `Context` once with `Context.close`.

<div class="ref-item" id="secp256k1-Context-recover" data-of="secp256k1.Context"><a class="ref-name" href="#secp256k1-Context-recover">secp256k1.Context.recover</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L431" target="_blank" rel="noopener" title="secp256k1.Context.recover on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub fn secp256k1.Context.recover(ctx: Context, message: Message, signature: RecoverableSignature) -> PublicKey needs { Native } fails { Error }
```

Recover the signer's `PublicKey` from a 32-byte pre-hashed `Message` and
`RecoverableSignature` via `secp256k1_ecdsa_recover`.

Fails `Error.RecoveryFailed` if recovery fails (for example `R == 0`, `S == 0`, `R >= p - n`
with `Id2`/`Id3`, or no valid curve point exists for the signature). Note that, matching
`libsecp256k1`, recovery accepts both lower-S and high-S signatures; normalize and check
`was_high_s` on `signature.to_signature(ctx).normalized(ctx)` if your protocol forbids high-S.

<div class="ref-item" id="secp256k1-Context-verify" data-of="secp256k1.Context"><a class="ref-name" href="#secp256k1-Context-verify">secp256k1.Context.verify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L414" target="_blank" rel="noopener" title="secp256k1.Context.verify on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub fn secp256k1.Context.verify(ctx: Context, message: Message, signature: Signature, key: PublicKey) -> std.crypto.SignatureCheck needs { Native }
```

Verify an ECDSA signature against a 32-byte pre-hashed `Message` and `PublicKey`.

Enforces strict lower-S non-malleability via `secp256k1_ecdsa_verify`: high-S signatures and
signatures with `R == 0` or `S == 0` return `std.crypto.SignatureCheck.Invalid`. The 32-byte
big-endian digest in `message` is reduced modulo the secp256k1 group order `n`.

</div>

<div class="ref-item" id="secp256k1-Message"><a class="ref-name" href="#secp256k1-Message">secp256k1.Message</a><a class="ref-of" href="#of-secp256k1-Message">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L70" target="_blank" rel="noopener" title="secp256k1.Message on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub struct secp256k1.Message
```

32-byte pre-hashed message digest for ECDSA verification and public key recovery.

Callers must hash application messages with a cryptographic hash function (for example
`std.crypto.sha256`) before constructing a `Message`; verifying raw unhashed digests allows
existential forgery. Matching SEC 1 and `libsecp256k1`, `Context.verify` and
`Context.recover` interpret the 32-byte big-endian digest modulo the curve order `n`.

<div class="ref-members" id="of-secp256k1-Message">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="secp256k1-Message-from_array" data-of="secp256k1.Message"><a class="ref-name" href="#secp256k1-Message-from_array">secp256k1.Message.from_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L83" target="_blank" rel="noopener" title="secp256k1.Message.from_array on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub fn secp256k1.Message.from_array(bytes: [u8; 32]) -> Message
```

Construct a `Message` from a fixed 32-byte digest array.

<div class="ref-item" id="secp256k1-Message-from_bytes" data-of="secp256k1.Message"><a class="ref-name" href="#secp256k1-Message-from_bytes">secp256k1.Message.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L75" target="_blank" rel="noopener" title="secp256k1.Message.from_bytes on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub fn secp256k1.Message.from_bytes(bytes: [u8]) -> Message fails { Error }
```

Construct a `Message` from a 32-byte slice, failing `Error.InvalidLength` if `bytes.len != 32`.

<div class="ref-item" id="secp256k1-Message-to_bytes" data-of="secp256k1.Message"><a class="ref-name" href="#secp256k1-Message-to_bytes">secp256k1.Message.to_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L88" target="_blank" rel="noopener" title="secp256k1.Message.to_bytes on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub fn secp256k1.Message.to_bytes(msg: Message) -> [u8; 32]
```

Return the 32 digest bytes of `msg`.

</div>

<div class="ref-item" id="secp256k1-NormalizedSignature"><a class="ref-name" href="#secp256k1-NormalizedSignature">secp256k1.NormalizedSignature</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L168" target="_blank" rel="noopener" title="secp256k1.NormalizedSignature on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub struct secp256k1.NormalizedSignature { signature: Signature, was_high_s: bool }
```

Result of normalizing an ECDSA signature to lower-S form (``Signature.normalized``).

Deliberately non-`Copy` because its representation exceeds 64 bytes; parameters borrow by default
and `.clone()` creates an independent copy when needed.

- `signature: Signature`: Signature in canonical lower-S form (`S <= floor(n / 2)`).
- `was_high_s: bool`: `true` when the input signature had high-S and was negated modulo `n`; `false` if already lower-S.

<div class="ref-item" id="secp256k1-PublicKey"><a class="ref-name" href="#secp256k1-PublicKey">secp256k1.PublicKey</a><a class="ref-of" href="#of-secp256k1-PublicKey">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L141" target="_blank" rel="noopener" title="secp256k1.PublicKey on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub struct secp256k1.PublicKey
```

Validated non-infinity public key on secp256k1, holding `libsecp256k1`'s opaque 64-byte
`secp256k1_pubkey` representation directly so verification and serialization avoid repeated
curve-point decompression.

Construction is sealed to this package and always validates point decoding and curve membership
through `libsecp256k1`. Values may be reused across distinct `Context` instances within the
same process, but their internal bytes are opaque and not portable across processes, platforms,
or `libsecp256k1` versions. Per `secp256k1.h`, compare keys via `PublicKey.equals` or
`PublicKey.compare`, or serialize with `PublicKey.to_compressed` / `PublicKey.to_uncompressed`.

<div class="ref-members" id="of-secp256k1-PublicKey">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="secp256k1-PublicKey-compare" data-of="secp256k1.PublicKey"><a class="ref-name" href="#secp256k1-PublicKey-compare">secp256k1.PublicKey.compare</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L271" target="_blank" rel="noopener" title="secp256k1.PublicKey.compare on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub fn secp256k1.PublicKey.compare(a: PublicKey, b: PublicKey, ctx: Context) -> std.Ordering needs { Native }
```

Compare two public keys in canonical lexicographic order of their 33-byte SEC1 compressed
serialization (matching `secp256k1_ec_pubkey_cmp`).

<div class="ref-item" id="secp256k1-PublicKey-decode" data-of="secp256k1.PublicKey"><a class="ref-name" href="#secp256k1-PublicKey-decode">secp256k1.PublicKey.decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L221" target="_blank" rel="noopener" title="secp256k1.PublicKey.decode on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub fn secp256k1.PublicKey.decode(ctx: Context, bytes: [u8]) -> PublicKey needs { Native } fails { Error }
```

Decode a SEC1-encoded secp256k1 public key in any format supported by `libsecp256k1`:
compressed (33 bytes, `0x02`/`0x03`), uncompressed (65 bytes, `0x04`), or hybrid (65 bytes,
`0x06`/`0x07` with matching y-parity).

Fails `Error.InvalidLength` if `bytes.len` is neither 33 nor 65, and `Error.InvalidPublicKey`
if the encoding or curve point is invalid.

<div class="ref-item" id="secp256k1-PublicKey-decode_compressed" data-of="secp256k1.PublicKey"><a class="ref-name" href="#secp256k1-PublicKey-decode_compressed">secp256k1.PublicKey.decode_compressed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L229" target="_blank" rel="noopener" title="secp256k1.PublicKey.decode_compressed on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub fn secp256k1.PublicKey.decode_compressed(ctx: Context, bytes: [u8]) -> PublicKey needs { Native } fails { Error }
```

Decode a strict 33-byte SEC1 compressed public key (`0x02` or `0x03` prefix).

<div class="ref-item" id="secp256k1-PublicKey-decode_uncompressed" data-of="secp256k1.PublicKey"><a class="ref-name" href="#secp256k1-PublicKey-decode_uncompressed">secp256k1.PublicKey.decode_uncompressed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L241" target="_blank" rel="noopener" title="secp256k1.PublicKey.decode_uncompressed on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub fn secp256k1.PublicKey.decode_uncompressed(ctx: Context, bytes: [u8]) -> PublicKey needs { Native } fails { Error }
```

Decode a strict 65-byte SEC1 uncompressed public key (`0x04` prefix; rejects hybrid `0x06`/`0x07`).

<div class="ref-item" id="secp256k1-PublicKey-equals" data-of="secp256k1.PublicKey"><a class="ref-name" href="#secp256k1-PublicKey-equals">secp256k1.PublicKey.equals</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L282" target="_blank" rel="noopener" title="secp256k1.PublicKey.equals on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub fn secp256k1.PublicKey.equals(a: PublicKey, b: PublicKey, ctx: Context) -> bool needs { Native }
```

Return `true` if `a` and `b` represent the same secp256k1 public key point.

<div class="ref-item" id="secp256k1-PublicKey-to_compressed" data-of="secp256k1.PublicKey"><a class="ref-name" href="#secp256k1-PublicKey-to_compressed">secp256k1.PublicKey.to_compressed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L252" target="_blank" rel="noopener" title="secp256k1.PublicKey.to_compressed on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub fn secp256k1.PublicKey.to_compressed(key: PublicKey, ctx: Context) -> [u8; 33] needs { Native }
```

Serialize `key` to its canonical 33-byte SEC1 compressed encoding (`0x02`/`0x03 || X`).

<div class="ref-item" id="secp256k1-PublicKey-to_uncompressed" data-of="secp256k1.PublicKey"><a class="ref-name" href="#secp256k1-PublicKey-to_uncompressed">secp256k1.PublicKey.to_uncompressed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L261" target="_blank" rel="noopener" title="secp256k1.PublicKey.to_uncompressed on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub fn secp256k1.PublicKey.to_uncompressed(key: PublicKey, ctx: Context) -> [u8; 65] needs { Native }
```

Serialize `key` to its 65-byte SEC1 uncompressed encoding (`0x04 || X || Y`).

</div>

<div class="ref-item" id="secp256k1-RecoverableSignature"><a class="ref-name" href="#secp256k1-RecoverableSignature">secp256k1.RecoverableSignature</a><a class="ref-of" href="#of-secp256k1-RecoverableSignature">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L184" target="_blank" rel="noopener" title="secp256k1.RecoverableSignature on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub struct secp256k1.RecoverableSignature
```

Parsed recoverable secp256k1 ECDSA signature holding `libsecp256k1`'s opaque 65-byte
`secp256k1_ecdsa_recoverable_signature` plus its validated `RecoveryId`.

Per `secp256k1_recovery.h`, identical recoverable signatures (including recoverability) are
guaranteed to have identical internal representation, so `std.Eq` and `std.Hash` are canonical.
Deliberately non-`Copy` because its representation exceeds 64 bytes; use `.clone()` when an
independent copy is needed.

<div class="ref-members" id="of-secp256k1-RecoverableSignature">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="secp256k1-RecoverableSignature-decode_compact" data-of="secp256k1.RecoverableSignature"><a class="ref-name" href="#secp256k1-RecoverableSignature-decode_compact">secp256k1.RecoverableSignature.decode_compact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L367" target="_blank" rel="noopener" title="secp256k1.RecoverableSignature.decode_compact on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub fn secp256k1.RecoverableSignature.decode_compact(ctx: Context, bytes: [u8], recovery_id: RecoveryId) -> RecoverableSignature needs { Native } fails { Error }
```

Decode a recoverable ECDSA signature from a 64-byte compact `R || S` slice and a validated
`RecoveryId` (`0..=3`).

Fails `Error.InvalidLength` if `bytes.len != 64`, and `Error.InvalidSignature` if `R >= n` or
`S >= n`.

<div class="ref-item" id="secp256k1-RecoverableSignature-recovery_id" data-of="secp256k1.RecoverableSignature"><a class="ref-name" href="#secp256k1-RecoverableSignature-recovery_id">secp256k1.RecoverableSignature.recovery_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L392" target="_blank" rel="noopener" title="secp256k1.RecoverableSignature.recovery_id on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub fn secp256k1.RecoverableSignature.recovery_id(sig: RecoverableSignature) -> RecoveryId
```

Return the `RecoveryId` (`0..=3`) attached to `sig`.

<div class="ref-item" id="secp256k1-RecoverableSignature-to_compact" data-of="secp256k1.RecoverableSignature"><a class="ref-name" href="#secp256k1-RecoverableSignature-to_compact">secp256k1.RecoverableSignature.to_compact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L383" target="_blank" rel="noopener" title="secp256k1.RecoverableSignature.to_compact on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub fn secp256k1.RecoverableSignature.to_compact(sig: RecoverableSignature, ctx: Context) -> [u8; 64] needs { Native }
```

Serialize `sig` to its 64-byte compact encoding (`R || S`, big-endian).

<div class="ref-item" id="secp256k1-RecoverableSignature-to_signature" data-of="secp256k1.RecoverableSignature"><a class="ref-name" href="#secp256k1-RecoverableSignature-to_signature">secp256k1.RecoverableSignature.to_signature</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L402" target="_blank" rel="noopener" title="secp256k1.RecoverableSignature.to_signature on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub fn secp256k1.RecoverableSignature.to_signature(sig: RecoverableSignature, ctx: Context) -> Signature needs { Native }
```

Drop the recovery identifier and convert `sig` to a standard `Signature` via
`secp256k1_ecdsa_recoverable_signature_convert`.

Matching `libsecp256k1`, a recoverable signature that passes `Context.recover` is not
guaranteed to be lower-S; call `Signature.normalized` if normalization is required before
`Context.verify`.

</div>

<div class="ref-item" id="secp256k1-Signature"><a class="ref-name" href="#secp256k1-Signature">secp256k1.Signature</a><a class="ref-of" href="#of-secp256k1-Signature">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L160" target="_blank" rel="noopener" title="secp256k1.Signature on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub struct secp256k1.Signature
```

Parsed secp256k1 ECDSA signature holding `libsecp256k1`'s opaque 64-byte
`secp256k1_ecdsa_signature` representation directly.

Note that, matching `libsecp256k1`, parsing permits `R == 0` or `S == 0`. Strict DER
components are clamped independently: a negative integer, an integer `>= n` (including
`== n` and `> n`), or a component with more than 32 significant bytes is accepted with only
that component set to `0` (for example, a 40-byte strict DER encoding with a
33-significant-byte component and `1` clamps only the wide component). Component width is not
equivalent to total encoding length: any strict two-integer DER encoding longer than 72 bytes
has at least one out-of-range component that is clamped, and 72 bytes is also the maximum
serialized DER length (`SIGNATURE_DER_MAX_LEN`). Distinct invalid DER inputs can therefore
collapse to the same signature under `Signature.equals` and `Signature.to_compact`. Any
signature with `R == 0` or `S == 0` is guaranteed to return `SignatureCheck.Invalid` from
`Context.verify`. Compare signatures via `Signature.equals` or `Signature.to_compact`.

<div class="ref-members" id="of-secp256k1-Signature">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="secp256k1-Signature-decode_compact" data-of="secp256k1.Signature"><a class="ref-name" href="#secp256k1-Signature-decode_compact">secp256k1.Signature.decode_compact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L290" target="_blank" rel="noopener" title="secp256k1.Signature.decode_compact on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub fn secp256k1.Signature.decode_compact(ctx: Context, bytes: [u8]) -> Signature needs { Native } fails { Error }
```

Decode a 64-byte compact ECDSA signature (`R || S`, big-endian).

Fails `Error.InvalidLength` if `bytes.len != 64`, and `Error.InvalidSignature` if `R >= n` or
`S >= n`.

<div class="ref-item" id="secp256k1-Signature-decode_der" data-of="secp256k1.Signature"><a class="ref-name" href="#secp256k1-Signature-decode_der">secp256k1.Signature.decode_der</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L310" target="_blank" rel="noopener" title="secp256k1.Signature.decode_der on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub fn secp256k1.Signature.decode_der(ctx: Context, bytes: [u8]) -> Signature needs { Native } fails { Error }
```

Decode a strict ASN.1 DER-encoded ECDSA signature via `secp256k1_ecdsa_signature_parse_der`.

Fails `Error.InvalidLength` on empty input and `Error.InvalidSignature` on malformed or
non-canonical DER syntax. Matching `libsecp256k1`, syntactically valid strict DER with a
negative integer, an integer `>= n` (including `== n` and `> n`), or a component with more
than 32 significant bytes is accepted and clamps each offending component independently to
`0` instead of failing; any strict two-integer DER encoding longer than 72 bytes necessarily
has at least one such component (72 bytes is also the maximum serialized DER length). See
`Signature`.

<div class="ref-item" id="secp256k1-Signature-equals" data-of="secp256k1.Signature"><a class="ref-name" href="#secp256k1-Signature-equals">secp256k1.Signature.equals</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L330" target="_blank" rel="noopener" title="secp256k1.Signature.equals on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub fn secp256k1.Signature.equals(a: Signature, b: Signature, ctx: Context) -> bool needs { Native }
```

Return `true` if `a` and `b` have identical canonical compact `(R, S)` encodings.

<div class="ref-item" id="secp256k1-Signature-normalized" data-of="secp256k1.Signature"><a class="ref-name" href="#secp256k1-Signature-normalized">secp256k1.Signature.normalized</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L356" target="_blank" rel="noopener" title="secp256k1.Signature.normalized on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub fn secp256k1.Signature.normalized(sig: Signature, ctx: Context) -> NormalizedSignature needs { Native }
```

Normalize `sig` to canonical lower-S form (`S <= floor(n / 2)`), reporting whether the input
had high-S via `NormalizedSignature.was_high_s`.

`Context.verify` enforces lower-S strictly; call `normalized` before `verify` only when a
protocol explicitly requires accepting malleable high-S signatures.

<div class="ref-item" id="secp256k1-Signature-to_compact" data-of="secp256k1.Signature"><a class="ref-name" href="#secp256k1-Signature-to_compact">secp256k1.Signature.to_compact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L322" target="_blank" rel="noopener" title="secp256k1.Signature.to_compact on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub fn secp256k1.Signature.to_compact(sig: Signature, ctx: Context) -> [u8; 64] needs { Native }
```

Serialize `sig` to its canonical 64-byte compact encoding (`R || S`, big-endian).

<div class="ref-item" id="secp256k1-Signature-to_der" data-of="secp256k1.Signature"><a class="ref-name" href="#secp256k1-Signature-to_der">secp256k1.Signature.to_der</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L340" target="_blank" rel="noopener" title="secp256k1.Signature.to_der on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub fn secp256k1.Signature.to_der(sig: Signature, ctx: Context) -> Vec<u8> needs { Native }
```

Serialize `sig` to strict ASN.1 DER format (at most `SIGNATURE_DER_MAX_LEN` = 72 bytes).

</div>


## Enums

<div class="ref-item" id="secp256k1-Error"><a class="ref-name" href="#secp256k1-Error">secp256k1.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L48" target="_blank" rel="noopener" title="secp256k1.Error on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub enum secp256k1.Error { ContextInitFailed, InvalidLength, InvalidPublicKey, InvalidSignature, InvalidRecoveryId, RecoveryFailed }
```

Errors returned by `pkg/secp256k1` parsing, initialization, and recovery operations.

- `ContextInitFailed`: `secp256k1_context_create` returned `NULL`.
- `InvalidLength`: Input byte slice had an unexpected length for the requested representation.
- `InvalidPublicKey`: Input bytes did not decode to a valid non-infinity point on secp256k1.
- `InvalidSignature`: Input bytes did not decode to a valid ECDSA signature (compact scalar overflow or invalid DER).
- `InvalidRecoveryId`: Recovery identifier was outside the valid secp256k1 range `0..=3`.
- `RecoveryFailed`: Public key recovery failed for the supplied `(message, recoverable_signature)` pair.

<div class="ref-item" id="secp256k1-RecoveryId"><a class="ref-name" href="#secp256k1-RecoveryId">secp256k1.RecoveryId</a><a class="ref-of" href="#of-secp256k1-RecoveryId">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L95" target="_blank" rel="noopener" title="secp256k1.RecoveryId on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub enum secp256k1.RecoveryId { Id0, Id1, Id2, Id3 }
```

ECDSA public key recovery identifier (`0..=3`), encoding `R.y` parity (bit 0) and
x-coordinate overflow `R.x >= n` (bit 1) in standard secp256k1 convention.

- `Id0`: Even `R.y`, `R.x < n` (`0`).
- `Id1`: Odd `R.y`, `R.x < n` (`1`).
- `Id2`: Even `R.y`, `R.x >= n` (`2`).
- `Id3`: Odd `R.y`, `R.x >= n` (`3`).

<div class="ref-members" id="of-secp256k1-RecoveryId">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="secp256k1-RecoveryId-from_u8" data-of="secp256k1.RecoveryId"><a class="ref-name" href="#secp256k1-RecoveryId-from_u8">secp256k1.RecoveryId.from_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L107" target="_blank" rel="noopener" title="secp256k1.RecoveryId.from_u8 on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub fn secp256k1.RecoveryId.from_u8(value: u8) -> RecoveryId fails { Error }
```

Validate a raw recovery identifier in `0..=3`, failing `Error.InvalidRecoveryId` otherwise.

<div class="ref-item" id="secp256k1-RecoveryId-to_u8" data-of="secp256k1.RecoveryId"><a class="ref-name" href="#secp256k1-RecoveryId-to_u8">secp256k1.RecoveryId.to_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L118" target="_blank" rel="noopener" title="secp256k1.RecoveryId.to_u8 on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub fn secp256k1.RecoveryId.to_u8(id: RecoveryId) -> u8
```

Return the numeric recovery identifier in `0..=3`.

</div>


## Services

<div class="ref-item" id="secp256k1-Native"><a class="ref-name" href="#secp256k1-Native">secp256k1.Native</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/ffi.blood#L47" target="_blank" rel="noopener" title="secp256k1.Native on GitHub">pkg/secp256k1/ffi.blood ↗</a></div>

```blood sig
pub shareable extern service secp256k1.Native
```

Narrow `extern service` binding only the 14 `libsecp256k1` C symbols required for public key
parsing/serialization, ECDSA verification/normalization, and ECDSA public key recovery.

Wire `provide { secp256k1.Native }` at a program root or test. No secret-key, signing, RNG,
or callback-mutation symbols are imported.


## Constants

<div class="ref-item" id="secp256k1-MESSAGE_LEN"><a class="ref-name" href="#secp256k1-MESSAGE_LEN">secp256k1.MESSAGE_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L32" target="_blank" rel="noopener" title="secp256k1.MESSAGE_LEN on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub const secp256k1.MESSAGE_LEN: u64
```

Length in bytes of a pre-hashed 32-byte ECDSA message digest.

<div class="ref-item" id="secp256k1-PUBLIC_KEY_COMPRESSED_LEN"><a class="ref-name" href="#secp256k1-PUBLIC_KEY_COMPRESSED_LEN">secp256k1.PUBLIC_KEY_COMPRESSED_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L35" target="_blank" rel="noopener" title="secp256k1.PUBLIC_KEY_COMPRESSED_LEN on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub const secp256k1.PUBLIC_KEY_COMPRESSED_LEN: u64
```

Length in bytes of a SEC1 compressed secp256k1 public key (`0x02`/`0x03 || X`).

<div class="ref-item" id="secp256k1-PUBLIC_KEY_UNCOMPRESSED_LEN"><a class="ref-name" href="#secp256k1-PUBLIC_KEY_UNCOMPRESSED_LEN">secp256k1.PUBLIC_KEY_UNCOMPRESSED_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L38" target="_blank" rel="noopener" title="secp256k1.PUBLIC_KEY_UNCOMPRESSED_LEN on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub const secp256k1.PUBLIC_KEY_UNCOMPRESSED_LEN: u64
```

Length in bytes of a SEC1 uncompressed secp256k1 public key (`0x04 || X || Y`).

<div class="ref-item" id="secp256k1-SIGNATURE_COMPACT_LEN"><a class="ref-name" href="#secp256k1-SIGNATURE_COMPACT_LEN">secp256k1.SIGNATURE_COMPACT_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L41" target="_blank" rel="noopener" title="secp256k1.SIGNATURE_COMPACT_LEN on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub const secp256k1.SIGNATURE_COMPACT_LEN: u64
```

Length in bytes of a compact ECDSA signature (`R || S`, big-endian).

<div class="ref-item" id="secp256k1-SIGNATURE_DER_MAX_LEN"><a class="ref-name" href="#secp256k1-SIGNATURE_DER_MAX_LEN">secp256k1.SIGNATURE_DER_MAX_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood#L44" target="_blank" rel="noopener" title="secp256k1.SIGNATURE_DER_MAX_LEN on GitHub">pkg/secp256k1/secp256k1.blood ↗</a></div>

```blood sig
pub const secp256k1.SIGNATURE_DER_MAX_LEN: u64
```

Maximum length in bytes of a strict ASN.1 DER-encoded secp256k1 ECDSA signature.


## Trait implementations

<p class="ref-impls"><code id="secp256k1-Eq_for_Error">std.Eq for secp256k1.Error</code> <code id="secp256k1-Eq_for_Message">std.Eq for secp256k1.Message</code> <code id="secp256k1-Eq_for_RecoverableSignature">std.Eq for secp256k1.RecoverableSignature</code> <code id="secp256k1-Eq_for_RecoveryId">std.Eq for secp256k1.RecoveryId</code> <code id="secp256k1-Hash_for_Error">std.Hash for secp256k1.Error</code> <code id="secp256k1-Hash_for_Message">std.Hash for secp256k1.Message</code> <code id="secp256k1-Hash_for_RecoverableSignature">std.Hash for secp256k1.RecoverableSignature</code> <code id="secp256k1-Hash_for_RecoveryId">std.Hash for secp256k1.RecoveryId</code> <code id="secp256k1-Ord_for_Message">std.Ord for secp256k1.Message</code> <code id="secp256k1-Ord_for_RecoveryId">std.Ord for secp256k1.RecoveryId</code> <code id="secp256k1-Show_for_Error">std.Show for secp256k1.Error</code> <code id="secp256k1-Show_for_RecoveryId">std.Show for secp256k1.RecoveryId</code></p>


## Files

| File | Items |
|---|---|
| [pkg/secp256k1/ffi.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/ffi.blood) | 2 |
| [pkg/secp256k1/secp256k1.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/secp256k1/secp256k1.blood) | 38 |

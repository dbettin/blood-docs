---
title: bls
description: Early. BLS12-381 signatures, through the native `blst` library. 61 public items.
---

```sh
blood pkg add bls
```

This page has the README from [pkg/bls](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/bls) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

> [!WARNING]
> **The Blood `pkg/bls` bindings are early pre-alpha and unaudited. Do not use them in production.** APIs will change. Upstream `supranational/blst` is maintained separately (see upstream for its review/audit status); these Blood bindings and wrappers have not yet been independently audited.

BLS12-381 signature verification, signing, proof of possession, and aggregation (`namespace bls`), backed by Supranational's native [`blst`](https://github.com/supranational/blst) library via narrow, exact-allowlisted link-time FFI bindings (`BlstSys`).

## Standard ciphersuites

`pkg/bls` implements the IETF [`draft-irtf-cfrg-bls-signature-05`](https://datatracker.ietf.org/doc/draft-irtf-cfrg-bls-signature/) **minimal-pubkey-size** profile (`G1` 48-byte compressed public keys, `G2` 96-byte compressed signatures) with RFC 9380 `BLS12381G2_XMD:SHA-256_SSWU_RO_` hash-to-curve:

| `bls.Scheme` | Standard DST | Rogue-key defense |
| --- | --- | --- |
| `Scheme.Basic` | `BLS_SIG_BLS12381G2_XMD:SHA-256_SSWU_RO_NUL_` | `aggregate_verify` enforces pairwise-distinct messages (`Error.DuplicateMessage`) via worst-case `O(n log n)` index sorting (no HashDoS). |
| `Scheme.MessageAugmentation` | `BLS_SIG_BLS12381G2_XMD:SHA-256_SSWU_RO_AUG_` | Prepends each signer's 48-byte compressed public key to its message before hashing. |
| `Scheme.ProofOfPossession` | `BLS_SIG_BLS12381G2_XMD:SHA-256_SSWU_RO_POP_` (+ `BLS_POP_BLS12381G2_XMD:SHA-256_SSWU_RO_POP_` for PoPs) | Callers verify each signer's `ProofOfPossession` (`pk.pop_verify(proof)?`) before using `fast_aggregate_verify` or duplicate-message `aggregate_verify`. |

Custom domain separation tags are also available through `SecretKey.sign_with_dst`, `PublicKey.verify_with_dst`, `fast_aggregate_verify_with_dst`, and `core_aggregate_verify_with_dst` (all reject empty DSTs with `Error.EmptyDst`; DSTs longer than 255 bytes are hashed per RFC 9380 §5.3.3, and non-empty `aug` prefixes are prepended as `aug || msg`).

## Validation guarantees

Every public API boundary enforces strict input validation before returning a typed value:

- **`SecretKey`**: linear handle backed by `std.crypto.Secret<[u8; 32]>` (must be consumed via `sk.wipe()`; formats as `"<REDACTED>"`). `SecretKey.keygen` requires `ikm.len() >= 32` (`MIN_KEYGEN_IKM_LEN`) and `key_info.len() <= 65_535` (`MAX_KEYGEN_INFO_LEN`, guarding `blst_keygen`'s stack VLA); `SecretKey.from_bytes` requires 32 big-endian bytes and `1 <= sk < r`.
- **`PublicKey`**: `from_bytes` (48B compressed) and `from_uncompressed` (96B uncompressed) reject wrong lengths, mismatched compression flags, malformed infinity bits, coordinates `>= p`, off-curve points, off-subgroup (cofactor/torsion) points, and the point at infinity (`Error.PublicKeyIsInfinity`). `AggregatePublicKey.finish` and `aggregate_public_keys` also reject empty inputs and key sets whose final sum cancels to infinity (intermediate cancellation followed by non-canceling terms recovers cleanly).
- **`Signature` & `ProofOfPossession`**: distinct nominal types (`ProofOfPossession` cannot be passed where a message `Signature` is expected). `from_bytes` (96B compressed) and `from_uncompressed` (192B uncompressed) enforce exact length, compression flags, field range `< p`, curve equation, prime-order `G2` subgroup membership, and non-infinity (`Error.SignatureIsInfinity`). `AggregateSignature.finish` and `aggregate_signatures` reject empty inputs and canceling sums.

## Interoperability and strict infinity policy

`pkg/bls` is byte-for-byte interoperable with `supranational/blst` (`v0.3.17`, C and Rust `blst::min_pk`), RFC 9380 Appendix J.10.1 `BLS12381G2_XMD:SHA-256_SSWU_RO_`, and the Ethereum Consensus Spec BLS12-381 test vectors (`ethereum/bls12-381-tests` `v0.1.2`), with **three intentional strict-infinity differences** from `ethereum/bls12-381-tests` `v0.1.2`:

1. **`deserialization_G1` (`0xc000...`):** `PublicKey.from_bytes` (and `from_uncompressed`) rejects the `G1` point at infinity with `Error.PublicKeyIsInfinity` (matching IETF `KeyValidate`), whereas Ethereum's raw `G1` deserialization vector expects acceptance.
2. **`deserialization_G2` (`0xc000...`):** `Signature.from_bytes` (and `from_uncompressed`, `ProofOfPossession.from_*`) rejects the `G2` point at infinity with `Error.SignatureIsInfinity`, whereas Ethereum's raw `G2` deserialization vector expects acceptance.
3. **`aggregate` of infinity signature (`[0xc000...]`):** Because `Signature` forbids infinity on construction and `AggregateSignature.finish` rejects canceling sums, aggregating an infinity signature fails with `Error.SignatureIsInfinity` rather than returning `G2` infinity.

Because neither `PublicKey` nor `Signature` can hold an infinity point, callers do not need separate post-decode infinity checks before verification or aggregation. Callers implementing Ethereum-specific `eth_fast_aggregate_verify` semantics (where an empty signer list paired with `G2` infinity is defined as valid) must handle that protocol-level sentinel explicitly before calling `fast_aggregate_verify`.

## Allocation and memory profile

- **Zero heap allocations on hot paths:** `PublicKey` / `Signature` / `ProofOfPossession` decoding and serialization, `SecretKey.public_key` / `sign` / `pop_prove`, `PublicKey.verify` / `pop_verify`, `aggregate_public_keys` / `aggregate_signatures`, `fast_aggregate_verify`, and `aggregate_verify` (all schemes for `n <= 64`) make zero heap allocations in Blood, using a stack `blst_pairing` context (4,096 B, covering standard `libblst`'s 3,192 B context; larger custom builds fall back to `Vec<u64>`).
- **Linear secret boxing:** `SecretKey.keygen`, `SecretKey.from_bytes`, and `SecretKey.to_bytes` allocate one linear `std.crypto.Secret<[u8; 32]>` heap box so secret scalars are wiped in place via `.wipe()`.
- **Large `Scheme.Basic` distinctness check:** `aggregate_verify(.Basic, ...)` sorts message indices on the stack for `n <= 64` and allocates a single `Vec<u64>` of length `n` when `n > 64`.

## Native dependency setup (`libblst`)

`pkg/bls/package.blood` links `-lblst` (`common: Link { libs: ["blst"] }`) with zero bundled C sources and zero headers required at compile time.

### Local / temporary build (no global install)

Build `libblst.a` in a temporary directory and pass it to the linker via `LIBRARY_PATH`:

```sh
BLST_DIR="/tmp/blst-build"
git clone --depth 1 --branch v0.3.17 https://github.com/supranational/blst.git "$BLST_DIR"
(cd "$BLST_DIR" && ./build.sh)

# Type-check, lint, and run debug + release tests against an isolated store DB:
blood --db /tmp/blood-bls-db check pkg/bls/
blood --db /tmp/blood-bls-db lint pkg/bls/
LIBRARY_PATH="$BLST_DIR" blood --db /tmp/blood-bls-db test pkg/bls/
LIBRARY_PATH="$BLST_DIR" blood --db /tmp/blood-bls-db test --release pkg/bls/
```

### System install (optional)

If your OS package manager provides `libblst` in standard linker search paths (`/usr/lib`, `/usr/local/lib`, or via `LIBRARY_PATH=/opt/homebrew/lib` on Apple Silicon macOS), no extra build step is needed beyond having `libblst.a` or `libblst.{so,dylib}` reachable by the linker.

## Trust boundaries

- **Native FFI is trusted code, not a sandbox.** `pkg/bls` declares `ffi: Ffi { ... }` in `package.blood` (`caps: []`, `deps: []`). Any package depending on `bls` must explicitly opt in with `Dep { name: "bls", allow_ffi: true }` and wire `provide { bls.BlstSys }` at an authorized root. Code inside `libblst` executes with the host process's privileges.
- **Narrow, explicit symbol manifest.** `package.blood` lists the exact 30 `blst_*` symbols used by `BlstSys` (no `blst_*` wildcard glob). All raw extern operations are `priv` on `BlstSys`, so external callers can only reach `libblst` through validated Blood wrappers.
- **Zero `std.Unsafe` in Blood code.** All FFI crossings use typed `@repr(C)` structs (`RawP1`, `RawP1Affine`, `RawP2`, `RawP2Affine`, assuming 64-bit `limb_t`), borrowed slices (`[u8]` / `@ptr [u8]` / `@ptr mut [u64]`), and `std.ffi.CSize`. `BlstSys` matches `blst`'s compiled `src/server.c` C ABI (`int` / `i32` and `size_t` / `CSize` rather than `blst.h`'s `bool`) so flag arguments are always defined across full 32-/64-bit registers and Win64 stack slots. The `blst_pairing` context is strictly scoped inside `run_pairing` (shared by single-pair and multi-pairing verification) so `blst_pairing_init`'s borrowed `dst` pointer never escapes the frame.
- **Proof-of-possession precondition.** `fast_aggregate_verify` and `aggregate_verify(.ProofOfPossession, ...)` assume the caller has already verified a `ProofOfPossession` for every participating `PublicKey`. Without PoP verification, an attacker can mount a rogue-key attack; use `Scheme.Basic` (distinct messages) or `Scheme.MessageAugmentation` when PoPs are unavailable.
- **Secret memory hygiene.** `SecretKey` stores its scalar in a linear heap-boxed `std.crypto.Secret<[u8; 32]>` and zeroes stack temporaries with `std.mem.volatile_zero` via `defer`; as noted in `std/crypto/secret.blood`, individual backend register/stack spills remain codegen-controlled, and native stack frames inside `libblst` follow `blst`'s own scrubbing.

## Example

```blood show
namespace example

pub fn demo() -> () needs { bls.BlstSys } fails { bls.Error } {
    let ikm = [1u8; 32]
    let sk = bls.SecretKey.keygen(ikm, b"app-key-v1")?
    defer sk.wipe()

    let pk = sk.public_key()
    let pop = sk.pop_prove()
    pk.pop_verify(pop)?

    let msg = b"consensus statement"
    let sig = sk.sign(.ProofOfPossession, msg)
    pk.verify(.ProofOfPossession, msg, sig)?
    bls.fast_aggregate_verify([pk], msg, sig)?
}
```

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="bls-AggregatePublicKey"><a class="ref-name" href="#bls-AggregatePublicKey">bls.AggregatePublicKey</a><a class="ref-of" href="#of-bls-AggregatePublicKey">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L451" target="_blank" rel="noopener" title="bls.AggregatePublicKey on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub struct bls.AggregatePublicKey
```

Incremental `G1` public-key aggregator.

<div class="ref-members" id="of-bls-AggregatePublicKey">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bls-AggregatePublicKey-add" data-of="bls.AggregatePublicKey"><a class="ref-name" href="#bls-AggregatePublicKey-add">bls.AggregatePublicKey.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L468" target="_blank" rel="noopener" title="bls.AggregatePublicKey.add on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.AggregatePublicKey.add(mut agg: AggregatePublicKey, pk: PublicKey) needs { BlstSys }
```

Adds a validated `PublicKey` into `agg`.

<div class="ref-item" id="bls-AggregatePublicKey-finish" data-of="bls.AggregatePublicKey"><a class="ref-name" href="#bls-AggregatePublicKey-finish">bls.AggregatePublicKey.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L482" target="_blank" rel="noopener" title="bls.AggregatePublicKey.finish on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.AggregatePublicKey.finish(move agg: AggregatePublicKey) -> PublicKey needs { BlstSys } fails { Error }
```

Finalizes `agg` into a validated `PublicKey`, failing `EmptyInput` if no keys were added or
`PublicKeyIsInfinity` if the final sum canceled to the identity point (intermediate
cancellation followed by non-canceling keys recovers cleanly).

<div class="ref-item" id="bls-AggregatePublicKey-is_empty" data-of="bls.AggregatePublicKey"><a class="ref-name" href="#bls-AggregatePublicKey-is_empty">bls.AggregatePublicKey.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L465" target="_blank" rel="noopener" title="bls.AggregatePublicKey.is_empty on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.AggregatePublicKey.is_empty(agg: AggregatePublicKey) -> bool
```

Returns `true` when no public keys have been added to `agg`.

<div class="ref-item" id="bls-AggregatePublicKey-len" data-of="bls.AggregatePublicKey"><a class="ref-name" href="#bls-AggregatePublicKey-len">bls.AggregatePublicKey.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L462" target="_blank" rel="noopener" title="bls.AggregatePublicKey.len on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.AggregatePublicKey.len(agg: AggregatePublicKey) -> u64
```

Number of public keys added so far.

<div class="ref-item" id="bls-AggregatePublicKey-new" data-of="bls.AggregatePublicKey"><a class="ref-name" href="#bls-AggregatePublicKey-new">bls.AggregatePublicKey.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L457" target="_blank" rel="noopener" title="bls.AggregatePublicKey.new on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.AggregatePublicKey.new() -> AggregatePublicKey
```

Creates an empty `AggregatePublicKey` accumulator.

</div>

<div class="ref-item" id="bls-AggregateSignature"><a class="ref-name" href="#bls-AggregateSignature">bls.AggregateSignature</a><a class="ref-of" href="#of-bls-AggregateSignature">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L511" target="_blank" rel="noopener" title="bls.AggregateSignature on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub struct bls.AggregateSignature
```

Incremental `G2` signature aggregator.

<div class="ref-members" id="of-bls-AggregateSignature">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bls-AggregateSignature-add" data-of="bls.AggregateSignature"><a class="ref-name" href="#bls-AggregateSignature-add">bls.AggregateSignature.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L528" target="_blank" rel="noopener" title="bls.AggregateSignature.add on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.AggregateSignature.add(mut agg: AggregateSignature, sig: Signature) needs { BlstSys }
```

Adds a validated `Signature` into `agg`.

<div class="ref-item" id="bls-AggregateSignature-finish" data-of="bls.AggregateSignature"><a class="ref-name" href="#bls-AggregateSignature-finish">bls.AggregateSignature.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L542" target="_blank" rel="noopener" title="bls.AggregateSignature.finish on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.AggregateSignature.finish(move agg: AggregateSignature) -> Signature needs { BlstSys } fails { Error }
```

Finalizes `agg` into a validated `Signature`, failing `EmptyInput` if no signatures were added
or `SignatureIsInfinity` if the final sum canceled to the identity point (intermediate
cancellation followed by non-canceling signatures recovers cleanly).

<div class="ref-item" id="bls-AggregateSignature-is_empty" data-of="bls.AggregateSignature"><a class="ref-name" href="#bls-AggregateSignature-is_empty">bls.AggregateSignature.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L525" target="_blank" rel="noopener" title="bls.AggregateSignature.is_empty on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.AggregateSignature.is_empty(agg: AggregateSignature) -> bool
```

Returns `true` when no signatures have been added to `agg`.

<div class="ref-item" id="bls-AggregateSignature-len" data-of="bls.AggregateSignature"><a class="ref-name" href="#bls-AggregateSignature-len">bls.AggregateSignature.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L522" target="_blank" rel="noopener" title="bls.AggregateSignature.len on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.AggregateSignature.len(agg: AggregateSignature) -> u64
```

Number of signatures added so far.

<div class="ref-item" id="bls-AggregateSignature-new" data-of="bls.AggregateSignature"><a class="ref-name" href="#bls-AggregateSignature-new">bls.AggregateSignature.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L517" target="_blank" rel="noopener" title="bls.AggregateSignature.new on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.AggregateSignature.new() -> AggregateSignature
```

Creates an empty `AggregateSignature` accumulator.

</div>

<div class="ref-item" id="bls-ProofOfPossession"><a class="ref-name" href="#bls-ProofOfPossession">bls.ProofOfPossession</a><a class="ref-of" href="#of-bls-ProofOfPossession">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L426" target="_blank" rel="noopener" title="bls.ProofOfPossession on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub struct bls.ProofOfPossession
```

Validated BLS12-381 Proof of Possession (`G2` point signed under `DST_POP_PROOF`).

Kept as a distinct type from `Signature` so a PoP cannot be confused with a message signature.

<div class="ref-members" id="of-bls-ProofOfPossession">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bls-ProofOfPossession-from_bytes" data-of="bls.ProofOfPossession"><a class="ref-name" href="#bls-ProofOfPossession-from_bytes">bls.ProofOfPossession.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L431" target="_blank" rel="noopener" title="bls.ProofOfPossession.from_bytes on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.ProofOfPossession.from_bytes(bytes: [u8]) -> ProofOfPossession needs { BlstSys } fails { Error }
```

Validates and decodes a 96-byte compressed proof of possession.

<div class="ref-item" id="bls-ProofOfPossession-from_uncompressed" data-of="bls.ProofOfPossession"><a class="ref-name" href="#bls-ProofOfPossession-from_uncompressed">bls.ProofOfPossession.from_uncompressed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L436" target="_blank" rel="noopener" title="bls.ProofOfPossession.from_uncompressed on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.ProofOfPossession.from_uncompressed(bytes: [u8]) -> ProofOfPossession needs { BlstSys } fails { Error }
```

Validates and decodes a 192-byte uncompressed proof of possession.

<div class="ref-item" id="bls-ProofOfPossession-to_bytes" data-of="bls.ProofOfPossession"><a class="ref-name" href="#bls-ProofOfPossession-to_bytes">bls.ProofOfPossession.to_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L441" target="_blank" rel="noopener" title="bls.ProofOfPossession.to_bytes on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.ProofOfPossession.to_bytes(proof: ProofOfPossession) -> [u8; 96] needs { BlstSys }
```

Serializes `proof` in canonical 96-byte compressed form.

<div class="ref-item" id="bls-ProofOfPossession-to_uncompressed" data-of="bls.ProofOfPossession"><a class="ref-name" href="#bls-ProofOfPossession-to_uncompressed">bls.ProofOfPossession.to_uncompressed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L446" target="_blank" rel="noopener" title="bls.ProofOfPossession.to_uncompressed on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.ProofOfPossession.to_uncompressed(proof: ProofOfPossession) -> [u8; 192] needs { BlstSys }
```

Serializes `proof` in canonical 192-byte uncompressed form.

</div>

<div class="ref-item" id="bls-PublicKey"><a class="ref-name" href="#bls-PublicKey">bls.PublicKey</a><a class="ref-of" href="#of-bls-PublicKey">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L240" target="_blank" rel="noopener" title="bls.PublicKey on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub struct bls.PublicKey
```

Validated BLS12-381 `G1` public key (guaranteed on-curve, in prime-order `G1`, non-infinity).

<div class="ref-members" id="of-bls-PublicKey">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bls-PublicKey-from_bytes" data-of="bls.PublicKey"><a class="ref-name" href="#bls-PublicKey-from_bytes">bls.PublicKey.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L248" target="_blank" rel="noopener" title="bls.PublicKey.from_bytes on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.PublicKey.from_bytes(bytes: [u8]) -> PublicKey needs { BlstSys } fails { Error }
```

Validates and decodes a 48-byte compressed BLS12-381 `G1` public key.

Enforces exact length, canonical Zcash/IETF compression flags and field coordinate `< p`,
curve equation, non-infinity, and prime-order `G1` subgroup membership (`KeyValidate`).

<div class="ref-item" id="bls-PublicKey-from_uncompressed" data-of="bls.PublicKey"><a class="ref-name" href="#bls-PublicKey-from_uncompressed">bls.PublicKey.from_uncompressed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L268" target="_blank" rel="noopener" title="bls.PublicKey.from_uncompressed on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.PublicKey.from_uncompressed(bytes: [u8]) -> PublicKey needs { BlstSys } fails { Error }
```

Validates and decodes a 96-byte uncompressed BLS12-381 `G1` public key.

Rejects inputs with the compression bit (`0x80`) set so compressed encodings cannot smuggle
trailing bytes into `blst_p1_deserialize`. Enforces non-infinity and `G1` subgroup membership.

<div class="ref-item" id="bls-PublicKey-pop_verify" data-of="bls.PublicKey"><a class="ref-name" href="#bls-PublicKey-pop_verify">bls.PublicKey.pop_verify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L328" target="_blank" rel="noopener" title="bls.PublicKey.pop_verify on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.PublicKey.pop_verify(pk: PublicKey, proof: ProofOfPossession) -> () needs { BlstSys } fails { Error }
```

Verifies a proof of possession (`PopVerify`) binding `proof` to `pk` under `DST_POP_PROOF`.

<div class="ref-item" id="bls-PublicKey-to_bytes" data-of="bls.PublicKey"><a class="ref-name" href="#bls-PublicKey-to_bytes">bls.PublicKey.to_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L285" target="_blank" rel="noopener" title="bls.PublicKey.to_bytes on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.PublicKey.to_bytes(pk: PublicKey) -> [u8; 48] needs { BlstSys }
```

Serializes `pk` in canonical 48-byte compressed Zcash/IETF form.

<div class="ref-item" id="bls-PublicKey-to_uncompressed" data-of="bls.PublicKey"><a class="ref-name" href="#bls-PublicKey-to_uncompressed">bls.PublicKey.to_uncompressed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L292" target="_blank" rel="noopener" title="bls.PublicKey.to_uncompressed on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.PublicKey.to_uncompressed(pk: PublicKey) -> [u8; 96] needs { BlstSys }
```

Serializes `pk` in canonical 96-byte uncompressed Zcash/IETF form.

<div class="ref-item" id="bls-PublicKey-verify" data-of="bls.PublicKey"><a class="ref-name" href="#bls-PublicKey-verify">bls.PublicKey.verify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L299" target="_blank" rel="noopener" title="bls.PublicKey.verify on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.PublicKey.verify(pk: PublicKey, scheme: Scheme, msg: [u8], sig: Signature) -> () needs { BlstSys } fails { Error }
```

Verifies `sig` over `msg` under `pk` and the standard IETF `scheme`.

<div class="ref-item" id="bls-PublicKey-verify_with_dst" data-of="bls.PublicKey"><a class="ref-name" href="#bls-PublicKey-verify_with_dst">bls.PublicKey.verify_with_dst</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L314" target="_blank" rel="noopener" title="bls.PublicKey.verify_with_dst on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.PublicKey.verify_with_dst(pk: PublicKey, msg: [u8], dst: [u8], aug: [u8], sig: Signature) -> () needs { BlstSys } fails { Error }
```

Verifies `sig` over `msg` under `pk` with a caller-supplied non-empty `dst` and optional
augmentation prefix `aug` (`CoreVerify`), hashing `aug || msg` to `G2`.

Fails `EmptyDst` when `dst` is empty; DSTs longer than 255 bytes are hashed per RFC 9380 §5.3.3.

</div>

<div class="ref-item" id="bls-SecretKey"><a class="ref-name" href="#bls-SecretKey">bls.SecretKey</a><a class="ref-of" href="#of-bls-SecretKey">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L130" target="_blank" rel="noopener" title="bls.SecretKey on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub linear struct bls.SecretKey
```

Linear BLS12-381 secret key (`1 <= sk < r`).

Stores the canonical 32-byte little-endian `blst_scalar` inside a heap-boxed linear
`std.crypto.Secret<[u8; 32]>`. Implicit copies and silent drops are forbidden; consume
with `SecretKey.wipe` to overwrite key bytes in place with DSE-proof volatile stores.

<div class="ref-members" id="of-bls-SecretKey">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bls-SecretKey-from_bytes" data-of="bls.SecretKey"><a class="ref-name" href="#bls-SecretKey-from_bytes">bls.SecretKey.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L158" target="_blank" rel="noopener" title="bls.SecretKey.from_bytes on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.SecretKey.from_bytes(bytes: [u8]) -> SecretKey needs { BlstSys } fails { Error }
```

Decodes a canonical 32-byte big-endian secret key, rejecting zero and values `>= r`.

<div class="ref-item" id="bls-SecretKey-keygen" data-of="bls.SecretKey"><a class="ref-name" href="#bls-SecretKey-keygen">bls.SecretKey.keygen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L141" target="_blank" rel="noopener" title="bls.SecretKey.keygen on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.SecretKey.keygen(ikm: [u8], key_info: [u8]) -> SecretKey needs { BlstSys } fails { Error }
```

Derives a BLS12-381 secret key from `ikm` and optional `key_info` using IETF `KeyGen`
(HKDF-SHA256, `draft-irtf-cfrg-bls-signature-05` §2.3). Fails `InsufficientKeyMaterial`
when `ikm.len() < 32` or `KeyInfoTooLong` when `key_info.len() > MAX_KEYGEN_INFO_LEN`.

<div class="ref-item" id="bls-SecretKey-pop_prove" data-of="bls.SecretKey"><a class="ref-name" href="#bls-SecretKey-pop_prove">bls.SecretKey.pop_prove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L216" target="_blank" rel="noopener" title="bls.SecretKey.pop_prove on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.SecretKey.pop_prove(sk: SecretKey) -> ProofOfPossession needs { BlstSys }
```

Generates a proof of possession (`PopProve`) for `sk`'s compressed public key under `DST_POP_PROOF`.

<div class="ref-item" id="bls-SecretKey-public_key" data-of="bls.SecretKey"><a class="ref-name" href="#bls-SecretKey-public_key">bls.SecretKey.public_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L181" target="_blank" rel="noopener" title="bls.SecretKey.public_key on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.SecretKey.public_key(sk: SecretKey) -> PublicKey needs { BlstSys }
```

Derives the corresponding non-infinity `G1` public key (`PK = sk * G1`).

<div class="ref-item" id="bls-SecretKey-sign" data-of="bls.SecretKey"><a class="ref-name" href="#bls-SecretKey-sign">bls.SecretKey.sign</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L193" target="_blank" rel="noopener" title="bls.SecretKey.sign on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.SecretKey.sign(sk: SecretKey, scheme: Scheme, msg: [u8]) -> Signature needs { BlstSys }
```

Signs `msg` under the standard IETF `scheme`.

For `Scheme.MessageAugmentation`, automatically prepends the signer's 48-byte compressed
public key to `msg` before hashing to `G2`.

<div class="ref-item" id="bls-SecretKey-sign_with_dst" data-of="bls.SecretKey"><a class="ref-name" href="#bls-SecretKey-sign_with_dst">bls.SecretKey.sign_with_dst</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L208" target="_blank" rel="noopener" title="bls.SecretKey.sign_with_dst on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.SecretKey.sign_with_dst(sk: SecretKey, msg: [u8], dst: [u8], aug: [u8]) -> Signature needs { BlstSys } fails { Error }
```

Signs `msg` with a caller-supplied non-empty domain separation tag `dst` and optional
augmentation prefix `aug` (`CoreSign`), hashing `aug || msg` to `G2`.

Fails `EmptyDst` when `dst` is empty; DSTs longer than 255 bytes are hashed per RFC 9380 §5.3.3.

<div class="ref-item" id="bls-SecretKey-to_bytes" data-of="bls.SecretKey"><a class="ref-name" href="#bls-SecretKey-to_bytes">bls.SecretKey.to_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L173" target="_blank" rel="noopener" title="bls.SecretKey.to_bytes on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.SecretKey.to_bytes(sk: SecretKey) -> std.crypto.Secret<[u8; 32]> needs { BlstSys }
```

Serializes `sk` as a 32-byte big-endian scalar wrapped in a linear `std.crypto.Secret<[u8; 32]>`.
Callers must consume the returned secret handle with `.wipe()`.

<div class="ref-item" id="bls-SecretKey-wipe" data-of="bls.SecretKey"><a class="ref-name" href="#bls-SecretKey-wipe">bls.SecretKey.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L223" target="_blank" rel="noopener" title="bls.SecretKey.wipe on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.SecretKey.wipe(move sk: SecretKey)
```

Overwrites `sk`'s backing bytes with DSE-proof volatile stores and consumes the linear handle.

</div>

<div class="ref-item" id="bls-Signature"><a class="ref-name" href="#bls-Signature">bls.Signature</a><a class="ref-of" href="#of-bls-Signature">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L355" target="_blank" rel="noopener" title="bls.Signature on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub struct bls.Signature
```

Validated BLS12-381 `G2` signature (guaranteed on-curve, in prime-order `G2`, non-infinity).

<div class="ref-members" id="of-bls-Signature">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bls-Signature-from_bytes" data-of="bls.Signature"><a class="ref-name" href="#bls-Signature-from_bytes">bls.Signature.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L363" target="_blank" rel="noopener" title="bls.Signature.from_bytes on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.Signature.from_bytes(bytes: [u8]) -> Signature needs { BlstSys } fails { Error }
```

Validates and decodes a 96-byte compressed BLS12-381 `G2` signature.

Enforces exact length, canonical Zcash/IETF compression flags and field coordinates `< p`,
curve equation, non-infinity, and prime-order `G2` subgroup membership.

<div class="ref-item" id="bls-Signature-from_uncompressed" data-of="bls.Signature"><a class="ref-name" href="#bls-Signature-from_uncompressed">bls.Signature.from_uncompressed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L383" target="_blank" rel="noopener" title="bls.Signature.from_uncompressed on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.Signature.from_uncompressed(bytes: [u8]) -> Signature needs { BlstSys } fails { Error }
```

Validates and decodes a 192-byte uncompressed BLS12-381 `G2` signature.

Rejects inputs with the compression bit (`0x80`) set so compressed encodings cannot smuggle
trailing bytes into `blst_p2_deserialize`. Enforces non-infinity and `G2` subgroup membership.

<div class="ref-item" id="bls-Signature-to_bytes" data-of="bls.Signature"><a class="ref-name" href="#bls-Signature-to_bytes">bls.Signature.to_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L400" target="_blank" rel="noopener" title="bls.Signature.to_bytes on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.Signature.to_bytes(sig: Signature) -> [u8; 96] needs { BlstSys }
```

Serializes `sig` in canonical 96-byte compressed Zcash/IETF form.

<div class="ref-item" id="bls-Signature-to_uncompressed" data-of="bls.Signature"><a class="ref-name" href="#bls-Signature-to_uncompressed">bls.Signature.to_uncompressed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L407" target="_blank" rel="noopener" title="bls.Signature.to_uncompressed on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.Signature.to_uncompressed(sig: Signature) -> [u8; 192] needs { BlstSys }
```

Serializes `sig` in canonical 192-byte uncompressed Zcash/IETF form.

</div>


## Enums

<div class="ref-item" id="bls-Error"><a class="ref-name" href="#bls-Error">bls.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L92" target="_blank" rel="noopener" title="bls.Error on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub enum bls.Error { InvalidLength { expected: u64, actual: u64 }, InsufficientKeyMaterial { min: u64, actual: u64 }, KeyInfoTooLong { max: u64, actual: u64 }, InvalidSecretKey, BadEncoding, PointNotOnCurve, PointNotInSubgroup, PublicKeyIsInfinity, SignatureIsInfinity, VerificationFailed, EmptyInput, CountMismatch { public_keys: u64, messages: u64 }, DuplicateMessage, EmptyDst, NativeFailure { code: u32 } }
```

Failure reported by BLS12-381 key derivation, decoding, aggregation, or verification.

- `InvalidLength { expected: u64, actual: u64 }`: Input byte slice length did not match the expected wire representation.
- `InsufficientKeyMaterial { min: u64, actual: u64 }`: `SecretKey.keygen` received fewer than `MIN_KEYGEN_IKM_LEN` (32) bytes of input keying material.
- `KeyInfoTooLong { max: u64, actual: u64 }`: `SecretKey.keygen` received `key_info` exceeding `MAX_KEYGEN_INFO_LEN`.
- `InvalidSecretKey`: Secret key scalar was zero or not reduced below the BLS12-381 subgroup order `r`.
- `BadEncoding`: Wire bytes failed Zcash/IETF header-flag or base-field range (`< p`) checks.
- `PointNotOnCurve`: Decoded coordinates do not satisfy the BLS12-381 `E1` or `E2` curve equation.
- `PointNotInSubgroup`: Curve point is outside the prime-order `G1` or `G2` subgroup (non-trivial cofactor component).
- `PublicKeyIsInfinity`: Public key decoded or aggregated to the point at infinity (forbidden by IETF `KeyValidate`).
- `SignatureIsInfinity`: Signature decoded or aggregated to the point at infinity.
- `VerificationFailed`: Pairing check failed: signature does not authenticate the public key(s), message(s), and DST.
- `EmptyInput`: Aggregation or aggregate verification received zero inputs.
- `CountMismatch { public_keys: u64, messages: u64 }`: `aggregate_verify` received unequal counts of public keys and messages.
- `DuplicateMessage`: Basic-scheme `aggregate_verify` received duplicate messages.
- `EmptyDst`: Domain separation tag (DST) was empty.
- `NativeFailure { code: u32 }`: Native `libblst` returned an unexpected internal status code.

<div class="ref-item" id="bls-Scheme"><a class="ref-name" href="#bls-Scheme">bls.Scheme</a><a class="ref-of" href="#of-bls-Scheme">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L58" target="_blank" rel="noopener" title="bls.Scheme on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub enum bls.Scheme { Basic, MessageAugmentation, ProofOfPossession }
```

Standard IETF BLS12-381 minimal-pubkey-size signature schemes (`draft-irtf-cfrg-bls-signature-05`).

- `Basic`: Basic scheme (`DST_BASIC`): `aggregate_verify` requires all messages to be pairwise distinct.
- `MessageAugmentation`: Message augmentation scheme (`DST_AUG`): prepends each signer's compressed public key to its message.
- `ProofOfPossession`: Proof-of-possession scheme (`DST_POP` / `DST_POP_PROOF`): enables `fast_aggregate_verify` and duplicate-message `aggregate_verify` once each signer's `ProofOfPossession` is verified.

<div class="ref-members" id="of-bls-Scheme">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bls-Scheme-dst" data-of="bls.Scheme"><a class="ref-name" href="#bls-Scheme-dst">bls.Scheme.dst</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L69" target="_blank" rel="noopener" title="bls.Scheme.dst on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.Scheme.dst(scheme: Scheme) -> str
```

Returns the standard IETF domain separation tag (DST) for `scheme`.

<div class="ref-item" id="bls-Scheme-dst_bytes" data-of="bls.Scheme"><a class="ref-name" href="#bls-Scheme-dst_bytes">bls.Scheme.dst_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L78" target="_blank" rel="noopener" title="bls.Scheme.dst_bytes on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.Scheme.dst_bytes(scheme: Scheme) -> [u8]
```

Returns the standard IETF domain separation tag (DST) bytes for `scheme`.

</div>


## Services

<div class="ref-item" id="bls-BlstSys"><a class="ref-name" href="#bls-BlstSys">bls.BlstSys</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/sys.blood#L92" target="_blank" rel="noopener" title="bls.BlstSys on GitHub">pkg/bls/sys.blood ↗</a></div>

```blood sig
pub shareable extern service bls.BlstSys
```

Native `libblst` capability service.

Marked `shareable` because every bound `blst` entry point operates solely on caller-owned
buffers with no mutable library globals, making concurrent verification and aggregation
across `Tasks` workers safe.


## Functions

<div class="ref-item" id="bls-aggregate_public_keys"><a class="ref-name" href="#bls-aggregate_public_keys">bls.aggregate_public_keys</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L499" target="_blank" rel="noopener" title="bls.aggregate_public_keys on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.aggregate_public_keys(pks: [PublicKey]) -> PublicKey needs { BlstSys } fails { Error }
```

Aggregates a non-empty slice of validated public keys into one `PublicKey`.

Fails `EmptyInput` if `pks` is empty or `PublicKeyIsInfinity` if the sum is the point at infinity.

<div class="ref-item" id="bls-aggregate_signatures"><a class="ref-name" href="#bls-aggregate_signatures">bls.aggregate_signatures</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L559" target="_blank" rel="noopener" title="bls.aggregate_signatures on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.aggregate_signatures(sigs: [Signature]) -> Signature needs { BlstSys } fails { Error }
```

Aggregates a non-empty slice of validated signatures into one `Signature` (`Aggregate`).

Fails `EmptyInput` if `sigs` is empty or `SignatureIsInfinity` if the sum is the point at infinity.

<div class="ref-item" id="bls-aggregate_verify"><a class="ref-name" href="#bls-aggregate_verify">bls.aggregate_verify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L611" target="_blank" rel="noopener" title="bls.aggregate_verify on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.aggregate_verify(scheme: Scheme, pks: [PublicKey], msgs: [[u8]], sig: Signature) -> () needs { BlstSys } fails { Error }
```

Verifies an aggregate signature over `(pks[i], msgs[i])` pairs under the standard IETF `scheme`.

- `Scheme.Basic`: rejects duplicate messages (`Error.DuplicateMessage`) per IETF §3.1.1.
- `Scheme.MessageAugmentation`: prepends each `pks[i].to_bytes()` to `msgs[i]` per IETF §3.2.
- `Scheme.ProofOfPossession`: allows repeated messages assuming each signer's PoP was verified.

<div class="ref-item" id="bls-core_aggregate_verify_with_dst"><a class="ref-name" href="#bls-core_aggregate_verify_with_dst">bls.core_aggregate_verify_with_dst</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L637" target="_blank" rel="noopener" title="bls.core_aggregate_verify_with_dst on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.core_aggregate_verify_with_dst(pks: [PublicKey], msgs: [[u8]], dst: [u8], sig: Signature) -> () needs { BlstSys } fails { Error }
```

Core multi-pairing aggregate verification (`CoreAggregateVerify`) with a caller-supplied
non-empty `dst`.

Does not enforce message distinctness or proof-of-possession checks; callers using a custom
DST must apply an appropriate rogue-key defense (distinct messages, message augmentation, or
verified proofs of possession).

<div class="ref-item" id="bls-fast_aggregate_verify"><a class="ref-name" href="#bls-fast_aggregate_verify">bls.fast_aggregate_verify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L576" target="_blank" rel="noopener" title="bls.fast_aggregate_verify on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.fast_aggregate_verify(pks: [PublicKey], msg: [u8], sig: Signature) -> () needs { BlstSys } fails { Error }
```

Verifies an aggregate signature over one shared `msg` under `Scheme.ProofOfPossession`
(`FastAggregateVerify`, `draft-irtf-cfrg-bls-signature-05` §3.3.4).

**Security precondition:** To prevent rogue-key attacks, the caller MUST verify a
`ProofOfPossession` (`pk.pop_verify(proof)?`) for every key in `pks` before accepting
keys into the signer set.

<div class="ref-item" id="bls-fast_aggregate_verify_with_dst"><a class="ref-name" href="#bls-fast_aggregate_verify_with_dst">bls.fast_aggregate_verify_with_dst</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L584" target="_blank" rel="noopener" title="bls.fast_aggregate_verify_with_dst on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub fn bls.fast_aggregate_verify_with_dst(pks: [PublicKey], msg: [u8], dst: [u8], sig: Signature) -> () needs { BlstSys } fails { Error }
```

`FastAggregateVerify` with a caller-supplied non-empty domain separation tag `dst`.

Same proof-of-possession precondition as `fast_aggregate_verify`.


## Constants

<div class="ref-item" id="bls-DST_AUG"><a class="ref-name" href="#bls-DST_AUG">bls.DST_AUG</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L48" target="_blank" rel="noopener" title="bls.DST_AUG on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub const bls.DST_AUG: str
```

Standard IETF ciphersuite DST for the Message Augmentation scheme (`min_pk`).

<div class="ref-item" id="bls-DST_BASIC"><a class="ref-name" href="#bls-DST_BASIC">bls.DST_BASIC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L45" target="_blank" rel="noopener" title="bls.DST_BASIC on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub const bls.DST_BASIC: str
```

Standard IETF ciphersuite DST for the Basic scheme (`min_pk`).

<div class="ref-item" id="bls-DST_POP"><a class="ref-name" href="#bls-DST_POP">bls.DST_POP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L51" target="_blank" rel="noopener" title="bls.DST_POP on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub const bls.DST_POP: str
```

Standard IETF ciphersuite DST for Proof-of-Possession signing (`min_pk`).

<div class="ref-item" id="bls-DST_POP_PROOF"><a class="ref-name" href="#bls-DST_POP_PROOF">bls.DST_POP_PROOF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L54" target="_blank" rel="noopener" title="bls.DST_POP_PROOF on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub const bls.DST_POP_PROOF: str
```

Standard IETF ciphersuite DST for `PopProve` / `PopVerify` (`min_pk`).

<div class="ref-item" id="bls-MAX_KEYGEN_INFO_LEN"><a class="ref-name" href="#bls-MAX_KEYGEN_INFO_LEN">bls.MAX_KEYGEN_INFO_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L42" target="_blank" rel="noopener" title="bls.MAX_KEYGEN_INFO_LEN on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub const bls.MAX_KEYGEN_INFO_LEN: u64
```

Maximum `key_info` length accepted by `SecretKey.keygen` to bound `blst_keygen`'s stack VLA.

<div class="ref-item" id="bls-MIN_KEYGEN_IKM_LEN"><a class="ref-name" href="#bls-MIN_KEYGEN_IKM_LEN">bls.MIN_KEYGEN_IKM_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L39" target="_blank" rel="noopener" title="bls.MIN_KEYGEN_IKM_LEN on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub const bls.MIN_KEYGEN_IKM_LEN: u64
```

Minimum input keying material length required by IETF `KeyGen` (`draft-irtf-cfrg-bls-signature-05` §2.3).

<div class="ref-item" id="bls-PUBLIC_KEY_LEN"><a class="ref-name" href="#bls-PUBLIC_KEY_LEN">bls.PUBLIC_KEY_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L27" target="_blank" rel="noopener" title="bls.PUBLIC_KEY_LEN on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub const bls.PUBLIC_KEY_LEN: u64
```

Compressed BLS12-381 `G1` public key length in bytes.

<div class="ref-item" id="bls-PUBLIC_KEY_UNCOMPRESSED_LEN"><a class="ref-name" href="#bls-PUBLIC_KEY_UNCOMPRESSED_LEN">bls.PUBLIC_KEY_UNCOMPRESSED_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L30" target="_blank" rel="noopener" title="bls.PUBLIC_KEY_UNCOMPRESSED_LEN on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub const bls.PUBLIC_KEY_UNCOMPRESSED_LEN: u64
```

Uncompressed BLS12-381 `G1` public key length in bytes.

<div class="ref-item" id="bls-SECRET_KEY_LEN"><a class="ref-name" href="#bls-SECRET_KEY_LEN">bls.SECRET_KEY_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L24" target="_blank" rel="noopener" title="bls.SECRET_KEY_LEN on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub const bls.SECRET_KEY_LEN: u64
```

Canonical big-endian secret key length in bytes.

<div class="ref-item" id="bls-SIGNATURE_LEN"><a class="ref-name" href="#bls-SIGNATURE_LEN">bls.SIGNATURE_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L33" target="_blank" rel="noopener" title="bls.SIGNATURE_LEN on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub const bls.SIGNATURE_LEN: u64
```

Compressed BLS12-381 `G2` signature length in bytes.

<div class="ref-item" id="bls-SIGNATURE_UNCOMPRESSED_LEN"><a class="ref-name" href="#bls-SIGNATURE_UNCOMPRESSED_LEN">bls.SIGNATURE_UNCOMPRESSED_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood#L36" target="_blank" rel="noopener" title="bls.SIGNATURE_UNCOMPRESSED_LEN on GitHub">pkg/bls/bls.blood ↗</a></div>

```blood sig
pub const bls.SIGNATURE_UNCOMPRESSED_LEN: u64
```

Uncompressed BLS12-381 `G2` signature length in bytes.


## Trait implementations

<p class="ref-impls"><code id="bls-Eq_for_Error">std.Eq for bls.Error</code> <code id="bls-Eq_for_ProofOfPossession">std.Eq for bls.ProofOfPossession</code> <code id="bls-Eq_for_PublicKey">std.Eq for bls.PublicKey</code> <code id="bls-Eq_for_RawP1Affine">std.Eq for bls.RawP1Affine</code> <code id="bls-Eq_for_RawP2Affine">std.Eq for bls.RawP2Affine</code> <code id="bls-Eq_for_Scheme">std.Eq for bls.Scheme</code> <code id="bls-Eq_for_Signature">std.Eq for bls.Signature</code> <code id="bls-Hash_for_Error">std.Hash for bls.Error</code> <code id="bls-Hash_for_ProofOfPossession">std.Hash for bls.ProofOfPossession</code> <code id="bls-Hash_for_PublicKey">std.Hash for bls.PublicKey</code> <code id="bls-Hash_for_RawP1Affine">std.Hash for bls.RawP1Affine</code> <code id="bls-Hash_for_RawP2Affine">std.Hash for bls.RawP2Affine</code> <code id="bls-Hash_for_Scheme">std.Hash for bls.Scheme</code> <code id="bls-Hash_for_Signature">std.Hash for bls.Signature</code> <code id="bls-Show_for_Error">std.Show for bls.Error</code> <code id="bls-Show_for_Scheme">std.Show for bls.Scheme</code> <code id="bls-Show_for_SecretKey">std.Show for bls.SecretKey</code></p>


## Files

| File | Items |
|---|---|
| [pkg/bls/bls.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/bls.blood) | 60 |
| [pkg/bls/sys.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bls/sys.blood) | 1 |

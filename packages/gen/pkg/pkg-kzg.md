---
title: kzg
description: Early. KZG polynomial commitments, through `blst`. 126 public items.
---

```sh
blood pkg add kzg
```

This page has the README from [pkg/kzg](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/kzg) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

> [!WARNING]
> **The Blood `pkg/kzg` package is early pre-alpha and unaudited. Do not use it in production.** APIs will change.

Protocol-agnostic KZG10 polynomial commitments, single-point and multi-point openings, homomorphic commitment/proof operations, and single/batch pairing verification over BLS12-381 (`namespace kzg`), backed by Supranational's established native [`blst`](https://github.com/supranational/blst) library via narrow, exact-allowlisted link-time FFI bindings (`BlstSys`).

`pkg/kzg` is intentionally protocol-agnostic: it contains **no Ethereum EIP-4844 blob/root-of-unity domain conventions, no versioned hashes, and no EVM logic**.

## Architecture

- **Pure-Blood algorithms (`scalar.blood`, `poly.blood`, `setup.blood`, `kzg.blood`):**
  - `Scalar` implements canonical BLS12-381 scalar field arithmetic ($\mathbb{F}_r$) in Montgomery form with strict canonical byte decoding (`from_be_bytes` / `from_le_bytes`, rejecting values $\ge r$) and explicit wide modular reduction (`from_be_bytes_mod_order`, `from_le_bytes_mod_order`, `hash_to_scalar`).
  - `Polynomial` implements canonical monomial-basis univariate polynomials over $\mathbb{F}_r[X]$ (Horner evaluation, synthetic Ruffini division `div_linear`, Euclidean `div_rem`, vanishing polynomials, and Lagrange interpolation).
  - Pure-Blood 4-bit windowed Pippenger multi-scalar multiplication (`msm_g1`, `msm_g2`), KZG10 commit/open/verify/batch/multi-point logic, and `BKZG01` SRS validation/serialization.
- **Direct link-time `libblst` bindings (`sys.blood`):**
  - Zero bundled C source files, zero `dlopen`/runtime loading, zero `std.Unsafe`, and zero backend handles.
  - `package.blood` links `-lblst` (`common: Link { libs: ["blst"] }`) with an explicit allowlist of the exact 29 `blst_*` symbols used by `BlstSys` (no `blst_*` wildcards).
  - Matches `blst` v0.3.17's compiled `src/server.c` C ABI (`int`/`i32` for `cbit` and predicate returns, `size_t`/`std.ffi.CSize` for `nbits`, 32-bit `BLST_ERROR`, 8-byte-aligned `@repr(C)` structs assuming 64-bit `limb_t`).

## Native dependency setup (`libblst`)

`pkg/kzg/package.blood` links `-lblst` (`common: Link { libs: ["blst"] }`) with zero bundled C sources and zero headers required at compile time.

### Local / temporary build (no global install)

Build `libblst.a` in a temporary directory and pass it to the linker via `LIBRARY_PATH`:

```sh
BLST_DIR="/tmp/blst-build"
git clone --depth 1 --branch v0.3.17 https://github.com/supranational/blst.git "$BLST_DIR"
(cd "$BLST_DIR" && ./build.sh)

blood --db /tmp/blood-kzg-db check pkg/kzg/
blood --db /tmp/blood-kzg-db lint pkg/kzg/
LIBRARY_PATH="$BLST_DIR" blood --db /tmp/blood-kzg-db test pkg/kzg/
```

### Example

Add `Dep { name: "kzg", allow_ffi: true }` in your package's `package.blood` (and `ffi: Ffi {}` on a root). Wire `provide { kzg.BlstSys }` inside `main()` (or a `test`):

```blood show
pub fn main() {
    let ok: bool = provide { kzg.BlstSys } {
        try {
            // Load a verified ceremony SRS via from_compressed or from_bytes.
            let setup = kzg.Setup.from_compressed(g1_powers, g2_powers)?

            let poly = kzg.Polynomial.from_coeffs([
                kzg.Scalar.from_u64(7u64),
                kzg.Scalar.from_u64(13u64),
                kzg.Scalar.from_u64(42u64),
            ])
            let commitment = kzg.commit(setup, poly)?
            let opening = kzg.open(setup, poly, kzg.Scalar.from_u64(17u64))?
            kzg.verify_opening(setup, commitment, opening).is_valid()
        } catch { _ => false }
    }
    assert ok
}
```

## Public API & Error Semantics

`pkg/kzg` separates **structural / decoding / precondition failures** (`fails { Error }`) from **cryptographic verification verdicts** (`VerifyResult.Valid` / `VerifyResult.Invalid`):

- **Sealed primitives:** `Scalar` (canonical $\mathbb{F}_r$), `Polynomial` (canonical monomial $\mathbb{F}_r[X]$ with trailing zeros stripped), `G1Point`, `G2Point`, `Commitment`, and `Proof` (all curve values stored in canonical Zcash compressed form after strict encoding, on-curve, and prime-order subgroup validation).
- **Commit & open:** `commit`, `commit_coeffs` (strictly checks `coeffs.len <= setup.max_coeffs()`), `open`, and `open_multi` (distinct points, `1 <= points.len <= setup.max_g2_degree()`).
- **Verify:** `verify` / `verify_opening` (infallible on sealed inputs; returns `VerifyResult`), `verify_batch` / `verify_batch_with_challenge` (empty slice returns `VerifyResult.Valid`, 1-item slice delegates to `verify`, `challenge == 0` fails with `Error.InvalidScalar`, `items.len > MAX_BATCH_OPENINGS` fails with `Error.InvalidInput`), and `verify_multi` / `verify_multi_opening` (returns `VerifyResult.Invalid` if the interpolated polynomial degree exceeds `setup.max_degree()`, and fails with `Error.InvalidPolynomial` / `Error.DegreeTooLarge` on invalid point sets).
- **Error mapping:** Point decoding fails with `Error.MalformedEncoding`, `Error.PointNotOnCurve`, or `Error.PointNotInSubgroup`; non-canonical scalars ($\ge r$), wrong scalar lengths, zero inverse, or zero batch challenge fail with `Error.InvalidScalar`.

## Explicit Trusted Setup (SRS)

KZG10 security relies on a **Structured Reference String (SRS)** of monomial powers of a secret $\tau \in \mathbb{F}_r^\times$:
- `g1_powers`: $[G_1, [\tau]G_1, \dots, [\tau^D]G_1]$ ($48 \cdot (D + 1)$ Zcash-compressed bytes, $1 \le D + 1 \le 2^{20}$).
- `g2_powers`: $[G_2, [\tau]G_2, \dots, [\tau^K]G_2]$ ($96 \cdot (K + 1)$ Zcash-compressed bytes, $2 \le K + 1 \le 2^{16}$).
  - Single-point and batch verification require only $K \ge 1$ ($G_2, [\tau]G_2$).
  - Whenever $K \ge 2$ (`g2_count >= 3`), $D \ge 1$ (`g1_count >= 2`) is also required so higher $\mathbb{G}_2$ powers can be pairing-checked against $[\tau]G_1$.
  - Multi-point openings at $k$ distinct points (`open_multi` / `verify_multi`) require $K \ge k$.

### Validation guarantees on `Setup` load

`Setup.from_compressed` and `Setup.from_bytes` default to `SetupValidation.FullPairingCheck`:
1. Enforces exact lengths, `BKZG01` header/reserved-zero/checksum rules, and upper bounds (`MAX_SRS_G1_POINTS`, `MAX_SRS_G2_POINTS`) — failing with `Error.InvalidSetup`.
2. Decodes every $\mathbb{G}_1$ and $\mathbb{G}_2$ point with strict Zcash canonical encoding, on-curve, and **mandatory prime-order subgroup** checks (`blst_p1_affine_in_g1` / `blst_p2_affine_in_g2`) — propagating `Error.MalformedEncoding`, `Error.PointNotOnCurve`, or `Error.PointNotInSubgroup`.
3. Verifies exact canonical BLS12-381 generators at index `0` (`g1[0] == G1`, `g2[0] == G2`).
4. Rejects $\tau = 0$ (`g2[1]` and `g1[1]` cannot be the point at infinity).
5. Verifies $e([\tau]G_1, G_2) = e(G_1, [\tau]G_2)$ (checked in both `FullPairingCheck` and `BasePairingOnly` when $D \ge 1$) and, under `FullPairingCheck`, runs a batched pairing consistency check across all $\mathbb{G}_1$ powers and all $\mathbb{G}_2$ powers. Pass caller-supplied randomness via `from_compressed_with` / `from_bytes_with` when verifying an untrusted SRS interactively. `BasePairingOnly` skips the higher-power pairing batch and should only be used for setups whose higher powers were already verified out-of-band.

### `BKZG01` binary SRS format

`Setup.to_bytes` / `Setup.from_bytes` use a minimal, protocol-agnostic container:
- 6-byte magic `"BKZG01"` + 2 zero reserved bytes
- 8-byte little-endian `g1_count` + 8-byte little-endian `g2_count`
- `48 * g1_count` Zcash-compressed `G1` points
- `96 * g2_count` Zcash-compressed `G2` points
- 32-byte trailing SHA-256 checksum over header and body

### Testing-only setup generation

`Setup.insecure_for_testing(max_degree, max_g2_degree, tau)` derives an SRS from a caller-known $\tau \neq 0$. **Never use this in production:** anyone who knows $\tau$ can forge valid KZG proofs for arbitrary false evaluations.

## Interoperability Verification

`pkg/kzg/kzg_tests.blood` pins byte-for-byte known-answer vectors against:
- Zcash / IETF canonical BLS12-381 $\mathbb{G}_1$ and $\mathbb{G}_2$ generators and strict encoding/subgroup rejection rules.
- Standalone C `supranational/blst` v0.3.17 (`bindings/blst.h`) commitment, single-point opening, and multi-point opening reference vectors.
- Published Ethereum KZG Ceremony monomial powers ($\mathbb{G}_1, \mathbb{G}_2$) loaded through `Setup.from_compressed(..., FullPairingCheck)` and published Ethereum Consensus-Spec `verify_kzg_proof` known-answer vectors (valid, infinity, invalid, off-curve, cofactor, and malformed lengths) — verifying standard protocol-agnostic KZG10 compatibility without introducing EIP-4844 blob conventions.

## Trust boundaries

- **Native FFI is trusted code, not a sandbox.** `pkg/kzg` declares `ffi: Ffi { ... }` in `package.blood` (`caps: []`, `test_caps: []`, `deps: []`). Any package depending on `kzg` must explicitly opt in with `Dep { name: "kzg", allow_ffi: true }` and wire `provide { kzg.BlstSys }` at an authorized root. Code inside `libblst` executes with host process privileges.
- **Narrow, explicit symbol manifest.** `package.blood` lists the exact 29 `blst_*` symbols used by `BlstSys` (no wildcards). All raw extern operations are `priv` on `BlstSys`, so external callers can only reach `libblst` through validated Blood wrappers.
- **Zero `std.Unsafe` in Blood code.** All FFI crossings use typed `@repr(C)` structs (`RawP1`, `RawP1Affine`, `RawP2`, `RawP2Affine`, `RawFp12`, assuming 64-bit `limb_t`), borrowed slices (`@ptr [u8]` / `@ptr mut [u8]`), `i32` flags/predicates matching `blst`'s compiled `src/server.c`, and `std.ffi.CSize`.
- **Thread safety:** `BlstSys` is `shareable`; every bound `blst_*` symbol operates solely on caller-owned buffers with no mutable library globals, and `Setup` is immutable after construction.

## Limitations

1. **64-bit `limb_t` assumption & `blst` v0.3.x ABI:** `RawP1`, `RawP1Affine`, `RawP2`, `RawP2Affine`, and `RawFp12` match `blst` v0.3.x on 64-bit targets (`x86_64` / `arm64`, LP64/LLP64) and require `libblst` at link time (not available on Wasm without a compatible `libblst` archive).
2. **Monomial basis only:** Commitments and openings operate on monomial coefficients $\sum c_i X^i$. Built-in Lagrange-basis SRS, FFT/NTT coset transforms, and protocol-specific domain encodings are intentionally out of scope.
3. **Unblinded KZG10 (not hiding / zero-knowledge):** Standard KZG10 commitments are binding under the $q$-SDH assumption in the algebraic group model, not perfectly hiding for low-entropy polynomials.
4. **Side-channel scope:** Curve operations rely on `blst`. Pure-Blood `Scalar` arithmetic uses branchless carry/borrow add/sub/mul, while `Scalar.inv` and `Scalar.pow_u64` branch on exponent bits (the exponent $r - 2$ in `inv` is public; `pow_u64` is intended for public exponents) and `Polynomial` / `msm_g1` / `msm_g2` skip zero coefficients.
5. **Unaudited wrapper:** `pkg/kzg` is unaudited and unsuitable for production.

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="kzg-BatchOpening"><a class="ref-name" href="#kzg-BatchOpening">kzg.BatchOpening</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood#L121" target="_blank" rel="noopener" title="kzg.BatchOpening on GitHub">pkg/kzg/types.blood ↗</a></div>

```blood sig
pub struct kzg.BatchOpening { commitment: Commitment, point: Scalar, value: Scalar, proof: Proof }
```

One claim `(commitment, point, value, proof)` inside a `verify_batch` call.

<div class="ref-item" id="kzg-Commitment"><a class="ref-name" href="#kzg-Commitment">kzg.Commitment</a><a class="ref-of" href="#of-kzg-Commitment">12 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood#L101" target="_blank" rel="noopener" title="kzg.Commitment on GitHub">pkg/kzg/types.blood ↗</a></div>

```blood sig
pub struct kzg.Commitment
```

Sealed, validated KZG polynomial commitment (`[f(tau)]_1` in canonical 48-byte compressed `G1`).

<div class="ref-members" id="of-kzg-Commitment">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="kzg-Commitment-add" data-of="kzg.Commitment"><a class="ref-name" href="#kzg-Commitment-add">kzg.Commitment.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/sys.blood#L653" target="_blank" rel="noopener" title="kzg.Commitment.add on GitHub">pkg/kzg/sys.blood ↗</a></div>

```blood sig
pub fn kzg.Commitment.add(a: Commitment, b: Commitment) -> Commitment needs { BlstSys }
```

Homomorphic commitment addition: `commit(f) + commit(g) == commit(f + g)`.

<div class="ref-item" id="kzg-Commitment-as_g1" data-of="kzg.Commitment"><a class="ref-name" href="#kzg-Commitment-as_g1">kzg.Commitment.as_g1</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood#L195" target="_blank" rel="noopener" title="kzg.Commitment.as_g1 on GitHub">pkg/kzg/types.blood ↗</a></div>

```blood sig
pub fn kzg.Commitment.as_g1(c: Commitment) -> G1Point
```

Converts a `Commitment` to a `G1Point` without re-validating.

<div class="ref-item" id="kzg-Commitment-from_compressed" data-of="kzg.Commitment"><a class="ref-name" href="#kzg-Commitment-from_compressed">kzg.Commitment.from_compressed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/sys.blood#L638" target="_blank" rel="noopener" title="kzg.Commitment.from_compressed on GitHub">pkg/kzg/sys.blood ↗</a></div>

```blood sig
pub fn kzg.Commitment.from_compressed(bytes: [u8]) -> Commitment needs { BlstSys } fails { Error }
```

Strictly validates and decodes a 48-byte compressed KZG `Commitment`.

<div class="ref-item" id="kzg-Commitment-from_g1" data-of="kzg.Commitment"><a class="ref-name" href="#kzg-Commitment-from_g1">kzg.Commitment.from_g1</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood#L200" target="_blank" rel="noopener" title="kzg.Commitment.from_g1 on GitHub">pkg/kzg/types.blood ↗</a></div>

```blood sig
pub fn kzg.Commitment.from_g1(p: G1Point) -> Commitment
```

Wraps a validated `G1Point` as a `Commitment`.

<div class="ref-item" id="kzg-Commitment-from_uncompressed" data-of="kzg.Commitment"><a class="ref-name" href="#kzg-Commitment-from_uncompressed">kzg.Commitment.from_uncompressed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/sys.blood#L643" target="_blank" rel="noopener" title="kzg.Commitment.from_uncompressed on GitHub">pkg/kzg/sys.blood ↗</a></div>

```blood sig
pub fn kzg.Commitment.from_uncompressed(bytes: [u8]) -> Commitment needs { BlstSys } fails { Error }
```

Strictly validates and decodes a 96-byte uncompressed KZG `Commitment`.

<div class="ref-item" id="kzg-Commitment-identity" data-of="kzg.Commitment"><a class="ref-name" href="#kzg-Commitment-identity">kzg.Commitment.identity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood#L180" target="_blank" rel="noopener" title="kzg.Commitment.identity on GitHub">pkg/kzg/types.blood ↗</a></div>

```blood sig
pub fn kzg.Commitment.identity() -> Commitment
```

Returns the identity commitment (commitment to the zero polynomial).

<div class="ref-item" id="kzg-Commitment-is_identity" data-of="kzg.Commitment"><a class="ref-name" href="#kzg-Commitment-is_identity">kzg.Commitment.is_identity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood#L185" target="_blank" rel="noopener" title="kzg.Commitment.is_identity on GitHub">pkg/kzg/types.blood ↗</a></div>

```blood sig
pub fn kzg.Commitment.is_identity(c: Commitment) -> bool
```

Returns `true` when `c` is the identity commitment.

<div class="ref-item" id="kzg-Commitment-neg" data-of="kzg.Commitment"><a class="ref-name" href="#kzg-Commitment-neg">kzg.Commitment.neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/sys.blood#L663" target="_blank" rel="noopener" title="kzg.Commitment.neg on GitHub">pkg/kzg/sys.blood ↗</a></div>

```blood sig
pub fn kzg.Commitment.neg(a: Commitment) -> Commitment needs { BlstSys }
```

Homomorphic commitment negation: `-commit(f) == commit(-f)`.

<div class="ref-item" id="kzg-Commitment-scale" data-of="kzg.Commitment"><a class="ref-name" href="#kzg-Commitment-scale">kzg.Commitment.scale</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/sys.blood#L668" target="_blank" rel="noopener" title="kzg.Commitment.scale on GitHub">pkg/kzg/sys.blood ↗</a></div>

```blood sig
pub fn kzg.Commitment.scale(a: Commitment, s: Scalar) -> Commitment needs { BlstSys }
```

Homomorphic scalar multiplication: `[s] commit(f) == commit(s * f)`.

<div class="ref-item" id="kzg-Commitment-sub" data-of="kzg.Commitment"><a class="ref-name" href="#kzg-Commitment-sub">kzg.Commitment.sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/sys.blood#L658" target="_blank" rel="noopener" title="kzg.Commitment.sub on GitHub">pkg/kzg/sys.blood ↗</a></div>

```blood sig
pub fn kzg.Commitment.sub(a: Commitment, b: Commitment) -> Commitment needs { BlstSys }
```

Homomorphic commitment subtraction: `commit(f) - commit(g) == commit(f - g)`.

<div class="ref-item" id="kzg-Commitment-to_compressed" data-of="kzg.Commitment"><a class="ref-name" href="#kzg-Commitment-to_compressed">kzg.Commitment.to_compressed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood#L190" target="_blank" rel="noopener" title="kzg.Commitment.to_compressed on GitHub">pkg/kzg/types.blood ↗</a></div>

```blood sig
pub fn kzg.Commitment.to_compressed(c: Commitment) -> [u8; 48]
```

Returns the canonical 48-byte Zcash compressed representation of `c`.

<div class="ref-item" id="kzg-Commitment-to_uncompressed" data-of="kzg.Commitment"><a class="ref-name" href="#kzg-Commitment-to_uncompressed">kzg.Commitment.to_uncompressed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/sys.blood#L648" target="_blank" rel="noopener" title="kzg.Commitment.to_uncompressed on GitHub">pkg/kzg/sys.blood ↗</a></div>

```blood sig
pub fn kzg.Commitment.to_uncompressed(c: Commitment) -> [u8; 96] needs { BlstSys }
```

Encodes a `Commitment` into 96-byte Zcash uncompressed form.

</div>

<div class="ref-item" id="kzg-G1Point"><a class="ref-name" href="#kzg-G1Point">kzg.G1Point</a><a class="ref-of" href="#of-kzg-G1Point">11 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood#L89" target="_blank" rel="noopener" title="kzg.G1Point on GitHub">pkg/kzg/types.blood ↗</a></div>

```blood sig
pub struct kzg.G1Point
```

Sealed, validated BLS12-381 `G1` prime-order subgroup point in canonical 48-byte Zcash compressed form.

<div class="ref-members" id="of-kzg-G1Point">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="kzg-G1Point-add" data-of="kzg.G1Point"><a class="ref-name" href="#kzg-G1Point-add">kzg.G1Point.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/sys.blood#L570" target="_blank" rel="noopener" title="kzg.G1Point.add on GitHub">pkg/kzg/sys.blood ↗</a></div>

```blood sig
pub fn kzg.G1Point.add(a: G1Point, b: G1Point) -> G1Point needs { BlstSys }
```

Group addition `a + b` in `G1`.

<div class="ref-item" id="kzg-G1Point-from_compressed" data-of="kzg.G1Point"><a class="ref-name" href="#kzg-G1Point-from_compressed">kzg.G1Point.from_compressed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/sys.blood#L547" target="_blank" rel="noopener" title="kzg.G1Point.from_compressed on GitHub">pkg/kzg/sys.blood ↗</a></div>

```blood sig
pub fn kzg.G1Point.from_compressed(bytes: [u8]) -> G1Point needs { BlstSys } fails { Error }
```

Strictly validates and decodes a 48-byte Zcash-compressed `G1` point (encoding, curve, and
prime-order subgroup check).

<div class="ref-item" id="kzg-G1Point-from_uncompressed" data-of="kzg.G1Point"><a class="ref-name" href="#kzg-G1Point-from_uncompressed">kzg.G1Point.from_uncompressed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/sys.blood#L556" target="_blank" rel="noopener" title="kzg.G1Point.from_uncompressed on GitHub">pkg/kzg/sys.blood ↗</a></div>

```blood sig
pub fn kzg.G1Point.from_uncompressed(bytes: [u8]) -> G1Point needs { BlstSys } fails { Error }
```

Strictly validates and decodes a 96-byte Zcash-uncompressed `G1` point (rejecting compressed
flag, non-canonical coordinates, off-curve points, and cofactor points).

<div class="ref-item" id="kzg-G1Point-generator" data-of="kzg.G1Point"><a class="ref-name" href="#kzg-G1Point-generator">kzg.G1Point.generator</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/sys.blood#L541" target="_blank" rel="noopener" title="kzg.G1Point.generator on GitHub">pkg/kzg/sys.blood ↗</a></div>

```blood sig
pub fn kzg.G1Point.generator() -> G1Point
```

Returns the canonical BLS12-381 `G1` generator point.

<div class="ref-item" id="kzg-G1Point-identity" data-of="kzg.G1Point"><a class="ref-name" href="#kzg-G1Point-identity">kzg.G1Point.identity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood#L150" target="_blank" rel="noopener" title="kzg.G1Point.identity on GitHub">pkg/kzg/types.blood ↗</a></div>

```blood sig
pub fn kzg.G1Point.identity() -> G1Point
```

Returns the `G1` identity element (point at infinity).

<div class="ref-item" id="kzg-G1Point-is_identity" data-of="kzg.G1Point"><a class="ref-name" href="#kzg-G1Point-is_identity">kzg.G1Point.is_identity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood#L155" target="_blank" rel="noopener" title="kzg.G1Point.is_identity on GitHub">pkg/kzg/types.blood ↗</a></div>

```blood sig
pub fn kzg.G1Point.is_identity(p: G1Point) -> bool
```

Returns `true` when `p` is the `G1` point at infinity.

<div class="ref-item" id="kzg-G1Point-neg" data-of="kzg.G1Point"><a class="ref-name" href="#kzg-G1Point-neg">kzg.G1Point.neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/sys.blood#L595" target="_blank" rel="noopener" title="kzg.G1Point.neg on GitHub">pkg/kzg/sys.blood ↗</a></div>

```blood sig
pub fn kzg.G1Point.neg(a: G1Point) -> G1Point needs { BlstSys }
```

Group negation `-a` in `G1`.

<div class="ref-item" id="kzg-G1Point-scale" data-of="kzg.G1Point"><a class="ref-name" href="#kzg-G1Point-scale">kzg.G1Point.scale</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/sys.blood#L604" target="_blank" rel="noopener" title="kzg.G1Point.scale on GitHub">pkg/kzg/sys.blood ↗</a></div>

```blood sig
pub fn kzg.G1Point.scale(a: G1Point, s: Scalar) -> G1Point needs { BlstSys }
```

Scalar multiplication `[s] a` in `G1`.

<div class="ref-item" id="kzg-G1Point-sub" data-of="kzg.G1Point"><a class="ref-name" href="#kzg-G1Point-sub">kzg.G1Point.sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/sys.blood#L581" target="_blank" rel="noopener" title="kzg.G1Point.sub on GitHub">pkg/kzg/sys.blood ↗</a></div>

```blood sig
pub fn kzg.G1Point.sub(a: G1Point, b: G1Point) -> G1Point needs { BlstSys }
```

Group subtraction `a - b` in `G1`.

<div class="ref-item" id="kzg-G1Point-to_compressed" data-of="kzg.G1Point"><a class="ref-name" href="#kzg-G1Point-to_compressed">kzg.G1Point.to_compressed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood#L160" target="_blank" rel="noopener" title="kzg.G1Point.to_compressed on GitHub">pkg/kzg/types.blood ↗</a></div>

```blood sig
pub fn kzg.G1Point.to_compressed(p: G1Point) -> [u8; 48]
```

Returns the canonical 48-byte Zcash compressed representation of `p`.

<div class="ref-item" id="kzg-G1Point-to_uncompressed" data-of="kzg.G1Point"><a class="ref-name" href="#kzg-G1Point-to_uncompressed">kzg.G1Point.to_uncompressed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/sys.blood#L562" target="_blank" rel="noopener" title="kzg.G1Point.to_uncompressed on GitHub">pkg/kzg/sys.blood ↗</a></div>

```blood sig
pub fn kzg.G1Point.to_uncompressed(p: G1Point) -> [u8; 96] needs { BlstSys }
```

Encodes a validated `G1Point` into 96-byte Zcash uncompressed form.

</div>

<div class="ref-item" id="kzg-G2Point"><a class="ref-name" href="#kzg-G2Point">kzg.G2Point</a><a class="ref-of" href="#of-kzg-G2Point">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood#L95" target="_blank" rel="noopener" title="kzg.G2Point on GitHub">pkg/kzg/types.blood ↗</a></div>

```blood sig
pub struct kzg.G2Point
```

Sealed, validated BLS12-381 `G2` prime-order subgroup point in canonical 96-byte Zcash compressed form.

<div class="ref-members" id="of-kzg-G2Point">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="kzg-G2Point-from_compressed" data-of="kzg.G2Point"><a class="ref-name" href="#kzg-G2Point-from_compressed">kzg.G2Point.from_compressed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/sys.blood#L616" target="_blank" rel="noopener" title="kzg.G2Point.from_compressed on GitHub">pkg/kzg/sys.blood ↗</a></div>

```blood sig
pub fn kzg.G2Point.from_compressed(bytes: [u8]) -> G2Point needs { BlstSys } fails { Error }
```

Strictly validates and decodes a 96-byte Zcash-compressed `G2` point (encoding, curve, and
prime-order subgroup check).

<div class="ref-item" id="kzg-G2Point-from_uncompressed" data-of="kzg.G2Point"><a class="ref-name" href="#kzg-G2Point-from_uncompressed">kzg.G2Point.from_uncompressed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/sys.blood#L624" target="_blank" rel="noopener" title="kzg.G2Point.from_uncompressed on GitHub">pkg/kzg/sys.blood ↗</a></div>

```blood sig
pub fn kzg.G2Point.from_uncompressed(bytes: [u8]) -> G2Point needs { BlstSys } fails { Error }
```

Strictly validates and decodes a 192-byte Zcash-uncompressed `G2` point.

<div class="ref-item" id="kzg-G2Point-generator" data-of="kzg.G2Point"><a class="ref-name" href="#kzg-G2Point-generator">kzg.G2Point.generator</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/sys.blood#L610" target="_blank" rel="noopener" title="kzg.G2Point.generator on GitHub">pkg/kzg/sys.blood ↗</a></div>

```blood sig
pub fn kzg.G2Point.generator() -> G2Point
```

Returns the canonical BLS12-381 `G2` generator point.

<div class="ref-item" id="kzg-G2Point-identity" data-of="kzg.G2Point"><a class="ref-name" href="#kzg-G2Point-identity">kzg.G2Point.identity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood#L165" target="_blank" rel="noopener" title="kzg.G2Point.identity on GitHub">pkg/kzg/types.blood ↗</a></div>

```blood sig
pub fn kzg.G2Point.identity() -> G2Point
```

Returns the `G2` identity element (point at infinity).

<div class="ref-item" id="kzg-G2Point-is_identity" data-of="kzg.G2Point"><a class="ref-name" href="#kzg-G2Point-is_identity">kzg.G2Point.is_identity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood#L170" target="_blank" rel="noopener" title="kzg.G2Point.is_identity on GitHub">pkg/kzg/types.blood ↗</a></div>

```blood sig
pub fn kzg.G2Point.is_identity(p: G2Point) -> bool
```

Returns `true` when `p` is the `G2` point at infinity.

<div class="ref-item" id="kzg-G2Point-to_compressed" data-of="kzg.G2Point"><a class="ref-name" href="#kzg-G2Point-to_compressed">kzg.G2Point.to_compressed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood#L175" target="_blank" rel="noopener" title="kzg.G2Point.to_compressed on GitHub">pkg/kzg/types.blood ↗</a></div>

```blood sig
pub fn kzg.G2Point.to_compressed(p: G2Point) -> [u8; 96]
```

Returns the canonical 96-byte Zcash compressed representation of `p`.

<div class="ref-item" id="kzg-G2Point-to_uncompressed" data-of="kzg.G2Point"><a class="ref-name" href="#kzg-G2Point-to_uncompressed">kzg.G2Point.to_uncompressed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/sys.blood#L630" target="_blank" rel="noopener" title="kzg.G2Point.to_uncompressed on GitHub">pkg/kzg/sys.blood ↗</a></div>

```blood sig
pub fn kzg.G2Point.to_uncompressed(p: G2Point) -> [u8; 192] needs { BlstSys }
```

Encodes a validated `G2Point` into 192-byte Zcash uncompressed form.

</div>

<div class="ref-item" id="kzg-MultiOpening"><a class="ref-name" href="#kzg-MultiOpening">kzg.MultiOpening</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood#L129" target="_blank" rel="noopener" title="kzg.MultiOpening on GitHub">pkg/kzg/types.blood ↗</a></div>

```blood sig
pub struct kzg.MultiOpening { points: std.Vec<Scalar>, values: std.Vec<Scalar>, proof: Proof }
```

Result of opening a single polynomial at multiple distinct points with one `G1` proof.

<div class="ref-item" id="kzg-Opening"><a class="ref-name" href="#kzg-Opening">kzg.Opening</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood#L113" target="_blank" rel="noopener" title="kzg.Opening on GitHub">pkg/kzg/types.blood ↗</a></div>

```blood sig
pub struct kzg.Opening { point: Scalar, value: Scalar, proof: Proof }
```

Result of opening a polynomial at a single point `point`: `value = f(point)` and witness `proof`.

<div class="ref-item" id="kzg-Polynomial"><a class="ref-name" href="#kzg-Polynomial">kzg.Polynomial</a><a class="ref-of" href="#of-kzg-Polynomial">18 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/poly.blood#L12" target="_blank" rel="noopener" title="kzg.Polynomial on GitHub">pkg/kzg/poly.blood ↗</a></div>

```blood sig
pub struct kzg.Polynomial
```

A canonical univariate polynomial `f(X) = c_0 + c_1*X + ... + c_d*X^d` over `Fr`.

<div class="ref-members" id="of-kzg-Polynomial">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="kzg-Polynomial-add" data-of="kzg.Polynomial"><a class="ref-name" href="#kzg-Polynomial-add">kzg.Polynomial.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/poly.blood#L88" target="_blank" rel="noopener" title="kzg.Polynomial.add on GitHub">pkg/kzg/poly.blood ↗</a></div>

```blood sig
pub fn kzg.Polynomial.add(a: Polynomial, b: Polynomial) -> Polynomial
```

Polynomial addition `a(X) + b(X)`.

<div class="ref-item" id="kzg-Polynomial-coeff" data-of="kzg.Polynomial"><a class="ref-name" href="#kzg-Polynomial-coeff">kzg.Polynomial.coeff</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/poly.blood#L64" target="_blank" rel="noopener" title="kzg.Polynomial.coeff on GitHub">pkg/kzg/poly.blood ↗</a></div>

```blood sig
pub fn kzg.Polynomial.coeff(p: Polynomial, i: u64) -> Scalar
```

Returns the coefficient of `X^i` (`Scalar.zero()` when `i >= p.coeff_count()`).

<div class="ref-item" id="kzg-Polynomial-coeff_count" data-of="kzg.Polynomial"><a class="ref-name" href="#kzg-Polynomial-coeff_count">kzg.Polynomial.coeff_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/poly.blood#L59" target="_blank" rel="noopener" title="kzg.Polynomial.coeff_count on GitHub">pkg/kzg/poly.blood ↗</a></div>

```blood sig
pub fn kzg.Polynomial.coeff_count(p: Polynomial) -> u64
```

Returns the number of canonical coefficients (`0` for zero polynomial, `degree + 1` otherwise).

<div class="ref-item" id="kzg-Polynomial-coeffs" data-of="kzg.Polynomial"><a class="ref-name" href="#kzg-Polynomial-coeffs">kzg.Polynomial.coeffs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/poly.blood#L70" target="_blank" rel="noopener" title="kzg.Polynomial.coeffs on GitHub">pkg/kzg/poly.blood ↗</a></div>

```blood sig
pub fn kzg.Polynomial.coeffs(p: Polynomial) -> [Scalar] from { p }
```

Borrows the canonical monomial coefficient slice `[c_0, ..., c_d]`.

<div class="ref-item" id="kzg-Polynomial-constant" data-of="kzg.Polynomial"><a class="ref-name" href="#kzg-Polynomial-constant">kzg.Polynomial.constant</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/poly.blood#L29" target="_blank" rel="noopener" title="kzg.Polynomial.constant on GitHub">pkg/kzg/poly.blood ↗</a></div>

```blood sig
pub fn kzg.Polynomial.constant(c: Scalar) -> Polynomial
```

Returns the constant polynomial `f(X) = c`.

<div class="ref-item" id="kzg-Polynomial-degree" data-of="kzg.Polynomial"><a class="ref-name" href="#kzg-Polynomial-degree">kzg.Polynomial.degree</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/poly.blood#L53" target="_blank" rel="noopener" title="kzg.Polynomial.degree on GitHub">pkg/kzg/poly.blood ↗</a></div>

```blood sig
pub fn kzg.Polynomial.degree(p: Polynomial) -> Option<u64>
```

Returns `Option.None` for the zero polynomial, or `Option.Some(d)` for a degree-`d` polynomial.

<div class="ref-item" id="kzg-Polynomial-div_linear" data-of="kzg.Polynomial"><a class="ref-name" href="#kzg-Polynomial-div_linear">kzg.Polynomial.div_linear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/poly.blood#L152" target="_blank" rel="noopener" title="kzg.Polynomial.div_linear on GitHub">pkg/kzg/poly.blood ↗</a></div>

```blood sig
pub fn kzg.Polynomial.div_linear(p: Polynomial, z: Scalar) -> (Polynomial, Scalar)
```

Exact synthetic (Ruffini) division by `(X - z)`: returns `(q, y)` satisfying
`p(X) = q(X) * (X - z) + y` with `y = p(z)`.

<div class="ref-item" id="kzg-Polynomial-div_rem" data-of="kzg.Polynomial"><a class="ref-name" href="#kzg-Polynomial-div_rem">kzg.Polynomial.div_rem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/poly.blood#L175" target="_blank" rel="noopener" title="kzg.Polynomial.div_rem on GitHub">pkg/kzg/poly.blood ↗</a></div>

```blood sig
pub fn kzg.Polynomial.div_rem(p: Polynomial, divisor: Polynomial) -> (Polynomial, Polynomial) fails { Error }
```

Euclidean polynomial division over `Fr[X]`: returns `(quotient, remainder)` satisfying
`p(X) = quotient(X) * divisor(X) + remainder(X)` with `deg(remainder) < deg(divisor)`.
Fails with `Error.InvalidPolynomial` when `divisor` is the zero polynomial.

<div class="ref-item" id="kzg-Polynomial-evaluate" data-of="kzg.Polynomial"><a class="ref-name" href="#kzg-Polynomial-evaluate">kzg.Polynomial.evaluate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/poly.blood#L75" target="_blank" rel="noopener" title="kzg.Polynomial.evaluate on GitHub">pkg/kzg/poly.blood ↗</a></div>

```blood sig
pub fn kzg.Polynomial.evaluate(p: Polynomial, x: Scalar) -> Scalar
```

Evaluates `p(x)` in `O(d)` using Horner's method.

<div class="ref-item" id="kzg-Polynomial-from_coeffs" data-of="kzg.Polynomial"><a class="ref-name" href="#kzg-Polynomial-from_coeffs">kzg.Polynomial.from_coeffs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/poly.blood#L35" target="_blank" rel="noopener" title="kzg.Polynomial.from_coeffs on GitHub">pkg/kzg/poly.blood ↗</a></div>

```blood sig
pub fn kzg.Polynomial.from_coeffs(coeffs: [Scalar]) -> Polynomial
```

Constructs a canonical polynomial from monomial coefficients `[c_0, c_1, ..., c_d]`.

<div class="ref-item" id="kzg-Polynomial-interpolate" data-of="kzg.Polynomial"><a class="ref-name" href="#kzg-Polynomial-interpolate">kzg.Polynomial.interpolate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/poly.blood#L284" target="_blank" rel="noopener" title="kzg.Polynomial.interpolate on GitHub">pkg/kzg/poly.blood ↗</a></div>

```blood sig
pub fn kzg.Polynomial.interpolate(points: [Scalar], values: [Scalar]) -> Polynomial fails { Error }
```

Lagrange interpolation: returns the unique polynomial `I(X)` of degree `< points.len`
satisfying `I(points[i]) = values[i]` for all `i`.
Fails with `Error.InvalidPolynomial` on empty input, mismatched lengths, or duplicate points.

<div class="ref-item" id="kzg-Polynomial-is_zero" data-of="kzg.Polynomial"><a class="ref-name" href="#kzg-Polynomial-is_zero">kzg.Polynomial.is_zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/poly.blood#L48" target="_blank" rel="noopener" title="kzg.Polynomial.is_zero on GitHub">pkg/kzg/poly.blood ↗</a></div>

```blood sig
pub fn kzg.Polynomial.is_zero(p: Polynomial) -> bool
```

Returns `true` when `p` is the zero polynomial.

<div class="ref-item" id="kzg-Polynomial-mul" data-of="kzg.Polynomial"><a class="ref-name" href="#kzg-Polynomial-mul">kzg.Polynomial.mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/poly.blood#L130" target="_blank" rel="noopener" title="kzg.Polynomial.mul on GitHub">pkg/kzg/poly.blood ↗</a></div>

```blood sig
pub fn kzg.Polynomial.mul(a: Polynomial, b: Polynomial) -> Polynomial
```

Polynomial multiplication `a(X) * b(X)`.

<div class="ref-item" id="kzg-Polynomial-neg" data-of="kzg.Polynomial"><a class="ref-name" href="#kzg-Polynomial-neg">kzg.Polynomial.neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/poly.blood#L110" target="_blank" rel="noopener" title="kzg.Polynomial.neg on GitHub">pkg/kzg/poly.blood ↗</a></div>

```blood sig
pub fn kzg.Polynomial.neg(a: Polynomial) -> Polynomial
```

Polynomial negation `-a(X)`.

<div class="ref-item" id="kzg-Polynomial-scale" data-of="kzg.Polynomial"><a class="ref-name" href="#kzg-Polynomial-scale">kzg.Polynomial.scale</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/poly.blood#L119" target="_blank" rel="noopener" title="kzg.Polynomial.scale on GitHub">pkg/kzg/poly.blood ↗</a></div>

```blood sig
pub fn kzg.Polynomial.scale(a: Polynomial, s: Scalar) -> Polynomial
```

Scalar multiplication `s * a(X)`.

<div class="ref-item" id="kzg-Polynomial-sub" data-of="kzg.Polynomial"><a class="ref-name" href="#kzg-Polynomial-sub">kzg.Polynomial.sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/poly.blood#L99" target="_blank" rel="noopener" title="kzg.Polynomial.sub on GitHub">pkg/kzg/poly.blood ↗</a></div>

```blood sig
pub fn kzg.Polynomial.sub(a: Polynomial, b: Polynomial) -> Polynomial
```

Polynomial subtraction `a(X) - b(X)`.

<div class="ref-item" id="kzg-Polynomial-vanishing" data-of="kzg.Polynomial"><a class="ref-name" href="#kzg-Polynomial-vanishing">kzg.Polynomial.vanishing</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/poly.blood#L241" target="_blank" rel="noopener" title="kzg.Polynomial.vanishing on GitHub">pkg/kzg/poly.blood ↗</a></div>

```blood sig
pub fn kzg.Polynomial.vanishing(points: [Scalar]) -> Polynomial fails { Error }
```

Computes the monic vanishing polynomial `Z(X) = prod_i (X - points[i])`.
Fails with `Error.InvalidPolynomial` when `points` is empty or contains duplicates.

<div class="ref-item" id="kzg-Polynomial-zero" data-of="kzg.Polynomial"><a class="ref-name" href="#kzg-Polynomial-zero">kzg.Polynomial.zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/poly.blood#L24" target="_blank" rel="noopener" title="kzg.Polynomial.zero on GitHub">pkg/kzg/poly.blood ↗</a></div>

```blood sig
pub fn kzg.Polynomial.zero() -> Polynomial
```

Returns the zero polynomial `0`.

</div>

<div class="ref-item" id="kzg-Proof"><a class="ref-name" href="#kzg-Proof">kzg.Proof</a><a class="ref-of" href="#of-kzg-Proof">12 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood#L107" target="_blank" rel="noopener" title="kzg.Proof on GitHub">pkg/kzg/types.blood ↗</a></div>

```blood sig
pub struct kzg.Proof
```

Sealed, validated KZG evaluation proof (`[q(tau)]_1` in canonical 48-byte compressed `G1`).

<div class="ref-members" id="of-kzg-Proof">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="kzg-Proof-add" data-of="kzg.Proof"><a class="ref-name" href="#kzg-Proof-add">kzg.Proof.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/sys.blood#L688" target="_blank" rel="noopener" title="kzg.Proof.add on GitHub">pkg/kzg/sys.blood ↗</a></div>

```blood sig
pub fn kzg.Proof.add(a: Proof, b: Proof) -> Proof needs { BlstSys }
```

Homomorphic proof addition in `G1`.

<div class="ref-item" id="kzg-Proof-as_g1" data-of="kzg.Proof"><a class="ref-name" href="#kzg-Proof-as_g1">kzg.Proof.as_g1</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood#L220" target="_blank" rel="noopener" title="kzg.Proof.as_g1 on GitHub">pkg/kzg/types.blood ↗</a></div>

```blood sig
pub fn kzg.Proof.as_g1(p: Proof) -> G1Point
```

Converts a `Proof` to a `G1Point` without re-validating.

<div class="ref-item" id="kzg-Proof-from_compressed" data-of="kzg.Proof"><a class="ref-name" href="#kzg-Proof-from_compressed">kzg.Proof.from_compressed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/sys.blood#L673" target="_blank" rel="noopener" title="kzg.Proof.from_compressed on GitHub">pkg/kzg/sys.blood ↗</a></div>

```blood sig
pub fn kzg.Proof.from_compressed(bytes: [u8]) -> Proof needs { BlstSys } fails { Error }
```

Strictly validates and decodes a 48-byte compressed KZG `Proof`.

<div class="ref-item" id="kzg-Proof-from_g1" data-of="kzg.Proof"><a class="ref-name" href="#kzg-Proof-from_g1">kzg.Proof.from_g1</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood#L225" target="_blank" rel="noopener" title="kzg.Proof.from_g1 on GitHub">pkg/kzg/types.blood ↗</a></div>

```blood sig
pub fn kzg.Proof.from_g1(p: G1Point) -> Proof
```

Wraps a validated `G1Point` as a `Proof`.

<div class="ref-item" id="kzg-Proof-from_uncompressed" data-of="kzg.Proof"><a class="ref-name" href="#kzg-Proof-from_uncompressed">kzg.Proof.from_uncompressed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/sys.blood#L678" target="_blank" rel="noopener" title="kzg.Proof.from_uncompressed on GitHub">pkg/kzg/sys.blood ↗</a></div>

```blood sig
pub fn kzg.Proof.from_uncompressed(bytes: [u8]) -> Proof needs { BlstSys } fails { Error }
```

Strictly validates and decodes a 96-byte uncompressed KZG `Proof`.

<div class="ref-item" id="kzg-Proof-identity" data-of="kzg.Proof"><a class="ref-name" href="#kzg-Proof-identity">kzg.Proof.identity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood#L205" target="_blank" rel="noopener" title="kzg.Proof.identity on GitHub">pkg/kzg/types.blood ↗</a></div>

```blood sig
pub fn kzg.Proof.identity() -> Proof
```

Returns the identity proof (e.g. opening witness for any constant polynomial).

<div class="ref-item" id="kzg-Proof-is_identity" data-of="kzg.Proof"><a class="ref-name" href="#kzg-Proof-is_identity">kzg.Proof.is_identity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood#L210" target="_blank" rel="noopener" title="kzg.Proof.is_identity on GitHub">pkg/kzg/types.blood ↗</a></div>

```blood sig
pub fn kzg.Proof.is_identity(p: Proof) -> bool
```

Returns `true` when `p` is the identity proof.

<div class="ref-item" id="kzg-Proof-neg" data-of="kzg.Proof"><a class="ref-name" href="#kzg-Proof-neg">kzg.Proof.neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/sys.blood#L698" target="_blank" rel="noopener" title="kzg.Proof.neg on GitHub">pkg/kzg/sys.blood ↗</a></div>

```blood sig
pub fn kzg.Proof.neg(a: Proof) -> Proof needs { BlstSys }
```

Homomorphic proof negation in `G1`.

<div class="ref-item" id="kzg-Proof-scale" data-of="kzg.Proof"><a class="ref-name" href="#kzg-Proof-scale">kzg.Proof.scale</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/sys.blood#L703" target="_blank" rel="noopener" title="kzg.Proof.scale on GitHub">pkg/kzg/sys.blood ↗</a></div>

```blood sig
pub fn kzg.Proof.scale(a: Proof, s: Scalar) -> Proof needs { BlstSys }
```

Homomorphic proof scalar multiplication in `G1`.

<div class="ref-item" id="kzg-Proof-sub" data-of="kzg.Proof"><a class="ref-name" href="#kzg-Proof-sub">kzg.Proof.sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/sys.blood#L693" target="_blank" rel="noopener" title="kzg.Proof.sub on GitHub">pkg/kzg/sys.blood ↗</a></div>

```blood sig
pub fn kzg.Proof.sub(a: Proof, b: Proof) -> Proof needs { BlstSys }
```

Homomorphic proof subtraction in `G1`.

<div class="ref-item" id="kzg-Proof-to_compressed" data-of="kzg.Proof"><a class="ref-name" href="#kzg-Proof-to_compressed">kzg.Proof.to_compressed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood#L215" target="_blank" rel="noopener" title="kzg.Proof.to_compressed on GitHub">pkg/kzg/types.blood ↗</a></div>

```blood sig
pub fn kzg.Proof.to_compressed(p: Proof) -> [u8; 48]
```

Returns the canonical 48-byte Zcash compressed representation of `p`.

<div class="ref-item" id="kzg-Proof-to_uncompressed" data-of="kzg.Proof"><a class="ref-name" href="#kzg-Proof-to_uncompressed">kzg.Proof.to_uncompressed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/sys.blood#L683" target="_blank" rel="noopener" title="kzg.Proof.to_uncompressed on GitHub">pkg/kzg/sys.blood ↗</a></div>

```blood sig
pub fn kzg.Proof.to_uncompressed(p: Proof) -> [u8; 96] needs { BlstSys }
```

Encodes a `Proof` into 96-byte Zcash uncompressed form.

</div>

<div class="ref-item" id="kzg-Scalar"><a class="ref-name" href="#kzg-Scalar">kzg.Scalar</a><a class="ref-of" href="#of-kzg-Scalar">18 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/scalar.blood#L44" target="_blank" rel="noopener" title="kzg.Scalar on GitHub">pkg/kzg/scalar.blood ↗</a></div>

```blood sig
pub struct kzg.Scalar
```

A canonical element of the BLS12-381 scalar field `Fr` (stored in Montgomery form).

Montgomery mapping `x -> x * 2^256 mod r` is a bijection on `[0, r)`, so structural `Eq`
matches mathematical field equality.

<div class="ref-members" id="of-kzg-Scalar">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="kzg-Scalar-add" data-of="kzg.Scalar"><a class="ref-name" href="#kzg-Scalar-add">kzg.Scalar.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/scalar.blood#L237" target="_blank" rel="noopener" title="kzg.Scalar.add on GitHub">pkg/kzg/scalar.blood ↗</a></div>

```blood sig
pub fn kzg.Scalar.add(a: Scalar, b: Scalar) -> Scalar
```

Field addition `(a + b) mod r`.

<div class="ref-item" id="kzg-Scalar-from_be_bytes" data-of="kzg.Scalar"><a class="ref-name" href="#kzg-Scalar-from_be_bytes">kzg.Scalar.from_be_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/scalar.blood#L160" target="_blank" rel="noopener" title="kzg.Scalar.from_be_bytes on GitHub">pkg/kzg/scalar.blood ↗</a></div>

```blood sig
pub fn kzg.Scalar.from_be_bytes(bytes: [u8]) -> Scalar fails { Error }
```

Strictly decodes 32 big-endian bytes into a canonical `Scalar` (`0 <= x < r`).
Fails with `Error.InvalidScalar` if `bytes.len != 32` or the integer is `>= r`.

<div class="ref-item" id="kzg-Scalar-from_be_bytes_mod_order" data-of="kzg.Scalar"><a class="ref-name" href="#kzg-Scalar-from_be_bytes_mod_order">kzg.Scalar.from_be_bytes_mod_order</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/scalar.blood#L177" target="_blank" rel="noopener" title="kzg.Scalar.from_be_bytes_mod_order on GitHub">pkg/kzg/scalar.blood ↗</a></div>

```blood sig
pub fn kzg.Scalar.from_be_bytes_mod_order(bytes: [u8]) -> Scalar
```

Reduces an arbitrary-length big-endian unsigned integer modulo `r`.

Use for wide-reduction of hash outputs (e.g. 64-byte digests for near-uniform Fiat-Shamir
challenges). For strict wire decoding where non-canonical values must be rejected, use
`Scalar.from_be_bytes`.

<div class="ref-item" id="kzg-Scalar-from_le_bytes" data-of="kzg.Scalar"><a class="ref-name" href="#kzg-Scalar-from_le_bytes">kzg.Scalar.from_le_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/scalar.blood#L146" target="_blank" rel="noopener" title="kzg.Scalar.from_le_bytes on GitHub">pkg/kzg/scalar.blood ↗</a></div>

```blood sig
pub fn kzg.Scalar.from_le_bytes(bytes: [u8]) -> Scalar fails { Error }
```

Strictly decodes 32 little-endian bytes into a canonical `Scalar` (`0 <= x < r`).
Fails with `Error.InvalidScalar` if `bytes.len != 32` or the integer is `>= r`.

<div class="ref-item" id="kzg-Scalar-from_le_bytes_mod_order" data-of="kzg.Scalar"><a class="ref-name" href="#kzg-Scalar-from_le_bytes_mod_order">kzg.Scalar.from_le_bytes_mod_order</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/scalar.blood#L197" target="_blank" rel="noopener" title="kzg.Scalar.from_le_bytes_mod_order on GitHub">pkg/kzg/scalar.blood ↗</a></div>

```blood sig
pub fn kzg.Scalar.from_le_bytes_mod_order(bytes: [u8]) -> Scalar
```

Reduces an arbitrary-length little-endian unsigned integer modulo `r`.

For strict wire decoding where non-canonical values must be rejected, use `Scalar.from_le_bytes`.

<div class="ref-item" id="kzg-Scalar-from_u64" data-of="kzg.Scalar"><a class="ref-name" href="#kzg-Scalar-from_u64">kzg.Scalar.from_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/scalar.blood#L134" target="_blank" rel="noopener" title="kzg.Scalar.from_u64 on GitHub">pkg/kzg/scalar.blood ↗</a></div>

```blood sig
pub fn kzg.Scalar.from_u64(v: u64) -> Scalar
```

Constructs a `Scalar` from an unsigned 64-bit integer.

<div class="ref-item" id="kzg-Scalar-hash_to_scalar" data-of="kzg.Scalar"><a class="ref-name" href="#kzg-Scalar-hash_to_scalar">kzg.Scalar.hash_to_scalar</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/scalar.blood#L319" target="_blank" rel="noopener" title="kzg.Scalar.hash_to_scalar on GitHub">pkg/kzg/scalar.blood ↗</a></div>

```blood sig
pub fn kzg.Scalar.hash_to_scalar(domain: [u8], data: [u8]) -> Scalar
```

Derives a domain-separated scalar from `(domain, data)` using 64-byte SHA-256 wide reduction
(`SHA256(0x00 || len(domain) || domain || data) || SHA256(0x01 || len(domain) || domain || data)`),
keeping modular bias below `2^-256`.

<div class="ref-item" id="kzg-Scalar-inv" data-of="kzg.Scalar"><a class="ref-name" href="#kzg-Scalar-inv">kzg.Scalar.inv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/scalar.blood#L297" target="_blank" rel="noopener" title="kzg.Scalar.inv on GitHub">pkg/kzg/scalar.blood ↗</a></div>

```blood sig
pub fn kzg.Scalar.inv(a: Scalar) -> Scalar fails { Error }
```

Field multiplicative inverse `a^{-1} mod r` (Fermat's little theorem `a^(r-2) mod r`).
Fails with `Error.InvalidScalar` when `a == 0`.

<div class="ref-item" id="kzg-Scalar-is_zero" data-of="kzg.Scalar"><a class="ref-name" href="#kzg-Scalar-is_zero">kzg.Scalar.is_zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/scalar.blood#L140" target="_blank" rel="noopener" title="kzg.Scalar.is_zero on GitHub">pkg/kzg/scalar.blood ↗</a></div>

```blood sig
pub fn kzg.Scalar.is_zero(s: Scalar) -> bool
```

Returns `true` when `s == 0`.

<div class="ref-item" id="kzg-Scalar-mul" data-of="kzg.Scalar"><a class="ref-name" href="#kzg-Scalar-mul">kzg.Scalar.mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/scalar.blood#L271" target="_blank" rel="noopener" title="kzg.Scalar.mul on GitHub">pkg/kzg/scalar.blood ↗</a></div>

```blood sig
pub fn kzg.Scalar.mul(a: Scalar, b: Scalar) -> Scalar
```

Field multiplication `(a * b) mod r`.

<div class="ref-item" id="kzg-Scalar-neg" data-of="kzg.Scalar"><a class="ref-name" href="#kzg-Scalar-neg">kzg.Scalar.neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/scalar.blood#L261" target="_blank" rel="noopener" title="kzg.Scalar.neg on GitHub">pkg/kzg/scalar.blood ↗</a></div>

```blood sig
pub fn kzg.Scalar.neg(a: Scalar) -> Scalar
```

Field additive inverse `(-a) mod r`.

<div class="ref-item" id="kzg-Scalar-one" data-of="kzg.Scalar"><a class="ref-name" href="#kzg-Scalar-one">kzg.Scalar.one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/scalar.blood#L129" target="_blank" rel="noopener" title="kzg.Scalar.one on GitHub">pkg/kzg/scalar.blood ↗</a></div>

```blood sig
pub fn kzg.Scalar.one() -> Scalar
```

Multiplicative identity `1` in `Fr`.

<div class="ref-item" id="kzg-Scalar-pow_u64" data-of="kzg.Scalar"><a class="ref-name" href="#kzg-Scalar-pow_u64">kzg.Scalar.pow_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/scalar.blood#L281" target="_blank" rel="noopener" title="kzg.Scalar.pow_u64 on GitHub">pkg/kzg/scalar.blood ↗</a></div>

```blood sig
pub fn kzg.Scalar.pow_u64(a: Scalar, exp: u64) -> Scalar
```

Exponentiation `a^exp mod r` by binary square-and-multiply.

<div class="ref-item" id="kzg-Scalar-square" data-of="kzg.Scalar"><a class="ref-name" href="#kzg-Scalar-square">kzg.Scalar.square</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/scalar.blood#L276" target="_blank" rel="noopener" title="kzg.Scalar.square on GitHub">pkg/kzg/scalar.blood ↗</a></div>

```blood sig
pub fn kzg.Scalar.square(a: Scalar) -> Scalar
```

Field squaring `a^2 mod r`.

<div class="ref-item" id="kzg-Scalar-sub" data-of="kzg.Scalar"><a class="ref-name" href="#kzg-Scalar-sub">kzg.Scalar.sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/scalar.blood#L246" target="_blank" rel="noopener" title="kzg.Scalar.sub on GitHub">pkg/kzg/scalar.blood ↗</a></div>

```blood sig
pub fn kzg.Scalar.sub(a: Scalar, b: Scalar) -> Scalar
```

Field subtraction `(a - b) mod r`.

<div class="ref-item" id="kzg-Scalar-to_be_bytes" data-of="kzg.Scalar"><a class="ref-name" href="#kzg-Scalar-to_be_bytes">kzg.Scalar.to_be_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/scalar.blood#L226" target="_blank" rel="noopener" title="kzg.Scalar.to_be_bytes on GitHub">pkg/kzg/scalar.blood ↗</a></div>

```blood sig
pub fn kzg.Scalar.to_be_bytes(s: Scalar) -> [u8; 32]
```

Encodes `s` as 32 canonical big-endian bytes (`0 <= value < r`).

<div class="ref-item" id="kzg-Scalar-to_le_bytes" data-of="kzg.Scalar"><a class="ref-name" href="#kzg-Scalar-to_le_bytes">kzg.Scalar.to_le_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/scalar.blood#L215" target="_blank" rel="noopener" title="kzg.Scalar.to_le_bytes on GitHub">pkg/kzg/scalar.blood ↗</a></div>

```blood sig
pub fn kzg.Scalar.to_le_bytes(s: Scalar) -> [u8; 32]
```

Encodes `s` as 32 canonical little-endian bytes (`0 <= value < r`).

<div class="ref-item" id="kzg-Scalar-zero" data-of="kzg.Scalar"><a class="ref-name" href="#kzg-Scalar-zero">kzg.Scalar.zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/scalar.blood#L124" target="_blank" rel="noopener" title="kzg.Scalar.zero on GitHub">pkg/kzg/scalar.blood ↗</a></div>

```blood sig
pub fn kzg.Scalar.zero() -> Scalar
```

Additive identity `0` in `Fr`.

</div>

<div class="ref-item" id="kzg-Setup"><a class="ref-name" href="#kzg-Setup">kzg.Setup</a><a class="ref-of" href="#of-kzg-Setup">13 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/setup.blood#L20" target="_blank" rel="noopener" title="kzg.Setup on GitHub">pkg/kzg/setup.blood ↗</a></div>

```blood sig
pub struct kzg.Setup
```

Validated, immutable BLS12-381 KZG10 trusted setup (monomial powers of `tau` in `G1` and `G2`).

Stores pre-decoded, subgroup-verified affine points in pure Blood `Vec`s — zero C heap
management and zero cleanup handles required.

<div class="ref-members" id="of-kzg-Setup">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="kzg-Setup-export_compressed" data-of="kzg.Setup"><a class="ref-name" href="#kzg-Setup-export_compressed">kzg.Setup.export_compressed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/setup.blood#L242" target="_blank" rel="noopener" title="kzg.Setup.export_compressed on GitHub">pkg/kzg/setup.blood ↗</a></div>

```blood sig
pub fn kzg.Setup.export_compressed(setup: Setup) -> (Vec<u8>, Vec<u8>) needs { BlstSys }
```

Exports the compressed `G1` and `G2` power tables of `setup`.

<div class="ref-item" id="kzg-Setup-fingerprint" data-of="kzg.Setup"><a class="ref-name" href="#kzg-Setup-fingerprint">kzg.Setup.fingerprint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/setup.blood#L353" target="_blank" rel="noopener" title="kzg.Setup.fingerprint on GitHub">pkg/kzg/setup.blood ↗</a></div>

```blood sig
pub fn kzg.Setup.fingerprint(s: Setup) -> [u8; 32]
```

Domain-separated SHA-256 fingerprint of this setup's canonical compressed `G1` and `G2` points.

<div class="ref-item" id="kzg-Setup-from_bytes" data-of="kzg.Setup"><a class="ref-name" href="#kzg-Setup-from_bytes">kzg.Setup.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/setup.blood#L202" target="_blank" rel="noopener" title="kzg.Setup.from_bytes on GitHub">pkg/kzg/setup.blood ↗</a></div>

```blood sig
pub fn kzg.Setup.from_bytes(data: [u8]) -> Setup needs { BlstSys } fails { Error }
```

Loads and validates a trusted setup from `pkg/kzg`'s protocol-agnostic `BKZG01` binary container
(magic, reserved zeros, `g1_count`, `g2_count`, compressed `G1` powers, compressed `G2` powers,
trailing 32-byte SHA-256 checksum) with `SetupValidation.FullPairingCheck`.

Container framing, magic, reserved-byte, count-limit, length, and SHA-256 checksum failures
return `Error.InvalidSetup`; point-decoding failures from the embedded points propagate as
`Error.MalformedEncoding`, `Error.PointNotOnCurve`, or `Error.PointNotInSubgroup`.

<div class="ref-item" id="kzg-Setup-from_bytes_with" data-of="kzg.Setup"><a class="ref-name" href="#kzg-Setup-from_bytes_with">kzg.Setup.from_bytes_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/setup.blood#L208" target="_blank" rel="noopener" title="kzg.Setup.from_bytes_with on GitHub">pkg/kzg/setup.blood ↗</a></div>

```blood sig
pub fn kzg.Setup.from_bytes_with(data: [u8], validation: SetupValidation, entropy: [u8]) -> Setup needs { BlstSys } fails { Error }
```

Loads and validates a trusted setup from `BKZG01` bytes with an explicit validation policy and
optional caller-supplied `entropy`.

<div class="ref-item" id="kzg-Setup-from_compressed" data-of="kzg.Setup"><a class="ref-name" href="#kzg-Setup-from_compressed">kzg.Setup.from_compressed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/setup.blood#L90" target="_blank" rel="noopener" title="kzg.Setup.from_compressed on GitHub">pkg/kzg/setup.blood ↗</a></div>

```blood sig
pub fn kzg.Setup.from_compressed(g1_bytes: [u8], g2_bytes: [u8]) -> Setup needs { BlstSys } fails { Error }
```

Loads and validates a trusted setup from tightly packed canonical compressed points:
`g1_bytes` (`48 * (D + 1)` bytes: `[G1, [tau]G1, ..., [tau^D]G1]`, `1 <= D + 1 <= MAX_SRS_G1_POINTS`) and
`g2_bytes` (`96 * (K + 1)` bytes: `[G2, [tau]G2, ..., [tau^K]G2]`, `2 <= K + 1 <= MAX_SRS_G2_POINTS`).

When `K >= 2` (`g2_count >= 3`), `D >= 1` (`g1_count >= 2`) is also required so higher `G2`
powers can be pairing-checked against `[tau]G1`.

Defaults to `SetupValidation.FullPairingCheck`, verifying every point's encoding, curve
membership, prime-order subgroup, generators, `tau != 0`, and pairing consistency across all
`G1` and `G2` powers. Point-decoding failures propagate as `Error.MalformedEncoding`,
`Error.PointNotOnCurve`, or `Error.PointNotInSubgroup`; structural, generator, zero-`tau`,
and pairing-consistency failures return `Error.InvalidSetup`.

<div class="ref-item" id="kzg-Setup-from_compressed_with" data-of="kzg.Setup"><a class="ref-name" href="#kzg-Setup-from_compressed_with">kzg.Setup.from_compressed_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/setup.blood#L99" target="_blank" rel="noopener" title="kzg.Setup.from_compressed_with on GitHub">pkg/kzg/setup.blood ↗</a></div>

```blood sig
pub fn kzg.Setup.from_compressed_with(g1_bytes: [u8], g2_bytes: [u8], validation: SetupValidation, entropy: [u8]) -> Setup needs { BlstSys } fails { Error }
```

Loads and validates a trusted setup from compressed points with an explicit `SetupValidation`
policy and optional caller-supplied `entropy` (mixed into the batched pairing challenge).

<div class="ref-item" id="kzg-Setup-g1_count" data-of="kzg.Setup"><a class="ref-name" href="#kzg-Setup-g1_count">kzg.Setup.g1_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/setup.blood#L347" target="_blank" rel="noopener" title="kzg.Setup.g1_count on GitHub">pkg/kzg/setup.blood ↗</a></div>

```blood sig
pub fn kzg.Setup.g1_count(s: Setup) -> u64
```

Number of `G1` powers of `tau` in this setup.

<div class="ref-item" id="kzg-Setup-g2_count" data-of="kzg.Setup"><a class="ref-name" href="#kzg-Setup-g2_count">kzg.Setup.g2_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/setup.blood#L350" target="_blank" rel="noopener" title="kzg.Setup.g2_count on GitHub">pkg/kzg/setup.blood ↗</a></div>

```blood sig
pub fn kzg.Setup.g2_count(s: Setup) -> u64
```

Number of `G2` powers of `tau` in this setup.

<div class="ref-item" id="kzg-Setup-insecure_for_testing" data-of="kzg.Setup"><a class="ref-name" href="#kzg-Setup-insecure_for_testing">kzg.Setup.insecure_for_testing</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/setup.blood#L291" target="_blank" rel="noopener" title="kzg.Setup.insecure_for_testing on GitHub">pkg/kzg/setup.blood ↗</a></div>

```blood sig
pub fn kzg.Setup.insecure_for_testing(max_degree: u64, max_g2_degree: u64, tau: Scalar) -> Setup needs { BlstSys } fails { Error }
```

Generates a deterministic trusted setup from a caller-known secret `tau` (`tau != 0`).

Preconditions: `tau != 0` (else `Error.InvalidScalar`), `max_degree < MAX_SRS_G1_POINTS`,
`1 <= max_g2_degree < MAX_SRS_G2_POINTS`, and `max_degree >= 1` whenever `max_g2_degree >= 2`
(else `Error.InvalidSetup`).

**WARNING — TESTING ONLY:** Anyone who knows `tau` can forge arbitrary KZG opening proofs
for any commitment. Never use this constructor in production; load an externally generated
MPC Powers-of-Tau ceremony via `Setup.from_compressed` or `Setup.from_bytes` instead.

<div class="ref-item" id="kzg-Setup-max_coeffs" data-of="kzg.Setup"><a class="ref-name" href="#kzg-Setup-max_coeffs">kzg.Setup.max_coeffs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/setup.blood#L341" target="_blank" rel="noopener" title="kzg.Setup.max_coeffs on GitHub">pkg/kzg/setup.blood ↗</a></div>

```blood sig
pub fn kzg.Setup.max_coeffs(s: Setup) -> u64
```

Maximum number of monomial coefficients supported (`g1_count()`).

<div class="ref-item" id="kzg-Setup-max_degree" data-of="kzg.Setup"><a class="ref-name" href="#kzg-Setup-max_degree">kzg.Setup.max_degree</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/setup.blood#L338" target="_blank" rel="noopener" title="kzg.Setup.max_degree on GitHub">pkg/kzg/setup.blood ↗</a></div>

```blood sig
pub fn kzg.Setup.max_degree(s: Setup) -> u64
```

Maximum polynomial degree supported for `G1` commitments (`g1_count() - 1`).

<div class="ref-item" id="kzg-Setup-max_g2_degree" data-of="kzg.Setup"><a class="ref-name" href="#kzg-Setup-max_g2_degree">kzg.Setup.max_g2_degree</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/setup.blood#L344" target="_blank" rel="noopener" title="kzg.Setup.max_g2_degree on GitHub">pkg/kzg/setup.blood ↗</a></div>

```blood sig
pub fn kzg.Setup.max_g2_degree(s: Setup) -> u64
```

Maximum vanishing-polynomial degree supported in `G2` (`g2_count() - 1`, at least `1`).

<div class="ref-item" id="kzg-Setup-to_bytes" data-of="kzg.Setup"><a class="ref-name" href="#kzg-Setup-to_bytes">kzg.Setup.to_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/setup.blood#L258" target="_blank" rel="noopener" title="kzg.Setup.to_bytes on GitHub">pkg/kzg/setup.blood ↗</a></div>

```blood sig
pub fn kzg.Setup.to_bytes(setup: Setup) -> Vec<u8> needs { BlstSys }
```

Serializes `setup` directly into the checksummed `BKZG01` binary container format using a
single output buffer allocation.

</div>


## Enums

<div class="ref-item" id="kzg-Error"><a class="ref-name" href="#kzg-Error">kzg.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood#L39" target="_blank" rel="noopener" title="kzg.Error on GitHub">pkg/kzg/types.blood ↗</a></div>

```blood sig
pub enum kzg.Error { MalformedEncoding, PointNotOnCurve, PointNotInSubgroup, InvalidScalar, InvalidSetup, DegreeTooLarge, InvalidPolynomial, InvalidInput }
```

Closed failure set for `pkg/kzg` operations.

- `MalformedEncoding`: Byte encoding is malformed (wrong length, invalid Zcash flags, or coordinate >= field modulus).
- `PointNotOnCurve`: Decoded curve point does not lie on the BLS12-381 curve.
- `PointNotInSubgroup`: Decoded curve point is on the curve but outside the prime-order subgroup (`G1` or `G2`).
- `InvalidScalar`: Scalar is non-canonical (`>= r`) or is zero where a non-zero scalar is required.
- `InvalidSetup`: Trusted setup (SRS) is invalid (bad lengths, wrong generators, `tau == 0`, checksum mismatch, or failed pairing power-consistency check).
- `DegreeTooLarge`: Polynomial degree or multi-point opening size exceeds the trusted setup's capacity.
- `InvalidPolynomial`: Polynomial operation preconditions violated (zero divisor, empty or duplicate evaluation points).
- `InvalidInput`: Structural argument error (e.g. batch count exceeds `MAX_BATCH_OPENINGS`).

<div class="ref-item" id="kzg-SetupValidation"><a class="ref-name" href="#kzg-SetupValidation">kzg.SetupValidation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood#L77" target="_blank" rel="noopener" title="kzg.SetupValidation on GitHub">pkg/kzg/types.blood ↗</a></div>

```blood sig
pub enum kzg.SetupValidation { FullPairingCheck, BasePairingOnly }
```

Validation policy applied when loading an externally supplied trusted setup (SRS).

- `FullPairingCheck`: Validates every `G1`/`G2` encoding, curve membership, prime-order subgroup, canonical generators, non-zero `tau`, and batched pairing consistency across ALL `G1` and `G2` powers.
- `BasePairingOnly`: Validates every `G1`/`G2` encoding, curve membership, prime-order subgroup, canonical generators, non-zero `tau`, and the base pairing `e([tau]G1, G2) == e(G1, [tau]G2)`. Use only when loading a ceremony file whose higher powers were already verified out-of-band.

<div class="ref-item" id="kzg-VerifyResult"><a class="ref-name" href="#kzg-VerifyResult">kzg.VerifyResult</a><a class="ref-of" href="#of-kzg-VerifyResult">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood#L65" target="_blank" rel="noopener" title="kzg.VerifyResult on GitHub">pkg/kzg/types.blood ↗</a></div>

```blood sig
pub enum kzg.VerifyResult { Valid, Invalid }
```

Cryptographic verification verdict for KZG opening proofs.

Structural/precondition errors fail via `Error`; well-formed inputs whose pairing equation holds
return `VerifyResult.Valid`, and well-formed inputs whose pairing equation does not hold return
`VerifyResult.Invalid`.

<div class="ref-members" id="of-kzg-VerifyResult">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="kzg-VerifyResult-is_valid" data-of="kzg.VerifyResult"><a class="ref-name" href="#kzg-VerifyResult-is_valid">kzg.VerifyResult.is_valid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood#L71" target="_blank" rel="noopener" title="kzg.VerifyResult.is_valid on GitHub">pkg/kzg/types.blood ↗</a></div>

```blood sig
pub fn kzg.VerifyResult.is_valid(r: VerifyResult) -> bool
```

Returns `true` strictly when verification succeeded.

</div>


## Services

<div class="ref-item" id="kzg-BlstSys"><a class="ref-name" href="#kzg-BlstSys">kzg.BlstSys</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/sys.blood#L124" target="_blank" rel="noopener" title="kzg.BlstSys on GitHub">pkg/kzg/sys.blood ↗</a></div>

```blood sig
pub shareable extern service kzg.BlstSys
```

Native `libblst` capability service (exact 29-symbol allowlist, zero C wrapper sources).

Marked `shareable` because every bound `blst` entry point operates solely on caller-owned
buffers with zero mutable library globals, making concurrent verification and commitment
computation across `Tasks` workers safe.


## Functions

<div class="ref-item" id="kzg-commit"><a class="ref-name" href="#kzg-commit">kzg.commit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/kzg.blood#L10" target="_blank" rel="noopener" title="kzg.commit on GitHub">pkg/kzg/kzg.blood ↗</a></div>

```blood sig
pub fn kzg.commit(setup: Setup, poly: Polynomial) -> Commitment needs { BlstSys } fails { Error }
```

Commits to a canonical `Polynomial` `f(X)` under `setup`, returning `C = [f(tau)]_1`.
Fails with `Error.DegreeTooLarge` when `poly.coeff_count() > setup.max_coeffs()`.

<div class="ref-item" id="kzg-commit_coeffs"><a class="ref-name" href="#kzg-commit_coeffs">kzg.commit_coeffs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/kzg.blood#L16" target="_blank" rel="noopener" title="kzg.commit_coeffs on GitHub">pkg/kzg/kzg.blood ↗</a></div>

```blood sig
pub fn kzg.commit_coeffs(setup: Setup, coeffs: [Scalar]) -> Commitment needs { BlstSys } fails { Error }
```

Commits to raw monomial coefficients `[c_0, c_1, ..., c_d]` under `setup`.
Strictly rejects `coeffs.len > setup.max_coeffs()` with `Error.DegreeTooLarge`.

<div class="ref-item" id="kzg-open"><a class="ref-name" href="#kzg-open">kzg.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/kzg.blood#L26" target="_blank" rel="noopener" title="kzg.open on GitHub">pkg/kzg/kzg.blood ↗</a></div>

```blood sig
pub fn kzg.open(setup: Setup, poly: Polynomial, point: Scalar) -> Opening needs { BlstSys } fails { Error }
```

Opens `poly` at evaluation point `point`, returning `Opening { point, value: poly(point), proof }`
where `proof = [(poly(tau) - poly(point)) / (tau - point)]_1`.
Fails with `Error.DegreeTooLarge` when `poly.coeff_count() > setup.max_coeffs()`.

<div class="ref-item" id="kzg-open_multi"><a class="ref-name" href="#kzg-open_multi">kzg.open_multi</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/kzg.blood#L206" target="_blank" rel="noopener" title="kzg.open_multi on GitHub">pkg/kzg/kzg.blood ↗</a></div>

```blood sig
pub fn kzg.open_multi(setup: Setup, poly: Polynomial, points: [Scalar]) -> MultiOpening needs { BlstSys } fails { Error }
```

Opens a single polynomial `poly` simultaneously at multiple distinct points `points`,
producing one `G1` witness `proof = [(poly(tau) - I(tau)) / Z(tau)]_1` where `I` interpolates
`(points[i], poly(points[i]))` and `Z(X) = prod (X - points[i])`.

Requires `points.len >= 1`, all points pairwise distinct, `poly.coeff_count() <= setup.max_coeffs()`,
and `points.len <= setup.max_g2_degree()` (checked before scanning for duplicates, so verifiers
can commit `Z(X)` in `G2`).

<div class="ref-item" id="kzg-verify"><a class="ref-name" href="#kzg-verify">kzg.verify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/kzg.blood#L35" target="_blank" rel="noopener" title="kzg.verify on GitHub">pkg/kzg/kzg.blood ↗</a></div>

```blood sig
pub fn kzg.verify(setup: Setup, commitment: Commitment, point: Scalar, value: Scalar, proof: Proof) -> VerifyResult needs { BlstSys }
```

Verifies a single KZG10 opening claim:
`e(commitment - [value]G1, G2) == e(proof, [tau]G2 - [point]G2)`.

<div class="ref-item" id="kzg-verify_batch"><a class="ref-name" href="#kzg-verify_batch">kzg.verify_batch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/kzg.blood#L124" target="_blank" rel="noopener" title="kzg.verify_batch on GitHub">pkg/kzg/kzg.blood ↗</a></div>

```blood sig
pub fn kzg.verify_batch(setup: Setup, items: [BatchOpening]) -> VerifyResult needs { BlstSys } fails { Error }
```

Verifies a batch of KZG10 opening claims in two pairings using a deterministic, domain-separated
Fiat-Shamir challenge bound to `setup.fingerprint()` and all batch items.

Returns `VerifyResult.Valid` for an empty slice and delegates 1-item slices directly to `verify`.
Fails with `Error.InvalidInput` when `items.len > MAX_BATCH_OPENINGS`.

For callers requiring an interactive/randomized linear combination, use
`verify_batch_with_challenge` with a fresh non-zero random `Scalar`.

<div class="ref-item" id="kzg-verify_batch_with_challenge"><a class="ref-name" href="#kzg-verify_batch_with_challenge">kzg.verify_batch_with_challenge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/kzg.blood#L140" target="_blank" rel="noopener" title="kzg.verify_batch_with_challenge on GitHub">pkg/kzg/kzg.blood ↗</a></div>

```blood sig
pub fn kzg.verify_batch_with_challenge(setup: Setup, items: [BatchOpening], challenge: Scalar) -> VerifyResult needs { BlstSys } fails { Error }
```

Verifies a batch of KZG10 opening claims in two pairings using explicit weights
`[1, challenge, challenge^2, ..., challenge^{n-1}]`.

Fails with `Error.InvalidScalar` if `challenge == 0` (checked even when `items.len <= 1`),
and with `Error.InvalidInput` when `items.len > MAX_BATCH_OPENINGS`. Returns
`VerifyResult.Valid` for an empty slice and delegates 1-item slices to `verify`.

<div class="ref-item" id="kzg-verify_multi"><a class="ref-name" href="#kzg-verify_multi">kzg.verify_multi</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/kzg.blood#L243" target="_blank" rel="noopener" title="kzg.verify_multi on GitHub">pkg/kzg/kzg.blood ↗</a></div>

```blood sig
pub fn kzg.verify_multi(setup: Setup, commitment: Commitment, points: [Scalar], values: [Scalar], proof: Proof) -> VerifyResult needs { BlstSys } fails { Error }
```

Verifies a multi-point KZG10 opening on a single commitment using `G2` powers of `tau`:
`e(commitment - [I(tau)]_1, G2) == e(proof, [Z(tau)]_2)`.

Fails with `Error.InvalidPolynomial` on empty, mismatched, or duplicate `points`, and
`Error.DegreeTooLarge` when `points.len > setup.max_g2_degree()` (checked before scanning for
duplicates). If the interpolated polynomial `I(X)` exceeds `setup.max_degree()`, returns
`VerifyResult.Invalid` because no polynomial within the setup's degree bound can produce those
evaluations.

<div class="ref-item" id="kzg-verify_multi_opening"><a class="ref-name" href="#kzg-verify_multi_opening">kzg.verify_multi_opening</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/kzg.blood#L285" target="_blank" rel="noopener" title="kzg.verify_multi_opening on GitHub">pkg/kzg/kzg.blood ↗</a></div>

```blood sig
pub fn kzg.verify_multi_opening(setup: Setup, commitment: Commitment, opening: MultiOpening) -> VerifyResult needs { BlstSys } fails { Error }
```

Convenience wrapper for `verify_multi` taking a `MultiOpening`.

<div class="ref-item" id="kzg-verify_opening"><a class="ref-name" href="#kzg-verify_opening">kzg.verify_opening</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/kzg.blood#L73" target="_blank" rel="noopener" title="kzg.verify_opening on GitHub">pkg/kzg/kzg.blood ↗</a></div>

```blood sig
pub fn kzg.verify_opening(setup: Setup, commitment: Commitment, opening: Opening) -> VerifyResult needs { BlstSys }
```

Convenience wrapper for `verify` taking an `Opening`.


## Constants

<div class="ref-item" id="kzg-COMMITMENT_LEN"><a class="ref-name" href="#kzg-COMMITMENT_LEN">kzg.COMMITMENT_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood#L23" target="_blank" rel="noopener" title="kzg.COMMITMENT_LEN on GitHub">pkg/kzg/types.blood ↗</a></div>

```blood sig
pub const kzg.COMMITMENT_LEN: u64
```

Canonical byte length of a compressed KZG commitment (`G1`).

<div class="ref-item" id="kzg-G1_COMPRESSED_LEN"><a class="ref-name" href="#kzg-G1_COMPRESSED_LEN">kzg.G1_COMPRESSED_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood#L11" target="_blank" rel="noopener" title="kzg.G1_COMPRESSED_LEN on GitHub">pkg/kzg/types.blood ↗</a></div>

```blood sig
pub const kzg.G1_COMPRESSED_LEN: u64
```

Canonical byte length of a Zcash-compressed BLS12-381 `G1` point.

<div class="ref-item" id="kzg-G1_UNCOMPRESSED_LEN"><a class="ref-name" href="#kzg-G1_UNCOMPRESSED_LEN">kzg.G1_UNCOMPRESSED_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood#L14" target="_blank" rel="noopener" title="kzg.G1_UNCOMPRESSED_LEN on GitHub">pkg/kzg/types.blood ↗</a></div>

```blood sig
pub const kzg.G1_UNCOMPRESSED_LEN: u64
```

Byte length of a Zcash-uncompressed BLS12-381 `G1` point.

<div class="ref-item" id="kzg-G2_COMPRESSED_LEN"><a class="ref-name" href="#kzg-G2_COMPRESSED_LEN">kzg.G2_COMPRESSED_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood#L17" target="_blank" rel="noopener" title="kzg.G2_COMPRESSED_LEN on GitHub">pkg/kzg/types.blood ↗</a></div>

```blood sig
pub const kzg.G2_COMPRESSED_LEN: u64
```

Canonical byte length of a Zcash-compressed BLS12-381 `G2` point.

<div class="ref-item" id="kzg-G2_UNCOMPRESSED_LEN"><a class="ref-name" href="#kzg-G2_UNCOMPRESSED_LEN">kzg.G2_UNCOMPRESSED_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood#L20" target="_blank" rel="noopener" title="kzg.G2_UNCOMPRESSED_LEN on GitHub">pkg/kzg/types.blood ↗</a></div>

```blood sig
pub const kzg.G2_UNCOMPRESSED_LEN: u64
```

Byte length of a Zcash-uncompressed BLS12-381 `G2` point.

<div class="ref-item" id="kzg-MAX_BATCH_OPENINGS"><a class="ref-name" href="#kzg-MAX_BATCH_OPENINGS">kzg.MAX_BATCH_OPENINGS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood#L35" target="_blank" rel="noopener" title="kzg.MAX_BATCH_OPENINGS on GitHub">pkg/kzg/types.blood ↗</a></div>

```blood sig
pub const kzg.MAX_BATCH_OPENINGS: u64
```

Upper bound on openings admitted in a single `verify_batch` call.

<div class="ref-item" id="kzg-MAX_SRS_G1_POINTS"><a class="ref-name" href="#kzg-MAX_SRS_G1_POINTS">kzg.MAX_SRS_G1_POINTS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood#L29" target="_blank" rel="noopener" title="kzg.MAX_SRS_G1_POINTS on GitHub">pkg/kzg/types.blood ↗</a></div>

```blood sig
pub const kzg.MAX_SRS_G1_POINTS: u64
```

Upper bound on `G1` SRS points admitted by `Setup` constructors (prevents OOM DoS).

<div class="ref-item" id="kzg-MAX_SRS_G2_POINTS"><a class="ref-name" href="#kzg-MAX_SRS_G2_POINTS">kzg.MAX_SRS_G2_POINTS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood#L32" target="_blank" rel="noopener" title="kzg.MAX_SRS_G2_POINTS on GitHub">pkg/kzg/types.blood ↗</a></div>

```blood sig
pub const kzg.MAX_SRS_G2_POINTS: u64
```

Upper bound on `G2` SRS points admitted by `Setup` constructors (prevents OOM DoS).

<div class="ref-item" id="kzg-PROOF_LEN"><a class="ref-name" href="#kzg-PROOF_LEN">kzg.PROOF_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood#L26" target="_blank" rel="noopener" title="kzg.PROOF_LEN on GitHub">pkg/kzg/types.blood ↗</a></div>

```blood sig
pub const kzg.PROOF_LEN: u64
```

Canonical byte length of a compressed KZG opening proof (`G1`).

<div class="ref-item" id="kzg-SCALAR_LEN"><a class="ref-name" href="#kzg-SCALAR_LEN">kzg.SCALAR_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood#L8" target="_blank" rel="noopener" title="kzg.SCALAR_LEN on GitHub">pkg/kzg/types.blood ↗</a></div>

```blood sig
pub const kzg.SCALAR_LEN: u64
```

Canonical byte length of a BLS12-381 scalar (`Fr`) element.


## Trait implementations

<p class="ref-impls"><code id="kzg-Eq_for_BatchOpening">Eq for kzg.BatchOpening</code> <code id="kzg-Eq_for_Commitment">Eq for kzg.Commitment</code> <code id="kzg-Eq_for_Error">Eq for kzg.Error</code> <code id="kzg-Eq_for_G1Point">Eq for kzg.G1Point</code> <code id="kzg-Eq_for_G2Point">Eq for kzg.G2Point</code> <code id="kzg-Eq_for_Opening">Eq for kzg.Opening</code> <code id="kzg-Eq_for_Polynomial">Eq for kzg.Polynomial</code> <code id="kzg-Eq_for_Proof">Eq for kzg.Proof</code> <code id="kzg-Eq_for_RawP1Affine">std.Eq for kzg.RawP1Affine</code> <code id="kzg-Eq_for_RawP2Affine">std.Eq for kzg.RawP2Affine</code> <code id="kzg-Eq_for_Scalar">Eq for kzg.Scalar</code> <code id="kzg-Eq_for_SetupValidation">Eq for kzg.SetupValidation</code> <code id="kzg-Eq_for_VerifyResult">Eq for kzg.VerifyResult</code> <code id="kzg-Show_for_Error">Show for kzg.Error</code> <code id="kzg-Show_for_SetupValidation">Show for kzg.SetupValidation</code> <code id="kzg-Show_for_VerifyResult">Show for kzg.VerifyResult</code></p>


## Files

| File | Items |
|---|---|
| [pkg/kzg/kzg.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/kzg.blood) | 10 |
| [pkg/kzg/poly.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/poly.blood) | 19 |
| [pkg/kzg/scalar.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/scalar.blood) | 19 |
| [pkg/kzg/setup.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/setup.blood) | 14 |
| [pkg/kzg/sys.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/sys.blood) | 27 |
| [pkg/kzg/types.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/kzg/types.blood) | 37 |

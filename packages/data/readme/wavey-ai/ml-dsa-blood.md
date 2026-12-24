# `ml-dsa-blood`

> **EARLY PRE-ALPHA and UNAUDITED.** Do not use in production without an independent cryptographic review. APIs may change.

Complete pure-[Blood](https://github.com/anomalyco/blood) (`0.0.19`) implementation of **NIST FIPS 204 ML-DSA** (**ML-DSA-44**, **ML-DSA-65**, and **ML-DSA-87**):

- **100% pure Blood** on stock `blood 0.0.19` — zero `std.Unsafe`, zero FFI, zero third-party dependencies, minimal capability ceiling (`caps: [.Random]`).
- **Zero heap allocations** (`std.perf.heap_allocs() == 0`) on all deterministic keygen, sign, pre-hash sign, internal/external-`mu`, and verify slice paths.
- **Full final FIPS 204 conformance:**
  - `ML-DSA.KeyGen_internal` domain separation (`xi || k || l`) and 64-byte `tr = H(pk, 64)`.
  - Pure `ML-DSA.Sign` / `ML-DSA.Verify` with context strings (`0..=255` bytes), both hedged (OS CSPRNG `std.sys.Random`) and deterministic (`rnd = 0^32`).
  - Pre-hash **`HashML-DSA`** (`hash_sign_*` / `hash_verify`) with DER OID & digest-length validation and all 12 standard FIPS 204 §5.4 OID constants (`SHA2-{224,256,384,512,512/224,512/256}`, `SHA3-{224,256,384,512}`, `SHAKE-{128,256}`).
  - Internal (`sign_internal_into` / `verify_internal`) and external-`mu` (`sign_mu_into` / `verify_mu`) interfaces.
  - Strict FIPS 204 §7.2 / Algorithm 25 secret-key validation (branchless `s1`/`s2 ∈ [-eta, eta]`), strict Algorithm 21 canonical `HintBitUnpack`, FIPS 204 Appendix C `814`-attempt safety bound (`SigningFailed`), and volatile zeroization of outputs on every failure path.
- **Constant-time, division-free ring arithmetic:** Montgomery NTT / Gentleman-Sande InvNTT, division-free branchless `Power2Round` / `Decompose` / `MakeHint` / `CheckNorm` / `mod 5`, and `std.crypto.ct_eq_fixed`.
- **Dual API:** zero-allocation raw-slice APIs and typed `VerifyingKey{44,65,87}` / linear `std.crypto.Secret<SigningKey{44,65,87}>` APIs (`Show` redacted to `"<REDACTED>"`, non-`Copy`, compiler-enforced wiping via `std.crypto.Wipe` + `SecretStruct`).

Sibling pure-Blood PQC package: [`wavey-ai/ml-kem-blood`](https://github.com/wavey-ai/ml-kem-blood) (NIST FIPS 203 ML-KEM-512/768/1024).

## Install

```sh
blood pkg add github:wavey-ai/ml-dsa-blood@v0.1.0 --name ml_dsa --caps Random
blood pkg lock
```

## Parameter Sets & Sizes

| Parameter Set | NIST Level | `(k, l)` | `eta` | Public Key (`pk`) | Secret Key (`sk`) | Signature (`sig`) |
|---|---:|---:|---:|---:|---:|---:|
| **ML-DSA-44** | Category 2 | `(4, 4)` | `2` | `1,312` B | `2,560` B | `2,420` B |
| **ML-DSA-65** | Category 3 | `(6, 5)` | `4` | `1,952` B | `4,032` B | `3,309` B |
| **ML-DSA-87** | Category 5 | `(8, 7)` | `2` | `2,592` B | `4,896` B | `4,627` B |

## Quick Start

### Typed & Linear `std.crypto.Secret<SigningKey*>` API (Recommended)

```blood
provide { std.sys.Random.Live } {
    let (vk, sk) = ml_dsa.SigningKey65.keygen()?
    defer std.crypto.Secret.wipe(move sk)

    let msg: [u8; 11] = [104u8, 101u8, 108u8, 108u8, 111u8, 32u8, 119u8, 111u8, 114u8, 108u8, 100u8]
    let ctx: [u8; 4] = [119u8, 97u8, 118u8, 101u8]
    let sig: [u8; 3309] = [0u8; 3309]

    let _ = sk.with_secret_try(|k: view ml_dsa.SigningKey65| -> u64 {
        ml_dsa.SigningKey65.sign_into(k, msg, ctx, mut sig)?; 1u64
    })
    assert vk.verify(msg, ctx, sig)
}
```

### Zero-Allocation Slice API

For each parameter set `N` in `{44, 65, 87}`:

- **KeyGen & Validation:** `mldsa{N}_keygen_into`, `mldsa{N}_keygen_from_seed_into`, `mldsa{N}_pk_from_sk_into`, `mldsa{N}_validate_pk`, `mldsa{N}_validate_sk`
- **Pure ML-DSA (FIPS 204 Alg 2–3):** `mldsa{N}_sign_into` (hedged OS CSPRNG), `mldsa{N}_sign_deterministic_into`, `mldsa{N}_sign_with_rnd_into`, `mldsa{N}_verify`
- **HashML-DSA (FIPS 204 Alg 4–5):** `mldsa{N}_hash_sign_into`, `mldsa{N}_hash_sign_deterministic_into`, `mldsa{N}_hash_sign_with_rnd_into`, `mldsa{N}_hash_verify` (plus `OID_SHA2_*`, `OID_SHA3_*`, `OID_SHAKE_*`)
- **Internal / External-`mu` (FIPS 204 Alg 7–8):** `mldsa{N}_sign_internal_into`, `mldsa{N}_verify_internal`, `mldsa{N}_sign_mu_into`, `mldsa{N}_verify_mu`

## Verification

Tested on stock `blood 0.0.19` (`BLOOD_STD_STORE` unset):

| Verification Layer | Scope | Result |
|---|---|---|
| Static & Lint | `blood check && blood lint` | `ok`, **0 lint findings** |
| Built-in Suite (Native & VM) | `blood test --engine native && blood test` | **9/9** native, **9/9** VM |
| Exhaustive Ring Math Proof | All `8,380,417` inputs in `Z_q` for `Power2Round`, `Decompose(95232)`, `Decompose(261888)`, and division-free `mod 5` | **100% exact** |
| Official NIST FIPS 204 ACVP | `ML-DSA-keyGen-FIPS204` (`75`), `ML-DSA-sigGen-FIPS204` (`360`: pure/preHash/internal/external-`mu`, det + hedged), `ML-DSA-sigVer-FIPS204` (`180`: `36` valid + `144` invalid) | **615/615** byte-for-byte pass |
| C2SP CCTV Accumulated KATs | `100` iters (built-in native & VM) and **`10,000` iters × 3** (`30,000` KeyGen+Sign+Verify rounds) | **3/3 exact SHAKE-128 digests** |
| Negative & Boundary Suite | `s1`/`s2` out-of-range fields, 814-attempt cap, strict `HintBitUnpack` canonicality, `ctx > 255`, all 12 HashML-DSA OIDs & malformed DER OIDs, zero-alloc proofs | **100% pass** |
| ARM64 Release Disassembly | `--release --opt 3 --lto thin --symbols`, `otool -tV` across all `34` compiled `ml_dsa` symbols | **`0` `udiv`/`sdiv`**, `mldsa_polyeta2_unpack_checked` `64` insns / `1` loop branch, preserved volatile zeroization (`351` zero-store/`bzero` sites in `mldsa_sign_mu_core`) |

### Apple M4 Release Performance (`--release --opt 3 --lto thin`)

Measured over `1,000` distinct messages/seeds (`std.perf.heap_allocs() == 0`, 100% pure Blood):

| Parameter Set | KeyGen | Sign (1,000-msg mean) | Verify |
|---|---:|---:|---:|
| **ML-DSA-44** | `24.0 µs` | `111.2 µs` | `25.2 µs` |
| **ML-DSA-65** | `43.6 µs` | `173.3 µs` | `42.1 µs` |
| **ML-DSA-87** | `70.0 µs` | `208.0 µs` | `70.7 µs` |

## License

MIT — see [LICENSE](LICENSE).

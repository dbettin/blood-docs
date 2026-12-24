# `slh-dsa-blood`

> **EARLY PRE-ALPHA and UNAUDITED.** Do not use in production without an independent cryptographic review. APIs may change.

Complete pure-[Blood](https://github.com/anomalyco/blood) (`0.0.19`) implementation of **NIST FIPS 205 SLH-DSA** (Stateless Hash-Based Digital Signature Standard) covering **all 12 official parameter sets**:

- **SHA2 family:** `SLH-DSA-SHA2-128s`, `128f`, `192s`, `192f`, `256s`, `256f` (midstate-cached `SHA-256` / `SHA-512` / `HMAC-SHA-256/512` / `MGF1-SHA-256/512`)
- **SHAKE family:** `SLH-DSA-SHAKE-128s`, `128f`, `192s`, `192f`, `256s`, `256f` (`SHAKE-256`)

### Highlights

- **100% pure Blood** on stock `blood 0.0.19` — zero `std.Unsafe`, zero FFI, zero third-party dependencies, minimal capability ceiling (`caps: [.Random]`).
- **Zero heap allocations** (`std.perf.heap_allocs() == 0`) on all deterministic keygen, sign, pre-hash sign, internal, and verify slice paths.
- **Zero recursion, single-pass iterative TreeHash:** flat `<= 480 B` node stack for XMSS and FORS, computing signature + authentication path + root in one pass with zero redundant WOTS+ or FORS evaluations.
- **Full final FIPS 205 conformance:**
  - Pure `SLH-DSA.Sign` / `SLH-DSA.Verify` with context strings (`0..=255` B), hedged (OS CSPRNG `std.sys.Random`) and deterministic (`opt_rand = PK.seed`).
  - Pre-hash **`HashSLH-DSA`** (`slh_hash_sign_*` / `slh_hash_verify`) with DER OID & digest-length validation and all 12 standard NIST OID constants (`OID_SHA2_*`, `OID_SHA3_*`, `OID_SHAKE_*`).
  - Internal `slh_sign_internal_*` / `slh_verify_internal` interfaces.
  - Constant-time root comparison (`std.crypto.ct_eq_fixed`), zero hardware division, and volatile zeroization of outputs on every failure path and all secret workspaces.
- **Dual API:** unified raw-slice API across all 12 `SlhParamSet` variants and typed `VerifyingKey` / linear `std.crypto.Secret<SigningKey>` APIs (`Show` redacted to `"<REDACTED>"`, non-`Copy`, compiler-enforced wiping via `std.crypto.Wipe` + `SecretStruct`).

Sibling pure-Blood PQC packages:
- [`wavey-ai/ml-kem-blood`](https://github.com/wavey-ai/ml-kem-blood) (NIST FIPS 203 ML-KEM-512 / 768 / 1024)
- [`wavey-ai/ml-dsa-blood`](https://github.com/wavey-ai/ml-dsa-blood) (NIST FIPS 204 ML-DSA-44 / 65 / 87)

## Install

```sh
blood pkg add github:wavey-ai/slh-dsa-blood@v0.1.0 --name slh_dsa --caps Random
blood pkg lock
```

## All 12 Parameter Sets & Sizes

| `SlhParamSet` | NIST Level | `n` | `(h, d, a, k)` | `PK` (`2n`) | `SK` (`4n`) | `SIG` |
|---|---:|---:|---|---:|---:|---:|
| `Sha2_128s` / `Shake_128s` | Cat 1 | `16` | `(63, 7, 12, 14)` | `32` B | `64` B | `7,856` B |
| `Sha2_128f` / `Shake_128f` | Cat 1 | `16` | `(66, 22, 6, 33)` | `32` B | `64` B | `17,088` B |
| `Sha2_192s` / `Shake_192s` | Cat 3 | `24` | `(63, 7, 14, 17)` | `48` B | `96` B | `16,224` B |
| `Sha2_192f` / `Shake_192f` | Cat 3 | `24` | `(66, 22, 8, 33)` | `48` B | `96` B | `35,664` B |
| `Sha2_256s` / `Shake_256s` | Cat 5 | `32` | `(64, 8, 14, 22)` | `64` B | `128` B | `29,792` B |
| `Sha2_256f` / `Shake_256f` | Cat 5 | `32` | `(68, 17, 9, 35)` | `64` B | `128` B | `49,856` B |

## Quick Start

```blood
provide { std.sys.Random.Live } {
    let (vk, sk) = slh_dsa.SigningKey.keygen(slh_dsa.SlhParamSet.Sha2_128f)?
    defer std.crypto.Secret.wipe(move sk)

    let msg: [u8; 11] = [104u8, 101u8, 108u8, 108u8, 111u8, 32u8, 119u8, 111u8, 114u8, 108u8, 100u8]
    let ctx: [u8; 4] = [119u8, 97u8, 118u8, 101u8]
    let sig = Vec.filled(slh_dsa.SLH_128F_SIG_LEN, 0u8)

    let _ = sk.with_secret_try(|k: view slh_dsa.SigningKey| -> u64 {
        slh_dsa.SigningKey.sign_into(k, msg, ctx, mut sig.view_of_mut())?; 1u64
    })
    assert vk.verify(msg, ctx, sig.view_of())
}
```

## Verification

Tested on stock `blood 0.0.19` (`BLOOD_STD_STORE` unset):

| Verification Layer | Scope | Result |
|---|---|---|
| Static & Lint | `blood check && blood lint` | `ok`, **0 lint findings** |
| Built-in Suite (Native & VM) | `blood test --engine native && blood test` | **5/5** native, **5/5** VM |
| Official NIST FIPS 205 ACVP | All 12 sets: `SLH-DSA-keyGen-FIPS205` (`120`), `SLH-DSA-sigGen-FIPS205` (`624`: pure/preHash/internal, det + hedged), `SLH-DSA-sigVer-FIPS205` (`504`: `72` valid + `432` invalid) | **1,248/1,248** byte-for-byte pass |
| Negative & Boundary Suite | Single-bit tampers (`R`, `SIG_FORS`, `SIG_HT`), wrong key/sig/rnd lengths + `sig_out` wiping, `ctx` `255` vs `256`, all 12 HashSLH-DSA OIDs & malformed DER OIDs, `heap_allocs() == 0` | **100% pass** |
| ARM64 Release Disassembly | `--release --opt 3 --lto thin --symbols`, `otool -tV` across all `14` compiled `slh_dsa` symbols | **`0` `udiv`/`sdiv`**, preserved volatile zeroization (`210` zero-store/`bzero` sites in `slh_sign_core`, `48` in `slh_prf`) |

### Apple M4 Release Performance (`--release --opt 3 --lto thin`)

100% pure Blood (`std.perf.heap_allocs() == 0`, midstate-cached hardware ARMv8 SHA-256/SHA-512):

| Parameter Set | KeyGen | Sign | Verify |
|---|---:|---:|---:|
| **SLH-DSA-SHA2-128f** | `162 µs` | `3.81 ms` | `240 µs` |
| **SLH-DSA-SHAKE-128f** | `757 µs` | `17.52 ms` | `1.01 ms` |
| **SLH-DSA-SHA2-128s** | `10.48 ms` | `79.75 ms` | **`74 µs`** |
| **SLH-DSA-SHAKE-128s** | `47.36 ms` | `362.49 ms` | `353 µs` |
| **SLH-DSA-SHA2-256f** | `620 µs` | `13.63 ms` | `362 µs` |
| **SLH-DSA-SHAKE-256f** | `2.91 ms` | `58.08 ms` | `1.58 ms` |

## License

MIT — see [LICENSE](LICENSE).

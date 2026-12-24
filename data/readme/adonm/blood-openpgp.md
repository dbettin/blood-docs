# blood-openpgp

Pure-[Blood](https://github.com/anomalyco/blood) OpenPGP v4 library (RFC 4880, RFC 6637, RFC 9580 SEIPD v1 & v2). Zero `unsafe`, zero FFI, zero runtime dependencies (`caps: [.Random]`).

## Features

- **Key generation & serialization:** Ed25519 primary signing key (algo 22) + Curve25519 ECDH encryption subkey (algo 18) with v4 fingerprints, User ID self-signatures, and subkey binding signatures.
- **Encrypt & sign / decrypt & verify:** PKESK (ECDH + RFC 3394 AES Key Wrap), SEIPD v1 (OpenPGP CFB-128 + SHA-1 MDC) and SEIPD v2 (AES-GCM), One-Pass Signature + EdDSA verification, and ZIP/ZLIB decompression.
- **ASCII Armor:** Radix-64 encoding/decoding with CRC-24 checksums.
- **AES primitives:** FIPS 197 AES-128/256, OpenPGP CFB-128, and RFC 3394 Key Wrap / Unwrap.
- **Interoperable:** Verified bidirectionally with GnuPG (`gpg`) and Delta Chat / Chatmail clients.

## Installation

```sh
blood pkg add github:adonm/blood-openpgp@v0.1.0 --caps Random
```

Or in `package.blood`:

```blood
deps: [
    Dep {
        name: "openpgp"
        source: .Git { url: "https://github.com/adonm/blood-openpgp.git", tag: "v0.1.0" }
        caps: [.Random]
    }
]
```

## Development

```sh
blood check --all-errors
blood lint
blood test --engine native
```

## License

Apache-2.0 — see [LICENSE](LICENSE).

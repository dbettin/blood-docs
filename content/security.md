---
title: What Blood protects
description: Blood checks memory safety and package permissions at compile time. It's pre-alpha, though: the checker has known gaps and the cryptography is unaudited.
---

Blood is designed so that safe code can't corrupt memory. It's also designed so that a dependency can't reach your files or the network unless you let it.

The checker is early pre-alpha, though. It still accepts some unsafe programs.

Blood's authors also say not to use its cryptography or TLS in production. Most of these details come from Blood's [security policy](https://github.com/anomalyco/blood/blob/v{{VERSION}}/.github/SECURITY.md) for 0.0.26.

| Area | What Blood does | What it doesn't do |
|---|---|---|
| Memory | Checks [ownership](ownership) at compile time. At run time it traps on out-of-bounds indexes, on overflow and on any ownership check it couldn't prove | Catch every unsafe program yet. If safe code crashes or corrupts memory, [report it privately](#reporting-a-problem) |
| Raw pointers | Only `std`, the compiler and your own packages that declare `ffi` can use `std.Unsafe`. A package you download can't, even with `allow_ffi` | Check the C code those packages call |
| Packages | Refuses a downloaded package that needs C code, or a service like the network, that you haven't [granted](capabilities) | Sandbox C code. `allow_ffi: true` gives the package all your program's privileges |
| Your own packages | Applies `caps` to a workspace member only when that member's `package.blood` sets it | Limit services a caller passes in |
| Contracts | Checks `requires`, `ensures` and refinement types while the program runs. Some of them it proves at compile time | Prove your program correct |
| Hash maps | `std.SecureMap` uses seeded SipHash for keys an attacker chooses | Protect `std.Map`, whose hash is predictable on purpose. See [SecureMap](types#securemap) |
| Build cache | Keeps its shared cache in `~/.cache/blood`. `blood new` adds the project's `.blood/` folder to `.gitignore` | Trust a `.blood/` folder that came with someone else's repository. Delete it and let Blood rebuild |
| Your data | Collects no usage data. The command log `~/.blood/calls.jsonl` is off unless you set `BLOOD_CALLS` | |

## Cryptography and TLS

Nobody independent has audited this code:

- `std.crypto`
- BLAKE3 in `std.hash`
- the `tls`, `tls.io`, `http.tls`, `crypto`, `jwt`, `bls`, `kzg`, `merkle` and `secp256k1` packages

Expect their APIs to change. Blood's CI runs them against known test vectors and checks that they run in constant time. Those checks have gaps:

- arm64 has no dynamic constant-time test.
- `--dev` builds have no constant-time test at all.
- Argon2 isn't covered.

Never put real secrets through a `--dev` build.

For a production server, end TLS in front of Blood (with a proxy like Caddy or nginx, or Cloudflare) or [use AWS-LC](#using-aws-lc-instead) through its C library. `blood update` doesn't use Blood's TLS either; it downloads with `curl` or `gh`.

Blood's own TLS speaks TLS 1.3 only, with no TLS 1.2, and doesn't check whether a certificate was revoked.

## Using AWS-LC instead

The `crypto` package (HMAC, PBKDF2, Argon2, Ed25519, AES-GCM, and since 0.0.29 RSA and ECDSA) and the `tls` package work through services, `crypto.Crypto` and `tls.Tls`. A service is an interface your code calls, and a layer is one implementation of it.

Neither has a default layer, so whoever runs the program picks the backend with `provide`, and the code that hashes or encrypts doesn't change:

| Backend | Layers to provide | What it is |
|---|---|---|
| Blood's own | `crypto.Unaudited`, `tls.Unaudited` | Pure Blood. `crypto.Unaudited` calls `std.crypto`. Unaudited, as the name says |
| AWS-LC | `crypto.awslc.Sys, crypto.awslc.Live`, `tls.awslc.Sys, tls.awslc.Live` | Amazon's fork of BoringSSL, plus the reference Argon2, linked into your program. New in 0.0.28 |
| None | `tls.Disabled` | Refuses every TLS connection with `tls.Error.Disabled`. For a program that only speaks plain HTTP, such as a server behind a proxy, and for tests. New in 0.0.27 |

In 0.0.28 `crypto.awslc` and `tls.awslc` replaced `crypto.openssl` and `tls.openssl`. Those called the system's OpenSSL 3 on Linux only.

You don't install AWS-LC. The first build for a target sets it up:

1. It downloads a prebuilt archive of AWS-LC.
2. It checks the archive's SHA-256 against the one the package pins.
3. It links AWS-LC statically, so the program doesn't load `libssl` or `libcrypto` at run time.

Archives exist for `linux-x64`, `linux-arm64`, `macos-arm64`, `macos-x64`, `windows-x64`, `ios-arm64`, `ios-sim-arm64` and `android-arm64`. Building for any other target, such as a musl one, `windows-arm64` or WebAssembly, stops with "package 'crypto.awslc' declares no prebuilt native archive for target 'wasm32-wasi'".

The packages run C code, so you add them with `--allow-ffi`:

```sh
blood pkg add crypto
blood pkg add crypto.awslc --allow-ffi --caps Random
```

Without `allow_ffi: true` on the dependency, `blood pkg lock` refuses it with "requires allow_ffi: true". That flag gives AWS-LC and the packages' C shims every privilege your program has. Then provide both layers where your program starts:

```blood show title="main.blood"
fn sign(key: [u8], body: [u8]) -> [u8; 32] needs { crypto.Crypto } fails { crypto.Error } {
    crypto.hmac.sha256(key, body)?
}

pub fn main() needs { std.sys.Stdio } fails { crypto.Error, std.sys.IoError } {
    let tag = provide { crypto.awslc.Sys, crypto.awslc.Live } {
        sign(b"key", b"message")?
    }
    std.sys.Stdio.write_out("tag starts with ${tag[0]}\n")?
}
```

It prints `tag starts with 110`. In a test you can provide `crypto.Unaudited` instead and get the same tag. Forget the `provide` and `blood check` stops with `service_wiring`.

TLS through AWS-LC is set up the same way:

1. Add `tls` with `--caps Fs`.
2. Add `tls.awslc` with `--allow-ffi --caps Fs,Random`.
3. Provide `tls.awslc.Sys, tls.awslc.Live`.

`--frozen` and `BLOOD_OFFLINE=1` never download. A build without the archive stops with "prebuilt native archive '…' for target 'linux-x64' is not cached". Run `blood pkg fetch` while you're online to get it first.

The AWS-LC backends have limits of their own:

- They never fall back to Blood's code or to plain text. Whatever AWS-LC can't do fails. It has no RSA-PSS certificate keys (the `RsaPssPss` signature schemes), so passing one in `sig_schemes` fails with `tls.Error.Protocol`.
- `tls.awslc` serves as well as connects, but only TLS 1.3, and it sends no session tickets. It reads no OpenSSL config file and no system CA files: a client trusts only the roots in the `tls.TrustStore` you pass.
- `crypto.awslc` computes Argon2, one lane after another on the calling thread, and gets the same bytes as `crypto.Unaudited`. PBKDF2 with more than 2,147,483,647 iterations fails with `crypto.Error.InvalidParams`.
- Ed25519 verification follows AWS-LC's rules, which accept some odd public keys that `crypto.Unaudited` rejects. If keys come from people you don't trust, check them first.
- The Blood bindings to AWS-LC are unaudited too, and they make no FIPS claim.

### Signing with RSA and ECDSA

Since 0.0.29, `crypto.Crypto` also signs and verifies with RSA and ECDSA, and only `crypto.awslc` does the math. `crypto.Unaudited` fails each of these calls with `crypto.Error.Unsupported`, so Blood ships no unaudited RSA or ECDSA code.

| Module | Signs with |
|---|---|
| `crypto.p256` | ECDSA on P-256 with SHA-256. Signatures are 64 bytes |
| `crypto.p384` | ECDSA on P-384 with SHA-384. Signatures are 96 bytes |
| `crypto.rsa` | RSA with `.Pkcs1v15` or `.Pss` padding and `.Sha256`, `.Sha384` or `.Sha512`. Secret keys come from PKCS#8 DER |

Each module has a secret key, a public key and, for the curves, a signature type:

- `crypto.p256.SecretKey`, `crypto.p256.PublicKey`, `crypto.p256.Signature`
- `crypto.p384.SecretKey`, `crypto.p384.PublicKey`, `crypto.p384.Signature`
- `crypto.rsa.SecretKey` and `crypto.rsa.PublicKey`, with `crypto.rsa.Padding` and `crypto.rsa.Digest` to pick the scheme

A secret key is linear: call `wipe` when you're done, and `defer` is the easy place to do it. A public key loads from raw coordinates with `from_xy` or `from_uncompressed`, or for RSA from its modulus and exponent with `from_components`.

These types call nine new operations on the service, `Crypto.p256_sign`, `Crypto.p256_verify`, `Crypto.p256_public_key`, the same three for P-384 and `Crypto.rsa_sign`, `Crypto.rsa_verify` and `Crypto.rsa_public_key`. A layer of your own for `crypto.Crypto` has to provide them too.

```blood show
fn sign_and_check(message: [u8]) -> bool needs { crypto.Crypto } fails { crypto.Error } {
    let secret = crypto.p256.SecretKey.from_bytes([7; 32])?
    defer secret.wipe()
    let public = secret.public_key()?
    let sig = secret.sign(message)?
    public.verify(message, sig)? && !public.verify(b"tampered", sig)?
}

test "P-256 signs and verifies" {
    provide { crypto.awslc.Sys, crypto.awslc.Live } {
        assert sign_and_check(b"order 7")?
    }
}
```

AWS-LC draws random numbers for these: ECDSA nonces, the PSS salt and RSA blinding. So since 0.0.29 a `Dep` on `crypto.awslc` needs `caps: [.Random]` next to `allow_ffi: true`.

A key AWS-LC won't accept fails with `crypto.Error.InvalidKey`, new in 0.0.29. `crypto.Disabled` is a layer that refuses every call, for a program that should never sign or hash.

Since 0.0.27 the packages that open connections use these services too:

| Service | Needed by |
|---|---|
| `tls.Tls` | `http` (its client and `run_tls`), `grpc`, `otel.grpc`, `pg`, `sql.pg`, `redis` and `ui.terminal` |
| `crypto.Crypto` | `jwt`, and the password exchange in `pg` and `sql.pg` |

Provide a layer for each once, in `main` or in a test. Add `needs { tls.Tls }` to helpers in between.

> [!WARNING]
> Wrapping a single helper in `provide { tls.Unaudited }` compiles, but its connections fail at run time. `tls.Unaudited` keeps its connections per `provide` block.

A package that names `tls.Tls` or provides a layer for it needs its own `Dep` on `tls`: `blood pkg add tls --caps Fs`.

## Keeping secrets out of logs

Wrap a password, token or API key in `std.Redacted<T>` and it can't leak through a log line or an error message by accident. `std.Show`, string interpolation, `dbg` and `std.Json` encoding all write `<REDACTED>` instead of the value. The wrapper costs no allocation, and a struct that holds one still derives `Show` and `std.Json`:

```blood
@derive(std.Json, Show)
struct Login {
    user: str,
    password: std.Redacted<str>,
}

test "a redacted password never prints" {
    let login = std.json.decode<Login>(r#"{"user":"ada","password":"hunter2"}"#)?
    assert "$login" == "Login { user: ada, password: <REDACTED> }"
    assert std.json.encode(login) == r#"{"user":"ada","password":"<REDACTED>"}"#
    assert login.password.expose() == "hunter2"
    assert login.password.eq_str("hunter2")
}
```

JSON goes one way only:

- Decoding reads the real value and wraps it.
- Encoding always writes the string `"<REDACTED>"`, so the value doesn't survive a round trip. To send the secret on purpose, encode `expose()` yourself.
- If decoding fails, the `std.json.Bad` error names `std.Redacted` and not the field, so it doesn't echo the secret.
- A missing field fails too. Use `Option<std.Redacted<T>>` for a secret that's optional.

Read the value with `expose()`, or take it back with `into_inner()`. `Redacted` has no `==`, because a normal comparison stops at the first differing byte and leaks timing. Compare with `eq_str` or `eq_bytes`, which take the same time however much matches.

Since 0.0.26, the key types `std.crypto.AesGcmKey` and `std.crypto.SipKey` also print as `<REDACTED>`:

```blood
test "keys print redacted" {
    let key = std.crypto.SipKey.from_bytes([7u8; 16])
    assert "seeded with $key" == "seeded with <REDACTED>"
}
```

For key material, `std.crypto.Secret<T>` goes further:

- It's [linear](linear-types). You must end it with `wipe()`, which overwrites the memory.
- It keeps the value in its own heap buffer.
- It also prints as `<REDACTED>`.

`Redacted` does none of this: it only stops accidental printing. `Secret<T>` doesn't lock the memory against swapping or core dumps.

## Windows

Windows support is experimental throughout 0.x, including the checks above.

## Reporting a problem

Please don't open a public issue for a vulnerability. Report it privately through [GitHub Security Advisories](https://github.com/anomalyco/blood/security/advisories/new), and include `blood --version`, your operating system and the smallest program that shows the problem. Only the latest release and the `dev` branch get fixes.

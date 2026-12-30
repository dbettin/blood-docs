---
title: What Blood protects
description: Blood checks memory safety and package permissions at compile time. It's pre-alpha, though: the checker has known gaps and the cryptography is unaudited.
---

Blood is designed so that safe code can't corrupt memory and a dependency can't reach your files or the network unless you let it. The checker is early pre-alpha, though. It still accepts some unsafe programs. Blood's authors also say not to use its cryptography or TLS in production. Most of these details come from Blood's [security policy](https://github.com/anomalyco/blood/blob/v{{VERSION}}/.github/SECURITY.md) for 0.0.26.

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

Nobody independent has audited `std.crypto`, BLAKE3 in `std.hash`, or the `tls`, `tls.io`, `http.tls`, `crypto`, `jwt`, `bls`, `kzg`, `merkle` and `secp256k1` packages. Expect their APIs to change. Blood's CI runs them against known test vectors and checks that they run in constant time, but those checks have gaps: arm64 has no dynamic constant-time test, `--dev` builds have none at all, and Argon2 isn't covered. Never put real secrets through a `--dev` build.

For a production server, end TLS in front of Blood (with a proxy like Caddy or nginx, or Cloudflare) or [use OpenSSL](#using-openssl-instead) through its C library. `blood update` doesn't use Blood's TLS either; it downloads with `curl` or `gh`.

Blood's own TLS speaks TLS 1.3 only, with no TLS 1.2, and doesn't check whether a certificate was revoked.

## Using OpenSSL instead

The `crypto` package (HMAC, PBKDF2, Argon2, Ed25519 and AES-GCM) and the `tls` package work through services, `crypto.Crypto` and `tls.Tls`. Neither has a default layer, so whoever runs the program picks the backend with `provide`, and the code that hashes or encrypts doesn't change:

| Backend | Layers to provide | What it is |
|---|---|---|
| Blood's own | `crypto.Unaudited`, `tls.Unaudited` | Pure Blood. `crypto.Unaudited` calls `std.crypto`. Unaudited, as the name says |
| OpenSSL 3 | `crypto.openssl.Sys, crypto.openssl.Live`, `tls.openssl.Sys, tls.openssl.Live` | Calls the system's `libcrypto` and `libssl`, version 3.0 or later |
| None | `tls.Disabled` | Refuses every TLS connection with `tls.Error.Disabled`. For a program that only speaks plain HTTP, such as a server behind a proxy, and for tests. New in 0.0.27 |

The OpenSSL packages run C code, so you add them with `--allow-ffi`:

```sh
blood pkg add crypto
blood pkg add crypto.openssl --allow-ffi
```

Without `allow_ffi: true` on the dependency, `blood pkg lock` refuses it with "requires allow_ffi: true". That flag gives OpenSSL and the packages' C shims every privilege your program has. Then provide both layers where your program starts:

```blood show title="main.blood"
fn sign(key: [u8], body: [u8]) -> [u8; 32] needs { crypto.Crypto } fails { crypto.Error } {
    crypto.hmac.sha256(key, body)?
}

pub fn main() needs { std.sys.Stdio } fails { crypto.Error, std.sys.IoError } {
    let tag = provide { crypto.openssl.Sys, crypto.openssl.Live } {
        sign(b"key", b"message")?
    }
    std.sys.Stdio.write_out("tag starts with ${tag[0]}\n")?
}
```

In a test you can provide `crypto.Unaudited` instead and get the same tag. Forget the `provide` and `blood check` stops with `service_wiring`. For TLS, add `tls` with `--caps Fs` and `tls.openssl` with `--allow-ffi --caps Fs,Random`, then provide `tls.openssl.Sys, tls.openssl.Live`.

The OpenSSL backends have limits of their own:

- They build on Linux only. There's no macOS, Windows or WebAssembly support yet.
- They never fall back to Blood's code or to plain text. Whatever OpenSSL can't do fails: `crypto.argon2` always fails with `crypto.Error.Unsupported`.
- `tls.openssl` is a client only, and also TLS 1.3 only. It reads no OpenSSL config file and no system CA files: it trusts only the roots in the `tls.TrustStore` you pass.
- Ed25519 verification follows OpenSSL's rules, which accept some odd public keys that `crypto.Unaudited` rejects. If keys come from people you don't trust, check them first.
- The Blood bindings to OpenSSL are unaudited too, and they make no FIPS claim.

Since 0.0.27 the packages that open connections use these services too. `http` (its client and `run_tls`), `grpc`, `otel.grpc`, `pg`, `sql.pg`, `redis` and `ui.terminal` need `tls.Tls`, and `jwt` and the password exchange in `pg` and `sql.pg` need `crypto.Crypto`. Provide a layer for each once, in `main` or in a test, and add `needs { tls.Tls }` to helpers in between. Wrapping a single helper in `provide { tls.Unaudited }` compiles, but `tls.Unaudited` keeps its connections per `provide` block, so they fail at run time. A package that names `tls.Tls` or provides a layer for it needs its own `Dep` on `tls`: `blood pkg add tls --caps Fs`.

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

JSON goes one way only. Decoding reads the real value and wraps it, but encoding always writes the string `"<REDACTED>"`, so the value doesn't survive a round trip. To send the secret on purpose, encode `expose()` yourself. If decoding fails, the `std.json.Bad` error names `std.Redacted` and not the field, so it doesn't echo the secret. A missing field fails too; use `Option<std.Redacted<T>>` for a secret that's optional.

Read the value with `expose()`, or take it back with `into_inner()`. `Redacted` has no `==`, because a normal comparison stops at the first differing byte and leaks timing. Compare with `eq_str` or `eq_bytes`, which take the same time however much matches.

Since 0.0.26, the key types `std.crypto.AesGcmKey` and `std.crypto.SipKey` also print as `<REDACTED>`:

```blood
test "keys print redacted" {
    let key = std.crypto.SipKey.from_bytes([7u8; 16])
    assert "seeded with $key" == "seeded with <REDACTED>"
}
```

For key material, `std.crypto.Secret<T>` goes further. It's [linear](linear-types), keeps the value in its own heap buffer and also prints as `<REDACTED>`, and you must end it with `wipe()`, which overwrites the memory. It doesn't lock the memory against swapping or core dumps. `Redacted` does none of this: it only stops accidental printing.

## Windows

Windows support is experimental throughout 0.x, including the checks above.

## Reporting a problem

Please don't open a public issue for a vulnerability. Report it privately through [GitHub Security Advisories](https://github.com/anomalyco/blood/security/advisories/new), and include `blood --version`, your operating system and the smallest program that shows the problem. Only the latest release and the `dev` branch get fixes.

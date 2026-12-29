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

For a production server, end TLS in front of Blood (with a proxy like Caddy or nginx, or Cloudflare) or link an audited C library. `blood update` doesn't use Blood's TLS either; it downloads with `curl` or `gh`.

## Windows

Windows support is experimental throughout 0.x, including the checks above.

## Reporting a problem

Please don't open a public issue for a vulnerability. Report it privately through [GitHub Security Advisories](https://github.com/anomalyco/blood/security/advisories/new), and include `blood --version`, your operating system and the smallest program that shows the problem. Only the latest release and the `dev` branch get fixes.

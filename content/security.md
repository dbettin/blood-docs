---
title: What Blood protects
description: Blood checks memory safety and package permissions at compile time, but it's pre-alpha, its checker has known gaps, and its cryptography is unaudited.
---

Blood is designed so that safe code can't corrupt memory and a dependency can't reach your files or the network unless you let it. Both of those hold in most programs today, but the checker is early pre-alpha and still accepts some unsafe programs, so treat them as strong defaults, not guarantees. Everything below comes from Blood's own [security policy](https://github.com/anomalyco/blood/blob/v{{VERSION}}/.github/SECURITY.md) for 0.0.24.

| Area | What Blood does | What it doesn't do |
|---|---|---|
| Memory | Checks [ownership](ownership) at compile time and traps on out-of-bounds indexes, overflow and the ownership checks it couldn't prove | Catch every unsafe program yet. If safe code crashes or corrupts memory, that's a bug to report |
| Raw pointers | Only `std`, the compiler and your own packages that declare `ffi` can use `std.Unsafe`. A package you download can't, even with `allow_ffi` | Check the C code those packages call |
| Packages | Refuses a downloaded package that needs a service, such as files or the network, or C code you haven't [granted](capabilities) | Sandbox C code. `allow_ffi: true` gives the package all your program's privileges |
| Your own packages | Applies `caps` to a workspace member only when that member's `package.blood` sets it | Limit services a caller passes in |
| Contracts | Checks `requires`, `ensures` and refinement types while the program runs, and proves some of them at compile time | Prove your program correct. A contract is a run-time check |
| Hash maps | `std.SecureMap` uses seeded SipHash for keys an attacker chooses | Protect `std.Map`, whose hash is predictable on purpose. See [Defaults](defaults#maps) |
| Build cache | Keeps its shared cache in `~/.cache/blood`, and `blood new` puts a project's `.blood/` folder in `.gitignore` | Trust a `.blood/` folder that came with someone else's repository. Delete it and let Blood rebuild |
| Your data | Sends nothing anywhere. The command log `~/.blood/calls.jsonl` is off unless you set `BLOOD_CALLS` | |

## Cryptography and TLS

Nobody independent has audited `std.crypto`, BLAKE3 in `std.hash`, or the `tls`, `tls.io`, `http.tls`, `jwt`, `bls`, `kzg`, `merkle` and `secp256k1` packages, and their APIs will change. Blood's CI runs known test vectors and constant-time checks, but arm64 has no dynamic constant-time test, `--dev` builds have none, and Argon2 is outside them. Never put real secrets through a `--dev` build.

For a server in production, end TLS in front of Blood, with Caddy, nginx, HAProxy or Cloudflare, or link an audited C library. `blood update` itself downloads with `curl` or `gh`, not with Blood's TLS.

## Windows

Windows support is experimental throughout 0.x, including the checks above.

## Reporting a problem

Report a vulnerability privately through [GitHub Security Advisories](https://github.com/anomalyco/blood/security/advisories/new), not in a public issue. Include `blood --version`, your operating system and the smallest program that shows it. Only the latest release gets fixes.

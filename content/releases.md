---
title: Releases
description: Blood 0.0.19, the current release. What's in it, what changed, its known bugs and workarounds, and how to upgrade.
---

**Blood 0.0.19** is the current release, and the first public one. Every example on this site was compiled and tested with it. This page summarizes the [official release notes](https://github.com/anomalyco/blood/blob/main/releases/v0.0.19.md); when they disagree, the official notes win.

| Release | Status |
|---|---|
| [0.0.19](#blood-0-0-19) | Current. First public pre-alpha. |

Run `blood update --check` to see whether there's a newer one. The command-line tools built in Blood have their own release notes in the [tools changelog](changelog).

## Blood 0.0.19

### Read this first

Blood is pre-alpha. Syntax, APIs and the local cache format can change in any release before 1.0, with no compatibility promise.

Its cryptography and TLS are **unaudited**: `std.crypto`, BLAKE3 in `std.hash`, and the `bls`, `jwt`, `kzg`, `merkle`, `secp256k1`, `tls`, `tls/io` and `http/tls` packages. Don't use them in production. For production TLS, put a proxy such as Caddy, nginx, HAProxy or Cloudflare in front of a Blood server, or call an audited C library over [FFI](ffi).

### What's in it

- A self-hosting compiler. The compiler and `std` are written in Blood.
- Native builds for macOS 15+ on Apple silicon, Linux x86-64 (`x86-64-v3`, with AVX2 and BMI2) and Linux arm64. Linux needs glibc 2.27+ and Clang 16+; musl isn't supported. Windows x86-64 is experimental and has no release archive.
- Incremental `check`, `test`, `lint` and `build`, which reuse unchanged definitions and rerun only the tests a change can affect.
- [Typed effects](effects) and failures, with `service`, `layer` and `provide` for swapping real and fake services in tests.
- [Ownership](ownership) without a garbage collector or lifetime annotations.
- A precompiled `std`, the [agent skill](agent-skill) and the upgrade notes, all bundled in the archive.

### What changed

| Change | What to do |
|---|---|
| A fetched package may only declare names under its own name, such as `url` or `url.parse`. `std` and `blood` are reserved. | Rename declarations that live outside your package's name. See [Packages](packages). |
| A dependency that uses native code, such as `ui.app`, needs permission. | Add `allow_ffi: true` to its `Dep` line. See [Capabilities](capabilities). |
| `std.sys.Clock` defaults to `Clock.Live`, which replaces `SystemClock`. `Net.Live` and `Poll.Live` are defaults too. | Replace `SystemClock` with `Clock.Live`, or drop it and use the default. |
| `blood update` never checks in the background. | Run `blood update --check` yourself. It verifies SHA-256 sums and refuses downgrades. |
| Command logging to `~/.blood/calls.jsonl` is off. | Set `BLOOD_CALLS` to turn it on. The log never leaves your machine. |

### Known bugs

**A value changed in a later argument.** When a call passes a value and also changes it in another argument, as in `f(p, g(mut p))`, `f` can see `p` after `g` changed it. Here `read` returns 11, not 1:

```blood show
let p = P { x: 1 }
let got = read(p, bump(mut p))   // got is 11
```

Until it's fixed, copy the value first with `let` or `.clone()`, or save what `f` needs from it:

```blood
@derive(Copy)
struct P { x: u64 }

fn bump(mut p: P) -> u64 { p.x += 10; 0 }
fn read(p: P, _unused: u64) -> u64 { p.x }

test "copy before the call" {
    let p = P { x: 1 }
    let saved = p
    assert read(saved, bump(mut p)) == 1
    assert p.x == 11
}
```

This is the only bug the release notes list. For others, search the [open issues](https://github.com/anomalyco/blood/issues). The [Not here yet](not-yet) page covers features that are missing by design or not built yet, which aren't bugs.

### Downloads

| Archive | Platform |
|---|---|
| `blood-0.0.19-macos-arm64.tar.gz` | macOS 15+, Apple silicon |
| `blood-0.0.19-linux-x86_64.tar.gz` | Linux x86-64 |
| `blood-0.0.19-linux-arm64.tar.gz` | Linux arm64 |

The [installer](install) picks the right one. `SHA256SUMS.txt` on the [GitHub release](https://github.com/anomalyco/blood/releases/tag/v0.0.19) has a checksum for each. Private CI builds the archives, and the builds aren't byte-for-byte reproducible.

## Upgrading

Each release puts its notes next to the compiler, so you can read them offline:

```sh
ls ~/.blood/toolchains/v0.0.19/share/migrations/
# UPGRADE.md    what changed, as on this page
# api-diff.txt  std signatures added, removed or changed since the last release
```

0.0.19 is the first release, so its `api-diff.txt` is empty. From the next release on, read both files before you move a real project. To stay on a version while you upgrade, pin it in the manifest with `toolchain`; see [Compiler versions](packages#compiler-version).

## Reporting bugs and security problems

Report ordinary bugs as [GitHub issues](https://github.com/anomalyco/blood/issues). Report vulnerabilities privately through [GitHub Security Advisories](https://github.com/anomalyco/blood/security/advisories/new), never in a public issue.


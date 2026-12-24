---
title: Releases
description: Blood 0.0.21, the current release. Its breaking changes, downloads, known bugs and workarounds, and how to upgrade.
---

**Blood 0.0.21** is the current release. Every example on this site was compiled and tested with it. This page summarizes the [official release notes](https://github.com/anomalyco/blood/releases/tag/v0.0.21). If the two disagree, go by the official notes.

| Release | Date | Status |
|---|---|---|
| [0.0.21](#blood-0-0-21) | 2026-12-23 | Current. Adds a Windows x86-64 archive. |
| [0.0.20](#major-features-by-release) | 2026-12-23 | Earlier. A patch release on top of 0.0.19. |
| [0.0.19](#blood-0-0-19) | 2026-12-22 | Earlier. First public pre-alpha. |

Run `blood update --check` to see whether there's a newer one. The command-line tools built in Blood have their own release notes in the [tools changelog](changelog).

## Blood 0.0.21

### Read this first

Blood is pre-alpha. Syntax, APIs and the local cache format can change in any release before 1.0, with no compatibility promise.

Its cryptography and TLS are **unaudited**: `std.crypto`, BLAKE3 in `std.hash`, and the `bls`, `jwt`, `kzg`, `merkle`, `secp256k1`, `tls`, `tls/io` and `http/tls` packages. Don't use them in production. For production TLS, put a proxy such as Caddy, nginx, HAProxy or Cloudflare in front of a Blood server, or call an audited C library over [FFI](ffi).

### What changed

0.0.21 adds a Windows x86-64 compiler archive. It's built automatically with each release and has to rebuild itself to the same compiler before it's published. The release also brings every fix made on the development branch since 0.0.20. The notes name these:

- Specializations are hashed from their source, so builds are deterministic.
- Warm `blood check FILE` and `bfd` edits are faster.
- `--symbols` writes better DWARF debug info.
- A zeroed `Box<T>` no longer breaks retain and drop ([#2678](https://github.com/anomalyco/blood/issues/2678)).
- `--asan` builds skip the cache.
- In packages: faster FTS5 bulk inserts and index seeks in `bsqlite`, hardening in `tls`, `quic`, `http`, `git`, `pg` and `redis`, dead keys and Compose on Linux in `ui`, and external dictionaries in `lz4`.

Three known bugs of 0.0.20 are fixed. Blood refuses a change to an `is` binding that is a detached copy ([#276](https://github.com/anomalyco/blood/issues/276)), and two packages that depend on each other can no longer each write the same `priv impl` (both are now refused with `overlapping_impl`). The fix for [#61](https://github.com/anomalyco/blood/issues/61) is in the 0.0.21 source. Returning part of a `str` that `??`, `if` or `match` picked, as in `rest(o ?? "")`, compiles.

[FFI](ffi) got new guidance in `blood guide ffi`: structs by value, `NULL`, `@objc_block` and what C sees when an export traps. The WASI target now links programs that print (see [WebAssembly](webassembly#wasi)).

### Breaking changes

| Change | What to do |
|---|---|
| `std.sync.Mutex.with_try` is gone ([#2038](https://github.com/anomalyco/blood/issues/2038)). | Use `with` or `try_with`. Both now take a closure that `fails`, and pass the failure on. |
| `std.meta.value_stack` is gone, and `std.meta.derive_dispatch` now `fails { std.meta.Refused }` ([#781](https://github.com/anomalyco/blood/issues/781), [#199](https://github.com/anomalyco/blood/issues/199)). | Handle the failure where you call `derive_dispatch`. |
| `std.sync.SingleFlight` needs its key type to be `std.Shareable` ([#2258](https://github.com/anomalyco/blood/issues/2258)). | This only affects code that tracked `dev`. `SingleFlight` is new since 0.0.20. |
| `LiveHostTextProbe` is now `HostTextProbe.Live` ([#2049](https://github.com/anomalyco/blood/issues/2049)). | Rename. Also new since 0.0.20. |
| Ten low-level package items left the public API: `http.uring.TAG_SHIFT` and `bigint_shl_fits_max_limbs` are private, and `DigBank.is_live`, `Page.normalize_slots`, `Reader.read_ext_header`, `dig_gen`, `dig_slot`, `dig_slot_idx`, `gzip_compress_with_scratch_into` and `ExtHeader` were removed. | Copy what you need into your own code. |

A `Mutex.with` body can now fail:

```blood
fn bump(m: std.sync.Mutex<u64>) -> u64 fails { std.Malformed } {
    m.with { mut n =>
        if n == 0 { fail std.Malformed { at: 0 } }
        n += 1
        n
    }
}

fn bump_or_zero(start: u64) -> u64 {
    let m = std.sync.Mutex.new<u64>(start)
    let got = try { bump(m)? } catch { std.Malformed { at } => 0 }
    let _ = m.into_inner()
    got
}

test "with takes a closure that fails" {
    assert bump_or_zero(1) == 2
    assert bump_or_zero(0) == 0
}
```

`api-diff.txt` lists every `std` and package signature that changed. Many of its 679 "removed" entries come back under "added" with a new spelling, such as `std.r#test.MemFs.read` and `std.test.MemFs.read`. Check a name with `blood show --sig` before you change code for it.

### Known bugs

These were tested with blood 0.0.21.

**A value changed in a later argument.** When a call passes a value and also changes it in another argument, as in `f(p, g(mut p))`, `f` can see `p` after `g` changed it. Here `read` returns 11, not 1. The 0.0.19 notes listed this bug. Later notes don't, but it still happens in 0.0.21:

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

**A `view Vec<T>` or `view Bytes` doesn't pass to a generic `[T]`.** It's refused with a type mismatch such as ``expected `[u64]`, found `view std.Vec<u64>` ``. The 0.0.20 notes said direct passing would come back in 0.0.21, but it didn't ([#3077](https://github.com/anomalyco/blood/issues/3077)). Pass `v.view_of()` instead, or call a method on it directly.

**A slice passed to a function that clones it.** `fn first(s: str) -> str { owned(s[..1]) }`, where `owned` returns `s.clone()`, is refused with `view_escapes`. 0.0.21 shipped without the fix for [#363](https://github.com/anomalyco/blood/issues/363) ([#3109](https://github.com/anomalyco/blood/issues/3109)).

For others, search the [open issues](https://github.com/anomalyco/blood/issues). The [Not here yet](not-yet) page covers features that are missing by design or not built yet, which aren't bugs.

### Downloads

| Archive | Platform |
|---|---|
| `blood-0.0.21-macos-arm64.tar.gz` | macOS 15+, Apple silicon |
| `blood-0.0.21-linux-x86_64.tar.gz` | Linux x86-64 (`x86-64-v3`, with AVX2 and BMI2) |
| `blood-0.0.21-linux-arm64.tar.gz` | Linux arm64 |
| `blood-0.0.21-windows-x86_64.zip` | Windows 10 or 11 x86-64 with AVX2. Experimental |

Linux needs glibc 2.27+ and Clang 16+. musl isn't supported. On Windows, the compiler needs Clang 16+, `lld-link` and Visual Studio Build Tools with a Windows SDK. It stops with an illegal-instruction error on a CPU without AVX2 ([#3129](https://github.com/anomalyco/blood/issues/3129)).

The [installer](install) picks the right archive. The [GitHub release](https://github.com/anomalyco/blood/releases/tag/v0.0.21) also has `UPGRADE.md`, `api-diff.txt`, `api-sigs.tar.gz` (the `std` and package signatures) and `SHA256SUMS.txt`, with a checksum for each file. The archives are also on `anoma.ly/release`. Private CI builds them, and the builds aren't byte-for-byte reproducible.

## Upgrading from 0.0.20

On macOS and Linux, get the new compiler with `blood update`. It only runs when you ask and downloads only from `anoma.ly/release`. On Windows, run the installer again. To get 0.0.21 on Windows for the first time, download [`install.ps1`](https://raw.githubusercontent.com/anomalyco/blood/HEAD/tools/install/install.ps1), read it, and run `pwsh -File install.ps1 -Version 0.0.21`.

A project that pins `toolchain: "0.0.20"` keeps using 0.0.20. Blood runs the version a project pins, and on macOS and Linux downloads it if you don't have it. Move the pin when you're ready:

```sh
blood toolchain use 0.0.21
# pinned toolchain 0.0.21 in ./package.blood
```

The store format changed, so the local `.blood` caches rebuild on the first run. Fix what the [breaking changes](#breaking-changes) above touch, then run `blood check` and `blood test`. See [Compiler versions](packages#compiler-version).

Pins below 0.0.20 are still refused:

```sh
blood check
# blood: ./package.blood pins Blood 0.0.19, which is older than the minimum allowed checkout pin 0.0.20;
# raise the pin, or set BLOOD_TOOLCHAIN=0.0.19 (or BLOOD_TOOLCHAIN=local) if you trust this checkout
```

Set `BLOOD_TOOLCHAIN=0.0.19` (or `local`) only to run an older pin from a checkout you trust. Coming from 0.0.19, also read the 0.0.20 changes [below](#major-features-by-release).

Each release puts its notes next to the compiler, so you can read them offline. Read both before you upgrade an existing project:

```sh
ls ~/.blood/toolchains/v0.0.21/share/migrations/
# UPGRADE.md    what changed, as on this page
# api-diff.txt  std and package signatures added, removed or changed since 0.0.20
```

## Coming after 0.0.21

Not yet released. These are on the development branch after the 0.0.21 tag:

- `blood check` builds any `main` in a package, not only the manifest's entry ([#750](https://github.com/anomalyco/blood/issues/750)).
- A new `lua` package: a sandboxed Lua 5.1 interpreter in Blood ([#2784](https://github.com/anomalyco/blood/issues/2784)).
- On Windows, `blood build -o app` adds `.exe` ([#2753](https://github.com/anomalyco/blood/issues/2753)).
- Constant arrays and tables larger than 262,141 elements ([#2701](https://github.com/anomalyco/blood/issues/2701)).
- Clearer diagnostics for nested layer calls and service operations ([#2681](https://github.com/anomalyco/blood/issues/2681)), and a hint to add braces for `"$x.field"` in a string ([#2829](https://github.com/anomalyco/blood/issues/2829)).
- Fixes for cloning cyclic owned buffers ([#838](https://github.com/anomalyco/blood/issues/838)), for read-only joins of slice fields next to views ([#2981](https://github.com/anomalyco/blood/issues/2981)), and for two `blood test` runs started at once on a cold store ([#665](https://github.com/anomalyco/blood/issues/665)).
- `http`: `Response.empty` sends no default `Content-Type` ([#2817](https://github.com/anomalyco/blood/issues/2817)). `sql.sqlite`: one busy deadline covers opening and configuring a connection ([#2679](https://github.com/anomalyco/blood/issues/2679)).
- Android work in `ui`: native text fields, a Vulkan surface in an Activity, keyboard and system bar insets, and fonts from APK assets.

## Blood 0.0.19

The first public release, published 2026-12-22. See its [release notes](https://github.com/anomalyco/blood/blob/main/releases/v0.0.19.md).

It shipped a self-hosting compiler and `std` written in Blood, incremental `check`, `test`, `lint` and `build`, [typed effects](effects) with `service`, `layer` and `provide`, [ownership](ownership) without a garbage collector, and the [agent skill](agent-skill) bundled in the archive.

Changes you may still meet in older code:

| Change | What to do |
|---|---|
| A fetched package may only declare names under its own name, such as `url` or `url.parse`. `std` and `blood` are reserved. | Rename declarations that live outside your package's name. See [Packages](packages). |
| A dependency that uses native code, such as `ui.app`, needs permission. | Add `allow_ffi: true` to its `Dep` line. See [Capabilities](capabilities). |
| `std.sys.Clock` defaults to `Clock.Live`, which replaces `SystemClock`. `Net.Live` and `Poll.Live` are defaults too. | Replace `SystemClock` with `Clock.Live`, or drop it and use the default. |
| `blood update` never checks in the background. | Run `blood update --check` yourself. It verifies SHA-256 sums and refuses downgrades. |

Its only listed known bug was the [later-argument bug](#known-bugs) above.

## Reporting bugs and security problems

Report ordinary bugs as [GitHub issues](https://github.com/anomalyco/blood/issues). Report vulnerabilities privately through [GitHub Security Advisories](https://github.com/anomalyco/blood/security/advisories/new), never in a public issue.

## Major features by release

Open a release to see its main changes.

<details class="rel" open>
<summary><b>0.0.21</b> · 2026-12-23 · current</summary>

- A Windows x86-64 compiler archive, built and checked with every release.
- `Mutex.with` and `try_with` take closures that fail. `with_try` is gone.
- Deterministic builds, a faster warm `blood check FILE`, and better `--symbols` debug info.
- Fixes for the 0.0.20 known bugs #61, #276 and the duplicate `priv impl`.
- WASI programs can print.

</details>

<details class="rel">
<summary><b>0.0.20</b> · 2026-12-23 · patch release</summary>

0.0.20 fixed several memory-safety bugs in the ownership checker. It also stopped private traits and implementations you haven't imported from taking over method calls and `@derive` across packages or `std`. `blood update` gets releases from `anoma.ly/release` only, and command logging to `~/.blood/calls.jsonl` stays off unless you set `BLOOD_CALLS`.

| Change | What to do |
|---|---|
| The cache format changed, and a project pinned to a version below 0.0.20 is refused. | Run `blood toolchain use 0.0.20` or later in the project. |
| `sql.sqlite.Memory`, `MemoryWith` and `Open` need `std.sys.Clock`. | Provide `std.sys.Clock.Live` next to them, or a fake one such as `std.sys.Clock.Fixed` in tests. See [HTTP and SQL](http-sql). |
| `std.url.UrlView` is now `std.url.View`. `std.url.parse_view` returns it. | Rename the type. |
| Passing a `view Vec<T>` or `view Bytes` straight to a generic function that expects `[T]` is refused with a type mismatch. | Pass `v.view_of()` instead. Still true in 0.0.21 (see [Known bugs](#known-bugs)). |
| In `ui.engine`, `DisplayedDrag` and `DisplayedInput` became `DisplayedRect`, and `drag_in_list` and `input_in_list` became `rect_in_list`. | Rename, if you use the engine directly. |

Its notes listed one known issue, `wasm32` builds failing with Clang 16 to 18 on Ubuntu 24.04 ([#307](https://github.com/anomalyco/blood/issues/307)), which 0.0.21 fixes. See the [0.0.20 release notes](https://github.com/anomalyco/blood/releases/tag/v0.0.20).

</details>

<details class="rel">
<summary><b>0.0.19</b> · 2026-12-22 · first public release</summary>

- A self-hosting compiler and `std`, both written in Blood, for macOS arm64 and Linux x86-64 and arm64.
- Incremental `check`, `test`, `lint` and `build` that rerun only what a change affects.
- [Typed effects](effects): `needs`, `fails`, and `service`, `layer` and `provide` for swapping real and fake services.
- [Ownership](ownership) with no garbage collector and no lifetime annotations.
- [Package permissions](capabilities), and about 90 packages in the repository.
- The [agent skill](agent-skill) and upgrade notes bundled in every archive.

</details>

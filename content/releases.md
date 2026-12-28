---
title: Known bugs and upgrading
description: Expect to change some of your code when you move to a new Blood release.
---

Every example on this site was compiled and tested with Blood {{VERSION}}. The [changelog](changes) has the official notes for each release and what's waiting for the next one.

Blood is pre-alpha. Until 1.0, any release can change the syntax, the APIs or the local cache format. Nothing promises compatibility between releases.

Blood's cryptography and TLS code hasn't been audited. That covers `std.crypto`, BLAKE3 in `std.hash`, and the `bls`, `crypto`, `jwt`, `kzg`, `merkle`, `secp256k1`, `tls`, `tls.io` and `http.tls` packages. Don't use them in production. For production TLS, put a proxy such as Caddy or nginx in front of a Blood server, or call an audited C library over [FFI](ffi).

## Known bugs

These bugs are still in blood 0.0.26.

If a call passes a value and also changes it in a later argument, as in `f(p, g(mut p))`, `f` can see `p` after `g` changed it. In this example `read` returns 11 where you'd expect 1. The 0.0.19 notes listed this bug. Later notes dropped it, but it's still there:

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

Passing a `view Vec<T>` or `view Bytes` to a function that takes `[T]` is refused with a type mismatch such as ``expected `[u64]`, found `view std.Vec<u64>` ``. The 0.0.20 notes said direct passing would come back in 0.0.21, but it hasn't yet ([#3077](https://github.com/anomalyco/blood/issues/3077)). Pass `v.view_of()` instead, or call a method on it directly.

Passing a slice to a function that clones it is refused too. If `owned` returns `s.clone()`, then `fn first(s: str) -> str { owned(s[..1]) }` fails with `view_escapes`. The fix for [#363](https://github.com/anomalyco/blood/issues/363) isn't released ([#3109](https://github.com/anomalyco/blood/issues/3109)).

For anything else, search the [open issues](https://github.com/anomalyco/blood/issues). Features that are missing by design or not built yet aren't bugs; [Missing features](missing-features) lists them.

## Downloads

| Archive | Platform |
|---|---|
| `blood-{{VERSION}}-macos-arm64.tar.gz` | macOS 15+, Apple silicon |
| `blood-{{VERSION}}-linux-x86_64.tar.gz` | Linux x86-64 (`x86-64-v3`, with AVX2 and BMI2) |
| `blood-{{VERSION}}-linux-arm64.tar.gz` | Linux arm64 |
| `blood-{{VERSION}}-windows-x86_64.zip` | Windows 10 or 11 x86-64 with AVX2. Experimental |

On Linux you need glibc 2.27+ and Clang 16+. musl isn't supported. On Windows, the compiler needs Clang 16+, `lld-link` and Visual Studio Build Tools with a Windows SDK. It stops with an illegal-instruction error on a CPU without AVX2 ([#3129](https://github.com/anomalyco/blood/issues/3129)).

The [installer](install) picks the right archive. The [GitHub release](https://github.com/anomalyco/blood/releases/tag/v{{VERSION}}) also has `UPGRADE.md`, `api-diff.txt`, `api-sigs.tar.gz` (the `std` and package signatures) and `SHA256SUMS.txt`, with a checksum for each file. The archives are also on `anoma.ly/release`. They're built by private CI and aren't byte-for-byte reproducible.

## Upgrading

On macOS and Linux, `blood update` gets the newest compiler. It runs only when you ask, and it downloads only from `anoma.ly/release`. On Windows, run the [installer](install#windows) again.

A project can [pin](packages#compiler-version) a compiler version by setting `toolchain: "X.Y.Z"`. It keeps using that version after you update, and on macOS and Linux Blood downloads it if you don't have it. Move the pin when you're ready:

```sh
blood toolchain use {{VERSION}}
```

Caches rebuild on the first run after an upgrade. Work through the changes listed for every release between your old version and the new one, then run `blood check` and `blood test`. A pin older than the compiler is refused, as [Using packages](packages#compiler-version) explains.

Every release ships its notes next to the compiler, so you can read them offline. Look for `UPGRADE.md`, which describes the changes, and `api-diff.txt`, with every `std` and package signature that changed:

```sh
ls ~/.blood/toolchains/v{{VERSION}}/share/migrations/
```

### To 0.0.26

Update Blood's packages first, then let `blood rewrite` make the renames it knows:

```sh
export BLOOD_TOOLCHAIN=local
blood pkg update
blood rewrite --to 0.0.26 --from 0.0.25
blood rewrite --to 0.0.26 --from 0.0.25 --apply
```

`blood rewrite` doesn't change `deps` in `package.blood`. Edit those yourself.

> [!WARNING]
> One change gives no error. In a pattern, `{ LIMIT }` used to compare a field with the constant `LIMIT`. Now it always makes a new local, so the pattern matches anything. Search your patterns for constants and write `{ LIMIT: LIMIT }`.

| Change | What to do |
|---|---|
| Blood refuses a project pinned to a version older than 0.0.26. | `blood rewrite --apply` raises the pin for you. Or run `blood toolchain use 0.0.26`. |
| Naming a package you don't list is refused with `undeclared_dep`, even inside a workspace. | Add it to `deps`, or to `test_deps` if only tests use it. |
| A package under an `internal/` folder can't be used from outside the folder that holds it. | Move the package, or stop depending on it. |
| A package that another one lists in `deps` can't be built as a program if its `main` has `needs`. `blood check` doesn't catch this; `blood build` refuses it with `service_wiring`. | Move `main` to a package nothing depends on. |
| `std.bytes.Writer` is gone. | Use a `Vec<u8>`. `push_u8(v)` becomes `push(v)`; `push_bytes`, `push_u16_be` and the other number methods keep their names. |
| `std.sys.FileAdvice` and `std.MmapAdvice` are now both `std.sys.AccessAdvice`. | `blood rewrite` renames them. |
| `test` is a reserved word. | Write `r#test`, or pick another name. |
| `blood daemon` and the `BLOOD_DAEMON` variables are gone. | Delete them from scripts. `check` and `build` already reuse saved results. |
| `log.otlp` is gone. | Use `otel.http.LogSink`. `blood pkg add otel.http` prints the `Dep` and `Grant` lines you need. |
| `bitmap.Dense` is gone. | Use `std.BitSet`. |
| `ui.inbox` is gone. | Nothing replaces it. Remove its `Dep`. |
| `wyhash` gives different hashes for the same input. | Recompute any you saved. |
| `kv` can't open files that 0.0.25 wrote. It fails with `Corrupt`. | Export the data with 0.0.25 before you upgrade. |
| Opening a `terminal` or `tui` app needs `std.sys.Env`. | Add it to `needs`, and `.Env` to the `caps` on the `Dep`. |

### To 0.0.25

Move the pin. Nothing in your code has to change. If you're on 0.0.23, follow the steps for 0.0.24 too.

### To 0.0.24

`blood rewrite` can make some of these changes. Update Blood's packages first, then preview the changes and apply them:

```sh
export BLOOD_TOOLCHAIN=local
blood pkg update
blood rewrite --to 0.0.24 --from 0.0.23
blood rewrite --to 0.0.24 --from 0.0.23 --apply
```

| Change | What to do |
|---|---|
| Taking an owned part out of a borrowed value is refused. | Call `.clone()` on it. |
| Writing through a slice that a function returned as read-only is refused. | Use `.view_of_mut()`. |
| `--frozen` now means "use the lock file and stay offline". | Use `--read-only-store` for what it did before. |
| `blood lint --json` puts its results under `findings`, not `diagnostics`, and an unknown key in `blood-lint.json` exits 2. | Update scripts that read it. |
| `http.Pool` and `http.FetchRequest` are gone. | Use `http.Client`. |
| `ui`'s animation, color and GPU code moved to the `motion`, `color` and `gpu` packages. | Add the ones you use directly. |
| `Self` and built-in type names can't name your own type. | Rename the type. |

### To 0.0.23

| Change | What to do |
|---|---|
| Blood refuses a project pinned to a version older than 0.0.23. | Run `blood toolchain use 0.0.23`, then `blood pkg update`. |
| Caches moved from `.blood/` in your project to `~/.cache/blood`. | Delete the old `.blood/store*` folders. If your CI saves `.blood/`, set `BLOOD_DB` to a folder outside the checkout and save that instead. See [The store](cli#the-store). |
| The layer and client that `@http` routes generate moved: `Notes.App` is now `Notes.Http.App`, and `Notes.Client` is `Notes.Http.Client`. | Rename them. The official notes don't mention this one. |
| `http.HtmlBuf` and `http.SafeHtml` left the `http` package. | Look at the new `html` package. |
| A program whose `main` fails prints only the error's type, such as `blood failure: q.Bad`. | Catch the error in `main` and print the fields you want to see. |
| `-Wl,-rpath,lib` and other relative rpaths are refused. | Use a system folder, or `@loader_path` and its relatives on macOS. |
| A file in a fetched package has to declare its namespace. | Add `namespace yourpackage` to files that leave it out. |
| Calling a method from a sibling package needs that package in `deps` or `test_deps`. | Add it. |
| `explore_dfs`, `explore_dpor` and the types they used left the `verify` package. | There's no direct replacement in the release notes. |
| `std.log`'s `SpanId.zero`, `TraceId.zero` and the `is_valid` methods are gone, because an ID can't be zero any more. | Remove the calls. |

### To 0.0.22

| Change | What to do |
|---|---|
| Reading another package's `priv` field is refused with `sealed_field_read`. | Call a public function instead. The release added some for this, such as `cli.Hit.os_path` and `ui.doc.Document.text`. |
| `quic` now needs `.Fs`. | Add it to the `caps` on its `Dep`. |
| Your own `std.sys.Fs` layer has to report how many hard links a file has, in `Stat.nlink`, and real file IDs. | Fill them in. Otherwise `kv` and `bsqlite` fail with `Io` when they open a file for writing. |
| `std.dbg` and `std.test.expect_at` take a location only straight from `std.dbg_site()`. | Pass `std.dbg_site()` as the argument itself. |
| `http`'s `HpackError` has a new `WorkLimit` variant. | Handle it if you match every variant. |
| `regex.PatternInfo` has five new required fields. | Set them if you build one yourself. |

### To 0.0.21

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

Many of the 679 "removed" entries in the 0.0.21 `api-diff.txt` come back under "added" with a new spelling, such as `std.r#test.MemFs.read` and `std.test.MemFs.read`. Check a name with `blood show --sig` before you change code for it.

### To 0.0.20

The cache format changed. `sql.sqlite.Memory`, `MemoryWith` and `Open` now need `std.sys.Clock`. The rest is under [0.0.20 below](#major-features-by-release).

### From 0.0.19

Older code may still need these changes:

| Change | What to do |
|---|---|
| A fetched package may only declare names under its own name, such as `url` or `url.parse`. `std` and `blood` are reserved. | Rename declarations that live outside your package's name. See [Using packages](packages). |
| A dependency that uses native code, such as `ui.app`, needs permission. | Add `allow_ffi: true` to its `Dep` line. See [Capabilities](capabilities). |
| `std.sys.Clock` defaults to `Clock.Live`, which replaces `SystemClock`. `Net.Live` and `Poll.Live` are defaults too. | Replace `SystemClock` with `Clock.Live`, or drop it and use the default. |
| `blood update` never checks in the background. | Run `blood update --check` yourself. It verifies SHA-256 sums and refuses downgrades. |

## Reporting bugs and security problems

Report ordinary bugs as [GitHub issues](https://github.com/anomalyco/blood/issues). Report vulnerabilities privately through [GitHub Security Advisories](https://github.com/anomalyco/blood/security/advisories/new), never in a public issue.

## Major features by release

Open a release to see its main changes.

<details class="rel" open>
<summary><b>0.0.26</b> · 2026-12-28 · package search, OpenSSL</summary>

- `blood pkg search` looks through Blood's own packages, and works offline.
- `check`, `test`, `build` and `run` download locked packages you don't have yet.
- On Linux, two new packages, `tls.openssl` and `crypto.openssl`, use OpenSSL 3 instead of Blood's own unaudited code. Both are marked early.
- `brotli` can compress as well as decompress.
- `otel.http` and `otel.grpc` send traces, metrics and logs to an OpenTelemetry collector.
- `std` has `NonEmptyVec`, a vector that always holds at least one item, and `std.cell.Cell`, for changing a value you've only borrowed.
- Property tests can run as native code.
- A running program can [load new code](targets#hot-reload).

</details>

<details class="rel">
<summary><b>0.0.25</b> · 2026-12-26 · fixes for 0.0.24</summary>

- Some loops that 0.0.24 wrongly refused with `view_escapes` compile again.
- The slowdown 0.0.24 brought to a project's first `blood check` is fixed.
- Link-time optimization can inline bounds-checked functions across modules again.

</details>

<details class="rel">
<summary><b>0.0.24</b> · 2026-12-26 · automatic upgrades</summary>

- `blood rewrite --to` makes the renames a release needs and lists the rest.
- The cache cleans itself up after 10 GiB, including stores left by deleted Git worktrees.
- The ownership checker refuses more unsafe code around borrowed values and callbacks.
- Windows programs can have an icon and version details.

</details>

<details class="rel">
<summary><b>0.0.23</b> · 2026-12-25 · caches move, editor work</summary>

- Caches live in `~/.cache/blood`, outside your project.
- `blood rewrite --pass NAME` updates older syntax, one pass at a time.
- Breakpoints work in VS Code, and Neovim gets indentation, folds and language server instructions.
- Nested loops over pairs, which 0.0.21 and 0.0.22 could compile wrongly, are fixed ([#4872](https://github.com/anomalyco/blood/issues/4872)).
- `blood lint --fix` no longer adds `@derive(Copy)` by itself.
- There are new `html` and `mcp` packages.

</details>

<details class="rel">
<summary><b>0.0.22</b> · 2026-12-24 · hardening</summary>

- `priv` fields are private to their package for reading too.
- `bsqlite` and `kv` refuse hard-linked files they'd write to, and `std.sys.Fs` can do bounded reads from an open file.
- `tls`, `quic`, `pg` and `redis` refuse IPv4 addresses written in ambiguous ways. HTTP/2 header decoding has a work limit.
- A new `lua` package runs Lua 5.1 in a sandbox.
- `blood build -o app` adds `.exe` on Windows, and constant tables can pass 262,141 elements.

</details>

<details class="rel">
<summary><b>0.0.21</b> · 2026-12-23 · Windows archive</summary>

- There's a Windows x86-64 compiler archive, built and checked with every release.
- `Mutex.with` and `try_with` take closures that fail. `with_try` is gone.
- Builds are deterministic. A warm `blood check FILE` is faster, and `--symbols` gives better debug info.
- The 0.0.20 known bugs #61, #276 and the duplicate `priv impl` are fixed.
- WASI programs can print.

</details>

<details class="rel">
<summary><b>0.0.20</b> · 2026-12-23 · patch release</summary>

0.0.20 fixed several memory-safety bugs in the ownership checker. It also stopped private traits and implementations you haven't imported from taking over method calls and `@derive` across packages or `std`. `blood update` gets releases only from `anoma.ly/release`. Command logging to `~/.blood/calls.jsonl` stays off unless you set `BLOOD_CALLS`.

| Change | What to do |
|---|---|
| The cache format changed, and a project pinned to a version below 0.0.20 is refused. | Run `blood toolchain use 0.0.20` or later in the project. |
| `sql.sqlite.Memory`, `MemoryWith` and `Open` need `std.sys.Clock`. | Provide `std.sys.Clock.Live` next to them, or a fake one such as `std.sys.Clock.Fixed` in tests. See [HTTP and SQL](http-sql). |
| `std.url.UrlView` is now `std.url.View`. `std.url.parse_view` returns it. | Rename the type. |
| Passing a `view Vec<T>` or `view Bytes` straight to a function that expects `[T]` is refused with a type mismatch. | Pass `v.view_of()` instead. Still true in 0.0.26 (see [Known bugs](#known-bugs)). |
| In `ui.engine`, `DisplayedDrag` and `DisplayedInput` became `DisplayedRect`, and `drag_in_list` and `input_in_list` became `rect_in_list`. | Rename, if you use the engine directly. |

The [0.0.20 release notes](https://github.com/anomalyco/blood/releases/tag/v0.0.20) listed one known issue: `wasm32` builds failed with Clang 16 to 18 on Ubuntu 24.04 ([#307](https://github.com/anomalyco/blood/issues/307)). 0.0.21 fixes it.

</details>

<details class="rel">
<summary><b>0.0.19</b> · 2026-12-22 · first public release</summary>

- The compiler and `std` are both written in Blood, and the compiler is self-hosting. It runs on macOS arm64 and on Linux x86-64 and arm64.
- `check`, `test`, `lint` and `build` are incremental: they rerun only what a change affects.
- [Typed effects](effects) arrive. A function declares what it uses with `needs` and how it fails with `fails`, and `service`, `layer` and `provide` let you swap real services for fakes.
- [Ownership](ownership) manages memory with no garbage collector and no lifetime annotations.
- [Package permissions](capabilities) arrive, and the repository has about 90 packages.
- Every archive bundles the [agent skill](agent-skill) and upgrade notes.

</details>

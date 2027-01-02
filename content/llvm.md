---
title: LLVM and Clang
description: Blood checks your code and turns it into LLVM IR itself. LLVM then optimizes it and writes the machine code, either inside the blood process or through Clang.
---

LLVM is the optimizer and code generator that Clang, Rust and Zig also use.

Blood's compiler, written in Blood, does everything up to LLVM IR on its own:

- parsing
- type and ownership checks
- lowering to its own checked form, BIR

LLVM takes over from there. It optimizes the IR and writes an object file for your CPU. A linker then joins the objects into a program.

<figure class="ov" aria-label="Blood checks the code and writes LLVM IR. LLVM turns the IR into object files, and a linker makes the program.">
<ol class="ov-steps"><li><b>Check</b><code>blood check</code><span>Types, ownership and effects, in Blood</span></li><li><b>Lower</b><code>BIR</code><span>Blood's checked form, which the VM can run</span></li><li><b>Compile</b><code>shard_0.ll</code><span>LLVM IR, compiled by libLLVM or by <code>clang -c</code></span></li><li class="end"><b>Link</b><code>ld.lld</code><span>Your program</span></li></ol>
<figcaption>Everything up to the IR is Blood's own code. LLVM does the optimizing and the machine code.</figcaption>
</figure>

The `blood` binary doesn't contain LLVM. When it needs to compile IR, it loads a libLLVM it finds on your system. If there isn't one, it starts `clang` for each shard instead.

A shard is one `.ll` file of related functions. Blood caches the object file for each one, so a rebuild after an edit recompiles only the shards that changed.

## Engines

LLVM is one of three ways to run the BIR. `--engine` on `blood test` picks between the first two:

| Engine | What runs | Needs Clang | Used for |
|---|---|---|---|
| VM | Blood's interpreter steps through the BIR inside `blood` | No | `blood test --engine vm`, [tape tests](property-testing#more-seeds-fuzzing-and-replay) by default, `--fuzz`, `--trace`, `--replay`, and all [compile-time code](comptime) |
| LLVM | Machine code from LLVM | Yes | Every `blood build` and `blood run`, and native tests (`--engine native`) on Linux |
| Direct backend | Machine code written by Blood's own x64 and arm64 code generator | When it falls back to LLVM | Native tests on Apple silicon Macs, and `BLOOD_DEV_BACKEND=x64` on Linux |

Native code is much faster to run. The VM is slower, but it needs no C toolchain, and it can record and replay every random draw a test makes. Without Clang, `blood test --engine vm` passes and `--engine native` refuses the test:

```text
refused hello.greets: [lower] rejected emit: could not start clang
hint: `clang` was not found. Blood requires Clang 16+ ... To run tests without Clang, try `blood test --engine vm`.
```

A libLLVM on its own doesn't help here. LLVM builds still run `clang` to check the target and the C toolchain, even when no `clang -c` runs.

The direct backend skips LLVM for the code it accepts. It compiles fast, but in one comparison its code ran 3 to 40 times slower than an optimized build ([#6679](https://github.com/anomalyco/blood/issues/6679)).

When it can't handle a program, Blood uses LLVM instead. Blood picks the direct backend for you only for tests on Apple silicon.

## libLLVM or Clang

In 0.0.26, each build picks how to compile the IR:

| Build | Linux | macOS |
|---|---|---|
| `blood build`, `blood run` (optimized) | libLLVM | libLLVM, if Homebrew's `llvm` is installed |
| `--dev` | libLLVM | Clang |
| `blood test`, native | libLLVM | The direct backend on Apple silicon, Clang otherwise |
| `--lto thin` or `full`, `--pgo`, an optimized `--emit cdylib` | Clang | Clang |
| `--target wasm32-…`, Android | Clang | Clang |

Windows always uses `clang.exe`. Where the table says libLLVM, Blood uses Clang if it finds no libLLVM 18 or newer.

LTO and PGO need Clang because LTO links LLVM bitcode rather than object files, and PGO runs inside Clang's own pipeline. An optimized `--emit cdylib` turns on ThinLTO by default.

Blood looks for libLLVM in these places:

- On Linux, it looks for libLLVM 18 to 23 where Debian and Ubuntu put it, such as `/usr/lib/llvm-19/lib/libLLVM.so.19.1`. On Debian, the `libllvm19` package installs it.
- On a Mac, it looks in Homebrew's `llvm`, because Apple's Command Line Tools don't include libLLVM.

Arch and Fedora keep libLLVM in `/usr/lib` and `/usr/lib64`, where 0.0.26 doesn't look ([#11185](https://github.com/anomalyco/blood/issues/11185)). Point Blood at it yourself there:

```sh
BLOOD_LIBLLVM=/usr/lib/libLLVM.so.23.1 blood build
```

| Variable | Effect |
|---|---|
| `BLOOD_LIBLLVM=PATH` | The libLLVM to load |
| `BLOOD_RELEASE_CC`, `BLOOD_DEV_CC`, `BLOOD_TEST_CC` | `clang` or `libllvm`, for optimized builds, `--dev` builds and native tests |
| `BLOOD_CC=PATH` | The Clang to use. Setting it also turns off the libLLVM default, unless one of the three above says `libllvm` |
| `BLOOD_LIBLLVM_TRACE=1` | Print how long libLLVM spent on each shard |

`BLOOD_LIBLLVM_TRACE=1` also shows that Blood doesn't compile every shard at the same level. On a hello-world release build, the runtime and the shards with your functions got `-O3`, the data shards `-O0`, and the code that runs once at startup a cheaper `-Ocold` pass:

```text
libllvm trace: 10 tiles, 270 ms wall; summed parse 6 ms, passes 134 ms, codegen 151 ms; -O0 4, -O1 2, -O2 0, -O3 3, -Ocold 1
  1. rt -O3 121036 B: 269 ms (parse 3, passes 126, codegen 139)
  ...
  4. shard_0 -O3 8203 B: 4 ms (parse 0, passes 1, codegen 1) (first: @blood$hello_hello.greet$cef8e6114714...)
```

## Build times

libLLVM is faster because one process compiles every shard. Nothing is written to disk as `.ll` files, and no `clang` has to start for each shard. These are cold builds of this site's own `render` tool, with an empty cache each time:

| Build | libLLVM | Clang (`BLOOD_RELEASE_CC=clang`, `BLOOD_DEV_CC=clang`) |
|---|---:|---:|
| Optimized | 19.5 s, 18.9 s | 44.9 s, 43.1 s |
| `--dev` | 12.2 s, 12.1 s | 15.7 s, 15.3 s |

We ran them with Blood 0.0.26 on a 4-core Debian 13 machine with Clang 19 and libLLVM 19, alternating libLLVM and Clang runs.

A hello world shows where the time goes:

- Built with Clang, it ran `clang -c` 90 times.
- Built with Clang and `--lto thin`, it ran `clang -c` 198 times.
- Built with libLLVM, it ran `clang -c` 0 times.

For more measurements, including how a one-line edit to an optimized build can recompile large shards, see [#12125](https://github.com/anomalyco/blood/issues/12125).

## What comes from LLVM

Most of the build options in [Performance](performance#build-flags) and [Cross-compiling](targets) pass through to LLVM:

| Feature | What LLVM does |
|---|---|
| `--opt 0` to `3`, `s`, `z` | Runs LLVM's optimization pipeline at that level. Overflow and bounds checks are part of the IR, so LLVM keeps them unless it can prove they never fail |
| `--lto thin`, `--lto full` | Clang writes LLVM bitcode and `ld.lld` optimizes across packages at link time. Linux needs `ld.lld` |
| `--pgo generate`, `--pgo use=` | Clang's profile instrumentation. Merge the profiles with the `llvm-profdata` from your Clang's release, as [Profile-guided optimization](performance#profile-guided-optimization) shows |
| `BLOOD_CPU` | An LLVM CPU name, such as `x86-64-v4` or `apple-m4` |
| `--target` | An LLVM triple. Each target needs a Clang with that backend, such as `wasm32` and `wasm-ld` for [WebAssembly](webassembly) |
| `--asan`, `--tsan`, `--ubsan` | Clang's sanitizer runtimes |
| `--symbols` | DWARF debug info that LLVM writes from Blood's line tables |
| `blood profile --asm`, `--mca` | LLVM's disassembly, and `llvm-mca` for throughput estimates |

Blood removes some checks before LLVM sees the code. `blood profile --prove` counts those. Ownership, effects and the other checks that make a program valid all happen in Blood, before any IR exists.

`--emit ir` stops before LLVM. It writes the `.ll` files, a `MANIFEST.txt` and a `bootstrap.sh` that compiles and links them with Clang alone, and it runs no `clang` itself:

```sh
blood build --emit ir -o out/
ls out/
# 0000-const_shard_0.ll ... MANIFEST.txt bootstrap.sh
```

## What you need installed

Every native build and test needs Clang 16 or newer. The [install guide](getting-started#install-blood) has the commands for each system.

- Since Blood 0.0.30, an arm64 target other than Windows needs Clang 18 or newer, or Apple Clang 17. Older versions can't emit the stack probes Blood asks for on arm64.
- libLLVM 18 or newer is optional and makes builds faster.
- `ld.lld` is needed for LTO on Linux, and `wasm-ld` for WebAssembly.

Blood doesn't ship any LLVM tools, so `llvm-profdata` and `llvm-mca` come from your own LLVM install.

Without Clang you can still run `blood check`, `blood test --engine vm` and `blood build --emit ir`.

## Planned changes

Blood 0.0.26 is the release these pages cover. On Blood's development branch, the open work moves more code generation into libLLVM and Blood's own backend, not onto Clang:

| Change | Status | What it would change |
|---|---|---|
| libLLVM for `wasm32` dev builds and tests ([#11426](https://github.com/anomalyco/blood/pull/11426)) | Open pull request | WebAssembly tests on Linux compile without a `clang` per shard. Optimized `wasm32` builds stay on Clang for ThinLTO |
| libLLVM for `--dev` and tests on macOS, and per-shard levels when Clang compiles ([#12125](https://github.com/anomalyco/blood/issues/12125)) | Proposal | Faster Mac builds with Homebrew's `llvm`, and faster `--lto` builds |
| The direct backend for `blood build --dev` ([#12123](https://github.com/anomalyco/blood/issues/12123)) | Proposal | Dev builds that don't go through LLVM for most functions |
| Backends as packages ([#4787](https://github.com/anomalyco/blood/issues/4787)) | Proposal | Targets LLVM doesn't cover, such as eBPF or the 8051, from a package instead of the compiler |

Nothing in Blood's issues, pull requests or commits proposes dropping libLLVM for a Clang-only backend.

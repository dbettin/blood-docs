---
title: Targets and setup
description: Add --target to blood build to make a program for another system.
---

## Pick a target

Pass a short name or an LLVM triple to `--target` on `blood build`, `blood run` or `blood profile`:

```sh
blood build app.main --target linux-arm64 -o app
blood build app.main --target wasm32-unknown -o app.wasm
blood build app.main --target ios-arm64 --emit staticlib -o libapp.a
```

`--emit` picks what comes out: `exe` (the default), `cdylib` for a shared library C can load, `staticlib`, `dylib`, or `ir` for LLVM IR. `dylib` is meant for hot reload but isn't usable yet: in 0.0.25 the image keeps your functions private, and Blood ships nothing that loads it. `--emit ir` writes a folder of `.ll` files with a `bootstrap.sh` that builds them with Clang.

Blood compiles to LLVM IR itself and then hands the IR to Clang and a linker for the target, so a cross build needs a Clang that knows the target on the machine you build on, along with the target's C runtime and system libraries to link against. The compiler runs on macOS on Apple silicon, on Linux, and experimentally on Windows.

## Supported platforms

| Short name | Outputs | Status |
|---|---|---|
| `macos-arm64` | exe, cdylib, staticlib, dylib, ir | Tested in CI; release binary |
| `linux-x64` | exe, cdylib, staticlib, dylib, ir | Tested in CI; release binary |
| `linux-arm64` | exe, cdylib, staticlib, dylib, ir | Release binary; cross-built and run under QEMU in CI |
| `x86_64-unknown-linux-musl`, `aarch64-unknown-linux-musl` | exe, staticlib, ir | Cross-compile. Needs `musl-dev` or `BLOOD_MUSL_SYSROOT` |
| `macos-x64` | exe, cdylib, dylib, ir | Cross-compile only |
| `windows-x64` | exe, cdylib, dylib, ir | Experimental; tested in CI; release binary since 0.0.21 |
| `windows-arm64` | exe, cdylib, dylib, ir | Experimental, cross-compile only |
| `wasm32-unknown` | exe, cdylib, ir | Tested in CI; needs `wasm-ld` |
| `wasm32-wasi` | exe, cdylib, ir | Cross-compile; needs `wasm-ld`. Links standard I/O only |
| `ios-arm64`, `ios-sim-arm64` | staticlib, ir | On macOS with Xcode |
| `maccatalyst-arm64` | staticlib, ir | On macOS with Xcode |
| `tvos-arm64`, `visionos-arm64`, `watchos-arm64` (and `-sim-` variants) | staticlib, ir | On macOS with Xcode |
| `android-arm64` | exe, cdylib, dylib, ir | Android NDK, API 28 or newer |

The musl targets have no short name, so pass the triple. They build static programs and archives only, and `--emit cdylib` or `--emit dylib` fails to link with "musl targets support static executables only". Windows, WebAssembly and Android don't build static archives.

`wasm32` and `wasm32-unknown-unknown` mean `wasm32-unknown`. `wasi`, `wasip1` and `wasm32-wasip1` mean `wasm32-wasi`. `--target` also takes Linux triples with a vendor, as `clang -dumpmachine` prints them (`x86_64-redhat-linux-gnu`, `x86_64-alpine-linux-musl`), and Android triples with an API level of 28 or more (`aarch64-unknown-linux-android30`).

Apple app platforms build static archives that you link into an Xcode project. Their oldest supported versions are iOS, Mac Catalyst and tvOS 17.0, visionOS 1.0, watchOS 26.0 on devices and watchOS 10.0 in the simulator. A triple without a version gets that version, and a triple that names an older one, such as `arm64-apple-ios16.0`, is refused. `arm64_32`, `arm64e` and 32-bit Apple targets aren't supported.

## What each target needs

The results quoted in this section come from a test machine running blood 0.0.21 on Debian 13 x86-64 with Clang 19. For hosts and targets that weren't tried there, this section goes by the Blood repository's [`docs/targets.md`](https://github.com/anomalyco/blood/blob/v0.0.21/docs/targets.md) and [`docs/guide/ffi.md`](https://github.com/anomalyco/blood/blob/v0.0.21/docs/guide/ffi.md).

`blood run --target` builds the program and then starts it directly, which fails for a target your machine can't execute. On the test machine, `blood run --target linux-arm64` and `--target wasm32-wasi` built the program and then stopped with `Unknown error 8`. Build with `blood build` instead and run the file yourself, as in the examples below.

### Linux arm64

A Debian or Ubuntu Clang already has the arm64 backend, but the link also needs the arm64 C library and GCC's startup files, which come in the cross packages. QEMU runs the result:

```sh
sudo apt install libc6-dev-arm64-cross libgcc-14-dev-arm64-cross qemu-user
blood build app.main --target linux-arm64 -o app
qemu-aarch64 -L /usr/aarch64-linux-gnu ./app
```

The `14` in `libgcc-14-dev-arm64-cross` is Debian 13's GCC version, and other releases have another number. `-L` tells QEMU where the arm64 dynamic loader and C library are. On an arm64 machine, run `./app` directly. `--emit cdylib` and `--emit staticlib` worked the same way.

Blood caches the linker command it worked out for each target in `~/.cache/blood/toolchain/derived/`. If you install the cross packages after a failed build, it keeps using the old command and the link still fails with `cannot open Scrt1.o`. Delete `elf-lld.v2-aarch64-unknown-linux-gnu.cache` in that folder to fix it. Setting `BLOOD_DIRECT_LD=0` also gets the build through, because it links through the `clang` driver, but the stale file stays and the next build without it fails again.

The default CPU for this target is `armv8.2-a` with dot product and LSE atomics. For an older arm64 CPU, set `BLOOD_CPU=generic` (see [CPU level](#cpu-level)).

### Static Linux binaries with musl

A musl build links one static program with no dynamic loader, so it doesn't depend on the C library of the machine that runs it. Blood needs musl's `crt1.o` and `libc.a`, which `musl-dev` provides for your own CPU:

```sh
sudo apt install musl-dev
blood build app.main --target x86_64-unknown-linux-musl -o app
./app
```

To build arm64 musl from an x86-64 Debian machine, add the arm64 architecture and install its `musl-dev`. The result is static, so QEMU runs it without `-L`:

```sh
sudo dpkg --add-architecture arm64 && sudo apt update
sudo apt install musl-dev:arm64
blood build app.main --target aarch64-unknown-linux-musl -o app
qemu-aarch64 ./app
```

Without those files, the link stops and says what it looked for:

```text
missing musl CRT or static libc for aarch64-unknown-linux-musl: install musl-dev (Debian/Ubuntu)
or set BLOOD_MUSL_SYSROOT to a musl sysroot containing usr/lib/aarch64-linux-musl/crt1.o and libc.a
```

The `c_sources` of a package are compiled against musl's headers too, not your system's.

### WebAssembly

Both WebAssembly targets need a Clang with the `wasm32` backend and `wasm-ld`. On Debian or Ubuntu, that's the `clang` and `lld` packages. Apple's Command Line Tools Clang has no `wasm32` backend, so on a Mac install Homebrew's `llvm` and `lld`, or point `BLOOD_CC` and `BLOOD_WASM_LD` at them. `--emit ir` needs neither.

```sh
blood build app.main --target wasm32-wasi -o app.wasm
wasmtime app.wasm
```

A WASI program can print, but in 0.0.21 that's all it can do. File access fails to link (`undefined symbol: open`), and so does the clock (`undefined symbol: __wasi_clock_time_get`). The program `blood new` writes, which prints one line, built and ran under wasmtime 27 and Node's `node:wasi` module.

`wasm32-unknown` builds a module with no imports, for a browser or any other host that calls its exports. [WebAssembly](webassembly) shows how to build one and call it from JavaScript.

Blood 0.0.20 couldn't build `wasm32` with Clang 16 to 18, which includes the Clang 18 that Ubuntu 24.04 ships ([#307](https://github.com/anomalyco/blood/issues/307)). The fix is in 0.0.21, but the test machine used Clang 19, so 18 hasn't been retested here.

### Windows

The `windows-x64` and `windows-arm64` targets link with `lld-link` against Microsoft's C runtime and the Windows SDK libraries, which on Windows come with Visual Studio Build Tools. Blood's [Windows guide](https://github.com/anomalyco/blood/blob/v0.0.21/docs/windows-bootstrap.md) lists what to install, and [Install](install) covers the Windows compiler archive.

From Linux, the link fails with `could not open 'msvcrt.lib'` until you supply those libraries. On the test machine they came from [xwin](https://github.com/Jake-Shadle/xwin), which asks you to accept Microsoft's license, with their folders named in `LIB`, and Wine 10 from Debian's `wine64` package ran the result:

```sh
xwin --accept-license --arch x86_64 --sdk-version 10.0.22621 splat --output ~/xwin
X=~/xwin
LIB="$X/crt/lib/x86_64;$X/sdk/lib/um/x86_64;$X/sdk/lib/ucrt/x86_64" \
    blood build app.main --target windows-x64 -o app.exe
/usr/lib/wine/wine64 app.exe
```

Name the output `app.exe` yourself. The older SDK version in the command is there because xwin 0.7.0 refused the default one (`unable to find x86_64 headers for Win11SDK_10.0.26100`). Like every x86-64 target, `windows-x64` builds for AVX2 CPUs unless you set `BLOOD_CPU`. `windows-arm64` wasn't tried for these docs, and upstream describes it as cross-compiled and checked for its ABI but never run on real hardware.

### macOS and Apple devices

Apple targets build on a Mac with Xcode or the Command Line Tools. Blood asks `xcrun` for each SDK, and to use another one you set `BLOOD_MACOSX_SDK`, `BLOOD_IOS_SDK`, `BLOOD_IOS_SIMULATOR_SDK`, `BLOOD_MACCATALYST_SDK`, `BLOOD_TVOS_SDK`, `BLOOD_TVOS_SIMULATOR_SDK`, `BLOOD_XROS_SDK`, `BLOOD_XROS_SIMULATOR_SDK`, `BLOOD_WATCHOS_SDK` or `BLOOD_WATCHOS_SIMULATOR_SDK` to its path.

```sh
blood build mylib --target ios-arm64 --emit staticlib -o libmylib-ios.a
blood build mylib --target ios-sim-arm64 --emit staticlib -o libmylib-sim.a
```

Build one archive per slice and add them to your Xcode project. On the Linux test machine the Apple targets failed: `ios-arm64` stopped with "no iphoneos SDK found; install Xcode or set BLOOD_IOS_SDK", even for `--emit ir`, and `macos-arm64` failed at the link.

On macOS, programs need 15.0 or newer by default. Set `MACOSX_DEPLOYMENT_TARGET=14.0` to go lower.

### Android

`android-arm64` needs the Android NDK, API level 28 or newer. Blood looks for it through `ANDROID_NDK_HOME` or `ANDROID_HOME`, or uses the Clang that `BLOOD_CC` names. Without one, it stops before compiling:

```text
error: no complete Android NDK found (need clang, ld.lld, sysroot/usr/include, and API 28 crtbegin_so.o);
install the Android NDK (API 28+) and set ANDROID_NDK_HOME or ANDROID_HOME, or set BLOOD_CC
```

The NDK wasn't installed on the test machine, so nothing past this message was tried.

## CPU level

By default, Blood builds for a modern CPU baseline, because its SIMD code gains the most there:

| Target | Default CPU |
|---|---|
| x86-64 (Linux, Windows, macOS) | `x86-64-v3` (AVX2: Intel Haswell, AMD Zen or newer) |
| Linux arm64 | `armv8.2-a` with dot product and LSE atomics |
| Windows arm64 | `armv8-a` with LSE atomics and crypto |
| Android arm64 | Clang's default (ARMv8.0) |
| Apple silicon | `apple-m1` |
| WebAssembly | 128-bit SIMD, bulk memory, sign extension |

A program built this way won't start on an older CPU. Set `BLOOD_CPU` to build for one:

```sh
BLOOD_CPU=generic blood build app.main      # any CPU of that architecture
BLOOD_CPU=x86-64-v4 blood build app.main    # turn on AVX-512
```

A value that starts with `-` is passed to Clang as it is, such as `BLOOD_CPU=-mno-simd128` for WebAssembly.

Hashing and encryption code such as SHA-256, AES-GCM and CRC-32 checks the CPU while the program runs and uses its special instructions when they're there, whatever `BLOOD_CPU` says.

## Shared and static libraries

A Blood library can be called from C, Swift, or anything else that speaks the C ABI. `--emit-header` writes the matching C header:

```sh
blood build mylib --emit cdylib --emit-header mylib.h -o libmylib.so
```

The header declares the functions you mark with `@export`, which [FFI](ffi) describes.

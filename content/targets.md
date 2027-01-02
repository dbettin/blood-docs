---
title: Targets and setup
description: Add --target to blood build to make a program for another system.
---

Blood compiles your program to LLVM IR itself, then passes the IR to Clang and a linker for the target. To cross-compile, the machine you build on needs a Clang that knows the target, plus the target's C runtime and system libraries to link against. The compiler runs on macOS on Apple silicon, on Linux, and experimentally on Windows.

## Pick a target

Pass a short name or an LLVM triple to `--target` on `blood build`, `blood run` or `blood profile`:

```sh
blood build app.main --target linux-arm64 -o app
blood build app.main --target wasm32-unknown -o app.wasm
blood build app.main --target ios-arm64 --emit staticlib -o libapp.a
```

`--emit` picks what comes out:

- `exe` is the default.
- `cdylib` is a shared library C can load.
- `staticlib` is a static archive.
- `dylib` is an image for [hot reload](#hot-reload).
- `ir` is LLVM IR. It writes a folder of `.ll` files with a `bootstrap.sh` that builds them with Clang.

## Hot reload

Since 0.0.26 a running program can load new Blood code. You build the program with `--export-rt`, and build the function you want to replace as an image with `--emit dylib`. Mark that function `@export`, or the program can't find it by name.

Blood has no loader of its own, so this example uses a few lines of C:

```c title="load.c"
#include <dlfcn.h>
#include <stddef.h>
#include <stdint.h>

// Loads an image and calls its app_tick. Returns 0 if either step fails.
uint64_t call_tick(const char *path, uint64_t n) {
    void *image = dlopen(path, RTLD_NOW | RTLD_LOCAL);
    if (image == NULL) return 0;
    uint64_t (*tick)(uint64_t) = (uint64_t (*)(uint64_t))dlsym(image, "app_tick");
    return tick == NULL ? 0 : tick(n);
}
```

```blood show title="package.blood"
Package {
    name: "app"
    entry: "app.main"
    ffi: Ffi {
        symbols: ["app_tick", "call_tick"]
        links: [Link { c_sources: ["load.c"] }]
    }
}
```

```blood show title="main.blood"
namespace app

extern service Loader { fn call(path: std.ffi.CStr, n: u64) -> u64 = "call_tick" }

@export("app_tick")
pub fn tick(n: u64) -> u64 { n + 1 }

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    provide { std.Unsafe } { provide { Loader } {
        std.sys.Stdio.write_out("${Loader.call(c"./tick1.so", 41)}\n")?
        std.sys.Stdio.write_out("${Loader.call(c"./tick2.so", 41)}\n")?
    } }
}
```

Build the program and the first image. Then change `n + 1` to `n + 100` and build a second image:

```sh
blood build app.main --export-rt -o app
blood build app.tick --dev --emit dylib -o tick1.so
# edit tick, then:
blood build app.tick --dev --emit dylib -o tick2.so
./app
```

The same process runs both versions of `tick`:

```text
42
141
```

We ran this on Linux x86-64 with Blood 0.0.26. Give each image a new file name, because `dlopen` returns the old image if that path is already loaded.

The program and the images have to come from the same Blood version. If you leave out `--export-rt`, loading fails with an `undefined symbol` error. `--export-rt` doesn't work on Windows.

To keep state between images, store it in [`std.hot`](ffi#keeping-blood-state-in-c) and pass the handle to each one. In our test, a counter changed by the first image kept its value in the second.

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
| `android-arm64` | exe, cdylib, staticlib, dylib, ir | Android NDK, API 28 or newer. `staticlib` since 0.0.29 |

The musl targets have no short name; pass the triple. They build only static programs and archives. With `--emit cdylib` or `--emit dylib`, the link fails with "musl targets support static executables only".

Windows and WebAssembly don't build static archives. Android does since 0.0.29.

`wasm32` and `wasm32-unknown-unknown` mean `wasm32-unknown`. `wasi`, `wasip1` and `wasm32-wasip1` mean `wasm32-wasi`. `--target` also takes Linux triples with a vendor, as `clang -dumpmachine` prints them (`x86_64-redhat-linux-gnu`, `x86_64-alpine-linux-musl`), and Android triples with an API level of 28 or more (`aarch64-unknown-linux-android30`).

Apple app platforms build static archives that you link into an Xcode project. These are their oldest supported versions:

| Platform | Oldest version |
|---|---|
| iOS, Mac Catalyst, tvOS | 17.4 |
| visionOS | 1.1 |
| watchOS on devices | 26.0 |
| watchOS in the simulator | 10.4 |

A triple without a version gets that oldest version. If a triple names an older one, like `arm64-apple-ios16.0`, Blood refuses it. `arm64_32`, `arm64e` and 32-bit Apple targets aren't supported.

## What each target needs

The results quoted here come from a test machine running blood 0.0.26 on Debian 13 x86-64 with Clang 19. Hosts and targets that weren't tried there are described from the Blood repository's [`docs/targets.md`](https://github.com/anomalyco/blood/blob/v{{VERSION}}/docs/targets.md) and [`docs/guide/ffi.md`](https://github.com/anomalyco/blood/blob/v{{VERSION}}/docs/guide/ffi.md). [Cross-compile overview](cross-compile-overview) shows which targets build from Linux and from a Mac.

`blood run --target` builds the program and then starts it directly. That fails when your machine can't execute the target.

On the test machine, `blood run --target linux-arm64` and `--target wasm32-wasi` built the program and then stopped with `Unknown error 8`. Build with `blood build` instead and run the file yourself.

### Linux arm64

A Debian or Ubuntu Clang already has the arm64 backend. The link also needs the arm64 C library and GCC's startup files, which come in the cross packages. Then QEMU can run the result:

```sh
sudo apt install libc6-dev-arm64-cross libgcc-14-dev-arm64-cross qemu-user
blood build app.main --target linux-arm64 -o app
qemu-aarch64 -L /usr/aarch64-linux-gnu ./app
```

Since 0.0.30 this target needs Clang 18 or newer. With Clang 17 the build stops before linking:

```text
error: [lower] rejected emit: found Clang 17 (`/usr/bin/clang-17`), but target `aarch64-unknown-linux-gnu` requires Clang/LLVM 18+ for AArch64 inline stack probes (`"probe-stack"="inline-asm"`); upgrade Clang or set `BLOOD_CC` to a supported driver (aarch64-unknown-linux-gnu)
```

The `14` in `libgcc-14-dev-arm64-cross` is Debian 13's GCC version. Other releases use a different number.

`-L` tells QEMU where the arm64 dynamic loader and C library are. On an arm64 machine, run `./app` directly. `--emit cdylib` and `--emit staticlib` worked the same way.

If you install the cross packages after a failed build, the next build finds them. Blood 0.0.21 kept using the failed linker command until you deleted its cache file. 0.0.26 checks again.

The default CPU for this target is `armv8.2-a` with dot product and LSE atomics. For an older arm64 CPU, set `BLOOD_CPU=generic` (see [CPU level](#cpu-level)).

### Static Linux binaries with musl

A musl build is one static program with no dynamic loader. It doesn't depend on the C library of the machine that runs it. Blood needs musl's `crt1.o` and `libc.a`, which `musl-dev` provides for your own CPU:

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

Without those files, the link stops with an error that names what it looked for:

```text
missing musl CRT or static libc for aarch64-unknown-linux-musl: install musl-dev (Debian/Ubuntu)
or set BLOOD_MUSL_SYSROOT to a musl sysroot containing usr/lib/aarch64-linux-musl/crt1.o and libc.a
```

A package's `c_sources` are compiled against musl's headers too, instead of your system's.

### WebAssembly

Both WebAssembly targets need a Clang with the `wasm32` backend and `wasm-ld`. `--emit ir` needs neither.

- On Debian or Ubuntu, install the `clang` and `lld` packages.
- On a Mac, Apple's Command Line Tools Clang has no `wasm32` backend. Install Homebrew's `llvm` and `lld`, or point `BLOOD_CC` and `BLOOD_WASM_LD` at them.
- On Windows, `winget install LLVM.LLVM` or `scoop install llvm` installs both.

Blood on Windows looks for `wasm-ld` in this order:

1. `BLOOD_WASM_LD`, if it's set.
2. The `wasm-ld.exe` next to the Clang that `BLOOD_CC` names.
3. `wasm-ld-23` or `wasm-ld` on `PATH`.
4. The usual LLVM, Visual Studio and Scoop folders.

```sh
blood build app.main --target wasm32-wasi -o app.wasm
wasmtime app.wasm
```

In 0.0.26 a WASI program can print and do nothing else. Reading a file fails to link with `undefined symbol: open`, and the clock with `undefined symbol: __wasi_clock_time_get`.

The program that `blood new` writes prints one line. It built and ran under wasmtime 52 and under Node 26's `node:wasi` module.

`wasm32-unknown` builds a module with no imports, for a browser or any other host that calls its exports. [WebAssembly](webassembly) shows how to build one and call it from JavaScript.

Blood 0.0.20 couldn't build `wasm32` with Clang 16 to 18, which includes the Clang 18 that Ubuntu 24.04 ships ([#307](https://github.com/anomalyco/blood/issues/307)). 0.0.21 has the fix. The test machine used Clang 19, though, so 18 hasn't been retested here.

### Windows

The `windows-x64` and `windows-arm64` targets link with `lld-link` against Microsoft's C runtime and the Windows SDK libraries. On Windows, those come with Visual Studio Build Tools.

Blood's [Windows guide](https://github.com/anomalyco/blood/blob/v{{VERSION}}/docs/windows-bootstrap.md) lists what to install. For the Windows compiler archive, see [Getting started](getting-started#windows).

From Linux, the link fails with `could not open 'msvcrt.lib'` until you supply those libraries. On the test machine they came from [xwin](https://github.com/Jake-Shadle/xwin), which requires you to accept Microsoft's license.

Their folders go in `LIB`. Wine 10, from Debian's `wine64` package, ran the result:

```sh
xwin --accept-license --arch x86_64 splat --output ~/xwin
X=~/xwin
LIB="$X/crt/lib/x86_64;$X/sdk/lib/um/x86_64;$X/sdk/lib/ucrt/x86_64" \
    blood build app.main --target windows-x64 -o app.exe
wine app.exe
```

Name the output `app.exe` yourself. The test machine used xwin 0.10.0, which downloads Windows SDK 10.0.26100. Like every x86-64 target, `windows-x64` builds for AVX2 CPUs unless you set `BLOOD_CPU`.

`windows-arm64` wasn't tried for these docs. Upstream describes it as cross-compiled and checked for its ABI, but never run on real hardware.

A Windows program gets its file version from the package's `version`, so each part must be at most 65535. To give it an icon, product name and other file details, set [`windows`](package-format#windows-executable-details) in `package.blood`.

For a desktop program that shouldn't open a console window, add `-Wl,/SUBSYSTEM:WINDOWS` to [`ffi.windows.ld_flags`](package-format#ffi-and-link). `-Wl,/DELAYLOAD:<name>.dll` is allowed there too.

### macOS and Apple devices

Apple targets build on a Mac with Xcode or the Command Line Tools. Blood gets each SDK from `xcrun`. To use a different one, set `BLOOD_MACOSX_SDK`, `BLOOD_IOS_SDK`, `BLOOD_IOS_SIMULATOR_SDK`, `BLOOD_MACCATALYST_SDK`, `BLOOD_TVOS_SDK`, `BLOOD_TVOS_SIMULATOR_SDK`, `BLOOD_XROS_SDK`, `BLOOD_XROS_SIMULATOR_SDK`, `BLOOD_WATCHOS_SDK` or `BLOOD_WATCHOS_SIMULATOR_SDK` to its path.

```sh
blood build mylib --target ios-arm64 --emit staticlib -o libmylib-ios.a
blood build mylib --target ios-sim-arm64 --emit staticlib -o libmylib-sim.a
```

Build one archive per slice and add them to your Xcode project. On the Linux test machine the Apple targets failed: `ios-arm64` stopped with "no iphoneos SDK found; install Xcode or set BLOOD_IOS_SDK", even for `--emit ir`, and `macos-arm64` failed at the link.

On macOS, programs need 15.0 or newer by default. Set `MACOSX_DEPLOYMENT_TARGET=14.4` to go lower. 14.4 is the floor: Blood ignores lower values and keeps 15.0.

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
| Macs with Apple silicon, and Apple simulators | `apple-m1` |
| iPhone and other Apple devices | `apple-a7` for Blood code. C code gets Clang's default for the device |
| WebAssembly | 128-bit SIMD, bulk memory, sign extension |

A program built this way won't start on an older CPU. Set `BLOOD_CPU` to build for one:

```sh
BLOOD_CPU=generic blood build app.main      # any CPU of that architecture
BLOOD_CPU=x86-64-v4 blood build app.main    # turn on AVX-512
```

Blood passes a value that starts with `-` straight to Clang, for example `BLOOD_CPU=-mno-simd128` for WebAssembly.

Hashing and encryption code (SHA-256, AES-GCM, CRC-32) checks the CPU while the program runs. It uses the CPU's special instructions when they're there, whatever you set `BLOOD_CPU` to.

## Shared and static libraries

A Blood library can be called from C, Swift, or anything else that speaks the C ABI. `--emit-header` writes the matching C header:

```sh
blood build mylib --emit cdylib --emit-header mylib.h -o libmylib.so
```

The header declares the functions you mark with `@export`, which [FFI](ffi) describes.

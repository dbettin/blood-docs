---
title: Cross-compile overview
description: Add --target to blood build and you get a program for another system or CPU. Your machine needs the target's linker and C library for the last step.
---

On an x86-64 Linux machine, `blood build app.main --target linux-arm64` writes a program for 64-bit Arm Linux, such as an AWS Graviton server or a Raspberry Pi 5.

For most targets, compiling works the same on any machine Blood runs on. The link at the end is the step that can fail. It needs a linker that knows the target, plus the target's C library, installed on the machine you build on.

<figure class="ov" aria-label="Blood compiles the code, Clang writes object files for the target, and a linker joins them with the target's C library">
<ol class="ov-steps"><li><b>Compile</b><code>blood build</code><span>Blood checks your code and writes LLVM IR for <code>linux-arm64</code></span></li><li><b>Machine code</b><code>clang</code><span>Clang turns the IR into arm64 object files</span></li><li><b>Link</b><code>ld.lld</code><span>Joins them with the target's C library, which you install</span></li><li class="end"><b>Program</b><code>app</code><span>Copy it to the arm64 machine</span></li></ol>
<figcaption>When a file the link needs is missing, the error names it, for example <code>could not open 'msvcrt.lib'</code> for Windows.</figcaption>
</figure>

## Pick a target

Pass a short name to `--target`. It names the system, then the CPU:

```sh
blood build app.main --target linux-arm64 -o app
blood build app.main --target windows-x64 -o app.exe
blood build app.main --target wasm32-wasi -o app.wasm
```

| To run on | `--target` | What you get |
|---|---|---|
| Linux on x86-64 or arm64 | `linux-x64`, `linux-arm64` | A program that uses the machine's glibc, or a shared or static library |
| Any Linux, as one static file | `x86_64-unknown-linux-musl`, `aarch64-unknown-linux-musl` | A program with the C library built in |
| macOS | `macos-arm64`, `macos-x64` | A program or a shared library. `macos-x64` is for Intel Macs |
| Windows | `windows-x64`, `windows-arm64` | A program or a DLL. Both targets are experimental |
| A browser or a WASI runtime | `wasm32-unknown`, `wasm32-wasi` | A WebAssembly module |
| iPhone, iPad, Apple TV, Vision Pro, Apple Watch | `ios-arm64`, `maccatalyst-arm64`, `tvos-arm64`, `visionos-arm64`, `watchos-arm64`, and `ios-sim-arm64` and the other simulator names | A static library for your Xcode project |
| Android | `android-arm64` | A program or a shared library |

`--target` also takes a triple, LLVM's full name for a target, such as `aarch64-unknown-linux-gnu`. A triple names the CPU, the vendor, the system and the C library. The musl targets have no short name, so you pass their triple.

For a Linux server, choose between glibc and musl:

- A `linux-` program uses the glibc of the machine it runs on. Built on Debian 13, ours needed glibc 2.34 or newer, which rules out Ubuntu 20.04 and Debian 11.
- A musl program carries its C library inside it and runs on any Linux with the right CPU.

A name Blood doesn't know prints the full list:

```text
error: unrecognized target 'riscv64-unknown-linux-gnu'
supported: macos-arm64, macos-x64, linux-x64, linux-arm64, windows-x64, windows-arm64, wasm32-unknown, wasm32-wasi, ios-arm64, ios-sim-arm64, maccatalyst-arm64, tvos-arm64, tvos-sim-arm64, visionos-arm64, visionos-sim-arm64, watchos-arm64, watchos-sim-arm64, android-arm64 (or an LLVM triple such as x86_64-unknown-linux-musl)
```

[Targets](targets#supported-platforms) lists the outputs of each target and the other spellings `--target` accepts.

## What you need to install

Every build needs Clang 16 or newer, which [Getting started](getting-started#install-blood) sets up for your system. Since Blood 0.0.30, arm64 targets other than Windows, such as Linux and macOS, need Clang 18 or newer, or Apple Clang 17. Windows arm64 still works with Clang 16.

Linux, Windows and WebAssembly builds link with LLVM's `lld`: `ld.lld`, `lld-link` and `wasm-ld`. On top of that, each target needs its C library and startup files, the code that runs before `main`. [LLVM and Clang](llvm) explains what each tool does in a build.

We built a hello-world program for each target from a Linux x86-64 machine and from a Mac with Apple silicon, both with Blood 0.0.26:

| Target | From Linux x86-64 (Debian 13) | From a Mac with Apple silicon |
|---|---|---|
| `linux-x64` | Nothing more | Fails at the link without a glibc sysroot |
| `linux-arm64` | `libc6-dev-arm64-cross` and `libgcc-14-dev-arm64-cross` | Fails at the link without a glibc sysroot |
| musl | `musl-dev`. For arm64, add the arm64 architecture and install `musl-dev:arm64` | `brew install llvm lld` and a [musl sysroot](#a-static-linux-program-from-a-mac) |
| `windows-x64` | Microsoft's libraries, which [xwin](targets#windows) downloads | Not tried |
| `wasm32-unknown`, `wasm32-wasi` | `clang` and `lld` | `brew install llvm lld` |
| `macos-arm64`, `macos-x64` | Fails at the link | The Xcode Command Line Tools |
| iOS and the other Apple devices | Fails: `no iphoneos SDK found` | Xcode |
| `android-arm64` | The Android NDK (not tried) | The Android NDK (not tried) |

A sysroot is a folder laid out like the target system's root, with its C headers and libraries in `usr/include` and `usr/lib`. Debian's cross packages put one in place for you.

From a Mac, Blood's error for `linux-arm64` says to set `BLOOD_CC` to a Clang wrapper that passes `--sysroot`. We didn't try that.

When Blood can't find a piece, these variables point it there:

| Variable | Use it for |
|---|---|
| `BLOOD_CC` | A different Clang, such as the NDK's, or a wrapper that adds `--sysroot` |
| `BLOOD_MUSL_SYSROOT` | A musl sysroot outside `/usr` |
| `BLOOD_WASM_LD` | A `wasm-ld` that isn't on your `PATH` |
| `LIB` | The folders of Microsoft's libraries, for Windows builds |
| `ANDROID_NDK_HOME` or `ANDROID_HOME` | The Android NDK |
| `BLOOD_IOS_SDK` and the other `BLOOD_*_SDK` | An Apple SDK other than the one `xcrun` finds |

## Linux arm64 from Linux x86-64

On Debian 13 or a matching Ubuntu, these commands build a program for arm64 and run it under QEMU:

```sh
sudo apt install clang lld qemu-user
sudo apt install libc6-dev-arm64-cross libgcc-14-dev-arm64-cross
blood build app.main --target linux-arm64 -o app
qemu-aarch64 -L /usr/aarch64-linux-gnu ./app
```

The `14` is Debian 13's GCC version. Other releases use a different number.

`-L` tells QEMU where to find the arm64 C library. If you install the cross packages after a failed build, the next build works without clearing anything.

## Run what you built

`blood run --target` builds the program and then starts it on your machine. It doesn't use an emulator.

On Linux, a target your machine can't run stops with `Unknown error 8`. Build with `blood build` and start the program yourself:

| Target | Run it with |
|---|---|
| `linux-arm64` | QEMU on Linux: `qemu-aarch64 -L /usr/aarch64-linux-gnu ./app` |
| `aarch64-unknown-linux-musl` | `qemu-aarch64 ./app`, because the program is static |
| `windows-x64` | Wine: `wine app.exe` |
| `wasm32-wasi` | `wasmtime app.wasm` |
| `macos-x64` | `arch -x86_64 ./app` on an Apple silicon Mac, which runs it under Rosetta |

## CPU level

Blood builds for a recent CPU by default: AVX2 on x86-64 and Armv8.2 on arm64. A Raspberry Pi 4 is older than that. The default arm64 build crashes on its Cortex-A72 core:

```sh
blood build app.main --target linux-arm64 -o app
qemu-aarch64 -cpu cortex-a72 -L /usr/aarch64-linux-gnu ./app
```

```text
qemu: uncaught target signal 4 (Illegal instruction) - core dumped
```

Built with `BLOOD_CPU=generic`, the same program runs:

```sh
BLOOD_CPU=generic blood build app.main --target linux-arm64 -o app
```

[CPU level](targets#cpu-level) lists the default for each target.

## A static Linux program from a Mac

Blood doesn't ship a musl sysroot for macOS, but it will use one you copy from Linux. On a Debian 13 machine with `clang` and `musl-dev` installed, put musl's files and four of GCC's files in one folder:

```sh
mkdir -p musl/usr/include musl/usr/lib
cp -r /usr/include/x86_64-linux-musl musl/usr/include/
cp -r /usr/lib/x86_64-linux-musl musl/usr/lib/
G=/usr/lib/gcc/x86_64-linux-gnu/14
cp $G/crtbeginT.o $G/crtend.o $G/libgcc.a $G/libgcc_eh.a musl/usr/lib/x86_64-linux-musl/
tar czf musl-x86_64.tgz musl
```

Copy `musl-x86_64.tgz` to the Mac. There, Homebrew's LLVM supplies `ld.lld`:

```sh
brew install llvm lld
tar xzf musl-x86_64.tgz
export BLOOD_MUSL_SYSROOT=$PWD/musl
blood build app.main --target x86_64-unknown-linux-musl -o app
```

The result is a static x86-64 Linux program. Ours printed its line on Linux.

Without the four GCC files, the link fails with `cannot open crtbeginT.o` and `unable to find library -lgcc`. If you have Linux machines to build on, such as a CI runner, building there takes none of this.

## C code and C libraries

A package's `c_sources` are compiled for the target with the same Clang. We built a package with a C file for these targets, and each one ran:

- `linux-arm64`
- both musl targets
- `windows-x64`
- `wasm32-unknown`

For musl, the C file is compiled against musl's headers.

For `wasm32-wasi`, a C file that includes a header such as `<stdint.h>` fails to compile, because Clang picks up your system's glibc headers. A C file with no includes worked.

A library you link by name has to exist for the target. A package with `libs: ["z"]` stopped with `unable to find library -lz` for `linux-arm64` until we installed `zlib1g-dev:arm64`. The [FFI overview](ffi-overview) explains how a package names its C files and libraries.

## Current limits

- Blood builds for three CPU families: x86-64, arm64 and 32-bit WebAssembly. 32-bit Arm and x86, RISC-V and the BSDs aren't targets.
- The `blood` command itself runs on Apple silicon Macs, Linux on x86-64 and arm64, and, as an experiment, Windows on x86-64. You can build programs for Intel Macs, but there's no `blood` release for them.
- Mac and Apple device programs build only on a Mac. Apple device targets make static libraries only. The oldest versions they support are iOS 17.4, visionOS 1.1 and watchOS 26.0.
- A WASI program can print to standard output, and little else. Reading a file fails to link with `undefined symbol: open`, and the clock with `undefined symbol: __wasi_clock_time_get`.
- musl targets build static programs and static libraries only. `--emit cdylib` fails with `musl targets support static executables only`.
- `windows-arm64` hasn't been run on real hardware. Blood's own tests only check its ABI, the rules for how functions pass arguments.
- Android means arm64 and API level 28 or newer.

## Pages in this section

<div class="ov-cards">

| Page | Read it to |
|---|---|
| [Targets](targets) | Look up a target's outputs, and set up Windows, Apple or Android builds |
| [WebAssembly](webassembly) | Build a module and call it from JavaScript |

</div>

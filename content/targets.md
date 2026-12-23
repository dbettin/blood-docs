---
title: Targets
description: The platforms Blood builds for, what each can produce, and how to pick a CPU level.
---

## One flag picks the platform

Pass a short name or an LLVM triple to `--target` on `blood build`, `blood run` or `blood profile`:

```sh
blood build app.main --target linux-arm64 -o app
blood build app.main --target wasm32-wasi -o app.wasm
blood build app.main --target ios-arm64 --emit staticlib -o libapp.a
```

`--emit` picks what comes out: `exe` (the default), `cdylib` for a shared library C can load, `staticlib`, `dylib` for hot reload, or `ir` for LLVM IR.

## Supported platforms

| Short name | Outputs | Status |
|---|---|---|
| `macos-arm64` | exe, cdylib, staticlib, dylib, ir | Tested in CI; release binary |
| `linux-x64` | exe, cdylib, staticlib, dylib, ir | Tested in CI; release binary |
| `linux-arm64` | exe, cdylib, staticlib, dylib, ir | Cross-built and run under QEMU in CI |
| `x86_64-unknown-linux-musl` | exe, cdylib, staticlib, dylib, ir | Cross-compile; needs musl |
| `macos-x64` | exe, cdylib, dylib, ir | Cross-compile only |
| `windows-x64` | exe, cdylib, dylib, ir | Experimental; tested in CI |
| `windows-arm64` | exe, cdylib, dylib, ir | Experimental, cross-compile only |
| `wasm32-unknown` | exe, cdylib, ir | Tested in CI; needs `wasm-ld` |
| `wasm32-wasi` | exe, cdylib, ir | Cross-compile; needs `wasm-ld` |
| `ios-arm64`, `ios-sim-arm64` | staticlib, ir | On macOS with Xcode |
| `maccatalyst-arm64` | staticlib, ir | On macOS with Xcode |
| `tvos-arm64`, `visionos-arm64`, `watchos-arm64` (and `-sim-` variants) | staticlib, ir | On macOS with Xcode |
| `android-arm64` | exe, cdylib, dylib, ir | Android NDK, API 28 or newer |

Apple app platforms build static archives that you link into an Xcode project. The compiler itself runs on macOS on Apple silicon and on Linux; Windows is experimental.

`wasm32` and `wasi` work as aliases for the two WebAssembly targets. See [WebAssembly](webassembly) for the details there.

## CPU level

Blood builds for a modern baseline by default, because that's where its SIMD code pays off:

| Target | Default CPU |
|---|---|
| x86-64 | `x86-64-v3` (AVX2: Intel Haswell, AMD Zen or newer) |
| Linux arm64 | `armv8.2-a` with dot product and LSE atomics |
| Apple silicon | `apple-m1` |
| WebAssembly | 128-bit SIMD, bulk memory, sign extension |

A program built this way won't start on an older CPU. To build for one, set `BLOOD_CPU`:

```sh
BLOOD_CPU=generic blood build app.main      # any CPU of that architecture
BLOOD_CPU=x86-64-v4 blood build app.main    # turn on AVX-512
```

Hashing and encryption code such as SHA-256, AES-GCM and CRC-32 checks the CPU while the program runs and uses its special instructions when they're there, whatever `BLOOD_CPU` says.

On macOS, programs need 15.0 or newer by default. Set `MACOSX_DEPLOYMENT_TARGET=14.0` to go lower.

## Shared and static libraries

A Blood library can be called from C, Swift, or anything else that speaks the C ABI. `--emit-header` writes the matching C header:

```sh
blood build mylib --emit cdylib --emit-header mylib.h -o libmylib.so
```

What goes in the library and how its functions are shaped is covered in [Calling C](ffi).

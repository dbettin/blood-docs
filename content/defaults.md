---
title: Defaults
description: What Blood picks when you don't say, what each choice costs you, and the switch that changes it.
---

## The choices made for you

Each default below comes with what it costs you and the switch that changes it:

| Area | Default | What it costs | Change it |
|---|---|---|---|
| [Maps](#maps) | A fast hash with no random seed | Someone who chooses the keys can make lookups slow | `std.SecureMap` |
| [Arithmetic](#arithmetic) | Overflow traps, in release builds too | A check on each operation | `@overflow(wrap)` per function |
| [Memory](#memory) | Each thread keeps some freed memory | The process stays bigger after a burst | `BLOOD_RT_NOCACHE=1`, for debugging |
| [CPU](#cpu) | AVX2 on x86-64, Apple M1 on a Mac | The program won't start on older CPUs | `BLOOD_CPU=generic` |
| [macOS version](#macos-version) | 15.0 or newer | The program won't start on older systems | `MACOSX_DEPLOYMENT_TARGET=14.0` |
| [Compile-time budgets](#compile-time-budgets) | 50 million steps or 1 million allocations | A long computation is refused | `@budget` |
| [Packages](#packages) | A fetched package gets no access and can't call C | You grant access by hand | `Dep { caps, allow_ffi }`, `Grant` |
| [TLS](#tls) | TLS 1.3 only | No revocation checks; unaudited | Don't use it in production |
| [Standard library](#standard-library) | A compiled copy ships with `blood` | Nothing; it saves building `std` per project | `BLOOD_STD_STORE` |
| Telemetry | None. `blood` never phones home | Nothing | Nothing to change |

## Maps

`Map`, `Set` and `std.OrderedMap` hash without a random seed. That makes them fast, gives the same order on every run, and lets them work at compile time. It also means someone who can choose the keys can pick ones that collide and make every lookup scan the map.

**Don't put keys from users or the network in them.** Use `std.SecureMap<K, V>`, which hashes with SipHash-1-3 and its own random key. `std.SecureMap.new()` needs `std.sys.Random` for that key, and `with_key(key)` takes a fixed one for tests and compile-time code.

```blood
test "secure map for untrusted keys" {
    provide { std.sys.Random.Fixed } {
        let m: std.SecureMap<str, u64> = std.SecureMap.new()?
        m.insert("x-forwarded-for", 1)
        assert m.get_view_str("x-forwarded-for") is .Some(_)
    }
}
```

The `http` package never puts request headers in a map. It scans them in order and caps how many it accepts at 32 for HTTP/1.1, unless you raise `http.ConnLimits.max_headers`.

## Arithmetic

`+`, `-`, `*`, unary `-`, shifts and division are checked in every build, including release. Overflow stops the program with `integer_overflow` rather than wrapping into a wrong answer. Hashes and checksums that want wrapping say so with `@overflow(wrap)` on the function. See [Performance](performance#release-builds-still-check-overflow).

## Memory

Blood has no garbage collector and no hidden reference counts. Only types made for sharing, such as `Shared`, `Channel` and `Sink`, count references. A `str` of up to 23 bytes needs no allocation:

```blood
test "strings and buffers are 24 bytes" {
    assert std.mem.size_of<str>() == 24
    assert std.mem.size_of<Vec<u64>>() == 24
}
```

A thread keeps small blocks it frees and reuses them:

- Blocks up to 4 KiB go on free lists that hold at most about 202 KiB per thread.
- 32- and 64-byte blocks come from 16 KiB slabs. After a burst, a thread keeps up to a quarter of its peak, between 4 and 64 MiB. A pool worker keeps 512 KiB between batches and 128 KiB when idle.
- Larger blocks go straight to the system allocator, and a thread gives everything back when it exits.

These switches help find memory bugs:

| Set | Effect |
|---|---|
| `BLOOD_RT_SCRUB=1` | Fill freed memory with `0xDD` and check it before reuse |
| `BLOOD_RT_NOCACHE=1` | Send every allocation to the system allocator, for `leaks` and Instruments. `--asan` turns it on for you on Linux and macOS |
| `BLOOD_RT_GUARD=1` | Put allocations next to guard pages |

## CPU

| Target | Builds for |
|---|---|
| x86-64 | `x86-64-v3`: AVX2, so Intel Haswell, AMD Zen or newer |
| Linux arm64 | `armv8.2-a` with dot product and LSE atomics |
| Windows arm64 | `armv8-a` with LSE atomics and crypto |
| Apple silicon and Apple simulators | `apple-m1` |
| iPhone and other Apple devices | Clang's default for the device |
| WebAssembly | 128-bit SIMD, bulk memory, mutable globals, sign extension, saturating conversions |

`BLOOD_CPU=generic` drops the optional CPU flag on every target. On WebAssembly that means no `-msimd128`, and SIMD code is compiled without it. `BLOOD_CPU=no-simd128` also passes `-mno-simd128` to LLVM. `BLOOD_CPU=x86-64-v4` turns on AVX-512. A value starting with `-`, such as `-march=armv8-a+crypto`, goes to Clang unchanged.

SHA-256, AES-GCM, CRC-32 and similar code checks the CPU while the program runs and uses its special instructions when they exist.

`blood test` builds unoptimized and `blood test --release` optimized, for the same CPU target.

## macOS version

Programs built for macOS need 15.0 or newer. `MACOSX_DEPLOYMENT_TARGET` accepts `14`, `14.0` or `14.2.1`. On Apple silicon the oldest possible version is 11.0.

## Compile-time budgets

Compile-time code stops at 50 million steps or 1 million allocations, so a runaway `comptime` loop fails instead of hanging the build. `@budget` raises the limit to 500 million steps and 10 million allocations. At run time, `@budget` is opt-in. It goes on a `fn` or a `const`, and a `test` can't take one, so put a run-time budget on a small private function that your test calls. See [Testing](testing#budgets-in-tests).

## Packages

Your own package may use whatever its code's `needs` add up to, and `caps` narrows that. A fetched package gets nothing until you grant it, and C code needs `allow_ffi`, which runs native code with all of your program's rights. It isn't a sandbox. See [Capabilities](capabilities).

`package.lock` pins the contents of every fetched package. Blood refuses a copy in `.blood/pkgs/` if a pinned file changed or disappeared. If the only difference is extra files, such as `.DS_Store`, Blood can replace the copy from its verified cache on macOS and Linux. Keep your own files out of these folders.

## TLS

The `tls` package implements TLS 1.3 and X.509 validation in Blood, with no outside TLS library. It has no TLS 1.2 and doesn't check whether a certificate was revoked. It's unaudited.

## Standard library

`blood` ships with `std` already compiled and checked, in a `std-store` folder next to the binary. `BLOOD_STD_STORE=DIR` uses another copy, and `BLOOD_STD_STORE=0` none.

---
title: Modules and WASI
description: JavaScript can call any Blood function you mark with @export.
---

## Build a module

Mark the functions JavaScript may call with `@export`, and list them in the manifest:

```blood show title="main.blood"
namespace words

@export("count_words")
pub fn count_words(s: [u8]) -> u64 {
    let n: u64 = 0
    let in_word = false
    for b in s {
        let space = b == 32 || b == 10 || b == 9
        if !space && !in_word { n += 1 }
        in_word = !space
    }
    n
}

test "counts words" {
    assert count_words("hi there  blood\n") == 3
}
```

```blood show title="package.blood"
Package {
    name: "words"
    caps: []
    ffi: Ffi { symbols: ["count_words"] }
}
```

`caps: []` says the package touches nothing outside its own memory. You test it natively like any other package and then build the module:

```sh
blood test
blood build words.count_words --target wasm32-unknown-unknown --emit cdylib -o words.wasm
```

With blood 0.0.21, this module is 3,880 bytes, or 1,773 after gzip. It has no imports, so you don't need a JavaScript glue file or a WASI shim to load it. Its exports are `memory`, your function, `blood_alloc` and `blood_free` for passing data in, `__wasm_call_ctors`, and `__blood_last_trap_ptr`.

Building for WebAssembly needs a Clang with the `wasm32` backend and `wasm-ld`. On a Mac, Apple's Clang lacks the backend, so install Homebrew's `llvm` and `lld`, or point `BLOOD_CC` and `BLOOD_WASM_LD` at them. Blood 0.0.20 couldn't build `wasm32` with Clang 16 to 18, which includes the Clang 18 that Ubuntu 24.04 ships ([#307](https://github.com/anomalyco/blood/issues/307)), and the fix is in 0.0.21. The module above was built with Clang 19, and [Cross-compiling](targets#webassembly) has the setup.

## Calling it from JavaScript

A `[u8]` parameter becomes two arguments, a pointer and a length. Allocate inside the module's memory, copy the bytes in, call, and free:

```js title="run.mjs"
import { readFile } from "node:fs/promises"

const { instance } = await WebAssembly.instantiate(await readFile("words.wasm"))
const e = instance.exports
e.__wasm_call_ctors?.()

const text = new TextEncoder().encode("hello from blood\n")
const ptr = e.blood_alloc(text.length, 16) >>> 0
new Uint8Array(e.memory.buffer, ptr, text.length).set(text)
console.log(e.count_words(ptr, text.length))   // 3n
e.blood_free(ptr, text.length)
```

A few details catch people out the first time they call a module:

- A `u64` comes back as a JavaScript `BigInt`, which is why the output is `3n`. A `u32` comes back as a signed number, so write `x >>> 0` to read it unsigned.
- `blood_alloc` returns 0 when it fails.
- When memory grows, typed array views on `memory.buffer` go stale, so make new ones after any call that might allocate.
- If the module exports `__wasm_call_ctors()`, call it once before anything else.
- A trap inside the module, such as a failed bounds check, runs `unreachable`, which JavaScript sees as a `WebAssembly.RuntimeError`.
- A WebAssembly program runs on one thread, so `Tasks.width()` is 1 and `PoolTasks` runs each task inline.

## WASI

The WASI target (`wasm32-wasi`, also spelled `wasm32-wasip1`, `wasip1` or `wasi`) builds a command-line program for a WASI runtime such as wasmtime. The program `blood new wapp` writes, which prints one line, builds and runs:

```text
$ blood build wapp.main --target wasm32-wasi -o app.wasm
ok: built wapp.main -> app.wasm
$ wasmtime app.wasm
hello from wapp
```

It's 4,656 bytes and imports only `fd_write` and `proc_exit`. In 0.0.21 standard I/O through `std.sys.Stdio` is all the WASI target supports, and other system calls fail at the link: reading a file stops with `wasm-ld-19: error: lto.tmp: undefined symbol: open`, and `std.sys.Clock.now()` with `undefined symbol: __wasi_clock_time_get`.

For anything more, use `wasm32-unknown-unknown` and pass data through exports, as above, or put file and network access behind [services](effects) the host provides.

## Calling JavaScript from Blood

Imports work like [calling C](ffi): you declare them in an `extern service` and list the symbols in `ffi.symbols`. A WebAssembly package that imports from the host needs `ld_flags: ["--allow-undefined"]` in its `Link`, so give those imports their own small package.

For WebAssembly, `ld_flags` accepts `--allow-undefined`, `--export-memory` and `-L<dir>`. `wasm-ld` rejects `-pthread` and `-Wl,-rpath,<dir>`, which work only for native targets. For any other linker flag, point `BLOOD_WASM_LD` at a script that runs `wasm-ld` with it.

Blood's `ui` library uses this to run whole apps in the browser through `ui.web`.

## SIMD

WebAssembly builds turn on 128-bit SIMD, bulk memory and sign extension, and Blood's SIMD code in `std` (UTF-8 checks, JSON scanning, hashing) uses it. For engines without SIMD, set `BLOOD_CPU=generic` (or `BLOOD_CPU=-mno-simd128`, as Blood's guide spells it). In wasmtime with SIMD turned off, the default build of the WASI program above was refused with "SIMD support is not enabled", and the build with either setting ran.

## Size compared with Rust

Blood's WebAssembly benchmark runs six workloads (two CSV passes, regex, NDJSON, BLAKE3, SHA-256) in one module, with the same work compiled from Rust's best crates. Both return identical checksums before anything is measured. The upstream table was measured with Blood 0.0.18 and Rust 1.100.1:

| Build | Blood gzip | Rust gzip |
|---|---:|---:|
| For speed | **70,195 B** | 95,585 B |
| For size | **56,040 B** | 74,777 B |
| For size, then `wasm-opt -Oz` | **52,093 B** | 71,464 B |

That's 25% to 27% smaller after compression. Rebuilding the Blood half with 0.0.21 on Linux, with Clang 19 and `gzip -9 -n`, gave 73,800 bytes for the default build, 64,493 with `--opt z`, and 58,852 after `wasm-opt -Oz` (Binaryen 120). Those are 5%, 15% and 13% larger than the table, but still 14% to 23% below Rust's numbers, which weren't rebuilt. The upstream table doesn't say which flags its "for size" build used, so the last two may not be built the same way. The Blood half uses no `unsafe` code and keeps overflow checks on. The full table is on the [benchmarks](benchmarks#size) page.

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

`caps: []` means the package touches nothing outside its own memory. Test it natively, then build the module:

```sh
blood test
blood build words.count_words --target wasm32-unknown-unknown --emit cdylib -o words.wasm
```

With blood 0.0.21, this module is 3,880 bytes, or 1,773 after gzip. It has no imports, so you don't need a JavaScript glue file or a WASI shim to load it. Its exports are `memory`, your function, `blood_alloc` and `blood_free` for passing data in, `__wasm_call_ctors`, and `__blood_last_trap_ptr`.

To build for WebAssembly you need `wasm-ld` and a Clang with the `wasm32` backend.

- Apple's Clang doesn't have that backend. On a Mac, install Homebrew's `llvm` and `lld`, or point `BLOOD_CC` and `BLOOD_WASM_LD` at them.
- On Windows, `winget install LLVM.LLVM` or `scoop install llvm` installs both. [Cross-compiling](targets#webassembly) says where Blood looks for `wasm-ld.exe`.

Blood 0.0.20 couldn't build `wasm32` with Clang 16 to 18 ([#307](https://github.com/anomalyco/blood/issues/307)). That range includes the Clang 18 that Ubuntu 24.04 ships. The fix is in 0.0.21.

The module above was built with Clang 19. [Cross-compiling](targets#webassembly) has the setup.

## Calling it from JavaScript

In JavaScript, a `[u8]` parameter becomes two arguments: a pointer and a length. You allocate space inside the module's memory, copy the bytes there, make the call, and free the space:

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

A few more things matter when you call a module:

- A `u64` comes back as a JavaScript `BigInt`, which is why the output is `3n`. A `u32` comes back as a signed number, so write `x >>> 0` to read it unsigned.
- `blood_alloc` returns 0 when it fails. Memory it hands out again after `blood_free` still holds the old bytes, so write every byte you pass in.
- A `bool` is one byte, 0 or 1. Inside a struct, array or slice you pass through memory, any other value traps on entry, even for a `mut` struct the function only writes. A single `mut b: bool` reads any nonzero byte as `true`.
- When memory grows, typed array views on `memory.buffer` go stale, so make new ones after any call that might allocate.
- If the module exports `__wasm_call_ctors()`, call it once before anything else.
- A trap inside the module (a failed bounds check, say) runs `unreachable`. JavaScript sees that as a `WebAssembly.RuntimeError`.
- A WebAssembly program runs on one thread, so `Tasks.width()` is 1 and `PoolTasks` runs each task inline.

## WASI

The WASI target (`wasm32-wasi`, also spelled `wasm32-wasip1`, `wasip1` or `wasi`) builds a command-line program for a WASI runtime like wasmtime. Here's the program that `blood new wapp` creates, which prints one line, built and run:

```text
$ blood build wapp.main --target wasm32-wasi -o app.wasm
ok: built wapp.main -> app.wasm
$ wasmtime app.wasm
hello from wapp
```

The binary is 3,201 bytes and imports only `fd_write` and `proc_exit`. In 0.0.26 the WASI target supports standard I/O through `std.sys.Stdio` and nothing else. Other system calls fail when the module is linked:

- Reading a file stops with `wasm-ld-19: error: lto.tmp: undefined symbol: open`.
- Calling `std.sys.Clock.now()` stops with `undefined symbol: __wasi_clock_time_get`.

For anything more, build for `wasm32-unknown-unknown` and pass data through exports, as above. You can also put file and network access behind [services](effects) (interfaces your code lists in `needs`) and have the host provide them.

## Calling JavaScript from Blood

Imports work like [calling C](ffi): you declare them in an `extern service` and list the symbols in `ffi.symbols`. A WebAssembly package that imports from the host needs `ld_flags: ["--allow-undefined"]` in its `Link`, so give those imports their own small package.

For WebAssembly, `ld_flags` accepts `--allow-undefined`, `--export-memory` and `-L<dir>`. `wasm-ld` rejects `-pthread` and `-Wl,-rpath,<dir>`, which work only for native targets. For any other linker flag, point `BLOOD_WASM_LD` at a script that runs `wasm-ld` with it.

Blood's `ui` library uses this to run whole apps in the browser through `ui.web`.

## SIMD

WebAssembly builds turn on 128-bit SIMD, bulk memory and sign extension. The SIMD code in `std` uses them for UTF-8 checks, JSON scanning and hashing.

For engines without SIMD, set `BLOOD_CPU=generic` (or `BLOOD_CPU=-mno-simd128`, as Blood's guide spells it). With SIMD turned off, wasmtime refused the default build of the WASI program above with "SIMD support is not enabled". Built with either setting, the program ran.

## Size compared with Rust

Blood's WebAssembly benchmark runs six workloads (two CSV passes, regex, NDJSON, BLAKE3, SHA-256) in one module. The Rust version does the same work with Rust's best crates.

Both have to return identical checksums before anything is measured. The upstream table was measured with Blood 0.0.18 and Rust 1.100.1:

| Build | Blood gzip | Rust gzip |
|---|---:|---:|
| For speed | **70,195 B** | 95,585 B |
| For size | **56,040 B** | 74,777 B |
| For size, then `wasm-opt -Oz` | **52,093 B** | 71,464 B |

Blood's module is 25% to 27% smaller after compression. The Blood half uses no `unsafe` code and keeps overflow checks on. The full table is on the [benchmarks](benchmarks#size) page.

We rebuilt the Blood half with 0.0.21 on Linux (Clang 19, `gzip -9 -n`):

| Build | Blood gzip | Compared with the table |
|---|---:|---:|
| Default | 73,800 B | 5% larger |
| `--opt z` | 64,493 B | 15% larger |
| `--opt z`, then `wasm-opt -Oz` (Binaryen 120) | 58,852 B | 13% larger |

That's still 14% to 23% below Rust's numbers, which weren't rebuilt. The upstream table doesn't say which flags its "for size" build used, so the last two may not be built the same way.

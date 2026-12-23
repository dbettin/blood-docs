---
title: WebAssembly
description: Build small WebAssembly modules with no imports, call them from JavaScript, and target WASI.
---

## A whole module in a dozen lines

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

`caps: []` says the package touches nothing outside its own memory. Test it natively as usual, then build the module:

```sh
blood test
blood build words.count_words --target wasm32-unknown-unknown --emit cdylib -o words.wasm
```

With blood 0.0.19, this module is 3,880 bytes, or 1,773 after gzip. It has **no imports**: no JavaScript glue file, no WASI shim. Its exports are `memory`, your function, and `blood_alloc` and `blood_free` for passing data in.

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

Some details that bite:

- A `u64` comes back as a JavaScript `BigInt`, which is why the output is `3n`. A `u32` comes back as a signed number; write `x >>> 0` to read it unsigned.
- `blood_alloc` returns 0 when it fails.
- When memory grows, typed array views on `memory.buffer` go stale. Make new ones after any call that might allocate.
- Call `__wasm_call_ctors()` once before anything else, if the module exports it.

## WASI

For a program with a `main` that reads and writes standard I/O, target WASI:

```sh
blood build app.main --target wasm32-wasi -o app.wasm
wasmtime app.wasm
```

`std.sys.Stdio` works under WASI. Other system calls may fail, so keep WASI programs to standard I/O, or put file and network access behind [services](effects) the host provides.

## Calling JavaScript from Blood

Imports work like [calling C](ffi): declare them in an `extern service` and list the symbols in `ffi.symbols`. A WebAssembly package that imports from the host needs `ld_flags: ["--allow-undefined"]` in its `Link`, so give those imports their own small package.

Blood's `ui` library uses this to run whole apps in the browser through `ui.web`.

## SIMD is on

WebAssembly builds turn on 128-bit SIMD, bulk memory and sign extension. Blood's SIMD code in `std` (UTF-8 checks, JSON scanning, hashing) uses it. Set `BLOOD_CPU=generic` for engines without SIMD.

## Smaller than Rust

Blood's WebAssembly benchmark runs six real workloads (CSV, regex, NDJSON, BLAKE3, SHA-256) in one module, with the same work compiled from Rust's best crates. Both return identical checksums before anything is measured.

| Build | Blood gzip | Rust gzip |
|---|---:|---:|
| For speed | **70,195 B** | 95,585 B |
| For size | **56,040 B** | 74,777 B |
| For size, then `wasm-opt -Oz` | **52,093 B** | 71,464 B |

That's 25% to 27% smaller after compression. The Blood half uses no `unsafe` code and keeps overflow checks on. See the [benchmarks](benchmarks#size) for the full table.

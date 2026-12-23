---
title: Calling C
description: Call C libraries through an extern service, export Blood functions to C, and generate C headers from Blood types.
---

## A C library is a service

You declare C functions in an `extern service`. Each operation names the C symbol it calls. From there it behaves like any other [service](effects): code that calls it lists it in `needs`, and something has to `provide` it.

```blood show title="main.blood"
extern service Stats {
    fn mean(xs: [f64]) -> f64 = "stats_mean"
    fn each(xs: [f64], visit: fn(f64, mut Above), mut ctx: Above) = "stats_each"
}

@repr(C) @derive(Copy)
struct Above { limit: f64, count: u64 }

fn count_above(x: f64, mut a: Above) {
    if x > a.limit { a.count += 1 }
}

fn above_mean(xs: [f64]) -> u64 needs { Stats } {
    let a = Above { limit: Stats.mean(xs), count: 0 }
    Stats.each(xs, count_above, mut a)
    a.count
}

test "C reads the slice and calls back for each number" {
    provide { Stats } {
        assert Stats.mean([1.0, 3.0]) == 2.0
        assert above_mean([8.0, 7.0, 0.0]) == 2
    }
}
```

```c title="stats.c"
double stats_mean(const double *xs, size_t n) {
    double total = 0;
    for (size_t i = 0; i < n; i++) total += xs[i];
    return n > 0 ? total / (double)n : 0;
}

void stats_each(const double *xs, size_t n, void (*visit)(double, void *), void *ctx) {
    for (size_t i = 0; i < n; i++) visit(xs[i], ctx);
}
```

This is `examples/c-library` from the Blood repository. Its test passes with `blood test`.

Because the C library is a service, `above_mean` says in its signature that it reaches into C. A test can also provide a Blood layer in its place, and never touch C.

## The manifest lists every symbol

A package may only call C functions its manifest names:

```blood show title="package.blood"
Package {
    name: "stats"
    ffi: Ffi {
        symbols: ["stats_*"]
        common: Link { c_sources: ["stats.c"] }
    }
}
```

`symbols` takes exact names or a trailing `*`. `Link` compiles C sources into your program (`c_sources`, `include_dirs`, `c_flags`) or links installed libraries (`libs: ["z"]`, `lib_dirs`, `frameworks`). Put platform-specific settings under `macos`, `linux` or `windows` instead of `common`.

A package you fetch can't call C at all unless you set `allow_ffi: true` on its `Dep`. That runs native code with all of your program's rights, so read its `ffi.symbols` first. See [Capabilities](capabilities).

## How Blood types cross

| Blood | C |
|---|---|
| `xs: [T]`, `mut xs: [T]` | Two arguments: a pointer and a `size_t` length |
| `@repr(C)` struct, read parameter | `const S *` |
| `mut s: S` | `S *` |
| `move s: S` | `S` by value |
| `std.ffi.CStr` | NUL-terminated `const char *`; `c"..."` is a static one |
| `fn(A, mut Ctx)` with a `mut ctx` argument | A function pointer and a `void *` context |
| `fails { std.os.Errno }` | A negative result becomes a failure carrying `errno` |

Raw pointers (`std.ffi.Ptr`, `MutPtr`) exist, but reading or writing through them needs the `std.Unsafe` service, so unsafe code shows up in signatures too.

## Exporting Blood to C

`@export` gives a Blood function a C name:

```blood show
@export("count_spaces")
pub fn count_spaces(s: [u8]) -> u64 {
    let n: u64 = 0
    for b in s { if b == 32 { n += 1 } }
    n
}
```

Exported functions can't be generic or declare `fails`. A trap inside one returns zero to C; C then calls `blood_last_trap_code()` on the same thread to see what happened (0 means it succeeded). Build a library with a header:

```sh
blood build mylib --emit cdylib --emit-header mylib.h -o libmylib.so
blood build mylib --emit staticlib --target ios-arm64 -o libmylib.a
```

## C declarations from Blood types

`@derive(abi.C)` writes the C declaration of a `@repr(C)` type, so the header can't drift from the Blood definition:

```blood
@repr(C) @derive(abi.C, Copy)
pub struct Vertex {
    x: f32
    y: f32
    color: u32
}

test "the C declaration names every field" {
    let decl = abi.C.c_decl(Option<Vertex>.None)
    assert decl.contains("float x;")
    assert decl.contains("uint32_t color;")
}
```

`abi.c_header("TYPES_H", [d1, d2])` joins several into one header. The same package derives Metal, WGSL and HLSL declarations for GPU code.

## Objective-C and Apple frameworks

`@objc`, `@objc_class` and `@objc_block` call Objective-C methods and pass Blood closures as blocks. The `objc` package wraps the runtime; Blood's own `ui` package uses it for its macOS and iOS windows.

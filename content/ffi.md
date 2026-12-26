---
title: C, Objective-C and Java
description: Declare a C function once, and Blood code calls it like any other service.
---

## Declaring C functions

Each C function you want to call becomes an operation in an `extern service`, with the C symbol after the `=`. Blood code that calls one lists the service in `needs`, and some caller has to `provide` it, as with any other [service](effects).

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

This is [`examples/c-library`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/examples/c-library) from the Blood repository. Its test passes with blood 0.0.21, and `blood run` prints `mean 5.0, with 1 of 3 above it`.

Because the C library is a service, `above_mean` says in its signature that it reaches into C, and a test can provide a Blood layer in its place and skip C.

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

`symbols` takes exact names or a trailing `*`. It also lists the Objective-C selectors and classes you call (`"count"`, `"NSString"`), `"_Block_copy"` if you use `@objc_block`, and `"@indirect"` for calls through a function pointer, which no `*` covers. A package that only uses `std.os.Libc` writes `ffi: Ffi {}`.

`Link` compiles C sources into your program (`c_sources`, `include_dirs`, `c_flags`) or links installed libraries (`libs: ["z"]`, `lib_dirs`, `frameworks`, `ld_flags`). Put platform-specific settings under `macos`, `linux` or `windows` instead of `common`. If the linker can't find an installed library on macOS or Linux, set `LIBRARY_PATH` to its folder when you build. A shared library also has to be found when the program runs, for example through `LD_LIBRARY_PATH` (`DYLD_LIBRARY_PATH` on macOS).

A package you fetch can't call C at all unless you set `allow_ffi: true` on its `Dep` or, for a package deeper in the tree, on a [`Grant`](capabilities) in the root manifest. That includes packages that only wrap one that calls C, such as `ui.app`. The flag runs native code with all of your program's rights, so read the package's `ffi.symbols` first, and list the callbacks it registers in `allow_callbacks`. With `allow_ffi` on a direct dependency, your `main` or a test can `provide` its service without an `ffi` field of its own.

## How Blood types cross

| Blood | C |
|---|---|
| `xs: [T]`, `mut xs: [T]` | Two arguments: a pointer and a `size_t` length |
| `@ptr xs: [T]`, `@ptr xs: Option<[T]>` | One `T *`. `None` passes `NULL` |
| `@repr(C)` struct, read parameter | `const S *` |
| `mut s: S` | `S *` |
| `move s: S` | `S` by value |
| `@repr(C)` struct as a return type | `S` by value |
| `@repr(transparent)` struct | Its one field by value, unless `mut` |
| `std.ffi.CStr` | NUL-terminated `const char *`; `c"..."` is a static one |
| `Option<std.ffi.CStr>` | A `const char *` that may be `NULL` |
| `fn(A, mut Ctx)` with a `mut ctx` argument | A function pointer and a `void *` context |
| `fails { std.os.Errno }` | A negative result becomes a failure carrying `errno` |

Structs and tagged enums cross only when they're flat and marked `@repr(C)`. `CStr.from_str` and `CStr.from_bytes` copy a Blood string into a `std.mem.Arena` and fail with `std.Malformed` if it holds a NUL byte.

Raw pointers (`std.ffi.Ptr`, `MutPtr`) exist, but reading or writing through them, stepping them, and making one from an address need the `std.Unsafe` service, which only a local package that declares `ffi` can provide (`raw`, `null` and `is_null` don't need it). `std.ffi.CSize` converts with `from_u64` and `to_u64`. A C function pointer is `std.ffi.CFn<F>`, and `CFn.null()` fills an empty slot in a `@repr(C)` table.

### Structs by value

Graphics and geometry libraries often take or return small structs by value. For those, mark the parameter `move` and give the struct `@repr(C)`:

```blood show title="main.blood"
@repr(C) @derive(Copy)
pub struct Vec2 { x: f64, y: f64 }

extern service Geo {
    fn add(move a: Vec2, move b: Vec2) -> Vec2 = "geo_add"   // Vec2 geo_add(Vec2, Vec2)
    fn len2(v: Vec2) -> f64 = "geo_len2"                     // double geo_len2(const Vec2 *)
    fn scale(mut v: Vec2, k: f64) = "geo_scale"              // void geo_scale(Vec2 *, double)
}
```

Without `move`, a struct parameter passes a pointer, so a C function that expects the struct itself gets the wrong argument, and Blood can't see the C prototype to catch the mistake. All three calls were checked with blood 0.0.21 against a C file with those signatures.

### NULL

Blood has no null value, so a C pointer that may be `NULL` is an `Option`, and in an `extern service`, `.None` passes `NULL`:

```blood show
extern service Geo {
    fn strlen(s: Option<std.ffi.CStr>) -> u64 = "geo_strlen"   // size_t geo_strlen(const char *)
    fn sum(@ptr xs: Option<[i32]>) -> i64 = "geo_sum"          // long geo_sum(const int *)
}
```

A slice without `@ptr` passes a pointer and a length, and `Option<[T]>` without `@ptr` is refused. Handles (`Ptr<T>`, `MutPtr<T>`, `CFn<F>`) use `Option` the same way, except inside a `@repr(C)` struct, where a tagged `Option` can't cross, so use the null handle there. When C passes `NULL` as an argument to an [`@export` function](#exporting-blood-to-c), the parameter's type decides what happens.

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

Exported functions can't be generic or declare `fails`, and they may `need` only `extern service`s, not ones marked `@indirect`. To use other services, `provide` them inside the function.

A `[T]` parameter takes a pointer and a length from C. `(NULL, 0)` is an empty slice and `(NULL, n)` with `n > 0` traps. The memory behind a `mut` slice must not overlap any other parameter. An export can't return a slice, so return a `std.ffi.Ptr<u8>` with the length in a `mut u32`, or pack both into a `u64`.

A `std.ffi.CStr` parameter can't be `NULL`, and if C passes one, the call traps on entry, on every target including WebAssembly. When C may pass `NULL`, take `Option<std.ffi.CStr>` and it arrives as `.None`.

`@c_fn` marks a function C calls back through a pointer. Only a `@c_fn` marked `signal_safe: true` may be installed as a signal handler, never a plain `@export` or `@c_fn`.

Build a library with a header:

```sh
blood build mylib --emit cdylib --emit-header mylib.h -o libmylib.so
blood build mylib --emit staticlib --target ios-arm64 -o libmylib.a
```

The header declares every `@export`, the `@repr(C)` types they use, and five runtime functions a C program may call: `blood_thread_enter`, `blood_thread_leave`, `blood_last_trap_code`, `blood_last_trap_msg` and `blood_cdylib_last_trap`. A thread that C created and that calls into Blood registers with `blood_thread_enter()`, which returns 0 on success, and leaves with `blood_thread_leave()`. `--rt-prefix NAME` renames the five to `NAME_thread_enter` and so on, so two Blood libraries can share one process.

### When an export traps

A trap inside an export doesn't crash the C program. In a native `cdylib` or `staticlib`, the export returns zero and records the trap for the calling thread, so check `blood_last_trap_code()` right after the call, on the same thread. It returns 0 if the call succeeded, and `blood_last_trap_msg()` describes the trap. A WebAssembly module traps with `unreachable` instead, which JavaScript sees as an exception.

This library builds with blood 0.0.21 from a package that has `symbols: ["ml_*"]`:

```blood show title="main.blood"
namespace mylib

@repr(C) @derive(Copy)
pub struct Vec2 { x: f64, y: f64 }

@export("ml_mid")
pub fn mid(move a: Vec2, move b: Vec2) -> Vec2 {
    Vec2 { x: (a.x + b.x) / 2.0, y: (a.y + b.y) / 2.0 }
}

@export("ml_div")
pub fn div(a: u64, b: u64) -> u64 { a / b }

@export("ml_name_len")
pub fn name_len(s: std.ffi.CStr) -> u64 { s.len() }
```

In the generated header, `ml_mid` comes out as `mylib_Vec2 ml_mid(mylib_Vec2 a, mylib_Vec2 b)`, so C passes and gets back the struct by value. `use.c` calls all three exports, and two of its calls trap:

```c title="use.c"
#include <stdio.h>
#include "mylib.h"

int main(void) {
    mylib_Vec2 m = ml_mid((mylib_Vec2){0, 0}, (mylib_Vec2){2, 4});
    printf("mid %.1f %.1f\n", m.x, m.y);

    uint64_t q = ml_div(1, 0);
    printf("%llu, code %d: %s\n", (unsigned long long)q, blood_last_trap_code(), blood_last_trap_msg());

    q = ml_div(9, 3);
    printf("%llu, code %d\n", (unsigned long long)q, blood_last_trap_code());

    uint64_t n = ml_name_len(NULL);
    printf("%llu, code %d: %s\n", (unsigned long long)n, blood_last_trap_code(), blood_last_trap_msg());
}
```

```text
$ blood build mylib --emit cdylib --emit-header mylib.h -o libmylib.so
$ clang use.c -L. -lmylib -Wl,-rpath,. -o use && ./use
mid 1.0 2.0
0, code 2: trap: division_by_zero in mylib:mylib.div at main.blood:12
3, code 0
0, code 9: trap: assertion_failed in mylib:mylib.name_len (expr -1)
```

The codes are the trap kinds in `std.test.TrapKind`, numbered from 1:

```blood
test "trap codes C sees" {
    assert std.test.TrapKind.DivisionByZero.code() == 2
    assert std.test.TrapKind.BoundsCheck.code() == 4
    assert std.test.TrapKind.AssertionFailed.code() == 9
}
```

### Keeping Blood state in C

C libraries often hold a `void *` or an integer handle for the caller between calls, and `std.hot` gives you such a handle for Blood data. `box_new` moves a value into a slot and returns a `u64` you can hand to C. The `try_` functions check the handle and answer `.None` or `false` for a stale, freed or mistyped one instead of trapping:

```blood
struct Counter { hits: u64 }

test "a handle C can hold" {
    let h = std.hot.box_new(Counter { hits: 0 })
    let after = std.hot.try_with_box_mut(h, |mut c: Counter| -> u64 { c.hits += 1; c.hits })
    assert after == .Some(1)
    assert std.hot.try_box_drop<Counter>(h)
    assert std.hot.try_with_box(h, |c: Counter| -> u64 { c.hits }) == .None
}
```

A handle from `box_new` belongs to the thread that made it, while `box_new_shared` makes one any thread may claim, one at a time. A handle from one Blood library never works in another. The handle table is also built to keep state alive across hot reloads, which [aren't usable yet](targets#pick-a-target).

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

`abi.c_header("TYPES_H", [d1, d2])` joins several into one header. On a non-generic `fn` or `extern service`, `@derive(abi.C)` generates `C_for_<name>() -> str` with the prototype, using the `@export` name. The same package derives Metal, WGSL and HLSL declarations for GPU code.

## Objective-C and Apple frameworks

`@objc` calls an Objective-C method, `@objc_class` gets a class, and `@objc_super` calls the superclass's method. The `objc` package wraps the runtime with handle types such as `objc.Id`, `objc.Retained` and `objc.ObjcClass`. A handle type of your own is a `@repr(transparent) struct Obj { priv raw: u64 }`, with the field `priv`, or a `u64` enum with one `priv` variant. Blood's own `ui` package uses `objc` for its macOS and iOS windows.

`@objc_block` turns a Blood closure into an Objective-C block. This example from the `objc` package's README runs a closure on an `NSOperationQueue` worker thread:

```blood show title="main.blood"
namespace demo

priv extern service Queue {
    @objc_class("NSOperationQueue") fn cls() -> objc.ObjcClass
    @objc("new") fn new(cls: objc.ObjcClass) -> objc.Retained<objc.AnyObj>
    @objc("addOperationWithBlock:") fn add(q: objc.Id<objc.AnyObj>, b: objc.ObjcBlock<fn() -> ()>)
    @objc("waitUntilAllOperationsAreFinished") fn wait(q: objc.Id<objc.AnyObj>)
    @objc_block("repeatable") fn block(f: () -> ()) -> objc.ObjcBlock<fn() -> ()>
    fn on_main() -> i32 = "pthread_main_np"
}

pub fn main() needs { std.sys.Stdio } {
    provide {
        Queue,
        objc.BlockSys,
        objc.DarwinBlockRuntime,
        objc.Runtime,
        objc.TryRuntime,
        objc.ArcRuntime,
        objc.DarwinArc,
    } {
        let base: u64 = 41
        let b = Queue.block() {
            std.sys.Stdio.eprintln("block: ${base + 1}, main: ${Queue.on_main()}")
        }
        defer objc.block_release(move b)

        let q = Queue.new(Queue.cls())
        defer objc.release(move q)

        objc.with_id(q) { id =>
            Queue.add(id, b)
            Queue.wait(id)
        }
    }
}
```

```blood show title="package.blood"
Package {
    name: "demo"
    entry: "demo.main"
    deps: [Dep { name: "objc", source: .Blood, allow_ffi: true }]
    ffi: Ffi {
        symbols: [
            "NSOperationQueue",
            "new",
            "addOperationWithBlock:",
            "waitUntilAllOperationsAreFinished",
            "_Block_copy",
            "pthread_main_np",
        ]
    }
}
```

The README says it prints `block: 42, main: 0` on macOS. It passes `blood check` on Linux too, but runs only on Apple platforms. The rules for `@objc_block`:

- The parameter is a closure type, `() -> ()`, and the block type's argument is a function type, `fn() -> ()`, because closures can't be stored as values.
- `"repeatable"` makes an `objc.ObjcBlock` that may be called many times. `"once"` makes an `objc.OnceBlock`, which traps on a second call but may move owned values in.
- The `@objc_block` declaration can't have `fails`.
- A block captures copyable values only (`"once"` also takes owned ones). It can't capture borrows, `mut` values, `linear` or pinned values, atomics, or anything aligned to more than 16 bytes. Objective-C may run it on another thread.
- Blocks are `linear`, so you must release each one, with `objc.block_release` or `objc.once_block_release`.
- The manifest lists `"_Block_copy"` in `symbols`.

They are 64-bit Darwin heap blocks, so `@objc_block` works on macOS and the Apple app targets.

## Java (JNI)

For Blood code that Android or a JVM calls, the `jni` package binds the JNI 1.6 `JNIEnv*` function table in Blood, with no C sources, and every wrapper checks for null references before it reads the table. It needs `std.Unsafe`, so only your own package that declares `ffi` can provide it. Depend on it with `Dep { name: "jni", allow_ffi: true }`. Since 0.0.21 it also reads and writes object fields (`get_int_field`, `set_int_field`, `set_boolean_field`, `get_object_field`), reads static int fields, and creates object arrays.

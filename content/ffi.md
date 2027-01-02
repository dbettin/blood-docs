---
title: C, Objective-C and Java
description: Once you declare a C function, Blood code calls it like any other service.
---

## Declaring C functions

To call a C function, declare it as an operation in an `extern service` and put the C symbol after the `=`. Blood code that calls it lists the service in `needs`. Some caller further up has to `provide` it, as with any other [service](effects).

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

This is [`examples/c-library`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/examples/c-library) from the Blood repository. Its test passes with blood 0.0.21. `blood run` prints `mean 5.0, with 1 of 3 above it`.

You can tell from the `needs { Stats }` on `above_mean` that it calls C. A Blood layer can't stand in for an `extern service`, so a test that shouldn't run the C code needs the C calls behind a service of your own. [Tests without the C library](ffi-overview#tests-without-the-c-library) shows how.

### Calling C from worker threads

Code in `par_map`, `fork` or `all` runs on [worker threads](parallelism#what-workers-can-reach), and a worker can reach only `shareable` services. To call C from a worker, write `shareable extern service`:

```blood show title="main.blood"
shareable extern service CMath {
    fn labs(x: i64) -> i64 = "labs"     // long labs(long) from libc, thread-safe
}

pub fn magnitudes(xs: [i64]) -> Vec<i64> needs { std.tasks.Tasks, CMath } {
    std.tasks.par_map(xs) { x => CMath.labs(x) }
}

test "workers call C" {
    provide { std.tasks.PoolTasks, CMath } {
        let xs: Vec<i64> = [-1, 2, -3, -4, 5, -6, 7, -8]
        assert magnitudes(xs)[7] == 8
    }
}
```

The test passes with blood 0.0.26 in a package whose manifest has `ffi: Ffi { symbols: ["labs"] }`.

Blood can't see whether C code is thread-safe, so it takes your word for it. Mark a service `shareable` only when every function in it may run on several threads at once, such as a function that keeps no global state. Blood's own `std.os.Libc` and `std.sys.SleepSys` are declared this way.

Without `shareable`, a worker that calls the service is refused. In `fork` or `all` the error is `worker_violation`:

```blood refused=worker_violation
extern service CMath {
    fn labs(x: i64) -> i64 = "labs"
}

pub fn sum_of_magnitudes(a: i64, b: i64) -> i64 needs { std.tasks.Tasks, CMath } {
    let (x, y) = all { CMath.labs(a), CMath.labs(b) }
    x + y
}
```

In a `par_map` or `par_for` closure, the same mistake is refused with `service_wiring`. Either way, the fix is to call the C function before the parallel part and pass the results in, or to mark the service `shareable` if its functions really are thread-safe.

## The manifest lists every symbol

A package may only call C functions its manifest names:

```blood show title="package.blood"
Package {
    name: "stats"
    ffi: Ffi {
        symbols: ["stats_*"]
        links: [Link { c_sources: ["stats.c"] }]
    }
}
```

`symbols` takes exact names or names ending in `*`. The Objective-C selectors and classes you call go in the same list (`"count"`, `"NSString"`).

Add `"_Block_copy"` if you use `@objc_block`. Add `"@indirect"` if you call through a function pointer, because no `*` pattern covers that one. A package that only uses `std.os.Libc` writes `ffi: Ffi {}`.

`Link` does two jobs:

- It compiles C sources into your program, with `c_sources`, `include_dirs` and `c_flags`.
- It links installed libraries, with `libs: ["z"]`, `lib_dirs`, `frameworks` and `ld_flags`.

For settings that only apply on some systems, add another `Link` with a `target`, such as `Link { target: "macos", frameworks: ["Metal"] }`. [Ffi and Link](package-format#ffi-and-link) lists what `target` takes. Before 0.0.29 these went in `common`, `macos`, `linux` and `windows` sections, which still work.

If the linker can't find an installed library on macOS or Linux, set `LIBRARY_PATH` to its folder when you build. A shared library also has to be found when the program runs. `LD_LIBRARY_PATH` is one way to do that, or `DYLD_LIBRARY_PATH` on macOS.

A package you fetch can't call C at all unless you set `allow_ffi: true`. Set it on the package's `Dep`.

For a package deeper in the tree, set it on a [`Grant`](capabilities) in the root manifest. That includes packages that only wrap one that calls C, such as `ui.app`.

> [!WARNING]
> `allow_ffi` lets native code run with all of your program's rights. Read the package's `ffi.symbols` before you set it, and list the callbacks it registers in `allow_callbacks`.

With `allow_ffi` on a direct dependency, your `main` or a test can `provide` its service without an `ffi` field of its own.

## How Blood types map to C

| Blood | C |
|---|---|
| `xs: [T]`, `mut xs: [T]` | Two arguments: a pointer and a `size_t` length |
| `@ptr xs: [T]`, `@ptr xs: Option<[T]>` | One `T *`. `None` passes `NULL` |
| `mut n: T`, where `T` is a number, `bool` or plain enum | A `T *` that's never `NULL`. C writes the result through it |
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

Blood has raw pointers too (`std.ffi.Ptr`, `MutPtr`). Reading or writing through one, stepping it, or making one from an address needs the `std.Unsafe` service.

Only a local package that declares `ffi` can provide that. `raw`, `null` and `is_null` work without it.

- `std.ffi.CSize` converts with `from_u64` and `to_u64`.
- A C function pointer is `std.ffi.CFn<F>`. `CFn.null()` fills an empty slot in a `@repr(C)` table.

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

Without `move`, a struct parameter passes a pointer. A C function that expects the struct itself then gets the wrong argument, and Blood can't catch the mistake because it never sees the C prototype. All three calls were checked with blood 0.0.21 against a C file with those signatures.

### NULL

Blood has no null value. A C pointer that may be `NULL` is an `Option` instead, and passing `.None` to an `extern service` operation passes `NULL`:

```blood show
extern service Geo {
    fn strlen(s: Option<std.ffi.CStr>) -> u64 = "geo_strlen"   // size_t geo_strlen(const char *)
    fn sum(@ptr xs: Option<[i32]>) -> i64 = "geo_sum"          // long geo_sum(const int *)
}
```

Without `@ptr`, a slice passes a pointer and a length, and `Option<[T]>` is refused.

Handles (`Ptr<T>`, `MutPtr<T>`, `CFn<F>`) use `Option` the same way. The exception is a field of a `@repr(C)` struct. A tagged `Option` can't cross into C there, so use the null handle.

When C passes `NULL` as an argument to an [`@export` function](#exporting-blood-to-c), the parameter's type decides what happens.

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

An exported function can't be generic or declare `fails`. The only services it may `need` are `extern service`s, and not ones marked `@indirect`. To use other services, `provide` them inside the function.

A `[T]` parameter takes a pointer and a length from C. `(NULL, 0)` is an empty slice and `(NULL, n)` with `n > 0` traps.

The memory behind a `mut` slice must not overlap any other parameter. An export can't return a slice. Return a `std.ffi.Ptr<u8>` with the length in a `mut u32`, or pack both into a `u64`.

A `std.ffi.CStr` parameter can't be `NULL`. If C passes `NULL` anyway, the call traps on entry, on every target including WebAssembly. When C may pass `NULL`, take `Option<std.ffi.CStr>` instead; `NULL` then arrives as `.None`.

An export also checks the values inside a struct, array or slice that C hands it.

- A `bool` field must hold 0 or 1.
- An enum field must hold one of the enum's tags.

Anything else traps on entry. The check runs for `mut s: S` and `mut xs: [S]` too, even when the function only writes them. So C should zero such a buffer before the call, or the export can return `S` by value instead.

Padding bytes aren't checked. A lone `mut b: bool` isn't strict: any nonzero byte arrives as `true`.

`@c_fn` marks a function C calls back through a pointer. To install one as a signal handler, mark it `signal_safe: true`. A plain `@export` or `@c_fn` can't be a signal handler.

Build a library with a header:

```sh
blood build mylib --emit cdylib --emit-header mylib.h -o libmylib.so
blood build mylib --emit staticlib --target ios-arm64 -o libmylib.a
```

The header declares every `@export` and the `@repr(C)` types they use. Since 0.0.29 it writes a field with extra alignment as `BLOOD_ALIGNAS(N)` instead of C11's `_Alignas(N)`. The header defines that macro, so older C compilers read it too.

Don't name your own macro or `@export` constant `BLOOD_ALIGNAS`. The header also declares the runtime functions a C program may call:

- `blood_thread_enter`
- `blood_thread_leave`
- `blood_last_trap_code`
- `blood_last_trap_msg`
- `blood_cdylib_last_trap`

`--rt-prefix NAME` renames these to `NAME_thread_enter` and so on. That lets two Blood libraries share one process.

Any thread can call an export, several at once, without registering first. Blood keeps some memory for each calling thread and frees it when the thread ends. To free it earlier, call `blood_thread_leave()` between two calls, never in a callback.

For a complete C program, see [`examples/c-host`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/examples/c-host). It links a Blood static library and calls it from four threads. It also shows:

- Blood filling a buffer that C owns
- a callback with a context pointer
- a trap check after each call

Its README lists the rules for the C side, such as the linker flags and how to put two Blood libraries in one program.

### When an export traps

A trap is what Blood calls a bug that stops the program, such as dividing by zero. A trap inside an export doesn't crash the C program.

In a native `cdylib` or `staticlib`, the export returns zero and records the trap for the calling thread.

Call `blood_last_trap_code()` right after the call, on the same thread. It returns 0 if the call succeeded. `blood_last_trap_msg()` describes the trap.

A WebAssembly module traps with `unreachable` instead, which JavaScript sees as an exception.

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

C libraries often keep a `void *` or an integer handle for the caller between calls. `std.hot` gives you that kind of handle for Blood data.

`box_new` moves a value into a slot and returns a `u64` you can hand to C. The `try_` functions check the handle and return `.None` or `false` for a stale, freed or mistyped one instead of trapping:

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

A handle from `box_new` belongs to the thread that made it. Any thread may claim a handle from `box_new_shared`, but only one at a time. A handle from one Blood library never works in another.

The handle table is also built to keep state alive across hot reloads, which work [since 0.0.26](targets#hot-reload).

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

These attributes call into Objective-C:

| Attribute | What it does |
|---|---|
| `@objc` | Calls a method. |
| `@objc_super` | Calls the superclass's method. |
| `@objc_class` | Gets a class. |

The `objc` package wraps the runtime with handle types such as `objc.Id` and `objc.Retained`. Blood's own `ui` package uses `objc` for its macOS and iOS windows.

To define a handle type of your own, write a `@repr(transparent) struct Obj { priv raw: u64 }` (the field is `priv`). A `u64` enum with one `priv` variant works too.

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

The README says it prints `block: 42, main: 0` on macOS. It passes `blood check` on Linux too, but runs only on Apple platforms. `@objc_block` has these rules:

- The parameter is a closure type, `() -> ()`. The block type's argument is a function type, `fn() -> ()`, because closures can't be stored as values.
- `"repeatable"` makes an `objc.ObjcBlock` that may be called many times. `"once"` makes an `objc.OnceBlock`, which traps on a second call but may move owned values in.
- The `@objc_block` declaration can't have `fails`.
- A block captures copyable values only (`"once"` also takes owned ones). It can't capture borrows, `mut` values, `linear` or pinned values, atomics, or anything aligned to more than 16 bytes. Objective-C may run it on another thread.
- Blocks are `linear`: you must release each one exactly once, with `objc.block_release` or `objc.once_block_release`.
- The manifest lists `"_Block_copy"` in `symbols`.

They are 64-bit Darwin heap blocks, so `@objc_block` works on macOS and the Apple app targets.

## Java (JNI)

If Android or a JVM calls your Blood code, use the `jni` package. It binds the JNI 1.6 `JNIEnv*` function table in Blood itself, with no C sources. Every wrapper checks for null references before it reads the table.

The package needs `std.Unsafe`, so only your own package that declares `ffi` can provide it. Depend on it with `Dep { name: "jni", allow_ffi: true }`.

Since 0.0.21 it can also work with fields and arrays:

- read and write object fields (`get_int_field`, `set_int_field`, `set_boolean_field`, `get_object_field`)
- read static int fields
- create object arrays

---
title: FFI overview
description: Blood calls C through a service you declare, so every function that reaches C says so in its signature.
---

FFI, the foreign function interface, is how code in one language calls code in another. In Blood you write each C function you need as an operation of an `extern service`.

A service is a set of operations, and a function that uses one lists it in `needs`. The compiler checks those lists all the way down, so a call into C can't hide three calls deep.

<figure class="ov ov-sig" aria-label="A C function declared in an extern service, with its three parts labelled">
<code><b>fn</b> close(fd: i32) <span class="p1">-&gt; i32</span> <span class="p2">fails { std.os.Errno }</span> <span class="p3">= "close"</span></code>
<ul><li class="p1"><b>Returns</b> C's <code>int</code> as an <code>i32</code></li><li class="p2"><b>Fails</b> when C returns a negative number, with <code>errno</code> in the failure</li><li class="p3"><b>Calls</b> the C symbol <code>close</code>, which the manifest has to list</li></ul>
</figure>

## Calling C

These two functions come from the C library every program links, so there's nothing to compile:

```blood
extern service CLib {
    fn strlen(s: std.ffi.CStr) -> u64 = "strlen"
    fn close(fd: i32) -> i32 fails { std.os.Errno } = "close"
}

pub fn name_len() -> u64 needs { CLib } { CLib.strlen(c"blood") }

test "C measures the string" {
    provide { CLib } { assert name_len() == 5 }
}

test "a negative result from C is a failure" {
    provide { CLib } {
        let code = try { CLib.close(-1)?; 0 } catch {
            std.os.Errno { code } => code
        }
        assert code == 9   // EBADF on Linux and macOS
    }
}
```

`c"blood"` is a C string: the bytes with a NUL at the end. A Blood `str` can't be passed to C directly. `std.ffi.CStr.from_str` makes a C string from one.

For your own C code or an installed library, a `Link` in the manifest's `ffi` field lists the `.c` files to compile or the libraries to link. [Declaring C functions](ffi#declaring-c-functions) shows a package with its own C file.

## The manifest lists every C symbol

A package can call only the C symbols its `package.blood` names:

```blood show title="package.blood"
Package {
    name: "app"
    ffi: Ffi { symbols: ["strlen", "close"] }
}
```

Without that line, `provide { CLib }` is refused with `service_wiring`.

Packages you fetch get no C at all until you set `allow_ffi: true` on their `Dep`. The flag reaches further than any [capability](capabilities), the permission a manifest gives a package to use files or the network.

> [!WARNING]
> Blood doesn't check C code, so a package with `allow_ffi` can do anything your program can. Read the package's `ffi.symbols` before you set it.

## Tests without the C library

You can't write a Blood layer for an `extern service`. A layer is the code that implements a service, and the C library is the only implementation an `extern service` can have:

```blood refused=layer_service_mismatch
extern service CText {
    fn strlen(s: std.ffi.CStr) -> u64 = "strlen"
}

layer Fake: CText {
    fn strlen(s: std.ffi.CStr) -> u64 { 0 }
}
```

Put the C calls behind a service of your own instead. One layer calls C and another does the work in Blood, and each test picks one:

```blood
extern service CText {
    fn strlen(s: std.ffi.CStr) -> u64 = "strlen"
}

service Measure {
    fn len(s: std.ffi.CStr) -> u64
}

layer FromC: Measure needs { CText } {
    fn len(s: std.ffi.CStr) -> u64 { CText.strlen(s) }
}

layer InBlood: Measure {
    fn len(s: std.ffi.CStr) -> u64 { s.len() }
}

pub fn fits(s: std.ffi.CStr, width: u64) -> bool needs { Measure } {
    Measure.len(s) <= width
}

test "with the C library" {
    provide { CText, FromC } { assert fits(c"blood", 5) }
}

test "without it" {
    provide { InBlood } { assert !fits(c"hemoglobin", 5) }
}
```

`fits` and everything that calls it list `Measure`, not `CText`. A test that provides `InBlood` never calls C.

## Memory and safety

Blood checks your side of the call and trusts the C side. A borrowed `[u8]` reaches C as a pointer and a length, and C may read it only until the call returns. Mark it `mut` and C may write to it too.

> [!WARNING]
> Blood frees the buffer after its last use in Blood, even if C kept the pointer. If C needs the memory longer, keep the value alive in Blood, for example with a `defer` that uses it at the end of the block.

| You write | C gets |
|---|---|
| `xs: [T]` or `mut xs: [T]` | A pointer and a `size_t` length |
| `mut n: i32` | An `int *` that's never `NULL` |
| `move s: S`, where `S` is `@repr(C)` | The struct by value |
| `Option<std.ffi.CStr>` | A `const char *` that may be `NULL` |
| `fn(f64, mut Ctx)` with a `mut ctx` argument | A function pointer and a `void *` |

Blood has no null value, so a pointer that may be `NULL` is an `Option`.

Raw pointers exist as `std.ffi.Ptr` and `MutPtr`. Reading through one needs the `std.Unsafe` service, and only a package of your own that declares `ffi` can provide it.

If C writes past the end of a buffer, Blood doesn't notice. You get no [trap](errors), which is what Blood calls a bug it catches and reports with the file and line.

Code on worker threads can call C only through a `shareable extern service`. Mark one that way only when every function in it is safe to call from several threads at once.

## Calling Blood from C

`@export("name")` gives a Blood function a C name. `blood build --emit cdylib --emit-header lib.h` makes a shared library and its header, and `--emit staticlib` makes a static one, for iOS too.

When an exported function traps, it returns 0 instead of crashing the C program. C then reads `blood_last_trap_code()`:

```text
$ blood build mylib --emit cdylib --emit-header mylib.h -o libmylib.so
$ clang use.c -L. -lmylib -Wl,-rpath,. -o use && ./use
0, code 2: trap: division_by_zero in mylib:mylib.div at main.blood:4
3, code 0
```

## What it can't do yet

- Read a C header. You write each declaration by hand. `@derive(abi.C)` goes the other way and writes C declarations from Blood types.
- Call C++ directly. Write C wrapper functions with `extern "C"` and call those.
- Pass a closure. C gets a plain function pointer and a context pointer. Objective-C blocks are the exception.
- Pass any struct. It has to be flat and marked `@repr(C)`.
- Export a generic function, one with `fails`, or one that returns a slice.

Variadic C functions work when you give the extra argument a type, as in `fn open(path: std.ffi.CStr, flags: i32, ...mode: u32)`.

## When to use it

Reach for FFI when:

- a C library does the job and nothing in Blood does, such as a vendor SDK or a codec
- you want to put Blood inside a C, Swift or Android app

Look first in the [Standard library](std), the [First-party packages](batteries) and Community packages. `sql.sqlite` reads and writes SQLite files in Blood alone. `ui` already wraps the native windowing code on macOS, Linux and Windows.

## Pages in this section

<div class="ov-cards">

| Page | Read it to |
|---|---|
| [Calling C](ffi#declaring-c-functions) | Declare C functions, link C files and pass callbacks |
| [Types across the boundary](ffi#how-blood-types-map-to-c) | Look up what C gets for each Blood type |
| [Exporting Blood to C](ffi#exporting-blood-to-c) | Build a library C, Swift or Android can call |
| [Objective-C and Java](ffi#objective-c-and-apple-frameworks) | Call Apple frameworks, or be called from a JVM |

</div>

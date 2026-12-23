---
title: Compile-time code
description: Constants computed by running Blood while compiling, budgets that bound the work and attributes that steer code generation.
---

## Constants run real code

A `const` can call ordinary Blood functions. The compiler runs them while compiling and stores the result:

```blood
pub fn fib(n: u64) -> u64 {
    loop (i: u64 = 0, a: u64 = 0, b: u64 = 1) {
        if i == n { break a }
        continue(i + 1, b, a + b)
    }
}

pub fn squares() -> [u64; 4] { [0, 1, 4, 9] }

const FIB_50: u64 = fib(50)
const TABLE: [u64; 4] = squares()

test "constants" { assert FIB_50 == 12586269025 && TABLE[3] == 9 }
```

There's no separate macro language or constant-only subset to learn. Lookup tables, parsed configuration and precomputed data are plain functions. Compile-time code runs in Blood's interpreter, or from a cached native build with the same behavior.

Code that runs at compile time can't use services: no files, no network and no clock. Builds stay reproducible.

## Budgets

Compile-time code stops at 50 million steps or 1 million allocations unless you raise the limit, so a runaway loop in a `const` can't hang the build. Raise it with `@budget`, up to 500 million steps and 10 million allocations:

```blood show
@budget(max_steps: 200_000_000)
const PRIMES: [u32; 100_000] = sieve()
```

On ordinary functions, `@budget` checks at run time and traps when a limit breaks. That's how tests assert that a hot path doesn't allocate; see [Testing](testing#budgets-in-tests).

| Limit | Counts |
|---|---|
| `max_steps` | Interpreter steps |
| `max_heap_allocs` | Heap allocations |
| `max_buffer_copies` | Copies of buffers |

## Derives are compile-time functions

`@derive` calls a Blood function at compile time that receives the type's shape and returns code. See [Derive](derive#write-your-own).

## Attributes

| Attribute | Effect |
|---|---|
| `@derive(...)` | Generate code from the type |
| `@budget(...)` | Limit steps, allocations or copies |
| `@overflow(wrap)` | Arithmetic in this function wraps instead of trapping |
| `@inline`, `@inline(always)`, `@inline(never)`, `@cold` | Inlining hints |
| `@align(N)` | Raise a type's alignment |
| `@repr(C)`, `@repr(transparent)`, `@repr(u8)`, `@repr(C, u8)` | Fix a type's layout |
| `@export("name")`, `@c_fn` | Export a function to C |
| `@objc`, `@objc_class`, `@objc_block` | Objective-C interop |
| `@target(os: ...)` | Code that only exists on some targets |
| `@prelude` | Make a `std` name usable without its path |
| `@deriver(...)` | Name a trait's derive function |

## Target-specific code

`std.os.target()` returns a typed `std.os.Os`, such as `.Linux`, `.MacOs`, `.Windows` or `.Wasm`. Branches on it are folded away at compile time, so the other platforms' code never reaches the binary:

```blood show
match std.os.target() {
    .MacOs => use_kqueue()
    .Linux => use_epoll()
    _ => use_poll()
}
```

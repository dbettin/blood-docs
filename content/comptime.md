---
title: Compile-time code
description: A const can call an ordinary function, which the compiler runs during the build.
---

The value of a `const` is stored in the program instead of being computed on every run, which suits data that never changes, such as a table of primes.

## Calling functions from a const

Write the function as usual and call it from a `const`:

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

Lookup tables, parsed configuration and other precomputed data all come from ordinary functions, because Blood has no macro language or constant-only subset. The compiler runs them in Blood's interpreter, or from a cached native build that behaves the same.

The native build is used on Linux x86-64, macOS arm64 and Windows x86-64, and other hosts always interpret. On those three, a run reuses a native library already in the cache and otherwise interprets. `BLOOD_COMPTIME_NATIVE=1` builds a missing library first, `BLOOD_COMPTIME_NATIVE=0` always interprets, and `BLOOD_COMPTIME_DIFF=1` runs both ways and refuses any difference.

To keep builds reproducible, code that runs at compile time can't use services, which rules out files, the network and the clock.

## Budgets

Compile-time code stops at 50 million steps or 1 million allocations, so a runaway loop in a `const` can't hang the build. Going over is an `invalid_const_expression` error that names the budget, such as `step_budget_exceeded: after 50000001 steps`. `@budget` raises the limit, up to 500 million steps and 10 million allocations:

```blood show
@budget(max_steps: 200_000_000)
const PRIMES: [u32; 100_000] = sieve()
```

On ordinary functions, `@budget` checks at run time and traps when a limit breaks, which is how tests [check that a hot path doesn't allocate](testing#budgets-in-tests).

| Limit | Counts |
|---|---|
| `max_steps` | Interpreter steps |
| `max_heap_allocs` | Heap allocations |
| `max_buffer_copies` | Copies of buffers |

## Derives

`@derive` calls a Blood function at compile time that receives the type's shape and returns code. [Derive](derive#writing-a-deriver) shows how to write one.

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
| `@std.Json(...)`, `@std.Name(...)`, `@sql.Row(...)` and others | Settings for one derive, defined by its trait. [Derive](derive#your-own-attributes) shows how to add your own |

## Target-specific code

`std.os.target()` returns a typed `std.os.Os`, such as `.Linux`, `.MacOs`, `.Windows` or `.Wasm`. Branches on it are folded away at compile time, so the other platforms' code never reaches the binary:

```blood show
match std.os.target() {
    .MacOs => use_kqueue()
    .Linux => use_epoll()
    _ => use_poll()
}
```

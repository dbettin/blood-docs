---
title: Compile-time code
description: A const can call an ordinary function, and the compiler runs it for you.
---

If a value never changes, like a table of primes, there's no reason for every run of the program to work it out again. Blood can compute it during the build, so the finished program starts with the answer already in it.

## Calling functions from a const

Write the function as usual and call it from a `const`. The compiler runs the call and stores the result in the program:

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

Blood has no macro language or constant-only subset for this, so lookup tables, parsed configuration and other precomputed data come from the same kind of functions as the rest of your code. The compiler runs them in Blood's interpreter, or from a cached native build that behaves the same.

The native build is used on Linux x86-64, macOS arm64 and Windows x86-64, and other hosts always interpret. On those three, a run reuses a native library already in the cache and otherwise interprets. `BLOOD_COMPTIME_NATIVE=1` builds a missing library first, `BLOOD_COMPTIME_NATIVE=0` always interprets, and `BLOOD_COMPTIME_DIFF=1` runs both ways and refuses any difference.

To keep builds reproducible, code that runs at compile time can't use services, so it can't read files, reach the network or check the clock.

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

## Target-specific code

`std.os.target()` returns a typed `std.os.Os`, such as `.Linux`, `.MacOs`, `.Windows` or `.Wasm`. Branches on it are folded away at compile time, so the other platforms' code never reaches the binary:

```blood show
match std.os.target() {
    .MacOs => use_kqueue()
    .Linux => use_epoll()
    _ => use_poll()
}
```

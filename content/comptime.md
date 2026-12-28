---
title: Compile-time code
description: A const can call any ordinary function. The compiler runs it during the build and stores the result in your program.
---

The compiler works out the value of a `const` during the build and stores it in the program. Use one for data that never changes, like a table of primes.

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

Blood has no macro language and no constant-only subset. A lookup table or a parsed config file comes from an ordinary function like these. The compiler runs it in Blood's interpreter, or uses a cached native build that gives the same result.

Native builds are used only on Linux x86-64, macOS arm64 and Windows x86-64; other hosts always interpret. Even on those three, the compiler uses a native library only if one is already cached. Set `BLOOD_COMPTIME_NATIVE=1` to build the missing library first, or `BLOOD_COMPTIME_NATIVE=0` to always interpret. `BLOOD_COMPTIME_DIFF=1` runs the code both ways and refuses the build if the results differ.

To keep builds reproducible, compile-time code can't use services. Those are the sets of operations a function lists in `needs` to reach files, the network or the clock.

## Budgets

The compiler stops compile-time code after 50 million steps or 1 million allocations, so a runaway loop in a `const` can't hang the build. You get an `invalid_const_expression` error that names the limit you hit, for example `step_budget_exceeded: after 50000001 steps`. If a `const` needs more, raise the limit with `@budget` (at most 500 million steps and 10 million allocations):

```blood show
@budget(max_steps: 200_000_000)
const PRIMES: [u32; 100_000] = sieve()
```

On an ordinary function, `@budget` is checked at run time instead, and going over traps. Tests use this to [check that a hot path doesn't allocate](testing#budgets-in-tests).

| Limit | Counts |
|---|---|
| `max_steps` | Interpreter steps |
| `max_heap_allocs` | Heap allocations |
| `max_buffer_copies` | Copies of buffers |

## Derives

`@derive` runs a Blood function at compile time. That function receives the shape of your type and returns the code to add. [Derive](derive#writing-a-deriver) shows how to write one.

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

`std.os.target()` returns a `std.os.Os` value such as `.Linux` or `.Wasm`. The compiler resolves a `match` on it at compile time, so code for the other platforms never reaches the binary:

```blood show
match std.os.target() {
    .MacOs => use_kqueue()
    .Linux => use_epoll()
    _ => use_poll()
}
```

---
title: Function attributes
description: An attribute such as @inline or @overflow(wrap) goes on the line above a function and changes how the compiler builds it.
---

An attribute starts with `@` and goes above the item it changes. These are the ones that apply to a function:

| Attribute | Effect | More |
|---|---|---|
| `@inline`, `@inline(always)`, `@inline(never)` | Suggests, forces or prevents inlining | [Inlining hints](#inlining-hints) |
| `@cold` | Marks a rarely taken path | [Inlining hints](#inlining-hints) |
| `@overflow(wrap)` | Arithmetic in the function wraps instead of trapping | [Wrapping arithmetic](#wrapping-arithmetic) |
| `@budget(...)` | Limits the function's steps, heap allocations or buffer copies. Going over the limit stops the program with a trap | [Budgets in tests](testing#budgets-in-tests) |
| `@export("name")`, `@c_fn` | Makes the function callable from C | [Exporting Blood to C](ffi#exporting-blood-to-c) |
| `@target(os: ...)` | The function exists only on the systems listed | [Code that exists on some systems](comptime#code-that-exists-on-some-systems) |

[Attributes](comptime#attributes) lists the ones for types too.

## Inlining hints

`@inline` suggests inlining, `@inline(always)` forces it and `@inline(never)` prevents it. `@cold` marks a rarely taken path, such as an error report. The compiler keeps that code away from the hot code:

```blood
@inline
pub fn clamp(x: u64, hi: u64) -> u64 { if x > hi { hi } else { x } }

@cold
pub fn report(n: u64) -> str { "bad value: $n" }

test "hints don't change results" {
    assert clamp(12, 10) == 10
    assert report(3) == "bad value: 3"
}
```

To see whether a hint helps, measure it with a profile or a benchmark ([Performance](performance)).

## Wrapping arithmetic

`+`, `-` and `*` trap on overflow in every build: the program stops and prints where it happened. Inside a function marked `@overflow(wrap)`, they wrap around instead:

```blood
@overflow(wrap)
pub fn hash_step(h: u32, b: u8) -> u32 { h * 31 + b.to_u32() }

test "wrapping arithmetic" {
    assert hash_step(4_000_000_000, 1) == 3_740_915_713
}
```

The wrap covers only that function's own arithmetic, not the functions it calls. For a single operation, call a method such as `wrapping_add` instead ([Arithmetic is checked](basics#arithmetic-is-checked)).

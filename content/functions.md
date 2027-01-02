---
title: Defining functions
description: You can tell from a function's signature which arguments it may change or take, and which errors it can raise.
---

The first line of a Blood function lists the errors it can raise and the services it uses. (A service is how code reaches the outside, such as `std.sys.Fs` for files.) A caller can see both without reading the body.

## Signatures

```blood show
fn name<T>(param: Type, mut other: T) -> Result needs { Services } fails { Errors } requires cond ensures { r => cond }
```

Everything after the parameters is optional. The order is fixed: return type, then `needs`, then `fails`, then contracts.

| Part | Says |
|---|---|
| `<T>` | The [type parameters](generic-functions) |
| `mut other: T` | A parameter the function may change. See [Parameters and results](parameters) |
| `-> R` | The return type. Leave it out for `()` |
| `needs { ... }` | The [services](function-effects#needs) the function uses |
| `fails { ... }` | The [errors](function-effects#fails) it can raise |
| `requires`, `ensures` | [Checked contracts](function-effects#contracts) |

## The body gives the result

The value of the last expression in the body is what the function returns:

```blood
pub fn area(w: u64, h: u64) -> u64 { w * h }

pub fn describe(n: u64) -> str {
    let size = if n > 100 { "big" } else { "small" }
    "$n is $size"
}

test "the last expression is the result" {
    assert area(3, 4) == 12
    assert describe(7) == "7 is small"
}
```

Use `return` to leave early. `fail`, `?` and `let else` also [leave a function early](early-return).

## Calling functions

A function can call any function in its package, in any order and in any file. Outside the package, write its full path, such as `std.text.join`. There are no imports.

Functions can call themselves, and each other:

```blood
pub fn is_even(n: u64) -> bool { if n == 0 { true } else { is_odd(n - 1) } }
pub fn is_odd(n: u64) -> bool { if n == 0 { false } else { is_even(n - 1) } }

test "mutual recursion" {
    assert is_even(10) && is_odd(7)
}
```

Blood doesn't guarantee tail calls. For deep recursion, write a [loop that carries state](loop#loops-that-carry-state) instead.

## One function per name

Blood has no overloading. Two functions with the same full name are refused with `duplicate_definition`, even when their parameters differ:

```blood refused=duplicate_definition
pub fn show(n: u64) -> str { "$n" }
pub fn show(s: str) -> str { s.clone() }
```

Give them different names, such as `show_u64` and `show_str`, or write one [generic function](generic-functions). A function also can't be declared inside another function. Write it next to the one that uses it and mark it `priv`.

## main

A program starts at `pub fn main()`. It returns `()` or a `u8` exit status, and it reads its arguments with `std.os.args()`, which leaves out the program's name.

If a failure reaches `main` uncaught, the program prints `blood failure:` and [exits with 1](errors#main-and-exit-codes). When `main` lists a `std.sys` service in its `needs`, it gets the real implementation ([which main gets the system services](effects#which-main-gets-the-system-services)).

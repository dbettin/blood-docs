---
title: Parameters and results
description: A parameter is a read-only borrow unless it says mut or move. The caller writes the same word at the call.
---

A parameter only reads the caller's value unless it's marked `mut` or `move`.

## Parameter modes

| Parameter | The function gets | The caller writes |
|---|---|---|
| `x: T` | A read-only borrow | `f(x)` |
| `mut x: T` | A borrow it can change | `f(mut x)` |
| `move x: T` | Ownership | `f(move x)` |

Because the caller writes `mut` and `move` too, you can tell from the call alone what the function may change or take. Method calls are the exception: `v.push(1)` changes `v` without a `mut` in front of it.

```blood
pub fn bump(mut n: u64) { n += 1 }

test "mut parameter" {
    let n: u64 = 1
    bump(mut n)
    assert n == 2
}
```

Leave out the `mut` at the call and the compiler refuses it with `convention_mismatch`:

```blood refused=convention_mismatch
pub fn bump(mut n: u64) { n += 1 }

test "no mut at the call" {
    let n: u64 = 1
    bump(n)
}
```

A `move` parameter takes the value. After the call, the caller's variable is gone. Reading it again is refused with `use_after_move`, as in [Three ways to pass a value](ownership#three-ways-to-pass-a-value).

## Default arguments and options structs

A parameter can have a default value, and the caller can leave it out:

```blood
pub fn add(a: u64, b: u64 = 10) -> u64 { a + b }

test "default argument" {
    assert add(1) == 11
    assert add(1, 2) == 3
}
```

For several optional settings, take a struct whose fields have defaults. The caller can then write the fields as labeled arguments, and Blood builds the struct:

```blood
pub struct Opts { retries: u64 = 3, verbose: bool = false }

pub fn run(name: str, o: Opts) -> u64 { name.len() + o.retries }

test "options struct" {
    assert run("ab", retries: 5) == 7
    assert run("ab", .{ verbose: true }) == 5
    assert run("ab", Opts {}) == 5
}
```

`.{ ... }` is a struct literal that takes its type from the parameter. Many library functions take their options this way; `verify.property(seed: 494, trials: 200)` is one.

A label always names a field of that struct, never a parameter. `add(1, b: 2)` is refused with `unsupported_type`, because `b` is a `u64` and not a struct. Pass it by position: `add(1, 2)`.

## Returning more than one value

Return a tuple and take it apart where you call the function:

```blood
pub fn min_max(xs: [u64]) -> (u64, u64) {
    let lo = xs[0]
    let hi = xs[0]
    for x in xs {
        if x < lo { lo = x }
        if x > hi { hi = x }
    }
    (lo, hi)
}

test "a tuple result" {
    let xs: [u64; 3] = [4, 1, 9]
    let (lo, hi) = min_max(xs)
    assert lo == 1 && hi == 9
}
```

For more than two or three values, return a struct with named fields. A result that may be missing is an `Option`. For one that may fail, list the error in the function's [`fails`](function-effects#fails).

## Returning a view

A view reads a value someone else owns, without copying it. A function can return a view into one of its parameters, written `view T`. The caller's argument then stays borrowed for as long as it uses the result:

```blood
pub fn longer(a: str, b: str) -> view str {
    if a.len() >= b.len() { a } else { b }
}

test "a returned view" {
    let x = "short"
    let y = "much longer"
    assert longer(x, y) == "much longer"
}
```

`from { a }` on the return type limits which parameters the result may borrow from.

A view of a local variable can't be returned, because the local is freed when the function ends. The compiler refuses it with [`view_escapes`](views#returning-a-view).

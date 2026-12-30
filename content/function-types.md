---
title: Function types
description: A parameter that takes a closure has a function type, such as u64 -> u64. A plain fn(...) type holds a function that captures nothing.
---

A parameter that takes a closure names its type with an arrow. `f: u64 -> u64` takes a closure that reads a `u64` and returns one.

| Type | Meaning |
|---|---|
| `A -> B` | A closure taking a read-only `A` |
| `(A, B) -> R` | Two parameters |
| `() -> R` | No parameters |
| `(mut T) -> R`, `(move T) -> R` | Other parameter modes |
| `A -> B fails E` | The closure may fail with the caller's `E` |
| `A -> B from { x }` | The result may borrow from `x` |
| `fn(A) -> B` | A plain [function pointer](#function-pointers) |
| `\|A\| -> B` | The same as `A -> B`. The standard library writes its closure types this way |

`A -> B -> C` means `A -> (B -> C)`. When the callback is the last parameter, as it is here, the caller can pass a trailing closure:

```blood
pub fn twice<T>(x: T, f: T -> T from { f }) -> T { f(f(x)) }

pub fn apply_all(xs: [u64], f: u64 -> u64) -> u64 {
    let total: u64 = 0
    for x in xs { total += f(x) }
    total
}

test "callbacks" {
    assert twice(3u64) { x => x * 2 } == 12
    let xs: [u64; 3] = [1, 2, 3]
    assert apply_all(xs) { x => x * x } == 14
}
```

A callback parameter can be passed on to another function that takes the same type.

## Callbacks that fail

A closure literal can't say `fails`. The function that takes it writes `fails E` on the parameter's type, and `fails E` on its own signature. `E` is whatever the caller's closure raises, so the caller decides what can fail:

```blood
pub fn sum_by(xs: [str], f: str -> u64 fails E) -> u64 fails E {
    let total: u64 = 0
    for x in xs { total += f(x)? }
    total
}

test "a callback that can fail" {
    let good: [str; 2] = ["1", "2"]
    assert sum_by(good) { s => std.num.parse_u64(s)? }? == 3
    let bad: [str; 2] = ["1", "x"]
    assert (sum_by(bad) { s => std.num.parse_u64(s)? } ?? 0) == 0
}
```

`Vec.retain`, `Vec.sort_by` and `Vec.from_fn` take their closures this way.

## Function pointers

A `fn(A) -> B` value holds a named function, or a closure that captures nothing and can't fail. Unlike a closure, you can store it in a variable, an array or a struct field:

```blood
pub fn double(n: u64) -> u64 { n * 2 }
pub fn square(n: u64) -> u64 { n * n }

pub fn apply(f: fn(u64) -> u64, x: u64) -> u64 { f(x) }

test "function pointers" {
    let f: fn(u64) -> u64 = double
    assert f(3) == 6 && apply(square, 4) == 16
    let steps: [fn(u64) -> u64; 2] = [double, square]
    let total: u64 = 0
    for g in steps { total += g(3) }
    assert total == 15
}
```

Pass a `fn` value where a closure type such as `u64 -> u64` is expected, and it works there too. The other way round is refused. A parameter typed `fn(u64) -> u64` won't take a closure that captures a local:

```blood refused="unsupported closure"
pub fn apply(f: fn(u64) -> u64, x: u64) -> u64 { f(x) }

test "a capturing closure as a fn" {
    let k: u64 = 3
    assert apply({ x => x + k }, 1) == 4
}
```

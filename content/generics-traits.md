---
title: Generics and traits
description: Write a function once and it works for every type that has the operations it uses.
---

The `T` in `largest` is a type parameter, so you write `largest` once instead of once per number type. Its bound, `std.Ord + std.Copy`, limits `T` to types that can be compared and copied. Each name in a bound is a trait, which lists functions a type must have, such as the one that compares two values.

## Generic functions

```blood
pub fn largest<T: std.Ord + std.Copy>(xs: [T]) -> Option<T> {
    if xs.len() == 0 { return .None }
    let best = xs[0]
    for x in xs { if x > best { best = x } }
    .Some(best)
}

test "generic function" {
    let xs: [u64; 3] = [3, 9, 4]
    assert largest(xs) is .Some(9)
    let none: Vec<u64> = []
    assert largest<u64>(none) is .None
}
```

The compiler infers type arguments from the arguments and the expected result, so you only write them, as in `largest<u64>(...)`, when nothing else fixes them. Generic code is compiled once per type it's used with, so there's no run-time dispatch.

## Generic types

```blood
@derive(Eq, Show)
pub struct Pair<T> { a: T, b: T }

pub fn Pair.swap<T>(move p: Pair<T>) -> Pair<T> {
    let Pair { a, b } = move p
    Pair { a: b, b: a }
}

test "generic struct" {
    let p = Pair<u64> { a: 1, b: 2 }
    assert p.clone().swap() == Pair<u64> { a: 2, b: 1 }
}
```

## Traits

A trait names operations a type can provide, and its methods can have default bodies:

```blood
pub trait Area {
    fn area(s: Self) -> u64;
    fn describe(s: Self) -> str { "area ${s.area()}" }
}

pub struct Square { side: u64 }
pub struct Rect { w: u64, h: u64 }

impl Area for Square { fn area(s: Self) -> u64 { s.side * s.side } }
impl Area for Rect { fn area(s: Self) -> u64 { s.w * s.h } }

pub fn total<T: Area>(xs: [T]) -> u64 {
    let t: u64 = 0
    for x in xs { t += x.area() }
    t
}

test "traits" {
    let squares: Vec<Square> = [Square { side: 2 }, Square { side: 3 }]
    assert total(squares) == 13
    assert Rect { w: 2, h: 5 }.describe() == "area 10"
}
```

There are no trait objects (`dyn Trait`) yet. When you need a list of different shapes, use an enum with one variant per shape, and when the choice depends on configuration, use a [service](effects) with one layer per implementation.

## The standard traits

| Trait | Gives you | Usually |
|---|---|---|
| `Eq` | `==` and `!=` | `@derive(Eq)` |
| `Ord` | `<`, `<=`, `>`, `>=` and `.cmp()` | `@derive(Ord)`. Enums compare by variant first. |
| `Hash` | Use as a `Map` key or `Set` item | `@derive(Hash)` |
| `Show` | `"$x"` and `std.text.show(x)` | `@derive(Show)` |
| `Default` | `std.Default.default()` | `@derive(Default)` |
| `std.Json` | `std.json.encode` and `decode` | `@derive(std.Json)` |

```blood
@derive(Eq, Ord, Hash, Show, Default)
pub struct Version { major: u64, minor: u64 }

test "derived traits" {
    assert Version { major: 1, minor: 9 } < Version { major: 2, minor: 0 }
    let v: Version = std.Default.default()
    assert v.major == 0
}
```

Inside a generic function, you can call a trait operation through the type parameter, as in `T.default()`, when `T` has exactly one bound. With several bounds the compiler can't tell which trait you mean and refuses the call with `type_argument`, so name the trait:

```blood
pub fn fresh<T: Default>() -> T { T.default() }

pub fn fresh_eq<T: Default + Eq>() -> T { std.Default.default<T>() }

test "trait operations through a type parameter" {
    let a: u64 = fresh()
    let b: u64 = fresh_eq()
    assert a == 0 && b == 0
}
```

`==` and the comparison operators are the only operators that go through traits, so `+` and the other arithmetic operators work only on built-in numbers.

## Structural markers

Some properties come from what a type is made of, so you can't implement them by hand:

| Marker | A type has it when |
|---|---|
| `Clone` | Its parts can be cloned. `.clone()` is built in. |
| `Copy` | It's declared `@derive(Copy)` and its parts are `Copy`. |
| `Discard` | It can be dropped without being consumed. [Linear](linear-types) types can't. |
| `Portable` | It can be sent to another thread. |
| `Shareable` | Several threads can read it at once. |

Writing `@derive(Clone)` or `impl std.Clone for ...` is refused.

### Generic code and linear values

A plain `<T>` on a function, `impl` or trait means `T: Discard`, so generic code can drop values freely. To accept linear values, write `<T: ?Discard>`, and the body must consume each one:

```blood
pub fn pass<T: ?Discard>(move x: T) -> T { x }

test "pass a plain value through" {
    assert pass(5u64) == 5
}
```

On struct and enum headers it's the other way round. A plain `<T>` already allows linear arguments, such as `Option<std.os.Fd>`, and `<T: Discard>` opts in to the restriction.

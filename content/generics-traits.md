---
title: Generics and traits
description: Write a function once and it works for every type that has the operations it uses.
---

## Generic functions

The `T` in `largest` is a type parameter. Its bound, `std.Ord + std.Copy`, limits `T` to types that can be compared and copied. Each name in a bound is a trait. A trait lists functions a type must have; `std.Ord`, for example, requires one that compares two values.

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

The compiler infers type arguments from the arguments and the expected result. When neither fixes them, write them out, as in `largest<u64>(...)`. The compiler builds a separate copy of generic code for each type you use it with, so nothing is dispatched at run time.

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

A trait's methods can have default bodies, as `describe` does here:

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

There are no trait objects (`dyn Trait`) yet. For a list of different shapes, use an enum with one variant per shape. If configuration decides which implementation runs, use a [service](effects) with one layer per implementation.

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

If `T` has exactly one bound, you can call a trait operation through the type parameter: `T.default()`. With several bounds the compiler can't tell which trait you mean, and it refuses the call with `type_argument`. In that case name the trait, as `fresh_eq` does:

```blood
pub fn fresh<T: Default>() -> T { T.default() }

pub fn fresh_eq<T: Default + Eq>() -> T { std.Default.default<T>() }

test "trait operations through a type parameter" {
    let a: u64 = fresh()
    let b: u64 = fresh_eq()
    assert a == 0 && b == 0
}
```

Only `==` and the comparison operators go through traits. `+` and the other arithmetic operators work only on built-in numbers, and you can't add them to your own types.

## Structural markers

Some traits are markers. A type gets one from what it's made of, and you can't implement it yourself:

| Marker | A type has it when |
|---|---|
| `Clone` | Its parts can be cloned. `.clone()` is built in. |
| `Copy` | It's declared `@derive(Copy)` and its parts are `Copy`. |
| `Discard` | It can be dropped without being consumed. [Linear](linear-types) types, which must be used up exactly once, can't. |
| `Portable` | It can be sent to another thread. |
| `Shareable` | Several threads can read it at once. |
| `Storable` | It owns everything it reaches: no `view`, slice, closure, bare `fn` or unbounded type parameter inside. |

Writing `@derive(Clone)` or `impl std.Clone for ...` is refused.

### Forwarding a Storable bound

A `Storable` value can be kept somewhere the frame that built it can't follow, such as a box or a process-wide cell. Since 0.0.26, some generic functions require it on their type parameters, among them `std.iter.filter_map_fold`, `sql.each`, `grpc.serve_reactor` and `http.serve_sharded_until`. A call with a concrete type such as `u64` or `str` works as before. A generic function that passes its own type parameter on has to repeat the bound:

```blood
pub fn fold_big<Acc: std.Storable>(xs: [u64], move init: Acc, step: |move Acc, u64| -> Acc) -> Acc {
    std.iter.filter_map_fold(xs, init, |x| x > 100, |x| x, |move acc, move x| step(acc, x))
}

test "forward the bound" {
    assert fold_big([5u64, 150, 300], 0u64, |move n, x| n + x) == 450
    assert fold_big([5u64, 150, 300], "", |move s, _x| "${s}!") == "!!"
}
```

Without the bound, the call is a `trait_impl` error: no impl of `std.Storable` for `Acc`.

```blood refused=trait_impl
pub fn fold_big<Acc>(xs: [u64], move init: Acc, step: |move Acc, u64| -> Acc) -> Acc {
    std.iter.filter_map_fold(xs, init, |x| x > 100, |x| x, |move acc, move x| step(acc, x))
}
```

A few types fail the bound that you might expect to pass: capture-free `fn(...)` pointers, because a code pointer belongs to the program image that built it and a reload may unload that image, and the handles `CancelToken`, `ScopeFrame`, `Task` and `BorrowedFd`.

### Generic code and linear values

On a function, `impl` or trait, a plain `<T>` means `T: Discard`. That lets generic code drop values whenever it likes. To accept linear values too, write `<T: ?Discard>`. The body then has to consume each one:

```blood
pub fn pass<T: ?Discard>(move x: T) -> T { x }

test "pass a plain value through" {
    assert pass(5u64) == 5
}
```

Struct and enum headers work the other way round. A plain `<T>` there already allows linear arguments (that's why `Option<std.os.Fd>` is allowed). Write `<T: Discard>` if you want the restriction.

---
title: Generics and traits
description: Generics let one struct or function work for many types. Traits say what those types must be able to do, such as compare or print, and @derive writes the common ones for you.
---

You write `Vec<T>` once and it holds numbers, strings or your own structs. Your types can take type parameters the same way. A trait is a set of methods a type promises to have. A generic function asks for one in a bound such as `T: Ord`, and then it can compare any `T` it's given. [Generic functions](generic-functions) covers the functions side.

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

Declare a trait when several of your types should answer the same question, such as their name or their size, and generic code needs to ask it. A trait method can have a default body, as `describe` does:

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

Blood has no trait objects (`dyn Trait`). For a list of different shapes, use an enum with a variant per shape. When configuration picks the implementation, use a [service](effects) with a layer for each.

A trait method can't use services: `needs` on one is refused with `old_syntax`, and on an `impl` header with `syntax_error`. It can fail, with a fixed `fails` row that every `impl` repeats.

```blood refused=old_syntax
pub trait Stamped {
    fn stamp(s: Self) -> u64 needs { std.sys.Clock };
}
```

## The standard traits

Five traits from `std` decide whether you can compare a value, use it as a key, print it or make an empty one. You can name them without `std.`. One `@derive` line writes all five:

| Trait | Gives you | To write by hand |
|---|---|---|
| [`Eq`](#eq) | `==` and `!=` | `fn eq(a: Self, b: Self) -> bool` |
| [`Ord`](#ord) | `<`, `>`, `cmp`, `sort`, `std.num.min` and `max` | `fn cmp(a: Self, b: Self) -> Ordering` and `fn unordered(v: Self) -> bool` |
| [`Hash`](#hash) | `Map` keys and `Set` items, with `Eq` | `fn hash(v: Self) -> u64` |
| [`Show`](#show) | `"$x"` and `std.text.show(x)` | `fn show(x: Self, mut s: str)` |
| [`Default`](#default) | `std.Default.default()` | `fn default() -> Self` |

```blood
@derive(Eq, Ord, Hash, Show, Default)
pub struct Version { major: u64, minor: u64 }

test "one derive line" {
    let v = Version { major: 1, minor: 2 }
    assert v == Version { major: 1, minor: 2 }
    assert v < Version { major: 1, minor: 10 }
    assert "$v" == "Version { major: 1, minor: 2 }"

    let seen = Set.new<Version>()
    seen.insert(v.clone())
    assert seen.contains(v)

    let zero: Version = std.Default.default()
    assert zero.major == 0
}
```

Using a trait a type doesn't have is refused with `trait_impl`, as in "no impl of `std.Eq` for `Point`". Add it to the `@derive` list, or write an `impl` when the derived behavior is wrong for your type.

Only `==` and the comparisons go through traits. `+` and the other arithmetic operators work on built-in numbers only.

When `T` has one bound, you can call a trait function through it: `T.default()`. With several bounds that's refused with `type_argument`. Name the trait instead, as `fresh_eq` does:

```blood
pub fn fresh<T: Default>() -> T { T.default() }

pub fn fresh_eq<T: Default + Eq>() -> T { std.Default.default<T>() }

test "trait operations through a type parameter" {
    let a: u64 = fresh()
    let b: u64 = fresh_eq()
    assert a == 0 && b == 0
}
```

## Eq

A derived `Eq` compares every field. Write your own when values should match even though a field differs, such as tags compared without case:

```blood
pub struct Tag { name: str }

impl Eq for Tag {
    fn eq(a: Self, b: Self) -> bool { a.name.eq_ignore_ascii_case(b.name) }
}

test "custom equality" {
    assert Tag { name: "Blood" } == Tag { name: "BLOOD" }
    assert Tag { name: "Blood" } != Tag { name: "Rust" }
}

test "float equality" {
    let zero: f64 = 0.0
    let nan = zero / zero
    assert nan != nan
    assert zero == -zero
}
```

## Ord

A derived `Ord` compares fields in the order you declared them. The first field that differs decides. That's why `Version` puts `major` first. Enums compare by variant, in declaration order, then by the variant's fields.

```blood
@derive(Eq, Ord, Show)
pub enum Level { Debug, Info, Warn, Error }

test "order" {
    assert Level.Debug < Level.Warn
    assert 3u64.cmp(7) == .Less
    assert std.num.max(Level.Info, Level.Error) == Level.Error

    let xs: Vec<Level> = [Level.Warn, Level.Debug, Level.Error]
    xs.sort()
    assert xs[0] == Level.Debug
}
```

A hand-written `Ord` needs `unordered` as well as `cmp`. It returns `true` for a value with no place in the order, the way a float NaN has none. For most types it returns `false`. Leaving it out is refused with `type_mismatch`. This `Score` sorts highest first:

```blood
pub struct Score { name: str, points: u64 }

impl Ord for Score {
    fn cmp(a: Self, b: Self) -> Ordering { b.points.cmp(a.points) }
    fn unordered(v: Self) -> bool { false }
}

test "highest score first" {
    let scores: Vec<Score> = [Score { name: "ann", points: 7 }, Score { name: "bo", points: 12 }]
    scores.sort()
    assert scores[0].name == "bo"
}
```

To sort one list another way without changing the type, pass a closure to [`sort_by`](types#ordering).

## Hash

`Map` and `Set` keys need `Hash` and `Eq`. A derived `Hash` mixes every field. If you write `Eq` by hand, write `Hash` to match: two values that are `==` must hash the same, or a `Map` misses keys it holds. `Tag` ignores case, so its hash does too:

```blood
pub struct Tag { name: str }

impl Eq for Tag {
    fn eq(a: Self, b: Self) -> bool { a.name.eq_ignore_ascii_case(b.name) }
}

impl Hash for Tag {
    fn hash(v: Self) -> u64 { std.hash.fnv1a(v.name.ascii_lower_str()) }
}

test "a set of tags" {
    let tags = Set.new<Tag>()
    tags.insert(Tag { name: "Blood" })
    assert tags.contains(Tag { name: "BLOOD" })
    assert !tags.contains(Tag { name: "Rust" })
}
```

`std.hash.fnv1a` hashes bytes, and a `str` passes as bytes. For a key that's one integer, `std.hash.mix64(n)` spreads its bits. `Hash` has no random seed. For keys from the network, use [`std.SecureMap`](types#securemap).

## Show

`Show` turns a value into text for people, such as in a log line or an error message. Interpolation calls it for every `$x`. A derived `Show` prints `Name { field: value }` for a struct and `Level.Warn` for an enum, with strings unquoted. `show` appends to the string it's given, which lets several values print into one buffer:

```blood
pub struct Money { cents: i64 }

impl Show for Money {
    fn show(x: Self, mut s: str) {
        s.push("$$")
        s.push_i64(x.cents / 100)
        s.push(".")
        s.push_u64_pad_start((x.cents % 100).to_u64(), 2, std.text.Char('0'))
    }
}

test "show money" {
    let price = Money { cents: 1205 }
    assert "costs $price" == "costs $12.05"
    assert std.text.show(Money { cents: 300 }) == "$3.00"
}
```

Blood has one printing trait: no separate debug format and no `{:>8}` specs. For padding and decimals, use the [`std.text` functions](strings#formatting-numbers). To hide one field under a derived `Show`, such as a password, see [Derive](derive#defaults-and-printing).

## Default

`Default` gives a type an empty starting value, for a config or a counter you fill in later. `std.Default.default()` returns `0`, `false`, `""`, an empty `Vec` or `Map`, or `.None`. The type comes from where the value goes. A derived `Default` uses each field's own default, or the value the struct gives it with `=`:

```blood
@derive(Default, Show)
pub struct Config {
    retries: u64 = 3
    name: str = "app"
    verbose: bool
}

test "default config" {
    let c: Config = std.Default.default()
    assert c.retries == 3 && c.name == "app" && !c.verbose
    assert "$c" == "Config { retries: 3, name: app, verbose: false }"

    let n: Option<u64> = std.Default.default()
    assert n == .None
}
```

For an enum, mark one variant `@std.Default(default)`, as [Derive](derive#defaults-and-printing) shows.

## Clone and Copy

Every type whose fields can be cloned has `.clone()`, with no derive. It copies deeply, including the heap memory of a `str`, `Vec` or `Map`:

```blood
pub struct Team { name: str, members: Vec<str> }

test "clone is deep" {
    let a = Team { name: "core", members: ["ann"] }
    let b = a.clone()
    b.members.push("bo")
    assert a.members.len() == 1
    assert b.members.len() == 2
}
```

`@derive(Clone)` is refused with `derive_attr`. [Linear](linear-types) values, `mut` references and closures have no `clone`.

`@derive(Copy)` makes a small type copy bit for bit, like a number. Passing one to a `move` parameter copies it, and you keep the original. Without `Copy`, the second `shift(a)` is refused with `use_after_move`:

```blood
@derive(Copy, Eq, Show)
pub struct Point { x: i64, y: i64 }

pub fn shift(move p: Point) -> Point { Point { x: p.x + 1, y: p.y } }

test "copy" {
    let a = Point { x: 0, y: 0 }
    let b = shift(a)
    let c = shift(a)
    assert a == Point { x: 0, y: 0 }
    assert b == c
}
```

Every field of a `Copy` type must be `Copy`. A `str` field isn't, and the derive is refused with `invalid_copy`.

## Names of enum variants

`@derive(std.Enum)` on an enum without fields adds `name()`, the variant in `snake_case`, and `from_name`, which reads it back:

```blood
@derive(Eq, Show, std.Enum)
pub enum Color { Red, DarkGreen, @std.Name(text: "sky") Blue }

test "variant names" {
    assert Color.DarkGreen.name() == "dark_green"
    assert Color.Blue.name() == "sky"
    assert Color.from_name("red") == .Some(Color.Red)
    assert Color.from_name("purple") == .None
}
```

Use `name()` for config files and command-line flags, where `Show`'s `Color.DarkGreen` is too long. [Derive](derive#names-for-enum-variants) has the other options. [Conversions](conversions) covers turning values into other types.

## Structural markers

A marker trait has no methods. It records a fact about a type, such as whether it can cross threads. A type gets one from what it's made of, and you can't implement it yourself:

| Marker | A type has it when |
|---|---|
| `Clone` | Its fields can be cloned |
| `Copy` | It's declared `@derive(Copy)` and its fields are `Copy` |
| `Discard` | It can be dropped without being consumed. [Linear](linear-types) types can't |
| `Portable` | It can be sent to another thread |
| `Shareable` | Several threads can read it at once |
| `Storable` | It owns everything it reaches: no `view`, slice, closure, bare `fn` or unbounded type parameter inside |

### Forwarding a Storable bound

A `Storable` value can be kept where the frame that built it can't follow, such as a box or a process-wide cell. Some generic functions require it, such as `std.iter.filter_map_fold`, `sql.each`, `grpc.serve_reactor` and `http.serve_sharded_until`. Calling them with `u64` or `str` needs nothing extra. A generic function that passes its own type parameter on has to repeat the bound:

```blood
pub fn fold_big<Acc: std.Storable>(xs: [u64], move init: Acc, step: |move Acc, u64| -> Acc) -> Acc {
    std.iter.filter_map_fold(xs, init, |x| x > 100, |x| x, |move acc, move x| step(acc, x))
}

test "forward the bound" {
    assert fold_big([5u64, 150, 300], 0u64, |move n, x| n + x) == 450
    assert fold_big([5u64, 150, 300], "", |move s, _x| "${s}!") == "!!"
}
```

Without it, the call is refused with `trait_impl`: no impl of `std.Storable` for `Acc`.

```blood refused=trait_impl
pub fn fold_big<Acc>(xs: [u64], move init: Acc, step: |move Acc, u64| -> Acc) -> Acc {
    std.iter.filter_map_fold(xs, init, |x| x > 100, |x| x, |move acc, move x| step(acc, x))
}
```

Capture-free `fn(...)` pointers aren't `Storable`, because a reload may unload the code they point to. Neither are `CancelToken`, `ScopeFrame`, `Task` and `BorrowedFd`.

### Generic code and linear values

On a function, `impl` or trait, a plain `<T>` means `T: Discard`, and generic code can drop values. Write `<T: ?Discard>` to accept linear values too, and the body then has to consume each one:

```blood
pub fn pass<T: ?Discard>(move x: T) -> T { x }

test "pass a plain value through" {
    assert pass(5u64) == 5
}
```

Struct and enum headers work the other way round. A plain `<T>` there already allows linear values, which is why `Option<std.os.Fd>` is allowed. Write `<T: Discard>` for the restriction.

## Other traits

| Trait | What it's for | Where |
|---|---|---|
| `std.Iter<T>` | Lets `for` walk your type | [Iterators](iterators) |
| `std.Json` | JSON encoding and decoding | [JSON](json) |
| `std.Draw` | Random values for property tests | [Property testing](property-testing) |

[Derive](derive#available-derives) lists every trait you can derive.

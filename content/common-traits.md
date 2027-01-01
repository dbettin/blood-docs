---
title: Common traits
description: Eq, Ord, Hash, Show and Default give a type ==, sorting, map keys, printing and a starting value, and @derive writes all five for you.
---

A handful of traits from `std` decide what you can do with a value: compare it with `==`, sort it, use it as a `Map` key, put it in a string, or start from an empty one. Most types get them from one `@derive` line above the type. You write an `impl` only when the derived behavior is wrong for your type.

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

| Trait | Gives you | Method to write by hand |
|---|---|---|
| `Eq` | `==` and `!=` | `fn eq(a: Self, b: Self) -> bool` |
| `Ord` | `<`, `<=`, `>`, `>=`, `cmp`, `sort`, `std.num.min` and `max` | `fn cmp(a: Self, b: Self) -> Ordering` and `fn unordered(v: Self) -> bool` |
| `Hash` | `Map` keys and `Set` items, together with `Eq` | `fn hash(v: Self) -> u64` |
| `Show` | `"$x"` and `std.text.show(x)` | `fn show(x: Self, mut s: str)` |
| `Default` | `std.Default.default()` | `fn default() -> Self` |

You can use all five without a `std.` prefix. `Clone` and `Copy` work differently: the compiler decides them from a type's fields, as [Clone and Copy](#clone-and-copy) explains.

If a type lacks a trait you use, the compiler refuses the code with `trait_impl`, as in "no impl of `std.Eq` for `Point`". Add the trait to the type's `@derive` list.

## Eq

A derived `Eq` compares every field with its own `==`. Write it yourself when two values should count as equal even though some field differs, such as a tag compared without case:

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

Floats follow IEEE rules: `NaN == NaN` is false, and `0.0 == -0.0` is true.

## Ord

A derived `Ord` compares fields in the order you declared them, and the first one that differs decides. That's why `Version` above puts `major` before `minor`. Enums compare by variant first, in declaration order, then by the variant's fields.

`cmp` returns an `Ordering`: `.Less`, `.Equal` or `.Greater`. Every number, `str` and `bool` has it:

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

A hand-written `Ord` needs two methods. `cmp` orders two values. `unordered` returns true for values with no place in the order, the way a float NaN has none. For most types it returns `false`. Without it, the `impl` is refused with `type_mismatch`: "impl is missing required method `unordered`".

This `Score` sorts highest first:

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

To sort one list a different way without changing the type, pass a closure to `sort_by` instead, as [Common types](common-types#ordering) shows.

## Hash

`Map` and `Set` need `Hash` and `Eq` on their keys. A derived `Hash` mixes the hash of every field. A key type without it is refused with `trait_impl`: "no impl of `std.Hash`".

If you write `Eq` by hand, write `Hash` to match. Two values that are `==` must hash the same, or a `Map` will miss keys it holds. `Tag` from the `Eq` section ignores case, so its hash has to ignore case too:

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

`std.hash.fnv1a` hashes bytes, and a `str` passes as bytes. For a key that is one integer, `std.hash.mix64(n)` spreads its bits out.

`Map` and `Set` use `Hash` without a random seed. Someone who picks the keys can make lookups slow. For keys from users or the network, use [`std.SecureMap`](types#securemap).

## Show

`Show` turns a value into text for people. String interpolation calls it for every `$x`, and `std.text.show(x)` returns the text on its own.

A derived `Show` prints a struct as `Name { field: value }` and an enum as `Level.Warn`. Strings inside come out without quotes. Write your own when you want a different format:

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

`show` appends to the string it gets rather than returning a new one. When interpolation prints several values, they all go into one buffer.

To change how one field prints under a derived `Show`, such as hiding a password, mark the field with `@std.Show(show: f)`. [Derive](derive#defaults-and-printing) has the example.

Blood has one printing trait. There's no separate debug format and no `{:>8}` format specs. For padding, decimals and hex, use the [`std.text` functions](strings#formatting-numbers).

## Default

`std.Default.default()` returns a type's starting value: `0`, `false`, `""`, an empty `Vec` or `Map`, or `.None`. The type comes from where the value goes, such as the `let` annotation.

A derived `Default` uses each field's own default. If the struct gives a field a value with `=`, that value wins:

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

An enum has no obvious first value. Mark one variant with `@std.Default(default)`, as [Derive](derive#defaults-and-printing) shows.

Inside a generic function with the bound `T: Default`, write `T.default()`. [Generics and traits](generics-traits#the-standard-traits) explains when you need the longer `std.Default.default<T>()`.

## Clone and Copy

Every type whose fields can all be cloned has `.clone()`, with no derive. It makes a deep copy, including the heap memory of a `str`, `Vec` or `Map`:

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

Writing `@derive(Clone)` is refused with `derive_attr`. [Linear](linear-types) values, mutable references and closures have no `clone`.

`@derive(Copy)` makes a small type copy bit for bit, like a number does. Passing it to a `move` parameter copies it, and you can keep using the original. Without `Copy`, the second `shift(a)` below is refused with `use_after_move`:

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

Every field of a `Copy` type has to be `Copy` too. A `str` field can't be: `@derive(Copy)` on a struct with one is refused with `invalid_copy`.

[Ownership](ownership#copy-affine-and-linear-types) explains what happens to a value without `Copy` when you assign or pass it.

## Names of enum variants

`@derive(std.Enum)` on an enum without fields gives it `name()`, which returns the variant's name in `snake_case`, and `from_name`, which reads one back:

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

`Show` prints `Color.DarkGreen`. Use `name()` when you want the short form for a config file or a command-line flag. [Derive](derive#names-for-enum-variants) has the other naming options.

## Conversions

Blood has no `From`, `Into` or `TryFrom` traits. Each conversion is a function or method with a name that says what it does. [Conversions](conversions) covers them all, with what to use for each of Rust's conversion traits. The common ones:

| From | To | Call |
|---|---|---|
| A number | Another number type | `n.to_u8()`, `n.to_i64()`, `n.to_f64()` |
| A number | Text | `"$n"` or `s.push_u64(n)` |
| Text | A number | `std.text.parse_u64(s)?`, `std.text.parse_i64(s)?`, `std.num.parse_f64(s)?` |
| Any `Show` type | Text | `std.text.show(x)` |
| Bytes | Text | `std.text.from_utf8(v)?` |
| Text | Bytes | pass the `str` where a `[u8]` is wanted |
| An enum | Text and back | `x.name()` and `T.from_name(s)` |
| A struct | JSON and back | `@derive(std.Json)`, then `std.json.encode` and `decode` |

Integer conversions keep the low bits and never fail. For your own types, write a function such as `Celsius.from_fahrenheit(f)`, or your own trait, as [Conversions](conversions#generic-conversions) shows.

## Other traits

| Trait | What it's for | Where |
|---|---|---|
| `std.Iter<T>` | Lets `for` walk your type | [Iterators](iterators) |
| `std.Json` | JSON encoding and decoding | [JSON](json) |
| `std.Draw` | Random values for property tests | [Property testing](property-testing) |
| `Storable`, `Portable`, `Discard` and the other markers | What a type can do, decided from its fields | [Generics and traits](generics-traits#structural-markers) |

[Derive](derive#available-derives) lists every trait you can derive, and [Generics and traits](generics-traits#traits) shows how to write a trait of your own.

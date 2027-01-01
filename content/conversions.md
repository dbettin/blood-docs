---
title: Conversions
description: Blood has no From or Into. Each conversion is a method or function that names what it turns the value into, such as n.to_u8() or std.num.parse_u8(s).
---

Blood has no `From`, `Into`, `TryFrom` or `FromStr` traits, and no `as` casts. To convert a value, you call a method or function whose name says what comes out: `n.to_u8()`, `std.num.parse_u8(s)`, `std.text.show(x)`. A conversion that can go wrong declares it in a `fails` row, and you handle it with `?` or `catch` like any other error.

```blood
test "a few conversions" {
    let n: i64 = 300
    assert n.to_f64() == 300.0
    assert "$n" == "300"
    assert std.num.parse_i64("-12")? == -12
    let bytes: Vec<u8> = [104, 105]
    assert Vec.into_str(move bytes)? == "hi"
}
```

## Numbers

Every number type has `to_u8`, `to_i64`, `to_f64` and the rest, one method for each target type. A conversion to a wider type keeps the value. A conversion to a narrower integer keeps the low bits and never fails, so `300` becomes `44` as a `u8`. A float turned into an integer drops the fraction and stops at the type's smallest or largest value. NaN becomes 0.

```blood
test "number conversions" {
    let small: u8 = 200
    assert small.to_u64() == 200
    let big: u64 = 300
    assert big.to_u8() == 44
    let neg: i64 = -1
    assert neg.to_u8() == 255
    let f: f64 = 1e10
    assert f.to_i32() == 2147483647
}
```

In Rust, `u8::try_from(300u64)` returns an error instead of wrapping. Blood has no checked version of `to_u8`. Compare with the type's `MAX` first, or clamp the value:

```blood
pub fn to_u8_checked(n: u64) -> Option<u8> {
    if n <= std.u8.MAX.to_u64() { .Some(n.to_u8()) } else { .None }
}

test "checked narrowing" {
    assert to_u8_checked(200) == .Some(200)
    assert to_u8_checked(300) == .None
    assert std.num.clamp(300u64, 0, 255).to_u8() == 255
}
```

[Basics](basics#conversions) has the rules for each kind of number.

## Text to numbers

`std.num` has a parser for every number type, plus `parse_bool`. Each one fails with `std.Malformed` when the text isn't a number, and the integer parsers fail with `std.Overflow` when the number doesn't fit. `parse_u8("300")` fails with `std.Overflow`, which is the checked narrowing that `to_u8` doesn't do:

```blood
test "parse" {
    assert std.num.parse_u8("255")? == 255
    assert std.num.parse_i32("-7")? == -7
    assert std.num.parse_f64("2.5")? == 2.5
    assert std.num.parse_bool("true")?
    assert std.num.parse_u64_radix("ff", 16)? == 255

    let r = std.num.parse_u8("300") catch { std.Overflow => 0, std.Malformed { .. } => 1 }
    assert r == 0
}
```

`parse_u64` and `parse_i64` are also in `std.text`, so you can call them as methods: `"42".parse_u64()`. The parsers don't skip spaces, and `parse_bool` takes only `true` and `false`. [Strings](strings#parsing-numbers) shows how to read the error's position.

## Values to text

Any type with [`Show`](common-traits#show) turns into text through interpolation, `"$x"`, or `std.text.show(x)`, which returns the same text. These do what `to_string()` and `format!` do in Rust. Writing `n.to_string()` is refused with `dot_call`: "no method `.to_string` on `u64`".

For fixed decimals, padding and hex, use the `std.text` functions that [Strings](strings#formatting-numbers) lists.

## Text and bytes

| From | To | Call |
|---|---|---|
| `str` | `[u8]` | Pass the `str` where a `[u8]` is wanted. Nothing is copied. |
| `Vec<u8>` you own | `str` | `Vec.into_str(move v)?`, which doesn't copy |
| `[u8]` you borrow | `str` | `std.text.from_utf8_slice(b)?`, which copies |
| Bytes that may not be UTF-8 | `str` | `std.text.from_utf8_lossy(b)`, which puts U+FFFD in place of bad bytes |
| `str` | `std.bytes.Bytes` | `std.text.into_bytes(move s)` |
| `std.text.Char` or `u32` | `str` | `std.text.from_scalar(c)` |

The ones that check UTF-8 fail with `std.Malformed`. [Text and bytes](text-bytes#utf-8) has examples.

## Borrowed and owned

A `view T` or a slice borrows from a value that someone else owns. To get an owned copy, call `.to_owned()` on a `view`, or `.to_vec()` on a slice. `.clone()` copies a value you own. [Strings](strings#compared-with-rust) shows how this works for text.

## Accepting several types

Rust uses `AsRef<[u8]>` or `AsRef<str>` to let one function take a `String`, a `&str` or a `Vec<u8>`. In Blood, a slice parameter does this with no trait. A `[u8]` parameter takes a `str`, a `Vec<u8>`, a byte array or a `std.bytes.Bytes`, and lends it without a copy. A `[T]` parameter takes a `Vec<T>` or an array:

```blood
pub fn checksum(data: [u8]) -> u64 {
    let total: u64 = 0
    for b in data { total += b.to_u64() }
    total
}

pub fn count<T>(xs: [T]) -> u64 { xs.len() }

test "one parameter, many types" {
    let v: Vec<u8> = [97, 98]
    let buf = std.bytes.Bytes.new()
    buf.push_str("ab")
    assert checksum("ab") == 195
    assert checksum(v) == 195
    assert checksum(b"ab") == 195
    assert checksum(buf) == 195

    let names: Vec<str> = ["ann", "bo"]
    let sizes: [u64; 3] = [1, 2, 3]
    assert count(names) == 2 && count(sizes) == 3
}
```

For text, a plain `str` parameter takes both a `str` and a `view str`. A value whose type is `view Vec<u8>` or `view Bytes` needs `.view_of()` first, as [Text and bytes](text-bytes#text-and-byte-types) shows.

## Borrowed or owned

Rust's `Cow<str>` holds either borrowed text or an owned `String`. A function returns it when it usually hands back its input unchanged and only sometimes builds new text. Blood has no `Cow` type. It has no hidden copy-on-write either, so every copy in a program is one you asked for (`blood guide ownership` says this under "Zero-RC buffers").

To return the input when nothing changes, write the enum yourself. It holds a `view str` or a `str`:

```blood
pub enum Text {
    Borrowed(view str),
    Owned(str),
}

pub fn Text.get(t: Text) -> view str {
    match t { .Borrowed(s) => s, .Owned(s) => s }
}

pub fn escape(s: str) -> Text {
    if !s.contains("<") && !s.contains("&") { return .Borrowed(s) }
    let amp = s.replace("&", "&amp;")
    .Owned(amp.replace("<", "&lt;"))
}

test "copy only when something changes" {
    let plain = escape("hello")
    assert plain is .Borrowed(_)
    assert plain.get() == "hello"

    let html = escape("a<b")
    assert html is .Owned(_)
    assert html.get() == "a&lt;b"
}
```

A `.Borrowed` value can't outlive the text it points into, as with Rust's `Cow<'a, str>`. A function that builds a string locally and returns `escape` of it is refused with `view_escapes`. To keep the result, call `.get().to_owned()`.

Often the enum isn't worth it, and returning a plain `str` is enough. A `str` of up to 23 bytes doesn't allocate, and the copy costs little for short text.

## Your own types

For your own types, write a function on the type that names the conversion: `Celsius.from_fahrenheit(f)`, `Point.parse(s)`, or a [constructor](methods#constructors) such as `User.new(name)`. If the conversion can be refused, give it a `fails` row.

A [refinement type](refinement-contracts#refinement-types) is a number with a rule, such as `Port` below. It does what `TryFrom` does in Rust. `Port.check(x)` returns `.Some` when `x` meets the rule and `.None` when it doesn't. `Port(x)` stops the program if `x` breaks the rule. A `Port` passes as a plain `u64` with no call:

```blood
pub type Port = u64 where self > 0 && self < 65536

test "refinement types convert both ways" {
    assert Port.check(8080) is .Some(_)
    assert Port.check(70000) is .None
    let p = Port(443)
    let raw: u64 = p
    assert raw == 443
}
```

## Generic conversions

Rust's `Into<T>` lets a function accept anything that converts to `T`. In Blood, you write that trait yourself and implement it for each type the function should take, built-in types included:

```blood
pub trait Meters {
    fn meters(x: Self) -> f64;
}

pub struct Feet { n: f64 }

impl Meters for Feet { fn meters(x: Self) -> f64 { x.n * 0.3048 } }
impl Meters for f64 { fn meters(x: Self) -> f64 { x } }

pub fn total<T: Meters>(xs: [T]) -> f64 {
    let t: f64 = 0.0
    for x in xs { t += x.meters() }
    t
}

test "one trait, two types" {
    let runs: Vec<Feet> = [Feet { n: 100.0 }, Feet { n: 100.0 }]
    assert total(runs) > 60.9 && total(runs) < 61.0
    let laps: Vec<f64> = [400.0, 400.0]
    assert total(laps) == 800.0
}
```

A trait function without a `Self` argument works like `FromStr`. A generic function calls it as `T.parse(s)`, and the type comes from where the result goes:

```blood
pub trait Parse {
    fn parse(s: str) -> Self fails { std.Malformed, std.Overflow };
}

pub struct Point { x: i64, y: i64 }

impl Parse for Point {
    fn parse(s: str) -> Self fails { std.Malformed, std.Overflow } {
        let at = s.find(",") catch { NotFound => fail std.Malformed { at: s.len() } }
        Point { x: std.text.parse_i64(s[0..at].trim())?, y: std.text.parse_i64(s[at + 1..].trim())? }
    }
}

pub fn parse_all<T: Parse>(lines: [str]) -> Vec<T> fails { std.Malformed, std.Overflow } {
    let out: Vec<T> = []
    for l in lines { out.push(T.parse(l)?) }
    out
}

test "parse through a trait" {
    let lines: Vec<str> = ["1, 2", "-3,4"]
    let points: Vec<Point> = parse_all(lines)?
    assert points[1].x == -3 && points[1].y == 4
}
```

Every `impl` of a trait method has to declare the same `fails` row as the trait.

## Compared with Rust

| Rust | Blood |
|---|---|
| `x as u8` | `x.to_u8()`, which also wraps |
| `u8::try_from(n)?` | Compare with `std.u8.MAX`, or `std.num.parse_u8(s)?` for text |
| `From` / `Into` | A named function such as `Celsius.from_fahrenheit(f)`, or your own trait |
| `TryFrom` | A function with a `fails` row, or a refinement type's `check` |
| `FromStr` and `s.parse::<T>()` | `std.num.parse_u64(s)` and the other parsers, `T.from_name(s)` for an enum, `std.json.decode<T>(s)` for JSON |
| `ToString` and `format!` | `"$x"` or `std.text.show(x)` |
| `AsRef<[u8]>` | A `[u8]` parameter: `str`, `Vec<u8>`, byte arrays and `Bytes` all pass to it |
| `AsRef<[T]>` | A `[T]` parameter: `Vec<T>` and arrays pass to it |
| `Cow<str>` | An enum with a `view str` variant and a `str` variant, or a plain `str` |
| `to_owned()` and `Clone` | `.to_owned()` on a view, `.clone()` on a value you own |

Enum names, JSON and the traits you can derive are on [Common traits](common-traits#names-of-enum-variants) and [JSON](json).

---
title: Conversions
description: Blood has no From, Into or as. Each conversion is a function whose name says what comes out, such as n.to_u8() or std.num.parse_u8(s).
---

Blood has no `From`, `Into`, `TryFrom` or `FromStr` traits, and no `as` casts. You call a function whose name says what you get: `n.to_u8()`, `std.num.parse_u8(s)`, `std.text.show(x)`. A conversion that can fail has a `fails` row, and you handle it with `?` or `catch`.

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

Every number type has a `to_` method for every other: `to_u8`, `to_i64`, `to_f64` and so on. Going to a narrower integer keeps the low bits and never fails: `300` becomes `44` as a `u8`. A float going to an integer drops the fraction and stops at the type's limits. NaN becomes 0.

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

Rust's `u8::try_from(300u64)` returns an error. Blood has no checked `to_u8`. Compare with the type's `MAX`, or clamp:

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

## Text to numbers

`std.num` has a parser for every number type, and `parse_bool`. They fail with `std.Malformed` on text that isn't a number, and the integer ones fail with `std.Overflow` on a number too big for the type. That makes `parse_u8("300")` the checked narrowing that `to_u8` doesn't do:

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

`parse_u64` and `parse_i64` are also methods on `str`: `"42".parse_u64()`. None of them skip spaces, and `parse_bool` takes only `true` and `false`.

## Values to text

`"$x"` and `std.text.show(x)` turn any [`Show`](generics-traits#show) type into text. They're Blood's `to_string()` and `format!`. `n.to_string()` is refused with `dot_call`. For decimals, padding and hex, see [Strings](strings#formatting-numbers).

## Text and bytes

| From | To | Call |
|---|---|---|
| `str` | `[u8]` | Pass it where a `[u8]` is wanted. Nothing is copied |
| `Vec<u8>` you own | `str` | `Vec.into_str(move v)?`, no copy |
| `[u8]` you borrow | `str` | `std.text.from_utf8_slice(b)?`, which copies |
| Bytes that may not be UTF-8 | `str` | `std.text.from_utf8_lossy(b)`, with U+FFFD for bad bytes |
| `str` | `std.bytes.Bytes` | `std.text.into_bytes(move s)` |
| `std.text.Char` | `str` | `std.text.from_scalar(c)` |

The ones that check UTF-8 fail with `std.Malformed`. [Strings](strings#utf-8) has examples.

## Borrowed and owned

To own something you're borrowing, call `.to_owned()` on a `view`, or `.to_vec()` on a slice. `.clone()` copies something you already own. [Strings](strings#views) shows how this works for `view str`.

## Accepting several types

Rust uses `AsRef<[u8]>` so one function takes a `String`, a `&str` or a `Vec<u8>`. Blood needs no trait for that. A `[u8]` parameter takes a `str`, a `Vec<u8>`, a byte array or a `Bytes` without copying, and a `[T]` parameter takes a `Vec<T>` or an array:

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

A `str` parameter takes a `str` or a `view str`. A value whose type is `view Vec<u8>` or `view Bytes` needs `.view_of()` first, as [Strings](strings#text-and-byte-types) shows.

## Borrowed or owned

Rust's `Cow<str>` is borrowed text or an owned `String`. You return one when a function usually gives back its input unchanged and only sometimes builds new text. Blood has no `Cow` and no hidden copy-on-write. Every copy is one you asked for.

When that first case is common, write the enum yourself:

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

A `.Borrowed` value can't outlive the text it points into. Returning `escape` of a local string is refused with `view_escapes`, and `.get().to_owned()` keeps the result. For short text a plain `str` is usually enough, since up to 23 bytes don't allocate.

## Your own types

Give the type a function that names the conversion, such as `Celsius.from_fahrenheit(f)` or `Point.parse(s)`, or a [constructor](methods#constructors). Give it a `fails` row if it can refuse the input.

A [refinement type](refinement-contracts#refinement-types) does the job of `TryFrom` for a number with a rule. `Port.check(x)` returns `.None` when `x` breaks the rule, and `Port(x)` stops the program. A `Port` passes as a plain `u64` with no call:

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

For what Rust does with `Into<T>`, write the trait yourself and implement it for each type the function should take, built-in ones included:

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

A trait function with no `Self` argument works like `FromStr`. Generic code calls it as `T.parse(s)`, and the type comes from where the result goes:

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

Every `impl` repeats the trait's `fails` row.

## Compared with Rust

| Rust | Blood |
|---|---|
| `x as u8` | `x.to_u8()`, which also wraps |
| `u8::try_from(n)?` | A check against `std.u8.MAX`, or `std.num.parse_u8(s)?` for text |
| `From`, `Into` | A named function such as `Celsius.from_fahrenheit(f)`, or your own trait |
| `TryFrom` | A function with a `fails` row, or a refinement type's `check` |
| `FromStr`, `s.parse::<T>()` | `std.num.parse_u64(s)` and the others, `T.from_name(s)` for an enum, `std.json.decode<T>(s)` for JSON |
| `ToString`, `format!` | `"$x"` or `std.text.show(x)` |
| `AsRef<[u8]>` | A `[u8]` parameter |
| `AsRef<[T]>` | A `[T]` parameter |
| `Cow<str>` | An enum with a `view str` and a `str` variant, or a plain `str` |
| `to_owned()`, `Clone` | `.to_owned()` on a view, `.clone()` on a value you own |

Enum names and JSON are on [Generics and traits](generics-traits#names-of-enum-variants) and [JSON](json).

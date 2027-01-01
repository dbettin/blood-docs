---
title: Types
description: Blood has structs and enums. Where other languages use null, it uses Option.
---

You define your own types in Blood with `struct` and `enum`.

## Structs

```blood
pub struct Row {
    name: str
    n: u64 = 0
    tag: str = "none"
}

test "building structs" {
    let a = Row { name: "first" }
    assert a.n == 0 && a.tag == "none"

    let b = Row { n: 6, ..a }
    assert b.name == "first" && b.n == 6

    let name = "short"
    let c = Row { name, n: 1 }
    assert c.name == "short"
}
```

A literal can leave out any field that has a default. `..a` fills in the rest from `a`, moving out any of those fields that aren't `Copy`. `Row { name }` is short for `Row { name: name }`. Separate fields with newlines or commas.

A struct can't contain itself directly, so break the cycle with a `Vec` or a `Box`. Wrapping the field in `Option` doesn't break it, because an `Option<Row>` still holds a whole `Row`.

## Enums

An enum's variants can carry data, in three shapes:

```blood
pub enum Event {
    Tick(u64)                          // positional
    Key { code: u32, shift: bool }     // named fields
    Quit                               // no data
}

pub fn describe(e: Event) -> str {
    match e {
        .Tick(n) => "tick $n"
        .Key { code, shift } => if shift { "KEY $code" } else { "key $code" }
        .Quit => "quit"
    }
}

test "enums" {
    assert describe(.Tick(3)) == "tick 3"
    assert describe(Event.Key { code: 65, shift: true }) == "KEY 65"
    assert describe(.Quit) == "quit"
}
```

Write `Event.Tick(3)`. Where the type is already known, `.Tick(3)` is enough. A variant with a single named field is written positionally too, so `Option.Some { value: x }` is spelled `.Some(x)`.

> [!NOTE]
> Bare `Some(x)` and `Ok(x)` aren't values. Write `.Some(x)` when the type is known, or `Option.Some(x)` when it isn't. In patterns, both forms work.

Enums can be recursive. In this `Expr`, an `Add` holds two more `Expr` values. Each of those nested values has a single owner. `.clone()` copies the whole tree without using the stack.

```blood
pub enum Expr {
    Num(i64)
    Add { a: Expr, b: Expr }
}

pub fn eval(e: Expr) -> i64 {
    match e {
        .Num(n) => n
        .Add { a, b } => eval(a) + eval(b)
    }
}

test "recursive enum" {
    let e = Expr.Add { a: .Num(2), b: .Add { a: .Num(3), b: .Num(4) } }
    assert eval(e) == 9
}
```

### Use an enum for exclusive states

With two `bool` fields, a door can be both open and locked:

```blood show
@derive(Copy) pub struct Door { pub open: bool, pub locked: bool }
```

An enum can only be one variant at a time, so that combination can't exist and no code has to check for it:

```blood show
@derive(Copy) pub enum Door { Open, Closed, Locked }
```

## Option and Result

```blood
pub fn first_word(s: str) -> Option<str> {
    let words = s.split(" ")
    if words.len() == 0 || words[0] == "" { return .None }
    .Some(words[0].clone())
}

test "option" {
    assert first_word("hello there") is .Some("hello")
    assert first_word("") is .None
    assert (first_word("") ?? "anon") == "anon"
}
```

`Result<T, E>` holds `.Ok(value)` or `.Err(error)`. Most Blood functions don't return one, though; they [declare `fails { E }`](errors) instead. When you want the outcome of a call as a value, `try f()` turns it into a `Result`.

Common methods are `is_some`, `is_none`, `unwrap_or` and `map`, plus `ok` and `err` on a `Result`. `??` gives a default for `.None`. [No null](common-types#no-null) covers struct fields, JSON and what the compiler refuses.

## Tuples

```blood
pub fn min_max(a: u64, b: u64) -> (u64, u64) {
    if a < b { (a, b) } else { (b, a) }
}

test "tuples" {
    let p = min_max(9, 2)
    assert p.0 == 2 && p.1 == 9
    let (lo, hi) = min_max(1, 5)
    assert lo + hi == 6
}
```

## Arrays, slices and Vec

| Type | What it is |
|---|---|
| `[T; N]` | A fixed-size array stored inline |
| `[T]` | A slice: a borrowed view of some elements |
| `Vec<T>` | A growable list that owns its elements |

```blood
pub fn sum(xs: [u64]) -> u64 {
    let total: u64 = 0
    for x in xs { total += x }
    total
}

test "arrays, vecs and slices" {
    let fixed: [u64; 3] = [1, 2, 3]
    let v: Vec<u64> = [4, 5, 6]
    v.push(7)
    assert sum(fixed) == 6
    assert sum(v) == 22
    assert sum(v[1..3]) == 11
    assert sum(v[2..]) == 13
}
```

Arrays, `Vec`s, `str` and byte buffers all pass to a slice parameter directly. `v[i]` borrows the element and stops the program with a trap if `i` is out of range. `v.get_view(i)` returns an `Option` instead. `[]` is an empty `Vec`, `Map` or `Set`, depending on the expected type.

0.0.26 has one exception. A borrowed `view Vec<T>` or `view Bytes` (the `v` in `vs.get_view(0) is .Some(v)`, for example) can't be passed directly to a function that takes `[T]`; the compiler refuses the call with `type_mismatch`. Pass `v.view_of()` instead. The 0.0.20 release notes planned to allow direct passing in 0.0.21, but it didn't land.

## Map and Set

```blood
test "map and set" {
    let ages: Map<str, u64> = Map.new()
    ages.insert("ada", 36)
    ages.insert("alan", 41)
    assert ages.len() == 2
    assert ages.lookup("ada") is .Some(36)
    assert ages.lookup("grace") is .None

    let seen: Set<u64> = Set.new()
    assert seen.insert(4)
    assert !seen.insert(4)
}
```

`Map` keeps insertion order until you remove a key. If you need the order to survive removals, use `std.OrderedMap`.

> [!WARNING]
> `Map` and `Set` hash without a random seed. That makes them fast and their order repeatable, but someone who picks the keys can make lookups slow. For keys from users or the network, use [`std.SecureMap`](#securemap).

### SecureMap

`std.SecureMap<K, V>` hashes with SipHash-1-3 and a random key of its own. An attacker who doesn't know that key can't work out which keys collide. `std.SecureMap.new()` needs `std.sys.Random` for that key. In tests and compile-time code, use `with_key(key)` to give it a fixed key.

```blood
test "secure map for untrusted keys" {
    provide { std.sys.Random.Fixed } {
        let m: std.SecureMap<str, u64> = std.SecureMap.new()?
        m.insert("x-forwarded-for", 1)
        assert m.get_view_str("x-forwarded-for") is .Some(_)
    }
}
```

The `http` package never puts request headers in a map. It scans them in order. For HTTP/1.1 it accepts at most 32, unless you raise `http.ConnLimits.max_headers`.

## Converting numbers

There's no `as`. Call `x.to_u8()`, `x.to_i64()`, `x.to_f64()` and so on. An integer conversion never traps. A value that doesn't fit wraps around, so clamp it first if that matters.

```blood
test "conversions wrap" {
    let n: i64 = -4
    assert n.to_u64() == 18446744073709551612
    assert std.num.max(n, 0).to_u64() == 0
    let big: u64 = 300
    assert big.to_u8() == 44
    assert std.num.clamp(big, 0, 255).to_u8() == 255
}
```

Converting a float works differently: a value that doesn't fit stops at the integer type's smallest or largest value, and NaN becomes 0. [Conversions](conversions) covers the rest, including what Blood uses instead of Rust's `From` and `TryFrom`.

## Box

`Box<T>` puts one value on the heap with a single owner. On 64-bit targets the box itself is an 8-byte handle. You won't need one often, because `Vec` and recursive enums already cover most cases.

| Call | What it does |
|---|---|
| `Box.new(x)` | Makes a box. |
| `.view()` | Reads the value. |
| `.set(x)` | Replaces the value. |
| `.take()` | Moves the value out. |
| `.view_of()`, `.view_of_mut()` | Lend the box as a slice of one element. |

## Copy, affine and linear

Every type belongs to one of three kinds, and you choose the kind where you declare the type:

| Kind | Declared with | Behavior |
|---|---|---|
| Copy | `@derive(Copy)` | Copied bit for bit on assignment, like a number |
| Affine | nothing (the default) | Moves on assignment; `.clone()` makes a second copy |
| Linear | `linear struct` or `linear enum` | Must be consumed exactly once |

`.clone()` is built in for every type whose parts can be cloned, so you never derive it or write it yourself. [Linear types](linear-types) covers the third kind.

## Layout

`std.mem.size_of<T>()` and `std.mem.align_of<T>()` report a type's layout. `@align(N)` raises a type's alignment, `@repr(C)` gives it C's layout and `@derive(std.SoA)` stores each field in its own column. See [FFI](ffi) and [Performance](performance).

---
title: Strings
description: Blood's str is owned UTF-8 text. A view str borrows part of one, and a Bytes buffer holds bytes that aren't text yet.
---

Text in Blood is a `str`. It owns its bytes, and they're always valid UTF-8. A `str` of up to 23 bytes is stored inline and never allocates. Most of what you do with one is a method call, and `s.trim()` is the same function as `std.text.trim(s)`.

```blood
test "a first look" {
    let s = "  Hello, Blood  "
    let t = s.trim()
    assert t == "Hello, Blood"
    assert t.len() == 12
    assert t.upper() == "HELLO, BLOOD"
    assert t.split(", ")[1] == "Blood"
}
```

`len()` counts bytes: `"héllo".len()` is 6. [Unicode](unicode#length) shows how to count characters.

## Writing strings

`$name` or `${expr}` inside a literal inserts a value through its [`Show`](generics-traits#show). `$$` is a dollar sign. [Basics](basics#strings) lists raw strings, block strings and escapes.

```blood
test "interpolation" {
    let name = "Ada"
    let items: Vec<u64> = [3, 4]
    assert "$name has ${items.len()} items" == "Ada has 2 items"
    assert "price: $$5" == "price: $5"
}
```

## Building a string

Strings have no `+`. The compiler refuses `a + b` with `invalid_operator`. Interpolate, or `push` onto a string you own:

```blood
test "push" {
    let s = "total:"
    s.push(" ")
    s.push_u64(1200)
    s.push_char(std.text.Char('!'))
    assert s == "total: 1200!"
}
```

`push_char` takes a `std.text.Char`, a `u32` that has to be a valid Unicode scalar. A character literal such as `'!'` is a plain `u32`. Wrap it in `std.text.Char(...)`, which checks it.

```blood
test "join and repeat" {
    let parts: Vec<str> = ["red", "green", "blue"]
    assert std.text.join(parts, ", ") == "red, green, blue"
    assert "ab".repeat(3) == "ababab"
}
```

For long output, start with `std.text.with_capacity(n)`, or build into a [`Bytes` buffer](#building-text-fast).

## Formatting numbers

Interpolation prints integers in decimal and floats as the shortest text that reads back as the same number. For anything else, use the `std.text` functions:

```blood
test "number formats" {
    let pi: f64 = 3.14159
    assert "$pi" == "3.14159"
    assert std.text.fmt_f64_fixed(pi, 2) == "3.14"
    assert std.text.fmt_hex_u64(255, 4) == "00ff"

    let row = ""
    row.push_pad_end("apples", 8, std.text.Char('.'))
    row.push_u64_pad_start(42, 5, std.text.Char(' '))
    assert row == "apples..   42"
}
```

`std.text.fmt_quoted(s)` puts text in double quotes and escapes what's inside, which is handy in error messages.

## Comparing

`==` compares bytes. `<` and `cmp` order strings byte by byte. Every uppercase ASCII letter comes before every lowercase one:

```blood
test "compare" {
    assert "apple" < "banana"
    assert "Zebra" < "apple"
    assert "apple".cmp("apricot") == .Less
    assert "Blood".eq_ignore_ascii_case("BLOOD")
}
```

[Unicode](unicode#comparing-and-sorting) covers accents and case in other scripts.

## Searching

```blood
test "search" {
    let s = "key = value = more"
    assert s.contains("value")
    assert s.starts_with("key") && s.ends_with("more")
    assert s.count(" = ") == 2
    assert s.find("=")? == 4
    assert s.rfind("=")? == 12
    assert (s.find("#") ?? s.len()) == 18
}
```

`find` and `rfind` return a byte offset, and fail with `std.NotFound` when the text isn't there. `?` passes that on and `??` picks a value instead. For patterns, use the [`regex` package](text-formats#matching-with-regex).

## Splitting

```blood
test "split" {
    assert "a,b,,c".split(",").len() == 4
    assert "a-b-c-d".splitn("-", 2)[1] == "b-c-d"
    assert "  one  two ".split_whitespace().len() == 2
    assert "first\r\nsecond\n".lines().len() == 2

    let kv = "port=8080=x".split_once("=")?
    assert kv.before == "port" && kv.after == "8080=x"
    assert "photo.tar.gz".rsplit_once(".")?.after == "gz"
}
```

`split` keeps empty pieces. Each piece is a new `str`. `split_views` and `lines_views` return [views](#views) into the original and copy nothing.

## Changing text

These return a new string and leave the original alone:

```blood
test "change" {
    let s = "xxHello, Bloodxx"
    assert s.trim_matches("x") == "Hello, Blood"
    assert s.replace("xx", "") == "Hello, Blood"
    assert "  pad ".trim_start() == "pad "
    assert "v1.2".strip_prefix("v")? == "1.2"
    assert "ÉCOLE".lower() == "école"
    assert "MiXeD.TXT".ascii_lower_str() == "mixed.txt"
}
```

`upper` and `lower` handle letters in any script. `ascii_lower_str` and `ascii_upper_str` touch only `A` to `Z`, which is what you want for file extensions and header names. `strip_prefix` fails with `std.NotFound` when the prefix isn't there. [Unicode](unicode#case) lists where `upper` differs from full Unicode rules, such as `ß`.

## Parsing numbers

```blood
test "parse" {
    assert std.text.parse_u64("8080")? == 8080
    assert std.text.parse_i64("-12")? == -12
    assert std.num.parse_f64("2.5")? == 2.5

    let port = std.text.parse_u64("80a") catch {
        std.Malformed { at } => 1000 + at,
        std.Overflow => 0,
    }
    assert port == 1002
}
```

A parser fails with `std.Malformed`, whose `at` is the offset of the first byte that isn't a digit, or with `std.Overflow`. It doesn't skip spaces. [Conversions](conversions#text-to-numbers) lists the parsers for the other number types.

## Characters and bytes

`s.chars()` walks the Unicode scalars. `s.byte(i)` reads one byte, and a character literal such as `'h'` is that byte's number:

```blood
test "chars and bytes" {
    let s = "héllo"
    assert s.char_count() == 5
    assert s.byte(0) == 'h'

    let vowels: u64 = 0
    for c in s.chars() {
        if c == 'e' || c == 'o' || c == 'é' { vowels += 1 }
    }
    assert vowels == 2
}
```

`s[i]` isn't allowed, and the compiler refuses it with `type_mismatch`. [Unicode](unicode#iterating) covers graphemes, which is what a reader sees as one character.

## Slicing text

`s[a..b]` borrows bytes `a` to `b` without copying. If `a` or `b` lands inside a multi-byte character, the program stops. `s.is_char_boundary(i)` and `s.floor_char_boundary(i)` find a safe place to cut, as [Unicode](unicode#slicing) shows.

```blood
pub fn extension(name: str) -> view str {
    let dot = name.find(".") ?? name.len()
    name[dot..]
}

test "slices" {
    assert extension("photo.jpg") == ".jpg"
    let owned: str = extension("notes.txt").to_owned()
    assert owned == ".txt"
}
```

A function can't return part of a `str` that `??`, `if` or `match` picked, as in `rest(o ?? "")`. Slice inside each branch:

```blood
pub fn rest(s: str) -> view str { s[1..] }

pub fn rest_or_empty(o: Option<str>) -> view str {
    match o { .Some(s) => rest(s), .None => "" }
}

test "slice inside each branch" {
    assert rest_or_empty(.Some("#tag")) == "tag"
    assert rest_or_empty(.None) == ""
}
```

## Views

A `view str` is text you're borrowing from a `str` someone else owns. A slice is one, and so is anything a function returns as `-> view str`. Reading through a view costs nothing. The compiler tracks which string each view points into, and while you still use the view, you can't change or move that string. Changing it is refused with `live_view`.

You'll write `view str` in three places:

| Where | Example |
|---|---|
| A return type, for part of an argument | `fn first_word(s: str) -> view str` |
| A struct field that borrows | `struct Words { text: view str, pos: u64 }` |
| A list of pieces of one string | `Vec<view str>`, which `split_views` returns |

A parameter doesn't need it. A plain `s: str` parameter already borrows the caller's string, and the function can read it but not keep it. Storing `s` in a field is refused with `moved_read_param`. Write `move s: str` to take the string over, or store `s.clone()`.

When a function returns a view of one of two arguments, `from { a }` says which one. The caller's other argument stays free. [Ownership](ownership#where-views-come-from) explains `from`, and [References](references) covers views in struct fields.

### Owned copies

A view can't outlive the string it points into. To keep the text, such as in a field or a `Vec<str>`, make an owned copy:

```blood
pub fn first_word(s: str) -> view str {
    let end = s.find(" ") ?? s.len()
    s[0..end]
}

pub struct Label { text: str }

test "borrowed and owned text" {
    let line = "hello world"
    let w = first_word(line)
    assert w == "hello"
    let label = Label { text: w.to_owned() }
    let copy = label.text.clone()
    copy.push("!")
    assert label.text == "hello" && copy == "hello!"
}
```

| You have | Owned copy |
|---|---|
| A `str` | `s.clone()` |
| A value whose type is `view str` | `v.to_owned()`. `v.clone()` copies only the borrow, and putting it in a `str` field is refused with `type_mismatch` |
| A slice expression, `s[a..b]` | `s[a..b].clone()` or `.to_owned()` |

Putting a view in a `str` field without the copy is refused with `type_mismatch`, or with `view_escapes` when the string it points into is a local that goes away.

## Compared with Rust

Blood's `str` is Rust's `String`, and `view str` is `&str`. The difference is in parameters: a Blood `str` parameter borrows, the way a Rust `&str` parameter does.

| Rust | Blood |
|---|---|
| `String` | `str` |
| `&str` | `view str`, or a plain `str` parameter |
| `&mut String` | a `mut s: str` parameter |
| `String` passed by value | a `move s: str` parameter |
| `&'static str` | an ordinary `str` literal |
| `&s[1..3]` | `s[1..3]` |
| `s.to_string()`, `s.to_owned()` | `s.clone()`, or `.to_owned()` on a `view str` |
| `format!("{a}-{b}")`, `a + &b` | `"$a-$b"` |
| `s.as_bytes()` | pass `s` where a `[u8]` is wanted |
| `String::from_utf8(v)` | `Vec.into_str(move v)?` |
| `x.to_string()` for a number | `"$x"` or `std.text.show(x)` |

You never write a lifetime. Rust needs `'a` on `fn first_word<'a>(s: &'a str) -> &'a str`, while Blood works out from the body which argument the view points into. A short `str` doesn't allocate at all, where a Rust `String` always does once it holds text. [Conversions](conversions) covers what Blood does in place of `From`, `Into` and `FromStr`.

## Text and byte types

| Type | What it is |
|---|---|
| `str` | Owned UTF-8 text |
| `view str` | Borrowed text |
| `std.text.Char` | One Unicode scalar |
| `[u8]` | Borrowed bytes |
| `Vec<u8>` | Owned bytes |
| `std.bytes.Bytes` | A growable byte buffer for building output fast |
| `b"..."` | A fixed byte array, `[u8; N]` |

A `str`, a `Vec<u8>`, a byte array and a `Bytes` all pass to a `[u8]` parameter. A value whose type is `view Vec<u8>` or `view Bytes` doesn't, and is refused with `type_mismatch`. Call `.view_of()` on it:

```blood
pub fn count<T>(xs: [T]) -> u64 { xs.len() }

pub fn total(v: view Vec<u8>, b: view std.bytes.Bytes) -> u64 {
    count(v.view_of()) + count(b.view_of())
}

test "view_of" {
    let v: Vec<u8> = [1, 2, 3]
    let b = std.bytes.Bytes.new()
    b.push_str("ab")
    assert total(v, b) == 5
}
```

## Building text fast

`std.bytes.Bytes` grows like a `Vec<u8>`. You append text, numbers and raw bytes without making strings in between:

```blood
test "bytes buffer" {
    let b = std.bytes.Bytes.new()
    b.push_str("total: ")
    b.push_u64(1200)
    b.push_byte('\n')
    assert b.len() == 12
    assert b.to_str()? == "total: 1200\n"
}
```

`push_u64` writes decimal text. `push_u32_le` and its relatives write raw binary. `b.to_str()` checks the bytes are UTF-8 and fails with `std.Malformed` if not. `Bytes.into_str(move b)` does the same without copying.

You can't write `b[i]` or loop over a `Bytes` with `for`. Read one byte with `b.byte(i)`, or borrow a `[u8]` with `b.view_range(from, to)` or `b.view_of()`. `b.into_vec()` and `Bytes.from_vec(move v)` convert without copying:

```blood
pub fn count(xs: [u8]) -> u64 { xs.len() }

test "read a Bytes back" {
    let b = std.bytes.Bytes.new()
    b.push_str("hello")
    assert b.byte(1) == 'e'
    assert count(b.view_range(1, 3)) == 2
    let v: Vec<u8> = b.into_vec()
    assert v.len() == 5
}
```

`b.with_vec(f)` lends the buffer to `f` as a `Vec<u8>`, for an API that wants one, and puts what `f` left back into `b`, even if `f` fails:

```blood
test "lend a Bytes as a Vec" {
    let b = std.bytes.Bytes.new()
    b.push_str("ab")
    let n = b.with_vec { v =>
        v.push('c')
        v.len()
    }
    assert n == 3
    assert b.to_str()? == "abc"
}
```

Give a function that only reads bytes a `[u8]` parameter. Build output into a `Bytes`, and return or store a `Vec<u8>`. The readers in `std.sys` and the writers in `std.json` append to a `Bytes`.

## UTF-8

```blood
test "utf-8" {
    let raw: Vec<u8> = [104, 105, 255]
    assert std.text.from_utf8_lossy(raw) == "hi\u{FFFD}"
    let ok = try { std.text.from_utf8(raw)? } catch { std.Malformed { .. } => "bad" }
    assert ok == "bad"
}
```

`from_utf8_lossy` copies and puts U+FFFD in place of bad bytes. When you own the `Vec<u8>` and are done with it, `Vec.into_str_lossy(move v)` reuses its buffer when the bytes are valid:

```blood
test "into_str_lossy" {
    let good: Vec<u8> = [111, 107]
    assert Vec.into_str_lossy(move good) == "ok"
    let bad: Vec<u8> = [111, 0xC0, 107]
    assert Vec.into_str_lossy(move bad) == "o\u{FFFD}k"
}
```

`std.bytes.validate_utf8` checks bytes with SIMD and doesn't allocate. `std.sys.Fs.read_text` fails on a file that isn't UTF-8. Read those with `std.sys.Fs.read`.

## Reading binary data

`std.bytes.Reader` reads numbers from a byte slice without allocating:

```blood
test "reader" {
    let data: [u8; 6] = [1, 0, 0x34, 0x12, 9, 9]
    let r = std.bytes.Reader.new(data)
    assert (r.u16_le() ?? 0) == 1
    assert (r.u16_le() ?? 0) == 0x1234
    assert r.remaining() == 2
}
```

To write binary, push onto a `Vec<u8>`. Each method names its byte order:

```blood
test "write a header" {
    let out = Vec.new<u8>()
    out.push(1)
    out.push_u16_be(0x1234)
    out.push_u32_le(7)
    let want: Vec<u8> = [1, 0x12, 0x34, 7, 0, 0, 0]
    assert out == want
}
```

[`@derive(bind.Pack)`](derive#binary-encoding) writes encoders and decoders like these for your types.

### Varints and LEB128

A varint stores a number in as few bytes as it needs, 7 bits to a byte. `bind.Pack` writes unsigned integers this way and ZigZag-encodes signed ones, so `-1` is the byte `0x01`. It accepts only the shortest form: `80 00` is a 0 in two bytes, and `Pack.unpack` fails on it with `std.Malformed`.

DWARF, Protobuf and Mach-O do write the longer forms. `bind.read_uleb128` reads one unsigned varint at an offset without allocating:

```blood
test "varints" {
    let long: [u8; 3] = [0x80, 0x00, 7]
    match bind.read_uleb128(long, 0) {
        .Ok { value, next } => {
            assert value == 0
            assert next == 2
        }
        _ => assert false
    }
    assert bind.read_uleb128(long, 3) == .Truncated

    let dst: [u8; 4] = [0, 0, 0, 0]
    assert bind.varint_len(300) == 2
    assert bind.put_u64_varint(mut dst, 1, 300) == 2
    assert dst[1] == 0xAC
}
```

`read_uleb128` returns `.Overflow` when the value doesn't fit in a `u64`. For signed LEB128, the [`binfmt`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/binfmt) package has `read_sleb128` and `push_sleb128`.

## Scanning bytes

`std.bytes` has fast scans over slices: `find_byte`, `find`, `next_line`, `common_prefix_len` and `cmp`. They take a `[from, to)` range and return an absolute position, or `to` when nothing matches.

## Writing your own tag

A [tagged string](basics#tagged-strings) `tag"a $x b"` is shorthand for a builder. Blood rewrites it to:

```blood show
{
    let t = tag.begin(1, 3)
    t.lit("a ")
    t.val(x)
    t.lit(" b")
    t.finish()
}
```

A tag is any path whose `begin` function is marked `@interpolator`:

- `begin(holes, static_bytes)` gets the number of holes and the length of the literal text, for reserving space. It returns the builder.
- `lit(s)` gets each piece of literal text in order. There's always one more `lit` call than holes, and a piece can be empty.
- `val(v)` gets each hole's value. Make it generic over a trait to take more than one type.
- `finish()` takes the builder and returns the result. Give it a `fails` row if it can refuse the string.

This tag escapes `<`, `>` and `&` in values, not in the text you wrote, and refuses a value with a newline in it:

```blood
pub struct NewlineInValue { hole: u64 }

pub struct Escaper { out: str, holes_seen: u64, err: Option<NewlineInValue> }

@interpolator
pub fn esc.begin(holes: u64, static_bytes: u64) -> Escaper {
    Escaper { out: "", holes_seen: 0, err: .None }
}

pub fn Escaper.lit(mut b: Escaper, s: str) { b.out.push(s) }

pub fn Escaper.val<T: Show>(mut b: Escaper, v: T) {
    for c in "$v".chars() {
        match c {
            '<' => b.out.push("&lt;"),
            '>' => b.out.push("&gt;"),
            '&' => b.out.push("&amp;"),
            '\n' => if b.err is .None { b.err = .Some(NewlineInValue { hole: b.holes_seen }) },
            _ => b.out.push_char(c),
        }
    }
    b.holes_seen = b.holes_seen + 1
}

pub fn Escaper.finish(move b: Escaper) -> str fails { NewlineInValue } {
    if b.err is .Some(e) { fail e }
    b.out
}

test "a custom tag" {
    let name = "<b>Ada</b>"
    let n: u64 = 3
    assert esc"<p>$name has $n & more</p>"? == "<p>&lt;b&gt;Ada&lt;/b&gt; has 3 & more</p>"
    let r = esc"$n ${"a\nb"}" catch { NewlineInValue { hole } => "refused hole $hole" }
    assert r == "refused hole 1"
}
```

The rewrite calls `lit` and `val` without `?`. If either has a `fails` row, every use of the tag is refused with `unhandled_failure`. Record the first error in the builder and fail in `finish`, as `std.url` and `std.sys.ShBuilder` do.

`@interpolator` goes on a top-level function with no arguments, and not on an `@intrinsic` one. A tag whose `begin` lacks it is refused with `syntax_error`, and so is a tag that names a local variable. Tagged strings have no raw form, and `$$` is a dollar sign. For a tag that builds SQL, see [SQL](sql#parameters-in-sql-strings).

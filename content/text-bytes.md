---
title: Text and bytes
description: A str is always valid UTF-8, and a short one is stored without allocating.
---

## Text and byte types

| Type | What it is |
|---|---|
| `str` | Owned UTF-8 text. Up to 23 bytes are stored inline with no allocation. |
| `view str` | Borrowed text, such as a slice of another `str` |
| `[u8]` | Borrowed bytes |
| `Vec<u8>` | Owned bytes |
| `std.bytes.Bytes` | A growable byte buffer for building output fast |
| `b"..."` | A fixed byte array, `[u8; N]` |

`str`, `Vec<u8>`, byte arrays and `Bytes` all pass to a `[u8]` parameter directly.

In 0.0.26 there's one exception: a value whose type is `view Vec<T>` or `view Bytes`, such as a parameter declared that way. If you pass one to a `[T]` or `[u8]` parameter, the compiler refuses it with `type_mismatch`. Call `.view_of()` on it first:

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

The 0.0.20 release notes planned to bring direct passing back in 0.0.21, but it isn't in 0.0.26 either.

## Working with str

```blood
test "str methods" {
    let s = "  key = value  "
    let t = s.trim()
    assert t == "key = value"
    assert t.starts_with("key") && t.contains("=")
    let parts = t.split(" = ")
    assert parts.len() == 2 && parts[1] == "value"
    assert t.replace("value", "42") == "key = 42"
    assert (t.find("=") ?? 0) == 4
    assert "a\nb\nc".lines().len() == 3
}
```

Common methods are `len`, `is_empty`, `trim`, `split`, `lines`, `find`, `find_from`, `contains`, `starts_with`, `ends_with`, `replace`, `chars`, `byte(i)` and `push`. `len()` counts bytes rather than characters.

## Slicing text

`s[a..b]` borrows part of `s` without copying it. If `a` or `b` falls inside a multi-byte character, the slice traps and the program stops.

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

A slice can't outlive the text it came from. To keep the text in a field or a `Vec<str>`, make an owned copy: `s[a..b].clone()` on a slice expression, or `.to_owned()` on a `view str` value. Calling `.clone()` on a `view str` only copies the borrow, which is why you need `.to_owned()` there. To find a safe place to cut, use `s.is_char_boundary(i)` or `s.floor_char_boundary(i)`, as [Unicode](unicode#slicing) shows.

A function can't return part of a `str` that `??`, `if` or `match` picked, as in `rest(o ?? "")`. Take the part inside each branch instead:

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

## Building text fast

`std.bytes.Bytes` grows like a `Vec<u8>`. You append text, numbers and raw bytes to it without making intermediate strings:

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

`push_u64` writes the number as decimal text. For raw binary, use `push_u32_le` and its relatives. `b.to_str()` checks that the bytes are valid UTF-8 and fails with `std.Malformed` if they aren't. `Bytes.into_str(move b)` does the same check without copying.

You can't index a `Bytes` with `b[i]` or loop over it with `for`. To read it back, use `b.byte(i)` for one byte, or `b.view_range(from, to)` or `b.view_of()` for a `[u8]`. `b.into_vec()` and `Bytes.from_vec(move v)` convert between `Bytes` and `Vec<u8>` without copying:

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

When an API wants a `Vec<u8>` but your data lives in a `Bytes`, `b.with_vec(f)` lends the buffer to `f` as a `Vec<u8>` without copying, and puts whatever `f` left in it back into `b`, even if `f` fails:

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

If a function only reads bytes, give it a `[u8]` parameter. Build output (or read input) into a `Bytes`, and use a `Vec<u8>` when you return or store the result. The readers in `std.sys` and the JSON writers in `std.json` append to a `Bytes`. `std.compress` appends to a `Vec<u8>`.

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

So a tag is any path whose `begin` function is marked `@interpolator`:

- `begin(holes, static_bytes)` gets the number of holes and the byte length of all the literal text, so it can reserve space. It returns the builder.
- `lit(s)` receives each piece of literal text, in order. There's always one more `lit` call than holes, and some pieces can be empty.
- `val(v)` receives each hole's value by read. Make it generic over a trait to accept more than one type.
- `finish()` takes the builder and returns the result. Give it a `fails` row if the string can be refused.

This tag escapes `<`, `>` and `&` in values but not in the text you wrote, and refuses a value that contains a newline:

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

The rewrite calls `lit` and `val` without `?`, so if either has a `fails` row, every use of the tag is refused with `unhandled_failure`. A tag that refuses input records the first error in the builder and fails in `finish`, where the caller's `?` or `catch` applies. `std.url` and `std.sys.ShBuilder` work this way. `sql` keeps the error inside the query and reports it when the query runs.

The rules for `@interpolator`:

- It goes on a top-level function, takes no arguments, and can't go on an `@intrinsic` function.
- A tag without one is refused with `syntax_error`: "`plain` is not a string interpolator: `plain.begin` is missing `@interpolator`". So is a tag that names a local variable.
- Tagged strings have no raw form. Use `$$` for a literal dollar sign.

For a tag that builds SQL, see [SQL](sql#parameters-in-sql-strings).

## UTF-8

```blood
test "utf-8" {
    let raw: Vec<u8> = [104, 105, 255]
    assert std.text.from_utf8_lossy(raw) == "hi\u{FFFD}"
    let ok = try { std.text.from_utf8(raw)? } catch { std.Malformed { .. } => "bad" }
    assert ok == "bad"
}
```

`std.text.from_utf8_lossy` copies. When you own the `Vec<u8>` and are done with it, `Vec.into_str_lossy(move v)` turns it into a `str` without copying when the bytes are valid, and replaces each bad sequence with U+FFFD when they aren't:

```blood
test "into_str_lossy" {
    let good: Vec<u8> = [111, 107]
    assert Vec.into_str_lossy(move good) == "ok"
    let bad: Vec<u8> = [111, 0xC0, 107]
    assert Vec.into_str_lossy(move bad) == "o\u{FFFD}k"
}
```

`std.bytes.validate_utf8` checks bytes with SIMD and doesn't allocate. `std.sys.Fs.read_text` fails on files that aren't UTF-8, so read those with `std.sys.Fs.read`.

## Unicode

A `str`'s `len` counts bytes, and what a reader sees as one character can take several scalars, such as `e` plus a combining accent. [Unicode](unicode) covers counting graphemes and terminal cells, walking characters, case, comparison and UTF-16.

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

To build binary output, push onto a `Vec<u8>`. Each number method names the byte order it writes:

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

If you'd rather not write those calls yourself, [`@derive(bind.Pack)`](derive) generates compact binary encoders and decoders for your types.

### Varints and LEB128

A varint stores a number in as few bytes as it needs, 7 bits to a byte. `bind.Pack` writes unsigned integers this way. Signed ones are ZigZag-encoded first, so `-1` becomes the single byte `0x01`. LEB128 as DWARF uses it would write `0x7F`. `bind` only accepts the shortest form: `80 00` is a 0 written in two bytes, and `Pack.unpack` fails on it with `std.Malformed`.

Formats such as DWARF, Protobuf and Mach-O do write those longer forms. To read them, use `bind.read_uleb128`. It reads one unsigned varint at an offset and doesn't allocate:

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

`read_uleb128` returns `.Overflow` when the value doesn't fit in a `u64`. `bind.put_u64_varint` writes the short form into a slice you already have. For signed LEB128, the [`binfmt`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/binfmt) package has `read_uleb128` and `read_sleb128` on a `std.bytes.Reader`, and `push_uleb128` and `push_sleb128` on a `Vec<u8>`.

## Scanning bytes

`std.bytes` has fast scans that work on slices: `find_byte`, `find`, `next_line`, `common_prefix_len` and `cmp`. They take a `[from, to)` range and return an absolute position, or `to` when nothing matches.

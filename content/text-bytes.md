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

The exception in 0.0.24 is a value whose type is `view Vec<T>` or `view Bytes`, such as a parameter declared that way. Passing one to a `[T]` or `[u8]` parameter is refused with `type_mismatch`, so call `.view_of()` on it first:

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

The 0.0.20 release notes planned to bring direct passing back in 0.0.21, but it isn't in 0.0.24 either.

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

The methods you'll use most are `len`, `is_empty`, `trim`, `split`, `lines`, `find`, `find_from`, `contains`, `starts_with`, `ends_with`, `replace`, `chars`, `byte(i)` and `push`. Keep in mind that `len()` counts bytes, not characters.

## Slicing text

`s[a..b]` is a view into `s`, not a copy, and it traps if `a` or `b` falls inside a multi-byte character.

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

A slice borrows from its source, so it can't outlive it. To keep the text in a field or a `Vec<str>`, make an owned copy: `s[a..b].clone()` on a slice expression, or `.to_owned()` on a `view str` value. Cloning a `view str` only copies the borrow. `s.is_char_boundary(i)` and `s.floor_char_boundary(i)` help you cut text safely.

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

`std.bytes.Bytes` grows like a `Vec<u8>` and appends text, numbers and raw bytes without making intermediate strings:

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

`push_u64` writes the number as decimal text, while `push_u32_le` and its relatives write raw binary. `b.to_str()` checks the bytes are valid UTF-8 and fails with `std.Malformed` if they aren't, and `Bytes.into_str(move b)` does the same without copying.

A `Bytes` can't be indexed with `b[i]` or used in a `for` loop. Read it back with `b.byte(i)`, `b.view_range(from, to)` or `b.view_of()`, which give a byte or a `[u8]`. `b.into_vec()` and `Bytes.from_vec(move v)` convert between `Bytes` and `Vec<u8>` without copying:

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

To choose a type for bytes: take a `[u8]` to read them, build them or read input into a `Bytes`, and return or store them as a `Vec<u8>`. The readers in `std.sys` and the JSON writers in `std.json` append to a `Bytes`, and `std.compress` appends to a `Vec<u8>`.

## UTF-8

```blood
test "utf-8" {
    let raw: Vec<u8> = [104, 105, 255]
    assert std.text.from_utf8_lossy(raw) == "hi\u{FFFD}"
    let ok = try { std.text.from_utf8(raw)? } catch { std.Malformed { .. } => "bad" }
    assert ok == "bad"
}
```

`std.bytes.validate_utf8` checks bytes without allocating, using SIMD. `std.sys.Fs.read_text` fails on files that aren't UTF-8, so read those with `std.sys.Fs.read`.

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

`std.bytes.Writer` builds binary output the same way, and [`@derive(bind.Pack)`](derive) writes compact binary encoders and decoders for your types.

## Scanning bytes

`std.bytes` has fast scans that work on slices: `find_byte`, `find`, `next_line`, `common_prefix_len` and `cmp`. They take a `[from, to)` range and return an absolute position, or `to` when nothing matches.

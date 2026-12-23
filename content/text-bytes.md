---
title: Text and bytes
description: str, slices of text, byte buffers, UTF-8 and binary reading and writing.
---

## The types

| Type | What it is |
|---|---|
| `str` | Owned UTF-8 text. Up to 23 bytes are stored inline with no allocation. |
| `view str` | Borrowed text, such as a slice of another `str` |
| `[u8]` | Borrowed bytes |
| `Vec<u8>` | Owned bytes |
| `std.bytes.Bytes` | A growable byte buffer for building output fast |
| `b"..."` | A fixed byte array, `[u8; N]` |

`str`, `Vec<u8>`, byte arrays and `Bytes` all pass to a `[u8]` parameter directly.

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

Common methods: `len`, `is_empty`, `trim`, `split`, `lines`, `find`, `find_from`, `contains`, `starts_with`, `ends_with`, `replace`, `chars`, `byte(i)` and `push`. `len()` counts bytes, not characters.

## Slicing text

`s[a..b]` is a view into `s`, not a copy. It traps if `a` or `b` falls inside a multi-byte character.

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

`push_u64` writes the number as decimal text. `push_u32_le` and its relatives write raw binary. `b.to_str()` checks the bytes are valid UTF-8 and fails with `std.Malformed` if they aren't; `Bytes.into_str(move b)` does the same without copying.

## UTF-8

```blood
test "utf-8" {
    let raw: Vec<u8> = [104, 105, 255]
    assert std.text.from_utf8_lossy(raw) == "hi\u{FFFD}"
    let ok = try { std.text.from_utf8(raw)? } catch { std.Malformed { .. } => "bad" }
    assert ok == "bad"
}
```

`std.bytes.validate_utf8` checks bytes without allocating, using SIMD. `std.sys.Fs.read_text` fails on files that aren't UTF-8; read them with `std.sys.Fs.read` instead.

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

`std.bytes.Writer` builds binary output the same way, and `@derive(bind.Pack)` writes compact binary encoders and decoders for your types. See [Derive](derive).

## Scanning bytes

`std.bytes` has fast scans that work on slices: `find_byte`, `find`, `next_line`, `common_prefix_len` and `cmp`. They take a `[from, to)` range and return an absolute position, or `to` when nothing matches.

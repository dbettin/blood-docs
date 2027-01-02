---
title: JSON
description: Read and write JSON whose shape you don't fix in a type, from a small owned tree to streaming readers, a chunk framer and a streaming writer.
---

When the JSON has a fixed shape, put `@derive(std.Json)` on a type and use `std.json.decode` and `std.json.encode`. [Derive](derive) covers that.

The rest of `std.json` handles JSON that doesn't fit that pattern:

- JSON you only know part of
- JSON too big to turn into a tree
- JSON that arrives or leaves in pieces

Every reader here is strict RFC 8259. It fails with `std.json.Bad`, which says at which byte it stopped and what it expected there.

## Choosing an entry point

| You have | Use |
|---|---|
| A known shape | `@derive(std.Json)` with `decode` and `encode` ([Derive](derive)) |
| Unknown shape, small document, you want to change or build it | `std.json.Value`, built with `std.json.object()` |
| One document you read many times | `std.json.Doc`, a parsed tape over the input |
| A big document you read once, picking out a few fields | `std.json.Cursor` or `std.json.Pull` |
| Bytes arriving in chunks, one or more values per stream | `std.json.Framer` |
| Output you write piece by piece | `std.json.Writer` |

## Reading JSON of unknown shape

`std.json.Value.parse` turns text into a `Value`: `Null`, `Bool`, `Number`, `Str`, `List` or `Object`. An object keeps its members in the order written, duplicates included. A number keeps its exact text, so nothing is lost before you ask for it as a type.

`get_view(key)` and `at_view(i)` borrow a member or element and return `.None` when it's missing or the value isn't an object or array. The `as_*` methods return `.None` when the value has another type: `as_i64` on a string is `.None`, and so is `as_u64` on `-1`. `get(key)` and `at(i)` clone the member and fail `NotFound` instead.

```blood
test "look up fields in a document of unknown shape" {
    let v = std.json.Value.parse(r#"{"name":"moon","radius":1737,"tags":["rock"],"crater":null}"#)?
    let name = match v.get_view("name") { .Some(n) => n.as_str() ?? "", .None => "" }
    assert name == "moon"
    let radius = match v.get_view("radius") { .Some(r) => r.as_i64() ?? 0, .None => 0 }
    assert radius == 1737
    let tag = match v.get_view("tags") { .Some(t) => t.at_view(0) is .Some(_), .None => false }
    assert tag

    // Missing, null and the wrong type are three different answers.
    assert v.get_view("mass") is .None
    assert match v.get_view("crater") { .Some(c) => c.is_null(), .None => false }
    assert match v.get_view("name") { .Some(n) => n.as_i64() is .None, .None => false }
    assert (try v.get("mass")) is .Err(NotFound {})
    assert v.kind() == .Object && v.len() == 4
}
```

When the text isn't JSON, `parse` fails `std.json.Bad`. `format_in` turns it into a message with a line and column:

```blood
test "a parse error says where it stopped" {
    let src = "{\"a\": 1,\n \"b\": }"
    let err = try { let _ = std.json.Value.parse(src)?; "" } catch { e => e.format_in(src) }
    assert err.contains("2:")
}
```

If a key appears twice, `get_view` returns the last one and `get_first_view` the first.

## Building JSON

`std.json.object()` returns an `ObjectBuilder`. `push(key, value)` adds a member and `finish()` gives the `Value`.

Numbers come from `Value.from_i64`, `from_u64` and `from_f64` (`from_f64` gives `null` for NaN and infinity). An array is `.List` over a `std.buf` of values.

`v.encode()` writes compact JSON. `std.json.encode_pretty(v)` indents two spaces a level, and `std.json.format_pretty(text)` does the same for JSON you already have as text.

```blood
test "build an object and print it" {
    let tags = std.buf.new<std.json.Value>()
    tags.push(.Str("rock"))
    tags.push(.Str("airless"))

    let o = std.json.object()
    o.push("name", .Str("moon"))
    o.push("radius", std.json.Value.from_i64(1737))
    o.push("tags", .List(move tags))
    o.push("crater", .Null)
    let v = o.finish()

    assert v.encode() == r#"{"name":"moon","radius":1737,"tags":["rock","airless"],"crater":null}"#
    assert std.json.format_pretty(r#"{"a":[1,2]}"#)? == "{\n  \"a\": [\n    1,\n    2\n  ]\n}"
    assert std.json.encode_pretty(v).starts_with("{\n  \"name\": \"moon\",")
}
```

`std.json.encode_pretty_with` and `format_pretty_with` take `std.json.PrettyOptions`, such as `indent: 4`.

## Reading a big document without building it

`std.json.Cursor` walks a byte slice in place and allocates nothing until you ask for an owned `str`. `field(key)` and `index(i)` return a child cursor; `opt_i64(key)`, `opt_str(key)` and the other `opt_*` methods return `.None` when the key is missing or `null`; `i64_or(key, fallback)` and its siblings return a fallback. `next_elem` steps through an array.

Each method validates the part of the document it touches and fails `std.json.Bad`: `field` on a missing key, `as_i64` on a string, and malformed JSON all fail the same way. A lookup takes the first member with that key.

```blood
test "pick fields out of a big array" {
    let src = r#"{"items":[{"id":1,"price":250},{"id":2},{"id":3,"price":"free"}]}"#
    let items = std.json.Cursor.new(src).field("items")?
    let total: i64 = 0
    while items.next_elem()? is .Some(item) {
        if item.field("id")?.as_i64()? == 3 { break }
        total += item.i64_or("price", 0)?
    }
    assert total == 250

    let third = std.json.Cursor.new(src).field("items")?.index(2)?
    assert (try third.i64_or("price", 0)) is .Err(std.json.Bad { found: .Str, .. })
    assert (try third.field("weight")) is .Err(std.json.Bad { .. })
}
```

`std.json.Pull` reads in one pass with a single offset. Unlike `Cursor`, it doesn't rescan a child value before handing it to you. You drive it:

1. Call `enter_object` or `enter_array`.
2. Call `next_field_key` or `next_elem_kind` to move to the next value.
3. Call one `read_*`, `enter_*` or `skip_value` to consume it.

`std.json.key_eq` compares a raw key without allocating.

```blood
test "pull the ids out of an array of objects" {
    let p = std.json.Pull.new(r#"[{"id":7,"name":"a"},{"name":"b","id":9}]"#)
    let ids: Vec<i64> = []
    p.enter_array()?
    while p.next_elem_kind()? is .Some(_) {
        p.enter_object()?
        while p.next_field_key()? is .Some(key) {
            if std.json.key_eq(key, "id") { ids.push(p.read_i64()?) } else { p.skip_value()? }
        }
    }
    assert p.at_end()
    assert ids == [7, 9]
}
```

Both read NDJSON and concatenated JSON with `next_doc`. To read the same document many times, parse it once into `std.json.Doc` with `Doc.parse` and navigate `doc.root()` with `get`, `at`, `fields` and `elems`.

## Framing a stream of values

`std.json.Framer` takes bytes in whatever chunks a socket or file hands you and tells you when a complete top-level value has arrived. It doesn't build anything: you get the value's bytes and parse them with whichever reader fits.

`feed(chunk)` returns one of these:

- `.Value { span, consumed }` for one finished value. Call `feed` again on the rest of the chunk after `consumed` bytes.
- `.NeedMore` when the chunk ended mid-value.
- `.Invalid { at, reason }`.

`f.value(chunk, span)` gives the value's bytes, whether it lay inside this chunk or was carried over from earlier ones. At end of stream, `finish()` returns the last value or `.Eof`.

```blood
test "frame values split across chunks" {
    let f = std.json.Framer.new()
    let got: Vec<str> = []
    for chunk in ["{\"n\":1}\n{\"n\"", ":2}\n[tr", "ue]"] {
        let rest: [u8] = chunk
        while rest.len > 0 {
            match f.feed(rest) {
                .Value { span, consumed } => {
                    got.push(std.bytes.to_str(f.value(rest, span))?)
                    rest = rest[consumed..rest.len]
                }
                .NeedMore | .Eof => break,
                .Invalid { .. } => return,
            }
        }
    }
    match f.finish() {
        .Value { span, .. } => got.push(std.bytes.to_str(f.value("", span))?),
        .Eof | .NeedMore | .Invalid { .. } => {}
    }
    assert got == ["{\"n\":1}", "{\"n\":2}", "[true]"]
}
```

`reason` is a `std.json.FramerError`: `Syntax`, `Truncated` (the stream ended inside a value), `MaxDepth` or `ValueTooLarge`. The last two come from `std.json.FramerOptions`, which you pass to `Framer.with_options`.

Set `max_value_bytes` when the input comes from someone you don't trust. An error sticks until `reset()`.

```blood
test "a framer reports a truncated stream" {
    let f = std.json.Framer.new()
    assert f.feed(r#"{"n":"#) == .NeedMore
    assert f.finish() is .Invalid { reason: .Truncated, .. }
}
```

## Writing a stream

`std.json.Writer` appends JSON to a byte buffer as you go, inserting the commas and escaping strings.

- `object` and `array` take a closure for the body.
- `field_str`, `field_i64` and the other `field_*` methods write one member.
- `field` writes any `std.Json` value.
- `newline` separates NDJSON records.
- `finish` returns the text.

```blood
test "write NDJSON records" {
    let w = std.json.Writer.new()
    for (id, name) in [(1i64, "moon"), (2i64, "mars")] {
        w.object(|mut w| {
            w.field_i64("id", id)
            w.field_str("name", name)
            w.field_array("tags", |mut w| { w.str("rock") })
        })
        w.newline()
    }
    assert w.finish() == "{\"id\":1,\"name\":\"moon\",\"tags\":[\"rock\"]}\n{\"id\":2,\"name\":\"mars\",\"tags\":[\"rock\"]}\n"
}
```

If the closure fails, the writer removes what it wrote for that object or array and passes the error on, so the buffer is left as it was before the call. `begin_object` and `end_object` (and the array pair) do the same job without a closure and without the rollback.

<div align="center">

# bson

**MongoDB's document format for Blood.**

[Documentation](https://infinitytmbots.github.io/bson.blood/) · [Get started](#get-started) · [Examples](#examples) · [Reference](#reference) · [Changelog](CHANGELOG.md)

</div>

> [!WARNING]
> **Blood is early pre-alpha and will change a lot, with no backward compatibility before 1.0.**
> This version is built and tested with Blood 0.0.19.

bson is a library for the [Blood](https://github.com/anomalyco/blood) programming language. It reads and writes [BSON](https://bsonspec.org) and MongoDB's Extended JSON, and maps documents to your own structs. To talk to a MongoDB server, use [mongo](https://github.com/infinitytmbots/mongo.blood), which is built on it.

- **Complete.** Every BSON type, checked against MongoDB's [official test corpus](https://github.com/mongodb/specifications/tree/master/source/bson-corpus).
- **Strict.** Lengths, nesting, UTF-8 and type bytes are checked before they are trusted, and errors say where the problem is.
- **Self-contained.** It has no dependencies and needs no capabilities (`caps: []`).

## Get started

```sh
blood pkg add github:infinitytmbots/bson.blood@v0.1.0 --name bson
blood pkg lock
```

```rust
namespace app

pub fn main() fails { std.sys.IoError, bson.Error } {
    provide { std.sys.Host } {
        let ada = bson.doc().with("name", "Ada").with("born", 1815i32)
        let bytes = ada.to_bytes()?
        let back = bson.Document.from_bytes(bytes)?
        std.sys.Stdio.write_out("${back.get<str>("name")?}: $back\n")?
    }
}
```

This prints `Ada: {"name":"Ada","born":1815}`.

## Examples

### Map documents to structs

`@derive(bson.Model)` works on structs, and on enums without payloads. When reading, unknown fields are ignored, a missing `Option` is `.None`, and a field with a default keeps it.

```rust
@derive(Copy, Eq, bson.Model)
enum Plan { Free, Paid }

@derive(Eq, bson.Model)
struct User {
    @bson.Model(rename: "_id")
    id: i32,
    name: str,
    plan: Plan = .Free,
    @bson.Model(skip_none)
    phone: Option<str>,
}

test "structs" {
    let ada = User { id: 1, name: "Ada", plan: .Paid, phone: .None }
    let d = bson.to_document(ada)?
    assert "$d" == r#"{"_id":1,"name":"Ada","plan":"Paid"}"#
    assert bson.from_document<User>(d)? == ada
}
```

### Look up fields, and report mistakes

`get` converts numbers only when nothing is lost. Errors name the field.

```rust
test "lookups" {
    let order = bson.doc().with("total", 40i32).with("ship", bson.doc().with("zip", 75001i32))
    assert order.get<i64>("total")? == 40
    assert order.get<Option<str>>("note")? == .None
    let failed = try order.get<str>("total")
    assert failed is .Err(e) && "$e" == "field `total`: expected a string, found int"
}
```

### Read without copying

A `RawDocument` stays in its bytes and allocates nothing.

```rust
test "in place" {
    let bytes = bson.doc().with("skip", "a long text").with("count", 3i32).to_bytes()?
    let .Some(count) = bson.RawDocument.new(bytes)?.get("count")? else { return }
    assert count.as_i64() == .Some(3)
}
```

### Extended JSON

`to_json` is easy to read. `to_canonical_json` keeps every type exactly. `from_json` reads both.

```rust
test "JSON" {
    let d = bson.Document.from_json(r#"{"n": 5, "at": {"$date": "2026-12-23T00:00:00Z"}}"#)?
    assert d.to_json() == r#"{"n":5,"at":{"$date":"2026-12-23T00:00:00Z"}}"#
    assert d.to_canonical_json() == r#"{"n":{"$numberInt":"5"},"at":{"$date":{"$numberLong":"1797984000000"}}}"#
}
```

## Reference

| Blood type | BSON type |
|---|---|
| `i8`, `i16`, `i32`, `u8`, `u16` | 32-bit integer |
| `i64`, `u32`, `u64` | 64-bit integer, or Decimal128 for a `u64` that doesn't fit |
| `f32`, `f64` | double |
| `str`, `bool` | string, bool |
| `Vec<T>`, `Option<T>` | array, `T` or null |
| `bson.DateTime`, `std.time.Timestamp` | datetime, to the millisecond |
| `bson.ObjectId`, `bson.Decimal128`, `bson.Binary`, `bson.Regex`, `bson.Timestamp` | the type of the same name |
| `std.Uuid` | binary, subtype 4 |
| `bson.Document`, `bson.Value` | a document, any value |

| `Document` | |
|---|---|
| `bson.doc()`, `with(key, value)` | build |
| `get<T>(key)`, `get_view(key)`, `contains(key)` | look up |
| `insert(key, value)`, `push(key, value)`, `remove(key)` | change |
| `entries()`, `len()` | walk |
| `to_bytes()`, `from_bytes(bytes)`, `from_bytes_with(bytes, options)` | BSON |
| `to_json()`, `to_canonical_json()`, `from_json(text)`, `from_json_with(text, options)` | Extended JSON |

Both `from_bytes_with` and `from_json_with` accept `bson.DecodeOptions`. For example, `bson.Document.from_json_with(text, bson.DecodeOptions { max_bytes: 65_536, max_depth: 32, max_values: 5_000 })?` sets limits before accepting a document. The default readers use the same limits shown below.

| `DecodeOptions` | Default |
|---|---|
| `max_bytes` | 16 MiB of input, including whitespace in JSON |
| `max_depth` | 200 for BSON, capped at 128 for Extended JSON by Blood 0.0.19 |
| `max_values` | 2,000,000 fields and array elements, including Extended JSON wrapper fields |

- Pass lists with `bson.array(["a", "b"])`, or as a `Vec`. A `Vec<u8>` becomes an array of numbers, so use `bson.Binary` for bytes.
- Number literals need a type: `with("n", 5i32)`.
- `$name` in a Blood string inserts a variable. Write operators as `r"$set"` or `"$$set"`.
- Documents keep their fields in order. If a key occurs twice in the input, both are kept and lookups find the first.
- The outer document is level 1. Extended JSON can take more bytes and levels than the equivalent BSON. Choose limits for the input format.
- `RawDocument.get` checks the length and terminator of a nested document or array it returns. Call `validate()` before trusting all descendants.
- `ObjectIdGenerator` takes the time and random bytes from you, so the package needs no access to either.
- For your own types beyond `@derive`, implement `bson.Encode` and `bson.Decode`.

## Testing

Run `blood check`, `blood lint` and `blood test`. Set `MONGODB_SPECS` to a checkout of [MongoDB's specifications](https://github.com/mongodb/specifications/tree/49d9ac24315a5d4b3d0ab367bdc42b4374dd5e6d) to run the official BSON corpus. CI pins this revision and also checks the native readers under AddressSanitizer.

## Coming from Rust

| [`bson` crate](https://docs.rs/bson) | This library |
|---|---|
| `doc! { "a": 1 }` | `bson.doc().with("a", 1i32)` |
| `Bson` | `bson.Value` |
| `#[derive(Serialize, Deserialize)]` | `@derive(bson.Model)` |
| `serialize_to_document`, `deserialize_from_document` | `bson.to_document`, `bson.from_document` |
| `RawDocument` | `bson.RawDocument` |
| `into_canonical_extjson` | `to_canonical_json` |

## Issues and license

Bug reports and ideas are welcome in [issues](https://github.com/infinitytmbots/bson.blood/issues). This is an independent project, not made by the Blood team or MongoDB.

bson is [MIT licensed](LICENSE).

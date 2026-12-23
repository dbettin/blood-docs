---
title: std/json
description: JSON encoding, decoding, cursors and pretty printing. 269 public items, generated from blood's own signatures and doc comments.
---

Generated with `blood map --sig --docs` from blood 0.0.19. Parameters borrow unless the signature says `mut` or `move`. Look one up offline with `blood show --docs NAME`.

| File | Items |
|---|---|
| [std/json.blood](#std-json-blood) | 16 |
| [std/json/cursor.blood](#std-json-cursor-blood) | 66 |
| [std/json/doc.blood](#std-json-doc-blood) | 46 |
| [std/json/dom.blood](#std-json-dom-blood) | 11 |
| [std/json/emit.blood](#std-json-emit-blood) | 27 |
| [std/json/encode.blood](#std-json-encode-blood) | 4 |
| [std/json/framer.blood](#std-json-framer-blood) | 16 |
| [std/json/parse.blood](#std-json-parse-blood) | 16 |
| [std/json/patch.blood](#std-json-patch-blood) | 1 |
| [std/json/value.blood](#std-json-value-blood) | 23 |
| [std/json/writer.blood](#std-json-writer-blood) | 43 |

## std/json.blood

<p class="ref-kind">Traits</p>

<div class="ref-item" id="std-Json"><a class="ref-name" href="#std-Json">std.Json</a></div>

```blood sig
pub trait std.Json
```

`to_json` writes `x` as JSON into `out` from `at` on and moves `at` past it; bytes that don't fit are counted but not written, so `at > out.len` afterwards means `out` needed `at` bytes.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-json-Attrs"><a class="ref-name" href="#std-json-Attrs">std.json.Attrs</a></div>

```blood sig
pub struct std.json.Attrs
```

What `@std.Json(..)` may set on a struct or enum header, a field, or an enum variant.

<div class="ref-item" id="std-json-Bad"><a class="ref-name" href="#std-json-Bad">std.json.Bad</a></div>

```blood sig
pub struct std.json.Bad
```

Why `from_json` stopped: at byte `at` it wanted a value of type `expected` (a type name, or the punctuation it wanted) and found `found`.

<div class="ref-item" id="std-json-Location"><a class="ref-name" href="#std-json-Location">std.json.Location</a></div>

```blood sig
pub struct std.json.Location
```

Source position of a [`std.json.Bad`](std-json.html#std-json-Bad) error: zero-based byte `offset` plus one-based `line` and byte `column` within the document passed to [`std.json.Bad.location`](std-json.html#std-json-Bad-location).

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-json-Token"><a class="ref-name" href="#std-json-Token">std.json.Token</a></div>

```blood sig
pub enum std.json.Token
```

One piece of JSON text.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-json-Bad-format"><a class="ref-name" href="#std-json-Bad-format">std.json.Bad.format</a></div>

```blood sig
pub fn std.json.Bad.format(b: std.json.Bad) -> str
```

One-line human-readable summary of `b` naming `field` (when set), `expected`, `found`, and `at`.

<div class="ref-item" id="std-json-Bad-format_in"><a class="ref-name" href="#std-json-Bad-format_in">std.json.Bad.format_in</a></div>

```blood sig
pub fn std.json.Bad.format_in(b: std.json.Bad, src: [u8]) -> str
```

One-line human-readable summary of `b` with one-based `line:column` resolved against `src`.

<div class="ref-item" id="std-json-Bad-location"><a class="ref-name" href="#std-json-Bad-location">std.json.Bad.location</a></div>

```blood sig
pub fn std.json.Bad.location(b: std.json.Bad, src: [u8]) -> std.json.Location
```

Computes the one-based `line` and byte `column` of `b` in `src` without allocating.

<div class="ref-item" id="std-json-Bad-offset"><a class="ref-name" href="#std-json-Bad-offset">std.json.Bad.offset</a></div>

```blood sig
pub fn std.json.Bad.offset(b: std.json.Bad) -> u64
```

Zero-based byte offset where decoding stopped (`b.at`).

<div class="ref-item" id="std-json-Bad-path"><a class="ref-name" href="#std-json-Bad-path">std.json.Bad.path</a></div>

```blood sig
pub fn std.json.Bad.path(b: std.json.Bad) -> Option<str>
```

Innermost object field name where decoding stopped, or `.None` outside any field.

<div class="ref-item" id="std-json-decode"><a class="ref-name" href="#std-json-decode">std.json.decode</a></div>

```blood sig
pub fn std.json.decode<T: std.Json>(text: str) -> T fails { std.json.Bad }
```

The `T` that `text` holds, with nothing but whitespace after it, or the `Bad` that says where and why it isn't one: `std.json.decode<Value>("[1, 2]")`.

<div class="ref-item" id="std-json-decode_bytes"><a class="ref-name" href="#std-json-decode_bytes">std.json.decode_bytes</a></div>

```blood sig
pub fn std.json.decode_bytes<T: std.Json>(bytes: [u8]) -> T fails { std.json.Bad }
```

Read exactly one `T` from `bytes`, allowing trailing JSON whitespace.

<div class="ref-item" id="std-json-encode"><a class="ref-name" href="#std-json-encode">std.json.encode</a></div>

```blood sig
pub fn std.json.encode<T: std.Json>(x: T) -> str
```

`x` as JSON text: `std.json.encode(p)` is `{"x":1,"y":2}` for a derived `Point`.

<div class="ref-item" id="std-json-get_str"><a class="ref-name" href="#std-json-get_str">std.json.get_str</a></div>

```blood sig
pub fn std.json.get_str(bytes: [u8], mut at: u64) -> str fails { std.json.Bad }
```

The string at `at`, unescaped; `Bad` at its `"` when an escape or its UTF-8 is broken.

<div class="ref-item" id="std-json-get_str_bytes"><a class="ref-name" href="#std-json-get_str_bytes">std.json.get_str_bytes</a></div>

```blood sig
pub fn std.json.get_str_bytes(bytes: [u8], mut at: u64) -> std.bytes.Bytes fails { std.json.Bad }
```

The string at `at`, unescaped, keeping bytes that are not UTF-8 exactly as they are: an `ncdu` export names a file by its raw bytes, and refusing them would reject a whole export over one name.

<div class="ref-item" id="std-json-skip_unit_variant"><a class="ref-name" href="#std-json-skip_unit_variant">std.json.skip_unit_variant</a></div>

```blood sig
pub fn std.json.skip_unit_variant(bytes: [u8], mut at: u64, depth: u64, name: str) fails { std.json.Bad }
```

The rest of a wrapped variant that holds nothing, `{"Name":` already read: an object whose members are all skipped, then the `}` closing the wrapper.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Json for bool</code> <code>std.Json for f32</code> <code>std.Json for f64</code> <code>std.Json for i16</code> <code>std.Json for i32</code> <code>std.Json for i64</code> <code>std.Json for i8</code> <code>std.Json for std.json.Token</code> <code>impl&lt;T: std.Json> std.Json for std.Map&lt;str, T></code> <code>impl&lt;T: std.Json> std.Json for Option&lt;T></code> <code>std.Json for str</code> <code>std.Json for u16</code> <code>std.Json for u32</code> <code>std.Json for u64</code> <code>std.Json for u8</code> <code>impl&lt;T: std.Json> std.Json for Vec&lt;T></code> <code>std.Eq for std.json.Bad</code> <code>std.Eq for std.json.Location</code> <code>std.Eq for std.json.Token</code> <code>std.Show for std.json.Bad</code> <code>std.Show for std.json.Location</code> <code>std.Show for std.json.Token</code></p>


## std/json/cursor.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-json-Cursor"><a class="ref-name" href="#std-json-Cursor">std.json.Cursor</a></div>

```blood sig
pub struct std.json.Cursor
```

Zero-allocation, zero-copy streaming JSON scanner and navigator over a borrowed `[u8]` slice.

<div class="ref-item" id="std-json-Field"><a class="ref-name" href="#std-json-Field">std.json.Field</a></div>

```blood sig
pub struct std.json.Field
```

One object member yielded by `std.json.Cursor.next_field`: its raw unquoted JSON key slice and a `Cursor` positioned at its value.

<div class="ref-item" id="std-json-KeyNeedle"><a class="ref-name" href="#std-json-KeyNeedle">std.json.KeyNeedle</a></div>

```blood sig
pub struct std.json.KeyNeedle
```

A prepared object-key matcher holding the key length, first and last 8-byte words, and the owned key bytes for escaped or long-key fallback.

<div class="ref-item" id="std-json-Pull"><a class="ref-name" href="#std-json-Pull">std.json.Pull</a></div>

```blood sig
pub struct std.json.Pull
```

In-place, single-pass pull parser over a borrowed JSON byte slice.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-json-Kind"><a class="ref-name" href="#std-json-Kind">std.json.Kind</a></div>

```blood sig
pub enum std.json.Kind
```

The RFC 8259 value kind shared by `Value`, `Doc`, `Cursor`, and `Pull`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-json-Cursor-as_bool"><a class="ref-name" href="#std-json-Cursor-as_bool">std.json.Cursor.as_bool</a></div>

```blood sig
pub fn std.json.Cursor.as_bool(c: std.json.Cursor) -> bool fails { std.json.Bad }
```

Decodes the JSON boolean at `c`.

<div class="ref-item" id="std-json-Cursor-as_f64"><a class="ref-name" href="#std-json-Cursor-as_f64">std.json.Cursor.as_f64</a></div>

```blood sig
pub fn std.json.Cursor.as_f64(c: std.json.Cursor) -> f64 fails { std.json.Bad }
```

Decodes the RFC 8259 number at `c` as an IEEE-754 `f64`.

<div class="ref-item" id="std-json-Cursor-as_i64"><a class="ref-name" href="#std-json-Cursor-as_i64">std.json.Cursor.as_i64</a></div>

```blood sig
pub fn std.json.Cursor.as_i64(c: std.json.Cursor) -> i64 fails { std.json.Bad }
```

Decodes the RFC 8259 signed 64-bit integer at `c`.

<div class="ref-item" id="std-json-Cursor-as_null"><a class="ref-name" href="#std-json-Cursor-as_null">std.json.Cursor.as_null</a></div>

```blood sig
pub fn std.json.Cursor.as_null(c: std.json.Cursor) fails { std.json.Bad }
```

Validates that the value at `c` is JSON `null`.

<div class="ref-item" id="std-json-Cursor-as_str"><a class="ref-name" href="#std-json-Cursor-as_str">std.json.Cursor.as_str</a></div>

```blood sig
pub fn std.json.Cursor.as_str(c: std.json.Cursor) -> str fails { std.json.Bad }
```

Decodes and unescapes the JSON string at `c` into an owned `str`.

<div class="ref-item" id="std-json-Cursor-as_str_raw"><a class="ref-name" href="#std-json-Cursor-as_str_raw">std.json.Cursor.as_str_raw</a></div>

```blood sig
pub fn std.json.Cursor.as_str_raw(c: std.json.Cursor) -> [u8] fails { std.json.Bad }
```

Strictly validates the JSON string at `c` (UTF-8, escapes, surrogate pairs, no raw controls) and returns its zero-copy unquoted raw byte slice.

<div class="ref-item" id="std-json-Cursor-as_u64"><a class="ref-name" href="#std-json-Cursor-as_u64">std.json.Cursor.as_u64</a></div>

```blood sig
pub fn std.json.Cursor.as_u64(c: std.json.Cursor) -> u64 fails { std.json.Bad }
```

Decodes the RFC 8259 unsigned 64-bit integer at `c` (rejecting negative numbers and `-0`).

<div class="ref-item" id="std-json-Cursor-at_end"><a class="ref-name" href="#std-json-Cursor-at_end">std.json.Cursor.at_end</a></div>

```blood sig
pub fn std.json.Cursor.at_end(c: std.json.Cursor) -> bool
```

True iff only RFC 8259 whitespace (or nothing) remains from the cursor's current offset.

<div class="ref-item" id="std-json-Cursor-bool_or"><a class="ref-name" href="#std-json-Cursor-bool_or">std.json.Cursor.bool_or</a></div>

```blood sig
pub fn std.json.Cursor.bool_or(c: std.json.Cursor, key: str, fallback: bool) -> bool fails { std.json.Bad }
```

Decodes boolean field `key` via `opt_bool`, returning `fallback` when absent or `null`.

<div class="ref-item" id="std-json-Cursor-decode"><a class="ref-name" href="#std-json-Cursor-decode">std.json.Cursor.decode</a></div>

```blood sig
pub fn std.json.Cursor.decode<T: std.Json>(c: std.json.Cursor) -> T fails { std.json.Bad }
```

Decodes the complete JSON value at `c` using `T`'s [`std.Json`](std-json.html#std-Json) implementation (for example `c.decode<std.json.Value>()` or a derived record) without advancing `c`, enforcing `std.json.MAX_DEPTH` from `c`'s depth.

<div class="ref-item" id="std-json-Cursor-f64_or"><a class="ref-name" href="#std-json-Cursor-f64_or">std.json.Cursor.f64_or</a></div>

```blood sig
pub fn std.json.Cursor.f64_or(c: std.json.Cursor, key: str, fallback: f64) -> f64 fails { std.json.Bad }
```

Decodes IEEE-754 `f64` field `key` via `opt_f64`, returning `fallback` when absent or `null`.

<div class="ref-item" id="std-json-Cursor-field"><a class="ref-name" href="#std-json-Cursor-field">std.json.Cursor.field</a></div>

```blood sig
pub fn std.json.Cursor.field(c: std.json.Cursor, key: str) -> std.json.Cursor fails { std.json.Bad }
```

Looks up the first member of the JSON object at `c` whose unescaped key equals `key`, returning a child `Cursor` positioned at its value.

<div class="ref-item" id="std-json-Cursor-get_field"><a class="ref-name" href="#std-json-Cursor-get_field">std.json.Cursor.get_field</a></div>

```blood sig
pub fn std.json.Cursor.get_field(c: std.json.Cursor, key: str) -> Option<std.json.Cursor> fails { std.json.Bad }
```

Looks up the first member of the JSON object at `c` whose unescaped key equals `key`, returning `.None` only when no member matches (JSON `null` returns `.Some` positioned at `null`).

<div class="ref-item" id="std-json-Cursor-i64_or"><a class="ref-name" href="#std-json-Cursor-i64_or">std.json.Cursor.i64_or</a></div>

```blood sig
pub fn std.json.Cursor.i64_or(c: std.json.Cursor, key: str, fallback: i64) -> i64 fails { std.json.Bad }
```

Decodes signed 64-bit integer field `key` via `opt_i64`, returning `fallback` when absent or `null`.

<div class="ref-item" id="std-json-Cursor-index"><a class="ref-name" href="#std-json-Cursor-index">std.json.Cursor.index</a></div>

```blood sig
pub fn std.json.Cursor.index(c: std.json.Cursor, i: u64) -> std.json.Cursor fails { std.json.Bad }
```

Looks up element `i` (0-based) of the JSON array at `c`, returning a child `Cursor` positioned at that element.

<div class="ref-item" id="std-json-Cursor-kind"><a class="ref-name" href="#std-json-Cursor-kind">std.json.Cursor.kind</a></div>

```blood sig
pub fn std.json.Cursor.kind(c: std.json.Cursor) -> std.json.Kind fails { std.json.Bad }
```

Peeks the RFC 8259 value kind at `c` without advancing `c` (validating the full scalar token and delimiter for `Null`, `Bool`, and `Number`, and peeking the opening `{`, `[`, or `"` for containers and strings).

<div class="ref-item" id="std-json-Cursor-new"><a class="ref-name" href="#std-json-Cursor-new">std.json.Cursor.new</a></div>

```blood sig
pub fn std.json.Cursor.new(src: [u8]) -> std.json.Cursor
```

Creates a zero-allocation cursor positioned at byte 0 of `src`.

<div class="ref-item" id="std-json-Cursor-next_doc"><a class="ref-name" href="#std-json-Cursor-next_doc">std.json.Cursor.next_doc</a></div>

```blood sig
pub fn std.json.Cursor.next_doc(mut c: std.json.Cursor) -> Option<std.json.Cursor> fails { std.json.Bad }
```

Streams the next top-level JSON document from an NDJSON or concatenated-JSON stream, returning a bounded child `Cursor` over that document and advancing `c` past it.

<div class="ref-item" id="std-json-Cursor-next_elem"><a class="ref-name" href="#std-json-Cursor-next_elem">std.json.Cursor.next_elem</a></div>

```blood sig
pub fn std.json.Cursor.next_elem(mut c: std.json.Cursor) -> Option<std.json.Cursor> fails { std.json.Bad }
```

Yields the next element of the JSON array at `c` as a bounded child `Cursor`, advancing `c` past it.

<div class="ref-item" id="std-json-Cursor-next_field"><a class="ref-name" href="#std-json-Cursor-next_field">std.json.Cursor.next_field</a></div>

```blood sig
pub fn std.json.Cursor.next_field(mut c: std.json.Cursor) -> Option<std.json.Field> fails { std.json.Bad }
```

Yields the next member of the JSON object at `c` as a `std.json.Field` (raw unquoted key slice + bounded value `Cursor`), advancing `c` past it.

<div class="ref-item" id="std-json-Cursor-offset"><a class="ref-name" href="#std-json-Cursor-offset">std.json.Cursor.offset</a></div>

```blood sig
pub fn std.json.Cursor.offset(c: std.json.Cursor) -> u64
```

Current byte offset within the cursor's slice.

<div class="ref-item" id="std-json-Cursor-opt_bool"><a class="ref-name" href="#std-json-Cursor-opt_bool">std.json.Cursor.opt_bool</a></div>

```blood sig
pub fn std.json.Cursor.opt_bool(c: std.json.Cursor, key: str) -> Option<bool> fails { std.json.Bad }
```

Decodes the optional JSON boolean field `key`, returning `.None` when `key` is absent or `null`.

<div class="ref-item" id="std-json-Cursor-opt_f64"><a class="ref-name" href="#std-json-Cursor-opt_f64">std.json.Cursor.opt_f64</a></div>

```blood sig
pub fn std.json.Cursor.opt_f64(c: std.json.Cursor, key: str) -> Option<f64> fails { std.json.Bad }
```

Decodes the optional RFC 8259 number field `key` as an IEEE-754 `f64`, returning `.None` when `key` is absent or `null`.

<div class="ref-item" id="std-json-Cursor-opt_field"><a class="ref-name" href="#std-json-Cursor-opt_field">std.json.Cursor.opt_field</a></div>

```blood sig
pub fn std.json.Cursor.opt_field(c: std.json.Cursor, key: str) -> Option<std.json.Cursor> fails { std.json.Bad }
```

Like `get_field`, returning `.None` when `key` is absent or its first matching value is JSON `null`.

<div class="ref-item" id="std-json-Cursor-opt_i64"><a class="ref-name" href="#std-json-Cursor-opt_i64">std.json.Cursor.opt_i64</a></div>

```blood sig
pub fn std.json.Cursor.opt_i64(c: std.json.Cursor, key: str) -> Option<i64> fails { std.json.Bad }
```

Decodes the optional RFC 8259 signed 64-bit integer field `key`, returning `.None` when `key` is absent or `null`.

<div class="ref-item" id="std-json-Cursor-opt_str"><a class="ref-name" href="#std-json-Cursor-opt_str">std.json.Cursor.opt_str</a></div>

```blood sig
pub fn std.json.Cursor.opt_str(c: std.json.Cursor, key: str) -> Option<str> fails { std.json.Bad }
```

Decodes the optional JSON string field `key` into an owned, unescaped `str`, returning `.None` when `key` is absent or `null`.

<div class="ref-item" id="std-json-Cursor-opt_str_raw"><a class="ref-name" href="#std-json-Cursor-opt_str_raw">std.json.Cursor.opt_str_raw</a></div>

```blood sig
pub fn std.json.Cursor.opt_str_raw(c: std.json.Cursor, key: str) -> Option<[u8]> fails { std.json.Bad }
```

Strictly validates and returns the optional JSON string field `key` as a zero-copy unquoted raw byte slice, returning `.None` when `key` is absent or `null`.

<div class="ref-item" id="std-json-Cursor-opt_u64"><a class="ref-name" href="#std-json-Cursor-opt_u64">std.json.Cursor.opt_u64</a></div>

```blood sig
pub fn std.json.Cursor.opt_u64(c: std.json.Cursor, key: str) -> Option<u64> fails { std.json.Bad }
```

Decodes the optional RFC 8259 unsigned 64-bit integer field `key` (rejecting negative numbers and `-0`), returning `.None` when `key` is absent or `null`.

<div class="ref-item" id="std-json-Cursor-raw"><a class="ref-name" href="#std-json-Cursor-raw">std.json.Cursor.raw</a></div>

```blood sig
pub fn std.json.Cursor.raw(c: std.json.Cursor) -> [u8] fails { std.json.Bad }
```

Validates and returns the exact zero-copy raw JSON byte slice of the value at `c` without advancing `c`.

<div class="ref-item" id="std-json-Cursor-skip_value"><a class="ref-name" href="#std-json-Cursor-skip_value">std.json.Cursor.skip_value</a></div>

```blood sig
pub fn std.json.Cursor.skip_value(mut c: std.json.Cursor) fails { std.json.Bad }
```

Advances `c` past one complete, strictly validated RFC 8259 value (enforcing `MAX_DEPTH` and `c`'s depth-dependent scalar boundary contract), leaving `c` unchanged on failure.

<div class="ref-item" id="std-json-Cursor-str_or"><a class="ref-name" href="#std-json-Cursor-str_or">std.json.Cursor.str_or</a></div>

```blood sig
pub fn std.json.Cursor.str_or(c: std.json.Cursor, key: str, fallback: str) -> str fails { std.json.Bad }
```

Decodes string field `key` via `opt_str`, returning `fallback.clone()` when absent or `null`.

<div class="ref-item" id="std-json-Cursor-to_pull"><a class="ref-name" href="#std-json-Cursor-to_pull">std.json.Cursor.to_pull</a></div>

```blood sig
pub fn std.json.Cursor.to_pull(c: std.json.Cursor) -> std.json.Pull fails { std.json.Bad }
```

Converts a value-positioned `Cursor` into an in-place [`std.json.Pull`](std-json.html#std-json-Pull) without allocating.

<div class="ref-item" id="std-json-Cursor-u64_or"><a class="ref-name" href="#std-json-Cursor-u64_or">std.json.Cursor.u64_or</a></div>

```blood sig
pub fn std.json.Cursor.u64_or(c: std.json.Cursor, key: str, fallback: u64) -> u64 fails { std.json.Bad }
```

Decodes unsigned 64-bit integer field `key` via `opt_u64`, returning `fallback` when absent or `null`.

<div class="ref-item" id="std-json-Field-key_eq"><a class="ref-name" href="#std-json-Field-key_eq">std.json.Field.key_eq</a></div>

```blood sig
pub fn std.json.Field.key_eq(f: std.json.Field, want: str) -> bool
```

Zero-allocation comparison between `f.key_raw` (handling any RFC 8259 escapes) and `want`.

<div class="ref-item" id="std-json-Field-key_str"><a class="ref-name" href="#std-json-Field-key_str">std.json.Field.key_str</a></div>

```blood sig
pub fn std.json.Field.key_str(f: std.json.Field) -> str fails { std.json.Bad }
```

Decodes and unescapes `f.key_raw` into an owned `str`.

<div class="ref-item" id="std-json-key_eq"><a class="ref-name" href="#std-json-key_eq">std.json.key_eq</a></div>

```blood sig
pub fn std.json.key_eq(raw: [u8], want: str) -> bool
```

Zero-allocation comparison between a raw unquoted JSON key slice (handling any RFC 8259 escapes, as yielded by [`std.json.Pull.next_field_key`](std-json.html#std-json-Pull-next_field_key) or `Field.key_raw`) and `want`.

<div class="ref-item" id="std-json-key_str"><a class="ref-name" href="#std-json-key_str">std.json.key_str</a></div>

```blood sig
pub fn std.json.key_str(raw: [u8]) -> str fails { std.json.Bad }
```

Decodes and unescapes a raw unquoted JSON key slice (as yielded by [`std.json.Pull.next_field_key`](std-json.html#std-json-Pull-next_field_key) or `Field.key_raw`) into an owned `str`.

<div class="ref-item" id="std-json-KeyNeedle-eq_raw"><a class="ref-name" href="#std-json-KeyNeedle-eq_raw">std.json.KeyNeedle.eq_raw</a></div>

```blood sig
pub fn std.json.KeyNeedle.eq_raw(n: std.json.KeyNeedle, raw: [u8]) -> bool
```

Whether a validated raw JSON key body `raw` equals the prepared needle's unescaped key, handling arbitrary RFC 8259 escapes and all key lengths.

<div class="ref-item" id="std-json-KeyNeedle-new"><a class="ref-name" href="#std-json-KeyNeedle-new">std.json.KeyNeedle.new</a></div>

```blood sig
pub fn std.json.KeyNeedle.new(want: str) -> std.json.KeyNeedle
```

Prepares a key matcher for `want`.

<div class="ref-item" id="std-json-Pull-at_end"><a class="ref-name" href="#std-json-Pull-at_end">std.json.Pull.at_end</a></div>

```blood sig
pub fn std.json.Pull.at_end(p: std.json.Pull) -> bool
```

True iff the top-level JSON value has been completely consumed (`depth == 0`, no unread value remaining) and only RFC 8259 whitespace (or nothing) follows.

<div class="ref-item" id="std-json-Pull-decode"><a class="ref-name" href="#std-json-Pull-decode">std.json.Pull.decode</a></div>

```blood sig
pub fn std.json.Pull.decode<T: std.Json>(mut p: std.json.Pull) -> T fails { std.json.Bad }
```

Decodes and consumes one complete JSON value at the parser's value position using `T`'s [`std.Json`](std-json.html#std-Json) implementation (for example `p.decode<std.json.Value>()` or a derived record), enforcing `std.json.MAX_DEPTH` from the parser's current depth.

<div class="ref-item" id="std-json-Pull-enter_array"><a class="ref-name" href="#std-json-Pull-enter_array">std.json.Pull.enter_array</a></div>

```blood sig
pub fn std.json.Pull.enter_array(mut p: std.json.Pull) fails { std.json.Bad }
```

Enters a JSON array at a value position, consuming its opening `[` and enforcing `std.json.MAX_DEPTH`.

<div class="ref-item" id="std-json-Pull-enter_object"><a class="ref-name" href="#std-json-Pull-enter_object">std.json.Pull.enter_object</a></div>

```blood sig
pub fn std.json.Pull.enter_object(mut p: std.json.Pull) fails { std.json.Bad }
```

Enters a JSON object at a value position, consuming its opening `{` and enforcing `std.json.MAX_DEPTH`.

<div class="ref-item" id="std-json-Pull-new"><a class="ref-name" href="#std-json-Pull-new">std.json.Pull.new</a></div>

```blood sig
pub fn std.json.Pull.new(src: [u8]) -> std.json.Pull
```

Creates an in-place pull parser at byte 0 of `src` with the default `Surrogates.Replace` policy (unpaired UTF-16 surrogate escapes decode to `U+FFFD`).

<div class="ref-item" id="std-json-Pull-next_doc"><a class="ref-name" href="#std-json-Pull-next_doc">std.json.Pull.next_doc</a></div>

```blood sig
pub fn std.json.Pull.next_doc(mut p: std.json.Pull) -> Option<std.json.Kind> fails { std.json.Bad }
```

Advances a top-level pull parser (before the first value or after a completed one) past RFC 8259 whitespace to the next document in an NDJSON or concatenated-JSON stream, returning its kind (or `.None` once only whitespace remains, leaving `at_end() == false` if no document was ever read).

<div class="ref-item" id="std-json-Pull-next_elem_kind"><a class="ref-name" href="#std-json-Pull-next_elem_kind">std.json.Pull.next_elem_kind</a></div>

```blood sig
pub fn std.json.Pull.next_elem_kind(mut p: std.json.Pull) -> Option<std.json.Kind> fails { std.json.Bad }
```

Peeks the next array element kind, consuming the separator (`,` or closing `]`) first and leaving the parser positioned at the unread value.

<div class="ref-item" id="std-json-Pull-next_field_key"><a class="ref-name" href="#std-json-Pull-next_field_key">std.json.Pull.next_field_key</a></div>

```blood sig
pub fn std.json.Pull.next_field_key(mut p: std.json.Pull) -> Option<[u8]> fails { std.json.Bad }
```

Positions the parser at the next object member's value, returning its raw unquoted key slice.

<div class="ref-item" id="std-json-Pull-next_field_key_bytes"><a class="ref-name" href="#std-json-Pull-next_field_key_bytes">std.json.Pull.next_field_key_bytes</a></div>

```blood sig
pub fn std.json.Pull.next_field_key_bytes(mut p: std.json.Pull, mut scratch: std.bytes.Bytes) -> Option<[u8]> from { p, scratch } fails { std.json.Bad }
```

Advances like [`std.json.Pull.next_field_key`](std-json.html#std-json-Pull-next_field_key) and borrows the decoded UTF-8 key.

<div class="ref-item" id="std-json-Pull-offset"><a class="ref-name" href="#std-json-Pull-offset">std.json.Pull.offset</a></div>

```blood sig
pub fn std.json.Pull.offset(p: std.json.Pull) -> u64
```

Current byte offset within the parser's slice.

<div class="ref-item" id="std-json-Pull-peek_kind"><a class="ref-name" href="#std-json-Pull-peek_kind">std.json.Pull.peek_kind</a></div>

```blood sig
pub fn std.json.Pull.peek_kind(p: std.json.Pull) -> std.json.Kind fails { std.json.Bad }
```

Peeks the kind of the unread value at the parser's value position without consuming it.

<div class="ref-item" id="std-json-Pull-read_bool"><a class="ref-name" href="#std-json-Pull-read_bool">std.json.Pull.read_bool</a></div>

```blood sig
pub fn std.json.Pull.read_bool(mut p: std.json.Pull) -> bool fails { std.json.Bad }
```

Validates and consumes a JSON boolean at the parser's value position.

<div class="ref-item" id="std-json-Pull-read_f64"><a class="ref-name" href="#std-json-Pull-read_f64">std.json.Pull.read_f64</a></div>

```blood sig
pub fn std.json.Pull.read_f64(mut p: std.json.Pull) -> f64 fails { std.json.Bad }
```

Validates and consumes a finite RFC 8259 number as IEEE-754 `f64` at the parser's value position.

<div class="ref-item" id="std-json-Pull-read_i64"><a class="ref-name" href="#std-json-Pull-read_i64">std.json.Pull.read_i64</a></div>

```blood sig
pub fn std.json.Pull.read_i64(mut p: std.json.Pull) -> i64 fails { std.json.Bad }
```

Validates and consumes a signed RFC 8259 integer at the parser's value position.

<div class="ref-item" id="std-json-Pull-read_null"><a class="ref-name" href="#std-json-Pull-read_null">std.json.Pull.read_null</a></div>

```blood sig
pub fn std.json.Pull.read_null(mut p: std.json.Pull) fails { std.json.Bad }
```

Validates and consumes JSON `null` at the parser's value position.

<div class="ref-item" id="std-json-Pull-read_raw"><a class="ref-name" href="#std-json-Pull-read_raw">std.json.Pull.read_raw</a></div>

```blood sig
pub fn std.json.Pull.read_raw(mut p: std.json.Pull) -> [u8] fails { std.json.Bad }
```

Validates and consumes one complete JSON value at the parser's value position, returning its trimmed raw RFC 8259 byte slice (matching [`std.json.Cursor.raw`](std-json.html#std-json-Cursor-raw)).

<div class="ref-item" id="std-json-Pull-read_str"><a class="ref-name" href="#std-json-Pull-read_str">std.json.Pull.read_str</a></div>

```blood sig
pub fn std.json.Pull.read_str(mut p: std.json.Pull) -> str fails { std.json.Bad }
```

Validates, consumes, and unescapes a JSON string (honoring the parser's `Surrogates` policy) at the parser's value position into an owned `str` (inline up to 23 bytes; longer strings allocate, matching [`std.json.Cursor.as_str`](std-json.html#std-json-Cursor-as_str)).

<div class="ref-item" id="std-json-Pull-read_str_bytes"><a class="ref-name" href="#std-json-Pull-read_str_bytes">std.json.Pull.read_str_bytes</a></div>

```blood sig
pub fn std.json.Pull.read_str_bytes(mut p: std.json.Pull, mut scratch: std.bytes.Bytes) -> [u8] from { p, scratch } fails { std.json.Bad }
```

Validates and consumes a string, borrowing its decoded UTF-8 bytes.

<div class="ref-item" id="std-json-Pull-read_str_raw"><a class="ref-name" href="#std-json-Pull-read_str_raw">std.json.Pull.read_str_raw</a></div>

```blood sig
pub fn std.json.Pull.read_str_raw(mut p: std.json.Pull) -> [u8] fails { std.json.Bad }
```

Validates and consumes a JSON string, returning its zero-copy unquoted raw byte slice.

<div class="ref-item" id="std-json-Pull-read_u64"><a class="ref-name" href="#std-json-Pull-read_u64">std.json.Pull.read_u64</a></div>

```blood sig
pub fn std.json.Pull.read_u64(mut p: std.json.Pull) -> u64 fails { std.json.Bad }
```

Validates and consumes an unsigned RFC 8259 integer at the parser's value position (rejecting negative numbers, `-0`, fractions, exponents, and overflow).

<div class="ref-item" id="std-json-Pull-skip_value"><a class="ref-name" href="#std-json-Pull-skip_value">std.json.Pull.skip_value</a></div>

```blood sig
pub fn std.json.Pull.skip_value(mut p: std.json.Pull) fails { std.json.Bad }
```

Skips one complete unread JSON value at the parser's value position, strictly validating RFC 8259, UTF-8, escapes (honoring `Surrogates`), and `std.json.MAX_DEPTH`.

<div class="ref-item" id="std-json-Pull-with_surrogates"><a class="ref-name" href="#std-json-Pull-with_surrogates">std.json.Pull.with_surrogates</a></div>

```blood sig
pub fn std.json.Pull.with_surrogates(src: [u8], surrogates: std.json.Surrogates) -> std.json.Pull
```

Creates an in-place pull parser at byte 0 of `src` honoring `surrogates` across every string, key, raw-value, decode, and skip method (matching [`std.json.Doc.parse_with`](std-json.html#std-json-Doc-parse_with) and [`std.json.Framer.with_options`](std-json.html#std-json-Framer-with_options)).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>Eq for PullState</code> <code>std.Eq for std.json.Kind</code> <code>std.Show for std.json.Kind</code></p>


## std/json/doc.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-json-Doc"><a class="ref-name" href="#std-json-Doc">std.json.Doc</a></div>

```blood sig
pub struct Doc
```

Flat-arena DOM for a single validated RFC 8259 JSON document.

<div class="ref-item" id="std-json-DocElems"><a class="ref-name" href="#std-json-DocElems">std.json.DocElems</a></div>

```blood sig
pub struct DocElems
```

Cursor over an array's elements.

<div class="ref-item" id="std-json-DocField"><a class="ref-name" href="#std-json-DocField">std.json.DocField</a></div>

```blood sig
pub struct DocField
```

Zero-copy object member yielded by `DocFields.next`: decoded UTF-8 key bytes and a `DocNode` positioned at its value (mirrors [`std.json.Field`](std-json.html#std-json-Field)).

<div class="ref-item" id="std-json-DocFields"><a class="ref-name" href="#std-json-DocFields">std.json.DocFields</a></div>

```blood sig
pub struct DocFields
```

Cursor over an object's members (both plain and shape-compressed).

<div class="ref-item" id="std-json-DocNode"><a class="ref-name" href="#std-json-DocNode">std.json.DocNode</a></div>

```blood sig
pub struct DocNode
```

Borrowed, 16-byte `Copy` handle to one validated value inside a `Doc`.

<div class="ref-item" id="std-json-ParseOptions"><a class="ref-name" href="#std-json-ParseOptions">std.json.ParseOptions</a></div>

```blood sig
pub struct ParseOptions
```

Options for `Doc.parse_with` and `Doc.parse_bytes_with` (matching `FramerOptions` and `PrettyOptions`).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-json-Doc-decode"><a class="ref-name" href="#std-json-Doc-decode">std.json.Doc.decode</a></div>

```blood sig
pub fn Doc.decode<T: std.Json>(doc: Doc) -> T fails { std.json.Bad }
```

Re-parses `doc` directly from its source slice using `T`'s [`std.Json`](std-json.html#std-Json) implementation without re-encoding (delegates to [`std.json.decode_bytes`](std-json.html#std-json-decode_bytes), which applies default [`std.json.MAX_DEPTH`](std-json.html#std-json-MAX_DEPTH) and `Surrogates.Replace`; use `Doc.to_value` for documents parsed with a deeper `ParseOptions.max_depth`).

<div class="ref-item" id="std-json-Doc-is_empty"><a class="ref-name" href="#std-json-Doc-is_empty">std.json.Doc.is_empty</a></div>

```blood sig
pub fn Doc.is_empty(doc: Doc) -> bool
```

`true` when `doc` holds no parsed value (freshly created with `Doc.new`, cleared with `Doc.reset`, or after a failed `parse_into*` call).

<div class="ref-item" id="std-json-Doc-new"><a class="ref-name" href="#std-json-Doc-new">std.json.Doc.new</a></div>

```blood sig
pub fn Doc.new() -> Doc
```

Creates an empty `Doc` with no heap allocations, ready to be populated with `Doc.parse_into` or `Doc.parse_bytes_into`.

<div class="ref-item" id="std-json-Doc-parse"><a class="ref-name" href="#std-json-Doc-parse">std.json.Doc.parse</a></div>

```blood sig
pub fn Doc.parse(text: str) -> Doc fails { std.json.Bad }
```

Parses one complete RFC 8259 JSON document from a `str` with default `ParseOptions` (`max_depth = std.json.MAX_DEPTH`, `surrogates = .Replace`, matching [`std.json.Value.parse`](std-json.html#std-json-Value-parse)).

<div class="ref-item" id="std-json-Doc-parse_bytes"><a class="ref-name" href="#std-json-Doc-parse_bytes">std.json.Doc.parse_bytes</a></div>

```blood sig
pub fn Doc.parse_bytes(bytes: [u8]) -> Doc fails { std.json.Bad }
```

Parses one complete RFC 8259 JSON document from raw UTF-8 `bytes` with default `ParseOptions` (matching [`std.json.Value.parse_bytes`](std-json.html#std-json-Value-parse_bytes)).

<div class="ref-item" id="std-json-Doc-parse_bytes_into"><a class="ref-name" href="#std-json-Doc-parse_bytes_into">std.json.Doc.parse_bytes_into</a></div>

```blood sig
pub fn Doc.parse_bytes_into(mut doc: Doc, bytes: [u8]) fails { std.json.Bad }
```

Clears `doc` and parses `bytes` with default `ParseOptions` (validating UTF-8 in every raw string), reusing `doc`'s retained buffers.

<div class="ref-item" id="std-json-Doc-parse_bytes_into_with"><a class="ref-name" href="#std-json-Doc-parse_bytes_into_with">std.json.Doc.parse_bytes_into_with</a></div>

```blood sig
pub fn Doc.parse_bytes_into_with(mut doc: Doc, bytes: [u8], options: ParseOptions) fails { std.json.Bad }
```

Clears `doc` and parses one complete RFC 8259 JSON document from `bytes` with `options`, validating UTF-8 in every raw string, copying `bytes` into `doc`'s retained source buffer, and reusing its tape, unescape, shape, and spill buffers.

<div class="ref-item" id="std-json-Doc-parse_bytes_with"><a class="ref-name" href="#std-json-Doc-parse_bytes_with">std.json.Doc.parse_bytes_with</a></div>

```blood sig
pub fn Doc.parse_bytes_with(bytes: [u8], options: ParseOptions) -> Doc fails { std.json.Bad }
```

Parses one complete RFC 8259 JSON document from `bytes` with `options`, validating UTF-8 in every raw string.

<div class="ref-item" id="std-json-Doc-parse_into"><a class="ref-name" href="#std-json-Doc-parse_into">std.json.Doc.parse_into</a></div>

```blood sig
pub fn Doc.parse_into(mut doc: Doc, text: str) fails { std.json.Bad }
```

Clears `doc` and parses `text` with default `ParseOptions`, reusing `doc`'s retained buffers.

<div class="ref-item" id="std-json-Doc-parse_into_with"><a class="ref-name" href="#std-json-Doc-parse_into_with">std.json.Doc.parse_into_with</a></div>

```blood sig
pub fn Doc.parse_into_with(mut doc: Doc, text: str, options: ParseOptions) fails { std.json.Bad }
```

Clears `doc` and parses one complete RFC 8259 JSON document from `text` with `options`, copying `text` into `doc`'s retained source buffer and reusing its tape, unescape, shape, and spill buffers.

<div class="ref-item" id="std-json-Doc-parse_with"><a class="ref-name" href="#std-json-Doc-parse_with">std.json.Doc.parse_with</a></div>

```blood sig
pub fn Doc.parse_with(text: str, options: ParseOptions) -> Doc fails { std.json.Bad }
```

Parses one complete RFC 8259 JSON document from a `str` with `options`.

<div class="ref-item" id="std-json-Doc-raw"><a class="ref-name" href="#std-json-Doc-raw">std.json.Doc.raw</a></div>

```blood sig
pub fn Doc.raw(doc: Doc) -> [u8] from { doc }
```

Trimmed original validated RFC 8259 byte slice of `doc` (leading and trailing ASCII whitespace stripped, matching [`std.json.Cursor.raw`](std-json.html#std-json-Cursor-raw)).

<div class="ref-item" id="std-json-Doc-reset"><a class="ref-name" href="#std-json-Doc-reset">std.json.Doc.reset</a></div>

```blood sig
pub fn Doc.reset(mut doc: Doc)
```

Clears all parsed nodes, unescaped strings, shapes, and scratch buffers in `doc` while retaining their allocated capacity, and drops the reference to its previous source slice.

<div class="ref-item" id="std-json-Doc-root"><a class="ref-name" href="#std-json-Doc-root">std.json.Doc.root</a></div>

```blood sig
pub fn Doc.root(doc: Doc) -> DocNode from { doc }
```

Handle to the root JSON value of `doc`.

<div class="ref-item" id="std-json-Doc-to_value"><a class="ref-name" href="#std-json-Doc-to_value">std.json.Doc.to_value</a></div>

```blood sig
pub fn Doc.to_value(doc: Doc) -> std.json.Value
```

Converts `doc` into an owned [`std.json.Value`](std-json.html#std-json-Value).

<div class="ref-item" id="std-json-DocElems-next"><a class="ref-name" href="#std-json-DocElems-next">std.json.DocElems.next</a></div>

```blood sig
pub fn DocElems.next(mut it: DocElems, n: DocNode) -> Option<DocNode> from { n }
```

Advances `it` over the array `n` that created it, matching `std.bytes.Hits.next` so yielded handles borrow `n` rather than the local cursor.

<div class="ref-item" id="std-json-DocField-key"><a class="ref-name" href="#std-json-DocField-key">std.json.DocField.key</a></div>

```blood sig
pub fn DocField.key(f: DocField) -> [u8] from { f }
```

Borrowed, already-decoded UTF-8 key bytes of `f` without copying.

<div class="ref-item" id="std-json-DocField-key_eq"><a class="ref-name" href="#std-json-DocField-key_eq">std.json.DocField.key_eq</a></div>

```blood sig
pub fn DocField.key_eq(f: DocField, want: str) -> bool
```

Zero-allocation equality check between `f`'s decoded UTF-8 key and `want`.

<div class="ref-item" id="std-json-DocField-key_str"><a class="ref-name" href="#std-json-DocField-key_str">std.json.DocField.key_str</a></div>

```blood sig
pub fn DocField.key_str(f: DocField) -> str
```

Copies `f`'s validated, decoded UTF-8 key into an owned `str`.

<div class="ref-item" id="std-json-DocFields-next"><a class="ref-name" href="#std-json-DocFields-next">std.json.DocFields.next</a></div>

```blood sig
pub fn DocFields.next(mut it: DocFields, n: DocNode) -> Option<DocField> from { n }
```

Advances `it` over the object `n` that created it, matching `std.bytes.Hits.next` so yielded fields borrow `n` rather than the local cursor.

<div class="ref-item" id="std-json-DocNode-as_bool"><a class="ref-name" href="#std-json-DocNode-as_bool">std.json.DocNode.as_bool</a></div>

```blood sig
pub fn DocNode.as_bool(n: DocNode) -> Option<bool>
```

<div class="ref-item" id="std-json-DocNode-as_f64"><a class="ref-name" href="#std-json-DocNode-as_f64">std.json.DocNode.as_f64</a></div>

```blood sig
pub fn DocNode.as_f64(n: DocNode) -> Option<f64>
```

Finite `f64` value for any integer or finite number (`-0` yields `-0.0`; overflow like `1e400` yields `.None`).

<div class="ref-item" id="std-json-DocNode-as_i64"><a class="ref-name" href="#std-json-DocNode-as_i64">std.json.DocNode.as_i64</a></div>

```blood sig
pub fn DocNode.as_i64(n: DocNode) -> Option<i64>
```

Signed integer value when `n` is an exact integer fitting in `i64` (`-0` yields `0`).

<div class="ref-item" id="std-json-DocNode-as_str"><a class="ref-name" href="#std-json-DocNode-as_str">std.json.DocNode.as_str</a></div>

```blood sig
pub fn DocNode.as_str(n: DocNode) -> Option<str>
```

Decoded, unescaped string copied into an owned `str` (inline up to 23 bytes).

<div class="ref-item" id="std-json-DocNode-as_str_bytes"><a class="ref-name" href="#std-json-DocNode-as_str_bytes">std.json.DocNode.as_str_bytes</a></div>

```blood sig
pub fn DocNode.as_str_bytes(n: DocNode) -> Option<[u8]> from { n }
```

Borrowed, decoded UTF-8 bytes of a string node without copying.

<div class="ref-item" id="std-json-DocNode-as_u64"><a class="ref-name" href="#std-json-DocNode-as_u64">std.json.DocNode.as_u64</a></div>

```blood sig
pub fn DocNode.as_u64(n: DocNode) -> Option<u64>
```

Unsigned integer value when `n` is a non-negative integer fitting in `u64` (rejects `-0`).

<div class="ref-item" id="std-json-DocNode-at"><a class="ref-name" href="#std-json-DocNode-at">std.json.DocNode.at</a></div>

```blood sig
pub fn DocNode.at(n: DocNode, index: u64) -> Option<DocNode> from { n }
```

Returns element `index` of an array node (matching `Value.at_view`), or `.None` when `n` is not an array or `index` is out of bounds.

<div class="ref-item" id="std-json-DocNode-elems"><a class="ref-name" href="#std-json-DocNode-elems">std.json.DocNode.elems</a></div>

```blood sig
pub fn DocNode.elems(n: DocNode) -> DocElems
```

Cursor over an array node's elements (empty if `n` is not an array).

<div class="ref-item" id="std-json-DocNode-fields"><a class="ref-name" href="#std-json-DocNode-fields">std.json.DocNode.fields</a></div>

```blood sig
pub fn DocNode.fields(n: DocNode) -> DocFields
```

Cursor over an object node's members in source order (empty if `n` is not an object).

<div class="ref-item" id="std-json-DocNode-get"><a class="ref-name" href="#std-json-DocNode-get">std.json.DocNode.get</a></div>

```blood sig
pub fn DocNode.get(n: DocNode, key: str) -> Option<DocNode> from { n }
```

Looks up `key` in an object node (last-key-wins, matching `Value.get_view`), or `.None` when `n` is not an object or `key` is absent.

<div class="ref-item" id="std-json-DocNode-is_array"><a class="ref-name" href="#std-json-DocNode-is_array">std.json.DocNode.is_array</a></div>

```blood sig
pub fn DocNode.is_array(n: DocNode) -> bool
```

<div class="ref-item" id="std-json-DocNode-is_bool"><a class="ref-name" href="#std-json-DocNode-is_bool">std.json.DocNode.is_bool</a></div>

```blood sig
pub fn DocNode.is_bool(n: DocNode) -> bool
```

<div class="ref-item" id="std-json-DocNode-is_null"><a class="ref-name" href="#std-json-DocNode-is_null">std.json.DocNode.is_null</a></div>

```blood sig
pub fn DocNode.is_null(n: DocNode) -> bool
```

<div class="ref-item" id="std-json-DocNode-is_number"><a class="ref-name" href="#std-json-DocNode-is_number">std.json.DocNode.is_number</a></div>

```blood sig
pub fn DocNode.is_number(n: DocNode) -> bool
```

<div class="ref-item" id="std-json-DocNode-is_object"><a class="ref-name" href="#std-json-DocNode-is_object">std.json.DocNode.is_object</a></div>

```blood sig
pub fn DocNode.is_object(n: DocNode) -> bool
```

<div class="ref-item" id="std-json-DocNode-is_str"><a class="ref-name" href="#std-json-DocNode-is_str">std.json.DocNode.is_str</a></div>

```blood sig
pub fn DocNode.is_str(n: DocNode) -> bool
```

<div class="ref-item" id="std-json-DocNode-kind"><a class="ref-name" href="#std-json-DocNode-kind">std.json.DocNode.kind</a></div>

```blood sig
pub fn DocNode.kind(n: DocNode) -> std.json.Kind
```

The RFC 8259 value kind of `n` (matching [`std.json.Value.kind`](std-json.html#std-json-Value-kind) and [`std.json.Cursor.kind`](std-json.html#std-json-Cursor-kind)).

<div class="ref-item" id="std-json-DocNode-len"><a class="ref-name" href="#std-json-DocNode-len">std.json.DocNode.len</a></div>

```blood sig
pub fn DocNode.len(n: DocNode) -> u64
```

Byte length for strings, element count for arrays, member count for objects, and `0` for `null`, booleans, and numbers (including oversized numbers stored verbatim).

<div class="ref-item" id="std-json-DocNode-raw_bytes"><a class="ref-name" href="#std-json-DocNode-raw_bytes">std.json.DocNode.raw_bytes</a></div>

```blood sig
pub fn DocNode.raw_bytes(n: DocNode) -> [u8] from { n }
```

Borrowed, lossless RFC 8259 source bytes of `n` without leading or trailing whitespace and with zero heap allocations (matching `Doc.raw` at the root and [`std.json.Cursor.raw`](std-json.html#std-json-Cursor-raw)).

<div class="ref-item" id="std-json-DocNode-to_value"><a class="ref-name" href="#std-json-DocNode-to_value">std.json.DocNode.to_value</a></div>

```blood sig
pub fn DocNode.to_value(n: DocNode) -> std.json.Value
```

Converts the subtree rooted at `n` into an owned [`std.json.Value`](std-json.html#std-json-Value) iteratively (no recursion; note [`std.json.Value`](std-json.html#std-json-Value)'s destructor and derived `Eq` remain recursive).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for TapeNode</code> <code>std.Eq for Utf8Check</code></p>


## std/json/dom.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-json-Number"><a class="ref-name" href="#std-json-Number">std.json.Number</a></div>

```blood sig
pub struct std.json.Number
```

<div class="ref-item" id="std-json-ObjectBuilder"><a class="ref-name" href="#std-json-ObjectBuilder">std.json.ObjectBuilder</a></div>

```blood sig
pub struct std.json.ObjectBuilder
```

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-json-Value"><a class="ref-name" href="#std-json-Value">std.json.Value</a></div>

```blood sig
pub enum std.json.Value
```

Any JSON value, for a tool that doesn't know the shape.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-json-MAX_DEPTH"><a class="ref-name" href="#std-json-MAX_DEPTH">std.json.MAX_DEPTH</a></div>

```blood sig
pub const std.json.MAX_DEPTH: u64
```

How deep a typed `from_json` may nest before it refuses: every level is another recursive call, so a host's stack is the real bound and 128 keeps the worst case small.

<div class="ref-item" id="std-json-MAX_VALUE_DEPTH"><a class="ref-name" href="#std-json-MAX_VALUE_DEPTH">std.json.MAX_VALUE_DEPTH</a></div>

```blood sig
pub const std.json.MAX_VALUE_DEPTH: u64
```

The deepest a `Value` document may nest when the caller says its stack holds that much ([`std.json.decode_value_bytes`](std-json.html#std-json-decode_value_bytes)).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-json-decode_value_bytes"><a class="ref-name" href="#std-json-decode_value_bytes">std.json.decode_value_bytes</a></div>

```blood sig
pub fn std.json.decode_value_bytes(bytes: [u8], max_depth: u64) -> std.json.Value fails { std.json.Bad }
```

One `Value` document, refusing past `max_depth` nested containers — never past [`std.json.MAX_VALUE_DEPTH`](std-json.html#std-json-MAX_VALUE_DEPTH).

<div class="ref-item" id="std-json-object"><a class="ref-name" href="#std-json-object">std.json.object</a></div>

```blood sig
pub fn std.json.object() -> std.json.ObjectBuilder
```

<div class="ref-item" id="std-json-ObjectBuilder-finish"><a class="ref-name" href="#std-json-ObjectBuilder-finish">std.json.ObjectBuilder.finish</a></div>

```blood sig
pub fn std.json.ObjectBuilder.finish(move o: std.json.ObjectBuilder) -> std.json.Value
```

<div class="ref-item" id="std-json-ObjectBuilder-push"><a class="ref-name" href="#std-json-ObjectBuilder-push">std.json.ObjectBuilder.push</a></div>

```blood sig
pub fn std.json.ObjectBuilder.push(mut o: std.json.ObjectBuilder, key: str, value: std.json.Value)
```

Adds a member, copying `key` and `value`.

<div class="ref-item" id="std-json-Value-at"><a class="ref-name" href="#std-json-Value-at">std.json.Value.at</a></div>

```blood sig
pub fn std.json.Value.at(v: std.json.Value, i: u64) -> std.json.Value fails { NotFound }
```

<div class="ref-item" id="std-json-Value-get"><a class="ref-name" href="#std-json-Value-get">std.json.Value.get</a></div>

```blood sig
pub fn std.json.Value.get(v: std.json.Value, key: str) -> std.json.Value fails { NotFound }
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Json for std.json.Number</code> <code>std.Json for std.json.Value</code> <code>std.Eq for std.json.Number</code> <code>std.Eq for std.json.Value</code> <code>std.Show for std.json.Number</code></p>


## std/json/emit.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-json-PrettyOptions"><a class="ref-name" href="#std-json-PrettyOptions">std.json.PrettyOptions</a></div>

```blood sig
pub struct std.json.PrettyOptions
```

Options for pretty-printing JSON (`std.json.encode_pretty_with`, `std.json.format_pretty_with`).

<div class="ref-item" id="std-json-PutStrOptions"><a class="ref-name" href="#std-json-PutStrOptions">std.json.PutStrOptions</a></div>

```blood sig
pub struct std.json.PutStrOptions
```

Options controlling optional JSON string escapes beyond RFC 8259's mandatory set (`0x00..=0x1f`, `"`, and `\`).

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-json-DEFAULT_MAX_PRETTY_OUTPUT"><a class="ref-name" href="#std-json-DEFAULT_MAX_PRETTY_OUTPUT">std.json.DEFAULT_MAX_PRETTY_OUTPUT</a></div>

```blood sig
pub const std.json.DEFAULT_MAX_PRETTY_OUTPUT: u64
```

Hard ceiling (64 MiB) on the default output budget used when `PrettyOptions.max_output == 0`, preventing hostile depth × indent amplification from exhausting memory.

<div class="ref-item" id="std-json-MAX_PRETTY_INDENT"><a class="ref-name" href="#std-json-MAX_PRETTY_INDENT">std.json.MAX_PRETTY_INDENT</a></div>

```blood sig
pub const std.json.MAX_PRETTY_INDENT: u64
```

Largest per-level indentation width `std.json.PrettyOptions.indent` honors before clamping, preventing an untrusted or huge indent value from causing unbounded output allocation or CPU work.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-json-bytes_encoded_len"><a class="ref-name" href="#std-json-bytes_encoded_len">std.json.bytes_encoded_len</a></div>

```blood sig
pub fn std.json.bytes_encoded_len(bytes: [u8]) -> u64
```

How many bytes valid UTF-8 `bytes` takes as a JSON string (`put_str_bytes`), without writing.

<div class="ref-item" id="std-json-encode_pretty"><a class="ref-name" href="#std-json-encode_pretty">std.json.encode_pretty</a></div>

```blood sig
pub fn std.json.encode_pretty<T: std.Json>(x: T) -> str
```

`x` as indented JSON with two spaces a level: `std.json.encode_pretty(p)`.

<div class="ref-item" id="std-json-encode_pretty_into"><a class="ref-name" href="#std-json-encode_pretty_into">std.json.encode_pretty_into</a></div>

```blood sig
pub fn std.json.encode_pretty_into<T: std.Json>(x: T, options: std.json.PrettyOptions, mut out: std.bytes.Bytes)
```

Encodes `x` and appends it to `out` as indented JSON, falling back to the compact text if `x` nests past `std.json.MAX_DEPTH` (128 levels), exceeds `options.max_output`, or a custom `std.Json` impl emits invalid JSON.

<div class="ref-item" id="std-json-encode_pretty_with"><a class="ref-name" href="#std-json-encode_pretty_with">std.json.encode_pretty_with</a></div>

```blood sig
pub fn std.json.encode_pretty_with<T: std.Json>(x: T, options: std.json.PrettyOptions) -> str
```

`x` as indented JSON (`std.json.encode_pretty_with(p, std.json.PrettyOptions { indent: 4 })`), falling back to the compact text if `x` nests past `std.json.MAX_DEPTH`, exceeds `options.max_output`, or a custom `std.Json` impl emits invalid JSON.

<div class="ref-item" id="std-json-find_escape"><a class="ref-name" href="#std-json-find_escape">std.json.find_escape</a></div>

```blood sig
pub fn std.json.find_escape(bytes: [u8], from: u64) -> u64
```

First offset in `bytes[from..bytes.len]` that requires RFC 8259 JSON string escaping (`0x00..0x1f`, `"`, or `\`), or `bytes.len` when none does.

<div class="ref-item" id="std-json-format_pretty"><a class="ref-name" href="#std-json-format_pretty">std.json.format_pretty</a></div>

```blood sig
pub fn std.json.format_pretty(raw: str) -> str fails { std.json.Bad }
```

`raw` as indented JSON, two spaces a level: the object `{"a":1}` becomes three lines, with `"a": 1` indented two spaces between the braces.

<div class="ref-item" id="std-json-format_pretty_into"><a class="ref-name" href="#std-json-format_pretty_into">std.json.format_pretty_into</a></div>

```blood sig
pub fn std.json.format_pretty_into(raw: [u8], options: std.json.PrettyOptions, mut out: std.bytes.Bytes) fails { std.json.Bad }
```

Formats `raw` as indented JSON and appends it to `out`, leaving `out` untouched when `raw` isn't exactly one valid JSON document with nothing but whitespace after it or exceeds `options.max_output`.

<div class="ref-item" id="std-json-format_pretty_with"><a class="ref-name" href="#std-json-format_pretty_with">std.json.format_pretty_with</a></div>

```blood sig
pub fn std.json.format_pretty_with(raw: str, options: std.json.PrettyOptions) -> str fails { std.json.Bad }
```

`raw` as indented JSON, two spaces a level by default, keeping existing string escapes and number spellings verbatim (and escaping raw non-ASCII UTF-8 scalars as lowercase `\uXXXX` or UTF-16 surrogate pairs when `options.escape_non_ascii` is `true`).

<div class="ref-item" id="std-json-push_escape_byte"><a class="ref-name" href="#std-json-push_escape_byte">std.json.push_escape_byte</a></div>

```blood sig
pub fn std.json.push_escape_byte(mut out: std.bytes.Bytes, c: u8)
```

Appends the RFC 8259 JSON escape sequence for `c` (`0x00..0x1f`, `"`, or `\`) into `out`.

<div class="ref-item" id="std-json-push_escape_byte_with"><a class="ref-name" href="#std-json-push_escape_byte_with">std.json.push_escape_byte_with</a></div>

```blood sig
pub fn std.json.push_escape_byte_with(mut out: std.bytes.Bytes, c: u8, escape_del: bool)
```

Appends the JSON escape sequence for `c` (`0x00..=0x1f`, `"`, `\`, and `0x7f` DEL as `\u007f` when `escape_del` is true), writing every other byte (including UTF-8 bytes `>= 0x80`) verbatim.

<div class="ref-item" id="std-json-push_str"><a class="ref-name" href="#std-json-push_str">std.json.push_str</a></div>

```blood sig
pub fn std.json.push_str(mut out: std.bytes.Bytes, s: str)
```

Appends `s` as a quoted RFC 8259 JSON string (`"..."`) into `out`.

<div class="ref-item" id="std-json-push_str_bytes"><a class="ref-name" href="#std-json-push_str_bytes">std.json.push_str_bytes</a></div>

```blood sig
pub fn std.json.push_str_bytes(mut out: std.bytes.Bytes, bytes: [u8])
```

Appends valid UTF-8 `bytes` as a quoted RFC 8259 JSON string (`"..."`) into `out`, using inline short-string scanning, 128-byte SIMD `find_escape`, and [`std.bytes.SpareWriter`](std-bytes.html#std-bytes-SpareWriter) writes with zero pre-zeroing.

<div class="ref-item" id="std-json-push_str_bytes_with"><a class="ref-name" href="#std-json-push_str_bytes_with">std.json.push_str_bytes_with</a></div>

```blood sig
pub fn std.json.push_str_bytes_with(mut out: std.bytes.Bytes, bytes: [u8], options: std.json.PutStrOptions)
```

Appends valid UTF-8 `bytes` as a quoted JSON string (`"..."`) into `out` honoring `options`.

<div class="ref-item" id="std-json-push_str_with"><a class="ref-name" href="#std-json-push_str_with">std.json.push_str_with</a></div>

```blood sig
pub fn std.json.push_str_with(mut out: std.bytes.Bytes, s: str, options: std.json.PutStrOptions)
```

Appends `s` as a quoted JSON string (`"..."`) into `out` honoring `options`.

<div class="ref-item" id="std-json-put"><a class="ref-name" href="#std-json-put">std.json.put</a></div>

```blood sig
pub fn std.json.put(mut out: [u8], mut at: u64, s: str)
```

Writes the bytes of `s` as they are.

<div class="ref-item" id="std-json-put_f32"><a class="ref-name" href="#std-json-put_f32">std.json.put_f32</a></div>

```blood sig
pub fn std.json.put_f32(mut out: [u8], mut at: u64, x: f32)
```

Writes `x` as serde_json writes an `f32` (the `zmij` crate's `format_finite`): the shortest decimal that reads back as `x` as an `f32`, the nearest of those, plain from `0.000001` up to 13 integer digits (`-65.61361`), else `1.5e-7` / `1e+13`; NaN and the infinities write `null`.

<div class="ref-item" id="std-json-put_f64"><a class="ref-name" href="#std-json-put_f64">std.json.put_f64</a></div>

```blood sig
pub fn std.json.put_f64(mut out: [u8], mut at: u64, x: f64)
```

Writes `x` as serde_json writes an `f64` (the `zmij` crate's `format_finite`): the shortest decimal that reads back as `x`, the nearest of those, plain from `0.00001` up to 16 integer digits (`100.0`, `0.00012`), else `1.5e-7` / `1e+16`; NaN and the infinities write `null`.

<div class="ref-item" id="std-json-put_raw"><a class="ref-name" href="#std-json-put_raw">std.json.put_raw</a></div>

```blood sig
pub fn std.json.put_raw(mut out: [u8], mut at: u64, s: str) fails { std.json.Bad }
```

Writes `s` as one complete JSON value, unquoted: what `@std.Json(raw: true)` writes and [`std.json.raw_value_at`](std-json.html#std-json-raw_value_at) reads back.

<div class="ref-item" id="std-json-put_raw_or_null"><a class="ref-name" href="#std-json-put_raw_or_null">std.json.put_raw_or_null</a></div>

```blood sig
pub fn std.json.put_raw_or_null(mut out: [u8], mut at: u64, s: str)
```

The writer `@derive(std.Json)` emits for a `raw` field: [`std.json.put_raw`](std-json.html#std-json-put_raw)'s validated write, or the JSON literal `null` when the text is not one complete JSON value.

<div class="ref-item" id="std-json-put_str"><a class="ref-name" href="#std-json-put_str">std.json.put_str</a></div>

```blood sig
pub fn std.json.put_str(mut out: [u8], mut at: u64, s: str)
```

Writes `s` as a quoted RFC 8259 JSON string into `out` at `at`.

<div class="ref-item" id="std-json-put_str_bytes"><a class="ref-name" href="#std-json-put_str_bytes">std.json.put_str_bytes</a></div>

```blood sig
pub fn std.json.put_str_bytes(mut out: [u8], mut at: u64, bytes: [u8])
```

Writes valid UTF-8 `bytes` as a quoted RFC 8259 JSON string into `out` at `at`, escaping `0x00..0x1f`, `"`, and `\` (leaving `0x7f` and valid UTF-8 bytes unescaped).

<div class="ref-item" id="std-json-str_encoded_len"><a class="ref-name" href="#std-json-str_encoded_len">std.json.str_encoded_len</a></div>

```blood sig
pub fn std.json.str_encoded_len(s: str) -> u64
```

How many bytes `s` takes as a JSON string (`put_str`), without writing one.

<div class="ref-item" id="std-json-try_push_str_bytes_spare"><a class="ref-name" href="#std-json-try_push_str_bytes_spare">std.json.try_push_str_bytes_spare</a></div>

```blood sig
pub fn std.json.try_push_str_bytes_spare(mut w: std.bytes.SpareWriter, bytes: [u8]) -> bool
```

Appends valid UTF-8 `bytes` as a quoted RFC 8259 JSON string (`"..."`) into `w` when its full encoded length fits in `w.remaining()`, escaping `0x00..0x1f`, `"`, and `\` (leaving `0x7f` and UTF-8 bytes `>= 0x80` unescaped).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for std.json.PutStrOptions</code> <code>std.Show for std.json.PutStrOptions</code></p>


## std/json/encode.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-json-Doc-encode"><a class="ref-name" href="#std-json-Doc-encode">std.json.Doc.encode</a></div>

```blood sig
pub fn Doc.encode(doc: Doc) -> str
```

Encodes the whole document as compact RFC 8259 JSON (no insignificant whitespace; object members, including duplicate keys, in source order; matches [`std.json.Value.encode`](std-json.html#std-json-Value-encode)).

<div class="ref-item" id="std-json-Doc-encode_into"><a class="ref-name" href="#std-json-Doc-encode_into">std.json.Doc.encode_into</a></div>

```blood sig
pub fn Doc.encode_into(doc: Doc, mut out: std.bytes.Bytes)
```

Appends the compact RFC 8259 encoding of `doc` to `out` (matching [`std.json.format_pretty_into`](std-json.html#std-json-format_pretty_into)).

<div class="ref-item" id="std-json-DocNode-encode"><a class="ref-name" href="#std-json-DocNode-encode">std.json.DocNode.encode</a></div>

```blood sig
pub fn DocNode.encode(n: DocNode) -> str
```

Encodes the subtree rooted at `n` as compact RFC 8259 JSON.

<div class="ref-item" id="std-json-DocNode-encode_into"><a class="ref-name" href="#std-json-DocNode-encode_into">std.json.DocNode.encode_into</a></div>

```blood sig
pub fn DocNode.encode_into(n: DocNode, mut out: std.bytes.Bytes)
```

Appends the compact RFC 8259 encoding of the subtree rooted at `n` to `out`.


## std/json/framer.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-json-Framer"><a class="ref-name" href="#std-json-Framer">std.json.Framer</a></div>

```blood sig
pub struct Framer
```

Incremental, resumable RFC 8259 JSON value framer over arbitrary byte chunks.

<div class="ref-item" id="std-json-FramerOptions"><a class="ref-name" href="#std-json-FramerOptions">std.json.FramerOptions</a></div>

```blood sig
pub struct FramerOptions
```

Configuration for `std.json.Framer`.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-json-FeedResult"><a class="ref-name" href="#std-json-FeedResult">std.json.FeedResult</a></div>

```blood sig
pub enum FeedResult
```

Result of one `Framer.feed`, `Framer.feed_eof`, or `Framer.finish` step.

<div class="ref-item" id="std-json-FramerError"><a class="ref-name" href="#std-json-FramerError">std.json.FramerError</a></div>

```blood sig
pub enum FramerError
```

Why `std.json.Framer` rejected a JSON stream.

<div class="ref-item" id="std-json-ValueSpan"><a class="ref-name" href="#std-json-ValueSpan">std.json.ValueSpan</a></div>

```blood sig
pub enum ValueSpan
```

Where a framed top-level JSON value's bytes live.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-json-Framer-buffered_len"><a class="ref-name" href="#std-json-Framer-buffered_len">std.json.Framer.buffered_len</a></div>

```blood sig
pub fn Framer.buffered_len(f: Framer) -> u64
```

Bytes currently buffered for an incomplete in-flight value spanning chunks.

<div class="ref-item" id="std-json-Framer-depth"><a class="ref-name" href="#std-json-Framer-depth">std.json.Framer.depth</a></div>

```blood sig
pub fn Framer.depth(f: Framer) -> u64
```

Current container nesting depth (`0` at top level).

<div class="ref-item" id="std-json-Framer-feed"><a class="ref-name" href="#std-json-Framer-feed">std.json.Framer.feed</a></div>

```blood sig
pub fn Framer.feed(mut f: Framer, chunk: [u8]) -> FeedResult
```

Feeds a non-final `chunk` of bytes (`eof = false`).

<div class="ref-item" id="std-json-Framer-feed_eof"><a class="ref-name" href="#std-json-Framer-feed_eof">std.json.Framer.feed_eof</a></div>

```blood sig
pub fn Framer.feed_eof(mut f: Framer, chunk: [u8], eof: bool) -> FeedResult
```

Feeds `chunk` with an explicit `eof` flag (`true` on the final chunk).

<div class="ref-item" id="std-json-Framer-finish"><a class="ref-name" href="#std-json-Framer-finish">std.json.Framer.finish</a></div>

```blood sig
pub fn Framer.finish(mut f: Framer) -> FeedResult
```

Signals end-of-stream.

<div class="ref-item" id="std-json-Framer-is_idle"><a class="ref-name" href="#std-json-Framer-is_idle">std.json.Framer.is_idle</a></div>

```blood sig
pub fn Framer.is_idle(f: Framer) -> bool
```

True iff `f` has not failed and is waiting between top-level JSON values.

<div class="ref-item" id="std-json-Framer-new"><a class="ref-name" href="#std-json-Framer-new">std.json.Framer.new</a></div>

```blood sig
pub fn Framer.new() -> Framer
```

Creates a `Framer` with default options (`max_depth = std.json.MAX_DEPTH`, unbounded values).

<div class="ref-item" id="std-json-Framer-reset"><a class="ref-name" href="#std-json-Framer-reset">std.json.Framer.reset</a></div>

```blood sig
pub fn Framer.reset(mut f: Framer)
```

Resets `f` to its initial idle state while retaining options and buffer capacity.

<div class="ref-item" id="std-json-Framer-stream_offset"><a class="ref-name" href="#std-json-Framer-stream_offset">std.json.Framer.stream_offset</a></div>

```blood sig
pub fn Framer.stream_offset(f: Framer) -> u64
```

Total stream bytes consumed since construction or the last `reset()`.

<div class="ref-item" id="std-json-Framer-value"><a class="ref-name" href="#std-json-Framer-value">std.json.Framer.value</a></div>

```blood sig
pub fn Framer.value(f: Framer, chunk: [u8], span: ValueSpan) -> [u8]
```

Resolves a `ValueSpan` returned by `feed`, `feed_eof`, or `finish` into its zero-copy `[u8]` JSON value slice.

<div class="ref-item" id="std-json-Framer-with_options"><a class="ref-name" href="#std-json-Framer-with_options">std.json.Framer.with_options</a></div>

```blood sig
pub fn Framer.with_options(options: FramerOptions) -> Framer
```

Creates a `Framer` with explicit `options`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>Eq for FeedResult</code> <code>Eq for FramerError</code> <code>Eq for FramerOptions</code> <code>Eq for ValueSpan</code> <code>Show for FeedResult</code> <code>Show for FramerError</code> <code>Show for FramerOptions</code> <code>Show for ValueSpan</code></p>


## std/json/parse.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-json-DecodedEscape"><a class="ref-name" href="#std-json-DecodedEscape">std.json.DecodedEscape</a></div>

```blood sig
pub struct std.json.DecodedEscape
```

One decoded JSON backslash escape: its Unicode scalar `cp` and the byte offset `next` past it.

<div class="ref-item" id="std-json-StringSpan"><a class="ref-name" href="#std-json-StringSpan">std.json.StringSpan</a></div>

```blood sig
pub struct std.json.StringSpan
```

Result of validating one quoted JSON string: `end` is the byte offset past its closing `"`, and `has_escape` is true when the body contains at least one backslash escape.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-json-Surrogates"><a class="ref-name" href="#std-json-Surrogates">std.json.Surrogates</a></div>

```blood sig
pub enum std.json.Surrogates
```

How JSON escape decoding handles an unpaired UTF-16 surrogate (`\uD800..\uDFFF`).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-json_digits"><a class="ref-name" href="#std-json_digits">std.json_digits</a></div>

```blood sig
fn std.json_digits(bytes: [u8], from: u64, nd: u64, w: u64) -> (u64, u64)
```

Append decimal digits at `from` to the `nd` digits already in `w`.

<div class="ref-item" id="std-json-check_depth_at"><a class="ref-name" href="#std-json-check_depth_at">std.json.check_depth_at</a></div>

```blood sig
pub fn std.json.check_depth_at(bytes: [u8], start: u64, base_depth: u64) fails { std.json.Bad }
```

Single-pass SWAR guard ensuring the JSON container at `start` (`[` or `{`) does not nest past `std.json.MAX_DEPTH` assuming `base_depth` enclosing containers.

<div class="ref-item" id="std-json-decode_escape_at"><a class="ref-name" href="#std-json-decode_escape_at">std.json.decode_escape_at</a></div>

```blood sig
pub fn std.json.decode_escape_at(bytes: [u8], at: u64, surrogates: std.json.Surrogates) -> Option<std.json.DecodedEscape>
```

Decodes one JSON backslash escape starting at `bytes[at]`, returning `None` when `at` is out of bounds, `bytes[at]` is not `\`, the escape is unknown/truncated/non-hex, or an unpaired surrogate is rejected under `surrogates`.

<div class="ref-item" id="std-json-decode_hex4"><a class="ref-name" href="#std-json-decode_hex4">std.json.decode_hex4</a></div>

```blood sig
pub fn std.json.decode_hex4(bytes: [u8], at: u64) -> Option<u32>
```

Decodes four ASCII hex digits starting at `bytes[at]` as a 16-bit value (`0..=0xffff`), returning `None` when fewer than four bytes remain or any byte is not a hex digit.

<div class="ref-item" id="std-json-is_simple_escape"><a class="ref-name" href="#std-json-is_simple_escape">std.json.is_simple_escape</a></div>

```blood sig
pub fn std.json.is_simple_escape(c: u8) -> bool
```

Whether `c` is a single-letter RFC 8259 string escape after `\` (`"`, `\`, `/`, `b`, `f`, `n`, `r`, `t`).

<div class="ref-item" id="std-json-is_ws"><a class="ref-name" href="#std-json-is_ws">std.json.is_ws</a></div>

```blood sig
pub fn std.json.is_ws(c: u8) -> bool
```

Whether `c` is RFC 8259 §2 whitespace: space (`0x20`), tab (`0x09`), LF (`0x0A`), or CR (`0x0D`).

<div class="ref-item" id="std-json-lex"><a class="ref-name" href="#std-json-lex">std.json.lex</a></div>

```blood sig
pub fn std.json.lex(bytes: [u8], mut at: u64) -> std.json.Token
```

The token at `at`, after whitespace, moving `at` past it (to the token on `Other`, to the end on `End`).

<div class="ref-item" id="std-json-raw_value_at"><a class="ref-name" href="#std-json-raw_value_at">std.json.raw_value_at</a></div>

```blood sig
pub fn std.json.raw_value_at(bytes: [u8], mut at: u64, depth: u64) -> str fails { std.json.Bad }
```

The exact source text of one complete JSON value at `at`, moving `at` past it: what `@std.Json(raw: true)` reads into a `str` field.

<div class="ref-item" id="std-json-scan_string_span"><a class="ref-name" href="#std-json-scan_string_span">std.json.scan_string_span</a></div>

```blood sig
pub fn std.json.scan_string_span(bytes: [u8], at: u64, surrogates: std.json.Surrogates) -> Option<std.json.StringSpan>
```

Validates one quoted JSON string opening at `bytes[at]` without allocating: rejects raw control bytes (`< 0x20`), invalid or truncated escapes, invalid UTF-8, unclosed quotes, and unpaired surrogate escapes when `surrogates` is `Surrogates.Reject`.

<div class="ref-item" id="std-json-skip_value"><a class="ref-name" href="#std-json-skip_value">std.json.skip_value</a></div>

```blood sig
pub fn std.json.skip_value(bytes: [u8], mut at: u64) fails { std.json.Bad }
```

Skips one complete RFC 8259 JSON value at `at`, strictly validating structure and `std.json.MAX_DEPTH`.

<div class="ref-item" id="std-json-skip_value_at"><a class="ref-name" href="#std-json-skip_value_at">std.json.skip_value_at</a></div>

```blood sig
pub fn std.json.skip_value_at(bytes: [u8], mut at: u64, base_depth: u64) fails { std.json.Bad }
```

Skips one complete RFC 8259 JSON value at `at` assuming `base_depth` enclosing containers, validating container matching (`[` vs `{`), object `key : value` structure, comma separators, token grammar, and `std.json.MAX_DEPTH` (128) with zero heap allocations.

<div class="ref-item" id="std-json-skip_ws"><a class="ref-name" href="#std-json-skip_ws">std.json.skip_ws</a></div>

```blood sig
pub fn std.json.skip_ws(bytes: [u8], at: u64) -> u64
```

<div class="ref-item" id="std-json-stop_at"><a class="ref-name" href="#std-json-stop_at">std.json.stop_at</a></div>

```blood sig
pub fn std.json.stop_at(bytes: [u8], from: u64) -> u64
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for std.json.DecodedEscape</code> <code>std.Eq for std.json.StringSpan</code> <code>std.Eq for std.json.Surrogates</code> <code>std.Show for std.json.DecodedEscape</code> <code>std.Show for std.json.StringSpan</code> <code>std.Show for std.json.Surrogates</code></p>


## std/json/patch.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-json-Cursor-patch_field"><a class="ref-name" href="#std-json-Cursor-patch_field">std.json.Cursor.patch_field</a></div>

```blood sig
pub fn Cursor.patch_field<T: std.Json>(c: Cursor, key: str) -> std.FieldPatch<T> fails { Bad }
```

Reads object field `key` from `c` as a three-state [`std.FieldPatch`](std-patch.html#std-FieldPatch): `.Unchanged` when the key is missing, `.Clear` when its value is JSON `null`, or `.Set(v)` decoded via `std.Json`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>impl&lt;T: std.Json> std.Json for std.FieldPatch&lt;T></code></p>


## std/json/value.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-json-Value-as_bool"><a class="ref-name" href="#std-json-Value-as_bool">std.json.Value.as_bool</a></div>

```blood sig
pub fn Value.as_bool(v: Value) -> Option<bool>
```

Returns the boolean when `v` is `Value.Bool`, else `.None`.

<div class="ref-item" id="std-json-Value-as_f64"><a class="ref-name" href="#std-json-Value-as_f64">std.json.Value.as_f64</a></div>

```blood sig
pub fn Value.as_f64(v: Value) -> Option<f64>
```

Parses `v` as a finite IEEE-754 `f64` when `v` is `Value.Number`, else `.None`.

<div class="ref-item" id="std-json-Value-as_i64"><a class="ref-name" href="#std-json-Value-as_i64">std.json.Value.as_i64</a></div>

```blood sig
pub fn Value.as_i64(v: Value) -> Option<i64>
```

Parses `v` as an exact signed 64-bit JSON integer when `v` is `Value.Number` (rejecting fractions, exponents, and out-of-range values), else `.None`.

<div class="ref-item" id="std-json-Value-as_str"><a class="ref-name" href="#std-json-Value-as_str">std.json.Value.as_str</a></div>

```blood sig
pub fn Value.as_str(v: Value) -> Option<str>
```

Returns an owned copy of the string when `v` is `Value.Str`, else `.None`.

<div class="ref-item" id="std-json-Value-as_str_view"><a class="ref-name" href="#std-json-Value-as_str_view">std.json.Value.as_str_view</a></div>

```blood sig
pub fn Value.as_str_view(v: Value) -> Option<view str>
```

Borrows the string without cloning when `v` is `Value.Str`, else `.None` (matching [`std.json.Value.as_str`](std-json.html#std-json-Value-as_str)).

<div class="ref-item" id="std-json-Value-as_u64"><a class="ref-name" href="#std-json-Value-as_u64">std.json.Value.as_u64</a></div>

```blood sig
pub fn Value.as_u64(v: Value) -> Option<u64>
```

Parses `v` as an exact unsigned 64-bit JSON integer when `v` is `Value.Number` (rejecting negatives, `-0`, fractions, exponents, and out-of-range values), else `.None`.

<div class="ref-item" id="std-json-Value-at_view"><a class="ref-name" href="#std-json-Value-at_view">std.json.Value.at_view</a></div>

```blood sig
pub fn Value.at_view(v: Value, i: u64) -> Option<view Value>
```

Borrows element `i` without cloning, or `.None` when `v` is not `Value.List` or `i` is out of bounds (matching [`std.json.Value.at`](std-json.html#std-json-Value-at)).

<div class="ref-item" id="std-json-Value-encode"><a class="ref-name" href="#std-json-Value-encode">std.json.Value.encode</a></div>

```blood sig
pub fn Value.encode(v: Value) -> str
```

Encodes `v` as compact RFC 8259 JSON text (delegates to `std.json.encode`).

<div class="ref-item" id="std-json-Value-from_f64"><a class="ref-name" href="#std-json-Value-from_f64">std.json.Value.from_f64</a></div>

```blood sig
pub fn Value.from_f64(n: f64) -> Value
```

Builds a `Value.Number` from `n`, or `Value.Null` for NaN or infinity (matching [`std.json.put_f64`](std-json.html#std-json-put_f64)).

<div class="ref-item" id="std-json-Value-from_i64"><a class="ref-name" href="#std-json-Value-from_i64">std.json.Value.from_i64</a></div>

```blood sig
pub fn Value.from_i64(n: i64) -> Value
```

Builds a `Value.Number` from `n`.

<div class="ref-item" id="std-json-Value-from_u64"><a class="ref-name" href="#std-json-Value-from_u64">std.json.Value.from_u64</a></div>

```blood sig
pub fn Value.from_u64(n: u64) -> Value
```

Builds a `Value.Number` from `n`.

<div class="ref-item" id="std-json-Value-get_first_view"><a class="ref-name" href="#std-json-Value-get_first_view">std.json.Value.get_first_view</a></div>

```blood sig
pub fn Value.get_first_view(v: Value, key: str) -> Option<view Value>
```

Borrows the first value stored under `key` without cloning, or `.None` when `v` is not `Value.Object` or `key` is absent.

<div class="ref-item" id="std-json-Value-get_view"><a class="ref-name" href="#std-json-Value-get_view">std.json.Value.get_view</a></div>

```blood sig
pub fn Value.get_view(v: Value, key: str) -> Option<view Value>
```

Borrows the value stored under `key` without cloning, or `.None` when `v` is not `Value.Object` or `key` is absent.

<div class="ref-item" id="std-json-Value-is_array"><a class="ref-name" href="#std-json-Value-is_array">std.json.Value.is_array</a></div>

```blood sig
pub fn Value.is_array(v: Value) -> bool
```

True iff `v` is `Value.List` (matches `Kind.Array`).

<div class="ref-item" id="std-json-Value-is_bool"><a class="ref-name" href="#std-json-Value-is_bool">std.json.Value.is_bool</a></div>

```blood sig
pub fn Value.is_bool(v: Value) -> bool
```

True iff `v` is `Value.Bool`.

<div class="ref-item" id="std-json-Value-is_null"><a class="ref-name" href="#std-json-Value-is_null">std.json.Value.is_null</a></div>

```blood sig
pub fn Value.is_null(v: Value) -> bool
```

True iff `v` is `Value.Null`.

<div class="ref-item" id="std-json-Value-is_number"><a class="ref-name" href="#std-json-Value-is_number">std.json.Value.is_number</a></div>

```blood sig
pub fn Value.is_number(v: Value) -> bool
```

True iff `v` is `Value.Number`.

<div class="ref-item" id="std-json-Value-is_object"><a class="ref-name" href="#std-json-Value-is_object">std.json.Value.is_object</a></div>

```blood sig
pub fn Value.is_object(v: Value) -> bool
```

True iff `v` is `Value.Object`.

<div class="ref-item" id="std-json-Value-is_str"><a class="ref-name" href="#std-json-Value-is_str">std.json.Value.is_str</a></div>

```blood sig
pub fn Value.is_str(v: Value) -> bool
```

True iff `v` is `Value.Str`.

<div class="ref-item" id="std-json-Value-kind"><a class="ref-name" href="#std-json-Value-kind">std.json.Value.kind</a></div>

```blood sig
pub fn Value.kind(v: Value) -> Kind
```

The RFC 8259 value kind of `v`.

<div class="ref-item" id="std-json-Value-len"><a class="ref-name" href="#std-json-Value-len">std.json.Value.len</a></div>

```blood sig
pub fn Value.len(v: Value) -> u64
```

Byte length for strings, element count for arrays, member count for objects (`min(keys, values)` matching `Value.get` and `Value.get_view`), and `0` for `null`, booleans, and numbers.

<div class="ref-item" id="std-json-Value-parse"><a class="ref-name" href="#std-json-Value-parse">std.json.Value.parse</a></div>

```blood sig
pub fn Value.parse(text: str) -> Value fails { Bad }
```

Parses one complete JSON value from `text` (delegates to `std.json.decode<Value>`).

<div class="ref-item" id="std-json-Value-parse_bytes"><a class="ref-name" href="#std-json-Value-parse_bytes">std.json.Value.parse_bytes</a></div>

```blood sig
pub fn Value.parse_bytes(bytes: [u8]) -> Value fails { Bad }
```

Parses one complete JSON value from `bytes` (delegates to `std.json.decode_bytes<Value>`).


## std/json/writer.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-json-Writer"><a class="ref-name" href="#std-json-Writer">std.json.Writer</a></div>

```blood sig
pub struct Writer
```

Incremental RFC 8259 JSON writer backed by `std.bytes.Bytes`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-json-Writer-array"><a class="ref-name" href="#std-json-Writer-array">std.json.Writer.array</a></div>

```blood sig
pub fn Writer.array(mut w: Writer, body: (mut Writer) -> () fails E) fails E
```

Writes a JSON array whose elements are emitted by `body`, rolling back on failure.

<div class="ref-item" id="std-json-Writer-begin_array"><a class="ref-name" href="#std-json-Writer-begin_array">std.json.Writer.begin_array</a></div>

```blood sig
pub fn Writer.begin_array(mut w: Writer)
```

Opens a JSON array (`[`).

<div class="ref-item" id="std-json-Writer-begin_object"><a class="ref-name" href="#std-json-Writer-begin_object">std.json.Writer.begin_object</a></div>

```blood sig
pub fn Writer.begin_object(mut w: Writer)
```

Opens a JSON object (`{`).

<div class="ref-item" id="std-json-Writer-bool"><a class="ref-name" href="#std-json-Writer-bool">std.json.Writer.bool</a></div>

```blood sig
pub fn Writer.bool(mut w: Writer, v: bool)
```

Writes `true` or `false`.

<div class="ref-item" id="std-json-Writer-clear"><a class="ref-name" href="#std-json-Writer-clear">std.json.Writer.clear</a></div>

```blood sig
pub fn Writer.clear(mut w: Writer) requires w.scope_depth == 0
```

Empties the buffer and resets writer state while retaining allocated capacity.

<div class="ref-item" id="std-json-Writer-depth"><a class="ref-name" href="#std-json-Writer-depth">std.json.Writer.depth</a></div>

```blood sig
pub fn Writer.depth(w: Writer) -> u64
```

Current container nesting depth (`0` at top level).

<div class="ref-item" id="std-json-Writer-end_array"><a class="ref-name" href="#std-json-Writer-end_array">std.json.Writer.end_array</a></div>

```blood sig
pub fn Writer.end_array(mut w: Writer) requires w.depth > w.scope_depth
```

Closes the innermost JSON array (`]`).

<div class="ref-item" id="std-json-Writer-end_object"><a class="ref-name" href="#std-json-Writer-end_object">std.json.Writer.end_object</a></div>

```blood sig
pub fn Writer.end_object(mut w: Writer) requires w.depth > w.scope_depth
```

Closes the innermost JSON object (`}`).

<div class="ref-item" id="std-json-Writer-f32"><a class="ref-name" href="#std-json-Writer-f32">std.json.Writer.f32</a></div>

```blood sig
pub fn Writer.f32(mut w: Writer, v: f32)
```

Writes an `f32` using [`std.json.put_f32`](std-json.html#std-json-put_f32) (`null` for NaN or infinity).

<div class="ref-item" id="std-json-Writer-f64"><a class="ref-name" href="#std-json-Writer-f64">std.json.Writer.f64</a></div>

```blood sig
pub fn Writer.f64(mut w: Writer, v: f64)
```

Writes an `f64` using [`std.json.put_f64`](std-json.html#std-json-put_f64) (`null` for NaN or infinity).

<div class="ref-item" id="std-json-Writer-field"><a class="ref-name" href="#std-json-Writer-field">std.json.Writer.field</a></div>

```blood sig
pub fn Writer.field<T: std.Json>(mut w: Writer, name: str, v: T)
```

Writes `"name":<v>` for any `T: std.Json`.

<div class="ref-item" id="std-json-Writer-field_array"><a class="ref-name" href="#std-json-Writer-field_array">std.json.Writer.field_array</a></div>

```blood sig
pub fn Writer.field_array(mut w: Writer, name: str, body: (mut Writer) -> () fails E) fails E
```

Writes `"name":[...]` using `body`, rolling back the key and array on failure.

<div class="ref-item" id="std-json-Writer-field_bool"><a class="ref-name" href="#std-json-Writer-field_bool">std.json.Writer.field_bool</a></div>

```blood sig
pub fn Writer.field_bool(mut w: Writer, name: str, v: bool)
```

Writes `"name":true` or `"name":false`.

<div class="ref-item" id="std-json-Writer-field_f32"><a class="ref-name" href="#std-json-Writer-field_f32">std.json.Writer.field_f32</a></div>

```blood sig
pub fn Writer.field_f32(mut w: Writer, name: str, v: f32)
```

Writes `"name":<f32>` (`null` for NaN or infinity).

<div class="ref-item" id="std-json-Writer-field_f64"><a class="ref-name" href="#std-json-Writer-field_f64">std.json.Writer.field_f64</a></div>

```blood sig
pub fn Writer.field_f64(mut w: Writer, name: str, v: f64)
```

Writes `"name":<f64>` (`null` for NaN or infinity).

<div class="ref-item" id="std-json-Writer-field_i64"><a class="ref-name" href="#std-json-Writer-field_i64">std.json.Writer.field_i64</a></div>

```blood sig
pub fn Writer.field_i64(mut w: Writer, name: str, v: i64)
```

Writes `"name":<i64>`.

<div class="ref-item" id="std-json-Writer-field_null"><a class="ref-name" href="#std-json-Writer-field_null">std.json.Writer.field_null</a></div>

```blood sig
pub fn Writer.field_null(mut w: Writer, name: str)
```

Writes `"name":null`.

<div class="ref-item" id="std-json-Writer-field_object"><a class="ref-name" href="#std-json-Writer-field_object">std.json.Writer.field_object</a></div>

```blood sig
pub fn Writer.field_object(mut w: Writer, name: str, body: (mut Writer) -> () fails E) fails E
```

Writes `"name":{...}` using `body`, rolling back the key and object on failure.

<div class="ref-item" id="std-json-Writer-field_opt"><a class="ref-name" href="#std-json-Writer-field_opt">std.json.Writer.field_opt</a></div>

```blood sig
pub fn Writer.field_opt<T: std.Json>(mut w: Writer, name: str, v: Option<T>) requires w.depth > 0 && w.in_object() && !w.after_key
```

Writes `"name":<v>` when `v` is `.Some(x)`, and omits the member completely when `.None`.

<div class="ref-item" id="std-json-Writer-field_patch"><a class="ref-name" href="#std-json-Writer-field_patch">std.json.Writer.field_patch</a></div>

```blood sig
pub fn Writer.field_patch<T: std.Json>(mut w: Writer, name: str, v: std.FieldPatch<T>) requires w.depth > 0 && w.in_object() && !w.after_key
```

Writes `"name":null` for `.Clear`, `"name":<x>` for `.Set(x)`, and omits the member for `.Unchanged`.

<div class="ref-item" id="std-json-Writer-field_raw"><a class="ref-name" href="#std-json-Writer-field_raw">std.json.Writer.field_raw</a></div>

```blood sig
pub fn Writer.field_raw(mut w: Writer, name: str, json: str) fails { Bad }
```

Validates `json` as one complete RFC 8259 UTF-8 JSON value and writes `"name":<json>`.

<div class="ref-item" id="std-json-Writer-field_str"><a class="ref-name" href="#std-json-Writer-field_str">std.json.Writer.field_str</a></div>

```blood sig
pub fn Writer.field_str(mut w: Writer, name: str, v: str)
```

Writes `"name":"<escaped>"`.

<div class="ref-item" id="std-json-Writer-field_u64"><a class="ref-name" href="#std-json-Writer-field_u64">std.json.Writer.field_u64</a></div>

```blood sig
pub fn Writer.field_u64(mut w: Writer, name: str, v: u64)
```

Writes `"name":<u64>`.

<div class="ref-item" id="std-json-Writer-finish"><a class="ref-name" href="#std-json-Writer-finish">std.json.Writer.finish</a></div>

```blood sig
pub fn Writer.finish(move w: Writer) -> str requires w.depth == 0
```

Consumes `w` and returns its bytes as an owned `str` without copying when valid UTF-8 (replacing any invalid UTF-8 written by a custom `std.Json` impl or pre-seeded buffer with U+FFFD).

<div class="ref-item" id="std-json-Writer-finish_bytes"><a class="ref-name" href="#std-json-Writer-finish_bytes">std.json.Writer.finish_bytes</a></div>

```blood sig
pub fn Writer.finish_bytes(move w: Writer) -> std.bytes.Bytes requires w.depth == 0
```

Consumes `w` and returns the underlying `std.bytes.Bytes` without copying.

<div class="ref-item" id="std-json-Writer-from_bytes"><a class="ref-name" href="#std-json-Writer-from_bytes">std.json.Writer.from_bytes</a></div>

```blood sig
pub fn Writer.from_bytes(move out: std.bytes.Bytes) -> Writer
```

Creates a writer that appends JSON to the end of `out` without clearing existing bytes.

<div class="ref-item" id="std-json-Writer-i64"><a class="ref-name" href="#std-json-Writer-i64">std.json.Writer.i64</a></div>

```blood sig
pub fn Writer.i64(mut w: Writer, v: i64)
```

Writes a signed 64-bit integer in decimal.

<div class="ref-item" id="std-json-Writer-is_empty"><a class="ref-name" href="#std-json-Writer-is_empty">std.json.Writer.is_empty</a></div>

```blood sig
pub fn Writer.is_empty(w: Writer) -> bool
```

True iff the underlying buffer holds zero bytes.

<div class="ref-item" id="std-json-Writer-key"><a class="ref-name" href="#std-json-Writer-key">std.json.Writer.key</a></div>

```blood sig
pub fn Writer.key(mut w: Writer, name: str)
```

Writes an object member key `"name":` (RFC 8259 escaped).

<div class="ref-item" id="std-json-Writer-len"><a class="ref-name" href="#std-json-Writer-len">std.json.Writer.len</a></div>

```blood sig
pub fn Writer.len(w: Writer) -> u64
```

Number of bytes currently in the underlying buffer.

<div class="ref-item" id="std-json-Writer-new"><a class="ref-name" href="#std-json-Writer-new">std.json.Writer.new</a></div>

```blood sig
pub fn Writer.new() -> Writer
```

Creates an empty writer with no initial allocation.

<div class="ref-item" id="std-json-Writer-newline"><a class="ref-name" href="#std-json-Writer-newline">std.json.Writer.newline</a></div>

```blood sig
pub fn Writer.newline(mut w: Writer) requires w.depth == 0
```

Writes an LF byte (`\n`) at top level (`depth() == 0`) to separate NDJSON records.

<div class="ref-item" id="std-json-Writer-null"><a class="ref-name" href="#std-json-Writer-null">std.json.Writer.null</a></div>

```blood sig
pub fn Writer.null(mut w: Writer)
```

Writes `null`.

<div class="ref-item" id="std-json-Writer-object"><a class="ref-name" href="#std-json-Writer-object">std.json.Writer.object</a></div>

```blood sig
pub fn Writer.object(mut w: Writer, body: (mut Writer) -> () fails E) fails E
```

Writes a JSON object whose members are emitted by `body`, rolling back on failure.

<div class="ref-item" id="std-json-Writer-raw"><a class="ref-name" href="#std-json-Writer-raw">std.json.Writer.raw</a></div>

```blood sig
pub fn Writer.raw(mut w: Writer, json: str) fails { Bad }
```

Validates that `json` is one complete RFC 8259 UTF-8 JSON value (via [`std.json.put_raw`](std-json.html#std-json-put_raw)) and appends it unquoted.

<div class="ref-item" id="std-json-Writer-reserve"><a class="ref-name" href="#std-json-Writer-reserve">std.json.Writer.reserve</a></div>

```blood sig
pub fn Writer.reserve(mut w: Writer, spare: u64)
```

Ensures space for at least `spare` additional bytes without reallocating.

<div class="ref-item" id="std-json-Writer-str"><a class="ref-name" href="#std-json-Writer-str">std.json.Writer.str</a></div>

```blood sig
pub fn Writer.str(mut w: Writer, v: str)
```

Writes `v` as a quoted RFC 8259 JSON string (escaping `0x00..=0x1f`, `"`, and `\`).

<div class="ref-item" id="std-json-Writer-str_with"><a class="ref-name" href="#std-json-Writer-str_with">std.json.Writer.str_with</a></div>

```blood sig
pub fn Writer.str_with(mut w: Writer, v: str, options: PutStrOptions)
```

Writes `v` as a quoted JSON string honoring `options`.

<div class="ref-item" id="std-json-Writer-u64"><a class="ref-name" href="#std-json-Writer-u64">std.json.Writer.u64</a></div>

```blood sig
pub fn Writer.u64(mut w: Writer, v: u64)
```

Writes an unsigned 64-bit integer in decimal.

<div class="ref-item" id="std-json-Writer-value"><a class="ref-name" href="#std-json-Writer-value">std.json.Writer.value</a></div>

```blood sig
pub fn Writer.value<T: std.Json>(mut w: Writer, v: T)
```

Writes any value implementing `std.Json` directly into the writer without an intermediate `str` allocation (uses a 256-byte zeroed stack scratch for small values, else two-pass directly into the zeroed tail of `w`).

<div class="ref-item" id="std-json-Writer-view_of"><a class="ref-name" href="#std-json-Writer-view_of">std.json.Writer.view_of</a></div>

```blood sig
pub fn Writer.view_of(w: Writer) -> [u8]
```

Borrowed view of all bytes written so far.

<div class="ref-item" id="std-json-Writer-with_capacity"><a class="ref-name" href="#std-json-Writer-with_capacity">std.json.Writer.with_capacity</a></div>

```blood sig
pub fn Writer.with_capacity(cap: u64) -> Writer
```

Creates an empty writer with capacity reserved for at least `cap` bytes.


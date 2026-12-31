---
title: std/json
description: JSON encoding, decoding, cursors and pretty printing.
---

`std/json` has 276 public items in blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Traits

<div class="ref-item" id="std-Json"><a class="ref-name" href="#std-Json">std.Json</a><a class="ref-of" href="#of-std-Json">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json.blood#L290" target="_blank" rel="noopener" title="std.Json on GitHub">std/json.blood ↗</a></div>

```blood sig
pub trait std.Json
```

A type that [`std.json.decode`](std-json.html#std-json-decode) reads from JSON text and [`std.json.encode`](std-json.html#std-json-encode) writes as JSON
text. `@derive(std.Json)` implements it for a struct or an enum:

    @derive(std.Json)
    pub struct Server { pub host: str, pub port: u16 = 8080, pub note: Option<str> }

What `std.json.decode<Server>(text)` does with these texts:

- `{"host":"a"}`: `port` is 8080 and `note` is `.None`.
- `{"host":"a","extra":[1]}`: the same, `extra` is skipped.
- `{"port":80}` fails: `host` is missing.
- `{"host":"a","port":"80"}` fails: `port` is a `u16`, not a string.
- `{"host":"a","port":null}` fails, although `port` has a default.

The rules, for a struct and for an enum's variant:

- **Missing:** a field gets its declared default. Without one, a field declared as `Option<..>`
  is `.None`, and any other field is required.
- **Unknown:** a key that isn't a field is skipped, also when it's there twice. Its value must
  still be valid JSON, and its nesting counts towards [`std.json.MAX_DEPTH`](std-json.html#std-json-MAX_DEPTH).
- **Wrong type:** fails, also when the field has a default. That includes a number that doesn't
  fit the field's type, and `null` where the type doesn't allow it. An `Option` does.
- **Given twice:** a field that's there twice fails.

A field of type `()` isn't part of the JSON: it's never written and never required, and its name
is an unknown key.

A failure is a [`std.json.Bad`](std-json.html#std-json-Bad): `expected` is what should be there, `found` is what the text
has, or `Missing`, and `field`, when it's set, is the field's name in JSON.

A struct is written as an object with its fields' names as keys. An enum's variant is written as
`{"Name":{..fields}}`, or just `"Name"` when it has no fields, or only `()` ones. Fields without
a name have the keys `"0"`, `"1"` and so on: `Pair(1, 2)` is `{"Pair":{"0":1,"1":2}}`.

All of this is the default. `@std.Json(..)` can rename keys, refuse unknown ones, make more
fields optional and change the shape: see [`std.json.Attrs`](std-json.html#std-json-Attrs).

A field that can hold any JSON, such as a number or a string, can be a [`std.json.Value`](std-json.html#std-json-Value). To
read a text without a type for all of it, use [`std.json.Cursor`](std-json.html#std-json-Cursor).

To implement it by hand: `to_json` writes `x` as JSON into `out` from `at` on and moves `at`
past it; bytes that don't fit are counted but not written, so `at > out.len` afterwards means
`out` needed `at` bytes. `from_json` delegates to `from_json_at(bytes, mut at, 0)` and enforces
`std.json.MAX_DEPTH` in a single `O(N)` pass at any offset `at`.

<div class="ref-members" id="of-std-Json">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-Json-absent" data-of="std.Json"><a class="ref-name" href="#std-Json-absent">std.Json.absent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json.blood#L294" target="_blank" rel="noopener" title="std.Json.absent on GitHub">std/json.blood ↗</a></div>

```blood sig
fn std.Json.absent() -> Self from {} fails { std.json.Bad }
```

<div class="ref-item" id="std-Json-from_json" data-of="std.Json"><a class="ref-name" href="#std-Json-from_json">std.Json.from_json</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json.blood#L292" target="_blank" rel="noopener" title="std.Json.from_json on GitHub">std/json.blood ↗</a></div>

```blood sig
fn std.Json.from_json(bytes: [u8], mut at: u64) -> Self from {} fails { std.json.Bad }
```

<div class="ref-item" id="std-Json-from_json_at" data-of="std.Json"><a class="ref-name" href="#std-Json-from_json_at">std.Json.from_json_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json.blood#L293" target="_blank" rel="noopener" title="std.Json.from_json_at on GitHub">std/json.blood ↗</a></div>

```blood sig
fn std.Json.from_json_at(bytes: [u8], mut at: u64, depth: u64) -> Self from {} fails { std.json.Bad }
```

<div class="ref-item" id="std-Json-to_json" data-of="std.Json"><a class="ref-name" href="#std-Json-to_json">std.Json.to_json</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json.blood#L291" target="_blank" rel="noopener" title="std.Json.to_json on GitHub">std/json.blood ↗</a></div>

```blood sig
fn std.Json.to_json(x: Self, mut out: [u8], mut at: u64)
```

</div>

<div class="ref-item" id="std-JsonSchema"><a class="ref-name" href="#std-JsonSchema">std.JsonSchema</a><a class="ref-of" href="#of-std-JsonSchema">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/schema.blood#L50" target="_blank" rel="noopener" title="std.JsonSchema on GitHub">std/json/schema.blood ↗</a></div>

```blood sig
pub trait std.JsonSchema
```

A type that emits its JSON Schema as an owned [`std.json.Value`](std-json.html#std-json-Value) (Draft 2020-12 subset, no
`$schema` key).

Returned schemas may be embedded as subschemas inside containers and derived types, so manual
implementations must avoid bare root-relative `#/...` references (use a self-contained schema,
or an independent schema resource with a unique `$id` when embedded once).

<div class="ref-members" id="of-std-JsonSchema">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-JsonSchema-json_schema" data-of="std.JsonSchema"><a class="ref-name" href="#std-JsonSchema-json_schema">std.JsonSchema.json_schema</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/schema.blood#L51" target="_blank" rel="noopener" title="std.JsonSchema.json_schema on GitHub">std/json/schema.blood ↗</a></div>

```blood sig
fn std.JsonSchema.json_schema() -> std.json.Value
```

</div>


## Structs

<div class="ref-item" id="std-json-Attrs"><a class="ref-name" href="#std-json-Attrs">std.json.Attrs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json.blood#L214" target="_blank" rel="noopener" title="std.json.Attrs on GitHub">std/json.blood ↗</a></div>

```blood sig
pub struct std.json.Attrs { omit_empty: bool, rename: str, alias: str, rename_all: str, rename_all_fields: str, default: bool, flatten: bool, raw: bool, transparent: bool, tag: str, deny_unknown_fields: bool }
```

What `@std.Json(..)` may set on a struct or enum header, a field, or an enum variant.

- `omit_empty`: skip the key when the field holds its empty value (`Option.None`, `""`, an
  empty `Vec`, or an empty `Map<str, T>`, `BTreeMap<str, T>`, or `OrderedMap<str, T>`). A key
  that's missing on decode is the field's declared default, or the empty value if it has none.
- `rename`: explicit JSON wire name for this field or enum variant (overrides `rename_all`).
- `alias`: additional JSON wire name accepted when decoding a field (encode keeps the
  canonical or renamed wire name; not valid on enum variants or `flatten` fields). An object
  with both names has the field twice, and a field given twice fails (see [`std.Json`](std-json.html#std-Json)).
- `rename_all`: case conversion (`"snake_case"`, `"camelCase"`, `"kebab-case"`, `"lowercase"`,
  `"UPPERCASE"`, `"PascalCase"`, `"SCREAMING_SNAKE_CASE"`) applied to all fields of a struct or variant when written on
  the struct header (or on any field), and to all variants of an enum
  when written on the enum header (or on any variant).
- `rename_all_fields`: header-only case conversion (same choices as `rename_all`) on an enum,
  applied to the fields inside every variant unless overridden on a single variant's fields
  (via field-level `rename_all`) or on a single field (via `rename`). Refused on structs,
  fields, variants, and recursive/walked enums.
- `default`: populate a missing key during decode via `std.Default.default()`.
- `flatten`: inline a nested struct field's keys directly into the enclosing JSON object.
- `raw`: the field is a `str` holding one complete JSON value as text. Its writer copies
  the bytes unquoted and its reader takes the value's exact source text back, so a
  hand-written `serde_json::Value`-like field needs no custom codec. Decode validates the
  value (grammar, nesting, UTF-8, nothing after it) and fails `std.json.Bad`; encode
  validates it too and writes `null` instead of text that is not one value, because
  `to_json` cannot fail.
- `transparent`: header-only on a single-field struct (bare `@std.Json(transparent)` or
  `transparent: true`). Encodes and decodes the struct directly as its sole field's JSON value
  with no enclosing object or key. Refused on enums, structs whose field count is not 1, fields,
  variants, `flatten` targets, `()` fields, direct recursive `Self` fields, and alongside
  `rename_all`, `tag`, `deny_unknown_fields`, or any field-level `@std.Json(..)` attribute other
  than `raw`.
- `tag`: header-only non-empty key name on an enum (for example `@std.Json(tag: "type")`).
  Encodes unit variants as `{"type":"Wire"}` and payload variants as `{"type":"Wire",...}`, and
  decodes objects whose `tag` key appears at any position (rejecting non-objects, missing or
  duplicate `tag` keys, non-string `tag` values, and unknown variant names). Refused on structs,
  fields, variants, recursive/walked enums, empty strings (`tag: ""`), alongside `transparent`,
  and when any participating variant field's wire name (including `flatten` fields) or `alias`
  equals `tag`.
- `deny_unknown_fields`: header-only on a struct or enum (bare `@std.Json(deny_unknown_fields)`
  or `deny_unknown_fields: true`). Fails `std.json.Bad` naming the unrecognized key on decode
  instead of skipping unknown keys (the internal `tag` key itself and declared field aliases are
  accepted; externally-tagged wrapped unit variants reject non-empty payloads). Refused on
  fields, variants, alongside `transparent`, and on records with `flatten` fields (or structs
  inlined by `flatten`).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }" data-top>Example</p>

```blood show
@derive(std.Json)
@std.Json(rename_all: "camelCase")
struct AttrsUser {
    user_id: u64,
    @std.Json(rename: "mail") email_address: str,
    @std.Json(omit_empty: true) nick_name: Option<str>,
    @std.Json(default: true) login_count: u64,
}
```

```blood show
let u = AttrsUser { user_id: 1, email_address: "a@b.c", nick_name: .None, login_count: 3 }
std.sys.Stdio.write_out("${std.json.encode(u)}\n")?
let back = std.json.decode<AttrsUser>("{\"userId\":2,\"mail\":\"x@y.z\"}")?
std.sys.Stdio.write_out("${back.user_id} ${back.email_address} ${back.login_count}\n")?
```

<div class="ref-item" id="std-json-Bad"><a class="ref-name" href="#std-json-Bad">std.json.Bad</a><a class="ref-of" href="#of-std-json-Bad">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json.blood#L84" target="_blank" rel="noopener" title="std.json.Bad on GitHub">std/json.blood ↗</a></div>

```blood sig
pub struct std.json.Bad { at: u64, field: std.Option<str>, expected: str, found: Token }
```

Why `from_json` stopped: at byte `at` it wanted a value of type `expected` (a type name,
or the punctuation it wanted) and found `found`. `field` is the innermost field being read,
or `Option.None` outside any record. `End` means input ended between tokens or inside a
valid RFC 8259 token prefix in a value or string-key position. For a prefix, `at` points
to its start. Only token syntax matters: `decode<i64>("\"x")` also reports `End`,
`get_str_bytes` applies the same strict UTF-8 prefix check, and `Surrogates.Reject`
reports `Other` for unpaired-surrogate prefixes (such as `"\uDC` or `"\uD800x`).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }" data-top>Example</p>

```blood show
@derive(std.Json)
struct BadUser { name: str, age: u32 }
```

```blood show
let src = "{\"name\":\"Ann\",\"age\":\"31\"}"
let r: Option<std.json.Bad> = try { let _ = std.json.decode<BadUser>(src)?; .None } catch { e => .Some(e) }
if r is .Some(b) {
    std.sys.Stdio.write_out("at ${b.at}, field ${b.field ?? "none"}, expected ${b.expected}, found ${b.found}\n")?
}
```

<div class="ref-members" id="of-std-json-Bad">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-json-Bad-format" data-of="std.json.Bad"><a class="ref-name" href="#std-json-Bad-format">std.json.Bad.format</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json.blood#L146" target="_blank" rel="noopener" title="std.json.Bad.format on GitHub">std/json.blood ↗</a></div>

```blood sig
pub fn std.json.Bad.format(b: std.json.Bad) -> str
```

One-line human-readable summary of `b` naming `field` (when set, JSON-escaped), `expected`,
`found`, and `at`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let b = std.json.Bad { at: 12, field: .Some("port"), expected: "u16", found: .Str }
std.sys.Stdio.write_out("${b.format()}\n")?
std.sys.Stdio.write_out("${std.json.Bad { at: 0, expected: "a JSON value", found: .End }.format()}\n")?
```

<div class="ref-item" id="std-json-Bad-format_in" data-of="std.json.Bad"><a class="ref-name" href="#std-json-Bad-format_in">std.json.Bad.format_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json.blood#L158" target="_blank" rel="noopener" title="std.json.Bad.format_in on GitHub">std/json.blood ↗</a></div>

```blood sig
pub fn std.json.Bad.format_in(b: std.json.Bad, src: [u8]) -> str
```

One-line human-readable summary of `b` with one-based `line:column` resolved against `src`.
Escapes `field` (when set) with JSON string escapes so the summary stays on one line.

<div class="ref-item" id="std-json-Bad-location" data-of="std.json.Bad"><a class="ref-name" href="#std-json-Bad-location">std.json.Bad.location</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json.blood#L118" target="_blank" rel="noopener" title="std.json.Bad.location on GitHub">std/json.blood ↗</a></div>

```blood sig
pub fn std.json.Bad.location(b: std.json.Bad, src: [u8]) -> std.json.Location
```

Computes the one-based `line` and byte `column` of `b` in `src` without allocating.
Scans `src[0..min(b.at, src.len())]` and keeps `offset` equal to `b.at`.

<div class="ref-item" id="std-json-Bad-offset" data-of="std.json.Bad"><a class="ref-name" href="#std-json-Bad-offset">std.json.Bad.offset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json.blood#L102" target="_blank" rel="noopener" title="std.json.Bad.offset on GitHub">std/json.blood ↗</a></div>

```blood sig
pub fn std.json.Bad.offset(b: std.json.Bad) -> u64
```

Zero-based byte offset where decoding stopped (`b.at`).

<div class="ref-item" id="std-json-Bad-path" data-of="std.json.Bad"><a class="ref-name" href="#std-json-Bad-path">std.json.Bad.path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json.blood#L109" target="_blank" rel="noopener" title="std.json.Bad.path on GitHub">std/json.blood ↗</a></div>

```blood sig
pub fn std.json.Bad.path(b: std.json.Bad) -> Option<str>
```

Innermost object field name where decoding stopped, or `.None` outside any field.
(Full dotted ancestor paths require extending `std.meta.derive_json` in a follow-up.)

</div>

<div class="ref-item" id="std-json-Cursor"><a class="ref-name" href="#std-json-Cursor">std.json.Cursor</a><a class="ref-of" href="#of-std-json-Cursor">35 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L59" target="_blank" rel="noopener" title="std.json.Cursor on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub struct std.json.Cursor
```

Zero-allocation, zero-copy streaming JSON scanner and navigator over a borrowed `[u8]` slice.

Every navigation, lookup, skipping, and primitive decoding operation strictly validates
RFC 8259 (UTF-8, escapes, number grammar, container nesting up to `std.json.MAX_DEPTH`)
and performs zero heap allocations. Like `std.json.decode` (`std.json.Surrogates.Replace`),
`Cursor` accepts unpaired UTF-16 surrogate escapes (`\uD800`..`\uDFFF`), and
[`std.json.Cursor.as_str`](std-json.html#std-json-Cursor-as_str) decodes them to `U+FFFD`; use [`std.json.Pull.with_surrogates`](std-json.html#std-json-Pull-with_surrogates)
with `.Reject` to refuse them.

### Value boundary contract (`depth == 0` vs `depth > 0`)
All `Cursor` operations (`kind`, `skip_value`, `raw`, `as_null`, `as_bool`, `as_i64`, `as_u64`,
`as_f64`, `as_str`, `as_str_raw`, `field`, `get_field`, `opt_field`, `opt_*`, `*_or`, `index`,
`next_elem`, `next_field`, and `next_doc`) enforce one shared delimiter rule determined by
`depth`:
- **Top level (`depth == 0`):** supports single RFC 8259 documents, NDJSON, and concatenated
  JSON streams. Self-delimiting values (`{...}`, `[...]`, `"..."`) end at their closing
  delimiter; non-self-delimiting scalars (`null`, `true`, `false`, numbers) must be followed
  by EOF, RFC 8259 whitespace, or the opening byte of a self-delimiting value (`{`, `[`, `"`).
  Container delimiters (`,`, `]`, `}`, `:`) and fused scalars (`123true`, `null0`) are rejected.
- **Inside containers (`depth > 0`):** non-self-delimiting scalars must be followed by EOF,
  RFC 8259 whitespace, or a container delimiter (`,`, `]`, `}`); adjacent `{`, `[`, `"`
  without a comma separator are rejected.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let c = std.json.Cursor.new("{\"user\":{\"name\":\"Ann\",\"age\":31},\"ok\":true}")
let user = c.field("user")?
std.sys.Stdio.write_out("${user.field("name")?.as_str()?} is ${user.field("age")?.as_u64()?}\n")?
std.sys.Stdio.write_out("ok: ${c.field("ok")?.as_bool()?}\n")?
```

<div class="ref-members" id="of-std-json-Cursor">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-json-Cursor-as_bool" data-of="std.json.Cursor"><a class="ref-name" href="#std-json-Cursor-as_bool">std.json.Cursor.as_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L701" target="_blank" rel="noopener" title="std.json.Cursor.as_bool on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Cursor.as_bool(c: std.json.Cursor) -> bool fails { std.json.Bad }
```

Decodes the JSON boolean at `c`. Zero heap allocations.

<div class="ref-item" id="std-json-Cursor-as_f64" data-of="std.json.Cursor"><a class="ref-name" href="#std-json-Cursor-as_f64">std.json.Cursor.as_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L812" target="_blank" rel="noopener" title="std.json.Cursor.as_f64 on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Cursor.as_f64(c: std.json.Cursor) -> f64 fails { std.json.Bad }
```

Decodes the RFC 8259 number at `c` as an IEEE-754 `f64`. Zero heap allocations.

<div class="ref-item" id="std-json-Cursor-as_i64" data-of="std.json.Cursor"><a class="ref-name" href="#std-json-Cursor-as_i64">std.json.Cursor.as_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L725" target="_blank" rel="noopener" title="std.json.Cursor.as_i64 on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Cursor.as_i64(c: std.json.Cursor) -> i64 fails { std.json.Bad }
```

Decodes the RFC 8259 signed 64-bit integer at `c`. Zero heap allocations.

<div class="ref-item" id="std-json-Cursor-as_null" data-of="std.json.Cursor"><a class="ref-name" href="#std-json-Cursor-as_null">std.json.Cursor.as_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L669" target="_blank" rel="noopener" title="std.json.Cursor.as_null on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Cursor.as_null(c: std.json.Cursor) fails { std.json.Bad }
```

Validates that the value at `c` is JSON `null`. Zero heap allocations.

<div class="ref-item" id="std-json-Cursor-as_str" data-of="std.json.Cursor"><a class="ref-name" href="#std-json-Cursor-as_str">std.json.Cursor.as_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L847" target="_blank" rel="noopener" title="std.json.Cursor.as_str on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Cursor.as_str(c: std.json.Cursor) -> str fails { std.json.Bad }
```

Decodes and unescapes the JSON string at `c` into an owned `str`. Unpaired UTF-16 surrogate
escapes decode to `U+FFFD` (`std.json.Surrogates.Replace`); use
[`std.json.Pull.with_surrogates`](std-json.html#std-json-Pull-with_surrogates) with `.Reject` to refuse them.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let c = std.json.Cursor.new("[\"plain\", \"esc\\u00e9\\n\", 5]")
std.sys.Stdio.write_out("${c.index(0)?.as_str()?}\n")?
std.sys.Stdio.write_out("${std.json.encode(c.index(1)?.as_str()?)}\n")?
let msg = try { c.index(2)?.as_str()? } catch { e => e.format() }
std.sys.Stdio.write_out("$msg\n")?
```

<div class="ref-item" id="std-json-Cursor-as_str_raw" data-of="std.json.Cursor"><a class="ref-name" href="#std-json-Cursor-as_str_raw">std.json.Cursor.as_str_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L828" target="_blank" rel="noopener" title="std.json.Cursor.as_str_raw on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Cursor.as_str_raw(c: std.json.Cursor) -> [u8] fails { std.json.Bad }
```

Strictly validates the JSON string at `c` (UTF-8, escapes, no raw controls) and returns its
zero-copy unquoted raw byte slice. Unpaired UTF-16 surrogate escapes are accepted as-is
(`std.json.Surrogates.Replace`); [`std.json.Cursor.as_str`](std-json.html#std-json-Cursor-as_str) decodes them to `U+FFFD`, and
[`std.json.Pull.with_surrogates`](std-json.html#std-json-Pull-with_surrogates) with `.Reject` refuses them. Zero heap allocations.

<div class="ref-item" id="std-json-Cursor-as_u64" data-of="std.json.Cursor"><a class="ref-name" href="#std-json-Cursor-as_u64">std.json.Cursor.as_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L802" target="_blank" rel="noopener" title="std.json.Cursor.as_u64 on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Cursor.as_u64(c: std.json.Cursor) -> u64 fails { std.json.Bad }
```

Decodes the RFC 8259 unsigned 64-bit integer at `c` (rejecting negative numbers and `-0`).
Zero heap allocations.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.json.Cursor.new("18446744073709551615").as_u64()?}\n")?
for text in ["-0", "1.0", "18446744073709551616"] {
    let msg = try { "${std.json.Cursor.new(text).as_u64()?}" } catch { e => e.format() }
    std.sys.Stdio.write_out("$text: $msg\n")?
}
```

<div class="ref-item" id="std-json-Cursor-at_end" data-of="std.json.Cursor"><a class="ref-name" href="#std-json-Cursor-at_end">std.json.Cursor.at_end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L569" target="_blank" rel="noopener" title="std.json.Cursor.at_end on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Cursor.at_end(c: std.json.Cursor) -> bool
```

True iff only RFC 8259 whitespace (or nothing) remains from the cursor's current offset.

<div class="ref-item" id="std-json-Cursor-bool_or" data-of="std.json.Cursor"><a class="ref-name" href="#std-json-Cursor-bool_or">std.json.Cursor.bool_or</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L1022" target="_blank" rel="noopener" title="std.json.Cursor.bool_or on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Cursor.bool_or(c: std.json.Cursor, key: str, fallback: bool) -> bool fails { std.json.Bad }
```

Decodes boolean field `key` via `opt_bool`, returning `fallback` when absent or `null`.
Fails `Bad` on wrong type or malformed JSON. Zero heap allocations.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let c = std.json.Cursor.new("{\"debug\":true,\"verbose\":\"yes\"}")
std.sys.Stdio.write_out("debug ${c.bool_or("debug", false)?}, quiet ${c.bool_or("quiet", false)?}\n")?
let msg = try { "${c.bool_or("verbose", false)?}" } catch { e => e.format() }
std.sys.Stdio.write_out("verbose: $msg\n")?
```

<div class="ref-item" id="std-json-Cursor-decode" data-of="std.json.Cursor"><a class="ref-name" href="#std-json-Cursor-decode">std.json.Cursor.decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L641" target="_blank" rel="noopener" title="std.json.Cursor.decode on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Cursor.decode<T: std.Json>(c: std.json.Cursor) -> T fails { std.json.Bad }
```

Decodes the complete JSON value at `c` using `T`'s [`std.Json`](std-json.html#std-Json) implementation (for example
`c.decode<std.json.Value>()` or a derived record) without advancing `c`, enforcing
`std.json.MAX_DEPTH` from `c`'s depth. Bounds the value with [`std.json.Cursor.raw`](std-json.html#std-json-Cursor-raw)'s
concatenation/delimiter contract first and requires `T` to consume the entire bounded value
(call [`std.json.decode_bytes`](std-json.html#std-json-decode_bytes) to reject subsequent documents).

<div class="ref-item" id="std-json-Cursor-depth" data-of="std.json.Cursor"><a class="ref-name" href="#std-json-Cursor-depth">std.json.Cursor.depth</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L563" target="_blank" rel="noopener" title="std.json.Cursor.depth on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Cursor.depth(c: std.json.Cursor) -> u64
```

Nesting depth of the value this cursor was created at (`0` at the root).
Iterating a container keeps this depth, and yielded child cursors are one deeper.

<div class="ref-item" id="std-json-Cursor-f64_or" data-of="std.json.Cursor"><a class="ref-name" href="#std-json-Cursor-f64_or">std.json.Cursor.f64_or</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L1053" target="_blank" rel="noopener" title="std.json.Cursor.f64_or on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Cursor.f64_or(c: std.json.Cursor, key: str, fallback: f64) -> f64 fails { std.json.Bad }
```

Decodes IEEE-754 `f64` field `key` via `opt_f64`, returning `fallback` when absent or `null`.
Fails `Bad` on wrong type or malformed JSON. Zero heap allocations.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let c = std.json.Cursor.new("{\"scale\":2,\"offset\":null}")
std.sys.Stdio.write_out("scale ${c.f64_or("scale", 1.0)?}, offset ${c.f64_or("offset", 0.5)?}\n")?
```

<div class="ref-item" id="std-json-Cursor-field" data-of="std.json.Cursor"><a class="ref-name" href="#std-json-Cursor-field">std.json.Cursor.field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L914" target="_blank" rel="noopener" title="std.json.Cursor.field on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Cursor.field(c: std.json.Cursor, key: str) -> std.json.Cursor fails { std.json.Bad }
```

Looks up the first member of the JSON object at `c` whose unescaped key equals `key`,
returning a child `Cursor` positioned at its value. Validates all preceding keys, values, and
punctuation strictly per RFC 8259 with zero heap allocations. Fails `Bad { found: .Missing }`
if no member matches.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let c = std.json.Cursor.new("{\"a\":1,\"a\":2}")
// The first match wins.
std.sys.Stdio.write_out("a = ${c.field("a")?.as_u64()?}\n")?
let msg = try { "${c.field("b")?.as_u64()?}" } catch { e => e.format() }
std.sys.Stdio.write_out("$msg\n")?
```

<div class="ref-item" id="std-json-Cursor-get_field" data-of="std.json.Cursor"><a class="ref-name" href="#std-json-Cursor-get_field">std.json.Cursor.get_field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L930" target="_blank" rel="noopener" title="std.json.Cursor.get_field on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Cursor.get_field(c: std.json.Cursor, key: str) -> Option<std.json.Cursor> fails { std.json.Bad }
```

Looks up the first member of the JSON object at `c` whose unescaped key equals `key`,
returning `.None` only when no member matches (JSON `null` returns `.Some` positioned at
`null`). For duplicate keys, the first entry wins and later members are not scanned or
validated (matching `Value.get_first_view`; unlike `Value.get`, `Value.get_view`, and
`DocNode.get`, which return the last entry). Validates all preceding keys, values, and
punctuation strictly per RFC 8259 with zero heap allocations, and fails `Bad` if `c` is not
in value state, is not an object, exceeds `std.json.MAX_DEPTH`, or the JSON is malformed.

<div class="ref-item" id="std-json-Cursor-i64_or" data-of="std.json.Cursor"><a class="ref-name" href="#std-json-Cursor-i64_or">std.json.Cursor.i64_or</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L1032" target="_blank" rel="noopener" title="std.json.Cursor.i64_or on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Cursor.i64_or(c: std.json.Cursor, key: str, fallback: i64) -> i64 fails { std.json.Bad }
```

Decodes signed 64-bit integer field `key` via `opt_i64`, returning `fallback` when absent or
`null`. Fails `Bad` on wrong type, overflow, or malformed JSON. Zero heap allocations.

<div class="ref-item" id="std-json-Cursor-index" data-of="std.json.Cursor"><a class="ref-name" href="#std-json-Cursor-index">std.json.Cursor.index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L1064" target="_blank" rel="noopener" title="std.json.Cursor.index on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Cursor.index(c: std.json.Cursor, i: u64) -> std.json.Cursor fails { std.json.Bad }
```

Looks up element `i` (0-based) of the JSON array at `c`, returning a child `Cursor`
positioned at that element. Validates all preceding elements strictly per RFC 8259 with zero
heap allocations. Fails `Bad { found: .Missing }` when `i` is out of bounds.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let c = std.json.Cursor.new("[\"a\", \"b\", \"c\"]")
std.sys.Stdio.write_out("${c.index(2)?.as_str()?}\n")?
let msg = try { c.index(3)?.as_str()? } catch { e => e.format() }
std.sys.Stdio.write_out("$msg\n")?
```

<div class="ref-item" id="std-json-Cursor-kind" data-of="std.json.Cursor"><a class="ref-name" href="#std-json-Cursor-kind">std.json.Cursor.kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L577" target="_blank" rel="noopener" title="std.json.Cursor.kind on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Cursor.kind(c: std.json.Cursor) -> std.json.Kind fails { std.json.Bad }
```

Peeks the RFC 8259 value kind at `c` without advancing `c` (validating the full scalar token
and delimiter for `Null`, `Bool`, and `Number`, and peeking the opening `{`, `[`, or `"` for
containers and strings). Zero heap allocations.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
for text in ["null", "-2", "\"s\"", "[]", "{}"] {
    std.sys.Stdio.write_out("$text: ${std.json.Cursor.new(text).kind()?}\n")?
}
let msg = try { "${std.json.Cursor.new("nul").kind()?}" } catch { e => e.format() }
std.sys.Stdio.write_out("nul: $msg\n")?
```

<div class="ref-item" id="std-json-Cursor-new" data-of="std.json.Cursor"><a class="ref-name" href="#std-json-Cursor-new">std.json.Cursor.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L550" target="_blank" rel="noopener" title="std.json.Cursor.new on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Cursor.new(src: [u8]) -> std.json.Cursor
```

Creates a zero-allocation cursor positioned at byte 0 of `src`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let c = std.json.Cursor.new("  [10, 20, 30]")
std.sys.Stdio.write_out("offset ${c.offset()}, kind ${c.kind()?}\n")?
std.sys.Stdio.write_out("second element: ${c.index(1)?.as_u64()?}\n")?
```

<div class="ref-item" id="std-json-Cursor-next_doc" data-of="std.json.Cursor"><a class="ref-name" href="#std-json-Cursor-next_doc">std.json.Cursor.next_doc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L1295" target="_blank" rel="noopener" title="std.json.Cursor.next_doc on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Cursor.next_doc(mut c: std.json.Cursor) -> Option<std.json.Cursor> fails { std.json.Bad }
```

Streams the next top-level JSON document from an NDJSON or concatenated-JSON stream, returning
a bounded child `Cursor` over that document and advancing `c` past it. Returns `Option.None`
once only RFC 8259 whitespace remains. Strictly validates RFC 8259 and `MAX_DEPTH` with zero
heap allocations.

<div class="ref-item" id="std-json-Cursor-next_elem" data-of="std.json.Cursor"><a class="ref-name" href="#std-json-Cursor-next_elem">std.json.Cursor.next_elem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L1150" target="_blank" rel="noopener" title="std.json.Cursor.next_elem on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Cursor.next_elem(mut c: std.json.Cursor) -> Option<std.json.Cursor> fails { std.json.Bad }
```

Yields the next element of the JSON array at `c` as a bounded child `Cursor`, advancing `c`
past it. Returns `Option.None` once the closing `]` is consumed (and on subsequent calls).
Zero heap allocations.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let c = std.json.Cursor.new("[\"a\", {\"b\": 2}, null]")
while c.next_elem()? is .Some(e) {
    std.sys.Stdio.write_out("${e.kind()?}: ${std.text.from_utf8_lossy(e.raw()?)}\n")?
}
```

<div class="ref-item" id="std-json-Cursor-next_field" data-of="std.json.Cursor"><a class="ref-name" href="#std-json-Cursor-next_field">std.json.Cursor.next_field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L1264" target="_blank" rel="noopener" title="std.json.Cursor.next_field on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Cursor.next_field(mut c: std.json.Cursor) -> Option<std.json.Field> fails { std.json.Bad }
```

Yields the next member of the JSON object at `c` as a `std.json.Field` (raw unquoted key slice
+ bounded value `Cursor`), advancing `c` past it. Returns `Option.None` once the closing `}`
is consumed (and on subsequent calls). Zero heap allocations.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let c = std.json.Cursor.new("{\"x\":1,\"y\":2,\"x\":3}")
// Every member in order, duplicates included.
while c.next_field()? is .Some(f) {
    std.sys.Stdio.write_out("${f.key_str()?} = ${f.value.as_i64()?}\n")?
}
```

<div class="ref-item" id="std-json-Cursor-offset" data-of="std.json.Cursor"><a class="ref-name" href="#std-json-Cursor-offset">std.json.Cursor.offset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L556" target="_blank" rel="noopener" title="std.json.Cursor.offset on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Cursor.offset(c: std.json.Cursor) -> u64
```

Current byte offset within the cursor's slice.

<div class="ref-item" id="std-json-Cursor-opt_bool" data-of="std.json.Cursor"><a class="ref-name" href="#std-json-Cursor-opt_bool">std.json.Cursor.opt_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L970" target="_blank" rel="noopener" title="std.json.Cursor.opt_bool on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Cursor.opt_bool(c: std.json.Cursor, key: str) -> Option<bool> fails { std.json.Bad }
```

Decodes the optional JSON boolean field `key`, returning `.None` when `key` is absent or
`null`. Fails `Bad` on wrong type or malformed JSON. Zero heap allocations.

<div class="ref-item" id="std-json-Cursor-opt_f64" data-of="std.json.Cursor"><a class="ref-name" href="#std-json-Cursor-opt_f64">std.json.Cursor.opt_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L1002" target="_blank" rel="noopener" title="std.json.Cursor.opt_f64 on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Cursor.opt_f64(c: std.json.Cursor, key: str) -> Option<f64> fails { std.json.Bad }
```

Decodes the optional RFC 8259 number field `key` as an IEEE-754 `f64`, returning `.None` when
`key` is absent or `null`. Fails `Bad` on wrong type or malformed JSON. Zero heap allocations.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let c = std.json.Cursor.new("{\"lat\":59.91,\"alt\":null}")
std.sys.Stdio.write_out("lat ${c.opt_f64("lat")? ?? 0.0}, alt set: ${c.opt_f64("alt")? is .Some(_)}\n")?
```

<div class="ref-item" id="std-json-Cursor-opt_field" data-of="std.json.Cursor"><a class="ref-name" href="#std-json-Cursor-opt_field">std.json.Cursor.opt_field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L939" target="_blank" rel="noopener" title="std.json.Cursor.opt_field on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Cursor.opt_field(c: std.json.Cursor, key: str) -> Option<std.json.Cursor> fails { std.json.Bad }
```

Like `get_field`, returning `.None` when `key` is absent or its first matching value is JSON
`null`. Fails `Bad` if `c` is not in value state, is not an object, exceeds
`std.json.MAX_DEPTH`, or the JSON is malformed. Zero heap allocations.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let c = std.json.Cursor.new("{\"meta\":{\"v\":2},\"extra\":null}")
if c.opt_field("meta")? is .Some(m) { std.sys.Stdio.write_out("meta.v = ${m.field("v")?.as_u64()?}\n")? }
std.sys.Stdio.write_out("extra: ${c.opt_field("extra")? is .None}, other: ${c.opt_field("other")? is .None}\n")?
```

<div class="ref-item" id="std-json-Cursor-opt_i64" data-of="std.json.Cursor"><a class="ref-name" href="#std-json-Cursor-opt_i64">std.json.Cursor.opt_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L981" target="_blank" rel="noopener" title="std.json.Cursor.opt_i64 on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Cursor.opt_i64(c: std.json.Cursor, key: str) -> Option<i64> fails { std.json.Bad }
```

Decodes the optional RFC 8259 signed 64-bit integer field `key`, returning `.None` when `key`
is absent or `null`. Fails `Bad` on wrong type, overflow, or malformed JSON. Zero heap
allocations.

<div class="ref-item" id="std-json-Cursor-opt_str" data-of="std.json.Cursor"><a class="ref-name" href="#std-json-Cursor-opt_str">std.json.Cursor.opt_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L949" target="_blank" rel="noopener" title="std.json.Cursor.opt_str on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Cursor.opt_str(c: std.json.Cursor, key: str) -> Option<str> fails { std.json.Bad }
```

Decodes the optional JSON string field `key` into an owned, unescaped `str`, returning `.None`
when `key` is absent or `null`. Fails `Bad` on wrong type or malformed JSON.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let c = std.json.Cursor.new("{\"nick\":\"al\\u0021\",\"bio\":null,\"age\":3}")
std.sys.Stdio.write_out("nick: ${c.opt_str("nick")? ?? "none"}, bio: ${c.opt_str("bio")? ?? "none"}\n")?
let msg = try { c.opt_str("age")? ?? "none" } catch { e => e.format() }
std.sys.Stdio.write_out("age: $msg\n")?
```

<div class="ref-item" id="std-json-Cursor-opt_str_raw" data-of="std.json.Cursor"><a class="ref-name" href="#std-json-Cursor-opt_str_raw">std.json.Cursor.opt_str_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L960" target="_blank" rel="noopener" title="std.json.Cursor.opt_str_raw on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Cursor.opt_str_raw(c: std.json.Cursor, key: str) -> Option<[u8]> fails { std.json.Bad }
```

Strictly validates and returns the optional JSON string field `key` as a zero-copy unquoted
raw byte slice, returning `.None` when `key` is absent or `null`. Fails `Bad` on wrong type
or malformed JSON. Zero heap allocations.

<div class="ref-item" id="std-json-Cursor-opt_u64" data-of="std.json.Cursor"><a class="ref-name" href="#std-json-Cursor-opt_u64">std.json.Cursor.opt_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L992" target="_blank" rel="noopener" title="std.json.Cursor.opt_u64 on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Cursor.opt_u64(c: std.json.Cursor, key: str) -> Option<u64> fails { std.json.Bad }
```

Decodes the optional RFC 8259 unsigned 64-bit integer field `key` (rejecting negative numbers
and `-0`), returning `.None` when `key` is absent or `null`. Fails `Bad` on wrong type,
overflow, or malformed JSON. Zero heap allocations.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let c = std.json.Cursor.new("{\"a\":5,\"b\":null}")
for k in ["a", "b", "c"] {
    std.sys.Stdio.write_out("$k: ${if c.opt_u64(k)? is .Some(n) { "$n" } else { "none" }}\n")?
}
```

<div class="ref-item" id="std-json-Cursor-patch_field" data-of="std.json.Cursor"><a class="ref-name" href="#std-json-Cursor-patch_field">std.json.Cursor.patch_field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/patch.blood#L48" target="_blank" rel="noopener" title="std.json.Cursor.patch_field on GitHub">std/json/patch.blood ↗</a></div>

```blood sig
pub fn std.json.Cursor.patch_field<T: std.Json>(c: Cursor, key: str) -> std.FieldPatch<T> fails { Bad }
```

Reads object field `key` from `c` as a three-state [`std.FieldPatch`](std-patch.html#std-FieldPatch): `.Unchanged` when the key
is missing, `.Clear` when its value is JSON `null`, or `.Set(v)` decoded via `std.Json`.

<div class="ref-item" id="std-json-Cursor-raw" data-of="std.json.Cursor"><a class="ref-name" href="#std-json-Cursor-raw">std.json.Cursor.raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L626" target="_blank" rel="noopener" title="std.json.Cursor.raw on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Cursor.raw(c: std.json.Cursor) -> [u8] fails { std.json.Bad }
```

Validates and returns the exact zero-copy raw JSON byte slice of the value at `c` without
advancing `c`. Zero heap allocations.

<div class="ref-item" id="std-json-Cursor-skip_value" data-of="std.json.Cursor"><a class="ref-name" href="#std-json-Cursor-skip_value">std.json.Cursor.skip_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L595" target="_blank" rel="noopener" title="std.json.Cursor.skip_value on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Cursor.skip_value(mut c: std.json.Cursor) fails { std.json.Bad }
```

Advances `c` past one complete, strictly validated RFC 8259 value (enforcing `MAX_DEPTH` and
`c`'s depth-dependent scalar boundary contract), leaving `c` unchanged on failure.
Zero heap allocations.

<div class="ref-item" id="std-json-Cursor-str_or" data-of="std.json.Cursor"><a class="ref-name" href="#std-json-Cursor-str_or">std.json.Cursor.str_or</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L1012" target="_blank" rel="noopener" title="std.json.Cursor.str_or on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Cursor.str_or(c: std.json.Cursor, key: str, fallback: str) -> str fails { std.json.Bad }
```

Decodes string field `key` via `opt_str`, returning `fallback.clone()` when absent or `null`.
Fails `Bad` on wrong type or malformed JSON.

<div class="ref-item" id="std-json-Cursor-to_pull" data-of="std.json.Cursor"><a class="ref-name" href="#std-json-Cursor-to_pull">std.json.Cursor.to_pull</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L661" target="_blank" rel="noopener" title="std.json.Cursor.to_pull on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Cursor.to_pull(c: std.json.Cursor) -> std.json.Pull fails { std.json.Bad }
```

Converts a value-positioned `Cursor` into an in-place [`std.json.Pull`](std-json.html#std-json-Pull) without allocating.
Every `valid` `Cursor` in this module is already narrowed to one validated value at offset 0,
so `c.valid && c.at == 0` and top-level cursors (`depth == 0`) are `O(1)`. An unvalidated
nested cursor (`depth > 0`, as returned by `field` or `index`) is bounded and depth-checked
via [`std.json.Cursor.raw`](std-json.html#std-json-Cursor-raw) first. The returned `Pull` starts at depth 0 over that bounded,
already depth-checked subtree so `at_end` and `std.json.MAX_DEPTH` hold.

<div class="ref-item" id="std-json-Cursor-u64_or" data-of="std.json.Cursor"><a class="ref-name" href="#std-json-Cursor-u64_or">std.json.Cursor.u64_or</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L1043" target="_blank" rel="noopener" title="std.json.Cursor.u64_or on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Cursor.u64_or(c: std.json.Cursor, key: str, fallback: u64) -> u64 fails { std.json.Bad }
```

Decodes unsigned 64-bit integer field `key` via `opt_u64`, returning `fallback` when absent or
`null`. Fails `Bad` on wrong type, negative numbers, `-0`, overflow, or malformed JSON. Zero
heap allocations.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let c = std.json.Cursor.new("{\"port\":null,\"retries\":3}")
std.sys.Stdio.write_out("port ${c.u64_or("port", 8080)?}, retries ${c.u64_or("retries", 1)?}\n")?
let msg = try { "${c.u64_or("port2", 0)?}" } catch { e => e.format() }
std.sys.Stdio.write_out("absent: $msg\n")?
let neg = std.json.Cursor.new("{\"n\":-1}")
let msg2 = try { "${neg.u64_or("n", 0)?}" } catch { e => e.format() }
std.sys.Stdio.write_out("negative: $msg2\n")?
```

</div>

<div class="ref-item" id="std-json-DecodedEscape"><a class="ref-name" href="#std-json-DecodedEscape">std.json.DecodedEscape</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/parse.blood#L443" target="_blank" rel="noopener" title="std.json.DecodedEscape on GitHub">std/json/parse.blood ↗</a></div>

```blood sig
pub struct std.json.DecodedEscape { cp: u32, next: u64 }
```

One decoded JSON backslash escape: its Unicode scalar `cp` and the byte offset `next` past it.

<div class="ref-item" id="std-json-Doc"><a class="ref-name" href="#std-json-Doc">std.json.Doc</a><a class="ref-of" href="#of-std-json-Doc">17 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L260" target="_blank" rel="noopener" title="std.json.Doc on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub struct std.json.Doc
```

Flat-arena DOM for a single validated RFC 8259 JSON document. One-shot `Doc.parse` /
`Doc.parse_bytes` borrow `src` zero-copy; `Doc.parse_into` / `Doc.parse_bytes_into` copy
validated input into the retained `src_buf` so `Doc` can be reused across caller frame buffers.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let doc = std.json.Doc.parse("{\"name\":\"Ann\",\"langs\":[\"en\",\"fr\"]}")?
let root = doc.root()
if root.get("name") is .Some(n) {
    std.sys.Stdio.write_out("name: ${n.as_str() ?? ""}\n")?
}
if root.get("langs") is .Some(l) && l.at(0) is .Some(first) {
    std.sys.Stdio.write_out("${l.len()} langs, first ${first.as_str() ?? ""}\n")?
}
```

<div class="ref-members" id="of-std-json-Doc">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-json-Doc-decode" data-of="std.json.Doc"><a class="ref-name" href="#std-json-Doc-decode">std.json.Doc.decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L509" target="_blank" rel="noopener" title="std.json.Doc.decode on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.Doc.decode<T: std.Json>(doc: Doc) -> T fails { std.json.Bad }
```

Re-parses `doc` directly from its source slice using `T`'s [`std.Json`](std-json.html#std-Json) implementation
without re-encoding (delegates to [`std.json.decode_bytes`](std-json.html#std-json-decode_bytes), which applies default
[`std.json.MAX_DEPTH`](std-json.html#std-json-MAX_DEPTH) and `Surrogates.Replace`; use `Doc.to_value` for documents parsed
with a deeper `ParseOptions.max_depth`).

<div class="ref-item" id="std-json-Doc-encode" data-of="std.json.Doc"><a class="ref-name" href="#std-json-Doc-encode">std.json.Doc.encode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/encode.blood#L298" target="_blank" rel="noopener" title="std.json.Doc.encode on GitHub">std/json/encode.blood ↗</a></div>

```blood sig
pub fn std.json.Doc.encode(doc: Doc) -> str
```

Encodes the whole document as compact RFC 8259 JSON (no insignificant whitespace; object
members, including duplicate keys, in source order; matches [`std.json.Value.encode`](std-json.html#std-json-Value-encode)).
Integers and verbatim out-of-range numbers keep their exact decimal spelling (`-0` stays
`-0`); other floats use [`std.json.put_f64`](std-json.html#std-json-put_f64)'s shortest round-trip form.

<div class="ref-item" id="std-json-Doc-encode_into" data-of="std.json.Doc"><a class="ref-name" href="#std-json-Doc-encode_into">std.json.Doc.encode_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/encode.blood#L305" target="_blank" rel="noopener" title="std.json.Doc.encode_into on GitHub">std/json/encode.blood ↗</a></div>

```blood sig
pub fn std.json.Doc.encode_into(doc: Doc, mut out: std.bytes.Bytes)
```

Appends the compact RFC 8259 encoding of `doc` to `out` (matching
[`std.json.format_pretty_into`](std-json.html#std-json-format_pretty_into)).

<div class="ref-item" id="std-json-Doc-is_empty" data-of="std.json.Doc"><a class="ref-name" href="#std-json-Doc-is_empty">std.json.Doc.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L480" target="_blank" rel="noopener" title="std.json.Doc.is_empty on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.Doc.is_empty(doc: Doc) -> bool
```

`true` when `doc` holds no parsed value (freshly created with `Doc.new`, cleared with
`Doc.reset`, or after a failed `parse_into*` call).

<div class="ref-item" id="std-json-Doc-new" data-of="std.json.Doc"><a class="ref-name" href="#std-json-Doc-new">std.json.Doc.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L282" target="_blank" rel="noopener" title="std.json.Doc.new on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.Doc.new() -> Doc
```

Creates an empty `Doc` with no heap allocations, ready to be populated with
`Doc.parse_into` or `Doc.parse_bytes_into`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let doc = std.json.Doc.new()
std.sys.Stdio.write_out("empty: ${doc.is_empty()}\n")?
doc.parse_into("[1, 2]")?
std.sys.Stdio.write_out("${doc.encode()}\n")?
// The same Doc is reused, keeping its buffers.
doc.parse_into("{\"k\": true}")?
std.sys.Stdio.write_out("${doc.encode()}\n")?
```

<div class="ref-item" id="std-json-Doc-parse" data-of="std.json.Doc"><a class="ref-name" href="#std-json-Doc-parse">std.json.Doc.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L415" target="_blank" rel="noopener" title="std.json.Doc.parse on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.Doc.parse(text: str) -> Doc fails { std.json.Bad }
```

Parses one complete RFC 8259 JSON document from a `str` with default `ParseOptions`
(`max_depth = std.json.MAX_DEPTH`, `surrogates = .Replace`, matching [`std.json.Value.parse`](std-json.html#std-json-Value-parse)).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let doc = std.json.Doc.parse(" [1, {\"a\": null}] ")?
std.sys.Stdio.write_out("${doc.encode()} has ${doc.root().len()} elements\n")?
let msg = try { let _ = std.json.Doc.parse("[1 2]")?; "ok" } catch { e => e.format() }
std.sys.Stdio.write_out("$msg\n")?
```

<div class="ref-item" id="std-json-Doc-parse_bytes" data-of="std.json.Doc"><a class="ref-name" href="#std-json-Doc-parse_bytes">std.json.Doc.parse_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L423" target="_blank" rel="noopener" title="std.json.Doc.parse_bytes on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.Doc.parse_bytes(bytes: [u8]) -> Doc fails { std.json.Bad }
```

Parses one complete RFC 8259 JSON document from raw UTF-8 `bytes` with default `ParseOptions`
(matching [`std.json.Value.parse_bytes`](std-json.html#std-json-Value-parse_bytes)).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let bytes: [u8] = "{\"ids\": [3, 5, 8]}"
let doc = std.json.Doc.parse_bytes(bytes)?
if doc.root().get("ids") is .Some(ids) && ids.at(2) is .Some(last) {
    std.sys.Stdio.write_out("${ids.len()} ids, last ${last.as_u64() ?? 0}\n")?
}
```

<div class="ref-item" id="std-json-Doc-parse_bytes_into" data-of="std.json.Doc"><a class="ref-name" href="#std-json-Doc-parse_bytes_into">std.json.Doc.parse_bytes_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L464" target="_blank" rel="noopener" title="std.json.Doc.parse_bytes_into on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.Doc.parse_bytes_into(mut doc: Doc, bytes: [u8]) fails { std.json.Bad }
```

Clears `doc` and parses `bytes` with default `ParseOptions` (validating UTF-8 in every raw
string), reusing `doc`'s retained buffers. See `Doc.parse_bytes_into_with` for failure and
lifetime semantics.

<div class="ref-item" id="std-json-Doc-parse_bytes_into_with" data-of="std.json.Doc"><a class="ref-name" href="#std-json-Doc-parse_bytes_into_with">std.json.Doc.parse_bytes_into_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L447" target="_blank" rel="noopener" title="std.json.Doc.parse_bytes_into_with on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.Doc.parse_bytes_into_with(mut doc: Doc, bytes: [u8], options: ParseOptions) fails { std.json.Bad }
```

Clears `doc` and parses one complete RFC 8259 JSON document from `bytes` with `options`,
validating UTF-8 in every raw string, copying `bytes` into `doc`'s retained source buffer, and
reusing its tape, unescape, shape, and spill buffers. Does not borrow `bytes`, so callers may
clear or drop the backing buffer immediately afterward (see `Doc.parse_into_with`). On
failure, `doc` is left empty with retained capacity preserved.

<div class="ref-item" id="std-json-Doc-parse_bytes_with" data-of="std.json.Doc"><a class="ref-name" href="#std-json-Doc-parse_bytes_with">std.json.Doc.parse_bytes_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L407" target="_blank" rel="noopener" title="std.json.Doc.parse_bytes_with on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.Doc.parse_bytes_with(bytes: [u8], options: ParseOptions) -> Doc fails { std.json.Bad }
```

Parses one complete RFC 8259 JSON document from `bytes` with `options`, validating UTF-8 in
every raw string. Leading and trailing RFC 8259 whitespace are allowed.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let src: [u8] = "[\"\\udc00\"]"
let d = std.json.Doc.parse_bytes_with(src, std.json.ParseOptions { surrogates: .Replace })?
std.sys.Stdio.write_out("Replace: ${d.encode()}\n")?
let msg = try { let _ = std.json.Doc.parse_bytes_with(src, std.json.ParseOptions { surrogates: .Reject })?; "ok" } catch { e => e.format() }
std.sys.Stdio.write_out("Reject: $msg\n")?
```

<div class="ref-item" id="std-json-Doc-parse_into" data-of="std.json.Doc"><a class="ref-name" href="#std-json-Doc-parse_into">std.json.Doc.parse_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L455" target="_blank" rel="noopener" title="std.json.Doc.parse_into on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.Doc.parse_into(mut doc: Doc, text: str) fails { std.json.Bad }
```

Clears `doc` and parses `text` with default `ParseOptions`, reusing `doc`'s retained buffers.
See `Doc.parse_into_with` for failure and lifetime semantics.

<div class="ref-item" id="std-json-Doc-parse_into_with" data-of="std.json.Doc"><a class="ref-name" href="#std-json-Doc-parse_into_with">std.json.Doc.parse_into_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L436" target="_blank" rel="noopener" title="std.json.Doc.parse_into_with on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.Doc.parse_into_with(mut doc: Doc, text: str, options: ParseOptions) fails { std.json.Bad }
```

Clears `doc` and parses one complete RFC 8259 JSON document from `text` with `options`,
copying `text` into `doc`'s retained source buffer and reusing its tape, unescape, shape, and
spill buffers. Performs zero heap allocations once existing capacity covers the new document.
Because `text` is copied into `doc`, `doc` does not borrow `text`, so callers can reuse or drop
their input buffer across frames (unlike one-shot `Doc.parse_with`, which borrows `text`
zero-copy). On failure, `doc` is left empty (`Doc.is_empty` is `true`) with retained capacity
preserved.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let doc = std.json.Doc.new()
let opts = std.json.ParseOptions { max_depth: 2 }
doc.parse_into_with("[[1]]", opts)?
std.sys.Stdio.write_out("${doc.encode()}\n")?
let msg = try { doc.parse_into_with("[[[1]]]", opts)?; doc.encode() } catch { e => e.format() }
std.sys.Stdio.write_out("$msg, empty: ${doc.is_empty()}\n")?
```

<div class="ref-item" id="std-json-Doc-parse_with" data-of="std.json.Doc"><a class="ref-name" href="#std-json-Doc-parse_with">std.json.Doc.parse_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L399" target="_blank" rel="noopener" title="std.json.Doc.parse_with on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.Doc.parse_with(text: str, options: ParseOptions) -> Doc fails { std.json.Bad }
```

Parses one complete RFC 8259 JSON document from a `str` with `options`. Blood's `str` invariant
already guarantees well-formed UTF-8, so raw string bytes skip per-string UTF-8 validation;
syntax, escapes, control bytes, and surrogates are checked identically to
`Doc.parse_bytes_with`. Leading and trailing RFC 8259 whitespace are allowed.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let opts = std.json.ParseOptions { max_depth: 1 }
let d = std.json.Doc.parse_with("  [1, 2, 3]  ", opts)?
std.sys.Stdio.write_out("${d.encode()}\n")?
let msg = try { let _ = std.json.Doc.parse_with("{\"a\":{}}", opts)?; "ok" } catch { e => e.format() }
std.sys.Stdio.write_out("$msg\n")?
```

<div class="ref-item" id="std-json-Doc-raw" data-of="std.json.Doc"><a class="ref-name" href="#std-json-Doc-raw">std.json.Doc.raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L496" target="_blank" rel="noopener" title="std.json.Doc.raw on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.Doc.raw(doc: Doc) -> [u8] from { doc }
```

Trimmed original validated RFC 8259 byte slice of `doc` (leading and trailing ASCII whitespace
stripped, matching [`std.json.Cursor.raw`](std-json.html#std-json-Cursor-raw)). Zero heap allocations.

<div class="ref-item" id="std-json-Doc-reset" data-of="std.json.Doc"><a class="ref-name" href="#std-json-Doc-reset">std.json.Doc.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L299" target="_blank" rel="noopener" title="std.json.Doc.reset on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.Doc.reset(mut doc: Doc)
```

Clears all parsed nodes, unescaped strings, shapes, and scratch buffers in `doc` while
retaining their allocated capacity, and drops the reference to its previous source slice.
Subsequent `Doc.parse_into` / `Doc.parse_bytes_into` calls reuse the retained buffers.

<div class="ref-item" id="std-json-Doc-root" data-of="std.json.Doc"><a class="ref-name" href="#std-json-Doc-root">std.json.Doc.root</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L489" target="_blank" rel="noopener" title="std.json.Doc.root on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.Doc.root(doc: Doc) -> DocNode from { doc }
```

Handle to the root JSON value of `doc`. On an empty `doc` (`Doc.is_empty`), never traps:
predicates return `false`, typed getters and lookups return `.None`, cursors are empty,
`DocNode.raw_bytes` returns an empty slice, and `DocNode.kind` / `DocNode.to_value`
yield `.Null`.

<div class="ref-item" id="std-json-Doc-to_value" data-of="std.json.Doc"><a class="ref-name" href="#std-json-Doc-to_value">std.json.Doc.to_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L516" target="_blank" rel="noopener" title="std.json.Doc.to_value on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.Doc.to_value(doc: Doc) -> std.json.Value
```

Converts `doc` into an owned [`std.json.Value`](std-json.html#std-json-Value). See `DocNode.to_value` for iterative depth
and floating-point formatting semantics.

</div>

<div class="ref-item" id="std-json-DocElems"><a class="ref-name" href="#std-json-DocElems">std.json.DocElems</a><a class="ref-of" href="#of-std-json-DocElems">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L251" target="_blank" rel="noopener" title="std.json.DocElems on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub struct std.json.DocElems
```

Cursor over an array's elements. Advance with `DocElems.next` passing the owning
`DocNode`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let doc = std.json.Doc.parse("[{\"n\":10},{\"n\":20},{\"n\":12}]")?
let root = doc.root()
let it: std.json.DocElems = root.elems()
let total: u64 = 0
while it.next(root) is .Some(el) {
    if el.get("n") is .Some(n) { total += n.as_u64() ?? 0 }
}
std.sys.Stdio.write_out("total $total\n")?
```

<div class="ref-members" id="of-std-json-DocElems">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-json-DocElems-next" data-of="std.json.DocElems"><a class="ref-name" href="#std-json-DocElems-next">std.json.DocElems.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L640" target="_blank" rel="noopener" title="std.json.DocElems.next on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.DocElems.next(mut it: DocElems, n: DocNode) -> Option<DocNode> from { n }
```

Advances `it` over the array `n` that created it, matching `std.bytes.Hits.next` so yielded
handles borrow `n` rather than the local cursor. Returns `.None` and exhausts `it` once done,
when `n` is a different node in the document, or if `it` does not fit within `n`'s document.

</div>

<div class="ref-item" id="std-json-DocField"><a class="ref-name" href="#std-json-DocField">std.json.DocField</a><a class="ref-of" href="#of-std-json-DocField">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L232" target="_blank" rel="noopener" title="std.json.DocField on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub struct std.json.DocField { value: DocNode, .. }
```

Zero-copy object member yielded by `DocFields.next`: decoded UTF-8 key bytes and a
`DocNode` positioned at its value (mirrors [`std.json.Field`](std-json.html#std-json-Field)).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let doc = std.json.Doc.parse("{\"id\":1,\"na\\u006de\":\"Ann\"}")?
let root = doc.root()
let it = root.fields()
while it.next(root) is .Some(f) {
    std.sys.Stdio.write_out("${f.key_str()}: ${f.value.kind()}, is name: ${f.key_eq("name")}\n")?
}
```

<div class="ref-members" id="of-std-json-DocField">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-json-DocField-key" data-of="std.json.DocField"><a class="ref-name" href="#std-json-DocField-key">std.json.DocField.key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L610" target="_blank" rel="noopener" title="std.json.DocField.key on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.DocField.key(f: DocField) -> [u8] from { f }
```

Borrowed, already-decoded UTF-8 key bytes of `f` without copying.

<div class="ref-item" id="std-json-DocField-key_eq" data-of="std.json.DocField"><a class="ref-name" href="#std-json-DocField-key_eq">std.json.DocField.key_eq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L616" target="_blank" rel="noopener" title="std.json.DocField.key_eq on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.DocField.key_eq(f: DocField, want: str) -> bool
```

Zero-allocation equality check between `f`'s decoded UTF-8 key and `want`.

<div class="ref-item" id="std-json-DocField-key_str" data-of="std.json.DocField"><a class="ref-name" href="#std-json-DocField-key_str">std.json.DocField.key_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L632" target="_blank" rel="noopener" title="std.json.DocField.key_str on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.DocField.key_str(f: DocField) -> str
```

Copies `f`'s validated, decoded UTF-8 key into an owned `str`.

</div>

<div class="ref-item" id="std-json-DocFields"><a class="ref-name" href="#std-json-DocFields">std.json.DocFields</a><a class="ref-of" href="#of-std-json-DocFields">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L240" target="_blank" rel="noopener" title="std.json.DocFields on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub struct std.json.DocFields
```

Cursor over an object's members (both plain and shape-compressed). Advance with
`DocFields.next` passing the owning `DocNode`.

<div class="ref-members" id="of-std-json-DocFields">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-json-DocFields-next" data-of="std.json.DocFields"><a class="ref-name" href="#std-json-DocFields-next">std.json.DocFields.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L658" target="_blank" rel="noopener" title="std.json.DocFields.next on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.DocFields.next(mut it: DocFields, n: DocNode) -> Option<DocField> from { n }
```

Advances `it` over the object `n` that created it, matching `std.bytes.Hits.next` so yielded
fields borrow `n` rather than the local cursor. Returns `.None` and exhausts `it` once done,
when `n` is a different node in the document, or if `it` does not fit within `n`'s document.

</div>

<div class="ref-item" id="std-json-DocNode"><a class="ref-name" href="#std-json-DocNode">std.json.DocNode</a><a class="ref-of" href="#of-std-json-DocNode">22 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L218" target="_blank" rel="noopener" title="std.json.DocNode on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub struct std.json.DocNode
```

Borrowed, 16-byte `Copy` handle to one validated value inside a `Doc`.

Sealed to valid indices produced by traversal from `Doc.root`, so accessors such as
`DocNode.kind` and `DocNode.to_value` are infallible and Blood's `from` checker keeps a
`DocNode` from outliving its owning `Doc`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let doc = std.json.Doc.parse("{\"id\": 7, \"price\": 1.50, \"tags\": [\"a\"]}")?
let root = doc.root()
if root.get("price") is .Some(p) {
    std.sys.Stdio.write_out("kind ${p.kind()}, f64 ${p.as_f64() ?? 0.0}, source ${std.text.from_utf8_lossy(p.raw_bytes())}\n")?
}
if root.get("id") is .Some(id) {
    std.sys.Stdio.write_out("id as i64: ${id.as_i64() ?? 0}\n")?
}
std.sys.Stdio.write_out("missing key: ${root.get("nope") is .None}\n")?
```

<div class="ref-members" id="of-std-json-DocNode">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-json-DocNode-as_bool" data-of="std.json.DocNode"><a class="ref-name" href="#std-json-DocNode-as_bool">std.json.DocNode.as_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L533" target="_blank" rel="noopener" title="std.json.DocNode.as_bool on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.DocNode.as_bool(n: DocNode) -> Option<bool>
```

<div class="ref-item" id="std-json-DocNode-as_f64" data-of="std.json.DocNode"><a class="ref-name" href="#std-json-DocNode-as_f64">std.json.DocNode.as_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L540" target="_blank" rel="noopener" title="std.json.DocNode.as_f64 on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.DocNode.as_f64(n: DocNode) -> Option<f64>
```

Finite `f64` value for any integer or finite number (`-0` yields `-0.0`; overflow like `1e400`
yields `.None`).

<div class="ref-item" id="std-json-DocNode-as_i64" data-of="std.json.DocNode"><a class="ref-name" href="#std-json-DocNode-as_i64">std.json.DocNode.as_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L537" target="_blank" rel="noopener" title="std.json.DocNode.as_i64 on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.DocNode.as_i64(n: DocNode) -> Option<i64>
```

Signed integer value when `n` is an exact integer fitting in `i64` (`-0` yields `0`).

<div class="ref-item" id="std-json-DocNode-as_str" data-of="std.json.DocNode"><a class="ref-name" href="#std-json-DocNode-as_str">std.json.DocNode.as_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L542" target="_blank" rel="noopener" title="std.json.DocNode.as_str on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.DocNode.as_str(n: DocNode) -> Option<str>
```

Decoded, unescaped string copied into an owned `str` (inline up to 23 bytes).

<div class="ref-item" id="std-json-DocNode-as_str_bytes" data-of="std.json.DocNode"><a class="ref-name" href="#std-json-DocNode-as_str_bytes">std.json.DocNode.as_str_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L544" target="_blank" rel="noopener" title="std.json.DocNode.as_str_bytes on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.DocNode.as_str_bytes(n: DocNode) -> Option<[u8]> from { n }
```

Borrowed, decoded UTF-8 bytes of a string node without copying.

<div class="ref-item" id="std-json-DocNode-as_u64" data-of="std.json.DocNode"><a class="ref-name" href="#std-json-DocNode-as_u64">std.json.DocNode.as_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L535" target="_blank" rel="noopener" title="std.json.DocNode.as_u64 on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.DocNode.as_u64(n: DocNode) -> Option<u64>
```

Unsigned integer value when `n` is a non-negative integer fitting in `u64` (rejects `-0`).

<div class="ref-item" id="std-json-DocNode-at" data-of="std.json.DocNode"><a class="ref-name" href="#std-json-DocNode-at">std.json.DocNode.at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L567" target="_blank" rel="noopener" title="std.json.DocNode.at on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.DocNode.at(n: DocNode, index: u64) -> Option<DocNode> from { n }
```

Returns element `index` of an array node (matching `Value.at_view`), or `.None` when `n` is
not an array or `index` is out of bounds.

<div class="ref-item" id="std-json-DocNode-elems" data-of="std.json.DocNode"><a class="ref-name" href="#std-json-DocNode-elems">std.json.DocNode.elems</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L573" target="_blank" rel="noopener" title="std.json.DocNode.elems on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.DocNode.elems(n: DocNode) -> DocElems
```

Cursor over an array node's elements (empty if `n` is not an array). Advance with
`while it.next(n) is .Some(elem) { .. }`.

<div class="ref-item" id="std-json-DocNode-encode" data-of="std.json.DocNode"><a class="ref-name" href="#std-json-DocNode-encode">std.json.DocNode.encode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/encode.blood#L312" target="_blank" rel="noopener" title="std.json.DocNode.encode on GitHub">std/json/encode.blood ↗</a></div>

```blood sig
pub fn std.json.DocNode.encode(n: DocNode) -> str
```

Encodes the subtree rooted at `n` as compact RFC 8259 JSON. Also yields the exact source
spelling for out-of-range numbers such as `1e400` or integers past `std.u64.MAX`.

<div class="ref-item" id="std-json-DocNode-encode_into" data-of="std.json.DocNode"><a class="ref-name" href="#std-json-DocNode-encode_into">std.json.DocNode.encode_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/encode.blood#L318" target="_blank" rel="noopener" title="std.json.DocNode.encode_into on GitHub">std/json/encode.blood ↗</a></div>

```blood sig
pub fn std.json.DocNode.encode_into(n: DocNode, mut out: std.bytes.Bytes)
```

Appends the compact RFC 8259 encoding of the subtree rooted at `n` to `out`.

<div class="ref-item" id="std-json-DocNode-fields" data-of="std.json.DocNode"><a class="ref-name" href="#std-json-DocNode-fields">std.json.DocNode.fields</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L583" target="_blank" rel="noopener" title="std.json.DocNode.fields on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.DocNode.fields(n: DocNode) -> DocFields
```

Cursor over an object node's members in source order (empty if `n` is not an object). Advance
with `while it.next(n) is .Some(field) { .. }`.

<div class="ref-item" id="std-json-DocNode-get" data-of="std.json.DocNode"><a class="ref-name" href="#std-json-DocNode-get">std.json.DocNode.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L560" target="_blank" rel="noopener" title="std.json.DocNode.get on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.DocNode.get(n: DocNode, key: str) -> Option<DocNode> from { n }
```

Looks up `key` in an object node (last-key-wins, matching `Value.get_view`), or `.None` when
`n` is not an object or `key` is absent.

<div class="ref-item" id="std-json-DocNode-is_array" data-of="std.json.DocNode"><a class="ref-name" href="#std-json-DocNode-is_array">std.json.DocNode.is_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L526" target="_blank" rel="noopener" title="std.json.DocNode.is_array on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.DocNode.is_array(n: DocNode) -> bool
```

<div class="ref-item" id="std-json-DocNode-is_bool" data-of="std.json.DocNode"><a class="ref-name" href="#std-json-DocNode-is_bool">std.json.DocNode.is_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L523" target="_blank" rel="noopener" title="std.json.DocNode.is_bool on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.DocNode.is_bool(n: DocNode) -> bool
```

<div class="ref-item" id="std-json-DocNode-is_null" data-of="std.json.DocNode"><a class="ref-name" href="#std-json-DocNode-is_null">std.json.DocNode.is_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L522" target="_blank" rel="noopener" title="std.json.DocNode.is_null on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.DocNode.is_null(n: DocNode) -> bool
```

<div class="ref-item" id="std-json-DocNode-is_number" data-of="std.json.DocNode"><a class="ref-name" href="#std-json-DocNode-is_number">std.json.DocNode.is_number</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L524" target="_blank" rel="noopener" title="std.json.DocNode.is_number on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.DocNode.is_number(n: DocNode) -> bool
```

<div class="ref-item" id="std-json-DocNode-is_object" data-of="std.json.DocNode"><a class="ref-name" href="#std-json-DocNode-is_object">std.json.DocNode.is_object</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L527" target="_blank" rel="noopener" title="std.json.DocNode.is_object on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.DocNode.is_object(n: DocNode) -> bool
```

<div class="ref-item" id="std-json-DocNode-is_str" data-of="std.json.DocNode"><a class="ref-name" href="#std-json-DocNode-is_str">std.json.DocNode.is_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L525" target="_blank" rel="noopener" title="std.json.DocNode.is_str on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.DocNode.is_str(n: DocNode) -> bool
```

<div class="ref-item" id="std-json-DocNode-kind" data-of="std.json.DocNode"><a class="ref-name" href="#std-json-DocNode-kind">std.json.DocNode.kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L521" target="_blank" rel="noopener" title="std.json.DocNode.kind on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.DocNode.kind(n: DocNode) -> std.json.Kind
```

The RFC 8259 value kind of `n` (matching [`std.json.Value.kind`](std-json.html#std-json-Value-kind) and [`std.json.Cursor.kind`](std-json.html#std-json-Cursor-kind)).

<div class="ref-item" id="std-json-DocNode-len" data-of="std.json.DocNode"><a class="ref-name" href="#std-json-DocNode-len">std.json.DocNode.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L531" target="_blank" rel="noopener" title="std.json.DocNode.len on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.DocNode.len(n: DocNode) -> u64
```

Byte length for strings, element count for arrays, member count for objects, and `0` for
`null`, booleans, and numbers (including oversized numbers stored verbatim).

<div class="ref-item" id="std-json-DocNode-raw_bytes" data-of="std.json.DocNode"><a class="ref-name" href="#std-json-DocNode-raw_bytes">std.json.DocNode.raw_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L555" target="_blank" rel="noopener" title="std.json.DocNode.raw_bytes on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.DocNode.raw_bytes(n: DocNode) -> [u8] from { n }
```

Borrowed, lossless RFC 8259 source bytes of `n` without leading or trailing whitespace and with
zero heap allocations (matching `Doc.raw` at the root and [`std.json.Cursor.raw`](std-json.html#std-json-Cursor-raw)).

- `null`, `true`, `false`: exact literal slice (`"null"`, `"true"`, `"false"`).
- Numbers: exact original source lexeme without `f64` rounding or reformatting (e.g. `"1.00"`,
  `"-0.0"`, `"1e-20"`, arbitrary-precision decimals, and `i64`/`u64` extremes).
- Strings: exact quoted slice including surrounding `"` and original escape sequences.
- Arrays and objects: exact slice from `[`/`{` through its matching `]`/`}`, preserving internal
  whitespace and formatting (works for both plain and shape-compressed objects at any depth).
- Empty/reset `Doc`: empty slice (`len == 0`).

<div class="ref-item" id="std-json-DocNode-to_value" data-of="std.json.DocNode"><a class="ref-name" href="#std-json-DocNode-to_value">std.json.DocNode.to_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L604" target="_blank" rel="noopener" title="std.json.DocNode.to_value on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub fn std.json.DocNode.to_value(n: DocNode) -> std.json.Value
```

Converts the subtree rooted at `n` into an owned [`std.json.Value`](std-json.html#std-json-Value) iteratively (no recursion;
note [`std.json.Value`](std-json.html#std-json-Value)'s destructor and derived `Eq` remain recursive). Integers in
`std.i64.MIN..=std.u64.MAX` (including `-0`) and out-of-range/underflowing numbers keep exact source
text; other finite floats use [`std.json.put_f64`](std-json.html#std-json-put_f64)'s shortest round-trip form (e.g. `1.50`
becomes `1.5`, `1e2` becomes `100.0`, `1.00000000000000000001` becomes `1.0`). Decode with
`std.json.decode_bytes<std.json.Value>` when exact original text of every float is needed.

</div>

<div class="ref-item" id="std-json-Field"><a class="ref-name" href="#std-json-Field">std.json.Field</a><a class="ref-of" href="#of-std-json-Field">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L72" target="_blank" rel="noopener" title="std.json.Field on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub struct std.json.Field { key_raw: [u8], value: Cursor }
```

One object member yielded by `std.json.Cursor.next_field`: its raw unquoted JSON key slice
and a `Cursor` positioned at its value. Zero heap allocations.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let c = std.json.Cursor.new("{\"a\":1,\"b\\u0021\":[2,3]}")
while c.next_field()? is .Some(f) {
    let raw_key = std.text.from_utf8_lossy(f.key_raw)
    std.sys.Stdio.write_out("raw ${raw_key}, key ${f.key_str()?}, value ${std.text.from_utf8_lossy(f.value.raw()?)}\n")?
}
```

<div class="ref-members" id="of-std-json-Field">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-json-Field-key_eq" data-of="std.json.Field"><a class="ref-name" href="#std-json-Field-key_eq">std.json.Field.key_eq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L221" target="_blank" rel="noopener" title="std.json.Field.key_eq on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Field.key_eq(f: std.json.Field, want: str) -> bool
```

Zero-allocation comparison between `f.key_raw` (handling any RFC 8259 escapes) and `want`.

<div class="ref-item" id="std-json-Field-key_str" data-of="std.json.Field"><a class="ref-name" href="#std-json-Field-key_str">std.json.Field.key_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L226" target="_blank" rel="noopener" title="std.json.Field.key_str on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Field.key_str(f: std.json.Field) -> str fails { std.json.Bad }
```

Decodes and unescapes `f.key_raw` into an owned `str`.

</div>

<div class="ref-item" id="std-json-Framer"><a class="ref-name" href="#std-json-Framer">std.json.Framer</a><a class="ref-of" href="#of-std-json-Framer">11 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/framer.blood#L118" target="_blank" rel="noopener" title="std.json.Framer on GitHub">std/json/framer.blood ↗</a></div>

```blood sig
pub struct std.json.Framer { buf: std.bytes.Bytes, .. }
```

Incremental, resumable RFC 8259 JSON value framer over arbitrary byte chunks.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let f = std.json.Framer.new()
// The second value arrives split across two chunks.
for chunk in ["{\"a\":1} [2", ",3] 4"] {
    let bytes: [u8] = chunk
    let at: u64 = 0
    while at < bytes.len {
        let rest = bytes[at..bytes.len]
        match f.feed(rest) {
            .Value { span, consumed } => {
                std.sys.Stdio.write_out("value ${std.text.from_utf8_lossy(f.value(rest, span))}\n")?
                at += consumed
            }
            _ => break,
        }
    }
}
if f.finish() is .Value { span, .. } { std.sys.Stdio.write_out("at the end ${std.text.from_utf8_lossy(f.value("", span))}\n")? }
std.sys.Stdio.write_out("${f.finish()}\n")?
```

<div class="ref-members" id="of-std-json-Framer">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-json-Framer-buffered_len" data-of="std.json.Framer"><a class="ref-name" href="#std-json-Framer-buffered_len">std.json.Framer.buffered_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/framer.blood#L187" target="_blank" rel="noopener" title="std.json.Framer.buffered_len on GitHub">std/json/framer.blood ↗</a></div>

```blood sig
pub fn std.json.Framer.buffered_len(f: Framer) -> u64
```

Bytes currently buffered for an incomplete in-flight value spanning chunks.

<div class="ref-item" id="std-json-Framer-depth" data-of="std.json.Framer"><a class="ref-name" href="#std-json-Framer-depth">std.json.Framer.depth</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/framer.blood#L181" target="_blank" rel="noopener" title="std.json.Framer.depth on GitHub">std/json/framer.blood ↗</a></div>

```blood sig
pub fn std.json.Framer.depth(f: Framer) -> u64
```

Current container nesting depth (`0` at top level).

<div class="ref-item" id="std-json-Framer-feed" data-of="std.json.Framer"><a class="ref-name" href="#std-json-Framer-feed">std.json.Framer.feed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/framer.blood#L205" target="_blank" rel="noopener" title="std.json.Framer.feed on GitHub">std/json/framer.blood ↗</a></div>

```blood sig
pub fn std.json.Framer.feed(mut f: Framer, chunk: [u8]) -> FeedResult
```

Feeds a non-final `chunk` of bytes (`eof = false`). Call in a loop advancing by `consumed`
while `.Value` is returned, until `.NeedMore` or `.Invalid`.

<div class="ref-item" id="std-json-Framer-feed_eof" data-of="std.json.Framer"><a class="ref-name" href="#std-json-Framer-feed_eof">std.json.Framer.feed_eof</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/framer.blood#L218" target="_blank" rel="noopener" title="std.json.Framer.feed_eof on GitHub">std/json/framer.blood ↗</a></div>

```blood sig
pub fn std.json.Framer.feed_eof(mut f: Framer, chunk: [u8], eof: bool) -> FeedResult
```

Feeds `chunk` with an explicit `eof` flag (`true` on the final chunk).

<div class="ref-item" id="std-json-Framer-finish" data-of="std.json.Framer"><a class="ref-name" href="#std-json-Framer-finish">std.json.Framer.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/framer.blood#L212" target="_blank" rel="noopener" title="std.json.Framer.finish on GitHub">std/json/framer.blood ↗</a></div>

```blood sig
pub fn std.json.Framer.finish(mut f: Framer) -> FeedResult
```

Signals end-of-stream. Emits a trailing accepting scalar as `.Value`, returns `.Eof` once
idle, or returns `.Invalid { reason: .Truncated }` if a value is incomplete.

<div class="ref-item" id="std-json-Framer-is_idle" data-of="std.json.Framer"><a class="ref-name" href="#std-json-Framer-is_idle">std.json.Framer.is_idle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/framer.blood#L169" target="_blank" rel="noopener" title="std.json.Framer.is_idle on GitHub">std/json/framer.blood ↗</a></div>

```blood sig
pub fn std.json.Framer.is_idle(f: Framer) -> bool
```

True iff `f` has not failed and is waiting between top-level JSON values.

<div class="ref-item" id="std-json-Framer-new" data-of="std.json.Framer"><a class="ref-name" href="#std-json-Framer-new">std.json.Framer.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/framer.blood#L133" target="_blank" rel="noopener" title="std.json.Framer.new on GitHub">std/json/framer.blood ↗</a></div>

```blood sig
pub fn std.json.Framer.new() -> Framer
```

Creates a `Framer` with default options (`max_depth = std.json.MAX_DEPTH`, unbounded values).

<div class="ref-item" id="std-json-Framer-reset" data-of="std.json.Framer"><a class="ref-name" href="#std-json-Framer-reset">std.json.Framer.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/framer.blood#L155" target="_blank" rel="noopener" title="std.json.Framer.reset on GitHub">std/json/framer.blood ↗</a></div>

```blood sig
pub fn std.json.Framer.reset(mut f: Framer)
```

Resets `f` to its initial idle state while retaining options and buffer capacity.

<div class="ref-item" id="std-json-Framer-stream_offset" data-of="std.json.Framer"><a class="ref-name" href="#std-json-Framer-stream_offset">std.json.Framer.stream_offset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/framer.blood#L175" target="_blank" rel="noopener" title="std.json.Framer.stream_offset on GitHub">std/json/framer.blood ↗</a></div>

```blood sig
pub fn std.json.Framer.stream_offset(f: Framer) -> u64
```

Total stream bytes consumed since construction or the last `reset()`.

<div class="ref-item" id="std-json-Framer-value" data-of="std.json.Framer"><a class="ref-name" href="#std-json-Framer-value">std.json.Framer.value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/framer.blood#L195" target="_blank" rel="noopener" title="std.json.Framer.value on GitHub">std/json/framer.blood ↗</a></div>

```blood sig
pub fn std.json.Framer.value(f: Framer, chunk: [u8], span: ValueSpan) -> [u8]
```

Resolves a `ValueSpan` returned by `feed`, `feed_eof`, or `finish` into its zero-copy `[u8]`
JSON value slice. Pass the exact same `chunk` slice given to `feed`/`feed_eof` (or `""` after
`finish()`).

<div class="ref-item" id="std-json-Framer-with_options" data-of="std.json.Framer"><a class="ref-name" href="#std-json-Framer-with_options">std.json.Framer.with_options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/framer.blood#L138" target="_blank" rel="noopener" title="std.json.Framer.with_options on GitHub">std/json/framer.blood ↗</a></div>

```blood sig
pub fn std.json.Framer.with_options(options: FramerOptions) -> Framer
```

Creates a `Framer` with explicit `options`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let f = std.json.Framer.with_options(std.json.FramerOptions { max_value_bytes: .Some(5) })
let input: [u8] = "[1,2] [1,2,3]"
match f.feed(input) {
    .Value { span, consumed } => std.sys.Stdio.write_out("${std.text.from_utf8_lossy(f.value(input, span))}, consumed $consumed\n")?,
    other => std.sys.Stdio.write_out("$other\n")?,
}
std.sys.Stdio.write_out("${f.feed(input[5..input.len])}\n")?
```

</div>

<div class="ref-item" id="std-json-FramerOptions"><a class="ref-name" href="#std-json-FramerOptions">std.json.FramerOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/framer.blood#L32" target="_blank" rel="noopener" title="std.json.FramerOptions on GitHub">std/json/framer.blood ↗</a></div>

```blood sig
pub struct std.json.FramerOptions { max_depth: u64, max_value_bytes: std.Option<u64> }
```

Configuration for `std.json.Framer`.

- `max_depth: u64`: Maximum nested container depth (`{` / `[`). Defaults to `std.json.MAX_DEPTH` (`128`).
- `max_value_bytes: std.Option<u64>`: Optional byte-length limit per top-level JSON value (excluding leading whitespace). `Option.None` allows arbitrarily large values.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.json.FramerOptions {}}\n")?
let f = std.json.Framer.with_options(std.json.FramerOptions { max_depth: 1 })
std.sys.Stdio.write_out("${f.feed("[1] [[2]]")}\n")?
std.sys.Stdio.write_out("${f.feed(" [[2]]")}\n")?
```

<div class="ref-item" id="std-json-KeyNeedle"><a class="ref-name" href="#std-json-KeyNeedle">std.json.KeyNeedle</a><a class="ref-of" href="#of-std-json-KeyNeedle">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L1414" target="_blank" rel="noopener" title="std.json.KeyNeedle on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub struct std.json.KeyNeedle
```

A prepared object-key matcher holding the key length, first and last 8-byte words, and the
owned key bytes for escaped or long-key fallback. Keys up to 23 bytes stay inline.

<div class="ref-members" id="of-std-json-KeyNeedle">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-json-KeyNeedle-eq_raw" data-of="std.json.KeyNeedle"><a class="ref-name" href="#std-json-KeyNeedle-eq_raw">std.json.KeyNeedle.eq_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L2291" target="_blank" rel="noopener" title="std.json.KeyNeedle.eq_raw on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.KeyNeedle.eq_raw(n: std.json.KeyNeedle, raw: [u8]) -> bool
```

Whether a validated raw JSON key body `raw` equals the prepared needle's unescaped key,
handling arbitrary RFC 8259 escapes and all key lengths. Zero heap allocations.

<div class="ref-item" id="std-json-KeyNeedle-new" data-of="std.json.KeyNeedle"><a class="ref-name" href="#std-json-KeyNeedle-new">std.json.KeyNeedle.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L2267" target="_blank" rel="noopener" title="std.json.KeyNeedle.new on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.KeyNeedle.new(want: str) -> std.json.KeyNeedle
```

Prepares a key matcher for `want`. Zero heap allocations for keys up to 23 bytes.

</div>

<div class="ref-item" id="std-json-Location"><a class="ref-name" href="#std-json-Location">std.json.Location</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json.blood#L94" target="_blank" rel="noopener" title="std.json.Location on GitHub">std/json.blood ↗</a></div>

```blood sig
pub struct std.json.Location { offset: u64, line: u64, column: u64 }
```

Source position of a [`std.json.Bad`](std-json.html#std-json-Bad) error: zero-based byte `offset` plus one-based `line`
and byte `column` within the document passed to [`std.json.Bad.location`](std-json.html#std-json-Bad-location).

<div class="ref-item" id="std-json-Number"><a class="ref-name" href="#std-json-Number">std.json.Number</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/dom.blood#L8" target="_blank" rel="noopener" title="std.json.Number on GitHub">std/json/dom.blood ↗</a></div>

```blood sig
pub struct std.json.Number { text: str }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }" data-top>Example</p>

```blood show
@derive(std.Json)
struct NumPrice { amount: std.json.Number }
```

```blood show
let p = std.json.decode<NumPrice>("{\"amount\": 19.90}")?
std.sys.Stdio.write_out("text ${p.amount.text}, back out ${std.json.encode(p)}\n")?
std.sys.Stdio.write_out("${std.json.encode(std.json.Number { text: "01" })}\n")?
```

<div class="ref-item" id="std-json-ObjectBuilder"><a class="ref-name" href="#std-json-ObjectBuilder">std.json.ObjectBuilder</a><a class="ref-of" href="#of-std-json-ObjectBuilder">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/dom.blood#L1061" target="_blank" rel="noopener" title="std.json.ObjectBuilder on GitHub">std/json/dom.blood ↗</a></div>

```blood sig
pub struct std.json.ObjectBuilder { keys: buf<str>, values: buf<Value> }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let b: std.json.ObjectBuilder = std.json.object()
b.push("x", std.json.Value.from_i64(1))
b.push("x", std.json.Value.from_i64(2))
let v = b.finish()
// Duplicate keys are kept; `get` returns the last one.
std.sys.Stdio.write_out("$v, get: ${v.get("x")?}\n")?
```

<div class="ref-members" id="of-std-json-ObjectBuilder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-json-ObjectBuilder-finish" data-of="std.json.ObjectBuilder"><a class="ref-name" href="#std-json-ObjectBuilder-finish">std.json.ObjectBuilder.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/dom.blood#L1076" target="_blank" rel="noopener" title="std.json.ObjectBuilder.finish on GitHub">std/json/dom.blood ↗</a></div>

```blood sig
pub fn std.json.ObjectBuilder.finish(move o: std.json.ObjectBuilder) -> std.json.Value
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let b = std.json.object()
let empty = b.finish()
std.sys.Stdio.write_out("$empty is_object: ${empty.is_object()}\n")?
```

<div class="ref-item" id="std-json-ObjectBuilder-push" data-of="std.json.ObjectBuilder"><a class="ref-name" href="#std-json-ObjectBuilder-push">std.json.ObjectBuilder.push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/dom.blood#L1071" target="_blank" rel="noopener" title="std.json.ObjectBuilder.push on GitHub">std/json/dom.blood ↗</a></div>

```blood sig
pub fn std.json.ObjectBuilder.push(mut o: std.json.ObjectBuilder, key: str, value: std.json.Value)
```

Adds a member, copying `key` and `value`.

</div>

<div class="ref-item" id="std-json-ParseOptions"><a class="ref-name" href="#std-json-ParseOptions">std.json.ParseOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood#L205" target="_blank" rel="noopener" title="std.json.ParseOptions on GitHub">std/json/doc.blood ↗</a></div>

```blood sig
pub struct std.json.ParseOptions { max_depth: u64, surrogates: Surrogates }
```

Options for `Doc.parse_with` and `Doc.parse_bytes_with` (matching `FramerOptions` and
`PrettyOptions`).

- `max_depth: u64`: Maximum nested container depth (`{` / `[`). Defaults to [`std.json.MAX_DEPTH`](std-json.html#std-json-MAX_DEPTH) (`128`).
- `surrogates: Surrogates`: Handling of lone UTF-16 surrogate escapes. Defaults to `Surrogates.Replace`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let opts = std.json.ParseOptions { max_depth: 2 }
std.sys.Stdio.write_out("${std.json.Doc.parse_with("[[1]]", opts)?.encode()}\n")?
let msg = try { let _ = std.json.Doc.parse_with("[[[1]]]", opts)?; "ok" } catch { e => e.format() }
std.sys.Stdio.write_out("$msg\n")?
```

<div class="ref-item" id="std-json-PrettyOptions"><a class="ref-name" href="#std-json-PrettyOptions">std.json.PrettyOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/emit.blood#L909" target="_blank" rel="noopener" title="std.json.PrettyOptions on GitHub">std/json/emit.blood ↗</a></div>

```blood sig
pub struct std.json.PrettyOptions { indent: u64, max_output: u64, escape_non_ascii: bool }
```

Options for pretty-printing JSON (`std.json.encode_pretty_with`, `std.json.format_pretty_with`).

- `indent: u64`: Spaces per nesting level (default 2, clamped to `std.json.MAX_PRETTY_INDENT`). `0` still breaks lines without leading spaces.
- `max_output: u64`: Maximum formatted bytes to emit; `0` applies a safe input-scaled default capped at `std.json.DEFAULT_MAX_PRETTY_OUTPUT` (`min(64 MiB, raw.len * 32 + 65_536)`).
- `escape_non_ascii: bool`: Escape non-ASCII Unicode scalars (`>= U+0080`) in object keys and string values as lowercase `\uXXXX` or UTF-16 surrogate pairs (matching `PutStrOptions.escape_non_ascii`; ASCII bytes, including DEL `0x7f` and existing escape sequences, stay unchanged).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let raw = "{\"name\":\"Zoë\",\"n\":[1]}"
std.sys.Stdio.write_out("${std.json.format_pretty_with(raw, std.json.PrettyOptions { indent: 4, escape_non_ascii: true })?}\n")?
std.sys.Stdio.write_out("${std.json.format_pretty_with(raw, std.json.PrettyOptions { indent: 0 })?}\n")?
```

<div class="ref-item" id="std-json-Pull"><a class="ref-name" href="#std-json-Pull">std.json.Pull</a><a class="ref-of" href="#of-std-json-Pull">22 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L1401" target="_blank" rel="noopener" title="std.json.Pull on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub struct std.json.Pull
```

In-place, single-pass pull parser over a borrowed JSON byte slice.

Unlike [`std.json.Cursor`](std-json.html#std-json-Cursor), which bounds each child with a copied `Cursor` and rescans the
value before yielding it, `Pull` holds one mutable byte offset and peeks one byte at a time:
`next_elem_kind` and `next_field_key` position the parser at the next value, and the matching
`read_*`, `enter_*`, or [`std.json.Pull.skip_value`](std-json.html#std-json-Pull-skip_value) consumes it exactly once while strictly
validating RFC 8259, UTF-8, escapes/surrogates (`std.json.Surrogates.Replace` by default; pass
`.Reject` via [`std.json.Pull.with_surrogates`](std-json.html#std-json-Pull-with_surrogates) to refuse lone UTF-16 surrogates), and
`std.json.MAX_DEPTH`. Object members are yielded in source order (use [`std.json.key_eq`](std-json.html#std-json-key_eq),
[`std.json.key_str`](std-json.html#std-json-key_str), or [`std.json.KeyNeedle`](std-json.html#std-json-KeyNeedle) on the raw key slice).

[`std.json.Pull.read_str_bytes`](std-json.html#std-json-Pull-read_str_bytes) and [`std.json.Pull.next_field_key_bytes`](std-json.html#std-json-Pull-next_field_key_bytes) borrow
plain UTF-8 from the input. Escapes can grow the caller's scratch buffer; reuse it
to avoid further allocations once it has enough capacity. Owned results from
[`std.json.Pull.read_str`](std-json.html#std-json-Pull-read_str) (inline up to 23 bytes), [`std.json.Pull.decode`](std-json.html#std-json-Pull-decode), and
[`std.json.key_str`](std-json.html#std-json-key_str) can allocate. The remaining operations are allocation-free.

Invariant for `kind`: `kind < PULL_KIND_NONE` iff `state` is `.TopValue`, `.ArrValue`, or
`.ObjValue`, `at < src.len`, and `PULL_KIND_LUT[src[at]] == kind` (so `at` already sits on a
valid non-whitespace value starter). `kind` and `surrogates` fit in the trailing padding after `state`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let p = std.json.Pull.new("{\"id\":7,\"tags\":[\"a\",\"b\"],\"name\":\"Ann\"}")
p.enter_object()?
while p.next_field_key()? is .Some(k) {
    if std.json.key_eq(k, "name") { std.sys.Stdio.write_out("name: ${p.read_str()?}\n")? }
    else { p.skip_value()? }
}
std.sys.Stdio.write_out("at end: ${p.at_end()}\n")?
```

<div class="ref-members" id="of-std-json-Pull">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-json-Pull-at_end" data-of="std.json.Pull"><a class="ref-name" href="#std-json-Pull-at_end">std.json.Pull.at_end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L1543" target="_blank" rel="noopener" title="std.json.Pull.at_end on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Pull.at_end(p: std.json.Pull) -> bool
```

True iff the top-level JSON value has been completely consumed (`depth == 0`, no unread
value remaining) and only RFC 8259 whitespace (or nothing) follows. Call after a root
container yields `.None` to reject trailing non-whitespace bytes; returns `false` on
empty input (including after `next_doc` returns `.None` without ever reading a value),
while a `next_doc`-positioned document is unread, or inside an unclosed container.

<div class="ref-item" id="std-json-Pull-decode" data-of="std.json.Pull"><a class="ref-name" href="#std-json-Pull-decode">std.json.Pull.decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L2123" target="_blank" rel="noopener" title="std.json.Pull.decode on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Pull.decode<T: std.Json>(mut p: std.json.Pull) -> T fails { std.json.Bad }
```

Decodes and consumes one complete JSON value at the parser's value position using `T`'s
[`std.Json`](std-json.html#std-Json) implementation (for example `p.decode<std.json.Value>()` or a derived record),
enforcing `std.json.MAX_DEPTH` from the parser's current depth. Bounds the value with
[`std.json.Pull.read_raw`](std-json.html#std-json-Pull-read_raw)'s concatenation/delimiter contract first and requires `T` to
consume the entire bounded value. On failure the parser is unchanged.

<div class="ref-item" id="std-json-Pull-enter_array" data-of="std.json.Pull"><a class="ref-name" href="#std-json-Pull-enter_array">std.json.Pull.enter_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L1567" target="_blank" rel="noopener" title="std.json.Pull.enter_array on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Pull.enter_array(mut p: std.json.Pull) fails { std.json.Bad }
```

Enters a JSON array at a value position, consuming its opening `[` and enforcing
`std.json.MAX_DEPTH`. Zero heap allocations.

<div class="ref-item" id="std-json-Pull-enter_object" data-of="std.json.Pull"><a class="ref-name" href="#std-json-Pull-enter_object">std.json.Pull.enter_object</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L1583" target="_blank" rel="noopener" title="std.json.Pull.enter_object on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Pull.enter_object(mut p: std.json.Pull) fails { std.json.Bad }
```

Enters a JSON object at a value position, consuming its opening `{` and enforcing
`std.json.MAX_DEPTH`. Zero heap allocations.

<div class="ref-item" id="std-json-Pull-new" data-of="std.json.Pull"><a class="ref-name" href="#std-json-Pull-new">std.json.Pull.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L1510" target="_blank" rel="noopener" title="std.json.Pull.new on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Pull.new(src: [u8]) -> std.json.Pull
```

Creates an in-place pull parser at byte 0 of `src` with the default `Surrogates.Replace`
policy (unpaired UTF-16 surrogate escapes decode to `U+FFFD`). Zero heap allocations.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let p = std.json.Pull.new("[4, 8, 15]")
p.enter_array()?
let sum: u64 = 0
while p.next_elem_kind()? is .Some(_) {
    sum += p.read_u64()?
}
std.sys.Stdio.write_out("sum $sum, at end: ${p.at_end()}\n")?
```

<div class="ref-item" id="std-json-Pull-next_doc" data-of="std.json.Pull"><a class="ref-name" href="#std-json-Pull-next_doc">std.json.Pull.next_doc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L1646" target="_blank" rel="noopener" title="std.json.Pull.next_doc on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Pull.next_doc(mut p: std.json.Pull) -> Option<std.json.Kind> fails { std.json.Bad }
```

Advances a top-level pull parser (before the first value or after a completed one) past
RFC 8259 whitespace to the next document in an NDJSON or concatenated-JSON stream, returning
its kind (or `.None` once only whitespace remains, leaving `at_end() == false` if no document
was ever read). Unlike [`std.json.Cursor.next_doc`](std-json.html#std-json-Cursor-next_doc), this does not rescan the document up
front: consume the positioned value before calling `next_doc` again (calling twice without
consuming fails `Bad`, matching `next_elem_kind` and `next_field_key`).

<div class="ref-item" id="std-json-Pull-next_elem_kind" data-of="std.json.Pull"><a class="ref-name" href="#std-json-Pull-next_elem_kind">std.json.Pull.next_elem_kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L1600" target="_blank" rel="noopener" title="std.json.Pull.next_elem_kind on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Pull.next_elem_kind(mut p: std.json.Pull) -> Option<std.json.Kind> fails { std.json.Bad }
```

Peeks the next array element kind, consuming the separator (`,` or closing `]`) first and
leaving the parser positioned at the unread value. Returns `.None` once the closing `]` is
consumed (matching [`std.json.Pull.next_field_key`](std-json.html#std-json-Pull-next_field_key)). Zero heap allocations.

<div class="ref-item" id="std-json-Pull-next_field_key" data-of="std.json.Pull"><a class="ref-name" href="#std-json-Pull-next_field_key">std.json.Pull.next_field_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L1664" target="_blank" rel="noopener" title="std.json.Pull.next_field_key on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Pull.next_field_key(mut p: std.json.Pull) -> Option<[u8]> fails { std.json.Bad }
```

Positions the parser at the next object member's value, returning its raw unquoted key slice.
Returns `.None` once the closing `}` is consumed. Zero heap allocations.

<div class="ref-item" id="std-json-Pull-next_field_key_bytes" data-of="std.json.Pull"><a class="ref-name" href="#std-json-Pull-next_field_key_bytes">std.json.Pull.next_field_key_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L1680" target="_blank" rel="noopener" title="std.json.Pull.next_field_key_bytes on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Pull.next_field_key_bytes(mut p: std.json.Pull, mut scratch: std.bytes.Bytes) -> Option<[u8]> from { p, scratch } fails { std.json.Bad }
```

Advances like [`std.json.Pull.next_field_key`](std-json.html#std-json-Pull-next_field_key) and borrows the decoded UTF-8 key.
Plain keys borrow the input. Escaped keys decode into `scratch`, replacing its
contents. Lone surrogate escapes follow the parser's `Surrogates` policy. On error the offset stays put
and `scratch` may contain a partial result.

<div class="ref-item" id="std-json-Pull-offset" data-of="std.json.Pull"><a class="ref-name" href="#std-json-Pull-offset">std.json.Pull.offset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L1533" target="_blank" rel="noopener" title="std.json.Pull.offset on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Pull.offset(p: std.json.Pull) -> u64
```

Current byte offset within the parser's slice.

<div class="ref-item" id="std-json-Pull-peek_kind" data-of="std.json.Pull"><a class="ref-name" href="#std-json-Pull-peek_kind">std.json.Pull.peek_kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L1787" target="_blank" rel="noopener" title="std.json.Pull.peek_kind on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Pull.peek_kind(p: std.json.Pull) -> std.json.Kind fails { std.json.Bad }
```

Peeks the kind of the unread value at the parser's value position without consuming it.
Validates only the first byte; the matching `read_*`, `enter_*`, or `skip_value` validates the
token. Zero heap allocations.

<div class="ref-item" id="std-json-Pull-read_bool" data-of="std.json.Pull"><a class="ref-name" href="#std-json-Pull-read_bool">std.json.Pull.read_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L1844" target="_blank" rel="noopener" title="std.json.Pull.read_bool on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Pull.read_bool(mut p: std.json.Pull) -> bool fails { std.json.Bad }
```

Validates and consumes a JSON boolean at the parser's value position. Zero heap allocations.

<div class="ref-item" id="std-json-Pull-read_f64" data-of="std.json.Pull"><a class="ref-name" href="#std-json-Pull-read_f64">std.json.Pull.read_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L1932" target="_blank" rel="noopener" title="std.json.Pull.read_f64 on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Pull.read_f64(mut p: std.json.Pull) -> f64 fails { std.json.Bad }
```

Validates and consumes a finite RFC 8259 number as IEEE-754 `f64` at the parser's value
position. Zero heap allocations.

<div class="ref-item" id="std-json-Pull-read_i64" data-of="std.json.Pull"><a class="ref-name" href="#std-json-Pull-read_i64">std.json.Pull.read_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L1906" target="_blank" rel="noopener" title="std.json.Pull.read_i64 on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Pull.read_i64(mut p: std.json.Pull) -> i64 fails { std.json.Bad }
```

Validates and consumes a signed RFC 8259 integer at the parser's value position. Zero heap
allocations.

<div class="ref-item" id="std-json-Pull-read_null" data-of="std.json.Pull"><a class="ref-name" href="#std-json-Pull-read_null">std.json.Pull.read_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L1808" target="_blank" rel="noopener" title="std.json.Pull.read_null on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Pull.read_null(mut p: std.json.Pull) fails { std.json.Bad }
```

Validates and consumes JSON `null` at the parser's value position. Zero heap allocations.

<div class="ref-item" id="std-json-Pull-read_raw" data-of="std.json.Pull"><a class="ref-name" href="#std-json-Pull-read_raw">std.json.Pull.read_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L2106" target="_blank" rel="noopener" title="std.json.Pull.read_raw on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Pull.read_raw(mut p: std.json.Pull) -> [u8] fails { std.json.Bad }
```

Validates and consumes one complete JSON value at the parser's value position, returning
its trimmed raw RFC 8259 byte slice (matching [`std.json.Cursor.raw`](std-json.html#std-json-Cursor-raw)). Useful for handing a
subtree straight to [`std.json.Value.parse_bytes`](std-json.html#std-json-Value-parse_bytes), [`std.json.Cursor.new`](std-json.html#std-json-Cursor-new), or
[`std.json.decode_bytes`](std-json.html#std-json-decode_bytes). Zero heap allocations.

<div class="ref-item" id="std-json-Pull-read_str" data-of="std.json.Pull"><a class="ref-name" href="#std-json-Pull-read_str">std.json.Pull.read_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L2084" target="_blank" rel="noopener" title="std.json.Pull.read_str on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Pull.read_str(mut p: std.json.Pull) -> str fails { std.json.Bad }
```

Validates, consumes, and unescapes a JSON string (honoring the parser's `Surrogates` policy) at the
parser's value position into an owned `str` (inline up to 23 bytes; longer strings allocate,
matching [`std.json.Cursor.as_str`](std-json.html#std-json-Cursor-as_str)). Use [`std.json.Pull.read_str_raw`](std-json.html#std-json-Pull-read_str_raw) for a zero-copy raw
byte slice.

<div class="ref-item" id="std-json-Pull-read_str_bytes" data-of="std.json.Pull"><a class="ref-name" href="#std-json-Pull-read_str_bytes">std.json.Pull.read_str_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L1989" target="_blank" rel="noopener" title="std.json.Pull.read_str_bytes on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Pull.read_str_bytes(mut p: std.json.Pull, mut scratch: std.bytes.Bytes) -> [u8] from { p, scratch } fails { std.json.Bad }
```

Validates and consumes a string, borrowing its decoded UTF-8 bytes. Plain strings
borrow the input. Escaped strings reuse `scratch`, replacing its contents. Lone
surrogate escapes follow the parser's `Surrogates` policy, as in [`std.json.Pull.read_str`](std-json.html#std-json-Pull-read_str). On error
the parser keeps its offset and `scratch` may contain a partial result.

<div class="ref-item" id="std-json-Pull-read_str_raw" data-of="std.json.Pull"><a class="ref-name" href="#std-json-Pull-read_str_raw">std.json.Pull.read_str_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L1977" target="_blank" rel="noopener" title="std.json.Pull.read_str_raw on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Pull.read_str_raw(mut p: std.json.Pull) -> [u8] fails { std.json.Bad }
```

Validates and consumes a JSON string, returning its zero-copy unquoted raw byte slice.
Rejects raw controls, bad escapes, invalid UTF-8, and unpaired surrogates under `Surrogates.Reject`.
Zero heap allocations.

<div class="ref-item" id="std-json-Pull-read_u64" data-of="std.json.Pull"><a class="ref-name" href="#std-json-Pull-read_u64">std.json.Pull.read_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L1877" target="_blank" rel="noopener" title="std.json.Pull.read_u64 on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Pull.read_u64(mut p: std.json.Pull) -> u64 fails { std.json.Bad }
```

Validates and consumes an unsigned RFC 8259 integer at the parser's value position (rejecting
negative numbers, `-0`, fractions, exponents, and overflow). Zero heap allocations.

<div class="ref-item" id="std-json-Pull-skip_value" data-of="std.json.Pull"><a class="ref-name" href="#std-json-Pull-skip_value">std.json.Pull.skip_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L2159" target="_blank" rel="noopener" title="std.json.Pull.skip_value on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Pull.skip_value(mut p: std.json.Pull) fails { std.json.Bad }
```

Skips one complete unread JSON value at the parser's value position, strictly validating
RFC 8259, UTF-8, escapes (honoring `Surrogates`), and `std.json.MAX_DEPTH`. Zero heap allocations.

<div class="ref-item" id="std-json-Pull-with_surrogates" data-of="std.json.Pull"><a class="ref-name" href="#std-json-Pull-with_surrogates">std.json.Pull.with_surrogates</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L1518" target="_blank" rel="noopener" title="std.json.Pull.with_surrogates on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.Pull.with_surrogates(src: [u8], surrogates: std.json.Surrogates) -> std.json.Pull
```

Creates an in-place pull parser at byte 0 of `src` honoring `surrogates` across every string,
key, raw-value, decode, and skip method (matching [`std.json.Doc.parse_with`](std-json.html#std-json-Doc-parse_with) and
[`std.json.Framer.with_options`](std-json.html#std-json-Framer-with_options)). Zero heap allocations.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let src: [u8] = "\"x\\ud800y\""
let lax = std.json.Pull.with_surrogates(src, .Replace)
std.sys.Stdio.write_out("Replace: ${std.json.encode(lax.read_str()?)}\n")?
let strict = std.json.Pull.with_surrogates(src, .Reject)
let msg = try { strict.read_str()? } catch { e => e.format() }
std.sys.Stdio.write_out("Reject: $msg\n")?
```

</div>

<div class="ref-item" id="std-json-PutStrOptions"><a class="ref-name" href="#std-json-PutStrOptions">std.json.PutStrOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/emit.blood#L637" target="_blank" rel="noopener" title="std.json.PutStrOptions on GitHub">std/json/emit.blood ↗</a></div>

```blood sig
pub struct std.json.PutStrOptions { escape_del: bool, escape_non_ascii: bool }
```

Options controlling optional JSON string escapes beyond RFC 8259's mandatory set
(`0x00..=0x1f`, `"`, and `\`).

- `escape_del: bool`: Escape ASCII DEL (`0x7f`) as `\u007f` (matches `jq`).
- `escape_non_ascii: bool`: Escape non-ASCII Unicode scalars (`>= U+0080`) as lowercase `\uXXXX` or UTF-16 surrogate pairs.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let plain = std.json.PutStrOptions {}
let ascii = std.json.PutStrOptions { escape_non_ascii: true }
for o in [plain, ascii] {
    let w = std.json.Writer.new()
    w.str_with("naïve 😀", o)
    std.sys.Stdio.write_out("${w.finish()}\n")?
}
```

<div class="ref-item" id="std-json-StringSpan"><a class="ref-name" href="#std-json-StringSpan">std.json.StringSpan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/parse.blood#L564" target="_blank" rel="noopener" title="std.json.StringSpan on GitHub">std/json/parse.blood ↗</a></div>

```blood sig
pub struct std.json.StringSpan { end: u64, has_escape: bool }
```

Result of validating one quoted JSON string: `end` is the byte offset past its closing `"`,
and `has_escape` is true when the body contains at least one backslash escape.

<div class="ref-item" id="std-json-Writer"><a class="ref-name" href="#std-json-Writer">std.json.Writer</a><a class="ref-of" href="#of-std-json-Writer">42 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L45" target="_blank" rel="noopener" title="std.json.Writer on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub struct std.json.Writer
```

Incremental RFC 8259 JSON writer backed by `std.bytes.Bytes`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let w = std.json.Writer.new()
w.begin_object()
w.field_str("name", "Ann")
w.field_u64("age", 31)
w.key("tags")
w.begin_array()
w.str("admin")
w.str("ops")
w.end_array()
w.end_object()
std.sys.Stdio.write_out("${w.finish()}\n")?
```

<div class="ref-members" id="of-std-json-Writer">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-json-Writer-array" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-array">std.json.Writer.array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L455" target="_blank" rel="noopener" title="std.json.Writer.array on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.array(mut w: Writer, body: (mut Writer) -> () fails E) fails E
```

Writes a JSON array whose elements are emitted by `body`, rolling back on failure.
`body` may not call `Writer.clear`, close this or an enclosing container, leave a nested
container open on return, or leave `w` without an active array scope.

<div class="ref-item" id="std-json-Writer-begin_array" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-begin_array">std.json.Writer.begin_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L411" target="_blank" rel="noopener" title="std.json.Writer.begin_array on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.begin_array(mut w: Writer)
```

Opens a JSON array (`[`).

<div class="ref-item" id="std-json-Writer-begin_object" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-begin_object">std.json.Writer.begin_object</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L394" target="_blank" rel="noopener" title="std.json.Writer.begin_object on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.begin_object(mut w: Writer)
```

Opens a JSON object (`{`).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let w = std.json.Writer.new()
w.begin_object()
// The writer adds the commas between members.
w.field_null("a")
w.field_i64("b", -3)
w.end_object()
std.sys.Stdio.write_out("${w.finish()}\n")?
```

<div class="ref-item" id="std-json-Writer-bool" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-bool">std.json.Writer.bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L489" target="_blank" rel="noopener" title="std.json.Writer.bool on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.bool(mut w: Writer, v: bool)
```

Writes `true` or `false`.

<div class="ref-item" id="std-json-Writer-clear" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-clear">std.json.Writer.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L122" target="_blank" rel="noopener" title="std.json.Writer.clear on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.clear(mut w: Writer) requires w.scope_depth == 0
```

Empties the buffer and resets writer state while retaining allocated capacity.
Requires no active enclosing scope helper (`Writer.object`, `Writer.array`,
`Writer.field_object`, or `Writer.field_array`).

<div class="ref-item" id="std-json-Writer-depth" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-depth">std.json.Writer.depth</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L103" target="_blank" rel="noopener" title="std.json.Writer.depth on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.depth(w: Writer) -> u64
```

Current container nesting depth (`0` at top level).

<div class="ref-item" id="std-json-Writer-end_array" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-end_array">std.json.Writer.end_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L420" target="_blank" rel="noopener" title="std.json.Writer.end_array on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.end_array(mut w: Writer) requires w.depth > w.scope_depth
```

Closes the innermost JSON array (`]`).
Cannot close a container opened by an active enclosing scope helper (`Writer.array` or
`Writer.field_array`).

<div class="ref-item" id="std-json-Writer-end_object" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-end_object">std.json.Writer.end_object</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L403" target="_blank" rel="noopener" title="std.json.Writer.end_object on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.end_object(mut w: Writer) requires w.depth > w.scope_depth
```

Closes the innermost JSON object (`}`).
Cannot close a container opened by an active enclosing scope helper (`Writer.object` or
`Writer.field_object`).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let w = std.json.Writer.new()
w.begin_object()
w.key("inner")
w.begin_object()
w.end_object()
std.sys.Stdio.write_out("depth before: ${w.depth()}\n")?
w.end_object()
std.sys.Stdio.write_out("depth after: ${w.depth()}, ${w.finish()}\n")?
```

<div class="ref-item" id="std-json-Writer-f32" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-f32">std.json.Writer.f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L540" target="_blank" rel="noopener" title="std.json.Writer.f32 on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.f32(mut w: Writer, v: f32)
```

Writes an `f32` using [`std.json.put_f32`](std-json.html#std-json-put_f32) (`null` for NaN or infinity).

<div class="ref-item" id="std-json-Writer-f64" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-f64">std.json.Writer.f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L525" target="_blank" rel="noopener" title="std.json.Writer.f64 on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.f64(mut w: Writer, v: f64)
```

Writes an `f64` using [`std.json.put_f64`](std-json.html#std-json-put_f64) (`null` for NaN or infinity).

<div class="ref-item" id="std-json-Writer-field" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-field">std.json.Writer.field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L668" target="_blank" rel="noopener" title="std.json.Writer.field on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.field<T: std.Json>(mut w: Writer, name: str, v: T)
```

Writes `"name":<v>` for any `T: std.Json`.

<div class="ref-item" id="std-json-Writer-field_array" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-field_array">std.json.Writer.field_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L731" target="_blank" rel="noopener" title="std.json.Writer.field_array on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.field_array(mut w: Writer, name: str, body: (mut Writer) -> () fails E) fails E
```

Writes `"name":[...]` using `body`, rolling back the key and array on failure.
`body` may not call `Writer.clear`, close this or an enclosing container, leave a nested
container open on return, or leave `w` without an active array scope.

<div class="ref-item" id="std-json-Writer-field_bool" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-field_bool">std.json.Writer.field_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L626" target="_blank" rel="noopener" title="std.json.Writer.field_bool on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.field_bool(mut w: Writer, name: str, v: bool)
```

Writes `"name":true` or `"name":false`.

<div class="ref-item" id="std-json-Writer-field_f32" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-field_f32">std.json.Writer.field_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L654" target="_blank" rel="noopener" title="std.json.Writer.field_f32 on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.field_f32(mut w: Writer, name: str, v: f32)
```

Writes `"name":<f32>` (`null` for NaN or infinity).

<div class="ref-item" id="std-json-Writer-field_f64" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-field_f64">std.json.Writer.field_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L647" target="_blank" rel="noopener" title="std.json.Writer.field_f64 on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.field_f64(mut w: Writer, name: str, v: f64)
```

Writes `"name":<f64>` (`null` for NaN or infinity).

<div class="ref-item" id="std-json-Writer-field_i64" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-field_i64">std.json.Writer.field_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L633" target="_blank" rel="noopener" title="std.json.Writer.field_i64 on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.field_i64(mut w: Writer, name: str, v: i64)
```

Writes `"name":<i64>`.

<div class="ref-item" id="std-json-Writer-field_null" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-field_null">std.json.Writer.field_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L619" target="_blank" rel="noopener" title="std.json.Writer.field_null on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.field_null(mut w: Writer, name: str)
```

Writes `"name":null`.

<div class="ref-item" id="std-json-Writer-field_object" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-field_object">std.json.Writer.field_object</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L711" target="_blank" rel="noopener" title="std.json.Writer.field_object on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.field_object(mut w: Writer, name: str, body: (mut Writer) -> () fails E) fails E
```

Writes `"name":{...}` using `body`, rolling back the key and object on failure.
`body` may not call `Writer.clear`, close this or an enclosing container, leave a nested
container or key open on return, or leave `w` without an active object scope.

<div class="ref-item" id="std-json-Writer-field_opt" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-field_opt">std.json.Writer.field_opt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L675" target="_blank" rel="noopener" title="std.json.Writer.field_opt on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.field_opt<T: std.Json>(mut w: Writer, name: str, v: Option<T>) requires w.depth > 0 && w.in_object() && !w.after_key
```

Writes `"name":<v>` when `v` is `.Some(x)`, and omits the member completely when `.None`.

<div class="ref-item" id="std-json-Writer-field_patch" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-field_patch">std.json.Writer.field_patch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L687" target="_blank" rel="noopener" title="std.json.Writer.field_patch on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.field_patch<T: std.Json>(mut w: Writer, name: str, v: std.FieldPatch<T>) requires w.depth > 0 && w.in_object() && !w.after_key
```

Writes `"name":null` for `.Clear`, `"name":<x>` for `.Set(x)`, and omits the member for
`.Unchanged`.

<div class="ref-item" id="std-json-Writer-field_raw" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-field_raw">std.json.Writer.field_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L699" target="_blank" rel="noopener" title="std.json.Writer.field_raw on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.field_raw(mut w: Writer, name: str, json: str) fails { Bad }
```

Validates `json` as one complete RFC 8259 UTF-8 JSON value and writes `"name":<json>`.
Leaves `w` untouched on failure (no key or comma is emitted).

<div class="ref-item" id="std-json-Writer-field_str" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-field_str">std.json.Writer.field_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L661" target="_blank" rel="noopener" title="std.json.Writer.field_str on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.field_str(mut w: Writer, name: str, v: str)
```

Writes `"name":"<escaped>"`.

<div class="ref-item" id="std-json-Writer-field_u64" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-field_u64">std.json.Writer.field_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L640" target="_blank" rel="noopener" title="std.json.Writer.field_u64 on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.field_u64(mut w: Writer, name: str, v: u64)
```

Writes `"name":<u64>`.

<div class="ref-item" id="std-json-Writer-finish" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-finish">std.json.Writer.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L146" target="_blank" rel="noopener" title="std.json.Writer.finish on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.finish(move w: Writer) -> str requires w.depth == 0
```

Consumes `w` and returns its bytes as an owned `str` without copying when valid UTF-8
(replacing any invalid UTF-8 written by a custom `std.Json` impl or pre-seeded buffer with
U+FFFD). Requires every opened object and array to have been closed (`depth() == 0`).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let w = std.json.Writer.new()
w.begin_array()
w.i64(-1)
w.f64(2.5)
w.end_array()
let s: str = w.finish()
std.sys.Stdio.write_out("$s (${s.len()} bytes)\n")?
```

<div class="ref-item" id="std-json-Writer-finish_bytes" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-finish_bytes">std.json.Writer.finish_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L136" target="_blank" rel="noopener" title="std.json.Writer.finish_bytes on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.finish_bytes(move w: Writer) -> std.bytes.Bytes requires w.depth == 0
```

Consumes `w` and returns the underlying `std.bytes.Bytes` without copying.
Requires every opened object and array to have been closed (`depth() == 0`).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let w = std.json.Writer.new()
w.str("é")
let b: std.bytes.Bytes = w.finish_bytes()
std.sys.Stdio.write_out("${b.len()} bytes: ${b.to_str()?}\n")?
```

<div class="ref-item" id="std-json-Writer-from_bytes" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-from_bytes">std.json.Writer.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L73" target="_blank" rel="noopener" title="std.json.Writer.from_bytes on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.from_bytes(move out: std.bytes.Bytes) -> Writer
```

Creates a writer that appends JSON to the end of `out` without clearing existing bytes.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let b = std.bytes.Bytes.new()
b.push_str("data: ")
let w = std.json.Writer.from_bytes(move b)
w.begin_object()
w.field_bool("ok", true)
w.end_object()
std.sys.Stdio.write_out("${w.finish()}\n")?
```

<div class="ref-item" id="std-json-Writer-i64" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-i64">std.json.Writer.i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L509" target="_blank" rel="noopener" title="std.json.Writer.i64 on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.i64(mut w: Writer, v: i64)
```

Writes a signed 64-bit integer in decimal.

<div class="ref-item" id="std-json-Writer-is_empty" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-is_empty">std.json.Writer.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L97" target="_blank" rel="noopener" title="std.json.Writer.is_empty on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.is_empty(w: Writer) -> bool
```

True iff the underlying buffer holds zero bytes.

<div class="ref-item" id="std-json-Writer-key" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-key">std.json.Writer.key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L428" target="_blank" rel="noopener" title="std.json.Writer.key on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.key(mut w: Writer, name: str)
```

Writes an object member key `"name":` (RFC 8259 escaped). Must be followed by a value.

<div class="ref-item" id="std-json-Writer-len" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-len">std.json.Writer.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L91" target="_blank" rel="noopener" title="std.json.Writer.len on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.len(w: Writer) -> u64
```

Number of bytes currently in the underlying buffer.

<div class="ref-item" id="std-json-Writer-new" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-new">std.json.Writer.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L61" target="_blank" rel="noopener" title="std.json.Writer.new on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.new() -> Writer
```

Creates an empty writer with no initial allocation.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let w = std.json.Writer.new()
std.sys.Stdio.write_out("empty: ${w.is_empty()}\n")?
w.begin_array()
w.u64(1)
w.null()
w.end_array()
std.sys.Stdio.write_out("${w.finish()}\n")?
```

<div class="ref-item" id="std-json-Writer-newline" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-newline">std.json.Writer.newline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L473" target="_blank" rel="noopener" title="std.json.Writer.newline on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.newline(mut w: Writer) requires w.depth == 0
```

Writes an LF byte (`\n`) at top level (`depth() == 0`) to separate NDJSON records. Without it,
top-level values run together.

<div class="ref-item" id="std-json-Writer-null" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-null">std.json.Writer.null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L481" target="_blank" rel="noopener" title="std.json.Writer.null on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.null(mut w: Writer)
```

Writes `null`.

<div class="ref-item" id="std-json-Writer-object" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-object">std.json.Writer.object</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L436" target="_blank" rel="noopener" title="std.json.Writer.object on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.object(mut w: Writer, body: (mut Writer) -> () fails E) fails E
```

Writes a JSON object whose members are emitted by `body`, rolling back on failure.
`body` may not call `Writer.clear`, close this or an enclosing container, leave a nested
container or key open on return, or leave `w` without an active object scope.

<div class="ref-item" id="std-json-Writer-raw" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-raw">std.json.Writer.raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L610" target="_blank" rel="noopener" title="std.json.Writer.raw on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.raw(mut w: Writer, json: str) fails { Bad }
```

Validates that `json` is one complete RFC 8259 UTF-8 JSON value (via [`std.json.put_raw`](std-json.html#std-json-put_raw)) and
appends it unquoted. Leaves `w` untouched on failure.

<div class="ref-item" id="std-json-Writer-reserve" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-reserve">std.json.Writer.reserve</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L115" target="_blank" rel="noopener" title="std.json.Writer.reserve on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.reserve(mut w: Writer, spare: u64)
```

Ensures space for at least `spare` additional bytes without reallocating.

<div class="ref-item" id="std-json-Writer-str" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-str">std.json.Writer.str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L555" target="_blank" rel="noopener" title="std.json.Writer.str on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.str(mut w: Writer, v: str)
```

Writes `v` as a quoted RFC 8259 JSON string (escaping `0x00..=0x1f`, `"`, and `\`).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let w = std.json.Writer.new()
w.str("line 1\nline \"2\"")
std.sys.Stdio.write_out("${w.finish()}\n")?
```

<div class="ref-item" id="std-json-Writer-str_with" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-str_with">std.json.Writer.str_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L578" target="_blank" rel="noopener" title="std.json.Writer.str_with on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.str_with(mut w: Writer, v: str, options: PutStrOptions)
```

Writes `v` as a quoted JSON string honoring `options`.

<div class="ref-item" id="std-json-Writer-u64" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-u64">std.json.Writer.u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L517" target="_blank" rel="noopener" title="std.json.Writer.u64 on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.u64(mut w: Writer, v: u64)
```

Writes an unsigned 64-bit integer in decimal.

<div class="ref-item" id="std-json-Writer-value" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-value">std.json.Writer.value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L587" target="_blank" rel="noopener" title="std.json.Writer.value on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.value<T: std.Json>(mut w: Writer, v: T)
```

Writes any value implementing `std.Json` directly into the writer without an intermediate `str`
allocation (uses a 256-byte zeroed stack scratch for small values, else two-pass directly into
the zeroed tail of `w`).

<div class="ref-item" id="std-json-Writer-view_of" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-view_of">std.json.Writer.view_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L109" target="_blank" rel="noopener" title="std.json.Writer.view_of on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.view_of(w: Writer) -> [u8]
```

Borrowed view of all bytes written so far.

<div class="ref-item" id="std-json-Writer-with_capacity" data-of="std.json.Writer"><a class="ref-name" href="#std-json-Writer-with_capacity">std.json.Writer.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood#L67" target="_blank" rel="noopener" title="std.json.Writer.with_capacity on GitHub">std/json/writer.blood ↗</a></div>

```blood sig
pub fn std.json.Writer.with_capacity(cap: u64) -> Writer
```

Creates an empty writer with capacity reserved for at least `cap` bytes.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let w = std.json.Writer.with_capacity(256)
std.sys.Stdio.write_out("len ${w.len()}\n")?
w.str("reserved up front")
std.sys.Stdio.write_out("${w.finish()}\n")?
```

</div>


## Enums

<div class="ref-item" id="std-json-FeedResult"><a class="ref-name" href="#std-json-FeedResult">std.json.FeedResult</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/framer.blood#L53" target="_blank" rel="noopener" title="std.json.FeedResult on GitHub">std/json/framer.blood ↗</a></div>

```blood sig
pub enum std.json.FeedResult { Value { span: ValueSpan, consumed: u64 }, NeedMore, Invalid { at: u64, reason: FramerError }, Eof }
```

Result of one `Framer.feed`, `Framer.feed_eof`, or `Framer.finish` step.

- `Value { span: ValueSpan, consumed: u64 }`: One complete, RFC 8259-validated top-level JSON value at `span`. Read its zero-copy `[u8]` bytes with `f.value(chunk, span)`. `consumed` is the number of bytes consumed from `chunk` (`0` when a buffered scalar is delimited by `chunk[0]`).
- `NeedMore`: All bytes of `chunk` were consumed without finishing a value; feed the next chunk or call `finish()` at end-of-stream.
- `Invalid { at: u64, reason: FramerError }`: Stream rejected at total stream byte offset `at` with `reason`. Sticky until `reset()`.
- `Eof`: Clean end-of-stream (`finish()` or `eof = true` with no partial value pending).

<div class="ref-item" id="std-json-FramerError"><a class="ref-name" href="#std-json-FramerError">std.json.FramerError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/framer.blood#L19" target="_blank" rel="noopener" title="std.json.FramerError on GitHub">std/json/framer.blood ↗</a></div>

```blood sig
pub enum std.json.FramerError { Syntax, Truncated, MaxDepth, ValueTooLarge }
```

Why `std.json.Framer` rejected a JSON stream.

- `Syntax`: Byte violates RFC 8259 syntax (invalid token, escape, UTF-8, or delimiter).
- `Truncated`: End-of-stream was reached inside an incomplete JSON value.
- `MaxDepth`: Container nesting exceeded `FramerOptions.max_depth`.
- `ValueTooLarge`: A single top-level JSON value exceeded `FramerOptions.max_value_bytes`.

<div class="ref-item" id="std-json-Kind"><a class="ref-name" href="#std-json-Kind">std.json.Kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L19" target="_blank" rel="noopener" title="std.json.Kind on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub enum std.json.Kind { Null, Bool, Number, Str, Array, Object }
```

The RFC 8259 value kind shared by `Value`, `Doc`, `Cursor`, and `Pull`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let v = std.json.Value.parse("[null, true, 1.5, \"s\", [], {}]")?
for i in 0..v.len() {
    let k = v.at(i)?.kind()
    let scalar = !(k is .Array | .Object)
    std.sys.Stdio.write_out("$k scalar: $scalar\n")?
}
```

<div class="ref-item" id="std-json-Surrogates"><a class="ref-name" href="#std-json-Surrogates">std.json.Surrogates</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/parse.blood#L434" target="_blank" rel="noopener" title="std.json.Surrogates on GitHub">std/json/parse.blood ↗</a></div>

```blood sig
pub enum std.json.Surrogates { Replace, Reject }
```

How JSON escape decoding handles an unpaired UTF-16 surrogate (`\uD800..\uDFFF`).

- `Replace`: Replace each unpaired high or low surrogate with `U+FFFD` (RFC 8259 / `std.json.decode`).
- `Reject`: Refuse any unpaired high or low surrogate as invalid.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let modes: [std.json.Surrogates; 2] = [.Replace, .Reject]
for m in modes {
    let r = try { std.json.Doc.parse_with("\"a\\ud800\"", std.json.ParseOptions { surrogates: m })?.encode() } catch { e => e.format() }
    std.sys.Stdio.write_out("$m: $r\n")?
}
```

<div class="ref-item" id="std-json-Token"><a class="ref-name" href="#std-json-Token">std.json.Token</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json.blood#L59" target="_blank" rel="noopener" title="std.json.Token on GitHub">std/json.blood ↗</a></div>

```blood sig
pub enum std.json.Token { Open, Close, OpenList, CloseList, Comma, Colon, Str, Number, True, False, Null, End, Missing, Other }
```

One piece of JSON text. [`std.json.lex`](std-json.html#std-json-lex) returns `End` between tokens at end of input
and `Other` for malformed or incomplete tokens. Only [`std.json.Bad`](std-json.html#std-json-Bad) uses `Missing`
for a required field without a default or an absent array element.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let src: [u8] = "{\"a\": [1, true]}"
let at: u64 = 0
let t = std.json.lex(src, mut at)
while !(t is .End) {
    std.sys.Stdio.write_out("$t ")?
    t = std.json.lex(src, mut at)
}
std.sys.Stdio.write_out("$t\n")?
```

<div class="ref-item" id="std-json-Value"><a class="ref-name" href="#std-json-Value">std.json.Value</a><a class="ref-of" href="#of-std-json-Value">25 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/dom.blood#L126" target="_blank" rel="noopener" title="std.json.Value on GitHub">std/json/dom.blood ↗</a></div>

```blood sig
pub enum std.json.Value { Null, Bool { value: bool }, Number { value: Number }, Str { value: str }, List { items: buf<std.json.Value> }, Object { keys: buf<str>, values: buf<std.json.Value> } }
```

Any JSON value, for a tool that doesn't know the shape. An object keeps its members in the
order written, duplicates included (`keys[i]` names `values[i]`); a number keeps its exact text.
Equality is field for field, so member order and a number's exact text both count; [`std.Show`](std-core.html#std-Show)
formats a value as its compact RFC 8259 JSON text (matching [`std.json.encode`](std-json.html#std-json-encode)).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let v = std.json.Value.parse("{\"id\":7, \"tags\":[\"a\",\"b\"], \"price\":1.50}")?
std.sys.Stdio.write_out("$v\n")?
std.sys.Stdio.write_out("kind ${v.kind()}, ${v.len()} members\n")?
std.sys.Stdio.write_out("tags: ${v.get("tags")?}\n")?
```

<div class="ref-members" id="of-std-json-Value">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-json-Value-as_bool" data-of="std.json.Value"><a class="ref-name" href="#std-json-Value-as_bool">std.json.Value.as_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/value.blood#L115" target="_blank" rel="noopener" title="std.json.Value.as_bool on GitHub">std/json/value.blood ↗</a></div>

```blood sig
pub fn std.json.Value.as_bool(v: Value) -> Option<bool>
```

Returns the boolean when `v` is `Value.Bool`, else `.None`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let v = std.json.Value.parse("{\"on\": true, \"n\": 1}")?
std.sys.Stdio.write_out("on: ${v.get("on")?.as_bool() ?? false}\n")?
std.sys.Stdio.write_out("n is a bool: ${v.get("n")?.as_bool() is .Some(_)}\n")?
```

<div class="ref-item" id="std-json-Value-as_f64" data-of="std.json.Value"><a class="ref-name" href="#std-json-Value-as_f64">std.json.Value.as_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/value.blood#L162" target="_blank" rel="noopener" title="std.json.Value.as_f64 on GitHub">std/json/value.blood ↗</a></div>

```blood sig
pub fn std.json.Value.as_f64(v: Value) -> Option<f64>
```

Parses `v` as a finite IEEE-754 `f64` when `v` is `Value.Number`, else `.None`.

<div class="ref-item" id="std-json-Value-as_i64" data-of="std.json.Value"><a class="ref-name" href="#std-json-Value-as_i64">std.json.Value.as_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/value.blood#L143" target="_blank" rel="noopener" title="std.json.Value.as_i64 on GitHub">std/json/value.blood ↗</a></div>

```blood sig
pub fn std.json.Value.as_i64(v: Value) -> Option<i64>
```

Parses `v` as an exact signed 64-bit JSON integer when `v` is `Value.Number` (rejecting
fractions, exponents, and out-of-range values), else `.None`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let v = std.json.Value.parse("[-7, 9223372036854775808, \"3\"]")?
for i in 0..v.len() {
    let n = v.at(i)?
    std.sys.Stdio.write_out("$n -> ${if n.as_i64() is .Some(x) { "$x" } else { "none" }}\n")?
}
```

<div class="ref-item" id="std-json-Value-as_str" data-of="std.json.Value"><a class="ref-name" href="#std-json-Value-as_str">std.json.Value.as_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/value.blood#L124" target="_blank" rel="noopener" title="std.json.Value.as_str on GitHub">std/json/value.blood ↗</a></div>

```blood sig
pub fn std.json.Value.as_str(v: Value) -> Option<str>
```

Returns an owned copy of the string when `v` is `Value.Str`, else `.None`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let v = std.json.Value.parse("[\"tab\\tstop\", 5]")?
std.sys.Stdio.write_out("${v.at(0)?.as_str() ?? "not a string"}\n")?
std.sys.Stdio.write_out("${v.at(1)?.as_str() ?? "not a string"}\n")?
```

<div class="ref-item" id="std-json-Value-as_str_view" data-of="std.json.Value"><a class="ref-name" href="#std-json-Value-as_str_view">std.json.Value.as_str_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/value.blood#L133" target="_blank" rel="noopener" title="std.json.Value.as_str_view on GitHub">std/json/value.blood ↗</a></div>

```blood sig
pub fn std.json.Value.as_str_view(v: Value) -> Option<view str>
```

Borrows the string without cloning when `v` is `Value.Str`, else `.None` (matching
[`std.json.Value.as_str`](std-json.html#std-json-Value-as_str)).

<div class="ref-item" id="std-json-Value-as_u64" data-of="std.json.Value"><a class="ref-name" href="#std-json-Value-as_u64">std.json.Value.as_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/value.blood#L153" target="_blank" rel="noopener" title="std.json.Value.as_u64 on GitHub">std/json/value.blood ↗</a></div>

```blood sig
pub fn std.json.Value.as_u64(v: Value) -> Option<u64>
```

Parses `v` as an exact unsigned 64-bit JSON integer when `v` is `Value.Number` (rejecting
negatives, `-0`, fractions, exponents, and out-of-range values), else `.None`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let v = std.json.Value.parse("[42, -1, 1.0, 1e2]")?
for i in 0..v.len() {
    std.sys.Stdio.write_out("${v.at(i)?}: ${v.at(i)?.as_u64() is .Some(_)}\n")?
}
```

<div class="ref-item" id="std-json-Value-at" data-of="std.json.Value"><a class="ref-name" href="#std-json-Value-at">std.json.Value.at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/dom.blood#L1080" target="_blank" rel="noopener" title="std.json.Value.at on GitHub">std/json/dom.blood ↗</a></div>

```blood sig
pub fn std.json.Value.at(v: std.json.Value, i: u64) -> std.json.Value fails { NotFound }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let v = std.json.Value.parse("[\"a\", \"b\"]")?
std.sys.Stdio.write_out("${v.at(1)?}\n")?
let msg = try { "${v.at(2)?}" } catch { NotFound { .. } => "index 2: not found" }
std.sys.Stdio.write_out("$msg\n")?
```

<div class="ref-item" id="std-json-Value-at_view" data-of="std.json.Value"><a class="ref-name" href="#std-json-Value-at_view">std.json.Value.at_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/value.blood#L205" target="_blank" rel="noopener" title="std.json.Value.at_view on GitHub">std/json/value.blood ↗</a></div>

```blood sig
pub fn std.json.Value.at_view(v: Value, i: u64) -> Option<view Value>
```

Borrows element `i` without cloning, or `.None` when `v` is not `Value.List` or `i` is out of
bounds (matching [`std.json.Value.at`](std-json.html#std-json-Value-at)).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let v = std.json.Value.parse("[[1, 2], \"x\"]")?
if v.at_view(0) is .Some(first) { std.sys.Stdio.write_out("first: $first\n")? }
std.sys.Stdio.write_out("index 5: ${v.at_view(5) is .None}\n")?
```

<div class="ref-item" id="std-json-Value-encode" data-of="std.json.Value"><a class="ref-name" href="#std-json-Value-encode">std.json.Value.encode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/value.blood#L21" target="_blank" rel="noopener" title="std.json.Value.encode on GitHub">std/json/value.blood ↗</a></div>

```blood sig
pub fn std.json.Value.encode(v: Value) -> str
```

Encodes `v` as compact RFC 8259 JSON text (delegates to `std.json.encode`).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let v = std.json.Value.parse("{ \"a\" : [ 1 , 2 ] , \"b\" : \"x\\u0041\" }")?
std.sys.Stdio.write_out("${v.encode()}\n")?
```

<div class="ref-item" id="std-json-Value-from_f64" data-of="std.json.Value"><a class="ref-name" href="#std-json-Value-from_f64">std.json.Value.from_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/value.blood#L44" target="_blank" rel="noopener" title="std.json.Value.from_f64 on GitHub">std/json/value.blood ↗</a></div>

```blood sig
pub fn std.json.Value.from_f64(n: f64) -> Value
```

Builds a `Value.Number` from `n`, or `Value.Null` for NaN or infinity (matching
[`std.json.put_f64`](std-json.html#std-json-put_f64)).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.json.Value.from_f64(0.1 + 0.2)}\n")?
std.sys.Stdio.write_out("${std.json.Value.from_f64(2.0)}\n")?
std.sys.Stdio.write_out("${std.json.Value.from_f64(std.f64.NAN)}\n")?
```

<div class="ref-item" id="std-json-Value-from_i64" data-of="std.json.Value"><a class="ref-name" href="#std-json-Value-from_i64">std.json.Value.from_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/value.blood#L27" target="_blank" rel="noopener" title="std.json.Value.from_i64 on GitHub">std/json/value.blood ↗</a></div>

```blood sig
pub fn std.json.Value.from_i64(n: i64) -> Value
```

Builds a `Value.Number` from `n`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let v = std.json.Value.from_i64(-40)
std.sys.Stdio.write_out("$v is a number: ${v.is_number()}\n")?
std.sys.Stdio.write_out("as_u64 fits: ${v.as_u64() is .Some(_)}\n")?
```

<div class="ref-item" id="std-json-Value-from_u64" data-of="std.json.Value"><a class="ref-name" href="#std-json-Value-from_u64">std.json.Value.from_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/value.blood#L35" target="_blank" rel="noopener" title="std.json.Value.from_u64 on GitHub">std/json/value.blood ↗</a></div>

```blood sig
pub fn std.json.Value.from_u64(n: u64) -> Value
```

Builds a `Value.Number` from `n`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let v = std.json.Value.from_u64(18446744073709551615)
std.sys.Stdio.write_out("$v\n")?
std.sys.Stdio.write_out("as_u64: ${v.as_u64() ?? 0}, as_i64 fits: ${v.as_i64() is .Some(_)}\n")?
```

<div class="ref-item" id="std-json-Value-get" data-of="std.json.Value"><a class="ref-name" href="#std-json-Value-get">std.json.Value.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/dom.blood#L1050" target="_blank" rel="noopener" title="std.json.Value.get on GitHub">std/json/dom.blood ↗</a></div>

```blood sig
pub fn std.json.Value.get(v: std.json.Value, key: str) -> std.json.Value fails { NotFound }
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let v = std.json.Value.parse("{\"city\":\"Oslo\",\"zip\":null}")?
std.sys.Stdio.write_out("city: ${v.get("city")?}, zip: ${v.get("zip")?}\n")?
let msg = try { "${v.get("country")?}" } catch { NotFound { .. } => "country: not found" }
std.sys.Stdio.write_out("$msg\n")?
```

<div class="ref-item" id="std-json-Value-get_first_view" data-of="std.json.Value"><a class="ref-name" href="#std-json-Value-get_first_view">std.json.Value.get_first_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/value.blood#L189" target="_blank" rel="noopener" title="std.json.Value.get_first_view on GitHub">std/json/value.blood ↗</a></div>

```blood sig
pub fn std.json.Value.get_first_view(v: Value, key: str) -> Option<view Value>
```

Borrows the first value stored under `key` without cloning, or `.None` when `v` is not
`Value.Object` or `key` is absent. For duplicate keys, the first entry wins (matching
[`std.json.Cursor.get_field`](std-json.html#std-json-Cursor-get_field) and [`std.json.Cursor.field`](std-json.html#std-json-Cursor-field); unlike [`std.json.Value.get_view`](std-json.html#std-json-Value-get_view),
[`std.json.Value.get`](std-json.html#std-json-Value-get), and [`std.json.DocNode.get`](std-json.html#std-json-DocNode-get), which return the last entry).

<div class="ref-item" id="std-json-Value-get_view" data-of="std.json.Value"><a class="ref-name" href="#std-json-Value-get_view">std.json.Value.get_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/value.blood#L174" target="_blank" rel="noopener" title="std.json.Value.get_view on GitHub">std/json/value.blood ↗</a></div>

```blood sig
pub fn std.json.Value.get_view(v: Value, key: str) -> Option<view Value>
```

Borrows the value stored under `key` without cloning, or `.None` when `v` is not
`Value.Object` or `key` is absent. For duplicate keys, the last entry wins (matching
[`std.json.Value.get`](std-json.html#std-json-Value-get) and [`std.json.DocNode.get`](std-json.html#std-json-DocNode-get); unlike [`std.json.Cursor.get_field`](std-json.html#std-json-Cursor-get_field) and
[`std.json.Cursor.field`](std-json.html#std-json-Cursor-field), which return the first entry — use [`std.json.Value.get_first_view`](std-json.html#std-json-Value-get_first_view)
for first-key lookup on `Value`).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let v = std.json.Value.parse("{\"a\":1,\"a\":2,\"b\":[true]}")?
if v.get_view("a") is .Some(a) { std.sys.Stdio.write_out("a: $a\n")? }
if v.get_view("b") is .Some(b) { std.sys.Stdio.write_out("b: $b\n")? }
std.sys.Stdio.write_out("c found: ${v.get_view("c") is .Some(_)}\n")?
```

<div class="ref-item" id="std-json-Value-is_array" data-of="std.json.Value"><a class="ref-name" href="#std-json-Value-is_array">std.json.Value.is_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/value.blood#L91" target="_blank" rel="noopener" title="std.json.Value.is_array on GitHub">std/json/value.blood ↗</a></div>

```blood sig
pub fn std.json.Value.is_array(v: Value) -> bool
```

True iff `v` is `Value.List` (matches `Kind.Array`).

<div class="ref-item" id="std-json-Value-is_bool" data-of="std.json.Value"><a class="ref-name" href="#std-json-Value-is_bool">std.json.Value.is_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/value.blood#L73" target="_blank" rel="noopener" title="std.json.Value.is_bool on GitHub">std/json/value.blood ↗</a></div>

```blood sig
pub fn std.json.Value.is_bool(v: Value) -> bool
```

True iff `v` is `Value.Bool`.

<div class="ref-item" id="std-json-Value-is_null" data-of="std.json.Value"><a class="ref-name" href="#std-json-Value-is_null">std.json.Value.is_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/value.blood#L67" target="_blank" rel="noopener" title="std.json.Value.is_null on GitHub">std/json/value.blood ↗</a></div>

```blood sig
pub fn std.json.Value.is_null(v: Value) -> bool
```

True iff `v` is `Value.Null`.

<div class="ref-item" id="std-json-Value-is_number" data-of="std.json.Value"><a class="ref-name" href="#std-json-Value-is_number">std.json.Value.is_number</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/value.blood#L79" target="_blank" rel="noopener" title="std.json.Value.is_number on GitHub">std/json/value.blood ↗</a></div>

```blood sig
pub fn std.json.Value.is_number(v: Value) -> bool
```

True iff `v` is `Value.Number`.

<div class="ref-item" id="std-json-Value-is_object" data-of="std.json.Value"><a class="ref-name" href="#std-json-Value-is_object">std.json.Value.is_object</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/value.blood#L97" target="_blank" rel="noopener" title="std.json.Value.is_object on GitHub">std/json/value.blood ↗</a></div>

```blood sig
pub fn std.json.Value.is_object(v: Value) -> bool
```

True iff `v` is `Value.Object`.

<div class="ref-item" id="std-json-Value-is_str" data-of="std.json.Value"><a class="ref-name" href="#std-json-Value-is_str">std.json.Value.is_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/value.blood#L85" target="_blank" rel="noopener" title="std.json.Value.is_str on GitHub">std/json/value.blood ↗</a></div>

```blood sig
pub fn std.json.Value.is_str(v: Value) -> bool
```

True iff `v` is `Value.Str`.

<div class="ref-item" id="std-json-Value-kind" data-of="std.json.Value"><a class="ref-name" href="#std-json-Value-kind">std.json.Value.kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/value.blood#L54" target="_blank" rel="noopener" title="std.json.Value.kind on GitHub">std/json/value.blood ↗</a></div>

```blood sig
pub fn std.json.Value.kind(v: Value) -> Kind
```

The RFC 8259 value kind of `v`.

<div class="ref-item" id="std-json-Value-len" data-of="std.json.Value"><a class="ref-name" href="#std-json-Value-len">std.json.Value.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/value.blood#L104" target="_blank" rel="noopener" title="std.json.Value.len on GitHub">std/json/value.blood ↗</a></div>

```blood sig
pub fn std.json.Value.len(v: Value) -> u64
```

Byte length for strings, element count for arrays, member count for objects (`min(keys, values)`
matching `Value.get` and `Value.get_view`), and `0` for `null`, booleans, and numbers.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
for text in ["\"héllo\"", "[1, [2, 3]]", "{\"a\":1,\"b\":2}", "42"] {
    std.sys.Stdio.write_out("$text: ${std.json.Value.parse(text)?.len()}\n")?
}
```

<div class="ref-item" id="std-json-Value-parse" data-of="std.json.Value"><a class="ref-name" href="#std-json-Value-parse">std.json.Value.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/value.blood#L9" target="_blank" rel="noopener" title="std.json.Value.parse on GitHub">std/json/value.blood ↗</a></div>

```blood sig
pub fn std.json.Value.parse(text: str) -> Value fails { Bad }
```

Parses one complete JSON value from `text` (delegates to `std.json.decode<Value>`).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let v = std.json.Value.parse(" [1, \"two\", null] ")?
std.sys.Stdio.write_out("$v has ${v.len()} items\n")?
let msg = try { "${std.json.Value.parse("[1, 2,]")?}" } catch { e => e.format() }
std.sys.Stdio.write_out("$msg\n")?
```

<div class="ref-item" id="std-json-Value-parse_bytes" data-of="std.json.Value"><a class="ref-name" href="#std-json-Value-parse_bytes">std.json.Value.parse_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/value.blood#L15" target="_blank" rel="noopener" title="std.json.Value.parse_bytes on GitHub">std/json/value.blood ↗</a></div>

```blood sig
pub fn std.json.Value.parse_bytes(bytes: [u8]) -> Value fails { Bad }
```

Parses one complete JSON value from `bytes` (delegates to `std.json.decode_bytes<Value>`).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let bytes: [u8] = "{\"ok\":true,\"n\":2}"
let v = std.json.Value.parse_bytes(bytes)?
std.sys.Stdio.write_out("ok = ${v.get("ok")?}, n = ${v.get("n")?}\n")?
let msg = try { "${std.json.Value.parse_bytes([0x22, 0xff, 0x22])?}" } catch { e => e.format() }
std.sys.Stdio.write_out("$msg\n")?
```

</div>

<div class="ref-item" id="std-json-ValueSpan"><a class="ref-name" href="#std-json-ValueSpan">std.json.ValueSpan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/framer.blood#L43" target="_blank" rel="noopener" title="std.json.ValueSpan on GitHub">std/json/framer.blood ↗</a></div>

```blood sig
pub enum std.json.ValueSpan { Chunk { from: u64, to: u64 }, Buffered { len: u64 } }
```

Where a framed top-level JSON value's bytes live. Pass to `Framer.value(chunk, span)` to read
the zero-copy `[u8]` slice.

- `Chunk { r#from: u64, to: u64 }`: Value lay completely inside the chunk passed to `feed`/`feed_eof` at `chunk[from..to]`.
- `Buffered { len: u64 }`: Value spanned multiple chunks and is held in the framer's bounded carry buffer (`0..len`) until the next `feed`/`feed_eof`/`finish`/`reset`.


## Functions

<div class="ref-item" id="std-json_digits"><a class="ref-name" href="#std-json_digits">std.json_digits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/parse.blood#L1211" target="_blank" rel="noopener" title="std.json_digits on GitHub">std/json/parse.blood ↗</a></div>

```blood sig
pub fn std.json_digits(bytes: [u8], from: u64, nd: u64, w: u64) -> (u64, u64)
```

Append decimal digits at `from` to the `nd` digits already in `w`.
Returns (digits consumed, exact significand). Zero consumed means there
were no digits or the combined run exceeded 19 digits. 10^19 - 1 fits in u64.

<div class="ref-item" id="std-json-bytes_encoded_len"><a class="ref-name" href="#std-json-bytes_encoded_len">std.json.bytes_encoded_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/emit.blood#L607" target="_blank" rel="noopener" title="std.json.bytes_encoded_len on GitHub">std/json/emit.blood ↗</a></div>

```blood sig
pub fn std.json.bytes_encoded_len(bytes: [u8]) -> u64
```

How many bytes valid UTF-8 `bytes` takes as a JSON string (`put_str_bytes`), without writing.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let raw: [u8] = "é\t"
std.sys.Stdio.write_out("${raw.len} bytes in, ${std.json.bytes_encoded_len(raw)} bytes as a JSON string\n")?
```

<div class="ref-item" id="std-json-check_depth_at"><a class="ref-name" href="#std-json-check_depth_at">std.json.check_depth_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/parse.blood#L1749" target="_blank" rel="noopener" title="std.json.check_depth_at on GitHub">std/json/parse.blood ↗</a></div>

```blood sig
pub fn std.json.check_depth_at(bytes: [u8], start: u64, base_depth: u64) fails { std.json.Bad }
```

Single-pass SWAR guard ensuring the JSON container at `start` (`[` or `{`) does not nest past
`std.json.MAX_DEPTH` assuming `base_depth` enclosing containers. Exits quietly on unclosed or
control strings or mismatched brackets so `T.from_json` reports its own syntax or field error.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let src: [u8] = "x=[[[]]]"
std.json.check_depth_at(src, 2, 125)?
std.sys.Stdio.write_out("3 levels inside 125: ok\n")?
let msg = try { std.json.check_depth_at(src, 2, 126)?; "ok" } catch { e => e.format() }
std.sys.Stdio.write_out("3 levels inside 126: $msg\n")?
```

<div class="ref-item" id="std-json-decode"><a class="ref-name" href="#std-json-decode">std.json.decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json.blood#L1433" target="_blank" rel="noopener" title="std.json.decode on GitHub">std/json.blood ↗</a></div>

```blood sig
pub fn std.json.decode<T: std.Json>(text: str) -> T fails { std.json.Bad }
```

The `T` that `text` holds, with nothing but whitespace after it, or the `Bad` that says
where and why it isn't one: `std.json.decode<Value>("[1, 2]")`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }" data-top>Example</p>

```blood show
@derive(std.Json)
struct DecServer { host: str, port: u16 = 8080, note: Option<str> }
```

```blood show
let s = std.json.decode<DecServer>("{\"host\":\"example.org\",\"extra\":[1]}")?
std.sys.Stdio.write_out("${s.host}:${s.port}, note: ${s.note ?? "none"}\n")?
let msg = try { let t = std.json.decode<DecServer>("{\"port\":80}")?; t.host } catch { e => e.format() }
std.sys.Stdio.write_out("$msg\n")?
```

<div class="ref-item" id="std-json-decode_bytes"><a class="ref-name" href="#std-json-decode_bytes">std.json.decode_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json.blood#L1424" target="_blank" rel="noopener" title="std.json.decode_bytes on GitHub">std/json.blood ↗</a></div>

```blood sig
pub fn std.json.decode_bytes<T: std.Json>(bytes: [u8]) -> T fails { std.json.Bad }
```

Read exactly one `T` from `bytes`, allowing trailing JSON whitespace.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let bytes: [u8] = "[3, 1, 2]\n"
let xs = std.json.decode_bytes<Vec<u64>>(bytes)?
std.sys.Stdio.write_out("${xs.len()} numbers, first ${xs[0]}\n")?
let msg = try { "${std.json.decode_bytes<u64>("1 2")?}" } catch { e => e.format() }
std.sys.Stdio.write_out("$msg\n")?
```

<div class="ref-item" id="std-json-decode_escape_at"><a class="ref-name" href="#std-json-decode_escape_at">std.json.decode_escape_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/parse.blood#L530" target="_blank" rel="noopener" title="std.json.decode_escape_at on GitHub">std/json/parse.blood ↗</a></div>

```blood sig
pub fn std.json.decode_escape_at(bytes: [u8], at: u64, surrogates: std.json.Surrogates) -> Option<std.json.DecodedEscape>
```

Decodes one JSON backslash escape starting at `bytes[at]`, returning `None` when `at` is out
of bounds, `bytes[at]` is not `\`, the escape is unknown/truncated/non-hex, or an unpaired
surrogate is rejected under `surrogates`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.json.decode_escape_at("\\ud83d\\ude00!", 0, .Reject)}\n")?
std.sys.Stdio.write_out("${std.json.decode_escape_at("\\ud800", 0, .Replace)}\n")?
std.sys.Stdio.write_out("${std.json.decode_escape_at("\\ud800", 0, .Reject)}\n")?
```

<div class="ref-item" id="std-json-decode_hex4"><a class="ref-name" href="#std-json-decode_hex4">std.json.decode_hex4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/parse.blood#L426" target="_blank" rel="noopener" title="std.json.decode_hex4 on GitHub">std/json/parse.blood ↗</a></div>

```blood sig
pub fn std.json.decode_hex4(bytes: [u8], at: u64) -> Option<u32>
```

Decodes four ASCII hex digits starting at `bytes[at]` as a 16-bit value (`0..=0xffff`),
returning `None` when fewer than four bytes remain or any byte is not a hex digit.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let src: [u8] = "\\u00E9"
if std.json.decode_hex4(src, 2) is .Some(v) { std.sys.Stdio.write_out("00E9 = $v\n")? }
std.sys.Stdio.write_out("from byte 3: ${std.json.decode_hex4(src, 3) is .None}\n")?
```

<div class="ref-item" id="std-json-decode_value_bytes"><a class="ref-name" href="#std-json-decode_value_bytes">std.json.decode_value_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/dom.blood#L1040" target="_blank" rel="noopener" title="std.json.decode_value_bytes on GitHub">std/json/dom.blood ↗</a></div>

```blood sig
pub fn std.json.decode_value_bytes(bytes: [u8], max_depth: u64) -> std.json.Value fails { std.json.Bad }
```

One `Value` document, refusing past `max_depth` nested containers — never past
[`std.json.MAX_VALUE_DEPTH`](std-json.html#std-json-MAX_VALUE_DEPTH). The generic `from_json` keeps [`std.json.MAX_DEPTH`](std-json.html#std-json-MAX_DEPTH) because it
shares whatever stack the process has; a program that measured its own stack (and refuses past
what it holds) passes that ceiling here.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let deep = "${std.text.repeat("[", 200)}${std.text.repeat("]", 200)}"
let v = std.json.decode_value_bytes(deep, 256)?
std.sys.Stdio.write_out("200 levels with max_depth 256: ${v.is_array()}\n")?
let msg = try { "${std.json.decode<std.json.Value>(deep)?}" } catch { e => e.format() }
std.sys.Stdio.write_out("with decode: $msg\n")?
```

<div class="ref-item" id="std-json-encode"><a class="ref-name" href="#std-json-encode">std.json.encode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json.blood#L1358" target="_blank" rel="noopener" title="std.json.encode on GitHub">std/json.blood ↗</a></div>

```blood sig
pub fn std.json.encode<T: std.Json>(x: T) -> str
```

`x` as JSON text: `std.json.encode(p)` is `{"x":1,"y":2}` for a derived `Point`.

`to_json` is any implementor's code, so what it leaves in the buffer is not trusted: the
scratch and the heap block are zeroed before it runs (a `to_json` that moves `at` past bytes
it never wrote discloses zeros, never uninitialized heap), and the result is UTF-8 checked
before it becomes a `str` (bytes that are not UTF-8 become U+FFFD, so no implementation can
forge an invalid `str` in safe code). Well-formed JSON pays one SIMD ASCII pass, except a
[`std.json.Value`](std-json.html#std-json-Value)'s: its writer is std's own and UTF-8 by construction, so when it wrote
exactly the length it counted its bytes become the `str` as they are.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }" data-top>Example</p>

```blood show
@derive(std.Json)
struct EncPoint { x: i32, y: i32, label: Option<str> }
```

```blood show
std.sys.Stdio.write_out("${std.json.encode(EncPoint { x: 1, y: -2, label: .None })}\n")?
std.sys.Stdio.write_out("${std.json.encode(EncPoint { x: 0, y: 0, label: .Some("origin") })}\n")?
let xs: Vec<u64> = [1, 2, 3]
std.sys.Stdio.write_out("${std.json.encode(xs)}\n")?
std.sys.Stdio.write_out("${std.json.encode("tab\there")}\n")?
```

<div class="ref-item" id="std-json-encode_pretty"><a class="ref-name" href="#std-json-encode_pretty">std.json.encode_pretty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/emit.blood#L1338" target="_blank" rel="noopener" title="std.json.encode_pretty on GitHub">std/json/emit.blood ↗</a></div>

```blood sig
pub fn std.json.encode_pretty<T: std.Json>(x: T) -> str
```

`x` as indented JSON with two spaces a level: `std.json.encode_pretty(p)`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }" data-top>Example</p>

```blood show
@derive(std.Json)
struct PrettyItem { id: u64, tags: Vec<str> }
```

```blood show
let tags: Vec<str> = ["new", "sale"]
std.sys.Stdio.write_out("${std.json.encode_pretty(PrettyItem { id: 7, tags })}\n")?
```

<div class="ref-item" id="std-json-encode_pretty_into"><a class="ref-name" href="#std-json-encode_pretty_into">std.json.encode_pretty_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/emit.blood#L1288" target="_blank" rel="noopener" title="std.json.encode_pretty_into on GitHub">std/json/emit.blood ↗</a></div>

```blood sig
pub fn std.json.encode_pretty_into<T: std.Json>(x: T, options: std.json.PrettyOptions, mut out: std.bytes.Bytes)
```

Encodes `x` and appends it to `out` as indented JSON, falling back to the compact text if
`x` nests past `std.json.MAX_DEPTH` (128 levels), exceeds `options.max_output`, or a custom
`std.Json` impl emits invalid JSON. When `options.escape_non_ascii` is `true`, the compact
fallback still escapes every raw non-ASCII scalar as lowercase `\uXXXX` or a UTF-16 surrogate
pair (matching `std.json.PutStrOptions.escape_non_ascii`) regardless of nesting depth or
`options.max_output`, and escapes any non-ASCII bytes emitted outside strings or in an
unterminated string by a custom `std.Json` impl, so the output remains ASCII (the infallible
fallback may exceed `options.max_output`).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let out = std.bytes.Bytes.new()
out.push_str("ids = ")
let ids: Vec<u64> = [1, 2]
std.json.encode_pretty_into(ids, std.json.PrettyOptions { indent: 3 }, mut out)
std.sys.Stdio.write_out("${out.to_str()?}\n")?
```

<div class="ref-item" id="std-json-encode_pretty_with"><a class="ref-name" href="#std-json-encode_pretty_with">std.json.encode_pretty_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/emit.blood#L1316" target="_blank" rel="noopener" title="std.json.encode_pretty_with on GitHub">std/json/emit.blood ↗</a></div>

```blood sig
pub fn std.json.encode_pretty_with<T: std.Json>(x: T, options: std.json.PrettyOptions) -> str
```

`x` as indented JSON (`std.json.encode_pretty_with(p, std.json.PrettyOptions { indent: 4 })`),
falling back to the compact text if `x` nests past `std.json.MAX_DEPTH`, exceeds
`options.max_output`, or a custom `std.Json` impl emits invalid JSON. When
`options.escape_non_ascii` is `true`, the compact fallback still escapes every raw non-ASCII
scalar as lowercase `\uXXXX` or a UTF-16 surrogate pair (matching
`std.json.PutStrOptions.escape_non_ascii`) regardless of nesting depth or
`options.max_output`, and escapes any non-ASCII bytes emitted outside strings or in an
unterminated string by a custom `std.Json` impl, so the output remains ASCII (the infallible
fallback may exceed `options.max_output`).

<div class="ref-item" id="std-json-find_escape"><a class="ref-name" href="#std-json-find_escape">std.json.find_escape</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/emit.blood#L87" target="_blank" rel="noopener" title="std.json.find_escape on GitHub">std/json/emit.blood ↗</a></div>

```blood sig
pub fn std.json.find_escape(bytes: [u8], from: u64) -> u64
```

First offset in `bytes[from..bytes.len]` that requires RFC 8259 JSON string escaping
(`0x00..0x1f`, `"`, or `\`), or `bytes.len` when none does. Leaves `0x7f` (DEL) and UTF-8
bytes `>= 0x80` unescaped. Handles `<= 16` B slices inline via overlapping SWAR and delegates
longer runs to `u8x16` / 128-byte `u8x32` SIMD scanning.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let s: [u8] = "name: \"x\""
std.sys.Stdio.write_out("first byte to escape: ${std.json.find_escape(s, 0)}\n")?
std.sys.Stdio.write_out("none in \"plain\": ${std.json.find_escape("plain", 0)}\n")?
```

<div class="ref-item" id="std-json-format_pretty"><a class="ref-name" href="#std-json-format_pretty">std.json.format_pretty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/emit.blood#L1262" target="_blank" rel="noopener" title="std.json.format_pretty on GitHub">std/json/emit.blood ↗</a></div>

```blood sig
pub fn std.json.format_pretty(raw: str) -> str fails { std.json.Bad }
```

`raw` as indented JSON, two spaces a level: the object `{"a":1}` becomes three lines,
with `"a": 1` indented two spaces between the braces.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.json.format_pretty("{\"a\":1,\"b\":[true,null]}")?}\n")?
let msg = try { std.json.format_pretty("{\"a\":}")? } catch { e => e.format() }
std.sys.Stdio.write_out("$msg\n")?
```

<div class="ref-item" id="std-json-format_pretty_into"><a class="ref-name" href="#std-json-format_pretty_into">std.json.format_pretty_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/emit.blood#L1239" target="_blank" rel="noopener" title="std.json.format_pretty_into on GitHub">std/json/emit.blood ↗</a></div>

```blood sig
pub fn std.json.format_pretty_into(raw: [u8], options: std.json.PrettyOptions, mut out: std.bytes.Bytes) fails { std.json.Bad }
```

Formats `raw` as indented JSON and appends it to `out`, leaving `out` untouched when `raw`
isn't exactly one valid JSON document with nothing but whitespace after it or exceeds
`options.max_output`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let out = std.bytes.Bytes.new()
out.push_str("body:\n")
std.json.format_pretty_into("{\"a\":[1]}", std.json.PrettyOptions {}, mut out)?
let r = try { std.json.format_pretty_into("{oops}", std.json.PrettyOptions {}, mut out)?; "ok" } catch { e => e.format() }
std.sys.Stdio.write_out("${out.to_str()?}\n$r\n")?
```

<div class="ref-item" id="std-json-format_pretty_with"><a class="ref-name" href="#std-json-format_pretty_with">std.json.format_pretty_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/emit.blood#L1250" target="_blank" rel="noopener" title="std.json.format_pretty_with on GitHub">std/json/emit.blood ↗</a></div>

```blood sig
pub fn std.json.format_pretty_with(raw: str, options: std.json.PrettyOptions) -> str fails { std.json.Bad }
```

`raw` as indented JSON, two spaces a level by default, keeping existing string escapes and
number spellings verbatim (and escaping raw non-ASCII UTF-8 scalars as lowercase `\uXXXX` or
UTF-16 surrogate pairs when `options.escape_non_ascii` is `true`).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let opts = std.json.PrettyOptions { indent: 1 }
// Number spellings and escapes are kept as written.
std.sys.Stdio.write_out("${std.json.format_pretty_with("[1.50, \"\\u0041\"]", opts)?}\n")?
let msg = try { std.json.format_pretty_with("[1] [2]", opts)? } catch { e => e.format() }
std.sys.Stdio.write_out("$msg\n")?
```

<div class="ref-item" id="std-json-get_str"><a class="ref-name" href="#std-json-get_str">std.json.get_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json.blood#L579" target="_blank" rel="noopener" title="std.json.get_str on GitHub">std/json.blood ↗</a></div>

```blood sig
pub fn std.json.get_str(bytes: [u8], mut at: u64) -> str fails { std.json.Bad }
```

The string at `at`, unescaped; `Bad` at its `"` when an escape or its UTF-8 is broken.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let src: [u8] = "key \"a\\nb\\u00e9\" rest"
let at: u64 = 4
let s = std.json.get_str(src, mut at)?
std.sys.Stdio.write_out("${s.len()} bytes: ${std.json.encode(s)}, at is now $at\n")?
```

<div class="ref-item" id="std-json-get_str_bytes"><a class="ref-name" href="#std-json-get_str_bytes">std.json.get_str_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json.blood#L595" target="_blank" rel="noopener" title="std.json.get_str_bytes on GitHub">std/json.blood ↗</a></div>

```blood sig
pub fn std.json.get_str_bytes(bytes: [u8], mut at: u64) -> std.bytes.Bytes fails { std.json.Bad }
```

The string at `at`, unescaped, keeping bytes that are not UTF-8 exactly as they are: an
`ncdu` export names a file by its raw bytes, and refusing them would reject a whole export
over one name. It answers **bytes**, never a `str`: a Blood `str` is always UTF-8, so handing
these bytes out as one would trap the first `std.path` slice over `0x80..0xBF`. A display
layer escapes or replaces them ([`std.bytes.is_valid_utf8`](std-bytes.html#std-bytes-is_valid_utf8)). An unclosed string still applies
the same strict UTF-8 prefix rule as [`std.json.get_str`](std-json.html#std-json-get_str): valid UTF-8 prefixes report `End`,
while non-UTF-8 bytes in an unclosed string report `Other`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let src: [u8] = [0x22, 'a', 0xff, '\\', 'n', 0x22]
let at: u64 = 0
let b = std.json.get_str_bytes(src, mut at)?
std.sys.Stdio.write_out("${b.len()} bytes, valid UTF-8: ${std.bytes.is_valid_utf8(b.view_of())}\n")?
let at2: u64 = 0
let msg = try { std.json.get_str(src, mut at2)? } catch { e => e.format() }
std.sys.Stdio.write_out("get_str: $msg\n")?
```

<div class="ref-item" id="std-json-is_simple_escape"><a class="ref-name" href="#std-json-is_simple_escape">std.json.is_simple_escape</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/parse.blood#L16" target="_blank" rel="noopener" title="std.json.is_simple_escape on GitHub">std/json/parse.blood ↗</a></div>

```blood sig
pub fn std.json.is_simple_escape(c: u8) -> bool
```

Whether `c` is a single-letter RFC 8259 string escape after `\` (`"`, `\`, `/`, `b`, `f`, `n`, `r`, `t`).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let bytes: [u8; 5] = ['n', 't', '/', 'u', 'x']
for c in bytes { std.sys.Stdio.write_out("\\${std.text.from_utf8_lossy([c])}: ${std.json.is_simple_escape(c)}\n")? }
```

<div class="ref-item" id="std-json-is_ws"><a class="ref-name" href="#std-json-is_ws">std.json.is_ws</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/parse.blood#L10" target="_blank" rel="noopener" title="std.json.is_ws on GitHub">std/json/parse.blood ↗</a></div>

```blood sig
pub fn std.json.is_ws(c: u8) -> bool
```

Whether `c` is RFC 8259 §2 whitespace: space (`0x20`), tab (`0x09`), LF (`0x0A`), or CR (`0x0D`).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let bytes: [u8; 5] = [' ', '\t', '\r', 0x0b, 0xa0]
for c in bytes { std.sys.Stdio.write_out("byte $c: ${std.json.is_ws(c)}\n")? }
```

<div class="ref-item" id="std-json-key_eq"><a class="ref-name" href="#std-json-key_eq">std.json.key_eq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L207" target="_blank" rel="noopener" title="std.json.key_eq on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.key_eq(raw: [u8], want: str) -> bool
```

Zero-allocation comparison between a raw unquoted JSON key slice (handling any RFC 8259
escapes, as yielded by [`std.json.Pull.next_field_key`](std-json.html#std-json-Pull-next_field_key) or `Field.key_raw`) and `want`.
Returns `false` on malformed escapes or unescaped quote/control bytes. For repeated lookups
of the same key, prefer [`std.json.KeyNeedle`](std-json.html#std-json-KeyNeedle).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.json.key_eq("caf\\u00e9", "café")}\n")?
std.sys.Stdio.write_out("${std.json.key_eq("cafe", "café")}\n")?
```

<div class="ref-item" id="std-json-key_str"><a class="ref-name" href="#std-json-key_str">std.json.key_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood#L215" target="_blank" rel="noopener" title="std.json.key_str on GitHub">std/json/cursor.blood ↗</a></div>

```blood sig
pub fn std.json.key_str(raw: [u8]) -> str fails { std.json.Bad }
```

Decodes and unescapes a raw unquoted JSON key slice (as yielded by
[`std.json.Pull.next_field_key`](std-json.html#std-json-Pull-next_field_key) or `Field.key_raw`) into an owned `str`. Rejects malformed
escapes, invalid UTF-8, and unescaped quote or control bytes with [`std.json.Bad`](std-json.html#std-json-Bad).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.json.key_str("caf\\u00e9")?}\n")?
let msg = try { std.json.key_str("bad\\q")? } catch { e => e.format() }
std.sys.Stdio.write_out("$msg\n")?
```

<div class="ref-item" id="std-json-lex"><a class="ref-name" href="#std-json-lex">std.json.lex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/parse.blood#L908" target="_blank" rel="noopener" title="std.json.lex on GitHub">std/json/parse.blood ↗</a></div>

```blood sig
pub fn std.json.lex(bytes: [u8], mut at: u64) -> std.json.Token
```

The token at `at`, after whitespace, moving `at` past it (to the token on `Other`, to the
end on `End`).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let src: [u8] = "  true, 12x"
let at: u64 = 0
std.sys.Stdio.write_out("${std.json.lex(src, mut at)} at $at\n")?
std.sys.Stdio.write_out("${std.json.lex(src, mut at)} at $at\n")?
std.sys.Stdio.write_out("${std.json.lex(src, mut at)} at $at\n")?
```

<div class="ref-item" id="std-json-object"><a class="ref-name" href="#std-json-object">std.json.object</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/dom.blood#L1066" target="_blank" rel="noopener" title="std.json.object on GitHub">std/json/dom.blood ↗</a></div>

```blood sig
pub fn std.json.object() -> std.json.ObjectBuilder
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let o = std.json.object()
o.push("name", std.json.Value.Str { value: "Ann" })
o.push("age", std.json.Value.from_u64(31))
std.sys.Stdio.write_out("${o.finish()}\n")?
```

<div class="ref-item" id="std-json-push_escape_byte"><a class="ref-name" href="#std-json-push_escape_byte">std.json.push_escape_byte</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/emit.blood#L620" target="_blank" rel="noopener" title="std.json.push_escape_byte on GitHub">std/json/emit.blood ↗</a></div>

```blood sig
pub fn std.json.push_escape_byte(mut out: std.bytes.Bytes, c: u8)
```

Appends the RFC 8259 JSON escape sequence for `c` (`0x00..0x1f`, `"`, or `\`) into `out`.
Any other byte (including `0x7f` DEL) is written verbatim.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let out = std.bytes.Bytes.new()
let bytes: [u8; 5] = ['"', '\\', '\n', 0x01, 'A']
for c in bytes { std.json.push_escape_byte(mut out, c) }
std.sys.Stdio.write_out("${out.to_str()?}\n")?
```

<div class="ref-item" id="std-json-push_escape_byte_with"><a class="ref-name" href="#std-json-push_escape_byte_with">std.json.push_escape_byte_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/emit.blood#L649" target="_blank" rel="noopener" title="std.json.push_escape_byte_with on GitHub">std/json/emit.blood ↗</a></div>

```blood sig
pub fn std.json.push_escape_byte_with(mut out: std.bytes.Bytes, c: u8, escape_del: bool)
```

Appends the JSON escape sequence for `c` (`0x00..=0x1f`, `"`, `\`, and `0x7f` DEL as `\u007f`
when `escape_del` is true), writing every other byte (including UTF-8 bytes `>= 0x80`) verbatim.
Escaping non-ASCII Unicode scalars requires UTF-8 decoding; use [`std.json.push_str_bytes_with`](std-json.html#std-json-push_str_bytes_with)
with `PutStrOptions.escape_non_ascii` instead.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let out = std.bytes.Bytes.new()
std.json.push_escape_byte_with(mut out, 0x7f, true)
std.json.push_escape_byte_with(mut out, '\t', false)
std.json.push_escape_byte_with(mut out, 'z', true)
std.sys.Stdio.write_out("${out.to_str()?}\n")?
```

<div class="ref-item" id="std-json-push_str"><a class="ref-name" href="#std-json-push_str">std.json.push_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/emit.blood#L844" target="_blank" rel="noopener" title="std.json.push_str on GitHub">std/json/emit.blood ↗</a></div>

```blood sig
pub fn std.json.push_str(mut out: std.bytes.Bytes, s: str)
```

Appends `s` as a quoted RFC 8259 JSON string (`"..."`) into `out`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let out = std.bytes.Bytes.new()
out.push_str("msg=")
std.json.push_str(mut out, "say \"hi\"\n")
std.sys.Stdio.write_out("${out.to_str()?}\n")?
```

<div class="ref-item" id="std-json-push_str_bytes"><a class="ref-name" href="#std-json-push_str_bytes">std.json.push_str_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/emit.blood#L811" target="_blank" rel="noopener" title="std.json.push_str_bytes on GitHub">std/json/emit.blood ↗</a></div>

```blood sig
pub fn std.json.push_str_bytes(mut out: std.bytes.Bytes, bytes: [u8])
```

Appends valid UTF-8 `bytes` as a quoted RFC 8259 JSON string (`"..."`) into `out`, using
inline short-string scanning, 128-byte SIMD `find_escape`, and [`std.bytes.SpareWriter`](std-bytes.html#std-bytes-SpareWriter) writes
with zero pre-zeroing.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let out = std.bytes.Bytes.new()
let raw: [u8] = "path\\to \"file\""
std.json.push_str_bytes(mut out, raw)
std.sys.Stdio.write_out("${out.to_str()?}\n")?
```

<div class="ref-item" id="std-json-push_str_bytes_with"><a class="ref-name" href="#std-json-push_str_bytes_with">std.json.push_str_bytes_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/emit.blood#L850" target="_blank" rel="noopener" title="std.json.push_str_bytes_with on GitHub">std/json/emit.blood ↗</a></div>

```blood sig
pub fn std.json.push_str_bytes_with(mut out: std.bytes.Bytes, bytes: [u8], options: std.json.PutStrOptions)
```

Appends valid UTF-8 `bytes` as a quoted JSON string (`"..."`) into `out` honoring `options`.

<div class="ref-item" id="std-json-push_str_with"><a class="ref-name" href="#std-json-push_str_with">std.json.push_str_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/emit.blood#L895" target="_blank" rel="noopener" title="std.json.push_str_with on GitHub">std/json/emit.blood ↗</a></div>

```blood sig
pub fn std.json.push_str_with(mut out: std.bytes.Bytes, s: str, options: std.json.PutStrOptions)
```

Appends `s` as a quoted JSON string (`"..."`) into `out` honoring `options`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let out = std.bytes.Bytes.new()
std.json.push_str_with(mut out, "café", std.json.PutStrOptions { escape_non_ascii: true })
out.push_str(" ")
std.json.push_str_with(mut out, "del\x7f", std.json.PutStrOptions { escape_del: true })
std.sys.Stdio.write_out("${out.to_str()?}\n")?
```

<div class="ref-item" id="std-json-put"><a class="ref-name" href="#std-json-put">std.json.put</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/emit.blood#L154" target="_blank" rel="noopener" title="std.json.put on GitHub">std/json/emit.blood ↗</a></div>

```blood sig
pub fn std.json.put(mut out: [u8], mut at: u64, s: str)
```

Writes the bytes of `s` as they are.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let buf = std.bytes.Bytes.zeroed(32)
let out = buf.slice_mut(0, 32)
let at: u64 = 0
std.json.put(mut out, mut at, "{\"n\":")
std.json.put(mut out, mut at, "42}")
std.sys.Stdio.write_out("${std.text.from_utf8_lossy(out[0..at])}\n")?
```

<div class="ref-item" id="std-json-put_f32"><a class="ref-name" href="#std-json-put_f32">std.json.put_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/emit.blood#L282" target="_blank" rel="noopener" title="std.json.put_f32 on GitHub">std/json/emit.blood ↗</a></div>

```blood sig
pub fn std.json.put_f32(mut out: [u8], mut at: u64, x: f32)
```

Writes `x` as serde_json writes an `f32` (the `zmij` crate's `format_finite`): the shortest
decimal that reads back as `x` as an `f32`, the nearest of those, plain from `0.000001` up to
13 integer digits (`-65.61361`), else `1.5e-7` / `1e+13`; NaN and the infinities write `null`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let buf = std.bytes.Bytes.zeroed(48)
let out = buf.slice_mut(0, 48)
let at: u64 = 0
std.json.put_f32(mut out, mut at, 0.1f32)
std.json.put(mut out, mut at, " vs f64 ")
std.json.put_f64(mut out, mut at, 0.1f32.to_f64())
std.sys.Stdio.write_out("${std.text.from_utf8_lossy(out[0..at])}\n")?
```

<div class="ref-item" id="std-json-put_f64"><a class="ref-name" href="#std-json-put_f64">std.json.put_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/emit.blood#L259" target="_blank" rel="noopener" title="std.json.put_f64 on GitHub">std/json/emit.blood ↗</a></div>

```blood sig
pub fn std.json.put_f64(mut out: [u8], mut at: u64, x: f64)
```

Writes `x` as serde_json writes an `f64` (the `zmij` crate's `format_finite`): the shortest
decimal that reads back as `x`, the nearest of those, plain from `0.00001` up to 16 integer
digits (`100.0`, `0.00012`), else `1.5e-7` / `1e+16`; NaN and the infinities write `null`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let buf = std.bytes.Bytes.zeroed(64)
let out = buf.slice_mut(0, 64)
let at: u64 = 0
for x in [100.0f64, 0.1 + 0.2, 0.00012, 1.5e-7, 1e16, std.f64.NAN] {
    std.json.put_f64(mut out, mut at, x)
    std.json.put(mut out, mut at, " ")
}
std.sys.Stdio.write_out("${std.text.from_utf8_lossy(out[0..at])}\n")?
```

<div class="ref-item" id="std-json-put_raw"><a class="ref-name" href="#std-json-put_raw">std.json.put_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/emit.blood#L163" target="_blank" rel="noopener" title="std.json.put_raw on GitHub">std/json/emit.blood ↗</a></div>

```blood sig
pub fn std.json.put_raw(mut out: [u8], mut at: u64, s: str) fails { std.json.Bad }
```

Writes `s` as one complete JSON value, unquoted: what `@std.Json(raw: true)` writes and
[`std.json.raw_value_at`](std-json.html#std-json-raw_value_at) reads back. Refuses `std.json.Bad` unless `s` is exactly one
well-formed JSON value in UTF-8 with nothing but whitespace after it, so a raw field can
never splice broken text — or a second value that injects a member — into a document.
Nothing is written on refusal, so `at` does not move.

<div class="ref-item" id="std-json-put_raw_or_null"><a class="ref-name" href="#std-json-put_raw_or_null">std.json.put_raw_or_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/emit.blood#L177" target="_blank" rel="noopener" title="std.json.put_raw_or_null on GitHub">std/json/emit.blood ↗</a></div>

```blood sig
pub fn std.json.put_raw_or_null(mut out: [u8], mut at: u64, s: str)
```

The writer `@derive(std.Json)` emits for a `raw` field: [`std.json.put_raw`](std-json.html#std-json-put_raw)'s validated
write, or the JSON literal `null` when the text is not one complete JSON value. `to_json`
cannot fail, so a value the field cannot spell is refused as `null` rather than passed
through as broken or injected JSON.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let buf = std.bytes.Bytes.zeroed(32)
let out = buf.slice_mut(0, 32)
let at: u64 = 0
std.json.put_raw_or_null(mut out, mut at, "[1, 2]")
std.json.put(mut out, mut at, " ")
std.json.put_raw_or_null(mut out, mut at, "1, 2")
std.sys.Stdio.write_out("${std.text.from_utf8_lossy(out[0..at])}\n")?
```

<div class="ref-item" id="std-json-put_str"><a class="ref-name" href="#std-json-put_str">std.json.put_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/emit.blood#L594" target="_blank" rel="noopener" title="std.json.put_str on GitHub">std/json/emit.blood ↗</a></div>

```blood sig
pub fn std.json.put_str(mut out: [u8], mut at: u64, s: str)
```

Writes `s` as a quoted RFC 8259 JSON string into `out` at `at`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let buf = std.bytes.Bytes.zeroed(32)
let out = buf.slice_mut(0, 32)
let at: u64 = 0
std.json.put_str(mut out, mut at, "a\tb")
std.sys.Stdio.write_out("${std.text.from_utf8_lossy(out[0..at])} ($at bytes)\n")?
```

<div class="ref-item" id="std-json-put_str_bytes"><a class="ref-name" href="#std-json-put_str_bytes">std.json.put_str_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/emit.blood#L588" target="_blank" rel="noopener" title="std.json.put_str_bytes on GitHub">std/json/emit.blood ↗</a></div>

```blood sig
pub fn std.json.put_str_bytes(mut out: [u8], mut at: u64, bytes: [u8])
```

Writes valid UTF-8 `bytes` as a quoted RFC 8259 JSON string into `out` at `at`, escaping
`0x00..0x1f`, `"`, and `\` (leaving `0x7f` and valid UTF-8 bytes unescaped). Runs `>= 32`
bytes scan via 128-byte SIMD; shorter strings complete in a single fused SWAR/SIMD scan-and-copy.

<div class="ref-item" id="std-json-raw_value_at"><a class="ref-name" href="#std-json-raw_value_at">std.json.raw_value_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/parse.blood#L1710" target="_blank" rel="noopener" title="std.json.raw_value_at on GitHub">std/json/parse.blood ↗</a></div>

```blood sig
pub fn std.json.raw_value_at(bytes: [u8], mut at: u64, depth: u64) -> str fails { std.json.Bad }
```

The exact source text of one complete JSON value at `at`, moving `at` past it: what
`@std.Json(raw: true)` reads into a `str` field. The value is validated as JSON at
`depth` enclosing containers (`skip_value_at`) and its bytes must be valid UTF-8, so the
returned text is a JSON value a writer can put back unquoted. Whitespace around the value
is not part of it; whitespace inside it is kept verbatim.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let src: [u8] = "{\"meta\":  {\"k\": [1, 2]} , \"x\": 1}"
let at: u64 = 8
let raw = std.json.raw_value_at(src, mut at, 1)?
std.sys.Stdio.write_out("${raw}\n")?
std.sys.Stdio.write_out("at is now $at\n")?
```

<div class="ref-item" id="std-json-scan_string_span"><a class="ref-name" href="#std-json-scan_string_span">std.json.scan_string_span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/parse.blood#L670" target="_blank" rel="noopener" title="std.json.scan_string_span on GitHub">std/json/parse.blood ↗</a></div>

```blood sig
pub fn std.json.scan_string_span(bytes: [u8], at: u64, surrogates: std.json.Surrogates) -> Option<std.json.StringSpan>
```

Validates one quoted JSON string opening at `bytes[at]` without allocating: rejects raw
control bytes (`< 0x20`), invalid or truncated escapes, invalid UTF-8, unclosed quotes, and
unpaired surrogate escapes when `surrogates` is `Surrogates.Reject`.

<div class="ref-item" id="std-json-skip_unit_variant"><a class="ref-name" href="#std-json-skip_unit_variant">std.json.skip_unit_variant</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json.blood#L1337" target="_blank" rel="noopener" title="std.json.skip_unit_variant on GitHub">std/json.blood ↗</a></div>

```blood sig
pub fn std.json.skip_unit_variant(bytes: [u8], mut at: u64, depth: u64, name: str) fails { std.json.Bad }
```

The rest of a wrapped variant that holds nothing, `{"Name":` already read: an object whose
members are all skipped, then the `}` closing the wrapper. `depth` is the enum's own reading
depth and `name` the enum's name, which a missing `{` reports. Every derived enum shares this
one reader instead of spelling a scan for each such variant; its errors are the ones that
scan gave.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
// Called after `{"Off":` has been read.
let src: [u8] = "{\"Off\":{\"x\":1}}"
let at: u64 = 7
std.json.skip_unit_variant(src, mut at, 0, "Mode")?
std.sys.Stdio.write_out("done at $at of ${src.len}\n")?
let at2: u64 = 7
let msg = try { std.json.skip_unit_variant("{\"Off\":5}", mut at2, 0, "Mode")?; "ok" } catch { e => e.format() }
std.sys.Stdio.write_out("$msg\n")?
```

<div class="ref-item" id="std-json-skip_value"><a class="ref-name" href="#std-json-skip_value">std.json.skip_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/parse.blood#L1701" target="_blank" rel="noopener" title="std.json.skip_value on GitHub">std/json/parse.blood ↗</a></div>

```blood sig
pub fn std.json.skip_value(bytes: [u8], mut at: u64) fails { std.json.Bad }
```

Skips one complete RFC 8259 JSON value at `at`, strictly validating structure and `std.json.MAX_DEPTH`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let src: [u8] = "{\"a\":[1,2]} tail"
let at: u64 = 0
std.json.skip_value(src, mut at)?
std.sys.Stdio.write_out("value ends at byte $at\n")?
let bad: u64 = 0
let msg = try { std.json.skip_value("[1, 2", mut bad)?; "ok" } catch { e => e.format() }
std.sys.Stdio.write_out("$msg\n")?
```

<div class="ref-item" id="std-json-skip_value_at"><a class="ref-name" href="#std-json-skip_value_at">std.json.skip_value_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/parse.blood#L1696" target="_blank" rel="noopener" title="std.json.skip_value_at on GitHub">std/json/parse.blood ↗</a></div>

```blood sig
pub fn std.json.skip_value_at(bytes: [u8], mut at: u64, base_depth: u64) fails { std.json.Bad }
```

Skips one complete RFC 8259 JSON value at `at` assuming `base_depth` enclosing containers,
validating container matching (`[` vs `{`), object `key : value` structure, comma separators,
token grammar, and `std.json.MAX_DEPTH` (128) with zero heap allocations.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let src: [u8] = "[[1]]"
let at: u64 = 0
std.json.skip_value_at(src, mut at, 0)?
std.sys.Stdio.write_out("from depth 0: skipped to $at\n")?
let at2: u64 = 0
let msg = try { std.json.skip_value_at(src, mut at2, 127)?; "ok" } catch { e => e.format() }
std.sys.Stdio.write_out("from depth 127: $msg\n")?
```

<div class="ref-item" id="std-json-skip_ws"><a class="ref-name" href="#std-json-skip_ws">std.json.skip_ws</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/parse.blood#L261" target="_blank" rel="noopener" title="std.json.skip_ws on GitHub">std/json/parse.blood ↗</a></div>

```blood sig
pub fn std.json.skip_ws(bytes: [u8], at: u64) -> u64
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let src: [u8] = " \t\n  [1]"
let at = std.json.skip_ws(src, 0)
std.sys.Stdio.write_out("value starts at byte $at\n")?
std.sys.Stdio.write_out("already there: ${std.json.skip_ws(src, at)}\n")?
```

<div class="ref-item" id="std-json-stop_at"><a class="ref-name" href="#std-json-stop_at">std.json.stop_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/parse.blood#L336" target="_blank" rel="noopener" title="std.json.stop_at on GitHub">std/json/parse.blood ↗</a></div>

```blood sig
pub fn std.json.stop_at(bytes: [u8], from: u64) -> u64
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let s: [u8] = "abc\\def\"gh"
std.sys.Stdio.write_out("${std.json.stop_at(s, 0)}\n")?
std.sys.Stdio.write_out("${std.json.stop_at(s, 4)}\n")?
std.sys.Stdio.write_out("${std.json.stop_at("plain", 0)}\n")?
```

<div class="ref-item" id="std-json-str_encoded_len"><a class="ref-name" href="#std-json-str_encoded_len">std.json.str_encoded_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/emit.blood#L613" target="_blank" rel="noopener" title="std.json.str_encoded_len on GitHub">std/json/emit.blood ↗</a></div>

```blood sig
pub fn std.json.str_encoded_len(s: str) -> u64
```

How many bytes `s` takes as a JSON string (`put_str`), without writing one.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.json.str_encoded_len("abc")}\n")?
std.sys.Stdio.write_out("${std.json.str_encoded_len("a\"b\n")} = len of ${std.json.encode("a\"b\n")}\n")?
```

<div class="ref-item" id="std-json-try_push_str_bytes_spare"><a class="ref-name" href="#std-json-try_push_str_bytes_spare">std.json.try_push_str_bytes_spare</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/emit.blood#L773" target="_blank" rel="noopener" title="std.json.try_push_str_bytes_spare on GitHub">std/json/emit.blood ↗</a></div>

```blood sig
pub fn std.json.try_push_str_bytes_spare(mut w: std.bytes.SpareWriter, bytes: [u8]) -> bool
```

Appends valid UTF-8 `bytes` as a quoted RFC 8259 JSON string (`"..."`) into `w` when its full
encoded length fits in `w.remaining()`, escaping `0x00..0x1f`, `"`, and `\` (leaving `0x7f` and
UTF-8 bytes `>= 0x80` unescaped). Returns `false` without advancing `w` when `w` is too short.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let b = std.bytes.Bytes.new()
let ok = false
let n = b.write_spare(16, { mut w => ok = std.json.try_push_str_bytes_spare(mut w, "hi\n") })
std.sys.Stdio.write_out("fit: $ok, wrote $n: ${b.to_str()?}\n")?
let n2 = b.write_spare(4, { mut w => ok = std.json.try_push_str_bytes_spare(mut w, "too long") })
std.sys.Stdio.write_out("fit: $ok, wrote $n2\n")?
```


## Constants

<div class="ref-item" id="std-json-DEFAULT_MAX_PRETTY_OUTPUT"><a class="ref-name" href="#std-json-DEFAULT_MAX_PRETTY_OUTPUT">std.json.DEFAULT_MAX_PRETTY_OUTPUT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/emit.blood#L905" target="_blank" rel="noopener" title="std.json.DEFAULT_MAX_PRETTY_OUTPUT on GitHub">std/json/emit.blood ↗</a></div>

```blood sig
pub const std.json.DEFAULT_MAX_PRETTY_OUTPUT: u64
```

Hard ceiling (64 MiB) on the default output budget used when `PrettyOptions.max_output == 0`,
preventing hostile depth × indent amplification from exhausting memory.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
let n = std.json.DEFAULT_MAX_PRETTY_OUTPUT
std.sys.Stdio.write_out("$n bytes = ${n / 1024 / 1024} MiB\n")?
```

<div class="ref-item" id="std-json-MAX_DEPTH"><a class="ref-name" href="#std-json-MAX_DEPTH">std.json.MAX_DEPTH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/dom.blood#L137" target="_blank" rel="noopener" title="std.json.MAX_DEPTH on GitHub">std/json/dom.blood ↗</a></div>

```blood sig
pub const std.json.MAX_DEPTH: u64
```

How deep a typed `from_json` may nest before it refuses: every level is another recursive
call, so a host's stack is the real bound and 128 keeps the worst case small.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.json.MAX_DEPTH}\n")?
let ok = "${std.text.repeat("[", 128)}${std.text.repeat("]", 128)}"
let deep = "[$ok]"
std.sys.Stdio.write_out("128 levels: ${std.json.Value.parse(ok)?.is_array()}\n")?
let msg = try { "${std.json.Value.parse(deep)?}" } catch { e => e.format() }
std.sys.Stdio.write_out("129 levels: $msg\n")?
```

<div class="ref-item" id="std-json-MAX_PRETTY_INDENT"><a class="ref-name" href="#std-json-MAX_PRETTY_INDENT">std.json.MAX_PRETTY_INDENT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/emit.blood#L901" target="_blank" rel="noopener" title="std.json.MAX_PRETTY_INDENT on GitHub">std/json/emit.blood ↗</a></div>

```blood sig
pub const std.json.MAX_PRETTY_INDENT: u64
```

Largest per-level indentation width `std.json.PrettyOptions.indent` honors before clamping,
preventing an untrusted or huge indent value from causing unbounded output allocation or CPU work.

<div class="ref-item" id="std-json-MAX_VALUE_DEPTH"><a class="ref-name" href="#std-json-MAX_VALUE_DEPTH">std.json.MAX_VALUE_DEPTH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/json/dom.blood#L145" target="_blank" rel="noopener" title="std.json.MAX_VALUE_DEPTH on GitHub">std/json/dom.blood ↗</a></div>

```blood sig
pub const std.json.MAX_VALUE_DEPTH: u64
```

The deepest a `Value` document may nest when the caller says its stack holds that much
([`std.json.decode_value_bytes`](std-json.html#std-json-decode_value_bytes)). `jq` 1.7.1 stops at 256 nested containers, so a program
that mirrors it reads exactly the documents `jq` reads and refuses the rest with a depth
sentence. (`jq` 1.8 raised its own ceiling to 10,000; this stays at 1.7.1's because the
installed bjq documents that oracle.) The default stays [`std.json.MAX_DEPTH`](std-json.html#std-json-MAX_DEPTH), because the
reader is recursive and every other caller shares whatever stack this process happens to have.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.json.Bad, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.json.MAX_VALUE_DEPTH}\n")?
let deep = "${std.text.repeat("[", 300)}${std.text.repeat("]", 300)}"
// Asking for more than MAX_VALUE_DEPTH still stops there.
let msg = try { "${std.json.decode_value_bytes(deep, 1000)?.len()}" } catch { e => e.format() }
std.sys.Stdio.write_out("$msg\n")?
```


## Trait implementations

<p class="ref-impls"><code id="std-Eq_for_PullState">Eq for std.PullState</code> <code id="std-Json_for_bool">std.Json for bool</code> <code id="std-Json_for_BTreeMap_str_T">impl&lt;T: std.Json> std.Json for std.BTreeMap&lt;str, T></code> <code id="std-Json_for_f32">std.Json for f32</code> <code id="std-Json_for_f64">std.Json for f64</code> <code id="std-Json_for_i16">std.Json for i16</code> <code id="std-Json_for_i32">std.Json for i32</code> <code id="std-Json_for_i64">std.Json for i64</code> <code id="std-Json_for_i8">std.Json for i8</code> <code id="std-Json_for_json_Number">std.Json for std.json.Number</code> <code id="std-Json_for_json_Token">std.Json for std.json.Token</code> <code id="std-Json_for_json_Value">std.Json for std.json.Value</code> <code id="std-Json_for_Map_str_T">impl&lt;T: std.Json> std.Json for std.Map&lt;str, T></code> <code id="std-Json_for_Option">impl&lt;T: std.Json> std.Json for std.Option&lt;T></code> <code id="std-Json_for_OrderedMap_str_T">impl&lt;T: std.Json> std.Json for std.OrderedMap&lt;str, T></code> <code id="std-Json_for_str">std.Json for str</code> <code id="std-Json_for_tuple2_A_B">impl&lt;A: std.Json, B: std.Json> std.Json for (A, B)</code> <code id="std-Json_for_tuple3_A_B_C">impl&lt;A: std.Json, B: std.Json, C: std.Json> std.Json for (A, B, C)</code> <code id="std-Json_for_tuple4_A_B_C_D">impl&lt;A: std.Json, B: std.Json, C: std.Json, D: std.Json> std.Json for (A, B, C, D)</code> <code id="std-Json_for_u16">std.Json for u16</code> <code id="std-Json_for_u32">std.Json for u32</code> <code id="std-Json_for_u64">std.Json for u64</code> <code id="std-Json_for_u8">std.Json for u8</code> <code id="std-Json_for_Vec">impl&lt;T: std.Json> std.Json for std.Vec&lt;T></code> <code id="std-json-Eq_for_Bad">std.Eq for std.json.Bad</code> <code id="std-json-Eq_for_DecodedEscape">std.Eq for std.json.DecodedEscape</code> <code id="std-json-Eq_for_FeedResult">Eq for std.json.FeedResult</code> <code id="std-json-Eq_for_FramerError">Eq for std.json.FramerError</code> <code id="std-json-Eq_for_FramerOptions">Eq for std.json.FramerOptions</code> <code id="std-json-Eq_for_Kind">std.Eq for std.json.Kind</code> <code id="std-json-Eq_for_Location">std.Eq for std.json.Location</code> <code id="std-json-Eq_for_Number">std.Eq for std.json.Number</code> <code id="std-json-Eq_for_PutStrOptions">std.Eq for std.json.PutStrOptions</code> <code id="std-json-Eq_for_StringSpan">std.Eq for std.json.StringSpan</code> <code id="std-json-Eq_for_Surrogates">std.Eq for std.json.Surrogates</code> <code id="std-json-Eq_for_TapeNode">std.Eq for std.json.TapeNode</code> <code id="std-json-Eq_for_Token">std.Eq for std.json.Token</code> <code id="std-json-Eq_for_Utf8Check">std.Eq for std.json.Utf8Check</code> <code id="std-json-Eq_for_Value">std.Eq for std.json.Value</code> <code id="std-json-Eq_for_ValueSpan">Eq for std.json.ValueSpan</code> <code id="std-json-Json_for_FieldPatch">impl&lt;T: std.Json> std.Json for std.FieldPatch&lt;T></code> <code id="std-json-Show_for_Bad">std.Show for std.json.Bad</code> <code id="std-json-Show_for_DecodedEscape">std.Show for std.json.DecodedEscape</code> <code id="std-json-Show_for_FeedResult">Show for std.json.FeedResult</code> <code id="std-json-Show_for_FramerError">Show for std.json.FramerError</code> <code id="std-json-Show_for_FramerOptions">Show for std.json.FramerOptions</code> <code id="std-json-Show_for_Kind">std.Show for std.json.Kind</code> <code id="std-json-Show_for_Location">std.Show for std.json.Location</code> <code id="std-json-Show_for_Number">std.Show for std.json.Number</code> <code id="std-json-Show_for_PutStrOptions">std.Show for std.json.PutStrOptions</code> <code id="std-json-Show_for_StringSpan">std.Show for std.json.StringSpan</code> <code id="std-json-Show_for_Surrogates">std.Show for std.json.Surrogates</code> <code id="std-json-Show_for_Token">std.Show for std.json.Token</code> <code id="std-json-Show_for_ValueSpan">Show for std.json.ValueSpan</code> <code id="std-JsonSchema_for_bool">std.JsonSchema for bool</code> <code id="std-JsonSchema_for_BTreeMap_str_T">impl&lt;T: std.JsonSchema> std.JsonSchema for std.BTreeMap&lt;str, T></code> <code id="std-JsonSchema_for_f32">std.JsonSchema for f32</code> <code id="std-JsonSchema_for_f64">std.JsonSchema for f64</code> <code id="std-JsonSchema_for_FieldPatch">impl&lt;T: std.JsonSchema> std.JsonSchema for std.FieldPatch&lt;T></code> <code id="std-JsonSchema_for_i16">std.JsonSchema for i16</code> <code id="std-JsonSchema_for_i32">std.JsonSchema for i32</code> <code id="std-JsonSchema_for_i64">std.JsonSchema for i64</code> <code id="std-JsonSchema_for_i8">std.JsonSchema for i8</code> <code id="std-JsonSchema_for_json_Number">std.JsonSchema for std.json.Number</code> <code id="std-JsonSchema_for_json_Value">std.JsonSchema for std.json.Value</code> <code id="std-JsonSchema_for_Map_str_T">impl&lt;T: std.JsonSchema> std.JsonSchema for std.Map&lt;str, T></code> <code id="std-JsonSchema_for_Option">impl&lt;T: std.JsonSchema> std.JsonSchema for std.Option&lt;T></code> <code id="std-JsonSchema_for_OrderedMap_str_T">impl&lt;T: std.JsonSchema> std.JsonSchema for std.OrderedMap&lt;str, T></code> <code id="std-JsonSchema_for_str">std.JsonSchema for str</code> <code id="std-JsonSchema_for_tuple2_A_B">impl&lt;A: std.JsonSchema, B: std.JsonSchema> std.JsonSchema for (A, B)</code> <code id="std-JsonSchema_for_tuple3_A_B_C">impl&lt;A: std.JsonSchema, B: std.JsonSchema, C: std.JsonSchema> std.JsonSchema for (A, B, C)</code> <code id="std-JsonSchema_for_tuple4_A_B_C_D">impl&lt;A: std.JsonSchema, B: std.JsonSchema, C: std.JsonSchema, D: std.JsonSchema> std.JsonSchema for (A, B, C, D)</code> <code id="std-JsonSchema_for_u16">std.JsonSchema for u16</code> <code id="std-JsonSchema_for_u32">std.JsonSchema for u32</code> <code id="std-JsonSchema_for_u64">std.JsonSchema for u64</code> <code id="std-JsonSchema_for_u8">std.JsonSchema for u8</code> <code id="std-JsonSchema_for_Vec">impl&lt;T: std.JsonSchema> std.JsonSchema for std.Vec&lt;T></code> <code id="std-Show_for_json_Value">std.Show for std.json.Value</code></p>


## Files

| File | Items |
|---|---|
| [std/json.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/json.blood) | 20 |
| [std/json/cursor.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/json/cursor.blood) | 67 |
| [std/json/doc.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/json/doc.blood) | 46 |
| [std/json/dom.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/json/dom.blood) | 11 |
| [std/json/emit.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/json/emit.blood) | 27 |
| [std/json/encode.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/json/encode.blood) | 4 |
| [std/json/framer.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/json/framer.blood) | 16 |
| [std/json/parse.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/json/parse.blood) | 16 |
| [std/json/patch.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/json/patch.blood) | 1 |
| [std/json/schema.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/json/schema.blood) | 2 |
| [std/json/value.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/json/value.blood) | 23 |
| [std/json/writer.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/json/writer.blood) | 43 |

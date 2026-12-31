---
title: proto
description: Protobuf encoding, decoding and code generation. 245 public items.
---

```sh
blood pkg add proto
```

This page has the README from [pkg/proto](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/proto) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

| Package | What it does |
|---|---|
| `proto` | Protobuf encoding, decoding and code generation. |
| `proto.gen` | Protobuf encoding, decoding and code generation. |

Reusable Protobuf wire codecs and typed field helpers for Blood-generated message codecs. Pure
Blood (`caps: []`), no FFI, no I/O, no schema parser or generator. The schema generator emits
message structs and calls this package; see [`pkg/proto/gen`](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/proto/gen) (`proto.gen`, invoked by `apps/bproto`) for schema parsing and
code generation.

```blood show
let w = proto.Writer.new()
w.string(1, "run-7")
w.enum_i32(2, Stage.to_i32(.Test))
if msg.duration_ms is .Some(v) { w.present_uint64(3, v) }
w.packed_uint32(4, msg.counts.view_of())
if msg.child is .Some(c) {
    let bytes = Child.encode(c)
    w.message(5, bytes.view_of())
}
w.unknown_fields(msg.unknown)
let wire = w.finish()
```

## Writer

`Writer.new()`, `with_capacity(n)`, `len()`, `view_of()`, `clear()`, `finish() -> Vec<u8>`,
`finish_bytes() -> std.bytes.Bytes`. Field writers take a refined `proto.FieldNumber` in
`1..=536_870_911` and are infallible. Default-eliding proto3 writers omit defaults:
`uint32`, `uint64`, `int32`, `int64`, `sint32`, `sint64`, `bool`, `enum_i32`,
`fixed32`, `sfixed32`, `float`, `fixed64`, `sfixed64`, `double`, `string`, `bytes`.
`float`/`double` omit only `+0.0` raw bits, so `-0.0` and NaN are written.

Use `present_<type>` for optional fields, active oneof arms and map entry keys and values,
including defaults. `message(field, payload)` always emits the tag and length, so an empty
submessage keeps presence. `group(field, payload)` writes start tag, content and matching end
tag. Packed numeric writers (`packed_uint32`, `packed_uint64`, `packed_int32`,
`packed_int64`, `packed_sint32`, `packed_sint64`, `packed_bool`, `packed_enum_i32`,
`packed_fixed32`, `packed_sfixed32`, `packed_float`, `packed_fixed64`,
`packed_sfixed64`, `packed_double`) emit nothing for an empty slice. `raw(bytes)`,
`raw_varint(value)` and `unknown_fields(u)` append raw wire bytes. `UnknownFields` also
provides `iter()`, `get(field)`, `remove(field)` and `merge(other)` for structured inspection
and in-place editing of retained fields in wire order.

## Reader

`Reader.new(data, opts)` checks `max_message_bytes`; `next(data)?` returns
`Option<Field>`, stopping at the end of the reader's slice, and leaves the reader's cursor and field
count unchanged on error.

```blood show
let r = proto.Reader.new(data, opts)?
while r.next(data)? is .Some(f) {
    match f.number() {
        1 if f.wire() is .LengthDelimited => msg.run_id = r.string(data, f)?,
        2 if f.wire() is .Varint => msg.stage = Stage.from_i32(r.enum_i32(data, f)?),
        3 if f.wire() is .Varint => msg.duration_ms = .Some(r.uint64(data, f)?),
        4 if f.wire() is .Varint | .LengthDelimited => r.read_repeated_uint32(data, f, mut msg.counts)?,
        5 if f.wire() is .LengthDelimited => {
            let sub = r.child(data, f)?
            // decode field 5's submessage with `sub` and the same `data`
        },
        _ => r.keep_unknown(data, f, mut msg.unknown)?,
    }
}
```

`Field` carries `number()`, `wire()`, `start()`, `end()`, `raw(data)` and
`payload(data)`. Typed readers check the wire type and fail `UnexpectedWire` otherwise:

- varint: `uint64`, `uint32`, `int64`, `int32`, `sint32`, `sint64`, `bool`,
  `enum_i32`
- fixed little-endian: `fixed32`, `sfixed32`, `float`, `fixed64`, `sfixed64`,
  `double`
- length-delimited: `string` (validates UTF-8, returns owned `str`, fails `InvalidUtf8` at
  the absolute byte offset), `bytes_view` (borrowed raw payload), `bytes` (owned `Vec<u8>`),
  `child` (nested message / map entry reader at `depth + 1`), `group` (child reader over a
  group's content without its end tag)
- repeated numeric: `read_repeated_*` appends one unpacked value or all values from a packed
  `.LengthDelimited` payload, accepting both forms. Bad packed fixed widths fail
  `BadPackedLength`; packed varints fail like scalar varints and leave `out` at its prior length.
  Repeated strings, bytes and
  messages can be pushed by the generated loop from the singular reader.
- unknown: `keep_unknown(data, f, mut unknown)?` copies the complete encoded field, including
  nested group content and end tag, in wire order unless `discard_unknown` is set; it enforces
  `max_unknown_bytes` with `UnknownLimit`.

All readers share one immutable `data` slice: child readers keep absolute offsets, so pass the
same slice to every child method. `Reader` is `Copy`; call sites that pass a reader into a
helper with a `mut r` parameter write `mut r` as Blood requires.

## Wire rules and errors

- Tags are base-128 varints decoded to a 32-bit key: key values above `0xFFFFFFFF` fail
  `InvalidKey`, field number 0 fails `InvalidFieldNumber`, wire types 6/7 fail
  `InvalidWireType`. Keys encode field number in the upper 29 bits and wire type in the low 3.
- Varints accept 1..10 bytes. EOF fails `TruncatedVarint`; a 10th byte above `1` (including a
  continuation bit) fails `VarintOverflow`. Non-minimal encodings inside 10 bytes are accepted;
  the writer always emits minimal varints.
- `int32`/`int64` use two's-complement varints; negative `int32` encodes sign-extended as 10
  bytes. Decoding keeps the low 32/64 bits. `sint32`/`sint64` use zigzag. `bool` is any
  nonzero varint.
- Fixed32/64 require 4/8 bytes (`TruncatedFixed`). Length prefixes must fit the remaining bytes
  (`LengthOutOfBounds`). Floats decode from raw IEEE bits.
- Groups skip their full nested content under the same depth and field budgets; mismatched end
  tags fail `MismatchedEndGroup`, top-level end tags `UnexpectedEndGroup`, EOF
  `UnterminatedGroup`. Proto3 generated codecs route groups to `keep_unknown`.

`Options` defaults: `max_message_bytes = 4_194_304`, `max_depth = 100`,
`max_fields = 1_048_576`, `max_unknown_bytes = 4_194_304`, `discard_unknown = false`.
`max_depth` counts nested messages and groups (a child reader is `depth + 1`);
`max_fields` counts keys parsed per message, including keys skipped inside groups;
`max_message_bytes` is checked at `Reader.new`; `max_unknown_bytes` bounds one
`UnknownFields` through `keep_unknown`. Every failure is `proto.Error { at, fault }` with
absolute byte offsets.

## Generated codec shape

```blood show
@derive(Eq, Show, std.Default)
pub struct Child {
    pub a: i32 = 0
    pub note: str = ""
    pub unknown: proto.UnknownFields = proto.UnknownFields.empty()
}

pub fn Child.encode(c: Child) -> Vec<u8> {
    let w = proto.Writer.new()
    w.int32(1, c.a)
    w.string(2, c.note)
    w.unknown_fields(c.unknown)
    w.finish()
}

pub fn Child.decode(data: [u8], opts: proto.Options) -> Child fails { proto.Error } {
    let c = Child {}
    let r = proto.Reader.new(data, opts)?
    Child.merge_reader(move c, mut r, data)?
}

pub fn Child.merge_reader(move c: Child, mut r: proto.Reader, data: [u8])
    -> Child fails { proto.Error } {
    let out: Child = c
    while r.next(data)? is .Some(f) {
        match f.number() {
            1 if f.wire() is .Varint => out.a = r.int32(data, f)?,
            2 if f.wire() is .LengthDelimited => out.note = r.string(data, f)?,
            _ => r.keep_unknown(data, f, mut out.unknown)?,
        }
    }
    out
}
```

Generated decoders treat a known number with an incompatible wire type as unknown.
Malformed payloads on a matching wire type still fail. Packable repeated fields accept
both packed and unpacked values regardless of the schema's encoding preference.

Open enums emit `Unknown(i32)` and an explicit `impl std.Default` (Blood does not derive
`Default` on enums). Nested messages use `r.child` + `Type.merge_reader` so repeated
occurrences merge. Map entries use a child reader and supply defaults for missing keys
(field 1) and values (field 2). The [generated codec tests](https://github.com/anomalyco/blood/blob/v0.0.29/apps/bproto/generated_tests.blood)
check these rules against exact wire vectors.

## Tests

```sh
blood test apps/bproto/ pkg/proto/
```

Vectors include the Protobuf encoding guide's `uint64 150` (`08 96 01`), `"testing"`,
packed `[3, 270, 86942]` (`22 06 03 8e 02 9e a7 05`), signed/zigzag bounds, fixed little-endian
and IEEE-754 floats, plus malformed keys, varints, lengths, UTF-8, packed payloads, groups,
unknown fields and limit boundaries. Run with `BLOOD_RT_SCRUB=1 BLOOD_RT_NOCACHE=1 blood test --engine native pkg/proto/`
to check native memory paths.

## Not here

Schema parsing/code generation, gRPC framing/status/transport, compression, and `google.protobuf.*`
well-known wrappers live outside this package. `FieldNumber` enforces the wire range only; schema
validation (duplicate/reserved numbers, proto3 rules) belongs to the generator.

## proto.gen

Pure-Blood (`caps: []`) Protobuf v3 schema front end and deterministic code generator. No FFI and
no file I/O: CLI handling, import loading from disk, and output writes live in
[`apps/bproto`](https://github.com/anomalyco/blood/blob/v0.0.29/apps/bproto/README.md).

### What it generates

- **`<stem>.pb.blood`** (`generate/generate.blood`, `generate/types.blood`, `generate/codec.blood`): open
  enums, message structs with `write`/`encode`/`decode`/`merge_reader` calling
  [`pkg/proto`](pkg-proto), oneof enums, synthetic map-entry structs, and per-service
  method descriptors (`<SERVICE>_SERVICE`, `proto.MethodDesc` constants, `<SERVICE>_METHODS`).
  Messages that hold a map field, or reach one through singular, optional, or oneof message
  fields, also emit an opaque owning `Merger` companion struct (`new`, `merge_reader`, `finish`)
  so repeated merges reuse one lazy `std.BTreeMap` key index per map field.
  A declared `UNKNOWN` becomes `Unknown_` and a field or oneof named `unknown` becomes
  `unknown_`, leaving `Unknown(i32)` and `unknown` for unrecognized wire data. Enum and
  oneof variants starting with a digit after conversion take a `V` prefix.
- **`<stem>.grpc.blood`** (`generate/grpc.blood`): optional typed gRPC sidecars for files declaring
  services (client, call/stream handles, server trait, and `grpc.ServerHandler` dispatcher calling
  [`pkg/grpc`](pkg-grpc)). Consuming packages need direct `grpc` and `tls`
  (`Dep { name: "tls", caps: [.Fs] }`) dependencies because emitted client and call/stream methods
  declare `tls.Tls` in `needs`. Message-only files emit no sidecar.
- **`bproto.manifest`** (`render_manifest`): sorted tab-separated rows of `source_sha256`,
  `source_path`, and `output_path`. For descriptor inputs, `render_descriptor_manifest`
  uses a distinct header and prepends the SHA-256 of each output to its row.

### Main entrypoints

- **`.proto` sources (`api.blood`):** `build_schema`, `build_schema_grpc`, `build_one`,
  `build_one_grpc`. The `*_grpc` variants include names emitted only by `.grpc.blood` sidecars.
- **Descriptor sets (`descriptor.blood`):** `build_schema_from_descriptor`,
  `build_schema_from_descriptor_grpc` decode binary
  `google.protobuf.FileDescriptorSet` bytes into the same `RawFile` AST as `parse_proto`
  (`lexer.blood`, `parse.blood`), sharing `build_from_raw` validation (`resolve.blood`,
  `validate.blood`).
- **Reverse emission (`emit_proto.blood`, `descriptor_write.blood`):** `emit_proto_with`, `emit_proto_all` (canonical byte-stable `proto3` and `edition = "2024"` text with sorted imports, `reserved`, `deprecated`, and `///` comments), plus `encode_descriptor_set` (binary `FileDescriptorSet` + `SourceCodeInfo` over `proto.Writer`).
- **Lockfile & breaking checks (`lock.blood`, `breaking.blood`):** `build_lock`, `render_lock`, `parse_lock` (SHA-256-sealed canonical `proto.lock`), and `check_breaking` / `render_breaking` across `WIRE`, `WIRE_JSON`, `PACKAGE`, and `FILE` tiers.
- **Emission (`generate/generate.blood`, `generate/grpc.blood`):** `generate_content`, `generate_file`,
  `generate_all`, `generate_selected`, `render_manifest`; gRPC sidecars use `generate_grpc_content`,
  `generate_grpc_file`, `generate_all_grpc`, `generate_selected_grpc`. `render_diagnostics`
  (`model.blood`) formats `SchemaResult.diagnostics`.

### Limits

A schema holds at most `MAX_SCHEMA_FILES` (8,192) files and nests messages at most
`MAX_NESTING_DEPTH` (100) levels. Larger inputs return a diagnostic and no schema.

### See also

- CLI flags, exit codes, and path/manifest safety: [`apps/bproto/README.md`](https://github.com/anomalyco/blood/blob/v0.0.29/apps/bproto/README.md)
- Wire codecs and decoding limits: [`pkg/proto/README.md`](pkg-proto)
- Tests (`proto_gen_tests.blood`, `generate_grpc_tests.blood`, `descriptor_tests.blood`,
  `diag_tests.blood`): run `blood test pkg/proto/gen/`.

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="proto-Error"><a class="ref-name" href="#proto-Error">proto.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/types.blood#L95" target="_blank" rel="noopener" title="proto.Error on GitHub">pkg/proto/types.blood ↗</a></div>

```blood sig
pub struct proto.Error { at: u64, fault: Fault }
```

A decoder or helper error with the absolute byte offset in the message slice.

<div class="ref-item" id="proto-Field"><a class="ref-name" href="#proto-Field">proto.Field</a><a class="ref-of" href="#of-proto-Field">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood#L8" target="_blank" rel="noopener" title="proto.Field on GitHub">pkg/proto/reader.blood ↗</a></div>

```blood sig
pub struct proto.Field
```

One parsed field. Its offsets and decoded varint/length are absolute in the message slice
`Reader.next` iterated; fields are private so every instance came from a checked reader.

<div class="ref-members" id="of-proto-Field">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="proto-Field-end" data-of="proto.Field"><a class="ref-name" href="#proto-Field-end">proto.Field.end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood#L37" target="_blank" rel="noopener" title="proto.Field.end on GitHub">pkg/proto/reader.blood ↗</a></div>

```blood sig
pub fn proto.Field.end(f: Field) -> u64
```

Absolute offset just past the field (for a group, past its end tag).

<div class="ref-item" id="proto-Field-number" data-of="proto.Field"><a class="ref-name" href="#proto-Field-number">proto.Field.number</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood#L25" target="_blank" rel="noopener" title="proto.Field.number on GitHub">pkg/proto/reader.blood ↗</a></div>

```blood sig
pub fn proto.Field.number(f: Field) -> u32
```

The validated field number (`1..=536_870_911`).

<div class="ref-item" id="proto-Field-payload" data-of="proto.Field"><a class="ref-name" href="#proto-Field-payload">proto.Field.payload</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood#L48" target="_blank" rel="noopener" title="proto.Field.payload on GitHub">pkg/proto/reader.blood ↗</a></div>

```blood sig
pub fn proto.Field.payload(f: Field, data: [u8]) -> [u8]
```

Raw value bytes: the encoded varint/fixed bytes, the length-delimited payload, or a group's
content without its end tag.

<div class="ref-item" id="proto-Field-raw" data-of="proto.Field"><a class="ref-name" href="#proto-Field-raw">proto.Field.raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood#L41" target="_blank" rel="noopener" title="proto.Field.raw on GitHub">pkg/proto/reader.blood ↗</a></div>

```blood sig
pub fn proto.Field.raw(f: Field, data: [u8]) -> [u8]
```

The complete encoded field bytes, including key, length prefix and group end tag.

<div class="ref-item" id="proto-Field-start" data-of="proto.Field"><a class="ref-name" href="#proto-Field-start">proto.Field.start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood#L33" target="_blank" rel="noopener" title="proto.Field.start on GitHub">pkg/proto/reader.blood ↗</a></div>

```blood sig
pub fn proto.Field.start(f: Field) -> u64
```

Absolute offset of the field's key byte in the message slice.

<div class="ref-item" id="proto-Field-wire" data-of="proto.Field"><a class="ref-name" href="#proto-Field-wire">proto.Field.wire</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood#L29" target="_blank" rel="noopener" title="proto.Field.wire on GitHub">pkg/proto/reader.blood ↗</a></div>

```blood sig
pub fn proto.Field.wire(f: Field) -> WireType
```

The field's wire type.

</div>

<div class="ref-item" id="proto-gen-BreakingChange"><a class="ref-name" href="#proto-gen-BreakingChange">proto.gen.BreakingChange</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/breaking.blood#L128" target="_blank" rel="noopener" title="proto.gen.BreakingChange on GitHub">pkg/proto/gen/breaking.blood ↗</a></div>

```blood sig
pub struct proto.gen.BreakingChange { code: BreakingCode, rule: str, location: str, message: str, help: str }
```

One detected breaking change with an actionable repair hint.

<div class="ref-item" id="proto-gen-Diagnostic"><a class="ref-name" href="#proto-gen-Diagnostic">proto.gen.Diagnostic</a><a class="ref-of" href="#of-proto-gen-Diagnostic">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L65" target="_blank" rel="noopener" title="proto.gen.Diagnostic on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub struct proto.gen.Diagnostic { code: Code, file: str, span: Span, message: str, related: std.Option<Related> }
```

One schema error at a source location.

<div class="ref-members" id="of-proto-gen-Diagnostic">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="proto-gen-Diagnostic-render" data-of="proto.gen.Diagnostic"><a class="ref-name" href="#proto-gen-Diagnostic-render">proto.gen.Diagnostic.render</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L73" target="_blank" rel="noopener" title="proto.gen.Diagnostic.render on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub fn proto.gen.Diagnostic.render(d: Diagnostic) -> str
```

</div>

<div class="ref-item" id="proto-gen-EmitProtoOptions"><a class="ref-name" href="#proto-gen-EmitProtoOptions">proto.gen.EmitProtoOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/emit_proto.blood#L20" target="_blank" rel="noopener" title="proto.gen.EmitProtoOptions on GitHub">pkg/proto/gen/emit_proto.blood ↗</a></div>

```blood sig
pub struct proto.gen.EmitProtoOptions { syntax: ProtoSyntax }
```

Output options shared by the canonical `.proto` emitter and descriptor writer.

<div class="ref-item" id="proto-gen-Enum"><a class="ref-name" href="#proto-gen-Enum">proto.gen.Enum</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L421" target="_blank" rel="noopener" title="proto.gen.Enum on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub struct proto.gen.Enum { name: str, blood_name: str, full_name: str, allow_alias: bool, values: std.Vec<EnumValue>, span: Span, reserved_ranges: std.Vec<ReservedRange>, reserved_names: std.Vec<ReservedName>, deprecated: bool, doc: str }
```

<div class="ref-item" id="proto-gen-EnumValue"><a class="ref-name" href="#proto-gen-EnumValue">proto.gen.EnumValue</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L412" target="_blank" rel="noopener" title="proto.gen.EnumValue on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub struct proto.gen.EnumValue { name: str, blood_name: str, number: i32, span: Span, deprecated: bool, doc: str }
```

<div class="ref-item" id="proto-gen-Field"><a class="ref-name" href="#proto-gen-Field">proto.gen.Field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L388" target="_blank" rel="noopener" title="proto.gen.Field on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub struct proto.gen.Field { name: str, number: u32, label: Label, typ: FieldType, packed: std.Option<bool>, span: Span, json_name: std.Option<str>, deprecated: bool, doc: str }
```

<div class="ref-item" id="proto-gen-FileModel"><a class="ref-name" href="#proto-gen-FileModel">proto.gen.FileModel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L472" target="_blank" rel="noopener" title="proto.gen.FileModel on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub struct proto.gen.FileModel { path: str, package: str, imports: std.Vec<Import>, enums: std.Vec<Enum>, messages: std.Vec<Message>, services: std.Vec<Service>, deprecated: bool, source_sha256: str, from_descriptor: bool, doc: str }
```

<div class="ref-item" id="proto-gen-GeneratedFile"><a class="ref-name" href="#proto-gen-GeneratedFile">proto.gen.GeneratedFile</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L490" target="_blank" rel="noopener" title="proto.gen.GeneratedFile on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub struct proto.gen.GeneratedFile { source_path: str, output_path: str, content: str, source_sha256: str }
```

One generated output path and its deterministic file bytes.

<div class="ref-item" id="proto-gen-Import"><a class="ref-name" href="#proto-gen-Import">proto.gen.Import</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L466" target="_blank" rel="noopener" title="proto.gen.Import on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub struct proto.gen.Import { path: str, public: bool, span: Span }
```

<div class="ref-item" id="proto-gen-LockEnum"><a class="ref-name" href="#proto-gen-LockEnum">proto.gen.LockEnum</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/lock.blood#L62" target="_blank" rel="noopener" title="proto.gen.LockEnum on GitHub">pkg/proto/gen/lock.blood ↗</a></div>

```blood sig
pub struct proto.gen.LockEnum { full_name: str, name: str, allow_alias: bool, values: std.Vec<LockEnumValue>, reserved_ranges: std.Vec<LockRange>, reserved_names: std.Vec<str>, deprecated: bool }
```

Locked identity of one enum (identified across revisions by `full_name`).

<div class="ref-item" id="proto-gen-LockEnumValue"><a class="ref-name" href="#proto-gen-LockEnumValue">proto.gen.LockEnumValue</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/lock.blood#L54" target="_blank" rel="noopener" title="proto.gen.LockEnumValue on GitHub">pkg/proto/gen/lock.blood ↗</a></div>

```blood sig
pub struct proto.gen.LockEnumValue { name: str, number: i32, deprecated: bool }
```

Locked identity of one enum value.

<div class="ref-item" id="proto-gen-LockError"><a class="ref-name" href="#proto-gen-LockError">proto.gen.LockError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/lock.blood#L14" target="_blank" rel="noopener" title="proto.gen.LockError on GitHub">pkg/proto/gen/lock.blood ↗</a></div>

```blood sig
pub struct proto.gen.LockError { message: str }
```

Error returned by `parse_lock` when a lock file is malformed, unsupported, or tampered.

<div class="ref-item" id="proto-gen-LockField"><a class="ref-name" href="#proto-gen-LockField">proto.gen.LockField</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/lock.blood#L27" target="_blank" rel="noopener" title="proto.gen.LockField on GitHub">pkg/proto/gen/lock.blood ↗</a></div>

```blood sig
pub struct proto.gen.LockField { name: str, number: u32, type_name: str, label: str, map_key: str, map_value: str, json_name: str, oneof: str, packed: std.Option<bool>, deprecated: bool }
```

Locked wire and JSON identity of one message field.

- `label: str`: `"singular"`, `"optional"`, `"repeated"`, or `"map"`.

<div class="ref-item" id="proto-gen-LockFile"><a class="ref-name" href="#proto-gen-LockFile">proto.gen.LockFile</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/lock.blood#L94" target="_blank" rel="noopener" title="proto.gen.LockFile on GitHub">pkg/proto/gen/lock.blood ↗</a></div>

```blood sig
pub struct proto.gen.LockFile { path: str, package: str, syntax: str, imports: std.Vec<str>, public_imports: std.Vec<str>, enums: std.Vec<LockEnum>, messages: std.Vec<LockMessage>, services: std.Vec<LockService>, deprecated: std.Option<bool> }
```

Locked identity of one `.proto` file.

<div class="ref-item" id="proto-gen-LockMessage"><a class="ref-name" href="#proto-gen-LockMessage">proto.gen.LockMessage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/lock.blood#L43" target="_blank" rel="noopener" title="proto.gen.LockMessage on GitHub">pkg/proto/gen/lock.blood ↗</a></div>

```blood sig
pub struct proto.gen.LockMessage { full_name: str, name: str, fields: std.Vec<LockField>, reserved_ranges: std.Vec<LockRange>, reserved_names: std.Vec<str>, deprecated: bool }
```

Locked identity of one message (identified across revisions by `full_name`).

<div class="ref-item" id="proto-gen-LockMethod"><a class="ref-name" href="#proto-gen-LockMethod">proto.gen.LockMethod</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/lock.blood#L74" target="_blank" rel="noopener" title="proto.gen.LockMethod on GitHub">pkg/proto/gen/lock.blood ↗</a></div>

```blood sig
pub struct proto.gen.LockMethod { name: str, input: str, output: str, client_streaming: bool, server_streaming: bool, deprecated: bool }
```

Locked identity of one RPC method.

<div class="ref-item" id="proto-gen-LockRange"><a class="ref-name" href="#proto-gen-LockRange">proto.gen.LockRange</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/lock.blood#L20" target="_blank" rel="noopener" title="proto.gen.LockRange on GitHub">pkg/proto/gen/lock.blood ↗</a></div>

```blood sig
pub struct proto.gen.LockRange { start: i64, end: i64 }
```

Inclusive reserved tag range (`end` clamped to the protobuf domain max).

<div class="ref-item" id="proto-gen-LockService"><a class="ref-name" href="#proto-gen-LockService">proto.gen.LockService</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/lock.blood#L85" target="_blank" rel="noopener" title="proto.gen.LockService on GitHub">pkg/proto/gen/lock.blood ↗</a></div>

```blood sig
pub struct proto.gen.LockService { full_name: str, name: str, methods: std.Vec<LockMethod>, deprecated: bool }
```

Locked identity of one RPC service (identified across revisions by `full_name`).

<div class="ref-item" id="proto-gen-Message"><a class="ref-name" href="#proto-gen-Message">proto.gen.Message</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L434" target="_blank" rel="noopener" title="proto.gen.Message on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub struct proto.gen.Message { name: str, blood_name: str, full_name: str, members: std.Vec<Member>, span: Span, reserved_ranges: std.Vec<ReservedRange>, reserved_names: std.Vec<ReservedName>, deprecated: bool, doc: str }
```

<div class="ref-item" id="proto-gen-Method"><a class="ref-name" href="#proto-gen-Method">proto.gen.Method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L446" target="_blank" rel="noopener" title="proto.gen.Method on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub struct proto.gen.Method { name: str, input: str, output: str, client_streaming: bool, server_streaming: bool, span: Span, deprecated: bool, doc: str }
```

<div class="ref-item" id="proto-gen-MissingSchema"><a class="ref-name" href="#proto-gen-MissingSchema">proto.gen.MissingSchema</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/generate/generate.blood#L135" target="_blank" rel="noopener" title="proto.gen.MissingSchema on GitHub">pkg/proto/gen/generate/generate.blood ↗</a></div>

```blood sig
pub struct proto.gen.MissingSchema { path: str }
```

<div class="ref-item" id="proto-gen-Oneof"><a class="ref-name" href="#proto-gen-Oneof">proto.gen.Oneof</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L400" target="_blank" rel="noopener" title="proto.gen.Oneof on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub struct proto.gen.Oneof { name: str, fields: std.Vec<Field>, span: Span, doc: str }
```

<div class="ref-item" id="proto-gen-ProtoLock"><a class="ref-name" href="#proto-gen-ProtoLock">proto.gen.ProtoLock</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/lock.blood#L124" target="_blank" rel="noopener" title="proto.gen.ProtoLock on GitHub">pkg/proto/gen/lock.blood ↗</a></div>

```blood sig
pub struct proto.gen.ProtoLock
```

Signed, deterministic `proto.lock` document.
Fields are private and JSON decoding stays behind `parse_lock` so external callers
cannot construct or mutate an unverified snapshot.

<div class="ref-item" id="proto-gen-RawEnum"><a class="ref-name" href="#proto-gen-RawEnum">proto.gen.RawEnum</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L158" target="_blank" rel="noopener" title="proto.gen.RawEnum on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub struct proto.gen.RawEnum { name: str, values: std.Vec<RawEnumValue>, allow_alias: bool, reserved_ranges: std.Vec<ReservedRange>, reserved_names: std.Vec<ReservedName>, deprecated: bool, span: Span }
```

<div class="ref-item" id="proto-gen-RawEnumValue"><a class="ref-name" href="#proto-gen-RawEnumValue">proto.gen.RawEnumValue</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L139" target="_blank" rel="noopener" title="proto.gen.RawEnumValue on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub struct proto.gen.RawEnumValue { name: str, number: i64, deprecated: bool, span: Span }
```

<div class="ref-item" id="proto-gen-RawField"><a class="ref-name" href="#proto-gen-RawField">proto.gen.RawField</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L114" target="_blank" rel="noopener" title="proto.gen.RawField on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub struct proto.gen.RawField { name: str, number: i64, label: RawLabel, type_name: str, is_map: bool, map_key: str, map_value: str, packed: std.Option<bool>, json_name: std.Option<str>, deprecated: bool, span: Span }
```

<div class="ref-item" id="proto-gen-RawFile"><a class="ref-name" href="#proto-gen-RawFile">proto.gen.RawFile</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L202" target="_blank" rel="noopener" title="proto.gen.RawFile on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub struct proto.gen.RawFile { path: str, syntax: std.Option<str>, package: str, imports: std.Vec<RawImport>, enums: std.Vec<RawEnum>, messages: std.Vec<RawMessage>, services: std.Vec<RawService>, deprecated: bool, span: Span, source_sha256: str, from_descriptor: bool }
```

<div class="ref-item" id="proto-gen-RawImport"><a class="ref-name" href="#proto-gen-RawImport">proto.gen.RawImport</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L196" target="_blank" rel="noopener" title="proto.gen.RawImport on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub struct proto.gen.RawImport { path: str, public: bool, span: Span }
```

<div class="ref-item" id="proto-gen-RawMessage"><a class="ref-name" href="#proto-gen-RawMessage">proto.gen.RawMessage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L168" target="_blank" rel="noopener" title="proto.gen.RawMessage on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub struct proto.gen.RawMessage { name: str, members: std.Vec<RawMember>, nested_enums: std.Vec<RawEnum>, nested_messages: std.Vec<proto.gen.RawMessage>, reserved_ranges: std.Vec<ReservedRange>, reserved_names: std.Vec<ReservedName>, deprecated: bool, span: Span }
```

<div class="ref-item" id="proto-gen-RawMethod"><a class="ref-name" href="#proto-gen-RawMethod">proto.gen.RawMethod</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L179" target="_blank" rel="noopener" title="proto.gen.RawMethod on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub struct proto.gen.RawMethod { name: str, input: str, output: str, client_streaming: bool, server_streaming: bool, deprecated: bool, span: Span }
```

<div class="ref-item" id="proto-gen-RawOneof"><a class="ref-name" href="#proto-gen-RawOneof">proto.gen.RawOneof</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L128" target="_blank" rel="noopener" title="proto.gen.RawOneof on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub struct proto.gen.RawOneof { name: str, fields: std.Vec<RawField>, span: Span }
```

<div class="ref-item" id="proto-gen-RawParse"><a class="ref-name" href="#proto-gen-RawParse">proto.gen.RawParse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/parse.blood#L4" target="_blank" rel="noopener" title="proto.gen.RawParse on GitHub">pkg/proto/gen/parse.blood ↗</a></div>

```blood sig
pub struct proto.gen.RawParse { raw: std.Option<RawFile>, diagnostics: std.Vec<Diagnostic> }
```

<div class="ref-item" id="proto-gen-RawService"><a class="ref-name" href="#proto-gen-RawService">proto.gen.RawService</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L189" target="_blank" rel="noopener" title="proto.gen.RawService on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub struct proto.gen.RawService { name: str, methods: std.Vec<RawMethod>, deprecated: bool, span: Span }
```

<div class="ref-item" id="proto-gen-Related"><a class="ref-name" href="#proto-gen-Related">proto.gen.Related</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L58" target="_blank" rel="noopener" title="proto.gen.Related on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub struct proto.gen.Related { file: str, span: Span, message: str }
```

A secondary source location cited by a name collision or import rule.

<div class="ref-item" id="proto-gen-ReservedName"><a class="ref-name" href="#proto-gen-ReservedName">proto.gen.ReservedName</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L153" target="_blank" rel="noopener" title="proto.gen.ReservedName on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub struct proto.gen.ReservedName { name: str, span: Span }
```

<div class="ref-item" id="proto-gen-ReservedRange"><a class="ref-name" href="#proto-gen-ReservedRange">proto.gen.ReservedRange</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L147" target="_blank" rel="noopener" title="proto.gen.ReservedRange on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub struct proto.gen.ReservedRange { start: i64, end: i64, span: Span }
```

<div class="ref-item" id="proto-gen-Schema"><a class="ref-name" href="#proto-gen-Schema">proto.gen.Schema</a><a class="ref-of" href="#of-proto-gen-Schema">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L485" target="_blank" rel="noopener" title="proto.gen.Schema on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub struct proto.gen.Schema { files: std.Vec<FileModel> }
```

<div class="ref-members" id="of-proto-gen-Schema">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="proto-gen-Schema-file" data-of="proto.gen.Schema"><a class="ref-name" href="#proto-gen-Schema-file">proto.gen.Schema.file</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L497" target="_blank" rel="noopener" title="proto.gen.Schema.file on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub fn proto.gen.Schema.file(schema: Schema, path: str) -> Option<FileModel>
```

</div>

<div class="ref-item" id="proto-gen-SchemaResult"><a class="ref-name" href="#proto-gen-SchemaResult">proto.gen.SchemaResult</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L97" target="_blank" rel="noopener" title="proto.gen.SchemaResult on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub struct proto.gen.SchemaResult { schema: std.Option<Schema>, diagnostics: std.Vec<Diagnostic> }
```

<div class="ref-item" id="proto-gen-Service"><a class="ref-name" href="#proto-gen-Service">proto.gen.Service</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L457" target="_blank" rel="noopener" title="proto.gen.Service on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub struct proto.gen.Service { name: str, full_name: str, methods: std.Vec<Method>, span: Span, deprecated: bool, doc: str }
```

<div class="ref-item" id="proto-gen-SourceFile"><a class="ref-name" href="#proto-gen-SourceFile">proto.gen.SourceFile</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L92" target="_blank" rel="noopener" title="proto.gen.SourceFile on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub struct proto.gen.SourceFile { path: str, source: str }
```

A named source input for the pure builder. `path` is proto-root relative, e.g.
`buildlog/v1/buildlog.proto`.

<div class="ref-item" id="proto-gen-Span"><a class="ref-name" href="#proto-gen-Span">proto.gen.Span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L51" target="_blank" rel="noopener" title="proto.gen.Span on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub struct proto.gen.Span { line: u64, col: u64, offset: u64 }
```

A one-based line and column with a zero-based byte offset in the source file.

<div class="ref-item" id="proto-MethodDesc"><a class="ref-name" href="#proto-MethodDesc">proto.MethodDesc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/types.blood#L260" target="_blank" rel="noopener" title="proto.MethodDesc on GitHub">pkg/proto/types.blood ↗</a></div>

```blood sig
pub struct proto.MethodDesc { name: str, path: str, input_proto: str, output_proto: str, input_blood: str, output_blood: str, client_streaming: bool, server_streaming: bool }
```

Static metadata for one generated Protobuf service RPC method.

<div class="ref-item" id="proto-Options"><a class="ref-name" href="#proto-Options">proto.Options</a><a class="ref-of" href="#of-proto-Options">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/types.blood#L53" target="_blank" rel="noopener" title="proto.Options on GitHub">pkg/proto/types.blood ↗</a></div>

```blood sig
pub struct proto.Options { max_message_bytes: u64, max_depth: u64, max_fields: u64, max_unknown_bytes: u64, discard_unknown: bool }
```

Decode policy shared by a reader and its nested child readers. A reader belongs to one
message slice; child readers inherit these limits and count depth from the top-level message.

- `max_message_bytes: u64`: Largest accepted message slice, checked when a top-level reader is created.
- `max_depth: u64`: Maximum nested message/group depth. Top-level fields are depth 0; a child is depth 1.
- `max_fields: u64`: Maximum keys parsed per message, including keys inside skipped group content.
- `max_unknown_bytes: u64`: Maximum raw bytes retained in one `UnknownFields` through `Reader.keep_unknown`.
- `discard_unknown: bool`: When true, `Reader.keep_unknown` drops unknown fields without copying them.

<div class="ref-members" id="of-proto-Options">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="proto-Options-standard" data-of="proto.Options"><a class="ref-name" href="#proto-Options-standard">proto.Options.standard</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/types.blood#L68" target="_blank" rel="noopener" title="proto.Options.standard on GitHub">pkg/proto/types.blood ↗</a></div>

```blood sig
pub fn proto.Options.standard() -> Options
```

Standard limits: 4 MiB messages/unknown bytes, depth 100, 1,048,576 fields, keep unknowns.

</div>

<div class="ref-item" id="proto-Reader"><a class="ref-name" href="#proto-Reader">proto.Reader</a><a class="ref-of" href="#of-proto-Reader">43 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood#L59" target="_blank" rel="noopener" title="proto.Reader on GitHub">pkg/proto/reader.blood ↗</a></div>

```blood sig
pub struct proto.Reader
```

Forward, bounded field iterator over one message slice. A reader is Copy so child readers can
return by value; pass the same message slice to every method, including on child readers.

<div class="ref-members" id="of-proto-Reader">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="proto-Reader-at" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-at">proto.Reader.at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood#L157" target="_blank" rel="noopener" title="proto.Reader.at on GitHub">pkg/proto/reader.blood ↗</a></div>

```blood sig
pub fn proto.Reader.at(r: Reader) -> u64
```

<div class="ref-item" id="proto-Reader-bool" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-bool">proto.Reader.bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood#L667" target="_blank" rel="noopener" title="proto.Reader.bool on GitHub">pkg/proto/reader.blood ↗</a></div>

```blood sig
pub fn proto.Reader.bool(r: Reader, _data: [u8], f: Field) -> bool fails { Error }
```

<div class="ref-item" id="proto-Reader-bytes" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-bytes">proto.Reader.bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood#L744" target="_blank" rel="noopener" title="proto.Reader.bytes on GitHub">pkg/proto/reader.blood ↗</a></div>

```blood sig
pub fn proto.Reader.bytes(r: Reader, data: [u8], f: Field) -> Vec<u8> fails { Error }
```

A copied length-delimited payload.

<div class="ref-item" id="proto-Reader-bytes_view" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-bytes_view">proto.Reader.bytes_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood#L737" target="_blank" rel="noopener" title="proto.Reader.bytes_view on GitHub">pkg/proto/reader.blood ↗</a></div>

```blood sig
pub fn proto.Reader.bytes_view(r: Reader, data: [u8], f: Field) -> [u8] fails { Error }
```

The raw length-delimited payload without copying or UTF-8 validation.

<div class="ref-item" id="proto-Reader-child" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-child">proto.Reader.child</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood#L767" target="_blank" rel="noopener" title="proto.Reader.child on GitHub">pkg/proto/reader.blood ↗</a></div>

```blood sig
pub fn proto.Reader.child(r: Reader, _data: [u8], f: Field) -> Reader fails { Error }
```

Child reader over a length-delimited submessage or map-entry payload, at `depth + 1`.
Depth limit is checked before returning; field limits restart per message.

<div class="ref-item" id="proto-Reader-depth" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-depth">proto.Reader.depth</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood#L155" target="_blank" rel="noopener" title="proto.Reader.depth on GitHub">pkg/proto/reader.blood ↗</a></div>

```blood sig
pub fn proto.Reader.depth(r: Reader) -> u64
```

<div class="ref-item" id="proto-Reader-double" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-double">proto.Reader.double</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood#L729" target="_blank" rel="noopener" title="proto.Reader.double on GitHub">pkg/proto/reader.blood ↗</a></div>

```blood sig
pub fn proto.Reader.double(r: Reader, data: [u8], f: Field) -> f64 fails { Error }
```

<div class="ref-item" id="proto-Reader-enum_i32" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-enum_i32">proto.Reader.enum_i32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood#L673" target="_blank" rel="noopener" title="proto.Reader.enum_i32 on GitHub">pkg/proto/reader.blood ↗</a></div>

```blood sig
pub fn proto.Reader.enum_i32(r: Reader, _data: [u8], f: Field) -> i32 fails { Error }
```

<div class="ref-item" id="proto-Reader-expect_wire" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-expect_wire">proto.Reader.expect_wire</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood#L618" target="_blank" rel="noopener" title="proto.Reader.expect_wire on GitHub">pkg/proto/reader.blood ↗</a></div>

```blood sig
pub fn proto.Reader.expect_wire(r: Reader, f: Field, want: WireType) fails { Error }
```

Fails with `UnexpectedWire` unless `f` has wire type `want`.

<div class="ref-item" id="proto-Reader-fixed32" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-fixed32">proto.Reader.fixed32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood#L694" target="_blank" rel="noopener" title="proto.Reader.fixed32 on GitHub">pkg/proto/reader.blood ↗</a></div>

```blood sig
pub fn proto.Reader.fixed32(r: Reader, data: [u8], f: Field) -> u32 fails { Error }
```

<div class="ref-item" id="proto-Reader-fixed64" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-fixed64">proto.Reader.fixed64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood#L715" target="_blank" rel="noopener" title="proto.Reader.fixed64 on GitHub">pkg/proto/reader.blood ↗</a></div>

```blood sig
pub fn proto.Reader.fixed64(r: Reader, data: [u8], f: Field) -> u64 fails { Error }
```

<div class="ref-item" id="proto-Reader-float" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-float">proto.Reader.float</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood#L708" target="_blank" rel="noopener" title="proto.Reader.float on GitHub">pkg/proto/reader.blood ↗</a></div>

```blood sig
pub fn proto.Reader.float(r: Reader, data: [u8], f: Field) -> f32 fails { Error }
```

<div class="ref-item" id="proto-Reader-group" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-group">proto.Reader.group</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood#L778" target="_blank" rel="noopener" title="proto.Reader.group on GitHub">pkg/proto/reader.blood ↗</a></div>

```blood sig
pub fn proto.Reader.group(r: Reader, _data: [u8], f: Field) -> Reader fails { Error }
```

Child reader over a group's content (wire `StartGroup`), at `depth + 1`. Its slice excludes
the end tag; the outer `next` already validated and consumed the matching end tag.

<div class="ref-item" id="proto-Reader-int32" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-int32">proto.Reader.int32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood#L649" target="_blank" rel="noopener" title="proto.Reader.int32 on GitHub">pkg/proto/reader.blood ↗</a></div>

```blood sig
pub fn proto.Reader.int32(r: Reader, _data: [u8], f: Field) -> i32 fails { Error }
```

<div class="ref-item" id="proto-Reader-int64" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-int64">proto.Reader.int64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood#L643" target="_blank" rel="noopener" title="proto.Reader.int64 on GitHub">pkg/proto/reader.blood ↗</a></div>

```blood sig
pub fn proto.Reader.int64(r: Reader, _data: [u8], f: Field) -> i64 fails { Error }
```

<div class="ref-item" id="proto-Reader-is_empty" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-is_empty">proto.Reader.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood#L163" target="_blank" rel="noopener" title="proto.Reader.is_empty on GitHub">pkg/proto/reader.blood ↗</a></div>

```blood sig
pub fn proto.Reader.is_empty(r: Reader) -> bool
```

<div class="ref-item" id="proto-Reader-keep_unknown" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-keep_unknown">proto.Reader.keep_unknown</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood#L790" target="_blank" rel="noopener" title="proto.Reader.keep_unknown on GitHub">pkg/proto/reader.blood ↗</a></div>

```blood sig
pub fn proto.Reader.keep_unknown(r: Reader, data: [u8], f: Field, mut out: UnknownFields) fails { Error }
```

Preserves `f`'s complete encoded bytes (including a group's end tag) in `out` unless
`opts.discard_unknown` is set, failing `UnknownLimit` when the retained total would exceed
`opts.max_unknown_bytes`.

<div class="ref-item" id="proto-Reader-new" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-new">proto.Reader.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood#L144" target="_blank" rel="noopener" title="proto.Reader.new on GitHub">pkg/proto/reader.blood ↗</a></div>

```blood sig
pub fn proto.Reader.new(data: [u8], opts: Options) -> Reader fails { Error }
```

A top-level reader over `data`, positioned at byte 0. Fails `MessageTooLarge` when the input
exceeds `opts.max_message_bytes`.

<div class="ref-item" id="proto-Reader-next" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-next">proto.Reader.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood#L580" target="_blank" rel="noopener" title="proto.Reader.next on GitHub">pkg/proto/reader.blood ↗</a></div>

```blood sig
pub fn proto.Reader.next(mut r: Reader, data: [u8]) -> Option<Field> fails { Error }
```

Parses the next field, returning `.None` exactly at the end of this reader's slice. A group
field is skipped as one field (with bounded iterative nested parsing) and returned with its raw
span and content span; an unmatched top-level end tag fails `UnexpectedEndGroup`. On failure,
`r`'s cursor and field count remain unchanged.

<div class="ref-item" id="proto-Reader-options" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-options">proto.Reader.options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood#L153" target="_blank" rel="noopener" title="proto.Reader.options on GitHub">pkg/proto/reader.blood ↗</a></div>

```blood sig
pub fn proto.Reader.options(r: Reader) -> Options
```

<div class="ref-item" id="proto-Reader-read_repeated_bool" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-read_repeated_bool">proto.Reader.read_repeated_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader/packed_varint.blood#L579" target="_blank" rel="noopener" title="proto.Reader.read_repeated_bool on GitHub">pkg/proto/reader/packed_varint.blood ↗</a></div>

```blood sig
pub fn proto.Reader.read_repeated_bool(r: Reader, data: [u8], f: Field, mut out: Vec<bool>) fails { Error }
```

<div class="ref-item" id="proto-Reader-read_repeated_double" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-read_repeated_double">proto.Reader.read_repeated_double</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader/packed_fixed.blood#L188" target="_blank" rel="noopener" title="proto.Reader.read_repeated_double on GitHub">pkg/proto/reader/packed_fixed.blood ↗</a></div>

```blood sig
pub fn proto.Reader.read_repeated_double(r: Reader, data: [u8], f: Field, mut out: Vec<f64>) fails { Error }
```

<div class="ref-item" id="proto-Reader-read_repeated_enum_i32" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-read_repeated_enum_i32">proto.Reader.read_repeated_enum_i32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader/packed_varint.blood#L585" target="_blank" rel="noopener" title="proto.Reader.read_repeated_enum_i32 on GitHub">pkg/proto/reader/packed_varint.blood ↗</a></div>

```blood sig
pub fn proto.Reader.read_repeated_enum_i32(r: Reader, data: [u8], f: Field, mut out: Vec<i32>) fails { Error }
```

<div class="ref-item" id="proto-Reader-read_repeated_fixed32" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-read_repeated_fixed32">proto.Reader.read_repeated_fixed32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader/packed_fixed.blood#L141" target="_blank" rel="noopener" title="proto.Reader.read_repeated_fixed32 on GitHub">pkg/proto/reader/packed_fixed.blood ↗</a></div>

```blood sig
pub fn proto.Reader.read_repeated_fixed32(r: Reader, data: [u8], f: Field, mut out: Vec<u32>) fails { Error }
```

<div class="ref-item" id="proto-Reader-read_repeated_fixed64" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-read_repeated_fixed64">proto.Reader.read_repeated_fixed64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader/packed_fixed.blood#L150" target="_blank" rel="noopener" title="proto.Reader.read_repeated_fixed64 on GitHub">pkg/proto/reader/packed_fixed.blood ↗</a></div>

```blood sig
pub fn proto.Reader.read_repeated_fixed64(r: Reader, data: [u8], f: Field, mut out: Vec<u64>) fails { Error }
```

<div class="ref-item" id="proto-Reader-read_repeated_float" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-read_repeated_float">proto.Reader.read_repeated_float</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader/packed_fixed.blood#L147" target="_blank" rel="noopener" title="proto.Reader.read_repeated_float on GitHub">pkg/proto/reader/packed_fixed.blood ↗</a></div>

```blood sig
pub fn proto.Reader.read_repeated_float(r: Reader, data: [u8], f: Field, mut out: Vec<f32>) fails { Error }
```

<div class="ref-item" id="proto-Reader-read_repeated_int32" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-read_repeated_int32">proto.Reader.read_repeated_int32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader/packed_varint.blood#L564" target="_blank" rel="noopener" title="proto.Reader.read_repeated_int32 on GitHub">pkg/proto/reader/packed_varint.blood ↗</a></div>

```blood sig
pub fn proto.Reader.read_repeated_int32(r: Reader, data: [u8], f: Field, mut out: Vec<i32>) fails { Error }
```

<div class="ref-item" id="proto-Reader-read_repeated_int64" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-read_repeated_int64">proto.Reader.read_repeated_int64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader/packed_varint.blood#L559" target="_blank" rel="noopener" title="proto.Reader.read_repeated_int64 on GitHub">pkg/proto/reader/packed_varint.blood ↗</a></div>

```blood sig
pub fn proto.Reader.read_repeated_int64(r: Reader, data: [u8], f: Field, mut out: Vec<i64>) fails { Error }
```

<div class="ref-item" id="proto-Reader-read_repeated_sfixed32" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-read_repeated_sfixed32">proto.Reader.read_repeated_sfixed32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader/packed_fixed.blood#L144" target="_blank" rel="noopener" title="proto.Reader.read_repeated_sfixed32 on GitHub">pkg/proto/reader/packed_fixed.blood ↗</a></div>

```blood sig
pub fn proto.Reader.read_repeated_sfixed32(r: Reader, data: [u8], f: Field, mut out: Vec<i32>) fails { Error }
```

<div class="ref-item" id="proto-Reader-read_repeated_sfixed64" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-read_repeated_sfixed64">proto.Reader.read_repeated_sfixed64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader/packed_fixed.blood#L153" target="_blank" rel="noopener" title="proto.Reader.read_repeated_sfixed64 on GitHub">pkg/proto/reader/packed_fixed.blood ↗</a></div>

```blood sig
pub fn proto.Reader.read_repeated_sfixed64(r: Reader, data: [u8], f: Field, mut out: Vec<i64>) fails { Error }
```

<div class="ref-item" id="proto-Reader-read_repeated_sint32" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-read_repeated_sint32">proto.Reader.read_repeated_sint32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader/packed_varint.blood#L569" target="_blank" rel="noopener" title="proto.Reader.read_repeated_sint32 on GitHub">pkg/proto/reader/packed_varint.blood ↗</a></div>

```blood sig
pub fn proto.Reader.read_repeated_sint32(r: Reader, data: [u8], f: Field, mut out: Vec<i32>) fails { Error }
```

<div class="ref-item" id="proto-Reader-read_repeated_sint64" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-read_repeated_sint64">proto.Reader.read_repeated_sint64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader/packed_varint.blood#L574" target="_blank" rel="noopener" title="proto.Reader.read_repeated_sint64 on GitHub">pkg/proto/reader/packed_varint.blood ↗</a></div>

```blood sig
pub fn proto.Reader.read_repeated_sint64(r: Reader, data: [u8], f: Field, mut out: Vec<i64>) fails { Error }
```

<div class="ref-item" id="proto-Reader-read_repeated_uint32" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-read_repeated_uint32">proto.Reader.read_repeated_uint32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader/packed_varint.blood#L554" target="_blank" rel="noopener" title="proto.Reader.read_repeated_uint32 on GitHub">pkg/proto/reader/packed_varint.blood ↗</a></div>

```blood sig
pub fn proto.Reader.read_repeated_uint32(r: Reader, data: [u8], f: Field, mut out: Vec<u32>) fails { Error }
```

<div class="ref-item" id="proto-Reader-read_repeated_uint64" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-read_repeated_uint64">proto.Reader.read_repeated_uint64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader/packed_varint.blood#L549" target="_blank" rel="noopener" title="proto.Reader.read_repeated_uint64 on GitHub">pkg/proto/reader/packed_varint.blood ↗</a></div>

```blood sig
pub fn proto.Reader.read_repeated_uint64(r: Reader, data: [u8], f: Field, mut out: Vec<u64>) fails { Error }
```

<div class="ref-item" id="proto-Reader-remaining" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-remaining">proto.Reader.remaining</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood#L159" target="_blank" rel="noopener" title="proto.Reader.remaining on GitHub">pkg/proto/reader.blood ↗</a></div>

```blood sig
pub fn proto.Reader.remaining(r: Reader) -> u64
```

<div class="ref-item" id="proto-Reader-sfixed32" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-sfixed32">proto.Reader.sfixed32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood#L701" target="_blank" rel="noopener" title="proto.Reader.sfixed32 on GitHub">pkg/proto/reader.blood ↗</a></div>

```blood sig
pub fn proto.Reader.sfixed32(r: Reader, data: [u8], f: Field) -> i32 fails { Error }
```

<div class="ref-item" id="proto-Reader-sfixed64" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-sfixed64">proto.Reader.sfixed64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood#L722" target="_blank" rel="noopener" title="proto.Reader.sfixed64 on GitHub">pkg/proto/reader.blood ↗</a></div>

```blood sig
pub fn proto.Reader.sfixed64(r: Reader, data: [u8], f: Field) -> i64 fails { Error }
```

<div class="ref-item" id="proto-Reader-sint32" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-sint32">proto.Reader.sint32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood#L655" target="_blank" rel="noopener" title="proto.Reader.sint32 on GitHub">pkg/proto/reader.blood ↗</a></div>

```blood sig
pub fn proto.Reader.sint32(r: Reader, _data: [u8], f: Field) -> i32 fails { Error }
```

<div class="ref-item" id="proto-Reader-sint64" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-sint64">proto.Reader.sint64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood#L661" target="_blank" rel="noopener" title="proto.Reader.sint64 on GitHub">pkg/proto/reader.blood ↗</a></div>

```blood sig
pub fn proto.Reader.sint64(r: Reader, _data: [u8], f: Field) -> i64 fails { Error }
```

<div class="ref-item" id="proto-Reader-string" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-string">proto.Reader.string</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood#L754" target="_blank" rel="noopener" title="proto.Reader.string on GitHub">pkg/proto/reader.blood ↗</a></div>

```blood sig
pub fn proto.Reader.string(r: Reader, data: [u8], f: Field) -> str fails { Error }
```

A length-delimited UTF-8 string, validated and copied into an owned `str`. Invalid UTF-8
fails `Fault.InvalidUtf8` with the absolute offset of the offending byte.

<div class="ref-item" id="proto-Reader-uint32" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-uint32">proto.Reader.uint32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood#L637" target="_blank" rel="noopener" title="proto.Reader.uint32 on GitHub">pkg/proto/reader.blood ↗</a></div>

```blood sig
pub fn proto.Reader.uint32(r: Reader, _data: [u8], f: Field) -> u32 fails { Error }
```

<div class="ref-item" id="proto-Reader-uint64" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-uint64">proto.Reader.uint64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood#L631" target="_blank" rel="noopener" title="proto.Reader.uint64 on GitHub">pkg/proto/reader.blood ↗</a></div>

```blood sig
pub fn proto.Reader.uint64(r: Reader, _data: [u8], f: Field) -> u64 fails { Error }
```

<div class="ref-item" id="proto-Reader-unexpected_wire" data-of="proto.Reader"><a class="ref-name" href="#proto-Reader-unexpected_wire">proto.Reader.unexpected_wire</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood#L626" target="_blank" rel="noopener" title="proto.Reader.unexpected_wire on GitHub">pkg/proto/reader.blood ↗</a></div>

```blood sig
pub fn proto.Reader.unexpected_wire(r: Reader, f: Field, want: WireType) fails { Error }
```

Fails with `UnexpectedWire` naming `want`; a readable alias for generated `else` arms.

</div>

<div class="ref-item" id="proto-UnknownFields"><a class="ref-name" href="#proto-UnknownFields">proto.UnknownFields</a><a class="ref-of" href="#of-proto-UnknownFields">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/types.blood#L118" target="_blank" rel="noopener" title="proto.UnknownFields on GitHub">pkg/proto/types.blood ↗</a></div>

```blood sig
pub struct proto.UnknownFields
```

Raw encoded bytes of fields a message did not recognize, kept in wire order and re-emitted
verbatim (including group end tags) so additive schema changes round-trip losslessly.

<div class="ref-members" id="of-proto-UnknownFields">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="proto-UnknownFields-clear" data-of="proto.UnknownFields"><a class="ref-name" href="#proto-UnknownFields-clear">proto.UnknownFields.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/types.blood#L154" target="_blank" rel="noopener" title="proto.UnknownFields.clear on GitHub">pkg/proto/types.blood ↗</a></div>

```blood sig
pub fn proto.UnknownFields.clear(mut u: UnknownFields)
```

Drops every retained field, keeping the buffer allocation.

<div class="ref-item" id="proto-UnknownFields-empty" data-of="proto.UnknownFields"><a class="ref-name" href="#proto-UnknownFields-empty">proto.UnknownFields.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/types.blood#L124" target="_blank" rel="noopener" title="proto.UnknownFields.empty on GitHub">pkg/proto/types.blood ↗</a></div>

```blood sig
pub fn proto.UnknownFields.empty() -> UnknownFields
```

An empty unknown-field set.

<div class="ref-item" id="proto-UnknownFields-get" data-of="proto.UnknownFields"><a class="ref-name" href="#proto-UnknownFields-get">proto.UnknownFields.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/types.blood#L200" target="_blank" rel="noopener" title="proto.UnknownFields.get on GitHub">pkg/proto/types.blood ↗</a></div>

```blood sig
pub fn proto.UnknownFields.get(u: UnknownFields, field: u32) -> Vec<Field> fails { Error }
```

Returns metadata (`Field`, `Copy`) for every occurrence of wire field `field` in `u`, in
wire order, without copying field payloads. Slice `u.view_of()` with `f.raw` or `f.payload`.
Returns an empty `Vec` when absent (including out-of-range numbers).

<div class="ref-item" id="proto-UnknownFields-is_empty" data-of="proto.UnknownFields"><a class="ref-name" href="#proto-UnknownFields-is_empty">proto.UnknownFields.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/types.blood#L142" target="_blank" rel="noopener" title="proto.UnknownFields.is_empty on GitHub">pkg/proto/types.blood ↗</a></div>

```blood sig
pub fn proto.UnknownFields.is_empty(u: UnknownFields) -> bool
```

Whether no unknown field is retained.

<div class="ref-item" id="proto-UnknownFields-iter" data-of="proto.UnknownFields"><a class="ref-name" href="#proto-UnknownFields-iter">proto.UnknownFields.iter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/types.blood#L192" target="_blank" rel="noopener" title="proto.UnknownFields.iter on GitHub">pkg/proto/types.blood ↗</a></div>

```blood sig
pub fn proto.UnknownFields.iter(u: UnknownFields) -> Reader fails { Error }
```

Returns a `Reader` positioned at the start of `u.view_of()` so callers can inspect each
retained field (and its raw/payload slices against `u.view_of()`) in wire order. Uses the
standard nesting depth bound (`100`) and scales message/field limits to `u.len()`; construct
`Reader.new` directly when custom limits are required.

<div class="ref-item" id="proto-UnknownFields-len" data-of="proto.UnknownFields"><a class="ref-name" href="#proto-UnknownFields-len">proto.UnknownFields.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/types.blood#L136" target="_blank" rel="noopener" title="proto.UnknownFields.len on GitHub">pkg/proto/types.blood ↗</a></div>

```blood sig
pub fn proto.UnknownFields.len(u: UnknownFields) -> u64
```

Number of raw encoded bytes retained.

<div class="ref-item" id="proto-UnknownFields-merge" data-of="proto.UnknownFields"><a class="ref-name" href="#proto-UnknownFields-merge">proto.UnknownFields.merge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/types.blood#L167" target="_blank" rel="noopener" title="proto.UnknownFields.merge on GitHub">pkg/proto/types.blood ↗</a></div>

```blood sig
pub fn proto.UnknownFields.merge(mut u: UnknownFields, other: UnknownFields)
```

Appends every field retained in `other` to `u`, preserving wire order.

<div class="ref-item" id="proto-UnknownFields-push_raw" data-of="proto.UnknownFields"><a class="ref-name" href="#proto-UnknownFields-push_raw">proto.UnknownFields.push_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/types.blood#L161" target="_blank" rel="noopener" title="proto.UnknownFields.push_raw on GitHub">pkg/proto/types.blood ↗</a></div>

```blood sig
pub fn proto.UnknownFields.push_raw(mut u: UnknownFields, raw: [u8])
```

Appends already-encoded field bytes without validating them. `Reader.keep_unknown` is the
checked decode-side path; this exists for callers merging trusted raw field spans.

<div class="ref-item" id="proto-UnknownFields-remove" data-of="proto.UnknownFields"><a class="ref-name" href="#proto-UnknownFields-remove">proto.UnknownFields.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/types.blood#L219" target="_blank" rel="noopener" title="proto.UnknownFields.remove on GitHub">pkg/proto/types.blood ↗</a></div>

```blood sig
pub fn proto.UnknownFields.remove(mut u: UnknownFields, field: u32) -> u64 fails { Error }
```

Removes every occurrence of wire field `field` from `u` in place, preserving the wire order
of all remaining fields (including nested groups and their end tags), and returns the number
of occurrences removed. Validates the full buffer before mutating `u`, so malformed bytes
injected via `UnknownFields.push_raw` fail `Error` without leaving `u` partially compacted.

<div class="ref-item" id="proto-UnknownFields-view_of" data-of="proto.UnknownFields"><a class="ref-name" href="#proto-UnknownFields-view_of">proto.UnknownFields.view_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/types.blood#L148" target="_blank" rel="noopener" title="proto.UnknownFields.view_of on GitHub">pkg/proto/types.blood ↗</a></div>

```blood sig
pub fn proto.UnknownFields.view_of(u: UnknownFields) -> [u8]
```

The raw encoded fields, borrowed for writing or inspection.

</div>

<div class="ref-item" id="proto-Writer"><a class="ref-name" href="#proto-Writer">proto.Writer</a><a class="ref-of" href="#of-proto-Writer">63 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L5" target="_blank" rel="noopener" title="proto.Writer on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub struct proto.Writer
```

Owning encoder buffer. Field writers are infallible; `FieldNumber` keeps field tags valid.

<div class="ref-members" id="of-proto-Writer">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="proto-Writer-begin_message" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-begin_message">proto.Writer.begin_message</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L686" target="_blank" rel="noopener" title="proto.Writer.begin_message on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.begin_message(mut w: Writer, field: FieldNumber) -> u64
```

Starts a length-delimited submessage field: writes its key plus one placeholder length byte
and returns the placeholder's absolute index for `Writer.end_message`.

<div class="ref-item" id="proto-Writer-bool" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-bool">proto.Writer.bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L423" target="_blank" rel="noopener" title="proto.Writer.bool on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.bool(mut w: Writer, field: FieldNumber, value: bool)
```

Boolean varint field (`0`/`1`); omitted at default `false`.

<div class="ref-item" id="proto-Writer-bytes" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-bytes">proto.Writer.bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L623" target="_blank" rel="noopener" title="proto.Writer.bytes on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.bytes(mut w: Writer, field: FieldNumber, value: [u8])
```

Raw bytes field; omitted at default empty bytes.

<div class="ref-item" id="proto-Writer-clear" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-clear">proto.Writer.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L35" target="_blank" rel="noopener" title="proto.Writer.clear on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.clear(mut w: Writer)
```

Empties the writer, keeping its allocation.

<div class="ref-item" id="proto-Writer-double" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-double">proto.Writer.double</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L509" target="_blank" rel="noopener" title="proto.Writer.double on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.double(mut w: Writer, field: FieldNumber, value: f64)
```

Little-endian IEEE-754 double; omitted only when its raw bits are `+0.0`.

<div class="ref-item" id="proto-Writer-end_message" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-end_message">proto.Writer.end_message</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L719" target="_blank" rel="noopener" title="proto.Writer.end_message on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.end_message(mut w: Writer, field: u32, len_pos: u64)
```

Closes the submessage opened by `Writer.begin_message`, patching its length in place for
payloads under 128 bytes and shifting the payload once for wider varints.

<div class="ref-item" id="proto-Writer-enum_i32" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-enum_i32">proto.Writer.enum_i32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L435" target="_blank" rel="noopener" title="proto.Writer.enum_i32 on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.enum_i32(mut w: Writer, field: FieldNumber, value: i32)
```

Open enum value encoded as an `int32` varint; omitted at default `0`.

<div class="ref-item" id="proto-Writer-finish" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-finish">proto.Writer.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L41" target="_blank" rel="noopener" title="proto.Writer.finish on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.finish(move w: Writer) -> Vec<u8>
```

Consumes the writer and returns the encoded bytes as an owned byte vector.

<div class="ref-item" id="proto-Writer-finish_bytes" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-finish_bytes">proto.Writer.finish_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L49" target="_blank" rel="noopener" title="proto.Writer.finish_bytes on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.finish_bytes(move w: Writer) -> std.bytes.Bytes
```

Consumes the writer and returns the encoded bytes as a `std.bytes.Bytes`.

<div class="ref-item" id="proto-Writer-fixed32" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-fixed32">proto.Writer.fixed32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L447" target="_blank" rel="noopener" title="proto.Writer.fixed32 on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.fixed32(mut w: Writer, field: FieldNumber, value: u32)
```

Little-endian fixed32; omitted at default `0`.

<div class="ref-item" id="proto-Writer-fixed64" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-fixed64">proto.Writer.fixed64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L485" target="_blank" rel="noopener" title="proto.Writer.fixed64 on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.fixed64(mut w: Writer, field: FieldNumber, value: u64)
```

Little-endian fixed64; omitted at default `0`.

<div class="ref-item" id="proto-Writer-float" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-float">proto.Writer.float</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L472" target="_blank" rel="noopener" title="proto.Writer.float on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.float(mut w: Writer, field: FieldNumber, value: f32)
```

Little-endian IEEE-754 float; omitted only when its raw bits are `+0.0`, so `-0.0` and NaN
are preserved on the wire.

<div class="ref-item" id="proto-Writer-from_bytes" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-from_bytes">proto.Writer.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L57" target="_blank" rel="noopener" title="proto.Writer.from_bytes on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.from_bytes(move out: std.bytes.Bytes) -> Writer
```

Builds a writer over existing encoded bytes, appending after them.

<div class="ref-item" id="proto-Writer-group" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-group">proto.Writer.group</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L738" target="_blank" rel="noopener" title="proto.Writer.group on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.group(mut w: Writer, field: FieldNumber, payload: [u8])
```

Group field (wire compatibility): start tag, raw content bytes, matching end tag.

<div class="ref-item" id="proto-Writer-int32" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-int32">proto.Writer.int32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L387" target="_blank" rel="noopener" title="proto.Writer.int32 on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.int32(mut w: Writer, field: FieldNumber, value: i32)
```

Two's-complement varint field; negative values write the 10-byte sign-extended form.

<div class="ref-item" id="proto-Writer-int64" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-int64">proto.Writer.int64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L375" target="_blank" rel="noopener" title="proto.Writer.int64 on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.int64(mut w: Writer, field: FieldNumber, value: i64)
```

Two's-complement varint field; negative values write the 10-byte sign-extended form.

<div class="ref-item" id="proto-Writer-len" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-len">proto.Writer.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L23" target="_blank" rel="noopener" title="proto.Writer.len on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.len(w: Writer) -> u64
```

Number of encoded bytes written so far.

<div class="ref-item" id="proto-Writer-message" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-message">proto.Writer.message</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L732" target="_blank" rel="noopener" title="proto.Writer.message on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.message(mut w: Writer, field: FieldNumber, payload: [u8])
```

Length-delimited submessage field; always emits the tag, even for an empty submessage,
because message presence is distinct from the zero-length payload.

<div class="ref-item" id="proto-Writer-new" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-new">proto.Writer.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L11" target="_blank" rel="noopener" title="proto.Writer.new on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.new() -> Writer
```

A fresh empty writer.

<div class="ref-item" id="proto-Writer-packed_bool" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-packed_bool">proto.Writer.packed_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L864" target="_blank" rel="noopener" title="proto.Writer.packed_bool on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.packed_bool(mut w: Writer, field: FieldNumber, values: [bool])
```

<div class="ref-item" id="proto-Writer-packed_double" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-packed_double">proto.Writer.packed_double</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L966" target="_blank" rel="noopener" title="proto.Writer.packed_double on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.packed_double(mut w: Writer, field: FieldNumber, values: [f64])
```

<div class="ref-item" id="proto-Writer-packed_enum_i32" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-packed_enum_i32">proto.Writer.packed_enum_i32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L874" target="_blank" rel="noopener" title="proto.Writer.packed_enum_i32 on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.packed_enum_i32(mut w: Writer, field: FieldNumber, values: [i32])
```

<div class="ref-item" id="proto-Writer-packed_fixed32" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-packed_fixed32">proto.Writer.packed_fixed32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L925" target="_blank" rel="noopener" title="proto.Writer.packed_fixed32 on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.packed_fixed32(mut w: Writer, field: FieldNumber, values: [u32])
```

<div class="ref-item" id="proto-Writer-packed_fixed64" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-packed_fixed64">proto.Writer.packed_fixed64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L949" target="_blank" rel="noopener" title="proto.Writer.packed_fixed64 on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.packed_fixed64(mut w: Writer, field: FieldNumber, values: [u64])
```

<div class="ref-item" id="proto-Writer-packed_float" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-packed_float">proto.Writer.packed_float</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L941" target="_blank" rel="noopener" title="proto.Writer.packed_float on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.packed_float(mut w: Writer, field: FieldNumber, values: [f32])
```

<div class="ref-item" id="proto-Writer-packed_int32" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-packed_int32">proto.Writer.packed_int32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L820" target="_blank" rel="noopener" title="proto.Writer.packed_int32 on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.packed_int32(mut w: Writer, field: FieldNumber, values: [i32])
```

<div class="ref-item" id="proto-Writer-packed_int64" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-packed_int64">proto.Writer.packed_int64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L773" target="_blank" rel="noopener" title="proto.Writer.packed_int64 on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.packed_int64(mut w: Writer, field: FieldNumber, values: [i64])
```

<div class="ref-item" id="proto-Writer-packed_sfixed32" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-packed_sfixed32">proto.Writer.packed_sfixed32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L933" target="_blank" rel="noopener" title="proto.Writer.packed_sfixed32 on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.packed_sfixed32(mut w: Writer, field: FieldNumber, values: [i32])
```

<div class="ref-item" id="proto-Writer-packed_sfixed64" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-packed_sfixed64">proto.Writer.packed_sfixed64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L957" target="_blank" rel="noopener" title="proto.Writer.packed_sfixed64 on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.packed_sfixed64(mut w: Writer, field: FieldNumber, values: [i64])
```

<div class="ref-item" id="proto-Writer-packed_sint32" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-packed_sint32">proto.Writer.packed_sint32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L847" target="_blank" rel="noopener" title="proto.Writer.packed_sint32 on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.packed_sint32(mut w: Writer, field: FieldNumber, values: [i32])
```

<div class="ref-item" id="proto-Writer-packed_sint64" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-packed_sint64">proto.Writer.packed_sint64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L855" target="_blank" rel="noopener" title="proto.Writer.packed_sint64 on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.packed_sint64(mut w: Writer, field: FieldNumber, values: [i64])
```

<div class="ref-item" id="proto-Writer-packed_uint32" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-packed_uint32">proto.Writer.packed_uint32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L765" target="_blank" rel="noopener" title="proto.Writer.packed_uint32 on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.packed_uint32(mut w: Writer, field: FieldNumber, values: [u32])
```

<div class="ref-item" id="proto-Writer-packed_uint64" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-packed_uint64">proto.Writer.packed_uint64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L757" target="_blank" rel="noopener" title="proto.Writer.packed_uint64 on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.packed_uint64(mut w: Writer, field: FieldNumber, values: [u64])
```

Packed `uint64` repeated field; emits nothing when `values` is empty.

<div class="ref-item" id="proto-Writer-present_bool" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-present_bool">proto.Writer.present_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L429" target="_blank" rel="noopener" title="proto.Writer.present_bool on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.present_bool(mut w: Writer, field: FieldNumber, value: bool)
```

<div class="ref-item" id="proto-Writer-present_bytes" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-present_bytes">proto.Writer.present_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L633" target="_blank" rel="noopener" title="proto.Writer.present_bytes on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.present_bytes(mut w: Writer, field: FieldNumber, value: [u8])
```

Raw bytes field; always emits the tag, even for an empty payload.

<div class="ref-item" id="proto-Writer-present_double" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-present_double">proto.Writer.present_double</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L516" target="_blank" rel="noopener" title="proto.Writer.present_double on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.present_double(mut w: Writer, field: FieldNumber, value: f64)
```

<div class="ref-item" id="proto-Writer-present_enum_i32" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-present_enum_i32">proto.Writer.present_enum_i32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L441" target="_blank" rel="noopener" title="proto.Writer.present_enum_i32 on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.present_enum_i32(mut w: Writer, field: FieldNumber, value: i32)
```

<div class="ref-item" id="proto-Writer-present_fixed32" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-present_fixed32">proto.Writer.present_fixed32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L453" target="_blank" rel="noopener" title="proto.Writer.present_fixed32 on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.present_fixed32(mut w: Writer, field: FieldNumber, value: u32)
```

<div class="ref-item" id="proto-Writer-present_fixed64" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-present_fixed64">proto.Writer.present_fixed64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L491" target="_blank" rel="noopener" title="proto.Writer.present_fixed64 on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.present_fixed64(mut w: Writer, field: FieldNumber, value: u64)
```

<div class="ref-item" id="proto-Writer-present_float" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-present_float">proto.Writer.present_float</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L479" target="_blank" rel="noopener" title="proto.Writer.present_float on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.present_float(mut w: Writer, field: FieldNumber, value: f32)
```

<div class="ref-item" id="proto-Writer-present_int32" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-present_int32">proto.Writer.present_int32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L393" target="_blank" rel="noopener" title="proto.Writer.present_int32 on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.present_int32(mut w: Writer, field: FieldNumber, value: i32)
```

<div class="ref-item" id="proto-Writer-present_int64" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-present_int64">proto.Writer.present_int64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L381" target="_blank" rel="noopener" title="proto.Writer.present_int64 on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.present_int64(mut w: Writer, field: FieldNumber, value: i64)
```

<div class="ref-item" id="proto-Writer-present_sfixed32" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-present_sfixed32">proto.Writer.present_sfixed32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L465" target="_blank" rel="noopener" title="proto.Writer.present_sfixed32 on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.present_sfixed32(mut w: Writer, field: FieldNumber, value: i32)
```

<div class="ref-item" id="proto-Writer-present_sfixed64" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-present_sfixed64">proto.Writer.present_sfixed64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L503" target="_blank" rel="noopener" title="proto.Writer.present_sfixed64 on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.present_sfixed64(mut w: Writer, field: FieldNumber, value: i64)
```

<div class="ref-item" id="proto-Writer-present_sint32" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-present_sint32">proto.Writer.present_sint32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L405" target="_blank" rel="noopener" title="proto.Writer.present_sint32 on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.present_sint32(mut w: Writer, field: FieldNumber, value: i32)
```

<div class="ref-item" id="proto-Writer-present_sint64" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-present_sint64">proto.Writer.present_sint64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L417" target="_blank" rel="noopener" title="proto.Writer.present_sint64 on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.present_sint64(mut w: Writer, field: FieldNumber, value: i64)
```

<div class="ref-item" id="proto-Writer-present_string" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-present_string">proto.Writer.present_string</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L612" target="_blank" rel="noopener" title="proto.Writer.present_string on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.present_string(mut w: Writer, field: FieldNumber, value: str)
```

UTF-8 string field; always emits the tag, even for `""`.

<div class="ref-item" id="proto-Writer-present_uint32" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-present_uint32">proto.Writer.present_uint32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L369" target="_blank" rel="noopener" title="proto.Writer.present_uint32 on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.present_uint32(mut w: Writer, field: FieldNumber, value: u32)
```

<div class="ref-item" id="proto-Writer-present_uint64" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-present_uint64">proto.Writer.present_uint64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L357" target="_blank" rel="noopener" title="proto.Writer.present_uint64 on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.present_uint64(mut w: Writer, field: FieldNumber, value: u64)
```

Varint field; always emits the tag, even for `0`.

<div class="ref-item" id="proto-Writer-raw" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-raw">proto.Writer.raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L63" target="_blank" rel="noopener" title="proto.Writer.raw on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.raw(mut w: Writer, bytes: [u8])
```

Appends already-encoded bytes verbatim.

<div class="ref-item" id="proto-Writer-raw_varint" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-raw_varint">proto.Writer.raw_varint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L202" target="_blank" rel="noopener" title="proto.Writer.raw_varint on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.raw_varint(mut w: Writer, value: u64)
```

Appends a bare base-128 varint (the canonical minimal encoding).

<div class="ref-item" id="proto-Writer-reserve" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-reserve">proto.Writer.reserve</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L652" target="_blank" rel="noopener" title="proto.Writer.reserve on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.reserve(mut w: Writer, extra: u64)
```

Ensures room for at least `extra` additional bytes without reallocating.

<div class="ref-item" id="proto-Writer-sfixed32" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-sfixed32">proto.Writer.sfixed32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L459" target="_blank" rel="noopener" title="proto.Writer.sfixed32 on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.sfixed32(mut w: Writer, field: FieldNumber, value: i32)
```

Little-endian signed fixed32; omitted at default `0`.

<div class="ref-item" id="proto-Writer-sfixed64" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-sfixed64">proto.Writer.sfixed64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L497" target="_blank" rel="noopener" title="proto.Writer.sfixed64 on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.sfixed64(mut w: Writer, field: FieldNumber, value: i64)
```

Little-endian signed fixed64; omitted at default `0`.

<div class="ref-item" id="proto-Writer-sint32" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-sint32">proto.Writer.sint32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L399" target="_blank" rel="noopener" title="proto.Writer.sint32 on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.sint32(mut w: Writer, field: FieldNumber, value: i32)
```

Zigzag varint field; omitted at default `0`.

<div class="ref-item" id="proto-Writer-sint64" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-sint64">proto.Writer.sint64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L411" target="_blank" rel="noopener" title="proto.Writer.sint64 on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.sint64(mut w: Writer, field: FieldNumber, value: i64)
```

Zigzag varint field; omitted at default `0`.

<div class="ref-item" id="proto-Writer-string" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-string">proto.Writer.string</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L601" target="_blank" rel="noopener" title="proto.Writer.string on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.string(mut w: Writer, field: FieldNumber, value: str)
```

UTF-8 string field; omitted at default `""`.

<div class="ref-item" id="proto-Writer-uint32" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-uint32">proto.Writer.uint32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L363" target="_blank" rel="noopener" title="proto.Writer.uint32 on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.uint32(mut w: Writer, field: FieldNumber, value: u32)
```

Varint field keeping the low 32 bits; omitted at default `0`.

<div class="ref-item" id="proto-Writer-uint64" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-uint64">proto.Writer.uint64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L350" target="_blank" rel="noopener" title="proto.Writer.uint64 on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.uint64(mut w: Writer, field: FieldNumber, value: u64)
```

Varint field; omitted at default `0`.

<div class="ref-item" id="proto-Writer-unknown_fields" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-unknown_fields">proto.Writer.unknown_fields</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L76" target="_blank" rel="noopener" title="proto.Writer.unknown_fields on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.unknown_fields(mut w: Writer, u: UnknownFields)
```

Appends preserved unknown fields verbatim.

<div class="ref-item" id="proto-Writer-view_of" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-view_of">proto.Writer.view_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L29" target="_blank" rel="noopener" title="proto.Writer.view_of on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.view_of(w: Writer) -> [u8]
```

The encoded bytes written so far, borrowed.

<div class="ref-item" id="proto-Writer-with_capacity" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-with_capacity">proto.Writer.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L17" target="_blank" rel="noopener" title="proto.Writer.with_capacity on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.with_capacity(cap: u64) -> Writer
```

A fresh writer with room for at least `cap` bytes.

<div class="ref-item" id="proto-Writer-write_message_header" data-of="proto.Writer"><a class="ref-name" href="#proto-Writer-write_message_header">proto.Writer.write_message_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L659" target="_blank" rel="noopener" title="proto.Writer.write_message_header on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.Writer.write_message_header(mut w: Writer, field: FieldNumber, len: u64)
```

Writes the tag and precomputed byte length of a length-delimited submessage field, avoiding
placeholder backpatching and payload shifting on messages >= 128 bytes.

</div>


## Enums

<div class="ref-item" id="proto-Fault"><a class="ref-name" href="#proto-Fault">proto.Fault</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/types.blood#L73" target="_blank" rel="noopener" title="proto.Fault on GitHub">pkg/proto/types.blood ↗</a></div>

```blood sig
pub enum proto.Fault { InvalidKey { value: u64 }, InvalidFieldNumber { number: u64 }, InvalidWireType { wire: u32 }, TruncatedVarint, VarintOverflow, TruncatedFixed { needed: u64, remaining: u64 }, LengthOutOfBounds { length: u64, remaining: u64 }, InvalidUtf8, UnexpectedEndGroup { field: u32 }, MismatchedEndGroup { expected: u32, found: u32 }, UnterminatedGroup { field: u32 }, DepthLimit { max: u64 }, FieldLimit { max: u64 }, MessageTooLarge { size: u64, max: u64 }, UnknownLimit { max: u64 }, UnexpectedWire { number: u32, want: WireType, got: WireType }, BadPackedLength { length: u64, unit: u64 } }
```

A closed wire-decoder or wire-helper failure kind. `Error.at` carries the absolute byte
offset of the key, length prefix, payload start, offending UTF-8 byte or end tag.

<div class="ref-item" id="proto-gen-BreakingCode"><a class="ref-name" href="#proto-gen-BreakingCode">proto.gen.BreakingCode</a><a class="ref-of" href="#of-proto-gen-BreakingCode">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/breaking.blood#L60" target="_blank" rel="noopener" title="proto.gen.BreakingCode on GitHub">pkg/proto/gen/breaking.blood ↗</a></div>

```blood sig
pub enum proto.gen.BreakingCode { FieldRemovedWithoutReserve, FieldTypeIncompatible, FieldCardinalityChanged, FieldPresenceChanged, FieldOneofChanged, FieldPackedChanged, ReservedNumberReused, ReservedRangeRemoved, EnumValueRemovedWithoutReserve, EnumZeroValueChanged, MethodSignatureChanged, MethodStreamingChanged, FieldRemovedWithoutNameReserve, EnumValueRemovedWithoutNameReserve, FieldJsonNameChanged, EnumValueNameChanged, ReservedNameReused, MessageDeleted, EnumDeleted, ServiceDeleted, MethodDeleted, FieldDeleted, EnumValueDeleted, ReservedNameRemoved, FieldNameChanged, FileDeleted, FilePackageChanged, FileMovedType, FileMovedService }
```

<div class="ref-members" id="of-proto-gen-BreakingCode">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="proto-gen-BreakingCode-rule" data-of="proto.gen.BreakingCode"><a class="ref-name" href="#proto-gen-BreakingCode-rule">proto.gen.BreakingCode.rule</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/breaking.blood#L92" target="_blank" rel="noopener" title="proto.gen.BreakingCode.rule on GitHub">pkg/proto/gen/breaking.blood ↗</a></div>

```blood sig
pub fn proto.gen.BreakingCode.rule(c: BreakingCode) -> str
```

</div>

<div class="ref-item" id="proto-gen-Code"><a class="ref-name" href="#proto-gen-Code">proto.gen.Code</a><a class="ref-of" href="#of-proto-gen-Code">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L15" target="_blank" rel="noopener" title="proto.gen.Code on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub enum proto.gen.Code { Syntax, InvalidFieldNumber, InvalidEnum, InvalidImport, BloodNameCollision, IllegalTypeOrLabel, InvalidDescriptor }
```

A checkable schema diagnostic category. The printed code is `proto[E00]` .. `proto[E06]`.

<div class="ref-members" id="of-proto-gen-Code">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="proto-gen-Code-code" data-of="proto.gen.Code"><a class="ref-name" href="#proto-gen-Code-code">proto.gen.Code.code</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L25" target="_blank" rel="noopener" title="proto.gen.Code.code on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub fn proto.gen.Code.code(c: Code) -> str
```

<div class="ref-item" id="proto-gen-Code-slug" data-of="proto.gen.Code"><a class="ref-name" href="#proto-gen-Code-slug">proto.gen.Code.slug</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L37" target="_blank" rel="noopener" title="proto.gen.Code.slug on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub fn proto.gen.Code.slug(c: Code) -> str
```

</div>

<div class="ref-item" id="proto-gen-FieldType"><a class="ref-name" href="#proto-gen-FieldType">proto.gen.FieldType</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L383" target="_blank" rel="noopener" title="proto.gen.FieldType on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub enum proto.gen.FieldType { Plain { typ: TypeRef }, Map { key: MapKey, value: TypeRef } }
```

<div class="ref-item" id="proto-gen-Label"><a class="ref-name" href="#proto-gen-Label">proto.gen.Label</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L371" target="_blank" rel="noopener" title="proto.gen.Label on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub enum proto.gen.Label { Singular, Optional, Repeated }
```

<div class="ref-item" id="proto-gen-MapKey"><a class="ref-name" href="#proto-gen-MapKey">proto.gen.MapKey</a><a class="ref-of" href="#of-proto-gen-MapKey">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L312" target="_blank" rel="noopener" title="proto.gen.MapKey on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub enum proto.gen.MapKey { Int32, Int64, Uint32, Uint64, Sint32, Sint64, Fixed32, Fixed64, Sfixed32, Sfixed64, Bool, String }
```

<div class="ref-members" id="of-proto-gen-MapKey">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="proto-gen-MapKey-blood_type" data-of="proto.gen.MapKey"><a class="ref-name" href="#proto-gen-MapKey-blood_type">proto.gen.MapKey.blood_type</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L366" target="_blank" rel="noopener" title="proto.gen.MapKey.blood_type on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub fn proto.gen.MapKey.blood_type(k: MapKey) -> str
```

<div class="ref-item" id="proto-gen-MapKey-proto_name" data-of="proto.gen.MapKey"><a class="ref-name" href="#proto-gen-MapKey-proto_name">proto.gen.MapKey.proto_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L362" target="_blank" rel="noopener" title="proto.gen.MapKey.proto_name on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub fn proto.gen.MapKey.proto_name(k: MapKey) -> str
```

</div>

<div class="ref-item" id="proto-gen-Member"><a class="ref-name" href="#proto-gen-Member">proto.gen.Member</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L407" target="_blank" rel="noopener" title="proto.gen.Member on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub enum proto.gen.Member { Field { field: Field }, Oneof { oneof: Oneof } }
```

<div class="ref-item" id="proto-gen-ProtoSyntax"><a class="ref-name" href="#proto-gen-ProtoSyntax">proto.gen.ProtoSyntax</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/emit_proto.blood#L13" target="_blank" rel="noopener" title="proto.gen.ProtoSyntax on GitHub">pkg/proto/gen/emit_proto.blood ↗</a></div>

```blood sig
pub enum proto.gen.ProtoSyntax { Proto3, Edition2024 }
```

Target syntax emitted by `emit_proto_with` and `encode_descriptor_set`.

<div class="ref-item" id="proto-gen-RawLabel"><a class="ref-name" href="#proto-gen-RawLabel">proto.gen.RawLabel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L107" target="_blank" rel="noopener" title="proto.gen.RawLabel on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub enum proto.gen.RawLabel { Singular, Optional, Repeated, Required }
```

<div class="ref-item" id="proto-gen-RawMember"><a class="ref-name" href="#proto-gen-RawMember">proto.gen.RawMember</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L134" target="_blank" rel="noopener" title="proto.gen.RawMember on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub enum proto.gen.RawMember { Field { field: RawField }, Oneof { oneof: RawOneof } }
```

<div class="ref-item" id="proto-gen-RuleSet"><a class="ref-name" href="#proto-gen-RuleSet">proto.gen.RuleSet</a><a class="ref-of" href="#of-proto-gen-RuleSet">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/breaking.blood#L20" target="_blank" rel="noopener" title="proto.gen.RuleSet on GitHub">pkg/proto/gen/breaking.blood ↗</a></div>

```blood sig
pub enum proto.gen.RuleSet { Wire, WireJson, Package, File }
```

<div class="ref-members" id="of-proto-gen-RuleSet">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="proto-gen-RuleSet-name" data-of="proto.gen.RuleSet"><a class="ref-name" href="#proto-gen-RuleSet-name">proto.gen.RuleSet.name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/breaking.blood#L37" target="_blank" rel="noopener" title="proto.gen.RuleSet.name on GitHub">pkg/proto/gen/breaking.blood ↗</a></div>

```blood sig
pub fn proto.gen.RuleSet.name(r: RuleSet) -> str
```

<div class="ref-item" id="proto-gen-RuleSet-parse" data-of="proto.gen.RuleSet"><a class="ref-name" href="#proto-gen-RuleSet-parse">proto.gen.RuleSet.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/breaking.blood#L27" target="_blank" rel="noopener" title="proto.gen.RuleSet.parse on GitHub">pkg/proto/gen/breaking.blood ↗</a></div>

```blood sig
pub fn proto.gen.RuleSet.parse(name: str) -> Option<RuleSet>
```

</div>

<div class="ref-item" id="proto-gen-Scalar"><a class="ref-name" href="#proto-gen-Scalar">proto.gen.Scalar</a><a class="ref-of" href="#of-proto-gen-Scalar">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L221" target="_blank" rel="noopener" title="proto.gen.Scalar on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub enum proto.gen.Scalar { Double, Float, Int32, Int64, Uint32, Uint64, Sint32, Sint64, Fixed32, Fixed64, Sfixed32, Sfixed64, Bool, String, Bytes }
```

<div class="ref-members" id="of-proto-gen-Scalar">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="proto-gen-Scalar-blood_type" data-of="proto.gen.Scalar"><a class="ref-name" href="#proto-gen-Scalar-blood_type">proto.gen.Scalar.blood_type</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L281" target="_blank" rel="noopener" title="proto.gen.Scalar.blood_type on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub fn proto.gen.Scalar.blood_type(s: Scalar) -> str
```

Blood's spelling for a scalar field type.

<div class="ref-item" id="proto-gen-Scalar-default_literal" data-of="proto.gen.Scalar"><a class="ref-name" href="#proto-gen-Scalar-default_literal">proto.gen.Scalar.default_literal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L295" target="_blank" rel="noopener" title="proto.gen.Scalar.default_literal on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub fn proto.gen.Scalar.default_literal(s: Scalar) -> str
```

<div class="ref-item" id="proto-gen-Scalar-is_packable" data-of="proto.gen.Scalar"><a class="ref-name" href="#proto-gen-Scalar-is_packable">proto.gen.Scalar.is_packable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L307" target="_blank" rel="noopener" title="proto.gen.Scalar.is_packable on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub fn proto.gen.Scalar.is_packable(s: Scalar) -> bool
```

Whether a scalar may use the packed repeated representation.

<div class="ref-item" id="proto-gen-Scalar-proto_name" data-of="proto.gen.Scalar"><a class="ref-name" href="#proto-gen-Scalar-proto_name">proto.gen.Scalar.proto_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L260" target="_blank" rel="noopener" title="proto.gen.Scalar.proto_name on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub fn proto.gen.Scalar.proto_name(s: Scalar) -> str
```

</div>

<div class="ref-item" id="proto-gen-TypeRef"><a class="ref-name" href="#proto-gen-TypeRef">proto.gen.TypeRef</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L377" target="_blank" rel="noopener" title="proto.gen.TypeRef on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub enum proto.gen.TypeRef { Scalar { scalar: Scalar }, Message { name: str }, Enum { name: str } }
```

<div class="ref-item" id="proto-WireType"><a class="ref-name" href="#proto-WireType">proto.WireType</a><a class="ref-of" href="#of-proto-WireType">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/types.blood#L14" target="_blank" rel="noopener" title="proto.WireType on GitHub">pkg/proto/types.blood ↗</a></div>

```blood sig
pub enum proto.WireType { Varint, Fixed64, LengthDelimited, StartGroup, EndGroup, Fixed32 }
```

The six Protobuf wire types (3-bit tag code).

<div class="ref-members" id="of-proto-WireType">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="proto-WireType-code" data-of="proto.WireType"><a class="ref-name" href="#proto-WireType-code">proto.WireType.code</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/types.blood#L25" target="_blank" rel="noopener" title="proto.WireType.code on GitHub">pkg/proto/types.blood ↗</a></div>

```blood sig
pub fn proto.WireType.code(w: WireType) -> u32
```

Wire code `0..=5` for `w`.

<div class="ref-item" id="proto-WireType-from_code" data-of="proto.WireType"><a class="ref-name" href="#proto-WireType-from_code">proto.WireType.from_code</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/types.blood#L38" target="_blank" rel="noopener" title="proto.WireType.from_code on GitHub">pkg/proto/types.blood ↗</a></div>

```blood sig
pub fn proto.WireType.from_code(code: u32) -> Option<WireType>
```

Parse a 3-bit wire code; codes 6 and 7 are invalid and return `.None`.

</div>


## Refined types

<div class="ref-item" id="proto-FieldNumber"><a class="ref-name" href="#proto-FieldNumber">proto.FieldNumber</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/types.blood#L10" target="_blank" rel="noopener" title="proto.FieldNumber on GitHub">pkg/proto/types.blood ↗</a></div>

```blood sig
pub type proto.FieldNumber = u32 where self >= 1 && self <= 536_870_911
```

A wire-valid field number: `1..=MAX_FIELD_NUMBER`. Passing a literal out of range to a
refined parameter is a check error; the schema generator still validates its own schema.


## Functions

<div class="ref-item" id="proto-field_key"><a class="ref-name" href="#proto-field_key">proto.field_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/types.blood#L108" target="_blank" rel="noopener" title="proto.field_key on GitHub">pkg/proto/types.blood ↗</a></div>

```blood sig
pub fn proto.field_key(number: u32, wire: WireType) -> u64 fails { Error }
```

Checked dynamic field-key encoder. Generated code uses the refined `FieldNumber` overloads
on `Writer`; this helper serves descriptors and reflective callers.

<div class="ref-item" id="proto-gen-blood_grpc_output_path"><a class="ref-name" href="#proto-gen-blood_grpc_output_path">proto.gen.blood_grpc_output_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/generate/grpc.blood#L6" target="_blank" rel="noopener" title="proto.gen.blood_grpc_output_path on GitHub">pkg/proto/gen/generate/grpc.blood ↗</a></div>

```blood sig
pub fn proto.gen.blood_grpc_output_path(source_path: str) -> str
```

<div class="ref-item" id="proto-gen-blood_output_path"><a class="ref-name" href="#proto-gen-blood_output_path">proto.gen.blood_output_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/generate/generate.blood#L26" target="_blank" rel="noopener" title="proto.gen.blood_output_path on GitHub">pkg/proto/gen/generate/generate.blood ↗</a></div>

```blood sig
pub fn proto.gen.blood_output_path(source_path: str) -> str
```

<div class="ref-item" id="proto-gen-build_lock"><a class="ref-name" href="#proto-gen-build_lock">proto.gen.build_lock</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/lock.blood#L256" target="_blank" rel="noopener" title="proto.gen.build_lock on GitHub">pkg/proto/gen/lock.blood ↗</a></div>

```blood sig
pub fn proto.gen.build_lock(schema: Schema, options: EmitProtoOptions) -> ProtoLock
```

Builds a deterministic, SHA-256-sealed `ProtoLock` from `schema`.

<div class="ref-item" id="proto-gen-build_one"><a class="ref-name" href="#proto-gen-build_one">proto.gen.build_one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/api.blood#L45" target="_blank" rel="noopener" title="proto.gen.build_one on GitHub">pkg/proto/gen/api.blood ↗</a></div>

```blood sig
pub fn proto.gen.build_one(path: str, source: str) -> SchemaResult
```

Convenience wrapper for a single source file (plain bindings).

<div class="ref-item" id="proto-gen-build_one_grpc"><a class="ref-name" href="#proto-gen-build_one_grpc">proto.gen.build_one_grpc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/api.blood#L52" target="_blank" rel="noopener" title="proto.gen.build_one_grpc on GitHub">pkg/proto/gen/api.blood ↗</a></div>

```blood sig
pub fn proto.gen.build_one_grpc(path: str, source: str) -> SchemaResult
```

Convenience wrapper for a single source file including --grpc-only helper names.

<div class="ref-item" id="proto-gen-build_schema"><a class="ref-name" href="#proto-gen-build_schema">proto.gen.build_schema</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/api.blood#L35" target="_blank" rel="noopener" title="proto.gen.build_schema on GitHub">pkg/proto/gen/api.blood ↗</a></div>

```blood sig
pub fn proto.gen.build_schema(move sources: Vec<SourceFile>) -> SchemaResult
```

Parses and resolves a sorted set of proto-root-relative source files for plain bindings.
Returns no schema when any syntax or validation diagnostic was produced.

<div class="ref-item" id="proto-gen-build_schema_from_descriptor"><a class="ref-name" href="#proto-gen-build_schema_from_descriptor">proto.gen.build_schema_from_descriptor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/descriptor.blood#L890" target="_blank" rel="noopener" title="proto.gen.build_schema_from_descriptor on GitHub">pkg/proto/gen/descriptor.blood ↗</a></div>

```blood sig
pub fn proto.gen.build_schema_from_descriptor(bytes: [u8]) -> SchemaResult
```

<div class="ref-item" id="proto-gen-build_schema_from_descriptor_grpc"><a class="ref-name" href="#proto-gen-build_schema_from_descriptor_grpc">proto.gen.build_schema_from_descriptor_grpc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/descriptor.blood#L894" target="_blank" rel="noopener" title="proto.gen.build_schema_from_descriptor_grpc on GitHub">pkg/proto/gen/descriptor.blood ↗</a></div>

```blood sig
pub fn proto.gen.build_schema_from_descriptor_grpc(bytes: [u8]) -> SchemaResult
```

<div class="ref-item" id="proto-gen-build_schema_grpc"><a class="ref-name" href="#proto-gen-build_schema_grpc">proto.gen.build_schema_grpc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/api.blood#L40" target="_blank" rel="noopener" title="proto.gen.build_schema_grpc on GitHub">pkg/proto/gen/api.blood ↗</a></div>

```blood sig
pub fn proto.gen.build_schema_grpc(move sources: Vec<SourceFile>) -> SchemaResult
```

Parses and resolves sources including names emitted only by --grpc sidecars.

<div class="ref-item" id="proto-gen-check_breaking"><a class="ref-name" href="#proto-gen-check_breaking">proto.gen.check_breaking</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/breaking.blood#L980" target="_blank" rel="noopener" title="proto.gen.check_breaking on GitHub">pkg/proto/gen/breaking.blood ↗</a></div>

```blood sig
pub fn proto.gen.check_breaking(baseline: ProtoLock, current: ProtoLock, rules: RuleSet) -> Vec<BreakingChange>
```

Compares `current` against `baseline` under `rules` and returns all breaking changes in
deterministic order.

<div class="ref-item" id="proto-gen-emit_proto_all"><a class="ref-name" href="#proto-gen-emit_proto_all">proto.gen.emit_proto_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/emit_proto.blood#L81" target="_blank" rel="noopener" title="proto.gen.emit_proto_all on GitHub">pkg/proto/gen/emit_proto.blood ↗</a></div>

```blood sig
pub fn proto.gen.emit_proto_all(schema: Schema, options: EmitProtoOptions) -> Vec<GeneratedFile>
```

Emits canonical `.proto` outputs for every file in `schema`, sorted by source `path`.

<div class="ref-item" id="proto-gen-emit_proto_with"><a class="ref-name" href="#proto-gen-emit_proto_with">proto.gen.emit_proto_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/emit_proto.blood#L25" target="_blank" rel="noopener" title="proto.gen.emit_proto_with on GitHub">pkg/proto/gen/emit_proto.blood ↗</a></div>

```blood sig
pub fn proto.gen.emit_proto_with(file: FileModel, options: EmitProtoOptions) -> str
```

Emits canonical, byte-stable `.proto` text for `file` using `opts`.

<div class="ref-item" id="proto-gen-encode_descriptor_set"><a class="ref-name" href="#proto-gen-encode_descriptor_set">proto.gen.encode_descriptor_set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/descriptor_write.blood#L43" target="_blank" rel="noopener" title="proto.gen.encode_descriptor_set on GitHub">pkg/proto/gen/descriptor_write.blood ↗</a></div>

```blood sig
pub fn proto.gen.encode_descriptor_set(schema: Schema, options: EmitProtoOptions) -> Vec<u8>
```

Encodes `schema` as a deterministic binary `google.protobuf.FileDescriptorSet` with files
sorted by source `path`.

<div class="ref-item" id="proto-gen-generate_all"><a class="ref-name" href="#proto-gen-generate_all">proto.gen.generate_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/generate/generate.blood#L124" target="_blank" rel="noopener" title="proto.gen.generate_all on GitHub">pkg/proto/gen/generate/generate.blood ↗</a></div>

```blood sig
pub fn proto.gen.generate_all(schema: Schema) -> Vec<GeneratedFile>
```

<div class="ref-item" id="proto-gen-generate_all_grpc"><a class="ref-name" href="#proto-gen-generate_all_grpc">proto.gen.generate_all_grpc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/generate/grpc.blood#L784" target="_blank" rel="noopener" title="proto.gen.generate_all_grpc on GitHub">pkg/proto/gen/generate/grpc.blood ↗</a></div>

```blood sig
pub fn proto.gen.generate_all_grpc(schema: Schema) -> Vec<GeneratedFile>
```

<div class="ref-item" id="proto-gen-generate_content"><a class="ref-name" href="#proto-gen-generate_content">proto.gen.generate_content</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/generate/generate.blood#L85" target="_blank" rel="noopener" title="proto.gen.generate_content on GitHub">pkg/proto/gen/generate/generate.blood ↗</a></div>

```blood sig
pub fn proto.gen.generate_content(schema: Schema, file: FileModel) -> str
```

<div class="ref-item" id="proto-gen-generate_file"><a class="ref-name" href="#proto-gen-generate_file">proto.gen.generate_file</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/generate/generate.blood#L113" target="_blank" rel="noopener" title="proto.gen.generate_file on GitHub">pkg/proto/gen/generate/generate.blood ↗</a></div>

```blood sig
pub fn proto.gen.generate_file(schema: Schema, source_path: str) -> Option<GeneratedFile>
```

<div class="ref-item" id="proto-gen-generate_grpc_content"><a class="ref-name" href="#proto-gen-generate_grpc_content">proto.gen.generate_grpc_content</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/generate/grpc.blood#L766" target="_blank" rel="noopener" title="proto.gen.generate_grpc_content on GitHub">pkg/proto/gen/generate/grpc.blood ↗</a></div>

```blood sig
pub fn proto.gen.generate_grpc_content(schema: Schema, file: FileModel) -> str
```

<div class="ref-item" id="proto-gen-generate_grpc_file"><a class="ref-name" href="#proto-gen-generate_grpc_file">proto.gen.generate_grpc_file</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/generate/grpc.blood#L771" target="_blank" rel="noopener" title="proto.gen.generate_grpc_file on GitHub">pkg/proto/gen/generate/grpc.blood ↗</a></div>

```blood sig
pub fn proto.gen.generate_grpc_file(schema: Schema, source_path: str) -> Option<GeneratedFile>
```

<div class="ref-item" id="proto-gen-generate_selected"><a class="ref-name" href="#proto-gen-generate_selected">proto.gen.generate_selected</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/generate/generate.blood#L139" target="_blank" rel="noopener" title="proto.gen.generate_selected on GitHub">pkg/proto/gen/generate/generate.blood ↗</a></div>

```blood sig
pub fn proto.gen.generate_selected(schema: Schema, paths: Vec<str>) -> Vec<GeneratedFile> fails { MissingSchema }
```

<div class="ref-item" id="proto-gen-generate_selected_grpc"><a class="ref-name" href="#proto-gen-generate_selected_grpc">proto.gen.generate_selected_grpc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/generate/grpc.blood#L796" target="_blank" rel="noopener" title="proto.gen.generate_selected_grpc on GitHub">pkg/proto/gen/generate/grpc.blood ↗</a></div>

```blood sig
pub fn proto.gen.generate_selected_grpc(schema: Schema, paths: Vec<str>) -> Vec<GeneratedFile> fails { MissingSchema }
```

<div class="ref-item" id="proto-gen-map_key_from_name"><a class="ref-name" href="#proto-gen-map_key_from_name">proto.gen.map_key_from_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L327" target="_blank" rel="noopener" title="proto.gen.map_key_from_name on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub fn proto.gen.map_key_from_name(name: str) -> Option<MapKey>
```

<div class="ref-item" id="proto-gen-parse_lock"><a class="ref-name" href="#proto-gen-parse_lock">proto.gen.parse_lock</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/lock.blood#L314" target="_blank" rel="noopener" title="proto.gen.parse_lock on GitHub">pkg/proto/gen/lock.blood ↗</a></div>

```blood sig
pub fn proto.gen.parse_lock(text: str) -> ProtoLock fails { LockError }
```

Parses and verifies a `proto.lock` file, failing closed on invalid JSON, unsupported schema
version, or a mismatched SHA-256 `digest`.

<div class="ref-item" id="proto-gen-parse_proto"><a class="ref-name" href="#proto-gen-parse_proto">proto.gen.parse_proto</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/parse.blood#L829" target="_blank" rel="noopener" title="proto.gen.parse_proto on GitHub">pkg/proto/gen/parse.blood ↗</a></div>

```blood sig
pub fn proto.gen.parse_proto(path: str, source: str) -> RawParse
```

Parses one `.proto` source file. Lexical or grammar errors return a diagnostic at the token.

<div class="ref-item" id="proto-gen-render_breaking"><a class="ref-name" href="#proto-gen-render_breaking">proto.gen.render_breaking</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/breaking.blood#L1057" target="_blank" rel="noopener" title="proto.gen.render_breaking on GitHub">pkg/proto/gen/breaking.blood ↗</a></div>

```blood sig
pub fn proto.gen.render_breaking(changes: Vec<BreakingChange>) -> str
```

Formats breaking changes as stable diagnostic lines with indented `help:` hints.

<div class="ref-item" id="proto-gen-render_descriptor_manifest"><a class="ref-name" href="#proto-gen-render_descriptor_manifest">proto.gen.render_descriptor_manifest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/generate/generate.blood#L161" target="_blank" rel="noopener" title="proto.gen.render_descriptor_manifest on GitHub">pkg/proto/gen/generate/generate.blood ↗</a></div>

```blood sig
pub fn proto.gen.render_descriptor_manifest(generated: Vec<GeneratedFile>) -> str
```

The next descriptor set may omit the old schemas entirely. Record the exact
output bytes' digest so prune can verify a file without the old descriptor.

<div class="ref-item" id="proto-gen-render_diagnostics"><a class="ref-name" href="#proto-gen-render_diagnostics">proto.gen.render_diagnostics</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L81" target="_blank" rel="noopener" title="proto.gen.render_diagnostics on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub fn proto.gen.render_diagnostics(ds: Vec<Diagnostic>) -> str
```

<div class="ref-item" id="proto-gen-render_lock"><a class="ref-name" href="#proto-gen-render_lock">proto.gen.render_lock</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/lock.blood#L301" target="_blank" rel="noopener" title="proto.gen.render_lock on GitHub">pkg/proto/gen/lock.blood ↗</a></div>

```blood sig
pub fn proto.gen.render_lock(lock: ProtoLock) -> str
```

Renders `lock` as canonical, diff-friendly pretty JSON ending with a single newline.

<div class="ref-item" id="proto-gen-render_manifest"><a class="ref-name" href="#proto-gen-render_manifest">proto.gen.render_manifest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/generate/generate.blood#L155" target="_blank" rel="noopener" title="proto.gen.render_manifest on GitHub">pkg/proto/gen/generate/generate.blood ↗</a></div>

```blood sig
pub fn proto.gen.render_manifest(generated: Vec<GeneratedFile>) -> str
```

<div class="ref-item" id="proto-gen-scalar_from_name"><a class="ref-name" href="#proto-gen-scalar_from_name">proto.gen.scalar_from_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L239" target="_blank" rel="noopener" title="proto.gen.scalar_from_name on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub fn proto.gen.scalar_from_name(name: str) -> Option<Scalar>
```

<div class="ref-item" id="proto-size_i32"><a class="ref-name" href="#proto-size_i32">proto.size_i32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L667" target="_blank" rel="noopener" title="proto.size_i32 on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.size_i32(value: i32) -> u64
```

<div class="ref-item" id="proto-size_ld"><a class="ref-name" href="#proto-size_ld">proto.size_ld</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L681" target="_blank" rel="noopener" title="proto.size_ld on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.size_ld(field: u32, len: u64) -> u64
```

<div class="ref-item" id="proto-size_sint32"><a class="ref-name" href="#proto-size_sint32">proto.size_sint32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L672" target="_blank" rel="noopener" title="proto.size_sint32 on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.size_sint32(value: i32) -> u64
```

<div class="ref-item" id="proto-size_sint64"><a class="ref-name" href="#proto-size_sint64">proto.size_sint64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L675" target="_blank" rel="noopener" title="proto.size_sint64 on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.size_sint64(value: i64) -> u64
```

<div class="ref-item" id="proto-size_tag"><a class="ref-name" href="#proto-size_tag">proto.size_tag</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L678" target="_blank" rel="noopener" title="proto.size_tag on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.size_tag(field: u32) -> u64
```

<div class="ref-item" id="proto-size_varint"><a class="ref-name" href="#proto-size_varint">proto.size_varint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood#L664" target="_blank" rel="noopener" title="proto.size_varint on GitHub">pkg/proto/writer.blood ↗</a></div>

```blood sig
pub fn proto.size_varint(value: u64) -> u64
```


## Constants

<div class="ref-item" id="proto-gen-DESCRIPTOR_MANIFEST_HEADER"><a class="ref-name" href="#proto-gen-DESCRIPTOR_MANIFEST_HEADER">proto.gen.DESCRIPTOR_MANIFEST_HEADER</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/generate/generate.blood#L9" target="_blank" rel="noopener" title="proto.gen.DESCRIPTOR_MANIFEST_HEADER on GitHub">pkg/proto/gen/generate/generate.blood ↗</a></div>

```blood sig
pub const proto.gen.DESCRIPTOR_MANIFEST_HEADER: str
```

<div class="ref-item" id="proto-gen-LOCK_FILE"><a class="ref-name" href="#proto-gen-LOCK_FILE">proto.gen.LOCK_FILE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/lock.blood#L10" target="_blank" rel="noopener" title="proto.gen.LOCK_FILE on GitHub">pkg/proto/gen/lock.blood ↗</a></div>

```blood sig
pub const proto.gen.LOCK_FILE: str
```

<div class="ref-item" id="proto-gen-MANIFEST_FILE"><a class="ref-name" href="#proto-gen-MANIFEST_FILE">proto.gen.MANIFEST_FILE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/generate/generate.blood#L8" target="_blank" rel="noopener" title="proto.gen.MANIFEST_FILE on GitHub">pkg/proto/gen/generate/generate.blood ↗</a></div>

```blood sig
pub const proto.gen.MANIFEST_FILE: str
```

<div class="ref-item" id="proto-gen-MANIFEST_HEADER"><a class="ref-name" href="#proto-gen-MANIFEST_HEADER">proto.gen.MANIFEST_HEADER</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/generate/generate.blood#L10" target="_blank" rel="noopener" title="proto.gen.MANIFEST_HEADER on GitHub">pkg/proto/gen/generate/generate.blood ↗</a></div>

```blood sig
pub const proto.gen.MANIFEST_HEADER: str
```

<div class="ref-item" id="proto-gen-MAX_NESTING_DEPTH"><a class="ref-name" href="#proto-gen-MAX_NESTING_DEPTH">proto.gen.MAX_NESTING_DEPTH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L7" target="_blank" rel="noopener" title="proto.gen.MAX_NESTING_DEPTH on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub const proto.gen.MAX_NESTING_DEPTH: u64
```

Maximum nested message depth accepted by both the native reader and descriptor decoder.

<div class="ref-item" id="proto-gen-MAX_SCHEMA_FILES"><a class="ref-name" href="#proto-gen-MAX_SCHEMA_FILES">proto.gen.MAX_SCHEMA_FILES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood#L11" target="_blank" rel="noopener" title="proto.gen.MAX_SCHEMA_FILES on GitHub">pkg/proto/gen/model.blood ↗</a></div>

```blood sig
pub const proto.gen.MAX_SCHEMA_FILES: u64
```

Maximum number of files in one schema, for both `.proto` sources and descriptor sets.
Import visibility is a dense `n * n` bitset pair, so this also bounds it at 16 MiB.

<div class="ref-item" id="proto-MAX_FIELD_NUMBER"><a class="ref-name" href="#proto-MAX_FIELD_NUMBER">proto.MAX_FIELD_NUMBER</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/types.blood#L6" target="_blank" rel="noopener" title="proto.MAX_FIELD_NUMBER on GitHub">pkg/proto/types.blood ↗</a></div>

```blood sig
pub const proto.MAX_FIELD_NUMBER: u32
```

Largest valid Protobuf field number (`2^29 - 1`). Schema-level rules such as the reserved
`19000..19999` range belong to the schema generator, not the wire codec.


## Trait implementations

<p class="ref-impls"><code id="proto-Default_for_UnknownFields">std.Default for proto.UnknownFields</code> <code id="proto-Eq_for_Error">Eq for proto.Error</code> <code id="proto-Eq_for_Fault">Eq for proto.Fault</code> <code id="proto-Eq_for_Field">Eq for proto.Field</code> <code id="proto-Eq_for_MethodDesc">Eq for proto.MethodDesc</code> <code id="proto-Eq_for_Options">Eq for proto.Options</code> <code id="proto-Eq_for_UnknownFields">Eq for proto.UnknownFields</code> <code id="proto-Eq_for_WireType">Eq for proto.WireType</code> <code id="proto-Fixed32Codec_f32_for_F32F32">Fixed32Codec&lt;f32> for proto.F32F32</code> <code id="proto-Fixed32Codec_i32_for_F32I32">Fixed32Codec&lt;i32> for proto.F32I32</code> <code id="proto-Fixed32Codec_u32_for_F32U32">Fixed32Codec&lt;u32> for proto.F32U32</code> <code id="proto-Fixed64Codec_i64_for_F64I64">Fixed64Codec&lt;i64> for proto.F64I64</code> <code id="proto-Fixed64Codec_u64_for_F64U64">Fixed64Codec&lt;u64> for proto.F64U64</code> <code id="proto-gen-Eq_for_BreakingChange">Eq for proto.gen.BreakingChange</code> <code id="proto-gen-Eq_for_BreakingCode">Eq for proto.gen.BreakingCode</code> <code id="proto-gen-Eq_for_Code">Eq for proto.gen.Code</code> <code id="proto-gen-Eq_for_EmitProtoOptions">Eq for proto.gen.EmitProtoOptions</code> <code id="proto-gen-Eq_for_Label">Eq for proto.gen.Label</code> <code id="proto-gen-Eq_for_LeadMatch">Eq for proto.gen.LeadMatch</code> <code id="proto-gen-Eq_for_LockEnum">Eq for proto.gen.LockEnum</code> <code id="proto-gen-Eq_for_LockEnumValue">Eq for proto.gen.LockEnumValue</code> <code id="proto-gen-Eq_for_LockError">Eq for proto.gen.LockError</code> <code id="proto-gen-Eq_for_LockField">Eq for proto.gen.LockField</code> <code id="proto-gen-Eq_for_LockFile">Eq for proto.gen.LockFile</code> <code id="proto-gen-Eq_for_LockMessage">Eq for proto.gen.LockMessage</code> <code id="proto-gen-Eq_for_LockMethod">Eq for proto.gen.LockMethod</code> <code id="proto-gen-Eq_for_LockRange">Eq for proto.gen.LockRange</code> <code id="proto-gen-Eq_for_LockService">Eq for proto.gen.LockService</code> <code id="proto-gen-Eq_for_LookupMode">Eq for proto.gen.LookupMode</code> <code id="proto-gen-Eq_for_MapKey">Eq for proto.gen.MapKey</code> <code id="proto-gen-Eq_for_NameVisibility">Eq for proto.gen.NameVisibility</code> <code id="proto-gen-Eq_for_OptionTarget">Eq for proto.gen.OptionTarget</code> <code id="proto-gen-Eq_for_ProtoLock">Eq for proto.gen.ProtoLock</code> <code id="proto-gen-Eq_for_ProtoSyntax">Eq for proto.gen.ProtoSyntax</code> <code id="proto-gen-Eq_for_RangeMode">Eq for proto.gen.RangeMode</code> <code id="proto-gen-Eq_for_RawLabel">Eq for proto.gen.RawLabel</code> <code id="proto-gen-Eq_for_ReservedRange">Eq for proto.gen.ReservedRange</code> <code id="proto-gen-Eq_for_RuleSet">Eq for proto.gen.RuleSet</code> <code id="proto-gen-Eq_for_Scalar">Eq for proto.gen.Scalar</code> <code id="proto-gen-Eq_for_Span">Eq for proto.gen.Span</code> <code id="proto-gen-Eq_for_SymKind">Eq for proto.gen.SymKind</code> <code id="proto-gen-Eq_for_TokKind">Eq for proto.gen.TokKind</code> <code id="proto-gen-Json_for_LockEnum">std.Json for proto.gen.LockEnum</code> <code id="proto-gen-Json_for_LockEnumValue">std.Json for proto.gen.LockEnumValue</code> <code id="proto-gen-Json_for_LockField">std.Json for proto.gen.LockField</code> <code id="proto-gen-Json_for_LockFile">std.Json for proto.gen.LockFile</code> <code id="proto-gen-Json_for_LockMessage">std.Json for proto.gen.LockMessage</code> <code id="proto-gen-Json_for_LockMethod">std.Json for proto.gen.LockMethod</code> <code id="proto-gen-Json_for_LockRange">std.Json for proto.gen.LockRange</code> <code id="proto-gen-Json_for_LockService">std.Json for proto.gen.LockService</code> <code id="proto-gen-Json_for_ProtoLockBody">std.Json for proto.gen.ProtoLockBody</code> <code id="proto-gen-Json_for_ProtoLockWire">std.Json for proto.gen.ProtoLockWire</code> <code id="proto-gen-Show_for_BreakingChange">Show for proto.gen.BreakingChange</code> <code id="proto-gen-Show_for_BreakingCode">Show for proto.gen.BreakingCode</code> <code id="proto-gen-Show_for_EmitProtoOptions">Show for proto.gen.EmitProtoOptions</code> <code id="proto-gen-Show_for_LockEnum">Show for proto.gen.LockEnum</code> <code id="proto-gen-Show_for_LockEnumValue">Show for proto.gen.LockEnumValue</code> <code id="proto-gen-Show_for_LockError">Show for proto.gen.LockError</code> <code id="proto-gen-Show_for_LockField">Show for proto.gen.LockField</code> <code id="proto-gen-Show_for_LockFile">Show for proto.gen.LockFile</code> <code id="proto-gen-Show_for_LockMessage">Show for proto.gen.LockMessage</code> <code id="proto-gen-Show_for_LockMethod">Show for proto.gen.LockMethod</code> <code id="proto-gen-Show_for_LockRange">Show for proto.gen.LockRange</code> <code id="proto-gen-Show_for_LockService">Show for proto.gen.LockService</code> <code id="proto-gen-Show_for_ProtoLock">Show for proto.gen.ProtoLock</code> <code id="proto-gen-Show_for_ProtoSyntax">Show for proto.gen.ProtoSyntax</code> <code id="proto-gen-Show_for_RuleSet">Show for proto.gen.RuleSet</code> <code id="proto-MaskedVByteCodec_i32_for_VarintCodec_Int32">MaskedVByteCodec&lt;i32> for proto.VarintCodec.Int32</code> <code id="proto-MaskedVByteCodec_i32_for_VarintCodec_Sint32">MaskedVByteCodec&lt;i32> for proto.VarintCodec.Sint32</code> <code id="proto-MaskedVByteCodec_i64_for_VarintCodec_Int64">MaskedVByteCodec&lt;i64> for proto.VarintCodec.Int64</code> <code id="proto-MaskedVByteCodec_i64_for_VarintCodec_Sint64">MaskedVByteCodec&lt;i64> for proto.VarintCodec.Sint64</code> <code id="proto-MaskedVByteCodec_u32_for_VarintCodec_Uint32">MaskedVByteCodec&lt;u32> for proto.VarintCodec.Uint32</code> <code id="proto-MaskedVByteCodec_u64_for_VarintCodec_Uint64">MaskedVByteCodec&lt;u64> for proto.VarintCodec.Uint64</code> <code id="proto-Show_for_Error">Show for proto.Error</code> <code id="proto-Show_for_Fault">Show for proto.Fault</code> <code id="proto-Show_for_Field">Show for proto.Field</code> <code id="proto-Show_for_MethodDesc">Show for proto.MethodDesc</code> <code id="proto-Show_for_Options">Show for proto.Options</code> <code id="proto-Show_for_UnknownFields">Show for proto.UnknownFields</code> <code id="proto-Show_for_WireType">Show for proto.WireType</code> <code id="proto-VarintCodec_bool_for_VarintCodec_Bool">VarintCodec&lt;bool> for proto.VarintCodec.Bool</code> <code id="proto-VarintCodec_i32_for_VarintCodec_Int32">VarintCodec&lt;i32> for proto.VarintCodec.Int32</code> <code id="proto-VarintCodec_i32_for_VarintCodec_Sint32">VarintCodec&lt;i32> for proto.VarintCodec.Sint32</code> <code id="proto-VarintCodec_i64_for_VarintCodec_Int64">VarintCodec&lt;i64> for proto.VarintCodec.Int64</code> <code id="proto-VarintCodec_i64_for_VarintCodec_Sint64">VarintCodec&lt;i64> for proto.VarintCodec.Sint64</code> <code id="proto-VarintCodec_u32_for_VarintCodec_Uint32">VarintCodec&lt;u32> for proto.VarintCodec.Uint32</code> <code id="proto-VarintCodec_u64_for_VarintCodec_Uint64">VarintCodec&lt;u64> for proto.VarintCodec.Uint64</code> <code id="proto-VarintEncoder_i32_for_VarintEncoder_Int32">VarintEncoder&lt;i32> for proto.VarintEncoder.Int32</code> <code id="proto-VarintEncoder_i32_for_VarintEncoder_Sint32">VarintEncoder&lt;i32> for proto.VarintEncoder.Sint32</code> <code id="proto-VarintEncoder_i64_for_VarintEncoder_Int64">VarintEncoder&lt;i64> for proto.VarintEncoder.Int64</code> <code id="proto-VarintEncoder_i64_for_VarintEncoder_Sint64">VarintEncoder&lt;i64> for proto.VarintEncoder.Sint64</code> <code id="proto-VarintEncoder_u32_for_VarintEncoder_Uint32">VarintEncoder&lt;u32> for proto.VarintEncoder.Uint32</code> <code id="proto-VarintEncoder_u64_for_VarintEncoder_Uint64">VarintEncoder&lt;u64> for proto.VarintEncoder.Uint64</code> <code id="proto-VarintSizer32_for_VarintEncoder_Int32">VarintSizer32&lt;i32, simd&lt;i32, 8>> for proto.VarintEncoder.Int32</code> <code id="proto-VarintSizer32_for_VarintEncoder_Sint32">VarintSizer32&lt;i32, simd&lt;i32, 8>> for proto.VarintEncoder.Sint32</code> <code id="proto-VarintSizer32_for_VarintEncoder_Uint32">VarintSizer32&lt;u32, simd&lt;u32, 8>> for proto.VarintEncoder.Uint32</code></p>


## Files

| File | Items |
|---|---|
| [pkg/proto/gen/api.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/api.blood) | 4 |
| [pkg/proto/gen/breaking.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/breaking.blood) | 8 |
| [pkg/proto/gen/descriptor_write.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/descriptor_write.blood) | 1 |
| [pkg/proto/gen/descriptor.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/descriptor.blood) | 2 |
| [pkg/proto/gen/emit_proto.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/emit_proto.blood) | 4 |
| [pkg/proto/gen/generate/generate.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/generate/generate.blood) | 11 |
| [pkg/proto/gen/generate/grpc.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/generate/grpc.blood) | 5 |
| [pkg/proto/gen/lexer.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/lexer.blood) | 0 |
| [pkg/proto/gen/lock.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/lock.blood) | 14 |
| [pkg/proto/gen/model.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/model.blood) | 51 |
| [pkg/proto/gen/parse.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/parse.blood) | 2 |
| [pkg/proto/gen/resolve.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/gen/resolve.blood) | 0 |
| [pkg/proto/reader.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader.blood) | 37 |
| [pkg/proto/reader/packed_fixed.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader/packed_fixed.blood) | 6 |
| [pkg/proto/reader/packed_varint.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/reader/packed_varint.blood) | 8 |
| [pkg/proto/types.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/types.blood) | 22 |
| [pkg/proto/writer.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer.blood) | 70 |
| [pkg/proto/writer/packed.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/proto/writer/packed.blood) | 0 |

---
title: msgpack
description: Early. MessagePack encoding and decoding. 210 public items.
---

```sh
blood pkg add msgpack
```

This page has the README from [pkg/msgpack](https://github.com/anomalyco/blood/tree/v0.0.28/pkg/msgpack) at v0.0.28, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Pure-Blood MessagePack encoder, bounded decoder, zero-copy streaming cursor and incremental chunked framer, owned flat-tape DOM (`Doc`), mutable value tree (`Value`), extension codec, and Timestamp (`ext -1`) implementation. `caps: []`, zero dependencies beyond `std`, zero FFI, and zero `unsafe`.

## Example

```blood show
// Streaming encode (reusable warm buffer, zero steady-state allocations)
let w: msgpack.Writer = msgpack.Writer.with_capacity(256u64)
w.write_map_len(3u32)
w.write_str("id")?
w.write_uint64(42u64)
w.write_str("ts")?
w.write_timestamp(msgpack.Timestamp.new(1_700_000_000i64, 123_456_789u32)?)
w.write_str("trace")?
w.write_ext(7i8, [1u8, 2u8, 3u8, 4u8])?

// Zero-copy streaming decode
let r: msgpack.Reader = msgpack.Reader.new(w.view_of())?
let fields: u32 = r.read_map_len()?
let k0: [u8] = r.read_str_bytes()?  // UTF-8 validated, 0 allocations
let id: u64 = r.read_uint64()?
let _ = r.read_str_bytes()?
let ts: msgpack.Timestamp = r.read_timestamp()?
let _ = r.read_str_bytes()?
let ext: msgpack.ExtRef = r.read_ext()?
r.expect_end()?

// Compact owned flat-tape DOM
let d: msgpack.Doc = msgpack.Doc.decode(w.view_of())?
match d.get(d.root(), "id") {
    .Some(id_node) => assert d.as_uint64(id_node) == .Some(42u64),
    .None => assert false,
}

// Mutable owned tree round-trip
let v: msgpack.Value = msgpack.decode_value(w.view_of())?
let roundtrip: Vec<u8> = msgpack.encode_value(v)?
```

## API

**Wire coverage:** all MessagePack forms `0x00..=0xff` — positive/negative fixint, `nil`, `bool`, `uint 8/16/32/64`, `int 8/16/32/64`, `float 32/64` (IEEE 754 big-endian; exact bit preservation for signed zero, subnormals, infinities, and NaN), `fixstr`/`str 8/16/32`, `bin 8/16/32`, `fixarray`/`array 16/32`, `fixmap`/`map 16/32` (arbitrary value keys), `fixext 1/2/4/8/16`, `ext 8/16/32`, and reserved `0xc1` rejection.

**Encoding (`Writer`):** always emits the shortest legal wire form for integers, strings, binaries, arrays, maps, extensions, and timestamps. `Writer.clear` reuses a warm buffer; chunked payload streaming uses `write_str_header`, `write_bin_header`, or `write_ext_header` followed by `write_raw_bytes`. `encode_value` and `write_value` encode trees.

**Decoding (`Options`, `Reader`, `validate`):** bounded decoder with defensive defaults: `max_bytes = 64 MiB`, `max_depth = 128`, `max_elements = 1_048_576`, per-type array/map/string/binary/ext limits, and UTF-8 validation enabled by default. Rejects allocation bombs (for example `0xdd 0xffffffff`) against remaining bytes and configured caps before allocating. `Reader` is `Copy` (64 bytes) and provides zero-copy typed reads (`read_map_len`, `read_str_bytes`, `read_uint64`, `read_timestamp`, `read_ext`, `expect_end`), pull events (`next_event`), iterative `skip_value` / `read_raw_value` / `validate` (0 heap allocations up to depth 128), and multi-value stream iteration.

**Framer:** splits arbitrary byte chunks, including 1-byte reads, into complete, validated top-level values. `ValueSpan.Chunk` is zero-copy with 0 allocations when a value fits in one chunk; `ValueSpan.Buffered` uses a bounded reusable carry buffer with incremental UTF-8 and Timestamp validation across chunk seams.

**Owned DOM:** `Doc` (`decode_doc`, `Doc.decode`, `Doc.decode_bytes`, `Doc.decode_into`) is a compact owned flat-tape DOM: 16-byte `Copy` nodes plus an owned wire slab, with `O(1)` subtree skip and `O(1)` drop. It uses 2 heap allocations on small/medium documents (1 when moving `Bytes`, 0 on warm `Doc.decode_into`), is independent of the input slice, and validates UTF-8 and timestamps by default (controlled by `Options`). Accessors include `root`, `get` (returns `Option<Node>`), `at`, `array_iter` / `map_iter` (zero-allocation `Copy` cursors), `as_uint64`, and `to_value`.

`Value` (`decode_value`) is a mutable recursive owned tree canonicalizing integers (`Uint` for `>= 0`, `Int` for `< 0`), preserving `F32`/`F64`, insertion-ordered `Map(Vec<Entry>)`, `Ext`, and `Timestamp`. `Value` provides borrowed access via `get_view`. `decode_value` and `read_value` traverse nested containers recursively up to `Options.max_depth`; `Writer.write_value` encodes recursively and `Writer.write_value_with_depth` accepts an explicit depth limit.

**Timestamp and extensions:** `Timestamp.new(seconds: i64, nanoseconds: u32)` validates `nanoseconds` in `0..=999_999_999`. Type `-1` automatically encodes/decodes timestamp 32 (`fixext 4`), timestamp 64 (`fixext 8`), and timestamp 96 (`ext 8`, 12 bytes, including negative pre-1970 timestamps). Rejects `nanoseconds >= 1_000_000_000` and invalid payload lengths. Extension values use `ExtRef` and `Writer.write_ext`.

## Caps and FFI

`caps: []`, zero FFI, zero `unsafe`, and only `std`.

## Limitations

- `decode_value` / `read_value` / `write_value` recurse up to `Options.max_depth` (default `128`); `Doc.decode`, `skip_value`, `validate`, and `Framer` are fully iterative and stack-safe for arbitrary `max_depth`.
- `Value.Map` and `Doc` store map entries in wire order (supporting arbitrary non-string keys), so `get` / `get_view` performs a linear scan over entries, with `O(1)` subtree skipping in `Doc`.
- No `@derive(msgpack.*)` macro is included yet; typed records encode/decode via `Writer` and `Reader`.

## Testing

```sh
blood test pkg/msgpack/
```

## API

Generated with `blood map` and `blood show` from blood 0.0.28. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="msgpack-ArrayIter"><a class="ref-name" href="#msgpack-ArrayIter">msgpack.ArrayIter</a><a class="ref-of" href="#of-msgpack-ArrayIter">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L818" target="_blank" rel="noopener" title="msgpack.ArrayIter on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub struct msgpack.ArrayIter
```

Zero-allocation, `Copy` forward cursor over an `Array` node's direct elements.

<div class="ref-members" id="of-msgpack-ArrayIter">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="msgpack-ArrayIter-next" data-of="msgpack.ArrayIter"><a class="ref-name" href="#msgpack-ArrayIter-next">msgpack.ArrayIter.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L832" target="_blank" rel="noopener" title="msgpack.ArrayIter.next on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub fn msgpack.ArrayIter.next(mut it: ArrayIter) -> Option<Node>
```

Advances `it` to the next direct array element in O(1), skipping nested subtrees.

</div>

<div class="ref-item" id="msgpack-Doc"><a class="ref-name" href="#msgpack-Doc">msgpack.Doc</a><a class="ref-of" href="#of-msgpack-Doc">30 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L181" target="_blank" rel="noopener" title="msgpack.Doc on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub struct msgpack.Doc
```

Owned, strictly validated flat-tape MessagePack document.

<div class="ref-members" id="of-msgpack-Doc">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="msgpack-Doc-array_iter" data-of="msgpack.Doc"><a class="ref-name" href="#msgpack-Doc-array_iter">msgpack.Doc.array_iter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L825" target="_blank" rel="noopener" title="msgpack.Doc.array_iter on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub fn msgpack.Doc.array_iter(d: Doc, array_node: Node) -> ArrayIter
```

Creates a forward cursor over `array_node`'s elements (empty if `array_node` is not an `Array`).

<div class="ref-item" id="msgpack-Doc-as_bin" data-of="msgpack.Doc"><a class="ref-name" href="#msgpack-Doc-as_bin">msgpack.Doc.as_bin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L751" target="_blank" rel="noopener" title="msgpack.Doc.as_bin on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub fn msgpack.Doc.as_bin(d: Doc, node: Node) -> Option<[u8]>
```

Borrows the binary payload bytes of `node` without copying.

<div class="ref-item" id="msgpack-Doc-as_bool" data-of="msgpack.Doc"><a class="ref-name" href="#msgpack-Doc-as_bool">msgpack.Doc.as_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L685" target="_blank" rel="noopener" title="msgpack.Doc.as_bool on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub fn msgpack.Doc.as_bool(d: Doc, node: Node) -> Option<bool>
```

Returns `bool` when `node` is a boolean.

<div class="ref-item" id="msgpack-Doc-as_ext" data-of="msgpack.Doc"><a class="ref-name" href="#msgpack-Doc-as_ext">msgpack.Doc.as_ext</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L757" target="_blank" rel="noopener" title="msgpack.Doc.as_ext on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub fn msgpack.Doc.as_ext(d: Doc, node: Node) -> Option<ExtRef>
```

Borrows the extension payload of `node` as an `ExtRef` without copying.

<div class="ref-item" id="msgpack-Doc-as_f32" data-of="msgpack.Doc"><a class="ref-name" href="#msgpack-Doc-as_f32">msgpack.Doc.as_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L715" target="_blank" rel="noopener" title="msgpack.Doc.as_f32 on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub fn msgpack.Doc.as_f32(d: Doc, node: Node) -> Option<f32>
```

Returns `f32` when `node` is a `float 32`.

<div class="ref-item" id="msgpack-Doc-as_f64" data-of="msgpack.Doc"><a class="ref-name" href="#msgpack-Doc-as_f64">msgpack.Doc.as_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L722" target="_blank" rel="noopener" title="msgpack.Doc.as_f64 on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub fn msgpack.Doc.as_f64(d: Doc, node: Node) -> Option<f64>
```

Returns `f64` when `node` is a `float 64` or `float 32` (widened losslessly).

<div class="ref-item" id="msgpack-Doc-as_int64" data-of="msgpack.Doc"><a class="ref-name" href="#msgpack-Doc-as_int64">msgpack.Doc.as_int64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L703" target="_blank" rel="noopener" title="msgpack.Doc.as_int64 on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub fn msgpack.Doc.as_int64(d: Doc, node: Node) -> Option<i64>
```

Returns exact `i64` when `node` is an integer fitting in `i64`.

<div class="ref-item" id="msgpack-Doc-as_str" data-of="msgpack.Doc"><a class="ref-name" href="#msgpack-Doc-as_str">msgpack.Doc.as_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L740" target="_blank" rel="noopener" title="msgpack.Doc.as_str on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub fn msgpack.Doc.as_str(d: Doc, node: Node) -> Option<str>
```

Copies the string of `node` into an owned `str`, returning `.None` if `node` is not a `Str` or
if its bytes are invalid UTF-8 (possible only when decoded with `validate_utf8: false`).

<div class="ref-item" id="msgpack-Doc-as_str_bytes" data-of="msgpack.Doc"><a class="ref-name" href="#msgpack-Doc-as_str_bytes">msgpack.Doc.as_str_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L734" target="_blank" rel="noopener" title="msgpack.Doc.as_str_bytes on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub fn msgpack.Doc.as_str_bytes(d: Doc, node: Node) -> Option<[u8]>
```

Borrows the raw string bytes of `node` without copying or allocating. When decoded with
`validate_utf8: false`, the returned slice may contain invalid UTF-8.

<div class="ref-item" id="msgpack-Doc-as_timestamp" data-of="msgpack.Doc"><a class="ref-name" href="#msgpack-Doc-as_timestamp">msgpack.Doc.as_timestamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L766" target="_blank" rel="noopener" title="msgpack.Doc.as_timestamp on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub fn msgpack.Doc.as_timestamp(d: Doc, node: Node) -> Option<Timestamp>
```

Returns the validated `Timestamp` of `node`.

<div class="ref-item" id="msgpack-Doc-as_uint64" data-of="msgpack.Doc"><a class="ref-name" href="#msgpack-Doc-as_uint64">msgpack.Doc.as_uint64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L696" target="_blank" rel="noopener" title="msgpack.Doc.as_uint64 on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub fn msgpack.Doc.as_uint64(d: Doc, node: Node) -> Option<u64>
```

Returns exact `u64` when `node` is a non-negative integer.

<div class="ref-item" id="msgpack-Doc-at" data-of="msgpack.Doc"><a class="ref-name" href="#msgpack-Doc-at">msgpack.Doc.at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L887" target="_blank" rel="noopener" title="msgpack.Doc.at on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub fn msgpack.Doc.at(d: Doc, array_node: Node, index: u64) -> Option<Node>
```

Returns element `index` of an `Array` node (O(index) with O(1) nested-subtree skips).

<div class="ref-item" id="msgpack-Doc-decode" data-of="msgpack.Doc"><a class="ref-name" href="#msgpack-Doc-decode">msgpack.Doc.decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L219" target="_blank" rel="noopener" title="msgpack.Doc.decode on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub fn msgpack.Doc.decode(data: [u8]) -> Doc fails { Error }
```

Decodes and validates one complete MessagePack document from `data` using `Options.standard()`.
Rejects trailing bytes with `Fault.TrailingBytes`. Uses 2 heap allocations when at most 128
nonempty containers are simultaneously open and the initial tape estimate fits.

<div class="ref-item" id="msgpack-Doc-decode_bytes" data-of="msgpack.Doc"><a class="ref-name" href="#msgpack-Doc-decode_bytes">msgpack.Doc.decode_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L239" target="_blank" rel="noopener" title="msgpack.Doc.decode_bytes on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub fn msgpack.Doc.decode_bytes(move raw: std.bytes.Bytes) -> Doc fails { Error }
```

Takes ownership of `raw` without copying and parses it into a validated `Doc` using
`Options.standard()`. Rejects trailing bytes with `Fault.TrailingBytes`. Uses 1 heap allocation
when at most 128 nonempty containers are simultaneously open and the initial tape estimate fits.

<div class="ref-item" id="msgpack-Doc-decode_bytes_with" data-of="msgpack.Doc"><a class="ref-name" href="#msgpack-Doc-decode_bytes_with">msgpack.Doc.decode_bytes_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L246" target="_blank" rel="noopener" title="msgpack.Doc.decode_bytes_with on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub fn msgpack.Doc.decode_bytes_with(move raw: std.bytes.Bytes, options: Options) -> Doc fails { Error }
```

Takes ownership of `raw` without copying and parses it into a validated `Doc` with `options`.
Rejects trailing bytes with `Fault.TrailingBytes`. Uses 1 heap allocation when at most 128
nonempty containers are simultaneously open and the initial tape estimate fits.

<div class="ref-item" id="msgpack-Doc-decode_into" data-of="msgpack.Doc"><a class="ref-name" href="#msgpack-Doc-decode_into">msgpack.Doc.decode_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L259" target="_blank" rel="noopener" title="msgpack.Doc.decode_into on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub fn msgpack.Doc.decode_into(data: [u8], mut doc: Doc, options: Options) fails { Error }
```

Decodes `data` into an existing `Doc`, reusing its internal buffers. Performs 0 heap allocations
when `doc`'s retained byte buffer has writable (non-static) backing storage with enough capacity
for `data`, retained node capacity covers both the initial node-capacity estimate (reserved
before parsing) and the actual parsed tape, and at most 128 nonempty containers are
simultaneously open (spills the patch stack to a `Vec` beyond 128 when `max_depth` allows). A
`Doc` created via `decode_bytes` or `decode_bytes_with` from a static-backed `Bytes` (such as
`Bytes.from_vec` over a static constant) can detach via copy-on-write and allocate on its first
nonempty `decode_into`. Clears `doc` on failure, including `Fault.InputTooLarge`.

<div class="ref-item" id="msgpack-Doc-decode_with" data-of="msgpack.Doc"><a class="ref-name" href="#msgpack-Doc-decode_with">msgpack.Doc.decode_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L226" target="_blank" rel="noopener" title="msgpack.Doc.decode_with on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub fn msgpack.Doc.decode_with(data: [u8], options: Options) -> Doc fails { Error }
```

Decodes and validates one complete MessagePack document from `data` with explicit `options`.
Rejects trailing bytes with `Fault.TrailingBytes`. Uses 2 heap allocations when at most 128
nonempty containers are simultaneously open and the initial tape estimate fits.

<div class="ref-item" id="msgpack-Doc-entry_value" data-of="msgpack.Doc"><a class="ref-name" href="#msgpack-Doc-entry_value">msgpack.Doc.entry_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L809" target="_blank" rel="noopener" title="msgpack.Doc.entry_value on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub fn msgpack.Doc.entry_value(d: Doc, key_node: Node) -> Node
```

Returns the value node paired with a map's `key_node` in O(1).

<div class="ref-item" id="msgpack-Doc-first_child" data-of="msgpack.Doc"><a class="ref-name" href="#msgpack-Doc-first_child">msgpack.Doc.first_child</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L786" target="_blank" rel="noopener" title="msgpack.Doc.first_child on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub fn msgpack.Doc.first_child(d: Doc, container: Node) -> Option<Node>
```

Returns the first child node of an `Array` or first key node of a `Map`, or `.None` if empty
or not a container.

<div class="ref-item" id="msgpack-Doc-get" data-of="msgpack.Doc"><a class="ref-name" href="#msgpack-Doc-get">msgpack.Doc.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L903" target="_blank" rel="noopener" title="msgpack.Doc.get on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub fn msgpack.Doc.get(d: Doc, map_node: Node, key: view str) -> Option<Node>
```

Looks up the first value matching string `key` in a `Map` node with zero heap allocations.

<div class="ref-item" id="msgpack-Doc-is_nil" data-of="msgpack.Doc"><a class="ref-name" href="#msgpack-Doc-is_nil">msgpack.Doc.is_nil</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L678" target="_blank" rel="noopener" title="msgpack.Doc.is_nil on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub fn msgpack.Doc.is_nil(d: Doc, node: Node) -> bool
```

True iff `node` is in range and holds `nil`.

<div class="ref-item" id="msgpack-Doc-kind" data-of="msgpack.Doc"><a class="ref-name" href="#msgpack-Doc-kind">msgpack.Doc.kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L657" target="_blank" rel="noopener" title="msgpack.Doc.kind on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub fn msgpack.Doc.kind(d: Doc, node: Node) -> Kind
```

High-level `Kind` of `node`, or `.Nil` when `node` is out of range.

<div class="ref-item" id="msgpack-Doc-len" data-of="msgpack.Doc"><a class="ref-name" href="#msgpack-Doc-len">msgpack.Doc.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L773" target="_blank" rel="noopener" title="msgpack.Doc.len on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub fn msgpack.Doc.len(d: Doc, node: Node) -> u64
```

Element count for `Array`, pair count for `Map`, byte length for `Str`/`Bin`/`Ext`, else `0`.

<div class="ref-item" id="msgpack-Doc-map_iter" data-of="msgpack.Doc"><a class="ref-name" href="#msgpack-Doc-map_iter">msgpack.Doc.map_iter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L848" target="_blank" rel="noopener" title="msgpack.Doc.map_iter on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub fn msgpack.Doc.map_iter(d: Doc, map_node: Node) -> MapIter
```

Creates a forward cursor over `map_node`'s `(key, value)` pairs (empty if not a `Map`).

<div class="ref-item" id="msgpack-Doc-new" data-of="msgpack.Doc"><a class="ref-name" href="#msgpack-Doc-new">msgpack.Doc.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L212" target="_blank" rel="noopener" title="msgpack.Doc.new on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub fn msgpack.Doc.new() -> Doc
```

Creates an empty `Doc` with no heap allocations, ready for `Doc.decode_into`.

<div class="ref-item" id="msgpack-Doc-next_sibling" data-of="msgpack.Doc"><a class="ref-name" href="#msgpack-Doc-next_sibling">msgpack.Doc.next_sibling</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L796" target="_blank" rel="noopener" title="msgpack.Doc.next_sibling on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub fn msgpack.Doc.next_sibling(d: Doc, container: Node, child: Node) -> Option<Node>
```

Returns the next sibling after `child` within `container` in O(1), skipping nested subtrees.
Checks containment by tape interval only, so callers must pass a direct child of `container`.
Returns `.None` if `container` is not an `Array`/`Map` or `child` lies outside its interval.

<div class="ref-item" id="msgpack-Doc-node_count" data-of="msgpack.Doc"><a class="ref-name" href="#msgpack-Doc-node_count">msgpack.Doc.node_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L645" target="_blank" rel="noopener" title="msgpack.Doc.node_count on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub fn msgpack.Doc.node_count(d: Doc) -> u64
```

Total parsed nodes in `d`.

<div class="ref-item" id="msgpack-Doc-raw_bytes" data-of="msgpack.Doc"><a class="ref-name" href="#msgpack-Doc-raw_bytes">msgpack.Doc.raw_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L651" target="_blank" rel="noopener" title="msgpack.Doc.raw_bytes on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub fn msgpack.Doc.raw_bytes(d: Doc) -> [u8]
```

Exact validated MessagePack wire bytes owned by `d`.

<div class="ref-item" id="msgpack-Doc-root" data-of="msgpack.Doc"><a class="ref-name" href="#msgpack-Doc-root">msgpack.Doc.root</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L638" target="_blank" rel="noopener" title="msgpack.Doc.root on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub fn msgpack.Doc.root(d: Doc) -> Node
```

Root node of the document (ordinal index `0`).

<div class="ref-item" id="msgpack-Doc-to_value" data-of="msgpack.Doc"><a class="ref-name" href="#msgpack-Doc-to_value">msgpack.Doc.to_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L991" target="_blank" rel="noopener" title="msgpack.Doc.to_value on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub fn msgpack.Doc.to_value(d: Doc, node: Node) -> Value
```

Materializes `node` (and its subtree) iteratively into an owned `Value`. When `d` was decoded
with `Options { validate_utf8: false, .. }`, invalid UTF-8 bytes in `Str` nodes are replaced
with `U+FFFD` (matching `std.text.from_utf8_lossy`); use `Doc.as_str` to reject invalid UTF-8 as
`.None` or `Doc.as_str_bytes` to inspect the raw bytes.

</div>

<div class="ref-item" id="msgpack-Entry"><a class="ref-name" href="#msgpack-Entry">msgpack.Entry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L422" target="_blank" rel="noopener" title="msgpack.Entry on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub struct msgpack.Entry { key: Value, value: Value }
```

One key-value pair inside `Value.Map`. MessagePack permits any value type as a map key, and
`Vec<Entry>` preserves wire order without hashing overhead.

<div class="ref-item" id="msgpack-Error"><a class="ref-name" href="#msgpack-Error">msgpack.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L202" target="_blank" rel="noopener" title="msgpack.Error on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub struct msgpack.Error { at: u64, fault: Fault }
```

Structured MessagePack error with absolute byte offset in the input (or `0` for encode/constructor errors).

<div class="ref-item" id="msgpack-Ext"><a class="ref-name" href="#msgpack-Ext">msgpack.Ext</a><a class="ref-of" href="#of-msgpack-Ext">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L383" target="_blank" rel="noopener" title="msgpack.Ext on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub struct msgpack.Ext { kind: i8, data: std.Vec<u8> }
```

Owned MessagePack extension value (`kind` in `-128..=127` plus payload bytes).

<div class="ref-members" id="of-msgpack-Ext">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="msgpack-Ext-as_timestamp" data-of="msgpack.Ext"><a class="ref-name" href="#msgpack-Ext-as_timestamp">msgpack.Ext.as_timestamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L412" target="_blank" rel="noopener" title="msgpack.Ext.as_timestamp on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub fn msgpack.Ext.as_timestamp(e: Ext) -> Timestamp fails { Error }
```

Interprets `e` as a MessagePack Timestamp when `e.kind == -1`.

<div class="ref-item" id="msgpack-Ext-from_slice" data-of="msgpack.Ext"><a class="ref-name" href="#msgpack-Ext-from_slice">msgpack.Ext.from_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L396" target="_blank" rel="noopener" title="msgpack.Ext.from_slice on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub fn msgpack.Ext.from_slice(kind: i8, data: [u8]) -> Ext
```

Builds an owned `Ext` by copying `data`.

<div class="ref-item" id="msgpack-Ext-new" data-of="msgpack.Ext"><a class="ref-name" href="#msgpack-Ext-new">msgpack.Ext.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L390" target="_blank" rel="noopener" title="msgpack.Ext.new on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub fn msgpack.Ext.new(kind: i8, move data: Vec<u8>) -> Ext
```

Builds an owned `Ext` from a type code and byte vector without copying.

<div class="ref-item" id="msgpack-Ext-view_of" data-of="msgpack.Ext"><a class="ref-name" href="#msgpack-Ext-view_of">msgpack.Ext.view_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L406" target="_blank" rel="noopener" title="msgpack.Ext.view_of on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub fn msgpack.Ext.view_of(e: Ext) -> [u8]
```

Borrows the extension payload bytes without copying.

</div>

<div class="ref-item" id="msgpack-ExtRef"><a class="ref-name" href="#msgpack-ExtRef">msgpack.ExtRef</a><a class="ref-of" href="#of-msgpack-ExtRef">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L367" target="_blank" rel="noopener" title="msgpack.ExtRef on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub struct msgpack.ExtRef { kind: i8, data: [u8] }
```

Zero-copy borrowed extension payload yielded by `Reader.read_ext` and `Reader.next_event`.

<div class="ref-members" id="of-msgpack-ExtRef">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="msgpack-ExtRef-as_timestamp" data-of="msgpack.ExtRef"><a class="ref-name" href="#msgpack-ExtRef-as_timestamp">msgpack.ExtRef.as_timestamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L374" target="_blank" rel="noopener" title="msgpack.ExtRef.as_timestamp on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub fn msgpack.ExtRef.as_timestamp(e: ExtRef) -> Timestamp fails { Error }
```

Interprets `e` as a MessagePack Timestamp when `e.kind == -1`.

</div>

<div class="ref-item" id="msgpack-Framer"><a class="ref-name" href="#msgpack-Framer">msgpack.Framer</a><a class="ref-of" href="#of-msgpack-Framer">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/framer.blood#L81" target="_blank" rel="noopener" title="msgpack.Framer on GitHub">pkg/msgpack/framer.blood ↗</a></div>

```blood sig
pub struct msgpack.Framer { buf: std.Vec<u8>, .. }
```

Incremental, resumable MessagePack value framer over arbitrary byte chunks.

<div class="ref-members" id="of-msgpack-Framer">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="msgpack-Framer-feed" data-of="msgpack.Framer"><a class="ref-name" href="#msgpack-Framer-feed">msgpack.Framer.feed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/framer.blood#L277" target="_blank" rel="noopener" title="msgpack.Framer.feed on GitHub">pkg/msgpack/framer.blood ↗</a></div>

```blood sig
pub fn msgpack.Framer.feed(mut f: Framer, chunk: [u8]) -> FeedResult
```

Feeds the next chunk of stream bytes. Call in a loop advancing `chunk = chunk[consumed..]`
while `FeedResult.Value` is returned; when `NeedMore` is returned, supply the next chunk or
call `finish()` at EOF.

<div class="ref-item" id="msgpack-Framer-finish" data-of="msgpack.Framer"><a class="ref-name" href="#msgpack-Framer-finish">msgpack.Framer.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/framer.blood#L556" target="_blank" rel="noopener" title="msgpack.Framer.finish on GitHub">pkg/msgpack/framer.blood ↗</a></div>

```blood sig
pub fn msgpack.Framer.finish(mut f: Framer) -> FeedResult
```

Signals end-of-stream. Returns `FeedResult.Eof` when no partial value is pending, or
`FeedResult.Invalid` with `Fault.UnexpectedEof` if a value was truncated mid-stream.

<div class="ref-item" id="msgpack-Framer-new" data-of="msgpack.Framer"><a class="ref-name" href="#msgpack-Framer-new">msgpack.Framer.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/framer.blood#L97" target="_blank" rel="noopener" title="msgpack.Framer.new on GitHub">pkg/msgpack/framer.blood ↗</a></div>

```blood sig
pub fn msgpack.Framer.new() -> Framer
```

Creates a `Framer` with `FramerOptions.standard()`.

<div class="ref-item" id="msgpack-Framer-pending_bytes" data-of="msgpack.Framer"><a class="ref-name" href="#msgpack-Framer-pending_bytes">msgpack.Framer.pending_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/framer.blood#L134" target="_blank" rel="noopener" title="msgpack.Framer.pending_bytes on GitHub">pkg/msgpack/framer.blood ↗</a></div>

```blood sig
pub fn msgpack.Framer.pending_bytes(f: Framer) -> u64
```

Number of buffered bytes belonging to an in-flight value spanning chunks.

<div class="ref-item" id="msgpack-Framer-reset" data-of="msgpack.Framer"><a class="ref-name" href="#msgpack-Framer-reset">msgpack.Framer.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/framer.blood#L146" target="_blank" rel="noopener" title="msgpack.Framer.reset on GitHub">pkg/msgpack/framer.blood ↗</a></div>

```blood sig
pub fn msgpack.Framer.reset(mut f: Framer)
```

Resets `f` to a clean top-level state (clearing any sticky error and partial value) while
preserving its internal carry-buffer allocation.

<div class="ref-item" id="msgpack-Framer-stream_offset" data-of="msgpack.Framer"><a class="ref-name" href="#msgpack-Framer-stream_offset">msgpack.Framer.stream_offset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/framer.blood#L140" target="_blank" rel="noopener" title="msgpack.Framer.stream_offset on GitHub">pkg/msgpack/framer.blood ↗</a></div>

```blood sig
pub fn msgpack.Framer.stream_offset(f: Framer) -> u64
```

Total stream bytes consumed so far.

<div class="ref-item" id="msgpack-Framer-value" data-of="msgpack.Framer"><a class="ref-name" href="#msgpack-Framer-value">msgpack.Framer.value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/framer.blood#L122" target="_blank" rel="noopener" title="msgpack.Framer.value on GitHub">pkg/msgpack/framer.blood ↗</a></div>

```blood sig
pub fn msgpack.Framer.value(f: Framer, chunk: [u8], span: ValueSpan) -> [u8]
```

Borrows the framed value's bytes corresponding to `span` returned by the most recent `feed`.

<div class="ref-item" id="msgpack-Framer-with_options" data-of="msgpack.Framer"><a class="ref-name" href="#msgpack-Framer-with_options">msgpack.Framer.with_options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/framer.blood#L102" target="_blank" rel="noopener" title="msgpack.Framer.with_options on GitHub">pkg/msgpack/framer.blood ↗</a></div>

```blood sig
pub fn msgpack.Framer.with_options(options: FramerOptions) -> Framer
```

Creates a `Framer` with explicit `options`.

</div>

<div class="ref-item" id="msgpack-FramerOptions"><a class="ref-name" href="#msgpack-FramerOptions">msgpack.FramerOptions</a><a class="ref-of" href="#of-msgpack-FramerOptions">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/framer.blood#L15" target="_blank" rel="noopener" title="msgpack.FramerOptions on GitHub">pkg/msgpack/framer.blood ↗</a></div>

```blood sig
pub struct msgpack.FramerOptions { decode: Options, max_value_bytes: u64 }
```

Configuration for `Framer`.

- `decode: Options`: Decode/validation limits applied to every framed top-level value.
- `max_value_bytes: u64`: Hard cap on the total encoded byte length of any single top-level value. `0` inherits `decode.max_bytes`.

<div class="ref-members" id="of-msgpack-FramerOptions">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="msgpack-FramerOptions-standard" data-of="msgpack.FramerOptions"><a class="ref-name" href="#msgpack-FramerOptions-standard">msgpack.FramerOptions.standard</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/framer.blood#L25" target="_blank" rel="noopener" title="msgpack.FramerOptions.standard on GitHub">pkg/msgpack/framer.blood ↗</a></div>

```blood sig
pub fn msgpack.FramerOptions.standard() -> FramerOptions
```

Standard `FramerOptions` using `Options.standard()`.

</div>

<div class="ref-item" id="msgpack-MapIter"><a class="ref-name" href="#msgpack-MapIter">msgpack.MapIter</a><a class="ref-of" href="#of-msgpack-MapIter">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L841" target="_blank" rel="noopener" title="msgpack.MapIter on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub struct msgpack.MapIter
```

Zero-allocation, `Copy` forward cursor over a `Map` node's direct `(key, value)` pairs.

<div class="ref-members" id="of-msgpack-MapIter">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="msgpack-MapIter-next" data-of="msgpack.MapIter"><a class="ref-name" href="#msgpack-MapIter-next">msgpack.MapIter.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L855" target="_blank" rel="noopener" title="msgpack.MapIter.next on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub fn msgpack.MapIter.next(mut it: MapIter) -> Option<(Node, Node)>
```

Advances `it` to the next direct `(key, value)` pair in O(1), skipping nested subtrees.

</div>

<div class="ref-item" id="msgpack-Node"><a class="ref-name" href="#msgpack-Node">msgpack.Node</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L176" target="_blank" rel="noopener" title="msgpack.Node on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub struct msgpack.Node
```

Lightweight 4-byte handle to a parsed node inside a `Doc`.

Handles are ordinal tape positions; they are not checked for document identity or generation
across `Doc.decode_into` calls.

<div class="ref-item" id="msgpack-Options"><a class="ref-name" href="#msgpack-Options">msgpack.Options</a><a class="ref-of" href="#of-msgpack-Options">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L210" target="_blank" rel="noopener" title="msgpack.Options on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub struct msgpack.Options { max_bytes: u64, max_elements: u32, max_depth: u32, max_array_len: u32, max_map_len: u32, max_string_bytes: u32, max_binary_bytes: u32, max_ext_bytes: u32, validate_utf8: bool, decode_timestamps: bool }
```

Bounded decode and validation policy. All caps default to defensive finite limits so untrusted
inputs cannot trigger stack overflows or allocation bombs.

- `max_bytes: u64`: Largest accepted input buffer in bytes (default 64 MiB).
- `max_elements: u32`: Maximum total items (top-level value + array elements + map keys + map values; default 1,048,576).
- `max_depth: u32`: Maximum container nesting depth (`0` permits only scalar values; default `128`).
- `max_array_len: u32`: Maximum elements in any single array (default 1,048,576).
- `max_map_len: u32`: Maximum key-value pairs in any single map (default 1,048,576).
- `max_string_bytes: u32`: Maximum byte length of any single string (default 16 MiB).
- `max_binary_bytes: u32`: Maximum byte length of any single binary payload (default 16 MiB).
- `max_ext_bytes: u32`: Maximum byte length of any single extension payload (default 16 MiB).
- `validate_utf8: bool`: Validate UTF-8 on every MessagePack string (default `true`).
- `decode_timestamps: bool`: Decode extension type `-1` as a validated `Timestamp` (default `true`). When `false`, extension `-1` is surfaced as a raw `Ext` without timestamp validation. Invalid `-1` `Value.Ext` payloads (via `decode_value_with` or `Doc.to_value`) are still rejected with `Fault.InvalidTimestamp` by `Writer.write_value`, `Writer.write_value_with_depth`, and the `encode_value` helpers; use `Writer.write_ext` to emit raw `-1` bytes.

<div class="ref-members" id="of-msgpack-Options">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="msgpack-Options-standard" data-of="msgpack.Options"><a class="ref-name" href="#msgpack-Options-standard">msgpack.Options.standard</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L239" target="_blank" rel="noopener" title="msgpack.Options.standard on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub fn msgpack.Options.standard() -> Options
```

Standard defensive decode options.

<div class="ref-item" id="msgpack-Options-with_decode_timestamps" data-of="msgpack.Options"><a class="ref-name" href="#msgpack-Options-with_decode_timestamps">msgpack.Options.with_decode_timestamps</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L269" target="_blank" rel="noopener" title="msgpack.Options.with_decode_timestamps on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub fn msgpack.Options.with_decode_timestamps(options: Options, decode_timestamps: bool) -> Options
```

Returns `options` with `decode_timestamps` updated.

<div class="ref-item" id="msgpack-Options-with_max_bytes" data-of="msgpack.Options"><a class="ref-name" href="#msgpack-Options-with_max_bytes">msgpack.Options.with_max_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L245" target="_blank" rel="noopener" title="msgpack.Options.with_max_bytes on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub fn msgpack.Options.with_max_bytes(options: Options, max_bytes: u64) -> Options
```

Returns `options` with `max_bytes` updated.

<div class="ref-item" id="msgpack-Options-with_max_depth" data-of="msgpack.Options"><a class="ref-name" href="#msgpack-Options-with_max_depth">msgpack.Options.with_max_depth</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L251" target="_blank" rel="noopener" title="msgpack.Options.with_max_depth on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub fn msgpack.Options.with_max_depth(options: Options, max_depth: u32) -> Options
```

Returns `options` with `max_depth` updated.

<div class="ref-item" id="msgpack-Options-with_max_elements" data-of="msgpack.Options"><a class="ref-name" href="#msgpack-Options-with_max_elements">msgpack.Options.with_max_elements</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L257" target="_blank" rel="noopener" title="msgpack.Options.with_max_elements on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub fn msgpack.Options.with_max_elements(options: Options, max_elements: u32) -> Options
```

Returns `options` with `max_elements` updated.

<div class="ref-item" id="msgpack-Options-with_validate_utf8" data-of="msgpack.Options"><a class="ref-name" href="#msgpack-Options-with_validate_utf8">msgpack.Options.with_validate_utf8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L263" target="_blank" rel="noopener" title="msgpack.Options.with_validate_utf8 on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub fn msgpack.Options.with_validate_utf8(options: Options, validate_utf8: bool) -> Options
```

Returns `options` with `validate_utf8` updated.

</div>

<div class="ref-item" id="msgpack-Reader"><a class="ref-name" href="#msgpack-Reader">msgpack.Reader</a><a class="ref-of" href="#of-msgpack-Reader">37 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L377" target="_blank" rel="noopener" title="msgpack.Reader on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub struct msgpack.Reader
```

Bounded, zero-copy MessagePack cursor over a borrowed `[u8]` slice (64 bytes, one cache line).

`Reader` is `Copy`: saving a copy bookmarks the current position and element count.
Supports typed reads, zero-copy pull events (`next_event`), iterative skipping and validation
(`skip_value`, `read_raw_value`, zero heap allocation up to depth 128), multi-value streams,
and owned `Value` decoding (`read_value`).

<div class="ref-members" id="of-msgpack-Reader">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="msgpack-Reader-elements_read" data-of="msgpack.Reader"><a class="ref-name" href="#msgpack-Reader-elements_read">msgpack.Reader.elements_read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L485" target="_blank" rel="noopener" title="msgpack.Reader.elements_read on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.Reader.elements_read(r: Reader) -> u64
```

Total items decoded or skipped by this reader so far.

<div class="ref-item" id="msgpack-Reader-expect_end" data-of="msgpack.Reader"><a class="ref-name" href="#msgpack-Reader-expect_end">msgpack.Reader.expect_end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L498" target="_blank" rel="noopener" title="msgpack.Reader.expect_end on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.Reader.expect_end(r: Reader) fails { Error }
```

Verifies that no unconsumed bytes remain. Fails `Fault.TrailingBytes` otherwise.

<div class="ref-item" id="msgpack-Reader-is_empty" data-of="msgpack.Reader"><a class="ref-name" href="#msgpack-Reader-is_empty">msgpack.Reader.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L479" target="_blank" rel="noopener" title="msgpack.Reader.is_empty on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.Reader.is_empty(r: Reader) -> bool
```

True iff all input bytes have been consumed.

<div class="ref-item" id="msgpack-Reader-new" data-of="msgpack.Reader"><a class="ref-name" href="#msgpack-Reader-new">msgpack.Reader.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L449" target="_blank" rel="noopener" title="msgpack.Reader.new on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.Reader.new(src: [u8]) -> Reader fails { Error }
```

Creates a `Reader` over `src` with `Options.standard()`.

<div class="ref-item" id="msgpack-Reader-next_event" data-of="msgpack.Reader"><a class="ref-name" href="#msgpack-Reader-next_event">msgpack.Reader.next_event</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L984" target="_blank" rel="noopener" title="msgpack.Reader.next_event on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.Reader.next_event(mut r: Reader) -> Event fails { Error }
```

Pulls the next zero-copy `Event` from `r`.

Enforces all configured length, element, UTF-8, and timestamp bounds. Performs zero heap
allocations.

<div class="ref-item" id="msgpack-Reader-peek_byte" data-of="msgpack.Reader"><a class="ref-name" href="#msgpack-Reader-peek_byte">msgpack.Reader.peek_byte</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L505" target="_blank" rel="noopener" title="msgpack.Reader.peek_byte on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.Reader.peek_byte(r: Reader) -> u8 fails { Error }
```

Peeks the next format byte without advancing `r`.

<div class="ref-item" id="msgpack-Reader-peek_kind" data-of="msgpack.Reader"><a class="ref-name" href="#msgpack-Reader-peek_kind">msgpack.Reader.peek_kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L526" target="_blank" rel="noopener" title="msgpack.Reader.peek_kind on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.Reader.peek_kind(r: Reader) -> Kind fails { Error }
```

Peeks the high-level `Kind` of the next value without advancing `r`.
When `options.decode_timestamps` is true and the next header is extension type `-1`, returns
`Kind.Timestamp`.

<div class="ref-item" id="msgpack-Reader-peek_marker" data-of="msgpack.Reader"><a class="ref-name" href="#msgpack-Reader-peek_marker">msgpack.Reader.peek_marker</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L512" target="_blank" rel="noopener" title="msgpack.Reader.peek_marker on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.Reader.peek_marker(r: Reader) -> Marker fails { Error }
```

Peeks the next `Marker` without advancing `r`. Fails `InvalidFormat` on `0xc1`.

<div class="ref-item" id="msgpack-Reader-pos" data-of="msgpack.Reader"><a class="ref-name" href="#msgpack-Reader-pos">msgpack.Reader.pos</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L466" target="_blank" rel="noopener" title="msgpack.Reader.pos on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.Reader.pos(r: Reader) -> u64
```

Current byte offset in the input slice.

<div class="ref-item" id="msgpack-Reader-read_array_len" data-of="msgpack.Reader"><a class="ref-name" href="#msgpack-Reader-read_array_len">msgpack.Reader.read_array_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L892" target="_blank" rel="noopener" title="msgpack.Reader.read_array_len on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.Reader.read_array_len(mut r: Reader) -> u32 fails { Error }
```

Reads an array header (`fixarray`, `array 16`, or `array 32`) and returns its element count.
Enforces `Options.max_array_len` and rejects impossible counts exceeding remaining input bytes.

<div class="ref-item" id="msgpack-Reader-read_bin" data-of="msgpack.Reader"><a class="ref-name" href="#msgpack-Reader-read_bin">msgpack.Reader.read_bin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L863" target="_blank" rel="noopener" title="msgpack.Reader.read_bin on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.Reader.read_bin(mut r: Reader) -> [u8] fails { Error }
```

Reads a MessagePack binary payload as a zero-copy `[u8]` slice (`bin 8/16/32`).

<div class="ref-item" id="msgpack-Reader-read_bin_owned" data-of="msgpack.Reader"><a class="ref-name" href="#msgpack-Reader-read_bin_owned">msgpack.Reader.read_bin_owned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L873" target="_blank" rel="noopener" title="msgpack.Reader.read_bin_owned on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.Reader.read_bin_owned(mut r: Reader) -> Vec<u8> fails { Error }
```

Reads a MessagePack binary payload into an owned `Vec<u8>`.

<div class="ref-item" id="msgpack-Reader-read_bool" data-of="msgpack.Reader"><a class="ref-name" href="#msgpack-Reader-read_bool">msgpack.Reader.read_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L563" target="_blank" rel="noopener" title="msgpack.Reader.read_bool on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.Reader.read_bool(mut r: Reader) -> bool fails { Error }
```

Reads `bool` (`0xc2` false or `0xc3` true).

<div class="ref-item" id="msgpack-Reader-read_ext" data-of="msgpack.Reader"><a class="ref-name" href="#msgpack-Reader-read_ext">msgpack.Reader.read_ext</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L936" target="_blank" rel="noopener" title="msgpack.Reader.read_ext on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.Reader.read_ext(mut r: Reader) -> ExtRef fails { Error }
```

Reads a complete extension as a zero-copy `ExtRef` (does not special-case `-1`).

<div class="ref-item" id="msgpack-Reader-read_ext_owned" data-of="msgpack.Reader"><a class="ref-name" href="#msgpack-Reader-read_ext_owned">msgpack.Reader.read_ext_owned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L946" target="_blank" rel="noopener" title="msgpack.Reader.read_ext_owned on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.Reader.read_ext_owned(mut r: Reader) -> Ext fails { Error }
```

Reads a complete extension into an owned `Ext`.

<div class="ref-item" id="msgpack-Reader-read_f32" data-of="msgpack.Reader"><a class="ref-name" href="#msgpack-Reader-read_f32">msgpack.Reader.read_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L721" target="_blank" rel="noopener" title="msgpack.Reader.read_f32 on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.Reader.read_f32(mut r: Reader) -> f32 fails { Error }
```

Reads a `float 32` (`0xca`).

<div class="ref-item" id="msgpack-Reader-read_f64" data-of="msgpack.Reader"><a class="ref-name" href="#msgpack-Reader-read_f64">msgpack.Reader.read_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L733" target="_blank" rel="noopener" title="msgpack.Reader.read_f64 on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.Reader.read_f64(mut r: Reader) -> f64 fails { Error }
```

Reads a `float 64` (`0xcb`).

<div class="ref-item" id="msgpack-Reader-read_float" data-of="msgpack.Reader"><a class="ref-name" href="#msgpack-Reader-read_float">msgpack.Reader.read_float</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L745" target="_blank" rel="noopener" title="msgpack.Reader.read_float on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.Reader.read_float(mut r: Reader) -> f64 fails { Error }
```

Reads either `float 32` (widened losslessly) or `float 64`.

<div class="ref-item" id="msgpack-Reader-read_int16" data-of="msgpack.Reader"><a class="ref-name" href="#msgpack-Reader-read_int16">msgpack.Reader.read_int16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L709" target="_blank" rel="noopener" title="msgpack.Reader.read_int16 on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.Reader.read_int16(mut r: Reader) -> i16 fails { Error }
```

Reads an integer fitting in `i16`.

<div class="ref-item" id="msgpack-Reader-read_int32" data-of="msgpack.Reader"><a class="ref-name" href="#msgpack-Reader-read_int32">msgpack.Reader.read_int32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L715" target="_blank" rel="noopener" title="msgpack.Reader.read_int32 on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.Reader.read_int32(mut r: Reader) -> i32 fails { Error }
```

Reads an integer fitting in `i32`.

<div class="ref-item" id="msgpack-Reader-read_int64" data-of="msgpack.Reader"><a class="ref-name" href="#msgpack-Reader-read_int64">msgpack.Reader.read_int64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L638" target="_blank" rel="noopener" title="msgpack.Reader.read_int64 on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.Reader.read_int64(mut r: Reader) -> i64 fails { Error }
```

Reads any MessagePack integer that fits in `i64` (`i64.MIN..=i64.MAX`).
Accepts positive/negative fixint, `int 8/16/32/64`, and in-range `uint 8/16/32/64`.

<div class="ref-item" id="msgpack-Reader-read_int8" data-of="msgpack.Reader"><a class="ref-name" href="#msgpack-Reader-read_int8">msgpack.Reader.read_int8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L703" target="_blank" rel="noopener" title="msgpack.Reader.read_int8 on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.Reader.read_int8(mut r: Reader) -> i8 fails { Error }
```

Reads an integer fitting in `i8`.

<div class="ref-item" id="msgpack-Reader-read_map_len" data-of="msgpack.Reader"><a class="ref-name" href="#msgpack-Reader-read_map_len">msgpack.Reader.read_map_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L919" target="_blank" rel="noopener" title="msgpack.Reader.read_map_len on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.Reader.read_map_len(mut r: Reader) -> u32 fails { Error }
```

Reads a map header (`fixmap`, `map 16`, or `map 32`) and returns its key-value pair count.
Enforces `Options.max_map_len` and rejects impossible counts exceeding `remaining / 2`.

<div class="ref-item" id="msgpack-Reader-read_nil" data-of="msgpack.Reader"><a class="ref-name" href="#msgpack-Reader-read_nil">msgpack.Reader.read_nil</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L553" target="_blank" rel="noopener" title="msgpack.Reader.read_nil on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.Reader.read_nil(mut r: Reader) fails { Error }
```

Reads `nil` (`0xc0`).

<div class="ref-item" id="msgpack-Reader-read_raw_value" data-of="msgpack.Reader"><a class="ref-name" href="#msgpack-Reader-read_raw_value">msgpack.Reader.read_raw_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L1325" target="_blank" rel="noopener" title="msgpack.Reader.read_raw_value on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.Reader.read_raw_value(mut r: Reader) -> [u8] fails { Error }
```

Validates and returns the exact zero-copy byte slice of the next complete MessagePack value.

<div class="ref-item" id="msgpack-Reader-read_str" data-of="msgpack.Reader"><a class="ref-name" href="#msgpack-Reader-read_str">msgpack.Reader.read_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L832" target="_blank" rel="noopener" title="msgpack.Reader.read_str on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.Reader.read_str(mut r: Reader) -> str fails { Error }
```

Reads a MessagePack string into an owned `str` (inline up to 23 bytes; always UTF-8 validated).

<div class="ref-item" id="msgpack-Reader-read_str_bytes" data-of="msgpack.Reader"><a class="ref-name" href="#msgpack-Reader-read_str_bytes">msgpack.Reader.read_str_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L800" target="_blank" rel="noopener" title="msgpack.Reader.read_str_bytes on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.Reader.read_str_bytes(mut r: Reader) -> [u8] fails { Error }
```

Reads a MessagePack string as a zero-copy `[u8]` slice.
Enforces `Options.max_string_bytes` and, when `Options.validate_utf8` is true, validates UTF-8
without allocating (branchless SWAR ASCII fast path for `fixstr`, full SIMD fallback otherwise).

<div class="ref-item" id="msgpack-Reader-read_timestamp" data-of="msgpack.Reader"><a class="ref-name" href="#msgpack-Reader-read_timestamp">msgpack.Reader.read_timestamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L966" target="_blank" rel="noopener" title="msgpack.Reader.read_timestamp on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.Reader.read_timestamp(mut r: Reader) -> Timestamp fails { Error }
```

Reads and validates a MessagePack Timestamp (extension type `-1`, length 4, 8, or 12 bytes).

<div class="ref-item" id="msgpack-Reader-read_uint16" data-of="msgpack.Reader"><a class="ref-name" href="#msgpack-Reader-read_uint16">msgpack.Reader.read_uint16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L691" target="_blank" rel="noopener" title="msgpack.Reader.read_uint16 on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.Reader.read_uint16(mut r: Reader) -> u16 fails { Error }
```

Reads an integer fitting in `u16`.

<div class="ref-item" id="msgpack-Reader-read_uint32" data-of="msgpack.Reader"><a class="ref-name" href="#msgpack-Reader-read_uint32">msgpack.Reader.read_uint32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L697" target="_blank" rel="noopener" title="msgpack.Reader.read_uint32 on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.Reader.read_uint32(mut r: Reader) -> u32 fails { Error }
```

Reads an integer fitting in `u32`.

<div class="ref-item" id="msgpack-Reader-read_uint64" data-of="msgpack.Reader"><a class="ref-name" href="#msgpack-Reader-read_uint64">msgpack.Reader.read_uint64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L596" target="_blank" rel="noopener" title="msgpack.Reader.read_uint64 on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.Reader.read_uint64(mut r: Reader) -> u64 fails { Error }
```

Reads any MessagePack integer that fits in `u64` (`0..=u64.MAX`).
Accepts positive fixint, `uint 8/16/32/64`, and non-negative `int 8/16/32/64`.

<div class="ref-item" id="msgpack-Reader-read_uint8" data-of="msgpack.Reader"><a class="ref-name" href="#msgpack-Reader-read_uint8">msgpack.Reader.read_uint8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L685" target="_blank" rel="noopener" title="msgpack.Reader.read_uint8 on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.Reader.read_uint8(mut r: Reader) -> u8 fails { Error }
```

Reads an integer fitting in `u8`.

<div class="ref-item" id="msgpack-Reader-read_value" data-of="msgpack.Reader"><a class="ref-name" href="#msgpack-Reader-read_value">msgpack.Reader.read_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L1547" target="_blank" rel="noopener" title="msgpack.Reader.read_value on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.Reader.read_value(mut r: Reader) -> Value fails { Error }
```

Decodes one complete dynamic `Value` from `r`, advancing `r` past the value (allowing
subsequent values in a concatenated stream).

<div class="ref-item" id="msgpack-Reader-remaining" data-of="msgpack.Reader"><a class="ref-name" href="#msgpack-Reader-remaining">msgpack.Reader.remaining</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L472" target="_blank" rel="noopener" title="msgpack.Reader.remaining on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.Reader.remaining(r: Reader) -> u64
```

Unconsumed bytes remaining in the input slice.

<div class="ref-item" id="msgpack-Reader-rest" data-of="msgpack.Reader"><a class="ref-name" href="#msgpack-Reader-rest">msgpack.Reader.rest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L491" target="_blank" rel="noopener" title="msgpack.Reader.rest on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.Reader.rest(r: Reader) -> [u8]
```

Unconsumed suffix of the input slice.

<div class="ref-item" id="msgpack-Reader-skip_value" data-of="msgpack.Reader"><a class="ref-name" href="#msgpack-Reader-skip_value">msgpack.Reader.skip_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L1288" target="_blank" rel="noopener" title="msgpack.Reader.skip_value on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.Reader.skip_value(mut r: Reader) fails { Error }
```

Iteratively validates and skips one complete MessagePack value (including nested arrays and
maps). Zero heap allocations up to nesting depth 128; uses a compact 16-slot stack frame on
typical depths (`<= 16`) and transitions seamlessly to a 128-slot stack (then `Vec`) if deeper.

<div class="ref-item" id="msgpack-Reader-with_options" data-of="msgpack.Reader"><a class="ref-name" href="#msgpack-Reader-with_options">msgpack.Reader.with_options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L456" target="_blank" rel="noopener" title="msgpack.Reader.with_options on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.Reader.with_options(src: [u8], options: Options) -> Reader fails { Error }
```

Creates a `Reader` over `src` with explicit `options`.
Fails `InputTooLarge` if `src.len() > options.max_bytes`.

</div>

<div class="ref-item" id="msgpack-Timestamp"><a class="ref-name" href="#msgpack-Timestamp">msgpack.Timestamp</a><a class="ref-of" href="#of-msgpack-Timestamp">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L279" target="_blank" rel="noopener" title="msgpack.Timestamp on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub struct msgpack.Timestamp
```

Validated MessagePack Timestamp (extension type `-1`): signed whole seconds since the Unix
epoch plus `nanoseconds` in `0..=999_999_999`.

For timestamps before 1970-01-01T00:00:00Z, `seconds` is negative and `nanoseconds` remains
non-negative (for example `-0.5s` is `seconds = -1, nanoseconds = 500_000_000`).

<div class="ref-members" id="of-msgpack-Timestamp">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="msgpack-Timestamp-decode_payload" data-of="msgpack.Timestamp"><a class="ref-name" href="#msgpack-Timestamp-decode_payload">msgpack.Timestamp.decode_payload</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L333" target="_blank" rel="noopener" title="msgpack.Timestamp.decode_payload on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub fn msgpack.Timestamp.decode_payload(payload: [u8]) -> Timestamp fails { Error }
```

Decodes a raw extension `-1` payload (4, 8, or 12 bytes) into a validated `Timestamp`.

<div class="ref-item" id="msgpack-Timestamp-encoded_payload_len" data-of="msgpack.Timestamp"><a class="ref-name" href="#msgpack-Timestamp-encoded_payload_len">msgpack.Timestamp.encoded_payload_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L318" target="_blank" rel="noopener" title="msgpack.Timestamp.encoded_payload_len on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub fn msgpack.Timestamp.encoded_payload_len(ts: Timestamp) -> u64
```

Returns the canonical MessagePack timestamp payload length in bytes (`4`, `8`, or `12`).

<div class="ref-item" id="msgpack-Timestamp-from_secs" data-of="msgpack.Timestamp"><a class="ref-name" href="#msgpack-Timestamp-from_secs">msgpack.Timestamp.from_secs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L300" target="_blank" rel="noopener" title="msgpack.Timestamp.from_secs on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub fn msgpack.Timestamp.from_secs(seconds: i64) -> Timestamp
```

Constructs a `Timestamp` with zero nanoseconds.

<div class="ref-item" id="msgpack-Timestamp-nanoseconds" data-of="msgpack.Timestamp"><a class="ref-name" href="#msgpack-Timestamp-nanoseconds">msgpack.Timestamp.nanoseconds</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L312" target="_blank" rel="noopener" title="msgpack.Timestamp.nanoseconds on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub fn msgpack.Timestamp.nanoseconds(ts: Timestamp) -> u32
```

Nanoseconds offset within the second (`0..=999_999_999`).

<div class="ref-item" id="msgpack-Timestamp-new" data-of="msgpack.Timestamp"><a class="ref-name" href="#msgpack-Timestamp-new">msgpack.Timestamp.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L291" target="_blank" rel="noopener" title="msgpack.Timestamp.new on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub fn msgpack.Timestamp.new(seconds: i64, nanoseconds: u32) -> Timestamp fails { Error }
```

Constructs a validated `Timestamp`. Fails `Fault.InvalidTimestamp` if `nanoseconds > 999_999_999`.

<div class="ref-item" id="msgpack-Timestamp-seconds" data-of="msgpack.Timestamp"><a class="ref-name" href="#msgpack-Timestamp-seconds">msgpack.Timestamp.seconds</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L306" target="_blank" rel="noopener" title="msgpack.Timestamp.seconds on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub fn msgpack.Timestamp.seconds(ts: Timestamp) -> i64
```

Signed whole seconds since 1970-01-01T00:00:00Z.

</div>

<div class="ref-item" id="msgpack-Writer"><a class="ref-name" href="#msgpack-Writer">msgpack.Writer</a><a class="ref-of" href="#of-msgpack-Writer">35 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L19" target="_blank" rel="noopener" title="msgpack.Writer on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub struct msgpack.Writer
```

Incremental, reusable MessagePack encoder backed by `Vec<u8>`.

Pre-allocate with `Writer.with_capacity` and reuse with `Writer.clear` for zero-allocation
encoding on hot paths. All integer, string, binary, array, map, extension, and timestamp
writers emit the canonical shortest MessagePack wire representation.

<div class="ref-members" id="of-msgpack-Writer">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="msgpack-Writer-clear" data-of="msgpack.Writer"><a class="ref-name" href="#msgpack-Writer-clear">msgpack.Writer.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L67" target="_blank" rel="noopener" title="msgpack.Writer.clear on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.Writer.clear(mut w: Writer)
```

Clears the buffer while keeping its allocated capacity for reuse.

<div class="ref-item" id="msgpack-Writer-finish" data-of="msgpack.Writer"><a class="ref-name" href="#msgpack-Writer-finish">msgpack.Writer.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L73" target="_blank" rel="noopener" title="msgpack.Writer.finish on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.Writer.finish(move w: Writer) -> Vec<u8>
```

Consumes `w` and returns its encoded bytes as a `Vec<u8>` without copying.

<div class="ref-item" id="msgpack-Writer-finish_bytes" data-of="msgpack.Writer"><a class="ref-name" href="#msgpack-Writer-finish_bytes">msgpack.Writer.finish_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L80" target="_blank" rel="noopener" title="msgpack.Writer.finish_bytes on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.Writer.finish_bytes(move w: Writer) -> std.bytes.Bytes
```

Consumes `w` and returns its encoded bytes as a `std.bytes.Bytes` without copying.

<div class="ref-item" id="msgpack-Writer-from_bytes" data-of="msgpack.Writer"><a class="ref-name" href="#msgpack-Writer-from_bytes">msgpack.Writer.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L37" target="_blank" rel="noopener" title="msgpack.Writer.from_bytes on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.Writer.from_bytes(move out: std.bytes.Bytes) -> Writer
```

Creates a writer that appends MessagePack bytes after the existing contents of `out`.

<div class="ref-item" id="msgpack-Writer-is_empty" data-of="msgpack.Writer"><a class="ref-name" href="#msgpack-Writer-is_empty">msgpack.Writer.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L49" target="_blank" rel="noopener" title="msgpack.Writer.is_empty on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.Writer.is_empty(w: Writer) -> bool
```

True iff the underlying buffer is empty.

<div class="ref-item" id="msgpack-Writer-len" data-of="msgpack.Writer"><a class="ref-name" href="#msgpack-Writer-len">msgpack.Writer.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L43" target="_blank" rel="noopener" title="msgpack.Writer.len on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.Writer.len(w: Writer) -> u64
```

Number of encoded bytes currently in the buffer.

<div class="ref-item" id="msgpack-Writer-new" data-of="msgpack.Writer"><a class="ref-name" href="#msgpack-Writer-new">msgpack.Writer.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L25" target="_blank" rel="noopener" title="msgpack.Writer.new on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.Writer.new() -> Writer
```

Creates an empty writer with no initial allocation.

<div class="ref-item" id="msgpack-Writer-reserve" data-of="msgpack.Writer"><a class="ref-name" href="#msgpack-Writer-reserve">msgpack.Writer.reserve</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L61" target="_blank" rel="noopener" title="msgpack.Writer.reserve on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.Writer.reserve(mut w: Writer, spare: u64)
```

Reserves room for at least `spare` additional bytes without reallocating.

<div class="ref-item" id="msgpack-Writer-view_of" data-of="msgpack.Writer"><a class="ref-name" href="#msgpack-Writer-view_of">msgpack.Writer.view_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L55" target="_blank" rel="noopener" title="msgpack.Writer.view_of on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.Writer.view_of(w: Writer) -> [u8]
```

Borrowed view of all encoded bytes written so far.

<div class="ref-item" id="msgpack-Writer-with_capacity" data-of="msgpack.Writer"><a class="ref-name" href="#msgpack-Writer-with_capacity">msgpack.Writer.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L31" target="_blank" rel="noopener" title="msgpack.Writer.with_capacity on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.Writer.with_capacity(cap: u64) -> Writer
```

Creates an empty writer with capacity reserved for at least `cap` bytes.

<div class="ref-item" id="msgpack-Writer-write_array_len" data-of="msgpack.Writer"><a class="ref-name" href="#msgpack-Writer-write_array_len">msgpack.Writer.write_array_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L409" target="_blank" rel="noopener" title="msgpack.Writer.write_array_len on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.Writer.write_array_len(mut w: Writer, len: u32)
```

Writes an array header (`fixarray`, `array 16`, or `array 32`) for `len` elements.

<div class="ref-item" id="msgpack-Writer-write_bin" data-of="msgpack.Writer"><a class="ref-name" href="#msgpack-Writer-write_bin">msgpack.Writer.write_bin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L390" target="_blank" rel="noopener" title="msgpack.Writer.write_bin on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.Writer.write_bin(mut w: Writer, data: [u8]) fails { Error }
```

Writes a binary byte slice (`bin 8`, `bin 16`, or `bin 32`).
Fails `Fault.LengthOverflow` if `data.len > 2^32 - 1`.

<div class="ref-item" id="msgpack-Writer-write_bin_header" data-of="msgpack.Writer"><a class="ref-name" href="#msgpack-Writer-write_bin_header">msgpack.Writer.write_bin_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L377" target="_blank" rel="noopener" title="msgpack.Writer.write_bin_header on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.Writer.write_bin_header(mut w: Writer, len: u32)
```

Writes only the MessagePack binary header for `len` bytes. Follow with `len` payload bytes via
`Writer.write_raw_bytes` for chunked streaming.

<div class="ref-item" id="msgpack-Writer-write_bool" data-of="msgpack.Writer"><a class="ref-name" href="#msgpack-Writer-write_bool">msgpack.Writer.write_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L122" target="_blank" rel="noopener" title="msgpack.Writer.write_bool on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.Writer.write_bool(mut w: Writer, v: bool)
```

Writes MessagePack `false` (`0xc2`) or `true` (`0xc3`).

<div class="ref-item" id="msgpack-Writer-write_ext" data-of="msgpack.Writer"><a class="ref-name" href="#msgpack-Writer-write_ext">msgpack.Writer.write_ext</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L465" target="_blank" rel="noopener" title="msgpack.Writer.write_ext on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.Writer.write_ext(mut w: Writer, kind: i8, data: [u8]) fails { Error }
```

Writes a MessagePack extension value in canonical shortest format.
Does not special-case or validate reserved timestamp type `-1`; writes `data` verbatim.
Fails `Fault.LengthOverflow` if `data.len > 2^32 - 1`.

<div class="ref-item" id="msgpack-Writer-write_ext_header" data-of="msgpack.Writer"><a class="ref-name" href="#msgpack-Writer-write_ext_header">msgpack.Writer.write_ext_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L449" target="_blank" rel="noopener" title="msgpack.Writer.write_ext_header on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.Writer.write_ext_header(mut w: Writer, kind: i8, len: u32)
```

Writes an extension header (`fixext 1/2/4/8/16`, `ext 8`, `ext 16`, or `ext 32`) for `kind`
and `len` payload bytes. Follow with `len` payload bytes via `Writer.write_raw_bytes`.

<div class="ref-item" id="msgpack-Writer-write_f32" data-of="msgpack.Writer"><a class="ref-name" href="#msgpack-Writer-write_f32">msgpack.Writer.write_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L252" target="_blank" rel="noopener" title="msgpack.Writer.write_f32 on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.Writer.write_f32(mut w: Writer, v: f32)
```

Writes IEEE 754 `float 32` (`0xca` + 4 big-endian bytes).

<div class="ref-item" id="msgpack-Writer-write_f64" data-of="msgpack.Writer"><a class="ref-name" href="#msgpack-Writer-write_f64">msgpack.Writer.write_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L258" target="_blank" rel="noopener" title="msgpack.Writer.write_f64 on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.Writer.write_f64(mut w: Writer, v: f64)
```

Writes IEEE 754 `float 64` (`0xcb` + 8 big-endian bytes).

<div class="ref-item" id="msgpack-Writer-write_int16" data-of="msgpack.Writer"><a class="ref-name" href="#msgpack-Writer-write_int16">msgpack.Writer.write_int16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L197" target="_blank" rel="noopener" title="msgpack.Writer.write_int16 on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.Writer.write_int16(mut w: Writer, v: i16)
```

Writes `i16` in minimal MessagePack format.

<div class="ref-item" id="msgpack-Writer-write_int32" data-of="msgpack.Writer"><a class="ref-name" href="#msgpack-Writer-write_int32">msgpack.Writer.write_int32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L211" target="_blank" rel="noopener" title="msgpack.Writer.write_int32 on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.Writer.write_int32(mut w: Writer, v: i32)
```

Writes `i32` in minimal MessagePack format.

<div class="ref-item" id="msgpack-Writer-write_int64" data-of="msgpack.Writer"><a class="ref-name" href="#msgpack-Writer-write_int64">msgpack.Writer.write_int64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L236" target="_blank" rel="noopener" title="msgpack.Writer.write_int64 on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.Writer.write_int64(mut w: Writer, v: i64)
```

Writes `i64` in minimal MessagePack format (unsigned encodings for `>= 0`, signed for `< 0`).

<div class="ref-item" id="msgpack-Writer-write_int8" data-of="msgpack.Writer"><a class="ref-name" href="#msgpack-Writer-write_int8">msgpack.Writer.write_int8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L187" target="_blank" rel="noopener" title="msgpack.Writer.write_int8 on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.Writer.write_int8(mut w: Writer, v: i8)
```

Writes `i8` in minimal MessagePack format (positive/negative fixint or `int 8`).

<div class="ref-item" id="msgpack-Writer-write_map_len" data-of="msgpack.Writer"><a class="ref-name" href="#msgpack-Writer-write_map_len">msgpack.Writer.write_map_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L421" target="_blank" rel="noopener" title="msgpack.Writer.write_map_len on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.Writer.write_map_len(mut w: Writer, len: u32)
```

Writes a map header (`fixmap`, `map 16`, or `map 32`) for `len` key-value pairs.

<div class="ref-item" id="msgpack-Writer-write_nil" data-of="msgpack.Writer"><a class="ref-name" href="#msgpack-Writer-write_nil">msgpack.Writer.write_nil</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L116" target="_blank" rel="noopener" title="msgpack.Writer.write_nil on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.Writer.write_nil(mut w: Writer)
```

Writes MessagePack `nil` (`0xc0`).

<div class="ref-item" id="msgpack-Writer-write_raw_bytes" data-of="msgpack.Writer"><a class="ref-name" href="#msgpack-Writer-write_raw_bytes">msgpack.Writer.write_raw_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L280" target="_blank" rel="noopener" title="msgpack.Writer.write_raw_bytes on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.Writer.write_raw_bytes(mut w: Writer, data: [u8])
```

Writes raw bytes verbatim (for chunked string, binary, or extension payloads after a header,
or splicing pre-encoded MessagePack values).

<div class="ref-item" id="msgpack-Writer-write_str" data-of="msgpack.Writer"><a class="ref-name" href="#msgpack-Writer-write_str">msgpack.Writer.write_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L353" target="_blank" rel="noopener" title="msgpack.Writer.write_str on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.Writer.write_str(mut w: Writer, s: view str) fails { Error }
```

Writes a UTF-8 string (`fixstr`, `str 8`, `str 16`, or `str 32`).
Accepts borrowed `view str` so string literals avoid temporary ownership drops.
Fails `Fault.LengthOverflow` if `s.len() > 2^32 - 1`.

<div class="ref-item" id="msgpack-Writer-write_str_bytes" data-of="msgpack.Writer"><a class="ref-name" href="#msgpack-Writer-write_str_bytes">msgpack.Writer.write_str_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L361" target="_blank" rel="noopener" title="msgpack.Writer.write_str_bytes on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.Writer.write_str_bytes(mut w: Writer, raw: [u8]) fails { Error }
```

Writes a string from raw bytes (`fixstr`, `str 8`, `str 16`, or `str 32`).
Fails `Fault.LengthOverflow` if `raw.len > 2^32 - 1`.

<div class="ref-item" id="msgpack-Writer-write_str_header" data-of="msgpack.Writer"><a class="ref-name" href="#msgpack-Writer-write_str_header">msgpack.Writer.write_str_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L265" target="_blank" rel="noopener" title="msgpack.Writer.write_str_header on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.Writer.write_str_header(mut w: Writer, len: u32)
```

Writes only the MessagePack string header for `len` bytes. Follow with `len` payload bytes via
`Writer.write_raw_bytes` for chunked streaming.

<div class="ref-item" id="msgpack-Writer-write_timestamp" data-of="msgpack.Writer"><a class="ref-name" href="#msgpack-Writer-write_timestamp">msgpack.Writer.write_timestamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L489" target="_blank" rel="noopener" title="msgpack.Writer.write_timestamp on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.Writer.write_timestamp(mut w: Writer, ts: Timestamp)
```

Writes a validated MessagePack `Timestamp` (ext type `-1`) in its canonical shortest wire form:
- **timestamp 32** (`fixext 4`, 6 bytes) when `0 <= seconds <= 2^32 - 1` and `nanoseconds == 0`
- **timestamp 64** (`fixext 8`, 10 bytes) when `0 <= seconds <= 2^34 - 1`
- **timestamp 96** (`ext 8` len 12, 15 bytes) otherwise

<div class="ref-item" id="msgpack-Writer-write_uint16" data-of="msgpack.Writer"><a class="ref-name" href="#msgpack-Writer-write_uint16">msgpack.Writer.write_uint16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L138" target="_blank" rel="noopener" title="msgpack.Writer.write_uint16 on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.Writer.write_uint16(mut w: Writer, v: u16)
```

Writes `u16` in minimal MessagePack format (positive fixint, `uint 8`, or `uint 16`).

<div class="ref-item" id="msgpack-Writer-write_uint32" data-of="msgpack.Writer"><a class="ref-name" href="#msgpack-Writer-write_uint32">msgpack.Writer.write_uint32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L150" target="_blank" rel="noopener" title="msgpack.Writer.write_uint32 on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.Writer.write_uint32(mut w: Writer, v: u32)
```

Writes `u32` in minimal MessagePack format (positive fixint, `uint 8`, `uint 16`, or `uint 32`).

<div class="ref-item" id="msgpack-Writer-write_uint64" data-of="msgpack.Writer"><a class="ref-name" href="#msgpack-Writer-write_uint64">msgpack.Writer.write_uint64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L173" target="_blank" rel="noopener" title="msgpack.Writer.write_uint64 on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.Writer.write_uint64(mut w: Writer, v: u64)
```

Writes `u64` in minimal MessagePack format (positive fixint or `uint 8/16/32/64`).

<div class="ref-item" id="msgpack-Writer-write_uint8" data-of="msgpack.Writer"><a class="ref-name" href="#msgpack-Writer-write_uint8">msgpack.Writer.write_uint8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L128" target="_blank" rel="noopener" title="msgpack.Writer.write_uint8 on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.Writer.write_uint8(mut w: Writer, v: u8)
```

Writes `u8` in minimal MessagePack format (positive fixint or `uint 8`).

<div class="ref-item" id="msgpack-Writer-write_value" data-of="msgpack.Writer"><a class="ref-name" href="#msgpack-Writer-write_value">msgpack.Writer.write_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L558" target="_blank" rel="noopener" title="msgpack.Writer.write_value on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.Writer.write_value(mut w: Writer, v: Value) fails { Error }
```

Encodes a dynamic `Value` into `w` with default depth limit (`DEFAULT_MAX_DEPTH`).
Rejects invalid reserved timestamp (`-1`) `Value.Ext` payloads (`Fault.InvalidTimestamp`).
Restores the writer buffer to its prior length on failure.

<div class="ref-item" id="msgpack-Writer-write_value_with_depth" data-of="msgpack.Writer"><a class="ref-name" href="#msgpack-Writer-write_value_with_depth">msgpack.Writer.write_value_with_depth</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L565" target="_blank" rel="noopener" title="msgpack.Writer.write_value_with_depth on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.Writer.write_value_with_depth(mut w: Writer, v: Value, max_depth: u64) fails { Error }
```

Encodes a dynamic `Value` into `w`, rejecting container nesting deeper than `max_depth` and
invalid `Value.Ext` payloads for reserved timestamp type `-1` (`Fault.InvalidTimestamp`).
Restores the writer buffer to its prior length on failure.

</div>


## Enums

<div class="ref-item" id="msgpack-Event"><a class="ref-name" href="#msgpack-Event">msgpack.Event</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L350" target="_blank" rel="noopener" title="msgpack.Event on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub enum msgpack.Event { Nil, Bool (bool), Int (i64), Uint (u64), F32 (f32), F64 (f64), Str ([u8]), Bin ([u8]), Array (u32), Map (u32), Ext (ExtRef), Timestamp (Timestamp) }
```

Zero-copy pull event yielded by `Reader.next_event`.

`Str`, `Bin`, and `Ext` borrow directly from the underlying input slice with zero allocations.
`Array(len)` and `Map(len)` announce the container header; callers then read `len` elements or
`len` key-value pairs respectively.

<div class="ref-item" id="msgpack-Fault"><a class="ref-name" href="#msgpack-Fault">msgpack.Fault</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L165" target="_blank" rel="noopener" title="msgpack.Fault on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub enum msgpack.Fault { UnexpectedEof, InvalidFormat { byte: u8 }, TypeMismatch { want: Kind, got: Kind }, IntOverflow, InvalidUtf8, InvalidTimestamp, TrailingBytes { remaining: u64 }, InputTooLarge { size: u64, max: u64 }, DepthLimit { max: u64 }, ElementLimit { max: u64 }, ArrayLimit { len: u64, max: u64 }, MapLimit { len: u64, max: u64 }, StringLimit { len: u64, max: u64 }, BinaryLimit { len: u64, max: u64 }, ExtLimit { len: u64, max: u64 }, LengthOverflow { len: u64 } }
```

Reason a MessagePack decode, validation, or encode operation failed.

- `UnexpectedEof`: Input ended before the current marker, integer, float, payload, or container completed.
- `InvalidFormat { byte: u8 }`: Encountered the reserved never-used MessagePack format byte `0xc1`.
- `TypeMismatch { want: Kind, got: Kind }`: Wire value kind did not match the requested typed read.
- `IntOverflow`: Integer value did not fit the requested target integer width or signedness.
- `InvalidUtf8`: String payload contained invalid UTF-8 bytes.
- `InvalidTimestamp`: Extension type `-1` had an invalid timestamp byte length or nanoseconds >= 1_000_000_000.
- `TrailingBytes { remaining: u64 }`: Extra unconsumed bytes remained after a single top-level value.
- `InputTooLarge { size: u64, max: u64 }`: Input slice exceeded `Options.max_bytes`.
- `DepthLimit { max: u64 }`: Nested container depth exceeded `Options.max_depth`.
- `ElementLimit { max: u64 }`: Total decoded or skipped items exceeded `Options.max_elements`.
- `ArrayLimit { len: u64, max: u64 }`: Array header count exceeded `Options.max_array_len`.
- `MapLimit { len: u64, max: u64 }`: Map header pair count exceeded `Options.max_map_len`.
- `StringLimit { len: u64, max: u64 }`: String payload length exceeded `Options.max_string_bytes`.
- `BinaryLimit { len: u64, max: u64 }`: Binary payload length exceeded `Options.max_binary_bytes`.
- `ExtLimit { len: u64, max: u64 }`: Extension payload length exceeded `Options.max_ext_bytes`.
- `LengthOverflow { len: u64 }`: Encoded string, binary, extension, array, or map length exceeded `2^32 - 1`.

<div class="ref-item" id="msgpack-FeedResult"><a class="ref-name" href="#msgpack-FeedResult">msgpack.FeedResult</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/framer.blood#L42" target="_blank" rel="noopener" title="msgpack.FeedResult on GitHub">pkg/msgpack/framer.blood ↗</a></div>

```blood sig
pub enum msgpack.FeedResult { Value { span: ValueSpan, consumed: u64 }, NeedMore, Invalid { at: u64, fault: Fault }, Eof }
```

Result of one `Framer.feed` or `Framer.finish` step.

- `Value { span: ValueSpan, consumed: u64 }`: One complete, validated MessagePack value at `span`. `consumed` is how many bytes of `chunk` were consumed; slice `chunk = chunk[consumed..]` to continue framing the rest.
- `NeedMore`: All bytes of `chunk` were consumed without completing a value; feed the next chunk or call `finish()` at end-of-stream.
- `Invalid { at: u64, fault: Fault }`: Stream rejected at total stream byte offset `at` with `fault`. Sticky until `reset()`.
- `Eof`: Clean end-of-stream (`finish()` with no partial value pending).

<div class="ref-item" id="msgpack-Kind"><a class="ref-name" href="#msgpack-Kind">msgpack.Kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L52" target="_blank" rel="noopener" title="msgpack.Kind on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub enum msgpack.Kind { Nil, Bool, Int, Uint, F32, F64, Str, Bin, Array, Map, Ext, Timestamp }
```

High-level MessagePack value kind shared across `Value`, `Reader`, and `Event`.

<div class="ref-item" id="msgpack-Marker"><a class="ref-name" href="#msgpack-Marker">msgpack.Marker</a><a class="ref-of" href="#of-msgpack-Marker">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L69" target="_blank" rel="noopener" title="msgpack.Marker on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub enum msgpack.Marker { FixPos (u8), FixNeg (i8), Nil, False, True, Bin8, Bin16, Bin32, Ext8, Ext16, Ext32, F32, F64, U8, U16, U32, U64, I8, I16, I32, I64, FixExt1, FixExt2, FixExt4, FixExt8, FixExt16, FixStr (u8), Str8, Str16, Str32, FixArray (u8), Array16, Array32, FixMap (u8), Map16, Map32 }
```

Exact MessagePack wire-format marker decoded from the leading byte.

<div class="ref-members" id="of-msgpack-Marker">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="msgpack-Marker-from_byte" data-of="msgpack.Marker"><a class="ref-name" href="#msgpack-Marker-from_byte">msgpack.Marker.from_byte</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L110" target="_blank" rel="noopener" title="msgpack.Marker.from_byte on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub fn msgpack.Marker.from_byte(b: u8) -> Option<Marker>
```

Classifies a single MessagePack format byte. Returns `.None` only for the reserved `0xc1` byte.

</div>

<div class="ref-item" id="msgpack-Value"><a class="ref-name" href="#msgpack-Value">msgpack.Value</a><a class="ref-of" href="#of-msgpack-Value">13 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L433" target="_blank" rel="noopener" title="msgpack.Value on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub enum msgpack.Value { Nil, Bool (bool), Int (i64), Uint (u64), F32 (f32), F64 (f64), Str (str), Bin (std.Vec<u8>), Array (std.Vec<msgpack.Value>), Map (std.Vec<Entry>), Ext (Ext), Timestamp (Timestamp) }
```

Owned dynamic MessagePack value tree.

Decoded integers are canonicalized: non-negative integers decode to `Value.Uint(u64)` and
strictly negative integers decode to `Value.Int(i64)` so logically equal integers compare equal
regardless of which integer wire format carried them.

<div class="ref-members" id="of-msgpack-Value">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="msgpack-Value-as_bin_view" data-of="msgpack.Value"><a class="ref-name" href="#msgpack-Value-as_bin_view">msgpack.Value.as_bin_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L540" target="_blank" rel="noopener" title="msgpack.Value.as_bin_view on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub fn msgpack.Value.as_bin_view(v: Value) -> Option<[u8]>
```

Borrows the binary payload without copying when `v` is `Value.Bin`.

<div class="ref-item" id="msgpack-Value-as_bool" data-of="msgpack.Value"><a class="ref-name" href="#msgpack-Value-as_bool">msgpack.Value.as_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L485" target="_blank" rel="noopener" title="msgpack.Value.as_bool on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub fn msgpack.Value.as_bool(v: Value) -> Option<bool>
```

Extracts `bool` if `v` is `Value.Bool`.

<div class="ref-item" id="msgpack-Value-as_f32" data-of="msgpack.Value"><a class="ref-name" href="#msgpack-Value-as_f32">msgpack.Value.as_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L514" target="_blank" rel="noopener" title="msgpack.Value.as_f32 on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub fn msgpack.Value.as_f32(v: Value) -> Option<f32>
```

Extracts `f32` if `v` is `Value.F32`.

<div class="ref-item" id="msgpack-Value-as_f64" data-of="msgpack.Value"><a class="ref-name" href="#msgpack-Value-as_f64">msgpack.Value.as_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L523" target="_blank" rel="noopener" title="msgpack.Value.as_f64 on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub fn msgpack.Value.as_f64(v: Value) -> Option<f64>
```

Extracts `f64` from `Value.F64`, or widens `Value.F32` losslessly to `f64`.

<div class="ref-item" id="msgpack-Value-as_i64" data-of="msgpack.Value"><a class="ref-name" href="#msgpack-Value-as_i64">msgpack.Value.as_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L494" target="_blank" rel="noopener" title="msgpack.Value.as_i64 on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub fn msgpack.Value.as_i64(v: Value) -> Option<i64>
```

Extracts an exact `i64` from `Value.Int` or in-range `Value.Uint`.

<div class="ref-item" id="msgpack-Value-as_str_view" data-of="msgpack.Value"><a class="ref-name" href="#msgpack-Value-as_str_view">msgpack.Value.as_str_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L532" target="_blank" rel="noopener" title="msgpack.Value.as_str_view on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub fn msgpack.Value.as_str_view(v: Value) -> Option<view str>
```

Borrows the string without copying when `v` is `Value.Str`.

<div class="ref-item" id="msgpack-Value-as_timestamp" data-of="msgpack.Value"><a class="ref-name" href="#msgpack-Value-as_timestamp">msgpack.Value.as_timestamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L549" target="_blank" rel="noopener" title="msgpack.Value.as_timestamp on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub fn msgpack.Value.as_timestamp(v: Value) -> Option<Timestamp>
```

Extracts `Timestamp` if `v` is `Value.Timestamp`.

<div class="ref-item" id="msgpack-Value-as_u64" data-of="msgpack.Value"><a class="ref-name" href="#msgpack-Value-as_u64">msgpack.Value.as_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L504" target="_blank" rel="noopener" title="msgpack.Value.as_u64 on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub fn msgpack.Value.as_u64(v: Value) -> Option<u64>
```

Extracts an exact `u64` from `Value.Uint` or non-negative `Value.Int`.

<div class="ref-item" id="msgpack-Value-at_view" data-of="msgpack.Value"><a class="ref-name" href="#msgpack-Value-at_view">msgpack.Value.at_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L580" target="_blank" rel="noopener" title="msgpack.Value.at_view on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub fn msgpack.Value.at_view(v: Value, index: u64) -> Option<view Value>
```

Returns array element `index`, borrowed without cloning.

<div class="ref-item" id="msgpack-Value-from_i64" data-of="msgpack.Value"><a class="ref-name" href="#msgpack-Value-from_i64">msgpack.Value.from_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L450" target="_blank" rel="noopener" title="msgpack.Value.from_i64 on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub fn msgpack.Value.from_i64(n: i64) -> Value
```

Canonical integer constructor: `>= 0` becomes `Value.Uint`, `< 0` becomes `Value.Int`.

<div class="ref-item" id="msgpack-Value-get_view" data-of="msgpack.Value"><a class="ref-name" href="#msgpack-Value-get_view">msgpack.Value.get_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L557" target="_blank" rel="noopener" title="msgpack.Value.get_view on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub fn msgpack.Value.get_view(v: Value, key: str) -> Option<view Value>
```

Returns the first map value matching string key `key`, borrowed without cloning.

<div class="ref-item" id="msgpack-Value-is_nil" data-of="msgpack.Value"><a class="ref-name" href="#msgpack-Value-is_nil">msgpack.Value.is_nil</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L479" target="_blank" rel="noopener" title="msgpack.Value.is_nil on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub fn msgpack.Value.is_nil(v: Value) -> bool
```

True iff `v` is `Value.Nil`.

<div class="ref-item" id="msgpack-Value-kind" data-of="msgpack.Value"><a class="ref-name" href="#msgpack-Value-kind">msgpack.Value.kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L460" target="_blank" rel="noopener" title="msgpack.Value.kind on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub fn msgpack.Value.kind(v: Value) -> Kind
```

High-level `Kind` of `v`.

</div>

<div class="ref-item" id="msgpack-ValueSpan"><a class="ref-name" href="#msgpack-ValueSpan">msgpack.ValueSpan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/framer.blood#L32" target="_blank" rel="noopener" title="msgpack.ValueSpan on GitHub">pkg/msgpack/framer.blood ↗</a></div>

```blood sig
pub enum msgpack.ValueSpan { Chunk { from: u64, to: u64 }, Buffered { len: u64 } }
```

Where a framed top-level MessagePack value's bytes live. Pass to `Framer.value(chunk, span)`
to borrow the zero-copy `[u8]` slice.

- `Chunk { r#from: u64, to: u64 }`: Complete value lay inside the `chunk` passed to `feed` at `chunk[from..to]`.
- `Buffered { len: u64 }`: Complete value spanned multiple chunks and is held in the framer's reusable carry buffer (`0..len`) until the next `feed`, `finish`, or `reset`.


## Functions

<div class="ref-item" id="msgpack-decode_doc"><a class="ref-name" href="#msgpack-decode_doc">msgpack.decode_doc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L273" target="_blank" rel="noopener" title="msgpack.decode_doc on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub fn msgpack.decode_doc(data: [u8]) -> Doc fails { Error }
```

Convenience top-level wrapper for `Doc.decode`.

<div class="ref-item" id="msgpack-decode_doc_with"><a class="ref-name" href="#msgpack-decode_doc_with">msgpack.decode_doc_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood#L279" target="_blank" rel="noopener" title="msgpack.decode_doc_with on GitHub">pkg/msgpack/doc.blood ↗</a></div>

```blood sig
pub fn msgpack.decode_doc_with(data: [u8], options: Options) -> Doc fails { Error }
```

Convenience top-level wrapper for `Doc.decode_with`.

<div class="ref-item" id="msgpack-decode_value"><a class="ref-name" href="#msgpack-decode_value">msgpack.decode_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L1560" target="_blank" rel="noopener" title="msgpack.decode_value on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.decode_value(data: [u8]) -> Value fails { Error }
```

Decodes exactly one MessagePack `Value` from `data` using `Options.standard()`.
Rejects trailing bytes with `Fault.TrailingBytes`.

<div class="ref-item" id="msgpack-decode_value_with"><a class="ref-name" href="#msgpack-decode_value_with">msgpack.decode_value_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L1566" target="_blank" rel="noopener" title="msgpack.decode_value_with on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.decode_value_with(data: [u8], options: Options) -> Value fails { Error }
```

Decodes exactly one MessagePack `Value` from `data` with explicit `options`.
Rejects trailing bytes with `Fault.TrailingBytes`.

<div class="ref-item" id="msgpack-encode_value"><a class="ref-name" href="#msgpack-encode_value">msgpack.encode_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L573" target="_blank" rel="noopener" title="msgpack.encode_value on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.encode_value(v: Value) -> Vec<u8> fails { Error }
```

Encodes `v` into a fresh `Vec<u8>`.
Rejects invalid reserved timestamp (`-1`) `Value.Ext` payloads (`Fault.InvalidTimestamp`).

<div class="ref-item" id="msgpack-encode_value_bytes"><a class="ref-name" href="#msgpack-encode_value_bytes">msgpack.encode_value_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L581" target="_blank" rel="noopener" title="msgpack.encode_value_bytes on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.encode_value_bytes(v: Value) -> std.bytes.Bytes fails { Error }
```

Encodes `v` into a fresh `std.bytes.Bytes`.
Rejects invalid reserved timestamp (`-1`) `Value.Ext` payloads (`Fault.InvalidTimestamp`).

<div class="ref-item" id="msgpack-encode_value_into"><a class="ref-name" href="#msgpack-encode_value_into">msgpack.encode_value_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood#L589" target="_blank" rel="noopener" title="msgpack.encode_value_into on GitHub">pkg/msgpack/writer.blood ↗</a></div>

```blood sig
pub fn msgpack.encode_value_into(v: Value, mut out: std.bytes.Bytes) fails { Error }
```

Appends the MessagePack encoding of `v` onto `out`. Restores `out` to its prior length on failure.
Rejects invalid reserved timestamp (`-1`) `Value.Ext` payloads (`Fault.InvalidTimestamp`).

<div class="ref-item" id="msgpack-validate"><a class="ref-name" href="#msgpack-validate">msgpack.validate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L1575" target="_blank" rel="noopener" title="msgpack.validate on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.validate(data: [u8]) fails { Error }
```

Validates that `data` contains exactly one well-formed MessagePack value under
`Options.standard()`, with zero heap allocations up to nesting depth 128.

<div class="ref-item" id="msgpack-validate_with"><a class="ref-name" href="#msgpack-validate_with">msgpack.validate_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood#L1580" target="_blank" rel="noopener" title="msgpack.validate_with on GitHub">pkg/msgpack/reader.blood ↗</a></div>

```blood sig
pub fn msgpack.validate_with(data: [u8], options: Options) fails { Error }
```

Validates that `data` contains exactly one well-formed MessagePack value under `options`.


## Constants

<div class="ref-item" id="msgpack-DEFAULT_MAX_DEPTH"><a class="ref-name" href="#msgpack-DEFAULT_MAX_DEPTH">msgpack.DEFAULT_MAX_DEPTH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L48" target="_blank" rel="noopener" title="msgpack.DEFAULT_MAX_DEPTH on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub const msgpack.DEFAULT_MAX_DEPTH: u32
```

Default container nesting depth limit.

<div class="ref-item" id="msgpack-EXT_TYPE_TIMESTAMP"><a class="ref-name" href="#msgpack-EXT_TYPE_TIMESTAMP">msgpack.EXT_TYPE_TIMESTAMP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L39" target="_blank" rel="noopener" title="msgpack.EXT_TYPE_TIMESTAMP on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub const msgpack.EXT_TYPE_TIMESTAMP: i8
```

Predefined MessagePack extension type reserved for Timestamp.

<div class="ref-item" id="msgpack-FMT_ARRAY16"><a class="ref-name" href="#msgpack-FMT_ARRAY16">msgpack.FMT_ARRAY16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L33" target="_blank" rel="noopener" title="msgpack.FMT_ARRAY16 on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub const msgpack.FMT_ARRAY16: u8
```

<div class="ref-item" id="msgpack-FMT_ARRAY32"><a class="ref-name" href="#msgpack-FMT_ARRAY32">msgpack.FMT_ARRAY32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L34" target="_blank" rel="noopener" title="msgpack.FMT_ARRAY32 on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub const msgpack.FMT_ARRAY32: u8
```

<div class="ref-item" id="msgpack-FMT_BIN16"><a class="ref-name" href="#msgpack-FMT_BIN16">msgpack.FMT_BIN16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L10" target="_blank" rel="noopener" title="msgpack.FMT_BIN16 on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub const msgpack.FMT_BIN16: u8
```

<div class="ref-item" id="msgpack-FMT_BIN32"><a class="ref-name" href="#msgpack-FMT_BIN32">msgpack.FMT_BIN32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L11" target="_blank" rel="noopener" title="msgpack.FMT_BIN32 on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub const msgpack.FMT_BIN32: u8
```

<div class="ref-item" id="msgpack-FMT_BIN8"><a class="ref-name" href="#msgpack-FMT_BIN8">msgpack.FMT_BIN8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L9" target="_blank" rel="noopener" title="msgpack.FMT_BIN8 on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub const msgpack.FMT_BIN8: u8
```

<div class="ref-item" id="msgpack-FMT_EXT16"><a class="ref-name" href="#msgpack-FMT_EXT16">msgpack.FMT_EXT16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L13" target="_blank" rel="noopener" title="msgpack.FMT_EXT16 on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub const msgpack.FMT_EXT16: u8
```

<div class="ref-item" id="msgpack-FMT_EXT32"><a class="ref-name" href="#msgpack-FMT_EXT32">msgpack.FMT_EXT32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L14" target="_blank" rel="noopener" title="msgpack.FMT_EXT32 on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub const msgpack.FMT_EXT32: u8
```

<div class="ref-item" id="msgpack-FMT_EXT8"><a class="ref-name" href="#msgpack-FMT_EXT8">msgpack.FMT_EXT8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L12" target="_blank" rel="noopener" title="msgpack.FMT_EXT8 on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub const msgpack.FMT_EXT8: u8
```

<div class="ref-item" id="msgpack-FMT_F32"><a class="ref-name" href="#msgpack-FMT_F32">msgpack.FMT_F32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L15" target="_blank" rel="noopener" title="msgpack.FMT_F32 on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub const msgpack.FMT_F32: u8
```

<div class="ref-item" id="msgpack-FMT_F64"><a class="ref-name" href="#msgpack-FMT_F64">msgpack.FMT_F64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L16" target="_blank" rel="noopener" title="msgpack.FMT_F64 on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub const msgpack.FMT_F64: u8
```

<div class="ref-item" id="msgpack-FMT_FALSE"><a class="ref-name" href="#msgpack-FMT_FALSE">msgpack.FMT_FALSE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L7" target="_blank" rel="noopener" title="msgpack.FMT_FALSE on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub const msgpack.FMT_FALSE: u8
```

<div class="ref-item" id="msgpack-FMT_FIXEXT1"><a class="ref-name" href="#msgpack-FMT_FIXEXT1">msgpack.FMT_FIXEXT1</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L25" target="_blank" rel="noopener" title="msgpack.FMT_FIXEXT1 on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub const msgpack.FMT_FIXEXT1: u8
```

<div class="ref-item" id="msgpack-FMT_FIXEXT16"><a class="ref-name" href="#msgpack-FMT_FIXEXT16">msgpack.FMT_FIXEXT16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L29" target="_blank" rel="noopener" title="msgpack.FMT_FIXEXT16 on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub const msgpack.FMT_FIXEXT16: u8
```

<div class="ref-item" id="msgpack-FMT_FIXEXT2"><a class="ref-name" href="#msgpack-FMT_FIXEXT2">msgpack.FMT_FIXEXT2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L26" target="_blank" rel="noopener" title="msgpack.FMT_FIXEXT2 on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub const msgpack.FMT_FIXEXT2: u8
```

<div class="ref-item" id="msgpack-FMT_FIXEXT4"><a class="ref-name" href="#msgpack-FMT_FIXEXT4">msgpack.FMT_FIXEXT4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L27" target="_blank" rel="noopener" title="msgpack.FMT_FIXEXT4 on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub const msgpack.FMT_FIXEXT4: u8
```

<div class="ref-item" id="msgpack-FMT_FIXEXT8"><a class="ref-name" href="#msgpack-FMT_FIXEXT8">msgpack.FMT_FIXEXT8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L28" target="_blank" rel="noopener" title="msgpack.FMT_FIXEXT8 on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub const msgpack.FMT_FIXEXT8: u8
```

<div class="ref-item" id="msgpack-FMT_I16"><a class="ref-name" href="#msgpack-FMT_I16">msgpack.FMT_I16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L22" target="_blank" rel="noopener" title="msgpack.FMT_I16 on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub const msgpack.FMT_I16: u8
```

<div class="ref-item" id="msgpack-FMT_I32"><a class="ref-name" href="#msgpack-FMT_I32">msgpack.FMT_I32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L23" target="_blank" rel="noopener" title="msgpack.FMT_I32 on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub const msgpack.FMT_I32: u8
```

<div class="ref-item" id="msgpack-FMT_I64"><a class="ref-name" href="#msgpack-FMT_I64">msgpack.FMT_I64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L24" target="_blank" rel="noopener" title="msgpack.FMT_I64 on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub const msgpack.FMT_I64: u8
```

<div class="ref-item" id="msgpack-FMT_I8"><a class="ref-name" href="#msgpack-FMT_I8">msgpack.FMT_I8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L21" target="_blank" rel="noopener" title="msgpack.FMT_I8 on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub const msgpack.FMT_I8: u8
```

<div class="ref-item" id="msgpack-FMT_MAP16"><a class="ref-name" href="#msgpack-FMT_MAP16">msgpack.FMT_MAP16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L35" target="_blank" rel="noopener" title="msgpack.FMT_MAP16 on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub const msgpack.FMT_MAP16: u8
```

<div class="ref-item" id="msgpack-FMT_MAP32"><a class="ref-name" href="#msgpack-FMT_MAP32">msgpack.FMT_MAP32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L36" target="_blank" rel="noopener" title="msgpack.FMT_MAP32 on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub const msgpack.FMT_MAP32: u8
```

<div class="ref-item" id="msgpack-FMT_NIL"><a class="ref-name" href="#msgpack-FMT_NIL">msgpack.FMT_NIL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L5" target="_blank" rel="noopener" title="msgpack.FMT_NIL on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub const msgpack.FMT_NIL: u8
```

Format byte constants defined by the MessagePack specification.

<div class="ref-item" id="msgpack-FMT_STR16"><a class="ref-name" href="#msgpack-FMT_STR16">msgpack.FMT_STR16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L31" target="_blank" rel="noopener" title="msgpack.FMT_STR16 on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub const msgpack.FMT_STR16: u8
```

<div class="ref-item" id="msgpack-FMT_STR32"><a class="ref-name" href="#msgpack-FMT_STR32">msgpack.FMT_STR32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L32" target="_blank" rel="noopener" title="msgpack.FMT_STR32 on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub const msgpack.FMT_STR32: u8
```

<div class="ref-item" id="msgpack-FMT_STR8"><a class="ref-name" href="#msgpack-FMT_STR8">msgpack.FMT_STR8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L30" target="_blank" rel="noopener" title="msgpack.FMT_STR8 on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub const msgpack.FMT_STR8: u8
```

<div class="ref-item" id="msgpack-FMT_TRUE"><a class="ref-name" href="#msgpack-FMT_TRUE">msgpack.FMT_TRUE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L8" target="_blank" rel="noopener" title="msgpack.FMT_TRUE on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub const msgpack.FMT_TRUE: u8
```

<div class="ref-item" id="msgpack-FMT_U16"><a class="ref-name" href="#msgpack-FMT_U16">msgpack.FMT_U16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L18" target="_blank" rel="noopener" title="msgpack.FMT_U16 on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub const msgpack.FMT_U16: u8
```

<div class="ref-item" id="msgpack-FMT_U32"><a class="ref-name" href="#msgpack-FMT_U32">msgpack.FMT_U32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L19" target="_blank" rel="noopener" title="msgpack.FMT_U32 on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub const msgpack.FMT_U32: u8
```

<div class="ref-item" id="msgpack-FMT_U64"><a class="ref-name" href="#msgpack-FMT_U64">msgpack.FMT_U64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L20" target="_blank" rel="noopener" title="msgpack.FMT_U64 on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub const msgpack.FMT_U64: u8
```

<div class="ref-item" id="msgpack-FMT_U8"><a class="ref-name" href="#msgpack-FMT_U8">msgpack.FMT_U8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L17" target="_blank" rel="noopener" title="msgpack.FMT_U8 on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub const msgpack.FMT_U8: u8
```

<div class="ref-item" id="msgpack-FMT_UNUSED"><a class="ref-name" href="#msgpack-FMT_UNUSED">msgpack.FMT_UNUSED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L6" target="_blank" rel="noopener" title="msgpack.FMT_UNUSED on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub const msgpack.FMT_UNUSED: u8
```

<div class="ref-item" id="msgpack-MAX_TIMESTAMP_NANOS"><a class="ref-name" href="#msgpack-MAX_TIMESTAMP_NANOS">msgpack.MAX_TIMESTAMP_NANOS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L42" target="_blank" rel="noopener" title="msgpack.MAX_TIMESTAMP_NANOS on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub const msgpack.MAX_TIMESTAMP_NANOS: u32
```

Maximum valid nanoseconds component in a MessagePack Timestamp (`0..=999_999_999`).

<div class="ref-item" id="msgpack-MAX_WIRE_LEN"><a class="ref-name" href="#msgpack-MAX_WIRE_LEN">msgpack.MAX_WIRE_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood#L45" target="_blank" rel="noopener" title="msgpack.MAX_WIRE_LEN on GitHub">pkg/msgpack/types.blood ↗</a></div>

```blood sig
pub const msgpack.MAX_WIRE_LEN: u64
```

Maximum length representable by MessagePack's 32-bit length prefixes (`2^32 - 1`).


## Trait implementations

<p class="ref-impls"><code id="msgpack-Eq_for_Entry">Eq for msgpack.Entry</code> <code id="msgpack-Eq_for_Error">Eq for msgpack.Error</code> <code id="msgpack-Eq_for_Event">Eq for msgpack.Event</code> <code id="msgpack-Eq_for_Ext">Eq for msgpack.Ext</code> <code id="msgpack-Eq_for_ExtRef">Eq for msgpack.ExtRef</code> <code id="msgpack-Eq_for_Fault">Eq for msgpack.Fault</code> <code id="msgpack-Eq_for_FeedResult">Eq for msgpack.FeedResult</code> <code id="msgpack-Eq_for_FramerOptions">Eq for msgpack.FramerOptions</code> <code id="msgpack-Eq_for_Kind">Eq for msgpack.Kind</code> <code id="msgpack-Eq_for_Marker">Eq for msgpack.Marker</code> <code id="msgpack-Eq_for_Node">Eq for msgpack.Node</code> <code id="msgpack-Eq_for_Options">Eq for msgpack.Options</code> <code id="msgpack-Eq_for_TapeNode">Eq for msgpack.TapeNode</code> <code id="msgpack-Eq_for_Timestamp">Eq for msgpack.Timestamp</code> <code id="msgpack-Eq_for_Value">Eq for msgpack.Value</code> <code id="msgpack-Eq_for_ValueSpan">Eq for msgpack.ValueSpan</code> <code id="msgpack-Hash_for_Timestamp">Hash for msgpack.Timestamp</code> <code id="msgpack-Ord_for_Timestamp">Ord for msgpack.Timestamp</code> <code id="msgpack-Show_for_Entry">Show for msgpack.Entry</code> <code id="msgpack-Show_for_Error">Show for msgpack.Error</code> <code id="msgpack-Show_for_Ext">Show for msgpack.Ext</code> <code id="msgpack-Show_for_Fault">Show for msgpack.Fault</code> <code id="msgpack-Show_for_FeedResult">Show for msgpack.FeedResult</code> <code id="msgpack-Show_for_FramerOptions">Show for msgpack.FramerOptions</code> <code id="msgpack-Show_for_Kind">Show for msgpack.Kind</code> <code id="msgpack-Show_for_Marker">Show for msgpack.Marker</code> <code id="msgpack-Show_for_Node">Show for msgpack.Node</code> <code id="msgpack-Show_for_Options">Show for msgpack.Options</code> <code id="msgpack-Show_for_Timestamp">Show for msgpack.Timestamp</code> <code id="msgpack-Show_for_Value">Show for msgpack.Value</code> <code id="msgpack-Show_for_ValueSpan">Show for msgpack.ValueSpan</code></p>


## Files

| File | Items |
|---|---|
| [pkg/msgpack/doc.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/doc.blood) | 38 |
| [pkg/msgpack/framer.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/framer.blood) | 13 |
| [pkg/msgpack/reader.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/reader.blood) | 43 |
| [pkg/msgpack/types.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/types.blood) | 77 |
| [pkg/msgpack/writer.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/msgpack/writer.blood) | 39 |

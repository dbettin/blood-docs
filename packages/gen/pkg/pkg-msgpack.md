---
title: msgpack
description: Early. MessagePack encoding and decoding. 210 public items.
---

```sh
blood pkg add msgpack
```

This page has the README from [pkg/msgpack](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/msgpack) at v0.0.21, then [every public item](#api). Its code samples are upstream's and weren't compiled for this site.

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
let id_node: msgpack.Node = d.get(d.root(), "id")?
assert d.as_uint64(id_node) == .Some(42u64)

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

Generated with `blood map` and `blood show` from blood 0.0.21. Parameters borrow unless the signature says `mut` or `move`.

| File | Items |
|---|---|
| [pkg/msgpack/doc.blood](#pkg-msgpack-doc-blood) | 38 |
| [pkg/msgpack/framer.blood](#pkg-msgpack-framer-blood) | 13 |
| [pkg/msgpack/reader.blood](#pkg-msgpack-reader-blood) | 43 |
| [pkg/msgpack/types.blood](#pkg-msgpack-types-blood) | 77 |
| [pkg/msgpack/writer.blood](#pkg-msgpack-writer-blood) | 39 |

## pkg/msgpack/doc.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="msgpack-ArrayIter"><a class="ref-name" href="#msgpack-ArrayIter">msgpack.ArrayIter</a></div>

```blood sig
pub struct ArrayIter
```

Zero-allocation, `Copy` forward cursor over an `Array` node's direct elements.

<div class="ref-item" id="msgpack-Doc"><a class="ref-name" href="#msgpack-Doc">msgpack.Doc</a></div>

```blood sig
pub struct Doc
```

Owned, strictly validated flat-tape MessagePack document.

<div class="ref-item" id="msgpack-MapIter"><a class="ref-name" href="#msgpack-MapIter">msgpack.MapIter</a></div>

```blood sig
pub struct MapIter
```

Zero-allocation, `Copy` forward cursor over a `Map` node's direct `(key, value)` pairs.

<div class="ref-item" id="msgpack-Node"><a class="ref-name" href="#msgpack-Node">msgpack.Node</a></div>

```blood sig
pub struct Node
```

Lightweight handle to a parsed node inside a `Doc` (4 bytes, `Copy`).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="msgpack-ArrayIter-next"><a class="ref-name" href="#msgpack-ArrayIter-next">msgpack.ArrayIter.next</a></div>

```blood sig
pub fn ArrayIter.next(mut it: ArrayIter) -> Option<Node>
```

Advances `it` to the next direct array element in O(1), skipping nested subtrees.

<div class="ref-item" id="msgpack-decode_doc"><a class="ref-name" href="#msgpack-decode_doc">msgpack.decode_doc</a></div>

```blood sig
pub fn decode_doc(data: [u8]) -> Doc fails { Error }
```

Convenience top-level wrapper for `Doc.decode`.

<div class="ref-item" id="msgpack-decode_doc_with"><a class="ref-name" href="#msgpack-decode_doc_with">msgpack.decode_doc_with</a></div>

```blood sig
pub fn decode_doc_with(data: [u8], options: Options) -> Doc fails { Error }
```

Convenience top-level wrapper for `Doc.decode_with`.

<div class="ref-item" id="msgpack-Doc-array_iter"><a class="ref-name" href="#msgpack-Doc-array_iter">msgpack.Doc.array_iter</a></div>

```blood sig
pub fn Doc.array_iter(d: Doc, array_node: Node) -> ArrayIter
```

Creates a forward cursor over `array_node`'s elements (empty if `array_node` is not an `Array`).

<div class="ref-item" id="msgpack-Doc-as_bin"><a class="ref-name" href="#msgpack-Doc-as_bin">msgpack.Doc.as_bin</a></div>

```blood sig
pub fn Doc.as_bin(d: Doc, node: Node) -> Option<[u8]>
```

Borrows the binary payload bytes of `node` without copying.

<div class="ref-item" id="msgpack-Doc-as_bool"><a class="ref-name" href="#msgpack-Doc-as_bool">msgpack.Doc.as_bool</a></div>

```blood sig
pub fn Doc.as_bool(d: Doc, node: Node) -> Option<bool>
```

Returns `bool` when `node` is a boolean.

<div class="ref-item" id="msgpack-Doc-as_ext"><a class="ref-name" href="#msgpack-Doc-as_ext">msgpack.Doc.as_ext</a></div>

```blood sig
pub fn Doc.as_ext(d: Doc, node: Node) -> Option<ExtRef>
```

Borrows the extension payload of `node` as an `ExtRef` without copying.

<div class="ref-item" id="msgpack-Doc-as_f32"><a class="ref-name" href="#msgpack-Doc-as_f32">msgpack.Doc.as_f32</a></div>

```blood sig
pub fn Doc.as_f32(d: Doc, node: Node) -> Option<f32>
```

Returns `f32` when `node` is a `float 32`.

<div class="ref-item" id="msgpack-Doc-as_f64"><a class="ref-name" href="#msgpack-Doc-as_f64">msgpack.Doc.as_f64</a></div>

```blood sig
pub fn Doc.as_f64(d: Doc, node: Node) -> Option<f64>
```

Returns `f64` when `node` is a `float 64` or `float 32` (widened losslessly).

<div class="ref-item" id="msgpack-Doc-as_int64"><a class="ref-name" href="#msgpack-Doc-as_int64">msgpack.Doc.as_int64</a></div>

```blood sig
pub fn Doc.as_int64(d: Doc, node: Node) -> Option<i64>
```

Returns exact `i64` when `node` is an integer fitting in `i64`.

<div class="ref-item" id="msgpack-Doc-as_str"><a class="ref-name" href="#msgpack-Doc-as_str">msgpack.Doc.as_str</a></div>

```blood sig
pub fn Doc.as_str(d: Doc, node: Node) -> Option<str>
```

Copies the string of `node` into an owned `str` (inline up to 23 bytes).

<div class="ref-item" id="msgpack-Doc-as_str_bytes"><a class="ref-name" href="#msgpack-Doc-as_str_bytes">msgpack.Doc.as_str_bytes</a></div>

```blood sig
pub fn Doc.as_str_bytes(d: Doc, node: Node) -> Option<[u8]>
```

Borrows the validated string bytes of `node` without copying or allocating.

<div class="ref-item" id="msgpack-Doc-as_timestamp"><a class="ref-name" href="#msgpack-Doc-as_timestamp">msgpack.Doc.as_timestamp</a></div>

```blood sig
pub fn Doc.as_timestamp(d: Doc, node: Node) -> Option<Timestamp>
```

Returns the validated `Timestamp` of `node`.

<div class="ref-item" id="msgpack-Doc-as_uint64"><a class="ref-name" href="#msgpack-Doc-as_uint64">msgpack.Doc.as_uint64</a></div>

```blood sig
pub fn Doc.as_uint64(d: Doc, node: Node) -> Option<u64>
```

Returns exact `u64` when `node` is a non-negative integer.

<div class="ref-item" id="msgpack-Doc-at"><a class="ref-name" href="#msgpack-Doc-at">msgpack.Doc.at</a></div>

```blood sig
pub fn Doc.at(d: Doc, array_node: Node, index: u64) -> Option<Node>
```

Returns element `index` of an `Array` node (O(index) with O(1) nested-subtree skips).

<div class="ref-item" id="msgpack-Doc-decode"><a class="ref-name" href="#msgpack-Doc-decode">msgpack.Doc.decode</a></div>

```blood sig
pub fn Doc.decode(data: [u8]) -> Doc fails { Error }
```

Decodes and validates one complete MessagePack document from `data` into an owned `Doc` using
`Options.standard()`. Rejects trailing bytes with `Fault.TrailingBytes`.

<div class="ref-item" id="msgpack-Doc-decode_bytes"><a class="ref-name" href="#msgpack-Doc-decode_bytes">msgpack.Doc.decode_bytes</a></div>

```blood sig
pub fn Doc.decode_bytes(move raw: std.bytes.Bytes) -> Doc fails { Error }
```

Takes ownership of `raw` without copying and parses it into a validated `Doc` using
`Options.standard()` (1 allocation for the flat node tape).

<div class="ref-item" id="msgpack-Doc-decode_bytes_with"><a class="ref-name" href="#msgpack-Doc-decode_bytes_with">msgpack.Doc.decode_bytes_with</a></div>

```blood sig
pub fn Doc.decode_bytes_with(move raw: std.bytes.Bytes, options: Options) -> Doc fails { Error }
```

Takes ownership of `raw` without copying and parses it into a validated `Doc` with `options`.

<div class="ref-item" id="msgpack-Doc-decode_into"><a class="ref-name" href="#msgpack-Doc-decode_into">msgpack.Doc.decode_into</a></div>

```blood sig
pub fn Doc.decode_into(data: [u8], mut doc: Doc, options: Options) fails { Error }
```

Decodes `data` into an existing `Doc`, reusing its internal buffers (0 allocations once warm).
On failure, `doc` is cleared.

<div class="ref-item" id="msgpack-Doc-decode_with"><a class="ref-name" href="#msgpack-Doc-decode_with">msgpack.Doc.decode_with</a></div>

```blood sig
pub fn Doc.decode_with(data: [u8], options: Options) -> Doc fails { Error }
```

Decodes and validates one complete MessagePack document from `data` into an owned `Doc` with
explicit `options`. Rejects trailing bytes with `Fault.TrailingBytes`.

<div class="ref-item" id="msgpack-Doc-entry_value"><a class="ref-name" href="#msgpack-Doc-entry_value">msgpack.Doc.entry_value</a></div>

```blood sig
pub fn Doc.entry_value(d: Doc, key_node: Node) -> Node
```

Returns the value node paired with a map's `key_node` in O(1).

<div class="ref-item" id="msgpack-Doc-first_child"><a class="ref-name" href="#msgpack-Doc-first_child">msgpack.Doc.first_child</a></div>

```blood sig
pub fn Doc.first_child(d: Doc, container: Node) -> Option<Node>
```

Returns the first child node of an `Array` or first key node of a `Map`, or `.None` if empty.

<div class="ref-item" id="msgpack-Doc-get"><a class="ref-name" href="#msgpack-Doc-get">msgpack.Doc.get</a></div>

```blood sig
pub fn Doc.get(d: Doc, map_node: Node, key: view str) -> Option<Node>
```

Looks up the first value matching string `key` in a `Map` node with zero heap allocations.

<div class="ref-item" id="msgpack-Doc-is_nil"><a class="ref-name" href="#msgpack-Doc-is_nil">msgpack.Doc.is_nil</a></div>

```blood sig
pub fn Doc.is_nil(d: Doc, node: Node) -> bool
```

True iff `node` is `nil`.

<div class="ref-item" id="msgpack-Doc-kind"><a class="ref-name" href="#msgpack-Doc-kind">msgpack.Doc.kind</a></div>

```blood sig
pub fn Doc.kind(d: Doc, node: Node) -> Kind
```

High-level `Kind` of `node`.

<div class="ref-item" id="msgpack-Doc-len"><a class="ref-name" href="#msgpack-Doc-len">msgpack.Doc.len</a></div>

```blood sig
pub fn Doc.len(d: Doc, node: Node) -> u64
```

Element count for `Array`, pair count for `Map`, byte length for `Str`/`Bin`/`Ext`, else `0`.

<div class="ref-item" id="msgpack-Doc-map_iter"><a class="ref-name" href="#msgpack-Doc-map_iter">msgpack.Doc.map_iter</a></div>

```blood sig
pub fn Doc.map_iter(d: Doc, map_node: Node) -> MapIter
```

Creates a forward cursor over `map_node`'s `(key, value)` pairs (empty if not a `Map`).

<div class="ref-item" id="msgpack-Doc-new"><a class="ref-name" href="#msgpack-Doc-new">msgpack.Doc.new</a></div>

```blood sig
pub fn Doc.new() -> Doc
```

Creates an empty `Doc` (no heap allocations) ready to be populated via `Doc.decode_into`.

<div class="ref-item" id="msgpack-Doc-next_sibling"><a class="ref-name" href="#msgpack-Doc-next_sibling">msgpack.Doc.next_sibling</a></div>

```blood sig
pub fn Doc.next_sibling(d: Doc, container: Node, child: Node) -> Option<Node>
```

Returns the next sibling after `child` within `container` in O(1), skipping nested subtrees.
Returns `.None` if `container` is not an `Array`/`Map` or `child` is not inside `container`.

<div class="ref-item" id="msgpack-Doc-node_count"><a class="ref-name" href="#msgpack-Doc-node_count">msgpack.Doc.node_count</a></div>

```blood sig
pub fn Doc.node_count(d: Doc) -> u64
```

Total parsed nodes in `d`.

<div class="ref-item" id="msgpack-Doc-raw_bytes"><a class="ref-name" href="#msgpack-Doc-raw_bytes">msgpack.Doc.raw_bytes</a></div>

```blood sig
pub fn Doc.raw_bytes(d: Doc) -> [u8]
```

Exact validated MessagePack wire bytes owned by `d`.

<div class="ref-item" id="msgpack-Doc-root"><a class="ref-name" href="#msgpack-Doc-root">msgpack.Doc.root</a></div>

```blood sig
pub fn Doc.root(d: Doc) -> Node
```

Root node of the document (`Node { idx: 0 }`).

<div class="ref-item" id="msgpack-Doc-to_value"><a class="ref-name" href="#msgpack-Doc-to_value">msgpack.Doc.to_value</a></div>

```blood sig
pub fn Doc.to_value(d: Doc, node: Node) -> Value
```

Materializes `node` (and its subtree) iteratively into an owned `Value`. When `d` was
decoded with `Options { validate_utf8: false, .. }`, invalid UTF-8 bytes in `Str` nodes are
replaced with `U+FFFD` (matching `std.text.from_utf8_lossy`); use `Doc.as_str` to reject
invalid UTF-8 as `.None` or `decode_value_with` to fail on invalid UTF-8.

<div class="ref-item" id="msgpack-MapIter-next"><a class="ref-name" href="#msgpack-MapIter-next">msgpack.MapIter.next</a></div>

```blood sig
pub fn MapIter.next(mut it: MapIter) -> Option<(Node, Node)>
```

Advances `it` to the next direct `(key, value)` pair in O(1), skipping nested subtrees.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="msgpack-Eq_for_Node">Eq for msgpack.Node</code> <code id="msgpack-Eq_for_TapeNode">Eq for msgpack.TapeNode</code> <code id="msgpack-Show_for_Node">Show for msgpack.Node</code></p>


## pkg/msgpack/framer.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="msgpack-Framer"><a class="ref-name" href="#msgpack-Framer">msgpack.Framer</a></div>

```blood sig
pub struct Framer { buf: std.bytes.Bytes, .. }
```

Incremental, resumable MessagePack value framer over arbitrary byte chunks.

<div class="ref-item" id="msgpack-FramerOptions"><a class="ref-name" href="#msgpack-FramerOptions">msgpack.FramerOptions</a></div>

```blood sig
pub struct FramerOptions { decode: Options, max_value_bytes: u64 }
```

Configuration for `Framer`.

- `decode: Options`: Decode/validation limits applied to every framed top-level value.
- `max_value_bytes: u64`: Hard cap on the total encoded byte length of any single top-level value. `0` inherits `decode.max_bytes`.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="msgpack-FeedResult"><a class="ref-name" href="#msgpack-FeedResult">msgpack.FeedResult</a></div>

```blood sig
pub enum FeedResult { Value { span: ValueSpan, consumed: u64 }, NeedMore, Invalid { at: u64, fault: Fault }, Eof }
```

Result of one `Framer.feed` or `Framer.finish` step.

- `Value { span: ValueSpan, consumed: u64 }`: One complete, validated MessagePack value at `span`. `consumed` is how many bytes of `chunk` were consumed; slice `chunk = chunk[consumed..]` to continue framing the rest.
- `NeedMore`: All bytes of `chunk` were consumed without completing a value; feed the next chunk or call `finish()` at end-of-stream.
- `Invalid { at: u64, fault: Fault }`: Stream rejected at total stream byte offset `at` with `fault`. Sticky until `reset()`.
- `Eof`: Clean end-of-stream (`finish()` with no partial value pending).

<div class="ref-item" id="msgpack-ValueSpan"><a class="ref-name" href="#msgpack-ValueSpan">msgpack.ValueSpan</a></div>

```blood sig
pub enum ValueSpan { Chunk { from: u64, to: u64 }, Buffered { len: u64 } }
```

Where a framed top-level MessagePack value's bytes live. Pass to `Framer.value(chunk, span)`
to borrow the zero-copy `[u8]` slice.

- `Chunk { r#from: u64, to: u64 }`: Complete value lay inside the `chunk` passed to `feed` at `chunk[from..to]`.
- `Buffered { len: u64 }`: Complete value spanned multiple chunks and is held in the framer's reusable carry buffer (`0..len`) until the next `feed`, `finish`, or `reset`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="msgpack-Framer-feed"><a class="ref-name" href="#msgpack-Framer-feed">msgpack.Framer.feed</a></div>

```blood sig
pub fn Framer.feed(mut f: Framer, chunk: [u8]) -> FeedResult
```

Feeds the next chunk of stream bytes. Call in a loop advancing `chunk = chunk[consumed..]`
while `FeedResult.Value` is returned; when `NeedMore` is returned, supply the next chunk or
call `finish()` at EOF.

<div class="ref-item" id="msgpack-Framer-finish"><a class="ref-name" href="#msgpack-Framer-finish">msgpack.Framer.finish</a></div>

```blood sig
pub fn Framer.finish(mut f: Framer) -> FeedResult
```

Signals end-of-stream. Returns `FeedResult.Eof` when no partial value is pending, or
`FeedResult.Invalid` with `Fault.UnexpectedEof` if a value was truncated mid-stream.

<div class="ref-item" id="msgpack-Framer-new"><a class="ref-name" href="#msgpack-Framer-new">msgpack.Framer.new</a></div>

```blood sig
pub fn Framer.new() -> Framer
```

Creates a `Framer` with `FramerOptions.standard()`.

<div class="ref-item" id="msgpack-Framer-pending_bytes"><a class="ref-name" href="#msgpack-Framer-pending_bytes">msgpack.Framer.pending_bytes</a></div>

```blood sig
pub fn Framer.pending_bytes(f: Framer) -> u64
```

Number of buffered bytes belonging to an in-flight value spanning chunks.

<div class="ref-item" id="msgpack-Framer-reset"><a class="ref-name" href="#msgpack-Framer-reset">msgpack.Framer.reset</a></div>

```blood sig
pub fn Framer.reset(mut f: Framer)
```

Resets `f` to a clean top-level state (clearing any sticky error and partial value) while
preserving its internal carry-buffer allocation.

<div class="ref-item" id="msgpack-Framer-stream_offset"><a class="ref-name" href="#msgpack-Framer-stream_offset">msgpack.Framer.stream_offset</a></div>

```blood sig
pub fn Framer.stream_offset(f: Framer) -> u64
```

Total stream bytes consumed so far.

<div class="ref-item" id="msgpack-Framer-value"><a class="ref-name" href="#msgpack-Framer-value">msgpack.Framer.value</a></div>

```blood sig
pub fn Framer.value(f: Framer, chunk: [u8], span: ValueSpan) -> [u8]
```

Borrows the framed value's bytes corresponding to `span` returned by the most recent `feed`.

<div class="ref-item" id="msgpack-Framer-with_options"><a class="ref-name" href="#msgpack-Framer-with_options">msgpack.Framer.with_options</a></div>

```blood sig
pub fn Framer.with_options(options: FramerOptions) -> Framer
```

Creates a `Framer` with explicit `options`.

<div class="ref-item" id="msgpack-FramerOptions-standard"><a class="ref-name" href="#msgpack-FramerOptions-standard">msgpack.FramerOptions.standard</a></div>

```blood sig
pub fn FramerOptions.standard() -> FramerOptions
```

Standard `FramerOptions` using `Options.standard()`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="msgpack-Eq_for_FeedResult">Eq for msgpack.FeedResult</code> <code id="msgpack-Eq_for_FramerOptions">Eq for msgpack.FramerOptions</code> <code id="msgpack-Eq_for_ValueSpan">Eq for msgpack.ValueSpan</code> <code id="msgpack-Show_for_FeedResult">Show for msgpack.FeedResult</code> <code id="msgpack-Show_for_FramerOptions">Show for msgpack.FramerOptions</code> <code id="msgpack-Show_for_ValueSpan">Show for msgpack.ValueSpan</code></p>


## pkg/msgpack/reader.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="msgpack-Reader"><a class="ref-name" href="#msgpack-Reader">msgpack.Reader</a></div>

```blood sig
pub struct Reader
```

Bounded, zero-copy MessagePack cursor over a borrowed `[u8]` slice (64 bytes, single cache line).

`Reader` is `Copy`: saving a copy bookmarks the current position and element count.
Supports typed reads, zero-copy pull events (`next_event`), iterative zero-allocation skipping
and validation (`skip_value`, `read_raw_value`), multi-value streams, and owned `Value`
decoding (`read_value`).

<p class="ref-kind">Enums</p>

<div class="ref-item" id="msgpack-Event"><a class="ref-name" href="#msgpack-Event">msgpack.Event</a></div>

```blood sig
pub enum Event { Nil, Bool (bool), Int (i64), Uint (u64), F32 (f32), F64 (f64), Str ([u8]), Bin ([u8]), Array (u32), Map (u32), Ext (ExtRef), Timestamp (Timestamp) }
```

Zero-copy pull event yielded by `Reader.next_event`.

`Str`, `Bin`, and `Ext` borrow directly from the underlying input slice with zero allocations.
`Array(len)` and `Map(len)` announce the container header; callers then read `len` elements or
`len` key-value pairs respectively.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="msgpack-decode_value"><a class="ref-name" href="#msgpack-decode_value">msgpack.decode_value</a></div>

```blood sig
pub fn decode_value(data: [u8]) -> Value fails { Error }
```

Decodes exactly one MessagePack `Value` from `data` using `Options.standard()`.
Rejects trailing bytes with `Fault.TrailingBytes`.

<div class="ref-item" id="msgpack-decode_value_with"><a class="ref-name" href="#msgpack-decode_value_with">msgpack.decode_value_with</a></div>

```blood sig
pub fn decode_value_with(data: [u8], options: Options) -> Value fails { Error }
```

Decodes exactly one MessagePack `Value` from `data` with explicit `options`.
Rejects trailing bytes with `Fault.TrailingBytes`.

<div class="ref-item" id="msgpack-Reader-elements_read"><a class="ref-name" href="#msgpack-Reader-elements_read">msgpack.Reader.elements_read</a></div>

```blood sig
pub fn Reader.elements_read(r: Reader) -> u64
```

Total items decoded or skipped by this reader so far.

<div class="ref-item" id="msgpack-Reader-expect_end"><a class="ref-name" href="#msgpack-Reader-expect_end">msgpack.Reader.expect_end</a></div>

```blood sig
pub fn Reader.expect_end(r: Reader) fails { Error }
```

Verifies that no unconsumed bytes remain. Fails `Fault.TrailingBytes` otherwise.

<div class="ref-item" id="msgpack-Reader-is_empty"><a class="ref-name" href="#msgpack-Reader-is_empty">msgpack.Reader.is_empty</a></div>

```blood sig
pub fn Reader.is_empty(r: Reader) -> bool
```

True iff all input bytes have been consumed.

<div class="ref-item" id="msgpack-Reader-new"><a class="ref-name" href="#msgpack-Reader-new">msgpack.Reader.new</a></div>

```blood sig
pub fn Reader.new(src: [u8]) -> Reader fails { Error }
```

Creates a `Reader` over `src` with `Options.standard()`.

<div class="ref-item" id="msgpack-Reader-next_event"><a class="ref-name" href="#msgpack-Reader-next_event">msgpack.Reader.next_event</a></div>

```blood sig
pub fn Reader.next_event(mut r: Reader) -> Event fails { Error }
```

Pulls the next zero-copy `Event` from `r`.

Enforces all configured length, element, UTF-8, and timestamp bounds. Performs zero heap
allocations.

<div class="ref-item" id="msgpack-Reader-peek_byte"><a class="ref-name" href="#msgpack-Reader-peek_byte">msgpack.Reader.peek_byte</a></div>

```blood sig
pub fn Reader.peek_byte(r: Reader) -> u8 fails { Error }
```

Peeks the next format byte without advancing `r`.

<div class="ref-item" id="msgpack-Reader-peek_kind"><a class="ref-name" href="#msgpack-Reader-peek_kind">msgpack.Reader.peek_kind</a></div>

```blood sig
pub fn Reader.peek_kind(r: Reader) -> Kind fails { Error }
```

Peeks the high-level `Kind` of the next value without advancing `r`.
When `options.decode_timestamps` is true and the next header is extension type `-1`, returns
`Kind.Timestamp`.

<div class="ref-item" id="msgpack-Reader-peek_marker"><a class="ref-name" href="#msgpack-Reader-peek_marker">msgpack.Reader.peek_marker</a></div>

```blood sig
pub fn Reader.peek_marker(r: Reader) -> Marker fails { Error }
```

Peeks the next `Marker` without advancing `r`. Fails `InvalidFormat` on `0xc1`.

<div class="ref-item" id="msgpack-Reader-pos"><a class="ref-name" href="#msgpack-Reader-pos">msgpack.Reader.pos</a></div>

```blood sig
pub fn Reader.pos(r: Reader) -> u64
```

Current byte offset in the input slice.

<div class="ref-item" id="msgpack-Reader-read_array_len"><a class="ref-name" href="#msgpack-Reader-read_array_len">msgpack.Reader.read_array_len</a></div>

```blood sig
pub fn Reader.read_array_len(mut r: Reader) -> u32 fails { Error }
```

Reads an array header (`fixarray`, `array 16`, or `array 32`) and returns its element count.
Enforces `Options.max_array_len` and rejects impossible counts exceeding remaining input bytes.

<div class="ref-item" id="msgpack-Reader-read_bin"><a class="ref-name" href="#msgpack-Reader-read_bin">msgpack.Reader.read_bin</a></div>

```blood sig
pub fn Reader.read_bin(mut r: Reader) -> [u8] fails { Error }
```

Reads a MessagePack binary payload as a zero-copy `[u8]` slice (`bin 8/16/32`).

<div class="ref-item" id="msgpack-Reader-read_bin_owned"><a class="ref-name" href="#msgpack-Reader-read_bin_owned">msgpack.Reader.read_bin_owned</a></div>

```blood sig
pub fn Reader.read_bin_owned(mut r: Reader) -> Vec<u8> fails { Error }
```

Reads a MessagePack binary payload into an owned `Vec<u8>`.

<div class="ref-item" id="msgpack-Reader-read_bool"><a class="ref-name" href="#msgpack-Reader-read_bool">msgpack.Reader.read_bool</a></div>

```blood sig
pub fn Reader.read_bool(mut r: Reader) -> bool fails { Error }
```

Reads `bool` (`0xc2` false or `0xc3` true).

<div class="ref-item" id="msgpack-Reader-read_ext"><a class="ref-name" href="#msgpack-Reader-read_ext">msgpack.Reader.read_ext</a></div>

```blood sig
pub fn Reader.read_ext(mut r: Reader) -> ExtRef fails { Error }
```

Reads a complete extension as a zero-copy `ExtRef` (does not special-case `-1`).

<div class="ref-item" id="msgpack-Reader-read_ext_owned"><a class="ref-name" href="#msgpack-Reader-read_ext_owned">msgpack.Reader.read_ext_owned</a></div>

```blood sig
pub fn Reader.read_ext_owned(mut r: Reader) -> Ext fails { Error }
```

Reads a complete extension into an owned `Ext`.

<div class="ref-item" id="msgpack-Reader-read_f32"><a class="ref-name" href="#msgpack-Reader-read_f32">msgpack.Reader.read_f32</a></div>

```blood sig
pub fn Reader.read_f32(mut r: Reader) -> f32 fails { Error }
```

Reads a `float 32` (`0xca`).

<div class="ref-item" id="msgpack-Reader-read_f64"><a class="ref-name" href="#msgpack-Reader-read_f64">msgpack.Reader.read_f64</a></div>

```blood sig
pub fn Reader.read_f64(mut r: Reader) -> f64 fails { Error }
```

Reads a `float 64` (`0xcb`).

<div class="ref-item" id="msgpack-Reader-read_float"><a class="ref-name" href="#msgpack-Reader-read_float">msgpack.Reader.read_float</a></div>

```blood sig
pub fn Reader.read_float(mut r: Reader) -> f64 fails { Error }
```

Reads either `float 32` (widened losslessly) or `float 64`.

<div class="ref-item" id="msgpack-Reader-read_int16"><a class="ref-name" href="#msgpack-Reader-read_int16">msgpack.Reader.read_int16</a></div>

```blood sig
pub fn Reader.read_int16(mut r: Reader) -> i16 fails { Error }
```

Reads an integer fitting in `i16`.

<div class="ref-item" id="msgpack-Reader-read_int32"><a class="ref-name" href="#msgpack-Reader-read_int32">msgpack.Reader.read_int32</a></div>

```blood sig
pub fn Reader.read_int32(mut r: Reader) -> i32 fails { Error }
```

Reads an integer fitting in `i32`.

<div class="ref-item" id="msgpack-Reader-read_int64"><a class="ref-name" href="#msgpack-Reader-read_int64">msgpack.Reader.read_int64</a></div>

```blood sig
pub fn Reader.read_int64(mut r: Reader) -> i64 fails { Error }
```

Reads any MessagePack integer that fits in `i64` (`i64.MIN..=i64.MAX`).
Accepts positive/negative fixint, `int 8/16/32/64`, and in-range `uint 8/16/32/64`.

<div class="ref-item" id="msgpack-Reader-read_int8"><a class="ref-name" href="#msgpack-Reader-read_int8">msgpack.Reader.read_int8</a></div>

```blood sig
pub fn Reader.read_int8(mut r: Reader) -> i8 fails { Error }
```

Reads an integer fitting in `i8`.

<div class="ref-item" id="msgpack-Reader-read_map_len"><a class="ref-name" href="#msgpack-Reader-read_map_len">msgpack.Reader.read_map_len</a></div>

```blood sig
pub fn Reader.read_map_len(mut r: Reader) -> u32 fails { Error }
```

Reads a map header (`fixmap`, `map 16`, or `map 32`) and returns its key-value pair count.
Enforces `Options.max_map_len` and rejects impossible counts exceeding `remaining / 2`.

<div class="ref-item" id="msgpack-Reader-read_nil"><a class="ref-name" href="#msgpack-Reader-read_nil">msgpack.Reader.read_nil</a></div>

```blood sig
pub fn Reader.read_nil(mut r: Reader) fails { Error }
```

Reads `nil` (`0xc0`).

<div class="ref-item" id="msgpack-Reader-read_raw_value"><a class="ref-name" href="#msgpack-Reader-read_raw_value">msgpack.Reader.read_raw_value</a></div>

```blood sig
pub fn Reader.read_raw_value(mut r: Reader) -> [u8] fails { Error }
```

Validates and returns the exact zero-copy byte slice of the next complete MessagePack value.

<div class="ref-item" id="msgpack-Reader-read_str"><a class="ref-name" href="#msgpack-Reader-read_str">msgpack.Reader.read_str</a></div>

```blood sig
pub fn Reader.read_str(mut r: Reader) -> str fails { Error }
```

Reads a MessagePack string into an owned `str` (inline up to 23 bytes; always UTF-8 validated).

<div class="ref-item" id="msgpack-Reader-read_str_bytes"><a class="ref-name" href="#msgpack-Reader-read_str_bytes">msgpack.Reader.read_str_bytes</a></div>

```blood sig
pub fn Reader.read_str_bytes(mut r: Reader) -> [u8] fails { Error }
```

Reads a MessagePack string as a zero-copy `[u8]` slice.
Enforces `Options.max_string_bytes` and, when `Options.validate_utf8` is true, validates UTF-8
without allocating (branchless SWAR ASCII fast path for `fixstr`, full SIMD fallback otherwise).

<div class="ref-item" id="msgpack-Reader-read_timestamp"><a class="ref-name" href="#msgpack-Reader-read_timestamp">msgpack.Reader.read_timestamp</a></div>

```blood sig
pub fn Reader.read_timestamp(mut r: Reader) -> Timestamp fails { Error }
```

Reads and validates a MessagePack Timestamp (extension type `-1`, length 4, 8, or 12 bytes).

<div class="ref-item" id="msgpack-Reader-read_uint16"><a class="ref-name" href="#msgpack-Reader-read_uint16">msgpack.Reader.read_uint16</a></div>

```blood sig
pub fn Reader.read_uint16(mut r: Reader) -> u16 fails { Error }
```

Reads an integer fitting in `u16`.

<div class="ref-item" id="msgpack-Reader-read_uint32"><a class="ref-name" href="#msgpack-Reader-read_uint32">msgpack.Reader.read_uint32</a></div>

```blood sig
pub fn Reader.read_uint32(mut r: Reader) -> u32 fails { Error }
```

Reads an integer fitting in `u32`.

<div class="ref-item" id="msgpack-Reader-read_uint64"><a class="ref-name" href="#msgpack-Reader-read_uint64">msgpack.Reader.read_uint64</a></div>

```blood sig
pub fn Reader.read_uint64(mut r: Reader) -> u64 fails { Error }
```

Reads any MessagePack integer that fits in `u64` (`0..=u64.MAX`).
Accepts positive fixint, `uint 8/16/32/64`, and non-negative `int 8/16/32/64`.

<div class="ref-item" id="msgpack-Reader-read_uint8"><a class="ref-name" href="#msgpack-Reader-read_uint8">msgpack.Reader.read_uint8</a></div>

```blood sig
pub fn Reader.read_uint8(mut r: Reader) -> u8 fails { Error }
```

Reads an integer fitting in `u8`.

<div class="ref-item" id="msgpack-Reader-read_value"><a class="ref-name" href="#msgpack-Reader-read_value">msgpack.Reader.read_value</a></div>

```blood sig
pub fn Reader.read_value(mut r: Reader) -> Value fails { Error }
```

Decodes one complete dynamic `Value` from `r`, advancing `r` past the value (allowing
subsequent values in a concatenated stream).

<div class="ref-item" id="msgpack-Reader-remaining"><a class="ref-name" href="#msgpack-Reader-remaining">msgpack.Reader.remaining</a></div>

```blood sig
pub fn Reader.remaining(r: Reader) -> u64
```

Unconsumed bytes remaining in the input slice.

<div class="ref-item" id="msgpack-Reader-rest"><a class="ref-name" href="#msgpack-Reader-rest">msgpack.Reader.rest</a></div>

```blood sig
pub fn Reader.rest(r: Reader) -> [u8]
```

Unconsumed suffix of the input slice.

<div class="ref-item" id="msgpack-Reader-skip_value"><a class="ref-name" href="#msgpack-Reader-skip_value">msgpack.Reader.skip_value</a></div>

```blood sig
pub fn Reader.skip_value(mut r: Reader) fails { Error }
```

Iteratively validates and skips one complete MessagePack value (including nested arrays and
maps). Zero heap allocations up to nesting depth 128; uses a compact 16-slot stack frame on
typical depths (`<= 16`) and transitions seamlessly to a 128-slot stack (then `Vec`) if deeper.

<div class="ref-item" id="msgpack-Reader-with_options"><a class="ref-name" href="#msgpack-Reader-with_options">msgpack.Reader.with_options</a></div>

```blood sig
pub fn Reader.with_options(src: [u8], options: Options) -> Reader fails { Error }
```

Creates a `Reader` over `src` with explicit `options`. Fails `InputTooLarge` if `src.len > options.max_bytes`.

<div class="ref-item" id="msgpack-validate"><a class="ref-name" href="#msgpack-validate">msgpack.validate</a></div>

```blood sig
pub fn validate(data: [u8]) fails { Error }
```

Validates that `data` contains exactly one well-formed MessagePack value under
`Options.standard()`, with zero heap allocations up to nesting depth 128.

<div class="ref-item" id="msgpack-validate_with"><a class="ref-name" href="#msgpack-validate_with">msgpack.validate_with</a></div>

```blood sig
pub fn validate_with(data: [u8], options: Options) fails { Error }
```

Validates that `data` contains exactly one well-formed MessagePack value under `options`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="msgpack-Eq_for_Event">Eq for msgpack.Event</code></p>


## pkg/msgpack/types.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="msgpack-Entry"><a class="ref-name" href="#msgpack-Entry">msgpack.Entry</a></div>

```blood sig
pub struct Entry { key: Value, value: Value }
```

One key-value pair inside `Value.Map`. MessagePack permits any value type as a map key, and
`Vec<Entry>` preserves wire order without hashing overhead.

<div class="ref-item" id="msgpack-Error"><a class="ref-name" href="#msgpack-Error">msgpack.Error</a></div>

```blood sig
pub struct Error { at: u64, fault: Fault }
```

Structured MessagePack error with absolute byte offset in the input (or `0` for encode/constructor errors).

<div class="ref-item" id="msgpack-Ext"><a class="ref-name" href="#msgpack-Ext">msgpack.Ext</a></div>

```blood sig
pub struct Ext { kind: i8, data: std.Vec<u8> }
```

Owned MessagePack extension value (`kind` in `-128..=127` plus payload bytes).

<div class="ref-item" id="msgpack-ExtRef"><a class="ref-name" href="#msgpack-ExtRef">msgpack.ExtRef</a></div>

```blood sig
pub struct ExtRef { kind: i8, data: [u8] }
```

Zero-copy borrowed extension payload yielded by `Reader.read_ext` and `Reader.next_event`.

<div class="ref-item" id="msgpack-Options"><a class="ref-name" href="#msgpack-Options">msgpack.Options</a></div>

```blood sig
pub struct Options { max_bytes: u64, max_elements: u32, max_depth: u32, max_array_len: u32, max_map_len: u32, max_string_bytes: u32, max_binary_bytes: u32, max_ext_bytes: u32, validate_utf8: bool, decode_timestamps: bool }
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
- `decode_timestamps: bool`: Decode extension type `-1` as a validated `Timestamp` (default `true`). When `false`, extension `-1` is surfaced as a raw `Ext` without timestamp validation.

<div class="ref-item" id="msgpack-Timestamp"><a class="ref-name" href="#msgpack-Timestamp">msgpack.Timestamp</a></div>

```blood sig
pub struct Timestamp
```

Validated MessagePack Timestamp (extension type `-1`): signed whole seconds since the Unix
epoch plus `nanoseconds` in `0..=999_999_999`.

For timestamps before 1970-01-01T00:00:00Z, `seconds` is negative and `nanoseconds` remains
non-negative (for example `-0.5s` is `seconds = -1, nanoseconds = 500_000_000`).

<p class="ref-kind">Enums</p>

<div class="ref-item" id="msgpack-Fault"><a class="ref-name" href="#msgpack-Fault">msgpack.Fault</a></div>

```blood sig
pub enum Fault { UnexpectedEof, InvalidFormat { byte: u8 }, TypeMismatch { want: Kind, got: Kind }, IntOverflow, InvalidUtf8, InvalidTimestamp, TrailingBytes { remaining: u64 }, InputTooLarge { size: u64, max: u64 }, DepthLimit { max: u64 }, ElementLimit { max: u64 }, ArrayLimit { len: u64, max: u64 }, MapLimit { len: u64, max: u64 }, StringLimit { len: u64, max: u64 }, BinaryLimit { len: u64, max: u64 }, ExtLimit { len: u64, max: u64 }, LengthOverflow { len: u64 } }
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

<div class="ref-item" id="msgpack-Kind"><a class="ref-name" href="#msgpack-Kind">msgpack.Kind</a></div>

```blood sig
pub enum Kind { Nil, Bool, Int, Uint, F32, F64, Str, Bin, Array, Map, Ext, Timestamp }
```

High-level MessagePack value kind shared across `Value`, `Reader`, and `Event`.

<div class="ref-item" id="msgpack-Marker"><a class="ref-name" href="#msgpack-Marker">msgpack.Marker</a></div>

```blood sig
pub enum Marker { FixPos (u8), FixNeg (i8), Nil, False, True, Bin8, Bin16, Bin32, Ext8, Ext16, Ext32, F32, F64, U8, U16, U32, U64, I8, I16, I32, I64, FixExt1, FixExt2, FixExt4, FixExt8, FixExt16, FixStr (u8), Str8, Str16, Str32, FixArray (u8), Array16, Array32, FixMap (u8), Map16, Map32 }
```

Exact MessagePack wire-format marker decoded from the leading byte.

<div class="ref-item" id="msgpack-Value"><a class="ref-name" href="#msgpack-Value">msgpack.Value</a></div>

```blood sig
pub enum Value { Nil, Bool (bool), Int (i64), Uint (u64), F32 (f32), F64 (f64), Str (str), Bin (std.Vec<u8>), Array (std.Vec<msgpack.Value>), Map (std.Vec<Entry>), Ext (Ext), Timestamp (Timestamp) }
```

Owned dynamic MessagePack value tree.

Decoded integers are canonicalized: non-negative integers decode to `Value.Uint(u64)` and
strictly negative integers decode to `Value.Int(i64)` so logically equal integers compare equal
regardless of which integer wire format carried them.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="msgpack-DEFAULT_MAX_DEPTH"><a class="ref-name" href="#msgpack-DEFAULT_MAX_DEPTH">msgpack.DEFAULT_MAX_DEPTH</a></div>

```blood sig
pub const DEFAULT_MAX_DEPTH: u32
```

Default container nesting depth limit.

<div class="ref-item" id="msgpack-EXT_TYPE_TIMESTAMP"><a class="ref-name" href="#msgpack-EXT_TYPE_TIMESTAMP">msgpack.EXT_TYPE_TIMESTAMP</a></div>

```blood sig
pub const EXT_TYPE_TIMESTAMP: i8
```

Predefined MessagePack extension type reserved for Timestamp.

<div class="ref-item" id="msgpack-FMT_ARRAY16"><a class="ref-name" href="#msgpack-FMT_ARRAY16">msgpack.FMT_ARRAY16</a></div>

```blood sig
pub const FMT_ARRAY16: u8
```

<div class="ref-item" id="msgpack-FMT_ARRAY32"><a class="ref-name" href="#msgpack-FMT_ARRAY32">msgpack.FMT_ARRAY32</a></div>

```blood sig
pub const FMT_ARRAY32: u8
```

<div class="ref-item" id="msgpack-FMT_BIN16"><a class="ref-name" href="#msgpack-FMT_BIN16">msgpack.FMT_BIN16</a></div>

```blood sig
pub const FMT_BIN16: u8
```

<div class="ref-item" id="msgpack-FMT_BIN32"><a class="ref-name" href="#msgpack-FMT_BIN32">msgpack.FMT_BIN32</a></div>

```blood sig
pub const FMT_BIN32: u8
```

<div class="ref-item" id="msgpack-FMT_BIN8"><a class="ref-name" href="#msgpack-FMT_BIN8">msgpack.FMT_BIN8</a></div>

```blood sig
pub const FMT_BIN8: u8
```

<div class="ref-item" id="msgpack-FMT_EXT16"><a class="ref-name" href="#msgpack-FMT_EXT16">msgpack.FMT_EXT16</a></div>

```blood sig
pub const FMT_EXT16: u8
```

<div class="ref-item" id="msgpack-FMT_EXT32"><a class="ref-name" href="#msgpack-FMT_EXT32">msgpack.FMT_EXT32</a></div>

```blood sig
pub const FMT_EXT32: u8
```

<div class="ref-item" id="msgpack-FMT_EXT8"><a class="ref-name" href="#msgpack-FMT_EXT8">msgpack.FMT_EXT8</a></div>

```blood sig
pub const FMT_EXT8: u8
```

<div class="ref-item" id="msgpack-FMT_F32"><a class="ref-name" href="#msgpack-FMT_F32">msgpack.FMT_F32</a></div>

```blood sig
pub const FMT_F32: u8
```

<div class="ref-item" id="msgpack-FMT_F64"><a class="ref-name" href="#msgpack-FMT_F64">msgpack.FMT_F64</a></div>

```blood sig
pub const FMT_F64: u8
```

<div class="ref-item" id="msgpack-FMT_FALSE"><a class="ref-name" href="#msgpack-FMT_FALSE">msgpack.FMT_FALSE</a></div>

```blood sig
pub const FMT_FALSE: u8
```

<div class="ref-item" id="msgpack-FMT_FIXEXT1"><a class="ref-name" href="#msgpack-FMT_FIXEXT1">msgpack.FMT_FIXEXT1</a></div>

```blood sig
pub const FMT_FIXEXT1: u8
```

<div class="ref-item" id="msgpack-FMT_FIXEXT16"><a class="ref-name" href="#msgpack-FMT_FIXEXT16">msgpack.FMT_FIXEXT16</a></div>

```blood sig
pub const FMT_FIXEXT16: u8
```

<div class="ref-item" id="msgpack-FMT_FIXEXT2"><a class="ref-name" href="#msgpack-FMT_FIXEXT2">msgpack.FMT_FIXEXT2</a></div>

```blood sig
pub const FMT_FIXEXT2: u8
```

<div class="ref-item" id="msgpack-FMT_FIXEXT4"><a class="ref-name" href="#msgpack-FMT_FIXEXT4">msgpack.FMT_FIXEXT4</a></div>

```blood sig
pub const FMT_FIXEXT4: u8
```

<div class="ref-item" id="msgpack-FMT_FIXEXT8"><a class="ref-name" href="#msgpack-FMT_FIXEXT8">msgpack.FMT_FIXEXT8</a></div>

```blood sig
pub const FMT_FIXEXT8: u8
```

<div class="ref-item" id="msgpack-FMT_I16"><a class="ref-name" href="#msgpack-FMT_I16">msgpack.FMT_I16</a></div>

```blood sig
pub const FMT_I16: u8
```

<div class="ref-item" id="msgpack-FMT_I32"><a class="ref-name" href="#msgpack-FMT_I32">msgpack.FMT_I32</a></div>

```blood sig
pub const FMT_I32: u8
```

<div class="ref-item" id="msgpack-FMT_I64"><a class="ref-name" href="#msgpack-FMT_I64">msgpack.FMT_I64</a></div>

```blood sig
pub const FMT_I64: u8
```

<div class="ref-item" id="msgpack-FMT_I8"><a class="ref-name" href="#msgpack-FMT_I8">msgpack.FMT_I8</a></div>

```blood sig
pub const FMT_I8: u8
```

<div class="ref-item" id="msgpack-FMT_MAP16"><a class="ref-name" href="#msgpack-FMT_MAP16">msgpack.FMT_MAP16</a></div>

```blood sig
pub const FMT_MAP16: u8
```

<div class="ref-item" id="msgpack-FMT_MAP32"><a class="ref-name" href="#msgpack-FMT_MAP32">msgpack.FMT_MAP32</a></div>

```blood sig
pub const FMT_MAP32: u8
```

<div class="ref-item" id="msgpack-FMT_NIL"><a class="ref-name" href="#msgpack-FMT_NIL">msgpack.FMT_NIL</a></div>

```blood sig
pub const FMT_NIL: u8
```

Format byte constants defined by the MessagePack specification.

<div class="ref-item" id="msgpack-FMT_STR16"><a class="ref-name" href="#msgpack-FMT_STR16">msgpack.FMT_STR16</a></div>

```blood sig
pub const FMT_STR16: u8
```

<div class="ref-item" id="msgpack-FMT_STR32"><a class="ref-name" href="#msgpack-FMT_STR32">msgpack.FMT_STR32</a></div>

```blood sig
pub const FMT_STR32: u8
```

<div class="ref-item" id="msgpack-FMT_STR8"><a class="ref-name" href="#msgpack-FMT_STR8">msgpack.FMT_STR8</a></div>

```blood sig
pub const FMT_STR8: u8
```

<div class="ref-item" id="msgpack-FMT_TRUE"><a class="ref-name" href="#msgpack-FMT_TRUE">msgpack.FMT_TRUE</a></div>

```blood sig
pub const FMT_TRUE: u8
```

<div class="ref-item" id="msgpack-FMT_U16"><a class="ref-name" href="#msgpack-FMT_U16">msgpack.FMT_U16</a></div>

```blood sig
pub const FMT_U16: u8
```

<div class="ref-item" id="msgpack-FMT_U32"><a class="ref-name" href="#msgpack-FMT_U32">msgpack.FMT_U32</a></div>

```blood sig
pub const FMT_U32: u8
```

<div class="ref-item" id="msgpack-FMT_U64"><a class="ref-name" href="#msgpack-FMT_U64">msgpack.FMT_U64</a></div>

```blood sig
pub const FMT_U64: u8
```

<div class="ref-item" id="msgpack-FMT_U8"><a class="ref-name" href="#msgpack-FMT_U8">msgpack.FMT_U8</a></div>

```blood sig
pub const FMT_U8: u8
```

<div class="ref-item" id="msgpack-FMT_UNUSED"><a class="ref-name" href="#msgpack-FMT_UNUSED">msgpack.FMT_UNUSED</a></div>

```blood sig
pub const FMT_UNUSED: u8
```

<div class="ref-item" id="msgpack-MAX_TIMESTAMP_NANOS"><a class="ref-name" href="#msgpack-MAX_TIMESTAMP_NANOS">msgpack.MAX_TIMESTAMP_NANOS</a></div>

```blood sig
pub const MAX_TIMESTAMP_NANOS: u32
```

Maximum valid nanoseconds component in a MessagePack Timestamp (`0..=999_999_999`).

<div class="ref-item" id="msgpack-MAX_WIRE_LEN"><a class="ref-name" href="#msgpack-MAX_WIRE_LEN">msgpack.MAX_WIRE_LEN</a></div>

```blood sig
pub const MAX_WIRE_LEN: u64
```

Maximum length representable by MessagePack's 32-bit length prefixes (`2^32 - 1`).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="msgpack-Ext-as_timestamp"><a class="ref-name" href="#msgpack-Ext-as_timestamp">msgpack.Ext.as_timestamp</a></div>

```blood sig
pub fn Ext.as_timestamp(e: Ext) -> Timestamp fails { Error }
```

Interprets `e` as a MessagePack Timestamp when `e.kind == -1`.

<div class="ref-item" id="msgpack-Ext-from_slice"><a class="ref-name" href="#msgpack-Ext-from_slice">msgpack.Ext.from_slice</a></div>

```blood sig
pub fn Ext.from_slice(kind: i8, data: [u8]) -> Ext
```

Builds an owned `Ext` by copying `data`.

<div class="ref-item" id="msgpack-Ext-new"><a class="ref-name" href="#msgpack-Ext-new">msgpack.Ext.new</a></div>

```blood sig
pub fn Ext.new(kind: i8, move data: Vec<u8>) -> Ext
```

Builds an owned `Ext` from a type code and byte vector without copying.

<div class="ref-item" id="msgpack-Ext-view_of"><a class="ref-name" href="#msgpack-Ext-view_of">msgpack.Ext.view_of</a></div>

```blood sig
pub fn Ext.view_of(e: Ext) -> [u8]
```

Borrows the extension payload bytes without copying.

<div class="ref-item" id="msgpack-ExtRef-as_timestamp"><a class="ref-name" href="#msgpack-ExtRef-as_timestamp">msgpack.ExtRef.as_timestamp</a></div>

```blood sig
pub fn ExtRef.as_timestamp(e: ExtRef) -> Timestamp fails { Error }
```

Interprets `e` as a MessagePack Timestamp when `e.kind == -1`.

<div class="ref-item" id="msgpack-Marker-from_byte"><a class="ref-name" href="#msgpack-Marker-from_byte">msgpack.Marker.from_byte</a></div>

```blood sig
pub fn Marker.from_byte(b: u8) -> Option<Marker>
```

Classifies a single MessagePack format byte. Returns `.None` only for the reserved `0xc1` byte.

<div class="ref-item" id="msgpack-Options-standard"><a class="ref-name" href="#msgpack-Options-standard">msgpack.Options.standard</a></div>

```blood sig
pub fn Options.standard() -> Options
```

Standard defensive decode options.

<div class="ref-item" id="msgpack-Options-with_decode_timestamps"><a class="ref-name" href="#msgpack-Options-with_decode_timestamps">msgpack.Options.with_decode_timestamps</a></div>

```blood sig
pub fn Options.with_decode_timestamps(options: Options, decode_timestamps: bool) -> Options
```

Returns `options` with `decode_timestamps` updated.

<div class="ref-item" id="msgpack-Options-with_max_bytes"><a class="ref-name" href="#msgpack-Options-with_max_bytes">msgpack.Options.with_max_bytes</a></div>

```blood sig
pub fn Options.with_max_bytes(options: Options, max_bytes: u64) -> Options
```

Returns `options` with `max_bytes` updated.

<div class="ref-item" id="msgpack-Options-with_max_depth"><a class="ref-name" href="#msgpack-Options-with_max_depth">msgpack.Options.with_max_depth</a></div>

```blood sig
pub fn Options.with_max_depth(options: Options, max_depth: u32) -> Options
```

Returns `options` with `max_depth` updated.

<div class="ref-item" id="msgpack-Options-with_max_elements"><a class="ref-name" href="#msgpack-Options-with_max_elements">msgpack.Options.with_max_elements</a></div>

```blood sig
pub fn Options.with_max_elements(options: Options, max_elements: u32) -> Options
```

Returns `options` with `max_elements` updated.

<div class="ref-item" id="msgpack-Options-with_validate_utf8"><a class="ref-name" href="#msgpack-Options-with_validate_utf8">msgpack.Options.with_validate_utf8</a></div>

```blood sig
pub fn Options.with_validate_utf8(options: Options, validate_utf8: bool) -> Options
```

Returns `options` with `validate_utf8` updated.

<div class="ref-item" id="msgpack-Timestamp-decode_payload"><a class="ref-name" href="#msgpack-Timestamp-decode_payload">msgpack.Timestamp.decode_payload</a></div>

```blood sig
pub fn Timestamp.decode_payload(payload: [u8]) -> Timestamp fails { Error }
```

Decodes a raw extension `-1` payload (4, 8, or 12 bytes) into a validated `Timestamp`.

<div class="ref-item" id="msgpack-Timestamp-encoded_payload_len"><a class="ref-name" href="#msgpack-Timestamp-encoded_payload_len">msgpack.Timestamp.encoded_payload_len</a></div>

```blood sig
pub fn Timestamp.encoded_payload_len(ts: Timestamp) -> u64
```

Returns the canonical MessagePack timestamp payload length in bytes (`4`, `8`, or `12`).

<div class="ref-item" id="msgpack-Timestamp-from_secs"><a class="ref-name" href="#msgpack-Timestamp-from_secs">msgpack.Timestamp.from_secs</a></div>

```blood sig
pub fn Timestamp.from_secs(seconds: i64) -> Timestamp
```

Constructs a `Timestamp` with zero nanoseconds.

<div class="ref-item" id="msgpack-Timestamp-nanoseconds"><a class="ref-name" href="#msgpack-Timestamp-nanoseconds">msgpack.Timestamp.nanoseconds</a></div>

```blood sig
pub fn Timestamp.nanoseconds(ts: Timestamp) -> u32
```

Nanoseconds offset within the second (`0..=999_999_999`).

<div class="ref-item" id="msgpack-Timestamp-new"><a class="ref-name" href="#msgpack-Timestamp-new">msgpack.Timestamp.new</a></div>

```blood sig
pub fn Timestamp.new(seconds: i64, nanoseconds: u32) -> Timestamp fails { Error }
```

Constructs a validated `Timestamp`. Fails `Fault.InvalidTimestamp` if `nanoseconds > 999_999_999`.

<div class="ref-item" id="msgpack-Timestamp-seconds"><a class="ref-name" href="#msgpack-Timestamp-seconds">msgpack.Timestamp.seconds</a></div>

```blood sig
pub fn Timestamp.seconds(ts: Timestamp) -> i64
```

Signed whole seconds since 1970-01-01T00:00:00Z.

<div class="ref-item" id="msgpack-Value-as_bin_view"><a class="ref-name" href="#msgpack-Value-as_bin_view">msgpack.Value.as_bin_view</a></div>

```blood sig
pub fn Value.as_bin_view(v: Value) -> Option<[u8]>
```

Borrows the binary payload without copying when `v` is `Value.Bin`.

<div class="ref-item" id="msgpack-Value-as_bool"><a class="ref-name" href="#msgpack-Value-as_bool">msgpack.Value.as_bool</a></div>

```blood sig
pub fn Value.as_bool(v: Value) -> Option<bool>
```

Extracts `bool` if `v` is `Value.Bool`.

<div class="ref-item" id="msgpack-Value-as_f32"><a class="ref-name" href="#msgpack-Value-as_f32">msgpack.Value.as_f32</a></div>

```blood sig
pub fn Value.as_f32(v: Value) -> Option<f32>
```

Extracts `f32` if `v` is `Value.F32`.

<div class="ref-item" id="msgpack-Value-as_f64"><a class="ref-name" href="#msgpack-Value-as_f64">msgpack.Value.as_f64</a></div>

```blood sig
pub fn Value.as_f64(v: Value) -> Option<f64>
```

Extracts `f64` from `Value.F64`, or widens `Value.F32` losslessly to `f64`.

<div class="ref-item" id="msgpack-Value-as_i64"><a class="ref-name" href="#msgpack-Value-as_i64">msgpack.Value.as_i64</a></div>

```blood sig
pub fn Value.as_i64(v: Value) -> Option<i64>
```

Extracts an exact `i64` from `Value.Int` or in-range `Value.Uint`.

<div class="ref-item" id="msgpack-Value-as_str_view"><a class="ref-name" href="#msgpack-Value-as_str_view">msgpack.Value.as_str_view</a></div>

```blood sig
pub fn Value.as_str_view(v: Value) -> Option<view str>
```

Borrows the string without copying when `v` is `Value.Str`.

<div class="ref-item" id="msgpack-Value-as_timestamp"><a class="ref-name" href="#msgpack-Value-as_timestamp">msgpack.Value.as_timestamp</a></div>

```blood sig
pub fn Value.as_timestamp(v: Value) -> Option<Timestamp>
```

Extracts `Timestamp` if `v` is `Value.Timestamp`.

<div class="ref-item" id="msgpack-Value-as_u64"><a class="ref-name" href="#msgpack-Value-as_u64">msgpack.Value.as_u64</a></div>

```blood sig
pub fn Value.as_u64(v: Value) -> Option<u64>
```

Extracts an exact `u64` from `Value.Uint` or non-negative `Value.Int`.

<div class="ref-item" id="msgpack-Value-at_view"><a class="ref-name" href="#msgpack-Value-at_view">msgpack.Value.at_view</a></div>

```blood sig
pub fn Value.at_view(v: Value, index: u64) -> Option<view Value>
```

Returns array element `index`, borrowed without cloning.

<div class="ref-item" id="msgpack-Value-from_i64"><a class="ref-name" href="#msgpack-Value-from_i64">msgpack.Value.from_i64</a></div>

```blood sig
pub fn Value.from_i64(n: i64) -> Value
```

Canonical integer constructor: `>= 0` becomes `Value.Uint`, `< 0` becomes `Value.Int`.

<div class="ref-item" id="msgpack-Value-get_view"><a class="ref-name" href="#msgpack-Value-get_view">msgpack.Value.get_view</a></div>

```blood sig
pub fn Value.get_view(v: Value, key: str) -> Option<view Value>
```

Returns the first map value matching string key `key`, borrowed without cloning.

<div class="ref-item" id="msgpack-Value-is_nil"><a class="ref-name" href="#msgpack-Value-is_nil">msgpack.Value.is_nil</a></div>

```blood sig
pub fn Value.is_nil(v: Value) -> bool
```

True iff `v` is `Value.Nil`.

<div class="ref-item" id="msgpack-Value-kind"><a class="ref-name" href="#msgpack-Value-kind">msgpack.Value.kind</a></div>

```blood sig
pub fn Value.kind(v: Value) -> Kind
```

High-level `Kind` of `v`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="msgpack-Eq_for_Entry">Eq for msgpack.Entry</code> <code id="msgpack-Eq_for_Error">Eq for msgpack.Error</code> <code id="msgpack-Eq_for_Ext">Eq for msgpack.Ext</code> <code id="msgpack-Eq_for_ExtRef">Eq for msgpack.ExtRef</code> <code id="msgpack-Eq_for_Fault">Eq for msgpack.Fault</code> <code id="msgpack-Eq_for_Kind">Eq for msgpack.Kind</code> <code id="msgpack-Eq_for_Marker">Eq for msgpack.Marker</code> <code id="msgpack-Eq_for_Options">Eq for msgpack.Options</code> <code id="msgpack-Eq_for_Timestamp">Eq for msgpack.Timestamp</code> <code id="msgpack-Eq_for_Value">Eq for msgpack.Value</code> <code id="msgpack-Hash_for_Timestamp">Hash for msgpack.Timestamp</code> <code id="msgpack-Ord_for_Timestamp">Ord for msgpack.Timestamp</code> <code id="msgpack-Show_for_Entry">Show for msgpack.Entry</code> <code id="msgpack-Show_for_Error">Show for msgpack.Error</code> <code id="msgpack-Show_for_Ext">Show for msgpack.Ext</code> <code id="msgpack-Show_for_Fault">Show for msgpack.Fault</code> <code id="msgpack-Show_for_Kind">Show for msgpack.Kind</code> <code id="msgpack-Show_for_Marker">Show for msgpack.Marker</code> <code id="msgpack-Show_for_Options">Show for msgpack.Options</code> <code id="msgpack-Show_for_Timestamp">Show for msgpack.Timestamp</code> <code id="msgpack-Show_for_Value">Show for msgpack.Value</code></p>


## pkg/msgpack/writer.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="msgpack-Writer"><a class="ref-name" href="#msgpack-Writer">msgpack.Writer</a></div>

```blood sig
pub struct Writer
```

Incremental, reusable MessagePack encoder backed by `std.bytes.Bytes`.

Pre-allocate with `Writer.with_capacity` and reuse with `Writer.clear` for zero-allocation
encoding on hot paths. All integer, string, binary, array, map, extension, and timestamp
writers emit the canonical shortest MessagePack wire representation.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="msgpack-encode_value"><a class="ref-name" href="#msgpack-encode_value">msgpack.encode_value</a></div>

```blood sig
pub fn encode_value(v: Value) -> Vec<u8> fails { Error }
```

Encodes `v` into a fresh `Vec<u8>`.

<div class="ref-item" id="msgpack-encode_value_bytes"><a class="ref-name" href="#msgpack-encode_value_bytes">msgpack.encode_value_bytes</a></div>

```blood sig
pub fn encode_value_bytes(v: Value) -> std.bytes.Bytes fails { Error }
```

Encodes `v` into a fresh `std.bytes.Bytes`.

<div class="ref-item" id="msgpack-encode_value_into"><a class="ref-name" href="#msgpack-encode_value_into">msgpack.encode_value_into</a></div>

```blood sig
pub fn encode_value_into(v: Value, mut out: std.bytes.Bytes) fails { Error }
```

Appends the MessagePack encoding of `v` onto `out`. Restores `out` to its prior length on failure.

<div class="ref-item" id="msgpack-Writer-clear"><a class="ref-name" href="#msgpack-Writer-clear">msgpack.Writer.clear</a></div>

```blood sig
pub fn Writer.clear(mut w: Writer)
```

Clears the buffer while keeping its allocated capacity for reuse.

<div class="ref-item" id="msgpack-Writer-finish"><a class="ref-name" href="#msgpack-Writer-finish">msgpack.Writer.finish</a></div>

```blood sig
pub fn Writer.finish(move w: Writer) -> Vec<u8>
```

Consumes `w` and returns its encoded bytes as a `Vec<u8>` without copying.

<div class="ref-item" id="msgpack-Writer-finish_bytes"><a class="ref-name" href="#msgpack-Writer-finish_bytes">msgpack.Writer.finish_bytes</a></div>

```blood sig
pub fn Writer.finish_bytes(move w: Writer) -> std.bytes.Bytes
```

Consumes `w` and returns the underlying `std.bytes.Bytes` without copying.

<div class="ref-item" id="msgpack-Writer-from_bytes"><a class="ref-name" href="#msgpack-Writer-from_bytes">msgpack.Writer.from_bytes</a></div>

```blood sig
pub fn Writer.from_bytes(move out: std.bytes.Bytes) -> Writer
```

Creates a writer that appends MessagePack bytes after the existing contents of `out`.

<div class="ref-item" id="msgpack-Writer-is_empty"><a class="ref-name" href="#msgpack-Writer-is_empty">msgpack.Writer.is_empty</a></div>

```blood sig
pub fn Writer.is_empty(w: Writer) -> bool
```

True iff the underlying buffer is empty.

<div class="ref-item" id="msgpack-Writer-len"><a class="ref-name" href="#msgpack-Writer-len">msgpack.Writer.len</a></div>

```blood sig
pub fn Writer.len(w: Writer) -> u64
```

Number of encoded bytes currently in the buffer.

<div class="ref-item" id="msgpack-Writer-new"><a class="ref-name" href="#msgpack-Writer-new">msgpack.Writer.new</a></div>

```blood sig
pub fn Writer.new() -> Writer
```

Creates an empty writer with no initial allocation.

<div class="ref-item" id="msgpack-Writer-reserve"><a class="ref-name" href="#msgpack-Writer-reserve">msgpack.Writer.reserve</a></div>

```blood sig
pub fn Writer.reserve(mut w: Writer, spare: u64)
```

Reserves room for at least `spare` additional bytes without reallocating.

<div class="ref-item" id="msgpack-Writer-view_of"><a class="ref-name" href="#msgpack-Writer-view_of">msgpack.Writer.view_of</a></div>

```blood sig
pub fn Writer.view_of(w: Writer) -> [u8]
```

Borrowed view of all encoded bytes written so far.

<div class="ref-item" id="msgpack-Writer-with_capacity"><a class="ref-name" href="#msgpack-Writer-with_capacity">msgpack.Writer.with_capacity</a></div>

```blood sig
pub fn Writer.with_capacity(cap: u64) -> Writer
```

Creates an empty writer with capacity reserved for at least `cap` bytes.

<div class="ref-item" id="msgpack-Writer-write_array_len"><a class="ref-name" href="#msgpack-Writer-write_array_len">msgpack.Writer.write_array_len</a></div>

```blood sig
pub fn Writer.write_array_len(mut w: Writer, len: u32)
```

Writes an array header (`fixarray`, `array 16`, or `array 32`) for `len` elements.

<div class="ref-item" id="msgpack-Writer-write_bin"><a class="ref-name" href="#msgpack-Writer-write_bin">msgpack.Writer.write_bin</a></div>

```blood sig
pub fn Writer.write_bin(mut w: Writer, data: [u8]) fails { Error }
```

Writes a binary byte slice (`bin 8`, `bin 16`, or `bin 32`).
Fails `Fault.LengthOverflow` if `data.len > 2^32 - 1`.

<div class="ref-item" id="msgpack-Writer-write_bin_header"><a class="ref-name" href="#msgpack-Writer-write_bin_header">msgpack.Writer.write_bin_header</a></div>

```blood sig
pub fn Writer.write_bin_header(mut w: Writer, len: u32)
```

Writes only the MessagePack binary header for `len` bytes. Follow with `len` payload bytes via
`Writer.write_raw_bytes` for chunked streaming.

<div class="ref-item" id="msgpack-Writer-write_bool"><a class="ref-name" href="#msgpack-Writer-write_bool">msgpack.Writer.write_bool</a></div>

```blood sig
pub fn Writer.write_bool(mut w: Writer, v: bool)
```

Writes MessagePack `false` (`0xc2`) or `true` (`0xc3`).

<div class="ref-item" id="msgpack-Writer-write_ext"><a class="ref-name" href="#msgpack-Writer-write_ext">msgpack.Writer.write_ext</a></div>

```blood sig
pub fn Writer.write_ext(mut w: Writer, kind: i8, data: [u8]) fails { Error }
```

Writes a MessagePack extension value in canonical shortest format.
Fails `Fault.LengthOverflow` if `data.len > 2^32 - 1`.

<div class="ref-item" id="msgpack-Writer-write_ext_header"><a class="ref-name" href="#msgpack-Writer-write_ext_header">msgpack.Writer.write_ext_header</a></div>

```blood sig
pub fn Writer.write_ext_header(mut w: Writer, kind: i8, len: u32)
```

Writes an extension header (`fixext 1/2/4/8/16`, `ext 8`, `ext 16`, or `ext 32`) for `kind`
and `len` payload bytes. Follow with `len` payload bytes via `Writer.write_raw_bytes`.

<div class="ref-item" id="msgpack-Writer-write_f32"><a class="ref-name" href="#msgpack-Writer-write_f32">msgpack.Writer.write_f32</a></div>

```blood sig
pub fn Writer.write_f32(mut w: Writer, v: f32)
```

Writes IEEE 754 `float 32` (`0xca` + 4 big-endian bytes).

<div class="ref-item" id="msgpack-Writer-write_f64"><a class="ref-name" href="#msgpack-Writer-write_f64">msgpack.Writer.write_f64</a></div>

```blood sig
pub fn Writer.write_f64(mut w: Writer, v: f64)
```

Writes IEEE 754 `float 64` (`0xcb` + 8 big-endian bytes).

<div class="ref-item" id="msgpack-Writer-write_int16"><a class="ref-name" href="#msgpack-Writer-write_int16">msgpack.Writer.write_int16</a></div>

```blood sig
pub fn Writer.write_int16(mut w: Writer, v: i16)
```

Writes `i16` in minimal MessagePack format.

<div class="ref-item" id="msgpack-Writer-write_int32"><a class="ref-name" href="#msgpack-Writer-write_int32">msgpack.Writer.write_int32</a></div>

```blood sig
pub fn Writer.write_int32(mut w: Writer, v: i32)
```

Writes `i32` in minimal MessagePack format.

<div class="ref-item" id="msgpack-Writer-write_int64"><a class="ref-name" href="#msgpack-Writer-write_int64">msgpack.Writer.write_int64</a></div>

```blood sig
pub fn Writer.write_int64(mut w: Writer, v: i64)
```

Writes `i64` in minimal MessagePack format (unsigned encodings for `>= 0`, signed for `< 0`).

<div class="ref-item" id="msgpack-Writer-write_int8"><a class="ref-name" href="#msgpack-Writer-write_int8">msgpack.Writer.write_int8</a></div>

```blood sig
pub fn Writer.write_int8(mut w: Writer, v: i8)
```

Writes `i8` in minimal MessagePack format (positive/negative fixint or `int 8`).

<div class="ref-item" id="msgpack-Writer-write_map_len"><a class="ref-name" href="#msgpack-Writer-write_map_len">msgpack.Writer.write_map_len</a></div>

```blood sig
pub fn Writer.write_map_len(mut w: Writer, len: u32)
```

Writes a map header (`fixmap`, `map 16`, or `map 32`) for `len` key-value pairs.

<div class="ref-item" id="msgpack-Writer-write_nil"><a class="ref-name" href="#msgpack-Writer-write_nil">msgpack.Writer.write_nil</a></div>

```blood sig
pub fn Writer.write_nil(mut w: Writer)
```

Writes MessagePack `nil` (`0xc0`).

<div class="ref-item" id="msgpack-Writer-write_raw_bytes"><a class="ref-name" href="#msgpack-Writer-write_raw_bytes">msgpack.Writer.write_raw_bytes</a></div>

```blood sig
pub fn Writer.write_raw_bytes(mut w: Writer, data: [u8])
```

Writes raw bytes verbatim (for chunked string, binary, or extension payloads after a header,
or splicing pre-encoded MessagePack values).

<div class="ref-item" id="msgpack-Writer-write_str"><a class="ref-name" href="#msgpack-Writer-write_str">msgpack.Writer.write_str</a></div>

```blood sig
pub fn Writer.write_str(mut w: Writer, s: view str) fails { Error }
```

Writes a UTF-8 string (`fixstr`, `str 8`, `str 16`, or `str 32`).
Accepts borrowed `view str` so string literals avoid temporary ownership drops.
Fails `Fault.LengthOverflow` if `s.len() > 2^32 - 1`.

<div class="ref-item" id="msgpack-Writer-write_str_bytes"><a class="ref-name" href="#msgpack-Writer-write_str_bytes">msgpack.Writer.write_str_bytes</a></div>

```blood sig
pub fn Writer.write_str_bytes(mut w: Writer, raw: [u8]) fails { Error }
```

Writes a string from raw bytes (`fixstr`, `str 8`, `str 16`, or `str 32`).
Fails `Fault.LengthOverflow` if `raw.len > 2^32 - 1`.

<div class="ref-item" id="msgpack-Writer-write_str_header"><a class="ref-name" href="#msgpack-Writer-write_str_header">msgpack.Writer.write_str_header</a></div>

```blood sig
pub fn Writer.write_str_header(mut w: Writer, len: u32)
```

Writes only the MessagePack string header for `len` bytes. Follow with `len` payload bytes via
`Writer.write_raw_bytes` for chunked streaming.

<div class="ref-item" id="msgpack-Writer-write_timestamp"><a class="ref-name" href="#msgpack-Writer-write_timestamp">msgpack.Writer.write_timestamp</a></div>

```blood sig
pub fn Writer.write_timestamp(mut w: Writer, ts: Timestamp)
```

Writes a validated MessagePack `Timestamp` (ext type `-1`) in its canonical shortest wire form:
- **timestamp 32** (`fixext 4`, 6 bytes) when `0 <= seconds <= 2^32 - 1` and `nanoseconds == 0`
- **timestamp 64** (`fixext 8`, 10 bytes) when `0 <= seconds <= 2^34 - 1`
- **timestamp 96** (`ext 8` len 12, 15 bytes) otherwise

<div class="ref-item" id="msgpack-Writer-write_uint16"><a class="ref-name" href="#msgpack-Writer-write_uint16">msgpack.Writer.write_uint16</a></div>

```blood sig
pub fn Writer.write_uint16(mut w: Writer, v: u16)
```

Writes `u16` in minimal MessagePack format (positive fixint, `uint 8`, or `uint 16`).

<div class="ref-item" id="msgpack-Writer-write_uint32"><a class="ref-name" href="#msgpack-Writer-write_uint32">msgpack.Writer.write_uint32</a></div>

```blood sig
pub fn Writer.write_uint32(mut w: Writer, v: u32)
```

Writes `u32` in minimal MessagePack format (positive fixint, `uint 8`, `uint 16`, or `uint 32`).

<div class="ref-item" id="msgpack-Writer-write_uint64"><a class="ref-name" href="#msgpack-Writer-write_uint64">msgpack.Writer.write_uint64</a></div>

```blood sig
pub fn Writer.write_uint64(mut w: Writer, v: u64)
```

Writes `u64` in minimal MessagePack format (positive fixint or `uint 8/16/32/64`).

<div class="ref-item" id="msgpack-Writer-write_uint8"><a class="ref-name" href="#msgpack-Writer-write_uint8">msgpack.Writer.write_uint8</a></div>

```blood sig
pub fn Writer.write_uint8(mut w: Writer, v: u8)
```

Writes `u8` in minimal MessagePack format (positive fixint or `uint 8`).

<div class="ref-item" id="msgpack-Writer-write_value"><a class="ref-name" href="#msgpack-Writer-write_value">msgpack.Writer.write_value</a></div>

```blood sig
pub fn Writer.write_value(mut w: Writer, v: Value) fails { Error }
```

Encodes a dynamic `Value` into `w` with default depth limit (`DEFAULT_MAX_DEPTH`).
Restores the writer buffer to its prior length on failure.

<div class="ref-item" id="msgpack-Writer-write_value_with_depth"><a class="ref-name" href="#msgpack-Writer-write_value_with_depth">msgpack.Writer.write_value_with_depth</a></div>

```blood sig
pub fn Writer.write_value_with_depth(mut w: Writer, v: Value, max_depth: u64) fails { Error }
```

Encodes a dynamic `Value` into `w`, rejecting container nesting deeper than `max_depth`.
Restores the writer buffer to its prior length on failure.


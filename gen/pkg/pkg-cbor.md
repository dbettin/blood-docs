---
title: cbor
description: Early. CBOR encoding and decoding. 175 public items.
---

```sh
blood pkg add cbor
```

This page has the README from [pkg/cbor](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/cbor) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Pure-Blood, zero-`unsafe` RFC 8949 Concise Binary Object Representation (CBOR) encoder, bounded
decoder, Core Deterministic Encoding (RFC 8949 §4.2) encoder/validator, flat-arena tape DOM
(`Doc`), owned `Value` tree, and incremental chunked `StreamDecoder` (`namespace cbor`,
`caps: []`, zero FFI, zero dependencies beyond `std`).

## Architecture & API

Four layers cover streaming, zero-copy DOM, and ergonomic tree workflows without duplicating wire
rules:

- **Pull / Zero-Copy Streaming Decoder (`decoder.blood`):** `Decoder` (`Copy`) iterates raw CBOR
  `Event`s via `next` or a block-expanded callback loop (`for_each`), plus typed readers (`u64`,
  `neg`, `i64`, `bool`, `null`, `f64`, `bytes_slice`, `bytes`, `str_slice`, `text`, `array`,
  `map`, `tag`, `break_code`, `peek_kind`, `skip`, `expect_end`) and single-pass
  `validate(data, options)` with zero heap allocations for depth `<= 64` unless unsorted duplicate-key tracking (`reject_duplicate_keys` without both `require_sorted_keys` and unique wire keys via `require_canonical && !allow_indefinite`) is enabled (verified for deterministic depth-1 input via `@budget(max_heap_allocs: 0)`).
- **Flat-Arena Tape DOM (`doc.blood`):** `Doc` parses one complete CBOR item into a flat
  16-byte `TapeNode` buffer with zero-copy `(offset, len)` spans for definite byte/text strings,
  lazy `scratch` concatenation only when indefinite-length strings occur, `O(1)` container
  skipping (`subtree_end` / `next_sibling`), reusable capacity (`Doc.parse_into`), typed
  accessors (`as_u64`, `as_neg`, `as_i64`, `as_bool`, `as_f64`, `as_bytes`, `as_str_bytes`,
  `as_str`, `tag_number`, `tag_child`, `array_iter`, `map_iter`, `get_text`, `get_u64`),
  RFC 8742 sequence progress (`consumed_bytes`), and direct `Doc.encode` / `Doc.encode_deterministic`.
- **Incremental Chunked Stream (`stream.blood`):** `StreamDecoder` accepts arbitrarily split
  chunks via `push` / `try_push` (with non-poisoning `BufferTooLarge` backpressure) and `finish()`,
  yielding events via `next` or a register-hoisted block-expanded `drain` callback (`Step.NeedMore`
  / `Step.Eof`) while enforcing container/tag framing, indefinite chunk rules, UTF-8 validity, exact
  `max_bytes`/`max_items` limits, bounded key memory, semantic duplicate-key rejection, and
  deterministic key ordering across 1-byte boundaries.
- **Encoder & Owned Tree (`encoder.blood`, `value.blood`, `float16.blood`):**
  - `Encoder` writes minimal-width headers across all 8 major types, definite and indefinite
    containers/strings, explicit `f16_bits` / `f32` / `f64` or RFC 8949 §4.1/4.2.1
    `float_preferred` (exact binary16/32/64 reduction with canonical NaN `0xf9 0x7e 0x00`),
    standard `Encoder.value`, and deterministic `Encoder.value_deterministic`.
  - `Value` + top-level `decode`, `decode_with`, `decode_deterministic`, `encode`, and
    `encode_deterministic`.
  - Exact integer-bit `f16_to_f64`, `f16_to_f32`, `f64_to_f16_exact`, `f64_to_f32_exact`, and
    `f32_fits_f16` (exhaustively verified across all 65,536 `u16` patterns).

## Bounded Decoding & RFC 8949 Compliance

`Options` governs decoding and validation policy (`Decoder.new` checks `max_bytes`, `expect_end` checks `allow_trailing`, and `Decoder` `next`/`for_each`/typed readers enforce `max_items`, `max_string_bytes` including assembled indefinite strings in `bytes`/`text`, `allow_indefinite`, and `require_canonical`, omitting `max_depth`, map-key ordering/uniqueness, and container framing; `bytes_slice`/`str_slice` reject indefinite strings even when `allow_indefinite` is true; `Decoder.skip` enforces container and map-key policy on one item; `validate`, `Doc`, `decode_with`, and `StreamDecoder` enforce the full policy):

| Field | Default (`Options.standard()`) | `Options.deterministic()` |
| --- | --- | --- |
| `max_bytes` (slice cap; cumulative decoded cap in `StreamDecoder` and default `try_push` `max_buffer_bytes`, while `push` does not cap buffered bytes) | `16_777_216` (16 MiB) | `16_777_216` |
| `max_depth` | `64` | `64` |
| `max_items` | `1_048_576` | `1_048_576` |
| `max_string_bytes` | `16_777_216` (16 MiB) | `16_777_216` |
| `allow_indefinite` | `true` | `false` |
| `require_canonical` | `false` | `true` |
| `require_sorted_keys` | `false` | `true` |
| `reject_duplicate_keys` | `false` | `true` |
| `allow_trailing` | `false` (`true` in `Options.sequence()`) | `false` |

- Rejects hostile length/count allocation bombs (`9a ff ff ff ff`, `ba ff ff ff ff`, etc.) in
  `O(1)` before reserving memory.
- Enforces RFC 8949 well-formedness: rejects reserved additional info `28..=30`, indefinite major
  types `0`/`1`/`6`, simple values `0xf8 0x00..0x1f`, unexpected breaks, odd-length indefinite
  maps, invalid/nested chunks inside indefinite byte/text strings, and invalid RFC 3629 UTF-8
  (including multi-byte scalars split across indefinite text chunks).
- Enforces RFC 8949 §4.2.1 deterministic map key sorting (bytewise lexicographic order of
  deterministic key encodings) and duplicate-key rejection.

## Example

```blood show
let enc = cbor.Encoder.new()
enc.map(2)
enc.text("id")
enc.u64(42)
enc.text("score")
enc.float_preferred(1.5)
let wire = enc.finish()

let doc = cbor.Doc.parse_deterministic(wire.view_of())?
let score_id = doc.get_text(doc.root(), wire.view_of(), "score")
if score_id is .Some(id) {
    assert doc.as_f64(id) == .Some(1.5)
}
```

## Verification

```sh
blood check pkg/cbor/
blood lint pkg/cbor/
blood test pkg/cbor/
blood test --release pkg/cbor/
```

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="cbor-ArrayIter"><a class="ref-name" href="#cbor-ArrayIter">cbor.ArrayIter</a><a class="ref-of" href="#of-cbor-ArrayIter">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L1250" target="_blank" rel="noopener" title="cbor.ArrayIter on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub struct cbor.ArrayIter
```

Forward iterator over the direct elements of an array node.

<div class="ref-members" id="of-cbor-ArrayIter">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="cbor-ArrayIter-next" data-of="cbor.ArrayIter"><a class="ref-name" href="#cbor-ArrayIter-next">cbor.ArrayIter.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L1264" target="_blank" rel="noopener" title="cbor.ArrayIter.next on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.ArrayIter.next(mut it: ArrayIter, doc: Doc) -> Option<NodeId>
```

Advances `it`, returning the next element's `NodeId`.

</div>

<div class="ref-item" id="cbor-Decoder"><a class="ref-name" href="#cbor-Decoder">cbor.Decoder</a><a class="ref-of" href="#of-cbor-Decoder">26 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/decoder.blood#L195" target="_blank" rel="noopener" title="cbor.Decoder on GitHub">pkg/cbor/decoder.blood ↗</a></div>

```blood sig
pub struct cbor.Decoder
```

Forward, zero-copy pull decoder over one CBOR byte slice.

`Decoder` is `Copy`; pass the same `data` slice to every method. On error, the cursor
position and item count are left unchanged (`Decoder.for_each` stops at the failing item).

<div class="ref-members" id="of-cbor-Decoder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="cbor-Decoder-array" data-of="cbor.Decoder"><a class="ref-name" href="#cbor-Decoder-array">cbor.Decoder.array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/decoder.blood#L704" target="_blank" rel="noopener" title="cbor.Decoder.array on GitHub">pkg/cbor/decoder.blood ↗</a></div>

```blood sig
pub fn cbor.Decoder.array(mut d: Decoder, data: [u8]) -> Option<u64> fails { Error }
```

Reads an array header, returning `.Some(len)` for definite arrays or `.None` for indefinite.

<div class="ref-item" id="cbor-Decoder-at" data-of="cbor.Decoder"><a class="ref-name" href="#cbor-Decoder-at">cbor.Decoder.at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/decoder.blood#L218" target="_blank" rel="noopener" title="cbor.Decoder.at on GitHub">pkg/cbor/decoder.blood ↗</a></div>

```blood sig
pub fn cbor.Decoder.at(d: Decoder) -> u64
```

Current byte offset in the input slice.

<div class="ref-item" id="cbor-Decoder-bool" data-of="cbor.Decoder"><a class="ref-name" href="#cbor-Decoder-bool">cbor.Decoder.bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/decoder.blood#L553" target="_blank" rel="noopener" title="cbor.Decoder.bool on GitHub">pkg/cbor/decoder.blood ↗</a></div>

```blood sig
pub fn cbor.Decoder.bool(mut d: Decoder, data: [u8]) -> bool fails { Error }
```

Reads a boolean (`false` or `true`).

<div class="ref-item" id="cbor-Decoder-break_code" data-of="cbor.Decoder"><a class="ref-name" href="#cbor-Decoder-break_code">cbor.Decoder.break_code</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/decoder.blood#L731" target="_blank" rel="noopener" title="cbor.Decoder.break_code on GitHub">pkg/cbor/decoder.blood ↗</a></div>

```blood sig
pub fn cbor.Decoder.break_code(mut d: Decoder, data: [u8]) fails { Error }
```

Consumes a break stop code (`0xff`).

<div class="ref-item" id="cbor-Decoder-bytes" data-of="cbor.Decoder"><a class="ref-name" href="#cbor-Decoder-bytes">cbor.Decoder.bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/decoder.blood#L656" target="_blank" rel="noopener" title="cbor.Decoder.bytes on GitHub">pkg/cbor/decoder.blood ↗</a></div>

```blood sig
pub fn cbor.Decoder.bytes(mut d: Decoder, data: [u8]) -> Vec<u8> fails { Error }
```

Reads a definite- or indefinite-length byte string into an owned `Vec<u8>`.

<div class="ref-item" id="cbor-Decoder-bytes_slice" data-of="cbor.Decoder"><a class="ref-name" href="#cbor-Decoder-bytes_slice">cbor.Decoder.bytes_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/decoder.blood#L651" target="_blank" rel="noopener" title="cbor.Decoder.bytes_slice on GitHub">pkg/cbor/decoder.blood ↗</a></div>

```blood sig
pub fn cbor.Decoder.bytes_slice(mut d: Decoder, data: [u8]) -> [u8] from { data } fails { Error }
```

Reads a definite-length byte string as a zero-copy borrowed slice into `data`.
Fails `IndefiniteNotAllowed` if the item is an indefinite-length byte string.

<div class="ref-item" id="cbor-Decoder-expect_end" data-of="cbor.Decoder"><a class="ref-name" href="#cbor-Decoder-expect_end">cbor.Decoder.expect_end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/decoder.blood#L238" target="_blank" rel="noopener" title="cbor.Decoder.expect_end on GitHub">pkg/cbor/decoder.blood ↗</a></div>

```blood sig
pub fn cbor.Decoder.expect_end(d: Decoder) fails { Error }
```

Fails `TrailingBytes` if unread bytes remain (unless `options.allow_trailing` is true).

<div class="ref-item" id="cbor-Decoder-f64" data-of="cbor.Decoder"><a class="ref-name" href="#cbor-Decoder-f64">cbor.Decoder.f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/decoder.blood#L571" target="_blank" rel="noopener" title="cbor.Decoder.f64 on GitHub">pkg/cbor/decoder.blood ↗</a></div>

```blood sig
pub fn cbor.Decoder.f64(mut d: Decoder, data: [u8]) -> f64 fails { Error }
```

Reads an IEEE 754 float of any width (f16, f32, or f64) widened losslessly to `f64`.

<div class="ref-item" id="cbor-Decoder-for_each" data-of="cbor.Decoder"><a class="ref-name" href="#cbor-Decoder-for_each">cbor.Decoder.for_each</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/decoder.blood#L398" target="_blank" rel="noopener" title="cbor.Decoder.for_each on GitHub">pkg/cbor/decoder.blood ↗</a></div>

```blood sig
pub fn cbor.Decoder.for_each(mut d: Decoder, data: [u8], on_event: Event -> () from { on_event }) fails { Error }
```

Streams every remaining CBOR `Event` in `data` to `on_event` in a block-expanded loop with
zero heap allocations, enforcing the same per-event rules as `Decoder.next` (`max_items`,
`max_string_bytes`, `allow_indefinite`, `require_canonical`, and RFC 3629 UTF-8). Because
`Decoder` is a stateless `Copy` cursor without a container stack, it does not enforce
`max_depth`, `require_sorted_keys`, `reject_duplicate_keys`, `allow_trailing`, or balanced
containers; use `validate`, `Doc.parse_with`, or `StreamDecoder` for full validation.
On error, `on_event` has run for all prior items and `d` stops at the failing item.

<div class="ref-item" id="cbor-Decoder-i64" data-of="cbor.Decoder"><a class="ref-name" href="#cbor-Decoder-i64">cbor.Decoder.i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/decoder.blood#L535" target="_blank" rel="noopener" title="cbor.Decoder.i64 on GitHub">pkg/cbor/decoder.blood ↗</a></div>

```blood sig
pub fn cbor.Decoder.i64(mut d: Decoder, data: [u8]) -> i64 fails { Error }
```

Reads a signed 64-bit integer from major 0 (`0..=i64.MAX`) or major 1 (`i64.MIN..=-1`).

<div class="ref-item" id="cbor-Decoder-is_empty" data-of="cbor.Decoder"><a class="ref-name" href="#cbor-Decoder-is_empty">cbor.Decoder.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/decoder.blood#L226" target="_blank" rel="noopener" title="cbor.Decoder.is_empty on GitHub">pkg/cbor/decoder.blood ↗</a></div>

```blood sig
pub fn cbor.Decoder.is_empty(d: Decoder) -> bool
```

True when the cursor has reached the end of the slice.

<div class="ref-item" id="cbor-Decoder-items_read" data-of="cbor.Decoder"><a class="ref-name" href="#cbor-Decoder-items_read">cbor.Decoder.items_read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/decoder.blood#L230" target="_blank" rel="noopener" title="cbor.Decoder.items_read on GitHub">pkg/cbor/decoder.blood ↗</a></div>

```blood sig
pub fn cbor.Decoder.items_read(d: Decoder) -> u64
```

Number of CBOR items read so far.

<div class="ref-item" id="cbor-Decoder-map" data-of="cbor.Decoder"><a class="ref-name" href="#cbor-Decoder-map">cbor.Decoder.map</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/decoder.blood#L713" target="_blank" rel="noopener" title="cbor.Decoder.map on GitHub">pkg/cbor/decoder.blood ↗</a></div>

```blood sig
pub fn cbor.Decoder.map(mut d: Decoder, data: [u8]) -> Option<u64> fails { Error }
```

Reads a map header, returning `.Some(pairs)` for definite maps or `.None` for indefinite.

<div class="ref-item" id="cbor-Decoder-neg" data-of="cbor.Decoder"><a class="ref-name" href="#cbor-Decoder-neg">cbor.Decoder.neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/decoder.blood#L527" target="_blank" rel="noopener" title="cbor.Decoder.neg on GitHub">pkg/cbor/decoder.blood ↗</a></div>

```blood sig
pub fn cbor.Decoder.neg(mut d: Decoder, data: [u8]) -> u64 fails { Error }
```

Reads a negative integer argument `n` representing `-1 - n` (major type 1).

<div class="ref-item" id="cbor-Decoder-new" data-of="cbor.Decoder"><a class="ref-name" href="#cbor-Decoder-new">cbor.Decoder.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/decoder.blood#L204" target="_blank" rel="noopener" title="cbor.Decoder.new on GitHub">pkg/cbor/decoder.blood ↗</a></div>

```blood sig
pub fn cbor.Decoder.new(data: [u8], options: Options) -> Decoder fails { Error }
```

Creates a decoder over `data` with `options`, rejecting inputs larger than `options.max_bytes`.

<div class="ref-item" id="cbor-Decoder-next" data-of="cbor.Decoder"><a class="ref-name" href="#cbor-Decoder-next">cbor.Decoder.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/decoder.blood#L298" target="_blank" rel="noopener" title="cbor.Decoder.next on GitHub">pkg/cbor/decoder.blood ↗</a></div>

```blood sig
pub fn cbor.Decoder.next(mut d: Decoder, data: [u8]) -> Event fails { Error }
```

Decodes and returns the next low-level CBOR `Event`, advancing the cursor.

Enforces `max_items`, `max_string_bytes`, `allow_indefinite`, `require_canonical`, and
RFC 3629 UTF-8 on text strings, without checking container framing, `max_depth`, or map keys.

<div class="ref-item" id="cbor-Decoder-null" data-of="cbor.Decoder"><a class="ref-name" href="#cbor-Decoder-null">cbor.Decoder.null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/decoder.blood#L562" target="_blank" rel="noopener" title="cbor.Decoder.null on GitHub">pkg/cbor/decoder.blood ↗</a></div>

```blood sig
pub fn cbor.Decoder.null(mut d: Decoder, data: [u8]) fails { Error }
```

Consumes a `null` item (`0xf6`).

<div class="ref-item" id="cbor-Decoder-options" data-of="cbor.Decoder"><a class="ref-name" href="#cbor-Decoder-options">cbor.Decoder.options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/decoder.blood#L234" target="_blank" rel="noopener" title="cbor.Decoder.options on GitHub">pkg/cbor/decoder.blood ↗</a></div>

```blood sig
pub fn cbor.Decoder.options(d: Decoder) -> Options
```

The decode policy configured on `d`.

<div class="ref-item" id="cbor-Decoder-peek_kind" data-of="cbor.Decoder"><a class="ref-name" href="#cbor-Decoder-peek_kind">cbor.Decoder.peek_kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/decoder.blood#L266" target="_blank" rel="noopener" title="cbor.Decoder.peek_kind on GitHub">pkg/cbor/decoder.blood ↗</a></div>

```blood sig
pub fn cbor.Decoder.peek_kind(d: Decoder, data: [u8]) -> Kind fails { Error }
```

Inspects the `Kind` of the next item without advancing the cursor.

<div class="ref-item" id="cbor-Decoder-remaining" data-of="cbor.Decoder"><a class="ref-name" href="#cbor-Decoder-remaining">cbor.Decoder.remaining</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/decoder.blood#L222" target="_blank" rel="noopener" title="cbor.Decoder.remaining on GitHub">pkg/cbor/decoder.blood ↗</a></div>

```blood sig
pub fn cbor.Decoder.remaining(d: Decoder) -> u64
```

Unread bytes remaining in the input slice.

<div class="ref-item" id="cbor-Decoder-skip" data-of="cbor.Decoder"><a class="ref-name" href="#cbor-Decoder-skip">cbor.Decoder.skip</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/decoder.blood#L1099" target="_blank" rel="noopener" title="cbor.Decoder.skip on GitHub">pkg/cbor/decoder.blood ↗</a></div>

```blood sig
pub fn cbor.Decoder.skip(mut d: Decoder, data: [u8]) fails { Error }
```

Skips and fully validates one complete CBOR data item at the current offset, enforcing the
configured `options` (RFC 8949 well-formedness, UTF-8, depth, item count, string size,
canonical forms, and sorted/unique map keys). Uses an inline stack for `depth <= 65` (one
active frame plus 64 saved parent frames), with zero heap allocations unless
`reject_duplicate_keys` is set when `!(require_canonical && !allow_indefinite &&
require_sorted_keys)` (which may allocate on definite maps with 2 or more entries or
indefinite maps).

<div class="ref-item" id="cbor-Decoder-standard" data-of="cbor.Decoder"><a class="ref-name" href="#cbor-Decoder-standard">cbor.Decoder.standard</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/decoder.blood#L212" target="_blank" rel="noopener" title="cbor.Decoder.standard on GitHub">pkg/cbor/decoder.blood ↗</a></div>

```blood sig
pub fn cbor.Decoder.standard(data: [u8]) -> Decoder fails { Error }
```

Creates a decoder over `data` with `Options.standard`.

<div class="ref-item" id="cbor-Decoder-str_slice" data-of="cbor.Decoder"><a class="ref-name" href="#cbor-Decoder-str_slice">cbor.Decoder.str_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/decoder.blood#L676" target="_blank" rel="noopener" title="cbor.Decoder.str_slice on GitHub">pkg/cbor/decoder.blood ↗</a></div>

```blood sig
pub fn cbor.Decoder.str_slice(mut d: Decoder, data: [u8]) -> [u8] from { data } fails { Error }
```

Reads a definite-length UTF-8 text string as a zero-copy validated `[u8]` slice into `data`.
Fails `IndefiniteNotAllowed` if the item is an indefinite-length text string.

<div class="ref-item" id="cbor-Decoder-tag" data-of="cbor.Decoder"><a class="ref-name" href="#cbor-Decoder-tag">cbor.Decoder.tag</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/decoder.blood#L722" target="_blank" rel="noopener" title="cbor.Decoder.tag on GitHub">pkg/cbor/decoder.blood ↗</a></div>

```blood sig
pub fn cbor.Decoder.tag(mut d: Decoder, data: [u8]) -> u64 fails { Error }
```

Reads a semantic tag header (major type 6), returning its tag number.

<div class="ref-item" id="cbor-Decoder-text" data-of="cbor.Decoder"><a class="ref-name" href="#cbor-Decoder-text">cbor.Decoder.text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/decoder.blood#L681" target="_blank" rel="noopener" title="cbor.Decoder.text on GitHub">pkg/cbor/decoder.blood ↗</a></div>

```blood sig
pub fn cbor.Decoder.text(mut d: Decoder, data: [u8]) -> str fails { Error }
```

Reads a definite- or indefinite-length UTF-8 text string into an owned `str`.

<div class="ref-item" id="cbor-Decoder-u64" data-of="cbor.Decoder"><a class="ref-name" href="#cbor-Decoder-u64">cbor.Decoder.u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/decoder.blood#L518" target="_blank" rel="noopener" title="cbor.Decoder.u64 on GitHub">pkg/cbor/decoder.blood ↗</a></div>

```blood sig
pub fn cbor.Decoder.u64(mut d: Decoder, data: [u8]) -> u64 fails { Error }
```

Reads an unsigned 64-bit integer (major type 0).

</div>

<div class="ref-item" id="cbor-Doc"><a class="ref-name" href="#cbor-Doc">cbor.Doc</a><a class="ref-of" href="#of-cbor-Doc">37 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L134" target="_blank" rel="noopener" title="cbor.Doc on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub struct cbor.Doc
```

Parsed flat-arena CBOR document. Reuse one `Doc` across parses via `Doc.parse_into` to
amortize buffer allocations across calls.

Definite-length byte and text spans borrow offsets from the `data` slice passed to parse, so
callers must pass the same unchanged `data` slice to accessors and encoders (including for
`Doc.as_str_bytes`'s UTF-8 guarantee).

<div class="ref-members" id="of-cbor-Doc">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="cbor-Doc-array_iter" data-of="cbor.Doc"><a class="ref-name" href="#cbor-Doc-array_iter">cbor.Doc.array_iter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L1257" target="_blank" rel="noopener" title="cbor.Doc.array_iter on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.Doc.array_iter(doc: Doc, id: NodeId) -> ArrayIter
```

Starts an iterator over the elements of array node `id` (empty iterator if not an array).

<div class="ref-item" id="cbor-Doc-as_bool" data-of="cbor.Doc"><a class="ref-name" href="#cbor-Doc-as_bool">cbor.Doc.as_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L1162" target="_blank" rel="noopener" title="cbor.Doc.as_bool on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.Doc.as_bool(doc: Doc, id: NodeId) -> Option<bool>
```

Boolean value if `id` is `false` or `true`.

<div class="ref-item" id="cbor-Doc-as_bytes" data-of="cbor.Doc"><a class="ref-name" href="#cbor-Doc-as_bytes">cbor.Doc.as_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L1219" target="_blank" rel="noopener" title="cbor.Doc.as_bytes on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.Doc.as_bytes(doc: Doc, id: NodeId, data: [u8]) -> Option<[u8]> from { doc, data }
```

Zero-copy borrowed byte slice for a byte-string node (into `data` for definite strings or
`doc`'s internal scratch buffer for assembled indefinite strings).

<div class="ref-item" id="cbor-Doc-as_f16_bits" data-of="cbor.Doc"><a class="ref-name" href="#cbor-Doc-as_f16_bits">cbor.Doc.as_f16_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L1189" target="_blank" rel="noopener" title="cbor.Doc.as_f16_bits on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.Doc.as_f16_bits(doc: Doc, id: NodeId) -> Option<u16>
```

Raw binary16 bits if `id` is a 16-bit float.

<div class="ref-item" id="cbor-Doc-as_f32" data-of="cbor.Doc"><a class="ref-name" href="#cbor-Doc-as_f32">cbor.Doc.as_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L1195" target="_blank" rel="noopener" title="cbor.Doc.as_f32 on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.Doc.as_f32(doc: Doc, id: NodeId) -> Option<f32>
```

`f32` value if `id` is a 16-bit or 32-bit float.

<div class="ref-item" id="cbor-Doc-as_f64" data-of="cbor.Doc"><a class="ref-name" href="#cbor-Doc-as_f64">cbor.Doc.as_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L1206" target="_blank" rel="noopener" title="cbor.Doc.as_f64 on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.Doc.as_f64(doc: Doc, id: NodeId) -> Option<f64>
```

`f64` value if `id` is any IEEE 754 float (f16, f32, or f64).

<div class="ref-item" id="cbor-Doc-as_i64" data-of="cbor.Doc"><a class="ref-name" href="#cbor-Doc-as_i64">cbor.Doc.as_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L1150" target="_blank" rel="noopener" title="cbor.Doc.as_i64 on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.Doc.as_i64(doc: Doc, id: NodeId) -> Option<i64>
```

Signed 64-bit integer if `id` is major type 0 or 1 and fits in `i64`.

<div class="ref-item" id="cbor-Doc-as_neg" data-of="cbor.Doc"><a class="ref-name" href="#cbor-Doc-as_neg">cbor.Doc.as_neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L1146" target="_blank" rel="noopener" title="cbor.Doc.as_neg on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.Doc.as_neg(doc: Doc, id: NodeId) -> Option<u64>
```

Negative integer argument `n` (value `-1 - n`) if `id` is major type 1.

<div class="ref-item" id="cbor-Doc-as_simple" data-of="cbor.Doc"><a class="ref-name" href="#cbor-Doc-as_simple">cbor.Doc.as_simple</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L1183" target="_blank" rel="noopener" title="cbor.Doc.as_simple on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.Doc.as_simple(doc: Doc, id: NodeId) -> Option<u8>
```

Simple value byte if `id` is an unassigned simple value.

<div class="ref-item" id="cbor-Doc-as_str" data-of="cbor.Doc"><a class="ref-name" href="#cbor-Doc-as_str">cbor.Doc.as_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L1231" target="_blank" rel="noopener" title="cbor.Doc.as_str on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.Doc.as_str(doc: Doc, id: NodeId, data: [u8]) -> Option<str>
```

Copies a text-string node into an owned `str`.

<div class="ref-item" id="cbor-Doc-as_str_bytes" data-of="cbor.Doc"><a class="ref-name" href="#cbor-Doc-as_str_bytes">cbor.Doc.as_str_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L1225" target="_blank" rel="noopener" title="cbor.Doc.as_str_bytes on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.Doc.as_str_bytes(doc: Doc, id: NodeId, data: [u8]) -> Option<[u8]> from { doc, data }
```

Zero-copy borrowed validated UTF-8 slice for a text-string node.

<div class="ref-item" id="cbor-Doc-as_u64" data-of="cbor.Doc"><a class="ref-name" href="#cbor-Doc-as_u64">cbor.Doc.as_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L1142" target="_blank" rel="noopener" title="cbor.Doc.as_u64 on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.Doc.as_u64(doc: Doc, id: NodeId) -> Option<u64>
```

Unsigned 64-bit integer value if `id` is major type 0.

<div class="ref-item" id="cbor-Doc-consumed_bytes" data-of="cbor.Doc"><a class="ref-name" href="#cbor-Doc-consumed_bytes">cbor.Doc.consumed_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L1099" target="_blank" rel="noopener" title="cbor.Doc.consumed_bytes on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.Doc.consumed_bytes(doc: Doc) -> u64
```

Bytes consumed by the current parsed document (`0` when empty or after a failed
`Doc.parse_into`).

<div class="ref-item" id="cbor-Doc-encode" data-of="cbor.Doc"><a class="ref-name" href="#cbor-Doc-encode">cbor.Doc.encode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L1460" target="_blank" rel="noopener" title="cbor.Doc.encode on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.Doc.encode(doc: Doc, data: [u8]) -> Vec<u8>
```

Encodes the entire `doc` into a fresh `Vec<u8>`.

<div class="ref-item" id="cbor-Doc-encode_deterministic" data-of="cbor.Doc"><a class="ref-name" href="#cbor-Doc-encode_deterministic">cbor.Doc.encode_deterministic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L1795" target="_blank" rel="noopener" title="cbor.Doc.encode_deterministic on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.Doc.encode_deterministic(doc: Doc, data: [u8]) -> Vec<u8> fails { Error }
```

Encodes the entire `doc` in RFC 8949 Section 4.2.1 Core Deterministic Encoding form with the
Section 4.2.2 single-NaN policy (`0xf9 0x7e 0x00`).

<div class="ref-item" id="cbor-Doc-encode_deterministic_node_into" data-of="cbor.Doc"><a class="ref-name" href="#cbor-Doc-encode_deterministic_node_into">cbor.Doc.encode_deterministic_node_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L1786" target="_blank" rel="noopener" title="cbor.Doc.encode_deterministic_node_into on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.Doc.encode_deterministic_node_into(doc: Doc, id: NodeId, data: [u8], mut enc: Encoder) fails { Error }
```

Encodes subtree `id` of `doc` in RFC 8949 Section 4.2.1 Core Deterministic Encoding form
(definite containers, shortest integers/lengths/tags/floats, map keys sorted bytewise
lexicographically, rejecting duplicate map keys), plus the Section 4.2.2 single-NaN policy
(`0xf9 0x7e 0x00`). On error, `enc` may contain a partial prefix.

<div class="ref-item" id="cbor-Doc-encode_node_into" data-of="cbor.Doc"><a class="ref-name" href="#cbor-Doc-encode_node_into">cbor.Doc.encode_node_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L1450" target="_blank" rel="noopener" title="cbor.Doc.encode_node_into on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.Doc.encode_node_into(doc: Doc, id: NodeId, data: [u8], mut enc: Encoder)
```

Encodes `doc` (starting at `id`) into `enc` using minimal integers, definite containers,
and original float widths (preserving wire float widths from `doc`).

<div class="ref-item" id="cbor-Doc-get_text" data-of="cbor.Doc"><a class="ref-name" href="#cbor-Doc-get_text">cbor.Doc.get_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L1315" target="_blank" rel="noopener" title="cbor.Doc.get_text on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.Doc.get_text(doc: Doc, id: NodeId, data: [u8], key: str) -> Option<NodeId>
```

Looks up the first entry in map `id` whose text key equals `key`.

<div class="ref-item" id="cbor-Doc-get_u64" data-of="cbor.Doc"><a class="ref-name" href="#cbor-Doc-get_u64">cbor.Doc.get_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L1345" target="_blank" rel="noopener" title="cbor.Doc.get_u64 on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.Doc.get_u64(doc: Doc, id: NodeId, key: u64) -> Option<NodeId>
```

Looks up the first entry in map `id` whose unsigned integer key equals `key`.

<div class="ref-item" id="cbor-Doc-is_empty" data-of="cbor.Doc"><a class="ref-name" href="#cbor-Doc-is_empty">cbor.Doc.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L1107" target="_blank" rel="noopener" title="cbor.Doc.is_empty on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.Doc.is_empty(doc: Doc) -> bool
```

True when `doc` has no parsed root node.

<div class="ref-item" id="cbor-Doc-is_null" data-of="cbor.Doc"><a class="ref-name" href="#cbor-Doc-is_null">cbor.Doc.is_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L1173" target="_blank" rel="noopener" title="cbor.Doc.is_null on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.Doc.is_null(doc: Doc, id: NodeId) -> bool
```

True iff `id` is CBOR `null`.

<div class="ref-item" id="cbor-Doc-is_undefined" data-of="cbor.Doc"><a class="ref-name" href="#cbor-Doc-is_undefined">cbor.Doc.is_undefined</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L1177" target="_blank" rel="noopener" title="cbor.Doc.is_undefined on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.Doc.is_undefined(doc: Doc, id: NodeId) -> bool
```

True iff `id` is CBOR `undefined`.

<div class="ref-item" id="cbor-Doc-kind" data-of="cbor.Doc"><a class="ref-name" href="#cbor-Doc-kind">cbor.Doc.kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L1115" target="_blank" rel="noopener" title="cbor.Doc.kind on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.Doc.kind(doc: Doc, id: NodeId) -> Kind
```

Returns the `Kind` of node `id`, or `.Null` if out of range.

<div class="ref-item" id="cbor-Doc-len" data-of="cbor.Doc"><a class="ref-name" href="#cbor-Doc-len">cbor.Doc.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L1134" target="_blank" rel="noopener" title="cbor.Doc.len on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.Doc.len(doc: Doc, id: NodeId) -> u64
```

Element count for arrays, pair count for maps, byte length for byte/text strings, else 0.

<div class="ref-item" id="cbor-Doc-map_iter" data-of="cbor.Doc"><a class="ref-name" href="#cbor-Doc-map_iter">cbor.Doc.map_iter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L1282" target="_blank" rel="noopener" title="cbor.Doc.map_iter on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.Doc.map_iter(doc: Doc, id: NodeId) -> MapIter
```

Starts an iterator over the `(key, value)` pairs of map node `id` (empty if not a map).

<div class="ref-item" id="cbor-Doc-new" data-of="cbor.Doc"><a class="ref-name" href="#cbor-Doc-new">cbor.Doc.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L196" target="_blank" rel="noopener" title="cbor.Doc.new on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.Doc.new() -> Doc
```

An empty `Doc` ready for `Doc.parse_into`.

<div class="ref-item" id="cbor-Doc-next_sibling" data-of="cbor.Doc"><a class="ref-name" href="#cbor-Doc-next_sibling">cbor.Doc.next_sibling</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L1128" target="_blank" rel="noopener" title="cbor.Doc.next_sibling on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.Doc.next_sibling(doc: Doc, id: NodeId) -> NodeId
```

Returns the next sibling `NodeId` after `id` in `O(1)`.

<div class="ref-item" id="cbor-Doc-node_count" data-of="cbor.Doc"><a class="ref-name" href="#cbor-Doc-node_count">cbor.Doc.node_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L1103" target="_blank" rel="noopener" title="cbor.Doc.node_count on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.Doc.node_count(doc: Doc) -> u64
```

Number of tape nodes stored in `doc`.

<div class="ref-item" id="cbor-Doc-parse" data-of="cbor.Doc"><a class="ref-name" href="#cbor-Doc-parse">cbor.Doc.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L202" target="_blank" rel="noopener" title="cbor.Doc.parse on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.Doc.parse(data: [u8]) -> Doc fails { Error }
```

Parses one complete CBOR item from `data` under `Options.standard`.

<div class="ref-item" id="cbor-Doc-parse_deterministic" data-of="cbor.Doc"><a class="ref-name" href="#cbor-Doc-parse_deterministic">cbor.Doc.parse_deterministic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L208" target="_blank" rel="noopener" title="cbor.Doc.parse_deterministic on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.Doc.parse_deterministic(data: [u8]) -> Doc fails { Error }
```

Parses one complete deterministic CBOR item from `data` under `Options.deterministic`.

<div class="ref-item" id="cbor-Doc-parse_into" data-of="cbor.Doc"><a class="ref-name" href="#cbor-Doc-parse_into">cbor.Doc.parse_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L235" target="_blank" rel="noopener" title="cbor.Doc.parse_into on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.Doc.parse_into(mut doc: Doc, data: [u8], options: Options) fails { Error }
```

Parses `data` into `doc`, clearing previous contents while reusing its backing capacity.

Allocates zero heap bytes when all of the following hold:
1. Retained `nodes` capacity covers both the initial estimate (capped by `options.max_items`,
   including `0`) and the actual node count, and retained `scratch` capacity covers
   concatenated indefinite-length string bytes.
2. At most 65 containers or tags are simultaneously open (the active frame plus 64 saved parent
   frames, including empty indefinite containers before their terminating break).
3. When `require_sorted_keys` is set, at most 65 maps are simultaneously open.
4. Unsorted duplicate-key tracking (`reject_duplicate_keys` when
   `!(require_canonical && !allow_indefinite && require_sorted_keys)`) is not triggered; it
   may allocate for maps with 2 or more entries or indefinite maps.

The tape is capped at `0xffff_ffff` nodes (failing with `ItemLimit { max: 0xffff_ffff }`) so
every `NodeId` and exclusive subtree end fits in `u32`. Any error clears `doc` and resets
`Doc.consumed_bytes` to `0`.

<div class="ref-item" id="cbor-Doc-parse_with" data-of="cbor.Doc"><a class="ref-name" href="#cbor-Doc-parse_with">cbor.Doc.parse_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L213" target="_blank" rel="noopener" title="cbor.Doc.parse_with on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.Doc.parse_with(data: [u8], options: Options) -> Doc fails { Error }
```

Parses one complete CBOR item from `data` under `options`.

<div class="ref-item" id="cbor-Doc-root" data-of="cbor.Doc"><a class="ref-name" href="#cbor-Doc-root">cbor.Doc.root</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L1111" target="_blank" rel="noopener" title="cbor.Doc.root on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.Doc.root(doc: Doc) -> NodeId
```

Root node id (index 0).

<div class="ref-item" id="cbor-Doc-subtree_end" data-of="cbor.Doc"><a class="ref-name" href="#cbor-Doc-subtree_end">cbor.Doc.subtree_end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L1121" target="_blank" rel="noopener" title="cbor.Doc.subtree_end on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.Doc.subtree_end(doc: Doc, id: NodeId) -> u64
```

Returns the tape index immediately past the subtree rooted at `id` in `O(1)`.

<div class="ref-item" id="cbor-Doc-tag_child" data-of="cbor.Doc"><a class="ref-name" href="#cbor-Doc-tag_child">cbor.Doc.tag_child</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L1242" target="_blank" rel="noopener" title="cbor.Doc.tag_child on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.Doc.tag_child(doc: Doc, id: NodeId) -> Option<NodeId>
```

The child node wrapped by semantic tag `id`.

<div class="ref-item" id="cbor-Doc-tag_number" data-of="cbor.Doc"><a class="ref-name" href="#cbor-Doc-tag_number">cbor.Doc.tag_number</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L1238" target="_blank" rel="noopener" title="cbor.Doc.tag_number on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.Doc.tag_number(doc: Doc, id: NodeId) -> Option<u64>
```

Tag number if `id` is a semantic tag (major type 6).

<div class="ref-item" id="cbor-Doc-to_value" data-of="cbor.Doc"><a class="ref-name" href="#cbor-Doc-to_value">cbor.Doc.to_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/value.blood#L140" target="_blank" rel="noopener" title="cbor.Doc.to_value on GitHub">pkg/cbor/value.blood ↗</a></div>

```blood sig
pub fn cbor.Doc.to_value(doc: Doc, id: NodeId, data: [u8]) -> Value
```

Converts node `id` of a parsed `Doc` into an owned `Value`.

</div>

<div class="ref-item" id="cbor-Encoder"><a class="ref-name" href="#cbor-Encoder">cbor.Encoder</a><a class="ref-of" href="#of-cbor-Encoder">35 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/encoder.blood#L6" target="_blank" rel="noopener" title="cbor.Encoder on GitHub">pkg/cbor/encoder.blood ↗</a></div>

```blood sig
pub struct cbor.Encoder
```

Owning CBOR byte encoder backed by a contiguous `Vec<u8>` buffer.

<div class="ref-members" id="of-cbor-Encoder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="cbor-Encoder-array" data-of="cbor.Encoder"><a class="ref-name" href="#cbor-Encoder-array">cbor.Encoder.array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/encoder.blood#L137" target="_blank" rel="noopener" title="cbor.Encoder.array on GitHub">pkg/cbor/encoder.blood ↗</a></div>

```blood sig
pub fn cbor.Encoder.array(mut e: Encoder, len: u64)
```

Encodes a definite-length array header (major type 4) for `len` following items.

<div class="ref-item" id="cbor-Encoder-begin_array" data-of="cbor.Encoder"><a class="ref-name" href="#cbor-Encoder-begin_array">cbor.Encoder.begin_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/encoder.blood#L232" target="_blank" rel="noopener" title="cbor.Encoder.begin_array on GitHub">pkg/cbor/encoder.blood ↗</a></div>

```blood sig
pub fn cbor.Encoder.begin_array(mut e: Encoder)
```

Begins an indefinite-length array (`0x9f`); terminate with `end_indef`.

<div class="ref-item" id="cbor-Encoder-begin_bytes" data-of="cbor.Encoder"><a class="ref-name" href="#cbor-Encoder-begin_bytes">cbor.Encoder.begin_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/encoder.blood#L223" target="_blank" rel="noopener" title="cbor.Encoder.begin_bytes on GitHub">pkg/cbor/encoder.blood ↗</a></div>

```blood sig
pub fn cbor.Encoder.begin_bytes(mut e: Encoder)
```

Begins an indefinite-length byte string (`0x5f`); follow with definite `bytes` chunks and
`end_indef`.

<div class="ref-item" id="cbor-Encoder-begin_map" data-of="cbor.Encoder"><a class="ref-name" href="#cbor-Encoder-begin_map">cbor.Encoder.begin_map</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/encoder.blood#L236" target="_blank" rel="noopener" title="cbor.Encoder.begin_map on GitHub">pkg/cbor/encoder.blood ↗</a></div>

```blood sig
pub fn cbor.Encoder.begin_map(mut e: Encoder)
```

Begins an indefinite-length map (`0xbf`); terminate with `end_indef`.

<div class="ref-item" id="cbor-Encoder-begin_text" data-of="cbor.Encoder"><a class="ref-name" href="#cbor-Encoder-begin_text">cbor.Encoder.begin_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/encoder.blood#L228" target="_blank" rel="noopener" title="cbor.Encoder.begin_text on GitHub">pkg/cbor/encoder.blood ↗</a></div>

```blood sig
pub fn cbor.Encoder.begin_text(mut e: Encoder)
```

Begins an indefinite-length text string (`0x7f`); follow with definite `text` chunks and
`end_indef`.

<div class="ref-item" id="cbor-Encoder-bool" data-of="cbor.Encoder"><a class="ref-name" href="#cbor-Encoder-bool">cbor.Encoder.bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/encoder.blood#L155" target="_blank" rel="noopener" title="cbor.Encoder.bool on GitHub">pkg/cbor/encoder.blood ↗</a></div>

```blood sig
pub fn cbor.Encoder.bool(mut e: Encoder, v: bool)
```

Encodes a boolean (`0xf4` for `false`, `0xf5` for `true`).

<div class="ref-item" id="cbor-Encoder-bytes" data-of="cbor.Encoder"><a class="ref-name" href="#cbor-Encoder-bytes">cbor.Encoder.bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/encoder.blood#L116" target="_blank" rel="noopener" title="cbor.Encoder.bytes on GitHub">pkg/cbor/encoder.blood ↗</a></div>

```blood sig
pub fn cbor.Encoder.bytes(mut e: Encoder, data: [u8])
```

Encodes a definite-length byte string (major type 2).

<div class="ref-item" id="cbor-Encoder-clear" data-of="cbor.Encoder"><a class="ref-name" href="#cbor-Encoder-clear">cbor.Encoder.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/encoder.blood#L42" target="_blank" rel="noopener" title="cbor.Encoder.clear on GitHub">pkg/cbor/encoder.blood ↗</a></div>

```blood sig
pub fn cbor.Encoder.clear(mut e: Encoder)
```

Clears written bytes while retaining buffer capacity.

<div class="ref-item" id="cbor-Encoder-end_indef" data-of="cbor.Encoder"><a class="ref-name" href="#cbor-Encoder-end_indef">cbor.Encoder.end_indef</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/encoder.blood#L240" target="_blank" rel="noopener" title="cbor.Encoder.end_indef on GitHub">pkg/cbor/encoder.blood ↗</a></div>

```blood sig
pub fn cbor.Encoder.end_indef(mut e: Encoder)
```

Writes the CBOR indefinite-length break stop code (`0xff`).

<div class="ref-item" id="cbor-Encoder-f16_bits" data-of="cbor.Encoder"><a class="ref-name" href="#cbor-Encoder-f16_bits">cbor.Encoder.f16_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/encoder.blood#L186" target="_blank" rel="noopener" title="cbor.Encoder.f16_bits on GitHub">pkg/cbor/encoder.blood ↗</a></div>

```blood sig
pub fn cbor.Encoder.f16_bits(mut e: Encoder, bits: u16)
```

Encodes an IEEE 754 binary16 float from its raw 16-bit representation (`0xf9` + 2 BE bytes).

<div class="ref-item" id="cbor-Encoder-f32" data-of="cbor.Encoder"><a class="ref-name" href="#cbor-Encoder-f32">cbor.Encoder.f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/encoder.blood#L192" target="_blank" rel="noopener" title="cbor.Encoder.f32 on GitHub">pkg/cbor/encoder.blood ↗</a></div>

```blood sig
pub fn cbor.Encoder.f32(mut e: Encoder, v: f32)
```

Encodes an IEEE 754 binary32 float unconditionally (`0xfa` + 4 BE bytes).

<div class="ref-item" id="cbor-Encoder-f64" data-of="cbor.Encoder"><a class="ref-name" href="#cbor-Encoder-f64">cbor.Encoder.f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/encoder.blood#L199" target="_blank" rel="noopener" title="cbor.Encoder.f64 on GitHub">pkg/cbor/encoder.blood ↗</a></div>

```blood sig
pub fn cbor.Encoder.f64(mut e: Encoder, v: f64)
```

Encodes an IEEE 754 binary64 float unconditionally (`0xfb` + 8 BE bytes).

<div class="ref-item" id="cbor-Encoder-finish" data-of="cbor.Encoder"><a class="ref-name" href="#cbor-Encoder-finish">cbor.Encoder.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/encoder.blood#L50" target="_blank" rel="noopener" title="cbor.Encoder.finish on GitHub">pkg/cbor/encoder.blood ↗</a></div>

```blood sig
pub fn cbor.Encoder.finish(move e: Encoder) -> Vec<u8>
```

Consumes the encoder and returns the encoded bytes as `Vec<u8>`.

<div class="ref-item" id="cbor-Encoder-finish_bytes" data-of="cbor.Encoder"><a class="ref-name" href="#cbor-Encoder-finish_bytes">cbor.Encoder.finish_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/encoder.blood#L57" target="_blank" rel="noopener" title="cbor.Encoder.finish_bytes on GitHub">pkg/cbor/encoder.blood ↗</a></div>

```blood sig
pub fn cbor.Encoder.finish_bytes(move e: Encoder) -> std.bytes.Bytes
```

Consumes the encoder and returns the encoded bytes as `std.bytes.Bytes`.

<div class="ref-item" id="cbor-Encoder-float_preferred" data-of="cbor.Encoder"><a class="ref-name" href="#cbor-Encoder-float_preferred">cbor.Encoder.float_preferred</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/encoder.blood#L208" target="_blank" rel="noopener" title="cbor.Encoder.float_preferred on GitHub">pkg/cbor/encoder.blood ↗</a></div>

```blood sig
pub fn cbor.Encoder.float_preferred(mut e: Encoder, v: f64)
```

Encodes `v` in the shortest IEEE 754 representation (binary16, binary32, or binary64) that
preserves its exact value (RFC 8949 Section 4.2.1), mapping any NaN to `0xf9 0x7e 0x00` per
the Section 4.2.2 single-NaN policy.

<div class="ref-item" id="cbor-Encoder-from_bytes" data-of="cbor.Encoder"><a class="ref-name" href="#cbor-Encoder-from_bytes">cbor.Encoder.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/encoder.blood#L24" target="_blank" rel="noopener" title="cbor.Encoder.from_bytes on GitHub">pkg/cbor/encoder.blood ↗</a></div>

```blood sig
pub fn cbor.Encoder.from_bytes(move out: std.bytes.Bytes) -> Encoder
```

Builds an encoder appending to existing bytes.

<div class="ref-item" id="cbor-Encoder-i64" data-of="cbor.Encoder"><a class="ref-name" href="#cbor-Encoder-i64">cbor.Encoder.i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/encoder.blood#L100" target="_blank" rel="noopener" title="cbor.Encoder.i64 on GitHub">pkg/cbor/encoder.blood ↗</a></div>

```blood sig
pub fn cbor.Encoder.i64(mut e: Encoder, v: i64)
```

Encodes a signed 64-bit integer using major type 0 for `v >= 0` and major type 1 for `v < 0`.

<div class="ref-item" id="cbor-Encoder-is_empty" data-of="cbor.Encoder"><a class="ref-name" href="#cbor-Encoder-is_empty">cbor.Encoder.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/encoder.blood#L34" target="_blank" rel="noopener" title="cbor.Encoder.is_empty on GitHub">pkg/cbor/encoder.blood ↗</a></div>

```blood sig
pub fn cbor.Encoder.is_empty(e: Encoder) -> bool
```

True when no bytes have been written.

<div class="ref-item" id="cbor-Encoder-len" data-of="cbor.Encoder"><a class="ref-name" href="#cbor-Encoder-len">cbor.Encoder.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/encoder.blood#L30" target="_blank" rel="noopener" title="cbor.Encoder.len on GitHub">pkg/cbor/encoder.blood ↗</a></div>

```blood sig
pub fn cbor.Encoder.len(e: Encoder) -> u64
```

Number of encoded bytes written so far.

<div class="ref-item" id="cbor-Encoder-map" data-of="cbor.Encoder"><a class="ref-name" href="#cbor-Encoder-map">cbor.Encoder.map</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/encoder.blood#L143" target="_blank" rel="noopener" title="cbor.Encoder.map on GitHub">pkg/cbor/encoder.blood ↗</a></div>

```blood sig
pub fn cbor.Encoder.map(mut e: Encoder, len: u64)
```

Encodes a definite-length map header (major type 5) for `len` following key-value pairs.

<div class="ref-item" id="cbor-Encoder-neg" data-of="cbor.Encoder"><a class="ref-name" href="#cbor-Encoder-neg">cbor.Encoder.neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/encoder.blood#L94" target="_blank" rel="noopener" title="cbor.Encoder.neg on GitHub">pkg/cbor/encoder.blood ↗</a></div>

```blood sig
pub fn cbor.Encoder.neg(mut e: Encoder, n: u64)
```

Encodes a negative integer `-1 - n` (major type 1) in minimal RFC 8949 form.

<div class="ref-item" id="cbor-Encoder-new" data-of="cbor.Encoder"><a class="ref-name" href="#cbor-Encoder-new">cbor.Encoder.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/encoder.blood#L12" target="_blank" rel="noopener" title="cbor.Encoder.new on GitHub">pkg/cbor/encoder.blood ↗</a></div>

```blood sig
pub fn cbor.Encoder.new() -> Encoder
```

A fresh empty encoder.

<div class="ref-item" id="cbor-Encoder-null" data-of="cbor.Encoder"><a class="ref-name" href="#cbor-Encoder-null">cbor.Encoder.null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/encoder.blood#L161" target="_blank" rel="noopener" title="cbor.Encoder.null on GitHub">pkg/cbor/encoder.blood ↗</a></div>

```blood sig
pub fn cbor.Encoder.null(mut e: Encoder)
```

Encodes `null` (`0xf6`).

<div class="ref-item" id="cbor-Encoder-raw" data-of="cbor.Encoder"><a class="ref-name" href="#cbor-Encoder-raw">cbor.Encoder.raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/encoder.blood#L82" target="_blank" rel="noopener" title="cbor.Encoder.raw on GitHub">pkg/cbor/encoder.blood ↗</a></div>

```blood sig
pub fn cbor.Encoder.raw(mut e: Encoder, bytes: [u8])
```

Appends raw pre-encoded CBOR bytes verbatim without validation.

<div class="ref-item" id="cbor-Encoder-reserve" data-of="cbor.Encoder"><a class="ref-name" href="#cbor-Encoder-reserve">cbor.Encoder.reserve</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/encoder.blood#L46" target="_blank" rel="noopener" title="cbor.Encoder.reserve on GitHub">pkg/cbor/encoder.blood ↗</a></div>

```blood sig
pub fn cbor.Encoder.reserve(mut e: Encoder, spare: u64)
```

Ensures room for at least `spare` additional bytes.

<div class="ref-item" id="cbor-Encoder-simple" data-of="cbor.Encoder"><a class="ref-name" href="#cbor-Encoder-simple">cbor.Encoder.simple</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/encoder.blood#L174" target="_blank" rel="noopener" title="cbor.Encoder.simple on GitHub">pkg/cbor/encoder.blood ↗</a></div>

```blood sig
pub fn cbor.Encoder.simple(mut e: Encoder, v: u8) fails { Error }
```

Encodes a simple value (major type 7). Rejects reserved range `24..=31` per
RFC 8949 Section 3.3.

<div class="ref-item" id="cbor-Encoder-tag" data-of="cbor.Encoder"><a class="ref-name" href="#cbor-Encoder-tag">cbor.Encoder.tag</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/encoder.blood#L149" target="_blank" rel="noopener" title="cbor.Encoder.tag on GitHub">pkg/cbor/encoder.blood ↗</a></div>

```blood sig
pub fn cbor.Encoder.tag(mut e: Encoder, tag: u64)
```

Encodes a semantic tag header (major type 6) preceding one tagged item.

<div class="ref-item" id="cbor-Encoder-text" data-of="cbor.Encoder"><a class="ref-name" href="#cbor-Encoder-text">cbor.Encoder.text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/encoder.blood#L122" target="_blank" rel="noopener" title="cbor.Encoder.text on GitHub">pkg/cbor/encoder.blood ↗</a></div>

```blood sig
pub fn cbor.Encoder.text(mut e: Encoder, s: str)
```

Encodes a definite-length UTF-8 text string (major type 3).

<div class="ref-item" id="cbor-Encoder-text_bytes" data-of="cbor.Encoder"><a class="ref-name" href="#cbor-Encoder-text_bytes">cbor.Encoder.text_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/encoder.blood#L130" target="_blank" rel="noopener" title="cbor.Encoder.text_bytes on GitHub">pkg/cbor/encoder.blood ↗</a></div>

```blood sig
pub fn cbor.Encoder.text_bytes(mut e: Encoder, utf8: [u8]) fails { Error }
```

Validates `utf8` as RFC 3629 UTF-8 and encodes it as a definite-length text string
(major type 3).

<div class="ref-item" id="cbor-Encoder-u64" data-of="cbor.Encoder"><a class="ref-name" href="#cbor-Encoder-u64">cbor.Encoder.u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/encoder.blood#L88" target="_blank" rel="noopener" title="cbor.Encoder.u64 on GitHub">pkg/cbor/encoder.blood ↗</a></div>

```blood sig
pub fn cbor.Encoder.u64(mut e: Encoder, v: u64)
```

Encodes an unsigned integer (major type 0) in minimal RFC 8949 form.

<div class="ref-item" id="cbor-Encoder-undefined" data-of="cbor.Encoder"><a class="ref-name" href="#cbor-Encoder-undefined">cbor.Encoder.undefined</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/encoder.blood#L167" target="_blank" rel="noopener" title="cbor.Encoder.undefined on GitHub">pkg/cbor/encoder.blood ↗</a></div>

```blood sig
pub fn cbor.Encoder.undefined(mut e: Encoder)
```

Encodes `undefined` (`0xf7`).

<div class="ref-item" id="cbor-Encoder-value" data-of="cbor.Encoder"><a class="ref-name" href="#cbor-Encoder-value">cbor.Encoder.value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/value.blood#L209" target="_blank" rel="noopener" title="cbor.Encoder.value on GitHub">pkg/cbor/value.blood ↗</a></div>

```blood sig
pub fn cbor.Encoder.value(mut enc: Encoder, v: Value) fails { Error }
```

Encodes `v` into `enc` using minimal integers, definite containers, and preferred floats
(preserving map entry order without sorting).

<div class="ref-item" id="cbor-Encoder-value_deterministic" data-of="cbor.Encoder"><a class="ref-name" href="#cbor-Encoder-value_deterministic">cbor.Encoder.value_deterministic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/value.blood#L255" target="_blank" rel="noopener" title="cbor.Encoder.value_deterministic on GitHub">pkg/cbor/value.blood ↗</a></div>

```blood sig
pub fn cbor.Encoder.value_deterministic(mut enc: Encoder, v: Value) fails { Error }
```

Encodes `v` into `enc` in RFC 8949 Section 4.2 Core Deterministic Encoding form:
minimal integers/lengths/tags, preferred shortest floats with canonical NaN `0xf9 0x7e 0x00`,
definite containers, and map keys sorted in bytewise lexicographic order (rejecting duplicates).

<div class="ref-item" id="cbor-Encoder-view_of" data-of="cbor.Encoder"><a class="ref-name" href="#cbor-Encoder-view_of">cbor.Encoder.view_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/encoder.blood#L38" target="_blank" rel="noopener" title="cbor.Encoder.view_of on GitHub">pkg/cbor/encoder.blood ↗</a></div>

```blood sig
pub fn cbor.Encoder.view_of(e: Encoder) -> [u8]
```

The encoded bytes written so far, borrowed.

<div class="ref-item" id="cbor-Encoder-with_capacity" data-of="cbor.Encoder"><a class="ref-name" href="#cbor-Encoder-with_capacity">cbor.Encoder.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/encoder.blood#L18" target="_blank" rel="noopener" title="cbor.Encoder.with_capacity on GitHub">pkg/cbor/encoder.blood ↗</a></div>

```blood sig
pub fn cbor.Encoder.with_capacity(cap: u64) -> Encoder
```

A fresh encoder with room for at least `cap` bytes.

</div>

<div class="ref-item" id="cbor-Error"><a class="ref-name" href="#cbor-Error">cbor.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/types.blood#L229" target="_blank" rel="noopener" title="cbor.Error on GitHub">pkg/cbor/types.blood ↗</a></div>

```blood sig
pub struct cbor.Error { at: u64, fault: Fault }
```

A CBOR error paired with the absolute byte offset `at` where the fault occurred.

<div class="ref-item" id="cbor-MapEntry"><a class="ref-name" href="#cbor-MapEntry">cbor.MapEntry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/value.blood#L6" target="_blank" rel="noopener" title="cbor.MapEntry on GitHub">pkg/cbor/value.blood ↗</a></div>

```blood sig
pub struct cbor.MapEntry { key: Value, value: Value }
```

One key-value pair inside `Value.Map`.

<div class="ref-item" id="cbor-MapIter"><a class="ref-name" href="#cbor-MapIter">cbor.MapIter</a><a class="ref-of" href="#of-cbor-MapIter">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L1275" target="_blank" rel="noopener" title="cbor.MapIter on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub struct cbor.MapIter
```

Forward iterator over the `(key, value)` pairs of a map node.

<div class="ref-members" id="of-cbor-MapIter">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="cbor-MapIter-next" data-of="cbor.MapIter"><a class="ref-name" href="#cbor-MapIter-next">cbor.MapIter.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L1289" target="_blank" rel="noopener" title="cbor.MapIter.next on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.MapIter.next(mut it: MapIter, doc: Doc) -> Option<(NodeId, NodeId)>
```

Advances `it`, returning the next `(key_id, value_id)` pair.

</div>

<div class="ref-item" id="cbor-NodeId"><a class="ref-name" href="#cbor-NodeId">cbor.NodeId</a><a class="ref-of" href="#of-cbor-NodeId">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L13" target="_blank" rel="noopener" title="cbor.NodeId on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub struct cbor.NodeId
```

Dense 32-bit index identifying one node inside a `Doc`.

<div class="ref-members" id="of-cbor-NodeId">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="cbor-NodeId-index" data-of="cbor.NodeId"><a class="ref-name" href="#cbor-NodeId-index">cbor.NodeId.index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L19" target="_blank" rel="noopener" title="cbor.NodeId.index on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.NodeId.index(id: NodeId) -> u64
```

Returns the zero-based tape index of `id`.

<div class="ref-item" id="cbor-NodeId-root" data-of="cbor.NodeId"><a class="ref-name" href="#cbor-NodeId-root">cbor.NodeId.root</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood#L23" target="_blank" rel="noopener" title="cbor.NodeId.root on GitHub">pkg/cbor/doc.blood ↗</a></div>

```blood sig
pub fn cbor.NodeId.root() -> NodeId
```

The root node identifier (`0`).

</div>

<div class="ref-item" id="cbor-Options"><a class="ref-name" href="#cbor-Options">cbor.Options</a><a class="ref-of" href="#of-cbor-Options">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/types.blood#L151" target="_blank" rel="noopener" title="cbor.Options on GitHub">pkg/cbor/types.blood ↗</a></div>

```blood sig
pub struct cbor.Options { max_bytes: u64, max_depth: u64, max_items: u64, max_string_bytes: u64, allow_indefinite: bool, require_canonical: bool, require_sorted_keys: bool, reject_duplicate_keys: bool, allow_trailing: bool }
```

Bounded decoding and validation policy shared by `Decoder`, `Doc`, `StreamDecoder`,
`validate`, and `decode_with`.

`Decoder.new` checks `max_bytes`, `Decoder.expect_end` checks `allow_trailing`, and
`next`, `for_each`, and typed readers enforce `max_items`, `max_string_bytes` (including
assembled indefinite strings in `bytes` and `text`), `allow_indefinite`, and
`require_canonical`, while omitting `max_depth`, `require_sorted_keys`,
`reject_duplicate_keys`, and container framing (`bytes_slice`/`str_slice` reject indefinite
strings). `Decoder.skip` enforces the full container and map-key policy on a single item,
while `validate`, `Doc`, `decode_with`, and `StreamDecoder` enforce the full policy
including `allow_trailing`.

- `max_bytes: u64`: Largest accepted input slice, or maximum cumulative bytes decoded by `StreamDecoder` (which also defaults `try_push`'s `max_buffer_bytes` to `max_bytes` unless overridden via `StreamDecoder.with_buffer_limit`).
- `max_depth: u64`: Maximum nesting depth of arrays, maps, tags, and indefinite-length strings.
- `max_items: u64`: Maximum total CBOR data items decoded or skipped.
- `max_string_bytes: u64`: Maximum byte length of a single byte or text string (including assembled indefinite strings).
- `allow_indefinite: bool`: Whether indefinite-length byte strings, text strings, arrays, and maps are accepted.
- `require_canonical: bool`: When true, enforce RFC 8949 Section 4.2.1 preferred minimal encodings for integers, lengths, tags, and floats, plus the Section 4.2.2 single-NaN policy (`0xf9 0x7e 0x00`).
- `require_sorted_keys: bool`: When true, require map keys in strictly ascending RFC 8949 Section 4.2.1 bytewise lexicographic order of their encoded CBOR bytes (implies no byte-identical duplicates; combine with `require_canonical` + `!allow_indefinite` or `reject_duplicate_keys` to also reject semantically equal keys encoded differently).
- `reject_duplicate_keys: bool`: When true, reject duplicate keys inside any map.
- `allow_trailing: bool`: When true, permit trailing bytes after the root item (RFC 8742 CBOR sequences).

<div class="ref-members" id="of-cbor-Options">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="cbor-Options-deterministic" data-of="cbor.Options"><a class="ref-name" href="#cbor-Options-deterministic">cbor.Options.deterministic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/types.blood#L185" target="_blank" rel="noopener" title="cbor.Options.deterministic on GitHub">pkg/cbor/types.blood ↗</a></div>

```blood sig
pub fn cbor.Options.deterministic() -> Options
```

Strict RFC 8949 Section 4.2 Core Deterministic Encoding policy: definite-length only,
shortest integer/length/tag/float forms, canonical NaN, and strictly sorted unique map keys.

<div class="ref-item" id="cbor-Options-sequence" data-of="cbor.Options"><a class="ref-name" href="#cbor-Options-sequence">cbor.Options.sequence</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/types.blood#L196" target="_blank" rel="noopener" title="cbor.Options.sequence on GitHub">pkg/cbor/types.blood ↗</a></div>

```blood sig
pub fn cbor.Options.sequence() -> Options
```

Standard limits permitting trailing bytes for RFC 8742 CBOR sequences.

<div class="ref-item" id="cbor-Options-standard" data-of="cbor.Options"><a class="ref-name" href="#cbor-Options-standard">cbor.Options.standard</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/types.blood#L180" target="_blank" rel="noopener" title="cbor.Options.standard on GitHub">pkg/cbor/types.blood ↗</a></div>

```blood sig
pub fn cbor.Options.standard() -> Options
```

Standard RFC 8949 limits: 16 MiB input/strings, depth 64, 1,048,576 items, indefinite allowed.

</div>

<div class="ref-item" id="cbor-StreamDecoder"><a class="ref-name" href="#cbor-StreamDecoder">cbor.StreamDecoder</a><a class="ref-of" href="#of-cbor-StreamDecoder">13 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/stream.blood#L37" target="_blank" rel="noopener" title="cbor.StreamDecoder on GitHub">pkg/cbor/stream.blood ↗</a></div>

```blood sig
pub struct cbor.StreamDecoder { buf: std.Vec<u8>, .. }
```

Stateful incremental CBOR decoder supporting arbitrary chunk boundaries (including 1 byte
at a time), full container/tag/indefinite-chunk framing validation, and configurable limits.

Uses an inline 16-level container stack with zero heap stack allocation for definite streams
under plain options, spilling seamlessly to a general frame stack when indefinite containers,
depth > 16, `require_canonical`, or map-key ordering/uniqueness checks are active.

<div class="ref-members" id="of-cbor-StreamDecoder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="cbor-StreamDecoder-buffer" data-of="cbor.StreamDecoder"><a class="ref-name" href="#cbor-StreamDecoder-buffer">cbor.StreamDecoder.buffer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/stream.blood#L113" target="_blank" rel="noopener" title="cbor.StreamDecoder.buffer on GitHub">pkg/cbor/stream.blood ↗</a></div>

```blood sig
pub fn cbor.StreamDecoder.buffer(s: StreamDecoder) -> [u8]
```

Borrowed backing buffer slice indexed by `Event.Bytes` and `Event.Text` spans returned from
`StreamDecoder.next`. Valid until the next `push` or `try_push`.

<div class="ref-item" id="cbor-StreamDecoder-buffered_bytes" data-of="cbor.StreamDecoder"><a class="ref-name" href="#cbor-StreamDecoder-buffered_bytes">cbor.StreamDecoder.buffered_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/stream.blood#L105" target="_blank" rel="noopener" title="cbor.StreamDecoder.buffered_bytes on GitHub">pkg/cbor/stream.blood ↗</a></div>

```blood sig
pub fn cbor.StreamDecoder.buffered_bytes(s: StreamDecoder) -> u64
```

Number of unread bytes currently buffered.

<div class="ref-item" id="cbor-StreamDecoder-depth" data-of="cbor.StreamDecoder"><a class="ref-name" href="#cbor-StreamDecoder-depth">cbor.StreamDecoder.depth</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/stream.blood#L121" target="_blank" rel="noopener" title="cbor.StreamDecoder.depth on GitHub">pkg/cbor/stream.blood ↗</a></div>

```blood sig
pub fn cbor.StreamDecoder.depth(s: StreamDecoder) -> u64
```

Current container/tag nesting depth.

<div class="ref-item" id="cbor-StreamDecoder-drain" data-of="cbor.StreamDecoder"><a class="ref-name" href="#cbor-StreamDecoder-drain">cbor.StreamDecoder.drain</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/stream.blood#L337" target="_blank" rel="noopener" title="cbor.StreamDecoder.drain on GitHub">pkg/cbor/stream.blood ↗</a></div>

```blood sig
pub fn cbor.StreamDecoder.drain(mut s: StreamDecoder, on_event: (Event, [u8]) -> () from { on_event }) -> Step fails { Error }
```

Drains every complete `Event` currently buffered in `s` to `on_event(event, buffer)` in a
register-hoisted, block-expanded loop, returning `.NeedMore` or `.Eof` when the buffer is
exhausted. Enforces the exact same RFC 8949 framing, UTF-8, bounds, and deterministic rules
as `next`.

<div class="ref-item" id="cbor-StreamDecoder-finish" data-of="cbor.StreamDecoder"><a class="ref-name" href="#cbor-StreamDecoder-finish">cbor.StreamDecoder.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/stream.blood#L150" target="_blank" rel="noopener" title="cbor.StreamDecoder.finish on GitHub">pkg/cbor/stream.blood ↗</a></div>

```blood sig
pub fn cbor.StreamDecoder.finish(mut s: StreamDecoder)
```

Marks physical end of input. Subsequent `next()` calls drain remaining events and either
return `Step.Eof` or fail `UnexpectedEof` if a token or container is incomplete.

<div class="ref-item" id="cbor-StreamDecoder-is_finished" data-of="cbor.StreamDecoder"><a class="ref-name" href="#cbor-StreamDecoder-is_finished">cbor.StreamDecoder.is_finished</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/stream.blood#L117" target="_blank" rel="noopener" title="cbor.StreamDecoder.is_finished on GitHub">pkg/cbor/stream.blood ↗</a></div>

```blood sig
pub fn cbor.StreamDecoder.is_finished(s: StreamDecoder) -> bool
```

True after `StreamDecoder.finish` has been called.

<div class="ref-item" id="cbor-StreamDecoder-new" data-of="cbor.StreamDecoder"><a class="ref-name" href="#cbor-StreamDecoder-new">cbor.StreamDecoder.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/stream.blood#L61" target="_blank" rel="noopener" title="cbor.StreamDecoder.new on GitHub">pkg/cbor/stream.blood ↗</a></div>

```blood sig
pub fn cbor.StreamDecoder.new() -> StreamDecoder
```

Creates a `StreamDecoder` with `Options.standard`.

<div class="ref-item" id="cbor-StreamDecoder-next" data-of="cbor.StreamDecoder"><a class="ref-name" href="#cbor-StreamDecoder-next">cbor.StreamDecoder.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/stream.blood#L158" target="_blank" rel="noopener" title="cbor.StreamDecoder.next on GitHub">pkg/cbor/stream.blood ↗</a></div>

```blood sig
pub fn cbor.StreamDecoder.next(mut s: StreamDecoder) -> Step fails { Error }
```

Pulls the next `Step` from the incremental stream.

Decodes plain definite items directly on the inline stack and falls through to the general
path for EOF, truncation, limits, indefinite items, canonical checks, and map-key tracking.
Any decoding failure latches the decoder into `WrongState` for subsequent calls.

<div class="ref-item" id="cbor-StreamDecoder-offset" data-of="cbor.StreamDecoder"><a class="ref-name" href="#cbor-StreamDecoder-offset">cbor.StreamDecoder.offset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/stream.blood#L101" target="_blank" rel="noopener" title="cbor.StreamDecoder.offset on GitHub">pkg/cbor/stream.blood ↗</a></div>

```blood sig
pub fn cbor.StreamDecoder.offset(s: StreamDecoder) -> u64
```

Absolute byte offset of the next unread byte in the stream.

<div class="ref-item" id="cbor-StreamDecoder-push" data-of="cbor.StreamDecoder"><a class="ref-name" href="#cbor-StreamDecoder-push">cbor.StreamDecoder.push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/stream.blood#L130" target="_blank" rel="noopener" title="cbor.StreamDecoder.push on GitHub">pkg/cbor/stream.blood ↗</a></div>

```blood sig
pub fn cbor.StreamDecoder.push(mut s: StreamDecoder, chunk: [u8]) fails { Error }
```

Appends `chunk` to the stream buffer (compacting consumed bytes first). Does not enforce
`max_buffer_bytes` (use `StreamDecoder.try_push` for bounded buffering); decoding remains
subject to the cumulative `options.max_bytes` limit (failing `InputTooLarge` unless an earlier
check applies first, such as `TrailingBytes` after a completed root or
`ItemLimit`/`StringTooLarge` when a token's first byte still fits).

<div class="ref-item" id="cbor-StreamDecoder-try_push" data-of="cbor.StreamDecoder"><a class="ref-name" href="#cbor-StreamDecoder-try_push">cbor.StreamDecoder.try_push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/stream.blood#L137" target="_blank" rel="noopener" title="cbor.StreamDecoder.try_push on GitHub">pkg/cbor/stream.blood ↗</a></div>

```blood sig
pub fn cbor.StreamDecoder.try_push(mut s: StreamDecoder, chunk: [u8]) fails { Error }
```

Appends `chunk` if unread bytes plus `chunk.len()` stays within `max_buffer_bytes`; otherwise
fails `BufferTooLarge` without mutating or poisoning the decoder.

<div class="ref-item" id="cbor-StreamDecoder-with_buffer_limit" data-of="cbor.StreamDecoder"><a class="ref-name" href="#cbor-StreamDecoder-with_buffer_limit">cbor.StreamDecoder.with_buffer_limit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/stream.blood#L75" target="_blank" rel="noopener" title="cbor.StreamDecoder.with_buffer_limit on GitHub">pkg/cbor/stream.blood ↗</a></div>

```blood sig
pub fn cbor.StreamDecoder.with_buffer_limit(options: Options, max_buffer_bytes: u64) -> StreamDecoder
```

Creates a `StreamDecoder` with `options` and an explicit unread-buffer limit for `try_push`.
`options.max_bytes` still bounds total cumulative bytes decoded across the stream, while
`max_buffer_bytes` bounds only currently unread buffered bytes.

<div class="ref-item" id="cbor-StreamDecoder-with_options" data-of="cbor.StreamDecoder"><a class="ref-name" href="#cbor-StreamDecoder-with_options">cbor.StreamDecoder.with_options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/stream.blood#L68" target="_blank" rel="noopener" title="cbor.StreamDecoder.with_options on GitHub">pkg/cbor/stream.blood ↗</a></div>

```blood sig
pub fn cbor.StreamDecoder.with_options(options: Options) -> StreamDecoder
```

Creates a `StreamDecoder` with `options` (and `max_buffer_bytes = options.max_bytes` for
`try_push`).

</div>


## Enums

<div class="ref-item" id="cbor-Event"><a class="ref-name" href="#cbor-Event">cbor.Event</a><a class="ref-of" href="#of-cbor-Event">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/types.blood#L240" target="_blank" rel="noopener" title="cbor.Event on GitHub">pkg/cbor/types.blood ↗</a></div>

```blood sig
pub enum cbor.Event { Unsigned { value: u64 }, Negative { value: u64 }, Bytes { start: u64, len: u64 }, BytesIndef, Text { start: u64, len: u64 }, TextIndef, Array { len: std.Option<u64> }, Map { len: std.Option<u64> }, Tag { tag: u64 }, Bool { value: bool }, Null, Undefined, Simple { value: u8 }, Float16 { bits: u16 }, Float32 { value: f32 }, Float64 { value: f64 }, Break }
```

One pull event emitted by `Decoder.next` or `StreamDecoder.next`.

For `Bytes` and `Text`, `start` and `len` index the slice passed to `Decoder.next`
(or `StreamDecoder.buffer` until the next `push`). Text payloads are already validated
as RFC 3629 UTF-8 before the event is returned.

- `Negative { value: u64 }`: Negative integer `-1 - value` (full RFC 8949 range `-2^64 ..= -1`).
- `Array { len: std.Option<u64> }`: Array header: `.Some(n)` for definite length, `.None` for indefinite length.
- `Map { len: std.Option<u64> }`: Map header: `.Some(n)` for definite pair count, `.None` for indefinite length.

<div class="ref-members" id="of-cbor-Event">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="cbor-Event-kind" data-of="cbor.Event"><a class="ref-name" href="#cbor-Event-kind">cbor.Event.kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/types.blood#L273" target="_blank" rel="noopener" title="cbor.Event.kind on GitHub">pkg/cbor/types.blood ↗</a></div>

```blood sig
pub fn cbor.Event.kind(e: Event) -> Kind
```

Returns the logical `Kind` of an `Event`.

</div>

<div class="ref-item" id="cbor-Fault"><a class="ref-name" href="#cbor-Fault">cbor.Fault</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/types.blood#L202" target="_blank" rel="noopener" title="cbor.Fault on GitHub">pkg/cbor/types.blood ↗</a></div>

```blood sig
pub enum cbor.Fault { UnexpectedEof, ReservedAdditionalInfo { ai: u8 }, InvalidIndefinite { major: u8 }, UnexpectedBreak, InvalidSimpleValue { value: u8 }, InvalidChunk { expected_major: u8, got_major: u8 }, OddMapLength, InvalidUtf8, TrailingBytes, NonCanonicalInteger, NonCanonicalFloat, IndefiniteNotAllowed, UnsortedMapKeys, DuplicateMapKey, InputTooLarge { size: u64, max: u64 }, DepthLimit { max: u64 }, ItemLimit { max: u64 }, StringTooLarge { size: u64, max: u64 }, BufferTooLarge { size: u64, max: u64 }, UnexpectedType { expected: Kind, got: Kind }, IntegerOverflow, WrongState }
```

Closed failure kind for CBOR decoding, validation, streaming, and deterministic encoding.

<div class="ref-item" id="cbor-FloatWidth"><a class="ref-name" href="#cbor-FloatWidth">cbor.FloatWidth</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/types.blood#L133" target="_blank" rel="noopener" title="cbor.FloatWidth on GitHub">pkg/cbor/types.blood ↗</a></div>

```blood sig
pub enum cbor.FloatWidth { F16, F32, F64 }
```

Width of an IEEE 754 floating-point value on the wire.

<div class="ref-item" id="cbor-Kind"><a class="ref-name" href="#cbor-Kind">cbor.Kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/types.blood#L113" target="_blank" rel="noopener" title="cbor.Kind on GitHub">pkg/cbor/types.blood ↗</a></div>

```blood sig
pub enum cbor.Kind { Unsigned, Negative, Bytes, Text, Array, Map, Tag, Bool, Null, Undefined, Simple, Float16, Float32, Float64, Break }
```

Logical CBOR item kind surfaced by decoders, `Doc`, and `Value`.

<div class="ref-item" id="cbor-Major"><a class="ref-name" href="#cbor-Major">cbor.Major</a><a class="ref-of" href="#of-cbor-Major">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/types.blood#L69" target="_blank" rel="noopener" title="cbor.Major on GitHub">pkg/cbor/types.blood ↗</a></div>

```blood sig
pub enum cbor.Major { Unsigned, Negative, Bytes, Text, Array, Map, Tag, SimpleOrFloat }
```

The 8 CBOR major types encoded in the high 3 bits of an initial byte.

<div class="ref-members" id="of-cbor-Major">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="cbor-Major-code" data-of="cbor.Major"><a class="ref-name" href="#cbor-Major-code">cbor.Major.code</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/types.blood#L98" target="_blank" rel="noopener" title="cbor.Major.code on GitHub">pkg/cbor/types.blood ↗</a></div>

```blood sig
pub fn cbor.Major.code(m: Major) -> u8
```

Returns the 3-bit wire code `0..=7` for `m`.

<div class="ref-item" id="cbor-Major-from_code" data-of="cbor.Major"><a class="ref-name" href="#cbor-Major-from_code">cbor.Major.from_code</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/types.blood#L82" target="_blank" rel="noopener" title="cbor.Major.from_code on GitHub">pkg/cbor/types.blood ↗</a></div>

```blood sig
pub fn cbor.Major.from_code(code: u8) -> Option<Major>
```

Converts a 3-bit major code `0..=7` to `Major`.

</div>

<div class="ref-item" id="cbor-Step"><a class="ref-name" href="#cbor-Step">cbor.Step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/types.blood#L265" target="_blank" rel="noopener" title="cbor.Step on GitHub">pkg/cbor/types.blood ↗</a></div>

```blood sig
pub enum cbor.Step { Event { event: Event }, NeedMore, Eof }
```

One step from `StreamDecoder.next`.

<div class="ref-item" id="cbor-Value"><a class="ref-name" href="#cbor-Value">cbor.Value</a><a class="ref-of" href="#of-cbor-Value">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/value.blood#L16" target="_blank" rel="noopener" title="cbor.Value on GitHub">pkg/cbor/value.blood ↗</a></div>

```blood sig
pub enum cbor.Value { Unsigned { v: u64 }, Negative { v: u64 }, Bytes { v: std.Vec<u8> }, Text { v: str }, Array { items: std.Vec<cbor.Value> }, Map { entries: std.Vec<MapEntry> }, Tag { tag: u64, value: std.Box<cbor.Value> }, Bool { v: bool }, Null, Undefined, Simple { v: u8 }, Float { v: f64 } }
```

An owned RFC 8949 CBOR data item.

Negative integers store the unsigned CBOR argument `n` representing `-1 - n`, preserving the
full RFC 8949 range `-18446744073709551616 ..= -1`. Use `Value.from_i64` and `Value.as_i64`
for ordinary signed 64-bit integers.

- `Negative { v: u64 }`: Represents `-1 - v`.

<div class="ref-members" id="of-cbor-Value">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="cbor-Value-as_i64" data-of="cbor.Value"><a class="ref-name" href="#cbor-Value-as_i64">cbor.Value.as_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/value.blood#L109" target="_blank" rel="noopener" title="cbor.Value.as_i64 on GitHub">pkg/cbor/value.blood ↗</a></div>

```blood sig
pub fn cbor.Value.as_i64(v: Value) -> Option<i64>
```

Signed 64-bit integer value if `v` is an integer fitting in `i64`.

<div class="ref-item" id="cbor-Value-from_i64" data-of="cbor.Value"><a class="ref-name" href="#cbor-Value-from_i64">cbor.Value.from_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/value.blood#L73" target="_blank" rel="noopener" title="cbor.Value.from_i64 on GitHub">pkg/cbor/value.blood ↗</a></div>

```blood sig
pub fn cbor.Value.from_i64(n: i64) -> Value
```

Builds a `Value` from a signed 64-bit integer.

<div class="ref-item" id="cbor-Value-get_text" data-of="cbor.Value"><a class="ref-name" href="#cbor-Value-get_text">cbor.Value.get_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/value.blood#L118" target="_blank" rel="noopener" title="cbor.Value.get_text on GitHub">pkg/cbor/value.blood ↗</a></div>

```blood sig
pub fn cbor.Value.get_text(v: Value, key: str) -> Option<Value>
```

Looks up the first entry in a `Value.Map` with text key `key`.

<div class="ref-item" id="cbor-Value-get_u64" data-of="cbor.Value"><a class="ref-name" href="#cbor-Value-get_u64">cbor.Value.get_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/value.blood#L129" target="_blank" rel="noopener" title="cbor.Value.get_u64 on GitHub">pkg/cbor/value.blood ↗</a></div>

```blood sig
pub fn cbor.Value.get_u64(v: Value, key: u64) -> Option<Value>
```

Looks up the first entry in a `Value.Map` with unsigned integer key `key`.

<div class="ref-item" id="cbor-Value-kind" data-of="cbor.Value"><a class="ref-name" href="#cbor-Value-kind">cbor.Value.kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/value.blood#L89" target="_blank" rel="noopener" title="cbor.Value.kind on GitHub">pkg/cbor/value.blood ↗</a></div>

```blood sig
pub fn cbor.Value.kind(v: Value) -> Kind
```

Logical `Kind` of `v`.

<div class="ref-item" id="cbor-Value-tagged" data-of="cbor.Value"><a class="ref-name" href="#cbor-Value-tagged">cbor.Value.tagged</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/value.blood#L83" target="_blank" rel="noopener" title="cbor.Value.tagged on GitHub">pkg/cbor/value.blood ↗</a></div>

```blood sig
pub fn cbor.Value.tagged(tag: u64, move value: Value) -> Value
```

Builds a `Value.Tag` wrapping `value`.

</div>


## Functions

<div class="ref-item" id="cbor-decode"><a class="ref-name" href="#cbor-decode">cbor.decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/value.blood#L192" target="_blank" rel="noopener" title="cbor.decode on GitHub">pkg/cbor/value.blood ↗</a></div>

```blood sig
pub fn cbor.decode(data: [u8]) -> Value fails { Error }
```

Decodes one complete CBOR item from `data` into an owned `Value` under `Options.standard`.

<div class="ref-item" id="cbor-decode_deterministic"><a class="ref-name" href="#cbor-decode_deterministic">cbor.decode_deterministic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/value.blood#L203" target="_blank" rel="noopener" title="cbor.decode_deterministic on GitHub">pkg/cbor/value.blood ↗</a></div>

```blood sig
pub fn cbor.decode_deterministic(data: [u8]) -> Value fails { Error }
```

Decodes one complete deterministic CBOR item (RFC 8949 Section 4.2) into an owned `Value`.

<div class="ref-item" id="cbor-decode_with"><a class="ref-name" href="#cbor-decode_with">cbor.decode_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/value.blood#L197" target="_blank" rel="noopener" title="cbor.decode_with on GitHub">pkg/cbor/value.blood ↗</a></div>

```blood sig
pub fn cbor.decode_with(data: [u8], options: Options) -> Value fails { Error }
```

Decodes one complete CBOR item from `data` into an owned `Value` under `options`.

<div class="ref-item" id="cbor-encode"><a class="ref-name" href="#cbor-encode">cbor.encode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/value.blood#L313" target="_blank" rel="noopener" title="cbor.encode on GitHub">pkg/cbor/value.blood ↗</a></div>

```blood sig
pub fn cbor.encode(v: Value) -> Vec<u8> fails { Error }
```

Encodes `v` to CBOR bytes (preserving map order).

<div class="ref-item" id="cbor-encode_deterministic"><a class="ref-name" href="#cbor-encode_deterministic">cbor.encode_deterministic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/value.blood#L320" target="_blank" rel="noopener" title="cbor.encode_deterministic on GitHub">pkg/cbor/value.blood ↗</a></div>

```blood sig
pub fn cbor.encode_deterministic(v: Value) -> Vec<u8> fails { Error }
```

Encodes `v` in RFC 8949 Section 4.2 Core Deterministic Encoding form.

<div class="ref-item" id="cbor-f16_to_f32"><a class="ref-name" href="#cbor-f16_to_f32">cbor.f16_to_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/float16.blood#L36" target="_blank" rel="noopener" title="cbor.f16_to_f32 on GitHub">pkg/cbor/float16.blood ↗</a></div>

```blood sig
pub fn cbor.f16_to_f32(bits: u16) -> f32
```

Converts an IEEE 754 binary16 bit pattern to `f32` losslessly.

<div class="ref-item" id="cbor-f16_to_f64"><a class="ref-name" href="#cbor-f16_to_f64">cbor.f16_to_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/float16.blood#L12" target="_blank" rel="noopener" title="cbor.f16_to_f64 on GitHub">pkg/cbor/float16.blood ↗</a></div>

```blood sig
pub fn cbor.f16_to_f64(bits: u16) -> f64
```

Converts an IEEE 754 binary16 bit pattern to `f64` losslessly (preserving sign of `-0.0`,
subnormals, infinities, and NaN payloads).

<div class="ref-item" id="cbor-f32_fits_f16"><a class="ref-name" href="#cbor-f32_fits_f16">cbor.f32_fits_f16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/float16.blood#L117" target="_blank" rel="noopener" title="cbor.f32_fits_f16 on GitHub">pkg/cbor/float16.blood ↗</a></div>

```blood sig
pub fn cbor.f32_fits_f16(f: f32) -> bool
```

Returns true iff `f` can be represented in IEEE 754 binary16 without loss of value (including
any NaN, which canonically encodes as `0xf9 0x7e 0x00`).

<div class="ref-item" id="cbor-f64_to_f16_exact"><a class="ref-name" href="#cbor-f64_to_f16_exact">cbor.f64_to_f16_exact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/float16.blood#L62" target="_blank" rel="noopener" title="cbor.f64_to_f16_exact on GitHub">pkg/cbor/float16.blood ↗</a></div>

```blood sig
pub fn cbor.f64_to_f16_exact(v: f64) -> Option<u16>
```

Returns `.Some(bits)` if `v` can be encoded as an IEEE 754 binary16 without loss of value
(preserving `-0.0` and infinities, and mapping any NaN to `CANONICAL_NAN_F16` `0x7e00`
per RFC 8949 Section 4.2.2), or `.None` if `v` requires wider precision.

<div class="ref-item" id="cbor-f64_to_f32_exact"><a class="ref-name" href="#cbor-f64_to_f32_exact">cbor.f64_to_f32_exact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/float16.blood#L101" target="_blank" rel="noopener" title="cbor.f64_to_f32_exact on GitHub">pkg/cbor/float16.blood ↗</a></div>

```blood sig
pub fn cbor.f64_to_f32_exact(v: f64) -> Option<f32>
```

Returns `.Some(f)` if `v` is representable as `f32` with identical bit value on round-trip
back to `f64` (returns `.None` for NaN, which prefers binary16 `0x7e00`).

<div class="ref-item" id="cbor-validate"><a class="ref-name" href="#cbor-validate">cbor.validate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/decoder.blood#L1110" target="_blank" rel="noopener" title="cbor.validate on GitHub">pkg/cbor/decoder.blood ↗</a></div>

```blood sig
pub fn cbor.validate(data: [u8], options: Options) fails { Error }
```

Validates one complete CBOR data item without allocating a DOM; when `options.allow_trailing`
is true, bytes after that first item are left unvalidated (though `data.len()` is still checked
against `options.max_bytes`). Zero heap allocations for `depth <= 65` (one active frame plus
64 saved parent frames) unless `reject_duplicate_keys` is set when `!(require_canonical &&
!allow_indefinite && require_sorted_keys)` (which may allocate on definite maps with 2 or more
entries or indefinite maps).


## Constants

<div class="ref-item" id="cbor-CANONICAL_NAN_F16"><a class="ref-name" href="#cbor-CANONICAL_NAN_F16">cbor.CANONICAL_NAN_F16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/float16.blood#L6" target="_blank" rel="noopener" title="cbor.CANONICAL_NAN_F16 on GitHub">pkg/cbor/float16.blood ↗</a></div>

```blood sig
pub const cbor.CANONICAL_NAN_F16: u16
```

Canonical quiet NaN in IEEE 754 binary16 per RFC 8949 Section 4.2.2 (`0xf9 0x7e 0x00`).

<div class="ref-item" id="cbor-DEFAULT_MAX_BYTES"><a class="ref-name" href="#cbor-DEFAULT_MAX_BYTES">cbor.DEFAULT_MAX_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/types.blood#L5" target="_blank" rel="noopener" title="cbor.DEFAULT_MAX_BYTES on GitHub">pkg/cbor/types.blood ↗</a></div>

```blood sig
pub const cbor.DEFAULT_MAX_BYTES: u64
```

Default maximum input byte length accepted by decoders (16 MiB).

<div class="ref-item" id="cbor-DEFAULT_MAX_DEPTH"><a class="ref-name" href="#cbor-DEFAULT_MAX_DEPTH">cbor.DEFAULT_MAX_DEPTH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/types.blood#L7" target="_blank" rel="noopener" title="cbor.DEFAULT_MAX_DEPTH on GitHub">pkg/cbor/types.blood ↗</a></div>

```blood sig
pub const cbor.DEFAULT_MAX_DEPTH: u64
```

Default maximum container/tag nesting depth (arrays, maps, tags, indefinite strings).

<div class="ref-item" id="cbor-DEFAULT_MAX_ITEMS"><a class="ref-name" href="#cbor-DEFAULT_MAX_ITEMS">cbor.DEFAULT_MAX_ITEMS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/types.blood#L9" target="_blank" rel="noopener" title="cbor.DEFAULT_MAX_ITEMS on GitHub">pkg/cbor/types.blood ↗</a></div>

```blood sig
pub const cbor.DEFAULT_MAX_ITEMS: u64
```

Default maximum total CBOR data items decoded or skipped in one pass.

<div class="ref-item" id="cbor-DEFAULT_MAX_STRING_BYTES"><a class="ref-name" href="#cbor-DEFAULT_MAX_STRING_BYTES">cbor.DEFAULT_MAX_STRING_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/types.blood#L11" target="_blank" rel="noopener" title="cbor.DEFAULT_MAX_STRING_BYTES on GitHub">pkg/cbor/types.blood ↗</a></div>

```blood sig
pub const cbor.DEFAULT_MAX_STRING_BYTES: u64
```

Default maximum byte length of a single byte or text string (including assembled indefinite strings).

<div class="ref-item" id="cbor-TAG_BASE64"><a class="ref-name" href="#cbor-TAG_BASE64">cbor.TAG_BASE64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/types.blood#L39" target="_blank" rel="noopener" title="cbor.TAG_BASE64 on GitHub">pkg/cbor/types.blood ↗</a></div>

```blood sig
pub const cbor.TAG_BASE64: u64
```

Tag 34: base64-encoded text string.

<div class="ref-item" id="cbor-TAG_BASE64URL"><a class="ref-name" href="#cbor-TAG_BASE64URL">cbor.TAG_BASE64URL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/types.blood#L37" target="_blank" rel="noopener" title="cbor.TAG_BASE64URL on GitHub">pkg/cbor/types.blood ↗</a></div>

```blood sig
pub const cbor.TAG_BASE64URL: u64
```

Tag 33: base64url-encoded text string.

<div class="ref-item" id="cbor-TAG_BIGFLOAT"><a class="ref-name" href="#cbor-TAG_BIGFLOAT">cbor.TAG_BIGFLOAT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/types.blood#L25" target="_blank" rel="noopener" title="cbor.TAG_BIGFLOAT on GitHub">pkg/cbor/types.blood ↗</a></div>

```blood sig
pub const cbor.TAG_BIGFLOAT: u64
```

Tag 5: bigfloat `[exponent, mantissa]` (base 2).

<div class="ref-item" id="cbor-TAG_DATE_TIME_STR"><a class="ref-name" href="#cbor-TAG_DATE_TIME_STR">cbor.TAG_DATE_TIME_STR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/types.blood#L15" target="_blank" rel="noopener" title="cbor.TAG_DATE_TIME_STR on GitHub">pkg/cbor/types.blood ↗</a></div>

```blood sig
pub const cbor.TAG_DATE_TIME_STR: u64
```

Tag 0: standard date/time string (RFC 3339 text string).

<div class="ref-item" id="cbor-TAG_DECIMAL_FRACTION"><a class="ref-name" href="#cbor-TAG_DECIMAL_FRACTION">cbor.TAG_DECIMAL_FRACTION</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/types.blood#L23" target="_blank" rel="noopener" title="cbor.TAG_DECIMAL_FRACTION on GitHub">pkg/cbor/types.blood ↗</a></div>

```blood sig
pub const cbor.TAG_DECIMAL_FRACTION: u64
```

Tag 4: decimal fraction `[exponent, mantissa]`.

<div class="ref-item" id="cbor-TAG_ENCODED_CBOR"><a class="ref-name" href="#cbor-TAG_ENCODED_CBOR">cbor.TAG_ENCODED_CBOR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/types.blood#L33" target="_blank" rel="noopener" title="cbor.TAG_ENCODED_CBOR on GitHub">pkg/cbor/types.blood ↗</a></div>

```blood sig
pub const cbor.TAG_ENCODED_CBOR: u64
```

Tag 24: encoded CBOR data item embedded inside a byte string.

<div class="ref-item" id="cbor-TAG_EPOCH_TIME"><a class="ref-name" href="#cbor-TAG_EPOCH_TIME">cbor.TAG_EPOCH_TIME</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/types.blood#L17" target="_blank" rel="noopener" title="cbor.TAG_EPOCH_TIME on GitHub">pkg/cbor/types.blood ↗</a></div>

```blood sig
pub const cbor.TAG_EPOCH_TIME: u64
```

Tag 1: epoch-based date/time (integer or floating-point seconds since 1970-01-01T00:00Z).

<div class="ref-item" id="cbor-TAG_EXPECTED_BASE16"><a class="ref-name" href="#cbor-TAG_EXPECTED_BASE16">cbor.TAG_EXPECTED_BASE16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/types.blood#L31" target="_blank" rel="noopener" title="cbor.TAG_EXPECTED_BASE16 on GitHub">pkg/cbor/types.blood ↗</a></div>

```blood sig
pub const cbor.TAG_EXPECTED_BASE16: u64
```

Tag 23: expected later encoding as base16 (hex).

<div class="ref-item" id="cbor-TAG_EXPECTED_BASE64"><a class="ref-name" href="#cbor-TAG_EXPECTED_BASE64">cbor.TAG_EXPECTED_BASE64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/types.blood#L29" target="_blank" rel="noopener" title="cbor.TAG_EXPECTED_BASE64 on GitHub">pkg/cbor/types.blood ↗</a></div>

```blood sig
pub const cbor.TAG_EXPECTED_BASE64: u64
```

Tag 22: expected later encoding as base64.

<div class="ref-item" id="cbor-TAG_EXPECTED_BASE64URL"><a class="ref-name" href="#cbor-TAG_EXPECTED_BASE64URL">cbor.TAG_EXPECTED_BASE64URL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/types.blood#L27" target="_blank" rel="noopener" title="cbor.TAG_EXPECTED_BASE64URL on GitHub">pkg/cbor/types.blood ↗</a></div>

```blood sig
pub const cbor.TAG_EXPECTED_BASE64URL: u64
```

Tag 21: expected later encoding as base64url (no padding).

<div class="ref-item" id="cbor-TAG_MIME"><a class="ref-name" href="#cbor-TAG_MIME">cbor.TAG_MIME</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/types.blood#L41" target="_blank" rel="noopener" title="cbor.TAG_MIME on GitHub">pkg/cbor/types.blood ↗</a></div>

```blood sig
pub const cbor.TAG_MIME: u64
```

Tag 36: MIME message (RFC 2045 text string).

<div class="ref-item" id="cbor-TAG_NEGATIVE_BIGNUM"><a class="ref-name" href="#cbor-TAG_NEGATIVE_BIGNUM">cbor.TAG_NEGATIVE_BIGNUM</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/types.blood#L21" target="_blank" rel="noopener" title="cbor.TAG_NEGATIVE_BIGNUM on GitHub">pkg/cbor/types.blood ↗</a></div>

```blood sig
pub const cbor.TAG_NEGATIVE_BIGNUM: u64
```

Tag 3: negative bignum (byte string `n` representing `-1 - n`).

<div class="ref-item" id="cbor-TAG_SELF_DESCRIBED"><a class="ref-name" href="#cbor-TAG_SELF_DESCRIBED">cbor.TAG_SELF_DESCRIBED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/types.blood#L43" target="_blank" rel="noopener" title="cbor.TAG_SELF_DESCRIBED on GitHub">pkg/cbor/types.blood ↗</a></div>

```blood sig
pub const cbor.TAG_SELF_DESCRIBED: u64
```

Tag 55799 (`0xd9 0xd9 0xf7`): self-described CBOR magic header.

<div class="ref-item" id="cbor-TAG_UNSIGNED_BIGNUM"><a class="ref-name" href="#cbor-TAG_UNSIGNED_BIGNUM">cbor.TAG_UNSIGNED_BIGNUM</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/types.blood#L19" target="_blank" rel="noopener" title="cbor.TAG_UNSIGNED_BIGNUM on GitHub">pkg/cbor/types.blood ↗</a></div>

```blood sig
pub const cbor.TAG_UNSIGNED_BIGNUM: u64
```

Tag 2: unsigned bignum (byte string in network byte order).

<div class="ref-item" id="cbor-TAG_URI"><a class="ref-name" href="#cbor-TAG_URI">cbor.TAG_URI</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/types.blood#L35" target="_blank" rel="noopener" title="cbor.TAG_URI on GitHub">pkg/cbor/types.blood ↗</a></div>

```blood sig
pub const cbor.TAG_URI: u64
```

Tag 32: URI (RFC 3986 text string).


## Trait implementations

<p class="ref-impls"><code id="cbor-Eq_for_BreakAtLimit">Eq for cbor.BreakAtLimit</code> <code id="cbor-Eq_for_EncodeMode">Eq for cbor.EncodeMode</code> <code id="cbor-Eq_for_Error">Eq for cbor.Error</code> <code id="cbor-Eq_for_Event">Eq for cbor.Event</code> <code id="cbor-Eq_for_Fault">Eq for cbor.Fault</code> <code id="cbor-Eq_for_FloatCheck">Eq for cbor.FloatCheck</code> <code id="cbor-Eq_for_FloatWidth">Eq for cbor.FloatWidth</code> <code id="cbor-Eq_for_Kind">Eq for cbor.Kind</code> <code id="cbor-Eq_for_Major">Eq for cbor.Major</code> <code id="cbor-Eq_for_NodeId">Eq for cbor.NodeId</code> <code id="cbor-Eq_for_Options">Eq for cbor.Options</code> <code id="cbor-Eq_for_Step">Eq for cbor.Step</code> <code id="cbor-Eq_for_StringKind">Eq for cbor.StringKind</code> <code id="cbor-Eq_for_TapeNode">Eq for cbor.TapeNode</code> <code id="cbor-Eq_for_Value">std.Eq for cbor.Value</code> <code id="cbor-Hash_for_NodeId">Hash for cbor.NodeId</code> <code id="cbor-Ord_for_NodeId">Ord for cbor.NodeId</code> <code id="cbor-Show_for_Error">Show for cbor.Error</code> <code id="cbor-Show_for_Event">Show for cbor.Event</code> <code id="cbor-Show_for_Fault">Show for cbor.Fault</code> <code id="cbor-Show_for_FloatWidth">Show for cbor.FloatWidth</code> <code id="cbor-Show_for_Kind">Show for cbor.Kind</code> <code id="cbor-Show_for_Major">Show for cbor.Major</code> <code id="cbor-Show_for_NodeId">Show for cbor.NodeId</code> <code id="cbor-Show_for_Options">Show for cbor.Options</code> <code id="cbor-Show_for_Step">Show for cbor.Step</code></p>


## Files

| File | Items |
|---|---|
| [pkg/cbor/decoder.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/decoder.blood) | 28 |
| [pkg/cbor/doc.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/doc.blood) | 44 |
| [pkg/cbor/encoder.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/encoder.blood) | 34 |
| [pkg/cbor/float16.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/float16.blood) | 6 |
| [pkg/cbor/stream.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/stream.blood) | 14 |
| [pkg/cbor/types.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/types.blood) | 33 |
| [pkg/cbor/value.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/cbor/value.blood) | 16 |

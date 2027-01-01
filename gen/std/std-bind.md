---
title: std/bind
description: bind.Pack: a compact binary codec for structs and enums.
---

`std/bind` has 41 public items in blood 0.0.30. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Traits

<div class="ref-item" id="bind-Pack"><a class="ref-name" href="#bind-Pack">bind.Pack</a><a class="ref-of" href="#of-bind-Pack">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/pack.blood#L166" target="_blank" rel="noopener" title="bind.Pack on GitHub">std/bind/pack.blood ↗</a></div>

```blood sig
pub trait bind.Pack
```

Positional bytes for a value: `pack` appends `x` to `out`, `unpack` reads one back from
`bytes` at `r` and refuses anything `pack` would not have written (README has the format).

<div class="ref-members" id="of-bind-Pack">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bind-Pack-pack" data-of="bind.Pack"><a class="ref-name" href="#bind-Pack-pack">bind.Pack.pack</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/pack.blood#L167" target="_blank" rel="noopener" title="bind.Pack.pack on GitHub">std/bind/pack.blood ↗</a></div>

```blood sig
fn bind.Pack.pack(x: Self, mut out: buf<u8>)
```

<div class="ref-item" id="bind-Pack-unpack" data-of="bind.Pack"><a class="ref-name" href="#bind-Pack-unpack">bind.Pack.unpack</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/pack.blood#L168" target="_blank" rel="noopener" title="bind.Pack.unpack on GitHub">std/bind/pack.blood ↗</a></div>

```blood sig
fn bind.Pack.unpack(bytes: [u8], mut r: Reader) -> Self from {} fails { std.Malformed }
```

</div>


## Structs

<div class="ref-item" id="bind-Reader"><a class="ref-name" href="#bind-Reader">bind.Reader</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/pack.blood#L13" target="_blank" rel="noopener" title="bind.Reader on GitHub">std/bind/pack.blood ↗</a></div>

```blood sig
pub struct bind.Reader { at: u64, depth: u64, .. }
```

A cursor belongs to one message. Discard it after Malformed. Depth counts
open records and containers; budget is shared by all arguments of a call.

<div class="ref-item" id="bind-TooLarge"><a class="ref-name" href="#bind-TooLarge">bind.TooLarge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/pack.blood#L37" target="_blank" rel="noopener" title="bind.TooLarge on GitHub">std/bind/pack.blood ↗</a></div>

```blood sig
pub struct bind.TooLarge { len: u64, limit: u64 }
```

The error `bind.reader` and `bind.reader_with_limit` fail with when a slice
exceeds the permitted byte length, distinct from `Malformed`.


## Enums

<div class="ref-item" id="bind-VarintStatus"><a class="ref-name" href="#bind-VarintStatus">bind.VarintStatus</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/scalars.blood#L94" target="_blank" rel="noopener" title="bind.VarintStatus on GitHub">std/bind/scalars.blood ↗</a></div>

```blood sig
pub enum bind.VarintStatus { Ok { value: u64, next: u64 }, Truncated, Overflow }
```

Outcome of decoding one unsigned LEB128 varint from a byte slice via `read_uleb128`.

- `Ok { value: u64, next: u64 }`: Decoded `value` ending before offset `next` (`1..=10` bytes consumed).
- `Truncated`: Reached the end of the slice before seeing a terminating byte (high bit `0`).
- `Overflow`: Exceeded 64 bits (tenth byte was `> 1`, including any tenth-byte continuation bit).


## Functions

<div class="ref-item" id="bind-byte"><a class="ref-name" href="#bind-byte">bind.byte</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/pack.blood#L156" target="_blank" rel="noopener" title="bind.byte on GitHub">std/bind/pack.blood ↗</a></div>

```blood sig
pub fn bind.byte(bytes: [u8], mut r: Reader) -> u8 fails { Malformed }
```

<div class="ref-item" id="bind-charge"><a class="ref-name" href="#bind-charge">bind.charge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/pack.blood#L103" target="_blank" rel="noopener" title="bind.charge on GitHub">std/bind/pack.blood ↗</a></div>

```blood sig
pub fn bind.charge(mut r: Reader, n: u64) fails { Malformed }
```

<div class="ref-item" id="bind-charge_empty_item"><a class="ref-name" href="#bind-charge_empty_item">bind.charge_empty_item</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/pack.blood#L402" target="_blank" rel="noopener" title="bind.charge_empty_item on GitHub">std/bind/pack.blood ↗</a></div>

```blood sig
pub fn bind.charge_empty_item(mut r: Reader, start: u64, before: u64) fails { Malformed }
```

An item that consumed no wire bytes pays its work plus one from the empty-item limit.

<div class="ref-item" id="bind-derive_pack"><a class="ref-name" href="#bind-derive_pack">bind.derive_pack</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/pack_derive.blood" target="_blank" rel="noopener" title="bind.derive_pack on GitHub">std/bind/pack_derive.blood ↗</a></div>

```blood sig
pub fn bind.derive_pack(s: std.meta.Schema) -> std.meta.DerivePlan
```

The `bind.Pack` deriver: the impl, or the refusal naming the field it stopped at.

<div class="ref-item" id="bind-derive-field_cost"><a class="ref-name" href="#bind-derive-field_cost">bind.derive.field_cost</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/pack_derive.blood#L330" target="_blank" rel="noopener" title="bind.derive.field_cost on GitHub">std/bind/pack_derive.blood ↗</a></div>

```blood sig
pub fn bind.derive.field_cost(s: std.meta.Schema, fields: Vec<std.meta.Field>, spell: str, path: Vec<u64>) -> u64 fails { std.meta.Refused }
```

<div class="ref-item" id="bind-derive-vec_from_buf"><a class="ref-name" href="#bind-derive-vec_from_buf">bind.derive.vec_from_buf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/pack_derive.blood#L5" target="_blank" rel="noopener" title="bind.derive.vec_from_buf on GitHub">std/bind/pack_derive.blood ↗</a></div>

```blood sig
pub fn bind.derive.vec_from_buf<T>(move b: buf<T>) -> Vec<T>
```

<div class="ref-item" id="bind-enter"><a class="ref-name" href="#bind-enter">bind.enter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/pack.blood#L80" target="_blank" rel="noopener" title="bind.enter on GitHub">std/bind/pack.blood ↗</a></div>

```blood sig
pub fn bind.enter(mut r: Reader) fails { Malformed }
```

Opens a record of cost 1 (`enter_record`).

<div class="ref-item" id="bind-enter_record"><a class="ref-name" href="#bind-enter_record">bind.enter_record</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/pack.blood#L89" target="_blank" rel="noopener" title="bind.enter_record on GitHub">std/bind/pack.blood ↗</a></div>

```blood sig
pub fn bind.enter_record(mut r: Reader, cost: u64) fails { Malformed }
```

A recursive enum match can use three layers per source level (enum, variants, fields).
Leave room under the seed interpreter's 256 call frames for the wrapper,
scalar readers and the error path; the same limit applies in native code.

<div class="ref-item" id="bind-expect_header"><a class="ref-name" href="#bind-expect_header">bind.expect_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/pack.blood#L64" target="_blank" rel="noopener" title="bind.expect_header on GitHub">std/bind/pack.blood ↗</a></div>

```blood sig
pub fn bind.expect_header(bytes: [u8], mut r: Reader, magic: [u8], version: u8) fails { Malformed }
```

Verifies and consumes a fixed `magic` prefix followed by a single `version` byte at `r`.
On truncation, magic mismatch, or version mismatch, fails with `Malformed` at the first
offending offset without advancing `r`.

<div class="ref-item" id="bind-finished"><a class="ref-name" href="#bind-finished">bind.finished</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/pack.blood#L57" target="_blank" rel="noopener" title="bind.finished on GitHub">std/bind/pack.blood ↗</a></div>

```blood sig
pub fn bind.finished(bytes: [u8], r: Reader) fails { Malformed }
```

Refuses a message with bytes left after its last argument.

<div class="ref-item" id="bind-get_le"><a class="ref-name" href="#bind-get_le">bind.get_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/scalars.blood#L194" target="_blank" rel="noopener" title="bind.get_le on GitHub">std/bind/scalars.blood ↗</a></div>

```blood sig
pub fn bind.get_le(bytes: [u8], mut r: Reader, width: u64) -> u64 fails { Malformed }
```

Read `width` bytes least significant first, refusing widths above 8 at the starting offset.

<div class="ref-item" id="bind-leave"><a class="ref-name" href="#bind-leave">bind.leave</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/pack.blood#L97" target="_blank" rel="noopener" title="bind.leave on GitHub">std/bind/pack.blood ↗</a></div>

```blood sig
pub fn bind.leave(mut r: Reader)
```

<div class="ref-item" id="bind-open_tagged"><a class="ref-name" href="#bind-open_tagged">bind.open_tagged</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/pack.blood#L617" target="_blank" rel="noopener" title="bind.open_tagged on GitHub">std/bind/pack.blood ↗</a></div>

```blood sig
pub fn bind.open_tagged(bytes: [u8], mut r: Reader) -> u8 fails { Malformed }
```

Open an Option or Result frame and read its tag (0 or 1). On success the caller
must defer `leave` until the payload has been read.

<div class="ref-item" id="bind-open_vec_buf"><a class="ref-name" href="#bind-open_vec_buf">bind.open_vec_buf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/pack.blood#L391" target="_blank" rel="noopener" title="bind.open_vec_buf on GitHub">std/bind/pack.blood ↗</a></div>

```blood sig
pub fn bind.open_vec_buf<T>(bytes: [u8], mut r: Reader, mut out_count: u64) -> buf<T> fails { Malformed }
```

Ordinary and refined lists share the same allocation and work limits. On success
the caller owns the open frame and must defer `leave` until all items are read.

<div class="ref-item" id="bind-open_vec_header"><a class="ref-name" href="#bind-open_vec_header">bind.open_vec_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/pack.blood#L365" target="_blank" rel="noopener" title="bind.open_vec_header on GitHub">std/bind/pack.blood ↗</a></div>

```blood sig
pub fn bind.open_vec_header<T>(bytes: [u8], mut r: Reader) -> u64 fails { Malformed }
```

Opens a packed list frame, decodes its element count, and charges the same
word-scaled item budget as `open_vec_buf` without allocating or reserving
storage. On success the caller owns the open frame and must defer `leave`
until all items are read or skipped; on failure the frame is left closed.

<div class="ref-item" id="bind-pack_u8_buf"><a class="ref-name" href="#bind-pack_u8_buf">bind.pack_u8_buf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/pack.blood#L312" target="_blank" rel="noopener" title="bind.pack_u8_buf on GitHub">std/bind/pack.blood ↗</a></div>

```blood sig
pub fn bind.pack_u8_buf(x: buf<u8>, mut out: buf<u8>)
```

Bulk byte-buffer wire helpers used by derived `Pack` impls for `buf<u8>` and `Vec<u8>` fields.

<div class="ref-item" id="bind-pack_u8_vec"><a class="ref-name" href="#bind-pack_u8_vec">bind.pack_u8_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/pack.blood#L345" target="_blank" rel="noopener" title="bind.pack_u8_vec on GitHub">std/bind/pack.blood ↗</a></div>

```blood sig
pub fn bind.pack_u8_vec(x: Vec<u8>, mut out: buf<u8>)
```

<div class="ref-item" id="bind-put_le"><a class="ref-name" href="#bind-put_le">bind.put_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/scalars.blood#L187" target="_blank" rel="noopener" title="bind.put_le on GitHub">std/bind/scalars.blood ↗</a></div>

```blood sig
pub fn bind.put_le(mut out: buf<u8>, bits: u64, width: u64) requires width <= 8
```

Append the low `width` bytes of `bits` least significant first, for widths in `0..=8`.

<div class="ref-item" id="bind-put_u64_varint"><a class="ref-name" href="#bind-put_u64_varint">bind.put_u64_varint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/scalars.blood#L77" target="_blank" rel="noopener" title="bind.put_u64_varint on GitHub">std/bind/scalars.blood ↗</a></div>

```blood sig
pub fn bind.put_u64_varint(mut dst: [u8], at: u64, x: u64) -> u64 requires at <= dst.len && dst.len - at >= varint_len(x)
```

Encode `x` as `bind`'s canonical unsigned LEB128 varint (matching `u64.pack`) directly into
`dst` starting at `at` without allocating, returning the number of bytes written (`1..=10`).
Requires `at <= dst.len && dst.len - at >= varint_len(x)`; bytes outside
`dst[at..at + written]` are left untouched.

<div class="ref-item" id="bind-read_uleb128"><a class="ref-name" href="#bind-read_uleb128">bind.read_uleb128</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/scalars.blood#L135" target="_blank" rel="noopener" title="bind.read_uleb128 on GitHub">std/bind/scalars.blood ↗</a></div>

```blood sig
pub fn bind.read_uleb128(bytes: [u8], at: u64) -> VarintStatus
```

Decode one unsigned LEB128 varint from `bytes` starting at `at` without allocating.

Accepts any encoding up to `MAX_VARINT_U64_BYTES` (10) bytes whose value fits in `u64`,
including non-canonical (overlong) zero-padded encodings used by DWARF, Mach-O, Protobuf,
Thrift, and Snappy (use `u64`'s `Pack` impl or `unsigned` for `bind`'s canonical minimal
encoding). Returns `.Truncated` when `at >= bytes.len` or the slice ends mid-varint, and
`.Overflow` when the tenth byte exceeds `1` (including a continuation bit).

<div class="ref-item" id="bind-reader"><a class="ref-name" href="#bind-reader">bind.reader</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/pack.blood#L52" target="_blank" rel="noopener" title="bind.reader on GitHub">std/bind/pack.blood ↗</a></div>

```blood sig
pub fn bind.reader(bytes: [u8]) -> Reader fails { TooLarge }
```

Count actual bytes, never a length prefix. Refuses slices past `MAX_PACK_BYTES` (16 MiB)
with `TooLarge`.

<div class="ref-item" id="bind-reader_with_budget"><a class="ref-name" href="#bind-reader_with_budget">bind.reader_with_budget</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/pack.blood#L24" target="_blank" rel="noopener" title="bind.reader_with_budget on GitHub">std/bind/pack.blood ↗</a></div>

```blood sig
pub fn bind.reader_with_budget(at: u64, budget: u64, empty_budget: u64) -> Reader
```

Use explicit work limits for a trusted frame. Every message starts outside
any record; each read checks its offset against the supplied byte slice.

<div class="ref-item" id="bind-reader_with_limit"><a class="ref-name" href="#bind-reader_with_limit">bind.reader_with_limit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/pack.blood#L44" target="_blank" rel="noopener" title="bind.reader_with_limit on GitHub">std/bind/pack.blood ↗</a></div>

```blood sig
pub fn bind.reader_with_limit(bytes: [u8], limit: u64) -> Reader fails { TooLarge }
```

Count actual bytes, never a length prefix. Refuses slices longer than `limit`
with `TooLarge { len, limit }`, clamping the scaled work budget on overflow.

<div class="ref-item" id="bind-remaining_budget"><a class="ref-name" href="#bind-remaining_budget">bind.remaining_budget</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/pack.blood#L29" target="_blank" rel="noopener" title="bind.remaining_budget on GitHub">std/bind/pack.blood ↗</a></div>

```blood sig
pub fn bind.remaining_budget(r: Reader) -> u64
```

<div class="ref-item" id="bind-signed"><a class="ref-name" href="#bind-signed">bind.signed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/scalars.blood#L161" target="_blank" rel="noopener" title="bind.signed on GitHub">std/bind/scalars.blood ↗</a></div>

```blood sig
pub fn bind.signed(bytes: [u8], mut r: Reader, max_bits: u64) -> i64 fails { Malformed }
```

A zigzag varint whose unsigned value is at most `max_bits` (the largest zigzag value of the width).

<div class="ref-item" id="bind-svarint_len"><a class="ref-name" href="#bind-svarint_len">bind.svarint_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/scalars.blood#L147" target="_blank" rel="noopener" title="bind.svarint_len on GitHub">std/bind/scalars.blood ↗</a></div>

```blood sig
pub fn bind.svarint_len(x: i64) -> u64
```

Encoded byte length (`1..=10`) of `x` as `bind`'s zigzag-encoded signed varint (matching `i64.pack`).

<div class="ref-item" id="bind-unpack_u8_buf"><a class="ref-name" href="#bind-unpack_u8_buf">bind.unpack_u8_buf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/pack.blood#L336" target="_blank" rel="noopener" title="bind.unpack_u8_buf on GitHub">std/bind/pack.blood ↗</a></div>

```blood sig
pub fn bind.unpack_u8_buf(bytes: [u8], mut r: Reader) -> buf<u8> fails { Malformed }
```

<div class="ref-item" id="bind-unpack_u8_span"><a class="ref-name" href="#bind-unpack_u8_span">bind.unpack_u8_span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/pack.blood#L322" target="_blank" rel="noopener" title="bind.unpack_u8_span on GitHub">std/bind/pack.blood ↗</a></div>

```blood sig
pub fn bind.unpack_u8_span(bytes: [u8], mut r: Reader) -> (u64, u64) fails { Malformed }
```

Decodes a packed `buf<u8>` or `Vec<u8>` header and validates its byte range without
allocating, returning `(at, len)` (offset and length, not `(start, end)`) inside `bytes`
and advancing `r` past the payload. Matches `unpack_u8_buf`'s depth, budget, and
`Malformed` cursor behavior.

<div class="ref-item" id="bind-unpack_u8_vec"><a class="ref-name" href="#bind-unpack_u8_vec">bind.unpack_u8_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/pack.blood#L346" target="_blank" rel="noopener" title="bind.unpack_u8_vec on GitHub">std/bind/pack.blood ↗</a></div>

```blood sig
pub fn bind.unpack_u8_vec(bytes: [u8], mut r: Reader) -> Vec<u8> fails { Malformed }
```

<div class="ref-item" id="bind-unsigned"><a class="ref-name" href="#bind-unsigned">bind.unsigned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/scalars.blood#L34" target="_blank" rel="noopener" title="bind.unsigned on GitHub">std/bind/scalars.blood ↗</a></div>

```blood sig
pub fn bind.unsigned(bytes: [u8], mut r: Reader, max: u64) -> u64 fails { Malformed }
```

A varint at most `max`, refusing a larger one at its first byte.

<div class="ref-item" id="bind-unzigzag"><a class="ref-name" href="#bind-unzigzag">bind.unzigzag</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/scalars.blood#L157" target="_blank" rel="noopener" title="bind.unzigzag on GitHub">std/bind/scalars.blood ↗</a></div>

```blood sig
pub fn bind.unzigzag(n: u64) -> i64
```

<div class="ref-item" id="bind-varint_len"><a class="ref-name" href="#bind-varint_len">bind.varint_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/scalars.blood#L67" target="_blank" rel="noopener" title="bind.varint_len on GitHub">std/bind/scalars.blood ↗</a></div>

```blood sig
pub fn bind.varint_len(x: u64) -> u64
```

Encoded byte length (`1..=10`) of `x` as `bind`'s unsigned LEB128 varint (matching `u64.pack`).
`0` encodes as one byte (`1`).

<div class="ref-item" id="bind-zigzag"><a class="ref-name" href="#bind-zigzag">bind.zigzag</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/scalars.blood#L153" target="_blank" rel="noopener" title="bind.zigzag on GitHub">std/bind/scalars.blood ↗</a></div>

```blood sig
pub fn bind.zigzag(x: i64) -> u64
```

A signed number as the unsigned varint value that keeps small magnitudes short.


## Constants

<div class="ref-item" id="bind-MAX_PACK_BYTES"><a class="ref-name" href="#bind-MAX_PACK_BYTES">bind.MAX_PACK_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/pack.blood#L32" target="_blank" rel="noopener" title="bind.MAX_PACK_BYTES on GitHub">std/bind/pack.blood ↗</a></div>

```blood sig
pub const bind.MAX_PACK_BYTES: u64
```

Default maximum message length accepted by `bind.reader` (16 MiB).

<div class="ref-item" id="bind-MAX_VARINT_U64_BYTES"><a class="ref-name" href="#bind-MAX_VARINT_U64_BYTES">bind.MAX_VARINT_U64_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/scalars.blood#L61" target="_blank" rel="noopener" title="bind.MAX_VARINT_U64_BYTES on GitHub">std/bind/scalars.blood ↗</a></div>

```blood sig
pub const bind.MAX_VARINT_U64_BYTES: u64
```

Maximum encoded byte length of a `u64` or `i64` in `bind`'s LEB128 varint format (`10`).


## Trait implementations

<p class="ref-impls"><code id="bind-derive-Eq_for_TyPair">Eq for bind.derive.TyPair</code> <code id="bind-derive-Hash_for_TyPair">Hash for bind.derive.TyPair</code> <code id="bind-Eq_for_TooLarge">std.Eq for bind.TooLarge</code> <code id="bind-Eq_for_VarintStatus">std.Eq for bind.VarintStatus</code> <code id="bind-Pack_for_bool">Pack for bool</code> <code id="bind-Pack_for_buf_T">impl&lt;T: Pack> Pack for buf&lt;T></code> <code id="bind-Pack_for_f32">Pack for f32</code> <code id="bind-Pack_for_f64">Pack for f64</code> <code id="bind-Pack_for_i16">Pack for i16</code> <code id="bind-Pack_for_i32">Pack for i32</code> <code id="bind-Pack_for_i64">Pack for i64</code> <code id="bind-Pack_for_i8">Pack for i8</code> <code id="bind-Pack_for_Map">impl&lt;K: std.Eq + std.Hash + std.Ord + Pack, V: Pack> Pack for std.Map&lt;K, V></code> <code id="bind-Pack_for_Option">impl&lt;T: Pack> Pack for std.Option&lt;T></code> <code id="bind-Pack_for_Result">impl&lt;T: Pack, E: Pack> Pack for std.Result&lt;T, E></code> <code id="bind-Pack_for_Set">impl&lt;T: std.Eq + std.Hash + std.Ord + Pack> Pack for std.Set&lt;T></code> <code id="bind-Pack_for_str">Pack for str</code> <code id="bind-Pack_for_tuple2_A_B">impl&lt;A: Pack, B: Pack> Pack for (A, B)</code> <code id="bind-Pack_for_tuple3_A_B_C">impl&lt;A: Pack, B: Pack, C: Pack> Pack for (A, B, C)</code> <code id="bind-Pack_for_u16">Pack for u16</code> <code id="bind-Pack_for_u32">Pack for u32</code> <code id="bind-Pack_for_u64">Pack for u64</code> <code id="bind-Pack_for_u8">Pack for u8</code> <code id="bind-Pack_for_Vec">impl&lt;T: Pack> Pack for std.Vec&lt;T></code> <code id="bind-Show_for_TooLarge">std.Show for bind.TooLarge</code> <code id="bind-Show_for_VarintStatus">std.Show for bind.VarintStatus</code></p>


## Files

| File | Items |
|---|---|
| [std/bind/pack_derive.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/pack_derive.blood) | 3 |
| [std/bind/pack.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/pack.blood) | 26 |
| [std/bind/scalars.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/scalars.blood) | 12 |
| [std/bind/tuples.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/bind/tuples.blood) | 0 |

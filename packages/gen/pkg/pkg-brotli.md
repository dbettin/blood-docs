---
title: brotli
description: Brotli codec. 18 public items.
---

```sh
blood pkg add brotli
```

This page has the README from [pkg/brotli](https://github.com/anomalyco/blood/tree/v0.0.28/pkg/brotli) at v0.0.28, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Pure-Blood RFC 7932 Brotli encoder and decoder with no capabilities and no FFI.

## Key exports

- Decoding: `Error`, `DEFAULT_MAX_OUT`, `Bits`, `decompress`, and `decompress_into`.
- Encoding: `EncodeOptions` (`quality = 4`, `window_log = 22`), `EncodeError`, `compress`, `compress_with`, `compress_into`, and `compress_with_into`.
- Quality `0` stores bytes; qualities `1..=6` increase hash-chain search depth. `window_log` accepts `10..=24`.
- `compress_into` and `compress_with_into` append one stream and return the number of bytes appended. Invalid explicit options leave the destination unchanged.

Encoding emits meta-blocks of at most 1 MiB and retains match history across those boundaries up to the selected window. History remains available after compressed or uncompressed meta-blocks, and distance-ring state is preserved between compressed meta-blocks.

## Tests

```sh
blood check pkg/brotli/
blood test pkg/brotli/
```

## API

Generated with `blood map` and `blood show` from blood 0.0.28. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="brotli-Bits"><a class="ref-name" href="#brotli-Bits">brotli.Bits</a><a class="ref-of" href="#of-brotli-Bits">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/brotli/brotli.blood#L171" target="_blank" rel="noopener" title="brotli.Bits on GitHub">pkg/brotli/brotli.blood ↗</a></div>

```blood sig
pub struct brotli.Bits { at: u64, buffer: u64, count: u64 }
```

LSB-first bit reader state: `at` is the cursor into input, `buffer` keeps prefetched bytes, and
`count` stays in `0..=63` so branchless refills never shift by 64.

<div class="ref-members" id="of-brotli-Bits">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="brotli-Bits-empty" data-of="brotli.Bits"><a class="ref-name" href="#brotli-Bits-empty">brotli.Bits.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/brotli/brotli.blood#L173" target="_blank" rel="noopener" title="brotli.Bits.empty on GitHub">pkg/brotli/brotli.blood ↗</a></div>

```blood sig
pub fn brotli.Bits.empty() -> Bits
```

</div>

<div class="ref-item" id="brotli-BlockState"><a class="ref-name" href="#brotli-BlockState">brotli.BlockState</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/brotli/brotli/state.blood#L7" target="_blank" rel="noopener" title="brotli.BlockState on GitHub">pkg/brotli/brotli/state.blood ↗</a></div>

```blood sig
pub struct brotli.BlockState { ntypes: u64, current: u64, previous: u64, count: u64, type_code: Huffman, len_code: Huffman }
```

One block category's switching state: how many block types exist, which is current, the type
before it (a block type symbol of 0 returns to it), the items left in the block, and the two
prefix codes a switch reads.

<div class="ref-item" id="brotli-Decoder"><a class="ref-name" href="#brotli-Decoder">brotli.Decoder</a><a class="ref-of" href="#of-brotli-Decoder">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/brotli/brotli/state.blood#L139" target="_blank" rel="noopener" title="brotli.Decoder on GitHub">pkg/brotli/brotli/state.blood ↗</a></div>

```blood sig
pub struct brotli.Decoder { bits: Bits, window: u64, max_out: u64, base: u64, dist: [u64; 4], p1: u8, p2: u8 }
```

Decoding state shared by every meta-block: the bit reader, the window size in bytes, the
caller's cap, the output byte the stream started at, and the four last distances (RFC 7932
section 4), newest first.

<div class="ref-members" id="of-brotli-Decoder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="brotli-Decoder-new" data-of="brotli.Decoder"><a class="ref-name" href="#brotli-Decoder-new">brotli.Decoder.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/brotli/brotli/state.blood#L150" target="_blank" rel="noopener" title="brotli.Decoder.new on GitHub">pkg/brotli/brotli/state.blood ↗</a></div>

```blood sig
pub fn brotli.Decoder.new(max_out: u64, base: u64) -> Decoder
```

A decoder over a stream that starts writing at byte `base` of its output buffer.

</div>

<div class="ref-item" id="brotli-EncodeOptions"><a class="ref-name" href="#brotli-EncodeOptions">brotli.EncodeOptions</a><a class="ref-of" href="#of-brotli-EncodeOptions">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/brotli/brotli.blood#L25" target="_blank" rel="noopener" title="brotli.EncodeOptions on GitHub">pkg/brotli/brotli.blood ↗</a></div>

```blood sig
pub struct brotli.EncodeOptions { quality: u8, window_log: u8 }
```

Per-stream compression knobs. Quality zero stores bytes; qualities 1..=6 increase the
hash-chain search depth. `window_log` selects the RFC window exponent (10..=24).

<div class="ref-members" id="of-brotli-EncodeOptions">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="brotli-EncodeOptions-default" data-of="brotli.EncodeOptions"><a class="ref-name" href="#brotli-EncodeOptions-default">brotli.EncodeOptions.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/brotli/brotli.blood#L31" target="_blank" rel="noopener" title="brotli.EncodeOptions.default on GitHub">pkg/brotli/brotli.blood ↗</a></div>

```blood sig
pub fn brotli.EncodeOptions.default() -> EncodeOptions
```

Default RFC 7932 compression options (`quality = 4`, `window_log = 22`).

</div>

<div class="ref-item" id="brotli-Huffman"><a class="ref-name" href="#brotli-Huffman">brotli.Huffman</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/brotli/brotli/huffman.blood#L6" target="_blank" rel="noopener" title="brotli.Huffman on GitHub">pkg/brotli/brotli/huffman.blood ↗</a></div>

```blood sig
pub struct brotli.Huffman { table: buf<u32>, single: i32 }
```

A canonical prefix code: an eight-bit root table with per-prefix subtables, and `single >= 0`
when the code has one symbol and consumes no bits at all.

<div class="ref-item" id="brotli-TrSpec"><a class="ref-name" href="#brotli-TrSpec">brotli.TrSpec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/brotli/brotli/tables.blood#L6" target="_blank" rel="noopener" title="brotli.TrSpec on GitHub">pkg/brotli/brotli/tables.blood ↗</a></div>

```blood sig
pub struct brotli.TrSpec { kind: u8, prefix: u16, prefix_len: u8, suffix: u16, suffix_len: u8 }
```

One RFC 7932 word transform: its elementary kind and its prefix/suffix slice of TR_STR.


## Enums

<div class="ref-item" id="brotli-EncodeError"><a class="ref-name" href="#brotli-EncodeError">brotli.EncodeError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/brotli/brotli.blood#L35" target="_blank" rel="noopener" title="brotli.EncodeError on GitHub">pkg/brotli/brotli.blood ↗</a></div>

```blood sig
pub enum brotli.EncodeError { InvalidQuality, InvalidWindowLog }
```

Why an encoder refused its options.

<div class="ref-item" id="brotli-Error"><a class="ref-name" href="#brotli-Error">brotli.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/brotli/brotli.blood#L72" target="_blank" rel="noopener" title="brotli.Error on GitHub">pkg/brotli/brotli.blood ↗</a></div>

```blood sig
pub enum brotli.Error { Truncated, InvalidStream, OutputTooLarge, TrailingGarbage }
```

Why a stream was refused; std.text.show writes the variant (e.g. Error.Truncated).


## Functions

<div class="ref-item" id="brotli-compress"><a class="ref-name" href="#brotli-compress">brotli.compress</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/brotli/brotli.blood#L38" target="_blank" rel="noopener" title="brotli.compress on GitHub">pkg/brotli/brotli.blood ↗</a></div>

```blood sig
pub fn brotli.compress(input: [u8]) -> Vec<u8>
```

Compresses with `EncodeOptions.default()` into a fresh byte vector.

<div class="ref-item" id="brotli-compress_into"><a class="ref-name" href="#brotli-compress_into">brotli.compress_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/brotli/brotli.blood#L46" target="_blank" rel="noopener" title="brotli.compress_into on GitHub">pkg/brotli/brotli.blood ↗</a></div>

```blood sig
pub fn brotli.compress_into(input: [u8], mut out: Vec<u8>) -> u64
```

Appends a default-option stream to `out`, returning the bytes appended.

<div class="ref-item" id="brotli-compress_with"><a class="ref-name" href="#brotli-compress_with">brotli.compress_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/brotli/brotli.blood#L54" target="_blank" rel="noopener" title="brotli.compress_with on GitHub">pkg/brotli/brotli.blood ↗</a></div>

```blood sig
pub fn brotli.compress_with(input: [u8], options: EncodeOptions) -> Vec<u8> fails { EncodeError }
```

Compresses with explicit options into a fresh byte vector.

<div class="ref-item" id="brotli-compress_with_into"><a class="ref-name" href="#brotli-compress_with_into">brotli.compress_with_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/brotli/brotli.blood#L62" target="_blank" rel="noopener" title="brotli.compress_with_into on GitHub">pkg/brotli/brotli.blood ↗</a></div>

```blood sig
pub fn brotli.compress_with_into(input: [u8], options: EncodeOptions, mut out: Vec<u8>) -> u64 fails { EncodeError }
```

Appends an explicit-option stream to `out`, returning the bytes appended. Invalid options
leave the entire destination unchanged.

<div class="ref-item" id="brotli-decompress"><a class="ref-name" href="#brotli-decompress">brotli.decompress</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/brotli/brotli/decode.blood#L1008" target="_blank" rel="noopener" title="brotli.decompress on GitHub">pkg/brotli/brotli/decode.blood ↗</a></div>

```blood sig
pub fn brotli.decompress(input: [u8], max_out: u64) -> Vec<u8> fails { Error }
```

Decodes one RFC 7932 stream into a fresh buffer. `max_out` is a hard bound on its output:
`0` admits only an empty stream; an uncapped caller passes `std.u64.MAX`.

<div class="ref-item" id="brotli-decompress_into"><a class="ref-name" href="#brotli-decompress_into">brotli.decompress_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/brotli/brotli/decode.blood#L1018" target="_blank" rel="noopener" title="brotli.decompress_into on GitHub">pkg/brotli/brotli/decode.blood ↗</a></div>

```blood sig
pub fn brotli.decompress_into(input: [u8], max_out: u64, mut out: Vec<u8>) -> u64 fails { Error }
```

Decodes one RFC 7932 stream onto the end of `out` (`mut out` last, matching `gzip`, `zstd`, and
`snappy`), returning the bytes appended. A stream never refers to bytes that were already in
`out`, `max_out` bounds only the bytes it appends, and `out` keeps its prior contents on error.


## Constants

<div class="ref-item" id="brotli-DEFAULT_MAX_OUT"><a class="ref-name" href="#brotli-DEFAULT_MAX_OUT">brotli.DEFAULT_MAX_OUT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/brotli/brotli.blood#L20" target="_blank" rel="noopener" title="brotli.DEFAULT_MAX_OUT on GitHub">pkg/brotli/brotli.blood ↗</a></div>

```blood sig
pub const brotli.DEFAULT_MAX_OUT: u64
```

Aggregate output cap used when a caller names none (64 MiB, like std.compress.gzip and zstd).


## Trait implementations

<p class="ref-impls"><code id="brotli-Eq_for_Bits">Eq for brotli.Bits</code> <code id="brotli-Eq_for_ChunkExit">Eq for brotli.ChunkExit</code> <code id="brotli-Eq_for_EncodeError">Eq for brotli.EncodeError</code> <code id="brotli-Eq_for_EncodeOptions">Eq for brotli.EncodeOptions</code> <code id="brotli-Eq_for_Error">Eq for brotli.Error</code> <code id="brotli-Eq_for_FastExit">Eq for brotli.FastExit</code> <code id="brotli-Eq_for_MetaHeader">Eq for brotli.MetaHeader</code> <code id="brotli-Eq_for_Pending">Eq for brotli.Pending</code> <code id="brotli-Show_for_Bits">Show for brotli.Bits</code> <code id="brotli-Show_for_EncodeError">Show for brotli.EncodeError</code> <code id="brotli-Show_for_EncodeOptions">Show for brotli.EncodeOptions</code> <code id="brotli-Show_for_Error">Show for brotli.Error</code></p>


## Files

| File | Items |
|---|---|
| [pkg/brotli/brotli.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/brotli/brotli.blood) | 11 |
| [pkg/brotli/brotli/decode.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/brotli/brotli/decode.blood) | 2 |
| [pkg/brotli/brotli/fast.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/brotli/brotli/fast.blood) | 0 |
| [pkg/brotli/brotli/huffman.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/brotli/brotli/huffman.blood) | 1 |
| [pkg/brotli/brotli/state.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/brotli/brotli/state.blood) | 3 |
| [pkg/brotli/brotli/tables.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/brotli/brotli/tables.blood) | 1 |

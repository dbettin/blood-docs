---
title: brotli
description: Decodes Brotli. 11 public items.
---

```sh
blood pkg add brotli
```

This page has the README from [pkg/brotli](https://github.com/anomalyco/blood/tree/v0.0.24/pkg/brotli) at v0.0.24, then [every public item](#api). Its code samples are upstream's and weren't compiled for this site.

Pure-Blood RFC 7932 Brotli decoder with no capabilities and no FFI.

## Key exports

- `Error` (`Truncated`, `InvalidStream`, `OutputTooLarge`, `TrailingGarbage`), `DEFAULT_MAX_OUT` (`67_108_864`), and `Bits` (bit-stream reader) live in `brotli.blood`
- `decompress(input: [u8], max_out: u64) -> Vec<u8> fails { Error }` and `decompress_into(input: [u8], max_out: u64, mut out: Vec<u8>) -> u64 fails { Error }` live in `brotli/decode.blood` (alongside `fast`, `huffman`, `state`, and `tables` under `brotli/`)

## Tests

```sh
blood check pkg/brotli/
blood test pkg/brotli/
```

## API

Generated with `blood map` and `blood show` from blood 0.0.24. Parameters borrow unless the signature says `mut` or `move`.

| File | Items |
|---|---|
| [pkg/brotli/brotli.blood](#pkg-brotli-brotli-blood) | 4 |
| [pkg/brotli/brotli/decode.blood](#pkg-brotli-brotli-decode-blood) | 2 |
| [pkg/brotli/brotli/fast.blood](#pkg-brotli-brotli-fast-blood) | 0 |
| [pkg/brotli/brotli/huffman.blood](#pkg-brotli-brotli-huffman-blood) | 1 |
| [pkg/brotli/brotli/state.blood](#pkg-brotli-brotli-state-blood) | 3 |
| [pkg/brotli/brotli/tables.blood](#pkg-brotli-brotli-tables-blood) | 1 |

## pkg/brotli/brotli.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/brotli/brotli.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="brotli-Bits"><a class="ref-name" href="#brotli-Bits">brotli.Bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/brotli/brotli.blood#L119" target="_blank" rel="noopener" aria-label="brotli.Bits on GitHub">source ↗</a></div>

```blood sig
pub struct Bits { at: u64, buffer: u64, count: u64 }
```

LSB-first bit reader state: `at` is the cursor into input, `buffer` keeps prefetched bytes, and
`count` stays in `0..=63` so branchless refills never shift by 64.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="brotli-Error"><a class="ref-name" href="#brotli-Error">brotli.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/brotli/brotli.blood#L20" target="_blank" rel="noopener" aria-label="brotli.Error on GitHub">source ↗</a></div>

```blood sig
pub enum Error { Truncated, InvalidStream, OutputTooLarge, TrailingGarbage }
```

Why a stream was refused; std.text.show writes the variant (e.g. Error.Truncated).

<p class="ref-kind">Constants</p>

<div class="ref-item" id="brotli-DEFAULT_MAX_OUT"><a class="ref-name" href="#brotli-DEFAULT_MAX_OUT">brotli.DEFAULT_MAX_OUT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/brotli/brotli.blood#L16" target="_blank" rel="noopener" aria-label="brotli.DEFAULT_MAX_OUT on GitHub">source ↗</a></div>

```blood sig
pub const DEFAULT_MAX_OUT: u64
```

Aggregate output cap used when a caller names none (64 MiB, like std.compress.gzip and zstd).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="brotli-Bits-empty"><a class="ref-name" href="#brotli-Bits-empty">brotli.Bits.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/brotli/brotli.blood#L121" target="_blank" rel="noopener" aria-label="brotli.Bits.empty on GitHub">source ↗</a></div>

```blood sig
pub fn Bits.empty() -> Bits
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="brotli-Eq_for_Bits">Eq for brotli.Bits</code> <code id="brotli-Eq_for_Error">Eq for brotli.Error</code> <code id="brotli-Show_for_Bits">Show for brotli.Bits</code> <code id="brotli-Show_for_Error">Show for brotli.Error</code></p>


## pkg/brotli/brotli/decode.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/brotli/brotli/decode.blood)

<p class="ref-kind">Functions</p>

<div class="ref-item" id="brotli-decompress"><a class="ref-name" href="#brotli-decompress">brotli.decompress</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/brotli/brotli/decode.blood#L1008" target="_blank" rel="noopener" aria-label="brotli.decompress on GitHub">source ↗</a></div>

```blood sig
pub fn decompress(input: [u8], max_out: u64) -> Vec<u8> fails { Error }
```

Decodes one RFC 7932 stream into a fresh buffer. `max_out` is a hard bound on its output:
`0` admits only an empty stream; an uncapped caller passes `std.u64.MAX`.

<div class="ref-item" id="brotli-decompress_into"><a class="ref-name" href="#brotli-decompress_into">brotli.decompress_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/brotli/brotli/decode.blood#L1018" target="_blank" rel="noopener" aria-label="brotli.decompress_into on GitHub">source ↗</a></div>

```blood sig
pub fn decompress_into(input: [u8], max_out: u64, mut out: Vec<u8>) -> u64 fails { Error }
```

Decodes one RFC 7932 stream onto the end of `out` (`mut out` last, matching `gzip`, `zstd`, and
`snappy`), returning the bytes appended. A stream never refers to bytes that were already in
`out`, `max_out` bounds only the bytes it appends, and `out` keeps its prior contents on error.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="brotli-Eq_for_MetaHeader">Eq for brotli.MetaHeader</code></p>


## pkg/brotli/brotli/fast.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/brotli/brotli/fast.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="brotli-Eq_for_ChunkExit">Eq for brotli.ChunkExit</code> <code id="brotli-Eq_for_FastExit">Eq for brotli.FastExit</code> <code id="brotli-Eq_for_Pending">Eq for brotli.Pending</code></p>


## pkg/brotli/brotli/huffman.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/brotli/brotli/huffman.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="brotli-Huffman"><a class="ref-name" href="#brotli-Huffman">brotli.Huffman</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/brotli/brotli/huffman.blood#L6" target="_blank" rel="noopener" aria-label="brotli.Huffman on GitHub">source ↗</a></div>

```blood sig
pub struct Huffman { table: buf<u32>, single: i32 }
```

A canonical prefix code: an eight-bit root table with per-prefix subtables, and `single >= 0`
when the code has one symbol and consumes no bits at all.


## pkg/brotli/brotli/state.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/brotli/brotli/state.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="brotli-BlockState"><a class="ref-name" href="#brotli-BlockState">brotli.BlockState</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/brotli/brotli/state.blood#L7" target="_blank" rel="noopener" aria-label="brotli.BlockState on GitHub">source ↗</a></div>

```blood sig
pub struct BlockState { ntypes: u64, current: u64, previous: u64, count: u64, type_code: Huffman, len_code: Huffman }
```

One block category's switching state: how many block types exist, which is current, the type
before it (a block type symbol of 0 returns to it), the items left in the block, and the two
prefix codes a switch reads.

<div class="ref-item" id="brotli-Decoder"><a class="ref-name" href="#brotli-Decoder">brotli.Decoder</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/brotli/brotli/state.blood#L139" target="_blank" rel="noopener" aria-label="brotli.Decoder on GitHub">source ↗</a></div>

```blood sig
pub struct Decoder { bits: Bits, window: u64, max_out: u64, base: u64, dist: [u64; 4], p1: u8, p2: u8 }
```

Decoding state shared by every meta-block: the bit reader, the window size in bytes, the
caller's cap, the output byte the stream started at, and the four last distances (RFC 7932
section 4), newest first.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="brotli-Decoder-new"><a class="ref-name" href="#brotli-Decoder-new">brotli.Decoder.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/brotli/brotli/state.blood#L150" target="_blank" rel="noopener" aria-label="brotli.Decoder.new on GitHub">source ↗</a></div>

```blood sig
pub fn Decoder.new(max_out: u64, base: u64) -> Decoder
```

A decoder over a stream that starts writing at byte `base` of its output buffer.


## pkg/brotli/brotli/tables.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/brotli/brotli/tables.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="brotli-TrSpec"><a class="ref-name" href="#brotli-TrSpec">brotli.TrSpec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/brotli/brotli/tables.blood#L6" target="_blank" rel="noopener" aria-label="brotli.TrSpec on GitHub">source ↗</a></div>

```blood sig
pub struct TrSpec { kind: u8, prefix: u16, prefix_len: u8, suffix: u16, suffix_len: u8 }
```

One RFC 7932 word transform: its elementary kind and its prefix/suffix slice of TR_STR.


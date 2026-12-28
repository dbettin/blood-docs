---
title: snappy
description: Early. Snappy blocks and frames. 38 public items.
---

```sh
blood pkg add snappy
```

This page has the README from [pkg/snappy](https://github.com/anomalyco/blood/tree/v0.0.26/pkg/snappy) at v0.0.26, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Pure-Blood, zero-`unsafe` Snappy raw block and Snappy framing format (`.sz`, 2013-10-25 spec)
compression and decompression with masked Castagnoli CRC-32C checksums, bounded decoding, no
capabilities (`caps: []`), and no FFI.

## Wire Formats

- **Raw Snappy** (`format_description.txt`): little-endian 32-bit varint uncompressed length
  preamble (`0..=2^32 - 1`) followed by literal (`00`), Copy-1 (`01`), Copy-2 (`10`), and
  Copy-4 (`11`) tokens.
- **Snappy Framing Format** (`framing_format.txt`, `.sz`, `application/x-snappy-framed`):
  10-byte stream identifier chunk (`0xff 0x06 0x00 0x00 "sNaPpY"`), compressed (`0x00`) and
  uncompressed (`0x01`) chunks of at most `65,536` uncompressed bytes protected by masked
  CRC-32C (`((crc >> 15) | (crc << 17)) + 0xa282ead8`), padding (`0xfe`), reserved skippable
  (`0x80..=0xfd`), rejection of reserved unskippable (`0x02..=0x7f`), and concatenated streams.

## Public API

- **Constants:** `DEFAULT_MAX_OUT` (`64 MiB`), `MAX_RAW_INPUT` (`2^32 - 1`),
  `MAX_FRAME_CHUNK` (`65,536`), `FRAME_STREAM_IDENTIFIER`
- **Errors & Scratch:** `Error`, `CompressScratch`, `DecompressScratch`
- **Checksums:** `mask_checksum`, `unmask_checksum`, `masked_crc32c` (masked Castagnoli CRC-32C
  via `std.hash.crc32c`)
- **Raw blocks:** `compress_bound`, `uncompressed_length`, `compress`, `compress_into`,
  `compress_slice`, `decompress`, `decompress_into`, `decompress_with_scratch_into`,
  `decompress_slice`
- **Framed streams (one-shot & slice):** `compress_frame`, `compress_frame_into`,
  `compress_frame_with_scratch_into`, `decompress_frame`, `decompress_frame_into`,
  `decompress_frame_with_scratch_into`, `decompress_frame_slice`
- **Framed streams (incremental streaming):** `FrameEncoder` (`new`, `write_into`, `flush_into`,
  `finish_into`), `FrameDecoder` (`new`, `feed_into`, `finish`, `total_written`)

## Bounded Decoding & Safety Guarantees

- Every allocating decoder enforces a hard caller-supplied `max_out` cap (`0` admits only empty
  output; on any error, `*_into` helpers restore `out` to its prior length).
- Allocating raw decoding validates declared uncompressed lengths above `4,096` bytes against
  Snappy's theoretical maximum expansion (`1 + 64 * ((body_len - 2) / 3) + tail`, where `tail` is
  `0`/`1`/`11` for remainder `0`/`1`/`2`) before allocating, rejecting crafted varint bombs even
  when `max_out == std.u64.MAX`. Declarations of `<= 4,096` bytes skip that pre-check and remain
  bounded by `max_out` (cold `DecompressScratch` allocates at least `4,096` bytes); framed
  compressed-chunk header validation applies the same `> 4,096`-byte threshold.
- Framed decoding enforces `<= 65,536` uncompressed bytes per chunk, skips padding and skippable
  chunks without buffering their payloads in streaming mode, and verifies every chunk's masked
  CRC-32C. Streaming `FrameDecoder` enforces the hard wire-length ceiling (`393,225` bytes) and
  uncompressed-chunk `max_out` budget at the 4-byte chunk header, early-validates compressed-chunk
  varint/expansion bounds within the first 9 payload bytes before buffering split chunks, and
  restores both `out.len()` and `total_written()` on error.
- `decompress_slice` and `decompress_frame_slice` never write past the decoded length (and keep
  all SIMD wildcopy slack strictly inside `dst[0..target_len]`).
- Steady-state `compress_slice`, `decompress_slice`, and `decompress_frame_slice` perform zero
  heap allocations (verified via `@budget(max_heap_allocs: 0)`).

## Interoperability

Verified bidirectional byte-exact interoperability across 15 workloads (Google Snappy's 11
`testdata` files plus 4 synthetic workloads) + empty against **Google Snappy 1.3.1** (raw,
including rejection of official `baddata1/2/3.snappy`) and **`golang/snappy` v1.0.0** (framed).

## API

Generated with `blood map` and `blood show` from blood 0.0.26. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="snappy-CompressScratch"><a class="ref-name" href="#snappy-CompressScratch">snappy.CompressScratch</a><a class="ref-of" href="#of-snappy-CompressScratch">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/snappy.blood#L33" target="_blank" rel="noopener" title="snappy.CompressScratch on GitHub">pkg/snappy/snappy.blood ↗</a></div>

```blood sig
pub struct snappy.CompressScratch
```

Reusable scratch buffers for allocation-free steady-state Snappy compression.

<div class="ref-members" id="of-snappy-CompressScratch">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="snappy-CompressScratch-new" data-of="snappy.CompressScratch"><a class="ref-name" href="#snappy-CompressScratch-new">snappy.CompressScratch.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/snappy.blood#L39" target="_blank" rel="noopener" title="snappy.CompressScratch.new on GitHub">pkg/snappy/snappy.blood ↗</a></div>

```blood sig
pub fn snappy.CompressScratch.new() -> CompressScratch
```

Allocates an empty reusable compression scratch state (buffers grow lazily on first use).

</div>

<div class="ref-item" id="snappy-DecompressScratch"><a class="ref-name" href="#snappy-DecompressScratch">snappy.DecompressScratch</a><a class="ref-of" href="#of-snappy-DecompressScratch">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/snappy.blood#L47" target="_blank" rel="noopener" title="snappy.DecompressScratch on GitHub">pkg/snappy/snappy.blood ↗</a></div>

```blood sig
pub struct snappy.DecompressScratch
```

Reusable scratch buffer for allocation-free steady-state Snappy decompression.

<div class="ref-members" id="of-snappy-DecompressScratch">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="snappy-DecompressScratch-new" data-of="snappy.DecompressScratch"><a class="ref-name" href="#snappy-DecompressScratch-new">snappy.DecompressScratch.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/snappy.blood#L52" target="_blank" rel="noopener" title="snappy.DecompressScratch.new on GitHub">pkg/snappy/snappy.blood ↗</a></div>

```blood sig
pub fn snappy.DecompressScratch.new() -> DecompressScratch
```

Allocates an empty reusable decompression scratch state.

</div>

<div class="ref-item" id="snappy-FrameDecoder"><a class="ref-name" href="#snappy-FrameDecoder">snappy.FrameDecoder</a><a class="ref-of" href="#of-snappy-FrameDecoder">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/frame.blood#L358" target="_blank" rel="noopener" title="snappy.FrameDecoder on GitHub">pkg/snappy/frame.blood ↗</a></div>

```blood sig
pub struct snappy.FrameDecoder
```

Streaming incremental Snappy framed decoder supporting arbitrary input chunk boundaries (down
to 1 byte per call), concatenated streams, padding/skippable chunks, per-chunk masked CRC-32C
verification, early header/varint rejection, and a hard aggregate `max_out` cap across the
stream.

<div class="ref-members" id="of-snappy-FrameDecoder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="snappy-FrameDecoder-feed_into" data-of="snappy.FrameDecoder"><a class="ref-name" href="#snappy-FrameDecoder-feed_into">snappy.FrameDecoder.feed_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/frame.blood#L419" target="_blank" rel="noopener" title="snappy.FrameDecoder.feed_into on GitHub">pkg/snappy/frame.blood ↗</a></div>

```blood sig
pub fn snappy.FrameDecoder.feed_into(mut dec: FrameDecoder, src: [u8], mut out: Vec<u8>) -> u64 fails { Error }
```

Feeds framed input bytes `src`, appending decoded output onto `out` and returning bytes
appended during this call. Restores both `out.len()` and `total_written()` on error.

<div class="ref-item" id="snappy-FrameDecoder-finish" data-of="snappy.FrameDecoder"><a class="ref-name" href="#snappy-FrameDecoder-finish">snappy.FrameDecoder.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/frame.blood#L540" target="_blank" rel="noopener" title="snappy.FrameDecoder.finish on GitHub">pkg/snappy/frame.blood ↗</a></div>

```blood sig
pub fn snappy.FrameDecoder.finish(move dec: FrameDecoder) fails { Error }
```

Verifies that the framed stream saw a valid stream identifier and ended on a clean chunk
boundary, consuming the decoder.

<div class="ref-item" id="snappy-FrameDecoder-new" data-of="snappy.FrameDecoder"><a class="ref-name" href="#snappy-FrameDecoder-new">snappy.FrameDecoder.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/frame.blood#L375" target="_blank" rel="noopener" title="snappy.FrameDecoder.new on GitHub">pkg/snappy/frame.blood ↗</a></div>

```blood sig
pub fn snappy.FrameDecoder.new(max_out: u64) -> FrameDecoder
```

Creates a fresh streaming `FrameDecoder` capped at `max_out` total decoded bytes.

<div class="ref-item" id="snappy-FrameDecoder-total_written" data-of="snappy.FrameDecoder"><a class="ref-name" href="#snappy-FrameDecoder-total_written">snappy.FrameDecoder.total_written</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/frame.blood#L394" target="_blank" rel="noopener" title="snappy.FrameDecoder.total_written on GitHub">pkg/snappy/frame.blood ↗</a></div>

```blood sig
pub fn snappy.FrameDecoder.total_written(dec: FrameDecoder) -> u64
```

Total decoded bytes produced by this decoder so far.

</div>

<div class="ref-item" id="snappy-FrameEncoder"><a class="ref-name" href="#snappy-FrameEncoder">snappy.FrameEncoder</a><a class="ref-of" href="#of-snappy-FrameEncoder">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/frame.blood#L271" target="_blank" rel="noopener" title="snappy.FrameEncoder on GitHub">pkg/snappy/frame.blood ↗</a></div>

```blood sig
pub struct snappy.FrameEncoder
```

Streaming incremental Snappy framed encoder. Buffers partial input up to `MAX_FRAME_CHUNK`
(`64 KiB`), emits the stream identifier once, and writes compressed or uncompressed chunks with
masked CRC-32C checksums.

<div class="ref-members" id="of-snappy-FrameEncoder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="snappy-FrameEncoder-finish_into" data-of="snappy.FrameEncoder"><a class="ref-name" href="#snappy-FrameEncoder-finish_into">snappy.FrameEncoder.finish_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/frame.blood#L343" target="_blank" rel="noopener" title="snappy.FrameEncoder.finish_into on GitHub">pkg/snappy/frame.blood ↗</a></div>

```blood sig
pub fn snappy.FrameEncoder.finish_into(move enc: FrameEncoder, mut out: Vec<u8>) -> u64
```

Emits the stream identifier (if not yet written) and flushes any buffered bytes, consuming the
encoder and returning bytes appended to `out`.

<div class="ref-item" id="snappy-FrameEncoder-flush_into" data-of="snappy.FrameEncoder"><a class="ref-name" href="#snappy-FrameEncoder-flush_into">snappy.FrameEncoder.flush_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/frame.blood#L331" target="_blank" rel="noopener" title="snappy.FrameEncoder.flush_into on GitHub">pkg/snappy/frame.blood ↗</a></div>

```blood sig
pub fn snappy.FrameEncoder.flush_into(mut enc: FrameEncoder, mut out: Vec<u8>) -> u64
```

Flushes any buffered bytes (< 64 KiB) as a framed chunk onto `out`, returning bytes appended.

<div class="ref-item" id="snappy-FrameEncoder-new" data-of="snappy.FrameEncoder"><a class="ref-name" href="#snappy-FrameEncoder-new">snappy.FrameEncoder.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/frame.blood#L278" target="_blank" rel="noopener" title="snappy.FrameEncoder.new on GitHub">pkg/snappy/frame.blood ↗</a></div>

```blood sig
pub fn snappy.FrameEncoder.new() -> FrameEncoder
```

Creates a fresh streaming `FrameEncoder`.

<div class="ref-item" id="snappy-FrameEncoder-write_into" data-of="snappy.FrameEncoder"><a class="ref-name" href="#snappy-FrameEncoder-write_into">snappy.FrameEncoder.write_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/frame.blood#L295" target="_blank" rel="noopener" title="snappy.FrameEncoder.write_into on GitHub">pkg/snappy/frame.blood ↗</a></div>

```blood sig
pub fn snappy.FrameEncoder.write_into(mut enc: FrameEncoder, src: [u8], mut out: Vec<u8>) -> u64
```

Feeds `src` into the encoder, appending any completed framed chunks onto `out` and returning
bytes appended to `out`.

</div>


## Enums

<div class="ref-item" id="snappy-Error"><a class="ref-name" href="#snappy-Error">snappy.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/snappy.blood#L23" target="_blank" rel="noopener" title="snappy.Error on GitHub">pkg/snappy/snappy.blood ↗</a></div>

```blood sig
pub enum snappy.Error { Truncated, Corrupt, OutputTooLarge, BadMagic, UnsupportedChunk, ChecksumMismatch }
```

Why Snappy compression or decompression failed.


## Functions

<div class="ref-item" id="snappy-compress"><a class="ref-name" href="#snappy-compress">snappy.compress</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/snappy.blood#L118" target="_blank" rel="noopener" title="snappy.compress on GitHub">pkg/snappy/snappy.blood ↗</a></div>

```blood sig
pub fn snappy.compress(src: [u8]) -> Vec<u8> fails { Error }
```

Compresses `src` into a fresh `Vec<u8>` in the raw Snappy format.

<div class="ref-item" id="snappy-compress_bound"><a class="ref-name" href="#snappy-compress_bound">snappy.compress_bound</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/snappy.blood#L80" target="_blank" rel="noopener" title="snappy.compress_bound on GitHub">pkg/snappy/snappy.blood ↗</a></div>

```blood sig
pub fn snappy.compress_bound(input_len: u64) -> u64
```

Worst-case compressed byte length for a raw Snappy block of `input_len` bytes, matching
Google Snappy's `MaxCompressedLength` (`32 + input_len + input_len / 6`, or `0` if
`input_len > MAX_RAW_INPUT`).

<div class="ref-item" id="snappy-compress_frame"><a class="ref-name" href="#snappy-compress_frame">snappy.compress_frame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/snappy.blood#L184" target="_blank" rel="noopener" title="snappy.compress_frame on GitHub">pkg/snappy/snappy.blood ↗</a></div>

```blood sig
pub fn snappy.compress_frame(src: [u8]) -> Vec<u8>
```

Compresses `src` into a fresh Snappy framed stream `Vec<u8>`.

<div class="ref-item" id="snappy-compress_frame_into"><a class="ref-name" href="#snappy-compress_frame_into">snappy.compress_frame_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/snappy.blood#L192" target="_blank" rel="noopener" title="snappy.compress_frame_into on GitHub">pkg/snappy/snappy.blood ↗</a></div>

```blood sig
pub fn snappy.compress_frame_into(src: [u8], mut out: Vec<u8>) -> u64
```

Appends one Snappy framed stream containing `src` onto `out`, returning bytes written.

<div class="ref-item" id="snappy-compress_frame_with_scratch_into"><a class="ref-name" href="#snappy-compress_frame_with_scratch_into">snappy.compress_frame_with_scratch_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/frame.blood#L141" target="_blank" rel="noopener" title="snappy.compress_frame_with_scratch_into on GitHub">pkg/snappy/frame.blood ↗</a></div>

```blood sig
pub fn snappy.compress_frame_with_scratch_into(src: [u8], mut scratch: CompressScratch, mut out: Vec<u8>) -> u64
```

Appends one Snappy framed stream containing `src` onto `out` using reusable `scratch`,
returning total framed bytes appended.

<div class="ref-item" id="snappy-compress_into"><a class="ref-name" href="#snappy-compress_into">snappy.compress_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/snappy.blood#L103" target="_blank" rel="noopener" title="snappy.compress_into on GitHub">pkg/snappy/snappy.blood ↗</a></div>

```blood sig
pub fn snappy.compress_into(src: [u8], mut scratch: CompressScratch, mut out: Vec<u8>) -> u64 fails { Error }
```

Compresses `src` in the raw Snappy format, appending onto `out` using reusable `scratch` and
returning the number of compressed bytes appended.

<div class="ref-item" id="snappy-compress_slice"><a class="ref-name" href="#snappy-compress_slice">snappy.compress_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/snappy.blood#L95" target="_blank" rel="noopener" title="snappy.compress_slice on GitHub">pkg/snappy/snappy.blood ↗</a></div>

```blood sig
pub fn snappy.compress_slice(src: [u8], mut dst: [u8], mut scratch: CompressScratch) -> u64 fails { Error }
```

Compresses `src` into `dst[0..]` in the raw Snappy format using reusable `scratch`, returning
the number of compressed bytes written. Fails with `Error.OutputTooLarge` if `src.len() > MAX_RAW_INPUT`
or `dst` is too small.

<div class="ref-item" id="snappy-decompress"><a class="ref-name" href="#snappy-decompress">snappy.decompress</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/snappy.blood#L177" target="_blank" rel="noopener" title="snappy.decompress on GitHub">pkg/snappy/snappy.blood ↗</a></div>

```blood sig
pub fn snappy.decompress(src: [u8], max_out: u64) -> Vec<u8> fails { Error }
```

Decompresses a raw Snappy block `src` into a fresh `Vec<u8>`, bounded by `max_out`.

<div class="ref-item" id="snappy-decompress_frame"><a class="ref-name" href="#snappy-decompress_frame">snappy.decompress_frame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/snappy.blood#L206" target="_blank" rel="noopener" title="snappy.decompress_frame on GitHub">pkg/snappy/snappy.blood ↗</a></div>

```blood sig
pub fn snappy.decompress_frame(src: [u8], max_out: u64) -> Vec<u8> fails { Error }
```

Decompresses one or more concatenated Snappy framed streams into a fresh `Vec<u8>`, bounded by
`max_out`.

<div class="ref-item" id="snappy-decompress_frame_into"><a class="ref-name" href="#snappy-decompress_frame_into">snappy.decompress_frame_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/snappy.blood#L199" target="_blank" rel="noopener" title="snappy.decompress_frame_into on GitHub">pkg/snappy/snappy.blood ↗</a></div>

```blood sig
pub fn snappy.decompress_frame_into(src: [u8], max_out: u64, mut out: Vec<u8>) -> u64 fails { Error }
```

Decodes one or more concatenated Snappy framed streams from `src` onto `out`, bounded by
`max_out` total appended bytes. Restores `out.len()` on error.

<div class="ref-item" id="snappy-decompress_frame_slice"><a class="ref-name" href="#snappy-decompress_frame_slice">snappy.decompress_frame_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/frame.blood#L213" target="_blank" rel="noopener" title="snappy.decompress_frame_slice on GitHub">pkg/snappy/frame.blood ↗</a></div>

```blood sig
pub fn snappy.decompress_frame_slice(src: [u8], mut dst: [u8]) -> u64 fails { Error }
```

Decodes one or more concatenated Snappy framed streams directly into `dst[0..]` without
intermediate allocations or zero-filling, returning total decoded bytes written.
Fails with `Error.OutputTooLarge` when `dst` is too small. On error, `dst` may be partially
overwritten.

<div class="ref-item" id="snappy-decompress_frame_with_scratch_into"><a class="ref-name" href="#snappy-decompress_frame_with_scratch_into">snappy.decompress_frame_with_scratch_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/frame.blood#L161" target="_blank" rel="noopener" title="snappy.decompress_frame_with_scratch_into on GitHub">pkg/snappy/frame.blood ↗</a></div>

```blood sig
pub fn snappy.decompress_frame_with_scratch_into(src: [u8], max_out: u64, mut scratch: DecompressScratch, mut out: Vec<u8>) -> u64 fails { Error }
```

Decodes one or more concatenated Snappy framed streams from `src` onto `out` using reusable
`scratch`, verifying stream identifier and per-chunk masked CRC-32C checksums.
`max_out` is a hard cap on total appended bytes. Restores `out.len()` on any error.

<div class="ref-item" id="snappy-decompress_into"><a class="ref-name" href="#snappy-decompress_into">snappy.decompress_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/snappy.blood#L162" target="_blank" rel="noopener" title="snappy.decompress_into on GitHub">pkg/snappy/snappy.blood ↗</a></div>

```blood sig
pub fn snappy.decompress_into(src: [u8], max_out: u64, mut out: Vec<u8>) -> u64 fails { Error }
```

Decompresses a raw Snappy block `src` onto the end of `out`, bounded by `max_out`.
Rejects impossible declared expansion ratios before allocating when the declared length exceeds
4,096 bytes (smaller declarations still obey `max_out`), and restores `out.len()` on error.

<div class="ref-item" id="snappy-decompress_slice"><a class="ref-name" href="#snappy-decompress_slice">snappy.decompress_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/snappy.blood#L130" target="_blank" rel="noopener" title="snappy.decompress_slice on GitHub">pkg/snappy/snappy.blood ↗</a></div>

```blood sig
pub fn snappy.decompress_slice(src: [u8], mut dst: [u8]) -> u64 fails { Error }
```

Decompresses a raw Snappy block `src` directly into `dst[0..]`, returning decoded bytes written.
Fails with `Error.OutputTooLarge` when `dst.len()` is smaller than the declared uncompressed
length. Never writes past `target_len` (strictly within `dst[0..target_len]`).

<div class="ref-item" id="snappy-decompress_with_scratch_into"><a class="ref-name" href="#snappy-decompress_with_scratch_into">snappy.decompress_with_scratch_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/snappy.blood#L138" target="_blank" rel="noopener" title="snappy.decompress_with_scratch_into on GitHub">pkg/snappy/snappy.blood ↗</a></div>

```blood sig
pub fn snappy.decompress_with_scratch_into(src: [u8], max_out: u64, mut scratch: DecompressScratch, mut out: Vec<u8>) -> u64 fails { Error }
```

Decompresses a raw Snappy block `src` onto the end of `out` using reusable `scratch`, bounded
by `max_out`. Rejects impossible declared expansion ratios before allocating when the declared
length exceeds 4,096 bytes (smaller declarations still obey `max_out`), and restores `out.len()`
on any error.

<div class="ref-item" id="snappy-mask_checksum"><a class="ref-name" href="#snappy-mask_checksum">snappy.mask_checksum</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/snappy.blood#L59" target="_blank" rel="noopener" title="snappy.mask_checksum on GitHub">pkg/snappy/snappy.blood ↗</a></div>

```blood sig
pub fn snappy.mask_checksum(crc: u32) -> u32
```

Applies the Snappy framing format checksum mask (`((crc >> 15) | (crc << 17)) + 0xa282ead8`).

<div class="ref-item" id="snappy-masked_crc32c"><a class="ref-name" href="#snappy-masked_crc32c">snappy.masked_crc32c</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/snappy.blood#L73" target="_blank" rel="noopener" title="snappy.masked_crc32c on GitHub">pkg/snappy/snappy.blood ↗</a></div>

```blood sig
pub fn snappy.masked_crc32c(data: [u8]) -> u32
```

Computes the masked Castagnoli CRC-32C used by Snappy framing format chunks via [`std.hash.crc32c`](std-hash.html#std-hash-crc32c).

<div class="ref-item" id="snappy-uncompressed_length"><a class="ref-name" href="#snappy-uncompressed_length">snappy.uncompressed_length</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/snappy.blood#L87" target="_blank" rel="noopener" title="snappy.uncompressed_length on GitHub">pkg/snappy/snappy.blood ↗</a></div>

```blood sig
pub fn snappy.uncompressed_length(src: [u8]) -> u64 fails { Error }
```

Reads the declared uncompressed byte length from a raw Snappy stream's leading 32-bit varint
without decompressing the body.

<div class="ref-item" id="snappy-unmask_checksum"><a class="ref-name" href="#snappy-unmask_checksum">snappy.unmask_checksum</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/snappy.blood#L66" target="_blank" rel="noopener" title="snappy.unmask_checksum on GitHub">pkg/snappy/snappy.blood ↗</a></div>

```blood sig
pub fn snappy.unmask_checksum(masked: u32) -> u32
```

Reverses `mask_checksum` back to the raw CRC-32C value.


## Constants

<div class="ref-item" id="snappy-DEFAULT_MAX_OUT"><a class="ref-name" href="#snappy-DEFAULT_MAX_OUT">snappy.DEFAULT_MAX_OUT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/snappy.blood#L8" target="_blank" rel="noopener" title="snappy.DEFAULT_MAX_OUT on GitHub">pkg/snappy/snappy.blood ↗</a></div>

```blood sig
pub const snappy.DEFAULT_MAX_OUT: u64
```

Default hard cap on decoded output (64 MiB), matching `pkg/lz4`, `pkg/brotli`, and
`std.compress.zstd`.

<div class="ref-item" id="snappy-FRAME_STREAM_IDENTIFIER"><a class="ref-name" href="#snappy-FRAME_STREAM_IDENTIFIER">snappy.FRAME_STREAM_IDENTIFIER</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/snappy.blood#L17" target="_blank" rel="noopener" title="snappy.FRAME_STREAM_IDENTIFIER on GitHub">pkg/snappy/snappy.blood ↗</a></div>

```blood sig
pub const snappy.FRAME_STREAM_IDENTIFIER: [u8; 10]
```

Canonical 10-byte Snappy framed stream identifier chunk (`0xff`, length `6`, `"sNaPpY"`).

<div class="ref-item" id="snappy-MAX_FRAME_CHUNK"><a class="ref-name" href="#snappy-MAX_FRAME_CHUNK">snappy.MAX_FRAME_CHUNK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/snappy.blood#L14" target="_blank" rel="noopener" title="snappy.MAX_FRAME_CHUNK on GitHub">pkg/snappy/snappy.blood ↗</a></div>

```blood sig
pub const snappy.MAX_FRAME_CHUNK: u64
```

Maximum uncompressed payload bytes in a single Snappy framed stream chunk (`64 KiB`, spec §4.2–4.3).

<div class="ref-item" id="snappy-MAX_RAW_INPUT"><a class="ref-name" href="#snappy-MAX_RAW_INPUT">snappy.MAX_RAW_INPUT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/snappy.blood#L11" target="_blank" rel="noopener" title="snappy.MAX_RAW_INPUT on GitHub">pkg/snappy/snappy.blood ↗</a></div>

```blood sig
pub const snappy.MAX_RAW_INPUT: u64
```

Maximum uncompressed length representable by the raw Snappy 32-bit varint preamble (`2^32 - 1`).


## Trait implementations

<p class="ref-impls"><code id="snappy-Eq_for_DecodePhase">Eq for snappy.DecodePhase</code> <code id="snappy-Eq_for_Error">Eq for snappy.Error</code> <code id="snappy-Show_for_DecodePhase">Show for snappy.DecodePhase</code> <code id="snappy-Show_for_Error">Show for snappy.Error</code></p>


## Files

| File | Items |
|---|---|
| [pkg/snappy/frame.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/frame.blood) | 13 |
| [pkg/snappy/snappy.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/snappy/snappy.blood) | 25 |

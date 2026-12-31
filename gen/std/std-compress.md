---
title: std/compress
description: gzip, Deflate, zlib and Zstandard.
---

`std/compress` has 172 public items in blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="std-compress-deflate-Bits"><a class="ref-name" href="#std-compress-deflate-Bits">std.compress.deflate.Bits</a><a class="ref-of" href="#of-std-compress-deflate-Bits">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L47" target="_blank" rel="noopener" title="std.compress.deflate.Bits on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub struct std.compress.deflate.Bits { at: u64, buffer: u64, count: u64 }
```

LSB-first bit reader state shared by `std.compress.deflate` and `std.compress.gzip`.
`at` is the byte cursor in the current input slice; `buffer` holds `count` prefetched bits
so streaming callers can resume across chunk boundaries or save and restore `Bits`.

<div class="ref-members" id="of-std-compress-deflate-Bits">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-compress-deflate-Bits-empty" data-of="std.compress.deflate.Bits"><a class="ref-name" href="#std-compress-deflate-Bits-empty">std.compress.deflate.Bits.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L50" target="_blank" rel="noopener" title="std.compress.deflate.Bits.empty on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.Bits.empty() -> Bits
```

Returns a zeroed bit reader at byte offset 0 with no prefetched bits.

</div>

<div class="ref-item" id="std-compress-deflate-BitWriter"><a class="ref-name" href="#std-compress-deflate-BitWriter">std.compress.deflate.BitWriter</a><a class="ref-of" href="#of-std-compress-deflate-BitWriter">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/encode/scratch.blood#L109" target="_blank" rel="noopener" title="std.compress.deflate.BitWriter on GitHub">std/compress/deflate/encode/scratch.blood ↗</a></div>

```blood sig
pub struct std.compress.deflate.BitWriter { acc: u64, nb: u64 }
```

LSB-first bit writer. acc holds fewer than eight pending bits after every write, so a code of
at most sixteen bits and a shift of at most seven never leave the 64-bit word.

<div class="ref-members" id="of-std-compress-deflate-BitWriter">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-compress-deflate-BitWriter-new" data-of="std.compress.deflate.BitWriter"><a class="ref-name" href="#std-compress-deflate-BitWriter-new">std.compress.deflate.BitWriter.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/encode/scratch.blood#L111" target="_blank" rel="noopener" title="std.compress.deflate.BitWriter.new on GitHub">std/compress/deflate/encode/scratch.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.BitWriter.new() -> BitWriter
```

</div>

<div class="ref-item" id="std-compress-deflate-CompressScratch"><a class="ref-name" href="#std-compress-deflate-CompressScratch">std.compress.deflate.CompressScratch</a><a class="ref-of" href="#of-std-compress-deflate-CompressScratch">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/encode/scratch.blood#L385" target="_blank" rel="noopener" title="std.compress.deflate.CompressScratch on GitHub">std/compress/deflate/encode/scratch.blood ↗</a></div>

```blood sig
pub struct std.compress.deflate.CompressScratch
```

Reusable compression tables and block workspace for `deflate_with_scratch_into`,
`deflate_level_with_scratch_into`, and `deflate_zlib_level_with_scratch_into`.
Keeping one scratch across calls avoids reallocating the hash, link, token, and DP buffers;
each call clears only the active hash-head slice in place via `memset` and produces output
byte-identical to one-shot `deflate_level_into` across all levels and input sizes.

<div class="ref-members" id="of-std-compress-deflate-CompressScratch">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-compress-deflate-CompressScratch-new" data-of="std.compress.deflate.CompressScratch"><a class="ref-name" href="#std-compress-deflate-CompressScratch-new">std.compress.deflate.CompressScratch.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/encode/scratch.blood#L390" target="_blank" rel="noopener" title="std.compress.deflate.CompressScratch.new on GitHub">std/compress/deflate/encode/scratch.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.CompressScratch.new() -> CompressScratch
```

Creates an empty compression scratch workspace whose internal buffers grow on demand.

<div class="ref-item" id="std-compress-deflate-CompressScratch-reset" data-of="std.compress.deflate.CompressScratch"><a class="ref-name" href="#std-compress-deflate-CompressScratch-reset">std.compress.deflate.CompressScratch.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/encode/scratch.blood#L395" target="_blank" rel="noopener" title="std.compress.deflate.CompressScratch.reset on GitHub">std/compress/deflate/encode/scratch.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.CompressScratch.reset(mut s: CompressScratch)
```

Invalidates cached table sentinels while retaining all allocated backing storage.

</div>

<div class="ref-item" id="std-compress-deflate-Inflated"><a class="ref-name" href="#std-compress-deflate-Inflated">std.compress.deflate.Inflated</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L41" target="_blank" rel="noopener" title="std.compress.deflate.Inflated on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub struct std.compress.deflate.Inflated { bytes: std.Vec<u8>, consumed: u64 }
```

<div class="ref-item" id="std-compress-deflate-InflatedInto"><a class="ref-name" href="#std-compress-deflate-InflatedInto">std.compress.deflate.InflatedInto</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/inflate/prefix.blood#L42" target="_blank" rel="noopener" title="std.compress.deflate.InflatedInto on GitHub">std/compress/deflate/inflate/prefix.blood ↗</a></div>

```blood sig
pub struct std.compress.deflate.InflatedInto { written: u64, consumed: u64 }
```

Byte counts returned by `inflate_consumed_into`, `inflate_consumed_with_scratch_into`,
`inflate_zlib_consumed_into`, and `inflate_zlib_consumed_with_scratch_into`.

<div class="ref-item" id="std-compress-deflate-InflateScratch"><a class="ref-name" href="#std-compress-deflate-InflateScratch">std.compress.deflate.InflateScratch</a><a class="ref-of" href="#of-std-compress-deflate-InflateScratch">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/inflate/compact.blood#L730" target="_blank" rel="noopener" title="std.compress.deflate.InflateScratch on GitHub">std/compress/deflate/inflate/compact.blood ↗</a></div>

```blood sig
pub struct std.compress.deflate.InflateScratch
```

Reusable decode tables for `inflate_with_scratch_into`, `inflate_zlib_with_scratch_into`,
`inflate_consumed_with_scratch_into`, `inflate_zlib_consumed_with_scratch_into`,
`inflate_prefix_with_scratch_into`, and `inflate_zlib_prefix_with_scratch_into`.

Keeping one scratch across streams avoids reallocating the dynamic SoA tables and the cached
fused 12-bit fixed-Huffman table. Every dynamic block rebuilds its tables from scratch, and
the cached fixed table depends only on RFC 1951's constant lengths and `max_window`, so
reusing a scratch after any decode error never leaks stale state. For zero-allocation warm
reuse, warm once on a stream exercising the block kind (dynamic and/or fixed) and ensure `out`
has capacity for at least `out.len() + decoded_len` bytes (plus `FAST_OUT_SLACK` = 328 bytes
of spare room so the fast loop runs without early fallback).

<div class="ref-members" id="of-std-compress-deflate-InflateScratch">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-compress-deflate-InflateScratch-new" data-of="std.compress.deflate.InflateScratch"><a class="ref-name" href="#std-compress-deflate-InflateScratch-new">std.compress.deflate.InflateScratch.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/inflate/compact.blood#L744" target="_blank" rel="noopener" title="std.compress.deflate.InflateScratch.new on GitHub">std/compress/deflate/inflate/compact.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.InflateScratch.new() -> InflateScratch
```

Creates an empty inflate scratch workspace; its internal buffers allocate lazily on first use.

<div class="ref-item" id="std-compress-deflate-InflateScratch-reset" data-of="std.compress.deflate.InflateScratch"><a class="ref-name" href="#std-compress-deflate-InflateScratch-reset">std.compress.deflate.InflateScratch.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/inflate/compact.blood#L760" target="_blank" rel="noopener" title="std.compress.deflate.InflateScratch.reset on GitHub">std/compress/deflate/inflate/compact.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.InflateScratch.reset(mut s: InflateScratch)
```

Invalidates cached logical table state while keeping allocated backing buffers for reuse.

</div>

<div class="ref-item" id="std-compress-deflate-Options"><a class="ref-name" href="#std-compress-deflate-Options">std.compress.deflate.Options</a><a class="ref-of" href="#of-std-compress-deflate-Options">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L33" target="_blank" rel="noopener" title="std.compress.deflate.Options on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub struct std.compress.deflate.Options { max_out: u64, max_blocks: u64, size_hint: u64 }
```

`max_out` is a hard bound on the decoded bytes (`0` admits only an empty
result). `size_hint` is the first allocation for a stream whose size no
header declares: a guess only, clamped to `max_out` and never trusted as a
bound, so a crafted claim cannot become an allocation past the cap.

<div class="ref-members" id="of-std-compress-deflate-Options">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-compress-deflate-Options-default" data-of="std.compress.deflate.Options"><a class="ref-name" href="#std-compress-deflate-Options-default">std.compress.deflate.Options.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L39" target="_blank" rel="noopener" title="std.compress.deflate.Options.default on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.Options.default() -> Options
```

</div>

<div class="ref-item" id="std-compress-gzip-Decoder"><a class="ref-name" href="#std-compress-gzip-Decoder">std.compress.gzip.Decoder</a><a class="ref-of" href="#of-std-compress-gzip-Decoder">9 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/gzip/lib.blood#L140" target="_blank" rel="noopener" title="std.compress.gzip.Decoder on GitHub">std/compress/gzip/lib.blood ↗</a></div>

```blood sig
pub struct std.compress.gzip.Decoder
```

The streaming RFC 1952 decoder. Input chunks are staged in `feed` so a Huffman code or a block
header may straddle a chunk boundary and retry once more bytes arrive; output is staged in
`win` (history plus pending bytes) and handed over in bounded steps. Live memory is therefore a
fixed window plus one 64 KiB input stage, never the decoded size.

<div class="ref-members" id="of-std-compress-gzip-Decoder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-compress-gzip-Decoder-bytes_out" data-of="std.compress.gzip.Decoder"><a class="ref-name" href="#std-compress-gzip-Decoder-bytes_out">std.compress.gzip.Decoder.bytes_out</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/gzip/lib.blood#L210" target="_blank" rel="noopener" title="std.compress.gzip.Decoder.bytes_out on GitHub">std/compress/gzip/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.gzip.Decoder.bytes_out(d: Decoder) -> u64
```

Total bytes decoded so far, across every member.

<div class="ref-item" id="std-compress-gzip-Decoder-finish" data-of="std.compress.gzip.Decoder"><a class="ref-name" href="#std-compress-gzip-Decoder-finish">std.compress.gzip.Decoder.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/gzip/lib.blood#L625" target="_blank" rel="noopener" title="std.compress.gzip.Decoder.finish on GitHub">std/compress/gzip/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.gzip.Decoder.finish(mut d: Decoder, mut out: Vec<u8>) -> u64 fails { Error }
```

Completes the stream: decodes what the staged feed still holds, emits everything staged, then
refuses unless the stream ended cleanly. Returns the total decoded byte count.

<div class="ref-item" id="std-compress-gzip-Decoder-finish_bounded" data-of="std.compress.gzip.Decoder"><a class="ref-name" href="#std-compress-gzip-Decoder-finish_bounded">std.compress.gzip.Decoder.finish_bounded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/gzip/lib.blood#L615" target="_blank" rel="noopener" title="std.compress.gzip.Decoder.finish_bounded on GitHub">std/compress/gzip/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.gzip.Decoder.finish_bounded(mut d: Decoder, max_step: u64, mut out: Vec<u8>) -> u64 fails { Error }
```

Emits up to `max_step` bytes (`0` means every byte) of the tail at end of input, resuming
across calls, and records `is_finished` once the stream ended cleanly. Unlike `finish`, the
cap is the caller's step, so any remaining staged bytes are decoded and drained under that
same step instead of being expanded past it.

<div class="ref-item" id="std-compress-gzip-Decoder-is_finished" data-of="std.compress.gzip.Decoder"><a class="ref-name" href="#std-compress-gzip-Decoder-is_finished">std.compress.gzip.Decoder.is_finished</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/gzip/lib.blood#L213" target="_blank" rel="noopener" title="std.compress.gzip.Decoder.is_finished on GitHub">std/compress/gzip/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.gzip.Decoder.is_finished(d: Decoder) -> bool
```

True once the stream reached a clean end (every member checksummed, nothing left to decode).

<div class="ref-item" id="std-compress-gzip-Decoder-members" data-of="std.compress.gzip.Decoder"><a class="ref-name" href="#std-compress-gzip-Decoder-members">std.compress.gzip.Decoder.members</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/gzip/lib.blood#L223" target="_blank" rel="noopener" title="std.compress.gzip.Decoder.members on GitHub">std/compress/gzip/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.gzip.Decoder.members(d: Decoder) -> u64
```

Complete gzip members decoded so far.

<div class="ref-item" id="std-compress-gzip-Decoder-new" data-of="std.compress.gzip.Decoder"><a class="ref-name" href="#std-compress-gzip-Decoder-new">std.compress.gzip.Decoder.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/gzip/lib.blood#L172" target="_blank" rel="noopener" title="std.compress.gzip.Decoder.new on GitHub">std/compress/gzip/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.gzip.Decoder.new() -> Decoder
```

<div class="ref-item" id="std-compress-gzip-Decoder-push_bounded" data-of="std.compress.gzip.Decoder"><a class="ref-name" href="#std-compress-gzip-Decoder-push_bounded">std.compress.gzip.Decoder.push_bounded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/gzip/lib.blood#L520" target="_blank" rel="noopener" title="std.compress.gzip.Decoder.push_bounded on GitHub">std/compress/gzip/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.gzip.Decoder.push_bounded(mut d: Decoder, chunk: [u8], max_step_out: u64, mut out: Vec<u8>) -> (u64, u64) fails { Error }
```

Returns (input bytes taken, output bytes appended). A successful call takes the entire
chunk, even if output reaches `max_step_out`. Advance by the input count. To drain pending
output without supplying more input, pass an empty chunk. Repeating a chunk adds it again.

<div class="ref-item" id="std-compress-gzip-Decoder-staged_input" data-of="std.compress.gzip.Decoder"><a class="ref-name" href="#std-compress-gzip-Decoder-staged_input">std.compress.gzip.Decoder.staged_input</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/gzip/lib.blood#L217" target="_blank" rel="noopener" title="std.compress.gzip.Decoder.staged_input on GitHub">std/compress/gzip/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.gzip.Decoder.staged_input(d: Decoder) -> u64
```

Compressed bytes staged inside the decoder and not yet turned into output. A streaming caller
keeps this bounded by draining staged bytes before it reads another chunk.

<div class="ref-item" id="std-compress-gzip-Decoder-with_options" data-of="std.compress.gzip.Decoder"><a class="ref-name" href="#std-compress-gzip-Decoder-with_options">std.compress.gzip.Decoder.with_options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/gzip/lib.blood#L177" target="_blank" rel="noopener" title="std.compress.gzip.Decoder.with_options on GitHub">std/compress/gzip/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.gzip.Decoder.with_options(opts: Options) -> Decoder
```

A decoder with explicit options; its window allocates lazily on the first decoded byte.

</div>

<div class="ref-item" id="std-compress-gzip-Huffman"><a class="ref-name" href="#std-compress-gzip-Huffman">std.compress.gzip.Huffman</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/gzip/huffman.blood#L15" target="_blank" rel="noopener" title="std.compress.gzip.Huffman on GitHub">std/compress/gzip/huffman.blood ↗</a></div>

```blood sig
pub struct std.compress.gzip.Huffman { counts: [u16; 16], symbols: buf<u16>, codes: buf<u32>, table: buf<u32>, root_bits: u64 }
```

A canonical Huffman code: length counts for the bit-by-bit cold path, the symbol order those
lengths imply, and a lookup table sized to the code's own longest length.

The table covers every code of `root_bits` bits or fewer with one lookup and reaches longer
codes through one subtable read. `root_bits` is `min(longest code, ROOT_BITS)`, so the tiny
code-length and distance alphabets (a few dozen symbols) build a 32- or 64-entry table instead
of a 1024-entry one; a sync-flushed stream rebuilds these tables for every block, and that is
where the difference shows. Buffers are reused through `huffman_fill`, so a block costs no
allocation at all.
A root entry is (symbol << 8) | length; a long-code root entry is
(subtable_offset << 8) | 0x80 | extra_bits, and its subtable entry is (symbol << 8) | length.

<div class="ref-item" id="std-compress-gzip-Options"><a class="ref-name" href="#std-compress-gzip-Options">std.compress.gzip.Options</a><a class="ref-of" href="#of-std-compress-gzip-Options">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/gzip/lib.blood#L46" target="_blank" rel="noopener" title="std.compress.gzip.Options on GitHub">std/compress/gzip/lib.blood ↗</a></div>

```blood sig
pub struct std.compress.gzip.Options { max_out: u64 }
```

Per-stream decompression knobs. max_out is a hard bound on a stream's total decoded bytes (and
so refuses a zip bomb before it fills memory): `0` admits only an empty stream, and a streaming
caller that wants no lifetime cap passes `std.u64.MAX`.

<div class="ref-members" id="of-std-compress-gzip-Options">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-compress-gzip-Options-standard" data-of="std.compress.gzip.Options"><a class="ref-name" href="#std-compress-gzip-Options-standard">std.compress.gzip.Options.standard</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/gzip/lib.blood#L50" target="_blank" rel="noopener" title="std.compress.gzip.Options.standard on GitHub">std/compress/gzip/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.gzip.Options.standard() -> Options
```

</div>

<div class="ref-item" id="std-compress-gzip-Reader"><a class="ref-name" href="#std-compress-gzip-Reader">std.compress.gzip.Reader</a><a class="ref-of" href="#of-std-compress-gzip-Reader">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/gzip/lib.blood#L734" target="_blank" rel="noopener" title="std.compress.gzip.Reader on GitHub">std/compress/gzip/lib.blood ↗</a></div>

```blood sig
pub struct std.compress.gzip.Reader { buf: std.bytes.Bytes, .. }
```

A bounded reader over a borrowed descriptor: each next call fills the caller's buffer with at
most max_step decoded bytes (64 KiB is a sensible step), reading compressed input only as the
decoder needs it. Returns .None once the stream is complete; the descriptor stays the caller's.

<div class="ref-members" id="of-std-compress-gzip-Reader">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-compress-gzip-Reader-bytes_out" data-of="std.compress.gzip.Reader"><a class="ref-name" href="#std-compress-gzip-Reader-bytes_out">std.compress.gzip.Reader.bytes_out</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/gzip/lib.blood#L798" target="_blank" rel="noopener" title="std.compress.gzip.Reader.bytes_out on GitHub">std/compress/gzip/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.gzip.Reader.bytes_out(r: Reader) -> u64
```

<div class="ref-item" id="std-compress-gzip-Reader-next" data-of="std.compress.gzip.Reader"><a class="ref-name" href="#std-compress-gzip-Reader-next">std.compress.gzip.Reader.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/gzip/lib.blood#L762" target="_blank" rel="noopener" title="std.compress.gzip.Reader.next on GitHub">std/compress/gzip/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.gzip.Reader.next(mut r: Reader, mut out: Vec<u8>, max_step: u64) -> Option<u64> needs { std.os.Libc } fails { std.os.Errno, Error }
```

Appends up to max_step decoded bytes to out (`0` means a whole 64 KiB step) and returns how
many, or .None at the end of the stream.

<div class="ref-item" id="std-compress-gzip-Reader-open" data-of="std.compress.gzip.Reader"><a class="ref-name" href="#std-compress-gzip-Reader-open">std.compress.gzip.Reader.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/gzip/lib.blood#L744" target="_blank" rel="noopener" title="std.compress.gzip.Reader.open on GitHub">std/compress/gzip/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.gzip.Reader.open(move fd: std.os.BorrowedFd) -> Reader
```

<div class="ref-item" id="std-compress-gzip-Reader-with_options" data-of="std.compress.gzip.Reader"><a class="ref-name" href="#std-compress-gzip-Reader-with_options">std.compress.gzip.Reader.with_options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/gzip/lib.blood#L748" target="_blank" rel="noopener" title="std.compress.gzip.Reader.with_options on GitHub">std/compress/gzip/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.gzip.Reader.with_options(move fd: std.os.BorrowedFd, opts: Options) -> Reader
```

</div>

<div class="ref-item" id="std-compress-zstd-BlockHeader"><a class="ref-name" href="#std-compress-zstd-BlockHeader">std.compress.zstd.BlockHeader</a><a class="ref-of" href="#of-std-compress-zstd-BlockHeader">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/lib.blood#L105" target="_blank" rel="noopener" title="std.compress.zstd.BlockHeader on GitHub">std/compress/zstd/lib.blood ↗</a></div>

```blood sig
pub struct std.compress.zstd.BlockHeader { last: bool, kind: BlockKind, size: u64 }
```

Decoded 3-byte RFC 8878 block header (`Last_Block`, `Block_Type`, `Block_Size`).

<div class="ref-members" id="of-std-compress-zstd-BlockHeader">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-compress-zstd-BlockHeader-wire_len" data-of="std.compress.zstd.BlockHeader"><a class="ref-name" href="#std-compress-zstd-BlockHeader-wire_len">std.compress.zstd.BlockHeader.wire_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/lib.blood#L113" target="_blank" rel="noopener" title="std.compress.zstd.BlockHeader.wire_len on GitHub">std/compress/zstd/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.BlockHeader.wire_len(h: BlockHeader) -> u64
```

Wire payload bytes following this block header (`1` for RLE, `size` otherwise).

</div>

<div class="ref-item" id="std-compress-zstd-CompressScratch"><a class="ref-name" href="#std-compress-zstd-CompressScratch">std.compress.zstd.CompressScratch</a><a class="ref-of" href="#of-std-compress-zstd-CompressScratch">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/lib.blood#L291" target="_blank" rel="noopener" title="std.compress.zstd.CompressScratch on GitHub">std/compress/zstd/lib.blood ↗</a></div>

```blood sig
pub struct std.compress.zstd.CompressScratch
```

Reusable compression tables and block workspace for `compress_with_scratch_into`,
`compress_options_with_scratch_into`, and `compress_with_scratch`. Keeping one scratch
across frames avoids reallocating the hash,
literal, sequence and entropy buffers. Per-frame state is invalidated before every call so
nothing leaks across frames.

<div class="ref-members" id="of-std-compress-zstd-CompressScratch">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-compress-zstd-CompressScratch-new" data-of="std.compress.zstd.CompressScratch"><a class="ref-name" href="#std-compress-zstd-CompressScratch-new">std.compress.zstd.CompressScratch.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/lib.blood#L296" target="_blank" rel="noopener" title="std.compress.zstd.CompressScratch.new on GitHub">std/compress/zstd/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.CompressScratch.new() -> CompressScratch
```

Creates an empty compression scratch workspace; its internal buffers grow on demand.

</div>

<div class="ref-item" id="std-compress-zstd-DecodeOptions"><a class="ref-name" href="#std-compress-zstd-DecodeOptions">std.compress.zstd.DecodeOptions</a><a class="ref-of" href="#of-std-compress-zstd-DecodeOptions">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/lib.blood#L70" target="_blank" rel="noopener" title="std.compress.zstd.DecodeOptions on GitHub">std/compress/zstd/lib.blood ↗</a></div>

```blood sig
pub struct std.compress.zstd.DecodeOptions { max_out: u64, max_window: u64, reject_large_window: bool }
```

Per-stream decompression knobs: the aggregate output cap (a hard bound, exactly like
`decompress`'s `max_out`: pass `std.u64.MAX` for a stream whose size is already bounded
elsewhere, never `0`) and the largest accepted window. Live window memory is bounded by
`<= 2 * min(declared_window, max_window) + 128 KiB`.

<div class="ref-members" id="of-std-compress-zstd-DecodeOptions">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-compress-zstd-DecodeOptions-standard" data-of="std.compress.zstd.DecodeOptions"><a class="ref-name" href="#std-compress-zstd-DecodeOptions-standard">std.compress.zstd.DecodeOptions.standard</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/lib.blood#L77" target="_blank" rel="noopener" title="std.compress.zstd.DecodeOptions.standard on GitHub">std/compress/zstd/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.DecodeOptions.standard() -> DecodeOptions
```

The default cap (`DEFAULT_MAX_OUT`) and an 8 MiB window ceiling.

<div class="ref-item" id="std-compress-zstd-DecodeOptions-strict_window" data-of="std.compress.zstd.DecodeOptions"><a class="ref-name" href="#std-compress-zstd-DecodeOptions-strict_window">std.compress.zstd.DecodeOptions.strict_window</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/lib.blood#L81" target="_blank" rel="noopener" title="std.compress.zstd.DecodeOptions.strict_window on GitHub">std/compress/zstd/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.DecodeOptions.strict_window(max_out: u64, max_window: u64) -> DecodeOptions
```

Strict options that fail a frame whose declared window exceeds `max_window` instead of
clamping its history window silently.

</div>

<div class="ref-item" id="std-compress-zstd-Decoder"><a class="ref-name" href="#std-compress-zstd-Decoder">std.compress.zstd.Decoder</a><a class="ref-of" href="#of-std-compress-zstd-Decoder">18 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/decode/stream.blood#L14" target="_blank" rel="noopener" title="std.compress.zstd.Decoder on GitHub">std/compress/zstd/decode/stream.blood ↗</a></div>

```blood sig
pub struct std.compress.zstd.Decoder
```

Streaming RFC 8878 decoder: accepts arbitrary chunk splits (including 1-byte and empty chunks),
never pre-allocates from an untrusted window or content size, bounds live window memory by
`<= 2 * min(declared_window, max_window) + 128 KiB`, and bounds output by
`DecodeOptions.max_out` while bounding back-references by `min(window, DecodeOptions.max_window)`.
`push_bounded` stages one decoded block in the window and emits it in budget-sized pieces, so a
bounded step resumes at an exact byte of that block without re-decoding or losing history.

<div class="ref-members" id="of-std-compress-zstd-Decoder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-compress-zstd-Decoder-bytes_out" data-of="std.compress.zstd.Decoder"><a class="ref-name" href="#std-compress-zstd-Decoder-bytes_out">std.compress.zstd.Decoder.bytes_out</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/decode/stream.blood#L770" target="_blank" rel="noopener" title="std.compress.zstd.Decoder.bytes_out on GitHub">std/compress/zstd/decode/stream.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.Decoder.bytes_out(d: Decoder) -> u64
```

Total bytes decoded so far.

<div class="ref-item" id="std-compress-zstd-Decoder-consume_pending" data-of="std.compress.zstd.Decoder"><a class="ref-name" href="#std-compress-zstd-Decoder-consume_pending">std.compress.zstd.Decoder.consume_pending</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/decode/stream.blood#L578" target="_blank" rel="noopener" title="std.compress.zstd.Decoder.consume_pending on GitHub">std/compress/zstd/decode/stream.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.Decoder.consume_pending(mut d: Decoder, n: u64) -> u64 fails { Error }
```

Marks `n` staged output bytes from `Decoder.pending` as consumed, updating the frame checksum
and total output counter and advancing frame/block state once the staged block drains.

<div class="ref-item" id="std-compress-zstd-Decoder-drain_with" data-of="std.compress.zstd.Decoder"><a class="ref-name" href="#std-compress-zstd-Decoder-drain_with">std.compress.zstd.Decoder.drain_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/decode/stream.blood#L534" target="_blank" rel="noopener" title="std.compress.zstd.Decoder.drain_with on GitHub">std/compress/zstd/decode/stream.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.Decoder.drain_with(mut d: Decoder, chunk: [u8], max_step_out: u64, sink: |[u8]| -> () from { sink }) -> (u64, u64) fails { Error }
```

Feeds `chunk` while lending at most `max_step_out` decoded bytes (`0` means no step cap) in
place from the bounded window to `sink`, avoiding an intermediate `Vec<u8>` copy.

<div class="ref-item" id="std-compress-zstd-Decoder-finish" data-of="std.compress.zstd.Decoder"><a class="ref-name" href="#std-compress-zstd-Decoder-finish">std.compress.zstd.Decoder.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/decode/stream.blood#L756" target="_blank" rel="noopener" title="std.compress.zstd.Decoder.finish on GitHub">std/compress/zstd/decode/stream.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.Decoder.finish(move d: Decoder, mut out: Vec<u8>) -> u64 fails { Error }
```

Completes the stream: emits any staged step output to `out`, then fails `Truncated` unless the
decoder stops between frames having seen at least one. Returns the total decoded byte count.

<div class="ref-item" id="std-compress-zstd-Decoder-finish_reuse" data-of="std.compress.zstd.Decoder"><a class="ref-name" href="#std-compress-zstd-Decoder-finish_reuse">std.compress.zstd.Decoder.finish_reuse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/decode/stream.blood#L726" target="_blank" rel="noopener" title="std.compress.zstd.Decoder.finish_reuse on GitHub">std/compress/zstd/decode/stream.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.Decoder.finish_reuse(mut d: Decoder, mut out: Vec<u8>) -> u64 fails { Error }
```

Completes the stream without consuming `d` so the caller can invoke `Decoder.reset` and
reuse its window and entropy buffers. Emits any staged output to `out` and returns the total
decoded byte count.

<div class="ref-item" id="std-compress-zstd-Decoder-finish_with" data-of="std.compress.zstd.Decoder"><a class="ref-name" href="#std-compress-zstd-Decoder-finish_with">std.compress.zstd.Decoder.finish_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/decode/stream.blood#L762" target="_blank" rel="noopener" title="std.compress.zstd.Decoder.finish_with on GitHub">std/compress/zstd/decode/stream.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.Decoder.finish_with(move d: Decoder, sink: |[u8]| -> () from { sink }) -> u64 fails { Error }
```

Completes the stream without materializing an intermediate `Vec<u8>`, lending any remaining
staged output directly from `d.win` to `sink`. Returns the total decoded byte count.

<div class="ref-item" id="std-compress-zstd-Decoder-finish_with_reuse" data-of="std.compress.zstd.Decoder"><a class="ref-name" href="#std-compress-zstd-Decoder-finish_with_reuse">std.compress.zstd.Decoder.finish_with_reuse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/decode/stream.blood#L734" target="_blank" rel="noopener" title="std.compress.zstd.Decoder.finish_with_reuse on GitHub">std/compress/zstd/decode/stream.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.Decoder.finish_with_reuse(mut d: Decoder, sink: |[u8]| -> () from { sink }) -> u64 fails { Error }
```

Completes the stream without consuming `d` or materializing an intermediate `Vec<u8>`, lending
any remaining staged output directly from `d.win` to `sink`. Call `Decoder.reset` before
feeding another stream. Returns the total decoded byte count.

<div class="ref-item" id="std-compress-zstd-Decoder-frames" data-of="std.compress.zstd.Decoder"><a class="ref-name" href="#std-compress-zstd-Decoder-frames">std.compress.zstd.Decoder.frames</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/decode/stream.blood#L775" target="_blank" rel="noopener" title="std.compress.zstd.Decoder.frames on GitHub">std/compress/zstd/decode/stream.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.Decoder.frames(d: Decoder) -> u64
```

Complete standard frames decoded so far.

<div class="ref-item" id="std-compress-zstd-Decoder-new" data-of="std.compress.zstd.Decoder"><a class="ref-name" href="#std-compress-zstd-Decoder-new">std.compress.zstd.Decoder.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/decode/stream.blood#L356" target="_blank" rel="noopener" title="std.compress.zstd.Decoder.new on GitHub">std/compress/zstd/decode/stream.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.Decoder.new() -> Decoder
```

A streaming decoder with `DecodeOptions.standard()`.

<div class="ref-item" id="std-compress-zstd-Decoder-pending" data-of="std.compress.zstd.Decoder"><a class="ref-name" href="#std-compress-zstd-Decoder-pending">std.compress.zstd.Decoder.pending</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/decode/stream.blood#L569" target="_blank" rel="noopener" title="std.compress.zstd.Decoder.pending on GitHub">std/compress/zstd/decode/stream.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.Decoder.pending(d: view Decoder, max_len: u64) -> [u8] from { d }
```

Returns up to `max_len` staged output bytes (`0` means all staged bytes) directly from the
decoder's internal sliding window without copying. Call `Decoder.consume_pending` after the
caller finishes writing or inspecting the slice.

<div class="ref-item" id="std-compress-zstd-Decoder-push" data-of="std.compress.zstd.Decoder"><a class="ref-name" href="#std-compress-zstd-Decoder-push">std.compress.zstd.Decoder.push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/decode/stream.blood#L513" target="_blank" rel="noopener" title="std.compress.zstd.Decoder.push on GitHub">std/compress/zstd/decode/stream.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.Decoder.push(mut d: Decoder, chunk: [u8], mut out: Vec<u8>) fails { Error }
```

Feeds the next chunk (any size, including empty), appending every byte that becomes decodable.

<div class="ref-item" id="std-compress-zstd-Decoder-push_bounded" data-of="std.compress.zstd.Decoder"><a class="ref-name" href="#std-compress-zstd-Decoder-push_bounded">std.compress.zstd.Decoder.push_bounded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/decode/stream.blood#L528" target="_blank" rel="noopener" title="std.compress.zstd.Decoder.push_bounded on GitHub">std/compress/zstd/decode/stream.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.Decoder.push_bounded(mut d: Decoder, chunk: [u8], max_step_out: u64, mut out: Vec<u8>) -> (u64, u64) fails { Error }
```

Feeds `chunk` while appending at most `max_step_out` decoded bytes to `out` (`0` means no step
cap, unlike `max_out`) and returns `(consumed, produced)`. A step that reaches the cap stops at
the exact byte of the block being emitted: drain `out`, resume with `chunk[consumed..]`, and
once the chunk is spent keep calling with an empty chunk until `produced == 0`. A dense chunk
therefore never expands past `max_step_out` in one call, however many blocks it holds.

<div class="ref-item" id="std-compress-zstd-Decoder-reset" data-of="std.compress.zstd.Decoder"><a class="ref-name" href="#std-compress-zstd-Decoder-reset">std.compress.zstd.Decoder.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/decode/stream.blood#L786" target="_blank" rel="noopener" title="std.compress.zstd.Decoder.reset on GitHub">std/compress/zstd/decode/stream.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.Decoder.reset(mut d: Decoder)
```

Clears stream state for a fresh stream while reusing the allocated window, header, body and
frame-table buffers, keeping options and any dictionary configuration with zero reallocation.

<div class="ref-item" id="std-compress-zstd-Decoder-step" data-of="std.compress.zstd.Decoder"><a class="ref-name" href="#std-compress-zstd-Decoder-step">std.compress.zstd.Decoder.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/decode/stream.blood#L663" target="_blank" rel="noopener" title="std.compress.zstd.Decoder.step on GitHub">std/compress/zstd/decode/stream.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.Decoder.step(mut d: Decoder, chunk: [u8]) -> u64 fails { Error }
```

Advances the decoder over `chunk` until either staged output bytes are ready in
`Decoder.pending` (`d.emit_from < d.emit_to`) or all of `chunk` has been consumed, returning
the number of input bytes consumed from `chunk`.

<div class="ref-item" id="std-compress-zstd-Decoder-take_pending" data-of="std.compress.zstd.Decoder"><a class="ref-name" href="#std-compress-zstd-Decoder-take_pending">std.compress.zstd.Decoder.take_pending</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/decode/stream.blood#L557" target="_blank" rel="noopener" title="std.compress.zstd.Decoder.take_pending on GitHub">std/compress/zstd/decode/stream.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.Decoder.take_pending(mut d: Decoder, max_len: u64) -> [u8] from { d } fails { Error }
```

Drains up to `max_len` staged output bytes (`0` means all staged bytes) in place, updating
the frame checksum and output total, advancing block/frame end state, and returning a zero-copy
view directly into the decoder's sliding window (valid until the next `Decoder.step` call).

<div class="ref-item" id="std-compress-zstd-Decoder-window_slides" data-of="std.compress.zstd.Decoder"><a class="ref-name" href="#std-compress-zstd-Decoder-window_slides">std.compress.zstd.Decoder.window_slides</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/decode/stream.blood#L780" target="_blank" rel="noopener" title="std.compress.zstd.Decoder.window_slides on GitHub">std/compress/zstd/decode/stream.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.Decoder.window_slides(d: Decoder) -> u64
```

Number of window-compaction slides performed so far (amortized <= 1 per `eff_window` bytes).

<div class="ref-item" id="std-compress-zstd-Decoder-with_dict" data-of="std.compress.zstd.Decoder"><a class="ref-name" href="#std-compress-zstd-Decoder-with_dict">std.compress.zstd.Decoder.with_dict</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/decode/stream.blood#L362" target="_blank" rel="noopener" title="std.compress.zstd.Decoder.with_dict on GitHub">std/compress/zstd/decode/stream.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.Decoder.with_dict(opts: DecodeOptions, dict: Dict) -> Decoder
```

A streaming decoder that preloads `dict` history, entropy tables and repeat offsets at the
start of every matching frame, rejecting a nonzero Dictionary_ID that differs from `dict.id()`.

<div class="ref-item" id="std-compress-zstd-Decoder-with_options" data-of="std.compress.zstd.Decoder"><a class="ref-name" href="#std-compress-zstd-Decoder-with_options">std.compress.zstd.Decoder.with_options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/decode/stream.blood#L370" target="_blank" rel="noopener" title="std.compress.zstd.Decoder.with_options on GitHub">std/compress/zstd/decode/stream.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.Decoder.with_options(opts: DecodeOptions) -> Decoder
```

A streaming decoder with explicit options; no window or output buffer is allocated eagerly.

</div>

<div class="ref-item" id="std-compress-zstd-DecompressScratch"><a class="ref-name" href="#std-compress-zstd-DecompressScratch">std.compress.zstd.DecompressScratch</a><a class="ref-of" href="#of-std-compress-zstd-DecompressScratch">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/lib.blood#L277" target="_blank" rel="noopener" title="std.compress.zstd.DecompressScratch on GitHub">std/compress/zstd/lib.blood ↗</a></div>

```blood sig
pub struct std.compress.zstd.DecompressScratch
```

Reusable decode tables and literal workspace for `decompress_with_scratch_into`.
Keeping one scratch across frames avoids reallocating the Huffman, FSE and literal buffers.
Per-frame state is reset before every frame and after every error so nothing leaks across calls.

<div class="ref-members" id="of-std-compress-zstd-DecompressScratch">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-compress-zstd-DecompressScratch-new" data-of="std.compress.zstd.DecompressScratch"><a class="ref-name" href="#std-compress-zstd-DecompressScratch-new">std.compress.zstd.DecompressScratch.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/lib.blood#L282" target="_blank" rel="noopener" title="std.compress.zstd.DecompressScratch.new on GitHub">std/compress/zstd/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.DecompressScratch.new() -> DecompressScratch
```

Creates an empty scratch workspace; its internal buffers grow on demand on the first frame.

</div>

<div class="ref-item" id="std-compress-zstd-Dict"><a class="ref-name" href="#std-compress-zstd-Dict">std.compress.zstd.Dict</a><a class="ref-of" href="#of-std-compress-zstd-Dict">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/lib.blood#L123" target="_blank" rel="noopener" title="std.compress.zstd.Dict on GitHub">std/compress/zstd/lib.blood ↗</a></div>

```blood sig
pub struct std.compress.zstd.Dict
```

An RFC 8878 dictionary: either a formatted zstd dictionary (magic `0xEC30A437`, entropy
tables, repeat offsets, content) or raw content treated as the history suffix. Owns a copy of
its bytes so it may outlive the slice passed to `Dict.parse` or `Dict.raw_content`.

<div class="ref-members" id="of-std-compress-zstd-Dict">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-compress-zstd-Dict-content" data-of="std.compress.zstd.Dict"><a class="ref-name" href="#std-compress-zstd-Dict-content">std.compress.zstd.Dict.content</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/lib.blood#L241" target="_blank" rel="noopener" title="std.compress.zstd.Dict.content on GitHub">std/compress/zstd/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.Dict.content(d: view Dict) -> [u8] from { d }
```

The content suffix of `d` as a view; the raw dictionary bytes stay alive in `d.raw`.

<div class="ref-item" id="std-compress-zstd-Dict-id" data-of="std.compress.zstd.Dict"><a class="ref-name" href="#std-compress-zstd-Dict-id">std.compress.zstd.Dict.id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/lib.blood#L141" target="_blank" rel="noopener" title="std.compress.zstd.Dict.id on GitHub">std/compress/zstd/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.Dict.id(d: Dict) -> u32
```

The RFC 8878 Dictionary_ID of `d`, or `0` when it has none (raw content or a formatted
dictionary whose Dictionary_ID is 0).

<div class="ref-item" id="std-compress-zstd-Dict-parse" data-of="std.compress.zstd.Dict"><a class="ref-name" href="#std-compress-zstd-Dict-parse">std.compress.zstd.Dict.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/lib.blood#L155" target="_blank" rel="noopener" title="std.compress.zstd.Dict.parse on GitHub">std/compress/zstd/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.Dict.parse(raw: [u8]) -> Dict fails { Error }
```

Parses a formatted RFC 8878 §5 dictionary or wraps `raw` as raw-content dictionary. RFC 8878
§5 reserves Dictionary_ID 0 for "no Dictionary_ID"; like zstd 1.6.0, this parser accepts it as
an unidentified dictionary. A formatted dictionary must have a valid Huffman table, valid OF, ML
and LL FSE tables in that order, three repeat offsets in `1..=content.len`, and nonzero content.

<div class="ref-item" id="std-compress-zstd-Dict-raw_content" data-of="std.compress.zstd.Dict"><a class="ref-name" href="#std-compress-zstd-Dict-raw_content">std.compress.zstd.Dict.raw_content</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/lib.blood#L145" target="_blank" rel="noopener" title="std.compress.zstd.Dict.raw_content on GitHub">std/compress/zstd/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.Dict.raw_content(content: [u8]) -> Dict
```

A raw-content dictionary: `content` is copied as the past history suffix and frames carry
Dictionary_ID `0`, repeat offsets `[1, 4, 8]`, and no preloaded entropy tables.

</div>

<div class="ref-item" id="std-compress-zstd-EncodeOptions"><a class="ref-name" href="#std-compress-zstd-EncodeOptions">std.compress.zstd.EncodeOptions</a><a class="ref-of" href="#of-std-compress-zstd-EncodeOptions">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/lib.blood#L47" target="_blank" rel="noopener" title="std.compress.zstd.EncodeOptions on GitHub">std/compress/zstd/lib.blood ↗</a></div>

```blood sig
pub struct std.compress.zstd.EncodeOptions { window_log: u64, checksum: bool, content_size: std.Option<u64> }
```

Per-frame compression knobs. `Encoder.with_options` and `compress_options_with_scratch_into`
clamp `window_log` to `10..=23`, so any value here selects a valid RFC 8878 window.

<div class="ref-members" id="of-std-compress-zstd-EncodeOptions">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-compress-zstd-EncodeOptions-small" data-of="std.compress.zstd.EncodeOptions"><a class="ref-name" href="#std-compress-zstd-EncodeOptions-small">std.compress.zstd.EncodeOptions.small</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/lib.blood#L57" target="_blank" rel="noopener" title="std.compress.zstd.EncodeOptions.small on GitHub">std/compress/zstd/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.EncodeOptions.small() -> EncodeOptions
```

A 4 KiB window for small payloads, where history heavier than the data buys nothing.

<div class="ref-item" id="std-compress-zstd-EncodeOptions-standard" data-of="std.compress.zstd.EncodeOptions"><a class="ref-name" href="#std-compress-zstd-EncodeOptions-standard">std.compress.zstd.EncodeOptions.standard</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/lib.blood#L54" target="_blank" rel="noopener" title="std.compress.zstd.EncodeOptions.standard on GitHub">std/compress/zstd/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.EncodeOptions.standard() -> EncodeOptions
```

The default 128 KiB window with a per-frame content checksum.

</div>

<div class="ref-item" id="std-compress-zstd-Encoder"><a class="ref-name" href="#std-compress-zstd-Encoder">std.compress.zstd.Encoder</a><a class="ref-of" href="#of-std-compress-zstd-Encoder">9 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/encode.blood#L322" target="_blank" rel="noopener" title="std.compress.zstd.Encoder on GitHub">std/compress/zstd/encode.blood ↗</a></div>

```blood sig
pub struct std.compress.zstd.Encoder
```

Streaming RFC 8878 frame encoder with constant bounded memory (`window + max(window, 2 * block_max)` bytes
of history plus scratch), LZ77 matches across retained history, and an optional content checksum.
`push` emits each full block eagerly, `flush` closes the current block early, and `finish`
writes the last block and checksum.

<div class="ref-members" id="of-std-compress-zstd-Encoder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-compress-zstd-Encoder-bytes_in" data-of="std.compress.zstd.Encoder"><a class="ref-name" href="#std-compress-zstd-Encoder-bytes_in">std.compress.zstd.Encoder.bytes_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/encode.blood#L585" target="_blank" rel="noopener" title="std.compress.zstd.Encoder.bytes_in on GitHub">std/compress/zstd/encode.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.Encoder.bytes_in(e: Encoder) -> u64
```

Total bytes accepted by `push` since construction.

<div class="ref-item" id="std-compress-zstd-Encoder-finish" data-of="std.compress.zstd.Encoder"><a class="ref-name" href="#std-compress-zstd-Encoder-finish">std.compress.zstd.Encoder.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/encode.blood#L580" target="_blank" rel="noopener" title="std.compress.zstd.Encoder.finish on GitHub">std/compress/zstd/encode.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.Encoder.finish(move e: Encoder, mut out: Vec<u8>) fails { EncodeError }
```

Writes the final block and optional checksum, consuming `e`. See `Encoder.finish_reuse`.

<div class="ref-item" id="std-compress-zstd-Encoder-finish_reuse" data-of="std.compress.zstd.Encoder"><a class="ref-name" href="#std-compress-zstd-Encoder-finish_reuse">std.compress.zstd.Encoder.finish_reuse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/encode.blood#L563" target="_blank" rel="noopener" title="std.compress.zstd.Encoder.finish_reuse on GitHub">std/compress/zstd/encode.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.Encoder.finish_reuse(mut e: Encoder, mut out: Vec<u8>) fails { EncodeError }
```

Writes the frame header if needed, the remaining bytes as the last block (a valid empty raw
block when nothing is pending), and the 4-byte content checksum when enabled, without consuming
`e`. Call `Encoder.reset` before starting the next frame to reuse the encoder's window and
scratch buffers without reallocating. A declared `content_size` must equal the bytes `push`
delivered.

<div class="ref-item" id="std-compress-zstd-Encoder-flush" data-of="std.compress.zstd.Encoder"><a class="ref-name" href="#std-compress-zstd-Encoder-flush">std.compress.zstd.Encoder.flush</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/encode.blood#L546" target="_blank" rel="noopener" title="std.compress.zstd.Encoder.flush on GitHub">std/compress/zstd/encode.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.Encoder.flush(mut e: Encoder, mut out: Vec<u8>)
```

Closes the current block early (as `.More`, never `.Last`) so its bytes leave the encoder now.

<div class="ref-item" id="std-compress-zstd-Encoder-new" data-of="std.compress.zstd.Encoder"><a class="ref-name" href="#std-compress-zstd-Encoder-new">std.compress.zstd.Encoder.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/encode.blood#L342" target="_blank" rel="noopener" title="std.compress.zstd.Encoder.new on GitHub">std/compress/zstd/encode.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.Encoder.new() -> Encoder
```

A streaming encoder with `EncodeOptions.standard()`.

<div class="ref-item" id="std-compress-zstd-Encoder-push" data-of="std.compress.zstd.Encoder"><a class="ref-name" href="#std-compress-zstd-Encoder-push">std.compress.zstd.Encoder.push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/encode.blood#L521" target="_blank" rel="noopener" title="std.compress.zstd.Encoder.push on GitHub">std/compress/zstd/encode.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.Encoder.push(mut e: Encoder, chunk: [u8], mut out: Vec<u8>)
```

Absorbs `chunk`, emitting a non-last block each time `block_max` pending bytes accumulate. The
retained history is at most one window, capped at `ORIGIN_MAX_TAG - 2` bytes for dictionary-free encoders (and `window + 2 * block_max` with a dictionary).

<div class="ref-item" id="std-compress-zstd-Encoder-reset" data-of="std.compress.zstd.Encoder"><a class="ref-name" href="#std-compress-zstd-Encoder-reset">std.compress.zstd.Encoder.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/encode.blood#L591" target="_blank" rel="noopener" title="std.compress.zstd.Encoder.reset on GitHub">std/compress/zstd/encode.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.Encoder.reset(mut e: Encoder)
```

Clears stream state for a fresh frame while reusing the allocated window, chain and scratch
buffers, keeping options and any dictionary prefix in place with zero reallocation.

<div class="ref-item" id="std-compress-zstd-Encoder-with_dict" data-of="std.compress.zstd.Encoder"><a class="ref-name" href="#std-compress-zstd-Encoder-with_dict">std.compress.zstd.Encoder.with_dict</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/encode.blood#L354" target="_blank" rel="noopener" title="std.compress.zstd.Encoder.with_dict on GitHub">std/compress/zstd/encode.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.Encoder.with_dict(opts: EncodeOptions, dict: Dict) -> Encoder
```

A streaming encoder that seeds its LZ77 history with `dict` content, emits the dictionary's
Dictionary_ID when nonzero, and starts repeat offsets at the dictionary's values.

<div class="ref-item" id="std-compress-zstd-Encoder-with_options" data-of="std.compress.zstd.Encoder"><a class="ref-name" href="#std-compress-zstd-Encoder-with_options">std.compress.zstd.Encoder.with_options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/encode.blood#L347" target="_blank" rel="noopener" title="std.compress.zstd.Encoder.with_options on GitHub">std/compress/zstd/encode.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.Encoder.with_options(opts: EncodeOptions) -> Encoder
```

A streaming encoder whose window is clamped to `10..=23` so every declared window is valid.

</div>

<div class="ref-item" id="std-compress-zstd-FrameHeaderInfo"><a class="ref-name" href="#std-compress-zstd-FrameHeaderInfo">std.compress.zstd.FrameHeaderInfo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/lib.blood#L90" target="_blank" rel="noopener" title="std.compress.zstd.FrameHeaderInfo on GitHub">std/compress/zstd/lib.blood ↗</a></div>

```blood sig
pub struct std.compress.zstd.FrameHeaderInfo { window: u64, content_size: std.Option<u64>, dict_id: u32, has_checksum: bool, single_segment: bool, header_len: u64 }
```

The structural fields of an RFC 8878 standard frame header, without decoding blocks.
`header_len` counts from the first byte passed to the parser through the last header byte
(including the 4-byte magic for `inspect_frame_header`, or starting at the descriptor byte
for `parse_frame_descriptor`).


## Enums

<div class="ref-item" id="std-compress-deflate-Alphabet"><a class="ref-name" href="#std-compress-deflate-Alphabet">std.compress.deflate.Alphabet</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/inflate/tables.blood#L104" target="_blank" rel="noopener" title="std.compress.deflate.Alphabet on GitHub">std/compress/deflate/inflate/tables.blood ↗</a></div>

```blood sig
enum std.compress.deflate.Alphabet { CodeLengths, Literals, Distances }
```

<div class="ref-item" id="std-compress-deflate-Error"><a class="ref-name" href="#std-compress-deflate-Error">std.compress.deflate.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L26" target="_blank" rel="noopener" title="std.compress.deflate.Error on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub enum std.compress.deflate.Error { Malformed, Truncated, OutputTooLarge, ChecksumMismatch, BlockLimit, UnsupportedDictionary }
```

<div class="ref-item" id="std-compress-deflate-InflatePrefix"><a class="ref-name" href="#std-compress-deflate-InflatePrefix">std.compress.deflate.InflatePrefix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/inflate/prefix.blood#L66" target="_blank" rel="noopener" title="std.compress.deflate.InflatePrefix on GitHub">std/compress/deflate/inflate/prefix.blood ↗</a></div>

```blood sig
pub enum std.compress.deflate.InflatePrefix { Complete { written: u64, consumed: u64 }, PrefixReached { written: u64, consumed: u64 }, NeedInput { written: u64, consumed: u64 } }
```

Outcome of `inflate_prefix_with_scratch_into`, `inflate_prefix_into`,
`inflate_zlib_prefix_with_scratch_into`, and `inflate_zlib_prefix_into`.

- `Complete`: the stream finished cleanly within `options.max_out` bytes (and, for zlib, the
  4-byte Adler-32 trailer was present and matched). `consumed` is the offset just past the end
  of the final DEFLATE block (raw) or the 4-byte Adler-32 trailer (zlib).
- `PrefixReached`: `options.max_out` decoded bytes were appended (`written == options.max_out`)
  and the stream had not finished (more uncompressed output remains, or for `options.max_out > 0`
  the input ended before the final end-of-block symbol was reached). For zlib streams, the
  Adler-32 trailer is not verified when returning `PrefixReached` because the full stream was
  not decoded.
- `NeedInput`: the input ended before `options.max_out` decoded bytes were produced and before
  the stream finished (including a truncated zlib header, a missing or partial 4-byte Adler-32
  trailer after final end-of-block, or truncated input before the first symbol/EOB when
  `options.max_out == 0`).

On `PrefixReached` and `NeedInput`, `written` is the number of bytes appended after `out`'s
prior contents and `consumed` is the byte-aligned offset (rounded up past any partially read
byte, `<= input.len()`) where decoding stopped. Because prefix inflation
is stateless and does not retain mid-symbol bit state, callers retrying with more input should
re-pass the slice starting from offset `0`.

<div class="ref-item" id="std-compress-gzip-Error"><a class="ref-name" href="#std-compress-gzip-Error">std.compress.gzip.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/gzip/lib.blood#L40" target="_blank" rel="noopener" title="std.compress.gzip.Error on GitHub">std/compress/gzip/lib.blood ↗</a></div>

```blood sig
pub enum std.compress.gzip.Error { BadMagic, Corrupt, Truncated, ChecksumMismatch, OutputTooLarge }
```

Why a stream was refused; std.text.show writes the variant (e.g. Error.ChecksumMismatch).

<div class="ref-item" id="std-compress-gzip-Phase"><a class="ref-name" href="#std-compress-gzip-Phase">std.compress.gzip.Phase</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/gzip/lib.blood#L54" target="_blank" rel="noopener" title="std.compress.gzip.Phase on GitHub">std/compress/gzip/lib.blood ↗</a></div>

```blood sig
pub enum std.compress.gzip.Phase { Magic, Method, Flags, Mtime, Xfl, Os, ExtraLen, Extra, Name, Comment, HeaderCrc, BlockHeader, StoredLen, StoredData, Compressed, Trailer }
```

The RFC 1952 header fields still to parse, then the RFC 1951 block machine and the member trailer.

<div class="ref-item" id="std-compress-zstd-BlockKind"><a class="ref-name" href="#std-compress-zstd-BlockKind">std.compress.zstd.BlockKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/lib.blood#L101" target="_blank" rel="noopener" title="std.compress.zstd.BlockKind on GitHub">std/compress/zstd/lib.blood ↗</a></div>

```blood sig
pub enum std.compress.zstd.BlockKind { Raw, Rle, Compressed }
```

The three non-reserved RFC 8878 §3.1.1.2.2 block types.

<div class="ref-item" id="std-compress-zstd-EncodeError"><a class="ref-name" href="#std-compress-zstd-EncodeError">std.compress.zstd.EncodeError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/lib.blood#L63" target="_blank" rel="noopener" title="std.compress.zstd.EncodeError on GitHub">std/compress/zstd/lib.blood ↗</a></div>

```blood sig
pub enum std.compress.zstd.EncodeError { ContentSizeMismatch }
```

Why an encoder refused to finish a frame: `EncodeOptions.content_size` promised a length the
bytes `push` delivered did not reach, so the frame header already written would lie about the
data behind it and every decoder would read the frame as `Corrupt` or `Truncated`.

<div class="ref-item" id="std-compress-zstd-Error"><a class="ref-name" href="#std-compress-zstd-Error">std.compress.zstd.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/lib.blood#L14" target="_blank" rel="noopener" title="std.compress.zstd.Error on GitHub">std/compress/zstd/lib.blood ↗</a></div>

```blood sig
pub enum std.compress.zstd.Error { BadMagic, Corrupt, OutputTooLarge, UnsupportedDict, DictMismatch, WindowTooLarge, ChecksumMismatch, Truncated }
```

Why a frame was refused; `std.text.show` writes the variant (e.g. `Error.Corrupt`).


## Functions

<div class="ref-item" id="std-compress-deflate-adler32"><a class="ref-name" href="#std-compress-deflate-adler32">std.compress.deflate.adler32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L170" target="_blank" rel="noopener" title="std.compress.deflate.adler32 on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.adler32(bytes: [u8]) -> u32
```

RFC 1950 Adler-32. Processes 128 bytes per iteration (two 64-byte steps, plus an optional
64-byte remainder) in 5504-byte chunks (`86 * 64 <= NMAX = 5552`), deferring horizontal
reductions and position-weighted `madd` products to the chunk boundary in `adler32_from`.
Over 86 64-byte blocks of `0xff`: each `i16x16` lane holds at most `86 * 255 = 21,930 <= 32,767`,
`255 * 5504 * 5505 / 2 = 3,863,188,800`, and with starting `a, b <= 65,520`,
`b <= 65,520 * 5505 + 3,863,188,800 = 4,223,876,400 < std.u32.MAX`.

<div class="ref-item" id="std-compress-deflate-adler32_from"><a class="ref-name" href="#std-compress-deflate-adler32_from">std.compress.deflate.adler32_from</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L174" target="_blank" rel="noopener" title="std.compress.deflate.adler32_from on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.adler32_from(adler: u32, bytes: [u8]) -> u32
```

Continues an RFC 1950 Adler-32 checksum: `adler32_from(adler32(a), b) == adler32(a ++ b)`.

<div class="ref-item" id="std-compress-deflate-deflate"><a class="ref-name" href="#std-compress-deflate-deflate">std.compress.deflate.deflate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L577" target="_blank" rel="noopener" title="std.compress.deflate.deflate on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.deflate(input: [u8]) -> Vec<u8>
```

Raw RFC 1951 stream at the default level (`6`).

<div class="ref-item" id="std-compress-deflate-deflate_into"><a class="ref-name" href="#std-compress-deflate-deflate_into">std.compress.deflate.deflate_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L572" target="_blank" rel="noopener" title="std.compress.deflate.deflate_into on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.deflate_into(input: [u8], mut out: Vec<u8>)
```

Appends a raw RFC 1951 stream for `input` directly into `out` at the default level (`6`).

<div class="ref-item" id="std-compress-deflate-deflate_level"><a class="ref-name" href="#std-compress-deflate-deflate_level">std.compress.deflate.deflate_level</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L564" target="_blank" rel="noopener" title="std.compress.deflate.deflate_level on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.deflate_level(input: [u8], level: u8) -> Vec<u8>
```

Raw RFC 1951 stream for `input` at compression `level` (`0..=9`; higher values clamp to `9`).

<div class="ref-item" id="std-compress-deflate-deflate_level_into"><a class="ref-name" href="#std-compress-deflate-deflate_level_into">std.compress.deflate.deflate_level_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L558" target="_blank" rel="noopener" title="std.compress.deflate.deflate_level_into on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.deflate_level_into(input: [u8], level: u8, mut out: Vec<u8>)
```

Appends a raw RFC 1951 stream for `input` directly into `out` at compression `level`.
`0` emits stored (uncompressed) blocks of at most 65,535 bytes; `1..=2` use single-table
fast hashing; `3` uses dual-table hashing; `4..=5` use dual-link lazy matching; `6` (default)
through `9` use 4 KiB backward-DP parsing with greedy block splitting. Inputs under 4 bytes
emit a fixed literal block; inputs of `4..=1,024` bytes share stack-only LZ77 tiers across all
levels `1..=9`. Levels above `9` are clamped to `9`.

<div class="ref-item" id="std-compress-deflate-deflate_level_with_scratch_into"><a class="ref-name" href="#std-compress-deflate-deflate_level_with_scratch_into">std.compress.deflate.deflate_level_with_scratch_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L507" target="_blank" rel="noopener" title="std.compress.deflate.deflate_level_with_scratch_into on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.deflate_level_with_scratch_into(input: [u8], level: u8, mut scratch: CompressScratch, mut out: Vec<u8>) -> u64
```

Appends a raw RFC 1951 stream for `input` to `out` at compression `level` using reusable
`scratch` buffers and returns the bytes written. Warm calls perform zero heap allocations once
`scratch` and `out` fit, including `+24` bytes of spare `out` capacity beyond the worst-case
emitted block payload while `out.items.len() < 262_144` (and `+65_568` bytes, i.e.
`raw_need + 65_544`, once `out.items.len() >= 262_144`) used by `emit_tokens_packed` for
overlapping 64-bit stores. Inputs under
4 bytes emit a fixed literal block; inputs of `4..=1,024` bytes share stack-only LZ77 tiers
across all levels `1..=9`. Output is byte-identical to one-shot `deflate_level_into` across
all levels and input sizes. Levels above `9` clamp to `9`.

<div class="ref-item" id="std-compress-deflate-deflate_with_scratch_into"><a class="ref-name" href="#std-compress-deflate-deflate_with_scratch_into">std.compress.deflate.deflate_with_scratch_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L518" target="_blank" rel="noopener" title="std.compress.deflate.deflate_with_scratch_into on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.deflate_with_scratch_into(input: [u8], mut scratch: CompressScratch, mut out: Vec<u8>) -> u64
```

Appends a raw RFC 1951 stream for `input` to `out` at the default level (`6`) using reusable
`scratch` buffers and returns the bytes written. Warm calls perform zero heap allocations once
`scratch` and `out` fit, including `+24` bytes of spare `out` capacity beyond the worst-case
emitted block payload while `out.items.len() < 262_144` (and `+65_568` bytes, i.e.
`raw_need + 65_544`, once `out.items.len() >= 262_144`) used by `emit_tokens_packed`.

<div class="ref-item" id="std-compress-deflate-deflate_zlib"><a class="ref-name" href="#std-compress-deflate-deflate_zlib">std.compress.deflate.deflate_zlib</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L603" target="_blank" rel="noopener" title="std.compress.deflate.deflate_zlib on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.deflate_zlib(input: [u8]) -> Vec<u8>
```

RFC 1950 zlib stream around `deflate` at the default level (`6`).

<div class="ref-item" id="std-compress-deflate-deflate_zlib_into"><a class="ref-name" href="#std-compress-deflate-deflate_zlib_into">std.compress.deflate.deflate_zlib_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L598" target="_blank" rel="noopener" title="std.compress.deflate.deflate_zlib_into on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.deflate_zlib_into(input: [u8], mut out: Vec<u8>) -> u64
```

Appends an RFC 1950 zlib stream for `input` onto `out` at the default level (`6`) and returns
the bytes written.

<div class="ref-item" id="std-compress-deflate-deflate_zlib_level"><a class="ref-name" href="#std-compress-deflate-deflate_zlib_level">std.compress.deflate.deflate_zlib_level</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L590" target="_blank" rel="noopener" title="std.compress.deflate.deflate_zlib_level on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.deflate_zlib_level(input: [u8], level: u8) -> Vec<u8>
```

RFC 1950 zlib stream around `deflate_level` (`0..=9`; higher values clamp to `9`).

<div class="ref-item" id="std-compress-deflate-deflate_zlib_level_into"><a class="ref-name" href="#std-compress-deflate-deflate_zlib_level_into">std.compress.deflate.deflate_zlib_level_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L584" target="_blank" rel="noopener" title="std.compress.deflate.deflate_zlib_level_into on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.deflate_zlib_level_into(input: [u8], level: u8, mut out: Vec<u8>) -> u64
```

Appends an RFC 1950 zlib stream for `input` onto `out` at compression `level` (CMF/FLG for a
32 KiB window with no preset dictionary, raw DEFLATE body, and big-endian Adler-32) and returns
the bytes written. Levels above `9` are clamped to `9`.

<div class="ref-item" id="std-compress-deflate-deflate_zlib_level_with_scratch_into"><a class="ref-name" href="#std-compress-deflate-deflate_zlib_level_with_scratch_into">std.compress.deflate.deflate_zlib_level_with_scratch_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L548" target="_blank" rel="noopener" title="std.compress.deflate.deflate_zlib_level_with_scratch_into on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.deflate_zlib_level_with_scratch_into(input: [u8], level: u8, mut scratch: CompressScratch, mut out: Vec<u8>) -> u64
```

Appends an RFC 1950 zlib stream for `input` to `out` at compression `level` using reusable
`scratch` buffers and returns the bytes written. Warm calls perform zero heap allocations once
`scratch` and `out` fit, including `+24` bytes of spare `out` capacity beyond the worst-case
emitted block payload while `out.items.len() < 262_144` (and `+65_568` bytes, i.e.
`raw_need + 65_544`, once `out.items.len() >= 262_144`) used by `emit_tokens_packed`. Output is
byte-identical to one-shot
`deflate_zlib_level_into` across all levels and input sizes. Levels above `9` clamp to `9`.

<div class="ref-item" id="std-compress-deflate-inflate"><a class="ref-name" href="#std-compress-deflate-inflate">std.compress.deflate.inflate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L140" target="_blank" rel="noopener" title="std.compress.deflate.inflate on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.inflate(input: [u8], options: Options) -> Vec<u8> fails { Error }
```

Decode one raw RFC 1951 stream under `options`; trailing bytes are ignored.

<div class="ref-item" id="std-compress-deflate-inflate_consumed"><a class="ref-name" href="#std-compress-deflate-inflate_consumed">std.compress.deflate.inflate_consumed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L117" target="_blank" rel="noopener" title="std.compress.deflate.inflate_consumed on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.inflate_consumed(input: [u8], options: Options, max_window: u64) -> Inflated fails { Error }
```

Decode one raw RFC 1951 stream that may be followed by other bytes (a gzip
trailer, the next zip entry). `consumed` is the offset just past its final
block. `options.max_out` bounds the output exactly; see `Options`.

<div class="ref-item" id="std-compress-deflate-inflate_consumed_into"><a class="ref-name" href="#std-compress-deflate-inflate_consumed_into">std.compress.deflate.inflate_consumed_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L106" target="_blank" rel="noopener" title="std.compress.deflate.inflate_consumed_into on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.inflate_consumed_into(input: [u8], options: Options, max_window: u64, mut out: Vec<u8>) -> InflatedInto fails { Error }
```

Decode one raw RFC 1951 stream that may be followed by other bytes onto the end of `out`.
`consumed` is the offset just past its final block, and `options.max_out` bounds only the bytes
this call appends (`0` admits only an empty result). A backward match never reaches bytes
already in `out`. On failure `out` keeps its prior contents.

<div class="ref-item" id="std-compress-deflate-inflate_consumed_with_scratch_into"><a class="ref-name" href="#std-compress-deflate-inflate_consumed_with_scratch_into">std.compress.deflate.inflate_consumed_with_scratch_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L92" target="_blank" rel="noopener" title="std.compress.deflate.inflate_consumed_with_scratch_into on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.inflate_consumed_with_scratch_into(input: [u8], options: Options, max_window: u64, mut scratch: InflateScratch, mut out: Vec<u8>) -> InflatedInto fails { Error }
```

Decode one raw RFC 1951 stream that may be followed by other bytes onto the end of `out`,
reusing `scratch`'s decode tables. On failure `out` keeps its prior contents.

<div class="ref-item" id="std-compress-deflate-inflate_into"><a class="ref-name" href="#std-compress-deflate-inflate_into">std.compress.deflate.inflate_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L135" target="_blank" rel="noopener" title="std.compress.deflate.inflate_into on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.inflate_into(input: [u8], options: Options, mut out: Vec<u8>) -> u64 fails { Error }
```

Decode one raw RFC 1951 stream onto the end of `out` and return the bytes appended; trailing
bytes are ignored. `options.max_out` bounds only the bytes this call appends (`0` admits only
an empty result). A backward match never reaches bytes already in `out`. On failure `out`
keeps its prior contents.

<div class="ref-item" id="std-compress-deflate-inflate_into_exact"><a class="ref-name" href="#std-compress-deflate-inflate_into_exact">std.compress.deflate.inflate_into_exact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L442" target="_blank" rel="noopener" title="std.compress.deflate.inflate_into_exact on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.inflate_into_exact(input: [u8], expected: u64, max_blocks: u64) -> Vec<u8> fails { Error }
```

Inflate one zlib stream into a single allocation of `expected` bytes.
The caller must first budget this size independently of the stream. Fewer bytes fail
`Malformed`, and more fail `OutputTooLarge`.

<div class="ref-item" id="std-compress-deflate-inflate_prefix_into"><a class="ref-name" href="#std-compress-deflate-inflate_prefix_into">std.compress.deflate.inflate_prefix_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L73" target="_blank" rel="noopener" title="std.compress.deflate.inflate_prefix_into on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.inflate_prefix_into(input: [u8], options: Options, max_window: u64, mut out: Vec<u8>) -> InflatePrefix fails { Error }
```

Decode at most `options.max_out` bytes of a raw RFC 1951 stream onto the end of `out` without a
caller-owned scratch workspace (see `inflate_prefix_with_scratch_into` and `InflatePrefix`).

<div class="ref-item" id="std-compress-deflate-inflate_prefix_with_scratch_into"><a class="ref-name" href="#std-compress-deflate-inflate_prefix_with_scratch_into">std.compress.deflate.inflate_prefix_with_scratch_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L57" target="_blank" rel="noopener" title="std.compress.deflate.inflate_prefix_with_scratch_into on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.inflate_prefix_with_scratch_into(input: [u8], options: Options, max_window: u64, mut scratch: InflateScratch, mut out: Vec<u8>) -> InflatePrefix fails { Error }
```

Decode at most `options.max_out` bytes of a raw RFC 1951 stream onto the end of `out`, reusing
`scratch`'s compact Huffman buffers and distinguishing stream completion, reached prefix, and
truncated input (see `InflatePrefix`). Trailing bytes after a complete stream are ignored.
A backward match never reaches bytes already in `out`. On error (`Error`), `out` keeps its prior
contents.

<div class="ref-item" id="std-compress-deflate-inflate_raw"><a class="ref-name" href="#std-compress-deflate-inflate_raw">std.compress.deflate.inflate_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L160" target="_blank" rel="noopener" title="std.compress.deflate.inflate_raw on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.inflate_raw(input: [u8], max_out: u64) -> Vec<u8> fails { Error }
```

Decode a raw RFC 1951 stream (a zip entry, a gzip member body) under a hard
`max_out` byte cap with no artificial block-count cap (each DEFLATE block
consumes at least 10 input bits). `0` permits no output at all; an uncapped
caller passes `std.u64.MAX`. The caller still owns whatever integrity check
its container defines.

<div class="ref-item" id="std-compress-deflate-inflate_with_scratch_into"><a class="ref-name" href="#std-compress-deflate-inflate_with_scratch_into">std.compress.deflate.inflate_with_scratch_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L125" target="_blank" rel="noopener" title="std.compress.deflate.inflate_with_scratch_into on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.inflate_with_scratch_into(input: [u8], options: Options, mut scratch: InflateScratch, mut out: Vec<u8>) -> u64 fails { Error }
```

Decode one raw RFC 1951 stream onto the end of `out` using a reusable `scratch`, returning the
bytes appended; trailing bytes are ignored. On failure `out` keeps its prior contents.

<div class="ref-item" id="std-compress-deflate-inflate_zlib"><a class="ref-name" href="#std-compress-deflate-inflate_zlib">std.compress.deflate.inflate_zlib</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L433" target="_blank" rel="noopener" title="std.compress.deflate.inflate_zlib on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.inflate_zlib(input: [u8], options: Options) -> Vec<u8> fails { Error }
```

Decode one RFC 1950 zlib stream; `options.max_out` bounds the output exactly. HTTP's
`Content-Encoding: deflate` is this format.

<div class="ref-item" id="std-compress-deflate-inflate_zlib_consumed_into"><a class="ref-name" href="#std-compress-deflate-inflate_zlib_consumed_into">std.compress.deflate.inflate_zlib_consumed_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L319" target="_blank" rel="noopener" title="std.compress.deflate.inflate_zlib_consumed_into on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.inflate_zlib_consumed_into(input: [u8], options: Options, mut out: Vec<u8>) -> InflatedInto fails { Error }
```

Decode one RFC 1950 zlib stream that may be followed by other bytes onto the end of `out`,
returning the decoded length and total framed input length (`2 + body + 4`). On failure `out`
keeps its prior contents.

<div class="ref-item" id="std-compress-deflate-inflate_zlib_consumed_with_scratch_into"><a class="ref-name" href="#std-compress-deflate-inflate_zlib_consumed_with_scratch_into">std.compress.deflate.inflate_zlib_consumed_with_scratch_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L308" target="_blank" rel="noopener" title="std.compress.deflate.inflate_zlib_consumed_with_scratch_into on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.inflate_zlib_consumed_with_scratch_into(input: [u8], options: Options, mut scratch: InflateScratch, mut out: Vec<u8>) -> InflatedInto fails { Error }
```

Decode one RFC 1950 zlib stream that may be followed by other bytes (such as concatenated
packfile entries) onto the end of `out` using a reusable `scratch`. Verifies the 2-byte header
and 4-byte Adler-32 trailer over only the bytes newly appended, and returns the decoded length
and total framed input length (`2 + body + 4`). On failure `out` keeps its prior contents.

<div class="ref-item" id="std-compress-deflate-inflate_zlib_into"><a class="ref-name" href="#std-compress-deflate-inflate_zlib_into">std.compress.deflate.inflate_zlib_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L427" target="_blank" rel="noopener" title="std.compress.deflate.inflate_zlib_into on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.inflate_zlib_into(input: [u8], options: Options, mut out: Vec<u8>) -> u64 fails { Error }
```

Decode one RFC 1950 zlib stream onto the end of `out` and return the bytes appended.
`options.max_out` bounds only the bytes this call appends (`0` admits only an empty result).
A backward match never reaches bytes already in `out`. On failure `out` keeps its prior contents.

<div class="ref-item" id="std-compress-deflate-inflate_zlib_prefix_into"><a class="ref-name" href="#std-compress-deflate-inflate_zlib_prefix_into">std.compress.deflate.inflate_zlib_prefix_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L405" target="_blank" rel="noopener" title="std.compress.deflate.inflate_zlib_prefix_into on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.inflate_zlib_prefix_into(input: [u8], options: Options, mut out: Vec<u8>) -> InflatePrefix fails { Error }
```

Decode at most `options.max_out` bytes of an RFC 1950 zlib stream onto the end of `out` without
a caller-owned scratch workspace (see `inflate_zlib_prefix_with_scratch_into` and
`InflatePrefix`).

<div class="ref-item" id="std-compress-deflate-inflate_zlib_prefix_with_scratch_into"><a class="ref-name" href="#std-compress-deflate-inflate_zlib_prefix_with_scratch_into">std.compress.deflate.inflate_zlib_prefix_with_scratch_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L386" target="_blank" rel="noopener" title="std.compress.deflate.inflate_zlib_prefix_with_scratch_into on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.inflate_zlib_prefix_with_scratch_into(input: [u8], options: Options, mut scratch: InflateScratch, mut out: Vec<u8>) -> InflatePrefix fails { Error }
```

Decode at most `options.max_out` bytes of an RFC 1950 zlib stream onto the end of `out` using a
reusable `scratch` (see `InflatePrefix`). Verifies the 4-byte Adler-32 trailer over the newly
appended bytes only when the stream reaches `Complete` (a missing or partial trailer after final
end-of-block returns `NeedInput`, and a mismatch fails `Error.ChecksumMismatch`). Because the
full stream is not inflated on `PrefixReached`, Adler-32 is not verified on `PrefixReached`.
Trailing bytes after a complete stream's trailer are ignored. On error, `out` keeps its prior
contents.

<div class="ref-item" id="std-compress-deflate-inflate_zlib_with_scratch_into"><a class="ref-name" href="#std-compress-deflate-inflate_zlib_with_scratch_into">std.compress.deflate.inflate_zlib_with_scratch_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L329" target="_blank" rel="noopener" title="std.compress.deflate.inflate_zlib_with_scratch_into on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.inflate_zlib_with_scratch_into(input: [u8], options: Options, mut scratch: InflateScratch, mut out: Vec<u8>) -> u64 fails { Error }
```

Decode one RFC 1950 zlib stream onto the end of `out` using a reusable `scratch`, returning
the bytes appended. On failure `out` keeps its prior contents.

<div class="ref-item" id="std-compress-deflate-kraft_counts"><a class="ref-name" href="#std-compress-deflate-kraft_counts">std.compress.deflate.kraft_counts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/inflate/tables.blood#L120" target="_blank" rel="noopener" title="std.compress.deflate.kraft_counts on GitHub">std/compress/deflate/inflate/tables.blood ↗</a></div>

```blood sig
fn std.compress.deflate.kraft_counts(lengths: [u8], alphabet: Alphabet) -> ([u16; 16], u32, u64) fails { Error }
```

Count non-zero code lengths (`0..=15`) and validate canonical 15-bit Kraft balance for
`alphabet`. Shared by streaming gzip decoding in `std.compress.gzip`; fails with
`Error.Malformed` when `lengths` exceeds 288 symbols, contains a length above 15,
oversubscribes the 15-bit space, or violates `alphabet`'s completeness rule.

<div class="ref-item" id="std-compress-deflate-reverse_bits"><a class="ref-name" href="#std-compress-deflate-reverse_bits">std.compress.deflate.reverse_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/encode/huff.blood#L21" target="_blank" rel="noopener" title="std.compress.deflate.reverse_bits on GitHub">std/compress/deflate/encode/huff.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.reverse_bits(code: u32, len: u64) -> u32
```

Reverses the low `len` bits of `code` (`len <= 16`) for LSB-first DEFLATE bit streams.

<div class="ref-item" id="std-compress-deflate-stored_block_count"><a class="ref-name" href="#std-compress-deflate-stored_block_count">std.compress.deflate.stored_block_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L452" target="_blank" rel="noopener" title="std.compress.deflate.stored_block_count on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.deflate.stored_block_count(n: u64) -> u64
```

Exact number of RFC 1951 stored blocks (at most 65,535 bytes each; one empty final block
when `n == 0`) emitted for `n` input bytes at level `0`.

<div class="ref-item" id="std-compress-gzip-compress"><a class="ref-name" href="#std-compress-gzip-compress">std.compress.gzip.compress</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/gzip/lib.blood#L727" target="_blank" rel="noopener" title="std.compress.gzip.compress on GitHub">std/compress/gzip/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.gzip.compress(input: [u8]) -> Vec<u8>
```

Encodes `input` as one RFC 1952 member at the default level (`6`): a canonical 10-byte header,
an RFC 1951 DEFLATE body from `std.compress.deflate` (LZ77 plus fixed/dynamic Huffman, stored
fallback), and the 8-byte `(CRC32, ISIZE)` trailer. Every stream decodes with gzip, zlib, and
this module.

<div class="ref-item" id="std-compress-gzip-compress_into"><a class="ref-name" href="#std-compress-gzip-compress_into">std.compress.gzip.compress_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/gzip/lib.blood#L711" target="_blank" rel="noopener" title="std.compress.gzip.compress_into on GitHub">std/compress/gzip/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.gzip.compress_into(input: [u8], mut out: Vec<u8>) -> u64
```

Appends one RFC 1952 member for `input` onto `out` at the default level (`6`) and returns the
bytes appended.

<div class="ref-item" id="std-compress-gzip-compress_level"><a class="ref-name" href="#std-compress-gzip-compress_level">std.compress.gzip.compress_level</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/gzip/lib.blood#L717" target="_blank" rel="noopener" title="std.compress.gzip.compress_level on GitHub">std/compress/gzip/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.gzip.compress_level(input: [u8], level: u8) -> Vec<u8>
```

Encodes `input` as one RFC 1952 member at compression `level` (`0..=9`; higher values clamp to
`9`).

<div class="ref-item" id="std-compress-gzip-compress_level_into"><a class="ref-name" href="#std-compress-gzip-compress_level_into">std.compress.gzip.compress_level_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/gzip/lib.blood#L704" target="_blank" rel="noopener" title="std.compress.gzip.compress_level_into on GitHub">std/compress/gzip/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.gzip.compress_level_into(input: [u8], level: u8, mut out: Vec<u8>) -> u64
```

Appends one RFC 1952 member for `input` onto `out` at compression `level` and returns the
bytes appended: a canonical 10-byte header (`MTIME=0`, RFC 1952 `XFL` = `4` at level `1`, `2`
at level `>= 9`, `0` otherwise, `OS=3`), an RFC 1951 DEFLATE body from `std.compress.deflate`,
and the 8-byte `(CRC32, ISIZE)` trailer. Delegates to `compress_level_with_scratch_into` with
a fresh `std.compress.deflate.CompressScratch`. Levels `0..=9` match `std.compress.deflate`
(`0` emits stored blocks of at most 65,535 bytes; `6` is the default); values above `9` clamp
to `9`. Every stream decodes with gzip, zlib, and this module.

<div class="ref-item" id="std-compress-gzip-compress_level_with_scratch_into"><a class="ref-name" href="#std-compress-gzip-compress_level_with_scratch_into">std.compress.gzip.compress_level_with_scratch_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/gzip/lib.blood#L664" target="_blank" rel="noopener" title="std.compress.gzip.compress_level_with_scratch_into on GitHub">std/compress/gzip/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.gzip.compress_level_with_scratch_into(input: [u8], level: u8, mut scratch: std.compress.deflate.CompressScratch, mut out: Vec<u8>) -> u64
```

Appends one RFC 1952 member for `input` onto `out` at compression `level` using reusable
`scratch` buffers and returns the bytes appended, preserving any existing prefix: a canonical
10-byte header (`MTIME=0`, RFC 1952 `XFL` = `4` at level `1`, `2` at level `>= 9`, `0`
otherwise, `OS=3`), an RFC 1951 DEFLATE body from
`std.compress.deflate.deflate_level_with_scratch_into`, and the 8-byte `(CRC32, ISIZE)`
trailer. Let `n = input.len()`. Warm calls perform zero heap allocations once `scratch` fits
and `out` has enough capacity beyond its existing prefix for both the initial reserve hint and
the complete emitted member (10-byte header, DEFLATE body, and 8-byte `(CRC32, ISIZE)`
trailer). The reserve hint is `n + std.compress.deflate.stored_block_count(n) * 5 + 18` at
level `0`; otherwise it is `n + 20` for `n < 4`, `n + 82` for `4..=1_024`, and `n / 2 + 82` for
larger inputs. Emitting the DEFLATE body may also require transient per-block headroom in `out`
while writing each block; see `std.compress.deflate.deflate_level_with_scratch_into` for those
bounds.
Output is byte-identical to `compress_level_into` across all levels and input sizes.
Levels `0..=9` match `std.compress.deflate` (`0` emits stored blocks of at most 65,535 bytes;
`6` is the default); values above `9` clamp to `9`. Every stream decodes with gzip, zlib, and
this module.

<div class="ref-item" id="std-compress-gzip-compress_with_scratch_into"><a class="ref-name" href="#std-compress-gzip-compress_with_scratch_into">std.compress.gzip.compress_with_scratch_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/gzip/lib.blood#L693" target="_blank" rel="noopener" title="std.compress.gzip.compress_with_scratch_into on GitHub">std/compress/gzip/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.gzip.compress_with_scratch_into(input: [u8], mut scratch: std.compress.deflate.CompressScratch, mut out: Vec<u8>) -> u64
```

Appends one RFC 1952 member for `input` onto `out` at the default level (`6`) using reusable
`scratch` buffers and returns the bytes appended. Warm zero-allocation requirements match
`compress_level_with_scratch_into` (at `level = 6`). Output is byte-identical to
`compress_into`.

<div class="ref-item" id="std-compress-gzip-decompress"><a class="ref-name" href="#std-compress-gzip-decompress">std.compress.gzip.decompress</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/gzip/oneshot.blood#L344" target="_blank" rel="noopener" title="std.compress.gzip.decompress on GitHub">std/compress/gzip/oneshot.blood ↗</a></div>

```blood sig
pub fn std.compress.gzip.decompress(input: [u8], max_out: u64) -> Vec<u8> fails { Error }
```

Decodes a whole gzip buffer (one member or many concatenated members). A plain stored first
member, a small fixed-Huffman first member of a multi-member stream, and later plain
stored/fixed members after a non-dynamic first member may take the direct fast paths; other
member bodies go through the shared `std.compress.deflate` codec (`inflate_consumed_into` or
`inflate_consumed_with_scratch_into`), under what is left of `max_out`.
`max_out` is a hard bound on the total output: `0` admits only an empty result, and a caller
that trusts its input passes `std.u64.MAX`. A match may reach only its own member's bytes.
Bytes after a complete member may be zero padding, as `gzip` and `rg -z` allow.

<div class="ref-item" id="std-compress-gzip-decompress_fd"><a class="ref-name" href="#std-compress-gzip-decompress_fd">std.compress.gzip.decompress_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/gzip/lib.blood#L803" target="_blank" rel="noopener" title="std.compress.gzip.decompress_fd on GitHub">std/compress/gzip/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.gzip.decompress_fd(move fd: std.os.BorrowedFd, max_out: u64, sink: |[u8]| -> bool) -> u64 needs { std.os.Libc } fails { std.os.Errno, Error }
```

Streams a gzip descriptor into sink in 64 KiB chunks under a hard lifetime cap (`max_out`,
`std.u64.MAX` for none), never holding the output: `sink` returns false to stop early. Returns
the number of bytes handed over.

<div class="ref-item" id="std-compress-gzip-decompress_into"><a class="ref-name" href="#std-compress-gzip-decompress_into">std.compress.gzip.decompress_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/gzip/oneshot.blood#L308" target="_blank" rel="noopener" title="std.compress.gzip.decompress_into on GitHub">std/compress/gzip/oneshot.blood ↗</a></div>

```blood sig
pub fn std.compress.gzip.decompress_into(input: [u8], max_out: u64, mut out: Vec<u8>) -> u64 fails { Error }
```

Decodes a whole gzip buffer (one member or many concatenated members) onto the end of `out` and
returns the bytes appended. `max_out` bounds only the bytes this call appends (`0` admits only
an empty result, and a caller that trusts its input passes `std.u64.MAX`). A match may reach
only its own member's bytes, never prior bytes in `out` or an earlier member. On failure `out`
keeps its prior contents. Bytes after a complete member may be zero padding, as `gzip` and
`rg -z` allow.

<div class="ref-item" id="std-compress-zstd-compress"><a class="ref-name" href="#std-compress-zstd-compress">std.compress.zstd.compress</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/encode.blood#L307" target="_blank" rel="noopener" title="std.compress.zstd.compress on GitHub">std/compress/zstd/encode.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.compress(input: [u8]) -> Vec<u8>
```

<div class="ref-item" id="std-compress-zstd-compress_into"><a class="ref-name" href="#std-compress-zstd-compress_into">std.compress.zstd.compress_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/encode.blood#L313" target="_blank" rel="noopener" title="std.compress.zstd.compress_into on GitHub">std/compress/zstd/encode.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.compress_into(input: [u8], mut out: Vec<u8>) -> u64
```

Appends the compressed frame for `input` to `out` and returns the bytes appended.

<div class="ref-item" id="std-compress-zstd-compress_options_with_scratch_into"><a class="ref-name" href="#std-compress-zstd-compress_options_with_scratch_into">std.compress.zstd.compress_options_with_scratch_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/encode.blood#L279" target="_blank" rel="noopener" title="std.compress.zstd.compress_options_with_scratch_into on GitHub">std/compress/zstd/encode.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.compress_options_with_scratch_into(input: [u8], options: EncodeOptions, mut scratch: CompressScratch, mut out: Vec<u8>) -> u64
```

Appends the compressed RFC 8878 frame for `input` to `out` using `options` and reusable
`scratch` buffers, returning the bytes appended. `options.window_log` is clamped to `10..=23`
(bounding back-reference distance to `1 << window_log` and block size to
`min(BLOCK_MAX, 1 << window_log)`).
`options.checksum` controls the 4-byte XXH64 trailer; skip it only when an outer digest already
verifies the frame. `options.content_size` of `.None` omits `Frame_Content_Size` and
`Single_Segment_Flag`; any `.Some(_)` is normalized to `.Some(input.len())`. Note that
`EncodeOptions {}` defaults to `window_log: 17` and `content_size: .None`; for parity with
`compress_with_scratch_into`, pass `window_log: ONESHOT_WINDOW_LOG` and
`content_size: .Some(input.len())`. Warm calls perform zero heap allocations once `scratch` and
`out` fit.

<div class="ref-item" id="std-compress-zstd-compress_with_dict"><a class="ref-name" href="#std-compress-zstd-compress_with_dict">std.compress.zstd.compress_with_dict</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/encode.blood#L630" target="_blank" rel="noopener" title="std.compress.zstd.compress_with_dict on GitHub">std/compress/zstd/encode.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.compress_with_dict(input: [u8], dict: Dict) -> Vec<u8>
```

Compresses `input` as one checksummed frame using `dict` as past history and preloaded-state
seed, recording the input length as Frame_Content_Size.

<div class="ref-item" id="std-compress-zstd-compress_with_dict_options"><a class="ref-name" href="#std-compress-zstd-compress_with_dict_options">std.compress.zstd.compress_with_dict_options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/encode.blood#L613" target="_blank" rel="noopener" title="std.compress.zstd.compress_with_dict_options on GitHub">std/compress/zstd/encode.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.compress_with_dict_options(input: [u8], dict: Dict, opts: EncodeOptions) -> Vec<u8>
```

Compresses `input` as one frame with `dict` history and explicit options. The frame carries
the dictionary's Dictionary_ID when nonzero and is decodable by `zstd -d -D` and
`decompress_with_dict`.

<div class="ref-item" id="std-compress-zstd-compress_with_scratch"><a class="ref-name" href="#std-compress-zstd-compress_with_scratch">std.compress.zstd.compress_with_scratch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/encode.blood#L300" target="_blank" rel="noopener" title="std.compress.zstd.compress_with_scratch on GitHub">std/compress/zstd/encode.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.compress_with_scratch(input: [u8], mut scratch: CompressScratch) -> Vec<u8>
```

Compresses `input` into a newly allocated `Vec<u8>` using reusable `scratch` buffers.

<div class="ref-item" id="std-compress-zstd-compress_with_scratch_into"><a class="ref-name" href="#std-compress-zstd-compress_with_scratch_into">std.compress.zstd.compress_with_scratch_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/encode.blood#L290" target="_blank" rel="noopener" title="std.compress.zstd.compress_with_scratch_into on GitHub">std/compress/zstd/encode.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.compress_with_scratch_into(input: [u8], mut scratch: CompressScratch, mut out: Vec<u8>) -> u64
```

Appends the checksummed compressed frame for `input` to `out` using reusable `scratch` buffers
and returns the bytes appended. Warm calls perform zero heap allocations once `scratch` and
`out` fit.

<div class="ref-item" id="std-compress-zstd-decompress"><a class="ref-name" href="#std-compress-zstd-decompress">std.compress.zstd.decompress</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/decode.blood#L307" target="_blank" rel="noopener" title="std.compress.zstd.decompress on GitHub">std/compress/zstd/decode.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.decompress(input: [u8], max_out: u64) -> Vec<u8> fails { Error }
```

<div class="ref-item" id="std-compress-zstd-decompress_into"><a class="ref-name" href="#std-compress-zstd-decompress_into">std.compress.zstd.decompress_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/decode.blood#L361" target="_blank" rel="noopener" title="std.compress.zstd.decompress_into on GitHub">std/compress/zstd/decode.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.decompress_into(input: [u8], max_out: u64, mut out: Vec<u8>) -> u64 fails { Error }
```

Decodes onto the end of `out` and returns the bytes appended; `max_out` bounds only the
bytes this call appends. On failure `out` keeps its prior contents.

<div class="ref-item" id="std-compress-zstd-decompress_with_dict"><a class="ref-name" href="#std-compress-zstd-decompress_with_dict">std.compress.zstd.decompress_with_dict</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/decode.blood#L317" target="_blank" rel="noopener" title="std.compress.zstd.decompress_with_dict on GitHub">std/compress/zstd/decode.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.decompress_with_dict(input: [u8], dict: Dict, max_out: u64) -> Vec<u8> fails { Error }
```

Decodes standard and skippable frames using `dict` as past history and preloaded entropy
tables. A frame carrying a nonzero Dictionary_ID must match `dict.id()`; dictionaries with no
ID (raw content, or a formatted dictionary whose Dictionary_ID is 0) serve frames whose
Dictionary_ID is 0.

<div class="ref-item" id="std-compress-zstd-decompress_with_scratch_into"><a class="ref-name" href="#std-compress-zstd-decompress_with_scratch_into">std.compress.zstd.decompress_with_scratch_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/decode.blood#L342" target="_blank" rel="noopener" title="std.compress.zstd.decompress_with_scratch_into on GitHub">std/compress/zstd/decode.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.decompress_with_scratch_into(input: [u8], max_out: u64, mut scratch: DecompressScratch, mut out: Vec<u8>) -> u64 fails { Error }
```

Decodes onto the end of `out` using `scratch` for reusable Huffman, FSE and literal buffers,
returning the bytes appended; `max_out` bounds only the bytes this call appends (`0` admits
only an empty result). On failure `out` keeps its prior contents and `scratch` is reset.

<div class="ref-item" id="std-compress-zstd-frame_header_len"><a class="ref-name" href="#std-compress-zstd-frame_header_len">std.compress.zstd.frame_header_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/decode.blood#L94" target="_blank" rel="noopener" title="std.compress.zstd.frame_header_len on GitHub">std/compress/zstd/decode.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.frame_header_len(descriptor: u8) -> u64 fails { Error }
```

Total standard-frame header length implied by `descriptor` (`2..=14`, counting from the
descriptor byte and excluding the 4-byte magic). Fails `Error.Corrupt` if the reserved
bit (`0x08`) is set.

<div class="ref-item" id="std-compress-zstd-inspect_frame_header"><a class="ref-name" href="#std-compress-zstd-inspect_frame_header">std.compress.zstd.inspect_frame_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/decode.blood#L378" target="_blank" rel="noopener" title="std.compress.zstd.inspect_frame_header on GitHub">std/compress/zstd/decode.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.inspect_frame_header(input: [u8]) -> FrameHeaderInfo fails { Error }
```

Reads the structural fields of the first standard frame header without decoding any block.

<div class="ref-item" id="std-compress-zstd-is_skippable_magic"><a class="ref-name" href="#std-compress-zstd-is_skippable_magic">std.compress.zstd.is_skippable_magic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/lib.blood#L36" target="_blank" rel="noopener" title="std.compress.zstd.is_skippable_magic on GitHub">std/compress/zstd/lib.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.is_skippable_magic(magic: u64) -> bool
```

Reports whether `magic` falls in the RFC 8878 §3.1.2 skippable-frame range.

<div class="ref-item" id="std-compress-zstd-parse_block_header"><a class="ref-name" href="#std-compress-zstd-parse_block_header">std.compress.zstd.parse_block_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/decode.blood#L104" target="_blank" rel="noopener" title="std.compress.zstd.parse_block_header on GitHub">std/compress/zstd/decode.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.parse_block_header(input: [u8], block_limit: u64) -> BlockHeader fails { Error }
```

Decodes a 3-byte RFC 8878 block header from the start of `input`, rejecting truncation,
reserved block type `3`, and `size > block_limit`.

<div class="ref-item" id="std-compress-zstd-parse_frame_descriptor"><a class="ref-name" href="#std-compress-zstd-parse_frame_descriptor">std.compress.zstd.parse_frame_descriptor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/decode.blood#L371" target="_blank" rel="noopener" title="std.compress.zstd.parse_frame_descriptor on GitHub">std/compress/zstd/decode.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.parse_frame_descriptor(input: [u8]) -> FrameHeaderInfo fails { Error }
```

Parses a standard frame header starting at its descriptor byte (without the 4-byte magic).
`header_len` counts from the descriptor byte (`2..=14`). Accepts `Window_Log == 31` mantissas
above `MAX_DECODE_WINDOW` (up to `4_026_531_840` bytes) so callers such as listing or custom
window policies can enforce their own `WindowTooLarge` cap before `MAX_DECODE_WINDOW`, while
still rejecting reserved bits and `Window_Log > MAX_DECODE_WINDOW_LOG`.

<div class="ref-item" id="std-compress-zstd-scan_frame"><a class="ref-name" href="#std-compress-zstd-scan_frame">std.compress.zstd.scan_frame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/decode.blood#L391" target="_blank" rel="noopener" title="std.compress.zstd.scan_frame on GitHub">std/compress/zstd/decode.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.scan_frame(input: [u8]) -> (FrameHeaderInfo, u64) fails { Error }
```

Walks one complete RFC 8878 standard frame starting at byte 0 of `input` (magic, header, block
headers and payloads, and optional 4-byte content checksum) without decompressing blocks or
verifying the checksum. Returns `(header, frame_len)` with `frame_len <= input.len`. Rejects
skippable frames (`BadMagic`), truncation (`Truncated`), and invalid headers, windows above
`MAX_DECODE_WINDOW`, or invalid block headers (`Corrupt`).

<div class="ref-item" id="std-compress-zstd-write_frame_header"><a class="ref-name" href="#std-compress-zstd-write_frame_header">std.compress.zstd.write_frame_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/encode.blood#L427" target="_blank" rel="noopener" title="std.compress.zstd.write_frame_header on GitHub">std/compress/zstd/encode.blood ↗</a></div>

```blood sig
pub fn std.compress.zstd.write_frame_header(opts: EncodeOptions, dict_id: u32, compact: bool, mut out: Vec<u8>)
```

Appends an RFC 8878 standard frame header (4-byte magic, descriptor, optional window
descriptor, shortest `Dictionary_ID`, and optional `Frame_Content_Size`) to `out`.
`window_log` is clamped to `MIN_WINDOW_LOG..=MAX_DECODE_WINDOW_LOG`.
When `compact` is true, sets `Single_Segment_Flag` whenever `content_size <= 1 << window_log`
(callers must then keep back-references bounded by `content_size`) and picks the shortest legal
`Frame_Content_Size` width (1, 2 with `+256` bias, 4, or 8 bytes). When `compact` is false,
always emits a `Window_Descriptor` and uses a 4- or 8-byte `Frame_Content_Size` when declared.


## Constants

<div class="ref-item" id="std-compress-deflate-BLOCK"><a class="ref-name" href="#std-compress-deflate-BLOCK">std.compress.deflate.BLOCK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L20" target="_blank" rel="noopener" title="std.compress.deflate.BLOCK on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub const std.compress.deflate.BLOCK: u64
```

Input bytes per encoder block. Small enough that a stored 16-bit length always fits and that
a block's dynamic Huffman header pays for itself, large enough to keep the header rare.

<div class="ref-item" id="std-compress-deflate-CHAIN"><a class="ref-name" href="#std-compress-deflate-CHAIN">std.compress.deflate.CHAIN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L23" target="_blank" rel="noopener" title="std.compress.deflate.CHAIN on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub const std.compress.deflate.CHAIN: u64
```

Hash-chain entries walked per position while looking for a match.

<div class="ref-item" id="std-compress-deflate-CL_ORDER"><a class="ref-name" href="#std-compress-deflate-CL_ORDER">std.compress.deflate.CL_ORDER</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/encode/huff.blood#L391" target="_blank" rel="noopener" title="std.compress.deflate.CL_ORDER on GitHub">std/compress/deflate/encode/huff.blood ↗</a></div>

```blood sig
pub const std.compress.deflate.CL_ORDER: [u8; 19]
```

<div class="ref-item" id="std-compress-deflate-DEFAULT_MAX_BLOCKS"><a class="ref-name" href="#std-compress-deflate-DEFAULT_MAX_BLOCKS">std.compress.deflate.DEFAULT_MAX_BLOCKS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L13" target="_blank" rel="noopener" title="std.compress.deflate.DEFAULT_MAX_BLOCKS on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub const std.compress.deflate.DEFAULT_MAX_BLOCKS: u64
```

<div class="ref-item" id="std-compress-deflate-DEFAULT_MAX_OUT"><a class="ref-name" href="#std-compress-deflate-DEFAULT_MAX_OUT">std.compress.deflate.DEFAULT_MAX_OUT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L12" target="_blank" rel="noopener" title="std.compress.deflate.DEFAULT_MAX_OUT on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub const std.compress.deflate.DEFAULT_MAX_OUT: u64
```

<div class="ref-item" id="std-compress-deflate-DIST_BASE"><a class="ref-name" href="#std-compress-deflate-DIST_BASE">std.compress.deflate.DIST_BASE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/inflate/tables.blood#L1038" target="_blank" rel="noopener" title="std.compress.deflate.DIST_BASE on GitHub">std/compress/deflate/inflate/tables.blood ↗</a></div>

```blood sig
pub const std.compress.deflate.DIST_BASE: [u16; 30]
```

<div class="ref-item" id="std-compress-deflate-DIST_EXTRA"><a class="ref-name" href="#std-compress-deflate-DIST_EXTRA">std.compress.deflate.DIST_EXTRA</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/inflate/tables.blood#L1039" target="_blank" rel="noopener" title="std.compress.deflate.DIST_EXTRA on GitHub">std/compress/deflate/inflate/tables.blood ↗</a></div>

```blood sig
pub const std.compress.deflate.DIST_EXTRA: [u8; 30]
```

<div class="ref-item" id="std-compress-deflate-LENGTH_BASE"><a class="ref-name" href="#std-compress-deflate-LENGTH_BASE">std.compress.deflate.LENGTH_BASE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/inflate/tables.blood#L1036" target="_blank" rel="noopener" title="std.compress.deflate.LENGTH_BASE on GitHub">std/compress/deflate/inflate/tables.blood ↗</a></div>

```blood sig
pub const std.compress.deflate.LENGTH_BASE: [u16; 29]
```

<div class="ref-item" id="std-compress-deflate-LENGTH_EXTRA"><a class="ref-name" href="#std-compress-deflate-LENGTH_EXTRA">std.compress.deflate.LENGTH_EXTRA</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/inflate/tables.blood#L1037" target="_blank" rel="noopener" title="std.compress.deflate.LENGTH_EXTRA on GitHub">std/compress/deflate/inflate/tables.blood ↗</a></div>

```blood sig
pub const std.compress.deflate.LENGTH_EXTRA: [u8; 29]
```

<div class="ref-item" id="std-compress-deflate-WINDOW"><a class="ref-name" href="#std-compress-deflate-WINDOW">std.compress.deflate.WINDOW</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood#L16" target="_blank" rel="noopener" title="std.compress.deflate.WINDOW on GitHub">std/compress/deflate/lib.blood ↗</a></div>

```blood sig
pub const std.compress.deflate.WINDOW: u64
```

RFC 1951's maximum backward distance and the encoder's LZ77 window.

<div class="ref-item" id="std-compress-gzip-DEFAULT_MAX_OUT"><a class="ref-name" href="#std-compress-gzip-DEFAULT_MAX_OUT">std.compress.gzip.DEFAULT_MAX_OUT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/gzip/lib.blood#L23" target="_blank" rel="noopener" title="std.compress.gzip.DEFAULT_MAX_OUT on GitHub">std/compress/gzip/lib.blood ↗</a></div>

```blood sig
pub const std.compress.gzip.DEFAULT_MAX_OUT: u64
```

Aggregate output cap used when a caller names none (64 MiB, like std.compress.zstd).

<div class="ref-item" id="std-compress-gzip-EMIT_HIGH"><a class="ref-name" href="#std-compress-gzip-EMIT_HIGH">std.compress.gzip.EMIT_HIGH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/gzip/lib.blood#L30" target="_blank" rel="noopener" title="std.compress.gzip.EMIT_HIGH on GitHub">std/compress/gzip/lib.blood ↗</a></div>

```blood sig
pub const std.compress.gzip.EMIT_HIGH: u64
```

Pending decoded bytes that stop decoding so the window can be handed to the caller. Live window
memory therefore stays at WINDOW + EMIT_HIGH + one match regardless of the output size.

<div class="ref-item" id="std-compress-gzip-READ_CHUNK"><a class="ref-name" href="#std-compress-gzip-READ_CHUNK">std.compress.gzip.READ_CHUNK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/gzip/lib.blood#L33" target="_blank" rel="noopener" title="std.compress.gzip.READ_CHUNK on GitHub">std/compress/gzip/lib.blood ↗</a></div>

```blood sig
pub const std.compress.gzip.READ_CHUNK: u64
```

Bytes one Reader read asks from its descriptor.

<div class="ref-item" id="std-compress-gzip-ROOT_BITS"><a class="ref-name" href="#std-compress-gzip-ROOT_BITS">std.compress.gzip.ROOT_BITS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/gzip/lib.blood#L36" target="_blank" rel="noopener" title="std.compress.gzip.ROOT_BITS on GitHub">std/compress/gzip/lib.blood ↗</a></div>

```blood sig
pub const std.compress.gzip.ROOT_BITS: u64
```

Distance/Huffman root table width: one lookup covers every code of ten bits or fewer.

<div class="ref-item" id="std-compress-gzip-WINDOW"><a class="ref-name" href="#std-compress-gzip-WINDOW">std.compress.gzip.WINDOW</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/gzip/lib.blood#L26" target="_blank" rel="noopener" title="std.compress.gzip.WINDOW on GitHub">std/compress/gzip/lib.blood ↗</a></div>

```blood sig
pub const std.compress.gzip.WINDOW: u64
```

RFC 1951's maximum backward distance; also the history kept during streaming.

<div class="ref-item" id="std-compress-zstd-BLOCK_MAX"><a class="ref-name" href="#std-compress-zstd-BLOCK_MAX">std.compress.zstd.BLOCK_MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/lib.blood#L32" target="_blank" rel="noopener" title="std.compress.zstd.BLOCK_MAX on GitHub">std/compress/zstd/lib.blood ↗</a></div>

```blood sig
pub const std.compress.zstd.BLOCK_MAX: u64
```

Maximum RFC 8878 uncompressed or compressed block size (128 KiB).

<div class="ref-item" id="std-compress-zstd-DEFAULT_MAX_OUT"><a class="ref-name" href="#std-compress-zstd-DEFAULT_MAX_OUT">std.compress.zstd.DEFAULT_MAX_OUT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/lib.blood#L10" target="_blank" rel="noopener" title="std.compress.zstd.DEFAULT_MAX_OUT on GitHub">std/compress/zstd/lib.blood ↗</a></div>

```blood sig
pub const std.compress.zstd.DEFAULT_MAX_OUT: u64
```

<div class="ref-item" id="std-compress-zstd-DICT_MAGIC"><a class="ref-name" href="#std-compress-zstd-DICT_MAGIC">std.compress.zstd.DICT_MAGIC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/lib.blood#L23" target="_blank" rel="noopener" title="std.compress.zstd.DICT_MAGIC on GitHub">std/compress/zstd/lib.blood ↗</a></div>

```blood sig
pub const std.compress.zstd.DICT_MAGIC: u32
```

RFC 8878 §5 formatted dictionary magic number (little-endian).

<div class="ref-item" id="std-compress-zstd-FRAME_MAGIC"><a class="ref-name" href="#std-compress-zstd-FRAME_MAGIC">std.compress.zstd.FRAME_MAGIC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/lib.blood#L17" target="_blank" rel="noopener" title="std.compress.zstd.FRAME_MAGIC on GitHub">std/compress/zstd/lib.blood ↗</a></div>

```blood sig
pub const std.compress.zstd.FRAME_MAGIC: u64
```

RFC 8878 §3.1.1 standard frame magic number (little-endian).

<div class="ref-item" id="std-compress-zstd-MAX_DECODE_WINDOW"><a class="ref-name" href="#std-compress-zstd-MAX_DECODE_WINDOW">std.compress.zstd.MAX_DECODE_WINDOW</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/lib.blood#L30" target="_blank" rel="noopener" title="std.compress.zstd.MAX_DECODE_WINDOW on GitHub">std/compress/zstd/lib.blood ↗</a></div>

```blood sig
pub const std.compress.zstd.MAX_DECODE_WINDOW: u64
```

Largest accepted non-single-segment decoded window size (2 GiB, `1 << MAX_DECODE_WINDOW_LOG`).

<div class="ref-item" id="std-compress-zstd-MAX_DECODE_WINDOW_LOG"><a class="ref-name" href="#std-compress-zstd-MAX_DECODE_WINDOW_LOG">std.compress.zstd.MAX_DECODE_WINDOW_LOG</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/lib.blood#L28" target="_blank" rel="noopener" title="std.compress.zstd.MAX_DECODE_WINDOW_LOG on GitHub">std/compress/zstd/lib.blood ↗</a></div>

```blood sig
pub const std.compress.zstd.MAX_DECODE_WINDOW_LOG: u64
```

Largest accepted RFC 8878 window exponent (matches `zstd`'s `ZSTD_WINDOWLOG_MAX`).

<div class="ref-item" id="std-compress-zstd-MIN_WINDOW_LOG"><a class="ref-name" href="#std-compress-zstd-MIN_WINDOW_LOG">std.compress.zstd.MIN_WINDOW_LOG</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/lib.blood#L25" target="_blank" rel="noopener" title="std.compress.zstd.MIN_WINDOW_LOG on GitHub">std/compress/zstd/lib.blood ↗</a></div>

```blood sig
pub const std.compress.zstd.MIN_WINDOW_LOG: u64
```

Smallest RFC 8878 window exponent (1 KiB).

<div class="ref-item" id="std-compress-zstd-ONESHOT_WINDOW_LOG"><a class="ref-name" href="#std-compress-zstd-ONESHOT_WINDOW_LOG">std.compress.zstd.ONESHOT_WINDOW_LOG</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/encode.blood#L194" target="_blank" rel="noopener" title="std.compress.zstd.ONESHOT_WINDOW_LOG on GitHub">std/compress/zstd/encode.blood ↗</a></div>

```blood sig
pub const std.compress.zstd.ONESHOT_WINDOW_LOG: u64
```

Default one-shot back-reference window exponent (4 MiB) used by `compress`,
`compress_into`, `compress_with_scratch`, and `compress_with_scratch_into`. Frames
larger than `1 << ONESHOT_WINDOW_LOG` declare this window descriptor instead of single-segment
mode so decoders with bounded windows (such as browsers at 8 MiB or `zstd` at 128 MiB) do not
refuse them. `compress_options_with_scratch_into` clamps `window_log` to `10..=23` (up to
8 MiB), staying single-segment up to `1 << window_log` when `content_size` is `.Some`.

<div class="ref-item" id="std-compress-zstd-SKIPPABLE_MAGIC_MAX"><a class="ref-name" href="#std-compress-zstd-SKIPPABLE_MAGIC_MAX">std.compress.zstd.SKIPPABLE_MAGIC_MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/lib.blood#L21" target="_blank" rel="noopener" title="std.compress.zstd.SKIPPABLE_MAGIC_MAX on GitHub">std/compress/zstd/lib.blood ↗</a></div>

```blood sig
pub const std.compress.zstd.SKIPPABLE_MAGIC_MAX: u64
```

Highest RFC 8878 §3.1.2 skippable-frame magic number (inclusive).

<div class="ref-item" id="std-compress-zstd-SKIPPABLE_MAGIC_MIN"><a class="ref-name" href="#std-compress-zstd-SKIPPABLE_MAGIC_MIN">std.compress.zstd.SKIPPABLE_MAGIC_MIN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/lib.blood#L19" target="_blank" rel="noopener" title="std.compress.zstd.SKIPPABLE_MAGIC_MIN on GitHub">std/compress/zstd/lib.blood ↗</a></div>

```blood sig
pub const std.compress.zstd.SKIPPABLE_MAGIC_MIN: u64
```

Lowest RFC 8878 §3.1.2 skippable-frame magic number (inclusive).


## Trait implementations

<p class="ref-impls"><code id="std-compress-deflate-Eq_for_Bits">Eq for std.compress.deflate.Bits</code> <code id="std-compress-deflate-Eq_for_Error">Eq for std.compress.deflate.Error</code> <code id="std-compress-deflate-Eq_for_InflatedInto">Eq for std.compress.deflate.InflatedInto</code> <code id="std-compress-deflate-Eq_for_InflatePrefix">Eq for std.compress.deflate.InflatePrefix</code> <code id="std-compress-deflate-Eq_for_Options">Eq for std.compress.deflate.Options</code> <code id="std-compress-deflate-Show_for_Bits">Show for std.compress.deflate.Bits</code> <code id="std-compress-deflate-Show_for_Error">Show for std.compress.deflate.Error</code> <code id="std-compress-deflate-Show_for_InflatedInto">Show for std.compress.deflate.InflatedInto</code> <code id="std-compress-deflate-Show_for_InflatePrefix">Show for std.compress.deflate.InflatePrefix</code> <code id="std-compress-deflate-Show_for_Options">Show for std.compress.deflate.Options</code> <code id="std-compress-gzip-Eq_for_Error">Eq for std.compress.gzip.Error</code> <code id="std-compress-gzip-Eq_for_Options">Eq for std.compress.gzip.Options</code> <code id="std-compress-gzip-Eq_for_Phase">Eq for std.compress.gzip.Phase</code> <code id="std-compress-gzip-Show_for_Error">Show for std.compress.gzip.Error</code> <code id="std-compress-gzip-Show_for_Options">Show for std.compress.gzip.Options</code> <code id="std-compress-gzip-Show_for_Phase">Show for std.compress.gzip.Phase</code> <code id="std-compress-zstd-Eq_for_BlockHeader">Eq for std.compress.zstd.BlockHeader</code> <code id="std-compress-zstd-Eq_for_BlockKind">Eq for std.compress.zstd.BlockKind</code> <code id="std-compress-zstd-Eq_for_DecodeOptions">Eq for std.compress.zstd.DecodeOptions</code> <code id="std-compress-zstd-Eq_for_EncodeError">Eq for std.compress.zstd.EncodeError</code> <code id="std-compress-zstd-Eq_for_EncodeOptions">Eq for std.compress.zstd.EncodeOptions</code> <code id="std-compress-zstd-Eq_for_Error">Eq for std.compress.zstd.Error</code> <code id="std-compress-zstd-Eq_for_FrameHeaderInfo">Eq for std.compress.zstd.FrameHeaderInfo</code> <code id="std-compress-zstd-Show_for_BlockHeader">Show for std.compress.zstd.BlockHeader</code> <code id="std-compress-zstd-Show_for_BlockKind">Show for std.compress.zstd.BlockKind</code> <code id="std-compress-zstd-Show_for_DecodeOptions">Show for std.compress.zstd.DecodeOptions</code> <code id="std-compress-zstd-Show_for_EncodeError">Show for std.compress.zstd.EncodeError</code> <code id="std-compress-zstd-Show_for_EncodeOptions">Show for std.compress.zstd.EncodeOptions</code> <code id="std-compress-zstd-Show_for_Error">Show for std.compress.zstd.Error</code> <code id="std-compress-zstd-Show_for_FrameHeaderInfo">Show for std.compress.zstd.FrameHeaderInfo</code></p>


## Files

| File | Items |
|---|---|
| [std/compress/deflate/encode/huff.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/encode/huff.blood) | 2 |
| [std/compress/deflate/encode/scratch.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/encode/scratch.blood) | 5 |
| [std/compress/deflate/inflate/compact.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/inflate/compact.blood) | 3 |
| [std/compress/deflate/inflate/prefix.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/inflate/prefix.blood) | 2 |
| [std/compress/deflate/inflate/tables.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/inflate/tables.blood) | 6 |
| [std/compress/deflate/lib.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/deflate/lib.blood) | 42 |
| [std/compress/gzip/huffman.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/gzip/huffman.blood) | 1 |
| [std/compress/gzip/lib.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/gzip/lib.blood) | 31 |
| [std/compress/gzip/oneshot.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/gzip/oneshot.blood) | 2 |
| [std/compress/zstd/decode.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/decode.blood) | 9 |
| [std/compress/zstd/decode/stream.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/decode/stream.blood) | 19 |
| [std/compress/zstd/encode.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/encode.blood) | 19 |
| [std/compress/zstd/lib.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/compress/zstd/lib.blood) | 31 |

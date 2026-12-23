---
title: std/compress
description: gzip, Deflate, zlib and Zstandard. 169 public items, generated from blood's own signatures and doc comments.
---

Generated with `blood map --sig --docs` from blood 0.0.19. Parameters borrow unless the signature says `mut` or `move`. Look one up offline with `blood show --docs NAME`.

| File | Items |
|---|---|
| [std/compress/deflate.blood](#std-compress-deflate-blood) | 41 |
| [std/compress/deflate/encode/huff.blood](#std-compress-deflate-encode-huff-blood) | 2 |
| [std/compress/deflate/encode/scratch.blood](#std-compress-deflate-encode-scratch-blood) | 5 |
| [std/compress/deflate/inflate/compact.blood](#std-compress-deflate-inflate-compact-blood) | 3 |
| [std/compress/deflate/inflate/prefix.blood](#std-compress-deflate-inflate-prefix-blood) | 2 |
| [std/compress/deflate/inflate/tables.blood](#std-compress-deflate-inflate-tables-blood) | 6 |
| [std/compress/gzip.blood](#std-compress-gzip-blood) | 31 |
| [std/compress/gzip/huffman.blood](#std-compress-gzip-huffman-blood) | 1 |
| [std/compress/gzip/oneshot.blood](#std-compress-gzip-oneshot-blood) | 2 |
| [std/compress/zstd.blood](#std-compress-zstd-blood) | 31 |
| [std/compress/zstd/decode.blood](#std-compress-zstd-decode-blood) | 9 |
| [std/compress/zstd/decode/stream.blood](#std-compress-zstd-decode-stream-blood) | 19 |
| [std/compress/zstd/encode.blood](#std-compress-zstd-encode-blood) | 17 |

## std/compress/deflate.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-compress-deflate-Bits"><a class="ref-name" href="#std-compress-deflate-Bits">std.compress.deflate.Bits</a></div>

```blood sig
pub struct Bits
```

<div class="ref-item" id="std-compress-deflate-Inflated"><a class="ref-name" href="#std-compress-deflate-Inflated">std.compress.deflate.Inflated</a></div>

```blood sig
pub struct Inflated
```

<div class="ref-item" id="std-compress-deflate-Options"><a class="ref-name" href="#std-compress-deflate-Options">std.compress.deflate.Options</a></div>

```blood sig
pub struct Options
```

`max_out` is a hard bound on the decoded bytes (`0` admits only an empty result).

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-compress-deflate-Error"><a class="ref-name" href="#std-compress-deflate-Error">std.compress.deflate.Error</a></div>

```blood sig
pub enum Error
```

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-compress-deflate-BLOCK"><a class="ref-name" href="#std-compress-deflate-BLOCK">std.compress.deflate.BLOCK</a></div>

```blood sig
pub const BLOCK: u64
```

Input bytes per encoder block.

<div class="ref-item" id="std-compress-deflate-CHAIN"><a class="ref-name" href="#std-compress-deflate-CHAIN">std.compress.deflate.CHAIN</a></div>

```blood sig
pub const CHAIN: u64
```

Hash-chain entries walked per position while looking for a match.

<div class="ref-item" id="std-compress-deflate-DEFAULT_MAX_BLOCKS"><a class="ref-name" href="#std-compress-deflate-DEFAULT_MAX_BLOCKS">std.compress.deflate.DEFAULT_MAX_BLOCKS</a></div>

```blood sig
pub const DEFAULT_MAX_BLOCKS: u64
```

<div class="ref-item" id="std-compress-deflate-DEFAULT_MAX_OUT"><a class="ref-name" href="#std-compress-deflate-DEFAULT_MAX_OUT">std.compress.deflate.DEFAULT_MAX_OUT</a></div>

```blood sig
pub const DEFAULT_MAX_OUT: u64
```

<div class="ref-item" id="std-compress-deflate-WINDOW"><a class="ref-name" href="#std-compress-deflate-WINDOW">std.compress.deflate.WINDOW</a></div>

```blood sig
pub const WINDOW: u64
```

RFC 1951's maximum backward distance and the encoder's LZ77 window.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-compress-deflate-adler32"><a class="ref-name" href="#std-compress-deflate-adler32">std.compress.deflate.adler32</a></div>

```blood sig
pub fn adler32(bytes: [u8]) -> u32
```

RFC 1950 Adler-32.

<div class="ref-item" id="std-compress-deflate-adler32_from"><a class="ref-name" href="#std-compress-deflate-adler32_from">std.compress.deflate.adler32_from</a></div>

```blood sig
pub fn adler32_from(adler: u32, bytes: [u8]) -> u32
```

Continues an RFC 1950 Adler-32 checksum: `adler32_from(adler32(a), b) == adler32(a ++ b)`.

<div class="ref-item" id="std-compress-deflate-deflate"><a class="ref-name" href="#std-compress-deflate-deflate">std.compress.deflate.deflate</a></div>

```blood sig
pub fn deflate(input: [u8]) -> Vec<u8>
```

Raw RFC 1951 stream at the default level (`6`).

<div class="ref-item" id="std-compress-deflate-deflate_into"><a class="ref-name" href="#std-compress-deflate-deflate_into">std.compress.deflate.deflate_into</a></div>

```blood sig
pub fn deflate_into(input: [u8], mut out: Vec<u8>)
```

Appends a raw RFC 1951 stream for `input` directly into `out` at the default level (`6`).

<div class="ref-item" id="std-compress-deflate-deflate_level"><a class="ref-name" href="#std-compress-deflate-deflate_level">std.compress.deflate.deflate_level</a></div>

```blood sig
pub fn deflate_level(input: [u8], level: u8) -> Vec<u8>
```

Raw RFC 1951 stream for `input` at compression `level` (`0..=9`; higher values clamp to `9`).

<div class="ref-item" id="std-compress-deflate-deflate_level_into"><a class="ref-name" href="#std-compress-deflate-deflate_level_into">std.compress.deflate.deflate_level_into</a></div>

```blood sig
pub fn deflate_level_into(input: [u8], level: u8, mut out: Vec<u8>)
```

Appends a raw RFC 1951 stream for `input` directly into `out` at compression `level`.

<div class="ref-item" id="std-compress-deflate-deflate_level_with_scratch_into"><a class="ref-name" href="#std-compress-deflate-deflate_level_with_scratch_into">std.compress.deflate.deflate_level_with_scratch_into</a></div>

```blood sig
pub fn deflate_level_with_scratch_into(input: [u8], level: u8, mut scratch: CompressScratch, mut out: Vec<u8>) -> u64
```

Appends a raw RFC 1951 stream for `input` to `out` at compression `level` using reusable `scratch` buffers and returns the bytes written.

<div class="ref-item" id="std-compress-deflate-deflate_with_scratch_into"><a class="ref-name" href="#std-compress-deflate-deflate_with_scratch_into">std.compress.deflate.deflate_with_scratch_into</a></div>

```blood sig
pub fn deflate_with_scratch_into(input: [u8], mut scratch: CompressScratch, mut out: Vec<u8>) -> u64
```

Appends a raw RFC 1951 stream for `input` to `out` at the default level (`6`) using reusable `scratch` buffers and returns the bytes written.

<div class="ref-item" id="std-compress-deflate-deflate_zlib"><a class="ref-name" href="#std-compress-deflate-deflate_zlib">std.compress.deflate.deflate_zlib</a></div>

```blood sig
pub fn deflate_zlib(input: [u8]) -> Vec<u8>
```

RFC 1950 zlib stream around `deflate` at the default level (`6`).

<div class="ref-item" id="std-compress-deflate-deflate_zlib_into"><a class="ref-name" href="#std-compress-deflate-deflate_zlib_into">std.compress.deflate.deflate_zlib_into</a></div>

```blood sig
pub fn deflate_zlib_into(input: [u8], mut out: Vec<u8>) -> u64
```

Appends an RFC 1950 zlib stream for `input` onto `out` at the default level (`6`) and returns the bytes written.

<div class="ref-item" id="std-compress-deflate-deflate_zlib_level"><a class="ref-name" href="#std-compress-deflate-deflate_zlib_level">std.compress.deflate.deflate_zlib_level</a></div>

```blood sig
pub fn deflate_zlib_level(input: [u8], level: u8) -> Vec<u8>
```

RFC 1950 zlib stream around `deflate_level` (`0..=9`; higher values clamp to `9`).

<div class="ref-item" id="std-compress-deflate-deflate_zlib_level_into"><a class="ref-name" href="#std-compress-deflate-deflate_zlib_level_into">std.compress.deflate.deflate_zlib_level_into</a></div>

```blood sig
pub fn deflate_zlib_level_into(input: [u8], level: u8, mut out: Vec<u8>) -> u64
```

Appends an RFC 1950 zlib stream for `input` onto `out` at compression `level` (CMF/FLG for a 32 KiB window with no preset dictionary, raw DEFLATE body, and big-endian Adler-32) and returns the bytes written.

<div class="ref-item" id="std-compress-deflate-deflate_zlib_level_with_scratch_into"><a class="ref-name" href="#std-compress-deflate-deflate_zlib_level_with_scratch_into">std.compress.deflate.deflate_zlib_level_with_scratch_into</a></div>

```blood sig
pub fn deflate_zlib_level_with_scratch_into(input: [u8], level: u8, mut scratch: CompressScratch, mut out: Vec<u8>) -> u64
```

Appends an RFC 1950 zlib stream for `input` to `out` at compression `level` using reusable `scratch` buffers and returns the bytes written.

<div class="ref-item" id="std-compress-deflate-inflate"><a class="ref-name" href="#std-compress-deflate-inflate">std.compress.deflate.inflate</a></div>

```blood sig
pub fn inflate(input: [u8], options: Options) -> Vec<u8> fails { Error }
```

Decode one raw RFC 1951 stream under `options`; trailing bytes are ignored.

<div class="ref-item" id="std-compress-deflate-inflate_consumed"><a class="ref-name" href="#std-compress-deflate-inflate_consumed">std.compress.deflate.inflate_consumed</a></div>

```blood sig
pub fn inflate_consumed(input: [u8], options: Options, max_window: u64) -> Inflated fails { Error }
```

Decode one raw RFC 1951 stream that may be followed by other bytes (a gzip trailer, the next zip entry).

<div class="ref-item" id="std-compress-deflate-inflate_consumed_into"><a class="ref-name" href="#std-compress-deflate-inflate_consumed_into">std.compress.deflate.inflate_consumed_into</a></div>

```blood sig
pub fn inflate_consumed_into(input: [u8], options: Options, max_window: u64, mut out: Vec<u8>) -> InflatedInto fails { Error }
```

Decode one raw RFC 1951 stream that may be followed by other bytes onto the end of `out`.

<div class="ref-item" id="std-compress-deflate-inflate_consumed_with_scratch_into"><a class="ref-name" href="#std-compress-deflate-inflate_consumed_with_scratch_into">std.compress.deflate.inflate_consumed_with_scratch_into</a></div>

```blood sig
pub fn inflate_consumed_with_scratch_into(input: [u8], options: Options, max_window: u64, mut scratch: InflateScratch, mut out: Vec<u8>) -> InflatedInto fails { Error }
```

Decode one raw RFC 1951 stream that may be followed by other bytes onto the end of `out`, reusing `scratch`'s decode tables.

<div class="ref-item" id="std-compress-deflate-inflate_into"><a class="ref-name" href="#std-compress-deflate-inflate_into">std.compress.deflate.inflate_into</a></div>

```blood sig
pub fn inflate_into(input: [u8], options: Options, mut out: Vec<u8>) -> u64 fails { Error }
```

Decode one raw RFC 1951 stream onto the end of `out` and return the bytes appended; trailing bytes are ignored.

<div class="ref-item" id="std-compress-deflate-inflate_into_exact"><a class="ref-name" href="#std-compress-deflate-inflate_into_exact">std.compress.deflate.inflate_into_exact</a></div>

```blood sig
pub fn inflate_into_exact(input: [u8], expected: u64, max_blocks: u64) -> Vec<u8> fails { Error }
```

Inflate one zlib stream into a single allocation of `expected` bytes.

<div class="ref-item" id="std-compress-deflate-inflate_prefix_into"><a class="ref-name" href="#std-compress-deflate-inflate_prefix_into">std.compress.deflate.inflate_prefix_into</a></div>

```blood sig
pub fn inflate_prefix_into(input: [u8], options: Options, max_window: u64, mut out: Vec<u8>) -> InflatePrefix fails { Error }
```

Decode at most `options.max_out` bytes of a raw RFC 1951 stream onto the end of `out` without a caller-owned scratch workspace (see `inflate_prefix_with_scratch_into` and `InflatePrefix`).

<div class="ref-item" id="std-compress-deflate-inflate_prefix_with_scratch_into"><a class="ref-name" href="#std-compress-deflate-inflate_prefix_with_scratch_into">std.compress.deflate.inflate_prefix_with_scratch_into</a></div>

```blood sig
pub fn inflate_prefix_with_scratch_into(input: [u8], options: Options, max_window: u64, mut scratch: InflateScratch, mut out: Vec<u8>) -> InflatePrefix fails { Error }
```

Decode at most `options.max_out` bytes of a raw RFC 1951 stream onto the end of `out`, reusing `scratch`'s compact Huffman buffers and distinguishing stream completion, reached prefix, and truncated input (see `InflatePrefix`).

<div class="ref-item" id="std-compress-deflate-inflate_raw"><a class="ref-name" href="#std-compress-deflate-inflate_raw">std.compress.deflate.inflate_raw</a></div>

```blood sig
pub fn inflate_raw(input: [u8], max_out: u64) -> Vec<u8> fails { Error }
```

Decode a raw RFC 1951 stream (a zip entry, a gzip member body) under a hard `max_out` byte cap with no artificial block-count cap (each DEFLATE block consumes at least 10 input bits).

<div class="ref-item" id="std-compress-deflate-inflate_with_scratch_into"><a class="ref-name" href="#std-compress-deflate-inflate_with_scratch_into">std.compress.deflate.inflate_with_scratch_into</a></div>

```blood sig
pub fn inflate_with_scratch_into(input: [u8], options: Options, mut scratch: InflateScratch, mut out: Vec<u8>) -> u64 fails { Error }
```

Decode one raw RFC 1951 stream onto the end of `out` using a reusable `scratch`, returning the bytes appended; trailing bytes are ignored.

<div class="ref-item" id="std-compress-deflate-inflate_zlib"><a class="ref-name" href="#std-compress-deflate-inflate_zlib">std.compress.deflate.inflate_zlib</a></div>

```blood sig
pub fn inflate_zlib(input: [u8], options: Options) -> Vec<u8> fails { Error }
```

Decode one RFC 1950 zlib stream; `options.max_out` bounds the output exactly.

<div class="ref-item" id="std-compress-deflate-inflate_zlib_consumed_into"><a class="ref-name" href="#std-compress-deflate-inflate_zlib_consumed_into">std.compress.deflate.inflate_zlib_consumed_into</a></div>

```blood sig
pub fn inflate_zlib_consumed_into(input: [u8], options: Options, mut out: Vec<u8>) -> InflatedInto fails { Error }
```

Decode one RFC 1950 zlib stream that may be followed by other bytes onto the end of `out`, returning the decoded length and total framed input length (`2 + body + 4`).

<div class="ref-item" id="std-compress-deflate-inflate_zlib_consumed_with_scratch_into"><a class="ref-name" href="#std-compress-deflate-inflate_zlib_consumed_with_scratch_into">std.compress.deflate.inflate_zlib_consumed_with_scratch_into</a></div>

```blood sig
pub fn inflate_zlib_consumed_with_scratch_into(input: [u8], options: Options, mut scratch: InflateScratch, mut out: Vec<u8>) -> InflatedInto fails { Error }
```

Decode one RFC 1950 zlib stream that may be followed by other bytes (such as concatenated packfile entries) onto the end of `out` using a reusable `scratch`.

<div class="ref-item" id="std-compress-deflate-inflate_zlib_into"><a class="ref-name" href="#std-compress-deflate-inflate_zlib_into">std.compress.deflate.inflate_zlib_into</a></div>

```blood sig
pub fn inflate_zlib_into(input: [u8], options: Options, mut out: Vec<u8>) -> u64 fails { Error }
```

Decode one RFC 1950 zlib stream onto the end of `out` and return the bytes appended.

<div class="ref-item" id="std-compress-deflate-inflate_zlib_prefix_into"><a class="ref-name" href="#std-compress-deflate-inflate_zlib_prefix_into">std.compress.deflate.inflate_zlib_prefix_into</a></div>

```blood sig
pub fn inflate_zlib_prefix_into(input: [u8], options: Options, mut out: Vec<u8>) -> InflatePrefix fails { Error }
```

Decode at most `options.max_out` bytes of an RFC 1950 zlib stream onto the end of `out` without a caller-owned scratch workspace (see `inflate_zlib_prefix_with_scratch_into` and `InflatePrefix`).

<div class="ref-item" id="std-compress-deflate-inflate_zlib_prefix_with_scratch_into"><a class="ref-name" href="#std-compress-deflate-inflate_zlib_prefix_with_scratch_into">std.compress.deflate.inflate_zlib_prefix_with_scratch_into</a></div>

```blood sig
pub fn inflate_zlib_prefix_with_scratch_into(input: [u8], options: Options, mut scratch: InflateScratch, mut out: Vec<u8>) -> InflatePrefix fails { Error }
```

Decode at most `options.max_out` bytes of an RFC 1950 zlib stream onto the end of `out` using a reusable `scratch` (see `InflatePrefix`).

<div class="ref-item" id="std-compress-deflate-inflate_zlib_with_scratch_into"><a class="ref-name" href="#std-compress-deflate-inflate_zlib_with_scratch_into">std.compress.deflate.inflate_zlib_with_scratch_into</a></div>

```blood sig
pub fn inflate_zlib_with_scratch_into(input: [u8], options: Options, mut scratch: InflateScratch, mut out: Vec<u8>) -> u64 fails { Error }
```

Decode one RFC 1950 zlib stream onto the end of `out` using a reusable `scratch`, returning the bytes appended.

<div class="ref-item" id="std-compress-deflate-Options-default"><a class="ref-name" href="#std-compress-deflate-Options-default">std.compress.deflate.Options.default</a></div>

```blood sig
pub fn Options.default() -> Options
```

<div class="ref-item" id="std-compress-deflate-stored_block_count"><a class="ref-name" href="#std-compress-deflate-stored_block_count">std.compress.deflate.stored_block_count</a></div>

```blood sig
pub fn stored_block_count(n: u64) -> u64
```

Exact number of RFC 1951 stored blocks (at most 65,535 bytes each; one empty final block when `n == 0`) emitted for `n` input bytes at level `0`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>Eq for Error</code> <code>Eq for Options</code> <code>Show for Error</code> <code>Show for Options</code></p>


## std/compress/deflate/encode/huff.blood

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-compress-deflate-CL_ORDER"><a class="ref-name" href="#std-compress-deflate-CL_ORDER">std.compress.deflate.CL_ORDER</a></div>

```blood sig
pub const CL_ORDER: [u8; 19]
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-compress-deflate-reverse_bits"><a class="ref-name" href="#std-compress-deflate-reverse_bits">std.compress.deflate.reverse_bits</a></div>

```blood sig
pub fn reverse_bits(code: u32, len: u64) -> u32
```

Reverses the low `len` bits of `code` (`len <= 16`) for LSB-first DEFLATE bit streams.


## std/compress/deflate/encode/scratch.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-compress-deflate-BitWriter"><a class="ref-name" href="#std-compress-deflate-BitWriter">std.compress.deflate.BitWriter</a></div>

```blood sig
pub struct BitWriter
```

LSB-first bit writer.

<div class="ref-item" id="std-compress-deflate-CompressScratch"><a class="ref-name" href="#std-compress-deflate-CompressScratch">std.compress.deflate.CompressScratch</a></div>

```blood sig
pub struct CompressScratch
```

Reusable compression tables and block workspace for `deflate_with_scratch_into`, `deflate_level_with_scratch_into`, and `deflate_zlib_level_with_scratch_into`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-compress-deflate-BitWriter-new"><a class="ref-name" href="#std-compress-deflate-BitWriter-new">std.compress.deflate.BitWriter.new</a></div>

```blood sig
pub fn BitWriter.new() -> BitWriter
```

<div class="ref-item" id="std-compress-deflate-CompressScratch-new"><a class="ref-name" href="#std-compress-deflate-CompressScratch-new">std.compress.deflate.CompressScratch.new</a></div>

```blood sig
pub fn CompressScratch.new() -> CompressScratch
```

Creates an empty compression scratch workspace whose internal buffers grow on demand.

<div class="ref-item" id="std-compress-deflate-CompressScratch-reset"><a class="ref-name" href="#std-compress-deflate-CompressScratch-reset">std.compress.deflate.CompressScratch.reset</a></div>

```blood sig
pub fn CompressScratch.reset(mut s: CompressScratch)
```

Invalidates cached table sentinels while retaining all allocated backing storage.


## std/compress/deflate/inflate/compact.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-compress-deflate-InflateScratch"><a class="ref-name" href="#std-compress-deflate-InflateScratch">std.compress.deflate.InflateScratch</a></div>

```blood sig
pub struct InflateScratch
```

Reusable decode tables for `inflate_with_scratch_into`, `inflate_zlib_with_scratch_into`, `inflate_consumed_with_scratch_into`, `inflate_zlib_consumed_with_scratch_into`, `inflate_prefix_with_scratch_into`, and `inflate_zlib_prefix_with_scratch_into`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-compress-deflate-InflateScratch-new"><a class="ref-name" href="#std-compress-deflate-InflateScratch-new">std.compress.deflate.InflateScratch.new</a></div>

```blood sig
pub fn InflateScratch.new() -> InflateScratch
```

Creates an empty inflate scratch workspace; its internal buffers allocate lazily on first use.

<div class="ref-item" id="std-compress-deflate-InflateScratch-reset"><a class="ref-name" href="#std-compress-deflate-InflateScratch-reset">std.compress.deflate.InflateScratch.reset</a></div>

```blood sig
pub fn InflateScratch.reset(mut s: InflateScratch)
```

Invalidates cached logical table state while keeping allocated backing buffers for reuse.


## std/compress/deflate/inflate/prefix.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-compress-deflate-InflatedInto"><a class="ref-name" href="#std-compress-deflate-InflatedInto">std.compress.deflate.InflatedInto</a></div>

```blood sig
pub struct InflatedInto
```

Byte counts returned by `inflate_consumed_into`, `inflate_consumed_with_scratch_into`, `inflate_zlib_consumed_into`, and `inflate_zlib_consumed_with_scratch_into`.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-compress-deflate-InflatePrefix"><a class="ref-name" href="#std-compress-deflate-InflatePrefix">std.compress.deflate.InflatePrefix</a></div>

```blood sig
pub enum InflatePrefix
```

Outcome of `inflate_prefix_with_scratch_into`, `inflate_prefix_into`, `inflate_zlib_prefix_with_scratch_into`, and `inflate_zlib_prefix_into`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>Eq for InflatedInto</code> <code>Eq for InflatePrefix</code> <code>Show for InflatedInto</code> <code>Show for InflatePrefix</code></p>


## std/compress/deflate/inflate/tables.blood

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-compress-deflate-Alphabet"><a class="ref-name" href="#std-compress-deflate-Alphabet">std.compress.deflate.Alphabet</a></div>

```blood sig
enum std.compress.deflate.Alphabet
```

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-compress-deflate-DIST_BASE"><a class="ref-name" href="#std-compress-deflate-DIST_BASE">std.compress.deflate.DIST_BASE</a></div>

```blood sig
pub const DIST_BASE: [u16; 30]
```

<div class="ref-item" id="std-compress-deflate-DIST_EXTRA"><a class="ref-name" href="#std-compress-deflate-DIST_EXTRA">std.compress.deflate.DIST_EXTRA</a></div>

```blood sig
pub const DIST_EXTRA: [u8; 30]
```

<div class="ref-item" id="std-compress-deflate-LENGTH_BASE"><a class="ref-name" href="#std-compress-deflate-LENGTH_BASE">std.compress.deflate.LENGTH_BASE</a></div>

```blood sig
pub const LENGTH_BASE: [u16; 29]
```

<div class="ref-item" id="std-compress-deflate-LENGTH_EXTRA"><a class="ref-name" href="#std-compress-deflate-LENGTH_EXTRA">std.compress.deflate.LENGTH_EXTRA</a></div>

```blood sig
pub const LENGTH_EXTRA: [u8; 29]
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-compress-deflate-kraft_counts"><a class="ref-name" href="#std-compress-deflate-kraft_counts">std.compress.deflate.kraft_counts</a></div>

```blood sig
fn std.compress.deflate.kraft_counts(lengths: [u8], alphabet: Alphabet) -> ([u16; 16], u32, u64) fails { Error }
```

Count non-zero code lengths (`0..=15`) and validate canonical 15-bit Kraft balance for `alphabet`.


## std/compress/gzip.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-compress-gzip-Bits"><a class="ref-name" href="#std-compress-gzip-Bits">std.compress.gzip.Bits</a></div>

```blood sig
pub struct Bits
```

LSB-first bit reader state.

<div class="ref-item" id="std-compress-gzip-Decoder"><a class="ref-name" href="#std-compress-gzip-Decoder">std.compress.gzip.Decoder</a></div>

```blood sig
pub struct Decoder
```

The streaming RFC 1952 decoder.

<div class="ref-item" id="std-compress-gzip-Options"><a class="ref-name" href="#std-compress-gzip-Options">std.compress.gzip.Options</a></div>

```blood sig
pub struct Options
```

Per-stream decompression knobs.

<div class="ref-item" id="std-compress-gzip-Reader"><a class="ref-name" href="#std-compress-gzip-Reader">std.compress.gzip.Reader</a></div>

```blood sig
pub struct Reader
```

A bounded reader over a borrowed descriptor: each next call fills the caller's buffer with at most max_step decoded bytes (64 KiB is a sensible step), reading compressed input only as the decoder needs it.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-compress-gzip-Error"><a class="ref-name" href="#std-compress-gzip-Error">std.compress.gzip.Error</a></div>

```blood sig
pub enum Error
```

Why a stream was refused; std.text.show writes the variant (e.g.

<div class="ref-item" id="std-compress-gzip-Phase"><a class="ref-name" href="#std-compress-gzip-Phase">std.compress.gzip.Phase</a></div>

```blood sig
pub enum Phase
```

The RFC 1952 header fields still to parse, then the RFC 1951 block machine and the member trailer.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-compress-gzip-DEFAULT_MAX_OUT"><a class="ref-name" href="#std-compress-gzip-DEFAULT_MAX_OUT">std.compress.gzip.DEFAULT_MAX_OUT</a></div>

```blood sig
pub const DEFAULT_MAX_OUT: u64
```

Aggregate output cap used when a caller names none (64 MiB, like std.compress.zstd).

<div class="ref-item" id="std-compress-gzip-EMIT_HIGH"><a class="ref-name" href="#std-compress-gzip-EMIT_HIGH">std.compress.gzip.EMIT_HIGH</a></div>

```blood sig
pub const EMIT_HIGH: u64
```

Pending decoded bytes that stop decoding so the window can be handed to the caller.

<div class="ref-item" id="std-compress-gzip-READ_CHUNK"><a class="ref-name" href="#std-compress-gzip-READ_CHUNK">std.compress.gzip.READ_CHUNK</a></div>

```blood sig
pub const READ_CHUNK: u64
```

Bytes one Reader read asks from its descriptor.

<div class="ref-item" id="std-compress-gzip-ROOT_BITS"><a class="ref-name" href="#std-compress-gzip-ROOT_BITS">std.compress.gzip.ROOT_BITS</a></div>

```blood sig
pub const ROOT_BITS: u64
```

Distance/Huffman root table width: one lookup covers every code of ten bits or fewer.

<div class="ref-item" id="std-compress-gzip-WINDOW"><a class="ref-name" href="#std-compress-gzip-WINDOW">std.compress.gzip.WINDOW</a></div>

```blood sig
pub const WINDOW: u64
```

RFC 1951's maximum backward distance; also the history kept during streaming.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-compress-gzip-Bits-empty"><a class="ref-name" href="#std-compress-gzip-Bits-empty">std.compress.gzip.Bits.empty</a></div>

```blood sig
pub fn Bits.empty() -> Bits
```

<div class="ref-item" id="std-compress-gzip-compress"><a class="ref-name" href="#std-compress-gzip-compress">std.compress.gzip.compress</a></div>

```blood sig
pub fn compress(input: [u8]) -> Vec<u8>
```

Encodes `input` as one RFC 1952 member at the default level (`6`): a canonical 10-byte header, an RFC 1951 DEFLATE body from `std.compress.deflate` (LZ77 plus fixed/dynamic Huffman, stored fallback), and the 8-byte `(CRC32, ISIZE)` trailer.

<div class="ref-item" id="std-compress-gzip-compress_into"><a class="ref-name" href="#std-compress-gzip-compress_into">std.compress.gzip.compress_into</a></div>

```blood sig
pub fn compress_into(input: [u8], mut out: Vec<u8>) -> u64
```

Appends one RFC 1952 member for `input` onto `out` at the default level (`6`) and returns the bytes appended.

<div class="ref-item" id="std-compress-gzip-compress_level"><a class="ref-name" href="#std-compress-gzip-compress_level">std.compress.gzip.compress_level</a></div>

```blood sig
pub fn compress_level(input: [u8], level: u8) -> Vec<u8>
```

Encodes `input` as one RFC 1952 member at compression `level` (`0..=9`; higher values clamp to `9`).

<div class="ref-item" id="std-compress-gzip-compress_level_into"><a class="ref-name" href="#std-compress-gzip-compress_level_into">std.compress.gzip.compress_level_into</a></div>

```blood sig
pub fn compress_level_into(input: [u8], level: u8, mut out: Vec<u8>) -> u64
```

Appends one RFC 1952 member for `input` onto `out` at compression `level` and returns the bytes appended: a canonical 10-byte header (`MTIME=0`, `XFL=0`, `OS=3`), an RFC 1951 DEFLATE body from `std.compress.deflate.deflate_level_into`, and the 8-byte `(CRC32, ISIZE)` trailer.

<div class="ref-item" id="std-compress-gzip-Decoder-bytes_out"><a class="ref-name" href="#std-compress-gzip-Decoder-bytes_out">std.compress.gzip.Decoder.bytes_out</a></div>

```blood sig
pub fn Decoder.bytes_out(d: Decoder) -> u64
```

Total bytes decoded so far, across every member.

<div class="ref-item" id="std-compress-gzip-Decoder-finish"><a class="ref-name" href="#std-compress-gzip-Decoder-finish">std.compress.gzip.Decoder.finish</a></div>

```blood sig
pub fn Decoder.finish(mut d: Decoder, mut out: Vec<u8>) -> u64 fails { Error }
```

Completes the stream: decodes what the staged feed still holds, emits everything staged, then refuses unless the stream ended cleanly.

<div class="ref-item" id="std-compress-gzip-Decoder-finish_bounded"><a class="ref-name" href="#std-compress-gzip-Decoder-finish_bounded">std.compress.gzip.Decoder.finish_bounded</a></div>

```blood sig
pub fn Decoder.finish_bounded(mut d: Decoder, max_step: u64, mut out: Vec<u8>) -> u64 fails { Error }
```

Emits up to `max_step` bytes (`0` means every byte) of the tail at end of input, resuming across calls, and records `is_finished` once the stream ended cleanly.

<div class="ref-item" id="std-compress-gzip-Decoder-is_finished"><a class="ref-name" href="#std-compress-gzip-Decoder-is_finished">std.compress.gzip.Decoder.is_finished</a></div>

```blood sig
pub fn Decoder.is_finished(d: Decoder) -> bool
```

True once the stream reached a clean end (every member checksummed, nothing left to decode).

<div class="ref-item" id="std-compress-gzip-Decoder-members"><a class="ref-name" href="#std-compress-gzip-Decoder-members">std.compress.gzip.Decoder.members</a></div>

```blood sig
pub fn Decoder.members(d: Decoder) -> u64
```

Complete gzip members decoded so far.

<div class="ref-item" id="std-compress-gzip-Decoder-new"><a class="ref-name" href="#std-compress-gzip-Decoder-new">std.compress.gzip.Decoder.new</a></div>

```blood sig
pub fn Decoder.new() -> Decoder
```

<div class="ref-item" id="std-compress-gzip-Decoder-push_bounded"><a class="ref-name" href="#std-compress-gzip-Decoder-push_bounded">std.compress.gzip.Decoder.push_bounded</a></div>

```blood sig
pub fn Decoder.push_bounded(mut d: Decoder, chunk: [u8], max_step_out: u64, mut out: Vec<u8>) -> (u64, u64) fails { Error }
```

Returns (input bytes taken, output bytes appended).

<div class="ref-item" id="std-compress-gzip-Decoder-staged_input"><a class="ref-name" href="#std-compress-gzip-Decoder-staged_input">std.compress.gzip.Decoder.staged_input</a></div>

```blood sig
pub fn Decoder.staged_input(d: Decoder) -> u64
```

Compressed bytes staged inside the decoder and not yet turned into output.

<div class="ref-item" id="std-compress-gzip-Decoder-with_options"><a class="ref-name" href="#std-compress-gzip-Decoder-with_options">std.compress.gzip.Decoder.with_options</a></div>

```blood sig
pub fn Decoder.with_options(opts: Options) -> Decoder
```

A decoder with explicit options; its window allocates lazily on the first decoded byte.

<div class="ref-item" id="std-compress-gzip-decompress_fd"><a class="ref-name" href="#std-compress-gzip-decompress_fd">std.compress.gzip.decompress_fd</a></div>

```blood sig
pub fn decompress_fd(move fd: std.os.BorrowedFd, max_out: u64, sink: |[u8]| -> bool) -> u64 needs { std.os.Libc } fails { std.os.Errno, Error }
```

Streams a gzip descriptor into sink in 64 KiB chunks under a hard lifetime cap (`max_out`, `std.u64.MAX` for none), never holding the output: `sink` returns false to stop early.

<div class="ref-item" id="std-compress-gzip-Options-standard"><a class="ref-name" href="#std-compress-gzip-Options-standard">std.compress.gzip.Options.standard</a></div>

```blood sig
pub fn Options.standard() -> Options
```

<div class="ref-item" id="std-compress-gzip-Reader-bytes_out"><a class="ref-name" href="#std-compress-gzip-Reader-bytes_out">std.compress.gzip.Reader.bytes_out</a></div>

```blood sig
pub fn Reader.bytes_out(r: Reader) -> u64
```

<div class="ref-item" id="std-compress-gzip-Reader-next"><a class="ref-name" href="#std-compress-gzip-Reader-next">std.compress.gzip.Reader.next</a></div>

```blood sig
pub fn Reader.next(mut r: Reader, mut out: Vec<u8>, max_step: u64) -> Option<u64> needs { std.os.Libc } fails { std.os.Errno, Error }
```

Appends up to max_step decoded bytes to out (`0` means a whole 64 KiB step) and returns how many, or .None at the end of the stream.

<div class="ref-item" id="std-compress-gzip-Reader-open"><a class="ref-name" href="#std-compress-gzip-Reader-open">std.compress.gzip.Reader.open</a></div>

```blood sig
pub fn Reader.open(move fd: std.os.BorrowedFd) -> Reader
```

<div class="ref-item" id="std-compress-gzip-Reader-with_options"><a class="ref-name" href="#std-compress-gzip-Reader-with_options">std.compress.gzip.Reader.with_options</a></div>

```blood sig
pub fn Reader.with_options(move fd: std.os.BorrowedFd, opts: Options) -> Reader
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>Eq for Bits</code> <code>Eq for Error</code> <code>Eq for Options</code> <code>Eq for Phase</code> <code>Show for Bits</code> <code>Show for Error</code> <code>Show for Options</code> <code>Show for Phase</code></p>


## std/compress/gzip/huffman.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-compress-gzip-Huffman"><a class="ref-name" href="#std-compress-gzip-Huffman">std.compress.gzip.Huffman</a></div>

```blood sig
pub struct Huffman
```

A canonical Huffman code: length counts for the bit-by-bit cold path, the symbol order those lengths imply, and a lookup table sized to the code's own longest length.


## std/compress/gzip/oneshot.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-compress-gzip-decompress"><a class="ref-name" href="#std-compress-gzip-decompress">std.compress.gzip.decompress</a></div>

```blood sig
pub fn decompress(input: [u8], max_out: u64) -> Vec<u8> fails { Error }
```

Decodes a whole gzip buffer (one member or many concatenated members).

<div class="ref-item" id="std-compress-gzip-decompress_into"><a class="ref-name" href="#std-compress-gzip-decompress_into">std.compress.gzip.decompress_into</a></div>

```blood sig
pub fn decompress_into(input: [u8], max_out: u64, mut out: Vec<u8>) -> u64 fails { Error }
```

Decodes a whole gzip buffer (one member or many concatenated members) onto the end of `out` and returns the bytes appended.


## std/compress/zstd.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-compress-zstd-BlockHeader"><a class="ref-name" href="#std-compress-zstd-BlockHeader">std.compress.zstd.BlockHeader</a></div>

```blood sig
pub struct BlockHeader
```

Decoded 3-byte RFC 8878 block header (`Last_Block`, `Block_Type`, `Block_Size`).

<div class="ref-item" id="std-compress-zstd-CompressScratch"><a class="ref-name" href="#std-compress-zstd-CompressScratch">std.compress.zstd.CompressScratch</a></div>

```blood sig
pub struct CompressScratch
```

Reusable compression tables and block workspace for `compress_with_scratch_into` and `compress_with_scratch`.

<div class="ref-item" id="std-compress-zstd-DecodeOptions"><a class="ref-name" href="#std-compress-zstd-DecodeOptions">std.compress.zstd.DecodeOptions</a></div>

```blood sig
pub struct DecodeOptions
```

Per-stream decompression knobs: the aggregate output cap (a hard bound, exactly like `decompress`'s `max_out`: pass `std.u64.MAX` for a stream whose size is already bounded elsewhere, never `0`) and the largest accepted window.

<div class="ref-item" id="std-compress-zstd-DecompressScratch"><a class="ref-name" href="#std-compress-zstd-DecompressScratch">std.compress.zstd.DecompressScratch</a></div>

```blood sig
pub struct DecompressScratch
```

Reusable decode tables and literal workspace for `decompress_with_scratch_into`.

<div class="ref-item" id="std-compress-zstd-Dict"><a class="ref-name" href="#std-compress-zstd-Dict">std.compress.zstd.Dict</a></div>

```blood sig
pub struct Dict
```

An RFC 8878 dictionary: either a formatted zstd dictionary (magic `0xEC30A437`, entropy tables, repeat offsets, content) or raw content treated as the history suffix.

<div class="ref-item" id="std-compress-zstd-EncodeOptions"><a class="ref-name" href="#std-compress-zstd-EncodeOptions">std.compress.zstd.EncodeOptions</a></div>

```blood sig
pub struct EncodeOptions
```

Per-stream compression knobs.

<div class="ref-item" id="std-compress-zstd-FrameHeaderInfo"><a class="ref-name" href="#std-compress-zstd-FrameHeaderInfo">std.compress.zstd.FrameHeaderInfo</a></div>

```blood sig
pub struct FrameHeaderInfo
```

The structural fields of an RFC 8878 standard frame header, without decoding blocks.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-compress-zstd-BlockKind"><a class="ref-name" href="#std-compress-zstd-BlockKind">std.compress.zstd.BlockKind</a></div>

```blood sig
pub enum BlockKind
```

The three non-reserved RFC 8878 §3.1.1.2.2 block types.

<div class="ref-item" id="std-compress-zstd-EncodeError"><a class="ref-name" href="#std-compress-zstd-EncodeError">std.compress.zstd.EncodeError</a></div>

```blood sig
pub enum EncodeError
```

Why an encoder refused to finish a frame: `EncodeOptions.content_size` promised a length the bytes `push` delivered did not reach, so the frame header already written would lie about the data behind it and every decoder would read the frame as `Corrupt` or `Truncated`.

<div class="ref-item" id="std-compress-zstd-Error"><a class="ref-name" href="#std-compress-zstd-Error">std.compress.zstd.Error</a></div>

```blood sig
pub enum Error
```

Why a frame was refused; `std.text.show` writes the variant (e.g.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-compress-zstd-BLOCK_MAX"><a class="ref-name" href="#std-compress-zstd-BLOCK_MAX">std.compress.zstd.BLOCK_MAX</a></div>

```blood sig
pub const BLOCK_MAX: u64
```

Maximum RFC 8878 uncompressed or compressed block size (128 KiB).

<div class="ref-item" id="std-compress-zstd-DEFAULT_MAX_OUT"><a class="ref-name" href="#std-compress-zstd-DEFAULT_MAX_OUT">std.compress.zstd.DEFAULT_MAX_OUT</a></div>

```blood sig
pub const DEFAULT_MAX_OUT: u64
```

<div class="ref-item" id="std-compress-zstd-DICT_MAGIC"><a class="ref-name" href="#std-compress-zstd-DICT_MAGIC">std.compress.zstd.DICT_MAGIC</a></div>

```blood sig
pub const DICT_MAGIC: u32
```

RFC 8878 §5 formatted dictionary magic number (little-endian).

<div class="ref-item" id="std-compress-zstd-FRAME_MAGIC"><a class="ref-name" href="#std-compress-zstd-FRAME_MAGIC">std.compress.zstd.FRAME_MAGIC</a></div>

```blood sig
pub const FRAME_MAGIC: u64
```

RFC 8878 §3.1.1 standard frame magic number (little-endian).

<div class="ref-item" id="std-compress-zstd-MAX_DECODE_WINDOW"><a class="ref-name" href="#std-compress-zstd-MAX_DECODE_WINDOW">std.compress.zstd.MAX_DECODE_WINDOW</a></div>

```blood sig
pub const MAX_DECODE_WINDOW: u64
```

Largest accepted non-single-segment decoded window size (2 GiB, `1 << MAX_DECODE_WINDOW_LOG`).

<div class="ref-item" id="std-compress-zstd-MAX_DECODE_WINDOW_LOG"><a class="ref-name" href="#std-compress-zstd-MAX_DECODE_WINDOW_LOG">std.compress.zstd.MAX_DECODE_WINDOW_LOG</a></div>

```blood sig
pub const MAX_DECODE_WINDOW_LOG: u64
```

Largest accepted RFC 8878 window exponent (matches `zstd`'s `ZSTD_WINDOWLOG_MAX`).

<div class="ref-item" id="std-compress-zstd-MIN_WINDOW_LOG"><a class="ref-name" href="#std-compress-zstd-MIN_WINDOW_LOG">std.compress.zstd.MIN_WINDOW_LOG</a></div>

```blood sig
pub const MIN_WINDOW_LOG: u64
```

Smallest RFC 8878 window exponent (1 KiB).

<div class="ref-item" id="std-compress-zstd-SKIPPABLE_MAGIC_MAX"><a class="ref-name" href="#std-compress-zstd-SKIPPABLE_MAGIC_MAX">std.compress.zstd.SKIPPABLE_MAGIC_MAX</a></div>

```blood sig
pub const SKIPPABLE_MAGIC_MAX: u64
```

Highest RFC 8878 §3.1.2 skippable-frame magic number (inclusive).

<div class="ref-item" id="std-compress-zstd-SKIPPABLE_MAGIC_MIN"><a class="ref-name" href="#std-compress-zstd-SKIPPABLE_MAGIC_MIN">std.compress.zstd.SKIPPABLE_MAGIC_MIN</a></div>

```blood sig
pub const SKIPPABLE_MAGIC_MIN: u64
```

Lowest RFC 8878 §3.1.2 skippable-frame magic number (inclusive).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-compress-zstd-BlockHeader-wire_len"><a class="ref-name" href="#std-compress-zstd-BlockHeader-wire_len">std.compress.zstd.BlockHeader.wire_len</a></div>

```blood sig
pub fn BlockHeader.wire_len(h: BlockHeader) -> u64
```

Wire payload bytes following this block header (`1` for RLE, `size` otherwise).

<div class="ref-item" id="std-compress-zstd-CompressScratch-new"><a class="ref-name" href="#std-compress-zstd-CompressScratch-new">std.compress.zstd.CompressScratch.new</a></div>

```blood sig
pub fn CompressScratch.new() -> CompressScratch
```

Creates an empty compression scratch workspace; its internal buffers grow on demand.

<div class="ref-item" id="std-compress-zstd-DecodeOptions-standard"><a class="ref-name" href="#std-compress-zstd-DecodeOptions-standard">std.compress.zstd.DecodeOptions.standard</a></div>

```blood sig
pub fn DecodeOptions.standard() -> DecodeOptions
```

The default cap (`DEFAULT_MAX_OUT`) and an 8 MiB window ceiling.

<div class="ref-item" id="std-compress-zstd-DecodeOptions-strict_window"><a class="ref-name" href="#std-compress-zstd-DecodeOptions-strict_window">std.compress.zstd.DecodeOptions.strict_window</a></div>

```blood sig
pub fn DecodeOptions.strict_window(max_out: u64, max_window: u64) -> DecodeOptions
```

Strict options that fail a frame whose declared window exceeds `max_window` instead of clamping its history window silently.

<div class="ref-item" id="std-compress-zstd-DecompressScratch-new"><a class="ref-name" href="#std-compress-zstd-DecompressScratch-new">std.compress.zstd.DecompressScratch.new</a></div>

```blood sig
pub fn DecompressScratch.new() -> DecompressScratch
```

Creates an empty scratch workspace; its internal buffers grow on demand on the first frame.

<div class="ref-item" id="std-compress-zstd-Dict-content"><a class="ref-name" href="#std-compress-zstd-Dict-content">std.compress.zstd.Dict.content</a></div>

```blood sig
pub fn Dict.content(d: view Dict) -> [u8] from { d }
```

The content suffix of `d` as a view; the raw dictionary bytes stay alive in `d.raw`.

<div class="ref-item" id="std-compress-zstd-Dict-id"><a class="ref-name" href="#std-compress-zstd-Dict-id">std.compress.zstd.Dict.id</a></div>

```blood sig
pub fn Dict.id(d: Dict) -> u32
```

The RFC 8878 Dictionary_ID of `d`, or `0` when it has none (raw content or a formatted dictionary whose Dictionary_ID is 0).

<div class="ref-item" id="std-compress-zstd-Dict-parse"><a class="ref-name" href="#std-compress-zstd-Dict-parse">std.compress.zstd.Dict.parse</a></div>

```blood sig
pub fn Dict.parse(raw: [u8]) -> Dict fails { Error }
```

Parses a formatted RFC 8878 §5 dictionary or wraps `raw` as raw-content dictionary.

<div class="ref-item" id="std-compress-zstd-Dict-raw_content"><a class="ref-name" href="#std-compress-zstd-Dict-raw_content">std.compress.zstd.Dict.raw_content</a></div>

```blood sig
pub fn Dict.raw_content(content: [u8]) -> Dict
```

A raw-content dictionary: `content` is copied as the past history suffix and frames carry Dictionary_ID `0`, repeat offsets `[1, 4, 8]`, and no preloaded entropy tables.

<div class="ref-item" id="std-compress-zstd-EncodeOptions-small"><a class="ref-name" href="#std-compress-zstd-EncodeOptions-small">std.compress.zstd.EncodeOptions.small</a></div>

```blood sig
pub fn EncodeOptions.small() -> EncodeOptions
```

A 4 KiB window for small payloads, where history heavier than the data buys nothing.

<div class="ref-item" id="std-compress-zstd-EncodeOptions-standard"><a class="ref-name" href="#std-compress-zstd-EncodeOptions-standard">std.compress.zstd.EncodeOptions.standard</a></div>

```blood sig
pub fn EncodeOptions.standard() -> EncodeOptions
```

The default 128 KiB window with a per-frame content checksum.

<div class="ref-item" id="std-compress-zstd-is_skippable_magic"><a class="ref-name" href="#std-compress-zstd-is_skippable_magic">std.compress.zstd.is_skippable_magic</a></div>

```blood sig
pub fn is_skippable_magic(magic: u64) -> bool
```

Reports whether `magic` falls in the RFC 8878 §3.1.2 skippable-frame range.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>Eq for BlockHeader</code> <code>Eq for BlockKind</code> <code>Eq for DecodeOptions</code> <code>Eq for EncodeError</code> <code>Eq for EncodeOptions</code> <code>Eq for Error</code> <code>Eq for FrameHeaderInfo</code> <code>Show for BlockHeader</code> <code>Show for BlockKind</code> <code>Show for DecodeOptions</code> <code>Show for EncodeError</code> <code>Show for EncodeOptions</code> <code>Show for Error</code> <code>Show for FrameHeaderInfo</code></p>


## std/compress/zstd/decode.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-compress-zstd-decompress"><a class="ref-name" href="#std-compress-zstd-decompress">std.compress.zstd.decompress</a></div>

```blood sig
pub fn decompress(input: [u8], max_out: u64) -> Vec<u8> fails { Error }
```

<div class="ref-item" id="std-compress-zstd-decompress_into"><a class="ref-name" href="#std-compress-zstd-decompress_into">std.compress.zstd.decompress_into</a></div>

```blood sig
pub fn decompress_into(input: [u8], max_out: u64, mut out: Vec<u8>) -> u64 fails { Error }
```

Decodes onto the end of `out` and returns the bytes appended; `max_out` bounds only the bytes this call appends.

<div class="ref-item" id="std-compress-zstd-decompress_with_dict"><a class="ref-name" href="#std-compress-zstd-decompress_with_dict">std.compress.zstd.decompress_with_dict</a></div>

```blood sig
pub fn decompress_with_dict(input: [u8], dict: Dict, max_out: u64) -> Vec<u8> fails { Error }
```

Decodes standard and skippable frames using `dict` as past history and preloaded entropy tables.

<div class="ref-item" id="std-compress-zstd-decompress_with_scratch_into"><a class="ref-name" href="#std-compress-zstd-decompress_with_scratch_into">std.compress.zstd.decompress_with_scratch_into</a></div>

```blood sig
pub fn decompress_with_scratch_into(input: [u8], max_out: u64, mut scratch: DecompressScratch, mut out: Vec<u8>) -> u64 fails { Error }
```

Decodes onto the end of `out` using `scratch` for reusable Huffman, FSE and literal buffers, returning the bytes appended; `max_out` bounds only the bytes this call appends (`0` admits only an empty result).

<div class="ref-item" id="std-compress-zstd-frame_header_len"><a class="ref-name" href="#std-compress-zstd-frame_header_len">std.compress.zstd.frame_header_len</a></div>

```blood sig
pub fn frame_header_len(descriptor: u8) -> u64 fails { Error }
```

Total standard-frame header length implied by `descriptor` (`2..=14`, counting from the descriptor byte and excluding the 4-byte magic).

<div class="ref-item" id="std-compress-zstd-inspect_frame_header"><a class="ref-name" href="#std-compress-zstd-inspect_frame_header">std.compress.zstd.inspect_frame_header</a></div>

```blood sig
pub fn inspect_frame_header(input: [u8]) -> FrameHeaderInfo fails { Error }
```

Reads the structural fields of the first standard frame header without decoding any block.

<div class="ref-item" id="std-compress-zstd-parse_block_header"><a class="ref-name" href="#std-compress-zstd-parse_block_header">std.compress.zstd.parse_block_header</a></div>

```blood sig
pub fn parse_block_header(input: [u8], block_limit: u64) -> BlockHeader fails { Error }
```

Decodes a 3-byte RFC 8878 block header from the start of `input`, rejecting truncation, reserved block type `3`, and `size > block_limit`.

<div class="ref-item" id="std-compress-zstd-parse_frame_descriptor"><a class="ref-name" href="#std-compress-zstd-parse_frame_descriptor">std.compress.zstd.parse_frame_descriptor</a></div>

```blood sig
pub fn parse_frame_descriptor(input: [u8]) -> FrameHeaderInfo fails { Error }
```

Parses a standard frame header starting at its descriptor byte (without the 4-byte magic).

<div class="ref-item" id="std-compress-zstd-scan_frame"><a class="ref-name" href="#std-compress-zstd-scan_frame">std.compress.zstd.scan_frame</a></div>

```blood sig
pub fn scan_frame(input: [u8]) -> (FrameHeaderInfo, u64) fails { Error }
```

Walks one complete RFC 8878 standard frame starting at byte 0 of `input` (magic, header, block headers and payloads, and optional 4-byte content checksum) without decompressing blocks or verifying the checksum.


## std/compress/zstd/decode/stream.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-compress-zstd-Decoder"><a class="ref-name" href="#std-compress-zstd-Decoder">std.compress.zstd.Decoder</a></div>

```blood sig
pub struct Decoder
```

Streaming RFC 8878 decoder: accepts arbitrary chunk splits (including 1-byte and empty chunks), never pre-allocates from an untrusted window or content size, bounds live window memory by `<= 2 * min(declared_window, max_window) + 128 KiB`, and bounds output by `DecodeOptions.max_out` while bounding back-references by `min(window, DecodeOptions.max_window)`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-compress-zstd-Decoder-bytes_out"><a class="ref-name" href="#std-compress-zstd-Decoder-bytes_out">std.compress.zstd.Decoder.bytes_out</a></div>

```blood sig
pub fn Decoder.bytes_out(d: Decoder) -> u64
```

Total bytes decoded so far.

<div class="ref-item" id="std-compress-zstd-Decoder-consume_pending"><a class="ref-name" href="#std-compress-zstd-Decoder-consume_pending">std.compress.zstd.Decoder.consume_pending</a></div>

```blood sig
pub fn Decoder.consume_pending(mut d: Decoder, n: u64) -> u64 fails { Error }
```

Marks `n` staged output bytes from `Decoder.pending` as consumed, updating the frame checksum and total output counter and advancing frame/block state once the staged block drains.

<div class="ref-item" id="std-compress-zstd-Decoder-drain_with"><a class="ref-name" href="#std-compress-zstd-Decoder-drain_with">std.compress.zstd.Decoder.drain_with</a></div>

```blood sig
pub fn Decoder.drain_with(mut d: Decoder, chunk: [u8], max_step_out: u64, sink: |[u8]| -> () from { sink }) -> (u64, u64) fails { Error }
```

Feeds `chunk` while lending at most `max_step_out` decoded bytes (`0` means no step cap) in place from the bounded window to `sink`, avoiding an intermediate `Vec<u8>` copy.

<div class="ref-item" id="std-compress-zstd-Decoder-finish"><a class="ref-name" href="#std-compress-zstd-Decoder-finish">std.compress.zstd.Decoder.finish</a></div>

```blood sig
pub fn Decoder.finish(move d: Decoder, mut out: Vec<u8>) -> u64 fails { Error }
```

Completes the stream: emits any staged step output to `out`, then fails `Truncated` unless the decoder stops between frames having seen at least one.

<div class="ref-item" id="std-compress-zstd-Decoder-finish_reuse"><a class="ref-name" href="#std-compress-zstd-Decoder-finish_reuse">std.compress.zstd.Decoder.finish_reuse</a></div>

```blood sig
pub fn Decoder.finish_reuse(mut d: Decoder, mut out: Vec<u8>) -> u64 fails { Error }
```

Completes the stream without consuming `d` so the caller can invoke `Decoder.reset` and reuse its window and entropy buffers.

<div class="ref-item" id="std-compress-zstd-Decoder-finish_with"><a class="ref-name" href="#std-compress-zstd-Decoder-finish_with">std.compress.zstd.Decoder.finish_with</a></div>

```blood sig
pub fn Decoder.finish_with(move d: Decoder, sink: |[u8]| -> () from { sink }) -> u64 fails { Error }
```

Completes the stream without materializing an intermediate `Vec<u8>`, lending any remaining staged output directly from `d.win` to `sink`.

<div class="ref-item" id="std-compress-zstd-Decoder-finish_with_reuse"><a class="ref-name" href="#std-compress-zstd-Decoder-finish_with_reuse">std.compress.zstd.Decoder.finish_with_reuse</a></div>

```blood sig
pub fn Decoder.finish_with_reuse(mut d: Decoder, sink: |[u8]| -> () from { sink }) -> u64 fails { Error }
```

Completes the stream without consuming `d` or materializing an intermediate `Vec<u8>`, lending any remaining staged output directly from `d.win` to `sink`.

<div class="ref-item" id="std-compress-zstd-Decoder-frames"><a class="ref-name" href="#std-compress-zstd-Decoder-frames">std.compress.zstd.Decoder.frames</a></div>

```blood sig
pub fn Decoder.frames(d: Decoder) -> u64
```

Complete standard frames decoded so far.

<div class="ref-item" id="std-compress-zstd-Decoder-new"><a class="ref-name" href="#std-compress-zstd-Decoder-new">std.compress.zstd.Decoder.new</a></div>

```blood sig
pub fn Decoder.new() -> Decoder
```

A streaming decoder with `DecodeOptions.standard()`.

<div class="ref-item" id="std-compress-zstd-Decoder-pending"><a class="ref-name" href="#std-compress-zstd-Decoder-pending">std.compress.zstd.Decoder.pending</a></div>

```blood sig
pub fn Decoder.pending(d: view Decoder, max_len: u64) -> [u8] from { d }
```

Returns up to `max_len` staged output bytes (`0` means all staged bytes) directly from the decoder's internal sliding window without copying.

<div class="ref-item" id="std-compress-zstd-Decoder-push"><a class="ref-name" href="#std-compress-zstd-Decoder-push">std.compress.zstd.Decoder.push</a></div>

```blood sig
pub fn Decoder.push(mut d: Decoder, chunk: [u8], mut out: Vec<u8>) fails { Error }
```

Feeds the next chunk (any size, including empty), appending every byte that becomes decodable.

<div class="ref-item" id="std-compress-zstd-Decoder-push_bounded"><a class="ref-name" href="#std-compress-zstd-Decoder-push_bounded">std.compress.zstd.Decoder.push_bounded</a></div>

```blood sig
pub fn Decoder.push_bounded(mut d: Decoder, chunk: [u8], max_step_out: u64, mut out: Vec<u8>) -> (u64, u64) fails { Error }
```

Feeds `chunk` while appending at most `max_step_out` decoded bytes to `out` (`0` means no step cap, unlike `max_out`) and returns `(consumed, produced)`.

<div class="ref-item" id="std-compress-zstd-Decoder-reset"><a class="ref-name" href="#std-compress-zstd-Decoder-reset">std.compress.zstd.Decoder.reset</a></div>

```blood sig
pub fn Decoder.reset(mut d: Decoder)
```

Clears stream state for a fresh stream while reusing the allocated window, header, body and frame-table buffers, keeping options and any dictionary configuration with zero reallocation.

<div class="ref-item" id="std-compress-zstd-Decoder-step"><a class="ref-name" href="#std-compress-zstd-Decoder-step">std.compress.zstd.Decoder.step</a></div>

```blood sig
pub fn Decoder.step(mut d: Decoder, chunk: [u8]) -> u64 fails { Error }
```

Advances the decoder over `chunk` until either staged output bytes are ready in `Decoder.pending` (`d.emit_from < d.emit_to`) or all of `chunk` has been consumed, returning the number of input bytes consumed from `chunk`.

<div class="ref-item" id="std-compress-zstd-Decoder-take_pending"><a class="ref-name" href="#std-compress-zstd-Decoder-take_pending">std.compress.zstd.Decoder.take_pending</a></div>

```blood sig
pub fn Decoder.take_pending(mut d: Decoder, max_len: u64) -> [u8] from { d } fails { Error }
```

Drains up to `max_len` staged output bytes (`0` means all staged bytes) in place, updating the frame checksum and output total, advancing block/frame end state, and returning a zero-copy view directly into the decoder's sliding window (valid until the next `Decoder.step` call).

<div class="ref-item" id="std-compress-zstd-Decoder-window_slides"><a class="ref-name" href="#std-compress-zstd-Decoder-window_slides">std.compress.zstd.Decoder.window_slides</a></div>

```blood sig
pub fn Decoder.window_slides(d: Decoder) -> u64
```

Number of window-compaction slides performed so far (amortized <= 1 per `eff_window` bytes).

<div class="ref-item" id="std-compress-zstd-Decoder-with_dict"><a class="ref-name" href="#std-compress-zstd-Decoder-with_dict">std.compress.zstd.Decoder.with_dict</a></div>

```blood sig
pub fn Decoder.with_dict(opts: DecodeOptions, dict: Dict) -> Decoder
```

A streaming decoder that preloads `dict` history, entropy tables and repeat offsets at the start of every matching frame, rejecting a nonzero Dictionary_ID that differs from `dict.id()`.

<div class="ref-item" id="std-compress-zstd-Decoder-with_options"><a class="ref-name" href="#std-compress-zstd-Decoder-with_options">std.compress.zstd.Decoder.with_options</a></div>

```blood sig
pub fn Decoder.with_options(opts: DecodeOptions) -> Decoder
```

A streaming decoder with explicit options; no window or output buffer is allocated eagerly.


## std/compress/zstd/encode.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-compress-zstd-Encoder"><a class="ref-name" href="#std-compress-zstd-Encoder">std.compress.zstd.Encoder</a></div>

```blood sig
pub struct Encoder
```

Streaming RFC 8878 frame encoder with constant bounded memory (`window + max(window, 2 * block_max)` bytes of history plus scratch), LZ77 matches across retained history, and an optional content checksum.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-compress-zstd-compress"><a class="ref-name" href="#std-compress-zstd-compress">std.compress.zstd.compress</a></div>

```blood sig
pub fn compress(input: [u8]) -> Vec<u8>
```

<div class="ref-item" id="std-compress-zstd-compress_into"><a class="ref-name" href="#std-compress-zstd-compress_into">std.compress.zstd.compress_into</a></div>

```blood sig
pub fn compress_into(input: [u8], mut out: Vec<u8>) -> u64
```

Appends the compressed frame for `input` to `out` and returns the bytes appended.

<div class="ref-item" id="std-compress-zstd-compress_with_dict"><a class="ref-name" href="#std-compress-zstd-compress_with_dict">std.compress.zstd.compress_with_dict</a></div>

```blood sig
pub fn compress_with_dict(input: [u8], dict: Dict) -> Vec<u8>
```

Compresses `input` as one checksummed frame using `dict` as past history and preloaded-state seed, recording the input length as Frame_Content_Size.

<div class="ref-item" id="std-compress-zstd-compress_with_dict_options"><a class="ref-name" href="#std-compress-zstd-compress_with_dict_options">std.compress.zstd.compress_with_dict_options</a></div>

```blood sig
pub fn compress_with_dict_options(input: [u8], dict: Dict, opts: EncodeOptions) -> Vec<u8>
```

Compresses `input` as one frame with `dict` history and explicit options.

<div class="ref-item" id="std-compress-zstd-compress_with_scratch"><a class="ref-name" href="#std-compress-zstd-compress_with_scratch">std.compress.zstd.compress_with_scratch</a></div>

```blood sig
pub fn compress_with_scratch(input: [u8], mut scratch: CompressScratch) -> Vec<u8>
```

Compresses `input` into a newly allocated `Vec<u8>` using reusable `scratch` buffers.

<div class="ref-item" id="std-compress-zstd-compress_with_scratch_into"><a class="ref-name" href="#std-compress-zstd-compress_with_scratch_into">std.compress.zstd.compress_with_scratch_into</a></div>

```blood sig
pub fn compress_with_scratch_into(input: [u8], mut scratch: CompressScratch, mut out: Vec<u8>) -> u64
```

Appends the compressed frame for `input` to `out` using reusable `scratch` buffers and returns the bytes appended.

<div class="ref-item" id="std-compress-zstd-Encoder-bytes_in"><a class="ref-name" href="#std-compress-zstd-Encoder-bytes_in">std.compress.zstd.Encoder.bytes_in</a></div>

```blood sig
pub fn Encoder.bytes_in(e: Encoder) -> u64
```

Total bytes accepted by `push` since construction.

<div class="ref-item" id="std-compress-zstd-Encoder-finish"><a class="ref-name" href="#std-compress-zstd-Encoder-finish">std.compress.zstd.Encoder.finish</a></div>

```blood sig
pub fn Encoder.finish(move e: Encoder, mut out: Vec<u8>) fails { EncodeError }
```

Writes the final block and optional checksum, consuming `e`.

<div class="ref-item" id="std-compress-zstd-Encoder-finish_reuse"><a class="ref-name" href="#std-compress-zstd-Encoder-finish_reuse">std.compress.zstd.Encoder.finish_reuse</a></div>

```blood sig
pub fn Encoder.finish_reuse(mut e: Encoder, mut out: Vec<u8>) fails { EncodeError }
```

Writes the frame header if needed, the remaining bytes as the last block (a valid empty raw block when nothing is pending), and the 4-byte content checksum when enabled, without consuming `e`.

<div class="ref-item" id="std-compress-zstd-Encoder-flush"><a class="ref-name" href="#std-compress-zstd-Encoder-flush">std.compress.zstd.Encoder.flush</a></div>

```blood sig
pub fn Encoder.flush(mut e: Encoder, mut out: Vec<u8>)
```

Closes the current block early (as `.More`, never `.Last`) so its bytes leave the encoder now.

<div class="ref-item" id="std-compress-zstd-Encoder-new"><a class="ref-name" href="#std-compress-zstd-Encoder-new">std.compress.zstd.Encoder.new</a></div>

```blood sig
pub fn Encoder.new() -> Encoder
```

A streaming encoder with `EncodeOptions.standard()`.

<div class="ref-item" id="std-compress-zstd-Encoder-push"><a class="ref-name" href="#std-compress-zstd-Encoder-push">std.compress.zstd.Encoder.push</a></div>

```blood sig
pub fn Encoder.push(mut e: Encoder, chunk: [u8], mut out: Vec<u8>)
```

Absorbs `chunk`, emitting a non-last block each time `block_max` pending bytes accumulate.

<div class="ref-item" id="std-compress-zstd-Encoder-reset"><a class="ref-name" href="#std-compress-zstd-Encoder-reset">std.compress.zstd.Encoder.reset</a></div>

```blood sig
pub fn Encoder.reset(mut e: Encoder)
```

Clears stream state for a fresh frame while reusing the allocated window, chain and scratch buffers, keeping options and any dictionary prefix in place with zero reallocation.

<div class="ref-item" id="std-compress-zstd-Encoder-with_dict"><a class="ref-name" href="#std-compress-zstd-Encoder-with_dict">std.compress.zstd.Encoder.with_dict</a></div>

```blood sig
pub fn Encoder.with_dict(opts: EncodeOptions, dict: Dict) -> Encoder
```

A streaming encoder that seeds its LZ77 history with `dict` content, emits the dictionary's Dictionary_ID when nonzero, and starts repeat offsets at the dictionary's values.

<div class="ref-item" id="std-compress-zstd-Encoder-with_options"><a class="ref-name" href="#std-compress-zstd-Encoder-with_options">std.compress.zstd.Encoder.with_options</a></div>

```blood sig
pub fn Encoder.with_options(opts: EncodeOptions) -> Encoder
```

A streaming encoder whose window is clamped to `10..=23` so every declared window is valid.

<div class="ref-item" id="std-compress-zstd-write_frame_header"><a class="ref-name" href="#std-compress-zstd-write_frame_header">std.compress.zstd.write_frame_header</a></div>

```blood sig
pub fn write_frame_header(opts: EncodeOptions, dict_id: u32, compact: bool, mut out: Vec<u8>)
```

Appends an RFC 8878 standard frame header (4-byte magic, descriptor, optional window descriptor, shortest `Dictionary_ID`, and optional `Frame_Content_Size`) to `out`.


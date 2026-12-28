---
title: xz
description: Early. XZ and LZMA2. 21 public items.
---

```sh
blood pkg add xz
```

This page has the README from [pkg/xz](https://github.com/anomalyco/blood/tree/v0.0.26/pkg/xz) at v0.0.26, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Pure-Blood, zero-`unsafe` XZ stream codec with no capabilities and no FFI.

## Decoder

```blood show
let bytes: Vec<u8> = xz.decompress(input, max_out)?
```

- `decompress(input: [u8], max_out: u64) -> Vec<u8> fails { Error }` — one-shot decode; `max_out` is a hard cap on decoded bytes appended (`0` admits only empty output). Default caps: `DEFAULT_MAX_OUT = 64 MiB`, `DEFAULT_MAX_DICT = 64 MiB`, `DEFAULT_MAX_BLOCKS = 65_536`.
- `decompress_with(input, options: Options) -> Vec<u8> fails { Error }` — explicit `max_out`, `max_dict`, `max_blocks`.
- `decompress_into(input, options: Options, mut out: Vec<u8>) -> u64 fails { Error }` — appends to `out` and returns bytes appended; `max_out` bounds only the new bytes, and `out` is restored to its prior length on error.
- `Options.default()` — default limits above.

Decoding is in-memory and bounded: memory is proportional to decoded output plus a fixed LZMA probability model, and no allocation is made from declared sizes. History for LZMA matches lives in the output buffer, so `max_dict` is a policy cap on the filter's declared LZMA2 dictionary size; `xz -9` (64 MiB dictionary) fits the default.

### Supported XZ subset

- Stream header/footer magic, flags, header CRC32, footer CRC32, Backward Size, index CRC32, and footer/header stream-flag agreement.
- Single or concatenated XZ streams with optional four-byte-aligned zero stream padding between/after streams; trailing garbage and misaligned padding fail `TrailingData`.
- Multi-block streams and multi-record indexes: block header CRC32, optional compressed/uncompressed sizes, zero padding, index record validation `unpadded_size = header + compressed + check`, LZMA2 filter `0x21` with property validation (dictionary property 0..40, `lc + lp <= 4`, `pb <= 4`), and block bounds.
- LZMA2 stored chunks (`0x01` dictionary reset, `0x02` continuation) and LZMA compressed chunks (all reset modes 0..3, new/continued state, probabilities, and dictionary history, multiple chunks per block), with distance/dictionary/output bounds and strict range-coder completion.
- Integrity checks: `None` (0), `CRC32` (1), `CRC64` (4, CRC-64/XZ), and `SHA-256` (10).

Refused explicitly with named `Error` variants: unknown check IDs (`UnsupportedCheck`), filter chains with anything other than one LZMA2 filter such as Delta or BCJ (`UnsupportedFilter`), dictionary caps (`DictionaryTooLarge`), output caps (`OutputTooLarge`), block caps (`TooManyBlocks`), declared/actual size mismatches (`SizeMismatch`), index/footer agreement (`IndexMismatch`, `FooterMismatch`), header/block/index/footer CRCs, block/buffer truncation (`Truncated`), malformed framing/VLIs (`Malformed`), corrupt LZMA2 streams (`Corrupt`), integrity mismatches (`ChecksumMismatch`), bad magic (`BadMagic`, `BadFooterMagic`), and trailing bytes/padding (`TrailingData`).

Not supported: streaming decode (input must be in memory), building filter chains (Delta/BCJ), XZ streams larger than the caller's limits, or LZMA1 (`.lzma`) containers.

## Encoder

```blood show
let archive: Vec<u8> = xz.compress(input)
let archive_crc32: Vec<u8> = xz.compress_with(input, xz.EncodeOptions { check: xz.Check.Crc32 })
```

`compress` / `compress_with(input, options: EncodeOptions)` emit valid XZ streams with real LZMA2 compression and stored fallback. All four checks are available via `EncodeOptions.check` (default `CRC64`), in a single block with index, footer, and block padding.

Encoder subset and bounds:
- Fixed LZMA properties `lc=3, lp=0, pb=2` (props byte `0x5d`) and XZ block dictionary property `0x0c` (256 KiB), matching the `xz -0` dictionary window.
- Input is split into 128 KiB chunks with dictionary continuity: a compressed first chunk uses reset mode 3, following compressed chunks keep state, probabilities, and dictionary with reset mode 0 (a stored chunk forces the next compressed chunk to reset state/properties with mode 2 while keeping the dictionary). Range coding reuses the decoder's probability model and offsets.
- Symbols are literals (normal and matched), new matches, long rep-distance matches (`rep0`..`rep3`), and short 1-byte `rep0` matches. The bounded match finder uses a 4-byte hash chain (depth 14 over a 131072-slot head table) plus a 32768-slot 3-byte head table for short matches, a 256 KiB dictionary window, 8-byte word match comparison, cost-guided match selection, and one-step lazy parsing for new matches (up to 32 bytes, lookahead chain depth 2).
- Inputs of 1–8 bytes emit stored chunks directly without allocating match-finder tables (a first compressed chunk needs at least 11 bytes). Larger inputs emit a chunk stored whenever its compressed form is not smaller or exceeds LZMA2's 64 KiB compressed-chunk cap, so incompressible data expands only by XZ framing (about 68 bytes for 100 KB), while repeated text and patterned binaries shrink substantially.
- Bounded and deterministic: greedy/lazy parsing only (no optimal parser), fixed window/chunk/chain limits, no allocations from untrusted size claims. Every output stream is standard XZ and is verified with XZ Utils `xz -t` and `xz -dc`.

## Checks and helpers

`crc64`, `crc64_from` (takes a seeded finalized CRC-64/XZ and input bytes, returns the finalized CRC-64/XZ, so `crc64(d) == crc64_from(0, d)`), `crc32`, `Check.{size,id}`, `lzma2_dict_size`, and `lzma2_dict_prop` are exported.

## Tests

`pkg/xz/xz_tests.blood` embeds real XZ Utils 5.8.4 fixtures: empty and stored streams, CRC64/CRC32/None/SHA-256, compressed LZMA2, multi-chunk state continuation over 3 MB output, 3-block indexes, non-default `lc=0, lp=2, pb=1`, malformed/truncated/limit cases, encoder compression/fallback roundtrips across chunk boundaries and checks, dictionary-continuity and rep-distance/reset-after-stored-chunk tests, and a byte truncation plus single-bit-flip sweep. External verification also covered 70 KiB–3 MB raw/compressed/mixed streams, 46-block files, all checks, and `xz -t` / `xz -dc` on encoder output for repeated text, prose, binary runs, patterned/mixed data, chunk-boundary sizes, and random fallback.

```sh
blood check pkg/xz/
blood test pkg/xz/
blood lint pkg/xz/
```

## API

Generated with `blood map` and `blood show` from blood 0.0.26. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="xz-EncodeOptions"><a class="ref-name" href="#xz-EncodeOptions">xz.EncodeOptions</a><a class="ref-of" href="#of-xz-EncodeOptions">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/xz/xz/encode.blood#L12" target="_blank" rel="noopener" title="xz.EncodeOptions on GitHub">pkg/xz/xz/encode.blood ↗</a></div>

```blood sig
pub struct xz.EncodeOptions { check: Check }
```

Options for the XZ encoder.

<div class="ref-members" id="of-xz-EncodeOptions">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="xz-EncodeOptions-default" data-of="xz.EncodeOptions"><a class="ref-name" href="#xz-EncodeOptions-default">xz.EncodeOptions.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/xz/xz/encode.blood#L16" target="_blank" rel="noopener" title="xz.EncodeOptions.default on GitHub">pkg/xz/xz/encode.blood ↗</a></div>

```blood sig
pub fn xz.EncodeOptions.default() -> EncodeOptions
```

</div>

<div class="ref-item" id="xz-Options"><a class="ref-name" href="#xz-Options">xz.Options</a><a class="ref-of" href="#of-xz-Options">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/xz/xz.blood#L12" target="_blank" rel="noopener" title="xz.Options on GitHub">pkg/xz/xz.blood ↗</a></div>

```blood sig
pub struct xz.Options { max_out: u64, max_dict: u64, max_blocks: u64 }
```

Hard limits and policy caps for decoding one call.

- `max_out: u64`: Hard cap on decoded bytes appended by this call (`0` admits only empty output).
- `max_dict: u64`: Hard cap on an LZMA2 dictionary size declared by a block filter.
- `max_blocks: u64`: Hard cap on blocks across all streams in this call.

<div class="ref-members" id="of-xz-Options">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="xz-Options-default" data-of="xz.Options"><a class="ref-name" href="#xz-Options-default">xz.Options.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/xz/xz.blood#L21" target="_blank" rel="noopener" title="xz.Options.default on GitHub">pkg/xz/xz.blood ↗</a></div>

```blood sig
pub fn xz.Options.default() -> Options
```

</div>


## Enums

<div class="ref-item" id="xz-Check"><a class="ref-name" href="#xz-Check">xz.Check</a><a class="ref-of" href="#of-xz-Check">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/xz/xz/check.blood#L15" target="_blank" rel="noopener" title="xz.Check on GitHub">pkg/xz/xz/check.blood ↗</a></div>

```blood sig
pub enum xz.Check { None, Crc32, Crc64, Sha256 }
```

XZ integrity check type selected by the stream flags.

<div class="ref-members" id="of-xz-Check">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="xz-Check-id" data-of="xz.Check"><a class="ref-name" href="#xz-Check-id">xz.Check.id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/xz/xz/check.blood#L31" target="_blank" rel="noopener" title="xz.Check.id on GitHub">pkg/xz/xz/check.blood ↗</a></div>

```blood sig
pub fn xz.Check.id(check: Check) -> u8
```

<div class="ref-item" id="xz-Check-size" data-of="xz.Check"><a class="ref-name" href="#xz-Check-size">xz.Check.size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/xz/xz/check.blood#L22" target="_blank" rel="noopener" title="xz.Check.size on GitHub">pkg/xz/xz/check.blood ↗</a></div>

```blood sig
pub fn xz.Check.size(check: Check) -> u64
```

</div>

<div class="ref-item" id="xz-Error"><a class="ref-name" href="#xz-Error">xz.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/xz/xz/check.blood#L42" target="_blank" rel="noopener" title="xz.Error on GitHub">pkg/xz/xz/check.blood ↗</a></div>

```blood sig
pub enum xz.Error { Truncated, BadMagic, BadFooterMagic, UnsupportedCheck, UnsupportedFilter, HeaderChecksumMismatch, BlockHeaderChecksumMismatch, IndexChecksumMismatch, FooterChecksumMismatch, Malformed, Corrupt, DictionaryTooLarge, OutputTooLarge, TooManyBlocks, SizeMismatch, IndexMismatch, FooterMismatch, ChecksumMismatch, TrailingData }
```

Why an XZ stream was refused.


## Functions

<div class="ref-item" id="xz-compress"><a class="ref-name" href="#xz-compress">xz.compress</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/xz/xz/encode.blood#L19" target="_blank" rel="noopener" title="xz.compress on GitHub">pkg/xz/xz/encode.blood ↗</a></div>

```blood sig
pub fn xz.compress(input: [u8]) -> Vec<u8>
```

Encode `input` as an XZ stream with the default CRC64 check.

<div class="ref-item" id="xz-compress_with"><a class="ref-name" href="#xz-compress_with">xz.compress_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/xz/xz/encode.blood#L25" target="_blank" rel="noopener" title="xz.compress_with on GitHub">pkg/xz/xz/encode.blood ↗</a></div>

```blood sig
pub fn xz.compress_with(input: [u8], options: EncodeOptions) -> Vec<u8>
```

Encode `input` as an XZ stream with LZMA2 chunks and the selected integrity check; falls back
to stored chunks when the compressed candidate is not smaller.

<div class="ref-item" id="xz-crc32"><a class="ref-name" href="#xz-crc32">xz.crc32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/xz/xz/check.blood#L130" target="_blank" rel="noopener" title="xz.crc32 on GitHub">pkg/xz/xz/check.blood ↗</a></div>

```blood sig
pub fn xz.crc32(data: [u8]) -> u32
```

<div class="ref-item" id="xz-crc64"><a class="ref-name" href="#xz-crc64">xz.crc64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/xz/xz/check.blood#L126" target="_blank" rel="noopener" title="xz.crc64 on GitHub">pkg/xz/xz/check.blood ↗</a></div>

```blood sig
pub fn xz.crc64(data: [u8]) -> u64
```

CRC-64/XZ of `data`.

<div class="ref-item" id="xz-crc64_from"><a class="ref-name" href="#xz-crc64_from">xz.crc64_from</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/xz/xz/check.blood#L101" target="_blank" rel="noopener" title="xz.crc64_from on GitHub">pkg/xz/xz/check.blood ↗</a></div>

```blood sig
pub fn xz.crc64_from(crc: u64, data: [u8]) -> u64
```

Continues a finalized CRC-64/XZ over `data` from `crc` (`crc64(d) == crc64_from(0u64, d)`).

<div class="ref-item" id="xz-decompress"><a class="ref-name" href="#xz-decompress">xz.decompress</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/xz/xz.blood#L34" target="_blank" rel="noopener" title="xz.decompress on GitHub">pkg/xz/xz.blood ↗</a></div>

```blood sig
pub fn xz.decompress(input: [u8], max_out: u64) -> Vec<u8> fails { Error }
```

Decode one XZ stream (or concatenated XZ streams) with a hard `max_out` byte cap.
`max_out` bounds only the bytes appended by this call (`0` admits only empty output).

<div class="ref-item" id="xz-decompress_into"><a class="ref-name" href="#xz-decompress_into">xz.decompress_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/xz/xz.blood#L47" target="_blank" rel="noopener" title="xz.decompress_into on GitHub">pkg/xz/xz.blood ↗</a></div>

```blood sig
pub fn xz.decompress_into(input: [u8], options: Options, mut out: Vec<u8>) -> u64 fails { Error }
```

Decode one XZ stream (or concatenated streams) onto the end of `out`, returning bytes appended.
On failure `out` is restored to its prior contents.

<div class="ref-item" id="xz-decompress_with"><a class="ref-name" href="#xz-decompress_with">xz.decompress_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/xz/xz.blood#L39" target="_blank" rel="noopener" title="xz.decompress_with on GitHub">pkg/xz/xz.blood ↗</a></div>

```blood sig
pub fn xz.decompress_with(input: [u8], options: Options) -> Vec<u8> fails { Error }
```

Decode one XZ stream (or concatenated streams) with explicit limits.

<div class="ref-item" id="xz-lzma2_dict_prop"><a class="ref-name" href="#xz-lzma2_dict_prop">xz.lzma2_dict_prop</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/xz/xz/lzma2.blood#L39" target="_blank" rel="noopener" title="xz.lzma2_dict_prop on GitHub">pkg/xz/xz/lzma2.blood ↗</a></div>

```blood sig
pub fn xz.lzma2_dict_prop(dict_size: u64) -> u8 fails { Error }
```

Dictionary property byte for a supported dictionary size (power-of-two/1.5x form).

<div class="ref-item" id="xz-lzma2_dict_size"><a class="ref-name" href="#xz-lzma2_dict_size">xz.lzma2_dict_size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/xz/xz/lzma2.blood#L30" target="_blank" rel="noopener" title="xz.lzma2_dict_size on GitHub">pkg/xz/xz/lzma2.blood ↗</a></div>

```blood sig
pub fn xz.lzma2_dict_size(prop: u8) -> u64 fails { Error }
```

Decoded dictionary size from the one-byte LZMA2 filter property.


## Constants

<div class="ref-item" id="xz-DEFAULT_MAX_BLOCKS"><a class="ref-name" href="#xz-DEFAULT_MAX_BLOCKS">xz.DEFAULT_MAX_BLOCKS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/xz/xz/check.blood#L11" target="_blank" rel="noopener" title="xz.DEFAULT_MAX_BLOCKS on GitHub">pkg/xz/xz/check.blood ↗</a></div>

```blood sig
pub const xz.DEFAULT_MAX_BLOCKS: u64
```

Default hard cap on the number of blocks in one call.

<div class="ref-item" id="xz-DEFAULT_MAX_DICT"><a class="ref-name" href="#xz-DEFAULT_MAX_DICT">xz.DEFAULT_MAX_DICT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/xz/xz/check.blood#L8" target="_blank" rel="noopener" title="xz.DEFAULT_MAX_DICT on GitHub">pkg/xz/xz/check.blood ↗</a></div>

```blood sig
pub const xz.DEFAULT_MAX_DICT: u64
```

Default hard cap on an XZ LZMA2 dictionary size (64 MiB; `xz -9` uses 64 MiB, default 8 MiB).

<div class="ref-item" id="xz-DEFAULT_MAX_OUT"><a class="ref-name" href="#xz-DEFAULT_MAX_OUT">xz.DEFAULT_MAX_OUT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/xz/xz/check.blood#L5" target="_blank" rel="noopener" title="xz.DEFAULT_MAX_OUT on GitHub">pkg/xz/xz/check.blood ↗</a></div>

```blood sig
pub const xz.DEFAULT_MAX_OUT: u64
```

Default hard cap on decoded bytes (64 MiB), matching `std.compress` and `pkg/brotli`.


## Trait implementations

<p class="ref-impls"><code id="xz-Eq_for_Check">Eq for xz.Check</code> <code id="xz-Eq_for_EncodeOptions">Eq for xz.EncodeOptions</code> <code id="xz-Eq_for_Error">Eq for xz.Error</code> <code id="xz-Eq_for_Options">Eq for xz.Options</code> <code id="xz-Show_for_Check">Show for xz.Check</code> <code id="xz-Show_for_EncodeOptions">Show for xz.EncodeOptions</code> <code id="xz-Show_for_Error">Show for xz.Error</code> <code id="xz-Show_for_Options">Show for xz.Options</code></p>


## Files

| File | Items |
|---|---|
| [pkg/xz/xz.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/xz/xz.blood) | 5 |
| [pkg/xz/xz/check.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/xz/xz/check.blood) | 10 |
| [pkg/xz/xz/encode.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/xz/xz/encode.blood) | 4 |
| [pkg/xz/xz/lzma2.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/xz/xz/lzma2.blood) | 2 |

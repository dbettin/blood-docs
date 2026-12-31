---
title: xz
description: Early. XZ and LZMA2. 77 public items.
---

```sh
blood pkg add xz
```

This page has the README from [pkg/xz](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/xz) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Pure-Blood, zero-`unsafe` XZ stream codec with no capabilities (`caps: []`) and no FFI.

## Decoder

```blood show
let bytes: Vec<u8> = xz.decompress(input, max_out)?
let decoded: xz.Decoded = xz.decompress_consumed(input, xz.Options { max_out: 16_777_216u64 })?
```

- `decompress(input: [u8], max_out: u64) -> Vec<u8> fails { Error }` — one-shot decode; `max_out` is a hard cap on decoded bytes appended (`0` admits only empty output).
- `decompress_with(input, options: Options) -> Vec<u8> fails { Error }` — explicit limits and policies.
- `decompress_into(input, options: Options, mut out: Vec<u8>) -> u64 fails { Error }` — appends to `out` and returns bytes appended; `max_out` bounds only the new bytes, and `out` is restored to its prior length on error.
- `decompress_consumed(input, options: Options = Options {}) -> Decoded fails { Error }` — one-shot decode returning `bytes`, `consumed` input bytes, and the first `unsupported_check` warning.
- `decompress_consumed_into(input, mut out: Vec<u8>, options: Options = Options {}) -> DecodedInto fails { Error }` — appends to `out` and returns `written`, `consumed`, and `unsupported_check`; `out` is restored on error.
- `Options.default()` — default options below.

`Options` defaults (hard caps and policies): `max_out = DEFAULT_MAX_OUT` (64 MiB, `0` admits only empty output), `max_dict = DEFAULT_MAX_DICT` (64 MiB), `max_blocks = DEFAULT_MAX_BLOCKS` (65,536), `max_memusage: Option<u64> = .None` (unlimited per-block decoder memory: base + LZMA2 fixed/dictionary + Delta/BCJ overhead), `single_stream = false` (stop after the first stream and ignore trailing bytes), and `check_policy: CheckPolicy = .Verify`.

`CheckPolicy` selects integrity-check handling: `.Verify` (default) verifies supported checks and fails `UnsupportedCheck` on unsupported check IDs; `.AllowUnsupported` verifies supported checks and decodes unsupported check IDs unverified, reporting the first ID in `unsupported_check`; `.Ignore` skips payload check verification for supported and unsupported check IDs, like `xz --ignore-check`, while stream header, block-header, index, and footer checks still apply and no warning is reported.

Decoding is in-memory and bounded: memory is proportional to decoded output plus LZMA2 probability state and filter history, and no allocation is made from declared sizes. History for LZMA matches lives in the output buffer, so `max_dict` is a policy cap on the filter's declared LZMA2 dictionary size; `xz -9` (64 MiB dictionary) fits the default.

### Supported XZ subset

- Stream header/footer magic, flags, header CRC32, footer CRC32, Backward Size, index CRC32, and footer/header stream-flag agreement.
- Single or concatenated XZ streams with optional four-byte-aligned zero stream padding between/after streams; trailing garbage and misaligned padding fail `TrailingData` unless `single_stream` stops at the first stream.
- Multi-block streams and multi-record indexes: block header CRC32, optional compressed/uncompressed sizes (nonzero declared Compressed Size is validated immediately after its VLI), reserved block flags/padding rejected as `UnsupportedFilter`, index record validation `unpadded_size = header + compressed + check`, and block bounds.
- Filter chains of 1..4 filters: a final LZMA2 filter (`0x21`, property 0..40) preceded by optional Delta (`0x03`, distance 1..256) and BCJ (x86, PowerPC, IA64, ARM, ARMThumb, SPARC, ARM64, RISC-V with aligned start offsets) filters. Invalid properties, unknown filters, misaligned starts, or bad chain order fail `UnsupportedFilter`. Stored and compressed LZMA2 chunks (reset modes 0..3) use bounded history; after LZMA2 decoding, Delta/BCJ filters are reversed in chain order before payload check verification.
- Integrity checks: `None` (0), `CRC32` (1), `CRC64` (4, CRC-64/XZ), and `SHA-256` (10). Unsupported check IDs fail `UnsupportedCheck` under `CheckPolicy.Verify`; `CheckPolicy.AllowUnsupported` and `CheckPolicy.Ignore` admit them as described above.

Refused explicitly with named `Error` variants: unknown check IDs (`UnsupportedCheck`), unsupported filters/options/reserved flags/padding (`UnsupportedFilter`), dictionary or memory caps (`DictionaryTooLarge`), output caps (`OutputTooLarge`), block caps (`TooManyBlocks`), declared/actual size mismatches (`SizeMismatch`), index/footer agreement (`IndexMismatch`, `FooterMismatch`), header/block/index/footer CRCs, block/buffer truncation (`Truncated`), malformed framing/VLIs (`Malformed`), corrupt LZMA2 streams (`Corrupt`), integrity mismatches (`ChecksumMismatch`), bad magic (`BadMagic`, `BadFooterMagic`), and trailing bytes/padding (`TrailingData`).

### Incremental decode

```blood show
let dec: xz.StreamDecoder = xz.StreamDecoder.new(xz.Options {})
let n: u64 = xz.StreamDecoder.feed(mut dec, fragment, mut out)?
let summary: xz.StreamDecoder.Summary = xz.StreamDecoder.finish(move dec)?
let consumed: u64 = summary.consumed
let warnings: xz.UnsupportedWarnings = summary.unsupported_warnings
```

`StreamDecoder` validates the XZ framing, indexes, footers, checks, and filter chains across arbitrary input fragments, appending newly decoded bytes to `out`. `feed(mut d, input, mut out) -> u64` returns bytes appended and may be called with any fragment size; drained output grows geometrically bounded by one maximum 2 MiB LZMA2 chunk. `is_finished(d)` becomes true once a `single_stream` decoder reaches its first stream end (`feed` then returns 0 without consuming trailing bytes until finish). Strict failures are terminal: a failed `feed` marks the decoder failed and restores `out` to its entry length. Trailing non-magic bytes after a complete stream and padding fail immediately as `TrailingData` across fragments; a mismatching partial next-stream header fails `TrailingData`, matching magic with `Truncated`, and misaligned padding `TrailingData` (matching one-shot `xz.blood`). The `feed` verb matches `Transform.feed`; `finish(move d) -> StreamDecoder.Summary fails { Error }` consumes the decoder like `Transform.finish`, emits no bytes (filter tails flush at each block's end marker), validates complete streams and padding, and returns `Summary { consumed, unsupported_warnings }`. Read `consumed(d)` or `unsupported_warnings(d)` before calling finish when they are needed on failure. `Options` selects limits and `check_policy`, `max_memusage`, and `single_stream`. Probability state is retained per block; decoded work grows on demand through `lzma_ensure_cap_limited`, bounded by decoded bytes, the block output budget and declared size, dictionary plus trim slack, and one chunk or stored append, so no allocation is made from declared sizes. Equal blocks reuse bounded retained work capacity up to twice the useful cap or dictionary size without resizing or copying history.

### Raw LZMA1 and LZMA2 decoding

```blood show
let raw1: Vec<u8> = xz.decode_lzma1_raw(input, xz.Lzma1Options {})?
let raw2: Vec<u8> = xz.decode_lzma2_raw(input, xz.Lzma2Options { dict_size: 4096u64 })?
let res: xz.DecodeResult = xz.decode_lzma2_raw_into(input, mut out, xz.Lzma2Options { single_stream: true })?
```

`decode_lzma1_raw` / `decode_lzma1_raw_into` decode raw LZMA1 streams with `Lzma1Options` (`max_out`, `max_dict`, `dict_size`, `lc`/`lp`/`pb`, `uncompressed_size: Option<u64> = .None`, `single_stream`); `.None` requires an end-of-payload marker, while `.Some(size)` accepts the marker as optional after exactly `size` bytes (LZMA1EXT semantics). `decode_lzma2_raw` / `decode_lzma2_raw_into` decode raw LZMA2 streams with `Lzma2Options` (`max_out`, `max_dict`, `dict_size`, `single_stream`). Both `_into` forms append to `out` (options last), restore `out` on error, and return `DecodeResult { consumed, written }`. Trailing input fails `TrailingData` unless `single_stream` is set. Invalid option property combinations (`lc + lp > 4` or `pb > 4`) fail `Malformed`. Dictionary caps are checked after liblzma's 4096-byte minimum and 16-byte rounding, so `dict_size = 4095` requires `max_dict >= 4096`; the LZMA2 dictionary sentinel `0xffff_ffff` and near-`u64.MAX` values are kept unrounded to avoid overflow. The range decoder rejects an initial code of 0xffff_ffff, and direct-bit `code >= range` fails `Corrupt` before shifting or reading and after the loop, while raw LZMA1 reports exhausted input as `Truncated` and LZMA2 chunks map it to `Corrupt`.

Not supported: legacy `.lzma`/`lzip` containers (raw LZMA1/LZMA2 streams are available), streaming encode, XZ encoding with prefix filters, or XZ streams larger than the caller's limits.

## Encoder

```blood show
let archive: Vec<u8> = xz.compress(input)
let archive_crc32: Vec<u8> = xz.compress_with(input, xz.EncodeOptions { check: xz.Check.Crc32 })
```

`compress` / `compress_with(input, options: EncodeOptions)` emit valid XZ streams with real LZMA2 compression and stored fallback. All four checks are available via `EncodeOptions.check` (default `CRC64`), in a single block with index, footer, and block padding. They use XZ Utils 5.8.4 preset 0 (256 KiB dictionary, HC3 match finder, fast mode, nice length 128, `lc=3, lp=0, pb=2`), matching the previous 256 KiB dictionary window and speed tier. `LzmaOptions {}` itself defaults to preset 6 (8 MiB dictionary, BT4 match finder, normal mode, nice length 64) for raw encoding calls.

```blood show
let opts: xz.LzmaOptions = xz.preset(6u64)?
let fast: xz.LzmaOptions = xz.preset(3u64, .Extreme)?
let raw: Vec<u8> = xz.encode_lzma2_raw(input, opts)?
let raw1: Vec<u8> = xz.encode_lzma1_raw(input, opts)?
let alone: Vec<u8> = xz.encode_lzma_alone(input, opts)?
```

- `preset(level: u64, mode: PresetMode = .Normal)` returns the XZ Utils 5.8.4 preset table for levels `0..9`; `PresetMode.Extreme` selects the `0e..9e` variants. `LzmaOptions` defaults to preset 6 and fields are `dict_size` (4 KiB..1.5 GiB), `lc`/`lp`/`pb` (`0..4`, `lc + lp <= 4`), `nice_len` (`2..273`), `depth: Option<u32>` (`.None` selects the automatic XZ Utils depth for `match_finder` and `nice_len`; `.Some(1..=4294967295)` sets an explicit depth), `mode: LzmaMode` (`Fast`/`Normal`), and `match_finder: MatchFinder` (`Hc3`, `Hc4`, `Bt2`, `Bt3`, `Bt4`). Invalid fields and presets fail `LzmaOptions.Error` (`InvalidPreset`, `InvalidDictionary`, `InvalidLc`, `InvalidLp`, `InvalidPb`, `InvalidLcLpSum`, `InvalidNiceLen`, `InvalidDepth`; `.Some(0)` is invalid); `LzmaOptions.validate` checks the ranges.
- `encode_lzma2_raw`, `encode_lzma1_raw` (with end-of-payload marker), and `encode_lzma_alone` (13-byte unknown-size header plus LZMA1 end marker) accept `options: LzmaOptions = LzmaOptions {}` (preset 6 defaults); inputs above 4,294,967,295 bytes fail `LzmaOptions.Error.InputTooLarge`.
- The encoder uses adaptive LZMA2 chunks with dictionary/state/probability continuity, stored-run coalescing, and stored fallback when compression is not smaller. Inputs of 1–8 bytes and inputs above 4 GiB in `compress` emit stored chunks directly; all other inputs use the configured match finder and parser.
- Symbols are literals (normal and matched), new matches, long rep-distance matches (`rep0`..`rep3`), and short 1-byte `rep0` matches. Fast mode uses bounded greedy/lazy parsing with a one-position read-only lookahead cache; normal mode uses a bounded optimal parser. No allocations depend on untrusted size claims, and every output stream is standard XZ verified with XZ Utils `xz -t` and `xz -dc`.

## Checks and helpers

`crc64`, `crc64_from` (takes a seeded finalized CRC-64/XZ and input bytes, returns the finalized CRC-64/XZ, so `crc64(d) == crc64_from(0, d)`), `crc32`, `Check.{size,id,name_for_id,size_for_id}`, `lzma2_dict_size`, and `lzma2_dict_prop` are exported.

## Tests

`pkg/xz/xz_tests.blood` embeds real XZ Utils 5.8.4 fixtures: empty and stored streams, CRC64/CRC32/None/SHA-256, compressed LZMA2, multi-chunk state continuation over 3 MB output, 3-block indexes, non-default `lc=0, lp=2, pb=1`, malformed/truncated/limit/option cases, encoder compression/fallback roundtrips across chunk boundaries and checks, dictionary-continuity and rep-distance/reset-after-stored-chunk tests, and a byte truncation plus single-bit-flip sweep. `pkg/xz/preset_tests.blood` covers the preset table, option validation, dictionary rounding, and raw LZMA2/LZMA1/LZMA_Alone roundtrips across presets, match finders, contexts, dictionary sizes, and adaptive chunking. `pkg/xz/filters_tests.blood` covers Delta/BCJ transforms, streaming boundaries, properties, chain validation, and native xz 5.8.4 filter-chain archive decoding (Delta plus all eight BCJ filters, multi-block chains, max_memusage boundaries, unsupported check warnings, single-stream, and rollback). `pkg/xz/lzma2_tests.blood` covers LZMA match-copy spans, raw LZMA1/LZMA2 decode (EOS, known size, properties, limits, single-stream, trailing), `LzmaDecoderState` reset/trim/work bounds, Copy struct size budgets, and batched range direct bits. `pkg/xz/stream_tests.blood` covers the strict incremental `StreamDecoder`: all checks, native filtered streams, stored chunks, drained output, concatenation/padding, single_stream, check policies and warnings, limits, finish and terminal failure semantics, truncation/mutation errors, work growth bounds and reuse, and strict trailing classification.

```sh
blood check pkg/xz/
blood test pkg/xz/
blood lint pkg/xz/
```

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="xz-Decoded"><a class="ref-name" href="#xz-Decoded">xz.Decoded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz.blood#L61" target="_blank" rel="noopener" title="xz.Decoded on GitHub">pkg/xz/xz.blood ↗</a></div>

```blood sig
pub struct xz.Decoded { bytes: std.Vec<u8>, consumed: u64, unsupported_check: std.Option<u8> }
```

One-shot decoded bytes plus input bytes consumed and the first unsupported check warning.

<div class="ref-item" id="xz-DecodedInto"><a class="ref-name" href="#xz-DecodedInto">xz.DecodedInto</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz.blood#L54" target="_blank" rel="noopener" title="xz.DecodedInto on GitHub">pkg/xz/xz.blood ↗</a></div>

```blood sig
pub struct xz.DecodedInto { written: u64, consumed: u64, unsupported_check: std.Option<u8> }
```

Result of decoding onto an existing output buffer: bytes written, input bytes consumed, and
the first unsupported check ID encountered with `check_policy = .AllowUnsupported`.

<div class="ref-item" id="xz-DecodeResult"><a class="ref-name" href="#xz-DecodeResult">xz.DecodeResult</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/lzma2.blood#L152" target="_blank" rel="noopener" title="xz.DecodeResult on GitHub">pkg/xz/xz/lzma2.blood ↗</a></div>

```blood sig
pub struct xz.DecodeResult { consumed: u64, written: u64 }
```

Result of one raw LZMA decode call: bytes consumed from the input and bytes appended to
the output buffer.

- `consumed: u64`: Bytes of input consumed by this call (end of the decoded stream).
- `written: u64`: Bytes appended to the caller's output buffer by this call.

<div class="ref-item" id="xz-EncodeOptions"><a class="ref-name" href="#xz-EncodeOptions">xz.EncodeOptions</a><a class="ref-of" href="#of-xz-EncodeOptions">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/encode.blood#L13" target="_blank" rel="noopener" title="xz.EncodeOptions on GitHub">pkg/xz/xz/encode.blood ↗</a></div>

```blood sig
pub struct xz.EncodeOptions { check: Check }
```

Options for the XZ encoder.

<div class="ref-members" id="of-xz-EncodeOptions">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="xz-EncodeOptions-default" data-of="xz.EncodeOptions"><a class="ref-name" href="#xz-EncodeOptions-default">xz.EncodeOptions.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/encode.blood#L17" target="_blank" rel="noopener" title="xz.EncodeOptions.default on GitHub">pkg/xz/xz/encode.blood ↗</a></div>

```blood sig
pub fn xz.EncodeOptions.default() -> EncodeOptions
```

</div>

<div class="ref-item" id="xz-Lzma1Options"><a class="ref-name" href="#xz-Lzma1Options">xz.Lzma1Options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/lzma2.blood#L161" target="_blank" rel="noopener" title="xz.Lzma1Options on GitHub">pkg/xz/xz/lzma2.blood ↗</a></div>

```blood sig
pub struct xz.Lzma1Options { max_out: u64, max_dict: u64, dict_size: u64, lc: u8, lp: u8, pb: u8, uncompressed_size: std.Option<u64>, single_stream: bool }
```

Safe limits and stream policy for raw LZMA1 decoding.

- `max_out: u64`: Hard cap on decoded bytes appended by this call (0 admits only empty output).
- `max_dict: u64`: Hard cap on the effective (rounded) dictionary size used for distance validation.
- `dict_size: u64`: Dictionary size in bytes (0 is invalid; checked after 4096-byte minimum and 16-byte rounding against max_dict).
- `uncompressed_size: std.Option<u64>`: Known uncompressed size; `.None` requires an end-of-payload marker.
- `single_stream: bool`: If true, stop after one stream and ignore trailing input; consumed reports its end.

<div class="ref-item" id="xz-Lzma2Options"><a class="ref-name" href="#xz-Lzma2Options">xz.Lzma2Options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/lzma2.blood#L180" target="_blank" rel="noopener" title="xz.Lzma2Options on GitHub">pkg/xz/xz/lzma2.blood ↗</a></div>

```blood sig
pub struct xz.Lzma2Options { max_out: u64, max_dict: u64, dict_size: u64, single_stream: bool }
```

Safe limits and stream policy for raw LZMA2 decoding.

- `max_out: u64`: Hard cap on decoded bytes appended by this call (0 admits only empty output).
- `max_dict: u64`: Hard cap on the effective (rounded) dictionary size.
- `dict_size: u64`: Dictionary size in bytes supplied externally for the raw LZMA2 stream (0 is invalid; checked after 4096-byte minimum and 16-byte rounding against max_dict).
- `single_stream: bool`: If true, stop after the LZMA2 end marker and ignore trailing input.

<div class="ref-item" id="xz-LzmaOptions"><a class="ref-name" href="#xz-LzmaOptions">xz.LzmaOptions</a><a class="ref-of" href="#of-xz-LzmaOptions">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/preset.blood#L46" target="_blank" rel="noopener" title="xz.LzmaOptions on GitHub">pkg/xz/xz/preset.blood ↗</a></div>

```blood sig
pub struct xz.LzmaOptions { dict_size: u64, lc: u64, lp: u64, pb: u64, nice_len: u64, depth: std.Option<u32>, mode: LzmaMode, match_finder: MatchFinder }
```

Configurable LZMA1/LZMA2 encoder options; defaults are XZ Utils 5.8.4 preset 6.

- `dict_size: u64`: Dictionary size in bytes (4096..1610612736).
- `lc: u64`: Literal context bits (0..4; lc + lp <= 4).
- `lp: u64`: Literal position bits (0..4; lc + lp <= 4).
- `pb: u64`: Position bits (0..4).
- `nice_len: u64`: Nice match length (2..273).
- `depth: std.Option<u32>`: Explicit search depth (1..=4294967295); .None selects the XZ Utils automatic depth for match_finder and nice_len.
- `mode: LzmaMode`: Fast or normal parsing mode.
- `match_finder: MatchFinder`: Match finder kind.

<div class="ref-members" id="of-xz-LzmaOptions">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="xz-LzmaOptions-validate" data-of="xz.LzmaOptions"><a class="ref-name" href="#xz-LzmaOptions-validate">xz.LzmaOptions.validate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/preset.blood#L67" target="_blank" rel="noopener" title="xz.LzmaOptions.validate on GitHub">pkg/xz/xz/preset.blood ↗</a></div>

```blood sig
pub fn xz.LzmaOptions.validate(options: LzmaOptions) -> () fails { LzmaOptions.Error }
```

Validate every option field in the same ranges XZ Utils 5.8.4 enforces.

</div>

<div class="ref-item" id="xz-Options"><a class="ref-name" href="#xz-Options">xz.Options</a><a class="ref-of" href="#of-xz-Options">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz.blood#L34" target="_blank" rel="noopener" title="xz.Options on GitHub">pkg/xz/xz.blood ↗</a></div>

```blood sig
pub struct xz.Options { max_out: u64, max_dict: u64, max_blocks: u64, max_memusage: std.Option<u64>, single_stream: bool, check_policy: CheckPolicy }
```

Hard limits and policy caps for decoding one call.

- `max_out: u64`: Hard cap on decoded bytes appended by this call (`0` admits only empty output).
- `max_dict: u64`: Hard cap on an LZMA2 dictionary size declared by a block filter.
- `max_blocks: u64`: Hard cap on blocks across all streams in this call.
- `max_memusage: std.Option<u64>`: Hard cap on per-block decoder memory usage (base + LZMA2 fixed/dictionary + Delta/BCJ overhead).
- `single_stream: bool`: Decode only the first XZ stream and ignore trailing input bytes, like `xz --single-stream`.
- `check_policy: CheckPolicy`: Integrity check policy; defaults to verifying supported checks and failing unsupported IDs.

<div class="ref-members" id="of-xz-Options">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="xz-Options-default" data-of="xz.Options"><a class="ref-name" href="#xz-Options-default">xz.Options.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz.blood#L49" target="_blank" rel="noopener" title="xz.Options.default on GitHub">pkg/xz/xz.blood ↗</a></div>

```blood sig
pub fn xz.Options.default() -> Options
```

</div>

<div class="ref-item" id="xz-StreamDecoder"><a class="ref-name" href="#xz-StreamDecoder">xz.StreamDecoder</a><a class="ref-of" href="#of-xz-StreamDecoder">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/stream.blood#L58" target="_blank" rel="noopener" title="xz.StreamDecoder on GitHub">pkg/xz/xz/stream.blood ↗</a></div>

```blood sig
pub struct xz.StreamDecoder
```

Incremental XZ stream decoder. Construct with Options limits and policy, feed arbitrary
input fragments with feed, draining the bytes appended to out after each call, and call
finish once at EOF. Strict decode: trailing mismatches fail immediately, a failed call
marks the decoder terminally failed, and every failing feed restores out to its prior
length. Limits are lifetime limits for this decoder.

<div class="ref-members" id="of-xz-StreamDecoder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="xz-StreamDecoder-consumed" data-of="xz.StreamDecoder"><a class="ref-name" href="#xz-StreamDecoder-consumed">xz.StreamDecoder.consumed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/stream.blood#L212" target="_blank" rel="noopener" title="xz.StreamDecoder.consumed on GitHub">pkg/xz/xz/stream.blood ↗</a></div>

```blood sig
pub fn xz.StreamDecoder.consumed(d: StreamDecoder) -> u64
```

Total input bytes consumed monotonically by the parser so far (never decreases across
calls; for single_stream, stops at the end of the first stream). Framing and successfully
decoded compressed payloads count when committed; a failed compressed chunk counts only its
committed framing. Stored payload bytes count as they are consumed.

<div class="ref-item" id="xz-StreamDecoder-feed" data-of="xz.StreamDecoder"><a class="ref-name" href="#xz-StreamDecoder-feed">xz.StreamDecoder.feed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/stream.blood#L933" target="_blank" rel="noopener" title="xz.StreamDecoder.feed on GitHub">pkg/xz/xz/stream.blood ↗</a></div>

```blood sig
pub fn xz.StreamDecoder.feed(mut d: StreamDecoder, input: [u8], mut out: Vec<u8>) -> u64 fails { Error }
```

Feeds one arbitrary input fragment, appending newly decoded final bytes to out and
returning the number appended. Caller may drain out after each feed. On failure out is
restored to its length at entry and the decoder is marked terminally failed.
Strict trailing-data policy: after a complete stream and valid padding, a non-magic or
mismatching magic byte fails immediately as TrailingData, including across fragments.
A malformed complete compressed chunk or a stored LZMA2 chunk exceeding remaining declared
block csz fails immediately (Corrupt/SizeMismatch) and restores out to its entry length.

<div class="ref-item" id="xz-StreamDecoder-finish" data-of="xz.StreamDecoder"><a class="ref-name" href="#xz-StreamDecoder-finish">xz.StreamDecoder.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/stream.blood#L973" target="_blank" rel="noopener" title="xz.StreamDecoder.finish on GitHub">pkg/xz/xz/stream.blood ↗</a></div>

```blood sig
pub fn xz.StreamDecoder.finish(move d: StreamDecoder) -> StreamDecoder.Summary fails { Error }
```

Marks end of input, validating that all streams and padding are complete, and consumes the
decoder like `Transform.finish`. Finish emits no bytes (filter tails flush at each block's
end marker) and returns the final consumed-byte count and unsupported-check warnings in
`Summary`. Read `consumed` and `unsupported_warnings` before calling finish when they are
needed on failure. Rejects truncated streams and misaligned trailing padding
(TrailingData, matching one-shot `xz.blood`). Single_stream
finishes at the first stream and ignores trailing bytes; a matching incomplete next header
is Truncated, while a mismatching prefix fails TrailingData.

<div class="ref-item" id="xz-StreamDecoder-is_finished" data-of="xz.StreamDecoder"><a class="ref-name" href="#xz-StreamDecoder-is_finished">xz.StreamDecoder.is_finished</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/stream.blood#L219" target="_blank" rel="noopener" title="xz.StreamDecoder.is_finished on GitHub">pkg/xz/xz/stream.blood ↗</a></div>

```blood sig
pub fn xz.StreamDecoder.is_finished(d: StreamDecoder) -> bool
```

Whether a single_stream decoder has reached the end of its first stream. True once the
first stream footer is parsed; feed then returns 0 without consuming trailing bytes until
finish consumes the decoder. Multi-stream decoders report false before finish.

<div class="ref-item" id="xz-StreamDecoder-new" data-of="xz.StreamDecoder"><a class="ref-name" href="#xz-StreamDecoder-new">xz.StreamDecoder.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/stream.blood#L197" target="_blank" rel="noopener" title="xz.StreamDecoder.new on GitHub">pkg/xz/xz/stream.blood ↗</a></div>

```blood sig
pub fn xz.StreamDecoder.new(options: Options = Options {}) -> StreamDecoder
```

Creates an incremental decoder. Options supplies max_out/max_dict/max_blocks/max_memusage
limits plus single_stream and check_policy. Under `.Verify` an unsupported check ID fails
UnsupportedCheck; `.AllowUnsupported` decodes it unverified and counts a warning;
`.Ignore` skips payload verification and warnings.

<div class="ref-item" id="xz-StreamDecoder-unsupported_warnings" data-of="xz.StreamDecoder"><a class="ref-name" href="#xz-StreamDecoder-unsupported_warnings">xz.StreamDecoder.unsupported_warnings</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/stream.blood#L204" target="_blank" rel="noopener" title="xz.StreamDecoder.unsupported_warnings on GitHub">pkg/xz/xz/stream.blood ↗</a></div>

```blood sig
pub fn xz.StreamDecoder.unsupported_warnings(d: StreamDecoder) -> UnsupportedWarnings
```

Unsupported check warning count (one per stream header) and first unsupported check ID.
Only `.AllowUnsupported` reports unsupported checks; `.Verify` fails before a warning is
recorded and `.Ignore` suppresses both fields.

</div>

<div class="ref-item" id="xz-StreamDecoder-Summary"><a class="ref-name" href="#xz-StreamDecoder-Summary">xz.StreamDecoder.Summary</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/stream.blood#L127" target="_blank" rel="noopener" title="xz.StreamDecoder.Summary on GitHub">pkg/xz/xz/stream.blood ↗</a></div>

```blood sig
pub struct xz.StreamDecoder.Summary { consumed: u64, unsupported_warnings: xz.UnsupportedWarnings }
```

Final decoder counters returned by `finish`: input bytes consumed across all streams and
unsupported-check warnings observed under `CheckPolicy.AllowUnsupported`.

<div class="ref-item" id="xz-Transform"><a class="ref-name" href="#xz-Transform">xz.Transform</a><a class="ref-of" href="#of-xz-Transform">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/filters.blood#L305" target="_blank" rel="noopener" title="xz.Transform on GitHub">pkg/xz/xz/filters.blood ↗</a></div>

```blood sig
pub struct xz.Transform
```

Streaming transform state for one Delta or BCJ filter. Complete units are emitted by
`Transform.feed`; the unfinished tail (up to 15 bytes for IA64, 7 for RISC-V, 4 for x86,
3 for aligned filters) is copied unchanged by `Transform.finish`, matching liblzma's
end-of-stream behavior. State (x86 history, Delta history/position) crosses chunk boundaries.

<div class="ref-members" id="of-xz-Transform">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="xz-Transform-feed" data-of="xz.Transform"><a class="ref-name" href="#xz-Transform-feed">xz.Transform.feed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/filters.blood#L349" target="_blank" rel="noopener" title="xz.Transform.feed on GitHub">pkg/xz/xz/filters.blood ↗</a></div>

```blood sig
pub fn xz.Transform.feed(mut t: Transform, input: [u8], mut out: Vec<u8>) -> u64
```

Feed one input chunk, appending all newly completed filtered bytes to `out` and returning
how many bytes were appended. Remaining bytes stay inside the transform for the next chunk.

<div class="ref-item" id="xz-Transform-finish" data-of="xz.Transform"><a class="ref-name" href="#xz-Transform-finish">xz.Transform.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/filters.blood#L381" target="_blank" rel="noopener" title="xz.Transform.finish on GitHub">pkg/xz/xz/filters.blood ↗</a></div>

```blood sig
pub fn xz.Transform.finish(move t: Transform, mut out: Vec<u8>) -> u64
```

End the stream by appending the unprocessed tail unchanged, as liblzma does at LZMA_FINISH.
Consumes the transform: finish is terminal and can be called once.

<div class="ref-item" id="xz-Transform-new" data-of="xz.Transform"><a class="ref-name" href="#xz-Transform-new">xz.Transform.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/filters.blood#L318" target="_blank" rel="noopener" title="xz.Transform.new on GitHub">pkg/xz/xz/filters.blood ↗</a></div>

```blood sig
pub fn xz.Transform.new(filter: Filter, direction: Transform.Direction) -> Transform fails { Filter.Error }
```

Create streaming transform state for a validated Delta or BCJ filter.

<div class="ref-item" id="xz-Transform-pending" data-of="xz.Transform"><a class="ref-name" href="#xz-Transform-pending">xz.Transform.pending</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/filters.blood#L343" target="_blank" rel="noopener" title="xz.Transform.pending on GitHub">pkg/xz/xz/filters.blood ↗</a></div>

```blood sig
pub fn xz.Transform.pending(t: Transform) -> u64
```

Bytes retained waiting for a complete instruction at the current stream boundary.

</div>

<div class="ref-item" id="xz-UnsupportedWarnings"><a class="ref-name" href="#xz-UnsupportedWarnings">xz.UnsupportedWarnings</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/stream.blood#L119" target="_blank" rel="noopener" title="xz.UnsupportedWarnings on GitHub">pkg/xz/xz/stream.blood ↗</a></div>

```blood sig
pub struct xz.UnsupportedWarnings { count: u64, first_id: std.Option<u8> }
```

Result of unsupported-check warnings observed by a decoder.


## Enums

<div class="ref-item" id="xz-Bcj"><a class="ref-name" href="#xz-Bcj">xz.Bcj</a><a class="ref-of" href="#of-xz-Bcj">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/filters.blood#L26" target="_blank" rel="noopener" title="xz.Bcj on GitHub">pkg/xz/xz/filters.blood ↗</a></div>

```blood sig
pub enum xz.Bcj { X86, PowerPc, Ia64, Arm, ArmThumb, Sparc, Arm64, RiscV }
```

Branch/Call/Jump filter architectures (XZ BCJ filter set).

<div class="ref-members" id="of-xz-Bcj">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="xz-Bcj-id" data-of="xz.Bcj"><a class="ref-name" href="#xz-Bcj-id">xz.Bcj.id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/filters.blood#L38" target="_blank" rel="noopener" title="xz.Bcj.id on GitHub">pkg/xz/xz/filters.blood ↗</a></div>

```blood sig
pub fn xz.Bcj.id(kind: Bcj) -> u64
```

XZ filter ID of a BCJ architecture.

</div>

<div class="ref-item" id="xz-Check"><a class="ref-name" href="#xz-Check">xz.Check</a><a class="ref-of" href="#of-xz-Check">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/check.blood#L18" target="_blank" rel="noopener" title="xz.Check on GitHub">pkg/xz/xz/check.blood ↗</a></div>

```blood sig
pub enum xz.Check { None, Crc32, Crc64, Sha256 }
```

XZ integrity check type selected by the stream flags.

<div class="ref-members" id="of-xz-Check">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="xz-Check-id" data-of="xz.Check"><a class="ref-name" href="#xz-Check-id">xz.Check.id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/check.blood#L34" target="_blank" rel="noopener" title="xz.Check.id on GitHub">pkg/xz/xz/check.blood ↗</a></div>

```blood sig
pub fn xz.Check.id(check: Check) -> u8
```

<div class="ref-item" id="xz-Check-name_for_id" data-of="xz.Check"><a class="ref-name" href="#xz-Check-name_for_id">xz.Check.name_for_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/check.blood#L45" target="_blank" rel="noopener" title="xz.Check.name_for_id on GitHub">pkg/xz/xz/check.blood ↗</a></div>

```blood sig
pub fn xz.Check.name_for_id(id: u8) -> Option<str>
```

XZ Utils display name for a 4-bit Check ID (including reserved Unknown-N ids), or `.None`
when `id > 15`.

<div class="ref-item" id="xz-Check-size" data-of="xz.Check"><a class="ref-name" href="#xz-Check-size">xz.Check.size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/check.blood#L25" target="_blank" rel="noopener" title="xz.Check.size on GitHub">pkg/xz/xz/check.blood ↗</a></div>

```blood sig
pub fn xz.Check.size(check: Check) -> u64
```

<div class="ref-item" id="xz-Check-size_for_id" data-of="xz.Check"><a class="ref-name" href="#xz-Check-size_for_id">xz.Check.size_for_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/check.blood#L66" target="_blank" rel="noopener" title="xz.Check.size_for_id on GitHub">pkg/xz/xz/check.blood ↗</a></div>

```blood sig
pub fn xz.Check.size_for_id(id: u8) -> Option<u64>
```

XZ Check field size in bytes for a 4-bit Check ID, or `.None` when `id > 15`.

</div>

<div class="ref-item" id="xz-CheckPolicy"><a class="ref-name" href="#xz-CheckPolicy">xz.CheckPolicy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz.blood#L20" target="_blank" rel="noopener" title="xz.CheckPolicy on GitHub">pkg/xz/xz.blood ↗</a></div>

```blood sig
pub enum xz.CheckPolicy { Verify, AllowUnsupported, Ignore }
```

How decoding treats block integrity checks.

- `Verify`: Verify supported checks; fail `UnsupportedCheck` on unsupported check IDs.
- `AllowUnsupported`: Verify supported checks; decode unsupported check IDs unverified and report the first ID in `unsupported_check` instead of failing.
- `Ignore`: Skip payload check verification for supported and unsupported check IDs, like `xz --ignore-check`; stream header, block-header, index, and footer checks still apply and no unsupported-check warning is reported.

<div class="ref-item" id="xz-Error"><a class="ref-name" href="#xz-Error">xz.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/check.blood#L93" target="_blank" rel="noopener" title="xz.Error on GitHub">pkg/xz/xz/check.blood ↗</a></div>

```blood sig
pub enum xz.Error { Truncated, BadMagic, BadFooterMagic, UnsupportedCheck, UnsupportedFilter, HeaderChecksumMismatch, BlockHeaderChecksumMismatch, IndexChecksumMismatch, FooterChecksumMismatch, Malformed, Corrupt, DictionaryTooLarge, OutputTooLarge, TooManyBlocks, SizeMismatch, IndexMismatch, FooterMismatch, ChecksumMismatch, TrailingData }
```

Why an XZ stream was refused.

- `UnsupportedFilter`: Unsupported filters, coding options, format versions, or reserved flags/padding.

<div class="ref-item" id="xz-Filter"><a class="ref-name" href="#xz-Filter">xz.Filter</a><a class="ref-of" href="#of-xz-Filter">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/filters.blood#L114" target="_blank" rel="noopener" title="xz.Filter on GitHub">pkg/xz/xz/filters.blood ↗</a></div>

```blood sig
pub enum xz.Filter { Delta { distance: u32 }, Bcj { kind: Bcj, start_offset: u32 }, Lzma2 { prop: u8 } }
```

One XZ block filter with validated, encodable options. Delta and BCJ are size-preserving
transforms; LZMA2 is the final codec boundary and has no built-in transform here.

<div class="ref-members" id="of-xz-Filter">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="xz-Filter-bcj" data-of="xz.Filter"><a class="ref-name" href="#xz-Filter-bcj">xz.Filter.bcj</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/filters.blood#L127" target="_blank" rel="noopener" title="xz.Filter.bcj on GitHub">pkg/xz/xz/filters.blood ↗</a></div>

```blood sig
pub fn xz.Filter.bcj(kind: Bcj, start_offset: u32) -> Filter fails { Filter.Error }
```

Construct a BCJ filter; start offset must be a multiple of the architecture's alignment.

<div class="ref-item" id="xz-Filter-can_be_last" data-of="xz.Filter"><a class="ref-name" href="#xz-Filter-can_be_last">xz.Filter.can_be_last</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/filters.blood#L192" target="_blank" rel="noopener" title="xz.Filter.can_be_last on GitHub">pkg/xz/xz/filters.blood ↗</a></div>

```blood sig
pub fn xz.Filter.can_be_last(filter: Filter) -> bool
```

Whether a filter may be the last (size-changing) filter in an XZ chain.

<div class="ref-item" id="xz-Filter-can_be_non_last" data-of="xz.Filter"><a class="ref-name" href="#xz-Filter-can_be_non_last">xz.Filter.can_be_non_last</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/filters.blood#L197" target="_blank" rel="noopener" title="xz.Filter.can_be_non_last on GitHub">pkg/xz/xz/filters.blood ↗</a></div>

```blood sig
pub fn xz.Filter.can_be_non_last(filter: Filter) -> bool
```

Whether a filter may appear before the final filter in an XZ chain.

<div class="ref-item" id="xz-Filter-changes_size" data-of="xz.Filter"><a class="ref-name" href="#xz-Filter-changes_size">xz.Filter.changes_size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/filters.blood#L184" target="_blank" rel="noopener" title="xz.Filter.changes_size on GitHub">pkg/xz/xz/filters.blood ↗</a></div>

```blood sig
pub fn xz.Filter.changes_size(filter: Filter) -> bool
```

Whether a filter changes data size (only LZMA2 among XZ filters here).

<div class="ref-item" id="xz-Filter-delta" data-of="xz.Filter"><a class="ref-name" href="#xz-Filter-delta">xz.Filter.delta</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/filters.blood#L121" target="_blank" rel="noopener" title="xz.Filter.delta on GitHub">pkg/xz/xz/filters.blood ↗</a></div>

```blood sig
pub fn xz.Filter.delta(distance: u32) -> Filter fails { Filter.Error }
```

Construct a Delta filter with distance 1..=256.

<div class="ref-item" id="xz-Filter-forward" data-of="xz.Filter"><a class="ref-name" href="#xz-Filter-forward">xz.Filter.forward</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/filters.blood#L392" target="_blank" rel="noopener" title="xz.Filter.forward on GitHub">pkg/xz/xz/filters.blood ↗</a></div>

```blood sig
pub fn xz.Filter.forward(filter: Filter, input: [u8]) -> Vec<u8> fails { Filter.Error }
```

Forward-transform a whole buffer with one Delta/BCJ filter (LZMA2 has no transform here).

<div class="ref-item" id="xz-Filter-id" data-of="xz.Filter"><a class="ref-name" href="#xz-Filter-id">xz.Filter.id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/filters.blood#L156" target="_blank" rel="noopener" title="xz.Filter.id on GitHub">pkg/xz/xz/filters.blood ↗</a></div>

```blood sig
pub fn xz.Filter.id(filter: Filter) -> u64
```

XZ filter ID of a filter (a VLI value in block headers).

<div class="ref-item" id="xz-Filter-lzma2" data-of="xz.Filter"><a class="ref-name" href="#xz-Filter-lzma2">xz.Filter.lzma2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/filters.blood#L134" target="_blank" rel="noopener" title="xz.Filter.lzma2 on GitHub">pkg/xz/xz/filters.blood ↗</a></div>

```blood sig
pub fn xz.Filter.lzma2(prop: u8) -> Filter fails { Filter.Error }
```

Construct an LZMA2 filter with its one-byte dictionary property.

<div class="ref-item" id="xz-Filter-reverse" data-of="xz.Filter"><a class="ref-name" href="#xz-Filter-reverse">xz.Filter.reverse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/filters.blood#L397" target="_blank" rel="noopener" title="xz.Filter.reverse on GitHub">pkg/xz/xz/filters.blood ↗</a></div>

```blood sig
pub fn xz.Filter.reverse(filter: Filter, input: [u8]) -> Vec<u8> fails { Filter.Error }
```

Reverse-transform a whole buffer with one Delta/BCJ filter, inverting `Filter.forward`.

<div class="ref-item" id="xz-Filter-validate" data-of="xz.Filter"><a class="ref-name" href="#xz-Filter-validate">xz.Filter.validate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/filters.blood#L140" target="_blank" rel="noopener" title="xz.Filter.validate on GitHub">pkg/xz/xz/filters.blood ↗</a></div>

```blood sig
pub fn xz.Filter.validate(filter: Filter) -> () fails { Filter.Error }
```

Validate a filter's options (also catches directly constructed invalid enum values).

</div>

<div class="ref-item" id="xz-Filter-Error"><a class="ref-name" href="#xz-Filter-Error">xz.Filter.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/filters.blood#L80" target="_blank" rel="noopener" title="xz.Filter.Error on GitHub">pkg/xz/xz/filters.blood ↗</a></div>

```blood sig
pub enum xz.Filter.Error { UnknownFilter, InvalidProps, InvalidDistance, MisalignedStart, NoTransform, EmptyChain, TooManyFilters, FilterCannotBeLast, FilterCannotBeNonLast, TooManySizeChanging }
```

Why a filter, its properties, or a filter chain was refused.

<div class="ref-item" id="xz-LzmaMode"><a class="ref-name" href="#xz-LzmaMode">xz.LzmaMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/preset.blood#L15" target="_blank" rel="noopener" title="xz.LzmaMode on GitHub">pkg/xz/xz/preset.blood ↗</a></div>

```blood sig
pub enum xz.LzmaMode { Fast, Normal }
```

LZMA compression mode.

<div class="ref-item" id="xz-LzmaOptions-Error"><a class="ref-name" href="#xz-LzmaOptions-Error">xz.LzmaOptions.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/preset.blood#L32" target="_blank" rel="noopener" title="xz.LzmaOptions.Error on GitHub">pkg/xz/xz/preset.blood ↗</a></div>

```blood sig
pub enum xz.LzmaOptions.Error { InvalidPreset, InvalidDictionary, InvalidLc, InvalidLp, InvalidPb, InvalidLcLpSum, InvalidNiceLen, InvalidDepth, InputTooLarge }
```

Why configurable LZMA options, a preset, or a raw encode input was refused.

<div class="ref-item" id="xz-MatchFinder"><a class="ref-name" href="#xz-MatchFinder">xz.MatchFinder</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/preset.blood#L22" target="_blank" rel="noopener" title="xz.MatchFinder on GitHub">pkg/xz/xz/preset.blood ↗</a></div>

```blood sig
pub enum xz.MatchFinder { Hc3, Hc4, Bt2, Bt3, Bt4 }
```

LZMA match finder kind.

<div class="ref-item" id="xz-PresetMode"><a class="ref-name" href="#xz-PresetMode">xz.PresetMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/preset.blood#L8" target="_blank" rel="noopener" title="xz.PresetMode on GitHub">pkg/xz/xz/preset.blood ↗</a></div>

```blood sig
pub enum xz.PresetMode { Normal, Extreme }
```

LZMA preset mode: normal or extreme.

<div class="ref-item" id="xz-Transform-Direction"><a class="ref-name" href="#xz-Transform-Direction">xz.Transform.Direction</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/filters.blood#L296" target="_blank" rel="noopener" title="xz.Transform.Direction on GitHub">pkg/xz/xz/filters.blood ↗</a></div>

```blood sig
pub enum xz.Transform.Direction { Forward, Reverse }
```

Transform direction: forward encodes relative addresses/deltas, reverse decodes them.


## Functions

<div class="ref-item" id="xz-compress"><a class="ref-name" href="#xz-compress">xz.compress</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/encode.blood#L20" target="_blank" rel="noopener" title="xz.compress on GitHub">pkg/xz/xz/encode.blood ↗</a></div>

```blood sig
pub fn xz.compress(input: [u8]) -> Vec<u8>
```

Encode `input` as an XZ stream with the default CRC64 check.

<div class="ref-item" id="xz-compress_with"><a class="ref-name" href="#xz-compress_with">xz.compress_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/encode.blood#L26" target="_blank" rel="noopener" title="xz.compress_with on GitHub">pkg/xz/xz/encode.blood ↗</a></div>

```blood sig
pub fn xz.compress_with(input: [u8], options: EncodeOptions) -> Vec<u8>
```

Encode `input` as an XZ stream with LZMA2 chunks and the selected integrity check; falls back
to stored chunks when the compressed candidate is not smaller.

<div class="ref-item" id="xz-crc32"><a class="ref-name" href="#xz-crc32">xz.crc32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/check.blood#L317" target="_blank" rel="noopener" title="xz.crc32 on GitHub">pkg/xz/xz/check.blood ↗</a></div>

```blood sig
pub fn xz.crc32(data: [u8]) -> u32
```

<div class="ref-item" id="xz-crc64"><a class="ref-name" href="#xz-crc64">xz.crc64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/check.blood#L313" target="_blank" rel="noopener" title="xz.crc64 on GitHub">pkg/xz/xz/check.blood ↗</a></div>

```blood sig
pub fn xz.crc64(data: [u8]) -> u64
```

CRC-64/XZ of `data`.

<div class="ref-item" id="xz-crc64_from"><a class="ref-name" href="#xz-crc64_from">xz.crc64_from</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/check.blood#L299" target="_blank" rel="noopener" title="xz.crc64_from on GitHub">pkg/xz/xz/check.blood ↗</a></div>

```blood sig
pub fn xz.crc64_from(crc: u64, data: [u8]) -> u64
```

Continues a finalized CRC-64/XZ over `data` from `crc` (`crc64(d) == crc64_from(0u64, d)`).

<div class="ref-item" id="xz-decode_lzma1_raw"><a class="ref-name" href="#xz-decode_lzma1_raw">xz.decode_lzma1_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/lzma2.blood#L1052" target="_blank" rel="noopener" title="xz.decode_lzma1_raw on GitHub">pkg/xz/xz/lzma2.blood ↗</a></div>

```blood sig
pub fn xz.decode_lzma1_raw(input: [u8], options: Lzma1Options = Lzma1Options {}) -> Vec<u8> fails { Error }
```

Decodes one raw LZMA1 stream into a fresh Vec.

<div class="ref-item" id="xz-decode_lzma1_raw_into"><a class="ref-name" href="#xz-decode_lzma1_raw_into">xz.decode_lzma1_raw_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/lzma2.blood#L1037" target="_blank" rel="noopener" title="xz.decode_lzma1_raw_into on GitHub">pkg/xz/xz/lzma2.blood ↗</a></div>

```blood sig
pub fn xz.decode_lzma1_raw_into(input: [u8], mut out: Vec<u8>, options: Lzma1Options = Lzma1Options {}) -> DecodeResult fails { Error }
```

Decodes one raw LZMA1 stream (no header or container) onto the end of out. On failure out
is restored to its prior contents. Options supply properties, dictionary size, optional
known uncompressed size, safe limits, and single-stream/trailing policy. The dictionary
cap is checked after liblzma's 4096-byte minimum and 16-byte rounding.

<div class="ref-item" id="xz-decode_lzma2_raw"><a class="ref-name" href="#xz-decode_lzma2_raw">xz.decode_lzma2_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/lzma2.blood#L1073" target="_blank" rel="noopener" title="xz.decode_lzma2_raw on GitHub">pkg/xz/xz/lzma2.blood ↗</a></div>

```blood sig
pub fn xz.decode_lzma2_raw(input: [u8], options: Lzma2Options = Lzma2Options {}) -> Vec<u8> fails { Error }
```

Decodes one raw LZMA2 stream into a fresh Vec.

<div class="ref-item" id="xz-decode_lzma2_raw_into"><a class="ref-name" href="#xz-decode_lzma2_raw_into">xz.decode_lzma2_raw_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/lzma2.blood#L1061" target="_blank" rel="noopener" title="xz.decode_lzma2_raw_into on GitHub">pkg/xz/xz/lzma2.blood ↗</a></div>

```blood sig
pub fn xz.decode_lzma2_raw_into(input: [u8], mut out: Vec<u8>, options: Lzma2Options = Lzma2Options {}) -> DecodeResult fails { Error }
```

Decodes one raw LZMA2 stream onto the end of out. Options supply the external dictionary
size, safe limits, and single-stream/trailing policy. On failure out is restored. The
dictionary cap is checked after liblzma's 4096-byte minimum and 16-byte rounding.

<div class="ref-item" id="xz-decompress"><a class="ref-name" href="#xz-decompress">xz.decompress</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz.blood#L166" target="_blank" rel="noopener" title="xz.decompress on GitHub">pkg/xz/xz.blood ↗</a></div>

```blood sig
pub fn xz.decompress(input: [u8], max_out: u64) -> Vec<u8> fails { Error }
```

Decode one XZ stream (or concatenated XZ streams) with a hard `max_out` byte cap.
`max_out` bounds only the bytes appended by this call (`0` admits only empty output).

<div class="ref-item" id="xz-decompress_consumed"><a class="ref-name" href="#xz-decompress_consumed">xz.decompress_consumed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz.blood#L190" target="_blank" rel="noopener" title="xz.decompress_consumed on GitHub">pkg/xz/xz.blood ↗</a></div>

```blood sig
pub fn xz.decompress_consumed(input: [u8], options: Options = Options {}) -> Decoded fails { Error }
```

Decode one XZ stream (or concatenated streams) with defaulted options, reporting consumed
input bytes and unsupported-check warning.

<div class="ref-item" id="xz-decompress_consumed_into"><a class="ref-name" href="#xz-decompress_consumed_into">xz.decompress_consumed_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz.blood#L199" target="_blank" rel="noopener" title="xz.decompress_consumed_into on GitHub">pkg/xz/xz.blood ↗</a></div>

```blood sig
pub fn xz.decompress_consumed_into(input: [u8], mut out: Vec<u8>, options: Options = Options {}) -> DecodedInto fails { Error }
```

Decode onto the end of `out`, returning written/consumed counts and any unsupported-check
warning. On failure `out` is restored to its prior contents. `unsupported_check` is the first
stream check ID that `check_policy = .AllowUnsupported` cannot verify.

<div class="ref-item" id="xz-decompress_into"><a class="ref-name" href="#xz-decompress_into">xz.decompress_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz.blood#L183" target="_blank" rel="noopener" title="xz.decompress_into on GitHub">pkg/xz/xz.blood ↗</a></div>

```blood sig
pub fn xz.decompress_into(input: [u8], options: Options, mut out: Vec<u8>) -> u64 fails { Error }
```

Decode one XZ stream (or concatenated streams) onto the end of `out`, returning bytes appended.
Unsupported check IDs fail with `UnsupportedCheck` unless `options.check_policy` is
`.AllowUnsupported` or `.Ignore`.
On failure `out` is restored to its prior contents.

<div class="ref-item" id="xz-decompress_with"><a class="ref-name" href="#xz-decompress_with">xz.decompress_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz.blood#L173" target="_blank" rel="noopener" title="xz.decompress_with on GitHub">pkg/xz/xz.blood ↗</a></div>

```blood sig
pub fn xz.decompress_with(input: [u8], options: Options) -> Vec<u8> fails { Error }
```

Decode one XZ stream (or concatenated streams) with explicit limits and policies.
Unsupported check IDs fail with `UnsupportedCheck` unless `options.check_policy` is
`.AllowUnsupported` or `.Ignore`; use `decompress_consumed` for consumed counts and warnings.

<div class="ref-item" id="xz-encode_lzma_alone"><a class="ref-name" href="#xz-encode_lzma_alone">xz.encode_lzma_alone</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/preset.blood#L161" target="_blank" rel="noopener" title="xz.encode_lzma_alone on GitHub">pkg/xz/xz/preset.blood ↗</a></div>

```blood sig
pub fn xz.encode_lzma_alone(input: [u8], options: LzmaOptions = LzmaOptions {}) -> Vec<u8> fails { LzmaOptions.Error }
```

Encode an LZMA_Alone (.lzma) stream with unknown uncompressed size and end marker.

<div class="ref-item" id="xz-encode_lzma1_raw"><a class="ref-name" href="#xz-encode_lzma1_raw">xz.encode_lzma1_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/preset.blood#L152" target="_blank" rel="noopener" title="xz.encode_lzma1_raw on GitHub">pkg/xz/xz/preset.blood ↗</a></div>

```blood sig
pub fn xz.encode_lzma1_raw(input: [u8], options: LzmaOptions = LzmaOptions {}) -> Vec<u8> fails { LzmaOptions.Error }
```

Encode a raw LZMA1 stream with the end-of-payload marker.

<div class="ref-item" id="xz-encode_lzma2_raw"><a class="ref-name" href="#xz-encode_lzma2_raw">xz.encode_lzma2_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/preset.blood#L143" target="_blank" rel="noopener" title="xz.encode_lzma2_raw on GitHub">pkg/xz/xz/preset.blood ↗</a></div>

```blood sig
pub fn xz.encode_lzma2_raw(input: [u8], options: LzmaOptions = LzmaOptions {}) -> Vec<u8> fails { LzmaOptions.Error }
```

Encode a raw LZMA2 stream (chunk stream ending with the 0x00 end marker).

<div class="ref-item" id="xz-lzma2_dict_prop"><a class="ref-name" href="#xz-lzma2_dict_prop">xz.lzma2_dict_prop</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/lzma2.blood#L72" target="_blank" rel="noopener" title="xz.lzma2_dict_prop on GitHub">pkg/xz/xz/lzma2.blood ↗</a></div>

```blood sig
pub fn xz.lzma2_dict_prop(dict_size: u64) -> u8 fails { Error }
```

Dictionary property byte for a supported dictionary size (power-of-two/1.5x form).

<div class="ref-item" id="xz-lzma2_dict_size"><a class="ref-name" href="#xz-lzma2_dict_size">xz.lzma2_dict_size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/lzma2.blood#L55" target="_blank" rel="noopener" title="xz.lzma2_dict_size on GitHub">pkg/xz/xz/lzma2.blood ↗</a></div>

```blood sig
pub fn xz.lzma2_dict_size(prop: u8) -> u64 fails { Error }
```

Decoded dictionary size from the one-byte LZMA2 filter property.

<div class="ref-item" id="xz-preset"><a class="ref-name" href="#xz-preset">xz.preset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/preset.blood#L81" target="_blank" rel="noopener" title="xz.preset on GitHub">pkg/xz/xz/preset.blood ↗</a></div>

```blood sig
pub fn xz.preset(level: u64, mode: PresetMode = .Normal) -> LzmaOptions fails { LzmaOptions.Error }
```

XZ Utils 5.8.4 preset table: level 0..9, with .Extreme selecting extreme presets 0e..9e.


## Constants

<div class="ref-item" id="xz-DEFAULT_MAX_BLOCKS"><a class="ref-name" href="#xz-DEFAULT_MAX_BLOCKS">xz.DEFAULT_MAX_BLOCKS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/check.blood#L14" target="_blank" rel="noopener" title="xz.DEFAULT_MAX_BLOCKS on GitHub">pkg/xz/xz/check.blood ↗</a></div>

```blood sig
pub const xz.DEFAULT_MAX_BLOCKS: u64
```

Default hard cap on the number of blocks in one call.

<div class="ref-item" id="xz-DEFAULT_MAX_DICT"><a class="ref-name" href="#xz-DEFAULT_MAX_DICT">xz.DEFAULT_MAX_DICT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/check.blood#L11" target="_blank" rel="noopener" title="xz.DEFAULT_MAX_DICT on GitHub">pkg/xz/xz/check.blood ↗</a></div>

```blood sig
pub const xz.DEFAULT_MAX_DICT: u64
```

Default hard cap on an XZ LZMA2 dictionary size (64 MiB; `xz -9` uses 64 MiB, default 8 MiB).

<div class="ref-item" id="xz-DEFAULT_MAX_OUT"><a class="ref-name" href="#xz-DEFAULT_MAX_OUT">xz.DEFAULT_MAX_OUT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/check.blood#L8" target="_blank" rel="noopener" title="xz.DEFAULT_MAX_OUT on GitHub">pkg/xz/xz/check.blood ↗</a></div>

```blood sig
pub const xz.DEFAULT_MAX_OUT: u64
```

Default hard cap on decoded bytes (64 MiB), matching `std.compress` and `pkg/brotli`.

<div class="ref-item" id="xz-FILTER_DELTA"><a class="ref-name" href="#xz-FILTER_DELTA">xz.FILTER_DELTA</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/filters.blood#L6" target="_blank" rel="noopener" title="xz.FILTER_DELTA on GitHub">pkg/xz/xz/filters.blood ↗</a></div>

```blood sig
pub const xz.FILTER_DELTA: u64
```

XZ filter IDs (XZ File Format, section 5.3).

<div class="ref-item" id="xz-FILTER_LZMA2"><a class="ref-name" href="#xz-FILTER_LZMA2">xz.FILTER_LZMA2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/filters.blood#L15" target="_blank" rel="noopener" title="xz.FILTER_LZMA2 on GitHub">pkg/xz/xz/filters.blood ↗</a></div>

```blood sig
pub const xz.FILTER_LZMA2: u64
```

<div class="ref-item" id="xz-MAX_FILTERS"><a class="ref-name" href="#xz-MAX_FILTERS">xz.MAX_FILTERS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/filters.blood#L18" target="_blank" rel="noopener" title="xz.MAX_FILTERS on GitHub">pkg/xz/xz/filters.blood ↗</a></div>

```blood sig
pub const xz.MAX_FILTERS: u64
```

Maximum filters in one XZ filter chain.


## Trait implementations

<p class="ref-impls"><code id="xz-Eq_for_Bcj">Eq for xz.Bcj</code> <code id="xz-Eq_for_Check">Eq for xz.Check</code> <code id="xz-Eq_for_CheckPolicy">Eq for xz.CheckPolicy</code> <code id="xz-Eq_for_DecodedInto">Eq for xz.DecodedInto</code> <code id="xz-Eq_for_DecodeResult">Eq for xz.DecodeResult</code> <code id="xz-Eq_for_EncodeOptions">Eq for xz.EncodeOptions</code> <code id="xz-Eq_for_Error">Eq for xz.Error</code> <code id="xz-Eq_for_Filter">Eq for xz.Filter</code> <code id="xz-Eq_for_Lzma1Options">Eq for xz.Lzma1Options</code> <code id="xz-Eq_for_Lzma1Props">Eq for xz.Lzma1Props</code> <code id="xz-Eq_for_Lzma2Options">Eq for xz.Lzma2Options</code> <code id="xz-Eq_for_LzmaMode">Eq for xz.LzmaMode</code> <code id="xz-Eq_for_LzmaOptions">Eq for xz.LzmaOptions</code> <code id="xz-Eq_for_LzmaPhase">Eq for xz.LzmaPhase</code> <code id="xz-Eq_for_LzmaReset">Eq for xz.LzmaReset</code> <code id="xz-Eq_for_LzmaSalvage">Eq for xz.LzmaSalvage</code> <code id="xz-Eq_for_MatchFinder">Eq for xz.MatchFinder</code> <code id="xz-Eq_for_Options">Eq for xz.Options</code> <code id="xz-Eq_for_PresetMode">Eq for xz.PresetMode</code> <code id="xz-Eq_for_StreamPhase">Eq for xz.StreamPhase</code> <code id="xz-Eq_for_UnsupportedWarnings">Eq for xz.UnsupportedWarnings</code> <code id="xz-Filter-Eq_for_Error">Eq for xz.Filter.Error</code> <code id="xz-Filter-Show_for_Error">Show for xz.Filter.Error</code> <code id="xz-LzmaOptions-Eq_for_Error">Eq for xz.LzmaOptions.Error</code> <code id="xz-LzmaOptions-Show_for_Error">Show for xz.LzmaOptions.Error</code> <code id="xz-Show_for_Bcj">Show for xz.Bcj</code> <code id="xz-Show_for_Check">Show for xz.Check</code> <code id="xz-Show_for_CheckPolicy">Show for xz.CheckPolicy</code> <code id="xz-Show_for_DecodedInto">Show for xz.DecodedInto</code> <code id="xz-Show_for_DecodeResult">Show for xz.DecodeResult</code> <code id="xz-Show_for_EncodeOptions">Show for xz.EncodeOptions</code> <code id="xz-Show_for_Error">Show for xz.Error</code> <code id="xz-Show_for_Filter">Show for xz.Filter</code> <code id="xz-Show_for_Lzma1Options">Show for xz.Lzma1Options</code> <code id="xz-Show_for_Lzma1Props">Show for xz.Lzma1Props</code> <code id="xz-Show_for_Lzma2Options">Show for xz.Lzma2Options</code> <code id="xz-Show_for_LzmaMode">Show for xz.LzmaMode</code> <code id="xz-Show_for_LzmaOptions">Show for xz.LzmaOptions</code> <code id="xz-Show_for_LzmaPhase">Show for xz.LzmaPhase</code> <code id="xz-Show_for_LzmaReset">Show for xz.LzmaReset</code> <code id="xz-Show_for_LzmaSalvage">Show for xz.LzmaSalvage</code> <code id="xz-Show_for_MatchFinder">Show for xz.MatchFinder</code> <code id="xz-Show_for_Options">Show for xz.Options</code> <code id="xz-Show_for_PresetMode">Show for xz.PresetMode</code> <code id="xz-Show_for_StreamPhase">Show for xz.StreamPhase</code> <code id="xz-Show_for_UnsupportedWarnings">Show for xz.UnsupportedWarnings</code> <code id="xz-StreamDecoder-Eq_for_Summary">Eq for xz.StreamDecoder.Summary</code> <code id="xz-StreamDecoder-Show_for_Summary">Show for xz.StreamDecoder.Summary</code> <code id="xz-Transform-Eq_for_Direction">Eq for xz.Transform.Direction</code> <code id="xz-Transform-Show_for_Direction">Show for xz.Transform.Direction</code></p>


## Files

| File | Items |
|---|---|
| [pkg/xz/xz.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz.blood) | 10 |
| [pkg/xz/xz/check.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/check.blood) | 12 |
| [pkg/xz/xz/encode.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/encode.blood) | 4 |
| [pkg/xz/xz/filters.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/filters.blood) | 23 |
| [pkg/xz/xz/lzma2.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/lzma2.blood) | 9 |
| [pkg/xz/xz/preset.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/preset.blood) | 10 |
| [pkg/xz/xz/stream.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/xz/xz/stream.blood) | 9 |

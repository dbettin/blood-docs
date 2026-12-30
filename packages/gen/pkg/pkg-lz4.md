---
title: lz4
description: Early. LZ4 blocks and frames. 36 public items.
---

```sh
blood pkg add lz4
```

This page has the README from [pkg/lz4](https://github.com/anomalyco/blood/tree/v0.0.27/pkg/lz4) at v0.0.27, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Pure-Blood, zero-`unsafe` LZ4 block and LZ4 Frame Format v1.6.4 compression and decompression,
with one-shot and streaming XXH32 checksums (no capabilities required, no FFI).

## API
- **Constants:** `DEFAULT_MAX_OUT` (`64 MiB`), `MAX_BLOCK_INPUT` (`0x7e00_0000`)
- **Blocks:** `compress_bound`, `compress_block`, `compress_block_into`, `compress_block_slice`,
  `compress_block_slice_accel`, `compress_block_with_dict`, `compress_block_with_dict_into`,
  `compress_block_slice_with_dict`, `compress_block_slice_with_dict_accel`, `decompress_block`,
  `decompress_block_into`, `decompress_block_slice`,
  `decompress_block_slice_at`
- **Frames (v1.6.4):** `compress_frame`, `compress_frame_into`, `compress_frame_with_options`,
  `compress_frame_with_scratch_into`, `decompress_frame`, `decompress_frame_into`,
  `decompress_frame_with_scratch_into`, `decompress_frame_slice` (decodes into a caller slice
  without zero-filling; wildcopy scratch bytes past the returned length stay strictly within `dst`).
  All frame decoders also accept legacy `lz4 -l` frames (`0x184c_2102`, including the v1.6.5
  zero-size end marker) and skippable frames.
- **Types & checksums:** `CompressScratch`, `DecompressScratch`, `FrameOptions`, `BlockSize`,
  `Error`, `Xxh32`, `xxh32`

## API

Generated with `blood map` and `blood show` from blood 0.0.27. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="lz4-CompressScratch"><a class="ref-name" href="#lz4-CompressScratch">lz4.CompressScratch</a><a class="ref-of" href="#of-lz4-CompressScratch">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/lz4.blood#L43" target="_blank" rel="noopener" title="lz4.CompressScratch on GitHub">pkg/lz4/lz4.blood ↗</a></div>

```blood sig
pub struct lz4.CompressScratch
```

Reusable scratch buffers for allocation-free steady-state LZ4 compression.

<div class="ref-members" id="of-lz4-CompressScratch">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="lz4-CompressScratch-new" data-of="lz4.CompressScratch"><a class="ref-name" href="#lz4-CompressScratch-new">lz4.CompressScratch.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/lz4.blood#L49" target="_blank" rel="noopener" title="lz4.CompressScratch.new on GitHub">pkg/lz4/lz4.blood ↗</a></div>

```blood sig
pub fn lz4.CompressScratch.new() -> CompressScratch
```

</div>

<div class="ref-item" id="lz4-DecompressScratch"><a class="ref-name" href="#lz4-DecompressScratch">lz4.DecompressScratch</a><a class="ref-of" href="#of-lz4-DecompressScratch">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/lz4.blood#L58" target="_blank" rel="noopener" title="lz4.DecompressScratch on GitHub">pkg/lz4/lz4.blood ↗</a></div>

```blood sig
pub struct lz4.DecompressScratch
```

Reusable scratch buffer for allocation-free steady-state LZ4 frame decompression.

<div class="ref-members" id="of-lz4-DecompressScratch">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="lz4-DecompressScratch-new" data-of="lz4.DecompressScratch"><a class="ref-name" href="#lz4-DecompressScratch-new">lz4.DecompressScratch.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/lz4.blood#L62" target="_blank" rel="noopener" title="lz4.DecompressScratch.new on GitHub">pkg/lz4/lz4.blood ↗</a></div>

```blood sig
pub fn lz4.DecompressScratch.new() -> DecompressScratch
```

</div>

<div class="ref-item" id="lz4-FrameOptions"><a class="ref-name" href="#lz4-FrameOptions">lz4.FrameOptions</a><a class="ref-of" href="#of-lz4-FrameOptions">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/lz4.blood#L32" target="_blank" rel="noopener" title="lz4.FrameOptions on GitHub">pkg/lz4/lz4.blood ↗</a></div>

```blood sig
pub struct lz4.FrameOptions { block_size: BlockSize, content_size: bool, content_checksum: bool, block_checksum: bool, acceleration: u32 }
```

Options controlling LZ4 Frame Format v1.6.4 encoding.

<div class="ref-members" id="of-lz4-FrameOptions">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="lz4-FrameOptions-default" data-of="lz4.FrameOptions"><a class="ref-name" href="#lz4-FrameOptions-default">lz4.FrameOptions.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/lz4.blood#L40" target="_blank" rel="noopener" title="lz4.FrameOptions.default on GitHub">pkg/lz4/lz4.blood ↗</a></div>

```blood sig
pub fn lz4.FrameOptions.default() -> FrameOptions
```

</div>

<div class="ref-item" id="lz4-Xxh32"><a class="ref-name" href="#lz4-Xxh32">lz4.Xxh32</a><a class="ref-of" href="#of-lz4-Xxh32">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/xxh32.blood#L88" target="_blank" rel="noopener" title="lz4.Xxh32 on GitHub">pkg/lz4/xxh32.blood ↗</a></div>

```blood sig
pub struct lz4.Xxh32
```

Streaming XXH32 state for multi-block LZ4 frame content checksums.

<div class="ref-members" id="of-lz4-Xxh32">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="lz4-Xxh32-finish" data-of="lz4.Xxh32"><a class="ref-name" href="#lz4-Xxh32-finish">lz4.Xxh32.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/xxh32.blood#L177" target="_blank" rel="noopener" title="lz4.Xxh32.finish on GitHub">pkg/lz4/xxh32.blood ↗</a></div>

```blood sig
pub fn lz4.Xxh32.finish(st: Xxh32) -> u32
```

<div class="ref-item" id="lz4-Xxh32-new" data-of="lz4.Xxh32"><a class="ref-name" href="#lz4-Xxh32-new">lz4.Xxh32.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/xxh32.blood#L99" target="_blank" rel="noopener" title="lz4.Xxh32.new on GitHub">pkg/lz4/xxh32.blood ↗</a></div>

```blood sig
pub fn lz4.Xxh32.new(seed: u32) -> Xxh32
```

<div class="ref-item" id="lz4-Xxh32-update" data-of="lz4.Xxh32"><a class="ref-name" href="#lz4-Xxh32-update">lz4.Xxh32.update</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/xxh32.blood#L112" target="_blank" rel="noopener" title="lz4.Xxh32.update on GitHub">pkg/lz4/xxh32.blood ↗</a></div>

```blood sig
pub fn lz4.Xxh32.update(mut st: Xxh32, data: [u8])
```

</div>


## Enums

<div class="ref-item" id="lz4-BlockSize"><a class="ref-name" href="#lz4-BlockSize">lz4.BlockSize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/lz4.blood#L23" target="_blank" rel="noopener" title="lz4.BlockSize on GitHub">pkg/lz4/lz4.blood ↗</a></div>

```blood sig
pub enum lz4.BlockSize { K64, K256, M1, M4 }
```

Maximum uncompressed block size inside an LZ4 frame.

<div class="ref-item" id="lz4-Error"><a class="ref-name" href="#lz4-Error">lz4.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/lz4.blood#L10" target="_blank" rel="noopener" title="lz4.Error on GitHub">pkg/lz4/lz4.blood ↗</a></div>

```blood sig
pub enum lz4.Error { Truncated, Corrupt, OutputTooLarge, BadMagic, UnsupportedVersion, UnsupportedFeature, HeaderChecksumMismatch, ChecksumMismatch }
```

Why LZ4 compression or decompression failed.


## Functions

<div class="ref-item" id="lz4-compress_block"><a class="ref-name" href="#lz4-compress_block">lz4.compress_block</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/lz4.blood#L86" target="_blank" rel="noopener" title="lz4.compress_block on GitHub">pkg/lz4/lz4.blood ↗</a></div>

```blood sig
pub fn lz4.compress_block(src: [u8]) -> Vec<u8> fails { Error }
```

Compresses `src` into a fresh `Vec<u8>` (raw LZ4 block; empty input emits `[0x00]`).

<div class="ref-item" id="lz4-compress_block_into"><a class="ref-name" href="#lz4-compress_block_into">lz4.compress_block_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/lz4.blood#L81" target="_blank" rel="noopener" title="lz4.compress_block_into on GitHub">pkg/lz4/lz4.blood ↗</a></div>

```blood sig
pub fn lz4.compress_block_into(src: [u8], mut scratch: CompressScratch, mut out: Vec<u8>) -> u64 fails { Error }
```

Compresses `src` as a raw LZ4 block, appending to `out` and returning bytes written.
Empty input appends the canonical 1-byte `[0x00]` token and returns `1`.

<div class="ref-item" id="lz4-compress_block_slice"><a class="ref-name" href="#lz4-compress_block_slice">lz4.compress_block_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/lz4.blood#L75" target="_blank" rel="noopener" title="lz4.compress_block_slice on GitHub">pkg/lz4/lz4.blood ↗</a></div>

```blood sig
pub fn lz4.compress_block_slice(src: [u8], mut dst: [u8], mut scratch: CompressScratch) -> u64 fails { Error }
```

Compresses `src` into `dst` (raw LZ4 block) at default acceleration (`1`).
Empty input emits the canonical 1-byte `[0x00]` token (requiring `dst.len() >= 1`).

<div class="ref-item" id="lz4-compress_block_slice_accel"><a class="ref-name" href="#lz4-compress_block_slice_accel">lz4.compress_block_slice_accel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/block.blood#L808" target="_blank" rel="noopener" title="lz4.compress_block_slice_accel on GitHub">pkg/lz4/block.blood ↗</a></div>

```blood sig
pub fn lz4.compress_block_slice_accel(src: [u8], mut dst: [u8], acceleration: u32, mut scratch: CompressScratch) -> u64 fails { Error }
```

Compresses `src` into `dst[0..]` in the raw LZ4 block format, returning bytes written.
Empty input emits the canonical 1-byte `0x00` token (matching `liblz4`). Uses
`acceleration >= 1` (`1` matches `LZ4_compress_default`). Fails with `Error.OutputTooLarge`
if `dst` is too small.

<div class="ref-item" id="lz4-compress_block_slice_with_dict"><a class="ref-name" href="#lz4-compress_block_slice_with_dict">lz4.compress_block_slice_with_dict</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/lz4.blood#L105" target="_blank" rel="noopener" title="lz4.compress_block_slice_with_dict on GitHub">pkg/lz4/lz4.blood ↗</a></div>

```blood sig
pub fn lz4.compress_block_slice_with_dict(src: [u8], dict: [u8], mut dst: [u8], mut scratch: CompressScratch) -> u64 fails { Error }
```

Compresses `src` into `dst[0..]` as a raw LZ4 block using `dict` at default acceleration (`1`).

<div class="ref-item" id="lz4-compress_block_slice_with_dict_accel"><a class="ref-name" href="#lz4-compress_block_slice_with_dict_accel">lz4.compress_block_slice_with_dict_accel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/lz4.blood#L96" target="_blank" rel="noopener" title="lz4.compress_block_slice_with_dict_accel on GitHub">pkg/lz4/lz4.blood ↗</a></div>

```blood sig
pub fn lz4.compress_block_slice_with_dict_accel(src: [u8], dict: [u8], mut dst: [u8], acceleration: u32, mut scratch: CompressScratch) -> u64 fails { Error }
```

Compresses `src` into `dst[0..]` as a raw LZ4 block using the trailing 65,535 bytes of `dict`
as an external history prefix, at `acceleration >= 1`. An empty `dict` matches
`compress_block_slice_accel`. Decode with `decompress_block_slice_at` using the same prefix.

<div class="ref-item" id="lz4-compress_block_with_dict"><a class="ref-name" href="#lz4-compress_block_with_dict">lz4.compress_block_with_dict</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/lz4.blood#L129" target="_blank" rel="noopener" title="lz4.compress_block_with_dict on GitHub">pkg/lz4/lz4.blood ↗</a></div>

```blood sig
pub fn lz4.compress_block_with_dict(src: [u8], dict: [u8]) -> Vec<u8> fails { Error }
```

Compresses `src` into a fresh `Vec<u8>` as a raw LZ4 block using `dict` as a history prefix.

<div class="ref-item" id="lz4-compress_block_with_dict_into"><a class="ref-name" href="#lz4-compress_block_with_dict_into">lz4.compress_block_with_dict_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/lz4.blood#L112" target="_blank" rel="noopener" title="lz4.compress_block_with_dict_into on GitHub">pkg/lz4/lz4.blood ↗</a></div>

```blood sig
pub fn lz4.compress_block_with_dict_into(src: [u8], dict: [u8], mut scratch: CompressScratch, mut out: Vec<u8>) -> u64 fails { Error }
```

Compresses `src` as a raw LZ4 block using `dict`, appending to `out` and returning bytes written.

<div class="ref-item" id="lz4-compress_bound"><a class="ref-name" href="#lz4-compress_bound">lz4.compress_bound</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/lz4.blood#L68" target="_blank" rel="noopener" title="lz4.compress_bound on GitHub">pkg/lz4/lz4.blood ↗</a></div>

```blood sig
pub fn lz4.compress_bound(input_len: u64) -> u64
```

Worst-case compressed byte length for a raw LZ4 block of `input_len` bytes, matching
`LZ4_compressBound` (`0` if `input_len > MAX_BLOCK_INPUT`).

<div class="ref-item" id="lz4-compress_frame"><a class="ref-name" href="#lz4-compress_frame">lz4.compress_frame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/lz4.blood#L160" target="_blank" rel="noopener" title="lz4.compress_frame on GitHub">pkg/lz4/lz4.blood ↗</a></div>

```blood sig
pub fn lz4.compress_frame(src: [u8]) -> Vec<u8>
```

Compresses `src` into a fresh LZ4 Frame Format v1.6.4 `Vec<u8>` with default options.

<div class="ref-item" id="lz4-compress_frame_into"><a class="ref-name" href="#lz4-compress_frame_into">lz4.compress_frame_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/lz4.blood#L176" target="_blank" rel="noopener" title="lz4.compress_frame_into on GitHub">pkg/lz4/lz4.blood ↗</a></div>

```blood sig
pub fn lz4.compress_frame_into(src: [u8], mut out: Vec<u8>) -> u64
```

Appends one default-option LZ4 frame onto `out`, returning bytes written.

<div class="ref-item" id="lz4-compress_frame_with_options"><a class="ref-name" href="#lz4-compress_frame_with_options">lz4.compress_frame_with_options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/lz4.blood#L168" target="_blank" rel="noopener" title="lz4.compress_frame_with_options on GitHub">pkg/lz4/lz4.blood ↗</a></div>

```blood sig
pub fn lz4.compress_frame_with_options(src: [u8], options: FrameOptions) -> Vec<u8>
```

Compresses `src` into a fresh LZ4 frame using `options`.

<div class="ref-item" id="lz4-compress_frame_with_scratch_into"><a class="ref-name" href="#lz4-compress_frame_with_scratch_into">lz4.compress_frame_with_scratch_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/frame.blood#L108" target="_blank" rel="noopener" title="lz4.compress_frame_with_scratch_into on GitHub">pkg/lz4/frame.blood ↗</a></div>

```blood sig
pub fn lz4.compress_frame_with_scratch_into(src: [u8], options: FrameOptions, mut scratch: CompressScratch, mut out: Vec<u8>) -> u64
```

Appends one LZ4 Frame Format v1.6.4 frame containing `src` onto `out`, returning bytes written.

<div class="ref-item" id="lz4-decompress_block"><a class="ref-name" href="#lz4-decompress_block">lz4.decompress_block</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/lz4.blood#L153" target="_blank" rel="noopener" title="lz4.decompress_block on GitHub">pkg/lz4/lz4.blood ↗</a></div>

```blood sig
pub fn lz4.decompress_block(src: [u8], max_out: u64) -> Vec<u8> fails { Error }
```

Decompresses a raw LZ4 block `src` into a fresh `Vec<u8>`, bounded by `max_out`.
Accepts both `[0x00]` and `b""` as empty blocks.

<div class="ref-item" id="lz4-decompress_block_into"><a class="ref-name" href="#lz4-decompress_block_into">lz4.decompress_block_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/lz4.blood#L147" target="_blank" rel="noopener" title="lz4.decompress_block_into on GitHub">pkg/lz4/lz4.blood ↗</a></div>

```blood sig
pub fn lz4.decompress_block_into(src: [u8], max_out: u64, mut out: Vec<u8>) -> u64 fails { Error }
```

Decompresses a raw LZ4 block `src` onto the end of `out` using bounded incremental growth
proportional to decoded output (never pre-allocating untrusted `max_out` or trapping on
`max_out = std.u64.MAX`). Accepts both `[0x00]` and `b""` as empty blocks. Restores
`out.len()` on error.

<div class="ref-item" id="lz4-decompress_block_slice"><a class="ref-name" href="#lz4-decompress_block_slice">lz4.decompress_block_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/lz4.blood#L139" target="_blank" rel="noopener" title="lz4.decompress_block_slice on GitHub">pkg/lz4/lz4.blood ↗</a></div>

```blood sig
pub fn lz4.decompress_block_slice(src: [u8], mut dst: [u8]) -> u64 fails { Error }
```

Decompresses a raw LZ4 block `src` into `dst[0..]`, returning bytes written.
Accepts both `[0x00]` and `b""` as empty blocks. May write wildcopy scratch bytes past the
returned length (always strictly within `dst`).

<div class="ref-item" id="lz4-decompress_block_slice_at"><a class="ref-name" href="#lz4-decompress_block_slice_at">lz4.decompress_block_slice_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/block.blood#L1113" target="_blank" rel="noopener" title="lz4.decompress_block_slice_at on GitHub">pkg/lz4/block.blood ↗</a></div>

```blood sig
pub fn lz4.decompress_block_slice_at(src: [u8], mut dst: [u8], base: u64) -> u64 fails { Error }
```

Decompresses a raw LZ4 block `src` into `dst[base..]`, allowing back-references to reach
initialized history in `dst[0..base]` (pass `base = 0` for independent blocks).
Accepts both the canonical 1-byte `[0x00]` empty block and an empty `b""` slice (returning `0`).
Returns total new bytes written past `base`.
Note: when `dst` is larger than the decoded payload, the fast wildcopy loop may write scratch
bytes past `base + returned_len` (always strictly inside `dst[base..dst.len()]`).

<div class="ref-item" id="lz4-decompress_frame"><a class="ref-name" href="#lz4-decompress_frame">lz4.decompress_frame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/lz4.blood#L189" target="_blank" rel="noopener" title="lz4.decompress_frame on GitHub">pkg/lz4/lz4.blood ↗</a></div>

```blood sig
pub fn lz4.decompress_frame(src: [u8], max_out: u64) -> Vec<u8> fails { Error }
```

Decompresses one or more concatenated LZ4 frames into a fresh `Vec<u8>`, bounded by `max_out`.

<div class="ref-item" id="lz4-decompress_frame_into"><a class="ref-name" href="#lz4-decompress_frame_into">lz4.decompress_frame_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/lz4.blood#L183" target="_blank" rel="noopener" title="lz4.decompress_frame_into on GitHub">pkg/lz4/lz4.blood ↗</a></div>

```blood sig
pub fn lz4.decompress_frame_into(src: [u8], max_out: u64, mut out: Vec<u8>) -> u64 fails { Error }
```

Decodes one or more concatenated LZ4 frames from `src` onto `out`, returning bytes appended.
On failure, `out` is truncated back to its prior length. `max_out` caps appended bytes.

<div class="ref-item" id="lz4-decompress_frame_slice"><a class="ref-name" href="#lz4-decompress_frame_slice">lz4.decompress_frame_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/frame.blood#L434" target="_blank" rel="noopener" title="lz4.decompress_frame_slice on GitHub">pkg/lz4/frame.blood ↗</a></div>

```blood sig
pub fn lz4.decompress_frame_slice(src: [u8], mut dst: [u8]) -> u64 fails { Error }
```

Decodes one or more concatenated LZ4 frames (v1.6.4, legacy `0x184c_2102`, and skippable) from
`src` directly into `dst[0..]`, returning total bytes written.
Both independent and linked-block frames decode in place without allocating scratch memory
or zero-filling `dst`. Fails with `Error.OutputTooLarge` when `dst` is too small for the
decoded output (or a frame's declared content size). May write wildcopy scratch bytes past
the returned length (always strictly within `dst`), and on failure `dst` may be partially
overwritten.

<div class="ref-item" id="lz4-decompress_frame_with_scratch_into"><a class="ref-name" href="#lz4-decompress_frame_with_scratch_into">lz4.decompress_frame_with_scratch_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/frame.blood#L334" target="_blank" rel="noopener" title="lz4.decompress_frame_with_scratch_into on GitHub">pkg/lz4/frame.blood ↗</a></div>

```blood sig
pub fn lz4.decompress_frame_with_scratch_into(src: [u8], max_out: u64, mut scratch: DecompressScratch, mut out: Vec<u8>) -> u64 fails { Error }
```

Decodes one or more concatenated LZ4 frames (v1.6.4, legacy `0x184c_2102`, and skippable) from
`src` onto `out` using reusable `scratch`, returning total bytes appended. On failure, `out` is
truncated back to its prior length. `max_out` is a hard cap on appended bytes.

<div class="ref-item" id="lz4-xxh32"><a class="ref-name" href="#lz4-xxh32">lz4.xxh32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/xxh32.blood#L30" target="_blank" rel="noopener" title="lz4.xxh32 on GitHub">pkg/lz4/xxh32.blood ↗</a></div>

```blood sig
pub fn lz4.xxh32(data: [u8], seed: u32) -> u32
```

Computes the 32-bit XXH32 digest of `data` with `seed`.


## Constants

<div class="ref-item" id="lz4-DEFAULT_MAX_OUT"><a class="ref-name" href="#lz4-DEFAULT_MAX_OUT">lz4.DEFAULT_MAX_OUT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/lz4.blood#L6" target="_blank" rel="noopener" title="lz4.DEFAULT_MAX_OUT on GitHub">pkg/lz4/lz4.blood ↗</a></div>

```blood sig
pub const lz4.DEFAULT_MAX_OUT: u64
```

Default hard cap on decoded output (64 MiB), matching `std.compress.zstd` and `pkg/brotli`.

<div class="ref-item" id="lz4-MAX_BLOCK_INPUT"><a class="ref-name" href="#lz4-MAX_BLOCK_INPUT">lz4.MAX_BLOCK_INPUT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/block.blood#L68" target="_blank" rel="noopener" title="lz4.MAX_BLOCK_INPUT on GitHub">pkg/lz4/block.blood ↗</a></div>

```blood sig
pub const lz4.MAX_BLOCK_INPUT: u64
```

Maximum single-block input length matching `LZ4_MAX_INPUT_SIZE` (`0x7e00_0000`).


## Trait implementations

<p class="ref-impls"><code id="lz4-Eq_for_BlockSize">Eq for lz4.BlockSize</code> <code id="lz4-Eq_for_Error">Eq for lz4.Error</code> <code id="lz4-Eq_for_FrameOptions">Eq for lz4.FrameOptions</code> <code id="lz4-Show_for_BlockSize">Show for lz4.BlockSize</code> <code id="lz4-Show_for_Error">Show for lz4.Error</code> <code id="lz4-Show_for_FrameOptions">Show for lz4.FrameOptions</code></p>


## Files

| File | Items |
|---|---|
| [pkg/lz4/block.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/block.blood) | 3 |
| [pkg/lz4/frame.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/frame.blood) | 3 |
| [pkg/lz4/lz4.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/lz4.blood) | 25 |
| [pkg/lz4/xxh32.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/lz4/xxh32.blood) | 5 |

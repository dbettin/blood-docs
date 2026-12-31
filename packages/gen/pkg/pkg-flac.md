---
title: flac
description: Early. Reads and writes FLAC audio. 30 public items.
---

```sh
blood pkg add flac
```

This page has the README from [pkg/flac](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/flac) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Read and write native [FLAC streams](https://www.rfc-editor.org/rfc/rfc9639.html) in memory.
Add `Dep { name: "flac" }` to a workspace package. The caller owns file I/O.

```blood show
fn transcode(file: [u8], byte_limit: u64) -> Vec<u8> fails { flac.Error } {
    let audio = flac.decode(file, byte_limit)?
    flac.encode(audio.format, audio.pcm_le)?
}
```

`flac.probe(file)` reads the metadata and reports the format and sample count per
channel. A count of zero means unknown. The probe skips optional metadata in place;
it checks the block directory, padding, seek table length and comment lengths
without decoding tags or audio.

`flac.decode` returns signed, interleaved little-endian PCM. Each sample occupies
`ceil(bits_per_sample / 8)` bytes — one (`4–8` bits, signed `i8`), two (`9–16` bits,
`i16`), three (`17–24` bits, `i24`), or four (`25–32` bits, `i32`) — with
non-byte-multiple depths sign-extended to the next whole byte (matching the
RFC 9639 §8.2 MD5 input layout), in standard FLAC
encoded channel order (RFC 9639 §9.1.3; `WAVEFORMATEXTENSIBLE_CHANNEL_MASK` in
Vorbis comments is not parsed, §8.6.2). `audio.format.frame_bytes()` gives this
stride. The byte limit applies
to decoded PCM, including streams with an unknown sample count. The decoder also
uses up to one block of scratch per channel (8 bytes per sample as `i64`, up to
about 4 MiB for 8 channels of 65,535 samples). `flac.decode_into(file, byte_limit,
mut pcm)` reuses a `Vec<u8>` and returns the format. The vector is empty on error.

- **Input:** one `fLaC` stream, 4–32 bits per sample with one to eight channels and a constant format
  and a nonzero sample rate. Both fixed and variable block sizes work, including
  the earlier sample-number convention in RFC 9639 Appendix B.1. The decoder
  handles constant, verbatim, fixed and LPC subframes, partitioned Rice coding
  with both parameter widths, escape codes, wasted bits and stereo decorrelation
  (including 33-bit side subframes for 32-bit stereo).
  It checks frame numbering, block and frame sizes, header and frame CRCs, and
  the STREAMINFO sample count and MD5 when present.
- **Output:** supply one or more complete signed 4–32-bit PCM frames across one
  to eight channels (in standard FLAC channel order, sign-extended to
  `ceil(bits_per_sample / 8)` little-endian bytes inside
  `[-2^(bits-1), 2^(bits-1) - 1]`; out-of-range samples fail with
  `Error.InvalidInput` without modifying encoder state; 4–8-bit PCM is signed,
  not unsigned, and stereo uses decorrelation while 3–8 channels code
  independently). The encoder writes STREAMINFO
  with the sample count and MD5, then blocks of 4,096 samples per channel with
  a possibly shorter final block. It selects constant, verbatim, fixed (orders
  0–4) or linear (orders 8 and 12) subframes. Both linear fits share a
  floating-point autocorrelation pass. Blood computes the residuals with
  the integer coefficients it writes. It chooses order 12 only when the
  entire subframe takes fewer bits than the initial choice, including the
  warm-up samples and coefficients. Blood checks every prediction error
  for the twelve-tap filter, and for 32-bit and non-byte-multiple depths
  it also checks fixed (orders 0-4) and eight-tap linear candidates. If
  any magnitude reaches 2^31, it rejects that candidate (RFC 9639 §9.2.7).
  Blood estimates stereo layouts from first differences. On blocks of
  at least 128 samples per channel, it rechecks close calls that favor
  independent channels. It samples up to 128 positions. Second differences
  must reduce the estimated error by more than 20% in each channel. To
  switch to mid/side, fixed predictors of orders two and four must each
  estimate a drop of more than 20% in the product of the channel errors
  compared with independent coding. Blood encodes only the selected layout.
  For full blocks it selects up to 32 Rice partitions per predicted subframe.
  For a short final block the encoder searches power-of-two partition counts
  that divide the block and leave at least 16 samples per partition. It falls
  back to one partition when none qualifies and may choose a coarser partition
  from that search. The full 20-bit sample rate is available through
  STREAMINFO. Depths `{8, 12, 16, 20, 24, 32}` emit explicit RFC 9639 §9.1.4
  frame-header codes (`0b001`, `0b010`, `0b100`, `0b101`, `0b110`, `0b111`);
  other 4–31-bit depths emit `0b000` (inherit from STREAMINFO) and, like some
  sample rates, sit outside the FLAC streamable subset (RFC 9639 §7).
  Re-encoding any supported 4–32-bit stream (1–8 channels) preserves the
  samples; tags and artwork are omitted.

For standalone frames extracted from a container, construct a reusable `flac.Decoder`
with `Decoder.from_streaminfo` (raw 34-byte STREAMINFO body),
`Decoder.from_stream_header` (`fLaC` marker plus metadata blocks with no trailing
bytes, as in Matroska `A_FLAC` `CodecPrivate`), or `Decoder.from_dfla` (ISO BMFF
`dfLa` full-box payload: version `0`, zero flags, and metadata blocks with no
trailing bytes; RFC 9639 §10.3). Call `decode_frame` or `decode_frame_into` (which
reuses the destination buffer and internal scratch, returning `FrameInfo` with the
sample count and `FramePosition`). Packets may be decoded in any order after
seeking; when `STREAMINFO` declares a nonzero total sample count, single-frame
calls verify that the frame lies within `total` and that a block shorter than
`min_block` ends at `total` (when total is zero, any block shorter than
`min_block` is allowed). The first valid frame latches the blocking-strategy bit
and later packets that flip it fail with `Error.Malformed` (RFC 9639 §9.1).
Single-frame calls reject trailing bytes and do not verify the stream-wide MD5.

For streaming or container-framed encoding, construct a reusable `flac.Encoder`
with `Encoder.new(format)` and call `encode_frame` or `encode_frame_into` (which
reuses `packet` and performs no heap allocations once `packet` has capacity
`max_encoded_frame_bytes()`). Feed `block_size()` (4,096) samples per channel
for each full frame, ending with an optional shorter final frame (`1..4,096`
samples); passing another frame after a short frame returns `Error.InvalidInput`
without modifying encoder state. `streaminfo()` (34 bytes), `stream_header()`
(42 bytes, `fLaC` + `STREAMINFO`, for native headers or Matroska `A_FLAC`
`CodecPrivate`), and `dfla()` (42 bytes, ISO BMFF `dfLa` full-box payload, RFC
9639 §10.3) return the header reflecting all frames encoded so far (with
`min_frame`, `max_frame`, `total`, and the MD5 signature zero before the first
frame) without mutating the encoder. Prepending `stream_header()` (after encoding the final frame) to the
concatenated frames matches `flac.encode` byte-for-byte.

Container parsing, seeking, and sample-rate conversion are outside this API.

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="flac-Audio"><a class="ref-name" href="#flac-Audio">flac.Audio</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/flac/flac.blood#L47" target="_blank" rel="noopener" title="flac.Audio on GitHub">pkg/flac/flac.blood ↗</a></div>

```blood sig
pub struct flac.Audio { format: Format, pcm_le: std.Vec<u8> }
```

<div class="ref-item" id="flac-Decoder"><a class="ref-name" href="#flac-Decoder">flac.Decoder</a><a class="ref-of" href="#of-flac-Decoder">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/flac/flac.blood#L78" target="_blank" rel="noopener" title="flac.Decoder on GitHub">pkg/flac/flac.blood ↗</a></div>

```blood sig
pub struct flac.Decoder
```

Reusable decoder for standalone FLAC frames extracted from a container.
Reuse one instance across packets (and pass a reusable buffer to
`decode_frame_into`) to avoid per-frame allocations after the first
maximum-size block.

<div class="ref-members" id="of-flac-Decoder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="flac-Decoder-decode_frame" data-of="flac.Decoder"><a class="ref-name" href="#flac-Decoder-decode_frame">flac.Decoder.decode_frame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/flac/flac.blood#L119" target="_blank" rel="noopener" title="flac.Decoder.decode_frame on GitHub">pkg/flac/flac.blood ↗</a></div>

```blood sig
pub fn flac.Decoder.decode_frame(mut d: Decoder, packet: [u8]) -> Frame fails { Error }
```

Decode one complete standalone FLAC frame into a new PCM buffer.

<div class="ref-item" id="flac-Decoder-decode_frame_into" data-of="flac.Decoder"><a class="ref-name" href="#flac-Decoder-decode_frame_into">flac.Decoder.decode_frame_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/flac/decode.blood#L420" target="_blank" rel="noopener" title="flac.Decoder.decode_frame_into on GitHub">pkg/flac/decode.blood ↗</a></div>

```blood sig
pub fn flac.Decoder.decode_frame_into(mut d: Decoder, packet: [u8], mut pcm: Vec<u8>) -> FrameInfo fails { Error }
```

Decode one complete standalone FLAC frame into `pcm`, reusing its capacity.
`pcm` is cleared on entry and on failure. Frames may be decoded in any order
(for example after seeking in a container), and a frame shorter than
`STREAMINFO.min_block` is accepted when `STREAMINFO` total is zero or the
frame ends exactly at that declared total.
The first valid frame latches the blocking-strategy bit; later frames that
flip it fail with `Error.Malformed` (RFC 9639 §9.1).
Trailing bytes after the frame CRC-16 are rejected with `Error.Malformed`.
Stream-wide MD5 is not checked for individual packets.

<div class="ref-item" id="flac-Decoder-from_dfla" data-of="flac.Decoder"><a class="ref-name" href="#flac-Decoder-from_dfla">flac.Decoder.from_dfla</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/flac/flac.blood#L104" target="_blank" rel="noopener" title="flac.Decoder.from_dfla on GitHub">pkg/flac/flac.blood ↗</a></div>

```blood sig
pub fn flac.Decoder.from_dfla(data: [u8]) -> Decoder fails { Error }
```

Configure a frame decoder from an ISO BMFF `dfLa` (`FLACSpecificBox`) full-box
payload: version byte `0`, three zero flag bytes, and FLAC metadata blocks with
no trailing bytes (RFC 9639 §10.3).

<div class="ref-item" id="flac-Decoder-from_stream_header" data-of="flac.Decoder"><a class="ref-name" href="#flac-Decoder-from_stream_header">flac.Decoder.from_stream_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/flac/flac.blood#L97" target="_blank" rel="noopener" title="flac.Decoder.from_stream_header on GitHub">pkg/flac/flac.blood ↗</a></div>

```blood sig
pub fn flac.Decoder.from_stream_header(data: [u8]) -> Decoder fails { Error }
```

Configure a frame decoder from a native `fLaC` marker and its metadata blocks,
with no trailing audio bytes (as stored in Matroska `A_FLAC` `CodecPrivate`).

<div class="ref-item" id="flac-Decoder-from_streaminfo" data-of="flac.Decoder"><a class="ref-name" href="#flac-Decoder-from_streaminfo">flac.Decoder.from_streaminfo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/flac/flac.blood#L91" target="_blank" rel="noopener" title="flac.Decoder.from_streaminfo on GitHub">pkg/flac/flac.blood ↗</a></div>

```blood sig
pub fn flac.Decoder.from_streaminfo(streaminfo: [u8]) -> Decoder fails { Error }
```

Configure a frame decoder from a raw 34-byte STREAMINFO block body (RFC 9639 §8.2).

<div class="ref-item" id="flac-Decoder-info" data-of="flac.Decoder"><a class="ref-name" href="#flac-Decoder-info">flac.Decoder.info</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/flac/flac.blood#L109" target="_blank" rel="noopener" title="flac.Decoder.info on GitHub">pkg/flac/flac.blood ↗</a></div>

```blood sig
pub fn flac.Decoder.info(d: Decoder) -> Info
```

Stream format and declared sample count per channel (zero means unknown).

<div class="ref-item" id="flac-Decoder-max_frame_bytes" data-of="flac.Decoder"><a class="ref-name" href="#flac-Decoder-max_frame_bytes">flac.Decoder.max_frame_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/flac/flac.blood#L114" target="_blank" rel="noopener" title="flac.Decoder.max_frame_bytes on GitHub">pkg/flac/flac.blood ↗</a></div>

```blood sig
pub fn flac.Decoder.max_frame_bytes(d: Decoder) -> u64
```

Maximum PCM byte length a single frame from this stream can produce.

</div>

<div class="ref-item" id="flac-Encoder"><a class="ref-name" href="#flac-Encoder">flac.Encoder</a><a class="ref-of" href="#of-flac-Encoder">9 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/flac/encode.blood#L497" target="_blank" rel="noopener" title="flac.Encoder on GitHub">pkg/flac/encode.blood ↗</a></div>

```blood sig
pub struct flac.Encoder
```

Reusable streaming encoder for standalone FLAC frames (such as packets muxed
into Matroska `A_FLAC` or ISO BMFF `fLaC`/`dfLa`, or written incrementally to
a native `.flac` file). Feed complete blocks of `block_size()` (4,096) samples
per channel, ending with an optional shorter final frame (`1..4,096` samples).
Scratch buffers are allocated once in `Encoder.new`; calling `encode_frame_into`
with a buffer reserved to `max_encoded_frame_bytes()` performs no heap allocations.

<div class="ref-members" id="of-flac-Encoder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="flac-Encoder-block_size" data-of="flac.Encoder"><a class="ref-name" href="#flac-Encoder-block_size">flac.Encoder.block_size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/flac/encode.blood#L556" target="_blank" rel="noopener" title="flac.Encoder.block_size on GitHub">pkg/flac/encode.blood ↗</a></div>

```blood sig
pub fn flac.Encoder.block_size(e: Encoder) -> u64
```

Full frame size in interchannel samples (4,096). Every frame except the final
one must supply exactly this many samples per channel.

<div class="ref-item" id="flac-Encoder-dfla" data-of="flac.Encoder"><a class="ref-name" href="#flac-Encoder-dfla">flac.Encoder.dfla</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/flac/encode.blood#L600" target="_blank" rel="noopener" title="flac.Encoder.dfla on GitHub">pkg/flac/encode.blood ↗</a></div>

```blood sig
pub fn flac.Encoder.dfla(e: Encoder) -> [u8; 42]
```

Return the 42-byte ISO BMFF `dfLa` (`FLACSpecificBox`) full-box payload:
version `0`, three zero flag bytes, and a single STREAMINFO metadata block
(RFC 9639 §10.3).

<div class="ref-item" id="flac-Encoder-encode_frame" data-of="flac.Encoder"><a class="ref-name" href="#flac-Encoder-encode_frame">flac.Encoder.encode_frame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/flac/encode.blood#L657" target="_blank" rel="noopener" title="flac.Encoder.encode_frame on GitHub">pkg/flac/encode.blood ↗</a></div>

```blood sig
pub fn flac.Encoder.encode_frame(mut e: Encoder, pcm_le: [u8]) -> Vec<u8> fails { Error }
```

Encode one complete standalone FLAC frame (`1..=4,096` samples per channel)
into a new byte buffer.

<div class="ref-item" id="flac-Encoder-encode_frame_into" data-of="flac.Encoder"><a class="ref-name" href="#flac-Encoder-encode_frame_into">flac.Encoder.encode_frame_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/flac/encode.blood#L616" target="_blank" rel="noopener" title="flac.Encoder.encode_frame_into on GitHub">pkg/flac/encode.blood ↗</a></div>

```blood sig
pub fn flac.Encoder.encode_frame_into(mut e: Encoder, pcm_le: [u8], mut packet: Vec<u8>) -> FrameInfo fails { Error }
```

Encode one complete standalone FLAC frame (`1..=4,096` samples per channel)
into `packet`, reusing its capacity. `packet` is cleared on entry and on
error, and a failed call leaves the encoder state unchanged. Non-byte-multiple
depths (`4..=31`, `(bps & 7) != 0`) require sign-extended `ceil(bps / 8)`-byte
little-endian samples within `[-2^(bps-1), 2^(bps-1) - 1]`, and fail with
`Error.InvalidInput` otherwise. Once a frame shorter than `block_size()` is
encoded, any further call fails with `Error.InvalidInput`.

<div class="ref-item" id="flac-Encoder-info" data-of="flac.Encoder"><a class="ref-name" href="#flac-Encoder-info">flac.Encoder.info</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/flac/encode.blood#L550" target="_blank" rel="noopener" title="flac.Encoder.info on GitHub">pkg/flac/encode.blood ↗</a></div>

```blood sig
pub fn flac.Encoder.info(e: Encoder) -> Info
```

Stream format and total samples per channel encoded so far.

<div class="ref-item" id="flac-Encoder-max_encoded_frame_bytes" data-of="flac.Encoder"><a class="ref-name" href="#flac-Encoder-max_encoded_frame_bytes">flac.Encoder.max_encoded_frame_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/flac/encode.blood#L563" target="_blank" rel="noopener" title="flac.Encoder.max_encoded_frame_bytes on GitHub">pkg/flac/encode.blood ↗</a></div>

```blood sig
pub fn flac.Encoder.max_encoded_frame_bytes(e: Encoder) -> u64
```

Strict upper bound on the byte length of one encoded FLAC frame produced by
this encoder (including frame header, subframe headers, worst-case stereo
decorrelated side-channel extra bit, alignment padding, and CRC-16 footer).

<div class="ref-item" id="flac-Encoder-new" data-of="flac.Encoder"><a class="ref-name" href="#flac-Encoder-new">flac.Encoder.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/flac/encode.blood#L522" target="_blank" rel="noopener" title="flac.Encoder.new on GitHub">pkg/flac/encode.blood ↗</a></div>

```blood sig
pub fn flac.Encoder.new(format: Format) -> Encoder fails { Error }
```

Create a streaming FLAC encoder for signed 4–32-bit PCM across 1–8 channels.
Non-byte-multiple depths expect samples sign-extended to `ceil(bits / 8)`
little-endian bytes inside `[-2^(bits-1), 2^(bits-1) - 1]`.

<div class="ref-item" id="flac-Encoder-stream_header" data-of="flac.Encoder"><a class="ref-name" href="#flac-Encoder-stream_header">flac.Encoder.stream_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/flac/encode.blood#L584" target="_blank" rel="noopener" title="flac.Encoder.stream_header on GitHub">pkg/flac/encode.blood ↗</a></div>

```blood sig
pub fn flac.Encoder.stream_header(e: Encoder) -> [u8; 42]
```

Return the 42-byte native `fLaC` marker plus single STREAMINFO metadata block
(suitable as a native `.flac` file header or Matroska `A_FLAC` `CodecPrivate`).

<div class="ref-item" id="flac-Encoder-streaminfo" data-of="flac.Encoder"><a class="ref-name" href="#flac-Encoder-streaminfo">flac.Encoder.streaminfo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/flac/encode.blood#L571" target="_blank" rel="noopener" title="flac.Encoder.streaminfo on GitHub">pkg/flac/encode.blood ↗</a></div>

```blood sig
pub fn flac.Encoder.streaminfo(e: Encoder) -> [u8; 34]
```

Return the 34-byte RFC 9639 §8.2 STREAMINFO block body for frames encoded so
far without mutating encoder state. Before the first frame is encoded,
`min_frame`, `max_frame`, `total`, and the MD5 signature are all zero (unknown).

</div>

<div class="ref-item" id="flac-Format"><a class="ref-name" href="#flac-Format">flac.Format</a><a class="ref-of" href="#of-flac-Format">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/flac/flac.blood#L22" target="_blank" rel="noopener" title="flac.Format on GitHub">pkg/flac/flac.blood ↗</a></div>

```blood sig
pub struct flac.Format { sample_rate: u32, channels: u8, bits_per_sample: u8 }
```

One to eight channels of signed integer PCM (4–32 bits per sample).
Non-byte-multiple depths are sign-extended to the next whole byte
in little-endian two's complement (RFC 9639 §8.2).
Multi-channel PCM preserves the encoded channel order (RFC 9639 §9.1.3);
`WAVEFORMATEXTENSIBLE_CHANNEL_MASK` in Vorbis comments is not parsed (§8.6.2).
Note that 4–8-bit PCM is signed (`[-2^(bits-1), 2^(bits-1) - 1]`), not unsigned.

<div class="ref-members" id="of-flac-Format">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="flac-Format-frame_bytes" data-of="flac.Format"><a class="ref-name" href="#flac-Format-frame_bytes">flac.Format.frame_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/flac/flac.blood#L32" target="_blank" rel="noopener" title="flac.Format.frame_bytes on GitHub">pkg/flac/flac.blood ↗</a></div>

```blood sig
pub fn flac.Format.frame_bytes(f: Format) -> u64 fails { Error }
```

Number of PCM bytes for one sample from every channel across 4–32 bits per
sample and 1–8 channels (`channels * ceil(bits_per_sample / 8)`).
Non-byte-multiple depths are sign-extended to the next whole byte in
little-endian two's complement (RFC 9639 §8.2).

</div>

<div class="ref-item" id="flac-Frame"><a class="ref-name" href="#flac-Frame">flac.Frame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/flac/flac.blood#L69" target="_blank" rel="noopener" title="flac.Frame on GitHub">pkg/flac/flac.blood ↗</a></div>

```blood sig
pub struct flac.Frame { info: FrameInfo, pcm_le: std.Vec<u8> }
```

One decoded FLAC frame and its interleaved signed little-endian PCM.

<div class="ref-item" id="flac-FrameInfo"><a class="ref-name" href="#flac-FrameInfo">flac.FrameInfo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/flac/flac.blood#L63" target="_blank" rel="noopener" title="flac.FrameInfo on GitHub">pkg/flac/flac.blood ↗</a></div>

```blood sig
pub struct flac.FrameInfo { samples_per_channel: u64, position: FramePosition }
```

Summary of one decoded standalone FLAC frame.

<div class="ref-item" id="flac-Info"><a class="ref-name" href="#flac-Info">flac.Info</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/flac/flac.blood#L42" target="_blank" rel="noopener" title="flac.Info on GitHub">pkg/flac/flac.blood ↗</a></div>

```blood sig
pub struct flac.Info { format: Format, samples_per_channel: u64 }
```

The stream description before decoding. Zero means the sample count is unknown.


## Enums

<div class="ref-item" id="flac-Error"><a class="ref-name" href="#flac-Error">flac.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/flac/flac.blood#L6" target="_blank" rel="noopener" title="flac.Error on GitHub">pkg/flac/flac.blood ↗</a></div>

```blood sig
pub enum flac.Error { Truncated, Malformed, ChecksumMismatch, Unsupported, OutputTooLarge, InvalidInput }
```

<div class="ref-item" id="flac-FramePosition"><a class="ref-name" href="#flac-FramePosition">flac.FramePosition</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/flac/flac.blood#L54" target="_blank" rel="noopener" title="flac.FramePosition on GitHub">pkg/flac/flac.blood ↗</a></div>

```blood sig
pub enum flac.FramePosition { Frame (u64), Sample (u64) }
```

Frame locator carried in a FLAC frame header (RFC 9639 §9.1.5 and Appendix B.1).

- `Frame (u64)`: Zero-based index of a fixed-block-size frame (sample offset is `index * max_block`).
- `Sample (u64)`: Zero-based index of the first interchannel sample in the frame.


## Functions

<div class="ref-item" id="flac-decode"><a class="ref-name" href="#flac-decode">flac.decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/flac/flac.blood#L133" target="_blank" rel="noopener" title="flac.decode on GitHub">pkg/flac/flac.blood ↗</a></div>

```blood sig
pub fn flac.decode(data: [u8], max_bytes: u64) -> Audio fails { Error }
```

Decodes a native fLaC stream of at most max_bytes of PCM. Callers must strip any leading or trailing ID3 tags.

<div class="ref-item" id="flac-decode_into"><a class="ref-name" href="#flac-decode_into">flac.decode_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/flac/decode.blood#L456" target="_blank" rel="noopener" title="flac.decode_into on GitHub">pkg/flac/decode.blood ↗</a></div>

```blood sig
pub fn flac.decode_into(data: [u8], max_bytes: u64, mut pcm: Vec<u8>) -> Format fails { Error }
```

Decode at most max_bytes of PCM. The destination is empty on failure.
Expects a native fLaC stream; callers must strip any leading or trailing ID3 tags.

<div class="ref-item" id="flac-encode"><a class="ref-name" href="#flac-encode">flac.encode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/flac/encode.blood#L698" target="_blank" rel="noopener" title="flac.encode on GitHub">pkg/flac/encode.blood ↗</a></div>

```blood sig
pub fn flac.encode(format: Format, pcm_le: [u8]) -> Vec<u8> fails { Error }
```

Encode a nonempty sequence of complete signed 4–32-bit interleaved sample frames
across 1–8 channels into a native `fLaC` stream. Non-byte-multiple depths
expect sign-extended little-endian samples in `[-2^(bits-1), 2^(bits-1) - 1]`;
out-of-range values fail with `Error.InvalidInput`.

<div class="ref-item" id="flac-probe"><a class="ref-name" href="#flac-probe">flac.probe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/flac/flac.blood#L127" target="_blank" rel="noopener" title="flac.probe on GitHub">pkg/flac/flac.blood ↗</a></div>

```blood sig
pub fn flac.probe(data: [u8]) -> Info fails { Error }
```

Reads the metadata without decoding any audio frames.
Expects a native fLaC stream; callers must strip any leading or trailing ID3 tags.


## Trait implementations

<p class="ref-impls"><code id="flac-Eq_for_Error">Eq for flac.Error</code> <code id="flac-Eq_for_Format">Eq for flac.Format</code> <code id="flac-Eq_for_FrameInfo">Eq for flac.FrameInfo</code> <code id="flac-Eq_for_FramePosition">Eq for flac.FramePosition</code> <code id="flac-Eq_for_Info">Eq for flac.Info</code> <code id="flac-Show_for_Error">Show for flac.Error</code> <code id="flac-Show_for_Format">Show for flac.Format</code> <code id="flac-Show_for_FrameInfo">Show for flac.FrameInfo</code> <code id="flac-Show_for_FramePosition">Show for flac.FramePosition</code> <code id="flac-Show_for_Info">Show for flac.Info</code></p>


## Files

| File | Items |
|---|---|
| [pkg/flac/decode.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/flac/decode.blood) | 2 |
| [pkg/flac/encode.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/flac/encode.blood) | 11 |
| [pkg/flac/flac.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/flac/flac.blood) | 17 |

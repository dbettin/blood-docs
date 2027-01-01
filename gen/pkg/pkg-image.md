---
title: image
description: Decodes, resizes and encodes images, also from C and WebAssembly. 413 public items.
---

```sh
blood pkg add image
```

This page has the README from [pkg/image](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/image) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

| Package | What it does |
|---|---|
| `image` | Decodes, resizes and encodes images, also from C and WebAssembly. |
| `image.cabi` | Decodes, resizes and encodes images, also from C and WebAssembly. |

`image.decode` returns tightly packed **straight** RGBA, left to right and top to bottom.
A pixel occupies four bytes, including the RGB behind zero alpha. No EXIF rotation,
gamma correction, ICC transform or automatic matte is applied.

```blood show
fn thumbnail(bytes: [u8]) -> Vec<u8> fails { image.Error } {
    let src = image.decode(bytes, image.Caps.default())?
    let thumb = image.resample(src, 320, 180, .Lanczos)?
    image.png_encode(thumb)?
}
```

`image.inspect(bytes, caps)` reads the dimensions and source layout. A valid header
doesn't certify the raster. `image.probe` returns `None` on any inspection error.
`image.normalize` applies the size, byte and transparency policy in `image.Limits`.

## Each format has an explicit encoder

| Format | Decode | Encode |
|---|---|---|
| PNG | Gray, gray-alpha, RGB, RGBA and indexed; legal 1/2/4/8/16-bit depths, tRNS, Adam7 | `png_encode(src)` writes RGB8 if opaque, otherwise RGBA8; `png_encode_16(src)` writes 16-bit PNG |
| JPEG | 8-bit Huffman sequential and progressive, L/RGB/YCbCr/CMYK/YCCK; scaled decode below | `jpeg_encode(src, quality)` writes baseline 4:4:4; `jpeg_encode_420(src, quality)` writes baseline 4:2:0. Both take quality 1–100 |
| GIF | First image, or iterate a composited animation below | `gif_encode(src)` writes one exact GIF89a frame; at most 256 RGBA colors, alpha 0/255, one transparent color |
| WebP | VP8, VP8L, ALPH; first frame of an animation | `webp_encode(src)` writes lossless VP8L, up to 16,384 per side |
| BMP | Indexed, RLE4/8, RGB and bitfields, top-down/bottom-up | `bmp_encode(src)` writes 32-bit V4 BGRA with explicit alpha mask |
| QOI | RGB/RGBA, both colorspace hints | `qoi_encode(src)` writes RGBA with sRGB hint |
| PPM | P3/P6, comments and maxima 1–65,535 | `ppm_encode(src)` writes binary P6, 8 bits/sample |
| TGA | Truevision TGA: color-mapped, true-color and grayscale (uncompressed and RLE), 8/15/16/24/32-bit, all four origins, TGA 2.0 extension alpha | `tga_encode(src, options = TgaEncodeOptions {})` writes TGA 2.0 gray, RGB or RGBA (uncompressed or per-scanline RLE, bottom-left or top-left) |
| TIFF | TIFF 6.0 (`II`/`MM`, first IFD): 8/16-bit gray (black- or white-is-zero), gray-alpha, RGB, RGBA and 8-bit palette; chunky and planar strips; Uncompressed, PackBits, LZW and Deflate (8 and 32946), with horizontal differencing predictor (2) | `tiff_encode(src, color = .Rgba, options = TiffEncodeOptions {})` writes 8-bit; `tiff_encode_16(src, options = TiffEncodeOptions {})` writes 16-bit. `TiffEncodeOptions` selects byte order, Uncompressed/PackBits/Deflate and chunky/planar |

For 4:2:0, each 2×2 group of pixels shares a pair of chroma samples.
The encoder extends the last row and column at odd edges.
JPEG and PPM keep the straight color channels and discard alpha. Use
`image.flatten_rgba(src, 0xffffff)` first to composite onto white. GIF refuses
unrepresentable colors with `Unsupported`; quantization is a caller decision.
PPM scales against the declared maximum, rounding ties to even.

`png_decode_16(bytes, caps)` decodes 16-bit grayscale, gray-alpha, RGB and RGBA
PNGs into an `Image16` with exact native-endian `u16` samples (preserving both
bytes of each big-endian PNG sample), including Adam7 and all five filter types;
`tRNS` promotes grayscale to gray-alpha and RGB to RGBA. It probes with
`image_source` first, propagating probe errors; once probed, other formats,
other bit depths and indexed PNGs fail with `Unsupported`. Its `color` field is a
`ColorType` (`.Gray`, `.GrayAlpha`, `.Rgb` or `.Rgba`), and `samples` stores
values row by row. `png_encode_16(src)` writes a non-interlaced 16-bit PNG using
adaptive per-row filtering and the existing zlib path. `Image16.to_rgba8(src)`
returns straight RGBA8 by keeping each sample's high byte. `Image16.validate` and
`pixel_samples16` enforce the caller pixel cap, `MAX_RASTER_PIXELS` and the
256 MiB `MAX_RASTER_SAMPLES16` ceiling; both 16-bit PNG functions also keep the
256 MiB filtered-stream limit.

For TIFF, `tiff_inspect(bytes, caps)` validates the header, the full IFD chain
(bounds, cycles and overlaps), the first IFD's tags and out-of-line table
bounds, `MAX_RASTER_PIXELS` (and `MAX_RASTER_SAMPLES16` for 16-bit source
samples), per-strip bounds and minimum byte counts, and an aggregate strip-byte
budget (at most the bytes outside the header, first IFD and its recorded layout
tables) without decoding pixels (single-page files do not allocate).
`tiff_decode_16(bytes, caps)` decodes the first IFD of a 16-bit TIFF into a
straight native-endian `Image16`, and `tiff_decode(bytes, caps)` returns
straight RGBA8 (decoding 16-bit inputs through `tiff_decode_16` and keeping each
sample's high byte). `ExtraSamples` value `1` (associated alpha) is
un-premultiplied with half-up rounding (`(c * max + a / 2) / a` clamped to
`max`, and `0` when `a == 0`; Pillow truncates `(c * 255) / a`), while `2`
(unassociated), `0` (unspecified) and omitted keep the extra sample unchanged.
BigTIFF (magic 43), tiled images, `FillOrder = 2`, non-unsigned `SampleFormat`,
and other bit depths or codings fail with `Unsupported`; `Orientation` is not
applied. `tiff_encode` and `tiff_encode_16` write single-IFD TIFF 6.0 with
`XResolution = 1/1`, `YResolution = 1/1`, `ResolutionUnit = 1` (square pixels,
no physical unit), `ExtraSamples = 2` for alpha, per-scanline PackBits packets
(decode still accepts cross-row packets within a strip), and `RowsPerStrip`
scaled so total strips stay within `DEFAULT_MAX_CHUNKS`. `tiff_encode` discards
alpha for `.Rgb` and writes the red channel byte (no luma conversion) for
`.Gray` and `.GrayAlpha`.

For PNG, `decode` and `png_decode(bytes, caps, .Libpng)` compare the original
samples to the tRNS key, then strip the low byte of 16-bit samples.
`png_decode(bytes, caps, .Pillow)` matches Pillow 13's `convert("RGBA")`:
16-bit grayscale saturates at 255 and transparency compares converted bytes.
For example, gray16 samples 2 and 258 with key 258 yield gray/alpha pairs
(0, 255) and (1, 0) with libpng, (2, 0) and (255, 255) with Pillow.

PNG decoding ignores unused IDAT bytes after the verified zlib checksum.
An index outside the palette produces an opaque black pixel. A missing or
malformed palette in an indexed image still fails with `Malformed`.

`decode` uses libjpeg-turbo's packed saturation and Pillow's nearest-byte
CMYK rounding. `jpeg_decode(bytes, caps, scale)` follows the scaled ABI:
scalar IJG range limiting and truncating CMYK. For a Pillow-style half-size
decode use `jpeg_decode_with(bytes, caps, image.JpegOptions { scale: 4 })`.
Both take 1, 2, 4 or 8 eighths. The same transform handles both conversions.

For TGA, `inspect`, `probe` and `decode` auto-detect only TGA 2.0 streams ending
in the 26-byte footer (`TRUEVISION-XFILE.\0` signature). On footerless TGA and
other unrecognized inputs, `inspect` and `decode` fail with `Unsupported` (and
`probe` returns `None`) instead of scanning RLE or returning `PixelLimit`. Use
`tga_inspect(bytes, caps)` and `tga_decode(bytes, caps)` for
both TGA 1.0 (no footer) and TGA 2.0; both read the Image ID before the color
map, bound the raster before any TGA 2.0 extension or developer metadata, and
validate raster framing before allocating (while still accepting cross-scanline
RLE packets on decode; TGA 1.0 interleaving returns `Unsupported`). `tga_encode`
always appends the TGA 2.0 footer, ends every RLE and raw packet at scanline
boundaries, discards alpha for `.Rgb`, and writes the red channel byte (no luma
conversion) for `.Gray`.

For BMP, `bmp_decode_dib(dib, caps)` decodes headerless Windows DIBs (`CF_DIB` and
`CF_DIBV5`, without a 14-byte `BITMAPFILEHEADER`) and skips the duplicated 12-byte RGB
mask block on Windows-synthesized `CF_DIBV5` even when trailing `GlobalSize` slack or
profile data follows. Both `decode` and `bmp_decode_dib` accept bottom-up
`BI_ALPHABITFIELDS` (6), and keep 32-bit `BI_RGB` opaque (255) on all header versions
per MSDN. Bitfield alpha is returned verbatim without un-premultiplying; some clipboard
producers write zeroed or uninitialized alpha bytes.

## Choose how the intermediate samples round

`image.resize(src, w, h)` uses high-precision premultiplied Lanczos3. It delays
rounding until after both passes. `resize_with_cap` takes an additional pixel budget.

`image.resample(src, w, h, filter)` matches Pillow 13 RGBA8, including intermediate
byte rounding, premultiplication and pass order. Filters: `.Nearest`, `.Box`,
`.Bilinear`, `.Hamming`, `.Bicubic`, `.Lanczos`, `.Mks2013`, `.Mks2021`.
Identity and nearest preserve hidden RGB; filtered pixels may lose it.

`image.crop(src, rect)` copies a half-open `Rect` into a tightly packed RGBA8 image,
preserving RGB behind zero alpha. `image.resample_region(src, rect, w, h, filter)`
resamples only `rect` with kernel taps clamped strictly inside it, reading strided
rows directly without allocating an intermediate copy of `rect`.

## Compare two frames

`image.diff(expected, actual, options)` compares two RGBA8 frames of the same size on
the CPU, eight pixels per vector with a scalar tail. A pixel's delta is its largest
absolute channel difference. `DiffOptions.exact()` passes only identical frames;
`DiffOptions.within(n)` allows up to `n` per channel (for example, `DiffOptions.within(1)`
absorbs ±1 LSB GPU/Metal rounding).

```blood show
fn frames_match(golden: image.Image, frame: image.Image) -> bool fails { image.Error } {
    let report = image.diff(golden, frame, image.DiffOptions.within(1))?
    report.passed()
}
```

The `DiffReport` counts each pixel once in `exact`, `within_tolerance` or `mismatched`,
keeps `max_delta`, a 256-bin `histogram` of deltas and a `dirty` rectangle around the
mismatched pixels. Frames of different sizes fail `Unsupported`; a buffer whose length
doesn't match its size fails `Malformed`.

## Cache resolution-matched LODs

`image.lod_for(w, h, target_w, target_h)` picks the smallest longest-edge tier in
`LOD_EDGES` (128 to 4,096) that covers the target, or `Natural` when the source is no
larger; it never upscales. `lod_size` gives the tier's raster size.

`LodCache.load(bytes, target_w, target_h, caps)` returns a `LodKey` (a BLAKE3 digest of
the encoded bytes plus the tier) and keeps that LOD resident; `get_view(key)` borrows it.
Targets that share a tier share an entry. `caps` bounds the header before any pixel is
allocated, and a LOD larger than `LodLimits.max_bytes` fails `PixelLimit` before decoding.
A miss evicts the least recently loaded entries until the new raster fits both
`max_bytes` and `max_entries`; `stats()` counts hits, misses, evictions and evicted bytes.

## Read an animation one canvas at a time

```blood show
fn duration_ms(bytes: [u8]) -> u64 fails { image.Error } {
    let reader = image.gif_open(bytes, image.Caps.default())?
    let total: u64 = 0
    while image.gif_next(bytes, mut reader)? is .Some(frame) {
        total += frame.delay_ms.to_u64()
        // reader.frame() is the composed Image until the next step.
    }
    total
}
```

Pass the same input slice on every step. `reader.loop_count()` is `None` until a
loop extension appears and `Some(0)` for an infinite loop. The reader retains one
canvas plus the prior rectangle when disposal requires it. A first image extending
outside the logical screen is malformed. Later images clip to the canvas. A trailer
returns `None`; `decode` by itself reads only the first image.

## Limits are checked before allocating by dimensions

`Caps.default()` allows 32,000,000 pixels and 4,096 chunks. `PixelLimit { w, h }`
also covers internal working-set limits: a single RGBA raster is capped at
67,108,864 pixels (256 MiB), a PNG inflated stream at 256 MiB, and a filter
coefficient plan at 64 MiB per axis. A very long strip can hit a scratch limit
even if its pixel count fits. The limits are per structure, not total process RSS.
A corrupt stream can return `Malformed`; an unknown mode or coding returns
`Unsupported`. Some damaged files still contain a complete decodable image.

The `image.abi` header is 16 bytes, little endian: u32 width, u32 height,
u8 format, u8 source channels, u8 alpha hint and five zero bytes. Format IDs:
1 PNG, 2 JPEG, 3 GIF, 4 WebP, 5 BMP, 6 QOI, 7 PPM, 8 TGA, 9 TIFF. The exported C and
WebAssembly symbols (`img_probe`, `img_normalize`, `img_root`) live in the
nested `pkg/image/cabi` package (`namespace image.cabi`) so `pkg/image` needs
no `ffi` declaration.

## image.cabi

Exported C and WebAssembly ABI entry points over [`pkg/image`](pkg-image) (`caps: []`, exported symbol prefix `img_*`).

### Key exports (`abi.blood`)

- `c_probe` — probe image metadata into a caller-supplied output slice
- `c_normalize` — decode and normalize an image
- `c_root` — ABI root magic tag

### Tests

```sh
blood check pkg/image/cabi/
blood test pkg/image/cabi/
```

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="image-CandidateSize"><a class="ref-name" href="#image-CandidateSize">image.CandidateSize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/normalize.blood#L4" target="_blank" rel="noopener" title="image.CandidateSize on GitHub">pkg/image/normalize.blood ↗</a></div>

```blood sig
pub struct image.CandidateSize { w: u32, h: u32 }
```

<div class="ref-item" id="image-Caps"><a class="ref-name" href="#image-Caps">image.Caps</a><a class="ref-of" href="#of-image-Caps">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/types.blood#L40" target="_blank" rel="noopener" title="image.Caps on GitHub">pkg/image/types.blood ↗</a></div>

```blood sig
pub struct image.Caps { max_pixels: u64, max_chunks: u64 }
```

<div class="ref-members" id="of-image-Caps">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="image-Caps-default" data-of="image.Caps"><a class="ref-name" href="#image-Caps-default">image.Caps.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/types.blood#L45" target="_blank" rel="noopener" title="image.Caps.default on GitHub">pkg/image/types.blood ↗</a></div>

```blood sig
pub fn image.Caps.default() -> Caps
```

</div>

<div class="ref-item" id="image-ContentDigest"><a class="ref-name" href="#image-ContentDigest">image.ContentDigest</a><a class="ref-of" href="#of-image-ContentDigest">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/lod.blood#L46" target="_blank" rel="noopener" title="image.ContentDigest on GitHub">pkg/image/lod.blood ↗</a></div>

```blood sig
pub struct image.ContentDigest
```

BLAKE3 of the encoded bytes in derive-key mode, as four little-endian words.

<div class="ref-members" id="of-image-ContentDigest">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="image-ContentDigest-of" data-of="image.ContentDigest"><a class="ref-name" href="#image-ContentDigest-of">image.ContentDigest.of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/lod.blood#L48" target="_blank" rel="noopener" title="image.ContentDigest.of on GitHub">pkg/image/lod.blood ↗</a></div>

```blood sig
pub fn image.ContentDigest.of(bytes: [u8]) -> ContentDigest
```

</div>

<div class="ref-item" id="image-DiffOptions"><a class="ref-name" href="#image-DiffOptions">image.DiffOptions</a><a class="ref-of" href="#of-image-DiffOptions">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/diff.blood#L11" target="_blank" rel="noopener" title="image.DiffOptions on GitHub">pkg/image/diff.blood ↗</a></div>

```blood sig
pub struct image.DiffOptions { tolerance: u8 }
```

A pixel's delta is its largest absolute channel difference. `DiffOptions.within(1)`
absorbs the ±1 LSB rounding that GPU and Metal blends commonly introduce; the
comparison itself runs on the CPU.

<div class="ref-members" id="of-image-DiffOptions">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="image-DiffOptions-exact" data-of="image.DiffOptions"><a class="ref-name" href="#image-DiffOptions-exact">image.DiffOptions.exact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/diff.blood#L13" target="_blank" rel="noopener" title="image.DiffOptions.exact on GitHub">pkg/image/diff.blood ↗</a></div>

```blood sig
pub fn image.DiffOptions.exact() -> DiffOptions
```

<div class="ref-item" id="image-DiffOptions-within" data-of="image.DiffOptions"><a class="ref-name" href="#image-DiffOptions-within">image.DiffOptions.within</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/diff.blood#L16" target="_blank" rel="noopener" title="image.DiffOptions.within on GitHub">pkg/image/diff.blood ↗</a></div>

```blood sig
pub fn image.DiffOptions.within(tolerance: u8) -> DiffOptions
```

Allow pixels whose largest absolute channel difference is at most `tolerance`.

</div>

<div class="ref-item" id="image-DiffReport"><a class="ref-name" href="#image-DiffReport">image.DiffReport</a><a class="ref-of" href="#of-image-DiffReport">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/diff.blood#L22" target="_blank" rel="noopener" title="image.DiffReport on GitHub">pkg/image/diff.blood ↗</a></div>

```blood sig
pub struct image.DiffReport { w: u32, h: u32, tolerance: u8, exact: u64, within_tolerance: u64, mismatched: u64, max_delta: u8, histogram: [u64; 256], dirty: std.Option<Rect> }
```

Frame-parity verdict. Each pixel counts once in `exact`, `within_tolerance` or
`mismatched`; `histogram[d]` counts the pixels whose delta is `d`. `dirty` bounds
the mismatched pixels.

<div class="ref-members" id="of-image-DiffReport">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="image-DiffReport-passed" data-of="image.DiffReport"><a class="ref-name" href="#image-DiffReport-passed">image.DiffReport.passed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/diff.blood#L36" target="_blank" rel="noopener" title="image.DiffReport.passed on GitHub">pkg/image/diff.blood ↗</a></div>

```blood sig
pub fn image.DiffReport.passed(r: DiffReport) -> bool
```

<div class="ref-item" id="image-DiffReport-total_pixels" data-of="image.DiffReport"><a class="ref-name" href="#image-DiffReport-total_pixels">image.DiffReport.total_pixels</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/diff.blood#L34" target="_blank" rel="noopener" title="image.DiffReport.total_pixels on GitHub">pkg/image/diff.blood ↗</a></div>

```blood sig
pub fn image.DiffReport.total_pixels(r: DiffReport) -> u64
```

</div>

<div class="ref-item" id="image-entropy-Codes"><a class="ref-name" href="#image-entropy-Codes">image.entropy.Codes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/entropy.blood#L7" target="_blank" rel="noopener" title="image.entropy.Codes on GitHub">pkg/image/entropy.blood ↗</a></div>

```blood sig
pub struct image.entropy.Codes { words: [u32; 280], single: std.Option<u32> }
```

Packed LSB-first canonical codes shared by the PNG residual and VP8L
writers. A singleton alphabet has one length to describe, but consumes
no bits per pixel. Otherwise the low nibble is the code's bit count.

<div class="ref-item" id="image-entropy-Writer"><a class="ref-name" href="#image-entropy-Writer">image.entropy.Writer</a><a class="ref-of" href="#of-image-entropy-Writer">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/entropy.blood#L147" target="_blank" rel="noopener" title="image.entropy.Writer on GitHub">pkg/image/entropy.blood ↗</a></div>

```blood sig
pub struct image.entropy.Writer
```

<div class="ref-members" id="of-image-entropy-Writer">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="image-entropy-Writer-code" data-of="image.entropy.Writer"><a class="ref-name" href="#image-entropy-Writer-code">image.entropy.Writer.code</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/entropy.blood#L210" target="_blank" rel="noopener" title="image.entropy.Writer.code on GitHub">pkg/image/entropy.blood ↗</a></div>

```blood sig
pub fn image.entropy.Writer.code(mut w: Writer, packed: u32)
```

<div class="ref-item" id="image-entropy-Writer-finish" data-of="image.entropy.Writer"><a class="ref-name" href="#image-entropy-Writer-finish">image.entropy.Writer.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/entropy.blood#L226" target="_blank" rel="noopener" title="image.entropy.Writer.finish on GitHub">pkg/image/entropy.blood ↗</a></div>

```blood sig
pub fn image.entropy.Writer.finish(move w: Writer) -> Vec<u8>
```

<div class="ref-item" id="image-entropy-Writer-flush_parts" data-of="image.entropy.Writer"><a class="ref-name" href="#image-entropy-Writer-flush_parts">image.entropy.Writer.flush_parts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/entropy.blood#L164" target="_blank" rel="noopener" title="image.entropy.Writer.flush_parts on GitHub">pkg/image/entropy.blood ↗</a></div>

```blood sig
pub fn image.entropy.Writer.flush_parts(move w: Writer) -> (Vec<u8>, u64, u64)
```

Flush whole pending bytes into the backing buffer and return `(bytes, acc, used)` with `used < 8`.

<div class="ref-item" id="image-entropy-Writer-from_parts" data-of="image.entropy.Writer"><a class="ref-name" href="#image-entropy-Writer-from_parts">image.entropy.Writer.from_parts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/entropy.blood#L177" target="_blank" rel="noopener" title="image.entropy.Writer.from_parts on GitHub">pkg/image/entropy.blood ↗</a></div>

```blood sig
pub fn image.entropy.Writer.from_parts(move bytes: Vec<u8>, acc: u64, used: u64) -> Writer requires used < 8
```

Reassemble a writer from a byte buffer and at most seven trailing bits.

<div class="ref-item" id="image-entropy-Writer-new" data-of="image.entropy.Writer"><a class="ref-name" href="#image-entropy-Writer-new">image.entropy.Writer.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/entropy.blood#L153" target="_blank" rel="noopener" title="image.entropy.Writer.new on GitHub">pkg/image/entropy.blood ↗</a></div>

```blood sig
pub fn image.entropy.Writer.new(capacity: u64) -> Writer
```

<div class="ref-item" id="image-entropy-Writer-push_bytes" data-of="image.entropy.Writer"><a class="ref-name" href="#image-entropy-Writer-push_bytes">image.entropy.Writer.push_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/entropy.blood#L157" target="_blank" rel="noopener" title="image.entropy.Writer.push_bytes on GitHub">pkg/image/entropy.blood ↗</a></div>

```blood sig
pub fn image.entropy.Writer.push_bytes(mut w: Writer, data: [u8]) requires w.used == 0
```

<div class="ref-item" id="image-entropy-Writer-put" data-of="image.entropy.Writer"><a class="ref-name" href="#image-entropy-Writer-put">image.entropy.Writer.put</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/entropy.blood#L202" target="_blank" rel="noopener" title="image.entropy.Writer.put on GitHub">pkg/image/entropy.blood ↗</a></div>

```blood sig
pub fn image.entropy.Writer.put(mut w: Writer, value: u32, width: u32) requires width <= 60
```

<div class="ref-item" id="image-entropy-Writer-quad" data-of="image.entropy.Writer"><a class="ref-name" href="#image-entropy-Writer-quad">image.entropy.Writer.quad</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/entropy.blood#L218" target="_blank" rel="noopener" title="image.entropy.Writer.quad on GitHub">pkg/image/entropy.blood ↗</a></div>

```blood sig
pub fn image.entropy.Writer.quad(mut w: Writer, a: u32, b: u32, c: u32, d: u32)
```

Pack the two halves independently. Four codes of up to 15 bits
share one reservoir update, for both PNG and lossless WebP.

</div>

<div class="ref-item" id="image-GifFrame"><a class="ref-name" href="#image-GifFrame">image.GifFrame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/gif.blood#L18" target="_blank" rel="noopener" title="image.GifFrame on GitHub">pkg/image/gif.blood ↗</a></div>

```blood sig
pub struct image.GifFrame { delay_ms: u32, disposal: GifDisposal }
```

Timing and disposal for the image now in `GifReader.frame()`.

<div class="ref-item" id="image-GifReader"><a class="ref-name" href="#image-GifReader">image.GifReader</a><a class="ref-of" href="#of-image-GifReader">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/gif.blood#L31" target="_blank" rel="noopener" title="image.GifReader on GitHub">pkg/image/gif.blood ↗</a></div>

```blood sig
pub struct image.GifReader
```

`gif_next` updates one canvas in place. A frame with Previous disposal
saves just its affected rectangle, not a second full animation.

<div class="ref-members" id="of-image-GifReader">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="image-GifReader-frame" data-of="image.GifReader"><a class="ref-name" href="#image-GifReader-frame">image.GifReader.frame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/gif.blood#L52" target="_blank" rel="noopener" title="image.GifReader.frame on GitHub">pkg/image/gif.blood ↗</a></div>

```blood sig
pub fn image.GifReader.frame(r: GifReader) -> view Image from { r }
```

The composed canvas after the last `gif_next`, all zeros before the first. The next frame is
drawn onto it.

<div class="ref-item" id="image-GifReader-loop_count" data-of="image.GifReader"><a class="ref-name" href="#image-GifReader-loop_count">image.GifReader.loop_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/gif.blood#L56" target="_blank" rel="noopener" title="image.GifReader.loop_count on GitHub">pkg/image/gif.blood ↗</a></div>

```blood sig
pub fn image.GifReader.loop_count(r: GifReader) -> Option<u32>
```

NETSCAPE loop count once the stream has reached it; 0 means forever.

</div>

<div class="ref-item" id="image-Header"><a class="ref-name" href="#image-Header">image.Header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/types.blood#L31" target="_blank" rel="noopener" title="image.Header on GitHub">pkg/image/types.blood ↗</a></div>

```blood sig
pub struct image.Header { format: Format, w: u32, h: u32, channels: u8, has_alpha: bool }
```

Dimensions and the source sample layout. Indexed PNG and GIF have one channel;
transparency is reported separately. EXIF orientation is deliberately not applied.

<div class="ref-item" id="image-Image"><a class="ref-name" href="#image-Image">image.Image</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/types.blood#L67" target="_blank" rel="noopener" title="image.Image on GitHub">pkg/image/types.blood ↗</a></div>

```blood sig
pub struct image.Image { w: u32, h: u32, pixels: std.Vec<u8> }
```

<div class="ref-item" id="image-Image16"><a class="ref-name" href="#image-Image16">image.Image16</a><a class="ref-of" href="#of-image-Image16">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/types.blood#L95" target="_blank" rel="noopener" title="image.Image16 on GitHub">pkg/image/types.blood ↗</a></div>

```blood sig
pub struct image.Image16 { width: u32, height: u32, color: ColorType, samples: std.Vec<u16> }
```

Tightly packed native-endian 16-bit samples, left to right and top to bottom.
`samples.len()` must equal `width * height * color.channels()`.

<div class="ref-members" id="of-image-Image16">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="image-Image16-to_rgba8" data-of="image.Image16"><a class="ref-name" href="#image-Image16-to_rgba8">image.Image16.to_rgba8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/types.blood#L124" target="_blank" rel="noopener" title="image.Image16.to_rgba8 on GitHub">pkg/image/types.blood ↗</a></div>

```blood sig
pub fn image.Image16.to_rgba8(source: view Image16) -> Image fails { Error }
```

Converts straight 16-bit samples to tightly packed RGBA8 by keeping each sample's high byte,
matching `png_decode`'s `.Libpng` 16-bit strip.

<div class="ref-item" id="image-Image16-validate" data-of="image.Image16"><a class="ref-name" href="#image-Image16-validate">image.Image16.validate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/types.blood#L115" target="_blank" rel="noopener" title="image.Image16.validate on GitHub">pkg/image/types.blood ↗</a></div>

```blood sig
pub fn image.Image16.validate(source: view Image16, limit: u64) -> u64 fails { Error }
```

Checks dimensions and sample count of a 16-bit raster, enforcing `limit`,
`MAX_RASTER_PIXELS`, and `MAX_RASTER_SAMPLES16`, and returns the sample count.
Zero dimensions fail with `Unsupported`; a mismatched buffer length fails with `Malformed`.

</div>

<div class="ref-item" id="image-jpeg-Bits"><a class="ref-name" href="#image-jpeg-Bits">image.jpeg.Bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/types.blood#L116" target="_blank" rel="noopener" title="image.jpeg.Bits on GitHub">pkg/image/jpeg/types.blood ↗</a></div>

```blood sig
pub struct image.jpeg.Bits { at: u64, buffer: u64, count: u64 }
```

<div class="ref-item" id="image-jpeg-BitWriter"><a class="ref-name" href="#image-jpeg-BitWriter">image.jpeg.BitWriter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/encode.blood#L42" target="_blank" rel="noopener" title="image.jpeg.BitWriter on GitHub">pkg/image/jpeg/encode.blood ↗</a></div>

```blood sig
pub struct image.jpeg.BitWriter { bytes: std.Vec<u8>, buffer: u64, count: u32, stage: [u8; 16392], pos: u64 }
```

- `stage: [u8; 16392]`: 8-byte guard past 16384 so 8-byte stores at `pos & 0x3fff` stay in bounds without a check.

<div class="ref-item" id="image-jpeg-Component"><a class="ref-name" href="#image-jpeg-Component">image.jpeg.Component</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/types.blood#L79" target="_blank" rel="noopener" title="image.jpeg.Component on GitHub">pkg/image/jpeg/types.blood ↗</a></div>

```blood sig
pub struct image.jpeg.Component { id: u8, h: u32, v: u32, tq: u32, quant: [u16; 64], quant_latched: bool, actual_x: u32, actual_y: u32, alloc_x: u32, alloc_y: u32, coeffs: std.Vec<i16>, plane: std.Vec<u8> }
```

<div class="ref-item" id="image-jpeg-EncodeTable"><a class="ref-name" href="#image-jpeg-EncodeTable">image.jpeg.EncodeTable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/encode.blood#L17" target="_blank" rel="noopener" title="image.jpeg.EncodeTable on GitHub">pkg/image/jpeg/encode.blood ↗</a></div>

```blood sig
pub struct image.jpeg.EncodeTable { entries: [u32; 256] }
```

<div class="ref-item" id="image-jpeg-Frame"><a class="ref-name" href="#image-jpeg-Frame">image.jpeg.Frame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/parse.blood#L148" target="_blank" rel="noopener" title="image.jpeg.Frame on GitHub">pkg/image/jpeg/parse.blood ↗</a></div>

```blood sig
pub struct image.jpeg.Frame
```

Only a decoder that has consumed SOF can hand off a frame.

<div class="ref-item" id="image-jpeg-Huffman"><a class="ref-name" href="#image-jpeg-Huffman">image.jpeg.Huffman</a><a class="ref-of" href="#of-image-jpeg-Huffman">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/types.blood#L61" target="_blank" rel="noopener" title="image.jpeg.Huffman on GitHub">pkg/image/jpeg/types.blood ↗</a></div>

```blood sig
pub struct image.jpeg.Huffman { present: bool, counts: [u8; 17], symbols: std.Vec<u8>, prefix: [u32; 1024], secondary: [u32; 512], fast_ac_n: [u8; 2048], fast_ac: [u64; 2048], safe_k: u32, maxcode: [i32; 17], valoffset: [i32; 17], built: bool }
```

<div class="ref-members" id="of-image-jpeg-Huffman">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="image-jpeg-Huffman-empty" data-of="image.jpeg.Huffman"><a class="ref-name" href="#image-jpeg-Huffman-empty">image.jpeg.Huffman.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/types.blood#L75" target="_blank" rel="noopener" title="image.jpeg.Huffman.empty on GitHub">pkg/image/jpeg/types.blood ↗</a></div>

```blood sig
pub fn image.jpeg.Huffman.empty() -> Huffman
```

</div>

<div class="ref-item" id="image-jpeg-Metadata"><a class="ref-name" href="#image-jpeg-Metadata">image.jpeg.Metadata</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/types.blood#L35" target="_blank" rel="noopener" title="image.jpeg.Metadata on GitHub">pkg/image/jpeg/types.blood ↗</a></div>

```blood sig
pub struct image.jpeg.Metadata { w: u32, h: u32, max_h: u32, max_v: u32, restart_interval: u32, adobe_transform: u8, has_adobe: bool, has_jfif: bool, rgb_component_ids: bool, scanned: u32, progressive: bool }
```

<div class="ref-item" id="image-jpeg-SamplePlan"><a class="ref-name" href="#image-jpeg-SamplePlan">image.jpeg.SamplePlan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/render.blood#L88" target="_blank" rel="noopener" title="image.jpeg.SamplePlan on GitHub">pkg/image/jpeg/render.blood ↗</a></div>

```blood sig
pub struct image.jpeg.SamplePlan { stride: u64, down_w: u32, down_h: u32, hr: u32, vr: u32, fancy: bool }
```

<div class="ref-item" id="image-jpeg-Scan"><a class="ref-name" href="#image-jpeg-Scan">image.jpeg.Scan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/types.blood#L107" target="_blank" rel="noopener" title="image.jpeg.Scan on GitHub">pkg/image/jpeg/types.blood ↗</a></div>

```blood sig
pub struct image.jpeg.Scan { components: std.Vec<ScanComponent>, ss: u32, se: u32, ah: u32, al: u32 }
```

<div class="ref-item" id="image-jpeg-ScanComponent"><a class="ref-name" href="#image-jpeg-ScanComponent">image.jpeg.ScanComponent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/types.blood#L95" target="_blank" rel="noopener" title="image.jpeg.ScanComponent on GitHub">pkg/image/jpeg/types.blood ↗</a></div>

```blood sig
pub struct image.jpeg.ScanComponent { index: u32, dc: u32, ac: u32 }
```

<div class="ref-item" id="image-jpeg-Segment"><a class="ref-name" href="#image-jpeg-Segment">image.jpeg.Segment</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/types.blood#L102" target="_blank" rel="noopener" title="image.jpeg.Segment on GitHub">pkg/image/jpeg/types.blood ↗</a></div>

```blood sig
pub struct image.jpeg.Segment { start: u64, end: u64 }
```

<div class="ref-item" id="image-JpegOptions"><a class="ref-name" href="#image-JpegOptions">image.JpegOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg.blood#L20" target="_blank" rel="noopener" title="image.JpegOptions on GitHub">pkg/image/jpeg.blood ↗</a></div>

```blood sig
pub struct image.JpegOptions { scale: u32, conversion: JpegConversion }
```

<div class="ref-item" id="image-Kernel"><a class="ref-name" href="#image-Kernel">image.Kernel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize.blood#L12" target="_blank" rel="noopener" title="image.Kernel on GitHub">pkg/image/resize.blood ↗</a></div>

```blood sig
pub struct image.Kernel { windows: std.Vec<Window>, weights: std.Vec<f64>, weights_i16: std.Vec<i16>, quad_weights: std.Vec<i16>, quad_offset: std.Vec<u32>, max_count: u32, max_norm: u64, i16_ok: bool, has_quads: bool }
```

Q14 Lanczos keeps premultiplied channels in full precision through both
passes. Integer weights and partial sums are exactly representable in f64;
opaque and bounded-norm translucent rasters run end-to-end in 256-bit
`i16x16.madd` (`VPMADDWD`) with exact split `(lo16, hi)` accumulation, and
exact-2x downscales interleave adjacent source rows into pair slots so every
horizontal and vertical multiply-add lowers to a single `VPMADDWD`.
Exception: opaque exact-2x downscales (`out_w >= 8`, `out_h >= 8`,
`out_w <= 131_072`) quantize the horizontal pass to centered Q7 (within 1 of
exact Q28).

<div class="ref-item" id="image-Limits"><a class="ref-name" href="#image-Limits">image.Limits</a><a class="ref-of" href="#of-image-Limits">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/types.blood#L55" target="_blank" rel="noopener" title="image.Limits on GitHub">pkg/image/types.blood ↗</a></div>

```blood sig
pub struct image.Limits { max_width: u32, max_height: u32, max_base64_bytes: u64, auto_resize: bool, background: u32, max_pixels: u64, max_chunks: u64 }
```

<div class="ref-members" id="of-image-Limits">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="image-Limits-default" data-of="image.Limits"><a class="ref-name" href="#image-Limits-default">image.Limits.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/types.blood#L65" target="_blank" rel="noopener" title="image.Limits.default on GitHub">pkg/image/types.blood ↗</a></div>

```blood sig
pub fn image.Limits.default() -> Limits
```

</div>

<div class="ref-item" id="image-LodCache"><a class="ref-name" href="#image-LodCache">image.LodCache</a><a class="ref-of" href="#of-image-LodCache">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/lod.blood#L89" target="_blank" rel="noopener" title="image.LodCache on GitHub">pkg/image/lod.blood ↗</a></div>

```blood sig
pub struct image.LodCache
```

Decoded LODs under a byte and entry budget, evicting the least recently loaded.
`resident` is always the sum of the entries' pixel bytes.
`head` is the least-recently-used index and `tail` is the most-recently-used index.

<div class="ref-members" id="of-image-LodCache">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="image-LodCache-get_view" data-of="image.LodCache"><a class="ref-name" href="#image-LodCache-get_view">image.LodCache.get_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/lod.blood#L108" target="_blank" rel="noopener" title="image.LodCache.get_view on GitHub">pkg/image/lod.blood ↗</a></div>

```blood sig
pub fn image.LodCache.get_view(c: LodCache, key: LodKey) -> Option<view Image>
```

Borrows the resident raster for `key` without changing its recency.

<div class="ref-item" id="image-LodCache-len" data-of="image.LodCache"><a class="ref-name" href="#image-LodCache-len">image.LodCache.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/lod.blood#L105" target="_blank" rel="noopener" title="image.LodCache.len on GitHub">pkg/image/lod.blood ↗</a></div>

```blood sig
pub fn image.LodCache.len(c: LodCache) -> u64
```

<div class="ref-item" id="image-LodCache-load" data-of="image.LodCache"><a class="ref-name" href="#image-LodCache-load">image.LodCache.load</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/lod.blood#L136" target="_blank" rel="noopener" title="image.LodCache.load on GitHub">pkg/image/lod.blood ↗</a></div>

```blood sig
pub fn image.LodCache.load(mut c: LodCache, bytes: [u8], target_w: u32, target_h: u32, caps: Caps) -> LodKey fails { Error }
```

Make the LOD of `bytes` covering `target_w x target_h` resident and return its key.
`caps` bounds the source header before any pixel is allocated, and a LOD larger
than the whole budget fails `PixelLimit` before decoding. A hit becomes most
recent; a miss decodes, downscales and evicts least recent entries until it fits.

<div class="ref-item" id="image-LodCache-new" data-of="image.LodCache"><a class="ref-name" href="#image-LodCache-new">image.LodCache.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/lod.blood#L99" target="_blank" rel="noopener" title="image.LodCache.new on GitHub">pkg/image/lod.blood ↗</a></div>

```blood sig
pub fn image.LodCache.new(limits: LodLimits) -> LodCache
```

<div class="ref-item" id="image-LodCache-stats" data-of="image.LodCache"><a class="ref-name" href="#image-LodCache-stats">image.LodCache.stats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/lod.blood#L101" target="_blank" rel="noopener" title="image.LodCache.stats on GitHub">pkg/image/lod.blood ↗</a></div>

```blood sig
pub fn image.LodCache.stats(c: LodCache) -> LodStats
```

<div class="ref-item" id="image-LodCache-used_bytes" data-of="image.LodCache"><a class="ref-name" href="#image-LodCache-used_bytes">image.LodCache.used_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/lod.blood#L103" target="_blank" rel="noopener" title="image.LodCache.used_bytes on GitHub">pkg/image/lod.blood ↗</a></div>

```blood sig
pub fn image.LodCache.used_bytes(c: LodCache) -> u64
```

</div>

<div class="ref-item" id="image-LodKey"><a class="ref-name" href="#image-LodKey">image.LodKey</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/lod.blood#L58" target="_blank" rel="noopener" title="image.LodKey on GitHub">pkg/image/lod.blood ↗</a></div>

```blood sig
pub struct image.LodKey { content: ContentDigest, lod: Lod }
```

`content` digests the encoded bytes, so equal files share entries whatever their path.

<div class="ref-item" id="image-LodLimits"><a class="ref-name" href="#image-LodLimits">image.LodLimits</a><a class="ref-of" href="#of-image-LodLimits">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/lod.blood#L61" target="_blank" rel="noopener" title="image.LodLimits on GitHub">pkg/image/lod.blood ↗</a></div>

```blood sig
pub struct image.LodLimits { max_bytes: u64, max_entries: u64 }
```

- `max_bytes: u64`: Resident RGBA bytes across every entry.

<div class="ref-members" id="of-image-LodLimits">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="image-LodLimits-default" data-of="image.LodLimits"><a class="ref-name" href="#image-LodLimits-default">image.LodLimits.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/lod.blood#L67" target="_blank" rel="noopener" title="image.LodLimits.default on GitHub">pkg/image/lod.blood ↗</a></div>

```blood sig
pub fn image.LodLimits.default() -> LodLimits
```

</div>

<div class="ref-item" id="image-LodStats"><a class="ref-name" href="#image-LodStats">image.LodStats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/lod.blood#L70" target="_blank" rel="noopener" title="image.LodStats on GitHub">pkg/image/lod.blood ↗</a></div>

```blood sig
pub struct image.LodStats { hits: u64, misses: u64, evictions: u64, evicted_bytes: u64 }
```

<div class="ref-item" id="image-png-FastBits"><a class="ref-name" href="#image-png-FastBits">image.png.FastBits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib.blood#L43" target="_blank" rel="noopener" title="image.png.FastBits on GitHub">pkg/image/png/zlib.blood ↗</a></div>

```blood sig
pub struct image.png.FastBits { at: u64, buf: u64, cnt: u64 }
```

<div class="ref-item" id="image-png-FastWriter"><a class="ref-name" href="#image-png-FastWriter">image.png.FastWriter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/encode.blood#L46" target="_blank" rel="noopener" title="image.png.FastWriter on GitHub">pkg/image/png/zlib/encode.blood ↗</a></div>

```blood sig
pub struct image.png.FastWriter { pos: u64, acc: u64, used: u64 }
```

<div class="ref-item" id="image-png-HuffScratch"><a class="ref-name" href="#image-png-HuffScratch">image.png.HuffScratch</a><a class="ref-of" href="#of-image-png-HuffScratch">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/encode.blood#L91" target="_blank" rel="noopener" title="image.png.HuffScratch on GitHub">pkg/image/png/zlib/encode.blood ↗</a></div>

```blood sig
pub struct image.png.HuffScratch
```

Reusable scratch state for per-block 10-bit canonical Huffman construction,
avoiding per-block heap allocation and stack `memset` calls.

<div class="ref-members" id="of-image-png-HuffScratch">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="image-png-HuffScratch-new" data-of="image.png.HuffScratch"><a class="ref-name" href="#image-png-HuffScratch-new">image.png.HuffScratch.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/encode.blood#L104" target="_blank" rel="noopener" title="image.png.HuffScratch.new on GitHub">pkg/image/png/zlib/encode.blood ↗</a></div>

```blood sig
pub fn image.png.HuffScratch.new() -> HuffScratch
```

</div>

<div class="ref-item" id="image-png-ResidualSampler"><a class="ref-name" href="#image-png-ResidualSampler">image.png.ResidualSampler</a><a class="ref-of" href="#of-image-png-ResidualSampler">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/encode.blood#L613" target="_blank" rel="noopener" title="image.png.ResidualSampler on GitHub">pkg/image/png/zlib/encode.blood ↗</a></div>

```blood sig
pub struct image.png.ResidualSampler
```

Incremental 3-byte repeat detector for sampling filtered rows without
materializing the full raw filtered raster.

<div class="ref-members" id="of-image-png-ResidualSampler">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="image-png-ResidualSampler-feed" data-of="image.png.ResidualSampler"><a class="ref-name" href="#image-png-ResidualSampler-feed">image.png.ResidualSampler.feed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/encode.blood#L624" target="_blank" rel="noopener" title="image.png.ResidualSampler.feed on GitHub">pkg/image/png/zlib/encode.blood ↗</a></div>

```blood sig
pub fn image.png.ResidualSampler.feed(mut r: ResidualSampler, data: [u8], max_samples: u64)
```

<div class="ref-item" id="image-png-ResidualSampler-is_photo" data-of="image.png.ResidualSampler"><a class="ref-name" href="#image-png-ResidualSampler-is_photo">image.png.ResidualSampler.is_photo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/encode.blood#L631" target="_blank" rel="noopener" title="image.png.ResidualSampler.is_photo on GitHub">pkg/image/png/zlib/encode.blood ↗</a></div>

```blood sig
pub fn image.png.ResidualSampler.is_photo(r: ResidualSampler) -> bool
```

<div class="ref-item" id="image-png-ResidualSampler-new" data-of="image.png.ResidualSampler"><a class="ref-name" href="#image-png-ResidualSampler-new">image.png.ResidualSampler.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/encode.blood#L619" target="_blank" rel="noopener" title="image.png.ResidualSampler.new on GitHub">pkg/image/png/zlib/encode.blood ↗</a></div>

```blood sig
pub fn image.png.ResidualSampler.new() -> ResidualSampler
```

</div>

<div class="ref-item" id="image-PngChunk"><a class="ref-name" href="#image-PngChunk">image.PngChunk</a><a class="ref-of" href="#of-image-PngChunk">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/probe.blood#L140" target="_blank" rel="noopener" title="image.PngChunk on GitHub">pkg/image/probe.blood ↗</a></div>

```blood sig
pub struct image.PngChunk
```

The probe validates the pre-IDAT chunks. Keep their byte ranges rather
than copying a palette or asking decode to rediscover it.

<div class="ref-members" id="of-image-PngChunk">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="image-PngChunk-check_crc" data-of="image.PngChunk"><a class="ref-name" href="#image-PngChunk-check_crc">image.PngChunk.check_crc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/probe.blood#L182" target="_blank" rel="noopener" title="image.PngChunk.check_crc on GitHub">pkg/image/probe.blood ↗</a></div>

```blood sig
pub fn image.PngChunk.check_crc(chunk: PngChunk, data: [u8]) fails { Error }
```

</div>

<div class="ref-item" id="image-PngFrame"><a class="ref-name" href="#image-PngFrame">image.PngFrame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/probe.blood#L143" target="_blank" rel="noopener" title="image.PngFrame on GitHub">pkg/image/probe.blood ↗</a></div>

```blood sig
pub struct image.PngFrame
```

<div class="ref-item" id="image-PpmCursor"><a class="ref-name" href="#image-PpmCursor">image.PpmCursor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/ppm.blood#L4" target="_blank" rel="noopener" title="image.PpmCursor on GitHub">pkg/image/ppm.blood ↗</a></div>

```blood sig
pub struct image.PpmCursor { at: u64, comments: u64 }
```

<div class="ref-item" id="image-Rect"><a class="ref-name" href="#image-Rect">image.Rect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/diff.blood#L5" target="_blank" rel="noopener" title="image.Rect on GitHub">pkg/image/diff.blood ↗</a></div>

```blood sig
pub struct image.Rect { x: u32, y: u32, w: u32, h: u32 }
```

A pixel rectangle, half-open on its right and bottom edges.

<div class="ref-item" id="image-Source"><a class="ref-name" href="#image-Source">image.Source</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/probe.blood#L78" target="_blank" rel="noopener" title="image.Source on GitHub">pkg/image/probe.blood ↗</a></div>

```blood sig
pub struct image.Source
```

<div class="ref-item" id="image-TgaEncodeOptions"><a class="ref-name" href="#image-TgaEncodeOptions">image.TgaEncodeOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/tga.blood#L25" target="_blank" rel="noopener" title="image.TgaEncodeOptions on GitHub">pkg/image/tga.blood ↗</a></div>

```blood sig
pub struct image.TgaEncodeOptions { color: TgaColor, compression: TgaCompression, origin: TgaOrigin }
```

Encoder options for `tga_encode`.

<div class="ref-item" id="image-TiffEncodeOptions"><a class="ref-name" href="#image-TiffEncodeOptions">image.TiffEncodeOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/tiff.blood#L31" target="_blank" rel="noopener" title="image.TiffEncodeOptions on GitHub">pkg/image/tiff.blood ↗</a></div>

```blood sig
pub struct image.TiffEncodeOptions { byte_order: TiffByteOrder, compression: TiffCompression, planar: TiffPlanar }
```

Encoder options for `tiff_encode` and `tiff_encode_16`.

<div class="ref-item" id="image-WebpFrame"><a class="ref-name" href="#image-WebpFrame">image.WebpFrame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/probe.blood#L53" target="_blank" rel="noopener" title="image.WebpFrame on GitHub">pkg/image/probe.blood ↗</a></div>

```blood sig
pub struct image.WebpFrame
```

Keep the offsets learned while validating a container. Decode and
normalize consume the same descriptor that inspect projects to Header.

<div class="ref-item" id="image-Window"><a class="ref-name" href="#image-Window">image.Window</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/pixels.blood#L6" target="_blank" rel="noopener" title="image.Window on GitHub">pkg/image/pixels.blood ↗</a></div>

```blood sig
pub struct image.Window { start: u32, offset: u32, count: u32 }
```


## Enums

<div class="ref-item" id="image-ColorType"><a class="ref-name" href="#image-ColorType">image.ColorType</a><a class="ref-of" href="#of-image-ColorType">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/types.blood#L75" target="_blank" rel="noopener" title="image.ColorType on GitHub">pkg/image/types.blood ↗</a></div>

```blood sig
pub enum image.ColorType { Gray, GrayAlpha, Rgb, Rgba }
```

Channel layout of tightly packed pixel samples.

<div class="ref-members" id="of-image-ColorType">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="image-ColorType-channels" data-of="image.ColorType"><a class="ref-name" href="#image-ColorType-channels">image.ColorType.channels</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/types.blood#L77" target="_blank" rel="noopener" title="image.ColorType.channels on GitHub">pkg/image/types.blood ↗</a></div>

```blood sig
pub fn image.ColorType.channels(c: ColorType) -> u8
```

<div class="ref-item" id="image-ColorType-has_alpha" data-of="image.ColorType"><a class="ref-name" href="#image-ColorType-has_alpha">image.ColorType.has_alpha</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/types.blood#L86" target="_blank" rel="noopener" title="image.ColorType.has_alpha on GitHub">pkg/image/types.blood ↗</a></div>

```blood sig
pub fn image.ColorType.has_alpha(c: ColorType) -> bool
```

</div>

<div class="ref-item" id="image-Error"><a class="ref-name" href="#image-Error">image.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/types.blood#L48" target="_blank" rel="noopener" title="image.Error on GitHub">pkg/image/types.blood ↗</a></div>

```blood sig
pub enum image.Error { Malformed, Unsupported, PixelLimit { w: u32, h: u32 } }
```

<div class="ref-item" id="image-Filter"><a class="ref-name" href="#image-Filter">image.Filter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resample.blood#L6" target="_blank" rel="noopener" title="image.Filter on GitHub">pkg/image/resample.blood ↗</a></div>

```blood sig
pub enum image.Filter { Nearest, Box, Bilinear, Hamming, Bicubic, Lanczos, Mks2013, Mks2021 }
```

Pillow-compatible RGBA8 resampling. Unlike resize's high-precision Lanczos3,
non-nearest filters round to premultiplied bytes between passes.

<div class="ref-item" id="image-Format"><a class="ref-name" href="#image-Format">image.Format</a><a class="ref-of" href="#of-image-Format">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/types.blood#L12" target="_blank" rel="noopener" title="image.Format on GitHub">pkg/image/types.blood ↗</a></div>

```blood sig
pub enum image.Format { Png, Jpeg, Gif, Webp, Bmp, Qoi, Ppm, Tga, Tiff }
```

<div class="ref-members" id="of-image-Format">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="image-Format-mime" data-of="image.Format"><a class="ref-name" href="#image-Format-mime">image.Format.mime</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/types.blood#L14" target="_blank" rel="noopener" title="image.Format.mime on GitHub">pkg/image/types.blood ↗</a></div>

```blood sig
pub fn image.Format.mime(f: Format) -> str
```

</div>

<div class="ref-item" id="image-GifDisposal"><a class="ref-name" href="#image-GifDisposal">image.GifDisposal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/gif.blood#L5" target="_blank" rel="noopener" title="image.GifDisposal on GitHub">pkg/image/gif.blood ↗</a></div>

```blood sig
pub enum image.GifDisposal { Unspecified, Keep, Background, Previous }
```

The graphic control extension specifies how to dispose of a displayed frame.

<div class="ref-item" id="image-JpegConversion"><a class="ref-name" href="#image-JpegConversion">image.JpegConversion</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg.blood#L17" target="_blank" rel="noopener" title="image.JpegConversion on GitHub">pkg/image/jpeg.blood ↗</a></div>

```blood sig
pub enum image.JpegConversion { Scalar, Pillow }
```

The scalar IJG range table folds samples to signed ten bits before
clipping; the native packed IDCT saturates directly. The two readers
also differ on whether to round the final CMYK product.

<div class="ref-item" id="image-KernelPack"><a class="ref-name" href="#image-KernelPack">image.KernelPack</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize.blood#L45" target="_blank" rel="noopener" title="image.KernelPack on GitHub">pkg/image/resize.blood ↗</a></div>

```blood sig
pub enum image.KernelPack { None, Quads16 }
```

<div class="ref-item" id="image-Lod"><a class="ref-name" href="#image-Lod">image.Lod</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/lod.blood#L9" target="_blank" rel="noopener" title="image.Lod on GitHub">pkg/image/lod.blood ↗</a></div>

```blood sig
pub enum image.Lod { Natural, Edge (u32) }
```

<div class="ref-item" id="image-NormalizeResult"><a class="ref-name" href="#image-NormalizeResult">image.NormalizeResult</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/types.blood#L165" target="_blank" rel="noopener" title="image.NormalizeResult on GitHub">pkg/image/types.blood ↗</a></div>

```blood sig
pub enum image.NormalizeResult { Unchanged, Content { bytes: std.Vec<u8>, mime: str }, SizeError { w: u32, h: u32, input_base64_bytes: u64 }, DecodeError, Unsupported }
```

<div class="ref-item" id="image-PngConversion"><a class="ref-name" href="#image-PngConversion">image.PngConversion</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png.blood#L6" target="_blank" rel="noopener" title="image.PngConversion on GitHub">pkg/image/png.blood ↗</a></div>

```blood sig
pub enum image.PngConversion { Libpng, Pillow }
```

`Libpng` matches png_set_strip_16 + png_set_tRNS_to_alpha.
`Pillow` matches Pillow 13's Image.convert("RGBA") for the same samples.

<div class="ref-item" id="image-Raster"><a class="ref-name" href="#image-Raster">image.Raster</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/probe.blood#L65" target="_blank" rel="noopener" title="image.Raster on GitHub">pkg/image/probe.blood ↗</a></div>

```blood sig
pub enum image.Raster { Png (PngFrame), Jpeg (image.jpeg.Frame), Bmp, Qoi, Gif, Vp8 (WebpFrame), Vp8L (WebpFrame), Ppm { maxval: u32, cursor: PpmCursor }, Tga, Tiff }
```

<div class="ref-item" id="image-SplitAlpha"><a class="ref-name" href="#image-SplitAlpha">image.SplitAlpha</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/split16.blood#L182" target="_blank" rel="noopener" title="image.SplitAlpha on GitHub">pkg/image/resize/split16.blood ↗</a></div>

```blood sig
pub enum image.SplitAlpha { Alpha, Opaque, SpeculativeOpaque }
```

<div class="ref-item" id="image-TgaColor"><a class="ref-name" href="#image-TgaColor">image.TgaColor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/tga.blood#L13" target="_blank" rel="noopener" title="image.TgaColor on GitHub">pkg/image/tga.blood ↗</a></div>

```blood sig
pub enum image.TgaColor { Gray, Rgb, Rgba }
```

Output channel layout written by `tga_encode`.

<div class="ref-item" id="image-TgaCompression"><a class="ref-name" href="#image-TgaCompression">image.TgaCompression</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/tga.blood#L17" target="_blank" rel="noopener" title="image.TgaCompression on GitHub">pkg/image/tga.blood ↗</a></div>

```blood sig
pub enum image.TgaCompression { Uncompressed, Rle }
```

Raster compression mode written by `tga_encode`.

<div class="ref-item" id="image-TgaOrigin"><a class="ref-name" href="#image-TgaOrigin">image.TgaOrigin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/tga.blood#L21" target="_blank" rel="noopener" title="image.TgaOrigin on GitHub">pkg/image/tga.blood ↗</a></div>

```blood sig
pub enum image.TgaOrigin { BottomLeft, TopLeft }
```

First-pixel row origin written by `tga_encode`.

<div class="ref-item" id="image-TiffByteOrder"><a class="ref-name" href="#image-TiffByteOrder">image.TiffByteOrder</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/tiff.blood#L19" target="_blank" rel="noopener" title="image.TiffByteOrder on GitHub">pkg/image/tiff.blood ↗</a></div>

```blood sig
pub enum image.TiffByteOrder { Little, Big }
```

Byte order declared by the TIFF header (`II` little endian or `MM` big endian).

<div class="ref-item" id="image-TiffCompression"><a class="ref-name" href="#image-TiffCompression">image.TiffCompression</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/tiff.blood#L23" target="_blank" rel="noopener" title="image.TiffCompression on GitHub">pkg/image/tiff.blood ↗</a></div>

```blood sig
pub enum image.TiffCompression { Uncompressed, PackBits, Deflate }
```

Strip compression written by `tiff_encode` and `tiff_encode_16`.

<div class="ref-item" id="image-TiffPlanar"><a class="ref-name" href="#image-TiffPlanar">image.TiffPlanar</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/tiff.blood#L27" target="_blank" rel="noopener" title="image.TiffPlanar on GitHub">pkg/image/tiff.blood ↗</a></div>

```blood sig
pub enum image.TiffPlanar { Chunky, Planar }
```

Sample organization across strips.

<div class="ref-item" id="image-Vp8Rendering"><a class="ref-name" href="#image-Vp8Rendering">image.Vp8Rendering</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/vp8/yuv.blood#L647" target="_blank" rel="noopener" title="image.Vp8Rendering on GitHub">pkg/image/vp8/yuv.blood ↗</a></div>

```blood sig
pub enum image.Vp8Rendering { Fancy, Point, ImageRs }
```


## Functions

<div class="ref-item" id="image-abi-c_normalize"><a class="ref-name" href="#image-abi-c_normalize">image.abi.c_normalize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/abi.blood#L67" target="_blank" rel="noopener" title="image.abi.c_normalize on GitHub">pkg/image/abi.blood ↗</a></div>

```blood sig
pub fn image.abi.c_normalize(bytes: [u8], max_width: u32, max_height: u32, max_base64_bytes: u64, max_pixels: u32, auto_resize: bool, background: u32, mut out: [u8]) -> i64
```

Normalized content is returned in caller-owned storage: zero means unchanged, a positive
value is the encoded byte count, and a negative value is the negated probe-style status.
Size errors also leave width/height/input-base64-length in the 16-byte output record.

<div class="ref-item" id="image-abi-c_probe"><a class="ref-name" href="#image-abi-c_probe">image.abi.c_probe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/abi.blood#L45" target="_blank" rel="noopener" title="image.abi.c_probe on GitHub">pkg/image/abi.blood ↗</a></div>

```blood sig
pub fn image.abi.c_probe(bytes: [u8], max_pixels: u32, mut out: [u8]) -> i32
```

Writes width, height, format, source channels, and the alpha hint into a caller-owned
16-byte little-endian record. No allocation is proportional to image dimensions.

<div class="ref-item" id="image-bmp_decode_dib"><a class="ref-name" href="#image-bmp_decode_dib">image.bmp_decode_dib</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/bmp.blood#L232" target="_blank" rel="noopener" title="image.bmp_decode_dib on GitHub">pkg/image/bmp.blood ↗</a></div>

```blood sig
pub fn image.bmp_decode_dib(dib: [u8], caps: Caps) -> Image fails { Error }
```

Decodes a headerless Windows DIB (`CF_DIB` or `CF_DIBV5`, starting directly at the DIB header
without a 14-byte `BITMAPFILEHEADER`) into tightly packed straight RGBA8 pixels.
Supports `BI_RGB`, `BI_RLE8`, `BI_RLE4`, `BI_BITFIELDS`, and bottom-up `BI_ALPHABITFIELDS` (6),
including 40-byte external masks and the duplicated 12-byte RGB mask block produced by
Windows-synthesized `CF_DIBV5`. Per MSDN, 32-bit `BI_RGB` ignores the high byte (always opaque
255), including on V4/V5 headers. Bitfield alpha is returned verbatim without un-premultiplying;
note that some Windows clipboard producers write zeroed or uninitialized alpha bytes.

<div class="ref-item" id="image-bmp_encode"><a class="ref-name" href="#image-bmp_encode">image.bmp_encode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/bmp/encode.blood#L9" target="_blank" rel="noopener" title="image.bmp_encode on GitHub">pkg/image/bmp/encode.blood ↗</a></div>

```blood sig
pub fn image.bmp_encode(source: view Image) -> Vec<u8> fails { Error }
```

Encodes an RGBA8 frame as a bottom-up 32-bit BI_BITFIELDS BMP with a BITMAPV4HEADER whose
explicit BGRA masks keep RGB hidden under alpha 0. Rejects a source whose byte count is not
exactly four bytes per pixel; a 32-bit row needs no padding.

<div class="ref-item" id="image-cabi-c_normalize"><a class="ref-name" href="#image-cabi-c_normalize">image.cabi.c_normalize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/cabi/abi.blood#L14" target="_blank" rel="noopener" title="image.cabi.c_normalize on GitHub">pkg/image/cabi/abi.blood ↗</a></div>

```blood sig
pub fn image.cabi.c_normalize(bytes: [u8], max_width: u32, max_height: u32, max_base64_bytes: u64, max_pixels: u32, auto_resize: bool, background: u32, mut out: [u8]) -> i64
```

Normalized content is returned in caller-owned storage: zero means unchanged, a positive
value is the encoded byte count, and a negative value is the negated probe-style status.
Size errors also leave width/height/input-base64-length in the 16-byte output record.

<div class="ref-item" id="image-cabi-c_probe"><a class="ref-name" href="#image-cabi-c_probe">image.cabi.c_probe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/cabi/abi.blood#L6" target="_blank" rel="noopener" title="image.cabi.c_probe on GitHub">pkg/image/cabi/abi.blood ↗</a></div>

```blood sig
pub fn image.cabi.c_probe(bytes: [u8], max_pixels: u32, mut out: [u8]) -> i32
```

Writes width, height, format, source channels, and the alpha hint into a caller-owned
16-byte little-endian record. No allocation is proportional to image dimensions.

<div class="ref-item" id="image-cabi-c_root"><a class="ref-name" href="#image-cabi-c_root">image.cabi.c_root</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/cabi/abi.blood#L38" target="_blank" rel="noopener" title="image.cabi.c_root on GitHub">pkg/image/cabi/abi.blood ↗</a></div>

```blood sig
pub fn image.cabi.c_root() -> u32
```

Keep-alive root for builds rooted at the ABI package.

<div class="ref-item" id="image-clip4"><a class="ref-name" href="#image-clip4">image.clip4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/pixels.blood#L64" target="_blank" rel="noopener" title="image.clip4 on GitHub">pkg/image/pixels.blood ↗</a></div>

```blood sig
pub fn image.clip4(value: simd<i32, 4>) -> simd<i32, 4>
```

<div class="ref-item" id="image-clip8"><a class="ref-name" href="#image-clip8">image.clip8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/pixels.blood#L72" target="_blank" rel="noopener" title="image.clip8 on GitHub">pkg/image/pixels.blood ↗</a></div>

```blood sig
pub fn image.clip8(value: simd<i32, 8>) -> simd<i32, 8>
```

<div class="ref-item" id="image-crop"><a class="ref-name" href="#image-crop">image.crop</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resample.blood#L484" target="_blank" rel="noopener" title="image.crop on GitHub">pkg/image/resample.blood ↗</a></div>

```blood sig
pub fn image.crop(source: view Image, rect: Rect) -> Image fails { Error }
```

Copies the half-open pixel rectangle `rect` out of `source` into a tightly packed RGBA8 image,
preserving RGB channels behind zero alpha. Checks zero dimensions (`Unsupported`), then
`source` size and packing up to `MAX_RASTER_PIXELS` (`PixelLimit` / `Malformed`), then
`rect` bounds (`Malformed`).

<div class="ref-item" id="image-decode"><a class="ref-name" href="#image-decode">image.decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/decode.blood#L60" target="_blank" rel="noopener" title="image.decode on GitHub">pkg/image/decode.blood ↗</a></div>

```blood sig
pub fn image.decode(bytes: [u8], caps: Caps) -> Image fails { Error }
```

<div class="ref-item" id="image-decode_into"><a class="ref-name" href="#image-decode_into">image.decode_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/decode.blood#L69" target="_blank" rel="noopener" title="image.decode_into on GitHub">pkg/image/decode.blood ↗</a></div>

```blood sig
pub fn image.decode_into(bytes: [u8], caps: Caps, mut out: Vec<u8>) -> Header fails { Error }
```

Decodes `bytes` as tightly packed RGBA8 pixels appended onto `out` and returns the image
header. Clear `out` first to reuse its capacity across calls; on failure `out` is unchanged.

<div class="ref-item" id="image-decode_jpeg_into"><a class="ref-name" href="#image-decode_jpeg_into">image.decode_jpeg_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/decode.blood#L79" target="_blank" rel="noopener" title="image.decode_jpeg_into on GitHub">pkg/image/decode.blood ↗</a></div>

```blood sig
pub fn image.decode_jpeg_into(bytes: [u8], caps: Caps, options: JpegOptions, mut out: Vec<u8>) -> (u32, u32) fails { Error }
```

Decodes a JPEG frame with `options` appended onto `out` as RGBA8 pixels and returns `(w, h)`.
Clear `out` first to reuse its capacity across calls; on failure `out` is unchanged.

<div class="ref-item" id="image-decode_source"><a class="ref-name" href="#image-decode_source">image.decode_source</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/decode.blood#L164" target="_blank" rel="noopener" title="image.decode_source on GitHub">pkg/image/decode.blood ↗</a></div>

```blood sig
pub fn image.decode_source(bytes: [u8], move source: Source, caps: Caps, rendering: Vp8Rendering) -> Image fails { Error }
```

<div class="ref-item" id="image-decode_source_into"><a class="ref-name" href="#image-decode_source_into">image.decode_source_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/decode.blood#L171" target="_blank" rel="noopener" title="image.decode_source_into on GitHub">pkg/image/decode.blood ↗</a></div>

```blood sig
pub fn image.decode_source_into(bytes: [u8], move source: Source, caps: Caps, rendering: Vp8Rendering, mut out: Vec<u8>) -> Header fails { Error }
```

Decodes a probed `source` as tightly packed RGBA8 pixels appended onto `out` and returns its
header. On failure `out` is left unchanged.

<div class="ref-item" id="image-diff"><a class="ref-name" href="#image-diff">image.diff</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/diff.blood#L40" target="_blank" rel="noopener" title="image.diff on GitHub">pkg/image/diff.blood ↗</a></div>

```blood sig
pub fn image.diff(expected: view Image, actual: view Image, options: DiffOptions) -> DiffReport fails { Error }
```

Compare two RGBA8 frames of the same size. Invalid buffers fail `Malformed` or
`Unsupported` as in `resize`; frames of different sizes fail `Unsupported`.

<div class="ref-item" id="image-dup_i16x8"><a class="ref-name" href="#image-dup_i16x8">image.dup_i16x8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/simd.blood#L412" target="_blank" rel="noopener" title="image.dup_i16x8 on GitHub">pkg/image/resize/simd.blood ↗</a></div>

```blood sig
pub fn image.dup_i16x8(v: simd<i16, 8>) -> simd<i16, 16>
```

Duplicate a 16-byte `i16x8` into both 128-bit lanes of `i16x16` (`vbroadcasti128`; total).

<div class="ref-item" id="image-emit_alpha_i32_row"><a class="ref-name" href="#image-emit_alpha_i32_row">image.emit_alpha_i32_row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/vfirst.blood#L272" target="_blank" rel="noopener" title="image.emit_alpha_i32_row on GitHub">pkg/image/resize/vfirst.blood ↗</a></div>

```blood sig
pub fn image.emit_alpha_i32_row(src_i32: [i32], out_w: u64, mut out_row: [u8])
```

Unpremultiply `out_w` premultiplied `i32` RGBA pixels into `out_row` (8-px AVX2 + scalar tail).

<div class="ref-item" id="image-emit_unpremul_i32_strip"><a class="ref-name" href="#image-emit_unpremul_i32_strip">image.emit_unpremul_i32_strip</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/simd.blood#L435" target="_blank" rel="noopener" title="image.emit_unpremul_i32_strip on GitHub">pkg/image/resize/simd.blood ↗</a></div>

```blood sig
pub fn image.emit_unpremul_i32_strip(src: [i32], ng8: u64, mut dst: [u8])
```

Unpremultiply `ng8` groups of 8 linear RGBA `i32` pixels (`32` `i32`s each) into `dst`,
gathering alphas in 256-bit in-lane order `[a0, a2, a4, a6 | a1, a3, a5, a7]` so each
reciprocal broadcasts with one `vpshufd` (zero `vpermps` / mask loads) and one 32-byte store.

<div class="ref-item" id="image-emit_unpremul_planar_row"><a class="ref-name" href="#image-emit_unpremul_planar_row">image.emit_unpremul_planar_row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/simd.blood#L490" target="_blank" rel="noopener" title="image.emit_unpremul_planar_row on GitHub">pkg/image/resize/simd.blood ↗</a></div>

```blood sig
pub fn image.emit_unpremul_planar_row(cr: [i32], cg: [i32], cb: [i32], ca: [i32], ng8: u64, mut dst: [u8])
```

Unpremultiply `ng8` groups of 8 planar `i32` RGBA pixels into packed RGBA8 `dst` (1 `vdivps`/8 px).

<div class="ref-item" id="image-entropy-canonical"><a class="ref-name" href="#image-entropy-canonical">image.entropy.canonical</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/entropy.blood#L49" target="_blank" rel="noopener" title="image.entropy.canonical on GitHub">pkg/image/entropy.blood ↗</a></div>

```blood sig
pub fn image.entropy.canonical(freq: [u32], limit: u32) -> Option<Codes>
```

The largest alphabet has 280 leaves / 559 nodes. Internal nodes follow
both children so one backwards walk assigns all depths. Leaves are
radix-sorted by weight and merged through two sorted queues, so each
tree build is O(n) rather than rescanning the active set per pop.
If a code is too long, halve the weights, keeping every live symbol.
The balanced end of that sequence always fits (19 symbols at 7 bits,
or 280 at 15 bits). Returns `.None` when `freq.len() > 280`, `limit`
is outside `1..=15`, or more than `1 << limit` symbols are non-zero.

<div class="ref-item" id="image-entropy-reverse_code"><a class="ref-name" href="#image-entropy-reverse_code">image.entropy.reverse_code</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/entropy.blood#L13" target="_blank" rel="noopener" title="image.entropy.reverse_code on GitHub">pkg/image/entropy.blood ↗</a></div>

```blood sig
pub fn image.entropy.reverse_code(bits: u32, length: u32) -> u32
```

<div class="ref-item" id="image-expand_rgb"><a class="ref-name" href="#image-expand_rgb">image.expand_rgb</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/pixels.blood#L98" target="_blank" rel="noopener" title="image.expand_rgb on GitHub">pkg/image/pixels.blood ↗</a></div>

```blood sig
pub fn image.expand_rgb(rgb: [u8], mut rgba: [u8], offset: u64, bgr: bool)
```

Expand four RGB triples per shuffle. The last four bytes of a vector
load are lookahead only; leave the final pixels to the bounded tail.

<div class="ref-item" id="image-expand4"><a class="ref-name" href="#image-expand4">image.expand4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/pixels.blood#L34" target="_blank" rel="noopener" title="image.expand4 on GitHub">pkg/image/pixels.blood ↗</a></div>

```blood sig
pub fn image.expand4(data: [u8], at: u64) -> simd<i32, 4>
```

<div class="ref-item" id="image-expand8"><a class="ref-name" href="#image-expand8">image.expand8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/pixels.blood#L49" target="_blank" rel="noopener" title="image.expand8 on GitHub">pkg/image/pixels.blood ↗</a></div>

```blood sig
pub fn image.expand8(data: [u8], at: u64) -> simd<i32, 8>
```

Zero-extend 8 contiguous bytes from `data[at..at + 8]` into 8 `i32` lanes.
Lowers to a single `load_u64_le` bounds check and one `VPMOVZXBD` on AVX2.

<div class="ref-item" id="image-flatten_rgba"><a class="ref-name" href="#image-flatten_rgba">image.flatten_rgba</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/flatten.blood#L53" target="_blank" rel="noopener" title="image.flatten_rgba on GitHub">pkg/image/flatten.blood ↗</a></div>

```blood sig
pub fn image.flatten_rgba(source: view Image, background: u32) -> Image fails { Error }
```

Blend straight RGBA8 onto the low 24 bits of 0xRRGGBB. The result is opaque.

<div class="ref-item" id="image-flush_planar_alpha_blk"><a class="ref-name" href="#image-flush_planar_alpha_blk">image.flush_planar_alpha_blk</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/split16/vert.blood#L230" target="_blank" rel="noopener" title="image.flush_planar_alpha_blk on GitHub">pkg/image/resize/split16/vert.blood ↗</a></div>

```blood sig
pub fn image.flush_planar_alpha_blk(pr: [i32], pg: [i32], pb: [i32], pa: [i32], blk: u64, mut out_row: [u8], out_at: u64)
```

<div class="ref-item" id="image-gif_encode"><a class="ref-name" href="#image-gif_encode">image.gif_encode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/gif/encode.blood#L9" target="_blank" rel="noopener" title="image.gif_encode on GitHub">pkg/image/gif/encode.blood ↗</a></div>

```blood sig
pub fn image.gif_encode(source: view Image) -> Vec<u8> fails { Error }
```

Encodes one RGBA image as a single-frame GIF89a with a global colour table. A source is
representable when every alpha sample is 0 or 255, at most 256 distinct RGBA colours occur,
and every transparent pixel shares one hidden RGB triplet. The result is exact for those
sources: decode returns the same pixels, hidden colour included. Unrepresentable colour or
alpha is refused as Unsupported; dimensions outside a u16 or the decoder's default pixel
budget are refused as PixelLimit.

<div class="ref-item" id="image-gif_next"><a class="ref-name" href="#image-gif_next">image.gif_next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/gif.blood#L450" target="_blank" rel="noopener" title="image.gif_next on GitHub">pkg/image/gif.blood ↗</a></div>

```blood sig
pub fn image.gif_next(data: [u8], mut r: GifReader) -> Option<GifFrame> fails { Error }
```

Pass the same stream used by gif_open on every call. A successful step
replaces `reader.frame()`; the trailer returns None and leaves the last frame.

<div class="ref-item" id="image-gif_open"><a class="ref-name" href="#image-gif_open">image.gif_open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/gif.blood#L568" target="_blank" rel="noopener" title="image.gif_open on GitHub">pkg/image/gif.blood ↗</a></div>

```blood sig
pub fn image.gif_open(data: [u8], caps: Caps) -> GifReader fails { Error }
```

Opens a bounded animation cursor. The header is validated by `inspect`, so the canvas is
never larger than `caps.max_pixels`; each frame's own pixel count is checked before its index
buffer is allocated. Later frames that reach past the canvas are clipped, as browsers do.

<div class="ref-item" id="image-horiz_1row_split16_alpha"><a class="ref-name" href="#image-horiz_1row_split16_alpha">image.horiz_1row_split16_alpha</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/split16/horiz.blood#L467" target="_blank" rel="noopener" title="image.horiz_1row_split16_alpha on GitHub">pkg/image/resize/split16/horiz.blood ↗</a></div>

```blood sig
pub fn image.horiz_1row_split16_alpha(src_row: [u8], pm0: [u8], span_lo: u32, windows: [Window], weights: [i16], q_weights: [i16], q_offset: [u32], has_quads: bool, bw: u32, mut cache: [u8], c0: u64)
```

Single-row alpha horizontal pass (tail rows or `!has_quads` fallback).

<div class="ref-item" id="image-horiz_1row_split16_opaque"><a class="ref-name" href="#image-horiz_1row_split16_opaque">image.horiz_1row_split16_opaque</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/split16/horiz.blood#L424" target="_blank" rel="noopener" title="image.horiz_1row_split16_opaque on GitHub">pkg/image/resize/split16/horiz.blood ↗</a></div>

```blood sig
pub fn image.horiz_1row_split16_opaque(r0: [u8], span_lo: u32, windows: [Window], weights: [i16], q_weights: [i16], q_offset: [u32], has_quads: bool, bw: u32, mut cache: [u8], c0: u64)
```

Single-row opaque horizontal pass (tail rows or `!has_quads` fallback).

<div class="ref-item" id="image-horiz_1row_vfirst"><a class="ref-name" href="#image-horiz_1row_vfirst">image.horiz_1row_vfirst</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/vfirst.blood#L212" target="_blank" rel="noopener" title="image.horiz_1row_vfirst on GitHub">pkg/image/resize/vfirst.blood ↗</a></div>

```blood sig
pub fn image.horiz_1row_vfirst(lo_row: [u8], hi_row: [u8], windows: [Window], q_weights: [i16], q_offset: [u32], out_w: u32, mode: SplitAlpha, mut out_row: [u8], mut dst_i32: [i32])
```

Emit one single horizontal row from linear split-16 buffers (`out_row` RGBA8 for opaque,
or `dst_i32` premultiplied `i32` for alpha).

<div class="ref-item" id="image-horiz_2x_sym10_q14"><a class="ref-name" href="#image-horiz_2x_sym10_q14">image.horiz_2x_sym10_q14</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resample/horizontal.blood#L183" target="_blank" rel="noopener" title="image.horiz_2x_sym10_q14 on GitHub">pkg/image/resample/horizontal.blood ↗</a></div>

```blood sig
pub fn image.horiz_2x_sym10_q14(s_all: [u8], ws: [u8], groups: u64, mut dst: [u8], d_off: u64) -> bool
```

<div class="ref-item" id="image-horiz_2x_sym4_q14"><a class="ref-name" href="#image-horiz_2x_sym4_q14">image.horiz_2x_sym4_q14</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resample/horizontal.blood#L84" target="_blank" rel="noopener" title="image.horiz_2x_sym4_q14 on GitHub">pkg/image/resample/horizontal.blood ↗</a></div>

```blood sig
pub fn image.horiz_2x_sym4_q14(s_all: [u8], ws: [u8], groups: u64, mut dst: [u8], d_off: u64) -> bool
```

<div class="ref-item" id="image-horiz_2x_sym8_q14"><a class="ref-name" href="#image-horiz_2x_sym8_q14">image.horiz_2x_sym8_q14</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resample/horizontal.blood#L130" target="_blank" rel="noopener" title="image.horiz_2x_sym8_q14 on GitHub">pkg/image/resample/horizontal.blood ↗</a></div>

```blood sig
pub fn image.horiz_2x_sym8_q14(s_all: [u8], ws: [u8], groups: u64, mut dst: [u8], d_off: u64) -> bool
```

<div class="ref-item" id="image-horiz_4rows_pairs"><a class="ref-name" href="#image-horiz_4rows_pairs">image.horiz_4rows_pairs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resample/horizontal.blood#L647" target="_blank" rel="noopener" title="image.horiz_4rows_pairs on GitHub">pkg/image/resample/horizontal.blood ↗</a></div>

```blood sig
pub fn image.horiz_4rows_pairs(r0: [u8], r1: [u8], r2: [u8], r3: [u8], windows: [Window], weights: [i32], pw: [i32], po: [u32], mut dst: [u8], o0: u64, o1: u64, o2: u64, o3: u64)
```

Fast 4-row paired horizontal pass (no `has_pairs` branch; pre-sliced 2x-unrolled loop over
zero-padded odd tap pairs; eliminates odd-tap branch and inner bounds checks for interior pixels).

<div class="ref-item" id="image-horiz_4rows_split16_alpha"><a class="ref-name" href="#image-horiz_4rows_split16_alpha">image.horiz_4rows_split16_alpha</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/split16/horiz.blood#L364" target="_blank" rel="noopener" title="image.horiz_4rows_split16_alpha on GitHub">pkg/image/resize/split16/horiz.blood ↗</a></div>

```blood sig
pub fn image.horiz_4rows_split16_alpha(pm0: [u8], pm1: [u8], pm2: [u8], pm3: [u8], span_lo: u32, windows: [Window], q_weights: [i16], q_offset: [u32], bw: u32, mut cache: [u8], c0: u64, c1: u64, c2: u64, c3: u64)
```

4-row alpha horizontal pass reading single-pass padded linear centered-`i16` buffers (inlined loop).

<div class="ref-item" id="image-horiz_4rows_split16_opaque"><a class="ref-name" href="#image-horiz_4rows_split16_opaque">image.horiz_4rows_split16_opaque</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/split16/horiz.blood#L252" target="_blank" rel="noopener" title="image.horiz_4rows_split16_opaque on GitHub">pkg/image/resize/split16/horiz.blood ↗</a></div>

```blood sig
pub fn image.horiz_4rows_split16_opaque(r0: [u8], r1: [u8], r2: [u8], r3: [u8], span_lo: u32, windows: [Window], weights: [i16], q_weights: [i16], q_offset: [u32], bw: u32, mut cache: [u8], c0: u64, c1: u64, c2: u64, c3: u64)
```

Unstaged 4-row opaque horizontal pass with inlined quad loop and 4-pixel coalesced cache-line stores.
Alpha verification runs afterward on warm L2 source rows via `opaque_fast` instead of per-quad `vpand`.

<div class="ref-item" id="image-horiz_4rows_vfirst_alpha"><a class="ref-name" href="#image-horiz_4rows_vfirst_alpha">image.horiz_4rows_vfirst_alpha</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/vfirst.blood#L119" target="_blank" rel="noopener" title="image.horiz_4rows_vfirst_alpha on GitHub">pkg/image/resize/vfirst.blood ↗</a></div>

```blood sig
pub fn image.horiz_4rows_vfirst_alpha(tmp_lo: [u8], tmp_hi: [u8], row_stride: u64, row_need: u64, windows: [Window], q_weights: [i16], q_offset: [u32], out_w: u32, mut dst_i32: [i32], row_i32_stride: u64)
```

Horizontal 4-row alpha pass writing premultiplied rounded `i32` rows (stride `row_i32_stride`)
so callers finish each row with 8-pixel AVX2 `emit_unpremul_i32_strip`.

<div class="ref-item" id="image-horiz_4rows_vfirst_opaque"><a class="ref-name" href="#image-horiz_4rows_vfirst_opaque">image.horiz_4rows_vfirst_opaque</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/vfirst.blood#L30" target="_blank" rel="noopener" title="image.horiz_4rows_vfirst_opaque on GitHub">pkg/image/resize/vfirst.blood ↗</a></div>

```blood sig
pub fn image.horiz_4rows_vfirst_opaque(tmp_lo: [u8], tmp_hi: [u8], row_stride: u64, row_need: u64, windows: [Window], q_weights: [i16], q_offset: [u32], out_w: u32, mut out: [u8], out_stride: u64)
```

Horizontal 4-row opaque pass from vertical-first linear split-16 buffers directly to RGBA8 `out`.
Uses 8 `i32x8` accumulators (`l0..l3`, `h0..h3`), 1 weight vector, and 1 shuffle mask (0 spills),
initializing accumulators directly from quad 0 to skip 8 `vpxor` + 8 `vpaddd` per pixel.

<div class="ref-item" id="image-horiz_8rows_pairs"><a class="ref-name" href="#image-horiz_8rows_pairs">image.horiz_8rows_pairs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resample/h8.blood#L6" target="_blank" rel="noopener" title="image.horiz_8rows_pairs on GitHub">pkg/image/resample/h8.blood ↗</a></div>

```blood sig
pub fn image.horiz_8rows_pairs(src: [u8], s0_off: u64, src_stride: u64, row_bytes: u64, windows: [Window], weights: [i32], pw: [i32], po: [u32], mut dst: [u8], d_offs: [u64; 8])
```

Fast 8-row paired horizontal pass sharing weight loads, window lookups, and loop control across
8 consecutive source rows (8 `i32x8` accumulators, pre-sliced 2x-unrolled loop over zero-padded pairs).

<div class="ref-item" id="image-horiz_8rows_split16_alpha"><a class="ref-name" href="#image-horiz_8rows_split16_alpha">image.horiz_8rows_split16_alpha</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/split16/horiz.blood#L135" target="_blank" rel="noopener" title="image.horiz_8rows_split16_alpha on GitHub">pkg/image/resize/split16/horiz.blood ↗</a></div>

```blood sig
pub fn image.horiz_8rows_split16_alpha(pm_buf: [u8], pm_stride: u64, pm_row_need: u64, span_lo: u32, windows: [Window], q_weights: [i16], q_offset: [u32], bw: u32, mut cache: [u8], c_offs: [u64; 8])
```

8-row alpha horizontal pass reading padded linear centered-`i16` rows from `pm_buf`.
Keeps 8 `i32x8` accumulators plus 1 weight vector and 1 shuffle mask live (no YMM spills).

<div class="ref-item" id="image-horiz_8rows_split16_opaque"><a class="ref-name" href="#image-horiz_8rows_split16_opaque">image.horiz_8rows_split16_opaque</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/split16/horiz.blood#L4" target="_blank" rel="noopener" title="image.horiz_8rows_split16_opaque on GitHub">pkg/image/resize/split16/horiz.blood ↗</a></div>

```blood sig
pub fn image.horiz_8rows_split16_opaque(src: [u8], a0: u64, src_stride: u64, span_b: u64, span_lo: u32, windows: [Window], weights: [i16], q_weights: [i16], q_offset: [u32], bw: u32, mut cache: [u8], c_offs: [u64; 8])
```

<div class="ref-item" id="image-i16x16_to_u8x32"><a class="ref-name" href="#image-i16x16_to_u8x32">image.i16x16_to_u8x32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/simd.blood#L263" target="_blank" rel="noopener" title="image.i16x16_to_u8x32 on GitHub">pkg/image/resize/simd.blood ↗</a></div>

```blood sig
pub fn image.i16x16_to_u8x32(v: simd<i16, 16>) -> simd<u8, 32>
```

Zero-cost bitcast of `i16x16` to `u8x32` (total; LLVM SROA removes the staging array).

<div class="ref-item" id="image-image_source"><a class="ref-name" href="#image-image_source">image.image_source</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/probe.blood#L106" target="_blank" rel="noopener" title="image.image_source on GitHub">pkg/image/probe.blood ↗</a></div>

```blood sig
pub fn image.image_source(bytes: [u8], caps: Caps) -> Source fails { Error }
```

Checks `bytes` and returns a `Source` for `decode_source`, which needs the same `bytes`.

<div class="ref-item" id="image-inspect"><a class="ref-name" href="#image-inspect">image.inspect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/probe.blood#L100" target="_blank" rel="noopener" title="image.inspect on GitHub">pkg/image/probe.blood ↗</a></div>

```blood sig
pub fn image.inspect(bytes: [u8], caps: Caps) -> Header fails { Error }
```

<div class="ref-item" id="image-jpeg_decode"><a class="ref-name" href="#image-jpeg_decode">image.jpeg_decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg.blood#L27" target="_blank" rel="noopener" title="image.jpeg_decode on GitHub">pkg/image/jpeg.blood ↗</a></div>

```blood sig
pub fn image.jpeg_decode(bytes: [u8], caps: Caps, scale: u32) -> Image fails { Error }
```

Scaled JPEG, in eighths. The portable scaled ABI uses scalar IJG range
limiting and truncating CMYK. Use jpeg_decode_with for Pillow rounding.

<div class="ref-item" id="image-jpeg_decode_with"><a class="ref-name" href="#image-jpeg_decode_with">image.jpeg_decode_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg.blood#L32" target="_blank" rel="noopener" title="image.jpeg_decode_with on GitHub">pkg/image/jpeg.blood ↗</a></div>

```blood sig
pub fn image.jpeg_decode_with(bytes: [u8], caps: Caps, options: JpegOptions) -> Image fails { Error }
```

Decode at 1, 2, 4 or 8 eighths. The defaults match image.decode.

<div class="ref-item" id="image-jpeg_encode"><a class="ref-name" href="#image-jpeg_encode">image.jpeg_encode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg.blood#L3" target="_blank" rel="noopener" title="image.jpeg_encode on GitHub">pkg/image/jpeg.blood ↗</a></div>

```blood sig
pub fn image.jpeg_encode(source: Image, quality: u32) -> Vec<u8> fails { Error }
```

<div class="ref-item" id="image-jpeg_encode_420"><a class="ref-name" href="#image-jpeg_encode_420">image.jpeg_encode_420</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg.blood#L9" target="_blank" rel="noopener" title="image.jpeg_encode_420 on GitHub">pkg/image/jpeg.blood ↗</a></div>

```blood sig
pub fn image.jpeg_encode_420(source: Image, quality: u32) -> Vec<u8> fails { Error }
```

Baseline JPEG with one chroma sample per 2×2 luma block. Like
jpeg_encode, accepts quality 1–100 and ignores the alpha channel.

<div class="ref-item" id="image-jpeg-block_ac_nz_mask"><a class="ref-name" href="#image-jpeg-block_ac_nz_mask">image.jpeg.block_ac_nz_mask</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/entropy/scans.blood#L70" target="_blank" rel="noopener" title="image.jpeg.block_ac_nz_mask on GitHub">pkg/image/jpeg/entropy/scans.blood ↗</a></div>

```blood sig
pub fn image.jpeg.block_ac_nz_mask(coeffs: [i16], base: u64, positions: view [u64; 2048]) -> u64
```

Zigzag-ordered bitmask of nonzero AC coefficients in `coeffs[base..base + 64]`.

<div class="ref-item" id="image-jpeg-block_ac_nz_mask_banded"><a class="ref-name" href="#image-jpeg-block_ac_nz_mask_banded">image.jpeg.block_ac_nz_mask_banded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/entropy/scans.blood#L80" target="_blank" rel="noopener" title="image.jpeg.block_ac_nz_mask_banded on GitHub">pkg/image/jpeg/entropy/scans.blood ↗</a></div>

```blood sig
pub fn image.jpeg.block_ac_nz_mask_banded(blk: [i16], positions: view [u64; 2048], se: u32) -> u64
```

Zigzag-ordered bitmask of nonzero AC coefficients in `blk[0..64]`, skipping rows 4..7
when `se <= 9` (since `max(ZIGZAG[1..=9]) = 24 < 32`).

<div class="ref-item" id="image-jpeg-build_prefix"><a class="ref-name" href="#image-jpeg-build_prefix">image.jpeg.build_prefix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/entropy.blood#L68" target="_blank" rel="noopener" title="image.jpeg.build_prefix on GitHub">pkg/image/jpeg/entropy.blood ↗</a></div>

```blood sig
pub fn image.jpeg.build_prefix(mut table: Huffman) fails { image.Error }
```

Map canonical codes up to ten bits into a 1024-entry lookup table,
packing the signed EXTEND value whenever it fits in the same window.
Longer codes keep canonical maxcode/valoffset bounds for the rare
fallback scan starting at length 11. Every unfilled slot is cleared so
a mid-stream DHT redefinition cannot leave a previous table visible.

<div class="ref-item" id="image-jpeg-build_prefix_opts"><a class="ref-name" href="#image-jpeg-build_prefix_opts">image.jpeg.build_prefix_opts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/entropy.blood#L72" target="_blank" rel="noopener" title="image.jpeg.build_prefix_opts on GitHub">pkg/image/jpeg/entropy.blood ↗</a></div>

```blood sig
pub fn image.jpeg.build_prefix_opts(mut table: Huffman, with_fast_ac: bool) fails { image.Error }
```

<div class="ref-item" id="image-jpeg-butterfly4_top4_shift11"><a class="ref-name" href="#image-jpeg-butterfly4_top4_shift11">image.jpeg.butterfly4_top4_shift11</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/idct.blood#L256" target="_blank" rel="noopener" title="image.jpeg.butterfly4_top4_shift11 on GitHub">pkg/image/jpeg/idct.blood ↗</a></div>

```blood sig
pub fn image.jpeg.butterfly4_top4_shift11(v0: simd<i32, 4>, v1: simd<i32, 4>, v2: simd<i32, 4>, v3: simd<i32, 4>) -> [simd<i32, 4>; 8]
```

<div class="ref-item" id="image-jpeg-ceil_div"><a class="ref-name" href="#image-jpeg-ceil_div">image.jpeg.ceil_div</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/types.blood#L122" target="_blank" rel="noopener" title="image.jpeg.ceil_div on GitHub">pkg/image/jpeg/types.blood ↗</a></div>

```blood sig
pub fn image.jpeg.ceil_div(value: u32, divisor: u32) -> u32
```

<div class="ref-item" id="image-jpeg-chroma_h16_steps"><a class="ref-name" href="#image-jpeg-chroma_h16_steps">image.jpeg.chroma_h16_steps</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/render/ycc_rows.blood#L133" target="_blank" rel="noopener" title="image.jpeg.chroma_h16_steps on GitHub">pkg/image/jpeg/render/ycc_rows.blood ↗</a></div>

```blood sig
pub fn image.jpeg.chroma_h16_steps(width: u32, down_w: u32, c_stride: u64) -> u64
```

Compute how many 16-pixel SIMD strips the cached 4:2:0 quad renderer executes for the given row shape.

<div class="ref-item" id="image-jpeg-chroma_pre16_centered"><a class="ref-name" href="#image-jpeg-chroma_pre16_centered">image.jpeg.chroma_pre16_centered</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/render.blood#L254" target="_blank" rel="noopener" title="image.jpeg.chroma_pre16_centered on GitHub">pkg/image/jpeg/render.blood ↗</a></div>

```blood sig
pub fn image.jpeg.chroma_pre16_centered(near: simd<i16, 16>) -> simd<i16, 16>
```

Pre-scale a shared nearest chroma row by three and fold both the 4:2:0 parity bias
and -128 * 16 = -2048 so (pre + far) >> 4 yields chroma - 128 directly.

<div class="ref-item" id="image-jpeg-decode_baseline_420_stream"><a class="ref-name" href="#image-jpeg-decode_baseline_420_stream">image.jpeg.decode_baseline_420_stream</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/entropy/baseline.blood#L317" target="_blank" rel="noopener" title="image.jpeg.decode_baseline_420_stream on GitHub">pkg/image/jpeg/entropy/baseline.blood ↗</a></div>

```blood sig
pub fn image.jpeg.decode_baseline_420_stream(data: [u8], segment: Segment, meta: Metadata, dc0: view Huffman, ac0: view Huffman, dc1: view Huffman, ac1: view Huffman, dc2: view Huffman, ac2: view Huffman, q0: [u16; 64], q1: [u16; 64], q2: [u16; 64], alloc_x0: u32, alloc_x1: u32, alloc_x2: u32, conv: image.JpegConversion, mut dst: [u8]) fails { image.Error }
```

Stream a single-scan baseline 4:2:0 YCbCr image directly into `dst` one MCU row at a time,
keeping the two ping-pong Y/Cb/Cr strip buffers in L2 instead of allocating full-frame planes.

<div class="ref-item" id="image-jpeg-decode_baseline_422_stream"><a class="ref-name" href="#image-jpeg-decode_baseline_422_stream">image.jpeg.decode_baseline_422_stream</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/entropy/baseline.blood#L524" target="_blank" rel="noopener" title="image.jpeg.decode_baseline_422_stream on GitHub">pkg/image/jpeg/entropy/baseline.blood ↗</a></div>

```blood sig
pub fn image.jpeg.decode_baseline_422_stream(data: [u8], segment: Segment, meta: Metadata, dc0: view Huffman, ac0: view Huffman, dc1: view Huffman, ac1: view Huffman, dc2: view Huffman, ac2: view Huffman, q0: [u16; 64], q1: [u16; 64], q2: [u16; 64], alloc_x0: u32, alloc_x1: u32, alloc_x2: u32, conv: image.JpegConversion, mut dst: [u8]) fails { image.Error }
```

Stream a single-scan baseline 4:2:2 YCbCr image directly into `dst` one 8-row MCU band at a time.

<div class="ref-item" id="image-jpeg-decode_baseline_444_stream"><a class="ref-name" href="#image-jpeg-decode_baseline_444_stream">image.jpeg.decode_baseline_444_stream</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/entropy/baseline.blood#L577" target="_blank" rel="noopener" title="image.jpeg.decode_baseline_444_stream on GitHub">pkg/image/jpeg/entropy/baseline.blood ↗</a></div>

```blood sig
pub fn image.jpeg.decode_baseline_444_stream(data: [u8], segment: Segment, meta: Metadata, dc0: view Huffman, ac0: view Huffman, dc1: view Huffman, ac1: view Huffman, dc2: view Huffman, ac2: view Huffman, q0: [u16; 64], q1: [u16; 64], q2: [u16; 64], alloc_x0: u32, alloc_x1: u32, alloc_x2: u32, conv: image.JpegConversion, mut dst: [u8]) fails { image.Error }
```

Stream a single-scan baseline 4:4:4 YCbCr image directly into `dst` one 8-row MCU band at a time.

<div class="ref-item" id="image-jpeg-decode_baseline_gray_stream"><a class="ref-name" href="#image-jpeg-decode_baseline_gray_stream">image.jpeg.decode_baseline_gray_stream</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/entropy/baseline.blood#L536" target="_blank" rel="noopener" title="image.jpeg.decode_baseline_gray_stream on GitHub">pkg/image/jpeg/entropy/baseline.blood ↗</a></div>

```blood sig
pub fn image.jpeg.decode_baseline_gray_stream(data: [u8], segment: Segment, meta: Metadata, dc0: view Huffman, ac0: view Huffman, q0: [u16; 64], alloc_x0: u32, conv: image.JpegConversion, mut dst: [u8]) fails { image.Error }
```

Stream a single-scan baseline grayscale image directly into `dst` one 8-row block band at a time.

<div class="ref-item" id="image-jpeg-decode_frame"><a class="ref-name" href="#image-jpeg-decode_frame">image.jpeg.decode_frame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/parse.blood#L377" target="_blank" rel="noopener" title="image.jpeg.decode_frame on GitHub">pkg/image/jpeg/parse.blood ↗</a></div>

```blood sig
pub fn image.jpeg.decode_frame(data: [u8], header: image.Header, move frame: Frame, caps: image.Caps, options: image.JpegOptions) -> image.Image fails { image.Error }
```

<div class="ref-item" id="image-jpeg-decode_frame_into"><a class="ref-name" href="#image-jpeg-decode_frame_into">image.jpeg.decode_frame_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/parse.blood#L385" target="_blank" rel="noopener" title="image.jpeg.decode_frame_into on GitHub">pkg/image/jpeg/parse.blood ↗</a></div>

```blood sig
pub fn image.jpeg.decode_frame_into(data: [u8], header: image.Header, move frame: Frame, caps: image.Caps, options: image.JpegOptions, mut out: Vec<u8>) -> (u32, u32) fails { image.Error }
```

Decodes a probed JPEG frame as RGBA8 pixels appended onto `out`, returning `(w, h)`.
On failure `out` is left unchanged.

<div class="ref-item" id="image-jpeg-default_huffman"><a class="ref-name" href="#image-jpeg-default_huffman">image.jpeg.default_huffman</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/entropy.blood#L55" target="_blank" rel="noopener" title="image.jpeg.default_huffman on GitHub">pkg/image/jpeg/entropy.blood ↗</a></div>

```blood sig
pub fn image.jpeg.default_huffman(mut dc: Vec<Huffman>, mut ac: Vec<Huffman>) requires dc.len() >= 2 && ac.len() >= 2
```

<div class="ref-item" id="image-jpeg-encode"><a class="ref-name" href="#image-jpeg-encode">image.jpeg.encode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/encode.blood#L497" target="_blank" rel="noopener" title="image.jpeg.encode on GitHub">pkg/image/jpeg/encode.blood ↗</a></div>

```blood sig
pub fn image.jpeg.encode(source: view image.Image, quality: u32) -> Vec<u8> fails { image.Error }
```

<div class="ref-item" id="image-jpeg-encode_420"><a class="ref-name" href="#image-jpeg-encode_420">image.jpeg.encode_420</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/encode.blood#L501" target="_blank" rel="noopener" title="image.jpeg.encode_420 on GitHub">pkg/image/jpeg/encode.blood ↗</a></div>

```blood sig
pub fn image.jpeg.encode_420(source: view image.Image, quality: u32) -> Vec<u8> fails { image.Error }
```

<div class="ref-item" id="image-jpeg-expand16"><a class="ref-name" href="#image-jpeg-expand16">image.jpeg.expand16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/render.blood#L233" target="_blank" rel="noopener" title="image.jpeg.expand16 on GitHub">pkg/image/jpeg/render.blood ↗</a></div>

```blood sig
pub fn image.jpeg.expand16(data: [u8], at: u64) -> (simd<i32, 8>, simd<i32, 8>) requires data.len >= 16 && at <= data.len - 16
```

Sixteen contiguous bytes widened straight into two i32x8 vectors.

<div class="ref-item" id="image-jpeg-fancy_h_slice"><a class="ref-name" href="#image-jpeg-fancy_h_slice">image.jpeg.fancy_h_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/render.blood#L574" target="_blank" rel="noopener" title="image.jpeg.fancy_h_slice on GitHub">pkg/image/jpeg/render.blood ↗</a></div>

```blood sig
pub fn image.jpeg.fancy_h_slice(plane: [u8], base: u64, down_w: u32, x: u32) -> i32
```

<div class="ref-item" id="image-jpeg-fast_refill_16"><a class="ref-name" href="#image-jpeg-fast_refill_16">image.jpeg.fast_refill_16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/entropy/scans.blood#L21" target="_blank" rel="noopener" title="image.jpeg.fast_refill_16 on GitHub">pkg/image/jpeg/entropy/scans.blood ↗</a></div>

```blood sig
pub fn image.jpeg.fast_refill_16(seg: [u8], at_in: u64, buf_in: u64, cnt_in: u64) -> (u64, u64, u64) fails { image.Error }
```

<div class="ref-item" id="image-jpeg-fill_dc8"><a class="ref-name" href="#image-jpeg-fill_dc8">image.jpeg.fill_dc8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/idct.blood#L238" target="_blank" rel="noopener" title="image.jpeg.fill_dc8 on GitHub">pkg/image/jpeg/idct.blood ↗</a></div>

```blood sig
pub fn image.jpeg.fill_dc8(dc_raw: i16, q0: i32, conversion: image.JpegConversion, mut dst: [u8], origin: u64, stride: u64)
```

<div class="ref-item" id="image-jpeg-huff_decode"><a class="ref-name" href="#image-jpeg-huff_decode">image.jpeg.huff_decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/entropy.blood#L360" target="_blank" rel="noopener" title="image.jpeg.huff_decode on GitHub">pkg/image/jpeg/entropy.blood ↗</a></div>

```blood sig
pub fn image.jpeg.huff_decode(data: [u8], mut bits: Bits, end: u64, table: view Huffman, recover_invalid: bool) -> u8 fails { image.Error }
```

<div class="ref-item" id="image-jpeg-idct_block_q32"><a class="ref-name" href="#image-jpeg-idct_block_q32">image.jpeg.idct_block_q32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/idct.blood#L696" target="_blank" rel="noopener" title="image.jpeg.idct_block_q32 on GitHub">pkg/image/jpeg/idct.blood ↗</a></div>

```blood sig
pub fn image.jpeg.idct_block_q32(coeffs: [i16], base: u64, quant: [i32], scale: u32, conversion: image.JpegConversion, mut plane: Vec<u8>, stride: u64, bx: u32, by: u32) requires coeffs.len() >= 64 && base <= coeffs.len() - 64 && quant.len() >= 64 requires (scale == 8 && plane.len() >= 8u64 && bx.to_u64() <= plane.len() - 8u64 && stride <= (plane.len() - 8u64 - bx.to_u64()) / (by.to_u64() + 7u64)) || (scale == 4 && plane.len() >= 4u64 && bx.to_u64() <= plane.len() - 4u64 && stride <= (plane.len() - 4u64 - bx.to_u64()) / (by.to_u64() + 3u64)) || (scale == 2 && plane.len() >= 2u64 && bx.to_u64() <= plane.len() - 2u64 && stride <= (plane.len() - 2u64 - bx.to_u64()) / (by.to_u64() + 1u64)) || (scale == 1 && plane.len() >= 1u64 && bx.to_u64() <= plane.len() - 1u64 && (by == 0u32 || stride <= (plane.len() - 1u64 - bx.to_u64()) / by.to_u64()))
```

<div class="ref-item" id="image-jpeg-idct8_full"><a class="ref-name" href="#image-jpeg-idct8_full">image.jpeg.idct8_full</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/idct.blood#L222" target="_blank" rel="noopener" title="image.jpeg.idct8_full on GitHub">pkg/image/jpeg/idct.blood ↗</a></div>

```blood sig
pub fn image.jpeg.idct8_full(coeffs: [i16], base: u64, quant: [i32], conversion: image.JpegConversion, mut plane: Vec<u8>, stride: u64, bx: u32, by: u32) requires coeffs.len() >= 64 && base <= coeffs.len() - 64 && quant.len() >= 64
```

<div class="ref-item" id="image-jpeg-idct8_slice"><a class="ref-name" href="#image-jpeg-idct8_slice">image.jpeg.idct8_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/idct.blood#L372" target="_blank" rel="noopener" title="image.jpeg.idct8_slice on GitHub">pkg/image/jpeg/idct.blood ↗</a></div>

```blood sig
pub fn image.jpeg.idct8_slice(coeffs: [i16], base: u64, quant: [i32], conversion: image.JpegConversion, mut dst: [u8], origin: u64, stride: u64) requires coeffs.len() >= 64 && base <= coeffs.len() - 64 && quant.len() >= 64
```

<div class="ref-item" id="image-jpeg-idct8_slice_top"><a class="ref-name" href="#image-jpeg-idct8_slice_top">image.jpeg.idct8_slice_top</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/idct.blood#L302" target="_blank" rel="noopener" title="image.jpeg.idct8_slice_top on GitHub">pkg/image/jpeg/idct.blood ↗</a></div>

```blood sig
pub fn image.jpeg.idct8_slice_top(coeffs: view [i16; 256], quant: view [i32; 64], conversion: image.JpegConversion, mut dst: [u8], origin: u64, stride: u64, k_after: u32)
```

<div class="ref-item" id="image-jpeg-init_ac_positions"><a class="ref-name" href="#image-jpeg-init_ac_positions">image.jpeg.init_ac_positions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/encode/fdct.blood#L258" target="_blank" rel="noopener" title="image.jpeg.init_ac_positions on GitHub">pkg/image/jpeg/encode/fdct.blood ↗</a></div>

```blood sig
pub fn image.jpeg.init_ac_positions(mut positions: [u64; 2048])
```

Populate the map from each eight-lane inverted zero mask (`value == 0`) for one
row to AC positions in zigzag scan order (bit 0 cleared), in place.

<div class="ref-item" id="image-jpeg-inspect_header"><a class="ref-name" href="#image-jpeg-inspect_header">image.jpeg.inspect_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/parse.blood#L221" target="_blank" rel="noopener" title="image.jpeg.inspect_header on GitHub">pkg/image/jpeg/parse.blood ↗</a></div>

```blood sig
pub fn image.jpeg.inspect_header(data: [u8], caps: image.Caps) -> image.Header fails { image.Error }
```

<div class="ref-item" id="image-jpeg-lanes"><a class="ref-name" href="#image-jpeg-lanes">image.jpeg.lanes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/render.blood#L144" target="_blank" rel="noopener" title="image.jpeg.lanes on GitHub">pkg/image/jpeg/render.blood ↗</a></div>

```blood sig
pub fn image.jpeg.lanes(value: i32) -> simd<i32, 4>
```

<div class="ref-item" id="image-jpeg-lanes8"><a class="ref-name" href="#image-jpeg-lanes8">image.jpeg.lanes8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/render.blood#L147" target="_blank" rel="noopener" title="image.jpeg.lanes8 on GitHub">pkg/image/jpeg/render.blood ↗</a></div>

```blood sig
pub fn image.jpeg.lanes8(value: i32) -> simd<i32, 8>
```

<div class="ref-item" id="image-jpeg-load_dequant4"><a class="ref-name" href="#image-jpeg-load_dequant4">image.jpeg.load_dequant4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/idct.blood#L279" target="_blank" rel="noopener" title="image.jpeg.load_dequant4 on GitHub">pkg/image/jpeg/idct.blood ↗</a></div>

```blood sig
pub fn image.jpeg.load_dequant4(cs: [i16], qs: [i32], at: u64) -> simd<i32, 4>
```

<div class="ref-item" id="image-jpeg-mulhi_u16x16"><a class="ref-name" href="#image-jpeg-mulhi_u16x16">image.jpeg.mulhi_u16x16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/encode/fdct.blood#L113" target="_blank" rel="noopener" title="image.jpeg.mulhi_u16x16 on GitHub">pkg/image/jpeg/encode/fdct.blood ↗</a></div>

```blood sig
pub fn image.jpeg.mulhi_u16x16(a: simd<i16, 16>, b: simd<u16, 16>) -> simd<i16, 16>
```

<div class="ref-item" id="image-jpeg-pack_rows8"><a class="ref-name" href="#image-jpeg-pack_rows8">image.jpeg.pack_rows8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/idct.blood#L207" target="_blank" rel="noopener" title="image.jpeg.pack_rows8 on GitHub">pkg/image/jpeg/idct.blood ↗</a></div>

```blood sig
pub fn image.jpeg.pack_rows8(rows: [simd<i32, 8>; 8], conversion: image.JpegConversion) -> [u64; 8]
```

<div class="ref-item" id="image-jpeg-pack_rows8_vecs"><a class="ref-name" href="#image-jpeg-pack_rows8_vecs">image.jpeg.pack_rows8_vecs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/idct.blood#L165" target="_blank" rel="noopener" title="image.jpeg.pack_rows8_vecs on GitHub">pkg/image/jpeg/idct.blood ↗</a></div>

```blood sig
pub fn image.jpeg.pack_rows8_vecs(rows: [simd<i32, 8>; 8], conversion: image.JpegConversion) -> (simd<i32, 8>, simd<i32, 8>)
```

<div class="ref-item" id="image-jpeg-read_frame"><a class="ref-name" href="#image-jpeg-read_frame">image.jpeg.read_frame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/parse.blood#L229" target="_blank" rel="noopener" title="image.jpeg.read_frame on GitHub">pkg/image/jpeg/parse.blood ↗</a></div>

```blood sig
pub fn image.jpeg.read_frame(data: [u8], caps: image.Caps) -> (image.Header, Frame) fails { image.Error }
```

<div class="ref-item" id="image-jpeg-refine_mask_bits"><a class="ref-name" href="#image-jpeg-refine_mask_bits">image.jpeg.refine_mask_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/entropy/scans.blood#L125" target="_blank" rel="noopener" title="image.jpeg.refine_mask_bits on GitHub">pkg/image/jpeg/entropy/scans.blood ↗</a></div>

```blood sig
pub fn image.jpeg.refine_mask_bits(seg: [u8], at_in: u64, buf_in: u64, cnt_in: u64, mut coeffs: [i16], base: u64, mask_in: u64, p1: i32) -> (u64, u64, u64) fails { image.Error }
```

<div class="ref-item" id="image-jpeg-refine_mask_bits_slow"><a class="ref-name" href="#image-jpeg-refine_mask_bits_slow">image.jpeg.refine_mask_bits_slow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/entropy/scans.blood#L104" target="_blank" rel="noopener" title="image.jpeg.refine_mask_bits_slow on GitHub">pkg/image/jpeg/entropy/scans.blood ↗</a></div>

```blood sig
pub fn image.jpeg.refine_mask_bits_slow(seg: [u8], at_in: u64, buf_in: u64, cnt_in: u64, mut coeffs: [i16], base: u64, mask_in: u64, p1: i32) -> (u64, u64, u64) fails { image.Error }
```

<div class="ref-item" id="image-jpeg-render"><a class="ref-name" href="#image-jpeg-render">image.jpeg.render</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/render/ycc_rows.blood#L486" target="_blank" rel="noopener" title="image.jpeg.render on GitHub">pkg/image/jpeg/render/ycc_rows.blood ↗</a></div>

```blood sig
pub fn image.jpeg.render(mut components: Vec<Component>, meta: Metadata, options: image.JpegOptions) -> image.Image fails { image.Error }
```

<div class="ref-item" id="image-jpeg-render_chunk16_centered"><a class="ref-name" href="#image-jpeg-render_chunk16_centered">image.jpeg.render_chunk16_centered</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/render.blood#L316" target="_blank" rel="noopener" title="image.jpeg.render_chunk16_centered on GitHub">pkg/image/jpeg/render.blood ↗</a></div>

```blood sig
pub fn image.jpeg.render_chunk16_centered(y_row: [u8], lx: u64, mut dst: [u8], out_at: u64, cbc: simd<i16, 16>, crc: simd<i16, 16>)
```

<div class="ref-item" id="image-jpeg-render_chunk16_fast"><a class="ref-name" href="#image-jpeg-render_chunk16_fast">image.jpeg.render_chunk16_fast</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/render.blood#L341" target="_blank" rel="noopener" title="image.jpeg.render_chunk16_fast on GitHub">pkg/image/jpeg/render.blood ↗</a></div>

```blood sig
pub fn image.jpeg.render_chunk16_fast(y_row: [u8], lx: u64, mut dst: [u8], out_at: u64, cb: simd<i16, 16>, cr: simd<i16, 16>)
```

<div class="ref-item" id="image-jpeg-render_chunk16_i16"><a class="ref-name" href="#image-jpeg-render_chunk16_i16">image.jpeg.render_chunk16_i16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/render.blood#L351" target="_blank" rel="noopener" title="image.jpeg.render_chunk16_i16 on GitHub">pkg/image/jpeg/render.blood ↗</a></div>

```blood sig
pub fn image.jpeg.render_chunk16_i16(y_row: [u8], lx: u64, mut dst: [u8], out_at: u64, cb: simd<i16, 16>, cr: simd<i16, 16>) requires y_row.len() >= 16 && lx <= y_row.len() - 16 && dst.len() >= 64 && out_at <= dst.len() - 64
```

Convert 16 YCbCr pixels directly from `i16x16` upsampled chroma into 64 RGBA8 bytes,
bit-identical to `ycc_rgb`. Uses `vpmulhw` for R and B and `vpmaddwd` for G.

<div class="ref-item" id="image-jpeg-render_gray_row"><a class="ref-name" href="#image-jpeg-render_gray_row">image.jpeg.render_gray_row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/render.blood#L370" target="_blank" rel="noopener" title="image.jpeg.render_gray_row on GitHub">pkg/image/jpeg/render.blood ↗</a></div>

```blood sig
pub fn image.jpeg.render_gray_row(plane: [u8], src_off: u64, width: u32, mut dst: [u8], row: u64)
```

Render one grayscale row into RGBA8 in `dst`, 16 pixels per iteration via `u8x16.swizzle`
and two 32-byte stores with `nuw` loop bounds for clean vector codegen.

<div class="ref-item" id="image-jpeg-render_into"><a class="ref-name" href="#image-jpeg-render_into">image.jpeg.render_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/render/ycc_rows.blood#L409" target="_blank" rel="noopener" title="image.jpeg.render_into on GitHub">pkg/image/jpeg/render/ycc_rows.blood ↗</a></div>

```blood sig
pub fn image.jpeg.render_into(mut components: Vec<Component>, meta: Metadata, options: image.JpegOptions, mut out: Vec<u8>) -> (u32, u32) fails { image.Error }
```

Renders decoded JPEG components as RGBA8 pixels appended onto `out`, returning `(w, h)`.
On failure `out` is left unchanged.

<div class="ref-item" id="image-jpeg-render_ycc"><a class="ref-name" href="#image-jpeg-render_ycc">image.jpeg.render_ycc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/render/ycc_rows.blood#L72" target="_blank" rel="noopener" title="image.jpeg.render_ycc on GitHub">pkg/image/jpeg/render/ycc_rows.blood ↗</a></div>

```blood sig
pub fn image.jpeg.render_ycc(components: [Component], plans: [SamplePlan], meta: Metadata) -> image.Image
```

<div class="ref-item" id="image-jpeg-render_ycc_420_quad_cached"><a class="ref-name" href="#image-jpeg-render_ycc_420_quad_cached">image.jpeg.render_ycc_420_quad_cached</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/render/ycc_rows.blood#L163" target="_blank" rel="noopener" title="image.jpeg.render_ycc_420_quad_cached on GitHub">pkg/image/jpeg/render/ycc_rows.blood ↗</a></div>

```blood sig
pub fn image.jpeg.render_ycc_420_quad_cached(yr0: [u8], yr1: [u8], yr2: [u8], yr3: [u8], cb0: [u8], cb1: [u8], cb2: [u8], cb3: [u8], cr0: [u8], cr1: [u8], cr2: [u8], cr3: [u8], width: u32, down_w: u32, steps: u64, mut hbuf: [i16], mut dst: [u8], out0: u64)
```

Render four adjacent 4:2:0 output rows reusing cached horizontal chroma taps for `(cb0, cb1, cr0, cr1)`
from `hbuf` and updating `hbuf` in place with `(cb2, cb3, cr2, cr3)` for the following quad.

<div class="ref-item" id="image-jpeg-render_ycc_422_row"><a class="ref-name" href="#image-jpeg-render_ycc_422_row">image.jpeg.render_ycc_422_row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/render/ycc_rows.blood#L6" target="_blank" rel="noopener" title="image.jpeg.render_ycc_422_row on GitHub">pkg/image/jpeg/render/ycc_rows.blood ↗</a></div>

```blood sig
pub fn image.jpeg.render_ycc_422_row(y_plane: [u8], luma: u64, cb_plane: [u8], u: u64, cr_plane: [u8], v: u64, width: u32, down_w: u32, mut dst: [u8], row: u64)
```

Render one 4:2:2 horizontal fancy-upsampled row into `dst` using `i16x16` SIMD.
Shared by streaming 4:2:2 decoding and full-plane rendering.

<div class="ref-item" id="image-jpeg-render_ycc_444_row"><a class="ref-name" href="#image-jpeg-render_ycc_444_row">image.jpeg.render_ycc_444_row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/render.blood#L522" target="_blank" rel="noopener" title="image.jpeg.render_ycc_444_row on GitHub">pkg/image/jpeg/render.blood ↗</a></div>

```blood sig
pub fn image.jpeg.render_ycc_444_row(y_plane: [u8], luma: u64, cb_plane: [u8], u: u64, cr_plane: [u8], v: u64, width: u32, mut dst: [u8], row: u64)
```

<div class="ref-item" id="image-jpeg-rgb8"><a class="ref-name" href="#image-jpeg-rgb8">image.jpeg.rgb8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/render.blood#L163" target="_blank" rel="noopener" title="image.jpeg.rgb8 on GitHub">pkg/image/jpeg/render.blood ↗</a></div>

```blood sig
pub fn image.jpeg.rgb8(y: simd<i32, 8>, cb: simd<i32, 8>, cr: simd<i32, 8>) -> simd<i32, 8>
```

Eight packed RGBA words across 256-bit `i32x8` lanes, bit-identical to `rgb4`.

<div class="ref-item" id="image-jpeg-rgba8_to_ycc_420"><a class="ref-name" href="#image-jpeg-rgba8_to_ycc_420">image.jpeg.rgba8_to_ycc_420</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/encode.blood#L133" target="_blank" rel="noopener" title="image.jpeg.rgba8_to_ycc_420 on GitHub">pkg/image/jpeg/encode.blood ↗</a></div>

```blood sig
pub fn image.jpeg.rgba8_to_ycc_420(rgba: simd<i32, 8>) -> (simd<i16, 8>, simd<i32, 8>, simd<i32, 8>)
```

<div class="ref-item" id="image-jpeg-sample_component"><a class="ref-name" href="#image-jpeg-sample_component">image.jpeg.sample_component</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/render.blood#L130" target="_blank" rel="noopener" title="image.jpeg.sample_component on GitHub">pkg/image/jpeg/render.blood ↗</a></div>

```blood sig
pub fn image.jpeg.sample_component(comp: Component, meta: Metadata, x: u32, y: u32, scale: u32) -> u8 fails { image.Error }
```

<div class="ref-item" id="image-jpeg-scaled_dimension"><a class="ref-name" href="#image-jpeg-scaled_dimension">image.jpeg.scaled_dimension</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/types.blood#L127" target="_blank" rel="noopener" title="image.jpeg.scaled_dimension on GitHub">pkg/image/jpeg/types.blood ↗</a></div>

```blood sig
pub fn image.jpeg.scaled_dimension(value: u32, scale: u32) -> u32 fails { std.Overflow }
```

Return `ceil(value * scale / 8)`, failing with `std.Overflow` if it exceeds `u32`.

<div class="ref-item" id="image-jpeg-scaled_quant"><a class="ref-name" href="#image-jpeg-scaled_quant">image.jpeg.scaled_quant</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/encode.blood#L57" target="_blank" rel="noopener" title="image.jpeg.scaled_quant on GitHub">pkg/image/jpeg/encode.blood ↗</a></div>

```blood sig
pub fn image.jpeg.scaled_quant(base: [u16; 64], quality: u32) -> [u16; 64]
```

Scale a quantization table for a JPEG quality factor, clamped to 1..=100.

<div class="ref-item" id="image-jpeg-seed_chroma_h16"><a class="ref-name" href="#image-jpeg-seed_chroma_h16">image.jpeg.seed_chroma_h16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/render/ycc_rows.blood#L141" target="_blank" rel="noopener" title="image.jpeg.seed_chroma_h16 on GitHub">pkg/image/jpeg/render/ycc_rows.blood ↗</a></div>

```blood sig
pub fn image.jpeg.seed_chroma_h16(cb0: [u8], cr0: [u8], steps: u64, mut hbuf: [i16])
```

Seed the interleaved 4-vector-per-strip horizontal chroma cache with duplicated top chroma rows.

<div class="ref-item" id="image-jpeg-store_packed_vecs"><a class="ref-name" href="#image-jpeg-store_packed_vecs">image.jpeg.store_packed_vecs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/idct.blood#L187" target="_blank" rel="noopener" title="image.jpeg.store_packed_vecs on GitHub">pkg/image/jpeg/idct.blood ↗</a></div>

```blood sig
pub fn image.jpeg.store_packed_vecs(p0145: simd<i32, 8>, p2367: simd<i32, 8>, mut dst: [u8], origin: u64, stride: u64)
```

<div class="ref-item" id="image-jpeg-transpose_4x8"><a class="ref-name" href="#image-jpeg-transpose_4x8">image.jpeg.transpose_4x8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/idct.blood#L288" target="_blank" rel="noopener" title="image.jpeg.transpose_4x8 on GitHub">pkg/image/jpeg/idct.blood ↗</a></div>

```blood sig
pub fn image.jpeg.transpose_4x8(cols: [simd<i32, 4>; 8]) -> (simd<i32, 8>, simd<i32, 8>, simd<i32, 8>, simd<i32, 8>)
```

<div class="ref-item" id="image-jpeg-widen_quant"><a class="ref-name" href="#image-jpeg-widen_quant">image.jpeg.widen_quant</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/idct.blood#L719" target="_blank" rel="noopener" title="image.jpeg.widen_quant on GitHub">pkg/image/jpeg/idct.blood ↗</a></div>

```blood sig
pub fn image.jpeg.widen_quant(quant: [u16; 64]) -> [i32; 64]
```

<div class="ref-item" id="image-kernel"><a class="ref-name" href="#image-kernel">image.kernel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize.blood#L52" target="_blank" rel="noopener" title="image.kernel on GitHub">pkg/image/resize.blood ↗</a></div>

```blood sig
pub fn image.kernel(src: u32, dst: u32, w: u32, h: u32, pack: KernelPack) -> Kernel fails { Error }
```

An axis plan is bounded independently of the raster: a very long
one-pixel strip can otherwise allocate more for weights than for pixels.
Account for `weights` (8B), `weights_i16` (2B), and `windows` (12B) up front.
Fails with `Error.Unsupported` when `src` or `dst` is zero.

<div class="ref-item" id="image-load_alpha_pairs16"><a class="ref-name" href="#image-load_alpha_pairs16">image.load_alpha_pairs16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/split16.blood#L133" target="_blank" rel="noopener" title="image.load_alpha_pairs16 on GitHub">pkg/image/resize/split16.blood ↗</a></div>

```blood sig
pub fn image.load_alpha_pairs16(pm: [u8], off: u64) -> simd<i16, 16>
```

<div class="ref-item" id="image-load_pair_u64_u8x16"><a class="ref-name" href="#image-load_pair_u64_u8x16">image.load_pair_u64_u8x16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/wave.blood#L626" target="_blank" rel="noopener" title="image.load_pair_u64_u8x16 on GitHub">pkg/image/png/wave.blood ↗</a></div>

```blood sig
pub fn image.load_pair_u64_u8x16(raw: [u8], a: u64, b: u64) -> simd<u8, 16>
```

<div class="ref-item" id="image-load_px_word"><a class="ref-name" href="#image-load_px_word">image.load_px_word</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/wave.blood#L148" target="_blank" rel="noopener" title="image.load_px_word on GitHub">pkg/image/png/wave.blood ↗</a></div>

```blood sig
pub fn image.load_px_word(raw: [u8], at: u64, bpp: u64) -> u32
```

<div class="ref-item" id="image-lod_evict"><a class="ref-name" href="#image-lod_evict">image.lod_evict</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/lod.blood#L163" target="_blank" rel="noopener" title="image.lod_evict on GitHub">pkg/image/lod.blood ↗</a></div>

```blood sig
pub fn image.lod_evict(mut c: LodCache, incoming: u64)
```

<div class="ref-item" id="image-lod_for"><a class="ref-name" href="#image-lod_for">image.lod_for</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/lod.blood#L13" target="_blank" rel="noopener" title="image.lod_for on GitHub">pkg/image/lod.blood ↗</a></div>

```blood sig
pub fn image.lod_for(w: u32, h: u32, target_w: u32, target_h: u32) -> Lod
```

The smallest tier whose edge covers the longer target side. A source no larger
than that tier, or a target beyond the largest tier, stays `Natural`: never upscale.

<div class="ref-item" id="image-lod_size"><a class="ref-name" href="#image-lod_size">image.lod_size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/lod.blood#L24" target="_blank" rel="noopener" title="image.lod_size on GitHub">pkg/image/lod.blood ↗</a></div>

```blood sig
pub fn image.lod_size(w: u32, h: u32, lod: Lod) -> (u32, u32)
```

The raster size of `lod` for a `w x h` source. The longer side becomes the tier
edge and the shorter side rounds half up, at least one pixel. An empty source
stays empty and `Edge(0)` is empty.

<div class="ref-item" id="image-new_header"><a class="ref-name" href="#image-new_header">image.new_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/probe.blood#L28" target="_blank" rel="noopener" title="image.new_header on GitHub">pkg/image/probe.blood ↗</a></div>

```blood sig
pub fn image.new_header(format: Format, w: u32, h: u32, channels: u8, has_alpha: bool, caps: Caps) -> Header fails { Error }
```

<div class="ref-item" id="image-next_candidate_size"><a class="ref-name" href="#image-next_candidate_size">image.next_candidate_size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/normalize.blood#L15" target="_blank" rel="noopener" title="image.next_candidate_size on GitHub">pkg/image/normalize.blood ↗</a></div>

```blood sig
pub fn image.next_candidate_size(previous: CandidateSize) -> CandidateSize
```

<div class="ref-item" id="image-normalize"><a class="ref-name" href="#image-normalize">image.normalize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/normalize.blood#L124" target="_blank" rel="noopener" title="image.normalize on GitHub">pkg/image/normalize.blood ↗</a></div>

```blood sig
pub fn image.normalize(bytes: [u8], limits: Limits) -> NormalizeResult
```

<div class="ref-item" id="image-opaque_fast"><a class="ref-name" href="#image-opaque_fast">image.opaque_fast</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resample/simd.blood#L302" target="_blank" rel="noopener" title="image.opaque_fast on GitHub">pkg/image/resample/simd.blood ↗</a></div>

```blood sig
pub fn image.opaque_fast(pixels: [u8]) -> bool
```

True iff every fourth byte (alpha) in the 4-byte pixels of `pixels` equals `255`.
Uses 4 independent `u8x32` AND-accumulators (128 B/iter) with one `vpmovmskb` per 4 KiB
chunk so opaque scans run at full L1/L2 bandwidth while still exiting early on translucency.

<div class="ref-item" id="image-pack_pair16"><a class="ref-name" href="#image-pack_pair16">image.pack_pair16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/wave.blood#L403" target="_blank" rel="noopener" title="image.pack_pair16 on GitHub">pkg/image/png/wave.blood ↗</a></div>

```blood sig
pub fn image.pack_pair16(lo: simd<u8, 16>, hi: simd<u8, 16>) -> simd<u8, 32>
```

<div class="ref-item" id="image-pack_rgb4"><a class="ref-name" href="#image-pack_rgb4">image.pack_rgb4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/pixels.blood#L83" target="_blank" rel="noopener" title="image.pack_rgb4 on GitHub">pkg/image/pixels.blood ↗</a></div>

```blood sig
pub fn image.pack_rgb4(rgba: simd<u8, 16>) -> simd<u8, 16>
```

<div class="ref-item" id="image-pack_u8lanes16"><a class="ref-name" href="#image-pack_u8lanes16">image.pack_u8lanes16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/simd.blood#L422" target="_blank" rel="noopener" title="image.pack_u8lanes16 on GitHub">pkg/image/resize/simd.blood ↗</a></div>

```blood sig
pub fn image.pack_u8lanes16(a: simd<i32, 8>, b: simd<i32, 8>) -> simd<u8, 16>
```

Pack two `i32x8` vectors already in `0..=255` into 16 contiguous bytes (total).

<div class="ref-item" id="image-pair_u8x16"><a class="ref-name" href="#image-pair_u8x16">image.pair_u8x16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/simd.blood#L403" target="_blank" rel="noopener" title="image.pair_u8x16 on GitHub">pkg/image/resize/simd.blood ↗</a></div>

```blood sig
pub fn image.pair_u8x16(a: simd<u8, 16>, b: simd<u8, 16>) -> simd<u8, 32>
```

Concatenate two 16-byte vectors into one `u8x32` (`vinserti128`; total, LLVM SROA eliminates `buf`).

<div class="ref-item" id="image-pixel_bytes"><a class="ref-name" href="#image-pixel_bytes">image.pixel_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/pixels.blood#L14" target="_blank" rel="noopener" title="image.pixel_bytes on GitHub">pkg/image/pixels.blood ↗</a></div>

```blood sig
pub fn image.pixel_bytes(w: u32, h: u32, limit: u64) -> u64 fails { Error }
```

Validate both the caller's budget and the single-raster ceiling before
converting the pixel count to a byte count. A u32 x u32 product fits u64.

<div class="ref-item" id="image-pixel_samples16"><a class="ref-name" href="#image-pixel_samples16">image.pixel_samples16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/types.blood#L104" target="_blank" rel="noopener" title="image.pixel_samples16 on GitHub">pkg/image/types.blood ↗</a></div>

```blood sig
pub fn image.pixel_samples16(width: u32, height: u32, color: ColorType, limit: u64) -> u64 fails { Error }
```

Validates the pixel budget (`limit` and `MAX_RASTER_PIXELS`) and the 16-bit sample ceiling
(`MAX_RASTER_SAMPLES16`), returning `width * height * color.channels()`.

<div class="ref-item" id="image-png_average2"><a class="ref-name" href="#image-png_average2">image.png_average2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/unfilter.blood#L104" target="_blank" rel="noopener" title="image.png_average2 on GitHub">pkg/image/png/unfilter.blood ↗</a></div>

```blood sig
pub fn image.png_average2(mut raw: [u8], data: u64, src: u64, prev: u64, row_bytes: u64)
```

Fast single-row `bpp == 2` Average unfilter with 8-byte batched loads/stores
and register-carried `a0, a1` channels.

<div class="ref-item" id="image-png_chunk"><a class="ref-name" href="#image-png_chunk">image.png_chunk</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/probe.blood#L173" target="_blank" rel="noopener" title="image.png_chunk on GitHub">pkg/image/probe.blood ↗</a></div>

```blood sig
pub fn image.png_chunk(data: [u8], at: u64) -> PngChunk fails { Error }
```

<div class="ref-item" id="image-png_decode"><a class="ref-name" href="#image-png_decode">image.png_decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png.blood#L595" target="_blank" rel="noopener" title="image.png_decode on GitHub">pkg/image/png.blood ↗</a></div>

```blood sig
pub fn image.png_decode(data: [u8], caps: Caps, conversion: PngConversion) -> Image fails { Error }
```

Select how PNG source samples become RGBA8. `decode` uses `.Libpng`.

<div class="ref-item" id="image-png_decode_16"><a class="ref-name" href="#image-png_decode_16">image.png_decode_16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png.blood#L605" target="_blank" rel="noopener" title="image.png_decode_16 on GitHub">pkg/image/png.blood ↗</a></div>

```blood sig
pub fn image.png_decode_16(data: [u8], caps: Caps) -> Image16 fails { Error }
```

Decodes a 16-bit grayscale, gray-alpha, RGB or RGBA PNG into native-endian samples.
A `tRNS` chunk promotes grayscale to gray-alpha and RGB to RGBA.
Probes with `image_source` first, so probe errors (`Malformed`, `PixelLimit`, `Unsupported`)
propagate; once probed, other formats, other bit depths, and indexed PNGs fail `Unsupported`.

<div class="ref-item" id="image-png_emit_pal8_checked"><a class="ref-name" href="#image-png_emit_pal8_checked">image.png_emit_pal8_checked</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/unfilter.blood#L185" target="_blank" rel="noopener" title="image.png_emit_pal8_checked on GitHub">pkg/image/png/unfilter.blood ↗</a></div>

```blood sig
pub fn image.png_emit_pal8_checked(row: [u8], width: u64, pal: [u32], plen: u64, mut rgba: [u8], at: u64) -> bool
```

Expand one 8-bit palette row (`step == 4`) using a pre-copied 256-entry
palette slice so `& 255` eliminates per-pixel palette bounds checks.

<div class="ref-item" id="image-png_encode"><a class="ref-name" href="#image-png_encode">image.png_encode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/decode.blood#L3" target="_blank" rel="noopener" title="image.png_encode on GitHub">pkg/image/decode.blood ↗</a></div>

```blood sig
pub fn image.png_encode(source: Image) -> Vec<u8> fails { Error }
```

<div class="ref-item" id="image-png_encode_16"><a class="ref-name" href="#image-png_encode_16">image.png_encode_16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png.blood#L612" target="_blank" rel="noopener" title="image.png_encode_16 on GitHub">pkg/image/png.blood ↗</a></div>

```blood sig
pub fn image.png_encode_16(source: view Image16) -> Vec<u8> fails { Error }
```

Encodes a 16-bit grayscale, gray-alpha, RGB or RGBA raster as a non-interlaced PNG.

<div class="ref-item" id="image-png_expand_rgb_rows_inplace"><a class="ref-name" href="#image-png_expand_rgb_rows_inplace">image.png_expand_rgb_rows_inplace</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/unfilter.blood#L275" target="_blank" rel="noopener" title="image.png_expand_rgb_rows_inplace on GitHub">pkg/image/png/unfilter.blood ↗</a></div>

```blood sig
pub fn image.png_expand_rgb_rows_inplace(mut b: [u8], w: u64, h: u64)
```

Expand `h` RGB8 rows stored uncompacted at `y * (3 * w + 1) + 1` in `b`
directly into tightly packed RGBA8 at `y * (4 * w)` from bottom to top,
eliminating the intermediate compaction pass for `w >= 8`.

<div class="ref-item" id="image-png_expand_rgb_to_rgba_inplace"><a class="ref-name" href="#image-png_expand_rgb_to_rgba_inplace">image.png_expand_rgb_to_rgba_inplace</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png.blood#L439" target="_blank" rel="noopener" title="image.png_expand_rgb_to_rgba_inplace on GitHub">pkg/image/png.blood ↗</a></div>

```blood sig
pub fn image.png_expand_rgb_to_rgba_inplace(mut b: [u8], npix: u64)
```

Expand `npix` tightly packed RGB8 pixels in `b[0..npix*3]` to RGBA8 in
`b[0..npix*4]` from right to left (2x-unrolled 8-pixel SIMD loop). Each
4-pixel store writes `[4q, 4q+16)` and the following 4-pixel load reads
`[3q-12, 3q+4)`, which is strictly disjoint for all `q >= 4`.

<div class="ref-item" id="image-png_paeth1"><a class="ref-name" href="#image-png_paeth1">image.png_paeth1</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/unfilter.blood#L147" target="_blank" rel="noopener" title="image.png_paeth1 on GitHub">pkg/image/png/unfilter.blood ↗</a></div>

```blood sig
pub fn image.png_paeth1(mut raw: [u8], data: u64, src: u64, prev: u64, row_bytes: u64)
```

Fast single-row `bpp == 1` (Gray8 / Palette8) Paeth unfilter with 8-byte
batched loads/stores and register-carried `a, c` (for alternating rows).

<div class="ref-item" id="image-png_paeth2"><a class="ref-name" href="#image-png_paeth2">image.png_paeth2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/unfilter.blood#L22" target="_blank" rel="noopener" title="image.png_paeth2 on GitHub">pkg/image/png/unfilter.blood ↗</a></div>

```blood sig
pub fn image.png_paeth2(mut raw: [u8], data: u64, src: u64, prev: u64, row_bytes: u64)
```

Fast single-row `bpp == 2` (GrayAlpha8 / Gray16) Paeth unfilter using
8-byte (4-pixel) batched loads and branchless `i16x8` `paeth_step_i16`
(handles alternating-filter rows where multi-row strips break).

<div class="ref-item" id="image-png_plte_entries"><a class="ref-name" href="#image-png_plte_entries">image.png_plte_entries</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/palette.blood#L8" target="_blank" rel="noopener" title="image.png_plte_entries on GitHub">pkg/image/png/palette.blood ↗</a></div>

```blood sig
pub fn image.png_plte_entries(color: u8, depth: u8, len: u64) -> Option<u32>
```

The palette entry count a `PLTE` chunk of `len` bytes declares, or `None` when `color` forbids
`PLTE` (only color types `2`, `3`, and `6` allow one), the chunk is empty, not a whole number
of RGB triples, longer than the 256 entries a palette buffer holds, or — for an indexed image —
wider than `depth` bits can address. The prober and the decoder both refuse on `None`, so
neither can write past its palette buffer.

<div class="ref-item" id="image-png_trns_len_ok"><a class="ref-name" href="#image-png_trns_len_ok">image.png_trns_len_ok</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/palette.blood#L21" target="_blank" rel="noopener" title="image.png_trns_len_ok on GitHub">pkg/image/png/palette.blood ↗</a></div>

```blood sig
pub fn image.png_trns_len_ok(color: u8, len: u64, plte_entries: Option<u32>) -> bool
```

Whether a `tRNS` chunk of `len` bytes fits its color type: exactly one sample for grayscale,
three for truecolor, and for an indexed image between one alpha and the `PLTE` entries it
extends. Truecolor-alpha and grayscale-alpha images carry no `tRNS`.

<div class="ref-item" id="image-png_wave2_bpp8"><a class="ref-name" href="#image-png_wave2_bpp8">image.png_wave2_bpp8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/unfilter.blood#L233" target="_blank" rel="noopener" title="image.png_wave2_bpp8 on GitHub">pkg/image/png/unfilter.blood ↗</a></div>

```blood sig
pub fn image.png_wave2_bpp8(mut raw: [u8], r0: u64, prev: u64, stride: u64, row_bytes: u64, filter: u8)
```

2-row diagonal-wavefront in-place Average/Paeth unfilter for `bpp == 8`
(RGBA16). `filter` must be `3` (Average) or `4` (Paeth).

<div class="ref-item" id="image-png_wave4_rgb"><a class="ref-name" href="#image-png_wave4_rgb">image.png_wave4_rgb</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/wave.blood#L585" target="_blank" rel="noopener" title="image.png_wave4_rgb on GitHub">pkg/image/png/wave.blood ↗</a></div>

```blood sig
pub fn image.png_wave4_rgb(mut raw: [u8], r0: u64, prev: u64, stride: u64, row_bytes: u64, filter: u8)
```

4-row diagonal-wavefront in-place Average/Paeth unfilter for `bpp == 3`
(RGB8). Writes exact 12-byte stores so unread bytes ahead on the same row
are never overwritten. `filter` must be `3` (Average) or `4` (Paeth).

<div class="ref-item" id="image-png_wave4_rgba"><a class="ref-name" href="#image-png_wave4_rgba">image.png_wave4_rgba</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/wave.blood#L289" target="_blank" rel="noopener" title="image.png_wave4_rgba on GitHub">pkg/image/png/wave.blood ↗</a></div>

```blood sig
pub fn image.png_wave4_rgba(mut raw: [u8], r0: u64, prev: u64, stride: u64, row_bytes: u64, filter: u8)
```

4-row diagonal-wavefront in-place Average/Paeth unfilter for `bpp == 4`
(RGBA8). The four rows sit at `r0 + k * stride` (`k = 0..4`), `prev` holds
the already-reconstructed row above `r0`, and `stride >= row_bytes` keeps
every row strictly disjoint. `filter` must be `3` (Average) or `4` (Paeth).

<div class="ref-item" id="image-png_wave8_bpp1"><a class="ref-name" href="#image-png_wave8_bpp1">image.png_wave8_bpp1</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/wave.blood#L646" target="_blank" rel="noopener" title="image.png_wave8_bpp1 on GitHub">pkg/image/png/wave.blood ↗</a></div>

```blood sig
pub fn image.png_wave8_bpp1(mut raw: [u8], r0: u64, prev: u64, stride: u64, row_bytes: u64, filter: u8)
```

8-row branchless diagonal-wavefront in-place Average/Paeth unfilter for
`bpp == 1` (Gray8 / Palette8). `filter` must be `3` (Average) or `4` (Paeth).

<div class="ref-item" id="image-png_wave8_bpp2_up_paeth"><a class="ref-name" href="#image-png_wave8_bpp2_up_paeth">image.png_wave8_bpp2_up_paeth</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/wave.blood#L318" target="_blank" rel="noopener" title="image.png_wave8_bpp2_up_paeth on GitHub">pkg/image/png/wave.blood ↗</a></div>

```blood sig
pub fn image.png_wave8_bpp2_up_paeth(mut raw: [u8], r0: u64, prev: u64, stride: u64, row_bytes: u64, paeth_mask: u8)
```

8-row diagonal-wavefront in-place unfilter for `bpp == 2` (GrayAlpha8 /
Gray16) processing 8×4 `u16` pixel tiles per iteration via `transpose_4x4_px`
(`load_pair_u64_u8x16` / `store_pair_u64_u8x16`). Bit `k` of `paeth_mask`
selects Paeth (`1`, filter 4) vs Up (`0`, filter 2) for row `k`.

<div class="ref-item" id="image-png_wave8_rgb"><a class="ref-name" href="#image-png_wave8_rgb">image.png_wave8_rgb</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/wave.blood#L578" target="_blank" rel="noopener" title="image.png_wave8_rgb on GitHub">pkg/image/png/wave.blood ↗</a></div>

```blood sig
pub fn image.png_wave8_rgb(mut raw: [u8], r0: u64, prev: u64, stride: u64, row_bytes: u64, filter: u8)
```

8-row AVX2 (`u8x32`) diagonal-wavefront in-place Paeth unfilter for
`bpp == 3` (RGB8). Writes exact 12-byte stores per row so unread bytes ahead
on the same row are never overwritten. `filter` must be `4` (Paeth).

<div class="ref-item" id="image-png_wave8_rgba"><a class="ref-name" href="#image-png_wave8_rgba">image.png_wave8_rgba</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/wave.blood#L571" target="_blank" rel="noopener" title="image.png_wave8_rgba on GitHub">pkg/image/png/wave.blood ↗</a></div>

```blood sig
pub fn image.png_wave8_rgba(mut raw: [u8], r0: u64, prev: u64, stride: u64, row_bytes: u64, filter: u8)
```

8-row AVX2 (`u8x32`) diagonal-wavefront in-place Paeth unfilter for
`bpp == 4` (RGBA8). `filter` must be `4` (Paeth).

<div class="ref-item" id="image-png-average16"><a class="ref-name" href="#image-png-average16">image.png.average16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/filter.blood#L42" target="_blank" rel="noopener" title="image.png.average16 on GitHub">pkg/image/png/filter.blood ↗</a></div>

```blood sig
pub fn image.png.average16(a: simd<u8, 16>, b: simd<u8, 16>) -> simd<u8, 16>
```

<div class="ref-item" id="image-png-build_fast_tables_soa"><a class="ref-name" href="#image-png-build_fast_tables_soa">image.png.build_fast_tables_soa</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib.blood#L86" target="_blank" rel="noopener" title="image.png.build_fast_tables_soa on GitHub">pkg/image/png/zlib.blood ↗</a></div>

```blood sig
pub fn image.png.build_fast_tables_soa(mut base: [u16], mut bits_tbl: [u8], mut vals_tbl: [u32], lengths: [u8; 257]) -> bool
```

Build a 10-bit canonical base table and 12-bit SoA multi-symbol tables for
our literal-only blocks. Splitting bit widths (`bits_tbl`, 4 KiB) from packed
output bytes (`vals_tbl`, 16 KiB) keeps the critical-path `buf -> bits -> shrx`
load chain inside a tiny L1d footprint.
- `bits_tbl[i]`: total bit width `1..=12`, or `0x80` (`FAST_EOB_TAG`) when the
  first symbol is end-of-block (low 6 bits are 0 so `shrx` is a no-op on EOB).
- `vals_tbl[i]`: `(sym0 << 8) | (sym1 << 16) | (sym2 << 24) | count` (`count` in `1..=3`).

<div class="ref-item" id="image-png-build_gen_soa12"><a class="ref-name" href="#image-png-build_gen_soa12">image.png.build_gen_soa12</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/tables.blood#L354" target="_blank" rel="noopener" title="image.png.build_gen_soa12 on GitHub">pkg/image/png/zlib/tables.blood ↗</a></div>

```blood sig
pub fn image.png.build_gen_soa12(lengths: [u8], hlit: u64, mut bits_tbl: [u8], mut vals_tbl: [u32], mut sub_tbl: [u32]) -> u8
```

Build 12-bit SoA multi-symbol literal/length tables (up to 3 literals packed
per entry) via bottom-up AVX2 doubling plus an 8-entry-per-prefix subtable
for 13..=15-bit codes (`SOA_LIT_SIZE = 4096`, `SOA_SUB_CAP = 2048`).
Returns `0` on invalid/undersized input, `1` when valid and literal-only,
`2` when valid with match symbols (`257..=285`).

<div class="ref-item" id="image-png-build_gen_soa13_mode"><a class="ref-name" href="#image-png-build_gen_soa13_mode">image.png.build_gen_soa13_mode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/tables.blood#L501" target="_blank" rel="noopener" title="image.png.build_gen_soa13_mode on GitHub">pkg/image/png/zlib/tables.blood ↗</a></div>

```blood sig
pub fn image.png.build_gen_soa13_mode(lengths: [u8], hlit: u64, fuse_pairs: bool, mut bits_tbl: [u8], mut vals_tbl: [u16], mut sub_tbl: [u32], mut ev_tbl: [u32]) -> u8
```

Build 13-bit SoA pair-fused literal/length tables (`bits_tbl: [u8; 8192]`,
`vals_tbl: [u16; 8192]`, 24 KiB total) for canonical codes with `min_len >= 5`
(at most 2 literals can fit in 13 bits since `5 * 3 = 15 > 13`).
`bits_tbl` holds `w` (`5..=13`) for 1 literal, `0x40 | w` (`10..=13`) for 2
literals, or `FAST_EOB_TAG` (`0x80`) for events/subtables whose 32-bit entry
sits at `ev_tbl[vals_tbl[i]]`. Returns `0` on invalid/undersized/`min_len<5`,
`1` when literal-only, `2` when match symbols exist.

<div class="ref-item" id="image-png-build_literal_table_fast"><a class="ref-name" href="#image-png-build_literal_table_fast">image.png.build_literal_table_fast</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/encode.blood#L270" target="_blank" rel="noopener" title="image.png.build_literal_table_fast on GitHub">pkg/image/png/zlib/encode.blood ↗</a></div>

```blood sig
pub fn image.png.build_literal_table_fast(block: [u8], mut s: HuffScratch) -> (u64, u8)
```

<div class="ref-item" id="image-png-compress_rows"><a class="ref-name" href="#image-png-compress_rows">image.png.compress_rows</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/encode.blood#L694" target="_blank" rel="noopener" title="image.png.compress_rows on GitHub">pkg/image/png/zlib/encode.blood ↗</a></div>

```blood sig
pub fn image.png.compress_rows(move raw: Vec<u8>) -> Vec<u8>
```

<div class="ref-item" id="image-png-decode_gen_soa_match_fast"><a class="ref-name" href="#image-png-decode_gen_soa_match_fast">image.png.decode_gen_soa_match_fast</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/inflate/soa12.blood#L8" target="_blank" rel="noopener" title="image.png.decode_gen_soa_match_fast on GitHub">pkg/image/png/zlib/inflate/soa12.blood ↗</a></div>

```blood sig
pub fn image.png.decode_gen_soa_match_fast(e: u32, lengths: [u8; 320], hlit: u64, hdist: u64, mut dist_ready: bool, mut dist: [u32], window: u64, expected: u64, mut word_io: u64, mut cnow_io: u64, mut pos_io: u64, mut out: [u8]) -> bool
```

Finish a single match decoded from an event entry `e` (kind = match) using
lazily built distance table `dist`. Returns `true` on success.

<div class="ref-item" id="image-png-decode_gen_soa_match_tail"><a class="ref-name" href="#image-png-decode_gen_soa_match_tail">image.png.decode_gen_soa_match_tail</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/inflate/soa12.blood#L73" target="_blank" rel="noopener" title="image.png.decode_gen_soa_match_tail on GitHub">pkg/image/png/zlib/inflate/soa12.blood ↗</a></div>

```blood sig
pub fn image.png.decode_gen_soa_match_tail(body: [u8], e: u32, lengths: [u8; 320], hlit: u64, hdist: u64, mut dist_ready: bool, mut dist: [u32], window: u64, expected: u64, mut b: FastBits, mut pos_io: u64, mut out: [u8]) -> bool
```

Finish a single match in the tail decoder with lazy `build_gen_dist`.

<div class="ref-item" id="image-png-decode_gen_soa12"><a class="ref-name" href="#image-png-decode_gen_soa12">image.png.decode_gen_soa12</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/inflate/soa12.blood#L377" target="_blank" rel="noopener" title="image.png.decode_gen_soa12 on GitHub">pkg/image/png/zlib/inflate/soa12.blood ↗</a></div>

```blood sig
pub fn image.png.decode_gen_soa12(body: [u8], bits_tbl: [u8], vals_tbl: [u32], sub_tbl: [u32], lengths: [u8; 320], hlit: u64, hdist: u64, mut dist_ready: bool, mut dist: [u32], window: u64, expected: u64, mut b: FastBits, mut pos_io: u64, mut out: [u8]) -> u8
```

12-bit SoA general DEFLATE block driver. Returns `0` = tail, `1` = EOB, `2` = malformed.

<div class="ref-item" id="image-png-decode_gen_soa12_event"><a class="ref-name" href="#image-png-decode_gen_soa12_event">image.png.decode_gen_soa12_event</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/inflate/soa12.blood#L140" target="_blank" rel="noopener" title="image.png.decode_gen_soa12_event on GitHub">pkg/image/png/zlib/inflate/soa12.blood ↗</a></div>

```blood sig
pub fn image.png.decode_gen_soa12_event(body: [u8], bits_tbl: [u8], vals_tbl: [u32], sub_tbl: [u32], lengths: [u8; 320], hlit: u64, hdist: u64, mut dist_ready: bool, mut dist: [u32], window: u64, expected: u64, mut b: FastBits, mut pos_io: u64, mut out: [u8]) -> u8
```

Outlined slow handler for a non-literal (subtable, EOB, match, or bad) hit
during `decode_gen_soa12`. Keeps slow-path state out of the 4-lookup fast loop.
Returns `0` = continue, `1` = EOB, `2` = malformed, `3` = finish in tail.

<div class="ref-item" id="image-png-decode_gen_soa12_run"><a class="ref-name" href="#image-png-decode_gen_soa12_run">image.png.decode_gen_soa12_run</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/inflate/soa12.blood#L301" target="_blank" rel="noopener" title="image.png.decode_gen_soa12_run on GitHub">pkg/image/png/zlib/inflate/soa12.blood ↗</a></div>

```blood sig
pub fn image.png.decode_gen_soa12_run(body: [u8], bits_tbl: [u8], vals_tbl: [u32], in_safe: u64, out_safe: u64, mut b: FastBits, mut pos_io: u64, mut out: [u8]) -> bool
```

4-lookup pipelined 12-bit SoA literal-run inner loop. Returns `true` when
stopped on a non-literal/subtable/EOB/malformed entry, `false` at `in_safe`/`out_safe`.
Precondition: `bits_tbl` and `vals_tbl` were built by `build_gen_soa12` (the loop
validates the aggregate 4-symbol width sum `1..=48`, so forged mixed widths such as
`[13, 4, 4, 4]` are not rejected individually, though shifts and bounds stay safe).

<div class="ref-item" id="image-png-decode_gen_soa12_tail"><a class="ref-name" href="#image-png-decode_gen_soa12_tail">image.png.decode_gen_soa12_tail</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/inflate/soa12.blood#L410" target="_blank" rel="noopener" title="image.png.decode_gen_soa12_tail on GitHub">pkg/image/png/zlib/inflate/soa12.blood ↗</a></div>

```blood sig
pub fn image.png.decode_gen_soa12_tail(body: [u8], bits_tbl: [u8], vals_tbl: [u32], sub_tbl: [u32], lengths: [u8; 320], hlit: u64, hdist: u64, mut dist_ready: bool, mut dist: [u32], window: u64, expected: u64, mut b: FastBits, mut pos_io: u64, mut out: [u8]) -> bool
```

Tail decoder for 12-bit SoA tables. Emits only the first symbol of each
multi-symbol literal entry using `lengths[sym0]` for its exact bit width.

<div class="ref-item" id="image-png-decode_gen_soa13"><a class="ref-name" href="#image-png-decode_gen_soa13">image.png.decode_gen_soa13</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/inflate/soa13.blood#L227" target="_blank" rel="noopener" title="image.png.decode_gen_soa13 on GitHub">pkg/image/png/zlib/inflate/soa13.blood ↗</a></div>

```blood sig
pub fn image.png.decode_gen_soa13(body: [u8], bits_tbl: [u8], vals_tbl: [u16], sub_tbl: [u32], ev_tbl: [u32], lengths: [u8; 320], hlit: u64, hdist: u64, mut dist_ready: bool, mut dist: [u32], window: u64, expected: u64, mut b: FastBits, mut pos_io: u64, mut out: [u8]) -> u8
```

13-bit SoA pair-fused general DEFLATE block driver. Returns `0` = tail, `1` = EOB, `2` = malformed.

<div class="ref-item" id="image-png-decode_gen_soa13_event"><a class="ref-name" href="#image-png-decode_gen_soa13_event">image.png.decode_gen_soa13_event</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/inflate/soa13.blood#L8" target="_blank" rel="noopener" title="image.png.decode_gen_soa13_event on GitHub">pkg/image/png/zlib/inflate/soa13.blood ↗</a></div>

```blood sig
pub fn image.png.decode_gen_soa13_event(body: [u8], bits_tbl: [u8], vals_tbl: [u16], sub_tbl: [u32], ev_tbl: [u32], lengths: [u8; 320], hlit: u64, hdist: u64, mut dist_ready: bool, mut dist: [u32], window: u64, expected: u64, mut b: FastBits, mut pos_io: u64, mut out: [u8]) -> u8
```

Outlined slow handler for a non-literal/subtable/EOB hit during `decode_gen_soa13`.
Returns `0` = continue, `1` = EOB, `2` = malformed, `3` = finish in tail.

<div class="ref-item" id="image-png-decode_gen_soa13_lit"><a class="ref-name" href="#image-png-decode_gen_soa13_lit">image.png.decode_gen_soa13_lit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/inflate/soa13.blood#L195" target="_blank" rel="noopener" title="image.png.decode_gen_soa13_lit on GitHub">pkg/image/png/zlib/inflate/soa13.blood ↗</a></div>

```blood sig
pub fn image.png.decode_gen_soa13_lit(body: [u8], bits_tbl: [u8], vals_tbl: [u16], sub_tbl: [u32], ev_tbl: [u32], lengths: [u8; 320], hlit: u64, hdist: u64, mut dist_ready: bool, mut dist: [u32], window: u64, expected: u64, mut b: FastBits, mut pos_io: u64, mut out: [u8]) -> u8
```

13-bit SoA single-symbol general DEFLATE block driver (`fuse_pairs == false`). Returns `0` = tail, `1` = EOB, `2` = malformed.

<div class="ref-item" id="image-png-decode_gen_soa13_lit_run"><a class="ref-name" href="#image-png-decode_gen_soa13_lit_run">image.png.decode_gen_soa13_lit_run</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/inflate/soa13.blood#L126" target="_blank" rel="noopener" title="image.png.decode_gen_soa13_lit_run on GitHub">pkg/image/png/zlib/inflate/soa13.blood ↗</a></div>

```blood sig
pub fn image.png.decode_gen_soa13_lit_run(body: [u8], bits_tbl: [u8], vals_tbl: [u16], in_safe: u64, out_safe: u64, mut b: FastBits, mut pos_io: u64, mut out: [u8]) -> bool
```

Single-symbol 13-bit SoA literal-run loop for high-entropy blocks with `fuse_pairs == false`,
where no pair fits in 13 bits (`7 + 7 > 13`). Pipelines `i0`/`w0` across the 64-bit refill,
checks all four widths with one `wsum.wrapping_sub(1) > 51` branch (catching `0x80` events,
`0x40` pairs, and zero widths), and emits four bytes in one aligned-free `u32` store.
Precondition: `bits_tbl` and `vals_tbl` were built by `build_gen_soa13_mode(..., false, ...)` (no `0x40` pairs).

<div class="ref-item" id="image-png-decode_gen_soa13_run"><a class="ref-name" href="#image-png-decode_gen_soa13_run">image.png.decode_gen_soa13_run</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/inflate/soa13.blood#L63" target="_blank" rel="noopener" title="image.png.decode_gen_soa13_run on GitHub">pkg/image/png/zlib/inflate/soa13.blood ↗</a></div>

```blood sig
pub fn image.png.decode_gen_soa13_run(body: [u8], bits_tbl: [u8], vals_tbl: [u16], in_safe: u64, out_safe: u64, mut b: FastBits, mut pos_io: u64, mut out: [u8]) -> bool
```

4-lookup branch-free-refill 13-bit SoA pair-fused literal-run inner loop.
`shrx` ignores bit 6 (`0x40` = 2-symbol pair flag), while checking
`((w0 | w1 | w2 | w3) & 0xb0) != 0 || ((w0 + w1 + w2 + w3) & 63) - 1 > 51`
guarantees `1 <= wsum <= 52 <= 56 <= cnow` even for arbitrary direct calls.
Precondition: `bits_tbl` and `vals_tbl` were built by `build_gen_soa13_mode(..., true, ...)` (forged
mixed widths such as `[14, 5, 5, 5]` can pass the aggregate check while staying safe).

<div class="ref-item" id="image-png-decode_gen_soa13_tail"><a class="ref-name" href="#image-png-decode_gen_soa13_tail">image.png.decode_gen_soa13_tail</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/inflate/soa13.blood#L261" target="_blank" rel="noopener" title="image.png.decode_gen_soa13_tail on GitHub">pkg/image/png/zlib/inflate/soa13.blood ↗</a></div>

```blood sig
pub fn image.png.decode_gen_soa13_tail(body: [u8], bits_tbl: [u8], vals_tbl: [u16], sub_tbl: [u32], ev_tbl: [u32], lengths: [u8; 320], hlit: u64, hdist: u64, mut dist_ready: bool, mut dist: [u32], window: u64, expected: u64, mut b: FastBits, mut pos_io: u64, mut out: [u8]) -> bool
```

Tail decoder for 13-bit SoA pair tables. Emits only the first symbol of each
entry using `lengths[sym0]` for its exact bit width.

<div class="ref-item" id="image-png-decode_lit_block_soa"><a class="ref-name" href="#image-png-decode_lit_block_soa">image.png.decode_lit_block_soa</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib.blood#L278" target="_blank" rel="noopener" title="image.png.decode_lit_block_soa on GitHub">pkg/image/png/zlib.blood ↗</a></div>

```blood sig
pub fn image.png.decode_lit_block_soa(body: [u8], base: [u16], bits_tbl: [u8], vals_tbl: [u32], mut out: [u8], mut b: FastBits, mut pos_io: u64, block_end: u64) -> bool
```

Non-wrapping 4-lookup 12-bit SoA literal-only DEFLATE block decoder.
Software-pipelines `i0`/`w0` across the refill when `cnt >= 12` so the
64-bit input load+shift overlaps with the first `bits_tbl` lookup.

<div class="ref-item" id="image-png-double_soa_u16"><a class="ref-name" href="#image-png-double_soa_u16">image.png.double_soa_u16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/tables.blood#L319" target="_blank" rel="noopener" title="image.png.double_soa_u16 on GitHub">pkg/image/png/zlib/tables.blood ↗</a></div>

```blood sig
pub fn image.png.double_soa_u16(mut bits_tbl: [u8], mut vals_tbl: [u16], size: u64)
```

Double the first `size` entries of a `(bits: [u8], vals: [u16])` SoA table
into `size..2*size` using contiguous AVX2 (`u8x32` + `u16x16`) copies.
`size` must be a power of 2 in `1..=4096`.

<div class="ref-item" id="image-png-double_soa_u32"><a class="ref-name" href="#image-png-double_soa_u32">image.png.double_soa_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/tables.blood#L277" target="_blank" rel="noopener" title="image.png.double_soa_u32 on GitHub">pkg/image/png/zlib/tables.blood ↗</a></div>

```blood sig
pub fn image.png.double_soa_u32(mut bits_tbl: [u8], mut vals_tbl: [u32], size: u64)
```

Double the first `size` entries of a `(bits: [u8], vals: [u32])` SoA table
into `size..2*size` using contiguous AVX2 (`u8x32` + `u32x8`) copies.
`size` must be a power of 2 in `1..=2048`.

<div class="ref-item" id="image-png-emit_photo_block"><a class="ref-name" href="#image-png-emit_photo_block">image.png.emit_photo_block</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/encode.blood#L554" target="_blank" rel="noopener" title="image.png.emit_photo_block on GitHub">pkg/image/png/zlib/encode.blood ↗</a></div>

```blood sig
pub fn image.png.emit_photo_block(block: [u8], last: bool, mut s: HuffScratch, mut w: FastWriter, mut out: [u8])
```

Emit one <= 65535-byte block (stored or literal-only dynamic) directly into
`out` while `block` is hot in cache. Caller must keep at least
`block.len() + 14` bytes available past `w.pos`.

<div class="ref-item" id="image-png-encode"><a class="ref-name" href="#image-png-encode">image.png.encode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/encode.blood#L206" target="_blank" rel="noopener" title="image.png.encode on GitHub">pkg/image/png/encode.blood ↗</a></div>

```blood sig
pub fn image.png.encode(source: view image.Image) -> Vec<u8> fails { image.Error }
```

Encode RGBA8, storing RGB8 when every alpha sample is 255.

<div class="ref-item" id="image-png-fast_align"><a class="ref-name" href="#image-png-fast_align">image.png.fast_align</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/encode.blood#L80" target="_blank" rel="noopener" title="image.png.fast_align on GitHub">pkg/image/png/zlib/encode.blood ↗</a></div>

```blood sig
pub fn image.png.fast_align(mut w: FastWriter, mut out: [u8])
```

Flush the at-most-seven pending bits with zero padding so a stored
block or the final stream ends on a byte boundary.

<div class="ref-item" id="image-png-filter_rgb_bulk_avg"><a class="ref-name" href="#image-png-filter_rgb_bulk_avg">image.png.filter_rgb_bulk_avg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/filter/emit.blood#L122" target="_blank" rel="noopener" title="image.png.filter_rgb_bulk_avg on GitHub">pkg/image/png/filter/emit.blood ↗</a></div>

```blood sig
pub fn image.png.filter_rgb_bulk_avg(rc: [u8], rp: [u8], ac: [u8], mut dst: [u8], blocks: u64)
```

<div class="ref-item" id="image-png-filter_rgb_bulk_paeth"><a class="ref-name" href="#image-png-filter_rgb_bulk_paeth">image.png.filter_rgb_bulk_paeth</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/filter/emit.blood#L137" target="_blank" rel="noopener" title="image.png.filter_rgb_bulk_paeth on GitHub">pkg/image/png/filter/emit.blood ↗</a></div>

```blood sig
pub fn image.png.filter_rgb_bulk_paeth(rc: [u8], rp: [u8], ac: [u8], ap: [u8], mut dst: [u8], blocks: u64)
```

<div class="ref-item" id="image-png-filter_rgb_bulk_sub"><a class="ref-name" href="#image-png-filter_rgb_bulk_sub">image.png.filter_rgb_bulk_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/filter/emit.blood#L107" target="_blank" rel="noopener" title="image.png.filter_rgb_bulk_sub on GitHub">pkg/image/png/filter/emit.blood ↗</a></div>

```blood sig
pub fn image.png.filter_rgb_bulk_sub(rc: [u8], rp: [u8], mut dst: [u8], blocks: u64)
```

<div class="ref-item" id="image-png-filter_rgb_bulk0"><a class="ref-name" href="#image-png-filter_rgb_bulk0">image.png.filter_rgb_bulk0</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/filter/emit.blood#L94" target="_blank" rel="noopener" title="image.png.filter_rgb_bulk0 on GitHub">pkg/image/png/filter/emit.blood ↗</a></div>

```blood sig
pub fn image.png.filter_rgb_bulk0(src: [u8], mut dst: [u8], blocks: u64)
```

Non-wrapping bulk 2x16-byte (8 RGBA -> 24 RGB) filter loops (4-byte trailing
slack in `dst` so each 12-byte packed output stores via one 16-byte write).

<div class="ref-item" id="image-png-filter_row"><a class="ref-name" href="#image-png-filter_row">image.png.filter_row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/filter.blood#L443" target="_blank" rel="noopener" title="image.png.filter_row on GitHub">pkg/image/png/filter.blood ↗</a></div>

```blood sig
pub fn image.png.filter_row(row: [u8], above: [u8], rgb: bool, mut out: [u8])
```

Filter straight from RGBA. Opaque rows drop the redundant alpha lane
only at the store, so no RGB staging buffer is needed.

<div class="ref-item" id="image-png-filter_row_hint"><a class="ref-name" href="#image-png-filter_row_hint">image.png.filter_row_hint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/filter.blood#L319" target="_blank" rel="noopener" title="image.png.filter_row_hint on GitHub">pkg/image/png/filter.blood ↗</a></div>

```blood sig
pub fn image.png.filter_row_hint(row: [u8], above: [u8], rgb: bool, hint: u8, mut out: [u8]) -> u8
```

Filter straight from RGBA in a single pass when `hint` matches the winning
filter, returning the chosen filter byte (`0..=4`). Output bytes and filter
choice are bit-identical to `select_filter` + `filter_rgb`/`filter_rgba`.

<div class="ref-item" id="image-png-inflate_rows"><a class="ref-name" href="#image-png-inflate_rows">image.png.inflate_rows</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/inflate.blood#L316" target="_blank" rel="noopener" title="image.png.inflate_rows on GitHub">pkg/image/png/zlib/inflate.blood ↗</a></div>

```blood sig
pub fn image.png.inflate_rows(z: [u8], expected: u64, chunks: u64) -> Vec<u8> fails { image.Error }
```

Decode one zlib stream of exactly `expected` row bytes. PNG 3 §11.2.3
allows unused IDAT bytes after the stream's Adler-32 checksum.

<div class="ref-item" id="image-png-inflate_rows_into"><a class="ref-name" href="#image-png-inflate_rows_into">image.png.inflate_rows_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/inflate.blood#L341" target="_blank" rel="noopener" title="image.png.inflate_rows_into on GitHub">pkg/image/png/zlib/inflate.blood ↗</a></div>

```blood sig
pub fn image.png.inflate_rows_into(z: [u8], expected: u64, min_cap: u64, chunks: u64, mut out: Vec<u8>) fails { image.Error }
```

Like `inflate_rows_with_cap`, appending `expected` bytes onto `out` (reusing its capacity when
available) and restoring `out.len()` on failure.

<div class="ref-item" id="image-png-inflate_rows_with_cap"><a class="ref-name" href="#image-png-inflate_rows_with_cap">image.png.inflate_rows_with_cap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/inflate.blood#L325" target="_blank" rel="noopener" title="image.png.inflate_rows_with_cap on GitHub">pkg/image/png/zlib/inflate.blood ↗</a></div>

```blood sig
pub fn image.png.inflate_rows_with_cap(z: [u8], expected: u64, min_cap: u64, chunks: u64) -> Vec<u8> fails { image.Error }
```

Like `inflate_rows`, honoring `min_cap` as a pre-sizing hint so 8-bit RGB decode can
expand RGB to RGBA8 in place without a second full-frame allocation or page-fault sweep.
Hints above `image.MAX_RASTER_PIXELS * 4` or `expected + expected / 2 + 4096` (or when
`expected` exceeds `image.MAX_RASTER_PIXELS * 4`) are ignored, allocating for `expected`
(plus fast-path slack where applicable).

<div class="ref-item" id="image-png-is_all_byte"><a class="ref-name" href="#image-png-is_all_byte">image.png.is_all_byte</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/encode.blood#L637" target="_blank" rel="noopener" title="image.png.is_all_byte on GitHub">pkg/image/png/zlib/encode.blood ↗</a></div>

```blood sig
pub fn image.png.is_all_byte(raw: [u8], target: u8) -> bool
```

Return true when every byte of `raw` equals `target`.

<div class="ref-item" id="image-png-lengths_eq257"><a class="ref-name" href="#image-png-lengths_eq257">image.png.lengths_eq257</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib.blood#L260" target="_blank" rel="noopener" title="image.png.lengths_eq257 on GitHub">pkg/image/png/zlib.blood ↗</a></div>

```blood sig
pub fn image.png.lengths_eq257(a: [u8; 257], b: [u8; 257]) -> bool
```

<div class="ref-item" id="image-png-pack_gen_nonlit"><a class="ref-name" href="#image-png-pack_gen_nonlit">image.png.pack_gen_nonlit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/tables.blood#L258" target="_blank" rel="noopener" title="image.png.pack_gen_nonlit on GitHub">pkg/image/png/zlib/tables.blood ↗</a></div>

```blood sig
pub fn image.png.pack_gen_nonlit(s: u64, w: u32) -> u32
```

<div class="ref-item" id="image-png-paeth16"><a class="ref-name" href="#image-png-paeth16">image.png.paeth16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/filter.blood#L14" target="_blank" rel="noopener" title="image.png.paeth16 on GitHub">pkg/image/png/filter.blood ↗</a></div>

```blood sig
pub fn image.png.paeth16(left: simd<u8, 16>, up: simd<u8, 16>, diag: simd<u8, 16>) -> simd<u8, 16>
```

Paeth's distances to left and up are |up-diag| and |left-diag|.
The diagonal can win only when left and up straddle it. In that
case its distance is their absolute difference, which fits one byte.

<div class="ref-item" id="image-png-paeth32"><a class="ref-name" href="#image-png-paeth32">image.png.paeth32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/filter.blood#L31" target="_blank" rel="noopener" title="image.png.paeth32 on GitHub">pkg/image/png/filter.blood ↗</a></div>

```blood sig
pub fn image.png.paeth32(left: simd<u8, 32>, up: simd<u8, 32>, diag: simd<u8, 32>) -> simd<u8, 32>
```

<div class="ref-item" id="image-png-photo_residuals"><a class="ref-name" href="#image-png-photo_residuals">image.png.photo_residuals</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/encode.blood#L38" target="_blank" rel="noopener" title="image.png.photo_residuals on GitHub">pkg/image/png/zlib/encode.blood ↗</a></div>

```blood sig
pub fn image.png.photo_residuals(raw: [u8]) -> bool
```

A photo's filtered bytes are small, but long equal strings are rare.
Sample three-byte repeats (DEFLATE's minimum match length) before paying
for a full sliding-window search. Flat art, text and small images still
use the standard compressor.

<div class="ref-item" id="image-png-read_dyn_lengths"><a class="ref-name" href="#image-png-read_dyn_lengths">image.png.read_dyn_lengths</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/inflate.blood#L56" target="_blank" rel="noopener" title="image.png.read_dyn_lengths on GitHub">pkg/image/png/zlib/inflate.blood ↗</a></div>

```blood sig
pub fn image.png.read_dyn_lengths(body: [u8], mut b: FastBits, mut lengths: [u8; 320]) -> Option<(u64, u64, u32)>
```

Parse a dynamic DEFLATE block header (HLIT/HDIST/HCLEN and code lengths)
into `lengths[0..hlit + hdist]`. Returns `(hlit, hdist, lit_mass)` where
`lit_mass` is the Kraft probability mass of literal symbols `0..256` out of
`32768`, or `.None` on malformed/truncated input.

<div class="ref-item" id="image-png-score_emit_rgb_avg"><a class="ref-name" href="#image-png-score_emit_rgb_avg">image.png.score_emit_rgb_avg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/filter/score_emit.blood#L205" target="_blank" rel="noopener" title="image.png.score_emit_rgb_avg on GitHub">pkg/image/png/filter/score_emit.blood ↗</a></div>

```blood sig
pub fn image.png.score_emit_rgb_avg(rc: [u8], ac: [u8], rp: [u8], ap: [u8], mut dst: [u8], mut totals: [u32; 5]) requires rc.len() == ac.len() && rc.len() == rp.len() && rc.len() == ap.len()
```

<div class="ref-item" id="image-png-score_emit_rgb_paeth"><a class="ref-name" href="#image-png-score_emit_rgb_paeth">image.png.score_emit_rgb_paeth</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/filter/score_emit.blood#L209" target="_blank" rel="noopener" title="image.png.score_emit_rgb_paeth on GitHub">pkg/image/png/filter/score_emit.blood ↗</a></div>

```blood sig
pub fn image.png.score_emit_rgb_paeth(rc: [u8], ac: [u8], rp: [u8], ap: [u8], mut dst: [u8], mut totals: [u32; 5]) requires rc.len() == ac.len() && rc.len() == rp.len() && rc.len() == ap.len()
```

<div class="ref-item" id="image-png-score_emit_rgb_sub"><a class="ref-name" href="#image-png-score_emit_rgb_sub">image.png.score_emit_rgb_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/filter/score_emit.blood#L197" target="_blank" rel="noopener" title="image.png.score_emit_rgb_sub on GitHub">pkg/image/png/filter/score_emit.blood ↗</a></div>

```blood sig
pub fn image.png.score_emit_rgb_sub(rc: [u8], ac: [u8], rp: [u8], ap: [u8], mut dst: [u8], mut totals: [u32; 5]) requires rc.len() == ac.len() && rc.len() == rp.len() && rc.len() == ap.len()
```

<div class="ref-item" id="image-png-score_emit_rgb_up"><a class="ref-name" href="#image-png-score_emit_rgb_up">image.png.score_emit_rgb_up</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/filter/score_emit.blood#L201" target="_blank" rel="noopener" title="image.png.score_emit_rgb_up on GitHub">pkg/image/png/filter/score_emit.blood ↗</a></div>

```blood sig
pub fn image.png.score_emit_rgb_up(rc: [u8], ac: [u8], rp: [u8], ap: [u8], mut dst: [u8], mut totals: [u32; 5]) requires rc.len() == ac.len() && rc.len() == rp.len() && rc.len() == ap.len()
```

<div class="ref-item" id="image-png-score_emit_rgba_avg"><a class="ref-name" href="#image-png-score_emit_rgba_avg">image.png.score_emit_rgba_avg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/filter/score_emit.blood#L148" target="_blank" rel="noopener" title="image.png.score_emit_rgba_avg on GitHub">pkg/image/png/filter/score_emit.blood ↗</a></div>

```blood sig
pub fn image.png.score_emit_rgba_avg(rc: [u8], ac: [u8], rp: [u8], ap: [u8], mut dst: [u8], mut totals: [u32; 5]) requires rc.len() == ac.len() && rc.len() == rp.len() && rc.len() == ap.len() && rc.len() == dst.len()
```

<div class="ref-item" id="image-png-score_emit_rgba_paeth"><a class="ref-name" href="#image-png-score_emit_rgba_paeth">image.png.score_emit_rgba_paeth</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/filter/score_emit.blood#L152" target="_blank" rel="noopener" title="image.png.score_emit_rgba_paeth on GitHub">pkg/image/png/filter/score_emit.blood ↗</a></div>

```blood sig
pub fn image.png.score_emit_rgba_paeth(rc: [u8], ac: [u8], rp: [u8], ap: [u8], mut dst: [u8], mut totals: [u32; 5]) requires rc.len() == ac.len() && rc.len() == rp.len() && rc.len() == ap.len() && rc.len() == dst.len()
```

<div class="ref-item" id="image-png-score_emit_rgba_sub"><a class="ref-name" href="#image-png-score_emit_rgba_sub">image.png.score_emit_rgba_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/filter/score_emit.blood#L140" target="_blank" rel="noopener" title="image.png.score_emit_rgba_sub on GitHub">pkg/image/png/filter/score_emit.blood ↗</a></div>

```blood sig
pub fn image.png.score_emit_rgba_sub(rc: [u8], ac: [u8], rp: [u8], ap: [u8], mut dst: [u8], mut totals: [u32; 5]) requires rc.len() == ac.len() && rc.len() == rp.len() && rc.len() == ap.len() && rc.len() == dst.len()
```

<div class="ref-item" id="image-png-score_emit_rgba_up"><a class="ref-name" href="#image-png-score_emit_rgba_up">image.png.score_emit_rgba_up</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/filter/score_emit.blood#L144" target="_blank" rel="noopener" title="image.png.score_emit_rgba_up on GitHub">pkg/image/png/filter/score_emit.blood ↗</a></div>

```blood sig
pub fn image.png.score_emit_rgba_up(rc: [u8], ac: [u8], rp: [u8], ap: [u8], mut dst: [u8], mut totals: [u32; 5]) requires rc.len() == ac.len() && rc.len() == rp.len() && rc.len() == ap.len() && rc.len() == dst.len()
```

<div class="ref-item" id="image-png-short_period_dominant"><a class="ref-name" href="#image-png-short_period_dominant">image.png.short_period_dominant</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/encode.blood#L663" target="_blank" rel="noopener" title="image.png.short_period_dominant on GitHub">pkg/image/png/zlib/encode.blood ↗</a></div>

```blood sig
pub fn image.png.short_period_dominant(raw: [u8]) -> bool
```

Sample up to 2048 positions for short-period repeats (periods 1, 2, 3, 4, 6, 8 bytes)
that dominate flat UI, gradient, striped, and checkerboard PNG scanlines.
`std.compress.deflate` level 6's backward-DP `plan_cover` can latch onto far row-stride
matches (e.g. across repeated filter-byte + zero-run scanlines) instead of short-distance
runs; level 5's dual-link lazy matcher avoids that penalty and shrinks these streams by
~29–60% at comparable speed. All-uniform buffers (>= 16 KiB) return false so level 6's
uniform-run fast path (`plan_rle_skip`) stays active.

<div class="ref-item" id="image-png-store_rgb8_from_32"><a class="ref-name" href="#image-png-store_rgb8_from_32">image.png.store_rgb8_from_32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/filter/score_emit.blood#L15" target="_blank" rel="noopener" title="image.png.store_rgb8_from_32 on GitHub">pkg/image/png/filter/score_emit.blood ↗</a></div>

```blood sig
pub fn image.png.store_rgb8_from_32(r: simd<u8, 32>, shuf: simd<u8, 32>, mut dst: [u8], di: u64)
```

<div class="ref-item" id="image-png-sum_u16x16"><a class="ref-name" href="#image-png-sum_u16x16">image.png.sum_u16x16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/filter.blood#L92" target="_blank" rel="noopener" title="image.png.sum_u16x16 on GitHub">pkg/image/png/filter.blood ↗</a></div>

```blood sig
pub fn image.png.sum_u16x16(acc: simd<u16, 16>) -> u32
```

<div class="ref-item" id="image-png-try_same_or_zero_row"><a class="ref-name" href="#image-png-try_same_or_zero_row">image.png.try_same_or_zero_row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/filter/score_emit.blood#L91" target="_blank" rel="noopener" title="image.png.try_same_or_zero_row on GitHub">pkg/image/png/filter/score_emit.blood ↗</a></div>

```blood sig
pub fn image.png.try_same_or_zero_row(row: [u8], above: [u8], rgb: bool, mut out: [u8]) -> u8
```

Fast path for scanlines identical to `above` (returning `0` when all active
bytes are zero and `2` otherwise, matching `select_filter`'s tie-break), or
`255` when any active byte differs (leaving `out` untouched).

<div class="ref-item" id="image-png-try_same_row_tag"><a class="ref-name" href="#image-png-try_same_row_tag">image.png.try_same_row_tag</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/filter/score_emit.blood#L48" target="_blank" rel="noopener" title="image.png.try_same_row_tag on GitHub">pkg/image/png/filter/score_emit.blood ↗</a></div>

```blood sig
pub fn image.png.try_same_row_tag(row: [u8], above: [u8], rgb: bool) -> u8
```

Return `0` when every active byte in `row` is zero and matches `above`, `2`
when `row` matches `above` with at least one nonzero active byte, or `255`
otherwise. Performs no writes so callers backed by zeroed buffers can skip
`zero_bytes`.

<div class="ref-item" id="image-png-try_soa_zlib_inflate_cap"><a class="ref-name" href="#image-png-try_soa_zlib_inflate_cap">image.png.try_soa_zlib_inflate_cap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/inflate.blood#L260" target="_blank" rel="noopener" title="image.png.try_soa_zlib_inflate_cap on GitHub">pkg/image/png/zlib/inflate.blood ↗</a></div>

```blood sig
pub fn image.png.try_soa_zlib_inflate_cap(z: [u8], expected: u64, max_blocks: u64, min_cap: u64) -> Option<Vec<u8>>
```

12/13-bit SoA zlib inflater for literal-dominant streams. Parses block 0's
Huffman header before allocating `out` and bails out with `.None` when
`min_len0 < 4` or literal probability mass is below `32_000 / 32_768`.
Blocks with `min_len >= 5` use the 13-bit pair-fused `(u8[8192], u16[8192])`
table (24 KiB); `min_len < 5` blocks use the 12-bit triple-fused table.
Returns `.None` when `expected` or `min_cap` exceeds `image.MAX_RASTER_PIXELS * 4`
(or `min_cap > expected + (expected >> 1) + 4096`) so callers fall back without trapping.

<div class="ref-item" id="image-png-validate_dist_lengths"><a class="ref-name" href="#image-png-validate_dist_lengths">image.png.validate_dist_lengths</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/tables.blood#L239" target="_blank" rel="noopener" title="image.png.validate_dist_lengths on GitHub">pkg/image/png/zlib/tables.blood ↗</a></div>

```blood sig
pub fn image.png.validate_dist_lengths(lengths: [u8], offset: u64, hdist: u64) -> bool
```

Validate an RFC 1951 distance code-length table without populating a
1024-entry lookup table (used for literal-only blocks where no match
symbol can be emitted).

<div class="ref-item" id="image-png-wave8_rgb_avg"><a class="ref-name" href="#image-png-wave8_rgb_avg">image.png.wave8_rgb_avg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/filter.blood#L462" target="_blank" rel="noopener" title="image.png.wave8_rgb_avg on GitHub">pkg/image/png/filter.blood ↗</a></div>

```blood sig
pub fn image.png.wave8_rgb_avg(mut raw: [u8], r0: u64, prev: u64, stride: u64, row_bytes: u64)
```

8-row `u8x32` diagonal-wavefront in-place Average unfilter for RGB8
(`bpp == 3`). Writes exact 12-byte stores per row so unread bytes and
inter-row filter bytes are untouched. `prev` and the 8 target rows must be
pairwise disjoint.

<div class="ref-item" id="image-png-zero_bytes"><a class="ref-name" href="#image-png-zero_bytes">image.png.zero_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/filter/score_emit.blood#L25" target="_blank" rel="noopener" title="image.png.zero_bytes on GitHub">pkg/image/png/filter/score_emit.blood ↗</a></div>

```blood sig
pub fn image.png.zero_bytes(mut dst: [u8], from: u64, count: u64)
```

Zero `count` bytes in `dst[from..from + count]` using 32-byte SIMD stores.

<div class="ref-item" id="image-ppm_encode"><a class="ref-name" href="#image-ppm_encode">image.ppm_encode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/ppm.blood#L140" target="_blank" rel="noopener" title="image.ppm_encode on GitHub">pkg/image/ppm.blood ↗</a></div>

```blood sig
pub fn image.ppm_encode(source: view Image) -> Vec<u8> fails { Error }
```

Binary Netpbm P6, 8 bits per sample. PPM has no alpha channel; like JPEG
this preserves the straight RGB values. Flatten first for a matte.

<div class="ref-item" id="image-premul4_i16"><a class="ref-name" href="#image-premul4_i16">image.premul4_i16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/simd.blood#L273" target="_blank" rel="noopener" title="image.premul4_i16 on GitHub">pkg/image/resize/simd.blood ↗</a></div>

```blood sig
pub fn image.premul4_i16(raw: simd<u8, 16>) -> simd<i16, 16>
```

Premultiply 4 RGBA8 pixels into linear centered `i16x16` (`[r*a - 32768, g*a - 32768, b*a - 32768, a]`):
lowers to 5 AVX2 instructions (`vpmovzxbw`, `vpshufb`, `vpor`, `vpmullw`, `vpxor`; total).

<div class="ref-item" id="image-probe"><a class="ref-name" href="#image-probe">image.probe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/probe.blood#L46" target="_blank" rel="noopener" title="image.probe on GitHub">pkg/image/probe.blood ↗</a></div>

```blood sig
pub fn image.probe(bytes: [u8], caps: Caps) -> Option<Header>
```

<div class="ref-item" id="image-push_quad16"><a class="ref-name" href="#image-push_quad16">image.push_quad16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize.blood#L25" target="_blank" rel="noopener" title="image.push_quad16 on GitHub">pkg/image/resize.blood ↗</a></div>

```blood sig
pub fn image.push_quad16(mut dst: Vec<i16>, w0: i16, w1: i16, w2: i16, w3: i16)
```

<div class="ref-item" id="image-qoi_encode"><a class="ref-name" href="#image-qoi_encode">image.qoi_encode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/qoi/encode.blood#L251" target="_blank" rel="noopener" title="image.qoi_encode on GitHub">pkg/image/qoi/encode.blood ↗</a></div>

```blood sig
pub fn image.qoi_encode(source: view Image) -> Vec<u8> fails { Error }
```

Encodes any RGBA image losslessly as four-channel QOI in sRGB. A run, index, diff or
luma chunk is preferred exactly as the reference encoder chooses them; RGB values hidden
behind zero alpha survive because the alpha channel is always written.

<div class="ref-item" id="image-qoi_header"><a class="ref-name" href="#image-qoi_header">image.qoi_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/qoi.blood#L45" target="_blank" rel="noopener" title="image.qoi_header on GitHub">pkg/image/qoi.blood ↗</a></div>

```blood sig
pub fn image.qoi_header(data: [u8], caps: Caps) -> Header fails { Error }
```

Reads the fixed header and requires the complete file shape: magic, 3 or 4 channels, both
colorspaces, a bounded pixel count, and the end marker at the very end of `data`.

<div class="ref-item" id="image-qoi_sample_mode"><a class="ref-name" href="#image-qoi_sample_mode">image.qoi_sample_mode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/qoi/decode.blood#L5" target="_blank" rel="noopener" title="image.qoi_sample_mode on GitHub">pkg/image/qoi/decode.blood ↗</a></div>

```blood sig
pub fn image.qoi_sample_mode(data: [u8], p_in: u64, chunks_end: u64, eager_only: bool, force_alpha: u32) -> u32
```

Peeks up to 64 upcoming opcodes (no pixel decoding) to pick the best block kernel.

<div class="ref-item" id="image-resample"><a class="ref-name" href="#image-resample">image.resample</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resample.blood#L453" target="_blank" rel="noopener" title="image.resample on GitHub">pkg/image/resample.blood ↗</a></div>

```blood sig
pub fn image.resample(source: view Image, w: u32, h: u32, filter: Filter) -> Image fails { Error }
```

Resample straight RGBA8 with Pillow's pixel centers and byte rounding.
Identity and nearest-neighbor sampling preserve RGB even at zero alpha.

<div class="ref-item" id="image-resample_region"><a class="ref-name" href="#image-resample_region">image.resample_region</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resample.blood#L503" target="_blank" rel="noopener" title="image.resample_region on GitHub">pkg/image/resample.blood ↗</a></div>

```blood sig
pub fn image.resample_region(source: view Image, rect: Rect, w: u32, h: u32, filter: Filter) -> Image fails { Error }
```

Resamples `rect` from `source` to `w` by `h` using `resample`'s filter and rounding rules.
Kernel taps stay strictly inside `rect` so surrounding pixels never bleed into the result.
Both `rect` and the output are bounded by `DEFAULT_MAX_PIXELS`; `source` itself may be up to
`MAX_RASTER_PIXELS`. Reads strided rows directly without allocating an intermediate crop.

<div class="ref-item" id="image-resize"><a class="ref-name" href="#image-resize">image.resize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize.blood#L386" target="_blank" rel="noopener" title="image.resize on GitHub">pkg/image/resize.blood ↗</a></div>

```blood sig
pub fn image.resize(source: view Image, out_w: u32, out_h: u32) -> Image fails { Error }
```

<div class="ref-item" id="image-resize_with_cap"><a class="ref-name" href="#image-resize_with_cap">image.resize_with_cap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize.blood#L390" target="_blank" rel="noopener" title="image.resize_with_cap on GitHub">pkg/image/resize.blood ↗</a></div>

```blood sig
pub fn image.resize_with_cap(source: view Image, out_w: u32, out_h: u32, max_pixels: u64) -> Image fails { Error }
```

<div class="ref-item" id="image-source_bytes"><a class="ref-name" href="#image-source_bytes">image.source_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/pixels.blood#L21" target="_blank" rel="noopener" title="image.source_bytes on GitHub">pkg/image/pixels.blood ↗</a></div>

```blood sig
pub fn image.source_bytes(source: view Image, limit: u64) -> u64 fails { Error }
```

Encoders and processors all consume exactly one tightly packed RGBA8 raster.

<div class="ref-item" id="image-split16_px_off"><a class="ref-name" href="#image-split16_px_off">image.split16_px_off</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/split16.blood#L94" target="_blank" rel="noopener" title="image.split16_px_off on GitHub">pkg/image/resize/split16.blood ↗</a></div>

```blood sig
pub fn image.split16_px_off(x: u64) -> u64
```

<div class="ref-item" id="image-split16_slot"><a class="ref-name" href="#image-split16_slot">image.split16_slot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/split16.blood#L99" target="_blank" rel="noopener" title="image.split16_slot on GitHub">pkg/image/resize/split16.blood ↗</a></div>

```blood sig
pub fn image.split16_slot(sy: u32, slots: u64, mask: u64) -> u64
```

<div class="ref-item" id="image-stage_row_alpha_lin"><a class="ref-name" href="#image-stage_row_alpha_lin">image.stage_row_alpha_lin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/split16.blood#L104" target="_blank" rel="noopener" title="image.stage_row_alpha_lin on GitHub">pkg/image/resize/split16.blood ↗</a></div>

```blood sig
pub fn image.stage_row_alpha_lin(src: [u8], count: u64, mut pm_lin: [u8])
```

Premultiply `count` RGBA8 pixels into linear centered `i16` (`pm_lin`, 8B/px) plus 32 zero pad bytes.

<div class="ref-item" id="image-store_pair_u64_u8x16"><a class="ref-name" href="#image-store_pair_u64_u8x16">image.store_pair_u64_u8x16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/wave.blood#L636" target="_blank" rel="noopener" title="image.store_pair_u64_u8x16 on GitHub">pkg/image/png/wave.blood ↗</a></div>

```blood sig
pub fn image.store_pair_u64_u8x16(mut raw: [u8], a: u64, b: u64, v: simd<u8, 16>)
```

<div class="ref-item" id="image-store_pair12"><a class="ref-name" href="#image-store_pair12">image.store_pair12</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/wave.blood#L423" target="_blank" rel="noopener" title="image.store_pair12 on GitHub">pkg/image/png/wave.blood ↗</a></div>

```blood sig
pub fn image.store_pair12(mut raw: [u8], a: u64, b: u64, v: simd<u8, 32>)
```

<div class="ref-item" id="image-store_pair16"><a class="ref-name" href="#image-store_pair16">image.store_pair16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/wave.blood#L412" target="_blank" rel="noopener" title="image.store_pair16 on GitHub">pkg/image/png/wave.blood ↗</a></div>

```blood sig
pub fn image.store_pair16(mut raw: [u8], a: u64, b: u64, v: simd<u8, 32>)
```

<div class="ref-item" id="image-store_split16_8"><a class="ref-name" href="#image-store_split16_8">image.store_split16_8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/split16.blood#L156" target="_blank" rel="noopener" title="image.store_split16_8 on GitHub">pkg/image/resize/split16.blood ↗</a></div>

```blood sig
pub fn image.store_split16_8(s01: simd<i32, 8>, s23: simd<i32, 8>, s45: simd<i32, 8>, s67: simd<i32, 8>, mut cache: [u8], c0: u64, c1: u64, c2: u64, c3: u64, c4: u64, c5: u64, c6: u64, c7: u64, at: u64)
```

Unstaged 8-row opaque horizontal pass packing 2 rows per `u8x32` lane pair and using in-lane
`vpshufb` with zero-fill bytes (`128`) so each quad needs no `fold_pair8` and only 4 accumulators.
Checks each source/weight window per `x` inside the loop; specializes `nq == 2` and falls back to scalar otherwise when quad buffers are insufficient.
Store 8 rows of one split-16 horizontal output pixel (`c0..c7` + `at`) with one upfront bounds check.

<div class="ref-item" id="image-store_split16_one"><a class="ref-name" href="#image-store_split16_one">image.store_split16_one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/split16.blood#L76" target="_blank" rel="noopener" title="image.store_split16_one on GitHub">pkg/image/resize/split16.blood ↗</a></div>

```blood sig
pub fn image.store_split16_one(h4: simd<i32, 4>, mut cache: [u8], at: u64)
```

<div class="ref-item" id="image-store_split16_pair"><a class="ref-name" href="#image-store_split16_pair">image.store_split16_pair</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/split16.blood#L66" target="_blank" rel="noopener" title="image.store_split16_pair on GitHub">pkg/image/resize/split16.blood ↗</a></div>

```blood sig
pub fn image.store_split16_pair(h01: simd<i32, 8>, mut cache: [u8], at0: u64, at1: u64)
```

<div class="ref-item" id="image-store_split16_pair_fast"><a class="ref-name" href="#image-store_split16_pair_fast">image.store_split16_pair_fast</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/split16.blood#L146" target="_blank" rel="noopener" title="image.store_split16_pair_fast on GitHub">pkg/image/resize/split16.blood ↗</a></div>

```blood sig
pub fn image.store_split16_pair_fast(s01: simd<i32, 8>, mut cache: [u8], at0: u64, at1: u64)
```

Store a pair of row accumulators `[row_a (4 ch), row_b (4 ch)]` as split-16 `[lo, hi]` 64-bit words.
Caller ensures `cache` has room at `at0..at0+40` and `at1..at1+40`; guarded redundantly for direct callers.

<div class="ref-item" id="image-store_vfirst_group"><a class="ref-name" href="#image-store_vfirst_group">image.store_vfirst_group</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/vfirst.blood#L11" target="_blank" rel="noopener" title="image.store_vfirst_group on GitHub">pkg/image/resize/vfirst.blood ↗</a></div>

```blood sig
pub fn image.store_vfirst_group(va: simd<i32, 8>, vb: simd<i32, 8>, mut dst_lo: [u8], mut dst_hi: [u8], bx: u64)
```

Split one `zip16_lo`/`zip16_hi`-ordered 4-pixel accumulator pair into pair-interleaved `dst_lo`/`dst_hi` (32 B).
Packs into two 32-byte stores (`vmovdqu %ymm`) via a staging array eliminated by LLVM SROA.

<div class="ref-item" id="image-tga_decode"><a class="ref-name" href="#image-tga_decode">image.tga_decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/tga.blood#L480" target="_blank" rel="noopener" title="image.tga_decode on GitHub">pkg/image/tga.blood ↗</a></div>

```blood sig
pub fn image.tga_decode(data: [u8], caps: Caps) -> Image fails { Error }
```

Decodes a TGA 1.0 or 2.0 image into straight RGBA8, applying origin flags, palette entries and
alpha (including TGA 2.0 extension alpha attributes and un-premultiplication). Validates raster
framing before allocating the output buffer.

<div class="ref-item" id="image-tga_encode"><a class="ref-name" href="#image-tga_encode">image.tga_encode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/tga.blood#L489" target="_blank" rel="noopener" title="image.tga_encode on GitHub">pkg/image/tga.blood ↗</a></div>

```blood sig
pub fn image.tga_encode(source: view Image, options: TgaEncodeOptions = TgaEncodeOptions {}) -> Vec<u8> fails { Error }
```

Encodes a straight RGBA8 frame as a TGA 2.0 stream (with a trailing 26-byte footer so
`inspect`, `probe` and `decode` auto-detect it). `.Rgb` discards alpha; `.Gray` writes
each pixel's red channel byte and discards green, blue and alpha without luma conversion.
RLE packets stay within individual scanlines. Dimensions above 65,535 fail with `PixelLimit`.

<div class="ref-item" id="image-tga_inspect"><a class="ref-name" href="#image-tga_inspect">image.tga_inspect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/tga.blood#L473" target="_blank" rel="noopener" title="image.tga_inspect on GitHub">pkg/image/tga.blood ↗</a></div>

```blood sig
pub fn image.tga_inspect(data: [u8], caps: Caps) -> Header fails { Error }
```

Validates a TGA 1.0 or 2.0 header, image ID, color map, footer/extension/developer metadata
bounds, pixel budget (including `MAX_RASTER_PIXELS`), and raster payload framing without
allocating. Palette index values are checked during `tga_decode`.

<div class="ref-item" id="image-tiff_decode"><a class="ref-name" href="#image-tiff_decode">image.tiff_decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/tiff.blood#L1039" target="_blank" rel="noopener" title="image.tiff_decode on GitHub">pkg/image/tiff.blood ↗</a></div>

```blood sig
pub fn image.tiff_decode(data: [u8], caps: Caps) -> Image fails { Error }
```

Decodes the first IFD of an 8-bit or 16-bit TIFF 6.0 image into straight RGBA8.
16-bit images decode via `tiff_decode_16` (un-premultiplying associated alpha at 16-bit
precision) and keep each sample's high byte. `ExtraSamples = 1` is un-premultiplied with
half-up rounding (clamped to 255; `0` when alpha is `0`); `2`, `0` (unspecified), and omitted
keep the extra sample unchanged.

<div class="ref-item" id="image-tiff_decode_16"><a class="ref-name" href="#image-tiff_decode_16">image.tiff_decode_16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/tiff.blood#L1029" target="_blank" rel="noopener" title="image.tiff_decode_16 on GitHub">pkg/image/tiff.blood ↗</a></div>

```blood sig
pub fn image.tiff_decode_16(data: [u8], caps: Caps) -> Image16 fails { Error }
```

Decodes the first IFD of a 16-bit TIFF 6.0 image into straight native-endian samples.
Associated alpha (`ExtraSamples = 1`) is un-premultiplied with half-up rounding (clamped to
65535; `0` when alpha is `0`); `ExtraSamples = 2`, `0` (unspecified), and omitted keep the
extra sample unchanged. Non-16-bit and palette TIFFs fail `Unsupported`; `Orientation` is
not applied.

<div class="ref-item" id="image-tiff_encode"><a class="ref-name" href="#image-tiff_encode">image.tiff_encode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/tiff.blood#L1053" target="_blank" rel="noopener" title="image.tiff_encode on GitHub">pkg/image/tiff.blood ↗</a></div>

```blood sig
pub fn image.tiff_encode(source: view Image, color: ColorType = .Rgba, options: TiffEncodeOptions = TiffEncodeOptions {}) -> Vec<u8> fails { Error }
```

Encodes a straight RGBA8 image as a single-IFD 8-bit TIFF 6.0 stream in `color` layout.
`.Rgb` discards alpha; `.Gray` and `.GrayAlpha` write the red channel byte with no luma
conversion. Writes `XResolution = 1/1`, `YResolution = 1/1`, `ResolutionUnit = 1`, and
`ExtraSamples = 2` (unassociated) for alpha. PackBits compresses each scanline separately, and
`RowsPerStrip` scales so strip count stays within `DEFAULT_MAX_CHUNKS`.

<div class="ref-item" id="image-tiff_encode_16"><a class="ref-name" href="#image-tiff_encode_16">image.tiff_encode_16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/tiff.blood#L1066" target="_blank" rel="noopener" title="image.tiff_encode_16 on GitHub">pkg/image/tiff.blood ↗</a></div>

```blood sig
pub fn image.tiff_encode_16(source: view Image16, options: TiffEncodeOptions = TiffEncodeOptions {}) -> Vec<u8> fails { Error }
```

Encodes a 16-bit raster as a single-IFD TIFF 6.0 stream in `source.color`, preserving every
sample bit. Writes `XResolution = 1/1`, `YResolution = 1/1`, `ResolutionUnit = 1`, and
`ExtraSamples = 2` (unassociated) for alpha. PackBits compresses each scanline separately, and
`RowsPerStrip` scales so strip count stays within `DEFAULT_MAX_CHUNKS`. Enforces
`MAX_RASTER_PIXELS` and `MAX_RASTER_SAMPLES16`.

<div class="ref-item" id="image-tiff_inspect"><a class="ref-name" href="#image-tiff_inspect">image.tiff_inspect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/tiff.blood#L1019" target="_blank" rel="noopener" title="image.tiff_inspect on GitHub">pkg/image/tiff.blood ↗</a></div>

```blood sig
pub fn image.tiff_inspect(data: [u8], caps: Caps) -> Header fails { Error }
```

Validates a TIFF 6.0 header, the full IFD chain (bounds, cycles, and overlaps), the first IFD's
tags, pixel and 16-bit sample ceilings (`MAX_RASTER_PIXELS` and `MAX_RASTER_SAMPLES16`),
strip bounds, minimum byte counts, and the aggregate strip-byte budget without decoding pixels.
Single-page files do not allocate.
BigTIFF (magic 43), tiled images, and unsupported bit depths or codings fail `Unsupported`.

<div class="ref-item" id="image-tr8_hi3"><a class="ref-name" href="#image-tr8_hi3">image.tr8_hi3</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/pixels.blood#L166" target="_blank" rel="noopener" title="image.tr8_hi3 on GitHub">pkg/image/pixels.blood ↗</a></div>

```blood sig
pub fn image.tr8_hi3(x: simd<i32, 8>, y: simd<i32, 8>) -> simd<i32, 8>
```

<div class="ref-item" id="image-tr8_lo3"><a class="ref-name" href="#image-tr8_lo3">image.tr8_lo3</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/pixels.blood#L159" target="_blank" rel="noopener" title="image.tr8_lo3 on GitHub">pkg/image/pixels.blood ↗</a></div>

```blood sig
pub fn image.tr8_lo3(x: simd<i32, 8>, y: simd<i32, 8>) -> simd<i32, 8>
```

<div class="ref-item" id="image-transpose_4x4_px_x2"><a class="ref-name" href="#image-transpose_4x4_px_x2">image.transpose_4x4_px_x2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/wave.blood#L441" target="_blank" rel="noopener" title="image.transpose_4x4_px_x2 on GitHub">pkg/image/png/wave.blood ↗</a></div>

```blood sig
pub fn image.transpose_4x4_px_x2(r0: simd<u8, 32>, r1: simd<u8, 32>, r2: simd<u8, 32>, r3: simd<u8, 32>) -> (simd<u8, 32>, simd<u8, 32>, simd<u8, 32>, simd<u8, 32>)
```

<div class="ref-item" id="image-transpose8"><a class="ref-name" href="#image-transpose8">image.transpose8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/pixels.blood#L174" target="_blank" rel="noopener" title="image.transpose8 on GitHub">pkg/image/pixels.blood ↗</a></div>

```blood sig
pub fn image.transpose8(v: [simd<i32, 8>; 8]) -> [simd<i32, 8>; 8]
```

In-register 3-stage butterfly transpose of an 8x8 `i32` matrix (28 shuffles, zero spills).

<div class="ref-item" id="image-try_resize_split16"><a class="ref-name" href="#image-try_resize_split16">image.try_resize_split16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/split16.blood#L348" target="_blank" rel="noopener" title="image.try_resize_split16 on GitHub">pkg/image/resize/split16.blood ↗</a></div>

```blood sig
pub fn image.try_resize_split16(source: view Image, out_w: u32, out_h: u32, out_bytes: u64, mode: SplitAlpha, horizontal: view Kernel, vertical: view Kernel) -> Option<Image> fails { Error }
```

<div class="ref-item" id="image-try_resize_split16_narrow"><a class="ref-name" href="#image-try_resize_split16_narrow">image.try_resize_split16_narrow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/split16.blood#L188" target="_blank" rel="noopener" title="image.try_resize_split16_narrow on GitHub">pkg/image/resize/split16.blood ↗</a></div>

```blood sig
pub fn image.try_resize_split16_narrow(source: view Image, out_w: u32, out_h: u32, out_bytes: u64, mode: SplitAlpha, horizontal: view Kernel, vertical: view Kernel) -> Option<Image> fails { Error }
```

Compact scalar fallback when `vertical.max_count` exceeds `WORK_BUDGET / 64` (262,144 rows),
packing `cache_lo` and `cache_hi` tightly at 16 bytes per pixel so cache stays within `WORK_BUDGET`.

<div class="ref-item" id="image-try_resize_split16_vfirst"><a class="ref-name" href="#image-try_resize_split16_vfirst">image.try_resize_split16_vfirst</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/vfirst.blood#L354" target="_blank" rel="noopener" title="image.try_resize_split16_vfirst on GitHub">pkg/image/resize/vfirst.blood ↗</a></div>

```blood sig
pub fn image.try_resize_split16_vfirst(source: view Image, out_w: u32, out_h: u32, out_bytes: u64, mode: SplitAlpha, horizontal: view Kernel, vertical: view Kernel) -> Option<Image>
```

Exact vertical-first split-16 resize for vertical downscales. Returns `.None` when inputs exceed
the 16 MiB `WORK_BUDGET`, lack packed horizontal quads, fail norm bounds, or hit non-opaque
alpha under `SpeculativeOpaque`.

<div class="ref-item" id="image-u8x32_to_i16x16"><a class="ref-name" href="#image-u8x32_to_i16x16">image.u8x32_to_i16x16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/simd.blood#L395" target="_blank" rel="noopener" title="image.u8x32_to_i16x16 on GitHub">pkg/image/resize/simd.blood ↗</a></div>

```blood sig
pub fn image.u8x32_to_i16x16(v: simd<u8, 32>) -> simd<i16, 16>
```

Zero-cost bitcast of 32 bytes (`u8x32`) to `i16x16` (LLVM SROA removes the staging array).

<div class="ref-item" id="image-unpremul_lanes8"><a class="ref-name" href="#image-unpremul_lanes8">image.unpremul_lanes8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/simd.blood#L333" target="_blank" rel="noopener" title="image.unpremul_lanes8 on GitHub">pkg/image/resize/simd.blood ↗</a></div>

```blood sig
pub fn image.unpremul_lanes8(v: simd<i32, 8>, inv: simd<f32, 8>, ac: simd<i32, 8>) -> simd<i32, 8>
```

Branchless exact 2-pixel unpremultiplication via `f32x8` FMA and `1.5 * 2^23` bias.
Exhaustively verified 0 mismatches across all `a in 0..=255` and `c in -10..=66000` plus `std.i32.MAX`:
`(a == 0) => 0`, else `min((c + (a >> 1)) / a, 255)` equals
`round_even(fma(min(max(c, 0), 255 * a) + (a >> 1), inv, -0.498f32))`.
Clamping numerator to `255 * a` in integer avoids float min/blend and yields `num == 0` when `a == 0`,
so `inv = 1.0f32 / max(a, 1)` stays exact for `a == 0` too without dividing by zero.

<div class="ref-item" id="image-vadd4_w"><a class="ref-name" href="#image-vadd4_w">image.vadd4_w</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/vfirst.blood#L268" target="_blank" rel="noopener" title="image.vadd4_w on GitHub">pkg/image/resize/vfirst.blood ↗</a></div>

```blood sig
pub fn image.vadd4_w(a: simd<i32, 4>, b: simd<i32, 4>) -> simd<i32, 4>
```

<div class="ref-item" id="image-vert_gen_acc2"><a class="ref-name" href="#image-vert_gen_acc2">image.vert_gen_acc2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resample/vertical.blood#L191" target="_blank" rel="noopener" title="image.vert_gen_acc2 on GitHub">pkg/image/resample/vertical.blood ↗</a></div>

```blood sig
pub fn image.vert_gen_acc2(r0: [u8], r1: [u8], w0: i32, w1: i32, ng: u64, first: bool, mut acc: [i32])
```

Single-accumulator strip helpers for `vert_sym_pairs_vec` and `vert_general_vec` (0 inner bounds checks).

<div class="ref-item" id="image-vert_gen_acc4"><a class="ref-name" href="#image-vert_gen_acc4">image.vert_gen_acc4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resample/vertical.blood#L162" target="_blank" rel="noopener" title="image.vert_gen_acc4 on GitHub">pkg/image/resample/vertical.blood ↗</a></div>

```blood sig
pub fn image.vert_gen_acc4(r0: [u8], r1: [u8], r2: [u8], r3: [u8], w0: i32, w1: i32, w2: i32, w3: i32, ng: u64, first: bool, mut acc: [i32])
```

Accumulate 4 general rows into `acc` (16 bytes/iter, 0 inner bounds checks via explicit `acc.len() < n`).

<div class="ref-item" id="image-vert_gen_acc6"><a class="ref-name" href="#image-vert_gen_acc6">image.vert_gen_acc6</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resample/vertical.blood#L128" target="_blank" rel="noopener" title="image.vert_gen_acc6 on GitHub">pkg/image/resample/vertical.blood ↗</a></div>

```blood sig
pub fn image.vert_gen_acc6(r0: [u8], r1: [u8], r2: [u8], r3: [u8], r4: [u8], r5: [u8], w0: i32, w1: i32, w2: i32, w3: i32, w4: i32, w5: i32, ng: u64, first: bool, mut acc: [i32])
```

Accumulate 6 general rows into `acc` (16 bytes/iter, 0 inner bounds checks via explicit `acc.len() < n`).

<div class="ref-item" id="image-vert_i16_acc2"><a class="ref-name" href="#image-vert_i16_acc2">image.vert_i16_acc2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/vfirst/vert.blood#L287" target="_blank" rel="noopener" title="image.vert_i16_acc2 on GitHub">pkg/image/resize/vfirst/vert.blood ↗</a></div>

```blood sig
pub fn image.vert_i16_acc2(pm: [u8], o0: u64, o1: u64, w01: simd<i16, 16>, ng: u64, first: bool, mut acc: [i32])
```

Accumulate 2 contiguous centered premul `i16` rows (4 px = 32 B/iter) into `acc`.

<div class="ref-item" id="image-vert_i16_acc2_store"><a class="ref-name" href="#image-vert_i16_acc2_store">image.vert_i16_acc2_store</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/vfirst/vert.blood#L278" target="_blank" rel="noopener" title="image.vert_i16_acc2_store on GitHub">pkg/image/resize/vfirst/vert.blood ↗</a></div>

```blood sig
pub fn image.vert_i16_acc2_store(pm: [u8], o0: u64, o1: u64, w01: simd<i16, 16>, ng: u64, first: bool, acc: [i32], mut dst_lo: [u8], mut dst_hi: [u8])
```

Fused terminal 2-tap centered premul `i16` vertical accumulate + split-16 store (pass `w1 = 0` for 1 tap).

<div class="ref-item" id="image-vert_i16_acc4_store"><a class="ref-name" href="#image-vert_i16_acc4_store">image.vert_i16_acc4_store</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/vfirst/vert.blood#L269" target="_blank" rel="noopener" title="image.vert_i16_acc4_store on GitHub">pkg/image/resize/vfirst/vert.blood ↗</a></div>

```blood sig
pub fn image.vert_i16_acc4_store(pm: [u8], o0: u64, o1: u64, o2: u64, o3: u64, w01: simd<i16, 16>, w23: simd<i16, 16>, ng: u64, first: bool, acc: [i32], mut dst_lo: [u8], mut dst_hi: [u8])
```

Fused terminal 4-tap centered premul `i16` vertical accumulate + split-16 store (pass `w3 = 0` for 3 taps).

<div class="ref-item" id="image-vert_i16_acc6"><a class="ref-name" href="#image-vert_i16_acc6">image.vert_i16_acc6</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/vfirst/vert.blood#L251" target="_blank" rel="noopener" title="image.vert_i16_acc6 on GitHub">pkg/image/resize/vfirst/vert.blood ↗</a></div>

```blood sig
pub fn image.vert_i16_acc6(pm: [u8], o0: u64, o1: u64, o2: u64, o3: u64, o4: u64, o5: u64, w01: simd<i16, 16>, w23: simd<i16, 16>, w45: simd<i16, 16>, ng: u64, first: bool, mut acc: [i32])
```

Accumulate 6 contiguous centered premul `i16` rows (4 px = 32 B/iter) into `acc`.

<div class="ref-item" id="image-vert_i16_acc6_store"><a class="ref-name" href="#image-vert_i16_acc6_store">image.vert_i16_acc6_store</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/vfirst/vert.blood#L260" target="_blank" rel="noopener" title="image.vert_i16_acc6_store on GitHub">pkg/image/resize/vfirst/vert.blood ↗</a></div>

```blood sig
pub fn image.vert_i16_acc6_store(pm: [u8], o0: u64, o1: u64, o2: u64, o3: u64, o4: u64, o5: u64, w01: simd<i16, 16>, w23: simd<i16, 16>, w45: simd<i16, 16>, ng: u64, first: bool, acc: [i32], mut dst_lo: [u8], mut dst_hi: [u8])
```

Fused terminal 6-tap centered premul `i16` vertical accumulate + split-16 store.

<div class="ref-item" id="image-vert_i16_acc8"><a class="ref-name" href="#image-vert_i16_acc8">image.vert_i16_acc8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/vfirst/vert.blood#L190" target="_blank" rel="noopener" title="image.vert_i16_acc8 on GitHub">pkg/image/resize/vfirst/vert.blood ↗</a></div>

```blood sig
pub fn image.vert_i16_acc8(pm: [u8], o0: u64, o1: u64, o2: u64, o3: u64, o4: u64, o5: u64, o6: u64, o7: u64, w01: simd<i16, 16>, w23: simd<i16, 16>, w45: simd<i16, 16>, w67: simd<i16, 16>, ng: u64, first: bool, mut acc: [i32])
```

Accumulate 8 contiguous premul `i16` rows (4 px/iter) into `acc`.

<div class="ref-item" id="image-vert_i16_acc8_store"><a class="ref-name" href="#image-vert_i16_acc8_store">image.vert_i16_acc8_store</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/vfirst/vert.blood#L199" target="_blank" rel="noopener" title="image.vert_i16_acc8_store on GitHub">pkg/image/resize/vfirst/vert.blood ↗</a></div>

```blood sig
pub fn image.vert_i16_acc8_store(pm: [u8], o0: u64, o1: u64, o2: u64, o3: u64, o4: u64, o5: u64, o6: u64, o7: u64, w01: simd<i16, 16>, w23: simd<i16, 16>, w45: simd<i16, 16>, w67: simd<i16, 16>, ng: u64, first: bool, acc: [i32], mut dst_lo: [u8], mut dst_hi: [u8])
```

Fused terminal 8-tap premul `i16` vertical accumulate (or 7 with `w7 = 0`) + pair-interleaved split-16 store.

<div class="ref-item" id="image-vert_split16_6_fill_planar"><a class="ref-name" href="#image-vert_split16_6_fill_planar">image.vert_split16_6_fill_planar</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/split16/vert.blood#L189" target="_blank" rel="noopener" title="image.vert_split16_6_fill_planar on GitHub">pkg/image/resize/split16/vert.blood ↗</a></div>

```blood sig
pub fn image.vert_split16_6_fill_planar(c: [u8], o0: u64, o1: u64, o2: u64, o3: u64, o4: u64, o5: u64, w01: simd<i16, 16>, w23: simd<i16, 16>, w45: simd<i16, 16>, blk: u64, mut pr: [i32], mut pg: [i32], mut pb: [i32], mut pa: [i32])
```

Fill planar RGBA `i32` strip (`blk * 4` pixels) for one 6-tap alpha vertical row (no calls inside).

<div class="ref-item" id="image-vert_split16_6_row_alpha"><a class="ref-name" href="#image-vert_split16_6_row_alpha">image.vert_split16_6_row_alpha</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/split16/vert.blood#L249" target="_blank" rel="noopener" title="image.vert_split16_6_row_alpha on GitHub">pkg/image/resize/split16/vert.blood ↗</a></div>

```blood sig
pub fn image.vert_split16_6_row_alpha(c: [u8], o0: u64, o1: u64, o2: u64, o3: u64, o4: u64, o5: u64, w01: simd<i16, 16>, w23: simd<i16, 16>, w45: simd<i16, 16>, ng: u64, mut out_row: [u8])
```

Dedicated 6-tap single-pass alpha vertical emit on interleaved cache using L1-resident planar
128-px strips for 8-pixel `vdivps` unpremultiplication (zero inner-loop calls or alpha gathers).

<div class="ref-item" id="image-vert_split16_6_row_opaque"><a class="ref-name" href="#image-vert_split16_6_row_opaque">image.vert_split16_6_row_opaque</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/split16/vert.blood#L146" target="_blank" rel="noopener" title="image.vert_split16_6_row_opaque on GitHub">pkg/image/resize/split16/vert.blood ↗</a></div>

```blood sig
pub fn image.vert_split16_6_row_opaque(c: [u8], o0: u64, o1: u64, o2: u64, o3: u64, o4: u64, o5: u64, w01: simd<i16, 16>, w23: simd<i16, 16>, w45: simd<i16, 16>, ng: u64, mut out_row: [u8])
```

Dedicated 6-tap single-pass opaque vertical emit on interleaved cache (6 row pointers).
Non-wrapping loop index plus explicit `out_row.len() < ng * 16` eliminates inner bounds checks.

<div class="ref-item" id="image-vert_split16_acc2_il"><a class="ref-name" href="#image-vert_split16_acc2_il">image.vert_split16_acc2_il</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/split16/vert.blood#L74" target="_blank" rel="noopener" title="image.vert_split16_acc2_il on GitHub">pkg/image/resize/split16/vert.blood ↗</a></div>

```blood sig
pub fn image.vert_split16_acc2_il(c: [u8], o0: u64, o1: u64, w0: i16, w1: i16, ng: u64, first: bool, mut acc_lo: [i32], mut acc_hi: [i32])
```

Accumulate 2 interleaved split-16 rows into `acc_lo`/`acc_hi` in `zip16_lo`/`zip16_hi` lane order.

<div class="ref-item" id="image-vert_split16_acc4_il"><a class="ref-name" href="#image-vert_split16_acc4_il">image.vert_split16_acc4_il</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/split16/vert.blood#L65" target="_blank" rel="noopener" title="image.vert_split16_acc4_il on GitHub">pkg/image/resize/split16/vert.blood ↗</a></div>

```blood sig
pub fn image.vert_split16_acc4_il(c: [u8], o0: u64, o1: u64, o2: u64, o3: u64, w01: simd<i16, 16>, w23: simd<i16, 16>, ng: u64, first: bool, mut acc_lo: [i32], mut acc_hi: [i32])
```

Accumulate 4 interleaved split-16 rows into `acc_lo`/`acc_hi` in `zip16_lo`/`zip16_hi` lane order.

<div class="ref-item" id="image-vert_split16_acc6_il"><a class="ref-name" href="#image-vert_split16_acc6_il">image.vert_split16_acc6_il</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/split16/vert.blood#L56" target="_blank" rel="noopener" title="image.vert_split16_acc6_il on GitHub">pkg/image/resize/split16/vert.blood ↗</a></div>

```blood sig
pub fn image.vert_split16_acc6_il(c: [u8], o0: u64, o1: u64, o2: u64, o3: u64, o4: u64, o5: u64, w01: simd<i16, 16>, w23: simd<i16, 16>, w45: simd<i16, 16>, ng: u64, first: bool, mut acc_lo: [i32], mut acc_hi: [i32])
```

Accumulate 6 interleaved split-16 rows into `acc_lo`/`acc_hi` in `zip16_lo`/`zip16_hi` lane order.

<div class="ref-item" id="image-vert_split16_emit_strip"><a class="ref-name" href="#image-vert_split16_emit_strip">image.vert_split16_emit_strip</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/split16/vert.blood#L83" target="_blank" rel="noopener" title="image.vert_split16_emit_strip on GitHub">pkg/image/resize/split16/vert.blood ↗</a></div>

```blood sig
pub fn image.vert_split16_emit_strip(acc_lo: [i32], acc_hi: [i32], ng: u64, opaque: bool, mut out_sub: [u8])
```

Emit `ng` 4-pixel groups from `zip16`-ordered `acc_lo`/`acc_hi` into `out_sub` (opaque or alpha).
Opaque packing is inlined directly to avoid cross-shard calls and caller-saved YMM spills.

<div class="ref-item" id="image-vert_split16_scalar_tail_il"><a class="ref-name" href="#image-vert_split16_scalar_tail_il">image.vert_split16_scalar_tail_il</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/split16/vert.blood#L271" target="_blank" rel="noopener" title="image.vert_split16_scalar_tail_il on GitHub">pkg/image/resize/split16/vert.blood ↗</a></div>

```blood sig
pub fn image.vert_split16_scalar_tail_il(c: [u8], t_at: [u64], w_taps: [i16], taps: u64, vec_px: u32, bw: u32, opaque: bool, mut out_row: [u8])
```

<div class="ref-item" id="image-vert_strip_emit_q22"><a class="ref-name" href="#image-vert_strip_emit_q22">image.vert_strip_emit_q22</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resample/vertical.blood#L245" target="_blank" rel="noopener" title="image.vert_strip_emit_q22 on GitHub">pkg/image/resample/vertical.blood ↗</a></div>

```blood sig
pub fn image.vert_strip_emit_q22(acc: [i32], ng: u64, mut dst: [u8], d_off: u64)
```

<div class="ref-item" id="image-vert_sym_acc4"><a class="ref-name" href="#image-vert_sym_acc4">image.vert_sym_acc4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resample/vertical.blood#L217" target="_blank" rel="noopener" title="image.vert_sym_acc4 on GitHub">pkg/image/resample/vertical.blood ↗</a></div>

```blood sig
pub fn image.vert_sym_acc4(a0: [u8], b0: [u8], a1: [u8], b1: [u8], w0: i32, w1: i32, ng: u64, first: bool, mut acc: [i32])
```

<div class="ref-item" id="image-vert_u8_acc2"><a class="ref-name" href="#image-vert_u8_acc2">image.vert_u8_acc2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/vfirst/vert.blood#L243" target="_blank" rel="noopener" title="image.vert_u8_acc2 on GitHub">pkg/image/resize/vfirst/vert.blood ↗</a></div>

```blood sig
pub fn image.vert_u8_acc2(src: [u8], o0: u64, o1: u64, w01: simd<i16, 16>, ng: u64, first: bool, mut acc: [i32])
```

Accumulate 2 contiguous `u8` RGBA source rows (4 px = 16 B/iter) into `acc`.

<div class="ref-item" id="image-vert_u8_acc2_store"><a class="ref-name" href="#image-vert_u8_acc2_store">image.vert_u8_acc2_store</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/vfirst/vert.blood#L234" target="_blank" rel="noopener" title="image.vert_u8_acc2_store on GitHub">pkg/image/resize/vfirst/vert.blood ↗</a></div>

```blood sig
pub fn image.vert_u8_acc2_store(src: [u8], o0: u64, o1: u64, w01: simd<i16, 16>, ng: u64, first: bool, acc: [i32], mut dst_lo: [u8], mut dst_hi: [u8])
```

Fused terminal 2-tap `u8` vertical accumulate + split-16 store (pass `w1 = 0` for 1 tap).

<div class="ref-item" id="image-vert_u8_acc4_store"><a class="ref-name" href="#image-vert_u8_acc4_store">image.vert_u8_acc4_store</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/vfirst/vert.blood#L225" target="_blank" rel="noopener" title="image.vert_u8_acc4_store on GitHub">pkg/image/resize/vfirst/vert.blood ↗</a></div>

```blood sig
pub fn image.vert_u8_acc4_store(src: [u8], o0: u64, o1: u64, o2: u64, o3: u64, w01: simd<i16, 16>, w23: simd<i16, 16>, ng: u64, first: bool, acc: [i32], mut dst_lo: [u8], mut dst_hi: [u8])
```

Fused terminal 4-tap `u8` vertical accumulate + split-16 store (pass `w3 = 0` for 3 taps).

<div class="ref-item" id="image-vert_u8_acc6"><a class="ref-name" href="#image-vert_u8_acc6">image.vert_u8_acc6</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/vfirst/vert.blood#L207" target="_blank" rel="noopener" title="image.vert_u8_acc6 on GitHub">pkg/image/resize/vfirst/vert.blood ↗</a></div>

```blood sig
pub fn image.vert_u8_acc6(src: [u8], o0: u64, o1: u64, o2: u64, o3: u64, o4: u64, o5: u64, w01: simd<i16, 16>, w23: simd<i16, 16>, w45: simd<i16, 16>, ng: u64, first: bool, mut acc: [i32])
```

<div class="ref-item" id="image-vert_u8_acc6_store"><a class="ref-name" href="#image-vert_u8_acc6_store">image.vert_u8_acc6_store</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/vfirst/vert.blood#L216" target="_blank" rel="noopener" title="image.vert_u8_acc6_store on GitHub">pkg/image/resize/vfirst/vert.blood ↗</a></div>

```blood sig
pub fn image.vert_u8_acc6_store(src: [u8], o0: u64, o1: u64, o2: u64, o3: u64, o4: u64, o5: u64, w01: simd<i16, 16>, w23: simd<i16, 16>, w45: simd<i16, 16>, ng: u64, first: bool, acc: [i32], mut dst_lo: [u8], mut dst_hi: [u8])
```

Fused terminal 6-tap `u8` vertical accumulate + split-16 store (avoids reloading `acc`).

<div class="ref-item" id="image-vert_u8_acc8"><a class="ref-name" href="#image-vert_u8_acc8">image.vert_u8_acc8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/vfirst/vert.blood#L172" target="_blank" rel="noopener" title="image.vert_u8_acc8 on GitHub">pkg/image/resize/vfirst/vert.blood ↗</a></div>

```blood sig
pub fn image.vert_u8_acc8(src: [u8], o0: u64, o1: u64, o2: u64, o3: u64, o4: u64, o5: u64, o6: u64, o7: u64, w01: simd<i16, 16>, w23: simd<i16, 16>, w45: simd<i16, 16>, w67: simd<i16, 16>, ng: u64, first: bool, mut acc: [i32])
```

Accumulate 8 contiguous `u8` RGBA source rows (4 px/iter) into `acc`.

<div class="ref-item" id="image-vert_u8_acc8_store"><a class="ref-name" href="#image-vert_u8_acc8_store">image.vert_u8_acc8_store</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/vfirst/vert.blood#L181" target="_blank" rel="noopener" title="image.vert_u8_acc8_store on GitHub">pkg/image/resize/vfirst/vert.blood ↗</a></div>

```blood sig
pub fn image.vert_u8_acc8_store(src: [u8], o0: u64, o1: u64, o2: u64, o3: u64, o4: u64, o5: u64, o6: u64, o7: u64, w01: simd<i16, 16>, w23: simd<i16, 16>, w45: simd<i16, 16>, w67: simd<i16, 16>, ng: u64, first: bool, acc: [i32], mut dst_lo: [u8], mut dst_hi: [u8])
```

Fused terminal 8-tap `u8` vertical accumulate (or 7 with `w7 = 0`) + pair-interleaved split-16 store.

<div class="ref-item" id="image-vert_u8_sym_acc2_c_store"><a class="ref-name" href="#image-vert_u8_sym_acc2_c_store">image.vert_u8_sym_acc2_c_store</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/vfirst/vert.blood#L42" target="_blank" rel="noopener" title="image.vert_u8_sym_acc2_c_store on GitHub">pkg/image/resize/vfirst/vert.blood ↗</a></div>

```blood sig
pub fn image.vert_u8_sym_acc2_c_store(src: [u8], a0: u64, b0: u64, a1: u64, b1: u64, c0: u64, w01: simd<i16, 16>, wcz: simd<i16, 16>, ng: u64, first: bool, acc: [i32], mut dst_lo: [u8], mut dst_hi: [u8])
```

Fused terminal 2 symmetric `u8` row pairs + center row directly to pair-interleaved `dst_lo`/`dst_hi`.
Takes `wcz = pair16(wc, 0)` as a parameter so LLVM preserves `vpmaddwd` instead of widening to `vpmulld`.

<div class="ref-item" id="image-vert_u8_sym_acc4"><a class="ref-name" href="#image-vert_u8_sym_acc4">image.vert_u8_sym_acc4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/vfirst/vert.blood#L6" target="_blank" rel="noopener" title="image.vert_u8_sym_acc4 on GitHub">pkg/image/resize/vfirst/vert.blood ↗</a></div>

```blood sig
pub fn image.vert_u8_sym_acc4(src: [u8], a0: u64, b0: u64, a1: u64, b1: u64, a2: u64, b2: u64, a3: u64, b3: u64, w01: simd<i16, 16>, w23: simd<i16, 16>, ng: u64, first: bool, mut acc: [i32])
```

Accumulate 6 contiguous `u8` RGBA source rows (4 px = 16 B/iter) into `acc` (`zip16_lo`/`zip16_hi` order).
Accumulate 4 symmetric `u8` row pairs (8 rows total, 4 px/iter) into `acc`.

<div class="ref-item" id="image-vert_vfirst_scalar_tail"><a class="ref-name" href="#image-vert_vfirst_scalar_tail">image.vert_vfirst_scalar_tail</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/vfirst.blood#L295" target="_blank" rel="noopener" title="image.vert_vfirst_scalar_tail on GitHub">pkg/image/resize/vfirst.blood ↗</a></div>

```blood sig
pub fn image.vert_vfirst_scalar_tail(src: [u8], nz_at: [u64], nz_w: [i16], nz: u64, vec_sw: u64, sw: u64, opaque: bool, mut dst_lo: [u8], mut dst_hi: [u8])
```

Scalar vertical tail (`vec_sw..sw`) for `try_resize_split16_vfirst` with wrapping arithmetic so
direct calls carrying a forged `vertical.max_norm` cannot trap on overflow.

<div class="ref-item" id="image-vertical_6pair_alpha_fill_planar"><a class="ref-name" href="#image-vertical_6pair_alpha_fill_planar">image.vertical_6pair_alpha_fill_planar</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/down2.blood#L113" target="_blank" rel="noopener" title="image.vertical_6pair_alpha_fill_planar on GitHub">pkg/image/resize/down2.blood ↗</a></div>

```blood sig
pub fn image.vertical_6pair_alpha_fill_planar(s0: [u8], s1: [u8], s2: [u8], s3: [u8], s4: [u8], s5: [u8], ws: [u8], blk: u64, mut pr: [i32], mut pg: [i32], mut pb: [i32], mut pa: [i32])
```

Pure-vector interior 6-pair (12-tap) vertical pass for exact-2x translucent downscale.
Each pair-row stores `[lo (32B), hi (32B)]` per 2 output pixels (64B/cache line).
Fill planar RGBA `i32` strips (`blk * 4` pixels) for `vertical_6pair_alpha_vec` so unpremul
runs 8 contiguous planar pixels per `vdivps` via `emit_unpremul_planar_row`.

<div class="ref-item" id="image-vi16_mul16"><a class="ref-name" href="#image-vi16_mul16">image.vi16_mul16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/simd.blood#L91" target="_blank" rel="noopener" title="image.vi16_mul16 on GitHub">pkg/image/resize/simd.blood ↗</a></div>

```blood sig
pub fn image.vi16_mul16(a: simd<i16, 16>, b: simd<i16, 16>) -> simd<i16, 16>
```

<div class="ref-item" id="image-vp8_decode_container_image_rs"><a class="ref-name" href="#image-vp8_decode_container_image_rs">image.vp8_decode_container_image_rs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/vp8/yuv.blood#L741" target="_blank" rel="noopener" title="image.vp8_decode_container_image_rs on GitHub">pkg/image/vp8/yuv.blood ↗</a></div>

```blood sig
pub fn image.vp8_decode_container_image_rs(data: [u8], header: Header, caps: Caps) -> Image fails { Error }
```

Normalization's point-sampled color policy.

<div class="ref-item" id="image-vp8_decode_container_point"><a class="ref-name" href="#image-vp8_decode_container_point">image.vp8_decode_container_point</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/vp8/yuv.blood#L756" target="_blank" rel="noopener" title="image.vp8_decode_container_point on GitHub">pkg/image/vp8/yuv.blood ↗</a></div>

```blood sig
pub fn image.vp8_decode_container_point(data: [u8], header: Header, caps: Caps) -> Image fails { Error }
```

<div class="ref-item" id="image-vp8_decode_container_yuv"><a class="ref-name" href="#image-vp8_decode_container_yuv">image.vp8_decode_container_yuv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/vp8/yuv.blood#L746" target="_blank" rel="noopener" title="image.vp8_decode_container_yuv on GitHub">pkg/image/vp8/yuv.blood ↗</a></div>

```blood sig
pub fn image.vp8_decode_container_yuv(data: [u8], header: Header, caps: Caps) -> Image fails { Error }
```

<div class="ref-item" id="image-vsar4_w"><a class="ref-name" href="#image-vsar4_w">image.vsar4_w</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/vfirst.blood#L269" target="_blank" rel="noopener" title="image.vsar4_w on GitHub">pkg/image/resize/vfirst.blood ↗</a></div>

```blood sig
pub fn image.vsar4_w(a: simd<i32, 4>, k: simd<i32, 4>) -> simd<i32, 4>
```

<div class="ref-item" id="image-wave_scalar_span"><a class="ref-name" href="#image-wave_scalar_span">image.wave_scalar_span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/wave.blood#L172" target="_blank" rel="noopener" title="image.wave_scalar_span on GitHub">pkg/image/png/wave.blood ↗</a></div>

```blood sig
pub fn image.wave_scalar_span(mut raw: [u8], row_at: u64, prev_at: u64, from: u64, to: u64, bpp: u64, filter: u8)
```

Scalar range helper used by wavefront prologues/epilogues on one in-place row.

<div class="ref-item" id="image-wave_scalar_span_cold"><a class="ref-name" href="#image-wave_scalar_span_cold">image.wave_scalar_span_cold</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/wave.blood#L296" target="_blank" rel="noopener" title="image.wave_scalar_span_cold on GitHub">pkg/image/png/wave.blood ↗</a></div>

```blood sig
pub fn image.wave_scalar_span_cold(mut raw: [u8], row_at: u64, prev_at: u64, from: u64, to: u64, bpp: u64, filter: u8)
```

<div class="ref-item" id="image-wave_scalar_up_or_paeth"><a class="ref-name" href="#image-wave_scalar_up_or_paeth">image.wave_scalar_up_or_paeth</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/wave.blood#L302" target="_blank" rel="noopener" title="image.wave_scalar_up_or_paeth on GitHub">pkg/image/png/wave.blood ↗</a></div>

```blood sig
pub fn image.wave_scalar_up_or_paeth(mut raw: [u8], row_at: u64, prev_at: u64, from: u64, to: u64, bpp: u64, is_paeth: bool)
```

<div class="ref-item" id="image-webp_encode"><a class="ref-name" href="#image-webp_encode">image.webp_encode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/webp/encode.blood#L1079" target="_blank" rel="noopener" title="image.webp_encode on GitHub">pkg/image/webp/encode.blood ↗</a></div>

```blood sig
pub fn image.webp_encode(source: view Image) -> Vec<u8> fails { Error }
```

Lossless VP8L, including exact RGB beneath zero alpha. Images with up to
256 distinct pixels use color indexing, skipping palettes over 16 colors
that exceed half the pixel count or consist solely of constant-alpha
grayscale or constant-RGB alpha masks; otherwise a single predictor grid
and subtract-green with one set of five trees keep the working set bounded.


## Constants

<div class="ref-item" id="image-ABI_HEADER_BYTES"><a class="ref-name" href="#image-ABI_HEADER_BYTES">image.ABI_HEADER_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/types.blood#L9" target="_blank" rel="noopener" title="image.ABI_HEADER_BYTES on GitHub">pkg/image/types.blood ↗</a></div>

```blood sig
pub const image.ABI_HEADER_BYTES: u64
```

<div class="ref-item" id="image-abi-DECODE_ERROR"><a class="ref-name" href="#image-abi-DECODE_ERROR">image.abi.DECODE_ERROR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/abi.blood#L5" target="_blank" rel="noopener" title="image.abi.DECODE_ERROR on GitHub">pkg/image/abi.blood ↗</a></div>

```blood sig
pub const image.abi.DECODE_ERROR: i32
```

<div class="ref-item" id="image-abi-OK"><a class="ref-name" href="#image-abi-OK">image.abi.OK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/abi.blood#L3" target="_blank" rel="noopener" title="image.abi.OK on GitHub">pkg/image/abi.blood ↗</a></div>

```blood sig
pub const image.abi.OK: i32
```

<div class="ref-item" id="image-abi-OUTPUT_TOO_SMALL"><a class="ref-name" href="#image-abi-OUTPUT_TOO_SMALL">image.abi.OUTPUT_TOO_SMALL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/abi.blood#L7" target="_blank" rel="noopener" title="image.abi.OUTPUT_TOO_SMALL on GitHub">pkg/image/abi.blood ↗</a></div>

```blood sig
pub const image.abi.OUTPUT_TOO_SMALL: i32
```

<div class="ref-item" id="image-abi-SIZE_ERROR"><a class="ref-name" href="#image-abi-SIZE_ERROR">image.abi.SIZE_ERROR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/abi.blood#L6" target="_blank" rel="noopener" title="image.abi.SIZE_ERROR on GitHub">pkg/image/abi.blood ↗</a></div>

```blood sig
pub const image.abi.SIZE_ERROR: i32
```

<div class="ref-item" id="image-abi-UNSUPPORTED"><a class="ref-name" href="#image-abi-UNSUPPORTED">image.abi.UNSUPPORTED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/abi.blood#L4" target="_blank" rel="noopener" title="image.abi.UNSUPPORTED on GitHub">pkg/image/abi.blood ↗</a></div>

```blood sig
pub const image.abi.UNSUPPORTED: i32
```

<div class="ref-item" id="image-ADAM7"><a class="ref-name" href="#image-ADAM7">image.ADAM7</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png.blood#L41" target="_blank" rel="noopener" title="image.ADAM7 on GitHub">pkg/image/png.blood ↗</a></div>

```blood sig
pub const image.ADAM7: [PngPass; 7]
```

<div class="ref-item" id="image-DEFAULT_MAX_CHUNKS"><a class="ref-name" href="#image-DEFAULT_MAX_CHUNKS">image.DEFAULT_MAX_CHUNKS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/types.blood#L8" target="_blank" rel="noopener" title="image.DEFAULT_MAX_CHUNKS on GitHub">pkg/image/types.blood ↗</a></div>

```blood sig
pub const image.DEFAULT_MAX_CHUNKS: u64
```

<div class="ref-item" id="image-DEFAULT_MAX_PIXELS"><a class="ref-name" href="#image-DEFAULT_MAX_PIXELS">image.DEFAULT_MAX_PIXELS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/types.blood#L3" target="_blank" rel="noopener" title="image.DEFAULT_MAX_PIXELS on GitHub">pkg/image/types.blood ↗</a></div>

```blood sig
pub const image.DEFAULT_MAX_PIXELS: u64
```

<div class="ref-item" id="image-jpeg-CHROMA_QUANT"><a class="ref-name" href="#image-jpeg-CHROMA_QUANT">image.jpeg.CHROMA_QUANT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/encode.blood#L9" target="_blank" rel="noopener" title="image.jpeg.CHROMA_QUANT on GitHub">pkg/image/jpeg/encode.blood ↗</a></div>

```blood sig
pub const image.jpeg.CHROMA_QUANT: [u16; 64]
```

<div class="ref-item" id="image-jpeg-DEFAULT_AC_CHROMA_COUNTS"><a class="ref-name" href="#image-jpeg-DEFAULT_AC_CHROMA_COUNTS">image.jpeg.DEFAULT_AC_CHROMA_COUNTS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/entropy.blood#L6" target="_blank" rel="noopener" title="image.jpeg.DEFAULT_AC_CHROMA_COUNTS on GitHub">pkg/image/jpeg/entropy.blood ↗</a></div>

```blood sig
pub const image.jpeg.DEFAULT_AC_CHROMA_COUNTS: [u8; 17]
```

<div class="ref-item" id="image-jpeg-DEFAULT_AC_CHROMA_SYMBOLS"><a class="ref-name" href="#image-jpeg-DEFAULT_AC_CHROMA_SYMBOLS">image.jpeg.DEFAULT_AC_CHROMA_SYMBOLS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/entropy.blood#L31" target="_blank" rel="noopener" title="image.jpeg.DEFAULT_AC_CHROMA_SYMBOLS on GitHub">pkg/image/jpeg/entropy.blood ↗</a></div>

```blood sig
pub const image.jpeg.DEFAULT_AC_CHROMA_SYMBOLS: [u8; 162]
```

<div class="ref-item" id="image-jpeg-DEFAULT_AC_LUMA_COUNTS"><a class="ref-name" href="#image-jpeg-DEFAULT_AC_LUMA_COUNTS">image.jpeg.DEFAULT_AC_LUMA_COUNTS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/entropy.blood#L5" target="_blank" rel="noopener" title="image.jpeg.DEFAULT_AC_LUMA_COUNTS on GitHub">pkg/image/jpeg/entropy.blood ↗</a></div>

```blood sig
pub const image.jpeg.DEFAULT_AC_LUMA_COUNTS: [u8; 17]
```

<div class="ref-item" id="image-jpeg-DEFAULT_AC_LUMA_SYMBOLS"><a class="ref-name" href="#image-jpeg-DEFAULT_AC_LUMA_SYMBOLS">image.jpeg.DEFAULT_AC_LUMA_SYMBOLS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/entropy.blood#L8" target="_blank" rel="noopener" title="image.jpeg.DEFAULT_AC_LUMA_SYMBOLS on GitHub">pkg/image/jpeg/entropy.blood ↗</a></div>

```blood sig
pub const image.jpeg.DEFAULT_AC_LUMA_SYMBOLS: [u8; 162]
```

<div class="ref-item" id="image-jpeg-DEFAULT_DC_CHROMA_COUNTS"><a class="ref-name" href="#image-jpeg-DEFAULT_DC_CHROMA_COUNTS">image.jpeg.DEFAULT_DC_CHROMA_COUNTS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/entropy.blood#L4" target="_blank" rel="noopener" title="image.jpeg.DEFAULT_DC_CHROMA_COUNTS on GitHub">pkg/image/jpeg/entropy.blood ↗</a></div>

```blood sig
pub const image.jpeg.DEFAULT_DC_CHROMA_COUNTS: [u8; 17]
```

<div class="ref-item" id="image-jpeg-DEFAULT_DC_LUMA_COUNTS"><a class="ref-name" href="#image-jpeg-DEFAULT_DC_LUMA_COUNTS">image.jpeg.DEFAULT_DC_LUMA_COUNTS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/entropy.blood#L3" target="_blank" rel="noopener" title="image.jpeg.DEFAULT_DC_LUMA_COUNTS on GitHub">pkg/image/jpeg/entropy.blood ↗</a></div>

```blood sig
pub const image.jpeg.DEFAULT_DC_LUMA_COUNTS: [u8; 17]
```

<div class="ref-item" id="image-jpeg-DEFAULT_DC_SYMBOLS"><a class="ref-name" href="#image-jpeg-DEFAULT_DC_SYMBOLS">image.jpeg.DEFAULT_DC_SYMBOLS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/entropy.blood#L7" target="_blank" rel="noopener" title="image.jpeg.DEFAULT_DC_SYMBOLS on GitHub">pkg/image/jpeg/entropy.blood ↗</a></div>

```blood sig
pub const image.jpeg.DEFAULT_DC_SYMBOLS: [u8; 12]
```

<div class="ref-item" id="image-jpeg-HUFF_SLOW"><a class="ref-name" href="#image-jpeg-HUFF_SLOW">image.jpeg.HUFF_SLOW</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/types.blood#L13" target="_blank" rel="noopener" title="image.jpeg.HUFF_SLOW on GitHub">pkg/image/jpeg/types.blood ↗</a></div>

```blood sig
pub const image.jpeg.HUFF_SLOW: u32
```

<div class="ref-item" id="image-jpeg-HUFF_SUBTABLE"><a class="ref-name" href="#image-jpeg-HUFF_SUBTABLE">image.jpeg.HUFF_SUBTABLE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/types.blood#L12" target="_blank" rel="noopener" title="image.jpeg.HUFF_SUBTABLE on GitHub">pkg/image/jpeg/types.blood ↗</a></div>

```blood sig
pub const image.jpeg.HUFF_SUBTABLE: u32
```

<div class="ref-item" id="image-jpeg-HUFF_UNPACKED"><a class="ref-name" href="#image-jpeg-HUFF_UNPACKED">image.jpeg.HUFF_UNPACKED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/types.blood#L11" target="_blank" rel="noopener" title="image.jpeg.HUFF_UNPACKED on GitHub">pkg/image/jpeg/types.blood ↗</a></div>

```blood sig
pub const image.jpeg.HUFF_UNPACKED: u32
```

Huffman entry layout: low 16 bits hold the signed EXTEND value when
packed, bits 16..23 the symbol byte, bits 24..27 the consumed bit count
(code plus payload when packed, code length otherwise; 16 is stored as 0
because no entry consumes zero bits), and bit 28 marks an unpacked entry
whose payload still follows in the stream. Packed entries leave the high
nibble clear so `entry >> 24` yields consumed bits without a mask. The
primary table's unfilled slots and subtable pointers set bit 31, and
subtables also set bit 30.

<div class="ref-item" id="image-jpeg-LUMA_QUANT"><a class="ref-name" href="#image-jpeg-LUMA_QUANT">image.jpeg.LUMA_QUANT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/encode.blood#L3" target="_blank" rel="noopener" title="image.jpeg.LUMA_QUANT on GitHub">pkg/image/jpeg/encode.blood ↗</a></div>

```blood sig
pub const image.jpeg.LUMA_QUANT: [u16; 64]
```

<div class="ref-item" id="image-jpeg-NATURAL_PAD"><a class="ref-name" href="#image-jpeg-NATURAL_PAD">image.jpeg.NATURAL_PAD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/types.blood#L28" target="_blank" rel="noopener" title="image.jpeg.NATURAL_PAD on GitHub">pkg/image/jpeg/types.blood ↗</a></div>

```blood sig
pub const image.jpeg.NATURAL_PAD: [u8; 128]
```

ZIGZAG padded with 63 so a malformed overrun clamps without a branch,
and masked to 63 by the reader so the coefficient slot is statically safe.

<div class="ref-item" id="image-jpeg-NATURAL_PAD2"><a class="ref-name" href="#image-jpeg-NATURAL_PAD2">image.jpeg.NATURAL_PAD2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/types.blood#L55" target="_blank" rel="noopener" title="image.jpeg.NATURAL_PAD2 on GitHub">pkg/image/jpeg/types.blood ↗</a></div>

```blood sig
pub const image.jpeg.NATURAL_PAD2: [u8; 256]
```

Single- or two-symbol 11-bit baseline AC lookup tables (`fast_ac_n` and `fast_ac`).
`fast_ac_n[w]` holds total consumed bits (1..11), or 0 for unpacked/long entries.
`fast_ac[w]`: bits 0..15 = val1 (i16), 16..31 = val2 (i16), 32..39 = off1 (run1 or 128),
40..47 = off2 (run1 + 1 + run2 or 128), 48..55 = dk (k advance; 128 + run1 + 1 for sym+EOB,
192 for bare EOB).
NATURAL_PAD2 maps 0..64 -> ZIGZAG, 64..128 -> 63 (clamped overrun), 128..256 -> 64 (dummy).

<div class="ref-item" id="image-jpeg-ZIGZAG"><a class="ref-name" href="#image-jpeg-ZIGZAG">image.jpeg.ZIGZAG</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/types.blood#L15" target="_blank" rel="noopener" title="image.jpeg.ZIGZAG on GitHub">pkg/image/jpeg/types.blood ↗</a></div>

```blood sig
pub const image.jpeg.ZIGZAG: [u8; 64]
```

<div class="ref-item" id="image-LOD_EDGES"><a class="ref-name" href="#image-LOD_EDGES">image.LOD_EDGES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/lod.blood#L6" target="_blank" rel="noopener" title="image.LOD_EDGES on GitHub">pkg/image/lod.blood ↗</a></div>

```blood sig
pub const image.LOD_EDGES: [u32; 6]
```

Longest-edge tiers a cached LOD may take, smallest first.

<div class="ref-item" id="image-MAX_RASTER_PIXELS"><a class="ref-name" href="#image-MAX_RASTER_PIXELS">image.MAX_RASTER_PIXELS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/types.blood#L5" target="_blank" rel="noopener" title="image.MAX_RASTER_PIXELS on GitHub">pkg/image/types.blood ↗</a></div>

```blood sig
pub const image.MAX_RASTER_PIXELS: u64
```

Hard ceiling for a single RGBA8 buffer, even with a caller-supplied cap.

<div class="ref-item" id="image-MAX_RASTER_SAMPLES16"><a class="ref-name" href="#image-MAX_RASTER_SAMPLES16">image.MAX_RASTER_SAMPLES16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/types.blood#L7" target="_blank" rel="noopener" title="image.MAX_RASTER_SAMPLES16 on GitHub">pkg/image/types.blood ↗</a></div>

```blood sig
pub const image.MAX_RASTER_SAMPLES16: u64
```

Hard ceiling for a single 16-bit sample buffer (256 MiB at two bytes per sample).

<div class="ref-item" id="image-QOI_MODE_DELTA"><a class="ref-name" href="#image-QOI_MODE_DELTA">image.QOI_MODE_DELTA</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/qoi.blood#L19" target="_blank" rel="noopener" title="image.QOI_MODE_DELTA on GitHub">pkg/image/qoi.blood ↗</a></div>

```blood sig
pub const image.QOI_MODE_DELTA: u32
```

<div class="ref-item" id="image-QOI_MODE_LUMA_SPEC"><a class="ref-name" href="#image-QOI_MODE_LUMA_SPEC">image.QOI_MODE_LUMA_SPEC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/qoi.blood#L21" target="_blank" rel="noopener" title="image.QOI_MODE_LUMA_SPEC on GitHub">pkg/image/qoi.blood ↗</a></div>

```blood sig
pub const image.QOI_MODE_LUMA_SPEC: u32
```

<div class="ref-item" id="image-QOI_MODE_MIXED"><a class="ref-name" href="#image-QOI_MODE_MIXED">image.QOI_MODE_MIXED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/qoi.blood#L20" target="_blank" rel="noopener" title="image.QOI_MODE_MIXED on GitHub">pkg/image/qoi.blood ↗</a></div>

```blood sig
pub const image.QOI_MODE_MIXED: u32
```

<div class="ref-item" id="image-QOI_MODE_RGB_PURE"><a class="ref-name" href="#image-QOI_MODE_RGB_PURE">image.QOI_MODE_RGB_PURE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/qoi.blood#L23" target="_blank" rel="noopener" title="image.QOI_MODE_RGB_PURE on GitHub">pkg/image/qoi.blood ↗</a></div>

```blood sig
pub const image.QOI_MODE_RGB_PURE: u32
```

<div class="ref-item" id="image-QOI_MODE_RGB_SPEC"><a class="ref-name" href="#image-QOI_MODE_RGB_SPEC">image.QOI_MODE_RGB_SPEC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/qoi.blood#L22" target="_blank" rel="noopener" title="image.QOI_MODE_RGB_SPEC on GitHub">pkg/image/qoi.blood ↗</a></div>

```blood sig
pub const image.QOI_MODE_RGB_SPEC: u32
```

<div class="ref-item" id="image-QOI_MODE_RGBA_PURE"><a class="ref-name" href="#image-QOI_MODE_RGBA_PURE">image.QOI_MODE_RGBA_PURE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/qoi.blood#L24" target="_blank" rel="noopener" title="image.QOI_MODE_RGBA_PURE on GitHub">pkg/image/qoi.blood ↗</a></div>

```blood sig
pub const image.QOI_MODE_RGBA_PURE: u32
```

<div class="ref-item" id="image-WEBP_MAX_DIMENSION"><a class="ref-name" href="#image-WEBP_MAX_DIMENSION">image.WEBP_MAX_DIMENSION</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/webp/encode.blood#L3" target="_blank" rel="noopener" title="image.WEBP_MAX_DIMENSION on GitHub">pkg/image/webp/encode.blood ↗</a></div>

```blood sig
pub const image.WEBP_MAX_DIMENSION: u32
```


## Trait implementations

<p class="ref-impls"><code id="image-Eq_for_Caps">Eq for image.Caps</code> <code id="image-Eq_for_ColorType">Eq for image.ColorType</code> <code id="image-Eq_for_ContentDigest">Eq for image.ContentDigest</code> <code id="image-Eq_for_DiffOptions">Eq for image.DiffOptions</code> <code id="image-Eq_for_Error">Eq for image.Error</code> <code id="image-Eq_for_Filter">Eq for image.Filter</code> <code id="image-Eq_for_Format">Eq for image.Format</code> <code id="image-Eq_for_GifDisposal">Eq for image.GifDisposal</code> <code id="image-Eq_for_Header">Eq for image.Header</code> <code id="image-Eq_for_JpegConversion">Eq for image.JpegConversion</code> <code id="image-Eq_for_KernelPack">Eq for image.KernelPack</code> <code id="image-Eq_for_Limits">Eq for image.Limits</code> <code id="image-Eq_for_Lod">Eq for image.Lod</code> <code id="image-Eq_for_LodKey">Eq for image.LodKey</code> <code id="image-Eq_for_LodLimits">Eq for image.LodLimits</code> <code id="image-Eq_for_LodStats">Eq for image.LodStats</code> <code id="image-Eq_for_PlanMode">Eq for image.PlanMode</code> <code id="image-Eq_for_PngConversion">Eq for image.PngConversion</code> <code id="image-Eq_for_PngPredictor">Eq for image.PngPredictor</code> <code id="image-Eq_for_Rect">Eq for image.Rect</code> <code id="image-Eq_for_SplitAlpha">Eq for image.SplitAlpha</code> <code id="image-Eq_for_TgaAlphaBits">Eq for image.TgaAlphaBits</code> <code id="image-Eq_for_TgaAlphaMode">Eq for image.TgaAlphaMode</code> <code id="image-Eq_for_TgaColor">Eq for image.TgaColor</code> <code id="image-Eq_for_TgaCompression">Eq for image.TgaCompression</code> <code id="image-Eq_for_TgaEncodeOptions">Eq for image.TgaEncodeOptions</code> <code id="image-Eq_for_TgaKind">Eq for image.TgaKind</code> <code id="image-Eq_for_TgaOrigin">Eq for image.TgaOrigin</code> <code id="image-Eq_for_TiffAlphaMode">Eq for image.TiffAlphaMode</code> <code id="image-Eq_for_TiffByteOrder">Eq for image.TiffByteOrder</code> <code id="image-Eq_for_TiffCompression">Eq for image.TiffCompression</code> <code id="image-Eq_for_TiffDepth">Eq for image.TiffDepth</code> <code id="image-Eq_for_TiffEncodeOptions">Eq for image.TiffEncodeOptions</code> <code id="image-Eq_for_TiffLayout">Eq for image.TiffLayout</code> <code id="image-Eq_for_TiffPlanar">Eq for image.TiffPlanar</code> <code id="image-Eq_for_TiffSpan">Eq for image.TiffSpan</code> <code id="image-Eq_for_TiffStrip">Eq for image.TiffStrip</code> <code id="image-Eq_for_TiffValues">Eq for image.TiffValues</code> <code id="image-Eq_for_Vp8Rendering">Eq for image.Vp8Rendering</code> <code id="image-Eq_for_WebpFrame">Eq for image.WebpFrame</code> <code id="image-Hash_for_ContentDigest">Hash for image.ContentDigest</code> <code id="image-Hash_for_Lod">Hash for image.Lod</code> <code id="image-Hash_for_LodKey">Hash for image.LodKey</code> <code id="image-jpeg-Eq_for_OutMode">Eq for image.jpeg.OutMode</code> <code id="image-jpeg-Eq_for_QuantMode">Eq for image.jpeg.QuantMode</code> <code id="image-jpeg-Eq_for_RenderPath">Eq for image.jpeg.RenderPath</code> <code id="image-jpeg-Eq_for_StreamKind">Eq for image.jpeg.StreamKind</code> <code id="image-jpeg-Eq_for_Subsampling">Eq for image.jpeg.Subsampling</code> <code id="image-Ord_for_TiffSpan">Ord for image.TiffSpan</code> <code id="image-Show_for_Caps">Show for image.Caps</code> <code id="image-Show_for_ColorType">Show for image.ColorType</code> <code id="image-Show_for_ContentDigest">Show for image.ContentDigest</code> <code id="image-Show_for_DiffOptions">Show for image.DiffOptions</code> <code id="image-Show_for_Error">Show for image.Error</code> <code id="image-Show_for_Filter">Show for image.Filter</code> <code id="image-Show_for_Format">Show for image.Format</code> <code id="image-Show_for_Header">Show for image.Header</code> <code id="image-Show_for_Limits">Show for image.Limits</code> <code id="image-Show_for_Lod">Show for image.Lod</code> <code id="image-Show_for_LodKey">Show for image.LodKey</code> <code id="image-Show_for_LodLimits">Show for image.LodLimits</code> <code id="image-Show_for_LodStats">Show for image.LodStats</code> <code id="image-Show_for_Rect">Show for image.Rect</code> <code id="image-Show_for_TgaAlphaBits">Show for image.TgaAlphaBits</code> <code id="image-Show_for_TgaAlphaMode">Show for image.TgaAlphaMode</code> <code id="image-Show_for_TgaColor">Show for image.TgaColor</code> <code id="image-Show_for_TgaCompression">Show for image.TgaCompression</code> <code id="image-Show_for_TgaEncodeOptions">Show for image.TgaEncodeOptions</code> <code id="image-Show_for_TgaKind">Show for image.TgaKind</code> <code id="image-Show_for_TgaOrigin">Show for image.TgaOrigin</code> <code id="image-Show_for_TiffAlphaMode">Show for image.TiffAlphaMode</code> <code id="image-Show_for_TiffByteOrder">Show for image.TiffByteOrder</code> <code id="image-Show_for_TiffCompression">Show for image.TiffCompression</code> <code id="image-Show_for_TiffDepth">Show for image.TiffDepth</code> <code id="image-Show_for_TiffEncodeOptions">Show for image.TiffEncodeOptions</code> <code id="image-Show_for_TiffLayout">Show for image.TiffLayout</code> <code id="image-Show_for_TiffPlanar">Show for image.TiffPlanar</code> <code id="image-Show_for_TiffSpan">Show for image.TiffSpan</code> <code id="image-Show_for_TiffStrip">Show for image.TiffStrip</code> <code id="image-Show_for_TiffValues">Show for image.TiffValues</code></p>


## Files

| File | Items |
|---|---|
| [pkg/image/abi.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/abi.blood) | 7 |
| [pkg/image/bmp.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/bmp.blood) | 1 |
| [pkg/image/bmp/encode.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/bmp/encode.blood) | 1 |
| [pkg/image/cabi/abi.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/cabi/abi.blood) | 3 |
| [pkg/image/decode.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/decode.blood) | 6 |
| [pkg/image/diff.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/diff.blood) | 8 |
| [pkg/image/entropy.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/entropy.blood) | 12 |
| [pkg/image/flatten.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/flatten.blood) | 1 |
| [pkg/image/gif.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/gif.blood) | 7 |
| [pkg/image/gif/encode.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/gif/encode.blood) | 1 |
| [pkg/image/jpeg.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg.blood) | 6 |
| [pkg/image/jpeg/encode.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/encode.blood) | 8 |
| [pkg/image/jpeg/encode/fdct.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/encode/fdct.blood) | 2 |
| [pkg/image/jpeg/entropy.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/entropy.blood) | 11 |
| [pkg/image/jpeg/entropy/baseline.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/entropy/baseline.blood) | 4 |
| [pkg/image/jpeg/entropy/scans.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/entropy/scans.blood) | 5 |
| [pkg/image/jpeg/idct.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/idct.blood) | 12 |
| [pkg/image/jpeg/parse.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/parse.blood) | 5 |
| [pkg/image/jpeg/render.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/render.blood) | 13 |
| [pkg/image/jpeg/render/ycc_rows.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/render/ycc_rows.blood) | 7 |
| [pkg/image/jpeg/types.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/jpeg/types.blood) | 16 |
| [pkg/image/lod.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/lod.blood) | 18 |
| [pkg/image/normalize.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/normalize.blood) | 3 |
| [pkg/image/pixels.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/pixels.blood) | 12 |
| [pkg/image/png.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png.blood) | 6 |
| [pkg/image/png/encode.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/encode.blood) | 1 |
| [pkg/image/png/filter.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/filter.blood) | 7 |
| [pkg/image/png/filter/emit.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/filter/emit.blood) | 4 |
| [pkg/image/png/filter/score_emit.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/filter/score_emit.blood) | 12 |
| [pkg/image/png/palette.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/palette.blood) | 2 |
| [pkg/image/png/unfilter.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/unfilter.blood) | 6 |
| [pkg/image/png/wave.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/wave.blood) | 16 |
| [pkg/image/png/zlib.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib.blood) | 4 |
| [pkg/image/png/zlib/encode.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/encode.blood) | 14 |
| [pkg/image/png/zlib/inflate.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/inflate.blood) | 5 |
| [pkg/image/png/zlib/inflate/soa12.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/inflate/soa12.blood) | 6 |
| [pkg/image/png/zlib/inflate/soa13.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/inflate/soa13.blood) | 6 |
| [pkg/image/png/zlib/tables.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/png/zlib/tables.blood) | 6 |
| [pkg/image/ppm.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/ppm.blood) | 2 |
| [pkg/image/probe.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/probe.blood) | 11 |
| [pkg/image/qoi.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/qoi.blood) | 7 |
| [pkg/image/qoi/decode.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/qoi/decode.blood) | 1 |
| [pkg/image/qoi/encode.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/qoi/encode.blood) | 1 |
| [pkg/image/resample.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resample.blood) | 4 |
| [pkg/image/resample/h8.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resample/h8.blood) | 1 |
| [pkg/image/resample/horizontal.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resample/horizontal.blood) | 4 |
| [pkg/image/resample/plan.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resample/plan.blood) | 0 |
| [pkg/image/resample/simd.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resample/simd.blood) | 1 |
| [pkg/image/resample/vertical.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resample/vertical.blood) | 5 |
| [pkg/image/resize.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize.blood) | 6 |
| [pkg/image/resize/down2.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/down2.blood) | 1 |
| [pkg/image/resize/simd.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/simd.blood) | 10 |
| [pkg/image/resize/split16.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/split16.blood) | 11 |
| [pkg/image/resize/split16/horiz.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/split16/horiz.blood) | 6 |
| [pkg/image/resize/split16/vert.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/split16/vert.blood) | 9 |
| [pkg/image/resize/vfirst.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/vfirst.blood) | 9 |
| [pkg/image/resize/vfirst/vert.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/resize/vfirst/vert.blood) | 16 |
| [pkg/image/tga.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/tga.blood) | 7 |
| [pkg/image/tiff.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/tiff.blood) | 9 |
| [pkg/image/types.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/types.blood) | 22 |
| [pkg/image/vp8/yuv.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/vp8/yuv.blood) | 4 |
| [pkg/image/webp/encode.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/image/webp/encode.blood) | 2 |

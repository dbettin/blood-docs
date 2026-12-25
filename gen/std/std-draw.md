---
title: std/draw
description: The Draw trait: values drawn from a std.Tape for property tests.
---

`std/draw` has 18 public items in blood 0.0.22. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

| File | Items |
|---|---|
| [std/draw.blood](#std-draw-blood) | 18 |

## std/draw.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.22/std/draw.blood)

<p class="ref-kind">Traits</p>

<div class="ref-item" id="std-Draw"><a class="ref-name" href="#std-Draw">std.Draw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/draw.blood#L138" target="_blank" rel="noopener" aria-label="std.Draw on GitHub">source ↗</a></div>

```blood sig
pub trait Draw
```

Values that can be drawn deterministically from a `std.Tape` choice stream.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-draw-MAX_DEPTH"><a class="ref-name" href="#std-draw-MAX_DEPTH">std.draw.MAX_DEPTH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/draw.blood#L11" target="_blank" rel="noopener" aria-label="std.draw.MAX_DEPTH on GitHub">source ↗</a></div>

```blood sig
pub const std.draw.MAX_DEPTH: u64
```

Maximum nesting depth for recursive `Option`, `Vec`, `buf`, and derived types before
containers empty out and recursive enums clamp to their base variants.

<div class="ref-item" id="std-draw-MAX_STR_LEN"><a class="ref-name" href="#std-draw-MAX_STR_LEN">std.draw.MAX_STR_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/draw.blood#L14" target="_blank" rel="noopener" aria-label="std.draw.MAX_STR_LEN on GitHub">source ↗</a></div>

```blood sig
pub const std.draw.MAX_STR_LEN: u64
```

Maximum byte length drawn for a `str` (`0..=32`, with `0` = `""`).

<div class="ref-item" id="std-draw-MAX_VEC_LEN"><a class="ref-name" href="#std-draw-MAX_VEC_LEN">std.draw.MAX_VEC_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/draw.blood#L17" target="_blank" rel="noopener" aria-label="std.draw.MAX_VEC_LEN on GitHub">source ↗</a></div>

```blood sig
pub const std.draw.MAX_VEC_LEN: u64
```

Maximum element count drawn for a `Vec<T>` or `buf<T>` (`0..=16`, with `0` = `[]`).

<p class="ref-kind">Trait methods</p>

<div class="ref-item" id="std-Draw-draw"><a class="ref-name" href="#std-Draw-draw">std.Draw.draw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/draw.blood#L139" target="_blank" rel="noopener" aria-label="std.Draw.draw on GitHub">source ↗</a></div>

```blood sig
fn std.Draw.draw(mut tape: Tape) -> Self from {}
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-draw-ascii_str"><a class="ref-name" href="#std-draw-ascii_str">std.draw.ascii_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/draw.blood#L37" target="_blank" rel="noopener" aria-label="std.draw.ascii_str on GitHub">source ↗</a></div>

```blood sig
pub fn std.draw.ascii_str(mut tape: std.Tape, max: u64) -> str
```

Draws a printable-ASCII string of length `0..=max` ordered with `'a'` at choice `0` so
minimal non-empty strings shrink to readable text (`"a"`, `"aa"`), marking each character
as one span.

<div class="ref-item" id="std-draw-bytes"><a class="ref-name" href="#std-draw-bytes">std.draw.bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/draw.blood#L81" target="_blank" rel="noopener" aria-label="std.draw.bytes on GitHub">source ↗</a></div>

```blood sig
pub fn std.draw.bytes(mut tape: std.Tape, max: u64) -> Vec<u8>
```

Draws a byte vector of length `0..=max`, marking each byte as one span.

<div class="ref-item" id="std-draw-bytes_biased"><a class="ref-name" href="#std-draw-bytes_biased">std.draw.bytes_biased</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/draw.blood#L91" target="_blank" rel="noopener" aria-label="std.draw.bytes_biased on GitHub">source ↗</a></div>

```blood sig
pub fn std.draw.bytes_biased(mut tape: std.Tape, max: u64, palette: [u8], pct: u64) -> Vec<u8> requires pct <= 100u64
```

Draws a byte vector of length `0..=max` where each byte is chosen uniformly from `palette`
with probability `pct%` and uniformly from `0..=255` otherwise. Use this when testing
inverted or rare-hit predicates (such as skipping whitespace runs) where uniform random bytes
almost never exercise deeper SIMD lanes. Each element is marked as one span so shrinking drops
the element cleanly, and draw `0` biases toward `palette[0]`. When `palette` is empty or
`pct == 0` (including `pct == 100` with an empty palette), this falls back to [`std.draw.bytes`](std-draw.html#std-draw-bytes).

<div class="ref-item" id="std-draw-derive_draw"><a class="ref-name" href="#std-draw-derive_draw">std.draw.derive_draw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/draw.blood#L692" target="_blank" rel="noopener" aria-label="std.draw.derive_draw on GitHub">source ↗</a></div>

```blood sig
pub fn std.draw.derive_draw(s: std.meta.Schema) -> std.meta.DerivePlan
```

<div class="ref-item" id="std-draw-pick_tag"><a class="ref-name" href="#std-draw-pick_tag">std.draw.pick_tag</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/draw.blood#L25" target="_blank" rel="noopener" aria-label="std.draw.pick_tag on GitHub">source ↗</a></div>

```blood sig
pub fn std.draw.pick_tag(mut tape: std.Tape, total: u64, base: u64) -> u64 requires total >= 1
```

Draws a variant tag in `0..total`, clamping to `0..base` once nesting reaches
`std.draw.MAX_DEPTH` so recursive enums always terminate in a base variant.

<div class="ref-item" id="std-draw-signed_i64"><a class="ref-name" href="#std-draw-signed_i64">std.draw.signed_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/draw.blood#L132" target="_blank" rel="noopener" aria-label="std.draw.signed_i64 on GitHub">source ↗</a></div>

```blood sig
pub fn std.draw.signed_i64(mut tape: std.Tape) -> i64
```

Draws any `i64` across `i64.MIN..=i64.MAX` as two draws (sign then magnitude), so choice `0`
on both is `0`, `neg = true` maps `mag` via `-1 - mag` (reaching `i64.MIN` at
`0x7FFF_FFFF_FFFF_FFFF` without `-0`), and monotone halving shrinks toward zero from either
side without alternating sign on bit 0. Matches `Draw for i64`.

<div class="ref-item" id="std-draw-utf8_str"><a class="ref-name" href="#std-draw-utf8_str">std.draw.utf8_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/draw.blood#L52" target="_blank" rel="noopener" aria-label="std.draw.utf8_str on GitHub">source ↗</a></div>

```blood sig
pub fn std.draw.utf8_str(mut tape: std.Tape, max: u64) -> str
```

Draws a valid UTF-8 string of `0..=max` Unicode scalars (1- to 4-byte encoded; surrogates
`U+D800..=U+DFFF` map to `U+FFFD`), marking each scalar as one span.

<div class="ref-item" id="std-draw-vec_of"><a class="ref-name" href="#std-draw-vec_of">std.draw.vec_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/draw.blood#L67" target="_blank" rel="noopener" aria-label="std.draw.vec_of on GitHub">source ↗</a></div>

```blood sig
pub fn std.draw.vec_of<T>(mut tape: std.Tape, max: u64, elem: |mut std.Tape| -> T from {}) -> Vec<T>
```

Draws a `Vec` of `0..=max` elements using `elem`, marking each element's draws as one span.

<div class="ref-item" id="std-Tape-ascii"><a class="ref-name" href="#std-Tape-ascii">std.Tape.ascii</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/draw.blood#L156" target="_blank" rel="noopener" aria-label="std.Tape.ascii on GitHub">source ↗</a></div>

```blood sig
pub fn std.Tape.ascii(mut t: std.Tape, max: u64) -> str
```

Draws a printable-ASCII string of length `0..=max` from `t`, marking each character as one span.

<div class="ref-item" id="std-Tape-bytes"><a class="ref-name" href="#std-Tape-bytes">std.Tape.bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/draw.blood#L150" target="_blank" rel="noopener" aria-label="std.Tape.bytes on GitHub">source ↗</a></div>

```blood sig
pub fn std.Tape.bytes(mut t: std.Tape, max: u64) -> Vec<u8>
```

Draws a byte vector of length `0..=max` from `t`, marking each byte as one span.

<div class="ref-item" id="std-Tape-draw"><a class="ref-name" href="#std-Tape-draw">std.Tape.draw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/draw.blood#L144" target="_blank" rel="noopener" aria-label="std.Tape.draw on GitHub">source ↗</a></div>

```blood sig
pub fn std.Tape.draw<T: std.Draw>(mut t: std.Tape) -> T
```

Draws a value of type `T` from `t` via `std.Draw.draw`.

<div class="ref-item" id="std-Tape-utf8"><a class="ref-name" href="#std-Tape-utf8">std.Tape.utf8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/draw.blood#L162" target="_blank" rel="noopener" aria-label="std.Tape.utf8 on GitHub">source ↗</a></div>

```blood sig
pub fn std.Tape.utf8(mut t: std.Tape, max: u64) -> str
```

Draws a valid UTF-8 string of `0..=max` Unicode scalars from `t`, marking each scalar as one span.

<div class="ref-item" id="std-Tape-vec"><a class="ref-name" href="#std-Tape-vec">std.Tape.vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/draw.blood#L167" target="_blank" rel="noopener" aria-label="std.Tape.vec on GitHub">source ↗</a></div>

```blood sig
pub fn std.Tape.vec<T>(mut t: std.Tape, max: u64, elem: |mut std.Tape| -> T from {}) -> Vec<T>
```

Draws a `Vec` of `0..=max` elements from `t` using `elem`, marking each element as one span.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="std-Draw_for_array_0_T">impl&lt;T: Draw> Draw for [T; 0]</code> <code id="std-Draw_for_array_1_T">impl&lt;T: Draw> Draw for [T; 1]</code> <code id="std-Draw_for_array_16_T">impl&lt;T: Draw> Draw for [T; 16]</code> <code id="std-Draw_for_array_2_T">impl&lt;T: Draw> Draw for [T; 2]</code> <code id="std-Draw_for_array_24_T">impl&lt;T: Draw> Draw for [T; 24]</code> <code id="std-Draw_for_array_3_T">impl&lt;T: Draw> Draw for [T; 3]</code> <code id="std-Draw_for_array_32_T">impl&lt;T: Draw> Draw for [T; 32]</code> <code id="std-Draw_for_array_4_T">impl&lt;T: Draw> Draw for [T; 4]</code> <code id="std-Draw_for_array_8_T">impl&lt;T: Draw> Draw for [T; 8]</code> <code id="std-Draw_for_bool">Draw for bool</code> <code id="std-Draw_for_buf_T">impl&lt;T: Draw> Draw for buf&lt;T></code> <code id="std-Draw_for_f32">Draw for f32</code> <code id="std-Draw_for_f64">Draw for f64</code> <code id="std-Draw_for_i16">Draw for i16</code> <code id="std-Draw_for_i32">Draw for i32</code> <code id="std-Draw_for_i64">Draw for i64</code> <code id="std-Draw_for_i8">Draw for i8</code> <code id="std-Draw_for_Option">impl&lt;T: Draw> Draw for std.Option&lt;T></code> <code id="std-Draw_for_str">Draw for str</code> <code id="std-Draw_for_tuple2_A_B">impl&lt;A: Draw, B: Draw> Draw for (A, B)</code> <code id="std-Draw_for_tuple3_A_B_C">impl&lt;A: Draw, B: Draw, C: Draw> Draw for (A, B, C)</code> <code id="std-Draw_for_tuple4_A_B_C_D">impl&lt;A: Draw, B: Draw, C: Draw, D: Draw> Draw for (A, B, C, D)</code> <code id="std-Draw_for_u16">Draw for u16</code> <code id="std-Draw_for_u32">Draw for u32</code> <code id="std-Draw_for_u64">Draw for u64</code> <code id="std-Draw_for_u8">Draw for u8</code> <code id="std-Draw_for_unit">Draw for ()</code> <code id="std-Draw_for_Vec">impl&lt;T: Draw> Draw for std.Vec&lt;T></code> <code id="std-Eq_for_VariantTier">Eq for std.VariantTier</code></p>


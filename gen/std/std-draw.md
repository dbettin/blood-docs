---
title: std/draw
description: The Draw trait: values drawn from a std.Tape for property tests.
---

`std/draw` has 18 public items in blood 0.0.26. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Traits

<div class="ref-item" id="std-Draw"><a class="ref-name" href="#std-Draw">std.Draw</a><a class="ref-of" href="#of-std-Draw">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/draw.blood#L144" target="_blank" rel="noopener" title="std.Draw on GitHub">std/draw.blood ↗</a></div>

```blood sig
pub trait std.Draw
```

Values that can be drawn deterministically from a `std.Tape` choice stream.

<div class="ref-members" id="of-std-Draw">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-Draw-draw" data-of="std.Draw"><a class="ref-name" href="#std-Draw-draw">std.Draw.draw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/draw.blood#L145" target="_blank" rel="noopener" title="std.Draw.draw on GitHub">std/draw.blood ↗</a></div>

```blood sig
fn std.Draw.draw(mut tape: Tape) -> Self from {}
```

</div>


## Functions

<div class="ref-item" id="std-draw-ascii_str"><a class="ref-name" href="#std-draw-ascii_str">std.draw.ascii_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/draw.blood#L40" target="_blank" rel="noopener" title="std.draw.ascii_str on GitHub">std/draw.blood ↗</a></div>

```blood sig
pub fn std.draw.ascii_str(mut tape: std.Tape, max: u64) -> str
```

Draws a printable-ASCII string of length `0..=max` ordered with `'a'` at choice `0` so
minimal non-empty strings shrink to readable text (`"a"`, `"aa"`), marking each character
as one span.

<div class="ref-item" id="std-draw-bytes"><a class="ref-name" href="#std-draw-bytes">std.draw.bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/draw.blood#L85" target="_blank" rel="noopener" title="std.draw.bytes on GitHub">std/draw.blood ↗</a></div>

```blood sig
pub fn std.draw.bytes(mut tape: std.Tape, max: u64) -> Vec<u8>
```

Draws a byte vector of length `0..=max` via `Draw for u8` (inheriting `fresh_biased` edge bias
on biased tapes), marking each byte as one span.

<div class="ref-item" id="std-draw-bytes_biased"><a class="ref-name" href="#std-draw-bytes_biased">std.draw.bytes_biased</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/draw.blood#L97" target="_blank" rel="noopener" title="std.draw.bytes_biased on GitHub">std/draw.blood ↗</a></div>

```blood sig
pub fn std.draw.bytes_biased(mut tape: std.Tape, max: u64, palette: [u8], pct: u64) -> Vec<u8> requires pct <= 100u64
```

Draws a byte vector of length `0..=max` where each byte is chosen uniformly from `palette`
with probability `pct%` and uniformly from `0..=255` otherwise. Use this when testing
inverted or rare-hit predicates (such as skipping whitespace runs) where uniform random bytes
almost never exercise deeper SIMD lanes. Each element is marked as one span so shrinking drops
the element cleanly, and draw `0` biases toward `palette[0]`. When `palette` is empty or
`pct == 0` (including `pct == 100` with an empty palette), this falls back to [`std.draw.bytes`](std-draw.html#std-draw-bytes)
(which inherits `fresh_biased` edge bias via `Draw for u8`); for `0 < pct < 100`, non-palette
bytes stay uniform across `0..=255` via `tape.pick(256)`.

<div class="ref-item" id="std-draw-derive_draw"><a class="ref-name" href="#std-draw-derive_draw">std.draw.derive_draw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/draw.blood#L899" target="_blank" rel="noopener" title="std.draw.derive_draw on GitHub">std/draw.blood ↗</a></div>

```blood sig
pub fn std.draw.derive_draw(s: std.meta.Schema) -> std.meta.DerivePlan
```

<div class="ref-item" id="std-draw-pick_tag"><a class="ref-name" href="#std-draw-pick_tag">std.draw.pick_tag</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/draw.blood#L28" target="_blank" rel="noopener" title="std.draw.pick_tag on GitHub">std/draw.blood ↗</a></div>

```blood sig
pub fn std.draw.pick_tag(mut tape: std.Tape, total: u64, base: u64) -> u64 requires total >= 1
```

Draws a variant tag in `0..total`, clamping to `0..base` once nesting reaches
`std.draw.MAX_DEPTH` so recursive enums always terminate in a base variant.

<div class="ref-item" id="std-draw-signed_i64"><a class="ref-name" href="#std-draw-signed_i64">std.draw.signed_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/draw.blood#L138" target="_blank" rel="noopener" title="std.draw.signed_i64 on GitHub">std/draw.blood ↗</a></div>

```blood sig
pub fn std.draw.signed_i64(mut tape: std.Tape) -> i64
```

Draws any `i64` across `i64.MIN..=i64.MAX` as two draws (sign then magnitude), so choice `0`
on both is `0`, `neg = true` maps `mag` via `-1 - mag` (reaching `i64.MIN` at
`0x7FFF_FFFF_FFFF_FFFF` without `-0`), and monotone halving shrinks toward zero from either
side without alternating sign on bit 0. Matches `Draw for i64`.

<div class="ref-item" id="std-draw-utf8_str"><a class="ref-name" href="#std-draw-utf8_str">std.draw.utf8_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/draw.blood#L56" target="_blank" rel="noopener" title="std.draw.utf8_str on GitHub">std/draw.blood ↗</a></div>

```blood sig
pub fn std.draw.utf8_str(mut tape: std.Tape, max: u64) -> str
```

Draws a valid UTF-8 string of `0..=max` Unicode scalars via `Draw for std.text.Char` (up to
`4 * max` bytes, never a surrogate), marking each scalar as one span for one-step deletion.
Choice `0` draws `""`; minimal non-empty strings shrink to `"a"`.

<div class="ref-item" id="std-draw-vec_of"><a class="ref-name" href="#std-draw-vec_of">std.draw.vec_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/draw.blood#L70" target="_blank" rel="noopener" title="std.draw.vec_of on GitHub">std/draw.blood ↗</a></div>

```blood sig
pub fn std.draw.vec_of<T>(mut tape: std.Tape, max: u64, elem: |mut std.Tape| -> T from {}) -> Vec<T>
```

Draws a `Vec` of `0..=max` elements using `elem`, marking each element's draws as one span.


## Methods

<p class="ref-owner" id="of-std-Tape">std.Tape</p>

<div class="ref-item" id="std-Tape-ascii"><a class="ref-name" href="#std-Tape-ascii">std.Tape.ascii</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/draw.blood#L162" target="_blank" rel="noopener" title="std.Tape.ascii on GitHub">std/draw.blood ↗</a></div>

```blood sig
pub fn std.Tape.ascii(mut t: std.Tape, max: u64) -> str
```

Draws a printable-ASCII string of length `0..=max` from `t`, marking each character as one span.

<div class="ref-item" id="std-Tape-bytes"><a class="ref-name" href="#std-Tape-bytes">std.Tape.bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/draw.blood#L156" target="_blank" rel="noopener" title="std.Tape.bytes on GitHub">std/draw.blood ↗</a></div>

```blood sig
pub fn std.Tape.bytes(mut t: std.Tape, max: u64) -> Vec<u8>
```

Draws a byte vector of length `0..=max` from `t`, marking each byte as one span.

<div class="ref-item" id="std-Tape-draw"><a class="ref-name" href="#std-Tape-draw">std.Tape.draw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/draw.blood#L150" target="_blank" rel="noopener" title="std.Tape.draw on GitHub">std/draw.blood ↗</a></div>

```blood sig
pub fn std.Tape.draw<T: std.Draw>(mut t: std.Tape) -> T
```

Draws a value of type `T` from `t` via `std.Draw.draw`.

<div class="ref-item" id="std-Tape-utf8"><a class="ref-name" href="#std-Tape-utf8">std.Tape.utf8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/draw.blood#L168" target="_blank" rel="noopener" title="std.Tape.utf8 on GitHub">std/draw.blood ↗</a></div>

```blood sig
pub fn std.Tape.utf8(mut t: std.Tape, max: u64) -> str
```

Draws a valid UTF-8 string of `0..=max` Unicode scalars from `t`, marking each scalar as one span.

<div class="ref-item" id="std-Tape-vec"><a class="ref-name" href="#std-Tape-vec">std.Tape.vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/draw.blood#L173" target="_blank" rel="noopener" title="std.Tape.vec on GitHub">std/draw.blood ↗</a></div>

```blood sig
pub fn std.Tape.vec<T>(mut t: std.Tape, max: u64, elem: |mut std.Tape| -> T from {}) -> Vec<T>
```

Draws a `Vec` of `0..=max` elements from `t` using `elem`, marking each element as one span.


## Constants

<div class="ref-item" id="std-draw-MAX_DEPTH"><a class="ref-name" href="#std-draw-MAX_DEPTH">std.draw.MAX_DEPTH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/draw.blood#L11" target="_blank" rel="noopener" title="std.draw.MAX_DEPTH on GitHub">std/draw.blood ↗</a></div>

```blood sig
pub const std.draw.MAX_DEPTH: u64
```

Maximum nesting depth for recursive `Option`, `Vec`, `buf`, `Bytes`, `Map`, `Set`, and derived
types before containers empty out and recursive enums clamp to their base variants.

<div class="ref-item" id="std-draw-MAX_STR_SCALARS"><a class="ref-name" href="#std-draw-MAX_STR_SCALARS">std.draw.MAX_STR_SCALARS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/draw.blood#L15" target="_blank" rel="noopener" title="std.draw.MAX_STR_SCALARS on GitHub">std/draw.blood ↗</a></div>

```blood sig
pub const std.draw.MAX_STR_SCALARS: u64
```

Maximum Unicode scalar count drawn for a `str` (`0..=32` scalars, up to 128 UTF-8 bytes, with
`0` = `""`).

<div class="ref-item" id="std-draw-MAX_VEC_LEN"><a class="ref-name" href="#std-draw-MAX_VEC_LEN">std.draw.MAX_VEC_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/draw.blood#L20" target="_blank" rel="noopener" title="std.draw.MAX_VEC_LEN on GitHub">std/draw.blood ↗</a></div>

```blood sig
pub const std.draw.MAX_VEC_LEN: u64
```

Maximum element or entry count drawn at depth `0` for `Vec<T>`, `buf<T>`, `Bytes`, `Map<K, V>`,
and `Set<T>` (`0..=16`, with `0` = empty). Deeper levels halve the limit (`max(1, 16 >> depth)`)
and drop to `0` at [`std.draw.MAX_DEPTH`](std-draw.html#std-draw-MAX_DEPTH).


## Trait implementations

<p class="ref-impls"><code id="std-Draw_for_array_0_T">impl&lt;T: Draw> Draw for [T; 0]</code> <code id="std-Draw_for_array_1_T">impl&lt;T: Draw> Draw for [T; 1]</code> <code id="std-Draw_for_array_16_T">impl&lt;T: Draw> Draw for [T; 16]</code> <code id="std-Draw_for_array_2_T">impl&lt;T: Draw> Draw for [T; 2]</code> <code id="std-Draw_for_array_24_T">impl&lt;T: Draw> Draw for [T; 24]</code> <code id="std-Draw_for_array_3_T">impl&lt;T: Draw> Draw for [T; 3]</code> <code id="std-Draw_for_array_32_T">impl&lt;T: Draw> Draw for [T; 32]</code> <code id="std-Draw_for_array_4_T">impl&lt;T: Draw> Draw for [T; 4]</code> <code id="std-Draw_for_array_8_T">impl&lt;T: Draw> Draw for [T; 8]</code> <code id="std-Draw_for_bool">Draw for bool</code> <code id="std-Draw_for_buf_T">impl&lt;T: Draw> Draw for buf&lt;T></code> <code id="std-Draw_for_bytes_Bytes">Draw for std.bytes.Bytes</code> <code id="std-Draw_for_f16">Draw for f16</code> <code id="std-Draw_for_f32">Draw for f32</code> <code id="std-Draw_for_f64">Draw for f64</code> <code id="std-Draw_for_i16">Draw for i16</code> <code id="std-Draw_for_i32">Draw for i32</code> <code id="std-Draw_for_i64">Draw for i64</code> <code id="std-Draw_for_i8">Draw for i8</code> <code id="std-Draw_for_Map">impl&lt;K: Draw + std.Eq + std.Hash, V: Draw> Draw for std.Map&lt;K, V></code> <code id="std-Draw_for_Option">impl&lt;T: Draw> Draw for std.Option&lt;T></code> <code id="std-Draw_for_Result">impl&lt;T: Draw, E: Draw> Draw for std.Result&lt;T, E></code> <code id="std-Draw_for_Set">impl&lt;T: Draw + std.Eq + std.Hash> Draw for std.Set&lt;T></code> <code id="std-Draw_for_str">Draw for str</code> <code id="std-Draw_for_text_Ascii">Draw for std.text.Ascii</code> <code id="std-Draw_for_text_Char">Draw for std.text.Char</code> <code id="std-Draw_for_time_Duration">Draw for std.time.Duration</code> <code id="std-Draw_for_tuple2_A_B">impl&lt;A: Draw, B: Draw> Draw for (A, B)</code> <code id="std-Draw_for_tuple3_A_B_C">impl&lt;A: Draw, B: Draw, C: Draw> Draw for (A, B, C)</code> <code id="std-Draw_for_tuple4_A_B_C_D">impl&lt;A: Draw, B: Draw, C: Draw, D: Draw> Draw for (A, B, C, D)</code> <code id="std-Draw_for_u16">Draw for u16</code> <code id="std-Draw_for_u32">Draw for u32</code> <code id="std-Draw_for_u64">Draw for u64</code> <code id="std-Draw_for_u8">Draw for u8</code> <code id="std-Draw_for_unit">Draw for ()</code> <code id="std-Draw_for_Vec">impl&lt;T: Draw> Draw for std.Vec&lt;T></code> <code id="std-Eq_for_VariantTier">Eq for std.VariantTier</code></p>


## Files

| File | Items |
|---|---|
| [std/draw.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/draw.blood) | 18 |

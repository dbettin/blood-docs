---
title: std/utf16
description: UTF-16 conversion.
---

`std/utf16` has 12 public items in blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Functions

<div class="ref-item" id="std-utf16-is_high_surrogate"><a class="ref-name" href="#std-utf16-is_high_surrogate">std.utf16.is_high_surrogate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/utf16/lib.blood#L387" target="_blank" rel="noopener" title="std.utf16.is_high_surrogate on GitHub">std/utf16/lib.blood ↗</a></div>

```blood sig
pub fn std.utf16.is_high_surrogate(u: u16) -> bool
```

Whether `u` is a high surrogate (`0xD800..=0xDBFF`), the first half of a pair.

<div class="ref-item" id="std-utf16-is_low_surrogate"><a class="ref-name" href="#std-utf16-is_low_surrogate">std.utf16.is_low_surrogate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/utf16/lib.blood#L391" target="_blank" rel="noopener" title="std.utf16.is_low_surrogate on GitHub">std/utf16/lib.blood ↗</a></div>

```blood sig
pub fn std.utf16.is_low_surrogate(u: u16) -> bool
```

Whether `u` is a low surrogate (`0xDC00..=0xDFFF`), the second half of a pair.

<div class="ref-item" id="std-utf16-surrogate_scalar"><a class="ref-name" href="#std-utf16-surrogate_scalar">std.utf16.surrogate_scalar</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/utf16/lib.blood#L395" target="_blank" rel="noopener" title="std.utf16.surrogate_scalar on GitHub">std/utf16/lib.blood ↗</a></div>

```blood sig
pub fn std.utf16.surrogate_scalar(hi: u16, lo: u16) -> u32
```

The scalar the pair `hi`/`lo` spells: `0x10000 + ((hi - 0xD800) << 10) + (lo - 0xDC00)`.

<div class="ref-item" id="std-utf16-utf16_to_utf8_lossy"><a class="ref-name" href="#std-utf16-utf16_to_utf8_lossy">std.utf16.utf16_to_utf8_lossy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/utf16/lib.blood#L661" target="_blank" rel="noopener" title="std.utf16.utf16_to_utf8_lossy on GitHub">std/utf16/lib.blood ↗</a></div>

```blood sig
pub fn std.utf16.utf16_to_utf8_lossy(units: [u16]) -> str
```

Total UTF-16 to UTF-8: a valid surrogate pair becomes its 4-byte sequence and every unpaired
surrogate code unit becomes exactly one U+FFFD (`EF BF BD`), never one per byte and never
three. The result is valid UTF-8 by construction.

<div class="ref-item" id="std-utf16-utf16_to_utf8_strict"><a class="ref-name" href="#std-utf16-utf16_to_utf8_strict">std.utf16.utf16_to_utf8_strict</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/utf16/lib.blood#L654" target="_blank" rel="noopener" title="std.utf16.utf16_to_utf8_strict on GitHub">std/utf16/lib.blood ↗</a></div>

```blood sig
pub fn std.utf16.utf16_to_utf8_strict(units: [u16]) -> str fails { std.Malformed }
```

Decodes `units` as strict UTF-16 into valid UTF-8. A surrogate pair becomes its 4-byte
sequence; a lone high surrogate (last, or followed by anything but a low one) and a lone low
surrogate are refused, `Malformed { at }` naming the offending **code-unit** index.

<div class="ref-item" id="std-utf16-utf16_to_wtf8"><a class="ref-name" href="#std-utf16-utf16_to_wtf8">std.utf16.utf16_to_wtf8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/utf16/lib.blood#L728" target="_blank" rel="noopener" title="std.utf16.utf16_to_wtf8 on GitHub">std/utf16/lib.blood ↗</a></div>

```blood sig
pub fn std.utf16.utf16_to_wtf8(units: [u16]) -> Vec<u8>
```

The WTF-8 encoding of `units`, in a fresh byte list.

<div class="ref-item" id="std-utf16-utf16_to_wtf8_into"><a class="ref-name" href="#std-utf16-utf16_to_wtf8_into">std.utf16.utf16_to_wtf8_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/utf16/lib.blood#L709" target="_blank" rel="noopener" title="std.utf16.utf16_to_wtf8_into on GitHub">std/utf16/lib.blood ↗</a></div>

```blood sig
pub fn std.utf16.utf16_to_wtf8_into(units: [u16], mut out: Vec<u8>)
```

Appends the WTF-8 bytes of `units` to `out`: the total, lossless encoder. A surrogate pair
becomes one 4-byte sequence and advances two units; any other unit -- including a lone high or
low surrogate -- becomes its own 1, 2 or 3-byte sequence, written as raw bytes so a surrogate
keeps its code unit instead of collapsing to U+FFFD. Per WTF-8 §6 (concatenation), if `out`
ends with a 3-byte high surrogate and `units[0]` is a low surrogate, the trailing 3 bytes are
replaced with the merged 4-byte supplementary scalar so chunked calls stay canonical.
`units.len` bytes are reserved first, which is exact for ASCII and never over-allocates 3x.

<div class="ref-item" id="std-utf16-utf8_to_utf16"><a class="ref-name" href="#std-utf16-utf8_to_utf16">std.utf16.utf8_to_utf16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/utf16/lib.blood#L365" target="_blank" rel="noopener" title="std.utf16.utf8_to_utf16 on GitHub">std/utf16/lib.blood ↗</a></div>

```blood sig
pub fn std.utf16.utf8_to_utf16(s: str) -> Vec<u16>
```

The UTF-16 code units of the valid UTF-8 `s`, in a fresh list.

<div class="ref-item" id="std-utf16-utf8_to_utf16_into"><a class="ref-name" href="#std-utf16-utf8_to_utf16_into">std.utf16.utf8_to_utf16_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/utf16/lib.blood#L354" target="_blank" rel="noopener" title="std.utf16.utf8_to_utf16_into on GitHub">std/utf16/lib.blood ↗</a></div>

```blood sig
pub fn std.utf16.utf8_to_utf16_into(s: str, mut out: Vec<u16>)
```

Appends the UTF-16 code units of the valid UTF-8 `s` to `out`: one unit per BMP scalar, a
high/low surrogate pair per astral scalar. The units `out` already holds stay put; `s.len`
units are reserved first, which is exact for ASCII and short by the pair count for astral
text, so an ASCII text grows its buffer at most once.

<div class="ref-item" id="std-utf16-wtf8_3byte_scalar"><a class="ref-name" href="#std-utf16-wtf8_3byte_scalar">std.utf16.wtf8_3byte_scalar</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/utf16/lib.blood#L668" target="_blank" rel="noopener" title="std.utf16.wtf8_3byte_scalar on GitHub">std/utf16/lib.blood ↗</a></div>

```blood sig
pub fn std.utf16.wtf8_3byte_scalar(b0: u8, b1: u8, b2: u8) -> u32
```

The scalar a 3-byte sequence's lead and two continuation bytes spell:
`((b0 & 0x0F) << 12) | ((b1 & 0x3F) << 6) | (b2 & 0x3F)`.

<div class="ref-item" id="std-utf16-wtf8_to_utf16"><a class="ref-name" href="#std-utf16-wtf8_to_utf16">std.utf16.wtf8_to_utf16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/utf16/lib.blood#L750" target="_blank" rel="noopener" title="std.utf16.wtf8_to_utf16 on GitHub">std/utf16/lib.blood ↗</a></div>

```blood sig
pub fn std.utf16.wtf8_to_utf16(bytes: [u8]) -> Vec<u16> fails { std.Malformed }
```

The code units of the well-formed WTF-8 `bytes`, in a fresh list.

<div class="ref-item" id="std-utf16-wtf8_to_utf16_into"><a class="ref-name" href="#std-utf16-wtf8_to_utf16_into">std.utf16.wtf8_to_utf16_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/utf16/lib.blood#L741" target="_blank" rel="noopener" title="std.utf16.wtf8_to_utf16_into on GitHub">std/utf16/lib.blood ↗</a></div>

```blood sig
pub fn std.utf16.wtf8_to_utf16_into(bytes: [u8], mut out: Vec<u16>) fails { std.Malformed }
```

Decodes well-formed WTF-8 `bytes` into code units appended to `out`. A refusal restores `out`
to its entry length, so a caller's buffer never keeps a partial decode, and `at` is the first
offending byte offset (a cut-off sequence fails at `bytes.len`). Also checks the trailing unit
already in `out` so chunked calls refuse a 3-byte low surrogate appended directly after a
3-byte high surrogate. Lossless: `wtf8_to_utf16(utf16_to_wtf8(u))` gives back `u` for every
unit sequence.


## Trait implementations

<p class="ref-impls"><code id="std-utf16-Eq_for_Utf16Mode">Eq for std.utf16.Utf16Mode</code></p>


## Files

| File | Items |
|---|---|
| [std/utf16/lib.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/utf16/lib.blood) | 12 |

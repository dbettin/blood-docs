---
title: std/utf16
description: UTF-16 conversion. 12 public items, generated from blood's own signatures and doc comments.
---

Generated with `blood map --sig --docs` from blood 0.0.19. Parameters borrow unless the signature says `mut` or `move`. Look one up offline with `blood show --docs NAME`.

| File | Items |
|---|---|
| [std/utf16.blood](#std-utf16-blood) | 12 |

## std/utf16.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-utf16-is_high_surrogate"><a class="ref-name" href="#std-utf16-is_high_surrogate">std.utf16.is_high_surrogate</a></div>

```blood sig
pub fn std.utf16.is_high_surrogate(u: u16) -> bool
```

Whether `u` is a high surrogate (`0xD800..=0xDBFF`), the first half of a pair.

<div class="ref-item" id="std-utf16-is_low_surrogate"><a class="ref-name" href="#std-utf16-is_low_surrogate">std.utf16.is_low_surrogate</a></div>

```blood sig
pub fn std.utf16.is_low_surrogate(u: u16) -> bool
```

Whether `u` is a low surrogate (`0xDC00..=0xDFFF`), the second half of a pair.

<div class="ref-item" id="std-utf16-surrogate_scalar"><a class="ref-name" href="#std-utf16-surrogate_scalar">std.utf16.surrogate_scalar</a></div>

```blood sig
pub fn std.utf16.surrogate_scalar(hi: u16, lo: u16) -> u32
```

The scalar the pair `hi`/`lo` spells: `0x10000 + ((hi - 0xD800) << 10) + (lo - 0xDC00)`.

<div class="ref-item" id="std-utf16-utf16_to_utf8_lossy"><a class="ref-name" href="#std-utf16-utf16_to_utf8_lossy">std.utf16.utf16_to_utf8_lossy</a></div>

```blood sig
pub fn utf16_to_utf8_lossy(units: [u16]) -> str
```

Total UTF-16 to UTF-8: a valid surrogate pair becomes its 4-byte sequence and every unpaired surrogate code unit becomes exactly one U+FFFD (`EF BF BD`), never one per byte and never three.

<div class="ref-item" id="std-utf16-utf16_to_utf8_strict"><a class="ref-name" href="#std-utf16-utf16_to_utf8_strict">std.utf16.utf16_to_utf8_strict</a></div>

```blood sig
pub fn utf16_to_utf8_strict(units: [u16]) -> str fails { std.Malformed }
```

Decodes `units` as strict UTF-16 into valid UTF-8.

<div class="ref-item" id="std-utf16-utf16_to_wtf8"><a class="ref-name" href="#std-utf16-utf16_to_wtf8">std.utf16.utf16_to_wtf8</a></div>

```blood sig
pub fn utf16_to_wtf8(units: [u16]) -> Vec<u8>
```

The WTF-8 encoding of `units`, in a fresh byte list.

<div class="ref-item" id="std-utf16-utf16_to_wtf8_into"><a class="ref-name" href="#std-utf16-utf16_to_wtf8_into">std.utf16.utf16_to_wtf8_into</a></div>

```blood sig
pub fn utf16_to_wtf8_into(units: [u16], mut out: Vec<u8>)
```

Appends the WTF-8 bytes of `units` to `out`: the total, lossless encoder.

<div class="ref-item" id="std-utf16-utf8_to_utf16"><a class="ref-name" href="#std-utf16-utf8_to_utf16">std.utf16.utf8_to_utf16</a></div>

```blood sig
pub fn utf8_to_utf16(s: str) -> Vec<u16>
```

The UTF-16 code units of the valid UTF-8 `s`, in a fresh list.

<div class="ref-item" id="std-utf16-utf8_to_utf16_into"><a class="ref-name" href="#std-utf16-utf8_to_utf16_into">std.utf16.utf8_to_utf16_into</a></div>

```blood sig
pub fn utf8_to_utf16_into(s: str, mut out: Vec<u16>)
```

Appends the UTF-16 code units of the valid UTF-8 `s` to `out`: one unit per BMP scalar, a high/low surrogate pair per astral scalar.

<div class="ref-item" id="std-utf16-wtf8_3byte_scalar"><a class="ref-name" href="#std-utf16-wtf8_3byte_scalar">std.utf16.wtf8_3byte_scalar</a></div>

```blood sig
fn std.utf16.wtf8_3byte_scalar(b0: u8, b1: u8, b2: u8) -> u32
```

The scalar a 3-byte sequence's lead and two continuation bytes spell: `((b0 & 0x0F) << 12) | ((b1 & 0x3F) << 6) | (b2 & 0x3F)`.

<div class="ref-item" id="std-utf16-wtf8_to_utf16"><a class="ref-name" href="#std-utf16-wtf8_to_utf16">std.utf16.wtf8_to_utf16</a></div>

```blood sig
pub fn wtf8_to_utf16(bytes: [u8]) -> Vec<u16> fails { std.Malformed }
```

The code units of the well-formed WTF-8 `bytes`, in a fresh list.

<div class="ref-item" id="std-utf16-wtf8_to_utf16_into"><a class="ref-name" href="#std-utf16-wtf8_to_utf16_into">std.utf16.wtf8_to_utf16_into</a></div>

```blood sig
pub fn wtf8_to_utf16_into(bytes: [u8], mut out: Vec<u16>) fails { std.Malformed }
```

Decodes well-formed WTF-8 `bytes` into code units appended to `out`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>Eq for Utf16Mode</code></p>


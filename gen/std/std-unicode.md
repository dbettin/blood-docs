---
title: std/unicode
description: Grapheme clusters, display width and case folding.
---

`std/unicode` has 23 public items in blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="std-text-Cluster"><a class="ref-name" href="#std-text-Cluster">std.text.Cluster</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/unicode.blood#L447" target="_blank" rel="noopener" title="std.text.Cluster on GitHub">std/unicode.blood ↗</a></div>

```blood sig
pub struct std.text.Cluster { end: u64, width: u64 }
```

Where a grapheme cluster ends and how many terminal cells it takes.


## Functions

<div class="ref-item" id="std-text-char_start_before"><a class="ref-name" href="#std-text-char_start_before">std.text.char_start_before</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/unicode.blood#L663" target="_blank" rel="noopener" title="std.text.char_start_before on GitHub">std/unicode.blood ↗</a></div>

```blood sig
pub fn std.text.char_start_before(s: str, at: u64) -> u64 requires at > 0 && at <= s.len && s.is_char_boundary(at)
```

The start of the scalar that ends at byte `at`, which must be a boundary after the start.

<div class="ref-item" id="std-text-char_width"><a class="ref-name" href="#std-text-char_width">std.text.char_width</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/unicode.blood#L161" target="_blank" rel="noopener" title="std.text.char_width on GitHub">std/unicode.blood ↗</a></div>

```blood sig
pub fn std.text.char_width(c: std.text.Char) -> u64
```

The terminal cells `c` takes on its own: 2 for East Asian Wide and Fullwidth scalars and
default-emoji-presentation emoji, 0 for combining marks, controls, zero-width joiners and
selectors, Hangul Jamo medial vowels and trailing consonants (U+1160..U+11FF, U+D7B0..U+D7FF),
and format characters except visible-width ones (U+00AD soft hyphen and Arabic/Syriac/Kaithi
prepended format signs, which take 1), 1 for everything else (Ambiguous counts as narrow).

<div class="ref-item" id="std-text-cluster_at"><a class="ref-name" href="#std-text-cluster_at">std.text.cluster_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/unicode.blood#L493" target="_blank" rel="noopener" title="std.text.cluster_at on GitHub">std/unicode.blood ↗</a></div>

```blood sig
pub fn std.text.cluster_at(s: str, at: u64) -> std.text.Cluster
```

The grapheme cluster that starts at byte `at`, a scalar boundary before the end: one pass
over its scalars and the one after it, one table lookup each.

<div class="ref-item" id="std-text-cluster_bounded"><a class="ref-name" href="#std-text-cluster_bounded">std.text.cluster_bounded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/unicode.blood#L456" target="_blank" rel="noopener" title="std.text.cluster_bounded on GitHub">std/unicode.blood ↗</a></div>

```blood sig
pub fn std.text.cluster_bounded(s: str, at: u64, limit: u64) -> std.text.Cluster
```

The grapheme cluster that starts at byte `at` and stops strictly at byte `limit` (clamped
to `s.len`), never including scalars past `limit` in its width. Invalid/truncated UTF-8 is
decoded lossily without trapping, matching `cluster_at`.

<div class="ref-item" id="std-text-cluster_in"><a class="ref-name" href="#std-text-cluster_in">std.text.cluster_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/unicode.blood#L67" target="_blank" rel="noopener" title="std.text.cluster_in on GitHub">std/unicode.blood ↗</a></div>

```blood sig
pub fn std.text.cluster_in(s: str, at: u64, limit: u64) -> std.text.Cluster requires at < limit && limit <= s.len && s.is_char_boundary(at)
```

The cluster that starts at byte `at` with its end cut at `limit`, for measuring a byte range
of a longer text: a cluster that runs past `limit` keeps its full width. Printable ASCII on its
own is one cell without the cluster lookup.

<div class="ref-item" id="std-text-eq_fold"><a class="ref-name" href="#std-text-eq_fold">std.text.eq_fold</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/unicode.blood#L371" target="_blank" rel="noopener" title="std.text.eq_fold on GitHub">std/unicode.blood ↗</a></div>

```blood sig
pub fn std.text.eq_fold(a: str, b: str) -> bool
```

Whether `a` and `b` are equal scalar by scalar after `fold_char`.

<div class="ref-item" id="std-text-fold_char"><a class="ref-name" href="#std-text-fold_char">std.text.fold_char</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/unicode.blood#L323" target="_blank" rel="noopener" title="std.text.fold_char on GitHub">std/unicode.blood ↗</a></div>

```blood sig
pub fn std.text.fold_char(c: std.text.Char) -> std.text.Char
```

`c` under simple case folding (CaseFolding.txt statuses C and S): a one-scalar mapping, so
`ß` stays `ß`. Scalars without a folding are themselves.

<div class="ref-item" id="std-text-grapheme_count"><a class="ref-name" href="#std-text-grapheme_count">std.text.grapheme_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/unicode.blood#L113" target="_blank" rel="noopener" title="std.text.grapheme_count on GitHub">std/unicode.blood ↗</a></div>

```blood sig
pub fn std.text.grapheme_count(s: str) -> u64
```

How many extended grapheme clusters `s` holds. Linear in its length.

<div class="ref-item" id="std-text-grapheme_width"><a class="ref-name" href="#std-text-grapheme_width">std.text.grapheme_width</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/unicode.blood#L171" target="_blank" rel="noopener" title="std.text.grapheme_width on GitHub">std/unicode.blood ↗</a></div>

```blood sig
pub fn std.text.grapheme_width(g: str) -> u64
```

The terminal cells the one grapheme cluster `g` takes: its first scalar's `char_width`,
widened from 1 to 2 by a VS16 (U+FE0F), a joined Thai SARA AM (U+0E33) or Lao VOWEL SIGN AM
(U+0EB3), an emoji skin-tone modifier, an emoji ZWJ sequence, or a wide scalar after a
Prepend (regional indicators already have width 2; width-0 bases stay 0). Pass a slice
`s[at..next_grapheme(s, at)]`.

<div class="ref-item" id="std-text-is_alphabetic"><a class="ref-name" href="#std-text-is_alphabetic">std.text.is_alphabetic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/unicode.blood#L784" target="_blank" rel="noopener" title="std.text.is_alphabetic on GitHub">std/unicode.blood ↗</a></div>

```blood sig
pub fn std.text.is_alphabetic(c: std.text.Char) -> bool
```

Whether `c` has the Unicode `Alphabetic` derived property (`DerivedCoreProperties.txt`:
`Lu | Ll | Lt | Lm | Lo | Nl | Other_Alphabetic`, matching [`std.text.unicode_version`](std-unicode.html#std-text-unicode_version)).

<div class="ref-item" id="std-text-is_alphanumeric"><a class="ref-name" href="#std-text-is_alphanumeric">std.text.is_alphanumeric</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/unicode.blood#L791" target="_blank" rel="noopener" title="std.text.is_alphanumeric on GitHub">std/unicode.blood ↗</a></div>

```blood sig
pub fn std.text.is_alphanumeric(c: std.text.Char) -> bool
```

Whether `c` has the Unicode `Alphabetic` property or General Category `Number`
(`Nd | Nl | No` from `DerivedGeneralCategory.txt`, matching [`std.text.unicode_version`](std-unicode.html#std-text-unicode_version)).

<div class="ref-item" id="std-text-is_whitespace"><a class="ref-name" href="#std-text-is_whitespace">std.text.is_whitespace</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/unicode.blood#L764" target="_blank" rel="noopener" title="std.text.is_whitespace on GitHub">std/unicode.blood ↗</a></div>

```blood sig
pub fn std.text.is_whitespace(c: std.text.Char) -> bool
```

Whether `c` has the Unicode White_Space property.

<div class="ref-item" id="std-text-lower_char"><a class="ref-name" href="#std-text-lower_char">std.text.lower_char</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/unicode.blood#L335" target="_blank" rel="noopener" title="std.text.lower_char on GitHub">std/unicode.blood ↗</a></div>

```blood sig
pub fn std.text.lower_char(c: std.text.Char) -> std.text.Char
```

`c`'s simple lowercase mapping (UnicodeData.txt), or `c` when it has none.

<div class="ref-item" id="std-text-next_grapheme"><a class="ref-name" href="#std-text-next_grapheme">std.text.next_grapheme</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/unicode.blood#L19" target="_blank" rel="noopener" title="std.text.next_grapheme on GitHub">std/unicode.blood ↗</a></div>

```blood sig
pub fn std.text.next_grapheme(s: str, at: u64) -> u64 requires at < s.len && s.is_char_boundary(at)
```

<div class="ref-item" id="std-text-next_grapheme_bytes"><a class="ref-name" href="#std-text-next_grapheme_bytes">std.text.next_grapheme_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/unicode.blood#L31" target="_blank" rel="noopener" title="std.text.next_grapheme_bytes on GitHub">std/unicode.blood ↗</a></div>

```blood sig
pub fn std.text.next_grapheme_bytes(bytes: [u8], at: u64) -> u64
```

The end of the extended grapheme cluster (UAX #29) starting at byte `at` in arbitrary `bytes`,
returning `bytes.len` when `at >= bytes.len`. Valid UTF-8 (including validly encoded `U+FFFD`)
matches [`std.text.next_grapheme`](std-unicode.html#std-text-next_grapheme) with zero heap allocation. Every malformed byte (stray
continuation `0x80..0xBF`, invalid lead `0xC0..0xC1` or `0xF5..0xFF`, overlong encoding,
UTF-16 surrogate, code point past `U+10FFFF`, or truncated sequence) forms its own standalone
1-byte cluster: it returns `at + 1` and never joins a preceding or following scalar or byte.

<div class="ref-item" id="std-text-prev_grapheme"><a class="ref-name" href="#std-text-prev_grapheme">std.text.prev_grapheme</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/unicode.blood#L80" target="_blank" rel="noopener" title="std.text.prev_grapheme on GitHub">std/unicode.blood ↗</a></div>

```blood sig
pub fn std.text.prev_grapheme(s: str, at: u64) -> u64 requires at > 0 && s.is_char_boundary(at)
```

The start of the extended grapheme cluster that ends at byte `at` (UAX #29), the inverse of
`next_grapheme`. `at` must be a boundary after the start.

<div class="ref-item" id="std-text-prev_grapheme_bytes"><a class="ref-name" href="#std-text-prev_grapheme_bytes">std.text.prev_grapheme_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/unicode.blood#L91" target="_blank" rel="noopener" title="std.text.prev_grapheme_bytes on GitHub">std/unicode.blood ↗</a></div>

```blood sig
pub fn std.text.prev_grapheme_bytes(bytes: [u8], at: u64) -> u64
```

The start of the extended grapheme cluster (UAX #29) ending at byte `at` in arbitrary `bytes`,
the inverse of [`std.text.next_grapheme_bytes`](std-unicode.html#std-text-next_grapheme_bytes). Clamps `at` to `bytes.len`, returns `0` when
the clamped offset is `0`, never reads at or past `at`, and treats every malformed byte
(including a valid multi-byte scalar truncated by `at`) as a standalone 1-byte cluster using
bounded O(1) lookback per step.

<div class="ref-item" id="std-text-scalar_at"><a class="ref-name" href="#std-text-scalar_at">std.text.scalar_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/unicode.blood#L670" target="_blank" rel="noopener" title="std.text.scalar_at on GitHub">std/unicode.blood ↗</a></div>

```blood sig
pub fn std.text.scalar_at(s: str, at: u64) -> u32
```

The scalar whose UTF-8 encoding starts at byte `at`: `std.text.decode_char`'s, as a number.

<div class="ref-item" id="std-text-str_width"><a class="ref-name" href="#std-text-str_width">std.text.str_width</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/unicode.blood#L180" target="_blank" rel="noopener" title="std.text.str_width on GitHub">std/unicode.blood ↗</a></div>

```blood sig
pub fn std.text.str_width(s: str) -> u64
```

The terminal cells `s` takes: the sum of its clusters' `grapheme_width`. Printable ASCII
is one cell a byte; ASCII controls take none.

<div class="ref-item" id="std-text-str_width_range"><a class="ref-name" href="#std-text-str_width_range">std.text.str_width_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/unicode.blood#L190" target="_blank" rel="noopener" title="std.text.str_width_range on GitHub">std/unicode.blood ↗</a></div>

```blood sig
pub fn std.text.str_width_range(s: str, from: u64, to: u64) -> u64 requires from <= to && to <= s.len && s.is_char_boundary(from)
```

The terminal cells bytes `from..to` of `s` take, measured as `str_width` measures, so a
frame can measure a range of a longer text without copying it. A cluster that runs past `to`
counts its full width, as in `cluster_in`.

<div class="ref-item" id="std-text-unicode_version"><a class="ref-name" href="#std-text-unicode_version">std.text.unicode_version</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/unicode.blood#L693" target="_blank" rel="noopener" title="std.text.unicode_version on GitHub">std/unicode.blood ↗</a></div>

```blood sig
pub fn std.text.unicode_version() -> str
```

Generated from Unicode 18.0.0, with the rest of this file; do not edit by hand.
Grapheme tables: 4224 + 13571 bytes; case tables: 3916 + 8270 + 1764 bytes.

The Unicode version the tables come from.

<div class="ref-item" id="std-text-upper_char"><a class="ref-name" href="#std-text-upper_char">std.text.upper_char</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/unicode.blood#L347" target="_blank" rel="noopener" title="std.text.upper_char on GitHub">std/unicode.blood ↗</a></div>

```blood sig
pub fn std.text.upper_char(c: std.text.Char) -> std.text.Char
```

`c`'s simple uppercase mapping (UnicodeData.txt), or `c` when it has none.


## Files

| File | Items |
|---|---|
| [std/unicode.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/unicode.blood) | 23 |

---
title: std/text
description: Text: str methods, joining, UTF-8 decoding.
---

`std/text` has 167 public items in blood 0.0.24. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="std-text-Builder"><a class="ref-name" href="#std-text-Builder">std.text.Builder</a><a class="ref-of" href="#of-std-text-Builder">32 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/builder.blood#L19" target="_blank" rel="noopener" title="std.text.Builder on GitHub">std/text/builder.blood ↗</a></div>

```blood sig
pub struct std.text.Builder
```

An owned, growable UTF-8 text buffer.

Invariant: `out[0..out.len()]` is always well-formed UTF-8. The `out` field is private so
callers cannot write arbitrary bytes that break the invariant.

<div class="ref-members" id="of-std-text-Builder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-text-Builder-byte" data-of="std.text.Builder"><a class="ref-name" href="#std-text-Builder-byte">std.text.Builder.byte</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/builder.blood#L95" target="_blank" rel="noopener" title="std.text.Builder.byte on GitHub">std/text/builder.blood ↗</a></div>

```blood sig
pub fn std.text.Builder.byte(b: std.text.Builder, i: u64) -> u8
```

The byte at offset `i`. Traps `bounds_check` at or past `len()`.

<div class="ref-item" id="std-text-Builder-capacity" data-of="std.text.Builder"><a class="ref-name" href="#std-text-Builder-capacity">std.text.Builder.capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/builder.blood#L89" target="_blank" rel="noopener" title="std.text.Builder.capacity on GitHub">std/text/builder.blood ↗</a></div>

```blood sig
pub fn std.text.Builder.capacity(b: std.text.Builder) -> u64
```

How many bytes `b` can hold before reallocating (guard bytes not counted).

<div class="ref-item" id="std-text-Builder-clear" data-of="std.text.Builder"><a class="ref-name" href="#std-text-Builder-clear">std.text.Builder.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/builder.blood#L131" target="_blank" rel="noopener" title="std.text.Builder.clear on GitHub">std/text/builder.blood ↗</a></div>

```blood sig
pub fn std.text.Builder.clear(mut b: std.text.Builder)
```

Drops every byte while retaining allocated capacity for reuse.

<div class="ref-item" id="std-text-Builder-finish" data-of="std.text.Builder"><a class="ref-name" href="#std-text-Builder-finish">std.text.Builder.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/builder.blood#L170" target="_blank" rel="noopener" title="std.text.Builder.finish on GitHub">std/text/builder.blood ↗</a></div>

```blood sig
pub fn std.text.Builder.finish(move b: std.text.Builder) -> str
```

Consumes `b` and returns the accumulated text as an owned `str` without copying or
re-scanning UTF-8. An empty builder returns `""` and drops any reserved block.

<div class="ref-item" id="std-text-Builder-floor_char_boundary" data-of="std.text.Builder"><a class="ref-name" href="#std-text-Builder-floor_char_boundary">std.text.Builder.floor_char_boundary</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/builder.blood#L108" target="_blank" rel="noopener" title="std.text.Builder.floor_char_boundary on GitHub">std/text/builder.blood ↗</a></div>

```blood sig
pub fn std.text.Builder.floor_char_boundary(b: std.text.Builder, at: u64) -> u64
```

Largest byte offset at or before `at` that starts a UTF-8 scalar, or `len()` when `at` is
past the end.

<div class="ref-item" id="std-text-Builder-from_bytes" data-of="std.text.Builder"><a class="ref-name" href="#std-text-Builder-from_bytes">std.text.Builder.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/builder.blood#L47" target="_blank" rel="noopener" title="std.text.Builder.from_bytes on GitHub">std/text/builder.blood ↗</a></div>

```blood sig
pub fn std.text.Builder.from_bytes(move bytes: std.bytes.Bytes) -> std.text.Builder fails { std.Malformed }
```

Validates `bytes` as UTF-8 and wraps it as a builder without copying.
Fails with `std.Malformed { at }` at the first invalid byte.

<div class="ref-item" id="std-text-Builder-from_str" data-of="std.text.Builder"><a class="ref-name" href="#std-text-Builder-from_str">std.text.Builder.from_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/builder.blood#L38" target="_blank" rel="noopener" title="std.text.Builder.from_str on GitHub">std/text/builder.blood ↗</a></div>

```blood sig
pub fn std.text.Builder.from_str(s: str) -> std.text.Builder
```

A builder initialized with a copy of `s`. An empty string allocates nothing.

<div class="ref-item" id="std-text-Builder-into_bytes" data-of="std.text.Builder"><a class="ref-name" href="#std-text-Builder-into_bytes">std.text.Builder.into_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/builder.blood#L182" target="_blank" rel="noopener" title="std.text.Builder.into_bytes on GitHub">std/text/builder.blood ↗</a></div>

```blood sig
pub fn std.text.Builder.into_bytes(move b: std.text.Builder) -> std.bytes.Bytes
```

Consumes `b` and returns its underlying `std.bytes.Bytes` without copying.

<div class="ref-item" id="std-text-Builder-is_char_boundary" data-of="std.text.Builder"><a class="ref-name" href="#std-text-Builder-is_char_boundary">std.text.Builder.is_char_boundary</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/builder.blood#L101" target="_blank" rel="noopener" title="std.text.Builder.is_char_boundary on GitHub">std/text/builder.blood ↗</a></div>

```blood sig
pub fn std.text.Builder.is_char_boundary(b: std.text.Builder, at: u64) -> bool
```

Whether byte offset `at` starts a UTF-8 scalar or equals `len()`.

<div class="ref-item" id="std-text-Builder-is_empty" data-of="std.text.Builder"><a class="ref-name" href="#std-text-Builder-is_empty">std.text.Builder.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/builder.blood#L83" target="_blank" rel="noopener" title="std.text.Builder.is_empty on GitHub">std/text/builder.blood ↗</a></div>

```blood sig
pub fn std.text.Builder.is_empty(b: std.text.Builder) -> bool
```

True iff the builder holds zero bytes.

<div class="ref-item" id="std-text-Builder-len" data-of="std.text.Builder"><a class="ref-name" href="#std-text-Builder-len">std.text.Builder.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/builder.blood#L77" target="_blank" rel="noopener" title="std.text.Builder.len on GitHub">std/text/builder.blood ↗</a></div>

```blood sig
pub fn std.text.Builder.len(b: std.text.Builder) -> u64
```

Length of the accumulated text in bytes.

<div class="ref-item" id="std-text-Builder-new" data-of="std.text.Builder"><a class="ref-name" href="#std-text-Builder-new">std.text.Builder.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/builder.blood#L25" target="_blank" rel="noopener" title="std.text.Builder.new on GitHub">std/text/builder.blood ↗</a></div>

```blood sig
pub fn std.text.Builder.new() -> std.text.Builder
```

An empty builder that allocates nothing until its first non-empty write or reservation.

<div class="ref-item" id="std-text-Builder-push_ascii" data-of="std.text.Builder"><a class="ref-name" href="#std-text-Builder-push_ascii">std.text.Builder.push_ascii</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/builder.blood#L222" target="_blank" rel="noopener" title="std.text.Builder.push_ascii on GitHub">std/text/builder.blood ↗</a></div>

```blood sig
pub fn std.text.Builder.push_ascii(mut b: std.text.Builder, c: std.text.Ascii)
```

Appends one validated ASCII byte.

<div class="ref-item" id="std-text-Builder-push_bool" data-of="std.text.Builder"><a class="ref-name" href="#std-text-Builder-push_bool">std.text.Builder.push_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/builder.blood#L266" target="_blank" rel="noopener" title="std.text.Builder.push_bool on GitHub">std/text/builder.blood ↗</a></div>

```blood sig
pub fn std.text.Builder.push_bool(mut b: std.text.Builder, v: bool)
```

Appends `"true"` or `"false"`.

<div class="ref-item" id="std-text-Builder-push_byte" data-of="std.text.Builder"><a class="ref-name" href="#std-text-Builder-push_byte">std.text.Builder.push_byte</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/builder.blood#L216" target="_blank" rel="noopener" title="std.text.Builder.push_byte on GitHub">std/text/builder.blood ↗</a></div>

```blood sig
pub fn std.text.Builder.push_byte(mut b: std.text.Builder, byte: u8) requires byte < 128
```

Appends one ASCII byte (`< 128`). Use [`std.text.Builder.push_char`](std-text.html#std-text-Builder-push_char) or
[`std.text.Builder.push_scalar`](std-text.html#std-text-Builder-push_scalar) for Unicode scalars.

<div class="ref-item" id="std-text-Builder-push_char" data-of="std.text.Builder"><a class="ref-name" href="#std-text-Builder-push_char">std.text.Builder.push_char</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/builder.blood#L228" target="_blank" rel="noopener" title="std.text.Builder.push_char on GitHub">std/text/builder.blood ↗</a></div>

```blood sig
pub fn std.text.Builder.push_char(mut b: std.text.Builder, c: std.text.Char)
```

Appends the UTF-8 encoding of Unicode scalar `c` (1 to 4 bytes).

<div class="ref-item" id="std-text-Builder-push_hex" data-of="std.text.Builder"><a class="ref-name" href="#std-text-Builder-push_hex">std.text.Builder.push_hex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/builder.blood#L285" target="_blank" rel="noopener" title="std.text.Builder.push_hex on GitHub">std/text/builder.blood ↗</a></div>

```blood sig
pub fn std.text.Builder.push_hex(mut b: std.text.Builder, x: u64, width: u64, case: std.enc.Case)
```

Appends `x` in hexadecimal in `case`, zero-padded on the left to at least `width` digits
(`width == 0` emits the shortest spelling, `"0"` for zero; high digits never truncate).

<div class="ref-item" id="std-text-Builder-push_i64" data-of="std.text.Builder"><a class="ref-name" href="#std-text-Builder-push_i64">std.text.Builder.push_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/builder.blood#L278" target="_blank" rel="noopener" title="std.text.Builder.push_i64 on GitHub">std/text/builder.blood ↗</a></div>

```blood sig
pub fn std.text.Builder.push_i64(mut b: std.text.Builder, x: i64)
```

Appends `x` in signed base-10 straight into the spare tail, including `std.i64.MIN`.

<div class="ref-item" id="std-text-Builder-push_line" data-of="std.text.Builder"><a class="ref-name" href="#std-text-Builder-push_line">std.text.Builder.push_line</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/builder.blood#L207" target="_blank" rel="noopener" title="std.text.Builder.push_line on GitHub">std/text/builder.blood ↗</a></div>

```blood sig
pub fn std.text.Builder.push_line(mut b: std.text.Builder, s: str)
```

Appends `s` followed by a single `'\n'` byte, reserving once.

<div class="ref-item" id="std-text-Builder-push_scalar" data-of="std.text.Builder"><a class="ref-name" href="#std-text-Builder-push_scalar">std.text.Builder.push_scalar</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/builder.blood#L236" target="_blank" rel="noopener" title="std.text.Builder.push_scalar on GitHub">std/text/builder.blood ↗</a></div>

```blood sig
pub fn std.text.Builder.push_scalar(mut b: std.text.Builder, cp: u32) -> u64
```

Appends the UTF-8 encoding of `cp` (1 to 4 bytes) and returns how many bytes were written.
Surrogates (`0xD800..=0xDFFF`) and values past `0x10FFFF` emit `U+FFFD` (3 bytes),
matching [`std.bytes.Bytes.push_scalar`](std-bytes.html#std-bytes-Bytes-push_scalar) and [`std.text.from_scalar`](std-text.html#std-text-from_scalar).

<div class="ref-item" id="std-text-Builder-push_show" data-of="std.text.Builder"><a class="ref-name" href="#std-text-Builder-push_show">std.text.Builder.push_show</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/builder.blood#L291" target="_blank" rel="noopener" title="std.text.Builder.push_show on GitHub">std/text/builder.blood ↗</a></div>

```blood sig
pub fn std.text.Builder.push_show<T: std.Show + ?Discard>(mut b: std.text.Builder, x: T)
```

Appends `x` formatted through its [`std.Show`](std-core.html#std-Show) implementation.

<div class="ref-item" id="std-text-Builder-push_str" data-of="std.text.Builder"><a class="ref-name" href="#std-text-Builder-push_str">std.text.Builder.push_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/builder.blood#L189" target="_blank" rel="noopener" title="std.text.Builder.push_str on GitHub">std/text/builder.blood ↗</a></div>

```blood sig
pub fn std.text.Builder.push_str(mut b: std.text.Builder, s: str)
```

Appends `s`.

<div class="ref-item" id="std-text-Builder-push_str_range" data-of="std.text.Builder"><a class="ref-name" href="#std-text-Builder-push_str_range">std.text.Builder.push_str_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/builder.blood#L196" target="_blank" rel="noopener" title="std.text.Builder.push_str_range on GitHub">std/text/builder.blood ↗</a></div>

```blood sig
pub fn std.text.Builder.push_str_range(mut b: std.text.Builder, s: str, from: u64, count: u64) requires from <= s.len() && count <= s.len() - from && s.is_char_boundary(from) && s.is_char_boundary(from + count)
```

Appends `s[from..from + count]` without allocating an intermediate slice.
Both `from` and `from + count` must lie within `0..=s.len()` on UTF-8 scalar boundaries.

<div class="ref-item" id="std-text-Builder-push_u64" data-of="std.text.Builder"><a class="ref-name" href="#std-text-Builder-push_u64">std.text.Builder.push_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/builder.blood#L272" target="_blank" rel="noopener" title="std.text.Builder.push_u64 on GitHub">std/text/builder.blood ↗</a></div>

```blood sig
pub fn std.text.Builder.push_u64(mut b: std.text.Builder, x: u64)
```

Appends `x` in unsigned base-10 straight into the spare tail.

<div class="ref-item" id="std-text-Builder-push_utf8" data-of="std.text.Builder"><a class="ref-name" href="#std-text-Builder-push_utf8">std.text.Builder.push_utf8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/builder.blood#L243" target="_blank" rel="noopener" title="std.text.Builder.push_utf8 on GitHub">std/text/builder.blood ↗</a></div>

```blood sig
pub fn std.text.Builder.push_utf8(mut b: std.text.Builder, bytes: [u8]) fails { std.Malformed }
```

Validates `bytes` as UTF-8 and appends it. Fails with `std.Malformed { at }` at the first
invalid byte, leaving `b` unchanged.

<div class="ref-item" id="std-text-Builder-push_utf8_lossy" data-of="std.text.Builder"><a class="ref-name" href="#std-text-Builder-push_utf8_lossy">std.text.Builder.push_utf8_lossy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/builder.blood#L252" target="_blank" rel="noopener" title="std.text.Builder.push_utf8_lossy on GitHub">std/text/builder.blood ↗</a></div>

```blood sig
pub fn std.text.Builder.push_utf8_lossy(mut b: std.text.Builder, bytes: [u8])
```

Appends `bytes`, replacing each maximal ill-formed UTF-8 subsequence with `U+FFFD`.
Valid UTF-8 appends directly with no intermediate string allocation; invalid input
delegates to `from_utf8_lossy_from` from the first offending byte so incomplete lead
prefixes are rewound cleanly (matching [`std.text.from_utf8_lossy`](std-text.html#std-text-from_utf8_lossy)).

<div class="ref-item" id="std-text-Builder-reserve" data-of="std.text.Builder"><a class="ref-name" href="#std-text-Builder-reserve">std.text.Builder.reserve</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/builder.blood#L125" target="_blank" rel="noopener" title="std.text.Builder.reserve on GitHub">std/text/builder.blood ↗</a></div>

```blood sig
pub fn std.text.Builder.reserve(mut b: std.text.Builder, spare: u64)
```

Ensures room for at least `spare` additional bytes without reallocating.
Traps on `len() + spare` overflow or unsatisfiable capacity requests.

<div class="ref-item" id="std-text-Builder-to_str" data-of="std.text.Builder"><a class="ref-name" href="#std-text-Builder-to_str">std.text.Builder.to_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/builder.blood#L160" target="_blank" rel="noopener" title="std.text.Builder.to_str on GitHub">std/text/builder.blood ↗</a></div>

```blood sig
pub fn std.text.Builder.to_str(b: std.text.Builder) -> str
```

Copies the accumulated text into an owned `str` without consuming `b` or re-scanning UTF-8.
Strings up to 23 bytes are stored inline with zero heap allocations.

<div class="ref-item" id="std-text-Builder-truncate" data-of="std.text.Builder"><a class="ref-name" href="#std-text-Builder-truncate">std.text.Builder.truncate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/builder.blood#L138" target="_blank" rel="noopener" title="std.text.Builder.truncate on GitHub">std/text/builder.blood ↗</a></div>

```blood sig
pub fn std.text.Builder.truncate(mut b: std.text.Builder, len: u64) requires len >= b.len() || b.is_char_boundary(len)
```

Keeps the first `len` bytes while retaining capacity. A `len` at or past `b.len()` is a
no-op; when `len < b.len()`, `len` must lie on a UTF-8 scalar boundary.

<div class="ref-item" id="std-text-Builder-view_of" data-of="std.text.Builder"><a class="ref-name" href="#std-text-Builder-view_of">std.text.Builder.view_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/builder.blood#L153" target="_blank" rel="noopener" title="std.text.Builder.view_of on GitHub">std/text/builder.blood ↗</a></div>

```blood sig
pub fn std.text.Builder.view_of(b: std.text.Builder) -> [u8]
```

Borrows the accumulated UTF-8 bytes (`0..len()`) without copying.

<div class="ref-item" id="std-text-Builder-with_capacity" data-of="std.text.Builder"><a class="ref-name" href="#std-text-Builder-with_capacity">std.text.Builder.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/builder.blood#L32" target="_blank" rel="noopener" title="std.text.Builder.with_capacity on GitHub">std/text/builder.blood ↗</a></div>

```blood sig
pub fn std.text.Builder.with_capacity(cap: u64) -> std.text.Builder
```

An empty builder with room for at least `cap` bytes. `cap == 0` allocates nothing.
Traps on overflow or unsatisfiable capacity requests.

<div class="ref-item" id="std-text-Builder-zeroize" data-of="std.text.Builder"><a class="ref-name" href="#std-text-Builder-zeroize">std.text.Builder.zeroize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/builder.blood#L147" target="_blank" rel="noopener" title="std.text.Builder.zeroize on GitHub">std/text/builder.blood ↗</a></div>

```blood sig
pub fn std.text.Builder.zeroize(mut b: std.text.Builder)
```

Volatile-zeroes the full backing capacity (`0..cap()`) and resets `len()` to `0`, keeping
the allocation for reuse.

</div>

<div class="ref-item" id="std-text-CharIndices"><a class="ref-name" href="#std-text-CharIndices">std.text.CharIndices</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/utf8.blood#L323" target="_blank" rel="noopener" title="std.text.CharIndices on GitHub">std/text/utf8.blood ↗</a></div>

```blood sig
pub struct std.text.CharIndices { s: view str, at: u64 }
```

The cursor `char_indices` returns: a borrowed `view str` of `s` and the byte where the next
scalar starts.

<div class="ref-item" id="std-text-Chars"><a class="ref-name" href="#std-text-Chars">std.text.Chars</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/utf8.blood#L282" target="_blank" rel="noopener" title="std.text.Chars on GitHub">std/text/utf8.blood ↗</a></div>

```blood sig
pub struct std.text.Chars { s: view str, at: u64 }
```

The cursor `chars` returns: a borrowed `view str` of `s` and the byte where the next scalar starts.

<div class="ref-item" id="std-text-Decoded"><a class="ref-name" href="#std-text-Decoded">std.text.Decoded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/utf8.blood#L175" target="_blank" rel="noopener" title="std.text.Decoded on GitHub">std/text/utf8.blood ↗</a></div>

```blood sig
pub struct std.text.Decoded { c: Char, len: u64 }
```

<div class="ref-item" id="std-text-Pair"><a class="ref-name" href="#std-text-Pair">std.text.Pair</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/split.blood#L23" target="_blank" rel="noopener" title="std.text.Pair on GitHub">std/text/split.blood ↗</a></div>

```blood sig
pub struct std.text.Pair { before: str, after: str }
```


## Refined types

<div class="ref-item" id="std-text-Ascii"><a class="ref-name" href="#std-text-Ascii">std.text.Ascii</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L66" target="_blank" rel="noopener" title="std.text.Ascii on GitHub">std/text.blood ↗</a></div>

```blood sig
pub type std.text.Ascii = u8 where self < 128
```

An ASCII byte, which is a scalar and a whole UTF-8 encoding on its own.

<div class="ref-item" id="std-text-Char"><a class="ref-name" href="#std-text-Char">std.text.Char</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L69" target="_blank" rel="noopener" title="std.text.Char on GitHub">std/text.blood ↗</a></div>

```blood sig
pub type std.text.Char = u32 where self < 1114112 && (self < 55296 || self > 57343)
```

A Unicode scalar value: a code point that is not a surrogate.


## Functions

<div class="ref-item" id="std-text-ascii_lower"><a class="ref-name" href="#std-text-ascii_lower">std.text.ascii_lower</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/case.blood#L44" target="_blank" rel="noopener" title="std.text.ascii_lower on GitHub">std/text/case.blood ↗</a></div>

```blood sig
pub fn std.text.ascii_lower(b: u8) -> u8
```

<div class="ref-item" id="std-text-ascii_lower_str"><a class="ref-name" href="#std-text-ascii_lower_str">std.text.ascii_lower_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/case.blood#L534" target="_blank" rel="noopener" title="std.text.ascii_lower_str on GitHub">std/text/case.blood ↗</a></div>

```blood sig
pub fn std.text.ascii_lower_str(s: str) -> str
```

`s` with every ASCII `A`..`Z` folded to its lowercase form and every other byte (including
every non-ASCII UTF-8 byte) copied unchanged: `"CAFÉ"` is `"cafÉ"` and `"日本語"` is `"日本語"`.
Keeps `<= 23`-byte results inline in SSO; longer strings allocate once when any byte changes.

<div class="ref-item" id="std-text-ascii_upper"><a class="ref-name" href="#std-text-ascii_upper">std.text.ascii_upper</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/case.blood#L49" target="_blank" rel="noopener" title="std.text.ascii_upper on GitHub">std/text/case.blood ↗</a></div>

```blood sig
pub fn std.text.ascii_upper(b: u8) -> u8
```

<div class="ref-item" id="std-text-ascii_upper_str"><a class="ref-name" href="#std-text-ascii_upper_str">std.text.ascii_upper_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/case.blood#L540" target="_blank" rel="noopener" title="std.text.ascii_upper_str on GitHub">std/text/case.blood ↗</a></div>

```blood sig
pub fn std.text.ascii_upper_str(s: str) -> str
```

`s` with every ASCII `a`..`z` folded to its uppercase form and every other byte (including
every non-ASCII UTF-8 byte) copied unchanged: `"café"` is `"CAFé"` and `"日本語"` is `"日本語"`.
Symmetric with [`std.text.ascii_lower_str`](std-text.html#std-text-ascii_lower_str): keeps `<= 23`-byte results inline in SSO, and
allocates once for longer strings when any byte changes.

<div class="ref-item" id="std-text-byte"><a class="ref-name" href="#std-text-byte">std.text.byte</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L28" target="_blank" rel="noopener" title="std.text.byte on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.byte(s: str, i: u64) -> u8 = @intrinsic("str_byte")
```

The byte at `i`. Traps `bounds_check` past the end.

<div class="ref-item" id="std-text-camel_case"><a class="ref-name" href="#std-text-camel_case">std.text.camel_case</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/case.blood#L82" target="_blank" rel="noopener" title="std.text.camel_case on GitHub">std/text/case.blood ↗</a></div>

```blood sig
pub fn std.text.camel_case(name: str, sep: u8) -> str
```

<div class="ref-item" id="std-text-char_count"><a class="ref-name" href="#std-text-char_count">std.text.char_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/utf8.blood#L100" target="_blank" rel="noopener" title="std.text.char_count on GitHub">std/text/utf8.blood ↗</a></div>

```blood sig
pub fn std.text.char_count(s: str) -> u64
```

How many scalars `s` holds. Linear in its length.

<div class="ref-item" id="std-text-char_indices"><a class="ref-name" href="#std-text-char_indices">std.text.char_indices</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/utf8.blood#L332" target="_blank" rel="noopener" title="std.text.char_indices on GitHub">std/text/utf8.blood ↗</a></div>

```blood sig
pub fn std.text.char_indices(s: view str) -> std.text.CharIndices
```

Each `(byte_offset, scalar)` pair of `s` in order, without copying or allocating. Borrows `s`
as `view str` like [`std.text.chars`](std-text.html#std-text-chars), so `s` stays readable and must outlive the cursor (and
must begin on a UTF-8 boundary when coerced from `str`). Each offset is the UTF-8 byte boundary
where that scalar starts.

<div class="ref-item" id="std-text-chars"><a class="ref-name" href="#std-text-chars">std.text.chars</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/utf8.blood#L293" target="_blank" rel="noopener" title="std.text.chars on GitHub">std/text/utf8.blood ↗</a></div>

```blood sig
pub fn std.text.chars(s: view str) -> std.text.Chars
```

The scalars of `s`, in order, one decode a step: `for c: u32 in s.chars() { .. }` walks them
without copying `s`, yielding [`std.text.char_count`](std-text.html#std-text-char_count) scalars. Matches [`std.text.words_views`](std-text.html#std-text-words_views)
by borrowing `s` as `view str`, so `s` stays readable and must outlive the cursor (and must
begin on a UTF-8 boundary when coerced from `str`). Its items are `std.text.Char`, but a `for`
binder has to name the base: naming the refined type needs a proof walking an `std.Iter` can't
make yet, so each step rebuilds it with `Char(c)`.

<div class="ref-item" id="std-text-clear"><a class="ref-name" href="#std-text-clear">std.text.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L51" target="_blank" rel="noopener" title="std.text.clear on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.clear(mut s: str)
```

Empties `s`, keeping a heap string's block: the same data pointer and capacity, with no
allocation and no free, so repeated build-and-clear loops do not regrow from zero on every
cycle. A static, inline or empty string, which owns no block, becomes `""`. The old bytes stay
in the block, so erase a secret with [`std.text.zeroize`](std-text.html#std-text-zeroize).

<div class="ref-item" id="std-text-cmp"><a class="ref-name" href="#std-text-cmp">std.text.cmp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L531" target="_blank" rel="noopener" title="std.text.cmp on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.cmp(a: str, b: str) -> Ordering
```

Byte order, which is code point order for UTF-8: `cmp("Z", "a")` is `Less` and a prefix sorts
first. Zero heap allocs, and every load is pure, so a `par_map` worker may call it.

Two overlapping word windows decide lengths up to 16 bytes (eight at 0 and `len - 8` for
8..=16, four at 0 and `len - 4` for 4..=7, and left-to-right bytes for 1..=3). Longer strings
tail-call `cmp_long`. No `@budget` on this entry so the tail call stays heap-deadline-free
(matching `Hash`/`Eq for str` in `std/num.blood`); `cmp_long` carries
`@budget(max_heap_allocs: 0)` (proven heap-clean, zero TLS ops) and `std/text_tests.blood`
checks `cmp` under a zero-heap budget.

<div class="ref-item" id="std-text-column_widths"><a class="ref-name" href="#std-text-column_widths">std.text.column_widths</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/ops.blood#L396" target="_blank" rel="noopener" title="std.text.column_widths on GitHub">std/text/ops.blood ↗</a></div>

```blood sig
pub fn std.text.column_widths(rows: Vec<Vec<str>>) -> Vec<u64>
```

The widest cell of each column over `rows`, in scalars: the `widths` `push_row` takes.

<div class="ref-item" id="std-text-concat"><a class="ref-name" href="#std-text-concat">std.text.concat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L35" target="_blank" rel="noopener" title="std.text.concat on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.concat(a: str, b: str) -> str = @intrinsic("str_concat")
```

<div class="ref-item" id="std-text-contains"><a class="ref-name" href="#std-text-contains">std.text.contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L378" target="_blank" rel="noopener" title="std.text.contains on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.contains(s: str, needle: str) -> bool
```

<div class="ref-item" id="std-text-count"><a class="ref-name" href="#std-text-count">std.text.count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L425" target="_blank" rel="noopener" title="std.text.count on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.count(s: str, needle: str) -> u64
```

Non-overlapping occurrences of `needle` in `s`, left to right (`count("aaa", "aa")` is 1).
An empty `needle` gives 0, matching `split` and `replace`.

<div class="ref-item" id="std-text-damerau_levenshtein"><a class="ref-name" href="#std-text-damerau_levenshtein">std.text.damerau_levenshtein</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L1504" target="_blank" rel="noopener" title="std.text.damerau_levenshtein on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.damerau_levenshtein(a: str, b: str, cap: u64) -> Option<u64>
```

Damerau-Levenshtein distance under optimal string alignment: the fewest insertions, deletions,
substitutions and adjacent transpositions that turn `a` into `b`, or `.None` when that
distance is above `cap` (every caller ranks suggestions, so a distance past the budget is a
"not close" answer rather than a number). `--depht` is one slip from `--depth`, where plain
Levenshtein charges two.

Bytes are compared, not scalars: names and flags are ASCII in practice, and a ranking caller
never needs grapheme-aware cost. `cap <= 1` runs in linear time with zero heap allocations;
larger caps run banded optimal-string-alignment DP over `|i - j| <= cap` in
`O(a.len * min(cap, b.len))` time and `O(b.len)` memory, exiting early once a row exceeds `cap`.

<div class="ref-item" id="std-text-decimal_len"><a class="ref-name" href="#std-text-decimal_len">std.text.decimal_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/fmt.blood#L97" target="_blank" rel="noopener" title="std.text.decimal_len on GitHub">std/text/fmt.blood ↗</a></div>

```blood sig
pub fn std.text.decimal_len(x: u64) -> u64
```

The number of decimal digits of `x`, including one for zero.

<div class="ref-item" id="std-text-decode_char"><a class="ref-name" href="#std-text-decode_char">std.text.decode_char</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/utf8.blood#L243" target="_blank" rel="noopener" title="std.text.decode_char on GitHub">std/text/utf8.blood ↗</a></div>

```blood sig
pub fn std.text.decode_char(s: str, at: u64) -> std.text.Decoded requires at < s.len && s.is_char_boundary(at)
```

Reads the character at byte `at`: `c` is its code point and `len` its length in bytes, so the
next one starts at `at + len`.

<div class="ref-item" id="std-text-decode_char_bounded"><a class="ref-name" href="#std-text-decode_char_bounded">std.text.decode_char_bounded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/utf8.blood#L252" target="_blank" rel="noopener" title="std.text.decode_char_bounded on GitHub">std/text/utf8.blood ↗</a></div>

```blood sig
pub fn std.text.decode_char_bounded(s: str, at: u64, limit: u64) -> std.text.Decoded
```

Like [`std.text.decode_char`](std-text.html#std-text-decode_char), but stops strictly at byte `limit` (clamped to `s.len`),
never reading bytes at or past `limit`, and decodes stray continuation bytes or truncated
trailing sequences lossily without trapping. Returns `len == 0` (`U+FFFD`) when `at >= limit`.

<div class="ref-item" id="std-text-ends_with"><a class="ref-name" href="#std-text-ends_with">std.text.ends_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L395" target="_blank" rel="noopener" title="std.text.ends_with on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.ends_with(s: str, suffix: str) -> bool
```

<div class="ref-item" id="std-text-eq_ignore_ascii_case"><a class="ref-name" href="#std-text-eq_ignore_ascii_case">std.text.eq_ignore_ascii_case</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/case.blood#L214" target="_blank" rel="noopener" title="std.text.eq_ignore_ascii_case on GitHub">std/text/case.blood ↗</a></div>

```blood sig
pub fn std.text.eq_ignore_ascii_case(a: str, b: str) -> bool
```

<div class="ref-item" id="std-text-find"><a class="ref-name" href="#std-text-find">std.text.find</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L289" target="_blank" rel="noopener" title="std.text.find on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.find(s: str, needle: str) -> u64 fails { NotFound }
```

<div class="ref-item" id="std-text-find_byte_from"><a class="ref-name" href="#std-text-find_byte_from">std.text.find_byte_from</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L653" target="_blank" rel="noopener" title="std.text.find_byte_from on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.find_byte_from(s: str, from: u64, pred: |u8| -> bool) -> Option<u64>
```

First byte offset at or after `from` where `pred` holds, or `None`. Walks UTF-8 bytes, not
Unicode scalars.

<div class="ref-item" id="std-text-find_byte_in"><a class="ref-name" href="#std-text-find_byte_in">std.text.find_byte_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/ops.blood#L22" target="_blank" rel="noopener" title="std.text.find_byte_in on GitHub">std/text/ops.blood ↗</a></div>

```blood sig
pub fn std.text.find_byte_in(s: str, from: u64, to: u64, c: u8) -> u64 requires from <= to && to <= s.len ensures
```

The offset of the first `c` in `s[from..to]`, or `to` when there is none: [`std.bytes.find_byte`](std-bytes.html#std-bytes-find_byte)
over the same bytes, so `str` and `[u8]` share one 64-byte vector search.

<div class="ref-item" id="std-text-find_fold_from"><a class="ref-name" href="#std-text-find_fold_from">std.text.find_fold_from</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/case.blood#L640" target="_blank" rel="noopener" title="std.text.find_fold_from on GitHub">std/text/case.blood ↗</a></div>

```blood sig
pub fn std.text.find_fold_from(s: str, needle: str, from: u64) -> u64 fails { NotFound }
```

The offset of the first `needle` in `s` at or after byte `from`, ignoring ASCII case.

<div class="ref-item" id="std-text-find_from"><a class="ref-name" href="#std-text-find_from">std.text.find_from</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L281" target="_blank" rel="noopener" title="std.text.find_from on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.find_from(s: str, needle: str, from: u64) -> u64 fails { NotFound }
```

The offset of the first `needle` in `s` at or after byte `from`. Every needle, not just the
one-byte line, field and byte split, is found by `find_sub_in`: its first byte goes eight
bytes a step (`find_byte_in`), where the old loop made one `matches_at` call a byte.

<div class="ref-item" id="std-text-find_sub_in"><a class="ref-name" href="#std-text-find_sub_in">std.text.find_sub_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/ops.blood#L35" target="_blank" rel="noopener" title="std.text.find_sub_in on GitHub">std/text/ops.blood ↗</a></div>

```blood sig
pub fn std.text.find_sub_in(s: str, from: u64, to: u64, needle: str) -> Option<u64> requires from <= to && to <= s.len
```

The offset of the first `needle` inside `s[from..to]`, or `std.Option.None` when it does not fit
or does not occur: [`std.bytes.find`](std-bytes.html#std-bytes-find) over the same bytes, which scans for the needle's two
rarest bytes at their distance apart (`BYTE_RANK`) and compares the whole needle only there. An
empty `needle` is found at `from`.

<div class="ref-item" id="std-text-floor_char_boundary"><a class="ref-name" href="#std-text-floor_char_boundary">std.text.floor_char_boundary</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/utf8.blood#L41" target="_blank" rel="noopener" title="std.text.floor_char_boundary on GitHub">std/text/utf8.blood ↗</a></div>

```blood sig
pub fn std.text.floor_char_boundary(s: str, at: u64) -> u64
```

The largest byte offset at or before `at` that starts a scalar, or `s.len` when `at` is past
the end: `"€x".floor_char_boundary(2)` is 0 and `(3)` is 3, so
`s[0..s.floor_char_boundary(at)]` is valid UTF-8 for every `at`.

<div class="ref-item" id="std-text-fmt_f32_fixed"><a class="ref-name" href="#std-text-fmt_f32_fixed">std.text.fmt_f32_fixed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/float.blood#L601" target="_blank" rel="noopener" title="std.text.fmt_f32_fixed on GitHub">std/text/float.blood ↗</a></div>

```blood sig
pub fn std.text.fmt_f32_fixed(x: f32, decimals: u64) -> str
```

`x` as an owned `str` at `f32` width with exactly `decimals` digits after the point: the
`f32` value is widened to `f64` exactly first, so `fmt_f32_fixed(0.1f32, 3)` is `0.100` (the
`f32`'s true value) and the rounding is [`std.text.fmt_f64_fixed`](std-text.html#std-text-fmt_f64_fixed)'s. `decimals` above 18 is
clamped to 18.

<div class="ref-item" id="std-text-fmt_f32_fixed_ties_even"><a class="ref-name" href="#std-text-fmt_f32_fixed_ties_even">std.text.fmt_f32_fixed_ties_even</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/float.blood#L621" target="_blank" rel="noopener" title="std.text.fmt_f32_fixed_ties_even on GitHub">std/text/float.blood ↗</a></div>

```blood sig
pub fn std.text.fmt_f32_fixed_ties_even(x: f32, decimals: u64) -> str
```

`x` as an owned `str` at `f32` width with exactly `decimals` digits after the point, rounding
ties to even: the `f32` value is widened to `f64` exactly first, and the rounding is
[`std.text.fmt_f64_fixed_ties_even`](std-text.html#std-text-fmt_f64_fixed_ties_even)'s. `decimals` above 18 is clamped to 18.

<div class="ref-item" id="std-text-fmt_f32_sci"><a class="ref-name" href="#std-text-fmt_f32_sci">std.text.fmt_f32_sci</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/float.blood#L642" target="_blank" rel="noopener" title="std.text.fmt_f32_sci on GitHub">std/text/float.blood ↗</a></div>

```blood sig
pub fn std.text.fmt_f32_sci(x: f32, decimals: u64) -> str
```

`x` as an owned `str` at `f32` width in scientific notation `d.ddde±dd`: the `f32` value is
widened to `f64` exactly first, so `fmt_f32_sci(0.1f32, 2)` is `1.00e-01` (and at `10`
decimals `1.0000000149e-01`, the `f32`'s true value) and the rounding is
[`std.text.fmt_f64_sci`](std-text.html#std-text-fmt_f64_sci)'s. `decimals` above 18 is clamped to 18.

<div class="ref-item" id="std-text-fmt_f64_fixed"><a class="ref-name" href="#std-text-fmt_f64_fixed">std.text.fmt_f64_fixed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/float.blood#L591" target="_blank" rel="noopener" title="std.text.fmt_f64_fixed on GitHub">std/text/float.blood ↗</a></div>

```blood sig
pub fn std.text.fmt_f64_fixed(x: f64, decimals: u64) -> str
```

`x` as an owned `str` with exactly `decimals` digits after the point (no point and no digits
when 0), the rounding half away from zero: `fmt_f64_fixed(2.0 / 3.0, 2)` is `0.67`, `-0.0`
keeps its sign, and NaN and the infinities print `NaN`, `inf` and `-inf`. `decimals` above 18
is clamped to 18.

<div class="ref-item" id="std-text-fmt_f64_fixed_ties_even"><a class="ref-name" href="#std-text-fmt_f64_fixed_ties_even">std.text.fmt_f64_fixed_ties_even</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/float.blood#L612" target="_blank" rel="noopener" title="std.text.fmt_f64_fixed_ties_even on GitHub">std/text/float.blood ↗</a></div>

```blood sig
pub fn std.text.fmt_f64_fixed_ties_even(x: f64, decimals: u64) -> str
```

`x` as an owned `str` with exactly `decimals` digits after the point (no point and no digits
when 0), rounding its exact binary64 value with ties to even: `fmt_f64_fixed_ties_even(12.25, 1)`
is `12.2`, `fmt_f64_fixed_ties_even(12.75, 1)` is `12.8`, `-0.0` (and `-0.5` at `0` decimals)
keeps its sign, and NaN and the infinities print `NaN`, `inf` and `-inf`. `decimals` above 18
is clamped to 18.

<div class="ref-item" id="std-text-fmt_f64_sci"><a class="ref-name" href="#std-text-fmt_f64_sci">std.text.fmt_f64_sci</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/float.blood#L632" target="_blank" rel="noopener" title="std.text.fmt_f64_sci on GitHub">std/text/float.blood ↗</a></div>

```blood sig
pub fn std.text.fmt_f64_sci(x: f64, decimals: u64) -> str
```

`x` as an owned `str` in scientific notation `d.ddde±dd` (no decimal point when 0; lowercase
`e`, explicit `+` or `-` exponent sign, and at least two zero-padded exponent digits),
rounding its exact value half away from zero: `fmt_f64_sci(2.0 / 3.0, 2)` is `6.67e-01`,
`-0.0` keeps its sign (`-0.00e+00`), and NaN and infinities print `NaN`, `inf` and `-inf`.
`decimals` above 18 is clamped to 18.

<div class="ref-item" id="std-text-fmt_hex_u64"><a class="ref-name" href="#std-text-fmt_hex_u64">std.text.fmt_hex_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/ops.blood#L361" target="_blank" rel="noopener" title="std.text.fmt_hex_u64 on GitHub">std/text/ops.blood ↗</a></div>

```blood sig
pub fn std.text.fmt_hex_u64(x: u64, width: u64) -> str
```

`x` in lowercase hexadecimal, zero-filled to at least `width` digits, as an owned `str`:
`fmt_hex_u64(31, 4)` is `"001f"`.

<div class="ref-item" id="std-text-fmt_hex_u64_upper"><a class="ref-name" href="#std-text-fmt_hex_u64_upper">std.text.fmt_hex_u64_upper</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/ops.blood#L369" target="_blank" rel="noopener" title="std.text.fmt_hex_u64_upper on GitHub">std/text/ops.blood ↗</a></div>

```blood sig
pub fn std.text.fmt_hex_u64_upper(x: u64, width: u64) -> str
```

`x` in uppercase hexadecimal, zero-filled to at least `width` digits, as an owned `str`:
`fmt_hex_u64_upper(31, 4)` is `"001F"`.

<div class="ref-item" id="std-text-fmt_quoted"><a class="ref-name" href="#std-text-fmt_quoted">std.text.fmt_quoted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/fmt.blood#L852" target="_blank" rel="noopener" title="std.text.fmt_quoted on GitHub">std/text/fmt.blood ↗</a></div>

```blood sig
pub fn std.text.fmt_quoted(x: str) -> str
```

`x` wrapped in double quotes and escaped as [`std.text.push_quoted`](std-text.html#std-text-push_quoted) writes it, as an owned `str`.

<div class="ref-item" id="std-text-from_hex"><a class="ref-name" href="#std-text-from_hex">std.text.from_hex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/bytes.blood#L45" target="_blank" rel="noopener" title="std.text.from_hex on GitHub">std/text/bytes.blood ↗</a></div>

```blood sig
pub fn std.text.from_hex(s: str) -> Vec<u8> fails { std.Malformed }
```

The bytes `s` spells as hex, either letter case, or `Malformed { at }` at the first byte
that is not a hex digit; an odd length fails at `s.len`.

<div class="ref-item" id="std-text-from_scalar"><a class="ref-name" href="#std-text-from_scalar">std.text.from_scalar</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L63" target="_blank" rel="noopener" title="std.text.from_scalar on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.from_scalar(c: u32) -> str = @intrinsic("str_from_char")
```

The UTF-8 encoding of the scalar `c`; a surrogate or a value past U+10FFFF gives U+FFFD.
`push_char` takes a `Char`, which can't be either; `push_scalar` appends a `u32` directly
with the same replacement.

<div class="ref-item" id="std-text-from_utf8"><a class="ref-name" href="#std-text-from_utf8">std.text.from_utf8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/bytes.blood#L33" target="_blank" rel="noopener" title="std.text.from_utf8 on GitHub">std/text/bytes.blood ↗</a></div>

```blood sig
pub fn std.text.from_utf8(bs: Vec<u8>) -> str fails { std.Malformed }
```

`bs` as text, or `Malformed { at }` at the first byte that is not valid UTF-8. The result
owns its bytes, so later writes to `bs` leave it unchanged.

<div class="ref-item" id="std-text-from_utf8_lossy"><a class="ref-name" href="#std-text-from_utf8_lossy">std.text.from_utf8_lossy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L1314" target="_blank" rel="noopener" title="std.text.from_utf8_lossy on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.from_utf8_lossy(bytes: [u8]) -> str
```

Decodes raw bytes as UTF-8, replacing each maximal ill-formed subsequence (Unicode Standard
§3.9 Table 3-7) with `U+FFFD`. Valid UTF-8 takes the SIMD validation fast path and copies
directly into an owned `str`; invalid inputs bulk-copy the validated prefix and step the
remainder through `std.bytes.utf8_step`.
Callers that already own a [`std.bytes.Bytes`](std-bytes.html#std-bytes-Bytes) buffer can use
[`std.bytes.Bytes.into_str_lossy`](std-bytes.html#std-bytes-Bytes-into_str_lossy) to transfer its backing storage without copying when valid.

<div class="ref-item" id="std-text-from_utf8_slice"><a class="ref-name" href="#std-text-from_utf8_slice">std.text.from_utf8_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L1304" target="_blank" rel="noopener" title="std.text.from_utf8_slice on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.from_utf8_slice(bytes: [u8]) -> str fails { std.Malformed }
```

Decodes a borrowed UTF-8 byte slice into a fresh owned `str`, or fails with
`std.Malformed { at }` at the first invalid byte. The slice companion to
[`std.text.from_utf8`](std-text.html#std-text-from_utf8) (which takes `std.Vec<u8>`) and strict counterpart to
[`std.text.from_utf8_lossy`](std-text.html#std-text-from_utf8_lossy).

<div class="ref-item" id="std-text-from_windows_1252"><a class="ref-name" href="#std-text-from_windows_1252">std.text.from_windows_1252</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L1431" target="_blank" rel="noopener" title="std.text.from_windows_1252 on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.from_windows_1252(bytes: [u8]) -> str
```

Decodes raw bytes as Windows-1252 (WHATWG Encoding Standard) into a fresh owned `str`.

Bytes `0x00..=0x7F` and `0xA0..=0xFF` map to `U+0000..=U+007F` and `U+00A0..=U+00FF`. Bytes
`0x80..=0x9F` use the WHATWG Windows-1252 mapping, where the five unassigned C1 bytes (`0x81`,
`0x8D`, `0x8F`, `0x90`, `0x9D`) map to the C1 control scalars `U+0081`, `U+008D`, `U+008F`,
`U+0090`, and `U+009D` (infallible, matching browsers and `encoding_rs`). Callers requiring
strict rejection of those five bytes should inspect the input before calling.

Pure and `const`-evaluable. Empty input returns `""`; pure-ASCII input takes the
[`std.bytes.find_non_ascii`](std-bytes.html#std-bytes-find_non_ascii) fast path and copies once; outputs up to 23 UTF-8 bytes stay
inline with no heap allocation; longer outputs allocate one exact-sized buffer.

<div class="ref-item" id="std-text-get_view"><a class="ref-name" href="#std-text-get_view">std.text.get_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/utf8.blood#L30" target="_blank" rel="noopener" title="std.text.get_view on GitHub">std/text/utf8.blood ↗</a></div>

```blood sig
pub fn std.text.get_view(s: str, from: u64, to: u64) -> Option<view str>
```

Borrows the half-open byte range `from..to` of `s` as a zero-copy `view str`, or `.None` when
`from > to`, `to > s.len()`, or either edge falls inside a UTF-8 scalar. The trapping
counterpart is `s[from..to]`.

<div class="ref-item" id="std-text-i64_len"><a class="ref-name" href="#std-text-i64_len">std.text.i64_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/fmt.blood#L505" target="_blank" rel="noopener" title="std.text.i64_len on GitHub">std/text/fmt.blood ↗</a></div>

```blood sig
pub fn std.text.i64_len(x: i64) -> u64
```

The bytes `write_i64` writes: the magnitude's digits, one more for the sign.

<div class="ref-item" id="std-text-into_bytes"><a class="ref-name" href="#std-text-into_bytes">std.text.into_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/bytes.blood#L18" target="_blank" rel="noopener" title="std.text.into_bytes on GitHub">std/text/bytes.blood ↗</a></div>

```blood sig
pub fn std.text.into_bytes(move s: str) -> std.bytes.Bytes
```

Consumes `s` and returns its UTF-8 bytes as an owned [`std.bytes.Bytes`](std-bytes.html#std-bytes-Bytes), the inverse of
[`std.bytes.Bytes.into_str`](std-bytes.html#std-bytes-Bytes-into_str).

An empty string returns `Bytes.new()` and drops any reserved block. A non-empty heap-owned
string transfers its backing buffer without copying or allocating, wrapped via
[`std.bytes.Bytes.from_vec`](std-bytes.html#std-bytes-Bytes-from_vec) (so `cap()` reports `len()` while the underlying block retains its
full allocation capacity, preserved by `into_vec()` and wiped by `zeroize()`). Inline, static,
and borrowed strings copy `0..s.len()` into a fresh buffer without modifying or freeing the
source.

<div class="ref-item" id="std-text-is_ascii"><a class="ref-name" href="#std-text-is_ascii">std.text.is_ascii</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/utf8.blood#L16" target="_blank" rel="noopener" title="std.text.is_ascii on GitHub">std/text/utf8.blood ↗</a></div>

```blood sig
pub fn std.text.is_ascii(s: str) -> bool
```

Whether every byte of `s` is ASCII (under 128), without allocating or copying.
Delegates to [`std.bytes.is_ascii`](std-bytes.html#std-bytes-is_ascii).

<div class="ref-item" id="std-text-is_ascii_alnum"><a class="ref-name" href="#std-text-is_ascii_alnum">std.text.is_ascii_alnum</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/case.blood#L32" target="_blank" rel="noopener" title="std.text.is_ascii_alnum on GitHub">std/text/case.blood ↗</a></div>

```blood sig
pub fn std.text.is_ascii_alnum(b: u8) -> bool
```

<div class="ref-item" id="std-text-is_ascii_alpha"><a class="ref-name" href="#std-text-is_ascii_alpha">std.text.is_ascii_alpha</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/case.blood#L27" target="_blank" rel="noopener" title="std.text.is_ascii_alpha on GitHub">std/text/case.blood ↗</a></div>

```blood sig
pub fn std.text.is_ascii_alpha(b: u8) -> bool
```

<div class="ref-item" id="std-text-is_ascii_digit"><a class="ref-name" href="#std-text-is_ascii_digit">std.text.is_ascii_digit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/case.blood#L12" target="_blank" rel="noopener" title="std.text.is_ascii_digit on GitHub">std/text/case.blood ↗</a></div>

```blood sig
pub fn std.text.is_ascii_digit(b: u8) -> bool
```

<div class="ref-item" id="std-text-is_ascii_hexdigit"><a class="ref-name" href="#std-text-is_ascii_hexdigit">std.text.is_ascii_hexdigit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/case.blood#L39" target="_blank" rel="noopener" title="std.text.is_ascii_hexdigit on GitHub">std/text/case.blood ↗</a></div>

```blood sig
pub fn std.text.is_ascii_hexdigit(b: u8) -> bool
```

ASCII hexadecimal digit (`'0'..'9'`, `'a'..'f'`, or `'A'..'F'`).

<div class="ref-item" id="std-text-is_ascii_lower"><a class="ref-name" href="#std-text-is_ascii_lower">std.text.is_ascii_lower</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/case.blood#L22" target="_blank" rel="noopener" title="std.text.is_ascii_lower on GitHub">std/text/case.blood ↗</a></div>

```blood sig
pub fn std.text.is_ascii_lower(b: u8) -> bool
```

<div class="ref-item" id="std-text-is_ascii_space"><a class="ref-name" href="#std-text-is_ascii_space">std.text.is_ascii_space</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/case.blood#L7" target="_blank" rel="noopener" title="std.text.is_ascii_space on GitHub">std/text/case.blood ↗</a></div>

```blood sig
pub fn std.text.is_ascii_space(b: u8) -> bool
```

Space, tab, line feed, form feed or carriage return, as Rust's `u8.is_ascii_whitespace`.

<div class="ref-item" id="std-text-is_ascii_upper"><a class="ref-name" href="#std-text-is_ascii_upper">std.text.is_ascii_upper</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/case.blood#L17" target="_blank" rel="noopener" title="std.text.is_ascii_upper on GitHub">std/text/case.blood ↗</a></div>

```blood sig
pub fn std.text.is_ascii_upper(b: u8) -> bool
```

<div class="ref-item" id="std-text-is_char_boundary"><a class="ref-name" href="#std-text-is_char_boundary">std.text.is_char_boundary</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/utf8.blood#L22" target="_blank" rel="noopener" title="std.text.is_char_boundary on GitHub">std/text/utf8.blood ↗</a></div>

```blood sig
pub fn std.text.is_char_boundary(s: str, at: u64) -> bool
```

Whether byte `at` starts a scalar (or is the end of `s`).

<div class="ref-item" id="std-text-is_empty"><a class="ref-name" href="#std-text-is_empty">std.text.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/ops.blood#L109" target="_blank" rel="noopener" title="std.text.is_empty on GitHub">std/text/ops.blood ↗</a></div>

```blood sig
pub fn std.text.is_empty(s: str) -> bool
```

Whether `s` has no bytes.

<div class="ref-item" id="std-text-join"><a class="ref-name" href="#std-text-join">std.text.join</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/split.blood#L477" target="_blank" rel="noopener" title="std.text.join on GitHub">std/text/split.blood ↗</a></div>

```blood sig
pub fn std.text.join(parts: Vec<str>, sep: str) -> str
```

`parts` with `sep` between each two: `join(split(s, sep), sep)` is `s`. `0` parts return
`""`; `1` part returns a clone directly. An attempted single-pass 64-byte stack scratch fast
path handles `sep.len == 1 && n <= 64` when `parts[0].len <= 56`, and `else if sep.len <= 8
&& n <= 64` when `parts[0].len <= 64`, returning inline SSO with zero heap allocations for
`<= 23` bytes or one heap `buf<u8>` adopted directly as the `str` by `join_fast_finish`
whenever the result fits within 64 bytes. Joins that skip or overflow either fast path
delegate to `join_slow`, which computes the exact checked length once, returns `""` when
`total == 0`, assembles on a 24-byte stack array (SSO) when `total <= 23`, or fills one
`buf<u8>` when `total > 23` using 8-byte word stores for eligible short writes while
`pos <= total - 8` and `copy_bytes_range` for wider or tail writes.

<div class="ref-item" id="std-text-len"><a class="ref-name" href="#std-text-len">std.text.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L33" target="_blank" rel="noopener" title="std.text.len on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.len(s: str) -> u64 = @intrinsic("str_len")
```

The length in bytes: one `str_len` header read, with no copy and no allocation, so
`s.len()` is the `.len` field it replaces. A literal, an owned `str` and a `view str`
all reach it.

<div class="ref-item" id="std-text-lines"><a class="ref-name" href="#std-text-lines">std.text.lines</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/ops.blood#L52" target="_blank" rel="noopener" title="std.text.lines on GitHub">std/text/ops.blood ↗</a></div>

```blood sig
pub fn std.text.lines(s: str) -> Vec<str>
```

The lines of `s` as `std.bytes.next_line` reads them: split at each `\n`, with one `\r` before
a line's end dropped, and no empty line after a final `\n` (`lines("a\r\nb\r")` is
`["a", "b"]`, `lines("")` is `[]`).

<div class="ref-item" id="std-text-lines_views"><a class="ref-name" href="#std-text-lines_views">std.text.lines_views</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/split.blood#L199" target="_blank" rel="noopener" title="std.text.lines_views on GitHub">std/text/split.blood ↗</a></div>

```blood sig
pub fn std.text.lines_views(s: str) -> Vec<view str>
```

The lines of `s` as [`std.text.lines`](std-text.html#std-text-lines) reads them — split at each `\n`, one `\r`
before a line's end dropped, no empty line after a final `\n` — as zero-copy
`view str` slices. The vector's spine grows with the lines; no line copies a byte.

<div class="ref-item" id="std-text-lower"><a class="ref-name" href="#std-text-lower">std.text.lower</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/case.blood#L547" target="_blank" rel="noopener" title="std.text.lower on GitHub">std/text/case.blood ↗</a></div>

```blood sig
pub fn std.text.lower(s: str) -> str
```

`s` with every scalar in its simple lowercase form ([`std.text.lower_char`](std-unicode.html#std-text-lower_char)): `"ÄBC"` is
`"äbc"` and `"Σ"` is `"σ"`. The mapping is one scalar to one, from UnicodeData.txt, so the
byte length can change (`İ` is two bytes, `i` is one) and Unicode's full mapping is not
applied: `İ` lowercases to `i`, where full casing would give `i` plus a combining dot.

<div class="ref-item" id="std-text-matches_at"><a class="ref-name" href="#std-text-matches_at">std.text.matches_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L238" target="_blank" rel="noopener" title="std.text.matches_at on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.matches_at(s: str, at: u64, needle: str) -> bool
```

Whether `needle` occurs in `s` at byte `at`; false when it would run past the end.

The scans here are counted `for` loops, which the checker proves end, so a refined type's
law, a guard or a `const` may call them: `type Abs = str where self.starts_with("/")`.

<div class="ref-item" id="std-text-next_field"><a class="ref-name" href="#std-text-next_field">std.text.next_field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/split.blood#L12" target="_blank" rel="noopener" title="std.text.next_field on GitHub">std/text/split.blood ↗</a></div>

```blood sig
pub fn std.text.next_field(s: str, sep: str, mut at: u64) -> str fails { NotFound } requires sep.len > 0
```

The piece of `s` from byte `at` up to the next `sep` (or the end), moving `at` past that `sep`.
Fails once every piece is out, so `"a,b"` gives `"a"`, `"b"`, then fails, and `"a,"` gives
`"a"`, `""`. An owned copy: a plain `-> str` result owns its bytes.
Start with `at` at 0:

    let at: u64 = 0;
    let first: str = std.text.next_field(line, ",", mut at)?;

<div class="ref-item" id="std-text-next_word"><a class="ref-name" href="#std-text-next_word">std.text.next_word</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/split.blood#L241" target="_blank" rel="noopener" title="std.text.next_word on GitHub">std/text/split.blood ↗</a></div>

```blood sig
pub fn std.text.next_word(s: str, at: u64) -> (u64, u64)
```

The bounds `(start, end)` of the first word of `s` at or after byte `at`: a run of bytes
that are not ASCII whitespace. `start == s.len` when no word is left.

<div class="ref-item" id="std-text-parse_i64"><a class="ref-name" href="#std-text-parse_i64">std.text.parse_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L1471" target="_blank" rel="noopener" title="std.text.parse_i64 on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.parse_i64(s: str) -> i64 fails { std.Malformed, std.Overflow }
```

`s` as a whole-string decimal `i64`, with an optional leading `+` or `-`: the signed
counterpart of [`std.text.parse_u64`](std-text.html#std-text-parse_u64), strict about the whole string the same way. Fails
`Malformed { at }` at the first byte outside the number and `Overflow` past the `i64` range.

<div class="ref-item" id="std-text-parse_u64"><a class="ref-name" href="#std-text-parse_u64">std.text.parse_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L1464" target="_blank" rel="noopener" title="std.text.parse_u64 on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.parse_u64(s: str) -> u64 fails { std.Malformed, std.Overflow }
```

`s` as a whole-string decimal `u64`, with an optional leading `+`: every byte must be part
of the number, so `"80x"`, `""`, `" 80"` and `"-1"` fail rather than parse a prefix.
[`std.bytes.parse_u64`](std-bytes.html#std-bytes-parse_u64) is the cursor form that stops at the first non-digit and leaves the
rest for its caller. Fails `Malformed { at }` at the first byte outside the number (`s.len`
when it is empty) and `Overflow` past `u64.MAX`.

<div class="ref-item" id="std-text-push"><a class="ref-name" href="#std-text-push">std.text.push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L71" target="_blank" rel="noopener" title="std.text.push on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.push(mut s: str, x: str) = @intrinsic("str_push")
```

<div class="ref-item" id="std-text-push_ascii"><a class="ref-name" href="#std-text-push_ascii">std.text.push_ascii</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L106" target="_blank" rel="noopener" title="std.text.push_ascii on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.push_ascii(mut s: str, c: std.text.Ascii)
```

<div class="ref-item" id="std-text-push_bool"><a class="ref-name" href="#std-text-push_bool">std.text.push_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L112" target="_blank" rel="noopener" title="std.text.push_bool on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.push_bool(mut s: str, x: bool)
```

Appends `"true"` or `"false"`, matching `std.Show` for `bool`, with no allocation.

<div class="ref-item" id="std-text-push_byte"><a class="ref-name" href="#std-text-push_byte">std.text.push_byte</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L79" target="_blank" rel="noopener" title="std.text.push_byte on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.push_byte(mut s: str, b: u8) requires b < 128
```

Appends the one ASCII byte `b` with no heap block, Arena frame, or temporary drop: slices a
1-byte `view str` from the static 128-byte ASCII literal and passes it to [`std.text.push`](std-text.html#std-text-push), so
LLVM folds every bounds and UTF-8 boundary check away while the BIR VM runs the same pure code.
A byte at or past 128 is one byte of a multi-byte scalar and no prefix of one is a string, so
the check refuses it on both hosts; append a Unicode scalar with [`std.text.push_char`](std-text.html#std-text-push_char) instead.

<div class="ref-item" id="std-text-push_char"><a class="ref-name" href="#std-text-push_char">std.text.push_char</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L86" target="_blank" rel="noopener" title="std.text.push_char on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.push_char(mut s: str, c: std.text.Char)
```

<div class="ref-item" id="std-text-push_f32"><a class="ref-name" href="#std-text-push_f32">std.text.push_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/float.blood#L393" target="_blank" rel="noopener" title="std.text.push_f32 on GitHub">std/text/float.blood ↗</a></div>

```blood sig
pub fn std.text.push_f32(mut s: str, x: f32, decimals: u8) requires decimals <= 18
```

Appends `x` at `f32` width with exactly `decimals` digits after the point. Every `f32` is an
exact `f64`, so this is [`std.text.push_f64`](std-text.html#std-text-push_f64) on the widened value: the same rounding, sign,
`-0.0`, NaN and infinity forms, bit for bit.

<div class="ref-item" id="std-text-push_f32_sci"><a class="ref-name" href="#std-text-push_f32_sci">std.text.push_f32_sci</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/float.blood#L576" target="_blank" rel="noopener" title="std.text.push_f32_sci on GitHub">std/text/float.blood ↗</a></div>

```blood sig
pub fn std.text.push_f32_sci(mut s: str, x: f32, decimals: u8) requires decimals <= 18
```

Appends `x` at `f32` width in scientific notation `d.ddde±dd`. Every `f32` is an exact `f64`,
so this is [`std.text.push_f64_sci`](std-text.html#std-text-push_f64_sci) on the widened value: the same rounding, sign, `-0.0`,
NaN and infinity forms, bit for bit.

<div class="ref-item" id="std-text-push_f32_shortest"><a class="ref-name" href="#std-text-push_f32_shortest">std.text.push_f32_shortest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/float.blood#L669" target="_blank" rel="noopener" title="std.text.push_f32_shortest on GitHub">std/text/float.blood ↗</a></div>

```blood sig
pub fn std.text.push_f32_shortest(mut s: str, x: f32)
```

Appends the shortest decimal that reads back as exactly `x` as an `f32` (one correct
rounding), and of those the nearest, laid out as [`std.text.push_f64_shortest`](std-text.html#std-text-push_f64_shortest) lays out an
`f64`: `0.1`, not the `0.10000000149011612` its `f64` widening shows. The digits are
`zmij32_decimal`'s, so no candidate is ever formatted and parsed back.

<div class="ref-item" id="std-text-push_f32_ties_even"><a class="ref-name" href="#std-text-push_f32_ties_even">std.text.push_f32_ties_even</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/float.blood#L400" target="_blank" rel="noopener" title="std.text.push_f32_ties_even on GitHub">std/text/float.blood ↗</a></div>

```blood sig
pub fn std.text.push_f32_ties_even(mut s: str, x: f32, decimals: u8) requires decimals <= 18
```

Appends `x` at `f32` width with exactly `decimals` digits after the point, rounding ties to
even. Every `f32` is an exact `f64`, so this is [`std.text.push_f64_ties_even`](std-text.html#std-text-push_f64_ties_even) on the widened
value: the same rounding, sign, `-0.0`, NaN and infinity forms, bit for bit.

<div class="ref-item" id="std-text-push_f64"><a class="ref-name" href="#std-text-push_f64">std.text.push_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/float.blood#L367" target="_blank" rel="noopener" title="std.text.push_f64 on GitHub">std/text/float.blood ↗</a></div>

```blood sig
pub fn std.text.push_f64(mut s: str, x: f64, decimals: u8) requires decimals <= 18
```

Appends `x` with exactly `decimals` digits after the point (none and no point when 0),
rounding its exact value half away from zero: `push_f64(mut s, 2.0 / 3.0, 2)` appends
`0.67`, and `1e300` all 301 digits. NaN appends `NaN` and infinities `inf` or `-inf`.

<div class="ref-item" id="std-text-push_f64_sci"><a class="ref-name" href="#std-text-push_f64_sci">std.text.push_f64_sci</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/float.blood#L531" target="_blank" rel="noopener" title="std.text.push_f64_sci on GitHub">std/text/float.blood ↗</a></div>

```blood sig
pub fn std.text.push_f64_sci(mut s: str, x: f64, decimals: u8) requires decimals <= 18
```

Appends `x` in scientific notation `d.ddde±dd` (no decimal point when `decimals` is 0;
lowercase `e`, explicit `+` or `-` exponent sign, and at least two zero-padded exponent
digits), matching C `%.Ne` (in the standard `"C"` locale), Python `f"{x:.Ne}"`, and Go `'e'`
in notation and layout only. Requires `decimals <= 18` and rounds `x`'s exact binary64 value
half away from zero (matching [`std.text.push_f64`](std-text.html#std-text-push_f64)), where Python, Go, and C under default
IEEE-754 rounding round ties to even (C rounding mode and non-finite spelling can vary by
environment/implementation): `push_f64_sci(mut s, 2.5, 0)` appends `3e+00` (the default
ties-to-even formatters give `2e+00`), `push_f64_sci(mut s, 1234.5, 2)` appends `1.23e+03`,
`9.5` with `0` appends `1e+01`, `0.0` with `2` appends `0.00e+00`, and `-0.0` with `2` keeps
its sign (`-0.00e+00`). NaN and infinities append `NaN`, `inf`, or `-inf` (unlike Python `nan`,
typical C `nan`, or Go `+Inf`).

<div class="ref-item" id="std-text-push_f64_shortest"><a class="ref-name" href="#std-text-push_f64_shortest">std.text.push_f64_shortest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/float.blood#L652" target="_blank" rel="noopener" title="std.text.push_f64_shortest on GitHub">std/text/float.blood ↗</a></div>

```blood sig
pub fn std.text.push_f64_shortest(mut s: str, x: f64)
```

Appends the shortest decimal that `std.num.parse_f64` reads back as exactly `x`, and of
those the nearest: `0.1`, `100.0`, `0.0001`, `1.5e-7`, `1e16`, `-0.0`. Plain while the point
is within 16 digits left or 4 zeros right of the first digit, else `d.ddde±N`; NaN appends
`NaN` and infinities `inf` or `-inf`. Every finite result is also a JSON number.

<div class="ref-item" id="std-text-push_f64_shortest_compact"><a class="ref-name" href="#std-text-push_f64_shortest_compact">std.text.push_f64_shortest_compact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/float.blood#L660" target="_blank" rel="noopener" title="std.text.push_f64_shortest_compact on GitHub">std/text/float.blood ↗</a></div>

```blood sig
pub fn std.text.push_f64_shortest_compact(mut s: str, x: f64)
```

Appends the shortest decimal that reads back as exactly `x`, like [`std.text.push_f64_shortest`](std-text.html#std-text-push_f64_shortest),
but without the trailing `.0` of an integral value: `42`, `0`, `-0`, `1000000000000000`.
Fractional and scientific spellings, `NaN`, `inf`, and `-inf` are unchanged, so `1.5e-7`
stays scientific and every finite result still parses back to `x`.

<div class="ref-item" id="std-text-push_f64_ties_even"><a class="ref-name" href="#std-text-push_f64_ties_even">std.text.push_f64_ties_even</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/float.blood#L386" target="_blank" rel="noopener" title="std.text.push_f64_ties_even on GitHub">std/text/float.blood ↗</a></div>

```blood sig
pub fn std.text.push_f64_ties_even(mut s: str, x: f64, decimals: u8) requires decimals <= 18
```

Appends `x` with exactly `decimals` digits after the point (none and no point when 0),
rounding its exact binary64 value to the nearest digit with ties to even (matching Python's
`format(x, ".nf")`): `push_f64_ties_even(mut s, 12.25, 1)` appends `12.2`, `0.125` with `2`
appends `0.12`, and `12.75` with `1` appends `12.8`. NaN appends `NaN`, infinities append
`inf` or `-inf`, and `-0.0` (as well as negative values that round to zero, such as `-0.5` at
`0` decimals) keeps its leading `-`.

<div class="ref-item" id="std-text-push_f64_trimmed"><a class="ref-name" href="#std-text-push_f64_trimmed">std.text.push_f64_trimmed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/float.blood#L376" target="_blank" rel="noopener" title="std.text.push_f64_trimmed on GitHub">std/text/float.blood ↗</a></div>

```blood sig
pub fn std.text.push_f64_trimmed(mut s: str, x: f64, decimals: u8) requires decimals <= 18
```

Appends `x` with `decimals` places after the point, then drops the trailing zeros and a point
left with nothing after it: `push_f64_trimmed(mut s, 2.5, 3)` appends `2.5` and `2.0` appends
`2`. The digits are [`std.text.push_f64`](std-text.html#std-text-push_f64)'s rounded ones, so plain fixed-point text comes out
without an exponent; NaN and the infinities hold no point and are appended whole. A negative
value that rounds to zero is `-0`.

<div class="ref-item" id="std-text-push_hex_u64"><a class="ref-name" href="#std-text-push_hex_u64">std.text.push_hex_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/ops.blood#L349" target="_blank" rel="noopener" title="std.text.push_hex_u64 on GitHub">std/text/ops.blood ↗</a></div>

```blood sig
pub fn std.text.push_hex_u64(mut s: str, x: u64, width: u64)
```

Appends `x` in lowercase hexadecimal, zero-filled to at least `width` digits:
`push_hex_u64(mut s, 31, 4)` appends `001f`. Pure-SWAR into a 16-byte stack array (0 heap allocs).

<div class="ref-item" id="std-text-push_hex_u64_upper"><a class="ref-name" href="#std-text-push_hex_u64_upper">std.text.push_hex_u64_upper</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/ops.blood#L355" target="_blank" rel="noopener" title="std.text.push_hex_u64_upper on GitHub">std/text/ops.blood ↗</a></div>

```blood sig
pub fn std.text.push_hex_u64_upper(mut s: str, x: u64, width: u64)
```

Appends `x` in uppercase hexadecimal, zero-filled to at least `width` digits:
`push_hex_u64_upper(mut s, 31, 4)` appends `001F`. Pure-SWAR into a 16-byte stack array (0 heap allocs).

<div class="ref-item" id="std-text-push_i64"><a class="ref-name" href="#std-text-push_i64">std.text.push_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/fmt.blood#L512" target="_blank" rel="noopener" title="std.text.push_i64 on GitHub">std/text/fmt.blood ↗</a></div>

```blood sig
pub fn std.text.push_i64(mut s: str, x: i64)
```

Appends `x` in decimal, with a `-` when negative, sharing [`std.text.push_u64`](std-text.html#std-text-push_u64)'s SWAR and
stack-buffered SSO paths with zero Arena or intermediate heap allocations.

<div class="ref-item" id="std-text-push_pad_end"><a class="ref-name" href="#std-text-push_pad_end">std.text.push_pad_end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/fmt.blood#L617" target="_blank" rel="noopener" title="std.text.push_pad_end on GitHub">std/text/fmt.blood ↗</a></div>

```blood sig
pub fn std.text.push_pad_end(mut s: str, x: str, width: u64, fill: std.text.Char)
```

Appends `x`, then enough `fill` that the two together are at least `width` scalars long:
`push_pad_end(mut s, "hi", 5, Char(32))` appends `hi   `.

<div class="ref-item" id="std-text-push_pad_start"><a class="ref-name" href="#std-text-push_pad_start">std.text.push_pad_start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/fmt.blood#L593" target="_blank" rel="noopener" title="std.text.push_pad_start on GitHub">std/text/fmt.blood ↗</a></div>

```blood sig
pub fn std.text.push_pad_start(mut s: str, x: str, width: u64, fill: std.text.Char)
```

Appends `x`, after enough `fill` that the two together are at least `width` scalars long:
`push_pad_start(mut s, "7", 3, Char(48))` appends `007`.

<div class="ref-item" id="std-text-push_quoted"><a class="ref-name" href="#std-text-push_quoted">std.text.push_quoted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/fmt.blood#L823" target="_blank" rel="noopener" title="std.text.push_quoted on GitHub">std/text/fmt.blood ↗</a></div>

```blood sig
pub fn std.text.push_quoted(mut s: str, x: str)
```

Appends `x` wrapped in double quotes, escaping `\`, `"`, `\n`, `\r`, `\t`, `\0`, and any other
ASCII control byte (`0x00..=0x1f`, `0x7f`) as lowercase `\xHH`. Printable ASCII and valid UTF-8
bytes `>= 0x80` pass through verbatim in contiguous runs with no temporary heap allocations.

<div class="ref-item" id="std-text-push_row"><a class="ref-name" href="#std-text-push_row">std.text.push_row</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/ops.blood#L378" target="_blank" rel="noopener" title="std.text.push_row on GitHub">std/text/ops.blood ↗</a></div>

```blood sig
pub fn std.text.push_row(mut s: str, cells: Vec<str>, widths: Vec<u64>)
```

Appends one table row: each of `cells` left-aligned to its entry in `widths`, two spaces between
columns, then a newline. The last cell is not padded, and a cell with no width is written as it
is.

<div class="ref-item" id="std-text-push_scalar"><a class="ref-name" href="#std-text-push_scalar">std.text.push_scalar</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L98" target="_blank" rel="noopener" title="std.text.push_scalar on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.push_scalar(mut s: str, c: u32)
```

Appends the UTF-8 encoding of `c` (1 to 4 bytes). A surrogate (`0xD800..=0xDFFF`) or a value
past `U+10FFFF` appends `U+FFFD`, matching [`std.text.from_scalar`](std-text.html#std-text-from_scalar) and
[`std.bytes.Bytes.push_scalar`](std-bytes.html#std-bytes-Bytes-push_scalar). ASCII values go through [`std.text.push_byte`](std-text.html#std-text-push_byte).

<div class="ref-item" id="std-text-push_u64"><a class="ref-name" href="#std-text-push_u64">std.text.push_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/fmt.blood#L152" target="_blank" rel="noopener" title="std.text.push_u64 on GitHub">std/text/fmt.blood ↗</a></div>

```blood sig
pub fn std.text.push_u64(mut s: str, x: u64)
```

Appends `x` in decimal with zero Arena or heap allocation: `< 100` slices `DEC_PAIRS_STR` at
the call site; larger values call the shared `push_u64_large`.

<div class="ref-item" id="std-text-push_u64_pad_start"><a class="ref-name" href="#std-text-push_u64_pad_start">std.text.push_u64_pad_start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/fmt.blood#L207" target="_blank" rel="noopener" title="std.text.push_u64_pad_start on GitHub">std/text/fmt.blood ↗</a></div>

```blood sig
pub fn std.text.push_u64_pad_start(mut s: str, x: u64, width: u64, fill: std.text.Char)
```

Appends `x` in decimal, left-padded with `fill` to `width` scalars:
`push_u64_pad_start(mut s, 7, 3, Char(48))` appends `007`.

<div class="ref-item" id="std-text-push_utf8"><a class="ref-name" href="#std-text-push_utf8">std.text.push_utf8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L120" target="_blank" rel="noopener" title="std.text.push_utf8 on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.push_utf8(mut s: str, bytes: [u8]) fails { std.Malformed }
```

Validates `bytes` as UTF-8 and appends them to `s`, or fails with `std.Malformed { at }` at
the first invalid byte without modifying `s`. Pure and `const`-evaluable: slices up to 46
bytes (two inline SSO chunks) append via `push_utf8_sso_chunks` with no temporary heap
string, while longer slices stage through one owned copy (matching [`std.text.from_utf8_slice`](std-text.html#std-text-from_utf8_slice)).

<div class="ref-item" id="std-text-push_windows_1252"><a class="ref-name" href="#std-text-push_windows_1252">std.text.push_windows_1252</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L1454" target="_blank" rel="noopener" title="std.text.push_windows_1252 on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.push_windows_1252(mut s: str, bytes: [u8])
```

Decodes `bytes` as Windows-1252 (WHATWG Encoding Standard) and appends the resulting UTF-8
to `s`. Uses the same total mapping as [`std.text.from_windows_1252`](std-text.html#std-text-from_windows_1252). Pure and
`const`-evaluable: outputs up to 23 UTF-8 bytes stay inline with no temporary allocation,
while longer outputs stage through one exact-sized owned copy (matching [`std.text.push_utf8`](std-text.html#std-text-push_utf8)).

<div class="ref-item" id="std-text-repeat"><a class="ref-name" href="#std-text-repeat">std.text.repeat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L1207" target="_blank" rel="noopener" title="std.text.repeat on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.repeat(s: str, n: u64) -> str
```

`s` repeated `n` times in one exact allocation, using word-broadcast fills for 1/2/4/8-byte
patterns (`total >= 8`) and O(log n) doubling copies otherwise. Pure (no `Arena`) for `par_map`.

<div class="ref-item" id="std-text-replace"><a class="ref-name" href="#std-text-replace">std.text.replace</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L1129" target="_blank" rel="noopener" title="std.text.replace on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.replace(s: str, from: str, to: str) -> str
```

`s` with every `from` replaced by `to`, left to right without overlaps
(`replace("aaa", "aa", "b")` is `"ba"`); an empty, equal, or absent `from` returns `s`
without scanning or writing a replacement buffer.

<div class="ref-item" id="std-text-replace_ascii_byte"><a class="ref-name" href="#std-text-replace_ascii_byte">std.text.replace_ascii_byte</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L1197" target="_blank" rel="noopener" title="std.text.replace_ascii_byte on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.replace_ascii_byte(s: str, from: u8, to: u8) -> str requires from < 128 && to < 128
```

`s` with every ASCII byte `from` replaced by the ASCII byte `to` and every other byte —
every non-ASCII UTF-8 byte a multi-byte scalar is made of included — copied unchanged in slice
runs: `"日本語/CAFÉ".replace_ascii_byte(47u8, 95u8)` is `"日本語_CAFÉ"`. Both bytes must be
ASCII, so this never asks [`std.text.push_byte`](std-text.html#std-text-push_byte) for a byte its `b < 128` check would refuse.

<div class="ref-item" id="std-text-reserve"><a class="ref-name" href="#std-text-reserve">std.text.reserve</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L43" target="_blank" rel="noopener" title="std.text.reserve on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.reserve(mut s: str, spare: u64)
```

Ensures `s` has room for at least `spare` more bytes without reallocating, keeping its
existing bytes unchanged (matching [`std.Vec.reserve`](std-vec.html#std-Vec-reserve) and [`std.bytes.Bytes.reserve`](std-bytes.html#std-bytes-Bytes-reserve)).
Non-heap strings whose total length stays within 23 bytes remain inline without allocating.

<div class="ref-item" id="std-text-rfind"><a class="ref-name" href="#std-text-rfind">std.text.rfind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L336" target="_blank" rel="noopener" title="std.text.rfind on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.rfind(s: str, needle: str) -> u64 fails { NotFound }
```

<div class="ref-item" id="std-text-rskip_bytes"><a class="ref-name" href="#std-text-rskip_bytes">std.text.rskip_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L642" target="_blank" rel="noopener" title="std.text.rskip_bytes on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.rskip_bytes(s: str, to: u64, pred: |u8| -> bool) -> u64
```

One past the last byte offset before `to` where `pred` is false, or `0` when every byte before
`to` passes (`to` clamped to `s.len`). Walks UTF-8 bytes, not Unicode scalars.

<div class="ref-item" id="std-text-rsplit_once"><a class="ref-name" href="#std-text-rsplit_once">std.text.rsplit_once</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/split.blood#L38" target="_blank" rel="noopener" title="std.text.rsplit_once on GitHub">std/text/split.blood ↗</a></div>

```blood sig
pub fn std.text.rsplit_once(s: str, sep: str) -> std.text.Pair fails { NotFound }
```

`s` split around its last `sep`. An empty `sep` matches at `s.len`, returning
`Pair { before: s, after: "" }` (mirroring [`std.text.split_once`](std-text.html#std-text-split_once) via [`std.text.rfind`](std-text.html#std-text-rfind)).

<div class="ref-item" id="std-text-scalar_char"><a class="ref-name" href="#std-text-scalar_char">std.text.scalar_char</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/utf8.blood#L187" target="_blank" rel="noopener" title="std.text.scalar_char on GitHub">std/text/utf8.blood ↗</a></div>

```blood sig
pub fn std.text.scalar_char(want: u64, len: u64, c: u32, whole: bool) -> std.text.Char
```

The scalar the payload bits `c` spell, or `U+FFFD`: `want` is the sequence the lead byte declares,
`len` the bytes that are there, `c` their payload bits assembled, and `whole` whether every
continuation byte was one. A whole sequence below its width's least scalar (overlong), a
UTF-16 surrogate, or a code point past `U+10FFFF` is no scalar, so the `Char` this answers
always keeps its invariant. A sequence shorter or longer than declared (`len != want`) also
returns `U+FFFD`, so an EOF-truncated sequence never fabricates a low scalar from partial bits.

<div class="ref-item" id="std-text-scalar_len"><a class="ref-name" href="#std-text-scalar_len">std.text.scalar_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/utf8.blood#L9" target="_blank" rel="noopener" title="std.text.scalar_len on GitHub">std/text/utf8.blood ↗</a></div>

```blood sig
pub fn std.text.scalar_len(lead: u8) -> u64
```

Bytes in the UTF-8 encoding that starts with `lead`: 1, 2, 3 or 4, from the leading byte
alone, so a scan can step one scalar at a time.

<div class="ref-item" id="std-text-show"><a class="ref-name" href="#std-text-show">std.text.show</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/fmt.blood#L890" target="_blank" rel="noopener" title="std.text.show on GitHub">std/text/fmt.blood ↗</a></div>

```blood sig
pub fn std.text.show<T: std.Show + ?Discard>(x: T) -> str
```

`x` as text, through its `Show` impl: `std.text.show<i64>(-5)` is `"-5"`. To build a
longer string, call `std.Show.show(x, mut s)` onto one `s` instead.

<div class="ref-item" id="std-text-skip_bytes"><a class="ref-name" href="#std-text-skip_bytes">std.text.skip_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L628" target="_blank" rel="noopener" title="std.text.skip_bytes on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.skip_bytes(s: str, from: u64, pred: |u8| -> bool) -> u64
```

First byte offset at or after `from` where `pred` is false, or `s.len` when every remaining
byte passes (or `from >= s.len`). Walks UTF-8 bytes, not Unicode scalars.

<div class="ref-item" id="std-text-split"><a class="ref-name" href="#std-text-split">std.text.split</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/split.blood#L104" target="_blank" rel="noopener" title="std.text.split on GitHub">std/text/split.blood ↗</a></div>

```blood sig
pub fn std.text.split(s: str, sep: str) -> Vec<str>
```

The parts of `s` between each `sep`, in order: `n` separators give `n + 1` parts, empty
ones included. An empty `sep` gives `s` alone: `split("a,,b", ",")` is `[a, "", b]`.
`split_whitespace` skips runs of whitespace instead of keeping empty parts.

<div class="ref-item" id="std-text-split_once"><a class="ref-name" href="#std-text-split_once">std.text.split_once</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/split.blood#L29" target="_blank" rel="noopener" title="std.text.split_once on GitHub">std/text/split.blood ↗</a></div>

```blood sig
pub fn std.text.split_once(s: str, sep: str) -> std.text.Pair fails { NotFound }
```

`s` split around its first `sep`.

<div class="ref-item" id="std-text-split_views"><a class="ref-name" href="#std-text-split_views">std.text.split_views</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/split.blood#L143" target="_blank" rel="noopener" title="std.text.split_views on GitHub">std/text/split.blood ↗</a></div>

```blood sig
pub fn std.text.split_views(s: str, move sep: str) -> Vec<view str>
```

`s` at each `sep`, as zero-copy `view str` slices: [`std.text.split`](std-text.html#std-text-split) is the owned
form. The vector's spine grows with the parts; no part copies a byte, so the caller keeps
`s` alive as long as it reads them. `sep` is given up rather than lent: a returned holder
borrows every non-`move` parameter, so a lent separator would make
`line.split_views(",")` refuse a literal that dies with the call (`split` keeps its own).

<div class="ref-item" id="std-text-split_whitespace"><a class="ref-name" href="#std-text-split_whitespace">std.text.split_whitespace</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/split.blood#L298" target="_blank" rel="noopener" title="std.text.split_whitespace on GitHub">std/text/split.blood ↗</a></div>

```blood sig
pub fn std.text.split_whitespace(s: str) -> Vec<str>
```

The owned form of [`std.text.words_views`](std-text.html#std-text-words_views): the same words, each copied, so the list outlives
`s`. Runs of ASCII whitespace never yield empty parts.

<div class="ref-item" id="std-text-splitn"><a class="ref-name" href="#std-text-splitn">std.text.splitn</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/ops.blood#L263" target="_blank" rel="noopener" title="std.text.splitn on GitHub">std/text/ops.blood ↗</a></div>

```blood sig
pub fn std.text.splitn(s: str, sep: str, n: u64) -> Vec<str>
```

`s` cut at `sep` into at most `n` parts, the last holding the rest whole: `"k=a=b".splitn("=", 2)`
is `k` and `a=b`. An `n` of 0 gives no parts, and an empty `sep` gives `s` whole.

<div class="ref-item" id="std-text-starts_with"><a class="ref-name" href="#std-text-starts_with">std.text.starts_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L390" target="_blank" rel="noopener" title="std.text.starts_with on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.starts_with(s: str, prefix: str) -> bool
```

<div class="ref-item" id="std-text-strip_prefix"><a class="ref-name" href="#std-text-strip_prefix">std.text.strip_prefix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L402" target="_blank" rel="noopener" title="std.text.strip_prefix on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.strip_prefix(s: str, prefix: str) -> str fails { NotFound }
```

`s` without its leading `prefix`, or `std.NotFound` when `s` doesn't start with it:
`"--flag".strip_prefix("--")` is `"flag"`, and an empty `prefix` gives `s` back. An owned
copy: a plain `-> str` result owns its bytes.

<div class="ref-item" id="std-text-strip_suffix"><a class="ref-name" href="#std-text-strip_suffix">std.text.strip_suffix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L414" target="_blank" rel="noopener" title="std.text.strip_suffix on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.strip_suffix(s: str, suffix: str) -> str fails { NotFound }
```

`s` without its trailing `suffix`, or `std.NotFound` when `s` doesn't end with it:
`"notes.md".strip_suffix(".md")` is `"notes"`, and an empty `suffix` gives `s` back. An
owned copy, like [`std.text.strip_prefix`](std-text.html#std-text-strip_prefix).

<div class="ref-item" id="std-text-to_hex"><a class="ref-name" href="#std-text-to_hex">std.text.to_hex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/bytes.blood#L39" target="_blank" rel="noopener" title="std.text.to_hex on GitHub">std/text/bytes.blood ↗</a></div>

```blood sig
pub fn std.text.to_hex(bs: Vec<u8>) -> str
```

Every byte of `bs` as two lowercase hex digits: [`std.enc.hex_str`](std-enc.html#std-enc-hex_str) over its view. The other
way round is [`std.text.from_hex`](std-text.html#std-text-from_hex).

<div class="ref-item" id="std-text-trim"><a class="ref-name" href="#std-text-trim">std.text.trim</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L619" target="_blank" rel="noopener" title="std.text.trim on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.trim(s: str) -> str
```

`s` without leading or trailing ASCII whitespace. An owned copy; [`std.text.trim_view`](std-text.html#std-text-trim_view)
lends the same bytes instead.

<div class="ref-item" id="std-text-trim_bytes"><a class="ref-name" href="#std-text-trim_bytes">std.text.trim_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L667" target="_blank" rel="noopener" title="std.text.trim_bytes on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.trim_bytes(s: str, pred: |u8| -> bool) -> str
```

`s` without leading or trailing ASCII bytes where `pred` holds, as an owned copy.
Stops at any byte `>= 128`, so the range it copies is always valid UTF-8.

<div class="ref-item" id="std-text-trim_end"><a class="ref-name" href="#std-text-trim_end">std.text.trim_end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L601" target="_blank" rel="noopener" title="std.text.trim_end on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.trim_end(s: str) -> str
```

`s` without trailing ASCII whitespace. An owned copy, like [`std.text.trim_start`](std-text.html#std-text-trim_start); the
zero-copy form is [`std.text.trim_end_view`](std-text.html#std-text-trim_end_view).

<div class="ref-item" id="std-text-trim_end_view"><a class="ref-name" href="#std-text-trim_end_view">std.text.trim_end_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L606" target="_blank" rel="noopener" title="std.text.trim_end_view on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.trim_end_view(s: str) -> view str
```

`s` without trailing ASCII whitespace, as a zero-copy `view str` of `s`, like
[`std.text.trim_start_view`](std-text.html#std-text-trim_start_view).

<div class="ref-item" id="std-text-trim_matches"><a class="ref-name" href="#std-text-trim_matches">std.text.trim_matches</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/ops.blood#L208" target="_blank" rel="noopener" title="std.text.trim_matches on GitHub">std/text/ops.blood ↗</a></div>

```blood sig
pub fn std.text.trim_matches(s: str, cut: str) -> str
```

`s` without the leading and trailing scalars that occur in `cut`: `"\"name\"".trim_matches("\"'")`
is `name`. An owned copy: a plain `-> str` result owns its bytes.
Uses a 128-bit ASCII bitset when `cut` is all-ASCII (UTF-8-exact since ASCII bytes never appear
inside multi-byte scalars) and falls back to scalar decoding otherwise.

<div class="ref-item" id="std-text-trim_start"><a class="ref-name" href="#std-text-trim_start">std.text.trim_start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L592" target="_blank" rel="noopener" title="std.text.trim_start on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.trim_start(s: str) -> str
```

`s` without leading ASCII whitespace. An owned copy: a plain `-> str` result owns its
bytes; [`std.text.trim_start_view`](std-text.html#std-text-trim_start_view) is the zero-copy form.

<div class="ref-item" id="std-text-trim_start_view"><a class="ref-name" href="#std-text-trim_start_view">std.text.trim_start_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L597" target="_blank" rel="noopener" title="std.text.trim_start_view on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.trim_start_view(s: str) -> view str
```

`s` without leading ASCII whitespace, as a zero-copy `view str` of `s`: the caller keeps
`s` alive for as long as it reads the view. The owned form is [`std.text.trim_start`](std-text.html#std-text-trim_start).

<div class="ref-item" id="std-text-trim_view"><a class="ref-name" href="#std-text-trim_view">std.text.trim_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L612" target="_blank" rel="noopener" title="std.text.trim_view on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.trim_view(s: str) -> view str
```

`s` without leading or trailing ASCII whitespace, as a zero-copy `view str` of `s` (16
bytes, `{ ptr, len }`): no byte is copied and no buffer is allocated. The owned form is
[`std.text.trim`](std-text.html#std-text-trim).

<div class="ref-item" id="std-text-upper"><a class="ref-name" href="#std-text-upper">std.text.upper</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/case.blood#L553" target="_blank" rel="noopener" title="std.text.upper on GitHub">std/text/case.blood ↗</a></div>

```blood sig
pub fn std.text.upper(s: str) -> str
```

`s` with every scalar in its simple uppercase form ([`std.text.upper_char`](std-unicode.html#std-text-upper_char)): `"äbc"` is
`"ÄBC"` and `"ß"` stays `"ß"`, since no single scalar uppercases it, where Unicode's full
mapping would give `"SS"`. Byte length can change (`i` is one byte, `İ` is two).

<div class="ref-item" id="std-text-windows_1252_char"><a class="ref-name" href="#std-text-windows_1252_char">std.text.windows_1252_char</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L1411" target="_blank" rel="noopener" title="std.text.windows_1252_char on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.windows_1252_char(b: u8) -> std.text.Char
```

Maps a single Windows-1252 byte to its Unicode scalar value under the WHATWG Encoding
Standard: `0x00..=0x7F` and `0xA0..=0xFF` keep their numeric value, `0x80..=0x9F` uses the
Windows-1252 table, and the five unassigned C1 bytes (`0x81`, `0x8D`, `0x8F`, `0x90`, `0x9D`)
map to `U+0081`, `U+008D`, `U+008F`, `U+0090`, and `U+009D` so the mapping is total (matching
browsers and `encoding_rs`). Pure and `const`-evaluable.

<div class="ref-item" id="std-text-with_capacity"><a class="ref-name" href="#std-text-with_capacity">std.text.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L38" target="_blank" rel="noopener" title="std.text.with_capacity on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.with_capacity(cap: u64) -> str
```

The empty string with room for `cap` bytes, so every `push` fills the block it already has.

<div class="ref-item" id="std-text-words_views"><a class="ref-name" href="#std-text-words_views">std.text.words_views</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/split.blood#L266" target="_blank" rel="noopener" title="std.text.words_views on GitHub">std/text/split.blood ↗</a></div>

```blood sig
pub fn std.text.words_views(s: view str) -> Vec<view str>
```

The words of `s` as zero-copy `view str` slices: the borrowed form of
[`std.text.split_whitespace`](std-text.html#std-text-split_whitespace), as [`std.text.split_views`](std-text.html#std-text-split_views) is to [`std.text.split`](std-text.html#std-text-split).
The vector's spine grows with the words; no word copies a byte.

<div class="ref-item" id="std-text-write_decimal"><a class="ref-name" href="#std-text-write_decimal">std.text.write_decimal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/fmt.blood#L460" target="_blank" rel="noopener" title="std.text.write_decimal on GitHub">std/text/fmt.blood ↗</a></div>

```blood sig
pub fn std.text.write_decimal(mut out: [u8], at: u64, x: u64) -> u64
```

Writes the decimal digits that fit starting at `at`. Returns the logical end even if
the output is short (an empty output therefore measures the encoding).

<div class="ref-item" id="std-text-write_i64"><a class="ref-name" href="#std-text-write_i64">std.text.write_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text/fmt.blood#L489" target="_blank" rel="noopener" title="std.text.write_i64 on GitHub">std/text/fmt.blood ↗</a></div>

```blood sig
pub fn std.text.write_i64(mut out: [u8], at: u64, x: i64) -> u64
```

Writes `x` in decimal with a leading `-` when it is negative, the most negative i64 exact.

<div class="ref-item" id="std-text-zeroize"><a class="ref-name" href="#std-text-zeroize">std.text.zeroize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood#L58" target="_blank" rel="noopener" title="std.text.zeroize on GitHub">std/text.blood ↗</a></div>

```blood sig
pub fn std.text.zeroize(mut s: str)
```

Overwrites `s`'s owned bytes with zero via volatile writes that the optimizer cannot drop,
then empties `s`. A heap-owned string wipes its full backing capacity (`0..cap`, including
spare bytes past `len`) and resets its length to `0` while keeping the block for reuse. An
inline (SSO) string wipes its 24-byte slot and becomes empty. Static, empty, and borrowed
strings are never written through their pointer and are reset to `""`.


## Trait implementations

<p class="ref-impls"><code id="std-Default_for_text_Builder">std.Default for std.text.Builder</code> <code id="std-Eq_for_text_Builder">std.Eq for std.text.Builder</code> <code id="std-Iter_text_Char_for_text_Chars">std.Iter&lt;std.text.Char> for std.text.Chars</code> <code id="std-Iter_tuple2_u64_text_Char_for_text_CharIndices">std.Iter&lt;(u64, std.text.Char)> for std.text.CharIndices</code> <code id="std-Show_for_text_Builder">std.Show for std.text.Builder</code></p>


## Files

| File | Items |
|---|---|
| [std/text.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/text.blood) | 49 |
| [std/text/builder.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/text/builder.blood) | 33 |
| [std/text/bytes.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/text/bytes.blood) | 4 |
| [std/text/case.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/text/case.blood) | 16 |
| [std/text/float.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/text/float.blood) | 16 |
| [std/text/fmt.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/text/fmt.blood) | 12 |
| [std/text/ops.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/text/ops.blood) | 12 |
| [std/text/split.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/text/split.blood) | 11 |
| [std/text/utf8.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/text/utf8.blood) | 14 |

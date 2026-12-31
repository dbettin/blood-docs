---
title: std/enc
description: Hex, base32, base64 and percent encoding.
---

`std/enc` has 47 public items in blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Enums

<div class="ref-item" id="std-enc-Base32"><a class="ref-name" href="#std-enc-Base32">std.enc.Base32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc.blood#L30" target="_blank" rel="noopener" title="std.enc.Base32 on GitHub">std/enc.blood ↗</a></div>

```blood sig
pub enum std.enc.Base32 { Standard, StandardNoPad, Hex, HexNoPad }
```

The base32 alphabets of RFC 4648: `Standard` (`A`–`Z`, `2`–`7`, padded), `StandardNoPad`
(`A`–`Z`, `2`–`7`, no `=`), `Hex` (`0`–`9`, `A`–`V`, padded) and `HexNoPad` (`0`–`9`,
`A`–`V`, no `=`).

<div class="ref-item" id="std-enc-Base64"><a class="ref-name" href="#std-enc-Base64">std.enc.Base64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc.blood#L9" target="_blank" rel="noopener" title="std.enc.Base64 on GitHub">std/enc.blood ↗</a></div>

```blood sig
pub enum std.enc.Base64 { Standard, StandardNoPad, Url, UrlNoPad }
```

<div class="ref-item" id="std-enc-Base64Mode"><a class="ref-name" href="#std-enc-Base64Mode">std.enc.Base64Mode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc.blood#L18" target="_blank" rel="noopener" title="std.enc.Base64Mode on GitHub">std/enc.blood ↗</a></div>

```blood sig
pub enum std.enc.Base64Mode { Strict, Lenient }
```

Padding and trailing-bit policy for base64 decoding.

- `Strict`: Enforce the alphabet's RFC 4648 padding rules and require unused trailing bits to be zero.
- `Lenient`: Stop at the first `=` without requiring padding, and ignore non-zero unused trailing bits. Before it, whitespace and other characters outside the alphabet still fail `Malformed`.

<div class="ref-item" id="std-enc-Case"><a class="ref-name" href="#std-enc-Case">std.enc.Case</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc.blood#L52" target="_blank" rel="noopener" title="std.enc.Case on GitHub">std/enc.blood ↗</a></div>

```blood sig
pub enum std.enc.Case { Lower, Upper }
```

Which letters the hex digits above 9 take.

<div class="ref-item" id="std-enc-PercentSet"><a class="ref-name" href="#std-enc-PercentSet">std.enc.PercentSet</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc.blood#L43" target="_blank" rel="noopener" title="std.enc.PercentSet on GitHub">std/enc.blood ↗</a></div>

```blood sig
pub enum std.enc.PercentSet { Component, Path, Query, Form }
```

Which bytes `push_percent` leaves alone. Letters, digits and `-` `.` `_` are always kept.
`Component` also keeps `~` (RFC 3986 unreserved, like JavaScript's `encodeURIComponent`);
`Path` also keeps `~` `/` `:` `@` `!` `$` `&` `'` `(` `)` `*` `+` `,` `;` `=`; `Query` (a key or
value inside a query) keeps `~` `/` `?` `:` `@` `!` `$` `'` `(` `)` `*` `,` `;`; `Form`
(`application/x-www-form-urlencoded`) keeps `*` and writes a space as `+`.


## Functions

<div class="ref-item" id="std-enc-base32_decode"><a class="ref-name" href="#std-enc-base32_decode">std.enc.base32_decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/base32.blood#L531" target="_blank" rel="noopener" title="std.enc.base32_decode on GitHub">std/enc/base32.blood ↗</a></div>

```blood sig
pub fn std.enc.base32_decode(s: [u8], alphabet: std.enc.Base32, mut out: buf<u8>) -> u64 fails { std.Malformed }
```

Appends the strict RFC 4648 base32 decoding of `s` to `out` and returns the number of bytes
added. On malformed input `out` may contain a decoded prefix of completed groups. Padded
alphabets require canonical `=` padding; unpadded alphabets reject `=`; all alphabets reject
lowercase digits and require unused trailing bits to be zero.

<div class="ref-item" id="std-enc-base32_decode_into"><a class="ref-name" href="#std-enc-base32_decode_into">std.enc.base32_decode_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/base32.blood#L516" target="_blank" rel="noopener" title="std.enc.base32_decode_into on GitHub">std/enc/base32.blood ↗</a></div>

```blood sig
pub fn std.enc.base32_decode_into(s: [u8], alphabet: std.enc.Base32, mut out: [u8]) -> u64 fails { std.Malformed }
```

Decodes strict RFC 4648 base32 `s` directly into `out[0..]` without allocating, returning
bytes written. Fails `Malformed` at `s.len` when the length is invalid or `out` is too short
(without writing `out`), at the first trailing `=` when the padding count is invalid, and at
the first invalid byte or non-zero trailing-bit digit otherwise (on malformed input `out` may
contain a decoded prefix of completed groups).

<div class="ref-item" id="std-enc-base32_decode_vec"><a class="ref-name" href="#std-enc-base32_decode_vec">std.enc.base32_decode_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/base32.blood#L549" target="_blank" rel="noopener" title="std.enc.base32_decode_vec on GitHub">std/enc/base32.blood ↗</a></div>

```blood sig
pub fn std.enc.base32_decode_vec(s: [u8], alphabet: std.enc.Base32) -> Vec<u8> fails { std.Malformed }
```

Decodes strict RFC 4648 base32 `s` under `alphabet` into an owned `Vec<u8>` in one allocation:
[`std.enc.base32_decode`](std-enc.html#std-enc-base32_decode) without a caller-supplied buffer.

<div class="ref-item" id="std-enc-base32_encode_into"><a class="ref-name" href="#std-enc-base32_encode_into">std.enc.base32_encode_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/base32.blood#L318" target="_blank" rel="noopener" title="std.enc.base32_encode_into on GitHub">std/enc/base32.blood ↗</a></div>

```blood sig
pub fn std.enc.base32_encode_into(bytes: [u8], alphabet: std.enc.Base32, mut out: [u8]) -> u64 requires out.len >= std.enc.base32_encoded_len(bytes.len, alphabet)
```

Encodes `bytes` in RFC 4648 base32 directly into `out[0..]` without allocating, returning bytes
written (counterpart to [`std.enc.base32_decode_into`](std-enc.html#std-enc-base32_decode_into)). Requires `out` to hold at least
[`std.enc.base32_encoded_len`](std-enc.html#std-enc-base32_encoded_len)`(bytes.len, alphabet)` bytes; any bytes past the written prefix
are left untouched.

<div class="ref-item" id="std-enc-base32_encoded_len"><a class="ref-name" href="#std-enc-base32_encoded_len">std.enc.base32_encoded_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/base32.blood#L305" target="_blank" rel="noopener" title="std.enc.base32_encoded_len on GitHub">std/enc/base32.blood ↗</a></div>

```blood sig
pub fn std.enc.base32_encoded_len(len: u64, alphabet: std.enc.Base32) -> u64
```

Exact byte length of `len` bytes encoded under `alphabet`, without writing. Traps on `u64`
overflow.

<div class="ref-item" id="std-enc-base32_str"><a class="ref-name" href="#std-enc-base32_str">std.enc.base32_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/base32.blood#L370" target="_blank" rel="noopener" title="std.enc.base32_str on GitHub">std/enc/base32.blood ↗</a></div>

```blood sig
pub fn std.enc.base32_str(bs: [u8], alphabet: std.enc.Base32) -> str
```

`bs` base32-encoded under `alphabet` in one allocation (inline SSO with 0 allocations when the
encoded length is `<= 23`): [`std.enc.push_base32`](std-enc.html#std-enc-push_base32) without a string to append to (counterpart
to [`std.enc.base64_str`](std-enc.html#std-enc-base64_str)).

<div class="ref-item" id="std-enc-base64_decode"><a class="ref-name" href="#std-enc-base64_decode">std.enc.base64_decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/base64.blood#L971" target="_blank" rel="noopener" title="std.enc.base64_decode on GitHub">std/enc/base64.blood ↗</a></div>

```blood sig
pub fn std.enc.base64_decode(s: [u8], alphabet: std.enc.Base64, mut out: buf<u8>) -> u64 fails { std.Malformed }
```

Appends the RFC 4648 decoding of `s` to `out` and returns the number of bytes
added. On malformed input `out` may contain a decoded prefix. Padded alphabets
require padding; all alphabets require unused tail bits to be zero.

<div class="ref-item" id="std-enc-base64_decode_into"><a class="ref-name" href="#std-enc-base64_decode_into">std.enc.base64_decode_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/base64.blood#L928" target="_blank" rel="noopener" title="std.enc.base64_decode_into on GitHub">std/enc/base64.blood ↗</a></div>

```blood sig
pub fn std.enc.base64_decode_into(s: [u8], alphabet: std.enc.Base64, mut out: [u8]) -> u64 fails { std.Malformed }
```

Decodes RFC 4648 base64 `s` directly into `out[0..]` without allocating, returning bytes
written. Fails `Malformed { at: s.len }` when the length is invalid or `out` is too short
(without writing `out`), and at the first invalid byte or non-zero trailing-bit digit otherwise
(on malformed input `out` may contain a decoded prefix or partial bulk chunk).

<div class="ref-item" id="std-enc-base64_decode_vec"><a class="ref-name" href="#std-enc-base64_decode_vec">std.enc.base64_decode_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/base64.blood#L990" target="_blank" rel="noopener" title="std.enc.base64_decode_vec on GitHub">std/enc/base64.blood ↗</a></div>

```blood sig
pub fn std.enc.base64_decode_vec(s: [u8], alphabet: std.enc.Base64) -> Vec<u8> fails { std.Malformed }
```

Decodes strict RFC 4648 base64 `s` under `alphabet` into an owned `Vec<u8>` in one
allocation: [`std.enc.base64_decode_into`](std-enc.html#std-enc-base64_decode_into) without a caller-supplied buffer.

<div class="ref-item" id="std-enc-base64_decode_vec_with"><a class="ref-name" href="#std-enc-base64_decode_vec_with">std.enc.base64_decode_vec_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/base64.blood#L977" target="_blank" rel="noopener" title="std.enc.base64_decode_vec_with on GitHub">std/enc/base64.blood ↗</a></div>

```blood sig
pub fn std.enc.base64_decode_vec_with(s: [u8], alphabet: std.enc.Base64, mode: std.enc.Base64Mode) -> Vec<u8> fails { std.Malformed }
```

Decodes base64 `s` under `alphabet` and `mode` into an owned `Vec<u8>` in one allocation:
[`std.enc.base64_decode_with`](std-enc.html#std-enc-base64_decode_with) without a caller-supplied buffer.

<div class="ref-item" id="std-enc-base64_decode_with"><a class="ref-name" href="#std-enc-base64_decode_with">std.enc.base64_decode_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/base64.blood#L942" target="_blank" rel="noopener" title="std.enc.base64_decode_with on GitHub">std/enc/base64.blood ↗</a></div>

```blood sig
pub fn std.enc.base64_decode_with(s: [u8], alphabet: std.enc.Base64, mode: std.enc.Base64Mode, mut out: buf<u8>) -> u64 fails { std.Malformed }
```

Appends the base64 decoding of `s` to `out` under `alphabet` and `mode`, returning bytes added.
On malformed input `out` may contain a decoded prefix. In `Lenient` mode, decoding stops at the
first `=`, non-zero unused trailing bits are ignored, and a single valid trailing digit fails
`Malformed { at: data_len }` (after checking all bytes).

<div class="ref-item" id="std-enc-base64_decoded_len"><a class="ref-name" href="#std-enc-base64_decoded_len">std.enc.base64_decoded_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/base64.blood#L667" target="_blank" rel="noopener" title="std.enc.base64_decoded_len on GitHub">std/enc/base64.blood ↗</a></div>

```blood sig
pub fn std.enc.base64_decoded_len(src: [u8], alphabet: std.enc.Base64) -> u64 fails { std.Malformed }
```

Exact decoded byte length of strict RFC 4648 base64 `src` under `alphabet`, in O(1) time and
without allocating (counterpart to [`std.enc.base64_encoded_len`](std-enc.html#std-enc-base64_encoded_len)). A `str` coerces to `[u8]`.

Checks strict length and trailing `=` padding only. It does not validate interior digits,
embedded `=`, or non-zero trailing padding bits (call [`std.enc.base64_decode_into`](std-enc.html#std-enc-base64_decode_into) to decode
and validate). Returns `0` for empty input. Fails `Malformed { at: src.len() }` when `src`'s
length violates `alphabet`'s padding rule, and otherwise `Malformed { at }` at the first
trailing `=` within the last 4 bytes when an unpadded alphabet ends with `=` or a padded
alphabet ends with more than two `=` bytes.

<div class="ref-item" id="std-enc-base64_encode_into"><a class="ref-name" href="#std-enc-base64_encode_into">std.enc.base64_encode_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/base64.blood#L689" target="_blank" rel="noopener" title="std.enc.base64_encode_into on GitHub">std/enc/base64.blood ↗</a></div>

```blood sig
pub fn std.enc.base64_encode_into(bytes: [u8], alphabet: std.enc.Base64, mut out: [u8]) -> u64 requires out.len >= std.enc.base64_encoded_len(bytes.len, alphabet)
```

Encodes `bytes` in RFC 4648 base64 directly into `out[0..]` without allocating, returning bytes
written (counterpart to [`std.enc.base64_decode_into`](std-enc.html#std-enc-base64_decode_into)). Requires `out` to hold at least
[`std.enc.base64_encoded_len`](std-enc.html#std-enc-base64_encoded_len)`(bytes.len, alphabet)` bytes; any bytes past the written prefix
are left untouched.

<div class="ref-item" id="std-enc-base64_encoded_len"><a class="ref-name" href="#std-enc-base64_encoded_len">std.enc.base64_encoded_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/base64.blood#L650" target="_blank" rel="noopener" title="std.enc.base64_encoded_len on GitHub">std/enc/base64.blood ↗</a></div>

```blood sig
pub fn std.enc.base64_encoded_len(len: u64, alphabet: std.enc.Base64) -> u64
```

Exact byte length of `len` bytes encoded under `alphabet`, without writing. Traps on `u64`
overflow.

<div class="ref-item" id="std-enc-base64_str"><a class="ref-name" href="#std-enc-base64_str">std.enc.base64_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/base64.blood#L768" target="_blank" rel="noopener" title="std.enc.base64_str on GitHub">std/enc/base64.blood ↗</a></div>

```blood sig
pub fn std.enc.base64_str(bs: [u8], alphabet: std.enc.Base64) -> str
```

`bs` base64-encoded under `alphabet` in one allocation: [`std.enc.push_base64`](std-enc.html#std-enc-push_base64) without a
string to append to (counterpart to [`std.enc.hex_str`](std-enc.html#std-enc-hex_str)).

<div class="ref-item" id="std-enc-hex_32"><a class="ref-name" href="#std-enc-hex_32">std.enc.hex_32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/hex.blood#L245" target="_blank" rel="noopener" title="std.enc.hex_32 on GitHub">std/enc/hex.blood ↗</a></div>

```blood sig
pub fn std.enc.hex_32(bytes: [u8; 32]) -> str
```

A 32-byte digest as 64 lowercase hex digits in one unzeroed allocation: the one-shot writer for
a fixed 32-byte hash digest.

<div class="ref-item" id="std-enc-hex_decode"><a class="ref-name" href="#std-enc-hex_decode">std.enc.hex_decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/hex.blood#L400" target="_blank" rel="noopener" title="std.enc.hex_decode on GitHub">std/enc/hex.blood ↗</a></div>

```blood sig
pub fn std.enc.hex_decode(s: str, mut out: [u8]) -> u64 fails { std.Malformed }
```

Decodes hex (either case) into `out`, which needs room for `s.len / 2` bytes. Fails `Malformed`
at `s.len` on an odd input length or at `out.len * 2` when `out` is too short (without writing
`out`), and at the first invalid byte offset otherwise.

<div class="ref-item" id="std-enc-hex_decode_vec"><a class="ref-name" href="#std-enc-hex_decode_vec">std.enc.hex_decode_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/hex.blood#L413" target="_blank" rel="noopener" title="std.enc.hex_decode_vec on GitHub">std/enc/hex.blood ↗</a></div>

```blood sig
pub fn std.enc.hex_decode_vec(s: str) -> Vec<u8> fails { std.Malformed }
```

Decodes hex (either case) into an owned `Vec<u8>` in one unzeroed allocation (zero allocations
on empty or odd-length input): [`std.enc.hex_decode`](std-enc.html#std-enc-hex_decode) without a caller-supplied buffer.

<div class="ref-item" id="std-enc-hex_digit_in"><a class="ref-name" href="#std-enc-hex_digit_in">std.enc.hex_digit_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc.blood#L84" target="_blank" rel="noopener" title="std.enc.hex_digit_in on GitHub">std/enc.blood ↗</a></div>

```blood sig
pub fn std.enc.hex_digit_in(v: u64, case: std.enc.Case) -> u8
```

The ASCII hex digit for the low four bits of `v` in `case`: the one place std spells a hex
digit one at a time, for the fixed-width writers and the percent encoder.

<div class="ref-item" id="std-enc-hex_digit_lower"><a class="ref-name" href="#std-enc-hex_digit_lower">std.enc.hex_digit_lower</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc.blood#L91" target="_blank" rel="noopener" title="std.enc.hex_digit_lower on GitHub">std/enc.blood ↗</a></div>

```blood sig
pub fn std.enc.hex_digit_lower(v: u64) -> u8
```

Lowercase ASCII hex digit (`'0'..'9'`, `'a'..'f'`) for the low four bits of `v`.

<div class="ref-item" id="std-enc-hex_digit_upper"><a class="ref-name" href="#std-enc-hex_digit_upper">std.enc.hex_digit_upper</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc.blood#L97" target="_blank" rel="noopener" title="std.enc.hex_digit_upper on GitHub">std/enc.blood ↗</a></div>

```blood sig
pub fn std.enc.hex_digit_upper(v: u64) -> u8
```

Uppercase ASCII hex digit (`'0'..'9'`, `'A'..'F'`) for the low four bits of `v`.

<div class="ref-item" id="std-enc-hex_nibble"><a class="ref-name" href="#std-enc-hex_nibble">std.enc.hex_nibble</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc.blood#L103" target="_blank" rel="noopener" title="std.enc.hex_nibble on GitHub">std/enc.blood ↗</a></div>

```blood sig
pub fn std.enc.hex_nibble(b: u8) -> std.Option<u8>
```

Numeric value (`0..=15`) of an ASCII hex digit of either case, or `.None` for any other byte.

<div class="ref-item" id="std-enc-hex_str"><a class="ref-name" href="#std-enc-hex_str">std.enc.hex_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/hex.blood#L240" target="_blank" rel="noopener" title="std.enc.hex_str on GitHub">std/enc/hex.blood ↗</a></div>

```blood sig
pub fn std.enc.hex_str(bs: [u8]) -> str
```

`bs` as lowercase hex in one allocation: [`std.enc.push_hex`](std-enc.html#std-enc-push_hex) without a string to append to.

<div class="ref-item" id="std-enc-hex_str_in"><a class="ref-name" href="#std-enc-hex_str_in">std.enc.hex_str_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/hex.blood#L227" target="_blank" rel="noopener" title="std.enc.hex_str_in on GitHub">std/enc/hex.blood ↗</a></div>

```blood sig
pub fn std.enc.hex_str_in(bs: [u8], case: std.enc.Case) -> str
```

`bs` as hex in `case` in one allocation: [`std.enc.push_hex_in`](std-enc.html#std-enc-push_hex_in) without a string to append to.

<div class="ref-item" id="std-enc-is_lower_hex"><a class="ref-name" href="#std-enc-is_lower_hex">std.enc.is_lower_hex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/hex.blood#L440" target="_blank" rel="noopener" title="std.enc.is_lower_hex on GitHub">std/enc/hex.blood ↗</a></div>

```blood sig
pub fn std.enc.is_lower_hex(s: str) -> bool
```

Whether every byte of `s` is a lowercase ASCII hexadecimal digit (`'0'..'9'` or `'a'..'f'`).
Returns `true` for the empty string `""` (vacuously true, matching [`std.enc.hex_decode`](std-enc.html#std-enc-hex_decode) and
`std.bytes.is_ascii`); callers that require a non-empty or fixed-width hex string should also
check `s.len()`.

<div class="ref-item" id="std-enc-is_lower_hex_byte"><a class="ref-name" href="#std-enc-is_lower_hex_byte">std.enc.is_lower_hex_byte</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/hex.blood#L432" target="_blank" rel="noopener" title="std.enc.is_lower_hex_byte on GitHub">std/enc/hex.blood ↗</a></div>

```blood sig
pub fn std.enc.is_lower_hex_byte(b: u8) -> bool
```

Whether `b` is a lowercase ASCII hexadecimal digit (`'0'..'9'` or `'a'..'f'`).

<div class="ref-item" id="std-enc-percent_decode_bytes"><a class="ref-name" href="#std-enc-percent_decode_bytes">std.enc.percent_decode_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/percent.blood#L970" target="_blank" rel="noopener" title="std.enc.percent_decode_bytes on GitHub">std/enc/percent.blood ↗</a></div>

```blood sig
pub fn std.enc.percent_decode_bytes(s: [u8]) -> Vec<u8> fails { std.Malformed }
```

Decodes percent-encoded `s` into an owned `Vec<u8>` without UTF-8 validation (allocating once
for the exact decoded length, subject to `buf<u8>` size-class rounding, and zero allocations on
empty input or when any `%` escape is malformed). `+` stays `+` (`0x2B`).
Complements [`std.enc.push_percent_bytes`](std-enc.html#std-enc-push_percent_bytes) and [`std.url.encode_component_bytes`](std-url.html#std-url-encode_component_bytes).

<div class="ref-item" id="std-enc-percent_decode_form_bytes"><a class="ref-name" href="#std-enc-percent_decode_form_bytes">std.enc.percent_decode_form_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/percent.blood#L978" target="_blank" rel="noopener" title="std.enc.percent_decode_form_bytes on GitHub">std/enc/percent.blood ↗</a></div>

```blood sig
pub fn std.enc.percent_decode_form_bytes(s: [u8]) -> Vec<u8> fails { std.Malformed }
```

[`std.enc.percent_decode_bytes`](std-enc.html#std-enc-percent_decode_bytes), treating `+` as a space (`0x20`) for
`application/x-www-form-urlencoded` inputs (`%2B`/`%2b` still decodes to `0x2B`),
complementing [`std.url.encode_form_bytes`](std-url.html#std-url-encode_form_bytes).

<div class="ref-item" id="std-enc-percent_decode_form_into"><a class="ref-name" href="#std-enc-percent_decode_form_into">std.enc.percent_decode_form_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/percent.blood#L961" target="_blank" rel="noopener" title="std.enc.percent_decode_form_into on GitHub">std/enc/percent.blood ↗</a></div>

```blood sig
pub fn std.enc.percent_decode_form_into(s: [u8], mut out: [u8]) -> u64 fails { std.Malformed }
```

[`std.enc.percent_decode_into`](std-enc.html#std-enc-percent_decode_into), treating `+` as a space (`0x20`) for
`application/x-www-form-urlencoded` inputs (`%2B`/`%2b` still decodes to `0x2B`).

<div class="ref-item" id="std-enc-percent_decode_into"><a class="ref-name" href="#std-enc-percent_decode_into">std.enc.percent_decode_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/percent.blood#L954" target="_blank" rel="noopener" title="std.enc.percent_decode_into on GitHub">std/enc/percent.blood ↗</a></div>

```blood sig
pub fn std.enc.percent_decode_into(s: [u8], mut out: [u8]) -> u64 fails { std.Malformed }
```

Decodes percent-encoded `s` into `out` and returns the number of bytes written. `+` stays `+`
(`0x2B`). Accepts arbitrary raw bytes without UTF-8 validation (including `%00` and non-UTF-8
escapes such as `%FF`), complementing [`std.enc.push_percent_bytes`](std-enc.html#std-enc-push_percent_bytes) and
[`std.url.encode_component_bytes`](std-url.html#std-url-encode_component_bytes). Fails `Malformed { at }` at the first truncated or invalid
`%XX` escape, or `Malformed { at: s.len }` when `out` is shorter than the decoded length;
`out` is left untouched on any error.

<div class="ref-item" id="std-enc-percent_encode"><a class="ref-name" href="#std-enc-percent_encode">std.enc.percent_encode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/percent.blood#L693" target="_blank" rel="noopener" title="std.enc.percent_encode on GitHub">std/enc/percent.blood ↗</a></div>

```blood sig
pub fn std.enc.percent_encode(bytes: [u8], set: std.enc.PercentSet) -> str
```

Returns `bytes` percent-encoded for `set` as an owned `str`, encoding via
[`std.enc.push_percent_bytes`](std-enc.html#std-enc-push_percent_bytes) (`PercentSet.Form` maps ASCII space `' '` to `'+'`, every other
escaped byte becomes uppercase `%XX`, and arbitrary non-UTF-8 bytes are accepted). A `str`
coerces to `[u8]`.

<div class="ref-item" id="std-enc-push_base32"><a class="ref-name" href="#std-enc-push_base32">std.enc.push_base32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/base32.blood#L343" target="_blank" rel="noopener" title="std.enc.push_base32 on GitHub">std/enc/base32.blood ↗</a></div>

```blood sig
pub fn std.enc.push_base32(mut s: str, bytes: [u8], len: u64, alphabet: std.enc.Base32) requires len <= bytes.len
```

Appends `bytes[0..len]` in RFC 4648 base32 with zero UTF-8 re-scan. Short outputs (`add <= 46`)
encode on the stack and push via inline `<= 23`-byte SSO chunks. Longer outputs encode directly
into `s`'s spare capacity (preserving a pre-allocated or cleared heap string's capacity with 0
heap allocations, or reserving once without an intermediate buffer copy).

<div class="ref-item" id="std-enc-push_base64"><a class="ref-name" href="#std-enc-push_base64">std.enc.push_base64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/base64.blood#L716" target="_blank" rel="noopener" title="std.enc.push_base64 on GitHub">std/enc/base64.blood ↗</a></div>

```blood sig
pub fn std.enc.push_base64(mut s: str, bytes: [u8], len: u64, alphabet: std.enc.Base64) requires len <= bytes.len
```

Appends `bytes[0..len]` in base64 with zero UTF-8 re-scan. Short outputs (`add <= 46`, covering
up to 33–34 input bytes) encode on the stack and push via inline `<= 23`-byte SSO chunks. Longer
outputs encode via `enc_b64_bulk` and `enc_b64_scalar` directly into `s`'s spare capacity
(preserving a pre-allocated or cleared heap string's capacity with 0 heap allocations, or
reserving once without an intermediate buffer copy).

<div class="ref-item" id="std-enc-push_hex"><a class="ref-name" href="#std-enc-push_hex">std.enc.push_hex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/hex.blood#L210" target="_blank" rel="noopener" title="std.enc.push_hex on GitHub">std/enc/hex.blood ↗</a></div>

```blood sig
pub fn std.enc.push_hex(mut s: str, bytes: [u8], len: u64) requires len <= bytes.len
```

Appends `bytes[0..len]` as lowercase hex, two digits a byte, via [`std.enc.push_hex_in`](std-enc.html#std-enc-push_hex_in).

<div class="ref-item" id="std-enc-push_hex_in"><a class="ref-name" href="#std-enc-push_hex_in">std.enc.push_hex_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/hex.blood#L186" target="_blank" rel="noopener" title="std.enc.push_hex_in on GitHub">std/enc/hex.blood ↗</a></div>

```blood sig
pub fn std.enc.push_hex_in(mut s: str, bytes: [u8], len: u64, case: std.enc.Case) requires len <= bytes.len
```

Appends `bytes[0..len]` as hex in `case` with zero UTF-8 re-scan, writing directly into `s`'s
spare capacity when `s` already has room (preserving a pre-allocated or cleared heap string's
capacity with 0 heap allocations) and reserving once without an intermediate buffer copy
otherwise. Short slices (`len <= 11`) push via a single inline SSO chunk.

<div class="ref-item" id="std-enc-push_percent"><a class="ref-name" href="#std-enc-push_percent">std.enc.push_percent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/percent.blood#L677" target="_blank" rel="noopener" title="std.enc.push_percent on GitHub">std/enc/percent.blood ↗</a></div>

```blood sig
pub fn std.enc.push_percent(mut s: str, x: str, set: std.enc.PercentSet)
```

Appends `x` percent-encoded for `set`: `PercentSet.Form` turns ASCII space `' '` into `'+'`, and
every other escaped byte becomes uppercase `%XX`. Pushes `x` directly when every byte is kept;
otherwise shares [`std.enc.push_percent_bytes`](std-enc.html#std-enc-push_percent_bytes)'s encoder and capacity behavior.

<div class="ref-item" id="std-enc-push_percent_bytes"><a class="ref-name" href="#std-enc-push_percent_bytes">std.enc.push_percent_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/percent.blood#L662" target="_blank" rel="noopener" title="std.enc.push_percent_bytes on GitHub">std/enc/percent.blood ↗</a></div>

```blood sig
pub fn std.enc.push_percent_bytes(mut s: str, bytes: [u8], set: std.enc.PercentSet)
```

Appends `bytes` percent-encoded for `set` (with `PercentSet.Form` mapping ASCII space `' '` to
`'+'` and every other escaped byte becoming uppercase `%XX`). Accepts arbitrary bytes, including
non-UTF-8 sequences (every byte `>= 0x80` is escaped, so every kept byte is 7-bit ASCII). Inputs
`< 32` bytes (including `16..=31` bytes) encode on the stack and append with 0 heap allocations
on native targets once `s` has room for `s.len() + out_len`. Inputs `>= 32` bytes count escaped
bytes with SIMD and write directly into `s`'s spare capacity on native targets (0 heap
allocations once `s` has room for `s.len() + out_len + 36` bytes on the escaped path, or
`s.len() + bytes.len()` when unchanged); under the VM, outputs above 46 bytes and escaped
inputs `>= 32` bytes fall back to allocating a temporary string or byte buffer.

<div class="ref-item" id="std-enc-push_percent_decode"><a class="ref-name" href="#std-enc-push_percent_decode">std.enc.push_percent_decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/percent.blood#L990" target="_blank" rel="noopener" title="std.enc.push_percent_decode on GitHub">std/enc/percent.blood ↗</a></div>

```blood sig
pub fn std.enc.push_percent_decode(mut text: str, s: str) fails { std.Malformed }
```

Appends percent-encoded `s`, decoded, to `text`. `+` stays `+`. Fails at a bad escape, or at
the first byte that makes the decoded bytes invalid UTF-8; `text`'s visible contents stay
unchanged on error because decoded bytes commit only once the whole input is known to be UTF-8.
Escaped inputs `<= 64` bytes decode on the stack (0 heap allocations on native targets once
`text` has room for `text.len() + decoded_len`); inputs `> 64` bytes decode into `text`'s spare
capacity on native targets (0 heap allocations once `text` has room for `text.len() + s.len()`,
though a late error may grow capacity) and fall back to a temporary byte buffer under the VM.

<div class="ref-item" id="std-enc-push_percent_decode_form"><a class="ref-name" href="#std-enc-push_percent_decode_form">std.enc.push_percent_decode_form</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/percent.blood#L997" target="_blank" rel="noopener" title="std.enc.push_percent_decode_form on GitHub">std/enc/percent.blood ↗</a></div>

```blood sig
pub fn std.enc.push_percent_decode_form(mut text: str, s: str) fails { std.Malformed }
```

`push_percent_decode`, and `+` is a space: a query value or an HTML form field
(`application/x-www-form-urlencoded`, where `+` is the short spelling of `%20`).

<div class="ref-item" id="std-enc-push_percent_decode_form_lossy"><a class="ref-name" href="#std-enc-push_percent_decode_form_lossy">std.enc.push_percent_decode_form_lossy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc.blood#L155" target="_blank" rel="noopener" title="std.enc.push_percent_decode_form_lossy on GitHub">std/enc.blood ↗</a></div>

```blood sig
pub fn std.enc.push_percent_decode_form_lossy(mut text: str, s: str)
```

`push_percent_decode_lossy`, and `+` is a space (for query strings and `application/x-www-form-urlencoded`).

<div class="ref-item" id="std-enc-push_percent_decode_lossy"><a class="ref-name" href="#std-enc-push_percent_decode_lossy">std.enc.push_percent_decode_lossy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc.blood#L150" target="_blank" rel="noopener" title="std.enc.push_percent_decode_lossy on GitHub">std/enc.blood ↗</a></div>

```blood sig
pub fn std.enc.push_percent_decode_lossy(mut text: str, s: str)
```

Appends percent-encoded `s`, decoded, to `text`. `+` stays `+`. Stray or malformed `%` escapes
stay verbatim, and ill-formed UTF-8 sequences become `U+FFFD`.


## Constants

<div class="ref-item" id="std-enc-HEX_VALUES"><a class="ref-name" href="#std-enc-HEX_VALUES">std.enc.HEX_VALUES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/enc.blood#L63" target="_blank" rel="noopener" title="std.enc.HEX_VALUES on GitHub">std/enc.blood ↗</a></div>

```blood sig
pub const std.enc.HEX_VALUES: [u8; 256]
```

The value of each byte a hex decoder can see, 0 to 15 for a digit of either case and 255 for
everything else: one load where `std.num.digit_value` ran three range tests.


## Trait implementations

<p class="ref-impls"><code id="std-enc-Eq_for_Base32">std.Eq for std.enc.Base32</code> <code id="std-enc-Eq_for_Base64Mode">std.Eq for std.enc.Base64Mode</code> <code id="std-enc-Show_for_Base32">std.Show for std.enc.Base32</code> <code id="std-enc-Show_for_Base64Mode">std.Show for std.enc.Base64Mode</code> <code id="std-Eq_for_PlusMode">Eq for std.PlusMode</code></p>


## Files

| File | Items |
|---|---|
| [std/enc.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/enc.blood) | 12 |
| [std/enc/base32.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/base32.blood) | 7 |
| [std/enc/base64.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/base64.blood) | 10 |
| [std/enc/hex.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/hex.blood) | 9 |
| [std/enc/percent.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/enc/percent.blood) | 9 |

---
title: std/bytes
description: std.bytes.Bytes, Reader and Writer: building and parsing binary data and text.
---

`std/bytes` has 275 public items in blood 0.0.24. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="std-bytes-Bytes"><a class="ref-name" href="#std-bytes-Bytes">std.bytes.Bytes</a><a class="ref-of" href="#of-std-bytes-Bytes">63 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L32" target="_blank" rel="noopener" title="std.bytes.Bytes on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub struct std.bytes.Bytes
```

An owned, growable byte buffer for I/O. `data` is allocated 16-byte aligned with `cap`
usable bytes plus 8 zeroed guard bytes past them, so an 8-byte SWAR load that starts before
`len` never leaves the allocation; `len` bytes are filled. `data` is a zero-RC, single-owner
`buf<u8>` freed when dropped, so a buffer needs no `free` call.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let b = std.bytes.Bytes.new()
b.push_str("GET ")
b.push_bytes(b"/index")
b.push_byte('!')
std.sys.Stdio.write_out("${b.len()} bytes: ${b.to_str()?}\n")?
std.sys.Stdio.write_out("hex: ${std.enc.hex_str(b.view_of())}\n")?
```

<div class="ref-members" id="of-std-bytes-Bytes">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-bytes-Bytes-byte" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-byte">std.bytes.Bytes.byte</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L810" target="_blank" rel="noopener" title="std.bytes.Bytes.byte on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.byte(b: std.bytes.Bytes, i: u64) -> u8
```

Byte `i`. Traps `bounds_check` at or past `len`.

<div class="ref-item" id="std-bytes-Bytes-cap" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-cap">std.bytes.Bytes.cap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L81" target="_blank" rel="noopener" title="std.bytes.Bytes.cap on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.cap(b: std.bytes.Bytes) -> u64
```

How many bytes `b` can hold before it grows (guard bytes not counted).

<div class="ref-item" id="std-bytes-Bytes-clear" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-clear">std.bytes.Bytes.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L86" target="_blank" rel="noopener" title="std.bytes.Bytes.clear on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.clear(mut b: std.bytes.Bytes)
```

Drops every byte, keeping the capacity: the next request writes into the same block.

<div class="ref-item" id="std-bytes-Bytes-consume" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-consume">std.bytes.Bytes.consume</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1691" target="_blank" rel="noopener" title="std.bytes.Bytes.consume on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.consume(mut b: std.bytes.Bytes, count: u64)
```

Drops the first `count` bytes and keeps the capacity: in O(1) when `count == len` (the usual
case once every request is handled), else by moving the remaining tail to offset `0`. Traps
`bounds_check` past `len`.

<div class="ref-item" id="std-bytes-Bytes-copy_from_slice" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-copy_from_slice">std.bytes.Bytes.copy_from_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1109" target="_blank" rel="noopener" title="std.bytes.Bytes.copy_from_slice on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.copy_from_slice(mut b: std.bytes.Bytes, at: u64, xs: [u8], from: u64, count: u64)
```

Copies `xs[from..from + count]` over `b[at..at + count]` within `0..len`, trapping `bounds_check` past `len`.

<div class="ref-item" id="std-bytes-Bytes-copy_from_str" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-copy_from_str">std.bytes.Bytes.copy_from_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1119" target="_blank" rel="noopener" title="std.bytes.Bytes.copy_from_str on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.copy_from_str(mut b: std.bytes.Bytes, at: u64, s: str, from: u64, count: u64)
```

Copies `s[from..from + count]` over `b[at..at + count]` within `0..len`, trapping `bounds_check` past `len`.

<div class="ref-item" id="std-bytes-Bytes-copy_within" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-copy_within">std.bytes.Bytes.copy_within</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1131" target="_blank" rel="noopener" title="std.bytes.Bytes.copy_within on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.copy_within(mut b: std.bytes.Bytes, dst: u64, src: u64, count: u64)
```

Moves `count` bytes from `b[src..src + count]` to `b[dst..dst + count]` within `0..len`
(overlap-safe). Traps `bounds_check` when either range passes `len`; unlike
[`std.buf.copy_within`](std-vec.html#std-buf-copy_within), it never writes into spare capacity.

<div class="ref-item" id="std-bytes-Bytes-from_vec" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-from_vec">std.bytes.Bytes.from_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L705" target="_blank" rel="noopener" title="std.bytes.Bytes.from_vec on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.from_vec(move v: Vec<u8>) -> std.bytes.Bytes
```

Consumes `v` and wraps its backing buffer as a `Bytes` without copying: the canonical way a
`Vec<u8>` becomes a `Bytes` (matches `std.arena.Arena.from_vec`).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let v: Vec<u8> = [72, 105]
let b = std.bytes.Bytes.from_vec(v)
b.push_byte('!')
std.sys.Stdio.write_out("${b.to_str()?}\n")?
```

<div class="ref-item" id="std-bytes-Bytes-grow" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-grow">std.bytes.Bytes.grow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L195" target="_blank" rel="noopener" title="std.bytes.Bytes.grow on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.grow(mut b: std.bytes.Bytes, want: u64)
```

Grows `b` to hold `want` bytes: an empty buffer takes exactly `want` (64 at the least), so
one bulk `push_bytes` allocates its payload once rather than doubling from 64, and a buffer
with bytes doubles from its block until it fits. The cold half of [`std.bytes.Bytes.reserve`](std-bytes.html#std-bytes-Bytes-reserve):
called only when the filled bytes plus `spare` outgrow the block, so a push that fits never
pays for the capacity arithmetic. Keeps every filled byte.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let b = std.bytes.Bytes.new()
b.grow(10)
std.sys.Stdio.write_out("empty, grow(10): cap ${b.cap()}\n")?
b.resize(64, 'x')
b.grow(65)
std.sys.Stdio.write_out("full, grow(65): cap ${b.cap()}, len ${b.len()}\n")?
```

<div class="ref-item" id="std-bytes-Bytes-into_buf" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-into_buf">std.bytes.Bytes.into_buf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L687" target="_blank" rel="noopener" title="std.bytes.Bytes.into_buf on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.into_buf(move b: std.bytes.Bytes) -> buf<u8>
```

Consumes `b` and hands back its filled bytes `0..len` as a buffer of exactly that length, for
any caller that returns `buf<u8>` or reads the length of what it got.
`data`'s length is the reserved capacity, so this truncates it to `len`, in place when `b` was
its only copy.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let b = std.bytes.Bytes.with_capacity(64)
b.push_str("xyz")
let raw: buf<u8> = std.bytes.Bytes.into_buf(b)
// The buffer is cut to the filled length.
std.sys.Stdio.write_out("${raw.len()} bytes: ${std.enc.hex_str(raw.view_of())}\n")?
```

<div class="ref-item" id="std-bytes-Bytes-into_str" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-into_str">std.bytes.Bytes.into_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L764" target="_blank" rel="noopener" title="std.bytes.Bytes.into_str on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.into_str(move b: std.bytes.Bytes) -> str fails { std.Malformed }
```

Consumes `b`, validates its filled bytes `0..len` as UTF-8, and transfers its backing buffer
into an owned `str` without copying, failing with `Malformed { at }` on invalid UTF-8 (and
freeing `b`'s buffer). An empty buffer returns `""` and drops any reserved block; a non-empty
buffer retains its capacity on the returned `str` without re-allocating.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let b = std.bytes.Bytes.new()
b.push_str("built in a buffer")
let s: str = std.bytes.Bytes.into_str(b)?
std.sys.Stdio.write_out("$s (${s.len()} bytes)\n")?
let bad = std.bytes.Bytes.new()
bad.push_bytes(b"x\xc3")
try { let _ = std.bytes.Bytes.into_str(bad)? } catch { e => { std.sys.Stdio.write_out("x\\xc3: $e\n")? } }
```

<div class="ref-item" id="std-bytes-Bytes-into_str_lossy" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-into_str_lossy">std.bytes.Bytes.into_str_lossy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L780" target="_blank" rel="noopener" title="std.bytes.Bytes.into_str_lossy on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.into_str_lossy(move b: std.bytes.Bytes) -> str
```

Consumes `b`, validates its filled bytes `0..len` as UTF-8, and transfers its backing buffer
into an owned `str` without copying when valid. On invalid UTF-8, replaces each maximal
ill-formed subsequence with `U+FFFD` (matching [`std.text.from_utf8_lossy`](std-text.html#std-text-from_utf8_lossy)).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let b = std.bytes.Bytes.new()
b.push_bytes(b"ok\xffok")
// The bad byte becomes U+FFFD.
std.sys.Stdio.write_out("${std.bytes.Bytes.into_str_lossy(b)}\n")?
```

<div class="ref-item" id="std-bytes-Bytes-into_vec" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-into_vec">std.bytes.Bytes.into_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L699" target="_blank" rel="noopener" title="std.bytes.Bytes.into_vec on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.into_vec(move b: std.bytes.Bytes) -> Vec<u8>
```

Consumes `b` and returns its filled bytes `0..len` as an owned `Vec<u8>` without copying,
truncating any spare tail in place when `b` is uniquely owned.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let b = std.bytes.Bytes.with_capacity(64)
b.push_str("ab")
b.push_byte(0)
let v: Vec<u8> = std.bytes.Bytes.into_vec(b)
std.sys.Stdio.write_out("${v.len()} bytes: $v\n")?
```

<div class="ref-item" id="std-bytes-Bytes-is_empty" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-is_empty">std.bytes.Bytes.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L75" target="_blank" rel="noopener" title="std.bytes.Bytes.is_empty on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.is_empty(b: std.bytes.Bytes) -> bool
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let b = std.bytes.Bytes.with_capacity(16)
std.sys.Stdio.write_out("${b.is_empty()}\n")?
b.push_byte(0)
std.sys.Stdio.write_out("${b.is_empty()}\n")?
```

<div class="ref-item" id="std-bytes-Bytes-len" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-len">std.bytes.Bytes.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L70" target="_blank" rel="noopener" title="std.bytes.Bytes.len on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.len(b: std.bytes.Bytes) -> u64
```

<div class="ref-item" id="std-bytes-Bytes-new" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-new">std.bytes.Bytes.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L39" target="_blank" rel="noopener" title="std.bytes.Bytes.new on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.new() -> std.bytes.Bytes
```

An empty buffer that grows on its first push.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let b = std.bytes.Bytes.new()
std.sys.Stdio.write_out("len ${b.len()}, cap ${b.cap()}\n")?
b.push_str("hello")
std.sys.Stdio.write_out("len ${b.len()}, cap ${b.cap()}: ${b.to_str()?}\n")?
```

<div class="ref-item" id="std-bytes-Bytes-push_byte" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-push_byte">std.bytes.Bytes.push_byte</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L841" target="_blank" rel="noopener" title="std.bytes.Bytes.push_byte on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.push_byte(mut b: std.bytes.Bytes, x: u8)
```

<div class="ref-item" id="std-bytes-Bytes-push_bytes" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-push_bytes">std.bytes.Bytes.push_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1230" target="_blank" rel="noopener" title="std.bytes.Bytes.push_bytes on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.push_bytes(mut b: std.bytes.Bytes, xs: [u8])
```

<div class="ref-item" id="std-bytes-Bytes-push_hex" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-push_hex">std.bytes.Bytes.push_hex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1318" target="_blank" rel="noopener" title="std.bytes.Bytes.push_hex on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.push_hex(mut b: std.bytes.Bytes, x: u64, width: u64, case: std.enc.Case)
```

Appends `x` as hex digits in `case`, most significant first, zero-filled to at least
`width` (`width = 0` is the shortest spelling, `0` for zero; high digits never truncate),
straight into the spare tail: the one integer hex writer in std, with no temporary.

<div class="ref-item" id="std-bytes-Bytes-push_hex_decoded" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-push_hex_decoded">std.bytes.Bytes.push_hex_decoded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1335" target="_blank" rel="noopener" title="std.bytes.Bytes.push_hex_decoded on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.push_hex_decoded(mut b: std.bytes.Bytes, s: str) -> u64 fails { std.Malformed }
```

Appends the bytes decoded from hex string `s` (either case) straight into `b`'s unzeroed
spare tail without zero-filling it first. Fails `Malformed { at }` at `s.len` on an odd
length or at the first invalid byte offset, leaving `b.len` unchanged so partial or
uninitialized tail bytes are never exposed.

<div class="ref-item" id="std-bytes-Bytes-push_i64" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-push_i64">std.bytes.Bytes.push_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1197" target="_blank" rel="noopener" title="std.bytes.Bytes.push_i64 on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.push_i64(mut b: std.bytes.Bytes, x: i64)
```

Appends a signed decimal integer straight into `b`'s spare tail, including the most negative i64.

<div class="ref-item" id="std-bytes-Bytes-push_scalar" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-push_scalar">std.bytes.Bytes.push_scalar</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1281" target="_blank" rel="noopener" title="std.bytes.Bytes.push_scalar on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.push_scalar(mut b: std.bytes.Bytes, input: u32) -> u64
```

Appends the UTF-8 encoding of scalar `input` (`1` to `4` bytes) and returns how many bytes that
took. Invalid scalars append U+FFFD, matching `std.text.from_scalar`.

<div class="ref-item" id="std-bytes-Bytes-push_str" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-push_str">std.bytes.Bytes.push_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1260" target="_blank" rel="noopener" title="std.bytes.Bytes.push_str on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.push_str(mut b: std.bytes.Bytes, s: str)
```

<div class="ref-item" id="std-bytes-Bytes-push_str_range" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-push_str_range">std.bytes.Bytes.push_str_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1152" target="_blank" rel="noopener" title="std.bytes.Bytes.push_str_range on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.push_str_range(mut b: std.bytes.Bytes, s: str, from: u64, count: u64)
```

Appends `s[from..from + count]` directly into `b` without allocating an intermediate slice.

<div class="ref-item" id="std-bytes-Bytes-push_u16_be" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-push_u16_be">std.bytes.Bytes.push_u16_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1028" target="_blank" rel="noopener" title="std.bytes.Bytes.push_u16_be on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.push_u16_be(mut b: std.bytes.Bytes, v: u16)
```

Appends `v`'s two big-endian bytes in one unaligned store.

<div class="ref-item" id="std-bytes-Bytes-push_u16_le" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-push_u16_le">std.bytes.Bytes.push_u16_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L882" target="_blank" rel="noopener" title="std.bytes.Bytes.push_u16_le on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.push_u16_le(mut b: std.bytes.Bytes, v: u16)
```

Appends `v`'s two little-endian bytes: inline fast path when 2 spare bytes fit, cold reserve otherwise.

<div class="ref-item" id="std-bytes-Bytes-push_u24_be" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-push_u24_be">std.bytes.Bytes.push_u24_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1045" target="_blank" rel="noopener" title="std.bytes.Bytes.push_u24_be on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.push_u24_be(mut b: std.bytes.Bytes, v: u32)
```

Appends the low 24 bits of `v` as three big-endian bytes, ignoring the high byte.

<div class="ref-item" id="std-bytes-Bytes-push_u24_le" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-push_u24_le">std.bytes.Bytes.push_u24_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L910" target="_blank" rel="noopener" title="std.bytes.Bytes.push_u24_le on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.push_u24_le(mut b: std.bytes.Bytes, v: u32)
```

Appends the low 24 bits of `v` as three little-endian bytes, ignoring the high byte.

<div class="ref-item" id="std-bytes-Bytes-push_u32_be" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-push_u32_be">std.bytes.Bytes.push_u32_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1062" target="_blank" rel="noopener" title="std.bytes.Bytes.push_u32_be on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.push_u32_be(mut b: std.bytes.Bytes, v: u32)
```

Appends `v`'s four big-endian bytes in one unaligned store.

<div class="ref-item" id="std-bytes-Bytes-push_u32_le" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-push_u32_le">std.bytes.Bytes.push_u32_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L937" target="_blank" rel="noopener" title="std.bytes.Bytes.push_u32_le on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.push_u32_le(mut b: std.bytes.Bytes, v: u32)
```

Appends `v`'s four little-endian bytes: one reserve, one unaligned word store.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let b = std.bytes.Bytes.new()
b.push_u32_le(1)
b.push_u32_le(0xaabbccdd)
std.sys.Stdio.write_out("${std.enc.hex_str(b.view_of())}\n")?
```

<div class="ref-item" id="std-bytes-Bytes-push_u64" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-push_u64">std.bytes.Bytes.push_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1173" target="_blank" rel="noopener" title="std.bytes.Bytes.push_u64 on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.push_u64(mut b: std.bytes.Bytes, x: u64)
```

Appends an unsigned decimal integer straight into `b`'s spare tail with zero `Arena` or
temporary heap allocation.

<div class="ref-item" id="std-bytes-Bytes-push_u64_be" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-push_u64_be">std.bytes.Bytes.push_u64_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1068" target="_blank" rel="noopener" title="std.bytes.Bytes.push_u64_be on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.push_u64_be(mut b: std.bytes.Bytes, v: u64)
```

Appends `v`'s eight big-endian bytes in one unaligned store.

<div class="ref-item" id="std-bytes-Bytes-push_u64_le" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-push_u64_le">std.bytes.Bytes.push_u64_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L964" target="_blank" rel="noopener" title="std.bytes.Bytes.push_u64_le on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.push_u64_le(mut b: std.bytes.Bytes, v: u64)
```

Appends `v`'s eight little-endian bytes: inline fast path when 8 spare bytes fit, cold reserve otherwise.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let b = std.bytes.Bytes.new()
b.push_u64_le(0x0102030405060708)
std.sys.Stdio.write_out("${std.enc.hex_str(b.view_of())}\n")?
```

<div class="ref-item" id="std-bytes-Bytes-put_u16_be" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-put_u16_be">std.bytes.Bytes.put_u16_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1074" target="_blank" rel="noopener" title="std.bytes.Bytes.put_u16_be on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.put_u16_be(mut b: std.bytes.Bytes, at: u64, v: u16)
```

Overwrites two big-endian bytes at `at..at + 2` within `0..len`, trapping `bounds_check` past `len`.

<div class="ref-item" id="std-bytes-Bytes-put_u16_le" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-put_u16_le">std.bytes.Bytes.put_u16_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L981" target="_blank" rel="noopener" title="std.bytes.Bytes.put_u16_le on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.put_u16_le(mut b: std.bytes.Bytes, at: u64, v: u16)
```

Overwrites two little-endian bytes at `at..at + 2` within `0..len`, trapping `bounds_check` past `len`.

<div class="ref-item" id="std-bytes-Bytes-put_u24_be" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-put_u24_be">std.bytes.Bytes.put_u24_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1081" target="_blank" rel="noopener" title="std.bytes.Bytes.put_u24_be on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.put_u24_be(mut b: std.bytes.Bytes, at: u64, v: u32)
```

Overwrites `at..at + 3` with the low 24 bits of `v` in big-endian order, ignoring the high
byte. Traps `bounds_check` past `len` before writing any byte.

<div class="ref-item" id="std-bytes-Bytes-put_u24_le" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-put_u24_le">std.bytes.Bytes.put_u24_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L992" target="_blank" rel="noopener" title="std.bytes.Bytes.put_u24_le on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.put_u24_le(mut b: std.bytes.Bytes, at: u64, v: u32)
```

Overwrites `at..at + 3` with the low 24 bits of `v` in little-endian order, ignoring the high
byte. Traps `bounds_check` past `len` before writing any byte.

<div class="ref-item" id="std-bytes-Bytes-put_u32_be" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-put_u32_be">std.bytes.Bytes.put_u32_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1097" target="_blank" rel="noopener" title="std.bytes.Bytes.put_u32_be on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.put_u32_be(mut b: std.bytes.Bytes, at: u64, v: u32)
```

Overwrites four big-endian bytes at `at..at + 4` within `0..len`, trapping `bounds_check` past `len`.

<div class="ref-item" id="std-bytes-Bytes-put_u32_le" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-put_u32_le">std.bytes.Bytes.put_u32_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1008" target="_blank" rel="noopener" title="std.bytes.Bytes.put_u32_le on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.put_u32_le(mut b: std.bytes.Bytes, at: u64, v: u32)
```

Overwrites four little-endian bytes at `at..at + 4` within `0..len`, trapping `bounds_check` past `len`.

<div class="ref-item" id="std-bytes-Bytes-put_u64_be" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-put_u64_be">std.bytes.Bytes.put_u64_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1103" target="_blank" rel="noopener" title="std.bytes.Bytes.put_u64_be on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.put_u64_be(mut b: std.bytes.Bytes, at: u64, v: u64)
```

Overwrites eight big-endian bytes at `at..at + 8` within `0..len`, trapping `bounds_check` past `len`.

<div class="ref-item" id="std-bytes-Bytes-put_u64_le" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-put_u64_le">std.bytes.Bytes.put_u64_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1018" target="_blank" rel="noopener" title="std.bytes.Bytes.put_u64_le on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.put_u64_le(mut b: std.bytes.Bytes, at: u64, v: u64)
```

Overwrites eight little-endian bytes at `at..at + 8` within `0..len`, trapping `bounds_check` past `len`.

<div class="ref-item" id="std-bytes-Bytes-read_at" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-read_at">std.bytes.Bytes.read_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1642" target="_blank" rel="noopener" title="std.bytes.Bytes.read_at on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.read_at(mut b: std.bytes.Bytes, raw: i32, at: u64, len: u64) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Appends up to `len` bytes of the file behind raw descriptor `raw`, starting at file offset
`at`, through `pread`, so it neither uses nor moves the descriptor's own offset. Rejects
`at > MAX_FILE_LEN` with `EINVAL` (even when `len == 0`) on all platforms. On POSIX it
clamps the range to `MAX_FILE_LEN - at`, so `at + total` stays non-negative in the `i64`
offset: `at == MAX_FILE_LEN` with `len > 0` returns `0` immediately; Windows `read_at_win`
retains its `total > MAX_FILE_LEN - at` stop without clamping `len` up front or capping a
single call at `MAX_FILE_LEN`, so it invokes `win_pread` once at `at == MAX_FILE_LEN`.
Initially reserves up to `min(len, 65536)` bytes when the spare tail is empty or below half
a chunk and grows geometrically only as bytes arrive (pre-reserved buffers are reused
directly up to `std.os.IO_MAX` per call), so a huge `len` against a small file never
commits it. Continues short reads and retries `EINTR`; returns how many it appended, fewer
than `len` only at end of file or the POSIX file-limit clamp. Bytes appended before another
error stay in `b`. Worker threads can't hold a `linear` `std.os.Fd`, but they can share one
open file by its raw descriptor and each read their own range of it.

<div class="ref-item" id="std-bytes-Bytes-read_from_borrowed_fd" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-read_from_borrowed_fd">std.bytes.Bytes.read_from_borrowed_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1508" target="_blank" rel="noopener" title="std.bytes.Bytes.read_from_borrowed_fd on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.read_from_borrowed_fd(mut b: std.bytes.Bytes, fd: std.os.BorrowedFd, min_spare: u64) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Reads once from borrowed descriptor `fd` straight into `b`'s spare tail, first growing `b` so
at least `min_spare` bytes are free (at least `1` when `min_spare == 0` so a new or full buffer
still issues a non-empty read), and advances `len` over the bytes the kernel wrote (at most
`std.os.IO_MAX`). Returns how many it read; `0` is end of file. Retries `EINTR`; any other
error leaves `b`'s contents and length unchanged (capacity may have grown). Use
[`std.bytes.Bytes.read_from_borrowed_fd_upto`](std-bytes.html#std-bytes-Bytes-read_from_borrowed_fd_upto) when you need a strict cap (including `0`) on
bytes read.

<div class="ref-item" id="std-bytes-Bytes-read_from_borrowed_fd_upto" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-read_from_borrowed_fd_upto">std.bytes.Bytes.read_from_borrowed_fd_upto</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1530" target="_blank" rel="noopener" title="std.bytes.Bytes.read_from_borrowed_fd_upto on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.read_from_borrowed_fd_upto(mut b: std.bytes.Bytes, fd: std.os.BorrowedFd, max_bytes: u64) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Reads once from borrowed descriptor `fd` straight into `b`'s spare tail, capped at
`min(max_bytes, std.os.IO_MAX)` even when `b` holds more spare capacity, and advances `len`
over the bytes the kernel wrote. When `max_bytes == 0`, returns `0` immediately without
reserving or calling [`std.os.BorrowedFd.read`](std-os.html#std-os-BorrowedFd-read) (pass `max_bytes > 0` to distinguish a zero cap
from end of file). Otherwise grows `b` so at least `min(max_bytes, std.os.IO_MAX)` bytes are
free (failing `ENOMEM` when `b.len` plus that cap would overflow `u64`), returns how many bytes
it read (`0` is end of file), retries `EINTR`, and leaves `b`'s contents unchanged on any other
error.

<div class="ref-item" id="std-bytes-Bytes-read_from_fd" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-read_from_fd">std.bytes.Bytes.read_from_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1518" target="_blank" rel="noopener" title="std.bytes.Bytes.read_from_fd on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.read_from_fd(mut b: std.bytes.Bytes, fd: std.os.Fd, min_spare: u64) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Reads once from `fd` straight into `b`'s spare tail; owning-descriptor counterpart of
[`std.bytes.Bytes.read_from_borrowed_fd`](std-bytes.html#std-bytes-Bytes-read_from_borrowed_fd). Use [`std.bytes.Bytes.read_from_fd_upto`](std-bytes.html#std-bytes-Bytes-read_from_fd_upto) when you
need a strict cap (including `0`) on bytes read.

<div class="ref-item" id="std-bytes-Bytes-read_from_fd_upto" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-read_from_fd_upto">std.bytes.Bytes.read_from_fd_upto</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1543" target="_blank" rel="noopener" title="std.bytes.Bytes.read_from_fd_upto on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.read_from_fd_upto(mut b: std.bytes.Bytes, fd: std.os.Fd, max_bytes: u64) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Reads once from `fd` straight into `b`'s spare tail, capped at `min(max_bytes, std.os.IO_MAX)`;
owning-descriptor counterpart of [`std.bytes.Bytes.read_from_borrowed_fd_upto`](std-bytes.html#std-bytes-Bytes-read_from_borrowed_fd_upto).

<div class="ref-item" id="std-bytes-Bytes-recv_from_fd" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-recv_from_fd">std.bytes.Bytes.recv_from_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1568" target="_blank" rel="noopener" title="std.bytes.Bytes.recv_from_fd on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.recv_from_fd(mut b: std.bytes.Bytes, fd: std.os.Fd, probe: u64) -> std.sys.DatagramInfo needs { std.os.Libc } fails { std.os.Errno }
```

Receives one IPv4 or IPv6 datagram from socket `fd` straight into `b`'s spare tail, first
growing `b` so at least `probe` bytes are free, and advances `len` over exactly the bytes the
kernel wrote (at most `min(probe, std.os.IO_MAX)`; `0` is a valid empty datagram, not EOF).
The tail is never zero-filled first and nothing past the received bytes is published, so a
40-byte packet costs 40 bytes, not `probe`. Retries `EINTR`; any other error leaves `b`
unchanged. POSIX only: fails `ENOSYS` before reserving on Windows and WASM (see
[`std.os.recv_from_slice`](std-os.html#std-os-recv_from_slice)).

<div class="ref-item" id="std-bytes-Bytes-reserve" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-reserve">std.bytes.Bytes.reserve</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L205" target="_blank" rel="noopener" title="std.bytes.Bytes.reserve on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.reserve(mut b: std.bytes.Bytes, spare: u64)
```

Makes room for `spare` bytes past `len`, growing through [`std.bytes.Bytes.grow`](std-bytes.html#std-bytes-Bytes-grow) when the
block is full. `@inline` so a push is one `len + spare <= cap` compare and its store, never a
call a byte.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let b = std.bytes.Bytes.new()
b.reserve(100)
std.sys.Stdio.write_out("len ${b.len()}, room for 100: ${b.cap() >= 100}\n")?
```

<div class="ref-item" id="std-bytes-Bytes-resize" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-resize">std.bytes.Bytes.resize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L97" target="_blank" rel="noopener" title="std.bytes.Bytes.resize on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.resize(mut b: std.bytes.Bytes, new_len: u64, fill: u8)
```

Sets `b`'s filled length to `new_len`, truncating in place when `new_len <= len` and
filling `len..new_len` with `fill` when growing so spare capacity is never exposed uninitialized.

<div class="ref-item" id="std-bytes-Bytes-set" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-set">std.bytes.Bytes.set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L819" target="_blank" rel="noopener" title="std.bytes.Bytes.set on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.set(mut b: std.bytes.Bytes, i: u64, v: u8)
```

Writes `v` at byte `i`. Traps `bounds_check` at or past `len`, like [`std.bytes.Bytes.byte`](std-bytes.html#std-bytes-Bytes-byte).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let b = std.bytes.Bytes.new()
b.push_str("cat")
b.set(0, 'b')
std.sys.Stdio.write_out("${b.to_str()?}\n")?
```

<div class="ref-item" id="std-bytes-Bytes-slice_mut" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-slice_mut">std.bytes.Bytes.slice_mut</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L742" target="_blank" rel="noopener" title="std.bytes.Bytes.slice_mut on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.slice_mut(mut b: std.bytes.Bytes, from: u64, to: u64) -> [u8]
```

Mutable view of initialized bytes `from..to` (`from <= to <= len`). Traps `bounds_check` past `len`.

<div class="ref-item" id="std-bytes-Bytes-to_str" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-to_str">std.bytes.Bytes.to_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L755" target="_blank" rel="noopener" title="std.bytes.Bytes.to_str on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.to_str(b: std.bytes.Bytes) -> str fails { std.Malformed }
```

Validates filled bytes `0..len` as UTF-8 and copies them into an owned `str`, failing with
`Malformed { at }` on invalid UTF-8. Prefer [`std.bytes.Bytes.into_str`](std-bytes.html#std-bytes-Bytes-into_str) when `b` is no longer
needed.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let b = std.bytes.Bytes.new()
b.push_str("copy me")
let s = b.to_str()?
// `b` is still usable after the copy.
b.push_str("!")
std.sys.Stdio.write_out("$s / ${b.to_str()?}\n")?
```

<div class="ref-item" id="std-bytes-Bytes-to_str_ascii" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-to_str_ascii">std.bytes.Bytes.to_str_ascii</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L805" target="_blank" rel="noopener" title="std.bytes.Bytes.to_str_ascii on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.to_str_ascii(b: std.bytes.Bytes) -> str fails { std.Malformed }
```

[`std.bytes.to_str_ascii`](std-bytes.html#std-bytes-to_str_ascii) over the filled bytes `0..len`, ignoring any spare tail.

<div class="ref-item" id="std-bytes-Bytes-to_str_range" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-to_str_range">std.bytes.Bytes.to_str_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L799" target="_blank" rel="noopener" title="std.bytes.Bytes.to_str_range on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.to_str_range(b: std.bytes.Bytes, from: u64, to: u64) -> str fails { std.Malformed }
```

Validates `from..to` (`from <= to <= len`) as UTF-8 and copies them into an owned `str`,
trapping `bounds_check` past `len` and failing with `Malformed { at }` on invalid UTF-8.

<div class="ref-item" id="std-bytes-Bytes-truncate" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-truncate">std.bytes.Bytes.truncate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L91" target="_blank" rel="noopener" title="std.bytes.Bytes.truncate on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.truncate(mut b: std.bytes.Bytes, len: u64)
```

Keeps the first `len` bytes and the capacity, like [`std.bytes.Bytes.clear`](std-bytes.html#std-bytes-Bytes-clear).

<div class="ref-item" id="std-bytes-Bytes-truncate_zeroize" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-truncate_zeroize">std.bytes.Bytes.truncate_zeroize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L162" target="_blank" rel="noopener" title="std.bytes.Bytes.truncate_zeroize on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.truncate_zeroize(mut b: std.bytes.Bytes, len: u64)
```

Wipes `len..b.len` via volatile memset and truncates `b` to `len`.

<div class="ref-item" id="std-bytes-Bytes-view_of" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-view_of">std.bytes.Bytes.view_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L679" target="_blank" rel="noopener" title="std.bytes.Bytes.view_of on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.view_of(b: std.bytes.Bytes) -> [u8]
```

The filled bytes `0..len`, without copying them.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let b = std.bytes.Bytes.with_capacity(64)
b.push_str("abc")
// Only the filled bytes, not the capacity.
let v: [u8] = b.view_of()
std.sys.Stdio.write_out("${v.len()} bytes: ${std.enc.hex_str(v)}\n")?
```

<div class="ref-item" id="std-bytes-Bytes-view_range" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-view_range">std.bytes.Bytes.view_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L731" target="_blank" rel="noopener" title="std.bytes.Bytes.view_range on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.view_range(b: std.bytes.Bytes, from: u64, to: u64) -> [u8]
```

Subslice `from..to` of filled bytes `0..len`, without copying. Traps `bounds_check` past `len`.

<div class="ref-item" id="std-bytes-Bytes-view_span" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-view_span">std.bytes.Bytes.view_span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L723" target="_blank" rel="noopener" title="std.bytes.Bytes.view_span on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.view_span(b: std.bytes.Bytes, s: std.bytes.Span) -> [u8]
```

The bytes `s` covers, without copying them. Traps `bounds_check` when `s` ends past `len`.

<div class="ref-item" id="std-bytes-Bytes-with_capacity" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-with_capacity">std.bytes.Bytes.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L43" target="_blank" rel="noopener" title="std.bytes.Bytes.with_capacity on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.with_capacity(cap: u64) -> std.bytes.Bytes
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let b = std.bytes.Bytes.with_capacity(100)
std.sys.Stdio.write_out("len ${b.len()}, cap ${b.cap()}\n")?
b.push_str("abc")
std.sys.Stdio.write_out("len ${b.len()}, cap ${b.cap()}\n")?
```

<div class="ref-item" id="std-bytes-Bytes-write_spare" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-write_spare">std.bytes.Bytes.write_spare</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L632" target="_blank" rel="noopener" title="std.bytes.Bytes.write_spare on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.write_spare(mut b: std.bytes.Bytes, max_add: u64, f: |mut std.bytes.SpareWriter| -> () fails E) -> u64 fails E
```

Reserves room for `max_add` bytes past `len` without zero-filling them, hands `f` a write-only
[`std.bytes.SpareWriter`](std-bytes.html#std-bytes-SpareWriter) bounded to `max_add` bytes, and commits the cursor's written count on
success. Unwritten tail bytes are never readable or committable. If `f` fails or exits early,
`b` is restored to its prior length. Traps `integer_overflow` if `len + max_add` overflows.

<div class="ref-item" id="std-bytes-Bytes-zeroed" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-zeroed">std.bytes.Bytes.zeroed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L61" target="_blank" rel="noopener" title="std.bytes.Bytes.zeroed on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.zeroed(len: u64) -> std.bytes.Bytes
```

`len` zero-filled bytes (`0..len` initialized to `0u8`). An empty request allocates nothing.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let b = std.bytes.Bytes.zeroed(4)
std.sys.Stdio.write_out("len ${b.len()}: ${std.enc.hex_str(b.view_of())}\n")?
```

<div class="ref-item" id="std-bytes-Bytes-zeroize" data-of="std.bytes.Bytes"><a class="ref-name" href="#std-bytes-Bytes-zeroize">std.bytes.Bytes.zeroize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L127" target="_blank" rel="noopener" title="std.bytes.Bytes.zeroize on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.Bytes.zeroize(mut b: std.bytes.Bytes)
```

Wipes the full backing block via volatile memset and resets `len` to `0`, keeping `cap`.
A buffer adopted by [`std.bytes.Bytes.from_vec`](std-bytes.html#std-bytes-Bytes-from_vec) can own a block larger than `cap` (a `Vec`
shortened by `truncate`, `pop` or `clear`), so its spare tail is wiped too.

</div>

<div class="ref-item" id="std-bytes-ByteSet"><a class="ref-name" href="#std-bytes-ByteSet">std.bytes.ByteSet</a><a class="ref-of" href="#of-std-bytes-ByteSet">13 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/set.blood#L28" target="_blank" rel="noopener" title="std.bytes.ByteSet on GitHub">std/bytes/set.blood ↗</a></div>

```blood sig
pub struct std.bytes.ByteSet
```

A precomputed 256-bit byte set with 16-byte nibble lookup tables (`lo_lut`, `hi_lut`) for
`std.simd` `swizzle` (`vpshufb` / `tbl1` / `i8x16.swizzle`) character-class scanning.

Any ASCII subset (at most 8 high-nibble rows) and any full-byte set whose non-zero high-nibble
rows or low-nibble columns partition into at most 8 equivalence classes automatically takes
`std.bytes.ByteSetMode.NibbleLut`; arbitrary >8-class byte sets fall back cleanly to
`std.bytes.ByteSetMode.Bitmap`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let vowels = std.bytes.ByteSet.of(b"aeiou")
std.sys.Stdio.write_out("e: ${vowels.contains('e')}, x: ${vowels.contains('x')}\n")?
let d = b"rhythm and blues"
if vowels.find_first(d, 0) is .Some(i) {
    std.sys.Stdio.write_out("first vowel at $i\n")?
}
```

<div class="ref-members" id="of-std-bytes-ByteSet">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-bytes-ByteSet-ascii_ctrl_or" data-of="std.bytes.ByteSet"><a class="ref-name" href="#std-bytes-ByteSet-ascii_ctrl_or">std.bytes.ByteSet.ascii_ctrl_or</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/set.blood#L339" target="_blank" rel="noopener" title="std.bytes.ByteSet.ascii_ctrl_or on GitHub">std/bytes/set.blood ↗</a></div>

```blood sig
pub fn std.bytes.ByteSet.ascii_ctrl_or(extra: [u8]) -> std.bytes.ByteSet
```

A byte set containing all ASCII control bytes `0x00..=0x1F` plus every byte in `extra`
(`const`-compatible: ideal for Windows invalid path characters `<>:"/\|?*`, JSON escapes `"\`,
and HTTP/URI control+delimiter sets).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
// The bytes a JSON string must escape.
let esc = std.bytes.ByteSet.ascii_ctrl_or(b"\"\\")
let d = b"say \"hi\"\n"
if esc.find_first(d, 0) is .Some(i) {
    std.sys.Stdio.write_out("first to escape at $i\n")?
}
std.sys.Stdio.write_out("tab: ${esc.contains('\t')}, 'a': ${esc.contains('a')}\n")?
```

<div class="ref-item" id="std-bytes-ByteSet-bitmap" data-of="std.bytes.ByteSet"><a class="ref-name" href="#std-bytes-ByteSet-bitmap">std.bytes.ByteSet.bitmap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/set.blood#L57" target="_blank" rel="noopener" title="std.bytes.ByteSet.bitmap on GitHub">std/bytes/set.blood ↗</a></div>

```blood sig
pub fn std.bytes.ByteSet.bitmap(set: std.bytes.ByteSet) -> [u64; 4]
```

The canonical 256-bit membership bitmap of `set` (`4 x u64` little-endian bit words).

<div class="ref-item" id="std-bytes-ByteSet-contains" data-of="std.bytes.ByteSet"><a class="ref-name" href="#std-bytes-ByteSet-contains">std.bytes.ByteSet.contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/set.blood#L361" target="_blank" rel="noopener" title="std.bytes.ByteSet.contains on GitHub">std/bytes/set.blood ↗</a></div>

```blood sig
pub fn std.bytes.ByteSet.contains(set: std.bytes.ByteSet, b: u8) -> bool
```

Whether `b` is a member of `set`.

<div class="ref-item" id="std-bytes-ByteSet-contains_any" data-of="std.bytes.ByteSet"><a class="ref-name" href="#std-bytes-ByteSet-contains_any">std.bytes.ByteSet.contains_any</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/set.blood#L663" target="_blank" rel="noopener" title="std.bytes.ByteSet.contains_any on GitHub">std/bytes/set.blood ↗</a></div>

```blood sig
pub fn std.bytes.ByteSet.contains_any(set: std.bytes.ByteSet, data: [u8]) -> bool
```

Whether `data` contains any byte in `set`.

<div class="ref-item" id="std-bytes-ByteSet-find_first" data-of="std.bytes.ByteSet"><a class="ref-name" href="#std-bytes-ByteSet-find_first">std.bytes.ByteSet.find_first</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/set.blood#L620" target="_blank" rel="noopener" title="std.bytes.ByteSet.find_first on GitHub">std/bytes/set.blood ↗</a></div>

```blood sig
pub fn std.bytes.ByteSet.find_first(set: std.bytes.ByteSet, data: [u8], from: u64) -> Option<u64>
```

The offset of the first byte in `data[from..]` belonging to `set`, or `None` when none match
or `from >= data.len`.

<div class="ref-item" id="std-bytes-ByteSet-find_first_not" data-of="std.bytes.ByteSet"><a class="ref-name" href="#std-bytes-ByteSet-find_first_not">std.bytes.ByteSet.find_first_not</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/set.blood#L645" target="_blank" rel="noopener" title="std.bytes.ByteSet.find_first_not on GitHub">std/bytes/set.blood ↗</a></div>

```blood sig
pub fn std.bytes.ByteSet.find_first_not(set: std.bytes.ByteSet, data: [u8], from: u64) -> Option<u64>
```

The offset of the first byte in `data[from..]` NOT belonging to `set`, or `None` when every
byte in `data[from..]` belongs to `set` or `from >= data.len`.

<div class="ref-item" id="std-bytes-ByteSet-from_bitmap" data-of="std.bytes.ByteSet"><a class="ref-name" href="#std-bytes-ByteSet-from_bitmap">std.bytes.ByteSet.from_bitmap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/set.blood#L219" target="_blank" rel="noopener" title="std.bytes.ByteSet.from_bitmap on GitHub">std/bytes/set.blood ↗</a></div>

```blood sig
pub fn std.bytes.ByteSet.from_bitmap(bitmap: [u64; 4]) -> std.bytes.ByteSet
```

Builds a canonical [`std.bytes.ByteSet`](std-bytes.html#std-bytes-ByteSet) directly from a 256-bit membership bitmap.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
// Bits 48 to 57 of the first word are the bytes '0' to '9'.
let digits = std.bytes.ByteSet.from_bitmap([0x03ff_0000_0000_0000u64, 0, 0, 0])
std.sys.Stdio.write_out("'5': ${digits.contains('5')}, 'a': ${digits.contains('a')}\n")?
```

<div class="ref-item" id="std-bytes-ByteSet-mode" data-of="std.bytes.ByteSet"><a class="ref-name" href="#std-bytes-ByteSet-mode">std.bytes.ByteSet.mode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/set.blood#L51" target="_blank" rel="noopener" title="std.bytes.ByteSet.mode on GitHub">std/bytes/set.blood ↗</a></div>

```blood sig
pub fn std.bytes.ByteSet.mode(set: std.bytes.ByteSet) -> std.bytes.ByteSetMode
```

The public classification mode selected for `set`. Sets with `<= 16` members and distinct
low nibbles (including some `std.bytes.ByteSetMode.Bitmap` sets) internally reuse `lo_lut`
for a single-swizzle exact-match fast path without changing `mode()` or struct size (72 B).

<div class="ref-item" id="std-bytes-ByteSet-new" data-of="std.bytes.ByteSet"><a class="ref-name" href="#std-bytes-ByteSet-new">std.bytes.ByteSet.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/set.blood#L301" target="_blank" rel="noopener" title="std.bytes.ByteSet.new on GitHub">std/bytes/set.blood ↗</a></div>

```blood sig
pub fn std.bytes.ByteSet.new() -> std.bytes.ByteSet
```

An empty byte set matching no byte.

<div class="ref-item" id="std-bytes-ByteSet-nibble_luts" data-of="std.bytes.ByteSet"><a class="ref-name" href="#std-bytes-ByteSet-nibble_luts">std.bytes.ByteSet.nibble_luts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/set.blood#L64" target="_blank" rel="noopener" title="std.bytes.ByteSet.nibble_luts on GitHub">std/bytes/set.blood ↗</a></div>

```blood sig
pub fn std.bytes.ByteSet.nibble_luts(set: std.bytes.ByteSet) -> ([u8; 16], [u8; 16])
```

The 16-byte low- and high-nibble lookup tables `(lo_lut, hi_lut)` for
`set.mode()` != `std.bytes.ByteSetMode.Bitmap`.

<div class="ref-item" id="std-bytes-ByteSet-of" data-of="std.bytes.ByteSet"><a class="ref-name" href="#std-bytes-ByteSet-of">std.bytes.ByteSet.of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/set.blood#L306" target="_blank" rel="noopener" title="std.bytes.ByteSet.of on GitHub">std/bytes/set.blood ↗</a></div>

```blood sig
pub fn std.bytes.ByteSet.of(bytes: [u8]) -> std.bytes.ByteSet
```

A byte set containing every byte in `bytes` (`const`-compatible).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let seps = std.bytes.ByteSet.of(b",; ")
std.sys.Stdio.write_out("';': ${seps.contains(';')}, '.': ${seps.contains('.')}\n")?
std.sys.Stdio.write_out("any in \"a;b\": ${seps.contains_any(b"a;b")}\n")?
```

<div class="ref-item" id="std-bytes-ByteSet-range" data-of="std.bytes.ByteSet"><a class="ref-name" href="#std-bytes-ByteSet-range">std.bytes.ByteSet.range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/set.blood#L315" target="_blank" rel="noopener" title="std.bytes.ByteSet.range on GitHub">std/bytes/set.blood ↗</a></div>

```blood sig
pub fn std.bytes.ByteSet.range(lo: u8, hi: u8) -> std.bytes.ByteSet
```

A byte set containing the inclusive byte range `lo..=hi` (empty when `lo > hi`, `const`-compatible).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let digits = std.bytes.ByteSet.range('0', '9')
let d = b"order 66"
if digits.find_first(d, 0) is .Some(i) {
    std.sys.Stdio.write_out("first digit at $i\n")?
}
std.sys.Stdio.write_out("'a' in 0-9: ${digits.contains('a')}\n")?
```

<div class="ref-item" id="std-bytes-ByteSet-union" data-of="std.bytes.ByteSet"><a class="ref-name" href="#std-bytes-ByteSet-union">std.bytes.ByteSet.union</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/set.blood#L327" target="_blank" rel="noopener" title="std.bytes.ByteSet.union on GitHub">std/bytes/set.blood ↗</a></div>

```blood sig
pub fn std.bytes.ByteSet.union(a: std.bytes.ByteSet, b: std.bytes.ByteSet) -> std.bytes.ByteSet
```

The set union of `a` and `b` (`const`-compatible).

</div>

<div class="ref-item" id="std-bytes-Hits"><a class="ref-name" href="#std-bytes-Hits">std.bytes.Hits</a><a class="ref-of" href="#of-std-bytes-Hits">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/ops.blood#L335" target="_blank" rel="noopener" title="std.bytes.Hits on GitHub">std/bytes/ops.blood ↗</a></div>

```blood sig
pub struct std.bytes.Hits { c: u8, base: u64, mask: u64, ahead: u64 }
```

A cursor over the offsets of one byte in a view, in order. Reads a 64-byte `mask64` at a time
and yields hits via `trailing_zeros`, so a step costs one hit, not one byte.

- `base: u64`: Where the block in `mask` starts.
- `mask: u64`: That block's hits not given yet, a bit each.
- `ahead: u64`: Where the next block starts.

<div class="ref-members" id="of-std-bytes-Hits">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-bytes-Hits-next" data-of="std.bytes.Hits"><a class="ref-name" href="#std-bytes-Hits-next">std.bytes.Hits.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/ops.blood#L353" target="_blank" rel="noopener" title="std.bytes.Hits.next on GitHub">std/bytes/ops.blood ↗</a></div>

```blood sig
pub fn std.bytes.Hits.next(mut h: std.bytes.Hits, d: [u8]) -> Option<u64>
```

The next hit in `d`, or None after the last. A trailing block under 64 bytes scans byte-wise.
hand: `d` comes with every call until a struct can hold a view.

</div>

<div class="ref-item" id="std-bytes-Reader"><a class="ref-name" href="#std-bytes-Reader">std.bytes.Reader</a><a class="ref-of" href="#of-std-bytes-Reader">24 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L19" target="_blank" rel="noopener" title="std.bytes.Reader on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub struct std.bytes.Reader
```

A zero-allocation, `Copy` read cursor over a borrowed `[u8]` slice.

Invariant: `0 <= pos <= bytes.len()`. Fields are private so callers cannot advance past the
end; copy a `Reader` value directly to bookmark and rewind a position.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
// A record: u16 big-endian id, u8 name length, then the name.
let r = std.bytes.Reader.new(b"\x01\x02\x03abcXYZ")
let id = r.u16_be() ?? 0
let n = r.u8() ?? 0
let name = r.take(n.to_u64()) ?? b""
std.sys.Stdio.write_out("id $id, name ${std.bytes.to_str(name)?}, ${r.remaining()} bytes left\n")?
std.sys.Stdio.write_out("u32 past the end: ${r.u32_le() is .None}\n")?
```

<div class="ref-members" id="of-std-bytes-Reader">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-bytes-Reader-bool" data-of="std.bytes.Reader"><a class="ref-name" href="#std-bytes-Reader-bool">std.bytes.Reader.bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L129" target="_blank" rel="noopener" title="std.bytes.Reader.bool on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Reader.bool(mut r: std.bytes.Reader) -> Option<bool>
```

Reads a canonical boolean byte (`0` -> `false`, `1` -> `true`) and advances `r` by 1, or
returns `.None` without moving `r` at EOF or when the byte is `>= 2` (matching `bind.Pack`
for `bool`).

<div class="ref-item" id="std-bytes-Reader-i16_be" data-of="std.bytes.Reader"><a class="ref-name" href="#std-bytes-Reader-i16_be">std.bytes.Reader.i16_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L151" target="_blank" rel="noopener" title="std.bytes.Reader.i16_be on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Reader.i16_be(mut r: std.bytes.Reader) -> Option<i16>
```

Reads a big-endian two's-complement `i16` and advances `r` by 2, or returns `.None` without moving `r`.

<div class="ref-item" id="std-bytes-Reader-i16_le" data-of="std.bytes.Reader"><a class="ref-name" href="#std-bytes-Reader-i16_le">std.bytes.Reader.i16_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L145" target="_blank" rel="noopener" title="std.bytes.Reader.i16_le on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Reader.i16_le(mut r: std.bytes.Reader) -> Option<i16>
```

Reads a little-endian two's-complement `i16` and advances `r` by 2, or returns `.None` without moving `r`.

<div class="ref-item" id="std-bytes-Reader-i32_be" data-of="std.bytes.Reader"><a class="ref-name" href="#std-bytes-Reader-i32_be">std.bytes.Reader.i32_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L163" target="_blank" rel="noopener" title="std.bytes.Reader.i32_be on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Reader.i32_be(mut r: std.bytes.Reader) -> Option<i32>
```

Reads a big-endian two's-complement `i32` and advances `r` by 4, or returns `.None` without moving `r`.

<div class="ref-item" id="std-bytes-Reader-i32_le" data-of="std.bytes.Reader"><a class="ref-name" href="#std-bytes-Reader-i32_le">std.bytes.Reader.i32_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L157" target="_blank" rel="noopener" title="std.bytes.Reader.i32_le on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Reader.i32_le(mut r: std.bytes.Reader) -> Option<i32>
```

Reads a little-endian two's-complement `i32` and advances `r` by 4, or returns `.None` without moving `r`.

<div class="ref-item" id="std-bytes-Reader-i64_be" data-of="std.bytes.Reader"><a class="ref-name" href="#std-bytes-Reader-i64_be">std.bytes.Reader.i64_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L175" target="_blank" rel="noopener" title="std.bytes.Reader.i64_be on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Reader.i64_be(mut r: std.bytes.Reader) -> Option<i64>
```

Reads a big-endian two's-complement `i64` and advances `r` by 8, or returns `.None` without moving `r`.

<div class="ref-item" id="std-bytes-Reader-i64_le" data-of="std.bytes.Reader"><a class="ref-name" href="#std-bytes-Reader-i64_le">std.bytes.Reader.i64_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L169" target="_blank" rel="noopener" title="std.bytes.Reader.i64_le on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Reader.i64_le(mut r: std.bytes.Reader) -> Option<i64>
```

Reads a little-endian two's-complement `i64` and advances `r` by 8, or returns `.None` without moving `r`.

<div class="ref-item" id="std-bytes-Reader-i8" data-of="std.bytes.Reader"><a class="ref-name" href="#std-bytes-Reader-i8">std.bytes.Reader.i8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L139" target="_blank" rel="noopener" title="std.bytes.Reader.i8 on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Reader.i8(mut r: std.bytes.Reader) -> Option<i8>
```

Reads a two's-complement `i8` and advances `r` by 1, or returns `.None` without moving `r`.

<div class="ref-item" id="std-bytes-Reader-is_empty" data-of="std.bytes.Reader"><a class="ref-name" href="#std-bytes-Reader-is_empty">std.bytes.Reader.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L45" target="_blank" rel="noopener" title="std.bytes.Reader.is_empty on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Reader.is_empty(r: std.bytes.Reader) -> bool
```

True iff no unread bytes remain.

<div class="ref-item" id="std-bytes-Reader-new" data-of="std.bytes.Reader"><a class="ref-name" href="#std-bytes-Reader-new">std.bytes.Reader.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L26" target="_blank" rel="noopener" title="std.bytes.Reader.new on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Reader.new(bytes: [u8]) -> std.bytes.Reader
```

Creates a reader positioned at byte `0` of `bytes`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let r = std.bytes.Reader.new(b"\x07\x01\x02")
std.sys.Stdio.write_out("pos ${r.pos()}, ${r.remaining()} left\n")?
let first = r.u8() ?? 0
std.sys.Stdio.write_out("read $first, now pos ${r.pos()}\n")?
```

<div class="ref-item" id="std-bytes-Reader-peek_u8" data-of="std.bytes.Reader"><a class="ref-name" href="#std-bytes-Reader-peek_u8">std.bytes.Reader.peek_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L58" target="_blank" rel="noopener" title="std.bytes.Reader.peek_u8 on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Reader.peek_u8(r: std.bytes.Reader) -> Option<u8>
```

Returns the next byte without advancing `r`, or `.None` at EOF.

<div class="ref-item" id="std-bytes-Reader-pos" data-of="std.bytes.Reader"><a class="ref-name" href="#std-bytes-Reader-pos">std.bytes.Reader.pos</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L32" target="_blank" rel="noopener" title="std.bytes.Reader.pos on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Reader.pos(r: std.bytes.Reader) -> u64
```

Current byte offset from the start of the underlying slice.

<div class="ref-item" id="std-bytes-Reader-remaining" data-of="std.bytes.Reader"><a class="ref-name" href="#std-bytes-Reader-remaining">std.bytes.Reader.remaining</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L38" target="_blank" rel="noopener" title="std.bytes.Reader.remaining on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Reader.remaining(r: std.bytes.Reader) -> u64
```

Number of unread bytes remaining.

<div class="ref-item" id="std-bytes-Reader-seek" data-of="std.bytes.Reader"><a class="ref-name" href="#std-bytes-Reader-seek">std.bytes.Reader.seek</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L205" target="_blank" rel="noopener" title="std.bytes.Reader.seek on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Reader.seek(mut r: std.bytes.Reader, at: u64) -> Option<()>
```

Moves `r` to absolute byte offset `at`, or returns `.None` without moving `r` when `at` lies
past the end of the underlying slice. Seeking to `r.view_of().len()` places `r` at EOF.

<div class="ref-item" id="std-bytes-Reader-skip" data-of="std.bytes.Reader"><a class="ref-name" href="#std-bytes-Reader-skip">std.bytes.Reader.skip</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L196" target="_blank" rel="noopener" title="std.bytes.Reader.skip on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Reader.skip(mut r: std.bytes.Reader, n: u64) -> Option<()>
```

Advances `r` by `n` bytes, or returns `.None` without moving `r` when fewer than `n` bytes
remain. `n` is compared against `remaining()` so `pos + n` never overflows; `skip(0)` succeeds
even at EOF.

<div class="ref-item" id="std-bytes-Reader-take" data-of="std.bytes.Reader"><a class="ref-name" href="#std-bytes-Reader-take">std.bytes.Reader.take</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L184" target="_blank" rel="noopener" title="std.bytes.Reader.take on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Reader.take(mut r: std.bytes.Reader, n: u64) -> Option<[u8]>
```

Borrows the next `n` bytes and advances `r` by `n`, or returns `.None` without moving `r` when
fewer than `n` bytes remain. The returned slice borrows from `r` (finish using it before the
next mutating call on `r`). `n` is compared against `remaining()` so `pos + n` never overflows;
`take(0)` succeeds with an empty slice even at EOF.

<div class="ref-item" id="std-bytes-Reader-u16_be" data-of="std.bytes.Reader"><a class="ref-name" href="#std-bytes-Reader-u16_be">std.bytes.Reader.u16_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L82" target="_blank" rel="noopener" title="std.bytes.Reader.u16_be on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Reader.u16_be(mut r: std.bytes.Reader) -> Option<u16>
```

Reads a big-endian `u16` and advances `r` by 2, or returns `.None` without moving `r`.

<div class="ref-item" id="std-bytes-Reader-u16_le" data-of="std.bytes.Reader"><a class="ref-name" href="#std-bytes-Reader-u16_le">std.bytes.Reader.u16_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L73" target="_blank" rel="noopener" title="std.bytes.Reader.u16_le on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Reader.u16_le(mut r: std.bytes.Reader) -> Option<u16>
```

Reads a little-endian `u16` and advances `r` by 2, or returns `.None` without moving `r`.

<div class="ref-item" id="std-bytes-Reader-u32_be" data-of="std.bytes.Reader"><a class="ref-name" href="#std-bytes-Reader-u32_be">std.bytes.Reader.u32_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L100" target="_blank" rel="noopener" title="std.bytes.Reader.u32_be on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Reader.u32_be(mut r: std.bytes.Reader) -> Option<u32>
```

Reads a big-endian `u32` and advances `r` by 4, or returns `.None` without moving `r`.

<div class="ref-item" id="std-bytes-Reader-u32_le" data-of="std.bytes.Reader"><a class="ref-name" href="#std-bytes-Reader-u32_le">std.bytes.Reader.u32_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L91" target="_blank" rel="noopener" title="std.bytes.Reader.u32_le on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Reader.u32_le(mut r: std.bytes.Reader) -> Option<u32>
```

Reads a little-endian `u32` and advances `r` by 4, or returns `.None` without moving `r`.

<div class="ref-item" id="std-bytes-Reader-u64_be" data-of="std.bytes.Reader"><a class="ref-name" href="#std-bytes-Reader-u64_be">std.bytes.Reader.u64_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L118" target="_blank" rel="noopener" title="std.bytes.Reader.u64_be on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Reader.u64_be(mut r: std.bytes.Reader) -> Option<u64>
```

Reads a big-endian `u64` and advances `r` by 8, or returns `.None` without moving `r`.

<div class="ref-item" id="std-bytes-Reader-u64_le" data-of="std.bytes.Reader"><a class="ref-name" href="#std-bytes-Reader-u64_le">std.bytes.Reader.u64_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L109" target="_blank" rel="noopener" title="std.bytes.Reader.u64_le on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Reader.u64_le(mut r: std.bytes.Reader) -> Option<u64>
```

Reads a little-endian `u64` and advances `r` by 8, or returns `.None` without moving `r`.

<div class="ref-item" id="std-bytes-Reader-u8" data-of="std.bytes.Reader"><a class="ref-name" href="#std-bytes-Reader-u8">std.bytes.Reader.u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L64" target="_blank" rel="noopener" title="std.bytes.Reader.u8 on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Reader.u8(mut r: std.bytes.Reader) -> Option<u8>
```

Reads one byte and advances `r` by 1, or returns `.None` at EOF without moving `r`.

<div class="ref-item" id="std-bytes-Reader-view_of" data-of="std.bytes.Reader"><a class="ref-name" href="#std-bytes-Reader-view_of">std.bytes.Reader.view_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L52" target="_blank" rel="noopener" title="std.bytes.Reader.view_of on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Reader.view_of(r: std.bytes.Reader) -> [u8]
```

Borrows the full underlying slice from byte `0` without copying or moving `r`. Finish using the
returned slice before the next mutating call on `r`.

</div>

<div class="ref-item" id="std-bytes-Span"><a class="ref-name" href="#std-bytes-Span">std.bytes.Span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L23" target="_blank" rel="noopener" title="std.bytes.Span on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub struct std.bytes.Span { off: u32, len: u32 }
```

A byte range inside a `Bytes`, as offsets rather than a slice. Growing or appending keeps
earlier spans valid across reallocation, whereas compacting with `Bytes.consume` drops the
prefix and shifts any remaining tail left to offset `0` without adjusting saved `Span` values;
subtract `count` from surviving offsets, or discard or re-parse spans afterward.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let b = std.bytes.Bytes.new()
b.push_str("name=blood")
let key = std.bytes.Span { off: 0, len: 4 }
let value = std.bytes.Span { off: 5, len: 5 }
// Spans are offsets, so they stay valid after the buffer grows.
b.push_str(" and much more text to make it grow")
std.sys.Stdio.write_out("${std.bytes.to_str(b.view_span(key))?} = ${std.bytes.to_str(b.view_span(value))?}\n")?
```

<div class="ref-item" id="std-bytes-SpareWriter"><a class="ref-name" href="#std-bytes-SpareWriter">std.bytes.SpareWriter</a><a class="ref-of" href="#of-std-bytes-SpareWriter">14 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L217" target="_blank" rel="noopener" title="std.bytes.SpareWriter on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub struct std.bytes.SpareWriter
```

A sequential write-only cursor over a buffer's spare tail.

Invariant: `0 <= start <= pos <= cap <= data.len()`, and every byte in `data[0..pos]` is
initialized. All fields are private so callers can neither forge a cursor nor read or commit
uninitialized bytes at or past `pos`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let b = std.bytes.Bytes.new()
b.push_str("id:")
// Room for up to 8 bytes; only what the writer pushes is kept.
let added = b.write_spare(8, { (mut w: std.bytes.SpareWriter) -> () =>
    w.push_bytes(b"42")
    w.fill('!', 2)
})
std.sys.Stdio.write_out("added $added: ${b.to_str()?}\n")?
```

<div class="ref-members" id="of-std-bytes-SpareWriter">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-bytes-SpareWriter-byte_at" data-of="std.bytes.SpareWriter"><a class="ref-name" href="#std-bytes-SpareWriter-byte_at">std.bytes.SpareWriter.byte_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L596" target="_blank" rel="noopener" title="std.bytes.SpareWriter.byte_at on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.SpareWriter.byte_at(w: std.bytes.SpareWriter, index: u64) -> u8
```

Reads the initialized byte at `index` (`0..total_len()`). Traps `bounds_check` at or past
`total_len()`.

<div class="ref-item" id="std-bytes-SpareWriter-capacity" data-of="std.bytes.SpareWriter"><a class="ref-name" href="#std-bytes-SpareWriter-capacity">std.bytes.SpareWriter.capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L260" target="_blank" rel="noopener" title="std.bytes.SpareWriter.capacity on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.SpareWriter.capacity(w: std.bytes.SpareWriter) -> u64
```

Total writable span granted when `w` was created (`max_add`).

<div class="ref-item" id="std-bytes-SpareWriter-copy_within" data-of="std.bytes.SpareWriter"><a class="ref-name" href="#std-bytes-SpareWriter-copy_within">std.bytes.SpareWriter.copy_within</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L554" target="_blank" rel="noopener" title="std.bytes.SpareWriter.copy_within on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.SpareWriter.copy_within(mut w: std.bytes.SpareWriter, dist: u64, count: u64)
```

Copies `count` bytes starting `dist` bytes behind `total_len()` (LZ77 overlap-safe when
`dist < count`), reading strictly from initialized bytes `0..total_len()` (including committed
history before `start`). Traps `bounds_check` if `dist == 0`, `dist > total_len()`, or
`count > remaining()`.

<div class="ref-item" id="std-bytes-SpareWriter-fill" data-of="std.bytes.SpareWriter"><a class="ref-name" href="#std-bytes-SpareWriter-fill">std.bytes.SpareWriter.fill</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L380" target="_blank" rel="noopener" title="std.bytes.SpareWriter.fill on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.SpareWriter.fill(mut w: std.bytes.SpareWriter, byte: u8, count: u64)
```

Appends `count` copies of `byte`. Traps `bounds_check` when `count > w.remaining()`.

<div class="ref-item" id="std-bytes-SpareWriter-history" data-of="std.bytes.SpareWriter"><a class="ref-name" href="#std-bytes-SpareWriter-history">std.bytes.SpareWriter.history</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L622" target="_blank" rel="noopener" title="std.bytes.SpareWriter.history on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.SpareWriter.history(w: std.bytes.SpareWriter) -> [u8]
```

Immutable view of all initialized bytes (`0..total_len()`).

<div class="ref-item" id="std-bytes-SpareWriter-last_byte" data-of="std.bytes.SpareWriter"><a class="ref-name" href="#std-bytes-SpareWriter-last_byte">std.bytes.SpareWriter.last_byte</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L606" target="_blank" rel="noopener" title="std.bytes.SpareWriter.last_byte on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.SpareWriter.last_byte(w: std.bytes.SpareWriter) -> u8
```

Reads the last initialized byte (`total_len() - 1`). Traps `bounds_check` when empty.

<div class="ref-item" id="std-bytes-SpareWriter-push" data-of="std.bytes.SpareWriter"><a class="ref-name" href="#std-bytes-SpareWriter-push">std.bytes.SpareWriter.push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L267" target="_blank" rel="noopener" title="std.bytes.SpareWriter.push on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.SpareWriter.push(mut w: std.bytes.SpareWriter, byte: u8)
```

Appends one byte. Traps `bounds_check` when `w.remaining() == 0`.

<div class="ref-item" id="std-bytes-SpareWriter-push_bytes" data-of="std.bytes.SpareWriter"><a class="ref-name" href="#std-bytes-SpareWriter-push_bytes">std.bytes.SpareWriter.push_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L353" target="_blank" rel="noopener" title="std.bytes.SpareWriter.push_bytes on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.SpareWriter.push_bytes(mut w: std.bytes.SpareWriter, src: [u8])
```

Appends all bytes of `src`. Traps `bounds_check` when `src.len > w.remaining()`.

<div class="ref-item" id="std-bytes-SpareWriter-push_with" data-of="std.bytes.SpareWriter"><a class="ref-name" href="#std-bytes-SpareWriter-push_with">std.bytes.SpareWriter.push_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L281" target="_blank" rel="noopener" title="std.bytes.SpareWriter.push_with on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.SpareWriter.push_with(mut w: std.bytes.SpareWriter, count: u64, f: || -> u8 fails E) fails E
```

Appends `count` bytes produced sequentially by `f`, advancing the cursor only after all
`count` bytes succeed (so a failing `f` leaves `w` unchanged). Traps `bounds_check` up front
when `count > w.remaining()`.

<div class="ref-item" id="std-bytes-SpareWriter-push_xor" data-of="std.bytes.SpareWriter"><a class="ref-name" href="#std-bytes-SpareWriter-push_xor">std.bytes.SpareWriter.push_xor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L397" target="_blank" rel="noopener" title="std.bytes.SpareWriter.push_xor on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.SpareWriter.push_xor(mut w: std.bytes.SpareWriter, a: [u8], b: [u8])
```

Appends `a[i] ^ b[i]` for `i in 0..a.len`. Traps `bounds_check` when `a.len != b.len` or
`a.len > w.remaining()`.

<div class="ref-item" id="std-bytes-SpareWriter-remaining" data-of="std.bytes.SpareWriter"><a class="ref-name" href="#std-bytes-SpareWriter-remaining">std.bytes.SpareWriter.remaining</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L253" target="_blank" rel="noopener" title="std.bytes.SpareWriter.remaining on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.SpareWriter.remaining(w: std.bytes.SpareWriter) -> u64
```

Remaining writable bytes in this cursor (`cap - total_len`).

<div class="ref-item" id="std-bytes-SpareWriter-total_len" data-of="std.bytes.SpareWriter"><a class="ref-name" href="#std-bytes-SpareWriter-total_len">std.bytes.SpareWriter.total_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L246" target="_blank" rel="noopener" title="std.bytes.SpareWriter.total_len on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.SpareWriter.total_len(w: std.bytes.SpareWriter) -> u64
```

Total initialized byte count from index `0` (prior prefix plus bytes written through `w`).

<div class="ref-item" id="std-bytes-SpareWriter-written" data-of="std.bytes.SpareWriter"><a class="ref-name" href="#std-bytes-SpareWriter-written">std.bytes.SpareWriter.written</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L616" target="_blank" rel="noopener" title="std.bytes.SpareWriter.written on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.SpareWriter.written(w: std.bytes.SpareWriter) -> [u8]
```

Immutable view of the bytes written through `w` so far (`start..total_len()`).

<div class="ref-item" id="std-bytes-SpareWriter-written_len" data-of="std.bytes.SpareWriter"><a class="ref-name" href="#std-bytes-SpareWriter-written_len">std.bytes.SpareWriter.written_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L240" target="_blank" rel="noopener" title="std.bytes.SpareWriter.written_len on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.SpareWriter.written_len(w: std.bytes.SpareWriter) -> u64
```

Number of bytes written through `w` since entering `write_spare` / `write_spare_u8`.

</div>

<div class="ref-item" id="std-bytes-Writer"><a class="ref-name" href="#std-bytes-Writer">std.bytes.Writer</a><a class="ref-of" href="#of-std-bytes-Writer">24 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L212" target="_blank" rel="noopener" title="std.bytes.Writer on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub struct std.bytes.Writer
```

An owned, growable binary byte writer with explicit-endian append and in-place backpatch helpers.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let w = std.bytes.Writer.new()
w.push_u8(1)
// Reserve a length field, write the payload, then fill the length in.
w.push_u16_be(0)
w.push_bytes(b"hello")
w.put_u16_be(1, 5)
std.sys.Stdio.write_out("${std.enc.hex_str(w.view_of())}\n")?
```

<div class="ref-members" id="of-std-bytes-Writer">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-bytes-Writer-into_vec" data-of="std.bytes.Writer"><a class="ref-name" href="#std-bytes-Writer-into_vec">std.bytes.Writer.into_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L263" target="_blank" rel="noopener" title="std.bytes.Writer.into_vec on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Writer.into_vec(move w: std.bytes.Writer) -> Vec<u8>
```

Consumes `w` and returns the written bytes as an owned `Vec<u8>` without copying.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let w = std.bytes.Writer.new()
w.push_u16_le(258)
w.push_u8(9)
let v: Vec<u8> = std.bytes.Writer.into_vec(w)
std.sys.Stdio.write_out("$v\n")?
```

<div class="ref-item" id="std-bytes-Writer-is_empty" data-of="std.bytes.Writer"><a class="ref-name" href="#std-bytes-Writer-is_empty">std.bytes.Writer.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L251" target="_blank" rel="noopener" title="std.bytes.Writer.is_empty on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Writer.is_empty(w: std.bytes.Writer) -> bool
```

True iff zero bytes have been written.

<div class="ref-item" id="std-bytes-Writer-len" data-of="std.bytes.Writer"><a class="ref-name" href="#std-bytes-Writer-len">std.bytes.Writer.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L245" target="_blank" rel="noopener" title="std.bytes.Writer.len on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Writer.len(w: std.bytes.Writer) -> u64
```

Number of bytes written so far.

<div class="ref-item" id="std-bytes-Writer-new" data-of="std.bytes.Writer"><a class="ref-name" href="#std-bytes-Writer-new">std.bytes.Writer.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L218" target="_blank" rel="noopener" title="std.bytes.Writer.new on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Writer.new() -> std.bytes.Writer
```

Creates an empty writer that allocates nothing until its first write.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let w = std.bytes.Writer.new()
std.sys.Stdio.write_out("empty: ${w.is_empty()}\n")?
w.push_u32_le(1)
std.sys.Stdio.write_out("${w.len()} bytes: ${std.enc.hex_str(w.view_of())}\n")?
```

<div class="ref-item" id="std-bytes-Writer-push_bytes" data-of="std.bytes.Writer"><a class="ref-name" href="#std-bytes-Writer-push_bytes">std.bytes.Writer.push_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L362" target="_blank" rel="noopener" title="std.bytes.Writer.push_bytes on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Writer.push_bytes(mut w: std.bytes.Writer, xs: [u8])
```

Appends every byte of `xs`.

<div class="ref-item" id="std-bytes-Writer-push_hex" data-of="std.bytes.Writer"><a class="ref-name" href="#std-bytes-Writer-push_hex">std.bytes.Writer.push_hex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L377" target="_blank" rel="noopener" title="std.bytes.Writer.push_hex on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Writer.push_hex(mut w: std.bytes.Writer, x: u64, width: u64, case: std.enc.Case)
```

Appends `x` in hexadecimal in `case`, zero-padded on the left to at least `width` digits
(`width == 0` emits the shortest spelling, `"0"` for zero; high digits never truncate),
matching [`std.bytes.Bytes.push_hex`](std-bytes.html#std-bytes-Bytes-push_hex) and [`std.text.Builder.push_hex`](std-text.html#std-text-Builder-push_hex).

<div class="ref-item" id="std-bytes-Writer-push_u16_be" data-of="std.bytes.Writer"><a class="ref-name" href="#std-bytes-Writer-push_u16_be">std.bytes.Writer.push_u16_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L282" target="_blank" rel="noopener" title="std.bytes.Writer.push_u16_be on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Writer.push_u16_be(mut w: std.bytes.Writer, v: u16)
```

Appends `v` as two big-endian bytes.

<div class="ref-item" id="std-bytes-Writer-push_u16_le" data-of="std.bytes.Writer"><a class="ref-name" href="#std-bytes-Writer-push_u16_le">std.bytes.Writer.push_u16_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L276" target="_blank" rel="noopener" title="std.bytes.Writer.push_u16_le on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Writer.push_u16_le(mut w: std.bytes.Writer, v: u16)
```

Appends `v` as two little-endian bytes.

<div class="ref-item" id="std-bytes-Writer-push_u32_be" data-of="std.bytes.Writer"><a class="ref-name" href="#std-bytes-Writer-push_u32_be">std.bytes.Writer.push_u32_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L294" target="_blank" rel="noopener" title="std.bytes.Writer.push_u32_be on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Writer.push_u32_be(mut w: std.bytes.Writer, v: u32)
```

Appends `v` as four big-endian bytes.

<div class="ref-item" id="std-bytes-Writer-push_u32_le" data-of="std.bytes.Writer"><a class="ref-name" href="#std-bytes-Writer-push_u32_le">std.bytes.Writer.push_u32_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L288" target="_blank" rel="noopener" title="std.bytes.Writer.push_u32_le on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Writer.push_u32_le(mut w: std.bytes.Writer, v: u32)
```

Appends `v` as four little-endian bytes.

<div class="ref-item" id="std-bytes-Writer-push_u64_be" data-of="std.bytes.Writer"><a class="ref-name" href="#std-bytes-Writer-push_u64_be">std.bytes.Writer.push_u64_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L306" target="_blank" rel="noopener" title="std.bytes.Writer.push_u64_be on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Writer.push_u64_be(mut w: std.bytes.Writer, v: u64)
```

Appends `v` as eight big-endian bytes.

<div class="ref-item" id="std-bytes-Writer-push_u64_le" data-of="std.bytes.Writer"><a class="ref-name" href="#std-bytes-Writer-push_u64_le">std.bytes.Writer.push_u64_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L300" target="_blank" rel="noopener" title="std.bytes.Writer.push_u64_le on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Writer.push_u64_le(mut w: std.bytes.Writer, v: u64)
```

Appends `v` as eight little-endian bytes.

<div class="ref-item" id="std-bytes-Writer-push_u8" data-of="std.bytes.Writer"><a class="ref-name" href="#std-bytes-Writer-push_u8">std.bytes.Writer.push_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L270" target="_blank" rel="noopener" title="std.bytes.Writer.push_u8 on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Writer.push_u8(mut w: std.bytes.Writer, v: u8)
```

Appends one byte.

<div class="ref-item" id="std-bytes-Writer-put_bytes" data-of="std.bytes.Writer"><a class="ref-name" href="#std-bytes-Writer-put_bytes">std.bytes.Writer.put_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L356" target="_blank" rel="noopener" title="std.bytes.Writer.put_bytes on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Writer.put_bytes(mut w: std.bytes.Writer, at: u64, xs: [u8])
```

Overwrites `at..at + xs.len()` with `xs` within `0..len`, trapping `bounds_check` if `at` or
`at + xs.len()` exceeds `len`. An empty `xs` succeeds for any `at <= len` and traps when
`at > len`.

<div class="ref-item" id="std-bytes-Writer-put_u16_be" data-of="std.bytes.Writer"><a class="ref-name" href="#std-bytes-Writer-put_u16_be">std.bytes.Writer.put_u16_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L324" target="_blank" rel="noopener" title="std.bytes.Writer.put_u16_be on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Writer.put_u16_be(mut w: std.bytes.Writer, at: u64, v: u16)
```

Overwrites two big-endian bytes at `at..at + 2` within `0..len`, trapping `bounds_check` past `len`.

<div class="ref-item" id="std-bytes-Writer-put_u16_le" data-of="std.bytes.Writer"><a class="ref-name" href="#std-bytes-Writer-put_u16_le">std.bytes.Writer.put_u16_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L318" target="_blank" rel="noopener" title="std.bytes.Writer.put_u16_le on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Writer.put_u16_le(mut w: std.bytes.Writer, at: u64, v: u16)
```

Overwrites two little-endian bytes at `at..at + 2` within `0..len`, trapping `bounds_check` past `len`.

<div class="ref-item" id="std-bytes-Writer-put_u32_be" data-of="std.bytes.Writer"><a class="ref-name" href="#std-bytes-Writer-put_u32_be">std.bytes.Writer.put_u32_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L336" target="_blank" rel="noopener" title="std.bytes.Writer.put_u32_be on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Writer.put_u32_be(mut w: std.bytes.Writer, at: u64, v: u32)
```

Overwrites four big-endian bytes at `at..at + 4` within `0..len`, trapping `bounds_check` past `len`.

<div class="ref-item" id="std-bytes-Writer-put_u32_le" data-of="std.bytes.Writer"><a class="ref-name" href="#std-bytes-Writer-put_u32_le">std.bytes.Writer.put_u32_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L330" target="_blank" rel="noopener" title="std.bytes.Writer.put_u32_le on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Writer.put_u32_le(mut w: std.bytes.Writer, at: u64, v: u32)
```

Overwrites four little-endian bytes at `at..at + 4` within `0..len`, trapping `bounds_check` past `len`.

<div class="ref-item" id="std-bytes-Writer-put_u64_be" data-of="std.bytes.Writer"><a class="ref-name" href="#std-bytes-Writer-put_u64_be">std.bytes.Writer.put_u64_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L348" target="_blank" rel="noopener" title="std.bytes.Writer.put_u64_be on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Writer.put_u64_be(mut w: std.bytes.Writer, at: u64, v: u64)
```

Overwrites eight big-endian bytes at `at..at + 8` within `0..len`, trapping `bounds_check` past `len`.

<div class="ref-item" id="std-bytes-Writer-put_u64_le" data-of="std.bytes.Writer"><a class="ref-name" href="#std-bytes-Writer-put_u64_le">std.bytes.Writer.put_u64_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L342" target="_blank" rel="noopener" title="std.bytes.Writer.put_u64_le on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Writer.put_u64_le(mut w: std.bytes.Writer, at: u64, v: u64)
```

Overwrites eight little-endian bytes at `at..at + 8` within `0..len`, trapping `bounds_check` past `len`.

<div class="ref-item" id="std-bytes-Writer-put_u8" data-of="std.bytes.Writer"><a class="ref-name" href="#std-bytes-Writer-put_u8">std.bytes.Writer.put_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L312" target="_blank" rel="noopener" title="std.bytes.Writer.put_u8 on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Writer.put_u8(mut w: std.bytes.Writer, at: u64, v: u8)
```

Overwrites one byte at `at` within `0..len`, trapping `bounds_check` at or past `len`.

<div class="ref-item" id="std-bytes-Writer-resize" data-of="std.bytes.Writer"><a class="ref-name" href="#std-bytes-Writer-resize">std.bytes.Writer.resize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L369" target="_blank" rel="noopener" title="std.bytes.Writer.resize on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Writer.resize(mut w: std.bytes.Writer, new_len: u64, fill: u8)
```

Sets `w`'s length to `new_len`, truncating in place when `new_len <= len` and filling
`len..new_len` with `fill` when growing so spare capacity is never exposed uninitialized.

<div class="ref-item" id="std-bytes-Writer-view_of" data-of="std.bytes.Writer"><a class="ref-name" href="#std-bytes-Writer-view_of">std.bytes.Writer.view_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L257" target="_blank" rel="noopener" title="std.bytes.Writer.view_of on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Writer.view_of(w: std.bytes.Writer) -> [u8]
```

Borrows the bytes written so far without copying.

<div class="ref-item" id="std-bytes-Writer-with_capacity" data-of="std.bytes.Writer"><a class="ref-name" href="#std-bytes-Writer-with_capacity">std.bytes.Writer.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood#L225" target="_blank" rel="noopener" title="std.bytes.Writer.with_capacity on GitHub">std/bytes/cursor.blood ↗</a></div>

```blood sig
pub fn std.bytes.Writer.with_capacity(cap: u64) -> std.bytes.Writer
```

Creates an empty writer with room for at least `cap` bytes. `cap == 0` allocates nothing.
Traps on overflow or unsatisfiable capacity requests.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let w = std.bytes.Writer.with_capacity(16)
w.push_u64_be(1)
w.push_u64_le(1)
std.sys.Stdio.write_out("${std.enc.hex_str(w.view_of())}\n")?
```

</div>


## Enums

<div class="ref-item" id="std-bytes-ByteSetMode"><a class="ref-name" href="#std-bytes-ByteSetMode">std.bytes.ByteSetMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/set.blood#L12" target="_blank" rel="noopener" title="std.bytes.ByteSetMode on GitHub">std/bytes/set.blood ↗</a></div>

```blood sig
pub enum std.bytes.ByteSetMode { Empty, Single, Dual, NibbleLut, Bitmap }
```

Fast-path scan strategy derived automatically from a [`std.bytes.ByteSet`](std-bytes.html#std-bytes-ByteSet)'s 256-bit bitmap.


## Functions

<div class="ref-item" id="std-bytes-cmp"><a class="ref-name" href="#std-bytes-cmp">std.bytes.cmp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/ops.blood#L532" target="_blank" rel="noopener" title="std.bytes.cmp on GitHub">std/bytes/ops.blood ↗</a></div>

```blood sig
pub fn std.bytes.cmp(a: [u8], b: [u8]) -> Ordering
```

Unsigned lexicographic order. A proper prefix sorts before its extension.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
std.sys.Stdio.write_out("apple vs banana: ${std.bytes.cmp(b"apple", b"banana")}\n")?
std.sys.Stdio.write_out("ab vs abc: ${std.bytes.cmp(b"ab", b"abc")}\n")?
// Bytes compare unsigned, so 0xff sorts after 'a'.
std.sys.Stdio.write_out("ff vs a: ${std.bytes.cmp(b"\xff", b"a")}\n")?
```

<div class="ref-item" id="std-bytes-common_prefix_len"><a class="ref-name" href="#std-bytes-common_prefix_len">std.bytes.common_prefix_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/ops.blood#L509" target="_blank" rel="noopener" title="std.bytes.common_prefix_len on GitHub">std/bytes/ops.blood ↗</a></div>

```blood sig
pub fn std.bytes.common_prefix_len(a: [u8], b: [u8]) -> u64
```

Number of consecutive equal bytes starting at offset zero, up to the shorter length.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.bytes.common_prefix_len(b"foobar", b"foobaz")}\n")?
std.sys.Stdio.write_out("${std.bytes.common_prefix_len(b"foo", b"foobar")}\n")?
std.sys.Stdio.write_out("${std.bytes.common_prefix_len(b"abc", b"xyz")}\n")?
```

<div class="ref-item" id="std-bytes-count_byte"><a class="ref-name" href="#std-bytes-count_byte">std.bytes.count_byte</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2655" target="_blank" rel="noopener" title="std.bytes.count_byte on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.count_byte(d: [u8], c: u8) -> u64
```

How many bytes of `d` equal `c`: `count_byte(d, 10u8)` is `wc -l`.
Uses overlapping 8/16/32-byte popcount probes for `8..=64` bytes, 4-way `u8x32` wrapping byte
accumulators (up to 255 steps = 32,640 bytes before widening to `i16x16`, max `32,640 <= i16.MAX`)
for `>= 512` bytes, and 64/32-byte bitmask popcount for remaining tails.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let text = "one\ntwo\nthree\n"
std.sys.Stdio.write_out("${std.bytes.count_byte(text, '\n')} lines\n")?
std.sys.Stdio.write_out("${std.bytes.count_byte(text, 'e')} e's\n")?
```

<div class="ref-item" id="std-bytes-decode_utf8_at"><a class="ref-name" href="#std-bytes-decode_utf8_at">std.bytes.decode_utf8_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1822" target="_blank" rel="noopener" title="std.bytes.decode_utf8_at on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.decode_utf8_at(bytes: [u8], i: u64) -> std.text.Decoded fails { std.Malformed }
```

Validates and decodes one RFC 3629 UTF-8 scalar starting at `bytes[i]`, returning
`std.text.Decoded { c, len }` (`len` in `1..=4`). Shares `utf8_second_bounds` and
`read_utf8_byte` with [`std.bytes.utf8_step`](std-bytes.html#std-bytes-utf8_step), failing `std.Malformed { at }` at
`bytes.len` when `i >= bytes.len` or at the first invalid or truncated byte.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = "aé€"
let i: u64 = 0
while i < d.len() {
    let ch = std.bytes.decode_utf8_at(d, i)?
    std.sys.Stdio.write_out("at $i: U+${std.text.fmt_hex_u64_upper(ch.c.to_u64(), 4)}, ${ch.len} bytes\n")?
    i = i + ch.len
}
```

<div class="ref-item" id="std-bytes-each_line"><a class="ref-name" href="#std-bytes-each_line">std.bytes.each_line</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1449" target="_blank" rel="noopener" title="std.bytes.each_line on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.each_line(src: [u8], mut out: std.bytes.Bytes, line: |[u8], mut std.bytes.Bytes| -> ())
```

Calls `line(text, mut out)` for each line of `src` as `std.bytes.next_line` reads them: split
at each `\n`, with a `\r` before it dropped, and no empty line after a final `\n` (the lines of
`"a\r\n\nb"` are `a`, an empty line, then `b`). The line body of a `std.os.filter`:
`std.os.filter(|s: [u8], mut o: std.bytes.Bytes| -> () { std.bytes.each_line(s, mut o, f) })`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let out = std.bytes.Bytes.new()
std.bytes.each_line(b"a\r\n\nb\n", mut out, { (line: [u8], mut o: std.bytes.Bytes) -> () =>
    o.push_str("[")
    o.push_bytes(line)
    o.push_str("]\n")
})
std.sys.Stdio.write_out(out.to_str()?)?
```

<div class="ref-item" id="std-bytes-encode_utf8_at"><a class="ref-name" href="#std-bytes-encode_utf8_at">std.bytes.encode_utf8_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1836" target="_blank" rel="noopener" title="std.bytes.encode_utf8_at on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.encode_utf8_at(mut dst: [u8], at: u64, cp: u32) -> u64 fails { std.Malformed }
```

Encodes Unicode scalar `cp` as UTF-8 into `dst[at..at + width]` and returns `width` (`1..=4`).
Fails `std.Malformed { at }` when `cp` is a surrogate (`0xD800..=0xDFFF`) or above `0x10FFFF`.
Traps `bounds_check` before writing any byte when `at + width > dst.len`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = [0u8; 4]
let n = std.bytes.encode_utf8_at(mut d, 0, 0x20ac)?
std.sys.Stdio.write_out("U+20AC: $n bytes, ${std.enc.hex_str(d[0..n])}\n")?
try { let _ = std.bytes.encode_utf8_at(mut d, 0, 0xd800)? } catch { e => { std.sys.Stdio.write_out("U+D800: $e\n")? } }
```

<div class="ref-item" id="std-bytes-ends_with"><a class="ref-name" href="#std-bytes-ends_with">std.bytes.ends_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2504" target="_blank" rel="noopener" title="std.bytes.ends_with on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.ends_with(d: [u8], suffix: [u8]) -> bool
```

Whether `d` ends with `suffix`. An empty suffix matches every slice.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let name = b"photo.png"
std.sys.Stdio.write_out(".png: ${std.bytes.ends_with(name, b".png")}\n")?
std.sys.Stdio.write_out(".jpg: ${std.bytes.ends_with(name, b".jpg")}\n")?
```

<div class="ref-item" id="std-bytes-eq"><a class="ref-name" href="#std-bytes-eq">std.bytes.eq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2473" target="_blank" rel="noopener" title="std.bytes.eq on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.eq(a: [u8], b: [u8]) -> bool
```

Whether `a` and `b` hold the same bytes: checks lengths first, compares `0..=64` bytes with
overlapping scalar and SIMD loads, and forwards longer pairs out of line to `eq_long`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.bytes.eq(b"abc", "abc")}\n")?
std.sys.Stdio.write_out("${std.bytes.eq(b"abc", b"abd")}\n")?
std.sys.Stdio.write_out("${std.bytes.eq(b"ab", b"abc")}\n")?
```

<div class="ref-item" id="std-bytes-eq_ignore_ascii_case"><a class="ref-name" href="#std-bytes-eq_ignore_ascii_case">std.bytes.eq_ignore_ascii_case</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/ops.blood#L393" target="_blank" rel="noopener" title="std.bytes.eq_ignore_ascii_case on GitHub">std/bytes/ops.blood ↗</a></div>

```blood sig
pub fn std.bytes.eq_ignore_ascii_case(bytes: [u8], from: u64, to: u64, lit: str) -> bool requires from <= to && to <= bytes.len
```

Whether `bytes[from..to]` is `lit` ignoring ASCII case. Other bytes compare exactly.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let h = b"Content-Type: text/plain"
std.sys.Stdio.write_out("${std.bytes.eq_ignore_ascii_case(h, 0, 12, "content-type")}\n")?
std.sys.Stdio.write_out("${std.bytes.eq_ignore_ascii_case(h, 0, 12, "content-length")}\n")?
```

<div class="ref-item" id="std-bytes-filter_str"><a class="ref-name" href="#std-bytes-filter_str">std.bytes.filter_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1467" target="_blank" rel="noopener" title="std.bytes.filter_str on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.filter_str(input: str, body: |[u8], mut std.bytes.Bytes| -> ()) -> str fails { std.Malformed }
```

What `std.os.filter(body)` would print for stdin `input`, with no I/O: a filter's test is
`std.bytes.filter_str("in", body)? == "out"`. Fails `Malformed` when the output isn't
UTF-8 rather than hiding the bytes; push bytes into a `Bytes` and call `body` directly to
test raw input or output.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
// A filter that prints how many lines its input has.
let out = std.bytes.filter_str("a\nb\nc\n", { (src: [u8], mut o: std.bytes.Bytes) -> () =>
    o.push_u64(std.bytes.count_byte(src, '\n'))
    o.push_str(" lines")
})?
std.sys.Stdio.write_out("$out\n")?
```

<div class="ref-item" id="std-bytes-find"><a class="ref-name" href="#std-bytes-find">std.bytes.find</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/ops.blood#L924" target="_blank" rel="noopener" title="std.bytes.find on GitHub">std/bytes/ops.blood ↗</a></div>

```blood sig
pub fn std.bytes.find(buf: [u8], from: u64, to: u64, needle: [u8]) -> u64 requires from <= to && to <= buf.len ensures
```

The offset of the first `needle` in `buf[from..to]`, or `to` when there is none; an empty
needle is at `from`. This is the one search for a run of bytes, under `std.text.find` and
its family too. It looks for the needle's two rarest bytes at their distance apart
(`BYTE_RANK`) and compares the whole needle only where both are, so text without them
passes at under half an instruction a byte. When at least 32 start offsets fit and the needle
is longer than 16 bytes, once at least 16 rejections match both the first and last 8 bytes and
`rejects * needle.len > 2 * offset`, it switches to a zero-allocation Two-Way scan (fewer than
32 start offsets stay on the short scan). Sparse and non-overlapping near-misses stay on SIMD
while periodic inputs stay `O(n + m)` time and `O(1)` space.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = b"hello, world"
std.sys.Stdio.write_out("\"wor\" at ${std.bytes.find(d, 0, d.len(), b"wor")}\n")?
// A miss returns the end of the range.
std.sys.Stdio.write_out("\"xyz\" at ${std.bytes.find(d, 0, d.len(), b"xyz")}\n")?
```

<div class="ref-item" id="std-bytes-find_any2"><a class="ref-name" href="#std-bytes-find_any2">std.bytes.find_any2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/ops.blood#L441" target="_blank" rel="noopener" title="std.bytes.find_any2 on GitHub">std/bytes/ops.blood ↗</a></div>

```blood sig
pub fn std.bytes.find_any2(haystack: [u8], a: u8, b: u8) -> Option<u64>
```

First offset of either byte, independent of needle order.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = b"x = a + b"
if std.bytes.find_any2(d, '+', '=') is .Some(i) {
    std.sys.Stdio.write_out("first + or = at $i\n")?
}
std.sys.Stdio.write_out("no * or /: ${std.bytes.find_any2(d, '*', '/') is .None}\n")?
```

<div class="ref-item" id="std-bytes-find_byte"><a class="ref-name" href="#std-bytes-find_byte">std.bytes.find_byte</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/ops.blood#L576" target="_blank" rel="noopener" title="std.bytes.find_byte on GitHub">std/bytes/ops.blood ↗</a></div>

```blood sig
pub fn std.bytes.find_byte(buf: [u8], from: u64, to: u64, needle: u8) -> u64 requires from <= to && to <= buf.len ensures
```

The offset of the first `needle` in `buf[from..to]`, or `to` when there is none. Under 16
bytes, scans inline with a scalar byte loop (`find_byte_near`). For `16..=31` bytes, probes
two overlapping 16-byte blocks with `match16_any` at `from` and `find_last16` at `to - 16`.
From 32 bytes, probes up to three inline 32-byte blocks at `from`, `from + 32`, and
`from + 64`, using an overlapping `find_last32` tail at `to - 32` for `32..=128`, and hands
`to - from > 128` to the out-of-line `find_byte_wide` (passed `from` directly, starting
`find_mid_rest` at `from + 96`, up to six 2x16-byte OR-reduced steps via `.any()`,
deferring `.bitmask()` until a hit on 16-lane masks to avoid wide-mask scalarization on NEON;
and `find_byte_far` for 256-byte (8x32) skips when `to - from > FIND_BYTE_MID_LIMIT`).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = b"key=value"
std.sys.Stdio.write_out("'=' at ${std.bytes.find_byte(d, 0, d.len(), '=')}\n")?
// A miss returns the end of the range.
std.sys.Stdio.write_out("'#' at ${std.bytes.find_byte(d, 0, d.len(), '#')}\n")?
```

<div class="ref-item" id="std-bytes-find_byte_opt"><a class="ref-name" href="#std-bytes-find_byte_opt">std.bytes.find_byte_opt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/ops.blood#L434" target="_blank" rel="noopener" title="std.bytes.find_byte_opt on GitHub">std/bytes/ops.blood ↗</a></div>

```blood sig
pub fn std.bytes.find_byte_opt(haystack: [u8], needle: u8) -> Option<u64>
```

First offset of `needle` in the whole slice. The range kernel [`std.bytes.find_byte`](std-bytes.html#std-bytes-find_byte)
uses the end of its range for a miss; this returns `None`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = b"user@example.com"
if std.bytes.find_byte_opt(d, '@') is .Some(i) {
    std.sys.Stdio.write_out("@ at $i\n")?
}
std.sys.Stdio.write_out("no '!': ${std.bytes.find_byte_opt(d, '!') is .None}\n")?
```

<div class="ref-item" id="std-bytes-find_byte2"><a class="ref-name" href="#std-bytes-find_byte2">std.bytes.find_byte2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/ops.blood#L628" target="_blank" rel="noopener" title="std.bytes.find_byte2 on GitHub">std/bytes/ops.blood ↗</a></div>

```blood sig
pub fn std.bytes.find_byte2(buf: [u8], from: u64, to: u64, a: u8, b: u8) -> u64 requires from <= to && to <= buf.len ensures
```

The first of either needle in `buf[from..to]`, or `to`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = b"name;age,city"
std.sys.Stdio.write_out("first , or ; at ${std.bytes.find_byte2(d, 0, d.len(), ',', ';')}\n")?
std.sys.Stdio.write_out("from 5: ${std.bytes.find_byte2(d, 5, d.len(), ',', ';')}\n")?
```

<div class="ref-item" id="std-bytes-find_byte3"><a class="ref-name" href="#std-bytes-find_byte3">std.bytes.find_byte3</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/ops.blood#L644" target="_blank" rel="noopener" title="std.bytes.find_byte3 on GitHub">std/bytes/ops.blood ↗</a></div>

```blood sig
pub fn std.bytes.find_byte3(buf: [u8], from: u64, to: u64, a: u8, b: u8, c: u8) -> u64 requires from <= to && to <= buf.len ensures
```

The offset of the first `a`, `b` or `c` in `buf[from..to]`, or `to` when there is none:
shares `find_simd_prefix` with [`std.bytes.find_byte2`](std-bytes.html#std-bytes-find_byte2), with `find_byte3_near` under 16
bytes and `find_byte3_far` past `FIND_MID_LIMIT`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = b"plain text <b>&amp;</b>"
// The first byte that needs escaping in HTML.
std.sys.Stdio.write_out("${std.bytes.find_byte3(d, 0, d.len(), '<', '>', '&')}\n")?
std.sys.Stdio.write_out("${std.bytes.find_byte3(d, 0, 10, '<', '>', '&')}\n")?
```

<div class="ref-item" id="std-bytes-find_non_ascii"><a class="ref-name" href="#std-bytes-find_non_ascii">std.bytes.find_non_ascii</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/ops.blood#L84" target="_blank" rel="noopener" title="std.bytes.find_non_ascii on GitHub">std/bytes/ops.blood ↗</a></div>

```blood sig
pub fn std.bytes.find_non_ascii(d: [u8], from: u64, to: u64) -> u64 requires from <= to && to <= d.len ensures
```

The offset of the first byte in `d[from..to]` that is not ASCII (`>= 128u8`), or `to`
when every byte is ASCII. Skips 256 bytes a step by OR-reducing eight 32-byte SIMD loads,
then 32-byte and 16-byte SIMD masks, an 8-byte SWAR word, and single bytes, so a step costs a
hit, not a byte. Never reads past `to`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = "naïve"
std.sys.Stdio.write_out("${std.bytes.find_non_ascii(d, 0, d.len())}\n")?
// All ASCII: the end of the range.
std.sys.Stdio.write_out("${std.bytes.find_non_ascii(b"plain", 0, 5)}\n")?
```

<div class="ref-item" id="std-bytes-find_pair_offsets"><a class="ref-name" href="#std-bytes-find_pair_offsets">std.bytes.find_pair_offsets</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/ops.blood#L1417" target="_blank" rel="noopener" title="std.bytes.find_pair_offsets on GitHub">std/bytes/ops.blood ↗</a></div>

```blood sig
pub fn std.bytes.find_pair_offsets(needle: [u8]) -> (u64, u64) requires needle.len >= 2
```

Two distinct offsets `(k1, k2)` into `needle` for [`std.bytes.find`](std-bytes.html#std-bytes-find): `k1` is its rarest byte
by `BYTE_RANK` (first on tie), and `k2` is the rarest offset holding a different byte value
(`needle[k2] != needle[k1]`) so needles with repeated punctuation such as `"status":500` never
probe the same byte twice. When every byte in `needle` is equal (e.g. `"aaaa"`), `k2` pairs
with the far end.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let (k1, k2) = std.bytes.find_pair_offsets(b"struct")
std.sys.Stdio.write_out("struct: $k1 and $k2\n")?
let (a1, a2) = std.bytes.find_pair_offsets(b"aaaa")
std.sys.Stdio.write_out("aaaa: $a1 and $a2\n")?
```

<div class="ref-item" id="std-bytes-find_stop_nibble"><a class="ref-name" href="#std-bytes-find_stop_nibble">std.bytes.find_stop_nibble</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/ops.blood#L312" target="_blank" rel="noopener" title="std.bytes.find_stop_nibble on GitHub">std/bytes/ops.blood ↗</a></div>

```blood sig
pub fn std.bytes.find_stop_nibble(d: [u8], from: u64, to: u64, lo: [u8; 16], hi: [u8; 16]) -> u64 requires from <= to && to <= d.len ensures
```

The first offset `i` in `d[from..to]` where `(lo[d[i] & 15] & hi[d[i] >> 4]) != 0`, or `to`.
Probes 32 bytes inline, strides by 64 (2x32), then finishes with overlapping SIMD loads (never
reading past `to`) and a scalar loop when `to < 16`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
// Tables that stop on '"' or '\', taken from a ByteSet.
let (lo, hi) = std.bytes.ByteSet.of(b"\"\\").nibble_luts()
let d = b"say \"hi\""
std.sys.Stdio.write_out("${std.bytes.find_stop_nibble(d, 0, d.len(), lo, hi)}\n")?
std.sys.Stdio.write_out("${std.bytes.find_stop_nibble(b"C:\\dir", 0, 6, lo, hi)}\n")?
// No stop byte: the end of the range.
std.sys.Stdio.write_out("${std.bytes.find_stop_nibble(b"plain", 0, 5, lo, hi)}\n")?
```

<div class="ref-item" id="std-bytes-find_stop_nibble_not"><a class="ref-name" href="#std-bytes-find_stop_nibble_not">std.bytes.find_stop_nibble_not</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/ops.blood#L320" target="_blank" rel="noopener" title="std.bytes.find_stop_nibble_not on GitHub">std/bytes/ops.blood ↗</a></div>

```blood sig
pub fn std.bytes.find_stop_nibble_not(d: [u8], from: u64, to: u64, lo: [u8; 16], hi: [u8; 16]) -> u64 requires from <= to && to <= d.len ensures
```

The first offset `i` in `d[from..to]` where `(lo[d[i] & 15] & hi[d[i] >> 4]) == 0`, or `to`.
The complement of [`std.bytes.find_stop_nibble`](std-bytes.html#std-bytes-find_stop_nibble), for allow-list nibble tables.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
// An allow-list of lowercase letters: stop at the first byte outside it.
let (lo, hi) = std.bytes.ByteSet.range('a', 'z').nibble_luts()
let d = b"hello World"
std.sys.Stdio.write_out("${std.bytes.find_stop_nibble_not(d, 0, d.len(), lo, hi)}\n")?
// Every byte allowed: the end of the range.
std.sys.Stdio.write_out("${std.bytes.find_stop_nibble_not(b"abc", 0, 3, lo, hi)}\n")?
```

<div class="ref-item" id="std-bytes-find_stop_nibble_or2"><a class="ref-name" href="#std-bytes-find_stop_nibble_or2">std.bytes.find_stop_nibble_or2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/ops.blood#L328" target="_blank" rel="noopener" title="std.bytes.find_stop_nibble_or2 on GitHub">std/bytes/ops.blood ↗</a></div>

```blood sig
pub fn std.bytes.find_stop_nibble_or2(d: [u8], from: u64, to: u64, lo: [u8; 16], hi: [u8; 16], a: u8, b: u8) -> u64 requires from <= to && to <= d.len ensures
```

The first offset `i` in `d[from..to]` matching `(lo[d[i] & 15] & hi[d[i] >> 4]) != 0`, `a`, or
`b`, or `to`. Lets callers keep one constant base table and add two dynamic delimiter bytes.

<div class="ref-item" id="std-bytes-hits"><a class="ref-name" href="#std-bytes-hits">std.bytes.hits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/ops.blood#L346" target="_blank" rel="noopener" title="std.bytes.hits on GitHub">std/bytes/ops.blood ↗</a></div>

```blood sig
pub fn std.bytes.hits(c: u8, from: u64) -> std.bytes.Hits
```

The `c`s at or after `from`: `let h = std.bytes.hits(10u8, 0)`, then `h.next(d)` until None.

<div class="ref-item" id="std-bytes-is_ascii"><a class="ref-name" href="#std-bytes-is_ascii">std.bytes.is_ascii</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1971" target="_blank" rel="noopener" title="std.bytes.is_ascii on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.is_ascii(d: [u8]) -> bool
```

Whether every byte of `d` is ASCII (under 128), without allocating or copying: no byte
at or above `128` in the whole view.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
std.sys.Stdio.write_out("hello: ${std.bytes.is_ascii("hello")}\n")?
std.sys.Stdio.write_out("héllo: ${std.bytes.is_ascii("héllo")}\n")?
```

<div class="ref-item" id="std-bytes-is_space"><a class="ref-name" href="#std-bytes-is_space">std.bytes.is_space</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2614" target="_blank" rel="noopener" title="std.bytes.is_space on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.is_space(c: u8) -> bool
```

Whether `c` is a space in the C locale (`isspace`): tab, newline, vertical tab, form feed,
carriage return or space. Unlike `std.text.is_ascii_space`, it includes vertical tab (11).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
// Space, tab, newline, vertical tab, 'a'.
for c in b" \t\n\x0ba" {
    std.sys.Stdio.write_out("byte $c: ${std.bytes.is_space(c)}\n")?
}
```

<div class="ref-item" id="std-bytes-is_valid_utf8"><a class="ref-name" href="#std-bytes-is_valid_utf8">std.bytes.is_valid_utf8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2196" target="_blank" rel="noopener" title="std.bytes.is_valid_utf8 on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.is_valid_utf8(bytes: [u8]) -> bool
```

Whether `bytes` is well-formed UTF-8, without allocating or copying. Call
`std.bytes.validate_utf8` when you need the byte offset of the first invalid byte.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
std.sys.Stdio.write_out("café: ${std.bytes.is_valid_utf8("café")}\n")?
std.sys.Stdio.write_out("cut-off c3: ${std.bytes.is_valid_utf8(b"caf\xc3")}\n")?
std.sys.Stdio.write_out("surrogate ed a0 80: ${std.bytes.is_valid_utf8(b"\xed\xa0\x80")}\n")?
```

<div class="ref-item" id="std-bytes-is_valid_utf8_range"><a class="ref-name" href="#std-bytes-is_valid_utf8_range">std.bytes.is_valid_utf8_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2213" target="_blank" rel="noopener" title="std.bytes.is_valid_utf8_range on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.is_valid_utf8_range(bytes: [u8], from: u64, to: u64) -> bool requires from <= to && to <= bytes.len
```

Whether `bytes[from..to]` is well-formed UTF-8, without allocating or copying.

When `from..to` is preceded by three ASCII bytes (`from >= 3`) and followed by an ASCII byte at
`bytes[to]` with at least 32 readable bytes (`to <= bytes.len - 32`), validates 32-byte chunks
directly in `bytes` via `kl_eval32` until `bytes[to]` is covered (reading at most 31 bytes
past `to`). On any edge window or nonzero error lane (including invalid bytes in the lookahead),
falls back to [`std.bytes.is_valid_utf8`](std-bytes.html#std-bytes-is_valid_utf8) on `bytes[from..to]`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = b"ab\xffcd"
std.sys.Stdio.write_out("0..2: ${std.bytes.is_valid_utf8_range(d, 0, 2)}\n")?
std.sys.Stdio.write_out("0..5: ${std.bytes.is_valid_utf8_range(d, 0, 5)}\n")?
std.sys.Stdio.write_out("3..5: ${std.bytes.is_valid_utf8_range(d, 3, 5)}\n")?
```

<div class="ref-item" id="std-bytes-load_i16_be"><a class="ref-name" href="#std-bytes-load_i16_be">std.bytes.load_i16_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2369" target="_blank" rel="noopener" title="std.bytes.load_i16_be on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.load_i16_be(bytes: [u8], at: u64) -> i16
```

The two bytes `at..at + 2` as a two's-complement big-endian `i16`, trapping `bounds_check` past `bytes.len`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = [0x80u8, 0x00]
std.sys.Stdio.write_out("i16: ${std.bytes.load_i16_be(d, 0)}\n")?
std.sys.Stdio.write_out("u16: ${std.bytes.load_u16_be(d, 0)}\n")?
```

<div class="ref-item" id="std-bytes-load_i16_le"><a class="ref-name" href="#std-bytes-load_i16_le">std.bytes.load_i16_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2363" target="_blank" rel="noopener" title="std.bytes.load_i16_le on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.load_i16_le(bytes: [u8], at: u64) -> i16
```

The two bytes `at..at + 2` as a two's-complement little-endian `i16`, trapping `bounds_check` past `bytes.len`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = [0x18u8, 0xfc]
std.sys.Stdio.write_out("i16: ${std.bytes.load_i16_le(d, 0)}\n")?
std.sys.Stdio.write_out("u16: ${std.bytes.load_u16_le(d, 0)}\n")?
```

<div class="ref-item" id="std-bytes-load_i24_be"><a class="ref-name" href="#std-bytes-load_i24_be">std.bytes.load_i24_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2383" target="_blank" rel="noopener" title="std.bytes.load_i24_be on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.load_i24_be(bytes: [u8], at: u64) -> i32
```

The three bytes `at..at + 3` as a sign-extended two's-complement big-endian `i32`. Reads
exactly three bytes, trapping `bounds_check` past `bytes.len`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.bytes.load_i24_be([0xffu8, 0xff, 0xfe], 0)}\n")?
std.sys.Stdio.write_out("${std.bytes.load_i24_be([0x00u8, 0x01, 0x00], 0)}\n")?
```

<div class="ref-item" id="std-bytes-load_i24_le"><a class="ref-name" href="#std-bytes-load_i24_le">std.bytes.load_i24_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2376" target="_blank" rel="noopener" title="std.bytes.load_i24_le on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.load_i24_le(bytes: [u8], at: u64) -> i32
```

The three bytes `at..at + 3` as a sign-extended two's-complement little-endian `i32`. Reads
exactly three bytes, trapping `bounds_check` past `bytes.len`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
// 24-bit audio samples.
std.sys.Stdio.write_out("${std.bytes.load_i24_le([0xffu8, 0xff, 0xff], 0)}\n")?
std.sys.Stdio.write_out("${std.bytes.load_i24_le([0x00u8, 0x00, 0x80], 0)}\n")?
std.sys.Stdio.write_out("${std.bytes.load_i24_le([0xffu8, 0xff, 0x7f], 0)}\n")?
```

<div class="ref-item" id="std-bytes-load_i32_be"><a class="ref-name" href="#std-bytes-load_i32_be">std.bytes.load_i32_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2395" target="_blank" rel="noopener" title="std.bytes.load_i32_be on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.load_i32_be(bytes: [u8], at: u64) -> i32
```

The four bytes `at..at + 4` as a two's-complement big-endian `i32`, trapping `bounds_check` past `bytes.len`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = [0xffu8, 0xff, 0xff, 0x9c]
std.sys.Stdio.write_out("i32: ${std.bytes.load_i32_be(d, 0)}\n")?
```

<div class="ref-item" id="std-bytes-load_i32_le"><a class="ref-name" href="#std-bytes-load_i32_le">std.bytes.load_i32_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2389" target="_blank" rel="noopener" title="std.bytes.load_i32_le on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.load_i32_le(bytes: [u8], at: u64) -> i32
```

The four bytes `at..at + 4` as a two's-complement little-endian `i32`, trapping `bounds_check` past `bytes.len`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = [0xfeu8, 0xff, 0xff, 0xff]
std.sys.Stdio.write_out("i32: ${std.bytes.load_i32_le(d, 0)}\n")?
std.sys.Stdio.write_out("u32: ${std.bytes.load_u32_le(d, 0)}\n")?
```

<div class="ref-item" id="std-bytes-load_i64_be"><a class="ref-name" href="#std-bytes-load_i64_be">std.bytes.load_i64_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2407" target="_blank" rel="noopener" title="std.bytes.load_i64_be on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.load_i64_be(bytes: [u8], at: u64) -> i64
```

The eight bytes `at..at + 8` as a two's-complement big-endian `i64`, trapping `bounds_check` past `bytes.len`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = [0xffu8, 0xff, 0xff, 0xff, 0xff, 0xff, 0xfc, 0x18]
std.sys.Stdio.write_out("i64: ${std.bytes.load_i64_be(d, 0)}\n")?
```

<div class="ref-item" id="std-bytes-load_i64_le"><a class="ref-name" href="#std-bytes-load_i64_le">std.bytes.load_i64_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2401" target="_blank" rel="noopener" title="std.bytes.load_i64_le on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.load_i64_le(bytes: [u8], at: u64) -> i64
```

The eight bytes `at..at + 8` as a two's-complement little-endian `i64`, trapping `bounds_check` past `bytes.len`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = [0xffu8, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff]
std.sys.Stdio.write_out("i64: ${std.bytes.load_i64_le(d, 0)}\n")?
std.sys.Stdio.write_out("u64: ${std.bytes.load_u64_le(d, 0)}\n")?
```

<div class="ref-item" id="std-bytes-load_u16_be"><a class="ref-name" href="#std-bytes-load_u16_be">std.bytes.load_u16_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2327" target="_blank" rel="noopener" title="std.bytes.load_u16_be on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.load_u16_be(bytes: [u8], at: u64) -> u16
```

The two bytes `at..at + 2` as a big-endian `u16`, trapping `bounds_check` past `bytes.len`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
// A TCP port number in network order: 0x1f90 is 8080.
let d = [0x1fu8, 0x90]
std.sys.Stdio.write_out("be: ${std.bytes.load_u16_be(d, 0)}\n")?
std.sys.Stdio.write_out("le: ${std.bytes.load_u16_le(d, 0)}\n")?
```

<div class="ref-item" id="std-bytes-load_u16_le"><a class="ref-name" href="#std-bytes-load_u16_le">std.bytes.load_u16_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2315" target="_blank" rel="noopener" title="std.bytes.load_u16_le on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.load_u16_le(bytes: [u8], at: u64) -> u16
```

The two bytes `at..at + 2` as a little-endian `u16`, at any alignment. Traps `bounds_check`
past `bytes.len`; a single overflow-safe length check covers both bytes and matches `load_u32_le`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = [0x34u8, 0x12]
let x = std.bytes.load_u16_le(d, 0)
std.sys.Stdio.write_out("0x${std.text.fmt_hex_u64(x.to_u64(), 4)} = $x\n")?
```

<div class="ref-item" id="std-bytes-load_u24_be"><a class="ref-name" href="#std-bytes-load_u24_be">std.bytes.load_u24_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2342" target="_blank" rel="noopener" title="std.bytes.load_u24_be on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.load_u24_be(bytes: [u8], at: u64) -> u32
```

The three bytes `at..at + 3` as a zero-extended big-endian `u32`. Reads exactly three
bytes, trapping `bounds_check` past `bytes.len`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = [0x01u8, 0x00, 0x00, 0xff]
std.sys.Stdio.write_out("be: ${std.bytes.load_u24_be(d, 0)}\n")?
std.sys.Stdio.write_out("le: ${std.bytes.load_u24_le(d, 0)}\n")?
```

<div class="ref-item" id="std-bytes-load_u24_le"><a class="ref-name" href="#std-bytes-load_u24_le">std.bytes.load_u24_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2334" target="_blank" rel="noopener" title="std.bytes.load_u24_le on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.load_u24_le(bytes: [u8], at: u64) -> u32
```

The three bytes `at..at + 3` as a zero-extended little-endian `u32`. Reads exactly three
bytes, trapping `bounds_check` past `bytes.len`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = [0x56u8, 0x34, 0x12]
std.sys.Stdio.write_out("0x${std.text.fmt_hex_u64(std.bytes.load_u24_le(d, 0).to_u64(), 6)}\n")?
```

<div class="ref-item" id="std-bytes-load_u32_be"><a class="ref-name" href="#std-bytes-load_u32_be">std.bytes.load_u32_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2350" target="_blank" rel="noopener" title="std.bytes.load_u32_be on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.load_u32_be(bytes: [u8], at: u64) -> u32
```

The four bytes `at..at + 4` as a big-endian `u32`, at any alignment. Traps `bounds_check`
when they run past `bytes.len`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = [0x12u8, 0x34, 0x56, 0x78]
std.sys.Stdio.write_out("be: 0x${std.text.fmt_hex_u64(std.bytes.load_u32_be(d, 0).to_u64(), 8)}\n")?
std.sys.Stdio.write_out("le: 0x${std.text.fmt_hex_u64(std.bytes.load_u32_le(d, 0).to_u64(), 8)}\n")?
```

<div class="ref-item" id="std-bytes-load_u32_le"><a class="ref-name" href="#std-bytes-load_u32_le">std.bytes.load_u32_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2283" target="_blank" rel="noopener" title="std.bytes.load_u32_le on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.load_u32_le(bytes: [u8], at: u64) -> u32 = @intrinsic("load_u32_le")
```

Word loads and scans for SWAR parsing: eight bytes
tested per step in a plain `u64`, with bounds checks the checker proves away in the loops.

The four bytes `at..at + 4` of `bytes` as a little-endian `u32`, at any alignment. Traps
`bounds_check` when they run past `bytes.len`; the check is dropped where the checker knows
`at + 4 <= bytes.len`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = [0x78u8, 0x56, 0x34, 0x12, 0xff]
std.sys.Stdio.write_out("at 0: 0x${std.text.fmt_hex_u64(std.bytes.load_u32_le(d, 0).to_u64(), 8)}\n")?
std.sys.Stdio.write_out("at 1: 0x${std.text.fmt_hex_u64(std.bytes.load_u32_le(d, 1).to_u64(), 8)}\n")?
```

<div class="ref-item" id="std-bytes-load_u64_be"><a class="ref-name" href="#std-bytes-load_u64_be">std.bytes.load_u64_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2357" target="_blank" rel="noopener" title="std.bytes.load_u64_be on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.load_u64_be(bytes: [u8], at: u64) -> u64
```

The eight bytes `at..at + 8` of `bytes` as a big-endian `u64`, at any alignment: the same
load as `load_u64_le`, byte-reversed. Traps `bounds_check` when they run past `bytes.len`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = [0x00u8, 0x00, 0x00, 0x00, 0x00, 0x00, 0x01, 0x00]
std.sys.Stdio.write_out("be: ${std.bytes.load_u64_be(d, 0)}\n")?
std.sys.Stdio.write_out("le: ${std.bytes.load_u64_le(d, 0)}\n")?
```

<div class="ref-item" id="std-bytes-load_u64_le"><a class="ref-name" href="#std-bytes-load_u64_le">std.bytes.load_u64_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2288" target="_blank" rel="noopener" title="std.bytes.load_u64_le on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.load_u64_le(bytes: [u8], at: u64) -> u64 = @intrinsic("load_u64_le")
```

The eight bytes `at..at + 8` of `bytes` as a little-endian `u64`, at any alignment. Traps
`bounds_check` when they run past `bytes.len`; the check is dropped where the checker knows
`at + 8 <= bytes.len`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = [0x01u8, 0x02, 0x03, 0x04, 0x05, 0x06, 0x07, 0x08]
let x = std.bytes.load_u64_le(d, 0)
std.sys.Stdio.write_out("0x${std.text.fmt_hex_u64(x, 16)} = $x\n")?
```

<div class="ref-item" id="std-bytes-mask64"><a class="ref-name" href="#std-bytes-mask64">std.bytes.mask64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/ops.blood#L33" target="_blank" rel="noopener" title="std.bytes.mask64 on GitHub">std/bytes/ops.blood ↗</a></div>

```blood sig
pub fn std.bytes.mask64(d: [u8], at: u64, c: u8) -> u64 requires at <= d.len && d.len - at >= 64
```

Bit `i` set where `d[at + i]` is `c`, for the 64 bytes at `at` (two 32-byte SIMD loads).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d: Vec<u8> = Vec.filled(64, 'a')
d[3] = ','
d[10] = ','
// Bits 3 and 10 are set.
std.sys.Stdio.write_out("0x${std.text.fmt_hex_u64(std.bytes.mask64(d, 0, ','), 16)}\n")?
```

<div class="ref-item" id="std-bytes-mask64_2"><a class="ref-name" href="#std-bytes-mask64_2">std.bytes.mask64_2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/ops.blood#L56" target="_blank" rel="noopener" title="std.bytes.mask64_2 on GitHub">std/bytes/ops.blood ↗</a></div>

```blood sig
pub fn std.bytes.mask64_2(d: [u8], at: u64, a: u8, b: u8) -> u64 requires at <= d.len && d.len - at >= 64
```

Bit `i` set where `d[at + i]` is `a` or `b`, for the 64 bytes at `at`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d: Vec<u8> = Vec.filled(64, '.')
d[0] = '<'
d[5] = '>'
std.sys.Stdio.write_out("0x${std.text.fmt_hex_u64(std.bytes.mask64_2(d, 0, '<', '>'), 16)}\n")?
```

<div class="ref-item" id="std-bytes-mask64_3"><a class="ref-name" href="#std-bytes-mask64_3">std.bytes.mask64_3</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/ops.blood#L44" target="_blank" rel="noopener" title="std.bytes.mask64_3 on GitHub">std/bytes/ops.blood ↗</a></div>

```blood sig
pub fn std.bytes.mask64_3(d: [u8], at: u64, a: u8, b: u8, c: u8) -> u64 requires at <= d.len && d.len - at >= 64
```

Bit `i` set where `d[at + i]` is `a`, `b` or `c`, for the 64 bytes at `at`, each byte loaded
once via two 32-byte SIMD loads.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d: Vec<u8> = Vec.filled(64, 'x')
d[1] = '\n'
d[2] = '\r'
d[4] = '\t'
std.sys.Stdio.write_out("0x${std.text.fmt_hex_u64(std.bytes.mask64_3(d, 0, '\n', '\r', '\t'), 16)}\n")?
```

<div class="ref-item" id="std-bytes-mask64_4"><a class="ref-name" href="#std-bytes-mask64_4">std.bytes.mask64_4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/ops.blood#L68" target="_blank" rel="noopener" title="std.bytes.mask64_4 on GitHub">std/bytes/ops.blood ↗</a></div>

```blood sig
pub fn std.bytes.mask64_4(d: [u8], at: u64, a: u8, b: u8, c: u8, e: u8) -> u64 requires at <= d.len && d.len - at >= 64
```

Bit `i` set where `d[at + i]` is `a`, `b`, `c` or `e`, for the 64 bytes at `at`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d: Vec<u8> = Vec.filled(64, ' ')
d[0] = '{'
d[1] = '['
d[62] = ']'
d[63] = '}'
std.sys.Stdio.write_out("0x${std.text.fmt_hex_u64(std.bytes.mask64_4(d, 0, '{', '}', '[', ']'), 16)}\n")?
```

<div class="ref-item" id="std-bytes-next_line"><a class="ref-name" href="#std-bytes-next_line">std.bytes.next_line</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1365" target="_blank" rel="noopener" title="std.bytes.next_line on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.next_line(src: [u8], mut at: u64) -> u64 requires at < src.len
```

The exclusive end of the next line, advancing `at` past its `\n`: the line stops before the
`\n` or the end of `src`, and one `\r` just before that is dropped (Go's `ScanLines` rule), so
a last line `"a\r"` reads as `a` like `"a\r\n"`. [`std.bytes.each_line`](std-bytes.html#std-bytes-each_line) calls it;
[`std.text.lines`](std-text.html#std-text-lines) (`std/text/ops`) and [`std.text.lines_views`](std-text.html#std-text-lines_views) (`std/text/split`) share this
rule while scanning LF/CR directly, and `std.io` line readers scan buffered chunks via
[`std.bytes.find_byte`](std-bytes.html#std-bytes-find_byte). Start at zero and read while `at < src.len`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let src = b"one\r\ntwo\n\nthree"
let at: u64 = 0
while at < src.len() {
    let start = at
    let end = std.bytes.next_line(src, mut at)
    std.sys.Stdio.write_out("[${std.bytes.to_str(src[start..end])?}]\n")?
}
```

<div class="ref-item" id="std-bytes-of_str"><a class="ref-name" href="#std-bytes-of_str">std.bytes.of_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/ops.blood#L1472" target="_blank" rel="noopener" title="std.bytes.of_str on GitHub">std/bytes/ops.blood ↗</a></div>

```blood sig
pub fn std.bytes.of_str(s: str) -> Vec<u8>
```

`s` as a fresh list of its bytes — the push loop every caller of `str.byte` writes out, as
one call. The other way round is `std.bytes.to_str`, which checks what it reads:
`std.bytes.of_str("hi")` is `[104, 105]`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.bytes.of_str("hi!")}\n")?
// Non-ASCII text takes more than one byte per character.
std.sys.Stdio.write_out("${std.bytes.of_str("é")}\n")?
```

<div class="ref-item" id="std-bytes-parse_i64"><a class="ref-name" href="#std-bytes-parse_i64">std.bytes.parse_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1414" target="_blank" rel="noopener" title="std.bytes.parse_i64 on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.parse_i64(src: [u8], radix: u8, mut at: u64) -> i64 fails { std.Malformed, std.Overflow } requires at <= src.len && radix >= 2 && radix <= 36
```

Reads an optional leading `+` or `-` followed by one or more ASCII digits from `at` in radix
2..=36, leaving `at` on the first non-digit (or EOF). Values outside `i64.MIN..=i64.MAX`
(including `+9223372036854775808` and `9223372036854775808`) fail `Overflow` instead of
wrapping. On `Malformed` (empty, EOF, lone sign, or non-digit) or `Overflow`, `at` is
unchanged.

This is the prefix form, matching [`std.bytes.parse_u64`](std-bytes.html#std-bytes-parse_u64). For a whole decimal `[u8]` slice
that rejects trailing bytes, use [`std.num.parse_i64_bytes`](std-parse.html#std-num-parse_i64_bytes) (or [`std.text.parse_i64`](std-text.html#std-text-parse_i64) for
`str`).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let src = b"-42,+7"
let at: u64 = 0
let a = std.bytes.parse_i64(src, 10, mut at)?
at = at + 1
let b = std.bytes.parse_i64(src, 10, mut at)?
std.sys.Stdio.write_out("$a and $b\n")?
```

<div class="ref-item" id="std-bytes-parse_u64"><a class="ref-name" href="#std-bytes-parse_u64">std.bytes.parse_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1383" target="_blank" rel="noopener" title="std.bytes.parse_u64 on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.parse_u64(src: [u8], radix: u8, mut at: u64) -> u64 fails { std.Malformed, std.Overflow } requires at <= src.len && radix >= 2 && radix <= 36
```

Reads one or more ASCII digits from `at` in radix 2..=36, leaving the cursor at the
first non-digit (or EOF). On malformed input or overflow the cursor is unchanged.

This is the prefix form: it never requires the digits to be the whole slice, so
`parse_u64("80x", 10, mut at)` answers 80 and leaves `at` on the `x` for the caller to
refuse or read next. A whole string that must be a number takes [`std.text.parse_u64`](std-text.html#std-text-parse_u64)
(`"80x"` and `""` fail there).

At `radix == 10`: no number of 19 digits or fewer overflows a `u64` (its largest has 20), so
the first 19 digits take a loop with no overflow checks, as fast as a hand-written one under
`--release`; a longer run, and any other radix, goes on in `checked_digits`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let src = b"80x"
let at: u64 = 0
let n = std.bytes.parse_u64(src, 10, mut at)?
std.sys.Stdio.write_out("$n, stopped at $at\n")?
let h: u64 = 0
std.sys.Stdio.write_out("ff in hex: ${std.bytes.parse_u64(b"ff", 16, mut h)?}\n")?
```

<div class="ref-item" id="std-bytes-put_byte"><a class="ref-name" href="#std-bytes-put_byte">std.bytes.put_byte</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1350" target="_blank" rel="noopener" title="std.bytes.put_byte on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.put_byte(mut out: [u8], mut at: u64, b: u8)
```

Writes `b` at `at` if it fits, and moves `at` past it either way, so a writer fills a slice it
sized by counting first: `at > out.len` afterwards means `out` needed `at` bytes.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let out = [0u8; 3]
let at: u64 = 0
for c in b"abcd" {
    std.bytes.put_byte(mut out, mut at, c)
}
// The fourth byte did not fit, but `at` still counts it.
std.sys.Stdio.write_out("${std.bytes.to_str(out)?}, needed $at bytes\n")?
```

<div class="ref-item" id="std-bytes-repeat_lut16_to_32"><a class="ref-name" href="#std-bytes-repeat_lut16_to_32">std.bytes.repeat_lut16_to_32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/ops.blood#L136" target="_blank" rel="noopener" title="std.bytes.repeat_lut16_to_32 on GitHub">std/bytes/ops.blood ↗</a></div>

```blood sig
pub fn std.bytes.repeat_lut16_to_32(t: [u8; 16]) -> [u8; 32]
```

Repeats a 16-byte lookup table twice for in-lane 32-byte [`std.simd.u8x32.swizzle`](std-simd.html#std-simd-u8x32-swizzle).
Safe to call inside `const` initializers so callers write each 16-byte nibble table once.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let t: [u8; 16] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]
let t32 = std.bytes.repeat_lut16_to_32(t)
std.sys.Stdio.write_out("${std.enc.hex_str(t32)}\n")?
```

<div class="ref-item" id="std-bytes-repeat_lut16_to_64"><a class="ref-name" href="#std-bytes-repeat_lut16_to_64">std.bytes.repeat_lut16_to_64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/ops.blood#L148" target="_blank" rel="noopener" title="std.bytes.repeat_lut16_to_64 on GitHub">std/bytes/ops.blood ↗</a></div>

```blood sig
pub fn std.bytes.repeat_lut16_to_64(t: [u8; 16]) -> [u8; 64]
```

Repeats a 16-byte lookup table four times for in-lane 64-byte [`std.simd.u8x64.swizzle`](std-simd.html#std-simd-u8x64-swizzle).
Safe to call inside `const` initializers so callers write each 16-byte nibble table once.

<div class="ref-item" id="std-bytes-rfind"><a class="ref-name" href="#std-bytes-rfind">std.bytes.rfind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2587" target="_blank" rel="noopener" title="std.bytes.rfind on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.rfind(d: [u8], needle: [u8]) -> Option<u64>
```

Last starting offset of `needle` in `d`, or `None` on a miss; an empty `needle` returns
`Some(d.len())` (matching [`std.text.rfind`](std-text.html#std-text-rfind)). Slice `d[lo..hi]` to bound the search window and
add `lo` to a returned offset. Uses [`std.bytes.rfind_byte`](std-bytes.html#std-bytes-rfind_byte) for the reverse SIMD scan.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = b"a.tar.gz"
if std.bytes.rfind(d, b".") is .Some(i) {
    std.sys.Stdio.write_out("last . at $i\n")?
}
std.sys.Stdio.write_out("\"zip\" missing: ${std.bytes.rfind(d, b"zip") is .None}\n")?
```

<div class="ref-item" id="std-bytes-rfind_byte"><a class="ref-name" href="#std-bytes-rfind_byte">std.bytes.rfind_byte</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2521" target="_blank" rel="noopener" title="std.bytes.rfind_byte on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.rfind_byte(d: [u8], c: u8) -> Option<u64>
```

Last offset of `c` in `d`, or `None` on a miss. Uses overlapping 8/16/32-byte probes for
`8..=64` bytes, probes the trailing 64 bytes for longer slices, then skips 256-byte OR-reduced
`u8x32` blocks before refining 64 and 32 bytes.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let path = b"docs/std/bytes.md"
if std.bytes.rfind_byte(path, '/') is .Some(i) {
    std.sys.Stdio.write_out("last / at $i, file ${std.bytes.to_str(path[i + 1..])?}\n")?
}
std.sys.Stdio.write_out("no '#': ${std.bytes.rfind_byte(path, '#') is .None}\n")?
```

<div class="ref-item" id="std-bytes-set_byte"><a class="ref-name" href="#std-bytes-set_byte">std.bytes.set_byte</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2839" target="_blank" rel="noopener" title="std.bytes.set_byte on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.set_byte(mut v: Vec<u8>, i: u64, b: u8)
```

Writes `b` at byte `i` of `v`. Traps `bounds_check` at or past `v.len()`, matching
[`std.bytes.Bytes.set`](std-bytes.html#std-bytes-Bytes-set) without colliding with [`std.Vec.set`](std-vec.html#std-Vec-set).

<div class="ref-item" id="std-bytes-starts_with"><a class="ref-name" href="#std-bytes-starts_with">std.bytes.starts_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2498" target="_blank" rel="noopener" title="std.bytes.starts_with on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.starts_with(d: [u8], prefix: [u8]) -> bool
```

Whether `d` begins with `prefix`. An empty prefix matches every slice.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let line = b"GET /index.html"
std.sys.Stdio.write_out("GET: ${std.bytes.starts_with(line, b"GET ")}\n")?
std.sys.Stdio.write_out("POST: ${std.bytes.starts_with(line, b"POST ")}\n")?
std.sys.Stdio.write_out("empty: ${std.bytes.starts_with(line, b"")}\n")?
```

<div class="ref-item" id="std-bytes-store_u16_be"><a class="ref-name" href="#std-bytes-store_u16_be">std.bytes.store_u16_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2298" target="_blank" rel="noopener" title="std.bytes.store_u16_be on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.store_u16_be(mut b: buf<u8>, at: u64, v: u16)
```

Stores `v` in big-endian byte order at `b[at..at + 2]`, trapping `bounds_check` past `b.len()`.

<div class="ref-item" id="std-bytes-store_u16_be_slice"><a class="ref-name" href="#std-bytes-store_u16_be_slice">std.bytes.store_u16_be_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/ops.blood#L14" target="_blank" rel="noopener" title="std.bytes.store_u16_be_slice on GitHub">std/bytes/ops.blood ↗</a></div>

```blood sig
pub fn std.bytes.store_u16_be_slice(mut dst: [u8], at: u64, v: u16)
```

Unaligned big-endian two-byte word store directly into `dst[at..at + 2]`, trapping `bounds_check` past `dst.len`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = [0u8; 2]
std.bytes.store_u16_be_slice(mut d, 0, 8080)
std.sys.Stdio.write_out("${std.enc.hex_str(d)}\n")?
```

<div class="ref-item" id="std-bytes-store_u16_le"><a class="ref-name" href="#std-bytes-store_u16_le">std.bytes.store_u16_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2293" target="_blank" rel="noopener" title="std.bytes.store_u16_le on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.store_u16_le(mut b: buf<u8>, at: u64, v: u16) = @intrinsic("store_u16_le")
```

The word stores those loads pair with: `b` takes `v`'s two, four or eight bytes at `at`,
least significant first, in one unaligned store. `b`'s length is its capacity, so a caller
reserves the word once and the store lands in the spare tail.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let b: buf<u8> = std.buf.filled(2, 0u8)
std.bytes.store_u16_le(mut b, 0, 0x0102)
std.sys.Stdio.write_out("${std.enc.hex_str(b.view_of())}\n")?
```

<div class="ref-item" id="std-bytes-store_u16_le_slice"><a class="ref-name" href="#std-bytes-store_u16_le_slice">std.bytes.store_u16_le_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/ops.blood#L8" target="_blank" rel="noopener" title="std.bytes.store_u16_le_slice on GitHub">std/bytes/ops.blood ↗</a></div>

```blood sig
pub fn std.bytes.store_u16_le_slice(mut dst: [u8], at: u64, v: u16) = @intrinsic("store_u16_le")
```

Unaligned little-endian two-, four-, and eight-byte word stores directly into `dst[at..at + width]`.
Traps `bounds_check` when `at + width > dst.len`; the check is dropped where the checker knows `at + width <= dst.len`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = [0u8; 4]
std.bytes.store_u16_le_slice(mut d, 1, 0xabcd)
std.sys.Stdio.write_out("${std.enc.hex_str(d)}\n")?
```

<div class="ref-item" id="std-bytes-store_u32_be"><a class="ref-name" href="#std-bytes-store_u32_be">std.bytes.store_u32_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2303" target="_blank" rel="noopener" title="std.bytes.store_u32_be on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.store_u32_be(mut b: buf<u8>, at: u64, v: u32)
```

Stores `v` in big-endian byte order at `b[at..at + 4]`, trapping `bounds_check` past `b.len()`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let b: buf<u8> = std.buf.filled(4, 0u8)
std.bytes.store_u32_be(mut b, 0, 0x11223344)
std.sys.Stdio.write_out("${std.enc.hex_str(b.view_of())}\n")?
```

<div class="ref-item" id="std-bytes-store_u32_be_slice"><a class="ref-name" href="#std-bytes-store_u32_be_slice">std.bytes.store_u32_be_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/ops.blood#L20" target="_blank" rel="noopener" title="std.bytes.store_u32_be_slice on GitHub">std/bytes/ops.blood ↗</a></div>

```blood sig
pub fn std.bytes.store_u32_be_slice(mut dst: [u8], at: u64, v: u32)
```

Unaligned big-endian four-byte word store directly into `dst[at..at + 4]`, trapping `bounds_check` past `dst.len`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = [0u8; 4]
std.bytes.store_u32_be_slice(mut d, 0, 0xc0a80001)
// 192.168.0.1 in network order.
std.sys.Stdio.write_out("${d[0]}.${d[1]}.${d[2]}.${d[3]}\n")?
```

<div class="ref-item" id="std-bytes-store_u32_le"><a class="ref-name" href="#std-bytes-store_u32_le">std.bytes.store_u32_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2294" target="_blank" rel="noopener" title="std.bytes.store_u32_le on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.store_u32_le(mut b: buf<u8>, at: u64, v: u32) = @intrinsic("store_u32_le")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let b: buf<u8> = std.buf.filled(4, 0u8)
std.bytes.store_u32_le(mut b, 0, 0x11223344)
std.sys.Stdio.write_out("${std.enc.hex_str(b.view_of())}\n")?
```

<div class="ref-item" id="std-bytes-store_u32_le_slice"><a class="ref-name" href="#std-bytes-store_u32_le_slice">std.bytes.store_u32_le_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/ops.blood#L9" target="_blank" rel="noopener" title="std.bytes.store_u32_le_slice on GitHub">std/bytes/ops.blood ↗</a></div>

```blood sig
pub fn std.bytes.store_u32_le_slice(mut dst: [u8], at: u64, v: u32) = @intrinsic("store_u32_le")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = [0u8; 6]
std.bytes.store_u32_le_slice(mut d, 2, 0xdeadbeef)
std.sys.Stdio.write_out("${std.enc.hex_str(d)}\n")?
```

<div class="ref-item" id="std-bytes-store_u64_be"><a class="ref-name" href="#std-bytes-store_u64_be">std.bytes.store_u64_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2308" target="_blank" rel="noopener" title="std.bytes.store_u64_be on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.store_u64_be(mut b: buf<u8>, at: u64, v: u64)
```

Stores `v` in big-endian byte order at `b[at..at + 8]`, trapping `bounds_check` past `b.len()`.

<div class="ref-item" id="std-bytes-store_u64_be_slice"><a class="ref-name" href="#std-bytes-store_u64_be_slice">std.bytes.store_u64_be_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/ops.blood#L26" target="_blank" rel="noopener" title="std.bytes.store_u64_be_slice on GitHub">std/bytes/ops.blood ↗</a></div>

```blood sig
pub fn std.bytes.store_u64_be_slice(mut dst: [u8], at: u64, v: u64)
```

Unaligned big-endian eight-byte word store directly into `dst[at..at + 8]`, trapping `bounds_check` past `dst.len`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = [0u8; 8]
std.bytes.store_u64_be_slice(mut d, 0, 0x0102030405060708)
std.sys.Stdio.write_out("${std.enc.hex_str(d)}\n")?
```

<div class="ref-item" id="std-bytes-store_u64_le"><a class="ref-name" href="#std-bytes-store_u64_le">std.bytes.store_u64_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2295" target="_blank" rel="noopener" title="std.bytes.store_u64_le on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.store_u64_le(mut b: buf<u8>, at: u64, v: u64) = @intrinsic("store_u64_le")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let b: buf<u8> = std.buf.filled(8, 0u8)
std.bytes.store_u64_le(mut b, 0, 1000)
std.sys.Stdio.write_out("${std.enc.hex_str(b.view_of())}\n")?
```

<div class="ref-item" id="std-bytes-store_u64_le_slice"><a class="ref-name" href="#std-bytes-store_u64_le_slice">std.bytes.store_u64_le_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/ops.blood#L10" target="_blank" rel="noopener" title="std.bytes.store_u64_le_slice on GitHub">std/bytes/ops.blood ↗</a></div>

```blood sig
pub fn std.bytes.store_u64_le_slice(mut dst: [u8], at: u64, v: u64) = @intrinsic("store_u64_le")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = [0u8; 10]
std.bytes.store_u64_le_slice(mut d, 1, 0x0102030405060708)
std.sys.Stdio.write_out("${std.enc.hex_str(d)}\n")?
```

<div class="ref-item" id="std-bytes-to_str"><a class="ref-name" href="#std-bytes-to_str">std.bytes.to_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2251" target="_blank" rel="noopener" title="std.bytes.to_str on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.to_str(bytes: [u8]) -> str fails { std.Malformed }
```

Validates `bytes` as UTF-8 and copies them into a fresh owned `str` (via
`str_from_utf8_unchecked`), or fails with `Malformed { at }` at the first invalid byte. Call
`std.bytes.validate_utf8` or `std.bytes.is_valid_utf8` to validate without allocating or copying.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.bytes.to_str(b"caf\xc3\xa9")?}\n")?
let s = try { std.bytes.to_str(b"ok\xff")? } catch { e => { std.sys.Stdio.write_out("ok\\xff: $e\n")?; "?" } }
std.sys.Stdio.write_out("got $s\n")?
```

<div class="ref-item" id="std-bytes-to_str_ascii"><a class="ref-name" href="#std-bytes-to_str_ascii">std.bytes.to_str_ascii</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2269" target="_blank" rel="noopener" title="std.bytes.to_str_ascii on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.to_str_ascii(bytes: [u8]) -> str fails { std.Malformed }
```

Copies `bytes` into an owned `str` when every byte is ASCII, failing `Malformed { at }` at
the first byte `>= 128`. Short pure-ASCII inputs (`<= 64` bytes) return inline via
`is_ascii_short`; longer or non-ASCII inputs go through `to_str_ascii_slow`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.bytes.to_str_ascii(b"plain")?}\n")?
// Valid UTF-8 is still refused if it isn't ASCII.
try { let _ = std.bytes.to_str_ascii("café")? } catch { e => { std.sys.Stdio.write_out("café: $e\n")? } }
```

<div class="ref-item" id="std-bytes-trim_ascii"><a class="ref-name" href="#std-bytes-trim_ascii">std.bytes.trim_ascii</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2637" target="_blank" rel="noopener" title="std.bytes.trim_ascii on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.trim_ascii(d: [u8]) -> [u8] from { d }
```

Borrows `d` without ASCII whitespace at either end: space and bytes 9 through 13
(tab, LF, vertical tab, form feed, CR). Non-ASCII bytes are never trimmed.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = b"  \thi there \r\n"
std.sys.Stdio.write_out("[${std.bytes.to_str(std.bytes.trim_ascii(d))?}]\n")?
```

<div class="ref-item" id="std-bytes-trim_ascii_end"><a class="ref-name" href="#std-bytes-trim_ascii_end">std.bytes.trim_ascii_end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2628" target="_blank" rel="noopener" title="std.bytes.trim_ascii_end on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.trim_ascii_end(d: [u8]) -> [u8] from { d }
```

Borrows `d` without trailing [`std.bytes.is_space`](std-bytes.html#std-bytes-is_space) bytes, including vertical tab.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = b"  line\r\n"
std.sys.Stdio.write_out("[${std.bytes.to_str(std.bytes.trim_ascii_end(d))?}]\n")?
```

<div class="ref-item" id="std-bytes-trim_ascii_start"><a class="ref-name" href="#std-bytes-trim_ascii_start">std.bytes.trim_ascii_start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2620" target="_blank" rel="noopener" title="std.bytes.trim_ascii_start on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.trim_ascii_start(d: [u8]) -> [u8] from { d }
```

Borrows `d` without leading [`std.bytes.is_space`](std-bytes.html#std-bytes-is_space) bytes, including vertical tab.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = b" \t indented  "
std.sys.Stdio.write_out("[${std.bytes.to_str(std.bytes.trim_ascii_start(d))?}]\n")?
```

<div class="ref-item" id="std-bytes-utf8_rewind_incomplete"><a class="ref-name" href="#std-bytes-utf8_rewind_incomplete">std.bytes.utf8_rewind_incomplete</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1775" target="_blank" rel="noopener" title="std.bytes.utf8_rewind_incomplete on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.utf8_rewind_incomplete(bytes: [u8], at: u64) -> u64 requires at <= bytes.len
```

Rewinds `at` past any trailing incomplete UTF-8 lead (`<= 3` bytes) in `bytes[0..at]`.
Checks lead-byte thresholds only, even for malformed input. Use [`std.bytes.utf8_safe_prefix_len`](std-bytes.html#std-bytes-utf8_safe_prefix_len)
to retain only prefixes that could still form a valid scalar.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
// A read that stopped after e2 82, the first two bytes of €.
let d = b"ab\xe2\x82"
std.sys.Stdio.write_out("${std.bytes.utf8_rewind_incomplete(d, 4)}\n")?
std.sys.Stdio.write_out("${std.bytes.utf8_rewind_incomplete(d, 2)}\n")?
```

<div class="ref-item" id="std-bytes-utf8_safe_prefix_len"><a class="ref-name" href="#std-bytes-utf8_safe_prefix_len">std.bytes.utf8_safe_prefix_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1870" target="_blank" rel="noopener" title="std.bytes.utf8_safe_prefix_len on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.utf8_safe_prefix_len(bytes: [u8], at: u64) -> u64
```

Longest prefix length at or before `min(at, bytes.len)` that does not end with a valid proper
prefix (1 to 3 bytes) of an RFC 3629 multi-byte UTF-8 scalar, reusing `utf8_second_bounds`.
Returns `min(at, bytes.len)` immediately on trailing ASCII, complete sequences, and bytes that
cannot begin a valid scalar (invalid leads `0xC0..=0xC1`/`0xF5..=0xFF`, lone continuations,
overlongs, UTF-16 surrogates, and `> U+10FFFF` prefixes), so streaming decoders never stall.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
// "a€" is 61 e2 82 ac. Cut after 3 bytes, the € is incomplete.
let d = b"a\xe2\x82\xac"
std.sys.Stdio.write_out("${std.bytes.utf8_safe_prefix_len(d, 3)}\n")?
std.sys.Stdio.write_out("${std.bytes.utf8_safe_prefix_len(d, 4)}\n")?
```

<div class="ref-item" id="std-bytes-utf8_step"><a class="ref-name" href="#std-bytes-utf8_step">std.bytes.utf8_step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1765" target="_blank" rel="noopener" title="std.bytes.utf8_step on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.utf8_step(bytes: [u8], i: u64) -> u64 fails { std.Malformed }
```

Validates one UTF-8 scalar starting at `bytes[i]` (`i` in bounds) and returns its byte width
(`1..=4`), refusing a surrogate, an overlong form, a value past U+10FFFF and a cut-off
sequence. The one UTF-8 validator every decoder shares: `std.bytes.validate_utf8`,
`std.bytes.to_str`, `std.text.from_utf8_lossy`, and byte-at-a-time callers.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = "aé€😀"
let i: u64 = 0
while i < d.len() {
    let w = std.bytes.utf8_step(d, i)?
    std.sys.Stdio.write_out("at $i: $w bytes\n")?
    i = i + w
}
```

<div class="ref-item" id="std-bytes-validate_utf8"><a class="ref-name" href="#std-bytes-validate_utf8">std.bytes.validate_utf8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2006" target="_blank" rel="noopener" title="std.bytes.validate_utf8 on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.bytes.validate_utf8(bytes: [u8]) fails { std.Malformed }
```

Validates that `bytes` is well-formed UTF-8 without allocating or copying, failing with
`Malformed { at }` at the first invalid byte (matching `std.bytes.utf8_step`).

Short pure-ASCII inputs (`<= 64` bytes) return inline via `is_ascii_short`. Longer or
non-ASCII inputs delegate to `validate_utf8_slow`, which skips pure-ASCII prefixes via
`skip_ascii_ge64` and checks multi-byte runs with the Keiser-Lemire lookup algorithm.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
std.bytes.validate_utf8("héllo")?
std.sys.Stdio.write_out("héllo is valid\n")?
try { std.bytes.validate_utf8(b"abc\x80def")? } catch { e => { std.sys.Stdio.write_out("abc\\x80def: $e\n")? } }
```

<div class="ref-item" id="std-rt-win_read_at_into"><a class="ref-name" href="#std-rt-win_read_at_into">std.rt.win_read_at_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1624" target="_blank" rel="noopener" title="std.rt.win_read_at_into on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.rt.win_read_at_into(raw: i32, at: u64, len: u64, mut into: std.bytes.Bytes) -> u64 fails { std.os.Errno }
```

Appends up to `len` bytes from `raw` at `at` directly into `into`'s spare tail on Windows
(backing `Bytes.read_at` and `SystemFs.read_at`).

<div class="ref-item" id="std-store_u24_be"><a class="ref-name" href="#std-store_u24_be">std.store_u24_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1090" target="_blank" rel="noopener" title="std.store_u24_be on GitHub">std/bytes.blood ↗</a></div>

```blood sig
fn std.store_u24_be(mut data: buf<u8>, at: u64, v: u32)
```

<div class="ref-item" id="std-store_u24_le"><a class="ref-name" href="#std-store_u24_le">std.store_u24_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L1001" target="_blank" rel="noopener" title="std.store_u24_le on GitHub">std/bytes.blood ↗</a></div>

```blood sig
fn std.store_u24_le(mut data: buf<u8>, at: u64, v: u32)
```


## Methods

<p class="ref-owner" id="of-std-Vec">std.Vec</p>

<div class="ref-item" id="std-Vec-byte"><a class="ref-name" href="#std-Vec-byte">std.Vec.byte</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2827" target="_blank" rel="noopener" title="std.Vec.byte on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.byte(v: Vec<u8>, i: u64) -> u8
```

Byte `i`. Traps `bounds_check` at or past `v.len()`.

<div class="ref-item" id="std-Vec-consume"><a class="ref-name" href="#std-Vec-consume">std.Vec.consume</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L3170" target="_blank" rel="noopener" title="std.Vec.consume on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.consume(mut v: Vec<u8>, count: u64)
```

Drops the first `count` bytes and keeps the capacity: in O(1) when `count == v.len()`, else by
moving the remaining tail to offset `0`. Traps `bounds_check` past `v.len()`.

<div class="ref-item" id="std-Vec-copy_from_slice"><a class="ref-name" href="#std-Vec-copy_from_slice">std.Vec.copy_from_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L3023" target="_blank" rel="noopener" title="std.Vec.copy_from_slice on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.copy_from_slice(mut v: Vec<u8>, at: u64, xs: [u8], from: u64, count: u64)
```

Copies `xs[from..from + count]` over `v[at..at + count]` within `0..v.len()`, trapping `bounds_check` past `v.len()`.

<div class="ref-item" id="std-Vec-copy_from_str"><a class="ref-name" href="#std-Vec-copy_from_str">std.Vec.copy_from_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L3034" target="_blank" rel="noopener" title="std.Vec.copy_from_str on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.copy_from_str(mut v: Vec<u8>, at: u64, s: str, from: u64, count: u64)
```

Copies `s[from..from + count]` over `v[at..at + count]` within `0..v.len()`, trapping `bounds_check` past `v.len()`.

<div class="ref-item" id="std-Vec-grow_u8"><a class="ref-name" href="#std-Vec-grow_u8">std.Vec.grow_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2756" target="_blank" rel="noopener" title="std.Vec.grow_u8 on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.grow_u8(mut v: Vec<u8>, want: u64)
```

Grows `v`'s backing capacity to hold at least `want` total bytes using
[`std.bytes.Bytes.grow`](std-bytes.html#std-bytes-Bytes-grow)'s 64-byte empty floor and doubling policy, keeping `v.len()` intact.
Use [`std.Vec.reserve_u8`](std-vec.html#std-Vec-reserve_u8) to request additional spare bytes past `v.len()`.

<div class="ref-item" id="std-Vec-into_buf"><a class="ref-name" href="#std-Vec-into_buf">std.Vec.into_buf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2800" target="_blank" rel="noopener" title="std.Vec.into_buf on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.into_buf(move v: Vec<u8>) -> buf<u8>
```

Consumes `v` and returns its backing `buf<u8>` without copying.

<div class="ref-item" id="std-Vec-into_str"><a class="ref-name" href="#std-Vec-into_str">std.Vec.into_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2856" target="_blank" rel="noopener" title="std.Vec.into_str on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.into_str(move v: Vec<u8>) -> str fails { std.Malformed }
```

Consumes `v`, validates its bytes as UTF-8, and transfers its backing buffer into an owned
`str` without copying, failing with `Malformed { at }` on invalid UTF-8 (and freeing `v`'s
buffer). An empty vector returns `""` and drops any reserved block; a non-empty vector retains
its capacity on the returned `str` without re-allocating.

<div class="ref-item" id="std-Vec-push_byte"><a class="ref-name" href="#std-Vec-push_byte">std.Vec.push_byte</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2884" target="_blank" rel="noopener" title="std.Vec.push_byte on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.push_byte(mut v: Vec<u8>, x: u8)
```

Appends one byte `x` to `v`.

<div class="ref-item" id="std-Vec-push_hex"><a class="ref-name" href="#std-Vec-push_hex">std.Vec.push_hex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L3134" target="_blank" rel="noopener" title="std.Vec.push_hex on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.push_hex(mut v: Vec<u8>, x: u64, width: u64, case: std.enc.Case)
```

Appends `x` as hex digits in `case`, most significant first, zero-filled to at least
`width` (`width = 0` is the shortest spelling, `0` for zero; high digits never truncate),
straight into `v`'s spare tail with no temporary allocation.

<div class="ref-item" id="std-Vec-push_hex_decoded"><a class="ref-name" href="#std-Vec-push_hex_decoded">std.Vec.push_hex_decoded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L3152" target="_blank" rel="noopener" title="std.Vec.push_hex_decoded on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.push_hex_decoded(mut v: Vec<u8>, s: str) -> u64 fails { std.Malformed }
```

Appends the bytes decoded from hex string `s` (either case) straight into `v`'s unzeroed
spare tail without zero-filling it first. Fails `Malformed { at }` at `s.len` on an odd
length or at the first invalid byte offset, leaving `v.len()` unchanged so partial or
uninitialized tail bytes are never exposed.

<div class="ref-item" id="std-Vec-push_i64"><a class="ref-name" href="#std-Vec-push_i64">std.Vec.push_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L3081" target="_blank" rel="noopener" title="std.Vec.push_i64 on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.push_i64(mut v: Vec<u8>, x: i64)
```

Appends a signed decimal integer straight into `v`'s spare tail, including the most negative `i64`.
Stays free of raw header loads so it remains `const`/VM-evaluable.

<div class="ref-item" id="std-Vec-push_scalar"><a class="ref-name" href="#std-Vec-push_scalar">std.Vec.push_scalar</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L3098" target="_blank" rel="noopener" title="std.Vec.push_scalar on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.push_scalar(mut v: Vec<u8>, input: u32) -> u64
```

Appends the UTF-8 encoding of scalar `input` (`1` to `4` bytes) and returns how many bytes that
took. Invalid scalars append U+FFFD, matching `std.text.from_scalar`.

<div class="ref-item" id="std-Vec-push_str"><a class="ref-name" href="#std-Vec-push_str">std.Vec.push_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L3045" target="_blank" rel="noopener" title="std.Vec.push_str on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.push_str(mut v: Vec<u8>, s: str)
```

Appends every byte of `s` with one copy, growing once for the whole string.

<div class="ref-item" id="std-Vec-push_str_range"><a class="ref-name" href="#std-Vec-push_str_range">std.Vec.push_str_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L3051" target="_blank" rel="noopener" title="std.Vec.push_str_range on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.push_str_range(mut v: Vec<u8>, s: str, from: u64, count: u64)
```

Appends `s[from..from + count]` directly into `v` without allocating an intermediate slice.

<div class="ref-item" id="std-Vec-push_u16_be"><a class="ref-name" href="#std-Vec-push_u16_be">std.Vec.push_u16_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2967" target="_blank" rel="noopener" title="std.Vec.push_u16_be on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.push_u16_be(mut v: Vec<u8>, x: u16)
```

Appends `x`'s two big-endian bytes in one unaligned store.

<div class="ref-item" id="std-Vec-push_u16_le"><a class="ref-name" href="#std-Vec-push_u16_le">std.Vec.push_u16_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2890" target="_blank" rel="noopener" title="std.Vec.push_u16_le on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.push_u16_le(mut v: Vec<u8>, x: u16)
```

Appends `x`'s two little-endian bytes: one grow, one unaligned word store.

<div class="ref-item" id="std-Vec-push_u24_be"><a class="ref-name" href="#std-Vec-push_u24_be">std.Vec.push_u24_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2973" target="_blank" rel="noopener" title="std.Vec.push_u24_be on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.push_u24_be(mut v: Vec<u8>, x: u32)
```

Appends the low 24 bits of `x` as three big-endian bytes, ignoring the high byte.

<div class="ref-item" id="std-Vec-push_u24_le"><a class="ref-name" href="#std-Vec-push_u24_le">std.Vec.push_u24_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2898" target="_blank" rel="noopener" title="std.Vec.push_u24_le on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.push_u24_le(mut v: Vec<u8>, x: u32)
```

Appends the low 24 bits of `x` as three little-endian bytes, ignoring the high byte.

<div class="ref-item" id="std-Vec-push_u32_be"><a class="ref-name" href="#std-Vec-push_u32_be">std.Vec.push_u32_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2981" target="_blank" rel="noopener" title="std.Vec.push_u32_be on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.push_u32_be(mut v: Vec<u8>, x: u32)
```

Appends `x`'s four big-endian bytes in one unaligned store.

<div class="ref-item" id="std-Vec-push_u32_le"><a class="ref-name" href="#std-Vec-push_u32_le">std.Vec.push_u32_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2906" target="_blank" rel="noopener" title="std.Vec.push_u32_le on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.push_u32_le(mut v: Vec<u8>, x: u32)
```

Appends `x`'s four little-endian bytes: one grow, one unaligned word store.

<div class="ref-item" id="std-Vec-push_u64"><a class="ref-name" href="#std-Vec-push_u64">std.Vec.push_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L3063" target="_blank" rel="noopener" title="std.Vec.push_u64 on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.push_u64(mut v: Vec<u8>, x: u64)
```

Appends an unsigned decimal integer straight into `v`'s spare tail with zero `Arena` or
temporary heap allocation. Stays free of raw header loads so it remains `const`/VM-evaluable.

<div class="ref-item" id="std-Vec-push_u64_be"><a class="ref-name" href="#std-Vec-push_u64_be">std.Vec.push_u64_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2987" target="_blank" rel="noopener" title="std.Vec.push_u64_be on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.push_u64_be(mut v: Vec<u8>, x: u64)
```

Appends `x`'s eight big-endian bytes in one unaligned store.

<div class="ref-item" id="std-Vec-push_u64_le"><a class="ref-name" href="#std-Vec-push_u64_le">std.Vec.push_u64_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2914" target="_blank" rel="noopener" title="std.Vec.push_u64_le on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.push_u64_le(mut v: Vec<u8>, x: u64)
```

Appends `x`'s eight little-endian bytes: one grow, one unaligned word store.

<div class="ref-item" id="std-Vec-put_u16_be"><a class="ref-name" href="#std-Vec-put_u16_be">std.Vec.put_u16_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2993" target="_blank" rel="noopener" title="std.Vec.put_u16_be on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.put_u16_be(mut v: Vec<u8>, at: u64, x: u16)
```

Overwrites two big-endian bytes at `at..at + 2` within `0..v.len()`, trapping `bounds_check` past `v.len()`.

<div class="ref-item" id="std-Vec-put_u16_le"><a class="ref-name" href="#std-Vec-put_u16_le">std.Vec.put_u16_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2922" target="_blank" rel="noopener" title="std.Vec.put_u16_le on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.put_u16_le(mut v: Vec<u8>, at: u64, x: u16)
```

Overwrites two little-endian bytes at `at..at + 2` within `0..v.len()`, trapping `bounds_check` past `v.len()`.

<div class="ref-item" id="std-Vec-put_u24_be"><a class="ref-name" href="#std-Vec-put_u24_be">std.Vec.put_u24_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L3000" target="_blank" rel="noopener" title="std.Vec.put_u24_be on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.put_u24_be(mut v: Vec<u8>, at: u64, x: u32)
```

Overwrites `at..at + 3` with the low 24 bits of `x` in big-endian order, ignoring the high
byte. Traps `bounds_check` past `v.len()` before writing any byte.

<div class="ref-item" id="std-Vec-put_u24_le"><a class="ref-name" href="#std-Vec-put_u24_le">std.Vec.put_u24_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2934" target="_blank" rel="noopener" title="std.Vec.put_u24_le on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.put_u24_le(mut v: Vec<u8>, at: u64, x: u32)
```

Overwrites `at..at + 3` with the low 24 bits of `x` in little-endian order, ignoring the high
byte. Traps `bounds_check` past `v.len()` before writing any byte.

<div class="ref-item" id="std-Vec-put_u32_be"><a class="ref-name" href="#std-Vec-put_u32_be">std.Vec.put_u32_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L3011" target="_blank" rel="noopener" title="std.Vec.put_u32_be on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.put_u32_be(mut v: Vec<u8>, at: u64, x: u32)
```

Overwrites four big-endian bytes at `at..at + 4` within `0..v.len()`, trapping `bounds_check` past `v.len()`.

<div class="ref-item" id="std-Vec-put_u32_le"><a class="ref-name" href="#std-Vec-put_u32_le">std.Vec.put_u32_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2945" target="_blank" rel="noopener" title="std.Vec.put_u32_le on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.put_u32_le(mut v: Vec<u8>, at: u64, x: u32)
```

Overwrites four little-endian bytes at `at..at + 4` within `0..v.len()`, trapping `bounds_check` past `v.len()`.

<div class="ref-item" id="std-Vec-put_u64_be"><a class="ref-name" href="#std-Vec-put_u64_be">std.Vec.put_u64_be</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L3017" target="_blank" rel="noopener" title="std.Vec.put_u64_be on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.put_u64_be(mut v: Vec<u8>, at: u64, x: u64)
```

Overwrites eight big-endian bytes at `at..at + 8` within `0..v.len()`, trapping `bounds_check` past `v.len()`.

<div class="ref-item" id="std-Vec-put_u64_le"><a class="ref-name" href="#std-Vec-put_u64_le">std.Vec.put_u64_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2956" target="_blank" rel="noopener" title="std.Vec.put_u64_le on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.put_u64_le(mut v: Vec<u8>, at: u64, x: u64)
```

Overwrites eight little-endian bytes at `at..at + 8` within `0..v.len()`, trapping `bounds_check` past `v.len()`.

<div class="ref-item" id="std-Vec-read_at"><a class="ref-name" href="#std-Vec-read_at">std.Vec.read_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L3290" target="_blank" rel="noopener" title="std.Vec.read_at on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.read_at(mut v: Vec<u8>, raw: i32, at: u64, len: u64) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Appends up to `len` bytes of the file behind raw descriptor `raw`, starting at file offset
`at`, through `pread`, so it neither uses nor moves the descriptor's own offset. Rejects
`at > MAX_FILE_LEN` with `EINVAL` (even when `len == 0`) on all platforms. POSIX clamps the
range to `MAX_FILE_LEN - at`, while Windows `read_at_win` stops at
`total > MAX_FILE_LEN - at`. Initially reserves up to `min(len, 65536)` bytes when the
spare tail is empty or below half a chunk and grows geometrically only as bytes arrive, and
reuses existing spare capacity in place. Continues short reads and retries `EINTR`; returns
how many it appended, fewer than `len` only at end of file or the POSIX file-limit clamp.
Bytes appended before another error stay in `v`.

<div class="ref-item" id="std-Vec-read_from_borrowed_fd"><a class="ref-name" href="#std-Vec-read_from_borrowed_fd">std.Vec.read_from_borrowed_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L3204" target="_blank" rel="noopener" title="std.Vec.read_from_borrowed_fd on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.read_from_borrowed_fd(mut v: Vec<u8>, fd: std.os.BorrowedFd, min_spare: u64) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Reads once from borrowed descriptor `fd` straight into `v`'s spare tail, first growing `v` so
at least `min_spare` bytes are free (at least `1` when `min_spare == 0` so a new or full buffer
still issues a non-empty read), and advances `v.len()` over the bytes the kernel wrote (at most
`std.os.IO_MAX`). Returns how many it read; `0` is end of file. Retries `EINTR`; any other
error leaves `v`'s contents and length unchanged (capacity may have grown). Use
[`std.Vec.read_from_borrowed_fd_upto`](std-bytes.html#std-Vec-read_from_borrowed_fd_upto) when you need a strict cap (including `0`) on bytes
read.

<div class="ref-item" id="std-Vec-read_from_borrowed_fd_upto"><a class="ref-name" href="#std-Vec-read_from_borrowed_fd_upto">std.Vec.read_from_borrowed_fd_upto</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L3231" target="_blank" rel="noopener" title="std.Vec.read_from_borrowed_fd_upto on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.read_from_borrowed_fd_upto(mut v: Vec<u8>, fd: std.os.BorrowedFd, max_bytes: u64) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Reads once from borrowed descriptor `fd` straight into `v`'s spare tail, capped at
`min(max_bytes, std.os.IO_MAX)` even when `v` holds more spare capacity, and advances `v.len()`
over the bytes the kernel wrote. Returns `0` immediately when `max_bytes == 0` without
reserving or calling [`std.os.BorrowedFd.read`](std-os.html#std-os-BorrowedFd-read). Fails `ENOMEM` when `v.len()` plus that cap
would overflow `u64`. Retries `EINTR`, and leaves `v`'s contents unchanged on any other error.

<div class="ref-item" id="std-Vec-read_from_fd"><a class="ref-name" href="#std-Vec-read_from_fd">std.Vec.read_from_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L3222" target="_blank" rel="noopener" title="std.Vec.read_from_fd on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.read_from_fd(mut v: Vec<u8>, fd: std.os.Fd, min_spare: u64) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Reads once from `fd` straight into `v`'s spare tail; owning-descriptor counterpart of
[`std.Vec.read_from_borrowed_fd`](std-bytes.html#std-Vec-read_from_borrowed_fd). Use [`std.Vec.read_from_fd_upto`](std-bytes.html#std-Vec-read_from_fd_upto) when you need a strict cap
(including `0`) on bytes read.

<div class="ref-item" id="std-Vec-read_from_fd_upto"><a class="ref-name" href="#std-Vec-read_from_fd_upto">std.Vec.read_from_fd_upto</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L3247" target="_blank" rel="noopener" title="std.Vec.read_from_fd_upto on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.read_from_fd_upto(mut v: Vec<u8>, fd: std.os.Fd, max_bytes: u64) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Reads once from `fd` straight into `v`'s spare tail, capped at `min(max_bytes, std.os.IO_MAX)`;
owning-descriptor counterpart of [`std.Vec.read_from_borrowed_fd_upto`](std-bytes.html#std-Vec-read_from_borrowed_fd_upto).

<div class="ref-item" id="std-Vec-recv_from_fd"><a class="ref-name" href="#std-Vec-recv_from_fd">std.Vec.recv_from_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L3256" target="_blank" rel="noopener" title="std.Vec.recv_from_fd on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.recv_from_fd(mut v: Vec<u8>, fd: std.os.Fd, probe: u64) -> std.sys.DatagramInfo needs { std.os.Libc } fails { std.os.Errno }
```

Receives one datagram from socket `fd` straight into `v`'s spare tail, first growing `v` so at
least `probe` bytes are free, and advances `v.len()` over exactly the bytes the kernel wrote
(at most `min(probe, std.os.IO_MAX)`; `0` is a valid empty datagram, not EOF). Retries `EINTR`;
any other error leaves `v` unchanged. POSIX only: fails `ENOSYS` before reserving on Windows and
WASM (see [`std.os.recv_from_slice`](std-os.html#std-os-recv_from_slice)).

<div class="ref-item" id="std-Vec-resize_u8"><a class="ref-name" href="#std-Vec-resize_u8">std.Vec.resize_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2765" target="_blank" rel="noopener" title="std.Vec.resize_u8 on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.resize_u8(mut v: Vec<u8>, new_len: u64, fill: u8)
```

Sets `v`'s length to `new_len`, truncating in place when `new_len <= v.len()` and filling
`v.len()..new_len` with `fill` when growing so spare capacity is never exposed uninitialized.

<div class="ref-item" id="std-Vec-to_str"><a class="ref-name" href="#std-Vec-to_str">std.Vec.to_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2847" target="_blank" rel="noopener" title="std.Vec.to_str on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.to_str(v: Vec<u8>) -> str fails { std.Malformed }
```

Validates `v`'s bytes as UTF-8 and copies them into an owned `str`, failing with
`Malformed { at }` on invalid UTF-8. Prefer [`std.Vec.into_str`](std-bytes.html#std-Vec-into_str) when `v` is no longer needed.

<div class="ref-item" id="std-Vec-to_str_ascii"><a class="ref-name" href="#std-Vec-to_str_ascii">std.Vec.to_str_ascii</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2878" target="_blank" rel="noopener" title="std.Vec.to_str_ascii on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.to_str_ascii(v: Vec<u8>) -> str fails { std.Malformed }
```

[`std.bytes.to_str_ascii`](std-bytes.html#std-bytes-to_str_ascii) over `v`'s bytes.

<div class="ref-item" id="std-Vec-to_str_range"><a class="ref-name" href="#std-Vec-to_str_range">std.Vec.to_str_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2872" target="_blank" rel="noopener" title="std.Vec.to_str_range on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.to_str_range(v: Vec<u8>, from: u64, to: u64) -> str fails { std.Malformed }
```

Validates `from..to` (`from <= to <= v.len()`) as UTF-8 and copies them into an owned `str`,
trapping `bounds_check` past `v.len()` and failing with `Malformed { at }` on invalid UTF-8.

<div class="ref-item" id="std-Vec-truncate_zeroize"><a class="ref-name" href="#std-Vec-truncate_zeroize">std.Vec.truncate_zeroize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2787" target="_blank" rel="noopener" title="std.Vec.truncate_zeroize on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.truncate_zeroize(mut v: Vec<u8>, new_len: u64)
```

Wipes `new_len..v.len()` via volatile memset and truncates `v` to `new_len`.

<div class="ref-item" id="std-Vec-view_range"><a class="ref-name" href="#std-Vec-view_range">std.Vec.view_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2815" target="_blank" rel="noopener" title="std.Vec.view_range on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.view_range(v: Vec<u8>, from: u64, to: u64) -> [u8]
```

Subslice `from..to` of `v`, without copying. Traps `bounds_check` past `v.len()`.

<div class="ref-item" id="std-Vec-view_span"><a class="ref-name" href="#std-Vec-view_span">std.Vec.view_span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2807" target="_blank" rel="noopener" title="std.Vec.view_span on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.view_span(v: Vec<u8>, s: std.bytes.Span) -> [u8]
```

The bytes `s` covers, without copying them. Traps `bounds_check` when `s` ends past `v.len()`.

<div class="ref-item" id="std-Vec-write_spare_u8"><a class="ref-name" href="#std-Vec-write_spare_u8">std.Vec.write_spare_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L658" target="_blank" rel="noopener" title="std.Vec.write_spare_u8 on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.write_spare_u8(mut v: Vec<u8>, max_add: u64, f: |mut std.bytes.SpareWriter| -> () fails E) -> u64 fails E
```

Ensures room for `max_add` bytes past `v.len()` without zero-filling them, hands `f` a
write-only [`std.bytes.SpareWriter`](std-bytes.html#std-bytes-SpareWriter) bounded to `max_add` bytes, and commits the cursor's
written count on success. Unwritten tail bytes are never readable or committable. If `f` fails
or exits early, `v.len()` is restored to its prior length. Traps `integer_overflow` if
`v.len() + max_add` overflows.

<div class="ref-item" id="std-Vec-zeroed_u8"><a class="ref-name" href="#std-Vec-zeroed_u8">std.Vec.zeroed_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2740" target="_blank" rel="noopener" title="std.Vec.zeroed_u8 on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.zeroed_u8(n: u64) -> Vec<u8>
```

`n` zero-filled bytes (`0..n` initialized to `0u8`). An empty request allocates nothing.

<div class="ref-item" id="std-Vec-zeroize"><a class="ref-name" href="#std-Vec-zeroize">std.Vec.zeroize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood#L2782" target="_blank" rel="noopener" title="std.Vec.zeroize on GitHub">std/bytes.blood ↗</a></div>

```blood sig
pub fn std.Vec.zeroize(mut v: Vec<u8>)
```

Wipes `v`'s full backing block (including spare capacity past `v.len()`) via volatile memset
and resets `v.len()` to `0`, keeping `cap`.


## Trait implementations

<p class="ref-impls"><code id="std-bytes-Eq_for_ByteSetMode">std.Eq for std.bytes.ByteSetMode</code> <code id="std-bytes-Eq_for_Span">std.Eq for std.bytes.Span</code> <code id="std-bytes-Show_for_ByteSetMode">std.Show for std.bytes.ByteSetMode</code> <code id="std-bytes-Show_for_Span">std.Show for std.bytes.Span</code> <code id="std-Default_for_bytes_Bytes">std.Default for std.bytes.Bytes</code> <code id="std-Default_for_bytes_Writer">std.Default for std.bytes.Writer</code> <code id="std-Eq_for_bytes_ByteSet">std.Eq for std.bytes.ByteSet</code> <code id="std-Eq_for_bytes_Writer">std.Eq for std.bytes.Writer</code></p>


## Files

| File | Items |
|---|---|
| [std/bytes.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes.blood) | 180 |
| [std/bytes/cursor.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/cursor.blood) | 50 |
| [std/bytes/ops.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/ops.blood) | 30 |
| [std/bytes/set.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/bytes/set.blood) | 15 |

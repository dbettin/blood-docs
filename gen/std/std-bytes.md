---
title: std/bytes
description: std.bytes.Bytes, Reader and Writer: building and parsing binary data and text. 275 public items, generated from blood's own signatures and doc comments.
---

Generated with `blood map --sig --docs` from blood 0.0.19. Parameters borrow unless the signature says `mut` or `move`. Look one up offline with `blood show --docs NAME`.

| File | Items |
|---|---|
| [std/bytes.blood](#std-bytes-blood) | 180 |
| [std/bytes/cursor.blood](#std-bytes-cursor-blood) | 50 |
| [std/bytes/ops.blood](#std-bytes-ops-blood) | 30 |
| [std/bytes/set.blood](#std-bytes-set-blood) | 15 |

## std/bytes.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-bytes-Bytes"><a class="ref-name" href="#std-bytes-Bytes">std.bytes.Bytes</a></div>

```blood sig
pub struct std.bytes.Bytes
```

An owned, growable byte buffer for I/O.

<div class="ref-item" id="std-bytes-Span"><a class="ref-name" href="#std-bytes-Span">std.bytes.Span</a></div>

```blood sig
pub struct std.bytes.Span
```

<div class="ref-item" id="std-bytes-SpareWriter"><a class="ref-name" href="#std-bytes-SpareWriter">std.bytes.SpareWriter</a></div>

```blood sig
pub struct std.bytes.SpareWriter
```

A sequential write-only cursor over a buffer's spare tail.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-bytes-Bytes-byte"><a class="ref-name" href="#std-bytes-Bytes-byte">std.bytes.Bytes.byte</a></div>

```blood sig
pub fn std.bytes.Bytes.byte(b: std.bytes.Bytes, i: u64) -> u8
```

Byte `i`.

<div class="ref-item" id="std-bytes-Bytes-cap"><a class="ref-name" href="#std-bytes-Bytes-cap">std.bytes.Bytes.cap</a></div>

```blood sig
pub fn std.bytes.Bytes.cap(b: std.bytes.Bytes) -> u64
```

How many bytes `b` can hold before it grows (guard bytes not counted).

<div class="ref-item" id="std-bytes-Bytes-clear"><a class="ref-name" href="#std-bytes-Bytes-clear">std.bytes.Bytes.clear</a></div>

```blood sig
pub fn std.bytes.Bytes.clear(mut b: std.bytes.Bytes)
```

Drops every byte, keeping the capacity: the next request writes into the same block.

<div class="ref-item" id="std-bytes-Bytes-consume"><a class="ref-name" href="#std-bytes-Bytes-consume">std.bytes.Bytes.consume</a></div>

```blood sig
pub fn std.bytes.Bytes.consume(mut b: std.bytes.Bytes, count: u64)
```

Drops the first `count` bytes and keeps the capacity: in O(1) when `count == len` (the usual case once every request is handled), else by moving the remaining tail to offset `0`.

<div class="ref-item" id="std-bytes-Bytes-copy_from_slice"><a class="ref-name" href="#std-bytes-Bytes-copy_from_slice">std.bytes.Bytes.copy_from_slice</a></div>

```blood sig
pub fn std.bytes.Bytes.copy_from_slice(mut b: std.bytes.Bytes, at: u64, xs: [u8], from: u64, count: u64)
```

Copies `xs[from..from + count]` over `b[at..at + count]` within `0..len`, trapping `bounds_check` past `len`.

<div class="ref-item" id="std-bytes-Bytes-copy_from_str"><a class="ref-name" href="#std-bytes-Bytes-copy_from_str">std.bytes.Bytes.copy_from_str</a></div>

```blood sig
pub fn std.bytes.Bytes.copy_from_str(mut b: std.bytes.Bytes, at: u64, s: str, from: u64, count: u64)
```

Copies `s[from..from + count]` over `b[at..at + count]` within `0..len`, trapping `bounds_check` past `len`.

<div class="ref-item" id="std-bytes-Bytes-copy_within"><a class="ref-name" href="#std-bytes-Bytes-copy_within">std.bytes.Bytes.copy_within</a></div>

```blood sig
pub fn std.bytes.Bytes.copy_within(mut b: std.bytes.Bytes, dst: u64, src: u64, count: u64)
```

Moves `count` bytes from `b[src..src + count]` to `b[dst..dst + count]` within `0..len` (overlap-safe).

<div class="ref-item" id="std-bytes-Bytes-from_vec"><a class="ref-name" href="#std-bytes-Bytes-from_vec">std.bytes.Bytes.from_vec</a></div>

```blood sig
pub fn std.bytes.Bytes.from_vec(move v: Vec<u8>) -> std.bytes.Bytes
```

Consumes `v` and wraps its backing buffer as a `Bytes` without copying: the canonical way a `Vec<u8>` becomes a `Bytes` (matches `std.arena.Arena.from_vec`).

<div class="ref-item" id="std-bytes-Bytes-grow"><a class="ref-name" href="#std-bytes-Bytes-grow">std.bytes.Bytes.grow</a></div>

```blood sig
pub fn std.bytes.Bytes.grow(mut b: std.bytes.Bytes, want: u64)
```

Grows `b` to hold `want` bytes: an empty buffer takes exactly `want` (64 at the least), so one bulk `push_bytes` allocates its payload once rather than doubling from 64, and a buffer with bytes doubles from its block until it fits.

<div class="ref-item" id="std-bytes-Bytes-into_buf"><a class="ref-name" href="#std-bytes-Bytes-into_buf">std.bytes.Bytes.into_buf</a></div>

```blood sig
pub fn std.bytes.Bytes.into_buf(move b: std.bytes.Bytes) -> buf<u8>
```

Consumes `b` and hands back its filled bytes `0..len` as a buffer of exactly that length, for a task b1114 export returning `buf<u8>` or any caller that reads the length of what it got.

<div class="ref-item" id="std-bytes-Bytes-into_str"><a class="ref-name" href="#std-bytes-Bytes-into_str">std.bytes.Bytes.into_str</a></div>

```blood sig
pub fn std.bytes.Bytes.into_str(move b: std.bytes.Bytes) -> str fails { std.Malformed }
```

Consumes `b`, validates its filled bytes `0..len` as UTF-8, and transfers its backing buffer into an owned `str` without copying, failing with `Malformed { at }` on invalid UTF-8 (and freeing `b`'s buffer).

<div class="ref-item" id="std-bytes-Bytes-into_str_lossy"><a class="ref-name" href="#std-bytes-Bytes-into_str_lossy">std.bytes.Bytes.into_str_lossy</a></div>

```blood sig
pub fn std.bytes.Bytes.into_str_lossy(move b: std.bytes.Bytes) -> str
```

Consumes `b`, validates its filled bytes `0..len` as UTF-8, and transfers its backing buffer into an owned `str` without copying when valid.

<div class="ref-item" id="std-bytes-Bytes-into_vec"><a class="ref-name" href="#std-bytes-Bytes-into_vec">std.bytes.Bytes.into_vec</a></div>

```blood sig
pub fn std.bytes.Bytes.into_vec(move b: std.bytes.Bytes) -> Vec<u8>
```

Consumes `b` and returns its filled bytes `0..len` as an owned `Vec<u8>` without copying, truncating any spare tail in place when `b` is uniquely owned.

<div class="ref-item" id="std-bytes-Bytes-is_empty"><a class="ref-name" href="#std-bytes-Bytes-is_empty">std.bytes.Bytes.is_empty</a></div>

```blood sig
pub fn std.bytes.Bytes.is_empty(b: std.bytes.Bytes) -> bool
```

<div class="ref-item" id="std-bytes-Bytes-len"><a class="ref-name" href="#std-bytes-Bytes-len">std.bytes.Bytes.len</a></div>

```blood sig
pub fn std.bytes.Bytes.len(b: std.bytes.Bytes) -> u64
```

<div class="ref-item" id="std-bytes-Bytes-new"><a class="ref-name" href="#std-bytes-Bytes-new">std.bytes.Bytes.new</a></div>

```blood sig
pub fn std.bytes.Bytes.new() -> std.bytes.Bytes
```

An empty buffer that grows on its first push.

<div class="ref-item" id="std-bytes-Bytes-push_byte"><a class="ref-name" href="#std-bytes-Bytes-push_byte">std.bytes.Bytes.push_byte</a></div>

```blood sig
pub fn std.bytes.Bytes.push_byte(mut b: std.bytes.Bytes, x: u8)
```

<div class="ref-item" id="std-bytes-Bytes-push_bytes"><a class="ref-name" href="#std-bytes-Bytes-push_bytes">std.bytes.Bytes.push_bytes</a></div>

```blood sig
pub fn std.bytes.Bytes.push_bytes(mut b: std.bytes.Bytes, xs: [u8])
```

<div class="ref-item" id="std-bytes-Bytes-push_hex"><a class="ref-name" href="#std-bytes-Bytes-push_hex">std.bytes.Bytes.push_hex</a></div>

```blood sig
pub fn std.bytes.Bytes.push_hex(mut b: std.bytes.Bytes, x: u64, width: u64, case: std.enc.Case)
```

Appends `x` as hex digits in `case`, most significant first, zero-filled to at least `width` (`width = 0` is the shortest spelling, `0` for zero; high digits never truncate), straight into the spare tail: the one integer hex writer in std, with no temporary.

<div class="ref-item" id="std-bytes-Bytes-push_hex_decoded"><a class="ref-name" href="#std-bytes-Bytes-push_hex_decoded">std.bytes.Bytes.push_hex_decoded</a></div>

```blood sig
pub fn std.bytes.Bytes.push_hex_decoded(mut b: std.bytes.Bytes, s: str) -> u64 fails { std.Malformed }
```

Appends the bytes decoded from hex string `s` (either case) straight into `b`'s unzeroed spare tail without zero-filling it first.

<div class="ref-item" id="std-bytes-Bytes-push_i64"><a class="ref-name" href="#std-bytes-Bytes-push_i64">std.bytes.Bytes.push_i64</a></div>

```blood sig
pub fn std.bytes.Bytes.push_i64(mut b: std.bytes.Bytes, x: i64)
```

Appends a signed decimal integer straight into `b`'s spare tail, including the most negative i64.

<div class="ref-item" id="std-bytes-Bytes-push_scalar"><a class="ref-name" href="#std-bytes-Bytes-push_scalar">std.bytes.Bytes.push_scalar</a></div>

```blood sig
pub fn std.bytes.Bytes.push_scalar(mut b: std.bytes.Bytes, input: u32) -> u64
```

Appends the UTF-8 encoding of scalar `input` (`1` to `4` bytes) and returns how many bytes that took.

<div class="ref-item" id="std-bytes-Bytes-push_str"><a class="ref-name" href="#std-bytes-Bytes-push_str">std.bytes.Bytes.push_str</a></div>

```blood sig
pub fn std.bytes.Bytes.push_str(mut b: std.bytes.Bytes, s: str)
```

<div class="ref-item" id="std-bytes-Bytes-push_str_range"><a class="ref-name" href="#std-bytes-Bytes-push_str_range">std.bytes.Bytes.push_str_range</a></div>

```blood sig
pub fn std.bytes.Bytes.push_str_range(mut b: std.bytes.Bytes, s: str, from: u64, count: u64)
```

Appends `s[from..from + count]` directly into `b` without allocating an intermediate slice.

<div class="ref-item" id="std-bytes-Bytes-push_u16_be"><a class="ref-name" href="#std-bytes-Bytes-push_u16_be">std.bytes.Bytes.push_u16_be</a></div>

```blood sig
pub fn std.bytes.Bytes.push_u16_be(mut b: std.bytes.Bytes, v: u16)
```

Appends `v`'s two big-endian bytes in one unaligned store.

<div class="ref-item" id="std-bytes-Bytes-push_u16_le"><a class="ref-name" href="#std-bytes-Bytes-push_u16_le">std.bytes.Bytes.push_u16_le</a></div>

```blood sig
pub fn std.bytes.Bytes.push_u16_le(mut b: std.bytes.Bytes, v: u16)
```

Appends `v`'s two little-endian bytes: inline fast path when 2 spare bytes fit, cold reserve otherwise.

<div class="ref-item" id="std-bytes-Bytes-push_u24_be"><a class="ref-name" href="#std-bytes-Bytes-push_u24_be">std.bytes.Bytes.push_u24_be</a></div>

```blood sig
pub fn std.bytes.Bytes.push_u24_be(mut b: std.bytes.Bytes, v: u32)
```

Appends the low 24 bits of `v` as three big-endian bytes, ignoring the high byte.

<div class="ref-item" id="std-bytes-Bytes-push_u24_le"><a class="ref-name" href="#std-bytes-Bytes-push_u24_le">std.bytes.Bytes.push_u24_le</a></div>

```blood sig
pub fn std.bytes.Bytes.push_u24_le(mut b: std.bytes.Bytes, v: u32)
```

Appends the low 24 bits of `v` as three little-endian bytes, ignoring the high byte.

<div class="ref-item" id="std-bytes-Bytes-push_u32_be"><a class="ref-name" href="#std-bytes-Bytes-push_u32_be">std.bytes.Bytes.push_u32_be</a></div>

```blood sig
pub fn std.bytes.Bytes.push_u32_be(mut b: std.bytes.Bytes, v: u32)
```

Appends `v`'s four big-endian bytes in one unaligned store.

<div class="ref-item" id="std-bytes-Bytes-push_u32_le"><a class="ref-name" href="#std-bytes-Bytes-push_u32_le">std.bytes.Bytes.push_u32_le</a></div>

```blood sig
pub fn std.bytes.Bytes.push_u32_le(mut b: std.bytes.Bytes, v: u32)
```

Appends `v`'s four little-endian bytes: one reserve, one unaligned word store.

<div class="ref-item" id="std-bytes-Bytes-push_u64"><a class="ref-name" href="#std-bytes-Bytes-push_u64">std.bytes.Bytes.push_u64</a></div>

```blood sig
pub fn std.bytes.Bytes.push_u64(mut b: std.bytes.Bytes, x: u64)
```

Appends an unsigned decimal integer straight into `b`'s spare tail with zero `Arena` or temporary heap allocation.

<div class="ref-item" id="std-bytes-Bytes-push_u64_be"><a class="ref-name" href="#std-bytes-Bytes-push_u64_be">std.bytes.Bytes.push_u64_be</a></div>

```blood sig
pub fn std.bytes.Bytes.push_u64_be(mut b: std.bytes.Bytes, v: u64)
```

Appends `v`'s eight big-endian bytes in one unaligned store.

<div class="ref-item" id="std-bytes-Bytes-push_u64_le"><a class="ref-name" href="#std-bytes-Bytes-push_u64_le">std.bytes.Bytes.push_u64_le</a></div>

```blood sig
pub fn std.bytes.Bytes.push_u64_le(mut b: std.bytes.Bytes, v: u64)
```

Appends `v`'s eight little-endian bytes: inline fast path when 8 spare bytes fit, cold reserve otherwise.

<div class="ref-item" id="std-bytes-Bytes-put_u16_be"><a class="ref-name" href="#std-bytes-Bytes-put_u16_be">std.bytes.Bytes.put_u16_be</a></div>

```blood sig
pub fn std.bytes.Bytes.put_u16_be(mut b: std.bytes.Bytes, at: u64, v: u16)
```

Overwrites two big-endian bytes at `at..at + 2` within `0..len`, trapping `bounds_check` past `len`.

<div class="ref-item" id="std-bytes-Bytes-put_u16_le"><a class="ref-name" href="#std-bytes-Bytes-put_u16_le">std.bytes.Bytes.put_u16_le</a></div>

```blood sig
pub fn std.bytes.Bytes.put_u16_le(mut b: std.bytes.Bytes, at: u64, v: u16)
```

Overwrites two little-endian bytes at `at..at + 2` within `0..len`, trapping `bounds_check` past `len`.

<div class="ref-item" id="std-bytes-Bytes-put_u24_be"><a class="ref-name" href="#std-bytes-Bytes-put_u24_be">std.bytes.Bytes.put_u24_be</a></div>

```blood sig
pub fn std.bytes.Bytes.put_u24_be(mut b: std.bytes.Bytes, at: u64, v: u32)
```

Overwrites `at..at + 3` with the low 24 bits of `v` in big-endian order, ignoring the high byte.

<div class="ref-item" id="std-bytes-Bytes-put_u24_le"><a class="ref-name" href="#std-bytes-Bytes-put_u24_le">std.bytes.Bytes.put_u24_le</a></div>

```blood sig
pub fn std.bytes.Bytes.put_u24_le(mut b: std.bytes.Bytes, at: u64, v: u32)
```

Overwrites `at..at + 3` with the low 24 bits of `v` in little-endian order, ignoring the high byte.

<div class="ref-item" id="std-bytes-Bytes-put_u32_be"><a class="ref-name" href="#std-bytes-Bytes-put_u32_be">std.bytes.Bytes.put_u32_be</a></div>

```blood sig
pub fn std.bytes.Bytes.put_u32_be(mut b: std.bytes.Bytes, at: u64, v: u32)
```

Overwrites four big-endian bytes at `at..at + 4` within `0..len`, trapping `bounds_check` past `len`.

<div class="ref-item" id="std-bytes-Bytes-put_u32_le"><a class="ref-name" href="#std-bytes-Bytes-put_u32_le">std.bytes.Bytes.put_u32_le</a></div>

```blood sig
pub fn std.bytes.Bytes.put_u32_le(mut b: std.bytes.Bytes, at: u64, v: u32)
```

Overwrites four little-endian bytes at `at..at + 4` within `0..len`, trapping `bounds_check` past `len`.

<div class="ref-item" id="std-bytes-Bytes-put_u64_be"><a class="ref-name" href="#std-bytes-Bytes-put_u64_be">std.bytes.Bytes.put_u64_be</a></div>

```blood sig
pub fn std.bytes.Bytes.put_u64_be(mut b: std.bytes.Bytes, at: u64, v: u64)
```

Overwrites eight big-endian bytes at `at..at + 8` within `0..len`, trapping `bounds_check` past `len`.

<div class="ref-item" id="std-bytes-Bytes-put_u64_le"><a class="ref-name" href="#std-bytes-Bytes-put_u64_le">std.bytes.Bytes.put_u64_le</a></div>

```blood sig
pub fn std.bytes.Bytes.put_u64_le(mut b: std.bytes.Bytes, at: u64, v: u64)
```

Overwrites eight little-endian bytes at `at..at + 8` within `0..len`, trapping `bounds_check` past `len`.

<div class="ref-item" id="std-bytes-Bytes-read_at"><a class="ref-name" href="#std-bytes-Bytes-read_at">std.bytes.Bytes.read_at</a></div>

```blood sig
pub fn std.bytes.Bytes.read_at(mut b: std.bytes.Bytes, raw: i32, at: u64, len: u64) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Appends up to `len` bytes of the file behind raw descriptor `raw`, starting at file offset `at`, through `pread`, so it neither uses nor moves the descriptor's own offset.

<div class="ref-item" id="std-bytes-Bytes-read_from_borrowed_fd"><a class="ref-name" href="#std-bytes-Bytes-read_from_borrowed_fd">std.bytes.Bytes.read_from_borrowed_fd</a></div>

```blood sig
pub fn std.bytes.Bytes.read_from_borrowed_fd(mut b: std.bytes.Bytes, fd: std.os.BorrowedFd, min_spare: u64) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Reads once from borrowed descriptor `fd` straight into `b`'s spare tail, first growing `b` so at least `min_spare` bytes are free (at least `1` when `min_spare == 0` so a new or full buffer still issues a non-empty read), and advances `len` over the bytes the kernel wrote (at most `std.os.IO_MAX`).

<div class="ref-item" id="std-bytes-Bytes-read_from_borrowed_fd_upto"><a class="ref-name" href="#std-bytes-Bytes-read_from_borrowed_fd_upto">std.bytes.Bytes.read_from_borrowed_fd_upto</a></div>

```blood sig
pub fn std.bytes.Bytes.read_from_borrowed_fd_upto(mut b: std.bytes.Bytes, fd: std.os.BorrowedFd, max_bytes: u64) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Reads once from borrowed descriptor `fd` straight into `b`'s spare tail, capped at `min(max_bytes, std.os.IO_MAX)` even when `b` holds more spare capacity, and advances `len` over the bytes the kernel wrote.

<div class="ref-item" id="std-bytes-Bytes-read_from_fd"><a class="ref-name" href="#std-bytes-Bytes-read_from_fd">std.bytes.Bytes.read_from_fd</a></div>

```blood sig
pub fn std.bytes.Bytes.read_from_fd(mut b: std.bytes.Bytes, fd: std.os.Fd, min_spare: u64) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Reads once from `fd` straight into `b`'s spare tail; owning-descriptor counterpart of [`std.bytes.Bytes.read_from_borrowed_fd`](std-bytes.html#std-bytes-Bytes-read_from_borrowed_fd).

<div class="ref-item" id="std-bytes-Bytes-read_from_fd_upto"><a class="ref-name" href="#std-bytes-Bytes-read_from_fd_upto">std.bytes.Bytes.read_from_fd_upto</a></div>

```blood sig
pub fn std.bytes.Bytes.read_from_fd_upto(mut b: std.bytes.Bytes, fd: std.os.Fd, max_bytes: u64) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Reads once from `fd` straight into `b`'s spare tail, capped at `min(max_bytes, std.os.IO_MAX)`; owning-descriptor counterpart of [`std.bytes.Bytes.read_from_borrowed_fd_upto`](std-bytes.html#std-bytes-Bytes-read_from_borrowed_fd_upto).

<div class="ref-item" id="std-bytes-Bytes-recv_from_fd"><a class="ref-name" href="#std-bytes-Bytes-recv_from_fd">std.bytes.Bytes.recv_from_fd</a></div>

```blood sig
pub fn std.bytes.Bytes.recv_from_fd(mut b: std.bytes.Bytes, fd: std.os.Fd, probe: u64) -> std.sys.DatagramInfo needs { std.os.Libc } fails { std.os.Errno }
```

Receives one IPv4 or IPv6 datagram from socket `fd` straight into `b`'s spare tail, first growing `b` so at least `probe` bytes are free, and advances `len` over exactly the bytes the kernel wrote (at most `min(probe, std.os.IO_MAX)`; `0` is a valid empty datagram, not EOF).

<div class="ref-item" id="std-bytes-Bytes-reserve"><a class="ref-name" href="#std-bytes-Bytes-reserve">std.bytes.Bytes.reserve</a></div>

```blood sig
pub fn std.bytes.Bytes.reserve(mut b: std.bytes.Bytes, spare: u64)
```

Makes room for `spare` bytes past `len`, growing through [`std.bytes.Bytes.grow`](std-bytes.html#std-bytes-Bytes-grow) when the block is full.

<div class="ref-item" id="std-bytes-Bytes-resize"><a class="ref-name" href="#std-bytes-Bytes-resize">std.bytes.Bytes.resize</a></div>

```blood sig
pub fn std.bytes.Bytes.resize(mut b: std.bytes.Bytes, new_len: u64, fill: u8)
```

Sets `b`'s filled length to `new_len`, truncating in place when `new_len <= len` and filling `len..new_len` with `fill` when growing so spare capacity is never exposed uninitialized.

<div class="ref-item" id="std-bytes-Bytes-set"><a class="ref-name" href="#std-bytes-Bytes-set">std.bytes.Bytes.set</a></div>

```blood sig
pub fn std.bytes.Bytes.set(mut b: std.bytes.Bytes, i: u64, v: u8)
```

Writes `v` at byte `i`.

<div class="ref-item" id="std-bytes-Bytes-slice_mut"><a class="ref-name" href="#std-bytes-Bytes-slice_mut">std.bytes.Bytes.slice_mut</a></div>

```blood sig
pub fn std.bytes.Bytes.slice_mut(mut b: std.bytes.Bytes, from: u64, to: u64) -> [u8]
```

Mutable view of initialized bytes `from..to` (`from <= to <= len`).

<div class="ref-item" id="std-bytes-Bytes-to_str"><a class="ref-name" href="#std-bytes-Bytes-to_str">std.bytes.Bytes.to_str</a></div>

```blood sig
pub fn std.bytes.Bytes.to_str(b: std.bytes.Bytes) -> str fails { std.Malformed }
```

Validates filled bytes `0..len` as UTF-8 and copies them into an owned `str`, failing with `Malformed { at }` on invalid UTF-8.

<div class="ref-item" id="std-bytes-Bytes-to_str_ascii"><a class="ref-name" href="#std-bytes-Bytes-to_str_ascii">std.bytes.Bytes.to_str_ascii</a></div>

```blood sig
pub fn std.bytes.Bytes.to_str_ascii(b: std.bytes.Bytes) -> str fails { std.Malformed }
```

[`std.bytes.to_str_ascii`](std-bytes.html#std-bytes-to_str_ascii) over the filled bytes `0..len`, ignoring any spare tail.

<div class="ref-item" id="std-bytes-Bytes-to_str_range"><a class="ref-name" href="#std-bytes-Bytes-to_str_range">std.bytes.Bytes.to_str_range</a></div>

```blood sig
pub fn std.bytes.Bytes.to_str_range(b: std.bytes.Bytes, from: u64, to: u64) -> str fails { std.Malformed }
```

Validates `from..to` (`from <= to <= len`) as UTF-8 and copies them into an owned `str`, trapping `bounds_check` past `len` and failing with `Malformed { at }` on invalid UTF-8.

<div class="ref-item" id="std-bytes-Bytes-truncate"><a class="ref-name" href="#std-bytes-Bytes-truncate">std.bytes.Bytes.truncate</a></div>

```blood sig
pub fn std.bytes.Bytes.truncate(mut b: std.bytes.Bytes, len: u64)
```

Keeps the first `len` bytes and the capacity, like [`std.bytes.Bytes.clear`](std-bytes.html#std-bytes-Bytes-clear).

<div class="ref-item" id="std-bytes-Bytes-truncate_zeroize"><a class="ref-name" href="#std-bytes-Bytes-truncate_zeroize">std.bytes.Bytes.truncate_zeroize</a></div>

```blood sig
pub fn std.bytes.Bytes.truncate_zeroize(mut b: std.bytes.Bytes, len: u64)
```

Wipes `len..b.len` via volatile memset and truncates `b` to `len`.

<div class="ref-item" id="std-bytes-Bytes-view_of"><a class="ref-name" href="#std-bytes-Bytes-view_of">std.bytes.Bytes.view_of</a></div>

```blood sig
pub fn std.bytes.Bytes.view_of(b: std.bytes.Bytes) -> [u8]
```

The filled bytes `0..len`, without copying them.

<div class="ref-item" id="std-bytes-Bytes-view_range"><a class="ref-name" href="#std-bytes-Bytes-view_range">std.bytes.Bytes.view_range</a></div>

```blood sig
pub fn std.bytes.Bytes.view_range(b: std.bytes.Bytes, from: u64, to: u64) -> [u8]
```

Subslice `from..to` of filled bytes `0..len`, without copying.

<div class="ref-item" id="std-bytes-Bytes-view_span"><a class="ref-name" href="#std-bytes-Bytes-view_span">std.bytes.Bytes.view_span</a></div>

```blood sig
pub fn std.bytes.Bytes.view_span(b: std.bytes.Bytes, s: std.bytes.Span) -> [u8]
```

The bytes `s` covers, without copying them.

<div class="ref-item" id="std-bytes-Bytes-with_capacity"><a class="ref-name" href="#std-bytes-Bytes-with_capacity">std.bytes.Bytes.with_capacity</a></div>

```blood sig
pub fn std.bytes.Bytes.with_capacity(cap: u64) -> std.bytes.Bytes
```

<div class="ref-item" id="std-bytes-Bytes-write_spare"><a class="ref-name" href="#std-bytes-Bytes-write_spare">std.bytes.Bytes.write_spare</a></div>

```blood sig
pub fn std.bytes.Bytes.write_spare(mut b: std.bytes.Bytes, max_add: u64, f: |mut std.bytes.SpareWriter| -> () fails E) -> u64 fails E
```

Reserves room for `max_add` bytes past `len` without zero-filling them, hands `f` a write-only [`std.bytes.SpareWriter`](std-bytes.html#std-bytes-SpareWriter) bounded to `max_add` bytes, and commits the cursor's written count on success.

<div class="ref-item" id="std-bytes-Bytes-zeroed"><a class="ref-name" href="#std-bytes-Bytes-zeroed">std.bytes.Bytes.zeroed</a></div>

```blood sig
pub fn std.bytes.Bytes.zeroed(len: u64) -> std.bytes.Bytes
```

`len` zero-filled bytes (`0..len` initialized to `0u8`).

<div class="ref-item" id="std-bytes-Bytes-zeroize"><a class="ref-name" href="#std-bytes-Bytes-zeroize">std.bytes.Bytes.zeroize</a></div>

```blood sig
pub fn std.bytes.Bytes.zeroize(mut b: std.bytes.Bytes)
```

Wipes the full backing block via volatile memset and resets `len` to `0`, keeping `cap`.

<div class="ref-item" id="std-bytes-count_byte"><a class="ref-name" href="#std-bytes-count_byte">std.bytes.count_byte</a></div>

```blood sig
pub fn std.bytes.count_byte(d: [u8], c: u8) -> u64
```

How many bytes of `d` equal `c`: `count_byte(d, 10u8)` is `wc -l`.

<div class="ref-item" id="std-bytes-decode_utf8_at"><a class="ref-name" href="#std-bytes-decode_utf8_at">std.bytes.decode_utf8_at</a></div>

```blood sig
pub fn std.bytes.decode_utf8_at(bytes: [u8], i: u64) -> std.text.Decoded fails { std.Malformed }
```

Validates and decodes one RFC 3629 UTF-8 scalar starting at `bytes[i]`, returning `std.text.Decoded { c, len }` (`len` in `1..=4`).

<div class="ref-item" id="std-bytes-each_line"><a class="ref-name" href="#std-bytes-each_line">std.bytes.each_line</a></div>

```blood sig
pub fn std.bytes.each_line(src: [u8], mut out: std.bytes.Bytes, line: |[u8], mut std.bytes.Bytes| -> ())
```

Calls `line(text, mut out)` for each line of `src` as `std.bytes.next_line` reads them: split at each `\n`, with a `\r` before it dropped, and no empty line after a final `\n` (the lines of `"a\r\n\nb"` are `a`, an empty line, then `b`).

<div class="ref-item" id="std-bytes-encode_utf8_at"><a class="ref-name" href="#std-bytes-encode_utf8_at">std.bytes.encode_utf8_at</a></div>

```blood sig
pub fn std.bytes.encode_utf8_at(mut dst: [u8], at: u64, cp: u32) -> u64 fails { std.Malformed }
```

Encodes Unicode scalar `cp` as UTF-8 into `dst[at..at + width]` and returns `width` (`1..=4`).

<div class="ref-item" id="std-bytes-ends_with"><a class="ref-name" href="#std-bytes-ends_with">std.bytes.ends_with</a></div>

```blood sig
pub fn std.bytes.ends_with(d: [u8], suffix: [u8]) -> bool
```

Whether `d` ends with `suffix`.

<div class="ref-item" id="std-bytes-eq"><a class="ref-name" href="#std-bytes-eq">std.bytes.eq</a></div>

```blood sig
pub fn std.bytes.eq(a: [u8], b: [u8]) -> bool
```

Whether `a` and `b` hold the same bytes: the length first, then 1..64 bytes as overlapping scalar/SIMD compares inline, and longer pairs through `common_prefix_len_long`.

<div class="ref-item" id="std-bytes-filter_str"><a class="ref-name" href="#std-bytes-filter_str">std.bytes.filter_str</a></div>

```blood sig
pub fn std.bytes.filter_str(input: str, body: |[u8], mut std.bytes.Bytes| -> ()) -> str fails { std.Malformed }
```

What `std.os.filter(body)` would print for stdin `input`, with no I/O: a filter's test is `std.bytes.filter_str("in", body)?

<div class="ref-item" id="std-bytes-is_ascii"><a class="ref-name" href="#std-bytes-is_ascii">std.bytes.is_ascii</a></div>

```blood sig
pub fn std.bytes.is_ascii(d: [u8]) -> bool
```

Whether every byte of `d` is ASCII (under 128), without allocating or copying: no byte at or above `128` in the whole view.

<div class="ref-item" id="std-bytes-is_space"><a class="ref-name" href="#std-bytes-is_space">std.bytes.is_space</a></div>

```blood sig
pub fn std.bytes.is_space(c: u8) -> bool
```

Whether `c` is a space in the C locale (`isspace`): tab, newline, vertical tab, form feed, carriage return or space.

<div class="ref-item" id="std-bytes-is_valid_utf8"><a class="ref-name" href="#std-bytes-is_valid_utf8">std.bytes.is_valid_utf8</a></div>

```blood sig
pub fn std.bytes.is_valid_utf8(bytes: [u8]) -> bool
```

Whether `bytes` is well-formed UTF-8, without allocating or copying.

<div class="ref-item" id="std-bytes-is_valid_utf8_range"><a class="ref-name" href="#std-bytes-is_valid_utf8_range">std.bytes.is_valid_utf8_range</a></div>

```blood sig
pub fn std.bytes.is_valid_utf8_range(bytes: [u8], from: u64, to: u64) -> bool requires from <= to && to <= bytes.len
```

Whether `bytes[from..to]` is well-formed UTF-8, without allocating or copying.

<div class="ref-item" id="std-bytes-load_i16_be"><a class="ref-name" href="#std-bytes-load_i16_be">std.bytes.load_i16_be</a></div>

```blood sig
pub fn std.bytes.load_i16_be(bytes: [u8], at: u64) -> i16
```

The two bytes `at..at + 2` as a two's-complement big-endian `i16`, trapping `bounds_check` past `bytes.len`.

<div class="ref-item" id="std-bytes-load_i16_le"><a class="ref-name" href="#std-bytes-load_i16_le">std.bytes.load_i16_le</a></div>

```blood sig
pub fn std.bytes.load_i16_le(bytes: [u8], at: u64) -> i16
```

The two bytes `at..at + 2` as a two's-complement little-endian `i16`, trapping `bounds_check` past `bytes.len`.

<div class="ref-item" id="std-bytes-load_i24_be"><a class="ref-name" href="#std-bytes-load_i24_be">std.bytes.load_i24_be</a></div>

```blood sig
pub fn std.bytes.load_i24_be(bytes: [u8], at: u64) -> i32
```

The three bytes `at..at + 3` as a sign-extended two's-complement big-endian `i32`.

<div class="ref-item" id="std-bytes-load_i24_le"><a class="ref-name" href="#std-bytes-load_i24_le">std.bytes.load_i24_le</a></div>

```blood sig
pub fn std.bytes.load_i24_le(bytes: [u8], at: u64) -> i32
```

The three bytes `at..at + 3` as a sign-extended two's-complement little-endian `i32`.

<div class="ref-item" id="std-bytes-load_i32_be"><a class="ref-name" href="#std-bytes-load_i32_be">std.bytes.load_i32_be</a></div>

```blood sig
pub fn std.bytes.load_i32_be(bytes: [u8], at: u64) -> i32
```

The four bytes `at..at + 4` as a two's-complement big-endian `i32`, trapping `bounds_check` past `bytes.len`.

<div class="ref-item" id="std-bytes-load_i32_le"><a class="ref-name" href="#std-bytes-load_i32_le">std.bytes.load_i32_le</a></div>

```blood sig
pub fn std.bytes.load_i32_le(bytes: [u8], at: u64) -> i32
```

The four bytes `at..at + 4` as a two's-complement little-endian `i32`, trapping `bounds_check` past `bytes.len`.

<div class="ref-item" id="std-bytes-load_i64_be"><a class="ref-name" href="#std-bytes-load_i64_be">std.bytes.load_i64_be</a></div>

```blood sig
pub fn std.bytes.load_i64_be(bytes: [u8], at: u64) -> i64
```

The eight bytes `at..at + 8` as a two's-complement big-endian `i64`, trapping `bounds_check` past `bytes.len`.

<div class="ref-item" id="std-bytes-load_i64_le"><a class="ref-name" href="#std-bytes-load_i64_le">std.bytes.load_i64_le</a></div>

```blood sig
pub fn std.bytes.load_i64_le(bytes: [u8], at: u64) -> i64
```

The eight bytes `at..at + 8` as a two's-complement little-endian `i64`, trapping `bounds_check` past `bytes.len`.

<div class="ref-item" id="std-bytes-load_u16_be"><a class="ref-name" href="#std-bytes-load_u16_be">std.bytes.load_u16_be</a></div>

```blood sig
pub fn std.bytes.load_u16_be(bytes: [u8], at: u64) -> u16
```

The two bytes `at..at + 2` as a big-endian `u16`, trapping `bounds_check` past `bytes.len`.

<div class="ref-item" id="std-bytes-load_u16_le"><a class="ref-name" href="#std-bytes-load_u16_le">std.bytes.load_u16_le</a></div>

```blood sig
pub fn std.bytes.load_u16_le(bytes: [u8], at: u64) -> u16
```

The two bytes `at..at + 2` as a little-endian `u16`, at any alignment.

<div class="ref-item" id="std-bytes-load_u24_be"><a class="ref-name" href="#std-bytes-load_u24_be">std.bytes.load_u24_be</a></div>

```blood sig
pub fn std.bytes.load_u24_be(bytes: [u8], at: u64) -> u32
```

The three bytes `at..at + 3` as a zero-extended big-endian `u32`.

<div class="ref-item" id="std-bytes-load_u24_le"><a class="ref-name" href="#std-bytes-load_u24_le">std.bytes.load_u24_le</a></div>

```blood sig
pub fn std.bytes.load_u24_le(bytes: [u8], at: u64) -> u32
```

The three bytes `at..at + 3` as a zero-extended little-endian `u32`.

<div class="ref-item" id="std-bytes-load_u32_be"><a class="ref-name" href="#std-bytes-load_u32_be">std.bytes.load_u32_be</a></div>

```blood sig
pub fn std.bytes.load_u32_be(bytes: [u8], at: u64) -> u32
```

The four bytes `at..at + 4` as a big-endian `u32`, at any alignment.

<div class="ref-item" id="std-bytes-load_u32_le"><a class="ref-name" href="#std-bytes-load_u32_le">std.bytes.load_u32_le</a></div>

```blood sig
pub fn std.bytes.load_u32_le(bytes: [u8], at: u64) -> u32 = @intrinsic("load_u32_le")
```

Word loads and scans for SWAR parsing: eight bytes tested per step in a plain `u64`, with bounds checks the checker proves away in the loops.

<div class="ref-item" id="std-bytes-load_u64_be"><a class="ref-name" href="#std-bytes-load_u64_be">std.bytes.load_u64_be</a></div>

```blood sig
pub fn std.bytes.load_u64_be(bytes: [u8], at: u64) -> u64
```

The eight bytes `at..at + 8` of `bytes` as a big-endian `u64`, at any alignment: the same load as `load_u64_le`, byte-reversed.

<div class="ref-item" id="std-bytes-load_u64_le"><a class="ref-name" href="#std-bytes-load_u64_le">std.bytes.load_u64_le</a></div>

```blood sig
pub fn std.bytes.load_u64_le(bytes: [u8], at: u64) -> u64 = @intrinsic("load_u64_le")
```

The eight bytes `at..at + 8` of `bytes` as a little-endian `u64`, at any alignment.

<div class="ref-item" id="std-bytes-next_line"><a class="ref-name" href="#std-bytes-next_line">std.bytes.next_line</a></div>

```blood sig
pub fn std.bytes.next_line(src: [u8], mut at: u64) -> u64 requires at < src.len
```

The exclusive end of the next line, advancing `at` past its `\n`: the line stops before the `\n` or the end of `src`, and one `\r` just before that is dropped (Go's `ScanLines` rule), so a last line `"a\r"` reads as `a` like `"a\r\n"`.

<div class="ref-item" id="std-bytes-parse_i64"><a class="ref-name" href="#std-bytes-parse_i64">std.bytes.parse_i64</a></div>

```blood sig
pub fn std.bytes.parse_i64(src: [u8], radix: u8, mut at: u64) -> i64 fails { std.Malformed, std.Overflow } requires at <= src.len && radix >= 2 && radix <= 36
```

Reads an optional leading `+` or `-` followed by one or more ASCII digits from `at` in radix 2..=36, leaving `at` on the first non-digit (or EOF).

<div class="ref-item" id="std-bytes-parse_u64"><a class="ref-name" href="#std-bytes-parse_u64">std.bytes.parse_u64</a></div>

```blood sig
pub fn std.bytes.parse_u64(src: [u8], radix: u8, mut at: u64) -> u64 fails { std.Malformed, std.Overflow } requires at <= src.len && radix >= 2 && radix <= 36
```

Reads one or more ASCII digits from `at` in radix 2..=36, leaving the cursor at the first non-digit (or EOF).

<div class="ref-item" id="std-bytes-put_byte"><a class="ref-name" href="#std-bytes-put_byte">std.bytes.put_byte</a></div>

```blood sig
pub fn std.bytes.put_byte(mut out: [u8], mut at: u64, b: u8)
```

Writes `b` at `at` if it fits, and moves `at` past it either way, so a writer fills a slice it sized by counting first: `at > out.len` afterwards means `out` needed `at` bytes.

<div class="ref-item" id="std-bytes-rfind"><a class="ref-name" href="#std-bytes-rfind">std.bytes.rfind</a></div>

```blood sig
pub fn std.bytes.rfind(d: [u8], needle: [u8]) -> Option<u64>
```

Last starting offset of `needle` in `d`, or `None` on a miss; an empty `needle` returns `Some(d.len())` (matching [`std.text.rfind`](std-text.html#std-text-rfind)).

<div class="ref-item" id="std-bytes-rfind_byte"><a class="ref-name" href="#std-bytes-rfind_byte">std.bytes.rfind_byte</a></div>

```blood sig
pub fn std.bytes.rfind_byte(d: [u8], c: u8) -> Option<u64>
```

Last offset of `c` in `d`, or `None` on a miss.

<div class="ref-item" id="std-bytes-set_byte"><a class="ref-name" href="#std-bytes-set_byte">std.bytes.set_byte</a></div>

```blood sig
pub fn std.bytes.set_byte(mut v: Vec<u8>, i: u64, b: u8)
```

Writes `b` at byte `i` of `v`.

<div class="ref-item" id="std-bytes-SpareWriter-byte_at"><a class="ref-name" href="#std-bytes-SpareWriter-byte_at">std.bytes.SpareWriter.byte_at</a></div>

```blood sig
pub fn std.bytes.SpareWriter.byte_at(w: std.bytes.SpareWriter, index: u64) -> u8
```

Reads the initialized byte at `index` (`0..total_len()`).

<div class="ref-item" id="std-bytes-SpareWriter-capacity"><a class="ref-name" href="#std-bytes-SpareWriter-capacity">std.bytes.SpareWriter.capacity</a></div>

```blood sig
pub fn std.bytes.SpareWriter.capacity(w: std.bytes.SpareWriter) -> u64
```

Total writable span granted when `w` was created (`max_add`).

<div class="ref-item" id="std-bytes-SpareWriter-copy_within"><a class="ref-name" href="#std-bytes-SpareWriter-copy_within">std.bytes.SpareWriter.copy_within</a></div>

```blood sig
pub fn std.bytes.SpareWriter.copy_within(mut w: std.bytes.SpareWriter, dist: u64, count: u64)
```

Copies `count` bytes starting `dist` bytes behind `total_len()` (LZ77 overlap-safe when `dist < count`), reading strictly from initialized bytes `0..total_len()` (including committed history before `start`).

<div class="ref-item" id="std-bytes-SpareWriter-fill"><a class="ref-name" href="#std-bytes-SpareWriter-fill">std.bytes.SpareWriter.fill</a></div>

```blood sig
pub fn std.bytes.SpareWriter.fill(mut w: std.bytes.SpareWriter, byte: u8, count: u64)
```

Appends `count` copies of `byte`.

<div class="ref-item" id="std-bytes-SpareWriter-history"><a class="ref-name" href="#std-bytes-SpareWriter-history">std.bytes.SpareWriter.history</a></div>

```blood sig
pub fn std.bytes.SpareWriter.history(w: std.bytes.SpareWriter) -> [u8]
```

Immutable view of all initialized bytes (`0..total_len()`).

<div class="ref-item" id="std-bytes-SpareWriter-last_byte"><a class="ref-name" href="#std-bytes-SpareWriter-last_byte">std.bytes.SpareWriter.last_byte</a></div>

```blood sig
pub fn std.bytes.SpareWriter.last_byte(w: std.bytes.SpareWriter) -> u8
```

Reads the last initialized byte (`total_len() - 1`).

<div class="ref-item" id="std-bytes-SpareWriter-push"><a class="ref-name" href="#std-bytes-SpareWriter-push">std.bytes.SpareWriter.push</a></div>

```blood sig
pub fn std.bytes.SpareWriter.push(mut w: std.bytes.SpareWriter, byte: u8)
```

Appends one byte.

<div class="ref-item" id="std-bytes-SpareWriter-push_bytes"><a class="ref-name" href="#std-bytes-SpareWriter-push_bytes">std.bytes.SpareWriter.push_bytes</a></div>

```blood sig
pub fn std.bytes.SpareWriter.push_bytes(mut w: std.bytes.SpareWriter, src: [u8])
```

Appends all bytes of `src`.

<div class="ref-item" id="std-bytes-SpareWriter-push_with"><a class="ref-name" href="#std-bytes-SpareWriter-push_with">std.bytes.SpareWriter.push_with</a></div>

```blood sig
pub fn std.bytes.SpareWriter.push_with(mut w: std.bytes.SpareWriter, count: u64, f: || -> u8 fails E) fails E
```

Appends `count` bytes produced sequentially by `f`, advancing the cursor only after all `count` bytes succeed (so a failing `f` leaves `w` unchanged).

<div class="ref-item" id="std-bytes-SpareWriter-push_xor"><a class="ref-name" href="#std-bytes-SpareWriter-push_xor">std.bytes.SpareWriter.push_xor</a></div>

```blood sig
pub fn std.bytes.SpareWriter.push_xor(mut w: std.bytes.SpareWriter, a: [u8], b: [u8])
```

Appends `a[i] ^ b[i]` for `i in 0..a.len`.

<div class="ref-item" id="std-bytes-SpareWriter-remaining"><a class="ref-name" href="#std-bytes-SpareWriter-remaining">std.bytes.SpareWriter.remaining</a></div>

```blood sig
pub fn std.bytes.SpareWriter.remaining(w: std.bytes.SpareWriter) -> u64
```

Remaining writable bytes in this cursor (`cap - total_len`).

<div class="ref-item" id="std-bytes-SpareWriter-total_len"><a class="ref-name" href="#std-bytes-SpareWriter-total_len">std.bytes.SpareWriter.total_len</a></div>

```blood sig
pub fn std.bytes.SpareWriter.total_len(w: std.bytes.SpareWriter) -> u64
```

Total initialized byte count from index `0` (prior prefix plus bytes written through `w`).

<div class="ref-item" id="std-bytes-SpareWriter-written"><a class="ref-name" href="#std-bytes-SpareWriter-written">std.bytes.SpareWriter.written</a></div>

```blood sig
pub fn std.bytes.SpareWriter.written(w: std.bytes.SpareWriter) -> [u8]
```

Immutable view of the bytes written through `w` so far (`start..total_len()`).

<div class="ref-item" id="std-bytes-SpareWriter-written_len"><a class="ref-name" href="#std-bytes-SpareWriter-written_len">std.bytes.SpareWriter.written_len</a></div>

```blood sig
pub fn std.bytes.SpareWriter.written_len(w: std.bytes.SpareWriter) -> u64
```

Number of bytes written through `w` since entering `write_spare` / `write_spare_u8`.

<div class="ref-item" id="std-bytes-starts_with"><a class="ref-name" href="#std-bytes-starts_with">std.bytes.starts_with</a></div>

```blood sig
pub fn std.bytes.starts_with(d: [u8], prefix: [u8]) -> bool
```

Whether `d` begins with `prefix`.

<div class="ref-item" id="std-bytes-store_u16_be"><a class="ref-name" href="#std-bytes-store_u16_be">std.bytes.store_u16_be</a></div>

```blood sig
pub fn std.bytes.store_u16_be(mut b: buf<u8>, at: u64, v: u16)
```

Stores `v` in big-endian byte order at `b[at..at + 2]`, trapping `bounds_check` past `b.len()`.

<div class="ref-item" id="std-bytes-store_u16_le"><a class="ref-name" href="#std-bytes-store_u16_le">std.bytes.store_u16_le</a></div>

```blood sig
pub fn std.bytes.store_u16_le(mut b: buf<u8>, at: u64, v: u16) = @intrinsic("store_u16_le")
```

The word stores those loads pair with: `b` takes `v`'s two, four or eight bytes at `at`, least significant first, in one unaligned store.

<div class="ref-item" id="std-bytes-store_u32_be"><a class="ref-name" href="#std-bytes-store_u32_be">std.bytes.store_u32_be</a></div>

```blood sig
pub fn std.bytes.store_u32_be(mut b: buf<u8>, at: u64, v: u32)
```

Stores `v` in big-endian byte order at `b[at..at + 4]`, trapping `bounds_check` past `b.len()`.

<div class="ref-item" id="std-bytes-store_u32_le"><a class="ref-name" href="#std-bytes-store_u32_le">std.bytes.store_u32_le</a></div>

```blood sig
pub fn std.bytes.store_u32_le(mut b: buf<u8>, at: u64, v: u32) = @intrinsic("store_u32_le")
```

<div class="ref-item" id="std-bytes-store_u64_be"><a class="ref-name" href="#std-bytes-store_u64_be">std.bytes.store_u64_be</a></div>

```blood sig
pub fn std.bytes.store_u64_be(mut b: buf<u8>, at: u64, v: u64)
```

Stores `v` in big-endian byte order at `b[at..at + 8]`, trapping `bounds_check` past `b.len()`.

<div class="ref-item" id="std-bytes-store_u64_le"><a class="ref-name" href="#std-bytes-store_u64_le">std.bytes.store_u64_le</a></div>

```blood sig
pub fn std.bytes.store_u64_le(mut b: buf<u8>, at: u64, v: u64) = @intrinsic("store_u64_le")
```

<div class="ref-item" id="std-bytes-to_str"><a class="ref-name" href="#std-bytes-to_str">std.bytes.to_str</a></div>

```blood sig
pub fn std.bytes.to_str(bytes: [u8]) -> str fails { std.Malformed }
```

Validates `bytes` as UTF-8 and copies them into a fresh owned `str` (via `str_from_utf8_unchecked`), or fails with `Malformed { at }` at the first invalid byte.

<div class="ref-item" id="std-bytes-to_str_ascii"><a class="ref-name" href="#std-bytes-to_str_ascii">std.bytes.to_str_ascii</a></div>

```blood sig
pub fn std.bytes.to_str_ascii(bytes: [u8]) -> str fails { std.Malformed }
```

Copies `bytes` into an owned `str` when every byte is ASCII, failing `Malformed { at }` at the first byte `>= 128`.

<div class="ref-item" id="std-bytes-trim_ascii"><a class="ref-name" href="#std-bytes-trim_ascii">std.bytes.trim_ascii</a></div>

```blood sig
pub fn std.bytes.trim_ascii(d: [u8]) -> [u8] from { d }
```

Borrows `d` without ASCII whitespace at either end: space and bytes 9 through 13 (tab, LF, vertical tab, form feed, CR).

<div class="ref-item" id="std-bytes-trim_ascii_end"><a class="ref-name" href="#std-bytes-trim_ascii_end">std.bytes.trim_ascii_end</a></div>

```blood sig
pub fn std.bytes.trim_ascii_end(d: [u8]) -> [u8] from { d }
```

Borrows `d` without trailing [`std.bytes.is_space`](std-bytes.html#std-bytes-is_space) bytes, including vertical tab.

<div class="ref-item" id="std-bytes-trim_ascii_start"><a class="ref-name" href="#std-bytes-trim_ascii_start">std.bytes.trim_ascii_start</a></div>

```blood sig
pub fn std.bytes.trim_ascii_start(d: [u8]) -> [u8] from { d }
```

Borrows `d` without leading [`std.bytes.is_space`](std-bytes.html#std-bytes-is_space) bytes, including vertical tab.

<div class="ref-item" id="std-bytes-utf8_rewind_incomplete"><a class="ref-name" href="#std-bytes-utf8_rewind_incomplete">std.bytes.utf8_rewind_incomplete</a></div>

```blood sig
pub fn std.bytes.utf8_rewind_incomplete(bytes: [u8], at: u64) -> u64 requires at <= bytes.len
```

Rewinds `at` past any trailing incomplete UTF-8 lead (`<= 3` bytes) in `bytes[0..at]`.

<div class="ref-item" id="std-bytes-utf8_safe_prefix_len"><a class="ref-name" href="#std-bytes-utf8_safe_prefix_len">std.bytes.utf8_safe_prefix_len</a></div>

```blood sig
pub fn std.bytes.utf8_safe_prefix_len(bytes: [u8], at: u64) -> u64
```

Longest prefix length at or before `min(at, bytes.len)` that does not end with a valid proper prefix (1 to 3 bytes) of an RFC 3629 multi-byte UTF-8 scalar, reusing `utf8_second_bounds`.

<div class="ref-item" id="std-bytes-utf8_step"><a class="ref-name" href="#std-bytes-utf8_step">std.bytes.utf8_step</a></div>

```blood sig
pub fn std.bytes.utf8_step(bytes: [u8], i: u64) -> u64 fails { std.Malformed }
```

Validates one UTF-8 scalar starting at `bytes[i]` (`i` in bounds) and returns its byte width (`1..=4`), refusing a surrogate, an overlong form, a value past U+10FFFF and a cut-off sequence.

<div class="ref-item" id="std-bytes-validate_utf8"><a class="ref-name" href="#std-bytes-validate_utf8">std.bytes.validate_utf8</a></div>

```blood sig
pub fn std.bytes.validate_utf8(bytes: [u8]) fails { std.Malformed }
```

Validates that `bytes` is well-formed UTF-8 without allocating or copying, failing with `Malformed { at }` at the first invalid byte (matching `std.bytes.utf8_step`).

<div class="ref-item" id="std-rt-win_read_at_into"><a class="ref-name" href="#std-rt-win_read_at_into">std.rt.win_read_at_into</a></div>

```blood sig
pub fn std.rt.win_read_at_into(raw: i32, at: u64, len: u64, mut into: std.bytes.Bytes) -> u64 fails { std.os.Errno }
```

Appends up to `len` bytes from `raw` at `at` directly into `into`'s spare tail on Windows (backing `Bytes.read_at` and `SystemFs.read_at`).

<div class="ref-item" id="std-store_u24_be"><a class="ref-name" href="#std-store_u24_be">std.store_u24_be</a></div>

```blood sig
fn std.store_u24_be(mut data: buf<u8>, at: u64, v: u32)
```

<div class="ref-item" id="std-store_u24_le"><a class="ref-name" href="#std-store_u24_le">std.store_u24_le</a></div>

```blood sig
fn std.store_u24_le(mut data: buf<u8>, at: u64, v: u32)
```

<div class="ref-item" id="std-Vec-byte"><a class="ref-name" href="#std-Vec-byte">std.Vec.byte</a></div>

```blood sig
pub fn std.Vec.byte(v: Vec<u8>, i: u64) -> u8
```

Byte `i`.

<div class="ref-item" id="std-Vec-consume"><a class="ref-name" href="#std-Vec-consume">std.Vec.consume</a></div>

```blood sig
pub fn std.Vec.consume(mut v: Vec<u8>, count: u64)
```

Drops the first `count` bytes and keeps the capacity: in O(1) when `count == v.len()`, else by moving the remaining tail to offset `0`.

<div class="ref-item" id="std-Vec-copy_from_slice"><a class="ref-name" href="#std-Vec-copy_from_slice">std.Vec.copy_from_slice</a></div>

```blood sig
pub fn std.Vec.copy_from_slice(mut v: Vec<u8>, at: u64, xs: [u8], from: u64, count: u64)
```

Copies `xs[from..from + count]` over `v[at..at + count]` within `0..v.len()`, trapping `bounds_check` past `v.len()`.

<div class="ref-item" id="std-Vec-copy_from_str"><a class="ref-name" href="#std-Vec-copy_from_str">std.Vec.copy_from_str</a></div>

```blood sig
pub fn std.Vec.copy_from_str(mut v: Vec<u8>, at: u64, s: str, from: u64, count: u64)
```

Copies `s[from..from + count]` over `v[at..at + count]` within `0..v.len()`, trapping `bounds_check` past `v.len()`.

<div class="ref-item" id="std-Vec-grow_u8"><a class="ref-name" href="#std-Vec-grow_u8">std.Vec.grow_u8</a></div>

```blood sig
pub fn std.Vec.grow_u8(mut v: Vec<u8>, want: u64)
```

Grows `v`'s backing capacity to hold at least `want` total bytes using [`std.bytes.Bytes.grow`](std-bytes.html#std-bytes-Bytes-grow)'s 64-byte empty floor and doubling policy, keeping `v.len()` intact.

<div class="ref-item" id="std-Vec-into_buf"><a class="ref-name" href="#std-Vec-into_buf">std.Vec.into_buf</a></div>

```blood sig
pub fn std.Vec.into_buf(move v: Vec<u8>) -> buf<u8>
```

Consumes `v` and returns its backing `buf<u8>` without copying.

<div class="ref-item" id="std-Vec-into_str"><a class="ref-name" href="#std-Vec-into_str">std.Vec.into_str</a></div>

```blood sig
pub fn std.Vec.into_str(move v: Vec<u8>) -> str fails { std.Malformed }
```

Consumes `v`, validates its bytes as UTF-8, and transfers its backing buffer into an owned `str` without copying, failing with `Malformed { at }` on invalid UTF-8 (and freeing `v`'s buffer).

<div class="ref-item" id="std-Vec-push_byte"><a class="ref-name" href="#std-Vec-push_byte">std.Vec.push_byte</a></div>

```blood sig
pub fn std.Vec.push_byte(mut v: Vec<u8>, x: u8)
```

Appends one byte `x` to `v`.

<div class="ref-item" id="std-Vec-push_hex"><a class="ref-name" href="#std-Vec-push_hex">std.Vec.push_hex</a></div>

```blood sig
pub fn std.Vec.push_hex(mut v: Vec<u8>, x: u64, width: u64, case: std.enc.Case)
```

Appends `x` as hex digits in `case`, most significant first, zero-filled to at least `width` (`width = 0` is the shortest spelling, `0` for zero; high digits never truncate), straight into `v`'s spare tail with no temporary allocation.

<div class="ref-item" id="std-Vec-push_hex_decoded"><a class="ref-name" href="#std-Vec-push_hex_decoded">std.Vec.push_hex_decoded</a></div>

```blood sig
pub fn std.Vec.push_hex_decoded(mut v: Vec<u8>, s: str) -> u64 fails { std.Malformed }
```

Appends the bytes decoded from hex string `s` (either case) straight into `v`'s unzeroed spare tail without zero-filling it first.

<div class="ref-item" id="std-Vec-push_i64"><a class="ref-name" href="#std-Vec-push_i64">std.Vec.push_i64</a></div>

```blood sig
pub fn std.Vec.push_i64(mut v: Vec<u8>, x: i64)
```

Appends a signed decimal integer straight into `v`'s spare tail, including the most negative `i64`.

<div class="ref-item" id="std-Vec-push_scalar"><a class="ref-name" href="#std-Vec-push_scalar">std.Vec.push_scalar</a></div>

```blood sig
pub fn std.Vec.push_scalar(mut v: Vec<u8>, input: u32) -> u64
```

Appends the UTF-8 encoding of scalar `input` (`1` to `4` bytes) and returns how many bytes that took.

<div class="ref-item" id="std-Vec-push_str"><a class="ref-name" href="#std-Vec-push_str">std.Vec.push_str</a></div>

```blood sig
pub fn std.Vec.push_str(mut v: Vec<u8>, s: str)
```

Appends every byte of `s` with one copy, growing once for the whole string.

<div class="ref-item" id="std-Vec-push_str_range"><a class="ref-name" href="#std-Vec-push_str_range">std.Vec.push_str_range</a></div>

```blood sig
pub fn std.Vec.push_str_range(mut v: Vec<u8>, s: str, from: u64, count: u64)
```

Appends `s[from..from + count]` directly into `v` without allocating an intermediate slice.

<div class="ref-item" id="std-Vec-push_u16_be"><a class="ref-name" href="#std-Vec-push_u16_be">std.Vec.push_u16_be</a></div>

```blood sig
pub fn std.Vec.push_u16_be(mut v: Vec<u8>, x: u16)
```

Appends `x`'s two big-endian bytes in one unaligned store.

<div class="ref-item" id="std-Vec-push_u16_le"><a class="ref-name" href="#std-Vec-push_u16_le">std.Vec.push_u16_le</a></div>

```blood sig
pub fn std.Vec.push_u16_le(mut v: Vec<u8>, x: u16)
```

Appends `x`'s two little-endian bytes: one grow, one unaligned word store.

<div class="ref-item" id="std-Vec-push_u24_be"><a class="ref-name" href="#std-Vec-push_u24_be">std.Vec.push_u24_be</a></div>

```blood sig
pub fn std.Vec.push_u24_be(mut v: Vec<u8>, x: u32)
```

Appends the low 24 bits of `x` as three big-endian bytes, ignoring the high byte.

<div class="ref-item" id="std-Vec-push_u24_le"><a class="ref-name" href="#std-Vec-push_u24_le">std.Vec.push_u24_le</a></div>

```blood sig
pub fn std.Vec.push_u24_le(mut v: Vec<u8>, x: u32)
```

Appends the low 24 bits of `x` as three little-endian bytes, ignoring the high byte.

<div class="ref-item" id="std-Vec-push_u32_be"><a class="ref-name" href="#std-Vec-push_u32_be">std.Vec.push_u32_be</a></div>

```blood sig
pub fn std.Vec.push_u32_be(mut v: Vec<u8>, x: u32)
```

Appends `x`'s four big-endian bytes in one unaligned store.

<div class="ref-item" id="std-Vec-push_u32_le"><a class="ref-name" href="#std-Vec-push_u32_le">std.Vec.push_u32_le</a></div>

```blood sig
pub fn std.Vec.push_u32_le(mut v: Vec<u8>, x: u32)
```

Appends `x`'s four little-endian bytes: one grow, one unaligned word store.

<div class="ref-item" id="std-Vec-push_u64"><a class="ref-name" href="#std-Vec-push_u64">std.Vec.push_u64</a></div>

```blood sig
pub fn std.Vec.push_u64(mut v: Vec<u8>, x: u64)
```

Appends an unsigned decimal integer straight into `v`'s spare tail with zero `Arena` or temporary heap allocation.

<div class="ref-item" id="std-Vec-push_u64_be"><a class="ref-name" href="#std-Vec-push_u64_be">std.Vec.push_u64_be</a></div>

```blood sig
pub fn std.Vec.push_u64_be(mut v: Vec<u8>, x: u64)
```

Appends `x`'s eight big-endian bytes in one unaligned store.

<div class="ref-item" id="std-Vec-push_u64_le"><a class="ref-name" href="#std-Vec-push_u64_le">std.Vec.push_u64_le</a></div>

```blood sig
pub fn std.Vec.push_u64_le(mut v: Vec<u8>, x: u64)
```

Appends `x`'s eight little-endian bytes: one grow, one unaligned word store.

<div class="ref-item" id="std-Vec-put_u16_be"><a class="ref-name" href="#std-Vec-put_u16_be">std.Vec.put_u16_be</a></div>

```blood sig
pub fn std.Vec.put_u16_be(mut v: Vec<u8>, at: u64, x: u16)
```

Overwrites two big-endian bytes at `at..at + 2` within `0..v.len()`, trapping `bounds_check` past `v.len()`.

<div class="ref-item" id="std-Vec-put_u16_le"><a class="ref-name" href="#std-Vec-put_u16_le">std.Vec.put_u16_le</a></div>

```blood sig
pub fn std.Vec.put_u16_le(mut v: Vec<u8>, at: u64, x: u16)
```

Overwrites two little-endian bytes at `at..at + 2` within `0..v.len()`, trapping `bounds_check` past `v.len()`.

<div class="ref-item" id="std-Vec-put_u24_be"><a class="ref-name" href="#std-Vec-put_u24_be">std.Vec.put_u24_be</a></div>

```blood sig
pub fn std.Vec.put_u24_be(mut v: Vec<u8>, at: u64, x: u32)
```

Overwrites `at..at + 3` with the low 24 bits of `x` in big-endian order, ignoring the high byte.

<div class="ref-item" id="std-Vec-put_u24_le"><a class="ref-name" href="#std-Vec-put_u24_le">std.Vec.put_u24_le</a></div>

```blood sig
pub fn std.Vec.put_u24_le(mut v: Vec<u8>, at: u64, x: u32)
```

Overwrites `at..at + 3` with the low 24 bits of `x` in little-endian order, ignoring the high byte.

<div class="ref-item" id="std-Vec-put_u32_be"><a class="ref-name" href="#std-Vec-put_u32_be">std.Vec.put_u32_be</a></div>

```blood sig
pub fn std.Vec.put_u32_be(mut v: Vec<u8>, at: u64, x: u32)
```

Overwrites four big-endian bytes at `at..at + 4` within `0..v.len()`, trapping `bounds_check` past `v.len()`.

<div class="ref-item" id="std-Vec-put_u32_le"><a class="ref-name" href="#std-Vec-put_u32_le">std.Vec.put_u32_le</a></div>

```blood sig
pub fn std.Vec.put_u32_le(mut v: Vec<u8>, at: u64, x: u32)
```

Overwrites four little-endian bytes at `at..at + 4` within `0..v.len()`, trapping `bounds_check` past `v.len()`.

<div class="ref-item" id="std-Vec-put_u64_be"><a class="ref-name" href="#std-Vec-put_u64_be">std.Vec.put_u64_be</a></div>

```blood sig
pub fn std.Vec.put_u64_be(mut v: Vec<u8>, at: u64, x: u64)
```

Overwrites eight big-endian bytes at `at..at + 8` within `0..v.len()`, trapping `bounds_check` past `v.len()`.

<div class="ref-item" id="std-Vec-put_u64_le"><a class="ref-name" href="#std-Vec-put_u64_le">std.Vec.put_u64_le</a></div>

```blood sig
pub fn std.Vec.put_u64_le(mut v: Vec<u8>, at: u64, x: u64)
```

Overwrites eight little-endian bytes at `at..at + 8` within `0..v.len()`, trapping `bounds_check` past `v.len()`.

<div class="ref-item" id="std-Vec-read_at"><a class="ref-name" href="#std-Vec-read_at">std.Vec.read_at</a></div>

```blood sig
pub fn std.Vec.read_at(mut v: Vec<u8>, raw: i32, at: u64, len: u64) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Appends up to `len` bytes of the file behind raw descriptor `raw`, starting at file offset `at`, through `pread`, so it neither uses nor moves the descriptor's own offset.

<div class="ref-item" id="std-Vec-read_from_borrowed_fd"><a class="ref-name" href="#std-Vec-read_from_borrowed_fd">std.Vec.read_from_borrowed_fd</a></div>

```blood sig
pub fn std.Vec.read_from_borrowed_fd(mut v: Vec<u8>, fd: std.os.BorrowedFd, min_spare: u64) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Reads once from borrowed descriptor `fd` straight into `v`'s spare tail, first growing `v` so at least `min_spare` bytes are free (at least `1` when `min_spare == 0` so a new or full buffer still issues a non-empty read), and advances `v.len()` over the bytes the kernel wrote (at most `std.os.IO_MAX`).

<div class="ref-item" id="std-Vec-read_from_borrowed_fd_upto"><a class="ref-name" href="#std-Vec-read_from_borrowed_fd_upto">std.Vec.read_from_borrowed_fd_upto</a></div>

```blood sig
pub fn std.Vec.read_from_borrowed_fd_upto(mut v: Vec<u8>, fd: std.os.BorrowedFd, max_bytes: u64) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Reads once from borrowed descriptor `fd` straight into `v`'s spare tail, capped at `min(max_bytes, std.os.IO_MAX)` even when `v` holds more spare capacity, and advances `v.len()` over the bytes the kernel wrote.

<div class="ref-item" id="std-Vec-read_from_fd"><a class="ref-name" href="#std-Vec-read_from_fd">std.Vec.read_from_fd</a></div>

```blood sig
pub fn std.Vec.read_from_fd(mut v: Vec<u8>, fd: std.os.Fd, min_spare: u64) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Reads once from `fd` straight into `v`'s spare tail; owning-descriptor counterpart of [`std.Vec.read_from_borrowed_fd`](std-bytes.html#std-Vec-read_from_borrowed_fd).

<div class="ref-item" id="std-Vec-read_from_fd_upto"><a class="ref-name" href="#std-Vec-read_from_fd_upto">std.Vec.read_from_fd_upto</a></div>

```blood sig
pub fn std.Vec.read_from_fd_upto(mut v: Vec<u8>, fd: std.os.Fd, max_bytes: u64) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Reads once from `fd` straight into `v`'s spare tail, capped at `min(max_bytes, std.os.IO_MAX)`; owning-descriptor counterpart of [`std.Vec.read_from_borrowed_fd_upto`](std-bytes.html#std-Vec-read_from_borrowed_fd_upto).

<div class="ref-item" id="std-Vec-recv_from_fd"><a class="ref-name" href="#std-Vec-recv_from_fd">std.Vec.recv_from_fd</a></div>

```blood sig
pub fn std.Vec.recv_from_fd(mut v: Vec<u8>, fd: std.os.Fd, probe: u64) -> std.sys.DatagramInfo needs { std.os.Libc } fails { std.os.Errno }
```

Receives one datagram from socket `fd` straight into `v`'s spare tail, first growing `v` so at least `probe` bytes are free, and advances `v.len()` over exactly the bytes the kernel wrote (at most `min(probe, std.os.IO_MAX)`; `0` is a valid empty datagram, not EOF).

<div class="ref-item" id="std-Vec-resize_u8"><a class="ref-name" href="#std-Vec-resize_u8">std.Vec.resize_u8</a></div>

```blood sig
pub fn std.Vec.resize_u8(mut v: Vec<u8>, new_len: u64, fill: u8)
```

Sets `v`'s length to `new_len`, truncating in place when `new_len <= v.len()` and filling `v.len()..new_len` with `fill` when growing so spare capacity is never exposed uninitialized.

<div class="ref-item" id="std-Vec-to_str"><a class="ref-name" href="#std-Vec-to_str">std.Vec.to_str</a></div>

```blood sig
pub fn std.Vec.to_str(v: Vec<u8>) -> str fails { std.Malformed }
```

Validates `v`'s bytes as UTF-8 and copies them into an owned `str`, failing with `Malformed { at }` on invalid UTF-8.

<div class="ref-item" id="std-Vec-to_str_ascii"><a class="ref-name" href="#std-Vec-to_str_ascii">std.Vec.to_str_ascii</a></div>

```blood sig
pub fn std.Vec.to_str_ascii(v: Vec<u8>) -> str fails { std.Malformed }
```

[`std.bytes.to_str_ascii`](std-bytes.html#std-bytes-to_str_ascii) over `v`'s bytes.

<div class="ref-item" id="std-Vec-to_str_range"><a class="ref-name" href="#std-Vec-to_str_range">std.Vec.to_str_range</a></div>

```blood sig
pub fn std.Vec.to_str_range(v: Vec<u8>, from: u64, to: u64) -> str fails { std.Malformed }
```

Validates `from..to` (`from <= to <= v.len()`) as UTF-8 and copies them into an owned `str`, trapping `bounds_check` past `v.len()` and failing with `Malformed { at }` on invalid UTF-8.

<div class="ref-item" id="std-Vec-truncate_zeroize"><a class="ref-name" href="#std-Vec-truncate_zeroize">std.Vec.truncate_zeroize</a></div>

```blood sig
pub fn std.Vec.truncate_zeroize(mut v: Vec<u8>, new_len: u64)
```

Wipes `new_len..v.len()` via volatile memset and truncates `v` to `new_len`.

<div class="ref-item" id="std-Vec-view_range"><a class="ref-name" href="#std-Vec-view_range">std.Vec.view_range</a></div>

```blood sig
pub fn std.Vec.view_range(v: Vec<u8>, from: u64, to: u64) -> [u8]
```

Subslice `from..to` of `v`, without copying.

<div class="ref-item" id="std-Vec-view_span"><a class="ref-name" href="#std-Vec-view_span">std.Vec.view_span</a></div>

```blood sig
pub fn std.Vec.view_span(v: Vec<u8>, s: std.bytes.Span) -> [u8]
```

The bytes `s` covers, without copying them.

<div class="ref-item" id="std-Vec-write_spare_u8"><a class="ref-name" href="#std-Vec-write_spare_u8">std.Vec.write_spare_u8</a></div>

```blood sig
pub fn std.Vec.write_spare_u8(mut v: Vec<u8>, max_add: u64, f: |mut std.bytes.SpareWriter| -> () fails E) -> u64 fails E
```

Ensures room for `max_add` bytes past `v.len()` without zero-filling them, hands `f` a write-only [`std.bytes.SpareWriter`](std-bytes.html#std-bytes-SpareWriter) bounded to `max_add` bytes, and commits the cursor's written count on success.

<div class="ref-item" id="std-Vec-zeroed_u8"><a class="ref-name" href="#std-Vec-zeroed_u8">std.Vec.zeroed_u8</a></div>

```blood sig
pub fn std.Vec.zeroed_u8(n: u64) -> Vec<u8>
```

`n` zero-filled bytes (`0..n` initialized to `0u8`).

<div class="ref-item" id="std-Vec-zeroize"><a class="ref-name" href="#std-Vec-zeroize">std.Vec.zeroize</a></div>

```blood sig
pub fn std.Vec.zeroize(mut v: Vec<u8>)
```

Wipes `v`'s full backing block (including spare capacity past `v.len()`) via volatile memset and resets `v.len()` to `0`, keeping `cap`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for std.bytes.Span</code> <code>std.Show for std.bytes.Span</code> <code>std.Default for std.bytes.Bytes</code></p>


## std/bytes/cursor.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-bytes-Reader"><a class="ref-name" href="#std-bytes-Reader">std.bytes.Reader</a></div>

```blood sig
pub struct std.bytes.Reader
```

A zero-allocation, `Copy` read cursor over a borrowed `[u8]` slice.

<div class="ref-item" id="std-bytes-Writer"><a class="ref-name" href="#std-bytes-Writer">std.bytes.Writer</a></div>

```blood sig
pub struct std.bytes.Writer
```

An owned, growable binary byte writer with explicit-endian append and in-place backpatch helpers.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-bytes-Reader-bool"><a class="ref-name" href="#std-bytes-Reader-bool">std.bytes.Reader.bool</a></div>

```blood sig
pub fn std.bytes.Reader.bool(mut r: std.bytes.Reader) -> Option<bool>
```

Reads a canonical boolean byte (`0` -> `false`, `1` -> `true`) and advances `r` by 1, or returns `.None` without moving `r` at EOF or when the byte is `>= 2` (matching `bind.Pack` for `bool`).

<div class="ref-item" id="std-bytes-Reader-i16_be"><a class="ref-name" href="#std-bytes-Reader-i16_be">std.bytes.Reader.i16_be</a></div>

```blood sig
pub fn std.bytes.Reader.i16_be(mut r: std.bytes.Reader) -> Option<i16>
```

Reads a big-endian two's-complement `i16` and advances `r` by 2, or returns `.None` without moving `r`.

<div class="ref-item" id="std-bytes-Reader-i16_le"><a class="ref-name" href="#std-bytes-Reader-i16_le">std.bytes.Reader.i16_le</a></div>

```blood sig
pub fn std.bytes.Reader.i16_le(mut r: std.bytes.Reader) -> Option<i16>
```

Reads a little-endian two's-complement `i16` and advances `r` by 2, or returns `.None` without moving `r`.

<div class="ref-item" id="std-bytes-Reader-i32_be"><a class="ref-name" href="#std-bytes-Reader-i32_be">std.bytes.Reader.i32_be</a></div>

```blood sig
pub fn std.bytes.Reader.i32_be(mut r: std.bytes.Reader) -> Option<i32>
```

Reads a big-endian two's-complement `i32` and advances `r` by 4, or returns `.None` without moving `r`.

<div class="ref-item" id="std-bytes-Reader-i32_le"><a class="ref-name" href="#std-bytes-Reader-i32_le">std.bytes.Reader.i32_le</a></div>

```blood sig
pub fn std.bytes.Reader.i32_le(mut r: std.bytes.Reader) -> Option<i32>
```

Reads a little-endian two's-complement `i32` and advances `r` by 4, or returns `.None` without moving `r`.

<div class="ref-item" id="std-bytes-Reader-i64_be"><a class="ref-name" href="#std-bytes-Reader-i64_be">std.bytes.Reader.i64_be</a></div>

```blood sig
pub fn std.bytes.Reader.i64_be(mut r: std.bytes.Reader) -> Option<i64>
```

Reads a big-endian two's-complement `i64` and advances `r` by 8, or returns `.None` without moving `r`.

<div class="ref-item" id="std-bytes-Reader-i64_le"><a class="ref-name" href="#std-bytes-Reader-i64_le">std.bytes.Reader.i64_le</a></div>

```blood sig
pub fn std.bytes.Reader.i64_le(mut r: std.bytes.Reader) -> Option<i64>
```

Reads a little-endian two's-complement `i64` and advances `r` by 8, or returns `.None` without moving `r`.

<div class="ref-item" id="std-bytes-Reader-i8"><a class="ref-name" href="#std-bytes-Reader-i8">std.bytes.Reader.i8</a></div>

```blood sig
pub fn std.bytes.Reader.i8(mut r: std.bytes.Reader) -> Option<i8>
```

Reads a two's-complement `i8` and advances `r` by 1, or returns `.None` without moving `r`.

<div class="ref-item" id="std-bytes-Reader-is_empty"><a class="ref-name" href="#std-bytes-Reader-is_empty">std.bytes.Reader.is_empty</a></div>

```blood sig
pub fn std.bytes.Reader.is_empty(r: std.bytes.Reader) -> bool
```

True iff no unread bytes remain.

<div class="ref-item" id="std-bytes-Reader-new"><a class="ref-name" href="#std-bytes-Reader-new">std.bytes.Reader.new</a></div>

```blood sig
pub fn std.bytes.Reader.new(bytes: [u8]) -> std.bytes.Reader
```

Creates a reader positioned at byte `0` of `bytes`.

<div class="ref-item" id="std-bytes-Reader-peek_u8"><a class="ref-name" href="#std-bytes-Reader-peek_u8">std.bytes.Reader.peek_u8</a></div>

```blood sig
pub fn std.bytes.Reader.peek_u8(r: std.bytes.Reader) -> Option<u8>
```

Returns the next byte without advancing `r`, or `.None` at EOF.

<div class="ref-item" id="std-bytes-Reader-pos"><a class="ref-name" href="#std-bytes-Reader-pos">std.bytes.Reader.pos</a></div>

```blood sig
pub fn std.bytes.Reader.pos(r: std.bytes.Reader) -> u64
```

Current byte offset from the start of the underlying slice.

<div class="ref-item" id="std-bytes-Reader-remaining"><a class="ref-name" href="#std-bytes-Reader-remaining">std.bytes.Reader.remaining</a></div>

```blood sig
pub fn std.bytes.Reader.remaining(r: std.bytes.Reader) -> u64
```

Number of unread bytes remaining.

<div class="ref-item" id="std-bytes-Reader-seek"><a class="ref-name" href="#std-bytes-Reader-seek">std.bytes.Reader.seek</a></div>

```blood sig
pub fn std.bytes.Reader.seek(mut r: std.bytes.Reader, at: u64) -> Option<()>
```

Moves `r` to absolute byte offset `at`, or returns `.None` without moving `r` when `at` lies past the end of the underlying slice.

<div class="ref-item" id="std-bytes-Reader-skip"><a class="ref-name" href="#std-bytes-Reader-skip">std.bytes.Reader.skip</a></div>

```blood sig
pub fn std.bytes.Reader.skip(mut r: std.bytes.Reader, n: u64) -> Option<()>
```

Advances `r` by `n` bytes, or returns `.None` without moving `r` when fewer than `n` bytes remain.

<div class="ref-item" id="std-bytes-Reader-take"><a class="ref-name" href="#std-bytes-Reader-take">std.bytes.Reader.take</a></div>

```blood sig
pub fn std.bytes.Reader.take(mut r: std.bytes.Reader, n: u64) -> Option<[u8]>
```

Borrows the next `n` bytes and advances `r` by `n`, or returns `.None` without moving `r` when fewer than `n` bytes remain.

<div class="ref-item" id="std-bytes-Reader-u16_be"><a class="ref-name" href="#std-bytes-Reader-u16_be">std.bytes.Reader.u16_be</a></div>

```blood sig
pub fn std.bytes.Reader.u16_be(mut r: std.bytes.Reader) -> Option<u16>
```

Reads a big-endian `u16` and advances `r` by 2, or returns `.None` without moving `r`.

<div class="ref-item" id="std-bytes-Reader-u16_le"><a class="ref-name" href="#std-bytes-Reader-u16_le">std.bytes.Reader.u16_le</a></div>

```blood sig
pub fn std.bytes.Reader.u16_le(mut r: std.bytes.Reader) -> Option<u16>
```

Reads a little-endian `u16` and advances `r` by 2, or returns `.None` without moving `r`.

<div class="ref-item" id="std-bytes-Reader-u32_be"><a class="ref-name" href="#std-bytes-Reader-u32_be">std.bytes.Reader.u32_be</a></div>

```blood sig
pub fn std.bytes.Reader.u32_be(mut r: std.bytes.Reader) -> Option<u32>
```

Reads a big-endian `u32` and advances `r` by 4, or returns `.None` without moving `r`.

<div class="ref-item" id="std-bytes-Reader-u32_le"><a class="ref-name" href="#std-bytes-Reader-u32_le">std.bytes.Reader.u32_le</a></div>

```blood sig
pub fn std.bytes.Reader.u32_le(mut r: std.bytes.Reader) -> Option<u32>
```

Reads a little-endian `u32` and advances `r` by 4, or returns `.None` without moving `r`.

<div class="ref-item" id="std-bytes-Reader-u64_be"><a class="ref-name" href="#std-bytes-Reader-u64_be">std.bytes.Reader.u64_be</a></div>

```blood sig
pub fn std.bytes.Reader.u64_be(mut r: std.bytes.Reader) -> Option<u64>
```

Reads a big-endian `u64` and advances `r` by 8, or returns `.None` without moving `r`.

<div class="ref-item" id="std-bytes-Reader-u64_le"><a class="ref-name" href="#std-bytes-Reader-u64_le">std.bytes.Reader.u64_le</a></div>

```blood sig
pub fn std.bytes.Reader.u64_le(mut r: std.bytes.Reader) -> Option<u64>
```

Reads a little-endian `u64` and advances `r` by 8, or returns `.None` without moving `r`.

<div class="ref-item" id="std-bytes-Reader-u8"><a class="ref-name" href="#std-bytes-Reader-u8">std.bytes.Reader.u8</a></div>

```blood sig
pub fn std.bytes.Reader.u8(mut r: std.bytes.Reader) -> Option<u8>
```

Reads one byte and advances `r` by 1, or returns `.None` at EOF without moving `r`.

<div class="ref-item" id="std-bytes-Reader-view_of"><a class="ref-name" href="#std-bytes-Reader-view_of">std.bytes.Reader.view_of</a></div>

```blood sig
pub fn std.bytes.Reader.view_of(r: std.bytes.Reader) -> [u8]
```

Borrows the full underlying slice from byte `0` without copying or moving `r`.

<div class="ref-item" id="std-bytes-Writer-into_vec"><a class="ref-name" href="#std-bytes-Writer-into_vec">std.bytes.Writer.into_vec</a></div>

```blood sig
pub fn std.bytes.Writer.into_vec(move w: std.bytes.Writer) -> Vec<u8>
```

Consumes `w` and returns the written bytes as an owned `Vec<u8>` without copying.

<div class="ref-item" id="std-bytes-Writer-is_empty"><a class="ref-name" href="#std-bytes-Writer-is_empty">std.bytes.Writer.is_empty</a></div>

```blood sig
pub fn std.bytes.Writer.is_empty(w: std.bytes.Writer) -> bool
```

True iff zero bytes have been written.

<div class="ref-item" id="std-bytes-Writer-len"><a class="ref-name" href="#std-bytes-Writer-len">std.bytes.Writer.len</a></div>

```blood sig
pub fn std.bytes.Writer.len(w: std.bytes.Writer) -> u64
```

Number of bytes written so far.

<div class="ref-item" id="std-bytes-Writer-new"><a class="ref-name" href="#std-bytes-Writer-new">std.bytes.Writer.new</a></div>

```blood sig
pub fn std.bytes.Writer.new() -> std.bytes.Writer
```

Creates an empty writer that allocates nothing until its first write.

<div class="ref-item" id="std-bytes-Writer-push_bytes"><a class="ref-name" href="#std-bytes-Writer-push_bytes">std.bytes.Writer.push_bytes</a></div>

```blood sig
pub fn std.bytes.Writer.push_bytes(mut w: std.bytes.Writer, xs: [u8])
```

Appends every byte of `xs`.

<div class="ref-item" id="std-bytes-Writer-push_hex"><a class="ref-name" href="#std-bytes-Writer-push_hex">std.bytes.Writer.push_hex</a></div>

```blood sig
pub fn std.bytes.Writer.push_hex(mut w: std.bytes.Writer, x: u64, width: u64, case: std.enc.Case)
```

Appends `x` in hexadecimal in `case`, zero-padded on the left to at least `width` digits (`width == 0` emits the shortest spelling, `"0"` for zero; high digits never truncate), matching [`std.bytes.Bytes.push_hex`](std-bytes.html#std-bytes-Bytes-push_hex) and [`std.text.Builder.push_hex`](std-text.html#std-text-Builder-push_hex).

<div class="ref-item" id="std-bytes-Writer-push_u16_be"><a class="ref-name" href="#std-bytes-Writer-push_u16_be">std.bytes.Writer.push_u16_be</a></div>

```blood sig
pub fn std.bytes.Writer.push_u16_be(mut w: std.bytes.Writer, v: u16)
```

Appends `v` as two big-endian bytes.

<div class="ref-item" id="std-bytes-Writer-push_u16_le"><a class="ref-name" href="#std-bytes-Writer-push_u16_le">std.bytes.Writer.push_u16_le</a></div>

```blood sig
pub fn std.bytes.Writer.push_u16_le(mut w: std.bytes.Writer, v: u16)
```

Appends `v` as two little-endian bytes.

<div class="ref-item" id="std-bytes-Writer-push_u32_be"><a class="ref-name" href="#std-bytes-Writer-push_u32_be">std.bytes.Writer.push_u32_be</a></div>

```blood sig
pub fn std.bytes.Writer.push_u32_be(mut w: std.bytes.Writer, v: u32)
```

Appends `v` as four big-endian bytes.

<div class="ref-item" id="std-bytes-Writer-push_u32_le"><a class="ref-name" href="#std-bytes-Writer-push_u32_le">std.bytes.Writer.push_u32_le</a></div>

```blood sig
pub fn std.bytes.Writer.push_u32_le(mut w: std.bytes.Writer, v: u32)
```

Appends `v` as four little-endian bytes.

<div class="ref-item" id="std-bytes-Writer-push_u64_be"><a class="ref-name" href="#std-bytes-Writer-push_u64_be">std.bytes.Writer.push_u64_be</a></div>

```blood sig
pub fn std.bytes.Writer.push_u64_be(mut w: std.bytes.Writer, v: u64)
```

Appends `v` as eight big-endian bytes.

<div class="ref-item" id="std-bytes-Writer-push_u64_le"><a class="ref-name" href="#std-bytes-Writer-push_u64_le">std.bytes.Writer.push_u64_le</a></div>

```blood sig
pub fn std.bytes.Writer.push_u64_le(mut w: std.bytes.Writer, v: u64)
```

Appends `v` as eight little-endian bytes.

<div class="ref-item" id="std-bytes-Writer-push_u8"><a class="ref-name" href="#std-bytes-Writer-push_u8">std.bytes.Writer.push_u8</a></div>

```blood sig
pub fn std.bytes.Writer.push_u8(mut w: std.bytes.Writer, v: u8)
```

Appends one byte.

<div class="ref-item" id="std-bytes-Writer-put_bytes"><a class="ref-name" href="#std-bytes-Writer-put_bytes">std.bytes.Writer.put_bytes</a></div>

```blood sig
pub fn std.bytes.Writer.put_bytes(mut w: std.bytes.Writer, at: u64, xs: [u8])
```

Overwrites `at..at + xs.len()` with `xs` within `0..len`, trapping `bounds_check` if `at` or `at + xs.len()` exceeds `len`.

<div class="ref-item" id="std-bytes-Writer-put_u16_be"><a class="ref-name" href="#std-bytes-Writer-put_u16_be">std.bytes.Writer.put_u16_be</a></div>

```blood sig
pub fn std.bytes.Writer.put_u16_be(mut w: std.bytes.Writer, at: u64, v: u16)
```

Overwrites two big-endian bytes at `at..at + 2` within `0..len`, trapping `bounds_check` past `len`.

<div class="ref-item" id="std-bytes-Writer-put_u16_le"><a class="ref-name" href="#std-bytes-Writer-put_u16_le">std.bytes.Writer.put_u16_le</a></div>

```blood sig
pub fn std.bytes.Writer.put_u16_le(mut w: std.bytes.Writer, at: u64, v: u16)
```

Overwrites two little-endian bytes at `at..at + 2` within `0..len`, trapping `bounds_check` past `len`.

<div class="ref-item" id="std-bytes-Writer-put_u32_be"><a class="ref-name" href="#std-bytes-Writer-put_u32_be">std.bytes.Writer.put_u32_be</a></div>

```blood sig
pub fn std.bytes.Writer.put_u32_be(mut w: std.bytes.Writer, at: u64, v: u32)
```

Overwrites four big-endian bytes at `at..at + 4` within `0..len`, trapping `bounds_check` past `len`.

<div class="ref-item" id="std-bytes-Writer-put_u32_le"><a class="ref-name" href="#std-bytes-Writer-put_u32_le">std.bytes.Writer.put_u32_le</a></div>

```blood sig
pub fn std.bytes.Writer.put_u32_le(mut w: std.bytes.Writer, at: u64, v: u32)
```

Overwrites four little-endian bytes at `at..at + 4` within `0..len`, trapping `bounds_check` past `len`.

<div class="ref-item" id="std-bytes-Writer-put_u64_be"><a class="ref-name" href="#std-bytes-Writer-put_u64_be">std.bytes.Writer.put_u64_be</a></div>

```blood sig
pub fn std.bytes.Writer.put_u64_be(mut w: std.bytes.Writer, at: u64, v: u64)
```

Overwrites eight big-endian bytes at `at..at + 8` within `0..len`, trapping `bounds_check` past `len`.

<div class="ref-item" id="std-bytes-Writer-put_u64_le"><a class="ref-name" href="#std-bytes-Writer-put_u64_le">std.bytes.Writer.put_u64_le</a></div>

```blood sig
pub fn std.bytes.Writer.put_u64_le(mut w: std.bytes.Writer, at: u64, v: u64)
```

Overwrites eight little-endian bytes at `at..at + 8` within `0..len`, trapping `bounds_check` past `len`.

<div class="ref-item" id="std-bytes-Writer-put_u8"><a class="ref-name" href="#std-bytes-Writer-put_u8">std.bytes.Writer.put_u8</a></div>

```blood sig
pub fn std.bytes.Writer.put_u8(mut w: std.bytes.Writer, at: u64, v: u8)
```

Overwrites one byte at `at` within `0..len`, trapping `bounds_check` at or past `len`.

<div class="ref-item" id="std-bytes-Writer-resize"><a class="ref-name" href="#std-bytes-Writer-resize">std.bytes.Writer.resize</a></div>

```blood sig
pub fn std.bytes.Writer.resize(mut w: std.bytes.Writer, new_len: u64, fill: u8)
```

Sets `w`'s length to `new_len`, truncating in place when `new_len <= len` and filling `len..new_len` with `fill` when growing so spare capacity is never exposed uninitialized.

<div class="ref-item" id="std-bytes-Writer-view_of"><a class="ref-name" href="#std-bytes-Writer-view_of">std.bytes.Writer.view_of</a></div>

```blood sig
pub fn std.bytes.Writer.view_of(w: std.bytes.Writer) -> [u8]
```

Borrows the bytes written so far without copying.

<div class="ref-item" id="std-bytes-Writer-with_capacity"><a class="ref-name" href="#std-bytes-Writer-with_capacity">std.bytes.Writer.with_capacity</a></div>

```blood sig
pub fn std.bytes.Writer.with_capacity(cap: u64) -> std.bytes.Writer
```

Creates an empty writer with room for at least `cap` bytes.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Default for std.bytes.Writer</code> <code>std.Eq for std.bytes.Writer</code></p>


## std/bytes/ops.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-bytes-Hits"><a class="ref-name" href="#std-bytes-Hits">std.bytes.Hits</a></div>

```blood sig
pub struct std.bytes.Hits
```

A cursor over the offsets of one byte in a view, in order.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-bytes-cmp"><a class="ref-name" href="#std-bytes-cmp">std.bytes.cmp</a></div>

```blood sig
pub fn std.bytes.cmp(a: [u8], b: [u8]) -> Ordering
```

Unsigned lexicographic order.

<div class="ref-item" id="std-bytes-common_prefix_len"><a class="ref-name" href="#std-bytes-common_prefix_len">std.bytes.common_prefix_len</a></div>

```blood sig
pub fn std.bytes.common_prefix_len(a: [u8], b: [u8]) -> u64
```

Number of consecutive equal bytes starting at offset zero, up to the shorter length.

<div class="ref-item" id="std-bytes-eq_ignore_ascii_case"><a class="ref-name" href="#std-bytes-eq_ignore_ascii_case">std.bytes.eq_ignore_ascii_case</a></div>

```blood sig
pub fn std.bytes.eq_ignore_ascii_case(bytes: [u8], from: u64, to: u64, lit: str) -> bool requires from <= to && to <= bytes.len
```

Whether `bytes[from..to]` is `lit` ignoring ASCII case.

<div class="ref-item" id="std-bytes-find"><a class="ref-name" href="#std-bytes-find">std.bytes.find</a></div>

```blood sig
pub fn std.bytes.find(buf: [u8], from: u64, to: u64, needle: [u8]) -> u64 requires from <= to && to <= buf.len ensures
```

The offset of the first `needle` in `buf[from..to]`, or `to` when there is none; an empty needle is at `from`.

<div class="ref-item" id="std-bytes-find_any2"><a class="ref-name" href="#std-bytes-find_any2">std.bytes.find_any2</a></div>

```blood sig
pub fn std.bytes.find_any2(haystack: [u8], a: u8, b: u8) -> Option<u64>
```

First offset of either byte, independent of needle order.

<div class="ref-item" id="std-bytes-find_byte"><a class="ref-name" href="#std-bytes-find_byte">std.bytes.find_byte</a></div>

```blood sig
pub fn std.bytes.find_byte(buf: [u8], from: u64, to: u64, needle: u8) -> u64 requires from <= to && to <= buf.len ensures
```

The offset of the first `needle` in `buf[from..to]`, or `to` when there is none.

<div class="ref-item" id="std-bytes-find_byte_opt"><a class="ref-name" href="#std-bytes-find_byte_opt">std.bytes.find_byte_opt</a></div>

```blood sig
pub fn std.bytes.find_byte_opt(haystack: [u8], needle: u8) -> Option<u64>
```

First offset of `needle` in the whole slice.

<div class="ref-item" id="std-bytes-find_byte2"><a class="ref-name" href="#std-bytes-find_byte2">std.bytes.find_byte2</a></div>

```blood sig
pub fn std.bytes.find_byte2(buf: [u8], from: u64, to: u64, a: u8, b: u8) -> u64 requires from <= to && to <= buf.len ensures
```

The first of either needle in `buf[from..to]`, or `to`.

<div class="ref-item" id="std-bytes-find_byte3"><a class="ref-name" href="#std-bytes-find_byte3">std.bytes.find_byte3</a></div>

```blood sig
pub fn std.bytes.find_byte3(buf: [u8], from: u64, to: u64, a: u8, b: u8, c: u8) -> u64 requires from <= to && to <= buf.len ensures
```

The offset of the first `a`, `b` or `c` in `buf[from..to]`, or `to` when there is none: shares `find_simd_prefix` with [`std.bytes.find_byte2`](std-bytes.html#std-bytes-find_byte2), with `find_byte3_near` under 16 bytes and `find_byte3_far` past `FIND_MID_LIMIT`.

<div class="ref-item" id="std-bytes-find_non_ascii"><a class="ref-name" href="#std-bytes-find_non_ascii">std.bytes.find_non_ascii</a></div>

```blood sig
pub fn std.bytes.find_non_ascii(d: [u8], from: u64, to: u64) -> u64 requires from <= to && to <= d.len ensures
```

The offset of the first byte in `d[from..to]` that is not ASCII (`>= 128u8`), or `to` when every byte is ASCII.

<div class="ref-item" id="std-bytes-find_pair_offsets"><a class="ref-name" href="#std-bytes-find_pair_offsets">std.bytes.find_pair_offsets</a></div>

```blood sig
pub fn std.bytes.find_pair_offsets(needle: [u8]) -> (u64, u64) requires needle.len >= 2
```

Two distinct offsets `(k1, k2)` into `needle` for [`std.bytes.find`](std-bytes.html#std-bytes-find): `k1` is its rarest byte by `BYTE_RANK` (first on tie), and `k2` is the rarest offset holding a different byte value (`needle[k2] != needle[k1]`) so needles with repeated punctuation such as `"status":500` never probe the same byte twice.

<div class="ref-item" id="std-bytes-find_stop_nibble"><a class="ref-name" href="#std-bytes-find_stop_nibble">std.bytes.find_stop_nibble</a></div>

```blood sig
pub fn std.bytes.find_stop_nibble(d: [u8], from: u64, to: u64, lo: [u8; 16], hi: [u8; 16]) -> u64 requires from <= to && to <= d.len ensures
```

The first offset `i` in `d[from..to]` where `(lo[d[i] & 15] & hi[d[i] >> 4]) != 0`, or `to`.

<div class="ref-item" id="std-bytes-find_stop_nibble_not"><a class="ref-name" href="#std-bytes-find_stop_nibble_not">std.bytes.find_stop_nibble_not</a></div>

```blood sig
pub fn std.bytes.find_stop_nibble_not(d: [u8], from: u64, to: u64, lo: [u8; 16], hi: [u8; 16]) -> u64 requires from <= to && to <= d.len ensures
```

The first offset `i` in `d[from..to]` where `(lo[d[i] & 15] & hi[d[i] >> 4]) == 0`, or `to`.

<div class="ref-item" id="std-bytes-find_stop_nibble_or2"><a class="ref-name" href="#std-bytes-find_stop_nibble_or2">std.bytes.find_stop_nibble_or2</a></div>

```blood sig
pub fn std.bytes.find_stop_nibble_or2(d: [u8], from: u64, to: u64, lo: [u8; 16], hi: [u8; 16], a: u8, b: u8) -> u64 requires from <= to && to <= d.len ensures
```

The first offset `i` in `d[from..to]` matching `(lo[d[i] & 15] & hi[d[i] >> 4]) != 0`, `a`, or `b`, or `to`.

<div class="ref-item" id="std-bytes-hits"><a class="ref-name" href="#std-bytes-hits">std.bytes.hits</a></div>

```blood sig
pub fn std.bytes.hits(c: u8, from: u64) -> std.bytes.Hits
```

The `c`s at or after `from`: `let h = std.bytes.hits(10u8, 0)`, then `h.next(d)` until None.

<div class="ref-item" id="std-bytes-Hits-next"><a class="ref-name" href="#std-bytes-Hits-next">std.bytes.Hits.next</a></div>

```blood sig
pub fn std.bytes.Hits.next(mut h: std.bytes.Hits, d: [u8]) -> Option<u64>
```

The next hit in `d`, or None after the last.

<div class="ref-item" id="std-bytes-mask64"><a class="ref-name" href="#std-bytes-mask64">std.bytes.mask64</a></div>

```blood sig
pub fn std.bytes.mask64(d: [u8], at: u64, c: u8) -> u64 requires at <= d.len && d.len - at >= 64
```

Bit `i` set where `d[at + i]` is `c`, for the 64 bytes at `at` (two 32-byte SIMD loads).

<div class="ref-item" id="std-bytes-mask64_2"><a class="ref-name" href="#std-bytes-mask64_2">std.bytes.mask64_2</a></div>

```blood sig
pub fn std.bytes.mask64_2(d: [u8], at: u64, a: u8, b: u8) -> u64 requires at <= d.len && d.len - at >= 64
```

Bit `i` set where `d[at + i]` is `a` or `b`, for the 64 bytes at `at`.

<div class="ref-item" id="std-bytes-mask64_3"><a class="ref-name" href="#std-bytes-mask64_3">std.bytes.mask64_3</a></div>

```blood sig
pub fn std.bytes.mask64_3(d: [u8], at: u64, a: u8, b: u8, c: u8) -> u64 requires at <= d.len && d.len - at >= 64
```

Bit `i` set where `d[at + i]` is `a`, `b` or `c`, for the 64 bytes at `at`, each byte loaded once via two 32-byte SIMD loads.

<div class="ref-item" id="std-bytes-mask64_4"><a class="ref-name" href="#std-bytes-mask64_4">std.bytes.mask64_4</a></div>

```blood sig
pub fn std.bytes.mask64_4(d: [u8], at: u64, a: u8, b: u8, c: u8, e: u8) -> u64 requires at <= d.len && d.len - at >= 64
```

Bit `i` set where `d[at + i]` is `a`, `b`, `c` or `e`, for the 64 bytes at `at`.

<div class="ref-item" id="std-bytes-of_str"><a class="ref-name" href="#std-bytes-of_str">std.bytes.of_str</a></div>

```blood sig
pub fn std.bytes.of_str(s: str) -> Vec<u8>
```

`s` as a fresh list of its bytes — the push loop every caller of `str.byte` writes out, as one call.

<div class="ref-item" id="std-bytes-repeat_lut16_to_32"><a class="ref-name" href="#std-bytes-repeat_lut16_to_32">std.bytes.repeat_lut16_to_32</a></div>

```blood sig
pub fn std.bytes.repeat_lut16_to_32(t: [u8; 16]) -> [u8; 32]
```

Repeats a 16-byte lookup table twice for in-lane 32-byte [`std.simd.u8x32.swizzle`](std-simd.html#std-simd-u8x32-swizzle).

<div class="ref-item" id="std-bytes-repeat_lut16_to_64"><a class="ref-name" href="#std-bytes-repeat_lut16_to_64">std.bytes.repeat_lut16_to_64</a></div>

```blood sig
pub fn std.bytes.repeat_lut16_to_64(t: [u8; 16]) -> [u8; 64]
```

Repeats a 16-byte lookup table four times for in-lane 64-byte [`std.simd.u8x64.swizzle`](std-simd.html#std-simd-u8x64-swizzle).

<div class="ref-item" id="std-bytes-store_u16_be_slice"><a class="ref-name" href="#std-bytes-store_u16_be_slice">std.bytes.store_u16_be_slice</a></div>

```blood sig
pub fn std.bytes.store_u16_be_slice(mut dst: [u8], at: u64, v: u16)
```

Unaligned big-endian two-byte word store directly into `dst[at..at + 2]`, trapping `bounds_check` past `dst.len`.

<div class="ref-item" id="std-bytes-store_u16_le_slice"><a class="ref-name" href="#std-bytes-store_u16_le_slice">std.bytes.store_u16_le_slice</a></div>

```blood sig
pub fn std.bytes.store_u16_le_slice(mut dst: [u8], at: u64, v: u16) = @intrinsic("store_u16_le")
```

Unaligned little-endian two-, four-, and eight-byte word stores directly into `dst[at..at + width]`.

<div class="ref-item" id="std-bytes-store_u32_be_slice"><a class="ref-name" href="#std-bytes-store_u32_be_slice">std.bytes.store_u32_be_slice</a></div>

```blood sig
pub fn std.bytes.store_u32_be_slice(mut dst: [u8], at: u64, v: u32)
```

Unaligned big-endian four-byte word store directly into `dst[at..at + 4]`, trapping `bounds_check` past `dst.len`.

<div class="ref-item" id="std-bytes-store_u32_le_slice"><a class="ref-name" href="#std-bytes-store_u32_le_slice">std.bytes.store_u32_le_slice</a></div>

```blood sig
pub fn std.bytes.store_u32_le_slice(mut dst: [u8], at: u64, v: u32) = @intrinsic("store_u32_le")
```

<div class="ref-item" id="std-bytes-store_u64_be_slice"><a class="ref-name" href="#std-bytes-store_u64_be_slice">std.bytes.store_u64_be_slice</a></div>

```blood sig
pub fn std.bytes.store_u64_be_slice(mut dst: [u8], at: u64, v: u64)
```

Unaligned big-endian eight-byte word store directly into `dst[at..at + 8]`, trapping `bounds_check` past `dst.len`.

<div class="ref-item" id="std-bytes-store_u64_le_slice"><a class="ref-name" href="#std-bytes-store_u64_le_slice">std.bytes.store_u64_le_slice</a></div>

```blood sig
pub fn std.bytes.store_u64_le_slice(mut dst: [u8], at: u64, v: u64) = @intrinsic("store_u64_le")
```


## std/bytes/set.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-bytes-ByteSet"><a class="ref-name" href="#std-bytes-ByteSet">std.bytes.ByteSet</a></div>

```blood sig
pub struct std.bytes.ByteSet
```

A precomputed 256-bit byte set with 16-byte nibble lookup tables (`lo_lut`, `hi_lut`) for `std.simd` `swizzle` (`vpshufb` / `tbl1` / `i8x16.swizzle`) character-class scanning.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-bytes-ByteSetMode"><a class="ref-name" href="#std-bytes-ByteSetMode">std.bytes.ByteSetMode</a></div>

```blood sig
pub enum std.bytes.ByteSetMode
```

Fast-path scan strategy derived automatically from a [`std.bytes.ByteSet`](std-bytes.html#std-bytes-ByteSet)'s 256-bit bitmap.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-bytes-ByteSet-ascii_ctrl_or"><a class="ref-name" href="#std-bytes-ByteSet-ascii_ctrl_or">std.bytes.ByteSet.ascii_ctrl_or</a></div>

```blood sig
pub fn std.bytes.ByteSet.ascii_ctrl_or(extra: [u8]) -> std.bytes.ByteSet
```

A byte set containing all ASCII control bytes `0x00..=0x1F` plus every byte in `extra` (`const`-compatible: ideal for Windows invalid path characters `<>:"/\|?*`, JSON escapes `"\`, and HTTP/URI control+delimiter sets).

<div class="ref-item" id="std-bytes-ByteSet-bitmap"><a class="ref-name" href="#std-bytes-ByteSet-bitmap">std.bytes.ByteSet.bitmap</a></div>

```blood sig
pub fn std.bytes.ByteSet.bitmap(set: std.bytes.ByteSet) -> [u64; 4]
```

The canonical 256-bit membership bitmap of `set` (`4 x u64` little-endian bit words).

<div class="ref-item" id="std-bytes-ByteSet-contains"><a class="ref-name" href="#std-bytes-ByteSet-contains">std.bytes.ByteSet.contains</a></div>

```blood sig
pub fn std.bytes.ByteSet.contains(set: std.bytes.ByteSet, b: u8) -> bool
```

Whether `b` is a member of `set`.

<div class="ref-item" id="std-bytes-ByteSet-contains_any"><a class="ref-name" href="#std-bytes-ByteSet-contains_any">std.bytes.ByteSet.contains_any</a></div>

```blood sig
pub fn std.bytes.ByteSet.contains_any(set: std.bytes.ByteSet, data: [u8]) -> bool
```

Whether `data` contains any byte in `set`.

<div class="ref-item" id="std-bytes-ByteSet-find_first"><a class="ref-name" href="#std-bytes-ByteSet-find_first">std.bytes.ByteSet.find_first</a></div>

```blood sig
pub fn std.bytes.ByteSet.find_first(set: std.bytes.ByteSet, data: [u8], from: u64) -> Option<u64>
```

The offset of the first byte in `data[from..]` belonging to `set`, or `None` when none match or `from >= data.len`.

<div class="ref-item" id="std-bytes-ByteSet-find_first_not"><a class="ref-name" href="#std-bytes-ByteSet-find_first_not">std.bytes.ByteSet.find_first_not</a></div>

```blood sig
pub fn std.bytes.ByteSet.find_first_not(set: std.bytes.ByteSet, data: [u8], from: u64) -> Option<u64>
```

The offset of the first byte in `data[from..]` NOT belonging to `set`, or `None` when every byte in `data[from..]` belongs to `set` or `from >= data.len`.

<div class="ref-item" id="std-bytes-ByteSet-from_bitmap"><a class="ref-name" href="#std-bytes-ByteSet-from_bitmap">std.bytes.ByteSet.from_bitmap</a></div>

```blood sig
pub fn std.bytes.ByteSet.from_bitmap(bitmap: [u64; 4]) -> std.bytes.ByteSet
```

Builds a canonical [`std.bytes.ByteSet`](std-bytes.html#std-bytes-ByteSet) directly from a 256-bit membership bitmap.

<div class="ref-item" id="std-bytes-ByteSet-mode"><a class="ref-name" href="#std-bytes-ByteSet-mode">std.bytes.ByteSet.mode</a></div>

```blood sig
pub fn std.bytes.ByteSet.mode(set: std.bytes.ByteSet) -> std.bytes.ByteSetMode
```

The public classification mode selected for `set`.

<div class="ref-item" id="std-bytes-ByteSet-new"><a class="ref-name" href="#std-bytes-ByteSet-new">std.bytes.ByteSet.new</a></div>

```blood sig
pub fn std.bytes.ByteSet.new() -> std.bytes.ByteSet
```

An empty byte set matching no byte.

<div class="ref-item" id="std-bytes-ByteSet-nibble_luts"><a class="ref-name" href="#std-bytes-ByteSet-nibble_luts">std.bytes.ByteSet.nibble_luts</a></div>

```blood sig
pub fn std.bytes.ByteSet.nibble_luts(set: std.bytes.ByteSet) -> ([u8; 16], [u8; 16])
```

The 16-byte low- and high-nibble lookup tables `(lo_lut, hi_lut)` for `set.mode()` != `std.bytes.ByteSetMode.Bitmap`.

<div class="ref-item" id="std-bytes-ByteSet-of"><a class="ref-name" href="#std-bytes-ByteSet-of">std.bytes.ByteSet.of</a></div>

```blood sig
pub fn std.bytes.ByteSet.of(bytes: [u8]) -> std.bytes.ByteSet
```

A byte set containing every byte in `bytes` (`const`-compatible).

<div class="ref-item" id="std-bytes-ByteSet-range"><a class="ref-name" href="#std-bytes-ByteSet-range">std.bytes.ByteSet.range</a></div>

```blood sig
pub fn std.bytes.ByteSet.range(lo: u8, hi: u8) -> std.bytes.ByteSet
```

A byte set containing the inclusive byte range `lo..=hi` (empty when `lo > hi`, `const`-compatible).

<div class="ref-item" id="std-bytes-ByteSet-union"><a class="ref-name" href="#std-bytes-ByteSet-union">std.bytes.ByteSet.union</a></div>

```blood sig
pub fn std.bytes.ByteSet.union(a: std.bytes.ByteSet, b: std.bytes.ByteSet) -> std.bytes.ByteSet
```

The set union of `a` and `b` (`const`-compatible).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for std.bytes.ByteSetMode</code> <code>std.Show for std.bytes.ByteSetMode</code> <code>std.Eq for std.bytes.ByteSet</code></p>


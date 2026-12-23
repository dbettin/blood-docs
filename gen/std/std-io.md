---
title: std/io
description: Buffered line readers over file descriptors. 40 public items, generated from blood's own signatures and doc comments.
---

Generated with `blood map --sig --docs` from blood 0.0.19. Parameters borrow unless the signature says `mut` or `move`. Look one up offline with `blood show --docs NAME`.

| File | Items |
|---|---|
| [std/io.blood](#std-io-blood) | 40 |

## std/io.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-io-FdLineReader"><a class="ref-name" href="#std-io-FdLineReader">std.io.FdLineReader</a></div>

```blood sig
pub linear struct std.io.FdLineReader
```

A linear bounded streaming line reader owning its [`std.os.Fd`](std-os.html#std-os-Fd).

<div class="ref-item" id="std-io-Options"><a class="ref-name" href="#std-io-Options">std.io.Options</a></div>

```blood sig
pub struct std.io.Options
```

A reader's limits.

<div class="ref-item" id="std-io-StdinLineReader"><a class="ref-name" href="#std-io-StdinLineReader">std.io.StdinLineReader</a></div>

```blood sig
pub struct std.io.StdinLineReader
```

A bounded streaming line reader over standard input.

<div class="ref-item" id="std-io-StdoutWriter"><a class="ref-name" href="#std-io-StdoutWriter">std.io.StdoutWriter</a></div>

```blood sig
pub struct std.io.StdoutWriter
```

Reusable 64 KiB buffered standard-output writer over `std.bytes.Bytes` and `std.sys.Stdio`.

<div class="ref-item" id="std-io-TooLong"><a class="ref-name" href="#std-io-TooLong">std.io.TooLong</a></div>

```blood sig
pub struct std.io.TooLong
```

A line whose body holds more bytes than `max`.

<div class="ref-item" id="std-io-TransformStep"><a class="ref-name" href="#std-io-TransformStep">std.io.TransformStep</a></div>

```blood sig
pub struct std.io.TransformStep
```

Progress reported by one sans-I/O streaming transform step: `read` input bytes consumed from the source slice and `written` output bytes produced into the destination slice before `status`.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-io-LineRead"><a class="ref-name" href="#std-io-LineRead">std.io.LineRead</a></div>

```blood sig
pub enum std.io.LineRead
```

Outcome of one non-blocking line read by [`std.io.FdLineReader.try_next_line_bytes`](std-io.html#std-io-FdLineReader-try_next_line_bytes): a complete line body without its terminator (no UTF-8 check), `.NeedMore` when the non-blocking descriptor has nothing ready right now with partial bytes kept for the next call, or `.Eof` at end of input.

<div class="ref-item" id="std-io-TransformStatus"><a class="ref-name" href="#std-io-TransformStatus">std.io.TransformStatus</a></div>

```blood sig
pub enum std.io.TransformStatus
```

Outcome of one sans-I/O streaming slice-to-slice transform step (encode, decode, escape, or transcode) without allocating or performing OS I/O.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-io-DEFAULT_BUFFER_BYTES"><a class="ref-name" href="#std-io-DEFAULT_BUFFER_BYTES">std.io.DEFAULT_BUFFER_BYTES</a></div>

```blood sig
pub const std.io.DEFAULT_BUFFER_BYTES: u64
```

The bytes a reader pre-allocates for its buffer unless [`std.io.Options`](std-io.html#std-io-Options) say otherwise: 8 KiB.

<div class="ref-item" id="std-io-DEFAULT_MAX_LINE_BYTES"><a class="ref-name" href="#std-io-DEFAULT_MAX_LINE_BYTES">std.io.DEFAULT_MAX_LINE_BYTES</a></div>

```blood sig
pub const std.io.DEFAULT_MAX_LINE_BYTES: u64
```

The largest line body a reader accepts unless [`std.io.Options`](std-io.html#std-io-Options) say otherwise: 1 MiB, not counting `\n` or the `\r` immediately before it.

<div class="ref-item" id="std-io-STDOUT_BUFFER_BYTES"><a class="ref-name" href="#std-io-STDOUT_BUFFER_BYTES">std.io.STDOUT_BUFFER_BYTES</a></div>

```blood sig
pub const std.io.STDOUT_BUFFER_BYTES: u64
```

Default flush threshold for [`std.io.StdoutWriter`](std-io.html#std-io-StdoutWriter) (64 KiB: one typical `write(2)` and L1-friendly).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-io-FdLineReader-close"><a class="ref-name" href="#std-io-FdLineReader-close">std.io.FdLineReader.close</a></div>

```blood sig
pub fn std.io.FdLineReader.close(move r: std.io.FdLineReader) needs { std.sys.Fs } fails { std.sys.IoError }
```

Closes the owned descriptor through `std.sys.Fs.close` and consumes `r`.

<div class="ref-item" id="std-io-FdLineReader-close_quiet"><a class="ref-name" href="#std-io-FdLineReader-close_quiet">std.io.FdLineReader.close_quiet</a></div>

```blood sig
pub fn std.io.FdLineReader.close_quiet(move r: std.io.FdLineReader) needs { std.sys.Fs }
```

Closes the owned descriptor quietly (for `defer std.io.FdLineReader.close_quiet(move r)`).

<div class="ref-item" id="std-io-FdLineReader-into_fd"><a class="ref-name" href="#std-io-FdLineReader-into_fd">std.io.FdLineReader.into_fd</a></div>

```blood sig
pub fn std.io.FdLineReader.into_fd(move r: std.io.FdLineReader) -> std.os.Fd
```

Consumes `r` and returns the owned [`std.os.Fd`](std-os.html#std-os-Fd) to the caller without closing it.

<div class="ref-item" id="std-io-FdLineReader-line"><a class="ref-name" href="#std-io-FdLineReader-line">std.io.FdLineReader.line</a></div>

```blood sig
pub fn std.io.FdLineReader.line(r: std.io.FdLineReader) -> u64
```

The 1-based number of the line [`std.io.FdLineReader.next_line`](std-io.html#std-io-FdLineReader-next_line) returns next.

<div class="ref-item" id="std-io-FdLineReader-new"><a class="ref-name" href="#std-io-FdLineReader-new">std.io.FdLineReader.new</a></div>

```blood sig
pub fn std.io.FdLineReader.new(move fd: std.os.Fd, label: str, opts: std.io.Options) -> std.io.FdLineReader
```

Opens a linear reader taking ownership of `fd`.

<div class="ref-item" id="std-io-FdLineReader-next_line"><a class="ref-name" href="#std-io-FdLineReader-next_line">std.io.FdLineReader.next_line</a></div>

```blood sig
pub fn std.io.FdLineReader.next_line(mut r: std.io.FdLineReader) -> Option<str> needs { std.sys.Fs } fails { std.sys.IoError, std.Malformed, std.io.TooLong }
```

The next line as owned UTF-8 text, or `None` at end of input.

<div class="ref-item" id="std-io-FdLineReader-next_line_bytes"><a class="ref-name" href="#std-io-FdLineReader-next_line_bytes">std.io.FdLineReader.next_line_bytes</a></div>

```blood sig
pub fn std.io.FdLineReader.next_line_bytes(mut r: std.io.FdLineReader) -> Option<Vec<u8>> needs { std.sys.Fs } fails { std.sys.IoError, std.io.TooLong }
```

The next line as raw bytes with no UTF-8 check, or `None` at end of input.

<div class="ref-item" id="std-io-FdLineReader-try_next_line_bytes"><a class="ref-name" href="#std-io-FdLineReader-try_next_line_bytes">std.io.FdLineReader.try_next_line_bytes</a></div>

```blood sig
pub fn std.io.FdLineReader.try_next_line_bytes(mut r: std.io.FdLineReader) -> std.io.LineRead needs { std.sys.Fs } fails { std.sys.IoError, std.io.TooLong }
```

Reads the next line body as raw bytes from a descriptor that must already be non-blocking, without polling, waiting, or consulting a clock.

<div class="ref-item" id="std-io-Options-bounded"><a class="ref-name" href="#std-io-Options-bounded">std.io.Options.bounded</a></div>

```blood sig
pub fn std.io.Options.bounded(max_line_bytes: u64) -> std.io.Options
```

The default buffer size, with one line's body bounded at `max_line_bytes`.

<div class="ref-item" id="std-io-Options-default"><a class="ref-name" href="#std-io-Options-default">std.io.Options.default</a></div>

```blood sig
pub fn std.io.Options.default() -> std.io.Options
```

The default limits: a 1 MiB line and 8 KiB reads.

<div class="ref-item" id="std-io-StdinLineReader-line"><a class="ref-name" href="#std-io-StdinLineReader-line">std.io.StdinLineReader.line</a></div>

```blood sig
pub fn std.io.StdinLineReader.line(r: std.io.StdinLineReader) -> u64
```

The 1-based number of the line [`std.io.StdinLineReader.next_line`](std-io.html#std-io-StdinLineReader-next_line) returns next.

<div class="ref-item" id="std-io-StdinLineReader-new"><a class="ref-name" href="#std-io-StdinLineReader-new">std.io.StdinLineReader.new</a></div>

```blood sig
pub fn std.io.StdinLineReader.new(opts: std.io.Options) -> std.io.StdinLineReader
```

Opens a reader over the process's standard input.

<div class="ref-item" id="std-io-StdinLineReader-next_line"><a class="ref-name" href="#std-io-StdinLineReader-next_line">std.io.StdinLineReader.next_line</a></div>

```blood sig
pub fn std.io.StdinLineReader.next_line(mut r: std.io.StdinLineReader) -> Option<str> needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.io.TooLong }
```

The next line from standard input as owned UTF-8 text, or `None` at end of input.

<div class="ref-item" id="std-io-StdinLineReader-next_line_bytes"><a class="ref-name" href="#std-io-StdinLineReader-next_line_bytes">std.io.StdinLineReader.next_line_bytes</a></div>

```blood sig
pub fn std.io.StdinLineReader.next_line_bytes(mut r: std.io.StdinLineReader) -> Option<Vec<u8>> needs { std.sys.Stdio } fails { std.sys.IoError, std.io.TooLong }
```

The next line from standard input as raw bytes with no UTF-8 check, or `None` at end of input.

<div class="ref-item" id="std-io-StdoutWriter-finish"><a class="ref-name" href="#std-io-StdoutWriter-finish">std.io.StdoutWriter.finish</a></div>

```blood sig
pub fn std.io.StdoutWriter.finish(move w: std.io.StdoutWriter) needs { std.sys.Stdio } fails { std.sys.IoError }
```

Consumes `w` and flushes any remaining buffered bytes to standard output.

<div class="ref-item" id="std-io-StdoutWriter-flush"><a class="ref-name" href="#std-io-StdoutWriter-flush">std.io.StdoutWriter.flush</a></div>

```blood sig
pub fn std.io.StdoutWriter.flush(mut w: std.io.StdoutWriter) needs { std.sys.Stdio } fails { std.sys.IoError }
```

Flushes any buffered bytes to standard output and clears the buffer.

<div class="ref-item" id="std-io-StdoutWriter-is_empty"><a class="ref-name" href="#std-io-StdoutWriter-is_empty">std.io.StdoutWriter.is_empty</a></div>

```blood sig
pub fn std.io.StdoutWriter.is_empty(w: std.io.StdoutWriter) -> bool
```

Whether no buffered bytes remain unflushed.

<div class="ref-item" id="std-io-StdoutWriter-len"><a class="ref-name" href="#std-io-StdoutWriter-len">std.io.StdoutWriter.len</a></div>

```blood sig
pub fn std.io.StdoutWriter.len(w: std.io.StdoutWriter) -> u64
```

Number of buffered bytes not yet flushed to standard output.

<div class="ref-item" id="std-io-StdoutWriter-new"><a class="ref-name" href="#std-io-StdoutWriter-new">std.io.StdoutWriter.new</a></div>

```blood sig
pub fn std.io.StdoutWriter.new() -> std.io.StdoutWriter
```

Creates a `StdoutWriter` with the default 64 KiB flush threshold.

<div class="ref-item" id="std-io-StdoutWriter-with_capacity"><a class="ref-name" href="#std-io-StdoutWriter-with_capacity">std.io.StdoutWriter.with_capacity</a></div>

```blood sig
pub fn std.io.StdoutWriter.with_capacity(cap: u64) -> std.io.StdoutWriter
```

Creates a `StdoutWriter` that flushes once at least `cap` bytes are buffered (`0` writes each non-empty chunk immediately).

<div class="ref-item" id="std-io-StdoutWriter-write_byte"><a class="ref-name" href="#std-io-StdoutWriter-write_byte">std.io.StdoutWriter.write_byte</a></div>

```blood sig
pub fn std.io.StdoutWriter.write_byte(mut w: std.io.StdoutWriter, b: u8) needs { std.sys.Stdio } fails { std.sys.IoError }
```

Appends a single byte `b`, flushing when the buffer reaches its threshold.

<div class="ref-item" id="std-io-StdoutWriter-write_bytes"><a class="ref-name" href="#std-io-StdoutWriter-write_bytes">std.io.StdoutWriter.write_bytes</a></div>

```blood sig
pub fn std.io.StdoutWriter.write_bytes(mut w: std.io.StdoutWriter, bytes: [u8]) needs { std.sys.Stdio } fails { std.sys.IoError }
```

Appends `bytes`, flushing to standard output when the buffer reaches its threshold.

<div class="ref-item" id="std-io-StdoutWriter-write_str"><a class="ref-name" href="#std-io-StdoutWriter-write_str">std.io.StdoutWriter.write_str</a></div>

```blood sig
pub fn std.io.StdoutWriter.write_str(mut w: std.io.StdoutWriter, text: str) needs { std.sys.Stdio } fails { std.sys.IoError }
```

Appends UTF-8 `text`, flushing when the buffer reaches its threshold.

<div class="ref-item" id="std-io-StdoutWriter-write_with"><a class="ref-name" href="#std-io-StdoutWriter-write_with">std.io.StdoutWriter.write_with</a></div>

```blood sig
pub fn std.io.StdoutWriter.write_with(mut w: std.io.StdoutWriter, f: |mut std.bytes.Bytes|) needs { std.sys.Stdio } fails { std.sys.IoError }
```

Formats directly into the staging buffer (avoiding a scratch buffer or extra copy), then flushes when buffered bytes reach `cap` (including `cap == 0`, emitting one whole write).

<div class="ref-item" id="std-io-TransformStep-destination_too_small"><a class="ref-name" href="#std-io-TransformStep-destination_too_small">std.io.TransformStep.destination_too_small</a></div>

```blood sig
pub fn std.io.TransformStep.destination_too_small(read: u64, written: u64) -> std.io.TransformStep
```

A paused transform step whose destination slice had insufficient room for the next output unit.

<div class="ref-item" id="std-io-TransformStep-done"><a class="ref-name" href="#std-io-TransformStep-done">std.io.TransformStep.done</a></div>

```blood sig
pub fn std.io.TransformStep.done(read: u64, written: u64) -> std.io.TransformStep
```

A completed transform step after consuming `read` bytes and writing `written` bytes.

<div class="ref-item" id="std-io-TransformStep-invalid_input"><a class="ref-name" href="#std-io-TransformStep-invalid_input">std.io.TransformStep.invalid_input</a></div>

```blood sig
pub fn std.io.TransformStep.invalid_input(read: u64, written: u64) -> std.io.TransformStep
```

A halted transform step stopped at invalid input byte `read` after emitting `written` bytes.

<div class="ref-item" id="std-io-TransformStep-is_done"><a class="ref-name" href="#std-io-TransformStep-is_done">std.io.TransformStep.is_done</a></div>

```blood sig
pub fn std.io.TransformStep.is_done(step: std.io.TransformStep) -> bool
```

Whether `step` completed cleanly with `std.io.TransformStatus.Done`.

<div class="ref-item" id="std-io-TransformStep-need_more_input"><a class="ref-name" href="#std-io-TransformStep-need_more_input">std.io.TransformStep.need_more_input</a></div>

```blood sig
pub fn std.io.TransformStep.need_more_input(read: u64, written: u64) -> std.io.TransformStep
```

A paused transform step whose trailing source bytes form an incomplete input sequence.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for std.io.Options</code> <code>std.Eq for std.io.TooLong</code> <code>std.Eq for std.io.TransformStatus</code> <code>std.Eq for std.io.TransformStep</code> <code>std.Show for std.io.TooLong</code> <code>std.Show for std.io.TransformStatus</code> <code>std.Show for std.io.TransformStep</code></p>


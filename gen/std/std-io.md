---
title: std/io
description: Line readers for stdin and file descriptors, and buffered stdout.
---

`std/io` has 40 public items in blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="std-io-FdLineReader"><a class="ref-name" href="#std-io-FdLineReader">std.io.FdLineReader</a><a class="ref-of" href="#of-std-io-FdLineReader">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L221" target="_blank" rel="noopener" title="std.io.FdLineReader on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub linear struct std.io.FdLineReader
```

A linear bounded streaming line reader owning its [`std.os.Fd`](std-os.html#std-os-Fd). Needs only [`std.sys.Fs`](std-sys.html#std-sys-Fs);
release via [`std.io.FdLineReader.close`](std-io.html#std-io-FdLineReader-close), [`std.io.FdLineReader.close_quiet`](std-io.html#std-io-FdLineReader-close_quiet), or recover
ownership of the descriptor via [`std.io.FdLineReader.into_fd`](std-io.html#std-io-FdLineReader-into_fd). Because ownership of `fd`
stays linear inside the reader, use-after-close and recycled-descriptor reads are rejected at
compile time.

<div class="ref-members" id="of-std-io-FdLineReader">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-io-FdLineReader-close" data-of="std.io.FdLineReader"><a class="ref-name" href="#std-io-FdLineReader-close">std.io.FdLineReader.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L243" target="_blank" rel="noopener" title="std.io.FdLineReader.close on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub fn std.io.FdLineReader.close(move r: std.io.FdLineReader) needs { std.sys.Fs } fails { std.sys.IoError }
```

Closes the owned descriptor through [`std.sys.Fs.close`](std-sys.html#std-sys-Fs-close) and consumes `r`.

<div class="ref-item" id="std-io-FdLineReader-close_quiet" data-of="std.io.FdLineReader"><a class="ref-name" href="#std-io-FdLineReader-close_quiet">std.io.FdLineReader.close_quiet</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L251" target="_blank" rel="noopener" title="std.io.FdLineReader.close_quiet on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub fn std.io.FdLineReader.close_quiet(move r: std.io.FdLineReader) needs { std.sys.Fs }
```

Closes the owned descriptor quietly (for `defer std.io.FdLineReader.close_quiet(move r)`).

<div class="ref-item" id="std-io-FdLineReader-into_fd" data-of="std.io.FdLineReader"><a class="ref-name" href="#std-io-FdLineReader-into_fd">std.io.FdLineReader.into_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L259" target="_blank" rel="noopener" title="std.io.FdLineReader.into_fd on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub fn std.io.FdLineReader.into_fd(move r: std.io.FdLineReader) -> std.os.Fd
```

Consumes `r` and returns the owned [`std.os.Fd`](std-os.html#std-os-Fd) to the caller without closing it.

<div class="ref-item" id="std-io-FdLineReader-line" data-of="std.io.FdLineReader"><a class="ref-name" href="#std-io-FdLineReader-line">std.io.FdLineReader.line</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L238" target="_blank" rel="noopener" title="std.io.FdLineReader.line on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub fn std.io.FdLineReader.line(r: std.io.FdLineReader) -> u64
```

The 1-based number of the line [`std.io.FdLineReader.next_line`](std-io.html#std-io-FdLineReader-next_line) returns next.

<div class="ref-item" id="std-io-FdLineReader-new" data-of="std.io.FdLineReader"><a class="ref-name" href="#std-io-FdLineReader-new">std.io.FdLineReader.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L229" target="_blank" rel="noopener" title="std.io.FdLineReader.new on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub fn std.io.FdLineReader.new(move fd: std.os.Fd, label: str, opts: std.io.Options) -> std.io.FdLineReader
```

Opens a linear reader taking ownership of `fd`. `label` names the stream in an I/O error that
carries no path.

<div class="ref-item" id="std-io-FdLineReader-next_line" data-of="std.io.FdLineReader"><a class="ref-name" href="#std-io-FdLineReader-next_line">std.io.FdLineReader.next_line</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L328" target="_blank" rel="noopener" title="std.io.FdLineReader.next_line on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub fn std.io.FdLineReader.next_line(mut r: std.io.FdLineReader) -> Option<str> needs { std.sys.Fs } fails { std.sys.IoError, std.Malformed, std.io.TooLong }
```

The next line as owned UTF-8 text, or `None` at end of input. Fails `Malformed` on invalid
UTF-8 (having already consumed that line) and `TooLong` past `opts.max_line_bytes`.

<div class="ref-item" id="std-io-FdLineReader-next_line_bytes" data-of="std.io.FdLineReader"><a class="ref-name" href="#std-io-FdLineReader-next_line_bytes">std.io.FdLineReader.next_line_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L339" target="_blank" rel="noopener" title="std.io.FdLineReader.next_line_bytes on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub fn std.io.FdLineReader.next_line_bytes(mut r: std.io.FdLineReader) -> Option<Vec<u8>> needs { std.sys.Fs } fails { std.sys.IoError, std.io.TooLong }
```

The next line as raw bytes with no UTF-8 check, or `None` at end of input.

<div class="ref-item" id="std-io-FdLineReader-try_next_line_bytes" data-of="std.io.FdLineReader"><a class="ref-name" href="#std-io-FdLineReader-try_next_line_bytes">std.io.FdLineReader.try_next_line_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L363" target="_blank" rel="noopener" title="std.io.FdLineReader.try_next_line_bytes on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub fn std.io.FdLineReader.try_next_line_bytes(mut r: std.io.FdLineReader) -> std.io.LineRead needs { std.sys.Fs } fails { std.sys.IoError, std.io.TooLong }
```

Reads the next line body as raw bytes from a descriptor that must already be non-blocking,
without polling, waiting, or consulting a clock. A read reporting `EAGAIN` returns `.NeedMore`
with every partial byte and the scan position retained for the next call; `EINTR` is retried
by the active [`std.sys.Fs`](std-sys.html#std-sys-Fs) layer. `.Eof` is reported once the stream ended and every line,
including a final unterminated one, was returned; later calls keep returning `.Eof`.

Ending follows [`std.io.FdLineReader.next_line_bytes`](std-io.html#std-io-FdLineReader-next_line_bytes): `\n` ends a line, one `\r` immediately
before `\n` is dropped, a mid-line `\r` stays, and at EOF a final line without `\n` is still
returned with one trailing `\r` dropped. Bytes after a returned line stay buffered, so
successive calls yield every complete line one read delivered before reading again. Scanning
resumes from the last scanned offset, so a line split across many reads is never rescanned
from the start. A body longer than `max_line_bytes` fails [`std.io.TooLong`](std-io.html#std-io-TooLong) and fails the
reader closed: its buffer is dropped and every later call fails `TooLong` without I/O. Other
read failures fail [`std.sys.IoError`](std-sys.html#std-sys-IoError) labelled with the reader's label.

</div>

<div class="ref-item" id="std-io-Options"><a class="ref-name" href="#std-io-Options">std.io.Options</a><a class="ref-of" href="#of-std-io-Options">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L26" target="_blank" rel="noopener" title="std.io.Options on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub struct std.io.Options { max_line_bytes: u64, buffer_bytes: u64 }
```

A reader's limits. `max_line_bytes` bounds one line's body, so a body of `max + 1` bytes fails
[`std.io.TooLong`](std-io.html#std-io-TooLong) while one of exactly `max` bytes reads whole; `buffer_bytes` is the bytes
pre-allocated, where `0` means [`std.io.DEFAULT_BUFFER_BYTES`](std-io.html#std-io-DEFAULT_BUFFER_BYTES).

<div class="ref-members" id="of-std-io-Options">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-io-Options-bounded" data-of="std.io.Options"><a class="ref-name" href="#std-io-Options-bounded">std.io.Options.bounded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L37" target="_blank" rel="noopener" title="std.io.Options.bounded on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub fn std.io.Options.bounded(max_line_bytes: u64) -> std.io.Options
```

The default buffer size, with one line's body bounded at `max_line_bytes`.

<div class="ref-item" id="std-io-Options-default" data-of="std.io.Options"><a class="ref-name" href="#std-io-Options-default">std.io.Options.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L32" target="_blank" rel="noopener" title="std.io.Options.default on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub fn std.io.Options.default() -> std.io.Options
```

The default limits: a 1 MiB line and 8 KiB reads.

</div>

<div class="ref-item" id="std-io-StdinLineReader"><a class="ref-name" href="#std-io-StdinLineReader">std.io.StdinLineReader</a><a class="ref-of" href="#of-std-io-StdinLineReader">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L378" target="_blank" rel="noopener" title="std.io.StdinLineReader on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub struct std.io.StdinLineReader
```

A bounded streaming line reader over standard input. Needs only [`std.sys.Stdio`](std-sys.html#std-sys-Stdio).

<div class="ref-members" id="of-std-io-StdinLineReader">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-io-StdinLineReader-line" data-of="std.io.StdinLineReader"><a class="ref-name" href="#std-io-StdinLineReader-line">std.io.StdinLineReader.line</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L388" target="_blank" rel="noopener" title="std.io.StdinLineReader.line on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub fn std.io.StdinLineReader.line(r: std.io.StdinLineReader) -> u64
```

The 1-based number of the line [`std.io.StdinLineReader.next_line`](std-io.html#std-io-StdinLineReader-next_line) returns next.

<div class="ref-item" id="std-io-StdinLineReader-new" data-of="std.io.StdinLineReader"><a class="ref-name" href="#std-io-StdinLineReader-new">std.io.StdinLineReader.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L383" target="_blank" rel="noopener" title="std.io.StdinLineReader.new on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub fn std.io.StdinLineReader.new(opts: std.io.Options) -> std.io.StdinLineReader
```

Opens a reader over the process's standard input.

<div class="ref-item" id="std-io-StdinLineReader-next_line" data-of="std.io.StdinLineReader"><a class="ref-name" href="#std-io-StdinLineReader-next_line">std.io.StdinLineReader.next_line</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L413" target="_blank" rel="noopener" title="std.io.StdinLineReader.next_line on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub fn std.io.StdinLineReader.next_line(mut r: std.io.StdinLineReader) -> Option<str> needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.io.TooLong }
```

The next line from standard input as owned UTF-8 text, or `None` at end of input.

<div class="ref-item" id="std-io-StdinLineReader-next_line_bytes" data-of="std.io.StdinLineReader"><a class="ref-name" href="#std-io-StdinLineReader-next_line_bytes">std.io.StdinLineReader.next_line_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L424" target="_blank" rel="noopener" title="std.io.StdinLineReader.next_line_bytes on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub fn std.io.StdinLineReader.next_line_bytes(mut r: std.io.StdinLineReader) -> Option<Vec<u8>> needs { std.sys.Stdio } fails { std.sys.IoError, std.io.TooLong }
```

The next line from standard input as raw bytes with no UTF-8 check, or `None` at end of input.

</div>

<div class="ref-item" id="std-io-StdoutWriter"><a class="ref-name" href="#std-io-StdoutWriter">std.io.StdoutWriter</a><a class="ref-of" href="#of-std-io-StdoutWriter">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L440" target="_blank" rel="noopener" title="std.io.StdoutWriter on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub struct std.io.StdoutWriter { buf: std.bytes.Bytes, .. }
```

Reusable 64 KiB buffered standard-output writer over `std.bytes.Bytes` and `std.sys.Stdio`.
Flushes automatically once buffered bytes reach `cap`; call [`std.io.StdoutWriter.finish`](std-io.html#std-io-StdoutWriter-finish) (or
[`std.io.StdoutWriter.flush`](std-io.html#std-io-StdoutWriter-flush)) before exit to drain any remaining bytes.

<div class="ref-members" id="of-std-io-StdoutWriter">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-io-StdoutWriter-finish" data-of="std.io.StdoutWriter"><a class="ref-name" href="#std-io-StdoutWriter-finish">std.io.StdoutWriter.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L514" target="_blank" rel="noopener" title="std.io.StdoutWriter.finish on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub fn std.io.StdoutWriter.finish(move w: std.io.StdoutWriter) needs { std.sys.Stdio } fails { std.sys.IoError }
```

Consumes `w` and flushes any remaining buffered bytes to standard output.

<div class="ref-item" id="std-io-StdoutWriter-flush" data-of="std.io.StdoutWriter"><a class="ref-name" href="#std-io-StdoutWriter-flush">std.io.StdoutWriter.flush</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L473" target="_blank" rel="noopener" title="std.io.StdoutWriter.flush on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub fn std.io.StdoutWriter.flush(mut w: std.io.StdoutWriter) needs { std.sys.Stdio } fails { std.sys.IoError }
```

Flushes buffered bytes to standard output. On failure, [`std.sys.SystemStdio`](std-sys.html#std-sys-SystemStdio)
keeps the unwritten suffix. If a Windows console stops between UTF-16 surrogates,
the next flush retries the whole scalar. Custom layers, including forwarding
layers, report only whole writes, so a failed write leaves the full buffer intact.

<div class="ref-item" id="std-io-StdoutWriter-is_empty" data-of="std.io.StdoutWriter"><a class="ref-name" href="#std-io-StdoutWriter-is_empty">std.io.StdoutWriter.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L460" target="_blank" rel="noopener" title="std.io.StdoutWriter.is_empty on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub fn std.io.StdoutWriter.is_empty(w: std.io.StdoutWriter) -> bool
```

Whether no buffered bytes remain unflushed.

<div class="ref-item" id="std-io-StdoutWriter-len" data-of="std.io.StdoutWriter"><a class="ref-name" href="#std-io-StdoutWriter-len">std.io.StdoutWriter.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L457" target="_blank" rel="noopener" title="std.io.StdoutWriter.len on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub fn std.io.StdoutWriter.len(w: std.io.StdoutWriter) -> u64
```

Number of buffered bytes not yet flushed to standard output.

<div class="ref-item" id="std-io-StdoutWriter-new" data-of="std.io.StdoutWriter"><a class="ref-name" href="#std-io-StdoutWriter-new">std.io.StdoutWriter.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L446" target="_blank" rel="noopener" title="std.io.StdoutWriter.new on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub fn std.io.StdoutWriter.new() -> std.io.StdoutWriter
```

Creates a `StdoutWriter` with the default 64 KiB flush threshold.

<div class="ref-item" id="std-io-StdoutWriter-with_capacity" data-of="std.io.StdoutWriter"><a class="ref-name" href="#std-io-StdoutWriter-with_capacity">std.io.StdoutWriter.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L452" target="_blank" rel="noopener" title="std.io.StdoutWriter.with_capacity on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub fn std.io.StdoutWriter.with_capacity(cap: u64) -> std.io.StdoutWriter
```

Creates a `StdoutWriter` that flushes once at least `cap` bytes are buffered (`0` writes each
non-empty chunk immediately).

<div class="ref-item" id="std-io-StdoutWriter-write_byte" data-of="std.io.StdoutWriter"><a class="ref-name" href="#std-io-StdoutWriter-write_byte">std.io.StdoutWriter.write_byte</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L499" target="_blank" rel="noopener" title="std.io.StdoutWriter.write_byte on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub fn std.io.StdoutWriter.write_byte(mut w: std.io.StdoutWriter, b: u8) needs { std.sys.Stdio } fails { std.sys.IoError }
```

Appends a single byte `b`, flushing when the buffer reaches its threshold.

<div class="ref-item" id="std-io-StdoutWriter-write_bytes" data-of="std.io.StdoutWriter"><a class="ref-name" href="#std-io-StdoutWriter-write_bytes">std.io.StdoutWriter.write_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L478" target="_blank" rel="noopener" title="std.io.StdoutWriter.write_bytes on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub fn std.io.StdoutWriter.write_bytes(mut w: std.io.StdoutWriter, bytes: [u8]) needs { std.sys.Stdio } fails { std.sys.IoError }
```

Appends `bytes`, flushing to standard output when the buffer reaches its threshold.

<div class="ref-item" id="std-io-StdoutWriter-write_str" data-of="std.io.StdoutWriter"><a class="ref-name" href="#std-io-StdoutWriter-write_str">std.io.StdoutWriter.write_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L494" target="_blank" rel="noopener" title="std.io.StdoutWriter.write_str on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub fn std.io.StdoutWriter.write_str(mut w: std.io.StdoutWriter, text: str) needs { std.sys.Stdio } fails { std.sys.IoError }
```

Appends UTF-8 `text`, flushing when the buffer reaches its threshold.

<div class="ref-item" id="std-io-StdoutWriter-write_with" data-of="std.io.StdoutWriter"><a class="ref-name" href="#std-io-StdoutWriter-write_with">std.io.StdoutWriter.write_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L508" target="_blank" rel="noopener" title="std.io.StdoutWriter.write_with on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub fn std.io.StdoutWriter.write_with(mut w: std.io.StdoutWriter, f: |mut std.bytes.Bytes|) needs { std.sys.Stdio } fails { std.sys.IoError }
```

Formats directly into the staging buffer (avoiding a scratch buffer or extra copy), then
flushes when buffered bytes reach `cap` (including `cap == 0`, emitting one whole write).

</div>

<div class="ref-item" id="std-io-TooLong"><a class="ref-name" href="#std-io-TooLong">std.io.TooLong</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L44" target="_blank" rel="noopener" title="std.io.TooLong on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub struct std.io.TooLong { max: u64 }
```

A line whose body holds more bytes than `max`. A reader that fails `TooLong` drops its buffer
and reports `TooLong { max }` on every subsequent call without performing further I/O.

<div class="ref-item" id="std-io-TransformStep"><a class="ref-name" href="#std-io-TransformStep">std.io.TransformStep</a><a class="ref-of" href="#of-std-io-TransformStep">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L71" target="_blank" rel="noopener" title="std.io.TransformStep on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub struct std.io.TransformStep { status: TransformStatus, read: u64, written: u64 }
```

Progress reported by one sans-I/O streaming transform step: `read` input bytes consumed from
the source slice and `written` output bytes produced into the destination slice before `status`.

<div class="ref-members" id="of-std-io-TransformStep">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-io-TransformStep-destination_too_small" data-of="std.io.TransformStep"><a class="ref-name" href="#std-io-TransformStep-destination_too_small">std.io.TransformStep.destination_too_small</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L85" target="_blank" rel="noopener" title="std.io.TransformStep.destination_too_small on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub fn std.io.TransformStep.destination_too_small(read: u64, written: u64) -> std.io.TransformStep
```

A paused transform step whose destination slice had insufficient room for the next output unit.

<div class="ref-item" id="std-io-TransformStep-done" data-of="std.io.TransformStep"><a class="ref-name" href="#std-io-TransformStep-done">std.io.TransformStep.done</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L79" target="_blank" rel="noopener" title="std.io.TransformStep.done on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub fn std.io.TransformStep.done(read: u64, written: u64) -> std.io.TransformStep
```

A completed transform step after consuming `read` bytes and writing `written` bytes.

<div class="ref-item" id="std-io-TransformStep-invalid_input" data-of="std.io.TransformStep"><a class="ref-name" href="#std-io-TransformStep-invalid_input">std.io.TransformStep.invalid_input</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L97" target="_blank" rel="noopener" title="std.io.TransformStep.invalid_input on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub fn std.io.TransformStep.invalid_input(read: u64, written: u64) -> std.io.TransformStep
```

A halted transform step stopped at invalid input byte `read` after emitting `written` bytes.

<div class="ref-item" id="std-io-TransformStep-is_done" data-of="std.io.TransformStep"><a class="ref-name" href="#std-io-TransformStep-is_done">std.io.TransformStep.is_done</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L103" target="_blank" rel="noopener" title="std.io.TransformStep.is_done on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub fn std.io.TransformStep.is_done(step: std.io.TransformStep) -> bool
```

Whether `step` completed cleanly with `std.io.TransformStatus.Done`.

<div class="ref-item" id="std-io-TransformStep-need_more_input" data-of="std.io.TransformStep"><a class="ref-name" href="#std-io-TransformStep-need_more_input">std.io.TransformStep.need_more_input</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L91" target="_blank" rel="noopener" title="std.io.TransformStep.need_more_input on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub fn std.io.TransformStep.need_more_input(read: u64, written: u64) -> std.io.TransformStep
```

A paused transform step whose trailing source bytes form an incomplete input sequence.

</div>


## Enums

<div class="ref-item" id="std-io-LineRead"><a class="ref-name" href="#std-io-LineRead">std.io.LineRead</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L52" target="_blank" rel="noopener" title="std.io.LineRead on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub enum std.io.LineRead { Line { bytes: std.Vec<u8> }, NeedMore, Eof }
```

Outcome of one non-blocking line read by [`std.io.FdLineReader.try_next_line_bytes`](std-io.html#std-io-FdLineReader-try_next_line_bytes): a complete
line body without its terminator (no UTF-8 check), `.NeedMore` when the non-blocking descriptor
has nothing ready right now with partial bytes kept for the next call, or `.Eof` at end of
input. Read failures and [`std.io.TooLong`](std-io.html#std-io-TooLong) fail the call instead of returning a variant.

<div class="ref-item" id="std-io-TransformStatus"><a class="ref-name" href="#std-io-TransformStatus">std.io.TransformStatus</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L61" target="_blank" rel="noopener" title="std.io.TransformStatus on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub enum std.io.TransformStatus { Done, DestinationTooSmall, NeedMoreInput, InvalidInput }
```

Outcome of one sans-I/O streaming slice-to-slice transform step (encode, decode, escape, or
transcode) without allocating or performing OS I/O.


## Constants

<div class="ref-item" id="std-io-DEFAULT_BUFFER_BYTES"><a class="ref-name" href="#std-io-DEFAULT_BUFFER_BYTES">std.io.DEFAULT_BUFFER_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L20" target="_blank" rel="noopener" title="std.io.DEFAULT_BUFFER_BYTES on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub const std.io.DEFAULT_BUFFER_BYTES: u64
```

The bytes a reader pre-allocates for its buffer unless [`std.io.Options`](std-io.html#std-io-Options) say otherwise: 8 KiB.

<div class="ref-item" id="std-io-DEFAULT_MAX_LINE_BYTES"><a class="ref-name" href="#std-io-DEFAULT_MAX_LINE_BYTES">std.io.DEFAULT_MAX_LINE_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L17" target="_blank" rel="noopener" title="std.io.DEFAULT_MAX_LINE_BYTES on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub const std.io.DEFAULT_MAX_LINE_BYTES: u64
```

The largest line body a reader accepts unless [`std.io.Options`](std-io.html#std-io-Options) say otherwise: 1 MiB, not
counting `\n` or the `\r` immediately before it.

<div class="ref-item" id="std-io-STDOUT_BUFFER_BYTES"><a class="ref-name" href="#std-io-STDOUT_BUFFER_BYTES">std.io.STDOUT_BUFFER_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood#L435" target="_blank" rel="noopener" title="std.io.STDOUT_BUFFER_BYTES on GitHub">std/io/lib.blood ↗</a></div>

```blood sig
pub const std.io.STDOUT_BUFFER_BYTES: u64
```

Default flush threshold for [`std.io.StdoutWriter`](std-io.html#std-io-StdoutWriter) (64 KiB: one typical `write(2)` and L1-friendly).


## Trait implementations

<p class="ref-impls"><code id="std-io-Eq_for_Options">std.Eq for std.io.Options</code> <code id="std-io-Eq_for_TooLong">std.Eq for std.io.TooLong</code> <code id="std-io-Eq_for_TransformStatus">std.Eq for std.io.TransformStatus</code> <code id="std-io-Eq_for_TransformStep">std.Eq for std.io.TransformStep</code> <code id="std-io-Show_for_TooLong">std.Show for std.io.TooLong</code> <code id="std-io-Show_for_TransformStatus">std.Show for std.io.TransformStatus</code> <code id="std-io-Show_for_TransformStep">std.Show for std.io.TransformStep</code></p>


## Files

| File | Items |
|---|---|
| [std/io/lib.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/io/lib.blood) | 40 |

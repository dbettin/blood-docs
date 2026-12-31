---
title: pty
description: Starts programs in a pseudo-terminal. 35 public items.
---

```sh
blood pkg add pty
```

This page has the README from [pkg/pty](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/pty) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Cross-platform pseudo-terminal package (`namespace pty`) for spawning interactive child processes
behind a structurally linear `Pty` handle.

## API

### Types

- `WinSize { rows, cols, xpixel = 0, ypixel = 0 }` — cell and optional pixel dimensions
  (`WinSize.new(rows, cols)`).
- `ProcessId` — sealed OS process ID (`ProcessId.raw(id) -> u32`).
- `WaitHandle` — borrowed platform-native handle: `PosixFd(i32)` (pollable for read readiness) or
  `WindowsPipe(u64)` (raw synchronous anonymous output pipe handle for `PeekNamedPipe`, NOT
  waitable with `WaitForSingleObject`; `.as_raw_fd()`, `.as_windows_handle()`). Never close directly.
- `Signal` — `Hangup`, `Interrupt`, `Quit`, `Terminate`, `Kill`. Mapped to real `<signal.h>`
  constants in `pty.c` on POSIX; on Windows ConPTY, `Interrupt` writes Ctrl-C (`0x03`), `Quit`
  writes `0x1C`, and `Hangup` / `Terminate` / `Kill` terminate the child's Job Object.
- `ExitStatus` — `Exited(u32)`, `Signaled(u32)`, or `Unknown` (`.is_success()`, `.code()`,
  `.signal()`). Avoids the POSIX `128 + sig` ambiguity so `exit 137` stays `Exited(137)`.
- `LineMode` — `CanonicalEcho`, `CanonicalNoEcho`, `RawEcho`, `RawNoEcho`, or `Unknown`.
  Combined `ICANON`/`ECHO` line-discipline state returned by `Pty.line_mode`, with
  `LineMode.is_password_prompt(m) -> bool` returning `true` only for `CanonicalNoEcho` (`ICANON`
  on, `ECHO` off — e.g. `sudo`, `ssh`, `read -s`), not raw TUIs or shell line editors
  (`RawNoEcho`).
- `EchoState` — `Enabled`, `Disabled`, or `Unknown`. Line-discipline echo state returned by
  `Pty.echo_state` (derived from `LineMode`).
- `EnvPolicy` - `Inherit`, `Overlay { set = [], unset = [] }` (`unset` drops inherited keys; `set` applies after, so `set` wins on overlap and later duplicate keys win), or
  `Clear(Vec<(str, str)>)` (empty baseline).
- `SpawnOptions { cwd = "", env = .Inherit, size = WinSize.new(24, 80), raw_win_args = .None }` —
  `SpawnOptions.new(size)`.
- `PtySys` — `shareable extern service` backed by `pty.c` (`blood_pty_*`) on Linux/macOS and direct
  `kernel32.dll` calls on Windows.

### `Pty` lifecycle

`Pty` carries a private `linear struct` guard, so every spawned handle must be consumed by
`Pty.close(move p)` or `Pty.kill_and_close(move p)`.

- `Pty.spawn(program, args, options) -> Pty needs { PtySys } fails { std.sys.IoError }` — spawns
  `program` (`argv[0] = program`) attached to a fresh PTY.
- `Pty.read_some(mut p, mut into) -> u64 needs { PtySys, std.os.Libc } fails { std.sys.IoError }` —
  appends one read into `into`, returning `0` and marking `is_eof` on EOF (including Linux `EIO`
  and Windows `ERROR_BROKEN_PIPE`).
- `Pty.read_within(mut p, mut into, timeout: std.time.Duration) -> u64` — waits at most `timeout`
  (non-positive durations poll once), failing `IoKind.TimedOut` without modifying `into`.
- `Pty.write_some(mut p, bytes) -> u64` — performs one write attempt, returning the exact byte count
  accepted (`0` when `bytes` is empty). On POSIX, retries `EINTR` and fails `IoKind.WouldBlock` when
  a non-blocking descriptor cannot accept bytes immediately. On Windows ConPTY, submits a single
  overlapped `WriteFile` of up to 64 KiB, drains unread output into the bounded 4 MiB buffer while
  pending, and cancels cleanly if not accepted within one poll slice — returning any bytes
  transferred or failing `IoKind.WouldBlock` (or `IoKind.BrokenPipe` if the child exited).
- `Pty.write_all(mut p, bytes)` — writes all bytes, retrying partial writes and `EINTR`. On Windows
  ConPTY, writes through an overlapped named input pipe in up to 64 KiB chunks while draining the
  256 KiB output pipe into a bounded 4 MiB internal buffer (0-alloc when empty), served first by
  `read_some`/`read_within`. If the 4 MiB buffer fills while more output is waiting and a write is
  still pending, the pending write is cancelled and drained (`CancelIoEx` + `GetOverlappedResult`)
  and the call fails `IoKind.WouldBlock` (or `IoKind.BrokenPipe` if the child exits while pending).
- `Pty.resize(p, size)` — updates dimensions (`TIOCSWINSZ` on POSIX, `ResizePseudoConsole` on
  Windows).
- `Pty.signal(mut p, sig)` — delivers `sig` without closing the PTY. Probes whether the child has
  already exited before signaling (caching its `ExitStatus` and failing `ESRCH` without signaling).
- `Pty.try_wait(mut p) -> Option<ExitStatus>` — non-blocking wait. Caches the first observed
  `ExitStatus` so repeated calls and final close never wait on or signal a recycled PID.
- `Pty.is_eof(p) -> bool` — whether a read has reached EOF.
- `Pty.line_mode(p) -> LineMode needs { PtySys }` — queries the slave line-discipline `ICANON` and
  `ECHO` flags via `tcgetattr` on Linux/macOS; returns `LineMode.Unknown` after EOF or child exit,
  on `tcgetattr` failure, on Windows ConPTY, and on Wasm.
- `Pty.echo_state(p) -> EchoState needs { PtySys }` — derived from `Pty.line_mode`; returns
  `Enabled` for `CanonicalEcho`/`RawEcho`, `Disabled` for `CanonicalNoEcho`/`RawNoEcho`, and
  `Unknown` whenever `Pty.line_mode` is `Unknown`.
- `Pty.wait_handle(p) -> WaitHandle` / `Pty.process_id(p) -> ProcessId`.
- `Pty.close(move p) -> ExitStatus` — graceful close with a 2,000 ms (`CLOSE_GRACE_MS`) grace wait
  before escalating to `SIGKILL` / `TerminateJobObject` (returns the cached status without touching
  the PID if already reaped via `try_wait` or `signal`). Drain output to EOF first if you want the
  child's normal exit code without racing `SIGHUP`. `CLOSE_GRACE_MS` is the pre-escalation grace
  wait, not a strict total wall-clock ceiling; **offload to a background worker whenever a UI event
  loop remains running** without calling `join`/`join_ok`, blocking `recv`, or exiting an enclosing
  task `scope` on the UI thread (single-window callers already exiting `main` may wait inline after
  closing their window to run the bounded teardown and reap the child when possible).
- `Pty.kill_and_close(move p) -> ExitStatus` — on POSIX, sends `SIGKILL` to the child session and
  leader before closing the master descriptor (so `SIGHUP` cannot win), closes the master descriptor
  so unread output cannot stall teardown on macOS, and reaps with a bounded 500 ms wait (returning
  `Unknown` if still unkillable). On Windows, terminates the Job Object before `ClosePseudoConsole`.
  Returns the cached status if already reaped. Not bound by a strict total wall-clock ceiling;
  **offload to a background worker whenever a UI event loop remains running** without calling
  `join`/`join_ok`, blocking `recv`, or exiting an enclosing task `scope` on the UI thread
  (single-window callers already exiting `main` may wait inline after closing their window to run
  the bounded teardown and reap the child when possible).

## Platform support

- **Linux & macOS:** `pty.c` (`posix_openpt` with `O_CLOEXEC`, `grantpt`, `unlockpt`, `ptsname_r`,
  `setsid`, `TIOCSCTTY`, `TIOCSWINSZ`, `FD_CLOEXEC` error pipe, session-wide signaling). Downstream
  packages opt in with `Dep { name: "pty", allow_ffi: true }` and wire `pty.PtySys` alongside
  `std.os.Libc`.
- **Windows:** pure-Blood ConPTY (`win_conpty.blood`) via `kernel32.dll` (overlapped
  `CreateNamedPipeW` 64 KiB input pipe, 256 KiB `CreatePipe` output pipe, `CreatePseudoConsole`,
  `PROC_THREAD_ATTRIBUTE_PSEUDOCONSOLE`, `CREATE_SUSPENDED` +
  `JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE` Job Object before `ResumeThread`). Explicit
  `lpApplicationName` resolution searches only effective `PATH` (never CWD), trying `name.exe`
  before bare `name` for extensionless commands, and rejects `.bat`/`.cmd` (including trailing
  dots/spaces and NTFS ADS). Output reads use `PeekNamedPipe` with a persistent 50 ms post-exit
  drain deadline (`GetTickCount64`); `close` drains output during the grace wait, terminates the
  Job Object before `ClosePseudoConsole`, and closes the output pipe right before
  `ClosePseudoConsole`.
- **Wasm:** unsupported; fails with `std.os.ENOSYS` (`IoKind.Other { code: std.os.ENOSYS }`).

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="pty-ProcessId"><a class="ref-name" href="#pty-ProcessId">pty.ProcessId</a><a class="ref-of" href="#of-pty-ProcessId">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pty/pty.blood#L26" target="_blank" rel="noopener" title="pty.ProcessId on GitHub">pkg/pty/pty.blood ↗</a></div>

```blood sig
pub struct pty.ProcessId
```

Sealed OS process identifier for a spawned PTY child.

<div class="ref-members" id="of-pty-ProcessId">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="pty-ProcessId-raw" data-of="pty.ProcessId"><a class="ref-name" href="#pty-ProcessId-raw">pty.ProcessId.raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pty/pty.blood#L31" target="_blank" rel="noopener" title="pty.ProcessId.raw on GitHub">pkg/pty/pty.blood ↗</a></div>

```blood sig
pub fn pty.ProcessId.raw(id: ProcessId) -> u32
```

Returns the underlying OS process ID.

</div>

<div class="ref-item" id="pty-Pty"><a class="ref-name" href="#pty-Pty">pty.Pty</a><a class="ref-of" href="#of-pty-Pty">15 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pty/pty.blood#L399" target="_blank" rel="noopener" title="pty.Pty on GitHub">pkg/pty/pty.blood ↗</a></div>

```blood sig
pub struct pty.Pty
```

Owned handle to a spawned child attached to a pseudo-terminal.
Consume via `Pty.close(move p)` or `Pty.kill_and_close(move p)`.

<div class="ref-members" id="of-pty-Pty">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="pty-Pty-close" data-of="pty.Pty"><a class="ref-name" href="#pty-Pty-close">pty.Pty.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pty/pty.blood#L1064" target="_blank" rel="noopener" title="pty.Pty.close on GitHub">pkg/pty/pty.blood ↗</a></div>

```blood sig
pub fn pty.Pty.close(move p: Pty) -> ExitStatus needs { PtySys, std.os.Libc }
```

Closes the PTY gracefully and returns the child's `ExitStatus`.

If the child was already reaped by `Pty.try_wait` (or `Pty.signal`), returns the cached status
without touching the OS PID (on Windows, still terminates any surviving Job Object descendants
and waits boundedly before `ClosePseudoConsole`). Otherwise:
- On POSIX, closes the master descriptor, waits briefly for hangup exit, sends `SIGHUP` to the
  child's session, and escalates to `SIGKILL` after `CLOSE_GRACE_MS` (2,000 ms) before reaping.
  Drain output to EOF first when you need the child's normal exit code without racing `SIGHUP`.
- On Windows, closes the input pipe, drains the output pipe while waiting up to `CLOSE_GRACE_MS`
  (2,000 ms) for the child to exit, calls `TerminateJobObject` plus a bounded wait if still
  alive (or to clear surviving descendants), closes the output pipe right before
  `ClosePseudoConsole`, and closes the Job Object and process handles.

`CLOSE_GRACE_MS` (2,000 ms) is the grace wait before `SIGKILL`/`TerminateJobObject` escalation,
**not** a strict total wall-clock ceiling (session enumeration, post-kill waits,
`ClosePseudoConsole`, or reaping can add extra time). Whenever a UI event loop remains running,
offload the `Pty` to a background worker (without calling `join`/`join_ok`, blocking `recv`, or
exiting an enclosing task `scope` on the UI thread, since those wait for completion and
`PoolTasks` may also run the work inline). Single-window callers already exiting `main` may wait
inline after closing their window to run the bounded teardown and reap the child when possible.

<div class="ref-item" id="pty-Pty-echo_state" data-of="pty.Pty"><a class="ref-name" href="#pty-Pty-echo_state">pty.Pty.echo_state</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pty/pty.blood#L939" target="_blank" rel="noopener" title="pty.Pty.echo_state on GitHub">pkg/pty/pty.blood ↗</a></div>

```blood sig
pub fn pty.Pty.echo_state(p: Pty) -> EchoState needs { PtySys }
```

Queries the current line-discipline echo state of `p`, derived from `Pty.line_mode`.

Returns `EchoState.Unknown` whenever `Pty.line_mode` returns `LineMode.Unknown` (after EOF or
child exit, on `tcgetattr` failure, on Windows ConPTY, or on Wasm).

<div class="ref-item" id="pty-Pty-is_eof" data-of="pty.Pty"><a class="ref-name" href="#pty-Pty-is_eof">pty.Pty.is_eof</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pty/pty.blood#L904" target="_blank" rel="noopener" title="pty.Pty.is_eof on GitHub">pkg/pty/pty.blood ↗</a></div>

```blood sig
pub fn pty.Pty.is_eof(p: Pty) -> bool
```

Returns `true` once `read_some` or `read_within` has observed end of file.

<div class="ref-item" id="pty-Pty-kill_and_close" data-of="pty.Pty"><a class="ref-name" href="#pty-Pty-kill_and_close">pty.Pty.kill_and_close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pty/pty.blood#L1086" target="_blank" rel="noopener" title="pty.Pty.kill_and_close on GitHub">pkg/pty/pty.blood ↗</a></div>

```blood sig
pub fn pty.Pty.kill_and_close(move p: Pty) -> ExitStatus needs { PtySys, std.os.Libc }
```

Force-terminates the child (if still running), closes the PTY, and returns its `ExitStatus`.

If already reaped by `Pty.try_wait` (or `Pty.signal`), returns the cached status without
touching the OS PID. On POSIX, sends `SIGKILL` to the child's session and leader before closing
the master descriptor (so `SIGHUP` cannot win), immediately closes the master descriptor (so
unread PTY output cannot stall termination on macOS), and then performs a bounded `FORCE_REAP_MS`
(500 ms) reap wait (returning `ExitStatus.Unknown` if still unkillable). On Windows, calls
`TerminateJobObject` and a bounded wait
on the process handle before closing pipes and calling `ClosePseudoConsole` (preserving the
child's exit status if it had already exited).

Skips `CLOSE_GRACE_MS` (2,000 ms), which is only `close`'s pre-escalation grace wait and not a
strict total wall-clock ceiling for either `close` or `kill_and_close` (post-kill waits,
`ClosePseudoConsole`, and OS reaping can still block). Whenever a UI event loop remains running,
offload the `Pty` to a background worker (without calling `join`/`join_ok`, blocking `recv`, or
exiting an enclosing task `scope` on the UI thread, since those wait for completion and
`PoolTasks` may also run the work inline). Single-window callers already exiting `main` may wait
inline after closing their window to run the bounded teardown and reap the child when possible.

<div class="ref-item" id="pty-Pty-line_mode" data-of="pty.Pty"><a class="ref-name" href="#pty-Pty-line_mode">pty.Pty.line_mode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pty/pty.blood#L913" target="_blank" rel="noopener" title="pty.Pty.line_mode on GitHub">pkg/pty/pty.blood ↗</a></div>

```blood sig
pub fn pty.Pty.line_mode(p: Pty) -> LineMode needs { PtySys }
```

Queries the current line-discipline canonical and echo mode of `p`.

On Linux and macOS, reads `ICANON` and `ECHO` from `c_lflag` via `tcgetattr` on the master
descriptor (reflecting the slave line discipline). Returns `LineMode.Unknown` once EOF or child
exit has been observed (since both kernels keep returning the last termios after the slave
closes), when `tcgetattr` fails (e.g. `EBADF`/`ENOTTY`/`EIO`), on Windows ConPTY (where
`h_in_w` is a pipe rather than a console handle), and on Wasm.

<div class="ref-item" id="pty-Pty-process_id" data-of="pty.Pty"><a class="ref-name" href="#pty-Pty-process_id">pty.Pty.process_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pty/pty.blood#L959" target="_blank" rel="noopener" title="pty.Pty.process_id on GitHub">pkg/pty/pty.blood ↗</a></div>

```blood sig
pub fn pty.Pty.process_id(p: Pty) -> ProcessId
```

Returns the sealed OS process ID of the spawned child.

<div class="ref-item" id="pty-Pty-read_some" data-of="pty.Pty"><a class="ref-name" href="#pty-Pty-read_some">pty.Pty.read_some</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pty/pty.blood#L655" target="_blank" rel="noopener" title="pty.Pty.read_some on GitHub">pkg/pty/pty.blood ↗</a></div>

```blood sig
pub fn pty.Pty.read_some(mut p: Pty, mut into: std.bytes.Bytes) -> u64 needs { PtySys, std.os.Libc } fails { std.sys.IoError }
```

Appends one read from the PTY into `into`, retrying `EINTR` and returning the byte count.
Returns `0` at end of file (including Linux's `EIO`, Windows' `ERROR_BROKEN_PIPE` /
`ERROR_PIPE_NOT_CONNECTED`, or on Windows after the child exits and a brief post-exit drain
flush finds no remaining bytes) and marks `Pty.is_eof` true. On Windows, buffered output
drained during earlier `write_all` calls is served first.

<div class="ref-item" id="pty-Pty-read_within" data-of="pty.Pty"><a class="ref-name" href="#pty-Pty-read_within">pty.Pty.read_within</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pty/pty.blood#L681" target="_blank" rel="noopener" title="pty.Pty.read_within on GitHub">pkg/pty/pty.blood ↗</a></div>

```blood sig
pub fn pty.Pty.read_within(mut p: Pty, mut into: std.bytes.Bytes, timeout: std.time.Duration) -> u64 needs { PtySys, std.os.Libc } fails { std.sys.IoError }
```

Like `Pty.read_some`, waiting at most `timeout` for readable bytes or hangup.
Non-positive durations poll once. Fails `IoKind.TimedOut` on timeout without modifying `into`;
returns `0` on EOF and marks `Pty.is_eof` true. On Windows, buffered output drained during
earlier `write_all` calls is served first, and the post-exit drain deadline persists across
repeated short or zero-timeout calls (returning `0` once elapsed before raising `TimedOut`).

<div class="ref-item" id="pty-Pty-resize" data-of="pty.Pty"><a class="ref-name" href="#pty-Pty-resize">pty.Pty.resize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pty/pty.blood#L802" target="_blank" rel="noopener" title="pty.Pty.resize on GitHub">pkg/pty/pty.blood ↗</a></div>

```blood sig
pub fn pty.Pty.resize(p: Pty, size: WinSize) needs { PtySys } fails { std.sys.IoError }
```

Updates the PTY window size (`TIOCSWINSZ` on POSIX, `ResizePseudoConsole` on Windows).

<div class="ref-item" id="pty-Pty-signal" data-of="pty.Pty"><a class="ref-name" href="#pty-Pty-signal">pty.Pty.signal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pty/pty.blood#L831" target="_blank" rel="noopener" title="pty.Pty.signal on GitHub">pkg/pty/pty.blood ↗</a></div>

```blood sig
pub fn pty.Pty.signal(mut p: Pty, sig: Signal) needs { PtySys } fails { std.sys.IoError }
```

Delivers `sig` to the running child without closing the PTY.

Probes whether the child has already terminated before signaling (caching the terminal
`ExitStatus` on `p` and failing `ESRCH` without signaling), ensuring an exited or recycled
OS PID is never signaled. On Windows, records `sig` so `ExitStatus` distinguishes
`Hangup`/`Interrupt`/`Quit`/`Terminate`/`Kill` (`1`/`2`/`3`/`15`/`9`).

<div class="ref-item" id="pty-Pty-spawn" data-of="pty.Pty"><a class="ref-name" href="#pty-Pty-spawn">pty.Pty.spawn</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pty/pty.blood#L579" target="_blank" rel="noopener" title="pty.Pty.spawn on GitHub">pkg/pty/pty.blood ↗</a></div>

```blood sig
pub fn pty.Pty.spawn(program: str, args: [str], options: SpawnOptions) -> Pty needs { PtySys } fails { std.sys.IoError }
```

Spawns `program` attached to a fresh pseudo-terminal configured by `options`.

`args` follow `argv[0]` (`program` itself becomes `argv[0]`). `options.cwd` sets the child's
working directory when non-empty; `""` inherits the caller's. `options.env` selects `Inherit`,
`Overlay` (removes `unset` keys, then applies `set`; `set` wins on overlap and later duplicate
keys win), or `Clear` (empty baseline plus supplied pairs).

On POSIX, the child leads a new session (`setsid`) with the slave terminal on descriptors 0, 1,
and 2 and `options.size` applied before `exec`. `EnvPolicy.Inherit` and `Overlay` read the
process environment (`environ` / `_NSGetEnviron`) and must not race a concurrent foreign
`setenv`; `EnvPolicy.Clear` skips reading it altogether and is safe from worker threads. On
Windows, the child starts suspended attached
to a ConPTY and a `JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE` Job Object before resuming. Fails
`IoKind.Other { code: std.os.ENOSYS }` on Wasm.

<div class="ref-item" id="pty-Pty-try_wait" data-of="pty.Pty"><a class="ref-name" href="#pty-Pty-try_wait">pty.Pty.try_wait</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pty/pty.blood#L871" target="_blank" rel="noopener" title="pty.Pty.try_wait on GitHub">pkg/pty/pty.blood ↗</a></div>

```blood sig
pub fn pty.Pty.try_wait(mut p: Pty) -> Option<ExitStatus> needs { PtySys }
```

Checks without blocking whether the child has exited.

The first observed `ExitStatus` is cached on `p` so repeated `try_wait` calls and the final
`close` / `kill_and_close` return the same status without ever waiting on or signaling a
recycled OS PID.

<div class="ref-item" id="pty-Pty-wait_handle" data-of="pty.Pty"><a class="ref-name" href="#pty-Pty-wait_handle">pty.Pty.wait_handle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pty/pty.blood#L951" target="_blank" rel="noopener" title="pty.Pty.wait_handle on GitHub">pkg/pty/pty.blood ↗</a></div>

```blood sig
pub fn pty.Pty.wait_handle(p: Pty) -> WaitHandle
```

Returns the borrowed platform-native handle (`PosixFd` on POSIX, pollable for read readiness;
`WindowsPipe` on Windows, a raw synchronous anonymous ConPTY output pipe handle for
`PeekNamedPipe`, NOT waitable with `WaitForSingleObject`). Remains owned by `p` until
`close` or `kill_and_close`.

<div class="ref-item" id="pty-Pty-write_all" data-of="pty.Pty"><a class="ref-name" href="#pty-Pty-write_all">pty.Pty.write_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pty/pty.blood#L773" target="_blank" rel="noopener" title="pty.Pty.write_all on GitHub">pkg/pty/pty.blood ↗</a></div>

```blood sig
pub fn pty.Pty.write_all(mut p: Pty, bytes: [u8]) needs { PtySys, std.os.Libc } fails { std.sys.IoError }
```

Writes every byte of `bytes` to the PTY input, retrying partial writes and `EINTR`.

On Windows ConPTY, writes use an overlapped named input pipe in up to 64 KiB chunks. While a
write is pending, unread bytes on the 256 KiB output pipe are drained into a bounded 4 MiB
internal buffer (zero-alloc when empty), served first by `read_some` and `read_within`. If
the internal buffer fills to 4 MiB while more output remains unreadable and the write is still
pending, the pending write is cancelled and drained via `CancelIoEx` + `GetOverlappedResult`
and the call fails with `IoKind.WouldBlock` (or `IoKind.BrokenPipe` if the child exits while
pending), preventing bidirectional deadlock without unbounded buffering.

<div class="ref-item" id="pty-Pty-write_some" data-of="pty.Pty"><a class="ref-name" href="#pty-Pty-write_some">pty.Pty.write_some</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pty/pty.blood#L747" target="_blank" rel="noopener" title="pty.Pty.write_some on GitHub">pkg/pty/pty.blood ↗</a></div>

```blood sig
pub fn pty.Pty.write_some(mut p: Pty, bytes: [u8]) -> u64 needs { PtySys, std.os.Libc } fails { std.sys.IoError }
```

Performs one write attempt of `bytes` to the PTY input, returning the exact byte count accepted
(`0` when `bytes` is empty).

On POSIX, retries `EINTR` and fails `IoKind.WouldBlock` when a non-blocking descriptor cannot
accept bytes immediately. On Windows ConPTY, submits a single overlapped `WriteFile` of up to
64 KiB, drains unread output into the bounded 4 MiB buffer while pending, and cancels cleanly
if the pipe cannot accept the chunk within one poll slice — returning any bytes transferred
before cancellation instead of discarding progress, or failing `IoKind.WouldBlock` (or
`IoKind.BrokenPipe` if the child exited) when zero bytes were accepted.

</div>

<div class="ref-item" id="pty-SpawnOptions"><a class="ref-name" href="#pty-SpawnOptions">pty.SpawnOptions</a><a class="ref-of" href="#of-pty-SpawnOptions">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pty/pty.blood#L164" target="_blank" rel="noopener" title="pty.SpawnOptions on GitHub">pkg/pty/pty.blood ↗</a></div>

```blood sig
pub struct pty.SpawnOptions { cwd: str, env: EnvPolicy, size: WinSize, raw_win_args: std.Option<str> }
```

Configuration for `Pty.spawn`.

- `cwd: str`: Child working directory when non-empty; `""` inherits the caller's.
- `env: EnvPolicy`: How the child's environment is constructed.
- `size: WinSize`: Initial pseudo-terminal dimensions applied before executing the child.
- `raw_win_args: std.Option<str>`: Optional raw Windows `CreateProcessW` argument tail appended verbatim after the quoted `program` name without MSVCRT `\"` escaping (matching `std.sys.Command.raw_win_args`).

<div class="ref-members" id="of-pty-SpawnOptions">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="pty-SpawnOptions-new" data-of="pty.SpawnOptions"><a class="ref-name" href="#pty-SpawnOptions-new">pty.SpawnOptions.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pty/pty.blood#L177" target="_blank" rel="noopener" title="pty.SpawnOptions.new on GitHub">pkg/pty/pty.blood ↗</a></div>

```blood sig
pub fn pty.SpawnOptions.new(size: WinSize) -> SpawnOptions
```

Creates `SpawnOptions` with inherited working directory and environment at `size`.

</div>

<div class="ref-item" id="pty-WinSize"><a class="ref-name" href="#pty-WinSize">pty.WinSize</a><a class="ref-of" href="#of-pty-WinSize">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pty/pty.blood#L12" target="_blank" rel="noopener" title="pty.WinSize on GitHub">pkg/pty/pty.blood ↗</a></div>

```blood sig
pub struct pty.WinSize { rows: u16, cols: u16, xpixel: u16, ypixel: u16 }
```

Terminal dimensions in character cells and optional pixel dimensions.

<div class="ref-members" id="of-pty-WinSize">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="pty-WinSize-new" data-of="pty.WinSize"><a class="ref-name" href="#pty-WinSize-new">pty.WinSize.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pty/pty.blood#L20" target="_blank" rel="noopener" title="pty.WinSize.new on GitHub">pkg/pty/pty.blood ↗</a></div>

```blood sig
pub fn pty.WinSize.new(rows: u16, cols: u16) -> WinSize
```

Creates a `WinSize` with the given character-cell dimensions and zero pixel dimensions.

</div>


## Enums

<div class="ref-item" id="pty-EchoState"><a class="ref-name" href="#pty-EchoState">pty.EchoState</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pty/pty.blood#L142" target="_blank" rel="noopener" title="pty.EchoState on GitHub">pkg/pty/pty.blood ↗</a></div>

```blood sig
pub enum pty.EchoState { Enabled, Disabled, Unknown }
```

Line-discipline echo state observed on a `Pty`, derived from `LineMode`.

- `Enabled`: Echo is enabled (`ECHO` set in the slave termios `c_lflag`).
- `Disabled`: Echo is disabled (`ECHO` clear, e.g. password prompt or raw mode).
- `Unknown`: Echo state cannot be determined (EOF/reaped, `tcgetattr` error, Windows ConPTY, or Wasm).

<div class="ref-item" id="pty-EnvPolicy"><a class="ref-name" href="#pty-EnvPolicy">pty.EnvPolicy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pty/pty.blood#L153" target="_blank" rel="noopener" title="pty.EnvPolicy on GitHub">pkg/pty/pty.blood ↗</a></div>

```blood sig
pub enum pty.EnvPolicy { Inherit, Overlay { set: std.Vec<(str, str)>, unset: std.Vec<str> }, Clear (std.Vec<(str, str)>) }
```

Environment construction policy for a spawned `Pty` child.

- `Inherit`: Inherit the parent process environment unchanged.
- `Overlay { set: std.Vec<(str, str)>, unset: std.Vec<str> }`: Inherit the parent environment, remove any keys listed in `unset`, and apply `set` `(key, value)` pairs (later duplicates win; when a key appears in both, `set` wins).
- `Clear (std.Vec<(str, str)>)`: Start from an empty environment containing only the supplied `(key, value)` pairs.

<div class="ref-item" id="pty-ExitStatus"><a class="ref-name" href="#pty-ExitStatus">pty.ExitStatus</a><a class="ref-of" href="#of-pty-ExitStatus">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pty/pty.blood#L85" target="_blank" rel="noopener" title="pty.ExitStatus on GitHub">pkg/pty/pty.blood ↗</a></div>

```blood sig
pub enum pty.ExitStatus { Exited (u32), Signaled (u32), Unknown }
```

Outcome of a terminated `Pty` child, distinguishing normal exit codes (e.g. `Exited(137)`)
from signal termination (e.g. `Signaled(9)`).

<div class="ref-members" id="of-pty-ExitStatus">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="pty-ExitStatus-code" data-of="pty.ExitStatus"><a class="ref-name" href="#pty-ExitStatus-code">pty.ExitStatus.code</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pty/pty.blood#L100" target="_blank" rel="noopener" title="pty.ExitStatus.code on GitHub">pkg/pty/pty.blood ↗</a></div>

```blood sig
pub fn pty.ExitStatus.code(s: ExitStatus) -> Option<u32>
```

Returns the exit code when the child exited normally, or `None` if signaled or unknown.

<div class="ref-item" id="pty-ExitStatus-is_success" data-of="pty.ExitStatus"><a class="ref-name" href="#pty-ExitStatus-is_success">pty.ExitStatus.is_success</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pty/pty.blood#L92" target="_blank" rel="noopener" title="pty.ExitStatus.is_success on GitHub">pkg/pty/pty.blood ↗</a></div>

```blood sig
pub fn pty.ExitStatus.is_success(s: ExitStatus) -> bool
```

Returns `true` strictly when the child exited normally with code `0`.

<div class="ref-item" id="pty-ExitStatus-signal" data-of="pty.ExitStatus"><a class="ref-name" href="#pty-ExitStatus-signal">pty.ExitStatus.signal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pty/pty.blood#L108" target="_blank" rel="noopener" title="pty.ExitStatus.signal on GitHub">pkg/pty/pty.blood ↗</a></div>

```blood sig
pub fn pty.ExitStatus.signal(s: ExitStatus) -> Option<u32>
```

Returns the terminating signal number when the child ended by signal, or `None` otherwise.

</div>

<div class="ref-item" id="pty-LineMode"><a class="ref-name" href="#pty-LineMode">pty.LineMode</a><a class="ref-of" href="#of-pty-LineMode">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pty/pty.blood#L121" target="_blank" rel="noopener" title="pty.LineMode on GitHub">pkg/pty/pty.blood ↗</a></div>

```blood sig
pub enum pty.LineMode { CanonicalEcho, CanonicalNoEcho, RawEcho, RawNoEcho, Unknown }
```

Line-discipline canonical and echo state observed on a `Pty`.

Pairing `ICANON` with `ECHO` distinguishes real password prompts (`CanonicalNoEcho`, e.g.
`sudo`, `ssh`, `read -s`) from interactive shell line editors and raw TUIs (`RawNoEcho`, e.g.
`zsh` ZLE, `bash` readline, `fish`, `vim`).

- `CanonicalEcho`: Canonical line buffering and echo are both enabled (`ICANON` and `ECHO` set).
- `CanonicalNoEcho`: Canonical line buffering is enabled and echo is disabled (`ICANON` set, `ECHO` clear).
- `RawEcho`: Non-canonical input with echo enabled (`ICANON` clear, `ECHO` set).
- `RawNoEcho`: Non-canonical input with echo disabled (`ICANON` and `ECHO` clear).
- `Unknown`: Line mode cannot be determined (EOF/reaped, `tcgetattr` error, Windows ConPTY, or Wasm).

<div class="ref-members" id="of-pty-LineMode">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="pty-LineMode-is_password_prompt" data-of="pty.LineMode"><a class="ref-name" href="#pty-LineMode-is_password_prompt">pty.LineMode.is_password_prompt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pty/pty.blood#L136" target="_blank" rel="noopener" title="pty.LineMode.is_password_prompt on GitHub">pkg/pty/pty.blood ↗</a></div>

```blood sig
pub fn pty.LineMode.is_password_prompt(m: LineMode) -> bool
```

Returns `true` strictly when the slave is in canonical no-echo mode (`ICANON` on, `ECHO` off),
matching conventional password prompts without flagging raw TUIs or shell line editors.

</div>

<div class="ref-item" id="pty-Signal"><a class="ref-name" href="#pty-Signal">pty.Signal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pty/pty.blood#L74" target="_blank" rel="noopener" title="pty.Signal on GitHub">pkg/pty/pty.blood ↗</a></div>

```blood sig
pub enum pty.Signal { Hangup, Interrupt, Quit, Terminate, Kill }
```

Portable termination or job-control signal delivered to a `Pty` child.

On POSIX, tags are translated to `<signal.h>` constants inside `pty.c` and delivered to the
child's session (its process group plus any remaining process groups still in its session).
On Windows (ConPTY), `Interrupt` writes Ctrl-C (`0x03`) to the pseudo-console input pipe,
`Quit` writes `0x1C`, and `Hangup`, `Terminate`, and `Kill` terminate the child's Job Object
(or process if unattached).

<div class="ref-item" id="pty-WaitHandle"><a class="ref-name" href="#pty-WaitHandle">pty.WaitHandle</a><a class="ref-of" href="#of-pty-WaitHandle">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pty/pty.blood#L43" target="_blank" rel="noopener" title="pty.WaitHandle on GitHub">pkg/pty/pty.blood ↗</a></div>

```blood sig
pub enum pty.WaitHandle { PosixFd (i32), WindowsPipe (u64) }
```

Platform-native handle borrowed from an open `Pty`; never close it directly.

- `PosixFd(i32)` is the POSIX PTY master descriptor and is pollable for read readiness
  (`poll`, `epoll`, `kqueue`).
- `WindowsPipe(u64)` is a raw synchronous anonymous ConPTY output pipe `HANDLE` suitable for
  non-blocking inspection with `PeekNamedPipe` — it is **NOT** waitable with
  `WaitForSingleObject` or IOCP.

- `PosixFd (i32)`: Pollable POSIX PTY master file descriptor for read readiness.
- `WindowsPipe (u64)`: Raw synchronous anonymous ConPTY output pipe `HANDLE` for `PeekNamedPipe` (NOT waitable with `WaitForSingleObject`).

<div class="ref-members" id="of-pty-WaitHandle">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="pty-WaitHandle-as_raw_fd" data-of="pty.WaitHandle"><a class="ref-name" href="#pty-WaitHandle-as_raw_fd">pty.WaitHandle.as_raw_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pty/pty.blood#L51" target="_blank" rel="noopener" title="pty.WaitHandle.as_raw_fd on GitHub">pkg/pty/pty.blood ↗</a></div>

```blood sig
pub fn pty.WaitHandle.as_raw_fd(h: WaitHandle) -> Option<i32>
```

Returns the POSIX master descriptor when this handle is `WaitHandle.PosixFd`.

<div class="ref-item" id="pty-WaitHandle-as_windows_handle" data-of="pty.WaitHandle"><a class="ref-name" href="#pty-WaitHandle-as_windows_handle">pty.WaitHandle.as_windows_handle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pty/pty.blood#L59" target="_blank" rel="noopener" title="pty.WaitHandle.as_windows_handle on GitHub">pkg/pty/pty.blood ↗</a></div>

```blood sig
pub fn pty.WaitHandle.as_windows_handle(h: WaitHandle) -> Option<u64>
```

Returns the Win32 `HANDLE` word when this handle is `WaitHandle.WindowsPipe`.

</div>


## Services

<div class="ref-item" id="pty-PtySys"><a class="ref-name" href="#pty-PtySys">pty.PtySys</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pty/pty.blood#L190" target="_blank" rel="noopener" title="pty.PtySys on GitHub">pkg/pty/pty.blood ↗</a></div>

```blood sig
pub shareable extern service pty.PtySys
```

Foreign operations backing `Pty`: `pty.c` on Linux/macOS and `kernel32.dll` ConPTY on Windows.
Wire `PtySys` (alongside `std.os.Libc` for I/O and closing) at the program root or test.
Marked `shareable` so `Pty.close`, `Pty.kill_and_close`, I/O, control, and `EnvPolicy.Clear`
spawns can run on `PoolTasks` worker threads: `pty.c` holds no mutable globals, uses
`ptsname_r`, private `DIR *` / `pgrp_set` storage, strictly async-signal-safe calls between
`fork` and `execve`, and on Darwin `sys_spawn` holds `std.sys.WatchedSpawn.hold()` across
`open_ptmx`/`pipe`/`set_cloexec`/`fork` (matching `std.sys.process_spawn`). On POSIX, `spawn`
with `EnvPolicy.Clear` never reads `environ`; `Inherit` and `Overlay` read `environ` and must
not race a concurrent foreign `setenv`.


## Trait implementations

<p class="ref-impls"><code id="pty-Default_for_WinSize">std.Default for pty.WinSize</code> <code id="pty-Eq_for_EchoState">std.Eq for pty.EchoState</code> <code id="pty-Eq_for_EnvPolicy">std.Eq for pty.EnvPolicy</code> <code id="pty-Eq_for_ExitStatus">std.Eq for pty.ExitStatus</code> <code id="pty-Eq_for_LineMode">std.Eq for pty.LineMode</code> <code id="pty-Eq_for_ProcessId">std.Eq for pty.ProcessId</code> <code id="pty-Eq_for_Signal">std.Eq for pty.Signal</code> <code id="pty-Eq_for_WaitHandle">std.Eq for pty.WaitHandle</code> <code id="pty-Eq_for_WinCancelOutcome">Eq for pty.WinCancelOutcome</code> <code id="pty-Eq_for_WinExitDrain">std.Eq for pty.WinExitDrain</code> <code id="pty-Eq_for_WinSize">std.Eq for pty.WinSize</code> <code id="pty-Hash_for_EchoState">std.Hash for pty.EchoState</code> <code id="pty-Hash_for_ExitStatus">std.Hash for pty.ExitStatus</code> <code id="pty-Hash_for_LineMode">std.Hash for pty.LineMode</code> <code id="pty-Hash_for_ProcessId">std.Hash for pty.ProcessId</code> <code id="pty-Hash_for_Signal">std.Hash for pty.Signal</code> <code id="pty-Hash_for_WaitHandle">std.Hash for pty.WaitHandle</code> <code id="pty-Hash_for_WinSize">std.Hash for pty.WinSize</code> <code id="pty-Show_for_EchoState">std.Show for pty.EchoState</code> <code id="pty-Show_for_EnvPolicy">std.Show for pty.EnvPolicy</code> <code id="pty-Show_for_ExitStatus">std.Show for pty.ExitStatus</code> <code id="pty-Show_for_LineMode">std.Show for pty.LineMode</code> <code id="pty-Show_for_ProcessId">std.Show for pty.ProcessId</code> <code id="pty-Show_for_Signal">std.Show for pty.Signal</code> <code id="pty-Show_for_WaitHandle">std.Show for pty.WaitHandle</code> <code id="pty-Show_for_WinCancelOutcome">Show for pty.WinCancelOutcome</code> <code id="pty-Show_for_WinExitDrain">std.Show for pty.WinExitDrain</code> <code id="pty-Show_for_WinSize">std.Show for pty.WinSize</code></p>


## Files

| File | Items |
|---|---|
| [pkg/pty/pty.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pty/pty.blood) | 35 |
| [pkg/pty/win_conpty.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pty/win_conpty.blood) | 0 |

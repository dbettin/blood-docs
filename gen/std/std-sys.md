---
title: std/sys
description: The services programs use to reach the outside world: files, stdio, environment, clock, network, processes. 1186 public items, generated from blood's own signatures and doc comments.
---

Generated with `blood map --sig --docs` from blood 0.0.19. Parameters borrow unless the signature says `mut` or `move`. Look one up offline with `blood show --docs NAME`.

| File | Items |
|---|---|
| [std/sys.blood](#std-sys-blood) | 28 |
| [std/sys/advise.blood](#std-sys-advise-blood) | 3 |
| [std/sys/caps.blood](#std-sys-caps-blood) | 16 |
| [std/sys/clotmon.blood](#std-sys-clotmon-blood) | 45 |
| [std/sys/color.blood](#std-sys-color-blood) | 3 |
| [std/sys/darwin_tls_roots.blood](#std-sys-darwin-tls-roots-blood) | 0 |
| [std/sys/dns.blood](#std-sys-dns-blood) | 35 |
| [std/sys/env.blood](#std-sys-env-blood) | 36 |
| [std/sys/fs.blood](#std-sys-fs-blood) | 57 |
| [std/sys/fs/os.blood](#std-sys-fs-os-blood) | 73 |
| [std/sys/fs/stat.blood](#std-sys-fs-stat-blood) | 39 |
| [std/sys/fs/tree.blood](#std-sys-fs-tree-blood) | 22 |
| [std/sys/host.blood](#std-sys-host-blood) | 26 |
| [std/sys/host/dirs.blood](#std-sys-host-dirs-blood) | 11 |
| [std/sys/ip.blood](#std-sys-ip-blood) | 24 |
| [std/sys/net.blood](#std-sys-net-blood) | 12 |
| [std/sys/pal/watch.blood](#std-sys-pal-watch-blood) | 24 |
| [std/sys/pal/watch/darwin.blood](#std-sys-pal-watch-darwin-blood) | 34 |
| [std/sys/pal/watch/linux_guard.blood](#std-sys-pal-watch-linux-guard-blood) | 12 |
| [std/sys/pal/watch/linux.blood](#std-sys-pal-watch-linux-blood) | 8 |
| [std/sys/pal/watch/windows.blood](#std-sys-pal-watch-windows-blood) | 14 |
| [std/sys/pal/win/fs.blood](#std-sys-pal-win-fs-blood) | 17 |
| [std/sys/pal/win/fs/convert.blood](#std-sys-pal-win-fs-convert-blood) | 17 |
| [std/sys/pal/win/fs/dir.blood](#std-sys-pal-win-fs-dir-blood) | 6 |
| [std/sys/pal/win/fs/io.blood](#std-sys-pal-win-fs-io-blood) | 9 |
| [std/sys/pal/win/fs/meta.blood](#std-sys-pal-win-fs-meta-blood) | 7 |
| [std/sys/pal/win/fs/mutate.blood](#std-sys-pal-win-fs-mutate-blood) | 6 |
| [std/sys/pal/win/fs/open.blood](#std-sys-pal-win-fs-open-blood) | 2 |
| [std/sys/pal/win/fs/paths.blood](#std-sys-pal-win-fs-paths-blood) | 7 |
| [std/sys/pal/win/host.blood](#std-sys-pal-win-host-blood) | 26 |
| [std/sys/pal/win/host/console_read.blood](#std-sys-pal-win-host-console-read-blood) | 2 |
| [std/sys/pal/win/kernel.blood](#std-sys-pal-win-kernel-blood) | 15 |
| [std/sys/pal/win/net.blood](#std-sys-pal-win-net-blood) | 34 |
| [std/sys/pal/win/net/connect_dns.blood](#std-sys-pal-win-net-connect-dns-blood) | 6 |
| [std/sys/pal/win/net/datagram.blood](#std-sys-pal-win-net-datagram-blood) | 6 |
| [std/sys/pal/win/net/waker.blood](#std-sys-pal-win-net-waker-blood) | 8 |
| [std/sys/pal/win/paths.blood](#std-sys-pal-win-paths-blood) | 16 |
| [std/sys/pal/win/poll.blood](#std-sys-pal-win-poll-blood) | 6 |
| [std/sys/pal/win/signals.blood](#std-sys-pal-win-signals-blood) | 10 |
| [std/sys/pal/win/tls_roots.blood](#std-sys-pal-win-tls-roots-blood) | 1 |
| [std/sys/poll.blood](#std-sys-poll-blood) | 49 |
| [std/sys/poll/backend.blood](#std-sys-poll-backend-blood) | 12 |
| [std/sys/poll/test_layer.blood](#std-sys-poll-test-layer-blood) | 12 |
| [std/sys/process.blood](#std-sys-process-blood) | 68 |
| [std/sys/process/capture.blood](#std-sys-process-capture-blood) | 26 |
| [std/sys/process/capture/drain.blood](#std-sys-process-capture-drain-blood) | 4 |
| [std/sys/process/capture/pipe_io.blood](#std-sys-process-capture-pipe-io-blood) | 6 |
| [std/sys/process/capture/read_pipe.blood](#std-sys-process-capture-read-pipe-blood) | 6 |
| [std/sys/process/spawn.blood](#std-sys-process-spawn-blood) | 4 |
| [std/sys/read_pipe.blood](#std-sys-read-pipe-blood) | 3 |
| [std/sys/sh.blood](#std-sys-sh-blood) | 8 |
| [std/sys/shared_map.blood](#std-sys-shared-map-blood) | 10 |
| [std/sys/shared_rw_map.blood](#std-sys-shared-rw-map-blood) | 24 |
| [std/sys/signals.blood](#std-sys-signals-blood) | 14 |
| [std/sys/signals/sigpipe.blood](#std-sys-signals-sigpipe-blood) | 3 |
| [std/sys/signals/test_layer.blood](#std-sys-signals-test-layer-blood) | 5 |
| [std/sys/socket_addr.blood](#std-sys-socket-addr-blood) | 21 |
| [std/sys/swep.blood](#std-sys-swep-blood) | 34 |
| [std/sys/telemetry.blood](#std-sys-telemetry-blood) | 40 |
| [std/sys/timer_heap.blood](#std-sys-timer-heap-blood) | 16 |
| [std/sys/tls_roots.blood](#std-sys-tls-roots-blood) | 3 |
| [std/sys/unix.blood](#std-sys-unix-blood) | 2 |
| [std/sys/uring.blood](#std-sys-uring-blood) | 37 |
| [std/sys/width_ctl.blood](#std-sys-width-ctl-blood) | 44 |
| [std/sys/win_process/argv_env.blood](#std-sys-win-process-argv-env-blood) | 12 |

## std/sys.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="std-sys-Clock"><a class="ref-name" href="#std-sys-Clock">std.sys.Clock</a></div>

```blood sig
pub shareable service std.sys.Clock default std.sys.Clock.Live
```

The program's time: a monotonic clock, wall-clock UTC, the local time zone, and pausing.

<div class="ref-item" id="std-sys-Process"><a class="ref-name" href="#std-sys-Process">std.sys.Process</a></div>

```blood sig
pub shareable service std.sys.Process default std.sys.SystemProcess
```

<div class="ref-item" id="std-sys-SleepSys"><a class="ref-name" href="#std-sys-SleepSys">std.sys.SleepSys</a></div>

```blood sig
pub shareable extern service std.sys.SleepSys
```

The C call `std.sys.Clock.Live.sleep` makes: `usleep` (a `useconds_t`, so std asks for at most half a second at a time), `0` or `-1` with `errno` set.

<p class="ref-kind">Layers</p>

<div class="ref-item" id="std-sys-Clock-Live"><a class="ref-name" href="#std-sys-Clock-Live">std.sys.Clock.Live</a></div>

```blood sig
pub layer std.sys.Clock.Live: std.sys.Clock
```

The machine's clocks, on every backend but Metal.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sys-Command"><a class="ref-name" href="#std-sys-Command">std.sys.Command</a></div>

```blood sig
pub struct std.sys.Command
```

A child process to run (`std.sys.Process.run`): `program`, its `args` (not including `program`), its working directory `cwd` (the current directory when empty), where its `stdout` and `stderr` go (`Stream.Capture` from `std.sys.command`), and its run budget `timeout_ns`: a child still running past it is killed and the run fails `IoError` (`TimedOut`, naming `program`), losing the output it wrote so far.

<div class="ref-item" id="std-sys-CTm"><a class="ref-name" href="#std-sys-CTm">std.sys.CTm</a></div>

```blood sig
pub struct std.sys.CTm
```

`struct tm` as `localtime_r` fills it, kept as words: nine `int`s, then `tm_gmtoff` at byte 40 (word 5) and `tm_zone` at byte 48 on arm64 macOS and x86_64 Linux alike.

<div class="ref-item" id="std-sys-IoError"><a class="ref-name" href="#std-sys-IoError">std.sys.IoError</a></div>

```blood sig
pub struct std.sys.IoError
```

A failed file or process operation: why it failed, and the path or program it named.

<div class="ref-item" id="std-sys-NativeSpawnToken"><a class="ref-name" href="#std-sys-NativeSpawnToken">std.sys.NativeSpawnToken</a></div>

```blood sig
pub struct std.sys.NativeSpawnToken
```

Sealed, non-copyable, thread-pinned token minted by [`std.sys.SystemProcess`](std-sys.html#std-sys-SystemProcess) to authorize native OS process spawning and signal-disposition changes in standalone `std.sys` helpers.

<div class="ref-item" id="std-sys-Nonzero"><a class="ref-name" href="#std-sys-Nonzero">std.sys.Nonzero</a></div>

```blood sig
pub struct std.sys.Nonzero
```

A child that ran and did not exit zero (`std.sys.Process.run`): how it ended and everything it said, so the failure keeps the child's whole answer.

<div class="ref-item" id="std-sys-Output"><a class="ref-name" href="#std-sys-Output">std.sys.Output</a></div>

```blood sig
pub struct std.sys.Output
```

What a finished child process produced (`std.sys.Process.run`); a stream not sent to `Stream.Capture` reads `""`.

<div class="ref-item" id="std-sys-RawCommand"><a class="ref-name" href="#std-sys-RawCommand">std.sys.RawCommand</a></div>

```blood sig
pub struct std.sys.RawCommand
```

A command whose words are the OS bytes they are: `argv[0]` names the program, the rest are its arguments, and `cwd` is the directory it runs in (empty keeps the caller's own).

<div class="ref-item" id="std-sys-SpawnOptions"><a class="ref-name" href="#std-sys-SpawnOptions">std.sys.SpawnOptions</a></div>

```blood sig
pub struct std.sys.SpawnOptions
```

Options for streaming and inherited-stream child launches (`spawn_io`, `spawn_stdin_raw`, `spawn_stdout_raw`, `run_raw_inherit`).

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-sys-Exit"><a class="ref-name" href="#std-sys-Exit">std.sys.Exit</a></div>

```blood sig
pub enum std.sys.Exit
```

How a child process ended: the code it exited with, the signal that killed it, or `Unknown` for the states `waitpid` reports and neither names.

<div class="ref-item" id="std-sys-IoKind"><a class="ref-name" href="#std-sys-IoKind">std.sys.IoKind</a></div>

```blood sig
pub enum std.sys.IoKind
```

Why a file, pipe, socket, or process operation failed.

<div class="ref-item" id="std-sys-StdinMode"><a class="ref-name" href="#std-sys-StdinMode">std.sys.StdinMode</a></div>

```blood sig
pub enum std.sys.StdinMode
```

Where a child's stdin comes from: inherited from the caller (`Inherit`), connected to the host null device (`Null`), or fed through a pipe the caller owns (`Pipe`).

<div class="ref-item" id="std-sys-Stream"><a class="ref-name" href="#std-sys-Stream">std.sys.Stream</a></div>

```blood sig
pub enum std.sys.Stream
```

Where a child's stdout or stderr goes: kept in `Output` (`Capture`), dropped (`Null`), written to the file at `path` (`File`), relative to the caller's directory rather than `cwd`, or inherited from the caller (`Inherit`).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-allows_native_spawn"><a class="ref-name" href="#std-sys-allows_native_spawn">std.sys.allows_native_spawn</a></div>

```blood sig
pub fn std.sys.allows_native_spawn() -> bool needs { std.sys.Process }
```

Reports whether the active [`std.sys.Process`](std-sys.html#std-sys-Process) layer authorizes native OS process spawning.

<div class="ref-item" id="std-sys-arg"><a class="ref-name" href="#std-sys-arg">std.sys.arg</a></div>

```blood sig
pub fn std.sys.arg(mut cmd: std.sys.Command, a: str)
```

<div class="ref-item" id="std-sys-command"><a class="ref-name" href="#std-sys-command">std.sys.command</a></div>

```blood sig
pub fn std.sys.command(program: str) -> std.sys.Command
```

A `Command` for `program` with no arguments and the current working directory.

<div class="ref-item" id="std-sys-Command-win_shell"><a class="ref-name" href="#std-sys-Command-win_shell">std.sys.Command.win_shell</a></div>

```blood sig
pub fn std.sys.Command.win_shell(comspec: str, raw: str) -> std.sys.Command
```

Builds a Windows `cmd.exe` shell command (`"<comspec>" /d /s /c "<raw>"`) whose command string is passed verbatim inside `/s`'s outer quotes without MSVCRT `\"` escaping, while keeping `args` populated as `["/d", "/s", "/c", raw]` for inspection and test fakes.

<div class="ref-item" id="std-sys-in_dir"><a class="ref-name" href="#std-sys-in_dir">std.sys.in_dir</a></div>

```blood sig
pub fn std.sys.in_dir(mut cmd: std.sys.Command, cwd: str)
```

<div class="ref-item" id="std-sys-io"><a class="ref-name" href="#std-sys-io">std.sys.io</a></div>

```blood sig
pub fn std.sys.io(kind: std.sys.IoKind, path: str) -> std.sys.IoError
```

The `IoError` for `kind` at `path`: the one way a caller builds an io failure by name.

<div class="ref-item" id="std-sys-io_of"><a class="ref-name" href="#std-sys-io_of">std.sys.io_of</a></div>

```blood sig
pub fn std.sys.io_of(code: i32, path: str) -> std.sys.IoError
```

The `IoError` for `code`, the `errno` a host call failed with, at `path`: the same builder from the number the host reported.

<div class="ref-item" id="std-sys-IoKind-message"><a class="ref-name" href="#std-sys-IoKind-message">std.sys.IoKind.message</a></div>

```blood sig
pub fn std.sys.IoKind.message(kind: std.sys.IoKind) -> str
```

The OS text for `kind` (`No such file or directory`), the one human message every formatter reads.

<div class="ref-item" id="std-sys-RawCommand-in_dir"><a class="ref-name" href="#std-sys-RawCommand-in_dir">std.sys.RawCommand.in_dir</a></div>

```blood sig
pub fn std.sys.RawCommand.in_dir(mut cmd: std.sys.RawCommand, cwd: str)
```

Sets `cmd`'s own working directory: the process-wide one this run was started in is untouched.

<div class="ref-item" id="std-sys-RawCommand-new"><a class="ref-name" href="#std-sys-RawCommand-new">std.sys.RawCommand.new</a></div>

```blood sig
pub fn std.sys.RawCommand.new(move argv: std.Vec<std.bytes.Bytes>) -> std.sys.RawCommand
```

A `RawCommand` for `argv` with the current working directory.

<div class="ref-item" id="std-sys-sleep_step_us"><a class="ref-name" href="#std-sys-sleep_step_us">std.sys.sleep_step_us</a></div>

```blood sig
pub fn std.sys.sleep_step_us(ns: u64, elapsed: u64) -> i32
```

Next bounded usleep request after a wake, using elapsed time rather than assuming the previous request completed.

<div class="ref-item" id="std-sys-timeout"><a class="ref-name" href="#std-sys-timeout">std.sys.timeout</a></div>

```blood sig
pub fn std.sys.timeout(mut cmd: std.sys.Command, ns: u64)
```

Sets `cmd`'s run budget: a child still running past `ns` nanoseconds is killed and the run fails `IoError` (`TimedOut`).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Show for std.sys.Exit</code> <code>std.Show for std.sys.IoError</code> <code>std.Show for std.sys.IoKind</code> <code>std.Eq for std.sys.Command</code> <code>std.Eq for std.sys.Exit</code> <code>std.Eq for std.sys.IoError</code> <code>std.Eq for std.sys.IoKind</code> <code>std.Eq for std.sys.Nonzero</code> <code>std.Eq for std.sys.Output</code> <code>std.Eq for std.sys.SpawnOptions</code> <code>std.Eq for std.sys.StdinMode</code> <code>std.Eq for std.sys.Stream</code> <code>std.Show for std.sys.Output</code></p>


## std/sys/advise.blood

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-sys-FileAdvice"><a class="ref-name" href="#std-sys-FileAdvice">std.sys.FileAdvice</a></div>

```blood sig
pub enum std.sys.FileAdvice
```

Cache-usage hint for a file range.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-advise_file"><a class="ref-name" href="#std-sys-advise_file">std.sys.advise_file</a></div>

```blood sig
pub fn std.sys.advise_file(fd: std.os.BorrowedFd, offset: u64, len: u64, advice: std.sys.FileAdvice) needs { std.sys.Fs } fails { std.sys.IoError }
```

Hints the kernel about expected access to `[offset, offset + len)` of borrowed descriptor `fd` (`len == 0` means to end of file on Linux).

<div class="ref-item" id="std-sys-set_file_nocache"><a class="ref-name" href="#std-sys-set_file_nocache">std.sys.set_file_nocache</a></div>

```blood sig
pub fn std.sys.set_file_nocache(fd: std.os.BorrowedFd, enabled: bool) needs { std.sys.Fs } fails { std.sys.IoError }
```

Enables or disables page-cache bypass for borrowed descriptor `fd` (`fcntl(F_NOCACHE)`) on macOS.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>Eq for std.sys.FileAdvice</code> <code>Show for std.sys.FileAdvice</code></p>


## std/sys/caps.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="std-sys-Caps"><a class="ref-name" href="#std-sys-Caps">std.sys.Caps</a></div>

```blood sig
pub service std.sys.Caps default std.sys.Caps.Live
```

Capability service for probing optional OS/kernel features.

<p class="ref-kind">Layers</p>

<div class="ref-item" id="std-sys-Caps-Denied"><a class="ref-name" href="#std-sys-Caps-Denied">std.sys.Caps.Denied</a></div>

```blood sig
pub layer std.sys.Caps.Denied: std.sys.Caps
```

Test layer returning `Denied` for every capability (forces seccomp/policy-denied fallback paths).

<div class="ref-item" id="std-sys-Caps-Empty"><a class="ref-name" href="#std-sys-Caps-Empty">std.sys.Caps.Empty</a></div>

```blood sig
pub layer std.sys.Caps.Empty: std.sys.Caps
```

Test layer returning `No` for every capability (forces unavailable fallback paths).

<div class="ref-item" id="std-sys-Caps-Live"><a class="ref-name" href="#std-sys-Caps-Live">std.sys.Caps.Live</a></div>

```blood sig
pub layer std.sys.Caps.Live: std.sys.Caps needs { std.os.Libc }
```

Live host probe layer.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sys-CapSnapshot"><a class="ref-name" href="#std-sys-CapSnapshot">std.sys.CapSnapshot</a></div>

```blood sig
pub struct std.sys.CapSnapshot
```

Compact 8-byte snapshot of all [`std.sys.Cap`](std-sys.html#std-sys-Cap) states (2 bits per capability: `0=no`, `1=yes`, `2=denied`).

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-sys-Cap"><a class="ref-name" href="#std-sys-Cap">std.sys.Cap</a></div>

```blood sig
pub enum std.sys.Cap
```

Optional platform capabilities with a live runtime probe (or OS-floor presence).

<div class="ref-item" id="std-sys-CapState"><a class="ref-name" href="#std-sys-CapState">std.sys.CapState</a></div>

```blood sig
pub enum std.sys.CapState
```

Result of probing one optional OS/kernel capability.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-cap_all"><a class="ref-name" href="#std-sys-cap_all">std.sys.cap_all</a></div>

```blood sig
pub fn std.sys.cap_all() -> [std.sys.Cap; 9]
```

All capability variants in canonical index order.

<div class="ref-item" id="std-sys-Cap-fallback"><a class="ref-name" href="#std-sys-Cap-fallback">std.sys.Cap.fallback</a></div>

```blood sig
pub fn std.sys.Cap.fallback(c: std.sys.Cap) -> str
```

Documented fallback when `c` is `No` or `Denied`.

<div class="ref-item" id="std-sys-Cap-name"><a class="ref-name" href="#std-sys-Cap-name">std.sys.Cap.name</a></div>

```blood sig
pub fn std.sys.Cap.name(c: std.sys.Cap) -> str
```

Stable short key used by [`std.sys.CapSnapshot.format`](std-sys.html#std-sys-CapSnapshot-format).

<div class="ref-item" id="std-sys-caps_snapshot"><a class="ref-name" href="#std-sys-caps_snapshot">std.sys.caps_snapshot</a></div>

```blood sig
pub fn std.sys.caps_snapshot() -> std.sys.CapSnapshot needs { std.sys.Caps }
```

Probes every capability in [`std.sys.cap_all`](std-sys.html#std-sys-cap_all) once and returns a compact [`std.sys.CapSnapshot`](std-sys.html#std-sys-CapSnapshot).

<div class="ref-item" id="std-sys-CapSnapshot-all_denied"><a class="ref-name" href="#std-sys-CapSnapshot-all_denied">std.sys.CapSnapshot.all_denied</a></div>

```blood sig
pub fn std.sys.CapSnapshot.all_denied() -> std.sys.CapSnapshot
```

Snapshot with every capability set to `Denied`.

<div class="ref-item" id="std-sys-CapSnapshot-all_no"><a class="ref-name" href="#std-sys-CapSnapshot-all_no">std.sys.CapSnapshot.all_no</a></div>

```blood sig
pub fn std.sys.CapSnapshot.all_no() -> std.sys.CapSnapshot
```

Snapshot with every capability set to `No`.

<div class="ref-item" id="std-sys-CapSnapshot-format"><a class="ref-name" href="#std-sys-CapSnapshot-format">std.sys.CapSnapshot.format</a></div>

```blood sig
pub fn std.sys.CapSnapshot.format(s: std.sys.CapSnapshot) -> str
```

Formats every capability as one space-separated `name=yes|no|denied` line for diagnostics and CI.

<div class="ref-item" id="std-sys-CapSnapshot-get"><a class="ref-name" href="#std-sys-CapSnapshot-get">std.sys.CapSnapshot.get</a></div>

```blood sig
pub fn std.sys.CapSnapshot.get(s: std.sys.CapSnapshot, c: std.sys.Cap) -> std.sys.CapState
```

Reads `c`'s state from `s`.

<div class="ref-item" id="std-sys-CapSnapshot-set"><a class="ref-name" href="#std-sys-CapSnapshot-set">std.sys.CapSnapshot.set</a></div>

```blood sig
pub fn std.sys.CapSnapshot.set(mut s: std.sys.CapSnapshot, c: std.sys.Cap, st: std.sys.CapState)
```

Sets `c`'s state in `s`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>Eq for std.sys.Cap</code> <code>Eq for std.sys.CapSnapshot</code> <code>Eq for std.sys.CapState</code> <code>Show for std.sys.Cap</code> <code>Show for std.sys.CapState</code></p>


## std/sys/clotmon.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-rt-ClotmonConfig"><a class="ref-name" href="#std-rt-ClotmonConfig">std.rt.ClotmonConfig</a></div>

```blood sig
pub struct ClotmonConfig
```

Tuning for [`std.rt.ClotmonState`](std-sys.html#std-rt-ClotmonState); [`std.rt.ClotmonConfig.default`](std-sys.html#std-rt-ClotmonConfig-default) is the shipped tuning.

<div class="ref-item" id="std-rt-ClotmonObs"><a class="ref-name" href="#std-rt-ClotmonObs">std.rt.ClotmonObs</a></div>

```blood sig
pub struct ClotmonObs
```

One scheduler observation fed to [`std.rt.ClotmonState.tick`](std-sys.html#std-rt-ClotmonState-tick).

<div class="ref-item" id="std-rt-ClotmonSnapshot"><a class="ref-name" href="#std-rt-ClotmonSnapshot">std.rt.ClotmonSnapshot</a></div>

```blood sig
pub struct ClotmonSnapshot
```

Compact Clotmon snapshot for the stats formatter.

<div class="ref-item" id="std-rt-ClotmonState"><a class="ref-name" href="#std-rt-ClotmonState">std.rt.ClotmonState</a></div>

```blood sig
pub struct ClotmonState
```

The monitor state; build with [`std.rt.ClotmonState.new`](std-sys.html#std-rt-ClotmonState-new) and advance with [`std.rt.ClotmonState.tick`](std-sys.html#std-rt-ClotmonState-tick) plus [`std.rt.ClotmonState.controller_step`](std-sys.html#std-rt-ClotmonState-controller_step) (or [`std.rt.ClotmonState.tick_with_snapshot`](std-sys.html#std-rt-ClotmonState-tick_with_snapshot)) when the controller epoch is due.

<div class="ref-item" id="std-rt-ClotmonTick"><a class="ref-name" href="#std-rt-ClotmonTick">std.rt.ClotmonTick</a></div>

```blood sig
pub struct ClotmonTick
```

One tick's verdict and current settings.

<div class="ref-item" id="std-rt-TasksStatsConfig"><a class="ref-name" href="#std-rt-TasksStatsConfig">std.rt.TasksStatsConfig</a></div>

```blood sig
pub struct TasksStatsConfig
```

Parsed `BLOOD_TASKS_STATS` / `BLOOD_TASKS_STATS_FD` configuration.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-rt-ClotmonEvent"><a class="ref-name" href="#std-rt-ClotmonEvent">std.rt.ClotmonEvent</a></div>

```blood sig
pub enum ClotmonEvent
```

What one tick asks the runtime to do.

<div class="ref-item" id="std-rt-TasksStatsSink"><a class="ref-name" href="#std-rt-TasksStatsSink">std.rt.TasksStatsSink</a></div>

```blood sig
pub enum TasksStatsSink
```

Where `blood.tasks.stats.v1` should be written.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-rt-CLOTMON_FD_MAX"><a class="ref-name" href="#std-rt-CLOTMON_FD_MAX">std.rt.CLOTMON_FD_MAX</a></div>

```blood sig
const std.rt.CLOTMON_FD_MAX: u64
```

<div class="ref-item" id="std-rt-CLOTMON_KEEPALIVE_BASE_NS"><a class="ref-name" href="#std-rt-CLOTMON_KEEPALIVE_BASE_NS">std.rt.CLOTMON_KEEPALIVE_BASE_NS</a></div>

```blood sig
pub const CLOTMON_KEEPALIVE_BASE_NS: u64
```

Baseline idle carrier trim at zero memory pressure: 5 s.

<div class="ref-item" id="std-rt-CLOTMON_PRESSURE_FULL_BP"><a class="ref-name" href="#std-rt-CLOTMON_PRESSURE_FULL_BP">std.rt.CLOTMON_PRESSURE_FULL_BP</a></div>

```blood sig
const std.rt.CLOTMON_PRESSURE_FULL_BP: u64
```

<div class="ref-item" id="std-rt-CLOTMON_SLEEP_BASE_NS"><a class="ref-name" href="#std-rt-CLOTMON_SLEEP_BASE_NS">std.rt.CLOTMON_SLEEP_BASE_NS</a></div>

```blood sig
pub const CLOTMON_SLEEP_BASE_NS: u64
```

Base monitor sleep while work is queued: 20 us.

<div class="ref-item" id="std-rt-CLOTMON_SLEEP_MAX_NS"><a class="ref-name" href="#std-rt-CLOTMON_SLEEP_MAX_NS">std.rt.CLOTMON_SLEEP_MAX_NS</a></div>

```blood sig
pub const CLOTMON_SLEEP_MAX_NS: u64
```

Maximum idle monitor sleep: 10 ms (well below the 230 ms controller epoch).

<div class="ref-item" id="std-rt-CLOTMON_STARVATION_NS"><a class="ref-name" href="#std-rt-CLOTMON_STARVATION_NS">std.rt.CLOTMON_STARVATION_NS</a></div>

```blood sig
pub const CLOTMON_STARVATION_NS: u64
```

Queued work with no completion this long emits a starvation wake: 1 s.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-rt-clotmon_ctl_due"><a class="ref-name" href="#std-rt-clotmon_ctl_due">std.rt.clotmon_ctl_due</a></div>

```blood sig
fn std.rt.clotmon_ctl_due(c: ClotmonState, now_ns: u64) -> bool
```

<div class="ref-item" id="std-rt-clotmon_ctl_mode_name"><a class="ref-name" href="#std-rt-clotmon_ctl_mode_name">std.rt.clotmon_ctl_mode_name</a></div>

```blood sig
fn std.rt.clotmon_ctl_mode_name(m: CtlMode) -> str
```

<div class="ref-item" id="std-rt-clotmon_ctl_phase_name"><a class="ref-name" href="#std-rt-clotmon_ctl_phase_name">std.rt.clotmon_ctl_phase_name</a></div>

```blood sig
fn std.rt.clotmon_ctl_phase_name(p: CtlPhase) -> str
```

<div class="ref-item" id="std-rt-clotmon_ctl_reason_name"><a class="ref-name" href="#std-rt-clotmon_ctl_reason_name">std.rt.clotmon_ctl_reason_name</a></div>

```blood sig
fn std.rt.clotmon_ctl_reason_name(r: CtlReason) -> str
```

<div class="ref-item" id="std-rt-clotmon_is_space"><a class="ref-name" href="#std-rt-clotmon_is_space">std.rt.clotmon_is_space</a></div>

```blood sig
fn std.rt.clotmon_is_space(b: u8) -> bool
```

<div class="ref-item" id="std-rt-clotmon_json_key_bool"><a class="ref-name" href="#std-rt-clotmon_json_key_bool">std.rt.clotmon_json_key_bool</a></div>

```blood sig
fn std.rt.clotmon_json_key_bool(mut out: [u8], at: u64, key: str, value: bool) -> u64
```

<div class="ref-item" id="std-rt-clotmon_json_key_str"><a class="ref-name" href="#std-rt-clotmon_json_key_str">std.rt.clotmon_json_key_str</a></div>

```blood sig
fn std.rt.clotmon_json_key_str(mut out: [u8], at: u64, key: str, value: str) -> u64
```

<div class="ref-item" id="std-rt-clotmon_json_key_u64"><a class="ref-name" href="#std-rt-clotmon_json_key_u64">std.rt.clotmon_json_key_u64</a></div>

```blood sig
fn std.rt.clotmon_json_key_u64(mut out: [u8], at: u64, key: str, value: u64) -> u64
```

<div class="ref-item" id="std-rt-clotmon_json_put_str"><a class="ref-name" href="#std-rt-clotmon_json_put_str">std.rt.clotmon_json_put_str</a></div>

```blood sig
pub fn clotmon_json_put_str(mut out: [u8], at: u64, s: str) -> u64
```

Writes `s` as one quoted RFC 8259 JSON string into `out` at `at`, escaping quotes, backslashes and control bytes; returns the new cursor (may exceed `out.len()` when short).

<div class="ref-item" id="std-rt-clotmon_keepalive_ns"><a class="ref-name" href="#std-rt-clotmon_keepalive_ns">std.rt.clotmon_keepalive_ns</a></div>

```blood sig
pub fn clotmon_keepalive_ns(base_ns: u64, mem_pressure_bp: u32, mem_pressure_high: bool) -> u64
```

PSI-scaled idle carrier keep-alive: `base_ns * (10000 - pressure_bp) / 10000` in exact integer math, clamped to `[0, base_ns]`; `mem_pressure_high` returns 0 (immediate reap).

<div class="ref-item" id="std-rt-clotmon_parse_fd"><a class="ref-name" href="#std-rt-clotmon_parse_fd">std.rt.clotmon_parse_fd</a></div>

```blood sig
fn std.rt.clotmon_parse_fd(s: str, start: u64, end: u64) -> (i32, bool)
```

Parses a positive decimal fd in `s[start..end]`; `(0, false)` on empty, non-digit, zero or overflow beyond the i32 fd range.

<div class="ref-item" id="std-rt-clotmon_snap_pressure_high"><a class="ref-name" href="#std-rt-clotmon_snap_pressure_high">std.rt.clotmon_snap_pressure_high</a></div>

```blood sig
fn std.rt.clotmon_snap_pressure_high(snap: std.sys.TelemetrySnapshot) -> std.sys.TelemetrySnapshot
```

The same snapshot with `mem_pressure_high` forced on, preserving every other reading.

<div class="ref-item" id="std-rt-clotmon_token_eq"><a class="ref-name" href="#std-rt-clotmon_token_eq">std.rt.clotmon_token_eq</a></div>

```blood sig
fn std.rt.clotmon_token_eq(s: str, start: u64, end: u64, word: str) -> bool
```

<div class="ref-item" id="std-rt-clotmon_trim_span"><a class="ref-name" href="#std-rt-clotmon_trim_span">std.rt.clotmon_trim_span</a></div>

```blood sig
fn std.rt.clotmon_trim_span(s: str) -> (u64, u64)
```

<div class="ref-item" id="std-rt-ClotmonConfig-default"><a class="ref-name" href="#std-rt-ClotmonConfig-default">std.rt.ClotmonConfig.default</a></div>

```blood sig
pub fn ClotmonConfig.default() -> ClotmonConfig
```

The shipped Clotmon tuning.

<div class="ref-item" id="std-rt-ClotmonState-armed"><a class="ref-name" href="#std-rt-ClotmonState-armed">std.rt.ClotmonState.armed</a></div>

```blood sig
pub fn ClotmonState.armed(c: ClotmonState) -> bool
```

<div class="ref-item" id="std-rt-ClotmonState-controller_due"><a class="ref-name" href="#std-rt-ClotmonState-controller_due">std.rt.ClotmonState.controller_due</a></div>

```blood sig
pub fn ClotmonState.controller_due(c: ClotmonState, now_ns: u64) -> bool
```

True when the next tick should sample host telemetry and step the width controller.

<div class="ref-item" id="std-rt-ClotmonState-controller_step"><a class="ref-name" href="#std-rt-ClotmonState-controller_step">std.rt.ClotmonState.controller_step</a></div>

```blood sig
pub fn ClotmonState.controller_step(mut c: ClotmonState, now_ns: u64, snap: std.sys.TelemetrySnapshot, obs: ClotmonObs) -> CtlDecision
```

Steps the delegated [`std.rt.WidthController`](std-sys.html#std-rt-WidthController) with a fresh telemetry snapshot.

<div class="ref-item" id="std-rt-ClotmonState-default"><a class="ref-name" href="#std-rt-ClotmonState-default">std.rt.ClotmonState.default</a></div>

```blood sig
pub fn ClotmonState.default() -> ClotmonState
```

The shipped monitor with default config and no seeded jitter.

<div class="ref-item" id="std-rt-ClotmonState-keepalive_ns"><a class="ref-name" href="#std-rt-ClotmonState-keepalive_ns">std.rt.ClotmonState.keepalive_ns</a></div>

```blood sig
pub fn ClotmonState.keepalive_ns(c: ClotmonState) -> u64
```

<div class="ref-item" id="std-rt-ClotmonState-new"><a class="ref-name" href="#std-rt-ClotmonState-new">std.rt.ClotmonState.new</a></div>

```blood sig
pub fn ClotmonState.new(move cfg: ClotmonConfig, seed: u64) -> ClotmonState
```

A monitor with `cfg`; `seed` seeds [`std.rt.WidthController`](std-sys.html#std-rt-WidthController)'s epoch jitter (0 picks its fixed fallback seed).

<div class="ref-item" id="std-rt-ClotmonState-next_sleep_ns"><a class="ref-name" href="#std-rt-ClotmonState-next_sleep_ns">std.rt.ClotmonState.next_sleep_ns</a></div>

```blood sig
pub fn ClotmonState.next_sleep_ns(c: ClotmonState) -> u64
```

<div class="ref-item" id="std-rt-ClotmonState-snapshot"><a class="ref-name" href="#std-rt-ClotmonState-snapshot">std.rt.ClotmonState.snapshot</a></div>

```blood sig
pub fn ClotmonState.snapshot(c: ClotmonState) -> ClotmonSnapshot
```

A read-only snapshot for telemetry and the stats formatter.

<div class="ref-item" id="std-rt-ClotmonState-tick"><a class="ref-name" href="#std-rt-ClotmonState-tick">std.rt.ClotmonState.tick</a></div>

```blood sig
pub fn ClotmonState.tick(mut c: ClotmonState, now_ns: u64, obs: ClotmonObs) -> ClotmonTick
```

Folds one cheap observation at `now_ns` into `c`.

<div class="ref-item" id="std-rt-ClotmonState-tick_with_snapshot"><a class="ref-name" href="#std-rt-ClotmonState-tick_with_snapshot">std.rt.ClotmonState.tick_with_snapshot</a></div>

```blood sig
pub fn ClotmonState.tick_with_snapshot(mut c: ClotmonState, now_ns: u64, obs: ClotmonObs, snap: std.sys.TelemetrySnapshot) -> ClotmonTick
```

One tick plus the controller step in the same call when its epoch is due.

<div class="ref-item" id="std-rt-parse_tasks_stats_env"><a class="ref-name" href="#std-rt-parse_tasks_stats_env">std.rt.parse_tasks_stats_env</a></div>

```blood sig
pub fn parse_tasks_stats_env(raw: Option<str>, fd_raw: Option<str>) -> TasksStatsConfig
```

Pure parser for `BLOOD_TASKS_STATS` and `BLOOD_TASKS_STATS_FD`: `BLOOD_TASKS_STATS="1"` or `"stderr"` enables to stderr; a decimal fd in `BLOOD_TASKS_STATS_FD` (or in `BLOOD_TASKS_STATS` other than 1) enables to that descriptor; unset, empty, `"0"`, `"off"` and malformed values are disabled.

<div class="ref-item" id="std-rt-tasks_stats_emit"><a class="ref-name" href="#std-rt-tasks_stats_emit">std.rt.tasks_stats_emit</a></div>

```blood sig
pub fn tasks_stats_emit(mut out: [u8], cfg: TasksStatsConfig, stats: TasksStats, snap: std.sys.TelemetrySnapshot, cm: ClotmonSnapshot) -> u64
```

Writes one stats line when `cfg` is enabled; the disabled path returns 0 without touching `out` or allocating.

<div class="ref-item" id="std-rt-tasks_stats_write_json"><a class="ref-name" href="#std-rt-tasks_stats_write_json">std.rt.tasks_stats_write_json</a></div>

```blood sig
pub fn tasks_stats_write_json(mut out: [u8], stats: TasksStats, snap: std.sys.TelemetrySnapshot, cm: ClotmonSnapshot) -> u64
```

Formats one compact NDJSON line (`blood.tasks.stats.v1`, ending in `\n`) into `out` from a caller buffer with no heap allocation.

<div class="ref-item" id="std-rt-TasksStatsConfig-enabled"><a class="ref-name" href="#std-rt-TasksStatsConfig-enabled">std.rt.TasksStatsConfig.enabled</a></div>

```blood sig
pub fn TasksStatsConfig.enabled(c: TasksStatsConfig) -> bool
```

Whether stats emission is enabled.

<div class="ref-item" id="std-rt-TasksStatsConfig-off"><a class="ref-name" href="#std-rt-TasksStatsConfig-off">std.rt.TasksStatsConfig.off</a></div>

```blood sig
pub fn TasksStatsConfig.off() -> TasksStatsConfig
```

<div class="ref-item" id="std-rt-TasksStatsConfig-sink_fd"><a class="ref-name" href="#std-rt-TasksStatsConfig-sink_fd">std.rt.TasksStatsConfig.sink_fd</a></div>

```blood sig
pub fn TasksStatsConfig.sink_fd(c: TasksStatsConfig) -> i32
```

The OS file descriptor to write stats to, or -1 when disabled.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>Eq for ClotmonConfig</code> <code>Eq for ClotmonEvent</code> <code>Eq for ClotmonObs</code> <code>Eq for ClotmonSnapshot</code> <code>Eq for ClotmonState</code> <code>Eq for ClotmonTick</code> <code>Eq for TasksStatsConfig</code> <code>Eq for TasksStatsSink</code></p>


## std/sys/color.blood

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-sys-ColorMode"><a class="ref-name" href="#std-sys-ColorMode">std.sys.ColorMode</a></div>

```blood sig
pub enum std.sys.ColorMode
```

When output is painted with ANSI color: never, always, or auto (a terminal, honoring `NO_COLOR`, `FORCE_COLOR`, and `CLICOLOR_FORCE`).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-ColorMode-is_enabled"><a class="ref-name" href="#std-sys-ColorMode-is_enabled">std.sys.ColorMode.is_enabled</a></div>

```blood sig
pub fn std.sys.ColorMode.is_enabled(c: std.sys.ColorMode, fd: i32) -> bool needs { std.sys.Env, std.sys.Stdio, std.os.Libc }
```

Whether ANSI color output should be emitted on `fd` (`1` for stdout, `2` for stderr): - Explicit `ColorMode.Never` -> `false`.

<div class="ref-item" id="std-sys-ColorMode-parse"><a class="ref-name" href="#std-sys-ColorMode-parse">std.sys.ColorMode.parse</a></div>

```blood sig
pub fn std.sys.ColorMode.parse(text: str) -> std.sys.ColorMode fails { std.Malformed }
```

Parses exactly `"never"`, `"always"` or `"auto"`, failing `std.Malformed { at: 0 }` otherwise.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for std.sys.ColorMode</code> <code>std.Show for std.sys.ColorMode</code></p>


## std/sys/darwin_tls_roots.blood

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for DarwinEntry</code> <code>std.Eq for DarwinResult</code> <code>std.Eq for DarwinScope</code> <code>std.Eq for DarwinVerdict</code> <code>std.Show for DarwinEntry</code> <code>std.Show for DarwinResult</code> <code>std.Show for DarwinScope</code> <code>std.Show for DarwinVerdict</code></p>


## std/sys/dns.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="std-sys-Dns"><a class="ref-name" href="#std-sys-Dns">std.sys.Dns</a></div>

```blood sig
pub shareable service std.sys.Dns default std.sys.Dns.Live
```

Hostname and IP-literal resolution to canonical IPv4 / IPv6 text addresses.

<div class="ref-item" id="std-sys-DnsTable"><a class="ref-name" href="#std-sys-DnsTable">std.sys.DnsTable</a></div>

```blood sig
pub shareable service std.sys.DnsTable
```

Control surface paired with `std.sys.Dns.Memory`: seeds addresses or simulated failures inside a `provide { std.sys.Dns.Memory } { ..

<p class="ref-kind">Layers</p>

<div class="ref-item" id="std-sys-Dns-Live"><a class="ref-name" href="#std-sys-Dns-Live">std.sys.Dns.Live</a></div>

```blood sig
pub layer std.sys.Dns.Live: std.sys.Dns
```

The machine's resolver via `getaddrinfo`.

<div class="ref-item" id="std-sys-Dns-Memory"><a class="ref-name" href="#std-sys-Dns-Memory">std.sys.Dns.Memory</a></div>

```blood sig
pub layer std.sys.Dns.Memory: std.sys.Dns, std.sys.DnsTable
```

Pure in-memory `std.sys.Dns` and `std.sys.DnsTable` for offline deterministic unit tests.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sys-AddrInfoLayout"><a class="ref-name" href="#std-sys-AddrInfoLayout">std.sys.AddrInfoLayout</a></div>

```blood sig
pub struct std.sys.AddrInfoLayout
```

Byte offsets of `struct addrinfo` / `ADDRINFOA` fields for a target OS.

<div class="ref-item" id="std-sys-CAddrInfo"><a class="ref-name" href="#std-sys-CAddrInfo">std.sys.CAddrInfo</a></div>

```blood sig
pub struct std.sys.CAddrInfo
```

C `struct addrinfo` / Win64 `ADDRINFOA` (48 bytes, 8-aligned on LP64 Linux x86-64/aarch64, Darwin arm64/x86-64, and Win64 x86-64/arm64).

<div class="ref-item" id="std-sys-DnsRecords"><a class="ref-name" href="#std-sys-DnsRecords">std.sys.DnsRecords</a></div>

```blood sig
pub struct std.sys.DnsRecords
```

In-memory DNS records for `std.sys.Dns.Memory`.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-sys-DnsError"><a class="ref-name" href="#std-sys-DnsError">std.sys.DnsError</a></div>

```blood sig
pub enum std.sys.DnsError
```

Why resolving a host name through `std.sys.Dns` failed.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-sys-DNS_MAX_HOST_LEN"><a class="ref-name" href="#std-sys-DNS_MAX_HOST_LEN">std.sys.DNS_MAX_HOST_LEN</a></div>

```blood sig
pub const std.sys.DNS_MAX_HOST_LEN: u64
```

Maximum length of a DNS hostname in bytes (RFC 1035 §2.3.4).

<div class="ref-item" id="std-sys-EAI_AGAIN"><a class="ref-name" href="#std-sys-EAI_AGAIN">std.sys.EAI_AGAIN</a></div>

```blood sig
pub const std.sys.EAI_AGAIN: i32
```

<div class="ref-item" id="std-sys-EAI_BADFLAGS"><a class="ref-name" href="#std-sys-EAI_BADFLAGS">std.sys.EAI_BADFLAGS</a></div>

```blood sig
pub const std.sys.EAI_BADFLAGS: i32
```

`getaddrinfo` error codes (`<netdb.h>` / `<ws2tcpip.h>`): negative under Linux glibc, small positive values on Darwin, Winsock error codes on Windows.

<div class="ref-item" id="std-sys-EAI_FAIL"><a class="ref-name" href="#std-sys-EAI_FAIL">std.sys.EAI_FAIL</a></div>

```blood sig
pub const std.sys.EAI_FAIL: i32
```

<div class="ref-item" id="std-sys-EAI_FAMILY"><a class="ref-name" href="#std-sys-EAI_FAMILY">std.sys.EAI_FAMILY</a></div>

```blood sig
pub const std.sys.EAI_FAMILY: i32
```

<div class="ref-item" id="std-sys-EAI_MEMORY"><a class="ref-name" href="#std-sys-EAI_MEMORY">std.sys.EAI_MEMORY</a></div>

```blood sig
pub const std.sys.EAI_MEMORY: i32
```

<div class="ref-item" id="std-sys-EAI_NODATA"><a class="ref-name" href="#std-sys-EAI_NODATA">std.sys.EAI_NODATA</a></div>

```blood sig
pub const std.sys.EAI_NODATA: i32
```

<div class="ref-item" id="std-sys-EAI_NONAME"><a class="ref-name" href="#std-sys-EAI_NONAME">std.sys.EAI_NONAME</a></div>

```blood sig
pub const std.sys.EAI_NONAME: i32
```

<div class="ref-item" id="std-sys-EAI_OVERFLOW"><a class="ref-name" href="#std-sys-EAI_OVERFLOW">std.sys.EAI_OVERFLOW</a></div>

```blood sig
pub const std.sys.EAI_OVERFLOW: i32
```

<div class="ref-item" id="std-sys-EAI_SERVICE"><a class="ref-name" href="#std-sys-EAI_SERVICE">std.sys.EAI_SERVICE</a></div>

```blood sig
pub const std.sys.EAI_SERVICE: i32
```

<div class="ref-item" id="std-sys-EAI_SOCKTYPE"><a class="ref-name" href="#std-sys-EAI_SOCKTYPE">std.sys.EAI_SOCKTYPE</a></div>

```blood sig
pub const std.sys.EAI_SOCKTYPE: i32
```

<div class="ref-item" id="std-sys-EAI_SYSTEM"><a class="ref-name" href="#std-sys-EAI_SYSTEM">std.sys.EAI_SYSTEM</a></div>

```blood sig
pub const std.sys.EAI_SYSTEM: i32
```

<div class="ref-item" id="std-sys-SIN_ADDR_OFF"><a class="ref-name" href="#std-sys-SIN_ADDR_OFF">std.sys.SIN_ADDR_OFF</a></div>

```blood sig
pub const std.sys.SIN_ADDR_OFF: u64
```

Byte offset of `sin_addr` in `struct sockaddr_in` and `sin6_addr` in `struct sockaddr_in6`.

<div class="ref-item" id="std-sys-SIN6_ADDR_OFF"><a class="ref-name" href="#std-sys-SIN6_ADDR_OFF">std.sys.SIN6_ADDR_OFF</a></div>

```blood sig
pub const std.sys.SIN6_ADDR_OFF: u64
```

<div class="ref-item" id="std-sys-SOCKADDR_IN_LEN"><a class="ref-name" href="#std-sys-SOCKADDR_IN_LEN">std.sys.SOCKADDR_IN_LEN</a></div>

```blood sig
pub const std.sys.SOCKADDR_IN_LEN: u32
```

Minimum byte length of `struct sockaddr_in` and `struct sockaddr_in6` (same on Linux, Darwin, and Windows).

<div class="ref-item" id="std-sys-SOCKADDR_IN6_LEN"><a class="ref-name" href="#std-sys-SOCKADDR_IN6_LEN">std.sys.SOCKADDR_IN6_LEN</a></div>

```blood sig
pub const std.sys.SOCKADDR_IN6_LEN: u32
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-rt-dns_read_ipv4"><a class="ref-name" href="#std-rt-dns_read_ipv4">std.rt.dns_read_ipv4</a></div>

```blood sig
pub fn dns_read_ipv4(sa: u64, off: u64) -> [u8; 4]
```

Copies 4 IPv4 address bytes from `sa + off` (`sockaddr_in.sin_addr`).

<div class="ref-item" id="std-rt-dns_read_ipv6"><a class="ref-name" href="#std-rt-dns_read_ipv6">std.rt.dns_read_ipv6</a></div>

```blood sig
pub fn dns_read_ipv6(sa: u64, off: u64) -> [u8; 16]
```

Copies 16 IPv6 address bytes from `sa + off` (`sockaddr_in6.sin6_addr`).

<div class="ref-item" id="std-rt-dns_read_u32_le"><a class="ref-name" href="#std-rt-dns_read_u32_le">std.rt.dns_read_u32_le</a></div>

```blood sig
pub fn dns_read_u32_le(base: u64, off: u64) -> u32
```

Reads a little-endian `u32` at `base + off` from a C-owned struct (`struct addrinfo`).

<div class="ref-item" id="std-rt-dns_read_u64"><a class="ref-name" href="#std-rt-dns_read_u64">std.rt.dns_read_u64</a></div>

```blood sig
pub fn dns_read_u64(base: u64, off: u64) -> u64
```

Reads an 8-byte aligned pointer / word at `base + off` from a C-owned struct.

<div class="ref-item" id="std-sys-addrinfo_layout"><a class="ref-name" href="#std-sys-addrinfo_layout">std.sys.addrinfo_layout</a></div>

```blood sig
pub fn std.sys.addrinfo_layout() -> std.sys.AddrInfoLayout
```

`struct addrinfo` byte layout for this target OS.

<div class="ref-item" id="std-sys-addrinfo_layout_for_os"><a class="ref-name" href="#std-sys-addrinfo_layout_for_os">std.sys.addrinfo_layout_for_os</a></div>

```blood sig
pub fn std.sys.addrinfo_layout_for_os(os: std.os.Os) -> std.sys.AddrInfoLayout
```

`struct addrinfo` / `ADDRINFOA` byte layout for target OS `os`.

<div class="ref-item" id="std-sys-dns_error_of"><a class="ref-name" href="#std-sys-dns_error_of">std.sys.dns_error_of</a></div>

```blood sig
pub fn std.sys.dns_error_of(host: str, code: i32) -> std.sys.DnsError
```

Maps a non-zero `getaddrinfo` return `code` on this target OS to `DnsError`.

<div class="ref-item" id="std-sys-dns_error_of_for_os"><a class="ref-name" href="#std-sys-dns_error_of_for_os">std.sys.dns_error_of_for_os</a></div>

```blood sig
pub fn std.sys.dns_error_of_for_os(os: std.os.Os, host: str, code: i32) -> std.sys.DnsError
```

Maps a non-zero `getaddrinfo` return `code` to `DnsError` for target OS `os`.

<div class="ref-item" id="std-sys-dns_validate_host"><a class="ref-name" href="#std-sys-dns_validate_host">std.sys.dns_validate_host</a></div>

```blood sig
pub fn std.sys.dns_validate_host(host: str) fails { std.sys.DnsError }
```

Validates `host` before any resolver call: rejects empty, `> 253` bytes, embedded NUL, ASCII whitespace (`<= 0x20`), and DEL (`0x7f`) with `DnsError.InvalidHost`.

<div class="ref-item" id="std-sys-format_ipv4"><a class="ref-name" href="#std-sys-format_ipv4">std.sys.format_ipv4</a></div>

```blood sig
pub fn std.sys.format_ipv4(octets: [u8; 4]) -> str
```

Formats four IPv4 address octets in canonical dotted-quad text (`127.0.0.1`).

<div class="ref-item" id="std-sys-format_ipv6"><a class="ref-name" href="#std-sys-format_ipv6">std.sys.format_ipv6</a></div>

```blood sig
pub fn std.sys.format_ipv6(bytes: [u8; 16]) -> str
```

Formats sixteen IPv6 address bytes in canonical RFC 5952 text (lowercase hex, no leading zeros, first longest run of two or more zero groups collapsed to `::`, and IPv4-mapped `::ffff:a.b.c.d`).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for std.sys.AddrInfoLayout</code> <code>std.Eq for std.sys.DnsError</code> <code>std.Show for std.sys.AddrInfoLayout</code> <code>std.Show for std.sys.DnsError</code></p>


## std/sys/env.blood

<p class="ref-kind">Layers</p>

<div class="ref-item" id="std-sys-Env-Empty"><a class="ref-name" href="#std-sys-Env-Empty">std.sys.Env.Empty</a></div>

```blood sig
pub layer std.sys.Env.Empty: std.sys.Env
```

An empty, zero-allocation immutable [`std.sys.Env`](std-sys.html#std-sys-Env) with no variables, no arguments, and an empty host name.

<div class="ref-item" id="std-sys-Env-Fixed"><a class="ref-name" href="#std-sys-Env-Fixed">std.sys.Env.Fixed</a></div>

```blood sig
pub layer std.sys.Env.Fixed(move map: std.sys.EnvMap): std.sys.Env
```

An immutable [`std.sys.Env`](std-sys.html#std-sys-Env) served from `map`, with no arguments and an empty host name.

<div class="ref-item" id="std-sys-Env-Overlay"><a class="ref-name" href="#std-sys-Env-Overlay">std.sys.Env.Overlay</a></div>

```blood sig
pub layer std.sys.Env.Overlay(move patch: std.sys.EnvPatch): std.sys.Env needs { std.sys.Env }
```

Layers `patch` over the enclosing [`std.sys.Env`](std-sys.html#std-sys-Env) using [`std.sys.EnvCase.host`](std-sys.html#std-sys-EnvCase-host) without mutating process state.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sys-EnvEntryBytes"><a class="ref-name" href="#std-sys-EnvEntryBytes">std.sys.EnvEntryBytes</a></div>

```blood sig
pub struct std.sys.EnvEntryBytes
```

One raw `(key, value)` environment entry split once at `=`.

<div class="ref-item" id="std-sys-EnvMap"><a class="ref-name" href="#std-sys-EnvMap">std.sys.EnvMap</a></div>

```blood sig
pub struct std.sys.EnvMap
```

An immutable, ordered collection of validated environment entries paired with its `EnvCase`.

<div class="ref-item" id="std-sys-EnvPatch"><a class="ref-name" href="#std-sys-EnvPatch">std.sys.EnvPatch</a></div>

```blood sig
pub struct std.sys.EnvPatch
```

An ordered list of validated `Set` and `Unset` updates applied to an `EnvMap` or layered over an enclosing environment via [`std.sys.Env.Overlay`](std-sys.html#std-sys-Env-Overlay).

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-sys-ChildEnv"><a class="ref-name" href="#std-sys-ChildEnv">std.sys.ChildEnv</a></div>

```blood sig
pub enum std.sys.ChildEnv
```

Declarative environment specification for spawning a child process.

<div class="ref-item" id="std-sys-EnvCase"><a class="ref-name" href="#std-sys-EnvCase">std.sys.EnvCase</a></div>

```blood sig
pub enum std.sys.EnvCase
```

How environment variable names compare for equality.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-ChildEnv-clear"><a class="ref-name" href="#std-sys-ChildEnv-clear">std.sys.ChildEnv.clear</a></div>

```blood sig
pub fn std.sys.ChildEnv.clear() -> std.sys.ChildEnv
```

An explicitly empty child environment (`Exact { env: EnvMap.empty() }`).

<div class="ref-item" id="std-sys-Env-snapshot"><a class="ref-name" href="#std-sys-Env-snapshot">std.sys.Env.snapshot</a></div>

```blood sig
pub fn std.sys.Env.snapshot() -> std.sys.EnvMap needs { std.sys.Env }
```

Captures the active environment into an [`std.sys.EnvMap`](std-sys.html#std-sys-EnvMap) using [`std.sys.EnvCase.host`](std-sys.html#std-sys-EnvCase-host), keeping every valid entry in order (first-wins on lookup) and skipping any entry that violates OS key/value invariants (empty key, `=` in key, or embedded NUL).

<div class="ref-item" id="std-sys-Env-var_non_empty"><a class="ref-name" href="#std-sys-Env-var_non_empty">std.sys.Env.var_non_empty</a></div>

```blood sig
pub fn std.sys.Env.var_non_empty(name: str) -> std.Option<str> needs { std.sys.Env }
```

The value of `name`, mapping both unset and empty (`""`) values to `None`.

<div class="ref-item" id="std-sys-Env-var_strict"><a class="ref-name" href="#std-sys-Env-var_strict">std.sys.Env.var_strict</a></div>

```blood sig
pub fn std.sys.Env.var_strict(name: str) -> std.Option<str> needs { std.sys.Env } fails { std.Malformed }
```

Like `std.sys.Env.var`, except a present value whose raw bytes are not valid UTF-8 fails with `std.Malformed { at }` instead of collapsing to `None`.

<div class="ref-item" id="std-sys-Env-vars"><a class="ref-name" href="#std-sys-Env-vars">std.sys.Env.vars</a></div>

```blood sig
pub fn std.sys.Env.vars() -> Vec<(str, str)> needs { std.sys.Env }
```

All environment entries whose key and value are both valid UTF-8, preserving order and skipping non-UTF-8 entries (never producing `U+FFFD`).

<div class="ref-item" id="std-sys-EnvCase-host"><a class="ref-name" href="#std-sys-EnvCase-host">std.sys.EnvCase.host</a></div>

```blood sig
pub fn std.sys.EnvCase.host() -> std.sys.EnvCase
```

The name-matching rule for the current host (`AsciiFold` on Windows, `Exact` elsewhere).

<div class="ref-item" id="std-sys-EnvMap-apply"><a class="ref-name" href="#std-sys-EnvMap-apply">std.sys.EnvMap.apply</a></div>

```blood sig
pub fn std.sys.EnvMap.apply(move m: std.sys.EnvMap, patch: std.sys.EnvPatch) -> std.sys.EnvMap
```

Applies `patch`'s validated operations in order, reusing `m`'s `case_mode`.

<div class="ref-item" id="std-sys-EnvMap-case_mode"><a class="ref-name" href="#std-sys-EnvMap-case_mode">std.sys.EnvMap.case_mode</a></div>

```blood sig
pub fn std.sys.EnvMap.case_mode(m: std.sys.EnvMap) -> std.sys.EnvCase
```

The name-matching rule governing this map.

<div class="ref-item" id="std-sys-EnvMap-empty"><a class="ref-name" href="#std-sys-EnvMap-empty">std.sys.EnvMap.empty</a></div>

```blood sig
pub fn std.sys.EnvMap.empty() -> std.sys.EnvMap
```

An empty map using `EnvCase.host()`.

<div class="ref-item" id="std-sys-EnvMap-empty_in"><a class="ref-name" href="#std-sys-EnvMap-empty_in">std.sys.EnvMap.empty_in</a></div>

```blood sig
pub fn std.sys.EnvMap.empty_in(case_mode: std.sys.EnvCase) -> std.sys.EnvMap
```

An empty map using an explicit `case_mode`.

<div class="ref-item" id="std-sys-EnvMap-entries_bytes"><a class="ref-name" href="#std-sys-EnvMap-entries_bytes">std.sys.EnvMap.entries_bytes</a></div>

```blood sig
pub fn std.sys.EnvMap.entries_bytes(m: std.sys.EnvMap) -> Vec<std.sys.EnvEntryBytes>
```

Clones all stored raw `(key, value)` entries in order.

<div class="ref-item" id="std-sys-EnvMap-from"><a class="ref-name" href="#std-sys-EnvMap-from">std.sys.EnvMap.from</a></div>

```blood sig
pub fn std.sys.EnvMap.from(pairs: [(str, str)]) -> std.sys.EnvMap fails { std.Malformed }
```

Builds a map using `EnvCase.host()` from `pairs`, preserving order (first-wins on lookup).

<div class="ref-item" id="std-sys-EnvMap-from_entries_in"><a class="ref-name" href="#std-sys-EnvMap-from_entries_in">std.sys.EnvMap.from_entries_in</a></div>

```blood sig
pub fn std.sys.EnvMap.from_entries_in(case_mode: std.sys.EnvCase, move entries: Vec<std.sys.EnvEntryBytes>) -> std.sys.EnvMap fails { std.Malformed }
```

Wraps already-split raw entries after validating every key and value, preserving order (first-wins on lookup).

<div class="ref-item" id="std-sys-EnvMap-from_in"><a class="ref-name" href="#std-sys-EnvMap-from_in">std.sys.EnvMap.from_in</a></div>

```blood sig
pub fn std.sys.EnvMap.from_in(case_mode: std.sys.EnvCase, pairs: [(str, str)]) -> std.sys.EnvMap fails { std.Malformed }
```

Builds a map using `case_mode` from `pairs`, preserving order (first-wins on lookup).

<div class="ref-item" id="std-sys-EnvMap-get"><a class="ref-name" href="#std-sys-EnvMap-get">std.sys.EnvMap.get</a></div>

```blood sig
pub fn std.sys.EnvMap.get(m: std.sys.EnvMap, name: str) -> Option<str>
```

Strict UTF-8 lookup (first-wins).

<div class="ref-item" id="std-sys-EnvMap-get_bytes"><a class="ref-name" href="#std-sys-EnvMap-get_bytes">std.sys.EnvMap.get_bytes</a></div>

```blood sig
pub fn std.sys.EnvMap.get_bytes(m: std.sys.EnvMap, name: str) -> Option<std.bytes.Bytes>
```

Lossless raw-byte lookup (first-wins).

<div class="ref-item" id="std-sys-EnvMap-is_empty"><a class="ref-name" href="#std-sys-EnvMap-is_empty">std.sys.EnvMap.is_empty</a></div>

```blood sig
pub fn std.sys.EnvMap.is_empty(m: std.sys.EnvMap) -> bool
```

Whether this map holds no entries.

<div class="ref-item" id="std-sys-EnvMap-len"><a class="ref-name" href="#std-sys-EnvMap-len">std.sys.EnvMap.len</a></div>

```blood sig
pub fn std.sys.EnvMap.len(m: std.sys.EnvMap) -> u64
```

The number of stored entries.

<div class="ref-item" id="std-sys-EnvMap-set"><a class="ref-name" href="#std-sys-EnvMap-set">std.sys.EnvMap.set</a></div>

```blood sig
pub fn std.sys.EnvMap.set(move m: std.sys.EnvMap, key: str, value: str) -> std.sys.EnvMap fails { std.Malformed }
```

Sets `key` to `value`, replacing the first matching entry in place and removing any later case-matching duplicates.

<div class="ref-item" id="std-sys-EnvMap-set_bytes"><a class="ref-name" href="#std-sys-EnvMap-set_bytes">std.sys.EnvMap.set_bytes</a></div>

```blood sig
pub fn std.sys.EnvMap.set_bytes(move m: std.sys.EnvMap, key: [u8], value: [u8]) -> std.sys.EnvMap fails { std.Malformed }
```

Raw-byte counterpart to [`std.sys.EnvMap.set`](std-sys.html#std-sys-EnvMap-set).

<div class="ref-item" id="std-sys-EnvMap-unset"><a class="ref-name" href="#std-sys-EnvMap-unset">std.sys.EnvMap.unset</a></div>

```blood sig
pub fn std.sys.EnvMap.unset(move m: std.sys.EnvMap, key: str) -> std.sys.EnvMap
```

Removes every entry matching `key` under this map's `case_mode`.

<div class="ref-item" id="std-sys-EnvPatch-is_empty"><a class="ref-name" href="#std-sys-EnvPatch-is_empty">std.sys.EnvPatch.is_empty</a></div>

```blood sig
pub fn std.sys.EnvPatch.is_empty(p: std.sys.EnvPatch) -> bool
```

Whether `p` records no operations.

<div class="ref-item" id="std-sys-EnvPatch-len"><a class="ref-name" href="#std-sys-EnvPatch-len">std.sys.EnvPatch.len</a></div>

```blood sig
pub fn std.sys.EnvPatch.len(p: std.sys.EnvPatch) -> u64
```

The number of recorded operations in `p`.

<div class="ref-item" id="std-sys-EnvPatch-new"><a class="ref-name" href="#std-sys-EnvPatch-new">std.sys.EnvPatch.new</a></div>

```blood sig
pub fn std.sys.EnvPatch.new() -> std.sys.EnvPatch
```

An empty patch.

<div class="ref-item" id="std-sys-EnvPatch-set"><a class="ref-name" href="#std-sys-EnvPatch-set">std.sys.EnvPatch.set</a></div>

```blood sig
pub fn std.sys.EnvPatch.set(move p: std.sys.EnvPatch, key: str, value: str) -> std.sys.EnvPatch fails { std.Malformed }
```

Appends a validated `Set(key, value)` operation.

<div class="ref-item" id="std-sys-EnvPatch-set_bytes"><a class="ref-name" href="#std-sys-EnvPatch-set_bytes">std.sys.EnvPatch.set_bytes</a></div>

```blood sig
pub fn std.sys.EnvPatch.set_bytes(move p: std.sys.EnvPatch, key: [u8], value: [u8]) -> std.sys.EnvPatch fails { std.Malformed }
```

Raw-byte counterpart to [`std.sys.EnvPatch.set`](std-sys.html#std-sys-EnvPatch-set).

<div class="ref-item" id="std-sys-EnvPatch-unset"><a class="ref-name" href="#std-sys-EnvPatch-unset">std.sys.EnvPatch.unset</a></div>

```blood sig
pub fn std.sys.EnvPatch.unset(move p: std.sys.EnvPatch, key: str) -> std.sys.EnvPatch
```

Appends an `Unset(key)` operation.

<div class="ref-item" id="std-sys-EnvPatch-unset_all"><a class="ref-name" href="#std-sys-EnvPatch-unset_all">std.sys.EnvPatch.unset_all</a></div>

```blood sig
pub fn std.sys.EnvPatch.unset_all(move p: std.sys.EnvPatch, keys: [str]) -> std.sys.EnvPatch
```

Appends an `Unset` operation for each valid key in `keys`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for EnvPatchOp</code> <code>std.Eq for std.sys.EnvEntryBytes</code> <code>std.Eq for std.sys.ChildEnv</code> <code>std.Eq for std.sys.EnvCase</code> <code>std.Eq for std.sys.EnvMap</code> <code>std.Eq for std.sys.EnvPatch</code></p>


## std/sys/fs.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="std-sys-Fs"><a class="ref-name" href="#std-sys-Fs">std.sys.Fs</a></div>

```blood sig
pub shareable service std.sys.Fs default std.sys.SystemFs
```

Host filesystem access: whole-file reads, atomic writes, directory listings, metadata and path mutations.

<p class="ref-kind">Layers</p>

<div class="ref-item" id="std-sys-SystemFs"><a class="ref-name" href="#std-sys-SystemFs">std.sys.SystemFs</a></div>

```blood sig
pub layer std.sys.SystemFs: std.sys.Fs
```

The machine's filesystem, through `libc` on every backend but Metal.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sys-AtomicFile"><a class="ref-name" href="#std-sys-AtomicFile">std.sys.AtomicFile</a></div>

```blood sig
pub linear struct std.sys.AtomicFile
```

Linear handle to an exclusive sibling staging file (`.<leaf>.blood-tmp-<pid>-<n>`) created through [`std.sys.Fs`](std-sys.html#std-sys-Fs).

<div class="ref-item" id="std-sys-CopyOptions"><a class="ref-name" href="#std-sys-CopyOptions">std.sys.CopyOptions</a></div>

```blood sig
pub struct std.sys.CopyOptions
```

The knobs `std.sys.Fs.copy_file_with` takes: what to do with a target already there, and which permission bits the copy lands with.

<div class="ref-item" id="std-sys-DirEntry"><a class="ref-name" href="#std-sys-DirEntry">std.sys.DirEntry</a></div>

```blood sig
pub struct std.sys.DirEntry
```

One entry in a directory listing (`std.sys.Fs.list`): its leaf `name`, kind, and OS hidden flag (`FILE_ATTRIBUTE_HIDDEN` on Windows; `false` on POSIX/virtual layers).

<div class="ref-item" id="std-sys-FileId"><a class="ref-name" href="#std-sys-FileId">std.sys.FileId</a></div>

```blood sig
pub struct std.sys.FileId
```

Identity while the file is open.

<div class="ref-item" id="std-sys-NativeFileFd"><a class="ref-name" href="#std-sys-NativeFileFd">std.sys.NativeFileFd</a></div>

```blood sig
pub struct std.sys.NativeFileFd
```

Opaque witness that an open file is a real host descriptor handled by [`std.sys.SystemFs`](std-sys.html#std-sys-SystemFs).

<div class="ref-item" id="std-sys-NativeWatchToken"><a class="ref-name" href="#std-sys-NativeWatchToken">std.sys.NativeWatchToken</a></div>

```blood sig
pub struct std.sys.NativeWatchToken
```

Sealed, non-copyable token minted by [`std.sys.SystemFs`](std-sys.html#std-sys-SystemFs) to authorize the native file watcher.

<div class="ref-item" id="std-sys-Stat"><a class="ref-name" href="#std-sys-Stat">std.sys.Stat</a></div>

```blood sig
pub struct std.sys.Stat
```

Metadata for a path or descriptor.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-sys-AtomicCommitError"><a class="ref-name" href="#std-sys-AtomicCommitError">std.sys.AtomicCommitError</a></div>

```blood sig
pub enum std.sys.AtomicCommitError
```

Failure stage reported by [`std.sys.AtomicFile.commit_durable_staged`](std-sys.html#std-sys-AtomicFile-commit_durable_staged).

<div class="ref-item" id="std-sys-CopyMode"><a class="ref-name" href="#std-sys-CopyMode">std.sys.CopyMode</a></div>

```blood sig
pub enum std.sys.CopyMode
```

Which permission bits a copy gives the file it lands: the source's own `0o777` bits without setuid, setgid or sticky (`Preserve`), or the `0o644` a newly created file gets (`Default`).

<div class="ref-item" id="std-sys-CopyOverwrite"><a class="ref-name" href="#std-sys-CopyOverwrite">std.sys.CopyOverwrite</a></div>

```blood sig
pub enum std.sys.CopyOverwrite
```

What a copy does when something already stands at the target path: replace it in one atomic step, or fail `Exists` and leave it exactly as it was.

<div class="ref-item" id="std-sys-FileKind"><a class="ref-name" href="#std-sys-FileKind">std.sys.FileKind</a></div>

```blood sig
pub enum std.sys.FileKind
```

<div class="ref-item" id="std-sys-FileTime"><a class="ref-name" href="#std-sys-FileTime">std.sys.FileTime</a></div>

```blood sig
pub enum std.sys.FileTime
```

How `std.sys.Fs.set_times`, `std.sys.Fs.set_times_nofollow`, and `std.sys.Fs.set_times_fd` update an access or modification timestamp.

<div class="ref-item" id="std-sys-OpenHow"><a class="ref-name" href="#std-sys-OpenHow">std.sys.OpenHow</a></div>

```blood sig
pub enum std.sys.OpenHow
```

How `std.sys.Fs.open` opens a file: to read it, to read it non-blocking so opening a writerless FIFO never hangs before `Fs.stat_fd` (`ReadNonBlock`), to read and write it in place, to read and write it making it empty when missing without truncating an existing file (`ReadWriteCreate`, as a lock file with holder metadata is), to read it making it empty when missing (`ReadCreate`), or to write it, creating it when it is missing and then truncating it, appending to it, or refusing one already there (`Exists`).

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-sys-COPY_CHUNK"><a class="ref-name" href="#std-sys-COPY_CHUNK">std.sys.COPY_CHUNK</a></div>

```blood sig
pub const std.sys.COPY_CHUNK: u64
```

How many bytes `std.sys.Fs.copy_file` moves per read and write when it streams a file: one fixed buffer, so the memory a copy costs never follows the file's size.

<div class="ref-item" id="std-sys-MAX_FILE_LEN"><a class="ref-name" href="#std-sys-MAX_FILE_LEN">std.sys.MAX_FILE_LEN</a></div>

```blood sig
pub const std.sys.MAX_FILE_LEN: u64
```

The longest file `std.sys.Fs.truncate` can ask for: `off_t` is signed 64-bit.

<div class="ref-item" id="std-sys-READ_SPARE"><a class="ref-name" href="#std-sys-READ_SPARE">std.sys.READ_SPARE</a></div>

```blood sig
pub const std.sys.READ_SPARE: u64
```

The free bytes a descriptor read (`Fs.read_some`, `Net.recv`, `Stdio.read_in`) makes room for at the end of its `Bytes` before it reads.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-resolve_next_is_parent"><a class="ref-name" href="#std-resolve_next_is_parent">std.resolve_next_is_parent</a></div>

```blood sig
fn std.resolve_next_is_parent(w: std.path.ResolveWalk) -> bool
```

Whether the next unconsumed component of `w` is `..`.

<div class="ref-item" id="std-sys-allows_native_watch"><a class="ref-name" href="#std-sys-allows_native_watch">std.sys.allows_native_watch</a></div>

```blood sig
pub fn std.sys.allows_native_watch() -> bool needs { std.sys.Fs }
```

Reports whether the active [`std.sys.Fs`](std-sys.html#std-sys-Fs) layer is the machine's own, so the native file-watcher helpers may run.

<div class="ref-item" id="std-sys-AtomicCommitError-into_io_error"><a class="ref-name" href="#std-sys-AtomicCommitError-into_io_error">std.sys.AtomicCommitError.into_io_error</a></div>

```blood sig
pub fn std.sys.AtomicCommitError.into_io_error(move e: std.sys.AtomicCommitError) -> std.sys.IoError
```

Unwraps the underlying [`std.sys.IoError`](std-sys.html#std-sys-IoError), discarding which commit stage failed.

<div class="ref-item" id="std-sys-AtomicCommitError-is_published"><a class="ref-name" href="#std-sys-AtomicCommitError-is_published">std.sys.AtomicCommitError.is_published</a></div>

```blood sig
pub fn std.sys.AtomicCommitError.is_published(e: std.sys.AtomicCommitError) -> bool
```

Whether `rename` already replaced the target before the failure (`true` only for `SyncDir`).

<div class="ref-item" id="std-sys-AtomicFile-abort"><a class="ref-name" href="#std-sys-AtomicFile-abort">std.sys.AtomicFile.abort</a></div>

```blood sig
pub fn std.sys.AtomicFile.abort(move f: std.sys.AtomicFile) needs { std.sys.Fs }
```

Closes `f`'s descriptor and removes its sibling temp file, ignoring secondary errors.

<div class="ref-item" id="std-sys-AtomicFile-borrow_fd"><a class="ref-name" href="#std-sys-AtomicFile-borrow_fd">std.sys.AtomicFile.borrow_fd</a></div>

```blood sig
pub fn std.sys.AtomicFile.borrow_fd(f: std.sys.AtomicFile) -> std.os.BorrowedFd
```

Borrows the staging descriptor without consuming `f` (e.g.

<div class="ref-item" id="std-sys-AtomicFile-commit"><a class="ref-name" href="#std-sys-AtomicFile-commit">std.sys.AtomicFile.commit</a></div>

```blood sig
pub fn std.sys.AtomicFile.commit(move f: std.sys.AtomicFile) needs { std.sys.Fs } fails { std.sys.IoError }
```

Closes and atomically renames `f` over its target without calling `fsync`.

<div class="ref-item" id="std-sys-AtomicFile-commit_durable"><a class="ref-name" href="#std-sys-AtomicFile-commit_durable">std.sys.AtomicFile.commit_durable</a></div>

```blood sig
pub fn std.sys.AtomicFile.commit_durable(move f: std.sys.AtomicFile, mode: std.os.SyncMode) needs { std.sys.Fs } fails { std.sys.IoError }
```

Flushes `f` with `mode`, closes it, atomically renames it over its target, and flushes the parent directory.

<div class="ref-item" id="std-sys-AtomicFile-commit_durable_staged"><a class="ref-name" href="#std-sys-AtomicFile-commit_durable_staged">std.sys.AtomicFile.commit_durable_staged</a></div>

```blood sig
pub fn std.sys.AtomicFile.commit_durable_staged(move f: std.sys.AtomicFile, mode: std.os.SyncMode) needs { std.sys.Fs } fails { std.sys.AtomicCommitError }
```

Flushes `f` with `mode`, closes it before rename (required on Windows), atomically renames it over its target, and flushes the parent directory, reporting the failing stage in [`std.sys.AtomicCommitError`](std-sys.html#std-sys-AtomicCommitError).

<div class="ref-item" id="std-sys-AtomicFile-commit_with"><a class="ref-name" href="#std-sys-AtomicFile-commit_with">std.sys.AtomicFile.commit_with</a></div>

```blood sig
pub fn std.sys.AtomicFile.commit_with(move f: std.sys.AtomicFile, sync: std.Option<std.os.SyncMode>) needs { std.sys.Fs } fails { std.sys.IoError }
```

Optionally flushes `f`'s descriptor, closes it before rename (required on Windows), renames the temp file over the target, and (when `sync` is `Some`) flushes the parent directory.

<div class="ref-item" id="std-sys-AtomicFile-create"><a class="ref-name" href="#std-sys-AtomicFile-create">std.sys.AtomicFile.create</a></div>

```blood sig
pub fn std.sys.AtomicFile.create(path: str, mode: u32) -> std.sys.AtomicFile needs { std.sys.Fs } fails { std.sys.IoError }
```

UTF-8 `str` form of [`std.sys.AtomicFile.create_os`](std-sys.html#std-sys-AtomicFile-create_os).

<div class="ref-item" id="std-sys-AtomicFile-create_os"><a class="ref-name" href="#std-sys-AtomicFile-create_os">std.sys.AtomicFile.create_os</a></div>

```blood sig
pub fn std.sys.AtomicFile.create_os(path: std.path.OsPath, mode: u32) -> std.sys.AtomicFile needs { std.sys.Fs } fails { std.sys.IoError }
```

Creates an exclusive sibling staging file beside lossless `OsPath` `path` with `mode` (`OpenHow.CreateNew`, up to 64 seeded attempts via `std.sys.Fs.temp_seed`).

<div class="ref-item" id="std-sys-AtomicFile-into_parts"><a class="ref-name" href="#std-sys-AtomicFile-into_parts">std.sys.AtomicFile.into_parts</a></div>

```blood sig
pub fn std.sys.AtomicFile.into_parts(move f: std.sys.AtomicFile) -> (std.path.OsPath, std.os.Fd)
```

Transfers ownership of the staging `(temp_path, fd)` to callers that manage a custom publish step (such as exclusive hard-link publication).

<div class="ref-item" id="std-sys-AtomicFile-temp_path"><a class="ref-name" href="#std-sys-AtomicFile-temp_path">std.sys.AtomicFile.temp_path</a></div>

```blood sig
pub fn std.sys.AtomicFile.temp_path(f: std.sys.AtomicFile) -> std.path.OsPath
```

Returns a clone of the sibling temp file path.

<div class="ref-item" id="std-sys-AtomicFile-write_all"><a class="ref-name" href="#std-sys-AtomicFile-write_all">std.sys.AtomicFile.write_all</a></div>

```blood sig
pub fn std.sys.AtomicFile.write_all(f: std.sys.AtomicFile, bytes: [u8]) needs { std.sys.Fs } fails { std.sys.IoError }
```

Writes all of `bytes` to `f`'s staging descriptor, tagging failures with the target path.

<div class="ref-item" id="std-sys-close_quiet"><a class="ref-name" href="#std-sys-close_quiet">std.sys.close_quiet</a></div>

```blood sig
pub fn std.sys.close_quiet(move fd: std.os.Fd) needs { std.sys.Fs }
```

Closes `fd` through `std.sys.Fs.close`, ignoring any `IoError`.

<div class="ref-item" id="std-sys-file_time_to_timespec"><a class="ref-name" href="#std-sys-file_time_to_timespec">std.sys.file_time_to_timespec</a></div>

```blood sig
pub fn std.sys.file_time_to_timespec(t: std.sys.FileTime) -> std.os.Timespec
```

Converts `t` to a POSIX `timespec`, using floor division for pre-1970 timestamps so `0 <= nsec < 1_000_000_000` (never colliding with `UTIME_NOW` / `UTIME_OMIT`) across all `i64` nanosecond values including `i64.MIN`.

<div class="ref-item" id="std-sys-Fs-close_quiet"><a class="ref-name" href="#std-sys-Fs-close_quiet">std.sys.Fs.close_quiet</a></div>

```blood sig
pub fn std.sys.Fs.close_quiet(move fd: std.os.Fd) needs { std.sys.Fs }
```

Consume a descriptor in cleanup without masking the original error if close fails.

<div class="ref-item" id="std-sys-Fs-copy_file"><a class="ref-name" href="#std-sys-Fs-copy_file">std.sys.Fs.copy_file</a></div>

```blood sig
pub fn std.sys.Fs.copy_file(from: str, to: str) -> u64 needs { std.sys.Fs } fails { std.sys.IoError }
```

Copies the file at `from` to `to` through [`std.sys.Fs`](std-sys.html#std-sys-Fs) with default [`std.sys.CopyOptions`](std-sys.html#std-sys-CopyOptions) (`Replace` + `Preserve`), returning the byte count copied.

<div class="ref-item" id="std-sys-Fs-create_dir"><a class="ref-name" href="#std-sys-Fs-create_dir">std.sys.Fs.create_dir</a></div>

```blood sig
pub fn std.sys.Fs.create_dir(path: str) needs { std.sys.Fs } fails { std.sys.IoError }
```

Creates one directory through `std.sys.Fs.create_dir_mode` with mode `0777` before umask.

<div class="ref-item" id="std-sys-Fs-create_dir_os"><a class="ref-name" href="#std-sys-Fs-create_dir_os">std.sys.Fs.create_dir_os</a></div>

```blood sig
pub fn std.sys.Fs.create_dir_os(path: std.path.OsPath) needs { std.sys.Fs } fails { std.sys.IoError }
```

Creates directory at lossless `OsPath` `path` with default mode `0777` masked by umask.

<div class="ref-item" id="std-sys-Fs-lstat"><a class="ref-name" href="#std-sys-Fs-lstat">std.sys.Fs.lstat</a></div>

```blood sig
pub fn std.sys.Fs.lstat(path: str) -> std.sys.Stat needs { std.sys.Fs } fails { std.sys.IoError }
```

The metadata of the entry at `path` itself, never of what a symbolic link points to: a link answers `kind = FileKind.Symlink`, which is how `needs { std.sys.Fs }` code tells a link from its target.

<div class="ref-item" id="std-sys-Fs-open_os"><a class="ref-name" href="#std-sys-Fs-open_os">std.sys.Fs.open_os</a></div>

```blood sig
pub fn std.sys.Fs.open_os(path: std.path.OsPath, how: std.sys.OpenHow) -> std.os.Fd needs { std.sys.Fs } fails { std.sys.IoError }
```

Opens lossless `OsPath` `path` as `how` asks (permission bits `0644` when creating a file), routing strictly through the active [`std.sys.Fs`](std-sys.html#std-sys-Fs) layer with zero direct `Libc` bypass.

<div class="ref-item" id="std-sys-Fs-read_exact_at"><a class="ref-name" href="#std-sys-Fs-read_exact_at">std.sys.Fs.read_exact_at</a></div>

```blood sig
pub fn std.sys.Fs.read_exact_at(fd: std.os.Fd, at: u64, len: u64) -> Vec<u8> needs { std.sys.Fs } fails { std.sys.IoError }
```

Reads exactly `len` bytes at file offset `at` (`pread`), answering a failure instead of a short buffer: fewer bytes than asked means the file ended, reported as `IoKind.UnexpectedEof`, while a real `EIO` keeps its own kind.

<div class="ref-item" id="std-sys-Fs-read_os"><a class="ref-name" href="#std-sys-Fs-read_os">std.sys.Fs.read_os</a></div>

```blood sig
pub fn std.sys.Fs.read_os(path: std.path.OsPath) -> std.Vec<u8> needs { std.sys.Fs } fails { std.sys.IoError }
```

Reads the whole file at lossless `OsPath` `path` through `std.sys.Fs.read_into_os`.

<div class="ref-item" id="std-sys-Fs-read_regular_bounded"><a class="ref-name" href="#std-sys-Fs-read_regular_bounded">std.sys.Fs.read_regular_bounded</a></div>

```blood sig
pub fn std.sys.Fs.read_regular_bounded(path: str, max_bytes: u64) -> std.bytes.Bytes needs { std.sys.Fs } fails { std.sys.IoError }
```

Reads the regular file at `path` (following symbolic links) into one `Bytes` when its byte length is at most `max_bytes`, routing strictly through [`std.sys.Fs`](std-sys.html#std-sys-Fs).

<div class="ref-item" id="std-sys-Fs-read_regular_bounded_nofollow"><a class="ref-name" href="#std-sys-Fs-read_regular_bounded_nofollow">std.sys.Fs.read_regular_bounded_nofollow</a></div>

```blood sig
pub fn std.sys.Fs.read_regular_bounded_nofollow(path: str, max_bytes: u64) -> std.bytes.Bytes needs { std.sys.Fs } fails { std.sys.IoError }
```

Like [`std.sys.Fs.read_regular_bounded`](std-sys.html#std-sys-Fs-read_regular_bounded), but opens `path` with `std.sys.OpenHow.ReadNonBlockNoFollow` so a symbolic link at the final path component is refused instead of followed (matching `O_NOFOLLOW`; symlinked parent directories are still traversed by the OS).

<div class="ref-item" id="std-sys-Fs-read_text_os"><a class="ref-name" href="#std-sys-Fs-read_text_os">std.sys.Fs.read_text_os</a></div>

```blood sig
pub fn std.sys.Fs.read_text_os(path: std.path.OsPath) -> str needs { std.sys.Fs } fails { std.sys.IoError, std.Malformed }
```

Reads and UTF-8 validates the whole file at lossless `OsPath` `path` through `std.sys.Fs.read_into_os`, transferring the read buffer without copying.

<div class="ref-item" id="std-sys-Fs-with_lock"><a class="ref-name" href="#std-sys-Fs-with_lock">std.sys.Fs.with_lock</a></div>

```blood sig
pub fn std.sys.Fs.with_lock<R>(path: str, mode: std.os.FlockMode, f: || -> R from { f } fails E) -> R needs { std.sys.Fs } fails { std.sys.IoError, E }
```

Holds advisory lock `mode` on `path` (opened `ReadWriteCreateNoFollow`, so a lock file may be new without following a trailing symlink, and verified via `std.sys.Fs.stat_fd` to be a regular file before locking) for exactly the call to `f`: the lock is taken before `f` runs and released by `defer` on every exit, including a failing `f`, before the descriptor is closed.

<div class="ref-item" id="std-sys-Fs-write_atomic"><a class="ref-name" href="#std-sys-Fs-write_atomic">std.sys.Fs.write_atomic</a></div>

```blood sig
pub fn std.sys.Fs.write_atomic(path: str, bytes: [u8]) needs { std.sys.Fs } fails { std.sys.IoError }
```

Atomically replaces `path` with `bytes` through [`std.sys.Fs`](std-sys.html#std-sys-Fs): creates a sibling temp file (`OpenHow.CreateNew` / `O_EXCL`, mode `0644` masked by `umask`) seeded via `std.sys.Fs.temp_seed`, writes all of `bytes`, closes it, and renames it over `path` (replacing a symlink without following it).

<div class="ref-item" id="std-sys-Fs-write_atomic_os"><a class="ref-name" href="#std-sys-Fs-write_atomic_os">std.sys.Fs.write_atomic_os</a></div>

```blood sig
pub fn std.sys.Fs.write_atomic_os(path: std.path.OsPath, bytes: [u8]) needs { std.sys.Fs } fails { std.sys.IoError }
```

Atomically replaces lossless `OsPath` `path` with `bytes` purely through [`std.sys.Fs`](std-sys.html#std-sys-Fs): creates an exclusive sibling temp file (`OpenHow.CreateNew`, mode `0644`) seeded via `std.sys.Fs.temp_seed`, writes `bytes`, closes it, and renames it over `path`.

<div class="ref-item" id="std-sys-Fs-write_durable"><a class="ref-name" href="#std-sys-Fs-write_durable">std.sys.Fs.write_durable</a></div>

```blood sig
pub fn std.sys.Fs.write_durable(path: str, bytes: [u8], mode: std.os.SyncMode) needs { std.sys.Fs } fails { std.sys.IoError }
```

Durably replaces `path` with `bytes`: an exclusive sibling temp seeded by `std.sys.Fs.temp_seed`, `write_all`, a file flush as `mode` asks (`std.sys.Fs.sync`), **close before rename** so Windows renames a closed handle, the atomic rename, and finally a parent-directory flush (`std.sys.Fs.sync_dir_os`).

<div class="ref-item" id="std-sys-Fs-write_durable_os"><a class="ref-name" href="#std-sys-Fs-write_durable_os">std.sys.Fs.write_durable_os</a></div>

```blood sig
pub fn std.sys.Fs.write_durable_os(path: std.path.OsPath, bytes: [u8], mode: std.os.SyncMode) needs { std.sys.Fs } fails { std.sys.IoError }
```

Lossless `OsPath` form of [`std.sys.Fs.write_durable`](std-sys.html#std-sys-Fs-write_durable), preserving non-UTF-8 names while reporting `path.display_safe()` in failures.

<div class="ref-item" id="std-sys-open_flags"><a class="ref-name" href="#std-sys-open_flags">std.sys.open_flags</a></div>

```blood sig
pub fn std.sys.open_flags(how: std.sys.OpenHow) -> i32
```

The `open` flags `how` names; `std.os.open` adds close-on-exec.

<div class="ref-item" id="std-sys-os_path_vkey"><a class="ref-name" href="#std-sys-os_path_vkey">std.sys.os_path_vkey</a></div>

```blood sig
pub fn std.sys.os_path_vkey(path: std.path.OsPath) -> str fails { std.sys.IoError }
```

Bijective virtual path key for in-memory/simulated `std.sys.Fs` layers: - Rejects embedded NUL bytes with `IoKind.Invalid` (`path.display_safe()`).

<div class="ref-item" id="std-sys-resolve_needs_cwd_in"><a class="ref-name" href="#std-sys-resolve_needs_cwd_in">std.sys.resolve_needs_cwd_in</a></div>

```blood sig
pub fn std.sys.resolve_needs_cwd_in(flavor: std.path.PathFlavor, path: str) -> bool
```

Whether resolving `path` under `flavor` requires the current working directory as `base`.

<div class="ref-item" id="std-sys-set_file_mode"><a class="ref-name" href="#std-sys-set_file_mode">std.sys.set_file_mode</a></div>

```blood sig
pub fn std.sys.set_file_mode(fd: std.os.Fd, mode: u32) needs { std.sys.Fs } fails { std.sys.IoError }
```

Sets the permission bits of the open file `fd` to `mode & 0o7777` without applying the process `umask`, gated on the active [`std.sys.Fs`](std-sys.html#std-sys-Fs) layer.

<div class="ref-item" id="std-sys-Stat-file_id"><a class="ref-name" href="#std-sys-Stat-file_id">std.sys.Stat.file_id</a></div>

```blood sig
pub fn std.sys.Stat.file_id(st: std.sys.Stat) -> Option<std.sys.FileId>
```

An all-zero file number is unavailable, even on a known device.

<div class="ref-item" id="std-sys-write_text"><a class="ref-name" href="#std-sys-write_text">std.sys.write_text</a></div>

```blood sig
pub fn std.sys.write_text(path: str, text: str) needs { std.sys.Fs } fails { std.sys.IoError }
```

Atomically writes UTF-8 `text` to `path` through `std.sys.Fs.write`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Show for std.sys.FileKind</code> <code>std.Eq for std.sys.AtomicCommitError</code> <code>std.Eq for std.sys.CopyMode</code> <code>std.Eq for std.sys.CopyOptions</code> <code>std.Eq for std.sys.CopyOverwrite</code> <code>std.Eq for std.sys.DirEntry</code> <code>Eq for std.sys.FileId</code> <code>std.Eq for std.sys.FileKind</code> <code>std.Eq for std.sys.FileTime</code> <code>std.Eq for std.sys.OpenHow</code> <code>std.Eq for std.sys.Stat</code> <code>std.Show for std.sys.AtomicCommitError</code> <code>std.Show for std.sys.DirEntry</code> <code>std.Show for std.sys.FileTime</code> <code>std.Show for std.sys.Stat</code></p>


## std/sys/fs/os.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="std-sys-FsSys"><a class="ref-name" href="#std-sys-FsSys">std.sys.FsSys</a></div>

```blood sig
pub shareable extern service std.sys.FsSys
```

The filesystem calls past `std.os.Libc`: the ones `std.sys.SystemFs` makes, and `link`, which a caller reaches directly to give a file's bytes a second name.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-os-SelfBuf"><a class="ref-name" href="#std-os-SelfBuf">std.os.SelfBuf</a></div>

```blood sig
pub struct std.os.SelfBuf
```

The record `_NSGetExecutablePath` fills: the path's bytes, NUL-terminated.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-os-FlockMode"><a class="ref-name" href="#std-os-FlockMode">std.os.FlockMode</a></div>

```blood sig
pub enum std.os.FlockMode
```

An advisory lock ask: whole-file (`flock`) or non-blocking Open File Description byte-range (`fcntl` `F_OFD_SETLK` / `F_OFD_GETLK`) operations.

<div class="ref-item" id="std-os-SyncMode"><a class="ref-name" href="#std-os-SyncMode">std.os.SyncMode</a></div>

```blood sig
pub enum std.os.SyncMode
```

How hard a flush pushes the file's bytes out: `Ordered` lands the data blocks in a crash-consistent order for a fraction of the stable flush's cost (Linux `fdatasync`, macOS `F_BARRIERFSYNC`); `Stable` also pushes metadata through the drive's own cache (Linux `fsync`, macOS `F_FULLFSYNC` — `std.os.sync`).

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-os-F_BARRIERFSYNC"><a class="ref-name" href="#std-os-F_BARRIERFSYNC">std.os.F_BARRIERFSYNC</a></div>

```blood sig
pub const std.os.F_BARRIERFSYNC: i32
```

Darwin's `fcntl` command that orders a file's data blocks without the drive-cache flush `F_FULLFSYNC` does: the ordered half of `std.os.sync_as` there.

<div class="ref-item" id="std-os-F_FULLFSYNC"><a class="ref-name" href="#std-os-F_FULLFSYNC">std.os.F_FULLFSYNC</a></div>

```blood sig
pub const std.os.F_FULLFSYNC: i32
```

<div class="ref-item" id="std-os-F_GETFL"><a class="ref-name" href="#std-os-F_GETFL">std.os.F_GETFL</a></div>

```blood sig
pub const std.os.F_GETFL: i32
```

<div class="ref-item" id="std-os-F_OFD_GETLK"><a class="ref-name" href="#std-os-F_OFD_GETLK">std.os.F_OFD_GETLK</a></div>

```blood sig
pub const std.os.F_OFD_GETLK: i32
```

Open File Description (`OFD`) advisory byte-range lock `fcntl` commands and lock types (`<fcntl.h>` on Linux 3.15+, `<sys/fcntl.h>` on Darwin 10.12+).

<div class="ref-item" id="std-os-F_OFD_SETLK"><a class="ref-name" href="#std-os-F_OFD_SETLK">std.os.F_OFD_SETLK</a></div>

```blood sig
pub const std.os.F_OFD_SETLK: i32
```

<div class="ref-item" id="std-os-F_PREALLOCATE"><a class="ref-name" href="#std-os-F_PREALLOCATE">std.os.F_PREALLOCATE</a></div>

```blood sig
pub const std.os.F_PREALLOCATE: i32
```

Darwin's `fcntl` command that preallocates backing storage (`<sys/fcntl.h>`).

<div class="ref-item" id="std-os-F_RDLCK"><a class="ref-name" href="#std-os-F_RDLCK">std.os.F_RDLCK</a></div>

```blood sig
pub const std.os.F_RDLCK: i32
```

<div class="ref-item" id="std-os-F_SETFD"><a class="ref-name" href="#std-os-F_SETFD">std.os.F_SETFD</a></div>

```blood sig
pub const std.os.F_SETFD: i32
```

`fcntl` commands for reading and setting a descriptor's flags, the `FD_CLOEXEC` flag `F_SETFD` sets on one, and one that flushes a file through the drive's own write cache.

<div class="ref-item" id="std-os-F_SETFL"><a class="ref-name" href="#std-os-F_SETFL">std.os.F_SETFL</a></div>

```blood sig
pub const std.os.F_SETFL: i32
```

<div class="ref-item" id="std-os-F_UNLCK"><a class="ref-name" href="#std-os-F_UNLCK">std.os.F_UNLCK</a></div>

```blood sig
pub const std.os.F_UNLCK: i32
```

<div class="ref-item" id="std-os-F_WRLCK"><a class="ref-name" href="#std-os-F_WRLCK">std.os.F_WRLCK</a></div>

```blood sig
pub const std.os.F_WRLCK: i32
```

<div class="ref-item" id="std-os-FD_CLOEXEC"><a class="ref-name" href="#std-os-FD_CLOEXEC">std.os.FD_CLOEXEC</a></div>

```blood sig
pub const std.os.FD_CLOEXEC: i32
```

<div class="ref-item" id="std-os-IO_MAX"><a class="ref-name" href="#std-os-IO_MAX">std.os.IO_MAX</a></div>

```blood sig
pub const std.os.IO_MAX: u64
```

The most bytes one `read` or `write` call asks for: macOS rejects counts over `INT_MAX` and Linux caps one call at `0x7ffff000`, so bigger transfers go in chunks.

<div class="ref-item" id="std-os-LOCK_EX"><a class="ref-name" href="#std-os-LOCK_EX">std.os.LOCK_EX</a></div>

```blood sig
pub const std.os.LOCK_EX: i32
```

<div class="ref-item" id="std-os-LOCK_NB"><a class="ref-name" href="#std-os-LOCK_NB">std.os.LOCK_NB</a></div>

```blood sig
pub const std.os.LOCK_NB: i32
```

<div class="ref-item" id="std-os-LOCK_SH"><a class="ref-name" href="#std-os-LOCK_SH">std.os.LOCK_SH</a></div>

```blood sig
pub const std.os.LOCK_SH: i32
```

`flock` operations, the same four values on Darwin and Linux.

<div class="ref-item" id="std-os-LOCK_UN"><a class="ref-name" href="#std-os-LOCK_UN">std.os.LOCK_UN</a></div>

```blood sig
pub const std.os.LOCK_UN: i32
```

<div class="ref-item" id="std-os-O_APPEND"><a class="ref-name" href="#std-os-O_APPEND">std.os.O_APPEND</a></div>

```blood sig
pub const std.os.O_APPEND: i32
```

<div class="ref-item" id="std-os-O_CLOEXEC"><a class="ref-name" href="#std-os-O_CLOEXEC">std.os.O_CLOEXEC</a></div>

```blood sig
pub const std.os.O_CLOEXEC: i32
```

<div class="ref-item" id="std-os-O_CREAT"><a class="ref-name" href="#std-os-O_CREAT">std.os.O_CREAT</a></div>

```blood sig
pub const std.os.O_CREAT: i32
```

<div class="ref-item" id="std-os-O_EXCL"><a class="ref-name" href="#std-os-O_EXCL">std.os.O_EXCL</a></div>

```blood sig
pub const std.os.O_EXCL: i32
```

<div class="ref-item" id="std-os-O_EXLOCK"><a class="ref-name" href="#std-os-O_EXLOCK">std.os.O_EXLOCK</a></div>

```blood sig
pub const std.os.O_EXLOCK: i32
```

Darwin's `open` flag that takes `flock(LOCK_EX)` on the file as it opens it.

<div class="ref-item" id="std-os-O_NONBLOCK"><a class="ref-name" href="#std-os-O_NONBLOCK">std.os.O_NONBLOCK</a></div>

```blood sig
pub const std.os.O_NONBLOCK: i32
```

<div class="ref-item" id="std-os-O_RDONLY"><a class="ref-name" href="#std-os-O_RDONLY">std.os.O_RDONLY</a></div>

```blood sig
pub const std.os.O_RDONLY: i32
```

Constants for the calls below: one value where Darwin and Linux agree, else chosen by `std.os.linux()`.

<div class="ref-item" id="std-os-O_RDWR"><a class="ref-name" href="#std-os-O_RDWR">std.os.O_RDWR</a></div>

```blood sig
pub const std.os.O_RDWR: i32
```

<div class="ref-item" id="std-os-O_TRUNC"><a class="ref-name" href="#std-os-O_TRUNC">std.os.O_TRUNC</a></div>

```blood sig
pub const std.os.O_TRUNC: i32
```

<div class="ref-item" id="std-os-O_WRONLY"><a class="ref-name" href="#std-os-O_WRONLY">std.os.O_WRONLY</a></div>

```blood sig
pub const std.os.O_WRONLY: i32
```

<div class="ref-item" id="std-os-RENAME_EXCHANGE"><a class="ref-name" href="#std-os-RENAME_EXCHANGE">std.os.RENAME_EXCHANGE</a></div>

```blood sig
pub const std.os.RENAME_EXCHANGE: u32
```

Linux `renameat2(2)` flag that atomically exchanges two existing entries (`<linux/fs.h>`).

<div class="ref-item" id="std-os-RENAME_SWAP"><a class="ref-name" href="#std-os-RENAME_SWAP">std.os.RENAME_SWAP</a></div>

```blood sig
pub const std.os.RENAME_SWAP: u32
```

Darwin `renamex_np(2)` / `renameatx_np(2)` flag that atomically exchanges two existing entries (`<sys/stdio.h>`).

<div class="ref-item" id="std-os-SELF_BUF_LEN"><a class="ref-name" href="#std-os-SELF_BUF_LEN">std.os.SELF_BUF_LEN</a></div>

```blood sig
pub const std.os.SELF_BUF_LEN: u32
```

The bytes `std.os.SelfBuf` holds — the count `_NSGetExecutablePath` is offered.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-os-clone_file_fd_to_path"><a class="ref-name" href="#std-os-clone_file_fd_to_path">std.os.clone_file_fd_to_path</a></div>

```blood sig
pub fn std.os.clone_file_fd_to_path(src_fd: std.os.Fd, dst_path: str) -> bool needs { std.os.Libc } fails { std.os.Errno }
```

Clones the file open as `src_fd` to the new path `dst_path` in one call on macOS (`fclonefileat`, which shares the bytes copy-on-write and copies the source's mode too).

<div class="ref-item" id="std-os-clone_unsupported"><a class="ref-name" href="#std-os-clone_unsupported">std.os.clone_unsupported</a></div>

```blood sig
pub fn std.os.clone_unsupported(code: i32) -> bool
```

Whether a failed `fclonefileat` means this host or file system cannot clone a file, so the caller copies the bytes instead: a cross-device pair (`EXDEV`), a file system or kernel without cloning (`ENOTSUP`, `EINVAL`, `ENOSYS`), or a permission only the clone needs (`EACCES`, `EPERM`).

<div class="ref-item" id="std-os-close_quiet"><a class="ref-name" href="#std-os-close_quiet">std.os.close_quiet</a></div>

```blood sig
pub fn std.os.close_quiet(move fd: std.os.Fd) needs { std.os.Libc }
```

Closes `fd` on an error cleanup path, ignoring any secondary `close` error so the caller's original `Errno` is preserved.

<div class="ref-item" id="std-os-copy_file_range_all"><a class="ref-name" href="#std-os-copy_file_range_all">std.os.copy_file_range_all</a></div>

```blood sig
pub fn std.os.copy_file_range_all(src_fd: std.os.Fd, dst_fd: std.os.Fd) -> Option<u64> needs { std.os.Libc } fails { std.os.Errno }
```

Copies all of `src_fd`'s remaining bytes into `dst_fd` in the kernel (`copy_file_range`), answering the byte count, or `None` when the first call says this pair cannot be copied that way ([`std.os.copy_range_unsupported`](std-sys.html#std-os-copy_range_unsupported)) and the caller must stream the bytes instead.

<div class="ref-item" id="std-os-copy_range_unsupported"><a class="ref-name" href="#std-os-copy_range_unsupported">std.os.copy_range_unsupported</a></div>

```blood sig
pub fn std.os.copy_range_unsupported(code: i32) -> bool
```

Whether a failed `copy_file_range` means the kernel cannot copy this pair, so the caller streams the bytes instead: a cross-device pair (`EXDEV`), a kernel or file system without the call (`ENOSYS`, `ENOTSUP`, `EINVAL`), or a seccomp/container sandbox blocking it (`EPERM`).

<div class="ref-item" id="std-os-current_pid"><a class="ref-name" href="#std-os-current_pid">std.os.current_pid</a></div>

```blood sig
pub fn std.os.current_pid() -> u32
```

Returns the current process identifier across all targets: Win32 `GetCurrentProcessId` on Windows, POSIX `getpid` on Linux/macOS, and `0` on WASM.

<div class="ref-item" id="std-os-exchange"><a class="ref-name" href="#std-os-exchange">std.os.exchange</a></div>

```blood sig
pub fn std.os.exchange(from: str, to: str) needs { std.os.Libc } fails { std.os.Errno }
```

Atomically exchanges the directory entries at `from` and `to` without following a trailing symbolic link on either path (`syscall(SYS_renameat2, AT_FDCWD, ..., RENAME_EXCHANGE)` on Linux; `renamex_np(..., RENAME_SWAP)` on macOS), retrying `EINTR`.

<div class="ref-item" id="std-os-fchmod"><a class="ref-name" href="#std-os-fchmod">std.os.fchmod</a></div>

```blood sig
pub fn std.os.fchmod(raw_fd: i32, mode: u32) needs { std.os.Libc } fails { std.os.Errno }
```

Sets POSIX permission bits `mode` on open descriptor `raw_fd` (or maps write bits to `FILE_ATTRIBUTE_READONLY` on Windows regular files, no-op on directories), retrying `EINTR`.

<div class="ref-item" id="std-os-flock"><a class="ref-name" href="#std-os-flock">std.os.flock</a></div>

```blood sig
pub fn std.os.flock(fd: std.os.Fd, mode: std.os.FlockMode) needs { std.os.Libc } fails { std.os.Errno }
```

Takes or probes the advisory lock `mode` names on the file open as `fd`.

<div class="ref-item" id="std-os-flock_flags"><a class="ref-name" href="#std-os-flock_flags">std.os.flock_flags</a></div>

```blood sig
pub fn std.os.flock_flags(mode: std.os.FlockMode) -> i32
```

The `flock` operation `mode` names — public, like `std.os.full_sync_unsupported`, so a test can read the rule the raw `std.os.Libc.flock` flags spell (`0` for byte-range `fcntl` asks).

<div class="ref-item" id="std-os-full_sync_unsupported"><a class="ref-name" href="#std-os-full_sync_unsupported">std.os.full_sync_unsupported</a></div>

```blood sig
pub fn std.os.full_sync_unsupported(code: i32) -> bool
```

Whether a full flush that failed with `code` means the file system has none (`EINVAL`, `ENOTSUP`), so a plain `fsync` is the right fallback.

<div class="ref-item" id="std-os-io_end"><a class="ref-name" href="#std-os-io_end">std.os.io_end</a></div>

```blood sig
pub fn std.os.io_end(at: u64, end: u64) -> u64
```

The end of the next chunk of `at..end` one `read` or `write` call may take, at most `std.os.IO_MAX` bytes past `at`.

<div class="ref-item" id="std-os-link"><a class="ref-name" href="#std-os-link">std.os.link</a></div>

```blood sig
pub fn std.os.link(from: str, to: str) needs { std.os.Libc } fails { std.os.Errno }
```

Gives `to` a second name for the file at `from`, one directory entry of the same bytes, and fails `EEXIST` when `to` already stands: the atomic publish of `FailIfExists`, where `rename` would replace.

<div class="ref-item" id="std-os-mkdir"><a class="ref-name" href="#std-os-mkdir">std.os.mkdir</a></div>

```blood sig
pub fn std.os.mkdir(path: str, mode: u32) needs { std.os.Libc } fails { std.os.Errno }
```

Creates a single directory at `path` with POSIX permission bits `mode` (ignored on Windows).

<div class="ref-item" id="std-os-mmap_ro"><a class="ref-name" href="#std-os-mmap_ro">std.os.mmap_ro</a></div>

```blood sig
pub fn std.os.mmap_ro(path: str) -> std.ReadMap needs { std.os.Libc } fails { std.os.Errno }
```

A read-only memory-mapped view of the whole file at `path`: its bytes without reading them, each `byte` and `read_slice` answered by the host's page cache, handed back with `ReadMap.close`.

<div class="ref-item" id="std-os-mmap_ro_bytes"><a class="ref-name" href="#std-os-mmap_ro_bytes">std.os.mmap_ro_bytes</a></div>

```blood sig
pub fn std.os.mmap_ro_bytes(path: [u8]) -> std.ReadMap needs { std.os.Libc } fails { std.os.Errno }
```

Read-only memory-mapped view of the regular file at raw OS-byte `path`, closing the descriptor before returning.

<div class="ref-item" id="std-os-mmap_ro_prefix"><a class="ref-name" href="#std-os-mmap_ro_prefix">std.os.mmap_ro_prefix</a></div>

```blood sig
pub fn std.os.mmap_ro_prefix(path: str, prefix: u64) -> std.ReadMap needs { std.os.Libc } fails { std.os.Errno }
```

Maps ONLY the first `prefix` bytes of `path` read-only (`PROT_READ | MAP_PRIVATE`), failing `EINVAL` if the file is shorter than `prefix` or not a regular file.

<div class="ref-item" id="std-os-open"><a class="ref-name" href="#std-os-open">std.os.open</a></div>

```blood sig
pub fn std.os.open(path: str, flags: i32, mode: u32) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

Opens `path` with `open` `flags` (`O_*`), creating it with permission bits `mode` when `flags` has `O_CREAT`.

<div class="ref-item" id="std-os-preallocate"><a class="ref-name" href="#std-os-preallocate">std.os.preallocate</a></div>

```blood sig
pub fn std.os.preallocate(fd: std.os.Fd, len: u64) needs { std.os.Libc } fails { std.os.Errno }
```

Reserves backing storage and extends regular file `fd` to `len` bytes when shorter: Linux uses `posix_fallocate(fd, 0, len)` over `[0, len)`, while macOS uses `fcntl(F_PREALLOCATE)` with `F_PEOFPOSMODE` + `ftruncate`, reserving `[cur, len)` past EOF (where `cur` is the current size) without materializing pre-existing sparse holes (so `cur >= len` is a no-op after validation, and a failed `ftruncate` trims best-effort back to `cur`).

<div class="ref-item" id="std-os-read"><a class="ref-name" href="#std-os-read">std.os.read</a></div>

```blood sig
pub fn std.os.read(fd: std.os.Fd, mut buf: [u8]) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Reads once from `fd` into `buf` and returns how many bytes it read (`0` on an empty `buf` or at end of file).

<div class="ref-item" id="std-os-read_file"><a class="ref-name" href="#std-os-read_file">std.os.read_file</a></div>

```blood sig
pub fn std.os.read_file(path: str, mut into: std.bytes.Bytes) needs { std.os.Libc } fails { std.os.Errno }
```

Appends the whole of the file at `path` to `into`.

<div class="ref-item" id="std-os-read_file_bytes"><a class="ref-name" href="#std-os-read_file_bytes">std.os.read_file_bytes</a></div>

```blood sig
pub fn std.os.read_file_bytes(path: [u8], mut into: std.bytes.Bytes) needs { std.os.Libc } fails { std.os.Errno }
```

Appends the whole of the file at raw OS-byte `path` to `into`.

<div class="ref-item" id="std-os-read_stdin"><a class="ref-name" href="#std-os-read_stdin">std.os.read_stdin</a></div>

```blood sig
pub fn std.os.read_stdin(mut into: std.bytes.Bytes) needs { std.os.Libc } fails { std.os.Errno }
```

Appends all of standard input (descriptor 0) to `into`, reading until end of file, from a pipe, a file or a terminal alike.

<div class="ref-item" id="std-os-regular_file_size"><a class="ref-name" href="#std-os-regular_file_size">std.os.regular_file_size</a></div>

```blood sig
pub fn std.os.regular_file_size(fd: std.os.Fd) -> u64 needs { std.os.Libc }
```

The size of the regular file open as `fd` (`fstat`), or `0` when it is not a regular file or `fstat` fails, as for a pipe.

<div class="ref-item" id="std-os-rename"><a class="ref-name" href="#std-os-rename">std.os.rename</a></div>

```blood sig
pub fn std.os.rename(from: str, to: str) needs { std.os.Libc } fails { std.os.Errno }
```

Moves `from` to `to` in one step, replacing any file at `to`.

<div class="ref-item" id="std-os-rmdir"><a class="ref-name" href="#std-os-rmdir">std.os.rmdir</a></div>

```blood sig
pub fn std.os.rmdir(path: str) needs { std.os.Libc } fails { std.os.Errno }
```

Removes an empty directory at `path`.

<div class="ref-item" id="std-os-self_end"><a class="ref-name" href="#std-os-self_end">std.os.self_end</a></div>

```blood sig
pub fn std.os.self_end(b: std.os.SelfBuf) -> Option<u64>
```

The place of the first NUL among `b`'s bytes, or none: `_NSGetExecutablePath` writes no length back on success, so the path is the bytes before that NUL.

<div class="ref-item" id="std-os-self_path"><a class="ref-name" href="#std-os-self_path">std.os.self_path</a></div>

```blood sig
pub fn std.os.self_path() -> str needs { std.os.Libc } fails { std.os.Errno }
```

The running program's own path as the platform states it: `/proc/self/exe` on Linux, read like any link (`read_link_text`; not UTF-8 fails `EINVAL`), `_NSGetExecutablePath` canonicalized through symlink resolution on macOS.

<div class="ref-item" id="std-os-sync"><a class="ref-name" href="#std-os-sync">std.os.sync</a></div>

```blood sig
pub fn std.os.sync(fd: std.os.Fd) needs { std.os.Libc } fails { std.os.Errno }
```

Flushes `fd`'s written bytes to stable storage: `fsync` on Linux, `fcntl(F_FULLFSYNC)` on macOS, and `FlushFileBuffers` on Windows.

<div class="ref-item" id="std-os-sync_as"><a class="ref-name" href="#std-os-sync_as">std.os.sync_as</a></div>

```blood sig
pub fn std.os.sync_as(fd: std.os.Fd, mode: std.os.SyncMode) needs { std.os.Libc } fails { std.os.Errno }
```

Flushes `fd`'s written bytes as `mode` asks: the ordered data flush, or the stable one.

<div class="ref-item" id="std-os-sync_dir"><a class="ref-name" href="#std-os-sync_dir">std.os.sync_dir</a></div>

```blood sig
pub fn std.os.sync_dir(dir: str) needs { std.os.Libc } fails { std.os.Errno }
```

Flushes directory `dir` (`""` is the working directory), so an entry a `rename` changed in it survives a crash.

<div class="ref-item" id="std-os-sync_dir_bytes"><a class="ref-name" href="#std-os-sync_dir_bytes">std.os.sync_dir_bytes</a></div>

```blood sig
pub fn std.os.sync_dir_bytes(dir: [u8]) needs { std.os.Libc } fails { std.os.Errno }
```

Flushes directory at raw OS-byte `dir` (`b""` is the working directory `b"."`).

<div class="ref-item" id="std-os-sync_ordered"><a class="ref-name" href="#std-os-sync_ordered">std.os.sync_ordered</a></div>

```blood sig
pub fn std.os.sync_ordered(fd: std.os.Fd) needs { std.os.Libc } fails { std.os.Errno }
```

The ordered flush `std.os.sync_as`'s `Ordered` asks for: `fdatasync` on Linux, `fcntl(F_BARRIERFSYNC)` on macOS, `FlushFileBuffers` on Windows.

<div class="ref-item" id="std-os-unlink"><a class="ref-name" href="#std-os-unlink">std.os.unlink</a></div>

```blood sig
pub fn std.os.unlink(path: str) needs { std.os.Libc } fails { std.os.Errno }
```

<div class="ref-item" id="std-os-unlink_quiet"><a class="ref-name" href="#std-os-unlink_quiet">std.os.unlink_quiet</a></div>

```blood sig
pub fn std.os.unlink_quiet(path: str) needs { std.os.Libc }
```

Unlinks `path` on an error cleanup path, ignoring any secondary `unlink` error.

<div class="ref-item" id="std-os-write_all"><a class="ref-name" href="#std-os-write_all">std.os.write_all</a></div>

```blood sig
pub fn std.os.write_all(fd: std.os.Fd, bytes: [u8]) needs { std.os.Libc } fails { std.os.Errno }
```

Writes all of `bytes` to `fd`, writing again after each short write.

<div class="ref-item" id="std-os-write_raw_all"><a class="ref-name" href="#std-os-write_raw_all">std.os.write_raw_all</a></div>

```blood sig
pub fn std.os.write_raw_all(raw: i32, bytes: [u8]) needs { std.os.Libc } fails { std.os.Errno }
```

Writes all of `bytes` to raw descriptor `raw`, retrying `EINTR` and continuing short writes.

<div class="ref-item" id="std-sys-mmap_shm_rw_fd"><a class="ref-name" href="#std-sys-mmap_shm_rw_fd">std.sys.mmap_shm_rw_fd</a></div>

```blood sig
pub fn std.sys.mmap_shm_rw_fd(fd: std.os.Fd) -> std.SharedReadWriteMap needs { std.sys.Fs } fails { std.sys.IoError }
```

Maps the regular file open as `fd` read-write and shared (`PROT_READ | PROT_WRITE`, `MAP_SHARED`) over its current length as a [`std.SharedReadWriteMap`](std-sys.html#std-SharedReadWriteMap), through the active `std.sys.Fs` layer: only a descriptor that layer vouches for with `Fs.native_fd` maps, so [`std.sys.NativeFileFd`](std-sys.html#std-sys-NativeFileFd) stays an opaque witness and code without `Fs` maps nothing.

<div class="ref-item" id="std-sys-write_at_non_append_fd"><a class="ref-name" href="#std-sys-write_at_non_append_fd">std.sys.write_at_non_append_fd</a></div>

```blood sig
pub fn std.sys.write_at_non_append_fd(fd: std.os.Fd, at: u64, bytes: [u8]) -> u64 needs { std.sys.Fs } fails { std.sys.IoError }
```

Writes all of `bytes` to the file open as `fd` from offset `at`, as `Fs.write_at` does, but without its per-write `fcntl(F_GETFL)` append probe on a host descriptor.


## std/sys/fs/stat.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-os-DirListing"><a class="ref-name" href="#std-os-DirListing">std.os.DirListing</a></div>

```blood sig
pub struct std.os.DirListing
```

One directory listing as [`std.os.list_dir_lossless`](std-sys.html#std-os-list_dir_lossless) answers it: the entries whose names a `str` spells, and the raw bytes of every name it cannot.

<div class="ref-item" id="std-sys-CDirent"><a class="ref-name" href="#std-sys-CDirent">std.sys.CDirent</a></div>

```blood sig
pub struct std.sys.CDirent
```

A `struct dirent` record: Darwin's 1048-byte layout, which also holds Linux's 280-byte one.

<div class="ref-item" id="std-sys-CStat"><a class="ref-name" href="#std-sys-CStat">std.sys.CStat</a></div>

```blood sig
pub struct std.sys.CStat
```

`struct stat` as `std.sys.FsSys.lstat` fills it, kept as words because the field layout differs by OS (144 bytes on arm64 macOS, x86_64 Linux, and wasm32-wasi); `std.sys.stat_*` read it at the build target's offsets.

<div class="ref-item" id="std-sys-DirentLayout"><a class="ref-name" href="#std-sys-DirentLayout">std.sys.DirentLayout</a></div>

```blood sig
pub struct std.sys.DirentLayout
```

The `struct dirent` field offsets of the build target's kernel, one place: `entry_type` and the reader in this file index it.

<div class="ref-item" id="std-sys-DirSeek"><a class="ref-name" href="#std-sys-DirSeek">std.sys.DirSeek</a></div>

```blood sig
pub struct std.sys.DirSeek
```

The directory offset `std.sys.FsSys.getdirentries` keeps between calls (`long *basep`).

<div class="ref-item" id="std-sys-StatLayout"><a class="ref-name" href="#std-sys-StatLayout">std.sys.StatLayout</a></div>

```blood sig
pub struct std.sys.StatLayout
```

The `struct stat` field offsets of the build target's kernel, one place: every reader of a `struct stat` indexes it.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-os-list_dir"><a class="ref-name" href="#std-os-list_dir">std.os.list_dir</a></div>

```blood sig
pub fn std.os.list_dir(path: str) -> Vec<std.sys.DirEntry> needs { std.os.Libc } fails { std.os.Errno }
```

Lists the entries of `path` without sorting, skipping `.`, `..`, and non-UTF-8 names, for callers that scan large trees and filter or rank entries themselves.

<div class="ref-item" id="std-os-list_dir_lossless"><a class="ref-name" href="#std-os-list_dir_lossless">std.os.list_dir_lossless</a></div>

```blood sig
pub fn std.os.list_dir_lossless(path: str) -> std.os.DirListing needs { std.os.Libc } fails { std.os.Errno }
```

Lists `path` as [`std.os.list_dir`](std-sys.html#std-os-list_dir) does, and also returns the raw bytes of every name that is not valid UTF-8 (`invalid`), so a caller can report a name no `str` spells instead of losing it.

<div class="ref-item" id="std-os-lstat"><a class="ref-name" href="#std-os-lstat">std.os.lstat</a></div>

```blood sig
pub fn std.os.lstat(path: str) -> std.sys.CStat needs { std.os.Libc } fails { std.os.Errno }
```

Reads host metadata for `path` itself, including a symbolic link rather than its target.

<div class="ref-item" id="std-os-lstat_code"><a class="ref-name" href="#std-os-lstat_code">std.os.lstat_code</a></div>

```blood sig
pub fn std.os.lstat_code(path: str, mut st: std.sys.CStat) -> i32 needs { std.os.Libc }
```

`lstat`s `path` into `st`, which describes a symbolic link itself rather than its target: `0`, or the `errno` it failed with.

<div class="ref-item" id="std-stat_number"><a class="ref-name" href="#std-stat_number">std.stat_number</a></div>

```blood sig
fn std.stat_number(st: std.sys.CStat) -> std.sys.FileId
```

<div class="ref-item" id="std-stat_timespec_at"><a class="ref-name" href="#std-stat_timespec_at">std.stat_timespec_at</a></div>

```blood sig
fn std.stat_timespec_at(st: std.sys.CStat, at: u64) -> std.os.Timespec
```

<div class="ref-item" id="std-sys-cwd"><a class="ref-name" href="#std-sys-cwd">std.sys.cwd</a></div>

```blood sig
pub fn std.sys.cwd() -> str needs { std.sys.FsSys } fails { std.sys.IoError }
```

The process's working directory, absolute (`getcwd` / Win32 `GetCurrentDirectoryW`): a first 4096-byte ask, doubled while the host answers `ERANGE` up to `CWD_MAX_CAP` (`ENAMETOOLONG` past it), and any other refusal reported as the `errno` it is, naming `.`.

<div class="ref-item" id="std-sys-dirent_layout"><a class="ref-name" href="#std-sys-dirent_layout">std.sys.dirent_layout</a></div>

```blood sig
pub fn std.sys.dirent_layout() -> std.sys.DirentLayout
```

Chosen per target, in the shape of `std.sys.stat_layout`.

<div class="ref-item" id="std-sys-entry_type"><a class="ref-name" href="#std-sys-entry_type">std.sys.entry_type</a></div>

```blood sig
pub fn std.sys.entry_type(e: std.sys.CDirent) -> u8
```

The `d_type` of `e`: byte 20 on Darwin, byte 18 on Linux.

<div class="ref-item" id="std-sys-linux_stat_layout"><a class="ref-name" href="#std-sys-linux_stat_layout">std.sys.linux_stat_layout</a></div>

```blood sig
pub fn std.sys.linux_stat_layout(arch: std.os.CpuArch) -> std.sys.StatLayout
```

Linux's `struct stat` in words, per CPU: both share `st_dev` (0), `st_ino` (8), `st_size` (48), `st_blocks` (64), `st_atim` (72), `st_mtim` (88) and `st_ctim` (104); x86_64 puts 8B `st_nlink` at 16, 4B `st_mode` at 24 and 8B `st_rdev` at 40, whereas aarch64 puts 4B `st_mode` at 16, 4B `st_nlink` at 20 and 8B `st_rdev` at 32.

<div class="ref-item" id="std-sys-put_stat"><a class="ref-name" href="#std-sys-put_stat">std.sys.put_stat</a></div>

```blood sig
pub fn std.sys.put_stat(mut words: [i64; 18], mode: i64, size: i64)
```

Writes `mode` and `size` into `words` at the build target's `struct stat` offsets.

<div class="ref-item" id="std-sys-stat_atime"><a class="ref-name" href="#std-sys-stat_atime">std.sys.stat_atime</a></div>

```blood sig
pub fn std.sys.stat_atime(st: std.sys.CStat) -> std.os.Timespec
```

The `st_atim` of `st`: byte 32 on Darwin/Windows, byte 72 on Linux and WASM.

<div class="ref-item" id="std-sys-stat_birth"><a class="ref-name" href="#std-sys-stat_birth">std.sys.stat_birth</a></div>

```blood sig
pub fn std.sys.stat_birth(st: std.sys.CStat) -> Option<std.os.Timespec>
```

The `st_birthtim` of `st` (Darwin's `st_birthtimespec`, byte 80): when the entry itself was created, which a later write or a rename leaves alone.

<div class="ref-item" id="std-sys-stat_birth_of"><a class="ref-name" href="#std-sys-stat_birth_of">std.sys.stat_birth_of</a></div>

```blood sig
pub fn std.sys.stat_birth_of(st: std.sys.CStat, n: std.sys.StatLayout) -> Option<std.os.Timespec>
```

The `st_birthtim` of `st` at `n`'s offsets: the one decode of the birth word, for a caller that already holds the layout.

<div class="ref-item" id="std-sys-stat_blocks"><a class="ref-name" href="#std-sys-stat_blocks">std.sys.stat_blocks</a></div>

```blood sig
pub fn std.sys.stat_blocks(st: std.sys.CStat) -> i64
```

The `st_blocks` (512-byte blocks) of `st`: byte 104 on Darwin/Windows, byte 64 on Linux and WASM.

<div class="ref-item" id="std-sys-stat_ctime"><a class="ref-name" href="#std-sys-stat_ctime">std.sys.stat_ctime</a></div>

```blood sig
pub fn std.sys.stat_ctime(st: std.sys.CStat) -> std.os.Timespec
```

The `st_ctim` of `st`: byte 64 on Darwin/Windows, byte 104 on both Linux CPUs, and `wasi-libc`'s bytes 104/112 (`i64` sec, low `i32` nsec) on WASM.

<div class="ref-item" id="std-sys-stat_ctime_wasi"><a class="ref-name" href="#std-sys-stat_ctime_wasi">std.sys.stat_ctime_wasi</a></div>

```blood sig
pub fn std.sys.stat_ctime_wasi(st: std.sys.CStat) -> std.os.Timespec
```

Decodes `wasi-libc`'s `struct stat.st_ctim`: `tv_sec` (`i64`) at byte 104 (word 13) and `tv_nsec` (`long`, signed 32-bit) at byte 112 (low 32 bits of word 14, ignoring the 4-byte tail padding in the high half on little-endian `wasm32`).

<div class="ref-item" id="std-sys-stat_dev"><a class="ref-name" href="#std-sys-stat_dev">std.sys.stat_dev</a></div>

```blood sig
pub fn std.sys.stat_dev(st: std.sys.CStat) -> u64
```

POSIX st_dev or the full 64-bit Windows volume serial.

<div class="ref-item" id="std-sys-stat_flags"><a class="ref-name" href="#std-sys-stat_flags">std.sys.stat_flags</a></div>

```blood sig
pub fn std.sys.stat_flags(st: std.sys.CStat) -> u32
```

The `st_flags` of `st`: `u32` at byte 116 on Darwin, `0` on Linux and WASM.

<div class="ref-item" id="std-sys-stat_gid"><a class="ref-name" href="#std-sys-stat_gid">std.sys.stat_gid</a></div>

```blood sig
pub fn std.sys.stat_gid(st: std.sys.CStat) -> u32
```

The `st_gid` of `st`: byte 20 on Darwin/Windows (the high word beside `st_uid`), byte 32 (x86_64, WASM) or 28 (aarch64).

<div class="ref-item" id="std-sys-stat_ino"><a class="ref-name" href="#std-sys-stat_ino">std.sys.stat_ino</a></div>

```blood sig
pub fn std.sys.stat_ino(st: std.sys.CStat) -> u64
```

POSIX st_ino, or zero if a Windows file number cannot fit.

<div class="ref-item" id="std-sys-stat_layout"><a class="ref-name" href="#std-sys-stat_layout">std.sys.stat_layout</a></div>

```blood sig
pub fn std.sys.stat_layout() -> std.sys.StatLayout
```

Chosen per target, in the shape of std.os's per-target rules (the `O_*` flags, errno): a function, because the checker admits a call in a body where a const's initializer takes literals only.

<div class="ref-item" id="std-sys-stat_meta"><a class="ref-name" href="#std-sys-stat_meta">std.sys.stat_meta</a></div>

```blood sig
pub fn std.sys.stat_meta(st: std.sys.CStat) -> std.sys.Stat
```

The metadata `st` states, as `stat` and `stat_fd` answer it: one mapping of a `struct stat` onto `std.sys.Stat`, so a path and the descriptor open on it say the same thing.

<div class="ref-item" id="std-sys-stat_mode"><a class="ref-name" href="#std-sys-stat_mode">std.sys.stat_mode</a></div>

```blood sig
pub fn std.sys.stat_mode(st: std.sys.CStat) -> u16
```

The `st_mode` of `st`: a `u16` at byte 4 on Darwin/Windows, a `u32` at byte 24 on x86_64 Linux and WASM, and byte 16 on aarch64 Linux.

<div class="ref-item" id="std-sys-stat_mtime"><a class="ref-name" href="#std-sys-stat_mtime">std.sys.stat_mtime</a></div>

```blood sig
pub fn std.sys.stat_mtime(st: std.sys.CStat) -> std.os.Timespec
```

The `st_mtim` of `st`: byte 48 on Darwin/Windows, byte 88 on Linux and WASM.

<div class="ref-item" id="std-sys-stat_nlink"><a class="ref-name" href="#std-sys-stat_nlink">std.sys.stat_nlink</a></div>

```blood sig
pub fn std.sys.stat_nlink(st: std.sys.CStat) -> u64
```

The `st_nlink` of `st`: `u16` at byte 6 on Darwin/Windows, `u64` at 16 (x86_64 Linux, WASM) or `u32` at 20 (aarch64 Linux).

<div class="ref-item" id="std-sys-stat_of"><a class="ref-name" href="#std-sys-stat_of">std.sys.stat_of</a></div>

```blood sig
pub fn std.sys.stat_of(mode: u16, size: i64) -> std.sys.CStat
```

A `CStat` with only `st_mode` and `st_size` set, at the build target's offsets: what a fake `fstat` reports.

<div class="ref-item" id="std-sys-stat_rdev"><a class="ref-name" href="#std-sys-stat_rdev">std.sys.stat_rdev</a></div>

```blood sig
pub fn std.sys.stat_rdev(st: std.sys.CStat) -> u64
```

POSIX `st_rdev`: `u32` at byte 24 on Darwin, `u64` at byte 40 (x86_64 Linux, WASM) or byte 32 (aarch64 Linux), and `0` on Windows.

<div class="ref-item" id="std-sys-stat_size"><a class="ref-name" href="#std-sys-stat_size">std.sys.stat_size</a></div>

```blood sig
pub fn std.sys.stat_size(st: std.sys.CStat) -> i64
```

The `st_size` of `st`: byte 96 on Darwin/Windows, byte 48 on Linux and WASM.

<div class="ref-item" id="std-sys-stat_timespec_wasi"><a class="ref-name" href="#std-sys-stat_timespec_wasi">std.sys.stat_timespec_wasi</a></div>

```blood sig
pub fn std.sys.stat_timespec_wasi(st: std.sys.CStat, at: u64) -> std.os.Timespec
```

Decodes a `wasi-libc` `struct timespec` starting at word `at`: `tv_sec` (`i64`) at `at` and `tv_nsec` (`long`, signed 32-bit) in the low 32 bits of `at + 1`, ignoring the 4-byte tail padding in the high half on little-endian `wasm32`.

<div class="ref-item" id="std-sys-stat_uid"><a class="ref-name" href="#std-sys-stat_uid">std.sys.stat_uid</a></div>

```blood sig
pub fn std.sys.stat_uid(st: std.sys.CStat) -> u32
```

The `st_uid` of `st`: byte 16 on Darwin/Windows, byte 28 (x86_64, WASM) or 24 (aarch64).

<div class="ref-item" id="std-sys-wasi_stat_layout"><a class="ref-name" href="#std-sys-wasi_stat_layout">std.sys.wasi_stat_layout</a></div>

```blood sig
pub fn std.sys.wasi_stat_layout() -> std.sys.StatLayout
```

`wasi-libc`'s `struct stat` in words (`wasm32-wasip1`, 144 bytes, 8-byte aligned): matches Linux x86_64 field offsets (`st_dev` 0, `st_ino` 8, `st_nlink` 16, `st_mode` 24, `st_uid` 28, `st_gid` 32, `st_rdev` 40, `st_size` 48, `st_blocks` 64, `st_atim` 72, `st_mtim` 88, `st_ctim` 104, trailing `long long __reserved[3]` at 120..143), with no `st_flags` or birth time.

<div class="ref-item" id="std-sys-zero_stat"><a class="ref-name" href="#std-sys-zero_stat">std.sys.zero_stat</a></div>

```blood sig
pub fn std.sys.zero_stat() -> std.sys.CStat
```


## std/sys/fs/tree.blood

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-os-Durability"><a class="ref-name" href="#std-os-Durability">std.os.Durability</a></div>

```blood sig
pub enum std.os.Durability
```

Replacing a file.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-os-exists"><a class="ref-name" href="#std-os-exists">std.os.exists</a></div>

```blood sig
pub fn std.os.exists(path: str) -> bool needs { std.os.Libc } fails { std.os.Errno }
```

Whether anything stands at `path` — file, directory or symlink, a dangling symlink included, since `lstat` never follows it — without opening or reading it: the presence probe `std.os.open`-and-read once stood in for.

<div class="ref-item" id="std-os-exists_bytes"><a class="ref-name" href="#std-os-exists_bytes">std.os.exists_bytes</a></div>

```blood sig
pub fn std.os.exists_bytes(path: [u8]) -> bool needs { std.os.Libc } fails { std.os.Errno }
```

Presence probe (`lstat`) over raw OS-byte `path`, matching [`std.os.exists`](std-sys.html#std-os-exists).

<div class="ref-item" id="std-os-lock_file"><a class="ref-name" href="#std-os-lock_file">std.os.lock_file</a></div>

```blood sig
pub fn std.os.lock_file(path: str) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

An exclusive lock on the regular file at `path` (created when missing), held until the returned descriptor closes, the process's exit included.

<div class="ref-item" id="std-os-lock_file_blocking"><a class="ref-name" href="#std-os-lock_file_blocking">std.os.lock_file_blocking</a></div>

```blood sig
pub fn std.os.lock_file_blocking(path: str) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

Like [`std.os.lock_file`](std-sys.html#std-os-lock_file) but waits for an exclusive lock instead of failing `EAGAIN` when another holder has it: passes `FlockMode.Exclusive`, whose `std.os.flock` retries `EINTR`.

<div class="ref-item" id="std-os-mkdir_all"><a class="ref-name" href="#std-os-mkdir_all">std.os.mkdir_all</a></div>

```blood sig
pub fn std.os.mkdir_all(path: str) needs { std.os.Libc } fails { std.os.Errno }
```

Makes the directory `path` and every missing one above it, like `mkdir -p`.

<div class="ref-item" id="std-os-remove_all"><a class="ref-name" href="#std-os-remove_all">std.os.remove_all</a></div>

```blood sig
pub fn std.os.remove_all(path: str) needs { std.os.Libc } fails { std.os.Errno }
```

Removes the file, link or whole directory tree at `path`, like `rm -r`: directories are opened `O_DIRECTORY | O_NOFOLLOW | O_CLOEXEC` and emptied via descriptor-relative `openat` / `unlinkat`, so symlinks — at `path` or inside it — are unlinked and never followed.

<div class="ref-item" id="std-os-replace_file"><a class="ref-name" href="#std-os-replace_file">std.os.replace_file</a></div>

```blood sig
pub fn std.os.replace_file(path: str, bytes: [u8], durability: std.os.Durability) needs { std.os.Libc } fails { std.os.Errno }
```

Replaces the file at `path` with `bytes` atomically, with `durability`: writes a new `.<leaf>.blood-tmp-<pid>-<n>` beside it (`O_EXCL`, mode `0600`, so two writers never share one and partial writes are never group/world-readable), preserves an existing regular target's `0o777` permission bits via `fchmod` (leaving new files `0600`), then renames it over `path`.

<div class="ref-item" id="std-os-replace_file_bytes"><a class="ref-name" href="#std-os-replace_file_bytes">std.os.replace_file_bytes</a></div>

```blood sig
pub fn std.os.replace_file_bytes(path: [u8], bytes: [u8], durability: std.os.Durability) needs { std.os.Libc } fails { std.os.Errno }
```

Atomically replaces raw OS-byte `path` with `bytes`, matching [`std.os.replace_file`](std-sys.html#std-os-replace_file) (new files are created with mode `0600`).

<div class="ref-item" id="std-os-replace_file_bytes_with_mode"><a class="ref-name" href="#std-os-replace_file_bytes_with_mode">std.os.replace_file_bytes_with_mode</a></div>

```blood sig
pub fn std.os.replace_file_bytes_with_mode(path: [u8], bytes: [u8], durability: std.os.Durability, create_mode: u32) needs { std.os.Libc } fails { std.os.Errno }
```

Atomically replaces raw OS-byte `path` with `bytes`, using `create_mode` (subject to the process `umask` on POSIX) when creating a new file and preserving an existing regular target's `0o777` permission bits (staging overwrites at `0600` before `fchmod`).

<div class="ref-item" id="std-os-replace_preserves_mode"><a class="ref-name" href="#std-os-replace_preserves_mode">std.os.replace_preserves_mode</a></div>

```blood sig
pub fn std.os.replace_preserves_mode(target_os: u8, durability: std.os.Durability) -> bool
```

Whether `std.os.replace_file` probes and preserves an existing regular file's POSIX mode bits.

<div class="ref-item" id="std-os-save_atomic"><a class="ref-name" href="#std-os-save_atomic">std.os.save_atomic</a></div>

```blood sig
pub fn std.os.save_atomic(path: str, bytes: [u8]) needs { std.os.Libc } fails { std.os.Errno }
```

Replaces the file at `path` with `bytes` so the save survives a crash or power loss once it returns: `std.os.replace_file` with `Durability.Synced`.

<div class="ref-item" id="std-os-save_atomic_bytes"><a class="ref-name" href="#std-os-save_atomic_bytes">std.os.save_atomic_bytes</a></div>

```blood sig
pub fn std.os.save_atomic_bytes(path: [u8], bytes: [u8]) needs { std.os.Libc } fails { std.os.Errno }
```

Durable crash-safe atomic replacement of raw OS-byte `path` (`Durability.Synced`).

<div class="ref-item" id="std-os-temp_dir"><a class="ref-name" href="#std-os-temp_dir">std.os.temp_dir</a></div>

```blood sig
pub fn std.os.temp_dir(dir: str, what: str) -> str needs { std.os.Libc } fails { std.os.Errno }
```

A fresh empty directory for scratch work: `<dir>/.<what>.blood-tmp-<pid>-<n>`, the first of those names nothing holds.

<div class="ref-item" id="std-os-temp_dir_base_in"><a class="ref-name" href="#std-os-temp_dir_base_in">std.os.temp_dir_base_in</a></div>

```blood sig
pub fn std.os.temp_dir_base_in(flavor: std.path.PathFlavor, dir: str, win_temp: str, win_tmp: str) -> str
```

Resolves the effective parent directory for [`std.os.temp_dir`](std-sys.html#std-os-temp_dir) under `flavor`: on Windows, redirects the POSIX sentinel `"/tmp"` to `TEMP` or `TMP` via [`std.path.temp_base_of_in`](std-path.html#std-path-temp_base_of_in).

<div class="ref-item" id="std-os-temp_name"><a class="ref-name" href="#std-os-temp_name">std.os.temp_name</a></div>

```blood sig
pub fn std.os.temp_name(dir: str, leaf: str, pid: i32, n: u64) -> str
```

The `n`th name `std.os.replace_file` tries for its temp file beside `leaf` in `dir`: `.<leaf>.blood-tmp-<pid>-<n>`, trimming `leaf` at a UTF-8 boundary when needed so the entry never exceeds `NAME_MAX` (255 bytes).

<div class="ref-item" id="std-os-temp_name_bytes_in"><a class="ref-name" href="#std-os-temp_name_bytes_in">std.os.temp_name_bytes_in</a></div>

```blood sig
pub fn std.os.temp_name_bytes_in(flavor: std.path.PathFlavor, dir: [u8], leaf: [u8], pid: i32, n: u64) -> std.path.OsPath
```

The `n`th sibling temp path beside raw `leaf` in `dir` under `flavor`: `<dir><sep>.<leaf>.blood-tmp-<pid>-<n>`, bounded to `NAME_MAX` (255 bytes).

<div class="ref-item" id="std-os-temp_name_in"><a class="ref-name" href="#std-os-temp_name_in">std.os.temp_name_in</a></div>

```blood sig
pub fn std.os.temp_name_in(flavor: std.path.PathFlavor, dir: str, leaf: str, pid: i32, n: u64) -> str
```

The `n`th sibling temp path beside `leaf` in `dir` under `flavor`: `<dir><sep>.<leaf>.blood-tmp-<pid>-<n>`, trimming `leaf` at a UTF-8 boundary so the entry never exceeds `NAME_MAX` (255 bytes) and joining with flavor-appropriate separators.

<div class="ref-item" id="std-remove_tree_target"><a class="ref-name" href="#std-remove_tree_target">std.remove_tree_target</a></div>

```blood sig
fn std.remove_tree_target(path: str) -> str fails { std.os.Errno }
```

<div class="ref-item" id="std-remove_tree_target_in"><a class="ref-name" href="#std-remove_tree_target_in">std.remove_tree_target_in</a></div>

```blood sig
fn std.remove_tree_target_in(flavor: std.path.PathFlavor, path: str) -> str fails { std.os.Errno }
```

Validate the final component for `flavor` without resolving anything (including a symlink before "..").

<div class="ref-item" id="std-rt-temp_nonce"><a class="ref-name" href="#std-rt-temp_nonce">std.rt.temp_nonce</a></div>

```blood sig
pub fn std.rt.temp_nonce(pid: i32, hint: str) -> u64
```

Unpredictable 64-bit starting nonce for temp files/dirs: draws 8 bytes from OS entropy (`BCryptGenRandom` on Windows, `getentropy` on POSIX/WASI), falling back to SplitMix64 over monotonic time, `pid`, and `hint` bytes if unavailable.

<div class="ref-item" id="std-rt-temp_nonce_bytes"><a class="ref-name" href="#std-rt-temp_nonce_bytes">std.rt.temp_nonce_bytes</a></div>

```blood sig
pub fn std.rt.temp_nonce_bytes(pid: i32, hint: [u8]) -> u64
```

Byte-slice counterpart of [`std.rt.temp_nonce`](std-sys.html#std-rt-temp_nonce).


## std/sys/host.blood

<p class="ref-kind">Service bundles</p>

<div class="ref-item" id="std-sys-Host"><a class="ref-name" href="#std-sys-Host">std.sys.Host</a></div>

```blood sig
pub layer std.sys.Host
```

Every machine layer std has, as one provider: what a `main`, a test or a driver entry provides so the code under it may name any of `Fs`, `Clock`, `Process`, `Net`, `Unix`, `Dns`, `Poll`, `Signals`, `Env`, `Stdio`, `Tty`, `Random` and `TlsRoots`.

<p class="ref-kind">Services</p>

<div class="ref-item" id="std-sys-Env"><a class="ref-name" href="#std-sys-Env">std.sys.Env</a></div>

```blood sig
pub service std.sys.Env default std.sys.SystemEnv
```

The process's environment variables and command-line arguments.

<div class="ref-item" id="std-sys-EnvSys"><a class="ref-name" href="#std-sys-EnvSys">std.sys.EnvSys</a></div>

```blood sig
pub extern service std.sys.EnvSys
```

Process-global UTF-8 `getenv` extern service (unused by `std.sys.SystemEnv`; on POSIX, `os_env_raw`, `os_env_bytes_raw`, and `std.sys.SystemEnv` call private `EnvRawSys` in `std/os.blood` so non-UTF-8 values do not trap at the FFI boundary).

<div class="ref-item" id="std-sys-Stdio"><a class="ref-name" href="#std-sys-Stdio">std.sys.Stdio</a></div>

```blood sig
pub shareable service std.sys.Stdio default std.sys.SystemStdio
```

The process's standard streams: input read in chunks, output written whole, and an error line that cannot fail.

<div class="ref-item" id="std-sys-Tty"><a class="ref-name" href="#std-sys-Tty">std.sys.Tty</a></div>

```blood sig
pub service std.sys.Tty default std.sys.Tty.Live
```

The terminal open as a descriptor: its size, and raw mode in and out.

<p class="ref-kind">Layers</p>

<div class="ref-item" id="std-sys-Env-Snapshot"><a class="ref-name" href="#std-sys-Env-Snapshot">std.sys.Env.Snapshot</a></div>

```blood sig
pub layer std.sys.Env.Snapshot: std.sys.Env
```

The machine's environment read from one immutable snapshot, the way Go's `syscall.Getenv` reads the copy the runtime took at startup: on every host `var`, `var_bytes`, and `vars_bytes` read the snapshot the first lookup published (`std.rt.env_snapshot_var`, `std.rt.env_snapshot_var_bytes`, `std.rt.env_snapshot_entries_bytes`) — `environ` on POSIX, `GetEnvironmentStringsW` decoded as WTF-8 with ASCII case-folding on Windows — so it never calls libc `getenv` or `GetEnvironmentVariableW` after capture, a later `setenv` neither races nor shows in a lookup, and a forked child sees its parent's copy.

<div class="ref-item" id="std-sys-SystemEnv"><a class="ref-name" href="#std-sys-SystemEnv">std.sys.SystemEnv</a></div>

```blood sig
pub layer std.sys.SystemEnv: std.sys.Env
```

The machine's environment: `getenv`, `uname` and the runtime's argument table (`std.os.Argv`).

<div class="ref-item" id="std-sys-SystemStdio"><a class="ref-name" href="#std-sys-SystemStdio">std.sys.SystemStdio</a></div>

```blood sig
pub layer std.sys.SystemStdio: std.sys.Stdio
```

The machine's standard streams: Win32 `ReadFile`/`WriteFile`/`GetConsoleMode` on Windows, and descriptors `0`, `1` and `2` retrying `EINTR` on POSIX.

<div class="ref-item" id="std-sys-Tty-Live"><a class="ref-name" href="#std-sys-Tty-Live">std.sys.Tty.Live</a></div>

```blood sig
pub layer std.sys.Tty.Live: std.sys.Tty
```

The machine's terminal: `ioctl` (`TIOCGWINSZ`, plus Linux `TCGETS`/`TCSETSF`) through `std.os.Libc`, Darwin `termios` through `std.sys.TtySys` (each retrying `EINTR`), and Win32 `GetConsoleMode`/`SetConsoleMode` on Windows.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sys-TtyMode"><a class="ref-name" href="#std-sys-TtyMode">std.sys.TtyMode</a></div>

```blood sig
pub struct std.sys.TtyMode
```

A terminal's line discipline or console mode saved by `std.sys.Tty.raw_mode` and passed back to `std.sys.Tty.restore`: 72 bytes (`[u64; 9]`), sized for Darwin's 72-byte `struct termios` and large enough for Linux's 60-byte `struct termios` (36-byte kernel `TCGETS` payload) and Windows's 4-byte `GetConsoleMode` mask (stored in `words[0]`).

<div class="ref-item" id="std-sys-Winsize"><a class="ref-name" href="#std-sys-Winsize">std.sys.Winsize</a></div>

```blood sig
pub struct std.sys.Winsize
```

A terminal's size in character cells and pixels, as `TIOCGWINSZ` answers it.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-os-TCSADRAIN"><a class="ref-name" href="#std-os-TCSADRAIN">std.os.TCSADRAIN</a></div>

```blood sig
pub const std.os.TCSADRAIN: i32
```

<div class="ref-item" id="std-os-TCSAFLUSH"><a class="ref-name" href="#std-os-TCSAFLUSH">std.os.TCSAFLUSH</a></div>

```blood sig
pub const std.os.TCSAFLUSH: i32
```

`tcsetattr`'s "after the output drains, dropping unread input", the same on both.

<div class="ref-item" id="std-os-TCSANOW"><a class="ref-name" href="#std-os-TCSANOW">std.os.TCSANOW</a></div>

```blood sig
pub const std.os.TCSANOW: i32
```

`tcsetattr`'s timing selectors, identical on Linux and Darwin.

<div class="ref-item" id="std-os-TIOCGWINSZ"><a class="ref-name" href="#std-os-TIOCGWINSZ">std.os.TIOCGWINSZ</a></div>

```blood sig
pub const std.os.TIOCGWINSZ: u64
```

`TIOCGWINSZ`: Darwin's `_IOR('t', 104, struct winsize)`, Linux's `0x5413`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-env_knob"><a class="ref-name" href="#std-sys-env_knob">std.sys.env_knob</a></div>

```blood sig
pub fn std.sys.env_knob(suffix: str) -> std.Option<str> needs { std.sys.Env }
```

The value of a tuning knob named `BLOOD_<suffix>` (for example `BLOOD_VERIFY` or `BLOOD_DB`), or `None` when it is unset or empty.

<div class="ref-item" id="std-sys-IoError-is_interrupted"><a class="ref-name" href="#std-sys-IoError-is_interrupted">std.sys.IoError.is_interrupted</a></div>

```blood sig
pub fn std.sys.IoError.is_interrupted(e: std.sys.IoError) -> bool
```

True when `e` failed with an interrupted system call (`IoKind.Other { code: std.os.EINTR }`).

<div class="ref-item" id="std-sys-IoError-with_path"><a class="ref-name" href="#std-sys-IoError-with_path">std.sys.IoError.with_path</a></div>

```blood sig
pub fn std.sys.IoError.with_path(e: std.sys.IoError, label: str) -> std.sys.IoError
```

`e` labelled with `label` when it names no path yet, so a stream or file the caller asked about is named at the boundary while an error that already says where it failed keeps its path.

<div class="ref-item" id="std-sys-IoKind-is_interrupted"><a class="ref-name" href="#std-sys-IoKind-is_interrupted">std.sys.IoKind.is_interrupted</a></div>

```blood sig
pub fn std.sys.IoKind.is_interrupted(kind: std.sys.IoKind) -> bool
```

True when `kind` is an interrupted system call (`IoKind.Other { code: std.os.EINTR }`).

<div class="ref-item" id="std-sys-stdin_size"><a class="ref-name" href="#std-sys-stdin_size">std.sys.stdin_size</a></div>

```blood sig
pub fn std.sys.stdin_size() -> u64 needs { std.sys.Fs }
```

Byte length of standard input when descriptor `0` refers to a regular file, or `0` for pipes, sockets, terminals, or when `std.sys.stdin_stat` returns `None`.

<div class="ref-item" id="std-sys-stdin_stat"><a class="ref-name" href="#std-sys-stdin_stat">std.sys.stdin_stat</a></div>

```blood sig
pub fn std.sys.stdin_stat() -> std.Option<std.sys.Stat> needs { std.sys.Fs }
```

Metadata for standard input (descriptor `0`) via `std.sys.Fs.stat_fd`, without taking ownership of or closing descriptor `0`.

<div class="ref-item" id="std-sys-Stdio-read_all_bytes"><a class="ref-name" href="#std-sys-Stdio-read_all_bytes">std.sys.Stdio.read_all_bytes</a></div>

```blood sig
pub fn std.sys.Stdio.read_all_bytes(cap: u64) -> std.bytes.Bytes needs { std.sys.Stdio } fails { std.sys.IoError }
```

Reads standard input to its end into one `Bytes`, failing `Invalid` naming `"<stdin>"` once more than `cap` bytes are available.

<div class="ref-item" id="std-sys-Stdio-stdin_stat"><a class="ref-name" href="#std-sys-Stdio-stdin_stat">std.sys.Stdio.stdin_stat</a></div>

```blood sig
pub fn std.sys.Stdio.stdin_stat() -> Option<std.sys.Stat> needs { std.sys.Fs }
```

Inspect descriptor 0 through the active Fs layer, leaving stdin open.

<div class="ref-item" id="std-sys-Stdio-write_out_or_broken_pipe"><a class="ref-name" href="#std-sys-Stdio-write_out_or_broken_pipe">std.sys.Stdio.write_out_or_broken_pipe</a></div>

```blood sig
pub fn std.sys.Stdio.write_out_or_broken_pipe(bytes: [u8]) -> bool needs { std.sys.Stdio } fails { std.sys.IoError }
```

Writes `bytes` to standard output, returning `false` only for `std.sys.IoKind.BrokenPipe` (how the system layer reports `EPIPE`); any other `IoError` propagates with its kind and path.

<div class="ref-item" id="std-sys-Tty-prompt_no_echo"><a class="ref-name" href="#std-sys-Tty-prompt_no_echo">std.sys.Tty.prompt_no_echo</a></div>

```blood sig
pub fn std.sys.Tty.prompt_no_echo(prompt: str, max_bytes: u64) -> std.bytes.Bytes needs { std.sys.Stdio, std.sys.Tty } fails { std.sys.IoError }
```

Switches standard input (descriptor `0`) into raw mode via `std.sys.Tty`, writes non-empty `prompt` to standard error, and reads one unechoed line of at most `max_bytes` bytes (excluding the terminating `\r`, `\n`, or `\r\n`).

<div class="ref-item" id="std-sys-uts_nodename"><a class="ref-name" href="#std-sys-uts_nodename">std.sys.uts_nodename</a></div>

```blood sig
pub fn std.sys.uts_nodename(name: std.os.UtsName) -> str fails { std.Malformed }
```

The `nodename` `uname(2)` wrote into `name`: its second field, at byte 65 on Linux (six 65-byte fields) and byte 256 on Darwin (five 256-byte ones), up to its first NUL.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for std.sys.Winsize</code> <code>std.Show for std.sys.Winsize</code></p>


## std/sys/host/dirs.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-cache_dir"><a class="ref-name" href="#std-sys-cache_dir">std.sys.cache_dir</a></div>

```blood sig
pub fn std.sys.cache_dir() -> std.Option<str> needs { std.sys.Env }
```

Current user's cache directory (`XDG_CACHE_HOME` -> `$HOME/.cache` on POSIX; `LOCALAPPDATA` -> `$USERPROFILE\.cache` on Windows).

<div class="ref-item" id="std-sys-cache_dir_for"><a class="ref-name" href="#std-sys-cache_dir_for">std.sys.cache_dir_for</a></div>

```blood sig
pub fn std.sys.cache_dir_for(flavor: std.path.PathFlavor) -> std.Option<str> needs { std.sys.Env }
```

User cache directory under `flavor`: `XDG_CACHE_HOME` -> `$HOME/.cache` on POSIX; `LOCALAPPDATA` -> `$USERPROFILE\.cache` on Windows.

<div class="ref-item" id="std-sys-config_dir"><a class="ref-name" href="#std-sys-config_dir">std.sys.config_dir</a></div>

```blood sig
pub fn std.sys.config_dir() -> std.Option<str> needs { std.sys.Env }
```

Current user's configuration directory (`XDG_CONFIG_HOME` -> `$HOME/.config` on POSIX; `APPDATA` -> `LOCALAPPDATA` -> `$USERPROFILE\.config` on Windows).

<div class="ref-item" id="std-sys-config_dir_for"><a class="ref-name" href="#std-sys-config_dir_for">std.sys.config_dir_for</a></div>

```blood sig
pub fn std.sys.config_dir_for(flavor: std.path.PathFlavor) -> std.Option<str> needs { std.sys.Env }
```

User configuration directory under `flavor`: `XDG_CONFIG_HOME` -> `$HOME/.config` on POSIX; `APPDATA` -> `LOCALAPPDATA` -> `$USERPROFILE\.config` on Windows.

<div class="ref-item" id="std-sys-home_dir"><a class="ref-name" href="#std-sys-home_dir">std.sys.home_dir</a></div>

```blood sig
pub fn std.sys.home_dir() -> std.Option<str> needs { std.sys.Env }
```

Current user's home directory (`HOME` on POSIX; `USERPROFILE` -> `HOME` on Windows).

<div class="ref-item" id="std-sys-home_dir_for"><a class="ref-name" href="#std-sys-home_dir_for">std.sys.home_dir_for</a></div>

```blood sig
pub fn std.sys.home_dir_for(flavor: std.path.PathFlavor) -> std.Option<str> needs { std.sys.Env }
```

User home directory under `flavor`: `HOME` on POSIX; `USERPROFILE` then `HOME` on Windows.

<div class="ref-item" id="std-sys-host_is_windows"><a class="ref-name" href="#std-sys-host_is_windows">std.sys.host_is_windows</a></div>

```blood sig
pub fn std.sys.host_is_windows() -> bool needs { std.sys.Env }
```

Whether this build targets or runs on Windows: native Windows builds fold directly to `true` via `std.os.target() is .Windows`, while POSIX/interpreter hosts also honor `OS=Windows_NT` so fake-`Env` tests can simulate a Windows host without a Windows target.

<div class="ref-item" id="std-sys-state_dir"><a class="ref-name" href="#std-sys-state_dir">std.sys.state_dir</a></div>

```blood sig
pub fn std.sys.state_dir() -> std.Option<str> needs { std.sys.Env }
```

Current user's state directory (`XDG_STATE_HOME` -> `$HOME/.local/state` on POSIX; `LOCALAPPDATA` on Windows).

<div class="ref-item" id="std-sys-state_dir_for"><a class="ref-name" href="#std-sys-state_dir_for">std.sys.state_dir_for</a></div>

```blood sig
pub fn std.sys.state_dir_for(flavor: std.path.PathFlavor) -> std.Option<str> needs { std.sys.Env }
```

User state directory under `flavor`: `XDG_STATE_HOME` -> `$HOME/.local/state` on POSIX; `LOCALAPPDATA` on Windows.

<div class="ref-item" id="std-sys-temp_dir"><a class="ref-name" href="#std-sys-temp_dir">std.sys.temp_dir</a></div>

```blood sig
pub fn std.sys.temp_dir() -> str needs { std.sys.Env }
```

Host temporary directory (`TMPDIR` -> `"/tmp"` on POSIX; `TEMP` -> `TMP` -> `TMPDIR` -> `%SystemRoot%\Temp` on Windows).

<div class="ref-item" id="std-sys-temp_dir_for"><a class="ref-name" href="#std-sys-temp_dir_for">std.sys.temp_dir_for</a></div>

```blood sig
pub fn std.sys.temp_dir_for(flavor: std.path.PathFlavor) -> str needs { std.sys.Env }
```

Temporary directory under `flavor`, with trailing non-root separators trimmed: `TMPDIR` -> `"/tmp"` on POSIX; `TEMP` -> `TMP` -> `TMPDIR` -> `%SystemRoot%\Temp` (defaulting `SystemRoot` to `"C:\Windows"`) on Windows.


## std/sys/ip.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sys-Ipv4Addr"><a class="ref-name" href="#std-sys-Ipv4Addr">std.sys.Ipv4Addr</a></div>

```blood sig
pub struct std.sys.Ipv4Addr
```

An IPv4 address stored with its first octet in the most significant byte (`0x7f00_0001` is `127.0.0.1`, matching [`std.sys.Net`](std-sys.html#std-sys-Net)).

<div class="ref-item" id="std-sys-Ipv6Addr"><a class="ref-name" href="#std-sys-Ipv6Addr">std.sys.Ipv6Addr</a></div>

```blood sig
pub struct std.sys.Ipv6Addr
```

An IPv6 address stored as two 64-bit words, high word first, so derived `Ord` matches the lexicographic order of its 16 network-order bytes.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-sys-IpAddr"><a class="ref-name" href="#std-sys-IpAddr">std.sys.IpAddr</a></div>

```blood sig
pub enum std.sys.IpAddr
```

A bare IPv4 or IPv6 address literal.

<div class="ref-item" id="std-sys-IpFamily"><a class="ref-name" href="#std-sys-IpFamily">std.sys.IpFamily</a></div>

```blood sig
pub enum std.sys.IpFamily
```

An IP address family (IPv4 or IPv6).

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-sys-Ipv4Addr-LOCALHOST"><a class="ref-name" href="#std-sys-Ipv4Addr-LOCALHOST">std.sys.Ipv4Addr.LOCALHOST</a></div>

```blood sig
pub const std.sys.Ipv4Addr.LOCALHOST: std.sys.Ipv4Addr
```

The IPv4 loopback address (`127.0.0.1`).

<div class="ref-item" id="std-sys-Ipv4Addr-UNSPECIFIED"><a class="ref-name" href="#std-sys-Ipv4Addr-UNSPECIFIED">std.sys.Ipv4Addr.UNSPECIFIED</a></div>

```blood sig
pub const std.sys.Ipv4Addr.UNSPECIFIED: std.sys.Ipv4Addr
```

The IPv4 unspecified address (`0.0.0.0`).

<div class="ref-item" id="std-sys-Ipv6Addr-LOCALHOST"><a class="ref-name" href="#std-sys-Ipv6Addr-LOCALHOST">std.sys.Ipv6Addr.LOCALHOST</a></div>

```blood sig
pub const std.sys.Ipv6Addr.LOCALHOST: std.sys.Ipv6Addr
```

The IPv6 loopback address (`::1`).

<div class="ref-item" id="std-sys-Ipv6Addr-UNSPECIFIED"><a class="ref-name" href="#std-sys-Ipv6Addr-UNSPECIFIED">std.sys.Ipv6Addr.UNSPECIFIED</a></div>

```blood sig
pub const std.sys.Ipv6Addr.UNSPECIFIED: std.sys.Ipv6Addr
```

The IPv6 unspecified address (`::`).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-IpAddr-family"><a class="ref-name" href="#std-sys-IpAddr-family">std.sys.IpAddr.family</a></div>

```blood sig
pub fn std.sys.IpAddr.family(ip: std.sys.IpAddr) -> std.sys.IpFamily
```

Returns the address family of `ip`.

<div class="ref-item" id="std-sys-IpAddr-parse"><a class="ref-name" href="#std-sys-IpAddr-parse">std.sys.IpAddr.parse</a></div>

```blood sig
pub fn std.sys.IpAddr.parse(s: str) -> std.sys.IpAddr fails { std.Malformed }
```

Parses a strict bare IPv4 or IPv6 literal without host capabilities.

<div class="ref-item" id="std-sys-IpAddr-parse_bytes"><a class="ref-name" href="#std-sys-IpAddr-parse_bytes">std.sys.IpAddr.parse_bytes</a></div>

```blood sig
pub fn std.sys.IpAddr.parse_bytes(bs: [u8]) -> std.sys.IpAddr fails { std.Malformed }
```

Parses a strict bare IPv4 or IPv6 literal from raw bytes without host capabilities.

<div class="ref-item" id="std-sys-IpAddr-text"><a class="ref-name" href="#std-sys-IpAddr-text">std.sys.IpAddr.text</a></div>

```blood sig
pub fn std.sys.IpAddr.text(ip: std.sys.IpAddr) -> str
```

Formats `ip` in canonical dotted-quad (IPv4) or RFC 5952 (IPv6) text.

<div class="ref-item" id="std-sys-Ipv4Addr-bits"><a class="ref-name" href="#std-sys-Ipv4Addr-bits">std.sys.Ipv4Addr.bits</a></div>

```blood sig
pub fn std.sys.Ipv4Addr.bits(ip: std.sys.Ipv4Addr) -> u32
```

Returns the host-order integer with the first octet in the top byte (`0x7f00_0001` is `127.0.0.1`).

<div class="ref-item" id="std-sys-Ipv4Addr-from_bits"><a class="ref-name" href="#std-sys-Ipv4Addr-from_bits">std.sys.Ipv4Addr.from_bits</a></div>

```blood sig
pub fn std.sys.Ipv4Addr.from_bits(bits: u32) -> std.sys.Ipv4Addr
```

Builds an IPv4 address from a host-order integer with the first octet in the top byte (`0x7f00_0001` is `127.0.0.1`).

<div class="ref-item" id="std-sys-Ipv4Addr-from_octets"><a class="ref-name" href="#std-sys-Ipv4Addr-from_octets">std.sys.Ipv4Addr.from_octets</a></div>

```blood sig
pub fn std.sys.Ipv4Addr.from_octets(octets: [u8; 4]) -> std.sys.Ipv4Addr
```

Builds an IPv4 address from four network-order octets (`[127, 0, 0, 1]`).

<div class="ref-item" id="std-sys-Ipv4Addr-octets"><a class="ref-name" href="#std-sys-Ipv4Addr-octets">std.sys.Ipv4Addr.octets</a></div>

```blood sig
pub fn std.sys.Ipv4Addr.octets(ip: std.sys.Ipv4Addr) -> [u8; 4]
```

Returns the four network-order octets of `ip`.

<div class="ref-item" id="std-sys-Ipv4Addr-parse"><a class="ref-name" href="#std-sys-Ipv4Addr-parse">std.sys.Ipv4Addr.parse</a></div>

```blood sig
pub fn std.sys.Ipv4Addr.parse(s: str) -> std.sys.Ipv4Addr fails { std.Malformed }
```

Parses a strict bare dotted-quad IPv4 literal (`0..=255`, four octets, no leading zeros, signs, whitespace, brackets, port, or CIDR suffix).

<div class="ref-item" id="std-sys-Ipv4Addr-parse_bytes"><a class="ref-name" href="#std-sys-Ipv4Addr-parse_bytes">std.sys.Ipv4Addr.parse_bytes</a></div>

```blood sig
pub fn std.sys.Ipv4Addr.parse_bytes(bs: [u8]) -> std.sys.Ipv4Addr fails { std.Malformed }
```

Parses a strict bare dotted-quad IPv4 literal from raw bytes (`0..=255`, four octets, no leading zeros, signs, whitespace, brackets, port, or CIDR suffix).

<div class="ref-item" id="std-sys-Ipv4Addr-text"><a class="ref-name" href="#std-sys-Ipv4Addr-text">std.sys.Ipv4Addr.text</a></div>

```blood sig
pub fn std.sys.Ipv4Addr.text(ip: std.sys.Ipv4Addr) -> str
```

Formats `ip` in canonical dotted-quad text (matching [`std.sys.format_ipv4`](std-sys.html#std-sys-format_ipv4)).

<div class="ref-item" id="std-sys-Ipv6Addr-from_octets"><a class="ref-name" href="#std-sys-Ipv6Addr-from_octets">std.sys.Ipv6Addr.from_octets</a></div>

```blood sig
pub fn std.sys.Ipv6Addr.from_octets(bytes: [u8; 16]) -> std.sys.Ipv6Addr
```

Builds an IPv6 address from sixteen network-order bytes.

<div class="ref-item" id="std-sys-Ipv6Addr-octets"><a class="ref-name" href="#std-sys-Ipv6Addr-octets">std.sys.Ipv6Addr.octets</a></div>

```blood sig
pub fn std.sys.Ipv6Addr.octets(ip: std.sys.Ipv6Addr) -> [u8; 16]
```

Returns the sixteen network-order bytes of `ip`.

<div class="ref-item" id="std-sys-Ipv6Addr-parse"><a class="ref-name" href="#std-sys-Ipv6Addr-parse">std.sys.Ipv6Addr.parse</a></div>

```blood sig
pub fn std.sys.Ipv6Addr.parse(s: str) -> std.sys.Ipv6Addr fails { std.Malformed }
```

Parses a strict bare RFC 4291 IPv6 literal (1–8 hex groups of 1–4 digits in either case, at most one `::` eliding at least one group, optional embedded dotted-quad IPv4 suffix).

<div class="ref-item" id="std-sys-Ipv6Addr-parse_bytes"><a class="ref-name" href="#std-sys-Ipv6Addr-parse_bytes">std.sys.Ipv6Addr.parse_bytes</a></div>

```blood sig
pub fn std.sys.Ipv6Addr.parse_bytes(bs: [u8]) -> std.sys.Ipv6Addr fails { std.Malformed }
```

Parses a strict bare RFC 4291 IPv6 literal from raw bytes (1–8 hex groups of 1–4 digits in either case, at most one `::` eliding at least one group, optional embedded dotted-quad IPv4 suffix).

<div class="ref-item" id="std-sys-Ipv6Addr-text"><a class="ref-name" href="#std-sys-Ipv6Addr-text">std.sys.Ipv6Addr.text</a></div>

```blood sig
pub fn std.sys.Ipv6Addr.text(ip: std.sys.Ipv6Addr) -> str
```

Formats `ip` in canonical RFC 5952 text (matching [`std.sys.format_ipv6`](std-sys.html#std-sys-format_ipv6)).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Show for std.sys.IpAddr</code> <code>std.Show for std.sys.Ipv4Addr</code> <code>std.Show for std.sys.Ipv6Addr</code> <code>std.Eq for std.sys.IpAddr</code> <code>std.Eq for std.sys.IpFamily</code> <code>std.Eq for std.sys.Ipv4Addr</code> <code>std.Eq for std.sys.Ipv6Addr</code> <code>std.Hash for std.sys.IpAddr</code> <code>std.Hash for std.sys.IpFamily</code> <code>std.Hash for std.sys.Ipv4Addr</code> <code>std.Hash for std.sys.Ipv6Addr</code> <code>std.Ord for std.sys.IpAddr</code> <code>std.Ord for std.sys.IpFamily</code> <code>std.Ord for std.sys.Ipv4Addr</code> <code>std.Ord for std.sys.Ipv6Addr</code> <code>std.Show for std.sys.IpFamily</code></p>


## std/sys/net.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="std-sys-Net"><a class="ref-name" href="#std-sys-Net">std.sys.Net</a></div>

```blood sig
pub shareable service std.sys.Net default std.sys.Net.Live
```

IPv4 and IPv6 networking.

<p class="ref-kind">Layers</p>

<div class="ref-item" id="std-sys-Net-Live"><a class="ref-name" href="#std-sys-Net-Live">std.sys.Net.Live</a></div>

```blood sig
pub layer std.sys.Net.Live: std.sys.Net
```

The machine's sockets, through `std.os.Libc` on POSIX and Winsock2 on Windows; every call retries `EINTR`.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sys-DatagramInfo"><a class="ref-name" href="#std-sys-DatagramInfo">std.sys.DatagramInfo</a></div>

```blood sig
pub struct std.sys.DatagramInfo
```

Source endpoint and payload length of one received IPv4 or IPv6 datagram (`std.sys.Net.recv_from`).

<div class="ref-item" id="std-sys-ListenOptions"><a class="ref-name" href="#std-sys-ListenOptions">std.sys.ListenOptions</a></div>

```blood sig
pub struct std.sys.ListenOptions
```

Listener bind options for `std.sys.Net.listen`.

<div class="ref-item" id="std-sys-NativeSocketFd"><a class="ref-name" href="#std-sys-NativeSocketFd">std.sys.NativeSocketFd</a></div>

```blood sig
pub struct std.sys.NativeSocketFd
```

Opaque witness that an open socket is a real host descriptor handled by [`std.sys.Net.Live`](std-sys.html#std-sys-Net-Live), mirroring [`std.sys.NativeFileFd`](std-sys.html#std-sys-NativeFileFd) (`std.sys.Fs.native_fd`).

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-sys-SockKind"><a class="ref-name" href="#std-sys-SockKind">std.sys.SockKind</a></div>

```blood sig
pub enum std.sys.SockKind
```

What a socket carries: a byte stream (TCP) or datagrams (UDP).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-bind_udp"><a class="ref-name" href="#std-sys-bind_udp">std.sys.bind_udp</a></div>

```blood sig
pub fn std.sys.bind_udp(addr: std.sys.SocketAddr) -> std.os.Fd from {} needs { std.sys.Net } fails { std.sys.IoError }
```

Opens a UDP (`SockKind.Datagram`) socket matching `addr.family()` and binds it to `addr` (port `0` lets the layer pick an ephemeral port, read via `Net.local_port`).

<div class="ref-item" id="std-sys-dial_udp"><a class="ref-name" href="#std-sys-dial_udp">std.sys.dial_udp</a></div>

```blood sig
pub fn std.sys.dial_udp(addr: std.sys.SocketAddr) -> std.os.Fd from {} needs { std.sys.Net } fails { std.sys.IoError }
```

Opens a UDP (`SockKind.Datagram`) socket matching `addr.family()` and connects it to `addr` so `Net.send`, `Net.send_from`, `Net.recv`, and `Net.recv_upto` communicate with that peer.

<div class="ref-item" id="std-sys-Net-close_quiet"><a class="ref-name" href="#std-sys-Net-close_quiet">std.sys.Net.close_quiet</a></div>

```blood sig
pub fn std.sys.Net.close_quiet(move fd: std.os.Fd) needs { std.sys.Net }
```

Closes `fd` through `std.sys.Net.close`, ignoring any `IoError`.

<div class="ref-item" id="std-sys-Net-recv"><a class="ref-name" href="#std-sys-Net-recv">std.sys.Net.recv</a></div>

```blood sig
pub fn std.sys.Net.recv(fd: std.os.Fd, mut into: std.bytes.Bytes) -> u64 needs { std.sys.Net } fails { std.sys.IoError }
```

Reads once from `fd` through `std.sys.Net.recv_upto` with a cap of `std.sys.READ_SPARE` bytes.

<div class="ref-item" id="std-sys-Net-sendfile"><a class="ref-name" href="#std-sys-Net-sendfile">std.sys.Net.sendfile</a></div>

```blood sig
pub fn std.sys.Net.sendfile(fd: std.os.Fd, file: std.os.Fd, offset: u64, len: u64) -> u64 needs { std.sys.Net, std.sys.Fs } fails { std.sys.IoError }
```

Sends up to `len` bytes of open file `file` starting at `offset` to stream socket `fd` through the active [`std.sys.Net`](std-sys.html#std-sys-Net) and [`std.sys.Fs`](std-sys.html#std-sys-Fs) layers, returning how many bytes this call moved (`0` at end of file).

<div class="ref-item" id="std-sys-sock_type"><a class="ref-name" href="#std-sys-sock_type">std.sys.sock_type</a></div>

```blood sig
pub fn std.sys.sock_type(kind: std.sys.SockKind) -> i32
```

The `SOCK_*` type `kind` names.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for NetIpMreq</code> <code>std.Show for NetIpMreq</code> <code>std.Eq for std.sys.DatagramInfo</code> <code>std.Eq for std.sys.ListenOptions</code> <code>std.Eq for std.sys.SockKind</code> <code>std.Show for std.sys.DatagramInfo</code> <code>std.Show for std.sys.ListenOptions</code></p>


## std/sys/pal/watch.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sys-LinuxWatchAdd"><a class="ref-name" href="#std-sys-LinuxWatchAdd">std.sys.LinuxWatchAdd</a></div>

```blood sig
pub struct std.sys.LinuxWatchAdd
```

Result of one checked Linux `inotify_add_watch` call.

<div class="ref-item" id="std-sys-LinuxWatchGuard"><a class="ref-name" href="#std-sys-LinuxWatchGuard">std.sys.LinuxWatchGuard</a></div>

```blood sig
pub struct std.sys.LinuxWatchGuard
```

Private `epoll` sentinel watching one Linux watcher's `ifd` (tagged `token`) and `ep` (tagged `token ^ 1`), verifying exact open file description ownership instead of shared `anon_inodefs` `(st_ino, st_mode)` metadata.

<div class="ref-item" id="std-sys-LinuxWatchHandles"><a class="ref-name" href="#std-sys-LinuxWatchHandles">std.sys.LinuxWatchHandles</a></div>

```blood sig
pub struct std.sys.LinuxWatchHandles
```

Opened Linux watcher descriptors (`inotify` fd and `epoll` fd).

<div class="ref-item" id="std-sys-LinuxWatchHandoff"><a class="ref-name" href="#std-sys-LinuxWatchHandoff">std.sys.LinuxWatchHandoff</a></div>

```blood sig
pub struct std.sys.LinuxWatchHandoff
```

Result of [`std.sys.pal_watch_linux_handoff_watch`](std-sys.html#std-sys-pal_watch_linux_handoff_watch).

<div class="ref-item" id="std-sys-WinWatchArmResult"><a class="ref-name" href="#std-sys-WinWatchArmResult">std.sys.WinWatchArmResult</a></div>

```blood sig
pub struct std.sys.WinWatchArmResult
```

Outcome of arming `ReadDirectoryChangesExW` or `ReadDirectoryChangesW`.

<div class="ref-item" id="std-sys-WinWatchCancelResult"><a class="ref-name" href="#std-sys-WinWatchCancelResult">std.sys.WinWatchCancelResult</a></div>

```blood sig
pub struct std.sys.WinWatchCancelResult
```

Outcome of `CancelIoEx(h_dir, cell)`.

<div class="ref-item" id="std-sys-WinWatchCell"><a class="ref-name" href="#std-sys-WinWatchCell">std.sys.WinWatchCell</a></div>

```blood sig
pub struct std.sys.WinWatchCell
```

One pinned `OVERLAPPED` + notify-buffer cell from [`std.sys.pal_watch_win_cell_alloc`](std-sys.html#std-sys-pal_watch_win_cell_alloc).

<div class="ref-item" id="std-sys-WinWatchCompletion"><a class="ref-name" href="#std-sys-WinWatchCompletion">std.sys.WinWatchCompletion</a></div>

```blood sig
pub struct std.sys.WinWatchCompletion
```

One unpacked Win64 `OVERLAPPED_ENTRY` returned by `GetQueuedCompletionStatusEx`.

<div class="ref-item" id="std-sys-WinWatchDir"><a class="ref-name" href="#std-sys-WinWatchDir">std.sys.WinWatchDir</a></div>

```blood sig
pub struct std.sys.WinWatchDir
```

An overlapped directory `HANDLE` from [`std.sys.pal_watch_win_open_dir`](std-sys.html#std-sys-pal_watch_win_open_dir), checked to be a directory.

<div class="ref-item" id="std-sys-WinWatchOverlapped"><a class="ref-name" href="#std-sys-WinWatchOverlapped">std.sys.WinWatchOverlapped</a></div>

```blood sig
pub struct std.sys.WinWatchOverlapped
```

Outcome of `GetOverlappedResult(h_dir, cell, &transferred, FALSE)`.

<div class="ref-item" id="std-sys-WinWatchPollResult"><a class="ref-name" href="#std-sys-WinWatchPollResult">std.sys.WinWatchPollResult</a></div>

```blood sig
pub struct std.sys.WinWatchPollResult
```

Outcome of one `GetQueuedCompletionStatusEx` poll.

<div class="ref-item" id="std-sys-WinWatchPort"><a class="ref-name" href="#std-sys-WinWatchPort">std.sys.WinWatchPort</a></div>

```blood sig
pub struct std.sys.WinWatchPort
```

A private Win32 I/O completion port from [`std.sys.pal_watch_win_iocp_create`](std-sys.html#std-sys-pal_watch_win_iocp_create).

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-sys-LinuxPinResult"><a class="ref-name" href="#std-sys-LinuxPinResult">std.sys.LinuxPinResult</a></div>

```blood sig
pub enum std.sys.LinuxPinResult
```

Outcome of [`std.sys.pal_watch_linux_pin_if_id`](std-sys.html#std-sys-pal_watch_linux_pin_if_id) when opening an `O_PATH` directory descriptor to keep a watched root's inode alive (preventing `(st_dev, st_ino)` recycling) while unbound.

<div class="ref-item" id="std-sys-LinuxWatchAddKind"><a class="ref-name" href="#std-sys-LinuxWatchAddKind">std.sys.LinuxWatchAddKind</a></div>

```blood sig
pub enum std.sys.LinuxWatchAddKind
```

Outcome of [`std.sys.pal_watch_linux_add_watch_checked`](std-sys.html#std-sys-pal_watch_linux_add_watch_checked) and [`std.sys.pal_watch_linux_add_watch_batch_checked`](std-sys.html#std-sys-pal_watch_linux_add_watch_batch_checked).

<div class="ref-item" id="std-sys-LinuxWatchHandoffKind"><a class="ref-name" href="#std-sys-LinuxWatchHandoffKind">std.sys.LinuxWatchHandoffKind</a></div>

```blood sig
pub enum std.sys.LinuxWatchHandoffKind
```

Outcome of [`std.sys.pal_watch_linux_handoff_watch`](std-sys.html#std-sys-pal_watch_linux_handoff_watch) when transferring one watched root from an overflowing `inotify` instance to its replacement while pinning the directory inode.

<div class="ref-item" id="std-sys-LinuxWatchLive"><a class="ref-name" href="#std-sys-LinuxWatchLive">std.sys.LinuxWatchLive</a></div>

```blood sig
pub enum std.sys.LinuxWatchLive
```

Outcome of [`std.sys.pal_watch_linux_ifd_has_watch`](std-sys.html#std-sys-pal_watch_linux_ifd_has_watch) when verifying in `/proc/self/fdinfo/<ifd>` that `wd` is still armed on `pin_fd`'s `(s_dev, st_ino)`.

<div class="ref-item" id="std-sys-WinWatchInfoClass"><a class="ref-name" href="#std-sys-WinWatchInfoClass">std.sys.WinWatchInfoClass</a></div>

```blood sig
pub enum std.sys.WinWatchInfoClass
```

Which Win32 directory-change information class to arm on a root handle.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-sys-PAL_WATCH_WIN_BUF_CAP"><a class="ref-name" href="#std-sys-PAL_WATCH_WIN_BUF_CAP">std.sys.PAL_WATCH_WIN_BUF_CAP</a></div>

```blood sig
pub const std.sys.PAL_WATCH_WIN_BUF_CAP: u32
```

<div class="ref-item" id="std-sys-PAL_WATCH_WIN_BUF_OFF"><a class="ref-name" href="#std-sys-PAL_WATCH_WIN_BUF_OFF">std.sys.PAL_WATCH_WIN_BUF_OFF</a></div>

```blood sig
pub const std.sys.PAL_WATCH_WIN_BUF_OFF: u64
```

Pinned cell layout on Windows: `OVERLAPPED` occupies `+0..32`; the 64-byte-aligned notify buffer (`64512` B = 63 KiB, staying below SMB1/2/3's 64 KiB cap and satisfying 8-byte `FILE_NOTIFY_EXTENDED_INFORMATION` alignment) starts at `+64`.

<div class="ref-item" id="std-sys-PAL_WATCH_WIN_CELL_ALIGN"><a class="ref-name" href="#std-sys-PAL_WATCH_WIN_CELL_ALIGN">std.sys.PAL_WATCH_WIN_CELL_ALIGN</a></div>

```blood sig
pub const std.sys.PAL_WATCH_WIN_CELL_ALIGN: u64
```

<div class="ref-item" id="std-sys-PAL_WATCH_WIN_CELL_BYTES"><a class="ref-name" href="#std-sys-PAL_WATCH_WIN_CELL_BYTES">std.sys.PAL_WATCH_WIN_CELL_BYTES</a></div>

```blood sig
pub const std.sys.PAL_WATCH_WIN_CELL_BYTES: u64
```

<div class="ref-item" id="std-sys-PAL_WATCH_WIN_INFINITE"><a class="ref-name" href="#std-sys-PAL_WATCH_WIN_INFINITE">std.sys.PAL_WATCH_WIN_INFINITE</a></div>

```blood sig
pub const std.sys.PAL_WATCH_WIN_INFINITE: u32
```

<div class="ref-item" id="std-sys-PAL_WATCH_WIN_NOTIFY_FILTER"><a class="ref-name" href="#std-sys-PAL_WATCH_WIN_NOTIFY_FILTER">std.sys.PAL_WATCH_WIN_NOTIFY_FILTER</a></div>

```blood sig
pub const std.sys.PAL_WATCH_WIN_NOTIFY_FILTER: u32
```

`FILE_NOTIFY_CHANGE_FILE_NAME | DIR_NAME | ATTRIBUTES | SIZE | LAST_WRITE | CREATION`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-WinWatchCell-owns"><a class="ref-name" href="#std-sys-WinWatchCell-owns">std.sys.WinWatchCell.owns</a></div>

```blood sig
pub fn std.sys.WinWatchCell.owns(cell: std.sys.WinWatchCell, ov_ptr: u64) -> bool
```

Whether a completion's `OVERLAPPED` address (`WinWatchCompletion.ov_ptr`) is `cell`'s, which is how a completion is matched to the root whose request it retires.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for std.sys.LinuxPinResult</code> <code>std.Eq for std.sys.LinuxWatchAdd</code> <code>std.Eq for std.sys.LinuxWatchAddKind</code> <code>std.Eq for std.sys.LinuxWatchGuard</code> <code>std.Eq for std.sys.LinuxWatchHandles</code> <code>std.Eq for std.sys.LinuxWatchHandoff</code> <code>std.Eq for std.sys.LinuxWatchHandoffKind</code> <code>std.Eq for std.sys.LinuxWatchLive</code> <code>std.Eq for std.sys.WinWatchArmResult</code> <code>std.Eq for std.sys.WinWatchCancelResult</code> <code>std.Eq for std.sys.WinWatchCompletion</code> <code>std.Eq for std.sys.WinWatchInfoClass</code> <code>std.Eq for std.sys.WinWatchOverlapped</code> <code>std.Eq for std.sys.WinWatchPollResult</code> <code>std.Show for std.sys.LinuxPinResult</code> <code>std.Show for std.sys.LinuxWatchAdd</code> <code>std.Show for std.sys.LinuxWatchAddKind</code> <code>std.Show for std.sys.LinuxWatchGuard</code> <code>std.Show for std.sys.LinuxWatchHandles</code> <code>std.Show for std.sys.LinuxWatchHandoff</code> <code>std.Show for std.sys.LinuxWatchHandoffKind</code> <code>std.Show for std.sys.LinuxWatchLive</code> <code>std.Show for std.sys.WinWatchArmResult</code> <code>std.Show for std.sys.WinWatchCancelResult</code> <code>std.Show for std.sys.WinWatchCompletion</code> <code>std.Show for std.sys.WinWatchInfoClass</code> <code>std.Show for std.sys.WinWatchOverlapped</code> <code>std.Show for std.sys.WinWatchPollResult</code></p>


## std/sys/pal/watch/darwin.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sys-DarwinWatchCtx"><a class="ref-name" href="#std-sys-DarwinWatchCtx">std.sys.DarwinWatchCtx</a></div>

```blood sig
pub struct std.sys.DarwinWatchCtx
```

One stream's pinned context and record ring, as [`std.sys.pal_watch_darwin_stream_open`](std-sys.html#std-sys-pal_watch_darwin_stream_open) answers it.

<div class="ref-item" id="std-sys-DarwinWatchHandles"><a class="ref-name" href="#std-sys-DarwinWatchHandles">std.sys.DarwinWatchHandles</a></div>

```blood sig
pub struct std.sys.DarwinWatchHandles
```

Everything one watcher resolved once: the wakeup pipe, the serial `dispatch_queue` every stream delivers on, the two framework handles, the entry points every call goes through, and the shared state that guards stream close.

<div class="ref-item" id="std-sys-DarwinWatchRecord"><a class="ref-name" href="#std-sys-DarwinWatchRecord">std.sys.DarwinWatchRecord</a></div>

```blood sig
pub struct std.sys.DarwinWatchRecord
```

One record the FSEvents callback carried: the raw `kFSEventStreamEventFlag` bits and the service's event id.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_CTX_ALIGN"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_CTX_ALIGN">std.sys.PAL_WATCH_DARWIN_CTX_ALIGN</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_CTX_ALIGN: u64
```

One stream's pinned context: the 128-byte header above, then `PAL_WATCH_DARWIN_RING_SLOTS` slots of 1056 bytes.

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_CTX_BYTES"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_CTX_BYTES">std.sys.PAL_WATCH_DARWIN_CTX_BYTES</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_CTX_BYTES: u64
```

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_EVENT_IDS_WRAPPED"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_EVENT_IDS_WRAPPED">std.sys.PAL_WATCH_DARWIN_EVENT_IDS_WRAPPED</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_EVENT_IDS_WRAPPED: u32
```

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_ITEM_CHANGE_OWNER"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_ITEM_CHANGE_OWNER">std.sys.PAL_WATCH_DARWIN_ITEM_CHANGE_OWNER</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_ITEM_CHANGE_OWNER: u32
```

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_ITEM_CREATED"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_ITEM_CREATED">std.sys.PAL_WATCH_DARWIN_ITEM_CREATED</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_ITEM_CREATED: u32
```

`kFSEventStreamEventFlagItem*`: what happened to one path.

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_ITEM_FINDER_INFO_MOD"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_ITEM_FINDER_INFO_MOD">std.sys.PAL_WATCH_DARWIN_ITEM_FINDER_INFO_MOD</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_ITEM_FINDER_INFO_MOD: u32
```

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_ITEM_INODE_META_MOD"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_ITEM_INODE_META_MOD">std.sys.PAL_WATCH_DARWIN_ITEM_INODE_META_MOD</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_ITEM_INODE_META_MOD: u32
```

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_ITEM_IS_DIR"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_ITEM_IS_DIR">std.sys.PAL_WATCH_DARWIN_ITEM_IS_DIR</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_ITEM_IS_DIR: u32
```

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_ITEM_MODIFIED"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_ITEM_MODIFIED">std.sys.PAL_WATCH_DARWIN_ITEM_MODIFIED</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_ITEM_MODIFIED: u32
```

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_ITEM_REMOVED"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_ITEM_REMOVED">std.sys.PAL_WATCH_DARWIN_ITEM_REMOVED</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_ITEM_REMOVED: u32
```

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_ITEM_RENAMED"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_ITEM_RENAMED">std.sys.PAL_WATCH_DARWIN_ITEM_RENAMED</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_ITEM_RENAMED: u32
```

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_ITEM_XATTR_MOD"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_ITEM_XATTR_MOD">std.sys.PAL_WATCH_DARWIN_ITEM_XATTR_MOD</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_ITEM_XATTR_MOD: u32
```

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_KERNEL_DROPPED"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_KERNEL_DROPPED">std.sys.PAL_WATCH_DARWIN_KERNEL_DROPPED</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_KERNEL_DROPPED: u32
```

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_LOST"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_LOST">std.sys.PAL_WATCH_DARWIN_LOST</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_LOST: u32
```

Every flag above in one mask: an event carrying any of them drops the rest of its batch.

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_MOUNT"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_MOUNT">std.sys.PAL_WATCH_DARWIN_MOUNT</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_MOUNT: u32
```

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_MUST_SCAN_SUBDIRS"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_MUST_SCAN_SUBDIRS">std.sys.PAL_WATCH_DARWIN_MUST_SCAN_SUBDIRS</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_MUST_SCAN_SUBDIRS: u32
```

`kFSEventStreamEventFlag*` (`<CoreServices/FSEvents.h>`) that says events were dropped, or that the watched root itself moved: the consumer has to rescan the root, because no path can be replayed.

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_RING_SLOTS"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_RING_SLOTS">std.sys.PAL_WATCH_DARWIN_RING_SLOTS</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_RING_SLOTS: u64
```

One FSEvents callback slot: a 16-byte header (the `kFSEventStreamEventFlag` bits packed with the path's byte length, then the service's event id) and a `PATH_MAX` path.

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_ROOT_CHANGED"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_ROOT_CHANGED">std.sys.PAL_WATCH_DARWIN_ROOT_CHANGED</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_ROOT_CHANGED: u32
```

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_UNMOUNT"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_UNMOUNT">std.sys.PAL_WATCH_DARWIN_UNMOUNT</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_UNMOUNT: u32
```

<div class="ref-item" id="std-sys-PAL_WATCH_DARWIN_USER_DROPPED"><a class="ref-name" href="#std-sys-PAL_WATCH_DARWIN_USER_DROPPED">std.sys.PAL_WATCH_DARWIN_USER_DROPPED</a></div>

```blood sig
pub const std.sys.PAL_WATCH_DARWIN_USER_DROPPED: u32
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-pal_watch_darwin_canonical"><a class="ref-name" href="#std-sys-pal_watch_darwin_canonical">std.sys.pal_watch_darwin_canonical</a></div>

```blood sig
pub fn std.sys.pal_watch_darwin_canonical(path: str) -> Option<str> needs { std.sys.Fs }
```

The kernel's own path for `path`: `F_GETPATH` on the directory's descriptor states the case and Unicode form the file system stores, which is the only spelling `FSEvents` ever reports.

<div class="ref-item" id="std-sys-pal_watch_darwin_close"><a class="ref-name" href="#std-sys-pal_watch_darwin_close">std.sys.pal_watch_darwin_close</a></div>

```blood sig
pub fn std.sys.pal_watch_darwin_close(move h: std.sys.DarwinWatchHandles) needs { std.sys.Fs }
```

Closes the queue and the pipe and drops the frameworks when no stream is live.

<div class="ref-item" id="std-sys-pal_watch_darwin_ctx_free"><a class="ref-name" href="#std-sys-pal_watch_darwin_ctx_free">std.sys.pal_watch_darwin_ctx_free</a></div>

```blood sig
pub fn std.sys.pal_watch_darwin_ctx_free(move ctx: std.sys.DarwinWatchCtx) needs { std.sys.Fs }
```

Frees one stream's pinned ring.

<div class="ref-item" id="std-sys-pal_watch_darwin_next"><a class="ref-name" href="#std-sys-pal_watch_darwin_next">std.sys.pal_watch_darwin_next</a></div>

```blood sig
pub fn std.sys.pal_watch_darwin_next(c: std.sys.DarwinWatchCtx, mut path: std.bytes.Bytes) -> Option<std.sys.DarwinWatchRecord> needs { std.sys.Fs }
```

Takes the next record a stream's callback left, copying its path into `path`; `None` when the ring is empty.

<div class="ref-item" id="std-sys-pal_watch_darwin_open"><a class="ref-name" href="#std-sys-pal_watch_darwin_open">std.sys.pal_watch_darwin_open</a></div>

```blood sig
pub fn std.sys.pal_watch_darwin_open() -> std.sys.DarwinWatchHandles needs { std.sys.Fs } fails { std.sys.IoError }
```

Opens one watcher's wakeup pipe, serial `dispatch_queue` and framework handles.

<div class="ref-item" id="std-sys-pal_watch_darwin_queue_barrier"><a class="ref-name" href="#std-sys-pal_watch_darwin_queue_barrier">std.sys.pal_watch_darwin_queue_barrier</a></div>

```blood sig
pub fn std.sys.pal_watch_darwin_queue_barrier(h: std.sys.DarwinWatchHandles) needs { std.sys.Fs }
```

Meets the serial queue after every stream is stopped: the no-op runs only once each callback the framework already dispatched has returned, which is what makes freeing a stream's ring safe.

<div class="ref-item" id="std-sys-pal_watch_darwin_started_ns"><a class="ref-name" href="#std-sys-pal_watch_darwin_started_ns">std.sys.pal_watch_darwin_started_ns</a></div>

```blood sig
pub fn std.sys.pal_watch_darwin_started_ns(ctx: std.sys.DarwinWatchCtx) -> i64 needs { std.sys.Fs }
```

Wall-clock nanoseconds since the Unix epoch when stream `ctx` started: the line a path's birth time is compared against to tell a create from the first change to a file already there.

<div class="ref-item" id="std-sys-pal_watch_darwin_stream_open"><a class="ref-name" href="#std-sys-pal_watch_darwin_stream_open">std.sys.pal_watch_darwin_stream_open</a></div>

```blood sig
pub fn std.sys.pal_watch_darwin_stream_open(h: std.sys.DarwinWatchHandles, root: str) -> Option<std.sys.DarwinWatchCtx> needs { std.sys.Fs }
```

Opens one stream over the canonical path `root`, answering its pinned context.

<div class="ref-item" id="std-sys-pal_watch_darwin_stream_stop"><a class="ref-name" href="#std-sys-pal_watch_darwin_stream_stop">std.sys.pal_watch_darwin_stream_stop</a></div>

```blood sig
pub fn std.sys.pal_watch_darwin_stream_stop(h: std.sys.DarwinWatchHandles, c: std.sys.DarwinWatchCtx) needs { std.sys.Fs }
```

Stops one stream and lets the framework retire it.

<div class="ref-item" id="std-sys-pal_watch_darwin_take_overrun"><a class="ref-name" href="#std-sys-pal_watch_darwin_take_overrun">std.sys.pal_watch_darwin_take_overrun</a></div>

```blood sig
pub fn std.sys.pal_watch_darwin_take_overrun(ctx: std.sys.DarwinWatchCtx) -> u64 needs { std.sys.Fs }
```

How many records a stream dropped for want of ring room since the last call.

<div class="ref-item" id="std-sys-pal_watch_darwin_wait"><a class="ref-name" href="#std-sys-pal_watch_darwin_wait">std.sys.pal_watch_darwin_wait</a></div>

```blood sig
pub fn std.sys.pal_watch_darwin_wait(h: std.sys.DarwinWatchHandles, timeout_ms: i32) -> bool needs { std.sys.Fs } fails { std.sys.IoError }
```

Waits up to `timeout_ms` for any stream to wake the watcher (`0` is one non-blocking look), then empties the pipe and answers whether a wakeup was there.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for std.sys.DarwinWatchRecord</code> <code>std.Show for std.sys.DarwinWatchRecord</code></p>


## std/sys/pal/watch/linux_guard.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-pal_watch_linux_add_watch_batch_checked"><a class="ref-name" href="#std-sys-pal_watch_linux_add_watch_batch_checked">std.sys.pal_watch_linux_add_watch_batch_checked</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_add_watch_batch_checked(ifd: i32, paths: Vec<std.bytes.Bytes>, mask: u32, mut out: Vec<std.sys.LinuxWatchAdd>) needs { std.sys.Fs }
```

Batch variant of [`std.sys.pal_watch_linux_add_watch_checked`](std-sys.html#std-sys-pal_watch_linux_add_watch_checked) inside a single `Arena` frame.

<div class="ref-item" id="std-sys-pal_watch_linux_add_watch_checked"><a class="ref-name" href="#std-sys-pal_watch_linux_add_watch_checked">std.sys.pal_watch_linux_add_watch_checked</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_add_watch_checked(ifd: i32, path: [u8], mask: u32) -> std.sys.LinuxWatchAdd needs { std.sys.Fs }
```

Adds or looks up one Linux `inotify` directory watch for raw OS `path` bytes, distinguishing a newly created watch (`Created`) from a verified existing watch on the same pinned inode (`Existing`), a pre-mutation post-`EEXIST` pin failure (`PinFailed`), an unverifiable post-lookup probe (`Ambiguous`), proven displacement (`Displaced`), or another failure (`Failed`).

<div class="ref-item" id="std-sys-pal_watch_linux_add_watch_checked_unproc"><a class="ref-name" href="#std-sys-pal_watch_linux_add_watch_checked_unproc">std.sys.pal_watch_linux_add_watch_checked_unproc</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_add_watch_checked_unproc(ifd: i32, path: [u8], mask: u32) -> std.sys.LinuxWatchAdd needs { std.sys.Fs }
```

Like [`std.sys.pal_watch_linux_add_watch_checked`](std-sys.html#std-sys-pal_watch_linux_add_watch_checked), bypassing `/proc/self/fd` to exercise the pinned-descriptor `(st_dev, st_ino)` fallback directly.

<div class="ref-item" id="std-sys-pal_watch_linux_add_watch_fd"><a class="ref-name" href="#std-sys-pal_watch_linux_add_watch_fd">std.sys.pal_watch_linux_add_watch_fd</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_add_watch_fd(ifd: i32, dir_fd: i32, mask: u32) -> std.sys.LinuxWatchAdd needs { std.sys.Fs }
```

Adds or looks up one Linux `inotify` directory watch on an already-open directory descriptor `dir_fd` via `/proc/self/fd/<dir_fd>`.

<div class="ref-item" id="std-sys-pal_watch_linux_add_watch_if_id"><a class="ref-name" href="#std-sys-pal_watch_linux_add_watch_if_id">std.sys.pal_watch_linux_add_watch_if_id</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_add_watch_if_id(ifd: i32, path: [u8], mask: u32, expected: std.sys.FileId, allow_proc: bool) -> std.sys.LinuxWatchAdd needs { std.sys.Fs }
```

Opens `path` as a directory descriptor, confirms its `fstat` identity matches `expected`, and installs or looks up a Linux `inotify` watch on that pinned inode via `/proc/self/fd/<fd>`.

<div class="ref-item" id="std-sys-pal_watch_linux_guard_open"><a class="ref-name" href="#std-sys-pal_watch_linux_guard_open">std.sys.pal_watch_linux_guard_open</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_guard_open(ifd: i32, ep: i32) -> std.sys.LinuxWatchGuard needs { std.sys.Fs } fails { std.sys.IoError }
```

Opens a private `epoll` sentinel registering `ifd` (under `token`) and `ep` (under `token ^ 1`) so later ownership checks verify the exact open file descriptions.

<div class="ref-item" id="std-sys-pal_watch_linux_guard_owns"><a class="ref-name" href="#std-sys-pal_watch_linux_guard_owns">std.sys.pal_watch_linux_guard_owns</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_guard_owns(guard_ep: i32, fd: i32, tag: u64) -> bool needs { std.sys.Fs }
```

Whether `fd` still refers to the exact open file description registered in `guard_ep` under `tag`.

<div class="ref-item" id="std-sys-pal_watch_linux_handoff_watch"><a class="ref-name" href="#std-sys-pal_watch_linux_handoff_watch">std.sys.pal_watch_linux_handoff_watch</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_handoff_watch(old_ifd: i32, new_ifd: i32, path: [u8], mask: u32, expected_wd: i32) -> std.sys.LinuxWatchHandoff needs { std.sys.Fs }
```

Verifies on a pinned directory descriptor that `old_ifd` still watches `path`'s inode under `expected_wd` and installs (or looks up) the matching watch on `new_ifd` while holding that same descriptor open so a concurrent rename cannot bind a replacement directory.

<div class="ref-item" id="std-sys-pal_watch_linux_ifd_has_watch"><a class="ref-name" href="#std-sys-pal_watch_linux_ifd_has_watch">std.sys.pal_watch_linux_ifd_has_watch</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_ifd_has_watch(ifd: i32, wd: i32, pin_fd: i32, allow_proc: bool) -> std.sys.LinuxWatchLive needs { std.sys.Fs }
```

Checks read-only via `/proc/self/fdinfo/<ifd>` whether `ifd` still holds watch descriptor `wd` for `pin_fd`'s directory inode (`(s_dev, st_ino)`), streaming in a fixed 8 KiB buffer without truncating large watch tables.

<div class="ref-item" id="std-sys-pal_watch_linux_pin_close"><a class="ref-name" href="#std-sys-pal_watch_linux_pin_close">std.sys.pal_watch_linux_pin_close</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_pin_close(pin_fd: i32) needs { std.sys.Fs }
```

Unconditionally closes an exclusively owned directory pin descriptor `pin_fd` (no-op when negative), matching owned `pin_fds` cleanup so `fstat` failures such as `ESTALE` or `EIO` can never leak the descriptor.

<div class="ref-item" id="std-sys-pal_watch_linux_pin_if_id"><a class="ref-name" href="#std-sys-pal_watch_linux_pin_if_id">std.sys.pal_watch_linux_pin_if_id</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_pin_if_id(path: [u8], expected: std.sys.FileId, follow: bool) -> std.sys.LinuxPinResult needs { std.sys.Fs }
```

Opens `path` with `O_PATH | O_DIRECTORY | O_CLOEXEC` (plus `O_NOFOLLOW` when `follow` is `false`) and verifies via `fstat` that it is a live (`st_nlink > 0`) directory matching `expected`.

<div class="ref-item" id="std-sys-pal_watch_linux_pin_is_live"><a class="ref-name" href="#std-sys-pal_watch_linux_pin_is_live">std.sys.pal_watch_linux_pin_is_live</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_pin_is_live(pin_fd: i32, expected: std.sys.FileId) -> bool needs { std.sys.Fs }
```

Whether `pin_fd` still refers to a live (`st_nlink > 0`) directory matching `expected`.


## std/sys/pal/watch/linux.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-pal_watch_linux_add_watch"><a class="ref-name" href="#std-sys-pal_watch_linux_add_watch">std.sys.pal_watch_linux_add_watch</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_add_watch(ifd: i32, path: [u8], mask: u32) -> i32 needs { std.sys.Fs }
```

Adds one `inotify` watch for raw OS `path` bytes (preserving valid non-UTF-8 Linux paths).

<div class="ref-item" id="std-sys-pal_watch_linux_add_watch_batch"><a class="ref-name" href="#std-sys-pal_watch_linux_add_watch_batch">std.sys.pal_watch_linux_add_watch_batch</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_add_watch_batch(ifd: i32, paths: Vec<std.bytes.Bytes>, mask: u32, mut out_wds: Vec<i32>) needs { std.sys.Fs }
```

Adds a batch of `inotify` watches (raw OS byte paths) inside a single `Arena` frame so 50k-directory attaches recycle page-guarded `CStr` slots instead of allocating one frame per dir.

<div class="ref-item" id="std-sys-pal_watch_linux_close"><a class="ref-name" href="#std-sys-pal_watch_linux_close">std.sys.pal_watch_linux_close</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_close(ifd: i32, ep: i32) needs { std.sys.Fs }
```

Closes both Linux watcher descriptors (`ep` and `ifd`).

<div class="ref-item" id="std-sys-pal_watch_linux_list_subdirs"><a class="ref-name" href="#std-sys-pal_watch_linux_list_subdirs">std.sys.pal_watch_linux_list_subdirs</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_list_subdirs(dir: [u8], follow_dir: bool, mut out_names: Vec<std.bytes.Bytes>) -> bool needs { std.sys.Fs }
```

Lists immediate subdirectory names (raw OS bytes, including valid non-UTF-8 Linux names) inside `dir`.

<div class="ref-item" id="std-sys-pal_watch_linux_open"><a class="ref-name" href="#std-sys-pal_watch_linux_open">std.sys.pal_watch_linux_open</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_open() -> std.sys.LinuxWatchHandles needs { std.sys.Fs } fails { std.sys.IoError }
```

Opens one Linux `inotify` descriptor (`IN_NONBLOCK | IN_CLOEXEC`) and one `epoll` descriptor (`EPOLL_CLOEXEC`) with `ifd` registered for `EPOLLIN`.

<div class="ref-item" id="std-sys-pal_watch_linux_read"><a class="ref-name" href="#std-sys-pal_watch_linux_read">std.sys.pal_watch_linux_read</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_read(ifd: i32, mut buf: [u8]) -> i64 needs { std.sys.Fs }
```

Non-blocking read from the Linux `inotify` fd.

<div class="ref-item" id="std-sys-pal_watch_linux_rm_watch"><a class="ref-name" href="#std-sys-pal_watch_linux_rm_watch">std.sys.pal_watch_linux_rm_watch</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_rm_watch(ifd: i32, wd: i32) needs { std.sys.Fs }
```

Removes one Linux `inotify` watch descriptor; errors are ignored because the kernel may have already retired `wd`.

<div class="ref-item" id="std-sys-pal_watch_linux_wait"><a class="ref-name" href="#std-sys-pal_watch_linux_wait">std.sys.pal_watch_linux_wait</a></div>

```blood sig
pub fn std.sys.pal_watch_linux_wait(ep: i32, timeout_ms: i32) -> bool needs { std.sys.Fs } fails { std.sys.IoError }
```

Waits up to `timeout_ms` on the Linux watcher's `epoll` fd.


## std/sys/pal/watch/windows.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-pal_watch_win_arm"><a class="ref-name" href="#std-sys-pal_watch_win_arm">std.sys.pal_watch_win_arm</a></div>

```blood sig
pub fn std.sys.pal_watch_win_arm(dir: std.sys.WinWatchDir, c: std.sys.WinWatchCell, buf_len: u32, mode: std.sys.WinWatchInfoClass) -> std.sys.WinWatchArmResult needs { std.sys.Fs }
```

Zeroes `OVERLAPPED` at `cell + 0..32` and arms one recursive overlapped `ReadDirectoryChangesExW` (`Extended`) or `ReadDirectoryChangesW` (`Basic`).

<div class="ref-item" id="std-sys-pal_watch_win_cancel"><a class="ref-name" href="#std-sys-pal_watch_win_cancel">std.sys.pal_watch_win_cancel</a></div>

```blood sig
pub fn std.sys.pal_watch_win_cancel(dir: std.sys.WinWatchDir, cell: std.sys.WinWatchCell) -> std.sys.WinWatchCancelResult needs { std.sys.Fs }
```

Cancels the pending overlapped request on `(h_dir, cell)` via `CancelIoEx`.

<div class="ref-item" id="std-sys-pal_watch_win_cell_alloc"><a class="ref-name" href="#std-sys-pal_watch_win_cell_alloc">std.sys.pal_watch_win_cell_alloc</a></div>

```blood sig
pub fn std.sys.pal_watch_win_cell_alloc() -> Option<std.sys.WinWatchCell> needs { std.sys.Fs }
```

Allocates one pinned 64-byte-aligned cell (`OVERLAPPED` at `+0..32`, in-flight word at `+32`, 63 KiB notify buffer at `+64`) and zeroes all of it.

<div class="ref-item" id="std-sys-pal_watch_win_cell_copy"><a class="ref-name" href="#std-sys-pal_watch_win_cell_copy">std.sys.pal_watch_win_cell_copy</a></div>

```blood sig
pub fn std.sys.pal_watch_win_cell_copy(cell: std.sys.WinWatchCell, bytes: u64, mut out: std.bytes.Bytes) needs { std.sys.Fs }
```

Copies `bytes` (clamped to `PAL_WATCH_WIN_BUF_CAP`) out of `cell + 64` into `out` so the caller can immediately re-arm the pinned buffer before parsing.

<div class="ref-item" id="std-sys-pal_watch_win_cell_free"><a class="ref-name" href="#std-sys-pal_watch_win_cell_free">std.sys.pal_watch_win_cell_free</a></div>

```blood sig
pub fn std.sys.pal_watch_win_cell_free(move cell: std.sys.WinWatchCell) needs { std.sys.Fs }
```

Frees a pinned cell allocated by [`std.sys.pal_watch_win_cell_alloc`](std-sys.html#std-sys-pal_watch_win_cell_alloc).

<div class="ref-item" id="std-sys-pal_watch_win_close_dir"><a class="ref-name" href="#std-sys-pal_watch_win_close_dir">std.sys.pal_watch_win_close_dir</a></div>

```blood sig
pub fn std.sys.pal_watch_win_close_dir(move dir: std.sys.WinWatchDir) needs { std.sys.Fs }
```

Closes a directory handle from [`std.sys.pal_watch_win_open_dir`](std-sys.html#std-sys-pal_watch_win_open_dir).

<div class="ref-item" id="std-sys-pal_watch_win_close_port"><a class="ref-name" href="#std-sys-pal_watch_win_close_port">std.sys.pal_watch_win_close_port</a></div>

```blood sig
pub fn std.sys.pal_watch_win_close_port(move port: std.sys.WinWatchPort) needs { std.sys.Fs }
```

Closes a completion port from [`std.sys.pal_watch_win_iocp_create`](std-sys.html#std-sys-pal_watch_win_iocp_create).

<div class="ref-item" id="std-sys-pal_watch_win_final_path"><a class="ref-name" href="#std-sys-pal_watch_win_final_path">std.sys.pal_watch_win_final_path</a></div>

```blood sig
pub fn std.sys.pal_watch_win_final_path(dir: std.sys.WinWatchDir) -> Option<Vec<u16>> needs { std.sys.Fs }
```

Queries the current normalized final path (`GetFinalPathNameByHandleW(..., 0)`) of `h_dir` as exact UTF-16 code units (excluding NUL) for silent root-rename detection.

<div class="ref-item" id="std-sys-pal_watch_win_handle_count"><a class="ref-name" href="#std-sys-pal_watch_win_handle_count">std.sys.pal_watch_win_handle_count</a></div>

```blood sig
pub fn std.sys.pal_watch_win_handle_count() -> u32 needs { std.sys.Fs }
```

Current open Win32 kernel handle count for this process (`GetProcessHandleCount`), or `0` on non-Windows hosts or layers without the native watcher token.

<div class="ref-item" id="std-sys-pal_watch_win_iocp_associate"><a class="ref-name" href="#std-sys-pal_watch_win_iocp_associate">std.sys.pal_watch_win_iocp_associate</a></div>

```blood sig
pub fn std.sys.pal_watch_win_iocp_associate(h_dir: std.sys.WinWatchDir, port: std.sys.WinWatchPort, key: u64) -> bool needs { std.sys.Fs }
```

Associates an open overlapped directory handle `h_dir` with `port` under `key`.

<div class="ref-item" id="std-sys-pal_watch_win_iocp_create"><a class="ref-name" href="#std-sys-pal_watch_win_iocp_create">std.sys.pal_watch_win_iocp_create</a></div>

```blood sig
pub fn std.sys.pal_watch_win_iocp_create() -> std.sys.WinWatchPort needs { std.sys.Fs } fails { std.sys.IoError }
```

Creates a private Win32 I/O Completion Port (`NumberOfConcurrentThreads = 1`).

<div class="ref-item" id="std-sys-pal_watch_win_open_dir"><a class="ref-name" href="#std-sys-pal_watch_win_open_dir">std.sys.pal_watch_win_open_dir</a></div>

```blood sig
pub fn std.sys.pal_watch_win_open_dir(path: str) -> Option<std.sys.WinWatchDir> needs { std.sys.Fs }
```

Opens an existing directory for overlapped `ReadDirectoryChangesExW` / `ReadDirectoryChangesW` (`FILE_LIST_DIRECTORY`, full share `R|W|D`, `OPEN_EXISTING`, `FILE_FLAG_BACKUP_SEMANTICS | FILE_FLAG_OVERLAPPED`), validating via `GetFileInformationByHandle` that the target is a directory (never a regular file).

<div class="ref-item" id="std-sys-pal_watch_win_overlapped_result"><a class="ref-name" href="#std-sys-pal_watch_win_overlapped_result">std.sys.pal_watch_win_overlapped_result</a></div>

```blood sig
pub fn std.sys.pal_watch_win_overlapped_result(dir: std.sys.WinWatchDir, cell: std.sys.WinWatchCell) -> std.sys.WinWatchOverlapped needs { std.sys.Fs }
```

Calls `GetOverlappedResult(h_dir, cell, &transferred, FALSE)` after an IOCP completion arrives so Win32 translates `OVERLAPPED.Internal` (`NTSTATUS`) into `GetLastError()`.

<div class="ref-item" id="std-sys-pal_watch_win_poll"><a class="ref-name" href="#std-sys-pal_watch_win_poll">std.sys.pal_watch_win_poll</a></div>

```blood sig
pub fn std.sys.pal_watch_win_poll(port: std.sys.WinWatchPort, timeout_ms: u32, mut out: Vec<std.sys.WinWatchCompletion>) -> std.sys.WinWatchPollResult needs { std.sys.Fs }
```

Polls up to 32 IOCP completions from `port` into `out` with `timeout_ms` (`PAL_WATCH_WIN_INFINITE` waits indefinitely).


## std/sys/pal/win/fs.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sys-WinByHandleFileInfo"><a class="ref-name" href="#std-sys-WinByHandleFileInfo">std.sys.WinByHandleFileInfo</a></div>

```blood sig
pub struct std.sys.WinByHandleFileInfo
```

Win32 `BY_HANDLE_FILE_INFORMATION` (52 bytes).

<div class="ref-item" id="std-sys-WinFileAttrData"><a class="ref-name" href="#std-sys-WinFileAttrData">std.sys.WinFileAttrData</a></div>

```blood sig
pub struct std.sys.WinFileAttrData
```

Win32 `WIN32_FILE_ATTRIBUTE_DATA` (36 bytes).

<div class="ref-item" id="std-sys-WinFileAttrTagInfo"><a class="ref-name" href="#std-sys-WinFileAttrTagInfo">std.sys.WinFileAttrTagInfo</a></div>

```blood sig
pub struct std.sys.WinFileAttrTagInfo
```

Win32 `FILE_ATTRIBUTE_TAG_INFO` (8 bytes, align 4).

<div class="ref-item" id="std-sys-WinFileBasicInfo"><a class="ref-name" href="#std-sys-WinFileBasicInfo">std.sys.WinFileBasicInfo</a></div>

```blood sig
pub struct std.sys.WinFileBasicInfo
```

Win32 `FILE_BASIC_INFO` (40 bytes, align 8).

<div class="ref-item" id="std-sys-WinFileStandardInfo"><a class="ref-name" href="#std-sys-WinFileStandardInfo">std.sys.WinFileStandardInfo</a></div>

```blood sig
pub struct std.sys.WinFileStandardInfo
```

Win32 `FILE_STANDARD_INFO` (24 bytes, align 8).

<div class="ref-item" id="std-sys-WinFindDataW"><a class="ref-name" href="#std-sys-WinFindDataW">std.sys.WinFindDataW</a></div>

```blood sig
pub struct std.sys.WinFindDataW
```

Win32 `WIN32_FIND_DATAW` (592 bytes, align 4; `FILETIME` split into `{u32, u32}` so `reserved0` sits at exact offset `36` and `file_name` at offset `44`).

<div class="ref-item" id="std-sys-WinOverlapped"><a class="ref-name" href="#std-sys-WinOverlapped">std.sys.WinOverlapped</a></div>

```blood sig
pub struct std.sys.WinOverlapped
```

Win64 `OVERLAPPED` (32 bytes, zero `Ptr<T>` fields).

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-sys-WIN_LOCK_OFFSET_HI"><a class="ref-name" href="#std-sys-WIN_LOCK_OFFSET_HI">std.sys.WIN_LOCK_OFFSET_HI</a></div>

```blood sig
pub const std.sys.WIN_LOCK_OFFSET_HI: u32
```

<div class="ref-item" id="std-sys-WIN_LOCK_OFFSET_LO"><a class="ref-name" href="#std-sys-WIN_LOCK_OFFSET_LO">std.sys.WIN_LOCK_OFFSET_LO</a></div>

```blood sig
pub const std.sys.WIN_LOCK_OFFSET_LO: u32
```

High sentinel byte offset (`0x7FFF_FFFF_0000_0000`, past EOF) locked by `LockFileEx` so mandatory Windows byte-range locks behave like POSIX advisory `flock` and never block `ReadFile` on bytes `0..256` (e.g.

<div class="ref-item" id="std-sys-WIN_REPARSE_NAME_SURROGATE_BIT"><a class="ref-name" href="#std-sys-WIN_REPARSE_NAME_SURROGATE_BIT">std.sys.WIN_REPARSE_NAME_SURROGATE_BIT</a></div>

```blood sig
pub const std.sys.WIN_REPARSE_NAME_SURROGATE_BIT: u32
```

Windows reparse-tag name-surrogate bit (`IsReparseTagNameSurrogate(tag)`): set on symlinks, mount-point junctions, WSL symlinks, etc.; clear on `IO_REPARSE_TAG_APPEXECLINK` and cloud placeholders.

<div class="ref-item" id="std-sys-WIN_REPARSE_TAG_APPEXECLINK"><a class="ref-name" href="#std-sys-WIN_REPARSE_TAG_APPEXECLINK">std.sys.WIN_REPARSE_TAG_APPEXECLINK</a></div>

```blood sig
pub const std.sys.WIN_REPARSE_TAG_APPEXECLINK: u32
```

<div class="ref-item" id="std-sys-WIN_REPARSE_TAG_MOUNT_POINT"><a class="ref-name" href="#std-sys-WIN_REPARSE_TAG_MOUNT_POINT">std.sys.WIN_REPARSE_TAG_MOUNT_POINT</a></div>

```blood sig
pub const std.sys.WIN_REPARSE_TAG_MOUNT_POINT: u32
```

<div class="ref-item" id="std-sys-WIN_REPARSE_TAG_SYMLINK"><a class="ref-name" href="#std-sys-WIN_REPARSE_TAG_SYMLINK">std.sys.WIN_REPARSE_TAG_SYMLINK</a></div>

```blood sig
pub const std.sys.WIN_REPARSE_TAG_SYMLINK: u32
```

<div class="ref-item" id="std-sys-WIN_SHARE_ALL"><a class="ref-name" href="#std-sys-WIN_SHARE_ALL">std.sys.WIN_SHARE_ALL</a></div>

```blood sig
pub const std.sys.WIN_SHARE_ALL: u32
```

`FILE_SHARE_READ | FILE_SHARE_WRITE | FILE_SHARE_DELETE`: passed to every `CreateFileW` and `NtCreateFile` call so concurrent readers, atomic renames, and POSIX-semantics unlinks never spuriously conflict.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-win_fstat"><a class="ref-name" href="#std-sys-win_fstat">std.sys.win_fstat</a></div>

```blood sig
pub fn std.sys.win_fstat(raw: i32, mut st: std.sys.CStat) needs { std.os.Libc } fails { std.os.Errno }
```

Both path and descriptor stats use FileIdInfo on the same pinned handle as the metadata.

<div class="ref-item" id="std-sys-win_lstat"><a class="ref-name" href="#std-sys-win_lstat">std.sys.win_lstat</a></div>

```blood sig
pub fn std.sys.win_lstat(path: str, mut st: std.sys.CStat) needs { std.os.Libc } fails { std.os.Errno }
```

`lstat` on Windows (does not follow symlinks or directory junctions).

<div class="ref-item" id="std-sys-win_stat"><a class="ref-name" href="#std-sys-win_stat">std.sys.win_stat</a></div>

```blood sig
pub fn std.sys.win_stat(path: str, mut st: std.sys.CStat) needs { std.os.Libc } fails { std.os.Errno }
```

`stat` on Windows (follows symlinks).


## std/sys/pal/win/fs/convert.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sys-WinDirPackStep"><a class="ref-name" href="#std-sys-WinDirPackStep">std.sys.WinDirPackStep</a></div>

```blood sig
pub struct std.sys.WinDirPackStep
```

Result of one incremental step of `win_pack_dir_info_step` over a native `FILE_ID_BOTH_DIR_INFO` batch buffer.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-WIN_STAT_ID_HIGH"><a class="ref-name" href="#std-WIN_STAT_ID_HIGH">std.WIN_STAT_ID_HIGH</a></div>

```blood sig
const std.WIN_STAT_ID_HIGH: u64
```

<div class="ref-item" id="std-WIN_STAT_VOLUME"><a class="ref-name" href="#std-WIN_STAT_VOLUME">std.WIN_STAT_VOLUME</a></div>

```blood sig
const std.WIN_STAT_VOLUME: u64
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-win_attrs_to_mode"><a class="ref-name" href="#std-sys-win_attrs_to_mode">std.sys.win_attrs_to_mode</a></div>

```blood sig
pub fn std.sys.win_attrs_to_mode(attrs: u32, reparse_tag: u32) -> u16
```

Maps Win32 `dwFileAttributes` and optional `reparse_tag` into POSIX `st_mode`: - Name-surrogate reparse point -> `0xA000` (`S_IFLNK`) - `IO_REPARSE_TAG_APPEXECLINK` -> `0x8000` (`S_IFREG`, handled safely without crashing) - `FILE_ATTRIBUTE_DIRECTORY` -> `0x4000` (`S_IFDIR`) - Regular -> `0x8000` (`S_IFREG`) - `FILE_ATTRIBUTE_READONLY` clears `0o222` (`146`) write permission bits.

<div class="ref-item" id="std-sys-win_decode_reparse_target"><a class="ref-name" href="#std-sys-win_decode_reparse_target">std.sys.win_decode_reparse_target</a></div>

```blood sig
pub fn std.sys.win_decode_reparse_target(buf: [u8], len: u64) -> Option<str>
```

Decodes a Win32 `REPARSE_DATA_BUFFER` from `FSCTL_GET_REPARSE_POINT` into its UTF-8 link target for `IO_REPARSE_TAG_SYMLINK` and `IO_REPARSE_TAG_MOUNT_POINT`.

<div class="ref-item" id="std-sys-win_filetime_to_timespec"><a class="ref-name" href="#std-sys-win_filetime_to_timespec">std.sys.win_filetime_to_timespec</a></div>

```blood sig
pub fn std.sys.win_filetime_to_timespec(lo: u32, hi: u32) -> (i64, i64)
```

Converts a Win32 `FILETIME` (`lo`, `hi`, 100 ns intervals since 1601-01-01 UTC) to a Unix `(tv_sec, tv_nsec)` pair (`0 <= tv_nsec < 1_000_000_000`).

<div class="ref-item" id="std-sys-win_fill_cstat_from_attrs"><a class="ref-name" href="#std-sys-win_fill_cstat_from_attrs">std.sys.win_fill_cstat_from_attrs</a></div>

```blood sig
pub fn std.sys.win_fill_cstat_from_attrs(mut st: std.sys.CStat, data: std.sys.WinFileAttrData, reparse_tag: u32)
```

Fills `st` from `WIN32_FILE_ATTRIBUTE_DATA` + verified `reparse_tag` (handle-denied root fallback where `identity` is `.None` and Win32 exposes only `ftCreationTime`, no `ChangeTime`).

<div class="ref-item" id="std-sys-win_fill_cstat_from_find"><a class="ref-name" href="#std-sys-win_fill_cstat_from_find">std.sys.win_fill_cstat_from_find</a></div>

```blood sig
pub fn std.sys.win_fill_cstat_from_find(mut st: std.sys.CStat, data: std.sys.WinFindDataW, reparse_tag: u32)
```

Fills `st` from `WIN32_FIND_DATAW` + verified `reparse_tag` (handle-denied locked-path fallback where `identity` is `.None` and Win32 exposes only `ftCreationTime`, no `ChangeTime`).

<div class="ref-item" id="std-sys-win_fill_cstat_from_info"><a class="ref-name" href="#std-sys-win_fill_cstat_from_info">std.sys.win_fill_cstat_from_info</a></div>

```blood sig
pub fn std.sys.win_fill_cstat_from_info(mut st: std.sys.CStat, info: std.sys.WinByHandleFileInfo, identity: Option<std.sys.FileId>, reparse_tag: u32, alloc_bytes: u64, change_time: Option<i64>)
```

Fills `st` from `BY_HANDLE_FILE_INFORMATION` + verified `reparse_tag` + NTFS `alloc_bytes` + optional NTFS/ReFS `FILE_BASIC_INFO.ChangeTime` (`change_time`).

<div class="ref-item" id="std-sys-win_is_symlink_or_junction"><a class="ref-name" href="#std-sys-win_is_symlink_or_junction">std.sys.win_is_symlink_or_junction</a></div>

```blood sig
pub fn std.sys.win_is_symlink_or_junction(attrs: u32, reparse_tag: u32) -> bool
```

Whether `(attrs, reparse_tag)` denotes a Windows name-surrogate reparse point (symlinks, directory mount-point junctions, WSL symlinks, etc.) via the standard name-surrogate bit `0x2000_0000`.

<div class="ref-item" id="std-sys-win_ntstatus_to_errno"><a class="ref-name" href="#std-sys-win_ntstatus_to_errno">std.sys.win_ntstatus_to_errno</a></div>

```blood sig
pub fn std.sys.win_ntstatus_to_errno(status: u32) -> i32
```

Translates an `NTSTATUS` failure code from `NtCreateFile` into the matching `std.os.E*` errno.

<div class="ref-item" id="std-sys-win_pack_cstat"><a class="ref-name" href="#std-sys-win_pack_cstat">std.sys.win_pack_cstat</a></div>

```blood sig
pub fn std.sys.win_pack_cstat(mut st: std.sys.CStat, identity: Option<std.sys.FileId>, mode: u16, nlink: u64, size: u64, alloc_bytes: u64, atime_sec: i64, atime_nsec: i64, mtime_sec: i64, mtime_nsec: i64, ctime_sec: i64, ctime_nsec: i64)
```

Populates `st` (`CStat`) at the target's `StatLayout` offsets from Win32 metadata fields.

<div class="ref-item" id="std-sys-win_pack_dir_info"><a class="ref-name" href="#std-sys-win_pack_dir_info">std.sys.win_pack_dir_info</a></div>

```blood sig
pub fn std.sys.win_pack_dir_info(src: [u8], filled: u64, mut dst: [u8]) -> u64
```

Repacks a kernel `FILE_ID_BOTH_DIR_INFO` buffer `src[0..filled]` into `dst` using the target's `DirentLayout` with zero heap allocations.

<div class="ref-item" id="std-sys-win_pack_dir_info_step"><a class="ref-name" href="#std-sys-win_pack_dir_info_step">std.sys.win_pack_dir_info_step</a></div>

```blood sig
pub fn std.sys.win_pack_dir_info_step(src: [u8], src_off: u64, filled: u64, mut dst: [u8]) -> std.sys.WinDirPackStep
```

Incrementally repacks kernel `FILE_ID_BOTH_DIR_INFO` entries from `src[src_off..limit]` into `dst` using the target's `DirentLayout` with zero heap allocations: - Stores `FILE_ATTRIBUTE_HIDDEN` (`0x2`) as `1u8`/`0u8` in the unused reserved header byte `dst[out_at + 8]` without altering `dtype` (`layout.type_at`).

<div class="ref-item" id="std-sys-win_resolve_alloc_bytes"><a class="ref-name" href="#std-sys-win_resolve_alloc_bytes">std.sys.win_resolve_alloc_bytes</a></div>

```blood sig
pub fn std.sys.win_resolve_alloc_bytes(size: u64, alloc_bytes: u64, attrs: u32, reparse_tag: u32) -> u64
```

Resolves effective allocated bytes for `st_blocks`: preserves true NTFS `AllocationSize` (including `0` for sparse holes, fully compressed 0-cluster files, and dehydrated cloud placeholders) and substitutes `size` only for uncompressed, non-sparse, hydrated resident files where NTFS reports `AllocationSize == 0`.

<div class="ref-item" id="std-sys-win_stat_number"><a class="ref-name" href="#std-sys-win_stat_number">std.sys.win_stat_number</a></div>

```blood sig
pub fn std.sys.win_stat_number(st: std.sys.CStat) -> std.sys.FileId
```

<div class="ref-item" id="std-sys-win_timestamp_to_filetime_ticks"><a class="ref-name" href="#std-sys-win_timestamp_to_filetime_ticks">std.sys.win_timestamp_to_filetime_ticks</a></div>

```blood sig
pub fn std.sys.win_timestamp_to_filetime_ticks(ns: i64) -> i64
```

Converts a Unix timestamp in signed nanoseconds (matching [`std.time.Timestamp`](std-time.html#std-time-Timestamp), 1677..2262) to a Win32 `FILETIME` tick count (100 ns intervals since 1601-01-01 UTC), flooring negative sub-100-ns remainders to match [`std.sys.win_filetime_to_timespec`](std-sys.html#std-sys-win_filetime_to_timespec).


## std/sys/pal/win/fs/dir.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-rt-win_cwd"><a class="ref-name" href="#std-rt-win_cwd">std.rt.win_cwd</a></div>

```blood sig
pub fn std.rt.win_cwd() -> str fails { std.os.Errno }
```

Reads the current working directory via `GetCurrentDirectoryW`.

<div class="ref-item" id="std-rt-win_mkdir"><a class="ref-name" href="#std-rt-win_mkdir">std.rt.win_mkdir</a></div>

```blood sig
pub fn std.rt.win_mkdir(path: str) fails { std.os.Errno }
```

Creates directory `path` via `CreateDirectoryW` using caller-owned `WinWideScratch` (zero heap allocs for paths `<= 271` final UTF-16 units).

<div class="ref-item" id="std-rt-win_mkdir_at"><a class="ref-name" href="#std-rt-win_mkdir_at">std.rt.win_mkdir_at</a></div>

```blood sig
pub fn std.rt.win_mkdir_at(raw_dir: i32, rel_bytes: [u8]) fails { std.os.Errno }
```

Handle-relative `mkdirat` via `NtCreateFile(RootDirectory, FILE_CREATE | FILE_DIRECTORY_FILE)`.

<div class="ref-item" id="std-rt-win_read_dents"><a class="ref-name" href="#std-rt-win_read_dents">std.rt.win_read_dents</a></div>

```blood sig
pub fn std.rt.win_read_dents(raw_dir: i32, mut buf: [u8]) -> i64 fails { std.os.Errno }
```

Reads the next batch of directory entries from open directory descriptor `raw_dir` using `GetFileInformationByHandleEx(FileIdBothDirectoryInfo)` backed by a lazy two-tier `WinDirState` (32 B header + 32 KiB native batch slab freed immediately on `ERROR_NO_MORE_FILES`), repacking incrementally via `win_pack_dir_info_step` so small caller buffers never drop entries and `EINVAL` preserves the cursor position.

<div class="ref-item" id="std-rt-win_rmdir"><a class="ref-name" href="#std-rt-win_rmdir">std.rt.win_rmdir</a></div>

```blood sig
pub fn std.rt.win_rmdir(path: str) fails { std.os.Errno }
```

Removes empty directory `path` on Windows using caller-owned `WinWideScratch` (zero heap allocs for paths `<= 271` final UTF-16 units).

<div class="ref-item" id="std-rt-win_self_path"><a class="ref-name" href="#std-rt-win_self_path">std.rt.win_self_path</a></div>

```blood sig
pub fn std.rt.win_self_path() -> str fails { std.os.Errno }
```

Reads the running executable's path via `GetModuleFileNameW(NULL, ...)`, growing the buffer strictly when `got >= cap` (never inspecting stale `GetLastError()` after a successful call).


## std/sys/pal/win/fs/io.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-rt-win_flock"><a class="ref-name" href="#std-rt-win_flock">std.rt.win_flock</a></div>

```blood sig
pub fn std.rt.win_flock(raw: i32, mode: std.os.FlockMode) fails { std.os.Errno }
```

Takes or releases a whole-file sentinel lock (`0x7FFF_FFFF_0000_0000`, `1`B) or exact byte-range lock on `raw` via `LockFileEx` / `UnlockFileEx`.

<div class="ref-item" id="std-rt-win_ftruncate"><a class="ref-name" href="#std-rt-win_ftruncate">std.rt.win_ftruncate</a></div>

```blood sig
pub fn std.rt.win_ftruncate(raw: i32, len: u64) fails { std.os.Errno }
```

Atomically truncates or extends `raw` to exactly `len` bytes via `SetFileInformationByHandle(FileEndOfFileInfo)` — never mutates or races the file cursor.

<div class="ref-item" id="std-rt-win_lseek"><a class="ref-name" href="#std-rt-win_lseek">std.rt.win_lseek</a></div>

```blood sig
pub fn std.rt.win_lseek(raw: i32, offset: i64, whence: i32) -> u64 fails { std.os.Errno }
```

Repositions `raw`'s file offset via `SetFilePointerEx`.

<div class="ref-item" id="std-rt-win_pread"><a class="ref-name" href="#std-rt-win_pread">std.rt.win_pread</a></div>

```blood sig
pub fn std.rt.win_pread(raw: i32, mut buf: [u8], offset: u64) -> u64 fails { std.os.Errno }
```

Lock-free random-access `pread` on Windows.

<div class="ref-item" id="std-rt-win_pwrite"><a class="ref-name" href="#std-rt-win_pwrite">std.rt.win_pwrite</a></div>

```blood sig
pub fn std.rt.win_pwrite(raw: i32, bytes: [u8], offset: u64) -> u64 fails { std.os.Errno }
```

Lock-free random-access `pwrite` on Windows.

<div class="ref-item" id="std-rt-win_read"><a class="ref-name" href="#std-rt-win_read">std.rt.win_read</a></div>

```blood sig
pub fn std.rt.win_read(raw: i32, mut buf: [u8]) -> u64 fails { std.os.Errno }
```

Reads once from descriptor `raw` into `buf` via `ReadFile`, pinning `raw` around the syscall.

<div class="ref-item" id="std-rt-win_sync"><a class="ref-name" href="#std-rt-win_sync">std.rt.win_sync</a></div>

```blood sig
pub fn std.rt.win_sync(raw: i32) fails { std.os.Errno }
```

Flushes `raw` via `FlushFileBuffers`.

<div class="ref-item" id="std-rt-win_write_all"><a class="ref-name" href="#std-rt-win_write_all">std.rt.win_write_all</a></div>

```blood sig
pub fn std.rt.win_write_all(raw: i32, bytes: [u8]) fails { std.os.Errno }
```

Writes all of `bytes` to `raw` on Windows.

<div class="ref-item" id="std-sys-win_read_fail_bytes"><a class="ref-name" href="#std-sys-win_read_fail_bytes">std.sys.win_read_fail_bytes</a></div>

```blood sig
pub fn std.sys.win_read_fail_bytes(gle: u32, got: u32) -> Option<u64>
```

Classifies a Win32 `ReadFile` failure (`ok == 0`) from `(gle, got)`: - `ERROR_MORE_DATA (234)` with `got > 0` on a message-mode named pipe delivers those `got` bytes.


## std/sys/pal/win/fs/meta.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-rt-win_exists"><a class="ref-name" href="#std-rt-win_exists">std.rt.win_exists</a></div>

```blood sig
pub fn std.rt.win_exists(path: str) -> bool fails { std.os.Errno }
```

Fast single-syscall `exists` probe via `GetFileAttributesExW` (handling `APPEXECLINK` safely).

<div class="ref-item" id="std-rt-win_fchmod"><a class="ref-name" href="#std-rt-win_fchmod">std.rt.win_fchmod</a></div>

```blood sig
pub fn std.rt.win_fchmod(raw: i32, mode: u32) fails { std.os.Errno }
```

Applies POSIX write-bit clearance (`mode & 0o222 == 0`) to `FILE_ATTRIBUTE_READONLY` on `raw` via `SetFileInformationByHandle(FileBasicInfo)`, clearing `FILE_ATTRIBUTE_NORMAL` when setting `READONLY` (never emitting invalid `0x81`).

<div class="ref-item" id="std-rt-win_fstatat"><a class="ref-name" href="#std-rt-win_fstatat">std.rt.win_fstatat</a></div>

```blood sig
pub fn std.rt.win_fstatat(raw_dir: i32, rel_bytes: [u8], mut st: std.sys.CStat, flags: i32) fails { std.os.Errno }
```

Handle-relative `fstatat` on Windows via `NtCreateFile(RootDirectory = pinned_dir_handle)`.

<div class="ref-item" id="std-rt-win_read_link"><a class="ref-name" href="#std-rt-win_read_link">std.rt.win_read_link</a></div>

```blood sig
pub fn std.rt.win_read_link(path: str) -> str fails { std.os.Errno }
```

Reads the target of a Windows symlink or directory junction via `FSCTL_GET_REPARSE_POINT`.

<div class="ref-item" id="std-rt-win_set_times_fd"><a class="ref-name" href="#std-rt-win_set_times_fd">std.rt.win_set_times_fd</a></div>

```blood sig
pub fn std.rt.win_set_times_fd(raw: i32, atime: std.sys.FileTime, mtime: std.sys.FileTime) fails { std.os.Errno }
```

Updates access and modification timestamps on open descriptor `raw` on Windows (supporting files and directories, with a `ReOpenFile` fallback when opened read-only without `FILE_WRITE_ATTRIBUTES`).

<div class="ref-item" id="std-rt-win_set_times_path"><a class="ref-name" href="#std-rt-win_set_times_path">std.rt.win_set_times_path</a></div>

```blood sig
pub fn std.rt.win_set_times_path(path: str, atime: std.sys.FileTime, mtime: std.sys.FileTime, follow: bool) fails { std.os.Errno }
```

Updates access and modification timestamps on `path` on Windows, toggling `FILE_FLAG_OPEN_REPARSE_POINT` via `follow` and using `FILE_FLAG_BACKUP_SEMANTICS` so directories are supported.

<div class="ref-item" id="std-sys-win_file_id_info"><a class="ref-name" href="#std-sys-win_file_id_info">std.sys.win_file_id_info</a></div>

```blood sig
pub fn std.sys.win_file_id_info(buf: [u8]) -> Option<std.sys.FileId>
```

FILE_ID_INFO contains a 64-bit volume serial and a 128-bit file number.


## std/sys/pal/win/fs/mutate.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-rt-win_link"><a class="ref-name" href="#std-rt-win_link">std.rt.win_link</a></div>

```blood sig
pub fn std.rt.win_link(from: str, to: str) fails { std.os.Errno }
```

Hard-links existing `from` to new path `to` via `CreateHardLinkW(to, from, NULL)`.

<div class="ref-item" id="std-rt-win_link_at"><a class="ref-name" href="#std-rt-win_link_at">std.rt.win_link_at</a></div>

```blood sig
pub fn std.rt.win_link_at(old_dir: i32, old_rel: [u8], new_dir: i32, new_rel: [u8]) fails { std.os.Errno }
```

Hard-links `(old_dir, old_rel)` to `(new_dir, new_rel)` via `CreateHardLinkW`.

<div class="ref-item" id="std-rt-win_rename"><a class="ref-name" href="#std-rt-win_rename">std.rt.win_rename</a></div>

```blood sig
pub fn std.rt.win_rename(from: str, to: str) fails { std.os.Errno }
```

Atomically renames `from` over `to` on Windows: tries `FileRenameInfoEx` with `FILE_RENAME_POSIX_SEMANTICS`, then falls back to `MoveFileExW(MOVEFILE_REPLACE_EXISTING)` with bounded high-res backoff (`1, 2, 4, 8, 16, 32 ms`) on transient `ERROR_SHARING_VIOLATION` / `ERROR_ACCESS_DENIED` (stripping `FILE_ATTRIBUTE_READONLY` on `to` when denied).

<div class="ref-item" id="std-rt-win_rename_at_noreplace"><a class="ref-name" href="#std-rt-win_rename_at_noreplace">std.rt.win_rename_at_noreplace</a></div>

```blood sig
pub fn std.rt.win_rename_at_noreplace(raw_dir: i32, old_rel: [u8], new_rel: [u8]) fails { std.os.Errno }
```

Handle-relative, non-replacing same-directory rename on Windows.

<div class="ref-item" id="std-rt-win_unlink"><a class="ref-name" href="#std-rt-win_unlink">std.rt.win_unlink</a></div>

```blood sig
pub fn std.rt.win_unlink(path: str) fails { std.os.Errno }
```

Unlinks `path` on Windows using caller-owned `WinWideScratch` (zero heap allocs `<= 271` units).

<div class="ref-item" id="std-rt-win_unlink_at"><a class="ref-name" href="#std-rt-win_unlink_at">std.rt.win_unlink_at</a></div>

```blood sig
pub fn std.rt.win_unlink_at(raw_dir: i32, rel_bytes: [u8], flags: i32) fails { std.os.Errno }
```

Handle-relative `unlinkat` on Windows: opens the child strictly relative to `raw_dir`'s kernel handle via `NtCreateFile(RootDirectory, FILE_OPEN_REPARSE_POINT)` and deletes THAT opened handle via `FileDispositionInfoEx` (never re-resolving pathnames, immune to CVE-2022-21658).


## std/sys/pal/win/fs/open.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-rt-win_open"><a class="ref-name" href="#std-rt-win_open">std.rt.win_open</a></div>

```blood sig
pub fn std.rt.win_open(path: str, flags: i32, _mode: u32) -> i32 fails { std.os.Errno }
```

Opens `path` on Windows with POSIX-equivalent `flags` and returns a descriptor table index.

<div class="ref-item" id="std-rt-win_open_at"><a class="ref-name" href="#std-rt-win_open_at">std.rt.win_open_at</a></div>

```blood sig
pub fn std.rt.win_open_at(raw_dir: i32, rel_bytes: [u8], flags: i32, mode: u32) -> i32 fails { std.os.Errno }
```

Opens `rel_bytes` relative to directory descriptor `raw_dir` (or `AT_FDCWD`) on Windows.


## std/sys/pal/win/fs/paths.blood

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-sys-WinFindFallbackOutcome"><a class="ref-name" href="#std-sys-WinFindFallbackOutcome">std.sys.WinFindFallbackOutcome</a></div>

```blood sig
pub enum std.sys.WinFindFallbackOutcome
```

Outcome of validating a `FindFirstFileW` fallback entry in `win_stat_ptr`.

<div class="ref-item" id="std-sys-WinFindPathCheck"><a class="ref-name" href="#std-sys-WinFindPathCheck">std.sys.WinFindPathCheck</a></div>

```blood sig
pub enum std.sys.WinFindPathCheck
```

Classification of a wide path for the `FindFirstFileW` locked-file fallback in `win_stat_ptr`.

<div class="ref-item" id="std-sys-WinStatFollow"><a class="ref-name" href="#std-sys-WinStatFollow">std.sys.WinStatFollow</a></div>

```blood sig
pub enum std.sys.WinStatFollow
```

Whether a Win32 stat operation follows a trailing symlink/junction.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-win_check_find_fallback_path"><a class="ref-name" href="#std-sys-win_check_find_fallback_path">std.sys.win_check_find_fallback_path</a></div>

```blood sig
pub fn std.sys.win_check_find_fallback_path(units: [u16], len: u64) -> std.sys.WinFindPathCheck
```

Validates `units[0..len]` before calling `FindFirstFileW`: - Rejects any Win32/DOS wildcard (`*`, `?`, `<`, `>`, `"`) past the `\\?\` verbatim prefix (index 2).

<div class="ref-item" id="std-sys-win_find_fallback_decision"><a class="ref-name" href="#std-sys-win_find_fallback_decision">std.sys.win_find_fallback_decision</a></div>

```blood sig
pub fn std.sys.win_find_fallback_decision(attrs: u32, reserved0: u32, follow: std.sys.WinStatFollow, trimmed_len: u64, path_len: u64, gle: u32) -> std.sys.WinFindFallbackOutcome
```

Validates a `FindFirstFileW` fallback result `(attrs, reserved0)` against `follow`, trailing-separator trimming (`trimmed_len < path_len`), and unknown-tag reparse points: - Unknown reparse tag (`FILE_ATTRIBUTE_REPARSE_POINT` with `reserved0 == 0`): fail closed.

<div class="ref-item" id="std-sys-win_join_wide_path"><a class="ref-name" href="#std-sys-win_join_wide_path">std.sys.win_join_wide_path</a></div>

```blood sig
pub fn std.sys.win_join_wide_path(base_units: [u16], rel: str) -> Vec<u16>
```

Joins relative UTF-8 path `rel` onto a `DirFd`'s wide `base_units`, collapsing `.` and `..` segments cleanly so `\\?\` verbatim paths remain valid, and returning a NUL-terminated `Vec<u16>`.

<div class="ref-item" id="std-sys-win_nt_rel_wide"><a class="ref-name" href="#std-sys-win_nt_rel_wide">std.sys.win_nt_rel_wide</a></div>

```blood sig
pub fn std.sys.win_nt_rel_wide(rel: str) -> Option<Vec<u16>>
```

Converts a clean relative UTF-8 path `rel` into a backslash-separated UTF-16 buffer (NO trailing NUL, NO leading backslash) suitable for `NtCreateFile`'s `OBJECT_ATTRIBUTES` with `RootDirectory = dir_handle`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for std.sys.WinFindFallbackOutcome</code> <code>std.Eq for std.sys.WinStatFollow</code></p>


## std/sys/pal/win/host.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sys-WinConsoleScreenBufferInfo"><a class="ref-name" href="#std-sys-WinConsoleScreenBufferInfo">std.sys.WinConsoleScreenBufferInfo</a></div>

```blood sig
pub struct std.sys.WinConsoleScreenBufferInfo
```

Win32 `CONSOLE_SCREEN_BUFFER_INFO` (`<wincon.h>`, 22 bytes, 2-aligned), shared with `pkg/terminal`.

<div class="ref-item" id="std-sys-WinInputRecord"><a class="ref-name" href="#std-sys-WinInputRecord">std.sys.WinInputRecord</a></div>

```blood sig
pub struct std.sys.WinInputRecord
```

Win32 `INPUT_RECORD` (`<wincontypes.h>`, 20 bytes, 4-aligned), shared with `pkg/terminal`.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-sys-WIN_CP_UTF8"><a class="ref-name" href="#std-sys-WIN_CP_UTF8">std.sys.WIN_CP_UTF8</a></div>

```blood sig
pub const std.sys.WIN_CP_UTF8: u32
```

<div class="ref-item" id="std-sys-WIN_DISABLE_NEWLINE_AUTO_RETURN"><a class="ref-name" href="#std-sys-WIN_DISABLE_NEWLINE_AUTO_RETURN">std.sys.WIN_DISABLE_NEWLINE_AUTO_RETURN</a></div>

```blood sig
pub const std.sys.WIN_DISABLE_NEWLINE_AUTO_RETURN: u32
```

<div class="ref-item" id="std-sys-WIN_ENABLE_ECHO_INPUT"><a class="ref-name" href="#std-sys-WIN_ENABLE_ECHO_INPUT">std.sys.WIN_ENABLE_ECHO_INPUT</a></div>

```blood sig
pub const std.sys.WIN_ENABLE_ECHO_INPUT: u32
```

<div class="ref-item" id="std-sys-WIN_ENABLE_EXTENDED_FLAGS"><a class="ref-name" href="#std-sys-WIN_ENABLE_EXTENDED_FLAGS">std.sys.WIN_ENABLE_EXTENDED_FLAGS</a></div>

```blood sig
pub const std.sys.WIN_ENABLE_EXTENDED_FLAGS: u32
```

Mandatory flag required by Windows `SetConsoleMode` to clear `ENABLE_QUICK_EDIT_MODE`.

<div class="ref-item" id="std-sys-WIN_ENABLE_LINE_INPUT"><a class="ref-name" href="#std-sys-WIN_ENABLE_LINE_INPUT">std.sys.WIN_ENABLE_LINE_INPUT</a></div>

```blood sig
pub const std.sys.WIN_ENABLE_LINE_INPUT: u32
```

<div class="ref-item" id="std-sys-WIN_ENABLE_PROCESSED_INPUT"><a class="ref-name" href="#std-sys-WIN_ENABLE_PROCESSED_INPUT">std.sys.WIN_ENABLE_PROCESSED_INPUT</a></div>

```blood sig
pub const std.sys.WIN_ENABLE_PROCESSED_INPUT: u32
```

Win32 console input/output mode flags (`<wincon.h>`), shared with `pkg/terminal`.

<div class="ref-item" id="std-sys-WIN_ENABLE_PROCESSED_OUTPUT"><a class="ref-name" href="#std-sys-WIN_ENABLE_PROCESSED_OUTPUT">std.sys.WIN_ENABLE_PROCESSED_OUTPUT</a></div>

```blood sig
pub const std.sys.WIN_ENABLE_PROCESSED_OUTPUT: u32
```

<div class="ref-item" id="std-sys-WIN_ENABLE_QUICK_EDIT_MODE"><a class="ref-name" href="#std-sys-WIN_ENABLE_QUICK_EDIT_MODE">std.sys.WIN_ENABLE_QUICK_EDIT_MODE</a></div>

```blood sig
pub const std.sys.WIN_ENABLE_QUICK_EDIT_MODE: u32
```

<div class="ref-item" id="std-sys-WIN_ENABLE_VIRTUAL_TERMINAL_INPUT"><a class="ref-name" href="#std-sys-WIN_ENABLE_VIRTUAL_TERMINAL_INPUT">std.sys.WIN_ENABLE_VIRTUAL_TERMINAL_INPUT</a></div>

```blood sig
pub const std.sys.WIN_ENABLE_VIRTUAL_TERMINAL_INPUT: u32
```

<div class="ref-item" id="std-sys-WIN_ENABLE_VIRTUAL_TERMINAL_PROCESSING"><a class="ref-name" href="#std-sys-WIN_ENABLE_VIRTUAL_TERMINAL_PROCESSING">std.sys.WIN_ENABLE_VIRTUAL_TERMINAL_PROCESSING</a></div>

```blood sig
pub const std.sys.WIN_ENABLE_VIRTUAL_TERMINAL_PROCESSING: u32
```

<div class="ref-item" id="std-sys-WIN_ENABLE_WINDOW_INPUT"><a class="ref-name" href="#std-sys-WIN_ENABLE_WINDOW_INPUT">std.sys.WIN_ENABLE_WINDOW_INPUT</a></div>

```blood sig
pub const std.sys.WIN_ENABLE_WINDOW_INPUT: u32
```

<div class="ref-item" id="std-sys-WIN_FOCUS_EVENT"><a class="ref-name" href="#std-sys-WIN_FOCUS_EVENT">std.sys.WIN_FOCUS_EVENT</a></div>

```blood sig
pub const std.sys.WIN_FOCUS_EVENT: u16
```

<div class="ref-item" id="std-sys-WIN_KEY_EVENT"><a class="ref-name" href="#std-sys-WIN_KEY_EVENT">std.sys.WIN_KEY_EVENT</a></div>

```blood sig
pub const std.sys.WIN_KEY_EVENT: u16
```

Win32 `INPUT_RECORD.EventType` tags (`<wincontypes.h>`), shared with `pkg/terminal`.

<div class="ref-item" id="std-sys-WIN_MENU_EVENT"><a class="ref-name" href="#std-sys-WIN_MENU_EVENT">std.sys.WIN_MENU_EVENT</a></div>

```blood sig
pub const std.sys.WIN_MENU_EVENT: u16
```

<div class="ref-item" id="std-sys-WIN_MOUSE_EVENT"><a class="ref-name" href="#std-sys-WIN_MOUSE_EVENT">std.sys.WIN_MOUSE_EVENT</a></div>

```blood sig
pub const std.sys.WIN_MOUSE_EVENT: u16
```

<div class="ref-item" id="std-sys-WIN_WINDOW_BUFFER_SIZE_EVENT"><a class="ref-name" href="#std-sys-WIN_WINDOW_BUFFER_SIZE_EVENT">std.sys.WIN_WINDOW_BUFFER_SIZE_EVENT</a></div>

```blood sig
pub const std.sys.WIN_WINDOW_BUFFER_SIZE_EVENT: u16
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-enable_vt_fd"><a class="ref-name" href="#std-sys-enable_vt_fd">std.sys.enable_vt_fd</a></div>

```blood sig
pub fn std.sys.enable_vt_fd(fd: i32) -> bool needs { std.os.Libc }
```

Enables `ENABLE_VIRTUAL_TERMINAL_PROCESSING` (`0x0004`) on Windows standard output (`fd == 1`) or standard error (`fd == 2`) when that handle is an interactive console.

<div class="ref-item" id="std-sys-enable_vt_if_console"><a class="ref-name" href="#std-sys-enable_vt_if_console">std.sys.enable_vt_if_console</a></div>

```blood sig
pub fn std.sys.enable_vt_if_console(fd: i32) -> bool needs { std.os.Libc }
```

Idempotently enables `ENABLE_VIRTUAL_TERMINAL_PROCESSING` on Windows when `fd` is a real Win32 console handle; returns `false` only when `fd` is a real legacy console that refuses VT mode, so fake-`Stdio` tests running under a piped harness stay deterministic on Windows.

<div class="ref-item" id="std-sys-enable_vt_out"><a class="ref-name" href="#std-sys-enable_vt_out">std.sys.enable_vt_out</a></div>

```blood sig
pub fn std.sys.enable_vt_out() -> bool needs { std.os.Libc }
```

Enables `ENABLE_VIRTUAL_TERMINAL_PROCESSING` (`0x0004`) on Windows `STD_OUTPUT_HANDLE` when stdout is an interactive console.

<div class="ref-item" id="std-sys-win_sleep_ns"><a class="ref-name" href="#std-sys-win_sleep_ns">std.sys.win_sleep_ns</a></div>

```blood sig
pub fn std.sys.win_sleep_ns(ns: u64) needs { std.os.Libc }
```

Blocks for at least `ns` nanoseconds using the calling thread's FLS-cached high-resolution Win32 waitable timer (`std.rt.win_fls_waitable_timer`, cleaned up automatically on thread/fiber exit by `blood_win_fls_dtor`), beating the 15.6 ms system timer floor with zero per-sleep handle churn.

<div class="ref-item" id="std-sys-win_tty_raw_input_mode"><a class="ref-name" href="#std-sys-win_tty_raw_input_mode">std.sys.win_tty_raw_input_mode</a></div>

```blood sig
pub fn std.sys.win_tty_raw_input_mode(orig: u32) -> u32
```

Computes the Win32 raw console input mode from `orig` by clearing processed input, canonical line buffering, and echo (`ENABLE_PROCESSED_INPUT | ENABLE_LINE_INPUT | ENABLE_ECHO_INPUT`), keeping all other mode bits intact for clean restoration.

<div class="ref-item" id="std-sys-win_write_handle"><a class="ref-name" href="#std-sys-win_write_handle">std.sys.win_write_handle</a></div>

```blood sig
pub fn std.sys.win_write_handle(h: u64, bytes: [u8]) needs { std.os.Libc } fails { std.os.Errno }
```

Writes all of `bytes` directly to raw Win32 handle `h`.

<div class="ref-item" id="std-sys-win_zone_offset"><a class="ref-name" href="#std-sys-win_zone_offset">std.sys.win_zone_offset</a></div>

```blood sig
pub fn std.sys.win_zone_offset(t: std.time.Timestamp) -> i64 fails { std.sys.IoError }
```

Seconds east of UTC at `t` using Windows dynamic timezone rules (`FileTimeToSystemTime` + `SystemTimeToTzSpecificLocalTimeEx` + `SystemTimeToFileTime`).

<div class="ref-item" id="std-sys-win32_error_to_errno"><a class="ref-name" href="#std-sys-win32_error_to_errno">std.sys.win32_error_to_errno</a></div>

```blood sig
pub fn std.sys.win32_error_to_errno(err: u32) -> i32
```

Translates a Win32 `GetLastError()` (or Winsock `WSAGetLastError()`) code to the build target's matching `std.os.E*` constant so Win32 PAL adapters feed the same `Errno` / `std.sys.io_of` error pipeline as POSIX.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for std.sys.WinConsoleScreenBufferInfo</code> <code>std.Eq for std.sys.WinInputRecord</code> <code>std.Show for std.sys.WinConsoleScreenBufferInfo</code> <code>std.Show for std.sys.WinInputRecord</code></p>


## std/sys/pal/win/host/console_read.blood

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-sys-WinConsoleRead"><a class="ref-name" href="#std-sys-WinConsoleRead">std.sys.WinConsoleRead</a></div>

```blood sig
pub enum std.sys.WinConsoleRead
```

Outcome of decoding one length-delimited UTF-16 chunk from `ReadConsoleW`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-win_decode_console_units"><a class="ref-name" href="#std-sys-win_decode_console_units">std.sys.win_decode_console_units</a></div>

```blood sig
pub fn std.sys.win_decode_console_units(units: [u16], n: u64, mut pending_hi: u16, mut out: std.bytes.Bytes) -> std.sys.WinConsoleRead fails { std.sys.Utf16Invalid }
```

Decodes `units[0..n]` from Windows `ReadConsoleW` into UTF-8 bytes appended to `out`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for std.sys.WinConsoleRead</code></p>


## std/sys/pal/win/kernel.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="std-rt-WinKernelSys"><a class="ref-name" href="#std-rt-WinKernelSys">std.rt.WinKernelSys</a></div>

```blood sig
pub shareable extern service WinKernelSys
```

Single canonical declaration for every shared Win32 `kernel32.dll` symbol across `std/`.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-rt-WinProcessInformation"><a class="ref-name" href="#std-rt-WinProcessInformation">std.rt.WinProcessInformation</a></div>

```blood sig
pub struct WinProcessInformation
```

Win64 `PROCESS_INFORMATION` (24 bytes): all scalar/`u64` fields (`Ptr<T>` is forbidden in `mut @repr(C)` out-structs).

<div class="ref-item" id="std-rt-WinPtr"><a class="ref-name" href="#std-rt-WinPtr">std.rt.WinPtr</a></div>

```blood sig
pub struct WinPtr
```

Canonical non-null Win32 pointer/handle crossing `extern service` boundaries as LLVM `ptr`.

<div class="ref-item" id="std-rt-WinU32Out"><a class="ref-name" href="#std-rt-WinU32Out">std.rt.WinU32Out</a></div>

```blood sig
pub struct WinU32Out
```

32-bit unsigned out-parameter cell (`LPDWORD`) for nullable Win32 count outputs.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-rt-WIN_LOAD_LIBRARY_SEARCH_SYSTEM32"><a class="ref-name" href="#std-rt-WIN_LOAD_LIBRARY_SEARCH_SYSTEM32">std.rt.WIN_LOAD_LIBRARY_SEARCH_SYSTEM32</a></div>

```blood sig
pub const WIN_LOAD_LIBRARY_SEARCH_SYSTEM32: u32
```

`LoadLibraryExW` flag restricting lookup strictly to `%SystemRoot%\System32` (prevents DLL search-order hijacking / planting for system DLLs).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-rt-win_load_system_dll"><a class="ref-name" href="#std-rt-win_load_system_dll">std.rt.win_load_system_dll</a></div>

```blood sig
pub fn win_load_system_dll(dll_name: str) -> Result<u64, u32>
```

Loads a Windows system DLL strictly from `%SystemRoot%\System32` (`LOAD_LIBRARY_SEARCH_SYSTEM32`) via `LoadLibraryExW`, preventing DLL search-order hijacking.

<div class="ref-item" id="std-rt-win_opt_ptr"><a class="ref-name" href="#std-rt-win_opt_ptr">std.rt.win_opt_ptr</a></div>

```blood sig
pub fn win_opt_ptr(addr: u64) -> Option<WinPtr>
```

Wraps a raw address or handle into a nullable `WinPtr` (`0` becomes `None` / C `NULL`).

<div class="ref-item" id="std-rt-win_opt_ptr_raw"><a class="ref-name" href="#std-rt-win_opt_ptr_raw">std.rt.win_opt_ptr_raw</a></div>

```blood sig
pub fn win_opt_ptr_raw(opt: Option<WinPtr>) -> u64
```

Extracts the raw `u64` address/handle from a nullable `WinPtr` (`None` -> `0`).

<div class="ref-item" id="std-rt-win_opt_ptr_raw_uncounted"><a class="ref-name" href="#std-rt-win_opt_ptr_raw_uncounted">std.rt.win_opt_ptr_raw_uncounted</a></div>

```blood sig
pub fn win_opt_ptr_raw_uncounted(opt: Option<WinPtr>) -> u64
```

`@cold` and `pub` for `compiler.unit_name_is_step_uncounted` registration (internal to `std.rt`), so step-uncounted arena boundaries do not call `StepCount.Shared` helpers under tight `@budget(max_steps)` cones on Windows.

<div class="ref-item" id="std-rt-win_opt_ptr_uncounted"><a class="ref-name" href="#std-rt-win_opt_ptr_uncounted">std.rt.win_opt_ptr_uncounted</a></div>

```blood sig
pub fn win_opt_ptr_uncounted(addr: u64) -> Option<WinPtr>
```

`@cold` and `pub` for `compiler.unit_name_is_step_uncounted` registration (internal to `std.rt`), so step-uncounted arena boundaries do not call `StepCount.Shared` helpers under tight `@budget(max_steps)` cones on Windows.

<div class="ref-item" id="std-rt-win_process_handle_count"><a class="ref-name" href="#std-rt-win_process_handle_count">std.rt.win_process_handle_count</a></div>

```blood sig
pub fn std.rt.win_process_handle_count() -> u32
```

Current open Win32 kernel handle count for this process (`GetProcessHandleCount`), or `0` on non-Windows hosts.

<div class="ref-item" id="std-rt-win_ptr"><a class="ref-name" href="#std-rt-win_ptr">std.rt.win_ptr</a></div>

```blood sig
pub fn win_ptr(addr: u64) -> WinPtr
```

Wraps a non-zero address into `WinPtr` (passing `0` traps at the C boundary).

<div class="ref-item" id="std-rt-win_u32_out_none"><a class="ref-name" href="#std-rt-win_u32_out_none">std.rt.win_u32_out_none</a></div>

```blood sig
pub fn win_u32_out_none() -> Option<WinU32Out>
```

Constructs a `None` (`NULL`) `WinU32Out` out-parameter for async overlapped Win32 calls.

<div class="ref-item" id="std-rt-win_u32_out_some"><a class="ref-name" href="#std-rt-win_u32_out_some">std.rt.win_u32_out_some</a></div>

```blood sig
pub fn win_u32_out_some() -> Option<WinU32Out>
```

Constructs an initialized `Some` `WinU32Out` out-parameter for synchronous Win32 calls.

<div class="ref-item" id="std-rt-win_u32_out_value"><a class="ref-name" href="#std-rt-win_u32_out_value">std.rt.win_u32_out_value</a></div>

```blood sig
pub fn win_u32_out_value(opt: Option<WinU32Out>) -> u32
```

Extracts the `u32` written by Win32 into a `Some` `WinU32Out` (`0` when `None`).


## std/sys/pal/win/net.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sys-WsaData"><a class="ref-name" href="#std-sys-WsaData">std.sys.WsaData</a></div>

```blood sig
pub struct std.sys.WsaData
```

Win64 (`_WIN64`) `WSADATA` (408 bytes, 8-byte aligned) for `WSAStartup(0x0202, ...)`.

<div class="ref-item" id="std-sys-WsaPollFd"><a class="ref-name" href="#std-sys-WsaPollFd">std.sys.WsaPollFd</a></div>

```blood sig
pub struct std.sys.WsaPollFd
```

Win64 `WSAPOLLFD` (16 bytes, 8-byte aligned): 64-bit `SOCKET`, `SHORT events`, `SHORT revents`, and explicit 4-byte trailing padding.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-sys-WIN_INVALID_SOCKET"><a class="ref-name" href="#std-sys-WIN_INVALID_SOCKET">std.sys.WIN_INVALID_SOCKET</a></div>

```blood sig
pub const std.sys.WIN_INVALID_SOCKET: u64
```

Win64 `INVALID_SOCKET` (`(SOCKET)(~0)`, all-1s `UINT_PTR`).

<div class="ref-item" id="std-sys-WIN_NET_IO_MAX"><a class="ref-name" href="#std-sys-WIN_NET_IO_MAX">std.sys.WIN_NET_IO_MAX</a></div>

```blood sig
pub const std.sys.WIN_NET_IO_MAX: u64
```

Maximum byte count accepted by Winsock `send`/`recv` (`INT_MAX = 0x7FFF_FFFF`).

<div class="ref-item" id="std-sys-WIN_SIO_UDP_CONNRESET"><a class="ref-name" href="#std-sys-WIN_SIO_UDP_CONNRESET">std.sys.WIN_SIO_UDP_CONNRESET</a></div>

```blood sig
pub const std.sys.WIN_SIO_UDP_CONNRESET: u32
```

Winsock `SIO_UDP_CONNRESET` (`_WSAIOW(IOC_VENDOR, 12)`): disables ICMP Port Unreachable turning subsequent `recvfrom` calls on an unconnected UDP socket into `WSAECONNRESET`.

<div class="ref-item" id="std-sys-WIN_SOCKET_ERROR"><a class="ref-name" href="#std-sys-WIN_SOCKET_ERROR">std.sys.WIN_SOCKET_ERROR</a></div>

```blood sig
pub const std.sys.WIN_SOCKET_ERROR: i32
```

Winsock `SOCKET_ERROR` (`-1`).

<div class="ref-item" id="std-sys-WIN_WSA_SOCKET_FLAGS"><a class="ref-name" href="#std-sys-WIN_WSA_SOCKET_FLAGS">std.sys.WIN_WSA_SOCKET_FLAGS</a></div>

```blood sig
pub const std.sys.WIN_WSA_SOCKET_FLAGS: u32
```

`WSA_FLAG_OVERLAPPED (0x01) | WSA_FLAG_NO_HANDLE_INHERIT (0x80)`.

<div class="ref-item" id="std-sys-WSA_POLLERR"><a class="ref-name" href="#std-sys-WSA_POLLERR">std.sys.WSA_POLLERR</a></div>

```blood sig
pub const std.sys.WSA_POLLERR: i16
```

Winsock `WSAPoll` event and revent bit flags (`<winsock2.h>`).

<div class="ref-item" id="std-sys-WSA_POLLHUP"><a class="ref-name" href="#std-sys-WSA_POLLHUP">std.sys.WSA_POLLHUP</a></div>

```blood sig
pub const std.sys.WSA_POLLHUP: i16
```

<div class="ref-item" id="std-sys-WSA_POLLIN"><a class="ref-name" href="#std-sys-WSA_POLLIN">std.sys.WSA_POLLIN</a></div>

```blood sig
pub const std.sys.WSA_POLLIN: i16
```

<div class="ref-item" id="std-sys-WSA_POLLNVAL"><a class="ref-name" href="#std-sys-WSA_POLLNVAL">std.sys.WSA_POLLNVAL</a></div>

```blood sig
pub const std.sys.WSA_POLLNVAL: i16
```

<div class="ref-item" id="std-sys-WSA_POLLRDBAND"><a class="ref-name" href="#std-sys-WSA_POLLRDBAND">std.sys.WSA_POLLRDBAND</a></div>

```blood sig
pub const std.sys.WSA_POLLRDBAND: i16
```

<div class="ref-item" id="std-sys-WSA_POLLRDNORM"><a class="ref-name" href="#std-sys-WSA_POLLRDNORM">std.sys.WSA_POLLRDNORM</a></div>

```blood sig
pub const std.sys.WSA_POLLRDNORM: i16
```

<div class="ref-item" id="std-sys-WSA_POLLWRNORM"><a class="ref-name" href="#std-sys-WSA_POLLWRNORM">std.sys.WSA_POLLWRNORM</a></div>

```blood sig
pub const std.sys.WSA_POLLWRNORM: i16
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-rt-win_net_accept"><a class="ref-name" href="#std-rt-win_net_accept">std.rt.win_net_accept</a></div>

```blood sig
pub fn std.rt.win_net_accept(lraw: i32) -> std.os.Fd fails { std.os.Errno }
```

Accepts a blocking TCP connection on Windows listener `lraw`, non-inheritable with `TCP_NODELAY`.

<div class="ref-item" id="std-rt-win_net_accept_nonblocking"><a class="ref-name" href="#std-rt-win_net_accept_nonblocking">std.rt.win_net_accept_nonblocking</a></div>

```blood sig
pub fn std.rt.win_net_accept_nonblocking(lraw: i32) -> std.os.Fd fails { std.os.Errno }
```

Accepts a non-blocking TCP connection on Windows listener `lraw`, non-inheritable with `TCP_NODELAY`.

<div class="ref-item" id="std-rt-win_net_bind_listen"><a class="ref-name" href="#std-rt-win_net_bind_listen">std.rt.win_net_bind_listen</a></div>

```blood sig
pub fn std.rt.win_net_bind_listen(raw: i32, addr: std.sys.SocketAddr, options: std.sys.ListenOptions) fails { std.os.Errno }
```

Configures listener options, binds `raw` to IPv4 or IPv6 `addr`, and listens with `options.backlog`.

<div class="ref-item" id="std-rt-win_net_get_option_raw"><a class="ref-name" href="#std-rt-win_net_get_option_raw">std.rt.win_net_get_option_raw</a></div>

```blood sig
pub fn std.rt.win_net_get_option_raw(raw: i32, level: i32, name: i32) -> i32 fails { std.os.Errno }
```

Reads integer socket option `name` at `level` on Windows socket `raw` via `getsockopt`.

<div class="ref-item" id="std-rt-win_net_join_multicast_v4"><a class="ref-name" href="#std-rt-win_net_join_multicast_v4">std.rt.win_net_join_multicast_v4</a></div>

```blood sig
pub fn std.rt.win_net_join_multicast_v4(raw: i32, multiaddr_be: u32, interface_be: u32) fails { std.os.Errno }
```

Joins Windows socket `raw` to an IPv4 multicast group via `setsockopt(IP_ADD_MEMBERSHIP)`.

<div class="ref-item" id="std-rt-win_net_local_addrs"><a class="ref-name" href="#std-rt-win_net_local_addrs">std.rt.win_net_local_addrs</a></div>

```blood sig
pub fn std.rt.win_net_local_addrs() -> Vec<u32> fails { std.os.Errno }
```

Enumerates local IPv4 addresses of `IFF_UP` interfaces on Windows via `ws2_32` `WSAIoctl(SIO_GET_INTERFACE_LIST)` without linking `iphlpapi`.

<div class="ref-item" id="std-rt-win_net_recv"><a class="ref-name" href="#std-rt-win_net_recv">std.rt.win_net_recv</a></div>

```blood sig
pub fn std.rt.win_net_recv(raw: i32, mut buf: [u8]) -> u64 fails { std.os.Errno }
```

Receives up to `min(buf.len, 0x7FFF_FFFF)` bytes from Windows socket `raw` via Winsock `recv`, retrying `EINTR` and returning `0` on clean EOF.

<div class="ref-item" id="std-rt-win_net_recv_into"><a class="ref-name" href="#std-rt-win_net_recv_into">std.rt.win_net_recv_into</a></div>

```blood sig
pub fn std.rt.win_net_recv_into(fd: std.os.Fd, mut into: std.bytes.Bytes, max_bytes: u64) -> u64 fails { std.os.Errno }
```

Receives once from Windows socket `fd` directly into `into`'s spare tail, capped at `min(max_bytes, std.sys.WIN_NET_IO_MAX)` even when `into` holds more spare capacity.

<div class="ref-item" id="std-rt-win_net_send"><a class="ref-name" href="#std-rt-win_net_send">std.rt.win_net_send</a></div>

```blood sig
pub fn std.rt.win_net_send(raw: i32, bytes: [u8]) -> u64 fails { std.os.Errno }
```

Sends up to `min(bytes.len, 0x7FFF_FFFF)` bytes on Windows socket `raw` via Winsock `send`, retrying `EINTR` and preserving partial progress.

<div class="ref-item" id="std-rt-win_net_set_nonblocking"><a class="ref-name" href="#std-rt-win_net_set_nonblocking">std.rt.win_net_set_nonblocking</a></div>

```blood sig
pub fn std.rt.win_net_set_nonblocking(raw: i32, mode: u32) fails { std.os.Errno }
```

Sets (`mode != 0`) or clears (`mode == 0`) non-blocking mode on Windows socket `raw` via `ioctlsocket(sock, FIONBIO, &arg)` and mirrors `WIN_FD_FLAG_NONBLOCK` in `win_fd_table`.

<div class="ref-item" id="std-rt-win_net_set_option_raw"><a class="ref-name" href="#std-rt-win_net_set_option_raw">std.rt.win_net_set_option_raw</a></div>

```blood sig
pub fn std.rt.win_net_set_option_raw(raw: i32, level: i32, name: i32, value: i32) fails { std.os.Errno }
```

Sets integer socket option `name` at `level` on Windows socket `raw` via `setsockopt`.

<div class="ref-item" id="std-rt-win_net_shutdown_write"><a class="ref-name" href="#std-rt-win_net_shutdown_write">std.rt.win_net_shutdown_write</a></div>

```blood sig
pub fn std.rt.win_net_shutdown_write(raw: i32) fails { std.os.Errno }
```

Shuts down the write half of Windows socket `raw` (`SD_SEND = 1`).

<div class="ref-item" id="std-rt-win_net_socket_of"><a class="ref-name" href="#std-rt-win_net_socket_of">std.rt.win_net_socket_of</a></div>

```blood sig
pub fn std.rt.win_net_socket_of(ty: i32) -> i32 fails { std.os.Errno }
```

<div class="ref-item" id="std-rt-win_net_socket_of_v6"><a class="ref-name" href="#std-rt-win_net_socket_of_v6">std.rt.win_net_socket_of_v6</a></div>

```blood sig
pub fn std.rt.win_net_socket_of_v6(ty: i32) -> i32 fails { std.os.Errno }
```

Opens a non-inheritable overlapped IPv6 (`AF_INET6`) Winsock2 socket (`WSASocketW` + `WSA_FLAG_OVERLAPPED | WSA_FLAG_NO_HANDLE_INHERIT`), disabling `SIO_UDP_CONNRESET` on datagram sockets.

<div class="ref-item" id="std-sys-wsa_chunk_len"><a class="ref-name" href="#std-sys-wsa_chunk_len">std.sys.wsa_chunk_len</a></div>

```blood sig
pub fn std.sys.wsa_chunk_len(len: u64) -> i32
```

Clamps a byte length to Winsock's `INT_MAX` (`0x7FFF_FFFF`) per-call `send`/`recv` ceiling.

<div class="ref-item" id="std-sys-wsa_connect_revents_ready"><a class="ref-name" href="#std-sys-wsa_connect_revents_ready">std.sys.wsa_connect_revents_ready</a></div>

```blood sig
pub fn std.sys.wsa_connect_revents_ready(revents: i16) -> bool
```

Whether `WSAPoll` reported connect completion (writable, error, or hangup) in `revents`.

<div class="ref-item" id="std-sys-wsa_ensure"><a class="ref-name" href="#std-sys-wsa_ensure">std.sys.wsa_ensure</a></div>

```blood sig
pub fn std.sys.wsa_ensure() fails { std.os.Errno }
```

Ensures Winsock 2.2 has been initialized once for this process via `WSAStartup(0x0202, ...)`, using the atomic latch at `RtRoot[std.rt.ROOT_WSA_INIT]`.

<div class="ref-item" id="std-sys-wsa_err_to_errno"><a class="ref-name" href="#std-sys-wsa_err_to_errno">std.sys.wsa_err_to_errno</a></div>

```blood sig
pub fn std.sys.wsa_err_to_errno(wsa: i32) -> i32
```

Canonical Winsock `WSAGetLastError()` (and `SO_ERROR` / `WSAStartup`) error translation table (also delegated to by `std.sys.win32_error_to_errno` for `10000..=11999`).

<div class="ref-item" id="std-sys-WsaData-zero"><a class="ref-name" href="#std-sys-WsaData-zero">std.sys.WsaData.zero</a></div>

```blood sig
pub fn std.sys.WsaData.zero() -> std.sys.WsaData
```

Zero-initialized `WsaData` on the stack for `WSAStartup`.

<div class="ref-item" id="std-sys-WsaPollFd-new"><a class="ref-name" href="#std-sys-WsaPollFd-new">std.sys.WsaPollFd.new</a></div>

```blood sig
pub fn std.sys.WsaPollFd.new(sock: u64, events: i16) -> std.sys.WsaPollFd
```

Constructs a single-socket `WsaPollFd` waiting for `events` (`WSA_POLL*`).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for std.sys.WsaPollFd</code> <code>std.Show for std.sys.WsaPollFd</code></p>


## std/sys/pal/win/net/connect_dns.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-rt-win_net_connect_blocking"><a class="ref-name" href="#std-rt-win_net_connect_blocking">std.rt.win_net_connect_blocking</a></div>

```blood sig
pub fn std.rt.win_net_connect_blocking(raw: i32, sin: std.os.SockAddrIn, namelen: i32) fails { std.os.Errno }
```

Blocking IPv4 or IPv6 Winsock `connect` on `raw` with `namelen` (`16` or `28`), completing via `WSAPoll` + `SO_ERROR` on `WSAEINTR`.

<div class="ref-item" id="std-rt-win_net_connect_deadline"><a class="ref-name" href="#std-rt-win_net_connect_deadline">std.rt.win_net_connect_deadline</a></div>

```blood sig
pub fn std.rt.win_net_connect_deadline(raw: i32, sin: std.os.SockAddrIn, namelen: i32, deadline: std.os.Timespec) fails { std.os.Errno }
```

Deadline-bounded IPv4 or IPv6 Winsock `connect` on `raw` with `namelen` (`16` or `28`): computes the monotonic instant from `deadline` and delegates to `std.os.win_net_connect_deadline_at`.

<div class="ref-item" id="std-rt-win_net_connect_finish"><a class="ref-name" href="#std-rt-win_net_connect_finish">std.rt.win_net_connect_finish</a></div>

```blood sig
pub fn std.rt.win_net_connect_finish(raw: i32) fails { std.os.Errno }
```

Completes a non-blocking Winsock `connect` on `raw`: checks `SO_ERROR` (translating non-zero Winsock errors via `wsa_err_to_errno`) and applies `TCP_NODELAY` (Windows `stream_options`), preserving `FIONBIO`.

<div class="ref-item" id="std-rt-win_net_connect_start"><a class="ref-name" href="#std-rt-win_net_connect_start">std.rt.win_net_connect_start</a></div>

```blood sig
pub fn std.rt.win_net_connect_start(addr: std.sys.SocketAddr) -> std.os.TcpConnectStart fails { std.os.Errno }
```

Opens a non-blocking, non-inheritable IPv4 or IPv6 Winsock TCP socket and begins connecting to `addr`.

<div class="ref-item" id="std-rt-win_net_freeaddrinfo"><a class="ref-name" href="#std-rt-win_net_freeaddrinfo">std.rt.win_net_freeaddrinfo</a></div>

```blood sig
pub fn std.rt.win_net_freeaddrinfo(res_addr: u64)
```

Frees an `ADDRINFOA` list returned by `std.rt.win_net_getaddrinfo` via Winsock2 `freeaddrinfo`.

<div class="ref-item" id="std-rt-win_net_getaddrinfo"><a class="ref-name" href="#std-rt-win_net_getaddrinfo">std.rt.win_net_getaddrinfo</a></div>

```blood sig
pub fn std.rt.win_net_getaddrinfo(node: std.ffi.CStr, hints: std.sys.CAddrInfo, mut res_addr: u64) -> i32
```

Calls Winsock2 `getaddrinfo` with a `std.ffi.CStr` hostname (`service == NULL`) and writes the resulting `ADDRINFOA *` address into `res_addr`.


## std/sys/pal/win/net/datagram.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-rt-win_net_bind"><a class="ref-name" href="#std-rt-win_net_bind">std.rt.win_net_bind</a></div>

```blood sig
pub fn std.rt.win_net_bind(raw: i32, addr: std.sys.SocketAddr) fails { std.os.Errno }
```

Binds Windows socket `raw` to IPv4 or IPv6 `addr` with `SO_EXCLUSIVEADDRUSE` (never `SO_REUSEADDR`), encoded via [`std.os.sockaddr_encode`](std-os.html#std-os-sockaddr_encode).

<div class="ref-item" id="std-rt-win_net_bytes_readable"><a class="ref-name" href="#std-rt-win_net_bytes_readable">std.rt.win_net_bytes_readable</a></div>

```blood sig
pub fn std.rt.win_net_bytes_readable(raw: i32) -> u64 fails { std.os.Errno }
```

Bytes immediately readable on Windows socket `raw` via `ioctlsocket(sock, FIONREAD, &avail)`.

<div class="ref-item" id="std-rt-win_net_port_of"><a class="ref-name" href="#std-rt-win_net_port_of">std.rt.win_net_port_of</a></div>

```blood sig
pub fn std.rt.win_net_port_of(raw: i32) -> u16 fails { std.os.Errno }
```

Reads the host-byte-order local port bound to Windows socket `raw` via `getsockname`.

<div class="ref-item" id="std-rt-win_net_recv_from_into"><a class="ref-name" href="#std-rt-win_net_recv_from_into">std.rt.win_net_recv_from_into</a></div>

```blood sig
pub fn std.rt.win_net_recv_from_into(fd: std.os.Fd, mut into: std.bytes.Bytes, max: u64) -> std.sys.DatagramInfo fails { std.os.Errno }
```

Receives one IPv4 or IPv6 datagram from Windows socket `fd` onto the end of `into`, accepting at most `max` bytes.

<div class="ref-item" id="std-rt-win_net_send_to"><a class="ref-name" href="#std-rt-win_net_send_to">std.rt.win_net_send_to</a></div>

```blood sig
pub fn std.rt.win_net_send_to(raw: i32, addr: std.sys.SocketAddr, bytes: [u8]) -> u64 fails { std.os.Errno }
```

Sends `bytes` as one whole IPv4 or IPv6 datagram on Windows socket `raw` to `addr`, encoded via [`std.os.sockaddr_encode`](std-os.html#std-os-sockaddr_encode).

<div class="ref-item" id="std-sys-win_net_peer_addr"><a class="ref-name" href="#std-sys-win_net_peer_addr">std.sys.win_net_peer_addr</a></div>

```blood sig
pub fn std.sys.win_net_peer_addr(raw: i32) -> u32 needs { std.os.Libc } fails { std.os.Errno }
```

Reads the host-byte-order IPv4 peer address of connected Windows socket `raw` via `getpeername`.


## std/sys/pal/win/net/waker.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-rt-win_closesocket"><a class="ref-name" href="#std-rt-win_closesocket">std.rt.win_closesocket</a></div>

```blood sig
pub fn std.rt.win_closesocket(sock: u64) -> i32
```

Closes a raw Winsock `SOCKET`, returning the raw `closesocket` status (`0` on success, `SOCKET_ERROR` on failure).

<div class="ref-item" id="std-rt-win_fd_resolve_socket"><a class="ref-name" href="#std-rt-win_fd_resolve_socket">std.rt.win_fd_resolve_socket</a></div>

```blood sig
pub fn std.rt.win_fd_resolve_socket(raw: i32) -> (u64, u32) fails { std.os.Errno }
```

Pins `win_fd_table` descriptor `raw`, verifies it holds a live `WinFdKind.Socket`, and returns its Win64 Winsock `SOCKET` handle paired with its current slot generation `gen32` (captured atomically while pinned so `Poll.Live` can detect close+reuse ABA).

<div class="ref-item" id="std-rt-win_wsa_close_socket"><a class="ref-name" href="#std-rt-win_wsa_close_socket">std.rt.win_wsa_close_socket</a></div>

```blood sig
pub fn std.rt.win_wsa_close_socket(sock: u64)
```

Closes a raw Winsock `SOCKET` quietly when valid (`!= WIN_INVALID_SOCKET`).

<div class="ref-item" id="std-rt-win_wsa_last_error_code"><a class="ref-name" href="#std-rt-win_wsa_last_error_code">std.rt.win_wsa_last_error_code</a></div>

```blood sig
pub fn std.rt.win_wsa_last_error_code() -> i32
```

Returns the raw `WSAGetLastError()` code on Windows (`0` on non-Windows).

<div class="ref-item" id="std-rt-win_wsa_poll_many"><a class="ref-name" href="#std-rt-win_wsa_poll_many">std.rt.win_wsa_poll_many</a></div>

```blood sig
pub fn std.rt.win_wsa_poll_many(fds_ptr: u64, nfds: u32, timeout_ms: i32) -> i32
```

Calls `WSAPoll` over a contiguous `WsaPollFd` array at `fds_ptr` (`nfds >= 1`).

<div class="ref-item" id="std-rt-win_wsa_waker_drain"><a class="ref-name" href="#std-rt-win_wsa_waker_drain">std.rt.win_wsa_waker_drain</a></div>

```blood sig
pub fn std.rt.win_wsa_waker_drain(read_sock: u64)
```

Drains all buffered bytes from the Windows loopback waker's read socket using a stack-allocated 64-byte `@repr(C)` buffer — zero `Arena`, zero `RtTls`, zero heap allocations.

<div class="ref-item" id="std-rt-win_wsa_waker_open_pair"><a class="ref-name" href="#std-rt-win_wsa_waker_open_pair">std.rt.win_wsa_waker_open_pair</a></div>

```blood sig
pub fn std.rt.win_wsa_waker_open_pair() -> (u64, u64) fails { std.os.Errno }
```

Creates a private connected loopback TCP socket pair `(read_sock, write_sock)` on `127.0.0.1:0` using an exclusive temporary listener (`SO_EXCLUSIVEADDRUSE`), verifying that the accepted peer matches the connecting client's exact local endpoint, closing the listener, and marking both endpoints non-blocking, `TCP_NODELAY`, and non-inheritable (`WSA_FLAG_NO_HANDLE_INHERIT` + `SetHandleInformation(..., HANDLE_FLAG_INHERIT, 0)`).

<div class="ref-item" id="std-rt-win_wsa_waker_send_byte"><a class="ref-name" href="#std-rt-win_wsa_waker_send_byte">std.rt.win_wsa_waker_send_byte</a></div>

```blood sig
pub fn std.rt.win_wsa_waker_send_byte(write_sock: u64)
```

Sends one byte to the Windows loopback waker's write socket using a stack-allocated 1-byte `@repr(C)` struct — zero `Arena`, zero `RtTls`, zero heap allocations.


## std/sys/pal/win/paths.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sys-PathEscape"><a class="ref-name" href="#std-sys-PathEscape">std.sys.PathEscape</a></div>

```blood sig
pub struct std.sys.PathEscape
```

Why `canon_rel_path` failed: the path was absolute, drive-qualified, colon-bearing, or its `..` segments climbed above the root, so it names something outside the store.

<div class="ref-item" id="std-sys-Utf16Invalid"><a class="ref-name" href="#std-sys-Utf16Invalid">std.sys.Utf16Invalid</a></div>

```blood sig
pub struct std.sys.Utf16Invalid
```

Why `utf16_to_utf8` failed: the surrogate code unit at `at` is not half of a valid pair.

<div class="ref-item" id="std-sys-WinWideEncoded"><a class="ref-name" href="#std-sys-WinWideEncoded">std.sys.WinWideEncoded</a></div>

```blood sig
pub struct std.sys.WinWideEncoded
```

Result of encoding a UTF-8 string into a caller-owned `(WinWideScratch, Vec<u16>)` pair.

<div class="ref-item" id="std-sys-WinWideScratch"><a class="ref-name" href="#std-sys-WinWideScratch">std.sys.WinWideScratch</a></div>

```blood sig
pub struct std.sys.WinWideScratch
```

Caller-owned `544`-byte stack buffer for NUL-terminated Win32 UTF-16 wide paths and host strings (`GetEnvironmentVariableW`, `CreateFileW`, etc.), eliminating heap allocations on the common path without closure nesting.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-sys-WinPathError"><a class="ref-name" href="#std-sys-WinPathError">std.sys.WinPathError</a></div>

```blood sig
pub enum std.sys.WinPathError
```

Why `win_encode_wide_path_into` rejected a path: empty input or an embedded NUL byte.

<div class="ref-item" id="std-sys-WinWideStorage"><a class="ref-name" href="#std-sys-WinWideStorage">std.sys.WinWideStorage</a></div>

```blood sig
pub enum std.sys.WinWideStorage
```

Which backing buffer holds the NUL-terminated UTF-16 output written by `win_encode_wide_path_into` or `win_encode_wide_nul_into`.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-sys-WIN_WIDE_SCRATCH_CAP"><a class="ref-name" href="#std-sys-WIN_WIDE_SCRATCH_CAP">std.sys.WIN_WIDE_SCRATCH_CAP</a></div>

```blood sig
pub const std.sys.WIN_WIDE_SCRATCH_CAP: u64
```

Capacity in UTF-16 code units of `WinWideScratch` (`544` bytes): fits up to `271` final code units plus one trailing `0u16` NUL, including a 259-unit UNC path expanded with `\\?\UNC\` (`265` units + NUL = `266 <= 272`).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-canon_rel_path"><a class="ref-name" href="#std-sys-canon_rel_path">std.sys.canon_rel_path</a></div>

```blood sig
pub fn std.sys.canon_rel_path(path: str) -> str fails { std.sys.PathEscape }
```

The store's canonical relative path: `\\` and `/` both become `/`, `.` and empty segments vanish, an internal `..` pops the segment before it, and an absolute path, a drive or any colon, or a `..` that would climb above the root fails `PathEscape`.

<div class="ref-item" id="std-sys-to_win32_wide_path"><a class="ref-name" href="#std-sys-to_win32_wide_path">std.sys.to_win32_wide_path</a></div>

```blood sig
pub fn std.sys.to_win32_wide_path(path: str) -> Vec<u16>
```

`path` as the NUL-terminated UTF-16 a Win32 `*W` call takes, with every `/` written as `\\`.

<div class="ref-item" id="std-sys-utf16_decode_chunk_into"><a class="ref-name" href="#std-sys-utf16_decode_chunk_into">std.sys.utf16_decode_chunk_into</a></div>

```blood sig
pub fn std.sys.utf16_decode_chunk_into(units: [u16], mut pending_hi: u16, mut out: std.bytes.Bytes) fails { std.sys.Utf16Invalid }
```

Appends the UTF-8 encoding of every code unit in `units` to `out`, preserving leading and embedded `U+0000` (`0u16` -> `0x00u8`) instead of stopping at NUL.

<div class="ref-item" id="std-sys-utf16_decode_finish"><a class="ref-name" href="#std-sys-utf16_decode_finish">std.sys.utf16_decode_finish</a></div>

```blood sig
pub fn std.sys.utf16_decode_finish(pending_hi: u16) fails { std.sys.Utf16Invalid }
```

Finalizes a chunked UTF-16 decode at end-of-stream, failing `Utf16Invalid { at: 0 }` if a trailing high surrogate is still pending in `pending_hi`.

<div class="ref-item" id="std-sys-utf16_slice_to_utf8"><a class="ref-name" href="#std-sys-utf16_slice_to_utf8">std.sys.utf16_slice_to_utf8</a></div>

```blood sig
pub fn std.sys.utf16_slice_to_utf8(units: [u16]) -> str fails { std.sys.Utf16Invalid }
```

The UTF-8 text of `units` up to its first NUL (or its end), or `Utf16Invalid { at }` at a lone surrogate.

<div class="ref-item" id="std-sys-utf16_to_utf8"><a class="ref-name" href="#std-sys-utf16_to_utf8">std.sys.utf16_to_utf8</a></div>

```blood sig
pub fn std.sys.utf16_to_utf8(units: Vec<u16>) -> str fails { std.sys.Utf16Invalid }
```

The UTF-8 text of `units` up to its first NUL (or its end), or `Utf16Invalid { at }` at a lone surrogate.

<div class="ref-item" id="std-sys-utf8_to_utf16_nul"><a class="ref-name" href="#std-sys-utf8_to_utf16_nul">std.sys.utf8_to_utf16_nul</a></div>

```blood sig
pub fn std.sys.utf8_to_utf16_nul(s: str) -> Vec<u16>
```

The UTF-16 code units of `s` as Win32 `*W` APIs take them: every scalar encoded (a supplementary scalar as its surrogate pair) and one trailing `0u16` NUL.

<div class="ref-item" id="std-sys-win_encode_wide_nul_into"><a class="ref-name" href="#std-sys-win_encode_wide_nul_into">std.sys.win_encode_wide_nul_into</a></div>

```blood sig
pub fn std.sys.win_encode_wide_nul_into(s: str, mut stk: std.sys.WinWideScratch, mut heap: Vec<u16>) -> std.sys.WinWideEncoded
```

Encodes `s` as NUL-terminated UTF-16 into caller-owned `stk` when it fits (`<= 271` UTF-16 code units + NUL, zero heap allocations), or spills into `heap` for longer strings.

<div class="ref-item" id="std-sys-win_encode_wide_path_into"><a class="ref-name" href="#std-sys-win_encode_wide_path_into">std.sys.win_encode_wide_path_into</a></div>

```blood sig
pub fn std.sys.win_encode_wide_path_into(path: str, mut stk: std.sys.WinWideScratch, mut heap: Vec<u16>) -> std.sys.WinWideEncoded fails { std.sys.WinPathError }
```

Encodes `path` as a NUL-terminated Win32 UTF-16 path into caller-owned `stk` (zero heap allocations whenever the final wide path is `<= 271` code units, including 259-unit UNC paths expanded with `\\?\UNC\`) or falls back to `heap` for longer paths.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for std.sys.PathEscape</code> <code>std.Eq for std.sys.Utf16Invalid</code> <code>std.Eq for std.sys.WinPathError</code> <code>std.Eq for std.sys.WinWideEncoded</code> <code>std.Eq for std.sys.WinWideStorage</code> <code>std.Show for std.sys.WinPathError</code></p>


## std/sys/pal/win/poll.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sys-WinPollMeta"><a class="ref-name" href="#std-sys-WinPollMeta">std.sys.WinPollMeta</a></div>

```blood sig
pub struct std.sys.WinPollMeta
```

Parallel registration metadata stored beside `Poller.win_fds` on Windows (`win_fds[i]` <-> `win_meta[i]`).

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-sys-WIN_POLL_QUEUE"><a class="ref-name" href="#std-sys-WIN_POLL_QUEUE">std.sys.WIN_POLL_QUEUE</a></div>

```blood sig
pub const std.sys.WIN_POLL_QUEUE: i32
```

`Poller.fd` sentinel for a live Windows `WSAPoll` queue (non-negative so shared system-queue guards match POSIX without holding a POSIX kernel descriptor).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-win_poll_collect"><a class="ref-name" href="#std-sys-win_poll_collect">std.sys.win_poll_collect</a></div>

```blood sig
pub fn std.sys.win_poll_collect(fds: [std.sys.WsaPollFd], meta: [std.sys.WinPollMeta], cursor: u64, batch_max: u64, mut out: Vec<std.sys.PollEvent>) -> (u64, bool)
```

Scans `fds`/`meta` starting at `cursor` (round-robin), appending up to `batch_max` ready events into `out` with zero heap allocations.

<div class="ref-item" id="std-sys-win_poll_timeout_ms"><a class="ref-name" href="#std-sys-win_poll_timeout_ms">std.sys.win_poll_timeout_ms</a></div>

```blood sig
pub fn std.sys.win_poll_timeout_ms(timeout_ns: Option<u64>) -> i32
```

Converts `timeout_ns` into the signed millisecond `INT` timeout `WSAPoll` expects: - `None` -> `-1` (wait indefinitely) - `Some(0)` -> `0` (non-blocking probe) - `Some(ns > 0)` -> ceiling-rounded milliseconds clamped to `i32::MAX` (`2_147_483_647`), never overflowing into negative / `INFINITE` (`-1`).

<div class="ref-item" id="std-sys-win_wsa_event_of"><a class="ref-name" href="#std-sys-win_wsa_event_of">std.sys.win_wsa_event_of</a></div>

```blood sig
pub fn std.sys.win_wsa_event_of(token: std.sys.Token, revents: i16) -> std.sys.PollEvent
```

Translates one `WSAPoll` `revents` mask for `token` into a [`std.sys.PollEvent`](std-sys.html#std-sys-PollEvent).

<div class="ref-item" id="std-sys-win_wsa_events"><a class="ref-name" href="#std-sys-win_wsa_events">std.sys.win_wsa_events</a></div>

```blood sig
pub fn std.sys.win_wsa_events(interest: std.sys.Interest) -> i16
```

Translates a [`std.sys.Interest`](std-sys.html#std-sys-Interest) to Winsock2 `WSAPoll` event flags (`WSA_POLLRDNORM` and/or `WSA_POLLWRNORM`).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for std.sys.WinPollMeta</code> <code>std.Show for std.sys.WinPollMeta</code></p>


## std/sys/pal/win/signals.blood

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-sys-WIN_CTRL_BREAK_EVENT"><a class="ref-name" href="#std-sys-WIN_CTRL_BREAK_EVENT">std.sys.WIN_CTRL_BREAK_EVENT</a></div>

```blood sig
pub const std.sys.WIN_CTRL_BREAK_EVENT: u32
```

<div class="ref-item" id="std-sys-WIN_CTRL_C_EVENT"><a class="ref-name" href="#std-sys-WIN_CTRL_C_EVENT">std.sys.WIN_CTRL_C_EVENT</a></div>

```blood sig
pub const std.sys.WIN_CTRL_C_EVENT: u32
```

Win32 console control event codes (`<wincon.h>`).

<div class="ref-item" id="std-sys-WIN_CTRL_CLOSE_EVENT"><a class="ref-name" href="#std-sys-WIN_CTRL_CLOSE_EVENT">std.sys.WIN_CTRL_CLOSE_EVENT</a></div>

```blood sig
pub const std.sys.WIN_CTRL_CLOSE_EVENT: u32
```

<div class="ref-item" id="std-sys-WIN_CTRL_LOGOFF_EVENT"><a class="ref-name" href="#std-sys-WIN_CTRL_LOGOFF_EVENT">std.sys.WIN_CTRL_LOGOFF_EVENT</a></div>

```blood sig
pub const std.sys.WIN_CTRL_LOGOFF_EVENT: u32
```

<div class="ref-item" id="std-sys-WIN_CTRL_SHUTDOWN_EVENT"><a class="ref-name" href="#std-sys-WIN_CTRL_SHUTDOWN_EVENT">std.sys.WIN_CTRL_SHUTDOWN_EVENT</a></div>

```blood sig
pub const std.sys.WIN_CTRL_SHUTDOWN_EVENT: u32
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-win_ctrl_to_signal"><a class="ref-name" href="#std-sys-win_ctrl_to_signal">std.sys.win_ctrl_to_signal</a></div>

```blood sig
pub fn std.sys.win_ctrl_to_signal(ctrl_type: u32) -> std.Option<std.sys.Signal>
```

Maps a Win32 `dwCtrlType` (`CTRL_*_EVENT`) to its [`std.sys.Signal`](std-sys.html#std-sys-Signal), or `None` for unknown control codes.

<div class="ref-item" id="std-sys-win_mask_watches_int"><a class="ref-name" href="#std-sys-win_mask_watches_int">std.sys.win_mask_watches_int</a></div>

```blood sig
pub fn std.sys.win_mask_watches_int(mask: u8) -> bool
```

Whether `mask` watches `Int` (requires clearing any inherited `CTRL_C` ignore attribute via `SetConsoleCtrlHandler(NULL, FALSE)` before installing our handler).

<div class="ref-item" id="std-sys-win_sig_timeout_ms"><a class="ref-name" href="#std-sys-win_sig_timeout_ms">std.sys.win_sig_timeout_ms</a></div>

```blood sig
pub fn std.sys.win_sig_timeout_ms(timeout_ns: std.Option<u64>) -> u32
```

Converts a nanosecond wait budget to ceiling-rounded finite milliseconds clamped below `INFINITE` (`0xFFFF_FFFF`), or `0` for `Some(0)`.

<div class="ref-item" id="std-sys-win_signal_supported"><a class="ref-name" href="#std-sys-win_signal_supported">std.sys.win_signal_supported</a></div>

```blood sig
pub fn std.sys.win_signal_supported(sig: std.sys.Signal) -> bool
```

Whether `sig` is supported by Windows `SetConsoleCtrlHandler` (`Int`, `Term`, `Hup`, `Quit`).

<div class="ref-item" id="std-sys-win_validate_signals"><a class="ref-name" href="#std-sys-win_validate_signals">std.sys.win_validate_signals</a></div>

```blood sig
pub fn std.sys.win_validate_signals(signals: std.Vec<std.sys.Signal>) -> u8 fails { std.sys.IoError }
```

Validates every signal in `signals` for Windows and returns its deduplicated mask, failing `ENOTSUP` if any unsupported signal (`Usr1` or `Usr2`) is requested.


## std/sys/pal/win/tls_roots.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-win_system_trust_roots"><a class="ref-name" href="#std-sys-win_system_trust_roots">std.sys.win_system_trust_roots</a></div>

```blood sig
pub fn std.sys.win_system_trust_roots() -> std.sys.RootSource needs { std.sys.Fs } fails { std.sys.IoError }
```

Loads filtered, canonically ordered DER-encoded X.509 trust roots from the Windows `"ROOT"` CryptoAPI certificate store (capped at `WIN_MAX_ROOT_CERTS = 4096` certificates), excluding any certificate whose DER bytes appear in the `"Disallowed"` system store (`CURRENT_USER` or `LOCAL_MACHINE`), as `RootSource.Der { ca_only: true }`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for WinCertHeader</code> <code>std.Eq for WinDisallowedHeaderState</code> <code>std.Eq for WinEkuHeader</code> <code>std.Eq for WinEkuProp</code> <code>std.Eq for WinEkuQuery</code> <code>std.Eq for WinPropState</code> <code>std.Eq for WinRootTrustState</code> <code>std.Show for WinCertHeader</code> <code>std.Show for WinDisallowedHeaderState</code> <code>std.Show for WinEkuHeader</code> <code>std.Show for WinEkuProp</code> <code>std.Show for WinEkuQuery</code> <code>std.Show for WinPropState</code> <code>std.Show for WinRootTrustState</code></p>


## std/sys/poll.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="std-sys-Poll"><a class="ref-name" href="#std-sys-Poll">std.sys.Poll</a></div>

```blood sig
pub shareable service std.sys.Poll default std.sys.Poll.Live
```

Readiness polling: register descriptors under a token, then wait for any of them.

<p class="ref-kind">Layers</p>

<div class="ref-item" id="std-sys-Poll-Live"><a class="ref-name" href="#std-sys-Poll-Live">std.sys.Poll.Live</a></div>

```blood sig
pub layer std.sys.Poll.Live: std.sys.Poll
```

The machine's readiness queue.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-rt-AtomicCell"><a class="ref-name" href="#std-rt-AtomicCell">std.rt.AtomicCell</a></div>

```blood sig
pub linear struct std.rt.AtomicCell
```

The address of a heap-pinned, refcounted atomic cell, held as one reference to it.

<div class="ref-item" id="std-sys-EpollShape"><a class="ref-name" href="#std-sys-EpollShape">std.sys.EpollShape</a></div>

```blood sig
pub struct std.sys.EpollShape
```

Where one kernel event sits in the queue's event buffer, in 32-bit words: `stride` from one event to the next and `data_word` the word holding `data`'s low half.

<div class="ref-item" id="std-sys-Interest"><a class="ref-name" href="#std-sys-Interest">std.sys.Interest</a></div>

```blood sig
pub struct std.sys.Interest
```

Which readiness a registration asks for: `std.sys.Interest.of(.Readable).with(.Edge)`.

<div class="ref-item" id="std-sys-Poller"><a class="ref-name" href="#std-sys-Poller">std.sys.Poller</a></div>

```blood sig
pub struct std.sys.Poller
```

An owned readiness queue: the kernel's queue descriptor in `fd`, or [`std.sys.MOCK_QUEUE`](std-sys.html#std-sys-MOCK_QUEUE) for [`std.sys.Poll.Test`](std-sys.html#std-sys-Poll-Test), which keeps its registrations in `regs`.

<div class="ref-item" id="std-sys-PollEvent"><a class="ref-name" href="#std-sys-PollEvent">std.sys.PollEvent</a></div>

```blood sig
pub struct std.sys.PollEvent
```

One ready descriptor, as `wait` reports it: its token, and which of the four readinesses it came back with.

<div class="ref-item" id="std-sys-PollReg"><a class="ref-name" href="#std-sys-PollReg">std.sys.PollReg</a></div>

```blood sig
pub struct std.sys.PollReg
```

A registration in a mock or Darwin poller.

<div class="ref-item" id="std-sys-ReadySet"><a class="ref-name" href="#std-sys-ReadySet">std.sys.ReadySet</a></div>

```blood sig
pub struct std.sys.ReadySet
```

Which readiness conditions a [`std.sys.PollReg`](std-sys.html#std-sys-PollReg) reports: `std.sys.ReadySet.of(.Readable).with(.Hangup)`.

<div class="ref-item" id="std-sys-Token"><a class="ref-name" href="#std-sys-Token">std.sys.Token</a></div>

```blood sig
pub struct std.sys.Token
```

What a ready event names back: the tag the caller registered its descriptor under, unchanged through the kernel, so a program tells a listener, a timer and a client apart without a map beside the queue.

<div class="ref-item" id="std-sys-Waker"><a class="ref-name" href="#std-sys-Waker">std.sys.Waker</a></div>

```blood sig
pub struct std.sys.Waker
```

`Shareable` + `Portable` cross-thread wake handle for a [`std.sys.Poller`](std-sys.html#std-sys-Poller) (non-copy, non-discard via its sealed [`std.rt.AtomicCell`](std-sys.html#std-rt-AtomicCell), so `.clone()` is refused and every handle is explicitly `.release()`d; call `.share()` to hand a second owned reference to another thread, or borrow across a scoped `fork`).

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-sys-InterestFlag"><a class="ref-name" href="#std-sys-InterestFlag">std.sys.InterestFlag</a></div>

```blood sig
pub enum std.sys.InterestFlag
```

One flag a [`std.sys.Poll`](std-sys.html#std-sys-Poll) registration can request.

<div class="ref-item" id="std-sys-LinuxWaitMode"><a class="ref-name" href="#std-sys-LinuxWaitMode">std.sys.LinuxWaitMode</a></div>

```blood sig
pub enum std.sys.LinuxWaitMode
```

How a Linux [`std.sys.Poller`](std-sys.html#std-sys-Poller) waits on non-zero finite timeouts: nanosecond `epoll_pwait2` (Linux >= 5.11), latching to `epoll_wait` (whole-millisecond ceiling) once if the kernel or seccomp reports `ENOSYS` or `EPERM`.

<div class="ref-item" id="std-sys-Ready"><a class="ref-name" href="#std-sys-Ready">std.sys.Ready</a></div>

```blood sig
pub enum std.sys.Ready
```

One readiness condition reported back by a mock or simulated poller.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-sys-CLOSED_QUEUE"><a class="ref-name" href="#std-sys-CLOSED_QUEUE">std.sys.CLOSED_QUEUE</a></div>

```blood sig
pub const std.sys.CLOSED_QUEUE: i32
```

`Poller.fd` once `close` has taken the queue back.

<div class="ref-item" id="std-sys-MOCK_QUEUE"><a class="ref-name" href="#std-sys-MOCK_QUEUE">std.sys.MOCK_QUEUE</a></div>

```blood sig
pub const std.sys.MOCK_QUEUE: i32
```

`Poller.fd` for a queue [`std.sys.Poll.Test`](std-sys.html#std-sys-Poll-Test) answers: no kernel is behind it.

<div class="ref-item" id="std-sys-POLL_BATCH"><a class="ref-name" href="#std-sys-POLL_BATCH">std.sys.POLL_BATCH</a></div>

```blood sig
pub const std.sys.POLL_BATCH: u64
```

Shared default event-batch size (used by Darwin `KeventBatch64`, 64 × 48 = 3072 bytes, Windows `WSAPoll`, and `epoll_wait_kevents`).

<div class="ref-item" id="std-sys-WAKE_CHANNEL_TOKEN"><a class="ref-name" href="#std-sys-WAKE_CHANNEL_TOKEN">std.sys.WAKE_CHANNEL_TOKEN</a></div>

```blood sig
pub const std.sys.WAKE_CHANNEL_TOKEN: std.sys.Token
```

The kernel tag of a queue's own wake channel (`u64.MAX - 255`): Linux registers the channel's `eventfd` under it whichever [`std.sys.Token`](std-sys.html#std-sys-Token) its [`std.sys.Waker`](std-sys.html#std-sys-Waker) reports, so the channel's event is told from a descriptor's by tag alone, never by draining the `eventfd` to see.

<div class="ref-item" id="std-sys-WAKE_TOKEN"><a class="ref-name" href="#std-sys-WAKE_TOKEN">std.sys.WAKE_TOKEN</a></div>

```blood sig
pub const std.sys.WAKE_TOKEN: std.sys.Token
```

Conventional sentinel token for a [`std.sys.Poller`](std-sys.html#std-sys-Poller)'s cross-thread [`std.sys.Waker`](std-sys.html#std-sys-Waker).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-rt-AtomicCell-addr"><a class="ref-name" href="#std-rt-AtomicCell-addr">std.rt.AtomicCell.addr</a></div>

```blood sig
pub fn std.rt.AtomicCell.addr(c: std.rt.AtomicCell) -> u64
```

<div class="ref-item" id="std-rt-AtomicCell-into_addr"><a class="ref-name" href="#std-rt-AtomicCell-into_addr">std.rt.AtomicCell.into_addr</a></div>

```blood sig
pub fn std.rt.AtomicCell.into_addr(move c: std.rt.AtomicCell) -> u64
```

Spends this reference, handing back the cell's address for the caller to release.

<div class="ref-item" id="std-rt-AtomicCell-new"><a class="ref-name" href="#std-rt-AtomicCell-new">std.rt.AtomicCell.new</a></div>

```blood sig
pub fn std.rt.AtomicCell.new(addr: u64) -> std.rt.AtomicCell
```

<div class="ref-item" id="std-rt-poll_cancel_wake"><a class="ref-name" href="#std-rt-poll_cancel_wake">std.rt.poll_cancel_wake</a></div>

```blood sig
pub fn std.rt.poll_cancel_wake(cell: u64)
```

Ends a [`std.sys.Poll.Live`](std-sys.html#std-sys-Poll-Live) wait whose task scope was cancelled: `std.tasks` calls it from a native cancel for the wait node armed on that scope, while the waiting thread still holds the queue (its wait has not returned, so the cell is alive).

<div class="ref-item" id="std-sys-Interest-contains"><a class="ref-name" href="#std-sys-Interest-contains">std.sys.Interest.contains</a></div>

```blood sig
pub fn std.sys.Interest.contains(i: std.sys.Interest, flag: std.sys.InterestFlag) -> bool
```

Whether `i` asks for `flag`.

<div class="ref-item" id="std-sys-Interest-empty"><a class="ref-name" href="#std-sys-Interest-empty">std.sys.Interest.empty</a></div>

```blood sig
pub fn std.sys.Interest.empty() -> std.sys.Interest
```

An empty `Interest` asking for nothing (rejected by `register` / `modify` with `EINVAL`).

<div class="ref-item" id="std-sys-Interest-intersection"><a class="ref-name" href="#std-sys-Interest-intersection">std.sys.Interest.intersection</a></div>

```blood sig
pub fn std.sys.Interest.intersection(a: std.sys.Interest, b: std.sys.Interest) -> std.sys.Interest
```

Returns the intersection of `a` and `b`.

<div class="ref-item" id="std-sys-Interest-is_empty"><a class="ref-name" href="#std-sys-Interest-is_empty">std.sys.Interest.is_empty</a></div>

```blood sig
pub fn std.sys.Interest.is_empty(i: std.sys.Interest) -> bool
```

Whether `i` asks for no flags.

<div class="ref-item" id="std-sys-Interest-of"><a class="ref-name" href="#std-sys-Interest-of">std.sys.Interest.of</a></div>

```blood sig
pub fn std.sys.Interest.of(flag: std.sys.InterestFlag) -> std.sys.Interest
```

An `Interest` containing only `flag`.

<div class="ref-item" id="std-sys-Interest-union"><a class="ref-name" href="#std-sys-Interest-union">std.sys.Interest.union</a></div>

```blood sig
pub fn std.sys.Interest.union(a: std.sys.Interest, b: std.sys.Interest) -> std.sys.Interest
```

Returns the union of `a` and `b`.

<div class="ref-item" id="std-sys-Interest-with"><a class="ref-name" href="#std-sys-Interest-with">std.sys.Interest.with</a></div>

```blood sig
pub fn std.sys.Interest.with(i: std.sys.Interest, flag: std.sys.InterestFlag) -> std.sys.Interest
```

Returns `i` with `flag` added.

<div class="ref-item" id="std-sys-Poll-deregister_fd"><a class="ref-name" href="#std-sys-Poll-deregister_fd">std.sys.Poll.deregister_fd</a></div>

```blood sig
pub fn std.sys.Poll.deregister_fd(mut p: std.sys.Poller, fd: std.os.BorrowedFd) needs { std.sys.Poll } fails { std.sys.IoError }
```

Stops watching borrowed descriptor `fd` on `p` (no-op if not registered).

<div class="ref-item" id="std-sys-Poll-modify_fd"><a class="ref-name" href="#std-sys-Poll-modify_fd">std.sys.Poll.modify_fd</a></div>

```blood sig
pub fn std.sys.Poll.modify_fd(mut p: std.sys.Poller, fd: std.os.BorrowedFd, token: std.sys.Token, interest: std.sys.Interest) needs { std.sys.Poll } fails { std.sys.IoError }
```

Replaces `token` and `interest` for borrowed descriptor `fd` on `p`.

<div class="ref-item" id="std-sys-Poll-register_fd"><a class="ref-name" href="#std-sys-Poll-register_fd">std.sys.Poll.register_fd</a></div>

```blood sig
pub fn std.sys.Poll.register_fd(mut p: std.sys.Poller, fd: std.os.BorrowedFd, token: std.sys.Token, interest: std.sys.Interest) needs { std.sys.Poll } fails { std.sys.IoError }
```

Registers borrowed descriptor `fd` on `p` for `interest` tagged with `token`, without dismantling the caller's linear [`std.os.Fd`](std-os.html#std-os-Fd) via `into_raw` / `from_raw`.

<div class="ref-item" id="std-sys-Poller-is_system"><a class="ref-name" href="#std-sys-Poller-is_system">std.sys.Poller.is_system</a></div>

```blood sig
pub fn std.sys.Poller.is_system(p: std.sys.Poller) -> bool
```

Whether `p` is an open, host-backed readiness queue (an `epoll` or `kqueue` descriptor, or a live Windows `WSAPoll` queue) opened by [`std.sys.Poll.Live`](std-sys.html#std-sys-Poll-Live).

<div class="ref-item" id="std-sys-Poller-waker"><a class="ref-name" href="#std-sys-Poller-waker">std.sys.Poller.waker</a></div>

```blood sig
pub fn std.sys.Poller.waker(mut p: std.sys.Poller, token: std.sys.Token) -> std.sys.Waker fails { std.sys.IoError }
```

Lazily attaches a cross-thread wake channel to `p` (`eventfd(0, EFD_NONBLOCK | EFD_CLOEXEC)` on Linux, `EVFILT_USER` on Darwin, atomic bit on [`std.sys.Poll.Test`](std-sys.html#std-sys-Poll-Test)) delivering `token` from `Poll.wait`, and returns an owned [`std.sys.Waker`](std-sys.html#std-sys-Waker).

<div class="ref-item" id="std-sys-Poller-was_interrupted"><a class="ref-name" href="#std-sys-Poller-was_interrupted">std.sys.Poller.was_interrupted</a></div>

```blood sig
pub fn std.sys.Poller.was_interrupted(p: std.sys.Poller) -> bool
```

Whether the last `std.sys.Poll.wait` on `p` returned early because a signal interrupted the kernel wait (`EINTR` / `WSAEINTR`).

<div class="ref-item" id="std-sys-ReadySet-contains"><a class="ref-name" href="#std-sys-ReadySet-contains">std.sys.ReadySet.contains</a></div>

```blood sig
pub fn std.sys.ReadySet.contains(r: std.sys.ReadySet, flag: std.sys.Ready) -> bool
```

Whether `r` reports `flag`.

<div class="ref-item" id="std-sys-ReadySet-empty"><a class="ref-name" href="#std-sys-ReadySet-empty">std.sys.ReadySet.empty</a></div>

```blood sig
pub fn std.sys.ReadySet.empty() -> std.sys.ReadySet
```

An empty `ReadySet` reporting nothing.

<div class="ref-item" id="std-sys-ReadySet-intersection"><a class="ref-name" href="#std-sys-ReadySet-intersection">std.sys.ReadySet.intersection</a></div>

```blood sig
pub fn std.sys.ReadySet.intersection(a: std.sys.ReadySet, b: std.sys.ReadySet) -> std.sys.ReadySet
```

Returns the intersection of `a` and `b`.

<div class="ref-item" id="std-sys-ReadySet-is_empty"><a class="ref-name" href="#std-sys-ReadySet-is_empty">std.sys.ReadySet.is_empty</a></div>

```blood sig
pub fn std.sys.ReadySet.is_empty(r: std.sys.ReadySet) -> bool
```

Whether `r` reports no flags.

<div class="ref-item" id="std-sys-ReadySet-of"><a class="ref-name" href="#std-sys-ReadySet-of">std.sys.ReadySet.of</a></div>

```blood sig
pub fn std.sys.ReadySet.of(flag: std.sys.Ready) -> std.sys.ReadySet
```

A `ReadySet` containing only `flag`.

<div class="ref-item" id="std-sys-ReadySet-union"><a class="ref-name" href="#std-sys-ReadySet-union">std.sys.ReadySet.union</a></div>

```blood sig
pub fn std.sys.ReadySet.union(a: std.sys.ReadySet, b: std.sys.ReadySet) -> std.sys.ReadySet
```

Returns the union of `a` and `b`.

<div class="ref-item" id="std-sys-ReadySet-with"><a class="ref-name" href="#std-sys-ReadySet-with">std.sys.ReadySet.with</a></div>

```blood sig
pub fn std.sys.ReadySet.with(r: std.sys.ReadySet, flag: std.sys.Ready) -> std.sys.ReadySet
```

Returns `r` with `flag` added.

<div class="ref-item" id="std-sys-Waker-is_closed"><a class="ref-name" href="#std-sys-Waker-is_closed">std.sys.Waker.is_closed</a></div>

```blood sig
pub fn std.sys.Waker.is_closed(w: std.sys.Waker) -> bool
```

Whether the [`std.sys.Poller`](std-sys.html#std-sys-Poller) behind `w` has been closed.

<div class="ref-item" id="std-sys-Waker-release"><a class="ref-name" href="#std-sys-Waker-release">std.sys.Waker.release</a></div>

```blood sig
pub fn std.sys.Waker.release(move w: std.sys.Waker)
```

Drops this [`std.sys.Waker`](std-sys.html#std-sys-Waker) handle; frees the shared wake cell when the last handle (and the owning [`std.sys.Poller`](std-sys.html#std-sys-Poller)) have been released.

<div class="ref-item" id="std-sys-Waker-share"><a class="ref-name" href="#std-sys-Waker-share">std.sys.Waker.share</a></div>

```blood sig
pub fn std.sys.Waker.share(w: std.sys.Waker) -> std.sys.Waker
```

Clones `w` by bumping its atomic reference count (release each clone with [`std.sys.Waker.release`](std-sys.html#std-sys-Waker-release)).

<div class="ref-item" id="std-sys-Waker-signal_count"><a class="ref-name" href="#std-sys-Waker-signal_count">std.sys.Waker.signal_count</a></div>

```blood sig
pub fn std.sys.Waker.signal_count(w: std.sys.Waker) -> u64
```

How many uncoalesced `0 -> 1` wake transitions `w`'s wake channel has issued (equal to the number of kernel wake syscalls on a system queue).

<div class="ref-item" id="std-sys-Waker-token"><a class="ref-name" href="#std-sys-Waker-token">std.sys.Waker.token</a></div>

```blood sig
pub fn std.sys.Waker.token(w: std.sys.Waker) -> std.sys.Token
```

The [`std.sys.Token`](std-sys.html#std-sys-Token) delivered by `Poll.wait` when `w` triggers.

<div class="ref-item" id="std-sys-Waker-wake"><a class="ref-name" href="#std-sys-Waker-wake">std.sys.Waker.wake</a></div>

```blood sig
pub fn std.sys.Waker.wake(w: std.sys.Waker)
```

Wakes a thread blocked in `Poll.wait` on `w`'s queue.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.BitFlags for std.sys.InterestFlag</code> <code>std.BitFlags for std.sys.Ready</code> <code>std.Eq for std.sys.Interest</code> <code>std.Eq for std.sys.InterestFlag</code> <code>std.Eq for std.sys.LinuxWaitMode</code> <code>std.Eq for std.sys.PollEvent</code> <code>std.Eq for std.sys.Ready</code> <code>std.Eq for std.sys.ReadySet</code> <code>std.Eq for std.sys.Token</code> <code>std.Show for std.sys.Interest</code> <code>std.Show for std.sys.InterestFlag</code> <code>std.Show for std.sys.PollEvent</code> <code>std.Show for std.sys.Ready</code> <code>std.Show for std.sys.ReadySet</code> <code>std.Show for std.sys.Token</code></p>


## std/sys/poll/backend.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-darwin_add"><a class="ref-name" href="#std-sys-darwin_add">std.sys.darwin_add</a></div>

```blood sig
fn std.sys.darwin_add(mut p: std.sys.Poller, fd: i32, token: std.sys.Token, interest: std.sys.Interest) -> i32 needs { std.os.KqueueSys }
```

A successful add records the original tag and filters.

<div class="ref-item" id="std-sys-darwin_modify"><a class="ref-name" href="#std-sys-darwin_modify">std.sys.darwin_modify</a></div>

```blood sig
fn std.sys.darwin_modify(mut p: std.sys.Poller, fd: i32, token: std.sys.Token, interest: std.sys.Interest) -> i32 needs { std.os.KqueueSys }
```

Single-syscall macOS `modify` when `fd` is tracked in `darwin_regs`: emits `EV_DELETE` for dropped filters, `EV_ENABLE` for every kept filter when `InterestFlag.Edge` stays enabled with the same token (rearming already-delivered edges to match Linux `epoll_ctl(EPOLL_CTL_MOD)` while preserving `EV_CLEAR`, or for one kept filter when level-triggered and no filter is dropped to verify the registration still exists), followed by `EV_ADD` for added filters or changed token/edge, all in one `kevent64_8` batch.

<div class="ref-item" id="std-sys-darwin_modify_delete_code"><a class="ref-name" href="#std-sys-darwin_modify_delete_code">std.sys.darwin_modify_delete_code</a></div>

```blood sig
pub fn std.sys.darwin_modify_delete_code(del_r: i32, del_w: i32) -> i32
```

Combines the two `EV_DELETE` results (read and write filters) for `modify`: any non-`ENOENT` failure wins; `ENOENT` on both means `fd` was unregistered; deleting at least one filter succeeds with `0`.

<div class="ref-item" id="std-sys-darwin_register"><a class="ref-name" href="#std-sys-darwin_register">std.sys.darwin_register</a></div>

```blood sig
fn std.sys.darwin_register(mut p: std.sys.Poller, fd: i32, token: std.sys.Token, interest: std.sys.Interest) -> i32 needs { std.os.KqueueSys }
```

Closing an fd removes its filters automatically (e.g.

<div class="ref-item" id="std-sys-darwin_wake_register_change"><a class="ref-name" href="#std-sys-darwin_wake_register_change">std.sys.darwin_wake_register_change</a></div>

```blood sig
pub fn std.sys.darwin_wake_register_change(token: std.sys.Token) -> std.os.Kevent64
```

Darwin `Kevent64` change installing the persistent edge-cleared `EVFILT_USER` wake knote.

<div class="ref-item" id="std-sys-darwin_wake_trigger_change"><a class="ref-name" href="#std-sys-darwin_wake_trigger_change">std.sys.darwin_wake_trigger_change</a></div>

```blood sig
pub fn std.sys.darwin_wake_trigger_change(token: std.sys.Token) -> std.os.Kevent64
```

Darwin `Kevent64` change triggering the registered `EVFILT_USER` wake knote cross-thread.

<div class="ref-item" id="std-sys-epoll_event_of"><a class="ref-name" href="#std-sys-epoll_event_of">std.sys.epoll_event_of</a></div>

```blood sig
pub fn std.sys.epoll_event_of(data: u64, flags: u32) -> std.sys.PollEvent
```

The event one `epoll` entry reports, tagged `data`: `EPOLLIN`, `EPOLLRDHUP`, `EPOLLHUP` and `EPOLLERR` all read as readiness to read, because a read after a hangup returns `0` at once and one on an errored descriptor returns its error at once; `EPOLLOUT` and `EPOLLERR` read as readiness to write, the same both-directions answer `kevent_event_of` gives `EV_ERROR`.

<div class="ref-item" id="std-sys-epoll_flags"><a class="ref-name" href="#std-sys-epoll_flags">std.sys.epoll_flags</a></div>

```blood sig
pub fn std.sys.epoll_flags(interest: std.sys.Interest) -> u32
```

The `epoll` events an `Interest` asks for: `EPOLLIN` with `EPOLLRDHUP` (so a closed peer is reported as readiness to read), `EPOLLOUT`, and `EPOLLET` for an edge-triggered register.

<div class="ref-item" id="std-sys-is_pwait2_unsupported"><a class="ref-name" href="#std-sys-is_pwait2_unsupported">std.sys.is_pwait2_unsupported</a></div>

```blood sig
pub fn std.sys.is_pwait2_unsupported(errno: i32) -> bool
```

Whether `errno` from `SYS_epoll_pwait2` means the kernel or seccomp filter does not allow it (`ENOSYS` on Linux < 5.11, `EPERM` under legacy seccomp allowlists) and `wait` should fall back to `epoll_wait`.

<div class="ref-item" id="std-sys-kevent_event_of"><a class="ref-name" href="#std-sys-kevent_event_of">std.sys.kevent_event_of</a></div>

```blood sig
pub fn std.sys.kevent_event_of(ev: std.os.Kevent64) -> std.sys.PollEvent
```

The event one `kqueue` `Kevent64` reports: its filter says which readiness (`EVFILT_USER` reports as `readable`), `EV_EOF` that the peer closed, and `EV_ERROR` that the queue refused the descriptor (`data` is the errno).

<div class="ref-item" id="std-sys-poll_timeout_ms"><a class="ref-name" href="#std-sys-poll_timeout_ms">std.sys.poll_timeout_ms</a></div>

```blood sig
pub fn std.sys.poll_timeout_ms(timeout_ns: std.Option<u64>) -> i32
```

The 32-bit words a timeout of `timeout_ns` is worth to `epoll_wait`, which counts whole milliseconds: `-1` waits for ever, and a non-zero ask rounds up so a sub-millisecond timeout never spin-loops at `0` ms when `epoll_pwait2` is unavailable.

<div class="ref-item" id="std-sys-poll_timespec"><a class="ref-name" href="#std-sys-poll_timespec">std.sys.poll_timespec</a></div>

```blood sig
pub fn std.sys.poll_timespec(timeout_ns: std.Option<u64>) -> std.Option<std.os.Timespec>
```

`timeout_ns` as the `timespec` `kevent64` and `epoll_pwait2` count: whole seconds and the nanoseconds after, capped at `2^31 - 1` seconds (about 68 years) because Darwin's `kevent64` fails `EINVAL` on a longer one, as `poll_timeout_ms` caps its milliseconds.


## std/sys/poll/test_layer.blood

<p class="ref-kind">Layers</p>

<div class="ref-item" id="std-sys-Poll-Test"><a class="ref-name" href="#std-sys-Poll-Test">std.sys.Poll.Test</a></div>

```blood sig
pub layer std.sys.Poll.Test: std.sys.Poll
```

A queue a test drives: the handle holds the registrations, the test says what is ready, [`std.sys.Waker.wake`](std-sys.html#std-sys-Waker-wake) sets an atomic coalesced pending bit, and no system call runs, so a wait is deterministic on every machine and in every run.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-test_poll_count"><a class="ref-name" href="#std-sys-test_poll_count">std.sys.test_poll_count</a></div>

```blood sig
pub fn std.sys.test_poll_count(p: std.sys.Poller) -> u64
```

How many descriptors `p` holds.

<div class="ref-item" id="std-sys-test_poll_interest"><a class="ref-name" href="#std-sys-test_poll_interest">std.sys.test_poll_interest</a></div>

```blood sig
pub fn std.sys.test_poll_interest(p: std.sys.Poller, fd: i32) -> std.Option<std.sys.Interest>
```

The [`std.sys.Interest`](std-sys.html#std-sys-Interest) `fd` is registered under in mock queue `p`, or `None`.

<div class="ref-item" id="std-sys-test_poll_last_timeout"><a class="ref-name" href="#std-sys-test_poll_last_timeout">std.sys.test_poll_last_timeout</a></div>

```blood sig
pub fn std.sys.test_poll_last_timeout(p: std.sys.Poller) -> std.Option<u64>
```

The timeout the last wait on `p` was asked for.

<div class="ref-item" id="std-sys-test_poll_ready"><a class="ref-name" href="#std-sys-test_poll_ready">std.sys.test_poll_ready</a></div>

```blood sig
pub fn std.sys.test_poll_ready(mut p: std.sys.Poller, fd: i32, ready: std.sys.ReadySet) fails { std.sys.IoError }
```

Says what a [`std.sys.Poll.Test`](std-sys.html#std-sys-Poll-Test) reports for `fd` on the next `wait` as a [`std.sys.ReadySet`](std-sys.html#std-sys-ReadySet); [`std.sys.ReadySet.empty`](std-sys.html#std-sys-ReadySet-empty) makes it quiet again.

<div class="ref-item" id="std-sys-test_poll_registered"><a class="ref-name" href="#std-sys-test_poll_registered">std.sys.test_poll_registered</a></div>

```blood sig
pub fn std.sys.test_poll_registered(p: std.sys.Poller, fd: i32) -> bool
```

Whether `fd` is registered in `p`.

<div class="ref-item" id="std-sys-test_poll_set_interrupted"><a class="ref-name" href="#std-sys-test_poll_set_interrupted">std.sys.test_poll_set_interrupted</a></div>

```blood sig
pub fn std.sys.test_poll_set_interrupted(mut p: std.sys.Poller, interrupted: bool) fails { std.sys.IoError }
```

Sets the interrupted flag reported by [`std.sys.Poller.was_interrupted`](std-sys.html#std-sys-Poller-was_interrupted) on mock queue `p` so custom test `Poll` layers wrapping [`std.sys.Poll.Test`](std-sys.html#std-sys-Poll-Test) can exercise the `EINTR` -> `0` contract; fails `Invalid` on a system or closed queue.

<div class="ref-item" id="std-sys-test_poll_set_tag"><a class="ref-name" href="#std-sys-test_poll_set_tag">std.sys.test_poll_set_tag</a></div>

```blood sig
pub fn std.sys.test_poll_set_tag(mut p: std.sys.Poller, tag: u64) fails { std.sys.IoError }
```

Stores an opaque `tag` on mock queue `p` without adding a descriptor registration; fails `Invalid` on a system or closed queue.

<div class="ref-item" id="std-sys-test_poll_tag"><a class="ref-name" href="#std-sys-test_poll_tag">std.sys.test_poll_tag</a></div>

```blood sig
pub fn std.sys.test_poll_tag(p: std.sys.Poller) -> std.Option<u64>
```

The opaque tag stored on mock queue `p` via [`std.sys.test_poll_set_tag`](std-sys.html#std-sys-test_poll_set_tag), or `None` when untagged, closed, or not a mock queue.

<div class="ref-item" id="std-sys-test_poll_waits"><a class="ref-name" href="#std-sys-test_poll_waits">std.sys.test_poll_waits</a></div>

```blood sig
pub fn std.sys.test_poll_waits(p: std.sys.Poller) -> u64
```

How many waits `p` has served.

<div class="ref-item" id="std-sys-test_poll_wake_signals"><a class="ref-name" href="#std-sys-test_poll_wake_signals">std.sys.test_poll_wake_signals</a></div>

```blood sig
pub fn std.sys.test_poll_wake_signals(p: std.sys.Poller) -> u64
```

How many uncoalesced `0 -> 1` wake transitions `p`'s waker has issued (`0` if none attached).

<div class="ref-item" id="std-sys-test_poller"><a class="ref-name" href="#std-sys-test_poller">std.sys.test_poller</a></div>

```blood sig
pub fn std.sys.test_poller() -> std.sys.Poller
```

A fresh mock [`std.sys.Poller`](std-sys.html#std-sys-Poller) with no kernel descriptor behind it, for [`std.sys.Poll.Test`](std-sys.html#std-sys-Poll-Test) and custom test `Poll` layers.


## std/sys/process.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="std-sys-ProcSys"><a class="ref-name" href="#std-sys-ProcSys">std.sys.ProcSys</a></div>

```blood sig
pub shareable extern service std.sys.ProcSys
```

The POSIX C calls behind `SystemProcess.run_status`: spawning with one action set, polling and waiting.

<p class="ref-kind">Layers</p>

<div class="ref-item" id="std-sys-Process-Test"><a class="ref-name" href="#std-sys-Process-Test">std.sys.Process.Test</a></div>

```blood sig
pub layer std.sys.Process.Test: std.sys.Process
```

A deterministic `Process` for tests: an empty `program` fails `NotFound`; every other command returns exit code `0` with empty `stdout` and `stderr`, so `run` never fails `Nonzero`.

<div class="ref-item" id="std-sys-SystemProcess"><a class="ref-name" href="#std-sys-SystemProcess">std.sys.SystemProcess</a></div>

```blood sig
pub layer std.sys.SystemProcess: std.sys.Process
```

The machine's process layer.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sys-BatchProgress"><a class="ref-name" href="#std-sys-BatchProgress">std.sys.BatchProgress</a></div>

```blood sig
pub struct std.sys.BatchProgress
```

Live completion progress updated as each child in `std.sys.run_batch_each` finishes.

<div class="ref-item" id="std-sys-BatchSlot"><a class="ref-name" href="#std-sys-BatchSlot">std.sys.BatchSlot</a></div>

```blood sig
pub struct std.sys.BatchSlot
```

One child in a `run_batch` window: its place in the batch's answer, the child, and what it has written to its captured streams so far.

<div class="ref-item" id="std-sys-Child"><a class="ref-name" href="#std-sys-Child">std.sys.Child</a></div>

```blood sig
pub struct std.sys.Child
```

One child in the making: its `phase`, the spawn actions and the pipes it owns, so every stage that fails leaves only what `abandon` closes and reaps, and its run `budget`.

<div class="ref-item" id="std-sys-PipeEnds"><a class="ref-name" href="#std-sys-PipeEnds">std.sys.PipeEnds</a></div>

```blood sig
pub struct std.sys.PipeEnds
```

Both ends of one captured pipe as this run owns them, each `Open` until it is closed.

<div class="ref-item" id="std-sys-PipePair"><a class="ref-name" href="#std-sys-PipePair">std.sys.PipePair</a></div>

```blood sig
pub struct std.sys.PipePair
```

Both ends of one pipe as `pipe` writes them.

<div class="ref-item" id="std-sys-RunBudget"><a class="ref-name" href="#std-sys-RunBudget">std.sys.RunBudget</a></div>

```blood sig
pub struct std.sys.RunBudget
```

A run's budget: the monotonic clock when the child spawned (`started`), and the nanoseconds it may run for (`limit_ns`, `0` for no limit).

<div class="ref-item" id="std-sys-SigSet"><a class="ref-name" href="#std-sys-SigSet">std.sys.SigSet</a></div>

```blood sig
pub struct std.sys.SigSet
```

A `sigset_t`: 4 bytes on Darwin and 128 on glibc Linux.

<div class="ref-item" id="std-sys-SpawnActions"><a class="ref-name" href="#std-sys-SpawnActions">std.sys.SpawnActions</a></div>

```blood sig
pub struct std.sys.SpawnActions
```

A `posix_spawn_file_actions_t` as `posix_spawn_file_actions_init` fills it, kept as words because the layout differs by host: one opaque pointer on Darwin, and 80 bytes on glibc Linux — two ints, a heap `__actions` pointer and 64 of pad — so 96 bytes hold every host's object.

<div class="ref-item" id="std-sys-SpawnAttrs"><a class="ref-name" href="#std-sys-SpawnAttrs">std.sys.SpawnAttrs</a></div>

```blood sig
pub struct std.sys.SpawnAttrs
```

A `posix_spawnattr_t` as `posix_spawnattr_init` fills it, kept as words like `SpawnActions`: one opaque pointer on Darwin and 336 bytes on glibc Linux, so 384 bytes hold every host's.

<div class="ref-item" id="std-sys-SpawnPid"><a class="ref-name" href="#std-sys-SpawnPid">std.sys.SpawnPid</a></div>

```blood sig
pub struct std.sys.SpawnPid
```

The `pid_t` `posix_spawn` writes its child into.

<div class="ref-item" id="std-sys-SpawnStatus"><a class="ref-name" href="#std-sys-SpawnStatus">std.sys.SpawnStatus</a></div>

```blood sig
pub struct std.sys.SpawnStatus
```

The `int` `waitpid` writes a child's wait status into.

<div class="ref-item" id="std-sys-WaitIdInfo"><a class="ref-name" href="#std-sys-WaitIdInfo">std.sys.WaitIdInfo</a></div>

```blood sig
pub struct std.sys.WaitIdInfo
```

Decoded child identity and termination status from `std.sys.ProcSys.waitid`.

<div class="ref-item" id="std-sys-WaitSigInfo"><a class="ref-name" href="#std-sys-WaitSigInfo">std.sys.WaitSigInfo</a></div>

```blood sig
pub struct std.sys.WaitSigInfo
```

POSIX `siginfo_t` buffer passed to `std.sys.ProcSys.waitid`, 128 bytes and 8-byte aligned (`sizeof(siginfo_t) == 128` on LP64 Linux, `104` on Darwin; `alignof == 8` on both).

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-sys-ChildPhase"><a class="ref-name" href="#std-sys-ChildPhase">std.sys.ChildPhase</a></div>

```blood sig
pub enum std.sys.ChildPhase
```

How far one child got: `Built` before `posix_spawn` starts it, `Spawned` while it runs, and `Reaped` once `waitpid` reported how it ended.

<div class="ref-item" id="std-sys-PipeEnd"><a class="ref-name" href="#std-sys-PipeEnd">std.sys.PipeEnd</a></div>

```blood sig
pub enum std.sys.PipeEnd
```

One end of a pipe this run owns: `Open` with its raw descriptor while it is live, `Closed` once nothing can read or write it, so a closed end is a state, not a `-1` sentinel.

<div class="ref-item" id="std-sys-WhichMode"><a class="ref-name" href="#std-sys-WhichMode">std.sys.WhichMode</a></div>

```blood sig
pub enum std.sys.WhichMode
```

Whether executable lookup ([`std.sys.which`](std-sys.html#std-sys-which)) accepts only native binary executables or also Windows scripts.

<p class="ref-kind">Refined types</p>

<div class="ref-item" id="std-sys-Width"><a class="ref-name" href="#std-sys-Width">std.sys.Width</a></div>

```blood sig
pub type std.sys.Width = u64 where self >= 1
```

A batch's concurrency: how many children run at once, always at least one.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-sys-BATCH_GUARD_BEAT_US"><a class="ref-name" href="#std-sys-BATCH_GUARD_BEAT_US">std.sys.BATCH_GUARD_BEAT_US</a></div>

```blood sig
pub const std.sys.BATCH_GUARD_BEAT_US: i32
```

How long a batch step with no stream left sleeps: the same beat a held-back guard is seen at.

<div class="ref-item" id="std-sys-BATCH_GUARD_BITS"><a class="ref-name" href="#std-sys-BATCH_GUARD_BITS">std.sys.BATCH_GUARD_BITS</a></div>

```blood sig
pub const std.sys.BATCH_GUARD_BITS: u64
```

The signals a batch holds back while its children run, as `SigSet` bits: `SIGHUP` (1), `SIGINT` (2) and `SIGTERM` (15), the same numbers on Darwin and Linux.

<div class="ref-item" id="std-sys-CLD_DUMPED"><a class="ref-name" href="#std-sys-CLD_DUMPED">std.sys.CLD_DUMPED</a></div>

```blood sig
pub const std.sys.CLD_DUMPED: i32
```

<div class="ref-item" id="std-sys-CLD_EXITED"><a class="ref-name" href="#std-sys-CLD_EXITED">std.sys.CLD_EXITED</a></div>

```blood sig
pub const std.sys.CLD_EXITED: i32
```

`siginfo_t.si_code` values reported for `SIGCHLD` termination, identical on Linux and Darwin.

<div class="ref-item" id="std-sys-CLD_KILLED"><a class="ref-name" href="#std-sys-CLD_KILLED">std.sys.CLD_KILLED</a></div>

```blood sig
pub const std.sys.CLD_KILLED: i32
```

<div class="ref-item" id="std-sys-MAX_CAPTURE_BYTES"><a class="ref-name" href="#std-sys-MAX_CAPTURE_BYTES">std.sys.MAX_CAPTURE_BYTES</a></div>

```blood sig
pub const std.sys.MAX_CAPTURE_BYTES: u64
```

Default maximum bytes captured per child stream (`stdout` and `stderr` independently: 128 MiB each), large enough for legitimate compiler/benchmark outputs while stopping runaway children (e.g.

<div class="ref-item" id="std-sys-MAX_WIDTH"><a class="ref-name" href="#std-sys-MAX_WIDTH">std.sys.MAX_WIDTH</a></div>

```blood sig
pub const std.sys.MAX_WIDTH: u64
```

Upper bound on the concurrency `default_width` hands a batch: more children than this gain a build nothing and only crowd the machine.

<div class="ref-item" id="std-sys-MODE_FILE"><a class="ref-name" href="#std-sys-MODE_FILE">std.sys.MODE_FILE</a></div>

```blood sig
pub const std.sys.MODE_FILE: u16
```

The mode an ordinary file is created with — read and write for its owner, read for everyone else (`0o644`) — so `Stream.File` and the `check_stream` probe create one the same way.

<div class="ref-item" id="std-sys-P_ALL"><a class="ref-name" href="#std-sys-P_ALL">std.sys.P_ALL</a></div>

```blood sig
pub const std.sys.P_ALL: i32
```

`waitid`'s `idtype` values (`P_ALL`, `P_PID`, `P_PGID`), identical on Linux and Darwin.

<div class="ref-item" id="std-sys-P_PGID"><a class="ref-name" href="#std-sys-P_PGID">std.sys.P_PGID</a></div>

```blood sig
pub const std.sys.P_PGID: i32
```

<div class="ref-item" id="std-sys-P_PID"><a class="ref-name" href="#std-sys-P_PID">std.sys.P_PID</a></div>

```blood sig
pub const std.sys.P_PID: i32
```

<div class="ref-item" id="std-sys-PID_MAX"><a class="ref-name" href="#std-sys-PID_MAX">std.sys.PID_MAX</a></div>

```blood sig
pub const std.sys.PID_MAX: u64
```

The largest pid `std.sys.Process.kill` accepts: `pid_t` is a signed int, and a negative one names a process group.

<div class="ref-item" id="std-sys-READ_CHUNK"><a class="ref-name" href="#std-sys-READ_CHUNK">std.sys.READ_CHUNK</a></div>

```blood sig
pub const std.sys.READ_CHUNK: u64
```

The most bytes one `read` of a captured stream asks for.

<div class="ref-item" id="std-sys-REAP_SLICE_US"><a class="ref-name" href="#std-sys-REAP_SLICE_US">std.sys.REAP_SLICE_US</a></div>

```blood sig
pub const std.sys.REAP_SLICE_US: i32
```

How long one turn of a budgeted wait sleeps between `WNOHANG` checks, in microseconds.

<div class="ref-item" id="std-sys-SIG_BLOCK"><a class="ref-name" href="#std-sys-SIG_BLOCK">std.sys.SIG_BLOCK</a></div>

```blood sig
pub const std.sys.SIG_BLOCK: i32
```

`sigprocmask`'s "add these to the mask" and "set the mask to this" (`SIG_BLOCK`, `SIG_SETMASK`).

<div class="ref-item" id="std-sys-SIG_IGN"><a class="ref-name" href="#std-sys-SIG_IGN">std.sys.SIG_IGN</a></div>

```blood sig
pub const std.sys.SIG_IGN: u64
```

`signal`'s "ignore this signal" handler, the same number on Darwin and Linux.

<div class="ref-item" id="std-sys-SIG_SETMASK"><a class="ref-name" href="#std-sys-SIG_SETMASK">std.sys.SIG_SETMASK</a></div>

```blood sig
pub const std.sys.SIG_SETMASK: i32
```

<div class="ref-item" id="std-sys-SIGKILL"><a class="ref-name" href="#std-sys-SIGKILL">std.sys.SIGKILL</a></div>

```blood sig
pub const std.sys.SIGKILL: i32
```

The signal that cannot be caught or ignored, for a child that outlived its run budget.

<div class="ref-item" id="std-sys-SIGPIPE"><a class="ref-name" href="#std-sys-SIGPIPE">std.sys.SIGPIPE</a></div>

```blood sig
pub const std.sys.SIGPIPE: i32
```

The signal a write to a pipe no one reads raises, which ends a process that does not ignore it.

<div class="ref-item" id="std-sys-SPAWN_SETPGROUP"><a class="ref-name" href="#std-sys-SPAWN_SETPGROUP">std.sys.SPAWN_SETPGROUP</a></div>

```blood sig
pub const std.sys.SPAWN_SETPGROUP: i16
```

`POSIX_SPAWN_SETPGROUP` (`2` on Darwin and Linux): places a child in its own process group, so a batch budget or `PipeChild.abort` kills its entire process tree.

<div class="ref-item" id="std-sys-SPAWN_SETSID"><a class="ref-name" href="#std-sys-SPAWN_SETSID">std.sys.SPAWN_SETSID</a></div>

```blood sig
pub const std.sys.SPAWN_SETSID: i16
```

`POSIX_SPAWN_SETSID` (`0x80` on Linux, `0x0400` on Darwin): starts the child in a new session and process group (`sid == pgid == pid`) with no controlling terminal.

<div class="ref-item" id="std-sys-SPAWN_SETSIGDEF"><a class="ref-name" href="#std-sys-SPAWN_SETSIGDEF">std.sys.SPAWN_SETSIGDEF</a></div>

```blood sig
pub const std.sys.SPAWN_SETSIGDEF: i16
```

`POSIX_SPAWN_SETSIGDEF` (`4` on Darwin and Linux): resets the attribute's signals to `SIG_DFL` in the child, so a `SIG_IGN` an open `SignalWatcher` installed is not inherited across `exec`.

<div class="ref-item" id="std-sys-SPAWN_SETSIGMASK"><a class="ref-name" href="#std-sys-SPAWN_SETSIGMASK">std.sys.SPAWN_SETSIGMASK</a></div>

```blood sig
pub const std.sys.SPAWN_SETSIGMASK: i16
```

`POSIX_SPAWN_SETSIGMASK` (`8` on Darwin and Linux): starts the child with the attribute's signal mask: the mask a batch hands it, less what an open `SignalWatcher` blocked.

<div class="ref-item" id="std-sys-WEXITED"><a class="ref-name" href="#std-sys-WEXITED">std.sys.WEXITED</a></div>

```blood sig
pub const std.sys.WEXITED: i32
```

`waitid`'s flag selecting children that have terminated (`0x0000_0004` on Linux and Darwin).

<div class="ref-item" id="std-sys-WNOHANG"><a class="ref-name" href="#std-sys-WNOHANG">std.sys.WNOHANG</a></div>

```blood sig
pub const std.sys.WNOHANG: i32
```

`waitpid`'s flag for reporting a running child at once instead of waiting for it.

<div class="ref-item" id="std-sys-WNOWAIT"><a class="ref-name" href="#std-sys-WNOWAIT">std.sys.WNOWAIT</a></div>

```blood sig
pub const std.sys.WNOWAIT: i32
```

`waitid`'s flag keeping a reported child waitable (unreaped) so its PID/PGID stays pinned until a subsequent `waitpid` (`0x0100_0000` on Linux, `0x0000_0020` on Darwin).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-argv_command"><a class="ref-name" href="#std-sys-argv_command">std.sys.argv_command</a></div>

```blood sig
pub fn std.sys.argv_command(argv: Vec<str>) -> std.sys.Command
```

`argv` as a `Command`: `argv[0]` is the program and the rest its args, its stdout is dropped and its stderr captured, the shape a compiler, linker or remote shell is read in.

<div class="ref-item" id="std-sys-batch_progress"><a class="ref-name" href="#std-sys-batch_progress">std.sys.batch_progress</a></div>

```blood sig
pub fn std.sys.batch_progress() -> std.sys.BatchProgress
```

Fresh `BatchProgress` ready for `std.sys.run_batch_each`.

<div class="ref-item" id="std-sys-decode_waitid_siginfo"><a class="ref-name" href="#std-sys-decode_waitid_siginfo">std.sys.decode_waitid_siginfo</a></div>

```blood sig
pub fn std.sys.decode_waitid_siginfo(linux: bool, info: std.sys.WaitSigInfo) -> Option<std.sys.WaitIdInfo>
```

Decodes `info` filled by `std.sys.ProcSys.waitid` for `WEXITED` using the Linux (`linux == true`) or Darwin (`linux == false`) `siginfo_t` layout.

<div class="ref-item" id="std-sys-default_width"><a class="ref-name" href="#std-sys-default_width">std.sys.default_width</a></div>

```blood sig
pub fn std.sys.default_width() -> std.sys.Width needs { std.os.Libc }
```

The concurrency a batch takes when its caller names none: the machine's online cores, clamped to `1..=MAX_WIDTH`.

<div class="ref-item" id="std-sys-exec_replace"><a class="ref-name" href="#std-sys-exec_replace">std.sys.exec_replace</a></div>

```blood sig
pub fn std.sys.exec_replace(path: str, argv: Vec<str>, env: std.sys.EnvMap) needs { std.sys.ProcSys } fails { std.os.Errno }
```

Replaces the current POSIX process image with `path`, passing `argv` and `env` verbatim via `execve(2)` (no `PATH` search, no parent-environment mutation, preserving raw POSIX bytes).

<div class="ref-item" id="std-sys-peek_child_exit"><a class="ref-name" href="#std-sys-peek_child_exit">std.sys.peek_child_exit</a></div>

```blood sig
pub fn std.sys.peek_child_exit(pid: i32) -> Option<std.sys.Exit> needs { std.sys.ProcSys } fails { std.sys.IoError }
```

Non-blocking `waitid(P_PID, pid, ..., WEXITED | WNOHANG | WNOWAIT)` probe: returns `None` while `pid` is still running, or `Some(exit)` once `pid` has terminated, keeping the zombie unreaped so its PID and PGID cannot be recycled while the caller kills its process group or drains pipes before reaping it.

<div class="ref-item" id="std-sys-Process-run"><a class="ref-name" href="#std-sys-Process-run">std.sys.Process.run</a></div>

```blood sig
pub fn std.sys.Process.run(cmd: std.sys.Command) -> std.sys.Output from {} needs { std.sys.Process } fails { std.sys.IoError, std.sys.Nonzero }
```

Runs `cmd` once through the selected `std.sys.Process.run_status` layer.

<div class="ref-item" id="std-sys-raw_shell_command_for"><a class="ref-name" href="#std-sys-raw_shell_command_for">std.sys.raw_shell_command_for</a></div>

```blood sig
pub fn std.sys.raw_shell_command_for(flavor: std.path.PathFlavor, script: [u8]) -> std.sys.RawCommand needs { std.sys.Env } fails { std.sys.IoError }
```

Builds a raw-byte shell command for `script` under `flavor`, rejecting embedded NUL bytes with `IoKind.Invalid`: - POSIX: `["/bin/sh", "-c", "--", script]`, preserving non-UTF-8 bytes verbatim.

<div class="ref-item" id="std-sys-run_argvs"><a class="ref-name" href="#std-sys-run_argvs">std.sys.run_argvs</a></div>

```blood sig
pub fn std.sys.run_argvs(argvs: Vec<Vec<str>>, width: u64) -> Vec<std.sys.Output> needs { std.sys.Process } fails { std.sys.IoError }
```

Runs each of `argvs` like `run_batch` runs a `Command`, with one difference that is the point of it: stdout is dropped and stderr captured, so a compiler or linker batch reads each child's complaint and exit code and nothing else, and pays for no stdout pipe.

<div class="ref-item" id="std-sys-run_batch"><a class="ref-name" href="#std-sys-run_batch">std.sys.run_batch</a></div>

```blood sig
pub fn std.sys.run_batch(cmds: Vec<std.sys.Command>, width: u64) -> Vec<std.sys.Output> needs { std.sys.Process } fails { std.sys.IoError }
```

Runs `cmds` on this machine with at most `width` children alive at once (at least one), and answers each `Output` in input order.

<div class="ref-item" id="std-sys-run_batch_each"><a class="ref-name" href="#std-sys-run_batch_each">std.sys.run_batch_each</a></div>

```blood sig
pub fn std.sys.run_batch_each(cmds: Vec<std.sys.Command>, width: u64, mut out: Vec<std.sys.Output>, mut progress: std.sys.BatchProgress, on_done: |std.sys.BatchProgress, std.sys.Output| -> bool) -> Option<std.sys.IoError> needs { std.sys.Process }
```

Runs `cmds` on this machine with at most `width` children alive at once (at least one), updates `progress` and invokes `on_done(progress, output)` as each child finishes in completion order, writing every `Output` into `out` in input order — the slot that could not start included, as an `Exit.Unknown` the callback saw like any other.

<div class="ref-item" id="std-sys-run_bytes_batch"><a class="ref-name" href="#std-sys-run_bytes_batch">std.sys.run_bytes_batch</a></div>

```blood sig
pub fn std.sys.run_bytes_batch(cmds: Vec<std.sys.RawCommand>, width: u64) -> Vec<std.sys.BytesOutput> needs { std.sys.Process } fails { std.sys.IoError }
```

Runs `cmds` on this machine with at most `width` children alive at once (at least one) and answers each child's own stdout and stderr bytes in input order: `run_batch`'s window over commands whose words are OS bytes, without the UTF-8 decode its `Output` applies, for a caller that hands a child a name the OS stores as bytes and forwards the bytes it writes back.

<div class="ref-item" id="std-sys-run_capture_batch"><a class="ref-name" href="#std-sys-run_capture_batch">std.sys.run_capture_batch</a></div>

```blood sig
pub fn std.sys.run_capture_batch(window: Vec<std.sys.Command>, width: u64) -> Vec<std.sys.BytesOutput> needs { std.sys.Process } fails { std.sys.IoError }
```

Like [`std.sys.run_bytes_batch`](std-sys.html#std-sys-run_bytes_batch), preserving `Command` environments and deadlines.

<div class="ref-item" id="std-sys-run_prepared_batch"><a class="ref-name" href="#std-sys-run_prepared_batch">std.sys.run_prepared_batch</a></div>

```blood sig
pub fn std.sys.run_prepared_batch(cmds: Vec<std.sys.Command>, width: u64, launch: |std.sys.Command, std.sys.SigSet| -> Result<std.sys.Child, std.sys.IoError>) -> Vec<std.sys.BytesOutput> needs { std.sys.Process } fails { std.sys.IoError }
```

POSIX capture for a process supervisor which already knows how to launch each child.

<div class="ref-item" id="std-sys-shell_command"><a class="ref-name" href="#std-sys-shell_command">std.sys.shell_command</a></div>

```blood sig
pub fn std.sys.shell_command(script: str) -> std.sys.Command needs { std.sys.Env }
```

Builds a host shell command for `script` using [`std.path.host_flavor`](std-path.html#std-path-host_flavor).

<div class="ref-item" id="std-sys-shell_command_for"><a class="ref-name" href="#std-sys-shell_command_for">std.sys.shell_command_for</a></div>

```blood sig
pub fn std.sys.shell_command_for(flavor: std.path.PathFlavor, script: str) -> std.sys.Command needs { std.sys.Env }
```

Builds a shell command for `script` under `flavor`: - POSIX: `/bin/sh -c <script>`.

<div class="ref-item" id="std-sys-slot_spawn_error"><a class="ref-name" href="#std-sys-slot_spawn_error">std.sys.slot_spawn_error</a></div>

```blood sig
pub fn std.sys.slot_spawn_error(err: std.sys.IoError) -> std.sys.IoError
```

The `IoError` a window records for a command that could not start, with `path` decoded lossily.

<div class="ref-item" id="std-sys-wait_no_reap"><a class="ref-name" href="#std-sys-wait_no_reap">std.sys.wait_no_reap</a></div>

```blood sig
pub fn std.sys.wait_no_reap(idtype: i32, id: i32, nohang: bool) -> Option<std.sys.WaitIdInfo> needs { std.sys.ProcSys } fails { std.sys.IoError }
```

Waits for an exited child selected by `idtype` and `id` with `WEXITED | WNOWAIT` (plus `WNOHANG` when `nohang` is `true`), leaving any matched child unreaped so its PID/PGID stays pinned until a later `waitpid` (`ProcSys.wait`).

<div class="ref-item" id="std-sys-WaitSigInfo-zero"><a class="ref-name" href="#std-sys-WaitSigInfo-zero">std.sys.WaitSigInfo.zero</a></div>

```blood sig
pub fn std.sys.WaitSigInfo.zero() -> std.sys.WaitSigInfo
```

Returns a zero-initialized [`std.sys.WaitSigInfo`](std-sys.html#std-sys-WaitSigInfo) ready for `std.sys.ProcSys.waitid`.

<div class="ref-item" id="std-sys-which"><a class="ref-name" href="#std-sys-which">std.sys.which</a></div>

```blood sig
pub fn std.sys.which(prog: str, mode: std.sys.WhichMode) -> Option<str> needs { std.sys.Env, std.sys.Fs }
```

Locates executable `prog` for the host target's [`std.path.host_flavor`](std-path.html#std-path-host_flavor).

<div class="ref-item" id="std-sys-which_for"><a class="ref-name" href="#std-sys-which_for">std.sys.which_for</a></div>

```blood sig
pub fn std.sys.which_for(flavor: std.path.PathFlavor, prog: str, mode: std.sys.WhichMode) -> Option<str> needs { std.sys.Env, std.sys.Fs }
```

Locates executable `prog` under `flavor` using `std.sys.Env` and `std.sys.Fs`: - On Windows, delegates to the single shared `win_resolve_in_fs` resolver (same rules as `SystemProcess.run_status`: strict `.exe`/`.com` allowlist under `WhichMode.BinaryOnly`, zero CWD hijacking, zero NTFS ADS bypasses).

<div class="ref-item" id="std-sys-width"><a class="ref-name" href="#std-sys-width">std.sys.width</a></div>

```blood sig
pub fn std.sys.width(n: u64) -> std.sys.Width
```

`n` as a `Width`: a caller's job count, at least one.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for std.sys.WaitIdInfo</code> <code>std.Eq for std.sys.WhichMode</code> <code>std.Show for std.sys.WaitIdInfo</code> <code>std.Show for std.sys.WhichMode</code></p>


## std/sys/process/capture.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sys-IoChild"><a class="ref-name" href="#std-sys-IoChild">std.sys.IoChild</a></div>

```blood sig
pub struct std.sys.IoChild
```

A running child process with independent, full-duplex `stdin`, `stdout`, and `stderr` pipes ([`std.sys.spawn_io`](std-sys.html#std-sys-spawn_io)).

<div class="ref-item" id="std-sys-IoDetachError"><a class="ref-name" href="#std-sys-IoDetachError">std.sys.IoDetachError</a></div>

```blood sig
pub struct std.sys.IoDetachError
```

Returned by [`std.sys.IoChild.detach`](std-sys.html#std-sys-IoChild-detach) when clearing `JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE` on a Windows grouped handle fails, returning the untouched linear `child` alongside the `error` so the caller can call `abort`, `wait`, or retry without leaking the handle.

<div class="ref-item" id="std-sys-PipeChild"><a class="ref-name" href="#std-sys-PipeChild">std.sys.PipeChild</a></div>

```blood sig
pub struct std.sys.PipeChild
```

A running child process with a writable `stdin` pipe (`std.sys.spawn_stdin`).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-IoChild-abort"><a class="ref-name" href="#std-sys-IoChild-abort">std.sys.IoChild.abort</a></div>

```blood sig
pub fn std.sys.IoChild.abort(move c: std.sys.IoChild) needs { std.sys.Process }
```

Immediately closes all open pipes of `c`, kills its process group (when `own_group` was set) or process tree, reaps it cleanly, and restores the scoped `SIGPIPE` guard.

<div class="ref-item" id="std-sys-IoChild-abort_if_cancelled"><a class="ref-name" href="#std-sys-IoChild-abort_if_cancelled">std.sys.IoChild.abort_if_cancelled</a></div>

```blood sig
pub fn std.sys.IoChild.abort_if_cancelled(move c: std.sys.IoChild) -> std.Option<std.sys.IoChild> needs { std.sys.Process }
```

Kill-on-cancel helper: if the calling task scope is cancelled, aborts and reaps `c` and returns `None`; otherwise returns `Some(c)` untouched.

<div class="ref-item" id="std-sys-IoChild-close"><a class="ref-name" href="#std-sys-IoChild-close">std.sys.IoChild.close</a></div>

```blood sig
pub fn std.sys.IoChild.close(move c: std.sys.IoChild) -> std.sys.Output needs { std.sys.Process } fails { std.sys.IoError }
```

Closes `c`'s `stdin` pipe, drains remaining captured `stdout`/`stderr`, reaps `c`, restores the scoped `SIGPIPE` guard, and returns [`std.sys.Output`](std-sys.html#std-sys-Output).

<div class="ref-item" id="std-sys-IoChild-close_exit"><a class="ref-name" href="#std-sys-IoChild-close_exit">std.sys.IoChild.close_exit</a></div>

```blood sig
pub fn std.sys.IoChild.close_exit(move c: std.sys.IoChild) -> std.sys.Exit needs { std.sys.Process } fails { std.sys.IoError }
```

Closes `c`'s `stdin` pipe, drains remaining captured `stdout`/`stderr`, reaps `c`, restores the scoped `SIGPIPE` guard, and returns its raw [`std.sys.Exit`](std-sys.html#std-sys-Exit) without UTF-8 decoding.

<div class="ref-item" id="std-sys-IoChild-close_stdin"><a class="ref-name" href="#std-sys-IoChild-close_stdin">std.sys.IoChild.close_stdin</a></div>

```blood sig
pub fn std.sys.IoChild.close_stdin(mut c: std.sys.IoChild) needs { std.sys.Process }
```

Closes `c`'s `stdin` write end to send EOF without waiting or closing `stdout`/`stderr`, and releases `c`'s scoped `SIGPIPE` guard.

<div class="ref-item" id="std-sys-IoChild-detach"><a class="ref-name" href="#std-sys-IoChild-detach">std.sys.IoChild.detach</a></div>

```blood sig
pub fn std.sys.IoChild.detach(move c: std.sys.IoChild) -> std.Result<u32, std.sys.IoDetachError> needs { std.sys.Process }
```

Disowns the running child without killing or waiting on it, returning `Ok(pid)` with its OS process ID (or `0` if already reaped or on WASM).

<div class="ref-item" id="std-sys-IoChild-pid"><a class="ref-name" href="#std-sys-IoChild-pid">std.sys.IoChild.pid</a></div>

```blood sig
pub fn std.sys.IoChild.pid(c: std.sys.IoChild) -> u32
```

The OS process ID of `c` while running, or `0` once reaped.

<div class="ref-item" id="std-sys-IoChild-read_stderr_some"><a class="ref-name" href="#std-sys-IoChild-read_stderr_some">std.sys.IoChild.read_stderr_some</a></div>

```blood sig
pub fn std.sys.IoChild.read_stderr_some(mut c: std.sys.IoChild, mut into: std.bytes.Bytes) -> u64 fails { std.sys.IoError }
```

Reads once from `c`'s `stderr` pipe, appending raw bytes onto `into` (flushing any bytes already buffered first).

<div class="ref-item" id="std-sys-IoChild-read_stderr_within"><a class="ref-name" href="#std-sys-IoChild-read_stderr_within">std.sys.IoChild.read_stderr_within</a></div>

```blood sig
pub fn std.sys.IoChild.read_stderr_within(mut c: std.sys.IoChild, mut into: std.bytes.Bytes, timeout_ns: u64) -> u64 fails { std.sys.IoError }
```

Like [`std.sys.IoChild.read_stderr_some`](std-sys.html#std-sys-IoChild-read_stderr_some), waiting at most `timeout_ns` (also bounded by `cmd.timeout_ns`).

<div class="ref-item" id="std-sys-IoChild-read_stdout_some"><a class="ref-name" href="#std-sys-IoChild-read_stdout_some">std.sys.IoChild.read_stdout_some</a></div>

```blood sig
pub fn std.sys.IoChild.read_stdout_some(mut c: std.sys.IoChild, mut into: std.bytes.Bytes) -> u64 fails { std.sys.IoError }
```

Reads once from `c`'s `stdout` pipe, appending raw bytes onto `into` (flushing any bytes already buffered during an earlier write or sibling read first).

<div class="ref-item" id="std-sys-IoChild-read_stdout_within"><a class="ref-name" href="#std-sys-IoChild-read_stdout_within">std.sys.IoChild.read_stdout_within</a></div>

```blood sig
pub fn std.sys.IoChild.read_stdout_within(mut c: std.sys.IoChild, mut into: std.bytes.Bytes, timeout_ns: u64) -> u64 fails { std.sys.IoError }
```

Like [`std.sys.IoChild.read_stdout_some`](std-sys.html#std-sys-IoChild-read_stdout_some), waiting at most `timeout_ns` (also bounded by `cmd.timeout_ns`).

<div class="ref-item" id="std-sys-IoChild-try_wait"><a class="ref-name" href="#std-sys-IoChild-try_wait">std.sys.IoChild.try_wait</a></div>

```blood sig
pub fn std.sys.IoChild.try_wait(mut c: std.sys.IoChild) -> std.Option<std.sys.Exit> fails { std.sys.IoError }
```

Polls whether `c` has exited without blocking and without closing `stdin`, `stdout`, or `stderr`.

<div class="ref-item" id="std-sys-IoChild-wait"><a class="ref-name" href="#std-sys-IoChild-wait">std.sys.IoChild.wait</a></div>

```blood sig
pub fn std.sys.IoChild.wait(move c: std.sys.IoChild) -> std.sys.Exit needs { std.sys.Process } fails { std.sys.IoError }
```

Waits for `c` to exit while keeping `stdin` open (discarding unread captured `stdout`/`stderr` so the child cannot stall on a full pipe), then closes all pipes, restores the scoped `SIGPIPE` guard, and returns its [`std.sys.Exit`](std-sys.html#std-sys-Exit).

<div class="ref-item" id="std-sys-IoChild-wait_within"><a class="ref-name" href="#std-sys-IoChild-wait_within">std.sys.IoChild.wait_within</a></div>

```blood sig
pub fn std.sys.IoChild.wait_within(mut c: std.sys.IoChild, timeout_ns: u64) -> std.Option<std.sys.Exit> fails { std.sys.IoError }
```

Waits up to `timeout_ns` for `c` to exit while keeping `stdin` open and without consuming `c`.

<div class="ref-item" id="std-sys-IoChild-write_all"><a class="ref-name" href="#std-sys-IoChild-write_all">std.sys.IoChild.write_all</a></div>

```blood sig
pub fn std.sys.IoChild.write_all(mut c: std.sys.IoChild, bytes: [u8]) fails { std.sys.IoError }
```

Streams all of `bytes` into `c`'s `stdin` pipe, interleaving non-blocking drains of any captured `stdout`/`stderr` pipes whenever `stdin` fills so bidirectional children never deadlock.

<div class="ref-item" id="std-sys-IoChild-write_some"><a class="ref-name" href="#std-sys-IoChild-write_some">std.sys.IoChild.write_some</a></div>

```blood sig
pub fn std.sys.IoChild.write_some(mut c: std.sys.IoChild, bytes: [u8]) -> u64 fails { std.sys.IoError }
```

Performs a single non-blocking write attempt to `c`'s `stdin` pipe on POSIX, returning the number of bytes accepted (`0` when `bytes` is empty).

<div class="ref-item" id="std-sys-PipeChild-abort"><a class="ref-name" href="#std-sys-PipeChild-abort">std.sys.PipeChild.abort</a></div>

```blood sig
pub fn std.sys.PipeChild.abort(move c: std.sys.PipeChild) needs { std.sys.Process }
```

Immediately closes `c`'s pipes, kills its process group via `kill_tree`, and reaps it cleanly.

<div class="ref-item" id="std-sys-PipeChild-close"><a class="ref-name" href="#std-sys-PipeChild-close">std.sys.PipeChild.close</a></div>

```blood sig
pub fn std.sys.PipeChild.close(move c: std.sys.PipeChild) -> std.sys.Output needs { std.sys.Process } fails { std.sys.IoError }
```

Closes `c`'s `stdin` pipe, drains remaining captured `stdout`/`stderr`, and reaps the child.

<div class="ref-item" id="std-sys-PipeChild-close_exit"><a class="ref-name" href="#std-sys-PipeChild-close_exit">std.sys.PipeChild.close_exit</a></div>

```blood sig
pub fn std.sys.PipeChild.close_exit(move c: std.sys.PipeChild) -> std.sys.Exit needs { std.sys.Process } fails { std.sys.IoError }
```

Closes `c`'s `stdin` pipe, drains any captured streams, reaps the child, and returns its raw [`std.sys.Exit`](std-sys.html#std-sys-Exit) without decoding output to UTF-8.

<div class="ref-item" id="std-sys-spawn_io"><a class="ref-name" href="#std-sys-spawn_io">std.sys.spawn_io</a></div>

```blood sig
pub fn std.sys.spawn_io(cmd: std.sys.Command, options: std.sys.SpawnOptions) -> std.sys.IoChild needs { std.sys.Process } fails { std.sys.IoError }
```

Spawns `cmd` for full-duplex streaming I/O according to `options` (honoring `cmd.cwd`, `cmd.env`, `cmd.timeout_ns`, and `cmd.raw_win_args`; `options.stdout` and `options.stderr` override `cmd`'s streams, supporting separate `Stream.Capture` pipes or `Stream.MergeStdout`).

<div class="ref-item" id="std-sys-spawn_stdin"><a class="ref-name" href="#std-sys-spawn_stdin">std.sys.spawn_stdin</a></div>

```blood sig
pub fn std.sys.spawn_stdin(cmd: std.sys.Command) -> std.sys.PipeChild needs { std.sys.Process } fails { std.sys.IoError }
```

Spawns `cmd` in its own process group with a writable `stdin` pipe (`fd 0`) and returns a structurally linear `PipeChild`.

<div class="ref-item" id="std-sys-spawn_stdin_raw"><a class="ref-name" href="#std-sys-spawn_stdin_raw">std.sys.spawn_stdin_raw</a></div>

```blood sig
pub fn std.sys.spawn_stdin_raw(cmd: std.sys.RawCommand, opts: std.sys.SpawnOptions) -> std.sys.PipeChild needs { std.sys.Process } fails { std.sys.IoError }
```

Spawns raw-byte command `cmd` with a writable `stdin` pipe according to `opts`.

<div class="ref-item" id="std-sys-SpawnOptions-piped"><a class="ref-name" href="#std-sys-SpawnOptions-piped">std.sys.SpawnOptions.piped</a></div>

```blood sig
pub fn std.sys.SpawnOptions.piped() -> std.sys.SpawnOptions
```

Default full-duplex options for [`std.sys.spawn_io`](std-sys.html#std-sys-spawn_io): piped `stdin`, separately captured `stdout` and `stderr`, the child placed in its own process group (`own_group = true`), and `SIGPIPE` reset to default in the child (`reset_sigpipe = true`).


## std/sys/process/capture/drain.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-close_raw"><a class="ref-name" href="#std-sys-close_raw">std.sys.close_raw</a></div>

```blood sig
pub fn std.sys.close_raw(raw: i32) needs { std.os.Libc }
```

Closes descriptor `raw`, ignoring the error of a descriptor already closed; `-1` is none.

<div class="ref-item" id="std-sys-decode_utf8_lossy"><a class="ref-name" href="#std-sys-decode_utf8_lossy">std.sys.decode_utf8_lossy</a></div>

```blood sig
pub fn std.sys.decode_utf8_lossy(bytes: std.Vec<u8>) -> str
```

Decodes `bytes` as UTF-8, replacing each maximal ill-formed subsequence with U+FFFD.

<div class="ref-item" id="std-sys-read_raw"><a class="ref-name" href="#std-sys-read_raw">std.sys.read_raw</a></div>

```blood sig
pub fn std.sys.read_raw(raw: i32, mut buf: [u8]) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Reads once from `raw` into `buf`, retrying `EINTR` on POSIX and dispatching to `win_read` on Windows (so pipe and stdin reads work over `win_fd_table` slots); `0` is end of file.

<div class="ref-item" id="std-sys-wait_exit"><a class="ref-name" href="#std-sys-wait_exit">std.sys.wait_exit</a></div>

```blood sig
pub fn std.sys.wait_exit(bits: i32) -> std.sys.Exit
```

`waitpid`'s encoding of how a child ended: its exit code, the signal that killed it, or `Unknown` for a stop or an encoding this host does not use.


## std/sys/process/capture/pipe_io.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-PipeChild-close_stdin"><a class="ref-name" href="#std-sys-PipeChild-close_stdin">std.sys.PipeChild.close_stdin</a></div>

```blood sig
pub fn std.sys.PipeChild.close_stdin(mut c: std.sys.PipeChild) needs { std.sys.Process }
```

Closes `c`'s `stdin` write end to signal EOF to the child while keeping any captured `stdout`/`stderr` pipes open for streaming reads.

<div class="ref-item" id="std-sys-PipeChild-pid"><a class="ref-name" href="#std-sys-PipeChild-pid">std.sys.PipeChild.pid</a></div>

```blood sig
pub fn std.sys.PipeChild.pid(c: std.sys.PipeChild) -> u32
```

The OS process ID of `c` while running (`0` otherwise).

<div class="ref-item" id="std-sys-PipeChild-read_some"><a class="ref-name" href="#std-sys-PipeChild-read_some">std.sys.PipeChild.read_some</a></div>

```blood sig
pub fn std.sys.PipeChild.read_some(mut c: std.sys.PipeChild, mut into: std.bytes.Bytes) -> u64 needs { std.sys.Process } fails { std.sys.IoError }
```

Reads once from `c`'s captured `stdout` pipe, appending raw bytes onto `into` (flushing any bytes already buffered during an earlier [`std.sys.PipeChild.write_all`](std-sys.html#std-sys-PipeChild-write_all) or stderr wait first).

<div class="ref-item" id="std-sys-PipeChild-read_stderr_some"><a class="ref-name" href="#std-sys-PipeChild-read_stderr_some">std.sys.PipeChild.read_stderr_some</a></div>

```blood sig
pub fn std.sys.PipeChild.read_stderr_some(mut c: std.sys.PipeChild, mut into: std.bytes.Bytes) -> u64 needs { std.sys.Process } fails { std.sys.IoError }
```

Reads once from `c`'s captured `stderr` pipe, appending raw bytes onto `into` (flushing any bytes already buffered during an earlier [`std.sys.PipeChild.write_all`](std-sys.html#std-sys-PipeChild-write_all) or stdout wait first).

<div class="ref-item" id="std-sys-PipeChild-read_within"><a class="ref-name" href="#std-sys-PipeChild-read_within">std.sys.PipeChild.read_within</a></div>

```blood sig
pub fn std.sys.PipeChild.read_within(mut c: std.sys.PipeChild, mut into: std.bytes.Bytes, timeout_ns: u64) -> u64 needs { std.sys.Process } fails { std.sys.IoError }
```

Like [`std.sys.PipeChild.read_some`](std-sys.html#std-sys-PipeChild-read_some), but waits at most `timeout_ns` for `stdout` (also bounded by any `Command` timeout).

<div class="ref-item" id="std-sys-PipeChild-write_all"><a class="ref-name" href="#std-sys-PipeChild-write_all">std.sys.PipeChild.write_all</a></div>

```blood sig
pub fn std.sys.PipeChild.write_all(mut c: std.sys.PipeChild, bytes: [u8]) needs { std.sys.Process } fails { std.sys.IoError }
```

Streams all of `bytes` into `c`'s `stdin` pipe, interleaving non-blocking drains of any captured `stdout`/`stderr` pipes whenever `stdin` fills so bidirectional filters never deadlock.


## std/sys/process/capture/read_pipe.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sys-ReadPipeChild"><a class="ref-name" href="#std-sys-ReadPipeChild">std.sys.ReadPipeChild</a></div>

```blood sig
pub linear struct std.sys.ReadPipeChild
```

A running child process with an owned readable `stdout` byte pipe ([`std.sys.spawn_stdout_raw`](std-sys.html#std-sys-spawn_stdout_raw)).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-ReadPipeChild-abort"><a class="ref-name" href="#std-sys-ReadPipeChild-abort">std.sys.ReadPipeChild.abort</a></div>

```blood sig
pub fn std.sys.ReadPipeChild.abort(move c: std.sys.ReadPipeChild) needs { std.sys.Process }
```

Immediately closes `c`'s `stdout` pipe, terminates the child (or its process group when `own_group` was set), and reaps it without hanging.

<div class="ref-item" id="std-sys-ReadPipeChild-close"><a class="ref-name" href="#std-sys-ReadPipeChild-close">std.sys.ReadPipeChild.close</a></div>

```blood sig
pub fn std.sys.ReadPipeChild.close(move c: std.sys.ReadPipeChild) -> std.sys.Exit needs { std.sys.Process } fails { std.sys.IoError }
```

Closes `c`'s `stdout` read pipe (cancelling and draining any in-flight overlapped read on Windows), waits for the child to exit, and returns its [`std.sys.Exit`](std-sys.html#std-sys-Exit).

<div class="ref-item" id="std-sys-ReadPipeChild-read_some"><a class="ref-name" href="#std-sys-ReadPipeChild-read_some">std.sys.ReadPipeChild.read_some</a></div>

```blood sig
pub fn std.sys.ReadPipeChild.read_some(mut c: std.sys.ReadPipeChild, mut into: std.bytes.Bytes) -> u64 needs { std.sys.Process } fails { std.sys.IoError }
```

Reads once from `c`'s `stdout` pipe, appending raw bytes onto `into`.

<div class="ref-item" id="std-sys-run_raw_inherit"><a class="ref-name" href="#std-sys-run_raw_inherit">std.sys.run_raw_inherit</a></div>

```blood sig
pub fn std.sys.run_raw_inherit(cmd: std.sys.RawCommand, opts: std.sys.SpawnOptions) -> std.sys.Exit needs { std.sys.Process } fails { std.sys.IoError }
```

Runs raw-byte command `cmd` synchronously with no captured pipes and returns its [`std.sys.Exit`](std-sys.html#std-sys-Exit).

<div class="ref-item" id="std-sys-spawn_stdout_raw"><a class="ref-name" href="#std-sys-spawn_stdout_raw">std.sys.spawn_stdout_raw</a></div>

```blood sig
pub fn std.sys.spawn_stdout_raw(cmd: std.sys.RawCommand, opts: std.sys.SpawnOptions) -> std.sys.ReadPipeChild needs { std.sys.Process } fails { std.sys.IoError }
```

Spawns raw-byte command `cmd` owning the child's `stdout` pipe.


## std/sys/process/spawn.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sys-BytesOutput"><a class="ref-name" href="#std-sys-BytesOutput">std.sys.BytesOutput</a></div>

```blood sig
pub struct std.sys.BytesOutput
```

A finished run whose captured stdout is exactly the bytes the child wrote: no UTF-8 decoding stands between a tool's binary output and its caller, which `Output`'s `str` fields cannot promise.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-close_on_exec"><a class="ref-name" href="#std-sys-close_on_exec">std.sys.close_on_exec</a></div>

```blood sig
pub fn std.sys.close_on_exec(raw: i32) needs { std.os.Libc } fails { std.os.Errno }
```

Marks descriptor `raw` close-on-exec, so no child keeps it past its own actions, retrying `EINTR`.

<div class="ref-item" id="std-sys-inherited_env"><a class="ref-name" href="#std-sys-inherited_env">std.sys.inherited_env</a></div>

```blood sig
pub fn std.sys.inherited_env() -> Vec<str> needs { std.sys.ProcSys }
```

The host's environment, one `KEY=VALUE` entry each, for a child's explicit `envp`, read in one pass via [`std.rt.env_at`], which returns an owned copy of each entry and `None` past the last one.

<div class="ref-item" id="std-sys-run_bytes"><a class="ref-name" href="#std-sys-run_bytes">std.sys.run_bytes</a></div>

```blood sig
pub fn std.sys.run_bytes(cmd: std.sys.Command, limit: u64) -> std.sys.BytesOutput needs { std.sys.Process } fails { std.sys.IoError }
```

Runs `cmd` and captures its stdout as raw bytes, keeping at most `limit` bytes (`0` means `std.sys.MAX_CAPTURE_BYTES`).


## std/sys/read_pipe.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-read_fd_within"><a class="ref-name" href="#std-sys-read_fd_within">std.sys.read_fd_within</a></div>

```blood sig
pub fn std.sys.read_fd_within(fd: i32, program: str, mut into: std.bytes.Bytes, timeout_ns: u64, eio_is_eof: bool) -> u64 needs { std.os.Libc } fails { std.sys.IoError }
```

Waits up to `timeout_ns` for POSIX descriptor `fd` to become readable and reads up to `std.sys.READ_SPARE` bytes into `into` inside a single `std.rt` blocking bracket, using the runtime monotonic clock and slicing waits by `pool_host_wait_slice_ns`.

<div class="ref-item" id="std-sys-ReadPipeChild-pid"><a class="ref-name" href="#std-sys-ReadPipeChild-pid">std.sys.ReadPipeChild.pid</a></div>

```blood sig
pub fn std.sys.ReadPipeChild.pid(c: std.sys.ReadPipeChild) -> u32
```

The child's OS process ID, or zero when there is no active child.

<div class="ref-item" id="std-sys-ReadPipeChild-read_within"><a class="ref-name" href="#std-sys-ReadPipeChild-read_within">std.sys.ReadPipeChild.read_within</a></div>

```blood sig
pub fn std.sys.ReadPipeChild.read_within(mut c: std.sys.ReadPipeChild, mut into: std.bytes.Bytes, timeout_ns: u64) -> u64 needs { std.sys.Process } fails { std.sys.IoError }
```

Like [`std.sys.ReadPipeChild.read_some`](std-sys.html#std-sys-ReadPipeChild-read_some), but waits at most `timeout_ns` for stdout.


## std/sys/sh.blood

<p class="ref-kind">Traits</p>

<div class="ref-item" id="std-sys-ToShArg"><a class="ref-name" href="#std-sys-ToShArg">std.sys.ToShArg</a></div>

```blood sig
pub trait std.sys.ToShArg
```

Appends `Self` verbatim into the active argument of [`std.sys.ShBuilder`](std-sys.html#std-sys-ShBuilder).

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sys-ShBuilder"><a class="ref-name" href="#std-sys-ShBuilder">std.sys.ShBuilder</a></div>

```blood sig
pub struct std.sys.ShBuilder
```

Incremental argv-safe builder producing a [`std.sys.Command`](std-sys.html#std-sys-Command) without invoking a shell.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-sys-ShError"><a class="ref-name" href="#std-sys-ShError">std.sys.ShError</a></div>

```blood sig
pub enum std.sys.ShError
```

Validation failure surfaced by [`std.sys.ShBuilder.finish`](std-sys.html#std-sys-ShBuilder-finish).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-ShBuilder-begin"><a class="ref-name" href="#std-sys-ShBuilder-begin">std.sys.ShBuilder.begin</a></div>

```blood sig
pub fn std.sys.ShBuilder.begin(holes: u64, static_bytes: u64) -> std.sys.ShBuilder
```

Starts building a [`std.sys.Command`](std-sys.html#std-sys-Command) for `holes` interpolated values and `static_bytes` bytes of static literal text.

<div class="ref-item" id="std-sys-ShBuilder-finish"><a class="ref-name" href="#std-sys-ShBuilder-finish">std.sys.ShBuilder.finish</a></div>

```blood sig
pub fn std.sys.ShBuilder.finish(move b: std.sys.ShBuilder) -> std.sys.Command fails { std.sys.ShError }
```

Consumes `b` and returns a [`std.sys.Command`](std-sys.html#std-sys-Command) with `stdout` and `stderr` set to `std.sys.Stream.Capture` and `raw_win_args` set to `.None`, moving `program` and `args` without cloning.

<div class="ref-item" id="std-sys-ShBuilder-lit"><a class="ref-name" href="#std-sys-ShBuilder-lit">std.sys.ShBuilder.lit</a></div>

```blood sig
pub fn std.sys.ShBuilder.lit(mut b: std.sys.ShBuilder, s: str)
```

Scans and appends one static literal chunk `s` (including empty chunks emitted between adjacent holes).

<div class="ref-item" id="std-sys-ShBuilder-push_str_arg"><a class="ref-name" href="#std-sys-ShBuilder-push_str_arg">std.sys.ShBuilder.push_str_arg</a></div>

```blood sig
pub fn std.sys.ShBuilder.push_str_arg(mut b: std.sys.ShBuilder, s: str)
```

Appends `s` verbatim into the active argument without splitting or escape processing.

<div class="ref-item" id="std-sys-ShBuilder-val"><a class="ref-name" href="#std-sys-ShBuilder-val">std.sys.ShBuilder.val</a></div>

```blood sig
pub fn std.sys.ShBuilder.val<T: std.sys.ToShArg>(mut b: std.sys.ShBuilder, v: T)
```

Appends one interpolated value `v` verbatim into the active argument via [`std.sys.ToShArg`](std-sys.html#std-sys-ToShArg).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>Eq for ShMode</code> <code>std.sys.ToShArg for bool</code> <code>std.sys.ToShArg for i16</code> <code>std.sys.ToShArg for i32</code> <code>std.sys.ToShArg for i64</code> <code>std.sys.ToShArg for i8</code> <code>std.sys.ToShArg for str</code> <code>std.sys.ToShArg for u16</code> <code>std.sys.ToShArg for u32</code> <code>std.sys.ToShArg for u64</code> <code>std.sys.ToShArg for u8</code> <code>Eq for std.sys.ShError</code> <code>Show for std.sys.ShError</code></p>


## std/sys/shared_map.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-SharedReadMap"><a class="ref-name" href="#std-SharedReadMap">std.SharedReadMap</a></div>

```blood sig
pub linear struct std.SharedReadMap
```

Linear aliasing-safe read-only mapping returned by `std.sys.Fs.mmap_shm_ro_fd`: a shared host mapping on `SystemFs`, or an owned in-memory snapshot on virtual `Fs` layers.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-SharedReadMap-close"><a class="ref-name" href="#std-SharedReadMap-close">std.SharedReadMap.close</a></div>

```blood sig
pub fn std.SharedReadMap.close(move m: std.SharedReadMap) fails { std.os.Errno }
```

Hands the mapping (or in-memory snapshot) back and gives the handle up: the last op, taking the handle by move so nothing can unmap it twice.

<div class="ref-item" id="std-SharedReadMap-copy_out"><a class="ref-name" href="#std-SharedReadMap-copy_out">std.SharedReadMap.copy_out</a></div>

```blood sig
pub fn std.SharedReadMap.copy_out(m: std.SharedReadMap, offset: u64, mut dst: [u8]) -> u64
```

Copies `dst.len` bytes at `offset` into caller-owned mutable `dst`, answering `dst.len`.

<div class="ref-item" id="std-SharedReadMap-empty"><a class="ref-name" href="#std-SharedReadMap-empty">std.SharedReadMap.empty</a></div>

```blood sig
pub fn std.SharedReadMap.empty() -> std.SharedReadMap
```

<div class="ref-item" id="std-SharedReadMap-from_bytes"><a class="ref-name" href="#std-SharedReadMap-from_bytes">std.SharedReadMap.from_bytes</a></div>

```blood sig
pub fn std.SharedReadMap.from_bytes(move mem: std.bytes.Bytes) -> std.SharedReadMap
```

Wraps an owned `Bytes` snapshot as an in-memory `SharedReadMap` (used by virtual `Fs` layers).

<div class="ref-item" id="std-SharedReadMap-from_vec"><a class="ref-name" href="#std-SharedReadMap-from_vec">std.SharedReadMap.from_vec</a></div>

```blood sig
pub fn std.SharedReadMap.from_vec(bytes: Vec<u8>) -> std.SharedReadMap
```

Copies `bytes` into an owned point-in-time in-memory `SharedReadMap` snapshot (used by virtual `Fs` layers; later writes to the virtual file do not change it).

<div class="ref-item" id="std-SharedReadMap-is_live"><a class="ref-name" href="#std-SharedReadMap-is_live">std.SharedReadMap.is_live</a></div>

```blood sig
pub fn std.SharedReadMap.is_live(m: std.SharedReadMap) -> bool
```

Whether reads observe the shared file live (a `SystemFs` `MAP_SHARED` mapping) rather than a point-in-time snapshot taken by a virtual `Fs` layer.

<div class="ref-item" id="std-SharedReadMap-len"><a class="ref-name" href="#std-SharedReadMap-len">std.SharedReadMap.len</a></div>

```blood sig
pub fn std.SharedReadMap.len(m: std.SharedReadMap) -> u64
```

The mapped byte length: what every read is bounds-checked against.

<div class="ref-item" id="std-SharedReadMap-load_u32_le"><a class="ref-name" href="#std-SharedReadMap-load_u32_le">std.SharedReadMap.load_u32_le</a></div>

```blood sig
pub fn std.SharedReadMap.load_u32_le(m: std.SharedReadMap, offset: u64) -> u32
```

Reads the little-endian `u32` at byte `offset`, returning `0` when the four bytes fall outside the map.

<div class="ref-item" id="std-SharedReadMap-load_u64_le"><a class="ref-name" href="#std-SharedReadMap-load_u64_le">std.SharedReadMap.load_u64_le</a></div>

```blood sig
pub fn std.SharedReadMap.load_u64_le(m: std.SharedReadMap, offset: u64) -> u64
```

Reads the little-endian `u64` at byte `offset`, returning `0` when the eight bytes fall outside the map.


## std/sys/shared_rw_map.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-SharedReadWriteMap"><a class="ref-name" href="#std-SharedReadWriteMap">std.SharedReadWriteMap</a></div>

```blood sig
pub linear struct std.SharedReadWriteMap
```

Linear owner of a `PROT_READ | PROT_WRITE`, `MAP_SHARED` file mapping.

<div class="ref-item" id="std-SharedRwHandle"><a class="ref-name" href="#std-SharedRwHandle">std.SharedRwHandle</a></div>

```blood sig
pub struct std.SharedRwHandle
```

`Copy` weak reference to a [`std.SharedReadWriteMap`](std-sys.html#std-SharedReadWriteMap); see [`std.SharedRwHandle.try_pin`](std-sys.html#std-SharedRwHandle-try_pin).

<div class="ref-item" id="std-SharedRwPin"><a class="ref-name" href="#std-SharedRwPin">std.SharedRwPin</a></div>

```blood sig
pub linear struct std.SharedRwPin
```

A pinned [`std.SharedRwHandle`](std-sys.html#std-SharedRwHandle): the mapping cannot be unmapped until [`std.SharedRwPin.release`](std-sys.html#std-SharedRwPin-release).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-SharedReadWriteMap-close"><a class="ref-name" href="#std-SharedReadWriteMap-close">std.SharedReadWriteMap.close</a></div>

```blood sig
pub fn std.SharedReadWriteMap.close(move m: std.SharedReadWriteMap) fails { std.os.Errno }
```

Unmaps the pages and gives the map up: the last op, by move, so nothing unmaps twice.

<div class="ref-item" id="std-SharedReadWriteMap-empty"><a class="ref-name" href="#std-SharedReadWriteMap-empty">std.SharedReadWriteMap.empty</a></div>

```blood sig
pub fn std.SharedReadWriteMap.empty() -> std.SharedReadWriteMap
```

A map with no pages: not live, every access out of range.

<div class="ref-item" id="std-SharedReadWriteMap-handle"><a class="ref-name" href="#std-SharedReadWriteMap-handle">std.SharedReadWriteMap.handle</a></div>

```blood sig
pub fn std.SharedReadWriteMap.handle(m: std.SharedReadWriteMap) -> std.SharedRwHandle
```

A weak `Copy` reference to this map; an empty map answers a handle that never pins.

<div class="ref-item" id="std-SharedReadWriteMap-is_live"><a class="ref-name" href="#std-SharedReadWriteMap-is_live">std.SharedReadWriteMap.is_live</a></div>

```blood sig
pub fn std.SharedReadWriteMap.is_live(m: std.SharedReadWriteMap) -> bool
```

Whether the map holds live shared pages (an empty map does not).

<div class="ref-item" id="std-SharedReadWriteMap-len"><a class="ref-name" href="#std-SharedReadWriteMap-len">std.SharedReadWriteMap.len</a></div>

```blood sig
pub fn std.SharedReadWriteMap.len(m: std.SharedReadWriteMap) -> u64
```

The mapped byte length: what every access is bounds-checked against.

<div class="ref-item" id="std-SharedReadWriteMap-load_u32_le"><a class="ref-name" href="#std-SharedReadWriteMap-load_u32_le">std.SharedReadWriteMap.load_u32_le</a></div>

```blood sig
pub fn std.SharedReadWriteMap.load_u32_le(m: std.SharedReadWriteMap, offset: u64) -> u32
```

The little-endian `u32` at `offset`, or `0` outside the map, read by the owner without a pin; see [`std.SharedRwPin.load_u32_le`](std-sys.html#std-SharedRwPin-load_u32_le).

<div class="ref-item" id="std-SharedRwHandle-empty"><a class="ref-name" href="#std-SharedRwHandle-empty">std.SharedRwHandle.empty</a></div>

```blood sig
pub fn std.SharedRwHandle.empty() -> std.SharedRwHandle
```

A handle that never pins.

<div class="ref-item" id="std-SharedRwHandle-is_open"><a class="ref-name" href="#std-SharedRwHandle-is_open">std.SharedRwHandle.is_open</a></div>

```blood sig
pub fn std.SharedRwHandle.is_open(h: std.SharedRwHandle) -> bool
```

Whether the map this handle names is still open: a wait-free acquire load of the slot's generation and closing flag, so it stays `true` even when all 32,767 pins are held.

<div class="ref-item" id="std-SharedRwHandle-try_pin"><a class="ref-name" href="#std-SharedRwHandle-try_pin">std.SharedRwHandle.try_pin</a></div>

```blood sig
pub fn std.SharedRwHandle.try_pin(h: std.SharedRwHandle) -> Option<std.SharedRwPin>
```

Pins the map this handle names while it is still open (`Some`), or `None` once it was closed, the handle is empty, or the pin count is saturated (at once, without waiting).

<div class="ref-item" id="std-SharedRwPin-copy_out"><a class="ref-name" href="#std-SharedRwPin-copy_out">std.SharedRwPin.copy_out</a></div>

```blood sig
pub fn std.SharedRwPin.copy_out(p: std.SharedRwPin, offset: u64, mut dst: [u8]) -> u64
```

Copies `dst.len` bytes at `offset` into `dst`, answering `dst.len`, or `0` with `dst` untouched when the range is outside the map.

<div class="ref-item" id="std-SharedRwPin-fence_release"><a class="ref-name" href="#std-SharedRwPin-fence_release">std.SharedRwPin.fence_release</a></div>

```blood sig
pub fn std.SharedRwPin.fence_release(_p: std.SharedRwPin)
```

Orders every earlier store before every later one, as other mappings observe them.

<div class="ref-item" id="std-SharedRwPin-fence_seq_cst"><a class="ref-name" href="#std-SharedRwPin-fence_seq_cst">std.SharedRwPin.fence_seq_cst</a></div>

```blood sig
pub fn std.SharedRwPin.fence_seq_cst(_p: std.SharedRwPin)
```

A full barrier (SQLite's `walShmBarrier`).

<div class="ref-item" id="std-SharedRwPin-len"><a class="ref-name" href="#std-SharedRwPin-len">std.SharedRwPin.len</a></div>

```blood sig
pub fn std.SharedRwPin.len(p: std.SharedRwPin) -> u64
```

The pinned byte length: what every access is bounds-checked against.

<div class="ref-item" id="std-SharedRwPin-load_u16_le"><a class="ref-name" href="#std-SharedRwPin-load_u16_le">std.SharedRwPin.load_u16_le</a></div>

```blood sig
pub fn std.SharedRwPin.load_u16_le(p: std.SharedRwPin, offset: u64) -> u16
```

The little-endian `u16` at `offset`, or `0` outside the map; an unaligned address assembles acquire byte loads and may tear under concurrent stores.

<div class="ref-item" id="std-SharedRwPin-load_u32_le"><a class="ref-name" href="#std-SharedRwPin-load_u32_le">std.SharedRwPin.load_u32_le</a></div>

```blood sig
pub fn std.SharedRwPin.load_u32_le(p: std.SharedRwPin, offset: u64) -> u32
```

The little-endian `u32` at `offset`, or `0` outside the map (see `load_u16_le`).

<div class="ref-item" id="std-SharedRwPin-load_u64_le"><a class="ref-name" href="#std-SharedRwPin-load_u64_le">std.SharedRwPin.load_u64_le</a></div>

```blood sig
pub fn std.SharedRwPin.load_u64_le(p: std.SharedRwPin, offset: u64) -> u64
```

The little-endian `u64` at `offset`, or `0` outside the map (see `load_u16_le`).

<div class="ref-item" id="std-SharedRwPin-release"><a class="ref-name" href="#std-SharedRwPin-release">std.SharedRwPin.release</a></div>

```blood sig
pub fn std.SharedRwPin.release(move p: std.SharedRwPin)
```

Hands the pin back, letting a waiting [`std.SharedReadWriteMap.close`](std-sys.html#std-SharedReadWriteMap-close) proceed.

<div class="ref-item" id="std-SharedRwPin-store_u16_le"><a class="ref-name" href="#std-SharedRwPin-store_u16_le">std.SharedRwPin.store_u16_le</a></div>

```blood sig
pub fn std.SharedRwPin.store_u16_le(p: std.SharedRwPin, offset: u64, value: u16) -> bool
```

Stores little-endian `value` at `offset` with one release atomic store, answering `false` (and storing nothing) when the range is outside the map or the address is not 2-aligned.

<div class="ref-item" id="std-SharedRwPin-store_u32_le"><a class="ref-name" href="#std-SharedRwPin-store_u32_le">std.SharedRwPin.store_u32_le</a></div>

```blood sig
pub fn std.SharedRwPin.store_u32_le(p: std.SharedRwPin, offset: u64, value: u32) -> bool
```

`store_u16_le` for a 4-aligned `u32`.

<div class="ref-item" id="std-SharedRwPin-store_u64_le"><a class="ref-name" href="#std-SharedRwPin-store_u64_le">std.SharedRwPin.store_u64_le</a></div>

```blood sig
pub fn std.SharedRwPin.store_u64_le(p: std.SharedRwPin, offset: u64, value: u64) -> bool
```

`store_u16_le` for an 8-aligned `u64`.

<div class="ref-item" id="std-SharedRwPin-zero"><a class="ref-name" href="#std-SharedRwPin-zero">std.SharedRwPin.zero</a></div>

```blood sig
pub fn std.SharedRwPin.zero(p: std.SharedRwPin, offset: u64, n: u64) -> bool
```

Zeroes `n` bytes at `offset` with relaxed byte stores for the unaligned head and tail and relaxed `u64` stores between (fence before publishing), answering `false` and storing nothing when the range is outside the map.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>Eq for std.SharedRwHandle</code></p>


## std/sys/signals.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="std-sys-Signals"><a class="ref-name" href="#std-sys-Signals">std.sys.Signals</a></div>

```blood sig
pub service std.sys.Signals default std.sys.Signals.Live
```

Process signals: `open` holds the signals a caller names and answers the one handle that reads them, `try_recv` takes one that already arrived, `wait` suspends until one does, and `close` spends the handle and restores what the process changed once the last watcher for each signal closes (on Linux, an earlier closing thread defers unblocking its own mask until the last watcher closes and pays it back the next time that thread enters `Signals.open`, `Signals.close`, or [`std.sys.WatchedSpawn.hold`](std-sys.html#std-sys-WatchedSpawn-hold)).

<p class="ref-kind">Layers</p>

<div class="ref-item" id="std-sys-Signals-Live"><a class="ref-name" href="#std-sys-Signals-Live">std.sys.Signals.Live</a></div>

```blood sig
pub layer std.sys.Signals.Live: std.sys.Signals needs { std.sys.Process }
```

The machine's signal watcher: `kqueue`'s `EVFILT_SIGNAL` on Darwin, `signalfd` on Linux, and `ENOSYS` on any other host.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sys-SignalWatcher"><a class="ref-name" href="#std-sys-SignalWatcher">std.sys.SignalWatcher</a></div>

```blood sig
pub linear struct std.sys.SignalWatcher
```

One owned signal watcher.

<div class="ref-item" id="std-sys-SigpipeGuard"><a class="ref-name" href="#std-sys-SigpipeGuard">std.sys.SigpipeGuard</a></div>

```blood sig
pub linear struct std.sys.SigpipeGuard
```

Linear guard that keeps `SIGPIPE` ignored while live, serialized and reference-counted under the process-wide signal table lock (which holds the full platform `sigaction` saved on `0 -> 1`).

<div class="ref-item" id="std-sys-WatchedSpawn"><a class="ref-name" href="#std-sys-WatchedSpawn">std.sys.WatchedSpawn</a></div>

```blood sig
pub linear struct std.sys.WatchedSpawn
```

What a child spawned now must not inherit from the open watchers, read under the process-wide signal table lock [`std.sys.WatchedSpawn.hold`](std-sys.html#std-sys-WatchedSpawn-hold) takes and [`std.sys.WatchedSpawn.release`](std-sys.html#std-sys-WatchedSpawn-release) gives back around one `posix_spawn`, so no watcher opens or closes in between; a pipe that sets its own `FD_CLOEXEC` after `pipe()` (Darwin) holds that same lock across the pipe and the flag, so no child starts inside the window where the end would still be inheritable.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-sys-Signal"><a class="ref-name" href="#std-sys-Signal">std.sys.Signal</a></div>

```blood sig
pub enum std.sys.Signal
```

A process signal a program may watch: the interactive three (`SIGINT`, `SIGTERM`, `SIGHUP`), the quit key a shell keeps for a core dump (`SIGQUIT`), and the two application signals (`SIGUSR1`, `SIGUSR2`).

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-sys-WATCHED_SIGNALS"><a class="ref-name" href="#std-sys-WATCHED_SIGNALS">std.sys.WATCHED_SIGNALS</a></div>

```blood sig
pub const std.sys.WATCHED_SIGNALS: [std.sys.Signal; 6]
```

Every watched signal, in mask-bit order: bit `i` of a watcher mask is `WATCHED_SIGNALS[i]`, so `mask_bit`, the number lookup and the `open`/`close` walks all read this one table.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-Signal-from_number"><a class="ref-name" href="#std-sys-Signal-from_number">std.sys.Signal.from_number</a></div>

```blood sig
pub fn std.sys.Signal.from_number(n: i32) -> std.Option<std.sys.Signal>
```

The watched signal the host number `n` names, or `None` for a signal this service does not watch (the same table answers the reverse lookup, so a new signal is one row).

<div class="ref-item" id="std-sys-Signal-mask_bit"><a class="ref-name" href="#std-sys-Signal-mask_bit">std.sys.Signal.mask_bit</a></div>

```blood sig
pub fn std.sys.Signal.mask_bit(s: std.sys.Signal) -> u8
```

`s`'s bit in a watcher mask, as `1u8 << i` for its row in [`std.sys.WATCHED_SIGNALS`](std-sys.html#std-sys-WATCHED_SIGNALS).

<div class="ref-item" id="std-sys-Signal-number"><a class="ref-name" href="#std-sys-Signal-number">std.sys.Signal.number</a></div>

```blood sig
pub fn std.sys.Signal.number(s: std.sys.Signal) -> i32
```

The number the host gives `s`: `SIGINT` 2, `SIGTERM` 15, `SIGHUP` 1, `SIGQUIT` 3, and `SIGUSR1`/`SIGUSR2`, whose numbers differ between Linux and Darwin.

<div class="ref-item" id="std-sys-SignalWatcher-close"><a class="ref-name" href="#std-sys-SignalWatcher-close">std.sys.SignalWatcher.close</a></div>

```blood sig
pub fn std.sys.SignalWatcher.close(move w: std.sys.SignalWatcher) needs { std.sys.Signals } fails { std.sys.IoError }
```

`w`'s service close, so a caller holding the handle writes `w.close()`.

<div class="ref-item" id="std-sys-SigpipeGuard-owned"><a class="ref-name" href="#std-sys-SigpipeGuard-owned">std.sys.SigpipeGuard.owned</a></div>

```blood sig
pub fn std.sys.SigpipeGuard.owned(g: std.sys.SigpipeGuard) -> bool
```

Whether this guard belongs to a `SIG_IGN` installed by `ignore_sigpipe_scoped` (rather than an inherited `SIG_IGN`, a non-native `Process` layer, or a Windows/WASM no-op).

<div class="ref-item" id="std-sys-WatchedSpawn-hold"><a class="ref-name" href="#std-sys-WatchedSpawn-hold">std.sys.WatchedSpawn.hold</a></div>

```blood sig
pub fn std.sys.WatchedSpawn.hold() -> std.sys.WatchedSpawn
```

Locks the signal table and answers what a child spawned before [`std.sys.WatchedSpawn.release`](std-sys.html#std-sys-WatchedSpawn-release) must not inherit from the watchers and [`std.sys.SigpipeGuard`](std-sys.html#std-sys-SigpipeGuard) guards open now: the Darwin watcher dispositions, any owning scoped `SIGPIPE` ignore (Linux and Darwin), and the Linux masks the open watchers installed.

<div class="ref-item" id="std-sys-WatchedSpawn-release"><a class="ref-name" href="#std-sys-WatchedSpawn-release">std.sys.WatchedSpawn.release</a></div>

```blood sig
pub fn std.sys.WatchedSpawn.release(move held: std.sys.WatchedSpawn)
```

Spends `held` and unlocks the signal table [`std.sys.WatchedSpawn.hold`](std-sys.html#std-sys-WatchedSpawn-hold) locked.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for std.sys.Signal</code> <code>std.Show for std.sys.Signal</code></p>


## std/sys/signals/sigpipe.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-ignore_sigpipe_scoped"><a class="ref-name" href="#std-sys-ignore_sigpipe_scoped">std.sys.ignore_sigpipe_scoped</a></div>

```blood sig
pub fn std.sys.ignore_sigpipe_scoped() -> std.sys.SigpipeGuard needs { std.sys.Process } fails { std.os.Errno }
```

Ignores `SIGPIPE` for the lifetime of the returned linear [`std.sys.SigpipeGuard`](std-sys.html#std-sys-SigpipeGuard).

<div class="ref-item" id="std-sys-SigpipeGuard-reraise"><a class="ref-name" href="#std-sys-SigpipeGuard-reraise">std.sys.SigpipeGuard.reraise</a></div>

```blood sig
pub fn std.sys.SigpipeGuard.reraise(move g: std.sys.SigpipeGuard) needs { std.sys.Process }
```

Restores `g` like [`std.sys.SigpipeGuard.restore`](std-sys.html#std-sys-SigpipeGuard-restore), then sends `SIGPIPE` to this process through `std.sys.Process`, ignoring delivery errors; dies only if the restored disposition is the default and the signal is unblocked.

<div class="ref-item" id="std-sys-SigpipeGuard-restore"><a class="ref-name" href="#std-sys-SigpipeGuard-restore">std.sys.SigpipeGuard.restore</a></div>

```blood sig
pub fn std.sys.SigpipeGuard.restore(move g: std.sys.SigpipeGuard) needs { std.sys.Process }
```

Consumes `g`, decrementing the `SIGPIPE` refcount and restoring the full saved `sigaction` on the `1 -> 0` transition when `owned` is true and our `SIG_IGN` is still installed.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for std.WinConsoleSpill</code></p>


## std/sys/signals/test_layer.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="std-sys-Signals-TestControl"><a class="ref-name" href="#std-sys-Signals-TestControl">std.sys.Signals.TestControl</a></div>

```blood sig
pub service std.sys.Signals.TestControl
```

Internal control service for `std.sys.Signals.Test` (no duplicate `std.sys.Signals` ops).

<p class="ref-kind">Layers</p>

<div class="ref-item" id="std-sys-Signals-Test"><a class="ref-name" href="#std-sys-Signals-Test">std.sys.Signals.Test</a></div>

```blood sig
pub layer std.sys.Signals.Test: std.sys.Signals, std.sys.Signals.TestControl
```

A `std.sys.Signals` answered from memory: a test raises signals with `std.sys.Signals.Test.inject` while code under test sees only `std.sys.Signals`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-Signals-Test-inject"><a class="ref-name" href="#std-sys-Signals-Test-inject">std.sys.Signals.Test.inject</a></div>

```blood sig
pub fn std.sys.Signals.Test.inject(sig: std.sys.Signal) needs { std.sys.Signals.TestControl }
```

Raises `sig` for every open watcher watching it on the active `std.sys.Signals.Test`.

<div class="ref-item" id="std-sys-Signals-Test-is_watching"><a class="ref-name" href="#std-sys-Signals-Test-is_watching">std.sys.Signals.Test.is_watching</a></div>

```blood sig
pub fn std.sys.Signals.Test.is_watching(sig: std.sys.Signal) -> bool needs { std.sys.Signals.TestControl }
```

Returns whether any open watcher on the active `std.sys.Signals.Test` watches `sig`.

<div class="ref-item" id="std-sys-Signals-Test-open_count"><a class="ref-name" href="#std-sys-Signals-Test-open_count">std.sys.Signals.Test.open_count</a></div>

```blood sig
pub fn std.sys.Signals.Test.open_count() -> u64 needs { std.sys.Signals.TestControl }
```

Returns how many watchers are still open on the active `std.sys.Signals.Test`.


## std/sys/socket_addr.blood

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-sys-SocketAddr"><a class="ref-name" href="#std-sys-SocketAddr">std.sys.SocketAddr</a></div>

```blood sig
pub enum std.sys.SocketAddr
```

An IPv4 or IPv6 socket address pairing an IP address with a host-byte-order port.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-SocketAddr-family"><a class="ref-name" href="#std-sys-SocketAddr-family">std.sys.SocketAddr.family</a></div>

```blood sig
pub fn std.sys.SocketAddr.family(a: std.sys.SocketAddr) -> std.sys.IpFamily
```

Returns the IP address family of `a`.

<div class="ref-item" id="std-sys-SocketAddr-from_dns"><a class="ref-name" href="#std-sys-SocketAddr-from_dns">std.sys.SocketAddr.from_dns</a></div>

```blood sig
pub fn std.sys.SocketAddr.from_dns(hosts: Vec<str>, port: u16) -> Vec<std.sys.SocketAddr> fails { std.Malformed }
```

Converts a borrowed list of bare IP literals (as returned by `std.sys.Dns.resolve`) into socket addresses sharing `port`, failing with [`std.Malformed`](std-num.html#std-Malformed) on the first invalid entry.

<div class="ref-item" id="std-sys-SocketAddr-from_ip"><a class="ref-name" href="#std-sys-SocketAddr-from_ip">std.sys.SocketAddr.from_ip</a></div>

```blood sig
pub fn std.sys.SocketAddr.from_ip(ip: std.sys.IpAddr, port: u16) -> std.sys.SocketAddr
```

Builds a socket address from `ip` and `port` (with `scope_id == 0` for IPv6).

<div class="ref-item" id="std-sys-SocketAddr-ip"><a class="ref-name" href="#std-sys-SocketAddr-ip">std.sys.SocketAddr.ip</a></div>

```blood sig
pub fn std.sys.SocketAddr.ip(a: std.sys.SocketAddr) -> std.sys.IpAddr
```

Returns the IP address of `a` (dropping any IPv6 `scope_id`).

<div class="ref-item" id="std-sys-SocketAddr-is_v4"><a class="ref-name" href="#std-sys-SocketAddr-is_v4">std.sys.SocketAddr.is_v4</a></div>

```blood sig
pub fn std.sys.SocketAddr.is_v4(a: std.sys.SocketAddr) -> bool
```

Returns `true` when `a` is an IPv4 socket address.

<div class="ref-item" id="std-sys-SocketAddr-is_v6"><a class="ref-name" href="#std-sys-SocketAddr-is_v6">std.sys.SocketAddr.is_v6</a></div>

```blood sig
pub fn std.sys.SocketAddr.is_v6(a: std.sys.SocketAddr) -> bool
```

Returns `true` when `a` is an IPv6 socket address.

<div class="ref-item" id="std-sys-SocketAddr-localhost"><a class="ref-name" href="#std-sys-SocketAddr-localhost">std.sys.SocketAddr.localhost</a></div>

```blood sig
pub fn std.sys.SocketAddr.localhost(port: u16) -> std.sys.SocketAddr
```

Builds the IPv4 loopback socket address `127.0.0.1:<port>`.

<div class="ref-item" id="std-sys-SocketAddr-localhost_v6"><a class="ref-name" href="#std-sys-SocketAddr-localhost_v6">std.sys.SocketAddr.localhost_v6</a></div>

```blood sig
pub fn std.sys.SocketAddr.localhost_v6(port: u16) -> std.sys.SocketAddr
```

Builds the IPv6 loopback socket address `[::1]:<port>`.

<div class="ref-item" id="std-sys-SocketAddr-parse"><a class="ref-name" href="#std-sys-SocketAddr-parse">std.sys.SocketAddr.parse</a></div>

```blood sig
pub fn std.sys.SocketAddr.parse(s: str) -> std.sys.SocketAddr fails { std.Malformed }
```

Parses a strict raw socket address literal (`1.2.3.4:80`, `[::1]:80`, or `[fe80::1%1]:80`).

<div class="ref-item" id="std-sys-SocketAddr-parse_bytes"><a class="ref-name" href="#std-sys-SocketAddr-parse_bytes">std.sys.SocketAddr.parse_bytes</a></div>

```blood sig
pub fn std.sys.SocketAddr.parse_bytes(bs: [u8]) -> std.sys.SocketAddr fails { std.Malformed }
```

Parses a strict raw socket address literal from bytes (`1.2.3.4:80`, `[::1]:80`, or `[fe80::1%1]:80`).

<div class="ref-item" id="std-sys-SocketAddr-parse_ip"><a class="ref-name" href="#std-sys-SocketAddr-parse_ip">std.sys.SocketAddr.parse_ip</a></div>

```blood sig
pub fn std.sys.SocketAddr.parse_ip(ip: str, port: u16) -> std.sys.SocketAddr fails { std.Malformed }
```

Parses one bare IPv4 or IPv6 literal (such as an entry from `std.sys.Dns.resolve`) and pairs it with `port` without performing host I/O.

<div class="ref-item" id="std-sys-SocketAddr-port"><a class="ref-name" href="#std-sys-SocketAddr-port">std.sys.SocketAddr.port</a></div>

```blood sig
pub fn std.sys.SocketAddr.port(a: std.sys.SocketAddr) -> u16
```

Returns the port of `a`.

<div class="ref-item" id="std-sys-SocketAddr-scope_id"><a class="ref-name" href="#std-sys-SocketAddr-scope_id">std.sys.SocketAddr.scope_id</a></div>

```blood sig
pub fn std.sys.SocketAddr.scope_id(a: std.sys.SocketAddr) -> u32
```

Returns the IPv6 `scope_id` of `a`, or `0` for IPv4 addresses.

<div class="ref-item" id="std-sys-SocketAddr-text"><a class="ref-name" href="#std-sys-SocketAddr-text">std.sys.SocketAddr.text</a></div>

```blood sig
pub fn std.sys.SocketAddr.text(a: std.sys.SocketAddr) -> str
```

Formats `a` in canonical text (`1.2.3.4:80`, `[::1]:80`, or `[fe80::1%1]:80`, omitting `%0`).

<div class="ref-item" id="std-sys-SocketAddr-unspecified"><a class="ref-name" href="#std-sys-SocketAddr-unspecified">std.sys.SocketAddr.unspecified</a></div>

```blood sig
pub fn std.sys.SocketAddr.unspecified(port: u16) -> std.sys.SocketAddr
```

Builds the IPv4 unspecified socket address `0.0.0.0:<port>`.

<div class="ref-item" id="std-sys-SocketAddr-unspecified_v6"><a class="ref-name" href="#std-sys-SocketAddr-unspecified_v6">std.sys.SocketAddr.unspecified_v6</a></div>

```blood sig
pub fn std.sys.SocketAddr.unspecified_v6(port: u16) -> std.sys.SocketAddr
```

Builds the IPv6 unspecified socket address `[::]:<port>`.

<div class="ref-item" id="std-sys-SocketAddr-v4"><a class="ref-name" href="#std-sys-SocketAddr-v4">std.sys.SocketAddr.v4</a></div>

```blood sig
pub fn std.sys.SocketAddr.v4(ip: std.sys.Ipv4Addr, port: u16) -> std.sys.SocketAddr
```

Builds an IPv4 socket address.

<div class="ref-item" id="std-sys-SocketAddr-v6"><a class="ref-name" href="#std-sys-SocketAddr-v6">std.sys.SocketAddr.v6</a></div>

```blood sig
pub fn std.sys.SocketAddr.v6(ip: std.sys.Ipv6Addr, port: u16) -> std.sys.SocketAddr
```

Builds an unscoped (`scope_id == 0`) IPv6 socket address.

<div class="ref-item" id="std-sys-SocketAddr-v6_scoped"><a class="ref-name" href="#std-sys-SocketAddr-v6_scoped">std.sys.SocketAddr.v6_scoped</a></div>

```blood sig
pub fn std.sys.SocketAddr.v6_scoped(ip: std.sys.Ipv6Addr, port: u16, scope_id: u32) -> std.sys.SocketAddr
```

Builds an IPv6 socket address with an explicit numeric `scope_id`.

<div class="ref-item" id="std-sys-SocketAddr-with_port"><a class="ref-name" href="#std-sys-SocketAddr-with_port">std.sys.SocketAddr.with_port</a></div>

```blood sig
pub fn std.sys.SocketAddr.with_port(a: std.sys.SocketAddr, port: u16) -> std.sys.SocketAddr
```

Returns a copy of `a` with its port replaced by `port`, preserving `scope_id` on IPv6.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Show for std.sys.SocketAddr</code> <code>std.Eq for std.sys.SocketAddr</code> <code>std.Hash for std.sys.SocketAddr</code> <code>std.Ord for std.sys.SocketAddr</code></p>


## std/sys/swep.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-rt-SwepConfig"><a class="ref-name" href="#std-rt-SwepConfig">std.rt.SwepConfig</a></div>

```blood sig
pub struct SwepConfig
```

Static tuning parameters for `SwepState`.

<div class="ref-item" id="std-rt-SwepState"><a class="ref-name" href="#std-rt-SwepState">std.rt.SwepState</a></div>

```blood sig
pub struct SwepState
```

Pure sliding-window envelope pacer state (not `Copy`; mutate via `mut` borrow).

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-rt-SWEP_CLEAN_EPOCHS_DECAY"><a class="ref-name" href="#std-rt-SWEP_CLEAN_EPOCHS_DECAY">std.rt.SWEP_CLEAN_EPOCHS_DECAY</a></div>

```blood sig
pub const SWEP_CLEAN_EPOCHS_DECAY: u32
```

Consecutive clean epochs required before decaying `eps_ppm` toward `ext_req`.

<div class="ref-item" id="std-rt-SWEP_DEFAULT_BETA_PPM"><a class="ref-name" href="#std-rt-SWEP_DEFAULT_BETA_PPM">std.rt.SWEP_DEFAULT_BETA_PPM</a></div>

```blood sig
pub const SWEP_DEFAULT_BETA_PPM: u64
```

Default burst allowance (`0.5%` of quota).

<div class="ref-item" id="std-rt-SWEP_DEFAULT_EPS_PPM"><a class="ref-name" href="#std-rt-SWEP_DEFAULT_EPS_PPM">std.rt.SWEP_DEFAULT_EPS_PPM</a></div>

```blood sig
pub const SWEP_DEFAULT_EPS_PPM: u64
```

Default headroom reserve (`1.0%` of quota).

<div class="ref-item" id="std-rt-SWEP_DEFAULT_QUANTUM_NS"><a class="ref-name" href="#std-rt-SWEP_DEFAULT_QUANTUM_NS">std.rt.SWEP_DEFAULT_QUANTUM_NS</a></div>

```blood sig
pub const SWEP_DEFAULT_QUANTUM_NS: u64
```

Default scheduling quantum (`100 us`).

<div class="ref-item" id="std-rt-SWEP_EXT_MARGIN_PPM"><a class="ref-name" href="#std-rt-SWEP_EXT_MARGIN_PPM">std.rt.SWEP_EXT_MARGIN_PPM</a></div>

```blood sig
pub const SWEP_EXT_MARGIN_PPM: u64
```

Extra safety margin added on top of measured external co-tenant quota share (`0.5%`).

<div class="ref-item" id="std-rt-SWEP_MAX_EPS_PPM"><a class="ref-name" href="#std-rt-SWEP_MAX_EPS_PPM">std.rt.SWEP_MAX_EPS_PPM</a></div>

```blood sig
pub const SWEP_MAX_EPS_PPM: u64
```

Maximum dynamic reserve (`25.0%` of quota, leaving headroom for co-tenant threads).

<div class="ref-item" id="std-rt-SWEP_MAX_I64"><a class="ref-name" href="#std-rt-SWEP_MAX_I64">std.rt.SWEP_MAX_I64</a></div>

```blood sig
const std.rt.SWEP_MAX_I64: u64
```

Safe ceiling for converting `u64` nanosecond budgets into signed `i64` token balances (`2 * SWEP_MAX_I64 < i64.MAX`, so `room` and `deficit` never overflow or underflow).

<div class="ref-item" id="std-rt-SWEP_MAX_OVERHEAD_PPM"><a class="ref-name" href="#std-rt-SWEP_MAX_OVERHEAD_PPM">std.rt.SWEP_MAX_OVERHEAD_PPM</a></div>

```blood sig
pub const SWEP_MAX_OVERHEAD_PPM: u64
```

Maximum `eps_ppm + beta_ppm` so at least `10%` of quota always remains refilling.

<div class="ref-item" id="std-rt-SWEP_PPM"><a class="ref-name" href="#std-rt-SWEP_PPM">std.rt.SWEP_PPM</a></div>

```blood sig
pub const SWEP_PPM: u64
```

Parts-per-million denominator (`1_000_000` = 100%).

<div class="ref-item" id="std-rt-SWEP_STEP_DOWN_PPM"><a class="ref-name" href="#std-rt-SWEP_STEP_DOWN_PPM">std.rt.SWEP_STEP_DOWN_PPM</a></div>

```blood sig
pub const SWEP_STEP_DOWN_PPM: u64
```

Gradual reserve decay after consecutive clean epochs (`-0.2%`).

<div class="ref-item" id="std-rt-SWEP_STEP_UP_PPM"><a class="ref-name" href="#std-rt-SWEP_STEP_UP_PPM">std.rt.SWEP_STEP_UP_PPM</a></div>

```blood sig
pub const SWEP_STEP_UP_PPM: u64
```

Immediate reserve step-up on any observed throttle event (`+1.0%`).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-rt-divmod_u128"><a class="ref-name" href="#std-rt-divmod_u128">std.rt.divmod_u128</a></div>

```blood sig
pub fn divmod_u128(hi: u64, lo: u64, d: u64) -> (u64, u64)
```

Saturating, zero-on-zero `std.rt` wrapper around [`std.u64.div_rem_wide`](std-bits.html#std-u64-div_rem_wide) shared with `std.sys.telemetry_mul_div`: returns `(0, 0)` when `d == 0` and `(std.u64.MAX, 0)` when `hi >= d`.

<div class="ref-item" id="std-rt-swep_ceil_div"><a class="ref-name" href="#std-rt-swep_ceil_div">std.rt.swep_ceil_div</a></div>

```blood sig
fn std.rt.swep_ceil_div(a: u64, d: u64) -> u64
```

<div class="ref-item" id="std-rt-swep_clamp"><a class="ref-name" href="#std-rt-swep_clamp">std.rt.swep_clamp</a></div>

```blood sig
fn std.rt.swep_clamp(v: u64, lo: u64, hi: u64) -> u64
```

<div class="ref-item" id="std-rt-swep_max"><a class="ref-name" href="#std-rt-swep_max">std.rt.swep_max</a></div>

```blood sig
fn std.rt.swep_max(a: u64, b: u64) -> u64
```

<div class="ref-item" id="std-rt-swep_min"><a class="ref-name" href="#std-rt-swep_min">std.rt.swep_min</a></div>

```blood sig
fn std.rt.swep_min(a: u64, b: u64) -> u64
```

<div class="ref-item" id="std-rt-swep_mul_add_divmod"><a class="ref-name" href="#std-rt-swep_mul_add_divmod">std.rt.swep_mul_add_divmod</a></div>

```blood sig
fn std.rt.swep_mul_add_divmod(a: u64, b: u64, add: u64, d: u64) -> (u64, u64)
```

Exact `(floor((a * b + add) / d), (a * b + add) % d)` for `d > 0` and `add < d`.

<div class="ref-item" id="std-rt-swep_mul_div_ceil"><a class="ref-name" href="#std-rt-swep_mul_div_ceil">std.rt.swep_mul_div_ceil</a></div>

```blood sig
fn std.rt.swep_mul_div_ceil(a: u64, b: u64, d: u64) -> u64
```

<div class="ref-item" id="std-rt-swep_mul_div_floor"><a class="ref-name" href="#std-rt-swep_mul_div_floor">std.rt.swep_mul_div_floor</a></div>

```blood sig
fn std.rt.swep_mul_div_floor(a: u64, b: u64, d: u64) -> u64
```

<div class="ref-item" id="std-rt-swep_recompute_envelope"><a class="ref-name" href="#std-rt-swep_recompute_envelope">std.rt.swep_recompute_envelope</a></div>

```blood sig
fn std.rt.swep_recompute_envelope(mut s: SwepState)
```

Recomputes `burst_ns` and `eff_quota_ns` from `s.eps_ppm` (already clamped to `[floor, hard]`).

<div class="ref-item" id="std-rt-SwepConfig-default"><a class="ref-name" href="#std-rt-SwepConfig-default">std.rt.SwepConfig.default</a></div>

```blood sig
pub fn SwepConfig.default() -> SwepConfig
```

<div class="ref-item" id="std-rt-SwepState-active_cap"><a class="ref-name" href="#std-rt-SwepState-active_cap">std.rt.SwepState.active_cap</a></div>

```blood sig
pub fn SwepState.active_cap(s: SwepState) -> u64
```

Active runnable carrier cap (`max(1, min(affinity, ceil(Q / P)))`).

<div class="ref-item" id="std-rt-SwepState-allow_spin"><a class="ref-name" href="#std-rt-SwepState-allow_spin">std.rt.SwepState.allow_spin</a></div>

```blood sig
pub fn SwepState.allow_spin(mut s: SwepState, now_ns: u64, spin_quantum_ns: u64) -> bool
```

Whether a carrier may execute a bounded spin of `spin_quantum_ns` at `now_ns`.

<div class="ref-item" id="std-rt-SwepState-debit_spin"><a class="ref-name" href="#std-rt-SwepState-debit_spin">std.rt.SwepState.debit_spin</a></div>

```blood sig
pub fn SwepState.debit_spin(mut s: SwepState, now_ns: u64, spin_ns: u64)
```

Unconditionally charges elapsed user-space spin time against the token bucket.

<div class="ref-item" id="std-rt-SwepState-disabled"><a class="ref-name" href="#std-rt-SwepState-disabled">std.rt.SwepState.disabled</a></div>

```blood sig
pub fn SwepState.disabled(affinity_cpus: u64) -> SwepState
```

Constructs an unconstrained (disabled) pacer; `try_debit` always returns `0`.

<div class="ref-item" id="std-rt-SwepState-from_cgroup_us"><a class="ref-name" href="#std-rt-SwepState-from_cgroup_us">std.rt.SwepState.from_cgroup_us</a></div>

```blood sig
pub fn SwepState.from_cgroup_us(quota_us: u64, period_us: u64, affinity_cpus: u64, now_ns: u64, cfg: SwepConfig) -> SwepState
```

Constructs a pacer for cgroup v2 `cpu.max = "$quota_us $period_us"` (microseconds).

<div class="ref-item" id="std-rt-SwepState-is_fractional"><a class="ref-name" href="#std-rt-SwepState-is_fractional">std.rt.SwepState.is_fractional</a></div>

```blood sig
pub fn SwepState.is_fractional(s: SwepState) -> bool
```

Whether `cpu.max` is fractional (`Q % P != 0`), requiring one duty-cycled fractional carrier.

<div class="ref-item" id="std-rt-SwepState-quantum"><a class="ref-name" href="#std-rt-SwepState-quantum">std.rt.SwepState.quantum</a></div>

```blood sig
pub fn SwepState.quantum(s: SwepState) -> u64
```

Effective scheduling quantum enforced by `SwepState.try_debit` in nanoseconds.

<div class="ref-item" id="std-rt-SwepState-refill"><a class="ref-name" href="#std-rt-SwepState-refill">std.rt.SwepState.refill</a></div>

```blood sig
pub fn SwepState.refill(mut s: SwepState, now_ns: u64)
```

Advances the token bucket to `now_ns` with exact modulo-`period_ns` remainder retention.

<div class="ref-item" id="std-rt-SwepState-refill_ppm"><a class="ref-name" href="#std-rt-SwepState-refill_ppm">std.rt.SwepState.refill_ppm</a></div>

```blood sig
pub fn SwepState.refill_ppm(s: SwepState) -> u64
```

Effective target quota utilization in ppm (`floor(eff_quota_ns * 1e6 / quota_ns)`).

<div class="ref-item" id="std-rt-SwepState-trim_reserve"><a class="ref-name" href="#std-rt-SwepState-trim_reserve">std.rt.SwepState.trim_reserve</a></div>

```blood sig
pub fn SwepState.trim_reserve(mut s: SwepState, delta_throttled: u64, ext_cpu_ns: u64, epoch_wall_ns: u64)
```

Slow outer-loop reserve trim called once per `Clotmon` epoch (`230 +- 23 ms`).

<div class="ref-item" id="std-rt-SwepState-try_debit"><a class="ref-name" href="#std-rt-SwepState-try_debit">std.rt.SwepState.try_debit</a></div>

```blood sig
pub fn SwepState.try_debit(mut s: SwepState, now_ns: u64) -> u64
```

Attempts to debit one effective quantum (`s.quantum_ns`) at `now_ns` (serialized caller).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>Eq for SwepConfig</code></p>


## std/sys/telemetry.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="std-sys-HostTelemetry"><a class="ref-name" href="#std-sys-HostTelemetry">std.sys.HostTelemetry</a></div>

```blood sig
pub service std.sys.HostTelemetry default std.sys.HostTelemetry.Live
```

Samples the host.

<p class="ref-kind">Layers</p>

<div class="ref-item" id="std-sys-HostTelemetry-Live"><a class="ref-name" href="#std-sys-HostTelemetry-Live">std.sys.HostTelemetry.Live</a></div>

```blood sig
pub layer std.sys.HostTelemetry.Live: std.sys.HostTelemetry needs { std.os.Libc }
```

The machine's telemetry.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sys-TelemetrySnapshot"><a class="ref-name" href="#std-sys-TelemetrySnapshot">std.sys.TelemetrySnapshot</a></div>

```blood sig
pub struct std.sys.TelemetrySnapshot
```

One reading of the host: CPU entitlement, quota throttling, pressure, steal and process CPU.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-sys-TELEMETRY_CLOCK_PROCESS_CPUTIME_DARWIN"><a class="ref-name" href="#std-sys-TELEMETRY_CLOCK_PROCESS_CPUTIME_DARWIN">std.sys.TELEMETRY_CLOCK_PROCESS_CPUTIME_DARWIN</a></div>

```blood sig
const std.sys.TELEMETRY_CLOCK_PROCESS_CPUTIME_DARWIN: i32
```

<div class="ref-item" id="std-sys-TELEMETRY_CLOCK_PROCESS_CPUTIME_LINUX"><a class="ref-name" href="#std-sys-TELEMETRY_CLOCK_PROCESS_CPUTIME_LINUX">std.sys.TELEMETRY_CLOCK_PROCESS_CPUTIME_LINUX</a></div>

```blood sig
const std.sys.TELEMETRY_CLOCK_PROCESS_CPUTIME_LINUX: i32
```

`CLOCK_PROCESS_CPUTIME_ID`: 2 on Linux, 12 on macOS.

<div class="ref-item" id="std-sys-TELEMETRY_DEFAULT_PERIOD_US"><a class="ref-name" href="#std-sys-TELEMETRY_DEFAULT_PERIOD_US">std.sys.TELEMETRY_DEFAULT_PERIOD_US</a></div>

```blood sig
const std.sys.TELEMETRY_DEFAULT_PERIOD_US: u64
```

The CFS period Linux uses when `cpu.max` names none (100 ms).

<div class="ref-item" id="std-sys-TELEMETRY_MAX_CPUS"><a class="ref-name" href="#std-sys-TELEMETRY_MAX_CPUS">std.sys.TELEMETRY_MAX_CPUS</a></div>

```blood sig
const std.sys.TELEMETRY_MAX_CPUS: u64
```

The widest entitlement in CPUs a snapshot reports: one per scheduler slot.

<div class="ref-item" id="std-sys-TELEMETRY_MEM_PRESSURE_BP"><a class="ref-name" href="#std-sys-TELEMETRY_MEM_PRESSURE_BP">std.sys.TELEMETRY_MEM_PRESSURE_BP</a></div>

```blood sig
const std.sys.TELEMETRY_MEM_PRESSURE_BP: u32
```

`memory.pressure` `some avg10` at or above this (basis points) marks reclaim pressure.

<div class="ref-item" id="std-sys-TELEMETRY_READ_MAX"><a class="ref-name" href="#std-sys-TELEMETRY_READ_MAX">std.sys.TELEMETRY_READ_MAX</a></div>

```blood sig
const std.sys.TELEMETRY_READ_MAX: u64
```

The largest procfs, cgroupfs or PSI file the sampler reads.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-effective_entitlement"><a class="ref-name" href="#std-sys-effective_entitlement">std.sys.effective_entitlement</a></div>

```blood sig
pub fn std.sys.effective_entitlement(snap: std.sys.TelemetrySnapshot) -> (u32, u32)
```

The CPU entitlement in `snap` as `(p_eff_int, c_eff_pm)`: `c_eff_pm` is the fractional entitlement in milli-CPUs (`min(perf or logical CPUs, quota / period)`, so `1.5` CPUs is `1500`), and `p_eff_int = ceil(c_eff)` clamped to `1..=256` and capped by a nonzero `jobserver_ceiling`.

<div class="ref-item" id="std-sys-hard_carrier_cap"><a class="ref-name" href="#std-sys-hard_carrier_cap">std.sys.hard_carrier_cap</a></div>

```blood sig
pub fn std.sys.hard_carrier_cap(logical_cpus: u32, rlimit_nproc: u64, pids_max: u64, pids_current: u64) -> u32
```

The hard ceiling on OS carrier threads: `min(max(256, 16 * cpus), rlimit_nproc / 4, (pids_max - pids_current) / 2, pids_max / 4)`, where `0` limits are unlimited, at least `1` and at most `u32::MAX`.

<div class="ref-item" id="std-sys-parse_cgroup_cpu_max"><a class="ref-name" href="#std-sys-parse_cgroup_cpu_max">std.sys.parse_cgroup_cpu_max</a></div>

```blood sig
pub fn std.sys.parse_cgroup_cpu_max(s: str) -> (u64, u64)
```

Linux cgroup v2 `cpu.max` (`"<quota|max> [period]"`) as `(quota_us, period_us)`, with quota `0` for unlimited.

<div class="ref-item" id="std-sys-parse_cgroup_cpu_stat"><a class="ref-name" href="#std-sys-parse_cgroup_cpu_stat">std.sys.parse_cgroup_cpu_stat</a></div>

```blood sig
pub fn std.sys.parse_cgroup_cpu_stat(s: str) -> (u64, u64)
```

cgroup v2 `cpu.stat` as `(nr_throttled, throttled_usec)`; absent or malformed fields read as `0`.

<div class="ref-item" id="std-sys-parse_cgroup_pids_max"><a class="ref-name" href="#std-sys-parse_cgroup_pids_max">std.sys.parse_cgroup_pids_max</a></div>

```blood sig
pub fn std.sys.parse_cgroup_pids_max(s: str) -> u64
```

cgroup v2 `pids.max` (`"max"` or a count); `0` is unlimited, and malformed input reads as unlimited.

<div class="ref-item" id="std-sys-parse_cgroup_stat_field"><a class="ref-name" href="#std-sys-parse_cgroup_stat_field">std.sys.parse_cgroup_stat_field</a></div>

```blood sig
pub fn std.sys.parse_cgroup_stat_field(s: str, key: str) -> u64
```

The value of `key` in a flat `"<key> <u64>\n"` file such as cgroup v2 `cpu.stat`: the line must hold exactly the key, blanks, and one decimal integer.

<div class="ref-item" id="std-sys-parse_cgroup_u64"><a class="ref-name" href="#std-sys-parse_cgroup_u64">std.sys.parse_cgroup_u64</a></div>

```blood sig
pub fn std.sys.parse_cgroup_u64(s: str) -> u64
```

A single-number cgroup v2 file such as `pids.current`; `max`, malformed and overflowing input read as `0`.

<div class="ref-item" id="std-sys-parse_proc_stat_cpu_totals"><a class="ref-name" href="#std-sys-parse_proc_stat_cpu_totals">std.sys.parse_proc_stat_cpu_totals</a></div>

```blood sig
pub fn std.sys.parse_proc_stat_cpu_totals(s: str) -> (u64, u64)
```

`/proc/stat`'s aggregate `cpu` line as `(total_ticks, steal_ticks)`, where total sums user, nice, system, idle, iowait, irq, softirq and steal (guest time is already inside user and nice).

<div class="ref-item" id="std-sys-parse_psi_some_avg10_bp"><a class="ref-name" href="#std-sys-parse_psi_some_avg10_bp">std.sys.parse_psi_some_avg10_bp</a></div>

```blood sig
pub fn std.sys.parse_psi_some_avg10_bp(s: str) -> u32
```

PSI `some avg10=<pct>` (`cpu.pressure`, `memory.pressure`, `/proc/pressure/*`) in basis points, clamped to `10000`.

<div class="ref-item" id="std-sys-pids_carrier_bound"><a class="ref-name" href="#std-sys-pids_carrier_bound">std.sys.pids_carrier_bound</a></div>

```blood sig
pub fn std.sys.pids_carrier_bound(pids_max: u64, pids_current: u64) -> u64
```

The carriers a cgroup PID budget leaves: `min((pids_max - pids_current) / 2, pids_max / 4)`, at least `1` when `pids_max` is small or the budget is spent, and `u64::MAX` when `pids_max` is `0` (unlimited).

<div class="ref-item" id="std-sys-pool_carrier_limit"><a class="ref-name" href="#std-sys-pool_carrier_limit">std.sys.pool_carrier_limit</a></div>

```blood sig
pub fn std.sys.pool_carrier_limit() -> u64 needs { std.os.Libc }
```

Actual live carrier-slot ceiling (including slot 0) of the initialized `std.tasks.PoolTasks` root pool, starting it on first use.

<div class="ref-item" id="std-sys-steal_permille"><a class="ref-name" href="#std-sys-steal_permille">std.sys.steal_permille</a></div>

```blood sig
pub fn std.sys.steal_permille(prev_total: u64, prev_steal: u64, total: u64, steal: u64) -> u32
```

Steal over the interval between two `/proc/stat` readings, per mille (`0..=1000`).

<div class="ref-item" id="std-sys-telemetry_cgroup_dir"><a class="ref-name" href="#std-sys-telemetry_cgroup_dir">std.sys.telemetry_cgroup_dir</a></div>

```blood sig
fn std.sys.telemetry_cgroup_dir() -> str needs { std.os.Libc }
```

This process's cgroup v2 directory under `/sys/fs/cgroup` (from `/proc/self/cgroup`'s `0::` line), or the root when it is absent or names `..` or NUL.

<div class="ref-item" id="std-sys-telemetry_is_blank"><a class="ref-name" href="#std-sys-telemetry_is_blank">std.sys.telemetry_is_blank</a></div>

```blood sig
fn std.sys.telemetry_is_blank(b: u8) -> bool
```

<div class="ref-item" id="std-sys-telemetry_last_slash"><a class="ref-name" href="#std-sys-telemetry_last_slash">std.sys.telemetry_last_slash</a></div>

```blood sig
fn std.sys.telemetry_last_slash(s: str, end: u64) -> u64
```

The index of the last `/` in `s` before `end`, or `0`.

<div class="ref-item" id="std-sys-telemetry_line_end"><a class="ref-name" href="#std-sys-telemetry_line_end">std.sys.telemetry_line_end</a></div>

```blood sig
fn std.sys.telemetry_line_end(s: str, at: u64) -> u64
```

The index of the `\n` ending the line holding `at`, or `s.len()`.

<div class="ref-item" id="std-sys-telemetry_mul_div"><a class="ref-name" href="#std-sys-telemetry_mul_div">std.sys.telemetry_mul_div</a></div>

```blood sig
pub fn std.sys.telemetry_mul_div(a: u64, b: u64, c: u64) -> u64
```

`floor(a * b / c)` exactly, through a 128-bit product: saturates at `std.u64.MAX` when the quotient does not fit, and `c == 0` reads as `0`.

<div class="ref-item" id="std-sys-telemetry_next_line"><a class="ref-name" href="#std-sys-telemetry_next_line">std.sys.telemetry_next_line</a></div>

```blood sig
fn std.sys.telemetry_next_line(s: str, at: u64) -> u64
```

The index just past the line holding `at` (past its `\n`, or `s.len()`).

<div class="ref-item" id="std-sys-telemetry_prefix_at"><a class="ref-name" href="#std-sys-telemetry_prefix_at">std.sys.telemetry_prefix_at</a></div>

```blood sig
fn std.sys.telemetry_prefix_at(s: str, at: u64, key: str) -> bool
```

Whether `s` holds `key` at `at`, with anything after it.

<div class="ref-item" id="std-sys-telemetry_psi_value_bp"><a class="ref-name" href="#std-sys-telemetry_psi_value_bp">std.sys.telemetry_psi_value_bp</a></div>

```blood sig
fn std.sys.telemetry_psi_value_bp(s: str, at: u64, end: u64) -> u32
```

PSI `avg10=<pct>` at `at` in basis points (clamped to `10000`), or `0` when malformed.

<div class="ref-item" id="std-sys-telemetry_ratio_lt"><a class="ref-name" href="#std-sys-telemetry_ratio_lt">std.sys.telemetry_ratio_lt</a></div>

```blood sig
pub fn std.sys.telemetry_ratio_lt(a: u64, b: u64, c: u64, d: u64) -> bool
```

Whether `a / b < c / d` exactly (by 128-bit cross products), for nonzero `b` and `d`.

<div class="ref-item" id="std-sys-telemetry_read_small"><a class="ref-name" href="#std-sys-telemetry_read_small">std.sys.telemetry_read_small</a></div>

```blood sig
fn std.sys.telemetry_read_small(path: str) -> str needs { std.os.Libc }
```

A small procfs, cgroupfs or PSI file as text (at most `TELEMETRY_READ_MAX` bytes), or `""` when it cannot be opened or read.

<div class="ref-item" id="std-sys-telemetry_rest_blank"><a class="ref-name" href="#std-sys-telemetry_rest_blank">std.sys.telemetry_rest_blank</a></div>

```blood sig
fn std.sys.telemetry_rest_blank(s: str, at: u64) -> bool
```

Whether only ASCII whitespace follows `at`.

<div class="ref-item" id="std-sys-telemetry_sample_host"><a class="ref-name" href="#std-sys-telemetry_sample_host">std.sys.telemetry_sample_host</a></div>

```blood sig
fn std.sys.telemetry_sample_host() -> std.sys.TelemetrySnapshot needs { std.os.Libc }
```

One live reading of this host.

<div class="ref-item" id="std-sys-telemetry_sample_linux"><a class="ref-name" href="#std-sys-telemetry_sample_linux">std.sys.telemetry_sample_linux</a></div>

```blood sig
fn std.sys.telemetry_sample_linux(mut snap: std.sys.TelemetrySnapshot) needs { std.os.Libc }
```

Linux: the tightest `cpu.max` along the cgroup ancestry (by quota / period) and that level's `cpu.stat`, the tightest `pids.max` level with its own `pids.current`, the leaf's PSI, and `/proc/stat` ticks.

<div class="ref-item" id="std-sys-telemetry_scan_u64"><a class="ref-name" href="#std-sys-telemetry_scan_u64">std.sys.telemetry_scan_u64</a></div>

```blood sig
pub fn std.sys.telemetry_scan_u64(s: str, at: u64) -> (u64, u64, bool)
```

The decimal digits at `at`: `(value, end, ok)`.

<div class="ref-item" id="std-sys-telemetry_skip_blank"><a class="ref-name" href="#std-sys-telemetry_skip_blank">std.sys.telemetry_skip_blank</a></div>

```blood sig
fn std.sys.telemetry_skip_blank(s: str, at: u64) -> u64
```

The first index at or after `at` that is not ASCII whitespace.

<div class="ref-item" id="std-sys-telemetry_skip_spaces"><a class="ref-name" href="#std-sys-telemetry_skip_spaces">std.sys.telemetry_skip_spaces</a></div>

```blood sig
fn std.sys.telemetry_skip_spaces(s: str, at: u64) -> u64
```

The first index at or after `at` that is not a space or tab.

<div class="ref-item" id="std-sys-telemetry_sub_sat"><a class="ref-name" href="#std-sys-telemetry_sub_sat">std.sys.telemetry_sub_sat</a></div>

```blood sig
pub fn std.sys.telemetry_sub_sat(a: u64, b: u64) -> u64
```

`a - b`, or `0` when `b > a` (a counter that reset or went backwards).

<div class="ref-item" id="std-sys-telemetry_word_at"><a class="ref-name" href="#std-sys-telemetry_word_at">std.sys.telemetry_word_at</a></div>

```blood sig
fn std.sys.telemetry_word_at(s: str, at: u64, word: str) -> bool
```

Whether `word` sits at `at`, followed by a space, tab, line end or the end of `s`.

<div class="ref-item" id="std-sys-TelemetrySnapshot-set_steal_since"><a class="ref-name" href="#std-sys-TelemetrySnapshot-set_steal_since">std.sys.TelemetrySnapshot.set_steal_since</a></div>

```blood sig
pub fn std.sys.TelemetrySnapshot.set_steal_since(mut cur: std.sys.TelemetrySnapshot, prev: std.sys.TelemetrySnapshot)
```

Sets `cur.cpu_steal_pm` from the `/proc/stat` ticks of `prev` and `cur`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>Eq for std.sys.TelemetrySnapshot</code></p>


## std/sys/timer_heap.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sys-TimerHeap"><a class="ref-name" href="#std-sys-TimerHeap">std.sys.TimerHeap</a></div>

```blood sig
pub struct std.sys.TimerHeap
```

One optional deadline per slot as an indexed 4-ary min-heap ordered by `(due, slot)`.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-sys-TIMER_SLOTS"><a class="ref-name" href="#std-sys-TIMER_SLOTS">std.sys.TIMER_SLOTS</a></div>

```blood sig
pub const std.sys.TIMER_SLOTS: u64
```

How many slots a [`std.sys.TimerHeap`](std-sys.html#std-sys-TimerHeap) can index: slots `0` through `TIMER_SLOTS - 1`.

<div class="ref-item" id="std-sys-TIMER_TOKEN_TAG"><a class="ref-name" href="#std-sys-TIMER_TOKEN_TAG">std.sys.TIMER_TOKEN_TAG</a></div>

```blood sig
pub const std.sys.TIMER_TOKEN_TAG: u64
```

The high word reserved for timer events: [`std.sys.timer_token`](std-sys.html#std-sys-timer_token) is `TIMER_TOKEN_TAG | slot`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-Poll-wait_timers"><a class="ref-name" href="#std-sys-Poll-wait_timers">std.sys.Poll.wait_timers</a></div>

```blood sig
pub fn std.sys.Poll.wait_timers(mut p: std.sys.Poller, mut timers: std.sys.TimerHeap, mut out: Vec<std.sys.PollEvent>, timeout_ns: Option<u64>) -> u64 needs { std.sys.Poll, std.sys.Clock } fails { std.sys.IoError }
```

[`std.sys.Poll`](std-sys.html#std-sys-Poll)'s `wait` bounded by `timers`.

<div class="ref-item" id="std-sys-timer_before"><a class="ref-name" href="#std-sys-timer_before">std.sys.timer_before</a></div>

```blood sig
fn std.sys.timer_before(a: TimerEntry, b: TimerEntry) -> bool
```

Whether `a` fires before `b`: the earlier deadline, then the lower slot.

<div class="ref-item" id="std-sys-timer_sift_down"><a class="ref-name" href="#std-sys-timer_sift_down">std.sys.timer_sift_down</a></div>

```blood sig
fn std.sys.timer_sift_down(mut h: std.sys.TimerHeap, from: u64)
```

Moves the entry at `from` toward the leaves while one of its up to four children fires first.

<div class="ref-item" id="std-sys-timer_sift_up"><a class="ref-name" href="#std-sys-timer_sift_up">std.sys.timer_sift_up</a></div>

```blood sig
fn std.sys.timer_sift_up(mut h: std.sys.TimerHeap, from: u64)
```

Moves the entry at `from` toward the root while it fires before its parent.

<div class="ref-item" id="std-sys-timer_token"><a class="ref-name" href="#std-sys-timer_token">std.sys.timer_token</a></div>

```blood sig
pub fn std.sys.timer_token(slot: u64) -> std.sys.Token requires slot < std.sys.TIMER_SLOTS
```

The token [`std.sys.Poll.wait_timers`](std-sys.html#std-sys-Poll-wait_timers) reports `slot`'s due timer under.

<div class="ref-item" id="std-sys-TimerHeap-due_of"><a class="ref-name" href="#std-sys-TimerHeap-due_of">std.sys.TimerHeap.due_of</a></div>

```blood sig
pub fn std.sys.TimerHeap.due_of(h: std.sys.TimerHeap, slot: u64) -> Option<u64>
```

The deadline `slot` has, or `None`.

<div class="ref-item" id="std-sys-TimerHeap-len"><a class="ref-name" href="#std-sys-TimerHeap-len">std.sys.TimerHeap.len</a></div>

```blood sig
pub fn std.sys.TimerHeap.len(h: std.sys.TimerHeap) -> u64
```

How many slots have a deadline.

<div class="ref-item" id="std-sys-TimerHeap-new"><a class="ref-name" href="#std-sys-TimerHeap-new">std.sys.TimerHeap.new</a></div>

```blood sig
pub fn std.sys.TimerHeap.new() -> std.sys.TimerHeap
```

An empty heap.

<div class="ref-item" id="std-sys-TimerHeap-next"><a class="ref-name" href="#std-sys-TimerHeap-next">std.sys.TimerHeap.next</a></div>

```blood sig
pub fn std.sys.TimerHeap.next(h: std.sys.TimerHeap) -> Option<u64>
```

The earliest deadline, when any slot has one.

<div class="ref-item" id="std-sys-TimerHeap-pop_due"><a class="ref-name" href="#std-sys-TimerHeap-pop_due">std.sys.TimerHeap.pop_due</a></div>

```blood sig
pub fn std.sys.TimerHeap.pop_due(mut h: std.sys.TimerHeap, now: u64) -> Option<u64>
```

Takes the slot with the earliest deadline when that deadline is at or before `now`, cancelling it; `None` when nothing is due.

<div class="ref-item" id="std-sys-TimerHeap-set"><a class="ref-name" href="#std-sys-TimerHeap-set">std.sys.TimerHeap.set</a></div>

```blood sig
pub fn std.sys.TimerHeap.set(mut h: std.sys.TimerHeap, slot: u64, due: Option<u64>) requires slot < std.sys.TIMER_SLOTS
```

Gives `slot` the deadline `due`, moves the one it has, or (`None`) cancels it.

<div class="ref-item" id="std-sys-TimerHeap-take_fired"><a class="ref-name" href="#std-sys-TimerHeap-take_fired">std.sys.TimerHeap.take_fired</a></div>

```blood sig
pub fn std.sys.TimerHeap.take_fired(mut h: std.sys.TimerHeap, slot: u64) -> bool
```

Whether `slot`'s timer event from [`std.sys.Poll.wait_timers`](std-sys.html#std-sys-Poll-wait_timers) is live, consuming it: true once per reported firing, false when nothing fired or the slot was set (cancelled, re-armed, or cancelled to be freed and reused) after the wait reported it.

<div class="ref-item" id="std-sys-Token-timer_slot"><a class="ref-name" href="#std-sys-Token-timer_slot">std.sys.Token.timer_slot</a></div>

```blood sig
pub fn std.sys.Token.timer_slot(t: std.sys.Token) -> Option<u64>
```

Decodes `t`'s bit pattern: the slot when its high word is [`std.sys.TIMER_TOKEN_TAG`](std-sys.html#std-sys-TIMER_TOKEN_TAG)'s, `None` otherwise.


## std/sys/tls_roots.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="std-sys-TlsRoots"><a class="ref-name" href="#std-sys-TlsRoots">std.sys.TlsRoots</a></div>

```blood sig
pub shareable service std.sys.TlsRoots default std.sys.TlsRoots.Live
```

Host TLS trust anchor lookup.

<p class="ref-kind">Layers</p>

<div class="ref-item" id="std-sys-TlsRoots-Live"><a class="ref-name" href="#std-sys-TlsRoots-Live">std.sys.TlsRoots.Live</a></div>

```blood sig
pub layer std.sys.TlsRoots.Live: std.sys.TlsRoots
```

Machine TLS trust roots: Keychain trust settings via the `std`-private `darwin_system_trust_roots` on macOS, CryptoAPI `"ROOT"` store via `std.sys.win_system_trust_roots` on Windows, and on other POSIX hosts the first readable file in `POSIX_TLS_ROOT_PATHS`, falling back to `POSIX_TLS_ROOT_DIRS` (Android system CA directories).

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-sys-RootSource"><a class="ref-name" href="#std-sys-RootSource">std.sys.RootSource</a></div>

```blood sig
pub enum std.sys.RootSource
```

Raw trust roots returned by `std.sys.TlsRoots.system_roots`: either a PEM bundle read from a POSIX system CA file or directory, or canonically ordered DER-encoded X.509 certificates from a native OS trust store (Windows CryptoAPI `"ROOT"` or the macOS Keychain).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for std.sys.RootSource</code></p>


## std/sys/unix.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="std-sys-Unix"><a class="ref-name" href="#std-sys-Unix">std.sys.Unix</a></div>

```blood sig
pub service std.sys.Unix default std.sys.Unix.Live
```

Unix-domain stream sockets named by a filesystem path.

<p class="ref-kind">Layers</p>

<div class="ref-item" id="std-sys-Unix-Live"><a class="ref-name" href="#std-sys-Unix-Live">std.sys.Unix.Live</a></div>

```blood sig
pub layer std.sys.Unix.Live: std.sys.Unix
```

The machine's Unix-domain sockets, through `std.os.Libc`; every call retries `EINTR`.


## std/sys/uring.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sys-Uring"><a class="ref-name" href="#std-sys-Uring">std.sys.Uring</a></div>

```blood sig
pub linear struct std.sys.Uring
```

Owned single-thread Linux `io_uring` instance with a registered provided-buffer ring.

<div class="ref-item" id="std-sys-UringCqe"><a class="ref-name" href="#std-sys-UringCqe">std.sys.UringCqe</a></div>

```blood sig
pub struct std.sys.UringCqe
```

One completion-queue entry returned by [`std.sys.Uring.pop_cqe`](std-sys.html#std-sys-Uring-pop_cqe).

<div class="ref-item" id="std-sys-UringWake"><a class="ref-name" href="#std-sys-UringWake">std.sys.UringWake</a></div>

```blood sig
pub struct std.sys.UringWake
```

Sealed cross-thread Linux `eventfd` wake handle for stopping a sibling `io_uring` worker blocked in [`std.sys.Uring.submit_and_wait`](std-sys.html#std-sys-Uring-submit_and_wait).

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-sys-UringSendPush"><a class="ref-name" href="#std-sys-UringSendPush">std.sys.UringSendPush</a></div>

```blood sig
pub enum std.sys.UringSendPush
```

Outcome of [`std.sys.Uring.push_send`](std-sys.html#std-sys-Uring-push_send).

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-sys-URING_CQE_F_BUFFER"><a class="ref-name" href="#std-sys-URING_CQE_F_BUFFER">std.sys.URING_CQE_F_BUFFER</a></div>

```blood sig
pub const std.sys.URING_CQE_F_BUFFER: u32
```

<div class="ref-item" id="std-sys-URING_CQE_F_MORE"><a class="ref-name" href="#std-sys-URING_CQE_F_MORE">std.sys.URING_CQE_F_MORE</a></div>

```blood sig
pub const std.sys.URING_CQE_F_MORE: u32
```

<div class="ref-item" id="std-sys-URING_PBUF_BYTES"><a class="ref-name" href="#std-sys-URING_PBUF_BYTES">std.sys.URING_PBUF_BYTES</a></div>

```blood sig
pub const std.sys.URING_PBUF_BYTES: u64
```

<div class="ref-item" id="std-sys-URING_USER_DATA_MAX"><a class="ref-name" href="#std-sys-URING_USER_DATA_MAX">std.sys.URING_USER_DATA_MAX</a></div>

```blood sig
pub const std.sys.URING_USER_DATA_MAX: u64
```

Maximum `user_data` value accepted by all `push_*` operations; bits 61..63 are reserved internally for ring-owned `SEND` buffers, `ACCEPT` tracking, `RECV` tracking, the internal cancellation wake poll, and close cancel.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-Uring-close"><a class="ref-name" href="#std-sys-Uring-close">std.sys.Uring.close</a></div>

```blood sig
pub fn std.sys.Uring.close(move u: std.sys.Uring)
```

Cancels and drains all in-flight operations, closes any unclaimed accepted descriptors, closes the `io_uring` descriptor, and releases mapped rings and provided buffers.

<div class="ref-item" id="std-sys-Uring-commit_cq"><a class="ref-name" href="#std-sys-Uring-commit_cq">std.sys.Uring.commit_cq</a></div>

```blood sig
pub fn std.sys.Uring.commit_cq(u: std.sys.Uring)
```

Publishes consumed CQEs back to the kernel after draining the current batch.

<div class="ref-item" id="std-sys-Uring-copy_buf_into"><a class="ref-name" href="#std-sys-Uring-copy_buf_into">std.sys.Uring.copy_buf_into</a></div>

```blood sig
pub fn std.sys.Uring.copy_buf_into(u: std.sys.Uring, bid: u16, len: u32, mut dst: std.bytes.Bytes)
```

Appends `len` bytes from provided buffer `bid` onto `dst` (no-op when `bid >= 128`).

<div class="ref-item" id="std-sys-Uring-open"><a class="ref-name" href="#std-sys-Uring-open">std.sys.Uring.open</a></div>

```blood sig
pub fn std.sys.Uring.open(listener: std.sys.NativeSocketFd) -> std.Option<std.sys.Uring> needs { std.sys.Net }
```

Probes and opens a single-issuer Linux `io_uring` instance with a 128 × 16 KiB provided-buffer ring for a verified host socket `listener` issued by `std.sys.Net.native_fd`.

<div class="ref-item" id="std-sys-Uring-pop_cqe"><a class="ref-name" href="#std-sys-Uring-pop_cqe">std.sys.Uring.pop_cqe</a></div>

```blood sig
pub fn std.sys.Uring.pop_cqe(mut u: std.sys.Uring) -> std.sys.UringCqe
```

<div class="ref-item" id="std-sys-Uring-push_accept"><a class="ref-name" href="#std-sys-Uring-push_accept">std.sys.Uring.push_accept</a></div>

```blood sig
pub fn std.sys.Uring.push_accept(mut u: std.sys.Uring, listen_fd: std.sys.NativeSocketFd, user_data: u64) -> bool needs { std.sys.Net }
```

Queues `IORING_OP_ACCEPT` (`SOCK_NONBLOCK | SOCK_CLOEXEC`).

<div class="ref-item" id="std-sys-Uring-push_cancel_accept"><a class="ref-name" href="#std-sys-Uring-push_cancel_accept">std.sys.Uring.push_cancel_accept</a></div>

```blood sig
pub fn std.sys.Uring.push_cancel_accept(mut u: std.sys.Uring, target_user_data: u64, user_data: u64) -> bool
```

Cancels armed `ACCEPT` operations matching `target_user_data` in O(1).

<div class="ref-item" id="std-sys-Uring-push_cancel_any"><a class="ref-name" href="#std-sys-Uring-push_cancel_any">std.sys.Uring.push_cancel_any</a></div>

```blood sig
pub fn std.sys.Uring.push_cancel_any(mut u: std.sys.Uring, user_data: u64) -> bool
```

Cancels all in-flight operations on this ring (`IORING_ASYNC_CANCEL_ANY | IORING_ASYNC_CANCEL_ALL`).

<div class="ref-item" id="std-sys-Uring-push_cancel_raw"><a class="ref-name" href="#std-sys-Uring-push_cancel_raw">std.sys.Uring.push_cancel_raw</a></div>

```blood sig
pub fn std.sys.Uring.push_cancel_raw(mut u: std.sys.Uring, target_user_data: u64, user_data: u64) -> bool
```

Cancels armed untagged operations (`POLL`, `TIMEOUT`) matching `target_user_data` in O(1).

<div class="ref-item" id="std-sys-Uring-push_cancel_recv"><a class="ref-name" href="#std-sys-Uring-push_cancel_recv">std.sys.Uring.push_cancel_recv</a></div>

```blood sig
pub fn std.sys.Uring.push_cancel_recv(mut u: std.sys.Uring, target_user_data: u64, user_data: u64) -> bool
```

Cancels armed `RECV` operations matching `target_user_data` in O(1).

<div class="ref-item" id="std-sys-Uring-push_cancel_send"><a class="ref-name" href="#std-sys-Uring-push_cancel_send">std.sys.Uring.push_cancel_send</a></div>

```blood sig
pub fn std.sys.Uring.push_cancel_send(mut u: std.sys.Uring, target_user_data: u64, user_data: u64) -> bool
```

Cancels an active ring-owned `SEND` operation with unique caller `target_user_data`.

<div class="ref-item" id="std-sys-Uring-push_poll_mshot"><a class="ref-name" href="#std-sys-Uring-push_poll_mshot">std.sys.Uring.push_poll_mshot</a></div>

```blood sig
pub fn std.sys.Uring.push_poll_mshot(mut u: std.sys.Uring, fd: std.sys.NativeSocketFd, user_data: u64) -> bool needs { std.sys.Net }
```

Queues multishot `IORING_OP_POLL_ADD` (`EPOLLIN | EPOLLRDHUP`).

<div class="ref-item" id="std-sys-Uring-push_poll_wake"><a class="ref-name" href="#std-sys-Uring-push_poll_wake">std.sys.Uring.push_poll_wake</a></div>

```blood sig
pub fn std.sys.Uring.push_poll_wake(mut u: std.sys.Uring, w: std.sys.UringWake, user_data: u64) -> bool
```

Queues one-shot `IORING_OP_POLL_ADD` (`EPOLLIN`) on a sealed [`std.sys.UringWake`](std-sys.html#std-sys-UringWake) handle.

<div class="ref-item" id="std-sys-Uring-push_recv_mshot"><a class="ref-name" href="#std-sys-Uring-push_recv_mshot">std.sys.Uring.push_recv_mshot</a></div>

```blood sig
pub fn std.sys.Uring.push_recv_mshot(mut u: std.sys.Uring, fd: std.sys.NativeSocketFd, user_data: u64) -> bool needs { std.sys.Net }
```

Queues multishot `IORING_OP_RECV` with buffer selection.

<div class="ref-item" id="std-sys-Uring-push_send"><a class="ref-name" href="#std-sys-Uring-push_send">std.sys.Uring.push_send</a></div>

```blood sig
pub fn std.sys.Uring.push_send(mut u: std.sys.Uring, fd: std.sys.NativeSocketFd, move tx: std.bytes.Bytes, from: u64, user_data: u64) -> std.sys.UringSendPush needs { std.sys.Net }
```

Moves `tx` into the ring and queues `IORING_OP_SEND` (`MSG_NOSIGNAL`) over `tx[from..]`.

<div class="ref-item" id="std-sys-Uring-push_timeout"><a class="ref-name" href="#std-sys-Uring-push_timeout">std.sys.Uring.push_timeout</a></div>

```blood sig
pub fn std.sys.Uring.push_timeout(mut u: std.sys.Uring, delay_ns: u64, user_data: u64) -> bool
```

Queues a relative `IORING_OP_TIMEOUT` completing after `delay_ns` or when 1 other completion arrives.

<div class="ref-item" id="std-sys-Uring-recycle_buf"><a class="ref-name" href="#std-sys-Uring-recycle_buf">std.sys.Uring.recycle_buf</a></div>

```blood sig
pub fn std.sys.Uring.recycle_buf(mut u: std.sys.Uring, bid: u16)
```

Returns provided buffer `bid` to the ring (no-op when `bid >= 128`; published on the next `submit_and_wait`).

<div class="ref-item" id="std-sys-Uring-send_inflight"><a class="ref-name" href="#std-sys-Uring-send_inflight">std.sys.Uring.send_inflight</a></div>

```blood sig
pub fn std.sys.Uring.send_inflight(u: std.sys.Uring) -> u32
```

Number of ring-owned `SEND` buffers still awaiting their completion CQE.

<div class="ref-item" id="std-sys-Uring-shutdown_rd"><a class="ref-name" href="#std-sys-Uring-shutdown_rd">std.sys.Uring.shutdown_rd</a></div>

```blood sig
pub fn std.sys.Uring.shutdown_rd(u: std.sys.Uring, fd: std.sys.NativeSocketFd) needs { std.sys.Net }
```

Calls `shutdown(fd, SHUT_RD)` on Linux to stop further reads while letting an in-flight `SEND` finish.

<div class="ref-item" id="std-sys-Uring-shutdown_rdwr"><a class="ref-name" href="#std-sys-Uring-shutdown_rdwr">std.sys.Uring.shutdown_rdwr</a></div>

```blood sig
pub fn std.sys.Uring.shutdown_rdwr(u: std.sys.Uring, fd: std.sys.NativeSocketFd) needs { std.sys.Net }
```

Calls `shutdown(fd, SHUT_RDWR)` on Linux so a server-side close sends FIN and unblocks any armed multishot `RECV` holding a kernel file reference even before `close(fd)` completes.

<div class="ref-item" id="std-sys-Uring-sq_pending_count"><a class="ref-name" href="#std-sys-Uring-sq_pending_count">std.sys.Uring.sq_pending_count</a></div>

```blood sig
pub fn std.sys.Uring.sq_pending_count(u: std.sys.Uring) -> u32
```

<div class="ref-item" id="std-sys-Uring-submit_and_wait"><a class="ref-name" href="#std-sys-Uring-submit_and_wait">std.sys.Uring.submit_and_wait</a></div>

```blood sig
pub fn std.sys.Uring.submit_and_wait(mut u: std.sys.Uring, min_complete: u32) -> i32
```

Publishes all recycled provided buffers and queued SQEs, calls `io_uring_enter` waiting for at least `min_complete` CQEs, and refreshes the cached CQ tail.

<div class="ref-item" id="std-sys-Uring-take_send_buf"><a class="ref-name" href="#std-sys-Uring-take_send_buf">std.sys.Uring.take_send_buf</a></div>

```blood sig
pub fn std.sys.Uring.take_send_buf(mut u: std.sys.Uring) -> std.bytes.Bytes
```

Reclaims the owned `Bytes` buffer from the most recently popped `SEND` CQE (`has_send_buf`).

<div class="ref-item" id="std-sys-Uring-try_close"><a class="ref-name" href="#std-sys-Uring-try_close">std.sys.Uring.try_close</a></div>

```blood sig
pub fn std.sys.Uring.try_close(move u: std.sys.Uring) -> std.Result<(), std.sys.Uring>
```

Discards queued-but-unsubmitted SQEs without submitting them, then attempts bounded cancellation and drain of all submitted `SEND`, `RECV`, and `ACCEPT` ops (closing any unclaimed accepted descriptors).

<div class="ref-item" id="std-sys-Uring-tune_tcp"><a class="ref-name" href="#std-sys-Uring-tune_tcp">std.sys.Uring.tune_tcp</a></div>

```blood sig
pub fn std.sys.Uring.tune_tcp(u: std.sys.Uring, fd: std.sys.NativeSocketFd) needs { std.sys.Net }
```

Applies `TCP_NODELAY` to an accepted TCP descriptor (leaving kernel buffer auto-tuning enabled).

<div class="ref-item" id="std-sys-UringWake-close"><a class="ref-name" href="#std-sys-UringWake-close">std.sys.UringWake.close</a></div>

```blood sig
pub fn std.sys.UringWake.close(move w: std.sys.UringWake)
```

Closes the underlying `eventfd`.

<div class="ref-item" id="std-sys-UringWake-drain"><a class="ref-name" href="#std-sys-UringWake-drain">std.sys.UringWake.drain</a></div>

```blood sig
pub fn std.sys.UringWake.drain(w: std.sys.UringWake)
```

Clears any pending counter on `w` without blocking so a caller can re-arm [`std.sys.Uring.push_poll_wake`](std-sys.html#std-sys-Uring-push_poll_wake) without spinning on a stale level-triggered readiness event.

<div class="ref-item" id="std-sys-UringWake-open"><a class="ref-name" href="#std-sys-UringWake-open">std.sys.UringWake.open</a></div>

```blood sig
pub fn std.sys.UringWake.open(listener: std.sys.NativeSocketFd) -> std.Option<std.sys.UringWake> needs { std.sys.Net }
```

Opens a non-blocking `eventfd(0, EFD_NONBLOCK | EFD_CLOEXEC)` wake handle on Linux for a verified host socket `listener` issued by `std.sys.Net.native_fd`, or returns `Option.None` on non-Linux hosts, under non-native `Net` layers, or on creation failure.

<div class="ref-item" id="std-sys-UringWake-signal"><a class="ref-name" href="#std-sys-UringWake-signal">std.sys.UringWake.signal</a></div>

```blood sig
pub fn std.sys.UringWake.signal(w: std.sys.UringWake)
```

Marks `w` readable (level-triggered; wakes every ring polling `w`).


## std/sys/width_ctl.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-rt-CtlConfig"><a class="ref-name" href="#std-rt-CtlConfig">std.rt.CtlConfig</a></div>

```blood sig
pub struct CtlConfig
```

Tuning for [`std.rt.WidthController`](std-sys.html#std-rt-WidthController).

<div class="ref-item" id="std-rt-CtlDecision"><a class="ref-name" href="#std-rt-CtlDecision">std.rt.CtlDecision</a></div>

```blood sig
pub struct CtlDecision
```

One step's verdict.

<div class="ref-item" id="std-rt-CtlObs"><a class="ref-name" href="#std-rt-CtlObs">std.rt.CtlObs</a></div>

```blood sig
pub struct CtlObs
```

What the scheduler saw during the epoch.

<div class="ref-item" id="std-rt-TasksStats"><a class="ref-name" href="#std-rt-TasksStats">std.rt.TasksStats</a></div>

```blood sig
pub struct TasksStats
```

Scheduler counters, published as `blood.tasks.stats.v1` by [`std.rt.tasks_stats_write_json`](std-sys.html#std-rt-tasks_stats_write_json) and [`std.rt.tasks_stats_emit`](std-sys.html#std-rt-tasks_stats_emit).

<div class="ref-item" id="std-rt-WidthController"><a class="ref-name" href="#std-rt-WidthController">std.rt.WidthController</a></div>

```blood sig
pub struct WidthController
```

The controller's state.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-rt-CtlMode"><a class="ref-name" href="#std-rt-CtlMode">std.rt.CtlMode</a></div>

```blood sig
pub enum CtlMode
```

Whether the controller only recommends (`ObserveOnly`) or also applies its target (`Active`).

<div class="ref-item" id="std-rt-CtlPhase"><a class="ref-name" href="#std-rt-CtlPhase">std.rt.CtlPhase</a></div>

```blood sig
pub enum CtlPhase
```

The controller's phase: holding, probing one extra slot, or cooling down after a shed.

<div class="ref-item" id="std-rt-CtlReason"><a class="ref-name" href="#std-rt-CtlReason">std.rt.CtlReason</a></div>

```blood sig
pub enum CtlReason
```

Why a step decided what it did.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-rt-CTL_CFS_SCALE"><a class="ref-name" href="#std-rt-CTL_CFS_SCALE">std.rt.CTL_CFS_SCALE</a></div>

```blood sig
const std.rt.CTL_CFS_SCALE: u64
```

Microseconds-to-normalized-units multiplier (`1000 * CTL_CFS_UNIT`).

<div class="ref-item" id="std-rt-CTL_CFS_UNIT"><a class="ref-name" href="#std-rt-CTL_CFS_UNIT">std.rt.CTL_CFS_UNIT</a></div>

```blood sig
const std.rt.CTL_CFS_UNIT: u64
```

Normalized CFS fallback unit: one period throttled right at the excess threshold.

<div class="ref-item" id="std-rt-CTL_FALLBACK_PERIOD_US"><a class="ref-name" href="#std-rt-CTL_FALLBACK_PERIOD_US">std.rt.CTL_FALLBACK_PERIOD_US</a></div>

```blood sig
const std.rt.CTL_FALLBACK_PERIOD_US: u64
```

The CFS period used by the wall-time fallback when a snapshot names none (100 ms).

<div class="ref-item" id="std-rt-CTL_PROBE_BACKOFF_MAX"><a class="ref-name" href="#std-rt-CTL_PROBE_BACKOFF_MAX">std.rt.CTL_PROBE_BACKOFF_MAX</a></div>

```blood sig
const std.rt.CTL_PROBE_BACKOFF_MAX: u32
```

Maximum shift applied to `cooldown_epochs` on consecutive rejected probes (`1..=16x`).

<div class="ref-item" id="std-rt-CTL_PROBE_BUSY_PM"><a class="ref-name" href="#std-rt-CTL_PROBE_BUSY_PM">std.rt.CTL_PROBE_BUSY_PM</a></div>

```blood sig
const std.rt.CTL_PROBE_BUSY_PM: u64
```

Per-slot CPU occupancy (per mille) a probe needs: the slots must be busy.

<div class="ref-item" id="std-rt-CTL_SEED_FALLBACK"><a class="ref-name" href="#std-rt-CTL_SEED_FALLBACK">std.rt.CTL_SEED_FALLBACK</a></div>

```blood sig
const std.rt.CTL_SEED_FALLBACK: u64
```

The xorshift seed used when the caller passes `0`.

<div class="ref-item" id="std-rt-CTL_SUSTAIN_EPOCHS"><a class="ref-name" href="#std-rt-CTL_SUSTAIN_EPOCHS">std.rt.CTL_SUSTAIN_EPOCHS</a></div>

```blood sig
const std.rt.CTL_SUSTAIN_EPOCHS: u32
```

Consecutive contended epochs before the target sheds.

<div class="ref-item" id="std-rt-CTL_USED_PM_MAX"><a class="ref-name" href="#std-rt-CTL_USED_PM_MAX">std.rt.CTL_USED_PM_MAX</a></div>

```blood sig
const std.rt.CTL_USED_PM_MAX: u64
```

The largest per-epoch CPU use (milli-CPUs) the controller reasons about; larger deltas (a clock jump or a scripted overflow) saturate here so no product overflows.

<div class="ref-item" id="std-rt-CTL_WAKE_LAG_IDLE_PM"><a class="ref-name" href="#std-rt-CTL_WAKE_LAG_IDLE_PM">std.rt.CTL_WAKE_LAG_IDLE_PM</a></div>

```blood sig
const std.rt.CTL_WAKE_LAG_IDLE_PM: u64
```

Per-slot CPU occupancy (per mille) under which wake lag reads as host contention.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-rt-ctl_applied"><a class="ref-name" href="#std-rt-ctl_applied">std.rt.ctl_applied</a></div>

```blood sig
fn std.rt.ctl_applied(c: WidthController) -> u32
```

The width the scheduler runs under `c`'s mode.

<div class="ref-item" id="std-rt-ctl_cap_slots"><a class="ref-name" href="#std-rt-ctl_cap_slots">std.rt.ctl_cap_slots</a></div>

```blood sig
fn std.rt.ctl_cap_slots(c: WidthController, p: u32) -> u32
```

Clamps an entitlement to `cfg.max_slots` (at least 1).

<div class="ref-item" id="std-rt-ctl_ceil_periods"><a class="ref-name" href="#std-rt-ctl_ceil_periods">std.rt.ctl_ceil_periods</a></div>

```blood sig
fn std.rt.ctl_ceil_periods(dt_ns: u64, period_us: u64) -> u64
```

Most `period_us` CFS boundaries that can cross an unaligned `(t, t + dt_ns]` window.

<div class="ref-item" id="std-rt-ctl_cfs_period_units"><a class="ref-name" href="#std-rt-ctl_cfs_period_units">std.rt.ctl_cfs_period_units</a></div>

```blood sig
fn std.rt.ctl_cfs_period_units(d_thr_us: u64, period_us: u64, running: u64, allow_pm: u64) -> (u64, u64)
```

Lower and upper bounds on `d_thr_us` in normalized `CTL_CFS_UNIT` threshold periods for `running` slots at `allow_pm` (= `excess_pm + 1`, matching integer `rate > excess_pm`).

<div class="ref-item" id="std-rt-ctl_cfs_units_at_least"><a class="ref-name" href="#std-rt-ctl_cfs_units_at_least">std.rt.ctl_cfs_units_at_least</a></div>

```blood sig
fn std.rt.ctl_cfs_units_at_least(units: u64, periods: u64) -> bool
```

Whether `units >= periods * CTL_CFS_UNIT` without overflow.

<div class="ref-item" id="std-rt-ctl_cfs_units_below"><a class="ref-name" href="#std-rt-ctl_cfs_units_below">std.rt.ctl_cfs_units_below</a></div>

```blood sig
fn std.rt.ctl_cfs_units_below(units: u64, periods: u64) -> bool
```

Whether `units < periods * CTL_CFS_UNIT` without overflow (saturated `units` never qualify).

<div class="ref-item" id="std-rt-ctl_clamp_target"><a class="ref-name" href="#std-rt-ctl_clamp_target">std.rt.ctl_clamp_target</a></div>

```blood sig
fn std.rt.ctl_clamp_target(mut c: WidthController, p_eff: u32, pressured: bool)
```

Clamps `c.target` to `p_eff` when an entitlement shrinks below it, recording an active pressure boundary (floored at 2 when clamping to 1, since width 1 forces `par_map`/`par_for` onto their serial path without backlog and would strand mid-utilization recovery once the entitlement returns; an actual sustained shed to 1 still records `pressure_cap = 1`) while keeping pending CFS resolution and probe backoff intact.

<div class="ref-item" id="std-rt-ctl_clear_strikes"><a class="ref-name" href="#std-rt-ctl_clear_strikes">std.rt.ctl_clear_strikes</a></div>

```blood sig
fn std.rt.ctl_clear_strikes(mut c: WidthController)
```

Clears accumulated non-CFS and CFS throttle strike counts and any unconfirmed fallback excess window while preserving `throttle_pending` until a clean CFS period resolves it.

<div class="ref-item" id="std-rt-ctl_counted_expiry_ns"><a class="ref-name" href="#std-rt-ctl_counted_expiry_ns">std.rt.ctl_counted_expiry_ns</a></div>

```blood sig
fn std.rt.ctl_counted_expiry_ns(period_us: u64) -> u64
```

Wall-time expiry (ns) for a pending counted CFS throttle when `nr_periods` stalls: two full CFS periods (saturating at `u64::MAX`), so a live period cannot expire early under jitter.

<div class="ref-item" id="std-rt-ctl_decide"><a class="ref-name" href="#std-rt-ctl_decide">std.rt.ctl_decide</a></div>

```blood sig
fn std.rt.ctl_decide(mut c: WidthController, before: u32, reason: CtlReason) -> CtlDecision
```

Closes a step: draws the next epoch and reports `reason`.

<div class="ref-item" id="std-rt-ctl_floor_cap"><a class="ref-name" href="#std-rt-ctl_floor_cap">std.rt.ctl_floor_cap</a></div>

```blood sig
fn std.rt.ctl_floor_cap(c: WidthController) -> u32
```

Slot ceiling before self-returned leases, used to anchor the half-entitlement floor.

<div class="ref-item" id="std-rt-ctl_floor_periods"><a class="ref-name" href="#std-rt-ctl_floor_periods">std.rt.ctl_floor_periods</a></div>

```blood sig
fn std.rt.ctl_floor_periods(dt_ns: u64, period_us: u64) -> u64
```

Fewest `period_us` CFS boundaries that can cross an unaligned `(t, t + dt_ns]` window.

<div class="ref-item" id="std-rt-ctl_floor_slots"><a class="ref-name" href="#std-rt-ctl_floor_slots">std.rt.ctl_floor_slots</a></div>

```blood sig
fn std.rt.ctl_floor_slots(c_eff_pm: u32, p: u32) -> u32
```

Half the CPU entitlement, capped by half the non-returned lease/slot baseline when lower.

<div class="ref-item" id="std-rt-ctl_mark_recovered"><a class="ref-name" href="#std-rt-ctl_mark_recovered">std.rt.ctl_mark_recovered</a></div>

```blood sig
fn std.rt.ctl_mark_recovered(mut c: WidthController)
```

Records `c.target` as proven clean during recovery, clearing `pressure_from` once reached.

<div class="ref-item" id="std-rt-ctl_max_u64"><a class="ref-name" href="#std-rt-ctl_max_u64">std.rt.ctl_max_u64</a></div>

```blood sig
fn std.rt.ctl_max_u64(a: u64, b: u64) -> u64
```

<div class="ref-item" id="std-rt-ctl_min_u64"><a class="ref-name" href="#std-rt-ctl_min_u64">std.rt.ctl_min_u64</a></div>

```blood sig
fn std.rt.ctl_min_u64(a: u64, b: u64) -> u64
```

<div class="ref-item" id="std-rt-ctl_natural_throttle_pm"><a class="ref-name" href="#std-rt-ctl_natural_throttle_pm">std.rt.ctl_natural_throttle_pm</a></div>

```blood sig
fn std.rt.ctl_natural_throttle_pm(c_eff_pm: u32, target: u32) -> u64
```

The per-slot throttle a fractional quota causes on its own at `target`: `1 - c_eff / target` per mille, or `0` when the entitlement covers every slot.

<div class="ref-item" id="std-rt-ctl_next_epoch"><a class="ref-name" href="#std-rt-ctl_next_epoch">std.rt.ctl_next_epoch</a></div>

```blood sig
fn std.rt.ctl_next_epoch(mut c: WidthController) -> u64
```

The next delay in `[base - jitter, base + jitter]` from xorshift64 state `rng`.

<div class="ref-item" id="std-rt-ctl_period_us"><a class="ref-name" href="#std-rt-ctl_period_us">std.rt.ctl_period_us</a></div>

```blood sig
fn std.rt.ctl_period_us(period_us: u64) -> u64
```

The CFS period in microseconds, defaulting a zero period to 100 ms.

<div class="ref-item" id="std-rt-ctl_reject_cooldown"><a class="ref-name" href="#std-rt-ctl_reject_cooldown">std.rt.ctl_reject_cooldown</a></div>

```blood sig
fn std.rt.ctl_reject_cooldown(mut c: WidthController)
```

Applies exponentially backed-off probe cooldown and counts a consecutive rejected probe.

<div class="ref-item" id="std-rt-ctl_reset_cfs_dirty"><a class="ref-name" href="#std-rt-ctl_reset_cfs_dirty">std.rt.ctl_reset_cfs_dirty</a></div>

```blood sig
fn std.rt.ctl_reset_cfs_dirty(mut c: WidthController)
```

Resets the uncounted CFS excess-accumulation window.

<div class="ref-item" id="std-rt-ctl_reset_cfs_windows"><a class="ref-name" href="#std-rt-ctl_reset_cfs_windows">std.rt.ctl_reset_cfs_windows</a></div>

```blood sig
fn std.rt.ctl_reset_cfs_windows(mut c: WidthController)
```

Resets both uncounted CFS fallback windows.

<div class="ref-item" id="std-rt-ctl_sat_add"><a class="ref-name" href="#std-rt-ctl_sat_add">std.rt.ctl_sat_add</a></div>

```blood sig
fn std.rt.ctl_sat_add(a: u64, b: u64) -> u64
```

<div class="ref-item" id="std-rt-CtlConfig-default"><a class="ref-name" href="#std-rt-CtlConfig-default">std.rt.CtlConfig.default</a></div>

```blood sig
pub fn CtlConfig.default() -> CtlConfig
```

The shipped tuning: observe-only, 230 ms +- 10% epochs.

<div class="ref-item" id="std-rt-WidthController-completed_delta"><a class="ref-name" href="#std-rt-WidthController-completed_delta">std.rt.WidthController.completed_delta</a></div>

```blood sig
pub fn WidthController.completed_delta(c: WidthController) -> u64
```

Tasks completed during the last stepped epoch (telemetry only).

<div class="ref-item" id="std-rt-WidthController-new"><a class="ref-name" href="#std-rt-WidthController-new">std.rt.WidthController.new</a></div>

```blood sig
pub fn WidthController.new(cfg: CtlConfig, seed: u64) -> WidthController
```

A controller with `cfg`, its epoch jitter seeded by `seed` (`0` picks a fixed seed).

<div class="ref-item" id="std-rt-WidthController-step"><a class="ref-name" href="#std-rt-WidthController-step">std.rt.WidthController.step</a></div>

```blood sig
pub fn WidthController.step(mut c: WidthController, snap: std.sys.TelemetrySnapshot, obs: CtlObs) -> CtlDecision
```

Folds one epoch into `c` and answers the width to run next.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>Eq for CtlConfig</code> <code>Eq for CtlDecision</code> <code>Eq for CtlMode</code> <code>Eq for CtlObs</code> <code>Eq for CtlPhase</code> <code>Eq for CtlReason</code> <code>Eq for TasksStats</code> <code>Eq for WidthController</code></p>


## std/sys/win_process/argv_env.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sys-win_build_command_line"><a class="ref-name" href="#std-sys-win_build_command_line">std.sys.win_build_command_line</a></div>

```blood sig
pub fn std.sys.win_build_command_line(program: str, args: Vec<str>) -> str
```

Quotes `program` (`argv[0]`) for `CreateProcessW` and appends every argument in `args` separated by a single space using [`std.sys.win_quote_arg`].

<div class="ref-item" id="std-sys-win_build_env_block"><a class="ref-name" href="#std-sys-win_build_env_block">std.sys.win_build_env_block</a></div>

```blood sig
pub fn std.sys.win_build_env_block(entries: Vec<str>) -> Vec<u16>
```

Builds the UTF-16 `CREATE_UNICODE_ENVIRONMENT` block for `CreateProcessW`: each `"KEY=VALUE"` entry deduplicated and sorted ASCII case-insensitively, NUL-terminated, ending in an extra `0u16` sentinel (`[0u16, 0u16]` when empty).

<div class="ref-item" id="std-sys-win_command_line_for"><a class="ref-name" href="#std-sys-win_command_line_for">std.sys.win_command_line_for</a></div>

```blood sig
pub fn std.sys.win_command_line_for(cmd: std.sys.Command) -> str
```

Builds the full Win32 `CreateProcessW` command line for `cmd`: uses `cmd.raw_win_args` verbatim after the quoted `program` when set (preventing MSVCRT `\"` mangling on `cmd.exe /d /s /c`), otherwise MSVCRT-quotes every entry in `cmd.args`.

<div class="ref-item" id="std-sys-win_error_to_io"><a class="ref-name" href="#std-sys-win_error_to_io">std.sys.win_error_to_io</a></div>

```blood sig
pub fn std.sys.win_error_to_io(code: u32, path: str) -> std.sys.IoError
```

Maps a Win32 error code from `GetLastError()` to `std.sys.IoError`.

<div class="ref-item" id="std-sys-win_exit_code_to_exit"><a class="ref-name" href="#std-sys-win_exit_code_to_exit">std.sys.win_exit_code_to_exit</a></div>

```blood sig
pub fn std.sys.win_exit_code_to_exit(code: u32) -> std.sys.Exit
```

Maps a 32-bit Win32 process exit code (`DWORD` from `GetExitCodeProcess`, read ONLY after waiting on `hProcess`!) to...

<div class="ref-item" id="std-sys-win_is_batch_extension"><a class="ref-name" href="#std-sys-win_is_batch_extension">std.sys.win_is_batch_extension</a></div>

```blood sig
pub fn std.sys.win_is_batch_extension(path: str) -> bool
```

True when `path` names a Windows batch script (`.bat` or `.cmd`, case-insensitive, after stripping trailing ASCII spaces and dots that Windows normalizes away — CVE-2024-24576).

<div class="ref-item" id="std-sys-win_is_native_binary_extension"><a class="ref-name" href="#std-sys-win_is_native_binary_extension">std.sys.win_is_native_binary_extension</a></div>

```blood sig
pub fn std.sys.win_is_native_binary_extension(path: str) -> bool
```

True when `path` ends with a native Win32 executable extension (`.exe` or `.com`, case-insensitive, after stripping trailing ASCII spaces and dots that Windows normalizes away) and carries no NTFS Alternate Data Stream colon.

<div class="ref-item" id="std-sys-win_parse_path_dirs"><a class="ref-name" href="#std-sys-win_parse_path_dirs">std.sys.win_parse_path_dirs</a></div>

```blood sig
pub fn std.sys.win_parse_path_dirs(path_env: str) -> Vec<str>
```

Splits a Windows `PATH` value on unquoted `';'`, stripping `"` quotes and keeping only fully-qualified Windows directory entries (`C:\...`, `\\srv\share`, verbatim/device) to prevent CWD and bare-rooted executable hijacking.

<div class="ref-item" id="std-sys-win_parse_pathext"><a class="ref-name" href="#std-sys-win_parse_pathext">std.sys.win_parse_pathext</a></div>

```blood sig
pub fn std.sys.win_parse_pathext(pathext_env: str) -> Vec<str>
```

Splits a Windows `PATHEXT` value on `';'` using the strict `std.sys.WhichMode.BinaryOnly` allowlist (`.EXE`/`.COM` only, defaulting to `[".EXE", ".COM"]`).

<div class="ref-item" id="std-sys-win_parse_pathext_for"><a class="ref-name" href="#std-sys-win_parse_pathext_for">std.sys.win_parse_pathext_for</a></div>

```blood sig
pub fn std.sys.win_parse_pathext_for(pathext_env: str, mode: std.sys.WhichMode) -> Vec<str>
```

Splits a Windows `PATHEXT` value on `';'` under `mode`: - `WhichMode.BinaryOnly`: strict allowlist keeping ONLY `.exe` / `.com` (case-insensitive, stripping trailing dots/spaces), defaulting to `[".EXE", ".COM"]` when empty.

<div class="ref-item" id="std-sys-win_quote_arg"><a class="ref-name" href="#std-sys-win_quote_arg">std.sys.win_quote_arg</a></div>

```blood sig
pub fn std.sys.win_quote_arg(arg: str) -> str
```

Quotes one command-line argument according to the exact MSVCRT `CommandLineToArgvW` rules: - Empty arguments or arguments containing whitespace (`' '`, `'\t'`, `'\n'`, `'\x0b'`, `'\r'`) or `'"'` are wrapped in double quotes.

<div class="ref-item" id="std-sys-win_sort_env"><a class="ref-name" href="#std-sys-win_sort_env">std.sys.win_sort_env</a></div>

```blood sig
pub fn std.sys.win_sort_env(entries: Vec<str>) -> Vec<str>
```

Deduplicates `entries` by ASCII case-insensitive key name (later entry wins) and returns them sorted ASCII case-insensitively, matching Windows `CREATE_UNICODE_ENVIRONMENT` rules.


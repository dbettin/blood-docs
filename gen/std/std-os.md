---
title: std/os
description: Operating system calls: file descriptors, processes, signals, errno. 526 public items, generated from blood's own signatures and doc comments.
---

Generated with `blood map --sig --docs` from blood 0.0.19. Parameters borrow unless the signature says `mut` or `move`. Look one up offline with `blood show --docs NAME`.

| File | Items |
|---|---|
| [std/os.blood](#std-os-blood) | 53 |
| [std/os/errno_gen.blood](#std-os-errno-gen-blood) | 50 |
| [std/os/errno.blood](#std-os-errno-blood) | 2 |
| [std/os/fd.blood](#std-os-fd-blood) | 38 |
| [std/os/fd/dir.blood](#std-os-fd-dir-blood) | 68 |
| [std/os/fd/dirent.blood](#std-os-fd-dirent-blood) | 17 |
| [std/os/fd/limits.blood](#std-os-fd-limits-blood) | 3 |
| [std/os/fd/paths.blood](#std-os-fd-paths-blood) | 19 |
| [std/os/fd/pin_pool.blood](#std-os-fd-pin-pool-blood) | 10 |
| [std/os/fd/statx.blood](#std-os-fd-statx-blood) | 13 |
| [std/os/ktls.blood](#std-os-ktls-blood) | 21 |
| [std/os/net.blood](#std-os-net-blood) | 86 |
| [std/os/poll.blood](#std-os-poll-blood) | 106 |
| [std/os/unix.blood](#std-os-unix-blood) | 15 |
| [std/os/win_fd_table.blood](#std-os-win-fd-table-blood) | 25 |

## std/os.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="std-os-Argv"><a class="ref-name" href="#std-os-Argv">std.os.Argv</a></div>

```blood sig
pub shareable extern service std.os.Argv
```

The runtime's raw argument table, read one at a time: `get(i)` is the `i`th argument after the program's name, or `None` past the last.

<div class="ref-item" id="std-os-ExitCleanup"><a class="ref-name" href="#std-os-ExitCleanup">std.os.ExitCleanup</a></div>

```blood sig
pub extern service std.os.ExitCleanup
```

One process-exit action (per interpreter run).

<div class="ref-item" id="std-os-Libc"><a class="ref-name" href="#std-os-Libc">std.os.Libc</a></div>

```blood sig
pub shareable extern service std.os.Libc
```

Low-level POSIX calls into `libc`: `[u8]` / `mut [u8]` cross as `(ptr, size_t)`, ``u8`` crosses in place as `(const struct iovec *, int)`, read `str` crosses as a NUL-checked `const char *`, flat structs (`SockAddrIn`, `SockLen`, `SockOpt`, `SockValue`, `PollBatch`) cross by pointer (`mut` ones C writes), `...` marks Darwin/C variadic stack arguments, negative results read `errno` into `std.os.Errno`.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-os-Errno"><a class="ref-name" href="#std-os-Errno">std.os.Errno</a></div>

```blood sig
pub struct std.os.Errno
```

A POSIX `errno` code raised when a fallible `std.os.Libc` function returns a negative value.

<div class="ref-item" id="std-os-Fd"><a class="ref-name" href="#std-os-Fd">std.os.Fd</a></div>

```blood sig
pub linear struct std.os.Fd
```

An owned OS file descriptor.

<div class="ref-item" id="std-os-Kevent64"><a class="ref-name" href="#std-os-Kevent64">std.os.Kevent64</a></div>

```blood sig
pub struct std.os.Kevent64
```

Darwin's `struct kevent64_s` (48 bytes, 8-aligned): one change or event for `kevent64`.

<div class="ref-item" id="std-os-OsNames"><a class="ref-name" href="#std-os-OsNames">std.os.OsNames</a></div>

```blood sig
pub struct std.os.OsNames
```

Executable, test-binary, and dynamic-library filename affixes plus the null device for one target OS.

<div class="ref-item" id="std-os-PollBatch"><a class="ref-name" href="#std-os-PollBatch">std.os.PollBatch</a></div>

```blood sig
pub struct std.os.PollBatch
```

The descriptors one `poll` waits on at once: sixteen `struct pollfd` in a row (128 bytes), `nfds` counting the filled ones at the front.

<div class="ref-item" id="std-os-PollFd"><a class="ref-name" href="#std-os-PollFd">std.os.PollFd</a></div>

```blood sig
pub struct std.os.PollFd
```

One `struct pollfd` (8 bytes): the descriptor, the `POLL*` events wanted and the ones it reported.

<div class="ref-item" id="std-os-SockAddrIn"><a class="ref-name" href="#std-os-SockAddrIn">std.os.SockAddrIn</a></div>

```blood sig
pub struct std.os.SockAddrIn
```

A socket address as C sees it: `struct sockaddr_in` (16 bytes) at the front of a `sockaddr_storage`-sized 128-byte place, so `connect` carries any family's address (`getaddrinfo` writes up to 28 bytes for IPv6) without a second C shape.

<div class="ref-item" id="std-os-SockLen"><a class="ref-name" href="#std-os-SockLen">std.os.SockLen</a></div>

```blood sig
pub struct std.os.SockLen
```

`socklen_t` (4 bytes) passed by pointer: the room `accept` may fill on the way in, the address length it wrote on the way out.

<div class="ref-item" id="std-os-SockOpt"><a class="ref-name" href="#std-os-SockOpt">std.os.SockOpt</a></div>

```blood sig
pub struct std.os.SockOpt
```

An integer socket option value, the 4 bytes `setsockopt` reads through `optval`.

<div class="ref-item" id="std-os-SockValue"><a class="ref-name" href="#std-os-SockValue">std.os.SockValue</a></div>

```blood sig
pub struct std.os.SockValue
```

The buffer a kernel call fills through a pointer: 128 zero bytes, enough for `getsockopt` (`TCP_INFO`, 104 or 112 bytes; an integer option takes the first 4, `std.os.get_option`) and `ioctl`'s request-sized argument (a `struct winsize` is 8, a `termios` 72).

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-os-Attempt"><a class="ref-name" href="#std-os-Attempt">std.os.Attempt</a></div>

```blood sig
pub enum std.os.Attempt<T>
```

What one attempt at a syscall the kernel can interrupt answered: `Done` with the call's value, `Again` when a signal interrupted it before it did anything, or `Err` with the `errno` any other failure left.

<div class="ref-item" id="std-os-Os"><a class="ref-name" href="#std-os-Os">std.os.Os</a></div>

```blood sig
pub enum std.os.Os
```

The operating system this build targets.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-os-DLL_PREFIX"><a class="ref-name" href="#std-os-DLL_PREFIX">std.os.DLL_PREFIX</a></div>

```blood sig
pub const std.os.DLL_PREFIX: str
```

Dynamic library filename prefix for the target OS (`""` on Windows, `"lib"` elsewhere).

<div class="ref-item" id="std-os-DLL_SUFFIX"><a class="ref-name" href="#std-os-DLL_SUFFIX">std.os.DLL_SUFFIX</a></div>

```blood sig
pub const std.os.DLL_SUFFIX: str
```

Dynamic library filename suffix for the target OS (`".dll"` on Windows, `".dylib"` on macOS, `".so"` elsewhere).

<div class="ref-item" id="std-os-EXE_SUFFIX"><a class="ref-name" href="#std-os-EXE_SUFFIX">std.os.EXE_SUFFIX</a></div>

```blood sig
pub const std.os.EXE_SUFFIX: str
```

Executable file suffix for the target OS (`".exe"` on Windows, `""` elsewhere).

<div class="ref-item" id="std-os-NULL_DEVICE"><a class="ref-name" href="#std-os-NULL_DEVICE">std.os.NULL_DEVICE</a></div>

```blood sig
pub const std.os.NULL_DEVICE: str
```

Null device path for the target OS (`"NUL"` on Windows, `"/dev/null"` elsewhere).

<div class="ref-item" id="std-os-TEST_BIN_SUFFIX"><a class="ref-name" href="#std-os-TEST_BIN_SUFFIX">std.os.TEST_BIN_SUFFIX</a></div>

```blood sig
pub const std.os.TEST_BIN_SUFFIX: str
```

Test harness binary suffix for the target OS (`".exe"` on Windows, `".bin"` elsewhere).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-os-arg_bytes"><a class="ref-name" href="#std-os-arg_bytes">std.os.arg_bytes</a></div>

```blood sig
pub fn std.os.arg_bytes(index: u64) -> Option<std.bytes.Bytes> needs { std.sys.Env }
```

Raw OS bytes of the `index`th command-line argument after the program's own name (`argv[index + 1]`), or `None` past the last, without UTF-8 validation on POSIX.

<div class="ref-item" id="std-os-args"><a class="ref-name" href="#std-os-args">std.os.args</a></div>

```blood sig
pub fn std.os.args() -> Vec<str> needs { std.sys.Env }
```

The program's command-line arguments after its own name, in order: `./tool -l "a b"` gives `["-l", "a b"]`, and so does `blood run ns.tool -l "a b"`.

<div class="ref-item" id="std-os-args_bytes"><a class="ref-name" href="#std-os-args_bytes">std.os.args_bytes</a></div>

```blood sig
pub fn std.os.args_bytes() -> Vec<std.bytes.Bytes> needs { std.sys.Env }
```

Raw OS bytes of every command-line argument after the program's own name, in order, without UTF-8 validation on POSIX (UTF-8 bytes decoded from UTF-16 `GetCommandLineW()` on Windows).

<div class="ref-item" id="std-os-argv0_bytes"><a class="ref-name" href="#std-os-argv0_bytes">std.os.argv0_bytes</a></div>

```blood sig
pub fn std.os.argv0_bytes() -> Option<std.bytes.Bytes> needs { std.sys.Env }
```

Raw OS bytes of the program's own name (`argv[0]`), or `None` when the active `std.sys.Env` layer provides no argument table.

<div class="ref-item" id="std-os-close"><a class="ref-name" href="#std-os-close">std.os.close</a></div>

```blood sig
pub fn std.os.close(move fd: std.os.Fd) needs { std.os.Libc } fails { std.os.Errno }
```

<div class="ref-item" id="std-os-cpu_count"><a class="ref-name" href="#std-os-cpu_count">std.os.cpu_count</a></div>

```blood sig
pub fn std.os.cpu_count() -> u64 needs { std.os.Libc }
```

The logical CPUs this process may run on (its affinity mask, else `_SC_NPROCESSORS_ONLN`), at least `1`.

<div class="ref-item" id="std-os-env"><a class="ref-name" href="#std-os-env">std.os.env</a></div>

```blood sig
pub fn std.os.env(name: str) -> str needs { std.sys.Env } fails { NotFound }
```

Reads environment variable `name` as valid UTF-8 text, delegating to the active `std.sys.Env` layer.

<div class="ref-item" id="std-os-env_bytes"><a class="ref-name" href="#std-os-env_bytes">std.os.env_bytes</a></div>

```blood sig
pub fn std.os.env_bytes(name: str) -> Option<std.bytes.Bytes> needs { std.sys.Env }
```

Reads environment variable `name` as an owned copy of its raw OS bytes (without the trailing NUL), delegating to the active `std.sys.Env.var_bytes` layer.

<div class="ref-item" id="std-os-environ_bytes"><a class="ref-name" href="#std-os-environ_bytes">std.os.environ_bytes</a></div>

```blood sig
pub fn std.os.environ_bytes() -> Vec<std.bytes.Bytes> needs { std.sys.Env }
```

Every environment entry as raw `"NAME=value"` bytes, in the order the active `std.sys.Env` layer supplies them, without UTF-8 validation: a parent's `LC_ALL=C` keys and values keep every byte.

<div class="ref-item" id="std-os-eprint"><a class="ref-name" href="#std-os-eprint">std.os.eprint</a></div>

```blood sig
pub fn std.os.eprint(s: str) needs { std.os.Libc } fails { std.os.Errno }
```

Writes all of `s` to standard error.

<div class="ref-item" id="std-os-exit"><a class="ref-name" href="#std-os-exit">std.os.exit</a></div>

```blood sig
pub fn std.os.exit(code: u8) needs { std.os.Libc }
```

Ends the process with exit status `code`, without returning.

<div class="ref-item" id="std-os-ExitCleanup-clear"><a class="ref-name" href="#std-os-ExitCleanup-clear">std.os.ExitCleanup.clear</a></div>

```blood sig
pub fn std.os.ExitCleanup.clear() -> i32 needs { std.os.ExitCleanup }
```

Drops the registered cleanup without writing inverse bytes or changing terminal mode.

<div class="ref-item" id="std-os-ExitCleanup-finish"><a class="ref-name" href="#std-os-ExitCleanup-finish">std.os.ExitCleanup.finish</a></div>

```blood sig
pub fn std.os.ExitCleanup.finish() -> i32 needs { std.os.ExitCleanup }
```

Runs the registered cleanup (restoring cooked mode and inverse bytes) and clears the slot.

<div class="ref-item" id="std-os-ExitCleanup-register"><a class="ref-name" href="#std-os-ExitCleanup-register">std.os.ExitCleanup.register</a></div>

```blood sig
pub fn std.os.ExitCleanup.register(out_fd: i32, bytes: [u8], input_fd: i32, exclusive: i32) -> i32 needs { std.os.ExitCleanup } fails { std.os.Errno }
```

An exclusive guard requires an empty slot and cannot be replaced.

<div class="ref-item" id="std-os-ExitCleanup-step"><a class="ref-name" href="#std-os-ExitCleanup-step">std.os.ExitCleanup.step</a></div>

```blood sig
pub fn std.os.ExitCleanup.step(on: [u8], off: [u8]) -> i32 needs { std.os.ExitCleanup }
```

Prepend `off` to the registered inverse snapshot before writing `on` to the registered output, rolling back only when zero bytes were written.

<div class="ref-item" id="std-os-filter"><a class="ref-name" href="#std-os-filter">std.os.filter</a></div>

```blood sig
pub fn std.os.filter(body: |[u8], mut std.bytes.Bytes| -> ()) needs { std.os.Libc } fails { std.os.Errno }
```

Runs a whole-input CLI filter: reads all of stdin as bytes, calls `body(input, mut out)` once, then writes `out` to stdout in one buffered write.

<div class="ref-item" id="std-os-from_raw"><a class="ref-name" href="#std-os-from_raw">std.os.from_raw</a></div>

```blood sig
pub fn std.os.from_raw(raw: i32) -> std.os.Fd
```

Takes ownership of the open descriptor `raw`, as `std.os.into_raw` gave it up or as C or the parent process handed it over (`0` for standard input).

<div class="ref-item" id="std-os-interrupted"><a class="ref-name" href="#std-os-interrupted">std.os.interrupted</a></div>

```blood sig
pub fn std.os.interrupted<T>(code: i32) -> std.os.Attempt<T>
```

A syscall's `errno` as a retry answer: `EINTR` means the signal arrived before the call did anything, so it runs again, and every other code is the failure the call left.

<div class="ref-item" id="std-os-into_raw"><a class="ref-name" href="#std-os-into_raw">std.os.into_raw</a></div>

```blood sig
pub fn std.os.into_raw(move fd: std.os.Fd) -> i32
```

Gives up ownership of `fd` and returns its descriptor, still open.

<div class="ref-item" id="std-os-linux"><a class="ref-name" href="#std-os-linux">std.os.linux</a></div>

```blood sig
pub fn std.os.linux() -> bool = @intrinsic("target_linux")
```

<div class="ref-item" id="std-os-macos"><a class="ref-name" href="#std-os-macos">std.os.macos</a></div>

```blood sig
pub fn std.os.macos() -> bool
```

Whether this build targets macOS (`std.os.target() is .MacOs`).

<div class="ref-item" id="std-os-os_names"><a class="ref-name" href="#std-os-os_names">std.os.os_names</a></div>

```blood sig
pub fn std.os.os_names(os: std.os.Os) -> std.os.OsNames
```

The one target-specific filename and null-device mapping for `os`.

<div class="ref-item" id="std-os-poll_batch"><a class="ref-name" href="#std-os-poll_batch">std.os.poll_batch</a></div>

```blood sig
pub fn std.os.poll_batch(fd: i32, events: i16) -> std.os.PollBatch
```

A batch whose first descriptor is `fd`, waiting for `events` (`std.os.POLLIN`, `std.os.POLLOUT`): the one-descriptor wait, as `nfds` of 1.

<div class="ref-item" id="std-os-print"><a class="ref-name" href="#std-os-print">std.os.print</a></div>

```blood sig
pub fn std.os.print(s: str) needs { std.os.Libc } fails { std.os.Errno }
```

Writes all of `s` to standard output.

<div class="ref-item" id="std-os-settle"><a class="ref-name" href="#std-os-settle">std.os.settle</a></div>

```blood sig
pub fn std.os.settle<T>(move got: std.os.Attempt<T>) -> Option<T> fails { std.os.Errno }
```

One syscall attempt's answer as a loop step: `Some` with the value when it is done, `None` when a signal interrupted it (`EINTR`, so the loop runs the attempt again), and any other `errno` re-raised as the call's failure.

<div class="ref-item" id="std-os-shell_quote"><a class="ref-name" href="#std-os-shell_quote">std.os.shell_quote</a></div>

```blood sig
pub fn std.os.shell_quote(x: str) -> str
```

`x` quoted for `/bin/sh`: one single-quoted word with every `'` closed, escaped and reopened, so no byte of `x` can end the word or trigger shell expansion.

<div class="ref-item" id="std-os-SockValue-load_u32_le"><a class="ref-name" href="#std-os-SockValue-load_u32_le">std.os.SockValue.load_u32_le</a></div>

```blood sig
pub fn std.os.SockValue.load_u32_le(value: std.os.SockValue, at: u64) -> u32 requires at <= 124u64
```

The little-endian `u32` at byte offset `at` of `value`: the integer a `getsockopt` option or an `ioctl` request answers with.

<div class="ref-item" id="std-os-SockValue-load_u64_le"><a class="ref-name" href="#std-os-SockValue-load_u64_le">std.os.SockValue.load_u64_le</a></div>

```blood sig
pub fn std.os.SockValue.load_u64_le(value: std.os.SockValue, at: u64) -> u64 requires at <= 120u64
```

The little-endian `u64` at byte offset `at` of `value`.

<div class="ref-item" id="std-os-SockValue-put_u32_le"><a class="ref-name" href="#std-os-SockValue-put_u32_le">std.os.SockValue.put_u32_le</a></div>

```blood sig
pub fn std.os.SockValue.put_u32_le(mut value: std.os.SockValue, at: u64, x: u32) requires at <= 124u64
```

Writes little-endian `x` at byte offset `at` of `value`, the layout `std.os.SockValue.load_u32_le` reads and a fake layer answers a `getsockopt`/`ioctl` with.

<div class="ref-item" id="std-os-SockValue-put_u64_le"><a class="ref-name" href="#std-os-SockValue-put_u64_le">std.os.SockValue.put_u64_le</a></div>

```blood sig
pub fn std.os.SockValue.put_u64_le(mut value: std.os.SockValue, at: u64, x: u64) requires at <= 120u64
```

Writes little-endian `x` at byte offset `at` of `value`.

<div class="ref-item" id="std-os-target"><a class="ref-name" href="#std-os-target">std.os.target</a></div>

```blood sig
pub fn std.os.target() -> std.os.Os = @intrinsic("target_os_enum")
```

Which OS this build targets as a typed `std.os.Os`.

<div class="ref-item" id="std-os-target_os"><a class="ref-name" href="#std-os-target_os">std.os.target_os</a></div>

```blood sig
pub fn std.os.target_os() -> u8 = @intrinsic("target_os")
```

Which OS this build targets as a raw tag: `0` Linux, `1` macOS, `2` Windows, `3` WASM.

<div class="ref-item" id="std-os-windows"><a class="ref-name" href="#std-os-windows">std.os.windows</a></div>

```blood sig
pub fn std.os.windows() -> bool
```

Whether this build targets Windows (`std.os.target() is .Windows`).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for std.os.Errno</code> <code>std.Eq for std.os.Os</code> <code>std.Hash for std.os.Os</code> <code>std.Ord for std.os.Os</code> <code>bind.Pack for std.os.Os</code> <code>std.Show for std.os.Errno</code> <code>std.Show for std.os.Os</code></p>


## std/os/errno_gen.blood

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-os-EACCES"><a class="ref-name" href="#std-os-EACCES">std.os.EACCES</a></div>

```blood sig
pub const std.os.EACCES: i32
```

<div class="ref-item" id="std-os-EADDRINUSE"><a class="ref-name" href="#std-os-EADDRINUSE">std.os.EADDRINUSE</a></div>

```blood sig
pub const std.os.EADDRINUSE: i32
```

<div class="ref-item" id="std-os-EADDRNOTAVAIL"><a class="ref-name" href="#std-os-EADDRNOTAVAIL">std.os.EADDRNOTAVAIL</a></div>

```blood sig
pub const std.os.EADDRNOTAVAIL: i32
```

<div class="ref-item" id="std-os-EAFNOSUPPORT"><a class="ref-name" href="#std-os-EAFNOSUPPORT">std.os.EAFNOSUPPORT</a></div>

```blood sig
pub const std.os.EAFNOSUPPORT: i32
```

<div class="ref-item" id="std-os-EAGAIN"><a class="ref-name" href="#std-os-EAGAIN">std.os.EAGAIN</a></div>

```blood sig
pub const std.os.EAGAIN: i32
```

<div class="ref-item" id="std-os-EALREADY"><a class="ref-name" href="#std-os-EALREADY">std.os.EALREADY</a></div>

```blood sig
pub const std.os.EALREADY: i32
```

<div class="ref-item" id="std-os-EBADF"><a class="ref-name" href="#std-os-EBADF">std.os.EBADF</a></div>

```blood sig
pub const std.os.EBADF: i32
```

<div class="ref-item" id="std-os-EBUSY"><a class="ref-name" href="#std-os-EBUSY">std.os.EBUSY</a></div>

```blood sig
pub const std.os.EBUSY: i32
```

<div class="ref-item" id="std-os-ECHILD"><a class="ref-name" href="#std-os-ECHILD">std.os.ECHILD</a></div>

```blood sig
pub const std.os.ECHILD: i32
```

<div class="ref-item" id="std-os-ECONNABORTED"><a class="ref-name" href="#std-os-ECONNABORTED">std.os.ECONNABORTED</a></div>

```blood sig
pub const std.os.ECONNABORTED: i32
```

<div class="ref-item" id="std-os-ECONNREFUSED"><a class="ref-name" href="#std-os-ECONNREFUSED">std.os.ECONNREFUSED</a></div>

```blood sig
pub const std.os.ECONNREFUSED: i32
```

<div class="ref-item" id="std-os-ECONNRESET"><a class="ref-name" href="#std-os-ECONNRESET">std.os.ECONNRESET</a></div>

```blood sig
pub const std.os.ECONNRESET: i32
```

<div class="ref-item" id="std-os-EEXIST"><a class="ref-name" href="#std-os-EEXIST">std.os.EEXIST</a></div>

```blood sig
pub const std.os.EEXIST: i32
```

<div class="ref-item" id="std-os-EFBIG"><a class="ref-name" href="#std-os-EFBIG">std.os.EFBIG</a></div>

```blood sig
pub const std.os.EFBIG: i32
```

<div class="ref-item" id="std-os-EHOSTUNREACH"><a class="ref-name" href="#std-os-EHOSTUNREACH">std.os.EHOSTUNREACH</a></div>

```blood sig
pub const std.os.EHOSTUNREACH: i32
```

<div class="ref-item" id="std-os-EINPROGRESS"><a class="ref-name" href="#std-os-EINPROGRESS">std.os.EINPROGRESS</a></div>

```blood sig
pub const std.os.EINPROGRESS: i32
```

<div class="ref-item" id="std-os-EINTR"><a class="ref-name" href="#std-os-EINTR">std.os.EINTR</a></div>

```blood sig
pub const std.os.EINTR: i32
```

<div class="ref-item" id="std-os-EINVAL"><a class="ref-name" href="#std-os-EINVAL">std.os.EINVAL</a></div>

```blood sig
pub const std.os.EINVAL: i32
```

<div class="ref-item" id="std-os-EIO"><a class="ref-name" href="#std-os-EIO">std.os.EIO</a></div>

```blood sig
pub const std.os.EIO: i32
```

<div class="ref-item" id="std-os-EISCONN"><a class="ref-name" href="#std-os-EISCONN">std.os.EISCONN</a></div>

```blood sig
pub const std.os.EISCONN: i32
```

<div class="ref-item" id="std-os-EISDIR"><a class="ref-name" href="#std-os-EISDIR">std.os.EISDIR</a></div>

```blood sig
pub const std.os.EISDIR: i32
```

<div class="ref-item" id="std-os-ELOOP"><a class="ref-name" href="#std-os-ELOOP">std.os.ELOOP</a></div>

```blood sig
pub const std.os.ELOOP: i32
```

<div class="ref-item" id="std-os-EMFILE"><a class="ref-name" href="#std-os-EMFILE">std.os.EMFILE</a></div>

```blood sig
pub const std.os.EMFILE: i32
```

<div class="ref-item" id="std-os-EMSGSIZE"><a class="ref-name" href="#std-os-EMSGSIZE">std.os.EMSGSIZE</a></div>

```blood sig
pub const std.os.EMSGSIZE: i32
```

<div class="ref-item" id="std-os-ENAMETOOLONG"><a class="ref-name" href="#std-os-ENAMETOOLONG">std.os.ENAMETOOLONG</a></div>

```blood sig
pub const std.os.ENAMETOOLONG: i32
```

<div class="ref-item" id="std-os-ENETUNREACH"><a class="ref-name" href="#std-os-ENETUNREACH">std.os.ENETUNREACH</a></div>

```blood sig
pub const std.os.ENETUNREACH: i32
```

<div class="ref-item" id="std-os-ENFILE"><a class="ref-name" href="#std-os-ENFILE">std.os.ENFILE</a></div>

```blood sig
pub const std.os.ENFILE: i32
```

<div class="ref-item" id="std-os-ENOBUFS"><a class="ref-name" href="#std-os-ENOBUFS">std.os.ENOBUFS</a></div>

```blood sig
pub const std.os.ENOBUFS: i32
```

<div class="ref-item" id="std-os-ENOENT"><a class="ref-name" href="#std-os-ENOENT">std.os.ENOENT</a></div>

```blood sig
pub const std.os.ENOENT: i32
```

<div class="ref-item" id="std-os-ENOMEM"><a class="ref-name" href="#std-os-ENOMEM">std.os.ENOMEM</a></div>

```blood sig
pub const std.os.ENOMEM: i32
```

<div class="ref-item" id="std-os-ENOPROTOOPT"><a class="ref-name" href="#std-os-ENOPROTOOPT">std.os.ENOPROTOOPT</a></div>

```blood sig
pub const std.os.ENOPROTOOPT: i32
```

<div class="ref-item" id="std-os-ENOSPC"><a class="ref-name" href="#std-os-ENOSPC">std.os.ENOSPC</a></div>

```blood sig
pub const std.os.ENOSPC: i32
```

<div class="ref-item" id="std-os-ENOSYS"><a class="ref-name" href="#std-os-ENOSYS">std.os.ENOSYS</a></div>

```blood sig
pub const std.os.ENOSYS: i32
```

<div class="ref-item" id="std-os-ENOTCONN"><a class="ref-name" href="#std-os-ENOTCONN">std.os.ENOTCONN</a></div>

```blood sig
pub const std.os.ENOTCONN: i32
```

<div class="ref-item" id="std-os-ENOTDIR"><a class="ref-name" href="#std-os-ENOTDIR">std.os.ENOTDIR</a></div>

```blood sig
pub const std.os.ENOTDIR: i32
```

<div class="ref-item" id="std-os-ENOTEMPTY"><a class="ref-name" href="#std-os-ENOTEMPTY">std.os.ENOTEMPTY</a></div>

```blood sig
pub const std.os.ENOTEMPTY: i32
```

<div class="ref-item" id="std-os-ENOTSOCK"><a class="ref-name" href="#std-os-ENOTSOCK">std.os.ENOTSOCK</a></div>

```blood sig
pub const std.os.ENOTSOCK: i32
```

<div class="ref-item" id="std-os-ENOTSUP"><a class="ref-name" href="#std-os-ENOTSUP">std.os.ENOTSUP</a></div>

```blood sig
pub const std.os.ENOTSUP: i32
```

<div class="ref-item" id="std-os-ENOTTY"><a class="ref-name" href="#std-os-ENOTTY">std.os.ENOTTY</a></div>

```blood sig
pub const std.os.ENOTTY: i32
```

<div class="ref-item" id="std-os-EPERM"><a class="ref-name" href="#std-os-EPERM">std.os.EPERM</a></div>

```blood sig
pub const std.os.EPERM: i32
```

<div class="ref-item" id="std-os-EPIPE"><a class="ref-name" href="#std-os-EPIPE">std.os.EPIPE</a></div>

```blood sig
pub const std.os.EPIPE: i32
```

<div class="ref-item" id="std-os-EPROTO"><a class="ref-name" href="#std-os-EPROTO">std.os.EPROTO</a></div>

```blood sig
pub const std.os.EPROTO: i32
```

<div class="ref-item" id="std-os-EPROTONOSUPPORT"><a class="ref-name" href="#std-os-EPROTONOSUPPORT">std.os.EPROTONOSUPPORT</a></div>

```blood sig
pub const std.os.EPROTONOSUPPORT: i32
```

<div class="ref-item" id="std-os-EPROTOTYPE"><a class="ref-name" href="#std-os-EPROTOTYPE">std.os.EPROTOTYPE</a></div>

```blood sig
pub const std.os.EPROTOTYPE: i32
```

<div class="ref-item" id="std-os-ERANGE"><a class="ref-name" href="#std-os-ERANGE">std.os.ERANGE</a></div>

```blood sig
pub const std.os.ERANGE: i32
```

<div class="ref-item" id="std-os-EROFS"><a class="ref-name" href="#std-os-EROFS">std.os.EROFS</a></div>

```blood sig
pub const std.os.EROFS: i32
```

<div class="ref-item" id="std-os-ESPIPE"><a class="ref-name" href="#std-os-ESPIPE">std.os.ESPIPE</a></div>

```blood sig
pub const std.os.ESPIPE: i32
```

<div class="ref-item" id="std-os-ESRCH"><a class="ref-name" href="#std-os-ESRCH">std.os.ESRCH</a></div>

```blood sig
pub const std.os.ESRCH: i32
```

<div class="ref-item" id="std-os-ETIMEDOUT"><a class="ref-name" href="#std-os-ETIMEDOUT">std.os.ETIMEDOUT</a></div>

```blood sig
pub const std.os.ETIMEDOUT: i32
```

<div class="ref-item" id="std-os-EXDEV"><a class="ref-name" href="#std-os-EXDEV">std.os.EXDEV</a></div>

```blood sig
pub const std.os.EXDEV: i32
```


## std/os/errno.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-os-Errno-message"><a class="ref-name" href="#std-os-Errno-message">std.os.Errno.message</a></div>

```blood sig
pub fn std.os.Errno.message(e: std.os.Errno) -> str
```

What `strerror` says for `e` on the build target (`No such file or directory`); a code std doesn't name reads as the C library's fallback, `Unknown error: 140` (`Unknown error 140` on Linux).

<div class="ref-item" id="std-os-Errno-name"><a class="ref-name" href="#std-os-Errno-name">std.os.Errno.name</a></div>

```blood sig
pub fn std.os.Errno.name(e: std.os.Errno) -> str
```

The C name of `e`'s code (`ENOENT`), or `""` for a code std doesn't name.


## std/os/fd.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="std-os-FdAtSys"><a class="ref-name" href="#std-os-FdAtSys">std.os.FdAtSys</a></div>

```blood sig
pub shareable extern service std.os.FdAtSys
```

Low-level thread-safe POSIX descriptor and `*at(2)` libc calls (`errno` reads thread-local `__errno_location` on Linux, `__error` on Darwin, `_errno` on Windows).

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-os-BorrowedFd"><a class="ref-name" href="#std-os-BorrowedFd">std.os.BorrowedFd</a></div>

```blood sig
pub struct std.os.BorrowedFd
```

Non-owning borrow of an open OS descriptor (`Fd` or `DirFd`), so non-consuming I/O (`read`, `pread`, `fstat`, `mmap_ro_fd`, `Poll.register_fd` / `modify_fd` / `deregister_fd`) never needs to dismantle a linear descriptor via `into_raw` / `from_raw`.

<div class="ref-item" id="std-os-FileTimes"><a class="ref-name" href="#std-os-FileTimes">std.os.FileTimes</a></div>

```blood sig
pub struct std.os.FileTimes
```

Access and modification timestamps (`const struct timespec times[2]`) for [`std.os.futimens`](std-os.html#std-os-futimens) and [`std.os.utimensat`](std-os.html#std-os-utimensat).

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-os-AT_EACCESS"><a class="ref-name" href="#std-os-AT_EACCESS">std.os.AT_EACCESS</a></div>

```blood sig
pub const std.os.AT_EACCESS: i32
```

`AT_EACCESS` for `faccessat(2)`: test the effective user/group IDs, as `fd` does via `faccess`.

<div class="ref-item" id="std-os-AT_EMPTY_PATH"><a class="ref-name" href="#std-os-AT_EMPTY_PATH">std.os.AT_EMPTY_PATH</a></div>

```blood sig
pub const std.os.AT_EMPTY_PATH: i32
```

`AT_EMPTY_PATH` for Linux `statx(2)` (`0x1000`; `0` on Darwin).

<div class="ref-item" id="std-os-AT_FDCWD"><a class="ref-name" href="#std-os-AT_FDCWD">std.os.AT_FDCWD</a></div>

```blood sig
pub const std.os.AT_FDCWD: i32
```

`AT_FDCWD` for `*at(2)`: `-100` (Linux) or `-2` (Darwin).

<div class="ref-item" id="std-os-AT_REALDEV"><a class="ref-name" href="#std-os-AT_REALDEV">std.os.AT_REALDEV</a></div>

```blood sig
pub const std.os.AT_REALDEV: i32
```

`AT_REALDEV` for Darwin `fstatat(2)` (`0x0200`; `0` on Linux).

<div class="ref-item" id="std-os-AT_REMOVEDIR"><a class="ref-name" href="#std-os-AT_REMOVEDIR">std.os.AT_REMOVEDIR</a></div>

```blood sig
pub const std.os.AT_REMOVEDIR: i32
```

`AT_REMOVEDIR` for `unlinkat(2)`: `0x200` (Linux) or `0x0080` (Darwin).

<div class="ref-item" id="std-os-AT_STATX_DONT_SYNC"><a class="ref-name" href="#std-os-AT_STATX_DONT_SYNC">std.os.AT_STATX_DONT_SYNC</a></div>

```blood sig
pub const std.os.AT_STATX_DONT_SYNC: i32
```

`AT_STATX_DONT_SYNC` for Linux `statx(2)` (`0x4000`; `0` on Darwin).

<div class="ref-item" id="std-os-AT_SYMLINK_NOFOLLOW"><a class="ref-name" href="#std-os-AT_SYMLINK_NOFOLLOW">std.os.AT_SYMLINK_NOFOLLOW</a></div>

```blood sig
pub const std.os.AT_SYMLINK_NOFOLLOW: i32
```

`AT_SYMLINK_NOFOLLOW` for `fstatat(2)` / `statx(2)`: `0x100` (Linux) or `0x0020` (Darwin).

<div class="ref-item" id="std-os-SEEK_CUR"><a class="ref-name" href="#std-os-SEEK_CUR">std.os.SEEK_CUR</a></div>

```blood sig
pub const std.os.SEEK_CUR: i32
```

<div class="ref-item" id="std-os-SEEK_END"><a class="ref-name" href="#std-os-SEEK_END">std.os.SEEK_END</a></div>

```blood sig
pub const std.os.SEEK_END: i32
```

<div class="ref-item" id="std-os-SEEK_SET"><a class="ref-name" href="#std-os-SEEK_SET">std.os.SEEK_SET</a></div>

```blood sig
pub const std.os.SEEK_SET: i32
```

`lseek(2)` `whence` constants (`<unistd.h>`), identical on Linux and Darwin.

<div class="ref-item" id="std-os-UTIME_NOW"><a class="ref-name" href="#std-os-UTIME_NOW">std.os.UTIME_NOW</a></div>

```blood sig
pub const std.os.UTIME_NOW: i64
```

Special `tv_nsec` for [`std.os.futimens`](std-os.html#std-os-futimens) / [`std.os.utimensat`](std-os.html#std-os-utimensat): set to the current time.

<div class="ref-item" id="std-os-UTIME_OMIT"><a class="ref-name" href="#std-os-UTIME_OMIT">std.os.UTIME_OMIT</a></div>

```blood sig
pub const std.os.UTIME_OMIT: i64
```

Special `tv_nsec` for [`std.os.futimens`](std-os.html#std-os-futimens) / [`std.os.utimensat`](std-os.html#std-os-utimensat): leave the slot unchanged.

<div class="ref-item" id="std-os-X_OK"><a class="ref-name" href="#std-os-X_OK">std.os.X_OK</a></div>

```blood sig
pub const std.os.X_OK: i32
```

`X_OK` for `faccessat(2)`: every execute bit that applies to the effective IDs.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-os-borrow_fd_opt"><a class="ref-name" href="#std-os-borrow_fd_opt">std.os.borrow_fd_opt</a></div>

```blood sig
pub fn std.os.borrow_fd_opt(opt: std.Option<std.os.Fd>) -> std.Option<std.os.BorrowedFd> from { opt }
```

Borrows an optional open descriptor without consuming or dismantling it, tying the returned [`std.os.BorrowedFd`](std-os.html#std-os-BorrowedFd)'s borrow origin directly to `opt`.

<div class="ref-item" id="std-os-BorrowedFd-fstat"><a class="ref-name" href="#std-os-BorrowedFd-fstat">std.os.BorrowedFd.fstat</a></div>

```blood sig
pub fn std.os.BorrowedFd.fstat(fd: std.os.BorrowedFd) -> std.sys.CStat needs { std.os.Libc } fails { std.os.Errno }
```

Stats borrowed descriptor `fd` (`fstat(2)`) via `FdAtSys.fstat` (or Win32 `GetFileInformationByHandle`).

<div class="ref-item" id="std-os-BorrowedFd-mmap_ro_fd"><a class="ref-name" href="#std-os-BorrowedFd-mmap_ro_fd">std.os.BorrowedFd.mmap_ro_fd</a></div>

```blood sig
pub fn std.os.BorrowedFd.mmap_ro_fd(fd: std.os.BorrowedFd, len: u64) -> std.ReadMap needs { std.os.Libc } fails { std.os.Errno }
```

Method form of [`std.os.mmap_ro_fd`](std-os.html#std-os-mmap_ro_fd).

<div class="ref-item" id="std-os-BorrowedFd-mmap_ro_fd_at"><a class="ref-name" href="#std-os-BorrowedFd-mmap_ro_fd_at">std.os.BorrowedFd.mmap_ro_fd_at</a></div>

```blood sig
pub fn std.os.BorrowedFd.mmap_ro_fd_at(fd: std.os.BorrowedFd, offset: u64, len: u64) -> std.ReadMap needs { std.os.Libc } fails { std.os.Errno }
```

Method form of [`std.os.mmap_ro_fd_at`](std-os.html#std-os-mmap_ro_fd_at).

<div class="ref-item" id="std-os-BorrowedFd-pread"><a class="ref-name" href="#std-os-BorrowedFd-pread">std.os.BorrowedFd.pread</a></div>

```blood sig
pub fn std.os.BorrowedFd.pread(fd: std.os.BorrowedFd, mut buf: [u8], offset: u64) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Reads once from borrowed descriptor `fd` at `offset` into `buf` (at most `std.os.IO_MAX` bytes) via `FdAtSys.pread`, leaving the file cursor untouched and retrying `EINTR`; `0` is end of file.

<div class="ref-item" id="std-os-BorrowedFd-pwrite"><a class="ref-name" href="#std-os-BorrowedFd-pwrite">std.os.BorrowedFd.pwrite</a></div>

```blood sig
pub fn std.os.BorrowedFd.pwrite(fd: std.os.BorrowedFd, buf: [u8], offset: u64) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Writes once to borrowed descriptor `fd` at `offset` from `buf` (clamped via `std.os.io_end`) via `FdAtSys.pwrite` (or `win_pwrite` on Windows), leaving the file cursor untouched and retrying `EINTR`.

<div class="ref-item" id="std-os-BorrowedFd-pwrite_non_append"><a class="ref-name" href="#std-os-BorrowedFd-pwrite_non_append">std.os.BorrowedFd.pwrite_non_append</a></div>

```blood sig
pub fn std.os.BorrowedFd.pwrite_non_append(fd: std.os.BorrowedFd, buf: [u8], offset: u64) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Writes once to borrowed descriptor `fd` at `offset` from `buf` (clamped via `std.os.io_end`) via `FdAtSys.pwrite` (or `win_pwrite` on Windows), leaving the file cursor untouched and retrying `EINTR`, but **without** probing `fcntl(F_GETFL)`.

<div class="ref-item" id="std-os-BorrowedFd-raw_fd"><a class="ref-name" href="#std-os-BorrowedFd-raw_fd">std.os.BorrowedFd.raw_fd</a></div>

```blood sig
pub fn std.os.BorrowedFd.raw_fd(fd: std.os.BorrowedFd) -> i32
```

The underlying OS descriptor number while the borrowed owner remains open.

<div class="ref-item" id="std-os-BorrowedFd-read"><a class="ref-name" href="#std-os-BorrowedFd-read">std.os.BorrowedFd.read</a></div>

```blood sig
pub fn std.os.BorrowedFd.read(fd: std.os.BorrowedFd, mut buf: [u8]) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Reads once from borrowed descriptor `fd` into `buf` (at most `std.os.IO_MAX` bytes) via `FdAtSys.read`, retrying `EINTR`; `0` is end of file.

<div class="ref-item" id="std-os-Fd-borrow"><a class="ref-name" href="#std-os-Fd-borrow">std.os.Fd.borrow</a></div>

```blood sig
pub fn std.os.Fd.borrow(f: view std.os.Fd) -> std.os.BorrowedFd from { f }
```

Borrows `f` as a non-owning [`std.os.BorrowedFd`](std-os.html#std-os-BorrowedFd) without consuming or dismantling `f`.

<div class="ref-item" id="std-os-Fd-fstat"><a class="ref-name" href="#std-os-Fd-fstat">std.os.Fd.fstat</a></div>

```blood sig
pub fn std.os.Fd.fstat(fd: std.os.Fd) -> std.sys.CStat needs { std.os.Libc } fails { std.os.Errno }
```

Stats open descriptor `fd` (`fstat(2)`) via `FdAtSys.fstat`, retrying `EINTR`.

<div class="ref-item" id="std-os-Fd-lseek"><a class="ref-name" href="#std-os-Fd-lseek">std.os.Fd.lseek</a></div>

```blood sig
pub fn std.os.Fd.lseek(fd: std.os.Fd, offset: i64, whence: i32) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Repositions `fd`'s file offset (`lseek(2)` with `SEEK_SET`/`SEEK_CUR`/`SEEK_END`) via `FdAtSys.lseek`, retrying `EINTR`, returning the resulting byte offset.

<div class="ref-item" id="std-os-Fd-pread"><a class="ref-name" href="#std-os-Fd-pread">std.os.Fd.pread</a></div>

```blood sig
pub fn std.os.Fd.pread(fd: std.os.Fd, mut buf: [u8], offset: u64) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Reads once from `fd` at `offset` into `buf` (at most `std.os.IO_MAX` bytes) via `FdAtSys.pread`, leaving `fd`'s file cursor untouched and retrying `EINTR`; `0` is end of file.

<div class="ref-item" id="std-os-Fd-pwrite"><a class="ref-name" href="#std-os-Fd-pwrite">std.os.Fd.pwrite</a></div>

```blood sig
pub fn std.os.Fd.pwrite(fd: std.os.Fd, buf: [u8], offset: u64) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Writes once to `fd` at `offset` from `buf` (clamped via `std.os.io_end`) via `FdAtSys.pwrite` (or `win_pwrite` on Windows), leaving `fd`'s file cursor untouched and retrying `EINTR`.

<div class="ref-item" id="std-os-Fd-pwrite_non_append"><a class="ref-name" href="#std-os-Fd-pwrite_non_append">std.os.Fd.pwrite_non_append</a></div>

```blood sig
pub fn std.os.Fd.pwrite_non_append(fd: std.os.Fd, buf: [u8], offset: u64) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Method form of [`std.os.BorrowedFd.pwrite_non_append`](std-os.html#std-os-BorrowedFd-pwrite_non_append): writes once at `offset` without the `fcntl(F_GETFL)` probe, leaving `fd`'s cursor untouched.

<div class="ref-item" id="std-os-Fd-read"><a class="ref-name" href="#std-os-Fd-read">std.os.Fd.read</a></div>

```blood sig
pub fn std.os.Fd.read(fd: std.os.Fd, mut buf: [u8]) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Reads once from `fd` into `buf` (at most `std.os.IO_MAX` bytes) via `FdAtSys.read`, retrying `EINTR`; `0` is end of file.

<div class="ref-item" id="std-os-ftruncate"><a class="ref-name" href="#std-os-ftruncate">std.os.ftruncate</a></div>

```blood sig
pub fn std.os.ftruncate(mut fd: std.os.Fd, len: u64) needs { std.os.Libc } fails { std.os.Errno }
```

Cuts or extends the regular file open as `fd` to exactly `len` bytes (`ftruncate(2)`), retrying `EINTR`.

<div class="ref-item" id="std-os-getdents64"><a class="ref-name" href="#std-os-getdents64">std.os.getdents64</a></div>

```blood sig
pub fn std.os.getdents64(fd: i32, mut buf: [u8]) -> i64 needs { std.os.FdAtSys } fails { std.os.Errno }
```

One Linux directory read, including on glibc versions without a `getdents64` wrapper.

<div class="ref-item" id="std-os-mmap_ro_fd"><a class="ref-name" href="#std-os-mmap_ro_fd">std.os.mmap_ro_fd</a></div>

```blood sig
pub fn std.os.mmap_ro_fd(fd: std.os.BorrowedFd, len: u64) -> std.ReadMap needs { std.os.Libc } fails { std.os.Errno }
```

Maps the first `len` bytes of already-open regular-file descriptor `fd` read-only (`PROT_READ | MAP_PRIVATE`) directly over the descriptor, without re-resolving any pathname or `/dev/fd/<N>` link.

<div class="ref-item" id="std-os-mmap_ro_fd_at"><a class="ref-name" href="#std-os-mmap_ro_fd_at">std.os.mmap_ro_fd_at</a></div>

```blood sig
pub fn std.os.mmap_ro_fd_at(fd: std.os.BorrowedFd, offset: u64, len: u64) -> std.ReadMap needs { std.os.Libc } fails { std.os.Errno }
```

Maps `len` bytes of already-open regular-file descriptor `fd` starting at `offset` read-only (`PROT_READ | MAP_PRIVATE`) directly over the descriptor, without re-resolving any pathname or `/dev/fd/<N>` link.

<div class="ref-item" id="std-os-openat"><a class="ref-name" href="#std-os-openat">std.os.openat</a></div>

```blood sig
pub fn std.os.openat(dirfd: std.os.Fd, name: str, flags: i32, mode: u32) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

Opens `name` relative to the open directory descriptor `dirfd` (`openat(2)`), retrying `EINTR` and setting `O_CLOEXEC` unconditionally to match `std.os.open`.

<div class="ref-item" id="std-os-write_stderr"><a class="ref-name" href="#std-os-write_stderr">std.os.write_stderr</a></div>

```blood sig
pub fn std.os.write_stderr(bytes: [u8]) needs { std.os.Libc }
```

Writes `bytes` to stderr (`fd 2`) via thread-safe `FdAtSys.write` (or Win32 `win_write_std` with `WriteConsoleW` support), ignoring secondary errors.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for std.os.BorrowedFd</code> <code>std.Show for std.os.BorrowedFd</code></p>


## std/os/fd/dir.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-os-BorrowedDirFd"><a class="ref-name" href="#std-os-BorrowedDirFd">std.os.BorrowedDirFd</a></div>

```blood sig
pub struct std.os.BorrowedDirFd
```

Non-owning borrow of an open OS directory descriptor (`DirFd`), so non-consuming `*at(2)` operations and directory queries can be shared across scoped `fork` / `PoolTasks` workers without round-tripping raw `i32` descriptors through `DirFd.from_raw` / `DirFd.into_raw`.

<div class="ref-item" id="std-os-DirFd"><a class="ref-name" href="#std-os-DirFd">std.os.DirFd</a></div>

```blood sig
pub linear struct std.os.DirFd
```

An owned OS directory descriptor opened `O_RDONLY | O_DIRECTORY | O_CLOEXEC`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-os-BorrowedDirFd-access_bytes"><a class="ref-name" href="#std-os-BorrowedDirFd-access_bytes">std.os.BorrowedDirFd.access_bytes</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.access_bytes(dir: std.os.BorrowedDirFd, rel: [u8], mode: i32) -> bool needs { std.os.Libc }
```

Whether the current *effective* user/group may access `rel` under `dir` with `mode` (use [`std.os.X_OK`](std-os.html#std-os-X_OK) for `-t x`).

<div class="ref-item" id="std-os-BorrowedDirFd-as_fd"><a class="ref-name" href="#std-os-BorrowedDirFd-as_fd">std.os.BorrowedDirFd.as_fd</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.as_fd(dir: std.os.BorrowedDirFd) -> std.os.BorrowedFd from { dir }
```

Widens `dir` to a non-owning [`std.os.BorrowedFd`](std-os.html#std-os-BorrowedFd), preserving its scoped borrow origin.

<div class="ref-item" id="std-os-BorrowedDirFd-fstatat"><a class="ref-name" href="#std-os-BorrowedDirFd-fstatat">std.os.BorrowedDirFd.fstatat</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.fstatat(dir: std.os.BorrowedDirFd, rel: str, flags: i32) -> std.sys.CStat needs { std.os.Libc } fails { std.os.Errno }
```

Stats `rel` under `dir` (`fstatat(2)`) with `flags` (e.g.

<div class="ref-item" id="std-os-BorrowedDirFd-fstatat_bytes"><a class="ref-name" href="#std-os-BorrowedDirFd-fstatat_bytes">std.os.BorrowedDirFd.fstatat_bytes</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.fstatat_bytes(dir: std.os.BorrowedDirFd, rel: [u8], flags: i32) -> std.sys.CStat needs { std.os.Libc } fails { std.os.Errno }
```

Stats `rel` (raw non-NUL bytes, arbitrary non-UTF-8) under `dir` (`fstatat(2)`).

<div class="ref-item" id="std-os-BorrowedDirFd-fstatat_in"><a class="ref-name" href="#std-os-BorrowedDirFd-fstatat_in">std.os.BorrowedDirFd.fstatat_in</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.fstatat_in(dir: std.os.BorrowedDirFd, buf: std.bytes.Bytes, off: u64, len: u64, mut st: std.sys.CStat, flags: i32) needs { std.os.Libc } fails { std.os.Errno }
```

Zero-copy `fstatat(2)` directly out of NUL-terminated `buf[off..off + len]` into `st`.

<div class="ref-item" id="std-os-BorrowedDirFd-is_linux_kernfs"><a class="ref-name" href="#std-os-BorrowedDirFd-is_linux_kernfs">std.os.BorrowedDirFd.is_linux_kernfs</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.is_linux_kernfs(dir: std.os.BorrowedDirFd) -> bool needs { std.os.Libc }
```

Whether `dir` resides on a Linux virtual kernel pseudo-filesystem (`fstatfs` `f_type`).

<div class="ref-item" id="std-os-BorrowedDirFd-link_at_bytes"><a class="ref-name" href="#std-os-BorrowedDirFd-link_at_bytes">std.os.BorrowedDirFd.link_at_bytes</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.link_at_bytes(old_dir: std.os.BorrowedDirFd, old_rel: [u8], new_dir: std.os.BorrowedDirFd, new_rel: [u8], flags: i32) needs { std.os.Libc } fails { std.os.Errno }
```

Hard-links `old_rel` under `old_dir` to `new_rel` under `new_dir` (`linkat(2)`).

<div class="ref-item" id="std-os-BorrowedDirFd-linux_fs_magic"><a class="ref-name" href="#std-os-BorrowedDirFd-linux_fs_magic">std.os.BorrowedDirFd.linux_fs_magic</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.linux_fs_magic(dir: std.os.BorrowedDirFd) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Queries Linux `fstatfs(2)` `f_type` magic for open directory `dir` (`0` on non-Linux).

<div class="ref-item" id="std-os-BorrowedDirFd-mkdir_at_bytes"><a class="ref-name" href="#std-os-BorrowedDirFd-mkdir_at_bytes">std.os.BorrowedDirFd.mkdir_at_bytes</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.mkdir_at_bytes(dir: std.os.BorrowedDirFd, rel: [u8], mode: u32) needs { std.os.Libc } fails { std.os.Errno }
```

Creates directory `rel` (raw non-NUL bytes, arbitrary non-UTF-8) under `dir` (`mkdirat(2)`).

<div class="ref-item" id="std-os-BorrowedDirFd-open_at_bytes"><a class="ref-name" href="#std-os-BorrowedDirFd-open_at_bytes">std.os.BorrowedDirFd.open_at_bytes</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.open_at_bytes(dir: std.os.BorrowedDirFd, rel: [u8], flags: i32, mode: u32) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

Opens or creates file `rel` (raw non-NUL bytes, arbitrary non-UTF-8) under `dir` (`openat(2)`).

<div class="ref-item" id="std-os-BorrowedDirFd-open_dir_at"><a class="ref-name" href="#std-os-BorrowedDirFd-open_dir_at">std.os.BorrowedDirFd.open_dir_at</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.open_dir_at(dir: std.os.BorrowedDirFd, rel: str) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

Opens subdirectory `rel` relative to `dir` (`openat(2)`) with `O_RDONLY | O_DIRECTORY | O_CLOEXEC`, failing `ENOTDIR` on non-directories and `EINVAL` on embedded NUL bytes.

<div class="ref-item" id="std-os-BorrowedDirFd-open_dir_at_bytes"><a class="ref-name" href="#std-os-BorrowedDirFd-open_dir_at_bytes">std.os.BorrowedDirFd.open_dir_at_bytes</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.open_dir_at_bytes(dir: std.os.BorrowedDirFd, rel: [u8]) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

Opens subdirectory `rel` (raw non-NUL bytes, arbitrary non-UTF-8) under `dir` with `O_RDONLY | O_DIRECTORY | O_CLOEXEC`.

<div class="ref-item" id="std-os-BorrowedDirFd-open_dir_at_in"><a class="ref-name" href="#std-os-BorrowedDirFd-open_dir_at_in">std.os.BorrowedDirFd.open_dir_at_in</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.open_dir_at_in(dir: std.os.BorrowedDirFd, buf: std.bytes.Bytes, off: u64, len: u64) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

<div class="ref-item" id="std-os-BorrowedDirFd-open_dir_at_nofollow"><a class="ref-name" href="#std-os-BorrowedDirFd-open_dir_at_nofollow">std.os.BorrowedDirFd.open_dir_at_nofollow</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.open_dir_at_nofollow(dir: std.os.BorrowedDirFd, rel: str) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

Opens subdirectory `rel` under `dir` (`openat(2)`) with `O_NOFOLLOW | O_DIRECTORY | O_CLOEXEC`.

<div class="ref-item" id="std-os-BorrowedDirFd-open_dir_at_nofollow_bytes"><a class="ref-name" href="#std-os-BorrowedDirFd-open_dir_at_nofollow_bytes">std.os.BorrowedDirFd.open_dir_at_nofollow_bytes</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.open_dir_at_nofollow_bytes(dir: std.os.BorrowedDirFd, rel: [u8]) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

Opens subdirectory `rel` (raw non-NUL bytes, arbitrary non-UTF-8) under `dir` with `O_RDONLY | O_DIRECTORY | O_NOFOLLOW | O_CLOEXEC`.

<div class="ref-item" id="std-os-BorrowedDirFd-open_dir_at_nofollow_in"><a class="ref-name" href="#std-os-BorrowedDirFd-open_dir_at_nofollow_in">std.os.BorrowedDirFd.open_dir_at_nofollow_in</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.open_dir_at_nofollow_in(dir: std.os.BorrowedDirFd, buf: std.bytes.Bytes, off: u64, len: u64) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

Zero-copy `openat(2)` (`O_NOFOLLOW | O_DIRECTORY | O_CLOEXEC`) directly out of NUL-terminated `buf[off..off + len]` (`buf[off + len] == 0u8`), supporting arbitrary non-UTF-8 names.

<div class="ref-item" id="std-os-BorrowedDirFd-open_file_at"><a class="ref-name" href="#std-os-BorrowedDirFd-open_file_at">std.os.BorrowedDirFd.open_file_at</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.open_file_at(dir: std.os.BorrowedDirFd, rel: str) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

Opens file `rel` relative to `dir` (`openat(2)`) with `O_RDONLY | O_CLOEXEC`, failing `EINVAL` on embedded NUL bytes.

<div class="ref-item" id="std-os-BorrowedDirFd-open_file_at_in"><a class="ref-name" href="#std-os-BorrowedDirFd-open_file_at_in">std.os.BorrowedDirFd.open_file_at_in</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.open_file_at_in(dir: std.os.BorrowedDirFd, buf: std.bytes.Bytes, off: u64, len: u64) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

Zero-copy `openat(2)` (`O_RDONLY | O_CLOEXEC`) directly out of NUL-terminated `buf[off..off + len]`.

<div class="ref-item" id="std-os-BorrowedDirFd-raw_fd"><a class="ref-name" href="#std-os-BorrowedDirFd-raw_fd">std.os.BorrowedDirFd.raw_fd</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.raw_fd(dir: std.os.BorrowedDirFd) -> i32
```

The underlying OS descriptor number while the borrowed `DirFd` owner remains open.

<div class="ref-item" id="std-os-BorrowedDirFd-rename_at_bytes"><a class="ref-name" href="#std-os-BorrowedDirFd-rename_at_bytes">std.os.BorrowedDirFd.rename_at_bytes</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.rename_at_bytes(old_dir: std.os.BorrowedDirFd, old_rel: [u8], new_dir: std.os.BorrowedDirFd, new_rel: [u8]) needs { std.os.Libc } fails { std.os.Errno }
```

Atomically renames `old_rel` under `old_dir` to `new_rel` under `new_dir` (`renameat(2)`).

<div class="ref-item" id="std-os-BorrowedDirFd-statx_in"><a class="ref-name" href="#std-os-BorrowedDirFd-statx_in">std.os.BorrowedDirFd.statx_in</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.statx_in(dir: std.os.BorrowedDirFd, buf: std.bytes.Bytes, off: u64, len: u64, flags: i32, mask: u32, mut stx: std.os.StatxBuf) needs { std.os.Libc } fails { std.os.Errno }
```

Zero-copy Linux `statx(2)` directly out of NUL-terminated `buf[off..off + len]` into `stx`.

<div class="ref-item" id="std-os-BorrowedDirFd-statx_self"><a class="ref-name" href="#std-os-BorrowedDirFd-statx_self">std.os.BorrowedDirFd.statx_self</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.statx_self(dir: std.os.BorrowedDirFd, mask: u32, mut stx: std.os.StatxBuf) needs { std.os.Libc } fails { std.os.Errno }
```

Linux `statx(2)` on open directory `dir` itself (`AT_EMPTY_PATH | AT_STATX_DONT_SYNC`).

<div class="ref-item" id="std-os-BorrowedDirFd-sync"><a class="ref-name" href="#std-os-BorrowedDirFd-sync">std.os.BorrowedDirFd.sync</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.sync(dir: std.os.BorrowedDirFd) needs { std.os.Libc } fails { std.os.Errno }
```

Flushes an open directory with the same full-sync and unsupported-filesystem rules as `std.os.sync_dir`, but without reopening its path.

<div class="ref-item" id="std-os-BorrowedDirFd-unlink_at"><a class="ref-name" href="#std-os-BorrowedDirFd-unlink_at">std.os.BorrowedDirFd.unlink_at</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.unlink_at(dir: std.os.BorrowedDirFd, rel: str, flags: i32) needs { std.os.Libc } fails { std.os.Errno }
```

Unlinks `rel` under `dir` (`unlinkat(2)`), retrying `EINTR`; never follows symlinks.

<div class="ref-item" id="std-os-BorrowedDirFd-unlink_at_bytes"><a class="ref-name" href="#std-os-BorrowedDirFd-unlink_at_bytes">std.os.BorrowedDirFd.unlink_at_bytes</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.unlink_at_bytes(dir: std.os.BorrowedDirFd, rel: [u8], flags: i32) needs { std.os.Libc } fails { std.os.Errno }
```

Unlinks `rel` (raw non-NUL bytes, arbitrary non-UTF-8) under `dir` (`unlinkat(2)`).

<div class="ref-item" id="std-os-BorrowedDirFd-unlink_at_in"><a class="ref-name" href="#std-os-BorrowedDirFd-unlink_at_in">std.os.BorrowedDirFd.unlink_at_in</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.unlink_at_in(dir: std.os.BorrowedDirFd, buf: std.bytes.Bytes, off: u64, len: u64, flags: i32) needs { std.os.Libc } fails { std.os.Errno }
```

Zero-copy `unlinkat(2)` directly out of NUL-terminated `buf[off..off + len]`.

<div class="ref-item" id="std-os-DirFd-access_bytes"><a class="ref-name" href="#std-os-DirFd-access_bytes">std.os.DirFd.access_bytes</a></div>

```blood sig
pub fn std.os.DirFd.access_bytes(dir: std.os.DirFd, rel: [u8], mode: i32) -> bool needs { std.os.Libc }
```

Whether the current *effective* user/group may access `rel` under `dir` with `mode` (use [`std.os.X_OK`](std-os.html#std-os-X_OK) for `-t x`).

<div class="ref-item" id="std-os-DirFd-borrow"><a class="ref-name" href="#std-os-DirFd-borrow">std.os.DirFd.borrow</a></div>

```blood sig
pub fn std.os.DirFd.borrow(d: view std.os.DirFd) -> std.os.BorrowedFd from { d }
```

Borrows `d` as a non-owning [`std.os.BorrowedFd`](std-os.html#std-os-BorrowedFd) without consuming or dismantling `d`.

<div class="ref-item" id="std-os-DirFd-borrow_dir"><a class="ref-name" href="#std-os-DirFd-borrow_dir">std.os.DirFd.borrow_dir</a></div>

```blood sig
pub fn std.os.DirFd.borrow_dir(d: view std.os.DirFd) -> std.os.BorrowedDirFd from { d }
```

Borrows `d` as a non-owning [`std.os.BorrowedDirFd`](std-os.html#std-os-BorrowedDirFd) without consuming or dismantling `d`.

<div class="ref-item" id="std-os-DirFd-close"><a class="ref-name" href="#std-os-DirFd-close">std.os.DirFd.close</a></div>

```blood sig
pub fn std.os.DirFd.close(move dir: std.os.DirFd) needs { std.os.Libc } fails { std.os.Errno }
```

Closes `dir`, reporting any `close(2)` `Errno`.

<div class="ref-item" id="std-os-DirFd-close_quiet"><a class="ref-name" href="#std-os-DirFd-close_quiet">std.os.DirFd.close_quiet</a></div>

```blood sig
pub fn std.os.DirFd.close_quiet(move dir: std.os.DirFd) needs { std.os.Libc }
```

Closes `dir` on an error cleanup path, ignoring any secondary `close(2)` `Errno`.

<div class="ref-item" id="std-os-DirFd-from_raw"><a class="ref-name" href="#std-os-DirFd-from_raw">std.os.DirFd.from_raw</a></div>

```blood sig
pub fn std.os.DirFd.from_raw(raw: i32) -> std.os.DirFd needs { std.os.Libc }
```

Adopts an open directory descriptor previously yielded by `DirFd.into_raw`.

<div class="ref-item" id="std-os-DirFd-fstatat"><a class="ref-name" href="#std-os-DirFd-fstatat">std.os.DirFd.fstatat</a></div>

```blood sig
pub fn std.os.DirFd.fstatat(dir: std.os.DirFd, rel: str, flags: i32) -> std.sys.CStat needs { std.os.Libc } fails { std.os.Errno }
```

Stats `rel` under `dir` (`fstatat(2)`) with `flags` (e.g.

<div class="ref-item" id="std-os-DirFd-fstatat_bytes"><a class="ref-name" href="#std-os-DirFd-fstatat_bytes">std.os.DirFd.fstatat_bytes</a></div>

```blood sig
pub fn std.os.DirFd.fstatat_bytes(dir: std.os.DirFd, rel: [u8], flags: i32) -> std.sys.CStat needs { std.os.Libc } fails { std.os.Errno }
```

Stats `rel` (raw non-NUL bytes, arbitrary non-UTF-8) under `dir` (`fstatat(2)`).

<div class="ref-item" id="std-os-DirFd-fstatat_in"><a class="ref-name" href="#std-os-DirFd-fstatat_in">std.os.DirFd.fstatat_in</a></div>

```blood sig
pub fn std.os.DirFd.fstatat_in(dir: std.os.DirFd, buf: std.bytes.Bytes, off: u64, len: u64, mut st: std.sys.CStat, flags: i32) needs { std.os.Libc } fails { std.os.Errno }
```

Zero-copy `fstatat(2)` directly out of NUL-terminated `buf[off..off + len]` into `st`.

<div class="ref-item" id="std-os-DirFd-into_raw"><a class="ref-name" href="#std-os-DirFd-into_raw">std.os.DirFd.into_raw</a></div>

```blood sig
pub fn std.os.DirFd.into_raw(move dir: std.os.DirFd) -> i32
```

Releases linear ownership of `dir` into its raw descriptor (pair with `DirFd.from_raw` to close).

<div class="ref-item" id="std-os-DirFd-is_linux_kernfs"><a class="ref-name" href="#std-os-DirFd-is_linux_kernfs">std.os.DirFd.is_linux_kernfs</a></div>

```blood sig
pub fn std.os.DirFd.is_linux_kernfs(dir: std.os.DirFd) -> bool needs { std.os.Libc }
```

Whether `dir` resides on a Linux virtual kernel pseudo-filesystem (`fstatfs` `f_type`).

<div class="ref-item" id="std-os-DirFd-link_at_bytes"><a class="ref-name" href="#std-os-DirFd-link_at_bytes">std.os.DirFd.link_at_bytes</a></div>

```blood sig
pub fn std.os.DirFd.link_at_bytes(old_dir: std.os.DirFd, old_rel: [u8], new_dir: std.os.DirFd, new_rel: [u8], flags: i32) needs { std.os.Libc } fails { std.os.Errno }
```

Hard-links `old_rel` under `old_dir` to `new_rel` under `new_dir` (`linkat(2)`).

<div class="ref-item" id="std-os-DirFd-linux_fs_magic"><a class="ref-name" href="#std-os-DirFd-linux_fs_magic">std.os.DirFd.linux_fs_magic</a></div>

```blood sig
pub fn std.os.DirFd.linux_fs_magic(dir: std.os.DirFd) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Queries Linux `fstatfs(2)` `f_type` magic for open directory `dir` (`0` on non-Linux).

<div class="ref-item" id="std-os-DirFd-mkdir_at_bytes"><a class="ref-name" href="#std-os-DirFd-mkdir_at_bytes">std.os.DirFd.mkdir_at_bytes</a></div>

```blood sig
pub fn std.os.DirFd.mkdir_at_bytes(dir: std.os.DirFd, rel: [u8], mode: u32) needs { std.os.Libc } fails { std.os.Errno }
```

Creates directory `rel` (raw non-NUL bytes, arbitrary non-UTF-8) under `dir` (`mkdirat(2)`).

<div class="ref-item" id="std-os-DirFd-open_at_bytes"><a class="ref-name" href="#std-os-DirFd-open_at_bytes">std.os.DirFd.open_at_bytes</a></div>

```blood sig
pub fn std.os.DirFd.open_at_bytes(dir: std.os.DirFd, rel: [u8], flags: i32, mode: u32) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

Opens or creates file `rel` (raw non-NUL bytes, arbitrary non-UTF-8) under `dir` (`openat(2)`).

<div class="ref-item" id="std-os-DirFd-open_dir"><a class="ref-name" href="#std-os-DirFd-open_dir">std.os.DirFd.open_dir</a></div>

```blood sig
pub fn std.os.DirFd.open_dir(path: str) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

Opens directory `path` with `O_RDONLY | O_DIRECTORY | O_CLOEXEC`, failing `ENOTDIR` on non-directories and `EINVAL` on embedded NUL bytes.

<div class="ref-item" id="std-os-DirFd-open_dir_at"><a class="ref-name" href="#std-os-DirFd-open_dir_at">std.os.DirFd.open_dir_at</a></div>

```blood sig
pub fn std.os.DirFd.open_dir_at(dir: std.os.DirFd, rel: str) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

Opens subdirectory `rel` relative to `dir` (`openat(2)`) with `O_RDONLY | O_DIRECTORY | O_CLOEXEC`, failing `ENOTDIR` on non-directories and `EINVAL` on embedded NUL bytes.

<div class="ref-item" id="std-os-DirFd-open_dir_at_bytes"><a class="ref-name" href="#std-os-DirFd-open_dir_at_bytes">std.os.DirFd.open_dir_at_bytes</a></div>

```blood sig
pub fn std.os.DirFd.open_dir_at_bytes(dir: std.os.DirFd, rel: [u8]) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

Opens subdirectory `rel` (raw non-NUL bytes, arbitrary non-UTF-8) under `dir` with `O_RDONLY | O_DIRECTORY | O_CLOEXEC`.

<div class="ref-item" id="std-os-DirFd-open_dir_at_in"><a class="ref-name" href="#std-os-DirFd-open_dir_at_in">std.os.DirFd.open_dir_at_in</a></div>

```blood sig
pub fn std.os.DirFd.open_dir_at_in(dir: std.os.DirFd, buf: std.bytes.Bytes, off: u64, len: u64) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

Zero-copy `openat(2)` directory open directly out of NUL-terminated `buf[off..off + len]` (`buf[off + len] == 0u8`), supporting arbitrary non-UTF-8 directory names.

<div class="ref-item" id="std-os-DirFd-open_dir_at_nofollow"><a class="ref-name" href="#std-os-DirFd-open_dir_at_nofollow">std.os.DirFd.open_dir_at_nofollow</a></div>

```blood sig
pub fn std.os.DirFd.open_dir_at_nofollow(dir: std.os.DirFd, rel: str) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

Opens subdirectory `rel` under `dir` (`openat(2)`) with `O_NOFOLLOW | O_DIRECTORY | O_CLOEXEC`.

<div class="ref-item" id="std-os-DirFd-open_dir_at_nofollow_bytes"><a class="ref-name" href="#std-os-DirFd-open_dir_at_nofollow_bytes">std.os.DirFd.open_dir_at_nofollow_bytes</a></div>

```blood sig
pub fn std.os.DirFd.open_dir_at_nofollow_bytes(dir: std.os.DirFd, rel: [u8]) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

Opens subdirectory `rel` (raw non-NUL bytes, arbitrary non-UTF-8) under `dir` with `O_RDONLY | O_DIRECTORY | O_NOFOLLOW | O_CLOEXEC`.

<div class="ref-item" id="std-os-DirFd-open_dir_at_nofollow_in"><a class="ref-name" href="#std-os-DirFd-open_dir_at_nofollow_in">std.os.DirFd.open_dir_at_nofollow_in</a></div>

```blood sig
pub fn std.os.DirFd.open_dir_at_nofollow_in(dir: std.os.DirFd, buf: std.bytes.Bytes, off: u64, len: u64) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

Zero-copy `openat(2)` (`O_NOFOLLOW | O_DIRECTORY | O_CLOEXEC`) directly out of NUL-terminated `buf[off..off + len]` (`buf[off + len] == 0u8`), supporting arbitrary non-UTF-8 names.

<div class="ref-item" id="std-os-DirFd-open_dir_bytes"><a class="ref-name" href="#std-os-DirFd-open_dir_bytes">std.os.DirFd.open_dir_bytes</a></div>

```blood sig
pub fn std.os.DirFd.open_dir_bytes(path: [u8]) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

Opens directory `path` (raw non-NUL bytes, arbitrary non-UTF-8) with `O_RDONLY | O_DIRECTORY | O_CLOEXEC`.

<div class="ref-item" id="std-os-DirFd-open_dir_nofollow"><a class="ref-name" href="#std-os-DirFd-open_dir_nofollow">std.os.DirFd.open_dir_nofollow</a></div>

```blood sig
pub fn std.os.DirFd.open_dir_nofollow(path: str) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

Opens `path` with `O_RDONLY | O_DIRECTORY | O_NOFOLLOW | O_CLOEXEC`, never following symlinks.

<div class="ref-item" id="std-os-DirFd-open_dir_nofollow_bytes"><a class="ref-name" href="#std-os-DirFd-open_dir_nofollow_bytes">std.os.DirFd.open_dir_nofollow_bytes</a></div>

```blood sig
pub fn std.os.DirFd.open_dir_nofollow_bytes(path: [u8]) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

Opens directory `path` (raw non-NUL bytes, arbitrary non-UTF-8) with `O_RDONLY | O_DIRECTORY | O_NOFOLLOW | O_CLOEXEC`.

<div class="ref-item" id="std-os-DirFd-open_file_at"><a class="ref-name" href="#std-os-DirFd-open_file_at">std.os.DirFd.open_file_at</a></div>

```blood sig
pub fn std.os.DirFd.open_file_at(dir: std.os.DirFd, rel: str) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

Opens file `rel` relative to `dir` (`openat(2)`) with `O_RDONLY | O_CLOEXEC`, failing `EINVAL` on embedded NUL bytes.

<div class="ref-item" id="std-os-DirFd-open_file_at_in"><a class="ref-name" href="#std-os-DirFd-open_file_at_in">std.os.DirFd.open_file_at_in</a></div>

```blood sig
pub fn std.os.DirFd.open_file_at_in(dir: std.os.DirFd, buf: std.bytes.Bytes, off: u64, len: u64) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

Zero-copy `openat(2)` (`O_RDONLY | O_CLOEXEC`) directly out of NUL-terminated `buf[off..off + len]`.

<div class="ref-item" id="std-os-DirFd-open_path_bytes"><a class="ref-name" href="#std-os-DirFd-open_path_bytes">std.os.DirFd.open_path_bytes</a></div>

```blood sig
pub fn std.os.DirFd.open_path_bytes(path: [u8], follow_final: bool) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

Opens a raw byte directory path of arbitrary length (`> PATH_MAX` safe) by splitting paths `>= 900` B (Darwin) or `>= 3500` B (Linux) into `<= 768` B / `<= 3000` B `openat` hops.

<div class="ref-item" id="std-os-DirFd-raw_fd"><a class="ref-name" href="#std-os-DirFd-raw_fd">std.os.DirFd.raw_fd</a></div>

```blood sig
pub fn std.os.DirFd.raw_fd(dir: std.os.DirFd) -> i32
```

The underlying OS descriptor number while `dir` remains open.

<div class="ref-item" id="std-os-DirFd-rename_at_bytes"><a class="ref-name" href="#std-os-DirFd-rename_at_bytes">std.os.DirFd.rename_at_bytes</a></div>

```blood sig
pub fn std.os.DirFd.rename_at_bytes(old_dir: std.os.DirFd, old_rel: [u8], new_dir: std.os.DirFd, new_rel: [u8]) needs { std.os.Libc } fails { std.os.Errno }
```

Atomically renames `old_rel` under `old_dir` to `new_rel` under `new_dir` (`renameat(2)`).

<div class="ref-item" id="std-os-DirFd-statx_in"><a class="ref-name" href="#std-os-DirFd-statx_in">std.os.DirFd.statx_in</a></div>

```blood sig
pub fn std.os.DirFd.statx_in(dir: std.os.DirFd, buf: std.bytes.Bytes, off: u64, len: u64, flags: i32, mask: u32, mut stx: std.os.StatxBuf) needs { std.os.Libc } fails { std.os.Errno }
```

Zero-copy Linux `statx(2)` directly out of NUL-terminated `buf[off..off + len]` into `stx`.

<div class="ref-item" id="std-os-DirFd-statx_self"><a class="ref-name" href="#std-os-DirFd-statx_self">std.os.DirFd.statx_self</a></div>

```blood sig
pub fn std.os.DirFd.statx_self(dir: std.os.DirFd, mask: u32, mut stx: std.os.StatxBuf) needs { std.os.Libc } fails { std.os.Errno }
```

Linux `statx(2)` on open directory `dir` itself (`AT_EMPTY_PATH | AT_STATX_DONT_SYNC`).

<div class="ref-item" id="std-os-DirFd-sync"><a class="ref-name" href="#std-os-DirFd-sync">std.os.DirFd.sync</a></div>

```blood sig
pub fn std.os.DirFd.sync(dir: std.os.DirFd) needs { std.os.Libc } fails { std.os.Errno }
```

Flushes an open directory with the same full-sync and unsupported-filesystem rules as `std.os.sync_dir`, but without reopening its path.

<div class="ref-item" id="std-os-DirFd-unlink_at"><a class="ref-name" href="#std-os-DirFd-unlink_at">std.os.DirFd.unlink_at</a></div>

```blood sig
pub fn std.os.DirFd.unlink_at(dir: std.os.DirFd, rel: str, flags: i32) needs { std.os.Libc } fails { std.os.Errno }
```

Unlinks `rel` under `dir` (`unlinkat(2)`), retrying `EINTR`; never follows symlinks.

<div class="ref-item" id="std-os-DirFd-unlink_at_bytes"><a class="ref-name" href="#std-os-DirFd-unlink_at_bytes">std.os.DirFd.unlink_at_bytes</a></div>

```blood sig
pub fn std.os.DirFd.unlink_at_bytes(dir: std.os.DirFd, rel: [u8], flags: i32) needs { std.os.Libc } fails { std.os.Errno }
```

Unlinks `rel` (raw non-NUL bytes, arbitrary non-UTF-8) under `dir` (`unlinkat(2)`).

<div class="ref-item" id="std-os-DirFd-unlink_at_in"><a class="ref-name" href="#std-os-DirFd-unlink_at_in">std.os.DirFd.unlink_at_in</a></div>

```blood sig
pub fn std.os.DirFd.unlink_at_in(dir: std.os.DirFd, buf: std.bytes.Bytes, off: u64, len: u64, flags: i32) needs { std.os.Libc } fails { std.os.Errno }
```

Zero-copy `unlinkat(2)` directly out of NUL-terminated `buf[off..off + len]`.

<div class="ref-item" id="std-os-o_directory"><a class="ref-name" href="#std-os-o_directory">std.os.o_directory</a></div>

```blood sig
pub fn std.os.o_directory() -> i32
```

The running host's `O_DIRECTORY` flag for `std.os.open`, refusing non-directories with `ENOTDIR`.

<div class="ref-item" id="std-os-o_directory_for"><a class="ref-name" href="#std-os-o_directory_for">std.os.o_directory_for</a></div>

```blood sig
pub fn std.os.o_directory_for(is_linux: bool, arch: std.os.CpuArch) -> i32
```

`O_DIRECTORY` for the given OS and CPU: Darwin `1048576` (`0x100000`), Linux `x86_64` `65536` (`0200000`), Linux `aarch64` `16384` (`040000`).

<div class="ref-item" id="std-os-o_nofollow"><a class="ref-name" href="#std-os-o_nofollow">std.os.o_nofollow</a></div>

```blood sig
pub fn std.os.o_nofollow() -> i32
```

The running host's `O_NOFOLLOW` flag for `std.os.open`, refusing a trailing symlink with `ELOOP`.

<div class="ref-item" id="std-os-o_nofollow_for"><a class="ref-name" href="#std-os-o_nofollow_for">std.os.o_nofollow_for</a></div>

```blood sig
pub fn std.os.o_nofollow_for(is_linux: bool, arch: std.os.CpuArch) -> i32
```

`O_NOFOLLOW` for the given OS and CPU: Darwin `256` (`0x100`), Linux `x86_64` `131072` (`0400000`), Linux `aarch64` `32768` (`0100000`).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for std.os.BorrowedDirFd</code> <code>std.Show for std.os.BorrowedDirFd</code></p>


## std/os/fd/dirent.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-os-DirCursor"><a class="ref-name" href="#std-os-DirCursor">std.os.DirCursor</a></div>

```blood sig
pub struct std.os.DirCursor
```

Streaming zero-allocation cursor over raw `getdents64` / `__getdirentries64` chunks read into a caller-owned `std.bytes.Bytes` scratch buffer.

<div class="ref-item" id="std-os-RawDirent"><a class="ref-name" href="#std-os-RawDirent">std.os.RawDirent</a></div>

```blood sig
pub struct std.os.RawDirent
```

Zero-copy coordinates of one non-dot entry inside a `DirCursor` buffer (`buf[name_off..name_off + name_len]`, guaranteed NUL-terminated at `buf[name_off + name_len] == 0`).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-os-BorrowedDirFd-list_dir"><a class="ref-name" href="#std-os-BorrowedDirFd-list_dir">std.os.BorrowedDirFd.list_dir</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.list_dir(dir: std.os.BorrowedDirFd) -> std.Vec<std.sys.DirEntry> needs { std.os.Libc } fails { std.os.Errno }
```

Lists the entries of `dir` without sorting, skipping `.`, `..`, and non-UTF-8 names; see [`std.os.BorrowedDirFd.list_dir_into`](std-os.html#std-os-BorrowedDirFd-list_dir_into) for cursor and `DT_UNKNOWN` semantics.

<div class="ref-item" id="std-os-BorrowedDirFd-list_dir_into"><a class="ref-name" href="#std-os-BorrowedDirFd-list_dir_into">std.os.BorrowedDirFd.list_dir_into</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.list_dir_into(dir: std.os.BorrowedDirFd, mut out: std.Vec<std.sys.DirEntry>) needs { std.os.Libc } fails { std.os.Errno }
```

Appends the entries of `dir` to `out` without sorting, skipping `.`, `..`, and non-UTF-8 names, reading directly from `dir` (`getdents64` / `getdirentries`) with zero extra `open`/`close`.

<div class="ref-item" id="std-os-BorrowedDirFd-remove_tree_at_bytes"><a class="ref-name" href="#std-os-BorrowedDirFd-remove_tree_at_bytes">std.os.BorrowedDirFd.remove_tree_at_bytes</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.remove_tree_at_bytes(parent: std.os.BorrowedDirFd, leaf: [u8]) needs { std.os.Libc } fails { std.os.Errno }
```

Recursively removes directory subtree `leaf` (raw single-component leaf bytes, arbitrary non-UTF-8, safe past `PATH_MAX`) relative to `parent` without ever following symlinks.

<div class="ref-item" id="std-os-DirCursor-at"><a class="ref-name" href="#std-os-DirCursor-at">std.os.DirCursor.at</a></div>

```blood sig
pub fn std.os.DirCursor.at(cur: std.os.DirCursor) -> u64
```

The cursor's byte offset: the start of the record the next `next_in_chunk` decodes.

<div class="ref-item" id="std-os-DirCursor-chunk_bytes"><a class="ref-name" href="#std-os-DirCursor-chunk_bytes">std.os.DirCursor.chunk_bytes</a></div>

```blood sig
pub fn std.os.DirCursor.chunk_bytes(cur: std.os.DirCursor) -> u64
```

Byte count filled into `buf` by the most recent `DirCursor.read_chunk` call.

<div class="ref-item" id="std-os-DirCursor-chunk_has_name"><a class="ref-name" href="#std-os-DirCursor-chunk_has_name">std.os.DirCursor.chunk_has_name</a></div>

```blood sig
pub fn std.os.DirCursor.chunk_has_name(cur: std.os.DirCursor, buf: std.bytes.Bytes, target: str) -> bool
```

Scans the currently loaded chunk `buf[0..cur.filled]` in L1 cache without advancing `cur`, returning `true` iff any entry in the chunk has exact name `target` (e.g.

<div class="ref-item" id="std-os-DirCursor-new"><a class="ref-name" href="#std-os-DirCursor-new">std.os.DirCursor.new</a></div>

```blood sig
pub fn std.os.DirCursor.new() -> std.os.DirCursor
```

Creates a fresh `DirCursor` positioned at the start of an open `DirFd`.

<div class="ref-item" id="std-os-DirCursor-next"><a class="ref-name" href="#std-os-DirCursor-next">std.os.DirCursor.next</a></div>

```blood sig
pub fn std.os.DirCursor.next(mut cur: std.os.DirCursor, dir: std.os.DirFd, mut buf: std.bytes.Bytes, chunk_cap: u64) -> std.Option<std.os.RawDirent> needs { std.os.Libc } fails { std.os.Errno }
```

Yields the next non-dot `RawDirent` from `dir`, refilling `buf` (`chunk_cap` bytes) as needed.

<div class="ref-item" id="std-os-DirCursor-next_in_chunk"><a class="ref-name" href="#std-os-DirCursor-next_in_chunk">std.os.DirCursor.next_in_chunk</a></div>

```blood sig
pub fn std.os.DirCursor.next_in_chunk(mut cur: std.os.DirCursor, buf: std.bytes.Bytes) -> std.Option<std.os.RawDirent> fails { std.os.Errno }
```

Yields the next non-dot `RawDirent` from the currently loaded chunk `buf[0..cur.filled]`, or `None` when the chunk is exhausted.

<div class="ref-item" id="std-os-DirCursor-over"><a class="ref-name" href="#std-os-DirCursor-over">std.os.DirCursor.over</a></div>

```blood sig
pub fn std.os.DirCursor.over(filled: u64, at: u64) -> std.os.DirCursor
```

A cursor over bytes some reader already filled into `buf[0..filled]`, positioned at record offset `at`: parallel workers decode disjoint record ranges of one shared chunk without a second `getdents` call.

<div class="ref-item" id="std-os-DirCursor-read_chunk"><a class="ref-name" href="#std-os-DirCursor-read_chunk">std.os.DirCursor.read_chunk</a></div>

```blood sig
pub fn std.os.DirCursor.read_chunk(mut cur: std.os.DirCursor, dir: std.os.DirFd, mut buf: std.bytes.Bytes, chunk_cap: u64) -> bool needs { std.os.Libc } fails { std.os.Errno }
```

Reads the next chunk of packed kernel dirents (`<= chunk_cap` bytes, clamped to `4096..=2_147_483_647`) from `dir` into `buf`, returning `true` when at least one byte was read and `false` at EOF.

<div class="ref-item" id="std-os-DirFd-list_dir"><a class="ref-name" href="#std-os-DirFd-list_dir">std.os.DirFd.list_dir</a></div>

```blood sig
pub fn std.os.DirFd.list_dir(dir: std.os.DirFd) -> std.Vec<std.sys.DirEntry> needs { std.os.Libc } fails { std.os.Errno }
```

Lists the entries of `dir` without sorting, skipping `.`, `..`, and non-UTF-8 names; see `std.os.DirFd.list_dir_into` for cursor and `DT_UNKNOWN` semantics.

<div class="ref-item" id="std-os-DirFd-list_dir_into"><a class="ref-name" href="#std-os-DirFd-list_dir_into">std.os.DirFd.list_dir_into</a></div>

```blood sig
pub fn std.os.DirFd.list_dir_into(dir: std.os.DirFd, mut out: std.Vec<std.sys.DirEntry>) needs { std.os.Libc } fails { std.os.Errno }
```

Appends the entries of `dir` to `out` without sorting, skipping `.`, `..`, and non-UTF-8 names; see [`std.os.BorrowedDirFd.list_dir_into`](std-os.html#std-os-BorrowedDirFd-list_dir_into) for cursor and `DT_UNKNOWN` semantics.

<div class="ref-item" id="std-os-DirFd-remove_tree_at_bytes"><a class="ref-name" href="#std-os-DirFd-remove_tree_at_bytes">std.os.DirFd.remove_tree_at_bytes</a></div>

```blood sig
pub fn std.os.DirFd.remove_tree_at_bytes(parent: std.os.DirFd, leaf: [u8]) needs { std.os.Libc } fails { std.os.Errno }
```

Recursively removes directory subtree `leaf` relative to `parent` without following symlinks.

<div class="ref-item" id="std-os-validate_single_leaf_bytes_in"><a class="ref-name" href="#std-os-validate_single_leaf_bytes_in">std.os.validate_single_leaf_bytes_in</a></div>

```blood sig
pub fn std.os.validate_single_leaf_bytes_in(is_windows: bool, leaf: [u8]) fails { std.os.Errno }
```

Whether `leaf` is exactly one path component under `is_windows`'s rules, failing `EINVAL` when it is not: empty, `.`, `..` and a NUL are never a leaf, and neither is a separator (`/` always; `\` on Windows) nor a Windows drive colon — so `..\victim`, `sub\leaf`, `C:\victim`, `C:foo` and `\\server\share` can never reach a descriptor-relative call.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for std.os.RawDirent</code> <code>std.Show for std.os.RawDirent</code></p>


## std/os/fd/limits.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-os-nofile_soft_limit"><a class="ref-name" href="#std-os-nofile_soft_limit">std.os.nofile_soft_limit</a></div>

```blood sig
pub fn std.os.nofile_soft_limit() -> u64 needs { std.os.Libc }
```

Queries the current process soft descriptor limit (`getrlimit(RLIMIT_NOFILE)` `rlim_cur`).

<div class="ref-item" id="std-os-nproc_soft_limit"><a class="ref-name" href="#std-os-nproc_soft_limit">std.os.nproc_soft_limit</a></div>

```blood sig
pub fn std.os.nproc_soft_limit() -> u64 needs { std.os.Libc }
```

The soft `RLIMIT_NPROC` (`rlim_cur`), which Linux threads count against too: `0` when it is unlimited, unknown, or the host has none.

<div class="ref-item" id="std-os-raise_stack_limit"><a class="ref-name" href="#std-os-raise_stack_limit">std.os.raise_stack_limit</a></div>

```blood sig
pub fn std.os.raise_stack_limit(want: u64) -> u64 needs { std.os.Libc }
```

Asks the kernel for a soft `RLIMIT_STACK` of `want` bytes and answers the soft limit in effect afterwards (`0` where the platform has no stack rlimit, such as Windows).


## std/os/fd/paths.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-os-BorrowedDirFd-readlinkat"><a class="ref-name" href="#std-os-BorrowedDirFd-readlinkat">std.os.BorrowedDirFd.readlinkat</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.readlinkat(dir: std.os.BorrowedDirFd, name: str, mut buf: [u8]) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Reads the target of symbolic link `name` relative to `dir` (`readlinkat(2)`) into `buf`, returning the byte count written (not NUL-terminated).

<div class="ref-item" id="std-os-BorrowedDirFd-symlinkat"><a class="ref-name" href="#std-os-BorrowedDirFd-symlinkat">std.os.BorrowedDirFd.symlinkat</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.symlinkat(dir: std.os.BorrowedDirFd, target: str, name: str) needs { std.os.Libc } fails { std.os.Errno }
```

Creates a symbolic link `name` under `dir` pointing to `target` (`symlinkat(2)`).

<div class="ref-item" id="std-os-BorrowedDirFd-utimensat"><a class="ref-name" href="#std-os-BorrowedDirFd-utimensat">std.os.BorrowedDirFd.utimensat</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.utimensat(dir: std.os.BorrowedDirFd, name: str, times: std.os.FileTimes, flags: i32) needs { std.os.Libc } fails { std.os.Errno }
```

Sets access and modification timestamps on `name` relative to `dir` (`utimensat(2)`) with `flags` (e.g.

<div class="ref-item" id="std-os-futimens"><a class="ref-name" href="#std-os-futimens">std.os.futimens</a></div>

```blood sig
pub fn std.os.futimens(raw_fd: i32, times: std.os.FileTimes) needs { std.os.Libc } fails { std.os.Errno }
```

Sets access and modification timestamps on open descriptor `raw_fd` (`futimens(2)`), matching [`std.os.fchmod`](std-sys.html#std-os-fchmod)'s raw descriptor convention.

<div class="ref-item" id="std-os-link_bytes"><a class="ref-name" href="#std-os-link_bytes">std.os.link_bytes</a></div>

```blood sig
pub fn std.os.link_bytes(from: [u8], to: [u8]) needs { std.os.Libc } fails { std.os.Errno }
```

Hard-links raw OS-byte `from` to `to`, failing `EEXIST` when `to` already exists.

<div class="ref-item" id="std-os-lstat_bytes"><a class="ref-name" href="#std-os-lstat_bytes">std.os.lstat_bytes</a></div>

```blood sig
pub fn std.os.lstat_bytes(path: [u8]) -> std.sys.CStat needs { std.os.Libc } fails { std.os.Errno }
```

`lstat`s raw OS-byte `path` without following symlinks.

<div class="ref-item" id="std-os-lstat_bytes_code"><a class="ref-name" href="#std-os-lstat_bytes_code">std.os.lstat_bytes_code</a></div>

```blood sig
pub fn std.os.lstat_bytes_code(path: [u8], mut st: std.sys.CStat) -> i32 needs { std.os.Libc }
```

`lstat`s raw OS-byte `path` into `st` without following symlinks: `0`, or the `errno`.

<div class="ref-item" id="std-os-mkdir_bytes"><a class="ref-name" href="#std-os-mkdir_bytes">std.os.mkdir_bytes</a></div>

```blood sig
pub fn std.os.mkdir_bytes(path: [u8], mode: u32) needs { std.os.Libc } fails { std.os.Errno }
```

Creates directory at raw OS-byte `path` with permission bits `mode`.

<div class="ref-item" id="std-os-open_bytes"><a class="ref-name" href="#std-os-open_bytes">std.os.open_bytes</a></div>

```blood sig
pub fn std.os.open_bytes(path: [u8], flags: i32, mode: u32) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

Opens raw OS-byte `path` (supporting arbitrary non-UTF-8 POSIX filenames) with `flags` and permission bits `mode` (`O_CLOEXEC` forced), rejecting embedded NUL bytes with `EINVAL`.

<div class="ref-item" id="std-os-readlinkat"><a class="ref-name" href="#std-os-readlinkat">std.os.readlinkat</a></div>

```blood sig
pub fn std.os.readlinkat(dir: std.os.DirFd, name: str, mut buf: [u8]) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Reads the target of symbolic link `name` relative to `dir` (`readlinkat(2)`) into `buf`.

<div class="ref-item" id="std-os-rename_bytes"><a class="ref-name" href="#std-os-rename_bytes">std.os.rename_bytes</a></div>

```blood sig
pub fn std.os.rename_bytes(from: [u8], to: [u8]) needs { std.os.Libc } fails { std.os.Errno }
```

Atomically renames raw OS-byte `from` over `to`.

<div class="ref-item" id="std-os-rmdir_bytes"><a class="ref-name" href="#std-os-rmdir_bytes">std.os.rmdir_bytes</a></div>

```blood sig
pub fn std.os.rmdir_bytes(path: [u8]) needs { std.os.Libc } fails { std.os.Errno }
```

Removes empty directory at raw OS-byte `path`.

<div class="ref-item" id="std-os-stat_bytes"><a class="ref-name" href="#std-os-stat_bytes">std.os.stat_bytes</a></div>

```blood sig
pub fn std.os.stat_bytes(path: [u8]) -> std.sys.CStat needs { std.os.Libc } fails { std.os.Errno }
```

`stat`s raw OS-byte `path` (following symlinks).

<div class="ref-item" id="std-os-symlink"><a class="ref-name" href="#std-os-symlink">std.os.symlink</a></div>

```blood sig
pub fn std.os.symlink(target: str, link: str) needs { std.os.Libc } fails { std.os.Errno }
```

Creates a symbolic link at `link` pointing to `target` (`symlinkat(AT_FDCWD, ...)`), matching `symlink(2)` semantics without opening the parent directory.

<div class="ref-item" id="std-os-symlinkat"><a class="ref-name" href="#std-os-symlinkat">std.os.symlinkat</a></div>

```blood sig
pub fn std.os.symlinkat(target: str, dir: std.os.DirFd, name: str) needs { std.os.Libc } fails { std.os.Errno }
```

Creates a symbolic link `name` under `dir` pointing to `target` (`symlinkat(2)`).

<div class="ref-item" id="std-os-unlink_bytes"><a class="ref-name" href="#std-os-unlink_bytes">std.os.unlink_bytes</a></div>

```blood sig
pub fn std.os.unlink_bytes(path: [u8]) needs { std.os.Libc } fails { std.os.Errno }
```

Unlinks raw OS-byte `path` without following symlinks.

<div class="ref-item" id="std-os-unlink_bytes_quiet"><a class="ref-name" href="#std-os-unlink_bytes_quiet">std.os.unlink_bytes_quiet</a></div>

```blood sig
pub fn std.os.unlink_bytes_quiet(path: [u8]) needs { std.os.Libc }
```

Unlinks raw OS-byte `path` on an error cleanup path, ignoring secondary errors.

<div class="ref-item" id="std-os-utimens"><a class="ref-name" href="#std-os-utimens">std.os.utimens</a></div>

```blood sig
pub fn std.os.utimens(path: str, times: std.os.FileTimes, flags: i32) needs { std.os.Libc } fails { std.os.Errno }
```

Sets access and modification timestamps on `path` (`utimensat(AT_FDCWD, ...)`) without opening a directory descriptor.

<div class="ref-item" id="std-os-utimensat"><a class="ref-name" href="#std-os-utimensat">std.os.utimensat</a></div>

```blood sig
pub fn std.os.utimensat(dir: std.os.DirFd, name: str, times: std.os.FileTimes, flags: i32) needs { std.os.Libc } fails { std.os.Errno }
```

Sets access and modification timestamps on `name` relative to `dir` (`utimensat(2)`).


## std/os/fd/pin_pool.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-os-DirPin"><a class="ref-name" href="#std-os-DirPin">std.os.DirPin</a></div>

```blood sig
pub struct std.os.DirPin
```

Generation- and pool-checked token referencing one pinned parent `DirFd` inside its owning `DirPinPool`.

<div class="ref-item" id="std-os-DirPinPool"><a class="ref-name" href="#std-os-DirPinPool">std.os.DirPinPool</a></div>

```blood sig
pub linear struct std.os.DirPinPool
```

Per-worker bounded pool of reference-counted open parent directory descriptors (`linear` so all held descriptors must be closed via `DirPinPool.close(move pool)`).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-os-DirPinPool-close"><a class="ref-name" href="#std-os-DirPinPool-close">std.os.DirPinPool.close</a></div>

```blood sig
pub fn std.os.DirPinPool.close(move pool: std.os.DirPinPool) needs { std.os.Libc }
```

Closes all remaining pinned descriptors and consumes linear `pool`.

<div class="ref-item" id="std-os-DirPinPool-fstatat_in"><a class="ref-name" href="#std-os-DirPinPool-fstatat_in">std.os.DirPinPool.fstatat_in</a></div>

```blood sig
pub fn std.os.DirPinPool.fstatat_in(pool: std.os.DirPinPool, pin: std.os.DirPin, buf: std.bytes.Bytes, off: u64, len: u64, mut st: std.sys.CStat, flags: i32) needs { std.os.Libc } fails { std.os.Errno }
```

Zero-copy `fstatat(2)` relative to `pin` directly out of NUL-terminated `buf[off..off + len]`.

<div class="ref-item" id="std-os-DirPinPool-new"><a class="ref-name" href="#std-os-DirPinPool-new">std.os.DirPinPool.new</a></div>

```blood sig
pub fn std.os.DirPinPool.new(budget: u32) -> std.os.DirPinPool
```

Creates a `DirPinPool` allowing at most `budget` simultaneously open parent descriptors.

<div class="ref-item" id="std-os-DirPinPool-open_dir_at_nofollow_in"><a class="ref-name" href="#std-os-DirPinPool-open_dir_at_nofollow_in">std.os.DirPinPool.open_dir_at_nofollow_in</a></div>

```blood sig
pub fn std.os.DirPinPool.open_dir_at_nofollow_in(pool: std.os.DirPinPool, pin: std.os.DirPin, buf: std.bytes.Bytes, off: u64, len: u64) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

Zero-copy `openat(2)` (`O_RDONLY | O_DIRECTORY | O_NOFOLLOW | O_CLOEXEC`) relative to `pin` directly out of NUL-terminated `buf[off..off + len]`.

<div class="ref-item" id="std-os-DirPinPool-pin_or_close"><a class="ref-name" href="#std-os-DirPinPool-pin_or_close">std.os.DirPinPool.pin_or_close</a></div>

```blood sig
pub fn std.os.DirPinPool.pin_or_close(pool: std.os.DirPinPool, move dir: std.os.DirFd, refs: u32) -> std.Option<std.os.DirPin> needs { std.os.Libc }
```

Consumes `dir`: pins it with `refs` outstanding child references when `refs > 0` and `pool.pinned < pool.budget`, otherwise closes `dir` quietly and returns `None`.

<div class="ref-item" id="std-os-DirPinPool-pinned_count"><a class="ref-name" href="#std-os-DirPinPool-pinned_count">std.os.DirPinPool.pinned_count</a></div>

```blood sig
pub fn std.os.DirPinPool.pinned_count(pool: std.os.DirPinPool) -> u32
```

Number of currently open pinned descriptors in `pool`.

<div class="ref-item" id="std-os-DirPinPool-release"><a class="ref-name" href="#std-os-DirPinPool-release">std.os.DirPinPool.release</a></div>

```blood sig
pub fn std.os.DirPinPool.release(pool: std.os.DirPinPool, pin: std.os.DirPin) needs { std.os.Libc }
```

Releases one external reference to `pin`, closing the underlying `DirFd` once both external `refs` and any in-flight descriptor syscalls reach `0`.

<div class="ref-item" id="std-os-DirPinPool-statx_in"><a class="ref-name" href="#std-os-DirPinPool-statx_in">std.os.DirPinPool.statx_in</a></div>

```blood sig
pub fn std.os.DirPinPool.statx_in(pool: std.os.DirPinPool, pin: std.os.DirPin, buf: std.bytes.Bytes, off: u64, len: u64, flags: i32, mask: u32, mut stx: std.os.StatxBuf) needs { std.os.Libc } fails { std.os.Errno }
```

Zero-copy Linux `statx(2)` relative to `pin` directly out of NUL-terminated `buf[off..off + len]`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for std.os.DirPin</code> <code>std.Show for std.os.DirPin</code></p>


## std/os/fd/statx.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-os-StatxBuf"><a class="ref-name" href="#std-os-StatxBuf">std.os.StatxBuf</a></div>

```blood sig
pub struct std.os.StatxBuf
```

Fixed-width 256-byte Linux `struct statx` UAPI buffer (`<linux/stat.h>`).

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-os-STATX_BLOCKS"><a class="ref-name" href="#std-os-STATX_BLOCKS">std.os.STATX_BLOCKS</a></div>

```blood sig
pub const std.os.STATX_BLOCKS: u32
```

<div class="ref-item" id="std-os-STATX_INO"><a class="ref-name" href="#std-os-STATX_INO">std.os.STATX_INO</a></div>

```blood sig
pub const std.os.STATX_INO: u32
```

<div class="ref-item" id="std-os-STATX_LITE"><a class="ref-name" href="#std-os-STATX_LITE">std.os.STATX_LITE</a></div>

```blood sig
pub const std.os.STATX_LITE: u32
```

<div class="ref-item" id="std-os-STATX_LITE_MTIME"><a class="ref-name" href="#std-os-STATX_LITE_MTIME">std.os.STATX_LITE_MTIME</a></div>

```blood sig
pub const std.os.STATX_LITE_MTIME: u32
```

<div class="ref-item" id="std-os-STATX_MTIME"><a class="ref-name" href="#std-os-STATX_MTIME">std.os.STATX_MTIME</a></div>

```blood sig
pub const std.os.STATX_MTIME: u32
```

<div class="ref-item" id="std-os-STATX_NLINK"><a class="ref-name" href="#std-os-STATX_NLINK">std.os.STATX_NLINK</a></div>

```blood sig
pub const std.os.STATX_NLINK: u32
```

<div class="ref-item" id="std-os-STATX_SIZE"><a class="ref-name" href="#std-os-STATX_SIZE">std.os.STATX_SIZE</a></div>

```blood sig
pub const std.os.STATX_SIZE: u32
```

<div class="ref-item" id="std-os-STATX_TYPE"><a class="ref-name" href="#std-os-STATX_TYPE">std.os.STATX_TYPE</a></div>

```blood sig
pub const std.os.STATX_TYPE: u32
```

Linux `statx(2)` field request mask bits (`<linux/stat.h>`).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-os-is_linux_kernfs_magic"><a class="ref-name" href="#std-os-is_linux_kernfs_magic">std.os.is_linux_kernfs_magic</a></div>

```blood sig
pub fn std.os.is_linux_kernfs_magic(magic: u64) -> bool
```

Whether Linux `statfs.f_type` `magic` identifies a virtual kernel pseudo-filesystem (`proc`, `sysfs`, `cgroup`/`cgroup2`, `debugfs`, `tracefs`, `securityfs`, `selinuxfs`, `smackfs`, `devfs`, `devpts`, `pstore`, `efivarfs`, `bpf`, `binfmt_misc`, `configfs`, `fusectl`, `nsfs`), matching `ncdu --exclude-kernfs`.

<div class="ref-item" id="std-os-linux_makedev"><a class="ref-name" href="#std-os-linux_makedev">std.os.linux_makedev</a></div>

```blood sig
pub fn std.os.linux_makedev(major: u32, minor: u32) -> u64
```

Encodes Linux `(major, minor)` device numbers into glibc `dev_t` (`makedev(3)`), matching `std.sys.stat_dev(CStat)`.

<div class="ref-item" id="std-os-StatxBuf-dev"><a class="ref-name" href="#std-os-StatxBuf-dev">std.os.StatxBuf.dev</a></div>

```blood sig
pub fn std.os.StatxBuf.dev(stx: std.os.StatxBuf) -> u64
```

Combined 64-bit `dev_t` of `stx`'s `(dev_major, dev_minor)`.

<div class="ref-item" id="std-os-zero_statx"><a class="ref-name" href="#std-os-zero_statx">std.os.zero_statx</a></div>

```blood sig
pub fn std.os.zero_statx() -> std.os.StatxBuf
```

Zero-initialized `StatxBuf` for reuse across `DirFd.statx_in` / `DirFd.statx_self` calls.


## std/os/ktls.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-os-KtlsRecv"><a class="ref-name" href="#std-os-KtlsRecv">std.os.KtlsRecv</a></div>

```blood sig
pub struct std.os.KtlsRecv
```

Result of one [`std.os.ktls_recv`](std-os.html#std-os-ktls_recv) call on a kTLS `Rx` socket.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-os-KtlsCipher"><a class="ref-name" href="#std-os-KtlsCipher">std.os.KtlsCipher</a></div>

```blood sig
pub enum std.os.KtlsCipher
```

TLS 1.3 AEAD cipher suites supported by Linux kTLS.

<div class="ref-item" id="std-os-KtlsDir"><a class="ref-name" href="#std-os-KtlsDir">std.os.KtlsDir</a></div>

```blood sig
pub enum std.os.KtlsDir
```

Direction of a kTLS key installation.

<div class="ref-item" id="std-os-KtlsOutcome"><a class="ref-name" href="#std-os-KtlsOutcome">std.os.KtlsOutcome</a></div>

```blood sig
pub enum std.os.KtlsOutcome
```

Outcome of a kTLS attach or key-installation call.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-os-KTLS_EKEYEXPIRED_LINUX"><a class="ref-name" href="#std-os-KTLS_EKEYEXPIRED_LINUX">std.os.KTLS_EKEYEXPIRED_LINUX</a></div>

```blood sig
pub const std.os.KTLS_EKEYEXPIRED_LINUX: i32
```

Linux `EKEYEXPIRED` (`127`): returned by `recv` on a TLS 1.3 kTLS RX socket after a peer `KeyUpdate` until userspace installs the rotated traffic key.

<div class="ref-item" id="std-os-KTLS_GET_RECORD_TYPE"><a class="ref-name" href="#std-os-KTLS_GET_RECORD_TYPE">std.os.KTLS_GET_RECORD_TYPE</a></div>

```blood sig
pub const std.os.KTLS_GET_RECORD_TYPE: i32
```

<div class="ref-item" id="std-os-KTLS_IV_LEN"><a class="ref-name" href="#std-os-KTLS_IV_LEN">std.os.KTLS_IV_LEN</a></div>

```blood sig
pub const std.os.KTLS_IV_LEN: u64
```

Required TLS 1.3 traffic IV length in bytes.

<div class="ref-item" id="std-os-KTLS_MAX_INFO_BYTES"><a class="ref-name" href="#std-os-KTLS_MAX_INFO_BYTES">std.os.KTLS_MAX_INFO_BYTES</a></div>

```blood sig
pub const std.os.KTLS_MAX_INFO_BYTES: u64
```

Maximum packed `tls12_crypto_info_*` struct size in bytes.

<div class="ref-item" id="std-os-KTLS_SET_RECORD_TYPE"><a class="ref-name" href="#std-os-KTLS_SET_RECORD_TYPE">std.os.KTLS_SET_RECORD_TYPE</a></div>

```blood sig
pub const std.os.KTLS_SET_RECORD_TYPE: i32
```

Control-message `cmsg_type` values under `SOL_TLS` (`<linux/tls.h>`).

<div class="ref-item" id="std-os-TLS_RECORD_ALERT"><a class="ref-name" href="#std-os-TLS_RECORD_ALERT">std.os.TLS_RECORD_ALERT</a></div>

```blood sig
pub const std.os.TLS_RECORD_ALERT: u8
```

<div class="ref-item" id="std-os-TLS_RECORD_APPLICATION_DATA"><a class="ref-name" href="#std-os-TLS_RECORD_APPLICATION_DATA">std.os.TLS_RECORD_APPLICATION_DATA</a></div>

```blood sig
pub const std.os.TLS_RECORD_APPLICATION_DATA: u8
```

<div class="ref-item" id="std-os-TLS_RECORD_CHANGE_CIPHER_SPEC"><a class="ref-name" href="#std-os-TLS_RECORD_CHANGE_CIPHER_SPEC">std.os.TLS_RECORD_CHANGE_CIPHER_SPEC</a></div>

```blood sig
pub const std.os.TLS_RECORD_CHANGE_CIPHER_SPEC: u8
```

TLS record content types (RFC 8446 §5.1).

<div class="ref-item" id="std-os-TLS_RECORD_HANDSHAKE"><a class="ref-name" href="#std-os-TLS_RECORD_HANDSHAKE">std.os.TLS_RECORD_HANDSHAKE</a></div>

```blood sig
pub const std.os.TLS_RECORD_HANDSHAKE: u8
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-os-ktls_attach_ulp"><a class="ref-name" href="#std-os-ktls_attach_ulp">std.os.ktls_attach_ulp</a></div>

```blood sig
pub fn std.os.ktls_attach_ulp(fd: std.os.BorrowedFd) -> std.os.KtlsOutcome needs { std.os.Libc }
```

Attaches the Linux `"tls"` upper-layer protocol (`IPPROTO_TCP`, `TCP_ULP`) to a connected TCP socket.

<div class="ref-item" id="std-os-ktls_configure"><a class="ref-name" href="#std-os-ktls_configure">std.os.ktls_configure</a></div>

```blood sig
pub fn std.os.ktls_configure(fd: std.os.BorrowedFd, dir: std.os.KtlsDir, cipher: std.os.KtlsCipher, key: [u8], iv: [u8], seq: u64) -> std.os.KtlsOutcome needs { std.os.Libc }
```

Installs (or rotates, when supported by the kernel) TLS 1.3 traffic keys for `dir` only, on a socket that already has the `"tls"` ULP attached.

<div class="ref-item" id="std-os-ktls_enable"><a class="ref-name" href="#std-os-ktls_enable">std.os.ktls_enable</a></div>

```blood sig
pub fn std.os.ktls_enable(fd: std.os.BorrowedFd, dir: std.os.KtlsDir, cipher: std.os.KtlsCipher, key: [u8], iv: [u8], seq: u64) -> std.os.KtlsOutcome needs { std.os.Libc }
```

Attaches the `"tls"` ULP (accepting `std.os.KtlsOutcome.AlreadyAttached` only when the existing ULP is verified to be `"tls"`) and configures TLS 1.3 keys for `dir` only.

<div class="ref-item" id="std-os-ktls_pack_tls13"><a class="ref-name" href="#std-os-ktls_pack_tls13">std.os.ktls_pack_tls13</a></div>

```blood sig
pub fn std.os.ktls_pack_tls13(cipher: std.os.KtlsCipher, key: [u8], iv: [u8], seq: u64, mut out: [u8]) -> Option<u32>
```

Packs a Linux `<linux/tls.h>` `tls12_crypto_info_*` record for TLS 1.3 into `out` (which must be at least [`std.os.KTLS_MAX_INFO_BYTES`](std-os.html#std-os-KTLS_MAX_INFO_BYTES) bytes) and returns the packed byte length (`40` for AES-128-GCM, `56` for AES-256-GCM and ChaCha20-Poly1305), or `None` if any slice length is wrong.

<div class="ref-item" id="std-os-ktls_parse_record_type_cmsg"><a class="ref-name" href="#std-os-ktls_parse_record_type_cmsg">std.os.ktls_parse_record_type_cmsg</a></div>

```blood sig
pub fn std.os.ktls_parse_record_type_cmsg(buf: [u8], controllen: u64) -> Option<u8>
```

Scans `buf[0..controllen]` (64-bit Linux little-endian `cmsghdr` sequence) for the first `SOL_TLS` / [`std.os.KTLS_GET_RECORD_TYPE`](std-os.html#std-os-KTLS_GET_RECORD_TYPE) byte.

<div class="ref-item" id="std-os-ktls_recv"><a class="ref-name" href="#std-os-ktls_recv">std.os.ktls_recv</a></div>

```blood sig
pub fn std.os.ktls_recv(fd: std.os.BorrowedFd, mut buf: [u8], flags: i32) -> std.os.KtlsRecv needs { std.os.Libc } fails { std.os.Errno }
```

Issues a single `recvmsg(2)` syscall on a Linux kTLS `Rx` socket, capturing the `SOL_TLS` / [`std.os.KTLS_GET_RECORD_TYPE`](std-os.html#std-os-KTLS_GET_RECORD_TYPE) control byte so callers can distinguish TLS 1.3 handshake, alert, and `KeyUpdate` records from application data.

<div class="ref-item" id="std-os-ktls_send_record"><a class="ref-name" href="#std-os-ktls_send_record">std.os.ktls_send_record</a></div>

```blood sig
pub fn std.os.ktls_send_record(fd: std.os.BorrowedFd, record_type: u8, bytes: [u8], flags: i32) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Issues a single `sendmsg(2)` syscall with `MSG_NOSIGNAL | flags` and an explicit `SOL_TLS` / [`std.os.KTLS_SET_RECORD_TYPE`](std-os.html#std-os-KTLS_SET_RECORD_TYPE) control byte on a Linux kTLS `Tx` socket (for example [`std.os.TLS_RECORD_ALERT`](std-os.html#std-os-TLS_RECORD_ALERT) or post-handshake [`std.os.TLS_RECORD_HANDSHAKE`](std-os.html#std-os-TLS_RECORD_HANDSHAKE) messages).

<div class="ref-item" id="std-os-KtlsCipher-key_len"><a class="ref-name" href="#std-os-KtlsCipher-key_len">std.os.KtlsCipher.key_len</a></div>

```blood sig
pub fn std.os.KtlsCipher.key_len(c: std.os.KtlsCipher) -> u64
```

Required key length in bytes for `c`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>Eq for std.os.KtlsCipher</code> <code>Eq for std.os.KtlsDir</code> <code>Eq for std.os.KtlsOutcome</code> <code>Eq for std.os.KtlsRecv</code> <code>Show for std.os.KtlsCipher</code> <code>Show for std.os.KtlsDir</code> <code>Show for std.os.KtlsOutcome</code></p>


## std/os/net.blood

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-os-TcpConnectStart"><a class="ref-name" href="#std-os-TcpConnectStart">std.os.TcpConnectStart</a></div>

```blood sig
pub enum std.os.TcpConnectStart
```

Outcome of starting a non-blocking TCP dial ([`std.os.tcp_connect_start`](std-os.html#std-os-tcp_connect_start)).

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-os-AF_INET"><a class="ref-name" href="#std-os-AF_INET">std.os.AF_INET</a></div>

```blood sig
pub const std.os.AF_INET: i32
```

<div class="ref-item" id="std-os-AF_INET6"><a class="ref-name" href="#std-os-AF_INET6">std.os.AF_INET6</a></div>

```blood sig
pub const std.os.AF_INET6: i32
```

<div class="ref-item" id="std-os-AF_UNSPEC"><a class="ref-name" href="#std-os-AF_UNSPEC">std.os.AF_UNSPEC</a></div>

```blood sig
pub const std.os.AF_UNSPEC: i32
```

Socket constants (`<sys/socket.h>`, `<netinet/in.h>`, `<netinet/tcp.h>`, `<sys/ioctl.h>`, `<poll.h>`, `<winsock2.h>`): one value where all platforms agree, else selected per target OS.

<div class="ref-item" id="std-os-FIONBIO"><a class="ref-name" href="#std-os-FIONBIO">std.os.FIONBIO</a></div>

```blood sig
pub const std.os.FIONBIO: u64
```

Non-blocking socket `ioctlsocket` command on Windows (and BSD `FIONBIO`).

<div class="ref-item" id="std-os-FIONREAD"><a class="ref-name" href="#std-os-FIONREAD">std.os.FIONREAD</a></div>

```blood sig
pub const std.os.FIONREAD: u64
```

<div class="ref-item" id="std-os-IPPROTO_TCP"><a class="ref-name" href="#std-os-IPPROTO_TCP">std.os.IPPROTO_TCP</a></div>

```blood sig
pub const std.os.IPPROTO_TCP: i32
```

<div class="ref-item" id="std-os-IPPROTO_UDP"><a class="ref-name" href="#std-os-IPPROTO_UDP">std.os.IPPROTO_UDP</a></div>

```blood sig
pub const std.os.IPPROTO_UDP: i32
```

UDP protocol number for `setsockopt`/`getsockopt` (identical on Linux, Darwin, and Windows).

<div class="ref-item" id="std-os-MSG_MORE"><a class="ref-name" href="#std-os-MSG_MORE">std.os.MSG_MORE</a></div>

```blood sig
pub const std.os.MSG_MORE: i32
```

Linux `send(2)` flag hinting that more data follows immediately so TCP delays pushing a partial segment (`0x8000`); `0` on Darwin and Windows.

<div class="ref-item" id="std-os-MSG_NOSIGNAL"><a class="ref-name" href="#std-os-MSG_NOSIGNAL">std.os.MSG_NOSIGNAL</a></div>

```blood sig
pub const std.os.MSG_NOSIGNAL: i32
```

Linux `send(2)` flag that suppresses `SIGPIPE` per call (`0x4000`); `0` on Darwin and Windows.

<div class="ref-item" id="std-os-POLLERR"><a class="ref-name" href="#std-os-POLLERR">std.os.POLLERR</a></div>

```blood sig
pub const std.os.POLLERR: i16
```

<div class="ref-item" id="std-os-POLLHUP"><a class="ref-name" href="#std-os-POLLHUP">std.os.POLLHUP</a></div>

```blood sig
pub const std.os.POLLHUP: i16
```

<div class="ref-item" id="std-os-POLLIN"><a class="ref-name" href="#std-os-POLLIN">std.os.POLLIN</a></div>

```blood sig
pub const std.os.POLLIN: i16
```

POSIX `poll` event bits (`<poll.h>`), the same numbers on Linux and Darwin.

<div class="ref-item" id="std-os-POLLOUT"><a class="ref-name" href="#std-os-POLLOUT">std.os.POLLOUT</a></div>

```blood sig
pub const std.os.POLLOUT: i16
```

<div class="ref-item" id="std-os-SHUT_WR"><a class="ref-name" href="#std-os-SHUT_WR">std.os.SHUT_WR</a></div>

```blood sig
pub const std.os.SHUT_WR: i32
```

`shutdown(2)` / Winsock `SD_SEND` how: reading (`0`), writing (`1`), both; identical on all 3 OSes.

<div class="ref-item" id="std-os-SIGPIPE"><a class="ref-name" href="#std-os-SIGPIPE">std.os.SIGPIPE</a></div>

```blood sig
pub const std.os.SIGPIPE: i32
```

<div class="ref-item" id="std-os-SO_ERROR"><a class="ref-name" href="#std-os-SO_ERROR">std.os.SO_ERROR</a></div>

```blood sig
pub const std.os.SO_ERROR: i32
```

The `errno` (or Winsock error on Windows) a failed non-blocking `connect` left for `SO_ERROR`.

<div class="ref-item" id="std-os-SO_EXCLUSIVEADDRUSE"><a class="ref-name" href="#std-os-SO_EXCLUSIVEADDRUSE">std.os.SO_EXCLUSIVEADDRUSE</a></div>

```blood sig
pub const std.os.SO_EXCLUSIVEADDRUSE: i32
```

Windows only (`((int)(~SO_REUSEADDR))` = `-5`): prevents active port hijacking on listeners.

<div class="ref-item" id="std-os-SO_MARK"><a class="ref-name" href="#std-os-SO_MARK">std.os.SO_MARK</a></div>

```blood sig
pub const std.os.SO_MARK: i32
```

Linux `SOL_SOCKET` option setting the netfilter/routing packet mark (`36`); `0` elsewhere.

<div class="ref-item" id="std-os-SO_NOSIGPIPE"><a class="ref-name" href="#std-os-SO_NOSIGPIPE">std.os.SO_NOSIGPIPE</a></div>

```blood sig
pub const std.os.SO_NOSIGPIPE: i32
```

Darwin only: suppresses `SIGPIPE` per socket; Linux passes `std.os.MSG_NOSIGNAL` on `send`.

<div class="ref-item" id="std-os-SO_NWRITE"><a class="ref-name" href="#std-os-SO_NWRITE">std.os.SO_NWRITE</a></div>

```blood sig
pub const std.os.SO_NWRITE: i32
```

Darwin only: bytes written and not yet acknowledged (`getsockopt`).

<div class="ref-item" id="std-os-SO_RCVBUF"><a class="ref-name" href="#std-os-SO_RCVBUF">std.os.SO_RCVBUF</a></div>

```blood sig
pub const std.os.SO_RCVBUF: i32
```

<div class="ref-item" id="std-os-SO_REUSEADDR"><a class="ref-name" href="#std-os-SO_REUSEADDR">std.os.SO_REUSEADDR</a></div>

```blood sig
pub const std.os.SO_REUSEADDR: i32
```

<div class="ref-item" id="std-os-SO_REUSEPORT"><a class="ref-name" href="#std-os-SO_REUSEPORT">std.os.SO_REUSEPORT</a></div>

```blood sig
pub const std.os.SO_REUSEPORT: i32
```

<div class="ref-item" id="std-os-SO_SNDBUF"><a class="ref-name" href="#std-os-SO_SNDBUF">std.os.SO_SNDBUF</a></div>

```blood sig
pub const std.os.SO_SNDBUF: i32
```

<div class="ref-item" id="std-os-SOCK_CLOEXEC"><a class="ref-name" href="#std-os-SOCK_CLOEXEC">std.os.SOCK_CLOEXEC</a></div>

```blood sig
pub const std.os.SOCK_CLOEXEC: i32
```

Asked of `socket` itself so a fork or exec between the call and a `fcntl` cannot leak the socket.

<div class="ref-item" id="std-os-SOCK_DGRAM"><a class="ref-name" href="#std-os-SOCK_DGRAM">std.os.SOCK_DGRAM</a></div>

```blood sig
pub const std.os.SOCK_DGRAM: i32
```

<div class="ref-item" id="std-os-SOCK_NONBLOCK"><a class="ref-name" href="#std-os-SOCK_NONBLOCK">std.os.SOCK_NONBLOCK</a></div>

```blood sig
pub const std.os.SOCK_NONBLOCK: i32
```

Asked of Linux `accept4` when a server wants a non-blocking peer socket atomically (`0` on Darwin/Windows).

<div class="ref-item" id="std-os-SOCK_STREAM"><a class="ref-name" href="#std-os-SOCK_STREAM">std.os.SOCK_STREAM</a></div>

```blood sig
pub const std.os.SOCK_STREAM: i32
```

<div class="ref-item" id="std-os-SOL_SOCKET"><a class="ref-name" href="#std-os-SOL_SOCKET">std.os.SOL_SOCKET</a></div>

```blood sig
pub const std.os.SOL_SOCKET: i32
```

<div class="ref-item" id="std-os-TCP_CONNECTION_INFO"><a class="ref-name" href="#std-os-TCP_CONNECTION_INFO">std.os.TCP_CONNECTION_INFO</a></div>

```blood sig
pub const std.os.TCP_CONNECTION_INFO: i32
```

<div class="ref-item" id="std-os-TCP_CORK"><a class="ref-name" href="#std-os-TCP_CORK">std.os.TCP_CORK</a></div>

```blood sig
pub const std.os.TCP_CORK: i32
```

Linux `IPPROTO_TCP` option to hold partial frames until uncorked (`3`); `0` elsewhere.

<div class="ref-item" id="std-os-TCP_DEFER_ACCEPT"><a class="ref-name" href="#std-os-TCP_DEFER_ACCEPT">std.os.TCP_DEFER_ACCEPT</a></div>

```blood sig
pub const std.os.TCP_DEFER_ACCEPT: i32
```

Linux `IPPROTO_TCP` listener option waking `accept` only once data arrives (`9`); `0` elsewhere.

<div class="ref-item" id="std-os-TCP_FASTOPEN"><a class="ref-name" href="#std-os-TCP_FASTOPEN">std.os.TCP_FASTOPEN</a></div>

```blood sig
pub const std.os.TCP_FASTOPEN: i32
```

`IPPROTO_TCP` TCP Fast Open option (`23` Linux, `261` Darwin, `15` Windows).

<div class="ref-item" id="std-os-TCP_INFO"><a class="ref-name" href="#std-os-TCP_INFO">std.os.TCP_INFO</a></div>

```blood sig
pub const std.os.TCP_INFO: i32
```

`getsockopt(IPPROTO_TCP, ..)` names for the connection's own counters: Linux's `struct tcp_info`, Darwin's `struct tcp_connection_info`.

<div class="ref-item" id="std-os-TCP_NODELAY"><a class="ref-name" href="#std-os-TCP_NODELAY">std.os.TCP_NODELAY</a></div>

```blood sig
pub const std.os.TCP_NODELAY: i32
```

<div class="ref-item" id="std-os-TCP_NOPUSH"><a class="ref-name" href="#std-os-TCP_NOPUSH">std.os.TCP_NOPUSH</a></div>

```blood sig
pub const std.os.TCP_NOPUSH: i32
```

Darwin `IPPROTO_TCP` counterpart to `TCP_CORK` (`4`); `0` elsewhere.

<div class="ref-item" id="std-os-TCP_NOTSENT_LOWAT"><a class="ref-name" href="#std-os-TCP_NOTSENT_LOWAT">std.os.TCP_NOTSENT_LOWAT</a></div>

```blood sig
pub const std.os.TCP_NOTSENT_LOWAT: i32
```

<div class="ref-item" id="std-os-TCP_QUICKACK"><a class="ref-name" href="#std-os-TCP_QUICKACK">std.os.TCP_QUICKACK</a></div>

```blood sig
pub const std.os.TCP_QUICKACK: i32
```

Linux `IPPROTO_TCP` one-shot option disabling delayed ACK (`12`, non-sticky); `0` elsewhere.

<div class="ref-item" id="std-os-TIOCOUTQ"><a class="ref-name" href="#std-os-TIOCOUTQ">std.os.TIOCOUTQ</a></div>

```blood sig
pub const std.os.TIOCOUTQ: u64
```

Bytes in the send queue: Linux answers `ioctl(TIOCOUTQ)`; Darwin has no `TIOCOUTQ` (it fails `ENXIO`) and uses `SO_NWRITE` instead.

<div class="ref-item" id="std-os-UDP_GRO"><a class="ref-name" href="#std-os-UDP_GRO">std.os.UDP_GRO</a></div>

```blood sig
pub const std.os.UDP_GRO: i32
```

Linux `IPPROTO_UDP` generic receive offload (GRO) toggle (`104`); `0` elsewhere.

<div class="ref-item" id="std-os-UDP_SEGMENT"><a class="ref-name" href="#std-os-UDP_SEGMENT">std.os.UDP_SEGMENT</a></div>

```blood sig
pub const std.os.UDP_SEGMENT: i32
```

Linux `IPPROTO_UDP` generic segmentation offload (GSO) segment size (`103`); `0` elsewhere.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-os-accept"><a class="ref-name" href="#std-os-accept">std.os.accept</a></div>

```blood sig
pub fn std.os.accept(listener: std.os.Fd) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

The next connection on `listener`, non-inheritable (`accept4(..., SOCK_CLOEXEC)` atomically on Linux; `fcntl(FD_CLOEXEC)` on Darwin; `SetHandleInformation(..., HANDLE_FLAG_INHERIT, 0)` on Windows) with `std.os.stream_options` set.

<div class="ref-item" id="std-os-accept_nonblocking"><a class="ref-name" href="#std-os-accept_nonblocking">std.os.accept_nonblocking</a></div>

```blood sig
pub fn std.os.accept_nonblocking(listener: std.os.Fd) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

The next connection on `listener`, non-inheritable and non-blocking (`accept4(..., SOCK_CLOEXEC | SOCK_NONBLOCK)` in one syscall on Linux; `accept` + `fcntl` on Darwin; `accept` + `SetHandleInformation` + `ioctlsocket(FIONBIO)` on Windows) with `stream_options` set.

<div class="ref-item" id="std-os-bind"><a class="ref-name" href="#std-os-bind">std.os.bind</a></div>

```blood sig
pub fn std.os.bind(fd: std.os.Fd, addr: std.sys.SocketAddr) needs { std.os.Libc } fails { std.os.Errno }
```

Binds socket `fd` to IPv4 or IPv6 `addr` (port `0` lets the kernel pick an ephemeral port).

<div class="ref-item" id="std-os-bytes_readable"><a class="ref-name" href="#std-os-bytes_readable">std.os.bytes_readable</a></div>

```blood sig
pub fn std.os.bytes_readable(fd: std.os.Fd) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Bytes waiting in `fd`'s receive queue, readable without blocking (`FIONREAD`), for a caller sizing its next read.

<div class="ref-item" id="std-os-connect_fd"><a class="ref-name" href="#std-os-connect_fd">std.os.connect_fd</a></div>

```blood sig
pub fn std.os.connect_fd(fd: std.os.Fd, addr: std.sys.SocketAddr) -> () needs { std.os.Libc } fails { std.os.Errno }
```

Connects an existing IPv4 (`AF_INET`) or IPv6 (`AF_INET6`) socket `fd` (stream or datagram) to `addr`, leaving `fd` open on failure.

<div class="ref-item" id="std-os-fcntl_nonblocking"><a class="ref-name" href="#std-os-fcntl_nonblocking">std.os.fcntl_nonblocking</a></div>

```blood sig
pub fn std.os.fcntl_nonblocking(raw: i32, nonblocking: bool) -> () needs { std.os.Libc } fails { std.os.Errno }
```

Sets (`nonblocking`) or clears `O_NONBLOCK` on `raw` through `fcntl` on POSIX or `ioctlsocket(FIONBIO)` on Windows, keeping every other flag.

<div class="ref-item" id="std-os-get_option"><a class="ref-name" href="#std-os-get_option">std.os.get_option</a></div>

```blood sig
pub fn std.os.get_option(fd: std.os.Fd, level: i32, name: i32) -> i32 needs { std.os.Libc } fails { std.os.Errno }
```

The integer socket option `name` at `level` (`SOL_SOCKET`, `IPPROTO_TCP`), read back through `getsockopt`: the other half of `std.os.set_option`, and how a dial or a send queue asks the kernel what it decided (`SO_ERROR`).

<div class="ref-item" id="std-os-htonl"><a class="ref-name" href="#std-os-htonl">std.os.htonl</a></div>

```blood sig
pub fn std.os.htonl(x: u32) -> u32
```

Converts a 32-bit integer between host and network byte order on little-endian targets.

<div class="ref-item" id="std-os-htons"><a class="ref-name" href="#std-os-htons">std.os.htons</a></div>

```blood sig
pub fn std.os.htons(x: u16) -> u16
```

Converts a 16-bit integer between host and network byte order on little-endian targets.

<div class="ref-item" id="std-os-peer_addr"><a class="ref-name" href="#std-os-peer_addr">std.os.peer_addr</a></div>

```blood sig
pub fn std.os.peer_addr(fd: std.os.Fd) -> u32 needs { std.os.Libc } fails { std.os.Errno }
```

The IPv4 peer address `fd` is connected to, in host byte order: `getpeername`'s `sin_addr`, which a reverse proxy puts in `X-Forwarded-For`.

<div class="ref-item" id="std-os-port_of"><a class="ref-name" href="#std-os-port_of">std.os.port_of</a></div>

```blood sig
pub fn std.os.port_of(fd: std.os.Fd) -> u16 needs { std.os.Libc } fails { std.os.Errno }
```

The port `fd` is bound to, as `getsockname` answers it: what a listener that took port `0` (an ephemeral port, chosen by the kernel) reports so the process that wants to dial it can.

<div class="ref-item" id="std-os-recv"><a class="ref-name" href="#std-os-recv">std.os.recv</a></div>

```blood sig
pub fn std.os.recv(fd: std.os.Fd, mut buf: [u8]) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Reads once from socket `fd` into `buf` (clamped to `0x7FFF_FFFF` on Windows via Winsock `recv`, or `std.os.read` on POSIX), retrying `EINTR`; `0` is clean EOF.

<div class="ref-item" id="std-os-recv_from_into"><a class="ref-name" href="#std-os-recv_from_into">std.os.recv_from_into</a></div>

```blood sig
pub fn std.os.recv_from_into(fd: std.os.Fd, mut into: std.bytes.Bytes, max: u64) -> std.sys.DatagramInfo needs { std.os.Libc } fails { std.os.Errno }
```

Receives one IPv4 or IPv6 datagram from socket `fd` onto the end of `into`, accepting at most `max` bytes.

<div class="ref-item" id="std-os-recv_from_slice"><a class="ref-name" href="#std-os-recv_from_slice">std.os.recv_from_slice</a></div>

```blood sig
pub fn std.os.recv_from_slice(fd: std.os.Fd, mut buf: [u8]) -> std.sys.DatagramInfo needs { std.os.Libc } fails { std.os.Errno }
```

Receives one IPv4 or IPv6 datagram from socket `fd` into `buf` (clamped to `std.os.IO_MAX`) through `recvfrom`, retrying `EINTR`, and answers its sender and how many bytes the kernel wrote (`0` is a valid empty datagram, not EOF).

<div class="ref-item" id="std-os-remaining_ms"><a class="ref-name" href="#std-os-remaining_ms">std.os.remaining_ms</a></div>

```blood sig
pub fn std.os.remaining_ms(deadline: u64, now: u64) -> i32
```

How many whole milliseconds a `poll` may still wait until the monotonic instant `deadline` (a `std.os.tcp_connect` deadline's clock reading) at `now`: rounded up, and `0` once the deadline has passed, which is what makes a deadline hold across a signal that interrupts the wait again and again.

<div class="ref-item" id="std-os-send"><a class="ref-name" href="#std-os-send">std.os.send</a></div>

```blood sig
pub fn std.os.send(fd: std.os.Fd, bytes: [u8]) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Writes once to socket `fd` from `bytes` (clamped to `std.os.IO_MAX` / `0x7FFF_FFFF` on Windows), retrying `EINTR` and passing `std.os.MSG_NOSIGNAL` on Linux so writing to a closed peer fails `EPIPE` without raising `SIGPIPE` even when `SIGPIPE` is `SIG_DFL`.

<div class="ref-item" id="std-os-send_all"><a class="ref-name" href="#std-os-send_all">std.os.send_all</a></div>

```blood sig
pub fn std.os.send_all(fd: std.os.Fd, bytes: [u8]) needs { std.os.Libc } fails { std.os.Errno }
```

Writes all of `bytes` to socket `fd` via `std.os.send` (`MSG_NOSIGNAL` on Linux; Darwin relies on `SO_NOSIGPIPE` set by `stream_options`; Windows uses Winsock `send`), continuing short writes and failing `EPIPE` on a zero-byte send.

<div class="ref-item" id="std-os-send_more"><a class="ref-name" href="#std-os-send_more">std.os.send_more</a></div>

```blood sig
pub fn std.os.send_more(fd: std.os.Fd, bytes: [u8]) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Like [`std.os.send`](std-os.html#std-os-send), also passing [`std.os.MSG_MORE`](std-os.html#std-os-MSG_MORE) on Linux so the kernel can coalesce this write with an immediately following `send` or `sendfile`.

<div class="ref-item" id="std-os-send_to"><a class="ref-name" href="#std-os-send_to">std.os.send_to</a></div>

```blood sig
pub fn std.os.send_to(fd: std.os.Fd, addr: std.sys.SocketAddr, bytes: [u8]) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Sends `bytes` as one whole IPv4 or IPv6 datagram on socket `fd` to `addr`, retrying `EINTR`.

<div class="ref-item" id="std-os-send_vectored2"><a class="ref-name" href="#std-os-send_vectored2">std.os.send_vectored2</a></div>

```blood sig
pub fn std.os.send_vectored2(fd: std.os.BorrowedFd, a: [u8], b: [u8]) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Writes `a` then `b` to stream socket `fd` in one scatter-gather syscall, returning how many bytes the kernel took (fewer than `a.len + b.len` when the socket buffer filled), retrying `EINTR` and passing `std.os.MSG_NOSIGNAL` on Linux so a closed peer fails `EPIPE` without raising `SIGPIPE`.

<div class="ref-item" id="std-os-sendfile"><a class="ref-name" href="#std-os-sendfile">std.os.sendfile</a></div>

```blood sig
pub fn std.os.sendfile(sock: std.os.BorrowedFd, file: std.os.BorrowedFd, offset: u64, len: u64) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Sends up to `len` bytes of regular file `file` starting at `offset` to stream socket `sock`, returning how many bytes this call moved (fewer at end of file or when the socket buffer fills), without moving either descriptor's own offset.

<div class="ref-item" id="std-os-set_nonblocking"><a class="ref-name" href="#std-os-set_nonblocking">std.os.set_nonblocking</a></div>

```blood sig
pub fn std.os.set_nonblocking(fd: std.os.Fd) -> () needs { std.os.Libc } fails { std.os.Errno }
```

Makes reads, writes and accepts on `fd` fail `EAGAIN` instead of waiting (`O_NONBLOCK` / `FIONBIO`).

<div class="ref-item" id="std-os-set_option"><a class="ref-name" href="#std-os-set_option">std.os.set_option</a></div>

```blood sig
pub fn std.os.set_option(fd: std.os.Fd, level: i32, name: i32, value: i32) needs { std.os.Libc } fails { std.os.Errno }
```

<div class="ref-item" id="std-os-shutdown_write"><a class="ref-name" href="#std-os-shutdown_write">std.os.shutdown_write</a></div>

```blood sig
pub fn std.os.shutdown_write(fd: std.os.Fd) needs { std.os.Libc } fails { std.os.Errno }
```

Ends our side of stream socket fd: the peer reads every queued byte, then a clean EOF.

<div class="ref-item" id="std-os-sockaddr_decode"><a class="ref-name" href="#std-os-sockaddr_decode">std.os.sockaddr_decode</a></div>

```blood sig
pub fn std.os.sockaddr_decode(peer: std.os.SockAddrIn, peer_len: u32) -> std.sys.SocketAddr fails { std.os.Errno }
```

Decodes an `AF_INET` or `AF_INET6` `struct sockaddr` for the current target OS.

<div class="ref-item" id="std-os-sockaddr_decode_for"><a class="ref-name" href="#std-os-sockaddr_decode_for">std.os.sockaddr_decode_for</a></div>

```blood sig
pub fn std.os.sockaddr_decode_for(os: u8, peer: std.os.SockAddrIn, peer_len: u32) -> std.sys.SocketAddr fails { std.os.Errno }
```

Decodes an `AF_INET` (`>= 16` bytes) or `AF_INET6` (`>= 28` bytes) `struct sockaddr` packed into `peer` for target OS `os`, failing `EAFNOSUPPORT` for any other family or short length.

<div class="ref-item" id="std-os-sockaddr_encode"><a class="ref-name" href="#std-os-sockaddr_encode">std.os.sockaddr_encode</a></div>

```blood sig
pub fn std.os.sockaddr_encode(addr: std.sys.SocketAddr) -> (std.os.SockAddrIn, u32)
```

Encodes `addr` into a `struct sockaddr_in` (`16` bytes) or `struct sockaddr_in6` (`28` bytes) packed into [`std.os.SockAddrIn`](std-os.html#std-os-SockAddrIn) for the current target OS, returning `(storage, len)`.

<div class="ref-item" id="std-os-sockaddr_in"><a class="ref-name" href="#std-os-sockaddr_in">std.os.sockaddr_in</a></div>

```blood sig
pub fn std.os.sockaddr_in(port: u16, addr: u32) -> std.os.SockAddrIn
```

`struct sockaddr_in` for IPv4 `addr` and `port`, both already in network byte order.

<div class="ref-item" id="std-os-sockaddr_in_for"><a class="ref-name" href="#std-os-sockaddr_in_for">std.os.sockaddr_in_for</a></div>

```blood sig
pub fn std.os.sockaddr_in_for(os: u8, port: u16, addr: u32) -> std.os.SockAddrIn
```

`struct sockaddr_in` for target OS `os` (`0` Linux, `1` macOS, `2` Windows) with IPv4 `addr` and `port` already in network byte order.

<div class="ref-item" id="std-os-sockaddr_in6"><a class="ref-name" href="#std-os-sockaddr_in6">std.os.sockaddr_in6</a></div>

```blood sig
pub fn std.os.sockaddr_in6(port: u16, addr: [u8; 16], scope_id: u32) -> std.os.SockAddrIn
```

`struct sockaddr_in6` packed into the 128-byte [`std.os.SockAddrIn`](std-os.html#std-os-SockAddrIn) storage for the current target OS.

<div class="ref-item" id="std-os-sockaddr_in6_decode_for"><a class="ref-name" href="#std-os-sockaddr_in6_decode_for">std.os.sockaddr_in6_decode_for</a></div>

```blood sig
pub fn std.os.sockaddr_in6_decode_for(os: u8, peer: std.os.SockAddrIn, peer_len: u32) -> std.sys.SocketAddr fails { std.os.Errno }
```

Decodes a `struct sockaddr_in6` packed into `peer` for target OS `os` (`0` Linux, `1` macOS, `2` Windows), rejecting lengths below `28` or mismatched address families with `EAFNOSUPPORT`.

<div class="ref-item" id="std-os-sockaddr_in6_for"><a class="ref-name" href="#std-os-sockaddr_in6_for">std.os.sockaddr_in6_for</a></div>

```blood sig
pub fn std.os.sockaddr_in6_for(os: u8, port: u16, addr: [u8; 16], scope_id: u32) -> std.os.SockAddrIn
```

`struct sockaddr_in6` packed into the 128-byte [`std.os.SockAddrIn`](std-os.html#std-os-SockAddrIn) storage for target OS `os` (`0` Linux, `1` macOS, `2` Windows).

<div class="ref-item" id="std-os-socket_of"><a class="ref-name" href="#std-os-socket_of">std.os.socket_of</a></div>

```blood sig
pub fn std.os.socket_of(ty: i32) -> i32 needs { std.os.Libc } fails { std.os.Errno }
```

<div class="ref-item" id="std-os-socket_of_v6"><a class="ref-name" href="#std-os-socket_of_v6">std.os.socket_of_v6</a></div>

```blood sig
pub fn std.os.socket_of_v6(ty: i32) -> i32 needs { std.os.Libc } fails { std.os.Errno }
```

An IPv6 (`AF_INET6`) socket descriptor of `SOCK_*` type `ty`, non-inheritable (`SOCK_CLOEXEC` / `FD_CLOEXEC` on POSIX, `WSA_FLAG_OVERLAPPED | WSA_FLAG_NO_HANDLE_INHERIT` on Windows).

<div class="ref-item" id="std-os-socket_stream"><a class="ref-name" href="#std-os-socket_stream">std.os.socket_stream</a></div>

```blood sig
pub fn std.os.socket_stream() -> i32 needs { std.os.Libc } fails { std.os.Errno }
```

A stream socket descriptor, the first step of every dial and listen.

<div class="ref-item" id="std-os-stream_options"><a class="ref-name" href="#std-os-stream_options">std.os.stream_options</a></div>

```blood sig
pub fn std.os.stream_options(fd: std.os.Fd) needs { std.os.Libc } fails { std.os.Errno }
```

A connected stream socket's write side: `TCP_NODELAY`, and `SO_NOSIGPIPE` on Darwin only.

<div class="ref-item" id="std-os-tcp_connect"><a class="ref-name" href="#std-os-tcp_connect">std.os.tcp_connect</a></div>

```blood sig
pub fn std.os.tcp_connect(addr: u32, port: u16, timeout: Option<std.os.Timespec>) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

Dials IPv4 `addr` (host byte order) and `port` and returns a blocking stream socket with `std.os.stream_options` set, the client half of `std.os.tcp_listen` and `std.os.accept`.

<div class="ref-item" id="std-os-tcp_connect_addr"><a class="ref-name" href="#std-os-tcp_connect_addr">std.os.tcp_connect_addr</a></div>

```blood sig
pub fn std.os.tcp_connect_addr(addr: std.sys.SocketAddr, timeout: Option<std.os.Timespec>) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

Dials IPv4 or IPv6 `addr` and returns a blocking stream socket with [`std.os.stream_options`](std-os.html#std-os-stream_options) set, the client half of [`std.os.tcp_listen_with`](std-os.html#std-os-tcp_listen_with) and [`std.os.accept`](std-os.html#std-os-accept).

<div class="ref-item" id="std-os-tcp_connect_finish"><a class="ref-name" href="#std-os-tcp_connect_finish">std.os.tcp_connect_finish</a></div>

```blood sig
pub fn std.os.tcp_connect_finish(fd: std.os.Fd) -> () needs { std.os.Libc } fails { std.os.Errno }
```

Finishes an `InProgress` socket from [`std.os.tcp_connect_start`](std-os.html#std-os-tcp_connect_start) once writable: reads `SO_ERROR` (failing with that errno if non-zero, or with the `getsockopt` errno itself) and applies [`std.os.stream_options`](std-os.html#std-os-stream_options) (`TCP_NODELAY`, and `SO_NOSIGPIPE` on Darwin), preserving non-blocking mode.

<div class="ref-item" id="std-os-tcp_connect_start"><a class="ref-name" href="#std-os-tcp_connect_start">std.os.tcp_connect_start</a></div>

```blood sig
pub fn std.os.tcp_connect_start(addr: std.sys.SocketAddr) -> std.os.TcpConnectStart needs { std.os.Libc } fails { std.os.Errno }
```

Opens a non-blocking, close-on-exec IPv4 (`AF_INET`) or IPv6 (`AF_INET6`) TCP socket and starts connecting to `addr`.

<div class="ref-item" id="std-os-tcp_listen"><a class="ref-name" href="#std-os-tcp_listen">std.os.tcp_listen</a></div>

```blood sig
pub fn std.os.tcp_listen(addr: u32, port: u16, backlog: i32) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

A listening TCP socket on IPv4 `addr` (host byte order; `0` is every interface) and `port`: `socket`, `SO_REUSEADDR` (POSIX) / `SO_EXCLUSIVEADDRUSE` (Windows), `bind`, then `listen` with `backlog`.

<div class="ref-item" id="std-os-tcp_listen_reuseport"><a class="ref-name" href="#std-os-tcp_listen_reuseport">std.os.tcp_listen_reuseport</a></div>

```blood sig
pub fn std.os.tcp_listen_reuseport(addr: u32, port: u16, backlog: i32) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

A listening TCP socket on IPv4 `addr:port` with both `SO_REUSEADDR` and `SO_REUSEPORT` enabled so multiple reactor shards can accept concurrently on independent kernel queues.

<div class="ref-item" id="std-os-tcp_listen_with"><a class="ref-name" href="#std-os-tcp_listen_with">std.os.tcp_listen_with</a></div>

```blood sig
pub fn std.os.tcp_listen_with(addr: std.sys.SocketAddr, options: std.sys.ListenOptions) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

Opens a listening IPv4 (`AF_INET`) or IPv6 (`AF_INET6`) TCP socket on `addr` under `options`.

<div class="ref-item" id="std-os-timeout_ms"><a class="ref-name" href="#std-os-timeout_ms">std.os.timeout_ms</a></div>

```blood sig
pub fn std.os.timeout_ms(timeout: Option<std.os.Timespec>) -> i32
```

`timeout` in whole milliseconds rounded up (what `poll` and `epoll_wait` take): `-1` for none, `0` for `sec < 0` or `sec == 0` with `nsec <= 0`, and `1` for positive sub-millisecond values (`sec == 0`, `0 < nsec < 1_000_000`).


## std/os/poll.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="std-os-EpollSys"><a class="ref-name" href="#std-os-EpollSys">std.os.EpollSys</a></div>

```blood sig
pub shareable extern service std.os.EpollSys
```

Linux `epoll`, `eventfd` and `signalfd` system calls backing `std.sys.Poll` and `std.os.epoll_wait_kevents` (MT-Safe kernel descriptor ops, so scoped workers may signal `eventfd`).

<div class="ref-item" id="std-os-KqueueSys"><a class="ref-name" href="#std-os-KqueueSys">std.os.KqueueSys</a></div>

```blood sig
pub shareable extern service std.os.KqueueSys
```

Darwin `kqueue` and `kevent64` system calls backing `std.sys.Poll` (MT-Safe kernel descriptor ops touching no process-global state, so scoped workers may trigger `EVFILT_USER`).

<div class="ref-item" id="std-os-UnameSys"><a class="ref-name" href="#std-os-UnameSys">std.os.UnameSys</a></div>

```blood sig
pub shareable extern service std.os.UnameSys
```

`uname(2)`, which names the running kernel and CPU (MT-Safe: writes only into `name`).

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-os-DarwinSigaction"><a class="ref-name" href="#std-os-DarwinSigaction">std.os.DarwinSigaction</a></div>

```blood sig
pub struct std.os.DarwinSigaction
```

Darwin `struct sigaction` (`16` bytes, 8-aligned): `sa_handler` at 0, `sa_mask` (`sigset_t` = `u32`) at 8, and `sa_flags` (`i32`) at 12.

<div class="ref-item" id="std-os-EpollEntry"><a class="ref-name" href="#std-os-EpollEntry">std.os.EpollEntry</a></div>

```blood sig
pub struct std.os.EpollEntry
```

One `struct epoll_event` as four 32-bit words, the shape the kernel reads through a pointer: x86_64 copies 12 bytes (`events`, then `data`), aarch64 copies 16 (`events`, a pad word, then `data`).

<div class="ref-item" id="std-os-EpollEvents"><a class="ref-name" href="#std-os-EpollEvents">std.os.EpollEvents</a></div>

```blood sig
pub struct std.os.EpollEvents
```

The room 64 `epoll_event`s take: 768 bytes on x86_64, 1024 on aarch64, so the buffer is always the larger and [`std.os.epoll_layout`](std-os.html#std-os-epoll_layout) reads the kernel's own stride back.

<div class="ref-item" id="std-os-EpollEvents512"><a class="ref-name" href="#std-os-EpollEvents512">std.os.EpollEvents512</a></div>

```blood sig
pub struct std.os.EpollEvents512
```

The room 512 `epoll_event`s take: 6144 bytes on x86_64, 8192 on aarch64, so the buffer is always the larger and [`std.os.epoll_layout`](std-os.html#std-os-epoll_layout) reads the kernel's own stride back.

<div class="ref-item" id="std-os-EpollLayout"><a class="ref-name" href="#std-os-EpollLayout">std.os.EpollLayout</a></div>

```blood sig
pub struct std.os.EpollLayout
```

How one `epoll_event` sits in [`std.os.EpollEvents`](std-os.html#std-os-EpollEvents), in 32-bit words: `stride` from one event to the next, `data_at` the word holding `data`'s low half.

<div class="ref-item" id="std-os-EventFdBuf"><a class="ref-name" href="#std-os-EventFdBuf">std.os.EventFdBuf</a></div>

```blood sig
pub struct std.os.EventFdBuf
```

8-byte host-endian counter buffer for Linux `eventfd(2)` stack reads and writes (zero heap).

<div class="ref-item" id="std-os-KeventBatch64"><a class="ref-name" href="#std-os-KeventBatch64">std.os.KeventBatch64</a></div>

```blood sig
pub struct std.os.KeventBatch64
```

Contiguous 64-slot `Kevent64` batch (`3072` bytes, 8-aligned) passed by pointer to `kevent64`, matching Linux `epoll`'s 64-event wait batch.

<div class="ref-item" id="std-os-KeventBatch8"><a class="ref-name" href="#std-os-KeventBatch8">std.os.KeventBatch8</a></div>

```blood sig
pub struct std.os.KeventBatch8
```

Contiguous 8-slot `Kevent64` batch (`384` bytes, 8-aligned) passed by pointer to `kevent64`.

<div class="ref-item" id="std-os-LinuxSigaction"><a class="ref-name" href="#std-os-LinuxSigaction">std.os.LinuxSigaction</a></div>

```blood sig
pub struct std.os.LinuxSigaction
```

Linux glibc `struct sigaction` (`152` bytes, 8-aligned): `sa_handler` at 0, `sa_mask` (`128` bytes) at 8, `sa_flags` at 136, and `sa_restorer` at 144.

<div class="ref-item" id="std-os-SignalfdSiginfo"><a class="ref-name" href="#std-os-SignalfdSiginfo">std.os.SignalfdSiginfo</a></div>

```blood sig
pub struct std.os.SignalfdSiginfo
```

128-byte buffer for Linux's `struct signalfd_siginfo` (`<sys/signalfd.h>`), read whole with one `read`; `ssi_signo`, the `u32` at byte 0, is `words[0]`.

<div class="ref-item" id="std-os-UtsName"><a class="ref-name" href="#std-os-UtsName">std.os.UtsName</a></div>

```blood sig
pub struct std.os.UtsName
```

`struct utsname` room for both kernels' shapes: Linux writes six 65-byte fields (390 bytes) and Darwin five 256-byte ones (1280), so the buffer takes the larger and [`std.os.uts_arch`](std-os.html#std-os-uts_arch) reads `machine` at that kernel's offset.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-os-CpuArch"><a class="ref-name" href="#std-os-CpuArch">std.os.CpuArch</a></div>

```blood sig
pub enum std.os.CpuArch
```

The CPU a host runs: the kernel records std reads differ between them.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-os-CLOCK_MONOTONIC"><a class="ref-name" href="#std-os-CLOCK_MONOTONIC">std.os.CLOCK_MONOTONIC</a></div>

```blood sig
pub const std.os.CLOCK_MONOTONIC: i32
```

<time.h>'s `CLOCK_MONOTONIC`: 1 on Linux, 6 on Darwin.

<div class="ref-item" id="std-os-CLOCK_UPTIME_RAW"><a class="ref-name" href="#std-os-CLOCK_UPTIME_RAW">std.os.CLOCK_UPTIME_RAW</a></div>

```blood sig
pub const std.os.CLOCK_UPTIME_RAW: i32
```

Darwin `<time.h>`'s `CLOCK_UPTIME_RAW` (8): matches `mach_absolute_time()` (~41 ns ticks on Apple Silicon) and pauses while the system is asleep, matching Linux `CLOCK_MONOTONIC`.

<div class="ref-item" id="std-os-EFD_CLOEXEC"><a class="ref-name" href="#std-os-EFD_CLOEXEC">std.os.EFD_CLOEXEC</a></div>

```blood sig
pub const std.os.EFD_CLOEXEC: i32
```

`<sys/eventfd.h>` creation flags (`EFD_CLOEXEC == O_CLOEXEC`, `EFD_NONBLOCK == O_NONBLOCK`).

<div class="ref-item" id="std-os-EFD_NONBLOCK"><a class="ref-name" href="#std-os-EFD_NONBLOCK">std.os.EFD_NONBLOCK</a></div>

```blood sig
pub const std.os.EFD_NONBLOCK: i32
```

<div class="ref-item" id="std-os-EFD_NONBLOCK_CLOEXEC"><a class="ref-name" href="#std-os-EFD_NONBLOCK_CLOEXEC">std.os.EFD_NONBLOCK_CLOEXEC</a></div>

```blood sig
pub const std.os.EFD_NONBLOCK_CLOEXEC: i32
```

<div class="ref-item" id="std-os-EP_FD_LIMIT"><a class="ref-name" href="#std-os-EP_FD_LIMIT">std.os.EP_FD_LIMIT</a></div>

```blood sig
pub const std.os.EP_FD_LIMIT: u64
```

<div class="ref-item" id="std-os-EP_FD_MASK"><a class="ref-name" href="#std-os-EP_FD_MASK">std.os.EP_FD_MASK</a></div>

```blood sig
pub const std.os.EP_FD_MASK: u64
```

<div class="ref-item" id="std-os-EP_FD_SHIFT"><a class="ref-name" href="#std-os-EP_FD_SHIFT">std.os.EP_FD_SHIFT</a></div>

```blood sig
pub const std.os.EP_FD_SHIFT: u64
```

<div class="ref-item" id="std-os-EP_UDATA"><a class="ref-name" href="#std-os-EP_UDATA">std.os.EP_UDATA</a></div>

```blood sig
pub const std.os.EP_UDATA: u64
```

An `EpollEvent.data` word is `udata` in bits 0..=31 and the descriptor in bits 32..=61 (bits 62..=63 stay zero).

<div class="ref-item" id="std-os-EPOLL_CLOEXEC"><a class="ref-name" href="#std-os-EPOLL_CLOEXEC">std.os.EPOLL_CLOEXEC</a></div>

```blood sig
pub const std.os.EPOLL_CLOEXEC: i32
```

`<sys/epoll.h>`.

<div class="ref-item" id="std-os-EPOLL_CTL_ADD"><a class="ref-name" href="#std-os-EPOLL_CTL_ADD">std.os.EPOLL_CTL_ADD</a></div>

```blood sig
pub const std.os.EPOLL_CTL_ADD: i32
```

<div class="ref-item" id="std-os-EPOLL_CTL_DEL"><a class="ref-name" href="#std-os-EPOLL_CTL_DEL">std.os.EPOLL_CTL_DEL</a></div>

```blood sig
pub const std.os.EPOLL_CTL_DEL: i32
```

<div class="ref-item" id="std-os-EPOLL_CTL_MOD"><a class="ref-name" href="#std-os-EPOLL_CTL_MOD">std.os.EPOLL_CTL_MOD</a></div>

```blood sig
pub const std.os.EPOLL_CTL_MOD: i32
```

<div class="ref-item" id="std-os-EPOLLERR"><a class="ref-name" href="#std-os-EPOLLERR">std.os.EPOLLERR</a></div>

```blood sig
pub const std.os.EPOLLERR: u32
```

<div class="ref-item" id="std-os-EPOLLET"><a class="ref-name" href="#std-os-EPOLLET">std.os.EPOLLET</a></div>

```blood sig
pub const std.os.EPOLLET: u32
```

<div class="ref-item" id="std-os-EPOLLHUP"><a class="ref-name" href="#std-os-EPOLLHUP">std.os.EPOLLHUP</a></div>

```blood sig
pub const std.os.EPOLLHUP: u32
```

<div class="ref-item" id="std-os-EPOLLIN"><a class="ref-name" href="#std-os-EPOLLIN">std.os.EPOLLIN</a></div>

```blood sig
pub const std.os.EPOLLIN: u32
```

<div class="ref-item" id="std-os-EPOLLONESHOT"><a class="ref-name" href="#std-os-EPOLLONESHOT">std.os.EPOLLONESHOT</a></div>

```blood sig
pub const std.os.EPOLLONESHOT: u32
```

<div class="ref-item" id="std-os-EPOLLOUT"><a class="ref-name" href="#std-os-EPOLLOUT">std.os.EPOLLOUT</a></div>

```blood sig
pub const std.os.EPOLLOUT: u32
```

<div class="ref-item" id="std-os-EPOLLRDHUP"><a class="ref-name" href="#std-os-EPOLLRDHUP">std.os.EPOLLRDHUP</a></div>

```blood sig
pub const std.os.EPOLLRDHUP: u32
```

<div class="ref-item" id="std-os-EV_ADD"><a class="ref-name" href="#std-os-EV_ADD">std.os.EV_ADD</a></div>

```blood sig
pub const std.os.EV_ADD: u16
```

`Kevent64.flags` bits: what a change does (`EV_ADD` ..

<div class="ref-item" id="std-os-EV_CLEAR"><a class="ref-name" href="#std-os-EV_CLEAR">std.os.EV_CLEAR</a></div>

```blood sig
pub const std.os.EV_CLEAR: u16
```

<div class="ref-item" id="std-os-EV_DELETE"><a class="ref-name" href="#std-os-EV_DELETE">std.os.EV_DELETE</a></div>

```blood sig
pub const std.os.EV_DELETE: u16
```

<div class="ref-item" id="std-os-EV_DISABLE"><a class="ref-name" href="#std-os-EV_DISABLE">std.os.EV_DISABLE</a></div>

```blood sig
pub const std.os.EV_DISABLE: u16
```

<div class="ref-item" id="std-os-EV_ENABLE"><a class="ref-name" href="#std-os-EV_ENABLE">std.os.EV_ENABLE</a></div>

```blood sig
pub const std.os.EV_ENABLE: u16
```

<div class="ref-item" id="std-os-EV_EOF"><a class="ref-name" href="#std-os-EV_EOF">std.os.EV_EOF</a></div>

```blood sig
pub const std.os.EV_EOF: u16
```

<div class="ref-item" id="std-os-EV_ERROR"><a class="ref-name" href="#std-os-EV_ERROR">std.os.EV_ERROR</a></div>

```blood sig
pub const std.os.EV_ERROR: u16
```

<div class="ref-item" id="std-os-EV_ONESHOT"><a class="ref-name" href="#std-os-EV_ONESHOT">std.os.EV_ONESHOT</a></div>

```blood sig
pub const std.os.EV_ONESHOT: u16
```

<div class="ref-item" id="std-os-EVFILT_READ"><a class="ref-name" href="#std-os-EVFILT_READ">std.os.EVFILT_READ</a></div>

```blood sig
pub const std.os.EVFILT_READ: i16
```

`Kevent64.filter` values (`<sys/event.h>`): negative constants, never a bitmask, so arming read and write on one descriptor takes two changes.

<div class="ref-item" id="std-os-EVFILT_SIGNAL"><a class="ref-name" href="#std-os-EVFILT_SIGNAL">std.os.EVFILT_SIGNAL</a></div>

```blood sig
pub const std.os.EVFILT_SIGNAL: i16
```

<div class="ref-item" id="std-os-EVFILT_TIMER"><a class="ref-name" href="#std-os-EVFILT_TIMER">std.os.EVFILT_TIMER</a></div>

```blood sig
pub const std.os.EVFILT_TIMER: i16
```

Darwin's kernel timer filter, kept for ABI checks only: std arms no kernel timers, and the Linux `epoll` layer refuses it with `EINVAL` (see [`std.sys.TimerHeap`](std-sys.html#std-sys-TimerHeap)).

<div class="ref-item" id="std-os-EVFILT_USER"><a class="ref-name" href="#std-os-EVFILT_USER">std.os.EVFILT_USER</a></div>

```blood sig
pub const std.os.EVFILT_USER: i16
```

User-triggered wakeup filter (`<sys/event.h>`): triggered cross-thread with [`std.os.NOTE_TRIGGER`](std-os.html#std-os-NOTE_TRIGGER).

<div class="ref-item" id="std-os-EVFILT_WRITE"><a class="ref-name" href="#std-os-EVFILT_WRITE">std.os.EVFILT_WRITE</a></div>

```blood sig
pub const std.os.EVFILT_WRITE: i16
```

<div class="ref-item" id="std-os-KEVENT_FLAG_ERROR_EVENTS"><a class="ref-name" href="#std-os-KEVENT_FLAG_ERROR_EVENTS">std.os.KEVENT_FLAG_ERROR_EVENTS</a></div>

```blood sig
pub const std.os.KEVENT_FLAG_ERROR_EVENTS: u32
```

`kevent64` `flags` bit (`<sys/event.h>`): apply `changelist` and emit only `EV_ERROR` receipts.

<div class="ref-item" id="std-os-LINUX_SIGSET_BYTES"><a class="ref-name" href="#std-os-LINUX_SIGSET_BYTES">std.os.LINUX_SIGSET_BYTES</a></div>

```blood sig
pub const std.os.LINUX_SIGSET_BYTES: i64
```

Size in bytes of Linux's kernel `sigset_t` on 64-bit `x86_64` and `aarch64`.

<div class="ref-item" id="std-os-MACHINE_AARCH64"><a class="ref-name" href="#std-os-MACHINE_AARCH64">std.os.MACHINE_AARCH64</a></div>

```blood sig
pub const std.os.MACHINE_AARCH64: [str; 2]
```

<div class="ref-item" id="std-os-MACHINE_X86_64"><a class="ref-name" href="#std-os-MACHINE_X86_64">std.os.MACHINE_X86_64</a></div>

```blood sig
pub const std.os.MACHINE_X86_64: [str; 2]
```

The names a CPU answers to: `uname(2)`'s `machine` field spells each architecture both ways, so its reader takes this one table.

<div class="ref-item" id="std-os-NOTE_ABSOLUTE"><a class="ref-name" href="#std-os-NOTE_ABSOLUTE">std.os.NOTE_ABSOLUTE</a></div>

```blood sig
pub const std.os.NOTE_ABSOLUTE: u32
```

<div class="ref-item" id="std-os-NOTE_BACKGROUND"><a class="ref-name" href="#std-os-NOTE_BACKGROUND">std.os.NOTE_BACKGROUND</a></div>

```blood sig
pub const std.os.NOTE_BACKGROUND: u32
```

<div class="ref-item" id="std-os-NOTE_CRITICAL"><a class="ref-name" href="#std-os-NOTE_CRITICAL">std.os.NOTE_CRITICAL</a></div>

```blood sig
pub const std.os.NOTE_CRITICAL: u32
```

<div class="ref-item" id="std-os-NOTE_FFNOP"><a class="ref-name" href="#std-os-NOTE_FFNOP">std.os.NOTE_FFNOP</a></div>

```blood sig
pub const std.os.NOTE_FFNOP: u32
```

`Kevent64.fflags` for [`std.os.EVFILT_USER`](std-os.html#std-os-EVFILT_USER) (`<sys/event.h>`).

<div class="ref-item" id="std-os-NOTE_LEEWAY"><a class="ref-name" href="#std-os-NOTE_LEEWAY">std.os.NOTE_LEEWAY</a></div>

```blood sig
pub const std.os.NOTE_LEEWAY: u32
```

<div class="ref-item" id="std-os-NOTE_MACH_CONTINUOUS_TIME"><a class="ref-name" href="#std-os-NOTE_MACH_CONTINUOUS_TIME">std.os.NOTE_MACH_CONTINUOUS_TIME</a></div>

```blood sig
pub const std.os.NOTE_MACH_CONTINUOUS_TIME: u32
```

<div class="ref-item" id="std-os-NOTE_MACHTIME"><a class="ref-name" href="#std-os-NOTE_MACHTIME">std.os.NOTE_MACHTIME</a></div>

```blood sig
pub const std.os.NOTE_MACHTIME: u32
```

<div class="ref-item" id="std-os-NOTE_NSECONDS"><a class="ref-name" href="#std-os-NOTE_NSECONDS">std.os.NOTE_NSECONDS</a></div>

```blood sig
pub const std.os.NOTE_NSECONDS: u32
```

<div class="ref-item" id="std-os-NOTE_SECONDS"><a class="ref-name" href="#std-os-NOTE_SECONDS">std.os.NOTE_SECONDS</a></div>

```blood sig
pub const std.os.NOTE_SECONDS: u32
```

`Kevent64.fflags` timer unit and coalescing flags (`<sys/event.h>`); `0` is milliseconds.

<div class="ref-item" id="std-os-NOTE_TRIGGER"><a class="ref-name" href="#std-os-NOTE_TRIGGER">std.os.NOTE_TRIGGER</a></div>

```blood sig
pub const std.os.NOTE_TRIGGER: u32
```

<div class="ref-item" id="std-os-NOTE_USECONDS"><a class="ref-name" href="#std-os-NOTE_USECONDS">std.os.NOTE_USECONDS</a></div>

```blood sig
pub const std.os.NOTE_USECONDS: u32
```

<div class="ref-item" id="std-os-SFD_CLOEXEC"><a class="ref-name" href="#std-os-SFD_CLOEXEC">std.os.SFD_CLOEXEC</a></div>

```blood sig
pub const std.os.SFD_CLOEXEC: i32
```

`<sys/signalfd.h>` creation flags (`SFD_CLOEXEC == O_CLOEXEC`, `SFD_NONBLOCK == O_NONBLOCK`).

<div class="ref-item" id="std-os-SFD_NONBLOCK"><a class="ref-name" href="#std-os-SFD_NONBLOCK">std.os.SFD_NONBLOCK</a></div>

```blood sig
pub const std.os.SFD_NONBLOCK: i32
```

<div class="ref-item" id="std-os-SFD_NONBLOCK_CLOEXEC"><a class="ref-name" href="#std-os-SFD_NONBLOCK_CLOEXEC">std.os.SFD_NONBLOCK_CLOEXEC</a></div>

```blood sig
pub const std.os.SFD_NONBLOCK_CLOEXEC: i32
```

<div class="ref-item" id="std-os-SIG_DFL"><a class="ref-name" href="#std-os-SIG_DFL">std.os.SIG_DFL</a></div>

```blood sig
pub const std.os.SIG_DFL: u64
```

`signal(2)` handler for the default action.

<div class="ref-item" id="std-os-SIG_IGN"><a class="ref-name" href="#std-os-SIG_IGN">std.os.SIG_IGN</a></div>

```blood sig
pub const std.os.SIG_IGN: u64
```

`signal(2)` handler that ignores a signal, the same number on Darwin and Linux.

<div class="ref-item" id="std-os-SIG_UNBLOCK"><a class="ref-name" href="#std-os-SIG_UNBLOCK">std.os.SIG_UNBLOCK</a></div>

```blood sig
pub const std.os.SIG_UNBLOCK: i32
```

`sigprocmask`'s "remove these from the mask", beside [`std.sys.SIG_BLOCK`](std-sys.html#std-sys-SIG_BLOCK) and [`std.sys.SIG_SETMASK`](std-sys.html#std-sys-SIG_SETMASK).

<div class="ref-item" id="std-os-SIGCHLD"><a class="ref-name" href="#std-os-SIGCHLD">std.os.SIGCHLD</a></div>

```blood sig
pub const std.os.SIGCHLD: i32
```

A child stopped or exited; ignoring it makes the kernel reap exited children.

<div class="ref-item" id="std-os-SIGCONT"><a class="ref-name" href="#std-os-SIGCONT">std.os.SIGCONT</a></div>

```blood sig
pub const std.os.SIGCONT: i32
```

<div class="ref-item" id="std-os-SIGHUP"><a class="ref-name" href="#std-os-SIGHUP">std.os.SIGHUP</a></div>

```blood sig
pub const std.os.SIGHUP: i32
```

Signal numbers (`<sys/signal.h>`) monitored via `EVFILT_SIGNAL`.

<div class="ref-item" id="std-os-SIGINT"><a class="ref-name" href="#std-os-SIGINT">std.os.SIGINT</a></div>

```blood sig
pub const std.os.SIGINT: i32
```

<div class="ref-item" id="std-os-SIGQUIT"><a class="ref-name" href="#std-os-SIGQUIT">std.os.SIGQUIT</a></div>

```blood sig
pub const std.os.SIGQUIT: i32
```

A terminal's quit key, the sibling of `SIGINT` a shell keeps for a core dump.

<div class="ref-item" id="std-os-SIGSTOP"><a class="ref-name" href="#std-os-SIGSTOP">std.os.SIGSTOP</a></div>

```blood sig
pub const std.os.SIGSTOP: i32
```

<div class="ref-item" id="std-os-SIGTERM"><a class="ref-name" href="#std-os-SIGTERM">std.os.SIGTERM</a></div>

```blood sig
pub const std.os.SIGTERM: i32
```

<div class="ref-item" id="std-os-SIGTSTP"><a class="ref-name" href="#std-os-SIGTSTP">std.os.SIGTSTP</a></div>

```blood sig
pub const std.os.SIGTSTP: i32
```

<div class="ref-item" id="std-os-SIGUSR1"><a class="ref-name" href="#std-os-SIGUSR1">std.os.SIGUSR1</a></div>

```blood sig
pub const std.os.SIGUSR1: i32
```

<div class="ref-item" id="std-os-SIGUSR2"><a class="ref-name" href="#std-os-SIGUSR2">std.os.SIGUSR2</a></div>

```blood sig
pub const std.os.SIGUSR2: i32
```

<div class="ref-item" id="std-os-SIGWINCH"><a class="ref-name" href="#std-os-SIGWINCH">std.os.SIGWINCH</a></div>

```blood sig
pub const std.os.SIGWINCH: i32
```

<div class="ref-item" id="std-os-SYS_EPOLL_PWAIT2"><a class="ref-name" href="#std-os-SYS_EPOLL_PWAIT2">std.os.SYS_EPOLL_PWAIT2</a></div>

```blood sig
pub const std.os.SYS_EPOLL_PWAIT2: i64
```

Linux `SYS_epoll_pwait2` syscall number (`441` on both `x86_64` and `aarch64`, Linux >= 5.11).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-os-ep_apply"><a class="ref-name" href="#std-os-ep_apply">std.os.ep_apply</a></div>

```blood sig
pub fn std.os.ep_apply(ep: i32, c: std.os.Kevent64) -> i32 needs { std.os.EpollSys, std.os.Libc }
```

Applies one `Kevent64` change to epoll instance `ep`; `0` or the `errno`.

<div class="ref-item" id="std-os-ep_apply_for"><a class="ref-name" href="#std-os-ep_apply_for">std.os.ep_apply_for</a></div>

```blood sig
pub fn std.os.ep_apply_for(arch: std.os.CpuArch, ep: i32, c: std.os.Kevent64) -> i32 needs { std.os.EpollSys, std.os.Libc }
```

`ep_apply` for `arch`: one wait's changes read the CPU once and hand it down.

<div class="ref-item" id="std-os-ep_arm_for"><a class="ref-name" href="#std-os-ep_arm_for">std.os.ep_arm_for</a></div>

```blood sig
pub fn std.os.ep_arm_for(arch: std.os.CpuArch, ep: i32, op: i32, fd: i32, events: u32, udata: u64) -> i32 needs { std.os.EpollSys }
```

`ep_ctl` on `fd`'s entry for `arch`, naming `fd` and `udata` (`EINVAL` if tag overflows).

<div class="ref-item" id="std-os-ep_ctl"><a class="ref-name" href="#std-os-ep_ctl">std.os.ep_ctl</a></div>

```blood sig
pub fn std.os.ep_ctl(ep: i32, op: i32, fd: i32, ev: std.os.EpollEntry) -> i32 needs { std.os.EpollSys }
```

`epoll_ctl`, as `0` or the `errno` it failed with.

<div class="ref-item" id="std-os-ep_entry_for"><a class="ref-name" href="#std-os-ep_entry_for">std.os.ep_entry_for</a></div>

```blood sig
pub fn std.os.ep_entry_for(arch: std.os.CpuArch, events: u32, data: u64) -> std.os.EpollEntry
```

An epoll entry carrying `events` and the word `data` ([`std.os.ep_tag`](std-os.html#std-os-ep_tag)) for `arch`: x86_64's 12 packed bytes, or aarch64's 16 with `data` after a pad word.

<div class="ref-item" id="std-os-ep_event_data"><a class="ref-name" href="#std-os-ep_event_data">std.os.ep_event_data</a></div>

```blood sig
pub fn std.os.ep_event_data(buffer: std.os.EpollEvents, layout: std.os.EpollLayout, index: u64) -> u64
```

The `data` word of event `index` in `buffer`: its low half at `layout.data_at`, high after.

<div class="ref-item" id="std-os-ep_event_data_in"><a class="ref-name" href="#std-os-ep_event_data_in">std.os.ep_event_data_in</a></div>

```blood sig
pub fn std.os.ep_event_data_in(words: [u32], layout: std.os.EpollLayout, index: u64) -> u64
```

The `data` word of event `index` in a raw `epoll_event` word slice: its low half at `layout.data_at`, high after.

<div class="ref-item" id="std-os-ep_event_flags"><a class="ref-name" href="#std-os-ep_event_flags">std.os.ep_event_flags</a></div>

```blood sig
pub fn std.os.ep_event_flags(buffer: std.os.EpollEvents, layout: std.os.EpollLayout, index: u64) -> u32
```

The `events` bits of event `index` in `buffer`, at `layout`'s stride.

<div class="ref-item" id="std-os-ep_event_flags_in"><a class="ref-name" href="#std-os-ep_event_flags_in">std.os.ep_event_flags_in</a></div>

```blood sig
pub fn std.os.ep_event_flags_in(words: [u32], layout: std.os.EpollLayout, index: u64) -> u32
```

The `events` bits of event `index` in a raw `epoll_event` word slice at `layout`'s stride.

<div class="ref-item" id="std-os-ep_kevent"><a class="ref-name" href="#std-os-ep_kevent">std.os.ep_kevent</a></div>

```blood sig
pub fn std.os.ep_kevent(ident: u64, filter: i16, flags: u16, data: i64, udata: u64) -> std.os.Kevent64
```

<div class="ref-item" id="std-os-ep_tag"><a class="ref-name" href="#std-os-ep_tag">std.os.ep_tag</a></div>

```blood sig
pub fn std.os.ep_tag(fd: i32, udata: u64) -> Option<u64>
```

The `EpollEvent.data` word naming descriptor `fd` and tag `udata`; `None` when they do not fit one word (see [`std.os.EP_UDATA`](std-os.html#std-os-EP_UDATA)).

<div class="ref-item" id="std-os-ep_tag_fd"><a class="ref-name" href="#std-os-ep_tag_fd">std.os.ep_tag_fd</a></div>

```blood sig
pub fn std.os.ep_tag_fd(data: u64) -> i32
```

The descriptor an `EpollEvent.data` word names.

<div class="ref-item" id="std-os-ep_tag_udata"><a class="ref-name" href="#std-os-ep_tag_udata">std.os.ep_tag_udata</a></div>

```blood sig
pub fn std.os.ep_tag_udata(data: u64) -> u64
```

The tag an `EpollEvent.data` word carries.

<div class="ref-item" id="std-os-epoll_layout"><a class="ref-name" href="#std-os-epoll_layout">std.os.epoll_layout</a></div>

```blood sig
pub fn std.os.epoll_layout(arch: std.os.CpuArch) -> std.os.EpollLayout
```

The kernel's `epoll_event` shape for `arch`.

<div class="ref-item" id="std-os-epoll_wait_kevents"><a class="ref-name" href="#std-os-epoll_wait_kevents">std.os.epoll_wait_kevents</a></div>

```blood sig
pub fn std.os.epoll_wait_kevents(ep: i32, changes: [std.os.Kevent64], mut events: [std.os.Kevent64], timeout: Option<std.os.Timespec>) -> u64 needs { std.os.EpollSys, std.os.Libc } fails { std.os.Errno }
```

`Poll.wait` on epoll instance `ep`: applies `changes` (a failed one becomes an `EV_ERROR` event when there is room, else fails), then waits and turns each epoll event into a read and/or write event.

<div class="ref-item" id="std-os-host_arch"><a class="ref-name" href="#std-os-host_arch">std.os.host_arch</a></div>

```blood sig
pub fn std.os.host_arch() -> Option<std.os.CpuArch> needs { std.sys.Env }
```

The running host's CPU, from `uname(2)`: one path on every target, so a Darwin build references no Linux-only symbol.

<div class="ref-item" id="std-os-host_arch_raw"><a class="ref-name" href="#std-os-host_arch_raw">std.os.host_arch_raw</a></div>

```blood sig
pub fn std.os.host_arch_raw() -> Option<std.os.CpuArch>
```

The CPU the OS itself reports, without consulting the `OS` environment: `GetNativeSystemInfo` on Windows and `uname(2)` on POSIX.

<div class="ref-item" id="std-os-host_cpu"><a class="ref-name" href="#std-os-host_cpu">std.os.host_cpu</a></div>

```blood sig
pub fn std.os.host_cpu() -> std.os.CpuArch
```

The host CPU for records std must shape now: every supported Linux and macOS CPU is one of the two std has shapes for, so an unnamed host keeps the x86_64 shape std shipped with.

<div class="ref-item" id="std-os-Kevent64-change"><a class="ref-name" href="#std-os-Kevent64-change">std.os.Kevent64.change</a></div>

```blood sig
pub fn std.os.Kevent64.change(ident: u64, filter: i16, flags: u16, udata: u64) -> std.os.Kevent64
```

A change for `Poll.wait`: apply `flags` (`EV_*`) to `filter` (`EVFILT_*`) on descriptor `ident`, tagging its events with `udata`.

<div class="ref-item" id="std-os-Kevent64-zero"><a class="ref-name" href="#std-os-Kevent64-zero">std.os.Kevent64.zero</a></div>

```blood sig
pub fn std.os.Kevent64.zero() -> std.os.Kevent64
```

An all-zero `Kevent64`, to fill an event buffer before `Poll.wait` writes into it.

<div class="ref-item" id="std-os-machine_arch"><a class="ref-name" href="#std-os-machine_arch">std.os.machine_arch</a></div>

```blood sig
pub fn std.os.machine_arch(machine: str) -> Option<std.os.CpuArch>
```

The CPU `machine` names: `x86_64` or `amd64`, and `aarch64` or `arm64`.

<div class="ref-item" id="std-os-poll_batch_fd"><a class="ref-name" href="#std-os-poll_batch_fd">std.os.poll_batch_fd</a></div>

```blood sig
pub fn std.os.poll_batch_fd(fd: std.os.BorrowedFd, events: i16) -> std.os.PollBatch
```

Borrowed-descriptor counterpart of [`std.os.poll_batch`](std-os.html#std-os-poll_batch): a batch whose first entry watches `fd` for `events` (`nfds = 1`).

<div class="ref-item" id="std-os-PollFd-new"><a class="ref-name" href="#std-os-PollFd-new">std.os.PollFd.new</a></div>

```blood sig
pub fn std.os.PollFd.new(fd: std.os.BorrowedFd, events: i16) -> std.os.PollFd
```

One `poll(2)` entry watching borrowed descriptor `fd` for `events` (`std.os.POLLIN`, `std.os.POLLOUT`), with `revents` zeroed.

<div class="ref-item" id="std-os-uname_arch"><a class="ref-name" href="#std-os-uname_arch">std.os.uname_arch</a></div>

```blood sig
pub fn std.os.uname_arch() -> Option<std.os.CpuArch> needs { std.sys.Env }
```

The CPU POSIX `uname(2)` reports: one system call, no allocation.

<div class="ref-item" id="std-os-uts_arch"><a class="ref-name" href="#std-os-uts_arch">std.os.uts_arch</a></div>

```blood sig
pub fn std.os.uts_arch(name: std.os.UtsName) -> Option<std.os.CpuArch>
```

The CPU `uname(2)` wrote into `name`: the `machine` field, at byte 260 on Linux (its fourth of six 65-byte fields) and byte 1024 on Darwin (its fifth of five 256-byte ones), compared where the kernel left it, so the answer builds no `str` and allocates nothing.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for std.os.CpuArch</code></p>


## std/os/unix.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-os-UnixPeer"><a class="ref-name" href="#std-os-UnixPeer">std.os.UnixPeer</a></div>

```blood sig
pub struct std.os.UnixPeer
```

Peer identity of a connected Unix-domain socket: the PID (Linux `SO_PEERCRED`; `None` on Darwin, whose `getpeereid` does not report it) and effective uid and gid the kernel reports.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-os-AF_UNIX"><a class="ref-name" href="#std-os-AF_UNIX">std.os.AF_UNIX</a></div>

```blood sig
pub const std.os.AF_UNIX: i32
```

`AF_UNIX` on macOS and Linux (`1`), matching `std.os.AF_INET`.

<div class="ref-item" id="std-os-UNIX_PATH_MAX"><a class="ref-name" href="#std-os-UNIX_PATH_MAX">std.os.UNIX_PATH_MAX</a></div>

```blood sig
pub const std.os.UNIX_PATH_MAX: u64
```

Longest pathname a Unix-domain `sockaddr_un` carries with its trailing NUL: `107` on Linux (`sun_path[108]`) and `103` on macOS (`sun_path[104]`); `0` on unsupported targets.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-os-current_egid"><a class="ref-name" href="#std-os-current_egid">std.os.current_egid</a></div>

```blood sig
pub fn std.os.current_egid() -> Option<u32>
```

Returns the calling process's effective group ID on Linux and macOS (`getegid(2)`, which POSIX specifies never fails), or `None` on Windows and Wasm.

<div class="ref-item" id="std-os-current_euid"><a class="ref-name" href="#std-os-current_euid">std.os.current_euid</a></div>

```blood sig
pub fn std.os.current_euid() -> Option<u32>
```

Returns the calling process's effective user ID on Linux and macOS (`geteuid(2)`, which POSIX specifies never fails), or `None` on Windows and Wasm.

<div class="ref-item" id="std-os-unix_accept"><a class="ref-name" href="#std-os-unix_accept">std.os.unix_accept</a></div>

```blood sig
pub fn std.os.unix_accept(listener: std.os.Fd) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

Accepts the next connection on Unix-domain `listener`.

<div class="ref-item" id="std-os-unix_connect"><a class="ref-name" href="#std-os-unix_connect">std.os.unix_connect</a></div>

```blood sig
pub fn std.os.unix_connect(path: str) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

Connects to the Unix-domain stream listener at `path`.

<div class="ref-item" id="std-os-unix_connect_nonblocking"><a class="ref-name" href="#std-os-unix_connect_nonblocking">std.os.unix_connect_nonblocking</a></div>

```blood sig
pub fn std.os.unix_connect_nonblocking(path: str) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

Non-blocking variant of [`std.os.unix_connect`](std-os.html#std-os-unix_connect): sets `O_NONBLOCK` before calling `connect(2)` so a listener with a full backlog fails immediately with `EAGAIN` (or `EINPROGRESS`) instead of blocking, and closes the socket on any failure.

<div class="ref-item" id="std-os-unix_listen"><a class="ref-name" href="#std-os-unix_listen">std.os.unix_listen</a></div>

```blood sig
pub fn std.os.unix_listen(path: str, backlog: i32) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

A listening Unix-domain stream socket bound to `path` with `backlog`.

<div class="ref-item" id="std-os-unix_pair"><a class="ref-name" href="#std-os-unix_pair">std.os.unix_pair</a></div>

```blood sig
pub fn std.os.unix_pair() -> (std.os.Fd, std.os.Fd) needs { std.os.Libc } fails { std.os.Errno }
```

An unnamed pair of connected `AF_UNIX` `SOCK_STREAM` descriptors (`socketpair(2)`), retrying `EINTR`.

<div class="ref-item" id="std-os-unix_pair_nonblocking"><a class="ref-name" href="#std-os-unix_pair_nonblocking">std.os.unix_pair_nonblocking</a></div>

```blood sig
pub fn std.os.unix_pair_nonblocking() -> (std.os.Fd, std.os.Fd) needs { std.os.Libc } fails { std.os.Errno }
```

Non-blocking variant of [`std.os.unix_pair`](std-os.html#std-os-unix_pair): sets non-blocking mode on both ends (`SOCK_CLOEXEC | SOCK_NONBLOCK` atomically on Linux; `FD_CLOEXEC`, `SO_NOSIGPIPE` and `O_NONBLOCK` on Darwin) so reads or writes with nothing ready fail `EAGAIN` instead of waiting.

<div class="ref-item" id="std-os-unix_peer"><a class="ref-name" href="#std-os-unix_peer">std.os.unix_peer</a></div>

```blood sig
pub fn std.os.unix_peer(fd: std.os.Fd) -> std.os.UnixPeer needs { std.os.Libc } fails { std.os.Errno }
```

The peer's PID, effective uid and gid on connected Unix-domain socket `fd`: an exact 12-byte `getsockopt(SO_PEERCRED)` `ucred` on Linux and `getpeereid(2)` on Darwin (where `pid` is `None`).

<div class="ref-item" id="std-os-UnixPeer-gid"><a class="ref-name" href="#std-os-UnixPeer-gid">std.os.UnixPeer.gid</a></div>

```blood sig
pub fn std.os.UnixPeer.gid(peer: std.os.UnixPeer) -> u32
```

The peer's effective group ID reported by the kernel.

<div class="ref-item" id="std-os-UnixPeer-pid"><a class="ref-name" href="#std-os-UnixPeer-pid">std.os.UnixPeer.pid</a></div>

```blood sig
pub fn std.os.UnixPeer.pid(peer: std.os.UnixPeer) -> Option<i32>
```

The peer's process ID on Linux (`SO_PEERCRED`), or `None` on Darwin (`getpeereid` does not report it).

<div class="ref-item" id="std-os-UnixPeer-uid"><a class="ref-name" href="#std-os-UnixPeer-uid">std.os.UnixPeer.uid</a></div>

```blood sig
pub fn std.os.UnixPeer.uid(peer: std.os.UnixPeer) -> u32
```

The peer's effective user ID reported by the kernel.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for std.os.UnixPeer</code> <code>std.Show for std.os.UnixPeer</code></p>


## std/os/win_fd_table.blood

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-os-WinFdKind"><a class="ref-name" href="#std-os-WinFdKind">std.os.WinFdKind</a></div>

```blood sig
pub enum std.os.WinFdKind
```

Descriptor kind stored in a Windows descriptor slot.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-os-WIN_FD_FLAG_APPEND"><a class="ref-name" href="#std-os-WIN_FD_FLAG_APPEND">std.os.WIN_FD_FLAG_APPEND</a></div>

```blood sig
pub const std.os.WIN_FD_FLAG_APPEND: u32
```

Per-descriptor status flags stored in `WinFdSlot.state` bits `16..26`.

<div class="ref-item" id="std-os-WIN_FD_FLAG_NONBLOCK"><a class="ref-name" href="#std-os-WIN_FD_FLAG_NONBLOCK">std.os.WIN_FD_FLAG_NONBLOCK</a></div>

```blood sig
pub const std.os.WIN_FD_FLAG_NONBLOCK: u32
```

<div class="ref-item" id="std-os-WIN_FD_FLAG_RDONLY"><a class="ref-name" href="#std-os-WIN_FD_FLAG_RDONLY">std.os.WIN_FD_FLAG_RDONLY</a></div>

```blood sig
pub const std.os.WIN_FD_FLAG_RDONLY: u32
```

<div class="ref-item" id="std-os-WIN_FD_FLAG_RDWR"><a class="ref-name" href="#std-os-WIN_FD_FLAG_RDWR">std.os.WIN_FD_FLAG_RDWR</a></div>

```blood sig
pub const std.os.WIN_FD_FLAG_RDWR: u32
```

<div class="ref-item" id="std-os-WIN_FD_FLAG_STDIO"><a class="ref-name" href="#std-os-WIN_FD_FLAG_STDIO">std.os.WIN_FD_FLAG_STDIO</a></div>

```blood sig
pub const std.os.WIN_FD_FLAG_STDIO: u32
```

<div class="ref-item" id="std-os-WIN_FD_FLAG_WRONLY"><a class="ref-name" href="#std-os-WIN_FD_FLAG_WRONLY">std.os.WIN_FD_FLAG_WRONLY</a></div>

```blood sig
pub const std.os.WIN_FD_FLAG_WRONLY: u32
```

<div class="ref-item" id="std-os-WIN_FD_MAX"><a class="ref-name" href="#std-os-WIN_FD_MAX">std.os.WIN_FD_MAX</a></div>

```blood sig
pub const std.os.WIN_FD_MAX: u64
```

Maximum descriptor count supported by the Windows descriptor table (`65536`).

<div class="ref-item" id="std-os-WIN_INVALID_HANDLE"><a class="ref-name" href="#std-os-WIN_INVALID_HANDLE">std.os.WIN_INVALID_HANDLE</a></div>

```blood sig
pub const std.os.WIN_INVALID_HANDLE: u64
```

Win32 `INVALID_HANDLE_VALUE` (`(HANDLE)(LONG_PTR)-1`).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-os-with_win32_handle"><a class="ref-name" href="#std-os-with_win32_handle">std.os.with_win32_handle</a></div>

```blood sig
pub fn std.os.with_win32_handle<R>(fd: std.os.BorrowedFd, body: |u64| -> R fails E) -> Option<R> fails E
```

Pins `fd` and passes its Win32 kernel `HANDLE` (`File`, `Pipe`, or `Dir`) to `body`, ensuring the handle stays alive and cannot be closed or recycled while `body` runs.

<div class="ref-item" id="std-os-with_win32_socket"><a class="ref-name" href="#std-os-with_win32_socket">std.os.with_win32_socket</a></div>

```blood sig
pub fn std.os.with_win32_socket<R>(fd: std.os.BorrowedFd, body: |u64| -> R fails E) -> Option<R> fails E
```

Pins `fd` and passes its Winsock `SOCKET` (`Socket` slot) to `body`, ensuring the socket stays alive and cannot be closed or recycled while `body` runs.

<div class="ref-item" id="std-rt-wfd_alloc_raw"><a class="ref-name" href="#std-rt-wfd_alloc_raw">std.rt.wfd_alloc_raw</a></div>

```blood sig
pub fn std.rt.wfd_alloc_raw(kind_tag: u64, handle: u64, flags: u32) -> i32 fails { std.os.Errno }
```

<div class="ref-item" id="std-rt-wfd_aux_cas_raw"><a class="ref-name" href="#std-rt-wfd_aux_cas_raw">std.rt.wfd_aux_cas_raw</a></div>

```blood sig
pub fn std.rt.wfd_aux_cas_raw(slot_addr: u64, aux_handle: u64) -> (u64, bool)
```

Publishes `aux_handle` into `WinFdSlot.aux_reserved` (`0 -> aux_handle`, `AcqRel`/`Acquire`).

<div class="ref-item" id="std-rt-wfd_aux_load_raw"><a class="ref-name" href="#std-rt-wfd_aux_load_raw">std.rt.wfd_aux_load_raw</a></div>

```blood sig
pub fn std.rt.wfd_aux_load_raw(slot_addr: u64) -> u64
```

Loads `WinFdSlot.aux_reserved` (`slot_addr + 16`) with `Acquire` ordering.

<div class="ref-item" id="std-rt-wfd_close_raw"><a class="ref-name" href="#std-rt-wfd_close_raw">std.rt.wfd_close_raw</a></div>

```blood sig
pub fn std.rt.wfd_close_raw(raw: i32) fails { std.os.Errno }
```

<div class="ref-item" id="std-rt-wfd_open_count"><a class="ref-name" href="#std-rt-wfd_open_count">std.rt.wfd_open_count</a></div>

```blood sig
pub fn std.rt.wfd_open_count() -> u64
```

Counts every currently live or closing (not yet finalized) slot in the Windows descriptor table.

<div class="ref-item" id="std-rt-wfd_pin_raw"><a class="ref-name" href="#std-rt-wfd_pin_raw">std.rt.wfd_pin_raw</a></div>

```blood sig
pub fn std.rt.wfd_pin_raw(raw: i32) -> (u64, u64, u64, u32, u64) fails { std.os.Errno }
```

Pins slot `raw`, returning `(slot_addr, fd_idx, kind_tag, flags, handle)`.

<div class="ref-item" id="std-rt-wfd_set_flags_raw"><a class="ref-name" href="#std-rt-wfd_set_flags_raw">std.rt.wfd_set_flags_raw</a></div>

```blood sig
pub fn std.rt.wfd_set_flags_raw(raw: i32, flags: u32) fails { std.os.Errno }
```

<div class="ref-item" id="std-rt-wfd_slot_gen_raw"><a class="ref-name" href="#std-rt-wfd_slot_gen_raw">std.rt.wfd_slot_gen_raw</a></div>

```blood sig
pub fn std.rt.wfd_slot_gen_raw(raw: i32) -> u32
```

<div class="ref-item" id="std-rt-wfd_slot_matches_socket_gen"><a class="ref-name" href="#std-rt-wfd_slot_matches_socket_gen">std.rt.wfd_slot_matches_socket_gen</a></div>

```blood sig
pub fn std.rt.wfd_slot_matches_socket_gen(raw: i32, expected_gen: u32) -> bool
```

Returns `true` iff descriptor `raw` is currently an open (non-closing) `WinFdKind.Socket` slot whose generation equals `expected_gen`.

<div class="ref-item" id="std-rt-wfd_unpin_raw"><a class="ref-name" href="#std-rt-wfd_unpin_raw">std.rt.wfd_unpin_raw</a></div>

```blood sig
pub fn std.rt.wfd_unpin_raw(slot_addr: u64, fd_idx: u64)
```

<div class="ref-item" id="std-rt-wfd_update_flags_raw"><a class="ref-name" href="#std-rt-wfd_update_flags_raw">std.rt.wfd_update_flags_raw</a></div>

```blood sig
pub fn std.rt.wfd_update_flags_raw(raw: i32, set_mask: u32, clear_mask: u32) fails { std.os.Errno }
```

Atomically clears `clear_mask` and sets `set_mask` within the `WIN_FD_FLAG_*` bits of open descriptor `raw` in a single CAS loop on `WinFdSlot.state`, preserving unrelated flag bits.

<div class="ref-item" id="std-rt-win_fd_is_cloexec"><a class="ref-name" href="#std-rt-win_fd_is_cloexec">std.rt.win_fd_is_cloexec</a></div>

```blood sig
pub fn std.rt.win_fd_is_cloexec(raw: i32) -> bool fails { std.os.Errno }
```

Checks whether Windows descriptor `raw` has `HANDLE_FLAG_INHERIT` cleared (i.e.

<div class="ref-item" id="std-rt-win_nt_resolve"><a class="ref-name" href="#std-rt-win_nt_resolve">std.rt.win_nt_resolve</a></div>

```blood sig
pub fn std.rt.win_nt_resolve() -> (u64, u64)
```

Lazily resolves and caches `NtCreateFile`, `NtSetInformationFile`, and `RtlNtStatusToDosError` from `ntdll.dll` in `RtRoot[ROOT_WIN_NT_*]` using `GetModuleHandleA` + `GetProcAddress` (zero extra `.lib` link dependency).

<div class="ref-item" id="std-rt-win_nt_set_info_resolve"><a class="ref-name" href="#std-rt-win_nt_set_info_resolve">std.rt.win_nt_set_info_resolve</a></div>

```blood sig
pub fn std.rt.win_nt_set_info_resolve() -> (u64, u64)
```

Returns the cached `(nt_set_information_file_fp, rtl_ntstatus_to_dos_error_fp)` `ntdll.dll` entry points initialized once by `std.rt.win_nt_resolve`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for std.os.WinFdKind</code> <code>std.Show for std.os.WinFdKind</code></p>


---
title: std/os
description: Operating system calls: file descriptors, processes, signals, errno.
---

`std/os` has 593 public items in blood 0.0.26. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="std-os-BorrowedDirFd"><a class="ref-name" href="#std-os-BorrowedDirFd">std.os.BorrowedDirFd</a><a class="ref-of" href="#of-std-os-BorrowedDirFd">32 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L61" target="_blank" rel="noopener" title="std.os.BorrowedDirFd on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub struct std.os.BorrowedDirFd
```

Non-owning borrow of an open OS directory descriptor (`DirFd`), so non-consuming `*at(2)`
operations and directory queries can be shared across scoped `fork` / `PoolTasks` workers
without round-tripping raw `i32` descriptors through `DirFd.from_raw` / `DirFd.into_raw`.

Wraps `priv inner: std.os.BorrowedFd` so code outside `std.os` cannot forge arbitrary
descriptor numbers. Because its sole field is [`std.os.BorrowedFd`](std-os.html#std-os-BorrowedFd), it inherits scoped
borrow-origin tracking (`from { d }` on [`std.os.DirFd.borrow_dir`](std-os.html#std-os-DirFd-borrow_dir)), is not `Storable`, and
carries the `ScopeBound` crossing rule (`Shareable` and capturable across scoped `fork`
blocks, not `Portable`).

<div class="ref-members" id="of-std-os-BorrowedDirFd">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-os-BorrowedDirFd-access_bytes" data-of="std.os.BorrowedDirFd"><a class="ref-name" href="#std-os-BorrowedDirFd-access_bytes">std.os.BorrowedDirFd.access_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L525" target="_blank" rel="noopener" title="std.os.BorrowedDirFd.access_bytes on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.access_bytes(dir: std.os.BorrowedDirFd, rel: [u8], mode: i32) -> bool needs { std.os.Libc }
```

Whether the current *effective* user/group may access `rel` under `dir` with `mode` (use
[`std.os.X_OK`](std-os.html#std-os-X_OK) for `-t x`). A POSIX `faccessat(AT_EACCESS)` probe, so a mode bit another
identity owns is never mistaken for this user's permission; Windows answers `false`.

<div class="ref-item" id="std-os-BorrowedDirFd-as_fd" data-of="std.os.BorrowedDirFd"><a class="ref-name" href="#std-os-BorrowedDirFd-as_fd">std.os.BorrowedDirFd.as_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L75" target="_blank" rel="noopener" title="std.os.BorrowedDirFd.as_fd on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.as_fd(dir: std.os.BorrowedDirFd) -> std.os.BorrowedFd from { dir }
```

Widens `dir` to a non-owning [`std.os.BorrowedFd`](std-os.html#std-os-BorrowedFd), preserving its scoped borrow origin.

<div class="ref-item" id="std-os-BorrowedDirFd-fstatat" data-of="std.os.BorrowedDirFd"><a class="ref-name" href="#std-os-BorrowedDirFd-fstatat">std.os.BorrowedDirFd.fstatat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L656" target="_blank" rel="noopener" title="std.os.BorrowedDirFd.fstatat on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.fstatat(dir: std.os.BorrowedDirFd, rel: str, flags: i32) -> std.sys.CStat needs { std.os.Libc } fails { std.os.Errno }
```

Stats `rel` under `dir` (`fstatat(2)`) with `flags` (e.g. `std.os.AT_SYMLINK_NOFOLLOW`),
rejecting embedded NUL bytes with `EINVAL` and retrying `EINTR`.

<div class="ref-item" id="std-os-BorrowedDirFd-fstatat_bytes" data-of="std.os.BorrowedDirFd"><a class="ref-name" href="#std-os-BorrowedDirFd-fstatat_bytes">std.os.BorrowedDirFd.fstatat_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L505" target="_blank" rel="noopener" title="std.os.BorrowedDirFd.fstatat_bytes on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.fstatat_bytes(dir: std.os.BorrowedDirFd, rel: [u8], flags: i32) -> std.sys.CStat needs { std.os.Libc } fails { std.os.Errno }
```

Stats `rel` (raw non-NUL bytes, arbitrary non-UTF-8) under `dir` (`fstatat(2)`).

<div class="ref-item" id="std-os-BorrowedDirFd-fstatat_in" data-of="std.os.BorrowedDirFd"><a class="ref-name" href="#std-os-BorrowedDirFd-fstatat_in">std.os.BorrowedDirFd.fstatat_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L484" target="_blank" rel="noopener" title="std.os.BorrowedDirFd.fstatat_in on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.fstatat_in(dir: std.os.BorrowedDirFd, buf: std.bytes.Bytes, off: u64, len: u64, mut st: std.sys.CStat, flags: i32) needs { std.os.Libc } fails { std.os.Errno }
```

Zero-copy `fstatat(2)` directly out of NUL-terminated `buf[off..off + len]` into `st`.

<div class="ref-item" id="std-os-BorrowedDirFd-is_linux_kernfs" data-of="std.os.BorrowedDirFd"><a class="ref-name" href="#std-os-BorrowedDirFd-is_linux_kernfs">std.os.BorrowedDirFd.is_linux_kernfs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L644" target="_blank" rel="noopener" title="std.os.BorrowedDirFd.is_linux_kernfs on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.is_linux_kernfs(dir: std.os.BorrowedDirFd) -> bool needs { std.os.Libc }
```

Whether `dir` resides on a Linux virtual kernel pseudo-filesystem (`fstatfs` `f_type`).

<div class="ref-item" id="std-os-BorrowedDirFd-link_at_bytes" data-of="std.os.BorrowedDirFd"><a class="ref-name" href="#std-os-BorrowedDirFd-link_at_bytes">std.os.BorrowedDirFd.link_at_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L439" target="_blank" rel="noopener" title="std.os.BorrowedDirFd.link_at_bytes on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.link_at_bytes(old_dir: std.os.BorrowedDirFd, old_rel: [u8], new_dir: std.os.BorrowedDirFd, new_rel: [u8], flags: i32) needs { std.os.Libc } fails { std.os.Errno }
```

Hard-links `old_rel` under `old_dir` to `new_rel` under `new_dir` (`linkat(2)`).

<div class="ref-item" id="std-os-BorrowedDirFd-linux_fs_magic" data-of="std.os.BorrowedDirFd"><a class="ref-name" href="#std-os-BorrowedDirFd-linux_fs_magic">std.os.BorrowedDirFd.linux_fs_magic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L629" target="_blank" rel="noopener" title="std.os.BorrowedDirFd.linux_fs_magic on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.linux_fs_magic(dir: std.os.BorrowedDirFd) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Queries Linux `fstatfs(2)` `f_type` magic for open directory `dir` (`0` on non-Linux).

<div class="ref-item" id="std-os-BorrowedDirFd-list_dir" data-of="std.os.BorrowedDirFd"><a class="ref-name" href="#std-os-BorrowedDirFd-list_dir">std.os.BorrowedDirFd.list_dir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dirent.blood#L763" target="_blank" rel="noopener" title="std.os.BorrowedDirFd.list_dir on GitHub">std/os/fd/dirent.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.list_dir(dir: std.os.BorrowedDirFd) -> std.Vec<std.sys.DirEntry> needs { std.os.Libc } fails { std.os.Errno }
```

Lists the entries of `dir` without sorting, skipping `.`, `..`, and non-UTF-8 names; see
[`std.os.BorrowedDirFd.list_dir_into`](std-os.html#std-os-BorrowedDirFd-list_dir_into) for cursor and `DT_UNKNOWN` semantics.

<div class="ref-item" id="std-os-BorrowedDirFd-list_dir_into" data-of="std.os.BorrowedDirFd"><a class="ref-name" href="#std-os-BorrowedDirFd-list_dir_into">std.os.BorrowedDirFd.list_dir_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dirent.blood#L746" target="_blank" rel="noopener" title="std.os.BorrowedDirFd.list_dir_into on GitHub">std/os/fd/dirent.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.list_dir_into(dir: std.os.BorrowedDirFd, mut out: std.Vec<std.sys.DirEntry>) needs { std.os.Libc } fails { std.os.Errno }
```

Appends the entries of `dir` to `out` without sorting, skipping `.`, `..`, and non-UTF-8
names, reading directly from `dir` (`getdents64` / `getdirentries`) with zero extra
`open`/`close`. Reads from `dir`'s current cursor (call once right after opening; relative
`*at` calls leave the cursor untouched). `DT_UNKNOWN` entries are classified via
`fstatat(AT_SYMLINK_NOFOLLOW)`. A failure leaves `out` at its prior length.

<div class="ref-item" id="std-os-BorrowedDirFd-mkdir_at_bytes" data-of="std.os.BorrowedDirFd"><a class="ref-name" href="#std-os-BorrowedDirFd-mkdir_at_bytes">std.os.BorrowedDirFd.mkdir_at_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L422" target="_blank" rel="noopener" title="std.os.BorrowedDirFd.mkdir_at_bytes on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.mkdir_at_bytes(dir: std.os.BorrowedDirFd, rel: [u8], mode: u32) needs { std.os.Libc } fails { std.os.Errno }
```

Creates directory `rel` (raw non-NUL bytes, arbitrary non-UTF-8) under `dir` (`mkdirat(2)`).

<div class="ref-item" id="std-os-BorrowedDirFd-open_at_bytes" data-of="std.os.BorrowedDirFd"><a class="ref-name" href="#std-os-BorrowedDirFd-open_at_bytes">std.os.BorrowedDirFd.open_at_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L389" target="_blank" rel="noopener" title="std.os.BorrowedDirFd.open_at_bytes on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.open_at_bytes(dir: std.os.BorrowedDirFd, rel: [u8], flags: i32, mode: u32) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

Opens or creates file `rel` (raw non-NUL bytes, arbitrary non-UTF-8) under `dir` (`openat(2)`).
It adds no [`std.os.o_nofollow`](std-os.html#std-os-o_nofollow), so a plain open follows a symlink at `rel`.

<div class="ref-item" id="std-os-BorrowedDirFd-open_dir_at" data-of="std.os.BorrowedDirFd"><a class="ref-name" href="#std-os-BorrowedDirFd-open_dir_at">std.os.BorrowedDirFd.open_dir_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L98" target="_blank" rel="noopener" title="std.os.BorrowedDirFd.open_dir_at on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.open_dir_at(dir: std.os.BorrowedDirFd, rel: str) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

Opens subdirectory `rel` relative to `dir` (`openat(2)`) with
`O_RDONLY | O_DIRECTORY | O_CLOEXEC`, failing `ENOTDIR` on non-directories and `EINVAL` on
embedded NUL bytes.

<div class="ref-item" id="std-os-BorrowedDirFd-open_dir_at_bytes" data-of="std.os.BorrowedDirFd"><a class="ref-name" href="#std-os-BorrowedDirFd-open_dir_at_bytes">std.os.BorrowedDirFd.open_dir_at_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L280" target="_blank" rel="noopener" title="std.os.BorrowedDirFd.open_dir_at_bytes on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.open_dir_at_bytes(dir: std.os.BorrowedDirFd, rel: [u8]) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

Opens subdirectory `rel` (raw non-NUL bytes, arbitrary non-UTF-8) under `dir` with
`O_RDONLY | O_DIRECTORY | O_CLOEXEC`.

<div class="ref-item" id="std-os-BorrowedDirFd-open_dir_at_in" data-of="std.os.BorrowedDirFd"><a class="ref-name" href="#std-os-BorrowedDirFd-open_dir_at_in">std.os.BorrowedDirFd.open_dir_at_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L233" target="_blank" rel="noopener" title="std.os.BorrowedDirFd.open_dir_at_in on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.open_dir_at_in(dir: std.os.BorrowedDirFd, buf: std.bytes.Bytes, off: u64, len: u64) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

<div class="ref-item" id="std-os-BorrowedDirFd-open_dir_at_nofollow" data-of="std.os.BorrowedDirFd"><a class="ref-name" href="#std-os-BorrowedDirFd-open_dir_at_nofollow">std.os.BorrowedDirFd.open_dir_at_nofollow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L194" target="_blank" rel="noopener" title="std.os.BorrowedDirFd.open_dir_at_nofollow on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.open_dir_at_nofollow(dir: std.os.BorrowedDirFd, rel: str) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

Opens subdirectory `rel` under `dir` (`openat(2)`) with `O_NOFOLLOW | O_DIRECTORY | O_CLOEXEC`.

<div class="ref-item" id="std-os-BorrowedDirFd-open_dir_at_nofollow_bytes" data-of="std.os.BorrowedDirFd"><a class="ref-name" href="#std-os-BorrowedDirFd-open_dir_at_nofollow_bytes">std.os.BorrowedDirFd.open_dir_at_nofollow_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L298" target="_blank" rel="noopener" title="std.os.BorrowedDirFd.open_dir_at_nofollow_bytes on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.open_dir_at_nofollow_bytes(dir: std.os.BorrowedDirFd, rel: [u8]) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

Opens subdirectory `rel` (raw non-NUL bytes, arbitrary non-UTF-8) under `dir` with
`O_RDONLY | O_DIRECTORY | O_NOFOLLOW | O_CLOEXEC`.

<div class="ref-item" id="std-os-BorrowedDirFd-open_dir_at_nofollow_in" data-of="std.os.BorrowedDirFd"><a class="ref-name" href="#std-os-BorrowedDirFd-open_dir_at_nofollow_in">std.os.BorrowedDirFd.open_dir_at_nofollow_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L251" target="_blank" rel="noopener" title="std.os.BorrowedDirFd.open_dir_at_nofollow_in on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.open_dir_at_nofollow_in(dir: std.os.BorrowedDirFd, buf: std.bytes.Bytes, off: u64, len: u64) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

Zero-copy `openat(2)` (`O_NOFOLLOW | O_DIRECTORY | O_CLOEXEC`) directly out of NUL-terminated
`buf[off..off + len]` (`buf[off + len] == 0u8`), supporting arbitrary non-UTF-8 names.

<div class="ref-item" id="std-os-BorrowedDirFd-open_file_at" data-of="std.os.BorrowedDirFd"><a class="ref-name" href="#std-os-BorrowedDirFd-open_file_at">std.os.BorrowedDirFd.open_file_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L111" target="_blank" rel="noopener" title="std.os.BorrowedDirFd.open_file_at on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.open_file_at(dir: std.os.BorrowedDirFd, rel: str) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

Opens file `rel` relative to `dir` (`openat(2)`) with `O_RDONLY | O_CLOEXEC`, failing `EINVAL`
on embedded NUL bytes.

<div class="ref-item" id="std-os-BorrowedDirFd-open_file_at_in" data-of="std.os.BorrowedDirFd"><a class="ref-name" href="#std-os-BorrowedDirFd-open_file_at_in">std.os.BorrowedDirFd.open_file_at_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L406" target="_blank" rel="noopener" title="std.os.BorrowedDirFd.open_file_at_in on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.open_file_at_in(dir: std.os.BorrowedDirFd, buf: std.bytes.Bytes, off: u64, len: u64) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

Zero-copy `openat(2)` (`O_RDONLY | O_CLOEXEC`) directly out of NUL-terminated `buf[off..off + len]`.

<div class="ref-item" id="std-os-BorrowedDirFd-raw_fd" data-of="std.os.BorrowedDirFd"><a class="ref-name" href="#std-os-BorrowedDirFd-raw_fd">std.os.BorrowedDirFd.raw_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L81" target="_blank" rel="noopener" title="std.os.BorrowedDirFd.raw_fd on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.raw_fd(dir: std.os.BorrowedDirFd) -> i32
```

The underlying OS descriptor number while the borrowed `DirFd` owner remains open.
Intended for stdlib-internal syscall wrappers.

<div class="ref-item" id="std-os-BorrowedDirFd-readlinkat" data-of="std.os.BorrowedDirFd"><a class="ref-name" href="#std-os-BorrowedDirFd-readlinkat">std.os.BorrowedDirFd.readlinkat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/paths.blood#L111" target="_blank" rel="noopener" title="std.os.BorrowedDirFd.readlinkat on GitHub">std/os/fd/paths.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.readlinkat(dir: std.os.BorrowedDirFd, name: str, mut buf: [u8]) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Reads the target of symbolic link `name` relative to `dir` (`readlinkat(2)`) into `buf`,
returning the byte count written (not NUL-terminated). Rejects empty `name` with `ENOENT`,
embedded NULs or empty `buf` with `EINVAL`, retries `EINTR`, and fails `ENOSYS` on Windows
and WASM.

<div class="ref-item" id="std-os-BorrowedDirFd-remove_tree_at_bytes" data-of="std.os.BorrowedDirFd"><a class="ref-name" href="#std-os-BorrowedDirFd-remove_tree_at_bytes">std.os.BorrowedDirFd.remove_tree_at_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dirent.blood#L619" target="_blank" rel="noopener" title="std.os.BorrowedDirFd.remove_tree_at_bytes on GitHub">std/os/fd/dirent.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.remove_tree_at_bytes(parent: std.os.BorrowedDirFd, leaf: [u8]) needs { std.os.Libc } fails { std.os.Errno }
```

Recursively removes directory subtree `leaf` (raw single-component leaf bytes, arbitrary
non-UTF-8, safe past `PATH_MAX`) relative to `parent` without ever following symlinks. A leaf
that is more than one component under this host's rules (`..\victim`, `C:\victim`,
`\\server\share` on Windows) fails `EINVAL` before the first call.
Holds at most `RM_TREE_MAX_OPEN_DIRS` (64) open directory descriptors and one shared 8 KiB
dirent scratch buffer, unwinding and re-descending iteratively on deep trees or `EMFILE`.

<div class="ref-item" id="std-os-BorrowedDirFd-rename_at_bytes" data-of="std.os.BorrowedDirFd"><a class="ref-name" href="#std-os-BorrowedDirFd-rename_at_bytes">std.os.BorrowedDirFd.rename_at_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L464" target="_blank" rel="noopener" title="std.os.BorrowedDirFd.rename_at_bytes on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.rename_at_bytes(old_dir: std.os.BorrowedDirFd, old_rel: [u8], new_dir: std.os.BorrowedDirFd, new_rel: [u8]) needs { std.os.Libc } fails { std.os.Errno }
```

Atomically renames `old_rel` under `old_dir` to `new_rel` under `new_dir` (`renameat(2)`).

<div class="ref-item" id="std-os-BorrowedDirFd-statx_in" data-of="std.os.BorrowedDirFd"><a class="ref-name" href="#std-os-BorrowedDirFd-statx_in">std.os.BorrowedDirFd.statx_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L544" target="_blank" rel="noopener" title="std.os.BorrowedDirFd.statx_in on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.statx_in(dir: std.os.BorrowedDirFd, buf: std.bytes.Bytes, off: u64, len: u64, flags: i32, mask: u32, mut stx: std.os.StatxBuf) needs { std.os.Libc } fails { std.os.Errno }
```

Zero-copy Linux `statx(2)` directly out of NUL-terminated `buf[off..off + len]` into `stx`.

<div class="ref-item" id="std-os-BorrowedDirFd-statx_self" data-of="std.os.BorrowedDirFd"><a class="ref-name" href="#std-os-BorrowedDirFd-statx_self">std.os.BorrowedDirFd.statx_self</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L562" target="_blank" rel="noopener" title="std.os.BorrowedDirFd.statx_self on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.statx_self(dir: std.os.BorrowedDirFd, mask: u32, mut stx: std.os.StatxBuf) needs { std.os.Libc } fails { std.os.Errno }
```

Linux `statx(2)` on open directory `dir` itself (`AT_EMPTY_PATH | AT_STATX_DONT_SYNC`).

<div class="ref-item" id="std-os-BorrowedDirFd-symlinkat" data-of="std.os.BorrowedDirFd"><a class="ref-name" href="#std-os-BorrowedDirFd-symlinkat">std.os.BorrowedDirFd.symlinkat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/paths.blood#L131" target="_blank" rel="noopener" title="std.os.BorrowedDirFd.symlinkat on GitHub">std/os/fd/paths.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.symlinkat(dir: std.os.BorrowedDirFd, target: str, name: str) needs { std.os.Libc } fails { std.os.Errno }
```

Creates a symbolic link `name` under `dir` pointing to `target` (`symlinkat(2)`). Rejects
empty paths with `ENOENT`, embedded NULs with `EINVAL`, retries `EINTR`, and fails `ENOSYS`
on Windows and WASM.

<div class="ref-item" id="std-os-BorrowedDirFd-sync" data-of="std.os.BorrowedDirFd"><a class="ref-name" href="#std-os-BorrowedDirFd-sync">std.os.BorrowedDirFd.sync</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L124" target="_blank" rel="noopener" title="std.os.BorrowedDirFd.sync on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.sync(dir: std.os.BorrowedDirFd) needs { std.os.Libc } fails { std.os.Errno }
```

Flushes an open directory with the same full-sync and unsupported-filesystem rules as
`std.os.sync_dir`, but without reopening its path. On Windows `std.rt.win_sync` validates
the descriptor and returns without issuing a directory flush.

<div class="ref-item" id="std-os-BorrowedDirFd-unlink_at" data-of="std.os.BorrowedDirFd"><a class="ref-name" href="#std-os-BorrowedDirFd-unlink_at">std.os.BorrowedDirFd.unlink_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L580" target="_blank" rel="noopener" title="std.os.BorrowedDirFd.unlink_at on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.unlink_at(dir: std.os.BorrowedDirFd, rel: str, flags: i32) needs { std.os.Libc } fails { std.os.Errno }
```

Unlinks `rel` under `dir` (`unlinkat(2)`), retrying `EINTR`; never follows symlinks.

<div class="ref-item" id="std-os-BorrowedDirFd-unlink_at_bytes" data-of="std.os.BorrowedDirFd"><a class="ref-name" href="#std-os-BorrowedDirFd-unlink_at_bytes">std.os.BorrowedDirFd.unlink_at_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L613" target="_blank" rel="noopener" title="std.os.BorrowedDirFd.unlink_at_bytes on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.unlink_at_bytes(dir: std.os.BorrowedDirFd, rel: [u8], flags: i32) needs { std.os.Libc } fails { std.os.Errno }
```

Unlinks `rel` (raw non-NUL bytes, arbitrary non-UTF-8) under `dir` (`unlinkat(2)`).

<div class="ref-item" id="std-os-BorrowedDirFd-unlink_at_in" data-of="std.os.BorrowedDirFd"><a class="ref-name" href="#std-os-BorrowedDirFd-unlink_at_in">std.os.BorrowedDirFd.unlink_at_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L590" target="_blank" rel="noopener" title="std.os.BorrowedDirFd.unlink_at_in on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.unlink_at_in(dir: std.os.BorrowedDirFd, buf: std.bytes.Bytes, off: u64, len: u64, flags: i32) needs { std.os.Libc } fails { std.os.Errno }
```

Zero-copy `unlinkat(2)` directly out of NUL-terminated `buf[off..off + len]`.

<div class="ref-item" id="std-os-BorrowedDirFd-utimensat" data-of="std.os.BorrowedDirFd"><a class="ref-name" href="#std-os-BorrowedDirFd-utimensat">std.os.BorrowedDirFd.utimensat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/paths.blood#L175" target="_blank" rel="noopener" title="std.os.BorrowedDirFd.utimensat on GitHub">std/os/fd/paths.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedDirFd.utimensat(dir: std.os.BorrowedDirFd, name: str, times: std.os.FileTimes, flags: i32) needs { std.os.Libc } fails { std.os.Errno }
```

Sets access and modification timestamps on `name` relative to `dir` (`utimensat(2)`) with
`flags` (e.g. `0` or `std.os.AT_SYMLINK_NOFOLLOW`). Rejects empty `name` with `ENOENT`,
embedded NULs with `EINVAL`, retries `EINTR`, and fails `ENOSYS` on Windows and WASM.

</div>

<div class="ref-item" id="std-os-BorrowedFd"><a class="ref-name" href="#std-os-BorrowedFd">std.os.BorrowedFd</a><a class="ref-of" href="#of-std-os-BorrowedFd">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L197" target="_blank" rel="noopener" title="std.os.BorrowedFd on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub struct std.os.BorrowedFd
```

Non-owning borrow of an open OS descriptor (`Fd` or `DirFd`), so non-consuming I/O
(`read`, `pread`, `fstat`, `mmap_ro_fd`, `Poll.register_fd` / `modify_fd` / `deregister_fd`)
never needs to dismantle a linear descriptor via `into_raw` / `from_raw`. `raw` is `priv`
so code outside `std.os` cannot forge arbitrary descriptor numbers, and `Fd.borrow` /
`DirFd.borrow` tie the handle's scoped borrow origin directly to its owning descriptor.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let fd = std.os.from_raw(7)
let a = fd.borrow()
let line = "$a, same as a second borrow: ${a == fd.borrow()}"
let _ = std.os.into_raw(move fd)
std.sys.Stdio.write_out("$line\n")?
```

<div class="ref-members" id="of-std-os-BorrowedFd">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-os-BorrowedFd-fstat" data-of="std.os.BorrowedFd"><a class="ref-name" href="#std-os-BorrowedFd-fstat">std.os.BorrowedFd.fstat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L269" target="_blank" rel="noopener" title="std.os.BorrowedFd.fstat on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedFd.fstat(fd: std.os.BorrowedFd) -> std.sys.CStat needs { std.os.Libc } fails { std.os.Errno }
```

Stats borrowed descriptor `fd` (`fstat(2)`) via `FdAtSys.fstat` (or Win32 `GetFileInformationByHandle`).

<div class="ref-item" id="std-os-BorrowedFd-mmap_ro_fd" data-of="std.os.BorrowedFd"><a class="ref-name" href="#std-os-BorrowedFd-mmap_ro_fd">std.os.BorrowedFd.mmap_ro_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L374" target="_blank" rel="noopener" title="std.os.BorrowedFd.mmap_ro_fd on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedFd.mmap_ro_fd(fd: std.os.BorrowedFd, len: u64) -> std.ReadMap needs { std.os.Libc } fails { std.os.Errno }
```

Method form of [`std.os.mmap_ro_fd`](std-os.html#std-os-mmap_ro_fd).

<div class="ref-item" id="std-os-BorrowedFd-mmap_ro_fd_at" data-of="std.os.BorrowedFd"><a class="ref-name" href="#std-os-BorrowedFd-mmap_ro_fd_at">std.os.BorrowedFd.mmap_ro_fd_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L404" target="_blank" rel="noopener" title="std.os.BorrowedFd.mmap_ro_fd_at on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedFd.mmap_ro_fd_at(fd: std.os.BorrowedFd, offset: u64, len: u64) -> std.ReadMap needs { std.os.Libc } fails { std.os.Errno }
```

Method form of [`std.os.mmap_ro_fd_at`](std-os.html#std-os-mmap_ro_fd_at).

<div class="ref-item" id="std-os-BorrowedFd-pread" data-of="std.os.BorrowedFd"><a class="ref-name" href="#std-os-BorrowedFd-pread">std.os.BorrowedFd.pread</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L241" target="_blank" rel="noopener" title="std.os.BorrowedFd.pread on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedFd.pread(fd: std.os.BorrowedFd, mut buf: [u8], offset: u64) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Reads once from borrowed descriptor `fd` at `offset` into `buf` (at most `std.os.IO_MAX`
bytes) via `FdAtSys.pread`, leaving the file cursor untouched and retrying `EINTR`; `0` is
end of file. Offsets past `i64::MAX` fail `EINVAL`.

<div class="ref-item" id="std-os-BorrowedFd-pwrite" data-of="std.os.BorrowedFd"><a class="ref-name" href="#std-os-BorrowedFd-pwrite">std.os.BorrowedFd.pwrite</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L256" target="_blank" rel="noopener" title="std.os.BorrowedFd.pwrite on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedFd.pwrite(fd: std.os.BorrowedFd, buf: [u8], offset: u64) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Writes once to borrowed descriptor `fd` at `offset` from `buf` (clamped via `std.os.io_end`)
via `FdAtSys.pwrite` (or `win_pwrite` on Windows), leaving the file cursor untouched and
retrying `EINTR`. Fails `EINVAL` for `offset > std.sys.MAX_FILE_LEN` or `O_APPEND` descriptors,
and `EBADF` for read-only descriptors.

<div class="ref-item" id="std-os-BorrowedFd-pwrite_non_append" data-of="std.os.BorrowedFd"><a class="ref-name" href="#std-os-BorrowedFd-pwrite_non_append">std.os.BorrowedFd.pwrite_non_append</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L429" target="_blank" rel="noopener" title="std.os.BorrowedFd.pwrite_non_append on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedFd.pwrite_non_append(fd: std.os.BorrowedFd, buf: [u8], offset: u64) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Writes once to borrowed descriptor `fd` at `offset` from `buf` (clamped via
`std.os.io_end`) via `FdAtSys.pwrite` (or `win_pwrite` on Windows), leaving the file cursor
untouched and retrying `EINTR`, but **without** probing `fcntl(F_GETFL)`. The caller's sole
precondition is that `fd` does not carry `O_APPEND` on POSIX (where Linux may append instead of
writing at `offset`; Windows `win_pwrite` still rejects `O_APPEND` with `EINVAL`, and a
read-only descriptor still fails `EBADF` from the kernel). Use
[`std.os.BorrowedFd.pwrite`](std-os.html#std-os-BorrowedFd-pwrite) unless that proof is available. Fails `EINVAL` for
`offset > std.sys.MAX_FILE_LEN`.

<div class="ref-item" id="std-os-BorrowedFd-raw_fd" data-of="std.os.BorrowedFd"><a class="ref-name" href="#std-os-BorrowedFd-raw_fd">std.os.BorrowedFd.raw_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L223" target="_blank" rel="noopener" title="std.os.BorrowedFd.raw_fd on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedFd.raw_fd(fd: std.os.BorrowedFd) -> i32
```

The underlying OS descriptor number while the borrowed owner remains open.
Intended for stdlib-internal syscall wrappers.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let fd = std.os.from_raw(9)
let n: i32 = fd.borrow().raw_fd()
let _ = std.os.into_raw(move fd)
std.sys.Stdio.write_out("raw_fd = $n\n")?
```

<div class="ref-item" id="std-os-BorrowedFd-read" data-of="std.os.BorrowedFd"><a class="ref-name" href="#std-os-BorrowedFd-read">std.os.BorrowedFd.read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L229" target="_blank" rel="noopener" title="std.os.BorrowedFd.read on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub fn std.os.BorrowedFd.read(fd: std.os.BorrowedFd, mut buf: [u8]) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Reads once from borrowed descriptor `fd` into `buf` (at most `std.os.IO_MAX` bytes) via
`FdAtSys.read`, retrying `EINTR`; `0` is end of file.

</div>

<div class="ref-item" id="std-os-DarwinSigaction"><a class="ref-name" href="#std-os-DarwinSigaction">std.os.DarwinSigaction</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L102" target="_blank" rel="noopener" title="std.os.DarwinSigaction on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub struct std.os.DarwinSigaction { handler: u64, mask: u32, flags: i32 }
```

Darwin `struct sigaction` (`16` bytes, 8-aligned): `sa_handler` at 0, `sa_mask` (`sigset_t`
= `u32`) at 8, and `sa_flags` (`i32`) at 12.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let act = std.os.DarwinSigaction { handler: std.os.SIG_DFL, mask: 0, flags: 0 }
std.sys.Stdio.write_out("default action: ${act.handler == std.os.SIG_DFL}, mask ${act.mask}\n")?
```

<div class="ref-item" id="std-os-DirCursor"><a class="ref-name" href="#std-os-DirCursor">std.os.DirCursor</a><a class="ref-of" href="#of-std-os-DirCursor">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dirent.blood#L24" target="_blank" rel="noopener" title="std.os.DirCursor on GitHub">std/os/fd/dirent.blood ↗</a></div>

```blood sig
pub struct std.os.DirCursor
```

Streaming zero-allocation cursor over raw `getdents64` / `__getdirentries64` chunks read into a
caller-owned `std.bytes.Bytes` scratch buffer. Skips `.` and `..`, validates record framing and
trailing NUL bytes, and supports arbitrary non-UTF-8 entry names.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// A cursor over a chunk some reader already filled, starting at record offset 48.
let cur = std.os.DirCursor.over(4096, 48)
std.sys.Stdio.write_out("at ${cur.at()} of ${cur.chunk_bytes()} bytes\n")?
```

<div class="ref-members" id="of-std-os-DirCursor">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-os-DirCursor-at" data-of="std.os.DirCursor"><a class="ref-name" href="#std-os-DirCursor-at">std.os.DirCursor.at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dirent.blood#L49" target="_blank" rel="noopener" title="std.os.DirCursor.at on GitHub">std/os/fd/dirent.blood ↗</a></div>

```blood sig
pub fn std.os.DirCursor.at(cur: std.os.DirCursor) -> u64
```

The cursor's byte offset: the start of the record the next `next_in_chunk` decodes.

<div class="ref-item" id="std-os-DirCursor-chunk_bytes" data-of="std.os.DirCursor"><a class="ref-name" href="#std-os-DirCursor-chunk_bytes">std.os.DirCursor.chunk_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dirent.blood#L37" target="_blank" rel="noopener" title="std.os.DirCursor.chunk_bytes on GitHub">std/os/fd/dirent.blood ↗</a></div>

```blood sig
pub fn std.os.DirCursor.chunk_bytes(cur: std.os.DirCursor) -> u64
```

Byte count filled into `buf` by the most recent `DirCursor.read_chunk` call.

<div class="ref-item" id="std-os-DirCursor-chunk_has_name" data-of="std.os.DirCursor"><a class="ref-name" href="#std-os-DirCursor-chunk_has_name">std.os.DirCursor.chunk_has_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dirent.blood#L146" target="_blank" rel="noopener" title="std.os.DirCursor.chunk_has_name on GitHub">std/os/fd/dirent.blood ↗</a></div>

```blood sig
pub fn std.os.DirCursor.chunk_has_name(cur: std.os.DirCursor, buf: std.bytes.Bytes, target: str) -> bool
```

Scans the currently loaded chunk `buf[0..cur.filled]` in L1 cache without advancing `cur`,
returning `true` iff any entry in the chunk has exact name `target` (e.g. `"CACHEDIR.TAG"`).

<div class="ref-item" id="std-os-DirCursor-new" data-of="std.os.DirCursor"><a class="ref-name" href="#std-os-DirCursor-new">std.os.DirCursor.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dirent.blood#L32" target="_blank" rel="noopener" title="std.os.DirCursor.new on GitHub">std/os/fd/dirent.blood ↗</a></div>

```blood sig
pub fn std.os.DirCursor.new() -> std.os.DirCursor
```

Creates a fresh `DirCursor` positioned at the start of an open `DirFd`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let cur = std.os.DirCursor.new()
std.sys.Stdio.write_out("at ${cur.at()}, chunk ${cur.chunk_bytes()} bytes\n")?
```

<div class="ref-item" id="std-os-DirCursor-next" data-of="std.os.DirCursor"><a class="ref-name" href="#std-os-DirCursor-next">std.os.DirCursor.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dirent.blood#L196" target="_blank" rel="noopener" title="std.os.DirCursor.next on GitHub">std/os/fd/dirent.blood ↗</a></div>

```blood sig
pub fn std.os.DirCursor.next(mut cur: std.os.DirCursor, dir: std.os.DirFd, mut buf: std.bytes.Bytes, chunk_cap: u64) -> std.Option<std.os.RawDirent> needs { std.os.Libc } fails { std.os.Errno }
```

Yields the next non-dot `RawDirent` from `dir`, refilling `buf` (`chunk_cap` bytes) as needed.

<div class="ref-item" id="std-os-DirCursor-next_in_chunk" data-of="std.os.DirCursor"><a class="ref-name" href="#std-os-DirCursor-next_in_chunk">std.os.DirCursor.next_in_chunk</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dirent.blood#L180" target="_blank" rel="noopener" title="std.os.DirCursor.next_in_chunk on GitHub">std/os/fd/dirent.blood ↗</a></div>

```blood sig
pub fn std.os.DirCursor.next_in_chunk(mut cur: std.os.DirCursor, buf: std.bytes.Bytes) -> std.Option<std.os.RawDirent> fails { std.os.Errno }
```

Yields the next non-dot `RawDirent` from the currently loaded chunk `buf[0..cur.filled]`, or
`None` when the chunk is exhausted. Fails `EINVAL` on a malformed dirent record.

<div class="ref-item" id="std-os-DirCursor-over" data-of="std.os.DirCursor"><a class="ref-name" href="#std-os-DirCursor-over">std.os.DirCursor.over</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dirent.blood#L44" target="_blank" rel="noopener" title="std.os.DirCursor.over on GitHub">std/os/fd/dirent.blood ↗</a></div>

```blood sig
pub fn std.os.DirCursor.over(filled: u64, at: u64) -> std.os.DirCursor
```

A cursor over bytes some reader already filled into `buf[0..filled]`, positioned at record
offset `at`: parallel workers decode disjoint record ranges of one shared chunk without a
second `getdents` call.

<div class="ref-item" id="std-os-DirCursor-read_chunk" data-of="std.os.DirCursor"><a class="ref-name" href="#std-os-DirCursor-read_chunk">std.os.DirCursor.read_chunk</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dirent.blood#L93" target="_blank" rel="noopener" title="std.os.DirCursor.read_chunk on GitHub">std/os/fd/dirent.blood ↗</a></div>

```blood sig
pub fn std.os.DirCursor.read_chunk(mut cur: std.os.DirCursor, dir: std.os.DirFd, mut buf: std.bytes.Bytes, chunk_cap: u64) -> bool needs { std.os.Libc } fails { std.os.Errno }
```

Reads the next chunk of packed kernel dirents (`<= chunk_cap` bytes, clamped to
`4096..=2_147_483_647`) from `dir` into `buf`, returning `true` when at least one byte was read
and `false` at EOF.

</div>

<div class="ref-item" id="std-os-DirFd"><a class="ref-name" href="#std-os-DirFd">std.os.DirFd</a><a class="ref-of" href="#of-std-os-DirFd">39 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L47" target="_blank" rel="noopener" title="std.os.DirFd on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub linear struct std.os.DirFd
```

An owned OS directory descriptor opened `O_RDONLY | O_DIRECTORY | O_CLOEXEC`. `linear`, so
forgetting `std.os.DirFd.close(move dir)` (or `close_quiet`) is a check error. Relative `*at`
operations borrow `dir` without reading or moving any directory cursor; `list_dir`,
`list_dir_into`, and `DirCursor` read sequentially from the descriptor's current cursor.

<div class="ref-members" id="of-std-os-DirFd">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-os-DirFd-access_bytes" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-access_bytes">std.os.DirFd.access_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L539" target="_blank" rel="noopener" title="std.os.DirFd.access_bytes on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.access_bytes(dir: std.os.DirFd, rel: [u8], mode: i32) -> bool needs { std.os.Libc }
```

Whether the current *effective* user/group may access `rel` under `dir` with `mode` (use
[`std.os.X_OK`](std-os.html#std-os-X_OK) for `-t x`). A POSIX `faccessat(AT_EACCESS)` probe, so a mode bit another
identity owns is never mistaken for this user's permission; Windows answers `false`.

<div class="ref-item" id="std-os-DirFd-borrow" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-borrow">std.os.DirFd.borrow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L151" target="_blank" rel="noopener" title="std.os.DirFd.borrow on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.borrow(d: view std.os.DirFd) -> std.os.BorrowedFd from { d }
```

Borrows `d` as a non-owning [`std.os.BorrowedFd`](std-os.html#std-os-BorrowedFd) without consuming or dismantling `d`.

<div class="ref-item" id="std-os-DirFd-borrow_dir" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-borrow_dir">std.os.DirFd.borrow_dir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L70" target="_blank" rel="noopener" title="std.os.DirFd.borrow_dir on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.borrow_dir(d: view std.os.DirFd) -> std.os.BorrowedDirFd from { d }
```

Borrows `d` as a non-owning [`std.os.BorrowedDirFd`](std-os.html#std-os-BorrowedDirFd) without consuming or dismantling `d`.

<div class="ref-item" id="std-os-DirFd-close" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-close">std.os.DirFd.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L171" target="_blank" rel="noopener" title="std.os.DirFd.close on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.close(move dir: std.os.DirFd) needs { std.os.Libc } fails { std.os.Errno }
```

Closes `dir`, reporting any `close(2)` `Errno`.

<div class="ref-item" id="std-os-DirFd-close_quiet" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-close_quiet">std.os.DirFd.close_quiet</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L178" target="_blank" rel="noopener" title="std.os.DirFd.close_quiet on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.close_quiet(move dir: std.os.DirFd) needs { std.os.Libc }
```

Closes `dir` on an error cleanup path, ignoring any secondary `close(2)` `Errno`.

<div class="ref-item" id="std-os-DirFd-from_raw" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-from_raw">std.os.DirFd.from_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L166" target="_blank" rel="noopener" title="std.os.DirFd.from_raw on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.from_raw(raw: i32) -> std.os.DirFd needs { std.os.Libc }
```

Adopts an open directory descriptor previously yielded by `DirFd.into_raw`.

<div class="ref-item" id="std-os-DirFd-fstatat" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-fstatat">std.os.DirFd.fstatat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L664" target="_blank" rel="noopener" title="std.os.DirFd.fstatat on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.fstatat(dir: std.os.DirFd, rel: str, flags: i32) -> std.sys.CStat needs { std.os.Libc } fails { std.os.Errno }
```

Stats `rel` under `dir` (`fstatat(2)`) with `flags` (e.g. `std.os.AT_SYMLINK_NOFOLLOW`),
rejecting embedded NUL bytes with `EINVAL` and retrying `EINTR`.

<div class="ref-item" id="std-os-DirFd-fstatat_bytes" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-fstatat_bytes">std.os.DirFd.fstatat_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L515" target="_blank" rel="noopener" title="std.os.DirFd.fstatat_bytes on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.fstatat_bytes(dir: std.os.DirFd, rel: [u8], flags: i32) -> std.sys.CStat needs { std.os.Libc } fails { std.os.Errno }
```

Stats `rel` (raw non-NUL bytes, arbitrary non-UTF-8) under `dir` (`fstatat(2)`).

<div class="ref-item" id="std-os-DirFd-fstatat_in" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-fstatat_in">std.os.DirFd.fstatat_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L498" target="_blank" rel="noopener" title="std.os.DirFd.fstatat_in on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.fstatat_in(dir: std.os.DirFd, buf: std.bytes.Bytes, off: u64, len: u64, mut st: std.sys.CStat, flags: i32) needs { std.os.Libc } fails { std.os.Errno }
```

Zero-copy `fstatat(2)` directly out of NUL-terminated `buf[off..off + len]` into `st`.

<div class="ref-item" id="std-os-DirFd-into_raw" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-into_raw">std.os.DirFd.into_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L161" target="_blank" rel="noopener" title="std.os.DirFd.into_raw on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.into_raw(move dir: std.os.DirFd) -> i32
```

Releases linear ownership of `dir` into its raw descriptor (pair with `DirFd.from_raw` to close).

<div class="ref-item" id="std-os-DirFd-is_linux_kernfs" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-is_linux_kernfs">std.os.DirFd.is_linux_kernfs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L650" target="_blank" rel="noopener" title="std.os.DirFd.is_linux_kernfs on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.is_linux_kernfs(dir: std.os.DirFd) -> bool needs { std.os.Libc }
```

Whether `dir` resides on a Linux virtual kernel pseudo-filesystem (`fstatfs` `f_type`).

<div class="ref-item" id="std-os-DirFd-link_at_bytes" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-link_at_bytes">std.os.DirFd.link_at_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L456" target="_blank" rel="noopener" title="std.os.DirFd.link_at_bytes on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.link_at_bytes(old_dir: std.os.DirFd, old_rel: [u8], new_dir: std.os.DirFd, new_rel: [u8], flags: i32) needs { std.os.Libc } fails { std.os.Errno }
```

Hard-links `old_rel` under `old_dir` to `new_rel` under `new_dir` (`linkat(2)`).

<div class="ref-item" id="std-os-DirFd-linux_fs_magic" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-linux_fs_magic">std.os.DirFd.linux_fs_magic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L639" target="_blank" rel="noopener" title="std.os.DirFd.linux_fs_magic on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.linux_fs_magic(dir: std.os.DirFd) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Queries Linux `fstatfs(2)` `f_type` magic for open directory `dir` (`0` on non-Linux).

<div class="ref-item" id="std-os-DirFd-list_dir" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-list_dir">std.os.DirFd.list_dir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dirent.blood#L771" target="_blank" rel="noopener" title="std.os.DirFd.list_dir on GitHub">std/os/fd/dirent.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.list_dir(dir: std.os.DirFd) -> std.Vec<std.sys.DirEntry> needs { std.os.Libc } fails { std.os.Errno }
```

Lists the entries of `dir` without sorting, skipping `.`, `..`, and non-UTF-8 names; see
`std.os.DirFd.list_dir_into` for cursor and `DT_UNKNOWN` semantics.

<div class="ref-item" id="std-os-DirFd-list_dir_into" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-list_dir_into">std.os.DirFd.list_dir_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dirent.blood#L757" target="_blank" rel="noopener" title="std.os.DirFd.list_dir_into on GitHub">std/os/fd/dirent.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.list_dir_into(dir: std.os.DirFd, mut out: std.Vec<std.sys.DirEntry>) needs { std.os.Libc } fails { std.os.Errno }
```

Appends the entries of `dir` to `out` without sorting, skipping `.`, `..`, and non-UTF-8
names; see [`std.os.BorrowedDirFd.list_dir_into`](std-os.html#std-os-BorrowedDirFd-list_dir_into) for cursor and `DT_UNKNOWN` semantics.

<div class="ref-item" id="std-os-DirFd-mkdir_at_bytes" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-mkdir_at_bytes">std.os.DirFd.mkdir_at_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L434" target="_blank" rel="noopener" title="std.os.DirFd.mkdir_at_bytes on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.mkdir_at_bytes(dir: std.os.DirFd, rel: [u8], mode: u32) needs { std.os.Libc } fails { std.os.Errno }
```

Creates directory `rel` (raw non-NUL bytes, arbitrary non-UTF-8) under `dir` (`mkdirat(2)`).

<div class="ref-item" id="std-os-DirFd-open_at_bytes" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-open_at_bytes">std.os.DirFd.open_at_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L398" target="_blank" rel="noopener" title="std.os.DirFd.open_at_bytes on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.open_at_bytes(dir: std.os.DirFd, rel: [u8], flags: i32, mode: u32) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

Opens or creates file `rel` (raw non-NUL bytes, arbitrary non-UTF-8) under `dir` (`openat(2)`).
It adds no [`std.os.o_nofollow`](std-os.html#std-os-o_nofollow), so a plain open follows a symlink at `rel`.

<div class="ref-item" id="std-os-DirFd-open_dir" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-open_dir">std.os.DirFd.open_dir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L91" target="_blank" rel="noopener" title="std.os.DirFd.open_dir on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.open_dir(path: str) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

Opens directory `path` with `O_RDONLY | O_DIRECTORY | O_CLOEXEC`, failing `ENOTDIR` on
non-directories and `EINVAL` on embedded NUL bytes.

<div class="ref-item" id="std-os-DirFd-open_dir_at" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-open_dir_at">std.os.DirFd.open_dir_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L105" target="_blank" rel="noopener" title="std.os.DirFd.open_dir_at on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.open_dir_at(dir: std.os.DirFd, rel: str) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

Opens subdirectory `rel` relative to `dir` (`openat(2)`) with
`O_RDONLY | O_DIRECTORY | O_CLOEXEC`, failing `ENOTDIR` on non-directories and `EINVAL` on
embedded NUL bytes.

<div class="ref-item" id="std-os-DirFd-open_dir_at_bytes" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-open_dir_at_bytes">std.os.DirFd.open_dir_at_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L289" target="_blank" rel="noopener" title="std.os.DirFd.open_dir_at_bytes on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.open_dir_at_bytes(dir: std.os.DirFd, rel: [u8]) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

Opens subdirectory `rel` (raw non-NUL bytes, arbitrary non-UTF-8) under `dir` with
`O_RDONLY | O_DIRECTORY | O_CLOEXEC`.

<div class="ref-item" id="std-os-DirFd-open_dir_at_in" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-open_dir_at_in">std.os.DirFd.open_dir_at_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L242" target="_blank" rel="noopener" title="std.os.DirFd.open_dir_at_in on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.open_dir_at_in(dir: std.os.DirFd, buf: std.bytes.Bytes, off: u64, len: u64) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

Zero-copy `openat(2)` directory open directly out of NUL-terminated `buf[off..off + len]`
(`buf[off + len] == 0u8`), supporting arbitrary non-UTF-8 directory names.

<div class="ref-item" id="std-os-DirFd-open_dir_at_nofollow" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-open_dir_at_nofollow">std.os.DirFd.open_dir_at_nofollow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L199" target="_blank" rel="noopener" title="std.os.DirFd.open_dir_at_nofollow on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.open_dir_at_nofollow(dir: std.os.DirFd, rel: str) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

Opens subdirectory `rel` under `dir` (`openat(2)`) with `O_NOFOLLOW | O_DIRECTORY | O_CLOEXEC`.

<div class="ref-item" id="std-os-DirFd-open_dir_at_nofollow_bytes" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-open_dir_at_nofollow_bytes">std.os.DirFd.open_dir_at_nofollow_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L307" target="_blank" rel="noopener" title="std.os.DirFd.open_dir_at_nofollow_bytes on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.open_dir_at_nofollow_bytes(dir: std.os.DirFd, rel: [u8]) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

Opens subdirectory `rel` (raw non-NUL bytes, arbitrary non-UTF-8) under `dir` with
`O_RDONLY | O_DIRECTORY | O_NOFOLLOW | O_CLOEXEC`.

<div class="ref-item" id="std-os-DirFd-open_dir_at_nofollow_in" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-open_dir_at_nofollow_in">std.os.DirFd.open_dir_at_nofollow_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L260" target="_blank" rel="noopener" title="std.os.DirFd.open_dir_at_nofollow_in on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.open_dir_at_nofollow_in(dir: std.os.DirFd, buf: std.bytes.Bytes, off: u64, len: u64) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

Zero-copy `openat(2)` (`O_NOFOLLOW | O_DIRECTORY | O_CLOEXEC`) directly out of NUL-terminated
`buf[off..off + len]` (`buf[off + len] == 0u8`), supporting arbitrary non-UTF-8 names.

<div class="ref-item" id="std-os-DirFd-open_dir_bytes" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-open_dir_bytes">std.os.DirFd.open_dir_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L268" target="_blank" rel="noopener" title="std.os.DirFd.open_dir_bytes on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.open_dir_bytes(path: [u8]) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

Opens directory `path` (raw non-NUL bytes, arbitrary non-UTF-8) with `O_RDONLY | O_DIRECTORY | O_CLOEXEC`.

<div class="ref-item" id="std-os-DirFd-open_dir_nofollow" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-open_dir_nofollow">std.os.DirFd.open_dir_nofollow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L189" target="_blank" rel="noopener" title="std.os.DirFd.open_dir_nofollow on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.open_dir_nofollow(path: str) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

Opens `path` with `O_RDONLY | O_DIRECTORY | O_NOFOLLOW | O_CLOEXEC`, never following symlinks.

<div class="ref-item" id="std-os-DirFd-open_dir_nofollow_bytes" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-open_dir_nofollow_bytes">std.os.DirFd.open_dir_nofollow_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L274" target="_blank" rel="noopener" title="std.os.DirFd.open_dir_nofollow_bytes on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.open_dir_nofollow_bytes(path: [u8]) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

Opens directory `path` (raw non-NUL bytes, arbitrary non-UTF-8) with
`O_RDONLY | O_DIRECTORY | O_NOFOLLOW | O_CLOEXEC`.

<div class="ref-item" id="std-os-DirFd-open_file_at" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-open_file_at">std.os.DirFd.open_file_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L117" target="_blank" rel="noopener" title="std.os.DirFd.open_file_at on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.open_file_at(dir: std.os.DirFd, rel: str) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

Opens file `rel` relative to `dir` (`openat(2)`) with `O_RDONLY | O_CLOEXEC`, failing `EINVAL`
on embedded NUL bytes.

<div class="ref-item" id="std-os-DirFd-open_file_at_in" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-open_file_at_in">std.os.DirFd.open_file_at_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L414" target="_blank" rel="noopener" title="std.os.DirFd.open_file_at_in on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.open_file_at_in(dir: std.os.DirFd, buf: std.bytes.Bytes, off: u64, len: u64) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

Zero-copy `openat(2)` (`O_RDONLY | O_CLOEXEC`) directly out of NUL-terminated `buf[off..off + len]`.

<div class="ref-item" id="std-os-DirFd-open_path_bytes" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-open_path_bytes">std.os.DirFd.open_path_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L320" target="_blank" rel="noopener" title="std.os.DirFd.open_path_bytes on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.open_path_bytes(path: [u8], follow_final: bool) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

Opens a raw byte directory path of arbitrary length (`> PATH_MAX` safe) by splitting paths
`>= 900` B (Darwin) or `>= 3500` B (Linux) into `<= 768` B / `<= 3000` B `openat` hops.
Matches POSIX `open(2)` semantics identically across fast and chunked paths: intermediate
segments follow symlinks (e.g. macOS `/tmp -> /private/tmp` and symlinked walk roots), while
the final segment follows a symlink only when `follow_final` is `true` or `path` ends with
`'/'` (otherwise failing with `ELOOP` or `ENOTDIR` via `O_DIRECTORY | O_NOFOLLOW`).

<div class="ref-item" id="std-os-DirFd-raw_fd" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-raw_fd">std.os.DirFd.raw_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L156" target="_blank" rel="noopener" title="std.os.DirFd.raw_fd on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.raw_fd(dir: std.os.DirFd) -> i32
```

The underlying OS descriptor number while `dir` remains open.

<div class="ref-item" id="std-os-DirFd-remove_tree_at_bytes" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-remove_tree_at_bytes">std.os.DirFd.remove_tree_at_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dirent.blood#L648" target="_blank" rel="noopener" title="std.os.DirFd.remove_tree_at_bytes on GitHub">std/os/fd/dirent.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.remove_tree_at_bytes(parent: std.os.DirFd, leaf: [u8]) needs { std.os.Libc } fails { std.os.Errno }
```

Recursively removes directory subtree `leaf` relative to `parent` without following symlinks.
See [`std.os.BorrowedDirFd.remove_tree_at_bytes`](std-os.html#std-os-BorrowedDirFd-remove_tree_at_bytes).

<div class="ref-item" id="std-os-DirFd-rename_at_bytes" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-rename_at_bytes">std.os.DirFd.rename_at_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L476" target="_blank" rel="noopener" title="std.os.DirFd.rename_at_bytes on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.rename_at_bytes(old_dir: std.os.DirFd, old_rel: [u8], new_dir: std.os.DirFd, new_rel: [u8]) needs { std.os.Libc } fails { std.os.Errno }
```

Atomically renames `old_rel` under `old_dir` to `new_rel` under `new_dir` (`renameat(2)`).

<div class="ref-item" id="std-os-DirFd-statx_in" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-statx_in">std.os.DirFd.statx_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L554" target="_blank" rel="noopener" title="std.os.DirFd.statx_in on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.statx_in(dir: std.os.DirFd, buf: std.bytes.Bytes, off: u64, len: u64, flags: i32, mask: u32, mut stx: std.os.StatxBuf) needs { std.os.Libc } fails { std.os.Errno }
```

Zero-copy Linux `statx(2)` directly out of NUL-terminated `buf[off..off + len]` into `stx`.

<div class="ref-item" id="std-os-DirFd-statx_self" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-statx_self">std.os.DirFd.statx_self</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L572" target="_blank" rel="noopener" title="std.os.DirFd.statx_self on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.statx_self(dir: std.os.DirFd, mask: u32, mut stx: std.os.StatxBuf) needs { std.os.Libc } fails { std.os.Errno }
```

Linux `statx(2)` on open directory `dir` itself (`AT_EMPTY_PATH | AT_STATX_DONT_SYNC`).

<div class="ref-item" id="std-os-DirFd-sync" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-sync">std.os.DirFd.sync</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L146" target="_blank" rel="noopener" title="std.os.DirFd.sync on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.sync(dir: std.os.DirFd) needs { std.os.Libc } fails { std.os.Errno }
```

Flushes an open directory with the same full-sync and unsupported-filesystem rules as
`std.os.sync_dir`, but without reopening its path. On Windows `std.rt.win_sync` validates
the descriptor and returns without issuing a directory flush.

<div class="ref-item" id="std-os-DirFd-unlink_at" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-unlink_at">std.os.DirFd.unlink_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L585" target="_blank" rel="noopener" title="std.os.DirFd.unlink_at on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.unlink_at(dir: std.os.DirFd, rel: str, flags: i32) needs { std.os.Libc } fails { std.os.Errno }
```

Unlinks `rel` under `dir` (`unlinkat(2)`), retrying `EINTR`; never follows symlinks.

<div class="ref-item" id="std-os-DirFd-unlink_at_bytes" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-unlink_at_bytes">std.os.DirFd.unlink_at_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L621" target="_blank" rel="noopener" title="std.os.DirFd.unlink_at_bytes on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.unlink_at_bytes(dir: std.os.DirFd, rel: [u8], flags: i32) needs { std.os.Libc } fails { std.os.Errno }
```

Unlinks `rel` (raw non-NUL bytes, arbitrary non-UTF-8) under `dir` (`unlinkat(2)`).

<div class="ref-item" id="std-os-DirFd-unlink_at_in" data-of="std.os.DirFd"><a class="ref-name" href="#std-os-DirFd-unlink_at_in">std.os.DirFd.unlink_at_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L605" target="_blank" rel="noopener" title="std.os.DirFd.unlink_at_in on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.DirFd.unlink_at_in(dir: std.os.DirFd, buf: std.bytes.Bytes, off: u64, len: u64, flags: i32) needs { std.os.Libc } fails { std.os.Errno }
```

Zero-copy `unlinkat(2)` directly out of NUL-terminated `buf[off..off + len]`.

</div>

<div class="ref-item" id="std-os-DirPin"><a class="ref-name" href="#std-os-DirPin">std.os.DirPin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/pin_pool.blood#L11" target="_blank" rel="noopener" title="std.os.DirPin on GitHub">std/os/fd/pin_pool.blood ↗</a></div>

```blood sig
pub struct std.os.DirPin
```

Generation- and pool-checked token referencing one pinned parent `DirFd` inside its owning
`DirPinPool`. Never exposes a raw `i32` descriptor outside `std.os`.

<div class="ref-item" id="std-os-DirPinPool"><a class="ref-name" href="#std-os-DirPinPool">std.os.DirPinPool</a><a class="ref-of" href="#of-std-os-DirPinPool">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/pin_pool.blood#L45" target="_blank" rel="noopener" title="std.os.DirPinPool on GitHub">std/os/fd/pin_pool.blood ↗</a></div>

```blood sig
pub linear struct std.os.DirPinPool
```

Per-worker bounded pool of reference-counted open parent directory descriptors (`linear` so all
held descriptors must be closed via `DirPinPool.close(move pool)`).

<div class="ref-members" id="of-std-os-DirPinPool">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-os-DirPinPool-close" data-of="std.os.DirPinPool"><a class="ref-name" href="#std-os-DirPinPool-close">std.os.DirPinPool.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/pin_pool.blood#L227" target="_blank" rel="noopener" title="std.os.DirPinPool.close on GitHub">std/os/fd/pin_pool.blood ↗</a></div>

```blood sig
pub fn std.os.DirPinPool.close(move pool: std.os.DirPinPool) needs { std.os.Libc }
```

Closes all remaining pinned descriptors and consumes linear `pool`.

<div class="ref-item" id="std-os-DirPinPool-fstatat_in" data-of="std.os.DirPinPool"><a class="ref-name" href="#std-os-DirPinPool-fstatat_in">std.os.DirPinPool.fstatat_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/pin_pool.blood#L177" target="_blank" rel="noopener" title="std.os.DirPinPool.fstatat_in on GitHub">std/os/fd/pin_pool.blood ↗</a></div>

```blood sig
pub fn std.os.DirPinPool.fstatat_in(pool: std.os.DirPinPool, pin: std.os.DirPin, buf: std.bytes.Bytes, off: u64, len: u64, mut st: std.sys.CStat, flags: i32) needs { std.os.Libc } fails { std.os.Errno }
```

Zero-copy `fstatat(2)` relative to `pin` directly out of NUL-terminated `buf[off..off + len]`.

<div class="ref-item" id="std-os-DirPinPool-new" data-of="std.os.DirPinPool"><a class="ref-name" href="#std-os-DirPinPool-new">std.os.DirPinPool.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/pin_pool.blood#L123" target="_blank" rel="noopener" title="std.os.DirPinPool.new on GitHub">std/os/fd/pin_pool.blood ↗</a></div>

```blood sig
pub fn std.os.DirPinPool.new(budget: u32) -> std.os.DirPinPool
```

Creates a `DirPinPool` allowing at most `budget` simultaneously open parent descriptors.

<div class="ref-item" id="std-os-DirPinPool-open_dir_at_nofollow_in" data-of="std.os.DirPinPool"><a class="ref-name" href="#std-os-DirPinPool-open_dir_at_nofollow_in">std.os.DirPinPool.open_dir_at_nofollow_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/pin_pool.blood#L167" target="_blank" rel="noopener" title="std.os.DirPinPool.open_dir_at_nofollow_in on GitHub">std/os/fd/pin_pool.blood ↗</a></div>

```blood sig
pub fn std.os.DirPinPool.open_dir_at_nofollow_in(pool: std.os.DirPinPool, pin: std.os.DirPin, buf: std.bytes.Bytes, off: u64, len: u64) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

Zero-copy `openat(2)` (`O_RDONLY | O_DIRECTORY | O_NOFOLLOW | O_CLOEXEC`) relative to `pin`
directly out of NUL-terminated `buf[off..off + len]`.

<div class="ref-item" id="std-os-DirPinPool-pin_or_close" data-of="std.os.DirPinPool"><a class="ref-name" href="#std-os-DirPinPool-pin_or_close">std.os.DirPinPool.pin_or_close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/pin_pool.blood#L134" target="_blank" rel="noopener" title="std.os.DirPinPool.pin_or_close on GitHub">std/os/fd/pin_pool.blood ↗</a></div>

```blood sig
pub fn std.os.DirPinPool.pin_or_close(pool: std.os.DirPinPool, move dir: std.os.DirFd, refs: u32) -> std.Option<std.os.DirPin> needs { std.os.Libc }
```

Consumes `dir`: pins it with `refs` outstanding child references when `refs > 0` and
`pool.pinned < pool.budget`, otherwise closes `dir` quietly and returns `None`.

<div class="ref-item" id="std-os-DirPinPool-pinned_count" data-of="std.os.DirPinPool"><a class="ref-name" href="#std-os-DirPinPool-pinned_count">std.os.DirPinPool.pinned_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/pin_pool.blood#L128" target="_blank" rel="noopener" title="std.os.DirPinPool.pinned_count on GitHub">std/os/fd/pin_pool.blood ↗</a></div>

```blood sig
pub fn std.os.DirPinPool.pinned_count(pool: std.os.DirPinPool) -> u32
```

Number of currently open pinned descriptors in `pool`.

<div class="ref-item" id="std-os-DirPinPool-release" data-of="std.os.DirPinPool"><a class="ref-name" href="#std-os-DirPinPool-release">std.os.DirPinPool.release</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/pin_pool.blood#L206" target="_blank" rel="noopener" title="std.os.DirPinPool.release on GitHub">std/os/fd/pin_pool.blood ↗</a></div>

```blood sig
pub fn std.os.DirPinPool.release(pool: std.os.DirPinPool, pin: std.os.DirPin) needs { std.os.Libc }
```

Releases one external reference to `pin`, closing the underlying `DirFd` once both external
`refs` and any in-flight descriptor syscalls reach `0`.

<div class="ref-item" id="std-os-DirPinPool-statx_in" data-of="std.os.DirPinPool"><a class="ref-name" href="#std-os-DirPinPool-statx_in">std.os.DirPinPool.statx_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/pin_pool.blood#L193" target="_blank" rel="noopener" title="std.os.DirPinPool.statx_in on GitHub">std/os/fd/pin_pool.blood ↗</a></div>

```blood sig
pub fn std.os.DirPinPool.statx_in(pool: std.os.DirPinPool, pin: std.os.DirPin, buf: std.bytes.Bytes, off: u64, len: u64, flags: i32, mask: u32, mut stx: std.os.StatxBuf) needs { std.os.Libc } fails { std.os.Errno }
```

Zero-copy Linux `statx(2)` relative to `pin` directly out of NUL-terminated `buf[off..off + len]`.

</div>

<div class="ref-item" id="std-os-EpollEntry"><a class="ref-name" href="#std-os-EpollEntry">std.os.EpollEntry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L376" target="_blank" rel="noopener" title="std.os.EpollEntry on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub struct std.os.EpollEntry { words: [u32; 4] }
```

One `struct epoll_event` as four 32-bit words, the shape the kernel reads through a
pointer: x86_64 copies 12 bytes (`events`, then `data`), aarch64 copies 16 (`events`, a pad
word, then `data`). [`std.os.ep_entry_for`](std-os.html#std-os-ep_entry_for) writes the words the host's kernel reads.

<div class="ref-item" id="std-os-EpollEvents"><a class="ref-name" href="#std-os-EpollEvents">std.os.EpollEvents</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L384" target="_blank" rel="noopener" title="std.os.EpollEvents on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub struct std.os.EpollEvents { words: [u32; 256] }
```

The room 64 `epoll_event`s take: 768 bytes on x86_64, 1024 on aarch64, so the buffer is
always the larger and [`std.os.epoll_layout`](std-os.html#std-os-epoll_layout) reads the kernel's own stride back.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// Room for 64 events at the larger aarch64 stride (4 words each).
let buf = std.os.EpollEvents { words: [0u32; 256] }
let layout = std.os.epoll_layout(std.os.CpuArch.Aarch64)
std.sys.Stdio.write_out("${buf.words.len} words hold ${buf.words.len / layout.stride} events\n")?
```

<div class="ref-item" id="std-os-EpollEvents512"><a class="ref-name" href="#std-os-EpollEvents512">std.os.EpollEvents512</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L392" target="_blank" rel="noopener" title="std.os.EpollEvents512 on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub struct std.os.EpollEvents512 { words: [u32; 2048] }
```

The room 512 `epoll_event`s take: 6144 bytes on x86_64, 8192 on aarch64, so the buffer is
always the larger and [`std.os.epoll_layout`](std-os.html#std-os-epoll_layout) reads the kernel's own stride back.

<div class="ref-item" id="std-os-EpollLayout"><a class="ref-name" href="#std-os-EpollLayout">std.os.EpollLayout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L399" target="_blank" rel="noopener" title="std.os.EpollLayout on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub struct std.os.EpollLayout { stride: u64, data_at: u64 }
```

How one `epoll_event` sits in [`std.os.EpollEvents`](std-os.html#std-os-EpollEvents), in 32-bit words: `stride` from one
event to the next, `data_at` the word holding `data`'s low half.

<div class="ref-item" id="std-os-Errno"><a class="ref-name" href="#std-os-Errno">std.os.Errno</a><a class="ref-of" href="#of-std-os-Errno">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L104" target="_blank" rel="noopener" title="std.os.Errno on GitHub">std/os.blood ↗</a></div>

```blood sig
pub struct std.os.Errno { code: i32 }
```

A POSIX `errno` code raised when a fallible `std.os.Libc` function returns a negative value.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let e = std.os.Errno { code: std.os.ENOENT }
std.sys.Stdio.write_out("${e.name()}: ${e.message()}\n")?
let got = try { std.os.validate_single_leaf_bytes_in(false, "..")?; "ok" } catch { e => "failed with ${e.name()}" }
std.sys.Stdio.write_out("\"..\": $got\n")?
```

<div class="ref-members" id="of-std-os-Errno">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-os-Errno-message" data-of="std.os.Errno"><a class="ref-name" href="#std-os-Errno-message">std.os.Errno.message</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno.blood#L17" target="_blank" rel="noopener" title="std.os.Errno.message on GitHub">std/os/errno.blood ↗</a></div>

```blood sig
pub fn std.os.Errno.message(e: std.os.Errno) -> str
```

What `strerror` says for `e` on the build target (`No such file or directory`); a code std
doesn't name reads as the C library's fallback, `Unknown error: 140` (`Unknown error 140` on
Linux).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.os.Errno { code: std.os.ENOENT }.message()}\n")?
std.sys.Stdio.write_out("${std.os.Errno { code: std.os.EACCES }.message()}\n")?
```

<div class="ref-item" id="std-os-Errno-name" data-of="std.os.Errno"><a class="ref-name" href="#std-os-Errno-name">std.os.Errno.name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno.blood#L7" target="_blank" rel="noopener" title="std.os.Errno.name on GitHub">std/os/errno.blood ↗</a></div>

```blood sig
pub fn std.os.Errno.name(e: std.os.Errno) -> str
```

The C name of `e`'s code (`ENOENT`), or `""` for a code std doesn't name.

</div>

<div class="ref-item" id="std-os-EventFdBuf"><a class="ref-name" href="#std-os-EventFdBuf">std.os.EventFdBuf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L415" target="_blank" rel="noopener" title="std.os.EventFdBuf on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub struct std.os.EventFdBuf { value: u64 }
```

8-byte host-endian counter buffer for Linux `eventfd(2)` stack reads and writes (zero heap).

<div class="ref-item" id="std-os-Fd"><a class="ref-name" href="#std-os-Fd">std.os.Fd</a><a class="ref-of" href="#of-std-os-Fd">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L158" target="_blank" rel="noopener" title="std.os.Fd on GitHub">std/os.blood ↗</a></div>

```blood sig
pub linear struct std.os.Fd
```

An owned OS file descriptor. `linear`, so forgetting `std.os.close(move fd)` is a check error.
`raw` is `priv`: application code cannot read `fd.raw`, construct an `Fd` literal or
destructure an `Fd`. Read the number with `fd.borrow().raw_fd()` or transfer ownership
with [`std.os.into_raw`](std-os.html#std-os-into_raw) and [`std.os.from_raw`](std-os.html#std-os-from_raw).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// Fd is linear: it must be closed or handed back with into_raw.
let fd = std.os.from_raw(0)
let line = "descriptor ${fd.borrow().raw_fd()}"
let raw = std.os.into_raw(move fd)
std.sys.Stdio.write_out("$line, released as $raw\n")?
```

<div class="ref-members" id="of-std-os-Fd">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-os-Fd-borrow" data-of="std.os.Fd"><a class="ref-name" href="#std-os-Fd-borrow">std.os.Fd.borrow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L208" target="_blank" rel="noopener" title="std.os.Fd.borrow on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub fn std.os.Fd.borrow(f: view std.os.Fd) -> std.os.BorrowedFd from { f }
```

Borrows `f` as a non-owning [`std.os.BorrowedFd`](std-os.html#std-os-BorrowedFd) without consuming or dismantling `f`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let fd = std.os.from_raw(4)
let b: std.os.BorrowedFd = fd.borrow()
// Borrowing leaves fd owned, so it still has to be released.
let n = b.raw_fd()
let _ = std.os.into_raw(move fd)
std.sys.Stdio.write_out("borrowed descriptor $n\n")?
```

<div class="ref-item" id="std-os-Fd-fstat" data-of="std.os.Fd"><a class="ref-name" href="#std-os-Fd-fstat">std.os.Fd.fstat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L459" target="_blank" rel="noopener" title="std.os.Fd.fstat on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub fn std.os.Fd.fstat(fd: std.os.Fd) -> std.sys.CStat needs { std.os.Libc } fails { std.os.Errno }
```

Stats open descriptor `fd` (`fstat(2)`) via `FdAtSys.fstat`, retrying `EINTR`.

<div class="ref-item" id="std-os-Fd-lseek" data-of="std.os.Fd"><a class="ref-name" href="#std-os-Fd-lseek">std.os.Fd.lseek</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L465" target="_blank" rel="noopener" title="std.os.Fd.lseek on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub fn std.os.Fd.lseek(fd: std.os.Fd, offset: i64, whence: i32) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Repositions `fd`'s file offset (`lseek(2)` with `SEEK_SET`/`SEEK_CUR`/`SEEK_END`) via
`FdAtSys.lseek`, retrying `EINTR`, returning the resulting byte offset.

<div class="ref-item" id="std-os-Fd-pread" data-of="std.os.Fd"><a class="ref-name" href="#std-os-Fd-pread">std.os.Fd.pread</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L417" target="_blank" rel="noopener" title="std.os.Fd.pread on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub fn std.os.Fd.pread(fd: std.os.Fd, mut buf: [u8], offset: u64) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Reads once from `fd` at `offset` into `buf` (at most `std.os.IO_MAX` bytes) via
`FdAtSys.pread`, leaving `fd`'s file cursor untouched and retrying `EINTR`; `0` is end of
file. Offsets past `i64::MAX` fail `EINVAL`.

<div class="ref-item" id="std-os-Fd-pwrite" data-of="std.os.Fd"><a class="ref-name" href="#std-os-Fd-pwrite">std.os.Fd.pwrite</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L447" target="_blank" rel="noopener" title="std.os.Fd.pwrite on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub fn std.os.Fd.pwrite(fd: std.os.Fd, buf: [u8], offset: u64) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Writes once to `fd` at `offset` from `buf` (clamped via `std.os.io_end`) via `FdAtSys.pwrite`
(or `win_pwrite` on Windows), leaving `fd`'s file cursor untouched and retrying `EINTR`. Fails
`EINVAL` for `offset > std.sys.MAX_FILE_LEN` or `O_APPEND` descriptors, and `EBADF` for
read-only descriptors.

<div class="ref-item" id="std-os-Fd-pwrite_non_append" data-of="std.os.Fd"><a class="ref-name" href="#std-os-Fd-pwrite_non_append">std.os.Fd.pwrite_non_append</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L454" target="_blank" rel="noopener" title="std.os.Fd.pwrite_non_append on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub fn std.os.Fd.pwrite_non_append(fd: std.os.Fd, buf: [u8], offset: u64) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Method form of [`std.os.BorrowedFd.pwrite_non_append`](std-os.html#std-os-BorrowedFd-pwrite_non_append): writes once at `offset` without the
`fcntl(F_GETFL)` probe, leaving `fd`'s cursor untouched. Use only with a descriptor that does
not carry `O_APPEND` on POSIX; otherwise call [`std.os.Fd.pwrite`](std-os.html#std-os-Fd-pwrite).

<div class="ref-item" id="std-os-Fd-read" data-of="std.os.Fd"><a class="ref-name" href="#std-os-Fd-read">std.os.Fd.read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L410" target="_blank" rel="noopener" title="std.os.Fd.read on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub fn std.os.Fd.read(fd: std.os.Fd, mut buf: [u8]) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Reads once from `fd` into `buf` (at most `std.os.IO_MAX` bytes) via `FdAtSys.read`, retrying
`EINTR`; `0` is end of file.

</div>

<div class="ref-item" id="std-os-FileTimes"><a class="ref-name" href="#std-os-FileTimes">std.os.FileTimes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L21" target="_blank" rel="noopener" title="std.os.FileTimes on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub struct std.os.FileTimes { access: Timespec, modified: Timespec }
```

Access and modification timestamps (`const struct timespec times[2]`) for [`std.os.futimens`](std-os.html#std-os-futimens)
and [`std.os.utimensat`](std-os.html#std-os-utimensat). Set `nsec` to [`std.os.UTIME_NOW`](std-os.html#std-os-UTIME_NOW) or [`std.os.UTIME_OMIT`](std-os.html#std-os-UTIME_OMIT) to stamp
the current time or leave a slot unchanged.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let t = std.os.FileTimes {
    access: std.os.Timespec { sec: 1_700_000_000, nsec: 0 },
    modified: std.os.Timespec { sec: 1_700_000_060, nsec: 500 },
}
std.sys.Stdio.write_out("modified ${t.modified.sec - t.access.sec} s after access\n")?
```

<div class="ref-item" id="std-os-Kevent64"><a class="ref-name" href="#std-os-Kevent64">std.os.Kevent64</a><a class="ref-of" href="#of-std-os-Kevent64">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L260" target="_blank" rel="noopener" title="std.os.Kevent64 on GitHub">std/os.blood ↗</a></div>

```blood sig
pub struct std.os.Kevent64 { ident: u64, filter: i16, flags: u16, fflags: u32, data: i64, udata: u64, ext: [u64; 2] }
```

Darwin's `struct kevent64_s` (48 bytes, 8-aligned): one change or event for `kevent64`.
`filter` is a negative constant (`EVFILT_READ` = -1, `EVFILT_WRITE` = -2), never a bitmask.
`fflags`, `data` and `ext` default to zero, so a constructor names only what it sets.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let ev = std.os.Kevent64 { ident: 3, filter: std.os.EVFILT_READ, flags: std.os.EV_ADD | std.os.EV_CLEAR, udata: 42 }
std.sys.Stdio.write_out("ident ${ev.ident} filter ${ev.filter} flags ${ev.flags} udata ${ev.udata} data ${ev.data}\n")?
```

<div class="ref-members" id="of-std-os-Kevent64">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-os-Kevent64-change" data-of="std.os.Kevent64"><a class="ref-name" href="#std-os-Kevent64-change">std.os.Kevent64.change</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L757" target="_blank" rel="noopener" title="std.os.Kevent64.change on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub fn std.os.Kevent64.change(ident: u64, filter: i16, flags: u16, udata: u64) -> std.os.Kevent64
```

A change for `Poll.wait`: apply `flags` (`EV_*`) to `filter` (`EVFILT_*`) on descriptor
`ident`, tagging its events with `udata`. `fflags`, `data` and `ext` are zero.

<div class="ref-item" id="std-os-Kevent64-zero" data-of="std.os.Kevent64"><a class="ref-name" href="#std-os-Kevent64-zero">std.os.Kevent64.zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L762" target="_blank" rel="noopener" title="std.os.Kevent64.zero on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub fn std.os.Kevent64.zero() -> std.os.Kevent64
```

An all-zero `Kevent64`, to fill an event buffer before `Poll.wait` writes into it.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let ev = std.os.Kevent64.zero()
std.sys.Stdio.write_out("ident ${ev.ident} filter ${ev.filter} flags ${ev.flags}\n")?
```

</div>

<div class="ref-item" id="std-os-KeventBatch64"><a class="ref-name" href="#std-os-KeventBatch64">std.os.KeventBatch64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L134" target="_blank" rel="noopener" title="std.os.KeventBatch64 on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub struct std.os.KeventBatch64 { items: [Kevent64; 64] }
```

Contiguous 64-slot `Kevent64` batch (`3072` bytes, 8-aligned) passed by pointer to `kevent64`,
matching Linux `epoll`'s 64-event wait batch.

<div class="ref-item" id="std-os-KeventBatch8"><a class="ref-name" href="#std-os-KeventBatch8">std.os.KeventBatch8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L128" target="_blank" rel="noopener" title="std.os.KeventBatch8 on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub struct std.os.KeventBatch8 { items: [Kevent64; 8] }
```

Contiguous 8-slot `Kevent64` batch (`384` bytes, 8-aligned) passed by pointer to `kevent64`.

<div class="ref-item" id="std-os-KtlsRecv"><a class="ref-name" href="#std-os-KtlsRecv">std.os.KtlsRecv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/ktls.blood#L95" target="_blank" rel="noopener" title="std.os.KtlsRecv on GitHub">std/os/ktls.blood ↗</a></div>

```blood sig
pub struct std.os.KtlsRecv { bytes: u64, record_type: std.Option<u8>, cmsg_truncated: bool }
```

Result of one [`std.os.ktls_recv`](std-os.html#std-os-ktls_recv) call on a kTLS `Rx` socket.

- `bytes: u64`: Decrypted payload bytes written into `buf[0..bytes]` (`0` on EOF or empty record).
- `record_type: std.Option<u8>`: TLS content type from `SOL_TLS` / [`std.os.KTLS_GET_RECORD_TYPE`](std-os.html#std-os-KTLS_GET_RECORD_TYPE), when supplied by the kernel.
- `cmsg_truncated: bool`: True when the kernel set `MSG_CTRUNC` (ancillary control buffer was too small).

<div class="ref-item" id="std-os-LinuxSigaction"><a class="ref-name" href="#std-os-LinuxSigaction">std.os.LinuxSigaction</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L113" target="_blank" rel="noopener" title="std.os.LinuxSigaction on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub struct std.os.LinuxSigaction { handler: u64, mask: [u64; 16], flags: i32, pad: i32, restorer: u64 }
```

Linux glibc and musl `struct sigaction` (`152` bytes, 8-aligned): `sa_handler` at 0, `sa_mask`
(`128` bytes) at 8, `sa_flags` at 136, and `sa_restorer` at 144. Android's Bionic orders the
fields differently.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let act = std.os.LinuxSigaction { handler: std.os.SIG_IGN, mask: [0u64; 16], flags: 0, pad: 0, restorer: 0 }
std.sys.Stdio.write_out("ignores the signal: ${act.handler == std.os.SIG_IGN}\n")?
```

<div class="ref-item" id="std-os-OsNames"><a class="ref-name" href="#std-os-OsNames">std.os.OsNames</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L60" target="_blank" rel="noopener" title="std.os.OsNames on GitHub">std/os.blood ↗</a></div>

```blood sig
pub struct std.os.OsNames { exe_suffix: str, test_bin_suffix: str, dll_prefix: str, dll_suffix: str, null_device: str }
```

Executable, test-binary, and dynamic-library filename affixes plus the null device for one
target OS.

<div class="ref-item" id="std-os-PollBatch"><a class="ref-name" href="#std-os-PollBatch">std.os.PollBatch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L241" target="_blank" rel="noopener" title="std.os.PollBatch on GitHub">std/os.blood ↗</a></div>

```blood sig
pub struct std.os.PollBatch { items: [PollFd; 16] }
```

The descriptors one `poll` waits on at once: sixteen `struct pollfd` in a row (128 bytes),
`nfds` counting the filled ones at the front. A wait on more goes in rounds, or through
`std.os.Poll`, the kernel's own readiness queue. `Libc.poll` takes one of these by pointer.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let b = std.os.poll_batch(3, std.os.POLLIN)
b.items[1] = std.os.PollFd { fd: 4, events: std.os.POLLOUT, revents: 0 }
// Pass nfds = 2 to poll so it reads the first two entries.
std.sys.Stdio.write_out("${b.items[0].fd}:${b.items[0].events} ${b.items[1].fd}:${b.items[1].events}\n")?
```

<div class="ref-item" id="std-os-PollFd"><a class="ref-name" href="#std-os-PollFd">std.os.PollFd</a><a class="ref-of" href="#of-std-os-PollFd">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L230" target="_blank" rel="noopener" title="std.os.PollFd on GitHub">std/os.blood ↗</a></div>

```blood sig
pub struct std.os.PollFd { fd: i32, events: i16, revents: i16 }
```

One `struct pollfd` (8 bytes): the descriptor, the `POLL*` events wanted and the ones it
reported.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let p = std.os.PollFd { fd: 5, events: std.os.POLLIN, revents: std.os.POLLIN | std.os.POLLHUP }
std.sys.Stdio.write_out("fd ${p.fd} readable: ${(p.revents & std.os.POLLIN) != 0}, hung up: ${(p.revents & std.os.POLLHUP) != 0}\n")?
```

<div class="ref-members" id="of-std-os-PollFd">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-os-PollFd-new" data-of="std.os.PollFd"><a class="ref-name" href="#std-os-PollFd-new">std.os.PollFd.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L768" target="_blank" rel="noopener" title="std.os.PollFd.new on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub fn std.os.PollFd.new(fd: std.os.BorrowedFd, events: i16) -> std.os.PollFd
```

One `poll(2)` entry watching borrowed descriptor `fd` for `events` (`std.os.POLLIN`,
`std.os.POLLOUT`), with `revents` zeroed. Must only be polled while `fd`'s owner stays open.

</div>

<div class="ref-item" id="std-os-RawDirent"><a class="ref-name" href="#std-os-RawDirent">std.os.RawDirent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dirent.blood#L12" target="_blank" rel="noopener" title="std.os.RawDirent on GitHub">std/os/fd/dirent.blood ↗</a></div>

```blood sig
pub struct std.os.RawDirent { name_off: u64, name_len: u64, dtype: u8, hidden: bool, ino: u64 }
```

Zero-copy coordinates of one non-dot entry inside a `DirCursor` buffer (`buf[name_off..name_off + name_len]`,
guaranteed NUL-terminated at `buf[name_off + name_len] == 0`). `dtype` is the kernel `DT_*` byte
(`0` = `DT_UNKNOWN`, `4` = `DT_DIR`, `8` = `DT_REG`, `10` = `DT_LNK`).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let d = std.os.RawDirent { name_off: 19, name_len: 5, dtype: 4 }
std.sys.Stdio.write_out("$d\n")?
std.sys.Stdio.write_out("is a directory: ${d.dtype == 4u8}\n")?
```

<div class="ref-item" id="std-os-SignalfdSiginfo"><a class="ref-name" href="#std-os-SignalfdSiginfo">std.os.SignalfdSiginfo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L423" target="_blank" rel="noopener" title="std.os.SignalfdSiginfo on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub struct std.os.SignalfdSiginfo { words: [u32; 32] }
```

128-byte buffer for Linux's `struct signalfd_siginfo` (`<sys/signalfd.h>`), read whole with one
`read`; `ssi_signo`, the `u32` at byte 0, is `words[0]`.

<div class="ref-item" id="std-os-SockAddrIn"><a class="ref-name" href="#std-os-SockAddrIn">std.os.SockAddrIn</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L170" target="_blank" rel="noopener" title="std.os.SockAddrIn on GitHub">std/os.blood ↗</a></div>

```blood sig
pub struct std.os.SockAddrIn { len: u8, family: u8, port: u16, addr: u32, zero: [u8; 120] }
```

A socket address as C sees it: `struct sockaddr_in` (16 bytes) at the front of a
`sockaddr_storage`-sized 128-byte place, so `connect` carries any family's address
(`getaddrinfo` writes up to 28 bytes for IPv6) without a second C shape. `port` and `addr` are
in network byte order. Darwin starts it with `len` (16) and a one-byte `family` (`AF_INET`, 2);
Linux with a two-byte little-endian `family`, so there `len` holds 2 and `family` 0
(`std.os.sockaddr_in`). Crosses into C by pointer.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let sa = std.os.sockaddr_in(std.os.htons(8080), std.os.htonl(0x7f00_0001))
// port and addr are in network byte order; len and family depend on the OS.
std.sys.Stdio.write_out("port field ${sa.port}, decoded ${std.os.sockaddr_decode(sa, 16)?}\n")?
```

<div class="ref-item" id="std-os-SockLen"><a class="ref-name" href="#std-os-SockLen">std.os.SockLen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L182" target="_blank" rel="noopener" title="std.os.SockLen on GitHub">std/os.blood ↗</a></div>

```blood sig
pub struct std.os.SockLen { len: u32 }
```

`socklen_t` (4 bytes) passed by pointer: the room `accept` may fill on the way in, the
address length it wrote on the way out.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// The room getpeername may fill; the kernel writes the real length back.
let len = std.os.SockLen { len: 128 }
std.sys.Stdio.write_out("room: ${len.len} bytes\n")?
```

<div class="ref-item" id="std-os-SockOpt"><a class="ref-name" href="#std-os-SockOpt">std.os.SockOpt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L189" target="_blank" rel="noopener" title="std.os.SockOpt on GitHub">std/os.blood ↗</a></div>

```blood sig
pub struct std.os.SockOpt { value: i32 }
```

An integer socket option value, the 4 bytes `setsockopt` reads through `optval`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let on = std.os.SockOpt { value: 1 }
std.sys.Stdio.write_out("setsockopt reads ${on.value}\n")?
```

<div class="ref-item" id="std-os-SockValue"><a class="ref-name" href="#std-os-SockValue">std.os.SockValue</a><a class="ref-of" href="#of-std-os-SockValue">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L199" target="_blank" rel="noopener" title="std.os.SockValue on GitHub">std/os.blood ↗</a></div>

```blood sig
pub struct std.os.SockValue { bytes: [u8; 128] }
```

The buffer a kernel call fills through a pointer: 128 zero bytes, enough for `getsockopt`
(`TCP_INFO`, 104 or 112 bytes; an integer option takes the first 4, `std.os.get_option`) and
`ioctl`'s request-sized argument (a `struct winsize` is 8, a `termios` 72). The caller reads the
bytes back in the layout its `level`/`request` defines.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let v = std.os.SockValue { bytes: [0u8; 128] }
v.put_u32_le(0, 212_992)
std.sys.Stdio.write_out("first four bytes: ${v.bytes[0]} ${v.bytes[1]} ${v.bytes[2]} ${v.bytes[3]}\n")?
std.sys.Stdio.write_out("as an integer option: ${v.load_u32_le(0)}\n")?
```

<div class="ref-members" id="of-std-os-SockValue">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-os-SockValue-load_u32_le" data-of="std.os.SockValue"><a class="ref-name" href="#std-os-SockValue-load_u32_le">std.os.SockValue.load_u32_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L206" target="_blank" rel="noopener" title="std.os.SockValue.load_u32_le on GitHub">std/os.blood ↗</a></div>

```blood sig
pub fn std.os.SockValue.load_u32_le(value: std.os.SockValue, at: u64) -> u32 requires at <= 124u64
```

The little-endian `u32` at byte offset `at` of `value`: the integer a `getsockopt` option or an
`ioctl` request answers with. Both kernels' numbers are little-endian on the targets `std`
supports (x86_64 and arm64), so the bytes are read in place.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let v = std.os.SockValue { bytes: [0u8; 128] }
v.bytes[4] = 0x10
v.bytes[5] = 0x27
std.sys.Stdio.write_out("u32 at byte 4: ${v.load_u32_le(4)}\n")?
```

<div class="ref-item" id="std-os-SockValue-load_u64_le" data-of="std.os.SockValue"><a class="ref-name" href="#std-os-SockValue-load_u64_le">std.os.SockValue.load_u64_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L211" target="_blank" rel="noopener" title="std.os.SockValue.load_u64_le on GitHub">std/os.blood ↗</a></div>

```blood sig
pub fn std.os.SockValue.load_u64_le(value: std.os.SockValue, at: u64) -> u64 requires at <= 120u64
```

The little-endian `u64` at byte offset `at` of `value`.

<div class="ref-item" id="std-os-SockValue-put_u32_le" data-of="std.os.SockValue"><a class="ref-name" href="#std-os-SockValue-put_u32_le">std.os.SockValue.put_u32_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L217" target="_blank" rel="noopener" title="std.os.SockValue.put_u32_le on GitHub">std/os.blood ↗</a></div>

```blood sig
pub fn std.os.SockValue.put_u32_le(mut value: std.os.SockValue, at: u64, x: u32) requires at <= 124u64
```

Writes little-endian `x` at byte offset `at` of `value`, the layout `std.os.SockValue.load_u32_le` reads
and a fake layer answers a `getsockopt`/`ioctl` with.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let v = std.os.SockValue { bytes: [0u8; 128] }
v.put_u32_le(8, 0x0102_0304)
std.sys.Stdio.write_out("bytes 8..12: ${v.bytes[8]} ${v.bytes[9]} ${v.bytes[10]} ${v.bytes[11]}\n")?
```

<div class="ref-item" id="std-os-SockValue-put_u64_le" data-of="std.os.SockValue"><a class="ref-name" href="#std-os-SockValue-put_u64_le">std.os.SockValue.put_u64_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L222" target="_blank" rel="noopener" title="std.os.SockValue.put_u64_le on GitHub">std/os.blood ↗</a></div>

```blood sig
pub fn std.os.SockValue.put_u64_le(mut value: std.os.SockValue, at: u64, x: u64) requires at <= 120u64
```

Writes little-endian `x` at byte offset `at` of `value`.

</div>

<div class="ref-item" id="std-os-StatxBuf"><a class="ref-name" href="#std-os-StatxBuf">std.os.StatxBuf</a><a class="ref-of" href="#of-std-os-StatxBuf">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/statx.blood#L12" target="_blank" rel="noopener" title="std.os.StatxBuf on GitHub">std/os/fd/statx.blood ↗</a></div>

```blood sig
pub struct std.os.StatxBuf { mask: u32, blksize: u32, attributes: u64, nlink: u32, uid: u32, gid: u32, mode: u16, pad0: u16, ino: u64, size: u64, blocks: u64, attributes_mask: u64, atime_sec: i64, atime_nsec: u32, atime_pad: i32, btime_sec: i64, btime_nsec: u32, btime_pad: i32, ctime_sec: i64, ctime_nsec: u32, ctime_pad: i32, mtime_sec: i64, mtime_nsec: u32, mtime_pad: i32, rdev_major: u32, rdev_minor: u32, dev_major: u32, dev_minor: u32, spare: [u64; 14] }
```

Fixed-width 256-byte Linux `struct statx` UAPI buffer (`<linux/stat.h>`). Pure integer fields
keep foreign tag validation zero-cost on every `statx(2)` call.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let stx = std.os.zero_statx()
stx.mask = std.os.STATX_SIZE
stx.size = 4096
std.sys.Stdio.write_out("size known: ${(stx.mask & std.os.STATX_SIZE) != 0}, size ${stx.size}\n")?
```

<div class="ref-members" id="of-std-os-StatxBuf">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-os-StatxBuf-dev" data-of="std.os.StatxBuf"><a class="ref-name" href="#std-os-StatxBuf-dev">std.os.StatxBuf.dev</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/statx.blood#L67" target="_blank" rel="noopener" title="std.os.StatxBuf.dev on GitHub">std/os/fd/statx.blood ↗</a></div>

```blood sig
pub fn std.os.StatxBuf.dev(stx: std.os.StatxBuf) -> u64
```

Combined 64-bit `dev_t` of `stx`'s `(dev_major, dev_minor)`.

</div>

<div class="ref-item" id="std-os-UnixPeer"><a class="ref-name" href="#std-os-UnixPeer">std.os.UnixPeer</a><a class="ref-of" href="#of-std-os-UnixPeer">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/unix.blood#L38" target="_blank" rel="noopener" title="std.os.UnixPeer on GitHub">std/os/unix.blood ↗</a></div>

```blood sig
pub struct std.os.UnixPeer
```

Peer identity of a connected Unix-domain socket: the PID (Linux `SO_PEERCRED`; `None` on
Darwin, whose `getpeereid` does not report it) and effective uid and gid the kernel reports.

<div class="ref-members" id="of-std-os-UnixPeer">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-os-UnixPeer-gid" data-of="std.os.UnixPeer"><a class="ref-name" href="#std-os-UnixPeer-gid">std.os.UnixPeer.gid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/unix.blood#L59" target="_blank" rel="noopener" title="std.os.UnixPeer.gid on GitHub">std/os/unix.blood ↗</a></div>

```blood sig
pub fn std.os.UnixPeer.gid(peer: std.os.UnixPeer) -> u32
```

The peer's effective group ID reported by the kernel.

<div class="ref-item" id="std-os-UnixPeer-pid" data-of="std.os.UnixPeer"><a class="ref-name" href="#std-os-UnixPeer-pid">std.os.UnixPeer.pid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/unix.blood#L47" target="_blank" rel="noopener" title="std.os.UnixPeer.pid on GitHub">std/os/unix.blood ↗</a></div>

```blood sig
pub fn std.os.UnixPeer.pid(peer: std.os.UnixPeer) -> Option<i32>
```

The peer's process ID on Linux (`SO_PEERCRED`), or `None` on Darwin (`getpeereid` does not
report it).

<div class="ref-item" id="std-os-UnixPeer-uid" data-of="std.os.UnixPeer"><a class="ref-name" href="#std-os-UnixPeer-uid">std.os.UnixPeer.uid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/unix.blood#L53" target="_blank" rel="noopener" title="std.os.UnixPeer.uid on GitHub">std/os/unix.blood ↗</a></div>

```blood sig
pub fn std.os.UnixPeer.uid(peer: std.os.UnixPeer) -> u32
```

The peer's effective user ID reported by the kernel.

</div>

<div class="ref-item" id="std-os-UtsName"><a class="ref-name" href="#std-os-UtsName">std.os.UtsName</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L167" target="_blank" rel="noopener" title="std.os.UtsName on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub struct std.os.UtsName { bytes: [u8; 1536] }
```

`struct utsname` room for both kernels' shapes: Linux writes six 65-byte fields (390
bytes) and Darwin five 256-byte ones (1280), so the buffer takes the larger and
[`std.os.uts_arch`](std-os.html#std-os-uts_arch) reads `machine` at that kernel's offset.


## Enums

<div class="ref-item" id="std-os-Attempt"><a class="ref-name" href="#std-os-Attempt">std.os.Attempt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L112" target="_blank" rel="noopener" title="std.os.Attempt on GitHub">std/os.blood ↗</a></div>

```blood sig
pub enum std.os.Attempt<T> { Done { value: T }, Again, Err { code: i32 } }
```

What one attempt at a syscall the kernel can interrupt answered: `Done` with the call's value,
`Again` when a signal interrupted it before it did anything, or `Err` with the `errno` any other
failure left.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let tries: [std.os.Attempt<i64>; 3] = [.Done { value: 12 }, .Again, .Err { code: std.os.EBADF }]
for t in tries {
    let s: str = match t {
        .Done { value } => "done: $value",
        .Again => "interrupted, try again",
        .Err { code } => "failed: ${std.os.Errno { code }.name()}",
    }
    std.sys.Stdio.write_out("$s\n")?
}
```

<div class="ref-item" id="std-os-CpuArch"><a class="ref-name" href="#std-os-CpuArch">std.os.CpuArch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L157" target="_blank" rel="noopener" title="std.os.CpuArch on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub enum std.os.CpuArch { X86_64, Aarch64 }
```

The CPU a host runs: the kernel records std reads differ between them. Linux packs
`struct epoll_event` to 12 bytes on x86_64 and pads it to 16 with `data` at byte 8 on
aarch64, and puts `struct stat`'s `st_mode` at byte 24 on x86_64 and byte 16 on aarch64.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let arch = std.os.CpuArch.Aarch64
let name: str = match arch { .X86_64 => "x86_64", .Aarch64 => "aarch64" }
std.sys.Stdio.write_out("$name epoll_event stride: ${std.os.epoll_layout(arch).stride} words\n")?
```

<div class="ref-item" id="std-os-KtlsCipher"><a class="ref-name" href="#std-os-KtlsCipher">std.os.KtlsCipher</a><a class="ref-of" href="#of-std-os-KtlsCipher">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/ktls.blood#L116" target="_blank" rel="noopener" title="std.os.KtlsCipher on GitHub">std/os/ktls.blood ↗</a></div>

```blood sig
pub enum std.os.KtlsCipher { Aes128Gcm, Aes256Gcm, ChaCha20Poly1305 }
```

TLS 1.3 AEAD cipher suites supported by Linux kTLS.

<div class="ref-members" id="of-std-os-KtlsCipher">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-os-KtlsCipher-key_len" data-of="std.os.KtlsCipher"><a class="ref-name" href="#std-os-KtlsCipher-key_len">std.os.KtlsCipher.key_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/ktls.blood#L123" target="_blank" rel="noopener" title="std.os.KtlsCipher.key_len on GitHub">std/os/ktls.blood ↗</a></div>

```blood sig
pub fn std.os.KtlsCipher.key_len(c: std.os.KtlsCipher) -> u64
```

Required key length in bytes for `c`.

</div>

<div class="ref-item" id="std-os-KtlsDir"><a class="ref-name" href="#std-os-KtlsDir">std.os.KtlsDir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/ktls.blood#L133" target="_blank" rel="noopener" title="std.os.KtlsDir on GitHub">std/os/ktls.blood ↗</a></div>

```blood sig
pub enum std.os.KtlsDir { Tx, Rx }
```

Direction of a kTLS key installation.

<div class="ref-item" id="std-os-KtlsOutcome"><a class="ref-name" href="#std-os-KtlsOutcome">std.os.KtlsOutcome</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/ktls.blood#L147" target="_blank" rel="noopener" title="std.os.KtlsOutcome on GitHub">std/os/ktls.blood ↗</a></div>

```blood sig
pub enum std.os.KtlsOutcome { Enabled, Unsupported, Denied, AlreadyAttached, InvalidInput, Err { code: i32 } }
```

Outcome of a kTLS attach or key-installation call.

Only documented unavailability (`ENOENT`, `ENOPROTOOPT`, `ENOTSUP`, `ENOSYS`) and policy-denial
(`EPERM`, `EACCES`) errnos map to `Unsupported` / `Denied`. `AlreadyAttached` is returned only
when `setsockopt(TCP_ULP, "tls")` fails with `EEXIST` **and** `getsockopt(TCP_ULP)` confirms
the attached ULP is `"tls"` (otherwise `Err { code: EEXIST }` is returned). Caller or socket
errors such as `ENOTCONN`, `EBADF`, `EBUSY` (legacy kernels disallowing rekey), or `EINVAL`
are surfaced in `Err`.

<div class="ref-item" id="std-os-Os"><a class="ref-name" href="#std-os-Os">std.os.Os</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L16" target="_blank" rel="noopener" title="std.os.Os on GitHub">std/os.blood ↗</a></div>

```blood sig
pub enum std.os.Os { Linux, MacOs, Windows, Wasm }
```

The operating system this build targets. Variant tag order (`0..=3`) matches
`@target(os = ...)` mask bits (`0..=3`) and `std.os.target_os()`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.os.Os.Linux} ${std.os.Os.MacOs} ${std.os.Os.Windows} ${std.os.Os.Wasm}\n")?
std.sys.Stdio.write_out("Linux < Wasm: ${std.os.Os.Linux < std.os.Os.Wasm}\n")?
```

<div class="ref-item" id="std-os-TcpConnectStart"><a class="ref-name" href="#std-os-TcpConnectStart">std.os.TcpConnectStart</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L1721" target="_blank" rel="noopener" title="std.os.TcpConnectStart on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub enum std.os.TcpConnectStart { Connected { fd: Fd }, InProgress { fd: Fd } }
```

Outcome of starting a non-blocking TCP dial ([`std.os.tcp_connect_start`](std-os.html#std-os-tcp_connect_start)).

Both variants carry an owned, non-blocking, close-on-exec stream socket (`O_NONBLOCK` /
`FIONBIO`, `FD_CLOEXEC` / `WSA_FLAG_NO_HANDLE_INHERIT`). `Connected` already has
[`std.os.stream_options`](std-os.html#std-os-stream_options) (`TCP_NODELAY`, and `SO_NOSIGPIPE` on Darwin) applied; for
`InProgress`, wait for writability and call [`std.os.tcp_connect_finish`](std-os.html#std-os-tcp_connect_finish) to inspect
`SO_ERROR` and apply `stream_options`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// A real dial returns this from std.os.tcp_connect_start; here the socket is a stand-in number.
let start = std.os.TcpConnectStart.InProgress { fd: std.os.from_raw(8) }
let (state, raw): (str, i32) = match start {
    std.os.TcpConnectStart.Connected { fd } => ("connected", std.os.into_raw(move fd)),
    std.os.TcpConnectStart.InProgress { fd } => ("in progress", std.os.into_raw(move fd)),
}
std.sys.Stdio.write_out("$state on descriptor $raw\n")?
```

<div class="ref-item" id="std-os-WinFdKind"><a class="ref-name" href="#std-os-WinFdKind">std.os.WinFdKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/win_fd_table.blood#L906" target="_blank" rel="noopener" title="std.os.WinFdKind on GitHub">std/os/win_fd_table.blood ↗</a></div>

```blood sig
pub enum std.os.WinFdKind { Null, File, Pipe, Dir, Socket }
```

Descriptor kind stored in a Windows descriptor slot.

<div class="ref-item" id="std-rt-WinFlockEntry"><a class="ref-name" href="#std-rt-WinFlockEntry">std.rt.WinFlockEntry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/win_fd_table.blood#L649" target="_blank" rel="noopener" title="std.rt.WinFlockEntry on GitHub">std/os/win_fd_table.blood ↗</a></div>

```blood sig
pub enum std.rt.WinFlockEntry { Entered (WinFlockState), AlreadyHeld, Busy }
```

Outcome of attempting to enter a slot's serialized whole-file lock transition gate.

- `Entered (WinFlockState)`: Caller owns the slot's transition gate and must call `wfd_flock_end_raw` once while keeping its `WinFdPin` live.
- `AlreadyHeld`: The slot was idle and already held the requested `want` mode; no gate was acquired.
- `Busy`: Another thread holds the gate and the caller requested `TryOnly`.

<div class="ref-item" id="std-rt-WinFlockState"><a class="ref-name" href="#std-rt-WinFlockState">std.rt.WinFlockState</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/win_fd_table.blood#L632" target="_blank" rel="noopener" title="std.rt.WinFlockState on GitHub">std/os/win_fd_table.blood ↗</a></div>

```blood sig
pub enum std.rt.WinFlockState { Unlocked, Shared, Exclusive }
```

Whole-file sentinel lock mode currently held by one open Windows `File` descriptor slot.

<div class="ref-item" id="std-rt-WinFlockWait"><a class="ref-name" href="#std-rt-WinFlockWait">std.rt.WinFlockWait</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/win_fd_table.blood#L640" target="_blank" rel="noopener" title="std.rt.WinFlockWait on GitHub">std/os/win_fd_table.blood ↗</a></div>

```blood sig
pub enum std.rt.WinFlockWait { Block, TryOnly }
```

How a caller responds when another thread is mid-transition on the same descriptor slot.

- `Block`: Blocking `Shared`, `Exclusive`, or `Unlock`: park until the in-flight transition ends.
- `TryOnly`: Non-blocking `SharedNonBlocking` or `ExclusiveNonBlocking`: return `Busy` immediately.


## Services

<div class="ref-item" id="std-os-Argv"><a class="ref-name" href="#std-os-Argv">std.os.Argv</a><a class="ref-of" href="#of-std-os-Argv">1 operation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L429" target="_blank" rel="noopener" title="std.os.Argv on GitHub">std/os.blood ↗</a></div>

```blood sig
pub shareable extern service std.os.Argv
```

The runtime's raw argument table, read one at a time: `get(i)` is the `i`th argument after the
program's name, or `None` past the last. Natively that is `argv[i + 1]`; under `blood run` it
is the `i`th argument after a parameterless entry.

The native bridge for `std.sys.SystemEnv.arg` and `std.sys.Env.Snapshot.arg` (rewritten to
`std.rt.arg_at`). Marked `shareable` because it only reads the immutable process argument table
(and on Windows, the once-published atomic `GetCommandLineW` cache). Wiring it costs `.Ffi`;
[`std.os.args`](std-os.html#std-os-args) and [`std.os.args_bytes`](std-os.html#std-os-args_bytes) read through `std.sys.Env` instead.

<div class="ref-members" id="of-std-os-Argv">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-os-Argv-get" data-of="std.os.Argv"><a class="ref-name" href="#std-os-Argv-get">std.os.Argv.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L430" target="_blank" rel="noopener" title="std.os.Argv.get on GitHub">std/os.blood ↗</a></div>

```blood sig
fn std.os.Argv.get(index: u64) -> std.Option<str>
```

</div>

<div class="ref-item" id="std-os-EpollSys"><a class="ref-name" href="#std-os-EpollSys">std.os.EpollSys</a><a class="ref-of" href="#of-std-os-EpollSys">10 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L438" target="_blank" rel="noopener" title="std.os.EpollSys on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub shareable extern service std.os.EpollSys
```

Linux `epoll`, `eventfd` and `signalfd` system calls backing `std.sys.Poll`
and `std.os.epoll_wait_kevents` (MT-Safe kernel descriptor ops, so scoped workers may signal
`eventfd`).

<div class="ref-members" id="of-std-os-EpollSys">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-os-EpollSys-epoll_create1" data-of="std.os.EpollSys"><a class="ref-name" href="#std-os-EpollSys-epoll_create1">std.os.EpollSys.epoll_create1</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L439" target="_blank" rel="noopener" title="std.os.EpollSys.epoll_create1 on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
fn std.os.EpollSys.epoll_create1(flags: i32) -> i32 fails { Errno }
```

<div class="ref-item" id="std-os-EpollSys-epoll_ctl" data-of="std.os.EpollSys"><a class="ref-name" href="#std-os-EpollSys-epoll_ctl">std.os.EpollSys.epoll_ctl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L440" target="_blank" rel="noopener" title="std.os.EpollSys.epoll_ctl on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
fn std.os.EpollSys.epoll_ctl(ep: i32, op: i32, fd: i32, ev: EpollEntry) -> i32 fails { Errno }
```

<div class="ref-item" id="std-os-EpollSys-epoll_pwait2_ts_512" data-of="std.os.EpollSys"><a class="ref-name" href="#std-os-EpollSys-epoll_pwait2_ts_512">std.os.EpollSys.epoll_pwait2_ts_512</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L443" target="_blank" rel="noopener" title="std.os.EpollSys.epoll_pwait2_ts_512 on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
fn std.os.EpollSys.epoll_pwait2_ts_512(nr: i64, ...ep: i64, mut events: EpollEvents512, max: i64, timeout: Timespec, sigmask: i64, sigsetsize: i64) -> i64 fails { Errno }
```

<div class="ref-item" id="std-os-EpollSys-epoll_wait" data-of="std.os.EpollSys"><a class="ref-name" href="#std-os-EpollSys-epoll_wait">std.os.EpollSys.epoll_wait</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L441" target="_blank" rel="noopener" title="std.os.EpollSys.epoll_wait on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
fn std.os.EpollSys.epoll_wait(ep: i32, mut events: EpollEvents, max: i32, timeout_ms: i32) -> i32 fails { Errno }
```

<div class="ref-item" id="std-os-EpollSys-epoll_wait_512" data-of="std.os.EpollSys"><a class="ref-name" href="#std-os-EpollSys-epoll_wait_512">std.os.EpollSys.epoll_wait_512</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L442" target="_blank" rel="noopener" title="std.os.EpollSys.epoll_wait_512 on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
fn std.os.EpollSys.epoll_wait_512(ep: i32, mut events: EpollEvents512, max: i32, timeout_ms: i32) -> i32 fails { Errno }
```

<div class="ref-item" id="std-os-EpollSys-eventfd" data-of="std.os.EpollSys"><a class="ref-name" href="#std-os-EpollSys-eventfd">std.os.EpollSys.eventfd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L452" target="_blank" rel="noopener" title="std.os.EpollSys.eventfd on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
fn std.os.EpollSys.eventfd(initval: u32, flags: i32) -> i32 fails { Errno }
```

<div class="ref-item" id="std-os-EpollSys-eventfd_read" data-of="std.os.EpollSys"><a class="ref-name" href="#std-os-EpollSys-eventfd_read">std.os.EpollSys.eventfd_read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L453" target="_blank" rel="noopener" title="std.os.EpollSys.eventfd_read on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
fn std.os.EpollSys.eventfd_read(fd: i32, mut buf: EventFdBuf, count: u64) -> i64 fails { Errno }
```

<div class="ref-item" id="std-os-EpollSys-eventfd_write" data-of="std.os.EpollSys"><a class="ref-name" href="#std-os-EpollSys-eventfd_write">std.os.EpollSys.eventfd_write</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L454" target="_blank" rel="noopener" title="std.os.EpollSys.eventfd_write on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
fn std.os.EpollSys.eventfd_write(fd: i32, buf: EventFdBuf, count: u64) -> i64 fails { Errno }
```

<div class="ref-item" id="std-os-EpollSys-signalfd" data-of="std.os.EpollSys"><a class="ref-name" href="#std-os-EpollSys-signalfd">std.os.EpollSys.signalfd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L455" target="_blank" rel="noopener" title="std.os.EpollSys.signalfd on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
fn std.os.EpollSys.signalfd(fd: i32, mask: std.sys.SigSet, flags: i32) -> i32 fails { Errno }
```

<div class="ref-item" id="std-os-EpollSys-signalfd_read" data-of="std.os.EpollSys"><a class="ref-name" href="#std-os-EpollSys-signalfd_read">std.os.EpollSys.signalfd_read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L456" target="_blank" rel="noopener" title="std.os.EpollSys.signalfd_read on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
fn std.os.EpollSys.signalfd_read(fd: i32, mut info: SignalfdSiginfo, count: u64) -> i64 fails { Errno }
```

</div>

<div class="ref-item" id="std-os-ExitCleanup"><a class="ref-name" href="#std-os-ExitCleanup">std.os.ExitCleanup</a><a class="ref-of" href="#of-std-os-ExitCleanup">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L638" target="_blank" rel="noopener" title="std.os.ExitCleanup on GitHub">std/os.blood ↗</a></div>

```blood sig
pub extern service std.os.ExitCleanup
```

One process-exit action (per interpreter run). The runtime owns a copy of the bytes
and descriptors. A refused replacement leaves the previous registration intact.

<div class="ref-members" id="of-std-os-ExitCleanup">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-os-ExitCleanup-clear" data-of="std.os.ExitCleanup"><a class="ref-name" href="#std-os-ExitCleanup-clear">std.os.ExitCleanup.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L662" target="_blank" rel="noopener" title="std.os.ExitCleanup.clear on GitHub">std/os.blood ↗</a></div>

```blood sig
pub fn std.os.ExitCleanup.clear() -> i32 needs { std.os.ExitCleanup }
```

Drops the registered cleanup without writing inverse bytes or changing terminal mode.

<div class="ref-item" id="std-os-ExitCleanup-finish" data-of="std.os.ExitCleanup"><a class="ref-name" href="#std-os-ExitCleanup-finish">std.os.ExitCleanup.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L657" target="_blank" rel="noopener" title="std.os.ExitCleanup.finish on GitHub">std/os.blood ↗</a></div>

```blood sig
pub fn std.os.ExitCleanup.finish() -> i32 needs { std.os.ExitCleanup }
```

Runs the registered cleanup (restoring cooked mode and inverse bytes) and clears the slot.

<div class="ref-item" id="std-os-ExitCleanup-register" data-of="std.os.ExitCleanup"><a class="ref-name" href="#std-os-ExitCleanup-register">std.os.ExitCleanup.register</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L644" target="_blank" rel="noopener" title="std.os.ExitCleanup.register on GitHub">std/os.blood ↗</a></div>

```blood sig
pub fn std.os.ExitCleanup.register(out_fd: i32, bytes: [u8], input_fd: i32, exclusive: i32) -> i32 needs { std.os.ExitCleanup } fails { std.os.Errno }
```

An exclusive guard requires an empty slot and cannot be replaced.

<div class="ref-item" id="std-os-ExitCleanup-step" data-of="std.os.ExitCleanup"><a class="ref-name" href="#std-os-ExitCleanup-step">std.os.ExitCleanup.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L652" target="_blank" rel="noopener" title="std.os.ExitCleanup.step on GitHub">std/os.blood ↗</a></div>

```blood sig
pub fn std.os.ExitCleanup.step(on: [u8], off: [u8]) -> i32 needs { std.os.ExitCleanup }
```

Prepend `off` to the registered inverse snapshot before writing `on` to the registered output, rolling back only when zero bytes were written.
Returns an errno (0 on success), as does finish.

</div>

<div class="ref-item" id="std-os-FdAtSys"><a class="ref-name" href="#std-os-FdAtSys">std.os.FdAtSys</a><a class="ref-of" href="#of-std-os-FdAtSys">11 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L31" target="_blank" rel="noopener" title="std.os.FdAtSys on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub shareable extern service std.os.FdAtSys
```

Low-level thread-safe POSIX descriptor and `*at(2)` libc calls (`errno` reads thread-local
`__errno_location` on Linux, `__error` on Darwin, `_errno` on Windows). Kept apart from
`std.os.Libc` so fakes stay small and scoped `fork` workers never reach process-global libc
state (`setenv`, `chdir`, `umask`, `readdir`, `strerror`). `...mode` marks the C variadic
trailing `mode_t` argument so Darwin arm64 passes it on the stack.

<div class="ref-members" id="of-std-os-FdAtSys">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-os-FdAtSys-fstat" data-of="std.os.FdAtSys"><a class="ref-name" href="#std-os-FdAtSys-fstat">std.os.FdAtSys.fstat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L41" target="_blank" rel="noopener" title="std.os.FdAtSys.fstat on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
fn std.os.FdAtSys.fstat(fd: i32, mut st: std.sys.CStat) -> i32 fails { Errno }
```

<div class="ref-item" id="std-os-FdAtSys-fstatat" data-of="std.os.FdAtSys"><a class="ref-name" href="#std-os-FdAtSys-fstatat">std.os.FdAtSys.fstatat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L42" target="_blank" rel="noopener" title="std.os.FdAtSys.fstatat on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
fn std.os.FdAtSys.fstatat(dirfd: i32, name: std.ffi.CStr, mut st: std.sys.CStat, flags: i32) -> i32 fails { Errno }
```

<div class="ref-item" id="std-os-FdAtSys-getdirentries" data-of="std.os.FdAtSys"><a class="ref-name" href="#std-os-FdAtSys-getdirentries">std.os.FdAtSys.getdirentries</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L43" target="_blank" rel="noopener" title="std.os.FdAtSys.getdirentries on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
fn std.os.FdAtSys.getdirentries(fd: i32, mut buf: [u8], mut base: std.sys.DirSeek) -> i64 fails { Errno }
```

<div class="ref-item" id="std-os-FdAtSys-lseek" data-of="std.os.FdAtSys"><a class="ref-name" href="#std-os-FdAtSys-lseek">std.os.FdAtSys.lseek</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L39" target="_blank" rel="noopener" title="std.os.FdAtSys.lseek on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
fn std.os.FdAtSys.lseek(fd: i32, offset: i64, whence: i32) -> i64 fails { Errno }
```

<div class="ref-item" id="std-os-FdAtSys-open" data-of="std.os.FdAtSys"><a class="ref-name" href="#std-os-FdAtSys-open">std.os.FdAtSys.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L32" target="_blank" rel="noopener" title="std.os.FdAtSys.open on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
fn std.os.FdAtSys.open(path: str, flags: i32, ...mode: u32) -> i32 fails { Errno }
```

<div class="ref-item" id="std-os-FdAtSys-openat" data-of="std.os.FdAtSys"><a class="ref-name" href="#std-os-FdAtSys-openat">std.os.FdAtSys.openat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L33" target="_blank" rel="noopener" title="std.os.FdAtSys.openat on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
fn std.os.FdAtSys.openat(dirfd: i32, name: std.ffi.CStr, flags: i32, ...mode: u32) -> i32 fails { Errno }
```

<div class="ref-item" id="std-os-FdAtSys-pread" data-of="std.os.FdAtSys"><a class="ref-name" href="#std-os-FdAtSys-pread">std.os.FdAtSys.pread</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L36" target="_blank" rel="noopener" title="std.os.FdAtSys.pread on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
fn std.os.FdAtSys.pread(fd: i32, mut buf: [u8], offset: i64) -> i64 fails { Errno }
```

<div class="ref-item" id="std-os-FdAtSys-pwrite" data-of="std.os.FdAtSys"><a class="ref-name" href="#std-os-FdAtSys-pwrite">std.os.FdAtSys.pwrite</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L38" target="_blank" rel="noopener" title="std.os.FdAtSys.pwrite on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
fn std.os.FdAtSys.pwrite(fd: i32, buf: [u8], offset: i64) -> i64 fails { Errno }
```

<div class="ref-item" id="std-os-FdAtSys-read" data-of="std.os.FdAtSys"><a class="ref-name" href="#std-os-FdAtSys-read">std.os.FdAtSys.read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L35" target="_blank" rel="noopener" title="std.os.FdAtSys.read on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
fn std.os.FdAtSys.read(fd: i32, mut buf: [u8]) -> i64 fails { Errno }
```

<div class="ref-item" id="std-os-FdAtSys-stat" data-of="std.os.FdAtSys"><a class="ref-name" href="#std-os-FdAtSys-stat">std.os.FdAtSys.stat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L40" target="_blank" rel="noopener" title="std.os.FdAtSys.stat on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
fn std.os.FdAtSys.stat(path: str, mut st: std.sys.CStat) -> i32 fails { Errno }
```

<div class="ref-item" id="std-os-FdAtSys-write" data-of="std.os.FdAtSys"><a class="ref-name" href="#std-os-FdAtSys-write">std.os.FdAtSys.write</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L37" target="_blank" rel="noopener" title="std.os.FdAtSys.write on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
fn std.os.FdAtSys.write(fd: i32, buf: [u8]) -> i64 fails { Errno }
```

</div>

<div class="ref-item" id="std-os-KqueueSys"><a class="ref-name" href="#std-os-KqueueSys">std.os.KqueueSys</a><a class="ref-of" href="#of-std-os-KqueueSys">4 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L142" target="_blank" rel="noopener" title="std.os.KqueueSys on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub shareable extern service std.os.KqueueSys
```

Darwin `kqueue` and `kevent64` system calls backing `std.sys.Poll` (MT-Safe kernel descriptor
ops touching no process-global state, so scoped workers may trigger `EVFILT_USER`).

<div class="ref-members" id="of-std-os-KqueueSys">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-os-KqueueSys-kevent64_64" data-of="std.os.KqueueSys"><a class="ref-name" href="#std-os-KqueueSys-kevent64_64">std.os.KqueueSys.kevent64_64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L145" target="_blank" rel="noopener" title="std.os.KqueueSys.kevent64_64 on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
fn std.os.KqueueSys.kevent64_64(kq: i32, changes: std.Option<KeventBatch8>, nchanges: i32, mut events: KeventBatch64, nevents: i32, flags: u32, timeout: std.Option<Timespec>) -> i32 fails { Errno }
```

<div class="ref-item" id="std-os-KqueueSys-kevent64_8" data-of="std.os.KqueueSys"><a class="ref-name" href="#std-os-KqueueSys-kevent64_8">std.os.KqueueSys.kevent64_8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L144" target="_blank" rel="noopener" title="std.os.KqueueSys.kevent64_8 on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
fn std.os.KqueueSys.kevent64_8(kq: i32, changes: KeventBatch8, nchanges: i32, mut events: KeventBatch8, nevents: i32, flags: u32, timeout: std.Option<Timespec>) -> i32 fails { Errno }
```

<div class="ref-item" id="std-os-KqueueSys-kevent64_one" data-of="std.os.KqueueSys"><a class="ref-name" href="#std-os-KqueueSys-kevent64_one">std.os.KqueueSys.kevent64_one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L146" target="_blank" rel="noopener" title="std.os.KqueueSys.kevent64_one on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
fn std.os.KqueueSys.kevent64_one(kq: i32, change: Kevent64, nchanges: i32, mut receipt: Kevent64, nevents: i32, flags: u32, timeout: std.Option<Timespec>) -> i32 fails { Errno }
```

<div class="ref-item" id="std-os-KqueueSys-kqueue" data-of="std.os.KqueueSys"><a class="ref-name" href="#std-os-KqueueSys-kqueue">std.os.KqueueSys.kqueue</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L143" target="_blank" rel="noopener" title="std.os.KqueueSys.kqueue on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
fn std.os.KqueueSys.kqueue() -> i32 fails { Errno }
```

</div>

<div class="ref-item" id="std-os-Libc"><a class="ref-name" href="#std-os-Libc">std.os.Libc</a><a class="ref-of" href="#of-std-os-Libc">28 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L283" target="_blank" rel="noopener" title="std.os.Libc on GitHub">std/os.blood ↗</a></div>

```blood sig
pub shareable extern service std.os.Libc
```

Low-level POSIX calls into `libc`: `[u8]` / `mut [u8]` cross as `(ptr, size_t)`, ``u8``
crosses in place as `(const struct iovec *, int)`, read `str` crosses as a NUL-checked
`const char *`, flat structs (`SockAddrIn`, `SockLen`, `SockOpt`, `SockValue`, `PollBatch`)
cross by pointer (`mut` ones C writes), `...` marks Darwin/C variadic stack arguments, negative
results read `errno` into `std.os.Errno`. Every call is MT-Safe and reaches no process-global
state, so the service is `shareable`: a scoped worker may reach it. The process-global calls live
apart, on `EnvRawSys` / `std.sys.EnvSys` (`getenv`) and `std.sys.ProcSys` (`signal`, `_exit`, `kill`).

Reuse the binding on the service the caller needs. Both `Libc` and `std.os.FdAtSys` bind
`open`, `read` and `write`; the latter also binds descriptor-relative calls such as `openat`.
The variadic `Libc.ioctl` takes a `SockValue` buffer. Each caller reads the layout its request
defines: an integer for `FIONREAD` in `ioctl_int`, a `struct winsize` for `TIOCGWINSZ` in
`std.os.term_winsize` and `std.sys.Tty.Live`.

<div class="ref-members" id="of-std-os-Libc">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-os-Libc-accept" data-of="std.os.Libc"><a class="ref-name" href="#std-os-Libc-accept">std.os.Libc.accept</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L329" target="_blank" rel="noopener" title="std.os.Libc.accept on GitHub">std/os.blood ↗</a></div>

```blood sig
fn std.os.Libc.accept(fd: i32, mut addr: SockAddrIn, mut len: SockLen) -> i32 fails { Errno }
```

<div class="ref-item" id="std-os-Libc-bind" data-of="std.os.Libc"><a class="ref-name" href="#std-os-Libc-bind">std.os.Libc.bind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L325" target="_blank" rel="noopener" title="std.os.Libc.bind on GitHub">std/os.blood ↗</a></div>

```blood sig
fn std.os.Libc.bind(fd: i32, addr: SockAddrIn, len: u32) -> i32 fails { Errno }
```

<div class="ref-item" id="std-os-Libc-connect" data-of="std.os.Libc"><a class="ref-name" href="#std-os-Libc-connect">std.os.Libc.connect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L315" target="_blank" rel="noopener" title="std.os.Libc.connect on GitHub">std/os.blood ↗</a></div>

```blood sig
fn std.os.Libc.connect(fd: i32, addr: SockAddrIn, len: u32) -> i32 fails { Errno }
```

<div class="ref-item" id="std-os-Libc-fcntl" data-of="std.os.Libc"><a class="ref-name" href="#std-os-Libc-fcntl">std.os.Libc.fcntl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L287" target="_blank" rel="noopener" title="std.os.Libc.fcntl on GitHub">std/os.blood ↗</a></div>

```blood sig
fn std.os.Libc.fcntl(fd: i32, cmd: i32, ...arg: i32) -> i32 fails { Errno }
```

<div class="ref-item" id="std-os-Libc-fcntl_ptr" data-of="std.os.Libc"><a class="ref-name" href="#std-os-Libc-fcntl_ptr">std.os.Libc.fcntl_ptr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L293" target="_blank" rel="noopener" title="std.os.Libc.fcntl_ptr on GitHub">std/os.blood ↗</a></div>

```blood sig
fn std.os.Libc.fcntl_ptr(fd: i32, cmd: i32, ...arg: u64) -> i32 fails { Errno }
```

`fcntl` with a pointer argument (`F_GETPATH` fills a `PATH_MAX` buffer with the kernel's
path): the variadic declaration above is `i32`-shaped, and a buffer address is not. C's
`int fcntl(int, int, ...)` is variadic on every target, so this one is too: Darwin arm64
passes variadic arguments on the stack, so both bindings must mark the argument variadic.

<div class="ref-item" id="std-os-Libc-fdatasync" data-of="std.os.Libc"><a class="ref-name" href="#std-os-Libc-fdatasync">std.os.Libc.fdatasync</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L307" target="_blank" rel="noopener" title="std.os.Libc.fdatasync on GitHub">std/os.blood ↗</a></div>

```blood sig
fn std.os.Libc.fdatasync(fd: i32) -> i32 fails { Errno }
```

Flushes the data blocks of the file open as `fd`, without the metadata `fsync` lands
too.

<div class="ref-item" id="std-os-Libc-flock" data-of="std.os.Libc"><a class="ref-name" href="#std-os-Libc-flock">std.os.Libc.flock</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L304" target="_blank" rel="noopener" title="std.os.Libc.flock on GitHub">std/os.blood ↗</a></div>

```blood sig
fn std.os.Libc.flock(fd: i32, operation: i32) -> i32 fails { Errno }
```

Takes the advisory lock `operation` (`LOCK_*`) on the file open as `fd`, holding it
until the unlock, the descriptor's close or the process's exit.

<div class="ref-item" id="std-os-Libc-fstat" data-of="std.os.Libc"><a class="ref-name" href="#std-os-Libc-fstat">std.os.Libc.fstat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L299" target="_blank" rel="noopener" title="std.os.Libc.fstat on GitHub">std/os.blood ↗</a></div>

```blood sig
fn std.os.Libc.fstat(fd: i32, mut st: std.sys.CStat) -> i32 fails { Errno }
```

<div class="ref-item" id="std-os-Libc-fsync" data-of="std.os.Libc"><a class="ref-name" href="#std-os-Libc-fsync">std.os.Libc.fsync</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L300" target="_blank" rel="noopener" title="std.os.Libc.fsync on GitHub">std/os.blood ↗</a></div>

```blood sig
fn std.os.Libc.fsync(fd: i32) -> i32 fails { Errno }
```

<div class="ref-item" id="std-os-Libc-getpeername" data-of="std.os.Libc"><a class="ref-name" href="#std-os-Libc-getpeername">std.os.Libc.getpeername</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L337" target="_blank" rel="noopener" title="std.os.Libc.getpeername on GitHub">std/os.blood ↗</a></div>

```blood sig
fn std.os.Libc.getpeername(fd: i32, mut addr: SockAddrIn, mut len: SockLen) -> i32 fails { Errno }
```

<div class="ref-item" id="std-os-Libc-getsockname" data-of="std.os.Libc"><a class="ref-name" href="#std-os-Libc-getsockname">std.os.Libc.getsockname</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L335" target="_blank" rel="noopener" title="std.os.Libc.getsockname on GitHub">std/os.blood ↗</a></div>

```blood sig
fn std.os.Libc.getsockname(fd: i32, mut addr: SockAddrIn, mut len: SockLen) -> i32 fails { Errno }
```

<div class="ref-item" id="std-os-Libc-getsockopt" data-of="std.os.Libc"><a class="ref-name" href="#std-os-Libc-getsockopt">std.os.Libc.getsockopt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L319" target="_blank" rel="noopener" title="std.os.Libc.getsockopt on GitHub">std/os.blood ↗</a></div>

```blood sig
fn std.os.Libc.getsockopt(fd: i32, level: i32, name: i32, mut value: SockValue, mut len: SockLen) -> i32 fails { Errno }
```

<div class="ref-item" id="std-os-Libc-ioctl" data-of="std.os.Libc"><a class="ref-name" href="#std-os-Libc-ioctl">std.os.Libc.ioctl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L321" target="_blank" rel="noopener" title="std.os.Libc.ioctl on GitHub">std/os.blood ↗</a></div>

```blood sig
fn std.os.Libc.ioctl(fd: i32, request: u64, ...mut value: SockValue) -> i32 fails { Errno }
```

<div class="ref-item" id="std-os-Libc-listen" data-of="std.os.Libc"><a class="ref-name" href="#std-os-Libc-listen">std.os.Libc.listen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L327" target="_blank" rel="noopener" title="std.os.Libc.listen on GitHub">std/os.blood ↗</a></div>

```blood sig
fn std.os.Libc.listen(fd: i32, backlog: i32) -> i32 fails { Errno }
```

<div class="ref-item" id="std-os-Libc-open" data-of="std.os.Libc"><a class="ref-name" href="#std-os-Libc-open">std.os.Libc.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L284" target="_blank" rel="noopener" title="std.os.Libc.open on GitHub">std/os.blood ↗</a></div>

```blood sig
fn std.os.Libc.open(path: str, flags: i32, ...mode: u32) -> i32 fails { Errno }
```

<div class="ref-item" id="std-os-Libc-open_cstr" data-of="std.os.Libc"><a class="ref-name" href="#std-os-Libc-open_cstr">std.os.Libc.open_cstr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L285" target="_blank" rel="noopener" title="std.os.Libc.open_cstr on GitHub">std/os.blood ↗</a></div>

```blood sig
fn std.os.Libc.open_cstr(path: std.ffi.CStr, flags: i32, ...mode: u32) -> i32 fails { Errno }
```

<div class="ref-item" id="std-os-Libc-poll" data-of="std.os.Libc"><a class="ref-name" href="#std-os-Libc-poll">std.os.Libc.poll</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L323" target="_blank" rel="noopener" title="std.os.Libc.poll on GitHub">std/os.blood ↗</a></div>

```blood sig
fn std.os.Libc.poll(mut fds: PollBatch, nfds: std.ffi.CNfds, timeout_ms: i32) -> i32 fails { Errno }
```

<div class="ref-item" id="std-os-Libc-pread" data-of="std.os.Libc"><a class="ref-name" href="#std-os-Libc-pread">std.os.Libc.pread</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L295" target="_blank" rel="noopener" title="std.os.Libc.pread on GitHub">std/os.blood ↗</a></div>

```blood sig
fn std.os.Libc.pread(fd: i32, mut buf: [u8], offset: i64) -> i64 fails { Errno }
```

<div class="ref-item" id="std-os-Libc-read" data-of="std.os.Libc"><a class="ref-name" href="#std-os-Libc-read">std.os.Libc.read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L294" target="_blank" rel="noopener" title="std.os.Libc.read on GitHub">std/os.blood ↗</a></div>

```blood sig
fn std.os.Libc.read(fd: i32, mut buf: [u8]) -> i64 fails { Errno }
```

<div class="ref-item" id="std-os-Libc-rename" data-of="std.os.Libc"><a class="ref-name" href="#std-os-Libc-rename">std.os.Libc.rename</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L310" target="_blank" rel="noopener" title="std.os.Libc.rename on GitHub">std/os.blood ↗</a></div>

```blood sig
fn std.os.Libc.rename(from: str, to: str) -> i32 fails { Errno }
```

<div class="ref-item" id="std-os-Libc-rename_cstr" data-of="std.os.Libc"><a class="ref-name" href="#std-os-Libc-rename_cstr">std.os.Libc.rename_cstr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L311" target="_blank" rel="noopener" title="std.os.Libc.rename_cstr on GitHub">std/os.blood ↗</a></div>

```blood sig
fn std.os.Libc.rename_cstr(from: std.ffi.CStr, to: std.ffi.CStr) -> i32 fails { Errno }
```

<div class="ref-item" id="std-os-Libc-setsockopt" data-of="std.os.Libc"><a class="ref-name" href="#std-os-Libc-setsockopt">std.os.Libc.setsockopt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L317" target="_blank" rel="noopener" title="std.os.Libc.setsockopt on GitHub">std/os.blood ↗</a></div>

```blood sig
fn std.os.Libc.setsockopt(fd: i32, level: i32, name: i32, value: SockOpt, len: u32) -> i32 fails { Errno }
```

<div class="ref-item" id="std-os-Libc-shutdown" data-of="std.os.Libc"><a class="ref-name" href="#std-os-Libc-shutdown">std.os.Libc.shutdown</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L333" target="_blank" rel="noopener" title="std.os.Libc.shutdown on GitHub">std/os.blood ↗</a></div>

```blood sig
fn std.os.Libc.shutdown(fd: i32, how: i32) -> i32 fails { Errno }
```

Ends our side of stream socket `fd` (`how` 1, `std.os.SHUT_WR`): the peer reads what is
queued, then a clean end of file.

<div class="ref-item" id="std-os-Libc-socket" data-of="std.os.Libc"><a class="ref-name" href="#std-os-Libc-socket">std.os.Libc.socket</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L313" target="_blank" rel="noopener" title="std.os.Libc.socket on GitHub">std/os.blood ↗</a></div>

```blood sig
fn std.os.Libc.socket(domain: i32, ty: i32, proto: i32) -> i32 fails { Errno }
```

<div class="ref-item" id="std-os-Libc-unlink" data-of="std.os.Libc"><a class="ref-name" href="#std-os-Libc-unlink">std.os.Libc.unlink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L308" target="_blank" rel="noopener" title="std.os.Libc.unlink on GitHub">std/os.blood ↗</a></div>

```blood sig
fn std.os.Libc.unlink(path: str) -> i32 fails { Errno }
```

<div class="ref-item" id="std-os-Libc-unlink_cstr" data-of="std.os.Libc"><a class="ref-name" href="#std-os-Libc-unlink_cstr">std.os.Libc.unlink_cstr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L309" target="_blank" rel="noopener" title="std.os.Libc.unlink_cstr on GitHub">std/os.blood ↗</a></div>

```blood sig
fn std.os.Libc.unlink_cstr(path: std.ffi.CStr) -> i32 fails { Errno }
```

<div class="ref-item" id="std-os-Libc-write" data-of="std.os.Libc"><a class="ref-name" href="#std-os-Libc-write">std.os.Libc.write</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L296" target="_blank" rel="noopener" title="std.os.Libc.write on GitHub">std/os.blood ↗</a></div>

```blood sig
fn std.os.Libc.write(fd: i32, buf: [u8]) -> i64 fails { Errno }
```

<div class="ref-item" id="std-os-Libc-writev" data-of="std.os.Libc"><a class="ref-name" href="#std-os-Libc-writev">std.os.Libc.writev</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L297" target="_blank" rel="noopener" title="std.os.Libc.writev on GitHub">std/os.blood ↗</a></div>

```blood sig
fn std.os.Libc.writev(fd: i32, iov: [[u8]]) -> i64 fails { Errno }
```

</div>

<div class="ref-item" id="std-os-UnameSys"><a class="ref-name" href="#std-os-UnameSys">std.os.UnameSys</a><a class="ref-of" href="#of-std-os-UnameSys">1 operation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L173" target="_blank" rel="noopener" title="std.os.UnameSys on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub shareable extern service std.os.UnameSys
```

`uname(2)`, which names the running kernel and CPU (MT-Safe: writes only into `name`).

<div class="ref-members" id="of-std-os-UnameSys">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-os-UnameSys-uname" data-of="std.os.UnameSys"><a class="ref-name" href="#std-os-UnameSys-uname">std.os.UnameSys.uname</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L174" target="_blank" rel="noopener" title="std.os.UnameSys.uname on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
fn std.os.UnameSys.uname(mut name: UtsName) -> i32
```

</div>


## Functions

<div class="ref-item" id="std-os-accept"><a class="ref-name" href="#std-os-accept">std.os.accept</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L962" target="_blank" rel="noopener" title="std.os.accept on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.accept(listener: std.os.Fd) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

The next connection on `listener`, non-inheritable (`accept4(..., SOCK_CLOEXEC)` atomically on
Linux; `fcntl(FD_CLOEXEC)` on Darwin; `SetHandleInformation(..., HANDLE_FLAG_INHERIT, 0)` on
Windows). TCP connections get `stream_options`; Unix-domain sockets have `SO_NOSIGPIPE` set on Darwin.

<div class="ref-item" id="std-os-accept_nonblocking"><a class="ref-name" href="#std-os-accept_nonblocking">std.os.accept_nonblocking</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L969" target="_blank" rel="noopener" title="std.os.accept_nonblocking on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.accept_nonblocking(listener: std.os.Fd) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

The next connection on `listener`, non-inheritable and non-blocking (`accept4(..., SOCK_CLOEXEC |
SOCK_NONBLOCK)` in one syscall on Linux; `accept` + `fcntl` on Darwin; `accept` +
`SetHandleInformation` + `ioctlsocket(FIONBIO)` on Windows). Socket options match [`std.os.accept`](std-os.html#std-os-accept).

<div class="ref-item" id="std-os-arg_bytes"><a class="ref-name" href="#std-os-arg_bytes">std.os.arg_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L546" target="_blank" rel="noopener" title="std.os.arg_bytes on GitHub">std/os.blood ↗</a></div>

```blood sig
pub fn std.os.arg_bytes(index: u64) -> Option<std.bytes.Bytes> needs { std.sys.Env }
```

Raw OS bytes of the `index`th command-line argument after the program's own name
(`argv[index + 1]`), or `None` past the last, without UTF-8 validation on POSIX. On Windows
(when reading the process command line), returns UTF-8 bytes decoded from UTF-16
`GetCommandLineW()`.

Reads through the active `std.sys.Env`; [`std.os.args`](std-os.html#std-os-args) gives the same arguments as text.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
provide { std.sys.Env.Test } {
    std.sys.Env.Test.push_arg("in.txt")
    let first: str = match std.os.arg_bytes(0) { .Some(b) => std.bytes.to_str(b.view_of())?, .None => "none" }
    let past = std.os.arg_bytes(1) is .None
    std.sys.Stdio.write_out("arg 0: $first, past the end is None: $past\n")?
}
```

<div class="ref-item" id="std-os-args"><a class="ref-name" href="#std-os-args">std.os.args</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L512" target="_blank" rel="noopener" title="std.os.args on GitHub">std/os.blood ↗</a></div>

```blood sig
pub fn std.os.args() -> Vec<str> needs { std.sys.Env }
```

The program's command-line arguments after its own name, in order: `./tool -l "a b"` gives
`["-l", "a b"]`, and so does `blood run ns.tool -l "a b"`.

Read through `std.sys.Env`, so this costs `.Env` and a package declaring `caps: [.Env]` is
enough: no `.Ffi`, because no C argument table is wired. A test that wires its own
`std.sys.Env` layer supplies its own arguments; arguments with
invalid UTF-8 bytes decode lossily with `U+FFFD` instead of trapping. [`std.os.args_bytes`](std-os.html#std-os-args_bytes)
hands back the same words as raw OS bytes under the same `.Env`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
provide { std.sys.Env.Test } {
    std.sys.Env.Test.push_arg("-l")
    std.sys.Env.Test.push_arg("a b")
    let args = std.os.args()
    std.sys.Stdio.write_out("${args.len()} args: ${args}\n")?
}
```

<div class="ref-item" id="std-os-args_bytes"><a class="ref-name" href="#std-os-args_bytes">std.os.args_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L554" target="_blank" rel="noopener" title="std.os.args_bytes on GitHub">std/os.blood ↗</a></div>

```blood sig
pub fn std.os.args_bytes() -> Vec<std.bytes.Bytes> needs { std.sys.Env }
```

Raw OS bytes of every command-line argument after the program's own name, in order, without
UTF-8 validation on POSIX (UTF-8 bytes decoded from UTF-16 `GetCommandLineW()` on Windows).

Collects [`std.os.arg_bytes`](std-os.html#std-os-arg_bytes) until the first `None`. An empty argument is still a word.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
provide { std.sys.Env.Test } {
    std.sys.Env.Test.push_arg("x")
    std.sys.Env.Test.push_arg("")
    std.sys.Env.Test.push_arg_bytes(b"\xff")
    let words = std.os.args_bytes()
    // The empty argument still counts, and 0xff stays one raw byte.
    std.sys.Stdio.write_out("${words.len()} words, lengths ${words[0].len()} ${words[1].len()} ${words[2].len()}\n")?
}
```

<div class="ref-item" id="std-os-argv0_bytes"><a class="ref-name" href="#std-os-argv0_bytes">std.os.argv0_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L536" target="_blank" rel="noopener" title="std.os.argv0_bytes on GitHub">std/os.blood ↗</a></div>

```blood sig
pub fn std.os.argv0_bytes() -> Option<std.bytes.Bytes> needs { std.sys.Env }
```

Raw OS bytes of the program's own name (`argv[0]`), or `None` when the active `std.sys.Env`
layer provides no argument table. Linux and macOS hand back `argv[0]` byte for byte, so
`./bawk`, `/tmp/bawk`, a symlink and `env FOO=1 bawk` all keep the exact word the kernel
received; Windows decodes token `0` of `GetCommandLineW()`. Never `ENVIRON["_"]`, which names
`env` under `env FOO=1 bawk`.

Read under `std.sys.Env`, the capability for the process's own environment and argument
table, so a package declaring `caps: [.Env]` reads it with no `.Ffi`. Reads through the active
`std.sys.Env` ([`std.sys.Env.arg0_bytes`](std-sys.html#std-sys-Env-arg0_bytes)), like [`std.os.arg_bytes`](std-os.html#std-os-arg_bytes); layers that do not
override it return `None`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }" data-top>Example</p>

```blood show
// An environment whose only answer is argv[0], for the argv0_bytes example.
priv layer Argv0ExampleEnv: std.sys.Env {
    fn var(_name: str) -> Option<str> { Option.None }
    fn var_bytes(_name: str) -> Option<std.bytes.Bytes> { Option.None }
    fn vars_bytes() -> Vec<std.sys.EnvEntryBytes> { Vec.new() }
    fn arg(_i: u64) -> Option<str> { Option.None }
    fn arg0_bytes() -> Option<std.bytes.Bytes> {
        let b = std.bytes.Bytes.with_capacity(6)
        b.push_str("./tool")
        Option.Some(move b)
    }
    fn arg_bytes(_i: u64) -> Option<std.bytes.Bytes> { Option.None }
    fn hostname() -> str fails { std.sys.IoError } { "" }
}
```

```blood show
provide { Argv0ExampleEnv } {
    let name: str = match std.os.argv0_bytes() { .Some(b) => std.bytes.to_str(b.view_of())?, .None => "none" }
    std.sys.Stdio.write_out("argv[0]: $name\n")?
}
// Env.Test and Env.Fixed have no argv[0].
provide { std.sys.Env.Test } {
    std.sys.Stdio.write_out("under Env.Test: ${std.os.argv0_bytes() is .None}\n")?
}
```

<div class="ref-item" id="std-os-bind"><a class="ref-name" href="#std-os-bind">std.os.bind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L1503" target="_blank" rel="noopener" title="std.os.bind on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.bind(fd: std.os.Fd, addr: std.sys.SocketAddr) needs { std.os.Libc } fails { std.os.Errno }
```

Binds socket `fd` to IPv4 or IPv6 `addr` (port `0` lets the kernel pick an ephemeral port).
Does not set `SO_REUSEADDR` (on Windows sets `SO_EXCLUSIVEADDRUSE`). Returns `ENOSYS` on WASM.

<div class="ref-item" id="std-os-borrow_fd_opt"><a class="ref-name" href="#std-os-borrow_fd_opt">std.os.borrow_fd_opt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L214" target="_blank" rel="noopener" title="std.os.borrow_fd_opt on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub fn std.os.borrow_fd_opt(opt: std.Option<std.os.Fd>) -> std.Option<std.os.BorrowedFd> from { opt }
```

Borrows an optional open descriptor without consuming or dismantling it, tying the returned
[`std.os.BorrowedFd`](std-os.html#std-os-BorrowedFd)'s borrow origin directly to `opt`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let some: Option<std.os.Fd> = Option.Some(std.os.from_raw(6))
let line: str = match std.os.borrow_fd_opt(some) { .Some(b) => "borrowed ${b.raw_fd()}", .None => "nothing" }
let _ = match some { .Some(fd) => std.os.into_raw(move fd), .None => -1 }
std.sys.Stdio.write_out("$line\n")?
```

<div class="ref-item" id="std-os-bytes_readable"><a class="ref-name" href="#std-os-bytes_readable">std.os.bytes_readable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L2102" target="_blank" rel="noopener" title="std.os.bytes_readable on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.bytes_readable(fd: std.os.Fd) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Bytes waiting in `fd`'s receive queue, readable without blocking (`FIONREAD`), for a caller
sizing its next read.

<div class="ref-item" id="std-os-close"><a class="ref-name" href="#std-os-close">std.os.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L340" target="_blank" rel="noopener" title="std.os.close on GitHub">std/os.blood ↗</a></div>

```blood sig
pub fn std.os.close(move fd: std.os.Fd) needs { std.os.Libc } fails { std.os.Errno }
```

<div class="ref-item" id="std-os-connect_fd"><a class="ref-name" href="#std-os-connect_fd">std.os.connect_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L1860" target="_blank" rel="noopener" title="std.os.connect_fd on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.connect_fd(fd: std.os.Fd, addr: std.sys.SocketAddr) -> () needs { std.os.Libc } fails { std.os.Errno }
```

Connects an existing IPv4 (`AF_INET`) or IPv6 (`AF_INET6`) socket `fd` (stream or datagram) to
`addr`, leaving `fd` open on failure. Completes `EINTR` via `poll` / `WSAPoll` and `SO_ERROR`;
on a non-blocking socket, an in-progress handshake fails `EINPROGRESS` (POSIX) or `EAGAIN`
(Windows `WSAEWOULDBLOCK`). Returns `ENOSYS` on WASM.

<div class="ref-item" id="std-os-cpu_count"><a class="ref-name" href="#std-os-cpu_count">std.os.cpu_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L667" target="_blank" rel="noopener" title="std.os.cpu_count on GitHub">std/os.blood ↗</a></div>

```blood sig
pub fn std.os.cpu_count() -> u64 needs { std.os.Libc }
```

The logical CPUs this process may run on (its affinity mask, else `_SC_NPROCESSORS_ONLN`), at least `1`.

<div class="ref-item" id="std-os-current_egid"><a class="ref-name" href="#std-os-current_egid">std.os.current_egid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/unix.blood#L704" target="_blank" rel="noopener" title="std.os.current_egid on GitHub">std/os/unix.blood ↗</a></div>

```blood sig
pub fn std.os.current_egid() -> Option<u32>
```

Returns the calling process's effective group ID on Linux and macOS (`getegid(2)`, which POSIX
specifies never fails), or `None` on Windows and Wasm. Returns `Option<u32>` instead of `0` on
unsupported targets so callers cannot mistake Windows or Wasm for `root` (`gid 0`).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// Some(gid) on Linux and macOS, None on Windows and wasm.
let known = std.os.current_egid() is .Some(_)
std.sys.Stdio.write_out("follows the target rule: ${known == (std.os.linux() || std.os.macos())}\n")?
```

<div class="ref-item" id="std-os-current_euid"><a class="ref-name" href="#std-os-current_euid">std.os.current_euid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/unix.blood#L693" target="_blank" rel="noopener" title="std.os.current_euid on GitHub">std/os/unix.blood ↗</a></div>

```blood sig
pub fn std.os.current_euid() -> Option<u32>
```

Returns the calling process's effective user ID on Linux and macOS (`geteuid(2)`, which POSIX
specifies never fails), or `None` on Windows and Wasm. Returns `Option<u32>` instead of `0` on
unsupported targets so callers cannot mistake Windows or Wasm for `root` (`uid 0`).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// Some(uid) on Linux and macOS, None on Windows and wasm.
let known = std.os.current_euid() is .Some(_)
std.sys.Stdio.write_out("follows the target rule: ${known == (std.os.linux() || std.os.macos())}\n")?
```

<div class="ref-item" id="std-os-env"><a class="ref-name" href="#std-os-env">std.os.env</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L595" target="_blank" rel="noopener" title="std.os.env on GitHub">std/os.blood ↗</a></div>

```blood sig
pub fn std.os.env(name: str) -> str needs { std.sys.Env } fails { NotFound }
```

Reads environment variable `name` as valid UTF-8 text, delegating to the active
`std.sys.Env` layer. Fails `NotFound` when `name` is unset, empty (`""`), contains `=` or an
embedded NUL, or when its value contains invalid UTF-8 bytes; use [`std.os.env_bytes`](std-os.html#std-os-env_bytes) for
raw OS bytes.

Read under `std.sys.Env`, the capability for the process's own environment, so a package
declaring `caps: [.Env]` reads it with no `.Ffi`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
provide { std.sys.Env.Test } {
    std.sys.Env.Test.set("HOME", "/home/ada")
    std.sys.Stdio.write_out("HOME = ${std.os.env("HOME")?}\n")?
    let missing = try { std.os.env("EDITOR")? } catch { std.NotFound {} => "NotFound" }
    std.sys.Stdio.write_out("EDITOR: $missing\n")?
}
```

<div class="ref-item" id="std-os-env_bytes"><a class="ref-name" href="#std-os-env_bytes">std.os.env_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L611" target="_blank" rel="noopener" title="std.os.env_bytes on GitHub">std/os.blood ↗</a></div>

```blood sig
pub fn std.os.env_bytes(name: str) -> Option<std.bytes.Bytes> needs { std.sys.Env }
```

Reads environment variable `name` as an owned copy of its raw OS bytes (without the trailing
NUL), delegating to the active `std.sys.Env.var_bytes` layer. Yields `None` when unset, when
`name` is empty (`""`), contains `=`, or holds an embedded NUL. Never validates UTF-8 or
traps on non-UTF-8 values; on Windows `SystemEnv` delegates to
`std.rt.env_live_var_bytes` with lossless WTF-8 and ASCII-only case folding matching
`std.sys.Env.var_bytes`.

Read under `std.sys.Env`, the capability for the process's own environment, so a package
declaring `caps: [.Env]` reads it with no `.Ffi`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
provide { std.sys.Env.Test } {
    std.sys.Env.Test.set_bytes("NAME", b"caf\xe9")?
    // Latin-1 bytes are not UTF-8, so env fails but env_bytes keeps them.
    let text = try { std.os.env("NAME")? } catch { std.NotFound {} => "NotFound" }
    let raw: u64 = match std.os.env_bytes("NAME") { .Some(b) => b.len(), .None => 0 }
    std.sys.Stdio.write_out("env: $text, env_bytes: $raw bytes\n")?
}
```

<div class="ref-item" id="std-os-environ_bytes"><a class="ref-name" href="#std-os-environ_bytes">std.os.environ_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L623" target="_blank" rel="noopener" title="std.os.environ_bytes on GitHub">std/os.blood ↗</a></div>

```blood sig
pub fn std.os.environ_bytes() -> Vec<std.bytes.Bytes> needs { std.sys.Env }
```

Every environment entry as raw `"NAME=value"` bytes, in the order the active `std.sys.Env`
layer supplies them, without UTF-8 validation: a parent's `LC_ALL=C` keys and values keep every
byte. Delegates to [`std.sys.Env.vars_bytes`](std-sys.html#std-sys-Env-vars_bytes), so entries without `=` or with an empty key are
omitted and the active `std.sys.Env` layer supplies its own entries. For one named lookup use
[`std.os.env`](std-os.html#std-os-env) (text) or [`std.os.env_bytes`](std-os.html#std-os-env_bytes) (raw).

Read under `std.sys.Env`, the capability that already reaches every variable: a `needs {}`
pure function cannot call this.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
provide { std.sys.Env.Test } {
    std.sys.Env.Test.set("LANG", "C")
    std.sys.Env.Test.set("TERM", "dumb")
    for entry in std.os.environ_bytes() {
        std.sys.Stdio.write_out("${std.bytes.to_str(entry.view_of())?}\n")?
    }
}
```

<div class="ref-item" id="std-os-ep_apply"><a class="ref-name" href="#std-os-ep_apply">std.os.ep_apply</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L639" target="_blank" rel="noopener" title="std.os.ep_apply on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub fn std.os.ep_apply(ep: i32, c: std.os.Kevent64) -> i32 needs { std.os.EpollSys, std.os.Libc }
```

Applies one `Kevent64` change to epoll instance `ep`; `0` or the `errno`.

<div class="ref-item" id="std-os-ep_apply_for"><a class="ref-name" href="#std-os-ep_apply_for">std.os.ep_apply_for</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L644" target="_blank" rel="noopener" title="std.os.ep_apply_for on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub fn std.os.ep_apply_for(arch: std.os.CpuArch, ep: i32, c: std.os.Kevent64) -> i32 needs { std.os.EpollSys, std.os.Libc }
```

`ep_apply` for `arch`: one wait's changes read the CPU once and hand it down.

<div class="ref-item" id="std-os-ep_arm_for"><a class="ref-name" href="#std-os-ep_arm_for">std.os.ep_arm_for</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L562" target="_blank" rel="noopener" title="std.os.ep_arm_for on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub fn std.os.ep_arm_for(arch: std.os.CpuArch, ep: i32, op: i32, fd: i32, events: u32, udata: u64) -> i32 needs { std.os.EpollSys }
```

`ep_ctl` on `fd`'s entry for `arch`, naming `fd`, `udata`, and armed read/write interest in
bits 62..=63 (`EINVAL` if tag overflows).

<div class="ref-item" id="std-os-ep_ctl"><a class="ref-name" href="#std-os-ep_ctl">std.os.ep_ctl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L555" target="_blank" rel="noopener" title="std.os.ep_ctl on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub fn std.os.ep_ctl(ep: i32, op: i32, fd: i32, ev: std.os.EpollEntry) -> i32 needs { std.os.EpollSys }
```

`epoll_ctl`, as `0` or the `errno` it failed with.

<div class="ref-item" id="std-os-ep_entry_for"><a class="ref-name" href="#std-os-ep_entry_for">std.os.ep_entry_for</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L522" target="_blank" rel="noopener" title="std.os.ep_entry_for on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub fn std.os.ep_entry_for(arch: std.os.CpuArch, events: u32, data: u64) -> std.os.EpollEntry
```

An epoll entry carrying `events` and the word `data` ([`std.os.ep_tag`](std-os.html#std-os-ep_tag)) for `arch`:
x86_64's 12 packed bytes, or aarch64's 16 with `data` after a pad word.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let x = std.os.ep_entry_for(std.os.CpuArch.X86_64, std.os.EPOLLIN, 7)
let a = std.os.ep_entry_for(std.os.CpuArch.Aarch64, std.os.EPOLLIN, 7)
std.sys.Stdio.write_out("x86_64:  ${x.words[0]} ${x.words[1]} ${x.words[2]} ${x.words[3]}\n")?
std.sys.Stdio.write_out("aarch64: ${a.words[0]} ${a.words[1]} ${a.words[2]} ${a.words[3]}\n")?
```

<div class="ref-item" id="std-os-ep_event_data"><a class="ref-name" href="#std-os-ep_event_data">std.os.ep_event_data</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L550" target="_blank" rel="noopener" title="std.os.ep_event_data on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub fn std.os.ep_event_data(buffer: std.os.EpollEvents, layout: std.os.EpollLayout, index: u64) -> u64
```

The `data` word of event `index` in `buffer`: its low half at `layout.data_at`, high after.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// Fill event 1 by hand, as epoll_wait would on x86_64.
let layout = std.os.epoll_layout(std.os.CpuArch.X86_64)
let buf = std.os.EpollEvents { words: [0u32; 256] }
let entry = std.os.ep_entry_for(std.os.CpuArch.X86_64, std.os.EPOLLIN, 0x1_0000_0002)
for i in 0..3u64 { buf.words[layout.stride + i] = entry.words[i] }
std.sys.Stdio.write_out("event 1 data: ${std.os.ep_event_data(buf, layout, 1)}\n")?
```

<div class="ref-item" id="std-os-ep_event_data_in"><a class="ref-name" href="#std-os-ep_event_data_in">std.os.ep_event_data_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L539" target="_blank" rel="noopener" title="std.os.ep_event_data_in on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub fn std.os.ep_event_data_in(words: [u32], layout: std.os.EpollLayout, index: u64) -> u64
```

The `data` word of event `index` in a raw `epoll_event` word slice: its low half at
`layout.data_at`, high after.

<div class="ref-item" id="std-os-ep_event_flags"><a class="ref-name" href="#std-os-ep_event_flags">std.os.ep_event_flags</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L545" target="_blank" rel="noopener" title="std.os.ep_event_flags on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub fn std.os.ep_event_flags(buffer: std.os.EpollEvents, layout: std.os.EpollLayout, index: u64) -> u32
```

The `events` bits of event `index` in `buffer`, at `layout`'s stride.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// Fill event 1 by hand, as epoll_wait would on x86_64.
let layout = std.os.epoll_layout(std.os.CpuArch.X86_64)
let buf = std.os.EpollEvents { words: [0u32; 256] }
buf.words[layout.stride] = std.os.EPOLLIN | std.os.EPOLLHUP
std.sys.Stdio.write_out("event 1 flags: ${std.os.ep_event_flags(buf, layout, 1)}\n")?
```

<div class="ref-item" id="std-os-ep_event_flags_in"><a class="ref-name" href="#std-os-ep_event_flags_in">std.os.ep_event_flags_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L533" target="_blank" rel="noopener" title="std.os.ep_event_flags_in on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub fn std.os.ep_event_flags_in(words: [u32], layout: std.os.EpollLayout, index: u64) -> u32
```

The `events` bits of event `index` in a raw `epoll_event` word slice at `layout`'s stride.

<div class="ref-item" id="std-os-ep_kevent"><a class="ref-name" href="#std-os-ep_kevent">std.os.ep_kevent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L678" target="_blank" rel="noopener" title="std.os.ep_kevent on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub fn std.os.ep_kevent(ident: u64, filter: i16, flags: u16, data: i64, udata: u64) -> std.os.Kevent64
```

<div class="ref-item" id="std-os-ep_tag"><a class="ref-name" href="#std-os-ep_tag">std.os.ep_tag</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L502" target="_blank" rel="noopener" title="std.os.ep_tag on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub fn std.os.ep_tag(fd: i32, udata: u64) -> Option<u64>
```

The `EpollEvent.data` word naming descriptor `fd` and tag `udata`; `None` when they do not
fit one word (see [`std.os.EP_UDATA`](std-os.html#std-os-EP_UDATA)).

<div class="ref-item" id="std-os-ep_tag_fd"><a class="ref-name" href="#std-os-ep_tag_fd">std.os.ep_tag_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L511" target="_blank" rel="noopener" title="std.os.ep_tag_fd on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub fn std.os.ep_tag_fd(data: u64) -> i32
```

The descriptor an `EpollEvent.data` word names.

<div class="ref-item" id="std-os-ep_tag_udata"><a class="ref-name" href="#std-os-ep_tag_udata">std.os.ep_tag_udata</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L516" target="_blank" rel="noopener" title="std.os.ep_tag_udata on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub fn std.os.ep_tag_udata(data: u64) -> u64
```

The tag an `EpollEvent.data` word carries.

<div class="ref-item" id="std-os-epoll_layout"><a class="ref-name" href="#std-os-epoll_layout">std.os.epoll_layout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L405" target="_blank" rel="noopener" title="std.os.epoll_layout on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub fn std.os.epoll_layout(arch: std.os.CpuArch) -> std.os.EpollLayout
```

The kernel's `epoll_event` shape for `arch`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let x = std.os.epoll_layout(std.os.CpuArch.X86_64)
let a = std.os.epoll_layout(std.os.CpuArch.Aarch64)
std.sys.Stdio.write_out("x86_64: stride ${x.stride}, data at ${x.data_at}\n")?
std.sys.Stdio.write_out("aarch64: stride ${a.stride}, data at ${a.data_at}\n")?
```

<div class="ref-item" id="std-os-epoll_wait_kevents"><a class="ref-name" href="#std-os-epoll_wait_kevents">std.os.epoll_wait_kevents</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L692" target="_blank" rel="noopener" title="std.os.epoll_wait_kevents on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub fn std.os.epoll_wait_kevents(ep: i32, changes: [std.os.Kevent64], mut events: [std.os.Kevent64], timeout: Option<std.os.Timespec>) -> u64 needs { std.os.EpollSys, std.os.Libc } fails { std.os.Errno }
```

`Poll.wait` on epoll instance `ep`: applies `changes` (a failed one becomes an `EV_ERROR`
event when there is room, else fails), then waits and turns each epoll event into a read
and/or write event. `EPOLLHUP` and `EPOLLERR` emit `EV_EOF` on each filter recorded in bits
62..=63 by [`std.os.ep_arm_for`](std-os.html#std-os-ep_arm_for) (or on both when both bits are zero); `EPOLLRDHUP` stays
read-only.

One epoll entry can report a read and a write, so the wait asks for half the slots, rounded
down: asking for more would take a readiness off the queue that the call has no room to
return, and an edge-triggered entry never reports it again. Reject a single slot before
applying any changes. Zero slots is the change-only form and never enters epoll_wait.

<div class="ref-item" id="std-os-eprint"><a class="ref-name" href="#std-os-eprint">std.os.eprint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L379" target="_blank" rel="noopener" title="std.os.eprint on GitHub">std/os.blood ↗</a></div>

```blood sig
pub fn std.os.eprint(s: str) needs { std.os.Libc } fails { std.os.Errno }
```

Writes all of `s` to standard error.

<div class="ref-item" id="std-os-exit"><a class="ref-name" href="#std-os-exit">std.os.exit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L412" target="_blank" rel="noopener" title="std.os.exit on GitHub">std/os.blood ↗</a></div>

```blood sig
pub fn std.os.exit(code: u8) needs { std.os.Libc }
```

Ends the process with exit status `code`, without returning. To set the status when a program
finishes normally, return a `u8` from `main`, which needs no FFI.

<div class="ref-item" id="std-os-fcntl_nonblocking"><a class="ref-name" href="#std-os-fcntl_nonblocking">std.os.fcntl_nonblocking</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L2078" target="_blank" rel="noopener" title="std.os.fcntl_nonblocking on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.fcntl_nonblocking(raw: i32, nonblocking: bool) -> () needs { std.os.Libc } fails { std.os.Errno }
```

Sets (`nonblocking`) or clears `O_NONBLOCK` on `raw` through `fcntl` on POSIX or
`ioctlsocket(FIONBIO)` on Windows, keeping every other flag.

<div class="ref-item" id="std-os-filter"><a class="ref-name" href="#std-os-filter">std.os.filter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L394" target="_blank" rel="noopener" title="std.os.filter on GitHub">std/os.blood ↗</a></div>

```blood sig
pub fn std.os.filter(body: |[u8], mut std.bytes.Bytes| -> ()) needs { std.os.Libc } fails { std.os.Errno }
```

Runs a whole-input CLI filter: reads all of stdin as bytes, calls `body(input, mut out)`
once, then writes `out` to stdout in one buffered write. Both buffers free themselves at the
end, on every path. For a line filter, call `std.bytes.each_line` inside `body`; test `body`
without I/O through `std.bytes.filter_str`. Memory is the input plus the output; a stream or
an interactive tool reads and writes descriptors itself. A whole `main`:
`provide { std.os.Libc } { std.os.filter(report)?; 0 }`.

<div class="ref-item" id="std-os-from_raw"><a class="ref-name" href="#std-os-from_raw">std.os.from_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L364" target="_blank" rel="noopener" title="std.os.from_raw on GitHub">std/os.blood ↗</a></div>

```blood sig
pub fn std.os.from_raw(raw: i32) -> std.os.Fd
```

Takes ownership of the open descriptor `raw`, as `std.os.into_raw` gave it up or as C or
the parent process handed it over (`0` for standard input). The caller promises nothing else
owns `raw`; two `Fd`s for one descriptor close it twice.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let fd = std.os.from_raw(3)
let n = fd.borrow().raw_fd()
let _ = std.os.into_raw(move fd)
std.sys.Stdio.write_out("owns descriptor $n\n")?
```

<div class="ref-item" id="std-os-ftruncate"><a class="ref-name" href="#std-os-ftruncate">std.os.ftruncate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L485" target="_blank" rel="noopener" title="std.os.ftruncate on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub fn std.os.ftruncate(mut fd: std.os.Fd, len: u64) needs { std.os.Libc } fails { std.os.Errno }
```

Cuts or extends the regular file open as `fd` to exactly `len` bytes (`ftruncate(2)`),
retrying `EINTR`. Extending past EOF fills the new tail with zero bytes; lengths above
`i64::MAX` (`std.sys.MAX_FILE_LEN`) fail `EINVAL`.

<div class="ref-item" id="std-os-futimens"><a class="ref-name" href="#std-os-futimens">std.os.futimens</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/paths.blood#L163" target="_blank" rel="noopener" title="std.os.futimens on GitHub">std/os/fd/paths.blood ↗</a></div>

```blood sig
pub fn std.os.futimens(raw_fd: i32, times: std.os.FileTimes) needs { std.os.Libc } fails { std.os.Errno }
```

Sets access and modification timestamps on open descriptor `raw_fd` (`futimens(2)`), matching
[`std.os.fchmod`](std-sys.html#std-os-fchmod)'s raw descriptor convention. Retries `EINTR` and fails `ENOSYS` on Windows
and WASM.

<div class="ref-item" id="std-os-get_option"><a class="ref-name" href="#std-os-get_option">std.os.get_option</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L2042" target="_blank" rel="noopener" title="std.os.get_option on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.get_option(fd: std.os.Fd, level: i32, name: i32) -> i32 needs { std.os.Libc } fails { std.os.Errno }
```

The integer socket option `name` at `level` (`SOL_SOCKET`, `IPPROTO_TCP`), read back through
`getsockopt`: the other half of `std.os.set_option`, and how a dial or a send queue asks the
kernel what it decided (`SO_ERROR`).

<div class="ref-item" id="std-os-getdents64"><a class="ref-name" href="#std-os-getdents64">std.os.getdents64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L90" target="_blank" rel="noopener" title="std.os.getdents64 on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub fn std.os.getdents64(fd: i32, mut buf: [u8]) -> i64 needs { std.os.FdAtSys } fails { std.os.Errno }
```

One Linux directory read, including on glibc versions without a `getdents64` wrapper.

<div class="ref-item" id="std-os-host_arch"><a class="ref-name" href="#std-os-host_arch">std.os.host_arch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L349" target="_blank" rel="noopener" title="std.os.host_arch on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub fn std.os.host_arch() -> Option<std.os.CpuArch> needs { std.sys.Env }
```

The running host's CPU, from `uname(2)`: one path on every target, so a Darwin build
references no Linux-only symbol. std has no compile-time arch fact yet (the compiler bakes its
host target at entry in a later step).

<div class="ref-item" id="std-os-host_arch_raw"><a class="ref-name" href="#std-os-host_arch_raw">std.os.host_arch_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L333" target="_blank" rel="noopener" title="std.os.host_arch_raw on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub fn std.os.host_arch_raw() -> Option<std.os.CpuArch>
```

The CPU the OS itself reports, without consulting the `OS` environment: `GetNativeSystemInfo`
on Windows, `getauxval(AT_PLATFORM)` with a `uname(2)` fallback on Linux, and `uname(2)` on
other POSIX hosts. `None` means std has no `CpuArch` shape for this host; a caller that needs a
release artifact refuses instead of falling back to x86_64.

<div class="ref-item" id="std-os-host_cpu"><a class="ref-name" href="#std-os-host_cpu">std.os.host_cpu</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L360" target="_blank" rel="noopener" title="std.os.host_cpu on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub fn std.os.host_cpu() -> std.os.CpuArch
```

The host CPU for records std must shape now: every supported Linux and macOS CPU is one of
the two std has shapes for, so an unnamed host keeps the x86_64 shape std shipped with.

A thread probes once via [`std.os.host_arch_raw`](std-os.html#std-os-host_arch_raw) (`std.rt.host_cpu_word` keeps the answer):
`getauxval(AT_PLATFORM)` runs without a syscall on Linux and falls back to `uname(2)` when
absent or unrecognized, so every `stat` and `dirent` avoids repeating the probe. A failed or
unrecognized probe (`None`) is not cached, so a transient failure never pins `X86_64` into TLS.

<div class="ref-item" id="std-os-htonl"><a class="ref-name" href="#std-os-htonl">std.os.htonl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L169" target="_blank" rel="noopener" title="std.os.htonl on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.htonl(x: u32) -> u32
```

Converts a 32-bit integer between host and network byte order on little-endian targets.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let n = std.os.htonl(0x7f00_0001)
std.sys.Stdio.write_out("0x7f000001 -> 0x${std.text.fmt_hex_u64(n.to_u64(), 8)}\n")?
```

<div class="ref-item" id="std-os-htons"><a class="ref-name" href="#std-os-htons">std.os.htons</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L164" target="_blank" rel="noopener" title="std.os.htons on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.htons(x: u16) -> u16
```

Converts a 16-bit integer between host and network byte order on little-endian targets.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// Swaps the two bytes on little-endian hosts: 0x1f90 becomes 0x901f.
std.sys.Stdio.write_out("8080 -> ${std.os.htons(8080)} -> ${std.os.htons(std.os.htons(8080))}\n")?
```

<div class="ref-item" id="std-os-interrupted"><a class="ref-name" href="#std-os-interrupted">std.os.interrupted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L133" target="_blank" rel="noopener" title="std.os.interrupted on GitHub">std/os.blood ↗</a></div>

```blood sig
pub fn std.os.interrupted<T>(code: i32) -> std.os.Attempt<T>
```

A syscall's `errno` as a retry answer: `EINTR` means the signal arrived before the call did
anything, so it runs again, and every other code is the failure the call left.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let a: std.os.Attempt<i64> = std.os.interrupted(std.os.EINTR)
let b: std.os.Attempt<i64> = std.os.interrupted(std.os.EIO)
std.sys.Stdio.write_out("EINTR runs again: ${a is .Again}\n")?
let code: i32 = match b { .Err { code } => code, _ => 0 }
std.sys.Stdio.write_out("EIO fails with ${std.os.Errno { code }.name()}\n")?
```

<div class="ref-item" id="std-os-into_raw"><a class="ref-name" href="#std-os-into_raw">std.os.into_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L355" target="_blank" rel="noopener" title="std.os.into_raw on GitHub">std/os.blood ↗</a></div>

```blood sig
pub fn std.os.into_raw(move fd: std.os.Fd) -> i32
```

Gives up ownership of `fd` and returns its descriptor, still open. Whoever holds the integer
must hand it back with `std.os.from_raw` before it is closed.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let fd = std.os.from_raw(5)
let raw: i32 = std.os.into_raw(move fd)
// raw is still open; whoever holds it must close it or call from_raw again.
std.sys.Stdio.write_out("raw descriptor $raw\n")?
```

<div class="ref-item" id="std-os-is_linux_kernfs_magic"><a class="ref-name" href="#std-os-is_linux_kernfs_magic">std.os.is_linux_kernfs_magic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/statx.blood#L101" target="_blank" rel="noopener" title="std.os.is_linux_kernfs_magic on GitHub">std/os/fd/statx.blood ↗</a></div>

```blood sig
pub fn std.os.is_linux_kernfs_magic(magic: u64) -> bool
```

Whether Linux `statfs.f_type` `magic` identifies a virtual kernel pseudo-filesystem
(`proc`, `sysfs`, `cgroup`/`cgroup2`, `debugfs`, `tracefs`, `securityfs`, `selinuxfs`,
`smackfs`, `devfs`, `devpts`, `pstore`, `efivarfs`, `bpf`, `binfmt_misc`, `configfs`,
`fusectl`, `nsfs`), matching `ncdu --exclude-kernfs`.

<div class="ref-item" id="std-os-ktls_attach_ulp"><a class="ref-name" href="#std-os-ktls_attach_ulp">std.os.ktls_attach_ulp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/ktls.blood#L238" target="_blank" rel="noopener" title="std.os.ktls_attach_ulp on GitHub">std/os/ktls.blood ↗</a></div>

```blood sig
pub fn std.os.ktls_attach_ulp(fd: std.os.BorrowedFd) -> std.os.KtlsOutcome needs { std.os.Libc }
```

Attaches the Linux `"tls"` upper-layer protocol (`IPPROTO_TCP`, `TCP_ULP`) to a connected TCP socket.

Attaching the ULP protects neither direction until [`std.os.ktls_configure`](std-os.html#std-os-ktls_configure) installs keys.
The socket must already be in `TCP_ESTABLISHED`; calling this before connecting yields
`Err { code: ENOTCONN }`. If `setsockopt` fails with `EEXIST`, verifies via `getsockopt` that
the existing ULP is `"tls"` before returning `std.os.KtlsOutcome.AlreadyAttached` (otherwise
returns `Err { code: EEXIST }`).

<div class="ref-item" id="std-os-ktls_configure"><a class="ref-name" href="#std-os-ktls_configure">std.os.ktls_configure</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/ktls.blood#L265" target="_blank" rel="noopener" title="std.os.ktls_configure on GitHub">std/os/ktls.blood ↗</a></div>

```blood sig
pub fn std.os.ktls_configure(fd: std.os.BorrowedFd, dir: std.os.KtlsDir, cipher: std.os.KtlsCipher, key: [u8], iv: [u8], seq: u64) -> std.os.KtlsOutcome needs { std.os.Libc }
```

Installs (or rotates, when supported by the kernel) TLS 1.3 traffic keys for `dir` only, on a
socket that already has the `"tls"` ULP attached. Wipes its stack copy of the key before
returning.

**Not idempotent:** never reinstall the same `(key, iv)` with the same or a lower `seq` on a
direction that is already active; Linux does not reject key/nonce reuse.

<div class="ref-item" id="std-os-ktls_enable"><a class="ref-name" href="#std-os-ktls_enable">std.os.ktls_enable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/ktls.blood#L305" target="_blank" rel="noopener" title="std.os.ktls_enable on GitHub">std/os/ktls.blood ↗</a></div>

```blood sig
pub fn std.os.ktls_enable(fd: std.os.BorrowedFd, dir: std.os.KtlsDir, cipher: std.os.KtlsCipher, key: [u8], iv: [u8], seq: u64) -> std.os.KtlsOutcome needs { std.os.Libc }
```

Attaches the `"tls"` ULP (accepting `std.os.KtlsOutcome.AlreadyAttached` only when the
existing ULP is verified to be `"tls"`) and configures TLS 1.3 keys for `dir` only.

**Not idempotent:** see [`std.os.ktls_configure`](std-os.html#std-os-ktls_configure). Call once per direction (first `Tx` then
`Rx`), or with a freshly derived `(key, iv)` when rotating keys.

<div class="ref-item" id="std-os-ktls_pack_tls13"><a class="ref-name" href="#std-os-ktls_pack_tls13">std.os.ktls_pack_tls13</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/ktls.blood#L166" target="_blank" rel="noopener" title="std.os.ktls_pack_tls13 on GitHub">std/os/ktls.blood ↗</a></div>

```blood sig
pub fn std.os.ktls_pack_tls13(cipher: std.os.KtlsCipher, key: [u8], iv: [u8], seq: u64, mut out: [u8]) -> Option<u32>
```

Packs a Linux `<linux/tls.h>` `tls12_crypto_info_*` record for TLS 1.3 into `out` (which must be
at least [`std.os.KTLS_MAX_INFO_BYTES`](std-os.html#std-os-KTLS_MAX_INFO_BYTES) bytes) and returns the packed byte length (`40` for
AES-128-GCM, `56` for AES-256-GCM and ChaCha20-Poly1305), or `None` if any slice length is wrong.

For TLS 1.3 AES-GCM, the 12-byte traffic IV splits into `salt = iv[0..4]` and `iv = iv[4..12]`.
For ChaCha20-Poly1305, all 12 bytes go into `iv[0..12]` with no salt.

Security: `out` receives raw secret key material and is **not** wiped automatically; callers
must zero the entire buffer (including tail bytes `40..56` if reused after a 56-byte cipher)
with [`std.mem.volatile_zero`](std-mem.html#std-mem-volatile_zero) after use.

<div class="ref-item" id="std-os-ktls_parse_record_type_cmsg"><a class="ref-name" href="#std-os-ktls_parse_record_type_cmsg">std.os.ktls_parse_record_type_cmsg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/ktls.blood#L326" target="_blank" rel="noopener" title="std.os.ktls_parse_record_type_cmsg on GitHub">std/os/ktls.blood ↗</a></div>

```blood sig
pub fn std.os.ktls_parse_record_type_cmsg(buf: [u8], controllen: u64) -> Option<u8>
```

Scans `buf[0..controllen]` (64-bit Linux little-endian `cmsghdr` sequence) for the first
`SOL_TLS` / [`std.os.KTLS_GET_RECORD_TYPE`](std-os.html#std-os-KTLS_GET_RECORD_TYPE) byte.

<div class="ref-item" id="std-os-ktls_recv"><a class="ref-name" href="#std-os-ktls_recv">std.os.ktls_recv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/ktls.blood#L353" target="_blank" rel="noopener" title="std.os.ktls_recv on GitHub">std/os/ktls.blood ↗</a></div>

```blood sig
pub fn std.os.ktls_recv(fd: std.os.BorrowedFd, mut buf: [u8], flags: i32) -> std.os.KtlsRecv needs { std.os.Libc } fails { std.os.Errno }
```

Issues a single `recvmsg(2)` syscall on a Linux kTLS `Rx` socket, capturing the `SOL_TLS` /
[`std.os.KTLS_GET_RECORD_TYPE`](std-os.html#std-os-KTLS_GET_RECORD_TYPE) control byte so callers can distinguish TLS 1.3 handshake,
alert, and `KeyUpdate` records from application data.

Single-syscall semantics: Linux's `tls_sw_recvmsg` does not preserve strict application-data
record boundaries — it may coalesce consecutive application-data records into one call or
return a partial record (though it stops before a record of a different content type). Passing
an empty `buf` can return `bytes == 0` without EOF. Propagates `EINTR`, `EAGAIN`, and
[`std.os.KTLS_EKEYEXPIRED_LINUX`](std-os.html#std-os-KTLS_EKEYEXPIRED_LINUX) directly. Fails `ENOTSUP` on non-Linux hosts.

<div class="ref-item" id="std-os-ktls_send_record"><a class="ref-name" href="#std-os-ktls_send_record">std.os.ktls_send_record</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/ktls.blood#L399" target="_blank" rel="noopener" title="std.os.ktls_send_record on GitHub">std/os/ktls.blood ↗</a></div>

```blood sig
pub fn std.os.ktls_send_record(fd: std.os.BorrowedFd, record_type: u8, bytes: [u8], flags: i32) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Issues a single `sendmsg(2)` syscall with `MSG_NOSIGNAL | flags` and an explicit `SOL_TLS` /
[`std.os.KTLS_SET_RECORD_TYPE`](std-os.html#std-os-KTLS_SET_RECORD_TYPE) control byte on a Linux kTLS `Tx` socket (for example
[`std.os.TLS_RECORD_ALERT`](std-os.html#std-os-TLS_RECORD_ALERT) or post-handshake [`std.os.TLS_RECORD_HANDSHAKE`](std-os.html#std-os-TLS_RECORD_HANDSHAKE) messages).

Single-syscall semantics: Linux's `tls_sw_sendmsg` may split payloads exceeding the TLS record
size across multiple records and may return a short write; an empty `bytes` slice need not emit
a record. Linux rejects `MSG_MORE` combined with `TLS_SET_RECORD_TYPE` (`EINVAL`). Propagates
`EINTR` and `EAGAIN` directly. Fails `ENOTSUP` on non-Linux hosts.

<div class="ref-item" id="std-os-link_bytes"><a class="ref-name" href="#std-os-link_bytes">std.os.link_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/paths.blood#L80" target="_blank" rel="noopener" title="std.os.link_bytes on GitHub">std/os/fd/paths.blood ↗</a></div>

```blood sig
pub fn std.os.link_bytes(from: [u8], to: [u8]) needs { std.os.Libc } fails { std.os.Errno }
```

Hard-links raw OS-byte `from` to `to`, failing `EEXIST` when `to` already exists.

<div class="ref-item" id="std-os-linux"><a class="ref-name" href="#std-os-linux">std.os.linux</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L11" target="_blank" rel="noopener" title="std.os.linux on GitHub">std/os.blood ↗</a></div>

```blood sig
pub fn std.os.linux() -> bool
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("same as target() is .Linux: ${std.os.linux() == (std.os.target() is .Linux)}\n")?
```

<div class="ref-item" id="std-os-linux_makedev"><a class="ref-name" href="#std-os-linux_makedev">std.os.linux_makedev</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/statx.blood#L60" target="_blank" rel="noopener" title="std.os.linux_makedev on GitHub">std/os/fd/statx.blood ↗</a></div>

```blood sig
pub fn std.os.linux_makedev(major: u32, minor: u32) -> u64
```

Encodes Linux `(major, minor)` device numbers into glibc `dev_t` (`makedev(3)`), matching
`std.sys.stat_dev(CStat)`.

<div class="ref-item" id="std-os-lstat_bytes"><a class="ref-name" href="#std-os-lstat_bytes">std.os.lstat_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/paths.blood#L43" target="_blank" rel="noopener" title="std.os.lstat_bytes on GitHub">std/os/fd/paths.blood ↗</a></div>

```blood sig
pub fn std.os.lstat_bytes(path: [u8]) -> std.sys.CStat needs { std.os.Libc } fails { std.os.Errno }
```

`lstat`s raw OS-byte `path` without following symlinks.

<div class="ref-item" id="std-os-lstat_bytes_code"><a class="ref-name" href="#std-os-lstat_bytes_code">std.os.lstat_bytes_code</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/paths.blood#L32" target="_blank" rel="noopener" title="std.os.lstat_bytes_code on GitHub">std/os/fd/paths.blood ↗</a></div>

```blood sig
pub fn std.os.lstat_bytes_code(path: [u8], mut st: std.sys.CStat) -> i32 needs { std.os.Libc }
```

`lstat`s raw OS-byte `path` into `st` without following symlinks: `0`, or the `errno`.

<div class="ref-item" id="std-os-machine_arch"><a class="ref-name" href="#std-os-machine_arch">std.os.machine_arch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L184" target="_blank" rel="noopener" title="std.os.machine_arch on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub fn std.os.machine_arch(machine: str) -> Option<std.os.CpuArch>
```

The CPU `machine` names: `x86_64` or `amd64`, and `aarch64` or `arm64`. `None` for a CPU
std has no record shape for.

<div class="ref-item" id="std-os-macos"><a class="ref-name" href="#std-os-macos">std.os.macos</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L49" target="_blank" rel="noopener" title="std.os.macos on GitHub">std/os.blood ↗</a></div>

```blood sig
pub fn std.os.macos() -> bool
```

Whether this build targets macOS (`std.os.target() is .MacOs`). Callers guarding
`@target(os: "macos")` foreign ops should branch directly on `std.os.target() is .MacOs`
(or `== .MacOs`, `!= .MacOs`, or `match std.os.target()`) so `prune_target_blocks` cuts the
dead branch before LLVM inlining.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("macOS build: ${std.os.macos()}\n")?
```

<div class="ref-item" id="std-os-mkdir_bytes"><a class="ref-name" href="#std-os-mkdir_bytes">std.os.mkdir_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/paths.blood#L68" target="_blank" rel="noopener" title="std.os.mkdir_bytes on GitHub">std/os/fd/paths.blood ↗</a></div>

```blood sig
pub fn std.os.mkdir_bytes(path: [u8], mode: u32) needs { std.os.Libc } fails { std.os.Errno }
```

Creates directory at raw OS-byte `path` with permission bits `mode`.

<div class="ref-item" id="std-os-mmap_ro_fd"><a class="ref-name" href="#std-os-mmap_ro_fd">std.os.mmap_ro_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L369" target="_blank" rel="noopener" title="std.os.mmap_ro_fd on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub fn std.os.mmap_ro_fd(fd: std.os.BorrowedFd, len: u64) -> std.ReadMap needs { std.os.Libc } fails { std.os.Errno }
```

Maps the first `len` bytes of already-open regular-file descriptor `fd` read-only
(`PROT_READ | MAP_PRIVATE`) directly over the descriptor, without re-resolving any pathname
or `/dev/fd/<N>` link. Fails `EBADF` if `fd` is negative, closed, or a Linux `O_PATH`
descriptor, `EINVAL` if `fd` is not a regular file or is shorter than `len`, `EACCES` if `fd`
lacks read access (including `len == 0` on Linux, macOS, and Windows), and the host `Errno` if
`mmap(2)` refuses. A zero `len` on a readable open regular file (or on WASM, where non-empty
mappings fail `ENOSYS`) returns an empty view without calling `mmap(2)`.
Does not close `fd`; the mapping outlives `fd` until `ReadMap.close`.

<div class="ref-item" id="std-os-mmap_ro_fd_at"><a class="ref-name" href="#std-os-mmap_ro_fd_at">std.os.mmap_ro_fd_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L391" target="_blank" rel="noopener" title="std.os.mmap_ro_fd_at on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub fn std.os.mmap_ro_fd_at(fd: std.os.BorrowedFd, offset: u64, len: u64) -> std.ReadMap needs { std.os.Libc } fails { std.os.Errno }
```

Maps `len` bytes of already-open regular-file descriptor `fd` starting at `offset` read-only
(`PROT_READ | MAP_PRIVATE`) directly over the descriptor, without re-resolving any pathname
or `/dev/fd/<N>` link. Fails `EBADF` if `fd` is negative, closed, or a Linux `O_PATH`
descriptor, `EINVAL` if `fd` is not a regular file, `offset` exceeds the file size, or `len`
exceeds the remaining bytes, `EACCES` if `fd` lacks read access (including `len == 0` on Linux,
macOS, and Windows), and the host `Errno` (`EINVAL` for a misaligned `offset`) if `mmap(2)`
refuses. `offset` must be page-aligned when `len > 0`; a zero `len` on a readable open regular
file returns an empty view without calling `mmap(2)` (skipped access check on WASM). Non-zero
`offset` with `len > 0` fails `ENOSYS` on Windows, and any non-empty mapping fails `ENOSYS` on
WASM. Does not close `fd`; the mapping outlives
`fd` until `ReadMap.close`. The mapping aliases the file's current bytes, so callers must
prevent concurrent truncation below `offset + len` (accessing truncated pages can raise
`SIGBUS`).

<div class="ref-item" id="std-os-nofile_soft_limit"><a class="ref-name" href="#std-os-nofile_soft_limit">std.os.nofile_soft_limit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/limits.blood#L14" target="_blank" rel="noopener" title="std.os.nofile_soft_limit on GitHub">std/os/fd/limits.blood ↗</a></div>

```blood sig
pub fn std.os.nofile_soft_limit() -> u64 needs { std.os.Libc }
```

Queries the current process soft descriptor limit (`getrlimit(RLIMIT_NOFILE)` `rlim_cur`).

<div class="ref-item" id="std-os-nproc_soft_limit"><a class="ref-name" href="#std-os-nproc_soft_limit">std.os.nproc_soft_limit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/limits.blood#L24" target="_blank" rel="noopener" title="std.os.nproc_soft_limit on GitHub">std/os/fd/limits.blood ↗</a></div>

```blood sig
pub fn std.os.nproc_soft_limit() -> u64 needs { std.os.Libc }
```

The soft `RLIMIT_NPROC` (`rlim_cur`), which Linux threads count against too: `0` when it is
unlimited, unknown, or the host has none.

<div class="ref-item" id="std-os-o_directory"><a class="ref-name" href="#std-os-o_directory">std.os.o_directory</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L39" target="_blank" rel="noopener" title="std.os.o_directory on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.o_directory() -> i32
```

The running host's `O_DIRECTORY` flag for `std.os.open`, refusing non-directories with
`ENOTDIR`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// The number depends on OS and CPU, so test bits rather than printing it.
let flags = std.os.o_directory() | std.os.o_nofollow()
std.sys.Stdio.write_out("has O_DIRECTORY: ${(flags & std.os.o_directory()) != 0}\n")?
```

<div class="ref-item" id="std-os-o_directory_for"><a class="ref-name" href="#std-os-o_directory_for">std.os.o_directory_for</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L26" target="_blank" rel="noopener" title="std.os.o_directory_for on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.o_directory_for(is_linux: bool, arch: std.os.CpuArch) -> i32
```

`O_DIRECTORY` for the given OS and CPU: Darwin `1048576` (`0x100000`), Linux `x86_64`
`65536` (`0200000`), Linux `aarch64` `16384` (`040000`).

<div class="ref-item" id="std-os-o_nofollow"><a class="ref-name" href="#std-os-o_nofollow">std.os.o_nofollow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L20" target="_blank" rel="noopener" title="std.os.o_nofollow on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.o_nofollow() -> i32
```

The running host's `O_NOFOLLOW` flag for `std.os.open`, refusing a trailing symlink with
`ELOOP`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// The number depends on OS and CPU; it never overlaps O_DIRECTORY.
let f = std.os.o_nofollow()
std.sys.Stdio.write_out("set: ${f != 0}, separate from o_directory: ${(f & std.os.o_directory()) == 0}\n")?
```

<div class="ref-item" id="std-os-o_nofollow_for"><a class="ref-name" href="#std-os-o_nofollow_for">std.os.o_nofollow_for</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood#L7" target="_blank" rel="noopener" title="std.os.o_nofollow_for on GitHub">std/os/fd/dir.blood ↗</a></div>

```blood sig
pub fn std.os.o_nofollow_for(is_linux: bool, arch: std.os.CpuArch) -> i32
```

`O_NOFOLLOW` for the given OS and CPU: Darwin `256` (`0x100`), Linux `x86_64` `131072`
(`0400000`), Linux `aarch64` `32768` (`0100000`).

<div class="ref-item" id="std-os-open_bytes"><a class="ref-name" href="#std-os-open_bytes">std.os.open_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/paths.blood#L18" target="_blank" rel="noopener" title="std.os.open_bytes on GitHub">std/os/fd/paths.blood ↗</a></div>

```blood sig
pub fn std.os.open_bytes(path: [u8], flags: i32, mode: u32) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

Opens raw OS-byte `path` (supporting arbitrary non-UTF-8 POSIX filenames) with `flags` and
permission bits `mode` (`O_CLOEXEC` forced), rejecting embedded NUL bytes with `EINVAL`.

<div class="ref-item" id="std-os-openat"><a class="ref-name" href="#std-os-openat">std.os.openat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L478" target="_blank" rel="noopener" title="std.os.openat on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub fn std.os.openat(dirfd: std.os.Fd, name: str, flags: i32, mode: u32) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

Opens `name` relative to the open directory descriptor `dirfd` (`openat(2)`), retrying `EINTR`
and setting `O_CLOEXEC` unconditionally to match `std.os.open`. Creates the file with
permission bits `mode` when `flags` includes `O_CREAT`.

<div class="ref-item" id="std-os-os_names"><a class="ref-name" href="#std-os-os_names">std.os.os_names</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L69" target="_blank" rel="noopener" title="std.os.os_names on GitHub">std/os.blood ↗</a></div>

```blood sig
pub fn std.os.os_names(os: std.os.Os) -> std.os.OsNames
```

The one target-specific filename and null-device mapping for `os`.

<div class="ref-item" id="std-os-peer_addr"><a class="ref-name" href="#std-os-peer_addr">std.os.peer_addr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L1692" target="_blank" rel="noopener" title="std.os.peer_addr on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.peer_addr(fd: std.os.Fd) -> u32 needs { std.os.Libc } fails { std.os.Errno }
```

The IPv4 peer address `fd` is connected to, in host byte order: `getpeername`'s `sin_addr`,
which a reverse proxy puts in `X-Forwarded-For`. Fails `EAFNOSUPPORT` if `getpeername` returns
a non-`AF_INET` address or fewer than `16` address bytes.

<div class="ref-item" id="std-os-poll_batch"><a class="ref-name" href="#std-os-poll_batch">std.os.poll_batch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L247" target="_blank" rel="noopener" title="std.os.poll_batch on GitHub">std/os.blood ↗</a></div>

```blood sig
pub fn std.os.poll_batch(fd: i32, events: i16) -> std.os.PollBatch
```

A batch whose first descriptor is `fd`, waiting for `events` (`std.os.POLLIN`,
`std.os.POLLOUT`): the one-descriptor wait, as `nfds` of 1.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let b = std.os.poll_batch(0, std.os.POLLIN)
let first = b.items[0]
std.sys.Stdio.write_out("fd ${first.fd}, events ${first.events}, revents ${first.revents}; unused slots hold fd ${b.items[1].fd}\n")?
```

<div class="ref-item" id="std-os-poll_batch_fd"><a class="ref-name" href="#std-os-poll_batch_fd">std.os.poll_batch_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L774" target="_blank" rel="noopener" title="std.os.poll_batch_fd on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub fn std.os.poll_batch_fd(fd: std.os.BorrowedFd, events: i16) -> std.os.PollBatch
```

Borrowed-descriptor counterpart of [`std.os.poll_batch`](std-os.html#std-os-poll_batch): a batch whose first entry watches
`fd` for `events` (`nfds = 1`). Must only be polled while `fd`'s owner stays open.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let fd = std.os.from_raw(4)
let b = std.os.poll_batch_fd(fd.borrow(), std.os.POLLOUT)
let _ = std.os.into_raw(move fd)
std.sys.Stdio.write_out("watching fd ${b.items[0].fd} for events ${b.items[0].events}\n")?
```

<div class="ref-item" id="std-os-port_of"><a class="ref-name" href="#std-os-port_of">std.os.port_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L1669" target="_blank" rel="noopener" title="std.os.port_of on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.port_of(fd: std.os.Fd) -> u16 needs { std.os.Libc } fails { std.os.Errno }
```

The port `fd` is bound to, as `getsockname` answers it: what a listener that took port `0`
(an ephemeral port, chosen by the kernel) reports so the process that wants to dial it can.
Returns `0` for an unbound `AF_INET` or `AF_INET6` socket, and fails `EAFNOSUPPORT` if
`getsockname` returns any other address family (such as `AF_UNIX`) or a truncated address.

<div class="ref-item" id="std-os-print"><a class="ref-name" href="#std-os-print">std.os.print</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L370" target="_blank" rel="noopener" title="std.os.print on GitHub">std/os.blood ↗</a></div>

```blood sig
pub fn std.os.print(s: str) needs { std.os.Libc } fails { std.os.Errno }
```

Writes all of `s` to standard output. `Libc` needs `ffi` in the package's manifest;
[`std.sys.Stdio.write_out`](std-sys.html#std-sys-Stdio-write_out) doesn't.

<div class="ref-item" id="std-os-raise_stack_limit"><a class="ref-name" href="#std-os-raise_stack_limit">std.os.raise_stack_limit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/limits.blood#L41" target="_blank" rel="noopener" title="std.os.raise_stack_limit on GitHub">std/os/fd/limits.blood ↗</a></div>

```blood sig
pub fn std.os.raise_stack_limit(want: u64) -> u64 needs { std.os.Libc }
```

Asks the kernel for a soft `RLIMIT_STACK` of `want` bytes and answers the soft limit in effect
afterwards (`0` where the platform has no stack rlimit, such as Windows). Linux lets a running
process grow its main-thread stack up to this limit — the kernel checks it when the stack
faults — so a program whose own recursion needs more than the usual 8 MiB can ask for it at
startup. Darwin fixes the main thread's stack when the process starts, so there it only
reports the limit.

<div class="ref-item" id="std-os-readlinkat"><a class="ref-name" href="#std-os-readlinkat">std.os.readlinkat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/paths.blood#L124" target="_blank" rel="noopener" title="std.os.readlinkat on GitHub">std/os/fd/paths.blood ↗</a></div>

```blood sig
pub fn std.os.readlinkat(dir: std.os.DirFd, name: str, mut buf: [u8]) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Reads the target of symbolic link `name` relative to `dir` (`readlinkat(2)`) into `buf`.
See [`std.os.BorrowedDirFd.readlinkat`](std-os.html#std-os-BorrowedDirFd-readlinkat).

<div class="ref-item" id="std-os-recv"><a class="ref-name" href="#std-os-recv">std.os.recv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L1037" target="_blank" rel="noopener" title="std.os.recv on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.recv(fd: std.os.Fd, mut buf: [u8]) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Reads once from socket `fd` into `buf`, retrying `EINTR`; `0` is clean EOF. Uses POSIX
`recv(2)` clamped to `std.os.IO_MAX` (falling back to `std.os.read` on `ENOTSOCK`),
`std.os.read` on WASM, and Winsock `recv` (clamped to `0x7FFF_FFFF`) on Windows.

<div class="ref-item" id="std-os-recv_from_into"><a class="ref-name" href="#std-os-recv_from_into">std.os.recv_from_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L1561" target="_blank" rel="noopener" title="std.os.recv_from_into on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.recv_from_into(fd: std.os.Fd, mut into: std.bytes.Bytes, max: u64) -> std.sys.DatagramInfo needs { std.os.Libc } fails { std.os.Errno }
```

Receives one IPv4 or IPv6 datagram from socket `fd` onto the end of `into`, accepting at most
`max` bytes. On POSIX receives up to `min(max + 1, 65528)` bytes straight into `into`'s spare
capacity (never zero-filled; see [`std.bytes.Bytes.recv_from_fd`](std-bytes.html#std-bytes-Bytes-recv_from_fd)) and publishes only the bytes
the kernel wrote, so any packet exceeding `max` fails `EMSGSIZE` without modifying `into`; on
Windows delegates to Winsock2 `recvfrom` (`WSAEMSGSIZE`). Decodes `AF_INET` (`>= 16` bytes)
and `AF_INET6` (`>= 28` bytes), failing `EAFNOSUPPORT` for any other family or truncated
address without modifying `into`. `len == 0` is a valid empty datagram, not EOF. Returns
`ENOSYS` on WASM.

<div class="ref-item" id="std-os-recv_from_slice"><a class="ref-name" href="#std-os-recv_from_slice">std.os.recv_from_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L1606" target="_blank" rel="noopener" title="std.os.recv_from_slice on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.recv_from_slice(fd: std.os.Fd, mut buf: [u8]) -> std.sys.DatagramInfo needs { std.os.Libc } fails { std.os.Errno }
```

Receives one IPv4 or IPv6 datagram from socket `fd` into `buf` (clamped to `std.os.IO_MAX`)
through `recvfrom`, retrying `EINTR`, and answers its sender and how many bytes the kernel
wrote (`0` is a valid empty datagram, not EOF). The kernel cuts a datagram longer than the
clamped slice to `min(buf.len, std.os.IO_MAX)`, so pass one byte more than the largest packet
you accept to detect it. Fails `EIO` if `recvfrom` claims more bytes than the clamped slice
holds, so a caller publishing `len` bytes never publishes one the kernel did not write. Fails
`EAFNOSUPPORT` if the kernel returns neither `AF_INET` (`>= 16` bytes) nor `AF_INET6`
(`>= 28` bytes). POSIX only: returns `ENOSYS` on Windows and WASM.

<div class="ref-item" id="std-os-remaining_ms"><a class="ref-name" href="#std-os-remaining_ms">std.os.remaining_ms</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L2017" target="_blank" rel="noopener" title="std.os.remaining_ms on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.remaining_ms(deadline: u64, now: u64) -> i32
```

How many whole milliseconds a `poll` may still wait until the monotonic instant `deadline` (a
`std.os.tcp_connect` deadline's clock reading) at `now`: rounded up, and `0` once the deadline
has passed, which is what makes a deadline hold across a signal that interrupts the wait again
and again.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// Deadline and now are monotonic nanoseconds.
std.sys.Stdio.write_out("${std.os.remaining_ms(5_000_000, 1_500_000)} ms left\n")?
std.sys.Stdio.write_out("${std.os.remaining_ms(5_000_000, 9_000_000)} ms left after the deadline\n")?
```

<div class="ref-item" id="std-os-rename_bytes"><a class="ref-name" href="#std-os-rename_bytes">std.os.rename_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/paths.blood#L93" target="_blank" rel="noopener" title="std.os.rename_bytes on GitHub">std/os/fd/paths.blood ↗</a></div>

```blood sig
pub fn std.os.rename_bytes(from: [u8], to: [u8]) needs { std.os.Libc } fails { std.os.Errno }
```

Atomically renames raw OS-byte `from` over `to`.

<div class="ref-item" id="std-os-rmdir_bytes"><a class="ref-name" href="#std-os-rmdir_bytes">std.os.rmdir_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/paths.blood#L62" target="_blank" rel="noopener" title="std.os.rmdir_bytes on GitHub">std/os/fd/paths.blood ↗</a></div>

```blood sig
pub fn std.os.rmdir_bytes(path: [u8]) needs { std.os.Libc } fails { std.os.Errno }
```

Removes empty directory at raw OS-byte `path`.

<div class="ref-item" id="std-os-send"><a class="ref-name" href="#std-os-send">std.os.send</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L976" target="_blank" rel="noopener" title="std.os.send on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.send(fd: std.os.Fd, bytes: [u8]) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Writes once to socket `fd` from `bytes` (clamped to `std.os.IO_MAX` / `0x7FFF_FFFF` on Windows),
retrying `EINTR` and passing `std.os.MSG_NOSIGNAL` on Linux so writing to a closed peer fails
`EPIPE` without raising `SIGPIPE` even when `SIGPIPE` is `SIG_DFL`.

<div class="ref-item" id="std-os-send_all"><a class="ref-name" href="#std-os-send_all">std.os.send_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L1084" target="_blank" rel="noopener" title="std.os.send_all on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.send_all(fd: std.os.Fd, bytes: [u8]) needs { std.os.Libc } fails { std.os.Errno }
```

Writes all of `bytes` to socket `fd` via `std.os.send` (`MSG_NOSIGNAL` on Linux; Darwin relies
on `SO_NOSIGPIPE` set by `stream_options`; Windows uses Winsock `send`), continuing short
writes and failing `EPIPE` on a zero-byte send. On a non-blocking socket it can send part of
`bytes` and then fail `EAGAIN` without saying how much went out, so use `std.os.send` there.

<div class="ref-item" id="std-os-send_more"><a class="ref-name" href="#std-os-send_more">std.os.send_more</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L982" target="_blank" rel="noopener" title="std.os.send_more on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.send_more(fd: std.os.Fd, bytes: [u8]) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Like [`std.os.send`](std-os.html#std-os-send), also passing [`std.os.MSG_MORE`](std-os.html#std-os-MSG_MORE) on Linux so the kernel can coalesce this
write with an immediately following `send` or `sendfile`.

<div class="ref-item" id="std-os-send_to"><a class="ref-name" href="#std-os-send_to">std.os.send_to</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L1518" target="_blank" rel="noopener" title="std.os.send_to on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.send_to(fd: std.os.Fd, addr: std.sys.SocketAddr, bytes: [u8]) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Sends `bytes` as one whole IPv4 or IPv6 datagram on socket `fd` to `addr`, retrying `EINTR`.
Zero-byte datagrams are valid and payloads are never split; lengths above `IO_MAX` fail
`EMSGSIZE`. Returns `ENOSYS` on WASM.

<div class="ref-item" id="std-os-send_vectored2"><a class="ref-name" href="#std-os-send_vectored2">std.os.send_vectored2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L1141" target="_blank" rel="noopener" title="std.os.send_vectored2 on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.send_vectored2(fd: std.os.BorrowedFd, a: [u8], b: [u8]) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Writes `a` then `b` to stream socket `fd` in one scatter-gather syscall, returning how many
bytes the kernel took (fewer than `a.len + b.len` when the socket buffer filled), retrying
`EINTR` and passing `std.os.MSG_NOSIGNAL` on Linux so a closed peer fails `EPIPE` without
raising `SIGPIPE`. Empty slices are skipped; both empty returns `0` without a syscall; each
call carries at most `std.os.IO_MAX` bytes total (clamped across `a` then `b`). Linux uses
`send(2)` for a single non-empty slice and `sendmsg(2)` for two, Darwin uses `writev(2)` on
`SO_NOSIGPIPE` sockets, Windows uses `WSASend`, and WASM fails `ENOSYS`.

<div class="ref-item" id="std-os-sendfile"><a class="ref-name" href="#std-os-sendfile">std.os.sendfile</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L1410" target="_blank" rel="noopener" title="std.os.sendfile on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.sendfile(sock: std.os.BorrowedFd, file: std.os.BorrowedFd, offset: u64, len: u64) -> u64 needs { std.os.Libc } fails { std.os.Errno }
```

Sends up to `len` bytes of regular file `file` starting at `offset` to stream socket `sock`,
returning how many bytes this call moved (fewer at end of file or when the socket buffer
fills), without moving either descriptor's own offset. `len == 0` returns `0` without a
syscall (unlike Darwin's `sendfile`, where a zero `len` means "to EOF"). Linux uses
`sendfile(2)` with an explicit `off_t`, `count` clamped to `MAX_RW_COUNT`, and a thread-local
`SIGPIPE` block plus pending-signal drain so a closed peer fails `EPIPE` under `SIG_DFL`
without changing process-wide handlers (skipping the pre-call `sigpending` when `SIGPIPE` was
unblocked, skipping the post-call drain on full/EOF/non-`EPIPE` results, and skipping unblock
when `SIGPIPE` was already blocked). Darwin uses kernel `sendfile(2)` in
`(in_fd, out_fd, offset, &len, NULL, 0)` order with no userspace copy and returns a positive
value-result `len` even when the call reports `EAGAIN`/`EINTR` (retrying only when nothing
was sent). Windows falls back to a bounded userspace `pread` + `send` copy of at most 32 KiB
per call; WASM fails `ENOSYS`. Offsets past `std.sys.MAX_FILE_LEN` fail `EINVAL`.

<div class="ref-item" id="std-os-set_nonblocking"><a class="ref-name" href="#std-os-set_nonblocking">std.os.set_nonblocking</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L2096" target="_blank" rel="noopener" title="std.os.set_nonblocking on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.set_nonblocking(fd: std.os.Fd) -> () needs { std.os.Libc } fails { std.os.Errno }
```

Makes reads, writes and accepts on `fd` fail `EAGAIN` instead of waiting (`O_NONBLOCK` / `FIONBIO`).

<div class="ref-item" id="std-os-set_option"><a class="ref-name" href="#std-os-set_option">std.os.set_option</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L2030" target="_blank" rel="noopener" title="std.os.set_option on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.set_option(fd: std.os.Fd, level: i32, name: i32, value: i32) needs { std.os.Libc } fails { std.os.Errno }
```

<div class="ref-item" id="std-os-settle"><a class="ref-name" href="#std-os-settle">std.os.settle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L123" target="_blank" rel="noopener" title="std.os.settle on GitHub">std/os.blood ↗</a></div>

```blood sig
pub fn std.os.settle<T>(move got: std.os.Attempt<T>) -> Option<T> fails { std.os.Errno }
```

One syscall attempt's answer as a loop step: `Some` with the value when it is done, `None` when
a signal interrupted it (`EINTR`, so the loop runs the attempt again), and any other `errno`
re-raised as the call's failure. Every interruptible call in `std.os` loops through here, so
each attempt ends with the same check:
`if std.os.settle(got)? is .Some(value) { break value } else { continue }`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let done = std.os.settle(std.os.Attempt<i64>.Done { value: 4 })?
let again = std.os.settle(std.os.Attempt<i64>.Again)?
let d: str = match done { .Some(v) => "Some($v)", .None => "None" }
let a: str = match again { .Some(v) => "Some($v)", .None => "None" }
std.sys.Stdio.write_out("done: $d, again: $a\n")?
let err = try { let _ = std.os.settle(std.os.Attempt<i64>.Err { code: std.os.EIO })?; "ok" } catch { e => e.name() }
std.sys.Stdio.write_out("error: $err\n")?
```

<div class="ref-item" id="std-os-shell_quote"><a class="ref-name" href="#std-os-shell_quote">std.os.shell_quote</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L671" target="_blank" rel="noopener" title="std.os.shell_quote on GitHub">std/os.blood ↗</a></div>

```blood sig
pub fn std.os.shell_quote(x: str) -> str
```

`x` quoted for `/bin/sh`: one single-quoted word with every `'` closed, escaped and
reopened, so no byte of `x` can end the word or trigger shell expansion.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.os.shell_quote("plain")}\n")?
std.sys.Stdio.write_out("${std.os.shell_quote("don't; ls *")}\n")?
std.sys.Stdio.write_out("${std.os.shell_quote("")}\n")?
```

<div class="ref-item" id="std-os-shutdown_write"><a class="ref-name" href="#std-os-shutdown_write">std.os.shutdown_write</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L1657" target="_blank" rel="noopener" title="std.os.shutdown_write on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.shutdown_write(fd: std.os.Fd) needs { std.os.Libc } fails { std.os.Errno }
```

Ends our side of stream socket fd: the peer reads every queued byte, then a clean EOF.

<div class="ref-item" id="std-os-sockaddr_decode"><a class="ref-name" href="#std-os-sockaddr_decode">std.os.sockaddr_decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L137" target="_blank" rel="noopener" title="std.os.sockaddr_decode on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.sockaddr_decode(peer: std.os.SockAddrIn, peer_len: u32) -> std.sys.SocketAddr fails { std.os.Errno }
```

Decodes an `AF_INET` or `AF_INET6` `struct sockaddr` for the current target OS.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let (sa, len) = std.os.sockaddr_encode(std.sys.SocketAddr.parse("192.168.1.9:5353")?)
std.sys.Stdio.write_out("${std.os.sockaddr_decode(sa, len)?}\n")?
let short = try { "${std.os.sockaddr_decode(sa, 4)?}" } catch { e => e.name() }
std.sys.Stdio.write_out("4 bytes: $short\n")?
```

<div class="ref-item" id="std-os-sockaddr_decode_for"><a class="ref-name" href="#std-os-sockaddr_decode_for">std.os.sockaddr_decode_for</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L114" target="_blank" rel="noopener" title="std.os.sockaddr_decode_for on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.sockaddr_decode_for(os: u8, peer: std.os.SockAddrIn, peer_len: u32) -> std.sys.SocketAddr fails { std.os.Errno }
```

Decodes an `AF_INET` (`>= 16` bytes) or `AF_INET6` (`>= 28` bytes) `struct sockaddr` packed
into `peer` for target OS `os`, failing `EAFNOSUPPORT` for any other family or short length.

<div class="ref-item" id="std-os-sockaddr_encode"><a class="ref-name" href="#std-os-sockaddr_encode">std.os.sockaddr_encode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L159" target="_blank" rel="noopener" title="std.os.sockaddr_encode on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.sockaddr_encode(addr: std.sys.SocketAddr) -> (std.os.SockAddrIn, u32)
```

Encodes `addr` into a `struct sockaddr_in` (`16` bytes) or `struct sockaddr_in6` (`28` bytes)
packed into [`std.os.SockAddrIn`](std-os.html#std-os-SockAddrIn) for the current target OS, returning `(storage, len)`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let (v4, n4) = std.os.sockaddr_encode(std.sys.SocketAddr.parse("127.0.0.1:80")?)
let (v6, n6) = std.os.sockaddr_encode(std.sys.SocketAddr.parse("[::1]:443")?)
std.sys.Stdio.write_out("$n4 bytes: ${std.os.sockaddr_decode(v4, n4)?}\n")?
std.sys.Stdio.write_out("$n6 bytes: ${std.os.sockaddr_decode(v6, n6)?}\n")?
```

<div class="ref-item" id="std-os-sockaddr_in"><a class="ref-name" href="#std-os-sockaddr_in">std.os.sockaddr_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L37" target="_blank" rel="noopener" title="std.os.sockaddr_in on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.sockaddr_in(port: u16, addr: u32) -> std.os.SockAddrIn
```

`struct sockaddr_in` for IPv4 `addr` and `port`, both already in network byte order.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let sa = std.os.sockaddr_in(std.os.htons(443), std.os.htonl(0x0a00_0001))
std.sys.Stdio.write_out("${std.os.sockaddr_decode(sa, 16)?}\n")?
```

<div class="ref-item" id="std-os-sockaddr_in_for"><a class="ref-name" href="#std-os-sockaddr_in_for">std.os.sockaddr_in_for</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L26" target="_blank" rel="noopener" title="std.os.sockaddr_in_for on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.sockaddr_in_for(os: u8, port: u16, addr: u32) -> std.os.SockAddrIn
```

`struct sockaddr_in` for target OS `os` (`0` Linux, `1` macOS, `2` Windows) with IPv4 `addr`
and `port` already in network byte order. Only Darwin carries a 1-byte `sin_len = 16` + 1-byte
`sin_family = 2`; Linux and Windows use a 2-byte little-endian `sin_family = 2` (`(2, 0)`).

<div class="ref-item" id="std-os-sockaddr_in6"><a class="ref-name" href="#std-os-sockaddr_in6">std.os.sockaddr_in6</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L78" target="_blank" rel="noopener" title="std.os.sockaddr_in6 on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.sockaddr_in6(port: u16, addr: [u8; 16], scope_id: u32) -> std.os.SockAddrIn
```

`struct sockaddr_in6` packed into the 128-byte [`std.os.SockAddrIn`](std-os.html#std-os-SockAddrIn) storage for the current
target OS. `port` and `addr` are in network byte order; `scope_id` is in host byte order.

<div class="ref-item" id="std-os-sockaddr_in6_decode_for"><a class="ref-name" href="#std-os-sockaddr_in6_decode_for">std.os.sockaddr_in6_decode_for</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L92" target="_blank" rel="noopener" title="std.os.sockaddr_in6_decode_for on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.sockaddr_in6_decode_for(os: u8, peer: std.os.SockAddrIn, peer_len: u32) -> std.sys.SocketAddr fails { std.os.Errno }
```

Decodes a `struct sockaddr_in6` packed into `peer` for target OS `os` (`0` Linux, `1` macOS,
`2` Windows), rejecting lengths below `28` or mismatched address families with `EAFNOSUPPORT`.

<div class="ref-item" id="std-os-sockaddr_in6_for"><a class="ref-name" href="#std-os-sockaddr_in6_for">std.os.sockaddr_in6_for</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L72" target="_blank" rel="noopener" title="std.os.sockaddr_in6_for on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.sockaddr_in6_for(os: u8, port: u16, addr: [u8; 16], scope_id: u32) -> std.os.SockAddrIn
```

`struct sockaddr_in6` packed into the 128-byte [`std.os.SockAddrIn`](std-os.html#std-os-SockAddrIn) storage for target OS
`os` (`0` Linux, `1` macOS, `2` Windows). `port` and `addr` (16 bytes) are in network byte
order; `scope_id` is in host byte order (little-endian on all supported targets); `sin6_flowinfo`
is `0`. Darwin stores `sin6_len = 28` and 1-byte `sin6_family = 30`; Linux and Windows store a
2-byte little-endian `sin6_family` (`10` and `23`).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let lo: [u8; 16] = [0u8, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1]
let linux = std.os.sockaddr_in6_for(0, std.os.htons(443), lo, 0)
let mac = std.os.sockaddr_in6_for(1, std.os.htons(443), lo, 0)
std.sys.Stdio.write_out("Linux: len byte ${linux.len}, family byte ${linux.family}\n")?
std.sys.Stdio.write_out("macOS: len byte ${mac.len}, family byte ${mac.family}\n")?
```

<div class="ref-item" id="std-os-socket_of"><a class="ref-name" href="#std-os-socket_of">std.os.socket_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L712" target="_blank" rel="noopener" title="std.os.socket_of on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.socket_of(ty: i32) -> i32 needs { std.os.Libc } fails { std.os.Errno }
```

<div class="ref-item" id="std-os-socket_of_v6"><a class="ref-name" href="#std-os-socket_of_v6">std.os.socket_of_v6</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L722" target="_blank" rel="noopener" title="std.os.socket_of_v6 on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.socket_of_v6(ty: i32) -> i32 needs { std.os.Libc } fails { std.os.Errno }
```

An IPv6 (`AF_INET6`) socket descriptor of `SOCK_*` type `ty`, non-inheritable
(`SOCK_CLOEXEC` / `FD_CLOEXEC` on POSIX, `WSA_FLAG_OVERLAPPED | WSA_FLAG_NO_HANDLE_INHERIT` on
Windows). Leaves the kernel's default `IPV6_V6ONLY` policy unchanged. Returns `ENOSYS` on WASM.

<div class="ref-item" id="std-os-socket_stream"><a class="ref-name" href="#std-os-socket_stream">std.os.socket_stream</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L684" target="_blank" rel="noopener" title="std.os.socket_stream on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.socket_stream() -> i32 needs { std.os.Libc } fails { std.os.Errno }
```

A stream socket descriptor, the first step of every dial and listen.

<div class="ref-item" id="std-os-stat_bytes"><a class="ref-name" href="#std-os-stat_bytes">std.os.stat_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/paths.blood#L24" target="_blank" rel="noopener" title="std.os.stat_bytes on GitHub">std/os/fd/paths.blood ↗</a></div>

```blood sig
pub fn std.os.stat_bytes(path: [u8]) -> std.sys.CStat needs { std.os.Libc } fails { std.os.Errno }
```

`stat`s raw OS-byte `path` (following symlinks).

<div class="ref-item" id="std-os-stream_options"><a class="ref-name" href="#std-os-stream_options">std.os.stream_options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L877" target="_blank" rel="noopener" title="std.os.stream_options on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.stream_options(fd: std.os.Fd) needs { std.os.Libc } fails { std.os.Errno }
```

A connected TCP socket's write side: `TCP_NODELAY`, and `SO_NOSIGPIPE` on Darwin only.
Linux callers suppress `SIGPIPE` per call via `std.os.send` / `std.os.send_all`
(`MSG_NOSIGNAL`) instead of altering the process-wide `SIGPIPE` disposition; Windows has no
`SIGPIPE`.

<div class="ref-item" id="std-os-symlink"><a class="ref-name" href="#std-os-symlink">std.os.symlink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/paths.blood#L150" target="_blank" rel="noopener" title="std.os.symlink on GitHub">std/os/fd/paths.blood ↗</a></div>

```blood sig
pub fn std.os.symlink(target: str, link: str) needs { std.os.Libc } fails { std.os.Errno }
```

Creates a symbolic link at `link` pointing to `target` (`symlinkat(AT_FDCWD, ...)`), matching
`symlink(2)` semantics without opening the parent directory. Rejects empty paths with `ENOENT`,
embedded NULs with `EINVAL`, retries `EINTR`, and fails `ENOSYS` on Windows and WASM.

<div class="ref-item" id="std-os-symlinkat"><a class="ref-name" href="#std-os-symlinkat">std.os.symlinkat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/paths.blood#L143" target="_blank" rel="noopener" title="std.os.symlinkat on GitHub">std/os/fd/paths.blood ↗</a></div>

```blood sig
pub fn std.os.symlinkat(target: str, dir: std.os.DirFd, name: str) needs { std.os.Libc } fails { std.os.Errno }
```

Creates a symbolic link `name` under `dir` pointing to `target` (`symlinkat(2)`).
See [`std.os.BorrowedDirFd.symlinkat`](std-os.html#std-os-BorrowedDirFd-symlinkat).

<div class="ref-item" id="std-os-target"><a class="ref-name" href="#std-os-target">std.os.target</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L26" target="_blank" rel="noopener" title="std.os.target on GitHub">std/os.blood ↗</a></div>

```blood sig
pub fn std.os.target() -> std.os.Os
```

Which OS this build targets as a typed `std.os.Os`. Lowered directly to `BirOp.TargetOs`
so `Emit`'s `prune_target_blocks` folds `match std.os.target()`, `std.os.target() is .Windows`,
and `std.os.target() == .Windows` before `@target(os = ...)` reachability checks.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let sep: str = match std.os.target() { .Windows => "\\", _ => "/" }
std.sys.Stdio.write_out("Windows build: ${std.os.target() is .Windows}, path separator: $sep\n")?
```

<div class="ref-item" id="std-os-target_os"><a class="ref-name" href="#std-os-target_os">std.os.target_os</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L32" target="_blank" rel="noopener" title="std.os.target_os on GitHub">std/os.blood ↗</a></div>

```blood sig
pub fn std.os.target_os() -> u8
```

Which OS this build targets as a raw tag: `0` Linux, `1` macOS, `2` Windows, `3` WASM.
Prefer `std.os.target()` for typed checks; lowered directly to `BirOp.TargetOs` so `Emit`'s
`prune_target_blocks` also folds `std.os.target_os() == 1u8` (and `!= 1u8`) before
`@target(os: ...)` reachability checks.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// 0 Linux, 1 macOS, 2 Windows, 3 Wasm.
let tag = std.os.target_os()
let same = match std.os.target() { .Linux => tag == 0u8, .MacOs => tag == 1u8, .Windows => tag == 2u8, .Wasm => tag == 3u8 }
std.sys.Stdio.write_out("agrees with target(): $same\n")?
```

<div class="ref-item" id="std-os-tcp_connect"><a class="ref-name" href="#std-os-tcp_connect">std.os.tcp_connect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L1798" target="_blank" rel="noopener" title="std.os.tcp_connect on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.tcp_connect(addr: u32, port: u16, timeout: Option<std.os.Timespec>) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

Dials IPv4 `addr` (host byte order) and `port` and returns a blocking stream socket with
`std.os.stream_options` set, the client half of `std.os.tcp_listen` and `std.os.accept`.

`timeout` `None` blocks in `connect` until the peer answers (completing via `poll` / `WSAPoll`
+ `SO_ERROR` on `EINTR`); `Some` puts the socket in non-blocking mode instead: `connect`
starts, `poll` / `WSAPoll` waits up to `timeout` for the descriptor to become writable, and the
kernel's verdict in `SO_ERROR` decides, descending on a success and failing `ETIMEDOUT` when
the wait passes with nothing ready. A refused dial fails `ECONNREFUSED` and an unreachable host
its own `EHOSTUNREACH` or `ENETUNREACH`; a signal caught during the wait resumes it with the
time that is left, so repeated signals cannot stretch the deadline, and one that has already
passed (a zero `timeout` among them) fails `ETIMEDOUT` without polling.

<div class="ref-item" id="std-os-tcp_connect_addr"><a class="ref-name" href="#std-os-tcp_connect_addr">std.os.tcp_connect_addr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L1805" target="_blank" rel="noopener" title="std.os.tcp_connect_addr on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.tcp_connect_addr(addr: std.sys.SocketAddr, timeout: Option<std.os.Timespec>) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

Dials IPv4 or IPv6 `addr` and returns a blocking stream socket with [`std.os.stream_options`](std-os.html#std-os-stream_options)
set, the client half of [`std.os.tcp_listen_with`](std-os.html#std-os-tcp_listen_with) and [`std.os.accept`](std-os.html#std-os-accept). `timeout` semantics
match [`std.os.tcp_connect`](std-os.html#std-os-tcp_connect). Returns `ENOSYS` on WASM.

<div class="ref-item" id="std-os-tcp_connect_finish"><a class="ref-name" href="#std-os-tcp_connect_finish">std.os.tcp_connect_finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L1779" target="_blank" rel="noopener" title="std.os.tcp_connect_finish on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.tcp_connect_finish(fd: std.os.Fd) -> () needs { std.os.Libc } fails { std.os.Errno }
```

Finishes an `InProgress` socket from [`std.os.tcp_connect_start`](std-os.html#std-os-tcp_connect_start) once writable: reads
`SO_ERROR` (failing with that errno if non-zero, or with the `getsockopt` errno itself) and
applies [`std.os.stream_options`](std-os.html#std-os-stream_options) (`TCP_NODELAY`, and `SO_NOSIGPIPE` on Darwin), preserving
non-blocking mode. Leaves `fd` open on failure so the caller can deregister and close it.

<div class="ref-item" id="std-os-tcp_connect_start"><a class="ref-name" href="#std-os-tcp_connect_start">std.os.tcp_connect_start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L1761" target="_blank" rel="noopener" title="std.os.tcp_connect_start on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.tcp_connect_start(addr: std.sys.SocketAddr) -> std.os.TcpConnectStart needs { std.os.Libc } fails { std.os.Errno }
```

Opens a non-blocking, close-on-exec IPv4 (`AF_INET`) or IPv6 (`AF_INET6`) TCP socket and starts
connecting to `addr`. Returns `Connected` (with [`std.os.stream_options`](std-os.html#std-os-stream_options) already set) if the
handshake finishes immediately, or `InProgress` if it is still pending (`EINPROGRESS` or `EINTR`
on POSIX; `WSAEWOULDBLOCK`, `WSAEINPROGRESS`, or `WSAEINTR` on Windows); complete an
`InProgress` socket with [`std.os.tcp_connect_finish`](std-os.html#std-os-tcp_connect_finish). Closes the socket before returning on
any error. Returns `ENOSYS` on WASM.

<div class="ref-item" id="std-os-tcp_listen"><a class="ref-name" href="#std-os-tcp_listen">std.os.tcp_listen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L856" target="_blank" rel="noopener" title="std.os.tcp_listen on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.tcp_listen(addr: u32, port: u16, backlog: i32) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

A listening TCP socket on IPv4 `addr` (host byte order; `0` is every interface) and
`port`: `socket`, `SO_REUSEADDR` (POSIX) / `SO_EXCLUSIVEADDRUSE` (Windows), `bind`, then
`listen` with `backlog`.

<div class="ref-item" id="std-os-tcp_listen_reuseport"><a class="ref-name" href="#std-os-tcp_listen_reuseport">std.os.tcp_listen_reuseport</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L866" target="_blank" rel="noopener" title="std.os.tcp_listen_reuseport on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.tcp_listen_reuseport(addr: u32, port: u16, backlog: i32) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

A listening TCP socket on IPv4 `addr:port` with both `SO_REUSEADDR` and `SO_REUSEPORT` enabled
so multiple reactor shards can accept concurrently on independent kernel queues. Fails
`ENOPROTOOPT` on Windows where `SO_REUSEPORT` is not supported.

<div class="ref-item" id="std-os-tcp_listen_with"><a class="ref-name" href="#std-os-tcp_listen_with">std.os.tcp_listen_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L825" target="_blank" rel="noopener" title="std.os.tcp_listen_with on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.tcp_listen_with(addr: std.sys.SocketAddr, options: std.sys.ListenOptions) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

Opens a listening IPv4 (`AF_INET`) or IPv6 (`AF_INET6`) TCP socket on `addr` under `options`.
Leaves the host kernel's default `IPV6_V6ONLY` policy unchanged when `options.v6_only` is
`None`, sets it before bind on IPv6 when `Some`, and fails `ENOTSUP` without opening a socket
when `v6_only` is `Some` for an IPv4 address. Fails `ENOPROTOOPT` on Windows when
`options.reuse_port` is `true` without opening a socket, and `ENOSYS` on WASM.

<div class="ref-item" id="std-os-timeout_ms"><a class="ref-name" href="#std-os-timeout_ms">std.os.timeout_ms</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L1998" target="_blank" rel="noopener" title="std.os.timeout_ms on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.os.timeout_ms(timeout: Option<std.os.Timespec>) -> i32
```

`timeout` in whole milliseconds rounded up (what `poll` and `epoll_wait` take): `-1` for none,
`0` for `sec < 0` or `sec == 0` with `nsec <= 0`, and `1` for positive sub-millisecond values
(`sec == 0`, `0 < nsec < 1_000_000`). For `sec >= 0`, `sec` is clamped to `2_000_000` and `nsec`
to `0..=999_999_999`; negative `sec` returns `0` instead of clamping so its `nsec` never waits.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("none: ${std.os.timeout_ms(Option.None)}\n")?
std.sys.Stdio.write_out("1 ns: ${std.os.timeout_ms(Option.Some(std.os.Timespec { sec: 0, nsec: 1 }))}\n")?
std.sys.Stdio.write_out("2.5 s: ${std.os.timeout_ms(Option.Some(std.os.Timespec { sec: 2, nsec: 500_000_000 }))}\n")?
std.sys.Stdio.write_out("-1 s: ${std.os.timeout_ms(Option.Some(std.os.Timespec { sec: -1, nsec: 0 }))}\n")?
```

<div class="ref-item" id="std-os-uname_arch"><a class="ref-name" href="#std-os-uname_arch">std.os.uname_arch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L341" target="_blank" rel="noopener" title="std.os.uname_arch on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub fn std.os.uname_arch() -> Option<std.os.CpuArch> needs { std.sys.Env }
```

The CPU POSIX `uname(2)` reports: one system call, no allocation.
Windows has no `uname(2)` (its stub traps; [`std.os.host_cpu`](std-os.html#std-os-host_cpu) queries `GetNativeSystemInfo`
on Windows via [`std.os.host_arch_raw`](std-os.html#std-os-host_arch_raw)), so a Windows host answers `None` here without calling
`uname(2)`: the `OS` environment decides, even on a Linux build, so a test can stand one in.

<div class="ref-item" id="std-os-unix_accept"><a class="ref-name" href="#std-os-unix_accept">std.os.unix_accept</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/unix.blood#L636" target="_blank" rel="noopener" title="std.os.unix_accept on GitHub">std/os/unix.blood ↗</a></div>

```blood sig
pub fn std.os.unix_accept(listener: std.os.Fd) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

Accepts the next connection on Unix-domain `listener`. The returned linear `Fd` is
non-inheritable (`accept4(..., SOCK_CLOEXEC)` atomically on Linux, `FD_CLOEXEC` on Darwin)
and `SO_NOSIGPIPE` on Darwin; the accepted descriptor closes if setup fails. Fails `ENOSYS`
on Windows/Wasm.

<div class="ref-item" id="std-os-unix_connect"><a class="ref-name" href="#std-os-unix_connect">std.os.unix_connect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/unix.blood#L556" target="_blank" rel="noopener" title="std.os.unix_connect on GitHub">std/os/unix.blood ↗</a></div>

```blood sig
pub fn std.os.unix_connect(path: str) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

Connects to the Unix-domain stream listener at `path`. Fails `EINVAL` for an empty or
NUL-containing path, `ENAMETOOLONG` past `std.os.UNIX_PATH_MAX`, `ENOENT`/`ECONNREFUSED` for
a missing or stale endpoint, and `ENOSYS` on Windows/Wasm. The returned linear `Fd` is
non-inheritable; the descriptor closes on failure.

<div class="ref-item" id="std-os-unix_connect_nonblocking"><a class="ref-name" href="#std-os-unix_connect_nonblocking">std.os.unix_connect_nonblocking</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/unix.blood#L571" target="_blank" rel="noopener" title="std.os.unix_connect_nonblocking on GitHub">std/os/unix.blood ↗</a></div>

```blood sig
pub fn std.os.unix_connect_nonblocking(path: str) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

Non-blocking variant of [`std.os.unix_connect`](std-os.html#std-os-unix_connect): sets `O_NONBLOCK` before calling `connect(2)`
so a listener with a full backlog fails immediately with `EAGAIN` (or `EINPROGRESS`) instead of
blocking, and closes the socket on any failure. To clear a stale socket file, try this first and
unlink the file only on `ECONNREFUSED`: `EAGAIN` and `EINPROGRESS` come from a live listener.

<div class="ref-item" id="std-os-unix_listen"><a class="ref-name" href="#std-os-unix_listen">std.os.unix_listen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/unix.blood#L420" target="_blank" rel="noopener" title="std.os.unix_listen on GitHub">std/os/unix.blood ↗</a></div>

```blood sig
pub fn std.os.unix_listen(path: str, backlog: i32) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

A listening Unix-domain stream socket bound to `path` with `backlog`. Fails `EINVAL` for an
empty or NUL-containing path, `ENAMETOOLONG` past `std.os.UNIX_PATH_MAX`, and `ENOSYS` on
Windows/Wasm. The returned linear `Fd` is non-inheritable; the descriptor closes on failure,
and `path` is never unlinked (existing entries fail `EADDRINUSE`). The caller unlinks `path`
when done.

<div class="ref-item" id="std-os-unix_listen_with_mode"><a class="ref-name" href="#std-os-unix_listen_with_mode">std.os.unix_listen_with_mode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/unix.blood#L460" target="_blank" rel="noopener" title="std.os.unix_listen_with_mode on GitHub">std/os/unix.blood ↗</a></div>

```blood sig
pub fn std.os.unix_listen_with_mode(path: str, backlog: i32, mode: u32) -> std.os.Fd needs { std.os.Libc } fails { std.os.Errno }
```

Like [`std.os.unix_listen`](std-os.html#std-os-unix_listen), but publishes the listening socket at `path` atomically with exact
POSIX permission bits `mode & 0o777`, independent of the process `umask` and without any
permissive window or path-re-resolution race on Linux or macOS.

The parent directory is pinned once with `O_PATH | O_DIRECTORY | O_CLOEXEC` (Linux) or
`O_SEARCH | O_DIRECTORY | O_CLOEXEC` (macOS) across staging, atomic publish, and cleanup. A
fresh `0o700` sibling staging directory (`.bsXXXXXXXX`) is created via `mkdirat`, opened
with `O_NOFOLLOW` and verified via `fstat` to be a real private directory owned by `geteuid()`,
and repaired to `0o700` if an extreme `umask` cleared owner `wx` bits. Inside it, `bind(2)`,
`fstatat(..., AT_SYMLINK_NOFOLLOW)` verification (`S_ISSOCK` owned by `geteuid()`),
`fchmodat(2)` (with `AT_SYMLINK_NOFOLLOW` on Darwin and pre-bind `fchmod(2)` on Linux), and
`listen(2)` all complete privately before an atomic non-clobbering publish
(`renameat2(dir_fd, "s", parent_fd, leaf, RENAME_NOREPLACE)` on Linux,
`renameatx_np(dir_fd, "s", parent_fd, leaf, RENAME_EXCL)` on macOS). Bits above `0o777` are
masked off. Existing entries (files, sockets, directories, or symlinks) fail `EADDRINUSE` and
are never overwritten, chmodded, or unlinked; `path` itself is never unlinked on any error path,
and the staging directory is removed via `unlinkat(parent_fd, stage_name, AT_REMOVEDIR)`. Fails
`ENAMETOOLONG` if `path` or its staging path exceeds `std.os.UNIX_PATH_MAX`, and `ENOSYS` on
Windows/Wasm.

<div class="ref-item" id="std-os-unix_pair"><a class="ref-name" href="#std-os-unix_pair">std.os.unix_pair</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/unix.blood#L620" target="_blank" rel="noopener" title="std.os.unix_pair on GitHub">std/os/unix.blood ↗</a></div>

```blood sig
pub fn std.os.unix_pair() -> (std.os.Fd, std.os.Fd) needs { std.os.Libc } fails { std.os.Errno }
```

An unnamed pair of connected `AF_UNIX` `SOCK_STREAM` descriptors (`socketpair(2)`), retrying
`EINTR`. Both linear `Fd` ends are non-inheritable (`SOCK_CLOEXEC` atomically on Linux;
`FD_CLOEXEC` plus `SO_NOSIGPIPE` on Darwin), and both close if setup fails. Fails `ENOSYS` on
Windows and Wasm.

<div class="ref-item" id="std-os-unix_pair_nonblocking"><a class="ref-name" href="#std-os-unix_pair_nonblocking">std.os.unix_pair_nonblocking</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/unix.blood#L628" target="_blank" rel="noopener" title="std.os.unix_pair_nonblocking on GitHub">std/os/unix.blood ↗</a></div>

```blood sig
pub fn std.os.unix_pair_nonblocking() -> (std.os.Fd, std.os.Fd) needs { std.os.Libc } fails { std.os.Errno }
```

Non-blocking variant of [`std.os.unix_pair`](std-os.html#std-os-unix_pair): sets non-blocking mode on both ends
(`SOCK_CLOEXEC | SOCK_NONBLOCK` atomically on Linux; `FD_CLOEXEC`, `SO_NOSIGPIPE` and
`O_NONBLOCK` on Darwin) so reads or writes with nothing ready fail `EAGAIN` instead of
waiting. Both ends close if setup fails. Fails `ENOSYS` on Windows and Wasm.

<div class="ref-item" id="std-os-unix_peer"><a class="ref-name" href="#std-os-unix_peer">std.os.unix_peer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/unix.blood#L644" target="_blank" rel="noopener" title="std.os.unix_peer on GitHub">std/os/unix.blood ↗</a></div>

```blood sig
pub fn std.os.unix_peer(fd: std.os.Fd) -> std.os.UnixPeer needs { std.os.Libc } fails { std.os.Errno }
```

The peer's PID, effective uid and gid on connected Unix-domain socket `fd`: an exact 12-byte
`getsockopt(SO_PEERCRED)` `ucred` on Linux and `getpeereid(2)` on Darwin (where `pid` is
`None`). Fails `ENOTCONN` for an unconnected or listening socket and `ENOSYS` on Windows/Wasm.

<div class="ref-item" id="std-os-unlink_bytes"><a class="ref-name" href="#std-os-unlink_bytes">std.os.unlink_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/paths.blood#L51" target="_blank" rel="noopener" title="std.os.unlink_bytes on GitHub">std/os/fd/paths.blood ↗</a></div>

```blood sig
pub fn std.os.unlink_bytes(path: [u8]) needs { std.os.Libc } fails { std.os.Errno }
```

Unlinks raw OS-byte `path` without following symlinks.

<div class="ref-item" id="std-os-unlink_bytes_quiet"><a class="ref-name" href="#std-os-unlink_bytes_quiet">std.os.unlink_bytes_quiet</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/paths.blood#L57" target="_blank" rel="noopener" title="std.os.unlink_bytes_quiet on GitHub">std/os/fd/paths.blood ↗</a></div>

```blood sig
pub fn std.os.unlink_bytes_quiet(path: [u8]) needs { std.os.Libc }
```

Unlinks raw OS-byte `path` on an error cleanup path, ignoring secondary errors.

<div class="ref-item" id="std-os-utimens"><a class="ref-name" href="#std-os-utimens">std.os.utimens</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/paths.blood#L195" target="_blank" rel="noopener" title="std.os.utimens on GitHub">std/os/fd/paths.blood ↗</a></div>

```blood sig
pub fn std.os.utimens(path: str, times: std.os.FileTimes, flags: i32) needs { std.os.Libc } fails { std.os.Errno }
```

Sets access and modification timestamps on `path` (`utimensat(AT_FDCWD, ...)`) without opening
a directory descriptor. Pass `0` to follow a trailing symbolic link or
`std.os.AT_SYMLINK_NOFOLLOW` to update the link itself. Rejects empty `path` with `ENOENT`,
embedded NULs with `EINVAL`, retries `EINTR`, and fails `ENOSYS` on Windows and WASM.

<div class="ref-item" id="std-os-utimensat"><a class="ref-name" href="#std-os-utimensat">std.os.utimensat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/paths.blood#L187" target="_blank" rel="noopener" title="std.os.utimensat on GitHub">std/os/fd/paths.blood ↗</a></div>

```blood sig
pub fn std.os.utimensat(dir: std.os.DirFd, name: str, times: std.os.FileTimes, flags: i32) needs { std.os.Libc } fails { std.os.Errno }
```

Sets access and modification timestamps on `name` relative to `dir` (`utimensat(2)`).
See [`std.os.BorrowedDirFd.utimensat`](std-os.html#std-os-BorrowedDirFd-utimensat).

<div class="ref-item" id="std-os-uts_arch"><a class="ref-name" href="#std-os-uts_arch">std.os.uts_arch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L205" target="_blank" rel="noopener" title="std.os.uts_arch on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub fn std.os.uts_arch(name: std.os.UtsName) -> Option<std.os.CpuArch>
```

The CPU `uname(2)` wrote into `name`: the `machine` field, at byte 260 on Linux (its fourth
of six 65-byte fields) and byte 1024 on Darwin (its fifth of five 256-byte ones), compared
where the kernel left it, so the answer builds no `str` and allocates nothing.

<div class="ref-item" id="std-os-validate_single_leaf_bytes_in"><a class="ref-name" href="#std-os-validate_single_leaf_bytes_in">std.os.validate_single_leaf_bytes_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dirent.blood#L225" target="_blank" rel="noopener" title="std.os.validate_single_leaf_bytes_in on GitHub">std/os/fd/dirent.blood ↗</a></div>

```blood sig
pub fn std.os.validate_single_leaf_bytes_in(is_windows: bool, leaf: [u8]) fails { std.os.Errno }
```

Whether `leaf` is exactly one path component under `is_windows`'s rules, failing `EINVAL`
when it is not: empty, `.`, `..` and a NUL are never a leaf, and neither is a separator
(`/` always; `\` on Windows) nor a Windows drive colon — so `..\victim`, `sub\leaf`,
`C:\victim`, `C:foo` and `\\server\share` can never reach a descriptor-relative call. A
POSIX name may hold a backslash and a colon, and both stay legal there.

The rule arrives as `is_windows: bool` instead of being read here because `std.os` sits below
`std.path`: `validate_single_leaf_bytes` states this build's flavour once, and a caller above
both layers (a `*at` helper over a foreign filesystem) states its own.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
for leaf in ["notes.txt", "..", "a/b", "C:x"] {
    let posix = try { std.os.validate_single_leaf_bytes_in(false, leaf)?; "ok" } catch { e => e.name() }
    let win = try { std.os.validate_single_leaf_bytes_in(true, leaf)?; "ok" } catch { e => e.name() }
    std.sys.Stdio.write_out("$leaf: POSIX $posix, Windows $win\n")?
}
```

<div class="ref-item" id="std-os-windows"><a class="ref-name" href="#std-os-windows">std.os.windows</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L56" target="_blank" rel="noopener" title="std.os.windows on GitHub">std/os.blood ↗</a></div>

```blood sig
pub fn std.os.windows() -> bool
```

Whether this build targets Windows (`std.os.target() is .Windows`). Callers guarding
`@target(os: "windows")` foreign ops should branch directly on `std.os.target() is .Windows`
(or `== .Windows`, `!= .Windows`, or `match std.os.target()`) so `prune_target_blocks` cuts
the dead branch before LLVM inlining.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("Windows build: ${std.os.windows()}\n")?
```

<div class="ref-item" id="std-os-with_win32_handle"><a class="ref-name" href="#std-os-with_win32_handle">std.os.with_win32_handle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/win_fd_table.blood#L1039" target="_blank" rel="noopener" title="std.os.with_win32_handle on GitHub">std/os/win_fd_table.blood ↗</a></div>

```blood sig
pub fn std.os.with_win32_handle<R>(fd: std.os.BorrowedFd, body: |u64| -> R fails E) -> Option<R> fails E
```

Pins `fd` and passes its Win32 kernel `HANDLE` (`File`, `Pipe`, or `Dir`) to `body`, ensuring
the handle stays alive and cannot be closed or recycled while `body` runs. Returns `None` for
`Socket`, `Null`, closed, or invalid descriptors.

<div class="ref-item" id="std-os-with_win32_socket"><a class="ref-name" href="#std-os-with_win32_socket">std.os.with_win32_socket</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/win_fd_table.blood#L1061" target="_blank" rel="noopener" title="std.os.with_win32_socket on GitHub">std/os/win_fd_table.blood ↗</a></div>

```blood sig
pub fn std.os.with_win32_socket<R>(fd: std.os.BorrowedFd, body: |u64| -> R fails E) -> Option<R> fails E
```

Pins `fd` and passes its Winsock `SOCKET` (`Socket` slot) to `body`, ensuring the socket stays
alive and cannot be closed or recycled while `body` runs. Returns `None` otherwise.

<div class="ref-item" id="std-os-write_stderr"><a class="ref-name" href="#std-os-write_stderr">std.os.write_stderr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L110" target="_blank" rel="noopener" title="std.os.write_stderr on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub fn std.os.write_stderr(bytes: [u8]) needs { std.os.Libc }
```

Writes `bytes` to stderr (`fd 2`) via thread-safe `FdAtSys.write` on POSIX,
ignoring secondary errors. Windows consoles use `WriteConsoleW` for valid UTF-8.

<div class="ref-item" id="std-os-zero_statx"><a class="ref-name" href="#std-os-zero_statx">std.os.zero_statx</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/statx.blood#L45" target="_blank" rel="noopener" title="std.os.zero_statx on GitHub">std/os/fd/statx.blood ↗</a></div>

```blood sig
pub fn std.os.zero_statx() -> std.os.StatxBuf
```

Zero-initialized `StatxBuf` for reuse across `DirFd.statx_in` / `DirFd.statx_self` calls.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let stx = std.os.zero_statx()
std.sys.Stdio.write_out("size ${stx.size}, mode ${stx.mode}, mask ${stx.mask}\n")?
```

<div class="ref-item" id="std-rt-net_wait_slice_ns"><a class="ref-name" href="#std-rt-net_wait_slice_ns">std.rt.net_wait_slice_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L373" target="_blank" rel="noopener" title="std.rt.net_wait_slice_ns on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub fn std.rt.net_wait_slice_ns(began_ns: u64, pool_ns: u64) -> u64 fails { std.os.Errno }
```

Step-uncounted body of `std.net_wait_slice_ns` for `std.rt` callers waiting on a live
overlapped operation (avoids counted `std.num` callees).

<div class="ref-item" id="std-rt-wfd_alloc_raw"><a class="ref-name" href="#std-rt-wfd_alloc_raw">std.rt.wfd_alloc_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/win_fd_table.blood#L372" target="_blank" rel="noopener" title="std.rt.wfd_alloc_raw on GitHub">std/os/win_fd_table.blood ↗</a></div>

```blood sig
pub fn std.rt.wfd_alloc_raw(kind_tag: u64, handle: u64, flags: u32) -> i32 fails { std.os.Errno }
```

<div class="ref-item" id="std-rt-wfd_aux_cas_raw"><a class="ref-name" href="#std-rt-wfd_aux_cas_raw">std.rt.wfd_aux_cas_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/win_fd_table.blood#L620" target="_blank" rel="noopener" title="std.rt.wfd_aux_cas_raw on GitHub">std/os/win_fd_table.blood ↗</a></div>

```blood sig
pub fn std.rt.wfd_aux_cas_raw(slot_addr: u64, aux_handle: u64) -> (u64, bool)
```

Publishes `aux_handle` into `WinFdSlot.aux_reserved` (`0 -> aux_handle`, `AcqRel`/`Acquire`).
Returns `(current_value, won)`. Caller MUST hold a live `WinFdPin` on `slot_addr`.

<div class="ref-item" id="std-rt-wfd_aux_load_raw"><a class="ref-name" href="#std-rt-wfd_aux_load_raw">std.rt.wfd_aux_load_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/win_fd_table.blood#L612" target="_blank" rel="noopener" title="std.rt.wfd_aux_load_raw on GitHub">std/os/win_fd_table.blood ↗</a></div>

```blood sig
pub fn std.rt.wfd_aux_load_raw(slot_addr: u64) -> u64
```

Loads `WinFdSlot.aux_reserved` (`slot_addr + 16`) with `Acquire` ordering. Caller MUST hold a
live `WinFdPin` on `slot_addr`.

<div class="ref-item" id="std-rt-wfd_close_raw"><a class="ref-name" href="#std-rt-wfd_close_raw">std.rt.wfd_close_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/win_fd_table.blood#L441" target="_blank" rel="noopener" title="std.rt.wfd_close_raw on GitHub">std/os/win_fd_table.blood ↗</a></div>

```blood sig
pub fn std.rt.wfd_close_raw(raw: i32) fails { std.os.Errno }
```

<div class="ref-item" id="std-rt-wfd_flock_begin_raw"><a class="ref-name" href="#std-rt-wfd_flock_begin_raw">std.rt.wfd_flock_begin_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/win_fd_table.blood#L692" target="_blank" rel="noopener" title="std.rt.wfd_flock_begin_raw on GitHub">std/os/win_fd_table.blood ↗</a></div>

```blood sig
pub fn std.rt.wfd_flock_begin_raw(slot_addr: u64, wait: WinFlockWait, want: Option<WinFlockState>) -> WinFlockEntry
```

Enters the per-slot whole-file lock transition gate at `slot_addr + 28`, or returns
`AlreadyHeld` without acquiring the gate when the slot is idle and already holds `want`.
Caller MUST hold a live `WinFdPin` on `slot_addr` across the entire wait and until after
`wfd_flock_end_raw`. The transition gate is local to this slot; unrelated slots do not share
it. Contended waits yield any `PoolTasks` runnable token and slice via `park_point`.

<div class="ref-item" id="std-rt-wfd_flock_end_raw"><a class="ref-name" href="#std-rt-wfd_flock_end_raw">std.rt.wfd_flock_end_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/win_fd_table.blood#L730" target="_blank" rel="noopener" title="std.rt.wfd_flock_end_raw on GitHub">std/os/win_fd_table.blood ↗</a></div>

```blood sig
pub fn std.rt.wfd_flock_end_raw(slot_addr: u64, next: WinFlockState)
```

Publishes `next` as the slot's held whole-file lock mode, releases the transition gate, and
wakes any parked waiters on `slot_addr + 28`. Caller MUST hold the gate from
`wfd_flock_begin_raw` and keep its `WinFdPin` live until after this call returns.

<div class="ref-item" id="std-rt-wfd_open_count"><a class="ref-name" href="#std-rt-wfd_open_count">std.rt.wfd_open_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/win_fd_table.blood#L558" target="_blank" rel="noopener" title="std.rt.wfd_open_count on GitHub">std/os/win_fd_table.blood ↗</a></div>

```blood sig
pub fn std.rt.wfd_open_count() -> u64
```

Counts every currently live or closing (not yet finalized) slot in the Windows descriptor
table. Used by descriptor-leak checks; runs in `namespace std.rt` without OS syscalls.

<div class="ref-item" id="std-rt-wfd_pin_raw"><a class="ref-name" href="#std-rt-wfd_pin_raw">std.rt.wfd_pin_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/win_fd_table.blood#L391" target="_blank" rel="noopener" title="std.rt.wfd_pin_raw on GitHub">std/os/win_fd_table.blood ↗</a></div>

```blood sig
pub fn std.rt.wfd_pin_raw(raw: i32) -> (u64, u64, u64, u32, u64) fails { std.os.Errno }
```

Pins slot `raw`, returning `(slot_addr, fd_idx, kind_tag, flags, handle)`.

<div class="ref-item" id="std-rt-wfd_set_flags_raw"><a class="ref-name" href="#std-rt-wfd_set_flags_raw">std.rt.wfd_set_flags_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/win_fd_table.blood#L517" target="_blank" rel="noopener" title="std.rt.wfd_set_flags_raw on GitHub">std/os/win_fd_table.blood ↗</a></div>

```blood sig
pub fn std.rt.wfd_set_flags_raw(raw: i32, flags: u32) fails { std.os.Errno }
```

<div class="ref-item" id="std-rt-wfd_slot_gen_raw"><a class="ref-name" href="#std-rt-wfd_slot_gen_raw">std.rt.wfd_slot_gen_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/win_fd_table.blood#L522" target="_blank" rel="noopener" title="std.rt.wfd_slot_gen_raw on GitHub">std/os/win_fd_table.blood ↗</a></div>

```blood sig
pub fn std.rt.wfd_slot_gen_raw(raw: i32) -> u32
```

<div class="ref-item" id="std-rt-wfd_slot_matches_socket_gen"><a class="ref-name" href="#std-rt-wfd_slot_matches_socket_gen">std.rt.wfd_slot_matches_socket_gen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/win_fd_table.blood#L539" target="_blank" rel="noopener" title="std.rt.wfd_slot_matches_socket_gen on GitHub">std/os/win_fd_table.blood ↗</a></div>

```blood sig
pub fn std.rt.wfd_slot_matches_socket_gen(raw: i32, expected_gen: u32) -> bool
```

Returns `true` iff descriptor `raw` is currently an open (non-closing) `WinFdKind.Socket`
slot whose generation equals `expected_gen`. Used by `Poll.Live` around `WSAPoll` to prevent
stale-`SOCKET` ABA after a registered descriptor is closed without deregistering.

<div class="ref-item" id="std-rt-wfd_unpin_raw"><a class="ref-name" href="#std-rt-wfd_unpin_raw">std.rt.wfd_unpin_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/win_fd_table.blood#L430" target="_blank" rel="noopener" title="std.rt.wfd_unpin_raw on GitHub">std/os/win_fd_table.blood ↗</a></div>

```blood sig
pub fn std.rt.wfd_unpin_raw(slot_addr: u64, fd_idx: u64)
```

<div class="ref-item" id="std-rt-wfd_update_flags_raw"><a class="ref-name" href="#std-rt-wfd_update_flags_raw">std.rt.wfd_update_flags_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/win_fd_table.blood#L481" target="_blank" rel="noopener" title="std.rt.wfd_update_flags_raw on GitHub">std/os/win_fd_table.blood ↗</a></div>

```blood sig
pub fn std.rt.wfd_update_flags_raw(raw: i32, set_mask: u32, clear_mask: u32) fails { std.os.Errno }
```

Atomically clears `clear_mask` and sets `set_mask` within the `WIN_FD_FLAG_*` bits of open
descriptor `raw` in a single CAS loop on `WinFdSlot.state`, preserving unrelated flag bits.

<div class="ref-item" id="std-rt-win_fd_is_cloexec"><a class="ref-name" href="#std-rt-win_fd_is_cloexec">std.rt.win_fd_is_cloexec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/win_fd_table.blood#L586" target="_blank" rel="noopener" title="std.rt.win_fd_is_cloexec on GitHub">std/os/win_fd_table.blood ↗</a></div>

```blood sig
pub fn std.rt.win_fd_is_cloexec(raw: i32) -> bool fails { std.os.Errno }
```

Checks whether Windows descriptor `raw` has `HANDLE_FLAG_INHERIT` cleared (i.e. close-on-exec)
via `GetHandleInformation`. Fails `EBADF` if `raw` is not a live kernel handle slot.

<div class="ref-item" id="std-rt-win_nt_resolve"><a class="ref-name" href="#std-rt-win_nt_resolve">std.rt.win_nt_resolve</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/win_fd_table.blood#L795" target="_blank" rel="noopener" title="std.rt.win_nt_resolve on GitHub">std/os/win_fd_table.blood ↗</a></div>

```blood sig
pub fn std.rt.win_nt_resolve() -> (u64, u64)
```

Lazily resolves and caches `NtCreateFile`, `NtSetInformationFile`, `NtQueryInformationFile`,
and `RtlNtStatusToDosError` from `ntdll.dll` in `RtRoot[ROOT_WIN_NT_*]` using
`GetModuleHandleA` + `GetProcAddress` (zero extra `.lib` link dependency). Returns
`(nt_create_file_fp, rtl_ntstatus_to_dos_error_fp)`.

<div class="ref-item" id="std-rt-win_nt_set_info_resolve"><a class="ref-name" href="#std-rt-win_nt_set_info_resolve">std.rt.win_nt_set_info_resolve</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/win_fd_table.blood#L864" target="_blank" rel="noopener" title="std.rt.win_nt_set_info_resolve on GitHub">std/os/win_fd_table.blood ↗</a></div>

```blood sig
pub fn std.rt.win_nt_set_info_resolve() -> (u64, u64)
```

Returns the cached `(nt_set_information_file_fp, rtl_ntstatus_to_dos_error_fp)` `ntdll.dll`
entry points initialized once by `std.rt.win_nt_resolve`.


## Constants

<div class="ref-item" id="std-os-AF_INET"><a class="ref-name" href="#std-os-AF_INET">std.os.AF_INET</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L209" target="_blank" rel="noopener" title="std.os.AF_INET on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.AF_INET: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("AF_INET = ${std.os.AF_INET} (IPv4)\n")?
```

<div class="ref-item" id="std-os-AF_INET6"><a class="ref-name" href="#std-os-AF_INET6">std.os.AF_INET6</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L210" target="_blank" rel="noopener" title="std.os.AF_INET6 on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.AF_INET6: i32
```

<div class="ref-item" id="std-os-AF_UNIX"><a class="ref-name" href="#std-os-AF_UNIX">std.os.AF_UNIX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/unix.blood#L13" target="_blank" rel="noopener" title="std.os.AF_UNIX on GitHub">std/os/unix.blood ↗</a></div>

```blood sig
pub const std.os.AF_UNIX: i32
```

`AF_UNIX` on macOS and Linux (`1`), matching `std.os.AF_INET`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("AF_UNIX = ${std.os.AF_UNIX}, AF_INET = ${std.os.AF_INET}\n")?
```

<div class="ref-item" id="std-os-AF_UNSPEC"><a class="ref-name" href="#std-os-AF_UNSPEC">std.os.AF_UNSPEC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L208" target="_blank" rel="noopener" title="std.os.AF_UNSPEC on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.AF_UNSPEC: i32
```

Socket constants (`<sys/socket.h>`, `<netinet/in.h>`, `<netinet/tcp.h>`, `<sys/ioctl.h>`,
`<poll.h>`, `<winsock2.h>`): one value where all platforms agree, else selected per target OS.

<div class="ref-item" id="std-os-AT_EACCESS"><a class="ref-name" href="#std-os-AT_EACCESS">std.os.AT_EACCESS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L74" target="_blank" rel="noopener" title="std.os.AT_EACCESS on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub const std.os.AT_EACCESS: i32
```

`AT_EACCESS` for `faccessat(2)`: test the effective user/group IDs, as `fd` does via
`faccess`. `0x200` (Linux) or `0x0010` (Darwin).

<div class="ref-item" id="std-os-AT_EMPTY_PATH"><a class="ref-name" href="#std-os-AT_EMPTY_PATH">std.os.AT_EMPTY_PATH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L80" target="_blank" rel="noopener" title="std.os.AT_EMPTY_PATH on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub const std.os.AT_EMPTY_PATH: i32
```

`AT_EMPTY_PATH` for Linux `statx(2)` (`0x1000`; `0` on Darwin).

<div class="ref-item" id="std-os-AT_FDCWD"><a class="ref-name" href="#std-os-AT_FDCWD">std.os.AT_FDCWD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L63" target="_blank" rel="noopener" title="std.os.AT_FDCWD on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub const std.os.AT_FDCWD: i32
```

`AT_FDCWD` for `*at(2)`: `-100` (Linux) or `-2` (Darwin).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// -100 on Linux, -2 on macOS: never a real descriptor, so always negative.
std.sys.Stdio.write_out("AT_FDCWD is negative: ${std.os.AT_FDCWD < 0}\n")?
```

<div class="ref-item" id="std-os-AT_REALDEV"><a class="ref-name" href="#std-os-AT_REALDEV">std.os.AT_REALDEV</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L78" target="_blank" rel="noopener" title="std.os.AT_REALDEV on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub const std.os.AT_REALDEV: i32
```

`AT_REALDEV` for Darwin `fstatat(2)` (`0x0200`; `0` on Linux).

<div class="ref-item" id="std-os-AT_REMOVEDIR"><a class="ref-name" href="#std-os-AT_REMOVEDIR">std.os.AT_REMOVEDIR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L65" target="_blank" rel="noopener" title="std.os.AT_REMOVEDIR on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub const std.os.AT_REMOVEDIR: i32
```

`AT_REMOVEDIR` for `unlinkat(2)`: `0x200` (Linux) or `0x0080` (Darwin).

<div class="ref-item" id="std-os-AT_STATX_DONT_SYNC"><a class="ref-name" href="#std-os-AT_STATX_DONT_SYNC">std.os.AT_STATX_DONT_SYNC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L82" target="_blank" rel="noopener" title="std.os.AT_STATX_DONT_SYNC on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub const std.os.AT_STATX_DONT_SYNC: i32
```

`AT_STATX_DONT_SYNC` for Linux `statx(2)` (`0x4000`; `0` on Darwin).

<div class="ref-item" id="std-os-AT_SYMLINK_NOFOLLOW"><a class="ref-name" href="#std-os-AT_SYMLINK_NOFOLLOW">std.os.AT_SYMLINK_NOFOLLOW</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L67" target="_blank" rel="noopener" title="std.os.AT_SYMLINK_NOFOLLOW on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub const std.os.AT_SYMLINK_NOFOLLOW: i32
```

`AT_SYMLINK_NOFOLLOW` for `fstatat(2)` / `statx(2)`: `0x100` (Linux) or `0x0020` (Darwin).

<div class="ref-item" id="std-os-CLOCK_MONOTONIC"><a class="ref-name" href="#std-os-CLOCK_MONOTONIC">std.os.CLOCK_MONOTONIC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L472" target="_blank" rel="noopener" title="std.os.CLOCK_MONOTONIC on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.CLOCK_MONOTONIC: i32
```

<time.h>'s `CLOCK_MONOTONIC`: 1 on Linux, 6 on Darwin.

<div class="ref-item" id="std-os-CLOCK_UPTIME_RAW"><a class="ref-name" href="#std-os-CLOCK_UPTIME_RAW">std.os.CLOCK_UPTIME_RAW</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L475" target="_blank" rel="noopener" title="std.os.CLOCK_UPTIME_RAW on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.CLOCK_UPTIME_RAW: i32
```

Darwin `<time.h>`'s `CLOCK_UPTIME_RAW` (8): matches `mach_absolute_time()` (~41 ns ticks on
Apple Silicon) and pauses while the system is asleep, matching Linux `CLOCK_MONOTONIC`.

<div class="ref-item" id="std-os-DLL_PREFIX"><a class="ref-name" href="#std-os-DLL_PREFIX">std.os.DLL_PREFIX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L93" target="_blank" rel="noopener" title="std.os.DLL_PREFIX on GitHub">std/os.blood ↗</a></div>

```blood sig
pub const std.os.DLL_PREFIX: str
```

Dynamic library filename prefix for the target OS (`""` on Windows, `"lib"` elsewhere).

<div class="ref-item" id="std-os-DLL_SUFFIX"><a class="ref-name" href="#std-os-DLL_SUFFIX">std.os.DLL_SUFFIX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L97" target="_blank" rel="noopener" title="std.os.DLL_SUFFIX on GitHub">std/os.blood ↗</a></div>

```blood sig
pub const std.os.DLL_SUFFIX: str
```

Dynamic library filename suffix for the target OS (`".dll"` on Windows, `".dylib"` on macOS,
`".so"` elsewhere).

<div class="ref-item" id="std-os-EACCES"><a class="ref-name" href="#std-os-EACCES">std.os.EACCES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L96" target="_blank" rel="noopener" title="std.os.EACCES on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.EACCES: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let e = std.os.Errno { code: std.os.EACCES }
std.sys.Stdio.write_out("${e.name()} = ${std.os.EACCES}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-EADDRINUSE"><a class="ref-name" href="#std-os-EADDRINUSE">std.os.EADDRINUSE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L109" target="_blank" rel="noopener" title="std.os.EADDRINUSE on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.EADDRINUSE: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// 98 on Linux, 48 on macOS and wasm: compare with the constant, never a literal.
let e = std.os.Errno { code: std.os.EADDRINUSE }
std.sys.Stdio.write_out("${e.name()}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-EADDRNOTAVAIL"><a class="ref-name" href="#std-os-EADDRNOTAVAIL">std.os.EADDRNOTAVAIL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L127" target="_blank" rel="noopener" title="std.os.EADDRNOTAVAIL on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.EADDRNOTAVAIL: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// 99 on Linux, 49 on macOS and wasm. The message reads
// "Cannot assign requested address" on Linux and "Can't assign requested address" elsewhere.
let failed = std.os.Attempt<u64>.Err { code: std.os.EADDRNOTAVAIL }
let got = try { let _ = std.os.settle(failed)?; "ok" } catch {
    e => if e.code == std.os.EADDRNOTAVAIL { "caught ${e.name()}" } else { "other error" }
}
std.sys.Stdio.write_out("$got\n")?
```

<div class="ref-item" id="std-os-EAFNOSUPPORT"><a class="ref-name" href="#std-os-EAFNOSUPPORT">std.os.EAFNOSUPPORT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L126" target="_blank" rel="noopener" title="std.os.EAFNOSUPPORT on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.EAFNOSUPPORT: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// 97 on Linux, 47 on macOS and wasm. The message also differs slightly.
let sa = std.os.sockaddr_in(std.os.htons(80), 0)
// 8 bytes is too short for any address family.
let got = try { "${std.os.sockaddr_decode(sa, 8)?}" } catch { e => e.name() }
std.sys.Stdio.write_out("$got\n")?
```

<div class="ref-item" id="std-os-EAGAIN"><a class="ref-name" href="#std-os-EAGAIN">std.os.EAGAIN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L94" target="_blank" rel="noopener" title="std.os.EAGAIN on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.EAGAIN: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// 11 on Linux, 35 on macOS and wasm: compare with the constant, never a literal.
let e = std.os.Errno { code: std.os.EAGAIN }
std.sys.Stdio.write_out("${e.name()}: ${e.message()}\n")?
let again = e.code == std.os.EAGAIN
std.sys.Stdio.write_out("try again later: $again\n")?
```

<div class="ref-item" id="std-os-EALREADY"><a class="ref-name" href="#std-os-EALREADY">std.os.EALREADY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L132" target="_blank" rel="noopener" title="std.os.EALREADY on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.EALREADY: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// 114 on Linux, 37 on macOS and wasm: compare with the constant, never a literal.
let e = std.os.Errno { code: std.os.EALREADY }
std.sys.Stdio.write_out("${e.name()}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-EBADF"><a class="ref-name" href="#std-os-EBADF">std.os.EBADF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L92" target="_blank" rel="noopener" title="std.os.EBADF on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.EBADF: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let e = std.os.Errno { code: std.os.EBADF }
std.sys.Stdio.write_out("${e.name()} = ${std.os.EBADF}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-EBUSY"><a class="ref-name" href="#std-os-EBUSY">std.os.EBUSY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L97" target="_blank" rel="noopener" title="std.os.EBUSY on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.EBUSY: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let e = std.os.Errno { code: std.os.EBUSY }
// The message is "Device or resource busy" on Linux and "Resource busy" elsewhere.
std.sys.Stdio.write_out("${e.name()} = ${std.os.EBUSY}\n")?
```

<div class="ref-item" id="std-os-ECANCELED"><a class="ref-name" href="#std-os-ECANCELED">std.os.ECANCELED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L137" target="_blank" rel="noopener" title="std.os.ECANCELED on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.ECANCELED: i32
```

<div class="ref-item" id="std-os-ECHILD"><a class="ref-name" href="#std-os-ECHILD">std.os.ECHILD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L93" target="_blank" rel="noopener" title="std.os.ECHILD on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.ECHILD: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let e = std.os.Errno { code: std.os.ECHILD }
std.sys.Stdio.write_out("${e.name()} = ${std.os.ECHILD}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-ECONNABORTED"><a class="ref-name" href="#std-os-ECONNABORTED">std.os.ECONNABORTED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L110" target="_blank" rel="noopener" title="std.os.ECONNABORTED on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.ECONNABORTED: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// 103 on Linux, 53 on macOS and wasm: compare with the constant, never a literal.
let e = std.os.Errno { code: std.os.ECONNABORTED }
std.sys.Stdio.write_out("${e.name()}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-ECONNREFUSED"><a class="ref-name" href="#std-os-ECONNREFUSED">std.os.ECONNREFUSED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L115" target="_blank" rel="noopener" title="std.os.ECONNREFUSED on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.ECONNREFUSED: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// 111 on Linux, 61 on macOS and wasm: compare with the constant, never a literal.
let e = std.os.Errno { code: std.os.ECONNREFUSED }
std.sys.Stdio.write_out("${e.name()}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-ECONNRESET"><a class="ref-name" href="#std-os-ECONNRESET">std.os.ECONNRESET</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L111" target="_blank" rel="noopener" title="std.os.ECONNRESET on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.ECONNRESET: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// 104 on Linux, 54 on macOS and wasm: compare with the constant, never a literal.
let e = std.os.Errno { code: std.os.ECONNRESET }
std.sys.Stdio.write_out("${e.name()}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-EEXIST"><a class="ref-name" href="#std-os-EEXIST">std.os.EEXIST</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L98" target="_blank" rel="noopener" title="std.os.EEXIST on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.EEXIST: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let e = std.os.Errno { code: std.os.EEXIST }
std.sys.Stdio.write_out("${e.name()} = ${std.os.EEXIST}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-EFBIG"><a class="ref-name" href="#std-os-EFBIG">std.os.EFBIG</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L133" target="_blank" rel="noopener" title="std.os.EFBIG on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.EFBIG: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let e = std.os.Errno { code: std.os.EFBIG }
std.sys.Stdio.write_out("${e.name()} = ${std.os.EFBIG}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-EFD_CLOEXEC"><a class="ref-name" href="#std-os-EFD_CLOEXEC">std.os.EFD_CLOEXEC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L477" target="_blank" rel="noopener" title="std.os.EFD_CLOEXEC on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.EFD_CLOEXEC: i32
```

`<sys/eventfd.h>` creation flags (`EFD_CLOEXEC == O_CLOEXEC`, `EFD_NONBLOCK == O_NONBLOCK`).

<div class="ref-item" id="std-os-EFD_NONBLOCK"><a class="ref-name" href="#std-os-EFD_NONBLOCK">std.os.EFD_NONBLOCK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L478" target="_blank" rel="noopener" title="std.os.EFD_NONBLOCK on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.EFD_NONBLOCK: i32
```

<div class="ref-item" id="std-os-EFD_NONBLOCK_CLOEXEC"><a class="ref-name" href="#std-os-EFD_NONBLOCK_CLOEXEC">std.os.EFD_NONBLOCK_CLOEXEC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L479" target="_blank" rel="noopener" title="std.os.EFD_NONBLOCK_CLOEXEC on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.EFD_NONBLOCK_CLOEXEC: i32
```

<div class="ref-item" id="std-os-EHOSTUNREACH"><a class="ref-name" href="#std-os-EHOSTUNREACH">std.os.EHOSTUNREACH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L131" target="_blank" rel="noopener" title="std.os.EHOSTUNREACH on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.EHOSTUNREACH: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// 113 on Linux, 65 on macOS and wasm: compare with the constant, never a literal.
let e = std.os.Errno { code: std.os.EHOSTUNREACH }
std.sys.Stdio.write_out("${e.name()}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-EINPROGRESS"><a class="ref-name" href="#std-os-EINPROGRESS">std.os.EINPROGRESS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L116" target="_blank" rel="noopener" title="std.os.EINPROGRESS on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.EINPROGRESS: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// 115 on Linux, 36 on macOS and wasm: compare with the constant, never a literal.
let e = std.os.Errno { code: std.os.EINPROGRESS }
std.sys.Stdio.write_out("${e.name()}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-EINTR"><a class="ref-name" href="#std-os-EINTR">std.os.EINTR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L90" target="_blank" rel="noopener" title="std.os.EINTR on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.EINTR: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let e = std.os.Errno { code: std.os.EINTR }
std.sys.Stdio.write_out("${e.name()} = ${std.os.EINTR}: ${e.message()}\n")?
// std retries a call that EINTR interrupted instead of failing it.
std.sys.Stdio.write_out("retry: ${std.os.interrupted<i64>(std.os.EINTR) is .Again}\n")?
```

<div class="ref-item" id="std-os-EINVAL"><a class="ref-name" href="#std-os-EINVAL">std.os.EINVAL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L102" target="_blank" rel="noopener" title="std.os.EINVAL on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.EINVAL: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let e = std.os.Errno { code: std.os.EINVAL }
std.sys.Stdio.write_out("${e.name()} = ${std.os.EINVAL}: ${e.message()}\n")?
let got = try { std.os.validate_single_leaf_bytes_in(false, "a/b")?; "ok" } catch {
    e => if e.code == std.os.EINVAL { "EINVAL" } else { e.name() }
}
std.sys.Stdio.write_out("\"a/b\" as one name: $got\n")?
```

<div class="ref-item" id="std-os-EIO"><a class="ref-name" href="#std-os-EIO">std.os.EIO</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L91" target="_blank" rel="noopener" title="std.os.EIO on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.EIO: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let e = std.os.Errno { code: std.os.EIO }
std.sys.Stdio.write_out("${e.name()} = ${std.os.EIO}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-EISCONN"><a class="ref-name" href="#std-os-EISCONN">std.os.EISCONN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L129" target="_blank" rel="noopener" title="std.os.EISCONN on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.EISCONN: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// 106 on Linux, 56 on macOS and wasm. The message reads
// "Transport endpoint is already connected" on Linux and "Socket is already connected" elsewhere.
let failed = std.os.Attempt<u64>.Err { code: std.os.EISCONN }
let got = try { let _ = std.os.settle(failed)?; "ok" } catch {
    e => if e.code == std.os.EISCONN { "caught ${e.name()}" } else { "other error" }
}
std.sys.Stdio.write_out("$got\n")?
```

<div class="ref-item" id="std-os-EISDIR"><a class="ref-name" href="#std-os-EISDIR">std.os.EISDIR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L101" target="_blank" rel="noopener" title="std.os.EISDIR on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.EISDIR: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let e = std.os.Errno { code: std.os.EISDIR }
std.sys.Stdio.write_out("${e.name()} = ${std.os.EISDIR}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-ELOOP"><a class="ref-name" href="#std-os-ELOOP">std.os.ELOOP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L117" target="_blank" rel="noopener" title="std.os.ELOOP on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.ELOOP: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// 40 on Linux, 62 on macOS and wasm: compare with the constant, never a literal.
let e = std.os.Errno { code: std.os.ELOOP }
std.sys.Stdio.write_out("${e.name()}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-EMFILE"><a class="ref-name" href="#std-os-EMFILE">std.os.EMFILE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L104" target="_blank" rel="noopener" title="std.os.EMFILE on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.EMFILE: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let e = std.os.Errno { code: std.os.EMFILE }
std.sys.Stdio.write_out("${e.name()} = ${std.os.EMFILE}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-EMSGSIZE"><a class="ref-name" href="#std-os-EMSGSIZE">std.os.EMSGSIZE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L122" target="_blank" rel="noopener" title="std.os.EMSGSIZE on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.EMSGSIZE: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// 90 on Linux, 40 on macOS and wasm: compare with the constant, never a literal.
let e = std.os.Errno { code: std.os.EMSGSIZE }
std.sys.Stdio.write_out("${e.name()}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-ENAMETOOLONG"><a class="ref-name" href="#std-os-ENAMETOOLONG">std.os.ENAMETOOLONG</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L118" target="_blank" rel="noopener" title="std.os.ENAMETOOLONG on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.ENAMETOOLONG: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// 36 on Linux, 63 on macOS and wasm: compare with the constant, never a literal.
let e = std.os.Errno { code: std.os.ENAMETOOLONG }
std.sys.Stdio.write_out("${e.name()}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-ENETUNREACH"><a class="ref-name" href="#std-os-ENETUNREACH">std.os.ENETUNREACH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L128" target="_blank" rel="noopener" title="std.os.ENETUNREACH on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.ENETUNREACH: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// 101 on Linux, 51 on macOS and wasm: compare with the constant, never a literal.
let e = std.os.Errno { code: std.os.ENETUNREACH }
std.sys.Stdio.write_out("${e.name()}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-ENFILE"><a class="ref-name" href="#std-os-ENFILE">std.os.ENFILE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L103" target="_blank" rel="noopener" title="std.os.ENFILE on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.ENFILE: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let e = std.os.Errno { code: std.os.ENFILE }
std.sys.Stdio.write_out("${e.name()} = ${std.os.ENFILE}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-ENOBUFS"><a class="ref-name" href="#std-os-ENOBUFS">std.os.ENOBUFS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L112" target="_blank" rel="noopener" title="std.os.ENOBUFS on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.ENOBUFS: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// 105 on Linux, 55 on macOS and wasm: compare with the constant, never a literal.
let e = std.os.Errno { code: std.os.ENOBUFS }
std.sys.Stdio.write_out("${e.name()}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-ENOENT"><a class="ref-name" href="#std-os-ENOENT">std.os.ENOENT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L88" target="_blank" rel="noopener" title="std.os.ENOENT on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.ENOENT: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let e = std.os.Errno { code: std.os.ENOENT }
std.sys.Stdio.write_out("${e.name()} = ${std.os.ENOENT}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-ENOMEM"><a class="ref-name" href="#std-os-ENOMEM">std.os.ENOMEM</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L95" target="_blank" rel="noopener" title="std.os.ENOMEM on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.ENOMEM: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let e = std.os.Errno { code: std.os.ENOMEM }
std.sys.Stdio.write_out("${e.name()} = ${std.os.ENOMEM}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-ENOPROTOOPT"><a class="ref-name" href="#std-os-ENOPROTOOPT">std.os.ENOPROTOOPT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L124" target="_blank" rel="noopener" title="std.os.ENOPROTOOPT on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.ENOPROTOOPT: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// 92 on Linux, 42 on macOS and wasm: compare with the constant, never a literal.
let e = std.os.Errno { code: std.os.ENOPROTOOPT }
std.sys.Stdio.write_out("${e.name()}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-ENOSPC"><a class="ref-name" href="#std-os-ENOSPC">std.os.ENOSPC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L105" target="_blank" rel="noopener" title="std.os.ENOSPC on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.ENOSPC: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let e = std.os.Errno { code: std.os.ENOSPC }
std.sys.Stdio.write_out("${e.name()} = ${std.os.ENOSPC}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-ENOSYS"><a class="ref-name" href="#std-os-ENOSYS">std.os.ENOSYS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L120" target="_blank" rel="noopener" title="std.os.ENOSYS on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.ENOSYS: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// 38 on Linux, 78 on macOS and wasm: compare with the constant, never a literal.
let e = std.os.Errno { code: std.os.ENOSYS }
std.sys.Stdio.write_out("${e.name()}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-ENOTCONN"><a class="ref-name" href="#std-os-ENOTCONN">std.os.ENOTCONN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L130" target="_blank" rel="noopener" title="std.os.ENOTCONN on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.ENOTCONN: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// 107 on Linux, 57 on macOS and wasm. The message reads
// "Transport endpoint is not connected" on Linux and "Socket is not connected" elsewhere.
let failed = std.os.Attempt<u64>.Err { code: std.os.ENOTCONN }
let got = try { let _ = std.os.settle(failed)?; "ok" } catch {
    e => if e.code == std.os.ENOTCONN { "caught ${e.name()}" } else { "other error" }
}
std.sys.Stdio.write_out("$got\n")?
```

<div class="ref-item" id="std-os-ENOTDIR"><a class="ref-name" href="#std-os-ENOTDIR">std.os.ENOTDIR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L100" target="_blank" rel="noopener" title="std.os.ENOTDIR on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.ENOTDIR: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let e = std.os.Errno { code: std.os.ENOTDIR }
std.sys.Stdio.write_out("${e.name()} = ${std.os.ENOTDIR}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-ENOTEMPTY"><a class="ref-name" href="#std-os-ENOTEMPTY">std.os.ENOTEMPTY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L119" target="_blank" rel="noopener" title="std.os.ENOTEMPTY on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.ENOTEMPTY: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// 39 on Linux, 66 on macOS and wasm: compare with the constant, never a literal.
let e = std.os.Errno { code: std.os.ENOTEMPTY }
std.sys.Stdio.write_out("${e.name()}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-ENOTSOCK"><a class="ref-name" href="#std-os-ENOTSOCK">std.os.ENOTSOCK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L121" target="_blank" rel="noopener" title="std.os.ENOTSOCK on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.ENOTSOCK: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// 88 on Linux, 38 on macOS and wasm: compare with the constant, never a literal.
let e = std.os.Errno { code: std.os.ENOTSOCK }
std.sys.Stdio.write_out("${e.name()}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-ENOTSUP"><a class="ref-name" href="#std-os-ENOTSUP">std.os.ENOTSUP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L108" target="_blank" rel="noopener" title="std.os.ENOTSUP on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.ENOTSUP: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// 95 on Linux, 45 on macOS and wasm: compare with the constant, never a literal.
let e = std.os.Errno { code: std.os.ENOTSUP }
std.sys.Stdio.write_out("${e.name()}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-ENOTTY"><a class="ref-name" href="#std-os-ENOTTY">std.os.ENOTTY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L136" target="_blank" rel="noopener" title="std.os.ENOTTY on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.ENOTTY: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let e = std.os.Errno { code: std.os.ENOTTY }
std.sys.Stdio.write_out("${e.name()} = ${std.os.ENOTTY}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-EP_FD_LIMIT"><a class="ref-name" href="#std-os-EP_FD_LIMIT">std.os.EP_FD_LIMIT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L494" target="_blank" rel="noopener" title="std.os.EP_FD_LIMIT on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.EP_FD_LIMIT: u64
```

<div class="ref-item" id="std-os-EP_FD_MASK"><a class="ref-name" href="#std-os-EP_FD_MASK">std.os.EP_FD_MASK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L495" target="_blank" rel="noopener" title="std.os.EP_FD_MASK on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.EP_FD_MASK: u64
```

<div class="ref-item" id="std-os-EP_FD_SHIFT"><a class="ref-name" href="#std-os-EP_FD_SHIFT">std.os.EP_FD_SHIFT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L496" target="_blank" rel="noopener" title="std.os.EP_FD_SHIFT on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.EP_FD_SHIFT: u64
```

<div class="ref-item" id="std-os-EP_UDATA"><a class="ref-name" href="#std-os-EP_UDATA">std.os.EP_UDATA</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L493" target="_blank" rel="noopener" title="std.os.EP_UDATA on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.EP_UDATA: u64
```

An `EpollEvent.data` word is `udata` in bits 0..=31 and the descriptor in bits 32..=61.
[`std.os.ep_tag`](std-os.html#std-os-ep_tag) leaves bits 62..=63 zero; [`std.os.ep_arm_for`](std-os.html#std-os-ep_arm_for) records armed read and
write interest there so [`std.os.epoll_wait_kevents`](std-os.html#std-os-epoll_wait_kevents) routes `EPOLLHUP` and `EPOLLERR` only
to armed filters (zero in both bits, as from a direct `ep_tag` + `ep_ctl` registration,
delivers them on both). A tag of `2^32` or more, or a descriptor of `2^30` or more, does not
fit those fields, so [`std.os.ep_tag`](std-os.html#std-os-ep_tag) answers `None` and the registration is refused with
`EINVAL` rather than losing the descriptor (which used to overwrite the fd and name
descriptor 0).

<div class="ref-item" id="std-os-EPERM"><a class="ref-name" href="#std-os-EPERM">std.os.EPERM</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L87" target="_blank" rel="noopener" title="std.os.EPERM on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.EPERM: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let e = std.os.Errno { code: std.os.EPERM }
std.sys.Stdio.write_out("${e.name()} = ${std.os.EPERM}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-EPIPE"><a class="ref-name" href="#std-os-EPIPE">std.os.EPIPE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L107" target="_blank" rel="noopener" title="std.os.EPIPE on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.EPIPE: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let e = std.os.Errno { code: std.os.EPIPE }
std.sys.Stdio.write_out("${e.name()} = ${std.os.EPIPE}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-EPOLL_CLOEXEC"><a class="ref-name" href="#std-os-EPOLL_CLOEXEC">std.os.EPOLL_CLOEXEC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L460" target="_blank" rel="noopener" title="std.os.EPOLL_CLOEXEC on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.EPOLL_CLOEXEC: i32
```

`<sys/epoll.h>`.

<div class="ref-item" id="std-os-EPOLL_CTL_ADD"><a class="ref-name" href="#std-os-EPOLL_CTL_ADD">std.os.EPOLL_CTL_ADD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L461" target="_blank" rel="noopener" title="std.os.EPOLL_CTL_ADD on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.EPOLL_CTL_ADD: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("EPOLL_CTL_ADD = ${std.os.EPOLL_CTL_ADD}\n")?
```

<div class="ref-item" id="std-os-EPOLL_CTL_DEL"><a class="ref-name" href="#std-os-EPOLL_CTL_DEL">std.os.EPOLL_CTL_DEL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L462" target="_blank" rel="noopener" title="std.os.EPOLL_CTL_DEL on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.EPOLL_CTL_DEL: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("EPOLL_CTL_DEL = ${std.os.EPOLL_CTL_DEL}\n")?
```

<div class="ref-item" id="std-os-EPOLL_CTL_MOD"><a class="ref-name" href="#std-os-EPOLL_CTL_MOD">std.os.EPOLL_CTL_MOD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L463" target="_blank" rel="noopener" title="std.os.EPOLL_CTL_MOD on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.EPOLL_CTL_MOD: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("EPOLL_CTL_MOD = ${std.os.EPOLL_CTL_MOD}\n")?
```

<div class="ref-item" id="std-os-EPOLLERR"><a class="ref-name" href="#std-os-EPOLLERR">std.os.EPOLLERR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L466" target="_blank" rel="noopener" title="std.os.EPOLLERR on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.EPOLLERR: u32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("EPOLLERR = ${std.os.EPOLLERR}\n")?
```

<div class="ref-item" id="std-os-EPOLLET"><a class="ref-name" href="#std-os-EPOLLET">std.os.EPOLLET</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L470" target="_blank" rel="noopener" title="std.os.EPOLLET on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.EPOLLET: u32
```

<div class="ref-item" id="std-os-EPOLLHUP"><a class="ref-name" href="#std-os-EPOLLHUP">std.os.EPOLLHUP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L467" target="_blank" rel="noopener" title="std.os.EPOLLHUP on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.EPOLLHUP: u32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("EPOLLHUP = ${std.os.EPOLLHUP}\n")?
```

<div class="ref-item" id="std-os-EPOLLIN"><a class="ref-name" href="#std-os-EPOLLIN">std.os.EPOLLIN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L464" target="_blank" rel="noopener" title="std.os.EPOLLIN on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.EPOLLIN: u32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("EPOLLIN = ${std.os.EPOLLIN}, EPOLLIN | EPOLLOUT = ${std.os.EPOLLIN | std.os.EPOLLOUT}\n")?
```

<div class="ref-item" id="std-os-EPOLLONESHOT"><a class="ref-name" href="#std-os-EPOLLONESHOT">std.os.EPOLLONESHOT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L469" target="_blank" rel="noopener" title="std.os.EPOLLONESHOT on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.EPOLLONESHOT: u32
```

<div class="ref-item" id="std-os-EPOLLOUT"><a class="ref-name" href="#std-os-EPOLLOUT">std.os.EPOLLOUT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L465" target="_blank" rel="noopener" title="std.os.EPOLLOUT on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.EPOLLOUT: u32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("EPOLLOUT = ${std.os.EPOLLOUT}\n")?
```

<div class="ref-item" id="std-os-EPOLLRDHUP"><a class="ref-name" href="#std-os-EPOLLRDHUP">std.os.EPOLLRDHUP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L468" target="_blank" rel="noopener" title="std.os.EPOLLRDHUP on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.EPOLLRDHUP: u32
```

<div class="ref-item" id="std-os-EPROTO"><a class="ref-name" href="#std-os-EPROTO">std.os.EPROTO</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L113" target="_blank" rel="noopener" title="std.os.EPROTO on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.EPROTO: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// 71 on Linux, 100 on macOS and wasm: compare with the constant, never a literal.
let e = std.os.Errno { code: std.os.EPROTO }
std.sys.Stdio.write_out("${e.name()}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-EPROTONOSUPPORT"><a class="ref-name" href="#std-os-EPROTONOSUPPORT">std.os.EPROTONOSUPPORT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L125" target="_blank" rel="noopener" title="std.os.EPROTONOSUPPORT on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.EPROTONOSUPPORT: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// 93 on Linux, 43 on macOS and wasm: compare with the constant, never a literal.
let e = std.os.Errno { code: std.os.EPROTONOSUPPORT }
std.sys.Stdio.write_out("${e.name()}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-EPROTOTYPE"><a class="ref-name" href="#std-os-EPROTOTYPE">std.os.EPROTOTYPE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L123" target="_blank" rel="noopener" title="std.os.EPROTOTYPE on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.EPROTOTYPE: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// 91 on Linux, 41 on macOS and wasm: compare with the constant, never a literal.
let e = std.os.Errno { code: std.os.EPROTOTYPE }
std.sys.Stdio.write_out("${e.name()}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-ERANGE"><a class="ref-name" href="#std-os-ERANGE">std.os.ERANGE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L135" target="_blank" rel="noopener" title="std.os.ERANGE on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.ERANGE: i32
```

<div class="ref-item" id="std-os-EROFS"><a class="ref-name" href="#std-os-EROFS">std.os.EROFS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L134" target="_blank" rel="noopener" title="std.os.EROFS on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.EROFS: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let e = std.os.Errno { code: std.os.EROFS }
std.sys.Stdio.write_out("${e.name()} = ${std.os.EROFS}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-ESPIPE"><a class="ref-name" href="#std-os-ESPIPE">std.os.ESPIPE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L106" target="_blank" rel="noopener" title="std.os.ESPIPE on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.ESPIPE: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let e = std.os.Errno { code: std.os.ESPIPE }
std.sys.Stdio.write_out("${e.name()} = ${std.os.ESPIPE}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-ESRCH"><a class="ref-name" href="#std-os-ESRCH">std.os.ESRCH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L89" target="_blank" rel="noopener" title="std.os.ESRCH on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.ESRCH: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let e = std.os.Errno { code: std.os.ESRCH }
std.sys.Stdio.write_out("${e.name()} = ${std.os.ESRCH}: ${e.message()}\n")?
```

<div class="ref-item" id="std-os-ETIMEDOUT"><a class="ref-name" href="#std-os-ETIMEDOUT">std.os.ETIMEDOUT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L114" target="_blank" rel="noopener" title="std.os.ETIMEDOUT on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.ETIMEDOUT: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// 110 on Linux, 60 on macOS and wasm. The message reads
// "Connection timed out" on Linux and "Operation timed out" elsewhere.
let failed = std.os.Attempt<u64>.Err { code: std.os.ETIMEDOUT }
let got = try { let _ = std.os.settle(failed)?; "ok" } catch {
    e => if e.code == std.os.ETIMEDOUT { "caught ${e.name()}" } else { "other error" }
}
std.sys.Stdio.write_out("$got\n")?
```

<div class="ref-item" id="std-os-EV_ADD"><a class="ref-name" href="#std-os-EV_ADD">std.os.EV_ADD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L52" target="_blank" rel="noopener" title="std.os.EV_ADD on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.EV_ADD: u16
```

`Kevent64.flags` bits: what a change does (`EV_ADD` .. `EV_CLEAR`) and what an event reports
(`EV_EOF`: the peer closed its side; `EV_ERROR`: the change failed, `data` holds its errno).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("EV_ADD = ${std.os.EV_ADD}, EV_ADD | EV_CLEAR = ${std.os.EV_ADD | std.os.EV_CLEAR}\n")?
```

<div class="ref-item" id="std-os-EV_CLEAR"><a class="ref-name" href="#std-os-EV_CLEAR">std.os.EV_CLEAR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L57" target="_blank" rel="noopener" title="std.os.EV_CLEAR on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.EV_CLEAR: u16
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("EV_CLEAR = ${std.os.EV_CLEAR}\n")?
```

<div class="ref-item" id="std-os-EV_DELETE"><a class="ref-name" href="#std-os-EV_DELETE">std.os.EV_DELETE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L53" target="_blank" rel="noopener" title="std.os.EV_DELETE on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.EV_DELETE: u16
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("EV_DELETE = ${std.os.EV_DELETE}\n")?
```

<div class="ref-item" id="std-os-EV_DISABLE"><a class="ref-name" href="#std-os-EV_DISABLE">std.os.EV_DISABLE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L55" target="_blank" rel="noopener" title="std.os.EV_DISABLE on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.EV_DISABLE: u16
```

<div class="ref-item" id="std-os-EV_ENABLE"><a class="ref-name" href="#std-os-EV_ENABLE">std.os.EV_ENABLE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L54" target="_blank" rel="noopener" title="std.os.EV_ENABLE on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.EV_ENABLE: u16
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("EV_ENABLE = ${std.os.EV_ENABLE}\n")?
```

<div class="ref-item" id="std-os-EV_EOF"><a class="ref-name" href="#std-os-EV_EOF">std.os.EV_EOF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L59" target="_blank" rel="noopener" title="std.os.EV_EOF on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.EV_EOF: u16
```

<div class="ref-item" id="std-os-EV_ERROR"><a class="ref-name" href="#std-os-EV_ERROR">std.os.EV_ERROR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L58" target="_blank" rel="noopener" title="std.os.EV_ERROR on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.EV_ERROR: u16
```

<div class="ref-item" id="std-os-EV_ONESHOT"><a class="ref-name" href="#std-os-EV_ONESHOT">std.os.EV_ONESHOT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L56" target="_blank" rel="noopener" title="std.os.EV_ONESHOT on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.EV_ONESHOT: u16
```

<div class="ref-item" id="std-os-EVFILT_READ"><a class="ref-name" href="#std-os-EVFILT_READ">std.os.EVFILT_READ</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L41" target="_blank" rel="noopener" title="std.os.EVFILT_READ on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.EVFILT_READ: i16
```

`Kevent64.filter` values (`<sys/event.h>`): negative constants, never a bitmask, so arming
read and write on one descriptor takes two changes.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("EVFILT_READ = ${std.os.EVFILT_READ}, EVFILT_WRITE = ${std.os.EVFILT_WRITE}\n")?
```

<div class="ref-item" id="std-os-EVFILT_SIGNAL"><a class="ref-name" href="#std-os-EVFILT_SIGNAL">std.os.EVFILT_SIGNAL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L43" target="_blank" rel="noopener" title="std.os.EVFILT_SIGNAL on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.EVFILT_SIGNAL: i16
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("EVFILT_SIGNAL = ${std.os.EVFILT_SIGNAL}\n")?
```

<div class="ref-item" id="std-os-EVFILT_TIMER"><a class="ref-name" href="#std-os-EVFILT_TIMER">std.os.EVFILT_TIMER</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L46" target="_blank" rel="noopener" title="std.os.EVFILT_TIMER on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.EVFILT_TIMER: i16
```

Darwin's kernel timer filter, kept for ABI checks only: std arms no kernel timers, and the
Linux `epoll` layer refuses it with `EINVAL` (see [`std.sys.TimerHeap`](std-sys.html#std-sys-TimerHeap)).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("EVFILT_TIMER = ${std.os.EVFILT_TIMER}\n")?
```

<div class="ref-item" id="std-os-EVFILT_USER"><a class="ref-name" href="#std-os-EVFILT_USER">std.os.EVFILT_USER</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L48" target="_blank" rel="noopener" title="std.os.EVFILT_USER on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.EVFILT_USER: i16
```

User-triggered wakeup filter (`<sys/event.h>`): triggered cross-thread with [`std.os.NOTE_TRIGGER`](std-os.html#std-os-NOTE_TRIGGER).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("EVFILT_USER = ${std.os.EVFILT_USER}\n")?
```

<div class="ref-item" id="std-os-EVFILT_WRITE"><a class="ref-name" href="#std-os-EVFILT_WRITE">std.os.EVFILT_WRITE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L42" target="_blank" rel="noopener" title="std.os.EVFILT_WRITE on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.EVFILT_WRITE: i16
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("EVFILT_WRITE = ${std.os.EVFILT_WRITE}\n")?
```

<div class="ref-item" id="std-os-EXDEV"><a class="ref-name" href="#std-os-EXDEV">std.os.EXDEV</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood#L99" target="_blank" rel="noopener" title="std.os.EXDEV on GitHub">std/os/errno_gen.blood ↗</a></div>

```blood sig
pub const std.os.EXDEV: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let e = std.os.Errno { code: std.os.EXDEV }
// The message is "Invalid cross-device link" on Linux and "Cross-device link" elsewhere.
std.sys.Stdio.write_out("${e.name()} = ${std.os.EXDEV}\n")?
```

<div class="ref-item" id="std-os-EXE_SUFFIX"><a class="ref-name" href="#std-os-EXE_SUFFIX">std.os.EXE_SUFFIX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L87" target="_blank" rel="noopener" title="std.os.EXE_SUFFIX on GitHub">std/os.blood ↗</a></div>

```blood sig
pub const std.os.EXE_SUFFIX: str
```

Executable file suffix for the target OS (`".exe"` on Windows, `""` elsewhere).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let name = "tool${std.os.EXE_SUFFIX}"
std.sys.Stdio.write_out("executable: $name\n")?
```

<div class="ref-item" id="std-os-FIONBIO"><a class="ref-name" href="#std-os-FIONBIO">std.os.FIONBIO</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L675" target="_blank" rel="noopener" title="std.os.FIONBIO on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.FIONBIO: u64
```

Non-blocking socket `ioctlsocket` command on Windows (and BSD `FIONBIO`).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("FIONBIO = 0x${std.text.fmt_hex_u64(std.os.FIONBIO, 8)}\n")?
```

<div class="ref-item" id="std-os-FIONREAD"><a class="ref-name" href="#std-os-FIONREAD">std.os.FIONREAD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L673" target="_blank" rel="noopener" title="std.os.FIONREAD on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.FIONREAD: u64
```

<div class="ref-item" id="std-os-IPPROTO_IPV6"><a class="ref-name" href="#std-os-IPPROTO_IPV6">std.os.IPPROTO_IPV6</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L642" target="_blank" rel="noopener" title="std.os.IPPROTO_IPV6 on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.IPPROTO_IPV6: i32
```

IPv6 socket-option level (`41` on Linux, macOS, and Windows).

<div class="ref-item" id="std-os-IPPROTO_TCP"><a class="ref-name" href="#std-os-IPPROTO_TCP">std.os.IPPROTO_TCP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L640" target="_blank" rel="noopener" title="std.os.IPPROTO_TCP on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.IPPROTO_TCP: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("IPPROTO_TCP = ${std.os.IPPROTO_TCP}, TCP_NODELAY = ${std.os.TCP_NODELAY}\n")?
```

<div class="ref-item" id="std-os-IPPROTO_UDP"><a class="ref-name" href="#std-os-IPPROTO_UDP">std.os.IPPROTO_UDP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L646" target="_blank" rel="noopener" title="std.os.IPPROTO_UDP on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.IPPROTO_UDP: i32
```

UDP protocol number for `setsockopt`/`getsockopt` (identical on Linux, Darwin, and Windows).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("IPPROTO_UDP = ${std.os.IPPROTO_UDP}\n")?
```

<div class="ref-item" id="std-os-IPV6_V6ONLY"><a class="ref-name" href="#std-os-IPV6_V6ONLY">std.os.IPV6_V6ONLY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L644" target="_blank" rel="noopener" title="std.os.IPV6_V6ONLY on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.IPV6_V6ONLY: i32
```

`IPPROTO_IPV6` option restricting an IPv6 listener to IPv6 only (`26` Linux, `27` macOS/Windows).

<div class="ref-item" id="std-os-KEVENT_FLAG_ERROR_EVENTS"><a class="ref-name" href="#std-os-KEVENT_FLAG_ERROR_EVENTS">std.os.KEVENT_FLAG_ERROR_EVENTS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L137" target="_blank" rel="noopener" title="std.os.KEVENT_FLAG_ERROR_EVENTS on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.KEVENT_FLAG_ERROR_EVENTS: u32
```

`kevent64` `flags` bit (`<sys/event.h>`): apply `changelist` and emit only `EV_ERROR` receipts.

<div class="ref-item" id="std-os-KTLS_EKEYEXPIRED_LINUX"><a class="ref-name" href="#std-os-KTLS_EKEYEXPIRED_LINUX">std.os.KTLS_EKEYEXPIRED_LINUX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/ktls.blood#L106" target="_blank" rel="noopener" title="std.os.KTLS_EKEYEXPIRED_LINUX on GitHub">std/os/ktls.blood ↗</a></div>

```blood sig
pub const std.os.KTLS_EKEYEXPIRED_LINUX: i32
```

Linux `EKEYEXPIRED` (`127`): returned by `recv` on a TLS 1.3 kTLS RX socket after a peer
`KeyUpdate` until userspace installs the rotated traffic key.

<div class="ref-item" id="std-os-KTLS_GET_RECORD_TYPE"><a class="ref-name" href="#std-os-KTLS_GET_RECORD_TYPE">std.os.KTLS_GET_RECORD_TYPE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/ktls.blood#L77" target="_blank" rel="noopener" title="std.os.KTLS_GET_RECORD_TYPE on GitHub">std/os/ktls.blood ↗</a></div>

```blood sig
pub const std.os.KTLS_GET_RECORD_TYPE: i32
```

<div class="ref-item" id="std-os-KTLS_IV_LEN"><a class="ref-name" href="#std-os-KTLS_IV_LEN">std.os.KTLS_IV_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/ktls.blood#L109" target="_blank" rel="noopener" title="std.os.KTLS_IV_LEN on GitHub">std/os/ktls.blood ↗</a></div>

```blood sig
pub const std.os.KTLS_IV_LEN: u64
```

Required TLS 1.3 traffic IV length in bytes.

<div class="ref-item" id="std-os-KTLS_MAX_INFO_BYTES"><a class="ref-name" href="#std-os-KTLS_MAX_INFO_BYTES">std.os.KTLS_MAX_INFO_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/ktls.blood#L112" target="_blank" rel="noopener" title="std.os.KTLS_MAX_INFO_BYTES on GitHub">std/os/ktls.blood ↗</a></div>

```blood sig
pub const std.os.KTLS_MAX_INFO_BYTES: u64
```

Maximum packed `tls12_crypto_info_*` struct size in bytes.

<div class="ref-item" id="std-os-KTLS_SET_RECORD_TYPE"><a class="ref-name" href="#std-os-KTLS_SET_RECORD_TYPE">std.os.KTLS_SET_RECORD_TYPE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/ktls.blood#L76" target="_blank" rel="noopener" title="std.os.KTLS_SET_RECORD_TYPE on GitHub">std/os/ktls.blood ↗</a></div>

```blood sig
pub const std.os.KTLS_SET_RECORD_TYPE: i32
```

Control-message `cmsg_type` values under `SOL_TLS` (`<linux/tls.h>`).

<div class="ref-item" id="std-os-LINUX_SIGSET_BYTES"><a class="ref-name" href="#std-os-LINUX_SIGSET_BYTES">std.os.LINUX_SIGSET_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L432" target="_blank" rel="noopener" title="std.os.LINUX_SIGSET_BYTES on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.LINUX_SIGSET_BYTES: i64
```

Size in bytes of Linux's kernel `sigset_t` on 64-bit `x86_64` and `aarch64`.

<div class="ref-item" id="std-os-MACHINE_AARCH64"><a class="ref-name" href="#std-os-MACHINE_AARCH64">std.os.MACHINE_AARCH64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L180" target="_blank" rel="noopener" title="std.os.MACHINE_AARCH64 on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.MACHINE_AARCH64: [str; 2]
```

<div class="ref-item" id="std-os-MACHINE_X86_64"><a class="ref-name" href="#std-os-MACHINE_X86_64">std.os.MACHINE_X86_64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L179" target="_blank" rel="noopener" title="std.os.MACHINE_X86_64 on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.MACHINE_X86_64: [str; 2]
```

The names a CPU answers to: `uname(2)`'s `machine` field spells each architecture both
ways, so its reader takes this one table.

<div class="ref-item" id="std-os-MSG_MORE"><a class="ref-name" href="#std-os-MSG_MORE">std.os.MSG_MORE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L236" target="_blank" rel="noopener" title="std.os.MSG_MORE on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.MSG_MORE: i32
```

Linux `send(2)` flag hinting that more data follows immediately so TCP delays pushing a
partial segment (`0x8000`); `0` on Darwin and Windows.

<div class="ref-item" id="std-os-MSG_NOSIGNAL"><a class="ref-name" href="#std-os-MSG_NOSIGNAL">std.os.MSG_NOSIGNAL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L233" target="_blank" rel="noopener" title="std.os.MSG_NOSIGNAL on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.MSG_NOSIGNAL: i32
```

Linux `send(2)` flag that suppresses `SIGPIPE` per call (`0x4000`); `0` on Darwin and Windows.

<div class="ref-item" id="std-os-NOTE_ABSOLUTE"><a class="ref-name" href="#std-os-NOTE_ABSOLUTE">std.os.NOTE_ABSOLUTE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L65" target="_blank" rel="noopener" title="std.os.NOTE_ABSOLUTE on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.NOTE_ABSOLUTE: u32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("NOTE_ABSOLUTE = 0x${std.text.fmt_hex_u64(std.os.NOTE_ABSOLUTE.to_u64(), 0)}\n")?
```

<div class="ref-item" id="std-os-NOTE_BACKGROUND"><a class="ref-name" href="#std-os-NOTE_BACKGROUND">std.os.NOTE_BACKGROUND</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L68" target="_blank" rel="noopener" title="std.os.NOTE_BACKGROUND on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.NOTE_BACKGROUND: u32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("NOTE_BACKGROUND = 0x${std.text.fmt_hex_u64(std.os.NOTE_BACKGROUND.to_u64(), 0)}\n")?
```

<div class="ref-item" id="std-os-NOTE_CRITICAL"><a class="ref-name" href="#std-os-NOTE_CRITICAL">std.os.NOTE_CRITICAL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L67" target="_blank" rel="noopener" title="std.os.NOTE_CRITICAL on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.NOTE_CRITICAL: u32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("NOTE_CRITICAL = 0x${std.text.fmt_hex_u64(std.os.NOTE_CRITICAL.to_u64(), 0)}\n")?
```

<div class="ref-item" id="std-os-NOTE_FFNOP"><a class="ref-name" href="#std-os-NOTE_FFNOP">std.os.NOTE_FFNOP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L73" target="_blank" rel="noopener" title="std.os.NOTE_FFNOP on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.NOTE_FFNOP: u32
```

`Kevent64.fflags` for [`std.os.EVFILT_USER`](std-os.html#std-os-EVFILT_USER) (`<sys/event.h>`).

<div class="ref-item" id="std-os-NOTE_LEEWAY"><a class="ref-name" href="#std-os-NOTE_LEEWAY">std.os.NOTE_LEEWAY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L66" target="_blank" rel="noopener" title="std.os.NOTE_LEEWAY on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.NOTE_LEEWAY: u32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("NOTE_LEEWAY = 0x${std.text.fmt_hex_u64(std.os.NOTE_LEEWAY.to_u64(), 0)}\n")?
```

<div class="ref-item" id="std-os-NOTE_MACH_CONTINUOUS_TIME"><a class="ref-name" href="#std-os-NOTE_MACH_CONTINUOUS_TIME">std.os.NOTE_MACH_CONTINUOUS_TIME</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L69" target="_blank" rel="noopener" title="std.os.NOTE_MACH_CONTINUOUS_TIME on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.NOTE_MACH_CONTINUOUS_TIME: u32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("NOTE_MACH_CONTINUOUS_TIME = 0x${std.text.fmt_hex_u64(std.os.NOTE_MACH_CONTINUOUS_TIME.to_u64(), 0)}\n")?
```

<div class="ref-item" id="std-os-NOTE_MACHTIME"><a class="ref-name" href="#std-os-NOTE_MACHTIME">std.os.NOTE_MACHTIME</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L70" target="_blank" rel="noopener" title="std.os.NOTE_MACHTIME on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.NOTE_MACHTIME: u32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("NOTE_MACHTIME = 0x${std.text.fmt_hex_u64(std.os.NOTE_MACHTIME.to_u64(), 0)}\n")?
```

<div class="ref-item" id="std-os-NOTE_NSECONDS"><a class="ref-name" href="#std-os-NOTE_NSECONDS">std.os.NOTE_NSECONDS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L64" target="_blank" rel="noopener" title="std.os.NOTE_NSECONDS on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.NOTE_NSECONDS: u32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("NOTE_NSECONDS = 0x${std.text.fmt_hex_u64(std.os.NOTE_NSECONDS.to_u64(), 0)}\n")?
```

<div class="ref-item" id="std-os-NOTE_SECONDS"><a class="ref-name" href="#std-os-NOTE_SECONDS">std.os.NOTE_SECONDS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L62" target="_blank" rel="noopener" title="std.os.NOTE_SECONDS on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.NOTE_SECONDS: u32
```

`Kevent64.fflags` timer unit and coalescing flags (`<sys/event.h>`); `0` is milliseconds.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// The timer unit is milliseconds when no unit flag is set.
std.sys.Stdio.write_out("NOTE_SECONDS = ${std.os.NOTE_SECONDS}, NOTE_USECONDS = ${std.os.NOTE_USECONDS}, NOTE_NSECONDS = ${std.os.NOTE_NSECONDS}\n")?
```

<div class="ref-item" id="std-os-NOTE_TRIGGER"><a class="ref-name" href="#std-os-NOTE_TRIGGER">std.os.NOTE_TRIGGER</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L74" target="_blank" rel="noopener" title="std.os.NOTE_TRIGGER on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.NOTE_TRIGGER: u32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("NOTE_TRIGGER = 0x${std.text.fmt_hex_u64(std.os.NOTE_TRIGGER.to_u64(), 0)}\n")?
```

<div class="ref-item" id="std-os-NOTE_USECONDS"><a class="ref-name" href="#std-os-NOTE_USECONDS">std.os.NOTE_USECONDS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L63" target="_blank" rel="noopener" title="std.os.NOTE_USECONDS on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.NOTE_USECONDS: u32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("NOTE_USECONDS = 0x${std.text.fmt_hex_u64(std.os.NOTE_USECONDS.to_u64(), 0)}\n")?
```

<div class="ref-item" id="std-os-NULL_DEVICE"><a class="ref-name" href="#std-os-NULL_DEVICE">std.os.NULL_DEVICE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L100" target="_blank" rel="noopener" title="std.os.NULL_DEVICE on GitHub">std/os.blood ↗</a></div>

```blood sig
pub const std.os.NULL_DEVICE: str
```

Null device path for the target OS (`"NUL"` on Windows, `"/dev/null"` elsewhere).

<div class="ref-item" id="std-os-POLLERR"><a class="ref-name" href="#std-os-POLLERR">std.os.POLLERR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L680" target="_blank" rel="noopener" title="std.os.POLLERR on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.POLLERR: i16
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let revents: i16 = std.os.POLLOUT
std.sys.Stdio.write_out("POLLERR = ${std.os.POLLERR}, error reported: ${(revents & std.os.POLLERR) != 0}\n")?
```

<div class="ref-item" id="std-os-POLLHUP"><a class="ref-name" href="#std-os-POLLHUP">std.os.POLLHUP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L681" target="_blank" rel="noopener" title="std.os.POLLHUP on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.POLLHUP: i16
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let revents: i16 = std.os.POLLIN | std.os.POLLHUP
std.sys.Stdio.write_out("POLLHUP = ${std.os.POLLHUP}, peer hung up: ${(revents & std.os.POLLHUP) != 0}\n")?
```

<div class="ref-item" id="std-os-POLLIN"><a class="ref-name" href="#std-os-POLLIN">std.os.POLLIN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L678" target="_blank" rel="noopener" title="std.os.POLLIN on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.POLLIN: i16
```

POSIX `poll` event bits (`<poll.h>`), the same numbers on Linux and Darwin.
Windows `WSAPoll` uses distinct bit flags (`std.sys.WSA_POLL*`).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("POLLIN = ${std.os.POLLIN}, POLLIN | POLLOUT = ${std.os.POLLIN | std.os.POLLOUT}\n")?
```

<div class="ref-item" id="std-os-POLLOUT"><a class="ref-name" href="#std-os-POLLOUT">std.os.POLLOUT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L679" target="_blank" rel="noopener" title="std.os.POLLOUT on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.POLLOUT: i16
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("POLLOUT = ${std.os.POLLOUT}\n")?
```

<div class="ref-item" id="std-os-SEEK_CUR"><a class="ref-name" href="#std-os-SEEK_CUR">std.os.SEEK_CUR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L86" target="_blank" rel="noopener" title="std.os.SEEK_CUR on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub const std.os.SEEK_CUR: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("SEEK_CUR = ${std.os.SEEK_CUR} (offset from the current position)\n")?
```

<div class="ref-item" id="std-os-SEEK_END"><a class="ref-name" href="#std-os-SEEK_END">std.os.SEEK_END</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L87" target="_blank" rel="noopener" title="std.os.SEEK_END on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub const std.os.SEEK_END: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("SEEK_END = ${std.os.SEEK_END} (offset from the end of the file)\n")?
```

<div class="ref-item" id="std-os-SEEK_SET"><a class="ref-name" href="#std-os-SEEK_SET">std.os.SEEK_SET</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L85" target="_blank" rel="noopener" title="std.os.SEEK_SET on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub const std.os.SEEK_SET: i32
```

`lseek(2)` `whence` constants (`<unistd.h>`), identical on Linux and Darwin.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("SEEK_SET = ${std.os.SEEK_SET}, SEEK_CUR = ${std.os.SEEK_CUR}, SEEK_END = ${std.os.SEEK_END}\n")?
```

<div class="ref-item" id="std-os-SFD_CLOEXEC"><a class="ref-name" href="#std-os-SFD_CLOEXEC">std.os.SFD_CLOEXEC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L481" target="_blank" rel="noopener" title="std.os.SFD_CLOEXEC on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.SFD_CLOEXEC: i32
```

`<sys/signalfd.h>` creation flags (`SFD_CLOEXEC == O_CLOEXEC`, `SFD_NONBLOCK == O_NONBLOCK`).

<div class="ref-item" id="std-os-SFD_NONBLOCK"><a class="ref-name" href="#std-os-SFD_NONBLOCK">std.os.SFD_NONBLOCK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L482" target="_blank" rel="noopener" title="std.os.SFD_NONBLOCK on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.SFD_NONBLOCK: i32
```

<div class="ref-item" id="std-os-SFD_NONBLOCK_CLOEXEC"><a class="ref-name" href="#std-os-SFD_NONBLOCK_CLOEXEC">std.os.SFD_NONBLOCK_CLOEXEC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L483" target="_blank" rel="noopener" title="std.os.SFD_NONBLOCK_CLOEXEC on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.SFD_NONBLOCK_CLOEXEC: i32
```

<div class="ref-item" id="std-os-SHUT_WR"><a class="ref-name" href="#std-os-SHUT_WR">std.os.SHUT_WR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L636" target="_blank" rel="noopener" title="std.os.SHUT_WR on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.SHUT_WR: i32
```

`shutdown(2)` / Winsock `SD_SEND` how: reading (`0`), writing (`1`), both; identical on all 3 OSes.

<div class="ref-item" id="std-os-SIG_DFL"><a class="ref-name" href="#std-os-SIG_DFL">std.os.SIG_DFL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L94" target="_blank" rel="noopener" title="std.os.SIG_DFL on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.SIG_DFL: u64
```

`signal(2)` handler for the default action.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("SIG_DFL = ${std.os.SIG_DFL} (default action)\n")?
```

<div class="ref-item" id="std-os-SIG_IGN"><a class="ref-name" href="#std-os-SIG_IGN">std.os.SIG_IGN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L96" target="_blank" rel="noopener" title="std.os.SIG_IGN on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.SIG_IGN: u64
```

`signal(2)` handler that ignores a signal, the same number on Darwin and Linux.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("SIG_IGN = ${std.os.SIG_IGN}, SIG_DFL = ${std.os.SIG_DFL}\n")?
```

<div class="ref-item" id="std-os-SIG_UNBLOCK"><a class="ref-name" href="#std-os-SIG_UNBLOCK">std.os.SIG_UNBLOCK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L123" target="_blank" rel="noopener" title="std.os.SIG_UNBLOCK on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.SIG_UNBLOCK: i32
```

`sigprocmask`'s "remove these from the mask", beside [`std.sys.SIG_BLOCK`](std-sys.html#std-sys-SIG_BLOCK) and
[`std.sys.SIG_SETMASK`](std-sys.html#std-sys-SIG_SETMASK).

<div class="ref-item" id="std-os-SIGCHLD"><a class="ref-name" href="#std-os-SIGCHLD">std.os.SIGCHLD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L87" target="_blank" rel="noopener" title="std.os.SIGCHLD on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.SIGCHLD: i32
```

A child stopped or exited; ignoring it makes the kernel reap exited children.

<div class="ref-item" id="std-os-SIGCONT"><a class="ref-name" href="#std-os-SIGCONT">std.os.SIGCONT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L83" target="_blank" rel="noopener" title="std.os.SIGCONT on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.SIGCONT: i32
```

<div class="ref-item" id="std-os-SIGHUP"><a class="ref-name" href="#std-os-SIGHUP">std.os.SIGHUP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L79" target="_blank" rel="noopener" title="std.os.SIGHUP on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.SIGHUP: i32
```

Signal numbers (`<sys/signal.h>`) monitored via `EVFILT_SIGNAL`. `EVFILT_SIGNAL` reports a
signal but does not suppress its default action, so a watcher ignores it with `signal(sig,
SIG_IGN)` first; `SIGSTOP` can be neither caught nor ignored.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let name: str = match std.sys.Signal.from_number(std.os.SIGHUP) { .Some(s) => "$s", .None => "not watched" }
std.sys.Stdio.write_out("SIGHUP = ${std.os.SIGHUP} ($name)\n")?
```

<div class="ref-item" id="std-os-SIGINT"><a class="ref-name" href="#std-os-SIGINT">std.os.SIGINT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L80" target="_blank" rel="noopener" title="std.os.SIGINT on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.SIGINT: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let name: str = match std.sys.Signal.from_number(std.os.SIGINT) { .Some(s) => "$s", .None => "not watched" }
std.sys.Stdio.write_out("SIGINT = ${std.os.SIGINT} ($name)\n")?
```

<div class="ref-item" id="std-os-SIGPIPE"><a class="ref-name" href="#std-os-SIGPIPE">std.os.SIGPIPE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L639" target="_blank" rel="noopener" title="std.os.SIGPIPE on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.SIGPIPE: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("SIGPIPE = ${std.os.SIGPIPE}\n")?
```

<div class="ref-item" id="std-os-SIGQUIT"><a class="ref-name" href="#std-os-SIGQUIT">std.os.SIGQUIT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L89" target="_blank" rel="noopener" title="std.os.SIGQUIT on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.SIGQUIT: i32
```

A terminal's quit key, the sibling of `SIGINT` a shell keeps for a core dump.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let name: str = match std.sys.Signal.from_number(std.os.SIGQUIT) { .Some(s) => "$s", .None => "not watched" }
std.sys.Stdio.write_out("SIGQUIT = ${std.os.SIGQUIT} ($name)\n")?
```

<div class="ref-item" id="std-os-SIGSTOP"><a class="ref-name" href="#std-os-SIGSTOP">std.os.SIGSTOP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L84" target="_blank" rel="noopener" title="std.os.SIGSTOP on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.SIGSTOP: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// SIGSTOP can be neither caught nor ignored, so no watcher names it.
let watched = std.sys.Signal.from_number(std.os.SIGSTOP) is .Some(_)
std.sys.Stdio.write_out("SIGSTOP watched: $watched\n")?
```

<div class="ref-item" id="std-os-SIGTERM"><a class="ref-name" href="#std-os-SIGTERM">std.os.SIGTERM</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L81" target="_blank" rel="noopener" title="std.os.SIGTERM on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.SIGTERM: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let name: str = match std.sys.Signal.from_number(std.os.SIGTERM) { .Some(s) => "$s", .None => "not watched" }
std.sys.Stdio.write_out("SIGTERM = ${std.os.SIGTERM} ($name)\n")?
```

<div class="ref-item" id="std-os-SIGTSTP"><a class="ref-name" href="#std-os-SIGTSTP">std.os.SIGTSTP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L82" target="_blank" rel="noopener" title="std.os.SIGTSTP on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.SIGTSTP: i32
```

<div class="ref-item" id="std-os-SIGUSR1"><a class="ref-name" href="#std-os-SIGUSR1">std.os.SIGUSR1</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L90" target="_blank" rel="noopener" title="std.os.SIGUSR1 on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.SIGUSR1: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// 10 on Linux, 30 on macOS, so look it up instead of printing the number.
let name: str = match std.sys.Signal.from_number(std.os.SIGUSR1) { .Some(s) => "$s", .None => "not watched" }
std.sys.Stdio.write_out("SIGUSR1 is $name\n")?
```

<div class="ref-item" id="std-os-SIGUSR2"><a class="ref-name" href="#std-os-SIGUSR2">std.os.SIGUSR2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L91" target="_blank" rel="noopener" title="std.os.SIGUSR2 on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.SIGUSR2: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
// 12 on Linux, 31 on macOS, so look it up instead of printing the number.
let name: str = match std.sys.Signal.from_number(std.os.SIGUSR2) { .Some(s) => "$s", .None => "not watched" }
std.sys.Stdio.write_out("SIGUSR2 is $name\n")?
```

<div class="ref-item" id="std-os-SIGWINCH"><a class="ref-name" href="#std-os-SIGWINCH">std.os.SIGWINCH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L85" target="_blank" rel="noopener" title="std.os.SIGWINCH on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.SIGWINCH: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("SIGWINCH = ${std.os.SIGWINCH} (terminal resized)\n")?
```

<div class="ref-item" id="std-os-SO_BROADCAST"><a class="ref-name" href="#std-os-SO_BROADCAST">std.os.SO_BROADCAST</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L222" target="_blank" rel="noopener" title="std.os.SO_BROADCAST on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.SO_BROADCAST: i32
```

`SOL_SOCKET` option permitting datagrams to broadcast addresses (`6` Linux, `0x0020` Darwin and Windows).

<div class="ref-item" id="std-os-SO_ERROR"><a class="ref-name" href="#std-os-SO_ERROR">std.os.SO_ERROR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L227" target="_blank" rel="noopener" title="std.os.SO_ERROR on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.SO_ERROR: i32
```

The `errno` (or Winsock error on Windows) a failed non-blocking `connect` left for `SO_ERROR`.

<div class="ref-item" id="std-os-SO_EXCLUSIVEADDRUSE"><a class="ref-name" href="#std-os-SO_EXCLUSIVEADDRUSE">std.os.SO_EXCLUSIVEADDRUSE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L224" target="_blank" rel="noopener" title="std.os.SO_EXCLUSIVEADDRUSE on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.SO_EXCLUSIVEADDRUSE: i32
```

Windows only (`((int)(~SO_REUSEADDR))` = `-5`): prevents active port hijacking on listeners.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("SO_EXCLUSIVEADDRUSE = ${std.os.SO_EXCLUSIVEADDRUSE}\n")?
```

<div class="ref-item" id="std-os-SO_MARK"><a class="ref-name" href="#std-os-SO_MARK">std.os.SO_MARK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L231" target="_blank" rel="noopener" title="std.os.SO_MARK on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.SO_MARK: i32
```

Linux `SOL_SOCKET` option setting the netfilter/routing packet mark (`36`); `0` elsewhere.

<div class="ref-item" id="std-os-SO_NOSIGPIPE"><a class="ref-name" href="#std-os-SO_NOSIGPIPE">std.os.SO_NOSIGPIPE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L229" target="_blank" rel="noopener" title="std.os.SO_NOSIGPIPE on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.SO_NOSIGPIPE: i32
```

Darwin only: suppresses `SIGPIPE` per socket; Linux passes `std.os.MSG_NOSIGNAL` on `send`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("SO_NOSIGPIPE = ${std.os.SO_NOSIGPIPE} (0x${std.text.fmt_hex_u64(std.os.SO_NOSIGPIPE.to_u64(), 4)})\n")?
```

<div class="ref-item" id="std-os-SO_NWRITE"><a class="ref-name" href="#std-os-SO_NWRITE">std.os.SO_NWRITE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L638" target="_blank" rel="noopener" title="std.os.SO_NWRITE on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.SO_NWRITE: i32
```

Darwin only: bytes written and not yet acknowledged (`getsockopt`).

<div class="ref-item" id="std-os-SO_RCVBUF"><a class="ref-name" href="#std-os-SO_RCVBUF">std.os.SO_RCVBUF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L663" target="_blank" rel="noopener" title="std.os.SO_RCVBUF on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.SO_RCVBUF: i32
```

<div class="ref-item" id="std-os-SO_REUSEADDR"><a class="ref-name" href="#std-os-SO_REUSEADDR">std.os.SO_REUSEADDR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L220" target="_blank" rel="noopener" title="std.os.SO_REUSEADDR on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.SO_REUSEADDR: i32
```

<div class="ref-item" id="std-os-SO_REUSEPORT"><a class="ref-name" href="#std-os-SO_REUSEPORT">std.os.SO_REUSEPORT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L225" target="_blank" rel="noopener" title="std.os.SO_REUSEPORT on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.SO_REUSEPORT: i32
```

<div class="ref-item" id="std-os-SO_SNDBUF"><a class="ref-name" href="#std-os-SO_SNDBUF">std.os.SO_SNDBUF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L662" target="_blank" rel="noopener" title="std.os.SO_SNDBUF on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.SO_SNDBUF: i32
```

<div class="ref-item" id="std-os-SOCK_CLOEXEC"><a class="ref-name" href="#std-os-SOCK_CLOEXEC">std.os.SOCK_CLOEXEC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L216" target="_blank" rel="noopener" title="std.os.SOCK_CLOEXEC on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.SOCK_CLOEXEC: i32
```

Asked of `socket` itself so a fork or exec between the call and a `fcntl` cannot leak the socket.
Only Linux has the flag; XNU knows no `SOCK_CLOEXEC` and refuses any type with an unknown bit
set (`EPROTOTYPE`), so Darwin passes `0` here and `std.os.socket_of` marks the descriptor itself.

<div class="ref-item" id="std-os-SOCK_DGRAM"><a class="ref-name" href="#std-os-SOCK_DGRAM">std.os.SOCK_DGRAM</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L212" target="_blank" rel="noopener" title="std.os.SOCK_DGRAM on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.SOCK_DGRAM: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("SOCK_DGRAM = ${std.os.SOCK_DGRAM} (UDP)\n")?
```

<div class="ref-item" id="std-os-SOCK_NONBLOCK"><a class="ref-name" href="#std-os-SOCK_NONBLOCK">std.os.SOCK_NONBLOCK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L218" target="_blank" rel="noopener" title="std.os.SOCK_NONBLOCK on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.SOCK_NONBLOCK: i32
```

Asked of Linux `accept4` when a server wants a non-blocking peer socket atomically (`0` on Darwin/Windows).

<div class="ref-item" id="std-os-SOCK_STREAM"><a class="ref-name" href="#std-os-SOCK_STREAM">std.os.SOCK_STREAM</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L211" target="_blank" rel="noopener" title="std.os.SOCK_STREAM on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.SOCK_STREAM: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("SOCK_STREAM = ${std.os.SOCK_STREAM} (TCP or a Unix stream)\n")?
```

<div class="ref-item" id="std-os-SOL_SOCKET"><a class="ref-name" href="#std-os-SOL_SOCKET">std.os.SOL_SOCKET</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L219" target="_blank" rel="noopener" title="std.os.SOL_SOCKET on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.SOL_SOCKET: i32
```

<div class="ref-item" id="std-os-STATX_BLOCKS"><a class="ref-name" href="#std-os-STATX_BLOCKS">std.os.STATX_BLOCKS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/statx.blood#L77" target="_blank" rel="noopener" title="std.os.STATX_BLOCKS on GitHub">std/os/fd/statx.blood ↗</a></div>

```blood sig
pub const std.os.STATX_BLOCKS: u32
```

<div class="ref-item" id="std-os-STATX_BTIME"><a class="ref-name" href="#std-os-STATX_BTIME">std.os.STATX_BTIME</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/statx.blood#L78" target="_blank" rel="noopener" title="std.os.STATX_BTIME on GitHub">std/os/fd/statx.blood ↗</a></div>

```blood sig
pub const std.os.STATX_BTIME: u32
```

<div class="ref-item" id="std-os-STATX_INO"><a class="ref-name" href="#std-os-STATX_INO">std.os.STATX_INO</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/statx.blood#L75" target="_blank" rel="noopener" title="std.os.STATX_INO on GitHub">std/os/fd/statx.blood ↗</a></div>

```blood sig
pub const std.os.STATX_INO: u32
```

<div class="ref-item" id="std-os-STATX_LITE"><a class="ref-name" href="#std-os-STATX_LITE">std.os.STATX_LITE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/statx.blood#L79" target="_blank" rel="noopener" title="std.os.STATX_LITE on GitHub">std/os/fd/statx.blood ↗</a></div>

```blood sig
pub const std.os.STATX_LITE: u32
```

<div class="ref-item" id="std-os-STATX_LITE_MTIME"><a class="ref-name" href="#std-os-STATX_LITE_MTIME">std.os.STATX_LITE_MTIME</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/statx.blood#L80" target="_blank" rel="noopener" title="std.os.STATX_LITE_MTIME on GitHub">std/os/fd/statx.blood ↗</a></div>

```blood sig
pub const std.os.STATX_LITE_MTIME: u32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
let m = std.os.STATX_LITE_MTIME
std.sys.Stdio.write_out("STATX_LITE_MTIME = $m\n")?
std.sys.Stdio.write_out("asks for size: ${(m & std.os.STATX_SIZE) != 0}, mtime: ${(m & std.os.STATX_MTIME) != 0}\n")?
```

<div class="ref-item" id="std-os-STATX_MTIME"><a class="ref-name" href="#std-os-STATX_MTIME">std.os.STATX_MTIME</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/statx.blood#L74" target="_blank" rel="noopener" title="std.os.STATX_MTIME on GitHub">std/os/fd/statx.blood ↗</a></div>

```blood sig
pub const std.os.STATX_MTIME: u32
```

<div class="ref-item" id="std-os-STATX_NLINK"><a class="ref-name" href="#std-os-STATX_NLINK">std.os.STATX_NLINK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/statx.blood#L73" target="_blank" rel="noopener" title="std.os.STATX_NLINK on GitHub">std/os/fd/statx.blood ↗</a></div>

```blood sig
pub const std.os.STATX_NLINK: u32
```

<div class="ref-item" id="std-os-STATX_SIZE"><a class="ref-name" href="#std-os-STATX_SIZE">std.os.STATX_SIZE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/statx.blood#L76" target="_blank" rel="noopener" title="std.os.STATX_SIZE on GitHub">std/os/fd/statx.blood ↗</a></div>

```blood sig
pub const std.os.STATX_SIZE: u32
```

<div class="ref-item" id="std-os-STATX_TYPE"><a class="ref-name" href="#std-os-STATX_TYPE">std.os.STATX_TYPE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/statx.blood#L72" target="_blank" rel="noopener" title="std.os.STATX_TYPE on GitHub">std/os/fd/statx.blood ↗</a></div>

```blood sig
pub const std.os.STATX_TYPE: u32
```

Linux `statx(2)` field request mask bits (`<linux/stat.h>`).

<div class="ref-item" id="std-os-SYS_EPOLL_PWAIT2"><a class="ref-name" href="#std-os-SYS_EPOLL_PWAIT2">std.os.SYS_EPOLL_PWAIT2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood#L429" target="_blank" rel="noopener" title="std.os.SYS_EPOLL_PWAIT2 on GitHub">std/os/poll.blood ↗</a></div>

```blood sig
pub const std.os.SYS_EPOLL_PWAIT2: i64
```

Linux `SYS_epoll_pwait2` syscall number (`441` on both `x86_64` and `aarch64`, Linux >= 5.11).
Invoked through `syscall(2)` so Darwin `-O0` links carry no undefined `_epoll_pwait2` symbol.

<div class="ref-item" id="std-os-TCP_CONNECTION_INFO"><a class="ref-name" href="#std-os-TCP_CONNECTION_INFO">std.os.TCP_CONNECTION_INFO</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L668" target="_blank" rel="noopener" title="std.os.TCP_CONNECTION_INFO on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.TCP_CONNECTION_INFO: i32
```

<div class="ref-item" id="std-os-TCP_CORK"><a class="ref-name" href="#std-os-TCP_CORK">std.os.TCP_CORK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L649" target="_blank" rel="noopener" title="std.os.TCP_CORK on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.TCP_CORK: i32
```

Linux `IPPROTO_TCP` option to hold partial frames until uncorked (`3`); `0` elsewhere.

<div class="ref-item" id="std-os-TCP_DEFER_ACCEPT"><a class="ref-name" href="#std-os-TCP_DEFER_ACCEPT">std.os.TCP_DEFER_ACCEPT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L653" target="_blank" rel="noopener" title="std.os.TCP_DEFER_ACCEPT on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.TCP_DEFER_ACCEPT: i32
```

Linux `IPPROTO_TCP` listener option waking `accept` only once data arrives (`9`); `0` elsewhere.

<div class="ref-item" id="std-os-TCP_FASTOPEN"><a class="ref-name" href="#std-os-TCP_FASTOPEN">std.os.TCP_FASTOPEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L657" target="_blank" rel="noopener" title="std.os.TCP_FASTOPEN on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.TCP_FASTOPEN: i32
```

`IPPROTO_TCP` TCP Fast Open option (`23` Linux, `261` Darwin, `15` Windows).

<div class="ref-item" id="std-os-TCP_INFO"><a class="ref-name" href="#std-os-TCP_INFO">std.os.TCP_INFO</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L667" target="_blank" rel="noopener" title="std.os.TCP_INFO on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.TCP_INFO: i32
```

`getsockopt(IPPROTO_TCP, ..)` names for the connection's own counters: Linux's `struct tcp_info`,
Darwin's `struct tcp_connection_info`.

<div class="ref-item" id="std-os-TCP_NODELAY"><a class="ref-name" href="#std-os-TCP_NODELAY">std.os.TCP_NODELAY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L647" target="_blank" rel="noopener" title="std.os.TCP_NODELAY on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.TCP_NODELAY: i32
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("TCP_NODELAY = ${std.os.TCP_NODELAY} (set at level IPPROTO_TCP = ${std.os.IPPROTO_TCP})\n")?
```

<div class="ref-item" id="std-os-TCP_NOPUSH"><a class="ref-name" href="#std-os-TCP_NOPUSH">std.os.TCP_NOPUSH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L651" target="_blank" rel="noopener" title="std.os.TCP_NOPUSH on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.TCP_NOPUSH: i32
```

Darwin `IPPROTO_TCP` counterpart to `TCP_CORK` (`4`); `0` elsewhere.

<div class="ref-item" id="std-os-TCP_NOTSENT_LOWAT"><a class="ref-name" href="#std-os-TCP_NOTSENT_LOWAT">std.os.TCP_NOTSENT_LOWAT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L664" target="_blank" rel="noopener" title="std.os.TCP_NOTSENT_LOWAT on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.TCP_NOTSENT_LOWAT: i32
```

<div class="ref-item" id="std-os-TCP_QUICKACK"><a class="ref-name" href="#std-os-TCP_QUICKACK">std.os.TCP_QUICKACK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L655" target="_blank" rel="noopener" title="std.os.TCP_QUICKACK on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.TCP_QUICKACK: i32
```

Linux `IPPROTO_TCP` one-shot option disabling delayed ACK (`12`, non-sticky); `0` elsewhere.

<div class="ref-item" id="std-os-TEST_BIN_SUFFIX"><a class="ref-name" href="#std-os-TEST_BIN_SUFFIX">std.os.TEST_BIN_SUFFIX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood#L90" target="_blank" rel="noopener" title="std.os.TEST_BIN_SUFFIX on GitHub">std/os.blood ↗</a></div>

```blood sig
pub const std.os.TEST_BIN_SUFFIX: str
```

Test harness binary suffix for the target OS (`".exe"` on Windows, `".bin"` elsewhere).

<div class="ref-item" id="std-os-TIOCOUTQ"><a class="ref-name" href="#std-os-TIOCOUTQ">std.os.TIOCOUTQ</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L672" target="_blank" rel="noopener" title="std.os.TIOCOUTQ on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.TIOCOUTQ: u64
```

Bytes in the send queue: Linux answers `ioctl(TIOCOUTQ)`; Darwin has no `TIOCOUTQ` (it fails
`ENXIO`) and uses `SO_NWRITE` instead. `FIONREAD` works on Linux, Darwin,
and Windows (`0x4004667f` on Darwin & Windows).

<div class="ref-item" id="std-os-TLS_RECORD_ALERT"><a class="ref-name" href="#std-os-TLS_RECORD_ALERT">std.os.TLS_RECORD_ALERT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/ktls.blood#L89" target="_blank" rel="noopener" title="std.os.TLS_RECORD_ALERT on GitHub">std/os/ktls.blood ↗</a></div>

```blood sig
pub const std.os.TLS_RECORD_ALERT: u8
```

<div class="ref-item" id="std-os-TLS_RECORD_APPLICATION_DATA"><a class="ref-name" href="#std-os-TLS_RECORD_APPLICATION_DATA">std.os.TLS_RECORD_APPLICATION_DATA</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/ktls.blood#L91" target="_blank" rel="noopener" title="std.os.TLS_RECORD_APPLICATION_DATA on GitHub">std/os/ktls.blood ↗</a></div>

```blood sig
pub const std.os.TLS_RECORD_APPLICATION_DATA: u8
```

<div class="ref-item" id="std-os-TLS_RECORD_CHANGE_CIPHER_SPEC"><a class="ref-name" href="#std-os-TLS_RECORD_CHANGE_CIPHER_SPEC">std.os.TLS_RECORD_CHANGE_CIPHER_SPEC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/ktls.blood#L88" target="_blank" rel="noopener" title="std.os.TLS_RECORD_CHANGE_CIPHER_SPEC on GitHub">std/os/ktls.blood ↗</a></div>

```blood sig
pub const std.os.TLS_RECORD_CHANGE_CIPHER_SPEC: u8
```

TLS record content types (RFC 8446 §5.1).
Note: in TLS 1.3, `change_cipher_spec` (`20`) is only used for plaintext middlebox
compatibility framing and is not a valid encrypted inner content type.

<div class="ref-item" id="std-os-TLS_RECORD_HANDSHAKE"><a class="ref-name" href="#std-os-TLS_RECORD_HANDSHAKE">std.os.TLS_RECORD_HANDSHAKE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/ktls.blood#L90" target="_blank" rel="noopener" title="std.os.TLS_RECORD_HANDSHAKE on GitHub">std/os/ktls.blood ↗</a></div>

```blood sig
pub const std.os.TLS_RECORD_HANDSHAKE: u8
```

<div class="ref-item" id="std-os-UDP_GRO"><a class="ref-name" href="#std-os-UDP_GRO">std.os.UDP_GRO</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L661" target="_blank" rel="noopener" title="std.os.UDP_GRO on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.UDP_GRO: i32
```

Linux `IPPROTO_UDP` generic receive offload (GRO) toggle (`104`); `0` elsewhere.

<div class="ref-item" id="std-os-UDP_SEGMENT"><a class="ref-name" href="#std-os-UDP_SEGMENT">std.os.UDP_SEGMENT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood#L659" target="_blank" rel="noopener" title="std.os.UDP_SEGMENT on GitHub">std/os/net.blood ↗</a></div>

```blood sig
pub const std.os.UDP_SEGMENT: i32
```

Linux `IPPROTO_UDP` generic segmentation offload (GSO) segment size (`103`); `0` elsewhere.

<div class="ref-item" id="std-os-UNIX_PATH_MAX"><a class="ref-name" href="#std-os-UNIX_PATH_MAX">std.os.UNIX_PATH_MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/unix.blood#L17" target="_blank" rel="noopener" title="std.os.UNIX_PATH_MAX on GitHub">std/os/unix.blood ↗</a></div>

```blood sig
pub const std.os.UNIX_PATH_MAX: u64
```

Longest pathname a Unix-domain `sockaddr_un` carries with its trailing NUL: `107` on Linux
(`sun_path[108]`) and `103` on macOS (`sun_path[104]`); `0` on unsupported targets.

<div class="ref-item" id="std-os-UTIME_NOW"><a class="ref-name" href="#std-os-UTIME_NOW">std.os.UTIME_NOW</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L69" target="_blank" rel="noopener" title="std.os.UTIME_NOW on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub const std.os.UTIME_NOW: i64
```

Special `tv_nsec` for [`std.os.futimens`](std-os.html#std-os-futimens) / [`std.os.utimensat`](std-os.html#std-os-utimensat): set to the current time.

<div class="ref-item" id="std-os-UTIME_OMIT"><a class="ref-name" href="#std-os-UTIME_OMIT">std.os.UTIME_OMIT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L71" target="_blank" rel="noopener" title="std.os.UTIME_OMIT on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub const std.os.UTIME_OMIT: i64
```

Special `tv_nsec` for [`std.os.futimens`](std-os.html#std-os-futimens) / [`std.os.utimensat`](std-os.html#std-os-utimensat): leave the slot unchanged.

<div class="ref-item" id="std-os-WIN_FD_FLAG_APPEND"><a class="ref-name" href="#std-os-WIN_FD_FLAG_APPEND">std.os.WIN_FD_FLAG_APPEND</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/win_fd_table.blood#L895" target="_blank" rel="noopener" title="std.os.WIN_FD_FLAG_APPEND on GitHub">std/os/win_fd_table.blood ↗</a></div>

```blood sig
pub const std.os.WIN_FD_FLAG_APPEND: u32
```

Per-descriptor status flags stored in `WinFdSlot.state` bits `16..26`.

<div class="ref-item" id="std-os-WIN_FD_FLAG_NONBLOCK"><a class="ref-name" href="#std-os-WIN_FD_FLAG_NONBLOCK">std.os.WIN_FD_FLAG_NONBLOCK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/win_fd_table.blood#L896" target="_blank" rel="noopener" title="std.os.WIN_FD_FLAG_NONBLOCK on GitHub">std/os/win_fd_table.blood ↗</a></div>

```blood sig
pub const std.os.WIN_FD_FLAG_NONBLOCK: u32
```

<div class="ref-item" id="std-os-WIN_FD_FLAG_RDONLY"><a class="ref-name" href="#std-os-WIN_FD_FLAG_RDONLY">std.os.WIN_FD_FLAG_RDONLY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/win_fd_table.blood#L897" target="_blank" rel="noopener" title="std.os.WIN_FD_FLAG_RDONLY on GitHub">std/os/win_fd_table.blood ↗</a></div>

```blood sig
pub const std.os.WIN_FD_FLAG_RDONLY: u32
```

<div class="ref-item" id="std-os-WIN_FD_FLAG_RDWR"><a class="ref-name" href="#std-os-WIN_FD_FLAG_RDWR">std.os.WIN_FD_FLAG_RDWR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/win_fd_table.blood#L899" target="_blank" rel="noopener" title="std.os.WIN_FD_FLAG_RDWR on GitHub">std/os/win_fd_table.blood ↗</a></div>

```blood sig
pub const std.os.WIN_FD_FLAG_RDWR: u32
```

<div class="ref-item" id="std-os-WIN_FD_FLAG_STDIO"><a class="ref-name" href="#std-os-WIN_FD_FLAG_STDIO">std.os.WIN_FD_FLAG_STDIO</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/win_fd_table.blood#L900" target="_blank" rel="noopener" title="std.os.WIN_FD_FLAG_STDIO on GitHub">std/os/win_fd_table.blood ↗</a></div>

```blood sig
pub const std.os.WIN_FD_FLAG_STDIO: u32
```

<div class="ref-item" id="std-os-WIN_FD_FLAG_WRONLY"><a class="ref-name" href="#std-os-WIN_FD_FLAG_WRONLY">std.os.WIN_FD_FLAG_WRONLY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/win_fd_table.blood#L898" target="_blank" rel="noopener" title="std.os.WIN_FD_FLAG_WRONLY on GitHub">std/os/win_fd_table.blood ↗</a></div>

```blood sig
pub const std.os.WIN_FD_FLAG_WRONLY: u32
```

<div class="ref-item" id="std-os-WIN_FD_MAX"><a class="ref-name" href="#std-os-WIN_FD_MAX">std.os.WIN_FD_MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/win_fd_table.blood#L889" target="_blank" rel="noopener" title="std.os.WIN_FD_MAX on GitHub">std/os/win_fd_table.blood ↗</a></div>

```blood sig
pub const std.os.WIN_FD_MAX: u64
```

Maximum descriptor count supported by the Windows descriptor table (`65536`).

<div class="ref-item" id="std-os-WIN_INVALID_HANDLE"><a class="ref-name" href="#std-os-WIN_INVALID_HANDLE">std.os.WIN_INVALID_HANDLE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/win_fd_table.blood#L892" target="_blank" rel="noopener" title="std.os.WIN_INVALID_HANDLE on GitHub">std/os/win_fd_table.blood ↗</a></div>

```blood sig
pub const std.os.WIN_INVALID_HANDLE: u64
```

Win32 `INVALID_HANDLE_VALUE` (`(HANDLE)(LONG_PTR)-1`).

<div class="ref-item" id="std-os-X_OK"><a class="ref-name" href="#std-os-X_OK">std.os.X_OK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood#L76" target="_blank" rel="noopener" title="std.os.X_OK on GitHub">std/os/fd.blood ↗</a></div>

```blood sig
pub const std.os.X_OK: i32
```

`X_OK` for `faccessat(2)`: every execute bit that applies to the effective IDs.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.os.Errno, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("X_OK = ${std.os.X_OK}\n")?
```


## Trait implementations

<p class="ref-impls"><code id="std-os-Eq_for_BorrowedDirFd">std.Eq for std.os.BorrowedDirFd</code> <code id="std-os-Eq_for_BorrowedFd">std.Eq for std.os.BorrowedFd</code> <code id="std-os-Eq_for_CpuArch">std.Eq for std.os.CpuArch</code> <code id="std-os-Eq_for_DirPin">std.Eq for std.os.DirPin</code> <code id="std-os-Eq_for_Errno">std.Eq for std.os.Errno</code> <code id="std-os-Eq_for_KtlsCipher">Eq for std.os.KtlsCipher</code> <code id="std-os-Eq_for_KtlsDir">Eq for std.os.KtlsDir</code> <code id="std-os-Eq_for_KtlsOutcome">Eq for std.os.KtlsOutcome</code> <code id="std-os-Eq_for_KtlsRecv">Eq for std.os.KtlsRecv</code> <code id="std-os-Eq_for_Os">std.Eq for std.os.Os</code> <code id="std-os-Eq_for_RawDirent">std.Eq for std.os.RawDirent</code> <code id="std-os-Eq_for_UnixPeer">std.Eq for std.os.UnixPeer</code> <code id="std-os-Eq_for_WinFdKind">std.Eq for std.os.WinFdKind</code> <code id="std-os-Hash_for_Os">std.Hash for std.os.Os</code> <code id="std-os-Ord_for_Os">std.Ord for std.os.Os</code> <code id="std-os-Pack_for_Os">bind.Pack for std.os.Os</code> <code id="std-os-Show_for_BorrowedDirFd">std.Show for std.os.BorrowedDirFd</code> <code id="std-os-Show_for_BorrowedFd">std.Show for std.os.BorrowedFd</code> <code id="std-os-Show_for_DirPin">std.Show for std.os.DirPin</code> <code id="std-os-Show_for_Errno">std.Show for std.os.Errno</code> <code id="std-os-Show_for_KtlsCipher">Show for std.os.KtlsCipher</code> <code id="std-os-Show_for_KtlsDir">Show for std.os.KtlsDir</code> <code id="std-os-Show_for_KtlsOutcome">Show for std.os.KtlsOutcome</code> <code id="std-os-Show_for_Os">std.Show for std.os.Os</code> <code id="std-os-Show_for_RawDirent">std.Show for std.os.RawDirent</code> <code id="std-os-Show_for_UnixPeer">std.Show for std.os.UnixPeer</code> <code id="std-os-Show_for_WinFdKind">std.Show for std.os.WinFdKind</code> <code id="std-rt-Eq_for_WinFlockEntry">Eq for std.rt.WinFlockEntry</code> <code id="std-rt-Eq_for_WinFlockState">Eq for std.rt.WinFlockState</code> <code id="std-rt-Eq_for_WinFlockWait">Eq for std.rt.WinFlockWait</code> <code id="std-rt-Show_for_WinFlockEntry">Show for std.rt.WinFlockEntry</code> <code id="std-rt-Show_for_WinFlockState">Show for std.rt.WinFlockState</code> <code id="std-rt-Show_for_WinFlockWait">Show for std.rt.WinFlockWait</code></p>


## Files

| File | Items |
|---|---|
| [std/os.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/os.blood) | 82 |
| [std/os/errno_gen.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno_gen.blood) | 51 |
| [std/os/errno.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/os/errno.blood) | 2 |
| [std/os/fd.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd.blood) | 49 |
| [std/os/fd/dir.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dir.blood) | 68 |
| [std/os/fd/dirent.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/dirent.blood) | 17 |
| [std/os/fd/limits.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/limits.blood) | 3 |
| [std/os/fd/paths.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/paths.blood) | 19 |
| [std/os/fd/pin_pool.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/pin_pool.blood) | 10 |
| [std/os/fd/statx.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/os/fd/statx.blood) | 14 |
| [std/os/ktls.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/os/ktls.blood) | 21 |
| [std/os/net.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/os/net.blood) | 90 |
| [std/os/poll.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/os/poll.blood) | 121 |
| [std/os/unix.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/os/unix.blood) | 16 |
| [std/os/win_fd_table.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/os/win_fd_table.blood) | 30 |

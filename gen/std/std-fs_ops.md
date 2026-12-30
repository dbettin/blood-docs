---
title: std/fs_ops
description: TempFile and directory walks with reports.
---

`std/fs_ops` has 12 public items in blood 0.0.28. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="std-fs_ops-TempFile"><a class="ref-name" href="#std-fs_ops-TempFile">std.fs_ops.TempFile</a><a class="ref-of" href="#of-std-fs_ops-TempFile">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/fs_ops.blood#L206" target="_blank" rel="noopener" title="std.fs_ops.TempFile on GitHub">std/fs_ops.blood ↗</a></div>

```blood sig
pub linear struct std.fs_ops.TempFile
```

A scratch file this process owns: `TempFile.create` opens it exclusively (`0o600`, `O_EXCL`,
`O_CLOEXEC` on POSIX) under `std.sys.temp_dir_for` with an unpredictable OS-entropy nonce from
`std.sys.Fs.temp_seed`. `linear`, so forgetting `close` (keep on disk) or `remove` (close and
unlink) is a check error, and double-close / write-after-close cannot compile.

<div class="ref-members" id="of-std-fs_ops-TempFile">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-fs_ops-TempFile-close" data-of="std.fs_ops.TempFile"><a class="ref-name" href="#std-fs_ops-TempFile-close">std.fs_ops.TempFile.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/fs_ops.blood#L264" target="_blank" rel="noopener" title="std.fs_ops.TempFile.close on GitHub">std/fs_ops.blood ↗</a></div>

```blood sig
pub fn std.fs_ops.TempFile.close(move t: std.fs_ops.TempFile) needs { std.sys.Fs } fails { std.sys.IoError }
```

Consumes the temp file, closing its descriptor via `std.sys.Fs.close` and keeping it on disk at
`path` for the owner to read or remove; any close error propagates as `std.sys.IoError`. Because
`TempFile` is `linear`, double-close and write-after-close cannot compile.

<div class="ref-item" id="std-fs_ops-TempFile-create" data-of="std.fs_ops.TempFile"><a class="ref-name" href="#std-fs_ops-TempFile-create">std.fs_ops.TempFile.create</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/fs_ops.blood#L226" target="_blank" rel="noopener" title="std.fs_ops.TempFile.create on GitHub">std/fs_ops.blood ↗</a></div>

```blood sig
pub fn std.fs_ops.TempFile.create(prefix: str) -> std.fs_ops.TempFile needs { std.sys.Env, std.sys.Fs } fails { std.sys.IoError }
```

Creates an empty scratch file under `std.sys.temp_dir_for` (POSIX `TMPDIR` or `/tmp`; Windows
`TEMP`/`TMP`/`TMPDIR` or `%SystemRoot%\Temp`), opened exclusively through
`std.sys.Fs.open_mode_os` with `std.sys.OpenHow.CreateNew` and mode `0o600` (`O_CLOEXEC` on
POSIX), seeded via `std.sys.Fs.temp_seed`. `prefix` must be a single leaf name (no `/`, `\\`,
NUL, `.`, or `..`), else fails `std.sys.IoError` with kind `Invalid`; exhausting 64 seeded
attempts fails `std.sys.IoError` with kind `Exists`.

<div class="ref-item" id="std-fs_ops-TempFile-path" data-of="std.fs_ops.TempFile"><a class="ref-name" href="#std-fs_ops-TempFile-path">std.fs_ops.TempFile.path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/fs_ops.blood#L252" target="_blank" rel="noopener" title="std.fs_ops.TempFile.path on GitHub">std/fs_ops.blood ↗</a></div>

```blood sig
pub fn std.fs_ops.TempFile.path(t: std.fs_ops.TempFile) -> str
```

The path of the file this temp file created.

<div class="ref-item" id="std-fs_ops-TempFile-remove" data-of="std.fs_ops.TempFile"><a class="ref-name" href="#std-fs_ops-TempFile-remove">std.fs_ops.TempFile.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/fs_ops.blood#L271" target="_blank" rel="noopener" title="std.fs_ops.TempFile.remove on GitHub">std/fs_ops.blood ↗</a></div>

```blood sig
pub fn std.fs_ops.TempFile.remove(move t: std.fs_ops.TempFile) needs { std.sys.Fs }
```

Consumes the temp file, closing its descriptor and unlinking `path` via `std.sys.Fs`; close and
remove failures are swallowed so cleanup never leaves the `linear` value unconsumed.

<div class="ref-item" id="std-fs_ops-TempFile-write_all" data-of="std.fs_ops.TempFile"><a class="ref-name" href="#std-fs_ops-TempFile-write_all">std.fs_ops.TempFile.write_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/fs_ops.blood#L257" target="_blank" rel="noopener" title="std.fs_ops.TempFile.write_all on GitHub">std/fs_ops.blood ↗</a></div>

```blood sig
pub fn std.fs_ops.TempFile.write_all(t: std.fs_ops.TempFile, bytes: [u8]) needs { std.sys.Fs } fails { std.sys.IoError }
```

Appends `bytes` to the temp file's descriptor via `std.sys.Fs.write_all`, failing `std.sys.IoError`.

</div>

<div class="ref-item" id="std-fs_ops-WalkEntry"><a class="ref-name" href="#std-fs_ops-WalkEntry">std.fs_ops.WalkEntry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/fs_ops.blood#L40" target="_blank" rel="noopener" title="std.fs_ops.WalkEntry on GitHub">std/fs_ops.blood ↗</a></div>

```blood sig
pub struct std.fs_ops.WalkEntry { path: str, is_dir: bool, depth: u32 }
```

One entry `std.fs_ops.walk_dir` found below the directory it started from: the full `path`,
whether it is a directory (`is_dir`), and how many components below the start it sits
(`depth`, 1 for a direct child). A symbolic link is an entry, never a directory to enter, so
a tree holding a link back to itself still walks once.

<div class="ref-item" id="std-fs_ops-WalkReport"><a class="ref-name" href="#std-fs_ops-WalkReport">std.fs_ops.WalkReport</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/fs_ops.blood#L49" target="_blank" rel="noopener" title="std.fs_ops.WalkReport on GitHub">std/fs_ops.blood ↗</a></div>

```blood sig
pub struct std.fs_ops.WalkReport { entries: std.Vec<WalkEntry>, skipped: std.Vec<str> }
```

One walk's answer: `entries` in [`std.fs_ops.walk_dir`](std-fs_ops.html#std-fs_ops-walk_dir) order, and `skipped` — the child
directories the walk could not list (permission denied, or gone before it could be read) and
therefore did not descend into. `skipped` is empty for a walk that read everything.


## Functions

<div class="ref-item" id="std-fs_ops-ensure_parent"><a class="ref-name" href="#std-fs_ops-ensure_parent">std.fs_ops.ensure_parent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/fs_ops.blood#L10" target="_blank" rel="noopener" title="std.fs_ops.ensure_parent on GitHub">std/fs_ops.blood ↗</a></div>

```blood sig
pub fn std.fs_ops.ensure_parent(path: str) needs { std.os.Libc } fails { std.os.Errno }
```

Creates every missing parent directory of `path` via `std.os.mkdir_all`, fast-pathing an
already-existing real directory with a single `lstat`. Rejects paths containing embedded NUL
with `EINVAL`. Paths with no parent to create (`"file.txt"`, `"./file.txt"`, `"/"`, `""`,
`"C:\\top.txt"`, `"C:\\"`) are a no-op.

<div class="ref-item" id="std-fs_ops-walk_dir"><a class="ref-name" href="#std-fs_ops-walk_dir">std.fs_ops.walk_dir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/fs_ops.blood#L137" target="_blank" rel="noopener" title="std.fs_ops.walk_dir on GitHub">std/fs_ops.blood ↗</a></div>

```blood sig
pub fn std.fs_ops.walk_dir(root: str) -> Vec<std.fs_ops.WalkEntry> needs { std.sys.Fs } fails { std.sys.IoError }
```

Every entry below the directory at `root`, depth first and deterministic: a directory's
children come in name order, and each directory is listed before its contents, so two walks
of one tree answer the same vector. `root` itself is not an entry; its children have depth 1.
Entry paths are joined with [`std.path.join_in`](std-path.html#std-path-join_in); on Windows, trailing non-root separators are
trimmed via [`std.path.win_trim_end`](std-path.html#std-path-win_trim_end) first (preserving root and prefix bytes, and keeping `/`
literal in verbatim `\\?\` paths), so `walk_dir("dir/")` matches `walk_dir("dir")`.
Symbolic links are listed and never followed. A `root` that cannot be listed fails
`IoError`; a child directory the walk cannot list is skipped, and
[`std.fs_ops.walk_dir_report`](std-fs_ops.html#std-fs_ops-walk_dir_report) names the ones it was.

<div class="ref-item" id="std-fs_ops-walk_dir_report"><a class="ref-name" href="#std-fs_ops-walk_dir_report">std.fs_ops.walk_dir_report</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/fs_ops.blood#L145" target="_blank" rel="noopener" title="std.fs_ops.walk_dir_report on GitHub">std/fs_ops.blood ↗</a></div>

```blood sig
pub fn std.fs_ops.walk_dir_report(root: str) -> std.fs_ops.WalkReport needs { std.sys.Fs } fails { std.sys.IoError }
```

[`std.fs_ops.walk_dir`](std-fs_ops.html#std-fs_ops-walk_dir) and the child directories it could not list, so a caller reporting a
walk of a whole tree names the parts it never saw instead of guessing why entries are
missing. A `root` that cannot be listed still fails `IoError`.

<div class="ref-item" id="std-fs_ops-write_atomic"><a class="ref-name" href="#std-fs_ops-write_atomic">std.fs_ops.write_atomic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/fs_ops.blood#L32" target="_blank" rel="noopener" title="std.fs_ops.write_atomic on GitHub">std/fs_ops.blood ↗</a></div>

```blood sig
pub fn std.fs_ops.write_atomic(path: str, bytes: [u8]) needs { std.os.Libc } fails { std.os.Errno }
```

Atomically writes `bytes` to `path` via a sibling `O_EXCL` temp file, flush, and rename
(`std.os.save_atomic`), so readers see either the old contents or the complete new contents.


## Files

| File | Items |
|---|---|
| [std/fs_ops.blood](https://github.com/anomalyco/blood/blob/v0.0.28/std/fs_ops.blood) | 12 |

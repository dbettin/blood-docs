---
title: watch
description: Watches a directory tree for changes, also from C. 100 public items.
---

```sh
blood pkg add watch
```

This page has the README from [pkg/watch](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/watch) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

| Package | What it does |
|---|---|
| `watch` | Watches a directory tree for changes, also from C. |
| `watch.cabi` | Watches a directory tree for changes, also from C. |

The recursive filesystem watcher behind a live file index, in pure Blood with **zero C files on
every OS**. Linux uses `inotify` + `epoll`, Windows uses `ReadDirectoryChangesExW` (with
automatic per-root fallback to `ReadDirectoryChangesW`) + a private IOCP, and macOS uses
`FSEvents` on a serial `dispatch` queue, all routed through `std/sys/pal/watch.blood` and
`std/sys/pal/watch/{linux,linux_guard,windows,darwin}.blood` under `std.sys.Fs` (plus
`std.os.Libc` for the Linux raw-descriptor helpers and `Watch`/`LinuxWatch` I/O operations).

## Architecture

- **`std/sys/pal/watch.blood` and `std/sys/pal/watch/{linux,linux_guard,windows,darwin}.blood`**:
  shared constants and types (including `LinuxWatch*` and `WinWatch*`) plus
  `LinuxInotifySys`/`WinWatchSys` extern services live in `std/sys/pal/watch.blood`, while the
  target-guarded primitives live in `linux.blood` + `linux_guard.blood` (Linux), `darwin.blood`
  (macOS, including `DarwinWatchRecord`/`DarwinWatchHandles`/`DarwinWatchCtx`/`DarwinWatchSys`),
  and `windows.blood` (Windows) — Linux (`inotify` + `epoll`), macOS
  (`CoreServices`/`CoreFoundation` resolved with `dlopen`/`dlsym`, so a shared library still
  links only `libSystem`: `FSEventStreamCreate`/`SetDispatchQueue`/`Start`/`FlushSync`/`Stop`/
  `Invalidate`/`Release`, `dispatch_queue_create`/`dispatch_sync_f`/`dispatch_release`,
  `CFStringCreateWithBytes`/`CFArrayCreate`/`CFRelease`, and the `FSEvents` callback called
  through `@indirect`), and Windows (`CreateIoCompletionPort`, `GetQueuedCompletionStatusEx`,
  `ReadDirectoryChangesExW`/`W`, `CancelIoEx`, `GetOverlappedResult`,
  `GetFinalPathNameByHandleW`, `CreateFileW`, `GetFileInformationByHandle`, `CloseHandle`,
  `GetLastError`) PAL plus 64B-aligned pinned `OVERLAPPED` + 63 KiB (`64512` B) notify cells
  (`std.rt.cell_alloc_aligned`).
- **`pkg/watch/darwin.blood`**: O(1) root attach (one `FSEvents` stream per root, so a subtree
  costs one subscription instead of a watch per directory), one pinned 4096-record ring per stream
  written by the framework's callback and drained on the calling thread (an ordinary 400–2000-file
  burst arrives whole), roots canonicalized with `F_GETPATH` on their own descriptor — the kernel
  reports the on-disk case and Unicode form (`MyDir` for `mydir`, the NFC APFS stores for an NFD
  spelling) and never the caller's spelling, which `Fs.resolve` keeps — ancestor-prefix
  `walk.Ignore` pruning, the two halves of a rename decided by `lstat`, and `@parcel/watcher` kind
  parity: `ItemCreated | ItemModified` (`0x19100`) is sticky on the first write to a file that
  existed before the stream started as well as on a file born while watching, so the entry's birth
  time against the stream's start decides create from update (a rename keeps its birth time, so the
  rename bit is read first). `RootChanged` reports the root once as an overflow and retires its
  stream, which `FSEvents` never fills again once the directory moves. Teardown is zero-UAF:
  `FSEventStreamStop` → `Invalidate` → `Release` per stream, one `dispatch_sync_f` no-op as a
  barrier, then the rings are freed and the queue released.
- **`pkg/watch/watch.blood`**: shared `Watch`, `Config`, monotonic non-reused `u32` root
  IDs, per-root `walk.Ignore`, last-event-wins `Coalescer`, overflow queue, deadline-exact
  `next_batch`, and backend dispatch.
- **`pkg/watch/linux.blood`** + **`pkg/watch/slab.blood`**: `DirSlab` directory table of 16-byte
  `DirRec` entries with an open-addressed `wd -> dir` index, an open-addressed `(parent, name) -> id`
  lookup table, and intrusive per-parent child lists for `O(|subtree|)` walks.
- **`pkg/watch/windows.blood`**: O(1) root attach (one kernel handle per root), pure
  `FILE_NOTIFY_EXTENDED_INFORMATION` / `FILE_NOTIFY_INFORMATION` parsers, UTF-16LE decoding with
  lone-surrogate replacement (`U+FFFD`), ancestor-prefix `walk.Ignore` pruning, parent-directory
  `MODIFIED` suppression, `:stream` ADS filtering, `STATUS_NOTIFY_ENUM_DIR` overflow recovery,
  root delete / silent root-rename handling, and zero-UAF `CancelIoEx` + IOCP drain teardown.
- **`pkg/watch/cabi/ffi.blood`** (nested `watch.cabi` package): OS-agnostic C11 `@export` wire ABI
  (`blood_watch_*`), providing `std.os.Libc`, `std.sys.SystemFs`, and `std.sys.Clock.Live` across
  `blood_watch_open`, `blood_watch_next`, `blood_watch_count` (handle release), and
  `blood_watch_close`.

## API

```blood show
let cfg: watch.Config = watch.Config.opencode()
let w: watch.Watch = watch.Watch.open(move cfg)?
defer watch.Watch.close(move w)
let _root: Option<u32> = w.attach("/repo")
let batch: Vec<watch.Event> = []
let over: Vec<watch.Overflow> = []
while true {
    let n: u64 = w.next_batch(mut batch, 1000)?
    let _ = w.take_overflow(mut over)
    for e in batch {
        // e.path, e.kind is Create | Update | Delete
    }
    batch.clear()
}
```

- `Watch` is `linear` and must be consumed on every path via `watch.Watch.close(move w)`
  (`needs { std.os.Libc, std.sys.Fs }`), so register `defer watch.Watch.close(move w)` immediately
  after `Watch.open`.
- `Watch.count()` reports live kernel watches (`DirSlab.count()` on Linux; live attached root
  handles on Windows; live `FSEvents` streams on macOS).
- `Watch.next_batch` enforces the caller deadline before spinning on pending coalesced events
  (returning `0` at deadline with pending events intact), performs one nonblocking pump when
  `wait_ms == 0`, and wakes immediately on overflow.

## Tests

```sh
blood check pkg/watch/ && blood lint pkg/watch/
BLOOD_RT_SCRUB=1 BLOOD_RT_NOCACHE=1 blood test pkg/watch/
blood-dev ci refusals --suite watch --blood path/to/blood  # each fixture must be refused, outside the checkout
```

`refusals/` holds code `blood check` must refuse (unloaded here): reaching the PAL's private
`dlsym` wrapper or `DarwinWatchHandles` fields, forging or passing a raw `u64` for a
`DarwinWatchCtx` or `WinWatchCell`, stopping or freeing a stream or cell without `std.sys.Fs`,
and calling Linux descriptor helpers without `std.os.Libc`.

## C11 ABI

```c
uint32_t blood_watch_abi_version(void);
uint64_t blood_watch_open(const uint8_t *root_ptr, size_t root_len, uint32_t coalesce_ms,
                          const uint8_t *ignore_ptr, size_t ignore_len);  /* 0 on failure */
int64_t  blood_watch_next(uint64_t handle, uint32_t timeout_ms,
                          uint8_t *out_ptr, size_t out_len);  /* bytes written, -1 bad handle */
int32_t  blood_watch_count(uint64_t handle);  /* -1 for a handle that is not live */
void     blood_watch_close(uint64_t handle);  /* safe on 0 and on an already-closed handle */
```

Build as a shared library with:
`blood build pkg/watch/cabi --cdylib -o libbloodwatch.so --emit-header blood_watch.h`
(or `--target x86_64-pc-windows-msvc` for `blood_watch.dll`).

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="watch-Coalescer"><a class="ref-name" href="#watch-Coalescer">watch.Coalescer</a><a class="ref-of" href="#of-watch-Coalescer">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/watch.blood#L85" target="_blank" rel="noopener" title="watch.Coalescer on GitHub">pkg/watch/watch.blood ↗</a></div>

```blood sig
pub struct watch.Coalescer
```

Per-path last-event-wins coalescer. Paths live in one byte arena; the open-addressed table
stores `entry index + 1` (zero is empty), and an intrusive doubly-linked list keeps batches
deterministic while advancing entries whose effective kind changes (or on repeat deletes).

<div class="ref-members" id="of-watch-Coalescer">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="watch-Coalescer-flush" data-of="watch.Coalescer"><a class="ref-name" href="#watch-Coalescer-flush">watch.Coalescer.flush</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/watch.blood#L309" target="_blank" rel="noopener" title="watch.Coalescer.flush on GitHub">pkg/watch/watch.blood ↗</a></div>

```blood sig
pub fn watch.Coalescer.flush(mut c: Coalescer, mut out: Vec<Event>) -> u64
```

Moves every pending path into `out` as an owned `Event` and empties the window.

<div class="ref-item" id="watch-Coalescer-len" data-of="watch.Coalescer"><a class="ref-name" href="#watch-Coalescer-len">watch.Coalescer.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/watch.blood#L116" target="_blank" rel="noopener" title="watch.Coalescer.len on GitHub">pkg/watch/watch.blood ↗</a></div>

```blood sig
pub fn watch.Coalescer.len(c: Coalescer) -> u64
```

<div class="ref-item" id="watch-Coalescer-new" data-of="watch.Coalescer"><a class="ref-name" href="#watch-Coalescer-new">watch.Coalescer.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/watch.blood#L96" target="_blank" rel="noopener" title="watch.Coalescer.new on GitHub">pkg/watch/watch.blood ↗</a></div>

```blood sig
pub fn watch.Coalescer.new() -> Coalescer
```

<div class="ref-item" id="watch-Coalescer-record" data-of="watch.Coalescer"><a class="ref-name" href="#watch-Coalescer-record">watch.Coalescer.record</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/watch.blood#L256" target="_blank" rel="noopener" title="watch.Coalescer.record on GitHub">pkg/watch/watch.blood ↗</a></div>

```blood sig
pub fn watch.Coalescer.record(mut c: Coalescer, now: u64, window_ns: u64, path: [u8], kind: Kind)
```

Records `path` with `kind`. A repeat inside the window merges the kind; an absorbed
`Create` + `Update` (or duplicate `Create` / `Update`) keeps its slot unless an ancestor was
recreated or recreate-advanced after it, while a kind change or repeat `Delete` moves the entry
to the tail so a later delete never precedes earlier child events. Each path still keeps at most
one slot per window (a delete-and-recreate of the same path merges to the later kind).

</div>

<div class="ref-item" id="watch-Config"><a class="ref-name" href="#watch-Config">watch.Config</a><a class="ref-of" href="#of-watch-Config">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/watch.blood#L30" target="_blank" rel="noopener" title="watch.Config on GitHub">pkg/watch/watch.blood ↗</a></div>

```blood sig
pub struct watch.Config { ignore: std.Vec<str>, coalesce_ms: u64, gitignore: bool }
```

The watcher's configuration. `ignore` is a `walk.Ignore` rule list (gitignore syntax:
a bare `node_modules` matches that segment at any depth, `*.tmp` matches a leaf), applied
identically across attach and event filtering.

- `gitignore: bool`: Load the root's `.gitignore` and `.ignore` on top of `ignore` at attach time.

<div class="ref-members" id="of-watch-Config">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="watch-Config-new" data-of="watch.Config"><a class="ref-name" href="#watch-Config-new">watch.Config.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/watch.blood#L37" target="_blank" rel="noopener" title="watch.Config.new on GitHub">pkg/watch/watch.blood ↗</a></div>

```blood sig
pub fn watch.Config.new() -> Config
```

<div class="ref-item" id="watch-Config-opencode" data-of="watch.Config"><a class="ref-name" href="#watch-Config-opencode">watch.Config.opencode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/watch.blood#L43" target="_blank" rel="noopener" title="watch.Config.opencode on GitHub">pkg/watch/watch.blood ↗</a></div>

```blood sig
pub fn watch.Config.opencode() -> Config
```

OpenCode's exact ignore set (`FSUtil.ignoreGlobs`): the five directory names its brace
glob stands for, plus the same 50 ms window `@parcel/watcher` uses.

</div>

<div class="ref-item" id="watch-Core"><a class="ref-name" href="#watch-Core">watch.Core</a><a class="ref-of" href="#of-watch-Core">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/watch.blood#L378" target="_blank" rel="noopener" title="watch.Core on GitHub">pkg/watch/watch.blood ↗</a></div>

```blood sig
pub struct watch.Core
```

Shared OS-independent state owned by `Watch` and passed into backend operations.

<div class="ref-members" id="of-watch-Core">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="watch-Core-add_root_ignore" data-of="watch.Core"><a class="ref-name" href="#watch-Core-add_root_ignore">watch.Core.add_root_ignore</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/watch.blood#L407" target="_blank" rel="noopener" title="watch.Core.add_root_ignore on GitHub">pkg/watch/watch.blood ↗</a></div>

```blood sig
pub fn watch.Core.add_root_ignore(mut c: Core, root_id: u32, root_path: str) needs { std.sys.Fs }
```

<div class="ref-item" id="watch-Core-alloc_root_id" data-of="watch.Core"><a class="ref-name" href="#watch-Core-alloc_root_id">watch.Core.alloc_root_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/watch.blood#L401" target="_blank" rel="noopener" title="watch.Core.alloc_root_id on GitHub">pkg/watch/watch.blood ↗</a></div>

```blood sig
pub fn watch.Core.alloc_root_id(mut c: Core) -> u32
```

<div class="ref-item" id="watch-Core-forget_root" data-of="watch.Core"><a class="ref-name" href="#watch-Core-forget_root">watch.Core.forget_root</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/watch.blood#L413" target="_blank" rel="noopener" title="watch.Core.forget_root on GitHub">pkg/watch/watch.blood ↗</a></div>

```blood sig
pub fn watch.Core.forget_root(mut c: Core, root_id: u32)
```

Forgets the ignore rules attached to `root_id`: a root whose directory moved is detached, its id
never speaks again, and a later attach of the same path allocates a fresh one.

<div class="ref-item" id="watch-Core-is_ignored" data-of="watch.Core"><a class="ref-name" href="#watch-Core-is_ignored">watch.Core.is_ignored</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/watch.blood#L440" target="_blank" rel="noopener" title="watch.Core.is_ignored on GitHub">pkg/watch/watch.blood ↗</a></div>

```blood sig
pub fn watch.Core.is_ignored(c: Core, root_id: u32, rel: [u8], is_dir: bool) -> bool
```

<div class="ref-item" id="watch-Core-is_ignored_ancestors" data-of="watch.Core"><a class="ref-name" href="#watch-Core-is_ignored_ancestors">watch.Core.is_ignored_ancestors</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/watch.blood#L465" target="_blank" rel="noopener" title="watch.Core.is_ignored_ancestors on GitHub">pkg/watch/watch.blood ↗</a></div>

```blood sig
pub fn watch.Core.is_ignored_ancestors(c: Core, root_id: u32, rel: [u8], is_dir: bool) -> bool
```

<div class="ref-item" id="watch-Core-new" data-of="watch.Core"><a class="ref-name" href="#watch-Core-new">watch.Core.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/watch.blood#L388" target="_blank" rel="noopener" title="watch.Core.new on GitHub">pkg/watch/watch.blood ↗</a></div>

```blood sig
pub fn watch.Core.new(move cfg: Config) -> Core
```

<div class="ref-item" id="watch-Core-push_overflow" data-of="watch.Core"><a class="ref-name" href="#watch-Core-push_overflow">watch.Core.push_overflow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/watch.blood#L480" target="_blank" rel="noopener" title="watch.Core.push_overflow on GitHub">pkg/watch/watch.blood ↗</a></div>

```blood sig
pub fn watch.Core.push_overflow(mut c: Core, root_id: u32)
```

<div class="ref-item" id="watch-Core-record" data-of="watch.Core"><a class="ref-name" href="#watch-Core-record">watch.Core.record</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/watch.blood#L476" target="_blank" rel="noopener" title="watch.Core.record on GitHub">pkg/watch/watch.blood ↗</a></div>

```blood sig
pub fn watch.Core.record(mut c: Core, now: u64, path: [u8], kind: Kind)
```

</div>

<div class="ref-item" id="watch-DarwinWatch"><a class="ref-name" href="#watch-DarwinWatch">watch.DarwinWatch</a><a class="ref-of" href="#of-watch-DarwinWatch">9 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/darwin.blood#L41" target="_blank" rel="noopener" title="watch.DarwinWatch on GitHub">pkg/watch/darwin.blood ↗</a></div>

```blood sig
pub struct watch.DarwinWatch
```

Owned macOS backend state: the framework handles (`None` once closed), one stream per root, the
raw-byte paths each stream has announced (in the same order as `roots`), and the two scratch
buffers a record is walked through.

<div class="ref-members" id="of-watch-DarwinWatch">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="watch-DarwinWatch-attach" data-of="watch.DarwinWatch"><a class="ref-name" href="#watch-DarwinWatch-attach">watch.DarwinWatch.attach</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/darwin.blood#L160" target="_blank" rel="noopener" title="watch.DarwinWatch.attach on GitHub">pkg/watch/darwin.blood ↗</a></div>

```blood sig
pub fn watch.DarwinWatch.attach(mut dw: DarwinWatch, mut core: Core, root_arg: str) -> Option<u32> needs { std.sys.Fs }
```

<div class="ref-item" id="watch-DarwinWatch-check_root_moves" data-of="watch.DarwinWatch"><a class="ref-name" href="#watch-DarwinWatch-check_root_moves">watch.DarwinWatch.check_root_moves</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/darwin.blood#L561" target="_blank" rel="noopener" title="watch.DarwinWatch.check_root_moves on GitHub">pkg/watch/darwin.blood ↗</a></div>

```blood sig
pub fn watch.DarwinWatch.check_root_moves(dw: DarwinWatch, mut core: Core)
```

Nothing to poll: `FSEvents` reports the root's move itself, as `RootChanged`, which `emit`
turns into the root's overflow and `pump` follows by retiring the stream.

<div class="ref-item" id="watch-DarwinWatch-close" data-of="watch.DarwinWatch"><a class="ref-name" href="#watch-DarwinWatch-close">watch.DarwinWatch.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/darwin.blood#L569" target="_blank" rel="noopener" title="watch.DarwinWatch.close on GitHub">pkg/watch/darwin.blood ↗</a></div>

```blood sig
pub fn watch.DarwinWatch.close(mut dw: DarwinWatch) needs { std.sys.Fs }
```

Zero-UAF, idempotent teardown: clears `dw.h` once, stops and lets go every stream, meets the
serial queue with one synchronous no-op (so no callback the framework already dispatched can
still be running), and only then frees the pinned rings, releases the queue and closes the pipe.

<div class="ref-item" id="watch-DarwinWatch-count" data-of="watch.DarwinWatch"><a class="ref-name" href="#watch-DarwinWatch-count">watch.DarwinWatch.count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/darwin.blood#L59" target="_blank" rel="noopener" title="watch.DarwinWatch.count on GitHub">pkg/watch/darwin.blood ↗</a></div>

```blood sig
pub fn watch.DarwinWatch.count(dw: DarwinWatch) -> u64
```

<div class="ref-item" id="watch-DarwinWatch-open" data-of="watch.DarwinWatch"><a class="ref-name" href="#watch-DarwinWatch-open">watch.DarwinWatch.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/darwin.blood#L49" target="_blank" rel="noopener" title="watch.DarwinWatch.open on GitHub">pkg/watch/darwin.blood ↗</a></div>

```blood sig
pub fn watch.DarwinWatch.open() -> DarwinWatch needs { std.sys.Fs } fails { std.sys.IoError }
```

<div class="ref-item" id="watch-DarwinWatch-overflow" data-of="watch.DarwinWatch"><a class="ref-name" href="#watch-DarwinWatch-overflow">watch.DarwinWatch.overflow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/darwin.blood#L543" target="_blank" rel="noopener" title="watch.DarwinWatch.overflow on GitHub">pkg/watch/darwin.blood ↗</a></div>

```blood sig
pub fn watch.DarwinWatch.overflow(mut dw: DarwinWatch, mut core: Core) needs { std.sys.Fs }
```

Reports one `Overflow` per live root. An `FSEvents` stream keeps delivering after the
kernel drops a batch, so there is nothing to re-arm: the consumer rescans.

<div class="ref-item" id="watch-DarwinWatch-poll_once" data-of="watch.DarwinWatch"><a class="ref-name" href="#watch-DarwinWatch-poll_once">watch.DarwinWatch.poll_once</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/darwin.blood#L535" target="_blank" rel="noopener" title="watch.DarwinWatch.poll_once on GitHub">pkg/watch/darwin.blood ↗</a></div>

```blood sig
pub fn watch.DarwinWatch.poll_once(mut dw: DarwinWatch, mut core: Core, timeout_ns: u64) -> u64 needs { std.os.Libc, std.sys.Fs, std.sys.Clock } fails { std.sys.IoError }
```

<div class="ref-item" id="watch-DarwinWatch-pump" data-of="watch.DarwinWatch"><a class="ref-name" href="#watch-DarwinWatch-pump">watch.DarwinWatch.pump</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/darwin.blood#L491" target="_blank" rel="noopener" title="watch.DarwinWatch.pump on GitHub">pkg/watch/darwin.blood ↗</a></div>

```blood sig
pub fn watch.DarwinWatch.pump(mut dw: DarwinWatch, mut core: Core) -> u64 needs { std.os.Libc, std.sys.Fs, std.sys.Clock }
```

<div class="ref-item" id="watch-DarwinWatch-rescan" data-of="watch.DarwinWatch"><a class="ref-name" href="#watch-DarwinWatch-rescan">watch.DarwinWatch.rescan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/darwin.blood#L554" target="_blank" rel="noopener" title="watch.DarwinWatch.rescan on GitHub">pkg/watch/darwin.blood ↗</a></div>

```blood sig
pub fn watch.DarwinWatch.rescan(dw: DarwinWatch) -> u64
```

Nothing to re-arm: `FSEvents` watches a subtree by subscription, and a dropped batch arrives as
an event flag rather than as a watch that has to be installed again.

</div>

<div class="ref-item" id="watch-DirSlab"><a class="ref-name" href="#watch-DirSlab">watch.DirSlab</a><a class="ref-of" href="#of-watch-DirSlab">22 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/slab.blood#L194" target="_blank" rel="noopener" title="watch.DirSlab on GitHub">pkg/watch/slab.blood ↗</a></div>

```blood sig
pub struct watch.DirSlab
```

The directory table: name bytes in one arena plus a flat record vector. Ids are dense `u32`s
and freed ids are reused, so a churning tree does not grow the record vector without bound.

<div class="ref-members" id="of-watch-DirSlab">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="watch-DirSlab-add" data-of="watch.DirSlab"><a class="ref-name" href="#watch-DirSlab-add">watch.DirSlab.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/slab.blood#L782" target="_blank" rel="noopener" title="watch.DirSlab.add on GitHub">pkg/watch/slab.blood ↗</a></div>

```blood sig
pub fn watch.DirSlab.add(mut s: DirSlab, parent: u32, name: [u8], flags: u16, wd: i32) -> u32
```

Adds a directory record and indexes its watch descriptor (when `wd >= 0`).

<div class="ref-item" id="watch-DirSlab-add_root" data-of="watch.DirSlab"><a class="ref-name" href="#watch-DirSlab-add_root">watch.DirSlab.add_root</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/slab.blood#L822" target="_blank" rel="noopener" title="watch.DirSlab.add_root on GitHub">pkg/watch/slab.blood ↗</a></div>

```blood sig
pub fn watch.DirSlab.add_root(mut s: DirSlab, path: [u8], wd: i32) -> u32
```

Adds a root directory (its name is the absolute root path).

<div class="ref-item" id="watch-DirSlab-clear_seen" data-of="watch.DirSlab"><a class="ref-name" href="#watch-DirSlab-clear_seen">watch.DirSlab.clear_seen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/slab.blood#L757" target="_blank" rel="noopener" title="watch.DirSlab.clear_seen on GitHub">pkg/watch/slab.blood ↗</a></div>

```blood sig
pub fn watch.DirSlab.clear_seen(mut s: DirSlab, root: u32)
```

Clears the reachability mark on `root` and every live record below it before a re-arm via
`O(|subtree|)` BFS over the slab's intrusive child lists (allocation-free when `root` is a leaf).

<div class="ref-item" id="watch-DirSlab-count" data-of="watch.DirSlab"><a class="ref-name" href="#watch-DirSlab-count">watch.DirSlab.count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/slab.blood#L572" target="_blank" rel="noopener" title="watch.DirSlab.count on GitHub">pkg/watch/slab.blood ↗</a></div>

```blood sig
pub fn watch.DirSlab.count(s: DirSlab) -> u64
```

Number of live directories (tombstones and free slots excluded).

<div class="ref-item" id="watch-DirSlab-depth" data-of="watch.DirSlab"><a class="ref-name" href="#watch-DirSlab-depth">watch.DirSlab.depth</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/slab.blood#L1013" target="_blank" rel="noopener" title="watch.DirSlab.depth on GitHub">pkg/watch/slab.blood ↗</a></div>

```blood sig
pub fn watch.DirSlab.depth(s: DirSlab, id: u32) -> u64
```

How many records the path of `id` has, itself included, so a root alone is `1`. A broken or
over-deep chain answers `MAX_PATH_DEPTH`, which makes a new child below it refuse.

<div class="ref-item" id="watch-DirSlab-detach" data-of="watch.DirSlab"><a class="ref-name" href="#watch-DirSlab-detach">watch.DirSlab.detach</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/slab.blood#L872" target="_blank" rel="noopener" title="watch.DirSlab.detach on GitHub">pkg/watch/slab.blood ↗</a></div>

```blood sig
pub fn watch.DirSlab.detach(mut s: DirSlab, id: u32) -> bool
```

Frees a record: unlinks its watch descriptor, empties the slot, and queues the id for reuse.
The kernel owns the inotify watch, so no `inotify_rm_watch` happens here.

<div class="ref-item" id="watch-DirSlab-dir_of_wd" data-of="watch.DirSlab"><a class="ref-name" href="#watch-DirSlab-dir_of_wd">watch.DirSlab.dir_of_wd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/slab.blood#L933" target="_blank" rel="noopener" title="watch.DirSlab.dir_of_wd on GitHub">pkg/watch/slab.blood ↗</a></div>

```blood sig
pub fn watch.DirSlab.dir_of_wd(s: DirSlab, wd: i32) -> Option<u32>
```

<div class="ref-item" id="watch-DirSlab-dirs_of_wd" data-of="watch.DirSlab"><a class="ref-name" href="#watch-DirSlab-dirs_of_wd">watch.DirSlab.dirs_of_wd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/slab.blood#L936" target="_blank" rel="noopener" title="watch.DirSlab.dirs_of_wd on GitHub">pkg/watch/slab.blood ↗</a></div>

```blood sig
pub fn watch.DirSlab.dirs_of_wd(s: DirSlab, wd: i32, mut out: Vec<u32>)
```

Writes every live record bound to `wd` into `out` in registration order (clearing `out` first).

<div class="ref-item" id="watch-DirSlab-find_child" data-of="watch.DirSlab"><a class="ref-name" href="#watch-DirSlab-find_child">watch.DirSlab.find_child</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/slab.blood#L923" target="_blank" rel="noopener" title="watch.DirSlab.find_child on GitHub">pkg/watch/slab.blood ↗</a></div>

```blood sig
pub fn watch.DirSlab.find_child(s: DirSlab, parent: u32, name: [u8]) -> Option<u32>
```

<div class="ref-item" id="watch-DirSlab-is_descendant" data-of="watch.DirSlab"><a class="ref-name" href="#watch-DirSlab-is_descendant">watch.DirSlab.is_descendant</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/slab.blood#L1007" target="_blank" rel="noopener" title="watch.DirSlab.is_descendant on GitHub">pkg/watch/slab.blood ↗</a></div>

```blood sig
pub fn watch.DirSlab.is_descendant(s: DirSlab, id: u32, anc: u32) -> bool
```

Whether `id` is `anc` itself or sits anywhere below it, walking `parent` links. Answers false
for a freed record or a chain that never reaches `anc` within `MAX_PATH_DEPTH`.

<div class="ref-item" id="watch-DirSlab-is_live" data-of="watch.DirSlab"><a class="ref-name" href="#watch-DirSlab-is_live">watch.DirSlab.is_live</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/slab.blood#L578" target="_blank" rel="noopener" title="watch.DirSlab.is_live on GitHub">pkg/watch/slab.blood ↗</a></div>

```blood sig
pub fn watch.DirSlab.is_live(s: DirSlab, id: u32) -> bool
```

<div class="ref-item" id="watch-DirSlab-mark_seen" data-of="watch.DirSlab"><a class="ref-name" href="#watch-DirSlab-mark_seen">watch.DirSlab.mark_seen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/slab.blood#L594" target="_blank" rel="noopener" title="watch.DirSlab.mark_seen on GitHub">pkg/watch/slab.blood ↗</a></div>

```blood sig
pub fn watch.DirSlab.mark_seen(mut s: DirSlab, id: u32)
```

<div class="ref-item" id="watch-DirSlab-move_to" data-of="watch.DirSlab"><a class="ref-name" href="#watch-DirSlab-move_to">watch.DirSlab.move_to</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/slab.blood#L828" target="_blank" rel="noopener" title="watch.DirSlab.move_to on GitHub">pkg/watch/slab.blood ↗</a></div>

```blood sig
pub fn watch.DirSlab.move_to(mut s: DirSlab, id: u32, new_parent: u32, new_name: [u8]) -> bool
```

Re-points a live directory at a new parent and name, keeping its children's ids valid. This is
the whole rename cost: one record write plus one name copy.

<div class="ref-item" id="watch-DirSlab-name" data-of="watch.DirSlab"><a class="ref-name" href="#watch-DirSlab-name">watch.DirSlab.name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/slab.blood#L583" target="_blank" rel="noopener" title="watch.DirSlab.name on GitHub">pkg/watch/slab.blood ↗</a></div>

```blood sig
pub fn watch.DirSlab.name(s: DirSlab, id: u32) -> [u8]
```

<div class="ref-item" id="watch-DirSlab-new" data-of="watch.DirSlab"><a class="ref-name" href="#watch-DirSlab-new">watch.DirSlab.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/slab.blood#L223" target="_blank" rel="noopener" title="watch.DirSlab.new on GitHub">pkg/watch/slab.blood ↗</a></div>

```blood sig
pub fn watch.DirSlab.new() -> DirSlab
```

<div class="ref-item" id="watch-DirSlab-record" data-of="watch.DirSlab"><a class="ref-name" href="#watch-DirSlab-record">watch.DirSlab.record</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/slab.blood#L575" target="_blank" rel="noopener" title="watch.DirSlab.record on GitHub">pkg/watch/slab.blood ↗</a></div>

```blood sig
pub fn watch.DirSlab.record(s: DirSlab, id: u32) -> DirRec
```

<div class="ref-item" id="watch-DirSlab-root_of" data-of="watch.DirSlab"><a class="ref-name" href="#watch-DirSlab-root_of">watch.DirSlab.root_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/slab.blood#L1087" target="_blank" rel="noopener" title="watch.DirSlab.root_of on GitHub">pkg/watch/slab.blood ↗</a></div>

```blood sig
pub fn watch.DirSlab.root_of(s: DirSlab, id: u32) -> u32
```

The topmost ancestor id of `id`, or `NO_DIR` when the chain is broken.

<div class="ref-item" id="watch-DirSlab-seen" data-of="watch.DirSlab"><a class="ref-name" href="#watch-DirSlab-seen">watch.DirSlab.seen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/slab.blood#L590" target="_blank" rel="noopener" title="watch.DirSlab.seen on GitHub">pkg/watch/slab.blood ↗</a></div>

```blood sig
pub fn watch.DirSlab.seen(s: DirSlab, id: u32) -> bool
```

Whether the last re-arm walk reached this record.

<div class="ref-item" id="watch-DirSlab-set_wd" data-of="watch.DirSlab"><a class="ref-name" href="#watch-DirSlab-set_wd">watch.DirSlab.set_wd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/slab.blood#L860" target="_blank" rel="noopener" title="watch.DirSlab.set_wd on GitHub">pkg/watch/slab.blood ↗</a></div>

```blood sig
pub fn watch.DirSlab.set_wd(mut s: DirSlab, id: u32, wd: i32) -> bool
```

Associates an already-allocated record with a kernel watch descriptor.

<div class="ref-item" id="watch-DirSlab-write_child_path" data-of="watch.DirSlab"><a class="ref-name" href="#watch-DirSlab-write_child_path">watch.DirSlab.write_child_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/slab.blood#L1052" target="_blank" rel="noopener" title="watch.DirSlab.write_child_path on GitHub">pkg/watch/slab.blood ↗</a></div>

```blood sig
pub fn watch.DirSlab.write_child_path(s: DirSlab, id: u32, name: [u8], mut out: std.bytes.Bytes) -> bool
```

Rebuilds `id`'s path and appends `name` below it: the absolute path of a child before that
child has a record of its own, so an attach walk and an event emit name it the same way.

<div class="ref-item" id="watch-DirSlab-write_path" data-of="watch.DirSlab"><a class="ref-name" href="#watch-DirSlab-write_path">watch.DirSlab.write_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/slab.blood#L1021" target="_blank" rel="noopener" title="watch.DirSlab.write_path on GitHub">pkg/watch/slab.blood ↗</a></div>

```blood sig
pub fn watch.DirSlab.write_path(s: DirSlab, id: u32, mut out: std.bytes.Bytes) -> bool
```

Rebuilds the absolute path of `id` into `out`. Returns false when an ancestor is
missing or the tree is deeper than `MAX_PATH_DEPTH` (the path is then truncated).

<div class="ref-item" id="watch-DirSlab-write_rel" data-of="watch.DirSlab"><a class="ref-name" href="#watch-DirSlab-write_rel">watch.DirSlab.write_rel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/slab.blood#L1060" target="_blank" rel="noopener" title="watch.DirSlab.write_rel on GitHub">pkg/watch/slab.blood ↗</a></div>

```blood sig
pub fn watch.DirSlab.write_rel(s: DirSlab, id: u32, root: u32, mut out: std.bytes.Bytes) -> bool
```

Rebuilds the root-relative path of `id` into `out` (no leading slash, empty for the
root itself). Used for the ignore matcher and for the event payload.

</div>

<div class="ref-item" id="watch-Event"><a class="ref-name" href="#watch-Event">watch.Event</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/watch.blood#L15" target="_blank" rel="noopener" title="watch.Event on GitHub">pkg/watch/watch.blood ↗</a></div>

```blood sig
pub struct watch.Event { path: str, kind: Kind }
```

One coalesced change: an absolute path and its last-observed kind inside the window.

<div class="ref-item" id="watch-LinuxWatch"><a class="ref-name" href="#watch-LinuxWatch">watch.LinuxWatch</a><a class="ref-of" href="#of-watch-LinuxWatch">12 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/linux.blood#L319" target="_blank" rel="noopener" title="watch.LinuxWatch on GitHub">pkg/watch/linux.blood ↗</a></div>

```blood sig
pub struct watch.LinuxWatch
```

Owned Linux backend state: one `inotify` fd, one `epoll` fd, `DirSlab`, and scratch buffers.

<div class="ref-members" id="of-watch-LinuxWatch">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="watch-LinuxWatch-attach" data-of="watch.LinuxWatch"><a class="ref-name" href="#watch-LinuxWatch-attach">watch.LinuxWatch.attach</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/linux/walk.blood#L4" target="_blank" rel="noopener" title="watch.LinuxWatch.attach on GitHub">pkg/watch/linux/walk.blood ↗</a></div>

```blood sig
pub fn watch.LinuxWatch.attach(mut lw: LinuxWatch, mut core: Core, root_arg: str) -> Option<u32> needs { std.os.Libc, std.sys.Fs }
```

<div class="ref-item" id="watch-LinuxWatch-close" data-of="watch.LinuxWatch"><a class="ref-name" href="#watch-LinuxWatch-close">watch.LinuxWatch.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/linux.blood#L663" target="_blank" rel="noopener" title="watch.LinuxWatch.close on GitHub">pkg/watch/linux.blood ↗</a></div>

```blood sig
pub fn watch.LinuxWatch.close(mut lw: LinuxWatch) needs { std.os.Libc, std.sys.Fs }
```

<div class="ref-item" id="watch-LinuxWatch-count" data-of="watch.LinuxWatch"><a class="ref-name" href="#watch-LinuxWatch-count">watch.LinuxWatch.count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/linux.blood#L444" target="_blank" rel="noopener" title="watch.LinuxWatch.count on GitHub">pkg/watch/linux.blood ↗</a></div>

```blood sig
pub fn watch.LinuxWatch.count(lw: LinuxWatch) -> u64
```

<div class="ref-item" id="watch-LinuxWatch-drop_subtree" data-of="watch.LinuxWatch"><a class="ref-name" href="#watch-LinuxWatch-drop_subtree">watch.LinuxWatch.drop_subtree</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/linux/rename.blood#L729" target="_blank" rel="noopener" title="watch.LinuxWatch.drop_subtree on GitHub">pkg/watch/linux/rename.blood ↗</a></div>

```blood sig
pub fn watch.LinuxWatch.drop_subtree(mut lw: LinuxWatch, id: u32) needs { std.os.Libc, std.sys.Fs }
```

<div class="ref-item" id="watch-LinuxWatch-ingest" data-of="watch.LinuxWatch"><a class="ref-name" href="#watch-LinuxWatch-ingest">watch.LinuxWatch.ingest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/linux/events.blood#L556" target="_blank" rel="noopener" title="watch.LinuxWatch.ingest on GitHub">pkg/watch/linux/events.blood ↗</a></div>

```blood sig
pub fn watch.LinuxWatch.ingest(mut lw: LinuxWatch, mut core: Core, filled: [u8]) -> u64 needs { std.os.Libc, std.sys.Fs, std.sys.Clock }
```

<div class="ref-item" id="watch-LinuxWatch-needs_recovery" data-of="watch.LinuxWatch"><a class="ref-name" href="#watch-LinuxWatch-needs_recovery">watch.LinuxWatch.needs_recovery</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/linux.blood#L447" target="_blank" rel="noopener" title="watch.LinuxWatch.needs_recovery on GitHub">pkg/watch/linux.blood ↗</a></div>

```blood sig
pub fn watch.LinuxWatch.needs_recovery(lw: LinuxWatch) -> bool
```

<div class="ref-item" id="watch-LinuxWatch-new_dir" data-of="watch.LinuxWatch"><a class="ref-name" href="#watch-LinuxWatch-new_dir">watch.LinuxWatch.new_dir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/linux/walk.blood#L398" target="_blank" rel="noopener" title="watch.LinuxWatch.new_dir on GitHub">pkg/watch/linux/walk.blood ↗</a></div>

```blood sig
pub fn watch.LinuxWatch.new_dir(mut lw: LinuxWatch, mut core: Core, pub_root: u32, slab_root: u32, parent: u32, name: [u8]) -> Option<u32> needs { std.os.Libc, std.sys.Fs }
```

<div class="ref-item" id="watch-LinuxWatch-open" data-of="watch.LinuxWatch"><a class="ref-name" href="#watch-LinuxWatch-open">watch.LinuxWatch.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/linux.blood#L395" target="_blank" rel="noopener" title="watch.LinuxWatch.open on GitHub">pkg/watch/linux.blood ↗</a></div>

```blood sig
pub fn watch.LinuxWatch.open() -> LinuxWatch needs { std.os.Libc, std.sys.Fs } fails { std.sys.IoError }
```

<div class="ref-item" id="watch-LinuxWatch-overflow" data-of="watch.LinuxWatch"><a class="ref-name" href="#watch-LinuxWatch-overflow">watch.LinuxWatch.overflow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/linux/recovery.blood#L714" target="_blank" rel="noopener" title="watch.LinuxWatch.overflow on GitHub">pkg/watch/linux/recovery.blood ↗</a></div>

```blood sig
pub fn watch.LinuxWatch.overflow(mut lw: LinuxWatch, mut core: Core) needs { std.os.Libc, std.sys.Fs }
```

<div class="ref-item" id="watch-LinuxWatch-poll_once" data-of="watch.LinuxWatch"><a class="ref-name" href="#watch-LinuxWatch-poll_once">watch.LinuxWatch.poll_once</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/linux/recovery.blood#L188" target="_blank" rel="noopener" title="watch.LinuxWatch.poll_once on GitHub">pkg/watch/linux/recovery.blood ↗</a></div>

```blood sig
pub fn watch.LinuxWatch.poll_once(mut lw: LinuxWatch, mut core: Core, timeout_ns: u64) -> u64 needs { std.os.Libc, std.sys.Fs, std.sys.Clock } fails { std.sys.IoError }
```

<div class="ref-item" id="watch-LinuxWatch-pump" data-of="watch.LinuxWatch"><a class="ref-name" href="#watch-LinuxWatch-pump">watch.LinuxWatch.pump</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/linux/recovery.blood#L142" target="_blank" rel="noopener" title="watch.LinuxWatch.pump on GitHub">pkg/watch/linux/recovery.blood ↗</a></div>

```blood sig
pub fn watch.LinuxWatch.pump(mut lw: LinuxWatch, mut core: Core, expect_data: bool) -> u64 needs { std.os.Libc, std.sys.Fs, std.sys.Clock } fails { std.sys.IoError }
```

Drains every queued event. `expect_data` is set when `epoll` has just reported the descriptor
readable: an empty first read then means the inotify descriptor was closed underneath the
watcher (a stray `close_range`, a double close, a reused number) rather than a drained queue.
The Linux PAL collapses every `read` errno into `-1`, so an empty first read is checked
against the descriptor's identity as well: a dead watcher fails instead of idling at
`0 events` forever.

<div class="ref-item" id="watch-LinuxWatch-rescan" data-of="watch.LinuxWatch"><a class="ref-name" href="#watch-LinuxWatch-rescan">watch.LinuxWatch.rescan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/linux/recovery.blood#L718" target="_blank" rel="noopener" title="watch.LinuxWatch.rescan on GitHub">pkg/watch/linux/recovery.blood ↗</a></div>

```blood sig
pub fn watch.LinuxWatch.rescan(mut lw: LinuxWatch, mut core: Core) -> u64 needs { std.os.Libc, std.sys.Fs }
```

</div>

<div class="ref-item" id="watch-Overflow"><a class="ref-name" href="#watch-Overflow">watch.Overflow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/watch.blood#L23" target="_blank" rel="noopener" title="watch.Overflow on GitHub">pkg/watch/watch.blood ↗</a></div>

```blood sig
pub struct watch.Overflow { root_id: u32 }
```

Emitted once per root after the kernel dropped events (or a watched root was moved). The
consumer must rescan the root because dropped events cannot be replayed.

<div class="ref-item" id="watch-Watch"><a class="ref-name" href="#watch-Watch">watch.Watch</a><a class="ref-of" href="#of-watch-Watch">11 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/watch.blood#L493" target="_blank" rel="noopener" title="watch.Watch on GitHub">pkg/watch/watch.blood ↗</a></div>

```blood sig
pub linear struct watch.Watch
```

One recursive filesystem watcher over any number of roots.

<div class="ref-members" id="of-watch-Watch">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="watch-Watch-attach" data-of="watch.Watch"><a class="ref-name" href="#watch-Watch-attach">watch.Watch.attach</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/watch.blood#L569" target="_blank" rel="noopener" title="watch.Watch.attach on GitHub">pkg/watch/watch.blood ↗</a></div>

```blood sig
pub fn watch.Watch.attach(mut w: Watch, root_arg: str) -> Option<u32> needs { std.os.Libc, std.sys.Fs }
```

Attaches `root_arg` recursively and returns its non-reused `u32` root id, or `.None` when the
path cannot be watched (missing, not a directory, or kernel refusal).

<div class="ref-item" id="watch-Watch-close" data-of="watch.Watch"><a class="ref-name" href="#watch-Watch-close">watch.Watch.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/watch.blood#L724" target="_blank" rel="noopener" title="watch.Watch.close on GitHub">pkg/watch/watch.blood ↗</a></div>

```blood sig
pub fn watch.Watch.close(move w: Watch) needs { std.os.Libc, std.sys.Fs }
```

Closes all kernel handles and frees all backend resources, consuming the watcher.

<div class="ref-item" id="watch-Watch-count" data-of="watch.Watch"><a class="ref-name" href="#watch-Watch-count">watch.Watch.count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/watch.blood#L550" target="_blank" rel="noopener" title="watch.Watch.count on GitHub">pkg/watch/watch.blood ↗</a></div>

```blood sig
pub fn watch.Watch.count(w: Watch) -> u64
```

Number of live watched entries (`DirSlab.count()` live slab records on Linux, counting each
overlapping root's record separately; attached `FSEvents` streams on macOS; live attached root
handles on Windows).

<div class="ref-item" id="watch-Watch-is_ignored" data-of="watch.Watch"><a class="ref-name" href="#watch-Watch-is_ignored">watch.Watch.is_ignored</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/watch.blood#L563" target="_blank" rel="noopener" title="watch.Watch.is_ignored on GitHub">pkg/watch/watch.blood ↗</a></div>

```blood sig
pub fn watch.Watch.is_ignored(w: Watch, root_id: u32, rel: [u8], is_dir: bool) -> bool
```

Whether `rel` is ignored under `root_id`'s matcher.

<div class="ref-item" id="watch-Watch-next_batch" data-of="watch.Watch"><a class="ref-name" href="#watch-Watch-next_batch">watch.Watch.next_batch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/watch.blood#L667" target="_blank" rel="noopener" title="watch.Watch.next_batch on GitHub">pkg/watch/watch.blood ↗</a></div>

```blood sig
pub fn watch.Watch.next_batch(mut w: Watch, mut out: Vec<Event>, wait_ms: u64) -> u64 needs { std.os.Libc, std.sys.Fs, std.sys.Clock } fails { std.sys.IoError }
```

Blocks up to `wait_ms` for changes, then returns at most one coalesced batch in `out`.
Checks the caller deadline BEFORE spinning on pending events (returning `0` at deadline with
pending events intact), permits one nonblocking pump when `wait_ms == 0`, attempts pending
backend recovery before flushing a ready batch (returning `0` if recovery remains pending),
and wakes immediately on overflow.

<div class="ref-item" id="watch-Watch-open" data-of="watch.Watch"><a class="ref-name" href="#watch-Watch-open">watch.Watch.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/watch.blood#L500" target="_blank" rel="noopener" title="watch.Watch.open on GitHub">pkg/watch/watch.blood ↗</a></div>

```blood sig
pub fn watch.Watch.open(move cfg: Config) -> Watch needs { std.os.Libc, std.sys.Fs } fails { std.sys.IoError }
```

Opens a watcher for the current OS (`inotify` + `epoll` on Linux, `FSEvents` on macOS,
`ReadDirectoryChangesExW`/`W` + private IOCP on Windows, `ENOSYS` on unsupported OSes).

<div class="ref-item" id="watch-Watch-overflow" data-of="watch.Watch"><a class="ref-name" href="#watch-Watch-overflow">watch.Watch.overflow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/watch.blood#L596" target="_blank" rel="noopener" title="watch.Watch.overflow on GitHub">pkg/watch/watch.blood ↗</a></div>

```blood sig
pub fn watch.Watch.overflow(mut w: Watch) needs { std.os.Libc, std.sys.Fs }
```

Re-arms every live root and reports one `Overflow` per live root (on Windows, a failed
re-arm increments `watch_errors` and retires a dead root without emitting `Kind.Delete`).

<div class="ref-item" id="watch-Watch-pump" data-of="watch.Watch"><a class="ref-name" href="#watch-Watch-pump">watch.Watch.pump</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/watch.blood#L581" target="_blank" rel="noopener" title="watch.Watch.pump on GitHub">pkg/watch/watch.blood ↗</a></div>

```blood sig
pub fn watch.Watch.pump(mut w: Watch) -> u64 needs { std.os.Libc, std.sys.Fs, std.sys.Clock } fails { std.sys.IoError }
```

Drains already-queued kernel events without blocking. Fails when the backend's kernel
descriptor is no longer usable, instead of reporting a healthy `0` for a dead watcher.

<div class="ref-item" id="watch-Watch-rescan" data-of="watch.Watch"><a class="ref-name" href="#watch-Watch-rescan">watch.Watch.rescan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/watch.blood#L608" target="_blank" rel="noopener" title="watch.Watch.rescan on GitHub">pkg/watch/watch.blood ↗</a></div>

```blood sig
pub fn watch.Watch.rescan(mut w: Watch) -> u64 needs { std.os.Libc, std.sys.Fs, std.sys.Clock }
```

Re-arms every live root without reporting a healthy overflow (on Windows, a failed re-arm
still retires a dead root or queues `Overflow` and increments `watch_errors`). Returns
the directory records newly added (always `0` on Windows, which holds one handle per root).

<div class="ref-item" id="watch-Watch-take_overflow" data-of="watch.Watch"><a class="ref-name" href="#watch-Watch-take_overflow">watch.Watch.take_overflow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/watch.blood#L619" target="_blank" rel="noopener" title="watch.Watch.take_overflow on GitHub">pkg/watch/watch.blood ↗</a></div>

```blood sig
pub fn watch.Watch.take_overflow(mut w: Watch, mut out: Vec<Overflow>) -> u64
```

Moves every reported overflow into `out`, returning how many roots need a rescan.

<div class="ref-item" id="watch-Watch-watch_errors" data-of="watch.Watch"><a class="ref-name" href="#watch-Watch-watch_errors">watch.Watch.watch_errors</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/watch.blood#L560" target="_blank" rel="noopener" title="watch.Watch.watch_errors on GitHub">pkg/watch/watch.blood ↗</a></div>

```blood sig
pub fn watch.Watch.watch_errors(w: Watch) -> u64
```

</div>

<div class="ref-item" id="watch-WdTable"><a class="ref-name" href="#watch-WdTable">watch.WdTable</a><a class="ref-of" href="#of-watch-WdTable">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/slab.blood#L69" target="_blank" rel="noopener" title="watch.WdTable on GitHub">pkg/watch/slab.blood ↗</a></div>

```blood sig
pub struct watch.WdTable
```

A power-of-two open-addressed `i32 -> u32` table, 8 bytes per slot: far smaller than a
hashed `Map` and allocation-free on lookup.

<div class="ref-members" id="of-watch-WdTable">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="watch-WdTable-get" data-of="watch.WdTable"><a class="ref-name" href="#watch-WdTable-get">watch.WdTable.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/slab.blood#L90" target="_blank" rel="noopener" title="watch.WdTable.get on GitHub">pkg/watch/slab.blood ↗</a></div>

```blood sig
pub fn watch.WdTable.get(t: WdTable, wd: i32) -> Option<u32>
```

<div class="ref-item" id="watch-WdTable-grow" data-of="watch.WdTable"><a class="ref-name" href="#watch-WdTable-grow">watch.WdTable.grow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/slab.blood#L116" target="_blank" rel="noopener" title="watch.WdTable.grow on GitHub">pkg/watch/slab.blood ↗</a></div>

```blood sig
pub fn watch.WdTable.grow(mut t: WdTable)
```

Rehashes `t` to clear tombstones, keeping the same capacity when live `count` is low and
doubling otherwise (guarded against `u64` overflow).

<div class="ref-item" id="watch-WdTable-len" data-of="watch.WdTable"><a class="ref-name" href="#watch-WdTable-len">watch.WdTable.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/slab.blood#L190" target="_blank" rel="noopener" title="watch.WdTable.len on GitHub">pkg/watch/slab.blood ↗</a></div>

```blood sig
pub fn watch.WdTable.len(t: WdTable) -> u64
```

<div class="ref-item" id="watch-WdTable-new" data-of="watch.WdTable"><a class="ref-name" href="#watch-WdTable-new">watch.WdTable.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/slab.blood#L80" target="_blank" rel="noopener" title="watch.WdTable.new on GitHub">pkg/watch/slab.blood ↗</a></div>

```blood sig
pub fn watch.WdTable.new() -> WdTable
```

<div class="ref-item" id="watch-WdTable-put" data-of="watch.WdTable"><a class="ref-name" href="#watch-WdTable-put">watch.WdTable.put</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/slab.blood#L142" target="_blank" rel="noopener" title="watch.WdTable.put on GitHub">pkg/watch/slab.blood ↗</a></div>

```blood sig
pub fn watch.WdTable.put(mut t: WdTable, wd: i32, dir: u32)
```

<div class="ref-item" id="watch-WdTable-remove" data-of="watch.WdTable"><a class="ref-name" href="#watch-WdTable-remove">watch.WdTable.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/slab.blood#L170" target="_blank" rel="noopener" title="watch.WdTable.remove on GitHub">pkg/watch/slab.blood ↗</a></div>

```blood sig
pub fn watch.WdTable.remove(mut t: WdTable, wd: i32) -> Option<u32>
```

</div>

<div class="ref-item" id="watch-WinWatch"><a class="ref-name" href="#watch-WinWatch">watch.WinWatch</a><a class="ref-of" href="#of-watch-WinWatch">9 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/windows.blood#L334" target="_blank" rel="noopener" title="watch.WinWatch on GitHub">pkg/watch/windows.blood ↗</a></div>

```blood sig
pub struct watch.WinWatch
```

Owned Windows backend state: one private IOCP, attached root slots, and reusable buffers.

<div class="ref-members" id="of-watch-WinWatch">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="watch-WinWatch-attach" data-of="watch.WinWatch"><a class="ref-name" href="#watch-WinWatch-attach">watch.WinWatch.attach</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/windows.blood#L417" target="_blank" rel="noopener" title="watch.WinWatch.attach on GitHub">pkg/watch/windows.blood ↗</a></div>

```blood sig
pub fn watch.WinWatch.attach(mut ww: WinWatch, mut core: Core, root_arg: str) -> Option<u32> needs { std.sys.Fs }
```

<div class="ref-item" id="watch-WinWatch-check_root_moves" data-of="watch.WinWatch"><a class="ref-name" href="#watch-WinWatch-check_root_moves">watch.WinWatch.check_root_moves</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/windows.blood#L735" target="_blank" rel="noopener" title="watch.WinWatch.check_root_moves on GitHub">pkg/watch/windows.blood ↗</a></div>

```blood sig
pub fn watch.WinWatch.check_root_moves(mut ww: WinWatch, mut core: Core) needs { std.sys.Fs, std.sys.Clock }
```

Checks `GetFinalPathNameByHandleW` on every live root once per active batch/poll; a moved
root emits `Overflow` and cleanly cancels/drains/closes its directory handle.

<div class="ref-item" id="watch-WinWatch-close" data-of="watch.WinWatch"><a class="ref-name" href="#watch-WinWatch-close">watch.WinWatch.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/windows.blood#L889" target="_blank" rel="noopener" title="watch.WinWatch.close on GitHub">pkg/watch/windows.blood ↗</a></div>

```blood sig
pub fn watch.WinWatch.close(mut ww: WinWatch) needs { std.sys.Fs }
```

Zero-UAF teardown: marks every root stopping, cancels every in-flight overlapped request,
drains IOCP with `INFINITE` until every `in_flight` clears (even when `CancelIoEx` returns
`ERROR_NOT_FOUND`), then closes every directory handle, frees every pinned cell, and closes
the IOCP handle. Leaks a pinned cell only if IOCP itself fails to drain.

<div class="ref-item" id="watch-WinWatch-count" data-of="watch.WinWatch"><a class="ref-name" href="#watch-WinWatch-count">watch.WinWatch.count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/windows.blood#L370" target="_blank" rel="noopener" title="watch.WinWatch.count on GitHub">pkg/watch/windows.blood ↗</a></div>

```blood sig
pub fn watch.WinWatch.count(ww: WinWatch) -> u64
```

<div class="ref-item" id="watch-WinWatch-open" data-of="watch.WinWatch"><a class="ref-name" href="#watch-WinWatch-open">watch.WinWatch.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/windows.blood#L366" target="_blank" rel="noopener" title="watch.WinWatch.open on GitHub">pkg/watch/windows.blood ↗</a></div>

```blood sig
pub fn watch.WinWatch.open() -> WinWatch needs { std.sys.Fs } fails { std.sys.IoError }
```

<div class="ref-item" id="watch-WinWatch-overflow" data-of="watch.WinWatch"><a class="ref-name" href="#watch-WinWatch-overflow">watch.WinWatch.overflow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/windows.blood#L836" target="_blank" rel="noopener" title="watch.WinWatch.overflow on GitHub">pkg/watch/windows.blood ↗</a></div>

```blood sig
pub fn watch.WinWatch.overflow(mut ww: WinWatch, mut core: Core) needs { std.sys.Fs }
```

<div class="ref-item" id="watch-WinWatch-poll_once" data-of="watch.WinWatch"><a class="ref-name" href="#watch-WinWatch-poll_once">watch.WinWatch.poll_once</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/windows.blood#L776" target="_blank" rel="noopener" title="watch.WinWatch.poll_once on GitHub">pkg/watch/windows.blood ↗</a></div>

```blood sig
pub fn watch.WinWatch.poll_once(mut ww: WinWatch, mut core: Core, timeout_ns: u64) -> u64 needs { std.sys.Fs, std.sys.Clock } fails { std.sys.IoError }
```

<div class="ref-item" id="watch-WinWatch-pump" data-of="watch.WinWatch"><a class="ref-name" href="#watch-WinWatch-pump">watch.WinWatch.pump</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/windows.blood#L755" target="_blank" rel="noopener" title="watch.WinWatch.pump on GitHub">pkg/watch/windows.blood ↗</a></div>

```blood sig
pub fn watch.WinWatch.pump(mut ww: WinWatch, mut core: Core) -> u64 needs { std.sys.Fs, std.sys.Clock } fails { std.sys.IoError }
```

<div class="ref-item" id="watch-WinWatch-rescan" data-of="watch.WinWatch"><a class="ref-name" href="#watch-WinWatch-rescan">watch.WinWatch.rescan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/windows.blood#L870" target="_blank" rel="noopener" title="watch.WinWatch.rescan on GitHub">pkg/watch/windows.blood ↗</a></div>

```blood sig
pub fn watch.WinWatch.rescan(mut ww: WinWatch, mut core: Core) -> u64 needs { std.sys.Fs, std.sys.Clock }
```

</div>


## Enums

<div class="ref-item" id="watch-Kind"><a class="ref-name" href="#watch-Kind">watch.Kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/watch.blood#L12" target="_blank" rel="noopener" title="watch.Kind on GitHub">pkg/watch/watch.blood ↗</a></div>

```blood sig
pub enum watch.Kind { Create, Update, Delete }
```

What happened to a path inside the watched tree.


## Functions

<div class="ref-item" id="watch-cabi-c_abi_version"><a class="ref-name" href="#watch-cabi-c_abi_version">watch.cabi.c_abi_version</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/cabi/ffi.blood#L172" target="_blank" rel="noopener" title="watch.cabi.c_abi_version on GitHub">pkg/watch/cabi/ffi.blood ↗</a></div>

```blood sig
pub fn watch.cabi.c_abi_version() -> u32
```

ABI version (`1`).

<div class="ref-item" id="watch-cabi-c_close"><a class="ref-name" href="#watch-cabi-c_close">watch.cabi.c_close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/cabi/ffi.blood#L369" target="_blank" rel="noopener" title="watch.cabi.c_close on GitHub">pkg/watch/cabi/ffi.blood ↗</a></div>

```blood sig
pub fn watch.cabi.c_close(handle: u64)
```

Retires the handle immediately and closes all kernel handles (or marks the watch closed so an
in-flight `blood_watch_next` closes it upon return). Safe on `0` and already-closed handles.

<div class="ref-item" id="watch-cabi-c_count"><a class="ref-name" href="#watch-cabi-c_count">watch.cabi.c_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/cabi/ffi.blood#L346" target="_blank" rel="noopener" title="watch.cabi.c_count on GitHub">pkg/watch/cabi/ffi.blood ↗</a></div>

```blood sig
pub fn watch.cabi.c_count(handle: u64) -> i32
```

The number of live kernel watches (`DirSlab.count()` on Linux; live root handles on Windows),
or `-1` for a handle that is not live or currently busy in `blood_watch_next`.

<div class="ref-item" id="watch-cabi-c_next"><a class="ref-name" href="#watch-cabi-c_next">watch.cabi.c_next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/cabi/ffi.blood#L319" target="_blank" rel="noopener" title="watch.cabi.c_next on GitHub">pkg/watch/cabi/ffi.blood ↗</a></div>

```blood sig
pub fn watch.cabi.c_next(handle: u64, timeout_ms: u32, mut out: [u8]) -> i64
```

Blocks up to `timeout_ms` and writes as many complete records as fit in `out`. Returns the byte
count, or `-1` for a handle that is null, stale, closed, busy on another thread, not a `Watch`,
or whose watcher reported a backend fault (a dead kernel descriptor fails here rather than
masquerading as a quiet `0`).

<div class="ref-item" id="watch-cabi-c_open"><a class="ref-name" href="#watch-cabi-c_open">watch.cabi.c_open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/cabi/ffi.blood#L212" target="_blank" rel="noopener" title="watch.cabi.c_open on GitHub">pkg/watch/cabi/ffi.blood ↗</a></div>

```blood sig
pub fn watch.cabi.c_open(root: [u8], coalesce_ms: u32, ignore: [u8]) -> u64
```

Opens one recursive watch over `root` and returns an opaque handle, or `0` on failure.
`root` and `ignore` must be valid UTF-8 (invalid bytes return `0`). `ignore` is a
newline-separated `walk.Ignore` rule list (empty is fine; CRLF or LF); `coalesce_ms` is the
burst window (`0` delivers immediately).


## Trait implementations

<p class="ref-impls"><code id="watch-cabi-Eq_for_WireKind">Eq for watch.cabi.WireKind</code> <code id="watch-Eq_for_DarwinSighted">std.Eq for watch.DarwinSighted</code> <code id="watch-Eq_for_Kind">Eq for watch.Kind</code> <code id="watch-Eq_for_WdMoving">Eq for watch.WdMoving</code> <code id="watch-Eq_for_WinCompletionClass">std.Eq for watch.WinCompletionClass</code> <code id="watch-Eq_for_WinNotifyRec">std.Eq for watch.WinNotifyRec</code> <code id="watch-Show_for_DarwinSighted">std.Show for watch.DarwinSighted</code> <code id="watch-Show_for_WinCompletionClass">std.Show for watch.WinCompletionClass</code> <code id="watch-Show_for_WinNotifyRec">std.Show for watch.WinNotifyRec</code></p>


## Files

| File | Items |
|---|---|
| [pkg/watch/cabi/ffi.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/cabi/ffi.blood) | 5 |
| [pkg/watch/darwin.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/darwin.blood) | 10 |
| [pkg/watch/linux.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/linux.blood) | 5 |
| [pkg/watch/linux/events.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/linux/events.blood) | 1 |
| [pkg/watch/linux/recovery.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/linux/recovery.blood) | 4 |
| [pkg/watch/linux/rename.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/linux/rename.blood) | 1 |
| [pkg/watch/linux/walk.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/linux/walk.blood) | 2 |
| [pkg/watch/slab.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/slab.blood) | 30 |
| [pkg/watch/watch.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/watch.blood) | 32 |
| [pkg/watch/windows.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/watch/windows.blood) | 10 |

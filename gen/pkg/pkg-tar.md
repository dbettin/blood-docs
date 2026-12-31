---
title: tar
description: Tar archives (USTAR, PAX and GNU). 46 public items.
---

```sh
blood pkg add tar
```

This page has the README from [pkg/tar](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/tar) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

`tar.Reader` accepts arbitrary chunks of USTAR, GNU or PAX. `tar.Writer` emits those
formats into a caller-owned batch. Neither needs filesystem or process access
(`caps: []`).

## Write an archive

```blood show
let out: Vec<u8> = []
let w = tar.Writer.new()
w.write_entry(tar.Header.dir("notes"), b"", mut out)?
w.write_entry(tar.Header.file("notes/today", 5), b"hello", mut out)?
w.write_entry(tar.Header.symlink("notes/latest", "today"), b"", mut out)?
w.finish(mut out)?
```

For a large file, call `begin_entry`, then `write_data` for each chunk and `end_entry`
for alignment. Send and clear `out` as you go. `pass_data` checks and counts a borrowed
slice without appending it: flush the preceding batch and send the returned bytes directly.
`EntryOverrun` and `EntryUnderrun` report the declared and actual counts. `finish`
consumes the writer and appends two zero blocks. Only regular files can carry payloads.

`Writer.for_format(format, opts)` selects a representation:

| Format | Names and links | Numbers and time |
|---|---|---|
| `.Pax` (default) | USTAR plus UTF-8 `path` and `linkpath` records when needed | Decimal overrides, nanosecond precision |
| `.Ustar` | 100-byte name with optional 155-byte prefix; 100-byte link | Octal, nonnegative whole seconds, maximum file size 8 GiB minus 1 |
| `.Gnu` | `K` and `L` LongLink records, no prefix | Octal or base-256, signed whole seconds |

A directory's trailing slash counts toward the limits. The whole-second writers refuse
a nonzero `mtime_nsec`; choose the rounding policy before calling them. `Header.mtime`
is a signed **floor** second. For example, `-0.25` is `mtime: -1, mtime_nsec: 750_000_000`.
A value outside the chosen format fails before the writer appends any part of the entry.

`Writer.with_globals(move globals, opts)` emits one PAX `g` header before the first entry.
Member values that differ get local `x` records. When `opts.validate_paths` is `true` (the
default), a non-empty `Globals.path` is normalized before emitting the `g` header and
compared against members in normalized form; with `validate_paths: false`, it is emitted and
compared verbatim (still subject to `max_path_bytes` and no interior NULs). The reader
resolves `path`, `linkpath`, `size`, `mtime`, `uid`, `gid`, `uname` and `gname` before
checking the effective entry. Local `x` values override global `g` records, which override
fixed header fields; an empty `x` value cancels inheritance of `g` for that key and falls
back to the fixed field. GNU `L`/`K` records override fixed fields when PAX leaves that key
unset (or cleared in `g`), and must agree with any active `x` or `g` value for the same
field: a conflicting PAX (including an empty `x`) and GNU pair is refused as `PaxMalformed`,
because GNU tar and libarchive/bsdtar/Python disagree on which wins. Global path, link and
size defaults are GNU extensions; prefer local records for portable archives.

## Drain every input chunk

```blood show
let r = tar.Reader.new()
for chunk in archive_chunks {
    r.push(chunk)
    loop {
        match r.next()? {
            .Entry(h) => begin(h)?,
            .Data { at, len } => consume(r.buffer()[at..at + len])?,
            .EntryEnd => end_member()?,
            .NeedMore | .End => break,
        }
    }
}
r.expect_end()?
```

Here `begin`, `consume` and `end_member` are the caller's callbacks. Every member,
including an empty file, ends with `EntryEnd`. Data offsets are valid until the next
reader mutation. `Reader.fill` lets a source append directly to the carry buffer.
For a seekable plain stream, after `NeedMore`, `skip_data()` returns the unread
payload length and advances the reader by that amount. Seek the source forward by
exactly that many bytes before feeding it again. The reader still consumes alignment.

For explicit directories (type `5`, where the fixed header's `size` can record an
allocation limit) and symbolic links (type `2`, where POSIX sets `size` to zero and
stores no data blocks), the reader validates the fixed `size` field, then ignores it
for payload length and `max_entry_bytes`, normalizing the emitted `Header.size` to `0`
(matching `bsdtar`, unlike Python's `tarfile` which keeps the raw fixed field). A
nonzero per-entry (`x`) or global (`g`) PAX `size` still fails with `UnsupportedType`.
Accepted directories and symbolic links have zero payload bytes, so the next block is
a header or end marker. Note that GNU tar's `-t` listing skips payload blocks for a
nonzero type-`2` `size` (even though `bsdtar`, Python `tarfile`, and GNU tar `-x` do
not), so do not rely on GNU tar `-t` alone to pre-screen archives for `pkg/tar`.
Hardlinks (type `1`) and directories inferred from a trailing slash on type `0` or NUL
still reject nonzero fixed and PAX sizes.

`End` means the reader has seen two complete 512-byte zero blocks. Keep reading the
source through physical EOF. Finalize any outer decoder, drain its remaining output,
then call `expect_end`. Extra zero padding is fine. Nonzero trailing bytes, including
a concatenated archive, fail with `WrongState`. A cut inside an entry or metadata record,
a missing marker, and a single zero block fail with `Truncated`. A failed `next`
poisons the reader. Errors identify the block offset or member size mismatch.

## Choose the namespace checks

The default rejects absolute paths, drive prefixes, NUL, backslashes and every `..`
component in entry and hardlink names. It normalizes repeated separators and `.` and
skips a root directory entry. A symlink can begin with `..` components only up to the
depth of its parent. A `..` after descent is refused. Paths and link text must be UTF-8.

Tracked names fold ASCII case by default (`fold_ascii_case`), as APFS and NTFS do, on
every host. `x/A` and `x/a` are one name, so a symlink `x/A` guards `x/a/...` and
`Foo` after `foo` is a duplicate under `Options.extract()`. Entries keep their stored
spelling. Non-ASCII case and NFC/NFD forms are not unified. Set `fold_ascii_case: false`
only when the destination filesystem is known to be case-sensitive.

- `Options.standard()` tracks names and ancestors across entries. It admits regular
  file updates and forward hardlinks while refusing writes through symlink ancestors.
  It normalizes hardlink targets and refuses hardlinks whose target is a directory.
- `Options.extract()` additionally rejects duplicates, file/directory conflicts and
  hardlinks that do not name a previously admitted file. A child may precede its
  explicit directory. Use descriptor-relative, no-follow filesystem operations too.
- `Members.DirectoryIndex` charges the same path budget but retains only directories
  and symlinks. An extracting caller **must** enforce exclusive leaf creation and
  verify each hardlink source is an existing regular file under a pinned root.
- `Options.raw()` preserves stored paths and root entries for inspection. It skips path
  and link validation. Never use those names directly as extraction paths.

Defaults cap an entry at `2^63 - 1` payload bytes, each extension at 64 KiB, global PAX
bodies at 1 MiB total, each PAX body at 128 records and each path, link or owner field
at 4 KiB. The index admits at most 1,048,576 keys and 64 MiB of key bytes. The caller
controls the size of each input chunk and any aggregate payload budget. The reader
never allocates a payload from a declared size.

The reader also accepts V7 headers and historical signed checksums unless disabled.
It refuses devices, FIFOs, sparse representations and other unsupported types.
Unknown PAX attributes such as extended filesystem attributes are skipped.

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="tar-Globals"><a class="ref-name" href="#tar-Globals">tar.Globals</a><a class="ref-of" href="#of-tar-Globals">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/header.blood#L112" target="_blank" rel="noopener" title="tar.Globals on GitHub">pkg/tar/header.blood ↗</a></div>

```blood sig
pub struct tar.Globals { path: std.Option<str>, linkpath: std.Option<str>, size: std.Option<u64>, uid: std.Option<u64>, gid: std.Option<u64>, uname: std.Option<str>, gname: std.Option<str>, mtime: std.Option<i64>, mtime_nsec: u32 }
```

Archive-wide defaults a global PAX header replaces for every following entry.

<div class="ref-members" id="of-tar-Globals">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tar-Globals-empty" data-of="tar.Globals"><a class="ref-name" href="#tar-Globals-empty">tar.Globals.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/header.blood#L124" target="_blank" rel="noopener" title="tar.Globals.empty on GitHub">pkg/tar/header.blood ↗</a></div>

```blood sig
pub fn tar.Globals.empty() -> Globals
```

</div>

<div class="ref-item" id="tar-Header"><a class="ref-name" href="#tar-Header">tar.Header</a><a class="ref-of" href="#of-tar-Header">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/header.blood#L80" target="_blank" rel="noopener" title="tar.Header on GitHub">pkg/tar/header.blood ↗</a></div>

```blood sig
pub struct tar.Header { path: str, link: str, kind: Kind, size: u64, mode: u32, uid: u64, gid: u64, mtime: i64, mtime_nsec: u32, uname: str, gname: str }
```

One entry as the caller describes it, before it becomes a USTAR block or PAX records.

- `mtime: i64`: Whole seconds since the epoch, rounded down. `mtime_nsec` is always 0..999999999.

<div class="ref-members" id="of-tar-Header">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tar-Header-dir" data-of="tar.Header"><a class="ref-name" href="#tar-Header-dir">tar.Header.dir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/header.blood#L99" target="_blank" rel="noopener" title="tar.Header.dir on GitHub">pkg/tar/header.blood ↗</a></div>

```blood sig
pub fn tar.Header.dir(path: str) -> Header
```

A directory with mode 0755 and no payload.

<div class="ref-item" id="tar-Header-file" data-of="tar.Header"><a class="ref-name" href="#tar-Header-file">tar.Header.file</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/header.blood#L96" target="_blank" rel="noopener" title="tar.Header.file on GitHub">pkg/tar/header.blood ↗</a></div>

```blood sig
pub fn tar.Header.file(path: str, size: u64) -> Header
```

A regular file with mode 0644.

<div class="ref-item" id="tar-Header-hardlink" data-of="tar.Header"><a class="ref-name" href="#tar-Header-hardlink">tar.Header.hardlink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/header.blood#L107" target="_blank" rel="noopener" title="tar.Header.hardlink on GitHub">pkg/tar/header.blood ↗</a></div>

```blood sig
pub fn tar.Header.hardlink(path: str, target: str) -> Header
```

A hard link with mode 0644; `target` is the archive-relative path it points at.

<div class="ref-item" id="tar-Header-symlink" data-of="tar.Header"><a class="ref-name" href="#tar-Header-symlink">tar.Header.symlink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/header.blood#L102" target="_blank" rel="noopener" title="tar.Header.symlink on GitHub">pkg/tar/header.blood ↗</a></div>

```blood sig
pub fn tar.Header.symlink(path: str, target: str) -> Header
```

A symbolic link with mode 0777; `target` is the link text.

</div>

<div class="ref-item" id="tar-Options"><a class="ref-name" href="#tar-Options">tar.Options</a><a class="ref-of" href="#of-tar-Options">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/header.blood#L146" target="_blank" rel="noopener" title="tar.Options on GitHub">pkg/tar/header.blood ↗</a></div>

```blood sig
pub struct tar.Options { members: Members, max_entry_bytes: u64, max_tracked_paths: u64, max_pax_bytes: u64, max_global_bytes: u64, max_pax_records: u64, max_longlink_bytes: u64, max_path_bytes: u64, max_link_bytes: u64, max_metadata_bytes: u64, max_tracked_path_bytes: u64, validate_paths: bool, allow_backslash: bool, fold_ascii_case: bool, allow_v7: bool, allow_signed_checksum: bool, skip_root_entry: bool }
```

Per-call codec knobs. Caps are byte counts; `validate_paths` makes the reader refuse invalid
entry paths and link targets instead of returning them verbatim.

- `max_tracked_path_bytes: u64`: Total path-byte budget, also charged for unretained regular file names in DirectoryIndex mode. Covers cross-entry path-tracking keys (accepted entry paths, their ancestors, symlink names and normalized hardlink targets). It is the zip-bomb bound on path memory, not a limit on archive size or entry count: a 162k-entry `node_modules` archive tracks roughly 20 MiB of keys, so the default keeps headroom and stays overridable for archives that legitimately need more.
- `fold_ascii_case: bool`: Track names with ASCII `A`-`Z` folded to `a`-`z`, so `x/A` and `x/a` are one node as they are on APFS and NTFS. On by default on every host, so a case-sensitive host checking an archive for a case-insensitive one refuses the same aliases and symlink ladders, and the verdict does not depend on the OS. Unicode case folding and NFC/NFD normalization are not covered: `É` and `é`, or precomposed and decomposed forms, stay distinct names.

<div class="ref-members" id="of-tar-Options">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tar-Options-extract" data-of="tar.Options"><a class="ref-name" href="#tar-Options-extract">tar.Options.extract</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/header.blood#L180" target="_blank" rel="noopener" title="tar.Options.extract on GitHub">pkg/tar/header.blood ↗</a></div>

```blood sig
pub fn tar.Options.extract() -> Options
```

Safe streaming extraction: one assignment per path and only backward file hardlinks.

<div class="ref-item" id="tar-Options-raw" data-of="tar.Options"><a class="ref-name" href="#tar-Options-raw">tar.Options.raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/header.blood#L183" target="_blank" rel="noopener" title="tar.Options.raw on GitHub">pkg/tar/header.blood ↗</a></div>

```blood sig
pub fn tar.Options.raw() -> Options
```

Accept whatever bytes the archive carries: no path checks and no root-entry skipping.

<div class="ref-item" id="tar-Options-standard" data-of="tar.Options"><a class="ref-name" href="#tar-Options-standard">tar.Options.standard</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/header.blood#L177" target="_blank" rel="noopener" title="tar.Options.standard on GitHub">pkg/tar/header.blood ↗</a></div>

```blood sig
pub fn tar.Options.standard() -> Options
```

</div>

<div class="ref-item" id="tar-Reader"><a class="ref-name" href="#tar-Reader">tar.Reader</a><a class="ref-of" href="#of-tar-Reader">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/reader.blood#L44" target="_blank" rel="noopener" title="tar.Reader on GitHub">pkg/tar/reader.blood ↗</a></div>

```blood sig
pub struct tar.Reader { buf: std.bytes.Bytes, .. }
```

Bounded-memory streaming USTAR/PAX/GNU reader over arbitrary chunk boundaries. Push bytes with
`Reader.push` and pull one `Step` at a time with `Reader.next`: header, data and metadata
bodies are consumed in 512-byte units as they arrive, so only the consumed cursor, one bounded
metadata body, and cross-entry path-tracking keys capped at `Options.max_tracked_path_bytes`
are ever held. Every entry opens with `Entry` and closes with `EntryEnd` even when size is 0.

The end-of-archive marker is checked against everything pushed, not just what was buffered when
the marker arrived: after `Step.End`, each further `Reader.next` validates the newly pushed
bytes and fails `Error.WrongState` on any non-zero block or byte, so `cat a.tar b.tar` fed
in chunks is refused instead of silently reading only the first archive.

<div class="ref-members" id="of-tar-Reader">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tar-Reader-buffer" data-of="tar.Reader"><a class="ref-name" href="#tar-Reader-buffer">tar.Reader.buffer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/reader.blood#L139" target="_blank" rel="noopener" title="tar.Reader.buffer on GitHub">pkg/tar/reader.blood ↗</a></div>

```blood sig
pub fn tar.Reader.buffer(r: Reader) -> [u8]
```

The bytes currently buffered from the stream. A `Data { at, len }` step indexes this slice
until the next `Reader.push` or `Reader.next`.

<div class="ref-item" id="tar-Reader-expect_end" data-of="tar.Reader"><a class="ref-name" href="#tar-Reader-expect_end">tar.Reader.expect_end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/reader.blood#L966" target="_blank" rel="noopener" title="tar.Reader.expect_end on GitHub">pkg/tar/reader.blood ↗</a></div>

```blood sig
pub fn tar.Reader.expect_end(mut r: Reader) fails { Error }
```

Reads to end of input and verifies the archive ends cleanly: only whole 512-byte zero padding
blocks (and a short all-zero tail) may follow the end-of-archive marker; any extra entry,
non-zero trailing byte or non-zero block fails closed with `Error.WrongState`.

<div class="ref-item" id="tar-Reader-fill" data-of="tar.Reader"><a class="ref-name" href="#tar-Reader-fill">tar.Reader.fill</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/reader.blood#L118" target="_blank" rel="noopener" title="tar.Reader.fill on GitHub">pkg/tar/reader.blood ↗</a></div>

```blood sig
pub fn tar.Reader.fill(mut r: Reader, append: |mut std.bytes.Bytes| -> u64 from { append } fails E) -> u64 fails E
```

Let a streaming source append directly to the reader's carry buffer. The
closure must preserve the unread prefix and return the number appended.
Like `push`, this invalidates any `Data` offsets handed out previously.

<div class="ref-item" id="tar-Reader-finish" data-of="tar.Reader"><a class="ref-name" href="#tar-Reader-finish">tar.Reader.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/reader.blood#L132" target="_blank" rel="noopener" title="tar.Reader.finish on GitHub">pkg/tar/reader.blood ↗</a></div>

```blood sig
pub fn tar.Reader.finish(mut r: Reader)
```

Marks end of input so a trailing partial block or entry fails instead of waiting forever.

<div class="ref-item" id="tar-Reader-new" data-of="tar.Reader"><a class="ref-name" href="#tar-Reader-new">tar.Reader.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/reader.blood#L66" target="_blank" rel="noopener" title="tar.Reader.new on GitHub">pkg/tar/reader.blood ↗</a></div>

```blood sig
pub fn tar.Reader.new() -> Reader
```

A reader with the fail-closed defaults of `Options.standard`.

<div class="ref-item" id="tar-Reader-next" data-of="tar.Reader"><a class="ref-name" href="#tar-Reader-next">tar.Reader.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/reader.blood#L187" target="_blank" rel="noopener" title="tar.Reader.next on GitHub">pkg/tar/reader.blood ↗</a></div>

```blood sig
pub fn tar.Reader.next(mut r: Reader) -> Step fails { Error }
```

Pulls the next `Step`, consuming headers, entry data, padding and metadata blocks in order.
Errors are terminal: once `Reader.next` fails, the reader enters a poisoned state and any
subsequent call fails with `Error.WrongState` so rejected payload bytes can never be
reinterpreted as archive headers.

<div class="ref-item" id="tar-Reader-offset" data-of="tar.Reader"><a class="ref-name" href="#tar-Reader-offset">tar.Reader.offset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/reader.blood#L145" target="_blank" rel="noopener" title="tar.Reader.offset on GitHub">pkg/tar/reader.blood ↗</a></div>

```blood sig
pub fn tar.Reader.offset(r: Reader) -> u64
```

Absolute byte offset of the next unconsumed byte.

<div class="ref-item" id="tar-Reader-push" data-of="tar.Reader"><a class="ref-name" href="#tar-Reader-push">tar.Reader.push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/reader.blood#L126" target="_blank" rel="noopener" title="tar.Reader.push on GitHub">pkg/tar/reader.blood ↗</a></div>

```blood sig
pub fn tar.Reader.push(mut r: Reader, chunk: [u8])
```

Appends `chunk` to the carry buffer, compacting the consumed prefix once drained or once at
least half the buffer (and at least 4 KiB) has been consumed. Any `Data { at, .. }` taken from
`Reader.buffer` before this call no longer indexes it.

<div class="ref-item" id="tar-Reader-skip_data" data-of="tar.Reader"><a class="ref-name" href="#tar-Reader-skip_data">tar.Reader.skip_data</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/reader.blood#L806" target="_blank" rel="noopener" title="tar.Reader.skip_data on GitHub">pkg/tar/reader.blood ↗</a></div>

```blood sig
pub fn tar.Reader.skip_data(mut r: Reader) -> u64
```

For seekable sources only: on `NeedMore` with no buffered data, transfer
responsibility for the unread payload to the caller. Seek forward by the
returned count before the next push. The reader still consumes padding and
requires both complete end blocks, so a seek past EOF fails at finish.

<div class="ref-item" id="tar-Reader-with_options" data-of="tar.Reader"><a class="ref-name" href="#tar-Reader-with_options">tar.Reader.with_options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/reader.blood#L71" target="_blank" rel="noopener" title="tar.Reader.with_options on GitHub">pkg/tar/reader.blood ↗</a></div>

```blood sig
pub fn tar.Reader.with_options(opts: Options) -> Reader
```

A reader with explicit `Options`.

</div>

<div class="ref-item" id="tar-Writer"><a class="ref-name" href="#tar-Writer">tar.Writer</a><a class="ref-of" href="#of-tar-Writer">12 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/writer.blood#L16" target="_blank" rel="noopener" title="tar.Writer on GitHub">pkg/tar/writer.blood ↗</a></div>

```blood sig
pub struct tar.Writer
```

Streaming USTAR/PAX/GNU writer: appends complete 512-byte blocks to `out` as entries arrive, so a
whole archive is never buffered. Lifecycle: `Writer.new`, then per entry
`Writer.begin_entry` / `Writer.write_data` / `Writer.end_entry` (or one
`Writer.write_entry`), and `Writer.finish` for the two trailing zero blocks.

<div class="ref-members" id="of-tar-Writer">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="tar-Writer-begin_entry" data-of="tar.Writer"><a class="ref-name" href="#tar-Writer-begin_entry">tar.Writer.begin_entry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/writer.blood#L418" target="_blank" rel="noopener" title="tar.Writer.begin_entry on GitHub">pkg/tar/writer.blood ↗</a></div>

```blood sig
pub fn tar.Writer.begin_entry(mut w: Writer, h: Header, mut out: Vec<u8>) fails { Error }
```

Check the entire representation before admitting the name. In particular,
a rejected extension does not reserve the name or emit a partial prelude.

<div class="ref-item" id="tar-Writer-bytes_written" data-of="tar.Writer"><a class="ref-name" href="#tar-Writer-bytes_written">tar.Writer.bytes_written</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/writer.blood#L107" target="_blank" rel="noopener" title="tar.Writer.bytes_written on GitHub">pkg/tar/writer.blood ↗</a></div>

```blood sig
pub fn tar.Writer.bytes_written(w: Writer) -> u64
```

Total bytes appended so far, including headers, PAX metadata bodies and padding.

<div class="ref-item" id="tar-Writer-end_entry" data-of="tar.Writer"><a class="ref-name" href="#tar-Writer-end_entry">tar.Writer.end_entry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/writer.blood#L474" target="_blank" rel="noopener" title="tar.Writer.end_entry on GitHub">pkg/tar/writer.blood ↗</a></div>

```blood sig
pub fn tar.Writer.end_entry(mut w: Writer, mut out: Vec<u8>) fails { Error }
```

Closes the open entry: requires exactly the declared data size, then pads to the next block.

<div class="ref-item" id="tar-Writer-finish" data-of="tar.Writer"><a class="ref-name" href="#tar-Writer-finish">tar.Writer.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/writer.blood#L511" target="_blank" rel="noopener" title="tar.Writer.finish on GitHub">pkg/tar/writer.blood ↗</a></div>

```blood sig
pub fn tar.Writer.finish(move w: Writer, mut out: Vec<u8>) fails { Error }
```

Ends the archive with two 512-byte zero blocks. Fails rather than silently truncating an entry
that is still open.

<div class="ref-item" id="tar-Writer-for_format" data-of="tar.Writer"><a class="ref-name" href="#tar-Writer-for_format">tar.Writer.for_format</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/writer.blood#L40" target="_blank" rel="noopener" title="tar.Writer.for_format on GitHub">pkg/tar/writer.blood ↗</a></div>

```blood sig
pub fn tar.Writer.for_format(format: Format, opts: Options) -> Writer
```

Choose the wire format. GNU and USTAR are whole-second formats.
A member that cannot be represented is refused before writing any bytes.

<div class="ref-item" id="tar-Writer-format" data-of="tar.Writer"><a class="ref-name" href="#tar-Writer-format">tar.Writer.format</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/writer.blood#L103" target="_blank" rel="noopener" title="tar.Writer.format on GitHub">pkg/tar/writer.blood ↗</a></div>

```blood sig
pub fn tar.Writer.format(w: Writer) -> Format
```

<div class="ref-item" id="tar-Writer-new" data-of="tar.Writer"><a class="ref-name" href="#tar-Writer-new">tar.Writer.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/writer.blood#L29" target="_blank" rel="noopener" title="tar.Writer.new on GitHub">pkg/tar/writer.blood ↗</a></div>

```blood sig
pub fn tar.Writer.new() -> Writer
```

A writer with the fail-closed defaults of `Options.standard` and no global PAX defaults.

<div class="ref-item" id="tar-Writer-pass_data" data-of="tar.Writer"><a class="ref-name" href="#tar-Writer-pass_data">tar.Writer.pass_data</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/writer.blood#L454" target="_blank" rel="noopener" title="tar.Writer.pass_data on GitHub">pkg/tar/writer.blood ↗</a></div>

```blood sig
pub fn tar.Writer.pass_data(mut w: Writer, chunk: [u8]) -> [u8] fails { Error }
```

Validate a payload slice for immediate forwarding to a stream, without
allocating or copying it. The caller must send the returned bytes before
emitting the next piece of the archive.

<div class="ref-item" id="tar-Writer-with_globals" data-of="tar.Writer"><a class="ref-name" href="#tar-Writer-with_globals">tar.Writer.with_globals</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/writer.blood#L53" target="_blank" rel="noopener" title="tar.Writer.with_globals on GitHub">pkg/tar/writer.blood ↗</a></div>

```blood sig
pub fn tar.Writer.with_globals(move globals: Globals, opts: Options) -> Writer
```

A writer whose first entry is preceded by one global PAX header (`g`) carrying `globals`.

<div class="ref-item" id="tar-Writer-with_options" data-of="tar.Writer"><a class="ref-name" href="#tar-Writer-with_options">tar.Writer.with_options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/writer.blood#L34" target="_blank" rel="noopener" title="tar.Writer.with_options on GitHub">pkg/tar/writer.blood ↗</a></div>

```blood sig
pub fn tar.Writer.with_options(opts: Options) -> Writer
```

A writer with explicit `Options`, using USTAR plus lossless PAX extensions.

<div class="ref-item" id="tar-Writer-write_data" data-of="tar.Writer"><a class="ref-name" href="#tar-Writer-write_data">tar.Writer.write_data</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/writer.blood#L469" target="_blank" rel="noopener" title="tar.Writer.write_data on GitHub">pkg/tar/writer.blood ↗</a></div>

```blood sig
pub fn tar.Writer.write_data(mut w: Writer, chunk: [u8], mut out: Vec<u8>) fails { Error }
```

Append checked bytes to a batch, e.g. for subsequent compression.

<div class="ref-item" id="tar-Writer-write_entry" data-of="tar.Writer"><a class="ref-name" href="#tar-Writer-write_entry">tar.Writer.write_entry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/writer.blood#L491" target="_blank" rel="noopener" title="tar.Writer.write_entry on GitHub">pkg/tar/writer.blood ↗</a></div>

```blood sig
pub fn tar.Writer.write_entry(mut w: Writer, h: Header, data: [u8], mut out: Vec<u8>) fails { Error }
```

Writes one complete entry from an in-memory `data` slice whose length must equal `h.size`.

</div>


## Enums

<div class="ref-item" id="tar-Blob"><a class="ref-name" href="#tar-Blob">tar.Blob</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/header.blood#L48" target="_blank" rel="noopener" title="tar.Blob on GitHub">pkg/tar/header.blood ↗</a></div>

```blood sig
pub enum tar.Blob { Pax, Global, LongName, LongLink, Path, Link, Entry, Keys, Owner }
```

Out-of-band metadata blob a `Error.TooLarge` names.

<div class="ref-item" id="tar-Error"><a class="ref-name" href="#tar-Error">tar.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/header.blood#L63" target="_blank" rel="noopener" title="tar.Error on GitHub">pkg/tar/header.blood ↗</a></div>

```blood sig
pub enum tar.Error { Truncated { at: u64 }, Checksum { at: u64 }, BadNumber { at: u64, field: Field }, NumberOverflow { at: u64, field: Field }, BadMagic { at: u64 }, UnsupportedType { at: u64, flag: u8 }, EntryOverrun { declared: u64, written: u64 }, EntryUnderrun { declared: u64, written: u64 }, TooLarge { at: u64, what: Blob, len: u64, cap: u64 }, PaxMalformed { at: u64 }, PathRejected { at: u64, fault: PathFault }, LinkRejected { at: u64, fault: PathFault }, WrongState { at: u64 } }
```

Why an archive cannot be read. Every variant carries the byte offset of the block it started
at (except the entry-size mismatches, which carry the declared and written byte counts).

<div class="ref-item" id="tar-Field"><a class="ref-name" href="#tar-Field">tar.Field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/header.blood#L37" target="_blank" rel="noopener" title="tar.Field on GitHub">pkg/tar/header.blood ↗</a></div>

```blood sig
pub enum tar.Field { Mode, Uid, Gid, Size, Mtime, Checksum }
```

Numeric header field a `Error.BadNumber` or `Error.NumberOverflow` names.

<div class="ref-item" id="tar-Format"><a class="ref-name" href="#tar-Format">tar.Format</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/header.blood#L21" target="_blank" rel="noopener" title="tar.Format on GitHub">pkg/tar/header.blood ↗</a></div>

```blood sig
pub enum tar.Format { Pax, Ustar, Gnu }
```

Output policy. PAX (the default) emits a USTAR header alone whenever
lossless. The two whole-second formats refuse subsecond timestamps.

<div class="ref-item" id="tar-Kind"><a class="ref-name" href="#tar-Kind">tar.Kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/header.blood#L28" target="_blank" rel="noopener" title="tar.Kind on GitHub">pkg/tar/header.blood ↗</a></div>

```blood sig
pub enum tar.Kind { Regular, Directory, Symlink, Hardlink }
```

Entry type as the codec sees it, independent of the on-disk typeflag spelling.

<div class="ref-item" id="tar-Members"><a class="ref-name" href="#tar-Members">tar.Members</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/header.blood#L141" target="_blank" rel="noopener" title="tar.Members on GitHub">pkg/tar/header.blood ↗</a></div>

```blood sig
pub enum tar.Members { Stream, Extract, DirectoryIndex }
```

Stream admits updates and forward hardlinks. Extract proves the entire
namespace in memory. DirectoryIndex retains only directories and symlinks:
an extractor using it MUST enforce exclusive leaves and prove hardlink
sources are existing regular files under the root, without following links.

<div class="ref-item" id="tar-PathFault"><a class="ref-name" href="#tar-PathFault">tar.PathFault</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/path.blood#L10" target="_blank" rel="noopener" title="tar.PathFault on GitHub">pkg/tar/path.blood ↗</a></div>

```blood sig
pub enum tar.PathFault { Empty, TooLong, NulByte, Backslash, Absolute, DrivePrefix, ParentEscape, Duplicate, Conflict, NotPriorFile, Root }
```

Why a path or link target cannot be used.

<div class="ref-item" id="tar-Step"><a class="ref-name" href="#tar-Step">tar.Step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/reader.blood#L10" target="_blank" rel="noopener" title="tar.Step on GitHub">pkg/tar/reader.blood ↗</a></div>

```blood sig
pub enum tar.Step { Entry { header: Header }, Data { at: u64, len: u64 }, EntryEnd, End, NeedMore }
```

One step of `Reader.next` over the archive byte stream. `Entry` always opens an entry and is
followed by its `Data` steps and exactly one `EntryEnd`; `Data` names `[at, at + len)` inside
`Reader.buffer`; `NeedMore` asks for another `Reader.push` or `Reader.finish`; `End` is
the clean end of the archive: every byte buffered after the zero marker is all-zero padding.
A caller that keeps pushing after `End` (a concatenated `cat a.tar b.tar`) gets
`Error.WrongState` from the next `Reader.next`, and `Reader.expect_end` always fails
closed on any trailing non-zero byte.


## Constants

<div class="ref-item" id="tar-BLOCK_SIZE"><a class="ref-name" href="#tar-BLOCK_SIZE">tar.BLOCK_SIZE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/header.blood#L10" target="_blank" rel="noopener" title="tar.BLOCK_SIZE on GitHub">pkg/tar/header.blood ↗</a></div>

```blood sig
pub const tar.BLOCK_SIZE: u64
```

Bytes in a tar header or padding quantum.

<div class="ref-item" id="tar-MAX_OCTAL_SIZE"><a class="ref-name" href="#tar-MAX_OCTAL_SIZE">tar.MAX_OCTAL_SIZE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/header.blood#L13" target="_blank" rel="noopener" title="tar.MAX_OCTAL_SIZE on GitHub">pkg/tar/header.blood ↗</a></div>

```blood sig
pub const tar.MAX_OCTAL_SIZE: u64
```

Largest value an 11-digit octal field (`size`, `mtime`) can hold.

<div class="ref-item" id="tar-MAX_OCTAL_UID"><a class="ref-name" href="#tar-MAX_OCTAL_UID">tar.MAX_OCTAL_UID</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/header.blood#L16" target="_blank" rel="noopener" title="tar.MAX_OCTAL_UID on GitHub">pkg/tar/header.blood ↗</a></div>

```blood sig
pub const tar.MAX_OCTAL_UID: u64
```

Largest value a 7-digit octal field (`uid`, `gid`) can hold.


## Trait implementations

<p class="ref-impls"><code id="tar-Eq_for_Blob">Eq for tar.Blob</code> <code id="tar-Eq_for_Error">Eq for tar.Error</code> <code id="tar-Eq_for_Field">Eq for tar.Field</code> <code id="tar-Eq_for_Format">Eq for tar.Format</code> <code id="tar-Eq_for_Kind">Eq for tar.Kind</code> <code id="tar-Eq_for_Members">Eq for tar.Members</code> <code id="tar-Eq_for_Options">Eq for tar.Options</code> <code id="tar-Eq_for_PathFault">Eq for tar.PathFault</code> <code id="tar-Show_for_Blob">Show for tar.Blob</code> <code id="tar-Show_for_Error">Show for tar.Error</code> <code id="tar-Show_for_Field">Show for tar.Field</code> <code id="tar-Show_for_Format">Show for tar.Format</code> <code id="tar-Show_for_Kind">Show for tar.Kind</code> <code id="tar-Show_for_Members">Show for tar.Members</code> <code id="tar-Show_for_Options">Show for tar.Options</code> <code id="tar-Show_for_PathFault">Show for tar.PathFault</code></p>


## Files

| File | Items |
|---|---|
| [pkg/tar/header.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/header.blood) | 20 |
| [pkg/tar/path.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/path.blood) | 1 |
| [pkg/tar/reader.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/reader.blood) | 12 |
| [pkg/tar/writer.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tar/writer.blood) | 13 |

---
title: time
description: Time zones. 21 public items.
---

```sh
blood pkg add time
```

This page has the README from [pkg/time](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/time) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Pure-Blood RFC 8536 / RFC 9636 TZif (v1–v4) reader, POSIX TZ footer evaluator, and named time-zone loader. Zero `unsafe`, zero FFI.

`TimeZone.parse`, `TimeZone.utc`, `TimeZone.fixed`, and all lookup methods are pure (`needs {}`) and operate on byte slices so they work identically on native, VM, and Wasm targets. `load_from_dir` and `load_system` are the only functions that require `std.sys.Fs`.

## Key exports

- `tzif.blood` — `TimeZone`, `ZoneInfo`, `LocalResolve`, `TzError`, `TzErrorKind`, `MAX_TZIF_BYTES`
  - `TimeZone.parse(bytes)` — strict TZif v1–v4 parser (overflow-checked bounds, `typecnt <= 256`, shared NUL-terminated designation table, strictly increasing transitions, `isut`/`isstd` consistency, and trailing POSIX TZ footers validated against the final explicit transition); leap-second (`right/*`) files with `leapcnt != 0` are rejected with `TzErrorKind.UnsupportedLeapSeconds`. For compatibility, v2 footers accept v3+ signed `-167..=167` transition hours (an RFC 8536/9636 section 3.3.2 relaxation).
  - `TimeZone.utc()`, `TimeZone.fixed(offset_secs, abbrev)` — fixed-offset constructors
  - `TimeZone.offset_at(unix_secs)`, `TimeZone.offset_at_timestamp(t)`, `TimeZone.date_time_at(t)` — `O(log N)` transition lookup (time type `0` before the first transition per RFC 8536/9636 §3.2) with exact proleptic-Gregorian POSIX footer evaluation across the full `i64` second range
  - `TimeZone.resolve_local(local_unix_secs)`, `TimeZone.resolve_civil(dt)` — maps a wall-clock time to `Unique`, `Ambiguous` (fall-back fold), or `Gap` (spring-forward skip)
  - `TimeZone.version()`, `TimeZone.transition_count()`, `TimeZone.footer()` — metadata accessors
- `load.blood` — `DEFAULT_ZONEINFO_DIR`, `is_valid_zone_name`, `load_from_dir`, `load_system`
  - Validates zone names against path traversal (non-empty, `<= 255` bytes, printable ASCII, no leading/trailing `/`, no empty/`./..` segment, no `\` or `:`)
  - `load_from_dir` reads through `std.sys.Fs.read_regular_bounded_nofollow` capped at `MAX_TZIF_BYTES` (1 MiB) and refuses final-component symlinks; `load_system` resolves symlinks via `std.sys.Fs.resolve`, requires the final resolved target to lie strictly inside the canonical `DEFAULT_ZONEINFO_DIR` (failing `IoKind.Denied` otherwise, while propagating earlier resolution errors such as `ELOOP`), and reads the resolved file with `read_regular_bounded_nofollow`

## Tests

```sh
blood check pkg/time/
blood test pkg/time/tzif_tests.blood pkg/time/posix_tz_tests.blood pkg/time/load_tests.blood
```

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="time-TimeZone"><a class="ref-name" href="#time-TimeZone">time.TimeZone</a><a class="ref-of" href="#of-time-TimeZone">11 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/time/tzif.blood#L110" target="_blank" rel="noopener" title="time.TimeZone on GitHub">pkg/time/tzif.blood ↗</a></div>

```blood sig
pub struct time.TimeZone
```

A parsed or fixed-offset time zone.

<div class="ref-members" id="of-time-TimeZone">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="time-TimeZone-date_time_at" data-of="time.TimeZone"><a class="ref-name" href="#time-TimeZone-date_time_at">time.TimeZone.date_time_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/time/tzif.blood#L244" target="_blank" rel="noopener" title="time.TimeZone.date_time_at on GitHub">pkg/time/tzif.blood ↗</a></div>

```blood sig
pub fn time.TimeZone.date_time_at(tz: TimeZone, t: std.time.Timestamp) -> std.time.DateTime
```

Converts `t` into a local [`std.time.DateTime`](std-time.html#std-time-DateTime) using `tz`'s offset at `t`.

<div class="ref-item" id="time-TimeZone-fixed" data-of="time.TimeZone"><a class="ref-name" href="#time-TimeZone-fixed">time.TimeZone.fixed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/time/tzif.blood#L148" target="_blank" rel="noopener" title="time.TimeZone.fixed on GitHub">pkg/time/tzif.blood ↗</a></div>

```blood sig
pub fn time.TimeZone.fixed(offset_secs: i32, abbrev: str) -> TimeZone
```

Returns a fixed-offset time zone with no transitions and `is_dst = false`.

<div class="ref-item" id="time-TimeZone-footer" data-of="time.TimeZone"><a class="ref-name" href="#time-TimeZone-footer">time.TimeZone.footer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/time/tzif.blood#L175" target="_blank" rel="noopener" title="time.TimeZone.footer on GitHub">pkg/time/tzif.blood ↗</a></div>

```blood sig
pub fn time.TimeZone.footer(tz: TimeZone) -> Option<str>
```

Returns the non-empty trailing POSIX TZ footer string, if one was present.

<div class="ref-item" id="time-TimeZone-offset_at" data-of="time.TimeZone"><a class="ref-name" href="#time-TimeZone-offset_at">time.TimeZone.offset_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/time/tzif.blood#L228" target="_blank" rel="noopener" title="time.TimeZone.offset_at on GitHub">pkg/time/tzif.blood ↗</a></div>

```blood sig
pub fn time.TimeZone.offset_at(tz: TimeZone, unix_secs: i64) -> ZoneInfo
```

Returns the active `ZoneInfo` at `unix_secs` (seconds since `1970-01-01T00:00:00Z`).

Per RFC 8536 / RFC 9636 §3.2, timestamps before the first transition (and zones with zero
transitions and no footer) use time type `0`.

<div class="ref-item" id="time-TimeZone-offset_at_timestamp" data-of="time.TimeZone"><a class="ref-name" href="#time-TimeZone-offset_at_timestamp">time.TimeZone.offset_at_timestamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/time/tzif.blood#L239" target="_blank" rel="noopener" title="time.TimeZone.offset_at_timestamp on GitHub">pkg/time/tzif.blood ↗</a></div>

```blood sig
pub fn time.TimeZone.offset_at_timestamp(tz: TimeZone, t: std.time.Timestamp) -> ZoneInfo
```

Returns the active `ZoneInfo` at `t`.

<div class="ref-item" id="time-TimeZone-parse" data-of="time.TimeZone"><a class="ref-name" href="#time-TimeZone-parse">time.TimeZone.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/time/tzif.blood#L190" target="_blank" rel="noopener" title="time.TimeZone.parse on GitHub">pkg/time/tzif.blood ↗</a></div>

```blood sig
pub fn time.TimeZone.parse(bytes: [u8]) -> TimeZone fails { TzError }
```

Parses an RFC 8536 / RFC 9636 TZif (v1–v4) byte slice.

Leap-second files (`leapcnt != 0` in the parsed block, such as `right/*`) are rejected with
`TzErrorKind.UnsupportedLeapSeconds` because their transitions are encoded in UNIX leap time
rather than POSIX Unix seconds.

For compatibility, v2 footers accept v3+ signed `-167..=167` transition hours (an RFC 8536 /
RFC 9636 section 3.3.2 relaxation).

<div class="ref-item" id="time-TimeZone-resolve_civil" data-of="time.TimeZone"><a class="ref-name" href="#time-TimeZone-resolve_civil">time.TimeZone.resolve_civil</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/time/tzif.blood#L390" target="_blank" rel="noopener" title="time.TimeZone.resolve_civil on GitHub">pkg/time/tzif.blood ↗</a></div>

```blood sig
pub fn time.TimeZone.resolve_civil(tz: TimeZone, dt: std.time.DateTime) -> LocalResolve
```

Resolves a local civil [`std.time.DateTime`](std-time.html#std-time-DateTime) (ignoring sub-second nanoseconds) in `tz`.

<div class="ref-item" id="time-TimeZone-resolve_local" data-of="time.TimeZone"><a class="ref-name" href="#time-TimeZone-resolve_local">time.TimeZone.resolve_local</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/time/tzif.blood#L258" target="_blank" rel="noopener" title="time.TimeZone.resolve_local on GitHub">pkg/time/tzif.blood ↗</a></div>

```blood sig
pub fn time.TimeZone.resolve_local(tz: TimeZone, local_unix_secs: i64) -> LocalResolve
```

Resolves a local wall-clock timestamp (expressed as seconds since `1970-01-01T00:00:00` local
time) to a `LocalResolve`.

<div class="ref-item" id="time-TimeZone-transition_count" data-of="time.TimeZone"><a class="ref-name" href="#time-TimeZone-transition_count">time.TimeZone.transition_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/time/tzif.blood#L170" target="_blank" rel="noopener" title="time.TimeZone.transition_count on GitHub">pkg/time/tzif.blood ↗</a></div>

```blood sig
pub fn time.TimeZone.transition_count(tz: TimeZone) -> u64
```

Returns the number of explicit transition instants stored in `tz`.

<div class="ref-item" id="time-TimeZone-utc" data-of="time.TimeZone"><a class="ref-name" href="#time-TimeZone-utc">time.TimeZone.utc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/time/tzif.blood#L143" target="_blank" rel="noopener" title="time.TimeZone.utc on GitHub">pkg/time/tzif.blood ↗</a></div>

```blood sig
pub fn time.TimeZone.utc() -> TimeZone
```

Returns the fixed UTC time zone (`+00:00`, `"UTC"`).

<div class="ref-item" id="time-TimeZone-version" data-of="time.TimeZone"><a class="ref-name" href="#time-TimeZone-version">time.TimeZone.version</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/time/tzif.blood#L165" target="_blank" rel="noopener" title="time.TimeZone.version on GitHub">pkg/time/tzif.blood ↗</a></div>

```blood sig
pub fn time.TimeZone.version(tz: TimeZone) -> Option<u8>
```

Returns the TZif format version (`1`–`4`) for parsed zones, or `.None` for `TimeZone.utc` and
`TimeZone.fixed`.

</div>

<div class="ref-item" id="time-TzError"><a class="ref-name" href="#time-TzError">time.TzError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/time/tzif.blood#L62" target="_blank" rel="noopener" title="time.TzError on GitHub">pkg/time/tzif.blood ↗</a></div>

```blood sig
pub struct time.TzError { kind: TzErrorKind, offset: u64 }
```

A typed failure returned by `TimeZone.parse`, `load_from_dir`, or `load_system`.

- `kind: TzErrorKind`: Category of the failure.
- `offset: u64`: Byte offset in the input (or zone name) where the failure was detected.

<div class="ref-item" id="time-ZoneInfo"><a class="ref-name" href="#time-ZoneInfo">time.ZoneInfo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/time/tzif.blood#L71" target="_blank" rel="noopener" title="time.ZoneInfo on GitHub">pkg/time/tzif.blood ↗</a></div>

```blood sig
pub struct time.ZoneInfo { offset_secs: i32, is_dst: bool, abbrev: str }
```

The active UTC offset, DST flag, and designation at a single instant.

- `offset_secs: i32`: Offset in seconds east of UTC (negative west of UTC).
- `is_dst: bool`: Whether daylight saving time is in effect.
- `abbrev: str`: Time-zone designation (for example `"EST"`, `"EDT"`, `"UTC"`, `"+0530"`).


## Enums

<div class="ref-item" id="time-LocalResolve"><a class="ref-name" href="#time-LocalResolve">time.LocalResolve</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/time/tzif.blood#L82" target="_blank" rel="noopener" title="time.LocalResolve on GitHub">pkg/time/tzif.blood ↗</a></div>

```blood sig
pub enum time.LocalResolve { Unique (ZoneInfo), Ambiguous { earlier: ZoneInfo, later: ZoneInfo }, Gap { before: ZoneInfo, after: ZoneInfo, gap_secs: i64 } }
```

Result of resolving a local wall-clock time in a `TimeZone`.

- `Unique (ZoneInfo)`: Exactly one UTC instant maps to this local time.
- `Ambiguous { earlier: ZoneInfo, later: ZoneInfo }`: Fall-back fold: two (or more) UTC instants map to this local time (`earlier` before `later`).
- `Gap { before: ZoneInfo, after: ZoneInfo, gap_secs: i64 }`: Spring-forward gap: no UTC instant maps to this local time.  `gap_secs` is `i64` because RFC 8536 `utoff` spans `i32` (`[-2^31 + 1, 2^31 - 1]`), whose difference can exceed `i32.MAX`.

<div class="ref-item" id="time-TzErrorKind"><a class="ref-name" href="#time-TzErrorKind">time.TzErrorKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/time/tzif.blood#L20" target="_blank" rel="noopener" title="time.TzErrorKind on GitHub">pkg/time/tzif.blood ↗</a></div>

```blood sig
pub enum time.TzErrorKind { TooLarge, Truncated, BadMagic, UnsupportedVersion, InvalidHeader, UnsupportedLeapSeconds, UnsortedTransitions, InvalidTypeIndex, InvalidOffset, InvalidIsDst, InvalidDesigIndex, UnterminatedAbbrev, InvalidAbbrev, InvalidIndicator, TrailingData, InvalidFooter, InvalidZoneName }
```

Why a TZif buffer, POSIX TZ footer, or zone name was rejected.

- `TooLarge`: Input exceeds `MAX_TZIF_BYTES`.
- `Truncated`: Input ended before the header, body, or second TZif block completed.
- `BadMagic`: Missing `"TZif"` magic header.
- `UnsupportedVersion`: Version byte is not NUL (v1), `'2'`, `'3'`, `'4'`, or the v2+ header mismatched v1.
- `InvalidHeader`: Header counts violate RFC 8536 (`typecnt == 0`, `typecnt > 256`, `charcnt == 0`, or indicator count mismatch).
- `UnsupportedLeapSeconds`: The parsed TZif data block contains leap-second records (`leapcnt != 0`, e.g. `right/*`), whose transitions are stored in UNIX leap time rather than POSIX Unix seconds.
- `UnsortedTransitions`: Transition times are not strictly increasing.
- `InvalidTypeIndex`: A transition's local-time type index is `>= typecnt`.
- `InvalidOffset`: A local-time type record carries `utoff == i32.MIN` (forbidden by RFC 8536).
- `InvalidIsDst`: A local-time type record carries an `isdst` byte other than `0` or `1`.
- `InvalidDesigIndex`: A local-time type record's `desigidx` is `>= charcnt`.
- `UnterminatedAbbrev`: A designation string is not NUL-terminated within `charcnt`.
- `InvalidAbbrev`: A designation string is not valid UTF-8.
- `InvalidIndicator`: A `std`/`wall` or `UT`/`local` indicator byte is neither `0` nor `1`, or `UT`/`local` is `1` without a matching `std`/`wall` indicator of `1` (RFC 8536 §3.2).
- `TrailingData`: Unexpected trailing bytes after a v1 TZif data block.
- `InvalidFooter`: Missing newline wrapper, embedded NUL/newline or non-ASCII byte, malformed POSIX TZ footer, or a footer that disagrees with the final explicit transition.
- `InvalidZoneName`: Zone name failed path-traversal or ASCII validation.


## Functions

<div class="ref-item" id="time-is_valid_zone_name"><a class="ref-name" href="#time-is_valid_zone_name">time.is_valid_zone_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/time/load.blood#L69" target="_blank" rel="noopener" title="time.is_valid_zone_name on GitHub">pkg/time/load.blood ↗</a></div>

```blood sig
pub fn time.is_valid_zone_name(name: str) -> bool
```

Returns `true` when `name` is a safe relative zone name: non-empty, at most 255 bytes, printable
ASCII without `\` or `:`, no leading/trailing `/`, no empty segment, and no `.` or `..` segment.

<div class="ref-item" id="time-load_from_dir"><a class="ref-name" href="#time-load_from_dir">time.load_from_dir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/time/load.blood#L199" target="_blank" rel="noopener" title="time.load_from_dir on GitHub">pkg/time/load.blood ↗</a></div>

```blood sig
pub fn time.load_from_dir(dir: str, name: str) -> TimeZone needs { std.sys.Fs } fails { TzError, std.sys.IoError }
```

Loads and parses `<dir>/<name>` using [`std.sys.Fs.read_regular_bounded_nofollow`](std-sys.html#std-sys-Fs-read_regular_bounded_nofollow), capped at
`MAX_TZIF_BYTES`.

Fails with `TzErrorKind.InvalidZoneName` before touching the filesystem when `name` fails
`is_valid_zone_name`. Because the final path component is opened without following symbolic
links (`O_NOFOLLOW`), alias symlinks in a zoneinfo tree (such as `UTC -> Etc/UTC` on some Linux
distributions) fail with [`std.sys.IoError`](std-sys.html#std-sys-IoError); call `load_system` for the system zoneinfo
tree, pass the canonical zone name, or read the file with an explicit symlink policy and call
`TimeZone.parse`.

<div class="ref-item" id="time-load_system"><a class="ref-name" href="#time-load_system">time.load_system</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/time/load.blood#L228" target="_blank" rel="noopener" title="time.load_system on GitHub">pkg/time/load.blood ↗</a></div>

```blood sig
pub fn time.load_system(name: str) -> TimeZone needs { std.sys.Fs } fails { TzError, std.sys.IoError }
```

Loads and parses a named time zone from `DEFAULT_ZONEINFO_DIR` (`"/usr/share/zoneinfo"`),
capped at `MAX_TZIF_BYTES`.

Fails with `TzErrorKind.InvalidZoneName` before touching the filesystem when `name` fails
`is_valid_zone_name`. Unlike `load_from_dir`, canonicalizes `DEFAULT_ZONEINFO_DIR` and
the requested entry via [`std.sys.Fs.resolve`](std-sys.html#std-sys-Fs-resolve) so alias symlinks (such as `UTC -> Etc/UTC` or
`Atlantic/Jan_Mayen -> ../Europe/Oslo`) and a symlinked zoneinfo root work.

Only the final resolved target is confined strictly inside the canonical root directory: an
intermediate link that leaves and returns (such as `localtime -> /etc/localtime ->
/usr/share/zoneinfo/Etc/UTC`) is accepted, and resolution errors encountered while walking
(such as `ELOOP` past [`std.path.MAX_SYMLINKS`](std-path.html#std-path-MAX_SYMLINKS), or `NotDir`/`NotFound` on intermediate
components) propagate directly before the containment check runs. Any final target outside the
canonical root (or equal to the root itself) fails with `std.sys.IoKind.Denied`. The resolved
file is then read through [`std.sys.Fs.read_regular_bounded_nofollow`](std-sys.html#std-sys-Fs-read_regular_bounded_nofollow), rejecting directories,
non-regular files, files larger than `MAX_TZIF_BYTES`, and a trailing symlink swapped in at
the resolved leaf. Every [`std.sys.IoError`](std-sys.html#std-sys-IoError) is labeled with the requested path rather than the
resolved target.

Assumes every directory traversed during resolution and the final open cannot be concurrently
replaced by untrusted writers: `DEFAULT_ZONEINFO_DIR`, its ancestors, its canonical root and
ancestors (when it is a symlink), subdirectories inside the canonical root (such as `Etc/` in
`Etc/UTC`), and any outside directories traversed by intermediate links. [`std.sys.Fs`](std-sys.html#std-sys-Fs) is
path-based without handle-relative opens, so a directory swap between resolution and open
cannot be prevented here.


## Constants

<div class="ref-item" id="time-DEFAULT_ZONEINFO_DIR"><a class="ref-name" href="#time-DEFAULT_ZONEINFO_DIR">time.DEFAULT_ZONEINFO_DIR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/time/load.blood#L5" target="_blank" rel="noopener" title="time.DEFAULT_ZONEINFO_DIR on GitHub">pkg/time/load.blood ↗</a></div>

```blood sig
pub const time.DEFAULT_ZONEINFO_DIR: str
```

Default system zoneinfo directory on POSIX hosts.

<div class="ref-item" id="time-MAX_TZIF_BYTES"><a class="ref-name" href="#time-MAX_TZIF_BYTES">time.MAX_TZIF_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/time/tzif.blood#L9" target="_blank" rel="noopener" title="time.MAX_TZIF_BYTES on GitHub">pkg/time/tzif.blood ↗</a></div>

```blood sig
pub const time.MAX_TZIF_BYTES: u64
```

Maximum TZif byte payload accepted by `TimeZone.parse` and `load_from_dir` (1 MiB).


## Trait implementations

<p class="ref-impls"><code id="time-Eq_for_LocalResolve">Eq for time.LocalResolve</code> <code id="time-Eq_for_TzError">Eq for time.TzError</code> <code id="time-Eq_for_TzErrorKind">Eq for time.TzErrorKind</code> <code id="time-Eq_for_ZoneInfo">Eq for time.ZoneInfo</code> <code id="time-Show_for_LocalResolve">Show for time.LocalResolve</code> <code id="time-Show_for_TzError">Show for time.TzError</code> <code id="time-Show_for_TzErrorKind">Show for time.TzErrorKind</code> <code id="time-Show_for_ZoneInfo">Show for time.ZoneInfo</code></p>


## Files

| File | Items |
|---|---|
| [pkg/time/load.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/time/load.blood) | 4 |
| [pkg/time/tzif.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/time/tzif.blood) | 17 |

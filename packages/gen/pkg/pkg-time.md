---
title: time
description: Time zones. 21 public items.
---

```sh
blood pkg add time
```

This page has the README from [pkg/time](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/time) at v0.0.21, then [every public item](#api). Its code samples are upstream's and weren't compiled for this site.

Pure-Blood RFC 8536 / RFC 9636 TZif (v1–v4) reader, POSIX TZ footer evaluator, and named time-zone loader. Zero `unsafe`, zero FFI.

`TimeZone.parse`, `TimeZone.utc`, `TimeZone.fixed`, and all lookup methods are pure (`needs {}`) and operate on byte slices so they work identically on native, VM, and Wasm targets. `load_from_dir` and `load_system` are the only functions that require `std.sys.Fs`.

## Key exports

- `tzif.blood` — `TimeZone`, `ZoneInfo`, `LocalResolve`, `TzError`, `TzErrorKind`, `MAX_TZIF_BYTES`
  - `TimeZone.parse(bytes)` — strict TZif v1–v4 parser (overflow-checked bounds, `typecnt <= 256`, shared NUL-terminated designation table, strictly increasing transitions, `isut`/`isstd` consistency, and trailing POSIX TZ footers validated against the final explicit transition); leap-second (`right/*`) files with `leapcnt != 0` are rejected with `TzErrorKind.UnsupportedLeapSeconds`
  - `TimeZone.utc()`, `TimeZone.fixed(offset_secs, abbrev)` — fixed-offset constructors
  - `TimeZone.offset_at(unix_secs)`, `TimeZone.offset_at_timestamp(t)`, `TimeZone.date_time_at(t)` — `O(log N)` transition lookup (time type `0` before the first transition per RFC 8536/9636 §3.2) with exact proleptic-Gregorian POSIX footer evaluation across the full `i64` second range
  - `TimeZone.resolve_local(local_unix_secs)`, `TimeZone.resolve_civil(dt)` — maps a wall-clock time to `Unique`, `Ambiguous` (fall-back fold), or `Gap` (spring-forward skip)
  - `TimeZone.version()`, `TimeZone.transition_count()`, `TimeZone.footer()` — metadata accessors
- `load.blood` — `DEFAULT_ZONEINFO_DIR`, `is_valid_zone_name`, `load_from_dir`, `load_system`
  - Validates zone names against path traversal (non-empty, `<= 255` bytes, printable ASCII, no leading/trailing `/`, no empty/`./..` segment, no `\` or `:`)
  - Reads through `std.sys.Fs.read_regular_bounded_nofollow` capped at `MAX_TZIF_BYTES` (1 MiB); final-component symlinks (such as alias links in some system `zoneinfo` trees) are refused

## Tests

```sh
blood check pkg/time/
blood test pkg/time/tzif_tests.blood pkg/time/load_tests.blood
```

## API

Generated with `blood map` and `blood show` from blood 0.0.21. Parameters borrow unless the signature says `mut` or `move`.

| File | Items |
|---|---|
| [pkg/time/load.blood](#pkg-time-load-blood) | 4 |
| [pkg/time/tzif.blood](#pkg-time-tzif-blood) | 17 |

## pkg/time/load.blood

<p class="ref-kind">Constants</p>

<div class="ref-item" id="time-DEFAULT_ZONEINFO_DIR"><a class="ref-name" href="#time-DEFAULT_ZONEINFO_DIR">time.DEFAULT_ZONEINFO_DIR</a></div>

```blood sig
pub const DEFAULT_ZONEINFO_DIR: str
```

Default system zoneinfo directory on POSIX hosts.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="time-is_valid_zone_name"><a class="ref-name" href="#time-is_valid_zone_name">time.is_valid_zone_name</a></div>

```blood sig
pub fn is_valid_zone_name(name: str) -> bool
```

Returns `true` when `name` is a safe relative zone name: non-empty, at most 255 bytes, printable
ASCII without `\` or `:`, no leading/trailing `/`, no empty segment, and no `.` or `..` segment.

<div class="ref-item" id="time-load_from_dir"><a class="ref-name" href="#time-load_from_dir">time.load_from_dir</a></div>

```blood sig
pub fn load_from_dir(dir: str, name: str) -> TimeZone needs { std.sys.Fs } fails { TzError, std.sys.IoError }
```

Loads and parses `<dir>/<name>` using [`std.sys.Fs.read_regular_bounded_nofollow`](std-sys.html#std-sys-Fs-read_regular_bounded_nofollow), capped at
`MAX_TZIF_BYTES`.

Fails with `TzErrorKind.InvalidZoneName` before touching the filesystem when `name` fails
`is_valid_zone_name`. Because the final path component is opened without following symbolic
links (`O_NOFOLLOW`), alias symlinks in a zoneinfo tree (such as `UTC -> Etc/UTC` on some Linux
distributions) fail with [`std.sys.IoError`](std-sys.html#std-sys-IoError); pass the canonical zone name or read the file with
an explicit symlink policy and call `TimeZone.parse`.

<div class="ref-item" id="time-load_system"><a class="ref-name" href="#time-load_system">time.load_system</a></div>

```blood sig
pub fn load_system(name: str) -> TimeZone needs { std.sys.Fs } fails { TzError, std.sys.IoError }
```

Loads and parses a named time zone from `DEFAULT_ZONEINFO_DIR` (`"/usr/share/zoneinfo"`).


## pkg/time/tzif.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="time-TimeZone"><a class="ref-name" href="#time-TimeZone">time.TimeZone</a></div>

```blood sig
pub struct TimeZone
```

A parsed or fixed-offset time zone.

<div class="ref-item" id="time-TzError"><a class="ref-name" href="#time-TzError">time.TzError</a></div>

```blood sig
pub struct TzError { kind: TzErrorKind, offset: u64 }
```

A typed failure returned by `TimeZone.parse`, `load_from_dir`, or `load_system`.

- `kind: TzErrorKind`: Category of the failure.
- `offset: u64`: Byte offset in the input (or zone name) where the failure was detected.

<div class="ref-item" id="time-ZoneInfo"><a class="ref-name" href="#time-ZoneInfo">time.ZoneInfo</a></div>

```blood sig
pub struct ZoneInfo { offset_secs: i32, is_dst: bool, abbrev: str }
```

The active UTC offset, DST flag, and designation at a single instant.

- `offset_secs: i32`: Offset in seconds east of UTC (negative west of UTC).
- `is_dst: bool`: Whether daylight saving time is in effect.
- `abbrev: str`: Time-zone designation (for example `"EST"`, `"EDT"`, `"UTC"`, `"+0530"`).

<p class="ref-kind">Enums</p>

<div class="ref-item" id="time-LocalResolve"><a class="ref-name" href="#time-LocalResolve">time.LocalResolve</a></div>

```blood sig
pub enum LocalResolve { Unique (ZoneInfo), Ambiguous { earlier: ZoneInfo, later: ZoneInfo }, Gap { before: ZoneInfo, after: ZoneInfo, gap_secs: i64 } }
```

Result of resolving a local wall-clock time in a `TimeZone`.

- `Unique (ZoneInfo)`: Exactly one UTC instant maps to this local time.
- `Ambiguous { earlier: ZoneInfo, later: ZoneInfo }`: Fall-back fold: two (or more) UTC instants map to this local time (`earlier` before `later`).
- `Gap { before: ZoneInfo, after: ZoneInfo, gap_secs: i64 }`: Spring-forward gap: no UTC instant maps to this local time.  `gap_secs` is `i64` because RFC 8536 `utoff` spans `i32` (`[-2^31 + 1, 2^31 - 1]`), whose difference can exceed `i32.MAX`.

<div class="ref-item" id="time-TzErrorKind"><a class="ref-name" href="#time-TzErrorKind">time.TzErrorKind</a></div>

```blood sig
pub enum TzErrorKind { TooLarge, Truncated, BadMagic, UnsupportedVersion, InvalidHeader, UnsupportedLeapSeconds, UnsortedTransitions, InvalidTypeIndex, InvalidOffset, InvalidIsDst, InvalidDesigIndex, UnterminatedAbbrev, InvalidAbbrev, InvalidIndicator, TrailingData, InvalidFooter, InvalidZoneName }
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
- `InvalidIndicator`: A `std`/`wall` or `UT`/`local` indicator byte is neither `0` nor `1`.
- `TrailingData`: Unexpected trailing bytes after a v1 TZif data block.
- `InvalidFooter`: Missing newline wrapper, embedded NUL/newline, or malformed POSIX TZ footer.
- `InvalidZoneName`: Zone name failed path-traversal or ASCII validation.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="time-MAX_TZIF_BYTES"><a class="ref-name" href="#time-MAX_TZIF_BYTES">time.MAX_TZIF_BYTES</a></div>

```blood sig
pub const MAX_TZIF_BYTES: u64
```

Maximum TZif byte payload accepted by `TimeZone.parse` and `load_from_dir` (1 MiB).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="time-TimeZone-date_time_at"><a class="ref-name" href="#time-TimeZone-date_time_at">time.TimeZone.date_time_at</a></div>

```blood sig
pub fn TimeZone.date_time_at(tz: TimeZone, t: std.time.Timestamp) -> std.time.DateTime
```

Converts `t` into a local [`std.time.DateTime`](std-time.html#std-time-DateTime) using `tz`'s offset at `t`.

<div class="ref-item" id="time-TimeZone-fixed"><a class="ref-name" href="#time-TimeZone-fixed">time.TimeZone.fixed</a></div>

```blood sig
pub fn TimeZone.fixed(offset_secs: i32, abbrev: str) -> TimeZone
```

Returns a fixed-offset time zone with no transitions and `is_dst = false`.

<div class="ref-item" id="time-TimeZone-footer"><a class="ref-name" href="#time-TimeZone-footer">time.TimeZone.footer</a></div>

```blood sig
pub fn TimeZone.footer(tz: TimeZone) -> Option<str>
```

Returns the non-empty trailing POSIX TZ footer string, if one was present.

<div class="ref-item" id="time-TimeZone-offset_at"><a class="ref-name" href="#time-TimeZone-offset_at">time.TimeZone.offset_at</a></div>

```blood sig
pub fn TimeZone.offset_at(tz: TimeZone, unix_secs: i64) -> ZoneInfo
```

Returns the active `ZoneInfo` at `unix_secs` (seconds since `1970-01-01T00:00:00Z`).

Per RFC 8536 / RFC 9636 §3.2, timestamps before the first transition (and zones with zero
transitions and no footer) use time type `0`.

<div class="ref-item" id="time-TimeZone-offset_at_timestamp"><a class="ref-name" href="#time-TimeZone-offset_at_timestamp">time.TimeZone.offset_at_timestamp</a></div>

```blood sig
pub fn TimeZone.offset_at_timestamp(tz: TimeZone, t: std.time.Timestamp) -> ZoneInfo
```

Returns the active `ZoneInfo` at `t`.

<div class="ref-item" id="time-TimeZone-parse"><a class="ref-name" href="#time-TimeZone-parse">time.TimeZone.parse</a></div>

```blood sig
pub fn TimeZone.parse(bytes: [u8]) -> TimeZone fails { TzError }
```

Parses an RFC 8536 / RFC 9636 TZif (v1–v4) byte slice.

Leap-second files (`leapcnt != 0` in the parsed block, such as `right/*`) are rejected with
`TzErrorKind.UnsupportedLeapSeconds` because their transitions are encoded in UNIX leap time
rather than POSIX Unix seconds.

<div class="ref-item" id="time-TimeZone-resolve_civil"><a class="ref-name" href="#time-TimeZone-resolve_civil">time.TimeZone.resolve_civil</a></div>

```blood sig
pub fn TimeZone.resolve_civil(tz: TimeZone, dt: std.time.DateTime) -> LocalResolve
```

Resolves a local civil [`std.time.DateTime`](std-time.html#std-time-DateTime) (ignoring sub-second nanoseconds) in `tz`.

<div class="ref-item" id="time-TimeZone-resolve_local"><a class="ref-name" href="#time-TimeZone-resolve_local">time.TimeZone.resolve_local</a></div>

```blood sig
pub fn TimeZone.resolve_local(tz: TimeZone, local_unix_secs: i64) -> LocalResolve
```

Resolves a local wall-clock timestamp (expressed as seconds since `1970-01-01T00:00:00` local
time) to a `LocalResolve`.

<div class="ref-item" id="time-TimeZone-transition_count"><a class="ref-name" href="#time-TimeZone-transition_count">time.TimeZone.transition_count</a></div>

```blood sig
pub fn TimeZone.transition_count(tz: TimeZone) -> u64
```

Returns the number of explicit transition instants stored in `tz`.

<div class="ref-item" id="time-TimeZone-utc"><a class="ref-name" href="#time-TimeZone-utc">time.TimeZone.utc</a></div>

```blood sig
pub fn TimeZone.utc() -> TimeZone
```

Returns the fixed UTC time zone (`+00:00`, `"UTC"`).

<div class="ref-item" id="time-TimeZone-version"><a class="ref-name" href="#time-TimeZone-version">time.TimeZone.version</a></div>

```blood sig
pub fn TimeZone.version(tz: TimeZone) -> Option<u8>
```

Returns the TZif format version (`1`–`4`) for parsed zones, or `.None` for `TimeZone.utc` and
`TimeZone.fixed`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="time-Eq_for_LocalResolve">Eq for time.LocalResolve</code> <code id="time-Eq_for_TzError">Eq for time.TzError</code> <code id="time-Eq_for_TzErrorKind">Eq for time.TzErrorKind</code> <code id="time-Eq_for_ZoneInfo">Eq for time.ZoneInfo</code> <code id="time-Show_for_LocalResolve">Show for time.LocalResolve</code> <code id="time-Show_for_TzError">Show for time.TzError</code> <code id="time-Show_for_TzErrorKind">Show for time.TzErrorKind</code> <code id="time-Show_for_ZoneInfo">Show for time.ZoneInfo</code></p>


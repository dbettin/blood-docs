---
title: std/time
description: Dates, times, durations, instants and calendar math. 54 public items, generated from blood's own signatures and doc comments.
---

Generated with `blood map --sig --docs` from blood 0.0.19. Parameters borrow unless the signature says `mut` or `move`. Look one up offline with `blood show --docs NAME`.

| File | Items |
|---|---|
| [std/time.blood](#std-time-blood) | 54 |

## std/time.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-time-Date"><a class="ref-name" href="#std-time-Date">std.time.Date</a></div>

```blood sig
pub struct std.time.Date
```

A calendar date.

<div class="ref-item" id="std-time-DateTime"><a class="ref-name" href="#std-time-DateTime">std.time.DateTime</a></div>

```blood sig
pub struct std.time.DateTime
```

<div class="ref-item" id="std-time-Duration"><a class="ref-name" href="#std-time-Duration">std.time.Duration</a></div>

```blood sig
pub struct std.time.Duration
```

A span of time in nanoseconds; negative is earlier.

<div class="ref-item" id="std-time-Instant"><a class="ref-name" href="#std-time-Instant">std.time.Instant</a></div>

```blood sig
pub struct std.time.Instant
```

A reading of the monotonic clock (`std.sys.Clock.now`): only differences mean anything.

<div class="ref-item" id="std-time-TimeOfDay"><a class="ref-name" href="#std-time-TimeOfDay">std.time.TimeOfDay</a></div>

```blood sig
pub struct std.time.TimeOfDay
```

A time on a 24-hour clock, to the nanosecond, with no leap seconds.

<div class="ref-item" id="std-time-Timer"><a class="ref-name" href="#std-time-Timer">std.time.Timer</a></div>

```blood sig
pub struct std.time.Timer
```

A stopwatch over the program's monotonic clock: `Timer.start()` reads `std.sys.Clock` once and `elapsed_ns` / `elapsed_ms` give the span since.

<div class="ref-item" id="std-time-Timestamp"><a class="ref-name" href="#std-time-Timestamp">std.time.Timestamp</a></div>

```blood sig
pub struct std.time.Timestamp
```

Wall-clock time as nanoseconds since 1970-01-01T00:00:00Z, ignoring leap seconds; negative before it.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-time-Weekday"><a class="ref-name" href="#std-time-Weekday">std.time.Weekday</a></div>

```blood sig
pub enum std.time.Weekday
```

A day of the week, ordered Monday through Sunday.

<p class="ref-kind">Refined types</p>

<div class="ref-item" id="std-time-Day"><a class="ref-name" href="#std-time-Day">std.time.Day</a></div>

```blood sig
pub type std.time.Day = u8 where self >= 1 && self <= 31
```

<div class="ref-item" id="std-time-Hour"><a class="ref-name" href="#std-time-Hour">std.time.Hour</a></div>

```blood sig
pub type std.time.Hour = u8 where self < 24
```

<div class="ref-item" id="std-time-Minute"><a class="ref-name" href="#std-time-Minute">std.time.Minute</a></div>

```blood sig
pub type std.time.Minute = u8 where self < 60
```

<div class="ref-item" id="std-time-Month"><a class="ref-name" href="#std-time-Month">std.time.Month</a></div>

```blood sig
pub type std.time.Month = u8 where self >= 1 && self <= 12
```

<div class="ref-item" id="std-time-Nano"><a class="ref-name" href="#std-time-Nano">std.time.Nano</a></div>

```blood sig
pub type std.time.Nano = u32 where self < 1000000000
```

<div class="ref-item" id="std-time-Second"><a class="ref-name" href="#std-time-Second">std.time.Second</a></div>

```blood sig
pub type std.time.Second = u8 where self < 60
```

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-time-CIVIL_MAX_DAY"><a class="ref-name" href="#std-time-CIVIL_MAX_DAY">std.time.CIVIL_MAX_DAY</a></div>

```blood sig
pub const std.time.CIVIL_MAX_DAY: i64
```

<div class="ref-item" id="std-time-CIVIL_MIN_DAY"><a class="ref-name" href="#std-time-CIVIL_MIN_DAY">std.time.CIVIL_MIN_DAY</a></div>

```blood sig
pub const std.time.CIVIL_MIN_DAY: i64
```

The day numbers `civil_from_days` answers: the first day of year `i32.MIN` and the last day of year `i32.MAX`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-time-add"><a class="ref-name" href="#std-time-add">std.time.add</a></div>

```blood sig
pub fn std.time.add(t: std.time.Timestamp, d: std.time.Duration) -> std.time.Timestamp fails { std.Overflow }
```

`t` shifted by `d`, or `Overflow` outside the `i64` nanosecond range.

<div class="ref-item" id="std-time-add_days"><a class="ref-name" href="#std-time-add_days">std.time.add_days</a></div>

```blood sig
pub fn std.time.add_days(d: std.time.Date, n: i64) -> std.time.Date
```

The date `n` days after `d` (before it when `n` is negative).

<div class="ref-item" id="std-time-add_days_checked"><a class="ref-name" href="#std-time-add_days_checked">std.time.add_days_checked</a></div>

```blood sig
pub fn std.time.add_days_checked(d: std.time.Date, n: i64) -> Option<std.time.Date>
```

`add_days` for a shift a caller was handed from outside: `.None` when `n` overflows `i64` or lands past [`std.time.CIVIL_MIN_DAY`](std-time.html#std-time-CIVIL_MIN_DAY)/[`std.time.CIVIL_MAX_DAY`](std-time.html#std-time-CIVIL_MAX_DAY), so a duration no calendar can name is refused rather than trapping.

<div class="ref-item" id="std-time-add_months"><a class="ref-name" href="#std-time-add_months">std.time.add_months</a></div>

```blood sig
pub fn std.time.add_months(d: std.time.Date, n: i64) -> std.time.Date
```

The date `n` months after `d`, with the day clamped to the new month: Jan 31 + 1 month is Feb 28 (29 in a leap year).

<div class="ref-item" id="std-time-add_months_checked"><a class="ref-name" href="#std-time-add_months_checked">std.time.add_months_checked</a></div>

```blood sig
pub fn std.time.add_months_checked(d: std.time.Date, n: i64) -> Option<std.time.Date>
```

`add_months` for a shift a caller was handed from outside: `.None` when `n` overflows `i64` or lands outside the `i32` year range (`i32.MIN..=i32.MAX`), so a shift no `Date` can name is refused rather than trapping.

<div class="ref-item" id="std-time-at_offset"><a class="ref-name" href="#std-time-at_offset">std.time.at_offset</a></div>

```blood sig
pub fn std.time.at_offset(t: std.time.Timestamp, offset: i64) -> std.time.DateTime
```

The date and time of `t` on a clock `offset` seconds east of UTC.

<div class="ref-item" id="std-time-between"><a class="ref-name" href="#std-time-between">std.time.between</a></div>

```blood sig
pub fn std.time.between(a: std.time.Timestamp, b: std.time.Timestamp) -> std.time.Duration
```

The span from `a` to `b` (`b - a`), clamped to `i64`.

<div class="ref-item" id="std-time-civil_from_days"><a class="ref-name" href="#std-time-civil_from_days">std.time.civil_from_days</a></div>

```blood sig
pub fn std.time.civil_from_days(n: i64) -> std.time.Date requires n >= std.time.CIVIL_MIN_DAY && n <= std.time.CIVIL_MAX_DAY
```

The date `n` days after 1970-01-01, for any day of an `i32` year.

<div class="ref-item" id="std-time-date"><a class="ref-name" href="#std-time-date">std.time.date</a></div>

```blood sig
pub fn std.time.date(year: i32, month: std.time.Month, day: std.time.Day) -> std.time.Date fails { std.Malformed }
```

The date `year-month-day`.

<div class="ref-item" id="std-time-days_from_civil"><a class="ref-name" href="#std-time-days_from_civil">std.time.days_from_civil</a></div>

```blood sig
pub fn std.time.days_from_civil(d: std.time.Date) -> i64
```

Days from 1970-01-01 to `d`; negative before it.

<div class="ref-item" id="std-time-days_in_month"><a class="ref-name" href="#std-time-days_in_month">std.time.days_in_month</a></div>

```blood sig
pub fn std.time.days_in_month(year: i32, month: std.time.Month) -> u8
```

<div class="ref-item" id="std-time-format_civil"><a class="ref-name" href="#std-time-format_civil">std.time.format_civil</a></div>

```blood sig
pub fn std.time.format_civil(dt: std.time.DateTime, fmt: str) -> str
```

Formats `dt` according to `fmt`; see [`std.time.push_civil`](std-time.html#std-time-push_civil) for supported directives.

<div class="ref-item" id="std-time-format_date"><a class="ref-name" href="#std-time-format_date">std.time.format_date</a></div>

```blood sig
pub fn std.time.format_date(d: std.time.Date) -> str
```

Formats `d` as ISO 8601 `YYYY-MM-DD` (stays inline for 4-digit years).

<div class="ref-item" id="std-time-format_datetime_utc"><a class="ref-name" href="#std-time-format_datetime_utc">std.time.format_datetime_utc</a></div>

```blood sig
pub fn std.time.format_datetime_utc(u: std.time.DateTime) -> str
```

`u` formatted as an RFC 3339 / ISO 8601 UTC instant (`Z`), formatting negative `i32` years with a leading `'-'` and at least four zero-padded year digits instead of wrapping `u64`.

<div class="ref-item" id="std-time-format_rfc3339"><a class="ref-name" href="#std-time-format_rfc3339">std.time.format_rfc3339</a></div>

```blood sig
pub fn std.time.format_rfc3339(t: std.time.Timestamp) -> str
```

`t` as an RFC 3339 instant in UTC, the shortest that names it exactly: `format_rfc3339(Timestamp { ns: 0 })` is `"1970-01-01T00:00:00Z"`, and a whole second has no fraction.

<div class="ref-item" id="std-time-format_time"><a class="ref-name" href="#std-time-format_time">std.time.format_time</a></div>

```blood sig
pub fn std.time.format_time(t: std.time.TimeOfDay) -> str
```

Formats `t` as a 24-hour clock `HH:MM:SS` (always 8 bytes, zero heap allocation).

<div class="ref-item" id="std-time-is_leap"><a class="ref-name" href="#std-time-is_leap">std.time.is_leap</a></div>

```blood sig
pub fn std.time.is_leap(year: i32) -> bool
```

<div class="ref-item" id="std-time-local"><a class="ref-name" href="#std-time-local">std.time.local</a></div>

```blood sig
pub fn std.time.local(t: std.time.Timestamp) -> std.time.DateTime needs { std.sys.Clock } fails { std.sys.IoError }
```

The local date and time of `t`, in the zone the program is given (`std.sys.Clock.Live` for the machine's own).

<div class="ref-item" id="std-time-millis"><a class="ref-name" href="#std-time-millis">std.time.millis</a></div>

```blood sig
pub fn std.time.millis(n: i64) -> std.time.Duration
```

A `Duration` of `n` milliseconds (`n * 1_000_000` nanoseconds).

<div class="ref-item" id="std-time-month_long"><a class="ref-name" href="#std-time-month_long">std.time.month_long</a></div>

```blood sig
pub fn std.time.month_long(m: std.time.Month) -> str
```

Full English month name (`"January"`..`"December"`), matching C-locale and RFC 9110.

<div class="ref-item" id="std-time-month_short"><a class="ref-name" href="#std-time-month_short">std.time.month_short</a></div>

```blood sig
pub fn std.time.month_short(m: std.time.Month) -> str
```

Three-letter English month name (`"Jan"`..`"Dec"`), matching C-locale and RFC 9110.

<div class="ref-item" id="std-time-nanos"><a class="ref-name" href="#std-time-nanos">std.time.nanos</a></div>

```blood sig
pub fn std.time.nanos(ns: u64) -> std.time.Duration
```

A `Duration` of `ns` nanoseconds, saturated at `std.i64.MAX` (about 292 years) so a `u64` count never wraps negative.

<div class="ref-item" id="std-time-parse_date"><a class="ref-name" href="#std-time-parse_date">std.time.parse_date</a></div>

```blood sig
pub fn std.time.parse_date(s: str) -> std.time.Date fails { std.Malformed }
```

The calendar date `s` names in strict RFC 3339 / ISO 8601 `YYYY-MM-DD` form (`0000-01-01` through `9999-12-31`), checked against month length and leap years.

<div class="ref-item" id="std-time-parse_rfc3339"><a class="ref-name" href="#std-time-parse_rfc3339">std.time.parse_rfc3339</a></div>

```blood sig
pub fn std.time.parse_rfc3339(s: str) -> std.time.Timestamp fails { std.Malformed }
```

The instant `s` names in RFC 3339 (`2026-11-06T22:05:00Z`, `2026-11-06T22:05:00.125+01:00`), in nanoseconds since 1970-01-01T00:00:00Z.

<div class="ref-item" id="std-time-push_civil"><a class="ref-name" href="#std-time-push_civil">std.time.push_civil</a></div>

```blood sig
pub fn std.time.push_civil(mut out: str, dt: std.time.DateTime, fmt: str)
```

Appends `dt` formatted according to the compact civil template `fmt`.

<div class="ref-item" id="std-time-push_date"><a class="ref-name" href="#std-time-push_date">std.time.push_date</a></div>

```blood sig
pub fn std.time.push_date(mut out: str, d: std.time.Date)
```

Appends `d` as ISO 8601 `YYYY-MM-DD`, formatting negative `i32` years with a leading `'-'` and at least four zero-padded digits.

<div class="ref-item" id="std-time-push_time"><a class="ref-name" href="#std-time-push_time">std.time.push_time</a></div>

```blood sig
pub fn std.time.push_time(mut out: str, t: std.time.TimeOfDay)
```

Appends `t` as a 24-hour clock `HH:MM:SS` (ignoring sub-second nanoseconds).

<div class="ref-item" id="std-time-seconds"><a class="ref-name" href="#std-time-seconds">std.time.seconds</a></div>

```blood sig
pub fn std.time.seconds(n: i64) -> std.time.Duration
```

A `Duration` of `n` whole seconds (`n * 1_000_000_000` nanoseconds).

<div class="ref-item" id="std-time-since"><a class="ref-name" href="#std-time-since">std.time.since</a></div>

```blood sig
pub fn std.time.since(earlier: std.time.Instant, later: std.time.Instant) -> std.time.Duration
```

The span from `earlier` to `later` (`later - earlier`), clamped to `i64`.

<div class="ref-item" id="std-time-sleep"><a class="ref-name" href="#std-time-sleep">std.time.sleep</a></div>

```blood sig
pub fn std.time.sleep(d: std.time.Duration) needs { std.sys.Clock }
```

Blocks for `d` (nothing for a zero or negative `d`), through the program's `std.sys.Clock`.

<div class="ref-item" id="std-time-Timer-elapsed_ms"><a class="ref-name" href="#std-time-Timer-elapsed_ms">std.time.Timer.elapsed_ms</a></div>

```blood sig
pub fn std.time.Timer.elapsed_ms(t: std.time.Timer) -> u64 needs { std.sys.Clock }
```

The whole milliseconds since `t` started, a fraction of one cut off.

<div class="ref-item" id="std-time-Timer-elapsed_ns"><a class="ref-name" href="#std-time-Timer-elapsed_ns">std.time.Timer.elapsed_ns</a></div>

```blood sig
pub fn std.time.Timer.elapsed_ns(t: std.time.Timer) -> u64 needs { std.sys.Clock }
```

The nanoseconds since `t` started, saturated at `0` if a clock reading precedes `start_ns`.

<div class="ref-item" id="std-time-Timer-start"><a class="ref-name" href="#std-time-Timer-start">std.time.Timer.start</a></div>

```blood sig
pub fn std.time.Timer.start() -> std.time.Timer needs { std.sys.Clock }
```

A timer that starts at the clock's reading now.

<div class="ref-item" id="std-time-utc"><a class="ref-name" href="#std-time-utc">std.time.utc</a></div>

```blood sig
pub fn std.time.utc(t: std.time.Timestamp) -> std.time.DateTime
```

The UTC date and time of `t`.

<div class="ref-item" id="std-time-wall_ns"><a class="ref-name" href="#std-time-wall_ns">std.time.wall_ns</a></div>

```blood sig
pub fn std.time.wall_ns() -> i64 needs { std.sys.Clock }
```

Wall-clock time now, in nanoseconds since 1970-01-01T00:00:00Z: `std.sys.Clock.wall().ns`.

<div class="ref-item" id="std-time-weekday"><a class="ref-name" href="#std-time-weekday">std.time.weekday</a></div>

```blood sig
pub fn std.time.weekday(d: std.time.Date) -> std.time.Weekday
```

<div class="ref-item" id="std-time-weekday_long"><a class="ref-name" href="#std-time-weekday_long">std.time.weekday_long</a></div>

```blood sig
pub fn std.time.weekday_long(w: std.time.Weekday) -> str
```

Full English weekday name (`"Monday"`..`"Sunday"`), matching C-locale and RFC 9110.

<div class="ref-item" id="std-time-weekday_short"><a class="ref-name" href="#std-time-weekday_short">std.time.weekday_short</a></div>

```blood sig
pub fn std.time.weekday_short(w: std.time.Weekday) -> str
```

Three-letter English weekday name (`"Mon"`..`"Sun"`), matching C-locale and RFC 9110.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for std.time.Duration</code> <code>std.Eq for std.time.Instant</code> <code>std.Eq for std.time.Timestamp</code> <code>std.Eq for std.time.Weekday</code> <code>std.Hash for std.time.Duration</code> <code>std.Hash for std.time.Instant</code> <code>std.Hash for std.time.Timestamp</code> <code>std.Hash for std.time.Weekday</code> <code>std.Ord for std.time.Duration</code> <code>std.Ord for std.time.Instant</code> <code>std.Ord for std.time.Timestamp</code> <code>std.Ord for std.time.Weekday</code> <code>std.Show for std.time.Duration</code> <code>std.Show for std.time.Instant</code> <code>std.Show for std.time.Timestamp</code> <code>std.Show for std.time.Weekday</code></p>


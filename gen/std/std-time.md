---
title: std/time
description: Dates, times, durations, instants and calendar math.
---

`std/time` has 55 public items in blood 0.0.30. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="std-time-Date"><a class="ref-name" href="#std-time-Date">std.time.Date</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L24" target="_blank" rel="noopener" title="std.time.Date on GitHub">std/time.blood ↗</a></div>

```blood sig
pub struct std.time.Date { year: i32, month: Month, day: Day }
```

A calendar date, ordered chronologically (`year`, `month`, `day`) and shown as ISO 8601
`YYYY-MM-DD`. Build one with `std.time.date`, which checks the day against the month.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = std.time.date(2024, 2, 29)?
std.sys.Stdio.write_out("$d\n")?
std.sys.Stdio.write_out("year ${d.year}, month ${d.month.to_u64()}, day ${d.day.to_u64()}\n")?
```

<div class="ref-item" id="std-time-DateTime"><a class="ref-name" href="#std-time-DateTime">std.time.DateTime</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L329" target="_blank" rel="noopener" title="std.time.DateTime on GitHub">std/time.blood ↗</a></div>

```blood sig
pub struct std.time.DateTime { date: Date, time: TimeOfDay }
```

A civil date and time with no time-zone offset, ordered chronologically (`date`, then `time`)
and shown as ISO 8601 `YYYY-MM-DDTHH:MM:SS` (with trimmed `.frac` when `time.nano > 0`; use
[`std.time.format_datetime_utc`](std-time.html#std-time-format_datetime_utc) to append `Z` for UTC).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let dt = std.time.utc(std.time.parse_rfc3339("2026-12-27T18:30:00Z")?)
std.sys.Stdio.write_out("$dt\n")?
std.sys.Stdio.write_out("${dt.date} at ${dt.time}\n")?
```

<div class="ref-item" id="std-time-Duration"><a class="ref-name" href="#std-time-Duration">std.time.Duration</a><a class="ref-of" href="#of-std-time-Duration">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L210" target="_blank" rel="noopener" title="std.time.Duration on GitHub">std/time.blood ↗</a></div>

```blood sig
pub struct std.time.Duration { ns: i64 }
```

A span of time in nanoseconds; negative is earlier.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = std.time.seconds(90)
std.sys.Stdio.write_out("$d is ${d.ns} ns\n")?
std.sys.Stdio.write_out("longer than a minute: ${d > std.time.seconds(60)}\n")?
```

<div class="ref-members" id="of-std-time-Duration">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-time-Duration-to_seconds_f64" data-of="std.time.Duration"><a class="ref-name" href="#std-time-Duration-to_seconds_f64">std.time.Duration.to_seconds_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L244" target="_blank" rel="noopener" title="std.time.Duration.to_seconds_f64 on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.Duration.to_seconds_f64(d: std.time.Duration) -> f64
```

Returns `d` in seconds as an `f64` (negative when earlier).

For `|d.ns| <= 2^53` (about 104 days), `d.ns` converts to `f64` without loss and the result
is correctly rounded to within 0.5 ULP. Larger magnitudes round `d.ns` to `f64` before dividing
by `1_000_000_000.0`, so they can round twice (slightly over 1 ULP in the worst case).

</div>

<div class="ref-item" id="std-time-Instant"><a class="ref-name" href="#std-time-Instant">std.time.Instant</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L216" target="_blank" rel="noopener" title="std.time.Instant on GitHub">std/time.blood ↗</a></div>

```blood sig
pub struct std.time.Instant { ns: u64 }
```

A reading of the monotonic clock (`std.sys.Clock.now`): only differences mean anything.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let a = std.time.Instant { ns: 1_000 }
let b = std.time.Instant { ns: 251_000 }
std.sys.Stdio.write_out("${std.time.since(a, b)} between the readings\n")?
```

<div class="ref-item" id="std-time-TimeOfDay"><a class="ref-name" href="#std-time-TimeOfDay">std.time.TimeOfDay</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L318" target="_blank" rel="noopener" title="std.time.TimeOfDay on GitHub">std/time.blood ↗</a></div>

```blood sig
pub struct std.time.TimeOfDay { hour: Hour, minute: Minute, second: Second, nano: Nano }
```

A time on a 24-hour clock, to the nanosecond, with no leap seconds; ordered chronologically and
shown as ISO 8601 `HH:MM:SS` (with trimmed `.frac` when `nano > 0`).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let t = std.time.TimeOfDay { hour: 9, minute: 5, second: 30, nano: 250_000_000 }
std.sys.Stdio.write_out("$t\n")?
std.sys.Stdio.write_out("${std.time.format_time(t)}\n")?
```

<div class="ref-item" id="std-time-Timer"><a class="ref-name" href="#std-time-Timer">std.time.Timer</a><a class="ref-of" href="#of-std-time-Timer">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L271" target="_blank" rel="noopener" title="std.time.Timer on GitHub">std/time.blood ↗</a></div>

```blood sig
pub struct std.time.Timer { start_ns: u64 }
```

A stopwatch over the program's monotonic clock: `Timer.start()` reads `std.sys.Clock`
once and `elapsed_ns` / `elapsed_ms` give the span since. A test wires a fake `Clock`
layer and the span is exact; the monotonic clock never jumps, so elapsed only grows.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
// Clock.Test only moves on sleep, so every run prints the same.
provide { std.sys.Clock.Test } {
    let t = std.time.Timer.start()
    std.time.sleep(std.time.millis(30))
    std.sys.Stdio.write_out("${t.elapsed_ms()} ms\n")?
}
```

<div class="ref-members" id="of-std-time-Timer">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-time-Timer-elapsed_ms" data-of="std.time.Timer"><a class="ref-name" href="#std-time-Timer-elapsed_ms">std.time.Timer.elapsed_ms</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L290" target="_blank" rel="noopener" title="std.time.Timer.elapsed_ms on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.Timer.elapsed_ms(t: std.time.Timer) -> u64 needs { std.sys.Clock }
```

The whole milliseconds since `t` started, a fraction of one cut off.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
// Clock.Test only moves on sleep, so every run prints the same.
provide { std.sys.Clock.Test } {
    let t = std.time.Timer.start()
    std.time.sleep(std.time.seconds(2))
    std.sys.Stdio.write_out("${t.elapsed_ms()} ms\n")?
}
```

<div class="ref-item" id="std-time-Timer-elapsed_ns" data-of="std.time.Timer"><a class="ref-name" href="#std-time-Timer-elapsed_ns">std.time.Timer.elapsed_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L283" target="_blank" rel="noopener" title="std.time.Timer.elapsed_ns on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.Timer.elapsed_ns(t: std.time.Timer) -> u64 needs { std.sys.Clock }
```

The nanoseconds since `t` started, saturated at `0` if a clock reading precedes `start_ns`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
// Clock.Test only moves on sleep, so every run prints the same.
provide { std.sys.Clock.Test } {
    let t = std.time.Timer.start()
    std.time.sleep(std.time.millis(3))
    std.sys.Stdio.write_out("${t.elapsed_ns()} ns\n")?
}
```

<div class="ref-item" id="std-time-Timer-start" data-of="std.time.Timer"><a class="ref-name" href="#std-time-Timer-start">std.time.Timer.start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L277" target="_blank" rel="noopener" title="std.time.Timer.start on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.Timer.start() -> std.time.Timer needs { std.sys.Clock }
```

A timer that starts at the clock's reading now.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
// Clock.Test only moves on sleep, so every run prints the same.
provide { std.sys.Clock.Test } {
    let t = std.time.Timer.start()
    std.time.sleep(std.time.millis(250))
    std.sys.Stdio.write_out("${t.elapsed_ms()} ms since start\n")?
}
```

</div>

<div class="ref-item" id="std-time-Timestamp"><a class="ref-name" href="#std-time-Timestamp">std.time.Timestamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L195" target="_blank" rel="noopener" title="std.time.Timestamp on GitHub">std/time.blood ↗</a></div>

```blood sig
pub struct std.time.Timestamp { ns: i64 }
```

Wall-clock time as nanoseconds since 1970-01-01T00:00:00Z, ignoring leap seconds; negative
before it. Covers the years 1677 to 2262.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let t = std.time.Timestamp { ns: 0 }
std.sys.Stdio.write_out("$t\n")?
std.sys.Stdio.write_out("${std.time.utc(t)}\n")?
```


## Enums

<div class="ref-item" id="std-time-Weekday"><a class="ref-name" href="#std-time-Weekday">std.time.Weekday</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L11" target="_blank" rel="noopener" title="std.time.Weekday on GitHub">std/time.blood ↗</a></div>

```blood sig
pub enum std.time.Weekday { Mon, Tue, Wed, Thu, Fri, Sat, Sun }
```

A day of the week, ordered Monday through Sunday.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let w = std.time.weekday(std.time.date(2026, 12, 27)?)
std.sys.Stdio.write_out("$w\n")?
std.sys.Stdio.write_out("weekend: ${w is .Sat | .Sun}\n")?
```


## Refined types

<div class="ref-item" id="std-time-Day"><a class="ref-name" href="#std-time-Day">std.time.Day</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L7" target="_blank" rel="noopener" title="std.time.Day on GitHub">std/time.blood ↗</a></div>

```blood sig
pub type std.time.Day = u8 where self >= 1 && self <= 31
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d: std.time.Day = 31
// let bad: std.time.Day = 32 would trap: a Day is 1 to 31
std.sys.Stdio.write_out("${d.to_u64()}\n")?
std.sys.Stdio.write_out("32 fits: ${std.time.Day.check(32) is .Some(_)}\n")?
```

<div class="ref-item" id="std-time-Hour"><a class="ref-name" href="#std-time-Hour">std.time.Hour</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L310" target="_blank" rel="noopener" title="std.time.Hour on GitHub">std/time.blood ↗</a></div>

```blood sig
pub type std.time.Hour = u8 where self < 24
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let h: std.time.Hour = 23
std.sys.Stdio.write_out("${h.to_u64()} fits, 24 fits: ${std.time.Hour.check(24) is .Some(_)}\n")?
```

<div class="ref-item" id="std-time-Minute"><a class="ref-name" href="#std-time-Minute">std.time.Minute</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L311" target="_blank" rel="noopener" title="std.time.Minute on GitHub">std/time.blood ↗</a></div>

```blood sig
pub type std.time.Minute = u8 where self < 60
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let m: std.time.Minute = 59
std.sys.Stdio.write_out("${m.to_u64()} fits, 60 fits: ${std.time.Minute.check(60) is .Some(_)}\n")?
```

<div class="ref-item" id="std-time-Month"><a class="ref-name" href="#std-time-Month">std.time.Month</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L6" target="_blank" rel="noopener" title="std.time.Month on GitHub">std/time.blood ↗</a></div>

```blood sig
pub type std.time.Month = u8 where self >= 1 && self <= 12
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let m: std.time.Month = 12
std.sys.Stdio.write_out("${m.to_u64()} is ${std.time.month_long(m)}\n")?
std.sys.Stdio.write_out("13 fits: ${std.time.Month.check(13) is .Some(_)}\n")?
```

<div class="ref-item" id="std-time-Nano"><a class="ref-name" href="#std-time-Nano">std.time.Nano</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L313" target="_blank" rel="noopener" title="std.time.Nano on GitHub">std/time.blood ↗</a></div>

```blood sig
pub type std.time.Nano = u32 where self < 1000000000
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let n: std.time.Nano = 999_999_999
std.sys.Stdio.write_out("${n.to_u64()} fits, 1_000_000_000 fits: ${std.time.Nano.check(1_000_000_000) is .Some(_)}\n")?
```

<div class="ref-item" id="std-time-Second"><a class="ref-name" href="#std-time-Second">std.time.Second</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L312" target="_blank" rel="noopener" title="std.time.Second on GitHub">std/time.blood ↗</a></div>

```blood sig
pub type std.time.Second = u8 where self < 60
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let s: std.time.Second = 59
// No leap seconds, so 60 never fits.
std.sys.Stdio.write_out("${s.to_u64()} fits, 60 fits: ${std.time.Second.check(60) is .Some(_)}\n")?
```


## Functions

<div class="ref-item" id="std-time-add"><a class="ref-name" href="#std-time-add">std.time.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L296" target="_blank" rel="noopener" title="std.time.add on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.add(t: std.time.Timestamp, d: std.time.Duration) -> std.time.Timestamp fails { std.Overflow }
```

`t` shifted by `d`, or `Overflow` outside the `i64` nanosecond range.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let t = std.time.parse_rfc3339("2026-12-31T23:59:30Z")?
let later = std.time.add(t, std.time.seconds(45))?
std.sys.Stdio.write_out("${std.time.format_rfc3339(later)}\n")?
```

<div class="ref-item" id="std-time-add_days"><a class="ref-name" href="#std-time-add_days">std.time.add_days</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L136" target="_blank" rel="noopener" title="std.time.add_days on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.add_days(d: std.time.Date, n: i64) -> std.time.Date
```

The date `n` days after `d` (before it when `n` is negative).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = std.time.date(2026, 12, 27)?
std.sys.Stdio.write_out("${std.time.add_days(d, 7)}\n")?
std.sys.Stdio.write_out("${std.time.add_days(d, -365)}\n")?
```

<div class="ref-item" id="std-time-add_days_checked"><a class="ref-name" href="#std-time-add_days_checked">std.time.add_days_checked</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L143" target="_blank" rel="noopener" title="std.time.add_days_checked on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.add_days_checked(d: std.time.Date, n: i64) -> Option<std.time.Date>
```

`add_days` for a shift a caller was handed from outside: `.None` when `n` overflows
`i64` or lands past [`std.time.CIVIL_MIN_DAY`](std-time.html#std-time-CIVIL_MIN_DAY)/[`std.time.CIVIL_MAX_DAY`](std-time.html#std-time-CIVIL_MAX_DAY), so a duration no
calendar can name is refused rather than trapping. `add_days` keeps its contract.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let last = std.time.civil_from_days(std.time.CIVIL_MAX_DAY)
std.sys.Stdio.write_out("past the last day: ${std.time.add_days_checked(last, 1) is .None}\n")?
std.sys.Stdio.write_out("${std.time.add_days_checked(last, -1) ?? last}\n")?
```

<div class="ref-item" id="std-time-add_months"><a class="ref-name" href="#std-time-add_months">std.time.add_months</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L160" target="_blank" rel="noopener" title="std.time.add_months on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.add_months(d: std.time.Date, n: i64) -> std.time.Date
```

The date `n` months after `d`, with the day clamped to the new month: Jan 31 + 1 month is
Feb 28 (29 in a leap year).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = std.time.date(2024, 1, 31)?
// The day is clamped to the end of a shorter month.
std.sys.Stdio.write_out("${std.time.add_months(d, 1)}\n")?
std.sys.Stdio.write_out("${std.time.add_months(d, 12)}\n")?
```

<div class="ref-item" id="std-time-add_months_checked"><a class="ref-name" href="#std-time-add_months_checked">std.time.add_months_checked</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L175" target="_blank" rel="noopener" title="std.time.add_months_checked on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.add_months_checked(d: std.time.Date, n: i64) -> Option<std.time.Date>
```

`add_months` for a shift a caller was handed from outside: `.None` when `n` overflows
`i64` or lands outside the `i32` year range (`i32.MIN..=i32.MAX`), so a shift no `Date`
can name is refused rather than trapping. Days clamp to the target month's length just
like `add_months`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let last = std.time.civil_from_days(std.time.CIVIL_MAX_DAY)
std.sys.Stdio.write_out("past the last month: ${std.time.add_months_checked(last, 1) is .None}\n")?
std.sys.Stdio.write_out("${std.time.add_months_checked(last, -1) ?? last}\n")?
```

<div class="ref-item" id="std-time-at_offset"><a class="ref-name" href="#std-time-at_offset">std.time.at_offset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L401" target="_blank" rel="noopener" title="std.time.at_offset on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.at_offset(t: std.time.Timestamp, offset: i64) -> std.time.DateTime
```

The date and time of `t` on a clock `offset` seconds east of UTC. Adds `offset` in seconds
after splitting `t.ns`, so timestamps near `i64.MIN` and `i64.MAX` (1677 and 2262) shift
cleanly without nanosecond overflow.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let t = std.time.parse_rfc3339("2026-12-27T18:00:00Z")?
std.sys.Stdio.write_out("Tokyo:    ${std.time.at_offset(t, 9 * 3600)}\n")?
std.sys.Stdio.write_out("New York: ${std.time.at_offset(t, -5 * 3600)}\n")?
```

<div class="ref-item" id="std-time-between"><a class="ref-name" href="#std-time-between">std.time.between</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L301" target="_blank" rel="noopener" title="std.time.between on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.between(a: std.time.Timestamp, b: std.time.Timestamp) -> std.time.Duration
```

The span from `a` to `b` (`b - a`), clamped to `i64`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let a = std.time.parse_rfc3339("2026-12-27T09:00:00Z")?
let b = std.time.parse_rfc3339("2026-12-27T17:30:00Z")?
let d = std.time.between(a, b)
std.sys.Stdio.write_out("$d, ${d.ns / 60_000_000_000} minutes\n")?
```

<div class="ref-item" id="std-time-civil_from_days"><a class="ref-name" href="#std-time-civil_from_days">std.time.civil_from_days</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L121" target="_blank" rel="noopener" title="std.time.civil_from_days on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.civil_from_days(n: i64) -> std.time.Date requires n >= std.time.CIVIL_MIN_DAY && n <= std.time.CIVIL_MAX_DAY
```

The date `n` days after 1970-01-01, for any day of an `i32` year.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.time.civil_from_days(0)}\n")?
std.sys.Stdio.write_out("${std.time.civil_from_days(20_000)}\n")?
```

<div class="ref-item" id="std-time-date"><a class="ref-name" href="#std-time-date">std.time.date</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L61" target="_blank" rel="noopener" title="std.time.date on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.date(year: i32, month: std.time.Month, day: std.time.Day) -> std.time.Date fails { std.Malformed }
```

The date `year-month-day`. Fails `Malformed { at: 0 }` when the month has no such day
(`date(2023, Month(2), Day(29))`).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.time.date(2024, 2, 29)?}\n")?
let bad = try { std.time.date(2023, 2, 29)? } catch { e => { std.sys.Stdio.write_out("2023-02-29: $e\n")?; std.time.date(2023, 2, 28)? } }
std.sys.Stdio.write_out("fell back to $bad\n")?
```

<div class="ref-item" id="std-time-days_from_civil"><a class="ref-name" href="#std-time-days_from_civil">std.time.days_from_civil</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L72" target="_blank" rel="noopener" title="std.time.days_from_civil on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.days_from_civil(d: std.time.Date) -> i64
```

Days from 1970-01-01 to `d`; negative before it.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = std.time.date(2026, 12, 27)?
std.sys.Stdio.write_out("${std.time.days_from_civil(d)} days since 1970-01-01\n")?
```

<div class="ref-item" id="std-time-days_in_month"><a class="ref-name" href="#std-time-days_in_month">std.time.days_in_month</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L56" target="_blank" rel="noopener" title="std.time.days_in_month on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.days_in_month(year: i32, month: std.time.Month) -> u8
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
std.sys.Stdio.write_out("Feb 2024: ${std.time.days_in_month(2024, 2)}\n")?
std.sys.Stdio.write_out("Feb 2023: ${std.time.days_in_month(2023, 2)}\n")?
```

<div class="ref-item" id="std-time-format_civil"><a class="ref-name" href="#std-time-format_civil">std.time.format_civil</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L886" target="_blank" rel="noopener" title="std.time.format_civil on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.format_civil(dt: std.time.DateTime, fmt: str) -> str
```

Formats `dt` according to `fmt`; see [`std.time.push_civil`](std-time.html#std-time-push_civil) for supported directives.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let dt = std.time.utc(std.time.parse_rfc3339("2026-12-27T18:05:00Z")?)
std.sys.Stdio.write_out("${std.time.format_civil(dt, "%A %e %B %Y, %H:%M")}\n")?
std.sys.Stdio.write_out("${std.time.format_civil(dt, "%a %d/%m/%y")}\n")?
```

<div class="ref-item" id="std-time-format_date"><a class="ref-name" href="#std-time-format_date">std.time.format_date</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L792" target="_blank" rel="noopener" title="std.time.format_date on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.format_date(d: std.time.Date) -> str
```

Formats `d` as ISO 8601 `YYYY-MM-DD` (stays inline for 4-digit years).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = std.time.date(-44, 3, 15)?
std.sys.Stdio.write_out("${std.time.format_date(d)}\n")?
```

<div class="ref-item" id="std-time-format_datetime_utc"><a class="ref-name" href="#std-time-format_datetime_utc">std.time.format_datetime_utc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L992" target="_blank" rel="noopener" title="std.time.format_datetime_utc on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.format_datetime_utc(u: std.time.DateTime) -> str
```

`u` formatted as an RFC 3339 / ISO 8601 UTC instant (`Z`), formatting negative `i32` years
with a leading `'-'` and at least four zero-padded year digits instead of wrapping `u64`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let dt = std.time.utc(std.time.Timestamp { ns: 1_798_394_400_500_000_000 })
std.sys.Stdio.write_out("${std.time.format_datetime_utc(dt)}\n")?
```

<div class="ref-item" id="std-time-format_rfc3339"><a class="ref-name" href="#std-time-format_rfc3339">std.time.format_rfc3339</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L1002" target="_blank" rel="noopener" title="std.time.format_rfc3339 on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.format_rfc3339(t: std.time.Timestamp) -> str
```

`t` as an RFC 3339 instant in UTC, the shortest that names it exactly:
`format_rfc3339(Timestamp { ns: 0 })` is `"1970-01-01T00:00:00Z"`, and a whole second has no
fraction.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let t = std.time.Timestamp { ns: 1_798_394_400_000_000_000 }
std.sys.Stdio.write_out("${std.time.format_rfc3339(t)}\n")?
```

<div class="ref-item" id="std-time-format_time"><a class="ref-name" href="#std-time-format_time">std.time.format_time</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L800" target="_blank" rel="noopener" title="std.time.format_time on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.format_time(t: std.time.TimeOfDay) -> str
```

Formats `t` as a 24-hour clock `HH:MM:SS` (always 8 bytes, zero heap allocation).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let t = std.time.TimeOfDay { hour: 7, minute: 4, second: 9, nano: 0 }
std.sys.Stdio.write_out("${std.time.format_time(t)}\n")?
```

<div class="ref-item" id="std-time-is_leap"><a class="ref-name" href="#std-time-is_leap">std.time.is_leap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L44" target="_blank" rel="noopener" title="std.time.is_leap on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.is_leap(year: i32) -> bool
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
for y in [1900i32, 2000, 2024, 2026] {
    std.sys.Stdio.write_out("$y: ${std.time.is_leap(y)}\n")?
}
```

<div class="ref-item" id="std-time-local"><a class="ref-name" href="#std-time-local">std.time.local</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L414" target="_blank" rel="noopener" title="std.time.local on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.local(t: std.time.Timestamp) -> std.time.DateTime needs { std.sys.Clock } fails { std.sys.IoError }
```

The local date and time of `t`, in the zone the program is given (`std.sys.Clock.Live`
for the machine's own). Fails `IoError` when the zone can't answer, rather than reading UTC.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
// Clock.Fixed reports UTC, so the example prints the same anywhere.
provide { std.sys.Clock.Fixed } {
    let dt = std.time.local(std.time.Timestamp { ns: 0 })?
    std.sys.Stdio.write_out("$dt\n")?
}
```

<div class="ref-item" id="std-time-millis"><a class="ref-name" href="#std-time-millis">std.time.millis</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L228" target="_blank" rel="noopener" title="std.time.millis on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.millis(n: i64) -> std.time.Duration
```

A `Duration` of `n` milliseconds (`n * 1_000_000` nanoseconds).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = std.time.millis(1_500)
std.sys.Stdio.write_out("$d is ${d.ns} ns\n")?
```

<div class="ref-item" id="std-time-month_long"><a class="ref-name" href="#std-time-month_long">std.time.month_long</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L683" target="_blank" rel="noopener" title="std.time.month_long on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.month_long(m: std.time.Month) -> str
```

Full English month name (`"January"`..`"December"`), matching C-locale and RFC 9110.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let months: [std.time.Month; 3] = [1, 6, 12]
for m in months {
    std.sys.Stdio.write_out("${std.time.month_long(m)}\n")?
}
```

<div class="ref-item" id="std-time-month_short"><a class="ref-name" href="#std-time-month_short">std.time.month_short</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L677" target="_blank" rel="noopener" title="std.time.month_short on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.month_short(m: std.time.Month) -> str
```

Three-letter English month name (`"Jan"`..`"Dec"`), matching C-locale and RFC 9110.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let months: [std.time.Month; 3] = [1, 6, 12]
for m in months {
    std.sys.Stdio.write_out("${std.time.month_short(m)}\n")?
}
```

<div class="ref-item" id="std-time-nanos"><a class="ref-name" href="#std-time-nanos">std.time.nanos</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L234" target="_blank" rel="noopener" title="std.time.nanos on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.nanos(ns: u64) -> std.time.Duration
```

A `Duration` of `ns` nanoseconds, saturated at `std.i64.MAX` (about 292 years) so a
`u64` count never wraps negative.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = std.time.nanos(1_250)
std.sys.Stdio.write_out("$d\n")?
```

<div class="ref-item" id="std-time-parse_date"><a class="ref-name" href="#std-time-parse_date">std.time.parse_date</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L594" target="_blank" rel="noopener" title="std.time.parse_date on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.parse_date(s: str) -> std.time.Date fails { std.Malformed }
```

The calendar date `s` names in strict RFC 3339 / ISO 8601 `YYYY-MM-DD` form (`0000-01-01`
through `9999-12-31`), checked against month length and leap years. Fails `Malformed { at }`
at the first byte that doesn't fit, or at `10` when trailing bytes follow a valid date.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.time.parse_date("2026-12-27")?}\n")?
let r = try { std.time.parse_date("2026-13-01")? } catch { e => { std.sys.Stdio.write_out("2026-13-01: $e\n")?; std.time.date(2026, 12, 1)? } }
std.sys.Stdio.write_out("used $r\n")?
```

<div class="ref-item" id="std-time-parse_rfc3339"><a class="ref-name" href="#std-time-parse_rfc3339">std.time.parse_rfc3339</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L612" target="_blank" rel="noopener" title="std.time.parse_rfc3339 on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.parse_rfc3339(s: str) -> std.time.Timestamp fails { std.Malformed }
```

The instant `s` names in RFC 3339 (`2026-11-06T22:05:00Z`,
`2026-11-06T22:05:00.125+01:00`), in nanoseconds since 1970-01-01T00:00:00Z. A fraction
past nine digits is cut at the nanosecond, and a UTC month-end `23:59:60` leap second names
the next second, as Unix time has no leap seconds. Fails `Malformed { at }` at the first byte that doesn't
fit, or at `0` when the instant is outside `Timestamp`'s range. The date, the time and the
offset are all required.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let t = std.time.parse_rfc3339("2026-11-06T22:05:00.125+01:00")?
std.sys.Stdio.write_out("${t.ns} ns\n")?
std.sys.Stdio.write_out("${std.time.format_rfc3339(t)}\n")?
```

<div class="ref-item" id="std-time-push_civil"><a class="ref-name" href="#std-time-push_civil">std.time.push_civil</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L879" target="_blank" rel="noopener" title="std.time.push_civil on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.push_civil(mut out: str, dt: std.time.DateTime, fmt: str)
```

Appends `dt` formatted according to the compact civil template `fmt`.

Supported directives: `%Y` (4+ digit year, leading `'-'` when negative), `%y` (2-digit year
within century, `00`..`99` via floor modulo), `%m` (`01`..`12`), `%d` (`01`..`31`), `%e`
(space-padded day ` 1`..`31`), `%H` (`00`..`23`), `%M` (`00`..`59`), `%S` (`00`..`59`), `%N`
(9-digit zero-padded nanoseconds), `%a`/`%A` (short/long English weekday), `%b`/`%B`
(short/long English month), `%F` (`YYYY-MM-DD`), `%T` (`HH:MM:SS`), and `%%` (literal `%`).
A trailing `%` or unknown directive (including multibyte UTF-8) is copied verbatim without
splitting a code point.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let dt = std.time.utc(std.time.Timestamp { ns: 0 })
let out = "log "
std.time.push_civil(mut out, dt, "%F %T")
std.sys.Stdio.write_out("$out\n")?
```

<div class="ref-item" id="std-time-push_date"><a class="ref-name" href="#std-time-push_date">std.time.push_date</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L789" target="_blank" rel="noopener" title="std.time.push_date on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.push_date(mut out: str, d: std.time.Date)
```

Appends `d` as ISO 8601 `YYYY-MM-DD`, formatting negative `i32` years with a leading `'-'`
and at least four zero-padded digits.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let out = "due: "
std.time.push_date(mut out, std.time.date(2027, 1, 15)?)
std.sys.Stdio.write_out("$out\n")?
```

<div class="ref-item" id="std-time-push_time"><a class="ref-name" href="#std-time-push_time">std.time.push_time</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L795" target="_blank" rel="noopener" title="std.time.push_time on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.push_time(mut out: str, t: std.time.TimeOfDay)
```

Appends `t` as a 24-hour clock `HH:MM:SS` (ignoring sub-second nanoseconds).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let out = "opens at "
std.time.push_time(mut out, std.time.TimeOfDay { hour: 8, minute: 30, second: 0, nano: 0 })
std.sys.Stdio.write_out("$out\n")?
```

<div class="ref-item" id="std-time-seconds"><a class="ref-name" href="#std-time-seconds">std.time.seconds</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L222" target="_blank" rel="noopener" title="std.time.seconds on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.seconds(n: i64) -> std.time.Duration
```

A `Duration` of `n` whole seconds (`n * 1_000_000_000` nanoseconds).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = std.time.seconds(3_600)
std.sys.Stdio.write_out("$d\n")?
```

<div class="ref-item" id="std-time-since"><a class="ref-name" href="#std-time-since">std.time.since</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L263" target="_blank" rel="noopener" title="std.time.since on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.since(earlier: std.time.Instant, later: std.time.Instant) -> std.time.Duration
```

The span from `earlier` to `later` (`later - earlier`), clamped to `i64`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let a = std.time.Instant { ns: 5_000_000 }
let b = std.time.Instant { ns: 7_500_000 }
std.sys.Stdio.write_out("${std.time.since(a, b)}\n")?
std.sys.Stdio.write_out("${std.time.since(b, a)}\n")?
```

<div class="ref-item" id="std-time-sleep"><a class="ref-name" href="#std-time-sleep">std.time.sleep</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L420" target="_blank" rel="noopener" title="std.time.sleep on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.sleep(d: std.time.Duration) needs { std.sys.Clock }
```

Blocks for `d` (nothing for a zero or negative `d`), through the program's `std.sys.Clock`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
// Clock.Test only moves on sleep, so every run prints the same.
provide { std.sys.Clock.Test } {
    let a = std.time.wall_ns()
    std.time.sleep(std.time.seconds(5))
    std.sys.Stdio.write_out("${(std.time.wall_ns() - a) / 1_000_000_000} s later\n")?
}
```

<div class="ref-item" id="std-time-utc"><a class="ref-name" href="#std-time-utc">std.time.utc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L377" target="_blank" rel="noopener" title="std.time.utc on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.utc(t: std.time.Timestamp) -> std.time.DateTime
```

The UTC date and time of `t`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let dt = std.time.utc(std.time.Timestamp { ns: -86_400_000_000_000 })
std.sys.Stdio.write_out("$dt\n")?
```

<div class="ref-item" id="std-time-wall_ns"><a class="ref-name" href="#std-time-wall_ns">std.time.wall_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L204" target="_blank" rel="noopener" title="std.time.wall_ns on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.wall_ns() -> i64 needs { std.sys.Clock }
```

Wall-clock time now, in nanoseconds since 1970-01-01T00:00:00Z: `std.sys.Clock.wall().ns`.
Wire `provide { std.sys.Clock.Live }` for the machine's clock (interpreter and native) or
`std.sys.Clock.Fixed` in a test. It can jump; time a span with `std.sys.Clock` or
`std.perf.now_ns`, which are monotonic.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
// Clock.Test only moves on sleep, so every run prints the same.
provide { std.sys.Clock.Test } {
    std.sys.Stdio.write_out("${std.time.wall_ns()}\n")?
    std.time.sleep(std.time.seconds(1))
    std.sys.Stdio.write_out("${std.time.wall_ns()}\n")?
}
```

<div class="ref-item" id="std-time-weekday"><a class="ref-name" href="#std-time-weekday">std.time.weekday</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L130" target="_blank" rel="noopener" title="std.time.weekday on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.weekday(d: std.time.Date) -> std.time.Weekday
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let d = std.time.date(1970, 1, 1)?
std.sys.Stdio.write_out("${std.time.weekday(d)}\n")?
```

<div class="ref-item" id="std-time-weekday_long"><a class="ref-name" href="#std-time-weekday_long">std.time.weekday_long</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L671" target="_blank" rel="noopener" title="std.time.weekday_long on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.weekday_long(w: std.time.Weekday) -> str
```

Full English weekday name (`"Monday"`..`"Sunday"`), matching C-locale and RFC 9110.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let w = std.time.weekday(std.time.date(2026, 12, 25)?)
std.sys.Stdio.write_out("${std.time.weekday_long(w)}\n")?
```

<div class="ref-item" id="std-time-weekday_short"><a class="ref-name" href="#std-time-weekday_short">std.time.weekday_short</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L665" target="_blank" rel="noopener" title="std.time.weekday_short on GitHub">std/time.blood ↗</a></div>

```blood sig
pub fn std.time.weekday_short(w: std.time.Weekday) -> str
```

Three-letter English weekday name (`"Mon"`..`"Sun"`), matching C-locale and RFC 9110.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
let w = std.time.weekday(std.time.date(2026, 12, 25)?)
std.sys.Stdio.write_out("${std.time.weekday_short(w)}\n")?
```


## Constants

<div class="ref-item" id="std-time-CIVIL_MAX_DAY"><a class="ref-name" href="#std-time-CIVIL_MAX_DAY">std.time.CIVIL_MAX_DAY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L98" target="_blank" rel="noopener" title="std.time.CIVIL_MAX_DAY on GitHub">std/time.blood ↗</a></div>

```blood sig
pub const std.time.CIVIL_MAX_DAY: i64
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.time.CIVIL_MAX_DAY}: ${std.time.civil_from_days(std.time.CIVIL_MAX_DAY)}\n")?
```

<div class="ref-item" id="std-time-CIVIL_MIN_DAY"><a class="ref-name" href="#std-time-CIVIL_MIN_DAY">std.time.CIVIL_MIN_DAY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood#L97" target="_blank" rel="noopener" title="std.time.CIVIL_MIN_DAY on GitHub">std/time.blood ↗</a></div>

```blood sig
pub const std.time.CIVIL_MIN_DAY: i64
```

The day numbers `civil_from_days` answers: the first day of year `i32.MIN` and the last day
of year `i32.MAX`. A shift past either names no date, so a caller reading a duration from
outside (a command line's `--changed-within`) refuses it instead of trapping.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, std.Overflow }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.time.CIVIL_MIN_DAY}: ${std.time.civil_from_days(std.time.CIVIL_MIN_DAY)}\n")?
```


## Trait implementations

<p class="ref-impls"><code id="std-Show_for_time_Date">std.Show for std.time.Date</code> <code id="std-Show_for_time_DateTime">std.Show for std.time.DateTime</code> <code id="std-Show_for_time_TimeOfDay">std.Show for std.time.TimeOfDay</code> <code id="std-time-Eq_for_Date">std.Eq for std.time.Date</code> <code id="std-time-Eq_for_DateTime">std.Eq for std.time.DateTime</code> <code id="std-time-Eq_for_Duration">std.Eq for std.time.Duration</code> <code id="std-time-Eq_for_Instant">std.Eq for std.time.Instant</code> <code id="std-time-Eq_for_TimeOfDay">std.Eq for std.time.TimeOfDay</code> <code id="std-time-Eq_for_Timestamp">std.Eq for std.time.Timestamp</code> <code id="std-time-Eq_for_Weekday">std.Eq for std.time.Weekday</code> <code id="std-time-Hash_for_Date">std.Hash for std.time.Date</code> <code id="std-time-Hash_for_DateTime">std.Hash for std.time.DateTime</code> <code id="std-time-Hash_for_Duration">std.Hash for std.time.Duration</code> <code id="std-time-Hash_for_Instant">std.Hash for std.time.Instant</code> <code id="std-time-Hash_for_TimeOfDay">std.Hash for std.time.TimeOfDay</code> <code id="std-time-Hash_for_Timestamp">std.Hash for std.time.Timestamp</code> <code id="std-time-Hash_for_Weekday">std.Hash for std.time.Weekday</code> <code id="std-time-Ord_for_Date">std.Ord for std.time.Date</code> <code id="std-time-Ord_for_DateTime">std.Ord for std.time.DateTime</code> <code id="std-time-Ord_for_Duration">std.Ord for std.time.Duration</code> <code id="std-time-Ord_for_Instant">std.Ord for std.time.Instant</code> <code id="std-time-Ord_for_TimeOfDay">std.Ord for std.time.TimeOfDay</code> <code id="std-time-Ord_for_Timestamp">std.Ord for std.time.Timestamp</code> <code id="std-time-Ord_for_Weekday">std.Ord for std.time.Weekday</code> <code id="std-time-Show_for_Duration">std.Show for std.time.Duration</code> <code id="std-time-Show_for_Instant">std.Show for std.time.Instant</code> <code id="std-time-Show_for_Timestamp">std.Show for std.time.Timestamp</code> <code id="std-time-Show_for_Weekday">std.Show for std.time.Weekday</code></p>


## Files

| File | Items |
|---|---|
| [std/time.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/time.blood) | 55 |

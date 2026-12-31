---
title: schedule
description: Retry/repeat schedules: backoff, jitter and 5-field cron. 83 public items.
---

```sh
blood pkg add schedule
```

This page has the README from [pkg/schedule](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/schedule) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Pure-Blood, zero-allocation, composable retry and repeat schedules with an inline fixed-capacity
AST, epoch-stamped state bound into `Driver`, saturating `u64` nanosecond math, deterministic
jitter, and no FFI (`dry_run` and `CronSchedule.upcoming` allocate their returned `Vec`). Only the
runners need a capability, `std.sys.Clock`, so the package declares `caps: [.Clock]`.

## Files

- `schedule.blood` — schedule AST and combinators
- `driver.blood`, `run.blood` — epoch-stamped execution driver and runner helpers (`retry`,
  `retry_if`, `retry_with_hint`, `retry_with`, `retry_with_budget`, `repeat`, `repeat_while`);
  `retry_with_budget` charges budget tokens only for `Step.Continue` retries, never the terminal
  `Step.Done` failure
- `budget.blood` — zero-allocation inline-atomic `RetryBudget` token bucket borrowed directly by `retry_with_budget`; wrap it in `Shared.new(budget)` when escaping ownership is needed
- `cron.blood`, `cron/parse.blood`, `cron/search.blood`, `math.blood` — cron schedules and saturating nanosecond math

## Tests

```sh
blood check pkg/schedule/
blood test pkg/schedule/
```

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="schedule-CronError"><a class="ref-name" href="#schedule-CronError">schedule.CronError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/cron.blood#L124" target="_blank" rel="noopener" title="schedule.CronError on GitHub">pkg/schedule/cron.blood ↗</a></div>

```blood sig
pub struct schedule.CronError { kind: CronErrorKind, field: CronField, at: u64 }
```

Typed parse or validation failure returned by `CronSchedule.parse`.

- `kind: CronErrorKind`: Failure category.
- `field: CronField`: Field in which the failure occurred.
- `at: u64`: Zero-based byte offset in the input string where the failure was detected.

<div class="ref-item" id="schedule-CronSchedule"><a class="ref-name" href="#schedule-CronSchedule">schedule.CronSchedule</a><a class="ref-of" href="#of-schedule-CronSchedule">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/cron.blood#L186" target="_blank" rel="noopener" title="schedule.CronSchedule on GitHub">pkg/schedule/cron.blood ↗</a></div>

```blood sig
pub struct schedule.CronSchedule
```

Compact 24-byte bitmask representation of a validated 5-field POSIX cron expression.

Construct via `CronSchedule.parse`. `CronSchedule` is `Copy`, `Eq`, `Hash`, `Show`,
`Portable`, and `Shareable`. `std.Show` renders the canonical 5-field expression that
round-trips back to an equal `CronSchedule`.

<div class="ref-members" id="of-schedule-CronSchedule">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="schedule-CronSchedule-matches" data-of="schedule.CronSchedule"><a class="ref-name" href="#schedule-CronSchedule-matches">schedule.CronSchedule.matches</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/cron.blood#L369" target="_blank" rel="noopener" title="schedule.CronSchedule.matches on GitHub">pkg/schedule/cron.blood ↗</a></div>

```blood sig
pub fn schedule.CronSchedule.matches(s: CronSchedule, dt: std.time.DateTime) -> bool
```

Returns whether the civil date-time `dt` matches `s` at minute resolution (ignoring seconds
and sub-second nanoseconds). Returns `false` for non-existent calendar dates (such as Feb 30).

<div class="ref-item" id="schedule-CronSchedule-matches_at_offset" data-of="schedule.CronSchedule"><a class="ref-name" href="#schedule-CronSchedule-matches_at_offset">schedule.CronSchedule.matches_at_offset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/cron.blood#L387" target="_blank" rel="noopener" title="schedule.CronSchedule.matches_at_offset on GitHub">pkg/schedule/cron.blood ↗</a></div>

```blood sig
pub fn schedule.CronSchedule.matches_at_offset(s: CronSchedule, epoch_ns: i64, offset_secs: i64) -> bool
```

Returns whether `epoch_ns` (UTC nanoseconds since 1970-01-01T00:00:00Z) matches `s` when viewed
at fixed UTC offset `offset_secs` (seconds east of UTC; pass `0` for UTC), at minute
resolution. Returns `false` if `offset_secs` shifts the civil date outside `std.time`'s
`i32`-year range.

<div class="ref-item" id="schedule-CronSchedule-next_after_at_offset" data-of="schedule.CronSchedule"><a class="ref-name" href="#schedule-CronSchedule-next_after_at_offset">schedule.CronSchedule.next_after_at_offset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/cron.blood#L416" target="_blank" rel="noopener" title="schedule.CronSchedule.next_after_at_offset on GitHub">pkg/schedule/cron.blood ↗</a></div>

```blood sig
pub fn schedule.CronSchedule.next_after_at_offset(s: CronSchedule, epoch_ns: i64, offset_secs: i64) -> Option<i64>
```

Returns the earliest UTC epoch-nanosecond firing time strictly after `epoch_ns` when evaluated
on a wall clock at a **fixed** UTC offset `offset_secs` (seconds east of UTC, matching
`std.time.at_offset`).

This helper is strictly fixed-offset and is **not** DST-aware: it never observes time-zone
transitions, spring-forward gaps, or fall-back folds. Use `CronSchedule.next_after_with_offset`
when evaluating against a time zone whose UTC offset varies over time.

The returned instant always lands on an exact local minute boundary (`second == 0, nano == 0`).
Returns `Option.None` if the next matching instant overflows `i64` nanoseconds or if
`offset_secs` shifts the civil date outside `std.time`'s `i32`-year range.

<div class="ref-item" id="schedule-CronSchedule-next_after_utc" data-of="schedule.CronSchedule"><a class="ref-name" href="#schedule-CronSchedule-next_after_utc">schedule.CronSchedule.next_after_utc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/cron.blood#L401" target="_blank" rel="noopener" title="schedule.CronSchedule.next_after_utc on GitHub">pkg/schedule/cron.blood ↗</a></div>

```blood sig
pub fn schedule.CronSchedule.next_after_utc(s: CronSchedule, epoch_ns: i64) -> Option<i64>
```

Returns the earliest UTC epoch-nanosecond firing time strictly after `epoch_ns` (at UTC offset
`0`, with `second == 0, nano == 0`), or `Option.None` if it exceeds `std.i64.MAX`.

<div class="ref-item" id="schedule-CronSchedule-next_after_with_offset" data-of="schedule.CronSchedule"><a class="ref-name" href="#schedule-CronSchedule-next_after_with_offset">schedule.CronSchedule.next_after_with_offset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/cron.blood#L444" target="_blank" rel="noopener" title="schedule.CronSchedule.next_after_with_offset on GitHub">pkg/schedule/cron.blood ↗</a></div>

```blood sig
pub fn schedule.CronSchedule.next_after_with_offset(s: CronSchedule, after_ns: i64, offset_at_utc: i64 -> i32, gap: GapPolicy, fold: FoldPolicy) -> Option<i64>
```

Returns the earliest UTC epoch-nanosecond firing time strictly after `after_ns` evaluated
against a time-varying UTC offset callback `offset_at_utc` (returning seconds east of UTC for a
given UTC epoch-nanosecond timestamp, clamped to `[-18h, +18h]`).

Unlike `next_after_at_offset`, this helper is zone/DST-aware: it resolves spring-forward gaps
using `gap` (`GapPolicy.Skip` or `GapPolicy.ShiftForward`) and fall-back folds using `fold`
(`FoldPolicy.First`, `FoldPolicy.Second`, or `FoldPolicy.Both`), and supports fractional
offsets (such as `+05:30`, `+05:45`, or 30-minute DST transitions) as well as large swings up
to `[-18h, +18h]`.

This needs no capabilities, and `pkg/schedule` embeds no IANA time-zone database; callers pass a
pure offset lookup or adapt `std.sys.Clock.zone_offset` (for example handling `IoError` at the
call site).
Probes are strictly bounded and returned instants are always strictly greater than `after_ns`,
returning `Option.None` if no matching whole-second instant fits in signed `i64` nanoseconds or
if a pathological offset callback exhausts the iteration bound (`8_192`).

<div class="ref-item" id="schedule-CronSchedule-parse" data-of="schedule.CronSchedule"><a class="ref-name" href="#schedule-CronSchedule-parse">schedule.CronSchedule.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/cron.blood#L208" target="_blank" rel="noopener" title="schedule.CronSchedule.parse on GitHub">pkg/schedule/cron.blood ↗</a></div>

```blood sig
pub fn schedule.CronSchedule.parse(expr: str) -> CronSchedule fails { CronError }
```

Parses a 5-field POSIX cron expression (`min hour dom month dow`) or `@`-preset (`@yearly`,
`@annually`, `@monthly`, `@weekly`, `@daily`, `@midnight`, `@hourly`).

Rejects empty inputs, inputs longer than `MAX_CRON_LEN`, wrong field counts, unknown presets,
step `0`, out-of-range values, reversed ranges, trailing tokens, and impossible calendar dates
(such as `0 0 30 2 *` or `0 0 31 4 *`).

<div class="ref-item" id="schedule-CronSchedule-upcoming" data-of="schedule.CronSchedule"><a class="ref-name" href="#schedule-CronSchedule-upcoming">schedule.CronSchedule.upcoming</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/cron.blood#L487" target="_blank" rel="noopener" title="schedule.CronSchedule.upcoming on GitHub">pkg/schedule/cron.blood ↗</a></div>

```blood sig
pub fn schedule.CronSchedule.upcoming(s: CronSchedule, after_ns: i64, offset_secs: i64, count: u64) -> Vec<i64>
```

Returns up to `count` strictly increasing UTC epoch-nanosecond firing times strictly after
`after_ns`, evaluated at a **fixed** UTC offset `offset_secs` (seconds east of UTC).

This helper is strictly fixed-offset and is **not** DST-aware; for a time-varying zone offset
(including DST gaps and folds), call `CronSchedule.next_after_with_offset` repeatedly. Stops
early if `next_after_at_offset` returns `Option.None`.

</div>

<div class="ref-item" id="schedule-Driver"><a class="ref-name" href="#schedule-Driver">schedule.Driver</a><a class="ref-of" href="#of-schedule-Driver">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/driver.blood#L74" target="_blank" rel="noopener" title="schedule.Driver on GitHub">pkg/schedule/driver.blood ↗</a></div>

```blood sig
pub struct schedule.Driver
```

Stateful, zero-allocation executor binding one `Schedule` to its own execution slots.

<div class="ref-members" id="of-schedule-Driver">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="schedule-Driver-new" data-of="schedule.Driver"><a class="ref-name" href="#schedule-Driver-new">schedule.Driver.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/driver.blood#L824" target="_blank" rel="noopener" title="schedule.Driver.new on GitHub">pkg/schedule/driver.blood ↗</a></div>

```blood sig
pub fn schedule.Driver.new(move s: Schedule) -> Driver
```

Creates a `Driver` that owns `s`; its origin anchors to the first `Driver.step` timestamp.

<div class="ref-item" id="schedule-Driver-new_at" data-of="schedule.Driver"><a class="ref-name" href="#schedule-Driver-new_at">schedule.Driver.new_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/driver.blood#L828" target="_blank" rel="noopener" title="schedule.Driver.new_at on GitHub">pkg/schedule/driver.blood ↗</a></div>

```blood sig
pub fn schedule.Driver.new_at(move s: Schedule, now_ns: u64) -> Driver
```

Creates a `Driver` that owns `s` with its origin anchored immediately at `now_ns`.

<div class="ref-item" id="schedule-Driver-reset" data-of="schedule.Driver"><a class="ref-name" href="#schedule-Driver-reset">schedule.Driver.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/driver.blood#L855" target="_blank" rel="noopener" title="schedule.Driver.reset on GitHub">pkg/schedule/driver.blood ↗</a></div>

```blood sig
pub fn schedule.Driver.reset(mut d: Driver)
```

Resets `d` to its initial unstarted state (origin re-anchors on the next `step`).

<div class="ref-item" id="schedule-Driver-reset_at" data-of="schedule.Driver"><a class="ref-name" href="#schedule-Driver-reset_at">schedule.Driver.reset_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/driver.blood#L858" target="_blank" rel="noopener" title="schedule.Driver.reset_at on GitHub">pkg/schedule/driver.blood ↗</a></div>

```blood sig
pub fn schedule.Driver.reset_at(mut d: Driver, now_ns: u64)
```

Resets `d` and anchors its origin immediately at `now_ns`.

<div class="ref-item" id="schedule-Driver-step" data-of="schedule.Driver"><a class="ref-name" href="#schedule-Driver-step">schedule.Driver.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/driver.blood#L850" target="_blank" rel="noopener" title="schedule.Driver.step on GitHub">pkg/schedule/driver.blood ↗</a></div>

```blood sig
pub fn schedule.Driver.step(mut d: Driver, now_ns: u64, entropy: u64, delay_hint_ns: Option<u64>) -> Step
```

Advances `d` at monotonic timestamp `now_ns` (backward readings clamp to the previous timestamp)
using `entropy` for jitter and optional `delay_hint_ns` (such as HTTP `Retry-After`).
`delay_hint_ns` applies `max(computed, hint)` outside `jittered`/`intersect`/`union`
(including `with_recurs`) and is clamped/checked by any enclosing `capped` or `max_elapsed`.
Keep `max_elapsed` outside those combinators (and `min_delay`) so an oversized hint returns
`Step.Done` instead of exceeding the budget; place `capped` between them and `max_elapsed` to
clamp the hint before that check. On `Step.Done`, slot and epoch state roll back and the step
count is unchanged, while the anchored origin and last monotonic timestamp remain updated.

<div class="ref-item" id="schedule-Driver-steps" data-of="schedule.Driver"><a class="ref-name" href="#schedule-Driver-steps">schedule.Driver.steps</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/driver.blood#L862" target="_blank" rel="noopener" title="schedule.Driver.steps on GitHub">pkg/schedule/driver.blood ↗</a></div>

```blood sig
pub fn schedule.Driver.steps(d: Driver) -> u64
```

Number of `Step.Continue` transitions emitted since creation or the last `reset`.

</div>

<div class="ref-item" id="schedule-Error"><a class="ref-name" href="#schedule-Error">schedule.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/schedule.blood#L56" target="_blank" rel="noopener" title="schedule.Error on GitHub">pkg/schedule/schedule.blood ↗</a></div>

```blood sig
pub struct schedule.Error { kind: ErrorKind, nodes: u16, slots: u16 }
```

Validation or capacity failure returned while constructing or composing a `Schedule`.

<div class="ref-item" id="schedule-RetryBudget"><a class="ref-name" href="#schedule-RetryBudget">schedule.RetryBudget</a><a class="ref-of" href="#of-schedule-RetryBudget">9 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/budget.blood#L17" target="_blank" rel="noopener" title="schedule.RetryBudget on GitHub">pkg/schedule/budget.blood ↗</a></div>

```blood sig
pub struct schedule.RetryBudget
```

Shared, thread-safe saturating token bucket for retry spend and recovery.

<div class="ref-members" id="of-schedule-RetryBudget">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="schedule-RetryBudget-available" data-of="schedule.RetryBudget"><a class="ref-name" href="#schedule-RetryBudget-available">schedule.RetryBudget.available</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/budget.blood#L56" target="_blank" rel="noopener" title="schedule.RetryBudget.available on GitHub">pkg/schedule/budget.blood ↗</a></div>

```blood sig
pub fn schedule.RetryBudget.available(b: RetryBudget) -> u64
```

Current token balance of `b` (`Acquire` ordering).

<div class="ref-item" id="schedule-RetryBudget-capacity" data-of="schedule.RetryBudget"><a class="ref-name" href="#schedule-RetryBudget-capacity">schedule.RetryBudget.capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/budget.blood#L48" target="_blank" rel="noopener" title="schedule.RetryBudget.capacity on GitHub">pkg/schedule/budget.blood ↗</a></div>

```blood sig
pub fn schedule.RetryBudget.capacity(b: RetryBudget) -> u64
```

Configured maximum balance of `b`.

<div class="ref-item" id="schedule-RetryBudget-close" data-of="schedule.RetryBudget"><a class="ref-name" href="#schedule-RetryBudget-close">schedule.RetryBudget.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/budget.blood#L41" target="_blank" rel="noopener" title="schedule.RetryBudget.close on GitHub">pkg/schedule/budget.blood ↗</a></div>

```blood sig
pub fn schedule.RetryBudget.close(move b: RetryBudget)
```

Consumes `b` and discards its remaining balance, matching [`std.sync.WaitFlag.close`](std-sync.html#std-sync-WaitFlag-close).

<div class="ref-item" id="schedule-RetryBudget-deposit" data-of="schedule.RetryBudget"><a class="ref-name" href="#schedule-RetryBudget-deposit">schedule.RetryBudget.deposit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/budget.blood#L61" target="_blank" rel="noopener" title="schedule.RetryBudget.deposit on GitHub">pkg/schedule/budget.blood ↗</a></div>

```blood sig
pub fn schedule.RetryBudget.deposit(b: RetryBudget, amount: u64) -> u64
```

Adds `amount` to `b`'s balance, saturating at `capacity`, and returns the new balance.

<div class="ref-item" id="schedule-RetryBudget-new" data-of="schedule.RetryBudget"><a class="ref-name" href="#schedule-RetryBudget-new">schedule.RetryBudget.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/budget.blood#L25" target="_blank" rel="noopener" title="schedule.RetryBudget.new on GitHub">pkg/schedule/budget.blood ↗</a></div>

```blood sig
pub fn schedule.RetryBudget.new(capacity: u64, reward: u64) -> RetryBudget
```

Creates a budget with a full initial balance of `capacity` and `reward` tokens granted per
successful call using zero heap allocations and zero FDs.

<div class="ref-item" id="schedule-RetryBudget-record_success" data-of="schedule.RetryBudget"><a class="ref-name" href="#schedule-RetryBudget-record_success">schedule.RetryBudget.record_success</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/budget.blood#L83" target="_blank" rel="noopener" title="schedule.RetryBudget.record_success on GitHub">pkg/schedule/budget.blood ↗</a></div>

```blood sig
pub fn schedule.RetryBudget.record_success(b: RetryBudget) -> u64
```

Deposits `b`'s configured `reward`, saturating at `capacity`, and returns the new balance.

<div class="ref-item" id="schedule-RetryBudget-reward" data-of="schedule.RetryBudget"><a class="ref-name" href="#schedule-RetryBudget-reward">schedule.RetryBudget.reward</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/budget.blood#L52" target="_blank" rel="noopener" title="schedule.RetryBudget.reward on GitHub">pkg/schedule/budget.blood ↗</a></div>

```blood sig
pub fn schedule.RetryBudget.reward(b: RetryBudget) -> u64
```

Configured tokens deposited by each `RetryBudget.record_success`.

<div class="ref-item" id="schedule-RetryBudget-try_spend" data-of="schedule.RetryBudget"><a class="ref-name" href="#schedule-RetryBudget-try_spend">schedule.RetryBudget.try_spend</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/budget.blood#L91" target="_blank" rel="noopener" title="schedule.RetryBudget.try_spend on GitHub">pkg/schedule/budget.blood ↗</a></div>

```blood sig
pub fn schedule.RetryBudget.try_spend(b: RetryBudget, cost: u64) -> bool
```

Atomically spends `cost` tokens when `available >= cost`, returning `true` on success.

Returns `false` leaving the balance unchanged when fewer than `cost` tokens remain. Spending
`0` tokens always returns `true` without touching the balance.

<div class="ref-item" id="schedule-RetryBudget-with_initial" data-of="schedule.RetryBudget"><a class="ref-name" href="#schedule-RetryBudget-with_initial">schedule.RetryBudget.with_initial</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/budget.blood#L31" target="_blank" rel="noopener" title="schedule.RetryBudget.with_initial on GitHub">pkg/schedule/budget.blood ↗</a></div>

```blood sig
pub fn schedule.RetryBudget.with_initial(capacity: u64, initial: u64, reward: u64) -> RetryBudget
```

Creates a budget with `initial` tokens clamped to `capacity` and `reward` tokens granted per
successful call using zero heap allocations and zero FDs.

</div>

<div class="ref-item" id="schedule-Schedule"><a class="ref-name" href="#schedule-Schedule">schedule.Schedule</a><a class="ref-of" href="#of-schedule-Schedule">14 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/schedule.blood#L85" target="_blank" rel="noopener" title="schedule.Schedule on GitHub">pkg/schedule/schedule.blood ↗</a></div>

```blood sig
pub struct schedule.Schedule
```

Immutable, pure-data retry/repeat schedule. Call `s.start()` or `Driver.new(move s)` to run it.

<div class="ref-members" id="of-schedule-Schedule">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="schedule-Schedule-and_then" data-of="schedule.Schedule"><a class="ref-name" href="#schedule-Schedule-and_then">schedule.Schedule.and_then</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/schedule.blood#L505" target="_blank" rel="noopener" title="schedule.Schedule.and_then on GitHub">pkg/schedule/schedule.blood ↗</a></div>

```blood sig
pub fn schedule.Schedule.and_then(a: Schedule, b: Schedule) -> Schedule fails { Error }
```

Runs `a` until it returns `Step.Done`, then anchors `b` at that handoff timestamp and step 0.

<div class="ref-item" id="schedule-Schedule-capped" data-of="schedule.Schedule"><a class="ref-name" href="#schedule-Schedule-capped">schedule.Schedule.capped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/schedule.blood#L454" target="_blank" rel="noopener" title="schedule.Schedule.capped on GitHub">pkg/schedule/schedule.blood ↗</a></div>

```blood sig
pub fn schedule.Schedule.capped(s: Schedule, max_ns: u64) -> Schedule fails { Error }
```

Clamps delays emitted by `s` (and any `delay_hint_ns` applied inside it) to at most `max_ns`.

<div class="ref-item" id="schedule-Schedule-intersect" data-of="schedule.Schedule"><a class="ref-name" href="#schedule-Schedule-intersect">schedule.Schedule.intersect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/schedule.blood#L489" target="_blank" rel="noopener" title="schedule.Schedule.intersect on GitHub">pkg/schedule/schedule.blood ↗</a></div>

```blood sig
pub fn schedule.Schedule.intersect(a: Schedule, b: Schedule) -> Schedule fails { Error }
```

Runs `a` and `b` together: waits the longer delay and stops when either stops.

<div class="ref-item" id="schedule-Schedule-jittered" data-of="schedule.Schedule"><a class="ref-name" href="#schedule-Schedule-jittered">schedule.Schedule.jittered</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/schedule.blood#L435" target="_blank" rel="noopener" title="schedule.Schedule.jittered on GitHub">pkg/schedule/schedule.blood ↗</a></div>

```blood sig
pub fn schedule.Schedule.jittered(s: Schedule, kind: Jitter) -> Schedule fails { Error }
```

Applies `kind` jitter to `s`. Fails `InvalidParam` when `Jitter.Range` has
`min_bps > max_bps` or `max_bps > MAX_JITTER_BPS`.
On `fixed`, a shortened wait advances the pending tick once elapsed (so later waits can exceed
`interval_ns`); `Jitter.Range` above 100% still advances once the grid tick is reached.

<div class="ref-item" id="schedule-Schedule-max_elapsed" data-of="schedule.Schedule"><a class="ref-name" href="#schedule-Schedule-max_elapsed">schedule.Schedule.max_elapsed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/schedule.blood#L473" target="_blank" rel="noopener" title="schedule.Schedule.max_elapsed on GitHub">pkg/schedule/schedule.blood ↗</a></div>

```blood sig
pub fn schedule.Schedule.max_elapsed(s: Schedule, limit_ns: u64) -> Schedule fails { Error }
```

Stops with `Step.Done` whenever waiting the emitted delay would push elapsed time past
`limit_ns` (proactive: never shortens a delay to squeeze under the limit).

Place `max_elapsed` outside `jittered`, `intersect` (including `with_recurs`), and `union` so
it also checks `Driver.step`'s `delay_hint_ns`; those combinators clear the hint for their
children and apply `max(delay, hint)` afterward. Keep it outside `min_delay` and `capped` too
(so `capped` clamps a hint before the check and `min_delay` cannot raise a delay past
`limit_ns`): `schedule.exponential(100).jittered(.Full)?.with_recurs(5)?.max_elapsed(5_000)?`.

<div class="ref-item" id="schedule-Schedule-min_delay" data-of="schedule.Schedule"><a class="ref-name" href="#schedule-Schedule-min_delay">schedule.Schedule.min_delay</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/schedule.blood#L460" target="_blank" rel="noopener" title="schedule.Schedule.min_delay on GitHub">pkg/schedule/schedule.blood ↗</a></div>

```blood sig
pub fn schedule.Schedule.min_delay(s: Schedule, min_ns: u64) -> Schedule fails { Error }
```

Raises delays emitted by `s` to at least `min_ns`.

<div class="ref-item" id="schedule-Schedule-node_count" data-of="schedule.Schedule"><a class="ref-name" href="#schedule-Schedule-node_count">schedule.Schedule.node_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/schedule.blood#L525" target="_blank" rel="noopener" title="schedule.Schedule.node_count on GitHub">pkg/schedule/schedule.blood ↗</a></div>

```blood sig
pub fn schedule.Schedule.node_count(s: Schedule) -> u64
```

Number of AST nodes in `s` (`1..=MAX_NODES`).

<div class="ref-item" id="schedule-Schedule-reset_after" data-of="schedule.Schedule"><a class="ref-name" href="#schedule-Schedule-reset_after">schedule.Schedule.reset_after</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/schedule.blood#L483" target="_blank" rel="noopener" title="schedule.Schedule.reset_after on GitHub">pkg/schedule/schedule.blood ↗</a></div>

```blood sig
pub fn schedule.Schedule.reset_after(s: Schedule, idle_ns: u64) -> Schedule fails { Error }
```

Resets `s` (and all stateful descendants inside it) when `now_ns - last_step_ns >= idle_ns`,
where `last_step_ns` is the last committed `Step.Continue` timestamp (a rejected `Step.Done`
rolls it back).
To revive a branch latched as exhausted by `Schedule.union`, wrap the `union` itself rather
than only that branch (this resets both branches together).

<div class="ref-item" id="schedule-Schedule-slot_count" data-of="schedule.Schedule"><a class="ref-name" href="#schedule-Schedule-slot_count">schedule.Schedule.slot_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/schedule.blood#L529" target="_blank" rel="noopener" title="schedule.Schedule.slot_count on GitHub">pkg/schedule/schedule.blood ↗</a></div>

```blood sig
pub fn schedule.Schedule.slot_count(s: Schedule) -> u64
```

Number of stateful execution slots required by `s` (`0..=MAX_SLOTS`).

<div class="ref-item" id="schedule-Schedule-start" data-of="schedule.Schedule"><a class="ref-name" href="#schedule-Schedule-start">schedule.Schedule.start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/driver.blood#L834" target="_blank" rel="noopener" title="schedule.Schedule.start on GitHub">pkg/schedule/driver.blood ↗</a></div>

```blood sig
pub fn schedule.Schedule.start(s: Schedule) -> Driver
```

Starts a new `Driver` borrowing `s` (leaving `s` reusable); origin anchors on the first step.

<div class="ref-item" id="schedule-Schedule-start_at" data-of="schedule.Schedule"><a class="ref-name" href="#schedule-Schedule-start_at">schedule.Schedule.start_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/driver.blood#L838" target="_blank" rel="noopener" title="schedule.Schedule.start_at on GitHub">pkg/schedule/driver.blood ↗</a></div>

```blood sig
pub fn schedule.Schedule.start_at(s: Schedule, now_ns: u64) -> Driver
```

Starts a new `Driver` borrowing `s` with its origin anchored at `now_ns`.

<div class="ref-item" id="schedule-Schedule-union" data-of="schedule.Schedule"><a class="ref-name" href="#schedule-Schedule-union">schedule.Schedule.union</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/schedule.blood#L499" target="_blank" rel="noopener" title="schedule.Schedule.union on GitHub">pkg/schedule/schedule.blood ↗</a></div>

```blood sig
pub fn schedule.Schedule.union(a: Schedule, b: Schedule) -> Schedule fails { Error }
```

Runs `a` and `b` together: waits the shorter delay and stops only when both stop.
Once one branch returns `Step.Done` on a step that commits `Step.Continue`, it latches as
exhausted for the current epoch and is skipped on later steps, so a `reset_after` inside that
branch cannot revive it. Wrap the `union` in `reset_after`, or call `Driver.reset` or
`Driver.reset_at`, to clear the latch.

<div class="ref-item" id="schedule-Schedule-uses_jitter" data-of="schedule.Schedule"><a class="ref-name" href="#schedule-Schedule-uses_jitter">schedule.Schedule.uses_jitter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/schedule.blood#L533" target="_blank" rel="noopener" title="schedule.Schedule.uses_jitter on GitHub">pkg/schedule/schedule.blood ↗</a></div>

```blood sig
pub fn schedule.Schedule.uses_jitter(s: Schedule) -> bool
```

Whether `s` contains at least one `Jittered` node.

<div class="ref-item" id="schedule-Schedule-with_recurs" data-of="schedule.Schedule"><a class="ref-name" href="#schedule-Schedule-with_recurs">schedule.Schedule.with_recurs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/schedule.blood#L511" target="_blank" rel="noopener" title="schedule.Schedule.with_recurs on GitHub">pkg/schedule/schedule.blood ↗</a></div>

```blood sig
pub fn schedule.Schedule.with_recurs(s: Schedule, n: u64) -> Schedule fails { Error }
```

Limits `s` to at most `n` continuations (`s.intersect(recurs(n))`).

</div>


## Enums

<div class="ref-item" id="schedule-CronErrorKind"><a class="ref-name" href="#schedule-CronErrorKind">schedule.CronErrorKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/cron.blood#L99" target="_blank" rel="noopener" title="schedule.CronErrorKind on GitHub">pkg/schedule/cron.blood ↗</a></div>

```blood sig
pub enum schedule.CronErrorKind { Empty, TooLong, WrongFieldCount, UnknownPreset, EmptyItem, InvalidSyntax, OutOfRange, ReversedRange, InvalidStep, ImpossibleDate }
```

Category of a `CronError` returned by `CronSchedule.parse`.

- `Empty`: Input was empty or contained only ASCII whitespace.
- `TooLong`: Input exceeded `MAX_CRON_LEN` bytes.
- `WrongFieldCount`: Expression did not contain five whitespace-separated fields (or a `@preset` had extras).
- `UnknownPreset`: `@`-prefixed preset was not one of the seven supported presets.
- `EmptyItem`: A comma-separated list item was empty (for example `1,,2` or `,1`).
- `InvalidSyntax`: Unexpected character, duplicate `-`/`/`, empty range bound, or unknown name.
- `OutOfRange`: A numeric value fell outside the field's legal bounds.
- `ReversedRange`: A range had `start > end` (for example `10-5` or `7-2`).
- `InvalidStep`: A `/step` suffix was `0`, missing, non-numeric, or overflowed `u64`.
- `ImpossibleDate`: No calendar date can ever satisfy the parsed month and day-of-month masks.

<div class="ref-item" id="schedule-CronField"><a class="ref-name" href="#schedule-CronField">schedule.CronField</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/cron.blood#L82" target="_blank" rel="noopener" title="schedule.CronField on GitHub">pkg/schedule/cron.blood ↗</a></div>

```blood sig
pub enum schedule.CronField { Expression, Minute, Hour, DayOfMonth, Month, DayOfWeek }
```

Which slot of a 5-field cron expression a `CronError` refers to.

- `Expression`: Whole expression (empty, too long, wrong field count, or `@preset`).
- `Minute`: Minute field (`0..=59`).
- `Hour`: Hour field (`0..=23`).
- `DayOfMonth`: Day-of-month field (`1..=31`).
- `Month`: Month field (`1..=12`, or `JAN`–`DEC`).
- `DayOfWeek`: Day-of-week field (`0..=7`, where `0` and `7` are Sunday, or `SUN`–`SAT`).

<div class="ref-item" id="schedule-ErrorKind"><a class="ref-name" href="#schedule-ErrorKind">schedule.ErrorKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/schedule.blood#L46" target="_blank" rel="noopener" title="schedule.ErrorKind on GitHub">pkg/schedule/schedule.blood ↗</a></div>

```blood sig
pub enum schedule.ErrorKind { TooLarge, InvalidParam }
```

Category of an `Error`.

- `TooLarge`: Composing the schedule would exceed `MAX_NODES` or `MAX_SLOTS`.
- `InvalidParam`: A constructor or combinator parameter was out of range (for example `factor_den == 0` or an invalid `Jitter.Range`).

<div class="ref-item" id="schedule-FoldPolicy"><a class="ref-name" href="#schedule-FoldPolicy">schedule.FoldPolicy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/cron.blood#L147" target="_blank" rel="noopener" title="schedule.FoldPolicy on GitHub">pkg/schedule/cron.blood ↗</a></div>

```blood sig
pub enum schedule.FoldPolicy { First, Second, Both }
```

Policy for resolving a scheduled local wall-clock minute that occurs more than once because a
backward UTC-offset transition (such as a DST fall-back) repeated it.

- `First`: Fire only on the earliest UTC instant mapping to that local wall-clock minute (pre-fold).
- `Second`: Fire only on the latest UTC instant mapping to that local wall-clock minute (post-fold).
- `Both`: Fire on every distinct UTC instant mapping to that local wall-clock minute, in UTC order.

<div class="ref-item" id="schedule-GapPolicy"><a class="ref-name" href="#schedule-GapPolicy">schedule.GapPolicy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/cron.blood#L136" target="_blank" rel="noopener" title="schedule.GapPolicy on GitHub">pkg/schedule/cron.blood ↗</a></div>

```blood sig
pub enum schedule.GapPolicy { Skip, ShiftForward }
```

Policy for resolving a scheduled local wall-clock minute that does not exist because a forward
UTC-offset transition (such as a DST spring-forward) jumped over it.

- `Skip`: Skip the nonexistent occurrence and continue searching for the next matching wall time.
- `ShiftForward`: Fire at the forward transition instant (the earliest whole-second UTC instant strictly after `after_ns` where the post-gap offset takes effect).

<div class="ref-item" id="schedule-Jitter"><a class="ref-name" href="#schedule-Jitter">schedule.Jitter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/schedule.blood#L19" target="_blank" rel="noopener" title="schedule.Jitter on GitHub">pkg/schedule/schedule.blood ↗</a></div>

```blood sig
pub enum schedule.Jitter { Full, Equal, Decorrelated, Range { min_bps: u16, max_bps: u16 } }
```

Randomization strategy applied by `Schedule.jittered`.

- `Full`: Uniformly draws in `[0, delay]`.
- `Equal`: Uniformly draws in `[delay / 2, delay]`.
- `Decorrelated`: AWS decorrelated jitter: `min(cap, rand(delay, max(delay, prev * 3)))`, where `cap` comes from an enclosing `Schedule.capped` (defaulting to `std.u64.MAX`). Place `.capped(...)` directly around `.jittered(.Decorrelated)` (before `.max_elapsed(...)` or a second `.jittered(...)`) so draws stay bounded instead of growing uncapped and stopping early or pinning to the outer cap.
- `Range { min_bps: u16, max_bps: u16 }`: Uniformly draws in `[delay * min_bps / 10_000, delay * max_bps / 10_000]` (`0 <= min_bps <= max_bps <= MAX_JITTER_BPS`).

<div class="ref-item" id="schedule-Step"><a class="ref-name" href="#schedule-Step">schedule.Step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/schedule.blood#L37" target="_blank" rel="noopener" title="schedule.Step on GitHub">pkg/schedule/schedule.blood ↗</a></div>

```blood sig
pub enum schedule.Step { Continue { delay_ns: u64, next_at_ns: u64, step: u64 }, Done }
```

Outcome of advancing a `Driver` by one step.

- `Continue { delay_ns: u64, next_at_ns: u64, step: u64 }`: Wait `delay_ns` nanoseconds (until `next_at_ns`); `step` is the 0-based continuation index.
- `Done`: The schedule is exhausted for the current epoch.


## Functions

<div class="ref-item" id="schedule-dry_run"><a class="ref-name" href="#schedule-dry_run">schedule.dry_run</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/driver.blood#L867" target="_blank" rel="noopener" title="schedule.dry_run on GitHub">pkg/schedule/driver.blood ↗</a></div>

```blood sig
pub fn schedule.dry_run(s: Schedule, start_ns: u64, max_steps: u64, seed: u64) -> Vec<Step>
```

Runs `s` in virtual time from `start_ns` using deterministic SplitMix64 entropy (`seed`),
returning up to `max_steps` `Step.Continue` entries and stopping when `Step.Done` is reached
(the terminal `Step.Done` is not appended).

<div class="ref-item" id="schedule-exponential"><a class="ref-name" href="#schedule-exponential">schedule.exponential</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/schedule.blood#L412" target="_blank" rel="noopener" title="schedule.exponential on GitHub">pkg/schedule/schedule.blood ↗</a></div>

```blood sig
pub fn schedule.exponential(base_ns: u64) -> Schedule
```

Exponential backoff with factor 2: `base_ns * 2^step`, saturating at `std.u64.MAX`.

<div class="ref-item" id="schedule-exponential_ratio"><a class="ref-name" href="#schedule-exponential_ratio">schedule.exponential_ratio</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/schedule.blood#L417" target="_blank" rel="noopener" title="schedule.exponential_ratio on GitHub">pkg/schedule/schedule.blood ↗</a></div>

```blood sig
pub fn schedule.exponential_ratio(base_ns: u64, factor_num: u64, factor_den: u64) -> Schedule fails { Error }
```

Rational exponential backoff: starts at `base_ns` and scales by `factor_num / factor_den` each
step using wide integer arithmetic, saturating at `std.u64.MAX`. Fails `InvalidParam` if
`factor_den == 0`.

<div class="ref-item" id="schedule-fibonacci"><a class="ref-name" href="#schedule-fibonacci">schedule.fibonacci</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/schedule.blood#L428" target="_blank" rel="noopener" title="schedule.fibonacci on GitHub">pkg/schedule/schedule.blood ↗</a></div>

```blood sig
pub fn schedule.fibonacci(one_ns: u64) -> Schedule
```

Fibonacci backoff: `one_ns * F(step + 1)` (`1, 1, 2, 3, 5, ...`), saturating at `std.u64.MAX`.

<div class="ref-item" id="schedule-fixed"><a class="ref-name" href="#schedule-fixed">schedule.fixed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/schedule.blood#L395" target="_blank" rel="noopener" title="schedule.fixed on GitHub">pkg/schedule/schedule.blood ↗</a></div>

```blood sig
pub fn schedule.fixed(interval_ns: u64) -> Schedule
```

Phase-locked periodic schedule anchored to the driver's origin. Skips missed ticks in O(1)
and emits `0` once on overrun (no catch-up burst). `interval_ns == 0` yields `forever()`.
With `Schedule.jittered`, a shortened wait advances the pending tick once elapsed to avoid
repeated sub-interval waits on one tick, so later waits can exceed `interval_ns`.

<div class="ref-item" id="schedule-forever"><a class="ref-name" href="#schedule-forever">schedule.forever</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/schedule.blood#L378" target="_blank" rel="noopener" title="schedule.forever on GitHub">pkg/schedule/schedule.blood ↗</a></div>

```blood sig
pub fn schedule.forever() -> Schedule
```

Always continues with `0` delay.

<div class="ref-item" id="schedule-hours"><a class="ref-name" href="#schedule-hours">schedule.hours</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/math.blood#L34" target="_blank" rel="noopener" title="schedule.hours on GitHub">pkg/schedule/math.blood ↗</a></div>

```blood sig
pub fn schedule.hours(n: u64) -> u64
```

Converts `n` hours to nanoseconds, saturating at `std.u64.MAX`.

<div class="ref-item" id="schedule-linear"><a class="ref-name" href="#schedule-linear">schedule.linear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/schedule.blood#L408" target="_blank" rel="noopener" title="schedule.linear on GitHub">pkg/schedule/schedule.blood ↗</a></div>

```blood sig
pub fn schedule.linear(base_ns: u64) -> Schedule
```

Linear backoff: `base_ns * (step + 1)`, saturating at `std.u64.MAX`.

<div class="ref-item" id="schedule-mins"><a class="ref-name" href="#schedule-mins">schedule.mins</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/math.blood#L30" target="_blank" rel="noopener" title="schedule.mins on GitHub">pkg/schedule/math.blood ↗</a></div>

```blood sig
pub fn schedule.mins(n: u64) -> u64
```

Converts `n` minutes to nanoseconds, saturating at `std.u64.MAX`.

<div class="ref-item" id="schedule-ms"><a class="ref-name" href="#schedule-ms">schedule.ms</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/math.blood#L22" target="_blank" rel="noopener" title="schedule.ms on GitHub">pkg/schedule/math.blood ↗</a></div>

```blood sig
pub fn schedule.ms(n: u64) -> u64
```

Converts `n` milliseconds to nanoseconds, saturating at `std.u64.MAX`.

<div class="ref-item" id="schedule-never"><a class="ref-name" href="#schedule-never">schedule.never</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/schedule.blood#L370" target="_blank" rel="noopener" title="schedule.never on GitHub">pkg/schedule/schedule.blood ↗</a></div>

```blood sig
pub fn schedule.never() -> Schedule
```

Immediately yields `Step.Done` (0 retries).

<div class="ref-item" id="schedule-once"><a class="ref-name" href="#schedule-once">schedule.once</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/schedule.blood#L374" target="_blank" rel="noopener" title="schedule.once on GitHub">pkg/schedule/schedule.blood ↗</a></div>

```blood sig
pub fn schedule.once() -> Schedule
```

Continues once with `0` delay, then yields `Step.Done` (1 retry).

<div class="ref-item" id="schedule-recurs"><a class="ref-name" href="#schedule-recurs">schedule.recurs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/schedule.blood#L382" target="_blank" rel="noopener" title="schedule.recurs on GitHub">pkg/schedule/schedule.blood ↗</a></div>

```blood sig
pub fn schedule.recurs(n: u64) -> Schedule
```

Continues with `0` delay while `step < n`, then yields `Step.Done`.

<div class="ref-item" id="schedule-repeat"><a class="ref-name" href="#schedule-repeat">schedule.repeat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/run.blood#L235" target="_blank" rel="noopener" title="schedule.repeat on GitHub">pkg/schedule/run.blood ↗</a></div>

```blood sig
pub fn schedule.repeat<T>(sched: Schedule, seed: u64, op: u64 -> T) -> T needs { std.sys.Clock }
```

Runs `op(attempt)` at least once (starting at `attempt = 0`), sleeping between runs while
`sched` yields `Step.Continue`, and returns the final value once `sched` yields `Step.Done`.

<div class="ref-item" id="schedule-repeat_while"><a class="ref-name" href="#schedule-repeat_while">schedule.repeat_while</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/run.blood#L254" target="_blank" rel="noopener" title="schedule.repeat_while on GitHub">pkg/schedule/run.blood ↗</a></div>

```blood sig
pub fn schedule.repeat_while<T>(sched: Schedule, seed: u64, op: u64 -> T, keep_going: T -> bool) -> T needs { std.sys.Clock }
```

Like `repeat`, but inspects each output by view with `keep_going` before stepping `sched` and
returns that value immediately without sleeping when `keep_going` returns `false`.

<div class="ref-item" id="schedule-retry"><a class="ref-name" href="#schedule-retry">schedule.retry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/run.blood#L155" target="_blank" rel="noopener" title="schedule.retry on GitHub">pkg/schedule/run.blood ↗</a></div>

```blood sig
pub fn schedule.retry<T, E>(sched: Schedule, seed: u64, op: u64 -> Result<T, E>) -> Result<T, E> needs { std.sys.Clock }
```

Runs `op(attempt)` starting at `attempt = 0` and retries while `op` returns `Result.Err` and
`sched` yields `Step.Continue`. Returns the first `Result.Ok` immediately without sleeping, or
the final `Result.Err` once `sched` yields `Step.Done`.

<div class="ref-item" id="schedule-retry_if"><a class="ref-name" href="#schedule-retry_if">schedule.retry_if</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/run.blood#L179" target="_blank" rel="noopener" title="schedule.retry_if on GitHub">pkg/schedule/run.blood ↗</a></div>

```blood sig
pub fn schedule.retry_if<T, E>(sched: Schedule, seed: u64, op: u64 -> Result<T, E>, should_retry: E -> bool) -> Result<T, E> needs { std.sys.Clock }
```

Like `retry`, but inspects each error by view with `should_retry` before stepping `sched` and
returns `Result.Err` immediately without sleeping when `should_retry` returns `false`.

<div class="ref-item" id="schedule-retry_with"><a class="ref-name" href="#schedule-retry_with">schedule.retry_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/run.blood#L65" target="_blank" rel="noopener" title="schedule.retry_with on GitHub">pkg/schedule/run.blood ↗</a></div>

```blood sig
pub fn schedule.retry_with<T, E>(sched: Schedule, seed: u64, op: u64 -> Result<T, E>, should_retry: E -> bool, hint_ns: E -> Option<u64>) -> Result<T, E> needs { std.sys.Clock }
```

Unified retry runner: drives `op(attempt)` from `attempt = 0` over `sched` with per-error
retry eligibility and delay hints.

On `Result.Ok` the value returns immediately. On `Result.Err(error)`:
1. returns `Result.Err` immediately without stepping or sleeping when `!should_retry(error)`;
2. extracts `hint_ns(error)` and steps/sleeps via `step_and_sleep`, returning `Result.Err`
   immediately when `sched` yields `Step.Done`.

Existing `retry`, `retry_if`, and `retry_with_hint` keep their own loops to stay
block-spliced (forwarding a closure parameter directly to a call opts an `@inline` function out
of block-splicing); all four, plus `repeat` and `repeat_while` (six of the seven runners),
share `step_and_sleep`, while `retry_with_budget` calls `Driver.step` directly.

<div class="ref-item" id="schedule-retry_with_budget"><a class="ref-name" href="#schedule-retry_with_budget">schedule.retry_with_budget</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/run.blood#L109" target="_blank" rel="noopener" title="schedule.retry_with_budget on GitHub">pkg/schedule/run.blood ↗</a></div>

```blood sig
pub fn schedule.retry_with_budget<T, E>(sched: Schedule, seed: u64, budget: RetryBudget, op: u64 -> Result<T, E>, should_retry: E -> bool, hint_ns: E -> Option<u64>, cost: E -> u64) -> Result<T, E> needs { std.sys.Clock }
```

Like `retry_with`, but gates each retry on a borrowed shared `RetryBudget` and charges
`cost(error)` tokens before sleeping.

`budget` is borrowed directly (zero refcount overhead and no `Option` wrapping); callers
needing escaping ownership wrap it in `std.sync.Shared.new(budget)`.

On `Result.Ok` the value returns immediately and `budget` is replenished once via
`RetryBudget.record_success` (including on attempt `0`, so healthy calls refill a borrowable
bucket). On `Result.Err(error)`:
1. returns `Result.Err` immediately without spending or sleeping when `!should_retry(error)`;
2. computes `hint_ns(error)` and advances `d.step(std.sys.Clock.now(), rng.next(), hint)`;
3. returns `Result.Err` immediately when `sched` yields `Step.Done` without spending budget
   or calling `cost(error)`;
4. on `Step.Continue`, spends `cost(error)` via `RetryBudget.try_spend` and returns
   `Result.Err` immediately without sleeping when the budget cannot cover it;
5. otherwise sleeps via `sleep_delay` and continues with `attempt + 1`.

<div class="ref-item" id="schedule-retry_with_hint"><a class="ref-name" href="#schedule-retry_with_hint">schedule.retry_with_hint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/run.blood#L209" target="_blank" rel="noopener" title="schedule.retry_with_hint on GitHub">pkg/schedule/run.blood ↗</a></div>

```blood sig
pub fn schedule.retry_with_hint<T, E>(sched: Schedule, seed: u64, op: u64 -> Result<T, E>, hint_ns: E -> Option<u64>) -> Result<T, E> needs { std.sys.Clock }
```

Like `retry`, but extracts an optional per-error nanosecond delay hint (such as HTTP
`Retry-After`) and forwards it as `Driver.step`'s `delay_hint_ns` (`max(computed, hint)`
outside `jittered`/`intersect`/`union`, clamped and checked by any enclosing `capped` or
`max_elapsed`).

<div class="ref-item" id="schedule-sample_inclusive"><a class="ref-name" href="#schedule-sample_inclusive">schedule.sample_inclusive</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/math.blood#L75" target="_blank" rel="noopener" title="schedule.sample_inclusive on GitHub">pkg/schedule/math.blood ↗</a></div>

```blood sig
pub fn schedule.sample_inclusive(lo: u64, hi: u64, word: u64) -> u64
```

Maps `word` linearly onto the closed interval `[lo, hi]` (`0` -> `lo`, `std.u64.MAX` -> `hi`).
Returns `lo` when `lo >= hi`. Never overflows or loops.

<div class="ref-item" id="schedule-sat_shl_u64"><a class="ref-name" href="#schedule-sat_shl_u64">schedule.sat_shl_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/math.blood#L38" target="_blank" rel="noopener" title="schedule.sat_shl_u64 on GitHub">pkg/schedule/math.blood ↗</a></div>

```blood sig
pub fn schedule.sat_shl_u64(base: u64, shift: u64) -> u64
```

`base << shift`, saturating at `std.u64.MAX` when `shift >= 64` or the shifted value overflows.

<div class="ref-item" id="schedule-secs"><a class="ref-name" href="#schedule-secs">schedule.secs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/math.blood#L26" target="_blank" rel="noopener" title="schedule.secs on GitHub">pkg/schedule/math.blood ↗</a></div>

```blood sig
pub fn schedule.secs(n: u64) -> u64
```

Converts `n` seconds to nanoseconds, saturating at `std.u64.MAX`.

<div class="ref-item" id="schedule-spaced"><a class="ref-name" href="#schedule-spaced">schedule.spaced</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/schedule.blood#L388" target="_blank" rel="noopener" title="schedule.spaced on GitHub">pkg/schedule/schedule.blood ↗</a></div>

```blood sig
pub fn schedule.spaced(delay_ns: u64) -> Schedule
```

Always continues with a fixed `delay_ns` sleep after each step.

<div class="ref-item" id="schedule-windowed"><a class="ref-name" href="#schedule-windowed">schedule.windowed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/schedule.blood#L402" target="_blank" rel="noopener" title="schedule.windowed on GitHub">pkg/schedule/schedule.blood ↗</a></div>

```blood sig
pub fn schedule.windowed(interval_ns: u64) -> Schedule
```

Sleeps until the next `interval_ns` window boundary after the driver's origin (`1..=interval_ns`).
`interval_ns == 0` yields `forever()`.


## Constants

<div class="ref-item" id="schedule-BPS_SCALE"><a class="ref-name" href="#schedule-BPS_SCALE">schedule.BPS_SCALE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/math.blood#L16" target="_blank" rel="noopener" title="schedule.BPS_SCALE on GitHub">pkg/schedule/math.blood ↗</a></div>

```blood sig
pub const schedule.BPS_SCALE: u64
```

Basis-point denominator representing `1.0x` (`10_000` bps = 100%).

<div class="ref-item" id="schedule-HOUR"><a class="ref-name" href="#schedule-HOUR">schedule.HOUR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/math.blood#L13" target="_blank" rel="noopener" title="schedule.HOUR on GitHub">pkg/schedule/math.blood ↗</a></div>

```blood sig
pub const schedule.HOUR: u64
```

Nanoseconds per hour (`3_600_000_000_000`).

<div class="ref-item" id="schedule-MAX_CRON_LEN"><a class="ref-name" href="#schedule-MAX_CRON_LEN">schedule.MAX_CRON_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/cron.blood#L40" target="_blank" rel="noopener" title="schedule.MAX_CRON_LEN on GitHub">pkg/schedule/cron.blood ↗</a></div>

```blood sig
pub const schedule.MAX_CRON_LEN: u64
```

Maximum byte length accepted by `CronSchedule.parse`.

<div class="ref-item" id="schedule-MAX_JITTER_BPS"><a class="ref-name" href="#schedule-MAX_JITTER_BPS">schedule.MAX_JITTER_BPS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/math.blood#L18" target="_blank" rel="noopener" title="schedule.MAX_JITTER_BPS on GitHub">pkg/schedule/math.blood ↗</a></div>

```blood sig
pub const schedule.MAX_JITTER_BPS: u16
```

Maximum basis-point multiplier accepted by `Jitter.Range` (`20_000` bps = 200%).

<div class="ref-item" id="schedule-MAX_NODES"><a class="ref-name" href="#schedule-MAX_NODES">schedule.MAX_NODES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/schedule.blood#L11" target="_blank" rel="noopener" title="schedule.MAX_NODES on GitHub">pkg/schedule/schedule.blood ↗</a></div>

```blood sig
pub const schedule.MAX_NODES: u64
```

Maximum number of AST nodes stored inline inside one `Schedule`.

<div class="ref-item" id="schedule-MAX_SLOTS"><a class="ref-name" href="#schedule-MAX_SLOTS">schedule.MAX_SLOTS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/schedule.blood#L13" target="_blank" rel="noopener" title="schedule.MAX_SLOTS on GitHub">pkg/schedule/schedule.blood ↗</a></div>

```blood sig
pub const schedule.MAX_SLOTS: u64
```

Maximum number of stateful execution slots referenced by one `Schedule`.

<div class="ref-item" id="schedule-MIN"><a class="ref-name" href="#schedule-MIN">schedule.MIN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/math.blood#L11" target="_blank" rel="noopener" title="schedule.MIN on GitHub">pkg/schedule/math.blood ↗</a></div>

```blood sig
pub const schedule.MIN: u64
```

Nanoseconds per minute (`60_000_000_000`).

<div class="ref-item" id="schedule-MS"><a class="ref-name" href="#schedule-MS">schedule.MS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/math.blood#L7" target="_blank" rel="noopener" title="schedule.MS on GitHub">pkg/schedule/math.blood ↗</a></div>

```blood sig
pub const schedule.MS: u64
```

Nanoseconds per millisecond (`1_000_000`).

<div class="ref-item" id="schedule-SEC"><a class="ref-name" href="#schedule-SEC">schedule.SEC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/math.blood#L9" target="_blank" rel="noopener" title="schedule.SEC on GitHub">pkg/schedule/math.blood ↗</a></div>

```blood sig
pub const schedule.SEC: u64
```

Nanoseconds per second (`1_000_000_000`).


## Trait implementations

<p class="ref-impls"><code id="schedule-Eq_for_CronError">std.Eq for schedule.CronError</code> <code id="schedule-Eq_for_CronErrorKind">std.Eq for schedule.CronErrorKind</code> <code id="schedule-Eq_for_CronField">std.Eq for schedule.CronField</code> <code id="schedule-Eq_for_CronSchedule">std.Eq for schedule.CronSchedule</code> <code id="schedule-Eq_for_DayMatch">std.Eq for schedule.DayMatch</code> <code id="schedule-Eq_for_Error">std.Eq for schedule.Error</code> <code id="schedule-Eq_for_ErrorKind">std.Eq for schedule.ErrorKind</code> <code id="schedule-Eq_for_FoldPolicy">std.Eq for schedule.FoldPolicy</code> <code id="schedule-Eq_for_GapPolicy">std.Eq for schedule.GapPolicy</code> <code id="schedule-Eq_for_Jitter">std.Eq for schedule.Jitter</code> <code id="schedule-Eq_for_Node">std.Eq for schedule.Node</code> <code id="schedule-Eq_for_Schedule">std.Eq for schedule.Schedule</code> <code id="schedule-Eq_for_Step">std.Eq for schedule.Step</code> <code id="schedule-Hash_for_CronSchedule">std.Hash for schedule.CronSchedule</code> <code id="schedule-Hash_for_DayMatch">std.Hash for schedule.DayMatch</code> <code id="schedule-Hash_for_Jitter">std.Hash for schedule.Jitter</code> <code id="schedule-Ord_for_Jitter">std.Ord for schedule.Jitter</code> <code id="schedule-Show_for_CronError">std.Show for schedule.CronError</code> <code id="schedule-Show_for_CronErrorKind">std.Show for schedule.CronErrorKind</code> <code id="schedule-Show_for_CronField">std.Show for schedule.CronField</code> <code id="schedule-Show_for_CronSchedule">std.Show for schedule.CronSchedule</code> <code id="schedule-Show_for_Error">std.Show for schedule.Error</code> <code id="schedule-Show_for_ErrorKind">std.Show for schedule.ErrorKind</code> <code id="schedule-Show_for_FoldPolicy">std.Show for schedule.FoldPolicy</code> <code id="schedule-Show_for_GapPolicy">std.Show for schedule.GapPolicy</code> <code id="schedule-Show_for_Jitter">std.Show for schedule.Jitter</code> <code id="schedule-Show_for_Schedule">std.Show for schedule.Schedule</code> <code id="schedule-Show_for_Step">std.Show for schedule.Step</code></p>


## Files

| File | Items |
|---|---|
| [pkg/schedule/budget.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/budget.blood) | 10 |
| [pkg/schedule/cron.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/cron.blood) | 14 |
| [pkg/schedule/driver.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/driver.blood) | 10 |
| [pkg/schedule/math.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/math.blood) | 12 |
| [pkg/schedule/run.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/run.blood) | 7 |
| [pkg/schedule/schedule.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/schedule/schedule.blood) | 30 |

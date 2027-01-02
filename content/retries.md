---
title: Retries, backoff and cron
description: The schedule package retries and repeats work with backoff, jitter and limits, and computes cron firing times. The ratelimit package caps how often a call goes through, and the pool package keeps connections and other resources for reuse.
---

A `schedule.Schedule` describes how long to wait between attempts and when to stop. It's plain data with no clock inside, so you can build one once and reuse it.

The runners, such as `schedule.retry`, sleep through `std.sys.Clock`, so a test that provides `std.sys.Clock.Test` runs them without waiting. The same package parses cron expressions.

The `pool` package is separate. It keeps idle connections, or any other resource, for the next caller to reuse. The `ratelimit` package works the other way round: it caps how often you let a call through.

## Adding the package

All three packages ship with the compiler. `schedule` needs the `Clock` capability for its runners. `pool` and `ratelimit` need none:

```sh
blood pkg add schedule --caps Clock
blood pkg add pool
blood pkg add ratelimit
```

The HTTP client's `http.Client.Retry(config)` layer and `execute_with_retry` take a `RetryConfig` built on a `schedule.Schedule`. [HTTP APIs](http#calling-other-apis) covers them.

## Retrying a failing call

`schedule.retry(sched, seed, op)` calls `op(attempt)`, starting at attempt `0`. `op` returns a `Result`:

- On `.Ok` the value comes back at once.
- On `.Err` the runner sleeps for the schedule's next delay and calls `op` again.
- When the schedule stops, you get the last error.

`seed` feeds the random numbers used for jitter, so the same seed gives the same delays.

```blood
fn flaky(attempt: u64) -> Result<str, str> {
    if attempt < 2 { .Err("busy") } else { .Ok("done") }
}

test "retry with exponential backoff" {
    provide { std.sys.Clock.Test } {
        let sched = schedule.exponential(schedule.ms(100)).with_recurs(5)?
        let got = schedule.retry(sched, 0, |n: u64| -> Result<str, str> { flaky(n) })
        assert got == .Ok("done")
        // Two failures: slept 100 ms, then 200 ms.
        assert std.sys.Clock.Test.reading() == schedule.ms(300)
    }
}

test "the last error comes back when the schedule stops" {
    provide { std.sys.Clock.Test } {
        let got = schedule.retry(schedule.recurs(1), 0, |_n: u64| -> Result<str, str> { .Err("down") })
        assert got == .Err("down")
    }
}
```

The callback returns a `Result` rather than failing with `fails`, because Blood closures can't catch errors yet. The runners are inlined, so the closure can use the caller's services and change its local variables.

Three variants decide more per error:

| Runner | Extra argument |
|---|---|
| `retry_if(sched, seed, op, should_retry)` | `E -> bool`. Returns the error at once, without sleeping, when it's `false` |
| `retry_with_hint(sched, seed, op, hint_ns)` | `E -> Option<u64>`. A delay the error asks for, such as HTTP `Retry-After`. The runner waits the longer of the hint and the schedule's delay |
| `retry_with(sched, seed, op, should_retry, hint_ns)` | Both of the above |
| `retry_with_budget(sched, seed, budget, op, should_retry, hint_ns, cost)` | Also spends `cost(error)` tokens from a shared `schedule.RetryBudget` before each retry |

```blood
test "only retry errors worth retrying" {
    provide { std.sys.Clock.Test } {
        let calls: u64 = 0
        let got = schedule.retry_if(schedule.recurs(5), 0, |_n: u64| -> Result<u64, u16> {
            calls += 1
            .Err(404)
        }, |code: u16| -> bool { code >= 500 })
        assert got == .Err(404) && calls == 1
    }
}
```

A `RetryBudget.new(capacity, reward)` is a token bucket that many callers share:

- Each retry spends tokens.
- Each success adds `reward` back, up to `capacity`.
- When the bucket runs dry, callers stop retrying. An outage of a backend then doesn't turn into a flood of retries against it.

The bucket only spends on retries the schedule would make, never on the final failure. Pass it by reference across tasks, or wrap it in `std.sync.Shared.new(budget)` to store it.

## Building a schedule

Delays are nanoseconds as `u64`. `schedule.ms(n)`, `secs(n)`, `mins(n)` and `hours(n)` convert. These build a schedule:

| Constructor | Delays |
|---|---|
| `recurs(n)`, `once()`, `never()`, `forever()` | No delay; `n`, 1, 0 or unlimited retries |
| `spaced(d)` | `d` every time |
| `fixed(d)` | Every `d` from the start, skipping ticks that were missed |
| `linear(d)` | `d`, `2d`, `3d`, ... |
| `exponential(d)` | `d`, `2d`, `4d`, ... |
| `exponential_ratio(d, num, den)` | Multiplies by `num / den` each time |
| `fibonacci(d)` | `d`, `d`, `2d`, `3d`, `5d`, ... |

Only `recurs`, `once` and `never` stop on their own. Methods add limits and randomness. Each returns a new schedule and fails with `schedule.Error` when the result would be too big (more than 32 nodes) or a parameter is out of range, so call them with `?`:

| Method | Does |
|---|---|
| `.with_recurs(n)` | Stops after `n` retries |
| `.capped(max)` | No delay longer than `max` |
| `.min_delay(min)` | No delay shorter than `min` |
| `.jittered(kind)` | Randomizes each delay: `.Full` (0 to the delay), `.Equal` (half to all of it), `.Decorrelated`, or `.Range { min_bps, max_bps }` |
| `.max_elapsed(limit)` | Stops before a wait would take the total past `limit` |
| `.reset_after(idle)` | Starts over when `idle` has passed since the last step |
| `a.intersect(b)` | Waits the longer delay and stops when either stops |
| `a.union(b)` | Waits the shorter delay and stops when both stop |
| `a.and_then(b)` | Runs `a` to the end, then `b` |

`schedule.dry_run(sched, start_ns, max_steps, seed)` lists the steps a schedule would take, without a clock. Use it to check a schedule in a test:

```blood
fn delays(s: schedule.Schedule) -> Vec<u64> {
    let out: Vec<u64> = []
    for st in schedule.dry_run(s, 0, 10, 7) {
        if st is .Continue { delay_ns, .. } { out.push(delay_ns / schedule.MS) }
    }
    out
}

test "exponential, capped, limited" {
    let s = schedule.exponential(schedule.ms(100)).capped(schedule.ms(500))?.with_recurs(5)?
    assert delays(s) == [100, 200, 400, 500, 500]
}

test "full jitter stays under the cap" {
    let s = schedule.exponential(schedule.ms(100)).capped(schedule.ms(500))?.jittered(.Full)?.with_recurs(5)?
    let ds = delays(s)
    assert ds.len() == 5
    for d in ds { assert d <= 500 }
}

test "fast retries, then slow ones" {
    let s = schedule.spaced(schedule.ms(10)).with_recurs(2)?.and_then(schedule.spaced(schedule.secs(1)).with_recurs(2)?)?
    assert delays(s) == [10, 10, 1000, 1000]
}
```

Put `max_elapsed` outermost, outside `jittered`, `with_recurs` and `capped`, so it also checks delays that come from a hint: `exponential(base).jittered(.Full)?.with_recurs(5)?.max_elapsed(limit)?`.

## Repeating work

`schedule.repeat(sched, seed, op)` runs `op(attempt)` once, then again after each delay until the schedule stops, and returns the last value. `repeat_while(sched, seed, op, keep_going)` also stops as soon as `keep_going(value)` is `false`. Use it to poll until something is ready:

```blood
test "poll until ready" {
    provide { std.sys.Clock.Test } {
        let state = schedule.repeat_while(schedule.spaced(schedule.secs(2)).with_recurs(10)?, 0,
            |n: u64| -> str { if n < 3 { "pending" } else { "ready" } },
            |s: str| -> bool { s != "ready" })
        assert state == "ready"
        assert std.sys.Clock.Test.reading() == schedule.secs(6)
    }
}
```

## Cron expressions

`schedule.CronSchedule.parse(expr)` reads a five-field cron expression (`minute hour day-of-month month day-of-week`) or a preset such as `@daily` or `@hourly`. It fails with a `schedule.CronError` whose `kind` says what's wrong (`WrongFieldCount`, `OutOfRange`, `ImpossibleDate` for something like `0 0 30 2 *`, and others), `field` says which field, and `at` gives the byte offset.

`next_after_utc(epoch_ns)` returns the next firing time strictly after a UTC timestamp in nanoseconds, or `.None` if there's none. `upcoming(after_ns, offset_secs, count)` lists several, at a fixed offset from UTC:

```blood
test "weekday mornings" {
    let s = schedule.CronSchedule.parse("30 9 * * 1-5")?
    // 0 is Thursday 1970-01-01 00:00 UTC.
    let hour: i64 = 3_600_000_000_000
    let day: i64 = 24 * hour
    assert s.next_after_utc(0) == .Some(9 * hour + hour / 2)
    let next = s.upcoming(0, 0, 3)
    assert next[1] == day + 9 * hour + hour / 2  // Friday
    assert next[2] == 4 * day + 9 * hour + hour / 2  // Monday
}

test "a bad field is refused" {
    let ok = try { schedule.CronSchedule.parse("61 * * * *")?; true } catch {
        schedule.CronError { kind: .OutOfRange, field: .Minute, .. } => false
        _ => ?
    }
    assert !ok
}
```

The package has no time-zone database. `next_after_at_offset` takes a fixed offset.

For a zone with daylight saving time, use `next_after_with_offset(after_ns, offset_at_utc, gap, fold)`. It takes a function that returns the offset at a given time. `GapPolicy` and `FoldPolicy` decide what happens to a time the clock change skips or repeats.

To run a job, sleep until the next firing time with `std.sys.Clock.sleep` and loop.

## Rate limiting

A `ratelimit.Limiter` is a token bucket. Think of a ticket machine that prints a few tickets a second and holds at most `burst` of them: each request takes a ticket, and when none are left it waits or gets turned away.

- `Config.per_second(rate, burst)` sets both numbers.
- `Config.every(interval_ns, burst)` adds one ticket per interval instead.
- `Config.unlimited()` lets everything through.

Like the pool, a limiter has no clock. Every call takes the current time as `now_ns`, which you read from `std.sys.Clock.now()`, and a test can pass any number it likes:

```blood
const SECOND: u64 = 1_000_000_000

test "two requests a second" {
    let lim = ratelimit.Limiter.new(ratelimit.Config.per_second(2, 2))
    assert lim.allow(0) && lim.allow(0)
    assert !lim.allow(0)
    assert lim.check(0) is .Denied { retry_after_ns: 500_000_000 }
    assert lim.allow(SECOND / 2)
}
```

`allow` returns a `bool`. `check` returns a `ratelimit.Decision`:

- `.Allowed`.
- `.Denied { retry_after_ns }` with how long to wait before the next ticket. `retry_after_ns` is the number to put in a `Retry-After` header.
- `.ExceedsBurst` for a request that needs more tickets than the bucket holds.

`allow_n` and `check_n` take a weight for a request that costs more than one ticket.

`reserve(now_ns, max_wait_ns)` takes a ticket from the future instead of refusing. It returns `.Reserved(r)` with `r.wait_ns` to sleep before going ahead, or `.Denied` when the wait would be longer than `max_wait_ns`. Hand a reservation you didn't use back with `cancel`.

To give each client its own bucket, use `ratelimit.KeyedLimiter`. Its methods take a key, such as an IP address or an API token. They fail with `ratelimit.Error.KeyLimitReached` when the config's `max_keys` cap is reached:

```blood
test "one bucket per client" {
    let lim = ratelimit.KeyedLimiter.new<str>(ratelimit.KeyedConfig.per_second(1, 1))?
    assert lim.allow("10.0.0.1", 0)?
    assert !lim.allow("10.0.0.1", 0)?
    assert lim.allow("10.0.0.2", 0)?
    assert lim.len() == 2
}
```

Call `retain_recent(now_ns)` now and then. It drops the keys whose buckets have filled back up and returns how many it dropped.

When several tasks share a limiter, use `AtomicLimiter` for one bucket or `ShardedKeyedLimiter` for one per key. `AtomicLimiter` has the same methods as `Limiter`, but they don't take `mut` because the bucket is a single atomic counter.

`ShardedKeyedLimiter` spreads its keys over shards that each have their own mutex. It's [linear](linear-types), so finish it with `release()`.

## Pooling connections and other resources

`pool.Pool<T>` holds up to `max_size` resources of type `T`, such as database connections. It doesn't create them itself, so creating one can use any service. Instead, `acquire(now_ns)` returns either a resource to reuse or a ticket that tells you to make one:

```blood
test "reuse a connection" {
    let p = pool.Pool.new<u64>(pool.Config { max_size: 2, idle_ttl_ns: schedule.secs(30) })?
    let next_id: u64 = 1
    for t in [0u64, 10] {
        let (conn, ticket) = match p.acquire(schedule.secs(t))? {
            .Reused { value, ticket } => (value, ticket),
            .Create { ticket } => { next_id += 1; (next_id - 1, ticket) },
        }
        assert conn == 1
        assert p.release(ticket, conn, schedule.secs(t)) is .None
    }
    let st = p.stats()
    assert st.hits == 1 && st.misses == 1
}
```

The ticket is a [linear](linear-types) value, so the compiler makes you give every one back with `release`, `release_if_healthy` or `discard`. That's how the pool always knows how many resources are in use.

Call `discard(ticket)` when creating the resource fails. `release` returns `.Some(value)` when the pool won't keep it, because the pool is closed or the resource is too old. Close that value yourself.

Every call takes the current time as `now_ns`, so the pool needs no clock. `Config` sets the limits:

| Field | Does |
|---|---|
| `max_size` | Resources in use plus idle, at most. `acquire` fails with `pool.Error.Full` beyond it |
| `min_idle` | Idle resources kept even after `idle_ttl_ns` |
| `idle_ttl_ns` | Drops a resource that sat idle this long. `0` turns it off |
| `max_lifetime_ns` | Drops a resource this long after it was created, idle or not. `0` turns it off |
| `max_keys` | For `KeyedPool`, how many keys can be active at once. `0` means no limit |

Idle resources are reused newest first. Expired ones are set aside rather than dropped, because `T` may be linear.

`evict_expired(now_ns)` returns them for you to close. `close()` returns every idle one and makes later `acquire` calls fail with `Error.Closed`.

To share a pool between tasks, keep it in a `std.sync.Shared<std.sync.Mutex<Pool<T>>>` and create resources outside the lock.

`pool.KeyedPool.new<K, T>(config, max_per_key)` is the same with a separate set of resources per key, such as one per host. `acquire(key, now_ns)` returns a `KeyedTicket`, and a key's bucket is removed once it has nothing in it.

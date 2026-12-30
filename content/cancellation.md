---
title: Cancellation and timeouts
description: race, all and with_timeout cancel tasks for you, and a CancelSource stops a group of tasks from outside.
---

Cancelling a task in Blood asks it to stop. The task keeps running until it next sleeps, waits on a channel or checks for itself. At that point the wait fails with `std.tasks.Cancelled`, or acts as if the channel were closed, and the task returns through its normal error path. A task that never waits and never checks runs to the end. This is called cooperative cancellation.

Blood cancels tasks for you in three places. `race` cancels the arms that lost, `all` cancels the other arms when one fails, and `with_timeout` cancels its block when time runs out. Cancelling a scope cancels every task inside it, and the tasks inside any scope nested in it.

## with_timeout

```blood local
pub fn fetch(name: str, ms: i64) -> str needs { std.tasks.Tasks } fails { std.tasks.Cancelled } {
    std.tasks.sleep(std.time.millis(ms))?
    name.clone()
}

test "a slow call times out" {
    provide { std.tasks.Tasks.Deterministic } {
        let r = try {
            with_timeout(std.time.millis(5)) { fetch("slow", 50)? }
        } catch {
            std.tasks.Timeout { .. } => "timed out"
            _ => "other"
        }
        assert r == "timed out"
    }
}
```

When time runs out, `with_timeout` cancels its block, waits for it to stop and fails with `std.tasks.Timeout`. A time of zero or less fails at once without running the block.

The timer runs as a task of its own, next to the block. That needs a scheduler that really runs tasks at the same time: `PoolTasks` in a program, or `Deterministic` under `blood test`. In the playground and in a built program with `Deterministic`, tasks run one after another, so the block finishes before the timer starts. That's why this example says *run locally* instead of *run*.

## Cancelling one task

`Task.cancel` cancels one task from its handle and drops its result. The scope still waits for the task to stop before it ends:

```blood
test "cancel one task and keep the other" {
    provide { std.tasks.Tasks.Deterministic } {
        let kept = scope {
            let slow = fork { std.tasks.sleep(std.time.seconds(60))?; 1u64 }
            let quick = fork { 2u64 }
            std.tasks.Task.cancel(move slow)
            std.tasks.Task.join_ok(move quick)
        }
        assert kept == 2
    }
}
```

## Checking for cancellation

A loop that does CPU work without waiting never sees a cancel. Have it check the token of the scope it runs in:

```blood show
let token = std.tasks.scope_token()
while !token.is_cancelled() { work_a_bit() }
```

`token.cancel()` cancels that scope from inside it. `token.wait()` parks until the scope is cancelled, and `token.wait_timeout(ns)` gives up after `ns` nanoseconds and returns `false`.

A helper deep in a call chain may not have the token, or `std.tasks.Tasks` in its `needs`. It can call `std.tasks.scope_cancelled()` instead, which reads the same flag and returns `false` outside any scope:

```blood
pub fn count_until_cancelled(limit: u64) -> u64 {
    let n: u64 = 0
    while n < limit && !std.tasks.scope_cancelled() { n += 1 }
    n
}

test "a loop stops at its next check" {
    provide { std.tasks.Tasks.Deterministic } {
        assert count_until_cancelled(10) == 10
        let n = scope {
            std.tasks.scope_token().cancel()
            count_until_cancelled(10)
        }
        assert n == 0
    }
}
```

`std.tasks.scope_watches(tok)` returns `true` when cancelling `tok` reaches the code that calls it. It's for code that runs its own wait loop, such as a poller, and wants to know whether a cancel will wake it.

## Stopping tasks from outside

A `std.tasks.CancelSource` is a cancel signal that doesn't belong to any scope. Hand it to the tasks that should stop, and call `cancel()` when it's time. A shutdown flag for a set of workers is the usual case:

```blood local
pub fn worker(stop: std.tasks.CancelSource, done: std.sync.Atomic<u64>) needs { std.tasks.Tasks } {
    let tok = stop.token()
    while !tok.is_cancelled() {
        std.tasks.sleep(std.time.millis(1)) catch { _ => break }
    }
    let _ = done.fetch_add(1, .Relaxed)
}

test "one signal stops every worker" {
    provide { std.tasks.Tasks.Deterministic } {
        let stop = std.tasks.CancelSource.new()
        let done = std.sync.Atomic.new(0u64)
        scope {
            let a = fork { worker(stop, done) }
            let b = fork { worker(stop, done) }
            std.tasks.sleep(std.time.millis(5)) ?? ()
            stop.cancel()
            std.tasks.Task.join_ok(move a)
            std.tasks.Task.join_ok(move b)
        }
        assert done.load(.SeqCst) == 2
        std.tasks.CancelSource.close(move stop)
    }
}
```

A `CancelSource` is linear. Each handle you make with `share()` must be given back with `CancelSource.close`, and the last `close` frees it. The compiler refuses a `close` while a token borrowed from that handle is still in use. `stop.is_cancelled()` reads the signal from the source itself.

## Cleanup after a cancel

A cancelled task still runs its `defer` and `errdefer` blocks on the way out:

```blood
pub fn save(log: std.sync.Mutex<Vec<str>>) needs { std.tasks.Tasks } fails { std.tasks.Cancelled } {
    defer log.with { mut v => v.push("file closed") }
    std.tasks.sleep(std.time.millis(50))?
    log.with { mut v => v.push("saved") }
}

test "a cancelled task closes its file" {
    provide { std.tasks.Tasks.Deterministic } {
        let log = std.sync.Mutex.new(Vec.new<str>())
        scope {
            std.tasks.scope_token().cancel()
            save(log) catch { std.tasks.Cancelled { .. } => () }
        }
        let lines = std.sync.Mutex.into_inner(move log)
        assert lines.len() == 1 && lines[0] == "file closed"
    }
}
```

Cleanup sometimes has to wait, to flush a buffer or send a goodbye to a server. Since 0.0.27, a built program keeps the cancel out of `defer` and `errdefer`. A `std.tasks.sleep` there waits its full time. `for_n_unordered` runs every index, and a socket read or write finishes. To put a limit on a slow cleanup, open a new `scope` or `with_timeout` inside it. A cancel of that new scope still stops its own waits.

`blood test` runs `Deterministic` tests as fibers in Blood's VM, and there the cancel does reach a `sleep` inside `defer`, which fails with `Cancelled`. Write cleanup that handles that failure, as `sleep(d) ?? ()` does, and it behaves the same in a test and in a program.

## What a cancel wakes

| A task waiting in | Does this when cancelled |
|---|---|
| `std.tasks.sleep` | Fails with `std.tasks.Cancelled` |
| `CancelToken.wait`, `WaitFlag.wait_cancel` | Returns |
| `Channel.recv` and `Channel.send` | Acts as if the channel were closed. [Channels](channels-sync#cancelled-waits) has an example. |
| `std.sync.wait_any` | Fails with `std.tasks.Cancelled`, except on `blood test`'s fibers |
| A `std.sys.Net` or `std.sys.Unix` socket | Fails with a `std.sys.IoError` whose `kind` is `.Other { code: std.os.ECANCELED }`, except inside `defer` or `errdefer` |
| `Semaphore.acquire`, `Latch.wait` | Keeps waiting. Use `acquire_timeout` and `wait_timeout` in code that can be cancelled. |
| `Barrier.wait` | Keeps waiting, and it has no timeout form |
| A loop that never waits | Keeps running until it checks `scope_token()` |

Up to 0.0.20, a cancel didn't wake a task waiting on a channel. It waited until someone closed the channel.

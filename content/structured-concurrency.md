---
title: Structured concurrency
description: scope, fork, all, race, race_ok and with_timeout. Every task finishes before the block that started it.
---

## Tasks live inside a block

In Blood, a concurrent task always belongs to a block of code, and that block waits for it before it returns. You can't start a task and forget about it. Cancelling the block cancels its tasks, and failures come back to the code that started them.

Code that runs tasks needs the `std.tasks.Tasks` service. The root chooses how tasks run:

| Layer | Runs tasks |
|---|---|
| `std.tasks.PoolTasks` | On a pool of OS threads, across all cores. For production. |
| `std.tasks.Tasks.Deterministic` | As fibers with a seeded scheduler. Same order every run; for tests. |
| `std.tasks.SimClock` | Adds simulated time to `Deterministic`, so sleeps take no real time |

## all: run arms together, get every result

```blood
pub fn fetch(name: str, ms: i64) -> str needs { std.tasks.Tasks } fails { std.tasks.Cancelled } {
    std.tasks.sleep(std.time.millis(ms))?
    name.clone()
}

test "all" {
    provide { std.tasks.Tasks.Deterministic } {
        let (users, orders) = all { fetch("users", 30)?, fetch("orders", 10)? }
        assert users == "users" && orders == "orders"
    }
}
```

`all` runs its arms concurrently and returns a tuple of their results. If one arm fails, `all` cancels the others, waits for them to stop and then raises that failure.

## race: first one wins

```blood
test "race two replicas" {
    provide { std.tasks.Tasks.Deterministic } {
        let source = race {
            { std.tasks.sleep(std.time.millis(40))?; "primary" },
            { std.tasks.sleep(std.time.millis(10))?; "replica" },
        }
        assert source == "replica"
    }
}
```

`race` returns the first arm to finish, whether it succeeded or failed, cancels the rest and waits for them to stop. When `race` returns, nothing it started is still running.

`race_ok` returns the first arm to *succeed*. Failures don't cancel the others; if every arm fails, it raises the first failure in source order.

```blood
pub struct ArmError { code: u64 }

test "race_ok keeps the first success" {
    provide { std.tasks.Tasks.Deterministic } {
        let winner: u64 = race_ok {
            { fail ArmError { code: 1 } },
            41,
        }
        assert winner == 41
    }
}
```

## with_timeout

```blood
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

`with_timeout` cancels its block when time runs out, waits for it to stop, then fails with `std.tasks.Timeout`.

## scope and fork

For more control, `fork` starts a task inside a `scope` and returns a handle:

```blood
test "scope and fork" {
    provide { std.tasks.Tasks.Deterministic } {
        let total = scope {
            let a = fork { 20u64 + 1 }
            let b = fork { 2u64 * 10 }
            std.tasks.Task.join_ok(move a) + std.tasks.Task.join_ok(move b)
        }
        assert total == 41
    }
}
```

The handle, `Task<T, E>`, is [linear](linear-types): you must `join`, `join_ok` or `cancel` it. `Task.join` gives a `Result<T, E>`; `join_ok` is for tasks that can't fail.

`scope(max_concurrency = 4) { ... }` limits how many children run at once. A `fork` waiting for a free slot may run a queued child itself.

## What a task may capture

A forked task runs on another thread under `PoolTasks`, so the checker limits what it can reach:

- It can borrow values that are `Shareable`, such as `Atomic`, `Mutex` and plain numbers.
- It can't take ownership of an outer local that isn't plain bits (`worker_violation`). Pass data in through a `Channel`, or call `x.share()` on a `Shared<T>` inside the `fork`.
- What it returns must be `Portable`.
- Services it uses must be `shareable`.

## Cancellation

Cancellation is cooperative. A cancelled task stops at its next `sleep`, channel operation or explicit check:

```blood show
let token = std.tasks.scope_token()
while !token.is_cancelled() { work_a_bit() }
```

`CancelSource` lets you cancel a group of tasks from outside. Cancelling wakes `sleep`, `CancelToken.wait`, channel `send` and `recv`, and `WaitFlag.wait_cancel`. It doesn't wake `Semaphore.acquire` or `Latch.wait`; use their `_timeout` forms.

## Testing concurrent code

`std.tasks.Tasks.Deterministic` runs tasks as fibers on one thread with a seeded scheduler, so a concurrency test gives the same interleaving every run. Add `std.tasks.SimClock` and sleeps cost no real time. A failing run prints a seed you can replay.

The repository's [`examples/easyracer`](https://github.com/anomalyco/blood/tree/main/examples/easyracer) solves all 15 [EasyRacer](https://github.com/jamesward/easyracer) structured-concurrency scenarios with these primitives and `pkg/http`.

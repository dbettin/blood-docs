---
title: Structured concurrency
description: A block that starts tasks can't return until all of them have finished.
---

When you start two downloads at once, each one runs as a task. Every task belongs to the block of code that started it, and the block waits for all of them, like a school bus that doesn't leave until every child is back on it. Cancelling the block cancels its tasks. If a task fails, the failure comes back to the code that started it.

## Running tasks

A function that starts tasks lists the `std.tasks.Tasks` service in its `needs`. A service is a set of operations a function uses without choosing how they're implemented. `main` or the test makes that choice by providing an implementation, called a layer. `Tasks` has no default layer, so `main` provides one in its body. If `main` also lists `Tasks` in its own `needs`, the compiler refuses that with `service_wiring`. The layer decides how tasks run:

| Layer | Runs tasks |
|---|---|
| `std.tasks.PoolTasks` | On a pool of OS threads, across all cores. For production. On `wasm32` it runs tasks inline, one at a time. |
| `std.tasks.Tasks.Deterministic` | As fibers with a seeded scheduler. Same order every run; for tests. |
| `std.tasks.SimClock` | Adds simulated time to `Deterministic`, so sleeps take no real time |

Under `PoolTasks`, a task keeps its thread while it waits. On a machine with 1 to 16 CPUs, about 250 tasks can wait at once, and any you fork after that queue until one finishes. [No async runtime](missing-features#no-async-runtime) covers what to do when you need more.

## all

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

`all` runs its comma-separated arms at the same time and returns their results as a tuple. If one fails, `all` cancels the others and waits for them to stop before raising that failure.

## race and race_ok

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

`race` returns the first arm to finish, even if that arm failed. It cancels the rest and waits for them to stop.

`race_ok` returns the first arm to *succeed*. An arm that fails doesn't cancel the others. If every arm fails, `race_ok` raises the first failure in source order.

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

When time runs out, `with_timeout` cancels its block, waits for it to stop and fails with `std.tasks.Timeout`.

## scope and fork

For more control, start tasks with `fork` inside a `scope` block, which doesn't end until all of them finish. Each `fork` returns a handle:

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

The handle, `Task<T, E>`, is [linear](linear-types): you must use it exactly once, by passing it to `join`, `join_ok` or `cancel`. `Task.join` gives you a `Result<T, E>`. Use `join_ok` for a task that can't fail. `Task.is_finished(t)` tells you whether `join` would return at once. Don't loop on it, because it stays `false` for a task that trapped.

`scope(max_concurrency = 4) { ... }` limits how many children run at once. The number must be written in the source; for a limit you work out at run time, use `std.tasks.for_n_bounded`. A `fork` waiting for a free slot may run a queued child itself.

## What a task may capture

A forked task runs on another thread under `PoolTasks`, so the checker limits what it can reach. It can borrow values whose type is `Shareable` (an `Atomic`, a `Mutex` or a plain number, for example). It can't take ownership of an outside local unless that local is plain bits (`worker_violation`). To get data in, pass it through a `Channel`, or call `x.share()` on a `Shared<T>` inside the `fork`. The value the task returns must be `Portable`. Any service it uses must be `shareable`.

## Cancellation

Cancellation is cooperative: a cancelled task keeps running until its next `sleep`, wait or explicit check. A long loop can check for itself:

```blood show
let token = std.tasks.scope_token()
while !token.is_cancelled() { work_a_bit() }
```

`CancelSource` lets you cancel a group of tasks from outside. Cancelling wakes `sleep`, `CancelToken.wait`, `WaitFlag.wait_cancel`, `Channel.recv` and `Channel.send` and, except on VM fibers, `wait_any`. A cancelled `recv` or `send` behaves as if the [channel](channels-sync#channel) were closed. Up to 0.0.20, channels didn't wake on cancel. Cancelling doesn't wake `Semaphore.acquire` or `Latch.wait`, so use their `_timeout` forms.

## Testing concurrent code

`std.tasks.Tasks.Deterministic` runs each task as a fiber, a lightweight task that takes turns with the others on one thread. A seeded scheduler picks the turns, so a test gets the same interleaving on every run. Add `std.tasks.SimClock` and sleeps take no real time. A failing run prints a seed you can replay.

Fibers exist only in Blood's VM. When a test provides `Deterministic` or `SimClock`, `blood test` runs it in the VM automatically and refuses `--engine native` for it. In a built program, `Deterministic` runs each `fork` to the end on the calling thread. `race` can then pick a different winner. `with_timeout` can't cut a blocked or slow body short either. Use `PoolTasks` outside tests.

The repository's [`examples/easyracer`](https://github.com/anomalyco/blood/tree/HEAD/examples/easyracer) solves all 15 [EasyRacer](https://github.com/jamesward/easyracer) structured-concurrency scenarios with these primitives and `pkg/http`.

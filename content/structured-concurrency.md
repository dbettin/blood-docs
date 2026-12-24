---
title: Structured concurrency
description: Running concurrent tasks inside a block that waits for every one of them to finish before it returns.
---

A task is work that runs alongside other work, such as two downloads at once. "Structured" means no task gets left behind, much like a school trip: the bus doesn't leave until every child is back on it.

## Running tasks

Every concurrent task belongs to a block of code, and the block waits for it before returning. Cancelling the block cancels its tasks, and failures come back to the code that started them.

Code that runs tasks needs the `std.tasks.Tasks` service. `main` or the test chooses how tasks run by providing a layer. `Tasks` has no default layer, so `main` provides one in its body and leaves `Tasks` out of its own `needs` (listing it is refused with `service_wiring`):

| Layer | Runs tasks |
|---|---|
| `std.tasks.PoolTasks` | On a pool of OS threads, across all cores. For production. On `wasm32` it runs tasks inline, one at a time. |
| `std.tasks.Tasks.Deterministic` | As fibers with a seeded scheduler. Same order every run; for tests. |
| `std.tasks.SimClock` | Adds simulated time to `Deterministic`, so sleeps take no real time |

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

`all` runs its arms concurrently and returns a tuple of their results. If one arm fails, `all` cancels the others, waits for them to stop and then raises that failure.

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

`race` returns the first arm to finish, even if that arm failed, then cancels the rest and waits for them to stop.

`race_ok` returns the first arm to *succeed*, and a failing arm doesn't cancel the others. If every arm fails, `race_ok` raises the first failure in source order.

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

The handle, `Task<T, E>`, is [linear](linear-types), so you must `join`, `join_ok` or `cancel` it. `Task.join` gives a `Result<T, E>`, and `join_ok` is for tasks that can't fail.

`scope(max_concurrency = 4) { ... }` limits how many children run at once. The number has to be written out, so for a limit worked out at run time use `std.tasks.for_n_bounded`. A `fork` waiting for a free slot may run a queued child itself.

## What a task may capture

A forked task runs on another thread under `PoolTasks`, so the checker limits what it can reach. It can borrow values that are `Shareable`, such as `Atomic`, `Mutex` and plain numbers, but it can't take ownership of an outer local that isn't plain bits (`worker_violation`). To get data in, pass it through a `Channel`, or call `x.share()` on a `Shared<T>` inside the `fork`. What the task returns must be `Portable`, and the services it uses must be `shareable`.

## Cancellation

Cancellation is cooperative. A cancelled task stops at its next `sleep`, wait or explicit check:

```blood show
let token = std.tasks.scope_token()
while !token.is_cancelled() { work_a_bit() }
```

`CancelSource` lets you cancel a group of tasks from outside. Cancelling wakes `sleep`, `CancelToken.wait`, `WaitFlag.wait_cancel`, `Channel.recv` and `Channel.send` and, except on VM fibers, `wait_any`. A cancelled `recv` or `send` answers as if the [channel](channels-sync#channel) were closed. Up to 0.0.20, channels didn't wake on cancel. Cancelling doesn't wake `Semaphore.acquire` or `Latch.wait`, so use their `_timeout` forms.

## Testing concurrent code

`std.tasks.Tasks.Deterministic` runs tasks as fibers on one thread with a seeded scheduler, so a concurrency test gives the same interleaving every run. Add `std.tasks.SimClock` and sleeps cost no real time. A failing run prints a seed you can replay.

The fibers exist only in Blood's VM. `blood test` runs a test that provides `Deterministic` or `SimClock` there on its own, and refuses `--engine native` for it. In a built program, `Deterministic` runs each `fork` to the end on the calling thread, so `race` can pick a different winner and `with_timeout` can't cut a blocked or slow body short. Use `PoolTasks` outside tests.

The repository's [`examples/easyracer`](https://github.com/anomalyco/blood/tree/HEAD/examples/easyracer) solves all 15 [EasyRacer](https://github.com/jamesward/easyracer) structured-concurrency scenarios with these primitives and `pkg/http`.

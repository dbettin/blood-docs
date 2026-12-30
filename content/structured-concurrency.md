---
title: Tasks
description: all, race and fork start tasks inside a block, and the block can't return until every one of them has finished.
---

When you start two downloads at once, each one runs as a task. Every task belongs to the block of code that started it, and the block waits for all of them, like a school bus that doesn't leave until every child is back on it. If a task fails, the failure comes back to the code that started it.

## Running tasks

A function that starts tasks lists the `std.tasks.Tasks` service in its `needs`. A service is a set of operations a function uses without choosing how they're implemented. The implementation is called a layer, and `main` or a test supplies it with `provide`:

```blood show
provide { std.tasks.PoolTasks } {
    let (users, orders) = all { fetch("users", 30)?, fetch("orders", 10)? }
}
```

`Tasks` has no default layer, so `main` provides one in its body. If `main` lists `Tasks` in its own `needs` instead, the compiler refuses it with `service_wiring`. In a program, provide `std.tasks.PoolTasks`, which runs tasks on a pool of OS threads. In a test, provide `std.tasks.Tasks.Deterministic`, which runs them in the same order every time. [Schedulers](schedulers) covers both, and what changes in the playground.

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

## all_n

When the number of calls is only known at run time, `std.tasks.all_n(n, max, f)` calls `f(i)` for every `i` in `0..n`, with at most `max` running at once. `f` returns a `Result`. You get every value in index order, or the first `.Err`, which cancels the calls still running:

```blood
pub struct NotFound { id: u64 }

pub fn load(id: u64) -> Result<str, NotFound> {
    if id == 3 { .Err(NotFound { id }) } else { .Ok("page $id") }
}

test "load pages with at most 2 at a time" {
    provide { std.tasks.Tasks.Deterministic } {
        let pages = std.tasks.all_n(3, 2) { i => load(i) }
        assert pages is .Ok(v) && v.len() == 3 && v[2] == "page 2"
        let more = std.tasks.all_n(5, 2) { i => load(i) }
        assert more is .Err(NotFound { id: 3 })
    }
}
```

`std.tasks.race_n_ok(n, max, f)` is the same for a race: it returns the first `.Ok`.

## race and race_ok

```blood
pub fn fetch(name: str, ms: i64) -> str needs { std.tasks.Tasks } fails { std.tasks.Cancelled } {
    std.tasks.sleep(std.time.millis(ms))?
    name.clone()
}

test "the faster replica wins" {
    provide { std.tasks.Tasks.Deterministic } {
        let source = race { fetch("replica", 10)?, fetch("primary", 40)? }
        assert source == "replica"
    }
}
```

`race` returns the first arm to finish, even if that arm failed. It cancels the rest and waits for them to stop. The faster arm comes first here because the playground runs arms one after another, so there the first arm always wins.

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

To give up on a call that takes too long, use [`with_timeout`](cancellation#with-timeout).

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

`Task.id(t)` returns a number for the task without joining it. Inside the task, `std.tasks.job_id()` returns a number for the job that's running. Both are unique while the program runs, so either one can key a log line or a per-task table. They aren't the same number for the same task.

```blood
test "every task has its own id" {
    provide { std.tasks.Tasks.Deterministic } {
        scope {
            let a = fork { std.tasks.job_id() }
            let b = fork { std.tasks.job_id() }
            assert std.tasks.Task.id(a) != std.tasks.Task.id(b)
            let ja = std.tasks.Task.join_ok(move a)
            let jb = std.tasks.Task.join_ok(move b)
            assert ja != jb
        }
    }
}
```

`scope(max_concurrency = 4) { ... }` limits how many children run at once. The number must be written in the source. For a limit you work out at run time, use `all_n` or [`for_n_bounded`](parallelism#running-indices-with-a-worker-limit). A `fork` waiting for a free slot may run a queued child itself.

## What a task may capture

A forked task can run on another thread, so the checker limits what it can reach. It can borrow values whose type is `Shareable`, such as an `Atomic`, a `Mutex` or a plain number. It can't take ownership of an outside local unless that local is plain bits, and the compiler refuses it with `worker_violation`. To get data in, pass it through a [`Channel`](channels-sync), or call `x.share()` on a [`Shared<T>`](shared-state#shared) inside the `fork`. The value the task returns must be `Portable`, and any service it uses must be `shareable`.

The repository's [`examples/easyracer`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/examples/easyracer) solves all 15 [EasyRacer](https://github.com/jamesward/easyracer) structured-concurrency scenarios with these primitives and `pkg/http`.

## Layers a task can use

A `fork` can't use a layer with state or cleanup steps when the `provide` that built it sits inside the fork's own `scope`. That `provide` block could end and drop the layer while the task still runs. Since 0.0.27 the compiler refuses it with `service_wiring`:

```blood refused=service_wiring
pub shareable service Ids { fn next() -> u64; }

pub layer Ids.Counter(start: u64): Ids {
    let n: std.sync.Atomic<u64> = std.sync.Atomic.new(start)
    fn next() -> u64 { n.fetch_add(1, .Relaxed) }
}

test "provide inside the scope" {
    provide { std.tasks.Tasks.Deterministic } {
        let id = scope {
            let t = provide { Ids.Counter(100) } { fork { Ids.next() } }
            std.tasks.Task.join_ok(move t)
        }
        assert id == 100
    }
}
```

Move the `provide` outside the `scope`, so the layer lives until every task is joined:

```blood
pub shareable service Ids { fn next() -> u64; }

pub layer Ids.Counter(start: u64): Ids {
    let n: std.sync.Atomic<u64> = std.sync.Atomic.new(start)
    fn next() -> u64 { n.fetch_add(1, .Relaxed) }
}

test "provide outside the scope" {
    provide { std.tasks.Tasks.Deterministic, Ids.Counter(100) } {
        let ids = scope {
            let a = fork { Ids.next() }
            let b = fork { Ids.next() }
            std.tasks.Task.join_ok(move a) + std.tasks.Task.join_ok(move b)
        }
        assert ids == 201
    }
}
```

Putting a new `scope` inside the `provide`, around the `fork`, works too. A layer that is only functions, with no `let` fields and no `defer` steps, can be provided anywhere.

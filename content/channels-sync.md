---
title: Channels and sync
description: Use a channel to hand a value from one task to another, and a mutex when several tasks change the same one.
---

A channel delivers items in the order they were sent. A mutex is like the only key to a room: one task at a time holds it, and the others wait until it's handed back.

## Channel

`std.sync.Channel<T>` passes values between tasks, first in, first out. Any number of tasks can send on one channel or receive from it. `Channel.new(cap)` makes a channel with room for `cap` items; pass `0` for no limit.

```blood
test "producer and consumer" {
    provide { std.tasks.Tasks.Deterministic } {
        let ch: std.sync.Channel<u64> = std.sync.Channel.new(4)
        let sum = scope {
            let producer = fork {
                for i in 1..=3u64 { ch.send(i) }
                std.sync.Channel.close(ch)
            }
            let total: u64 = 0
            while (try ch.recv()).ok() is .Some(v) { total += v }
            std.tasks.Task.join_ok(move producer)
            total
        }
        std.sync.Channel.release(move ch)
        assert sum == 6
    }
}
```

| Operation | Behavior |
|---|---|
| `ch.send(move item)` | Waits for room; returns `.Err(.Closed { item })` if the channel is closed |
| `ch.recv()` | Waits for an item; fails with `ChannelClosed` once closed and empty |
| `ch.recv_timeout(ns)` | `.Ok(item)`, `.Err(.Closed)` or `.Err(.Timeout)` after `ns` nanoseconds |
| `ch.try_send(move item)` | `.Ok(())`, `.Err(.Full { item })` or `.Err(.Closed { item })`, so you get the item back |
| `ch.try_recv()` | `.Ok(item)`, `.Err(.Empty)` or `.Err(.Closed)` |
| `Channel.close(ch)` | Wakes everyone waiting; the handle stays usable |
| `Channel.release(move ch)` | Frees it, for item types that can be dropped |
| `close_drain(move ch) { move item => ... }` | Frees it and hands you each remaining item, for linear items |

A channel is linear: the compiler refuses your code unless it ends every channel with `release` or `close_drain`. Close a channel before you join the tasks that read from it. If you don't, they wait forever.

Once a task's scope is cancelled, a `send` or `recv` that would have to wait acts as if the channel were closed. `recv` fails with `ChannelClosed`, and `send` hands the item back in `.Err(.Closed { item })`. The channel itself stays open. Up to 0.0.20, cancelling didn't wake a blocked task; it waited until someone closed the channel. In this test, the cancel from `with_timeout` ends the `recv`:

```blood
test "a cancelled recv stops waiting" {
    provide { std.tasks.Tasks.Deterministic } {
        let ch: std.sync.Channel<u64> = std.sync.Channel.new(1)
        let r = try {
            let n = with_timeout(std.time.millis(5)) { ch.recv()? }
            "got $n"
        } catch {
            std.tasks.Timeout { .. } => "timed out"
            _ => "other"
        }
        std.sync.Channel.release(move ch)
        assert r == "timed out"
    }
}
```

`ch.sink()` returns a send-only handle you can share with producers. When the last one is released with `Sink.release`, the channel closes.

## Several receivers

`std.sync.Channel.with_receiver` lends the receiving end to a block. Call `r.share()` once for each task that should read, and release every copy. Releasing the last copy closes the channel, so a sender waiting on a full channel stops instead of hanging:

```blood
pub fn drain(ch: std.sync.Channel<u64>) -> u64 needs { std.tasks.Tasks } {
    std.sync.Channel.with_receiver(ch) { r =>
        let total: u64 = 0
        loop {
            let n = r.recv() catch { std.sync.ChannelClosed => break }
            total += n
        }
        total
    }
}

test "a receiver reads until the channel closes" {
    provide { std.tasks.PoolTasks } {
        let ch = std.sync.Channel.new<u64>(8)
        for i in 1..4 { assert ch.try_send(i).is_ok() }
        std.sync.Channel.close(ch)
        assert drain(ch) == 6
        std.sync.Channel.release(move ch)
    }
}
```

## Mutex

`std.sync.Mutex<T>` keeps a value behind a lock. It's stored inline, with no heap allocation. `m.with { mut v => ... }` locks the mutex, runs the block and unlocks it again, even if the block fails.

```blood
test "mutex" {
    let m = Mutex.new(0u64)
    m.with { mut n => n += 5 }
    let seen = m.with { mut n => n }
    assert seen == 5
    assert Mutex.into_inner(move m) == 5
}
```

A `Mutex` is linear too. You end it with `Mutex.into_inner`, which hands back the value. If the lock is taken, `m.try_with { mut v => ... }` returns `.None` instead of waiting.

The block you pass to `with` or `try_with` can fail. The mutex is unlocked before the failure reaches the caller:

```blood
pub struct TooMuch { by: u64 }

pub fn add(m: Mutex<u64>, by: u64) -> u64 fails { TooMuch } {
    m.with { mut n =>
        if by > 10 { fail TooMuch { by } }
        n += by
        n
    }
}

test "a failing block unlocks" {
    let m = Mutex.new(0u64)
    assert (add(m, 5) ?? 0) == 5
    assert (add(m, 50) ?? 0) == 0
    assert m.try_with { mut n => n } is .Some(5)
    assert Mutex.into_inner(move m) == 5
}
```

0.0.21 removed `Mutex.with_try`, which earlier versions had for failing blocks. Use `with` or `try_with` instead.

Locking a mutex you already hold traps instead of deadlocking.

## Atomic

`std.sync.Atomic<T>` holds an integer or `bool` that threads update without a lock. Its operations are `load`, `store`, `fetch_add` and `compare_exchange`. Each one takes a memory order from `std.sync.Ordering` (`Relaxed`, `Acquire`, `Release`, `AcqRel`, `SeqCst`). A `fork` inside a scope can borrow an atomic directly. If the atomic has to outlive the scope, make it with `Shared.new_atomic`.

## Shared

`std.sync.Shared<T>` is one value that several threads own at once, with an atomic count of the owners. Each owner holds a handle and must release it, or the code doesn't compile.

```blood show
let s = std.sync.Shared.new_mutex(Vec.new<u64>())
scope {
    let t = fork {
        let mine = s.share()
        std.sync.Shared.with_mutex(mine) { mut v => v.push(1) }
        std.sync.Shared.release_mutex(move mine)
    }
    std.tasks.Task.join_ok(move t)
}
std.sync.Shared.release_mutex(move s)
```

`Shared.strong_count(s)` returns the number of handles. If yours is the only one, `Shared.try_unwrap(move s)` gives you the value; otherwise it returns your handle.

Call `x.share()` inside the `fork` to give the task its own handle. Failures in the block of `with_mutex` pass through to its caller. When the lock is taken, `try_with_mutex` returns `.None` instead of waiting.

## WaitFlag

`std.sync.WaitFlag` wakes waiting threads without using a file descriptor. You use it through `notify_all()`, `wait_timeout(ns)` and `WaitFlag.close(move f)`.

## SingleFlight

`std.sync.SingleFlight<K, V, E>` (new in 0.0.21) runs one piece of work per key at a time. If a task calls it with a key whose work is already running, the task waits and gets the same result. Ten requests for the same missing cache entry load it once, for example. The result isn't kept afterwards; the next call runs the work again.

```blood
@derive(Copy)
pub struct LoadError { code: u64 }

pub fn load_name(sf: std.sync.SingleFlight<u64, str, LoadError>, id: u64) -> Result<str, LoadError> fails { std.tasks.Cancelled } {
    sf.run_cloned(id) { .Ok("user $id") }?
}

test "single flight" {
    let sf = std.sync.SingleFlight.new<u64, str, LoadError>()
    let (a, b) = provide { std.tasks.PoolTasks } {
        scope {
            let t1 = fork { load_name(sf, 7) ?? .Err(LoadError { code: 0 }) }
            let t2 = fork { load_name(sf, 7) ?? .Err(LoadError { code: 0 }) }
            (std.tasks.Task.join_ok(move t1), std.tasks.Task.join_ok(move t2))
        }
    }
    assert a is .Ok("user 7") && b is .Ok("user 7")
    sf.release()
}
```

The work returns a `Result`. An `.Err` result goes to everyone waiting, the same as an `.Ok`. A failure is different. If the block exits with `fail` or `?`, only the caller that ran it gets the failure, and one of the waiting callers runs its own work next. If a caller's scope is cancelled, that caller fails with `std.tasks.Cancelled` and the others keep waiting.

`run_cloned` gives each caller its own clone of the result. `run_shared` skips the clone and gives each caller a `Shared<V>` or `Shared<E>` handle. A `SingleFlight` is itself a linear handle: borrow it in a `fork` or take another with `sf.share()`, and give each one back with `sf.release()`. `sf.forget(key)` lets the next call start fresh while the current work finishes. If a work block runs its own key again, call `forget` first. Otherwise the block waits on itself until its scope is cancelled. `K`, `V` and `E` must be `Portable` and `Shareable`, and `K` needs `Eq` and `Hash`.

## Other primitives

| Type | Use it for |
|---|---|
| `std.sync.Semaphore` | Limiting how many tasks do something at once: `Semaphore.new(n)`, `s.with_permit(1) { ... }`, `acquire_timeout` |
| `std.sync.Latch` | Waiting until a count reaches zero: `count_down()`, `wait()`, `wait_timeout(d)` |
| `std.sync.Barrier` | Making `n` tasks meet before any goes on: `wait()` returns `true` for the last to arrive |
| `std.sync.CachePadded<T>` | Keeping a value that threads write on its own cache line |

`Semaphore`, `Latch` and `Barrier` are stored inline with no heap allocation, and a `fork` can borrow them. If a `fork` needs a closure, such as the block of `with_permit`, put that code in a named function and call it from the `fork`:

```blood
pub fn do_work(permits: std.sync.Semaphore, done: std.sync.Latch, hits: std.sync.Atomic<u64>) {
    permits.with_permit(1) { let _ = hits.fetch_add(1, .Relaxed) }
    done.count_down()
}

test "semaphore and latch" {
    provide { std.tasks.PoolTasks } {
        let permits = std.sync.Semaphore.new(2)
        let done = std.sync.Latch.new(3)
        let hits = std.sync.Atomic.new(0u64)
        scope {
            let a = fork { do_work(permits, done, hits) }
            let b = fork { do_work(permits, done, hits) }
            let c = fork { do_work(permits, done, hits) }
            done.wait()
            std.tasks.Task.join_ok(move a)
            std.tasks.Task.join_ok(move b)
            std.tasks.Task.join_ok(move c)
        }
        assert hits.load(.SeqCst) == 3 && permits.available_permits() == 2
    }
}
```

Cancelling a scope doesn't wake `Semaphore.acquire` or `Latch.wait`, so use their `_timeout` forms in code that can be cancelled.

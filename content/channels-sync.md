---
title: Channels and sync
description: Channel, Mutex, Atomic, Shared and WaitFlag.
---

## Channel

`std.sync.Channel<T>` passes values between tasks, first in, first out, with any number of senders and receivers. `Channel.new(cap)` makes one with room for `cap` items; `0` means unbounded.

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
| `ch.send(move item)` | Waits for room |
| `ch.recv()` | Waits for an item; fails with `ChannelClosed` once closed and empty |
| `ch.try_send(move item)` | `.Ok(())`, `.Err(.Full { item })` or `.Err(.Closed { item })`, so you get the item back |
| `ch.try_recv()` | `.Ok(item)`, `.Err(.Empty)` or `.Err(.Closed)` |
| `Channel.close(ch)` | Wakes everyone waiting; the handle stays usable |
| `Channel.release(move ch)` | Frees it, for item types that can be dropped |
| `close_drain(move ch) { move item => ... }` | Frees it and hands you each remaining item, for linear items |

A channel is linear, so it must be released. Close inputs before joining the tasks that read them, or they'll wait forever. In a cancelled scope, `send` and `recv` answer "closed" instead of waiting.

`ch.sink()` gives a send-only handle you can share with producers; the last `Sink.release` closes the channel.

## Mutex

`std.sync.Mutex<T>` keeps a value behind a lock. It's stored inline, with no heap allocation. `m.with { mut v => ... }` locks, runs the block and unlocks, even if the block fails.

```blood
test "mutex" {
    let m = Mutex.new(0u64)
    m.with { mut n => n += 5 }
    let seen = m.with { mut n => n }
    assert seen == 5
    assert Mutex.into_inner(move m) == 5
}
```

Locking a mutex you already hold traps instead of deadlocking.

## Atomic

`std.sync.Atomic<T>` holds an integer or `bool` that threads update without a lock: `load`, `store`, `fetch_add` and `compare_exchange`, each with a memory order from `std.sync.Ordering` (`Relaxed`, `Acquire`, `Release`, `AcqRel`, `SeqCst`). Scoped `fork`s can borrow one directly; to let one outlive the scope, use `Shared.new_atomic`.

## Shared

`std.sync.Shared<T>` is one value with several owners across threads, counted atomically. It's linear: each holder must release its handle, so leaks don't compile.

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

Call `x.share()` inside the `fork` to give the task its own handle. `with_mutex` forwards failures from its block, and `try_with_mutex` returns `.None` instead of waiting when the lock is taken.

## WaitFlag

`std.sync.WaitFlag` signals waiting threads without a file descriptor: `notify_all()`, `wait_timeout(ns)` and `WaitFlag.close(move f)`.

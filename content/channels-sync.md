---
title: Channels
description: Channels carry values between tasks in order, and the compiler won't build code that leaves a channel unreleased.
---

A channel is a queue that several tasks can use at once. One task sends values in, another takes them out in the same order, and either one waits when the channel is full or empty. Use one to hand work to other tasks, or to collect what they produce.

## Channel

`std.sync.Channel<T>` passes values between tasks, first in, first out. Any number of tasks can send on one channel or receive from it. `Channel.new(cap)` makes a channel with room for `cap` items. Pass `0` for no limit.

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
| `ch.len()`, `ch.is_closed()` | How many items are queued, and whether it's closed |
| `ch.drain(mut out)` | Moves every queued item to the end of `out` without waiting, and returns how many |
| `Channel.close(ch)` | Wakes everyone waiting; the handle stays usable |
| `Channel.release(move ch)` | Frees it, for item types that can be dropped |
| `close_drain(move ch) { move item => ... }` | Frees it and hands you each remaining item, for linear items |
| `Channel.into_vec(move ch)` | Frees it and returns the remaining items in a `Vec` |

`Channel.unbounded<T>()` is the same as `Channel.new(0)`. A channel with no limit never makes a sender wait, so `try_send` on it only fails once it's closed:

```blood
test "collect what's left" {
    let ch = std.sync.Channel.unbounded<u64>()
    for i in 0..100u64 { assert ch.try_send(i).is_ok() }
    assert ch.len() == 100

    let first: Vec<u64> = []
    assert ch.drain(mut first) == 100 && ch.len() == 0

    assert ch.try_send(7).is_ok()
    std.sync.Channel.close(ch)
    assert ch.is_closed()
    let rest = std.sync.Channel.into_vec(move ch)
    assert rest.len() == 1 && rest[0] == 7
}
```

## Closing a channel

A channel is [linear](linear-types), like a rental car you have to return. The compiler refuses your code unless every channel ends with `release`, `close_drain` or `into_vec`.

Closing is separate from freeing. `Channel.close` tells readers that nothing more is coming, and a `recv` on a closed, empty channel fails with `ChannelClosed` instead of waiting. Close a channel before you join the tasks that read from it. If you don't, they wait forever.

`ch.sink()` returns a send-only handle for producers. It has `send` and `try_send`. Give each producer its own with `Sink.share`, and have each one call `Sink.release` when it's done. When the last sink is released, the channel closes and the reader's loop ends. `Sink.close(s)` closes the channel at once, for every producer.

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

A `Receiver` can only take items out. It has `recv`, `try_recv`, `recv_timeout`, `len` and `is_closed`, which work as they do on the channel. Each item goes to exactly one receiver. Blood has no broadcast channel that gives every reader a copy.

## Cancelled waits

Once a task's scope is cancelled, a `send` or `recv` that would have to wait acts as if the channel were closed. `recv` fails with `ChannelClosed`, and `send` hands the item back in `.Err(.Closed { item })`. The channel itself stays open. In this test, the cancel from `with_timeout` ends the `recv`:

```blood local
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

[Cancellation](cancellation#what-a-cancel-wakes) lists what else a cancel wakes.

## Channels in the playground

The playground runs tasks one after another. A `fork` runs to its end before the code after it starts. A producer that sends more items than the channel has room for then waits for a reader that hasn't started, and the program never ends. This test sends 10 values through a channel with room for 4:

```blood local
test "ten values through room for four" {
    provide { std.tasks.Tasks.Deterministic } {
        let ch: std.sync.Channel<u64> = std.sync.Channel.new(4)
        let sum = scope {
            let producer = fork {
                for i in 1..=10u64 { ch.send(i) }
                std.sync.Channel.close(ch)
            }
            let total: u64 = 0
            while (try ch.recv()).ok() is .Some(v) { total += v }
            std.tasks.Task.join_ok(move producer)
            total
        }
        std.sync.Channel.release(move ch)
        assert sum == 55
    }
}
```

`blood test` passes it in a few milliseconds, because there the producer and the reader take turns. In the playground it stops after 5 seconds, at the fifth `send`. With `Channel.new(16)` it passes in both, because the producer never has to wait. A program that provides `PoolTasks` runs it correctly too. A built program that provides `Deterministic` hangs the same way the playground does.

This isn't a channel bug. Blood's own guide says it too: "On WebAssembly, tasks run in turn. A `Channel.recv` that needs a later task never returns." [Schedulers](schedulers#in-the-playground) lists the other differences.

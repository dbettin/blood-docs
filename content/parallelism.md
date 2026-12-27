---
title: Parallelism
description: par_map runs a function over a list on every core and returns the results in order.
---

## par_map

Use `std.tasks.par_map` when the work is CPU-bound and the input is a list. It cuts the list into one run per pool thread, counting the calling thread as one of them, and hands back one result per item, in the original order:

```blood
pub fn popcount(b: u8) -> u64 {
    let v = b.to_u64()
    let c: u64 = 0
    for bit in 0..8u64 {
        if (v >> bit) % 2 == 1 { c += 1 }
    }
    c
}

pub fn total_set_bits(bytes: [u8]) -> u64 needs { std.tasks.Tasks } {
    let counts = std.tasks.par_map(bytes, popcount)
    let sum: u64 = 0
    for c in counts { sum += c }
    sum
}

test "par_map keeps order" {
    let bytes: Vec<u8> = b"AB\xff"
    let n = provide { std.tasks.PoolTasks } { total_set_bits(bytes) }
    assert n == 2 + 2 + 8
}
```

## par_for and chunks

| Function | Does |
|---|---|
| `par_map(items, f)` | One result per item, in order |
| `par_for(items, f)` | Runs `f` on every item, even if cancelled |
| `par_map_dynamic(items, chunk_len, f)` | Like `par_map` with work stealing, for uneven work |
| `par_for_chunks_mut(mut items, chunk_len, f)` | Gives each worker a disjoint mutable slice |

```blood
test "atomic counter with par_for" {
    provide { std.tasks.PoolTasks } {
        let hits = std.sync.Atomic.new(0u64)
        let xs: Vec<u64> = [1, 2, 3, 4, 5, 6, 7, 8]
        std.tasks.par_for(xs) { x => let _ = hits.fetch_add(x, .Relaxed) }
        assert hits.load(.SeqCst) == 36
    }
}

test "edit disjoint chunks in parallel" {
    provide { std.tasks.PoolTasks } {
        let xs: Vec<u64> = [1, 2, 3, 4, 5, 6]
        std.tasks.par_for_chunks_mut(mut xs, 2) { i, mut chunk =>
            for x in mut chunk { x *= 10 }
        }
        assert xs[5] == 60
    }
}
```

`par_for_chunks_mut` lets many threads write to one array without locks, because the checker knows the chunks don't overlap. A `chunk_len` of 0 traps.

These functions take `[T]`. In 0.0.24, a value typed `view Vec<T>`, such as a parameter declared that way, needs `.view_of()` first: `std.tasks.par_map(xs.view_of(), f)`.

## What workers can reach

A worker can only use `shareable` services and thread-safe state such as `Atomic` and `Mutex`. When a worker waits on a channel, a lock or most `std.sys` I/O, it gives up its slot so other work can run. Keep most `std.os` calls and C calls out of hot parallel loops, because they hold on to the slot.

## Pool size

`std.tasks.Tasks.width()` is the pool's parallelism, and `BLOOD_THREADS` sets it for a run. In parallel code, pad atomics that different threads write with `@align(128)` or `std.sync.CachePadded<T>` to avoid false sharing.

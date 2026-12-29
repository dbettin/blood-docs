---
title: Parallelism
description: par_map runs a function over a list on every core and returns the results in order.
---

## par_map

Use `std.tasks.par_map` when the work is CPU-bound and the input is a list. It cuts the list into one run for each thread in the task pool, the worker threads you get by providing `std.tasks.PoolTasks`. The calling thread counts as one of them. You get back one result per item, in the original order:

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

`par_for_chunks_mut` lets many threads write to one array without locks. Each worker gets its own chunk, and the checker can prove the chunks don't overlap. A `chunk_len` of 0 traps.

These functions take `[T]`. In 0.0.26, a value typed `view Vec<T>`, such as a parameter declared that way, needs `.view_of()` first: `std.tasks.par_map(xs.view_of(), f)`.

## Running indices with a worker limit

When the work is a count rather than a list, or you want fewer workers than the pool has, pass `n` and a limit. `std.tasks.for_n_bounded(n, max, f)` calls `f(i)` for every `i` in `0..n` on at most `max` workers and returns the results in index order. `std.tasks.for_n_unordered(n, max, f)` does the same for an `f` that returns nothing. It stops starting new indices once the enclosing scope is cancelled, and it returns after the calls already running finish.

```blood
test "results in index order" {
    provide { std.tasks.PoolTasks } {
        let squares = std.tasks.for_n_bounded(10, 4) { i => i * i }
        assert squares[9] == 81
    }
}

test "side effects only" {
    provide { std.tasks.PoolTasks } {
        let total = std.sync.Atomic.new(0u64)
        std.tasks.for_n_unordered(100, 8) { i => let _ = total.fetch_add(i, .Relaxed) }
        assert total.load(.SeqCst) == 4950
    }
}
```

The limit must be at least 1; both functions declare `requires max_concurrency > 0`. Each worker takes the next free index when it finishes one, so uneven work balances itself.

## What workers can reach

A worker can use only `shareable` services and thread-safe state like `Atomic` and `Mutex`. To call C from a worker, declare the C functions in a [`shareable extern service`](ffi#calling-c-from-worker-threads); an `extern service` without `shareable` is refused there. When it waits on a channel, a lock or most `std.sys` I/O, the worker gives up its slot in the pool so other work can run. Most `std.os` calls and C calls hold on to the slot instead, so keep them out of hot parallel loops.

## Pool size

`std.tasks.Tasks.width()` returns how many threads the pool runs work on. To change that for one run, set `BLOOD_THREADS`.

One call never uses more than 64 workers, however wide the pool is. `for_n_bounded` and `for_n_unordered` lower a larger limit to 64, and the four `par_` functions above stop at 64 too.

Each `PoolTasks` worker thread gets an 8 MiB stack. A thread waiting in a join or at the end of a `scope` may run one of its own queued jobs instead of sleeping, so a job can also run on the calling thread. Give that thread a stack at least as large as a job needs. This matters for threads you create outside Blood, such as a C thread that calls an [exported function](ffi#exporting-blood-to-c) which then forks.

When different threads write atomics that share a cache line, they slow each other down. This is called false sharing. Pad those atomics with `@align(128)` or `std.sync.CachePadded<T>`.

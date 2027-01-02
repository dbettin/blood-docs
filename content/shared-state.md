---
title: Shared state
description: When several tasks need the same value, put it behind a Mutex, an Atomic or a Shared handle, and the checker lets tasks reach it.
---

A task can only reach outside values that are safe to use from several threads at once. Blood calls those types `Shareable`. A plain number is one, and so are the types on this page.

A `Mutex` is like the only key to a room: one task at a time holds it, and the others wait until it's handed back.

| Type | Use it for |
|---|---|
| [`Mutex<T>`](#mutex) | Any value several tasks change |
| [`Atomic<T>`](#atomic) | A counter or flag, changed without a lock |
| [`Shared<T>`](#shared) | One value that several tasks own and that outlives the scope |
| [`SingleFlight`](#singleflight) | Running one load per key while other callers wait for its result |
| [`WaitFlag`](#waitflag) | Waking waiting threads |
| [`Semaphore`, `Latch`, `Barrier`](#semaphore-latch-and-barrier) | Limiting, counting down and meeting up |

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

A `Mutex` is [linear](linear-types): you end it with `Mutex.into_inner`, which hands back the value. If the lock is taken, `m.try_with { mut v => ... }` returns `.None` instead of waiting.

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

Locking a mutex you already hold traps instead of deadlocking. A trap stops the program with an error, like a failed `assert`.

`m.is_held_by_current_task()` returns `true` inside a `with` block on `m`, which is the case that would trap. `m.is_locked()` returns whether any task holds it right now.

A failure inside `with` never harms the mutex. A trap can, when C code called into Blood through an [exported function](ffi#exporting-blood-to-c) and the trap unwinds back to C from inside `with`.

The value may be half changed by then, so Blood marks the mutex poisoned. `m.is_poisoned()` returns `true` from then on, and any later attempt to lock it traps.

## Atomic

`std.sync.Atomic<T>` holds an integer or `bool` that threads update without a lock.

- Its operations are `load`, `store`, `swap`, `fetch_add`, `fetch_sub`, `fetch_and`, `fetch_or` and `compare_exchange`.
- Each one takes a memory order from `std.sync.Ordering`: `Relaxed`, `Acquire`, `Release`, `AcqRel` or `SeqCst`.

A `fork` inside a scope can borrow an atomic directly. If the atomic has to outlive the scope, make it with `Shared.new_atomic`. [Parallelism](parallelism#par-for-and-chunks) has an example.

`compare_exchange(expected, new, ok_order, fail_order)` stores `new` only if the atomic still holds `expected`. It returns the value it found and whether the store happened, so a loop can retry with the newer value:

```blood
test "compare_exchange" {
    let a = std.sync.Atomic.new(5u64)
    let (old, stored) = a.compare_exchange(5, 9, .AcqRel, .Acquire)
    assert old == 5 && stored
    let (now, stored_again) = a.compare_exchange(5, 1, .AcqRel, .Acquire)
    assert now == 9 && !stored_again
    assert a.swap(3, .SeqCst) == 9
    assert std.sync.Atomic.into_inner(move a) == 3
}
```

`std.sync.fence(order)` orders memory without touching an atomic, for code that pairs `Relaxed` operations with one barrier.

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

Call `x.share()` inside the `fork` to give the task its own handle. `Shared.strong_count(s)` returns the number of handles.

If yours is the only one, `Shared.try_unwrap(move s)` gives you the value. Otherwise it returns your handle.

A handle made with `new_mutex` or `new_atomic` uses the matching forms:

| Made with | Unwrap | Release |
|---|---|---|
| `new_mutex` | `try_unwrap_mutex` | `release_mutex` |
| `new_atomic` | `try_unwrap_atomic` | `release_atomic` |

When the value inside is linear, release the last handle with `Shared.release_with(move s) { move v => ... }`, or `release_mutex_with`. The block gets the value to free.

Failures in the block of `with_mutex` pass through to its caller. When the lock is taken, `try_with_mutex` returns `.None` instead of waiting.

## SingleFlight

`std.sync.SingleFlight<K, V, E>` (new in 0.0.21) runs one piece of work per key at a time. If a task calls it with a key whose work is already running, the task waits and gets the same result. Ten requests for the same missing cache entry load it once, for example.

The result isn't kept afterwards; the next call runs the work again.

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

The work returns a `Result`. What the callers get depends on how the work ends:

- An `.Err` result goes to everyone waiting, the same as an `.Ok`.
- If the block exits with `fail` or `?`, only the caller that ran it gets the failure. One of the waiting callers runs its own work next.
- If a caller's scope is cancelled, that caller fails with `std.tasks.Cancelled`. The others keep waiting.

`run_cloned` gives each caller its own clone of the result. `run_shared` skips the clone and gives each caller a `Shared<V>` or `Shared<E>` handle.

A `SingleFlight` is itself a linear handle. Borrow it in a `fork` or take another with `sf.share()`, and give each one back with `sf.release()`.

`sf.forget(key)` lets the next call start fresh while the current work finishes.

> [!WARNING]
> If a work block runs its own key again, call `forget` first. Otherwise the block waits on itself until its scope is cancelled.

`K`, `V` and `E` must be `Portable` and `Shareable`. `K` also needs `Eq` and `Hash`.

## WaitFlag

`std.sync.WaitFlag` wakes waiting threads without using a file descriptor.

| Call | What it does |
|---|---|
| `notify_all()` | Sets the flag and wakes everyone waiting. |
| `wait_timeout(ns)` | Waits up to `ns` nanoseconds. Returns `false` if the flag wasn't set. |
| `wait_cancel(timeout)` | Like `wait_timeout`, but it also returns `false` when the task's scope is cancelled. Pass `.None` to wait with no time limit. |
| `f.is_set()` | Checks the flag without waiting. |
| `WaitFlag.close(move f)` | Frees the flag. |

## Semaphore, Latch and Barrier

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

Cancelling a scope doesn't wake `Semaphore.acquire` or `Latch.wait`, so use their `_timeout` forms in code that can be cancelled. `Barrier.wait` has no timeout form.

Each type has a few more calls. The `try_` forms and the ones that only read never wait:

| Type | Calls |
|---|---|
| `Semaphore` | `acquire(n)` and `release(n)` take and return permits by hand. `try_acquire(n)`, `try_acquire_one()` and `try_with_permit(n) { ... }` give up at once when there aren't enough. |
| `Latch` | `count_down_by(n)` lowers the count by more than one. `count()` reads it. `try_wait()` returns whether it has reached zero. `arrive_and_wait()` counts down and then waits. |
| `Barrier` | `parties()` returns the number of tasks it waits for. |

```blood
test "calls that don't wait" {
    let s = std.sync.Semaphore.new(2)
    assert s.try_acquire(2)
    assert !s.try_acquire_one()
    assert s.try_with_permit(1) { 5u64 } is .None
    s.release(2)
    assert s.try_with_permit(1) { 5u64 } is .Some(5)

    let l = std.sync.Latch.new(3)
    l.count_down_by(2)
    assert l.count() == 1 && !l.try_wait()
    l.count_down()
    assert l.try_wait()
}
```

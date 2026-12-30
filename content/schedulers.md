---
title: Schedulers
description: The scheduler decides where tasks run. Programs use a pool of OS threads, tests use fibers in a fixed order, and the playground runs tasks one after another.
---

Code that starts tasks lists the `std.tasks.Tasks` service in its `needs` and leaves the scheduler to its caller. A scheduler is a layer, an implementation of that service, and `main` or a test picks one with `provide`. The same function then runs on every core in a program and in the same order on every run in a test.

<figure class="ov ov-three" aria-label="Two tasks under each scheduler: at the same time on the pool, taking turns on fibers, and one after the other in the playground">
<div><b>PoolTasks</b><div class="lane" style="--w:70%">task a</div><div class="lane" style="--w:55%">task b</div><p>On OS threads, at the same time</p></div>
<div><b>Deterministic, blood test</b><div class="lane" style="--w:40%">task a</div><div class="lane" style="--a:20%;--w:50%">task b</div><p>On fibers that take turns, in an order set by a seed</p></div>
<div><b>The playground</b><div class="lane" style="--w:45%">task a</div><div class="lane" style="--a:45%;--w:45%">task b</div><p>Each fork runs to its end before the next starts</p></div>
</figure>

| Layer | Use it in | Runs tasks |
|---|---|---|
| `std.tasks.PoolTasks` | Programs | On a pool of OS threads, across all cores |
| `std.tasks.Tasks.Deterministic` | Tests | As fibers in a seeded order under `blood test`. Anywhere else, each `fork` runs to its end on the calling thread. |
| `std.tasks.SimClock` | Tests | Like `Deterministic`, with simulated time, so sleeps take no real time |

## PoolTasks

`PoolTasks` runs each `fork` as a job on a pool of OS threads. The pool runs work on one thread per CPU the process may use, and `std.tasks.Tasks.width()` returns that number. Set `BLOOD_THREADS` to change it for one run.

A task that waits on a channel, a lock, a socket or a `join` hands its CPU slot to another thread so the pool keeps working. The waiting task still keeps its own thread. There's a limit on those threads, roughly `max(256, 16 × CPUs)` minus 2, up to 4,096. With 1 to 16 CPUs that's 254, and `main` uses one. `Tasks.carrier_limit()` returns the limit. Tasks you fork after that queue until a thread is free. [Async](async) covers what that means for servers.

Since 0.0.27, the pool on Linux and macOS also lends a temporary extra slot when queued work is stuck behind a job it can't see waiting. One case is a job blocked in a C call or most `std.os` calls. The other is a job that has kept a CPU busy for a long time. That makes `width()` a target for sizing work, not a hard ceiling on how many jobs run at once. Setting `BLOOD_THREADS` turns off the loans for busy CPU jobs and keeps the ones for blocked calls. Under memory pressure on Linux, the pool stops lending for busy CPU jobs. Windows doesn't lend at all, and the loans have a cap, so don't count on them to keep queued work moving.

Each pool thread gets an 8 MiB stack. A thread waiting in a `join` or at the end of a `scope` may run one of its own queued jobs instead of sleeping, so a job can also run on the calling thread. Give that thread a stack at least as large as a job needs. This matters for threads you create outside Blood, such as a C thread that calls an [exported function](ffi#exporting-blood-to-c) which then forks.

If a package lists its [capabilities](capabilities) in `caps`, it needs `.Scheduler` there to provide `PoolTasks`. On WebAssembly, which has no threads here, `PoolTasks` runs each task on the calling thread and `width()` is 1.

## Testing concurrent code

`std.tasks.Tasks.Deterministic` runs each task as a fiber, a lightweight task that takes turns with the others on one thread. A seeded scheduler picks the turns, so a test gets the same interleaving on every run. If the timing of one run breaks a test, every run breaks it the same way. Add `std.tasks.SimClock` and sleeps take no real time. A failing run prints a seed you can replay.

Fibers exist only in Blood's VM. When a test provides `Deterministic` or `SimClock`, `blood test` runs it in the VM and refuses `--engine native` for it. A test that provides `PoolTasks` runs natively. [Simulation](simulation) goes further, with simulated files, network and clock.

A few functions in `std.tasks` talk to the fibers directly. In a built program they do nothing, or run the work straight away:

| Function | Under `blood test`'s fibers | In a built program |
|---|---|---|
| `fiber_now()` | The fibers' simulated clock, in nanoseconds | Returns 0 |
| `fiber_sleep(ns)` | Parks the fiber on the simulated clock | Returns at once |
| `fiber_yield()` | Gives the other fibers a turn | Returns at once |
| `fiber_seed(seed)` | Picks the interleaving that follows | Does nothing |
| `fiber_spawn(job)`, `fiber_join(id)` | Starts a bare fiber and waits for it, outside any scope | Runs `job` to the end and returns 0 |

A bare fiber belongs to no scope, so nothing cancels it or hands its failures back. Use `scope` and `fork` for real work, and keep these for tests and test tools. Since 0.0.28, `verify.simulate` calls `fiber_seed` with each trial's seed, so a failing [model-checking](model-checking) trial replays the same interleaving from its seed.

```blood
test "a sleep takes no real time" {
    provide { std.tasks.Tasks.Deterministic } {
        let before = std.tasks.fiber_now()
        std.tasks.sleep(std.time.millis(20)) ?? ()
        let after = std.tasks.fiber_now()
        assert after == 0 || after - before >= 20_000_000
    }
}
```

Under `blood test` the clock moves 20 ms and the test passes at once. In a built program `fiber_now()` stays at 0.

## Deterministic outside blood test

In a built program, `Deterministic` doesn't use fibers. Each `fork` runs to its end on the calling thread before the code after it starts, and `width()` is 1. Tests that pass under `blood test` can then behave differently:

- `race` returns the first arm, because it finishes before the others start.
- `with_timeout` can't stop a slow body, because the timer starts after the body has finished.
- A `recv` that waits for a later task never returns, even inside `with_timeout`.
- A `send` into a full channel never returns if the reader starts after it.
- `SimClock` stays at zero.

Use `PoolTasks` outside tests.

## In the playground

The playground and the Run buttons build your program to WebAssembly and run it with a 5-second limit. Tests run there as a program, and everything in the list above applies. The playground also can't provide `PoolTasks`, because its programs get no `.Scheduler` capability. On these pages, an example that needs `blood test` or real threads says *run locally* instead of *run*.

A channel that's too small is the easiest way to hit this. A test that sends 10 values through `Channel.new(4)` passes under `blood test` but stops after 5 seconds in the playground. [Channels](channels-sync#channels-in-the-playground) has the program. `recv_timeout` and `WaitFlag.wait_cancel` can't block there either; with nothing ready they return at once.

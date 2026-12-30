---
title: Concurrency overview
description: In Blood no task outlives the code that started it, and a failure in a task comes back to its caller like any other error.
---

A task is a block of code that runs at the same time as the code that started it. In Blood every task belongs to the block that started it, and that block doesn't end until all of its tasks have finished. This rule is called **structured concurrency**. In many languages a task can outlive the function that started it, and if it fails after that, nobody sees the error.

<figure class="ov ov-pair" aria-label="A loose task outlives its function. In Blood the block waits for both tasks.">
<div><b>Loose tasks</b><div class="lane fn" style="--w:46%">function</div><div class="lane" style="--a:8%;--w:30%">task</div><div class="lane lost" style="--a:16%;--w:80%">still running</div></div>
<div><b>In Blood</b><div class="lane fn" style="--w:92%">block</div><div class="lane" style="--a:8%;--w:30%">task</div><div class="lane" style="--a:16%;--w:70%">task</div></div>
</figure>

Once a block returns, none of its tasks still holds memory or a connection. A task's failure comes back to the code that started it, the same way an error from an ordinary call does. Cancelling a block cancels every task inside it.

## How the pieces fit

Code that starts tasks doesn't decide how they run. It lists the `std.tasks.Tasks` service in its `needs` clause, and `main` or a test picks a scheduler with `provide`:

<figure class="ov ov-stack" aria-label="Your code calls the Tasks service, a scheduler layer implements it, and the layer runs tasks on threads or fibers">
<ol><li class="top"><code>all { ... }  race { ... }  scope { fork { ... } }</code><span>Your code starts tasks and waits for them</span></li><li><code>needs { std.tasks.Tasks }</code><span>The functions that start tasks name the service, not a scheduler</span></li><li><code>provide { std.tasks.PoolTasks } { ... }</code><span><code>main</code> picks the scheduler. A test usually picks <code>Tasks.Deterministic</code>.</span></li><li class="base"><code>OS threads</code><span>Where the tasks run. Under <code>blood test</code> they run as fibers instead.</span></li></ol>
</figure>

The same function runs on every core in a program and in a fixed, repeatable order in a test. [Schedulers](schedulers) compares the choices.

## all, race and with_timeout

<figure class="ov ov-three" aria-label="How all, race and with_timeout end">
<div><b>all</b><div class="lane" style="--w:90%">users</div><div class="lane" style="--w:34%">orders</div><p>Waits for both and returns both results</p></div>
<div><b>race</b><div class="lane win" style="--w:52%">replica</div><div class="lane cut" style="--w:52%">primary</div><p>Returns the first to finish and cancels the other</p></div>
<div><b>with_timeout</b><div class="lane cut" style="--w:60%">slow call</div><div class="lane mark" style="--w:60%">time's up</div><p>Cancels the work when time runs out</p></div>
</figure>

```blood
pub fn fetch(name: str, ms: i64) -> str needs { std.tasks.Tasks } fails { std.tasks.Cancelled } {
    std.tasks.sleep(std.time.millis(ms))?
    name.clone()
}

test "two at once, then the faster of two" {
    provide { std.tasks.Tasks.Deterministic } {
        let (users, orders) = all { fetch("users", 30)?, fetch("orders", 10)? }
        assert users == "users" && orders == "orders"
        let first = race { fetch("replica", 10)?, fetch("primary", 40)? }
        assert first == "replica"
    }
}
```

When you don't know how many tasks you'll need, open a `scope` block and `fork` each task into it. [Tasks](structured-concurrency) has all of these with examples.

## Which to use

| To | Use |
|---|---|
| Wait for a few things at once | [`all`](structured-concurrency#all) |
| Run `n` calls with at most `m` at a time | [`all_n`](structured-concurrency#all-n) |
| Take whichever finishes first | [`race` or `race_ok`](structured-concurrency#race-and-race-ok) |
| Start tasks in a loop | [`scope` and `fork`](structured-concurrency#scope-and-fork) |
| Give up after a while | [`with_timeout`](cancellation#with-timeout) |
| Stop a group of tasks from outside | [`CancelSource`](cancellation#stopping-tasks-from-outside) |
| Hand values from one task to another | [`Channel`](channels-sync#channel) |
| Let several tasks change one value | [`Mutex`](shared-state#mutex) or [`Atomic`](shared-state#atomic) |
| Load something once for many callers | [`SingleFlight`](shared-state#singleflight) |
| Limit how many tasks do something at once | [`Semaphore`](shared-state#semaphore-latch-and-barrier) |
| Work through a long list on every core | [`par_map`](parallelism#par-map) |
| Wait on several channels, timers or sockets | [`wait_any`](async#waiting-on-several-things) |

## What Blood doesn't have yet

Blood 0.0.26 has no `async` or `await`. A task that waits keeps a whole OS thread, and about 250 tasks can wait at once. For a server that's usually enough, because `http.serve` handles thousands of connections on one thread. [Async](async) has the numbers, what to use instead, and the community forks that add an async runtime.

| Missing | Use today |
|---|---|
| `async` and `await` | Ordinary functions on `PoolTasks`. Any function can wait. |
| Tasks that wait without holding a thread | `http.serve`, an `http.WorkerPool`, or `std.sys.Poll` for raw sockets |
| A `select` over channels | `std.sync.wait_any`, which is lower level |
| Broadcast and watch channels | One channel per reader, or a `Mutex` and a `WaitFlag` |
| A task that outlives its block | Nothing. Structured concurrency rules it out on purpose. |

## Pages in this section

<div class="ov-cards">

| Page | Read it to |
|---|---|
| [Tasks](structured-concurrency) | Run tasks together and wait for them |
| [Cancellation](cancellation) | Stop tasks and put time limits on them |
| [Channels](channels-sync) | Pass values from one task to another |
| [Shared state](shared-state) | Let several tasks read and change one value |
| [Parallelism](parallelism) | Split CPU work across cores |
| [Schedulers](schedulers) | Pick where tasks run, in programs, tests and the playground |
| [Async](async) | See why a waiting task holds a thread, and what to do about it |

</div>

---
title: Concurrency overview
description: Blood uses structured concurrency. Every task belongs to a block, and the block doesn't end until its tasks have finished.
---

Blood's concurrency rests on one rule: a task can't outlive the block that started it. A task is code that runs at the same time as the code that started it.

You start tasks inside a `scope` block, and the scope doesn't end until every task in it has finished. This rule is called **structured concurrency**. It's the same idea as a function call, where the caller waits for the callee to return, applied to code that runs at the same time.

<figure class="ov ov-pair" aria-label="A loose task outlives its function. In Blood the block waits for both tasks.">
<div><b>Loose tasks</b><div class="lane fn" style="--w:46%">function</div><div class="lane" style="--a:8%;--w:30%">task</div><div class="lane lost" style="--a:16%;--w:80%">still running</div></div>
<div><b>In Blood</b><div class="lane fn" style="--w:92%">block</div><div class="lane" style="--a:8%;--w:30%">task</div><div class="lane" style="--a:16%;--w:70%">task</div></div>
</figure>

## Why tasks are scoped

In Go, a `go` statement starts a goroutine that keeps running after the function that started it returns. Tokio's `spawn` in Rust works the same way.

Nothing waits for that task. If it fails, nobody sees the error unless someone wrote code to pass it back. If it still holds a connection or a buffer, you can't tell from the code when that gets freed.

Blood doesn't have a way to start a task like that. Every task sits inside a block you can see in the source, so reading a function tells you that every task it started has finished by the time it returns. Blood's other rules depend on that:

- A task can borrow the locals of the function that started it, because they're still alive until the scope ends.
- An error in a task reaches its caller the same way an ordinary error does.
- Cancelling a scope reaches every task in it, because the scope knows all of them.

## Scopes and forks

`fork` starts a task inside the nearest `scope` and returns a handle to it. The handle is [linear](linear-types): the compiler refuses the code unless you use it exactly once, by joining the task or cancelling it. You can't forget a task you started.

```blood
test "a scope waits for its forks" {
    provide { std.tasks.Tasks.Deterministic } {
        let base = 20u64
        let total = scope {
            let a = fork { base + 1 }
            let b = fork { base * 2 }
            std.tasks.Task.join_ok(move a) + std.tasks.Task.join_ok(move b)
        }
        assert total == 61
    }
}
```

Both tasks read `base` from the function. That's safe because `scope` doesn't end until they have finished.

`all` and `race` are short forms of a scope:

- `all` waits for every arm and returns all their results.
- `race` returns the first arm to finish and cancels the rest.

## Failures go to the caller

When a task fails, the failure goes to the code that joins it. `Task.join` returns it as a `.Err`.

`all` cancels the other arms, waits for them to stop and raises the failure, the same way a failed ordinary call would. The caller's `fails` clause lists it like any other error. [Tasks](structured-concurrency) has the details.

## Cancellation follows the scopes

Scopes nest inside one another, so cancelling one cancels every task inside it, including tasks in scopes nested further in. `race` and `with_timeout` use this to stop the work that lost.

Cancellation is cooperative: a task stops the next time it sleeps, waits on a channel or checks for itself. A scope still waits for each cancelled task to stop, so it ends with nothing left running. [Cancellation](cancellation) covers timeouts and stopping tasks from outside.

<figure class="ov ov-three" aria-label="How all, race and with_timeout end">
<div><b>all</b><div class="lane" style="--w:90%">users</div><div class="lane" style="--w:34%">orders</div><p>Waits for both and returns both results</p></div>
<div><b>race</b><div class="lane win" style="--w:52%">replica</div><div class="lane cut" style="--w:52%">primary</div><p>Returns the first to finish and cancels the other</p></div>
<div><b>with_timeout</b><div class="lane cut" style="--w:60%">slow call</div><div class="lane mark" style="--w:60%">time's up</div><p>Cancels the work when time runs out</p></div>
</figure>

## Channels connect tasks in a scope

A task can't take ownership of a value from outside, and it can't change a local it borrowed. To hand data from one task to another while both are running, send it through a [`Channel`](channels-sync). A channel is linear too, so the compiler makes you release every one.

> [!WARNING]
> Close a channel before you join the tasks that read from it, or they wait forever and the scope never ends.

To let several tasks change one value, put it in a [`Mutex` or an `Atomic`](shared-state).

## Picking a scheduler

Code that starts tasks doesn't decide how they run. It lists the `std.tasks.Tasks` service in its `needs` clause, and `main` or a test picks a scheduler with `provide`:

<figure class="ov ov-stack" aria-label="Your code calls the Tasks service, a scheduler layer implements it, and the layer runs tasks on threads or fibers">
<ol><li class="top"><code>all { ... }  race { ... }  scope { fork { ... } }</code><span>Your code starts tasks and waits for them</span></li><li><code>needs { std.tasks.Tasks }</code><span>The functions that start tasks name the service, not a scheduler</span></li><li><code>provide { std.tasks.PoolTasks } { ... }</code><span><code>main</code> picks the scheduler. A test usually picks <code>Tasks.Deterministic</code>.</span></li><li class="base"><code>OS threads</code><span>Where the tasks run. Under <code>blood test</code> they run as fibers instead.</span></li></ol>
</figure>

The same function runs on every core in a program and in a fixed, repeatable order in a test. [Schedulers](schedulers) compares the choices.

## Which to use

| To | Use |
|---|---|
| Wait for a few things at once | [`all`](structured-concurrency#all) |
| Run `n` calls with at most `m` at a time | [`all_n`](structured-concurrency#all-n) |
| Take whichever finishes first | [`race` or `race_ok`](structured-concurrency#race-and-race-ok) |
| Start tasks in a loop | [`scope` and `fork`](structured-concurrency#scope-and-fork) |
| Give up after a while | [`with_timeout`](cancellation#with-timeout) |
| Stop a group of tasks from outside | [`CancelSource`](cancellation#stopping-tasks-from-outside) |
| Finish cleanup after a cancel | [`defer`](cancellation#cleanup-after-a-cancel) |
| Hand values from one task to another | [`Channel`](channels-sync#channel) |
| Let several tasks change one value | [`Mutex`](shared-state#mutex) or [`Atomic`](shared-state#atomic) |
| Load something once for many callers | [`SingleFlight`](shared-state#singleflight) |
| Limit how many tasks do something at once | [`Semaphore`](shared-state#semaphore-latch-and-barrier) |
| Work through a long list on every core | [`par_map`](parallelism#par-map) |
| Start a fixed number of workers | [`parallel_for` or `run_workers`](parallelism#one-call-per-worker) |
| Wait on several channels, timers or sockets | [`wait_any`](async#waiting-on-several-things) |

## What Blood doesn't have yet

Blood 0.0.28 has no `async` or `await`. A task that waits keeps a whole OS thread, and about 250 tasks can wait at once.

For a server that's usually enough, because `http.serve` handles thousands of connections on one thread. [Async](async) has the numbers, what to use instead, and the community forks that add an async runtime.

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
| [Schedulers](schedulers) | Pick where tasks run, in programs, tests and the Lab |
| [Async](async) | See why a waiting task holds a thread, and what to do about it |

</div>

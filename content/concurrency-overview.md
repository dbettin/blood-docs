---
title: Concurrency overview
description: Blood runs tasks inside a block of code, and the block doesn't end until every task in it has.
---

This is called **structured concurrency**. In many languages a task can outlive the function that started it, and if it fails later the error is easy to miss. In Blood you can only start one inside a block that waits for it.

<figure class="ov ov-pair" aria-label="A loose task outlives its function. In Blood the block waits for both tasks.">
<div><b>Loose tasks</b><div class="lane fn" style="--w:46%">function</div><div class="lane" style="--a:8%;--w:30%">task</div><div class="lane lost" style="--a:16%;--w:80%">still running</div></div>
<div><b>In Blood</b><div class="lane fn" style="--w:92%">block</div><div class="lane" style="--a:8%;--w:30%">task</div><div class="lane" style="--a:16%;--w:70%">task</div></div>
</figure>

Once a block returns, none of its tasks is still holding memory or a connection. A task's failure comes back to the code that started it, like the failure of an ordinary call. Cancelling a block cancels every task inside it, and each one stops at its next sleep or wait.

## all, race and with_timeout

<figure class="ov ov-three" aria-label="How all, race and with_timeout end">
<div><b>all</b><div class="lane" style="--w:90%">users</div><div class="lane" style="--w:34%">orders</div><p>Waits for both and returns both results</p></div>
<div><b>race</b><div class="lane cut" style="--w:34%">primary</div><div class="lane win" style="--w:34%">replica</div><p>Returns the first to finish and cancels the other</p></div>
<div><b>with_timeout</b><div class="lane cut" style="--w:52%">slow call</div><div class="lane mark" style="--w:52%">time's up</div><p>Cancels the work when time runs out</p></div>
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
        let first = race { fetch("primary", 40)?, fetch("replica", 10)? }
        assert first == "replica"
    }
}
```

If you don't know how many tasks you'll need, open a `scope` and `fork` them into it. The scope waits for all of them.

## Choosing a scheduler

A function that runs tasks says `needs { std.tasks.Tasks }`, and its caller provides the scheduler. In `main` that's a pool of threads. The test above uses `Tasks.Deterministic`, which runs tasks in the same order every time. If a timing bug fails the test once, it fails it on every run.

## Which to use

| To | Use |
|---|---|
| Wait for a few things at once | [`all`](structured-concurrency#all) |
| Take whichever finishes first | [`race` or `race_ok`](structured-concurrency#race-and-race-ok) |
| Give up after a while | [`with_timeout`](structured-concurrency#with-timeout) |
| Start tasks in a loop | [`scope` and `fork`](structured-concurrency#scope-and-fork) |
| Work through a long list on every core | [`par_map`](parallelism#par-map) |
| Hand values from one task to another | [`Channel`](channels-sync#channel) |
| Let several tasks change one value | [`Mutex`](channels-sync#mutex) |

## Pages in this section

<div class="ov-cards">

| Page | Read it to |
|---|---|
| [Structured concurrency](structured-concurrency) | Run, race, time out and cancel tasks |
| [Parallelism](parallelism) | Split CPU work across cores |
| [Channels and sync](channels-sync) | Pass values between tasks, or share one safely |

</div>

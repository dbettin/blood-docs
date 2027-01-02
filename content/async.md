---
title: Async and waiting tasks
description: Blood has no async runtime. A task that waits keeps its OS thread, and about 250 tasks can wait at once.
---

You can't write `async fn` in Blood 0.0.30: the compiler rejects it as a syntax error. There's no `await` either, and nothing like Go's goroutines.

A task that waits for a timer, a lock or another server blocks. It keeps a whole OS thread until the wait ends.

In return, no function has to be marked `async`. Any function can wait, and you call it the same way from a task or from `main`.

## About 250 tasks can wait at once

`PoolTasks` has a limited number of threads for tasks. With 1 to 16 CPUs it's 254, and `main` uses one of them. [Schedulers](schedulers#pooltasks) has the formula for bigger machines.

<figure class="ov ov-pair" aria-label="Of 1,000 forked tasks that all wait on one channel, 253 start and 747 queue">
<div><b>Started</b><div class="lane" style="--w:25%">253</div><p>Each holds a thread while it waits</p></div>
<div><b>Queued</b><div class="lane fn" style="--w:75%">747</div><p>Waiting for one of the 253 to finish</p></div>
</figure>

In a test on a 4-CPU machine with Blood 0.0.28, 1,000 tasks were forked that all waited on one channel, and only 253 of them started. The rest queue until one of those finishes. If the 253 are waiting for something a queued task was going to send, the program hangs.

[Issue #1881](https://github.com/anomalyco/blood/issues/1881) is the open request to fix this.

## What to use instead

| Workload | Use |
|---|---|
| An HTTP server | [`http.serve`](http), which looks after up to 10,000 connections on one thread |
| HTTP routes that are slow | A server built on `http.Exchange` that hands those routes to an `http.WorkerPool` |
| Many sockets that aren't HTTP | [`std.sys.Poll`](files-processes#sockets), which watches them all from one thread |
| Waiting on several channels, timers or sockets | [`std.sync.wait_any`](#waiting-on-several-things) |
| CPU work | [`par_map`](parallelism), whose workers compute instead of waiting |
| A few hundred waits at a time | Ordinary tasks on `PoolTasks` |

`http.serve` runs your handlers on its one thread. In a test, one handler that slept for three seconds held up every other request until it finished. `http.serve` has no way to move a slow route elsewhere.

A server built on `http.Exchange` can send that route to an `http.WorkerPool`. Blood's [LLM gateway example](https://github.com/anomalyco/blood/tree/v{{VERSION}}/examples/llm-gateway) works this way, and its test keeps 1,024 streams open with four workers.

## Waiting on several things

`std.sync.wait_any` waits until the first of several sources is ready and returns its index, or `.None` at a deadline. It's the nearest thing Blood has to Go's `select`, but it's low level.

The sources live in a [`std.sync.IoSlot`](std-sync#std-sync-IoSlot). A slot can hold:

- channel receivers
- timers
- inboxes that other threads can signal
- file descriptors

The slot and each channel source are linear, so you remove and close them yourself on every path out. `wait_any` needs `std.sys.Poll`. On WebAssembly it can't block, so it returns `.None` when nothing is ready.

## What's missing

| Feature | In Blood 0.0.28 |
|---|---|
| `async` and `await` | Not in the language |
| Tasks that wait without holding a thread | Not yet. Requested in [#1881](https://github.com/anomalyco/blood/issues/1881) and [#6506](https://github.com/anomalyco/blood/issues/6506), which is waiting on a decision. |
| A `select` over channels | Only the lower-level `wait_any` |
| Broadcast and watch channels | Not in `std`. Each item on a channel goes to one reader. |
| Cancelling `Semaphore.acquire`, `Latch.wait` and `Barrier.wait` | Not possible. Use the `_timeout` forms, which `Barrier` doesn't have. |

The Blood team hasn't announced an async runtime. On December 27 they removed stackless-continuation code from the compiler that nothing used ([#8419](https://github.com/anomalyco/blood/pull/8419)).

[Issue #12204](https://github.com/anomalyco/blood/issues/12204), opened December 29, asked them to look at a community fork's compiler-generated coroutines instead. Nobody on the team answered it. On December 31 Blood's triage bot closed it as not planned, under the project's rule for issues filed in bulk, and asked for a fresh comment with a reproduction if it still applies.

## Community forks

Three forks of Blood run waiting tasks without holding a thread each. None of them is part of Blood.

<figure class="ov ov-three" aria-label="Three community forks that let waiting tasks give up their thread">
<div><b><a href="https://github.com/NathanFlurry/myaku">Myaku</a></b><p>By Nathan Flurry, on Blood 0.0.19, Linux x86-64 only. Runs each task on a small stack of its own and spreads them over all cores. Your code doesn't change.</p><p>Research preview. Experimental and not maintained.</p></div>
<div><b><a href="https://github.com/donvargax/blood/tree/suspend">donvargax/blood</a></b><p>The <code>suspend</code> branch, on Blood 0.0.28, Linux x86-64. The compiler turns functions that wait into state machines. Issue #12204 is based on it.</p><p>Active. Not merged upstream.</p></div>
<div><b><a href="https://github.com/s4wave/blood">s4wave/blood</a></b><p>Follows upstream's <code>dev</code> branch and adds changes for programs made of many small tasks. A comment on #1881 says it fixes the limit.</p><p>Active. Not merged upstream.</p></div>
</figure>

Myaku's README measures its runtime against Blood on the same code:

| Measure | Blood | Myaku |
|---|---|---|
| Requests a second, web server with 10,000 clients | 5,000 | 185,000 (37 times as many) |
| Memory for one waiting task | 47 KB | 5.5 KB (about 8 times less) |
| Tasks waiting at once | 254 | 500,000 |

These are the fork's own numbers on its own benchmark. Myaku won't follow Blood past 0.0.19.

---
title: std/tasks
description: Tasks, pools, par_map, race, timeouts and cancellation.
---

`std/tasks` has 108 public items in blood 0.0.26. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="std-rt-SlicePin"><a class="ref-name" href="#std-rt-SlicePin">std.rt.SlicePin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L2934" target="_blank" rel="noopener" title="std.rt.SlicePin on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub struct std.rt.SlicePin<T> { slice: [T] }
```

A mutable slice pool tasks reach by the pin's address ([`std.rt.slice_pin_addr`](std-tasks.html#std-rt-slice_pin_addr)), each through
a part of it no other task holds, as `par_for_chunks_mut` hands out its chunks. Its owner keeps
the pin and the slice's storage alive, and reaches the slice only by that address, until every
task given it has ended.

<div class="ref-item" id="std-tasks-Cancelled"><a class="ref-name" href="#std-tasks-Cancelled">std.tasks.Cancelled</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L10" target="_blank" rel="noopener" title="std.tasks.Cancelled on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub struct std.tasks.Cancelled
```

<div class="ref-item" id="std-tasks-CancelSource"><a class="ref-name" href="#std-tasks-CancelSource">std.tasks.CancelSource</a><a class="ref-of" href="#of-std-tasks-CancelSource">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1633" target="_blank" rel="noopener" title="std.tasks.CancelSource on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub struct std.tasks.CancelSource
```

Standalone, cross-scope cancellation source backed by a refcounted, heap-pinned `CancelHub`.

Unlike `ScopeFrame`, a `CancelSource` is not tied to one lexical `scope { ... }`: it is
`Portable + Shareable` (through its sealed [`std.rt.AtomicCell`](std-sys.html#std-rt-AtomicCell)), non-`Copy`, and non-discard
(linear), with no parent hub so it may safely outlive any scope that created it. Call
`CancelSource.share` to mint an independent owning handle for another task, thread, channel,
or scope, and spend every handle with `CancelSource.close`; closing one handle does not cancel
the source while another remains live, and the backing heap cell is freed when the final handle
closes (`1 -> 0`).

Borrow a `CancelToken` from a live handle with `CancelSource.token` (`from { s }`), which
ties the token statically to `s` so it cannot outlive `s` or survive `s.close()`.

Heap layout (aligned to `max(16, align_of<CancelHub>())`):
`{ refs: u64, cancel_cell: u64, [pad], hub: CancelHub }` (same single-field slot layout as
`CancelHubSlot`, matching `std.rt.cell_store_at` in both native code and the BIR VM).

<div class="ref-members" id="of-std-tasks-CancelSource">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-tasks-CancelSource-cancel" data-of="std.tasks.CancelSource"><a class="ref-name" href="#std-tasks-CancelSource-cancel">std.tasks.CancelSource.cancel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1681" target="_blank" rel="noopener" title="std.tasks.CancelSource.cancel on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.tasks.CancelSource.cancel(s: CancelSource)
```

Marks `s` cancelled (`SCOPE_CANCELLED`) and wakes every waiter registered on its hub or any
child scope nested beneath its token. Idempotent and safe to call concurrently from any thread
or fiber without requiring `Tasks` or `.Scheduler`.

<div class="ref-item" id="std-tasks-CancelSource-close" data-of="std.tasks.CancelSource"><a class="ref-name" href="#std-tasks-CancelSource-close">std.tasks.CancelSource.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1695" target="_blank" rel="noopener" title="std.tasks.CancelSource.close on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.tasks.CancelSource.close(move s: CancelSource)
```

Consumes `s`, decrementing its atomic reference count without cancelling the source. When the
final handle closes (`1 -> 0`), traps if any hub lock, waiter, or child scope is still attached
and otherwise marks the root hub retired and frees the backing heap cell.

<div class="ref-item" id="std-tasks-CancelSource-is_cancelled" data-of="std.tasks.CancelSource"><a class="ref-name" href="#std-tasks-CancelSource-is_cancelled">std.tasks.CancelSource.is_cancelled</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1688" target="_blank" rel="noopener" title="std.tasks.CancelSource.is_cancelled on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.tasks.CancelSource.is_cancelled(s: CancelSource) -> bool
```

Returns `true` once `s` has been cancelled (via `CancelSource.cancel` or `CancelToken.cancel`
on a borrowed token). Lock-free atomic `Acquire` load; does not require `Tasks`.

<div class="ref-item" id="std-tasks-CancelSource-new" data-of="std.tasks.CancelSource"><a class="ref-name" href="#std-tasks-CancelSource-new">std.tasks.CancelSource.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1638" target="_blank" rel="noopener" title="std.tasks.CancelSource.new on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.tasks.CancelSource.new() -> CancelSource
```

Allocates a new, uncancelled standalone `CancelSource` with reference count `1`.

<div class="ref-item" id="std-tasks-CancelSource-share" data-of="std.tasks.CancelSource"><a class="ref-name" href="#std-tasks-CancelSource-share">std.tasks.CancelSource.share</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1661" target="_blank" rel="noopener" title="std.tasks.CancelSource.share on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.tasks.CancelSource.share(s: CancelSource) -> CancelSource
```

Returns another owning handle to the same `CancelSource` by incrementing its atomic reference
count. Every cloned handle must be closed with `CancelSource.close`.

<div class="ref-item" id="std-tasks-CancelSource-token" data-of="std.tasks.CancelSource"><a class="ref-name" href="#std-tasks-CancelSource-token">std.tasks.CancelSource.token</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1674" target="_blank" rel="noopener" title="std.tasks.CancelSource.token on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.tasks.CancelSource.token(s: CancelSource) -> CancelToken from { s }
```

Borrows a `CancelToken` tied statically to `s` (`from { s }`).

The compiler refuses returning the token past `s` or calling `CancelSource.close` while the
token (or any copy of it) is still live. To hand cancellation across an independent scope or
task, transfer `CancelSource.share` across a `Channel` (or call `s.share()` / borrow `s`
directly inside `fork { ... }`) and borrow its token there.

</div>

<div class="ref-item" id="std-tasks-CancelToken"><a class="ref-name" href="#std-tasks-CancelToken">std.tasks.CancelToken</a><a class="ref-of" href="#of-std-tasks-CancelToken">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L24" target="_blank" rel="noopener" title="std.tasks.CancelToken on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub struct std.tasks.CancelToken
```

A scope's cancellation flag, plus the parent flag it inherits. Its addresses are sealed, so a
token comes only from `Tasks`, `ScopeFrame.token`, or `CancelSource.token` and no caller can point one at arbitrary
memory: cancelling is one atomic store of `1`, through `Tasks`. Strictly scope-bound: its
address names the enclosing `ScopeFrame`'s inline `cancel_cell` (zero heap allocation).

<div class="ref-members" id="of-std-tasks-CancelToken">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-tasks-CancelToken-cancel" data-of="std.tasks.CancelToken"><a class="ref-name" href="#std-tasks-CancelToken-cancel">std.tasks.CancelToken.cancel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L25" target="_blank" rel="noopener" title="std.tasks.CancelToken.cancel on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.tasks.CancelToken.cancel(tok: CancelToken) needs { Tasks }
```

<div class="ref-item" id="std-tasks-CancelToken-is_cancelled" data-of="std.tasks.CancelToken"><a class="ref-name" href="#std-tasks-CancelToken-is_cancelled">std.tasks.CancelToken.is_cancelled</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L26" target="_blank" rel="noopener" title="std.tasks.CancelToken.is_cancelled on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.tasks.CancelToken.is_cancelled(tok: CancelToken) -> bool needs { Tasks }
```

<div class="ref-item" id="std-tasks-CancelToken-wait" data-of="std.tasks.CancelToken"><a class="ref-name" href="#std-tasks-CancelToken-wait">std.tasks.CancelToken.wait</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1538" target="_blank" rel="noopener" title="std.tasks.CancelToken.wait on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.tasks.CancelToken.wait(tok: CancelToken) needs { Tasks }
```

Parks without spinning until `tok` (or an enclosing parent scope) is cancelled. Zero heap allocation.

<div class="ref-item" id="std-tasks-CancelToken-wait_timeout" data-of="std.tasks.CancelToken"><a class="ref-name" href="#std-tasks-CancelToken-wait_timeout">std.tasks.CancelToken.wait_timeout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1555" target="_blank" rel="noopener" title="std.tasks.CancelToken.wait_timeout on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.tasks.CancelToken.wait_timeout(tok: CancelToken, timeout_ns: u64) -> bool needs { Tasks }
```

Parks up to `timeout_ns` nanoseconds waiting for `tok` to be cancelled, returning `true` if
cancelled or `false` on timeout (`0` FDs; `0 B` heap natively; under VM fibers parks on a local
wait word raced against a virtual-clock timer fiber so cancellation wakes promptly).

</div>

<div class="ref-item" id="std-tasks-CancelWaitNode"><a class="ref-name" href="#std-tasks-CancelWaitNode">std.tasks.CancelWaitNode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L104" target="_blank" rel="noopener" title="std.tasks.CancelWaitNode on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub struct std.tasks.CancelWaitNode
```

Stack-intrusive wait registration node (`0 B` heap) linked onto `CancelHub.waiters` while a
fiber or OS thread blocks in `CancelToken.wait*`.

<div class="ref-item" id="std-tasks-NoError"><a class="ref-name" href="#std-tasks-NoError">std.tasks.NoError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L9" target="_blank" rel="noopener" title="std.tasks.NoError on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub struct std.tasks.NoError
```

Sealed error marker for tasks that cannot fail (`Copy`). Zero-variant enums are
currently rejected (`compiler/resolve/items.blood`), so a private unit field prevents
construction outside `std.tasks`; `std.tasks` never constructs a value.

<div class="ref-item" id="std-tasks-ScopeFrame"><a class="ref-name" href="#std-tasks-ScopeFrame">std.tasks.ScopeFrame</a><a class="ref-of" href="#of-std-tasks-ScopeFrame">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L252" target="_blank" rel="noopener" title="std.tasks.ScopeFrame on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub struct std.tasks.ScopeFrame { max_concurrency: std.Option<u64>, .. }
```

<div class="ref-members" id="of-std-tasks-ScopeFrame">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-tasks-ScopeFrame-token" data-of="std.tasks.ScopeFrame"><a class="ref-name" href="#std-tasks-ScopeFrame-token">std.tasks.ScopeFrame.token</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L278" target="_blank" rel="noopener" title="std.tasks.ScopeFrame.token on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.tasks.ScopeFrame.token(f: ScopeFrame) -> CancelToken
```

</div>

<div class="ref-item" id="std-tasks-Task"><a class="ref-name" href="#std-tasks-Task">std.tasks.Task</a><a class="ref-of" href="#of-std-tasks-Task">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L341" target="_blank" rel="noopener" title="std.tasks.Task on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub linear struct std.tasks.Task<T, E>
```

<div class="ref-members" id="of-std-tasks-Task">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-tasks-Task-cancel" data-of="std.tasks.Task"><a class="ref-name" href="#std-tasks-Task-cancel">std.tasks.Task.cancel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L492" target="_blank" rel="noopener" title="std.tasks.Task.cancel on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.tasks.Task.cancel<T, E>(move t: Task<T, E>) needs { Tasks }
```

Cancels the task's entire enclosing scope (there is no per-task cancellation) and returns
without joining. It sets the scope's cancel flag and fires its cancel hub (and any linked child
scopes), waking this task and sibling tasks or fibers parked on cancellation-aware waits such as
`sleep` (which fails with `Cancelled`) or a blocking `Channel` `recv`/`send` (which answers
as if closed while leaving the channel open, outside a native `defer`; see
[`std.rt.park_cancel`](std-tasks.html#std-rt-park_cancel)). A job that has already finished normally has its payload dropped here
(an interrupted box is freed without a payload); one still running drops its payload and frees
its box when it ends, and the scope's exit waits for it.
Dropping the outcome needs `T` and `E` to be `Discard` (the implicit bound of an unmarked `fn`
parameter): a task whose `T` is linear is consumed only by `Task.join` / `Task.join_ok`.

<div class="ref-item" id="std-tasks-Task-id" data-of="std.tasks.Task"><a class="ref-name" href="#std-tasks-Task-id">std.tasks.Task.id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L397" target="_blank" rel="noopener" title="std.tasks.Task.id on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.tasks.Task.id<T: ?Discard, E>(t: Task<T, E>) -> u64
```

Returns `t`'s identifier without blocking or consuming `t`.

Under native `PoolTasks` and [`std.rt.OffPoolTasks`](std-tasks.html#std-rt-OffPoolTasks), each fork gets a distinct, non-zero,
never-recycled 62-bit id (unique across concurrent, sequential, and nested scopes, and separate
from the body's lazily minted `job_id`). Under `Tasks.Deterministic`, each fork gets its VM
fiber id, or a 1-based per-scope sequence number when run inline natively. Custom `Tasks`
layers return the low 62 bits of the id their `fork` assigns.

<div class="ref-item" id="std-tasks-Task-is_finished" data-of="std.tasks.Task"><a class="ref-name" href="#std-tasks-Task-is_finished">std.tasks.Task.is_finished</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L407" target="_blank" rel="noopener" title="std.tasks.Task.is_finished on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.tasks.Task.is_finished<T: ?Discard, E>(t: Task<T, E>) -> bool
```

Non-blocking `Acquire` check for whether `t` has published its outcome (an already-computed
inline outcome, or an outcome box marked `TASK_BOX_DONE` or `TASK_BOX_INTERRUPTED` without
a trap stamp). Returns `false` while `t` is queued or running, for unboxed raw `Tasks.fork`
handles that are scheduler-tagged or carry a non-zero id under the VM, and if `t` trapped
before publishing or was stamped with `std.rt.TASK_BOX_TRAPPED_MARK` by a trap in an
exported scope; do not spin on `is_finished` alone to wait for completion. `Task.join`,
`Task.join_ok`, or `Task.cancel` is still required to consume `t` and free its outcome
box; once this returns `true`, `Task.join` does not wait for `t`'s body.

<div class="ref-item" id="std-tasks-Task-join" data-of="std.tasks.Task"><a class="ref-name" href="#std-tasks-Task-join">std.tasks.Task.join</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L466" target="_blank" rel="noopener" title="std.tasks.Task.join on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.tasks.Task.join<T: ?Discard, E>(move t: Task<T, E>) -> std.Result<T, E> needs { Tasks }
```

Waits for the task and returns its outcome. Native `PoolTasks`/`std.rt.OffPoolTasks` handles carry
their spawning scheduler tag in `task_id` and always wait on that scheduler even if the caller
moved the handle under a different `Tasks` layer. The one consumer of a `Task` whose `T` is
linear (`T: ?Discard`): the value moves from the outcome box to the caller exactly once, and the
handle itself is `linear`, so a task nobody joins is refused where its handle goes out of scope.
`fork { .. }` accepts linear results. Because Blood has no `Drop` trait,
recoverable `@export` traps unwind past `defer` (`_longjmp`) and abandon linear handles (e.g.
`std.os.Fd`) uniformly without running user close functions, while still freeing the task box
cell and tracking node and dropping owned buffer fields.

<div class="ref-item" id="std-tasks-Task-join_ok" data-of="std.tasks.Task"><a class="ref-name" href="#std-tasks-Task-join_ok">std.tasks.Task.join_ok</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L479" target="_blank" rel="noopener" title="std.tasks.Task.join_ok on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.tasks.Task.join_ok<T: ?Discard>(move t: Task<T, NoError>) -> T needs { Tasks }
```

Waits for an infallible task and returns its value directly. Traps defensively if the outcome
is `Err` (`NoError` is sealed with a private field and never constructed in `std.tasks`, and no
`Task` constructor or infallible `fork` writes `Err`).

</div>

<div class="ref-item" id="std-tasks-TaskCell"><a class="ref-name" href="#std-tasks-TaskCell">std.tasks.TaskCell</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L283" target="_blank" rel="noopener" title="std.tasks.TaskCell on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub struct std.tasks.TaskCell
```

Sealed outcome-box handle: only `std.tasks` constructs a `TaskCell`, so no caller outside
`std.tasks` can forge a raw heap address into `Tasks.join`.

<div class="ref-item" id="std-tasks-Timeout"><a class="ref-name" href="#std-tasks-Timeout">std.tasks.Timeout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L19" target="_blank" rel="noopener" title="std.tasks.Timeout on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub struct std.tasks.Timeout
```

Raised by `with_timeout(d) { ... }` when `d <= 0` (immediately, without running the body) or
when `d` elapses before the body finishes. `with_timeout` races the body against
`CancelToken.wait_timeout` through `Tasks.fork` (matching `race` and `race_ok`), so for `d > 0`
deadline cancellation requires a concurrent `Tasks` layer (`Tasks.Deterministic` under the BIR
VM's cooperative fibers, or `PoolTasks` natively). Under native
`Tasks.Deterministic` (where `Tasks.fork` runs inline) or when a pool falls back to inline
execution under exhaustion, a blocking or long-running body cannot be preempted by the timer
task.


## Enums

<div class="ref-item" id="std-rt-ScopeExit"><a class="ref-name" href="#std-rt-ScopeExit">std.rt.ScopeExit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L245" target="_blank" rel="noopener" title="std.rt.ScopeExit on GitHub">std/tasks.blood ↗</a></div>

```blood sig
enum std.rt.ScopeExit { Cancel, Drain }
```

- `Drain`: A parallel dispatch joins without cancelling at submission's end. Its subtree still inherits caller cancellation and can be woken on a trap.


## Services

<div class="ref-item" id="std-tasks-Tasks"><a class="ref-name" href="#std-tasks-Tasks">std.tasks.Tasks</a><a class="ref-of" href="#of-std-tasks-Tasks">12 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L526" target="_blank" rel="noopener" title="std.tasks.Tasks on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub service std.tasks.Tasks
```

Each op runs on its calling thread. The std layers save and restore its token, so a worker
may forward `Tasks` and nest `par_map` / `par_for` / `fork`; a layer that keeps state one
thread owns is refused by the `CallbackShareable` crossing check at the call that wires it.
A wrapping layer can override `width`, `carrier_limit`, `cancel` and `is_cancelled`; use
`needs { Tasks }` and `..` to delegate the raw scope, fork, join and yield operations.
Writing those operations requires std/compiler trust or a local FFI layer that needs `std.Unsafe`.

<div class="ref-members" id="of-std-tasks-Tasks">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-tasks-Tasks-cancel" data-of="std.tasks.Tasks"><a class="ref-name" href="#std-tasks-Tasks-cancel">std.tasks.Tasks.cancel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L539" target="_blank" rel="noopener" title="std.tasks.Tasks.cancel on GitHub">std/tasks.blood ↗</a></div>

```blood sig
fn std.tasks.Tasks.cancel(token: CancelToken)
```

<div class="ref-item" id="std-tasks-Tasks-carrier_limit" data-of="std.tasks.Tasks"><a class="ref-name" href="#std-tasks-Tasks-carrier_limit">std.tasks.Tasks.carrier_limit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L566" target="_blank" rel="noopener" title="std.tasks.Tasks.carrier_limit on GitHub">std/tasks.blood ↗</a></div>

```blood sig
fn std.tasks.Tasks.carrier_limit() -> u64
```

Maximum number of jobs that can hold a carrier thread at once, including blocked jobs
and the caller. Busy threads count toward this ceiling.

Native `PoolTasks` uses the CPU count and host or container thread limits
(`RLIMIT_NPROC` and Linux `pids.max`). With ample headroom, expect `254` slots on
1 to 16 CPUs and `510` on 32 CPUs, up to `std.rt.POOL_MAX_SLOTS` (4096).
The first call initializes the pool without starting carriers. Dead slots and spawn
failures can lower the ceiling. `BLOOD_THREADS` and CPU quotas only affect `Tasks.width`.
Wasm and pools unable to start a carrier return `1`. `Tasks.Deterministic` and VM
fibers return `64`; native [`std.rt.OffPoolTasks`](std-tasks.html#std-rt-OffPoolTasks) returns `std.rt.blocking_width`.

For blocking work, choose a modest `scope(max_concurrency = N)` or fixed worker count.
Each carrier reserves an 8 MiB stack. Leave slots for the caller and long-lived tasks.
Channels, `Mutex`, and most `std.sys` waits lend their token. Most `std.os` and C calls
keep it. For many concurrent sockets, prefer `std.sys.Poll`.

<div class="ref-item" id="std-tasks-Tasks-fork" data-of="std.tasks.Tasks"><a class="ref-name" href="#std-tasks-Tasks-fork">std.tasks.Tasks.fork</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L532" target="_blank" rel="noopener" title="std.tasks.Tasks.fork on GitHub">std/tasks.blood ↗</a></div>

```blood sig
fn std.tasks.Tasks.fork(frame: ScopeFrame, job: () -> ()) -> Task<(), NoError> from {}
```

<div class="ref-item" id="std-tasks-Tasks-is_cancelled" data-of="std.tasks.Tasks"><a class="ref-name" href="#std-tasks-Tasks-is_cancelled">std.tasks.Tasks.is_cancelled</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L540" target="_blank" rel="noopener" title="std.tasks.Tasks.is_cancelled on GitHub">std/tasks.blood ↗</a></div>

```blood sig
fn std.tasks.Tasks.is_cancelled(token: CancelToken) -> bool
```

<div class="ref-item" id="std-tasks-Tasks-join" data-of="std.tasks.Tasks"><a class="ref-name" href="#std-tasks-Tasks-join">std.tasks.Tasks.join</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L537" target="_blank" rel="noopener" title="std.tasks.Tasks.join on GitHub">std/tasks.blood ↗</a></div>

```blood sig
fn std.tasks.Tasks.join(task_id: u64, cell: TaskCell)
```

Waits for the task `task_id` names; `cell` is its sealed outcome box handle (empty for a raw
task). `Task.join` intercepts scheduler-tagged native handles before calling this op and
routes them via their scope's `live` address; direct native callers inside `std.tasks` must
pass a scheduler-tagged scope `live` address rather than a unique `Task.id`.

<div class="ref-item" id="std-tasks-Tasks-join_raw" data-of="std.tasks.Tasks"><a class="ref-name" href="#std-tasks-Tasks-join_raw">std.tasks.Tasks.join_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L538" target="_blank" rel="noopener" title="std.tasks.Tasks.join_raw on GitHub">std/tasks.blood ↗</a></div>

```blood sig
fn std.tasks.Tasks.join_raw(move task: Task<(), NoError>)
```

<div class="ref-item" id="std-tasks-Tasks-scope_context" data-of="std.tasks.Tasks"><a class="ref-name" href="#std-tasks-Tasks-scope_context">std.tasks.Tasks.scope_context</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L531" target="_blank" rel="noopener" title="std.tasks.Tasks.scope_context on GitHub">std/tasks.blood ↗</a></div>

```blood sig
fn std.tasks.Tasks.scope_context(next: std.Option<CancelToken>) -> CancelToken from {}
```

Compiler-only save/restore around lexical scopes and task bodies. None reads.

<div class="ref-item" id="std-tasks-Tasks-scope_enter" data-of="std.tasks.Tasks"><a class="ref-name" href="#std-tasks-Tasks-scope_enter">std.tasks.Tasks.scope_enter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L527" target="_blank" rel="noopener" title="std.tasks.Tasks.scope_enter on GitHub">std/tasks.blood ↗</a></div>

```blood sig
fn std.tasks.Tasks.scope_enter(parent: CancelToken, max_concurrency: std.Option<u64>) -> ScopeFrame from {}
```

<div class="ref-item" id="std-tasks-Tasks-scope_exit" data-of="std.tasks.Tasks"><a class="ref-name" href="#std-tasks-Tasks-scope_exit">std.tasks.Tasks.scope_exit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L528" target="_blank" rel="noopener" title="std.tasks.Tasks.scope_exit on GitHub">std/tasks.blood ↗</a></div>

```blood sig
fn std.tasks.Tasks.scope_exit(frame: ScopeFrame)
```

<div class="ref-item" id="std-tasks-Tasks-token" data-of="std.tasks.Tasks"><a class="ref-name" href="#std-tasks-Tasks-token">std.tasks.Tasks.token</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L529" target="_blank" rel="noopener" title="std.tasks.Tasks.token on GitHub">std/tasks.blood ↗</a></div>

```blood sig
fn std.tasks.Tasks.token(frame: ScopeFrame) -> CancelToken from frame
```

<div class="ref-item" id="std-tasks-Tasks-width" data-of="std.tasks.Tasks"><a class="ref-name" href="#std-tasks-Tasks-width">std.tasks.Tasks.width</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L550" target="_blank" rel="noopener" title="std.tasks.Tasks.width on GitHub">std/tasks.blood ↗</a></div>

```blood sig
fn std.tasks.Tasks.width() -> u64
```

How many tasks may run Blood code at once. Use this to size CPU-bound work.
Native `PoolTasks` defaults to the available CPU count; `BLOOD_THREADS` (a decimal in
`1..=std.rt.POOL_MAX_SLOTS`, 4096) sets it directly, clamped by `Tasks.carrier_limit`
(and thread creation failures). `0`, invalid, and `> std.rt.POOL_MAX_SLOTS` values are
ignored and fall back to the CPU count. When `BLOOD_THREADS` is unset or ignored, Linux
CPU quotas can also reduce it. A parked task lends its token to another worker while a
carrier slot is available. `Tasks.Deterministic`, VM fibers and Wasm return `1`. Native
[`std.rt.OffPoolTasks`](std-tasks.html#std-rt-OffPoolTasks) returns `std.rt.blocking_width`.

<div class="ref-item" id="std-tasks-Tasks-yield_now" data-of="std.tasks.Tasks"><a class="ref-name" href="#std-tasks-Tasks-yield_now">std.tasks.Tasks.yield_now</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L541" target="_blank" rel="noopener" title="std.tasks.Tasks.yield_now on GitHub">std/tasks.blood ↗</a></div>

```blood sig
fn std.tasks.Tasks.yield_now(frame: ScopeFrame) -> u64
```

</div>


## Layers

<div class="ref-item" id="std-rt-OffPoolTasks"><a class="ref-name" href="#std-rt-OffPoolTasks">std.rt.OffPoolTasks</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L2344" target="_blank" rel="noopener" title="std.rt.OffPoolTasks on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub layer std.rt.OffPoolTasks: Tasks
```

Internal off-pool blocking OS-thread scheduler layer (sealed to `std`/`compiler` via `std.rt.*`,
retained for non-stealing joins across stack-held OS locks such as comptime lockfiles and
internal off-pool tests; public callers use `PoolTasks`): native forks run on cached OS threads outside `PoolTasks`
(`std.rt.blocking_fork`, even when `cpu_count() == 1`), with zero threads spawned until first
use and zero 64 KiB Chase-Lev rings. Waits park on `park_u32` (`std.rt.blocking_wait`).

A job is not promised a thread of its own. `fork`:
- queues it and wakes a worker when an idle one is free for it;
- below the pool's cap, queues it and starts a worker when a unit of the shared OS-thread budget
  is free;
- below the cap with no unit free, runs it on the producer before returning when no blocking
  worker exists or the producer itself runs a blocking job (a worker, or a job run inline);
  any other producer queues it behind the busy workers, owed a worker once a unit frees;
- at the cap (the queue not full), queues it behind the busy workers, from any producer, nested
  forks included;
- with the queue full (`std.rt.BLOCKING_QUEUE_CAP`), runs it on the producer before returning;
- when the worker started for it fails to start, leaves it queued if idle workers are free for
  every queued job (or a worker already took it), and otherwise takes it back unrun and runs it
  on the producer before returning (a job is never dropped, nor run twice).
A join, a scope exit or a fork waiting for a `max_concurrency` slot runs one of its own queued
children on the waiting thread once the pool is starved: more jobs queued than idle workers,
with every worker the budget allows busy or after a failed start.

So a job must not depend on its producer returning from `fork`: below the cap with no idle
worker and no unit free, when no blocking worker exists or the producer runs a blocking job
itself; with the queue full; or when its worker fails to start and it is taken back unrun (no
worker took it and idle workers are not free for every queued job), it runs on the producer
before `fork` returns. And under a finite thread budget (a single worker at a budget of 2 or a cap of
1, say), a busy worker must not wait on a channel or other outside signal for another queued job
nobody joins while the producer waits on that worker instead of joining: no thread is left to
run the queued job, and only a join, a scope exit or a fork waiting for a `max_concurrency` slot
runs it on the waiting thread.
Under the BIR VM's cooperative fibers it runs as `Tasks.Deterministic`.

<div class="ref-item" id="std-tasks-PoolTasks"><a class="ref-name" href="#std-tasks-PoolTasks">std.tasks.PoolTasks</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L2043" target="_blank" rel="noopener" title="std.tasks.PoolTasks on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub layer std.tasks.PoolTasks: Tasks
```

Real threads: every fork a job on the process's work-stealing pool (`std.rt.pool_fork`), every
join and scope exit running its own scope's jobs (`std.rt.pool_wait`), with `width()`
runnable tokens sized from the CPUs the process may run on. The calling thread holds a token from
a fork to its join, never a reserved seat: a thread about to park (a channel, `Mutex`,
`WaitFlag`, `Poll.wait`, `Signals.wait`, a fork past `max_concurrency`, or a join out of its own
work) gives its token to a carrier (`std.rt.enter_blocking`), so a supervisor parked in
`Signals.wait` over `width()` long-lived workers starves none of them while `width()` stays below
`Tasks.carrier_limit` (roughly `max(256, 16 * CPUs)` minus 2 reserved slots, up to
`std.rt.POOL_MAX_SLOTS` (4096), or lower on a host with a tight thread budget).
A fork never runs on its producer, even at `width() == 1`: a full deque spills to a FIFO queue
that starts at `std.rt.QUEUE_SOFT_CAP` slots and doubles on demand up to 16,384 slots
(compacting interior tombstones when full only at `>= cap / 4`, so at least 12,289 live jobs fit).
It runs inline only when no carrier thread can start, memory runs out, or that ceiling is full.
Under the VM's fibers it runs as `Tasks.Deterministic` does. On single-threaded `wasm32`
targets (`wasm32-unknown-unknown` and `wasm32-wasip1`) it runs inline with `width() == 1` and
no OS threads. A program asks for it by name:
`provide { std.tasks.PoolTasks } { ... }` (gated by `.Scheduler` on external `Dep` edges and explicit `caps` ceilings).

<div class="ref-item" id="std-tasks-SimClock"><a class="ref-name" href="#std-tasks-SimClock">std.tasks.SimClock</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L2001" target="_blank" rel="noopener" title="std.tasks.SimClock on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub layer std.tasks.SimClock: std.sys.Clock
```

Virtual time: `now` and `wall` read the VM's clock (the Unix epoch plus its nanoseconds),
the zone is UTC, and a sleep parks the fiber on the VM's clock instead of the machine's.

<div class="ref-item" id="std-tasks-Tasks-Deterministic"><a class="ref-name" href="#std-tasks-Tasks-Deterministic">std.tasks.Tasks.Deterministic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L2011" target="_blank" rel="noopener" title="std.tasks.Tasks.Deterministic on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub layer std.tasks.Tasks.Deterministic: Tasks
```

Pure deterministic seeded scheduler layer; runs in the BIR VM with `TestPurity.Pure`, each fork
a fiber. Natively, forks run inline on the calling thread; `width()` is always `1` and
`carrier_limit()` is always `std.rt.POOL_SLOTS` (64).


## Functions

<div class="ref-item" id="std-rt-cancel_coop_arm"><a class="ref-name" href="#std-rt-cancel_coop_arm">std.rt.cancel_coop_arm</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1516" target="_blank" rel="noopener" title="std.rt.cancel_coop_arm on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.rt.cancel_coop_arm(arm_a: u64) -> (u8, u64)
```

Arms `arm_a` on the calling thread's innermost scope hub, honoring native interruption masking.

<div class="ref-item" id="std-rt-cancel_coop_register"><a class="ref-name" href="#std-rt-cancel_coop_register">std.rt.cancel_coop_register</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1494" target="_blank" rel="noopener" title="std.rt.cancel_coop_register on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.rt.cancel_coop_register(tok: CancelToken, arm_a: u64) -> (u8, u64)
```

Links an unlinked, ready `WaitArm` (`arm_a`) onto `tok`'s `CancelHub.coop_waiters` `WaitLine`.
Returns `(CANCEL_COOP_LINKED, hub_a)` on success (pass `hub_a` to [`std.rt.cancel_coop_unregister`](std-tasks.html#std-rt-cancel_coop_unregister)
before retiring), or `(status, 0)` otherwise.

<div class="ref-item" id="std-rt-cancel_coop_unregister"><a class="ref-name" href="#std-rt-cancel_coop_unregister">std.rt.cancel_coop_unregister</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1529" target="_blank" rel="noopener" title="std.rt.cancel_coop_unregister on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.rt.cancel_coop_unregister(hub_a: u64, arm_a: u64)
```

Idempotently unlinks `arm_a` from `hub_a`'s `coop_waiters` line. Skips `hub.lock` only when
`std.rt.wait_arm_is_detached` observes `WAIT_ARM_DETACHED_BIT` with `Acquire`. Callers must
keep `hub_a` alive across this call and run `std.rt.wait_round_retire` before reusing `arm_a`.

<div class="ref-item" id="std-rt-cancel_hub_meta_addr"><a class="ref-name" href="#std-rt-cancel_hub_meta_addr">std.rt.cancel_hub_meta_addr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L962" target="_blank" rel="noopener" title="std.rt.cancel_hub_meta_addr on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.rt.cancel_hub_meta_addr(addr: u64) -> u64
```

Recovering a trap skips every normal defer in the jumped-over stack. Signal the
whole subtree first: a parked waiter sleeps on its own word, not the cancel cell.

<div class="ref-item" id="std-rt-cancel_poll_arm"><a class="ref-name" href="#std-rt-cancel_poll_arm">std.rt.cancel_poll_arm</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1411" target="_blank" rel="noopener" title="std.rt.cancel_poll_arm on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.rt.cancel_poll_arm(node: CancelWaitNode) -> bool
```

Links `node` on the calling thread's innermost scope hub; `false` once that scope (or an
enclosing one) is cancelled, with nothing linked. Pair with [`std.rt.cancel_wait_unregister`](std-tasks.html#std-rt-cancel_wait_unregister).

<div class="ref-item" id="std-rt-cancel_poll_node"><a class="ref-name" href="#std-rt-cancel_poll_node">std.rt.cancel_poll_node</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1407" target="_blank" rel="noopener" title="std.rt.cancel_poll_node on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.rt.cancel_poll_node(wake_cell: u64) -> CancelWaitNode
```

A wait node a native fire answers by signalling the [`std.sys.Poll.Live`](std-sys.html#std-sys-Poll-Live) wake cell at `wake_cell`.

<div class="ref-item" id="std-rt-cancel_poll_trackable"><a class="ref-name" href="#std-rt-cancel_poll_trackable">std.rt.cancel_poll_trackable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1404" target="_blank" rel="noopener" title="std.rt.cancel_poll_trackable on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.rt.cancel_poll_trackable() -> bool
```

Whether a [`std.sys.Poll.Live`](std-sys.html#std-sys-Poll-Live) wait may arm a wait node: not inside an `@export` frame, whose
trap unwind would have to unlink it, so such a wait re-checks its scope in short slices instead.

<div class="ref-item" id="std-rt-cancel_scope_state"><a class="ref-name" href="#std-rt-cancel_scope_state">std.rt.cancel_scope_state</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1368" target="_blank" rel="noopener" title="std.rt.cancel_scope_state on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.rt.cancel_scope_state() -> u8
```

Whether the calling thread runs inside a task scope ([`std.rt.exchange_scope`](std-tasks.html#std-rt-exchange_scope)'s token), and
whether that scope or an enclosing one is cancelled. Always `NONE` under the BIR VM
(`std.perf.steps() != 0`, avoiding `fibers_active()`'s probe spawn so `Fibers.rng` stays
untouched and pure callers do not acquire `fiber_spawn`/`fiber_join` edges in `fiber_case`,
which would mark them `vm_only` and block native scrub runs).

<div class="ref-item" id="std-rt-cancel_wait_futex_node"><a class="ref-name" href="#std-rt-cancel_wait_futex_node">std.rt.cancel_wait_futex_node</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1083" target="_blank" rel="noopener" title="std.rt.cancel_wait_futex_node on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.rt.cancel_wait_futex_node(futex_u32_addr: u64) -> CancelWaitNode
```

Std-realm cancellation wait primitives shared with `std.sync.Channel` (`0 B` heap).

<div class="ref-item" id="std-rt-cancel_wait_register"><a class="ref-name" href="#std-rt-cancel_wait_register">std.rt.cancel_wait_register</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1153" target="_blank" rel="noopener" title="std.rt.cancel_wait_register on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.rt.cancel_wait_register(tok: CancelToken, node: CancelWaitNode) -> bool
```

<div class="ref-item" id="std-rt-cancel_wait_unregister"><a class="ref-name" href="#std-rt-cancel_wait_unregister">std.rt.cancel_wait_unregister</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1160" target="_blank" rel="noopener" title="std.rt.cancel_wait_unregister on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.rt.cancel_wait_unregister(node: CancelWaitNode)
```

Idempotent: unlinks `node` in O(1) if it is still on its hub, waits out a fire still waking it,
then takes it off this thread's trap-unwind chain (last, so a trap mid-unlink still finds it).
Once this returns no thread touches the node.

<div class="ref-item" id="std-rt-cancel_wait_unwind"><a class="ref-name" href="#std-rt-cancel_wait_unwind">std.rt.cancel_wait_unwind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1338" target="_blank" rel="noopener" title="std.rt.cancel_wait_unwind on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.rt.cancel_wait_unwind()
```

Host trap recovery (`std.rt.scope_unwind`): `@__blood_export_unwind` has already lowered
`TLS_EXPORT_DEPTH` below the frame it pops, so every chained node tagged deeper sits in a dead
frame whose `defer` never ran. Any node interrupted inside a lock/unlink critical section
(`CANCEL_UNWIND_LOCKING_BIT`) is recovered first so an out-of-LIFO unwind never inherits and
releases a hub lock while another node on this thread is mid-splice. Each node is popped from
`TLS_CANCEL_WAIT` only after its idempotent detach finishes, so re-entry never drops a lock or
double-unlocks.

<div class="ref-item" id="std-rt-exchange_scope"><a class="ref-name" href="#std-rt-exchange_scope">std.rt.exchange_scope</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L571" target="_blank" rel="noopener" title="std.rt.exchange_scope on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.rt.exchange_scope(next: Option<CancelToken>) -> CancelToken
```

This thread's (in the VM, this fiber's) dynamic cancellation chain. Never a provider
or a frame: a helper can inherit cancellation but cannot close or fork on its caller.

<div class="ref-item" id="std-rt-fibers_active"><a class="ref-name" href="#std-rt-fibers_active">std.rt.fibers_active</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1909" target="_blank" rel="noopener" title="std.rt.fibers_active on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.rt.fibers_active() -> bool
```

Whether execution runs on the BIR VM's cooperative fiber scheduler.
Natively `std.perf.steps()` lowers to `0`, skipping the probe closure; under the VM,
`fiber_spawn` returns a non-zero fiber id when cooperative fibers are active (and initializes
the fiber runtime so subsequent `park_u32` calls succeed) and `0` otherwise.

<div class="ref-item" id="std-rt-fire_native_tree"><a class="ref-name" href="#std-rt-fire_native_tree">std.rt.fire_native_tree</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L956" target="_blank" rel="noopener" title="std.rt.fire_native_tree on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.rt.fire_native_tree(hub_a: u64, recovering_tid: u64)
```

A trap may have interrupted this thread inside the same top-down walk. Inherit
its locks rather than recursively acquiring them, then release on the way out.
Waiters are detached under the locks and woken after all of them are released.

<div class="ref-item" id="std-rt-par_worker_mask"><a class="ref-name" href="#std-rt-par_worker_mask">std.rt.par_worker_mask</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L2481" target="_blank" rel="noopener" title="std.rt.par_worker_mask on GitHub">std/tasks.blood ↗</a></div>

```blood sig
fn std.rt.par_worker_mask(count: u64) -> u64
```

<div class="ref-item" id="std-rt-park_cancel"><a class="ref-name" href="#std-rt-park_cancel">std.rt.park_cancel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1461" target="_blank" rel="noopener" title="std.rt.park_cancel on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.rt.park_cancel(addr: u64, expect: u32, timeout_ns: std.Option<u64>) -> bool
```

`std.rt.park_point` for a wait that a cancel may end. Returns `false`, without parking, once the
calling thread's scope (or an enclosing one) is cancelled. A cancel that comes during the park adds
one to the word at `addr` and wakes everyone parked there, so callers look again after each return.

<div class="ref-item" id="std-rt-pool_live_drain"><a class="ref-name" href="#std-rt-pool_live_drain">std.rt.pool_live_drain</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L2094" target="_blank" rel="noopener" title="std.rt.pool_live_drain on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.rt.pool_live_drain(live_addr: u64) -> u8
```

Waits until the `PoolTasks` scope at `live_addr` has no child left, trapped or not, then
clears the trap bit on `live_addr` alone (not any enclosing or child scope word) so this
scope's exit does not re-raise it: that trap, `0` when
none. Once it returns, no child of the scope can touch what it captured. Returns `0` at once
for no address and under the VM's fibers, whose scope exit itself parks until every child ends.

<div class="ref-item" id="std-rt-pool_live_state"><a class="ref-name" href="#std-rt-pool_live_state">std.rt.pool_live_state</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L2083" target="_blank" rel="noopener" title="std.rt.pool_live_state on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.rt.pool_live_state(live_addr: u64) -> (u64, u8)
```

The live word of the `PoolTasks` scope at `live_addr` (from [`std.rt.task_live_addr`](std-tasks.html#std-rt-task_live_addr)): its
live children and the first trap one of them recorded (`0` when none has), so an owner waiting
on its children's messages tells a trapped child from a slow one. `(0, 0)` for no address and
under the VM's fibers, where [`std.rt.task_live_addr`](std-tasks.html#std-rt-task_live_addr) returns `0`.

<div class="ref-item" id="std-rt-pool_task_drop_drained"><a class="ref-name" href="#std-rt-pool_task_drop_drained">std.rt.pool_task_drop_drained</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L2124" target="_blank" rel="noopener" title="std.rt.pool_task_drop_drained on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.rt.pool_task_drop_drained(move t: Task<(), NoError>) needs { Tasks }
```

Retires a task forked with `fork { .. }` once its scope has no child left
([`std.rt.pool_live_drain`](std-tasks.html#std-rt-pool_live_drain)): a finished one as `Task.join` does, and the box of one that
trapped before it published freed here, unless an exported scope tracks it and its exit frees
it. Under the VM's fibers, where no drain waits, it cancels the task (`Task.cancel`).

<div class="ref-item" id="std-rt-pool_task_try_reap"><a class="ref-name" href="#std-rt-pool_task_try_reap">std.rt.pool_task_try_reap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L2114" target="_blank" rel="noopener" title="std.rt.pool_task_try_reap on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.rt.pool_task_try_reap(move t: Task<(), NoError>) -> Option<Task<(), NoError>>
```

A task forked with `fork { .. }`, back while its job has not published, or retired without
waiting once it has, its outcome box released as `Task.join` releases it.

<div class="ref-item" id="std-rt-recover_cancel_hub"><a class="ref-name" href="#std-rt-recover_cancel_hub">std.rt.recover_cancel_hub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L971" target="_blank" rel="noopener" title="std.rt.recover_cancel_hub on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.rt.recover_cancel_hub(addr: u64)
```

<div class="ref-item" id="std-rt-recover_hub_slot"><a class="ref-name" href="#std-rt-recover_hub_slot">std.rt.recover_hub_slot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L977" target="_blank" rel="noopener" title="std.rt.recover_hub_slot on GitHub">std/tasks.blood ↗</a></div>

```blood sig
fn std.rt.recover_hub_slot(hs: CancelHubSlot)
```

hand: re-borrow until atomic reads project through a view.

<div class="ref-item" id="std-rt-retire_cancel_hub"><a class="ref-name" href="#std-rt-retire_cancel_hub">std.rt.retire_cancel_hub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1006" target="_blank" rel="noopener" title="std.rt.retire_cancel_hub on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.rt.retire_cancel_hub(hs: CancelHubSlot)
```

<div class="ref-item" id="std-rt-slice_elem_mut_at"><a class="ref-name" href="#std-rt-slice_elem_mut_at">std.rt.slice_elem_mut_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L2942" target="_blank" rel="noopener" title="std.rt.slice_elem_mut_at on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.rt.slice_elem_mut_at<T: std.Portable>(pin_addr: u64, idx: u64, f: |mut T| -> () from {})
```

Runs `f` on element `idx` of the slice pinned at `pin_addr` in place, never moving it: the
caller alone holds that element until it hands `idx` on. Traps `requires_violation` past the end.

<div class="ref-item" id="std-rt-slice_elem_swap_at"><a class="ref-name" href="#std-rt-slice_elem_swap_at">std.rt.slice_elem_swap_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L2952" target="_blank" rel="noopener" title="std.rt.slice_elem_swap_at on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.rt.slice_elem_swap_at<T: std.Portable + std.Storable>(pin_addr: u64, idx: u64, move val: T) -> T
```

Puts `val` in element `idx` of the slice pinned at `pin_addr` and returns what it held: the
caller alone holds that element. Traps `requires_violation` past the end.

<div class="ref-item" id="std-rt-slice_pin_addr"><a class="ref-name" href="#std-rt-slice_pin_addr">std.rt.slice_pin_addr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L2936" target="_blank" rel="noopener" title="std.rt.slice_pin_addr on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.rt.slice_pin_addr<T>(pin: std.rt.SlicePin<T>) -> u64
```

The address of `pin`, a local that must outlive every task given it.

<div class="ref-item" id="std-rt-task_live_addr"><a class="ref-name" href="#std-rt-task_live_addr">std.rt.task_live_addr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L2075" target="_blank" rel="noopener" title="std.rt.task_live_addr on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.rt.task_live_addr<T: ?Discard, E>(t: Task<T, E>) -> u64
```

The `live` word address of the native `PoolTasks` or [`std.rt.OffPoolTasks`](std-tasks.html#std-rt-OffPoolTasks) scope that
spawned `t`, or `0` for untagged handles (such as `Tasks.Deterministic`), under the BIR VM,
and for handles without a readied scope hub.

<div class="ref-item" id="std-rt-vm_wait_arm"><a class="ref-name" href="#std-rt-vm_wait_arm">std.rt.vm_wait_arm</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1950" target="_blank" rel="noopener" title="std.rt.vm_wait_arm on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.rt.vm_wait_arm(wake_a: u64, timeout_ns: u64) -> u64
```

Arms a virtual-clock timer fiber that wakes `wake_a` after `timeout_ns` nanoseconds unless
disarmed first via [`std.rt.vm_wait_disarm`](std-tasks.html#std-rt-vm_wait_disarm). Caller must have verified
`std.rt.fibers_active()` and must keep `wake_a` live until `vm_wait_disarm` returns.
When `fiber_now() + timeout_ns >= std.u64.MAX`, returns an opaque untimed handle without allocating a cell or spawning a timer fiber.

<div class="ref-item" id="std-rt-vm_wait_disarm"><a class="ref-name" href="#std-rt-vm_wait_disarm">std.rt.vm_wait_disarm</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1979" target="_blank" rel="noopener" title="std.rt.vm_wait_disarm on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.rt.vm_wait_disarm(cell: u64)
```

Disarms a timer from [`std.rt.vm_wait_arm`](std-tasks.html#std-rt-vm_wait_arm) and drops the waiter's reference. Once this
returns, the timer fiber will never read or wake `wake_a`.

<div class="ref-item" id="std-rt-vm_wait_park"><a class="ref-name" href="#std-rt-vm_wait_park">std.rt.vm_wait_park</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1965" target="_blank" rel="noopener" title="std.rt.vm_wait_park on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.rt.vm_wait_park(cell: u64, wake_a: u64, expected: u32) -> bool
```

Parks the calling VM fiber on `wake_a` while `*wake_a == expected`, returning `false`
without parking once the armed timer has started firing or expired.

<div class="ref-item" id="std-tasks-all_n"><a class="ref-name" href="#std-tasks-all_n">std.tasks.all_n</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L3593" target="_blank" rel="noopener" title="std.tasks.all_n on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.tasks.all_n<T: std.Portable, E: std.Portable>(n: u64, max_concurrency: u64, f: |u64| -> std.Result<T, E> from {}) -> std.Result<Vec<T>, E> needs { Tasks } requires max_concurrency > 0u64
```

Runs `f(i)` for `i` in `0..n` with at most `max_concurrency` concurrent workers (clamped to
`PAR_MAX_RUNS`), returning `Ok(Vec<T>)` in index order `0..n` when all succeed (`Ok([])` when
`n == 0`), or the first `Err`.
Takes a `Result`-returning closure because `f` runs under `BodyAmbient.Parallel` (no implicit
error forwarding across worker boundaries).

On the first `Err`, records it via atomic CAS, cancels the dispatch scope via `Tasks.cancel` so
sibling scopes cancel and workers stop claiming new indices, and drops every already-initialized
`T` slot and competing `Err` once all workers retire. Uses `.Drain` on the dispatch frame only
so submitting forgotten worker handles does not cancel siblings before they finish; the first
`Err` cancels `dispatch` explicitly, and trap unwind still cancels the frame unconditionally.

Workers stop claiming only once an actual `Err` is recorded (not on bare parent cancellation),
because `all_n` cannot synthesize an `E` and never returns `Ok` with missing or uninitialized
entries; `f` inherits parent cancellation through its local scope and may return `Err` to exit
early. Registers a `ParCleanupNode` while `TLS_EXPORT_DEPTH != 0` so traps drop initialized
`T` slots and any recorded `E`.

<div class="ref-item" id="std-tasks-fiber_join"><a class="ref-name" href="#std-tasks-fiber_join">std.tasks.fiber_join</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1989" target="_blank" rel="noopener" title="std.tasks.fiber_join on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.tasks.fiber_join(id: u64)
```

Waits until fiber `id` has run to the end.

<div class="ref-item" id="std-tasks-fiber_now"><a class="ref-name" href="#std-tasks-fiber_now">std.tasks.fiber_now</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1996" target="_blank" rel="noopener" title="std.tasks.fiber_now on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.tasks.fiber_now() -> u64
```

The VM's virtual clock in nanoseconds; 0 natively.

<div class="ref-item" id="std-tasks-fiber_seed"><a class="ref-name" href="#std-tasks-fiber_seed">std.tasks.fiber_seed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1998" target="_blank" rel="noopener" title="std.tasks.fiber_seed on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.tasks.fiber_seed(seed: u64)
```

Seeds the VM's schedule: one seed replays one interleaving.

<div class="ref-item" id="std-tasks-fiber_sleep"><a class="ref-name" href="#std-tasks-fiber_sleep">std.tasks.fiber_sleep</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1994" target="_blank" rel="noopener" title="std.tasks.fiber_sleep on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.tasks.fiber_sleep(ns: u64)
```

Parks this fiber for `ns` of virtual time (`0` yields while staying ready); the VM's clock jumps
to the earliest finite sleeper (`< std.u64.MAX`) once no fiber can run, and deadlines reaching
`std.u64.MAX` never expire.

<div class="ref-item" id="std-tasks-fiber_spawn"><a class="ref-name" href="#std-tasks-fiber_spawn">std.tasks.fiber_spawn</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1903" target="_blank" rel="noopener" title="std.tasks.fiber_spawn on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.tasks.fiber_spawn(job: || -> ()) -> u64
```

The VM's cooperative fibers (`src/eval/vm_fibers.blood`) serve these calls in place of their
bodies, which are what a native run does: `fiber_spawn` runs `job` to the end and answers 0.

<div class="ref-item" id="std-tasks-fiber_yield"><a class="ref-name" href="#std-tasks-fiber_yield">std.tasks.fiber_yield</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1990" target="_blank" rel="noopener" title="std.tasks.fiber_yield on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.tasks.fiber_yield()
```

<div class="ref-item" id="std-tasks-for_n_bounded"><a class="ref-name" href="#std-tasks-for_n_bounded">std.tasks.for_n_bounded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L3401" target="_blank" rel="noopener" title="std.tasks.for_n_bounded on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.tasks.for_n_bounded<T: std.Portable>(n: u64, max_concurrency: u64, f: |u64| -> T from {}) -> Vec<T> needs { Tasks } requires max_concurrency > 0u64
```

Runs `f(i)` for every `i` in `0..n` with at most `max_concurrency` concurrent workers (clamped
to `PAR_MAX_RUNS`), returning results in index order `0..n`. Returns `[]` when `n == 0`.
Spawns `min(n, max_concurrency, PAR_MAX_RUNS)` workers rather than `n` tasks, claiming indices
dynamically from a shared atomic counter.

Total even when the enclosing scope is cancelled (matching `par_map` and `par_map_dynamic`),
because returning `Vec<T>` cannot leave uninitialized holes; use `for_n_unordered` to stop
claiming new indices on cancellation, or `all_n` to cancel on an explicit `Err`.
Registers a `ParCleanupNode` while `TLS_EXPORT_DEPTH != 0` so traps drop initialized slots
and free the output block after quiescence.

<div class="ref-item" id="std-tasks-for_n_unordered"><a class="ref-name" href="#std-tasks-for_n_unordered">std.tasks.for_n_unordered</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L3527" target="_blank" rel="noopener" title="std.tasks.for_n_unordered on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.tasks.for_n_unordered(n: u64, max_concurrency: u64, f: |u64| -> () from {}) needs { Tasks } requires max_concurrency > 0u64
```

Runs side-effecting `f(i)` for `i` in `0..n` with at most `max_concurrency` concurrent workers
(clamped to `PAR_MAX_RUNS`). Does nothing when `n == 0`.
Workers claim indices dynamically and stop claiming new indices once the enclosing scope is
cancelled (in-flight calls finish and join before returning).

<div class="ref-item" id="std-tasks-job_id"><a class="ref-name" href="#std-tasks-job_id">std.tasks.job_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L52" target="_blank" rel="noopener" title="std.tasks.job_id on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.tasks.job_id() -> u64
```

The running job's process-unique, stable, non-zero execution id, distinct across concurrent, helped, and
inline-fallback jobs on the same OS thread (and across cooperative VM fibers). Lazily minted on
first call (zero atomics for jobs that never read it).

<div class="ref-item" id="std-tasks-par_for"><a class="ref-name" href="#std-tasks-par_for">std.tasks.par_for</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L2716" target="_blank" rel="noopener" title="std.tasks.par_for on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.tasks.par_for<T>(items: [T], f: |T| -> () from {}) needs { Tasks }
```

`par_map` without a result block. Visits every item even under cancellation; a custom
`Tasks` layer that drops a run, or returns from `scope_exit` before every worker retired, traps
instead of returning early (`par_join_check`).

<div class="ref-item" id="std-tasks-par_for_chunks_mut"><a class="ref-name" href="#std-tasks-par_for_chunks_mut">std.tasks.par_for_chunks_mut</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L2966" target="_blank" rel="noopener" title="std.tasks.par_for_chunks_mut on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.tasks.par_for_chunks_mut<T: std.Portable>(mut items: [T], chunk_len: u64, f: |u64, mut [T]| -> () from {}) needs { Tasks }
```

Splits `items` into provably disjoint contiguous mutable sub-slices of `chunk_len` elements
(the last chunk shorter when `items.len` is not a multiple) and runs `f(chunk_idx, mut chunk)`
in parallel across `Tasks` workers using dynamic atomic work-stealing over chunks.
Every chunk is visited once, even when the parent is cancelled; a custom `Tasks` layer that
drops a worker or returns before every worker ends traps instead of leaving chunks unvisited.
Traps `requires_violation` when `chunk_len == 0`; does nothing when `items.len == 0`.

<div class="ref-item" id="std-tasks-par_map"><a class="ref-name" href="#std-tasks-par_map">std.tasks.par_map</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L2590" target="_blank" rel="noopener" title="std.tasks.par_map on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.tasks.par_map<T: ?Discard, U>(items: [T], f: |T| -> U from {}) -> Vec<U> needs { Tasks }
```

`f` over every item, results in `items` order, the items split into one run per thread
(`Tasks.width()`), the calling thread running its share: one heap block (the result) and no
other allocation. Each result is written straight into its slot, and a `Tasks` layer that drops
or leaves any chunk unfinished frees initialized slots and the result block without running
uninitialized `U` drops and traps instead of returning uninitialized memory.
`f` runs on any thread at once, so it captures only what every thread may read and reaches
only a `shareable` service: `std.tasks.Tasks` itself is one, so `f` may call a helper that
parallelizes again and the nesting stays live (a waiting worker runs its own queued work,
`std.rt.pool_wait`); an unshared service is refused where it is used, and a custom `Tasks`
layer must hold only `Shareable` state. Its result borrows nothing (`from {}`) and crosses
back to the caller. `items` is only lent to `f`, never moved or dropped, so it may hold linear
values (`T: ?Discard`); `U` stays `Discard`, because the trap path drops finished slots.

<div class="ref-item" id="std-tasks-par_map_dynamic"><a class="ref-name" href="#std-tasks-par_map_dynamic">std.tasks.par_map_dynamic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L3039" target="_blank" rel="noopener" title="std.tasks.par_map_dynamic on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.tasks.par_map_dynamic<T: std.Shareable, U: std.Portable>(items: [T], chunk_len: u64, f: |T| -> U from {}) -> Vec<U> needs { Tasks }
```

Work-stealing `par_map` over `chunk_len`-sized tiles using a shared atomic tile counter so
heterogeneous cores can share work. Total even when the parent is cancelled;
traps cleanly without exposing uninitialized `U` slots if a custom
`Tasks` layer drops work.

<div class="ref-item" id="std-tasks-parallel_for"><a class="ref-name" href="#std-tasks-parallel_for">std.tasks.parallel_for</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L2758" target="_blank" rel="noopener" title="std.tasks.parallel_for on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.tasks.parallel_for(workers: u64, f: |u64| -> () from {}) needs { Tasks }
```

Runs `f(i)` exactly once for every worker index `i` in `0..workers`, split into
`min(workers, PAR_MAX_RUNS)` contiguous runs: run 0 (worker `0`, alone up to `PAR_MAX_RUNS`
workers) on the calling thread, runs 1.. forked into one scope that the call joins before it
returns. Past `PAR_MAX_RUNS` no index is skipped or repeated, but the indices of one run run
one after another, so `f` must not wait on another index. `workers == 0` does nothing. Like `par_for`, every
index runs even when the parent is cancelled, and a custom `Tasks` layer that drops a run, or
returns from `scope_exit` before every run retired, traps instead of returning early.

<div class="ref-item" id="std-tasks-race_n_ok"><a class="ref-name" href="#std-tasks-race_n_ok">std.tasks.race_n_ok</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L3790" target="_blank" rel="noopener" title="std.tasks.race_n_ok on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.tasks.race_n_ok<T: std.Portable, E: std.Portable>(n: u64, max_concurrency: u64, f: |u64| -> std.Result<T, E> from {}) -> std.Result<T, E> needs { Tasks } requires n > 0u64 && max_concurrency > 0u64
```

Races `f(i)` for `i` in `0..n` with at most `max_concurrency` concurrent workers (clamped to
`PAR_MAX_RUNS`), returning the first `Ok` or, when every index fails, the lowest-index `Err`
(matching `race_ok`'s source-order rule). Requires `n > 0` and `max_concurrency > 0`.
Takes a `Result`-returning closure because `f` runs under `BodyAmbient.Parallel` (no implicit
error forwarding across worker boundaries).

On the first `Ok`, records it via atomic CAS, cancels the dispatch scope via `Tasks.cancel` so
sibling scopes cancel and workers stop claiming new indices, and drops competing `Ok` values
and any previously recorded `Err` cleanly. `Err` never cancels siblings; the lowest-index `Err`
is kept in O(1) stack storage and any displaced `Err` is dropped outside the lock. Uses `.Drain`
on the dispatch frame only so submitting forgotten worker handles does not cancel siblings
before they finish; the first `Ok` cancels `dispatch` explicitly, and trap unwind still cancels
the frame unconditionally.

Workers stop claiming only once an `Ok` is claimed (not on bare parent cancellation), so
`race_n_ok` cannot finish without an `Ok` or an `Err`; `f` inherits parent cancellation through
its local scope and may return `Err` promptly. Registers a `ParCleanupNode` while
`TLS_EXPORT_DEPTH != 0` so traps drop any recorded `Ok` or `Err`.

<div class="ref-item" id="std-tasks-run_workers"><a class="ref-name" href="#std-tasks-run_workers">std.tasks.run_workers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L2811" target="_blank" rel="noopener" title="std.tasks.run_workers on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.tasks.run_workers<T>(workers: u64, run_one: |u64| -> T from {}) -> Vec<T> needs { Tasks }
```

Runs `run_one(i)` exactly once for every worker index `i` in `0..workers`, returning results
in index order `0..workers`. `workers == 0` returns `[]`; `workers == 1` runs `run_one(0)`
inline with no fork. For `workers >= 2`, splits `0..workers` into `min(workers, PAR_MAX_RUNS)`
contiguous runs in one draining scope (matching `parallel_for`): runs `1..` are forked first
and run `0` (worker `0` alone up to `PAR_MAX_RUNS`) runs on the calling thread, using one
output buffer allocation natively. Past `PAR_MAX_RUNS` no index is skipped or repeated, and
indices within one run execute sequentially, so `run_one` must not wait on another index when
`workers > PAR_MAX_RUNS`.

`run_one` runs in a parallel closure, so it captures only thread-safe bindings and may reach
any `shareable` ambient service (such as `std.os.Libc`, `std.sys.Fs`, `std.sys.Stdio`, or
`std.tasks.Tasks`). Like `par_map`, every index runs even when the parent is cancelled,
registers a `ParCleanupNode` while `TLS_EXPORT_DEPTH != 0`, and traps instead of returning
uninitialized memory if a `Tasks` layer drops a run or returns from `scope_exit` before every
run retired.

<div class="ref-item" id="std-tasks-scope_cancelled"><a class="ref-name" href="#std-tasks-scope_cancelled">std.tasks.scope_cancelled</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1379" target="_blank" rel="noopener" title="std.tasks.scope_cancelled on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.tasks.scope_cancelled() -> bool
```

Whether the calling thread runs inside a cancelled native task scope (or has a cancelled
ancestor scope), matching [`std.rt.cancel_scope_state`](std-tasks.html#std-rt-cancel_scope_state), [`std.sync.wait_any`](std-sync.html#std-sync-wait_any), and
[`std.sys.Poll.Live`](std-sys.html#std-sys-Poll-Live). Always `false` outside a scope and under the BIR VM.

<div class="ref-item" id="std-tasks-scope_token"><a class="ref-name" href="#std-tasks-scope_token">std.tasks.scope_token</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L581" target="_blank" rel="noopener" title="std.tasks.scope_token on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.tasks.scope_token() -> CancelToken needs { Tasks }
```

Returns the innermost enclosing `scope { ... }`'s cancellation token; lowered by the compiler frontend.

<div class="ref-item" id="std-tasks-scope_watches"><a class="ref-name" href="#std-tasks-scope_watches">std.tasks.scope_watches</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1389" target="_blank" rel="noopener" title="std.tasks.scope_watches on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.tasks.scope_watches(tok: CancelToken) -> bool
```

True when `tok` belongs to the calling thread's active native scope or an ancestor scope
(so [`std.sys.Poll.Live`](std-sys.html#std-sys-Poll-Live) `wait` wakes promptly when `tok` is cancelled, including through
native `Tasks.Deterministic`, via its armed wake node or bounded 20 ms slices inside `@export`
or when no wake channel can be opened). Always `false` outside a scope, under the BIR VM
(`std.perf.steps() != 0`, avoiding `fibers_active()`'s probe spawn so `Fibers.rng` stays
untouched and pure callers stay out of `vm_only`), or for an empty token.

<div class="ref-item" id="std-tasks-sleep"><a class="ref-name" href="#std-tasks-sleep">std.tasks.sleep</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1584" target="_blank" rel="noopener" title="std.tasks.sleep on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub fn std.tasks.sleep(d: std.time.Duration) needs { Tasks } fails { Cancelled }
```

Sleeps for `d`, failing `Cancelled` if the calling thread's current scope (or an enclosing
scope) is already cancelled or is cancelled before `d` elapses. Non-positive durations still
check cancellation and otherwise return immediately. Uses `CancelToken.wait_timeout` (`0` FDs;
`0 B` heap natively; virtual clock under VM fibers). Outside a scope, waits the full duration.


## Constants

<div class="ref-item" id="std-rt-CANCEL_COOP_CANCELLED"><a class="ref-name" href="#std-rt-CANCEL_COOP_CANCELLED">std.rt.CANCEL_COOP_CANCELLED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1488" target="_blank" rel="noopener" title="std.rt.CANCEL_COOP_CANCELLED on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub const std.rt.CANCEL_COOP_CANCELLED: u8
```

<div class="ref-item" id="std-rt-CANCEL_COOP_LINKED"><a class="ref-name" href="#std-rt-CANCEL_COOP_LINKED">std.rt.CANCEL_COOP_LINKED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1487" target="_blank" rel="noopener" title="std.rt.CANCEL_COOP_LINKED on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub const std.rt.CANCEL_COOP_LINKED: u8
```

<div class="ref-item" id="std-rt-CANCEL_COOP_NONE"><a class="ref-name" href="#std-rt-CANCEL_COOP_NONE">std.rt.CANCEL_COOP_NONE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1486" target="_blank" rel="noopener" title="std.rt.CANCEL_COOP_NONE on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub const std.rt.CANCEL_COOP_NONE: u8
```

Status returned by [`std.rt.cancel_coop_register`](std-tasks.html#std-rt-cancel_coop_register) and [`std.rt.cancel_coop_arm`](std-tasks.html#std-rt-cancel_coop_arm).
Inside a native `@export` frame, cooperative arms are not linked and callers receive
[`std.rt.CANCEL_COOP_SLICE`](std-tasks.html#std-rt-CANCEL_COOP_SLICE) so they re-check in bounded slices instead of leaking across `_longjmp`.

<div class="ref-item" id="std-rt-CANCEL_COOP_SLICE"><a class="ref-name" href="#std-rt-CANCEL_COOP_SLICE">std.rt.CANCEL_COOP_SLICE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1489" target="_blank" rel="noopener" title="std.rt.CANCEL_COOP_SLICE on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub const std.rt.CANCEL_COOP_SLICE: u8
```

<div class="ref-item" id="std-rt-CANCEL_SCOPE_CANCELLED"><a class="ref-name" href="#std-rt-CANCEL_SCOPE_CANCELLED">std.rt.CANCEL_SCOPE_CANCELLED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1361" target="_blank" rel="noopener" title="std.rt.CANCEL_SCOPE_CANCELLED on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub const std.rt.CANCEL_SCOPE_CANCELLED: u8
```

<div class="ref-item" id="std-rt-CANCEL_SCOPE_LIVE"><a class="ref-name" href="#std-rt-CANCEL_SCOPE_LIVE">std.rt.CANCEL_SCOPE_LIVE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1360" target="_blank" rel="noopener" title="std.rt.CANCEL_SCOPE_LIVE on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub const std.rt.CANCEL_SCOPE_LIVE: u8
```

<div class="ref-item" id="std-rt-CANCEL_SCOPE_NONE"><a class="ref-name" href="#std-rt-CANCEL_SCOPE_NONE">std.rt.CANCEL_SCOPE_NONE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L1359" target="_blank" rel="noopener" title="std.rt.CANCEL_SCOPE_NONE on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub const std.rt.CANCEL_SCOPE_NONE: u8
```

[`std.rt.cancel_scope_state`](std-tasks.html#std-rt-cancel_scope_state)'s answers for the calling thread's innermost dynamic scope.

<div class="ref-item" id="std-rt-SCOPE_CANCELLED"><a class="ref-name" href="#std-rt-SCOPE_CANCELLED">std.rt.SCOPE_CANCELLED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L585" target="_blank" rel="noopener" title="std.rt.SCOPE_CANCELLED on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub const std.rt.SCOPE_CANCELLED: u64
```

A cancel cell's value once its scope is cancelled or has exited. Before that it holds the
parent's cancel address, which is a cell address or 0 and never 1. A failing arm of an `all`
compares the two itself (`c_mark_error` in `compiler/check/conc.blood`).

<div class="ref-item" id="std-tasks-TASK_BOX_CANCELLED"><a class="ref-name" href="#std-tasks-TASK_BOX_CANCELLED">std.tasks.TASK_BOX_CANCELLED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L323" target="_blank" rel="noopener" title="std.tasks.TASK_BOX_CANCELLED on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub const std.tasks.TASK_BOX_CANCELLED: u64
```

<div class="ref-item" id="std-tasks-TASK_BOX_DONE"><a class="ref-name" href="#std-tasks-TASK_BOX_DONE">std.tasks.TASK_BOX_DONE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L322" target="_blank" rel="noopener" title="std.tasks.TASK_BOX_DONE on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub const std.tasks.TASK_BOX_DONE: u64
```

The outcome box's state word is the sum of the two parties' marks, each added once: the job
adds `TASK_BOX_DONE` after its payload is in place, a cancel adds `TASK_BOX_CANCELLED`.
Whichever adds second frees the box (and drops the payload), so the payload is read only once
written, and never twice. `conc_fork` writes the word 0 and adds 1 under the same names.

The box has one handle: the linear `Task` that names it, taken by `move` at both `Task.join`
and `Task.cancel`, so exactly one of them reaches the word and no box is freed under a reader.
The marks are what keeps that one free safe: whoever adds second owns the payload, and a job
still running frees the box itself once the cancel beside it has marked it.

Until the worker starts the payload holds its parent CancelToken. The job reads
that Copy value before overwriting it with the result; a cancel may only drop a
payload after TASK_BOX_DONE. Both types share the larger size, never two allocations.

Bit 3 (`TASK_BOX_INTERRUPTED`) is the payloadless terminal mark for a job that exited by
interruption: mutually exclusive with `TASK_BOX_DONE`, additive with `TASK_BOX_CANCELLED`
and `std.rt.TASK_BOX_TRAPPED_MARK`, and carrying no initialized payload at
`TASK_BOX_PAYLOAD`.

These constants are the box's whole layout and are read by `compiler/check/conc.blood`'s
`conc_fork` too (through `std.tasks.TASK_BOX_*`), which builds and marks the same box when it
lowers `fork { .. }`: one state word, the payload at `TASK_BOX_PAYLOAD`, and the state marks.

<div class="ref-item" id="std-tasks-TASK_BOX_INTERRUPTED"><a class="ref-name" href="#std-tasks-TASK_BOX_INTERRUPTED">std.tasks.TASK_BOX_INTERRUPTED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L324" target="_blank" rel="noopener" title="std.tasks.TASK_BOX_INTERRUPTED on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub const std.tasks.TASK_BOX_INTERRUPTED: u64
```

<div class="ref-item" id="std-tasks-TASK_BOX_PAYLOAD"><a class="ref-name" href="#std-tasks-TASK_BOX_PAYLOAD">std.tasks.TASK_BOX_PAYLOAD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood#L326" target="_blank" rel="noopener" title="std.tasks.TASK_BOX_PAYLOAD on GitHub">std/tasks.blood ↗</a></div>

```blood sig
pub const std.tasks.TASK_BOX_PAYLOAD: u64
```

Where the payload starts: past the state word, at the 16 bytes `rt_alloc` aligns to.


## Trait implementations

<p class="ref-impls"><code id="std-tasks-Eq_for_Cancelled">std.Eq for std.tasks.Cancelled</code> <code id="std-tasks-Eq_for_CancelToken">std.Eq for std.tasks.CancelToken</code> <code id="std-tasks-Eq_for_NoError">std.Eq for std.tasks.NoError</code> <code id="std-tasks-Eq_for_TaskCell">std.Eq for std.tasks.TaskCell</code> <code id="std-tasks-Eq_for_Timeout">std.Eq for std.tasks.Timeout</code> <code id="std-tasks-Show_for_Cancelled">std.Show for std.tasks.Cancelled</code> <code id="std-tasks-Show_for_NoError">std.Show for std.tasks.NoError</code> <code id="std-tasks-Show_for_Timeout">std.Show for std.tasks.Timeout</code></p>


## Files

| File | Items |
|---|---|
| [std/tasks.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/tasks.blood) | 108 |

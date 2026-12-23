---
title: std/tasks
description: Tasks, pools, par_map, race, timeouts and cancellation. 85 public items, generated from blood's own signatures and doc comments.
---

Generated with `blood map --sig --docs` from blood 0.0.19. Parameters borrow unless the signature says `mut` or `move`. Look one up offline with `blood show --docs NAME`.

| File | Items |
|---|---|
| [std/tasks.blood](#std-tasks-blood) | 85 |

## std/tasks.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="std-tasks-Tasks"><a class="ref-name" href="#std-tasks-Tasks">std.tasks.Tasks</a></div>

```blood sig
pub service Tasks
```

Each op runs on its calling thread.

<p class="ref-kind">Layers</p>

<div class="ref-item" id="std-rt-OffPoolTasks"><a class="ref-name" href="#std-rt-OffPoolTasks">std.rt.OffPoolTasks</a></div>

```blood sig
pub layer std.rt.OffPoolTasks: Tasks
```

Internal off-pool blocking OS-thread scheduler layer (sealed to `std`/`compiler` via `std.rt.*`, retained for non-stealing joins across stack-held OS locks such as comptime lockfiles and internal off-pool tests; public callers use `PoolTasks`): native forks run on cached OS threads outside `PoolTasks` (`std.rt.blocking_fork`, even when `cpu_count() == 1`), with zero threads spawned until first use and zero 64 KiB Chase-Lev rings.

<div class="ref-item" id="std-tasks-PoolTasks"><a class="ref-name" href="#std-tasks-PoolTasks">std.tasks.PoolTasks</a></div>

```blood sig
pub layer PoolTasks: Tasks
```

Real threads: every fork a job on the process's work-stealing pool (`std.rt.pool_fork`), every wait spent running its own subtree's jobs (`std.rt.pool_wait`), with `width()` runnable tokens sized from the CPUs the process may run on.

<div class="ref-item" id="std-tasks-SimClock"><a class="ref-name" href="#std-tasks-SimClock">std.tasks.SimClock</a></div>

```blood sig
pub layer SimClock: std.sys.Clock
```

Virtual time: `now` and `wall` read the VM's clock (the Unix epoch plus its nanoseconds), the zone is UTC, and a sleep parks the fiber on the VM's clock instead of the machine's.

<div class="ref-item" id="std-tasks-Tasks-Deterministic"><a class="ref-name" href="#std-tasks-Tasks-Deterministic">std.tasks.Tasks.Deterministic</a></div>

```blood sig
pub layer std.tasks.Tasks.Deterministic: Tasks
```

Pure deterministic seeded scheduler layer; runs in the BIR VM with `TestPurity.Pure`, each fork a fiber.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-rt-SlicePin"><a class="ref-name" href="#std-rt-SlicePin">std.rt.SlicePin</a></div>

```blood sig
pub struct std.rt.SlicePin<T>
```

A mutable slice pool tasks reach by the pin's address ([`std.rt.slice_pin_addr`](std-tasks.html#std-rt-slice_pin_addr)), each through a part of it no other task holds, as `par_for_chunks_mut` hands out its chunks.

<div class="ref-item" id="std-tasks-Cancelled"><a class="ref-name" href="#std-tasks-Cancelled">std.tasks.Cancelled</a></div>

```blood sig
pub struct Cancelled
```

<div class="ref-item" id="std-tasks-CancelSource"><a class="ref-name" href="#std-tasks-CancelSource">std.tasks.CancelSource</a></div>

```blood sig
pub struct CancelSource
```

Standalone, cross-scope cancellation source backed by a refcounted, heap-pinned `CancelHub`.

<div class="ref-item" id="std-tasks-CancelToken"><a class="ref-name" href="#std-tasks-CancelToken">std.tasks.CancelToken</a></div>

```blood sig
pub struct CancelToken
```

A scope's cancellation flag, plus the parent flag it inherits.

<div class="ref-item" id="std-tasks-CancelWaitNode"><a class="ref-name" href="#std-tasks-CancelWaitNode">std.tasks.CancelWaitNode</a></div>

```blood sig
pub struct CancelWaitNode
```

Stack-intrusive wait registration node (`0 B` heap) linked onto `CancelHub.waiters` while a fiber or OS thread blocks in `CancelToken.wait*`.

<div class="ref-item" id="std-tasks-NoError"><a class="ref-name" href="#std-tasks-NoError">std.tasks.NoError</a></div>

```blood sig
pub struct NoError
```

Sealed error marker for tasks that cannot fail (`Copy`).

<div class="ref-item" id="std-tasks-ScopeFrame"><a class="ref-name" href="#std-tasks-ScopeFrame">std.tasks.ScopeFrame</a></div>

```blood sig
pub struct ScopeFrame
```

<div class="ref-item" id="std-tasks-Task"><a class="ref-name" href="#std-tasks-Task">std.tasks.Task</a></div>

```blood sig
pub linear struct Task<T, E>
```

<div class="ref-item" id="std-tasks-TaskCell"><a class="ref-name" href="#std-tasks-TaskCell">std.tasks.TaskCell</a></div>

```blood sig
pub struct TaskCell
```

Sealed outcome-box handle: only `std.tasks` constructs a `TaskCell`, so no caller outside `std.tasks` can forge a raw heap address into `Tasks.join`.

<div class="ref-item" id="std-tasks-Timeout"><a class="ref-name" href="#std-tasks-Timeout">std.tasks.Timeout</a></div>

```blood sig
pub struct Timeout
```

Raised by `with_timeout(d) { ...

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-rt-ScopeExit"><a class="ref-name" href="#std-rt-ScopeExit">std.rt.ScopeExit</a></div>

```blood sig
enum std.rt.ScopeExit
```

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-rt-CANCEL_SCOPE_CANCELLED"><a class="ref-name" href="#std-rt-CANCEL_SCOPE_CANCELLED">std.rt.CANCEL_SCOPE_CANCELLED</a></div>

```blood sig
pub const std.rt.CANCEL_SCOPE_CANCELLED: u8
```

<div class="ref-item" id="std-rt-CANCEL_SCOPE_LIVE"><a class="ref-name" href="#std-rt-CANCEL_SCOPE_LIVE">std.rt.CANCEL_SCOPE_LIVE</a></div>

```blood sig
pub const std.rt.CANCEL_SCOPE_LIVE: u8
```

<div class="ref-item" id="std-rt-CANCEL_SCOPE_NONE"><a class="ref-name" href="#std-rt-CANCEL_SCOPE_NONE">std.rt.CANCEL_SCOPE_NONE</a></div>

```blood sig
pub const std.rt.CANCEL_SCOPE_NONE: u8
```

[`std.rt.cancel_scope_state`](std-tasks.html#std-rt-cancel_scope_state)'s answers for the calling thread's innermost dynamic scope.

<div class="ref-item" id="std-tasks-TASK_BOX_CANCELLED"><a class="ref-name" href="#std-tasks-TASK_BOX_CANCELLED">std.tasks.TASK_BOX_CANCELLED</a></div>

```blood sig
pub const TASK_BOX_CANCELLED: u64
```

<div class="ref-item" id="std-tasks-TASK_BOX_DONE"><a class="ref-name" href="#std-tasks-TASK_BOX_DONE">std.tasks.TASK_BOX_DONE</a></div>

```blood sig
pub const TASK_BOX_DONE: u64
```

The outcome box's state word is the sum of the two parties' marks, each added once: the job adds `TASK_BOX_DONE` after its payload is in place, a cancel adds `TASK_BOX_CANCELLED`.

<div class="ref-item" id="std-tasks-TASK_BOX_INTERRUPTED"><a class="ref-name" href="#std-tasks-TASK_BOX_INTERRUPTED">std.tasks.TASK_BOX_INTERRUPTED</a></div>

```blood sig
pub const TASK_BOX_INTERRUPTED: u64
```

<div class="ref-item" id="std-tasks-TASK_BOX_PAYLOAD"><a class="ref-name" href="#std-tasks-TASK_BOX_PAYLOAD">std.tasks.TASK_BOX_PAYLOAD</a></div>

```blood sig
pub const TASK_BOX_PAYLOAD: u64
```

Where the payload starts: past the state word, at the 16 bytes `rt_alloc` aligns to.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-rt-cancel_hub_meta_addr"><a class="ref-name" href="#std-rt-cancel_hub_meta_addr">std.rt.cancel_hub_meta_addr</a></div>

```blood sig
pub fn std.rt.cancel_hub_meta_addr(addr: u64) -> u64
```

Recovering a trap skips every normal defer in the jumped-over stack.

<div class="ref-item" id="std-rt-cancel_poll_arm"><a class="ref-name" href="#std-rt-cancel_poll_arm">std.rt.cancel_poll_arm</a></div>

```blood sig
pub fn std.rt.cancel_poll_arm(node: CancelWaitNode) -> bool
```

Links `node` on the calling thread's innermost scope hub; `false` once that scope (or an enclosing one) is cancelled, with nothing linked.

<div class="ref-item" id="std-rt-cancel_poll_node"><a class="ref-name" href="#std-rt-cancel_poll_node">std.rt.cancel_poll_node</a></div>

```blood sig
pub fn std.rt.cancel_poll_node(wake_cell: u64) -> CancelWaitNode
```

A wait node a native fire answers by signalling the [`std.sys.Poll.Live`](std-sys.html#std-sys-Poll-Live) wake cell at `wake_cell`.

<div class="ref-item" id="std-rt-cancel_poll_trackable"><a class="ref-name" href="#std-rt-cancel_poll_trackable">std.rt.cancel_poll_trackable</a></div>

```blood sig
pub fn std.rt.cancel_poll_trackable() -> bool
```

Whether a [`std.sys.Poll.Live`](std-sys.html#std-sys-Poll-Live) wait may arm a wait node: not inside an `@export` frame, whose trap unwind would have to unlink it, so such a wait re-checks its scope in short slices instead.

<div class="ref-item" id="std-rt-cancel_scope_state"><a class="ref-name" href="#std-rt-cancel_scope_state">std.rt.cancel_scope_state</a></div>

```blood sig
pub fn std.rt.cancel_scope_state() -> u8
```

Whether the calling thread runs inside a task scope ([`std.rt.exchange_scope`](std-tasks.html#std-rt-exchange_scope)'s token), and whether that scope or an enclosing one is cancelled.

<div class="ref-item" id="std-rt-cancel_wait_futex_node"><a class="ref-name" href="#std-rt-cancel_wait_futex_node">std.rt.cancel_wait_futex_node</a></div>

```blood sig
pub fn std.rt.cancel_wait_futex_node(futex_u32_addr: u64) -> CancelWaitNode
```

Std-realm cancellation wait primitives shared with `std.sync.Channel` (`0 B` heap).

<div class="ref-item" id="std-rt-cancel_wait_register"><a class="ref-name" href="#std-rt-cancel_wait_register">std.rt.cancel_wait_register</a></div>

```blood sig
pub fn std.rt.cancel_wait_register(tok: CancelToken, node: CancelWaitNode) -> bool
```

<div class="ref-item" id="std-rt-cancel_wait_unregister"><a class="ref-name" href="#std-rt-cancel_wait_unregister">std.rt.cancel_wait_unregister</a></div>

```blood sig
pub fn std.rt.cancel_wait_unregister(node: CancelWaitNode)
```

Idempotent: unlinks `node` in O(1) if it is still on its hub, waits out a fire still waking it, then takes it off this thread's trap-unwind chain (last, so a trap mid-unlink still finds it).

<div class="ref-item" id="std-rt-cancel_wait_unwind"><a class="ref-name" href="#std-rt-cancel_wait_unwind">std.rt.cancel_wait_unwind</a></div>

```blood sig
pub fn std.rt.cancel_wait_unwind()
```

Host trap recovery (`std.rt.scope_unwind`): `@__blood_export_unwind` has already lowered `TLS_EXPORT_DEPTH` below the frame it pops, so every chained node tagged deeper sits in a dead frame whose `defer` never ran.

<div class="ref-item" id="std-rt-exchange_scope"><a class="ref-name" href="#std-rt-exchange_scope">std.rt.exchange_scope</a></div>

```blood sig
pub fn std.rt.exchange_scope(next: Option<CancelToken>) -> CancelToken
```

This thread's (in the VM, this fiber's) dynamic cancellation chain.

<div class="ref-item" id="std-rt-fibers_active"><a class="ref-name" href="#std-rt-fibers_active">std.rt.fibers_active</a></div>

```blood sig
pub fn std.rt.fibers_active() -> bool
```

Whether execution runs on the BIR VM's cooperative fiber scheduler.

<div class="ref-item" id="std-rt-fire_native_tree"><a class="ref-name" href="#std-rt-fire_native_tree">std.rt.fire_native_tree</a></div>

```blood sig
pub fn std.rt.fire_native_tree(hub_a: u64, recovering_tid: u64)
```

A trap may have interrupted this thread inside the same top-down walk.

<div class="ref-item" id="std-rt-par_worker_mask"><a class="ref-name" href="#std-rt-par_worker_mask">std.rt.par_worker_mask</a></div>

```blood sig
fn std.rt.par_worker_mask(count: u64) -> u64
```

<div class="ref-item" id="std-rt-pool_live_drain"><a class="ref-name" href="#std-rt-pool_live_drain">std.rt.pool_live_drain</a></div>

```blood sig
pub fn std.rt.pool_live_drain(live_addr: u64) -> u8
```

Waits until the `PoolTasks` scope at `live_addr` has no child left, trapped or not, then clears the trap bit on `live_addr` alone (not any enclosing or child scope word) so this scope's exit does not re-raise it: that trap, `0` when none.

<div class="ref-item" id="std-rt-pool_live_state"><a class="ref-name" href="#std-rt-pool_live_state">std.rt.pool_live_state</a></div>

```blood sig
pub fn std.rt.pool_live_state(live_addr: u64) -> (u64, u8)
```

The live word of the `PoolTasks` scope at `live_addr` (a task's `Task.id`): its live children and the first trap one of them recorded (`0` when none has), so an owner waiting on its children's messages tells a trapped child from a slow one.

<div class="ref-item" id="std-rt-pool_task_drop_drained"><a class="ref-name" href="#std-rt-pool_task_drop_drained">std.rt.pool_task_drop_drained</a></div>

```blood sig
pub fn std.rt.pool_task_drop_drained(move t: Task<(), NoError>) needs { Tasks }
```

Retires a task forked with `fork { ..

<div class="ref-item" id="std-rt-pool_task_try_reap"><a class="ref-name" href="#std-rt-pool_task_try_reap">std.rt.pool_task_try_reap</a></div>

```blood sig
pub fn std.rt.pool_task_try_reap(move t: Task<(), NoError>) -> Option<Task<(), NoError>>
```

A task forked with `fork { ..

<div class="ref-item" id="std-rt-recover_cancel_hub"><a class="ref-name" href="#std-rt-recover_cancel_hub">std.rt.recover_cancel_hub</a></div>

```blood sig
pub fn std.rt.recover_cancel_hub(addr: u64)
```

<div class="ref-item" id="std-rt-recover_hub_slot"><a class="ref-name" href="#std-rt-recover_hub_slot">std.rt.recover_hub_slot</a></div>

```blood sig
fn std.rt.recover_hub_slot(hs: CancelHubSlot)
```

hand: re-borrow until atomic reads project through a view.

<div class="ref-item" id="std-rt-retire_cancel_hub"><a class="ref-name" href="#std-rt-retire_cancel_hub">std.rt.retire_cancel_hub</a></div>

```blood sig
pub fn std.rt.retire_cancel_hub(hs: CancelHubSlot)
```

<div class="ref-item" id="std-rt-slice_elem_mut_at"><a class="ref-name" href="#std-rt-slice_elem_mut_at">std.rt.slice_elem_mut_at</a></div>

```blood sig
pub fn std.rt.slice_elem_mut_at<T: std.Portable>(pin_addr: u64, idx: u64, f: |mut T| -> () from {})
```

Runs `f` on element `idx` of the slice pinned at `pin_addr` in place, never moving it: the caller alone holds that element until it hands `idx` on.

<div class="ref-item" id="std-rt-slice_elem_swap_at"><a class="ref-name" href="#std-rt-slice_elem_swap_at">std.rt.slice_elem_swap_at</a></div>

```blood sig
pub fn std.rt.slice_elem_swap_at<T: std.Portable + std.Storable>(pin_addr: u64, idx: u64, move val: T) -> T
```

Puts `val` in element `idx` of the slice pinned at `pin_addr` and returns what it held: the caller alone holds that element.

<div class="ref-item" id="std-rt-slice_pin_addr"><a class="ref-name" href="#std-rt-slice_pin_addr">std.rt.slice_pin_addr</a></div>

```blood sig
pub fn std.rt.slice_pin_addr<T>(pin: std.rt.SlicePin<T>) -> u64 = @intrinsic("atomic_addr")
```

The address of `pin`, a local that must outlive every task given it.

<div class="ref-item" id="std-rt-vm_wait_arm"><a class="ref-name" href="#std-rt-vm_wait_arm">std.rt.vm_wait_arm</a></div>

```blood sig
pub fn std.rt.vm_wait_arm(wake_a: u64, timeout_ns: u64) -> u64
```

Arms a virtual-clock timer fiber that wakes `wake_a` after `timeout_ns` nanoseconds unless disarmed first via [`std.rt.vm_wait_disarm`](std-tasks.html#std-rt-vm_wait_disarm).

<div class="ref-item" id="std-rt-vm_wait_disarm"><a class="ref-name" href="#std-rt-vm_wait_disarm">std.rt.vm_wait_disarm</a></div>

```blood sig
pub fn std.rt.vm_wait_disarm(cell: u64)
```

Disarms a timer from [`std.rt.vm_wait_arm`](std-tasks.html#std-rt-vm_wait_arm) and drops the waiter's reference.

<div class="ref-item" id="std-rt-vm_wait_park"><a class="ref-name" href="#std-rt-vm_wait_park">std.rt.vm_wait_park</a></div>

```blood sig
pub fn std.rt.vm_wait_park(cell: u64, wake_a: u64, expected: u32) -> bool
```

Parks the calling VM fiber on `wake_a` while `*wake_a == expected`, returning `false` without parking once the armed timer has started firing or expired.

<div class="ref-item" id="std-tasks-all_n"><a class="ref-name" href="#std-tasks-all_n">std.tasks.all_n</a></div>

```blood sig
pub fn all_n<T: std.Portable, E: std.Portable>(n: u64, max_concurrency: u64, f: |u64| -> std.Result<T, E> from {}) -> std.Result<Vec<T>, E> needs { Tasks } requires max_concurrency > 0u64
```

Runs `f(i)` for `i` in `0..n` with at most `max_concurrency` concurrent workers (clamped to `PAR_MAX_RUNS`), returning `Ok(Vec<T>)` in index order `0..n` when all succeed (`Ok([])` when `n == 0`), or the first `Err`.

<div class="ref-item" id="std-tasks-CancelSource-cancel"><a class="ref-name" href="#std-tasks-CancelSource-cancel">std.tasks.CancelSource.cancel</a></div>

```blood sig
pub fn CancelSource.cancel(s: CancelSource)
```

Marks `s` cancelled (`SCOPE_CANCELLED`) and wakes every waiter registered on its hub or any child scope nested beneath its token.

<div class="ref-item" id="std-tasks-CancelSource-close"><a class="ref-name" href="#std-tasks-CancelSource-close">std.tasks.CancelSource.close</a></div>

```blood sig
pub fn CancelSource.close(move s: CancelSource)
```

Consumes `s`, decrementing its atomic reference count without cancelling the source.

<div class="ref-item" id="std-tasks-CancelSource-is_cancelled"><a class="ref-name" href="#std-tasks-CancelSource-is_cancelled">std.tasks.CancelSource.is_cancelled</a></div>

```blood sig
pub fn CancelSource.is_cancelled(s: CancelSource) -> bool
```

Returns `true` once `s` has been cancelled (via `CancelSource.cancel` or `CancelToken.cancel` on a borrowed token).

<div class="ref-item" id="std-tasks-CancelSource-new"><a class="ref-name" href="#std-tasks-CancelSource-new">std.tasks.CancelSource.new</a></div>

```blood sig
pub fn CancelSource.new() -> CancelSource
```

Allocates a new, uncancelled standalone `CancelSource` with reference count `1`.

<div class="ref-item" id="std-tasks-CancelSource-share"><a class="ref-name" href="#std-tasks-CancelSource-share">std.tasks.CancelSource.share</a></div>

```blood sig
pub fn CancelSource.share(s: CancelSource) -> CancelSource
```

Returns another owning handle to the same `CancelSource` by incrementing its atomic reference count.

<div class="ref-item" id="std-tasks-CancelSource-token"><a class="ref-name" href="#std-tasks-CancelSource-token">std.tasks.CancelSource.token</a></div>

```blood sig
pub fn CancelSource.token(s: CancelSource) -> CancelToken from { s }
```

Borrows a `CancelToken` tied statically to `s` (`from { s }`).

<div class="ref-item" id="std-tasks-CancelToken-cancel"><a class="ref-name" href="#std-tasks-CancelToken-cancel">std.tasks.CancelToken.cancel</a></div>

```blood sig
pub fn CancelToken.cancel(tok: CancelToken) needs { Tasks }
```

<div class="ref-item" id="std-tasks-CancelToken-is_cancelled"><a class="ref-name" href="#std-tasks-CancelToken-is_cancelled">std.tasks.CancelToken.is_cancelled</a></div>

```blood sig
pub fn CancelToken.is_cancelled(tok: CancelToken) -> bool needs { Tasks }
```

<div class="ref-item" id="std-tasks-CancelToken-wait"><a class="ref-name" href="#std-tasks-CancelToken-wait">std.tasks.CancelToken.wait</a></div>

```blood sig
pub fn CancelToken.wait(tok: CancelToken) needs { Tasks }
```

Parks without spinning until `tok` (or an enclosing parent scope) is cancelled.

<div class="ref-item" id="std-tasks-CancelToken-wait_timeout"><a class="ref-name" href="#std-tasks-CancelToken-wait_timeout">std.tasks.CancelToken.wait_timeout</a></div>

```blood sig
pub fn CancelToken.wait_timeout(tok: CancelToken, timeout_ns: u64) -> bool needs { Tasks }
```

Parks up to `timeout_ns` nanoseconds waiting for `tok` to be cancelled, returning `true` if cancelled or `false` on timeout (`0` FDs; `0 B` heap natively; under VM fibers parks on a local wait word raced against a virtual-clock timer fiber so cancellation wakes promptly).

<div class="ref-item" id="std-tasks-fiber_join"><a class="ref-name" href="#std-tasks-fiber_join">std.tasks.fiber_join</a></div>

```blood sig
pub fn fiber_join(id: u64)
```

Waits until fiber `id` has run to the end.

<div class="ref-item" id="std-tasks-fiber_now"><a class="ref-name" href="#std-tasks-fiber_now">std.tasks.fiber_now</a></div>

```blood sig
pub fn fiber_now() -> u64
```

The VM's virtual clock in nanoseconds; 0 natively.

<div class="ref-item" id="std-tasks-fiber_seed"><a class="ref-name" href="#std-tasks-fiber_seed">std.tasks.fiber_seed</a></div>

```blood sig
pub fn fiber_seed(seed: u64)
```

Seeds the VM's schedule: one seed replays one interleaving.

<div class="ref-item" id="std-tasks-fiber_sleep"><a class="ref-name" href="#std-tasks-fiber_sleep">std.tasks.fiber_sleep</a></div>

```blood sig
pub fn fiber_sleep(ns: u64)
```

Parks this fiber for `ns` of virtual time; the VM's clock jumps to the earliest sleeper once no fiber can run.

<div class="ref-item" id="std-tasks-fiber_spawn"><a class="ref-name" href="#std-tasks-fiber_spawn">std.tasks.fiber_spawn</a></div>

```blood sig
pub fn fiber_spawn(job: || -> ()) -> u64
```

The VM's cooperative fibers (`src/eval/vm_fibers.blood`) serve these calls in place of their bodies, which are what a native run does: `fiber_spawn` runs `job` to the end and answers 0.

<div class="ref-item" id="std-tasks-fiber_yield"><a class="ref-name" href="#std-tasks-fiber_yield">std.tasks.fiber_yield</a></div>

```blood sig
pub fn fiber_yield()
```

<div class="ref-item" id="std-tasks-for_n_bounded"><a class="ref-name" href="#std-tasks-for_n_bounded">std.tasks.for_n_bounded</a></div>

```blood sig
pub fn for_n_bounded<T: std.Portable>(n: u64, max_concurrency: u64, f: |u64| -> T from {}) -> Vec<T> needs { Tasks } requires max_concurrency > 0u64
```

Runs `f(i)` for every `i` in `0..n` with at most `max_concurrency` concurrent workers (clamped to `PAR_MAX_RUNS`), returning results in index order `0..n`.

<div class="ref-item" id="std-tasks-for_n_unordered"><a class="ref-name" href="#std-tasks-for_n_unordered">std.tasks.for_n_unordered</a></div>

```blood sig
pub fn for_n_unordered(n: u64, max_concurrency: u64, f: |u64| -> () from {}) needs { Tasks } requires max_concurrency > 0u64
```

Runs side-effecting `f(i)` for `i` in `0..n` with at most `max_concurrency` concurrent workers (clamped to `PAR_MAX_RUNS`).

<div class="ref-item" id="std-tasks-job_id"><a class="ref-name" href="#std-tasks-job_id">std.tasks.job_id</a></div>

```blood sig
pub fn job_id() -> u64
```

The running job's process-unique, stable, non-zero execution id, distinct across concurrent, helped, and inline-fallback jobs on the same OS thread (and across cooperative VM fibers).

<div class="ref-item" id="std-tasks-par_for"><a class="ref-name" href="#std-tasks-par_for">std.tasks.par_for</a></div>

```blood sig
pub fn par_for<T>(items: [T], f: |T| -> () from {}) needs { Tasks }
```

`par_map` without a result block.

<div class="ref-item" id="std-tasks-par_for_chunks_mut"><a class="ref-name" href="#std-tasks-par_for_chunks_mut">std.tasks.par_for_chunks_mut</a></div>

```blood sig
pub fn par_for_chunks_mut<T: std.Portable>(mut items: [T], chunk_len: u64, f: |u64, mut [T]| -> () from {}) needs { Tasks }
```

Splits `items` into provably disjoint contiguous mutable sub-slices of `chunk_len` elements (the last chunk shorter when `items.len` is not a multiple) and runs `f(chunk_idx, mut chunk)` in parallel across `Tasks` workers using dynamic atomic work-stealing over chunks.

<div class="ref-item" id="std-tasks-par_map"><a class="ref-name" href="#std-tasks-par_map">std.tasks.par_map</a></div>

```blood sig
pub fn par_map<T: ?Discard, U>(items: [T], f: |T| -> U from {}) -> Vec<U> needs { Tasks }
```

`f` over every item, results in `items` order, the items split into one run per thread (`Tasks.width()`), the calling thread running its share: one heap block (the result) and no other allocation.

<div class="ref-item" id="std-tasks-par_map_dynamic"><a class="ref-name" href="#std-tasks-par_map_dynamic">std.tasks.par_map_dynamic</a></div>

```blood sig
pub fn par_map_dynamic<T: std.Shareable, U: std.Portable>(items: [T], chunk_len: u64, f: |T| -> U from {}) -> Vec<U> needs { Tasks }
```

Work-stealing `par_map` over `chunk_len`-sized tiles using a shared atomic tile counter so heterogeneous cores can share work.

<div class="ref-item" id="std-tasks-parallel_for"><a class="ref-name" href="#std-tasks-parallel_for">std.tasks.parallel_for</a></div>

```blood sig
pub fn parallel_for(workers: u64, f: |u64| -> () from {}) needs { Tasks }
```

Runs `f(i)` exactly once for every worker index `i` in `0..workers`, split into `min(workers, PAR_MAX_RUNS)` contiguous runs: run 0 (worker `0`, alone up to `PAR_MAX_RUNS` workers) on the calling thread, runs 1..

<div class="ref-item" id="std-tasks-race_n_ok"><a class="ref-name" href="#std-tasks-race_n_ok">std.tasks.race_n_ok</a></div>

```blood sig
pub fn race_n_ok<T: std.Portable, E: std.Portable>(n: u64, max_concurrency: u64, f: |u64| -> std.Result<T, E> from {}) -> std.Result<T, E> needs { Tasks } requires n > 0u64 && max_concurrency > 0u64
```

Races `f(i)` for `i` in `0..n` with at most `max_concurrency` concurrent workers (clamped to `PAR_MAX_RUNS`), returning the first `Ok` or, when every index fails, the lowest-index `Err` (matching `race_ok`'s source-order rule).

<div class="ref-item" id="std-tasks-run_workers"><a class="ref-name" href="#std-tasks-run_workers">std.tasks.run_workers</a></div>

```blood sig
pub fn run_workers<T>(workers: u64, run_one: |u64| -> T from {}) -> Vec<T> needs { Tasks }
```

Runs `run_one(i)` exactly once for every worker index `i` in `0..workers`, returning results in index order `0..workers`.

<div class="ref-item" id="std-tasks-scope_cancelled"><a class="ref-name" href="#std-tasks-scope_cancelled">std.tasks.scope_cancelled</a></div>

```blood sig
pub fn scope_cancelled() -> bool
```

Whether the calling thread runs inside a cancelled native task scope (or has a cancelled ancestor scope), matching [`std.rt.cancel_scope_state`](std-tasks.html#std-rt-cancel_scope_state), [`std.sync.wait_any`](std-sync.html#std-sync-wait_any), and [`std.sys.Poll.Live`](std-sys.html#std-sys-Poll-Live).

<div class="ref-item" id="std-tasks-scope_token"><a class="ref-name" href="#std-tasks-scope_token">std.tasks.scope_token</a></div>

```blood sig
pub fn scope_token() -> CancelToken needs { Tasks }
```

Returns the innermost enclosing `scope { ...

<div class="ref-item" id="std-tasks-scope_watches"><a class="ref-name" href="#std-tasks-scope_watches">std.tasks.scope_watches</a></div>

```blood sig
pub fn scope_watches(tok: CancelToken) -> bool
```

True when `tok` belongs to the calling thread's active native scope or an ancestor scope (so [`std.sys.Poll.Live`](std-sys.html#std-sys-Poll-Live) `wait` wakes promptly when `tok` is cancelled, including through native `Tasks.Deterministic`, via its armed wake node or bounded 20 ms slices inside `@export` or when no wake channel can be opened).

<div class="ref-item" id="std-tasks-ScopeFrame-token"><a class="ref-name" href="#std-tasks-ScopeFrame-token">std.tasks.ScopeFrame.token</a></div>

```blood sig
pub fn ScopeFrame.token(f: ScopeFrame) -> CancelToken
```

<div class="ref-item" id="std-tasks-sleep"><a class="ref-name" href="#std-tasks-sleep">std.tasks.sleep</a></div>

```blood sig
pub fn sleep(d: std.time.Duration) needs { Tasks } fails { Cancelled }
```

Sleeps for `d`, failing `Cancelled` if the calling thread's current scope (or an enclosing scope) is already cancelled or is cancelled before `d` elapses.

<div class="ref-item" id="std-tasks-Task-cancel"><a class="ref-name" href="#std-tasks-Task-cancel">std.tasks.Task.cancel</a></div>

```blood sig
pub fn Task.cancel<T, E>(move t: Task<T, E>) needs { Tasks }
```

Cancels the task: it flips its scope's cancel flag (the runtime's one cancellation domain) and never joins, because a fiber blocked on a channel or a sleep cannot be interrupted.

<div class="ref-item" id="std-tasks-Task-id"><a class="ref-name" href="#std-tasks-Task-id">std.tasks.Task.id</a></div>

```blood sig
pub fn Task.id<T: ?Discard, E>(t: Task<T, E>) -> u64
```

<div class="ref-item" id="std-tasks-Task-join"><a class="ref-name" href="#std-tasks-Task-join">std.tasks.Task.join</a></div>

```blood sig
pub fn Task.join<T: ?Discard, E>(move t: Task<T, E>) -> std.Result<T, E> needs { Tasks }
```

Waits for the task and returns its outcome.

<div class="ref-item" id="std-tasks-Task-join_ok"><a class="ref-name" href="#std-tasks-Task-join_ok">std.tasks.Task.join_ok</a></div>

```blood sig
pub fn Task.join_ok<T: ?Discard>(move t: Task<T, NoError>) -> T needs { Tasks }
```

Waits for an infallible task and returns its value directly.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for Cancelled</code> <code>std.Eq for CancelToken</code> <code>std.Eq for NoError</code> <code>std.Eq for TaskCell</code> <code>std.Eq for Timeout</code> <code>std.Show for Cancelled</code> <code>std.Show for NoError</code> <code>std.Show for Timeout</code></p>


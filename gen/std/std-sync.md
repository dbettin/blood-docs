---
title: std/sync
description: Shared, Mutex, Channel, atomics and other synchronization.
---

`std/sync` has 221 public items in blood 0.0.24. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="std-cell-Cell"><a class="ref-name" href="#std-cell-Cell">std.cell.Cell</a><a class="ref-of" href="#of-std-cell-Cell">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/cell.blood#L25" target="_blank" rel="noopener" title="std.cell.Cell on GitHub">std/sync/cell.blood ↗</a></div>

```blood sig
pub struct Cell<T>
```

Inline, movable, single-threaded mutable memory location holding a `T: std.Copy + std.Storable`.

<div class="ref-members" id="of-std-cell-Cell">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-cell-Cell-get" data-of="std.cell.Cell"><a class="ref-name" href="#std-cell-Cell-get">std.cell.Cell.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/cell.blood#L40" target="_blank" rel="noopener" title="std.cell.Cell.get on GitHub">std/sync/cell.blood ↗</a></div>

```blood sig
pub fn Cell.get<T: std.Copy + std.Storable>(c: Cell<T>) -> T
```

Returns a copy of the contained value via a plain unsynchronized load.

<div class="ref-item" id="std-cell-Cell-into_inner" data-of="std.cell.Cell"><a class="ref-name" href="#std-cell-Cell-into_inner">std.cell.Cell.into_inner</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/cell.blood#L60" target="_blank" rel="noopener" title="std.cell.Cell.into_inner on GitHub">std/sync/cell.blood ↗</a></div>

```blood sig
pub fn Cell.into_inner<T: std.Copy + std.Storable>(move c: Cell<T>) -> T = @intrinsic("atomic_into_inner")
```

Consumes `c` and returns the contained value.

<div class="ref-item" id="std-cell-Cell-new" data-of="std.cell.Cell"><a class="ref-name" href="#std-cell-Cell-new">std.cell.Cell.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/cell.blood#L34" target="_blank" rel="noopener" title="std.cell.Cell.new on GitHub">std/sync/cell.blood ↗</a></div>

```blood sig
pub fn Cell.new<T: std.Copy + std.Storable>(move value: T) -> Cell<T>
```

Creates a new `Cell` initialized with `value` (zero heap allocations).

<div class="ref-item" id="std-cell-Cell-replace" data-of="std.cell.Cell"><a class="ref-name" href="#std-cell-Cell-replace">std.cell.Cell.replace</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/cell.blood#L52" target="_blank" rel="noopener" title="std.cell.Cell.replace on GitHub">std/sync/cell.blood ↗</a></div>

```blood sig
pub fn Cell.replace<T: std.Copy + std.Storable>(c: Cell<T>, move value: T) -> T
```

Stores `value` into `c` and returns the previous value.

<div class="ref-item" id="std-cell-Cell-set" data-of="std.cell.Cell"><a class="ref-name" href="#std-cell-Cell-set">std.cell.Cell.set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/cell.blood#L46" target="_blank" rel="noopener" title="std.cell.Cell.set on GitHub">std/sync/cell.blood ↗</a></div>

```blood sig
pub fn Cell.set<T: std.Copy + std.Storable>(c: Cell<T>, move value: T)
```

Replaces the contained value with `value` via a plain unsynchronized store.

</div>

<div class="ref-item" id="std-Pinned"><a class="ref-name" href="#std-Pinned">std.Pinned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/pinned.blood#L9" target="_blank" rel="noopener" title="std.Pinned on GitHub">std/sync/pinned.blood ↗</a></div>

```blood sig
pub struct Pinned
```

<div class="ref-item" id="std-rt-BorrowBacking"><a class="ref-name" href="#std-rt-BorrowBacking">std.rt.BorrowBacking</a><a class="ref-of" href="#of-std-rt-BorrowBacking">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/shared.blood#L45" target="_blank" rel="noopener" title="std.rt.BorrowBacking on GitHub">std/sync/shared.blood ↗</a></div>

```blood sig
pub struct std.rt.BorrowBacking<T>
```

A `Vec`'s items as [`std.rt.borrow_backing_at`](std-sync.html#std-rt-borrow_backing_at) lends them: where the first one lives and
how many there are. Sealed (std realm, Law S3/S4): [`std.rt.vec_backing`](std-sync.html#std-rt-vec_backing) is the only way to
fill one and [`std.rt.empty_backing`](std-sync.html#std-rt-empty_backing) the only empty one, so no caller mints a backing from
an integer, and its address never leaves `std.rt`.

<div class="ref-members" id="of-std-rt-BorrowBacking">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-rt-BorrowBacking-len" data-of="std.rt.BorrowBacking"><a class="ref-name" href="#std-rt-BorrowBacking-len">std.rt.BorrowBacking.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/shared.blood#L61" target="_blank" rel="noopener" title="std.rt.BorrowBacking.len on GitHub">std/sync/shared.blood ↗</a></div>

```blood sig
pub fn std.rt.BorrowBacking.len<T: ?Discard>(b: std.rt.BorrowBacking<T>) -> u64
```

How many items `b` lends: zero for [`std.rt.empty_backing`](std-sync.html#std-rt-empty_backing).

<div class="ref-item" id="std-rt-BorrowBacking-same" data-of="std.rt.BorrowBacking"><a class="ref-name" href="#std-rt-BorrowBacking-same">std.rt.BorrowBacking.same</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/shared.blood#L64" target="_blank" rel="noopener" title="std.rt.BorrowBacking.same on GitHub">std/sync/shared.blood ↗</a></div>

```blood sig
pub fn std.rt.BorrowBacking.same<T: ?Discard>(a: std.rt.BorrowBacking<T>, b: std.rt.BorrowBacking<T>) -> bool
```

Whether `a` and `b` lend the same items.

</div>

<div class="ref-item" id="std-sync-Atomic"><a class="ref-name" href="#std-sync-Atomic">std.sync.Atomic</a><a class="ref-of" href="#of-std-sync-Atomic">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/atomic.blood#L15" target="_blank" rel="noopener" title="std.sync.Atomic on GitHub">std/sync/atomic.blood ↗</a></div>

```blood sig
pub struct Atomic<T>
```

Inline, movable atomic cell (`Portable + Shareable` for `T: Portable + Shareable`). Supported
`T`: `u8`, `i8`, `u16`, `i16`, `u32`, `i32`, `u64`, `i64`, `bool`.
`@interior_mut`: every thread holding a view of one writes its bytes, so a read or `mut`
parameter of it is emitted as a plain `ptr`, never `readonly` or `noalias`, and `.clone()` is
refused. Affine, not `linear`: a scalar cell owns nothing, so one (or a
`Vec<Atomic<T>>`) drops at scope exit with no element walk; `into_inner` still reads it out.

<div class="ref-members" id="of-std-sync-Atomic">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sync-Atomic-compare_exchange" data-of="std.sync.Atomic"><a class="ref-name" href="#std-sync-Atomic-compare_exchange">std.sync.Atomic.compare_exchange</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/atomic.blood#L24" target="_blank" rel="noopener" title="std.sync.Atomic.compare_exchange on GitHub">std/sync/atomic.blood ↗</a></div>

```blood sig
pub fn Atomic.compare_exchange<T: std.Copy>(a: Atomic<T>, expected: T, desired: T, ok: Ordering, fail_order: Ordering) -> (T, bool) = @intrinsic("atomic_compare_exchange")
```

Stores `desired` if the value is still `expected`. Returns the value it found and whether it
stored.

<div class="ref-item" id="std-sync-Atomic-fetch_add" data-of="std.sync.Atomic"><a class="ref-name" href="#std-sync-Atomic-fetch_add">std.sync.Atomic.fetch_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/atomic.blood#L25" target="_blank" rel="noopener" title="std.sync.Atomic.fetch_add on GitHub">std/sync/atomic.blood ↗</a></div>

```blood sig
pub fn Atomic.fetch_add<T: std.Copy>(a: Atomic<T>, val: T, order: Ordering) -> T = @intrinsic("atomic_fetch_add")
```

<div class="ref-item" id="std-sync-Atomic-fetch_and" data-of="std.sync.Atomic"><a class="ref-name" href="#std-sync-Atomic-fetch_and">std.sync.Atomic.fetch_and</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/atomic.blood#L27" target="_blank" rel="noopener" title="std.sync.Atomic.fetch_and on GitHub">std/sync/atomic.blood ↗</a></div>

```blood sig
pub fn Atomic.fetch_and<T: std.Copy>(a: Atomic<T>, val: T, order: Ordering) -> T = @intrinsic("atomic_fetch_and")
```

<div class="ref-item" id="std-sync-Atomic-fetch_or" data-of="std.sync.Atomic"><a class="ref-name" href="#std-sync-Atomic-fetch_or">std.sync.Atomic.fetch_or</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/atomic.blood#L28" target="_blank" rel="noopener" title="std.sync.Atomic.fetch_or on GitHub">std/sync/atomic.blood ↗</a></div>

```blood sig
pub fn Atomic.fetch_or<T: std.Copy>(a: Atomic<T>, val: T, order: Ordering) -> T = @intrinsic("atomic_fetch_or")
```

<div class="ref-item" id="std-sync-Atomic-fetch_sub" data-of="std.sync.Atomic"><a class="ref-name" href="#std-sync-Atomic-fetch_sub">std.sync.Atomic.fetch_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/atomic.blood#L26" target="_blank" rel="noopener" title="std.sync.Atomic.fetch_sub on GitHub">std/sync/atomic.blood ↗</a></div>

```blood sig
pub fn Atomic.fetch_sub<T: std.Copy>(a: Atomic<T>, val: T, order: Ordering) -> T = @intrinsic("atomic_fetch_sub")
```

<div class="ref-item" id="std-sync-Atomic-into_inner" data-of="std.sync.Atomic"><a class="ref-name" href="#std-sync-Atomic-into_inner">std.sync.Atomic.into_inner</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/atomic.blood#L18" target="_blank" rel="noopener" title="std.sync.Atomic.into_inner on GitHub">std/sync/atomic.blood ↗</a></div>

```blood sig
pub fn Atomic.into_inner<T: std.Copy>(move a: Atomic<T>) -> T = @intrinsic("atomic_into_inner")
```

<div class="ref-item" id="std-sync-Atomic-load" data-of="std.sync.Atomic"><a class="ref-name" href="#std-sync-Atomic-load">std.sync.Atomic.load</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/atomic.blood#L19" target="_blank" rel="noopener" title="std.sync.Atomic.load on GitHub">std/sync/atomic.blood ↗</a></div>

```blood sig
pub fn Atomic.load<T: std.Copy>(a: Atomic<T>, order: Ordering) -> T = @intrinsic("atomic_load")
```

<div class="ref-item" id="std-sync-Atomic-new" data-of="std.sync.Atomic"><a class="ref-name" href="#std-sync-Atomic-new">std.sync.Atomic.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/atomic.blood#L17" target="_blank" rel="noopener" title="std.sync.Atomic.new on GitHub">std/sync/atomic.blood ↗</a></div>

```blood sig
pub fn Atomic.new<T: std.Copy>(move v: T) -> Atomic<T>
```

<div class="ref-item" id="std-sync-Atomic-store" data-of="std.sync.Atomic"><a class="ref-name" href="#std-sync-Atomic-store">std.sync.Atomic.store</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/atomic.blood#L20" target="_blank" rel="noopener" title="std.sync.Atomic.store on GitHub">std/sync/atomic.blood ↗</a></div>

```blood sig
pub fn Atomic.store<T: std.Copy>(a: Atomic<T>, val: T, order: Ordering) = @intrinsic("atomic_store")
```

<div class="ref-item" id="std-sync-Atomic-swap" data-of="std.sync.Atomic"><a class="ref-name" href="#std-sync-Atomic-swap">std.sync.Atomic.swap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/atomic.blood#L21" target="_blank" rel="noopener" title="std.sync.Atomic.swap on GitHub">std/sync/atomic.blood ↗</a></div>

```blood sig
pub fn Atomic.swap<T: std.Copy>(a: Atomic<T>, val: T, order: Ordering) -> T = @intrinsic("atomic_swap")
```

</div>

<div class="ref-item" id="std-sync-Barrier"><a class="ref-name" href="#std-sync-Barrier">std.sync.Barrier</a><a class="ref-of" href="#of-std-sync-Barrier">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/barrier.blood#L44" target="_blank" rel="noopener" title="std.sync.Barrier on GitHub">std/sync/barrier.blood ↗</a></div>

```blood sig
pub struct Barrier
```

Reusable generation-based barrier for `parties` cooperating tasks.

<div class="ref-members" id="of-std-sync-Barrier">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sync-Barrier-new" data-of="std.sync.Barrier"><a class="ref-name" href="#std-sync-Barrier-new">std.sync.Barrier.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/barrier.blood#L59" target="_blank" rel="noopener" title="std.sync.Barrier.new on GitHub">std/sync/barrier.blood ↗</a></div>

```blood sig
pub fn Barrier.new(parties: u64) -> Barrier requires parties > 0u64
```

Creates a `Barrier` synchronizing `parties` callers per generation. Traps when `parties == 0`.

<div class="ref-item" id="std-sync-Barrier-parties" data-of="std.sync.Barrier"><a class="ref-name" href="#std-sync-Barrier-parties">std.sync.Barrier.parties</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/barrier.blood#L72" target="_blank" rel="noopener" title="std.sync.Barrier.parties on GitHub">std/sync/barrier.blood ↗</a></div>

```blood sig
pub fn Barrier.parties(b: Barrier) -> u64
```

Returns the number of callers required to complete each generation.

<div class="ref-item" id="std-sync-Barrier-wait" data-of="std.sync.Barrier"><a class="ref-name" href="#std-sync-Barrier-wait">std.sync.Barrier.wait</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/barrier.blood#L153" target="_blank" rel="noopener" title="std.sync.Barrier.wait on GitHub">std/sync/barrier.blood ↗</a></div>

```blood sig
pub fn Barrier.wait(b: Barrier) -> bool
```

Blocks until all `parties` callers in the current generation have called `wait`.

Returns `true` for the single leader caller that completed the generation, and `false` for all
other callers in that generation. For a 1-party barrier, returns `true` immediately. Traps if
the barrier was poisoned by a leader trap across an `@export` boundary.

</div>

<div class="ref-item" id="std-sync-CachePadded"><a class="ref-name" href="#std-sync-CachePadded">std.sync.CachePadded</a><a class="ref-of" href="#of-std-sync-CachePadded">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/cache_padded.blood#L17" target="_blank" rel="noopener" title="std.sync.CachePadded on GitHub">std/sync/cache_padded.blood ↗</a></div>

```blood sig
pub struct CachePadded<T> { value: T }
```

`value` alone on its own `CACHE_LINE_BYTES`-aligned line(s): the struct is `@align(128)`,
so its size rounds up to a multiple of 128 and a neighbour starts on the next line. It keeps
`T`'s markers (`Copy`, `Portable`, `Shareable`, `linear`) and lends `value` like any field, so a
`CachePadded<Atomic<u64>>` is read with `p.value.load(..)`. On the stack, inline in an aligned
struct, or in a `Shared<T>` box (`std.rt.shared_off_for` + `std.rt.cell_alloc_aligned`) it
starts on a line boundary.

<div class="ref-members" id="of-std-sync-CachePadded">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sync-CachePadded-into_inner" data-of="std.sync.CachePadded"><a class="ref-name" href="#std-sync-CachePadded-into_inner">std.sync.CachePadded.into_inner</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/cache_padded.blood#L21" target="_blank" rel="noopener" title="std.sync.CachePadded.into_inner on GitHub">std/sync/cache_padded.blood ↗</a></div>

```blood sig
pub fn CachePadded.into_inner<T: ?Discard>(move p: CachePadded<T>) -> T
```

<div class="ref-item" id="std-sync-CachePadded-new" data-of="std.sync.CachePadded"><a class="ref-name" href="#std-sync-CachePadded-new">std.sync.CachePadded.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/cache_padded.blood#L19" target="_blank" rel="noopener" title="std.sync.CachePadded.new on GitHub">std/sync/cache_padded.blood ↗</a></div>

```blood sig
pub fn CachePadded.new<T: ?Discard>(move value: T) -> CachePadded<T>
```

</div>

<div class="ref-item" id="std-sync-Channel"><a class="ref-name" href="#std-sync-Channel">std.sync.Channel</a><a class="ref-of" href="#of-std-sync-Channel">17 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L177" target="_blank" rel="noopener" title="std.sync.Channel on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub linear struct Channel<T>
```

Owned thread-safe bounded (`cap > 0`) or growable (`cap == 0`) MPMC channel (one block reference).

<div class="ref-members" id="of-std-sync-Channel">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sync-Channel-close" data-of="std.sync.Channel"><a class="ref-name" href="#std-sync-Channel-close">std.sync.Channel.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L2503" target="_blank" rel="noopener" title="std.sync.Channel.close on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub fn Channel.close<T: ?Discard + std.Portable>(ch: Channel<T>)
```

<div class="ref-item" id="std-sync-Channel-close_drain" data-of="std.sync.Channel"><a class="ref-name" href="#std-sync-Channel-close_drain">std.sync.Channel.close_drain</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L2576" target="_blank" rel="noopener" title="std.sync.Channel.close_drain on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub fn Channel.close_drain<T: ?Discard + std.Portable>(move ch: Channel<T>, drop_item: |move T| -> () from { drop_item })
```

Closes `ch`, atomically drains every buffered item in FIFO order, and consumes each item with
`drop_item` so `linear` resources (`std.os.Fd`, `sqlite.Db`, reply slots) never leak on teardown.

<div class="ref-item" id="std-sync-Channel-drain" data-of="std.sync.Channel"><a class="ref-name" href="#std-sync-Channel-drain">std.sync.Channel.drain</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L2519" target="_blank" rel="noopener" title="std.sync.Channel.drain on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub fn Channel.drain<T: ?Discard + std.Portable>(ch: Channel<T>, mut out: std.Vec<T>) -> u64
```

Moves every queued item to the end of `out`, oldest first, and returns how many it moved.

<div class="ref-item" id="std-sync-Channel-into_vec" data-of="std.sync.Channel"><a class="ref-name" href="#std-sync-Channel-into_vec">std.sync.Channel.into_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L2552" target="_blank" rel="noopener" title="std.sync.Channel.into_vec on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub fn Channel.into_vec<T: ?Discard + std.Portable>(move ch: Channel<T>) -> std.Vec<T>
```

Consumes the receiver: drains the queue under the lock, closes it (live sinks then get `Closed`) and
drops the channel's reference; the block is freed by whichever of the channel and its sinks goes last.

<div class="ref-item" id="std-sync-Channel-is_closed" data-of="std.sync.Channel"><a class="ref-name" href="#std-sync-Channel-is_closed">std.sync.Channel.is_closed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L2521" target="_blank" rel="noopener" title="std.sync.Channel.is_closed on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub fn Channel.is_closed<T: ?Discard + std.Portable>(ch: Channel<T>) -> bool
```

<div class="ref-item" id="std-sync-Channel-len" data-of="std.sync.Channel"><a class="ref-name" href="#std-sync-Channel-len">std.sync.Channel.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L2520" target="_blank" rel="noopener" title="std.sync.Channel.len on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub fn Channel.len<T: ?Discard + std.Portable>(ch: Channel<T>) -> u64
```

<div class="ref-item" id="std-sync-Channel-new" data-of="std.sync.Channel"><a class="ref-name" href="#std-sync-Channel-new">std.sync.Channel.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L373" target="_blank" rel="noopener" title="std.sync.Channel.new on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub fn Channel.new<T: ?Discard + std.Portable>(cap: u64) -> Channel<T>
```

<div class="ref-item" id="std-sync-Channel-recv" data-of="std.sync.Channel"><a class="ref-name" href="#std-sync-Channel-recv">std.sync.Channel.recv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L2508" target="_blank" rel="noopener" title="std.sync.Channel.recv on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub fn Channel.recv<T: ?Discard + std.Portable>(ch: Channel<T>) -> T fails { ChannelClosed }
```

Takes the next item, waiting for one. Fails `ChannelClosed` once `ch` is empty and closed, or empty
while the calling task's scope is or gets cancelled (`Channel.is_closed` then still answers `false`).
Inside a `defer` a native `recv` or `send` waits on, whatever the scope says.

<div class="ref-item" id="std-sync-Channel-recv_timeout" data-of="std.sync.Channel"><a class="ref-name" href="#std-sync-Channel-recv_timeout">std.sync.Channel.recv_timeout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L2517" target="_blank" rel="noopener" title="std.sync.Channel.recv_timeout on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub fn Channel.recv_timeout<T: ?Discard + std.Portable>(ch: Channel<T>, timeout_ns: u64) -> std.Result<T, RecvTimeoutError>
```

Waits up to `timeout_ns` nanoseconds for the next item, returning `RecvTimeoutError.Closed`
where `Channel.recv` fails or `RecvTimeoutError.Timeout` when the deadline passes. With
`timeout_ns == 0`, returns `Timeout` without waiting for an item or a reservation to publish
when the channel is empty, a ring reservation is still in flight, or a bounded burst of
concurrent-consumer ring contention occurs (unlike `Channel.try_recv`, which keeps retrying
lost ring tickets); acquiring the queue mutex on an unringed or demoted channel can still block.
On native targets, if the monotonic clock fails (`0`), stalls, or steps backward, completed host
park slices still drain the timeout so the wait cannot hang.

<div class="ref-item" id="std-sync-Channel-release" data-of="std.sync.Channel"><a class="ref-name" href="#std-sync-Channel-release">std.sync.Channel.release</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L2587" target="_blank" rel="noopener" title="std.sync.Channel.release on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub fn Channel.release<T: std.Portable>(move ch: Channel<T>)
```

Closes `ch`, atomically drains every buffered item in FIFO order, and drops them without
allocating a buffer when the queue is empty; live sinks then receive `SendError.Closed`.
For linear (`?Discard`) payloads, use `Channel.close_drain` or `Channel.into_vec`.

<div class="ref-item" id="std-sync-Channel-send" data-of="std.sync.Channel"><a class="ref-name" href="#std-sync-Channel-send">std.sync.Channel.send</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L2502" target="_blank" rel="noopener" title="std.sync.Channel.send on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub fn Channel.send<T: ?Discard + std.Portable>(ch: Channel<T>, move item: T) -> std.Result<(), SendError<T>>
```

Waits for room, then queues `item`. Returns the item in `SendError.Closed` if `ch` is closed, or if
there is no room and the calling task's scope is or gets cancelled.

<div class="ref-item" id="std-sync-Channel-sink" data-of="std.sync.Channel"><a class="ref-name" href="#std-sync-Channel-sink">std.sync.Channel.sink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L412" target="_blank" rel="noopener" title="std.sync.Channel.sink on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub fn Channel.sink<T: ?Discard + std.Portable>(ch: Channel<T>) -> Sink<T>
```

Mints a producer handle owning one block reference. A channel starts open with zero `Sink`s
(`Channel.send` works directly); once one or more `Sink`s are minted while open, dropping
the last live `Sink` atomically closes the channel and wakes parked receivers and senders.
On an already-closed channel, returns a handle for draining buffered items without reviving
`senders` or re-firing close.

<div class="ref-item" id="std-sync-Channel-try_recv" data-of="std.sync.Channel"><a class="ref-name" href="#std-sync-Channel-try_recv">std.sync.Channel.try_recv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L2504" target="_blank" rel="noopener" title="std.sync.Channel.try_recv on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub fn Channel.try_recv<T: ?Discard + std.Portable>(ch: Channel<T>) -> std.Result<T, TryRecvError>
```

<div class="ref-item" id="std-sync-Channel-try_send" data-of="std.sync.Channel"><a class="ref-name" href="#std-sync-Channel-try_send">std.sync.Channel.try_send</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L2499" target="_blank" rel="noopener" title="std.sync.Channel.try_send on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub fn Channel.try_send<T: ?Discard + std.Portable>(ch: Channel<T>, move item: T) -> std.Result<(), SendError<T>>
```

<div class="ref-item" id="std-sync-Channel-unbounded" data-of="std.sync.Channel"><a class="ref-name" href="#std-sync-Channel-unbounded">std.sync.Channel.unbounded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L405" target="_blank" rel="noopener" title="std.sync.Channel.unbounded on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub fn Channel.unbounded<T: ?Discard + std.Portable>() -> Channel<T>
```

<div class="ref-item" id="std-sync-Channel-wake_count" data-of="std.sync.Channel"><a class="ref-name" href="#std-sync-Channel-wake_count">std.sync.Channel.wake_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L2524" target="_blank" rel="noopener" title="std.sync.Channel.wake_count on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub fn Channel.wake_count<T: ?Discard + std.Portable>(ch: Channel<T>) -> u32
```

<div class="ref-item" id="std-sync-Channel-with_receiver" data-of="std.sync.Channel"><a class="ref-name" href="#std-sync-Channel-with_receiver">std.sync.Channel.with_receiver</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L2532" target="_blank" rel="noopener" title="std.sync.Channel.with_receiver on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub fn Channel.with_receiver<T: ?Discard + std.Portable, R: ?Discard>(ch: Channel<T>, body: |Receiver<T>| -> R from { body }) -> R
```

Runs `body` with a fresh `Receiver` on `ch` and releases it afterwards. `r.share()` inside
`body` mints more receivers for other threads; each must be released. Once receivers were
minted while the channel was open, releasing the last one closes it, so senders parked on a full
bounded channel return `SendError.Closed` instead of waiting for a consumer that is gone.
Items still queued then stay for the owning `Channel` to drain (`Channel.close_drain`).

</div>

<div class="ref-item" id="std-sync-ChannelClosed"><a class="ref-name" href="#std-sync-ChannelClosed">std.sync.ChannelClosed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L25" target="_blank" rel="noopener" title="std.sync.ChannelClosed on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub struct ChannelClosed
```

<div class="ref-item" id="std-sync-ChanSource"><a class="ref-name" href="#std-sync-ChanSource">std.sync.ChanSource</a><a class="ref-of" href="#of-std-sync-ChanSource">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/io_slot.blood#L76" target="_blank" rel="noopener" title="std.sync.ChanSource on GitHub">std/sync/io_slot.blood ↗</a></div>

```blood sig
pub linear struct ChanSource<T>
```

A watched channel: the `WaitSource` to pass to `wait_any` plus this slot's own receiver
reference. `linear`: spend it with `IoSlot.remove_chan` on the slot that minted it, which
hands back any item a wait moved into it.

<div class="ref-members" id="of-std-sync-ChanSource">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sync-ChanSource-source" data-of="std.sync.ChanSource"><a class="ref-name" href="#std-sync-ChanSource-source">std.sync.ChanSource.source</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/io_slot.blood#L318" target="_blank" rel="noopener" title="std.sync.ChanSource.source on GitHub">std/sync/io_slot.blood ↗</a></div>

```blood sig
pub fn ChanSource.source<T: ?Discard + std.Portable>(c: ChanSource<T>) -> WaitSource
```

The handle to pass to `wait_any` for this channel.

</div>

<div class="ref-item" id="std-sync-InboxSignal"><a class="ref-name" href="#std-sync-InboxSignal">std.sync.InboxSignal</a><a class="ref-of" href="#of-std-sync-InboxSignal">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/io_slot.blood#L85" target="_blank" rel="noopener" title="std.sync.InboxSignal on GitHub">std/sync/io_slot.blood ↗</a></div>

```blood sig
pub struct InboxSignal
```

A cross-thread handle that fires one inbox source: `Portable` and `Shareable` through its sealed
[`std.rt.AtomicCell`](std-sys.html#std-rt-AtomicCell) (one reference to the inbox's cell), non-copy and non-discard, so every
handle is spent with `InboxSignal.release`; `InboxSignal.share` mints another. Firing an
inbox the slot has since removed (or closed) is a no-op.

<div class="ref-members" id="of-std-sync-InboxSignal">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sync-InboxSignal-is_closed" data-of="std.sync.InboxSignal"><a class="ref-name" href="#std-sync-InboxSignal-is_closed">std.sync.InboxSignal.is_closed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/io_slot.blood#L234" target="_blank" rel="noopener" title="std.sync.InboxSignal.is_closed on GitHub">std/sync/io_slot.blood ↗</a></div>

```blood sig
pub fn InboxSignal.is_closed(sig: InboxSignal) -> bool
```

Whether the inbox behind `sig` has been removed from its slot (or the slot closed).

<div class="ref-item" id="std-sync-InboxSignal-release" data-of="std.sync.InboxSignal"><a class="ref-name" href="#std-sync-InboxSignal-release">std.sync.InboxSignal.release</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/io_slot.blood#L239" target="_blank" rel="noopener" title="std.sync.InboxSignal.release on GitHub">std/sync/io_slot.blood ↗</a></div>

```blood sig
pub fn InboxSignal.release(move sig: InboxSignal)
```

Spends this handle; the inbox cell is freed once the slot and every handle let go of it.

<div class="ref-item" id="std-sync-InboxSignal-share" data-of="std.sync.InboxSignal"><a class="ref-name" href="#std-sync-InboxSignal-share">std.sync.InboxSignal.share</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/io_slot.blood#L231" target="_blank" rel="noopener" title="std.sync.InboxSignal.share on GitHub">std/sync/io_slot.blood ↗</a></div>

```blood sig
pub fn InboxSignal.share(sig: InboxSignal) -> InboxSignal
```

Another handle on the same inbox (one more cell reference).

<div class="ref-item" id="std-sync-InboxSignal-signal" data-of="std.sync.InboxSignal"><a class="ref-name" href="#std-sync-InboxSignal-signal">std.sync.InboxSignal.signal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/io_slot.blood#L206" target="_blank" rel="noopener" title="std.sync.InboxSignal.signal on GitHub">std/sync/io_slot.blood ↗</a></div>

```blood sig
pub fn InboxSignal.signal(sig: InboxSignal) -> bool
```

Fires the inbox: latches its signal and, if a wait has it linked, wins that wait for it and
wakes the waiter (claim-before-wake, pinned on the waiter's `firing` word until the wake is done).
`true` when this call latched a new signal (`false`: one was already pending, or the inbox is
gone). Thread-safe and allocation-free.

</div>

<div class="ref-item" id="std-sync-IoSlot"><a class="ref-name" href="#std-sync-IoSlot">std.sync.IoSlot</a><a class="ref-of" href="#of-std-sync-IoSlot">16 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/io_slot.blood#L50" target="_blank" rel="noopener" title="std.sync.IoSlot on GitHub">std/sync/io_slot.blood ↗</a></div>

```blood sig
pub linear struct IoSlot
```

A slot's sources, the queue and timers behind them, and its waiter words. See the file comment.

<div class="ref-members" id="of-std-sync-IoSlot">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sync-IoSlot-chan" data-of="std.sync.IoSlot"><a class="ref-name" href="#std-sync-IoSlot-chan">std.sync.IoSlot.chan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/io_slot.blood#L292" target="_blank" rel="noopener" title="std.sync.IoSlot.chan on GitHub">std/sync/io_slot.blood ↗</a></div>

```blood sig
pub fn IoSlot.chan<T: ?Discard + std.Portable>(mut s: IoSlot, rx: Receiver<T>) -> ChanSource<T>
```

Watches `rx`'s channel: ready while an item is queued or handed off, or once it is closed.
The source holds its own receiver reference (`rx.share()`), so the channel block outlives every
registration even if the caller releases `rx`. A wait that wins on it may move the next item
into the source's slot; take items with `IoSlot.chan_recv`.

<div class="ref-item" id="std-sync-IoSlot-chan_recv" data-of="std.sync.IoSlot"><a class="ref-name" href="#std-sync-IoSlot-chan_recv">std.sync.IoSlot.chan_recv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/io_slot.blood#L322" target="_blank" rel="noopener" title="std.sync.IoSlot.chan_recv on GitHub">std/sync/io_slot.blood ↗</a></div>

```blood sig
pub fn IoSlot.chan_recv<T: ?Discard + std.Portable>(mut s: IoSlot, c: ChanSource<T>) -> Result<T, TryRecvError>
```

Takes the next item: the one a wait moved into the source, else `try_recv` on the channel.
`c` must come from `s` (traps otherwise).

<div class="ref-item" id="std-sync-IoSlot-close" data-of="std.sync.IoSlot"><a class="ref-name" href="#std-sync-IoSlot-close">std.sync.IoSlot.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/io_slot.blood#L379" target="_blank" rel="noopener" title="std.sync.IoSlot.close on GitHub">std/sync/io_slot.blood ↗</a></div>

```blood sig
pub fn IoSlot.close(move s: IoSlot) needs { std.sys.Poll } fails { std.sys.IoError }
```

Unbinds the slot, closes every inbox (their signals become no-ops) and the readiness queue, and
frees the slot. Every `ChanSource` must be spent with `IoSlot.remove_chan` first (traps
otherwise, since only it can hand back an item a wait moved into the source).

<div class="ref-item" id="std-sync-IoSlot-contains" data-of="std.sync.IoSlot"><a class="ref-name" href="#std-sync-IoSlot-contains">std.sync.IoSlot.contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/io_slot.blood#L120" target="_blank" rel="noopener" title="std.sync.IoSlot.contains on GitHub">std/sync/io_slot.blood ↗</a></div>

```blood sig
pub fn IoSlot.contains(s: IoSlot, src: WaitSource) -> bool
```

Whether `src` names a source `s` still holds (minted here and not removed since).

<div class="ref-item" id="std-sync-IoSlot-inbox" data-of="std.sync.IoSlot"><a class="ref-name" href="#std-sync-IoSlot-inbox">std.sync.IoSlot.inbox</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/io_slot.blood#L171" target="_blank" rel="noopener" title="std.sync.IoSlot.inbox on GitHub">std/sync/io_slot.blood ↗</a></div>

```blood sig
pub fn IoSlot.inbox(mut s: IoSlot) -> WaitSource
```

An inbox: ready once something fires it through an `InboxSignal` (`IoSlot.inbox_signal`),
consumed when a wait or turn reports it.

<div class="ref-item" id="std-sync-IoSlot-inbox_signal" data-of="std.sync.IoSlot"><a class="ref-name" href="#std-sync-IoSlot-inbox_signal">std.sync.IoSlot.inbox_signal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/io_slot.blood#L188" target="_blank" rel="noopener" title="std.sync.IoSlot.inbox_signal on GitHub">std/sync/io_slot.blood ↗</a></div>

```blood sig
pub fn IoSlot.inbox_signal(s: IoSlot, src: WaitSource) -> Option<InboxSignal>
```

A new `InboxSignal` for inbox `src`, or `None` if `src` is not an inbox `s` holds.

<div class="ref-item" id="std-sync-IoSlot-io" data-of="std.sync.IoSlot"><a class="ref-name" href="#std-sync-IoSlot-io">std.sync.IoSlot.io</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/io_slot.blood#L124" target="_blank" rel="noopener" title="std.sync.IoSlot.io on GitHub">std/sync/io_slot.blood ↗</a></div>

```blood sig
pub fn IoSlot.io(mut s: IoSlot, fd: std.os.BorrowedFd, interest: std.sys.Interest) -> WaitSource needs { std.sys.Poll } fails { std.sys.IoError }
```

Watches borrowed descriptor `fd` for `interest`, opening the slot's readiness queue on first use. Remove the source
before closing `fd`.

<div class="ref-item" id="std-sync-IoSlot-is_bound" data-of="std.sync.IoSlot"><a class="ref-name" href="#std-sync-IoSlot-is_bound">std.sync.IoSlot.is_bound</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/io_slot.blood#L416" target="_blank" rel="noopener" title="std.sync.IoSlot.is_bound on GitHub">std/sync/io_slot.blood ↗</a></div>

```blood sig
pub fn IoSlot.is_bound(s: IoSlot) -> bool
```

Whether `s` is bound to a pool worker.

<div class="ref-item" id="std-sync-IoSlot-len" data-of="std.sync.IoSlot"><a class="ref-name" href="#std-sync-IoSlot-len">std.sync.IoSlot.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/io_slot.blood#L117" target="_blank" rel="noopener" title="std.sync.IoSlot.len on GitHub">std/sync/io_slot.blood ↗</a></div>

```blood sig
pub fn IoSlot.len(s: IoSlot) -> u64
```

How many sources `s` holds.

<div class="ref-item" id="std-sync-IoSlot-new" data-of="std.sync.IoSlot"><a class="ref-name" href="#std-sync-IoSlot-new">std.sync.IoSlot.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/io_slot.blood#L103" target="_blank" rel="noopener" title="std.sync.IoSlot.new on GitHub">std/sync/io_slot.blood ↗</a></div>

```blood sig
pub fn IoSlot.new() -> IoSlot
```

An empty slot: no source, no readiness queue, no heap beyond its two waiter words.

<div class="ref-item" id="std-sync-IoSlot-remove" data-of="std.sync.IoSlot"><a class="ref-name" href="#std-sync-IoSlot-remove">std.sync.IoSlot.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/io_slot.blood#L359" target="_blank" rel="noopener" title="std.sync.IoSlot.remove on GitHub">std/sync/io_slot.blood ↗</a></div>

```blood sig
pub fn IoSlot.remove(mut s: IoSlot, src: WaitSource) -> bool needs { std.sys.Poll } fails { std.sys.IoError }
```

Stops watching `src` and frees its row (bumping its generation): deregisters a descriptor,
cancels a timer, and closes an inbox (its `InboxSignal`s become no-ops). `false` for a handle
`s` does not hold and for a channel source, which `IoSlot.remove_chan` spends instead.

<div class="ref-item" id="std-sync-IoSlot-remove_chan" data-of="std.sync.IoSlot"><a class="ref-name" href="#std-sync-IoSlot-remove_chan">std.sync.IoSlot.remove_chan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/io_slot.blood#L333" target="_blank" rel="noopener" title="std.sync.IoSlot.remove_chan on GitHub">std/sync/io_slot.blood ↗</a></div>

```blood sig
pub fn IoSlot.remove_chan<T: ?Discard + std.Portable>(mut s: IoSlot, move c: ChanSource<T>) -> Option<T>
```

Stops watching the channel and spends `c` (and its receiver reference), handing back the item a
wait had moved into it, if any. `c` must come from `s` (traps otherwise).

<div class="ref-item" id="std-sync-IoSlot-set_timer" data-of="std.sync.IoSlot"><a class="ref-name" href="#std-sync-IoSlot-set_timer">std.sync.IoSlot.set_timer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/io_slot.blood#L153" target="_blank" rel="noopener" title="std.sync.IoSlot.set_timer on GitHub">std/sync/io_slot.blood ↗</a></div>

```blood sig
pub fn IoSlot.set_timer(mut s: IoSlot, src: WaitSource, at_ns: u64) -> bool
```

Moves timer `src` to `at_ns`; `false` (and nothing changed) if `src` is not a timer `s` holds.

<div class="ref-item" id="std-sync-IoSlot-timer" data-of="std.sync.IoSlot"><a class="ref-name" href="#std-sync-IoSlot-timer">std.sync.IoSlot.timer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/io_slot.blood#L146" target="_blank" rel="noopener" title="std.sync.IoSlot.timer on GitHub">std/sync/io_slot.blood ↗</a></div>

```blood sig
pub fn IoSlot.timer(mut s: IoSlot, at_ns: u64) -> WaitSource
```

A deadline at `at_ns` on `wait_clock_ns`: ready from then on (`wait_any` reports it until it is
moved or removed; `turn` reports it once).

<div class="ref-item" id="std-sync-IoSlot-turn" data-of="std.sync.IoSlot"><a class="ref-name" href="#std-sync-IoSlot-turn">std.sync.IoSlot.turn</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/io_slot.blood#L427" target="_blank" rel="noopener" title="std.sync.IoSlot.turn on GitHub">std/sync/io_slot.blood ↗</a></div>

```blood sig
pub fn IoSlot.turn(mut s: IoSlot, mut out: Vec<WaitSource>) -> u64 needs { std.sys.Poll } fails { std.sys.IoError }
```

One bounded, non-blocking event-loop turn: clears the pool `ready` bit, then gathers what is
ready in a fixed order (due timers earliest first, one zero-timeout poll of the descriptors,
one snapshot of the inboxes, one pass over the channels) behind whatever earlier turns left
queued, and moves at most [`std.sys.POLL_BATCH`](std-sys.html#std-sys-POLL_BATCH) sources, oldest first, into `out` (cleared
first). A source becoming ready after its phase waits for the next turn. If work is left queued
the `ready` bit is set again, so the bound worker comes back before stealing. Answers how many
sources `out` holds. A timer is reported once per arming, an inbox once per signal, a descriptor
and a ready channel on every turn they are ready. A queued source a `wait_any` reports first
is dropped from the backlog.

<div class="ref-item" id="std-sync-IoSlot-unbind" data-of="std.sync.IoSlot"><a class="ref-name" href="#std-sync-IoSlot-unbind">std.sync.IoSlot.unbind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/io_slot.blood#L407" target="_blank" rel="noopener" title="std.sync.IoSlot.unbind on GitHub">std/sync/io_slot.blood ↗</a></div>

```blood sig
pub fn IoSlot.unbind(mut s: IoSlot)
```

Clears the pool binding (and with it the slot's `ready` and `parked` bits). A no-op when unbound.

</div>

<div class="ref-item" id="std-sync-Latch"><a class="ref-name" href="#std-sync-Latch">std.sync.Latch</a><a class="ref-of" href="#of-std-sync-Latch">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/latch.blood#L27" target="_blank" rel="noopener" title="std.sync.Latch on GitHub">std/sync/latch.blood ↗</a></div>

```blood sig
pub struct Latch
```

Single-use countdown synchronization latch.

<div class="ref-members" id="of-std-sync-Latch">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sync-Latch-arrive_and_wait" data-of="std.sync.Latch"><a class="ref-name" href="#std-sync-Latch-arrive_and_wait">std.sync.Latch.arrive_and_wait</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/latch.blood#L196" target="_blank" rel="noopener" title="std.sync.Latch.arrive_and_wait on GitHub">std/sync/latch.blood ↗</a></div>

```blood sig
pub fn Latch.arrive_and_wait(l: Latch)
```

Decrements the latch count by `1` (saturating at `0`) and blocks until the count reaches `0`.

<div class="ref-item" id="std-sync-Latch-count" data-of="std.sync.Latch"><a class="ref-name" href="#std-sync-Latch-count">std.sync.Latch.count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/latch.blood#L71" target="_blank" rel="noopener" title="std.sync.Latch.count on GitHub">std/sync/latch.blood ↗</a></div>

```blood sig
pub fn Latch.count(l: Latch) -> u64
```

Returns the current remaining count (`Acquire` ordering). Traps if the latch was poisoned.

<div class="ref-item" id="std-sync-Latch-count_down" data-of="std.sync.Latch"><a class="ref-name" href="#std-sync-Latch-count_down">std.sync.Latch.count_down</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/latch.blood#L89" target="_blank" rel="noopener" title="std.sync.Latch.count_down on GitHub">std/sync/latch.blood ↗</a></div>

```blood sig
pub fn Latch.count_down(l: Latch)
```

Decrements the latch count by `1`, saturating at `0`, and wakes all waiters when it reaches `0`.

<div class="ref-item" id="std-sync-Latch-count_down_by" data-of="std.sync.Latch"><a class="ref-name" href="#std-sync-Latch-count_down_by">std.sync.Latch.count_down_by</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/latch.blood#L95" target="_blank" rel="noopener" title="std.sync.Latch.count_down_by on GitHub">std/sync/latch.blood ↗</a></div>

```blood sig
pub fn Latch.count_down_by(l: Latch, n: u64)
```

Decrements the latch count by `n`, saturating at `0` (`n == 0` is a no-op), and wakes all
waiters on the single transition that reaches `0`. Traps if the latch was poisoned.

<div class="ref-item" id="std-sync-Latch-new" data-of="std.sync.Latch"><a class="ref-name" href="#std-sync-Latch-new">std.sync.Latch.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/latch.blood#L60" target="_blank" rel="noopener" title="std.sync.Latch.new on GitHub">std/sync/latch.blood ↗</a></div>

```blood sig
pub fn Latch.new(count: u64) -> Latch
```

Creates a `Latch` initialized with `count`. A latch created with `0` starts already released.

<div class="ref-item" id="std-sync-Latch-try_wait" data-of="std.sync.Latch"><a class="ref-name" href="#std-sync-Latch-try_wait">std.sync.Latch.try_wait</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/latch.blood#L80" target="_blank" rel="noopener" title="std.sync.Latch.try_wait on GitHub">std/sync/latch.blood ↗</a></div>

```blood sig
pub fn Latch.try_wait(l: Latch) -> bool
```

Returns `true` once the latch's count has reached `0`, without blocking. Traps if poisoned.

<div class="ref-item" id="std-sync-Latch-wait" data-of="std.sync.Latch"><a class="ref-name" href="#std-sync-Latch-wait">std.sync.Latch.wait</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/latch.blood#L152" target="_blank" rel="noopener" title="std.sync.Latch.wait on GitHub">std/sync/latch.blood ↗</a></div>

```blood sig
pub fn Latch.wait(l: Latch)
```

Blocks until the latch count reaches `0`. Returns immediately if already `0`. Traps if poisoned.

<div class="ref-item" id="std-sync-Latch-wait_timeout" data-of="std.sync.Latch"><a class="ref-name" href="#std-sync-Latch-wait_timeout">std.sync.Latch.wait_timeout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/latch.blood#L160" target="_blank" rel="noopener" title="std.sync.Latch.wait_timeout on GitHub">std/sync/latch.blood ↗</a></div>

```blood sig
pub fn Latch.wait_timeout(l: Latch, timeout: std.time.Duration) -> bool
```

Blocks up to `timeout` until the latch count reaches `0`, returning `true` if released or
`false` on timeout. Returns `true` immediately when already `0`, even for a zero or negative
`timeout`. Traps if the latch is or becomes poisoned.

</div>

<div class="ref-item" id="std-sync-Mutex"><a class="ref-name" href="#std-sync-Mutex">std.sync.Mutex</a><a class="ref-of" href="#of-std-sync-Mutex">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/mutex.blood#L76" target="_blank" rel="noopener" title="std.sync.Mutex on GitHub">std/sync/mutex.blood ↗</a></div>

```blood sig
pub linear struct Mutex<T>
```

Inline, movable mutual-exclusion lock (`linear`, 0 heap allocs; `Portable + Shareable` iff `T: Portable`).

<div class="ref-members" id="of-std-sync-Mutex">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sync-Mutex-into_inner" data-of="std.sync.Mutex"><a class="ref-name" href="#std-sync-Mutex-into_inner">std.sync.Mutex.into_inner</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/mutex.blood#L94" target="_blank" rel="noopener" title="std.sync.Mutex.into_inner on GitHub">std/sync/mutex.blood ↗</a></div>

```blood sig
pub fn Mutex.into_inner<T: ?Discard + std.Portable>(move m: Mutex<T>) -> T
```

<div class="ref-item" id="std-sync-Mutex-is_held_by_current_task" data-of="std.sync.Mutex"><a class="ref-name" href="#std-sync-Mutex-is_held_by_current_task">std.sync.Mutex.is_held_by_current_task</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/mutex.blood#L152" target="_blank" rel="noopener" title="std.sync.Mutex.is_held_by_current_task on GitHub">std/sync/mutex.blood ↗</a></div>

```blood sig
pub fn Mutex.is_held_by_current_task<T: ?Discard + std.Portable>(m: Mutex<T>) -> bool
```

True when the calling task (currently the calling OS thread; see `mutex_self_tid`) holds `m` (the predicate `mutex_lock_slow_inner` traps on).

<div class="ref-item" id="std-sync-Mutex-is_locked" data-of="std.sync.Mutex"><a class="ref-name" href="#std-sync-Mutex-is_locked">std.sync.Mutex.is_locked</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/mutex.blood#L113" target="_blank" rel="noopener" title="std.sync.Mutex.is_locked on GitHub">std/sync/mutex.blood ↗</a></div>

```blood sig
pub fn Mutex.is_locked<T: ?Discard + std.Portable>(m: Mutex<T>) -> bool
```

True while a live holder owns the cell (`MUTEX_LOCKED` or `MUTEX_LOCKED_CONTENDED`). A
poisoned cell is not held: it is `Mutex.is_poisoned`.

<div class="ref-item" id="std-sync-Mutex-is_poisoned" data-of="std.sync.Mutex"><a class="ref-name" href="#std-sync-Mutex-is_poisoned">std.sync.Mutex.is_poisoned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/mutex.blood#L135" target="_blank" rel="noopener" title="std.sync.Mutex.is_poisoned on GitHub">std/sync/mutex.blood ↗</a></div>

```blood sig
pub fn Mutex.is_poisoned<T: ?Discard + std.Portable>(m: Mutex<T>) -> bool
```

<div class="ref-item" id="std-sync-Mutex-new" data-of="std.sync.Mutex"><a class="ref-name" href="#std-sync-Mutex-new">std.sync.Mutex.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/mutex.blood#L93" target="_blank" rel="noopener" title="std.sync.Mutex.new on GitHub">std/sync/mutex.blood ↗</a></div>

```blood sig
pub fn Mutex.new<T: ?Discard + std.Portable>(move value: T) -> Mutex<T>
```

<div class="ref-item" id="std-sync-Mutex-try_with" data-of="std.sync.Mutex"><a class="ref-name" href="#std-sync-Mutex-try_with">std.sync.Mutex.try_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/mutex.blood#L625" target="_blank" rel="noopener" title="std.sync.Mutex.try_with on GitHub">std/sync/mutex.blood ↗</a></div>

```blood sig
pub fn Mutex.try_with<T: ?Discard + std.Portable, R: ?Discard>(m: view Mutex<T>, body: (mut T) -> R from { body } fails E) -> Option<R> fails E
```

`Mutex.with` without the wait: `.None` when somebody holds the lock. Traps when it is poisoned.

<div class="ref-item" id="std-sync-Mutex-with" data-of="std.sync.Mutex"><a class="ref-name" href="#std-sync-Mutex-with">std.sync.Mutex.with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/mutex.blood#L611" target="_blank" rel="noopener" title="std.sync.Mutex.with on GitHub">std/sync/mutex.blood ↗</a></div>

```blood sig
pub fn Mutex.with<T: ?Discard + std.Portable, R: ?Discard>(m: view Mutex<T>, body: (mut T) -> R from { body } fails E) -> R fails E
```

Lends the value to `body` under the lock. When `body` returns or fails, the value is written back and
the lock let go. A trap that an enclosing `@export` frame catches poisons the lock instead.

</div>

<div class="ref-item" id="std-sync-Receiver"><a class="ref-name" href="#std-sync-Receiver">std.sync.Receiver</a><a class="ref-of" href="#of-std-sync-Receiver">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L185" target="_blank" rel="noopener" title="std.sync.Receiver on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub linear struct Receiver<T>
```

Consumer handle owning one block reference (`share` / `release`), for MPMC fan-out across threads.
It only takes items (`try_recv`, `recv`, `recv_timeout`); draining and teardown stay with the
owning `Channel<T>`, which keeps the single exact final drain of `linear` payloads.

<div class="ref-members" id="of-std-sync-Receiver">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sync-Receiver-is_closed" data-of="std.sync.Receiver"><a class="ref-name" href="#std-sync-Receiver-is_closed">std.sync.Receiver.is_closed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L2548" target="_blank" rel="noopener" title="std.sync.Receiver.is_closed on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub fn Receiver.is_closed<T: ?Discard + std.Portable>(r: Receiver<T>) -> bool
```

<div class="ref-item" id="std-sync-Receiver-len" data-of="std.sync.Receiver"><a class="ref-name" href="#std-sync-Receiver-len">std.sync.Receiver.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L2547" target="_blank" rel="noopener" title="std.sync.Receiver.len on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub fn Receiver.len<T: ?Discard + std.Portable>(r: Receiver<T>) -> u64
```

<div class="ref-item" id="std-sync-Receiver-recv" data-of="std.sync.Receiver"><a class="ref-name" href="#std-sync-Receiver-recv">std.sync.Receiver.recv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L2544" target="_blank" rel="noopener" title="std.sync.Receiver.recv on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub fn Receiver.recv<T: ?Discard + std.Portable>(r: Receiver<T>) -> T fails { ChannelClosed }
```

<div class="ref-item" id="std-sync-Receiver-recv_timeout" data-of="std.sync.Receiver"><a class="ref-name" href="#std-sync-Receiver-recv_timeout">std.sync.Receiver.recv_timeout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L2546" target="_blank" rel="noopener" title="std.sync.Receiver.recv_timeout on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub fn Receiver.recv_timeout<T: ?Discard + std.Portable>(r: Receiver<T>, timeout_ns: u64) -> std.Result<T, RecvTimeoutError>
```

Waits up to `timeout_ns` nanoseconds for the next item (see `Channel.recv_timeout`).

<div class="ref-item" id="std-sync-Receiver-release" data-of="std.sync.Receiver"><a class="ref-name" href="#std-sync-Receiver-release">std.sync.Receiver.release</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L2540" target="_blank" rel="noopener" title="std.sync.Receiver.release on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub fn Receiver.release<T: ?Discard + std.Portable>(move r: Receiver<T>)
```

Drops this consumer handle; the last live open-epoch `Receiver` closes the channel.

<div class="ref-item" id="std-sync-Receiver-share" data-of="std.sync.Receiver"><a class="ref-name" href="#std-sync-Receiver-share">std.sync.Receiver.share</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L2538" target="_blank" rel="noopener" title="std.sync.Receiver.share on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub fn Receiver.share<T: ?Discard + std.Portable>(r: Receiver<T>) -> Receiver<T>
```

Mints another consumer handle on the same channel (one more block reference).

<div class="ref-item" id="std-sync-Receiver-try_recv" data-of="std.sync.Receiver"><a class="ref-name" href="#std-sync-Receiver-try_recv">std.sync.Receiver.try_recv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L2543" target="_blank" rel="noopener" title="std.sync.Receiver.try_recv on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub fn Receiver.try_recv<T: ?Discard + std.Portable>(r: Receiver<T>) -> std.Result<T, TryRecvError>
```

</div>

<div class="ref-item" id="std-sync-Semaphore"><a class="ref-name" href="#std-sync-Semaphore">std.sync.Semaphore</a><a class="ref-of" href="#of-std-sync-Semaphore">9 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/semaphore.blood#L54" target="_blank" rel="noopener" title="std.sync.Semaphore on GitHub">std/sync/semaphore.blood ↗</a></div>

```blood sig
pub struct Semaphore
```

Unfair counting and weighted semaphore tracking available `u64` permits inline.

<div class="ref-members" id="of-std-sync-Semaphore">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sync-Semaphore-acquire" data-of="std.sync.Semaphore"><a class="ref-name" href="#std-sync-Semaphore-acquire">std.sync.Semaphore.acquire</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/semaphore.blood#L271" target="_blank" rel="noopener" title="std.sync.Semaphore.acquire on GitHub">std/sync/semaphore.blood ↗</a></div>

```blood sig
pub fn Semaphore.acquire(s: Semaphore, n: u64)
```

Blocks until `n` permits are available and acquires them (`n == 0` returns immediately). Traps
if the semaphore is or becomes poisoned.

Parks via `std.rt.park_point` on contention so `PoolTasks` releases its runnable token.
Under native `Tasks.Deterministic`, `fork` runs inline; use `PoolTasks` or `Tasks.Deterministic`
on the BIR VM for cooperating callers. Raw acquisitions are not
guarded across caller traps; use `Semaphore.with_permit` inside trap-recoverable `@export`
boundaries.

<div class="ref-item" id="std-sync-Semaphore-acquire_timeout" data-of="std.sync.Semaphore"><a class="ref-name" href="#std-sync-Semaphore-acquire_timeout">std.sync.Semaphore.acquire_timeout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/semaphore.blood#L285" target="_blank" rel="noopener" title="std.sync.Semaphore.acquire_timeout on GitHub">std/sync/semaphore.blood ↗</a></div>

```blood sig
pub fn Semaphore.acquire_timeout(s: Semaphore, n: u64, timeout: std.time.Duration) -> bool
```

Blocks up to `timeout` until `n` permits are available and acquires them, returning `true` on
acquisition or `false` on timeout. If `n` permits are already available (or `n == 0`),
returns `true` immediately even for a zero or negative `timeout`. A zero or negative `timeout`
is purely lock-free and never parks or arms a VM timer. Traps if poisoned.

Because `release` always wakes all waiters, a timed-out caller never consumes another waiter's
wakeup and does not need to emit a synthetic wake on timeout. Raw acquisitions are not guarded
across caller traps; use `Semaphore.with_permit` or `Semaphore.try_with_permit` inside
trap-recoverable `@export` boundaries.

<div class="ref-item" id="std-sync-Semaphore-available_permits" data-of="std.sync.Semaphore"><a class="ref-name" href="#std-sync-Semaphore-available_permits">std.sync.Semaphore.available_permits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/semaphore.blood#L82" target="_blank" rel="noopener" title="std.sync.Semaphore.available_permits on GitHub">std/sync/semaphore.blood ↗</a></div>

```blood sig
pub fn Semaphore.available_permits(s: Semaphore) -> u64
```

Returns the number of currently available permits (`Acquire` ordering). Traps if poisoned.

<div class="ref-item" id="std-sync-Semaphore-new" data-of="std.sync.Semaphore"><a class="ref-name" href="#std-sync-Semaphore-new">std.sync.Semaphore.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/semaphore.blood#L70" target="_blank" rel="noopener" title="std.sync.Semaphore.new on GitHub">std/sync/semaphore.blood ↗</a></div>

```blood sig
pub fn Semaphore.new(permits: u64) -> Semaphore
```

Creates a `Semaphore` holding `permits` initially available permits (zero heap allocations).

<div class="ref-item" id="std-sync-Semaphore-release" data-of="std.sync.Semaphore"><a class="ref-name" href="#std-sync-Semaphore-release">std.sync.Semaphore.release</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/semaphore.blood#L311" target="_blank" rel="noopener" title="std.sync.Semaphore.release on GitHub">std/sync/semaphore.blood ↗</a></div>

```blood sig
pub fn Semaphore.release(s: Semaphore, n: u64)
```

Releases `n` permits back to `s` (`n == 0` is a no-op) and wakes all waiting callers when at
least one waiter is parked. Traps if the semaphore is poisoned.

Traps if adding `n` would overflow `u64`, leaving the permit count unchanged and without
poisoning the semaphore on a standalone call. Always wakes all parked waiters on contention
(skipping the syscall when no waiter is registered) so a concurrently arriving weighted waiter
(`n > 1`) cannot steal a single-waiter wake and strand smaller waiters with permits available.

<div class="ref-item" id="std-sync-Semaphore-try_acquire" data-of="std.sync.Semaphore"><a class="ref-name" href="#std-sync-Semaphore-try_acquire">std.sync.Semaphore.try_acquire</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/semaphore.blood#L127" target="_blank" rel="noopener" title="std.sync.Semaphore.try_acquire on GitHub">std/sync/semaphore.blood ↗</a></div>

```blood sig
pub fn Semaphore.try_acquire(s: Semaphore, n: u64) -> bool
```

Attempts to acquire `n` permits without blocking. Returns `true` if acquired (always `true`
when `n == 0`), or `false` if fewer than `n` permits are available. Traps if poisoned.

Purely lock-free: never parks even if another thread is descheduled mid-`release` or
mid-`acquire`. Raw acquisitions are not guarded across caller traps; use
`Semaphore.try_with_permit` inside trap-recoverable `@export` boundaries.

<div class="ref-item" id="std-sync-Semaphore-try_acquire_one" data-of="std.sync.Semaphore"><a class="ref-name" href="#std-sync-Semaphore-try_acquire_one">std.sync.Semaphore.try_acquire_one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/semaphore.blood#L136" target="_blank" rel="noopener" title="std.sync.Semaphore.try_acquire_one on GitHub">std/sync/semaphore.blood ↗</a></div>

```blood sig
pub fn Semaphore.try_acquire_one(s: Semaphore) -> bool
```

Attempts to acquire a single permit without blocking.

<div class="ref-item" id="std-sync-Semaphore-try_with_permit" data-of="std.sync.Semaphore"><a class="ref-name" href="#std-sync-Semaphore-try_with_permit">std.sync.Semaphore.try_with_permit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/semaphore.blood#L375" target="_blank" rel="noopener" title="std.sync.Semaphore.try_with_permit on GitHub">std/sync/semaphore.blood ↗</a></div>

```blood sig
pub fn Semaphore.try_with_permit<R: ?Discard>(s: view Semaphore, n: u64, body: || -> R from { body } fails E) -> Option<R> fails E
```

Non-blocking variant of `Semaphore.with_permit`: returns `.None` if `n` permits are not
immediately available, otherwise runs `body` inline and releases `n` permits on every normal
exit (or poisons the semaphore and wakes parked waiters if a trap unwinds past `body` across
an `@export` boundary).

<div class="ref-item" id="std-sync-Semaphore-with_permit" data-of="std.sync.Semaphore"><a class="ref-name" href="#std-sync-Semaphore-with_permit">std.sync.Semaphore.with_permit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/semaphore.blood#L347" target="_blank" rel="noopener" title="std.sync.Semaphore.with_permit on GitHub">std/sync/semaphore.blood ↗</a></div>

```blood sig
pub fn Semaphore.with_permit<R: ?Discard>(s: view Semaphore, n: u64, body: || -> R from { body } fails E) -> R fails E
```

Acquires `n` permits, runs `body` inline (preserving caller `needs` and forwarding `fails`),
and releases `n` permits via `defer` on every normal exit. Inside a trap-recoverable `@export`
boundary, a trap unwinding past `body` (or between acquisition and wake completion) poisons the
semaphore and wakes all parked waiters so no sibling blocks forever on a leaked permit.

</div>

<div class="ref-item" id="std-sync-Shared"><a class="ref-name" href="#std-sync-Shared">std.sync.Shared</a><a class="ref-of" href="#of-std-sync-Shared">16 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/shared.blood#L121" target="_blank" rel="noopener" title="std.sync.Shared on GitHub">std/sync/shared.blood ↗</a></div>

```blood sig
pub linear struct Shared<T>
```

Explicit atomic-RC handle (`linear`: `.copy()` refused; raw `ptr` is `priv` per Law S1/S4).

<div class="ref-members" id="of-std-sync-Shared">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sync-Shared-new" data-of="std.sync.Shared"><a class="ref-name" href="#std-sync-Shared-new">std.sync.Shared.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/shared.blood#L123" target="_blank" rel="noopener" title="std.sync.Shared.new on GitHub">std/sync/shared.blood ↗</a></div>

```blood sig
pub fn Shared.new<T: ?Discard + std.Portable + std.Shareable>(move value: T) -> Shared<T>
```

<div class="ref-item" id="std-sync-Shared-new_atomic" data-of="std.sync.Shared"><a class="ref-name" href="#std-sync-Shared-new_atomic">std.sync.Shared.new_atomic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/shared.blood#L366" target="_blank" rel="noopener" title="std.sync.Shared.new_atomic on GitHub">std/sync/shared.blood ↗</a></div>

```blood sig
pub fn Shared.new_atomic<T: std.Copy + std.Portable + std.Shareable>(init: T) -> Shared<Atomic<T>>
```

Allocates a refcounted atomic box (`{ count: u64, [pad], Atomic<T> }`) for any supported
atomic width (`u8`/`i8`/`u16`/`i16`/`u32`/`i32`/`u64`/`i64`/`bool`).

<div class="ref-item" id="std-sync-Shared-new_mutex" data-of="std.sync.Shared"><a class="ref-name" href="#std-sync-Shared-new_mutex">std.sync.Shared.new_mutex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/shared.blood#L216" target="_blank" rel="noopener" title="std.sync.Shared.new_mutex on GitHub">std/sync/shared.blood ↗</a></div>

```blood sig
pub fn Shared.new_mutex<T: ?Discard + std.Portable>(move value: T) -> Shared<Mutex<T>>
```

Specialized `Shared<Mutex<T>>` surface (`T: ?Discard + std.Portable`).

<div class="ref-item" id="std-sync-Shared-release" data-of="std.sync.Shared"><a class="ref-name" href="#std-sync-Shared-release">std.sync.Shared.release</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/shared.blood#L166" target="_blank" rel="noopener" title="std.sync.Shared.release on GitHub">std/sync/shared.blood ↗</a></div>

```blood sig
pub fn Shared.release<T: std.Portable + std.Shareable>(move s: Shared<T>)
```

<div class="ref-item" id="std-sync-Shared-release_atomic" data-of="std.sync.Shared"><a class="ref-name" href="#std-sync-Shared-release_atomic">std.sync.Shared.release_atomic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/shared.blood#L379" target="_blank" rel="noopener" title="std.sync.Shared.release_atomic on GitHub">std/sync/shared.blood ↗</a></div>

```blood sig
pub fn Shared.release_atomic<T: std.Copy + std.Portable + std.Shareable>(move s: Shared<Atomic<T>>)
```

Releases one reference to a `Shared<Atomic<T>>`, freeing the box on the last reference (`1 -> 0`).

<div class="ref-item" id="std-sync-Shared-release_mutex" data-of="std.sync.Shared"><a class="ref-name" href="#std-sync-Shared-release_mutex">std.sync.Shared.release_mutex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/shared.blood#L322" target="_blank" rel="noopener" title="std.sync.Shared.release_mutex on GitHub">std/sync/shared.blood ↗</a></div>

```blood sig
pub fn Shared.release_mutex<T: std.Portable>(move s: Shared<Mutex<T>>)
```

Releases one reference to `s`; on the last reference (`1 -> 0`), reclaims a poisoned box
without reading or dropping `T`, traps if a live lock is still held, and otherwise unwraps `T`,
drops it, and frees the box. For linear `T` (`?Discard`), use `Shared.release_mutex_with`.

<div class="ref-item" id="std-sync-Shared-release_mutex_with" data-of="std.sync.Shared"><a class="ref-name" href="#std-sync-Shared-release_mutex_with">std.sync.Shared.release_mutex_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/shared.blood#L333" target="_blank" rel="noopener" title="std.sync.Shared.release_mutex_with on GitHub">std/sync/shared.blood ↗</a></div>

```blood sig
pub fn Shared.release_mutex_with<T: ?Discard + std.Portable>(move s: Shared<Mutex<T>>, drop_value: |move T| -> () from { drop_value })
```

Releases one reference to `s`; on the last reference (`1 -> 0`), frees the `Shared` box without
reading `T` or calling `drop_value` when the mutex is poisoned, traps if a live lock is still
held, and otherwise unwraps `T`, frees the box, and passes `move val` to `drop_value` so linear
payloads (`?Discard`) are explicitly disposed.

<div class="ref-item" id="std-sync-Shared-release_with" data-of="std.sync.Shared"><a class="ref-name" href="#std-sync-Shared-release_with">std.sync.Shared.release_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/shared.blood#L179" target="_blank" rel="noopener" title="std.sync.Shared.release_with on GitHub">std/sync/shared.blood ↗</a></div>

```blood sig
pub fn Shared.release_with<T: ?Discard + std.Portable + std.Shareable>(move s: Shared<T>, drop_value: |move T| -> () from { drop_value })
```

Releases one reference to `s`; on the last reference (`1 -> 0`), loads the owned `T`, frees
the `Shared` box, and passes `move val` to `drop_value` so linear payloads (`?Discard`) are
explicitly disposed.

<div class="ref-item" id="std-sync-Shared-share" data-of="std.sync.Shared"><a class="ref-name" href="#std-sync-Shared-share">std.sync.Shared.share</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/shared.blood#L132" target="_blank" rel="noopener" title="std.sync.Shared.share on GitHub">std/sync/shared.blood ↗</a></div>

```blood sig
pub fn Shared.share<T: ?Discard + std.Portable + std.Shareable>(s: Shared<T>) -> Shared<T>
```

<div class="ref-item" id="std-sync-Shared-strong_count" data-of="std.sync.Shared"><a class="ref-name" href="#std-sync-Shared-strong_count">std.sync.Shared.strong_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/shared.blood#L136" target="_blank" rel="noopener" title="std.sync.Shared.strong_count on GitHub">std/sync/shared.blood ↗</a></div>

```blood sig
pub fn Shared.strong_count<T: ?Discard + std.Portable + std.Shareable>(s: Shared<T>) -> u64
```

<div class="ref-item" id="std-sync-Shared-try_unwrap" data-of="std.sync.Shared"><a class="ref-name" href="#std-sync-Shared-try_unwrap">std.sync.Shared.try_unwrap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/shared.blood#L155" target="_blank" rel="noopener" title="std.sync.Shared.try_unwrap on GitHub">std/sync/shared.blood ↗</a></div>

```blood sig
pub fn Shared.try_unwrap<T: ?Discard + std.Portable + std.Shareable>(move s: Shared<T>) -> Result<T, Shared<T>>
```

<div class="ref-item" id="std-sync-Shared-try_unwrap_atomic" data-of="std.sync.Shared"><a class="ref-name" href="#std-sync-Shared-try_unwrap_atomic">std.sync.Shared.try_unwrap_atomic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/shared.blood#L372" target="_blank" rel="noopener" title="std.sync.Shared.try_unwrap_atomic on GitHub">std/sync/shared.blood ↗</a></div>

```blood sig
pub fn Shared.try_unwrap_atomic<T: std.Copy + std.Portable + std.Shareable>(move s: Shared<Atomic<T>>) -> Result<T, Shared<Atomic<T>>>
```

Claims the sole reference to a `Shared<Atomic<T>>`, unwrapping the inner `T` on success or
returning the handle intact when other references still exist.

<div class="ref-item" id="std-sync-Shared-try_unwrap_mutex" data-of="std.sync.Shared"><a class="ref-name" href="#std-sync-Shared-try_unwrap_mutex">std.sync.Shared.try_unwrap_mutex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/shared.blood#L277" target="_blank" rel="noopener" title="std.sync.Shared.try_unwrap_mutex on GitHub">std/sync/shared.blood ↗</a></div>

```blood sig
pub fn Shared.try_unwrap_mutex<T: ?Discard + std.Portable>(move s: Shared<Mutex<T>>) -> Result<T, Shared<Mutex<T>>>
```

<div class="ref-item" id="std-sync-Shared-try_with_mutex" data-of="std.sync.Shared"><a class="ref-name" href="#std-sync-Shared-try_with_mutex">std.sync.Shared.try_with_mutex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/shared.blood#L244" target="_blank" rel="noopener" title="std.sync.Shared.try_with_mutex on GitHub">std/sync/shared.blood ↗</a></div>

```blood sig
pub fn Shared.try_with_mutex<T: ?Discard + std.Portable, R: ?Discard>(s: view Shared<Mutex<T>>, f: |mut T| -> R from { f } fails E) -> Option<R> fails E
```

Non-blocking inline variant of `Shared.with_mutex`: returns `None` immediately when held, or
runs `f` inline (forwarding `fails`) with guaranteed
write-back and unlock on every exit.

<div class="ref-item" id="std-sync-Shared-with" data-of="std.sync.Shared"><a class="ref-name" href="#std-sync-Shared-with">std.sync.Shared.with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/shared.blood#L143" target="_blank" rel="noopener" title="std.sync.Shared.with on GitHub">std/sync/shared.blood ↗</a></div>

```blood sig
pub fn Shared.with<T: ?Discard + std.Portable + std.Shareable, R: ?Discard>(s: Shared<T>, f: |T| -> R from { f }) -> R
```

Borrows `T` in place for `f` (zero copies, zero COW, `T` stays at its heap address).
`from { f }` rejects views borrowed from `T` escaping the closure at check time.

<div class="ref-item" id="std-sync-Shared-with_mutex" data-of="std.sync.Shared"><a class="ref-name" href="#std-sync-Shared-with_mutex">std.sync.Shared.with_mutex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/shared.blood#L227" target="_blank" rel="noopener" title="std.sync.Shared.with_mutex on GitHub">std/sync/shared.blood ↗</a></div>

```blood sig
pub fn Shared.with_mutex<T: ?Discard + std.Portable, R: ?Discard>(s: view Shared<Mutex<T>>, f: |mut T| -> R from { f } fails E) -> R fails E
```

Lends `T` under the box's mutex inline, forwarding callback `fails` to the enclosing scope: the value is written back and the mutex
unlocked on every exit, so a failing closure cannot leave a stale value or a held lock.

</div>

<div class="ref-item" id="std-sync-SingleFlight"><a class="ref-name" href="#std-sync-SingleFlight">std.sync.SingleFlight</a><a class="ref-of" href="#of-std-sync-SingleFlight">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/flight.blood#L53" target="_blank" rel="noopener" title="std.sync.SingleFlight on GitHub">std/sync/flight.blood ↗</a></div>

```blood sig
pub struct SingleFlight<K, V, E>
```

Coalesces concurrent calls for the same key `K` into one run that produces a `V` or an `E`.

<div class="ref-members" id="of-std-sync-SingleFlight">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sync-SingleFlight-forget" data-of="std.sync.SingleFlight"><a class="ref-name" href="#std-sync-SingleFlight-forget">std.sync.SingleFlight.forget</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/flight.blood#L82" target="_blank" rel="noopener" title="std.sync.SingleFlight.forget on GitHub">std/sync/flight.blood ↗</a></div>

```blood sig
pub fn SingleFlight.forget<K: std.Eq + std.Hash + std.Portable + std.Shareable, V: std.Portable + std.Shareable, E: std.Portable + std.Shareable>(sf: SingleFlight<K, V, E>, key: K) -> bool
```

Lets the next call for `key` start afresh, also while an earlier one is at work: that one goes on for
whoever waits for it. Returns whether it took one off the table.

<div class="ref-item" id="std-sync-SingleFlight-in_flight" data-of="std.sync.SingleFlight"><a class="ref-name" href="#std-sync-SingleFlight-in_flight">std.sync.SingleFlight.in_flight</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/flight.blood#L76" target="_blank" rel="noopener" title="std.sync.SingleFlight.in_flight on GitHub">std/sync/flight.blood ↗</a></div>

```blood sig
pub fn SingleFlight.in_flight<K, V, E>(sf: SingleFlight<K, V, E>) -> u64
```

How many keys are being worked on, without the runs that `SingleFlight.forget` took off. A run that was
lost to a trap counts until that or the next call for its key.

<div class="ref-item" id="std-sync-SingleFlight-new" data-of="std.sync.SingleFlight"><a class="ref-name" href="#std-sync-SingleFlight-new">std.sync.SingleFlight.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/flight.blood#L59" target="_blank" rel="noopener" title="std.sync.SingleFlight.new on GitHub">std/sync/flight.blood ↗</a></div>

```blood sig
pub fn SingleFlight.new<K: std.Eq + std.Hash + std.Portable + std.Shareable, V: std.Portable + std.Shareable, E: std.Portable + std.Shareable>() -> SingleFlight<K, V, E>
```

An empty table.

<div class="ref-item" id="std-sync-SingleFlight-release" data-of="std.sync.SingleFlight"><a class="ref-name" href="#std-sync-SingleFlight-release">std.sync.SingleFlight.release</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/flight.blood#L69" target="_blank" rel="noopener" title="std.sync.SingleFlight.release on GitHub">std/sync/flight.blood ↗</a></div>

```blood sig
pub fn SingleFlight.release<K, V, E>(move sf: SingleFlight<K, V, E>)
```

Gives one handle back. The last one frees the table.

<div class="ref-item" id="std-sync-SingleFlight-run_cloned" data-of="std.sync.SingleFlight"><a class="ref-name" href="#std-sync-SingleFlight-run_cloned">std.sync.SingleFlight.run_cloned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/flight.blood#L123" target="_blank" rel="noopener" title="std.sync.SingleFlight.run_cloned on GitHub">std/sync/flight.blood ↗</a></div>

```blood sig
pub fn SingleFlight.run_cloned<K: std.Eq + std.Hash + std.Portable + std.Shareable, V: std.Clone + std.Portable + std.Shareable, E: std.Clone + std.Portable + std.Shareable>(sf: SingleFlight<K, V, E>, move key: K, work: () -> Result<V, E>) -> Result<V, E> fails { std.tasks.Cancelled }
```

`SingleFlight.run_shared` for values that clone: everyone gets one of their own.

<div class="ref-item" id="std-sync-SingleFlight-run_shared" data-of="std.sync.SingleFlight"><a class="ref-name" href="#std-sync-SingleFlight-run_shared">std.sync.SingleFlight.run_shared</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/flight.blood#L102" target="_blank" rel="noopener" title="std.sync.SingleFlight.run_shared on GitHub">std/sync/flight.blood ↗</a></div>

```blood sig
pub fn SingleFlight.run_shared<K: std.Eq + std.Hash + std.Portable + std.Shareable, V: std.Portable + std.Shareable, E: std.Portable + std.Shareable>(sf: SingleFlight<K, V, E>, move key: K, work: () -> Result<V, E>) -> Result<Shared<V>, Shared<E>> fails { std.tasks.Cancelled }
```

Runs `work` for `key`, or waits for the caller that already does. Everyone gets a handle on the same
value or error, to give back with `Shared.release`: nothing is cloned.

`Result` rather than `fails { E }`, because a `fails` row names only concrete errors.

<div class="ref-item" id="std-sync-SingleFlight-share" data-of="std.sync.SingleFlight"><a class="ref-name" href="#std-sync-SingleFlight-share">std.sync.SingleFlight.share</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/flight.blood#L64" target="_blank" rel="noopener" title="std.sync.SingleFlight.share on GitHub">std/sync/flight.blood ↗</a></div>

```blood sig
pub fn SingleFlight.share<K, V, E>(sf: SingleFlight<K, V, E>) -> SingleFlight<K, V, E>
```

One more handle on the same table.

</div>

<div class="ref-item" id="std-sync-Sink"><a class="ref-name" href="#std-sync-Sink">std.sync.Sink</a><a class="ref-of" href="#of-std-sync-Sink">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L180" target="_blank" rel="noopener" title="std.sync.Sink on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub linear struct Sink<T>
```

Producer handle owning one block reference (`share` / `release`); usable across threads and FFI.

<div class="ref-members" id="of-std-sync-Sink">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sync-Sink-close" data-of="std.sync.Sink"><a class="ref-name" href="#std-sync-Sink-close">std.sync.Sink.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L2487" target="_blank" rel="noopener" title="std.sync.Sink.close on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub fn Sink.close<T: ?Discard + std.Portable>(s: Sink<T>)
```

<div class="ref-item" id="std-sync-Sink-release" data-of="std.sync.Sink"><a class="ref-name" href="#std-sync-Sink-release">std.sync.Sink.release</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L418" target="_blank" rel="noopener" title="std.sync.Sink.release on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub fn Sink.release<T: ?Discard + std.Portable>(move s: Sink<T>)
```

<div class="ref-item" id="std-sync-Sink-send" data-of="std.sync.Sink"><a class="ref-name" href="#std-sync-Sink-send">std.sync.Sink.send</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L2486" target="_blank" rel="noopener" title="std.sync.Sink.send on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub fn Sink.send<T: ?Discard + std.Portable>(s: Sink<T>, move item: T) -> std.Result<(), SendError<T>>
```

<div class="ref-item" id="std-sync-Sink-share" data-of="std.sync.Sink"><a class="ref-name" href="#std-sync-Sink-share">std.sync.Sink.share</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L413" target="_blank" rel="noopener" title="std.sync.Sink.share on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub fn Sink.share<T: ?Discard + std.Portable>(s: Sink<T>) -> Sink<T>
```

<div class="ref-item" id="std-sync-Sink-try_send" data-of="std.sync.Sink"><a class="ref-name" href="#std-sync-Sink-try_send">std.sync.Sink.try_send</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L2485" target="_blank" rel="noopener" title="std.sync.Sink.try_send on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub fn Sink.try_send<T: ?Discard + std.Portable>(s: Sink<T>, move item: T) -> std.Result<(), SendError<T>>
```

</div>

<div class="ref-item" id="std-sync-SinkRaw"><a class="ref-name" href="#std-sync-SinkRaw">std.sync.SinkRaw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L31" target="_blank" rel="noopener" title="std.sync.SinkRaw on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub struct SinkRaw
```

Opaque `@repr(C, nopad)` channel-block handle for passing a `Sink<T>` reference across FFI boundaries.
`priv` (Law S1/S4: `Realm.User` cannot forge a block address).

<div class="ref-item" id="std-sync-WaitFlag"><a class="ref-name" href="#std-sync-WaitFlag">std.sync.WaitFlag</a><a class="ref-of" href="#of-std-sync-WaitFlag">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/wait_flag.blood#L19" target="_blank" rel="noopener" title="std.sync.WaitFlag on GitHub">std/sync/wait_flag.blood ↗</a></div>

```blood sig
pub struct WaitFlag
```

<div class="ref-members" id="of-std-sync-WaitFlag">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sync-WaitFlag-close" data-of="std.sync.WaitFlag"><a class="ref-name" href="#std-sync-WaitFlag-close">std.sync.WaitFlag.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/wait_flag.blood#L61" target="_blank" rel="noopener" title="std.sync.WaitFlag.close on GitHub">std/sync/wait_flag.blood ↗</a></div>

```blood sig
pub fn WaitFlag.close(move f: WaitFlag)
```

Consumes `f` once no sibling thread holds a borrow of it.

<div class="ref-item" id="std-sync-WaitFlag-is_set" data-of="std.sync.WaitFlag"><a class="ref-name" href="#std-sync-WaitFlag-is_set">std.sync.WaitFlag.is_set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/wait_flag.blood#L84" target="_blank" rel="noopener" title="std.sync.WaitFlag.is_set on GitHub">std/sync/wait_flag.blood ↗</a></div>

```blood sig
pub fn WaitFlag.is_set(f: WaitFlag) -> bool
```

Returns `true` once `WaitFlag.notify_all` has been called on `f`.

<div class="ref-item" id="std-sync-WaitFlag-new" data-of="std.sync.WaitFlag"><a class="ref-name" href="#std-sync-WaitFlag-new">std.sync.WaitFlag.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/wait_flag.blood#L51" target="_blank" rel="noopener" title="std.sync.WaitFlag.new on GitHub">std/sync/wait_flag.blood ↗</a></div>

```blood sig
pub fn WaitFlag.new() -> WaitFlag
```

Creates an unset `WaitFlag` (`is_set() == false`) using zero heap bytes and zero FDs.

<div class="ref-item" id="std-sync-WaitFlag-notify_all" data-of="std.sync.WaitFlag"><a class="ref-name" href="#std-sync-WaitFlag-notify_all">std.sync.WaitFlag.notify_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/wait_flag.blood#L71" target="_blank" rel="noopener" title="std.sync.WaitFlag.notify_all on GitHub">std/sync/wait_flag.blood ↗</a></div>

```blood sig
pub fn WaitFlag.notify_all(f: WaitFlag)
```

Marks `f` set (`Release`/`SeqCst`) and wakes every thread parked in `WaitFlag.wait_timeout` or
`WaitFlag.wait_cancel`.

<div class="ref-item" id="std-sync-WaitFlag-wait_cancel" data-of="std.sync.WaitFlag"><a class="ref-name" href="#std-sync-WaitFlag-wait_cancel">std.sync.WaitFlag.wait_cancel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/wait_flag.blood#L134" target="_blank" rel="noopener" title="std.sync.WaitFlag.wait_cancel on GitHub">std/sync/wait_flag.blood ↗</a></div>

```blood sig
pub fn WaitFlag.wait_cancel(f: WaitFlag, timeout_ns: Option<u64>) -> bool
```

Waits for `f` to be notified, at most `timeout_ns` nanoseconds when given, and returns `true`
once it is set. Returns `false` at the timeout, or as soon as the calling thread's task scope
(or an enclosing one) is cancelled; `f` stays unset and its other waiters stay parked.

A set flag wins over a cancelled scope and an elapsed timeout. Outside a scope, or natively
inside a `defer` (which masks cancellation), only the flag or the timeout ends the wait. Uses
zero file descriptors and zero heap bytes natively. On WASM, which cannot block, an unset flag
answers `false` at once.

<div class="ref-item" id="std-sync-WaitFlag-wait_timeout" data-of="std.sync.WaitFlag"><a class="ref-name" href="#std-sync-WaitFlag-wait_timeout">std.sync.WaitFlag.wait_timeout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/wait_flag.blood#L94" target="_blank" rel="noopener" title="std.sync.WaitFlag.wait_timeout on GitHub">std/sync/wait_flag.blood ↗</a></div>

```blood sig
pub fn WaitFlag.wait_timeout(f: WaitFlag, timeout_ns: u64) -> bool
```

Waits up to `timeout_ns` nanoseconds for `f` to be notified, returning `true` if set or
`false` on timeout. Uses zero file descriptors natively (`SYS_futex` on Linux,
`os_sync_wait_on_address_with_timeout` on Darwin); under VM fibers it parks on the flag word
raced against a virtual-clock timer fiber so notifications wake promptly instead of sleeping
the full timeout.
Cancelling the caller's scope does not end the wait; see `WaitFlag.wait_cancel`.

</div>

<div class="ref-item" id="std-sync-WaitSource"><a class="ref-name" href="#std-sync-WaitSource">std.sync.WaitSource</a><a class="ref-of" href="#of-std-sync-WaitSource">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/wait_any.blood#L37" target="_blank" rel="noopener" title="std.sync.WaitSource on GitHub">std/sync/wait_any.blood ↗</a></div>

```blood sig
pub struct WaitSource
```

A `Copy` handle to one source registered in an `IoSlot`: `kind:2 | slot:30 | gen:32`, with
`gen` never `0`, so the all-zero handle (`WaitSource.none`) is never a live source. Removing
a source bumps its row's generation, so a handle kept past `IoSlot.remove` never names the
slot's next occupant: `wait_any` skips it and `IoSlot.remove` refuses it. A handle means
something only to the slot that minted it (each slot seeds its generations differently, and a
`ChanSource` is checked against its receiver before an item moves).

<div class="ref-members" id="of-std-sync-WaitSource">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sync-WaitSource-is_valid" data-of="std.sync.WaitSource"><a class="ref-name" href="#std-sync-WaitSource-is_valid">std.sync.WaitSource.is_valid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/wait_any.blood#L117" target="_blank" rel="noopener" title="std.sync.WaitSource.is_valid on GitHub">std/sync/wait_any.blood ↗</a></div>

```blood sig
pub fn WaitSource.is_valid(src: WaitSource) -> bool
```

Whether `src` was minted by an `IoSlot` (it may since have been removed; the slot decides).

<div class="ref-item" id="std-sync-WaitSource-kind" data-of="std.sync.WaitSource"><a class="ref-name" href="#std-sync-WaitSource-kind">std.sync.WaitSource.kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/wait_any.blood#L119" target="_blank" rel="noopener" title="std.sync.WaitSource.kind on GitHub">std/sync/wait_any.blood ↗</a></div>

```blood sig
pub fn WaitSource.kind(src: WaitSource) -> WaitKind
```

What `src` watches. The handle that names no source reads as `Io`; check `WaitSource.is_valid`.

<div class="ref-item" id="std-sync-WaitSource-none" data-of="std.sync.WaitSource"><a class="ref-name" href="#std-sync-WaitSource-none">std.sync.WaitSource.none</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/wait_any.blood#L115" target="_blank" rel="noopener" title="std.sync.WaitSource.none on GitHub">std/sync/wait_any.blood ↗</a></div>

```blood sig
pub fn WaitSource.none() -> WaitSource
```

The handle that names no source.

</div>


## Enums

<div class="ref-item" id="std-sync-Ordering"><a class="ref-name" href="#std-sync-Ordering">std.sync.Ordering</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/atomic.blood#L5" target="_blank" rel="noopener" title="std.sync.Ordering on GitHub">std/sync/atomic.blood ↗</a></div>

```blood sig
pub enum Ordering { Relaxed, Acquire, Release, AcqRel, SeqCst }
```

<div class="ref-item" id="std-sync-RecvTimeoutError"><a class="ref-name" href="#std-sync-RecvTimeoutError">std.sync.RecvTimeoutError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L24" target="_blank" rel="noopener" title="std.sync.RecvTimeoutError on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub enum RecvTimeoutError { Timeout, Closed }
```

<div class="ref-item" id="std-sync-SendError"><a class="ref-name" href="#std-sync-SendError">std.sync.SendError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L22" target="_blank" rel="noopener" title="std.sync.SendError on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub enum SendError<T> { Full { item: T }, Closed { item: T } }
```

<div class="ref-item" id="std-sync-TryRecvError"><a class="ref-name" href="#std-sync-TryRecvError">std.sync.TryRecvError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L23" target="_blank" rel="noopener" title="std.sync.TryRecvError on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub enum TryRecvError { Empty, Closed }
```

<div class="ref-item" id="std-sync-WaitKind"><a class="ref-name" href="#std-sync-WaitKind">std.sync.WaitKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/wait_any.blood#L29" target="_blank" rel="noopener" title="std.sync.WaitKind on GitHub">std/sync/wait_any.blood ↗</a></div>

```blood sig
pub enum WaitKind { Io, Timer, Inbox, Chan }
```

What a `WaitSource` watches.


## Functions

<div class="ref-item" id="std-rt-atomic_addr"><a class="ref-name" href="#std-rt-atomic_addr">std.rt.atomic_addr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/atomic.blood#L88" target="_blank" rel="noopener" title="std.rt.atomic_addr on GitHub">std/sync/atomic.blood ↗</a></div>

```blood sig
pub fn std.rt.atomic_addr<T: std.Copy>(a: Atomic<T>) -> u64 = @intrinsic("atomic_addr")
```

Std-realm address-based primitives (Law S3/S4: blocked from `Realm.User`, shared across `std`).

<div class="ref-item" id="std-rt-atomic_cas_at"><a class="ref-name" href="#std-rt-atomic_cas_at">std.rt.atomic_cas_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/atomic.blood#L92" target="_blank" rel="noopener" title="std.rt.atomic_cas_at on GitHub">std/sync/atomic.blood ↗</a></div>

```blood sig
pub fn std.rt.atomic_cas_at<T: std.Copy>(addr: u64, expected: T, desired: T, ok: Ordering, fail_order: Ordering) -> (T, bool) = @intrinsic("atomic_compare_exchange_at")
```

<div class="ref-item" id="std-rt-atomic_fetch_add_at"><a class="ref-name" href="#std-rt-atomic_fetch_add_at">std.rt.atomic_fetch_add_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/atomic.blood#L93" target="_blank" rel="noopener" title="std.rt.atomic_fetch_add_at on GitHub">std/sync/atomic.blood ↗</a></div>

```blood sig
pub fn std.rt.atomic_fetch_add_at<T: std.Copy>(addr: u64, val: T, order: Ordering) -> T = @intrinsic("atomic_fetch_add_at")
```

<div class="ref-item" id="std-rt-atomic_fetch_or_at"><a class="ref-name" href="#std-rt-atomic_fetch_or_at">std.rt.atomic_fetch_or_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/atomic.blood#L95" target="_blank" rel="noopener" title="std.rt.atomic_fetch_or_at on GitHub">std/sync/atomic.blood ↗</a></div>

```blood sig
pub fn std.rt.atomic_fetch_or_at<T: std.Copy>(addr: u64, val: T, order: Ordering) -> T = @intrinsic("atomic_fetch_or_at")
```

<div class="ref-item" id="std-rt-atomic_fetch_sub_at"><a class="ref-name" href="#std-rt-atomic_fetch_sub_at">std.rt.atomic_fetch_sub_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/atomic.blood#L94" target="_blank" rel="noopener" title="std.rt.atomic_fetch_sub_at on GitHub">std/sync/atomic.blood ↗</a></div>

```blood sig
pub fn std.rt.atomic_fetch_sub_at<T: std.Copy>(addr: u64, val: T, order: Ordering) -> T = @intrinsic("atomic_fetch_sub_at")
```

<div class="ref-item" id="std-rt-atomic_load_at"><a class="ref-name" href="#std-rt-atomic_load_at">std.rt.atomic_load_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/atomic.blood#L89" target="_blank" rel="noopener" title="std.rt.atomic_load_at on GitHub">std/sync/atomic.blood ↗</a></div>

```blood sig
pub fn std.rt.atomic_load_at<T: std.Copy>(addr: u64, order: Ordering) -> T = @intrinsic("atomic_load_at")
```

<div class="ref-item" id="std-rt-atomic_store_at"><a class="ref-name" href="#std-rt-atomic_store_at">std.rt.atomic_store_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/atomic.blood#L90" target="_blank" rel="noopener" title="std.rt.atomic_store_at on GitHub">std/sync/atomic.blood ↗</a></div>

```blood sig
pub fn std.rt.atomic_store_at<T: std.Copy>(addr: u64, val: T, order: Ordering) = @intrinsic("atomic_store_at")
```

<div class="ref-item" id="std-rt-atomic_swap_at"><a class="ref-name" href="#std-rt-atomic_swap_at">std.rt.atomic_swap_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/atomic.blood#L91" target="_blank" rel="noopener" title="std.rt.atomic_swap_at on GitHub">std/sync/atomic.blood ↗</a></div>

```blood sig
pub fn std.rt.atomic_swap_at<T: std.Copy>(addr: u64, val: T, order: Ordering) -> T = @intrinsic("atomic_swap_at")
```

<div class="ref-item" id="std-rt-borrow_backing_at"><a class="ref-name" href="#std-rt-borrow_backing_at">std.rt.borrow_backing_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/shared.blood#L71" target="_blank" rel="noopener" title="std.rt.borrow_backing_at on GitHub">std/sync/shared.blood ↗</a></div>

```blood sig
pub fn std.rt.borrow_backing_at<T: ?Discard, O: ?Discard>(owner: O, b: std.rt.BorrowBacking<T>, idx: u64) -> view T from { owner }
```

Item `idx` of `b`, lent in place for as long as `owner` lives, never copied. Traps on an
empty backing or an index past its length. The caller guarantees the `Vec` behind `b`
outlives `owner` and is never moved or written meanwhile.

<div class="ref-item" id="std-rt-cell_alloc"><a class="ref-name" href="#std-rt-cell_alloc">std.rt.cell_alloc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/shared.blood#L11" target="_blank" rel="noopener" title="std.rt.cell_alloc on GitHub">std/sync/shared.blood ↗</a></div>

```blood sig
pub fn std.rt.cell_alloc(bytes: u64) -> u64 = @intrinsic("rt_alloc")
```

Std-realm heap cell allocation primitives (Law S3/S4: sealed from `Realm.User`).

<div class="ref-item" id="std-rt-cell_free"><a class="ref-name" href="#std-rt-cell_free">std.rt.cell_free</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/shared.blood#L12" target="_blank" rel="noopener" title="std.rt.cell_free on GitHub">std/sync/shared.blood ↗</a></div>

```blood sig
pub fn std.rt.cell_free(addr: u64) = @intrinsic("rt_free")
```

<div class="ref-item" id="std-rt-cell_load_at"><a class="ref-name" href="#std-rt-cell_load_at">std.rt.cell_load_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/atomic.blood#L103" target="_blank" rel="noopener" title="std.rt.cell_load_at on GitHub">std/sync/atomic.blood ↗</a></div>

```blood sig
pub fn std.rt.cell_load_at<T: ?Discard>(addr: u64) -> T = @intrinsic("cell_load_at")
```

<div class="ref-item" id="std-rt-cell_store_at"><a class="ref-name" href="#std-rt-cell_store_at">std.rt.cell_store_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/atomic.blood#L105" target="_blank" rel="noopener" title="std.rt.cell_store_at on GitHub">std/sync/atomic.blood ↗</a></div>

```blood sig
pub fn std.rt.cell_store_at<T: ?Discard>(addr: u64, move val: T) = @intrinsic("cell_store_at")
```

<div class="ref-item" id="std-rt-empty_backing"><a class="ref-name" href="#std-rt-empty_backing">std.rt.empty_backing</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/shared.blood#L48" target="_blank" rel="noopener" title="std.rt.empty_backing on GitHub">std/sync/shared.blood ↗</a></div>

```blood sig
pub fn std.rt.empty_backing<T: ?Discard>() -> std.rt.BorrowBacking<T>
```

The backing that lends nothing: every [`std.rt.borrow_backing_at`](std-sync.html#std-rt-borrow_backing_at) on it traps.

<div class="ref-item" id="std-rt-io_slot_bind"><a class="ref-name" href="#std-rt-io_slot_bind">std.rt.io_slot_bind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/io_slot.blood#L394" target="_blank" rel="noopener" title="std.rt.io_slot_bind on GitHub">std/sync/io_slot.blood ↗</a></div>

```blood sig
pub fn std.rt.io_slot_bind(mut s: IoSlot, page: u64, slot: u64) -> bool
```

Binds `s` to slot `slot` of pool page `page` (`std.rt.pool_ioslot_set_bind_on`), unbinding any
earlier binding first. `false` (left unbound) when that slot is already bound or out of range.

<div class="ref-item" id="std-rt-mutex_lock_at"><a class="ref-name" href="#std-rt-mutex_lock_at">std.rt.mutex_lock_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/mutex.blood#L230" target="_blank" rel="noopener" title="std.rt.mutex_lock_at on GitHub">std/sync/mutex.blood ↗</a></div>

```blood sig
pub fn std.rt.mutex_lock_at(state_a: u64, owner_a: u64)
```

<div class="ref-item" id="std-rt-mutex_lock_no_hint_at"><a class="ref-name" href="#std-rt-mutex_lock_no_hint_at">std.rt.mutex_lock_no_hint_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/mutex.blood#L238" target="_blank" rel="noopener" title="std.rt.mutex_lock_no_hint_at on GitHub">std/sync/mutex.blood ↗</a></div>

```blood sig
pub fn std.rt.mutex_lock_no_hint_at(state_a: u64, owner_a: u64)
```

Hint-free, non-allocating runtime mutex acquisition for unwind paths (including VM-reachable
cancel-hub recovery in `std.tasks`): never calls `enter_blocking` or `pool_block_hint`, while
still trapping deterministically on same-thread re-entry and `MUTEX_POISONED`.

<div class="ref-item" id="std-rt-mutex_lock_raw"><a class="ref-name" href="#std-rt-mutex_lock_raw">std.rt.mutex_lock_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/mutex.blood#L161" target="_blank" rel="noopener" title="std.rt.mutex_lock_raw on GitHub">std/sync/mutex.blood ↗</a></div>

```blood sig
pub fn std.rt.mutex_lock_raw(state_a: u64)
```

Unhooked 3-state futex lock over a `u32` word for runtime internals (lockdep, future
deterministic scheduler). Never touches `owner_tid`, scheduler hints, or lockdep; traps
deterministically on `MUTEX_POISONED` (left by a trap an enclosing `@export` frame caught
while linked via [`std.rt.mutex_raw_try_lock_linked`](std-sync.html#std-rt-mutex_raw_try_lock_linked) or [`std.rt.mutex_raw_swap_lock_linked`](std-sync.html#std-rt-mutex_raw_swap_lock_linked)).

<div class="ref-item" id="std-rt-mutex_raw_swap_lock_linked"><a class="ref-name" href="#std-rt-mutex_raw_swap_lock_linked">std.rt.mutex_raw_swap_lock_linked</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/mutex.blood#L595" target="_blank" rel="noopener" title="std.rt.mutex_raw_swap_lock_linked on GitHub">std/sync/mutex.blood ↗</a></div>

```blood sig
pub fn std.rt.mutex_raw_swap_lock_linked(state_a: u64, node_a: u64, depth: u64) -> (bool, u64)
```

Swaps `MUTEX_LOCKED_CONTENDED` into raw word `state_a` and, when the prior state was
`MUTEX_UNLOCKED` or `MUTEX_POISONED`, links `node_a` (when `depth != 0`) in one uncounted unit.
Same `(node_a, depth)` and unlock-pairing preconditions as [`std.rt.mutex_raw_try_lock_linked`](std-sync.html#std-rt-mutex_raw_try_lock_linked).

<div class="ref-item" id="std-rt-mutex_raw_try_lock_linked"><a class="ref-name" href="#std-rt-mutex_raw_try_lock_linked">std.rt.mutex_raw_try_lock_linked</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/mutex.blood#L583" target="_blank" rel="noopener" title="std.rt.mutex_raw_try_lock_linked on GitHub">std/sync/mutex.blood ↗</a></div>

```blood sig
pub fn std.rt.mutex_raw_try_lock_linked(state_a: u64, node_a: u64, depth: u64) -> (bool, u64)
```

Attempts `MUTEX_UNLOCKED -> MUTEX_LOCKED` on raw word `state_a` and, on success, links
`node_a` (when `depth != 0`) inside one uncounted unit. `(node_a, depth)` must come from an
enclosing [`std.rt.mutex_unwind_slot`](std-sync.html#std-rt-mutex_unwind_slot) with no active link (never `node_a == 0` when
`depth != 0`); pair a `true` return with [`std.rt.mutex_raw_unlock_linked`](std-sync.html#std-rt-mutex_raw_unlock_linked).

<div class="ref-item" id="std-rt-mutex_raw_unlock_linked"><a class="ref-name" href="#std-rt-mutex_raw_unlock_linked">std.rt.mutex_raw_unlock_linked</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/mutex.blood#L603" target="_blank" rel="noopener" title="std.rt.mutex_raw_unlock_linked on GitHub">std/sync/mutex.blood ↗</a></div>

```blood sig
pub fn std.rt.mutex_raw_unlock_linked(state_a: u64, tok: u64)
```

Unlinks `tok` and releases raw lock word `state_a` inside one uncounted unit.

<div class="ref-item" id="std-rt-mutex_try_lock_at"><a class="ref-name" href="#std-rt-mutex_try_lock_at">std.rt.mutex_try_lock_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/mutex.blood#L332" target="_blank" rel="noopener" title="std.rt.mutex_try_lock_at on GitHub">std/sync/mutex.blood ↗</a></div>

```blood sig
pub fn std.rt.mutex_try_lock_at(state_a: u64, owner_a: u64) -> bool
```

<div class="ref-item" id="std-rt-mutex_unlock_at"><a class="ref-name" href="#std-rt-mutex_unlock_at">std.rt.mutex_unlock_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/mutex.blood#L364" target="_blank" rel="noopener" title="std.rt.mutex_unlock_at on GitHub">std/sync/mutex.blood ↗</a></div>

```blood sig
pub fn std.rt.mutex_unlock_at(state_a: u64, owner_a: u64)
```

<div class="ref-item" id="std-rt-mutex_unlock_raw"><a class="ref-name" href="#std-rt-mutex_unlock_raw">std.rt.mutex_unlock_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/mutex.blood#L199" target="_blank" rel="noopener" title="std.rt.mutex_unlock_raw on GitHub">std/sync/mutex.blood ↗</a></div>

```blood sig
pub fn std.rt.mutex_unlock_raw(state_a: u64)
```

Releases a lock acquired with [`std.rt.mutex_lock_raw`](std-sync.html#std-rt-mutex_lock_raw).

<div class="ref-item" id="std-rt-mutex_unwind_enter"><a class="ref-name" href="#std-rt-mutex_unwind_enter">std.rt.mutex_unwind_enter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/mutex.blood#L467" target="_blank" rel="noopener" title="std.rt.mutex_unwind_enter on GitHub">std/sync/mutex.blood ↗</a></div>

```blood sig
pub fn std.rt.mutex_unwind_enter(node_a: u64) -> u64
```

Links `node_a` (a caller-frame `MutexUnwindNode`'s address) at this thread's
held-critical-section head and returns the previous head, the token
[`std.rt.mutex_unwind_leave`](std-sync.html#std-rt-mutex_unwind_leave) restores. Skips TLS linking when `depth == 0` (no enclosing
`@export` trap-unwind frame, matching `std.tasks`) or under the VM.

<div class="ref-item" id="std-rt-mutex_unwind_leave"><a class="ref-name" href="#std-rt-mutex_unwind_leave">std.rt.mutex_unwind_leave</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/mutex.blood#L478" target="_blank" rel="noopener" title="std.rt.mutex_unwind_leave on GitHub">std/sync/mutex.blood ↗</a></div>

```blood sig
pub fn std.rt.mutex_unwind_leave(token: u64)
```

Pops back to `token`, the head [`std.rt.mutex_unwind_enter`](std-sync.html#std-rt-mutex_unwind_enter) reported: this section's `T` is
written back, so the trap-unwind guard must no longer poison it.

<div class="ref-item" id="std-rt-mutex_unwind_slot"><a class="ref-name" href="#std-rt-mutex_unwind_slot">std.rt.mutex_unwind_slot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/mutex.blood#L559" target="_blank" rel="noopener" title="std.rt.mutex_unwind_slot on GitHub">std/sync/mutex.blood ↗</a></div>

```blood sig
pub fn std.rt.mutex_unwind_slot<R: ?Discard>(body: (u64, u64) -> R from { body } fails E) -> R fails E
```

Allocates a blank caller-frame `MutexUnwindNode` and passes `(node_a, depth)` to `body`
(`node_a == 0` when `depth == 0`) for use with [`std.rt.mutex_raw_try_lock_linked`](std-sync.html#std-rt-mutex_raw_try_lock_linked),
[`std.rt.mutex_raw_swap_lock_linked`](std-sync.html#std-rt-mutex_raw_swap_lock_linked), and [`std.rt.mutex_raw_unlock_linked`](std-sync.html#std-rt-mutex_raw_unlock_linked). Callers must hold
at most one active link per `node_a`, must not reuse `depth` inside a nested `@export` frame,
and must pair every winning acquire with `defer std.rt.mutex_raw_unlock_linked` before `body`
exits.

<div class="ref-item" id="std-rt-mutex_with_at"><a class="ref-name" href="#std-rt-mutex_with_at">std.rt.mutex_with_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/mutex.blood#L541" target="_blank" rel="noopener" title="std.rt.mutex_with_at on GitHub">std/sync/mutex.blood ↗</a></div>

```blood sig
pub fn std.rt.mutex_with_at<R: ?Discard>(state_a: u64, owner_a: u64, body: () -> R from { body } fails E) -> R fails E
```

Runs `body` under the raw `(state_a, owner_a)` mutex with acquire+link and unlink+unlock fused
in uncounted helpers, so a trap caught by an enclosing `@export` frame always poisons the lock.

<div class="ref-item" id="std-rt-park_u32"><a class="ref-name" href="#std-rt-park_u32">std.rt.park_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/atomic.blood#L100" target="_blank" rel="noopener" title="std.rt.park_u32 on GitHub">std/sync/atomic.blood ↗</a></div>

```blood sig
pub fn std.rt.park_u32(addr: u64, expected: u32)
```

<div class="ref-item" id="std-rt-park_u32_raw"><a class="ref-name" href="#std-rt-park_u32_raw">std.rt.park_u32_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/atomic.blood#L97" target="_blank" rel="noopener" title="std.rt.park_u32_raw on GitHub">std/sync/atomic.blood ↗</a></div>

```blood sig
pub fn std.rt.park_u32_raw(addr: u64, expected: u32) = @intrinsic("park_u32")
```

Unhooked futex primitives for runtime internals (lockdep, once latches, deterministic scheduler).

<div class="ref-item" id="std-rt-rt_slice_mut_at"><a class="ref-name" href="#std-rt-rt_slice_mut_at">std.rt.rt_slice_mut_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/atomic.blood#L104" target="_blank" rel="noopener" title="std.rt.rt_slice_mut_at on GitHub">std/sync/atomic.blood ↗</a></div>

```blood sig
pub fn std.rt.rt_slice_mut_at<T>(addr: u64) -> [T] = @intrinsic("rt_slice_mut_at")
```

<div class="ref-item" id="std-rt-shared_atomic_addr"><a class="ref-name" href="#std-rt-shared_atomic_addr">std.rt.shared_atomic_addr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/shared.blood#L387" target="_blank" rel="noopener" title="std.rt.shared_atomic_addr on GitHub">std/sync/shared.blood ↗</a></div>

```blood sig
pub fn std.rt.shared_atomic_addr<T: std.Copy>(s: Shared<Atomic<T>>) -> u64
```

The boxed atomic's address (std realm): CAS/load/store without a lock.

<div class="ref-item" id="std-rt-shared_clone_at"><a class="ref-name" href="#std-rt-shared_clone_at">std.rt.shared_clone_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/shared.blood#L398" target="_blank" rel="noopener" title="std.rt.shared_clone_at on GitHub">std/sync/shared.blood ↗</a></div>

```blood sig
pub fn std.rt.shared_clone_at<T: ?Discard + std.Portable + std.Shareable>(raw: u64) -> Shared<T>
```

<div class="ref-item" id="std-rt-shared_mutex_clone_at"><a class="ref-name" href="#std-rt-shared_mutex_clone_at">std.rt.shared_mutex_clone_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/shared.blood#L415" target="_blank" rel="noopener" title="std.rt.shared_mutex_clone_at on GitHub">std/sync/shared.blood ↗</a></div>

```blood sig
pub fn std.rt.shared_mutex_clone_at<T: std.Portable>(raw: u64) -> Shared<Mutex<T>>
```

<div class="ref-item" id="std-rt-shared_mutex_raw_ptr"><a class="ref-name" href="#std-rt-shared_mutex_raw_ptr">std.rt.shared_mutex_raw_ptr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/shared.blood#L414" target="_blank" rel="noopener" title="std.rt.shared_mutex_raw_ptr on GitHub">std/sync/shared.blood ↗</a></div>

```blood sig
pub fn std.rt.shared_mutex_raw_ptr<T: std.Portable>(s: Shared<Mutex<T>>) -> u64
```

<div class="ref-item" id="std-rt-shared_off_for"><a class="ref-name" href="#std-rt-shared_off_for">std.rt.shared_off_for</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/shared.blood#L83" target="_blank" rel="noopener" title="std.rt.shared_off_for on GitHub">std/sync/shared.blood ↗</a></div>

```blood sig
pub fn std.rt.shared_off_for(align: u64) -> u64
```

Where `T` starts in its aligned box: past the count word, rounded up to its alignment.
This is the one definition of `Shared<T>`'s payload offset: the box allocators here and in
`std.rt` use it at run time, and `compiler/llvm/llvm_type_glue.blood` calls it at compile time
for the drop glue's payload `getelementptr`, so a box's payload can never move in one place only.
Tiny, so `@inline(always)` folds it across `--lto=off` units.

<div class="ref-item" id="std-rt-shared_raw_ptr"><a class="ref-name" href="#std-rt-shared_raw_ptr">std.rt.shared_raw_ptr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/shared.blood#L397" target="_blank" rel="noopener" title="std.rt.shared_raw_ptr on GitHub">std/sync/shared.blood ↗</a></div>

```blood sig
pub fn std.rt.shared_raw_ptr<T: ?Discard + std.Portable + std.Shareable>(s: Shared<T>) -> u64
```

Std-realm raw address bridge for `par_map` workers (Law S3/S4: sealed from `Realm.User`).

<div class="ref-item" id="std-rt-shared_with_at"><a class="ref-name" href="#std-rt-shared_with_at">std.rt.shared_with_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/shared.blood#L401" target="_blank" rel="noopener" title="std.rt.shared_with_at on GitHub">std/sync/shared.blood ↗</a></div>

```blood sig
pub fn std.rt.shared_with_at<T: ?Discard + std.Portable + std.Shareable, R>(raw: u64, f: |T| -> R from { f }) -> R
```

Borrows the payload at `raw` without touching the refcount (std realm). The caller must
hold a live `Shared<T>` for `raw` across the call, e.g. one pinned per worker round.

<div class="ref-item" id="std-rt-sink_clone_at"><a class="ref-name" href="#std-rt-sink_clone_at">std.rt.sink_clone_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L371" target="_blank" rel="noopener" title="std.rt.sink_clone_at on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub fn std.rt.sink_clone_at<T: ?Discard + std.Portable>(chan_a: u64) -> Sink<T>
```

<div class="ref-item" id="std-rt-sink_from_raw"><a class="ref-name" href="#std-rt-sink_from_raw">std.rt.sink_from_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L302" target="_blank" rel="noopener" title="std.rt.sink_from_raw on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub fn std.rt.sink_from_raw<T: ?Discard + std.Portable>(raw: SinkRaw) -> Sink<T>
```

<div class="ref-item" id="std-rt-sink_into_raw"><a class="ref-name" href="#std-rt-sink_into_raw">std.rt.sink_into_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood#L301" target="_blank" rel="noopener" title="std.rt.sink_into_raw on GitHub">std/sync/channel.blood ↗</a></div>

```blood sig
pub fn std.rt.sink_into_raw<T: ?Discard + std.Portable>(move s: Sink<T>) -> SinkRaw
```

Std-realm raw `Sink` conversions (Law S3/S4: blocked from `Realm.User` to prevent type confusion).
`into_raw` hands the sink's reference to the raw handle and `from_raw` takes it back;
`clone_at` adds a reference.

<div class="ref-item" id="std-rt-vec_backing"><a class="ref-name" href="#std-rt-vec_backing">std.rt.vec_backing</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/shared.blood#L55" target="_blank" rel="noopener" title="std.rt.vec_backing on GitHub">std/sync/shared.blood ↗</a></div>

```blood sig
pub fn std.rt.vec_backing<T: ?Discard>(v: Vec<T>) -> std.rt.BorrowBacking<T>
```

`v`'s items, for [`std.rt.borrow_backing_at`](std-sync.html#std-rt-borrow_backing_at) while `v` is neither moved out of its heap
block nor written. Empty for an empty `v`, and under the BIR VM, whose values have no raw
address: a caller then keeps its owned path.

<div class="ref-item" id="std-rt-wake_all_u32"><a class="ref-name" href="#std-rt-wake_all_u32">std.rt.wake_all_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/atomic.blood#L102" target="_blank" rel="noopener" title="std.rt.wake_all_u32 on GitHub">std/sync/atomic.blood ↗</a></div>

```blood sig
pub fn std.rt.wake_all_u32(addr: u64)
```

<div class="ref-item" id="std-rt-wake_all_u32_raw"><a class="ref-name" href="#std-rt-wake_all_u32_raw">std.rt.wake_all_u32_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/atomic.blood#L99" target="_blank" rel="noopener" title="std.rt.wake_all_u32_raw on GitHub">std/sync/atomic.blood ↗</a></div>

```blood sig
pub fn std.rt.wake_all_u32_raw(addr: u64) = @intrinsic("wake_all_u32")
```

<div class="ref-item" id="std-rt-wake_one_u32"><a class="ref-name" href="#std-rt-wake_one_u32">std.rt.wake_one_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/atomic.blood#L101" target="_blank" rel="noopener" title="std.rt.wake_one_u32 on GitHub">std/sync/atomic.blood ↗</a></div>

```blood sig
pub fn std.rt.wake_one_u32(addr: u64)
```

<div class="ref-item" id="std-rt-wake_one_u32_raw"><a class="ref-name" href="#std-rt-wake_one_u32_raw">std.rt.wake_one_u32_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/atomic.blood#L98" target="_blank" rel="noopener" title="std.rt.wake_one_u32_raw on GitHub">std/sync/atomic.blood ↗</a></div>

```blood sig
pub fn std.rt.wake_one_u32_raw(addr: u64) = @intrinsic("wake_one_u32")
```

<div class="ref-item" id="std-sync-fence"><a class="ref-name" href="#std-sync-fence">std.sync.fence</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/atomic.blood#L29" target="_blank" rel="noopener" title="std.sync.fence on GitHub">std/sync/atomic.blood ↗</a></div>

```blood sig
pub fn fence(order: Ordering) = @intrinsic("atomic_fence")
```

<div class="ref-item" id="std-sync-latch_process_seed"><a class="ref-name" href="#std-sync-latch_process_seed">std.sync.latch_process_seed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/atomic.blood#L39" target="_blank" rel="noopener" title="std.sync.latch_process_seed on GitHub">std/sync/atomic.blood ↗</a></div>

```blood sig
pub fn latch_process_seed(initial: u64) -> u64
```

Returns this runtime root's once-latched non-zero 64-bit seed, atomically storing `initial | 1`
on the first call and returning the latched value on every subsequent call.

<div class="ref-item" id="std-sync-next_unique_id"><a class="ref-name" href="#std-sync-next_unique_id">std.sync.next_unique_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/atomic.blood#L33" target="_blank" rel="noopener" title="std.sync.next_unique_id on GitHub">std/sync/atomic.blood ↗</a></div>

```blood sig
pub fn next_unique_id() -> u64
```

Monotonic lock-free identifier per runtime root (`RtRoot`), wrapping on 64-bit exhaustion.

<div class="ref-item" id="std-sync-wait_any"><a class="ref-name" href="#std-sync-wait_any">std.sync.wait_any</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/wait_any.blood#L196" target="_blank" rel="noopener" title="std.sync.wait_any on GitHub">std/sync/wait_any.blood ↗</a></div>

```blood sig
pub fn wait_any(mut s: IoSlot, sources: [WaitSource], deadline_ns: Option<u64>) -> Option<u32> needs { std.sys.Poll } fails { std.sys.IoError, std.tasks.Cancelled }
```

Waits until one of `sources` is ready, `deadline_ns` (on `wait_clock_ns`) passes, or the
calling thread's task scope is cancelled, and answers the ready source's index in `sources`
(`None` at the deadline).

- Ready before any wait: an already-due timer, an already-signalled inbox, a channel holding a
  handed-off item, with an item queued or closed, a descriptor readiness an earlier wait or poll
  saw and did not report, a source `IoSlot.turn` has queued but not yet emitted, or an elapsed
  deadline answer at once with no system call. The lowest index wins. A scope already cancelled
  fails [`std.tasks.Cancelled`](std-tasks.html#std-tasks-Cancelled) before anything else, and so does one cancelled before the wait
  takes a readiness or returns (a signal sent after the cancel stays pending; an item a send
  handed off stays held in its channel source).
- Deadline against timers: a timer counts only if it falls due no later than the deadline, so
  a later timer never beats an earlier deadline however late the waiter is scheduled.
- Readiness is level-triggered except where it is consumed: a won inbox signal is consumed
  (signals before the next wait coalesce into one); a due timer stays ready until it is moved
  (`IoSlot.set_timer`) or removed; a channel stays ready while it holds an item or is closed,
  and its item is taken with `IoSlot.chan_recv` (another receiver may take a queued item
  first, so `chan_recv` can answer `Empty`).
- Handles a slot no longer holds (removed) are skipped; a handle minted by another slot is a
  caller error (memory-safe, but it may name an unrelated row here). An empty list (or one with
  no live source) answers `None` at once without a deadline, and with one sleeps until the
  deadline or cancellation.
- Cancellation is observed for native task scopes (`std.rt.cancel_scope_state`). A list with a
  descriptor relies on the [`std.sys.Poll`](std-sys.html#std-sys-Poll) provider ending its wait on cancel (`Poll.Live`
  does); with any other provider the waiter re-checks the scope at least once a second. VM fibers
  (`Tasks.Deterministic`) never cancel a wait; under them an untimed wait without a descriptor
  parks on its claim word, and a timed one re-checks it every 1 ms of virtual time (so, like
  `Channel.recv_timeout` there, it sees a claim only once virtual time advances). A
  `std.u64.MAX` deadline or timer never expires on that clock (`std.u64.MAX - 1` is the largest
  finite deadline): without a descriptor and with no earlier finite deadline or timer, the wait
  parks on its claim word (including when no source is live and `deadline_ns` is
  `Some(std.u64.MAX)`, unlike `None`, which returns at once); with a descriptor, it keeps polling
  non-blockingly and naps up to `std.u64.MAX - 1`, yielding once there. On WASM, which cannot
  block, a wait with nothing ready answers `None` at once.
- With no descriptor in the list the waiter parks on its claim word, so every inbox signal,
  channel send or close and native cancel wakes it at once. A list with a descriptor waits in
  the slot's [`std.sys.Poller`](std-sys.html#std-sys-Poller) instead. Inboxes and channels wake the system queue through
  its [`std.sys.Waker`](std-sys.html#std-sys-Waker) channel. A non-system queue or one that cannot open a wake channel
  falls back to checking those sources every `WAIT_IO_SLICE_NS` (1 ms). A provider
  wrapping a system queue must return from `wait` on its wake events. A mixed wait
  rechecks at least once a second in case signalling the kernel channel fails.
  Readiness the queue reports for a descriptor outside the list is latched for later; while
  only such descriptors are ready the waiter naps a slice between polls instead of spinning.
- A slot bound to a pool worker (`std.rt.io_slot_bind`) has its `parked` bit set around every
  block.
- Timers and deadlines run on `wait_clock_ns`, not on a readiness queue's own clock: a
  simulated queue that keeps separate time (`std.sim.SimPoll`) does not drive timed waits. On
  native targets, if `wait_clock_ns` fails (`0`), stalls, or steps backward, completed host
  parks, genuine host-backed poll timeouts, and bounded stalled-clock backoff naps also advance
  the earliest timer and `deadline_ns` so the outer wait still makes progress.

<div class="ref-item" id="std-sync-wait_clock_ns"><a class="ref-name" href="#std-sync-wait_clock_ns">std.sync.wait_clock_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/wait_any.blood#L135" target="_blank" rel="noopener" title="std.sync.wait_clock_ns on GitHub">std/sync/wait_any.blood ↗</a></div>

```blood sig
pub fn wait_clock_ns() -> u64
```

The clock `wait_any` deadlines and `IoSlot.timer` deadlines are read on: nanoseconds from an
arbitrary fixed point (`std.rt.monotonic_ns`; the virtual clock `std.tasks.fiber_now` under VM
fibers, where `std.u64.MAX` is a non-expiring sentinel and `std.u64.MAX - 1` is the largest
finite deadline).


## Methods

<p class="ref-owner" id="of-std-Vec">std.Vec</p>

<div class="ref-item" id="std-Vec-zeroed_atomic_u32"><a class="ref-name" href="#std-Vec-zeroed_atomic_u32">std.Vec.zeroed_atomic_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/atomic.blood#L70" target="_blank" rel="noopener" title="std.Vec.zeroed_atomic_u32 on GitHub">std/sync/atomic.blood ↗</a></div>

```blood sig
pub fn std.Vec.zeroed_atomic_u32(n: u64) -> Vec<std.sync.Atomic<u32>>
```

A vector of `n` zero-initialized `Atomic<u32>` cells backed by `std.rt.buf_alloc_zeroed_buf`
(host `calloc` once the block reaches `std.rt.BUF_ZERO_CALLOC_MIN` with no sanitizer active,
or a zeroed cached/guarded/scrubbed block otherwise). Returns an empty vector with zero heap
allocations when `n == 0`, and traps `arena_out_of_memory` if `n` reaches or overflows the
buffer capacity limit.

<div class="ref-item" id="std-Vec-zeroed_atomic_u64"><a class="ref-name" href="#std-Vec-zeroed_atomic_u64">std.Vec.zeroed_atomic_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/atomic.blood#L79" target="_blank" rel="noopener" title="std.Vec.zeroed_atomic_u64 on GitHub">std/sync/atomic.blood ↗</a></div>

```blood sig
pub fn std.Vec.zeroed_atomic_u64(n: u64) -> Vec<std.sync.Atomic<u64>>
```

A vector of `n` zero-initialized `Atomic<u64>` cells backed by `std.rt.buf_alloc_zeroed_buf`
(host `calloc` once the block reaches `std.rt.BUF_ZERO_CALLOC_MIN` with no sanitizer active,
or a zeroed cached/guarded/scrubbed block otherwise). Returns an empty vector with zero heap
allocations when `n == 0`, and traps `arena_out_of_memory` if `n` reaches or overflows the
buffer capacity limit.


## Constants

<div class="ref-item" id="std-sync-CACHE_LINE_BYTES"><a class="ref-name" href="#std-sync-CACHE_LINE_BYTES">std.sync.CACHE_LINE_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/cache_padded.blood#L7" target="_blank" rel="noopener" title="std.sync.CACHE_LINE_BYTES on GitHub">std/sync/cache_padded.blood ↗</a></div>

```blood sig
pub const CACHE_LINE_BYTES: u64
```

The separation that keeps two hot words off one cache line: Apple Silicon's line is 128
bytes, and the L2 spatial prefetcher on many x86-64 cores pulls 64-byte lines in 128-byte pairs.

<div class="ref-item" id="std-sync-MUTEX_LOCKED"><a class="ref-name" href="#std-sync-MUTEX_LOCKED">std.sync.MUTEX_LOCKED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/mutex.blood#L9" target="_blank" rel="noopener" title="std.sync.MUTEX_LOCKED on GitHub">std/sync/mutex.blood ↗</a></div>

```blood sig
pub const MUTEX_LOCKED: u32
```

<div class="ref-item" id="std-sync-MUTEX_LOCKED_CONTENDED"><a class="ref-name" href="#std-sync-MUTEX_LOCKED_CONTENDED">std.sync.MUTEX_LOCKED_CONTENDED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/mutex.blood#L10" target="_blank" rel="noopener" title="std.sync.MUTEX_LOCKED_CONTENDED on GitHub">std/sync/mutex.blood ↗</a></div>

```blood sig
pub const MUTEX_LOCKED_CONTENDED: u32
```

<div class="ref-item" id="std-sync-MUTEX_NODE_BYTES"><a class="ref-name" href="#std-sync-MUTEX_NODE_BYTES">std.sync.MUTEX_NODE_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/mutex.blood#L45" target="_blank" rel="noopener" title="std.sync.MUTEX_NODE_BYTES on GitHub">std/sync/mutex.blood ↗</a></div>

```blood sig
pub const MUTEX_NODE_BYTES: u64
```

The node's size, the `[6 x i64]` its stack slot is.

<div class="ref-item" id="std-sync-MUTEX_NODE_DEPTH"><a class="ref-name" href="#std-sync-MUTEX_NODE_DEPTH">std.sync.MUTEX_NODE_DEPTH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/mutex.blood#L35" target="_blank" rel="noopener" title="std.sync.MUTEX_NODE_DEPTH on GitHub">std/sync/mutex.blood ↗</a></div>

```blood sig
pub const MUTEX_NODE_DEPTH: u64
```

<div class="ref-item" id="std-sync-MUTEX_NODE_OWNER"><a class="ref-name" href="#std-sync-MUTEX_NODE_OWNER">std.sync.MUTEX_NODE_OWNER</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/mutex.blood#L34" target="_blank" rel="noopener" title="std.sync.MUTEX_NODE_OWNER on GitHub">std/sync/mutex.blood ↗</a></div>

```blood sig
pub const MUTEX_NODE_OWNER: u64
```

<div class="ref-item" id="std-sync-MUTEX_NODE_PREV"><a class="ref-name" href="#std-sync-MUTEX_NODE_PREV">std.sync.MUTEX_NODE_PREV</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/mutex.blood#L32" target="_blank" rel="noopener" title="std.sync.MUTEX_NODE_PREV on GitHub">std/sync/mutex.blood ↗</a></div>

```blood sig
pub const MUTEX_NODE_PREV: u64
```

The trap-unwind protocol this file and the compiler's emitted walk
(`compiler/llvm/llvm_crash_unwind.blood` `write_mutex_unwind`) share, stated once: the two
`RtTls` words above, the six words of the `MutexUnwindNode` a held section links
(`MutexUnwindNode`), and the poison word `MUTEX_POISONED` the walk exchanges into a skipped
section's lock. The emitted LLVM reads these, so the two writers cannot drift apart.

<div class="ref-item" id="std-sync-MUTEX_NODE_STATE"><a class="ref-name" href="#std-sync-MUTEX_NODE_STATE">std.sync.MUTEX_NODE_STATE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/mutex.blood#L33" target="_blank" rel="noopener" title="std.sync.MUTEX_NODE_STATE on GitHub">std/sync/mutex.blood ↗</a></div>

```blood sig
pub const MUTEX_NODE_STATE: u64
```

<div class="ref-item" id="std-sync-MUTEX_NODE_WAKE_A"><a class="ref-name" href="#std-sync-MUTEX_NODE_WAKE_A">std.sync.MUTEX_NODE_WAKE_A</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/mutex.blood#L42" target="_blank" rel="noopener" title="std.sync.MUTEX_NODE_WAKE_A on GitHub">std/sync/mutex.blood ↗</a></div>

```blood sig
pub const MUTEX_NODE_WAKE_A: u64
```

Two optional `u32` futex words (`0` = none) that peers of this section park on outside the
lock, such as a channel's not-empty / not-full pair. Waking the lock word alone would leave
those peers parked forever on a cell nobody will signal again, so after poisoning the walk adds
`1` to each named word and wakes everything parked on it: a woken peer retries, finds the lock
poisoned and traps instead. The bump comes after the poison exchange, so a peer that reads the
bumped word also reads the poison, and a peer about to park on the old value sees it changed.

<div class="ref-item" id="std-sync-MUTEX_NODE_WAKE_B"><a class="ref-name" href="#std-sync-MUTEX_NODE_WAKE_B">std.sync.MUTEX_NODE_WAKE_B</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/mutex.blood#L43" target="_blank" rel="noopener" title="std.sync.MUTEX_NODE_WAKE_B on GitHub">std/sync/mutex.blood ↗</a></div>

```blood sig
pub const MUTEX_NODE_WAKE_B: u64
```

<div class="ref-item" id="std-sync-MUTEX_POISONED"><a class="ref-name" href="#std-sync-MUTEX_POISONED">std.sync.MUTEX_POISONED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/mutex.blood#L15" target="_blank" rel="noopener" title="std.sync.MUTEX_POISONED on GitHub">std/sync/mutex.blood ↗</a></div>

```blood sig
pub const MUTEX_POISONED: u32
```

Unrecoverable: the guarded value may already be moved out of its slot (an `@export` trap skips
the `defer` write-back). A poisoned cell is never acquirable and never reopened, so
`mutex_lock_slow_inner`, `mutex_lock_raw_slow`, and every `try_*` path trap
deterministically instead of parking on, or reading, a dead cell.

<div class="ref-item" id="std-sync-MUTEX_UNLOCKED"><a class="ref-name" href="#std-sync-MUTEX_UNLOCKED">std.sync.MUTEX_UNLOCKED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/mutex.blood#L8" target="_blank" rel="noopener" title="std.sync.MUTEX_UNLOCKED on GitHub">std/sync/mutex.blood ↗</a></div>

```blood sig
pub const MUTEX_UNLOCKED: u32
```

The live lock words. `UNLOCKED` is acquirable, `LOCKED` is held by one thread, and
`LOCKED_CONTENDED` is held with at least one parked contender, so releasing it wakes one.

<div class="ref-item" id="std-sync-TLS_EXPORT_DEPTH"><a class="ref-name" href="#std-sync-TLS_EXPORT_DEPTH">std.sync.TLS_EXPORT_DEPTH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/mutex.blood#L25" target="_blank" rel="noopener" title="std.sync.TLS_EXPORT_DEPTH on GitHub">std/sync/mutex.blood ↗</a></div>

```blood sig
pub const TLS_EXPORT_DEPTH: u64
```

`std.rt.RtTls` word 8: how many `@export` frames this thread is inside.
`@__blood_export_enter` raises it, `@__blood_export_leave` lowers it, and a section tagged at
depth `d` is poisoned only by the unwind of a frame at depth `d` — so a nested `@export` whose
call traps poisons its own sections and leaves an outer frame's live lock alone.

<div class="ref-item" id="std-sync-TLS_HELD_MUTEX"><a class="ref-name" href="#std-sync-TLS_HELD_MUTEX">std.sync.TLS_HELD_MUTEX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/mutex.blood#L20" target="_blank" rel="noopener" title="std.sync.TLS_HELD_MUTEX on GitHub">std/sync/mutex.blood ↗</a></div>

```blood sig
pub const TLS_HELD_MUTEX: u64
```

`std.rt.RtTls` word 7: this thread's head of the critical sections that currently hold `T`
moved out of its slot (`MutexUnwindNode`s, innermost first). `@__blood_export_unwind` walks it
before `_longjmp` and poisons every section the skipped `defer` would have unlocked.


## Trait implementations

<p class="ref-impls"><code id="std-Eq_for_Pinned">std.Eq for std.Pinned</code> <code id="std-Show_for_Pinned">std.Show for std.Pinned</code> <code id="std-sync-Eq_for_ChannelClosed">std.Eq for std.sync.ChannelClosed</code> <code id="std-sync-Eq_for_FlightName">std.Eq for std.sync.FlightName</code> <code id="std-sync-Eq_for_Ordering">std.Eq for std.sync.Ordering</code> <code id="std-sync-Eq_for_RecvTimeoutError">std.Eq for std.sync.RecvTimeoutError</code> <code id="std-sync-Eq_for_RingSpin">std.Eq for std.sync.RingSpin</code> <code id="std-sync-Eq_for_SinkRaw">std.Eq for std.sync.SinkRaw</code> <code id="std-sync-Eq_for_TryRecvError">std.Eq for std.sync.TryRecvError</code> <code id="std-sync-Eq_for_WaitKind">std.Eq for std.sync.WaitKind</code> <code id="std-sync-Eq_for_WaitSource">std.Eq for std.sync.WaitSource</code> <code id="std-sync-Hash_for_FlightName">std.Hash for std.sync.FlightName</code> <code id="std-sync-Show_for_ChannelClosed">std.Show for std.sync.ChannelClosed</code> <code id="std-sync-Show_for_RecvTimeoutError">std.Show for std.sync.RecvTimeoutError</code> <code id="std-sync-Show_for_TryRecvError">std.Show for std.sync.TryRecvError</code> <code id="std-sync-Show_for_WaitKind">std.Show for std.sync.WaitKind</code></p>


## Files

| File | Items |
|---|---|
| [std/sync/atomic.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/atomic.blood) | 34 |
| [std/sync/barrier.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/barrier.blood) | 4 |
| [std/sync/cache_padded.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/cache_padded.blood) | 4 |
| [std/sync/cell.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/cell.blood) | 6 |
| [std/sync/channel.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/channel.blood) | 40 |
| [std/sync/flight.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/flight.blood) | 8 |
| [std/sync/io_slot.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/io_slot.blood) | 25 |
| [std/sync/latch.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/latch.blood) | 9 |
| [std/sync/mutex.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/mutex.blood) | 34 |
| [std/sync/pinned.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/pinned.blood) | 1 |
| [std/sync/semaphore.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/semaphore.blood) | 10 |
| [std/sync/shared.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/shared.blood) | 32 |
| [std/sync/wait_any.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/wait_any.blood) | 7 |
| [std/sync/wait_flag.blood](https://github.com/anomalyco/blood/blob/v0.0.24/std/sync/wait_flag.blood) | 7 |

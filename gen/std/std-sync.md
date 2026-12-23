---
title: std/sync
description: Shared, Mutex, Channel, atomics and other synchronization. 211 public items, generated from blood's own signatures and doc comments.
---

Generated with `blood map --sig --docs` from blood 0.0.19. Parameters borrow unless the signature says `mut` or `move`. Look one up offline with `blood show --docs NAME`.

| File | Items |
|---|---|
| [std/sync/atomic.blood](#std-sync-atomic-blood) | 34 |
| [std/sync/barrier.blood](#std-sync-barrier-blood) | 4 |
| [std/sync/cache_padded.blood](#std-sync-cache-padded-blood) | 4 |
| [std/sync/cell.blood](#std-sync-cell-blood) | 6 |
| [std/sync/channel.blood](#std-sync-channel-blood) | 40 |
| [std/sync/io_slot.blood](#std-sync-io-slot-blood) | 25 |
| [std/sync/latch.blood](#std-sync-latch-blood) | 9 |
| [std/sync/mutex.blood](#std-sync-mutex-blood) | 32 |
| [std/sync/pinned.blood](#std-sync-pinned-blood) | 1 |
| [std/sync/semaphore.blood](#std-sync-semaphore-blood) | 10 |
| [std/sync/shared.blood](#std-sync-shared-blood) | 32 |
| [std/sync/wait_any.blood](#std-sync-wait-any-blood) | 7 |
| [std/sync/wait_flag.blood](#std-sync-wait-flag-blood) | 7 |

## std/sync/atomic.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sync-Atomic"><a class="ref-name" href="#std-sync-Atomic">std.sync.Atomic</a></div>

```blood sig
pub struct Atomic<T>
```

Inline, movable atomic cell (`Portable + Shareable` for `T: Portable + Shareable`).

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-sync-Ordering"><a class="ref-name" href="#std-sync-Ordering">std.sync.Ordering</a></div>

```blood sig
pub enum Ordering
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-rt-atomic_addr"><a class="ref-name" href="#std-rt-atomic_addr">std.rt.atomic_addr</a></div>

```blood sig
pub fn std.rt.atomic_addr<T: std.Copy>(a: Atomic<T>) -> u64 = @intrinsic("atomic_addr")
```

Std-realm address-based primitives (Law S3/S4: blocked from `Realm.User`, shared across `std`).

<div class="ref-item" id="std-rt-atomic_cas_at"><a class="ref-name" href="#std-rt-atomic_cas_at">std.rt.atomic_cas_at</a></div>

```blood sig
pub fn std.rt.atomic_cas_at<T: std.Copy>(addr: u64, expected: T, desired: T, ok: Ordering, fail_order: Ordering) -> (T, bool) = @intrinsic("atomic_compare_exchange_at")
```

<div class="ref-item" id="std-rt-atomic_fetch_add_at"><a class="ref-name" href="#std-rt-atomic_fetch_add_at">std.rt.atomic_fetch_add_at</a></div>

```blood sig
pub fn std.rt.atomic_fetch_add_at<T: std.Copy>(addr: u64, val: T, order: Ordering) -> T = @intrinsic("atomic_fetch_add_at")
```

<div class="ref-item" id="std-rt-atomic_fetch_or_at"><a class="ref-name" href="#std-rt-atomic_fetch_or_at">std.rt.atomic_fetch_or_at</a></div>

```blood sig
pub fn std.rt.atomic_fetch_or_at<T: std.Copy>(addr: u64, val: T, order: Ordering) -> T = @intrinsic("atomic_fetch_or_at")
```

<div class="ref-item" id="std-rt-atomic_fetch_sub_at"><a class="ref-name" href="#std-rt-atomic_fetch_sub_at">std.rt.atomic_fetch_sub_at</a></div>

```blood sig
pub fn std.rt.atomic_fetch_sub_at<T: std.Copy>(addr: u64, val: T, order: Ordering) -> T = @intrinsic("atomic_fetch_sub_at")
```

<div class="ref-item" id="std-rt-atomic_load_at"><a class="ref-name" href="#std-rt-atomic_load_at">std.rt.atomic_load_at</a></div>

```blood sig
pub fn std.rt.atomic_load_at<T: std.Copy>(addr: u64, order: Ordering) -> T = @intrinsic("atomic_load_at")
```

<div class="ref-item" id="std-rt-atomic_store_at"><a class="ref-name" href="#std-rt-atomic_store_at">std.rt.atomic_store_at</a></div>

```blood sig
pub fn std.rt.atomic_store_at<T: std.Copy>(addr: u64, val: T, order: Ordering) = @intrinsic("atomic_store_at")
```

<div class="ref-item" id="std-rt-atomic_swap_at"><a class="ref-name" href="#std-rt-atomic_swap_at">std.rt.atomic_swap_at</a></div>

```blood sig
pub fn std.rt.atomic_swap_at<T: std.Copy>(addr: u64, val: T, order: Ordering) -> T = @intrinsic("atomic_swap_at")
```

<div class="ref-item" id="std-rt-cell_load_at"><a class="ref-name" href="#std-rt-cell_load_at">std.rt.cell_load_at</a></div>

```blood sig
pub fn std.rt.cell_load_at<T: ?Discard>(addr: u64) -> T = @intrinsic("cell_load_at")
```

<div class="ref-item" id="std-rt-cell_store_at"><a class="ref-name" href="#std-rt-cell_store_at">std.rt.cell_store_at</a></div>

```blood sig
pub fn std.rt.cell_store_at<T: ?Discard>(addr: u64, move val: T) = @intrinsic("cell_store_at")
```

<div class="ref-item" id="std-rt-park_u32"><a class="ref-name" href="#std-rt-park_u32">std.rt.park_u32</a></div>

```blood sig
pub fn std.rt.park_u32(addr: u64, expected: u32)
```

<div class="ref-item" id="std-rt-park_u32_raw"><a class="ref-name" href="#std-rt-park_u32_raw">std.rt.park_u32_raw</a></div>

```blood sig
pub fn std.rt.park_u32_raw(addr: u64, expected: u32) = @intrinsic("park_u32")
```

Unhooked futex primitives for runtime internals (lockdep, once latches, deterministic scheduler).

<div class="ref-item" id="std-rt-rt_slice_mut_at"><a class="ref-name" href="#std-rt-rt_slice_mut_at">std.rt.rt_slice_mut_at</a></div>

```blood sig
pub fn std.rt.rt_slice_mut_at<T>(addr: u64) -> [T] = @intrinsic("rt_slice_mut_at")
```

<div class="ref-item" id="std-rt-wake_all_u32"><a class="ref-name" href="#std-rt-wake_all_u32">std.rt.wake_all_u32</a></div>

```blood sig
pub fn std.rt.wake_all_u32(addr: u64)
```

<div class="ref-item" id="std-rt-wake_all_u32_raw"><a class="ref-name" href="#std-rt-wake_all_u32_raw">std.rt.wake_all_u32_raw</a></div>

```blood sig
pub fn std.rt.wake_all_u32_raw(addr: u64) = @intrinsic("wake_all_u32")
```

<div class="ref-item" id="std-rt-wake_one_u32"><a class="ref-name" href="#std-rt-wake_one_u32">std.rt.wake_one_u32</a></div>

```blood sig
pub fn std.rt.wake_one_u32(addr: u64)
```

<div class="ref-item" id="std-rt-wake_one_u32_raw"><a class="ref-name" href="#std-rt-wake_one_u32_raw">std.rt.wake_one_u32_raw</a></div>

```blood sig
pub fn std.rt.wake_one_u32_raw(addr: u64) = @intrinsic("wake_one_u32")
```

<div class="ref-item" id="std-sync-Atomic-compare_exchange"><a class="ref-name" href="#std-sync-Atomic-compare_exchange">std.sync.Atomic.compare_exchange</a></div>

```blood sig
pub fn Atomic.compare_exchange<T: std.Copy>(a: Atomic<T>, expected: T, desired: T, ok: Ordering, fail_order: Ordering) -> (T, bool) = @intrinsic("atomic_compare_exchange")
```

Stores `desired` if the value is still `expected`.

<div class="ref-item" id="std-sync-Atomic-fetch_add"><a class="ref-name" href="#std-sync-Atomic-fetch_add">std.sync.Atomic.fetch_add</a></div>

```blood sig
pub fn Atomic.fetch_add<T: std.Copy>(a: Atomic<T>, val: T, order: Ordering) -> T = @intrinsic("atomic_fetch_add")
```

<div class="ref-item" id="std-sync-Atomic-fetch_and"><a class="ref-name" href="#std-sync-Atomic-fetch_and">std.sync.Atomic.fetch_and</a></div>

```blood sig
pub fn Atomic.fetch_and<T: std.Copy>(a: Atomic<T>, val: T, order: Ordering) -> T = @intrinsic("atomic_fetch_and")
```

<div class="ref-item" id="std-sync-Atomic-fetch_or"><a class="ref-name" href="#std-sync-Atomic-fetch_or">std.sync.Atomic.fetch_or</a></div>

```blood sig
pub fn Atomic.fetch_or<T: std.Copy>(a: Atomic<T>, val: T, order: Ordering) -> T = @intrinsic("atomic_fetch_or")
```

<div class="ref-item" id="std-sync-Atomic-fetch_sub"><a class="ref-name" href="#std-sync-Atomic-fetch_sub">std.sync.Atomic.fetch_sub</a></div>

```blood sig
pub fn Atomic.fetch_sub<T: std.Copy>(a: Atomic<T>, val: T, order: Ordering) -> T = @intrinsic("atomic_fetch_sub")
```

<div class="ref-item" id="std-sync-Atomic-into_inner"><a class="ref-name" href="#std-sync-Atomic-into_inner">std.sync.Atomic.into_inner</a></div>

```blood sig
pub fn Atomic.into_inner<T: std.Copy>(move a: Atomic<T>) -> T = @intrinsic("atomic_into_inner")
```

<div class="ref-item" id="std-sync-Atomic-load"><a class="ref-name" href="#std-sync-Atomic-load">std.sync.Atomic.load</a></div>

```blood sig
pub fn Atomic.load<T: std.Copy>(a: Atomic<T>, order: Ordering) -> T = @intrinsic("atomic_load")
```

<div class="ref-item" id="std-sync-Atomic-new"><a class="ref-name" href="#std-sync-Atomic-new">std.sync.Atomic.new</a></div>

```blood sig
pub fn Atomic.new<T: std.Copy>(move v: T) -> Atomic<T>
```

<div class="ref-item" id="std-sync-Atomic-store"><a class="ref-name" href="#std-sync-Atomic-store">std.sync.Atomic.store</a></div>

```blood sig
pub fn Atomic.store<T: std.Copy>(a: Atomic<T>, val: T, order: Ordering) = @intrinsic("atomic_store")
```

<div class="ref-item" id="std-sync-Atomic-swap"><a class="ref-name" href="#std-sync-Atomic-swap">std.sync.Atomic.swap</a></div>

```blood sig
pub fn Atomic.swap<T: std.Copy>(a: Atomic<T>, val: T, order: Ordering) -> T = @intrinsic("atomic_swap")
```

<div class="ref-item" id="std-sync-fence"><a class="ref-name" href="#std-sync-fence">std.sync.fence</a></div>

```blood sig
pub fn fence(order: Ordering) = @intrinsic("atomic_fence")
```

<div class="ref-item" id="std-sync-latch_process_seed"><a class="ref-name" href="#std-sync-latch_process_seed">std.sync.latch_process_seed</a></div>

```blood sig
pub fn latch_process_seed(initial: u64) -> u64
```

Returns this runtime root's once-latched non-zero 64-bit seed, atomically storing `initial | 1` on the first call and returning the latched value on every subsequent call.

<div class="ref-item" id="std-sync-next_unique_id"><a class="ref-name" href="#std-sync-next_unique_id">std.sync.next_unique_id</a></div>

```blood sig
pub fn next_unique_id() -> u64
```

Monotonic lock-free identifier per runtime root (`RtRoot`), wrapping on 64-bit exhaustion.

<div class="ref-item" id="std-Vec-zeroed_atomic_u32"><a class="ref-name" href="#std-Vec-zeroed_atomic_u32">std.Vec.zeroed_atomic_u32</a></div>

```blood sig
pub fn std.Vec.zeroed_atomic_u32(n: u64) -> Vec<std.sync.Atomic<u32>>
```

A vector of `n` zero-initialized `Atomic<u32>` cells backed by `std.rt.buf_alloc_zeroed_buf` (host `calloc` once the block reaches `std.rt.BUF_ZERO_CALLOC_MIN` with no sanitizer active, or a zeroed cached/guarded/scrubbed block otherwise).

<div class="ref-item" id="std-Vec-zeroed_atomic_u64"><a class="ref-name" href="#std-Vec-zeroed_atomic_u64">std.Vec.zeroed_atomic_u64</a></div>

```blood sig
pub fn std.Vec.zeroed_atomic_u64(n: u64) -> Vec<std.sync.Atomic<u64>>
```

A vector of `n` zero-initialized `Atomic<u64>` cells backed by `std.rt.buf_alloc_zeroed_buf` (host `calloc` once the block reaches `std.rt.BUF_ZERO_CALLOC_MIN` with no sanitizer active, or a zeroed cached/guarded/scrubbed block otherwise).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for Ordering</code></p>


## std/sync/barrier.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sync-Barrier"><a class="ref-name" href="#std-sync-Barrier">std.sync.Barrier</a></div>

```blood sig
pub struct Barrier
```

Reusable generation-based barrier for `parties` cooperating tasks.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sync-Barrier-new"><a class="ref-name" href="#std-sync-Barrier-new">std.sync.Barrier.new</a></div>

```blood sig
pub fn Barrier.new(parties: u64) -> Barrier requires parties > 0u64
```

Creates a `Barrier` synchronizing `parties` callers per generation.

<div class="ref-item" id="std-sync-Barrier-parties"><a class="ref-name" href="#std-sync-Barrier-parties">std.sync.Barrier.parties</a></div>

```blood sig
pub fn Barrier.parties(b: Barrier) -> u64
```

Returns the number of callers required to complete each generation.

<div class="ref-item" id="std-sync-Barrier-wait"><a class="ref-name" href="#std-sync-Barrier-wait">std.sync.Barrier.wait</a></div>

```blood sig
pub fn Barrier.wait(b: Barrier) -> bool
```

Blocks until all `parties` callers in the current generation have called `wait`.


## std/sync/cache_padded.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sync-CachePadded"><a class="ref-name" href="#std-sync-CachePadded">std.sync.CachePadded</a></div>

```blood sig
pub struct CachePadded<T>
```

`value` alone on its own `CACHE_LINE_BYTES`-aligned line(s): the struct is `@align(128)`, so its size rounds up to a multiple of 128 and a neighbour starts on the next line.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-sync-CACHE_LINE_BYTES"><a class="ref-name" href="#std-sync-CACHE_LINE_BYTES">std.sync.CACHE_LINE_BYTES</a></div>

```blood sig
pub const CACHE_LINE_BYTES: u64
```

The separation that keeps two hot words off one cache line: Apple Silicon's line is 128 bytes, and the L2 spatial prefetcher on many x86-64 cores pulls 64-byte lines in 128-byte pairs.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sync-CachePadded-into_inner"><a class="ref-name" href="#std-sync-CachePadded-into_inner">std.sync.CachePadded.into_inner</a></div>

```blood sig
pub fn CachePadded.into_inner<T: ?Discard>(move p: CachePadded<T>) -> T
```

<div class="ref-item" id="std-sync-CachePadded-new"><a class="ref-name" href="#std-sync-CachePadded-new">std.sync.CachePadded.new</a></div>

```blood sig
pub fn CachePadded.new<T: ?Discard>(move value: T) -> CachePadded<T>
```


## std/sync/cell.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-cell-Cell"><a class="ref-name" href="#std-cell-Cell">std.cell.Cell</a></div>

```blood sig
pub struct Cell<T>
```

Inline, movable, single-threaded mutable memory location holding a `T: std.Copy + std.Storable`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-cell-Cell-get"><a class="ref-name" href="#std-cell-Cell-get">std.cell.Cell.get</a></div>

```blood sig
pub fn Cell.get<T: std.Copy + std.Storable>(c: Cell<T>) -> T
```

Returns a copy of the contained value via a plain unsynchronized load.

<div class="ref-item" id="std-cell-Cell-into_inner"><a class="ref-name" href="#std-cell-Cell-into_inner">std.cell.Cell.into_inner</a></div>

```blood sig
pub fn Cell.into_inner<T: std.Copy + std.Storable>(move c: Cell<T>) -> T = @intrinsic("atomic_into_inner")
```

Consumes `c` and returns the contained value.

<div class="ref-item" id="std-cell-Cell-new"><a class="ref-name" href="#std-cell-Cell-new">std.cell.Cell.new</a></div>

```blood sig
pub fn Cell.new<T: std.Copy + std.Storable>(move value: T) -> Cell<T>
```

Creates a new `Cell` initialized with `value` (zero heap allocations).

<div class="ref-item" id="std-cell-Cell-replace"><a class="ref-name" href="#std-cell-Cell-replace">std.cell.Cell.replace</a></div>

```blood sig
pub fn Cell.replace<T: std.Copy + std.Storable>(c: Cell<T>, move value: T) -> T
```

Stores `value` into `c` and returns the previous value.

<div class="ref-item" id="std-cell-Cell-set"><a class="ref-name" href="#std-cell-Cell-set">std.cell.Cell.set</a></div>

```blood sig
pub fn Cell.set<T: std.Copy + std.Storable>(c: Cell<T>, move value: T)
```

Replaces the contained value with `value` via a plain unsynchronized store.


## std/sync/channel.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sync-Channel"><a class="ref-name" href="#std-sync-Channel">std.sync.Channel</a></div>

```blood sig
pub linear struct Channel<T>
```

Owned thread-safe bounded (`cap > 0`) or growable (`cap == 0`) MPMC channel (one block reference).

<div class="ref-item" id="std-sync-ChannelClosed"><a class="ref-name" href="#std-sync-ChannelClosed">std.sync.ChannelClosed</a></div>

```blood sig
pub struct ChannelClosed
```

<div class="ref-item" id="std-sync-Receiver"><a class="ref-name" href="#std-sync-Receiver">std.sync.Receiver</a></div>

```blood sig
pub linear struct Receiver<T>
```

Consumer handle owning one block reference (`share` / `release`), for MPMC fan-out across threads.

<div class="ref-item" id="std-sync-Sink"><a class="ref-name" href="#std-sync-Sink">std.sync.Sink</a></div>

```blood sig
pub linear struct Sink<T>
```

Producer handle owning one block reference (`share` / `release`); usable across threads and FFI.

<div class="ref-item" id="std-sync-SinkRaw"><a class="ref-name" href="#std-sync-SinkRaw">std.sync.SinkRaw</a></div>

```blood sig
pub struct SinkRaw
```

Opaque `@repr(C, nopad)` channel-block handle for passing a `Sink<T>` reference across FFI boundaries.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-sync-RecvTimeoutError"><a class="ref-name" href="#std-sync-RecvTimeoutError">std.sync.RecvTimeoutError</a></div>

```blood sig
pub enum RecvTimeoutError
```

<div class="ref-item" id="std-sync-SendError"><a class="ref-name" href="#std-sync-SendError">std.sync.SendError</a></div>

```blood sig
pub enum SendError<T>
```

<div class="ref-item" id="std-sync-TryRecvError"><a class="ref-name" href="#std-sync-TryRecvError">std.sync.TryRecvError</a></div>

```blood sig
pub enum TryRecvError
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-rt-sink_clone_at"><a class="ref-name" href="#std-rt-sink_clone_at">std.rt.sink_clone_at</a></div>

```blood sig
pub fn std.rt.sink_clone_at<T: ?Discard + std.Portable>(chan_a: u64) -> Sink<T>
```

<div class="ref-item" id="std-rt-sink_from_raw"><a class="ref-name" href="#std-rt-sink_from_raw">std.rt.sink_from_raw</a></div>

```blood sig
pub fn std.rt.sink_from_raw<T: ?Discard + std.Portable>(raw: SinkRaw) -> Sink<T>
```

<div class="ref-item" id="std-rt-sink_into_raw"><a class="ref-name" href="#std-rt-sink_into_raw">std.rt.sink_into_raw</a></div>

```blood sig
pub fn std.rt.sink_into_raw<T: ?Discard + std.Portable>(move s: Sink<T>) -> SinkRaw
```

Std-realm raw `Sink` conversions (Law S3/S4: blocked from `Realm.User` to prevent type confusion).

<div class="ref-item" id="std-sync-Channel-close"><a class="ref-name" href="#std-sync-Channel-close">std.sync.Channel.close</a></div>

```blood sig
pub fn Channel.close<T: ?Discard + std.Portable>(ch: Channel<T>)
```

<div class="ref-item" id="std-sync-Channel-close_drain"><a class="ref-name" href="#std-sync-Channel-close_drain">std.sync.Channel.close_drain</a></div>

```blood sig
pub fn Channel.close_drain<T: ?Discard + std.Portable>(move ch: Channel<T>, drop_item: |move T| -> () from { drop_item })
```

Closes `ch`, atomically drains every buffered item in FIFO order, and consumes each item with `drop_item` so `linear` resources (`std.os.Fd`, `sqlite.Db`, reply slots) never leak on teardown.

<div class="ref-item" id="std-sync-Channel-drain"><a class="ref-name" href="#std-sync-Channel-drain">std.sync.Channel.drain</a></div>

```blood sig
pub fn Channel.drain<T: ?Discard + std.Portable>(ch: Channel<T>, mut out: std.Vec<T>) -> u64
```

Moves every queued item to the end of `out`, oldest first, and returns how many it moved.

<div class="ref-item" id="std-sync-Channel-into_vec"><a class="ref-name" href="#std-sync-Channel-into_vec">std.sync.Channel.into_vec</a></div>

```blood sig
pub fn Channel.into_vec<T: ?Discard + std.Portable>(move ch: Channel<T>) -> std.Vec<T>
```

Consumes the receiver: drains the queue under the lock, closes it (live sinks then get `Closed`) and drops the channel's reference; the block is freed by whichever of the channel and its sinks goes last.

<div class="ref-item" id="std-sync-Channel-is_closed"><a class="ref-name" href="#std-sync-Channel-is_closed">std.sync.Channel.is_closed</a></div>

```blood sig
pub fn Channel.is_closed<T: ?Discard + std.Portable>(ch: Channel<T>) -> bool
```

<div class="ref-item" id="std-sync-Channel-len"><a class="ref-name" href="#std-sync-Channel-len">std.sync.Channel.len</a></div>

```blood sig
pub fn Channel.len<T: ?Discard + std.Portable>(ch: Channel<T>) -> u64
```

<div class="ref-item" id="std-sync-Channel-new"><a class="ref-name" href="#std-sync-Channel-new">std.sync.Channel.new</a></div>

```blood sig
pub fn Channel.new<T: ?Discard + std.Portable>(cap: u64) -> Channel<T>
```

<div class="ref-item" id="std-sync-Channel-recv"><a class="ref-name" href="#std-sync-Channel-recv">std.sync.Channel.recv</a></div>

```blood sig
pub fn Channel.recv<T: ?Discard + std.Portable>(ch: Channel<T>) -> T fails { ChannelClosed }
```

<div class="ref-item" id="std-sync-Channel-recv_timeout"><a class="ref-name" href="#std-sync-Channel-recv_timeout">std.sync.Channel.recv_timeout</a></div>

```blood sig
pub fn Channel.recv_timeout<T: ?Discard + std.Portable>(ch: Channel<T>, timeout_ns: u64) -> std.Result<T, RecvTimeoutError>
```

Waits up to `timeout_ns` nanoseconds for the next item, returning `RecvTimeoutError.Closed` once the queue is empty and closed or `RecvTimeoutError.Timeout` when the deadline passes.

<div class="ref-item" id="std-sync-Channel-release"><a class="ref-name" href="#std-sync-Channel-release">std.sync.Channel.release</a></div>

```blood sig
pub fn Channel.release<T: std.Portable>(move ch: Channel<T>)
```

Closes `ch`, atomically drains every buffered item in FIFO order, and drops them without allocating a buffer when the queue is empty; live sinks then receive `SendError.Closed`.

<div class="ref-item" id="std-sync-Channel-send"><a class="ref-name" href="#std-sync-Channel-send">std.sync.Channel.send</a></div>

```blood sig
pub fn Channel.send<T: ?Discard + std.Portable>(ch: Channel<T>, move item: T) -> std.Result<(), SendError<T>>
```

Waits for room, then queues `item`.

<div class="ref-item" id="std-sync-Channel-sink"><a class="ref-name" href="#std-sync-Channel-sink">std.sync.Channel.sink</a></div>

```blood sig
pub fn Channel.sink<T: ?Discard + std.Portable>(ch: Channel<T>) -> Sink<T>
```

Mints a producer handle owning one block reference.

<div class="ref-item" id="std-sync-Channel-try_recv"><a class="ref-name" href="#std-sync-Channel-try_recv">std.sync.Channel.try_recv</a></div>

```blood sig
pub fn Channel.try_recv<T: ?Discard + std.Portable>(ch: Channel<T>) -> std.Result<T, TryRecvError>
```

<div class="ref-item" id="std-sync-Channel-try_send"><a class="ref-name" href="#std-sync-Channel-try_send">std.sync.Channel.try_send</a></div>

```blood sig
pub fn Channel.try_send<T: ?Discard + std.Portable>(ch: Channel<T>, move item: T) -> std.Result<(), SendError<T>>
```

<div class="ref-item" id="std-sync-Channel-unbounded"><a class="ref-name" href="#std-sync-Channel-unbounded">std.sync.Channel.unbounded</a></div>

```blood sig
pub fn Channel.unbounded<T: ?Discard + std.Portable>() -> Channel<T>
```

<div class="ref-item" id="std-sync-Channel-wake_count"><a class="ref-name" href="#std-sync-Channel-wake_count">std.sync.Channel.wake_count</a></div>

```blood sig
pub fn Channel.wake_count<T: ?Discard + std.Portable>(ch: Channel<T>) -> u32
```

<div class="ref-item" id="std-sync-Channel-with_receiver"><a class="ref-name" href="#std-sync-Channel-with_receiver">std.sync.Channel.with_receiver</a></div>

```blood sig
pub fn Channel.with_receiver<T: ?Discard + std.Portable, R: ?Discard>(ch: Channel<T>, body: |Receiver<T>| -> R from { body }) -> R
```

Runs `body` with a fresh `Receiver` on `ch` and releases it afterwards.

<div class="ref-item" id="std-sync-Receiver-is_closed"><a class="ref-name" href="#std-sync-Receiver-is_closed">std.sync.Receiver.is_closed</a></div>

```blood sig
pub fn Receiver.is_closed<T: ?Discard + std.Portable>(r: Receiver<T>) -> bool
```

<div class="ref-item" id="std-sync-Receiver-len"><a class="ref-name" href="#std-sync-Receiver-len">std.sync.Receiver.len</a></div>

```blood sig
pub fn Receiver.len<T: ?Discard + std.Portable>(r: Receiver<T>) -> u64
```

<div class="ref-item" id="std-sync-Receiver-recv"><a class="ref-name" href="#std-sync-Receiver-recv">std.sync.Receiver.recv</a></div>

```blood sig
pub fn Receiver.recv<T: ?Discard + std.Portable>(r: Receiver<T>) -> T fails { ChannelClosed }
```

<div class="ref-item" id="std-sync-Receiver-recv_timeout"><a class="ref-name" href="#std-sync-Receiver-recv_timeout">std.sync.Receiver.recv_timeout</a></div>

```blood sig
pub fn Receiver.recv_timeout<T: ?Discard + std.Portable>(r: Receiver<T>, timeout_ns: u64) -> std.Result<T, RecvTimeoutError>
```

Waits up to `timeout_ns` nanoseconds for the next item (see `Channel.recv_timeout`).

<div class="ref-item" id="std-sync-Receiver-release"><a class="ref-name" href="#std-sync-Receiver-release">std.sync.Receiver.release</a></div>

```blood sig
pub fn Receiver.release<T: ?Discard + std.Portable>(move r: Receiver<T>)
```

Drops this consumer handle; the last live open-epoch `Receiver` closes the channel.

<div class="ref-item" id="std-sync-Receiver-share"><a class="ref-name" href="#std-sync-Receiver-share">std.sync.Receiver.share</a></div>

```blood sig
pub fn Receiver.share<T: ?Discard + std.Portable>(r: Receiver<T>) -> Receiver<T>
```

Mints another consumer handle on the same channel (one more block reference).

<div class="ref-item" id="std-sync-Receiver-try_recv"><a class="ref-name" href="#std-sync-Receiver-try_recv">std.sync.Receiver.try_recv</a></div>

```blood sig
pub fn Receiver.try_recv<T: ?Discard + std.Portable>(r: Receiver<T>) -> std.Result<T, TryRecvError>
```

<div class="ref-item" id="std-sync-Sink-close"><a class="ref-name" href="#std-sync-Sink-close">std.sync.Sink.close</a></div>

```blood sig
pub fn Sink.close<T: ?Discard + std.Portable>(s: Sink<T>)
```

<div class="ref-item" id="std-sync-Sink-release"><a class="ref-name" href="#std-sync-Sink-release">std.sync.Sink.release</a></div>

```blood sig
pub fn Sink.release<T: ?Discard + std.Portable>(move s: Sink<T>)
```

<div class="ref-item" id="std-sync-Sink-send"><a class="ref-name" href="#std-sync-Sink-send">std.sync.Sink.send</a></div>

```blood sig
pub fn Sink.send<T: ?Discard + std.Portable>(s: Sink<T>, move item: T) -> std.Result<(), SendError<T>>
```

<div class="ref-item" id="std-sync-Sink-share"><a class="ref-name" href="#std-sync-Sink-share">std.sync.Sink.share</a></div>

```blood sig
pub fn Sink.share<T: ?Discard + std.Portable>(s: Sink<T>) -> Sink<T>
```

<div class="ref-item" id="std-sync-Sink-try_send"><a class="ref-name" href="#std-sync-Sink-try_send">std.sync.Sink.try_send</a></div>

```blood sig
pub fn Sink.try_send<T: ?Discard + std.Portable>(s: Sink<T>, move item: T) -> std.Result<(), SendError<T>>
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for ChannelClosed</code> <code>std.Eq for RecvTimeoutError</code> <code>std.Eq for RingSpin</code> <code>std.Eq for SinkRaw</code> <code>std.Eq for TryRecvError</code> <code>std.Show for ChannelClosed</code> <code>std.Show for RecvTimeoutError</code> <code>std.Show for TryRecvError</code></p>


## std/sync/io_slot.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sync-ChanSource"><a class="ref-name" href="#std-sync-ChanSource">std.sync.ChanSource</a></div>

```blood sig
pub linear struct ChanSource<T>
```

A watched channel: the `WaitSource` to pass to `wait_any` plus this slot's own receiver reference.

<div class="ref-item" id="std-sync-InboxSignal"><a class="ref-name" href="#std-sync-InboxSignal">std.sync.InboxSignal</a></div>

```blood sig
pub struct InboxSignal
```

A cross-thread handle that fires one inbox source: `Portable` and `Shareable` through its sealed [`std.rt.AtomicCell`](std-sys.html#std-rt-AtomicCell) (one reference to the inbox's cell), non-copy and non-discard, so every handle is spent with `InboxSignal.release`; `InboxSignal.share` mints another.

<div class="ref-item" id="std-sync-IoSlot"><a class="ref-name" href="#std-sync-IoSlot">std.sync.IoSlot</a></div>

```blood sig
pub linear struct IoSlot
```

A slot's sources, the queue and timers behind them, and its waiter words.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-rt-io_slot_bind"><a class="ref-name" href="#std-rt-io_slot_bind">std.rt.io_slot_bind</a></div>

```blood sig
pub fn std.rt.io_slot_bind(mut s: IoSlot, page: u64, slot: u64) -> bool
```

Binds `s` to slot `slot` of pool page `page` (`std.rt.pool_ioslot_set_bind_on`), unbinding any earlier binding first.

<div class="ref-item" id="std-sync-ChanSource-source"><a class="ref-name" href="#std-sync-ChanSource-source">std.sync.ChanSource.source</a></div>

```blood sig
pub fn ChanSource.source<T: ?Discard + std.Portable>(c: ChanSource<T>) -> WaitSource
```

The handle to pass to `wait_any` for this channel.

<div class="ref-item" id="std-sync-InboxSignal-is_closed"><a class="ref-name" href="#std-sync-InboxSignal-is_closed">std.sync.InboxSignal.is_closed</a></div>

```blood sig
pub fn InboxSignal.is_closed(sig: InboxSignal) -> bool
```

Whether the inbox behind `sig` has been removed from its slot (or the slot closed).

<div class="ref-item" id="std-sync-InboxSignal-release"><a class="ref-name" href="#std-sync-InboxSignal-release">std.sync.InboxSignal.release</a></div>

```blood sig
pub fn InboxSignal.release(move sig: InboxSignal)
```

Spends this handle; the inbox cell is freed once the slot and every handle let go of it.

<div class="ref-item" id="std-sync-InboxSignal-share"><a class="ref-name" href="#std-sync-InboxSignal-share">std.sync.InboxSignal.share</a></div>

```blood sig
pub fn InboxSignal.share(sig: InboxSignal) -> InboxSignal
```

Another handle on the same inbox (one more cell reference).

<div class="ref-item" id="std-sync-InboxSignal-signal"><a class="ref-name" href="#std-sync-InboxSignal-signal">std.sync.InboxSignal.signal</a></div>

```blood sig
pub fn InboxSignal.signal(sig: InboxSignal) -> bool
```

Fires the inbox: latches its signal and, if a wait has it linked, wins that wait for it and wakes the waiter (claim-before-wake, pinned on the waiter's `firing` word until the wake is done).

<div class="ref-item" id="std-sync-IoSlot-chan"><a class="ref-name" href="#std-sync-IoSlot-chan">std.sync.IoSlot.chan</a></div>

```blood sig
pub fn IoSlot.chan<T: ?Discard + std.Portable>(mut s: IoSlot, rx: Receiver<T>) -> ChanSource<T>
```

Watches `rx`'s channel: ready while an item is queued or handed off, or once it is closed.

<div class="ref-item" id="std-sync-IoSlot-chan_recv"><a class="ref-name" href="#std-sync-IoSlot-chan_recv">std.sync.IoSlot.chan_recv</a></div>

```blood sig
pub fn IoSlot.chan_recv<T: ?Discard + std.Portable>(mut s: IoSlot, c: ChanSource<T>) -> Result<T, TryRecvError>
```

Takes the next item: the one a wait moved into the source, else `try_recv` on the channel.

<div class="ref-item" id="std-sync-IoSlot-close"><a class="ref-name" href="#std-sync-IoSlot-close">std.sync.IoSlot.close</a></div>

```blood sig
pub fn IoSlot.close(move s: IoSlot) needs { std.sys.Poll } fails { std.sys.IoError }
```

Unbinds the slot, closes every inbox (their signals become no-ops) and the readiness queue, and frees the slot.

<div class="ref-item" id="std-sync-IoSlot-contains"><a class="ref-name" href="#std-sync-IoSlot-contains">std.sync.IoSlot.contains</a></div>

```blood sig
pub fn IoSlot.contains(s: IoSlot, src: WaitSource) -> bool
```

Whether `src` names a source `s` still holds (minted here and not removed since).

<div class="ref-item" id="std-sync-IoSlot-inbox"><a class="ref-name" href="#std-sync-IoSlot-inbox">std.sync.IoSlot.inbox</a></div>

```blood sig
pub fn IoSlot.inbox(mut s: IoSlot) -> WaitSource
```

An inbox: ready once something fires it through an `InboxSignal` (`IoSlot.inbox_signal`), consumed when a wait or turn reports it.

<div class="ref-item" id="std-sync-IoSlot-inbox_signal"><a class="ref-name" href="#std-sync-IoSlot-inbox_signal">std.sync.IoSlot.inbox_signal</a></div>

```blood sig
pub fn IoSlot.inbox_signal(s: IoSlot, src: WaitSource) -> Option<InboxSignal>
```

A new `InboxSignal` for inbox `src`, or `None` if `src` is not an inbox `s` holds.

<div class="ref-item" id="std-sync-IoSlot-io"><a class="ref-name" href="#std-sync-IoSlot-io">std.sync.IoSlot.io</a></div>

```blood sig
pub fn IoSlot.io(mut s: IoSlot, fd: std.os.BorrowedFd, interest: std.sys.Interest) -> WaitSource needs { std.sys.Poll } fails { std.sys.IoError }
```

Watches borrowed descriptor `fd` for `interest`, opening the slot's readiness queue on first use.

<div class="ref-item" id="std-sync-IoSlot-is_bound"><a class="ref-name" href="#std-sync-IoSlot-is_bound">std.sync.IoSlot.is_bound</a></div>

```blood sig
pub fn IoSlot.is_bound(s: IoSlot) -> bool
```

Whether `s` is bound to a pool worker.

<div class="ref-item" id="std-sync-IoSlot-len"><a class="ref-name" href="#std-sync-IoSlot-len">std.sync.IoSlot.len</a></div>

```blood sig
pub fn IoSlot.len(s: IoSlot) -> u64
```

How many sources `s` holds.

<div class="ref-item" id="std-sync-IoSlot-new"><a class="ref-name" href="#std-sync-IoSlot-new">std.sync.IoSlot.new</a></div>

```blood sig
pub fn IoSlot.new() -> IoSlot
```

An empty slot: no source, no readiness queue, no heap beyond its two waiter words.

<div class="ref-item" id="std-sync-IoSlot-remove"><a class="ref-name" href="#std-sync-IoSlot-remove">std.sync.IoSlot.remove</a></div>

```blood sig
pub fn IoSlot.remove(mut s: IoSlot, src: WaitSource) -> bool needs { std.sys.Poll } fails { std.sys.IoError }
```

Stops watching `src` and frees its row (bumping its generation): deregisters a descriptor, cancels a timer, and closes an inbox (its `InboxSignal`s become no-ops).

<div class="ref-item" id="std-sync-IoSlot-remove_chan"><a class="ref-name" href="#std-sync-IoSlot-remove_chan">std.sync.IoSlot.remove_chan</a></div>

```blood sig
pub fn IoSlot.remove_chan<T: ?Discard + std.Portable>(mut s: IoSlot, move c: ChanSource<T>) -> Option<T>
```

Stops watching the channel and spends `c` (and its receiver reference), handing back the item a wait had moved into it, if any.

<div class="ref-item" id="std-sync-IoSlot-set_timer"><a class="ref-name" href="#std-sync-IoSlot-set_timer">std.sync.IoSlot.set_timer</a></div>

```blood sig
pub fn IoSlot.set_timer(mut s: IoSlot, src: WaitSource, at_ns: u64) -> bool
```

Moves timer `src` to `at_ns`; `false` (and nothing changed) if `src` is not a timer `s` holds.

<div class="ref-item" id="std-sync-IoSlot-timer"><a class="ref-name" href="#std-sync-IoSlot-timer">std.sync.IoSlot.timer</a></div>

```blood sig
pub fn IoSlot.timer(mut s: IoSlot, at_ns: u64) -> WaitSource
```

A deadline at `at_ns` on `wait_clock_ns`: ready from then on (`wait_any` reports it until it is moved or removed; `turn` reports it once).

<div class="ref-item" id="std-sync-IoSlot-turn"><a class="ref-name" href="#std-sync-IoSlot-turn">std.sync.IoSlot.turn</a></div>

```blood sig
pub fn IoSlot.turn(mut s: IoSlot, mut out: Vec<WaitSource>) -> u64 needs { std.sys.Poll } fails { std.sys.IoError }
```

One bounded, non-blocking event-loop turn: clears the pool `ready` bit, then gathers what is ready in a fixed order (due timers earliest first, one zero-timeout poll of the descriptors, one snapshot of the inboxes, one pass over the channels) behind whatever earlier turns left queued, and moves at most [`std.sys.POLL_BATCH`](std-sys.html#std-sys-POLL_BATCH) sources, oldest first, into `out` (cleared first).

<div class="ref-item" id="std-sync-IoSlot-unbind"><a class="ref-name" href="#std-sync-IoSlot-unbind">std.sync.IoSlot.unbind</a></div>

```blood sig
pub fn IoSlot.unbind(mut s: IoSlot)
```

Clears the pool binding (and with it the slot's `ready` and `parked` bits).


## std/sync/latch.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sync-Latch"><a class="ref-name" href="#std-sync-Latch">std.sync.Latch</a></div>

```blood sig
pub struct Latch
```

Single-use countdown synchronization latch.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sync-Latch-arrive_and_wait"><a class="ref-name" href="#std-sync-Latch-arrive_and_wait">std.sync.Latch.arrive_and_wait</a></div>

```blood sig
pub fn Latch.arrive_and_wait(l: Latch)
```

Decrements the latch count by `1` (saturating at `0`) and blocks until the count reaches `0`.

<div class="ref-item" id="std-sync-Latch-count"><a class="ref-name" href="#std-sync-Latch-count">std.sync.Latch.count</a></div>

```blood sig
pub fn Latch.count(l: Latch) -> u64
```

Returns the current remaining count (`Acquire` ordering).

<div class="ref-item" id="std-sync-Latch-count_down"><a class="ref-name" href="#std-sync-Latch-count_down">std.sync.Latch.count_down</a></div>

```blood sig
pub fn Latch.count_down(l: Latch)
```

Decrements the latch count by `1`, saturating at `0`, and wakes all waiters when it reaches `0`.

<div class="ref-item" id="std-sync-Latch-count_down_by"><a class="ref-name" href="#std-sync-Latch-count_down_by">std.sync.Latch.count_down_by</a></div>

```blood sig
pub fn Latch.count_down_by(l: Latch, n: u64)
```

Decrements the latch count by `n`, saturating at `0` (`n == 0` is a no-op), and wakes all waiters on the single transition that reaches `0`.

<div class="ref-item" id="std-sync-Latch-new"><a class="ref-name" href="#std-sync-Latch-new">std.sync.Latch.new</a></div>

```blood sig
pub fn Latch.new(count: u64) -> Latch
```

Creates a `Latch` initialized with `count`.

<div class="ref-item" id="std-sync-Latch-try_wait"><a class="ref-name" href="#std-sync-Latch-try_wait">std.sync.Latch.try_wait</a></div>

```blood sig
pub fn Latch.try_wait(l: Latch) -> bool
```

Returns `true` once the latch's count has reached `0`, without blocking.

<div class="ref-item" id="std-sync-Latch-wait"><a class="ref-name" href="#std-sync-Latch-wait">std.sync.Latch.wait</a></div>

```blood sig
pub fn Latch.wait(l: Latch)
```

Blocks until the latch count reaches `0`.

<div class="ref-item" id="std-sync-Latch-wait_timeout"><a class="ref-name" href="#std-sync-Latch-wait_timeout">std.sync.Latch.wait_timeout</a></div>

```blood sig
pub fn Latch.wait_timeout(l: Latch, timeout: std.time.Duration) -> bool
```

Blocks up to `timeout` until the latch count reaches `0`, returning `true` if released or `false` on timeout.


## std/sync/mutex.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sync-Mutex"><a class="ref-name" href="#std-sync-Mutex">std.sync.Mutex</a></div>

```blood sig
pub linear struct Mutex<T>
```

Inline, movable mutual-exclusion lock (`linear`, 0 heap allocs; `Portable + Shareable` iff `T: Portable`).

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-sync-MUTEX_LOCKED"><a class="ref-name" href="#std-sync-MUTEX_LOCKED">std.sync.MUTEX_LOCKED</a></div>

```blood sig
pub const MUTEX_LOCKED: u32
```

<div class="ref-item" id="std-sync-MUTEX_LOCKED_CONTENDED"><a class="ref-name" href="#std-sync-MUTEX_LOCKED_CONTENDED">std.sync.MUTEX_LOCKED_CONTENDED</a></div>

```blood sig
pub const MUTEX_LOCKED_CONTENDED: u32
```

<div class="ref-item" id="std-sync-MUTEX_NODE_BYTES"><a class="ref-name" href="#std-sync-MUTEX_NODE_BYTES">std.sync.MUTEX_NODE_BYTES</a></div>

```blood sig
pub const MUTEX_NODE_BYTES: u64
```

The node's size, the `[6 x i64]` its stack slot is.

<div class="ref-item" id="std-sync-MUTEX_NODE_DEPTH"><a class="ref-name" href="#std-sync-MUTEX_NODE_DEPTH">std.sync.MUTEX_NODE_DEPTH</a></div>

```blood sig
pub const MUTEX_NODE_DEPTH: u64
```

<div class="ref-item" id="std-sync-MUTEX_NODE_OWNER"><a class="ref-name" href="#std-sync-MUTEX_NODE_OWNER">std.sync.MUTEX_NODE_OWNER</a></div>

```blood sig
pub const MUTEX_NODE_OWNER: u64
```

<div class="ref-item" id="std-sync-MUTEX_NODE_PREV"><a class="ref-name" href="#std-sync-MUTEX_NODE_PREV">std.sync.MUTEX_NODE_PREV</a></div>

```blood sig
pub const MUTEX_NODE_PREV: u64
```

The trap-unwind protocol this file and the compiler's emitted walk (`compiler/llvm/llvm_crash_unwind.blood` `write_mutex_unwind`) share, stated once: the two `RtTls` words above, the six words of the `MutexUnwindNode` a held section links (`MutexUnwindNode`), and the poison word `MUTEX_POISONED` the walk exchanges into a skipped section's lock.

<div class="ref-item" id="std-sync-MUTEX_NODE_STATE"><a class="ref-name" href="#std-sync-MUTEX_NODE_STATE">std.sync.MUTEX_NODE_STATE</a></div>

```blood sig
pub const MUTEX_NODE_STATE: u64
```

<div class="ref-item" id="std-sync-MUTEX_NODE_WAKE_A"><a class="ref-name" href="#std-sync-MUTEX_NODE_WAKE_A">std.sync.MUTEX_NODE_WAKE_A</a></div>

```blood sig
pub const MUTEX_NODE_WAKE_A: u64
```

Two optional `u32` futex words (`0` = none) that peers of this section park on outside the lock, such as a channel's not-empty / not-full pair.

<div class="ref-item" id="std-sync-MUTEX_NODE_WAKE_B"><a class="ref-name" href="#std-sync-MUTEX_NODE_WAKE_B">std.sync.MUTEX_NODE_WAKE_B</a></div>

```blood sig
pub const MUTEX_NODE_WAKE_B: u64
```

<div class="ref-item" id="std-sync-MUTEX_POISONED"><a class="ref-name" href="#std-sync-MUTEX_POISONED">std.sync.MUTEX_POISONED</a></div>

```blood sig
pub const MUTEX_POISONED: u32
```

Unrecoverable: the guarded value may already be moved out of its slot (an `@export` trap skips the `defer` write-back).

<div class="ref-item" id="std-sync-MUTEX_UNLOCKED"><a class="ref-name" href="#std-sync-MUTEX_UNLOCKED">std.sync.MUTEX_UNLOCKED</a></div>

```blood sig
pub const MUTEX_UNLOCKED: u32
```

The live lock words.

<div class="ref-item" id="std-sync-TLS_EXPORT_DEPTH"><a class="ref-name" href="#std-sync-TLS_EXPORT_DEPTH">std.sync.TLS_EXPORT_DEPTH</a></div>

```blood sig
pub const TLS_EXPORT_DEPTH: u64
```

`std.rt.RtTls` word 8: how many `@export` frames this thread is inside.

<div class="ref-item" id="std-sync-TLS_HELD_MUTEX"><a class="ref-name" href="#std-sync-TLS_HELD_MUTEX">std.sync.TLS_HELD_MUTEX</a></div>

```blood sig
pub const TLS_HELD_MUTEX: u64
```

`std.rt.RtTls` word 7: this thread's head of the critical sections that currently hold `T` moved out of its slot (`MutexUnwindNode`s, innermost first).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-rt-mutex_lock_at"><a class="ref-name" href="#std-rt-mutex_lock_at">std.rt.mutex_lock_at</a></div>

```blood sig
pub fn std.rt.mutex_lock_at(state_a: u64, owner_a: u64)
```

<div class="ref-item" id="std-rt-mutex_lock_no_hint_at"><a class="ref-name" href="#std-rt-mutex_lock_no_hint_at">std.rt.mutex_lock_no_hint_at</a></div>

```blood sig
pub fn std.rt.mutex_lock_no_hint_at(state_a: u64, owner_a: u64)
```

Hint-free, non-allocating runtime mutex acquisition for unwind paths (including VM-reachable cancel-hub recovery in `std.tasks`): never calls `enter_blocking` or `pool_block_hint`, while still trapping deterministically on same-thread re-entry and `MUTEX_POISONED`.

<div class="ref-item" id="std-rt-mutex_lock_raw"><a class="ref-name" href="#std-rt-mutex_lock_raw">std.rt.mutex_lock_raw</a></div>

```blood sig
pub fn std.rt.mutex_lock_raw(state_a: u64)
```

Unhooked 3-state futex lock over a `u32` word for runtime internals (lockdep, future deterministic scheduler).

<div class="ref-item" id="std-rt-mutex_try_lock_at"><a class="ref-name" href="#std-rt-mutex_try_lock_at">std.rt.mutex_try_lock_at</a></div>

```blood sig
pub fn std.rt.mutex_try_lock_at(state_a: u64, owner_a: u64) -> bool
```

<div class="ref-item" id="std-rt-mutex_try_with_at"><a class="ref-name" href="#std-rt-mutex_try_with_at">std.rt.mutex_try_with_at</a></div>

```blood sig
pub fn std.rt.mutex_try_with_at<T: ?Discard + std.Portable, R: ?Discard>(state_a: u64, owner_a: u64, slot_a: u64, body: |mut T| -> R from { body }) -> std.Option<R>
```

<div class="ref-item" id="std-rt-mutex_unlock_at"><a class="ref-name" href="#std-rt-mutex_unlock_at">std.rt.mutex_unlock_at</a></div>

```blood sig
pub fn std.rt.mutex_unlock_at(state_a: u64, owner_a: u64)
```

<div class="ref-item" id="std-rt-mutex_unlock_raw"><a class="ref-name" href="#std-rt-mutex_unlock_raw">std.rt.mutex_unlock_raw</a></div>

```blood sig
pub fn std.rt.mutex_unlock_raw(state_a: u64)
```

Releases a lock acquired with [`std.rt.mutex_lock_raw`](std-sync.html#std-rt-mutex_lock_raw).

<div class="ref-item" id="std-rt-mutex_unwind_enter"><a class="ref-name" href="#std-rt-mutex_unwind_enter">std.rt.mutex_unwind_enter</a></div>

```blood sig
pub fn std.rt.mutex_unwind_enter(node_a: u64) -> u64
```

Links `node_a` (a caller-frame `MutexUnwindNode`'s address) at this thread's held-critical-section head and returns the previous head, the token [`std.rt.mutex_unwind_leave`](std-sync.html#std-rt-mutex_unwind_leave) restores.

<div class="ref-item" id="std-rt-mutex_unwind_leave"><a class="ref-name" href="#std-rt-mutex_unwind_leave">std.rt.mutex_unwind_leave</a></div>

```blood sig
pub fn std.rt.mutex_unwind_leave(token: u64)
```

Pops back to `token`, the head [`std.rt.mutex_unwind_enter`](std-sync.html#std-rt-mutex_unwind_enter) reported: this section's `T` is written back, so the trap-unwind guard must no longer poison it.

<div class="ref-item" id="std-rt-mutex_with_at"><a class="ref-name" href="#std-rt-mutex_with_at">std.rt.mutex_with_at</a></div>

```blood sig
pub fn std.rt.mutex_with_at<T: ?Discard + std.Portable, R: ?Discard>(state_a: u64, owner_a: u64, slot_a: u64, body: |mut T| -> R from { body }) -> R
```

<div class="ref-item" id="std-sync-Mutex-into_inner"><a class="ref-name" href="#std-sync-Mutex-into_inner">std.sync.Mutex.into_inner</a></div>

```blood sig
pub fn Mutex.into_inner<T: ?Discard + std.Portable>(move m: Mutex<T>) -> T
```

<div class="ref-item" id="std-sync-Mutex-is_held_by_current_task"><a class="ref-name" href="#std-sync-Mutex-is_held_by_current_task">std.sync.Mutex.is_held_by_current_task</a></div>

```blood sig
pub fn Mutex.is_held_by_current_task<T: ?Discard + std.Portable>(m: Mutex<T>) -> bool
```

True when the calling task (currently the calling OS thread; see `mutex_self_tid`) holds `m` (the predicate `mutex_lock_slow_inner` traps on).

<div class="ref-item" id="std-sync-Mutex-is_locked"><a class="ref-name" href="#std-sync-Mutex-is_locked">std.sync.Mutex.is_locked</a></div>

```blood sig
pub fn Mutex.is_locked<T: ?Discard + std.Portable>(m: Mutex<T>) -> bool
```

True while a live holder owns the cell (`MUTEX_LOCKED` or `MUTEX_LOCKED_CONTENDED`).

<div class="ref-item" id="std-sync-Mutex-is_poisoned"><a class="ref-name" href="#std-sync-Mutex-is_poisoned">std.sync.Mutex.is_poisoned</a></div>

```blood sig
pub fn Mutex.is_poisoned<T: ?Discard + std.Portable>(m: Mutex<T>) -> bool
```

<div class="ref-item" id="std-sync-Mutex-new"><a class="ref-name" href="#std-sync-Mutex-new">std.sync.Mutex.new</a></div>

```blood sig
pub fn Mutex.new<T: ?Discard + std.Portable>(move value: T) -> Mutex<T>
```

<div class="ref-item" id="std-sync-Mutex-try_with"><a class="ref-name" href="#std-sync-Mutex-try_with">std.sync.Mutex.try_with</a></div>

```blood sig
pub fn Mutex.try_with<T: ?Discard + std.Portable, R: ?Discard>(m: view Mutex<T>, body: |mut T| -> R from { body }) -> std.Option<R>
```

<div class="ref-item" id="std-sync-Mutex-with"><a class="ref-name" href="#std-sync-Mutex-with">std.sync.Mutex.with</a></div>

```blood sig
pub fn Mutex.with<T: ?Discard + std.Portable, R: ?Discard>(m: view Mutex<T>, body: |mut T| -> R from { body }) -> R
```

<div class="ref-item" id="std-sync-Mutex-with_try"><a class="ref-name" href="#std-sync-Mutex-with_try">std.sync.Mutex.with_try</a></div>

```blood sig
pub fn Mutex.with_try<T: ?Discard + std.Portable, R: ?Discard>(m: view Mutex<T>, body: |mut T| -> R from { body } fails E) -> R fails E
```

Inline fallible variant of `Mutex.with`: forwards callback `fails` to the enclosing scope while writing `T` back and unlocking on every exit.


## std/sync/pinned.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-Pinned"><a class="ref-name" href="#std-Pinned">std.Pinned</a></div>

```blood sig
pub struct Pinned
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for Pinned</code> <code>std.Show for Pinned</code></p>


## std/sync/semaphore.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sync-Semaphore"><a class="ref-name" href="#std-sync-Semaphore">std.sync.Semaphore</a></div>

```blood sig
pub struct Semaphore
```

Unfair counting and weighted semaphore tracking available `u64` permits inline.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sync-Semaphore-acquire"><a class="ref-name" href="#std-sync-Semaphore-acquire">std.sync.Semaphore.acquire</a></div>

```blood sig
pub fn Semaphore.acquire(s: Semaphore, n: u64)
```

Blocks until `n` permits are available and acquires them (`n == 0` returns immediately).

<div class="ref-item" id="std-sync-Semaphore-acquire_timeout"><a class="ref-name" href="#std-sync-Semaphore-acquire_timeout">std.sync.Semaphore.acquire_timeout</a></div>

```blood sig
pub fn Semaphore.acquire_timeout(s: Semaphore, n: u64, timeout: std.time.Duration) -> bool
```

Blocks up to `timeout` until `n` permits are available and acquires them, returning `true` on acquisition or `false` on timeout.

<div class="ref-item" id="std-sync-Semaphore-available_permits"><a class="ref-name" href="#std-sync-Semaphore-available_permits">std.sync.Semaphore.available_permits</a></div>

```blood sig
pub fn Semaphore.available_permits(s: Semaphore) -> u64
```

Returns the number of currently available permits (`Acquire` ordering).

<div class="ref-item" id="std-sync-Semaphore-new"><a class="ref-name" href="#std-sync-Semaphore-new">std.sync.Semaphore.new</a></div>

```blood sig
pub fn Semaphore.new(permits: u64) -> Semaphore
```

Creates a `Semaphore` holding `permits` initially available permits (zero heap allocations).

<div class="ref-item" id="std-sync-Semaphore-release"><a class="ref-name" href="#std-sync-Semaphore-release">std.sync.Semaphore.release</a></div>

```blood sig
pub fn Semaphore.release(s: Semaphore, n: u64)
```

Releases `n` permits back to `s` (`n == 0` is a no-op) and wakes all waiting callers when at least one waiter is parked.

<div class="ref-item" id="std-sync-Semaphore-try_acquire"><a class="ref-name" href="#std-sync-Semaphore-try_acquire">std.sync.Semaphore.try_acquire</a></div>

```blood sig
pub fn Semaphore.try_acquire(s: Semaphore, n: u64) -> bool
```

Attempts to acquire `n` permits without blocking.

<div class="ref-item" id="std-sync-Semaphore-try_acquire_one"><a class="ref-name" href="#std-sync-Semaphore-try_acquire_one">std.sync.Semaphore.try_acquire_one</a></div>

```blood sig
pub fn Semaphore.try_acquire_one(s: Semaphore) -> bool
```

Attempts to acquire a single permit without blocking.

<div class="ref-item" id="std-sync-Semaphore-try_with_permit"><a class="ref-name" href="#std-sync-Semaphore-try_with_permit">std.sync.Semaphore.try_with_permit</a></div>

```blood sig
pub fn Semaphore.try_with_permit<R: ?Discard>(s: view Semaphore, n: u64, body: || -> R from { body } fails E) -> Option<R> fails E
```

Non-blocking variant of `Semaphore.with_permit`: returns `.None` if `n` permits are not immediately available, otherwise runs `body` inline and releases `n` permits on every normal exit (or poisons the semaphore and wakes parked waiters if a trap unwinds past `body` across an `@export` boundary).

<div class="ref-item" id="std-sync-Semaphore-with_permit"><a class="ref-name" href="#std-sync-Semaphore-with_permit">std.sync.Semaphore.with_permit</a></div>

```blood sig
pub fn Semaphore.with_permit<R: ?Discard>(s: view Semaphore, n: u64, body: || -> R from { body } fails E) -> R fails E
```

Acquires `n` permits, runs `body` inline (preserving caller `needs` and forwarding `fails`), and releases `n` permits via `defer` on every normal exit.


## std/sync/shared.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-rt-BorrowBacking"><a class="ref-name" href="#std-rt-BorrowBacking">std.rt.BorrowBacking</a></div>

```blood sig
pub struct std.rt.BorrowBacking<T>
```

A `Vec`'s items as [`std.rt.borrow_backing_at`](std-sync.html#std-rt-borrow_backing_at) lends them: where the first one lives and how many there are.

<div class="ref-item" id="std-sync-Shared"><a class="ref-name" href="#std-sync-Shared">std.sync.Shared</a></div>

```blood sig
pub linear struct Shared<T>
```

Explicit atomic-RC handle (`linear`: `.copy()` refused; raw `ptr` is `priv` per Law S1/S4).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-rt-borrow_backing_at"><a class="ref-name" href="#std-rt-borrow_backing_at">std.rt.borrow_backing_at</a></div>

```blood sig
pub fn std.rt.borrow_backing_at<T: ?Discard, O: ?Discard>(owner: O, b: std.rt.BorrowBacking<T>, idx: u64) -> view T from { owner }
```

Item `idx` of `b`, lent in place for as long as `owner` lives, never copied.

<div class="ref-item" id="std-rt-BorrowBacking-len"><a class="ref-name" href="#std-rt-BorrowBacking-len">std.rt.BorrowBacking.len</a></div>

```blood sig
pub fn std.rt.BorrowBacking.len<T: ?Discard>(b: std.rt.BorrowBacking<T>) -> u64
```

How many items `b` lends: zero for [`std.rt.empty_backing`](std-sync.html#std-rt-empty_backing).

<div class="ref-item" id="std-rt-BorrowBacking-same"><a class="ref-name" href="#std-rt-BorrowBacking-same">std.rt.BorrowBacking.same</a></div>

```blood sig
pub fn std.rt.BorrowBacking.same<T: ?Discard>(a: std.rt.BorrowBacking<T>, b: std.rt.BorrowBacking<T>) -> bool
```

Whether `a` and `b` lend the same items.

<div class="ref-item" id="std-rt-cell_alloc"><a class="ref-name" href="#std-rt-cell_alloc">std.rt.cell_alloc</a></div>

```blood sig
pub fn std.rt.cell_alloc(bytes: u64) -> u64 = @intrinsic("rt_alloc")
```

Std-realm heap cell allocation primitives (Law S3/S4: sealed from `Realm.User`).

<div class="ref-item" id="std-rt-cell_free"><a class="ref-name" href="#std-rt-cell_free">std.rt.cell_free</a></div>

```blood sig
pub fn std.rt.cell_free(addr: u64) = @intrinsic("rt_free")
```

<div class="ref-item" id="std-rt-empty_backing"><a class="ref-name" href="#std-rt-empty_backing">std.rt.empty_backing</a></div>

```blood sig
pub fn std.rt.empty_backing<T: ?Discard>() -> std.rt.BorrowBacking<T>
```

The backing that lends nothing: every [`std.rt.borrow_backing_at`](std-sync.html#std-rt-borrow_backing_at) on it traps.

<div class="ref-item" id="std-rt-shared_atomic_addr"><a class="ref-name" href="#std-rt-shared_atomic_addr">std.rt.shared_atomic_addr</a></div>

```blood sig
pub fn std.rt.shared_atomic_addr<T: std.Copy>(s: Shared<Atomic<T>>) -> u64
```

The boxed atomic's address (std realm): CAS/load/store without a lock.

<div class="ref-item" id="std-rt-shared_clone_at"><a class="ref-name" href="#std-rt-shared_clone_at">std.rt.shared_clone_at</a></div>

```blood sig
pub fn std.rt.shared_clone_at<T: ?Discard + std.Portable + std.Shareable>(raw: u64) -> Shared<T>
```

<div class="ref-item" id="std-rt-shared_mutex_clone_at"><a class="ref-name" href="#std-rt-shared_mutex_clone_at">std.rt.shared_mutex_clone_at</a></div>

```blood sig
pub fn std.rt.shared_mutex_clone_at<T: std.Portable>(raw: u64) -> Shared<Mutex<T>>
```

<div class="ref-item" id="std-rt-shared_mutex_raw_ptr"><a class="ref-name" href="#std-rt-shared_mutex_raw_ptr">std.rt.shared_mutex_raw_ptr</a></div>

```blood sig
pub fn std.rt.shared_mutex_raw_ptr<T: std.Portable>(s: Shared<Mutex<T>>) -> u64
```

<div class="ref-item" id="std-rt-shared_off_for"><a class="ref-name" href="#std-rt-shared_off_for">std.rt.shared_off_for</a></div>

```blood sig
pub fn std.rt.shared_off_for(align: u64) -> u64
```

Where `T` starts in its aligned box: past the count word, rounded up to its alignment.

<div class="ref-item" id="std-rt-shared_raw_ptr"><a class="ref-name" href="#std-rt-shared_raw_ptr">std.rt.shared_raw_ptr</a></div>

```blood sig
pub fn std.rt.shared_raw_ptr<T: ?Discard + std.Portable + std.Shareable>(s: Shared<T>) -> u64
```

Std-realm raw address bridge for `par_map` workers (Law S3/S4: sealed from `Realm.User`).

<div class="ref-item" id="std-rt-shared_with_at"><a class="ref-name" href="#std-rt-shared_with_at">std.rt.shared_with_at</a></div>

```blood sig
pub fn std.rt.shared_with_at<T: ?Discard + std.Portable + std.Shareable, R>(raw: u64, f: |T| -> R from { f }) -> R
```

Borrows the payload at `raw` without touching the refcount (std realm).

<div class="ref-item" id="std-rt-vec_backing"><a class="ref-name" href="#std-rt-vec_backing">std.rt.vec_backing</a></div>

```blood sig
pub fn std.rt.vec_backing<T: ?Discard>(v: Vec<T>) -> std.rt.BorrowBacking<T>
```

`v`'s items, for [`std.rt.borrow_backing_at`](std-sync.html#std-rt-borrow_backing_at) while `v` is neither moved out of its heap block nor written.

<div class="ref-item" id="std-sync-Shared-new"><a class="ref-name" href="#std-sync-Shared-new">std.sync.Shared.new</a></div>

```blood sig
pub fn Shared.new<T: ?Discard + std.Portable + std.Shareable>(move value: T) -> Shared<T>
```

<div class="ref-item" id="std-sync-Shared-new_atomic"><a class="ref-name" href="#std-sync-Shared-new_atomic">std.sync.Shared.new_atomic</a></div>

```blood sig
pub fn Shared.new_atomic<T: std.Copy + std.Portable + std.Shareable>(init: T) -> Shared<Atomic<T>>
```

Allocates a refcounted atomic box (`{ count: u64, [pad], Atomic<T> }`) for any supported atomic width (`u8`/`i8`/`u16`/`i16`/`u32`/`i32`/`u64`/`i64`/`bool`).

<div class="ref-item" id="std-sync-Shared-new_mutex"><a class="ref-name" href="#std-sync-Shared-new_mutex">std.sync.Shared.new_mutex</a></div>

```blood sig
pub fn Shared.new_mutex<T: ?Discard + std.Portable>(move value: T) -> Shared<Mutex<T>>
```

Specialized `Shared<Mutex<T>>` surface (`T: ?Discard + std.Portable`).

<div class="ref-item" id="std-sync-Shared-release"><a class="ref-name" href="#std-sync-Shared-release">std.sync.Shared.release</a></div>

```blood sig
pub fn Shared.release<T: std.Portable + std.Shareable>(move s: Shared<T>)
```

<div class="ref-item" id="std-sync-Shared-release_atomic"><a class="ref-name" href="#std-sync-Shared-release_atomic">std.sync.Shared.release_atomic</a></div>

```blood sig
pub fn Shared.release_atomic<T: std.Copy + std.Portable + std.Shareable>(move s: Shared<Atomic<T>>)
```

Releases one reference to a `Shared<Atomic<T>>`, freeing the box on the last reference (`1 -> 0`).

<div class="ref-item" id="std-sync-Shared-release_mutex"><a class="ref-name" href="#std-sync-Shared-release_mutex">std.sync.Shared.release_mutex</a></div>

```blood sig
pub fn Shared.release_mutex<T: std.Portable>(move s: Shared<Mutex<T>>)
```

Releases one reference to `s`; on the last reference (`1 -> 0`), reclaims a poisoned box without reading or dropping `T`, traps if a live lock is still held, and otherwise unwraps `T`, drops it, and frees the box.

<div class="ref-item" id="std-sync-Shared-release_mutex_with"><a class="ref-name" href="#std-sync-Shared-release_mutex_with">std.sync.Shared.release_mutex_with</a></div>

```blood sig
pub fn Shared.release_mutex_with<T: ?Discard + std.Portable>(move s: Shared<Mutex<T>>, drop_value: |move T| -> () from { drop_value })
```

Releases one reference to `s`; on the last reference (`1 -> 0`), frees the `Shared` box without reading `T` or calling `drop_value` when the mutex is poisoned, traps if a live lock is still held, and otherwise unwraps `T`, frees the box, and passes `move val` to `drop_value` so linear payloads (`?Discard`) are explicitly disposed.

<div class="ref-item" id="std-sync-Shared-release_with"><a class="ref-name" href="#std-sync-Shared-release_with">std.sync.Shared.release_with</a></div>

```blood sig
pub fn Shared.release_with<T: ?Discard + std.Portable + std.Shareable>(move s: Shared<T>, drop_value: |move T| -> () from { drop_value })
```

Releases one reference to `s`; on the last reference (`1 -> 0`), loads the owned `T`, frees the `Shared` box, and passes `move val` to `drop_value` so linear payloads (`?Discard`) are explicitly disposed.

<div class="ref-item" id="std-sync-Shared-share"><a class="ref-name" href="#std-sync-Shared-share">std.sync.Shared.share</a></div>

```blood sig
pub fn Shared.share<T: ?Discard + std.Portable + std.Shareable>(s: Shared<T>) -> Shared<T>
```

<div class="ref-item" id="std-sync-Shared-strong_count"><a class="ref-name" href="#std-sync-Shared-strong_count">std.sync.Shared.strong_count</a></div>

```blood sig
pub fn Shared.strong_count<T: ?Discard + std.Portable + std.Shareable>(s: Shared<T>) -> u64
```

<div class="ref-item" id="std-sync-Shared-try_unwrap"><a class="ref-name" href="#std-sync-Shared-try_unwrap">std.sync.Shared.try_unwrap</a></div>

```blood sig
pub fn Shared.try_unwrap<T: ?Discard + std.Portable + std.Shareable>(move s: Shared<T>) -> Result<T, Shared<T>>
```

<div class="ref-item" id="std-sync-Shared-try_unwrap_atomic"><a class="ref-name" href="#std-sync-Shared-try_unwrap_atomic">std.sync.Shared.try_unwrap_atomic</a></div>

```blood sig
pub fn Shared.try_unwrap_atomic<T: std.Copy + std.Portable + std.Shareable>(move s: Shared<Atomic<T>>) -> Result<T, Shared<Atomic<T>>>
```

Claims the sole reference to a `Shared<Atomic<T>>`, unwrapping the inner `T` on success or returning the handle intact when other references still exist.

<div class="ref-item" id="std-sync-Shared-try_unwrap_mutex"><a class="ref-name" href="#std-sync-Shared-try_unwrap_mutex">std.sync.Shared.try_unwrap_mutex</a></div>

```blood sig
pub fn Shared.try_unwrap_mutex<T: ?Discard + std.Portable>(move s: Shared<Mutex<T>>) -> Result<T, Shared<Mutex<T>>>
```

<div class="ref-item" id="std-sync-Shared-try_with_mutex"><a class="ref-name" href="#std-sync-Shared-try_with_mutex">std.sync.Shared.try_with_mutex</a></div>

```blood sig
pub fn Shared.try_with_mutex<T: ?Discard + std.Portable, R: ?Discard>(s: view Shared<Mutex<T>>, f: |mut T| -> R from { f } fails E) -> Option<R> fails E
```

Non-blocking inline variant of `Shared.with_mutex`: returns `None` immediately when held, or runs `f` inline (forwarding `fails`) with guaranteed write-back and unlock on every exit.

<div class="ref-item" id="std-sync-Shared-with"><a class="ref-name" href="#std-sync-Shared-with">std.sync.Shared.with</a></div>

```blood sig
pub fn Shared.with<T: ?Discard + std.Portable + std.Shareable, R: ?Discard>(s: Shared<T>, f: |T| -> R from { f }) -> R
```

Borrows `T` in place for `f` (zero copies, zero COW, `T` stays at its heap address).

<div class="ref-item" id="std-sync-Shared-with_mutex"><a class="ref-name" href="#std-sync-Shared-with_mutex">std.sync.Shared.with_mutex</a></div>

```blood sig
pub fn Shared.with_mutex<T: ?Discard + std.Portable, R: ?Discard>(s: view Shared<Mutex<T>>, f: |mut T| -> R from { f } fails E) -> R fails E
```

Lends `T` under the box's mutex inline, forwarding callback `fails` to the enclosing scope: the value is written back and the mutex unlocked on every exit, so a failing closure cannot leave a stale value or a held lock.


## std/sync/wait_any.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sync-WaitSource"><a class="ref-name" href="#std-sync-WaitSource">std.sync.WaitSource</a></div>

```blood sig
pub struct WaitSource
```

A `Copy` handle to one source registered in an `IoSlot`: `kind:2 | slot:30 | gen:32`, with `gen` never `0`, so the all-zero handle (`WaitSource.none`) is never a live source.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-sync-WaitKind"><a class="ref-name" href="#std-sync-WaitKind">std.sync.WaitKind</a></div>

```blood sig
pub enum WaitKind
```

What a `WaitSource` watches.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sync-wait_any"><a class="ref-name" href="#std-sync-wait_any">std.sync.wait_any</a></div>

```blood sig
pub fn wait_any(mut s: IoSlot, sources: [WaitSource], deadline_ns: Option<u64>) -> Option<u32> needs { std.sys.Poll } fails { std.sys.IoError, std.tasks.Cancelled }
```

Waits until one of `sources` is ready, `deadline_ns` (on `wait_clock_ns`) passes, or the calling thread's task scope is cancelled, and answers the ready source's index in `sources` (`None` at the deadline).

<div class="ref-item" id="std-sync-wait_clock_ns"><a class="ref-name" href="#std-sync-wait_clock_ns">std.sync.wait_clock_ns</a></div>

```blood sig
pub fn wait_clock_ns() -> u64
```

The clock `wait_any` deadlines and `IoSlot.timer` deadlines are read on: nanoseconds from an arbitrary fixed point (`std.rt.monotonic_ns`; the virtual clock `std.tasks.fiber_now` under VM fibers).

<div class="ref-item" id="std-sync-WaitSource-is_valid"><a class="ref-name" href="#std-sync-WaitSource-is_valid">std.sync.WaitSource.is_valid</a></div>

```blood sig
pub fn WaitSource.is_valid(src: WaitSource) -> bool
```

Whether `src` was minted by an `IoSlot` (it may since have been removed; the slot decides).

<div class="ref-item" id="std-sync-WaitSource-kind"><a class="ref-name" href="#std-sync-WaitSource-kind">std.sync.WaitSource.kind</a></div>

```blood sig
pub fn WaitSource.kind(src: WaitSource) -> WaitKind
```

What `src` watches.

<div class="ref-item" id="std-sync-WaitSource-none"><a class="ref-name" href="#std-sync-WaitSource-none">std.sync.WaitSource.none</a></div>

```blood sig
pub fn WaitSource.none() -> WaitSource
```

The handle that names no source.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for WaitKind</code> <code>std.Eq for WaitSource</code> <code>std.Show for WaitKind</code></p>


## std/sync/wait_flag.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-sync-WaitFlag"><a class="ref-name" href="#std-sync-WaitFlag">std.sync.WaitFlag</a></div>

```blood sig
pub struct WaitFlag
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-sync-WaitFlag-close"><a class="ref-name" href="#std-sync-WaitFlag-close">std.sync.WaitFlag.close</a></div>

```blood sig
pub fn WaitFlag.close(move f: WaitFlag)
```

Consumes `f` once no sibling thread holds a borrow of it.

<div class="ref-item" id="std-sync-WaitFlag-is_set"><a class="ref-name" href="#std-sync-WaitFlag-is_set">std.sync.WaitFlag.is_set</a></div>

```blood sig
pub fn WaitFlag.is_set(f: WaitFlag) -> bool
```

Returns `true` once `WaitFlag.notify_all` has been called on `f`.

<div class="ref-item" id="std-sync-WaitFlag-new"><a class="ref-name" href="#std-sync-WaitFlag-new">std.sync.WaitFlag.new</a></div>

```blood sig
pub fn WaitFlag.new() -> WaitFlag
```

Creates an unset `WaitFlag` (`is_set() == false`) using zero heap bytes and zero FDs.

<div class="ref-item" id="std-sync-WaitFlag-notify_all"><a class="ref-name" href="#std-sync-WaitFlag-notify_all">std.sync.WaitFlag.notify_all</a></div>

```blood sig
pub fn WaitFlag.notify_all(f: WaitFlag)
```

Marks `f` set (`Release`/`SeqCst`) and wakes every thread parked in `WaitFlag.wait_timeout` or `WaitFlag.wait_cancel`.

<div class="ref-item" id="std-sync-WaitFlag-wait_cancel"><a class="ref-name" href="#std-sync-WaitFlag-wait_cancel">std.sync.WaitFlag.wait_cancel</a></div>

```blood sig
pub fn WaitFlag.wait_cancel(f: WaitFlag, timeout_ns: Option<u64>) -> bool
```

Waits for `f` to be notified, at most `timeout_ns` nanoseconds when given, and returns `true` once it is set.

<div class="ref-item" id="std-sync-WaitFlag-wait_timeout"><a class="ref-name" href="#std-sync-WaitFlag-wait_timeout">std.sync.WaitFlag.wait_timeout</a></div>

```blood sig
pub fn WaitFlag.wait_timeout(f: WaitFlag, timeout_ns: u64) -> bool
```

Waits up to `timeout_ns` nanoseconds for `f` to be notified, returning `true` if set or `false` on timeout.


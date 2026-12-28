---
title: std/hot
description: Hot reloading of code into a running host.
---

`std/hot` has 70 public items in blood 0.0.26. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="std-hot-BoxKey"><a class="ref-name" href="#std-hot-BoxKey">std.hot.BoxKey</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L326" target="_blank" rel="noopener" title="std.hot.BoxKey on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub struct std.hot.BoxKey<T>
```

A typed box tag. Define a const per payload so repeated claims do not
recompute BLAKE3. Only `box_key` can construct a key for T.

<div class="ref-item" id="std-hot-BoxLease"><a class="ref-name" href="#std-hot-BoxLease">std.hot.BoxLease</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L367" target="_blank" rel="noopener" title="std.hot.BoxLease on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub linear struct std.hot.BoxLease<T>
```

Exclusive ownership of a checked-out cell. The ticket stays on this thread and
must be consumed exactly once, together with a replacement or by retiring it.
Unlike a raw take/put pair, the slot stays BUSY: no raw put (even by the
taker) can publish a second value or invalidate the checked cell address.

<div class="ref-item" id="std-hot-BoxTicket"><a class="ref-name" href="#std-hot-BoxTicket">std.hot.BoxTicket</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L356" target="_blank" rel="noopener" title="std.hot.BoxTicket on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub linear struct std.hot.BoxTicket<T>
```

Exclusive claim of a populated slot before moving its payload out. Consumed
solely by `box_open`, keeping `BoxClaim` free of payload drop glue.

<div class="ref-item" id="std-hot-FnToken"><a class="ref-name" href="#std-hot-FnToken">std.hot.FnToken</a><a class="ref-of" href="#of-std-hot-FnToken">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L680" target="_blank" rel="noopener" title="std.hot.FnToken on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub struct std.hot.FnToken<F>
```

The 256-bit name one hot-reloadable export answers to. `FnToken.of` derives it from the qualified
source path alone (`"app.script.tick"`), so generation two's `app.script.tick` keeps generation
one's name after an edit, while a renamed, deleted or newly inserted function never inherits
another's place. Nothing here is an address, a function index or a link order: a `--dylib`
unload invalidates those, and a name stays true.

This is the reference `std.Storable` admits. `F` is the function's signature, so a token for
`fn(u64) -> u64` cannot answer a lookup in a table of `fn() -> ()`. Carry tokens across
generations in a box (`box_new<Vec<FnToken<F>>>`) and key the active generation's handler table
by them (`Map<FnToken<F>, H>`, ready as a key through the derived `std.Eq` and `std.Hash`): a
handler the reloaded image still has is found under the same token, and one it dropped is absent,
which a caller reports with `FnToken.hex` instead of dispatching a shifted index.

<div class="ref-members" id="of-std-hot-FnToken">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-hot-FnToken-hex" data-of="std.hot.FnToken"><a class="ref-name" href="#std-hot-FnToken-hex">std.hot.FnToken.hex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L696" target="_blank" rel="noopener" title="std.hot.FnToken.hex on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.FnToken.hex<F>(t: FnToken<F>) -> str
```

The token's 64 lowercase hex digits: BLAKE3's digest of its qualified path, which is also what a
missing-handler diagnostic prints.

<div class="ref-item" id="std-hot-FnToken-of" data-of="std.hot.FnToken"><a class="ref-name" href="#std-hot-FnToken-of">std.hot.FnToken.of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L684" target="_blank" rel="noopener" title="std.hot.FnToken.of on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.FnToken.of<F>(qualified: str) -> FnToken<F>
```

Name `qualified` the way every generation of an image names it: BLAKE3 of the path, its 32 digest
bytes as four little-endian words. Naming allocates nothing and reads no address.

</div>

<div class="ref-item" id="std-rt-HotCellHeader"><a class="ref-name" href="#std-rt-HotCellHeader">std.rt.HotCellHeader</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot/rt.blood#L358" target="_blank" rel="noopener" title="std.rt.HotCellHeader on GitHub">std/hot/rt.blood ↗</a></div>

```blood sig
pub struct std.rt.HotCellHeader { magic: u64, gen: u64, size: u64, align: u64 }
```

What stands in a cell before its payload; a handle opens the cell only if every word matches.
`magic` is `HOT_SLOT_LIVE_MAGIC` in every live cell, shared or not, and becomes
`HOT_SLOT_DEAD_MAGIC` just before the cell is freed. `@repr(C)`: a cell outlives a hot reload,
so both images have to agree where each word stands.


## Enums

<div class="ref-item" id="std-hot-BoxClaim"><a class="ref-name" href="#std-hot-BoxClaim">std.hot.BoxClaim</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L298" target="_blank" rel="noopener" title="std.hot.BoxClaim on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub enum std.hot.BoxClaim<T> { Claimed { value: T }, Invalid, Busy }
```

Result of [`try_box_claim`]: `Claimed` yields the owned value while the slot is marked
`TAKEN` by this thread (pair with `box_put`/`try_box_put`), `Busy` means a valid handle of
matching type is currently claimed by this or another thread, and `Invalid` means a zero,
stale, mistyped, or foreign non-shared handle. `copy` is conditional here, exactly as on
`Option`/`Result`: a `Copy` `T` makes a whole claim `Copy`, while a `linear` `T` keeps it
linear, so only `Claimed` ever carries a value that must be put back.


## Functions

<div class="ref-item" id="std-hot-box_drop"><a class="ref-name" href="#std-hot-box_drop">std.hot.box_drop</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L656" target="_blank" rel="noopener" title="std.hot.box_drop on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.box_drop<T: std.Storable>(raw: u64)
```

Destroy the boxed value, poison and free its backing cell, and invalidate the handle by
advancing the slot generation. Drop while taken, on the wrong thread, or with the wrong type
traps; subsequent reuse of `raw` traps deterministically even after the slot is recycled or
retired.

<div class="ref-item" id="std-hot-box_into_inner"><a class="ref-name" href="#std-hot-box_into_inner">std.hot.box_into_inner</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L630" target="_blank" rel="noopener" title="std.hot.box_into_inner on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.box_into_inner<T: std.Storable + ?Discard>(raw: u64) -> T
```

Atomically remove `T`, poison and free the backing cell, bump the slot's generation, recycle
the slot (or retire it once its 20-bit generation is spent), and return `T` directly (eliminating dummy replacement values before `box_drop`).
Invalid, stale, wrong-type, wrong-thread, corrupted, and currently-taken handles trap.

<div class="ref-item" id="std-hot-box_key"><a class="ref-name" href="#std-hot-box_key">std.hot.box_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L335" target="_blank" rel="noopener" title="std.hot.box_key on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.box_key<T: std.Storable + ?Discard>() -> BoxKey<T>
```

<div class="ref-item" id="std-hot-box_new"><a class="ref-name" href="#std-hot-box_new">std.hot.box_new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L174" target="_blank" rel="noopener" title="std.hot.box_new on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.box_new<T: std.Storable>(move value: T) -> u64
```

Transfer ownership into the host's shared heap and return a generation-tagged handle.
The returned handle has one owner on the creating thread; copying its integer does not
share ownership. Keep originating images loaded while the value can reference their
constants or code. No thread crossing is permitted (use [`box_new_shared`] for `Portable`
cross-thread C-ABI handles).

<div class="ref-item" id="std-hot-box_new_shared"><a class="ref-name" href="#std-hot-box_new_shared">std.hot.box_new_shared</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L198" target="_blank" rel="noopener" title="std.hot.box_new_shared on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.box_new_shared<T: std.Portable + std.Storable>(move value: T) -> u64
```

Transfer ownership of a `Portable` value into a generation-tagged handle that any thread may
claim exclusively one at a time. Atomic `IDLE -> BUSY -> TAKEN` transitions with `Release` /
`Acquire` synchronization guarantee strict mutual exclusion and happens-before across threads:
concurrent borrows never race, and [`try_with_box`] / [`try_with_box_mut`] return `Option.None`
cleanly if another thread currently holds the handle.

<div class="ref-item" id="std-hot-box_open"><a class="ref-name" href="#std-hot-box_open">std.hot.box_open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L390" target="_blank" rel="noopener" title="std.hot.box_open on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.box_open<T: std.Storable + ?Discard>(move ticket: BoxTicket<T>) -> (BoxLease<T>, T)
```

Move `T` out of a claimed `BoxTicket` and return the active `BoxLease`.

<div class="ref-item" id="std-hot-box_put"><a class="ref-name" href="#std-hot-box_put">std.hot.box_put</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L248" target="_blank" rel="noopener" title="std.hot.box_put on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.box_put<T: std.Storable + ?Discard>(raw: u64, move value: T)
```

Restore the taken value, then mark the box idle. Invalid, stale, wrong-type, wrong-thread,
corrupted, and put-without-take handles trap.

<div class="ref-item" id="std-hot-box_restore"><a class="ref-name" href="#std-hot-box_restore">std.hot.box_restore</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L413" target="_blank" rel="noopener" title="std.hot.box_restore on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.box_restore<T: std.Storable + ?Discard>(move lease: BoxLease<T>, move value: T)
```

The IDLE owner word never changed. Publish only after restoring the payload.

<div class="ref-item" id="std-hot-box_retire"><a class="ref-name" href="#std-hot-box_retire">std.hot.box_retire</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L421" target="_blank" rel="noopener" title="std.hot.box_retire on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.box_retire<T: std.Storable + ?Discard>(move lease: BoxLease<T>)
```

Retire the empty cell directly, without ever publishing a tombstone.

<div class="ref-item" id="std-hot-box_retire_wipe"><a class="ref-name" href="#std-hot-box_retire_wipe">std.hot.box_retire_wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L431" target="_blank" rel="noopener" title="std.hot.box_retire_wipe on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.box_retire_wipe<T: std.Storable + ?Discard>(move lease: BoxLease<T>)
```

`box_retire` for a payload that holds secrets: volatile-zeroes the cell's `size_of<T>()`
payload bytes before freeing it. `box_open` only loads `T` out, so the cell still holds a
bitwise copy of every key the moved-out value later wipes in its own place.

<div class="ref-item" id="std-hot-box_take"><a class="ref-name" href="#std-hot-box_take">std.hot.box_take</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L234" target="_blank" rel="noopener" title="std.hot.box_take on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.box_take<T: std.Storable + ?Discard>(raw: u64) -> T
```

Move the value out without copying. Pair immediately with `defer box_put(raw, move value)`,
or prefer [`with_box`] / [`with_box_mut`] / [`try_with_box`] / [`try_with_box_mut`] for
scoped access. Invalid, stale, wrong-type, wrong-thread, corrupted, and already-taken handles trap.

<div class="ref-item" id="std-hot-try_box_claim"><a class="ref-name" href="#std-hot-try_box_claim">std.hot.try_box_claim</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L311" target="_blank" rel="noopener" title="std.hot.try_box_claim on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.try_box_claim<T: std.Storable + ?Discard>(raw: u64) -> BoxClaim<T>
```

The non-trapping claim that says *why* it refused instead of folding every answer into
`Option.None`: `Claimed` leases the value and leaves the handle `TAKEN` for this thread, `Busy`
reports a live handle of this exact type whose value is checked out right now (by this thread, or
by another one for a shared `Portable` handle), and `Invalid` reports a zero, stale, wrong-type,
corrupted, or foreign thread-pinned handle. Only `Claimed` loads the value, so a `Busy` or
`Invalid` answer leaves the owner's slot and cell exactly as it found them.

<div class="ref-item" id="std-hot-try_box_drop"><a class="ref-name" href="#std-hot-try_box_drop">std.hot.try_box_drop</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L663" target="_blank" rel="noopener" title="std.hot.try_box_drop on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.try_box_drop<T: std.Storable>(raw: u64) -> bool
```

Non-trapping counterpart to [`box_drop`]: destroys the boxed value and returns `true` when
`raw` is a live, idle, type-matching handle owned by this thread (or a shared `Portable` handle),
or returns `false` cleanly without trapping otherwise.

<div class="ref-item" id="std-hot-try_box_into_inner"><a class="ref-name" href="#std-hot-try_box_into_inner">std.hot.try_box_into_inner</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L643" target="_blank" rel="noopener" title="std.hot.try_box_into_inner on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.try_box_into_inner<T: std.Storable + ?Discard>(raw: u64) -> Option<T>
```

Non-trapping counterpart to [`box_into_inner`]: returns `Option.None` instead of trapping when
`raw` is null, unmapped/invalid, stale, currently taken/dropped, owned by another thread,
corrupted, or holds a different type `T`.

<div class="ref-item" id="std-hot-try_box_lease"><a class="ref-name" href="#std-hot-try_box_lease">std.hot.try_box_lease</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L399" target="_blank" rel="noopener" title="std.hot.try_box_lease on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.try_box_lease<T: std.Storable + ?Discard>(raw: u64, key: BoxKey<T>) -> BoxClaim<(BoxLease<T>, T)>
```

Like `try_box_claim`, with a linear ticket instead of a TAKEN transition.
The validated cell remains exclusively held across calls requiring services.

<div class="ref-item" id="std-hot-try_box_new"><a class="ref-name" href="#std-hot-try_box_new">std.hot.try_box_new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L188" target="_blank" rel="noopener" title="std.hot.try_box_new on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.try_box_new<T: std.Storable + ?Discard>(move value: T) -> Result<u64, T>
```

Non-trapping [`box_new`]: `.Ok` carries the same thread-pinned, generation-tagged handle, and a
full slot table — or a refused cell allocation — answers `.Err` with the unconsumed value instead
of trapping, so a `linear` `T` reaches its owner again to be freed or moved elsewhere.

<div class="ref-item" id="std-hot-try_box_new_shared"><a class="ref-name" href="#std-hot-try_box_new_shared">std.hot.try_box_new_shared</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L213" target="_blank" rel="noopener" title="std.hot.try_box_new_shared on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.try_box_new_shared<T: std.Portable + std.Storable + ?Discard>(move value: T) -> Result<u64, T>
```

Non-trapping [`box_new_shared`]: `.Ok` carries the same cross-thread handle, and a full slot table
— or a refused cell allocation — answers `.Err` with the unconsumed value instead of trapping, so a
`linear` `Portable` `T` reaches its owner again rather than vanishing in a trap it cannot
recover from.

<div class="ref-item" id="std-hot-try_box_new_shared_with_key"><a class="ref-name" href="#std-hot-try_box_new_shared_with_key">std.hot.try_box_new_shared_with_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L223" target="_blank" rel="noopener" title="std.hot.try_box_new_shared_with_key on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.try_box_new_shared_with_key<T: std.Portable + std.Storable + ?Discard>(move value: T, key: BoxKey<T>) -> Result<u64, T>
```

Non-trapping `box_new_shared` for a caller holding a precomputed `BoxKey`: uses the key's
cached 128-bit box tag instead of recomputing BLAKE3 on every allocation, after checking the
key's nominal type id and structural ABI still match `T` in this image (exactly as
`try_box_ticket` does). A stale key from a prior reload, a full slot table, or a refused cell
allocation answers `.Err` with the unconsumed value instead of trapping.

<div class="ref-item" id="std-hot-try_box_put"><a class="ref-name" href="#std-hot-try_box_put">std.hot.try_box_put</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L280" target="_blank" rel="noopener" title="std.hot.try_box_put on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.try_box_put<T: std.Storable + ?Discard>(raw: u64, move value: T) -> Option<T>
```

Non-trapping [`box_put`]: restores a value leased by [`try_box_take`] on the same handle and
answers `.None` once it stored it. A handle that is not TAKEN or no longer matches it answers
`.Some { value }`, handing the value back rather than silently dropping it: a lease that lost
its handle (a close that ran meanwhile) still owns whatever the value owns.

<div class="ref-item" id="std-hot-try_box_take"><a class="ref-name" href="#std-hot-try_box_take">std.hot.try_box_take</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L264" target="_blank" rel="noopener" title="std.hot.try_box_take on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.try_box_take<T: std.Storable + ?Discard>(raw: u64) -> Option<T>
```

Non-trapping [`box_take`]: leases the value out and leaves the handle TAKEN until
[`try_box_put`], answering `.None` instead of trapping for a null, unmapped/invalid, stale,
already-taken/dropped, wrong-thread, corrupted, or wrong-type handle. This is the take half of
a `--cdylib` entry point that must do capability work between the take and the put:
`try_with_box*` owns no capabilities of its own, so a closure it runs cannot reach a service.

<div class="ref-item" id="std-hot-try_box_ticket"><a class="ref-name" href="#std-hot-try_box_ticket">std.hot.try_box_ticket</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L377" target="_blank" rel="noopener" title="std.hot.try_box_ticket on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.try_box_ticket<T: std.Storable + ?Discard>(raw: u64, key: BoxKey<T>) -> BoxClaim<BoxTicket<T>>
```

Claim a slot into exclusive `BUSY` without moving `T` through `BoxClaim`.
Pair `.Claimed(ticket)` with `box_open` to extract `(BoxLease<T>, T)`.

<div class="ref-item" id="std-hot-try_with_box"><a class="ref-name" href="#std-hot-try_with_box">std.hot.try_with_box</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L576" target="_blank" rel="noopener" title="std.hot.try_with_box on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.try_with_box<T: std.Storable + ?Discard, R: ?Discard>(raw: u64, f: |T| -> R from { f }) -> Option<R>
```

Non-trapping read-only scoped borrow: like [`with_box`], but returns `Option.None` instead of
trapping when `raw` is null, unmapped/invalid, stale, already taken/dropped, owned by another
thread, corrupted, or holds a different type `T`.

<div class="ref-item" id="std-hot-try_with_box_mut"><a class="ref-name" href="#std-hot-try_with_box_mut">std.hot.try_with_box_mut</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L596" target="_blank" rel="noopener" title="std.hot.try_with_box_mut on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.try_with_box_mut<T: std.Storable + ?Discard, R: ?Discard>(raw: u64, f: |mut T| -> R from { f }) -> Option<R>
```

Non-trapping mutable scoped borrow: like [`with_box_mut`], but returns `Option.None` instead of
trapping when `raw` is null, unmapped/invalid, stale, already taken/dropped, owned by another
thread, corrupted, or holds a different type `T`.

<div class="ref-item" id="std-hot-with_box"><a class="ref-name" href="#std-hot-with_box">std.hot.with_box</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L543" target="_blank" rel="noopener" title="std.hot.with_box on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.with_box<T: std.Storable + ?Discard, R: ?Discard>(raw: u64, f: |T| -> R from { f }) -> R
```

Checked read-only scoped borrow: moves `T` out, lends an immutable view of `T` to `f`, and
restores `T` on every exit (including early return or failure). Keeps the slot `BUSY` via a
linear lease so even a same-thread `box_put`/`try_box_put` cannot replace the value or return
the slot to `IDLE` while `f` runs, re-validates the leased slot and cell header before storing
or publishing `IDLE` (trapping via `hot_check` if either changed), and inside an `@export`
frame links a stack `HotLeaseUnwindNode` on `TLS_HELD_HOT_LEASE` atomically with the claim
(and unlinks it right before publishing `IDLE`) so a trapped callback transitions
`BUSY -> TAKEN` (owned by this thread) instead of stranding the slot `BUSY`.

<div class="ref-item" id="std-hot-with_box_mut"><a class="ref-name" href="#std-hot-with_box_mut">std.hot.with_box_mut</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L562" target="_blank" rel="noopener" title="std.hot.with_box_mut on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.with_box_mut<T: std.Storable + ?Discard, R: ?Discard>(raw: u64, f: |mut T| -> R from { f }) -> R
```

Checked mutable scoped borrow: moves `T` out, hands `mut T` to `f`, and restores `T` on every
exit (including early return or failure). Keeps the slot `BUSY` via a linear lease so even a
same-thread `box_put`/`try_box_put` cannot replace the value or return the slot to `IDLE` while
`f` runs, re-validates the leased slot and cell header before storing or publishing `IDLE`
(trapping via `hot_check` if either changed), and inside an `@export` frame links a stack
`HotLeaseUnwindNode` on `TLS_HELD_HOT_LEASE` atomically with the claim (and unlinks it
right before publishing `IDLE`) so a trapped callback transitions `BUSY -> TAKEN` (owned by
this thread) instead of stranding the slot `BUSY`.

<div class="ref-item" id="std-rt-hot_cell_wipe"><a class="ref-name" href="#std-rt-hot_cell_wipe">std.rt.hot_cell_wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot/rt.blood#L654" target="_blank" rel="noopener" title="std.rt.hot_cell_wipe on GitHub">std/hot/rt.blood ↗</a></div>

```blood sig
pub fn std.rt.hot_cell_wipe(at: u64, len: u64)
```

Volatile-zeroes the `len` payload bytes of a retiring cell at `at`, so the allocator never
gets back a block still holding a moved-out value's bytes. The BIR VM has no raw byte slices,
so the wipe is skipped there, as in `str_zeroize`.

<div class="ref-item" id="std-rt-hot_current_tid"><a class="ref-name" href="#std-rt-hot_current_tid">std.rt.hot_current_tid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot/rt.blood#L50" target="_blank" rel="noopener" title="std.rt.hot_current_tid on GitHub">std/hot/rt.blood ↗</a></div>

```blood sig
pub fn std.rt.hot_current_tid() -> u64
```

<div class="ref-item" id="std-rt-hot_gen_next"><a class="ref-name" href="#std-rt-hot_gen_next">std.rt.hot_gen_next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot/rt.blood#L106" target="_blank" rel="noopener" title="std.rt.hot_gen_next on GitHub">std/hot/rt.blood ↗</a></div>

```blood sig
pub fn std.rt.hot_gen_next(gen: u64) -> u64
```

The next generation of a released slot: only the 20-bit slot generation advances, so the image
tag every handle of this table carries never changes. It never wraps: past `HOT_SLOT_GEN_MAX`
it answers the image tag with slot generation `0`, the retired sentinel no handle is minted
with, and `hot_slot_release` parks the slot there instead of recycling it.

<div class="ref-item" id="std-rt-hot_img_tag"><a class="ref-name" href="#std-rt-hot_img_tag">std.rt.hot_img_tag</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot/rt.blood#L86" target="_blank" rel="noopener" title="std.rt.hot_img_tag on GitHub">std/hot/rt.blood ↗</a></div>

```blood sig
pub fn std.rt.hot_img_tag(tbase: u64) -> u64
```

The 28-bit image tag of the table at `tbase`: SplitMix64 over the table's own address and the
calling image's `RtRoot` address. Two independently loaded `--cdylib` images have disjoint
`RtRoot`s and disjoint `mmap` tables, so their tags differ; hot-reload `--dylib` generations
behind one host root share both and so share a tag. `0` means "no tag", so a folded zero
becomes `1`.

<div class="ref-item" id="std-rt-hot_raw_from_leased"><a class="ref-name" href="#std-rt-hot_raw_from_leased">std.rt.hot_raw_from_leased</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot/rt.blood#L644" target="_blank" rel="noopener" title="std.rt.hot_raw_from_leased on GitHub">std/hot/rt.blood ↗</a></div>

```blood sig
pub fn std.rt.hot_raw_from_leased(entry: u64, gen: u64) -> u64
```

Reconstruct the `(gen << 16) | slot` handle of an active lease before retiring its cell.

<div class="ref-item" id="std-rt-hot_slot_busy_taken"><a class="ref-name" href="#std-rt-hot_slot_busy_taken">std.rt.hot_slot_busy_taken</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot/rt.blood#L563" target="_blank" rel="noopener" title="std.rt.hot_slot_busy_taken on GitHub">std/hot/rt.blood ↗</a></div>

```blood sig
pub fn std.rt.hot_slot_busy_taken(gen: u64) -> (u64, u64)
```

Returns `((gen << HOT_GEN_SHIFT) | HOT_STATE_BUSY, (gen << HOT_GEN_SHIFT) | HOT_STATE_TAKEN)`
so `std.hot`'s unwind node states the tag-word encoding once.

<div class="ref-item" id="std-rt-hot_slot_claim"><a class="ref-name" href="#std-rt-hot_slot_claim">std.rt.hot_slot_claim</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot/rt.blood#L518" target="_blank" rel="noopener" title="std.rt.hot_slot_claim on GitHub">std/hot/rt.blood ↗</a></div>

```blood sig
pub fn std.rt.hot_slot_claim(raw: u64, expected_state: u64, off: u64, size: u64, align: u64, box_tag: (u64, u64)) -> u64
```

Trapping claim: `Invalid` and `Busy` alike fold into `0`, so every caller keeps its trap or
`Option.None` exactly as before while [`hot_slot_claim_status`] carries the three-way answer
[`std.hot.try_box_claim`] reports.

<div class="ref-item" id="std-rt-hot_slot_claim_and_link"><a class="ref-name" href="#std-rt-hot_slot_claim_and_link">std.rt.hot_slot_claim_and_link</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot/rt.blood#L596" target="_blank" rel="noopener" title="std.rt.hot_slot_claim_and_link on GitHub">std/hot/rt.blood ↗</a></div>

```blood sig
pub fn std.rt.hot_slot_claim_and_link(entry: u64, gen: u64, node_a: u64, depth: u64) -> (bool, u64)
```

Attempts the `IDLE -> BUSY` `AcqRel`/`Acquire` CAS for `(entry, gen)` and, on success when
`depth != 0 && node_a != 0`, fills the 5-word caller-frame unwind node at `node_a` and links it
onto [`std.hot.TLS_HELD_HOT_LEASE`](std-hot.html#std-hot-TLS_HELD_HOT_LEASE), returning `(true, prev_head)`. When `depth != 0`, reads
[`std.hot.TLS_HOT_LEASE_UNWIND_ABI`](std-hot.html#std-hot-TLS_HOT_LEASE_UNWIND_ABI) and refuses before the CAS on any ABI mismatch so neither
the slot nor [`std.hot.TLS_HELD_HOT_LEASE`](std-hot.html#std-hot-TLS_HELD_HOT_LEASE) is touched. On CAS failure or mismatch returns
`(false, std.hot.HOT_LEASE_UNWIND_SKIP)`.

Matched by `SymbolHash` in `compiler.unit_name_is_step_uncounted` (never step-counted, even
inside a `@budget(max_steps)` cone); `@cold` emits `cold noinline` and prevents leaf mirroring.
Uses direct `@intrinsic`s only (`rt_tls_addr` plus `rt_load_u64`/`rt_store_u64`) under
`@overflow(wrap)` with zero helper calls so no out-of-line `StepCount.Shared` check,
heap/copy check, or trap can intervene between the CAS and the TLS publish.

<div class="ref-item" id="std-rt-hot_slot_claim_status"><a class="ref-name" href="#std-rt-hot_slot_claim_status">std.rt.hot_slot_claim_status</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot/rt.blood#L508" target="_blank" rel="noopener" title="std.rt.hot_slot_claim_status on GitHub">std/hot/rt.blood ↗</a></div>

```blood sig
pub fn std.rt.hot_slot_claim_status(raw: u64, expected_state: u64, off: u64, size: u64, align: u64, box_tag: (u64, u64)) -> u64
```

The one claim core: validate `raw` from `expected_state` (`1=IDLE` or `2=TAKEN`), CAS it into
`BUSY (3)`, and answer `HOT_CLAIM_INVALID`, `HOT_CLAIM_BUSY`, or the aligned cell pointer.

<div class="ref-item" id="std-rt-hot_slot_finish_put"><a class="ref-name" href="#std-rt-hot_slot_finish_put">std.rt.hot_slot_finish_put</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot/rt.blood#L662" target="_blank" rel="noopener" title="std.rt.hot_slot_finish_put on GitHub">std/hot/rt.blood ↗</a></div>

```blood sig
pub fn std.rt.hot_slot_finish_put(raw: u64)
```

Publishes `IDLE` after `box_put`, resetting `owner_tid` back to `HOT_OWNER_ANY` for shared
handles so another thread may claim it next with full `Release`/`Acquire` synchronization.

<div class="ref-item" id="std-rt-hot_slot_lease_idle"><a class="ref-name" href="#std-rt-hot_slot_lease_idle">std.rt.hot_slot_lease_idle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot/rt.blood#L489" target="_blank" rel="noopener" title="std.rt.hot_slot_lease_idle on GitHub">std/hot/rt.blood ↗</a></div>

```blood sig
pub fn std.rt.hot_slot_lease_idle(raw: u64, off: u64, size: u64, align: u64, tag_lo: u64, tag_hi: u64) -> (u64, u64)
```

Inline uncontended `SHARED` `IDLE` fast path returning `(status_or_ptr, entry)`, with unwind
tracking disabled (`depth == 0`).

<div class="ref-item" id="std-rt-hot_slot_lease_idle_scoped"><a class="ref-name" href="#std-rt-hot_slot_lease_idle_scoped">std.rt.hot_slot_lease_idle_scoped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot/rt.blood#L440" target="_blank" rel="noopener" title="std.rt.hot_slot_lease_idle_scoped on GitHub">std/hot/rt.blood ↗</a></div>

```blood sig
pub fn std.rt.hot_slot_lease_idle_scoped(raw: u64, off: u64, size: u64, align: u64, tag_lo: u64, tag_hi: u64, node_a: u64, depth: u64) -> (u64, u64, u64)
```

Inline uncontended `SHARED` `IDLE` fast path returning `(status_or_ptr, entry, tok)`:
1 Acquire load of `entry`, branchless same-cache-line shape/tag validation (so wrong-type
probers never flip `entry` to `BUSY`), 1 `AcqRel` CAS (or `hot_slot_claim_and_link` when
`depth != 0`), and the cell-header check (rolling back via
`hot_slot_unclaim_and_unlink` if `tok != HOT_LEASE_UNWIND_SKIP`).

<div class="ref-item" id="std-rt-hot_slot_lease_status"><a class="ref-name" href="#std-rt-hot_slot_lease_status">std.rt.hot_slot_lease_status</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot/rt.blood#L495" target="_blank" rel="noopener" title="std.rt.hot_slot_lease_status on GitHub">std/hot/rt.blood ↗</a></div>

```blood sig
pub fn std.rt.hot_slot_lease_status(raw: u64, expected_state: u64, off: u64, size: u64, align: u64, tag_lo: u64, tag_hi: u64) -> (u64, u64)
```

<div class="ref-item" id="std-rt-hot_slot_leased_ok"><a class="ref-name" href="#std-rt-hot_slot_leased_ok">std.rt.hot_slot_leased_ok</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot/rt.blood#L542" target="_blank" rel="noopener" title="std.rt.hot_slot_leased_ok on GitHub">std/hot/rt.blood ↗</a></div>

```blood sig
pub fn std.rt.hot_slot_leased_ok(raw: u64, entry: u64, ptr: u64, gen: u64, off: u64, size: u64, align: u64, box_tag: (u64, u64)) -> bool
```

Re-verifies an active `BUSY` lease before a scoped borrow restores its payload and publishes
`IDLE`: checks handle/table bounds, matching `entry` and `gen`, `BUSY` state, slot metadata,
owner invariant (`HOT_OWNER_ANY` for shared, `hot_self_tid()` for thread-pinned), cached `ptr`,
and the 32-byte cell header.

<div class="ref-item" id="std-rt-hot_slot_mark_taken"><a class="ref-name" href="#std-rt-hot_slot_mark_taken">std.rt.hot_slot_mark_taken</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot/rt.blood#L526" target="_blank" rel="noopener" title="std.rt.hot_slot_mark_taken on GitHub">std/hot/rt.blood ↗</a></div>

```blood sig
pub fn std.rt.hot_slot_mark_taken(raw: u64)
```

Stamps the claiming thread as the active taker and publishes `TAKEN`, so only this thread
can call `box_put` while the value is checked out (including for shared `Portable` handles).

<div class="ref-item" id="std-rt-hot_slot_peek_ptr"><a class="ref-name" href="#std-rt-hot_slot_peek_ptr">std.rt.hot_slot_peek_ptr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot/rt.blood#L701" target="_blank" rel="noopener" title="std.rt.hot_slot_peek_ptr on GitHub">std/hot/rt.blood ↗</a></div>

```blood sig
pub fn std.rt.hot_slot_peek_ptr(raw: u64) -> u64
```

<div class="ref-item" id="std-rt-hot_slot_peek_state"><a class="ref-name" href="#std-rt-hot_slot_peek_state">std.rt.hot_slot_peek_state</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot/rt.blood#L719" target="_blank" rel="noopener" title="std.rt.hot_slot_peek_state on GitHub">std/hot/rt.blood ↗</a></div>

```blood sig
pub fn std.rt.hot_slot_peek_state(raw: u64) -> u64
```

<div class="ref-item" id="std-rt-hot_slot_publish"><a class="ref-name" href="#std-rt-hot_slot_publish">std.rt.hot_slot_publish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot/rt.blood#L253" target="_blank" rel="noopener" title="std.rt.hot_slot_publish on GitHub">std/hot/rt.blood ↗</a></div>

```blood sig
pub fn std.rt.hot_slot_publish(slot: u64, gen: u64, ptr: u64, size: u64, align: u64, box_tag: (u64, u64), shared: bool) -> u64
```

Writes the slot's metadata and publishes `(gen << HOT_GEN_SHIFT) | slot` in `IDLE`, answering
that handle. `0` is only reachable for a slot outside the published table, which a bound
`hot_slot_reserve` never returns — the base lands in `ROOT_HOT_TBL_BASE` once and is never
reset — so every published handle names a live slot by construction.

<div class="ref-item" id="std-rt-hot_slot_release"><a class="ref-name" href="#std-rt-hot_slot_release">std.rt.hot_slot_release</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot/rt.blood#L679" target="_blank" rel="noopener" title="std.rt.hot_slot_release on GitHub">std/hot/rt.blood ↗</a></div>

```blood sig
pub fn std.rt.hot_slot_release(raw: u64)
```

Clears the slot's metadata, publishes it `FREE` at `hot_gen_next`, and recycles it onto the
free list — or, when that next generation is the retired sentinel, leaves it off the list so the
table never hands it out again.

<div class="ref-item" id="std-rt-hot_slot_reserve"><a class="ref-name" href="#std-rt-hot_slot_reserve">std.rt.hot_slot_reserve</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot/rt.blood#L234" target="_blank" rel="noopener" title="std.rt.hot_slot_reserve on GitHub">std/hot/rt.blood ↗</a></div>

```blood sig
pub fn std.rt.hot_slot_reserve() -> (u64, u64)
```

<div class="ref-item" id="std-rt-hot_slot_unclaim_and_unlink"><a class="ref-name" href="#std-rt-hot_slot_unclaim_and_unlink">std.rt.hot_slot_unclaim_and_unlink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot/rt.blood#L634" target="_blank" rel="noopener" title="std.rt.hot_slot_unclaim_and_unlink on GitHub">std/hot/rt.blood ↗</a></div>

```blood sig
pub fn std.rt.hot_slot_unclaim_and_unlink(entry: u64, gen: u64, tok: u64)
```

Restores [`std.hot.TLS_HELD_HOT_LEASE`](std-hot.html#std-hot-TLS_HELD_HOT_LEASE) to `tok` (when `tok != std.hot.HOT_LEASE_UNWIND_SKIP`)
immediately before publishing `IDLE` for `(entry, gen)` with `Release` ordering.

Unlinking before publishing `IDLE` ensures a trap after another thread re-claims the same
`(entry, gen)` cannot see a stale node and clobber its `BUSY` lease to `TAKEN`. Matched by
`SymbolHash` in `compiler.unit_name_is_step_uncounted` and kept `@cold` (`cold noinline`, never
mirrored as a leaf), calling only direct `@intrinsic`s (`rt_tls_addr` and `rt_store_u64`)
under `@overflow(wrap)` so no out-of-line `StepCount.Shared` check, heap/copy check, or trap
can intervene between the TLS restore and the `IDLE` store.

<div class="ref-item" id="std-rt-hot_slot_unclaim_leased"><a class="ref-name" href="#std-rt-hot_slot_unclaim_leased">std.rt.hot_slot_unclaim_leased</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot/rt.blood#L571" target="_blank" rel="noopener" title="std.rt.hot_slot_unclaim_leased on GitHub">std/hot/rt.blood ↗</a></div>

```blood sig
pub fn std.rt.hot_slot_unclaim_leased(entry: u64, gen: u64)
```

Only for a linear lease: this generation is still exclusively `BUSY`, `entry` is the
immutable slot address, and `gen` is the verified 48-bit generation carried from claim.


## Constants

<div class="ref-item" id="std-hot-HOT_LEASE_NODE_BYTES"><a class="ref-name" href="#std-hot-HOT_LEASE_NODE_BYTES">std.hot.HOT_LEASE_NODE_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L78" target="_blank" rel="noopener" title="std.hot.HOT_LEASE_NODE_BYTES on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub const std.hot.HOT_LEASE_NODE_BYTES: u64
```

Byte size of `HotLeaseUnwindNode`, the `[5 x i64]` its stack slot is.

<div class="ref-item" id="std-hot-HOT_LEASE_NODE_DEPTH"><a class="ref-name" href="#std-hot-HOT_LEASE_NODE_DEPTH">std.hot.HOT_LEASE_NODE_DEPTH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L76" target="_blank" rel="noopener" title="std.hot.HOT_LEASE_NODE_DEPTH on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub const std.hot.HOT_LEASE_NODE_DEPTH: u64
```

<div class="ref-item" id="std-hot-HOT_LEASE_NODE_ENTRY"><a class="ref-name" href="#std-hot-HOT_LEASE_NODE_ENTRY">std.hot.HOT_LEASE_NODE_ENTRY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L73" target="_blank" rel="noopener" title="std.hot.HOT_LEASE_NODE_ENTRY on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub const std.hot.HOT_LEASE_NODE_ENTRY: u64
```

<div class="ref-item" id="std-hot-HOT_LEASE_NODE_EXPECTED"><a class="ref-name" href="#std-hot-HOT_LEASE_NODE_EXPECTED">std.hot.HOT_LEASE_NODE_EXPECTED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L74" target="_blank" rel="noopener" title="std.hot.HOT_LEASE_NODE_EXPECTED on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub const std.hot.HOT_LEASE_NODE_EXPECTED: u64
```

<div class="ref-item" id="std-hot-HOT_LEASE_NODE_PREV"><a class="ref-name" href="#std-hot-HOT_LEASE_NODE_PREV">std.hot.HOT_LEASE_NODE_PREV</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L72" target="_blank" rel="noopener" title="std.hot.HOT_LEASE_NODE_PREV on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub const std.hot.HOT_LEASE_NODE_PREV: u64
```

The trap-unwind protocol `std.hot` and `compiler/llvm/llvm_crash_unwind.blood`
(`write_hot_unwind`) share, stated once: `TLS_HELD_HOT_LEASE`, `TLS_HOT_LEASE_UNWIND_ABI`,
and `HOT_LEASE_UNWIND_ABI` above, the five words of `HotLeaseUnwindNode`, and the slot
owner offset (`HOT_SLOT_OWNER_OFF`).

<div class="ref-item" id="std-hot-HOT_LEASE_NODE_TAKEN"><a class="ref-name" href="#std-hot-HOT_LEASE_NODE_TAKEN">std.hot.HOT_LEASE_NODE_TAKEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L75" target="_blank" rel="noopener" title="std.hot.HOT_LEASE_NODE_TAKEN on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub const std.hot.HOT_LEASE_NODE_TAKEN: u64
```

<div class="ref-item" id="std-hot-HOT_LEASE_UNWIND_ABI"><a class="ref-name" href="#std-hot-HOT_LEASE_UNWIND_ABI">std.hot.HOT_LEASE_UNWIND_ABI</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L66" target="_blank" rel="noopener" title="std.hot.HOT_LEASE_UNWIND_ABI on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub const std.hot.HOT_LEASE_UNWIND_ABI: u64
```

Protocol version stored in `TLS_HOT_LEASE_UNWIND_ABI` by a runtime whose
`@__blood_export_unwind` runs `@__blood_hot_unwind`.

<div class="ref-item" id="std-hot-HOT_LEASE_UNWIND_SKIP"><a class="ref-name" href="#std-hot-HOT_LEASE_UNWIND_SKIP">std.hot.HOT_LEASE_UNWIND_SKIP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L83" target="_blank" rel="noopener" title="std.hot.HOT_LEASE_UNWIND_SKIP on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub const std.hot.HOT_LEASE_UNWIND_SKIP: u64
```

Sentinel token returned when no `@export` frame is active (`TLS_EXPORT_DEPTH == 0`) or under
the VM: never equals an 8-byte-aligned stack node address.

<div class="ref-item" id="std-hot-HOT_SLOT_OWNER_OFF"><a class="ref-name" href="#std-hot-HOT_SLOT_OWNER_OFF">std.hot.HOT_SLOT_OWNER_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L80" target="_blank" rel="noopener" title="std.hot.HOT_SLOT_OWNER_OFF on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub const std.hot.HOT_SLOT_OWNER_OFF: u64
```

Byte offset of `owner_tid` inside a 64-byte hot slot (`entry + 40`).

<div class="ref-item" id="std-hot-TLS_HELD_HOT_LEASE"><a class="ref-name" href="#std-hot-TLS_HELD_HOT_LEASE">std.hot.TLS_HELD_HOT_LEASE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L55" target="_blank" rel="noopener" title="std.hot.TLS_HELD_HOT_LEASE on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub const std.hot.TLS_HELD_HOT_LEASE: u64
```

`std.rt.RtTls` word 33 (byte 264): this thread's head of scoped hot-box borrows
(`HotLeaseUnwindNode`s, innermost first) currently holding a `BUSY` lease inside an
`@export` frame. `@__blood_export_unwind` walks it before `_longjmp` and transitions every
matching lease of the unwinding frame from `BUSY` to `TAKEN` (stamping this thread's
`current_tid` as owner, matching `hot_slot_mark_taken`) so a trap in a callback never leaves
a slot permanently `BUSY`.

<div class="ref-item" id="std-hot-TLS_HOT_LEASE_UNWIND_ABI"><a class="ref-name" href="#std-hot-TLS_HOT_LEASE_UNWIND_ABI">std.hot.TLS_HOT_LEASE_UNWIND_ABI</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood#L62" target="_blank" rel="noopener" title="std.hot.TLS_HOT_LEASE_UNWIND_ABI on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub const std.hot.TLS_HOT_LEASE_UNWIND_ABI: u64
```

`std.rt.RtTls` word 34 (byte 272): hot-lease trap-unwind ABI version stamped by
`@__blood_export_enter` (`ExportFrameMode.Host` and `Embedded`) before raising
`TLS_EXPORT_DEPTH`. Remains `0` under a mismatched runtime whose `@__blood_export_unwind`
ignores `TLS_HELD_HOT_LEASE`; tracked scoped-borrow claims refuse to flip a slot `BUSY` or
read/write `TLS_HELD_HOT_LEASE` unless this word equals `HOT_LEASE_UNWIND_ABI`.

<div class="ref-item" id="std-rt-HOT_CLAIM_BUSY"><a class="ref-name" href="#std-rt-HOT_CLAIM_BUSY">std.rt.HOT_CLAIM_BUSY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot/rt.blood#L38" target="_blank" rel="noopener" title="std.rt.HOT_CLAIM_BUSY on GitHub">std/hot/rt.blood ↗</a></div>

```blood sig
pub const std.rt.HOT_CLAIM_BUSY: u64
```

[`hot_slot_claim_status`] answer: the handle is live and of this exact type, but its value is
checked out right now — by this thread, or by any thread for a shared `Portable` handle.

<div class="ref-item" id="std-rt-HOT_CLAIM_INVALID"><a class="ref-name" href="#std-rt-HOT_CLAIM_INVALID">std.rt.HOT_CLAIM_INVALID</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot/rt.blood#L35" target="_blank" rel="noopener" title="std.rt.HOT_CLAIM_INVALID on GitHub">std/hot/rt.blood ↗</a></div>

```blood sig
pub const std.rt.HOT_CLAIM_INVALID: u64
```

[`hot_slot_claim_status`] answer: the handle is not a live, matching, reachable slot. Far below
every aligned cell address, which the slot header puts at `>= 32`.

<div class="ref-item" id="std-rt-HOT_SLOT_DEAD_MAGIC"><a class="ref-name" href="#std-rt-HOT_SLOT_DEAD_MAGIC">std.rt.HOT_SLOT_DEAD_MAGIC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot/rt.blood#L43" target="_blank" rel="noopener" title="std.rt.HOT_SLOT_DEAD_MAGIC on GitHub">std/hot/rt.blood ↗</a></div>

```blood sig
pub const std.rt.HOT_SLOT_DEAD_MAGIC: u64
```

Marks a cell that is being freed (`HotCellHeader`), and a slot whose box is gone.

<div class="ref-item" id="std-rt-HOT_SLOT_LIVE_MAGIC"><a class="ref-name" href="#std-rt-HOT_SLOT_LIVE_MAGIC">std.rt.HOT_SLOT_LIVE_MAGIC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/hot/rt.blood#L40" target="_blank" rel="noopener" title="std.rt.HOT_SLOT_LIVE_MAGIC on GitHub">std/hot/rt.blood ↗</a></div>

```blood sig
pub const std.rt.HOT_SLOT_LIVE_MAGIC: u64
```

Marks a live cell (`HotCellHeader`), and the slot of a box that belongs to one thread.


## Trait implementations

<p class="ref-impls"><code id="std-hot-Eq_for_FnToken">impl&lt;F> std.Eq for std.hot.FnToken&lt;F></code> <code id="std-hot-Hash_for_FnToken">impl&lt;F> std.Hash for std.hot.FnToken&lt;F></code> <code id="std-hot-Show_for_FnToken">impl&lt;F> std.Show for std.hot.FnToken&lt;F></code> <code id="std-rt-Eq_for_HotCellHeader">std.Eq for std.rt.HotCellHeader</code></p>


## Files

| File | Items |
|---|---|
| [std/hot.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/hot.blood) | 43 |
| [std/hot/rt.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/hot/rt.blood) | 27 |

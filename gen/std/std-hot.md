---
title: std/hot
description: Hot reloading of code into a running host.
---

`std/hot` has 43 public items in blood 0.0.28. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="std-hot-BoxKey"><a class="ref-name" href="#std-hot-BoxKey">std.hot.BoxKey</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L335" target="_blank" rel="noopener" title="std.hot.BoxKey on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub struct std.hot.BoxKey<T>
```

A typed box tag. Define a const per payload so repeated claims do not
recompute BLAKE3. Only `box_key` can construct a key for T.

<div class="ref-item" id="std-hot-BoxLease"><a class="ref-name" href="#std-hot-BoxLease">std.hot.BoxLease</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L385" target="_blank" rel="noopener" title="std.hot.BoxLease on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub linear struct std.hot.BoxLease<T>
```

Exclusive ownership of a checked-out cell. The ticket stays on this thread and
must be consumed exactly once, together with a replacement or by retiring it.
Unlike a raw take/put pair, the slot stays BUSY: no raw put (even by the
taker) can publish a second value or invalidate the checked cell address.

<div class="ref-item" id="std-hot-BoxTicket"><a class="ref-name" href="#std-hot-BoxTicket">std.hot.BoxTicket</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L374" target="_blank" rel="noopener" title="std.hot.BoxTicket on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub linear struct std.hot.BoxTicket<T>
```

Exclusive claim of a populated slot before moving its payload out. Consumed
solely by `box_open`, keeping `BoxClaim` free of payload drop glue.

<div class="ref-item" id="std-hot-FnToken"><a class="ref-name" href="#std-hot-FnToken">std.hot.FnToken</a><a class="ref-of" href="#of-std-hot-FnToken">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L698" target="_blank" rel="noopener" title="std.hot.FnToken on GitHub">std/hot.blood ↗</a></div>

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

<div class="ref-item" id="std-hot-FnToken-hex" data-of="std.hot.FnToken"><a class="ref-name" href="#std-hot-FnToken-hex">std.hot.FnToken.hex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L714" target="_blank" rel="noopener" title="std.hot.FnToken.hex on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.FnToken.hex<F>(t: FnToken<F>) -> str
```

The token's 64 lowercase hex digits: BLAKE3's digest of its qualified path, which is also what a
missing-handler diagnostic prints.

<div class="ref-item" id="std-hot-FnToken-of" data-of="std.hot.FnToken"><a class="ref-name" href="#std-hot-FnToken-of">std.hot.FnToken.of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L702" target="_blank" rel="noopener" title="std.hot.FnToken.of on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.FnToken.of<F>(qualified: str) -> FnToken<F>
```

Name `qualified` the way every generation of an image names it: BLAKE3 of the path, its 32 digest
bytes as four little-endian words. Naming allocates nothing and reads no address.

</div>


## Enums

<div class="ref-item" id="std-hot-BoxClaim"><a class="ref-name" href="#std-hot-BoxClaim">std.hot.BoxClaim</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L307" target="_blank" rel="noopener" title="std.hot.BoxClaim on GitHub">std/hot.blood ↗</a></div>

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

<div class="ref-item" id="std-hot-box_drop"><a class="ref-name" href="#std-hot-box_drop">std.hot.box_drop</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L674" target="_blank" rel="noopener" title="std.hot.box_drop on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.box_drop<T: std.Storable>(raw: u64)
```

Destroy the boxed value, poison and free its backing cell, and invalidate the handle by
advancing the slot generation. Drop while taken, on the wrong thread, or with the wrong type
traps; subsequent reuse of `raw` traps deterministically even after the slot is recycled or
retired.

<div class="ref-item" id="std-hot-box_into_inner"><a class="ref-name" href="#std-hot-box_into_inner">std.hot.box_into_inner</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L648" target="_blank" rel="noopener" title="std.hot.box_into_inner on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.box_into_inner<T: std.Storable + ?Discard>(raw: u64) -> T
```

Atomically remove `T`, poison and free the backing cell, bump the slot's generation, recycle
the slot (or retire it once its 20-bit generation is spent), and return `T` directly (eliminating dummy replacement values before `box_drop`).
Invalid, stale, wrong-type, wrong-thread, corrupted, and currently-taken handles trap.

<div class="ref-item" id="std-hot-box_key"><a class="ref-name" href="#std-hot-box_key">std.hot.box_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L345" target="_blank" rel="noopener" title="std.hot.box_key on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.box_key<T: std.Storable + ?Discard>() -> BoxKey<T>
```

<div class="ref-item" id="std-hot-box_new"><a class="ref-name" href="#std-hot-box_new">std.hot.box_new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L183" target="_blank" rel="noopener" title="std.hot.box_new on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.box_new<T: std.Storable>(move value: T) -> u64
```

Transfer ownership into the host's shared heap and return a generation-tagged handle.
The returned handle has one owner on the creating thread; copying its integer does not
share ownership. Keep originating images loaded while the value can reference their
constants or code. No thread crossing is permitted (use [`box_new_shared`] for `Portable`
cross-thread C-ABI handles).

<div class="ref-item" id="std-hot-box_new_shared"><a class="ref-name" href="#std-hot-box_new_shared">std.hot.box_new_shared</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L207" target="_blank" rel="noopener" title="std.hot.box_new_shared on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.box_new_shared<T: std.Portable + std.Storable>(move value: T) -> u64
```

Transfer ownership of a `Portable` value into a generation-tagged handle that any thread may
claim exclusively one at a time. Atomic `IDLE -> BUSY -> TAKEN` transitions with `Release` /
`Acquire` synchronization guarantee strict mutual exclusion and happens-before across threads:
concurrent borrows never race, and [`try_with_box`] / [`try_with_box_mut`] return `Option.None`
cleanly if another thread currently holds the handle.

<div class="ref-item" id="std-hot-box_open"><a class="ref-name" href="#std-hot-box_open">std.hot.box_open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L408" target="_blank" rel="noopener" title="std.hot.box_open on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.box_open<T: std.Storable + ?Discard>(move ticket: BoxTicket<T>) -> (BoxLease<T>, T)
```

Move `T` out of a claimed `BoxTicket` and return the active `BoxLease`.

<div class="ref-item" id="std-hot-box_put"><a class="ref-name" href="#std-hot-box_put">std.hot.box_put</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L257" target="_blank" rel="noopener" title="std.hot.box_put on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.box_put<T: std.Storable + ?Discard>(raw: u64, move value: T)
```

Restore the taken value, then mark the box idle. Invalid, stale, wrong-type, wrong-thread,
corrupted, and put-without-take handles trap.

<div class="ref-item" id="std-hot-box_restore"><a class="ref-name" href="#std-hot-box_restore">std.hot.box_restore</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L431" target="_blank" rel="noopener" title="std.hot.box_restore on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.box_restore<T: std.Storable + ?Discard>(move lease: BoxLease<T>, move value: T)
```

The IDLE owner word never changed. Publish only after restoring the payload.

<div class="ref-item" id="std-hot-box_retire"><a class="ref-name" href="#std-hot-box_retire">std.hot.box_retire</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L439" target="_blank" rel="noopener" title="std.hot.box_retire on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.box_retire<T: std.Storable + ?Discard>(move lease: BoxLease<T>)
```

Retire the empty cell directly, without ever publishing a tombstone.

<div class="ref-item" id="std-hot-box_retire_wipe"><a class="ref-name" href="#std-hot-box_retire_wipe">std.hot.box_retire_wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L449" target="_blank" rel="noopener" title="std.hot.box_retire_wipe on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.box_retire_wipe<T: std.Storable + ?Discard>(move lease: BoxLease<T>)
```

`box_retire` for a payload that holds secrets: volatile-zeroes the cell's `size_of<T>()`
payload bytes before freeing it. `box_open` only loads `T` out, so the cell still holds a
bitwise copy of every key the moved-out value later wipes in its own place.

<div class="ref-item" id="std-hot-box_take"><a class="ref-name" href="#std-hot-box_take">std.hot.box_take</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L243" target="_blank" rel="noopener" title="std.hot.box_take on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.box_take<T: std.Storable + ?Discard>(raw: u64) -> T
```

Move the value out without copying. Pair immediately with `defer box_put(raw, move value)`,
or prefer [`with_box`] / [`with_box_mut`] / [`try_with_box`] / [`try_with_box_mut`] for
scoped access. Invalid, stale, wrong-type, wrong-thread, corrupted, and already-taken handles trap.

<div class="ref-item" id="std-hot-try_box_claim"><a class="ref-name" href="#std-hot-try_box_claim">std.hot.try_box_claim</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L320" target="_blank" rel="noopener" title="std.hot.try_box_claim on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.try_box_claim<T: std.Storable + ?Discard>(raw: u64) -> BoxClaim<T>
```

The non-trapping claim that says *why* it refused instead of folding every answer into
`Option.None`: `Claimed` leases the value and leaves the handle `TAKEN` for this thread, `Busy`
reports a live handle of this exact type whose value is checked out right now (by this thread, or
by another one for a shared `Portable` handle), and `Invalid` reports a zero, stale, wrong-type,
corrupted, or foreign thread-pinned handle. Only `Claimed` loads the value, so a `Busy` or
`Invalid` answer leaves the owner's slot and cell exactly as it found them.

<div class="ref-item" id="std-hot-try_box_drop"><a class="ref-name" href="#std-hot-try_box_drop">std.hot.try_box_drop</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L681" target="_blank" rel="noopener" title="std.hot.try_box_drop on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.try_box_drop<T: std.Storable>(raw: u64) -> bool
```

Non-trapping counterpart to [`box_drop`]: destroys the boxed value and returns `true` when
`raw` is a live, idle, type-matching handle owned by this thread (or a shared `Portable` handle),
or returns `false` cleanly without trapping otherwise.

<div class="ref-item" id="std-hot-try_box_into_inner"><a class="ref-name" href="#std-hot-try_box_into_inner">std.hot.try_box_into_inner</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L661" target="_blank" rel="noopener" title="std.hot.try_box_into_inner on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.try_box_into_inner<T: std.Storable + ?Discard>(raw: u64) -> Option<T>
```

Non-trapping counterpart to [`box_into_inner`]: returns `Option.None` instead of trapping when
`raw` is null, unmapped/invalid, stale, currently taken/dropped, owned by another thread,
corrupted, or holds a different type `T`.

<div class="ref-item" id="std-hot-try_box_lease"><a class="ref-name" href="#std-hot-try_box_lease">std.hot.try_box_lease</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L417" target="_blank" rel="noopener" title="std.hot.try_box_lease on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.try_box_lease<T: std.Storable + ?Discard>(raw: u64, key: BoxKey<T>) -> BoxClaim<(BoxLease<T>, T)>
```

Like `try_box_claim`, with a linear ticket instead of a TAKEN transition.
The validated cell remains exclusively held across calls requiring services.

<div class="ref-item" id="std-hot-try_box_new"><a class="ref-name" href="#std-hot-try_box_new">std.hot.try_box_new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L197" target="_blank" rel="noopener" title="std.hot.try_box_new on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.try_box_new<T: std.Storable + ?Discard>(move value: T) -> Result<u64, T>
```

Non-trapping [`box_new`]: `.Ok` carries the same thread-pinned, generation-tagged handle, and a
full slot table — or a refused cell allocation — answers `.Err` with the unconsumed value instead
of trapping, so a `linear` `T` reaches its owner again to be freed or moved elsewhere.

<div class="ref-item" id="std-hot-try_box_new_shared"><a class="ref-name" href="#std-hot-try_box_new_shared">std.hot.try_box_new_shared</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L222" target="_blank" rel="noopener" title="std.hot.try_box_new_shared on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.try_box_new_shared<T: std.Portable + std.Storable + ?Discard>(move value: T) -> Result<u64, T>
```

Non-trapping [`box_new_shared`]: `.Ok` carries the same cross-thread handle, and a full slot table
— or a refused cell allocation — answers `.Err` with the unconsumed value instead of trapping, so a
`linear` `Portable` `T` reaches its owner again rather than vanishing in a trap it cannot
recover from.

<div class="ref-item" id="std-hot-try_box_new_shared_with_key"><a class="ref-name" href="#std-hot-try_box_new_shared_with_key">std.hot.try_box_new_shared_with_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L232" target="_blank" rel="noopener" title="std.hot.try_box_new_shared_with_key on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.try_box_new_shared_with_key<T: std.Portable + std.Storable + ?Discard>(move value: T, key: BoxKey<T>) -> Result<u64, T>
```

Non-trapping `box_new_shared` for a caller holding a precomputed `BoxKey`: uses the key's
cached 128-bit box tag instead of recomputing BLAKE3 on every allocation, after checking the
key's nominal type id, structural ABI, and box-tag domain still match `T` in this image (as
`try_box_ticket` does). A stale key from a prior reload, a full slot table, or a refused cell
allocation answers `.Err` with the unconsumed value instead of trapping.

<div class="ref-item" id="std-hot-try_box_put"><a class="ref-name" href="#std-hot-try_box_put">std.hot.try_box_put</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L289" target="_blank" rel="noopener" title="std.hot.try_box_put on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.try_box_put<T: std.Storable + ?Discard>(raw: u64, move value: T) -> Option<T>
```

Non-trapping [`box_put`]: restores a value leased by [`try_box_take`] on the same handle and
answers `.None` once it stored it. A handle that is not TAKEN or no longer matches it answers
`.Some { value }`, handing the value back rather than silently dropping it: a lease that lost
its handle (a close that ran meanwhile) still owns whatever the value owns.

<div class="ref-item" id="std-hot-try_box_take"><a class="ref-name" href="#std-hot-try_box_take">std.hot.try_box_take</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L273" target="_blank" rel="noopener" title="std.hot.try_box_take on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.try_box_take<T: std.Storable + ?Discard>(raw: u64) -> Option<T>
```

Non-trapping [`box_take`]: leases the value out and leaves the handle TAKEN until
[`try_box_put`], answering `.None` instead of trapping for a null, unmapped/invalid, stale,
already-taken/dropped, wrong-thread, corrupted, or wrong-type handle. This is the take half of
a `--cdylib` entry point that must do capability work between the take and the put:
`try_with_box*` owns no capabilities of its own, so a closure it runs cannot reach a service.

<div class="ref-item" id="std-hot-try_box_ticket"><a class="ref-name" href="#std-hot-try_box_ticket">std.hot.try_box_ticket</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L395" target="_blank" rel="noopener" title="std.hot.try_box_ticket on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.try_box_ticket<T: std.Storable + ?Discard>(raw: u64, key: BoxKey<T>) -> BoxClaim<BoxTicket<T>>
```

Claim a slot into exclusive `BUSY` without moving `T` through `BoxClaim`.
Pair `.Claimed(ticket)` with `box_open` to extract `(BoxLease<T>, T)`.

<div class="ref-item" id="std-hot-try_with_box"><a class="ref-name" href="#std-hot-try_with_box">std.hot.try_with_box</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L594" target="_blank" rel="noopener" title="std.hot.try_with_box on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.try_with_box<T: std.Storable + ?Discard, R: ?Discard>(raw: u64, f: |T| -> R from { f }) -> Option<R>
```

Non-trapping read-only scoped borrow: like [`with_box`], but returns `Option.None` instead of
trapping when `raw` is null, unmapped/invalid, stale, already taken/dropped, owned by another
thread, corrupted, or holds a different type `T`.

<div class="ref-item" id="std-hot-try_with_box_mut"><a class="ref-name" href="#std-hot-try_with_box_mut">std.hot.try_with_box_mut</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L614" target="_blank" rel="noopener" title="std.hot.try_with_box_mut on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub fn std.hot.try_with_box_mut<T: std.Storable + ?Discard, R: ?Discard>(raw: u64, f: |mut T| -> R from { f }) -> Option<R>
```

Non-trapping mutable scoped borrow: like [`with_box_mut`], but returns `Option.None` instead of
trapping when `raw` is null, unmapped/invalid, stale, already taken/dropped, owned by another
thread, corrupted, or holds a different type `T`.

<div class="ref-item" id="std-hot-with_box"><a class="ref-name" href="#std-hot-with_box">std.hot.with_box</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L561" target="_blank" rel="noopener" title="std.hot.with_box on GitHub">std/hot.blood ↗</a></div>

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

<div class="ref-item" id="std-hot-with_box_mut"><a class="ref-name" href="#std-hot-with_box_mut">std.hot.with_box_mut</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L580" target="_blank" rel="noopener" title="std.hot.with_box_mut on GitHub">std/hot.blood ↗</a></div>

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


## Constants

<div class="ref-item" id="std-hot-HOT_LEASE_NODE_BYTES"><a class="ref-name" href="#std-hot-HOT_LEASE_NODE_BYTES">std.hot.HOT_LEASE_NODE_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L80" target="_blank" rel="noopener" title="std.hot.HOT_LEASE_NODE_BYTES on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub const std.hot.HOT_LEASE_NODE_BYTES: u64
```

Byte size of `HotLeaseUnwindNode`, the `[5 x i64]` its stack slot is.

<div class="ref-item" id="std-hot-HOT_LEASE_NODE_DEPTH"><a class="ref-name" href="#std-hot-HOT_LEASE_NODE_DEPTH">std.hot.HOT_LEASE_NODE_DEPTH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L78" target="_blank" rel="noopener" title="std.hot.HOT_LEASE_NODE_DEPTH on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub const std.hot.HOT_LEASE_NODE_DEPTH: u64
```

<div class="ref-item" id="std-hot-HOT_LEASE_NODE_ENTRY"><a class="ref-name" href="#std-hot-HOT_LEASE_NODE_ENTRY">std.hot.HOT_LEASE_NODE_ENTRY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L75" target="_blank" rel="noopener" title="std.hot.HOT_LEASE_NODE_ENTRY on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub const std.hot.HOT_LEASE_NODE_ENTRY: u64
```

<div class="ref-item" id="std-hot-HOT_LEASE_NODE_EXPECTED"><a class="ref-name" href="#std-hot-HOT_LEASE_NODE_EXPECTED">std.hot.HOT_LEASE_NODE_EXPECTED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L76" target="_blank" rel="noopener" title="std.hot.HOT_LEASE_NODE_EXPECTED on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub const std.hot.HOT_LEASE_NODE_EXPECTED: u64
```

<div class="ref-item" id="std-hot-HOT_LEASE_NODE_PREV"><a class="ref-name" href="#std-hot-HOT_LEASE_NODE_PREV">std.hot.HOT_LEASE_NODE_PREV</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L74" target="_blank" rel="noopener" title="std.hot.HOT_LEASE_NODE_PREV on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub const std.hot.HOT_LEASE_NODE_PREV: u64
```

The trap-unwind protocol `std.hot` and `compiler/llvm/llvm_crash_unwind.blood`
(`write_hot_unwind`) share, stated once: `TLS_HELD_HOT_LEASE`, `TLS_HOT_LEASE_UNWIND_ABI`,
and `HOT_LEASE_UNWIND_ABI` above, the five words of `HotLeaseUnwindNode`, and the slot
owner offset (`HOT_SLOT_OWNER_OFF`).

<div class="ref-item" id="std-hot-HOT_LEASE_NODE_TAKEN"><a class="ref-name" href="#std-hot-HOT_LEASE_NODE_TAKEN">std.hot.HOT_LEASE_NODE_TAKEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L77" target="_blank" rel="noopener" title="std.hot.HOT_LEASE_NODE_TAKEN on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub const std.hot.HOT_LEASE_NODE_TAKEN: u64
```

<div class="ref-item" id="std-hot-HOT_LEASE_UNWIND_ABI"><a class="ref-name" href="#std-hot-HOT_LEASE_UNWIND_ABI">std.hot.HOT_LEASE_UNWIND_ABI</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L68" target="_blank" rel="noopener" title="std.hot.HOT_LEASE_UNWIND_ABI on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub const std.hot.HOT_LEASE_UNWIND_ABI: u64
```

Protocol version stored in `TLS_HOT_LEASE_UNWIND_ABI` by a runtime whose
`@__blood_export_unwind` runs `@__blood_hot_unwind` (v2 stamps the non-recycling
`std.rt.TLS_HOT_TID` lifetime ID instead of the `@__blood_tls_tid` address).

<div class="ref-item" id="std-hot-HOT_LEASE_UNWIND_SKIP"><a class="ref-name" href="#std-hot-HOT_LEASE_UNWIND_SKIP">std.hot.HOT_LEASE_UNWIND_SKIP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L85" target="_blank" rel="noopener" title="std.hot.HOT_LEASE_UNWIND_SKIP on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub const std.hot.HOT_LEASE_UNWIND_SKIP: u64
```

Sentinel token returned when no `@export` frame is active (`TLS_EXPORT_DEPTH == 0`) or under
the VM: never equals an 8-byte-aligned stack node address.

<div class="ref-item" id="std-hot-HOT_SLOT_OWNER_OFF"><a class="ref-name" href="#std-hot-HOT_SLOT_OWNER_OFF">std.hot.HOT_SLOT_OWNER_OFF</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L82" target="_blank" rel="noopener" title="std.hot.HOT_SLOT_OWNER_OFF on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub const std.hot.HOT_SLOT_OWNER_OFF: u64
```

Byte offset of `owner_tid` inside a 64-byte hot slot (`entry + 40`).

<div class="ref-item" id="std-hot-TLS_HELD_HOT_LEASE"><a class="ref-name" href="#std-hot-TLS_HELD_HOT_LEASE">std.hot.TLS_HELD_HOT_LEASE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L56" target="_blank" rel="noopener" title="std.hot.TLS_HELD_HOT_LEASE on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub const std.hot.TLS_HELD_HOT_LEASE: u64
```

`std.rt.RtTls` word 33 (byte 264): this thread's head of scoped hot-box borrows
(`HotLeaseUnwindNode`s, innermost first) currently holding a `BUSY` lease inside an
`@export` frame. `@__blood_export_unwind` walks it before `_longjmp` and transitions every
matching lease of the unwinding frame from `BUSY` to `TAKEN` (stamping this thread's
`std.rt.TLS_HOT_TID` as owner, matching `hot_slot_mark_taken`) so a trap in a callback never
leaves a slot permanently `BUSY`.

<div class="ref-item" id="std-hot-TLS_HOT_LEASE_UNWIND_ABI"><a class="ref-name" href="#std-hot-TLS_HOT_LEASE_UNWIND_ABI">std.hot.TLS_HOT_LEASE_UNWIND_ABI</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood#L63" target="_blank" rel="noopener" title="std.hot.TLS_HOT_LEASE_UNWIND_ABI on GitHub">std/hot.blood ↗</a></div>

```blood sig
pub const std.hot.TLS_HOT_LEASE_UNWIND_ABI: u64
```

`std.rt.RtTls` word 34 (byte 272): hot-lease trap-unwind ABI version stamped by
`@__blood_export_enter` (`ExportFrameMode.Host` and `Embedded`) before raising
`TLS_EXPORT_DEPTH`. Remains `0` under a mismatched runtime whose `@__blood_export_unwind`
ignores `TLS_HELD_HOT_LEASE`; tracked scoped-borrow claims refuse to flip a slot `BUSY` or
read/write `TLS_HELD_HOT_LEASE` unless this word equals `HOT_LEASE_UNWIND_ABI`.


## Trait implementations

<p class="ref-impls"><code id="std-hot-Eq_for_FnToken">impl&lt;F> std.Eq for std.hot.FnToken&lt;F></code> <code id="std-hot-Hash_for_FnToken">impl&lt;F> std.Hash for std.hot.FnToken&lt;F></code> <code id="std-hot-Show_for_FnToken">impl&lt;F> std.Show for std.hot.FnToken&lt;F></code></p>


## Files

| File | Items |
|---|---|
| [std/hot.blood](https://github.com/anomalyco/blood/blob/v0.0.28/std/hot.blood) | 43 |

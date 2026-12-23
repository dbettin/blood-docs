---
title: std/hot
description: Hot reloading of code into a running host. 67 public items, generated from blood's own signatures and doc comments.
---

Generated with `blood map --sig --docs` from blood 0.0.19. Parameters borrow unless the signature says `mut` or `move`. Look one up offline with `blood show --docs NAME`.

| File | Items |
|---|---|
| [std/hot.blood](#std-hot-blood) | 43 |
| [std/hot/rt.blood](#std-hot-rt-blood) | 24 |

## std/hot.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-hot-BoxKey"><a class="ref-name" href="#std-hot-BoxKey">std.hot.BoxKey</a></div>

```blood sig
pub struct BoxKey<T>
```

A typed box tag.

<div class="ref-item" id="std-hot-BoxLease"><a class="ref-name" href="#std-hot-BoxLease">std.hot.BoxLease</a></div>

```blood sig
pub linear struct BoxLease<T>
```

Exclusive ownership of a checked-out cell.

<div class="ref-item" id="std-hot-BoxTicket"><a class="ref-name" href="#std-hot-BoxTicket">std.hot.BoxTicket</a></div>

```blood sig
pub linear struct BoxTicket<T>
```

Exclusive claim of a populated slot before moving its payload out.

<div class="ref-item" id="std-hot-FnToken"><a class="ref-name" href="#std-hot-FnToken">std.hot.FnToken</a></div>

```blood sig
pub struct FnToken<F>
```

The 256-bit name one hot-reloadable export answers to.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-hot-BoxClaim"><a class="ref-name" href="#std-hot-BoxClaim">std.hot.BoxClaim</a></div>

```blood sig
pub enum BoxClaim<T>
```

Result of [`try_box_claim`]: `Claimed` yields the owned value while the slot is marked `TAKEN` by this thread (pair with `box_put`/`try_box_put`), `Busy` means a valid handle of matching type is currently claimed by this or another thread, and `Invalid` means a zero, stale, mistyped, or foreign non-shared handle.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-hot-HOT_LEASE_NODE_BYTES"><a class="ref-name" href="#std-hot-HOT_LEASE_NODE_BYTES">std.hot.HOT_LEASE_NODE_BYTES</a></div>

```blood sig
pub const HOT_LEASE_NODE_BYTES: u64
```

Byte size of `HotLeaseUnwindNode`, the `[5 x i64]` its stack slot is.

<div class="ref-item" id="std-hot-HOT_LEASE_NODE_DEPTH"><a class="ref-name" href="#std-hot-HOT_LEASE_NODE_DEPTH">std.hot.HOT_LEASE_NODE_DEPTH</a></div>

```blood sig
pub const HOT_LEASE_NODE_DEPTH: u64
```

<div class="ref-item" id="std-hot-HOT_LEASE_NODE_ENTRY"><a class="ref-name" href="#std-hot-HOT_LEASE_NODE_ENTRY">std.hot.HOT_LEASE_NODE_ENTRY</a></div>

```blood sig
pub const HOT_LEASE_NODE_ENTRY: u64
```

<div class="ref-item" id="std-hot-HOT_LEASE_NODE_EXPECTED"><a class="ref-name" href="#std-hot-HOT_LEASE_NODE_EXPECTED">std.hot.HOT_LEASE_NODE_EXPECTED</a></div>

```blood sig
pub const HOT_LEASE_NODE_EXPECTED: u64
```

<div class="ref-item" id="std-hot-HOT_LEASE_NODE_PREV"><a class="ref-name" href="#std-hot-HOT_LEASE_NODE_PREV">std.hot.HOT_LEASE_NODE_PREV</a></div>

```blood sig
pub const HOT_LEASE_NODE_PREV: u64
```

The trap-unwind protocol `std.hot` and `compiler/llvm/llvm_crash_unwind.blood` (`write_hot_unwind`) share, stated once: `TLS_HELD_HOT_LEASE`, `TLS_HOT_LEASE_UNWIND_ABI`, and `HOT_LEASE_UNWIND_ABI` above, the five words of `HotLeaseUnwindNode`, and the slot owner offset (`HOT_SLOT_OWNER_OFF`).

<div class="ref-item" id="std-hot-HOT_LEASE_NODE_TAKEN"><a class="ref-name" href="#std-hot-HOT_LEASE_NODE_TAKEN">std.hot.HOT_LEASE_NODE_TAKEN</a></div>

```blood sig
pub const HOT_LEASE_NODE_TAKEN: u64
```

<div class="ref-item" id="std-hot-HOT_LEASE_UNWIND_ABI"><a class="ref-name" href="#std-hot-HOT_LEASE_UNWIND_ABI">std.hot.HOT_LEASE_UNWIND_ABI</a></div>

```blood sig
pub const HOT_LEASE_UNWIND_ABI: u64
```

Protocol version stored in `TLS_HOT_LEASE_UNWIND_ABI` by a runtime whose `@__blood_export_unwind` runs `@__blood_hot_unwind`.

<div class="ref-item" id="std-hot-HOT_LEASE_UNWIND_SKIP"><a class="ref-name" href="#std-hot-HOT_LEASE_UNWIND_SKIP">std.hot.HOT_LEASE_UNWIND_SKIP</a></div>

```blood sig
pub const HOT_LEASE_UNWIND_SKIP: u64
```

Sentinel token returned when no `@export` frame is active (`TLS_EXPORT_DEPTH == 0`) or under the VM: never equals an 8-byte-aligned stack node address.

<div class="ref-item" id="std-hot-HOT_SLOT_OWNER_OFF"><a class="ref-name" href="#std-hot-HOT_SLOT_OWNER_OFF">std.hot.HOT_SLOT_OWNER_OFF</a></div>

```blood sig
pub const HOT_SLOT_OWNER_OFF: u64
```

Byte offset of `owner_tid` inside a 64-byte hot slot (`entry + 40`).

<div class="ref-item" id="std-hot-TLS_HELD_HOT_LEASE"><a class="ref-name" href="#std-hot-TLS_HELD_HOT_LEASE">std.hot.TLS_HELD_HOT_LEASE</a></div>

```blood sig
pub const TLS_HELD_HOT_LEASE: u64
```

`std.rt.RtTls` word 33 (byte 264, in the widened 512-byte region; requires `std.rt.TLS_FLAG_EXT_512`): this thread's head of scoped hot-box borrows (`HotLeaseUnwindNode`s, innermost first) currently holding a `BUSY` lease inside an `@export` frame.

<div class="ref-item" id="std-hot-TLS_HOT_LEASE_UNWIND_ABI"><a class="ref-name" href="#std-hot-TLS_HOT_LEASE_UNWIND_ABI">std.hot.TLS_HOT_LEASE_UNWIND_ABI</a></div>

```blood sig
pub const TLS_HOT_LEASE_UNWIND_ABI: u64
```

`std.rt.RtTls` word 34 (byte 272, in the widened 512-byte region; requires `std.rt.TLS_FLAG_EXT_512`): hot-lease trap-unwind ABI version stamped by `@__blood_export_enter` (`ExportFrameMode.Host` and `Embedded`) when `std.rt.TLS_FLAG_EXT_512` is set on word 0, before raising `TLS_EXPORT_DEPTH`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-hot-box_drop"><a class="ref-name" href="#std-hot-box_drop">std.hot.box_drop</a></div>

```blood sig
pub fn box_drop<T: std.Storable>(raw: u64)
```

Destroy the boxed value, poison and free its backing cell, and invalidate the handle by advancing the slot generation.

<div class="ref-item" id="std-hot-box_into_inner"><a class="ref-name" href="#std-hot-box_into_inner">std.hot.box_into_inner</a></div>

```blood sig
pub fn box_into_inner<T: std.Storable + ?Discard>(raw: u64) -> T
```

Atomically remove `T`, poison and free the backing cell, bump the slot's generation, recycle the slot (or retire it once its 20-bit generation is spent), and return `T` directly (eliminating dummy replacement values before `box_drop`).

<div class="ref-item" id="std-hot-box_key"><a class="ref-name" href="#std-hot-box_key">std.hot.box_key</a></div>

```blood sig
pub fn box_key<T: std.Storable + ?Discard>() -> BoxKey<T>
```

<div class="ref-item" id="std-hot-box_new"><a class="ref-name" href="#std-hot-box_new">std.hot.box_new</a></div>

```blood sig
pub fn box_new<T: std.Storable>(move value: T) -> u64
```

Transfer ownership into the host's shared heap and return a generation-tagged handle.

<div class="ref-item" id="std-hot-box_new_shared"><a class="ref-name" href="#std-hot-box_new_shared">std.hot.box_new_shared</a></div>

```blood sig
pub fn box_new_shared<T: std.Portable + std.Storable>(move value: T) -> u64
```

Transfer ownership of a `Portable` value into a generation-tagged handle that any thread may claim exclusively one at a time.

<div class="ref-item" id="std-hot-box_open"><a class="ref-name" href="#std-hot-box_open">std.hot.box_open</a></div>

```blood sig
pub fn box_open<T: std.Storable + ?Discard>(move ticket: BoxTicket<T>) -> (BoxLease<T>, T)
```

Move `T` out of a claimed `BoxTicket` and return the active `BoxLease`.

<div class="ref-item" id="std-hot-box_put"><a class="ref-name" href="#std-hot-box_put">std.hot.box_put</a></div>

```blood sig
pub fn box_put<T: std.Storable + ?Discard>(raw: u64, move value: T)
```

Restore the taken value, then mark the box idle.

<div class="ref-item" id="std-hot-box_restore"><a class="ref-name" href="#std-hot-box_restore">std.hot.box_restore</a></div>

```blood sig
pub fn box_restore<T: std.Storable + ?Discard>(move lease: BoxLease<T>, move value: T)
```

The IDLE owner word never changed.

<div class="ref-item" id="std-hot-box_retire"><a class="ref-name" href="#std-hot-box_retire">std.hot.box_retire</a></div>

```blood sig
pub fn box_retire<T: std.Storable + ?Discard>(move lease: BoxLease<T>)
```

Retire the empty cell directly, without ever publishing a tombstone.

<div class="ref-item" id="std-hot-box_retire_wipe"><a class="ref-name" href="#std-hot-box_retire_wipe">std.hot.box_retire_wipe</a></div>

```blood sig
pub fn box_retire_wipe<T: std.Storable + ?Discard>(move lease: BoxLease<T>)
```

`box_retire` for a payload that holds secrets: volatile-zeroes the cell's `size_of<T>()` payload bytes before freeing it.

<div class="ref-item" id="std-hot-box_take"><a class="ref-name" href="#std-hot-box_take">std.hot.box_take</a></div>

```blood sig
pub fn box_take<T: std.Storable + ?Discard>(raw: u64) -> T
```

Move the value out without copying.

<div class="ref-item" id="std-hot-FnToken-hex"><a class="ref-name" href="#std-hot-FnToken-hex">std.hot.FnToken.hex</a></div>

```blood sig
pub fn FnToken.hex<F>(t: FnToken<F>) -> str
```

The token's 64 lowercase hex digits: BLAKE3's digest of its qualified path, which is also what a missing-handler diagnostic prints.

<div class="ref-item" id="std-hot-FnToken-of"><a class="ref-name" href="#std-hot-FnToken-of">std.hot.FnToken.of</a></div>

```blood sig
pub fn FnToken.of<F>(qualified: str) -> FnToken<F>
```

Name `qualified` the way every generation of an image names it: BLAKE3 of the path, its 32 digest bytes as four little-endian words.

<div class="ref-item" id="std-hot-try_box_claim"><a class="ref-name" href="#std-hot-try_box_claim">std.hot.try_box_claim</a></div>

```blood sig
pub fn try_box_claim<T: std.Storable + ?Discard>(raw: u64) -> BoxClaim<T>
```

The non-trapping claim that says *why* it refused instead of folding every answer into `Option.None`: `Claimed` leases the value and leaves the handle `TAKEN` for this thread, `Busy` reports a live handle of this exact type whose value is checked out right now (by this thread, or by another one for a shared `Portable` handle), and `Invalid` reports a zero, stale, wrong-type, corrupted, or foreign thread-pinned handle.

<div class="ref-item" id="std-hot-try_box_drop"><a class="ref-name" href="#std-hot-try_box_drop">std.hot.try_box_drop</a></div>

```blood sig
pub fn try_box_drop<T: std.Storable>(raw: u64) -> bool
```

Non-trapping counterpart to [`box_drop`]: destroys the boxed value and returns `true` when `raw` is a live, idle, type-matching handle owned by this thread (or a shared `Portable` handle), or returns `false` cleanly without trapping otherwise.

<div class="ref-item" id="std-hot-try_box_into_inner"><a class="ref-name" href="#std-hot-try_box_into_inner">std.hot.try_box_into_inner</a></div>

```blood sig
pub fn try_box_into_inner<T: std.Storable + ?Discard>(raw: u64) -> Option<T>
```

Non-trapping counterpart to [`box_into_inner`]: returns `Option.None` instead of trapping when `raw` is null, unmapped/invalid, stale, currently taken/dropped, owned by another thread, corrupted, or holds a different type `T`.

<div class="ref-item" id="std-hot-try_box_lease"><a class="ref-name" href="#std-hot-try_box_lease">std.hot.try_box_lease</a></div>

```blood sig
pub fn try_box_lease<T: std.Storable + ?Discard>(raw: u64, key: BoxKey<T>) -> BoxClaim<(BoxLease<T>, T)>
```

Like `try_box_claim`, with a linear ticket instead of a TAKEN transition.

<div class="ref-item" id="std-hot-try_box_new"><a class="ref-name" href="#std-hot-try_box_new">std.hot.try_box_new</a></div>

```blood sig
pub fn try_box_new<T: std.Storable + ?Discard>(move value: T) -> Result<u64, T>
```

Non-trapping [`box_new`]: `.Ok` carries the same thread-pinned, generation-tagged handle, and a full slot table — or a refused cell allocation — answers `.Err` with the unconsumed value instead of trapping, so a `linear` `T` reaches its owner again to be freed or moved elsewhere.

<div class="ref-item" id="std-hot-try_box_new_shared"><a class="ref-name" href="#std-hot-try_box_new_shared">std.hot.try_box_new_shared</a></div>

```blood sig
pub fn try_box_new_shared<T: std.Portable + std.Storable + ?Discard>(move value: T) -> Result<u64, T>
```

Non-trapping [`box_new_shared`]: `.Ok` carries the same cross-thread handle, and a full slot table — or a refused cell allocation — answers `.Err` with the unconsumed value instead of trapping, so a `linear` `Portable` `T` reaches its owner again rather than vanishing in a trap it cannot recover from.

<div class="ref-item" id="std-hot-try_box_new_shared_with_key"><a class="ref-name" href="#std-hot-try_box_new_shared_with_key">std.hot.try_box_new_shared_with_key</a></div>

```blood sig
pub fn try_box_new_shared_with_key<T: std.Portable + std.Storable + ?Discard>(move value: T, key: BoxKey<T>) -> Result<u64, T>
```

Non-trapping `box_new_shared` for a caller holding a precomputed `BoxKey`: uses the key's cached 128-bit box tag instead of recomputing BLAKE3 on every allocation, after checking the key's nominal type id and structural ABI still match `T` in this image (exactly as `try_box_ticket` does).

<div class="ref-item" id="std-hot-try_box_put"><a class="ref-name" href="#std-hot-try_box_put">std.hot.try_box_put</a></div>

```blood sig
pub fn try_box_put<T: std.Storable + ?Discard>(raw: u64, move value: T) -> Option<T>
```

Non-trapping [`box_put`]: restores a value leased by [`try_box_take`] on the same handle and answers `.None` once it stored it.

<div class="ref-item" id="std-hot-try_box_take"><a class="ref-name" href="#std-hot-try_box_take">std.hot.try_box_take</a></div>

```blood sig
pub fn try_box_take<T: std.Storable + ?Discard>(raw: u64) -> Option<T>
```

Non-trapping [`box_take`]: leases the value out and leaves the handle TAKEN until [`try_box_put`], answering `.None` instead of trapping for a null, unmapped/invalid, stale, already-taken/dropped, wrong-thread, corrupted, or wrong-type handle.

<div class="ref-item" id="std-hot-try_box_ticket"><a class="ref-name" href="#std-hot-try_box_ticket">std.hot.try_box_ticket</a></div>

```blood sig
pub fn try_box_ticket<T: std.Storable + ?Discard>(raw: u64, key: BoxKey<T>) -> BoxClaim<BoxTicket<T>>
```

Claim a slot into exclusive `BUSY` without moving `T` through `BoxClaim`.

<div class="ref-item" id="std-hot-try_with_box"><a class="ref-name" href="#std-hot-try_with_box">std.hot.try_with_box</a></div>

```blood sig
pub fn try_with_box<T: std.Storable + ?Discard, R: ?Discard>(raw: u64, f: |T| -> R from { f }) -> Option<R>
```

Non-trapping read-only scoped borrow: like [`with_box`], but returns `Option.None` instead of trapping when `raw` is null, unmapped/invalid, stale, already taken/dropped, owned by another thread, corrupted, or holds a different type `T`.

<div class="ref-item" id="std-hot-try_with_box_mut"><a class="ref-name" href="#std-hot-try_with_box_mut">std.hot.try_with_box_mut</a></div>

```blood sig
pub fn try_with_box_mut<T: std.Storable + ?Discard, R: ?Discard>(raw: u64, f: |mut T| -> R from { f }) -> Option<R>
```

Non-trapping mutable scoped borrow: like [`with_box_mut`], but returns `Option.None` instead of trapping when `raw` is null, unmapped/invalid, stale, already taken/dropped, owned by another thread, corrupted, or holds a different type `T`.

<div class="ref-item" id="std-hot-with_box"><a class="ref-name" href="#std-hot-with_box">std.hot.with_box</a></div>

```blood sig
pub fn with_box<T: std.Storable + ?Discard, R: ?Discard>(raw: u64, f: |T| -> R from { f }) -> R
```

Checked read-only scoped borrow: moves `T` out, lends an immutable view of `T` to `f`, and restores `T` on every exit (including early return or failure).

<div class="ref-item" id="std-hot-with_box_mut"><a class="ref-name" href="#std-hot-with_box_mut">std.hot.with_box_mut</a></div>

```blood sig
pub fn with_box_mut<T: std.Storable + ?Discard, R: ?Discard>(raw: u64, f: |mut T| -> R from { f }) -> R
```

Checked mutable scoped borrow: moves `T` out, hands `mut T` to `f`, and restores `T` on every exit (including early return or failure).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>impl&lt;F> std.Eq for FnToken&lt;F></code> <code>impl&lt;F> std.Hash for FnToken&lt;F></code> <code>impl&lt;F> std.Show for FnToken&lt;F></code></p>


## std/hot/rt.blood

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-rt-HOT_CLAIM_BUSY"><a class="ref-name" href="#std-rt-HOT_CLAIM_BUSY">std.rt.HOT_CLAIM_BUSY</a></div>

```blood sig
pub const HOT_CLAIM_BUSY: u64
```

[`hot_slot_claim_status`] answer: the handle is live and of this exact type, but its value is checked out right now — by this thread, or by any thread for a shared `Portable` handle.

<div class="ref-item" id="std-rt-HOT_CLAIM_INVALID"><a class="ref-name" href="#std-rt-HOT_CLAIM_INVALID">std.rt.HOT_CLAIM_INVALID</a></div>

```blood sig
pub const HOT_CLAIM_INVALID: u64
```

[`hot_slot_claim_status`] answer: the handle is not a live, matching, reachable slot.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-rt-hot_cell_wipe"><a class="ref-name" href="#std-rt-hot_cell_wipe">std.rt.hot_cell_wipe</a></div>

```blood sig
pub fn hot_cell_wipe(at: u64, len: u64)
```

Volatile-zeroes the `len` payload bytes of a retiring cell at `at`, so the allocator never gets back a block still holding a moved-out value's bytes.

<div class="ref-item" id="std-rt-hot_current_tid"><a class="ref-name" href="#std-rt-hot_current_tid">std.rt.hot_current_tid</a></div>

```blood sig
pub fn hot_current_tid() -> u64
```

<div class="ref-item" id="std-rt-hot_gen_next"><a class="ref-name" href="#std-rt-hot_gen_next">std.rt.hot_gen_next</a></div>

```blood sig
pub fn hot_gen_next(gen: u64) -> u64
```

The next generation of a released slot: only the 20-bit slot generation advances, so the image tag every handle of this table carries never changes.

<div class="ref-item" id="std-rt-hot_img_tag"><a class="ref-name" href="#std-rt-hot_img_tag">std.rt.hot_img_tag</a></div>

```blood sig
pub fn hot_img_tag(tbase: u64) -> u64
```

The 28-bit image tag of the table at `tbase`: SplitMix64 over the table's own address and the calling image's `RtRoot` address.

<div class="ref-item" id="std-rt-hot_raw_from_leased"><a class="ref-name" href="#std-rt-hot_raw_from_leased">std.rt.hot_raw_from_leased</a></div>

```blood sig
pub fn hot_raw_from_leased(entry: u64, gen: u64) -> u64
```

Reconstruct the `(gen << 16) | slot` handle of an active lease before retiring its cell.

<div class="ref-item" id="std-rt-hot_slot_busy_taken"><a class="ref-name" href="#std-rt-hot_slot_busy_taken">std.rt.hot_slot_busy_taken</a></div>

```blood sig
pub fn hot_slot_busy_taken(gen: u64) -> (u64, u64)
```

Returns `((gen << HOT_GEN_SHIFT) | HOT_STATE_BUSY, (gen << HOT_GEN_SHIFT) | HOT_STATE_TAKEN)` so `std.hot`'s unwind node states the tag-word encoding once.

<div class="ref-item" id="std-rt-hot_slot_claim"><a class="ref-name" href="#std-rt-hot_slot_claim">std.rt.hot_slot_claim</a></div>

```blood sig
pub fn hot_slot_claim(raw: u64, expected_state: u64, off: u64, size: u64, align: u64, box_tag: (u64, u64)) -> u64
```

Trapping claim: `Invalid` and `Busy` alike fold into `0`, so every caller keeps its trap or `Option.None` exactly as before while [`hot_slot_claim_status`] carries the three-way answer [`std.hot.try_box_claim`] reports.

<div class="ref-item" id="std-rt-hot_slot_claim_and_link"><a class="ref-name" href="#std-rt-hot_slot_claim_and_link">std.rt.hot_slot_claim_and_link</a></div>

```blood sig
pub fn hot_slot_claim_and_link(entry: u64, gen: u64, node_a: u64, depth: u64) -> (bool, u64)
```

Attempts the `IDLE -> BUSY` `AcqRel`/`Acquire` CAS for `(entry, gen)` and, on success when `depth != 0 && node_a != 0`, fills the 5-word caller-frame unwind node at `node_a` and links it onto [`std.hot.TLS_HELD_HOT_LEASE`](std-hot.html#std-hot-TLS_HELD_HOT_LEASE), returning `(true, prev_head)`.

<div class="ref-item" id="std-rt-hot_slot_claim_status"><a class="ref-name" href="#std-rt-hot_slot_claim_status">std.rt.hot_slot_claim_status</a></div>

```blood sig
pub fn hot_slot_claim_status(raw: u64, expected_state: u64, off: u64, size: u64, align: u64, box_tag: (u64, u64)) -> u64
```

The one claim core: validate `raw` from `expected_state` (`1=IDLE` or `2=TAKEN`), CAS it into `BUSY (3)`, and answer `HOT_CLAIM_INVALID`, `HOT_CLAIM_BUSY`, or the aligned cell pointer.

<div class="ref-item" id="std-rt-hot_slot_finish_put"><a class="ref-name" href="#std-rt-hot_slot_finish_put">std.rt.hot_slot_finish_put</a></div>

```blood sig
pub fn hot_slot_finish_put(raw: u64)
```

Publishes `IDLE` after `box_put`, resetting `owner_tid` back to `HOT_OWNER_ANY` for shared handles so another thread may claim it next with full `Release`/`Acquire` synchronization.

<div class="ref-item" id="std-rt-hot_slot_lease_idle"><a class="ref-name" href="#std-rt-hot_slot_lease_idle">std.rt.hot_slot_lease_idle</a></div>

```blood sig
pub fn hot_slot_lease_idle(raw: u64, off: u64, size: u64, align: u64, tag_lo: u64, tag_hi: u64) -> (u64, u64)
```

Inline uncontended `SHARED` `IDLE` fast path returning `(status_or_ptr, entry)`, with unwind tracking disabled (`depth == 0`).

<div class="ref-item" id="std-rt-hot_slot_lease_idle_scoped"><a class="ref-name" href="#std-rt-hot_slot_lease_idle_scoped">std.rt.hot_slot_lease_idle_scoped</a></div>

```blood sig
pub fn hot_slot_lease_idle_scoped(raw: u64, off: u64, size: u64, align: u64, tag_lo: u64, tag_hi: u64, node_a: u64, depth: u64) -> (u64, u64, u64)
```

Inline uncontended `SHARED` `IDLE` fast path returning `(status_or_ptr, entry, tok)`: 1 Acquire load of `entry`, branchless same-cache-line shape/tag validation (so wrong-type probers never flip `entry` to `BUSY`), 1 `AcqRel` CAS (or `hot_slot_claim_and_link` when `depth != 0`), and branchless cell-header check (rolling back via `hot_slot_unclaim_and_unlink` if `tok != HOT_LEASE_UNWIND_SKIP`).

<div class="ref-item" id="std-rt-hot_slot_lease_status"><a class="ref-name" href="#std-rt-hot_slot_lease_status">std.rt.hot_slot_lease_status</a></div>

```blood sig
pub fn hot_slot_lease_status(raw: u64, expected_state: u64, off: u64, size: u64, align: u64, tag_lo: u64, tag_hi: u64) -> (u64, u64)
```

<div class="ref-item" id="std-rt-hot_slot_leased_ok"><a class="ref-name" href="#std-rt-hot_slot_leased_ok">std.rt.hot_slot_leased_ok</a></div>

```blood sig
pub fn hot_slot_leased_ok(raw: u64, entry: u64, ptr: u64, gen: u64, off: u64, size: u64, align: u64, box_tag: (u64, u64)) -> bool
```

Re-verifies an active `BUSY` lease before a scoped borrow restores its payload and publishes `IDLE`: checks handle/table bounds, matching `entry` and `gen`, `BUSY` state, slot metadata, owner invariant (`HOT_OWNER_ANY` for shared, `hot_self_tid()` for thread-pinned), cached `ptr`, and the 32-byte cell header.

<div class="ref-item" id="std-rt-hot_slot_mark_taken"><a class="ref-name" href="#std-rt-hot_slot_mark_taken">std.rt.hot_slot_mark_taken</a></div>

```blood sig
pub fn hot_slot_mark_taken(raw: u64)
```

Stamps the claiming thread as the active taker and publishes `TAKEN`, so only this thread can call `box_put` while the value is checked out (including for shared `Portable` handles).

<div class="ref-item" id="std-rt-hot_slot_peek_ptr"><a class="ref-name" href="#std-rt-hot_slot_peek_ptr">std.rt.hot_slot_peek_ptr</a></div>

```blood sig
pub fn hot_slot_peek_ptr(raw: u64) -> u64
```

<div class="ref-item" id="std-rt-hot_slot_peek_state"><a class="ref-name" href="#std-rt-hot_slot_peek_state">std.rt.hot_slot_peek_state</a></div>

```blood sig
pub fn hot_slot_peek_state(raw: u64) -> u64
```

<div class="ref-item" id="std-rt-hot_slot_publish"><a class="ref-name" href="#std-rt-hot_slot_publish">std.rt.hot_slot_publish</a></div>

```blood sig
pub fn hot_slot_publish(slot: u64, gen: u64, ptr: u64, size: u64, align: u64, box_tag: (u64, u64), shared: bool) -> u64
```

Writes the slot's metadata and publishes `(gen << HOT_GEN_SHIFT) | slot` in `IDLE`, answering that handle.

<div class="ref-item" id="std-rt-hot_slot_release"><a class="ref-name" href="#std-rt-hot_slot_release">std.rt.hot_slot_release</a></div>

```blood sig
pub fn hot_slot_release(raw: u64)
```

Clears the slot's metadata, publishes it `FREE` at `hot_gen_next`, and recycles it onto the free list — or, when that next generation is the retired sentinel, leaves it off the list so the table never hands it out again.

<div class="ref-item" id="std-rt-hot_slot_reserve"><a class="ref-name" href="#std-rt-hot_slot_reserve">std.rt.hot_slot_reserve</a></div>

```blood sig
pub fn hot_slot_reserve() -> (u64, u64)
```

<div class="ref-item" id="std-rt-hot_slot_unclaim_and_unlink"><a class="ref-name" href="#std-rt-hot_slot_unclaim_and_unlink">std.rt.hot_slot_unclaim_and_unlink</a></div>

```blood sig
pub fn hot_slot_unclaim_and_unlink(entry: u64, gen: u64, tok: u64)
```

Restores [`std.hot.TLS_HELD_HOT_LEASE`](std-hot.html#std-hot-TLS_HELD_HOT_LEASE) to `tok` (when `tok != std.hot.HOT_LEASE_UNWIND_SKIP` and `TLS_FLAG_EXT_512` is set) immediately before publishing `IDLE` for `(entry, gen)` with `Release` ordering.

<div class="ref-item" id="std-rt-hot_slot_unclaim_leased"><a class="ref-name" href="#std-rt-hot_slot_unclaim_leased">std.rt.hot_slot_unclaim_leased</a></div>

```blood sig
pub fn hot_slot_unclaim_leased(entry: u64, gen: u64)
```

Only for a linear lease: this generation is still exclusively `BUSY`, `entry` is the immutable slot address, and `gen` is the verified 48-bit generation carried from claim.


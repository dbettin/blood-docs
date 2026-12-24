---
title: std/vec
description: Vec, VecDeque and vector algorithms. 108 public items, generated from blood's own signatures and doc comments.
---

Generated with `blood map` and `blood show` from blood 0.0.21. Parameters borrow unless the signature says `mut` or `move`. Look one up offline with `blood show --docs NAME`.

| File | Items |
|---|---|
| [std/vec.blood](#std-vec-blood) | 86 |
| [std/vec/deque.blood](#std-vec-deque-blood) | 14 |
| [std/vec/find.blood](#std-vec-find-blood) | 4 |
| [std/vec/ops.blood](#std-vec-ops-blood) | 4 |

## std/vec.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-Vec"><a class="ref-name" href="#std-Vec">std.Vec</a></div>

```blood sig
pub struct std.Vec<T> { items: buf<T> }
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-buf-clear"><a class="ref-name" href="#std-buf-clear">std.buf.clear</a></div>

```blood sig
pub fn std.buf.clear<T>(mut b: buf<T>)
```

Removes every item and keeps the block, as `truncate(0)` does, so a buffer cleared and
refilled each round allocates once (assign `b = std.buf.new<T>()` to release backing memory).

<div class="ref-item" id="std-buf-copy_from_slice"><a class="ref-name" href="#std-buf-copy_from_slice">std.buf.copy_from_slice</a></div>

```blood sig
pub fn std.buf.copy_from_slice<T: std.Copy>(mut b: buf<T>, at: u64, xs: [T], from: u64, count: u64) = @intrinsic("buf_copy_bytes")
```

Copies `count` items from `xs[from..]` to `b[at..]` in one move, for a `std.Copy` item: the
length grows to cover a write past it (a bulk append), it never writes past capacity, and
overlap is safe. An owning item (`str`, `Vec`) has no bulk move, so `<T: std.Clone>` code
copies it one item at a time.

<div class="ref-item" id="std-buf-copy_from_str"><a class="ref-name" href="#std-buf-copy_from_str">std.buf.copy_from_str</a></div>

```blood sig
pub fn std.buf.copy_from_str(mut b: buf<u8>, at: u64, s: str, from: u64, count: u64) = @intrinsic("buf_copy_bytes")
```

The same byte copy from UTF-8 string storage. Offsets count bytes, not characters.

<div class="ref-item" id="std-buf-copy_within"><a class="ref-name" href="#std-buf-copy_within">std.buf.copy_within</a></div>

```blood sig
pub fn std.buf.copy_within<T: std.Copy>(mut b: buf<T>, at: u64, from: u64, count: u64) = @intrinsic("buf_copy_bytes")
```

Moves `count` items from `b[from..]` to `b[at..]` in one move, including overlapping ranges,
and grows the length to cover a write past it, for a `std.Copy` item.

<div class="ref-item" id="std-buf-fill"><a class="ref-name" href="#std-buf-fill">std.buf.fill</a></div>

```blood sig
pub fn std.buf.fill<T: std.Clone>(mut b: buf<T>, x: T)
```

Sets every item to `x`, keeping `b`'s length: `seen_key.fill(0)` clears a reused table
without allocating. On a `Vec`, call `v.items.fill(x)`.

<div class="ref-item" id="std-buf-filled"><a class="ref-name" href="#std-buf-filled">std.buf.filled</a></div>

```blood sig
pub fn std.buf.filled<T>(n: u64, move x: T) -> buf<T> = @intrinsic("buf_filled")
```

`n` copies of `x` in one allocation, or an empty buffer when `n` is zero.

<div class="ref-item" id="std-buf-get"><a class="ref-name" href="#std-buf-get">std.buf.get</a></div>

```blood sig
pub fn std.buf.get<T>(b: buf<T>, i: u64) -> T = @intrinsic("buf_get")
```

Borrows item `i`; plain bits copy. An owning result needs an explicit `.clone()`.
Traps `bounds_check` past the end.

<div class="ref-item" id="std-buf-len"><a class="ref-name" href="#std-buf-len">std.buf.len</a></div>

```blood sig
pub fn std.buf.len<T: ?Discard>(b: buf<T>) -> u64 = @intrinsic("buf_len")
```

<div class="ref-item" id="std-buf-new"><a class="ref-name" href="#std-buf-new">std.buf.new</a></div>

```blood sig
pub fn std.buf.new<T: ?Discard>() -> buf<T> = @intrinsic("buf_new")
```

An empty buffer.

<div class="ref-item" id="std-buf-one"><a class="ref-name" href="#std-buf-one">std.buf.one</a></div>

```blood sig
pub fn std.buf.one<T: ?Discard>(move x: T) -> buf<T>
```

A buffer holding just `x`, one heap allocation: `std.buf.one(7)` is a one-item `buf<u64>`.
It takes `x` by `move`, since `filled(1, x)` would repeat a borrowed `x`.

<div class="ref-item" id="std-buf-pop"><a class="ref-name" href="#std-buf-pop">std.buf.pop</a></div>

```blood sig
pub fn std.buf.pop<T: ?Discard>(mut b: buf<T>) -> T = @intrinsic("buf_pop")
```

Removes and returns the last item. Traps `bounds_check` when `b` is empty.

<div class="ref-item" id="std-buf-push"><a class="ref-name" href="#std-buf-push">std.buf.push</a></div>

```blood sig
pub fn std.buf.push<T: ?Discard>(mut b: buf<T>, move x: T) = @intrinsic("buf_push")
```

<div class="ref-item" id="std-buf-push_le"><a class="ref-name" href="#std-buf-push_le">std.buf.push_le</a></div>

```blood sig
pub fn std.buf.push_le(mut b: buf<u8>, x: u64, width: u64) requires width <= 8
```

Appends the low `width` bytes of `x`, least significant first: one unaligned word store for
2, 4 or 8 bytes, a byte at a time for any other width.

<div class="ref-item" id="std-buf-push_str"><a class="ref-name" href="#std-buf-push_str">std.buf.push_str</a></div>

```blood sig
pub fn std.buf.push_str(mut b: buf<u8>, s: str)
```

Appends every byte of `s` with one copy, growing once for the whole string.

<div class="ref-item" id="std-buf-reserve"><a class="ref-name" href="#std-buf-reserve">std.buf.reserve</a></div>

```blood sig
pub fn std.buf.reserve<T: ?Discard>(mut b: buf<T>, spare: u64)
```

Room for `spare` more items without changing the length.

<div class="ref-item" id="std-buf-set"><a class="ref-name" href="#std-buf-set">std.buf.set</a></div>

```blood sig
pub fn std.buf.set<T>(mut b: buf<T>, i: u64, move x: T) = @intrinsic("buf_set")
```

Replaces item `i`. Traps `bounds_check` past the end.

<div class="ref-item" id="std-buf-slice"><a class="ref-name" href="#std-buf-slice">std.buf.slice</a></div>

```blood sig
pub fn std.buf.slice<T: ?Discard>(b: buf<T>, start: u64, end: u64) -> [T] = @intrinsic("buf_slice")
```

<div class="ref-item" id="std-buf-slice_mut"><a class="ref-name" href="#std-buf-slice_mut">std.buf.slice_mut</a></div>

```blood sig
pub fn std.buf.slice_mut<T>(mut b: buf<T>, start: u64, end: u64) -> [T] = @intrinsic("buf_slice_mut")
```

Borrows `b[start..end]` as a mutable region slice of any item type, copying first when shared.
The unshare happens once, here; writes through the slice are plain stores, so a loop that
writes many items pays one check rather than one per item.

<div class="ref-item" id="std-buf-slice_u8"><a class="ref-name" href="#std-buf-slice_u8">std.buf.slice_u8</a></div>

```blood sig
pub fn std.buf.slice_u8(b: buf<u8>, start: u64, end: u64) -> [u8] = @intrinsic("buf_slice")
```

Borrows `b[start..end]` as a read-only region slice without copying.

<div class="ref-item" id="std-buf-slice_u8_mut"><a class="ref-name" href="#std-buf-slice_u8_mut">std.buf.slice_u8_mut</a></div>

```blood sig
pub fn std.buf.slice_u8_mut(mut b: buf<u8>, start: u64, end: u64) -> [u8] = @intrinsic("buf_slice_mut")
```

Borrows `b[start..end]` as a mutable region slice, copying first when shared.

<div class="ref-item" id="std-buf-swap"><a class="ref-name" href="#std-buf-swap">std.buf.swap</a></div>

```blood sig
pub fn std.buf.swap<T: ?Discard>(mut b: buf<T>, i: u64, j: u64) = @intrinsic("buf_swap")
```

Swaps items `i` and `j` bitwise in place with zero copies, retains, or drops.
Traps `bounds_check` past the end.

<div class="ref-item" id="std-buf-truncate"><a class="ref-name" href="#std-buf-truncate">std.buf.truncate</a></div>

```blood sig
pub fn std.buf.truncate<T>(mut b: buf<T>, len: u64) = @intrinsic("buf_truncate")
```

Keeps the first `len` items and drops the rest, in place and without allocating while `b` is
the only copy (a shared buffer copies its kept prefix, as `pop` does). A `len` at or past the
current length changes nothing. This is how a frame reuses one buffer every render:
`std.buf.truncate<ui.Node>(mut nodes, 0)` then push the new frame.

<div class="ref-item" id="std-buf-try_push"><a class="ref-name" href="#std-buf-try_push">std.buf.try_push</a></div>

```blood sig
pub fn std.buf.try_push<T: ?Discard>(mut b: buf<T>, move x: T) -> std.Result<(), T> = @intrinsic("buf_push_within_cap")
```

Appends `x` without growing or copying on write `b` itself when it has spare capacity,
returning `Ok { value: () }`; otherwise (full, empty with zero capacity, or backed by static
storage) leaves `b` unchanged and returns `Err { error: x }` intact without allocating.
Obtaining mutable access through an indexed projection into a statically backed outer buffer
still copies that outer container on write, even on `Err`. Allocators may round reserved
capacity up past the requested count; because spare capacity depends on host allocator state,
this call is non-deterministic (staged `const` initializers and native compile-time evaluation reject both direct and indirect calls, and tests reaching it are not cached).

<div class="ref-item" id="std-Vec-append_cloned"><a class="ref-name" href="#std-Vec-append_cloned">std.Vec.append_cloned</a></div>

```blood sig
pub fn std.Vec.append_cloned<T: std.Clone>(mut v: std.Vec<T>, more: std.Vec<T>)
```

Reserves once and appends clones of `more`'s items in order, leaving `more` intact.

<div class="ref-item" id="std-Vec-append_copy"><a class="ref-name" href="#std-Vec-append_copy">std.Vec.append_copy</a></div>

```blood sig
pub fn std.Vec.append_copy<T: std.Copy>(mut v: std.Vec<T>, more: std.Vec<T>)
```

Appends a copy of every item of `more` in order with one move of `n` items, for a `std.Copy`
item: `append_cloned` takes any `std.Clone` item and copies it one at a time.

<div class="ref-item" id="std-Vec-binary_search"><a class="ref-name" href="#std-Vec-binary_search">std.Vec.binary_search</a></div>

```blood sig
pub fn std.Vec.binary_search<T: std.Ord + ?Discard>(v: std.Vec<T>, x: T) -> u64 fails { std.NotFound }
```

The index of an item equal to `x` in `v`, which is sorted, or `NotFound`: `[0, 10, 20]`
finds `20` at 2 and fails on `5`.

<div class="ref-item" id="std-Vec-cap"><a class="ref-name" href="#std-Vec-cap">std.Vec.cap</a></div>

```blood sig
pub fn std.Vec.cap<T: ?Discard>(v: std.Vec<T>) -> u64
```

How many items `v` can hold before it grows (guard bytes not counted). Returns `0` for an
empty vector with no backing allocation, and `v.len()` for static literals (whose header
capacity is `0`) as well as under the BIR VM (`std.perf.steps() != 0`), where raw header
loads are unavailable. Always satisfies `v.cap() >= v.len()`.

<div class="ref-item" id="std-Vec-clear"><a class="ref-name" href="#std-Vec-clear">std.Vec.clear</a></div>

```blood sig
pub fn std.Vec.clear<T>(mut v: std.Vec<T>)
```

Removes every item and keeps the block, as `truncate(0)` does, so a list cleared and refilled
each round allocates once.

<div class="ref-item" id="std-Vec-contains"><a class="ref-name" href="#std-Vec-contains">std.Vec.contains</a></div>

```blood sig
pub fn std.Vec.contains<T: std.Eq + ?Discard>(v: std.Vec<T>, x: T) -> bool
```

<div class="ref-item" id="std-Vec-copy_within"><a class="ref-name" href="#std-Vec-copy_within">std.Vec.copy_within</a></div>

```blood sig
pub fn std.Vec.copy_within<T: std.Copy>(mut v: std.Vec<T>, at: u64, from: u64, count: u64) requires at <= v.len() && count <= v.len() - at && from <= v.len() && count <= v.len() - from { if count > 0u64 && at != from { v.items.copy_within(at, from, count) } }
```

Copies `count` items from `v[from..from + count]` to `v[at..at + count]` within `0..v.len()`
in one overlap-safe move, for a `std.Copy` item. Parameter order `(mut v, at, from, count)`
matches [`std.buf.copy_within`](std-vec.html#std-buf-copy_within) and [`std.slice.copy_within`](std-slice.html#std-slice-copy_within). Unlike [`std.buf.copy_within`](std-vec.html#std-buf-copy_within),
it never grows `v` into spare capacity; traps `requires_violation` when `at`, `from`, or
either end passes `v.len()`.

<div class="ref-item" id="std-Vec-dedup"><a class="ref-name" href="#std-Vec-dedup">std.Vec.dedup</a></div>

```blood sig
pub fn std.Vec.dedup<T: std.Eq>(mut v: std.Vec<T>)
```

<div class="ref-item" id="std-Vec-dedup_by"><a class="ref-name" href="#std-Vec-dedup_by">std.Vec.dedup_by</a></div>

```blood sig
pub fn std.Vec.dedup_by<T>(mut v: std.Vec<T>, same: |T, T| -> bool fails E) fails E
```

Drops each item `same` says matches the last item kept, in place. If `same` fails,
earlier duplicates are still dropped. The failing item and the untouched tail
follow the kept items in their original order.

<div class="ref-item" id="std-Vec-drain_with"><a class="ref-name" href="#std-Vec-drain_with">std.Vec.drain_with</a></div>

```blood sig
pub fn std.Vec.drain_with<T: ?Discard>(move v: std.Vec<T>, f: |move T| -> () from { f })
```

Consumes `v`, passing each item by `move` to `f` in order so linear items are disposed.

<div class="ref-item" id="std-Vec-drop_front"><a class="ref-name" href="#std-Vec-drop_front">std.Vec.drop_front</a></div>

```blood sig
pub fn std.Vec.drop_front<T>(mut v: std.Vec<T>, n: u64)
```

Removes the first `n` items (every item when `n` is past the end), unsharing once via
`buf.slice_mut` and shifting the rest down in place: a queue's `q.drop_front(1)`.

<div class="ref-item" id="std-Vec-filled"><a class="ref-name" href="#std-Vec-filled">std.Vec.filled</a></div>

```blood sig
pub fn std.Vec.filled<T>(n: u64, move x: T) -> std.Vec<T>
```

`n` copies of `x`: `Vec.filled(8, 0u64)`. A short list is a literal instead:
`let v: std.Vec<u64> = [1, 2, 3];`.

<div class="ref-item" id="std-Vec-filter"><a class="ref-name" href="#std-Vec-filter">std.Vec.filter</a></div>

```blood sig
pub fn std.Vec.filter<T: std.Clone>(v: std.Vec<T>, keep: (T) -> bool) -> std.Vec<T>
```

Builds a new `Vec` with copies of the items `keep` accepts, in order, in one buffer the
length of `v`: a filter keeps at most that many, and the run of `push`es never regrows it.
Use `retain` to filter any `Vec<T>` in place with zero copies.

<div class="ref-item" id="std-Vec-find_index"><a class="ref-name" href="#std-Vec-find_index">std.Vec.find_index</a></div>

```blood sig
pub fn std.Vec.find_index<T: ?Discard>(v: std.Vec<T>, pred: (T) -> bool) -> std.Option<u64>
```

The index of the first item that passes `pred`, if any. Stops at the first match.

<div class="ref-item" id="std-Vec-fold"><a class="ref-name" href="#std-Vec-fold">std.Vec.fold</a></div>

```blood sig
pub fn std.Vec.fold<T: ?Discard, U>(v: std.Vec<T>, move init: U, f: |U, T| -> U from { f }) -> U
```

Folds `v` from left to right starting from `init`, passing each item to `f` without copying.

<div class="ref-item" id="std-Vec-for_each"><a class="ref-name" href="#std-Vec-for_each">std.Vec.for_each</a></div>

```blood sig
pub fn std.Vec.for_each<T: ?Discard>(v: std.Vec<T>, f: (T) -> ())
```

Runs `f` on every item of `v` in order, borrowing each item without copying.

<div class="ref-item" id="std-Vec-from_fn"><a class="ref-name" href="#std-Vec-from_fn">std.Vec.from_fn</a></div>

```blood sig
pub fn std.Vec.from_fn<T>(n: u64, f: |u64| -> T from { f } fails E) -> Vec<T> fails E
```

Calls `f` once per index in `0..n`, in order, stopping on the first failure.
Unlike `Vec.filled`, each slot can own a freshly constructed value.

<div class="ref-item" id="std-Vec-get"><a class="ref-name" href="#std-Vec-get">std.Vec.get</a></div>

```blood sig
pub fn std.Vec.get<T: std.Clone>(v: std.Vec<T>, i: u64) -> T fails { std.NotFound }
```

An owned copy of item `i`, or `NotFound` past the end. Indexing borrows instead.

<div class="ref-item" id="std-Vec-get_cloned"><a class="ref-name" href="#std-Vec-get_cloned">std.Vec.get_cloned</a></div>

```blood sig
pub fn std.Vec.get_cloned<T: std.Clone>(v: std.Vec<T>, i: u64) -> std.Option<T>
```

An owned clone of item `i`, or `None` past the end. The clone is explicit and names its cost;
[`std.Vec.get_view`](std-vec.html#std-Vec-get_view) borrows the element instead.

<div class="ref-item" id="std-Vec-get_view"><a class="ref-name" href="#std-Vec-get_view">std.Vec.get_view</a></div>

```blood sig
pub fn std.Vec.get_view<T>(v: std.Vec<T>, i: u64) -> std.Option<view T>
```

Borrows item `i` in place as `view T` without copying, or `None` past the end. This is the
non-failing read the Collection Access Law names.

<div class="ref-item" id="std-Vec-index_of"><a class="ref-name" href="#std-Vec-index_of">std.Vec.index_of</a></div>

```blood sig
pub fn std.Vec.index_of<T: std.Eq + ?Discard>(v: std.Vec<T>, x: T) -> u64 fails { std.NotFound }
```

The index of the first item equal to `x`, or `NotFound`.

<div class="ref-item" id="std-Vec-insert"><a class="ref-name" href="#std-Vec-insert">std.Vec.insert</a></div>

```blood sig
pub fn std.Vec.insert<T>(mut v: std.Vec<T>, i: u64, move x: T) fails { std.NotFound }
```

Inserts `x` before item `i` (at the end when `i` is the length), unsharing once via
`buf.slice_mut` and shifting the tail up in place, or `NotFound` past the end.

<div class="ref-item" id="std-Vec-insert_copy"><a class="ref-name" href="#std-Vec-insert_copy">std.Vec.insert_copy</a></div>

```blood sig
pub fn std.Vec.insert_copy<T: std.Copy>(mut v: std.Vec<T>, i: u64, move x: T) fails { std.NotFound }
```

Inserts `x` before item `i` (at the end when `i` is the length) with one move of the tail and
a store into the hole, for a `std.Copy` item: `insert` takes any item and shifts the tail with
swaps, and only a bitwise item may be written into the hole it opened.

<div class="ref-item" id="std-Vec-insert_top_k"><a class="ref-name" href="#std-Vec-insert_top_k">std.Vec.insert_top_k</a></div>

```blood sig
pub fn std.Vec.insert_top_k<T>(mut v: std.Vec<T>, move cand: T, limit: u64, beats: (T, T) -> bool)
```

Inserts `cand` into `v`, keeping at most `limit` best items ordered by `beats` (`a` ahead
of `b`), with zero element copies once `v` has capacity `limit`. Equal items keep their arrival
order. A `v` already over `limit` is cut to it first.

<div class="ref-item" id="std-Vec-into_empty"><a class="ref-name" href="#std-Vec-into_empty">std.Vec.into_empty</a></div>

```blood sig
pub fn std.Vec.into_empty<T: ?Discard>(move v: std.Vec<T>) -> std.Result<(), std.Vec<T>>
```

Consumes an empty vector (including one with linear items `<T: ?Discard>`), freeing its
backing buffer. If `v` still holds items, returns `Err { error: v }` intact.

<div class="ref-item" id="std-Vec-is_empty_linear"><a class="ref-name" href="#std-Vec-is_empty_linear">std.Vec.is_empty_linear</a></div>

```blood sig
pub fn std.Vec.is_empty_linear<T: ?Discard>(v: std.Vec<T>) -> bool
```

Whether a possibly-linear vector (`<T: ?Discard>`) currently holds zero items.

<div class="ref-item" id="std-Vec-len"><a class="ref-name" href="#std-Vec-len">std.Vec.len</a></div>

```blood sig
pub fn std.Vec.len<T: ?Discard>(v: std.Vec<T>) -> u64
```

<div class="ref-item" id="std-Vec-len_linear"><a class="ref-name" href="#std-Vec-len_linear">std.Vec.len_linear</a></div>

```blood sig
pub fn std.Vec.len_linear<T: ?Discard>(v: std.Vec<T>) -> u64
```

Number of items in a possibly-linear vector (`<T: ?Discard>`).

<div class="ref-item" id="std-Vec-map"><a class="ref-name" href="#std-Vec-map">std.Vec.map</a></div>

```blood sig
pub fn std.Vec.map<T: ?Discard, U: ?Discard>(v: std.Vec<T>, f: |T| -> U from { f }) -> std.Vec<U>
```

Builds a new `Vec` by applying `f` to every item of `v` in order.

<div class="ref-item" id="std-Vec-new"><a class="ref-name" href="#std-Vec-new">std.Vec.new</a></div>

```blood sig
pub fn std.Vec.new<T: ?Discard>() -> std.Vec<T>
```

<div class="ref-item" id="std-Vec-new_linear"><a class="ref-name" href="#std-Vec-new_linear">std.Vec.new_linear</a></div>

```blood sig
pub fn std.Vec.new_linear<T: ?Discard>() -> std.Vec<T>
```

An empty vector whose items may own linear resources (`<T: ?Discard>`).

<div class="ref-item" id="std-Vec-pop"><a class="ref-name" href="#std-Vec-pop">std.Vec.pop</a></div>

```blood sig
pub fn std.Vec.pop<T: ?Discard>(mut v: std.Vec<T>) -> T fails { std.NotFound }
```

Removes and returns the last item, or `NotFound` when `v` is empty.

<div class="ref-item" id="std-Vec-pop_linear"><a class="ref-name" href="#std-Vec-pop_linear">std.Vec.pop_linear</a></div>

```blood sig
pub fn std.Vec.pop_linear<T: ?Discard>(mut v: std.Vec<T>) -> T fails { std.NotFound }
```

Removes and returns the last possibly-linear item of `v`, or `NotFound` when empty.

<div class="ref-item" id="std-Vec-push"><a class="ref-name" href="#std-Vec-push">std.Vec.push</a></div>

```blood sig
pub fn std.Vec.push<T: ?Discard>(mut v: std.Vec<T>, move x: T)
```

<div class="ref-item" id="std-Vec-push_bytes"><a class="ref-name" href="#std-Vec-push_bytes">std.Vec.push_bytes</a></div>

```blood sig
pub fn std.Vec.push_bytes(mut v: std.Vec<u8>, bytes: [u8])
```

Appends every byte of `bytes`. Copies up to 16 bytes inline and longer slices in bulk.
Repeated appends cost amortised O(1) per byte.

<div class="ref-item" id="std-Vec-push_linear"><a class="ref-name" href="#std-Vec-push_linear">std.Vec.push_linear</a></div>

```blood sig
pub fn std.Vec.push_linear<T: ?Discard>(mut v: std.Vec<T>, move x: T)
```

Appends a possibly-linear item `x` to `v` (`<T: ?Discard>`).

<div class="ref-item" id="std-Vec-remove"><a class="ref-name" href="#std-Vec-remove">std.Vec.remove</a></div>

```blood sig
pub fn std.Vec.remove<T: ?Discard>(mut v: std.Vec<T>, i: u64) -> T fails { std.NotFound }
```

Removes item `i` and returns it, shifting the tail down in place via `buf.swap`, or
`NotFound` past the end.

<div class="ref-item" id="std-Vec-remove_copy"><a class="ref-name" href="#std-Vec-remove_copy">std.Vec.remove_copy</a></div>

```blood sig
pub fn std.Vec.remove_copy<T: std.Copy>(mut v: std.Vec<T>, i: u64) -> T fails { std.NotFound }
```

Removes item `i` and returns it with one move of the tail, for a `std.Copy` item: the bitwise
copy of the item costs nothing, and `truncate` drops the duplicate the move left at the end
(no drop for a bitwise item). `remove` keeps the order for any item by swapping the tail down
one place at a time.

<div class="ref-item" id="std-Vec-replace"><a class="ref-name" href="#std-Vec-replace">std.Vec.replace</a></div>

```blood sig
pub fn std.Vec.replace<T: std.Storable>(mut v: std.Vec<T>, i: u64, move x: T) -> T fails { std.NotFound }
```

Replaces item `i` with `x` in place and returns its previous value, in O(1) with zero copies
or allocation, or `NotFound` past the end (dropping `x`). Like [`std.mem.replace`](std-mem.html#std-mem-replace), `T` must
be `std.Storable`; for `linear` elements (`?Discard`), call `std.mem.replace(mut v[i], move x)`
directly (traps `bounds_check` past the end so `x` is never discarded).

<div class="ref-item" id="std-Vec-reserve"><a class="ref-name" href="#std-Vec-reserve">std.Vec.reserve</a></div>

```blood sig
pub fn std.Vec.reserve<T: ?Discard>(mut v: std.Vec<T>, spare: u64)
```

Room for `spare` more items without changing the length.

<div class="ref-item" id="std-Vec-reserve_u8"><a class="ref-name" href="#std-Vec-reserve_u8">std.Vec.reserve_u8</a></div>

```blood sig
pub fn std.Vec.reserve_u8(mut v: std.Vec<u8>, spare: u64)
```

<div class="ref-item" id="std-Vec-retain"><a class="ref-name" href="#std-Vec-retain">std.Vec.retain</a></div>

```blood sig
pub fn std.Vec.retain<T>(mut v: std.Vec<T>, keep: |T| -> bool fails E) fails E
```

Keeps the items `keep` accepts, in order, and drops the rest. If `keep` fails,
earlier rejections still take effect. The failing item and the untouched tail
follow the kept items in their original order.

<div class="ref-item" id="std-Vec-reverse"><a class="ref-name" href="#std-Vec-reverse">std.Vec.reverse</a></div>

```blood sig
pub fn std.Vec.reverse<T: ?Discard>(mut v: std.Vec<T>)
```

Reverses the items in place: `[1, 2, 3]` becomes `[3, 2, 1]`.

<div class="ref-item" id="std-Vec-set"><a class="ref-name" href="#std-Vec-set">std.Vec.set</a></div>

```blood sig
pub fn std.Vec.set<T>(mut v: std.Vec<T>, i: u64, move x: T) fails { std.NotFound }
```

Replaces item `i`, or `NotFound` past the end.

<div class="ref-item" id="std-Vec-slice"><a class="ref-name" href="#std-Vec-slice">std.Vec.slice</a></div>

```blood sig
pub fn std.Vec.slice<T: std.Clone>(v: std.Vec<T>, from: u64, to: u64) -> std.Vec<T>
```

A new `Vec` holding a copy of items `from..to`: `[a, b, c, d].slice(1, 3)` is `[b, c]`, and
`v.slice(k, v.len())` is the tail. Traps `bounds_check` when `from > to` or `to` is past the
end, like `xs[from..to]`.

<div class="ref-item" id="std-Vec-slice_mut"><a class="ref-name" href="#std-Vec-slice_mut">std.Vec.slice_mut</a></div>

```blood sig
pub fn std.Vec.slice_mut<T>(mut v: std.Vec<T>, from: u64, to: u64) -> [T]
```

Borrows `v[from..to]` as a mutable slice, copying first when shared. Traps `bounds_check`
when `from > to` or `to` is past the end.

<div class="ref-item" id="std-Vec-sort"><a class="ref-name" href="#std-Vec-sort">std.Vec.sort</a></div>

```blood sig
pub fn std.Vec.sort<T: std.Ord>(mut v: std.Vec<T>)
```

Sorts `v` in place by `std.Ord.cmp`, keeping equal items in order, with zero element copies:
delegates to [`std.slice.sort`](std-slice.html#std-slice-sort) (zero-alloc stack `u8` index planes up to 256 items, else `buf<u32>`).

<div class="ref-item" id="std-Vec-sort_by"><a class="ref-name" href="#std-Vec-sort_by">std.Vec.sort_by</a></div>

```blood sig
pub fn std.Vec.sort_by<T>(mut v: std.Vec<T>, cmp: |T, T| -> std.Ordering fails E) fails E
```

Sorts `v` in place by `cmp`, keeping equal items in order, with zero element copies:
delegates to `std.slice.sort_by` (stack `u8` index planes up to 256 items, else `buf<u32>`).

<div class="ref-item" id="std-Vec-sort_unstable"><a class="ref-name" href="#std-Vec-sort_unstable">std.Vec.sort_unstable</a></div>

```blood sig
pub fn std.Vec.sort_unstable<T: std.Ord>(mut v: std.Vec<T>)
```

Sorts `v` in place by `std.Ord.cmp` without keeping equal items in order, allocating nothing
and copying no item: `std.slice.sort_unstable` over its items, which leaves a list that
already runs up or down (or holds one value) in one pass.

<div class="ref-item" id="std-Vec-sort_unstable_by"><a class="ref-name" href="#std-Vec-sort_unstable_by">std.Vec.sort_unstable_by</a></div>

```blood sig
pub fn std.Vec.sort_unstable_by<T>(mut v: std.Vec<T>, cmp: |T, T| -> std.Ordering fails E) fails E
```

Sorts `v` in place by `cmp` without keeping equal items in order, allocating nothing and
copying no item: `std.slice.sort_unstable_by` over its items.

<div class="ref-item" id="std-Vec-swap"><a class="ref-name" href="#std-Vec-swap">std.Vec.swap</a></div>

```blood sig
pub fn std.Vec.swap<T: ?Discard>(mut v: std.Vec<T>, i: u64, j: u64)
```

Swaps items `i` and `j` in place with zero copies. Traps `bounds_check` past the end.

<div class="ref-item" id="std-Vec-swap_remove"><a class="ref-name" href="#std-Vec-swap_remove">std.Vec.swap_remove</a></div>

```blood sig
pub fn std.Vec.swap_remove<T: ?Discard>(mut v: std.Vec<T>, i: u64) -> T fails { std.NotFound }
```

Removes item `i` and returns it, moving the last item into its place so the items behind
it are never copied: `[a, b, c].swap_remove(1)` is `[a, c]` and gives `b`. The order of the
items after `i` is not kept; `remove` keeps it, and `NotFound` means `i` is past the end.

<div class="ref-item" id="std-Vec-take"><a class="ref-name" href="#std-Vec-take">std.Vec.take</a></div>

```blood sig
pub fn std.Vec.take<T: std.Default + std.Storable + ?Discard>(mut v: std.Vec<T>, i: u64) -> T fails { std.NotFound }
```

Moves out item `i` and leaves `std.Default.default()` in its place, or `NotFound` past the end
without constructing a default. Matches [`std.mem.take`](std-mem.html#std-mem-take) (`std.Default + std.Storable + ?Discard`),
so linear slots with a default (such as `Option<T>`) work too.

<div class="ref-item" id="std-Vec-truncate"><a class="ref-name" href="#std-Vec-truncate">std.Vec.truncate</a></div>

```blood sig
pub fn std.Vec.truncate<T>(mut v: std.Vec<T>, len: u64)
```

Keeps the first `len` items and drops the rest, in place and without allocating while `v` is
the only copy: `std.buf.truncate` behind the list's own spelling, so a frame refills one
list every render.

<div class="ref-item" id="std-Vec-try_pop"><a class="ref-name" href="#std-Vec-try_pop">std.Vec.try_pop</a></div>

```blood sig
pub fn std.Vec.try_pop<T: ?Discard>(mut v: std.Vec<T>) -> std.Option<T>
```

Removes and returns the last item, or `None` when `v` is empty.
Non-failing counterpart to [`std.Vec.pop`](std-vec.html#std-Vec-pop).

<div class="ref-item" id="std-Vec-try_push"><a class="ref-name" href="#std-Vec-try_push">std.Vec.try_push</a></div>

```blood sig
pub fn std.Vec.try_push<T: ?Discard>(mut v: std.Vec<T>, move x: T) -> std.Result<(), T>
```

Appends `x` without growing or copying on write `v` itself when it has spare capacity,
returning `Ok { value: () }`; otherwise (full, empty with zero capacity, or backed by static
storage) leaves `v` unchanged and returns `Err { error: x }` intact without allocating.
Obtaining mutable access through an indexed projection into a statically backed outer buffer
still copies that outer container on write, even on `Err`. Allocators may round reserved
capacity up past the requested count; because spare capacity depends on host allocator state,
this call is non-deterministic (staged `const` initializers and native compile-time evaluation reject both direct and indirect calls, and tests reaching it are not cached).

<div class="ref-item" id="std-Vec-try_remove"><a class="ref-name" href="#std-Vec-try_remove">std.Vec.try_remove</a></div>

```blood sig
pub fn std.Vec.try_remove<T: ?Discard>(mut v: std.Vec<T>, i: u64) -> std.Option<T>
```

Removes item `i` and returns it, shifting the tail down in place via `buf.swap`, or `None`
past the end. Non-failing counterpart to [`std.Vec.remove`](std-vec.html#std-Vec-remove).

<div class="ref-item" id="std-Vec-view_linear"><a class="ref-name" href="#std-Vec-view_linear">std.Vec.view_linear</a></div>

```blood sig
pub fn std.Vec.view_linear<T: ?Discard>(v: std.Vec<T>) -> [T]
```

Borrows `v[0..v.len()]` as a read-only slice for `<T: ?Discard>`.

<div class="ref-item" id="std-Vec-with_capacity"><a class="ref-name" href="#std-Vec-with_capacity">std.Vec.with_capacity</a></div>

```blood sig
pub fn std.Vec.with_capacity<T: ?Discard>(cap: u64) -> std.Vec<T>
```

An empty vector with room for at least `cap` items.

<div class="ref-item" id="std-Vec-with_capacity_default"><a class="ref-name" href="#std-Vec-with_capacity_default">std.Vec.with_capacity_default</a></div>

```blood sig
pub fn std.Vec.with_capacity_default<T: std.Default + ?Discard>(cap: u64) -> std.Vec<T>
```

<div class="ref-item" id="std-Vec-with_capacity_u8"><a class="ref-name" href="#std-Vec-with_capacity_u8">std.Vec.with_capacity_u8</a></div>

```blood sig
pub fn std.Vec.with_capacity_u8(cap: u64) -> std.Vec<u8>
```

<div class="ref-item" id="std-Vec-write_zeroed_u8"><a class="ref-name" href="#std-Vec-write_zeroed_u8">std.Vec.write_zeroed_u8</a></div>

```blood sig
pub fn std.Vec.write_zeroed_u8(mut v: std.Vec<u8>, max_add: u64, f: |mut [u8]| -> u64 fails E) -> u64 fails E
```

Ensures room for `max_add` bytes past `v.len()`, zero-fills `len..len + max_add` before calling
`f`, passes that mutable slice (of exact length `max_add`) to `f` for random-access writes, and
commits the `n` bytes `f` reports writing (`n <= max_add`). If `f` fails or exits early,
`v.len()` is restored to its prior length. Traps `bounds_check` if `n > max_add` after restoring
the prior length, and `integer_overflow` if `v.len() + max_add` overflows.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="std-Default_for_Vec">impl&lt;T: ?Discard> std.Default for std.Vec&lt;T></code> <code id="std-Eq_for_buf_T">impl&lt;T: std.Eq + ?Discard> std.Eq for buf&lt;T></code> <code id="std-Eq_for_Vec">impl&lt;T: std.Eq + ?Discard> std.Eq for std.Vec&lt;T></code> <code id="std-Hash_for_Vec">impl&lt;T: std.Hash + ?Discard> std.Hash for std.Vec&lt;T></code> <code id="std-Ord_for_Vec">impl&lt;T: std.Ord + ?Discard> std.Ord for std.Vec&lt;T></code> <code id="std-Show_for_Vec">impl&lt;T: std.Show + ?Discard> std.Show for std.Vec&lt;T></code></p>


## std/vec/deque.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-VecDeque"><a class="ref-name" href="#std-VecDeque">std.VecDeque</a></div>

```blood sig
pub struct std.VecDeque<T>
```

Double-ended queue backed by two dense `buf<T>` stacks (`front` at `0` reversed, `back` at `1`
forward).

Logical index `i` maps to `ends[0][ends[0].len() - 1 - i]` when `i < ends[0].len()` and to
`ends[1][i - ends[0].len()]` otherwise:
- Both buffers store live `T` values densely with no `Option<T>` wrapper, `Copy`, `Clone`, or
  `Default` bound on `T`; element drops and structural `.clone()` follow `buf<T>` directly.
- `front`, `back`, and `get` project directly through `buf.get` into `std.Option<view T>`
  without matching through an enum slot payload (which the borrow checker refuses as
  `view_escapes`).
- Storing the two handles in a 2-element array lets unidirectional refills exchange them via
  `std.slice.swap` (scalar `SwapPlaces` rather than a 24-byte `memcpy`) without taking the
  deque's address in a `noinline` refill helper, keeping hot-loop handles register-promotable.
- `cap` is always `0` or a power of two in `VD_MIN_CAP..=VD_MAX_CAP`, and
  `ends[0].len() + ends[1].len() <= cap`. `with_capacity` and `clear` reserve both stacks to
  `cap`, so pushing, popping, and clearing up to that initial `cap` performs zero extra
  allocations; subsequent growth via `push_back`/`push_front` advances `cap` while each stack
  grows lazily. Deques created with `new` allocate each stack lazily on `buf.push`, avoiding
  an eager cold-helper escape and skipping a second buffer on unidirectional fill-and-drain or
  single-item cycles until `push_front`, a balanced split, or `clear`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-VecDeque-back"><a class="ref-name" href="#std-VecDeque-back">std.VecDeque.back</a></div>

```blood sig
pub fn std.VecDeque.back<T>(d: std.VecDeque<T>) -> Option<view T>
```

Borrows the back item in place as `view T` without copying, or `None` when empty.

<div class="ref-item" id="std-VecDeque-capacity"><a class="ref-name" href="#std-VecDeque-capacity">std.VecDeque.capacity</a></div>

```blood sig
pub fn std.VecDeque.capacity<T>(d: std.VecDeque<T>) -> u64
```

The logical capacity (`0` or a power of two in `VD_MIN_CAP..=VD_MAX_CAP`), always `>= len()`.
`with_capacity` and `clear` reserve both stacks to this count; `new()` deques (and growth past
the initial reservation via `push_back`/`push_front`) grow each stack lazily via `buf.push`.

<div class="ref-item" id="std-VecDeque-clear"><a class="ref-name" href="#std-VecDeque-clear">std.VecDeque.clear</a></div>

```blood sig
pub fn std.VecDeque.clear<T>(mut d: std.VecDeque<T>)
```

Removes every item while keeping `capacity()` and ensuring both stacks are reserved to it, so
a deque cleared and refilled up to `capacity()` across rounds reuses its storage without
allocating. An empty zero-capacity deque performs no allocation.

<div class="ref-item" id="std-VecDeque-front"><a class="ref-name" href="#std-VecDeque-front">std.VecDeque.front</a></div>

```blood sig
pub fn std.VecDeque.front<T>(d: std.VecDeque<T>) -> Option<view T>
```

Borrows the front item in place as `view T` without copying, or `None` when empty.

<div class="ref-item" id="std-VecDeque-get"><a class="ref-name" href="#std-VecDeque-get">std.VecDeque.get</a></div>

```blood sig
pub fn std.VecDeque.get<T>(d: std.VecDeque<T>, idx: u64) -> Option<view T>
```

Borrows the item at logical index `idx` (`0` is the front) in place as `view T` without
copying, or `None` when `idx >= d.len()`.

<div class="ref-item" id="std-VecDeque-is_empty"><a class="ref-name" href="#std-VecDeque-is_empty">std.VecDeque.is_empty</a></div>

```blood sig
pub fn std.VecDeque.is_empty<T>(d: std.VecDeque<T>) -> bool
```

Whether the deque currently holds zero items.

<div class="ref-item" id="std-VecDeque-len"><a class="ref-name" href="#std-VecDeque-len">std.VecDeque.len</a></div>

```blood sig
pub fn std.VecDeque.len<T>(d: std.VecDeque<T>) -> u64
```

The number of items currently in the deque.

<div class="ref-item" id="std-VecDeque-new"><a class="ref-name" href="#std-VecDeque-new">std.VecDeque.new</a></div>

```blood sig
pub fn std.VecDeque.new<T>() -> std.VecDeque<T>
```

An empty deque with zero capacity; allocates nothing until the first push.

<div class="ref-item" id="std-VecDeque-pop_back"><a class="ref-name" href="#std-VecDeque-pop_back">std.VecDeque.pop_back</a></div>

```blood sig
pub fn std.VecDeque.pop_back<T>(mut d: std.VecDeque<T>) -> Option<T>
```

Removes and returns the back item, or `None` when empty, in O(1) amortized time.

<div class="ref-item" id="std-VecDeque-pop_front"><a class="ref-name" href="#std-VecDeque-pop_front">std.VecDeque.pop_front</a></div>

```blood sig
pub fn std.VecDeque.pop_front<T>(mut d: std.VecDeque<T>) -> Option<T>
```

Removes and returns the front item, or `None` when empty, in O(1) amortized time.

<div class="ref-item" id="std-VecDeque-push_back"><a class="ref-name" href="#std-VecDeque-push_back">std.VecDeque.push_back</a></div>

```blood sig
pub fn std.VecDeque.push_back<T>(mut d: std.VecDeque<T>, move x: T)
```

Appends `x` to the back of the deque in O(1) amortized time.

<div class="ref-item" id="std-VecDeque-push_front"><a class="ref-name" href="#std-VecDeque-push_front">std.VecDeque.push_front</a></div>

```blood sig
pub fn std.VecDeque.push_front<T>(mut d: std.VecDeque<T>, move x: T)
```

Prepends `x` to the front of the deque in O(1) amortized time.

<div class="ref-item" id="std-VecDeque-with_capacity"><a class="ref-name" href="#std-VecDeque-with_capacity">std.VecDeque.with_capacity</a></div>

```blood sig
pub fn std.VecDeque.with_capacity<T>(n: u64) -> std.VecDeque<T>
```

An empty deque with room for at least `n` items (rounded up to a power of two).
Passing `0` allocates nothing, matching `std.VecDeque.new`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="std-Default_for_VecDeque">impl&lt;T> std.Default for std.VecDeque&lt;T></code></p>


## std/vec/find.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-Vec-all"><a class="ref-name" href="#std-Vec-all">std.Vec.all</a></div>

```blood sig
pub fn std.Vec.all<T: ?Discard>(v: Vec<T>, pred: |T| -> bool) -> bool
```

Whether every item passes `pred`. Stops at the first that does not.

<div class="ref-item" id="std-Vec-any"><a class="ref-name" href="#std-Vec-any">std.Vec.any</a></div>

```blood sig
pub fn std.Vec.any<T: ?Discard>(v: Vec<T>, pred: |T| -> bool) -> bool
```

<div class="ref-item" id="std-Vec-count"><a class="ref-name" href="#std-Vec-count">std.Vec.count</a></div>

```blood sig
pub fn std.Vec.count<T: ?Discard>(v: Vec<T>, pred: |T| -> bool) -> u64
```

How many items pass `pred`.

<div class="ref-item" id="std-Vec-find"><a class="ref-name" href="#std-Vec-find">std.Vec.find</a></div>

```blood sig
pub fn std.Vec.find<T: std.Clone>(v: Vec<T>, pred: |T| -> bool) -> Option<T>
```

The first item that passes `pred`, if any.


## std/vec/ops.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-Vec-append_move"><a class="ref-name" href="#std-Vec-append_move">std.Vec.append_move</a></div>

```blood sig
pub fn std.Vec.append_move<T>(mut v: Vec<T>, move more: Vec<T>)
```

Appends every item of `more` into `v` by move, front to back (zero element clones, works for
any `T` including owning types). An empty `v` steals `more`'s buffer in O(1), dropping any
capacity `v` had reserved; otherwise `v` reserves room once and drains `more` in order.

<div class="ref-item" id="std-Vec-extend"><a class="ref-name" href="#std-Vec-extend">std.Vec.extend</a></div>

```blood sig
pub fn std.Vec.extend<T, I: std.Iter<T>>(mut v: Vec<T>, move it: I)
```

Appends every item `it` yields, in order: `v.extend(m.keys())`. `append_cloned`, `append_copy`, and `append_move` take a `Vec`.

<div class="ref-item" id="std-Vec-is_empty"><a class="ref-name" href="#std-Vec-is_empty">std.Vec.is_empty</a></div>

```blood sig
pub fn std.Vec.is_empty<T: ?Discard>(v: Vec<T>) -> bool
```

<div class="ref-item" id="std-Vec-sort_u64"><a class="ref-name" href="#std-Vec-sort_u64">std.Vec.sort_u64</a></div>

```blood sig
pub fn std.Vec.sort_u64(mut v: Vec<u64>)
```

Sorts `v` smallest first in place via [`std.slice.sort_u64`](std-slice.html#std-slice-sort_u64).


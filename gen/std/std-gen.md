---
title: std/gen
description: std.Gen: generated values for property tests.
---

`std/gen` has 31 public items in blood 0.0.28. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="std-gen-Handle"><a class="ref-name" href="#std-gen-Handle">std.gen.Handle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/gen.blood#L60" target="_blank" rel="noopener" title="std.gen.Handle on GitHub">std/gen.blood ↗</a></div>

```blood sig
pub linear struct std.gen.Handle
```

Linear handle to one `std.Gen.Memory` state: opened with [`std.gen.open`](std-gen.html#std-gen-open) and consumed by
[`std.gen.close`](std-gen.html#std-gen-close), which recovers the final tape and `sometimes` events. Keeping the state
private stops callers from bypassing `close` or sharing the underlying mutex.

<div class="ref-item" id="std-gen-SometimesEvent"><a class="ref-name" href="#std-gen-SometimesEvent">std.gen.SometimesEvent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/gen.blood#L15" target="_blank" rel="noopener" title="std.gen.SometimesEvent on GitHub">std/gen.blood ↗</a></div>

```blood sig
pub struct std.gen.SometimesEvent { label: str, hit: bool }
```

One `Gen.sometimes` observation recorded by `std.Gen.Memory`.

<div class="ref-item" id="std-gen-State"><a class="ref-name" href="#std-gen-State">std.gen.State</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/gen.blood#L21" target="_blank" rel="noopener" title="std.gen.State on GitHub">std/gen.blood ↗</a></div>

```blood sig
pub struct std.gen.State { tape: std.Tape, events: std.Vec<SometimesEvent> }
```

Mutable state owned by one `std.Gen.Memory` layer: the active tape and recorded `sometimes` events.


## Services

<div class="ref-item" id="std-Gen"><a class="ref-name" href="#std-Gen">std.Gen</a><a class="ref-of" href="#of-std-Gen">3 operations, 15 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/gen.blood#L41" target="_blank" rel="noopener" title="std.Gen on GitHub">std/gen.blood ↗</a></div>

```blood sig
pub service std.Gen
```

<div class="ref-members" id="of-std-Gen">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-Gen-put_tape" data-of="std.Gen"><a class="ref-name" href="#std-Gen-put_tape">std.Gen.put_tape</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/gen.blood#L48" target="_blank" rel="noopener" title="std.Gen.put_tape on GitHub">std/gen.blood ↗</a></div>

```blood sig
fn std.Gen.put_tape(move tape: Tape, token: u64)
```

Returns the trial's tape previously taken with `take_tape` and its matching `token`;
implementations must trap unless `token` matches the active checkout.

<div class="ref-item" id="std-Gen-sometimes" data-of="std.Gen"><a class="ref-name" href="#std-Gen-sometimes">std.Gen.sometimes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/gen.blood#L50" target="_blank" rel="noopener" title="std.Gen.sometimes on GitHub">std/gen.blood ↗</a></div>

```blood sig
fn std.Gen.sometimes(label: str, cond: bool)
```

Records a `sometimes` coverage observation (`label`, whether `cond` held in this call).

<div class="ref-item" id="std-Gen-take_tape" data-of="std.Gen"><a class="ref-name" href="#std-Gen-take_tape">std.Gen.take_tape</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/gen.blood#L45" target="_blank" rel="noopener" title="std.Gen.take_tape on GitHub">std/gen.blood ↗</a></div>

```blood sig
fn std.Gen.take_tape() -> (Tape, u64)
```

Moves the active trial's tape out for one atomic draw step and returns it with a unique
non-zero checkout token; the caller must pass the same token to `put_tape` on the same
`std.Gen` instance before calling any other `Gen` operation.

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-Gen-any" data-of="std.Gen"><a class="ref-name" href="#std-Gen-any">std.Gen.any</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/gen.blood#L156" target="_blank" rel="noopener" title="std.Gen.any on GitHub">std/gen.blood ↗</a></div>

```blood sig
pub fn std.Gen.any<T: std.Draw>() -> T needs { std.Gen }
```

Draws any `std.Draw` value from the active trial's tape.

<div class="ref-item" id="std-Gen-below" data-of="std.Gen"><a class="ref-name" href="#std-Gen-below">std.Gen.below</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/gen.blood#L166" target="_blank" rel="noopener" title="std.Gen.below on GitHub">std/gen.blood ↗</a></div>

```blood sig
pub fn std.Gen.below(n: u64) -> u64 needs { std.Gen } requires n >= 1
```

Draws one choice in `0..n`.

<div class="ref-item" id="std-Gen-bool" data-of="std.Gen"><a class="ref-name" href="#std-Gen-bool">std.Gen.bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/gen.blood#L161" target="_blank" rel="noopener" title="std.Gen.bool on GitHub">std/gen.blood ↗</a></div>

```blood sig
pub fn std.Gen.bool() -> bool needs { std.Gen }
```

Draws a boolean choice from the active trial's tape.

<div class="ref-item" id="std-Gen-bytes" data-of="std.Gen"><a class="ref-name" href="#std-Gen-bytes">std.Gen.bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/gen.blood#L181" target="_blank" rel="noopener" title="std.Gen.bytes on GitHub">std/gen.blood ↗</a></div>

```blood sig
pub fn std.Gen.bytes(max: u64) -> Vec<u8> needs { std.Gen }
```

Draws a byte vector of length `0..=max` from the active trial's tape.

<div class="ref-item" id="std-Gen-cursor" data-of="std.Gen"><a class="ref-name" href="#std-Gen-cursor">std.Gen.cursor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/gen.blood#L191" target="_blank" rel="noopener" title="std.Gen.cursor on GitHub">std/gen.blood ↗</a></div>

```blood sig
pub fn std.Gen.cursor() -> u64 needs { std.Gen }
```

The active tape's current draw cursor.

<div class="ref-item" id="std-Gen-from" data-of="std.Gen"><a class="ref-name" href="#std-Gen-from">std.Gen.from</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/gen.blood#L221" target="_blank" rel="noopener" title="std.Gen.from on GitHub">std/gen.blood ↗</a></div>

```blood sig
pub fn std.Gen.from<T>(draw: |mut std.Tape| -> T from {} fails E) -> T needs { std.Gen } fails E
```

Runs `draw` directly against the active trial's tape; a `reject()` inside stays recorded.

<div class="ref-item" id="std-Gen-is_rejected" data-of="std.Gen"><a class="ref-name" href="#std-Gen-is_rejected">std.Gen.is_rejected</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/gen.blood#L208" target="_blank" rel="noopener" title="std.Gen.is_rejected on GitHub">std/gen.blood ↗</a></div>

```blood sig
pub fn std.Gen.is_rejected() -> bool needs { std.Gen }
```

Whether the active trial has been marked rejected.

<div class="ref-item" id="std-Gen-mark" data-of="std.Gen"><a class="ref-name" href="#std-Gen-mark">std.Gen.mark</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/gen.blood#L197" target="_blank" rel="noopener" title="std.Gen.mark on GitHub">std/gen.blood ↗</a></div>

```blood sig
pub fn std.Gen.mark(len_slot: u64, start: u64) needs { std.Gen }
```

Marks slots `start..cursor` as one element of the collection whose length was drawn at
`len_slot`.

<div class="ref-item" id="std-Gen-one_of" data-of="std.Gen"><a class="ref-name" href="#std-Gen-one_of">std.Gen.one_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/gen.blood#L186" target="_blank" rel="noopener" title="std.Gen.one_of on GitHub">std/gen.blood ↗</a></div>

```blood sig
pub fn std.Gen.one_of<T>(xs: [T]) -> view T from { xs } needs { std.Gen } requires xs.len() >= 1
```

Picks one element of `xs` uniformly from the active trial's tape.

<div class="ref-item" id="std-Gen-range" data-of="std.Gen"><a class="ref-name" href="#std-Gen-range">std.Gen.range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/gen.blood#L171" target="_blank" rel="noopener" title="std.Gen.range on GitHub">std/gen.blood ↗</a></div>

```blood sig
pub fn std.Gen.range(lo: u64, hi: u64) -> u64 needs { std.Gen } requires lo <= hi
```

Draws an inclusive `u64` in `lo..=hi`.

<div class="ref-item" id="std-Gen-range_i64" data-of="std.Gen"><a class="ref-name" href="#std-Gen-range_i64">std.Gen.range_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/gen.blood#L176" target="_blank" rel="noopener" title="std.Gen.range_i64 on GitHub">std/gen.blood ↗</a></div>

```blood sig
pub fn std.Gen.range_i64(lo: i64, hi: i64) -> i64 needs { std.Gen } requires lo <= hi
```

Draws an inclusive `i64` in `lo..=hi`.

<div class="ref-item" id="std-Gen-reject" data-of="std.Gen"><a class="ref-name" href="#std-Gen-reject">std.Gen.reject</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/gen.blood#L203" target="_blank" rel="noopener" title="std.Gen.reject on GitHub">std/gen.blood ↗</a></div>

```blood sig
pub fn std.Gen.reject() needs { std.Gen }
```

Marks the active trial as rejected without stopping execution; `blood test` skips it only when
it returns cleanly (see [`std.Tape.reject`](std-tape.html#std-Tape-reject)).

<div class="ref-item" id="std-Gen-repeat" data-of="std.Gen"><a class="ref-name" href="#std-Gen-repeat">std.Gen.repeat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/gen.blood#L243" target="_blank" rel="noopener" title="std.Gen.repeat on GitHub">std/gen.blood ↗</a></div>

```blood sig
pub fn std.Gen.repeat(max: u64, each: |u64| -> () fails E) needs { std.Gen } fails E
```

Calls `each` for each index in `0..n` where `n` is drawn in `0..=max`, releasing the tape
across each call and marking each iteration's draws as one span.

<div class="ref-item" id="std-Gen-show" data-of="std.Gen"><a class="ref-name" href="#std-Gen-show">std.Gen.show</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/gen.blood#L214" target="_blank" rel="noopener" title="std.Gen.show on GitHub">std/gen.blood ↗</a></div>

```blood sig
pub fn std.Gen.show<T: std.Show>(name: str, value: T) needs { std.Gen }
```

Records `(name, value)` as a witness note when the active tape's `tracing` is enabled; does
zero formatting or allocation when it is off.

<div class="ref-item" id="std-Gen-vec" data-of="std.Gen"><a class="ref-name" href="#std-Gen-vec">std.Gen.vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/gen.blood#L229" target="_blank" rel="noopener" title="std.Gen.vec on GitHub">std/gen.blood ↗</a></div>

```blood sig
pub fn std.Gen.vec<T>(max: u64, elem: || -> T fails E) -> Vec<T> needs { std.Gen } fails E
```

Draws a vector of `0..=max` elements using `elem`, releasing the tape across each element call
and marking each element's draws as one span.

</div>


## Layers

<div class="ref-item" id="std-Gen-Memory"><a class="ref-name" href="#std-Gen-Memory">std.Gen.Memory</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/gen.blood#L100" target="_blank" rel="noopener" title="std.Gen.Memory on GitHub">std/gen.blood ↗</a></div>

```blood sig
pub layer std.Gen.Memory(handle: std.gen.Handle): std.Gen
```

In-memory `std.Gen` layer backed by one [`std.gen.Handle`](std-gen.html#std-gen-Handle)'s shared state. Provide it
lexically, e.g. `provide { std.Gen.Memory(handle) } { ... }`; closures defined inside that
block resolve `std.Gen` to this layer, while closures defined outside keep their outer binding.


## Functions

<div class="ref-item" id="std-gen-ascii"><a class="ref-name" href="#std-gen-ascii">std.gen.ascii</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/gen.blood#L254" target="_blank" rel="noopener" title="std.gen.ascii on GitHub">std/gen.blood ↗</a></div>

```blood sig
pub fn std.gen.ascii(max: u64) -> str needs { std.Gen }
```

Draws a printable-ASCII string of length `0..=max`.

<div class="ref-item" id="std-gen-bytes_biased"><a class="ref-name" href="#std-gen-bytes_biased">std.gen.bytes_biased</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/gen.blood#L267" target="_blank" rel="noopener" title="std.gen.bytes_biased on GitHub">std/gen.blood ↗</a></div>

```blood sig
pub fn std.gen.bytes_biased(max: u64, palette: [u8], pct: u64) -> Vec<u8> needs { std.Gen } requires pct <= 100u64
```

Draws a byte vector of length `0..=max` via [`std.draw.bytes_biased`](std-draw.html#std-draw-bytes_biased), choosing from `palette`
with probability `pct%` and uniformly from `0..=255` otherwise when `0 < pct < 100`. When
`palette` is empty or `pct == 0`, falls back to [`std.draw.bytes`](std-draw.html#std-draw-bytes) and inherits `fresh_biased`
edge bias via `Draw for u8`.

<div class="ref-item" id="std-gen-close"><a class="ref-name" href="#std-gen-close">std.gen.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/gen.blood#L86" target="_blank" rel="noopener" title="std.gen.close on GitHub">std/gen.blood ↗</a></div>

```blood sig
pub fn std.gen.close(move handle: std.gen.Handle) -> std.gen.State
```

Consumes `handle`, traps if a tape is still checked out, releases the shared state, and
returns the final `State` (updated tape plus recorded `sometimes` events).

<div class="ref-item" id="std-gen-close_into"><a class="ref-name" href="#std-gen-close_into">std.gen.close_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/gen.blood#L78" target="_blank" rel="noopener" title="std.gen.close_into on GitHub">std/gen.blood ↗</a></div>

```blood sig
pub fn std.gen.close_into(move handle: std.gen.Handle, mut tape: std.Tape) -> Vec<std.gen.SometimesEvent>
```

Consumes `handle`, writes its final tape back into `tape`, and returns the recorded
`sometimes` events.

<div class="ref-item" id="std-gen-open"><a class="ref-name" href="#std-gen-open">std.gen.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/gen.blood#L65" target="_blank" rel="noopener" title="std.gen.open on GitHub">std/gen.blood ↗</a></div>

```blood sig
pub fn std.gen.open(move state: std.gen.State) -> std.gen.Handle
```

Allocates a linear [`std.gen.Handle`](std-gen.html#std-gen-Handle) owning `state` for use with `std.Gen.Memory`.

<div class="ref-item" id="std-gen-open_from"><a class="ref-name" href="#std-gen-open_from">std.gen.open_from</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/gen.blood#L71" target="_blank" rel="noopener" title="std.gen.open_from on GitHub">std/gen.blood ↗</a></div>

```blood sig
pub fn std.gen.open_from(mut tape: std.Tape) -> std.gen.Handle
```

Swaps `tape` with a fresh empty tape and opens a linear [`std.gen.Handle`](std-gen.html#std-gen-Handle) owning the
previous tape; [`std.gen.close_into`](std-gen.html#std-gen-close_into) writes the final tape back into `tape`.

<div class="ref-item" id="std-gen-record_sometimes"><a class="ref-name" href="#std-gen-record_sometimes">std.gen.record_sometimes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/gen.blood#L137" target="_blank" rel="noopener" title="std.gen.record_sometimes on GitHub">std/gen.blood ↗</a></div>

```blood sig
pub fn std.gen.record_sometimes(mut events: Vec<std.gen.SometimesEvent>, label: str, cond: bool)
```

Records one `sometimes` observation into `events`, deduplicating by `label` and upgrading
`hit` to true once any call reports `cond`.

<div class="ref-item" id="std-gen-utf8"><a class="ref-name" href="#std-gen-utf8">std.gen.utf8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/gen.blood#L259" target="_blank" rel="noopener" title="std.gen.utf8 on GitHub">std/gen.blood ↗</a></div>

```blood sig
pub fn std.gen.utf8(max: u64) -> str needs { std.Gen }
```

Draws a valid UTF-8 string of length `0..=max` Unicode scalars.


## Trait implementations

<p class="ref-impls"><code id="std-gen-Eq_for_SometimesEvent">std.Eq for std.gen.SometimesEvent</code> <code id="std-gen-Show_for_SometimesEvent">std.Show for std.gen.SometimesEvent</code></p>


## Files

| File | Items |
|---|---|
| [std/gen.blood](https://github.com/anomalyco/blood/blob/v0.0.28/std/gen.blood) | 31 |

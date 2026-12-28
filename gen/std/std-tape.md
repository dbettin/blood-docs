---
title: std/tape
description: std.Tape: recorded random input for property tests and replay.
---

`std/tape` has 77 public items in blood 0.0.26. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="std-rt-PropSlot"><a class="ref-name" href="#std-rt-PropSlot">std.rt.PropSlot</a><a class="ref-of" href="#of-std-rt-PropSlot">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L634" target="_blank" rel="noopener" title="std.rt.PropSlot on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub struct std.rt.PropSlot { kind: std.rt.PropSlot.Kind, zero_probe: bool, exact: bool, error_tag: u16, nonce: u64, trial: u64, seed: u64, accepted: u64, rejected: u64 }
```

One property-test progress record as stored in a 64-byte regular-file slot (v2 layout):
`magic` (0..8), `meta` (8..16: `kind` in byte 8, `flags` in byte 9, `error_tag` in bytes 10..12,
`version` in bytes 12..16), `nonce` (16..24), `trial` (24..32), `seed` (32..40), `accepted`
(40..48), `rejected` (48..56), and `mix64(fnv1a(buf[0..56]))` checksum (56..64).
`error_tag` is `0` when absent or a 1-based `fails` variant tag.

<div class="ref-members" id="of-std-rt-PropSlot">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-rt-PropSlot-decode" data-of="std.rt.PropSlot"><a class="ref-name" href="#std-rt-PropSlot-decode">std.rt.PropSlot.decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L690" target="_blank" rel="noopener" title="std.rt.PropSlot.decode on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub fn std.rt.PropSlot.decode(bytes: [u8]) -> PropSlot fails { std.Malformed }
```

Decodes one 64-byte progress slot, checking its length, magic, checksum, version, flags, and
kind. Any malformed byte fails `std.Malformed` at the offending byte offset.

<div class="ref-item" id="std-rt-PropSlot-encode" data-of="std.rt.PropSlot"><a class="ref-name" href="#std-rt-PropSlot-encode">std.rt.PropSlot.encode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L662" target="_blank" rel="noopener" title="std.rt.PropSlot.encode on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub fn std.rt.PropSlot.encode(slot: PropSlot) -> [u8; 64]
```

Encodes `slot` as 64 little-endian bytes: magic, meta (version, error_tag, flags, kind), nonce,
trial, seed, accepted, rejected, and a `mix64(fnv1a(...))` checksum over the first 56 bytes.

</div>

<div class="ref-item" id="std-Tape"><a class="ref-name" href="#std-Tape">std.Tape</a><a class="ref-of" href="#of-std-Tape">20 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L37" target="_blank" rel="noopener" title="std.Tape on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub struct std.Tape { draws: Vec<u64>, spans: Vec<std.tape.Span>, at: u64, depth: u64, rejected: bool, rng: std.rand.Rng, mode: std.tape.TapeMode, bad: Option<std.tape.Drift>, max_draws: u64, draw_limit_triggered: bool, tracing: bool, notes: Vec<std.tape.Note>, zeros_only: bool, bias_edges: bool }
```

The choice stream a run draws from: the recorded draws, the spans elements marked while they
were drawn, the read cursor, the nesting depth, the rejected mark, the fresh-draw stream, how
the record is read, and the first drift a strict replay met.

- `max_draws: u64`: When nonzero, `StrictReplay` stops appending EOF `0` draws once `draws.len() >= max_draws` and `draw_limit_hit` returns true once `at >= max_draws`.
- `draw_limit_triggered: bool`: Sticky flag set when `draw_limit_hit` returned true under the current `max_draws` ceiling, so shrinkers reject candidates that aborted cooperatively before attempting an over-cap draw.
- `tracing: bool`: When `true`, `std.Tape.show` formats and appends named notes to `notes` for the final shrunk witness replay; defaults to `false` so normal trials and shrinking do no work.
- `notes: Vec<std.tape.Note>`: Named notes captured by `std.Tape.show` while `tracing` is `true` (empty with no heap allocation when unused).
- `zeros_only: bool`: When `true` in `Explore` mode, every fresh raw choice draw (`pick`, `pick_any`, and `pick_span_off`) records and returns offset `0` (pre-populated `draws` entries follow normal replay rules (in-range values as stored; out-of-width entries in `pick` clamp to `0`, while `pick_any` accepts any `u64`)), so the first trial of a property campaign probes an all-zero choice tape: `uint_span` maps offset `0` to `lo`, `int_span` maps offset `0` to the value in `lo..=hi` closest to `0` (`0` only when `0` is in range), and `bool`/`enter` return `false`.
- `bias_edges: bool`: When `true`, fresh `Explore` span draws (`uint_span` / `int_span`) snap to boundary edges one time in eight; defaults to `false` so `fresh` stays 100% uniform. Opt-in through `fresh_biased`.

<div class="ref-members" id="of-std-Tape">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-Tape-assume" data-of="std.Tape"><a class="ref-name" href="#std-Tape-assume">std.Tape.assume</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L370" target="_blank" rel="noopener" title="std.Tape.assume on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub fn std.Tape.assume(mut t: std.Tape, cond: bool)
```

Marks this run as rejected when `cond` is `false`. Does not return early or abort the trial; in
`blood test`, callers must return early before any `assert`, error, or trapping operation (see
[`std.Tape.reject`](std-tape.html#std-Tape-reject)).

<div class="ref-item" id="std-Tape-bool" data-of="std.Tape"><a class="ref-name" href="#std-Tape-bool">std.Tape.bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L376" target="_blank" rel="noopener" title="std.Tape.bool on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub fn std.Tape.bool(mut t: std.Tape) -> bool
```

Draws a boolean choice (`false` for `0`, `true` for `1`), matching `std.Draw for bool`.

<div class="ref-item" id="std-Tape-draw_limit_hit" data-of="std.Tape"><a class="ref-name" href="#std-Tape-draw_limit_hit">std.Tape.draw_limit_hit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L80" target="_blank" rel="noopener" title="std.Tape.draw_limit_hit on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub fn std.Tape.draw_limit_hit(mut t: std.Tape) -> bool
```

Whether the next draw on `t` would reach or pass its configured draw limit.
Call only immediately before attempting another draw; returning `true` marks
`t.draw_limit_triggered` so strict shrinkers do not adopt a cooperatively truncated run.

<div class="ref-item" id="std-Tape-drift" data-of="std.Tape"><a class="ref-name" href="#std-Tape-drift">std.Tape.drift</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L180" target="_blank" rel="noopener" title="std.Tape.drift on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub fn std.Tape.drift(mut t: std.Tape, width: u64)
```

Notes the first draw a strict replay could not honor; a clamping tape notes nothing.

<div class="ref-item" id="std-Tape-enter" data-of="std.Tape"><a class="ref-name" href="#std-Tape-enter">std.Tape.enter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L344" target="_blank" rel="noopener" title="std.Tape.enter on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub fn std.Tape.enter(mut t: std.Tape) -> bool
```

Draws whether to enter a nested value: choice `0` skips and `1` enters (stepping `depth` up;
a `leave` steps it back). Keeping `0` as the skip choice matches the zero-is-simplest rule so
nested structures shrink away whole and an all-zero tape does not recurse.

<div class="ref-item" id="std-Tape-int_span" data-of="std.Tape"><a class="ref-name" href="#std-Tape-int_span">std.Tape.int_span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L310" target="_blank" rel="noopener" title="std.Tape.int_span on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub fn std.Tape.int_span(mut t: std.Tape, lo: i64, hi: i64) -> i64 requires lo <= hi
```

A signed choice in `lo..=hi`, both ends included, through one draw (overflow-safe across full
`i64`). Choices are 0-centered: draw `0` is always the value in `lo..=hi` closest to `0`, and
when the span crosses `0` the order zig-zags `0, 1, -1, 2, -2, ...` outward from `0` before
continuing to the farther end, so lowering a draw never increases `|x|` and `fresh_biased`'s
boundary edges land on `i64.MAX`, `i64.MIN + 1`, and `i64.MIN` directly. An asymmetric
zero-crossing span also offers the optional nearer-endpoint edge (the exact zig-zag offset of
`-m` when `hi > -lo`, or `+m` when `hi <= -lo`). On a `fresh_biased` tape, fresh
`Explore` draws snap to boundary edges one time in eight; `fresh` stays 100% uniform. A
strictly positive span stays monotone from `lo`, and a strictly negative span stays monotone
from `hi`.

<div class="ref-item" id="std-Tape-leave" data-of="std.Tape"><a class="ref-name" href="#std-Tape-leave">std.Tape.leave</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L355" target="_blank" rel="noopener" title="std.Tape.leave on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub fn std.Tape.leave(mut t: std.Tape)
```

Steps back out of a nested value; a leave without an enter stays at depth 0.

<div class="ref-item" id="std-Tape-mark" data-of="std.Tape"><a class="ref-name" href="#std-Tape-mark">std.Tape.mark</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L403" target="_blank" rel="noopener" title="std.Tape.mark on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub fn std.Tape.mark(mut t: std.Tape, len_slot: u64, start: u64)
```

Records that slots `start..(the tape's cursor)` are the draws of one element of the collection
whose length was drawn at slot `len_slot`, so a later shrink can delete that element in one
try and step the length down with it.

<div class="ref-item" id="std-Tape-pick" data-of="std.Tape"><a class="ref-name" href="#std-Tape-pick">std.Tape.pick</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L156" target="_blank" rel="noopener" title="std.Tape.pick on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub fn std.Tape.pick(mut t: std.Tape, n: u64) -> u64 requires n >= 1
```

One recorded choice among `0..n`: a recorded draw is replayed (a recorded draw past its width
reads as choice `0`, the simplest), and a draw past the record is drawn uniformly from the
stream and recorded — but a strict replay notes the drift and reads `0` instead of inventing
a choice. On a fresh draw, a `zeros_only` `Explore` tape records and returns `0`. Boundary
bias is opt-in through `fresh_biased` and applies only in `uint_span` and `int_span`, never here.

<div class="ref-item" id="std-Tape-pick_any" data-of="std.Tape"><a class="ref-name" href="#std-Tape-pick_any">std.Tape.pick_any</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L248" target="_blank" rel="noopener" title="std.Tape.pick_any on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub fn std.Tape.pick_any(mut t: std.Tape) -> u64
```

One recorded full-width `u64` choice across `0..=std.u64.MAX`, for spans of width `2^64`.
Every recorded `u64` fits; a strict replay past the end records a drift with `width: 0`.
A draw past the record is uniform from the stream (a `zeros_only` `Explore` tape returns
and records `0`). Boundary bias is opt-in through `fresh_biased` and applies only in
`uint_span` and `int_span`, never here.

<div class="ref-item" id="std-Tape-reject" data-of="std.Tape"><a class="ref-name" href="#std-Tape-reject">std.Tape.reject</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L362" target="_blank" rel="noopener" title="std.Tape.reject on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub fn std.Tape.reject(mut t: std.Tape)
```

Marks this run as rejected without stopping execution. `blood test` skips a rejected trial
(and saves no witness) only when it returns cleanly; a later trap, failed `assert`, or returned
error still fails the trial, so callers should return early.

<div class="ref-item" id="std-Tape-replaying" data-of="std.Tape"><a class="ref-name" href="#std-Tape-replaying">std.Tape.replaying</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L126" target="_blank" rel="noopener" title="std.Tape.replaying on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub fn std.Tape.replaying(draws: Vec<u64>) -> std.Tape
```

A tape that replays `draws` exactly: recorded draws are read in order, and any draw past the
record comes from the seeded stream at seed 0, so a truncated tape still runs deterministically.
Borrows the draws and copies them once into the tape's own record: the tape owns its record,
because a run past the record appends to it, while the caller keeps its candidate list — two
owners of one list, one of them recording, so the copy is inherent.

<div class="ref-item" id="std-Tape-replaying_strict" data-of="std.Tape"><a class="ref-name" href="#std-Tape-replaying_strict">std.Tape.replaying_strict</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L133" target="_blank" rel="noopener" title="std.Tape.replaying_strict on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub fn std.Tape.replaying_strict(draws: Vec<u64>) -> std.Tape
```

A tape that replays `draws` exactly: a draw past its width, a draw past the record, or a draw
the run leaves unread is a drift `check_exact` names, so a `bt1_` witness that no longer
matches the run is refused instead of silently taking another branch. `replaying` still clamps.

<div class="ref-item" id="std-Tape-set_draw_limit" data-of="std.Tape"><a class="ref-name" href="#std-Tape-set_draw_limit">std.Tape.set_draw_limit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L72" target="_blank" rel="noopener" title="std.Tape.set_draw_limit on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub fn std.Tape.set_draw_limit(mut t: std.Tape, limit: u64)
```

Sets an upper bound on EOF recording for `StrictReplay` (`0` disables the limit).

<div class="ref-item" id="std-Tape-set_tracing" data-of="std.Tape"><a class="ref-name" href="#std-Tape-set_tracing">std.Tape.set_tracing</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L382" target="_blank" rel="noopener" title="std.Tape.set_tracing on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub fn std.Tape.set_tracing(mut t: std.Tape, enabled: bool)
```

Enables or disables `std.Tape.show` witness-note recording without clearing earlier notes.

<div class="ref-item" id="std-Tape-show" data-of="std.Tape"><a class="ref-name" href="#std-Tape-show">std.Tape.show</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L394" target="_blank" rel="noopener" title="std.Tape.show on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub fn std.Tape.show<T: std.Show>(mut t: std.Tape, name: str, value: T)
```

Records `(name, value)` as a witness note when `t.tracing` is `true`; does nothing and
performs no formatting or allocation when `t.tracing` is `false`.

<div class="ref-item" id="std-Tape-step_in" data-of="std.Tape"><a class="ref-name" href="#std-Tape-step_in">std.Tape.step_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L351" target="_blank" rel="noopener" title="std.Tape.step_in on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub fn std.Tape.step_in(mut t: std.Tape)
```

Steps the nesting depth up by one without drawing a choice, paired with `leave`.

<div class="ref-item" id="std-Tape-trace" data-of="std.Tape"><a class="ref-name" href="#std-Tape-trace">std.Tape.trace</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L388" target="_blank" rel="noopener" title="std.Tape.trace on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub fn std.Tape.trace(t: std.Tape) -> [std.tape.Note]
```

Returns a read-only slice of the witness notes recorded on `t` so far, in call order.

<div class="ref-item" id="std-Tape-uint_span" data-of="std.Tape"><a class="ref-name" href="#std-Tape-uint_span">std.Tape.uint_span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L294" target="_blank" rel="noopener" title="std.Tape.uint_span on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub fn std.Tape.uint_span(mut t: std.Tape, lo: u64, hi: u64) -> u64 requires lo <= hi
```

A choice in `lo..=hi`, both ends included, through one draw (overflow-safe across full `u64`).
Raw draw `0` maps to `lo`. On a `fresh_biased` tape, fresh `Explore` draws with `span >= 2`
(at least three values) snap to boundary edges one time in eight; `fresh` stays 100% uniform.
No optional zero-crossing nearer-endpoint edge applies here.

<div class="ref-item" id="std-Tape-used_draws" data-of="std.Tape"><a class="ref-name" href="#std-Tape-used_draws">std.Tape.used_draws</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L409" target="_blank" rel="noopener" title="std.Tape.used_draws on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub fn std.Tape.used_draws(t: std.Tape) -> Vec<u64>
```

The draws the run actually read (`0..min(t.at, t.draws.len())`), so a witness never carries an
unread tail.

</div>

<div class="ref-item" id="std-tape-Drift"><a class="ref-name" href="#std-tape-Drift">std.tape.Drift</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L25" target="_blank" rel="noopener" title="std.tape.Drift on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub struct std.tape.Drift { at: u64, width: u64 }
```

The first draw a strict replay could not honor: its slot and width (`0` when a draw ran past EOF).

<div class="ref-item" id="std-tape-Note"><a class="ref-name" href="#std-tape-Note">std.tape.Note</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L29" target="_blank" rel="noopener" title="std.tape.Note on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub struct std.tape.Note { name: str, value: str }
```

One named witness note recorded by `std.Tape.show` while `tracing` is enabled.

<div class="ref-item" id="std-tape-Replay"><a class="ref-name" href="#std-tape-Replay">std.tape.Replay</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L463" target="_blank" rel="noopener" title="std.tape.Replay on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub struct std.tape.Replay { suite: str, seed: u64, draws: std.Vec<u64> }
```

What one `bt1_` replay token says: the suite, the seed that found the bug, and the tape that
replays it.

<div class="ref-item" id="std-tape-ShrinkCursor"><a class="ref-name" href="#std-tape-ShrinkCursor">std.tape.ShrinkCursor</a><a class="ref-of" href="#of-std-tape-ShrinkCursor">12 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape/shrink.blood#L67" target="_blank" rel="noopener" title="std.tape.ShrinkCursor on GitHub">std/tape/shrink.blood ↗</a></div>

```blood sig
pub struct std.tape.ShrinkCursor
```

One closure-free, pull-based shrink of a failing `std.Tape`: `next_candidate` hands out a
strictly simpler tape, the caller replays it, and calls `record_tape` when it still fails or
`record_reject` otherwise.

The cursor owns the phased pass schedule, the ShortLex monotonicity check, the replay budget and
the smallest witness found, so every driver in Blood shrinks through this one state machine.

<div class="ref-members" id="of-std-tape-ShrinkCursor">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-tape-ShrinkCursor-best" data-of="std.tape.ShrinkCursor"><a class="ref-name" href="#std-tape-ShrinkCursor-best">std.tape.ShrinkCursor.best</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape/shrink.blood#L128" target="_blank" rel="noopener" title="std.tape.ShrinkCursor.best on GitHub">std/tape/shrink.blood ↗</a></div>

```blood sig
pub fn std.tape.ShrinkCursor.best(c: ShrinkCursor) -> view std.Tape
```

The smallest failing tape the cursor has accepted so far. It lends the cursor's own tape, so a
caller that wants to keep it clones its draws.

<div class="ref-item" id="std-tape-ShrinkCursor-cancel_pending" data-of="std.tape.ShrinkCursor"><a class="ref-name" href="#std-tape-ShrinkCursor-cancel_pending">std.tape.ShrinkCursor.cancel_pending</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape/shrink.blood#L400" target="_blank" rel="noopener" title="std.tape.ShrinkCursor.cancel_pending on GitHub">std/tape/shrink.blood ↗</a></div>

```blood sig
pub fn std.tape.ShrinkCursor.cancel_pending(mut c: ShrinkCursor)
```

Refunds an offered candidate that the driver declined to start because an external budget was
already spent, without calling `record_reject` or counting the unexecuted offer in
`stats().steps`, then finishes the cursor and trims any framed unread tail.

<div class="ref-item" id="std-tape-ShrinkCursor-for_frames" data-of="std.tape.ShrinkCursor"><a class="ref-name" href="#std-tape-ShrinkCursor-for_frames">std.tape.ShrinkCursor.for_frames</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape/shrink.blood#L102" target="_blank" rel="noopener" title="std.tape.ShrinkCursor.for_frames on GitHub">std/tape/shrink.blood ↗</a></div>

```blood sig
pub fn std.tape.ShrinkCursor.for_frames(move failing_tape: std.Tape, max_steps: u64, max_frame_steps: u64) -> ShrinkCursor
```

A framed shrink of `failing_tape` that may spend `max_steps` replays, with spans standing for
a trial's steps (capped by `max_frame_steps` at slot 0) and a closing reframe that refreshes
the frames of the accepted witness when replay budget remains (skipping it once the reducing
passes finish leaves `exhausted` false when an accepted replay already supplied frames).

<div class="ref-item" id="std-tape-ShrinkCursor-new" data-of="std.tape.ShrinkCursor"><a class="ref-name" href="#std-tape-ShrinkCursor-new">std.tape.ShrinkCursor.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape/shrink.blood#L94" target="_blank" rel="noopener" title="std.tape.ShrinkCursor.new on GitHub">std/tape/shrink.blood ↗</a></div>

```blood sig
pub fn std.tape.ShrinkCursor.new(move failing_tape: std.Tape, max_steps: u64) -> ShrinkCursor
```

A shrink of `failing_tape` that may spend `max_steps` replays, driven by the full `std.Tape`
pass schedule. `failing_tape.spans` names the collection elements a deletion pass may remove;
every accepted replay refreshes them from its own marked spans.

<div class="ref-item" id="std-tape-ShrinkCursor-next_candidate" data-of="std.tape.ShrinkCursor"><a class="ref-name" href="#std-tape-ShrinkCursor-next_candidate">std.tape.ShrinkCursor.next_candidate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape/shrink.blood#L148" target="_blank" rel="noopener" title="std.tape.ShrinkCursor.next_candidate on GitHub">std/tape/shrink.blood ↗</a></div>

```blood sig
pub fn std.tape.ShrinkCursor.next_candidate(mut c: ShrinkCursor) -> Option<std.Tape>
```

The next candidate, or `None` at the fixpoint or when the replay budget is spent. Every
candidate is a strict replay tape starting with empty `spans` and bounded by
`max(1, best().draws.len())`, so callers may replay the handed tape directly (including calling
`mark()`) without clearing `spans` first. Drivers that rebuild a fresh tape from `t.used_draws()`
should set `at = draws.len()` so an executed replay that marks zero spans is not treated as
unexecuted. Report the result with `record_tape`, `record_reject`, or `cancel_pending`.

The opening `Seed` replay is the one candidate that is not strictly smaller (along with a framed
cursor's closing `Reframe` replay): it hands the failing tape back once so the driver's replay
reports the run's marked spans, and it is kept only as a span capture (never counted as an
accepted shrink). Every reducing candidate is strictly ShortLex-smaller than `best`.

<div class="ref-item" id="std-tape-ShrinkCursor-record_reject" data-of="std.tape.ShrinkCursor"><a class="ref-name" href="#std-tape-ShrinkCursor-record_reject">std.tape.ShrinkCursor.record_reject</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape/shrink.blood#L392" target="_blank" rel="noopener" title="std.tape.ShrinkCursor.record_reject on GitHub">std/tape/shrink.blood ↗</a></div>

```blood sig
pub fn std.tape.ShrinkCursor.record_reject(mut c: ShrinkCursor)
```

Rejects the candidate just handed out and advances the pass cursor past it.

<div class="ref-item" id="std-tape-ShrinkCursor-record_tape" data-of="std.tape.ShrinkCursor"><a class="ref-name" href="#std-tape-ShrinkCursor-record_tape">std.tape.ShrinkCursor.record_tape</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape/shrink.blood#L387" target="_blank" rel="noopener" title="std.tape.ShrinkCursor.record_tape on GitHub">std/tape/shrink.blood ↗</a></div>

```blood sig
pub fn std.tape.ShrinkCursor.record_tape(mut c: ShrinkCursor, move t: std.Tape) -> bool
```

Adopts the tape a driver actually replayed when it still failed, refreshing the cursor's marked
spans from that run. Rejects tapes with `rejected`, `draw_limit_triggered`, or drift
(`bad is .Some`), and returns `false` when no offer is pending.

Unexecuted candidates (`t.at == 0`, empty `spans`, and `t.draws.len()` matching the offered
candidate) keep their draws verbatim and inherit the cursor's remapped spans for that offer.
On flat cursors, an executed replay that stopped early (`t.at > 0 && t.at < t.draws.len()`)
trims its unread suffix (and spans reaching past it) before ShortLex comparison. On framed
cursors, non-seed executed replays trim unread trailing draws past the larger of `t.at` and the
largest framed span end before ShortLex comparison; the opening seed keeps its tail until
`trim_tail` so later steps can still surface secondary failures. Returns whether `t` was kept.

<div class="ref-item" id="std-tape-ShrinkCursor-repair_drift" data-of="std.tape.ShrinkCursor"><a class="ref-name" href="#std-tape-ShrinkCursor-repair_drift">std.tape.ShrinkCursor.repair_drift</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape/shrink.blood#L425" target="_blank" rel="noopener" title="std.tape.ShrinkCursor.repair_drift on GitHub">std/tape/shrink.blood ↗</a></div>

```blood sig
pub fn std.tape.ShrinkCursor.repair_drift(mut c: ShrinkCursor, drift: std.tape.Drift, mut candidate: Vec<u64>, observed: [u64]) -> bool
```

Repairs strict-replay drift for the currently pending offer, spending one replay from the
cursor's budget on success. Clamps an out-of-width draw in `candidate` to `0` (up to
`candidate.len()` fixes per offer) or, once per offer, replaces `candidate` with a strictly
ShortLex-smaller EOF zero-extended `observed` draw sequence for strict re-verification. Returns
`false` without spending budget when no offer is pending, the repair is ineligible, or the
budget is exhausted.

<div class="ref-item" id="std-tape-ShrinkCursor-set_max_planned" data-of="std.tape.ShrinkCursor"><a class="ref-name" href="#std-tape-ShrinkCursor-set_max_planned">std.tape.ShrinkCursor.set_max_planned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape/shrink.blood#L110" target="_blank" rel="noopener" title="std.tape.ShrinkCursor.set_max_planned on GitHub">std/tape/shrink.blood ↗</a></div>

```blood sig
pub fn std.tape.ShrinkCursor.set_max_planned(mut c: ShrinkCursor, limit: Option<u64>)
```

Sets the frozen slot-0 planned step ceiling on a framed cursor (no-op on flat cursors).
Passing `.None` disables the ceiling; `.Some(0)` enforces a ceiling of `0`.

<div class="ref-item" id="std-tape-ShrinkCursor-stage" data-of="std.tape.ShrinkCursor"><a class="ref-name" href="#std-tape-ShrinkCursor-stage">std.tape.ShrinkCursor.stage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape/shrink.blood#L117" target="_blank" rel="noopener" title="std.tape.ShrinkCursor.stage on GitHub">std/tape/shrink.blood ↗</a></div>

```blood sig
pub fn std.tape.ShrinkCursor.stage(c: ShrinkCursor) -> ShrinkCursor.Stage
```

The cursor's current coarse lifecycle stage (`Seed`, `Reduce`, `Reframe`, or `Done`).

<div class="ref-item" id="std-tape-ShrinkCursor-stats" data-of="std.tape.ShrinkCursor"><a class="ref-name" href="#std-tape-ShrinkCursor-stats">std.tape.ShrinkCursor.stats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape/shrink.blood#L133" target="_blank" rel="noopener" title="std.tape.ShrinkCursor.stats on GitHub">std/tape/shrink.blood ↗</a></div>

```blood sig
pub fn std.tape.ShrinkCursor.stats(c: ShrinkCursor) -> ShrinkCursor.Stats
```

What the shrink has spent so far. `exhausted` is true only when the replay budget ran out.

<div class="ref-item" id="std-tape-ShrinkCursor-trim_tail" data-of="std.tape.ShrinkCursor"><a class="ref-name" href="#std-tape-ShrinkCursor-trim_tail">std.tape.ShrinkCursor.trim_tail</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape/shrink.blood#L411" target="_blank" rel="noopener" title="std.tape.ShrinkCursor.trim_tail on GitHub">std/tape/shrink.blood ↗</a></div>

```blood sig
pub fn std.tape.ShrinkCursor.trim_tail(mut c: ShrinkCursor)
```

Trims the unread tail of a framed cursor's best witness: every draw up to `at` (and the largest
framed span end when framed) is kept, including zero-frame failures, while an unexecuted seed
(`at == 0` with no framed spans) and flat cursors are left untouched.

</div>

<div class="ref-item" id="std-tape-ShrinkCursor-Stats"><a class="ref-name" href="#std-tape-ShrinkCursor-Stats">std.tape.ShrinkCursor.Stats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape/shrink.blood#L14" target="_blank" rel="noopener" title="std.tape.ShrinkCursor.Stats on GitHub">std/tape/shrink.blood ↗</a></div>

```blood sig
pub struct std.tape.ShrinkCursor.Stats { steps: u64, accepted: u64, exhausted: bool }
```

What one shrink has spent: candidates replayed, candidates that still failed and were adopted,
and whether the replay budget ran out before the heuristic passes finished (`exhausted` tracks
budget depletion only, not global minimality).

<div class="ref-item" id="std-tape-Span"><a class="ref-name" href="#std-tape-Span">std.tape.Span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L12" target="_blank" rel="noopener" title="std.tape.Span on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub struct std.tape.Span { len_slot: u64, start: u64, end: u64 }
```

The draws of one collection element: slots `start..end` of the tape, counted by the length
draw at `len_slot`, so a shrink pass can delete the element in a single try.


## Enums

<div class="ref-item" id="std-rt-PropSlot-Kind"><a class="ref-name" href="#std-rt-PropSlot-Kind">std.rt.PropSlot.Kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L626" target="_blank" rel="noopener" title="std.rt.PropSlot.Kind on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub enum std.rt.PropSlot.Kind { Active, Done, Drift, Error }
```

Lifecycle state of a progress slot: an active trial (seed-only if the worker terminates
abruptly), a completed campaign, a strict-replay drift detected at trial close, or a
harness-side property-loop error.

<div class="ref-item" id="std-tape-ShrinkCursor-Stage"><a class="ref-name" href="#std-tape-ShrinkCursor-Stage">std.tape.ShrinkCursor.Stage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape/shrink.blood#L22" target="_blank" rel="noopener" title="std.tape.ShrinkCursor.Stage on GitHub">std/tape/shrink.blood ↗</a></div>

```blood sig
pub enum std.tape.ShrinkCursor.Stage { Seed, Reduce, Reframe, Done }
```

Coarse lifecycle stage of a `ShrinkCursor`, reported by `ShrinkCursor.stage`.

- `Seed`: Opening replay of the original failing tape to capture its marked spans.
- `Reduce`: Any active reducing pass (header trim, spans, ddmin chunks, zero, halve, swap, or scan).
- `Reframe`: Closing replay of a framed cursor's best witness to refresh its step frames.
- `Done`: Finished at a fixpoint, cancelled, or stopped because the replay budget ran out.

<div class="ref-item" id="std-tape-TapeMode"><a class="ref-name" href="#std-tape-TapeMode">std.tape.TapeMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L21" target="_blank" rel="noopener" title="std.tape.TapeMode on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub enum std.tape.TapeMode { Explore, ShrinkCandidate, StrictReplay }
```

How a tape reads its record: a fresh run draws and records each choice; a shrink candidate
replays a mutated prefix and clamps a draw past its width; a user's `bt1_` witness is strict.


## Functions

<div class="ref-item" id="std-parse_token_u64"><a class="ref-name" href="#std-parse_token_u64">std.parse_token_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L507" target="_blank" rel="noopener" title="std.parse_token_u64 on GitHub">std/tape.blood ↗</a></div>

```blood sig
fn std.parse_token_u64(token: str, start: u64, end: u64) -> u64 fails { std.Malformed, std.Overflow }
```

<div class="ref-item" id="std-rt-prop_slot_close"><a class="ref-name" href="#std-rt-prop_slot_close">std.rt.prop_slot_close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L918" target="_blank" rel="noopener" title="std.rt.prop_slot_close on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub fn std.rt.prop_slot_close(handle: u64)
```

Closes the boxed descriptor at `handle`, frees its cell, and ignores close errors. `0u64` is a
safe no-op; any non-zero `handle` must be a live, uniquely owned handle returned by
`std.rt.prop_slot_open` and must never be reused or closed again afterward.

<div class="ref-item" id="std-rt-prop_slot_open"><a class="ref-name" href="#std-rt-prop_slot_open">std.rt.prop_slot_open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L855" target="_blank" rel="noopener" title="std.rt.prop_slot_open on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub fn std.rt.prop_slot_open(path_cstr: u64) -> u64
```

Opens (creating or truncating) the progress-slot file named by the readable NUL-terminated
C-string at `path_cstr`, returning an opaque heap-boxed `std.os.Fd` handle or `0u64` on any
error. `path_cstr` must point to a readable NUL-terminated non-empty path; opening uses
`O_NOFOLLOW`, so a final-component symlink is never truncated. A returned non-zero handle is
uniquely owned and must be closed at most once via `std.rt.prop_slot_close`.

<div class="ref-item" id="std-rt-prop_slot_write"><a class="ref-name" href="#std-rt-prop_slot_write">std.rt.prop_slot_write</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L871" target="_blank" rel="noopener" title="std.rt.prop_slot_write on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub fn std.rt.prop_slot_write(handle: u64, kind: u8, flags: u8, nonce: u64, trial: u64, seed: u64, accepted: u64, rejected: u64) -> u8
```

Writes one 64-byte `PropSlot` at offset `0` of the open slot `handle`. Returns `0u8` when all
64 bytes are written, else `1u8` for a null handle, invalid `kind`/`flags`, or short or failed
write; the boxed descriptor stays owned by `handle` in every case. Any non-zero `handle` must
be a live, uniquely owned handle returned by `std.rt.prop_slot_open`.

<div class="ref-item" id="std-rt-prop_tape_close"><a class="ref-name" href="#std-rt-prop_tape_close">std.rt.prop_tape_close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L836" target="_blank" rel="noopener" title="std.rt.prop_tape_close on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub fn std.rt.prop_tape_close(ptr: u64) -> u8
```

Moves the `std.Tape` out of its heap cell, frees the cell, drops the tape, and returns a
status bitmask: `PROP_TAPE_CLOSE_REJECTED` (1) when the rejection mark was set, and for a
`StrictReplay` tape exactly one of `PROP_TAPE_CLOSE_EXACT` (4) when every draw was read without drift or
`PROP_TAPE_CLOSE_DRIFTED` (2) otherwise; non-`StrictReplay` tapes set neither exactness bit.
`0u64` is a safe no-op returning `0u8`; any non-zero `ptr` must be a live, uniquely owned
handle returned by `std.rt.prop_tape_open` and must never be reused or closed again afterward.

<div class="ref-item" id="std-rt-prop_tape_open"><a class="ref-name" href="#std-rt-prop_tape_open">std.rt.prop_tape_open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L794" target="_blank" rel="noopener" title="std.rt.prop_tape_open on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub fn std.rt.prop_tape_open(seed: u64, mode: u8, token_cstr: u64) -> u64
```

Allocates and initializes a `std.Tape` according to `mode`, returning its heap cell address, or
`0u64` for an invalid mode, null/oversized/invalid-UTF-8 replay token, or malformed `bt1_`
token. The tape's mode is `fresh_biased(seed)`, `zeros()`, `fresh(seed)`, or
`replaying_strict(draws)`. This is the compiler-only `std.rt` ABI: when `mode` is
`PROP_TAPE_MODE_REPLAY`, `token_cstr` must be `0u64` or point to a readable NUL-terminated
buffer. A returned non-zero handle is uniquely owned and must be closed at most once via
`std.rt.prop_tape_close`.

<div class="ref-item" id="std-tape-check_exact"><a class="ref-name" href="#std-tape-check_exact">std.tape.check_exact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L143" target="_blank" rel="noopener" title="std.tape.check_exact on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub fn std.tape.check_exact(t: std.Tape) -> Option<str>
```

Why a strict replay no longer matches its witness, in one sentence; None when it read it exactly.

<div class="ref-item" id="std-tape-decode_token"><a class="ref-name" href="#std-tape-decode_token">std.tape.decode_token</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L545" target="_blank" rel="noopener" title="std.tape.decode_token on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub fn std.tape.decode_token(token: str) -> std.tape.Replay fails { std.Malformed, std.Overflow }
```

Reads a `bt1_` replay token back, expanding `z<k>` zero runs (`k >= 2`, first digit `1..=9`).
Anything without the `bt1_` prefix, with a bad payload shape, a non-decimal number, a malformed
`z<k>` run (empty, `+`, leading `0`, or `k < 2`), or non-canonical adjacent zero draw fields
(`_0_0`, `_0_z2`, `_z2_0`, `_z2_z3`) fails `std.Malformed` at the offending byte; a `0` seed
followed by a `0` or `z<k>` draw stays valid. Any `u64` overflow or decoded length above
`1_048_576` draws fails `std.Overflow`. All draw fields are validated and counted before
allocating the output `Vec`, so rejected tokens never expand `z<k>` runs.

<div class="ref-item" id="std-tape-delete_span"><a class="ref-name" href="#std-tape-delete_span">std.tape.delete_span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L430" target="_blank" rel="noopener" title="std.tape.delete_span on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub fn std.tape.delete_span(draws: Vec<u64>, s: std.tape.Span) -> Vec<u64>
```

`draws` without the span `s`, with the length draw at `s.len_slot` stepped down by the one
element removed: one shrink candidate. An inverted span (`s.start > s.end`), one ending past
the record (`s.end > n`), or one enclosing its own length slot (`s.start <= s.len_slot &&
s.len_slot < s.end`), names no valid element deletion: it deletes nothing and leaves
`len_slot` alone. A zero-width span at the record's end is still real (`s.start == s.end` for
an element that drew nothing), so it steps the length down without dropping a slot.

<div class="ref-item" id="std-tape-fresh"><a class="ref-name" href="#std-tape-fresh">std.tape.fresh</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L92" target="_blank" rel="noopener" title="std.tape.fresh on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub fn std.tape.fresh(seed: u64) -> std.Tape
```

A fresh tape drawing from the seeded stream: every run with the same seed makes the same
choices, so a found failure can be reproduced exactly. All draws stay 100% uniform
(`bias_edges` defaults to `false`).

<div class="ref-item" id="std-tape-fresh_biased"><a class="ref-name" href="#std-tape-fresh_biased">std.tape.fresh_biased</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L103" target="_blank" rel="noopener" title="std.tape.fresh_biased on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub fn std.tape.fresh_biased(seed: u64) -> std.Tape
```

A fresh tape that adds opt-in boundary bias on fresh `Explore` span draws: `uint_span` and
`int_span` snap to boundary edges one time in eight. `pick`, `pick_any` and past-record
shrink draws stay uniform. Used by default by `blood test` for `prop` runs after attempt 0
(and for non-default, non-replay `prop` runs); `std.tape.fresh` stays uniform.
`bias_edges` is a defaulted bookkeeping field (`false` in `fresh`). VM materialization mirrors
`bias_edges`, `zeros_only`, and `tracing` one-way from the host tape on entry
(see `tape_materialize` in `compiler/eval/vm_fibers/tape_wire.blood`).

<div class="ref-item" id="std-tape-replace_slot"><a class="ref-name" href="#std-tape-replace_slot">std.tape.replace_slot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L418" target="_blank" rel="noopener" title="std.tape.replace_slot on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub fn std.tape.replace_slot(draws: Vec<u64>, at: u64, v: u64) -> Vec<u64>
```

`draws` with slot `at` replaced by `v`: one shrink candidate.

<div class="ref-item" id="std-tape-replay_token"><a class="ref-name" href="#std-tape-replay_token">std.tape.replay_token</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L479" target="_blank" rel="noopener" title="std.tape.replay_token on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub fn std.tape.replay_token(name: str, seed: u64, draws: Vec<u64>) -> str
```

The replay token for one found failure: `bt1_`, the suite's byte length, the suite, the seed
that found the bug, and the tape's draws separated by `_`. Each maximal run of `k >= 2`
consecutive zero draws is encoded losslessly as `z<k>` so `StrictReplay` keeps the exact draw
count; a single zero stays `0` and non-zero draws stay decimal. The length prefix lets a suite
name hold `_` or `-` and still split unambiguously. Encoding does not enforce
[`std.tape.decode_token`](std-tape.html#std-tape-decode_token)'s `1_048_576`-draw ceiling.

<div class="ref-item" id="std-tape-shortlex_lt"><a class="ref-name" href="#std-tape-shortlex_lt">std.tape.shortlex_lt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L448" target="_blank" rel="noopener" title="std.tape.shortlex_lt on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub fn std.tape.shortlex_lt(cand: Vec<u64>, best: Vec<u64>) -> bool
```

Strict ShortLex order on draw sequences: `cand` is strictly smaller than `best` when it is
shorter, or equal length and lexicographically smaller at the first differing slot.

<div class="ref-item" id="std-tape-zeros"><a class="ref-name" href="#std-tape-zeros">std.tape.zeros</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L117" target="_blank" rel="noopener" title="std.tape.zeros on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub fn std.tape.zeros() -> std.Tape
```

A fresh `Explore` tape whose fresh raw choice draws (`pick`, `pick_any`, and
`pick_span_off`) record and return offset `0` (pre-populated `draws` entries follow normal
replay rules (in-range values as stored; out-of-width entries in `pick` clamp to `0`, while
`pick_any` accepts any `u64`)), probing an all-zero choice tape: `uint_span` yields `lo`,
`int_span` yields the value in `lo..=hi` closest to `0`, and `bool`/`enter` yield `false`, so
all-zero values are drawn only when `0` is in range. Used by default by `blood test` for
attempt 0 of default `prop` runs so the simplest input is probed first (before `fresh_biased`
on subsequent attempts). `zeros_only` is a defaulted bookkeeping field (`false` in `fresh`).
VM materialization mirrors `bias_edges`, `zeros_only`, and `tracing` one-way from the host
tape on entry (see `tape_materialize` in `compiler/eval/vm_fibers/tape_wire.blood`).


## Constants

<div class="ref-item" id="std-rt-PROP_SLOT_BYTES"><a class="ref-name" href="#std-rt-PROP_SLOT_BYTES">std.rt.PROP_SLOT_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L602" target="_blank" rel="noopener" title="std.rt.PROP_SLOT_BYTES on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub const std.rt.PROP_SLOT_BYTES: u64
```

Size in bytes of the little-endian progress-slot record.

<div class="ref-item" id="std-rt-PROP_SLOT_ERROR_EXIT"><a class="ref-name" href="#std-rt-PROP_SLOT_ERROR_EXIT">std.rt.PROP_SLOT_ERROR_EXIT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L614" target="_blank" rel="noopener" title="std.rt.PROP_SLOT_ERROR_EXIT on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub const std.rt.PROP_SLOT_ERROR_EXIT: u8
```

Exit code emitted by the native `-p` loop when writing a terminal `Error` or `Drift` progress
slot fails, so the runner distinguishes failed status publication from a stale `Active` trial
exiting with code 2.

<div class="ref-item" id="std-rt-PROP_SLOT_FLAG_EXACT"><a class="ref-name" href="#std-rt-PROP_SLOT_FLAG_EXACT">std.rt.PROP_SLOT_FLAG_EXACT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L618" target="_blank" rel="noopener" title="std.rt.PROP_SLOT_FLAG_EXACT on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub const std.rt.PROP_SLOT_FLAG_EXACT: u8
```

Flag bit recording that a strict-replay trial confirmed exact tape consumption before exit.

<div class="ref-item" id="std-rt-PROP_SLOT_FLAG_ZERO_PROBE"><a class="ref-name" href="#std-rt-PROP_SLOT_FLAG_ZERO_PROBE">std.rt.PROP_SLOT_FLAG_ZERO_PROBE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L616" target="_blank" rel="noopener" title="std.rt.PROP_SLOT_FLAG_ZERO_PROBE on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub const std.rt.PROP_SLOT_FLAG_ZERO_PROBE: u8
```

Flag bit recording that the zero-probe trial ran.

<div class="ref-item" id="std-rt-PROP_SLOT_KIND_ACTIVE"><a class="ref-name" href="#std-rt-PROP_SLOT_KIND_ACTIVE">std.rt.PROP_SLOT_KIND_ACTIVE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L604" target="_blank" rel="noopener" title="std.rt.PROP_SLOT_KIND_ACTIVE on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub const std.rt.PROP_SLOT_KIND_ACTIVE: u8
```

Kind byte for an in-progress property trial (yields a seed-only witness if the child dies).

<div class="ref-item" id="std-rt-PROP_SLOT_KIND_DONE"><a class="ref-name" href="#std-rt-PROP_SLOT_KIND_DONE">std.rt.PROP_SLOT_KIND_DONE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L606" target="_blank" rel="noopener" title="std.rt.PROP_SLOT_KIND_DONE on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub const std.rt.PROP_SLOT_KIND_DONE: u8
```

Kind byte for a completed property campaign.

<div class="ref-item" id="std-rt-PROP_SLOT_KIND_DRIFT"><a class="ref-name" href="#std-rt-PROP_SLOT_KIND_DRIFT">std.rt.PROP_SLOT_KIND_DRIFT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L608" target="_blank" rel="noopener" title="std.rt.PROP_SLOT_KIND_DRIFT on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub const std.rt.PROP_SLOT_KIND_DRIFT: u8
```

Kind byte for a strict-replay drift detected at trial close.

<div class="ref-item" id="std-rt-PROP_SLOT_KIND_ERROR"><a class="ref-name" href="#std-rt-PROP_SLOT_KIND_ERROR">std.rt.PROP_SLOT_KIND_ERROR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L610" target="_blank" rel="noopener" title="std.rt.PROP_SLOT_KIND_ERROR on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub const std.rt.PROP_SLOT_KIND_ERROR: u8
```

Kind byte for a harness-side property-loop error (e.g. tape open or slot write failure).

<div class="ref-item" id="std-rt-PROP_SLOT_MAGIC"><a class="ref-name" href="#std-rt-PROP_SLOT_MAGIC">std.rt.PROP_SLOT_MAGIC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L598" target="_blank" rel="noopener" title="std.rt.PROP_SLOT_MAGIC on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub const std.rt.PROP_SLOT_MAGIC: u64
```

Magic word at byte 0 of a 64-byte property-test progress slot: little-endian encoding of
ASCII `BLDPSLOT`.

<div class="ref-item" id="std-rt-PROP_SLOT_VERSION"><a class="ref-name" href="#std-rt-PROP_SLOT_VERSION">std.rt.PROP_SLOT_VERSION</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L600" target="_blank" rel="noopener" title="std.rt.PROP_SLOT_VERSION on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub const std.rt.PROP_SLOT_VERSION: u32
```

Format version (schema stamp) stored in bits 32..64 of the meta word of a progress slot.

<div class="ref-item" id="std-rt-PROP_TAPE_CLOSE_DRIFTED"><a class="ref-name" href="#std-rt-PROP_TAPE_CLOSE_DRIFTED">std.rt.PROP_TAPE_CLOSE_DRIFTED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L730" target="_blank" rel="noopener" title="std.rt.PROP_TAPE_CLOSE_DRIFTED on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub const std.rt.PROP_TAPE_CLOSE_DRIFTED: u8
```

Status bit returned by `std.rt.prop_tape_close` when a `StrictReplay` tape drifted.

<div class="ref-item" id="std-rt-PROP_TAPE_CLOSE_EXACT"><a class="ref-name" href="#std-rt-PROP_TAPE_CLOSE_EXACT">std.rt.PROP_TAPE_CLOSE_EXACT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L732" target="_blank" rel="noopener" title="std.rt.PROP_TAPE_CLOSE_EXACT on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub const std.rt.PROP_TAPE_CLOSE_EXACT: u8
```

Status bit returned by `std.rt.prop_tape_close` when a `StrictReplay` tape read every draw without drift.

<div class="ref-item" id="std-rt-PROP_TAPE_CLOSE_REJECTED"><a class="ref-name" href="#std-rt-PROP_TAPE_CLOSE_REJECTED">std.rt.PROP_TAPE_CLOSE_REJECTED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L728" target="_blank" rel="noopener" title="std.rt.PROP_TAPE_CLOSE_REJECTED on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub const std.rt.PROP_TAPE_CLOSE_REJECTED: u8
```

Status bit returned by `std.rt.prop_tape_close` when the tape was marked rejected.

<div class="ref-item" id="std-rt-PROP_TAPE_MODE_FRESH"><a class="ref-name" href="#std-rt-PROP_TAPE_MODE_FRESH">std.rt.PROP_TAPE_MODE_FRESH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L724" target="_blank" rel="noopener" title="std.rt.PROP_TAPE_MODE_FRESH on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub const std.rt.PROP_TAPE_MODE_FRESH: u8
```

Fresh uniform `Explore` tape.

<div class="ref-item" id="std-rt-PROP_TAPE_MODE_FRESH_BIASED"><a class="ref-name" href="#std-rt-PROP_TAPE_MODE_FRESH_BIASED">std.rt.PROP_TAPE_MODE_FRESH_BIASED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L720" target="_blank" rel="noopener" title="std.rt.PROP_TAPE_MODE_FRESH_BIASED on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub const std.rt.PROP_TAPE_MODE_FRESH_BIASED: u8
```

Fresh `Explore` tape with boundary bias enabled.

<div class="ref-item" id="std-rt-PROP_TAPE_MODE_REPLAY"><a class="ref-name" href="#std-rt-PROP_TAPE_MODE_REPLAY">std.rt.PROP_TAPE_MODE_REPLAY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L726" target="_blank" rel="noopener" title="std.rt.PROP_TAPE_MODE_REPLAY on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub const std.rt.PROP_TAPE_MODE_REPLAY: u8
```

Strict replay tape decoded from a `bt1_` token.

<div class="ref-item" id="std-rt-PROP_TAPE_MODE_ZEROS"><a class="ref-name" href="#std-rt-PROP_TAPE_MODE_ZEROS">std.rt.PROP_TAPE_MODE_ZEROS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood#L722" target="_blank" rel="noopener" title="std.rt.PROP_TAPE_MODE_ZEROS on GitHub">std/tape.blood ↗</a></div>

```blood sig
pub const std.rt.PROP_TAPE_MODE_ZEROS: u8
```

Fresh `Explore` tape probing the all-zero choice tape.


## Trait implementations

<p class="ref-impls"><code id="std-Eq_for_TokenDraw">Eq for std.TokenDraw</code> <code id="std-rt-Eq_for_PropSlot">std.Eq for std.rt.PropSlot</code> <code id="std-rt-PropSlot-Eq_for_Kind">std.Eq for std.rt.PropSlot.Kind</code> <code id="std-rt-PropSlot-Show_for_Kind">std.Show for std.rt.PropSlot.Kind</code> <code id="std-rt-Show_for_PropSlot">std.Show for std.rt.PropSlot</code> <code id="std-tape-Eq_for_Note">std.Eq for std.tape.Note</code> <code id="std-tape-Show_for_Note">std.Show for std.tape.Note</code> <code id="std-tape-ShrinkCursor-Eq_for_Stage">std.Eq for std.tape.ShrinkCursor.Stage</code> <code id="std-tape-ShrinkCursor-Eq_for_Stats">std.Eq for std.tape.ShrinkCursor.Stats</code> <code id="std-tape-ShrinkCursor-Show_for_Stage">std.Show for std.tape.ShrinkCursor.Stage</code> <code id="std-tape-ShrinkCursor-Show_for_Stats">std.Show for std.tape.ShrinkCursor.Stats</code></p>


## Files

| File | Items |
|---|---|
| [std/tape.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/tape.blood) | 62 |
| [std/tape/shrink.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/tape/shrink.blood) | 15 |

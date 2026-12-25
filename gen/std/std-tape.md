---
title: std/tape
description: std.Tape: recorded random input for property tests and replay.
---

`std/tape` has 54 public items in blood 0.0.22. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

| File | Items |
|---|---|
| [std/tape.blood](#std-tape-blood) | 54 |

## std/tape.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-Tape"><a class="ref-name" href="#std-Tape">std.Tape</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L37" target="_blank" rel="noopener" aria-label="std.Tape on GitHub">source ↗</a></div>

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

<div class="ref-item" id="std-tape-Drift"><a class="ref-name" href="#std-tape-Drift">std.tape.Drift</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L25" target="_blank" rel="noopener" aria-label="std.tape.Drift on GitHub">source ↗</a></div>

```blood sig
pub struct std.tape.Drift { at: u64, width: u64 }
```

The first draw a strict replay could not honor: its slot and width (`0` when a draw ran past EOF).

<div class="ref-item" id="std-tape-Note"><a class="ref-name" href="#std-tape-Note">std.tape.Note</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L29" target="_blank" rel="noopener" aria-label="std.tape.Note on GitHub">source ↗</a></div>

```blood sig
pub struct std.tape.Note { name: str, value: str }
```

One named witness note recorded by `std.Tape.show` while `tracing` is enabled.

<div class="ref-item" id="std-tape-PropSlot"><a class="ref-name" href="#std-tape-PropSlot">std.tape.PropSlot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L525" target="_blank" rel="noopener" aria-label="std.tape.PropSlot on GitHub">source ↗</a></div>

```blood sig
pub struct std.tape.PropSlot { kind: PropSlotKind, zero_probe: bool, nonce: u64, trial: u64, seed: u64, accepted: u64, rejected: u64 }
```

One property-test progress record as stored in a 64-byte regular-file slot: its lifecycle
kind, whether the zero-probe trial ran, the worker nonce, and the trial counters.

<div class="ref-item" id="std-tape-Replay"><a class="ref-name" href="#std-tape-Replay">std.tape.Replay</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L453" target="_blank" rel="noopener" aria-label="std.tape.Replay on GitHub">source ↗</a></div>

```blood sig
pub struct std.tape.Replay { suite: str, seed: u64, draws: std.Vec<u64> }
```

What one `bt1_` replay token says: the suite, the seed that found the bug, and the tape that
replays it.

<div class="ref-item" id="std-tape-Span"><a class="ref-name" href="#std-tape-Span">std.tape.Span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L12" target="_blank" rel="noopener" aria-label="std.tape.Span on GitHub">source ↗</a></div>

```blood sig
pub struct std.tape.Span { len_slot: u64, start: u64, end: u64 }
```

The draws of one collection element: slots `start..end` of the tape, counted by the length
draw at `len_slot`, so a shrink pass can delete the element in a single try.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-tape-PropSlotKind"><a class="ref-name" href="#std-tape-PropSlotKind">std.tape.PropSlotKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L520" target="_blank" rel="noopener" aria-label="std.tape.PropSlotKind on GitHub">source ↗</a></div>

```blood sig
pub enum std.tape.PropSlotKind { Active, Done }
```

Lifecycle state of a progress slot: an active trial or a completed campaign.

<div class="ref-item" id="std-tape-TapeMode"><a class="ref-name" href="#std-tape-TapeMode">std.tape.TapeMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L21" target="_blank" rel="noopener" aria-label="std.tape.TapeMode on GitHub">source ↗</a></div>

```blood sig
pub enum std.tape.TapeMode { Explore, ShrinkCandidate, StrictReplay }
```

How a tape reads its record: a fresh run draws and records each choice; a shrink candidate
replays a mutated prefix and clamps a draw past its width; a user's `bt1_` witness is strict.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-rt-PROP_TAPE_MODE_FRESH"><a class="ref-name" href="#std-rt-PROP_TAPE_MODE_FRESH">std.rt.PROP_TAPE_MODE_FRESH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L604" target="_blank" rel="noopener" aria-label="std.rt.PROP_TAPE_MODE_FRESH on GitHub">source ↗</a></div>

```blood sig
pub const std.rt.PROP_TAPE_MODE_FRESH: u8
```

Fresh uniform `Explore` tape.

<div class="ref-item" id="std-rt-PROP_TAPE_MODE_FRESH_BIASED"><a class="ref-name" href="#std-rt-PROP_TAPE_MODE_FRESH_BIASED">std.rt.PROP_TAPE_MODE_FRESH_BIASED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L600" target="_blank" rel="noopener" aria-label="std.rt.PROP_TAPE_MODE_FRESH_BIASED on GitHub">source ↗</a></div>

```blood sig
pub const std.rt.PROP_TAPE_MODE_FRESH_BIASED: u8
```

Fresh `Explore` tape with boundary bias enabled.

<div class="ref-item" id="std-rt-PROP_TAPE_MODE_REPLAY"><a class="ref-name" href="#std-rt-PROP_TAPE_MODE_REPLAY">std.rt.PROP_TAPE_MODE_REPLAY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L606" target="_blank" rel="noopener" aria-label="std.rt.PROP_TAPE_MODE_REPLAY on GitHub">source ↗</a></div>

```blood sig
pub const std.rt.PROP_TAPE_MODE_REPLAY: u8
```

Strict replay tape decoded from a `bt1_` token.

<div class="ref-item" id="std-rt-PROP_TAPE_MODE_ZEROS"><a class="ref-name" href="#std-rt-PROP_TAPE_MODE_ZEROS">std.rt.PROP_TAPE_MODE_ZEROS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L602" target="_blank" rel="noopener" aria-label="std.rt.PROP_TAPE_MODE_ZEROS on GitHub">source ↗</a></div>

```blood sig
pub const std.rt.PROP_TAPE_MODE_ZEROS: u8
```

Fresh `Explore` tape probing the all-zero choice tape.

<div class="ref-item" id="std-tape-PROP_SLOT_BYTES"><a class="ref-name" href="#std-tape-PROP_SLOT_BYTES">std.tape.PROP_SLOT_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L510" target="_blank" rel="noopener" aria-label="std.tape.PROP_SLOT_BYTES on GitHub">source ↗</a></div>

```blood sig
pub const std.tape.PROP_SLOT_BYTES: u64
```

Size in bytes of the little-endian progress-slot record.

<div class="ref-item" id="std-tape-PROP_SLOT_FLAG_ZERO_PROBE"><a class="ref-name" href="#std-tape-PROP_SLOT_FLAG_ZERO_PROBE">std.tape.PROP_SLOT_FLAG_ZERO_PROBE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L516" target="_blank" rel="noopener" aria-label="std.tape.PROP_SLOT_FLAG_ZERO_PROBE on GitHub">source ↗</a></div>

```blood sig
pub const std.tape.PROP_SLOT_FLAG_ZERO_PROBE: u8
```

Flag bit recording that the zero-probe trial ran.

<div class="ref-item" id="std-tape-PROP_SLOT_KIND_ACTIVE"><a class="ref-name" href="#std-tape-PROP_SLOT_KIND_ACTIVE">std.tape.PROP_SLOT_KIND_ACTIVE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L512" target="_blank" rel="noopener" aria-label="std.tape.PROP_SLOT_KIND_ACTIVE on GitHub">source ↗</a></div>

```blood sig
pub const std.tape.PROP_SLOT_KIND_ACTIVE: u8
```

Kind byte for an in-progress property trial.

<div class="ref-item" id="std-tape-PROP_SLOT_KIND_DONE"><a class="ref-name" href="#std-tape-PROP_SLOT_KIND_DONE">std.tape.PROP_SLOT_KIND_DONE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L514" target="_blank" rel="noopener" aria-label="std.tape.PROP_SLOT_KIND_DONE on GitHub">source ↗</a></div>

```blood sig
pub const std.tape.PROP_SLOT_KIND_DONE: u8
```

Kind byte for a completed property campaign.

<div class="ref-item" id="std-tape-PROP_SLOT_MAGIC"><a class="ref-name" href="#std-tape-PROP_SLOT_MAGIC">std.tape.PROP_SLOT_MAGIC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L506" target="_blank" rel="noopener" aria-label="std.tape.PROP_SLOT_MAGIC on GitHub">source ↗</a></div>

```blood sig
pub const std.tape.PROP_SLOT_MAGIC: u64
```

Magic word at byte 0 of a 64-byte property-test progress slot: little-endian encoding of
ASCII `BLDPSLOT`.

<div class="ref-item" id="std-tape-PROP_SLOT_VERSION"><a class="ref-name" href="#std-tape-PROP_SLOT_VERSION">std.tape.PROP_SLOT_VERSION</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L508" target="_blank" rel="noopener" aria-label="std.tape.PROP_SLOT_VERSION on GitHub">source ↗</a></div>

```blood sig
pub const std.tape.PROP_SLOT_VERSION: u32
```

Format version stored in bits 32..64 of the meta word of a progress slot.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-parse_token_u64"><a class="ref-name" href="#std-parse_token_u64">std.parse_token_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L474" target="_blank" rel="noopener" aria-label="std.parse_token_u64 on GitHub">source ↗</a></div>

```blood sig
fn std.parse_token_u64(token: str, start: u64, end: u64) -> u64 fails { std.Malformed, std.Overflow }
```

Reads a `bt1_` replay token back: anything that is not a `bt1_` token, or not the payload's
shape, or not decimal where a number must be, fails `std.Malformed` at the byte that
betrayed it.

<div class="ref-item" id="std-rt-prop_slot_close"><a class="ref-name" href="#std-rt-prop_slot_close">std.rt.prop_slot_close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L789" target="_blank" rel="noopener" aria-label="std.rt.prop_slot_close on GitHub">source ↗</a></div>

```blood sig
pub fn std.rt.prop_slot_close(handle: u64)
```

Closes the boxed descriptor at `handle`, frees its cell, and ignores close errors. `0u64` is a
safe no-op; any non-zero `handle` must be a live, uniquely owned handle returned by
`std.rt.prop_slot_open` and must never be reused or closed again afterward.

<div class="ref-item" id="std-rt-prop_slot_open"><a class="ref-name" href="#std-rt-prop_slot_open">std.rt.prop_slot_open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L722" target="_blank" rel="noopener" aria-label="std.rt.prop_slot_open on GitHub">source ↗</a></div>

```blood sig
pub fn std.rt.prop_slot_open(path_cstr: u64) -> u64
```

Opens (creating or truncating) the progress-slot file named by the readable NUL-terminated
C-string at `path_cstr`, returning an opaque heap-boxed `std.os.Fd` handle or `0u64` on any
error. `path_cstr` must point to a readable NUL-terminated non-empty path; opening uses
`O_NOFOLLOW`, so a final-component symlink is never truncated. A returned non-zero handle is
uniquely owned and must be closed at most once via `std.rt.prop_slot_close`.

<div class="ref-item" id="std-rt-prop_slot_write"><a class="ref-name" href="#std-rt-prop_slot_write">std.rt.prop_slot_write</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L738" target="_blank" rel="noopener" aria-label="std.rt.prop_slot_write on GitHub">source ↗</a></div>

```blood sig
pub fn std.rt.prop_slot_write(handle: u64, kind: u8, flags: u8, nonce: u64, trial: u64, seed: u64, accepted: u64, rejected: u64) -> u8
```

Writes one 64-byte `PropSlot` at offset `0` of the open slot `handle`. Returns `0u8` when all
64 bytes are written, else `1u8` for a null handle, invalid `kind`/`flags`, or short or failed
write; the boxed descriptor stays owned by `handle` in every case. Any non-zero `handle` must
be a live, uniquely owned handle returned by `std.rt.prop_slot_open`.

<div class="ref-item" id="std-rt-prop_tape_close"><a class="ref-name" href="#std-rt-prop_tape_close">std.rt.prop_tape_close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L708" target="_blank" rel="noopener" aria-label="std.rt.prop_tape_close on GitHub">source ↗</a></div>

```blood sig
pub fn std.rt.prop_tape_close(ptr: u64) -> u8
```

Moves the `std.Tape` out of its heap cell, reads its rejection mark, frees the cell, drops the
tape, and returns `1u8` when the rejection mark was set else `0u8`. `0u64` is a safe no-op
returning `0u8`; any non-zero `ptr` must be a live, uniquely owned handle returned by
`std.rt.prop_tape_open` and must never be reused or closed again afterward.

<div class="ref-item" id="std-rt-prop_tape_open"><a class="ref-name" href="#std-rt-prop_tape_open">std.rt.prop_tape_open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L668" target="_blank" rel="noopener" aria-label="std.rt.prop_tape_open on GitHub">source ↗</a></div>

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

<div class="ref-item" id="std-Tape-assume"><a class="ref-name" href="#std-Tape-assume">std.Tape.assume</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L365" target="_blank" rel="noopener" aria-label="std.Tape.assume on GitHub">source ↗</a></div>

```blood sig
pub fn std.Tape.assume(mut t: std.Tape, cond: bool)
```

Marks this run as rejected when `cond` is `false`.

<div class="ref-item" id="std-Tape-bool"><a class="ref-name" href="#std-Tape-bool">std.Tape.bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L371" target="_blank" rel="noopener" aria-label="std.Tape.bool on GitHub">source ↗</a></div>

```blood sig
pub fn std.Tape.bool(mut t: std.Tape) -> bool
```

Draws a boolean choice (`false` for `0`, `true` for `1`), matching `std.Draw for bool`.

<div class="ref-item" id="std-tape-check_exact"><a class="ref-name" href="#std-tape-check_exact">std.tape.check_exact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L138" target="_blank" rel="noopener" aria-label="std.tape.check_exact on GitHub">source ↗</a></div>

```blood sig
pub fn std.tape.check_exact(t: std.Tape) -> Option<str>
```

Why a strict replay no longer matches its witness, in one sentence; None when it read it exactly.

<div class="ref-item" id="std-tape-decode_token"><a class="ref-name" href="#std-tape-decode_token">std.tape.decode_token</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L483" target="_blank" rel="noopener" aria-label="std.tape.decode_token on GitHub">source ↗</a></div>

```blood sig
pub fn std.tape.decode_token(token: str) -> std.tape.Replay fails { std.Malformed, std.Overflow }
```

<div class="ref-item" id="std-tape-delete_span"><a class="ref-name" href="#std-tape-delete_span">std.tape.delete_span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L425" target="_blank" rel="noopener" aria-label="std.tape.delete_span on GitHub">source ↗</a></div>

```blood sig
pub fn std.tape.delete_span(draws: Vec<u64>, s: std.tape.Span) -> Vec<u64>
```

`draws` without the span `s`, with the length draw at `s.len_slot` stepped down by the one
element removed: one shrink candidate. An inverted span (`s.start > s.end`), one ending past
the record (`s.end > n`), or one enclosing its own length slot (`s.start <= s.len_slot &&
s.len_slot < s.end`), names no valid element deletion: it deletes nothing and leaves
`len_slot` alone. A zero-width span at the record's end is still real (`s.start == s.end` for
an element that drew nothing), so it steps the length down without dropping a slot.

<div class="ref-item" id="std-Tape-draw_limit_hit"><a class="ref-name" href="#std-Tape-draw_limit_hit">std.Tape.draw_limit_hit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L80" target="_blank" rel="noopener" aria-label="std.Tape.draw_limit_hit on GitHub">source ↗</a></div>

```blood sig
pub fn std.Tape.draw_limit_hit(mut t: std.Tape) -> bool
```

Whether the next draw on `t` would reach or pass its configured draw limit.
Call only immediately before attempting another draw; returning `true` marks
`t.draw_limit_triggered` so strict shrinkers do not adopt a cooperatively truncated run.

<div class="ref-item" id="std-Tape-drift"><a class="ref-name" href="#std-Tape-drift">std.Tape.drift</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L178" target="_blank" rel="noopener" aria-label="std.Tape.drift on GitHub">source ↗</a></div>

```blood sig
pub fn std.Tape.drift(mut t: std.Tape, width: u64)
```

Notes the first draw a strict replay could not honor; a clamping tape notes nothing.

<div class="ref-item" id="std-Tape-enter"><a class="ref-name" href="#std-Tape-enter">std.Tape.enter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L342" target="_blank" rel="noopener" aria-label="std.Tape.enter on GitHub">source ↗</a></div>

```blood sig
pub fn std.Tape.enter(mut t: std.Tape) -> bool
```

Draws whether to enter a nested value: choice `0` skips and `1` enters (stepping `depth` up;
a `leave` steps it back). Keeping `0` as the skip choice matches the zero-is-simplest rule so
nested structures shrink away whole and an all-zero tape does not recurse.

<div class="ref-item" id="std-tape-fresh"><a class="ref-name" href="#std-tape-fresh">std.tape.fresh</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L92" target="_blank" rel="noopener" aria-label="std.tape.fresh on GitHub">source ↗</a></div>

```blood sig
pub fn std.tape.fresh(seed: u64) -> std.Tape
```

A fresh tape drawing from the seeded stream: every run with the same seed makes the same
choices, so a found failure can be reproduced exactly. All draws stay 100% uniform
(`bias_edges` defaults to `false`).

<div class="ref-item" id="std-tape-fresh_biased"><a class="ref-name" href="#std-tape-fresh_biased">std.tape.fresh_biased</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L103" target="_blank" rel="noopener" aria-label="std.tape.fresh_biased on GitHub">source ↗</a></div>

```blood sig
pub fn std.tape.fresh_biased(seed: u64) -> std.Tape
```

A fresh tape that adds opt-in boundary bias on fresh `Explore` span draws: `uint_span` and
`int_span` snap to boundary edges one time in eight. `pick`, `pick_any` and past-record
shrink draws stay uniform. Used by default by `blood test` for `prop` runs after attempt 0
(and for non-default, non-replay `prop` runs); `std.tape.fresh` stays uniform.
`bias_edges` is a defaulted bookkeeping field (`false` in `fresh`). VM materialization mirrors
`bias_edges`, `zeros_only`, and `tracing` one-way from the host tape on entry
(see `tape_materialize` in `compiler/eval/vm_fibers.blood`).

<div class="ref-item" id="std-Tape-int_span"><a class="ref-name" href="#std-Tape-int_span">std.Tape.int_span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L308" target="_blank" rel="noopener" aria-label="std.Tape.int_span on GitHub">source ↗</a></div>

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

<div class="ref-item" id="std-Tape-leave"><a class="ref-name" href="#std-Tape-leave">std.Tape.leave</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L353" target="_blank" rel="noopener" aria-label="std.Tape.leave on GitHub">source ↗</a></div>

```blood sig
pub fn std.Tape.leave(mut t: std.Tape)
```

Steps back out of a nested value; a leave without an enter stays at depth 0.

<div class="ref-item" id="std-Tape-mark"><a class="ref-name" href="#std-Tape-mark">std.Tape.mark</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L398" target="_blank" rel="noopener" aria-label="std.Tape.mark on GitHub">source ↗</a></div>

```blood sig
pub fn std.Tape.mark(mut t: std.Tape, len_slot: u64, start: u64)
```

Records that slots `start..(the tape's cursor)` are the draws of one element of the collection
whose length was drawn at slot `len_slot`, so a later shrink can delete that element in one
try and step the length down with it.

<div class="ref-item" id="std-Tape-pick"><a class="ref-name" href="#std-Tape-pick">std.Tape.pick</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L154" target="_blank" rel="noopener" aria-label="std.Tape.pick on GitHub">source ↗</a></div>

```blood sig
pub fn std.Tape.pick(mut t: std.Tape, n: u64) -> u64 requires n >= 1
```

One recorded choice among `0..n`: a recorded draw is replayed (a recorded draw past its width
reads as choice `0`, the simplest), and a draw past the record is drawn uniformly from the
stream and recorded — but a strict replay notes the drift and reads `0` instead of inventing
a choice. On a fresh draw, a `zeros_only` `Explore` tape records and returns `0`. Boundary
bias is opt-in through `fresh_biased` and applies only in `pick_span_off`, never here.

<div class="ref-item" id="std-tape-prop_slot_decode"><a class="ref-name" href="#std-tape-prop_slot_decode">std.tape.prop_slot_decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L559" target="_blank" rel="noopener" aria-label="std.tape.prop_slot_decode on GitHub">source ↗</a></div>

```blood sig
pub fn std.tape.prop_slot_decode(bytes: [u8]) -> std.tape.PropSlot fails { std.Malformed }
```

Decodes one 64-byte progress slot, checking its length, magic, checksum, version, reserved
bits, flags, and kind. Any malformed byte fails `std.Malformed` at the offending byte offset.

<div class="ref-item" id="std-tape-prop_slot_encode"><a class="ref-name" href="#std-tape-prop_slot_encode">std.tape.prop_slot_encode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L537" target="_blank" rel="noopener" aria-label="std.tape.prop_slot_encode on GitHub">source ↗</a></div>

```blood sig
pub fn std.tape.prop_slot_encode(slot: std.tape.PropSlot) -> [u8; 64]
```

Encodes `slot` as 64 little-endian bytes: magic, meta (version, flags, kind), nonce, trial,
seed, accepted, rejected, and a `mix64(fnv1a(...))` checksum over the first 56 bytes.

<div class="ref-item" id="std-Tape-reject"><a class="ref-name" href="#std-Tape-reject">std.Tape.reject</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L359" target="_blank" rel="noopener" aria-label="std.Tape.reject on GitHub">source ↗</a></div>

```blood sig
pub fn std.Tape.reject(mut t: std.Tape)
```

Marks this run as rejected: the value being drawn came out too big to be worth reporting, so
the runner treats the tape as not failing and saves nothing for it.

<div class="ref-item" id="std-tape-replace_slot"><a class="ref-name" href="#std-tape-replace_slot">std.tape.replace_slot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L413" target="_blank" rel="noopener" aria-label="std.tape.replace_slot on GitHub">source ↗</a></div>

```blood sig
pub fn std.tape.replace_slot(draws: Vec<u64>, at: u64, v: u64) -> Vec<u64>
```

`draws` with slot `at` replaced by `v`: one shrink candidate.

<div class="ref-item" id="std-tape-replay_token"><a class="ref-name" href="#std-tape-replay_token">std.tape.replay_token</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L462" target="_blank" rel="noopener" aria-label="std.tape.replay_token on GitHub">source ↗</a></div>

```blood sig
pub fn std.tape.replay_token(name: str, seed: u64, draws: Vec<u64>) -> str
```

The replay token for one found failure: `bt1_`, the suite's byte length, the suite, the seed
that found the bug, and the tape's draws, all decimal with `_` between. The length prefix lets a
suite name hold `_` or `-` and still split unambiguously.

<div class="ref-item" id="std-Tape-replaying"><a class="ref-name" href="#std-Tape-replaying">std.Tape.replaying</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L126" target="_blank" rel="noopener" aria-label="std.Tape.replaying on GitHub">source ↗</a></div>

```blood sig
pub fn std.Tape.replaying(draws: Vec<u64>) -> std.Tape
```

A tape that replays `draws` exactly: recorded draws are read in order, and any draw past the
record comes from the seeded stream at seed 0, so a truncated tape still runs deterministically.
Borrows the draws and copies them once into the tape's own record: the tape owns its record,
because a run past the record appends to it, while the caller keeps its candidate list — two
owners of one list, one of them recording, so the copy is inherent.

<div class="ref-item" id="std-Tape-replaying_strict"><a class="ref-name" href="#std-Tape-replaying_strict">std.Tape.replaying_strict</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L133" target="_blank" rel="noopener" aria-label="std.Tape.replaying_strict on GitHub">source ↗</a></div>

```blood sig
pub fn std.Tape.replaying_strict(draws: Vec<u64>) -> std.Tape
```

A tape that replays `draws` exactly: a draw past its width, a draw past the record, or a draw
the run leaves unread is a drift `check_exact` names, so a `bt1_` witness that no longer
matches the run is refused instead of silently taking another branch. `replaying` still clamps.

<div class="ref-item" id="std-Tape-set_draw_limit"><a class="ref-name" href="#std-Tape-set_draw_limit">std.Tape.set_draw_limit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L72" target="_blank" rel="noopener" aria-label="std.Tape.set_draw_limit on GitHub">source ↗</a></div>

```blood sig
pub fn std.Tape.set_draw_limit(mut t: std.Tape, limit: u64)
```

Sets an upper bound on EOF recording for `StrictReplay` (`0` disables the limit).

<div class="ref-item" id="std-Tape-set_tracing"><a class="ref-name" href="#std-Tape-set_tracing">std.Tape.set_tracing</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L377" target="_blank" rel="noopener" aria-label="std.Tape.set_tracing on GitHub">source ↗</a></div>

```blood sig
pub fn std.Tape.set_tracing(mut t: std.Tape, enabled: bool)
```

Enables or disables `std.Tape.show` witness-note recording without clearing earlier notes.

<div class="ref-item" id="std-tape-shortlex_lt"><a class="ref-name" href="#std-tape-shortlex_lt">std.tape.shortlex_lt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L443" target="_blank" rel="noopener" aria-label="std.tape.shortlex_lt on GitHub">source ↗</a></div>

```blood sig
pub fn std.tape.shortlex_lt(cand: Vec<u64>, best: Vec<u64>) -> bool
```

Strict ShortLex order on draw sequences: `cand` is strictly smaller than `best` when it is
shorter, or equal length and lexicographically smaller at the first differing slot.

<div class="ref-item" id="std-Tape-show"><a class="ref-name" href="#std-Tape-show">std.Tape.show</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L389" target="_blank" rel="noopener" aria-label="std.Tape.show on GitHub">source ↗</a></div>

```blood sig
pub fn std.Tape.show<T: std.Show>(mut t: std.Tape, name: str, value: T)
```

Records `(name, value)` as a witness note when `t.tracing` is `true`; does nothing and
performs no formatting or allocation when `t.tracing` is `false`.

<div class="ref-item" id="std-Tape-step_in"><a class="ref-name" href="#std-Tape-step_in">std.Tape.step_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L349" target="_blank" rel="noopener" aria-label="std.Tape.step_in on GitHub">source ↗</a></div>

```blood sig
pub fn std.Tape.step_in(mut t: std.Tape)
```

Steps the nesting depth up by one without drawing a choice, paired with `leave`.

<div class="ref-item" id="std-Tape-trace"><a class="ref-name" href="#std-Tape-trace">std.Tape.trace</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L383" target="_blank" rel="noopener" aria-label="std.Tape.trace on GitHub">source ↗</a></div>

```blood sig
pub fn std.Tape.trace(t: std.Tape) -> [std.tape.Note]
```

Returns a read-only slice of the witness notes recorded on `t` so far, in call order.

<div class="ref-item" id="std-Tape-uint_span"><a class="ref-name" href="#std-Tape-uint_span">std.Tape.uint_span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L292" target="_blank" rel="noopener" aria-label="std.Tape.uint_span on GitHub">source ↗</a></div>

```blood sig
pub fn std.Tape.uint_span(mut t: std.Tape, lo: u64, hi: u64) -> u64 requires lo <= hi
```

A choice in `lo..=hi`, both ends included, through one draw (overflow-safe across full `u64`).
Raw draw `0` maps to `lo`. On a `fresh_biased` tape, fresh `Explore` draws with `span >= 2`
(at least three values) snap to boundary edges one time in eight; `fresh` stays 100% uniform.
No optional zero-crossing nearer-endpoint edge applies here.

<div class="ref-item" id="std-Tape-used_draws"><a class="ref-name" href="#std-Tape-used_draws">std.Tape.used_draws</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L404" target="_blank" rel="noopener" aria-label="std.Tape.used_draws on GitHub">source ↗</a></div>

```blood sig
pub fn std.Tape.used_draws(t: std.Tape) -> Vec<u64>
```

The draws the run actually read (`0..min(t.at, t.draws.len())`), so a witness never carries an
unread tail.

<div class="ref-item" id="std-tape-zeros"><a class="ref-name" href="#std-tape-zeros">std.tape.zeros</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/tape.blood#L117" target="_blank" rel="noopener" aria-label="std.tape.zeros on GitHub">source ↗</a></div>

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
tape on entry (see `tape_materialize` in `compiler/eval/vm_fibers.blood`).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="std-tape-Eq_for_Note">std.Eq for std.tape.Note</code> <code id="std-tape-Eq_for_PropSlot">std.Eq for std.tape.PropSlot</code> <code id="std-tape-Eq_for_PropSlotKind">std.Eq for std.tape.PropSlotKind</code> <code id="std-tape-Show_for_Note">std.Show for std.tape.Note</code> <code id="std-tape-Show_for_PropSlot">std.Show for std.tape.PropSlot</code> <code id="std-tape-Show_for_PropSlotKind">std.Show for std.tape.PropSlotKind</code></p>


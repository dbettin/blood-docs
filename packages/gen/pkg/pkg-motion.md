---
title: motion
description: Springs, easing curves and sequences. 106 public items.
---

```sh
blood pkg add motion
```

This page has the README from [pkg/motion](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/motion) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Pure-Blood, zero-FFI motion primitives reusable across UI, terminal apps, games
and WASM. `caps: []`, no dependencies and no `unsafe`; every file is namespace `motion`.

| File | Holds |
|---|---|
| `motion.blood` | `Spring`, `Token`, `TAU`, `omega`, `zeta`, `flat`, and the sprung `Value` (`rest`, `retarget`, `moving`, `advance`) |
| `spring.blood` | Closed-form `Pose`, `Form`, `Segment`, `segment`, `pose`, `sample`, `retarget_at`, `settle_within`, `settle_after`, `settling`, `MAX_SETTLE` |
| `motion_tokens.blood` | Designer spring tokens (`INSTANT` through `CAMERA`), generated from the motion-preset source |
| `ease.blood` | Analytic `Ease` curves, presets (`snap`, `whip`, `glide`, `crisp`, `exit`), `ease_eval`, `ease_at`, and eased windows |
| `flow.blood` | Measured `Reach` paths (`Knot`, `Mark`) and `Pulse` timing, with `FlowError` |
| `odometer.blood` | Continuous decimal `Odometer` (`Odometer.Wheel`, `Odometer.Faces`) |

```blood show
let s = motion.POP.enter
let v = motion.rest(0.0)
motion.retarget(mut v, 100.0)
let moving = motion.advance(mut v, s, 1.0 / 60.0, 0.5)
let u = motion.snap_window(t_ns, start_ns, dur_ns)
```

`motion.blood`, `spring.blood` and `motion_tokens.blood` are the shared spring types, fields and
token values used directly by `pkg/ui` and other callers. `spring.blood` is the
closed form for every damping regime; a `Pose` is a pure function of elapsed seconds, and a
retarget starts a new segment from the exact current position and velocity. `ease.blood` mirrors
the standalone `ease.blood` kernel with a local `clamp01` and `ramp` so it has no dependency on
`ui` or the rest of `motion`. `flow.blood` mirrors the standalone `flow.blood` kernel with a local
one-variant `FlowError.Timeline`. Tests live in `motion_tests.blood`, `ease_slope_tests.blood`,
`flow_interp_tests.blood`, and `odometer_tests.blood`.

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="motion-Knot"><a class="ref-name" href="#motion-Knot">motion.Knot</a><a class="ref-of" href="#of-motion-Knot">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/flow.blood#L20" target="_blank" rel="noopener" title="motion.Knot on GitHub">pkg/motion/flow.blood ↗</a></div>

```blood sig
pub struct motion.Knot { x: f32, y: f32, radius: f32, drag: f32 }
```

Radius is in drawing units. Drag multiplies distance: 2 takes twice as
long to traverse as 1. Use 1 everywhere for ordinary arc length.

<div class="ref-members" id="of-motion-Knot">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="motion-Knot-start" data-of="motion.Knot"><a class="ref-name" href="#motion-Knot-start">motion.Knot.start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/flow.blood#L31" target="_blank" rel="noopener" title="motion.Knot.start on GitHub">pkg/motion/flow.blood ↗</a></div>

```blood sig
pub fn motion.Knot.start(site: Knot) -> Mark
```

</div>

<div class="ref-item" id="motion-Mark"><a class="ref-name" href="#motion-Mark">motion.Mark</a><a class="ref-of" href="#of-motion-Mark">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/flow.blood#L28" target="_blank" rel="noopener" title="motion.Mark on GitHub">pkg/motion/flow.blood ↗</a></div>

```blood sig
pub struct motion.Mark { site: Knot, distance: f32 }
```

<div class="ref-members" id="of-motion-Mark">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="motion-Mark-fork" data-of="motion.Mark"><a class="ref-name" href="#motion-Mark-fork">motion.Mark.fork</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/flow.blood#L34" target="_blank" rel="noopener" title="motion.Mark.fork on GitHub">pkg/motion/flow.blood ↗</a></div>

```blood sig
pub fn motion.Mark.fork(m: Mark, radius: f32) -> Mark
```

Start a narrower branch on exactly the same clock.

<div class="ref-item" id="motion-Mark-through" data-of="motion.Mark"><a class="ref-name" href="#motion-Mark-through">motion.Mark.through</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/flow.blood#L105" target="_blank" rel="noopener" title="motion.Mark.through on GitHub">pkg/motion/flow.blood ↗</a></div>

```blood sig
pub fn motion.Mark.through(m: Mark, guides: [Knot]) -> Reach fails { FlowError }
```

</div>

<div class="ref-item" id="motion-Odometer"><a class="ref-name" href="#motion-Odometer">motion.Odometer</a><a class="ref-of" href="#of-motion-Odometer">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/odometer.blood#L15" target="_blank" rel="noopener" title="motion.Odometer on GitHub">pkg/motion/odometer.blood ↗</a></div>

```blood sig
pub struct motion.Odometer
```

`wheels()[0]` is the units place, independent of how many columns are on
screen. The formatted value is also available as one string via `label()`.

<div class="ref-members" id="of-motion-Odometer">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="motion-Odometer-advance" data-of="motion.Odometer"><a class="ref-name" href="#motion-Odometer-advance">motion.Odometer.advance</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/odometer.blood#L235" target="_blank" rel="noopener" title="motion.Odometer.advance on GitHub">pkg/motion/odometer.blood ↗</a></div>

```blood sig
pub fn motion.Odometer.advance(mut o: Odometer, dt: f32) -> bool
```

Advances every wheel by `dt` seconds (non-positive or non-finite `dt` advances by `0.0`).
Returns `is_moving()` after the step.

<div class="ref-item" id="motion-Odometer-finish" data-of="motion.Odometer"><a class="ref-name" href="#motion-Odometer-finish">motion.Odometer.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/odometer.blood#L184" target="_blank" rel="noopener" title="motion.Odometer.finish on GitHub">pkg/motion/odometer.blood ↗</a></div>

```blood sig
pub fn motion.Odometer.finish(mut o: Odometer, span: f32)
```

A final sample is special: a continuously updating producer has stopped.
Drop unseen full laps and brake into the nearest forward copy in `span`
seconds. Leave quiet, already-arrived wheels alone.

<div class="ref-item" id="motion-Odometer-is_moving" data-of="motion.Odometer"><a class="ref-name" href="#motion-Odometer-is_moving">motion.Odometer.is_moving</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/odometer.blood#L97" target="_blank" rel="noopener" title="motion.Odometer.is_moving on GitHub">pkg/motion/odometer.blood ↗</a></div>

```blood sig
pub fn motion.Odometer.is_moving(o: Odometer) -> bool
```

Returns whether any wheel is still moving, delayed, or braking.

<div class="ref-item" id="motion-Odometer-label" data-of="motion.Odometer"><a class="ref-name" href="#motion-Odometer-label">motion.Odometer.label</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/odometer.blood#L91" target="_blank" rel="noopener" title="motion.Odometer.label on GitHub">pkg/motion/odometer.blood ↗</a></div>

```blood sig
pub fn motion.Odometer.label(o: Odometer) -> view str from { o }
```

Decimal text of the current target value.

<div class="ref-item" id="motion-Odometer-new" data-of="motion.Odometer"><a class="ref-name" href="#motion-Odometer-new">motion.Odometer.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/odometer.blood#L58" target="_blank" rel="noopener" title="motion.Odometer.new on GitHub">pkg/motion/odometer.blood ↗</a></div>

```blood sig
pub fn motion.Odometer.new(value: u64, columns: u64, duration: f32) -> Option<Odometer>
```

Builds an odometer resting at `value` across `columns` decimal places, with `duration` in
seconds (advancing with `Spring { duration: duration * 0.62831853, bounce: 0.0 }`; `omega`
clamps scaled durations below `0.01` s, i.e. `duration` below `~0.0159` s, up to `0.01` s).
Returns `.None` when `columns` is outside `1..=20`, `value` needs more than `columns` decimal
digits, or `duration` is outside `[0.01, 10.0]` (including `NaN` and infinities).

<div class="ref-item" id="motion-Odometer-set" data-of="motion.Odometer"><a class="ref-name" href="#motion-Odometer-set">motion.Odometer.set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/odometer.blood#L147" target="_blank" rel="noopener" title="motion.Odometer.set on GitHub">pkg/motion/odometer.blood ↗</a></div>

```blood sig
pub fn motion.Odometer.set(mut o: Odometer, value: u64, reduced: bool) -> bool
```

Retarget without dropping either position or velocity. A carry starts
all existing columns on the same tick. Only new places cascade in.

<div class="ref-item" id="motion-Odometer-target" data-of="motion.Odometer"><a class="ref-name" href="#motion-Odometer-target">motion.Odometer.target</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/odometer.blood#L94" target="_blank" rel="noopener" title="motion.Odometer.target on GitHub">pkg/motion/odometer.blood ↗</a></div>

```blood sig
pub fn motion.Odometer.target(o: Odometer) -> u64
```

Current target value.

<div class="ref-item" id="motion-Odometer-update" data-of="motion.Odometer"><a class="ref-name" href="#motion-Odometer-update">motion.Odometer.update</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/odometer.blood#L250" target="_blank" rel="noopener" title="motion.Odometer.update on GitHub">pkg/motion/odometer.blood ↗</a></div>

```blood sig
pub fn motion.Odometer.update(mut o: Odometer, value: u64, dt: f32, reduced: bool) -> bool
```

Retarget to `value` and advance by `dt` seconds. Returns whether any wheel
is still moving; with `reduced` set, wheels snap immediately.

<div class="ref-item" id="motion-Odometer-wheels" data-of="motion.Odometer"><a class="ref-name" href="#motion-Odometer-wheels">motion.Odometer.wheels</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/odometer.blood#L88" target="_blank" rel="noopener" title="motion.Odometer.wheels on GitHub">pkg/motion/odometer.blood ↗</a></div>

```blood sig
pub fn motion.Odometer.wheels(o: Odometer) -> [Odometer.Wheel] from { o }
```

Read-only view of the digit wheels, with index `0` as the units place.

<div class="ref-item" id="motion-Odometer-with_spring" data-of="motion.Odometer"><a class="ref-name" href="#motion-Odometer-with_spring">motion.Odometer.with_spring</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/odometer.blood#L82" target="_blank" rel="noopener" title="motion.Odometer.with_spring on GitHub">pkg/motion/odometer.blood ↗</a></div>

```blood sig
pub fn motion.Odometer.with_spring(value: u64, columns: u64, spring: Spring) -> Option<Odometer>
```

Same wheels and `.None` bounds as `Odometer.new` (checked against `spring.duration`), but
advancing uses `spring` without duration scaling. `spring.bounce` follows `Spring`'s clamping
contract (`[-0.999, 0.999]`, `NaN` to `0.0`).

</div>

<div class="ref-item" id="motion-Odometer-Faces"><a class="ref-name" href="#motion-Odometer-Faces">motion.Odometer.Faces</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/odometer.blood#L35" target="_blank" rel="noopener" title="motion.Odometer.Faces on GitHub">pkg/motion/odometer.blood ↗</a></div>

```blood sig
pub struct motion.Odometer.Faces { first: u64, second: u64, fraction: f32, reveal: f32 }
```

The two adjacent decimal glyphs covering a wheel's window.

<div class="ref-item" id="motion-Odometer-Wheel"><a class="ref-name" href="#motion-Odometer-Wheel">motion.Odometer.Wheel</a><a class="ref-of" href="#of-motion-Odometer-Wheel">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/odometer.blood#L26" target="_blank" rel="noopener" title="motion.Odometer.Wheel on GitHub">pkg/motion/odometer.blood ↗</a></div>

```blood sig
pub struct motion.Odometer.Wheel { phase: motion.Value, reveal: motion.Value, delay: f32, .. }
```

One decimal digit column of an `Odometer`.

<div class="ref-members" id="of-motion-Odometer-Wheel">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="motion-Odometer-Wheel-faces" data-of="motion.Odometer.Wheel"><a class="ref-name" href="#motion-Odometer-Wheel-faces">motion.Odometer.Wheel.faces</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/odometer.blood#L256" target="_blank" rel="noopener" title="motion.Odometer.Wheel.faces on GitHub">pkg/motion/odometer.blood ↗</a></div>

```blood sig
pub fn motion.Odometer.Wheel.faces(w: Odometer.Wheel) -> Odometer.Faces
```

The two adjacent glyphs that cover the window. Works to the left of zero.

</div>

<div class="ref-item" id="motion-Pose"><a class="ref-name" href="#motion-Pose">motion.Pose</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/spring.blood#L13" target="_blank" rel="noopener" title="motion.Pose on GitHub">pkg/motion/spring.blood ↗</a></div>

```blood sig
pub struct motion.Pose { x: f32, v: f32 }
```

Where a sprung value is (`x`) and how fast it moves (`v`, units a second).

<div class="ref-item" id="motion-Pulse"><a class="ref-name" href="#motion-Pulse">motion.Pulse</a><a class="ref-of" href="#of-motion-Pulse">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/flow.blood#L140" target="_blank" rel="noopener" title="motion.Pulse on GitHub">pkg/motion/flow.blood ↗</a></div>

```blood sig
pub struct motion.Pulse
```

<div class="ref-members" id="of-motion-Pulse">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="motion-Pulse-at" data-of="motion.Pulse"><a class="ref-name" href="#motion-Pulse-at">motion.Pulse.at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/flow.blood#L162" target="_blank" rel="noopener" title="motion.Pulse.at on GitHub">pkg/motion/flow.blood ↗</a></div>

```blood sig
pub fn motion.Pulse.at(p: Pulse, seconds: f64) -> f32
```

<div class="ref-item" id="motion-Pulse-between" data-of="motion.Pulse"><a class="ref-name" href="#motion-Pulse-between">motion.Pulse.between</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/flow.blood#L152" target="_blank" rel="noopener" title="motion.Pulse.between on GitHub">pkg/motion/flow.blood ↗</a></div>

```blood sig
pub fn motion.Pulse.between(from: Mark, depart_s: f64, to: Mark, arrive_s: f64) -> Pulse fails { FlowError }
```

Fit to two crossings. Downstream and upstream arms can arrive at
different times while sharing a departure at their fork.

<div class="ref-item" id="motion-Pulse-cross" data-of="motion.Pulse"><a class="ref-name" href="#motion-Pulse-cross">motion.Pulse.cross</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/flow.blood#L143" target="_blank" rel="noopener" title="motion.Pulse.cross on GitHub">pkg/motion/flow.blood ↗</a></div>

```blood sig
pub fn motion.Pulse.cross(mark: Mark, at_s: f64, speed: f32) -> Pulse fails { FlowError }
```

The pulse crosses this mark at `at_s`. Negative speeds run upstream.

<div class="ref-item" id="motion-Pulse-speed" data-of="motion.Pulse"><a class="ref-name" href="#motion-Pulse-speed">motion.Pulse.speed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/flow.blood#L160" target="_blank" rel="noopener" title="motion.Pulse.speed on GitHub">pkg/motion/flow.blood ↗</a></div>

```blood sig
pub fn motion.Pulse.speed(p: Pulse) -> f32
```

<div class="ref-item" id="motion-Pulse-when" data-of="motion.Pulse"><a class="ref-name" href="#motion-Pulse-when">motion.Pulse.when</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/flow.blood#L166" target="_blank" rel="noopener" title="motion.Pulse.when on GitHub">pkg/motion/flow.blood ↗</a></div>

```blood sig
pub fn motion.Pulse.when(p: Pulse, mark: Mark) -> f64
```

</div>

<div class="ref-item" id="motion-Reach"><a class="ref-name" href="#motion-Reach">motion.Reach</a><a class="ref-of" href="#of-motion-Reach">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/flow.blood#L29" target="_blank" rel="noopener" title="motion.Reach on GitHub">pkg/motion/flow.blood ↗</a></div>

```blood sig
pub struct motion.Reach
```

<div class="ref-members" id="of-motion-Reach">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="motion-Reach-at" data-of="motion.Reach"><a class="ref-name" href="#motion-Reach-at">motion.Reach.at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/flow.blood#L116" target="_blank" rel="noopener" title="motion.Reach.at on GitHub">pkg/motion/flow.blood ↗</a></div>

```blood sig
pub fn motion.Reach.at(r: Reach, distance: f32) -> Mark
```

Clamp outside this branch. A camera can lead or trail the traveller
without inventing a position beyond the ends of the curve.

<div class="ref-item" id="motion-Reach-count" data-of="motion.Reach"><a class="ref-name" href="#motion-Reach-count">motion.Reach.count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/flow.blood#L111" target="_blank" rel="noopener" title="motion.Reach.count on GitHub">pkg/motion/flow.blood ↗</a></div>

```blood sig
pub fn motion.Reach.count(r: Reach) -> u64
```

<div class="ref-item" id="motion-Reach-first" data-of="motion.Reach"><a class="ref-name" href="#motion-Reach-first">motion.Reach.first</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/flow.blood#L109" target="_blank" rel="noopener" title="motion.Reach.first on GitHub">pkg/motion/flow.blood ↗</a></div>

```blood sig
pub fn motion.Reach.first(r: Reach) -> Mark
```

<div class="ref-item" id="motion-Reach-fraction" data-of="motion.Reach"><a class="ref-name" href="#motion-Reach-fraction">motion.Reach.fraction</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/flow.blood#L131" target="_blank" rel="noopener" title="motion.Reach.fraction on GitHub">pkg/motion/flow.blood ↗</a></div>

```blood sig
pub fn motion.Reach.fraction(r: Reach, t: f32) -> Mark
```

<div class="ref-item" id="motion-Reach-last" data-of="motion.Reach"><a class="ref-name" href="#motion-Reach-last">motion.Reach.last</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/flow.blood#L110" target="_blank" rel="noopener" title="motion.Reach.last on GitHub">pkg/motion/flow.blood ↗</a></div>

```blood sig
pub fn motion.Reach.last(r: Reach) -> Mark
```

<div class="ref-item" id="motion-Reach-mark" data-of="motion.Reach"><a class="ref-name" href="#motion-Reach-mark">motion.Reach.mark</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/flow.blood#L112" target="_blank" rel="noopener" title="motion.Reach.mark on GitHub">pkg/motion/flow.blood ↗</a></div>

```blood sig
pub fn motion.Reach.mark(r: Reach, i: u64) -> Mark
```

</div>

<div class="ref-item" id="motion-Segment"><a class="ref-name" href="#motion-Segment">motion.Segment</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/spring.blood#L33" target="_blank" rel="noopener" title="motion.Segment on GitHub">pkg/motion/spring.blood ↗</a></div>

```blood sig
pub struct motion.Segment { target: f32, x0: f32, v0: f32, form: Form }
```

One spring segment: it left `(x0, v0)` toward `target`, and `form` is the offset's closed form.

<div class="ref-item" id="motion-Spring"><a class="ref-name" href="#motion-Spring">motion.Spring</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/motion.blood#L11" target="_blank" rel="noopener" title="motion.Spring on GitHub">pkg/motion/motion.blood ↗</a></div>

```blood sig
pub struct motion.Spring { duration: f32, bounce: f32 }
```

A spring written as a designer writes one: it settles in about `duration` seconds; `bounce` 0 has no
overshoot. Mapping (SwiftUI, knobs): `duration` is clamped to `[0.01, 1.0e6]` (non-finite -> `0.01`),
`bounce` is clamped to `[-0.999, 0.999]` (NaN -> `0.0`), `omega = 2π / duration`, and
`zeta = 1 - bounce` for `bounce >= 0` or `1 / (1 + bounce)` for `bounce < 0`.

<div class="ref-item" id="motion-Token"><a class="ref-name" href="#motion-Token">motion.Token</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/motion.blood#L15" target="_blank" rel="noopener" title="motion.Token on GitHub">pkg/motion/motion.blood ↗</a></div>

```blood sig
pub struct motion.Token { enter: Spring, exit: Spring }
```

A named token: the spring in and the shorter one out.

<div class="ref-item" id="motion-Value"><a class="ref-name" href="#motion-Value">motion.Value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/motion.blood#L42" target="_blank" rel="noopener" title="motion.Value on GitHub">pkg/motion/motion.blood ↗</a></div>

```blood sig
pub struct motion.Value { x: f32, v: f32, to: f32 }
```

A sprung number: where it is drawn (`x`), how fast it moves (`v`) and where it is going.

<div class="ref-item" id="motion-WheelEase"><a class="ref-name" href="#motion-WheelEase">motion.WheelEase</a><a class="ref-of" href="#of-motion-WheelEase">15 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/wheel.blood#L178" target="_blank" rel="noopener" title="motion.WheelEase on GitHub">pkg/motion/wheel.blood ↗</a></div>

```blood sig
pub struct motion.WheelEase { from: f64, .. }
```

One notched wheel's ease from `from` to `to` (offsets in logical points), `t` seconds into its
current segment.

<div class="ref-members" id="of-motion-WheelEase">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="motion-WheelEase-advance" data-of="motion.WheelEase"><a class="ref-name" href="#motion-WheelEase-advance">motion.WheelEase.advance</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/wheel.blood#L346" target="_blank" rel="noopener" title="motion.WheelEase.advance on GitHub">pkg/motion/wheel.blood ↗</a></div>

```blood sig
pub fn motion.WheelEase.advance(mut e: WheelEase, dt: f64, catch_up: bool)
```

Advances the ease by `dt` seconds. Pass `std.f64.INFINITY` to land immediately (reduced motion).
When `catch_up` is true, a `fresh` ease ignores pre-notch catch-up time belonging to motion
that was already running. A `fresh` Bezier ease anchors its start time on its first real frame
(matching Chromium) and begins moving on the next frame; a `fresh` spring steps immediately on
its first real frame.

<div class="ref-item" id="motion-WheelEase-aimed_at_end" data-of="motion.WheelEase"><a class="ref-name" href="#motion-WheelEase-aimed_at_end">motion.WheelEase.aimed_at_end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/wheel.blood#L290" target="_blank" rel="noopener" title="motion.WheelEase.aimed_at_end on GitHub">pkg/motion/wheel.blood ↗</a></div>

```blood sig
pub fn motion.WheelEase.aimed_at_end(mut e: WheelEase, at_end: bool)
```

Marks whether the current target is the viewport's end.

<div class="ref-item" id="motion-WheelEase-applied" data-of="motion.WheelEase"><a class="ref-name" href="#motion-WheelEase-applied">motion.WheelEase.applied</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/wheel.blood#L258" target="_blank" rel="noopener" title="motion.WheelEase.applied on GitHub">pkg/motion/wheel.blood ↗</a></div>

```blood sig
pub fn motion.WheelEase.applied(mut e: WheelEase, offset: f64)
```

Records the offset the ease last placed the viewport at.

<div class="ref-item" id="motion-WheelEase-done" data-of="motion.WheelEase"><a class="ref-name" href="#motion-WheelEase-done">motion.WheelEase.done</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/wheel.blood#L333" target="_blank" rel="noopener" title="motion.WheelEase.done on GitHub">pkg/motion/wheel.blood ↗</a></div>

```blood sig
pub fn motion.WheelEase.done(e: WheelEase) -> bool
```

Whether the ease has reached its target.

<div class="ref-item" id="motion-WheelEase-duration" data-of="motion.WheelEase"><a class="ref-name" href="#motion-WheelEase-duration">motion.WheelEase.duration</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/wheel.blood#L270" target="_blank" rel="noopener" title="motion.WheelEase.duration on GitHub">pkg/motion/wheel.blood ↗</a></div>

```blood sig
pub fn motion.WheelEase.duration(e: WheelEase) -> f64
```

The active Bezier segment duration in seconds (`0.0` for spring curves or at rest).

<div class="ref-item" id="motion-WheelEase-ends_at_end" data-of="motion.WheelEase"><a class="ref-name" href="#motion-WheelEase-ends_at_end">motion.WheelEase.ends_at_end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/wheel.blood#L285" target="_blank" rel="noopener" title="motion.WheelEase.ends_at_end on GitHub">pkg/motion/wheel.blood ↗</a></div>

```blood sig
pub fn motion.WheelEase.ends_at_end(e: WheelEase) -> bool
```

Whether the notch that set the current target aimed at the viewport's end.

<div class="ref-item" id="motion-WheelEase-follow" data-of="motion.WheelEase"><a class="ref-name" href="#motion-WheelEase-follow">motion.WheelEase.follow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/wheel.blood#L246" target="_blank" rel="noopener" title="motion.WheelEase.follow on GitHub">pkg/motion/wheel.blood ↗</a></div>

```blood sig
pub fn motion.WheelEase.follow(mut e: WheelEase, offset: f64)
```

Shifts the entire ease by any external viewport adjustment since `applied` was last recorded
(Chromium's `ApplyAdjustment`), so content anchored under the reader does not jump back.

<div class="ref-item" id="motion-WheelEase-is_fresh" data-of="motion.WheelEase"><a class="ref-name" href="#motion-WheelEase-is_fresh">motion.WheelEase.is_fresh</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/wheel.blood#L280" target="_blank" rel="noopener" title="motion.WheelEase.is_fresh on GitHub">pkg/motion/wheel.blood ↗</a></div>

```blood sig
pub fn motion.WheelEase.is_fresh(e: WheelEase) -> bool
```

Whether the ease is still waiting for its first non-catch-up frame to anchor its start time.

<div class="ref-item" id="motion-WheelEase-new" data-of="motion.WheelEase"><a class="ref-name" href="#motion-WheelEase-new">motion.WheelEase.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/wheel.blood#L193" target="_blank" rel="noopener" title="motion.WheelEase.new on GitHub">pkg/motion/wheel.blood ↗</a></div>

```blood sig
pub fn motion.WheelEase.new(from: f64, to: f64, scale: f64, curve: WheelCurve) -> WheelEase
```

Starts an ease from `from` to `to` (`scale` device pixels per point) following `curve`.

<div class="ref-item" id="motion-WheelEase-retarget" data-of="motion.WheelEase"><a class="ref-name" href="#motion-WheelEase-retarget">motion.WheelEase.retarget</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/wheel.blood#L476" target="_blank" rel="noopener" title="motion.WheelEase.retarget on GitHub">pkg/motion/wheel.blood ↗</a></div>

```blood sig
pub fn motion.WheelEase.retarget(mut e: WheelEase, to: f64, scale: f64) -> bool
```

Retargets the ease to `to` from its current offset, keeping its curve kind and velocity.
Returns `false` when already there with nothing left to move.

<div class="ref-item" id="motion-WheelEase-retarget_with" data-of="motion.WheelEase"><a class="ref-name" href="#motion-WheelEase-retarget_with">motion.WheelEase.retarget_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/wheel.blood#L484" target="_blank" rel="noopener" title="motion.WheelEase.retarget_with on GitHub">pkg/motion/wheel.blood ↗</a></div>

```blood sig
pub fn motion.WheelEase.retarget_with(mut e: WheelEase, to: f64, scale: f64, curve: WheelCurve) -> bool
```

Retargets the ease to `to` from its current offset on `curve`, keeping its velocity
(Chromium's `UpdateTarget`). Returns `false` when already there with nothing left to move.

<div class="ref-item" id="motion-WheelEase-still" data-of="motion.WheelEase"><a class="ref-name" href="#motion-WheelEase-still">motion.WheelEase.still</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/wheel.blood#L219" target="_blank" rel="noopener" title="motion.WheelEase.still on GitHub">pkg/motion/wheel.blood ↗</a></div>

```blood sig
pub fn motion.WheelEase.still(at: f64, curve: WheelCurve) -> WheelEase
```

A finished ease at rest at `at`, used as the starting state when no ease is running.

<div class="ref-item" id="motion-WheelEase-target" data-of="motion.WheelEase"><a class="ref-name" href="#motion-WheelEase-target">motion.WheelEase.target</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/wheel.blood#L265" target="_blank" rel="noopener" title="motion.WheelEase.target on GitHub">pkg/motion/wheel.blood ↗</a></div>

```blood sig
pub fn motion.WheelEase.target(e: WheelEase) -> f64
```

The target offset (logical points).

<div class="ref-item" id="motion-WheelEase-value" data-of="motion.WheelEase"><a class="ref-name" href="#motion-WheelEase-value">motion.WheelEase.value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/wheel.blood#L296" target="_blank" rel="noopener" title="motion.WheelEase.value on GitHub">pkg/motion/wheel.blood ↗</a></div>

```blood sig
pub fn motion.WheelEase.value(e: WheelEase) -> f64
```

The current offset in logical points.

<div class="ref-item" id="motion-WheelEase-velocity" data-of="motion.WheelEase"><a class="ref-name" href="#motion-WheelEase-velocity">motion.WheelEase.velocity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/wheel.blood#L314" target="_blank" rel="noopener" title="motion.WheelEase.velocity on GitHub">pkg/motion/wheel.blood ↗</a></div>

```blood sig
pub fn motion.WheelEase.velocity(e: WheelEase) -> f64
```

The current velocity in logical points per second.

</div>


## Enums

<div class="ref-item" id="motion-Ease"><a class="ref-name" href="#motion-Ease">motion.Ease</a><a class="ref-of" href="#of-motion-Ease">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/ease.blood#L30" target="_blank" rel="noopener" title="motion.Ease on GitHub">pkg/motion/ease.blood ↗</a></div>

```blood sig
pub enum motion.Ease { Linear, Smoothstep, CubicIn, CubicOut, CubicInOut, ExpoOut, QuadOut, QuadInOut, QuartOut, QuartInOut, QuintOut, QuintInOut, ExpoIn, ExpoInOut, CircOut, CircInOut, BackOut, Bezier { x1: f32, y1: f32, x2: f32, y2: f32 } }
```

Analytic easing curves whose value and first derivative are exact in closed form.

- `QuadOut`: Pow2: the gentlest launch of the power family (2x the mean speed).
- `CircOut`: A quarter circle: the fastest start of the named curves (a vertical tangent at `u = 0`).
- `BackOut`: Overshoots its target by 5.7% and settles back (`BACK_OVERSHOOT`).
- `Bezier { x1: f32, y1: f32, x2: f32, y2: f32 }`: The CSS / After Effects `cubic-bezier(x1, y1, x2, y2)`: a cubic from (0, 0) to (1, 1) with control points (`x1`, `y1`) and (`x2`, `y2`). `x1` and `x2` are clamped to `[0, 1]`; `y1` and `y2` may leave it to anticipate or overshoot.

<div class="ref-members" id="of-motion-Ease">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="motion-Ease-crisp" data-of="motion.Ease"><a class="ref-name" href="#motion-Ease-crisp">motion.Ease.crisp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/ease.blood#L91" target="_blank" rel="noopener" title="motion.Ease.crisp on GitHub">pkg/motion/ease.blood ↗</a></div>

```blood sig
pub fn motion.Ease.crisp() -> Ease
```

An arrival with the hardest launch and the longest settle (`CircOut`).

<div class="ref-item" id="motion-Ease-exit" data-of="motion.Ease"><a class="ref-name" href="#motion-Ease-exit">motion.Ease.exit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/ease.blood#L95" target="_blank" rel="noopener" title="motion.Ease.exit on GitHub">pkg/motion/ease.blood ↗</a></div>

```blood sig
pub fn motion.Ease.exit() -> Ease
```

The default departure, `cubic-bezier(0.7, 0, 0.84, 0)`: accelerates away and never brakes.

<div class="ref-item" id="motion-Ease-glide" data-of="motion.Ease"><a class="ref-name" href="#motion-Ease-glide">motion.Ease.glide</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/ease.blood#L87" target="_blank" rel="noopener" title="motion.Ease.glide on GitHub">pkg/motion/ease.blood ↗</a></div>

```blood sig
pub fn motion.Ease.glide() -> Ease
```

An arrival that leaves more gently than `snap` (`QuintOut`).

<div class="ref-item" id="motion-Ease-snap" data-of="motion.Ease"><a class="ref-name" href="#motion-Ease-snap">motion.Ease.snap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/ease.blood#L78" target="_blank" rel="noopener" title="motion.Ease.snap on GitHub">pkg/motion/ease.blood ↗</a></div>

```blood sig
pub fn motion.Ease.snap() -> Ease
```

The default arrival, `cubic-bezier(0.16, 1, 0.3, 1)`: instant response, velvet landing.

<div class="ref-item" id="motion-Ease-whip" data-of="motion.Ease"><a class="ref-name" href="#motion-Ease-whip">motion.Ease.whip</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/ease.blood#L83" target="_blank" rel="noopener" title="motion.Ease.whip on GitHub">pkg/motion/ease.blood ↗</a></div>

```blood sig
pub fn motion.Ease.whip() -> Ease
```

The default rest-to-rest move, `cubic-bezier(0.83, 0, 0.17, 1)`: After Effects' 85% / 85%
speed graph, for camera moves and morphs.

</div>

<div class="ref-item" id="motion-FlowError"><a class="ref-name" href="#motion-FlowError">motion.FlowError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/flow.blood#L12" target="_blank" rel="noopener" title="motion.FlowError on GitHub">pkg/motion/flow.blood ↗</a></div>

```blood sig
pub enum motion.FlowError { Timeline }
```

Why a reach or pulse was refused. Nothing is computed for refused input.

- `Timeline`: The start mark, a guide, a distance or a pulse timing was invalid or degenerate.

<div class="ref-item" id="motion-Form"><a class="ref-name" href="#motion-Form">motion.Form</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/spring.blood#L17" target="_blank" rel="noopener" title="motion.Form on GitHub">pkg/motion/spring.blood ↗</a></div>

```blood sig
pub enum motion.Form { Rest, Under { decay: f32, omega: f32, x_cos: f32, x_sin: f32, v_cos: f32, v_sin: f32 }, Critical { decay: f32, x_const: f32, x_lin: f32, v_const: f32, v_lin: f32 }, Over { slow: f32, fast: f32, x_slow: f32, x_fast: f32 } }
```

A segment's offset from its target as a closed form in `t`, one variant per damping regime.

- `Rest`: Already at the target and still.
- `Under { decay: f32, omega: f32, x_cos: f32, x_sin: f32, v_cos: f32, v_sin: f32 }`: Underdamped: offset `e^(-decay t) (x_cos cos omega t + x_sin sin omega t)`, velocity `e^(-decay t) (v_cos cos omega t + v_sin sin omega t)`.
- `Critical { decay: f32, x_const: f32, x_lin: f32, v_const: f32, v_lin: f32 }`: Critically damped: offset `(x_const + x_lin t) e^(-decay t)`, velocity `(v_const + v_lin t) e^(-decay t)`.
- `Over { slow: f32, fast: f32, x_slow: f32, x_fast: f32 }`: Overdamped: offset `x_slow e^(slow t) + x_fast e^(fast t)`; `slow` and `fast` are the two negative roots, `slow` the nearer zero.

<div class="ref-item" id="motion-WheelCurve"><a class="ref-name" href="#motion-WheelCurve">motion.WheelCurve</a><a class="ref-of" href="#of-motion-WheelCurve">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/wheel.blood#L37" target="_blank" rel="noopener" title="motion.WheelCurve on GitHub">pkg/motion/wheel.blood ↗</a></div>

```blood sig
pub enum motion.WheelCurve { Chromium, FastStart, CubicBezier { x1: f32, y1: f32, x2: f32, y2: f32 }, Spring (Spring) }
```

How whole mouse-wheel notches ease toward their target.

- `Chromium`: Chromium's `kInverseDelta` ease-in-out (`cubic-bezier(0.42, 0, 0.58, 1)` over 100-200 ms, shortening as distance grows in device pixels).
- `FastStart`: Fast-starting critically damped spring (`Spring { duration: 0.24, bounce: 0.0 }`).
- `CubicBezier { x1: f32, y1: f32, x2: f32, y2: f32 }`: Custom cubic Bezier timing function `cubic-bezier(x1, y1, x2, y2)` over Chromium's distance-scaled duration (100-200 ms). `x1` and `x2` clamp to `[0, 1]`; non-finite parameters fall back to `WheelCurve.Chromium`.
- `Spring (Spring)`: Custom analytic spring. Retargeted notches preserve velocity without overshooting when sent nearer; invalid parameters fall back to `WheelCurve.FastStart`.

<div class="ref-members" id="of-motion-WheelCurve">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="motion-WheelCurve-fast_start_spring" data-of="motion.WheelCurve"><a class="ref-name" href="#motion-WheelCurve-fast_start_spring">motion.WheelCurve.fast_start_spring</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/wheel.blood#L55" target="_blank" rel="noopener" title="motion.WheelCurve.fast_start_spring on GitHub">pkg/motion/wheel.blood ↗</a></div>

```blood sig
pub fn motion.WheelCurve.fast_start_spring() -> Spring
```

The critically damped spring backing `WheelCurve.FastStart`.

</div>

<div class="ref-item" id="motion-WheelDeltaKind"><a class="ref-name" href="#motion-WheelDeltaKind">motion.WheelDeltaKind</a><a class="ref-of" href="#of-motion-WheelDeltaKind">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/wheel.blood#L530" target="_blank" rel="noopener" title="motion.WheelDeltaKind on GitHub">pkg/motion/wheel.blood ↗</a></div>

```blood sig
pub enum motion.WheelDeltaKind { Idle, Notched { at: f64 }, Precise { at: f64 } }
```

Classifies an ongoing run of wheel deltas (within `WHEEL_RUN_IDLE` = 0.5 s) as discrete notches
or precise/fractional input. Once a non-notch delta arrives, the run stays `Precise` until more
than 0.5 s of idle time elapses, so a precision touchpad swipe that happens to emit an exact
`WHEEL_DELTA` (120) mid-swipe does not start a spurious ease.

<div class="ref-members" id="of-motion-WheelDeltaKind">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="motion-WheelDeltaKind-new" data-of="motion.WheelDeltaKind"><a class="ref-name" href="#motion-WheelDeltaKind-new">motion.WheelDeltaKind.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/wheel.blood#L539" target="_blank" rel="noopener" title="motion.WheelDeltaKind.new on GitHub">pkg/motion/wheel.blood ↗</a></div>

```blood sig
pub fn motion.WheelDeltaKind.new() -> WheelDeltaKind
```

Returns an idle `WheelDeltaKind`.

<div class="ref-item" id="motion-WheelDeltaKind-reset" data-of="motion.WheelDeltaKind"><a class="ref-name" href="#motion-WheelDeltaKind-reset">motion.WheelDeltaKind.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/wheel.blood#L559" target="_blank" rel="noopener" title="motion.WheelDeltaKind.reset on GitHub">pkg/motion/wheel.blood ↗</a></div>

```blood sig
pub fn motion.WheelDeltaKind.reset(mut k: WheelDeltaKind)
```

Resets the latch back to `Idle`.

<div class="ref-item" id="motion-WheelDeltaKind-step" data-of="motion.WheelDeltaKind"><a class="ref-name" href="#motion-WheelDeltaKind-step">motion.WheelDeltaKind.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/wheel.blood#L544" target="_blank" rel="noopener" title="motion.WheelDeltaKind.step on GitHub">pkg/motion/wheel.blood ↗</a></div>

```blood sig
pub fn motion.WheelDeltaKind.step(mut k: WheelDeltaKind, now: f64, whole: bool) -> bool
```

Records a delta at timestamp `now` (seconds), where `whole` indicates a discrete notch, and
returns whether the run should be treated as notched.

</div>


## Functions

<div class="ref-item" id="motion-advance"><a class="ref-name" href="#motion-advance">motion.advance</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/motion.blood#L62" target="_blank" rel="noopener" title="motion.advance on GitHub">pkg/motion/motion.blood ↗</a></div>

```blood sig
pub fn motion.advance(mut m: Value, s: Spring, dt: f32, eps: f32) -> bool
```

Move it `dt` seconds along spring `s` toward its target, exactly (`sample`, no substeps), then
land on the target once it is within `eps` (in the caller's units: half a cell for terminal
geometry) and nearly still, so the last sub-cell creep doesn't keep a terminal repainting.
Returns whether it is still moving.

<div class="ref-item" id="motion-curve_window"><a class="ref-name" href="#motion-curve_window">motion.curve_window</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/ease.blood#L376" target="_blank" rel="noopener" title="motion.curve_window on GitHub">pkg/motion/ease.blood ↗</a></div>

```blood sig
pub fn motion.curve_window(t_ns: u64, start_ns: u64, dur_ns: u64, e: Ease) -> f32
```

Progress of `t_ns` through `[start_ns, start_ns + dur_ns]` on curve `e`: 0 before, 1 after.

<div class="ref-item" id="motion-device_pixel"><a class="ref-name" href="#motion-device_pixel">motion.device_pixel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/wheel.blood#L494" target="_blank" rel="noopener" title="motion.device_pixel on GitHub">pkg/motion/wheel.blood ↗</a></div>

```blood sig
pub fn motion.device_pixel(offset: f64, scale: f64) -> f64
```

Rounds `offset` (logical points) to the nearest whole device pixel at `scale` px/pt.

<div class="ref-item" id="motion-ease_at"><a class="ref-name" href="#motion-ease_at">motion.ease_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/ease.blood#L359" target="_blank" rel="noopener" title="motion.ease_at on GitHub">pkg/motion/ease.blood ↗</a></div>

```blood sig
pub fn motion.ease_at(e: Ease, u: f32) -> f32
```

The value of `e` at `u` (clamped to `[0, 1]`).

<div class="ref-item" id="motion-ease_eval"><a class="ref-name" href="#motion-ease_eval">motion.ease_eval</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/ease.blood#L277" target="_blank" rel="noopener" title="motion.ease_eval on GitHub">pkg/motion/ease.blood ↗</a></div>

```blood sig
pub fn motion.ease_eval(e: Ease, u: f32) -> (f32, f32)
```

Evaluates `e` at normalized `u` in `[0, 1]`, returning `(value, d_value / du)`. Outside the
range it holds the end value with the end slope.

<div class="ref-item" id="motion-flat"><a class="ref-name" href="#motion-flat">motion.flat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/motion.blood#L38" target="_blank" rel="noopener" title="motion.flat on GitHub">pkg/motion/motion.blood ↗</a></div>

```blood sig
pub fn motion.flat(s: Spring) -> Spring
```

`s` with its bounce taken out: utility UI keeps bounce 0 even on a bouncy token.

<div class="ref-item" id="motion-moving"><a class="ref-name" href="#motion-moving">motion.moving</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/motion.blood#L56" target="_blank" rel="noopener" title="motion.moving on GitHub">pkg/motion/motion.blood ↗</a></div>

```blood sig
pub fn motion.moving(m: Value) -> bool
```

<div class="ref-item" id="motion-omega"><a class="ref-name" href="#motion-omega">motion.omega</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/motion.blood#L21" target="_blank" rel="noopener" title="motion.omega on GitHub">pkg/motion/motion.blood ↗</a></div>

```blood sig
pub fn motion.omega(s: Spring) -> f32
```

<div class="ref-item" id="motion-on_grid_or_end"><a class="ref-name" href="#motion-on_grid_or_end">motion.on_grid_or_end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/wheel.blood#L507" target="_blank" rel="noopener" title="motion.on_grid_or_end on GitHub">pkg/motion/wheel.blood ↗</a></div>

```blood sig
pub fn motion.on_grid_or_end(offset: f64, max: f64, scale: f64) -> f64
```

Snaps `offset` (logical points) to the nearest whole device pixel in `[0.0, max]`. Non-finite
or non-positive `max` returns `0.0`; `NaN` or non-positive `offset` (including `-0.0` and
`-inf`) returns `0.0`, and `offset >= max` (including `+inf`) returns `max`. Non-finite or
non-positive `scale` skips rounding and returns the clamped `offset`. Otherwise a positive
`offset` strictly within 1 device pixel of `max` returns `max` (checked before rounding so a
viewport eased to its end lands strictly at `max` rather than a fraction short), and an
overflowing pixel rounding returns `offset`.

<div class="ref-item" id="motion-pose"><a class="ref-name" href="#motion-pose">motion.pose</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/spring.blood#L149" target="_blank" rel="noopener" title="motion.pose on GitHub">pkg/motion/spring.blood ↗</a></div>

```blood sig
pub fn motion.pose(seg: Segment, t: f32) -> Pose
```

The pose `t` seconds into `seg`. At `t <= 0` (or `NaN`) it is `(x0, v0)`, so a retarget never
jumps and a clock that runs backwards cannot grow the pose; across `(SETTLE_TAPER_START,
MAX_SETTLE)` a C2 quintic envelope lands smoothly at `(target, 0.0)`, and at `t >= MAX_SETTLE`
(including `+Inf`) or once the exponential decays to `0.0`, it returns `(target, 0.0)`.

<div class="ref-item" id="motion-rest"><a class="ref-name" href="#motion-rest">motion.rest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/motion.blood#L45" target="_blank" rel="noopener" title="motion.rest on GitHub">pkg/motion/motion.blood ↗</a></div>

```blood sig
pub fn motion.rest(x: f32) -> Value
```

At rest at `x`: first paint and the user's own hand start here, with no animation.

<div class="ref-item" id="motion-retarget"><a class="ref-name" href="#motion-retarget">motion.retarget</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/motion.blood#L52" target="_blank" rel="noopener" title="motion.retarget on GitHub">pkg/motion/motion.blood ↗</a></div>

```blood sig
pub fn motion.retarget(mut m: Value, to: f32)
```

Send it somewhere new from where it is drawn now, keeping its position and velocity exactly,
so a second press turns it around mid-flight instead of replaying from the start.

<div class="ref-item" id="motion-retarget_at"><a class="ref-name" href="#motion-retarget_at">motion.retarget_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/spring.blood#L207" target="_blank" rel="noopener" title="motion.retarget_at on GitHub">pkg/motion/spring.blood ↗</a></div>

```blood sig
pub fn motion.retarget_at(s: Spring, seg: Segment, t: f32, target: f32) -> Segment
```

A new segment toward `target` from where `seg` is `t` seconds in, keeping its exact position
and velocity.

<div class="ref-item" id="motion-sample"><a class="ref-name" href="#motion-sample">motion.sample</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/spring.blood#L201" target="_blank" rel="noopener" title="motion.sample on GitHub">pkg/motion/spring.blood ↗</a></div>

```blood sig
pub fn motion.sample(s: Spring, x0: f32, v0: f32, target: f32, t: f32) -> Pose
```

The pose `t` seconds after leaving `x0` with velocity `v0` toward
`target`, exact in every regime. Allocation-free; build the `segment` once to sample it often.

<div class="ref-item" id="motion-segment"><a class="ref-name" href="#motion-segment">motion.segment</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/spring.blood#L83" target="_blank" rel="noopener" title="motion.segment on GitHub">pkg/motion/spring.blood ↗</a></div>

```blood sig
pub fn motion.segment(s: Spring, x0: f32, v0: f32, target: f32) -> Segment
```

The segment of spring `s` leaving `x0` with velocity `v0` toward `target`. Critical when
`|zeta - 1| < 1e-4`. Non-finite inputs or duration snap immediately to `Form.Rest`.

<div class="ref-item" id="motion-settle_after"><a class="ref-name" href="#motion-settle_after">motion.settle_after</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/spring.blood#L448" target="_blank" rel="noopener" title="motion.settle_after on GitHub">pkg/motion/spring.blood ↗</a></div>

```blood sig
pub fn motion.settle_after(seg: Segment, eps: f32) -> f32
```

`settle_within` with thresholds `eps` in position and `10 eps` a second in speed.

<div class="ref-item" id="motion-settle_within"><a class="ref-name" href="#motion-settle_within">motion.settle_within</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/spring.blood#L412" target="_blank" rel="noopener" title="motion.settle_within on GitHub">pkg/motion/spring.blood ↗</a></div>

```blood sig
pub fn motion.settle_within(seg: Segment, ep: f32, ev: f32) -> f32
```

Seconds into `seg` after which its offset stays within `ep` and its speed within `ev` (units a
second), capped at MAX_SETTLE. An upper bracket doubles from the regime's time scale, then 32
bisections shrink it, so the answer is an upper bound. About 70 `x.exp()` calls: call it when
a segment starts, never once a frame.

<div class="ref-item" id="motion-settling"><a class="ref-name" href="#motion-settling">motion.settling</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/spring.blood#L454" target="_blank" rel="noopener" title="motion.settling on GitHub">pkg/motion/spring.blood ↗</a></div>

```blood sig
pub fn motion.settling(s: Spring, eps: f32) -> f32
```

Seconds until a unit step (0 to 1 from rest) on `s` stays within
`eps` in position and `10 eps` a second in speed.

<div class="ref-item" id="motion-snap_window"><a class="ref-name" href="#motion-snap_window">motion.snap_window</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/ease.blood#L381" target="_blank" rel="noopener" title="motion.snap_window on GitHub">pkg/motion/ease.blood ↗</a></div>

```blood sig
pub fn motion.snap_window(t_ns: u64, start_ns: u64, dur_ns: u64) -> f32
```

`curve_window` on `Ease.snap()`: an arrival.

<div class="ref-item" id="motion-wheel_duration"><a class="ref-name" href="#motion-wheel_duration">motion.wheel_duration</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/wheel.blood#L519" target="_blank" rel="noopener" title="motion.wheel_duration on GitHub">pkg/motion/wheel.blood ↗</a></div>

```blood sig
pub fn motion.wheel_duration(delta: f64, scale: f64) -> f64
```

Duration in seconds of a Bezier wheel ease spanning `delta` logical points at `scale` px/pt.

<div class="ref-item" id="motion-whip_window"><a class="ref-name" href="#motion-whip_window">motion.whip_window</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/ease.blood#L386" target="_blank" rel="noopener" title="motion.whip_window on GitHub">pkg/motion/ease.blood ↗</a></div>

```blood sig
pub fn motion.whip_window(t_ns: u64, start_ns: u64, dur_ns: u64) -> f32
```

`curve_window` on `Ease.whip()`: a move from one rest to another.

<div class="ref-item" id="motion-zeta"><a class="ref-name" href="#motion-zeta">motion.zeta</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/motion.blood#L32" target="_blank" rel="noopener" title="motion.zeta on GitHub">pkg/motion/motion.blood ↗</a></div>

```blood sig
pub fn motion.zeta(s: Spring) -> f32
```


## Constants

<div class="ref-item" id="motion-BACK_OVERSHOOT"><a class="ref-name" href="#motion-BACK_OVERSHOOT">motion.BACK_OVERSHOOT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/ease.blood#L63" target="_blank" rel="noopener" title="motion.BACK_OVERSHOOT on GitHub">pkg/motion/ease.blood ↗</a></div>

```blood sig
pub const motion.BACK_OVERSHOOT: f32
```

`BackOut`'s overshoot tension: 1.25 peaks 5.7% past the target (the classic 1.70158 peaks at
10% and reads as a bounce).

<div class="ref-item" id="motion-CAMERA"><a class="ref-name" href="#motion-CAMERA">motion.CAMERA</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/motion_tokens.blood#L27" target="_blank" rel="noopener" title="motion.CAMERA on GitHub">pkg/motion/motion_tokens.blood ↗</a></div>

```blood sig
pub const motion.CAMERA: Token
```

A cinematic camera move in a film or explainer. An interactive pan or zoom uses glide.

<div class="ref-item" id="motion-DRIFT"><a class="ref-name" href="#motion-DRIFT">motion.DRIFT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/motion_tokens.blood#L19" target="_blank" rel="noopener" title="motion.DRIFT on GitHub">pkg/motion/motion_tokens.blood ↗</a></div>

```blood sig
pub const motion.DRIFT: Token
```

Slow reveals and wipes the eye should follow, never utility UI.

<div class="ref-item" id="motion-EASE_SLOPE_MAX"><a class="ref-name" href="#motion-EASE_SLOPE_MAX">motion.EASE_SLOPE_MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/ease.blood#L59" target="_blank" rel="noopener" title="motion.EASE_SLOPE_MAX on GitHub">pkg/motion/ease.blood ↗</a></div>

```blood sig
pub const motion.EASE_SLOPE_MAX: f32
```

The slope `ease_eval` reports where a curve's tangent is vertical (`CircOut` at 0,
`CircInOut` at 0.5, a `Bezier` whose handle has `x = 0`), and the bound on every slope.

<div class="ref-item" id="motion-GLIDE"><a class="ref-name" href="#motion-GLIDE">motion.GLIDE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/motion_tokens.blood#L13" target="_blank" rel="noopener" title="motion.GLIDE on GitHub">pkg/motion/motion_tokens.blood ↗</a></div>

```blood sig
pub const motion.GLIDE: Token
```

Big surfaces travelling: drawers, sheets, pages.

<div class="ref-item" id="motion-INSTANT"><a class="ref-name" href="#motion-INSTANT">motion.INSTANT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/motion_tokens.blood#L5" target="_blank" rel="noopener" title="motion.INSTANT on GitHub">pkg/motion/motion_tokens.blood ↗</a></div>

```blood sig
pub const motion.INSTANT: Token
```

Pointer-tied. Barely a spring: takes the edge off a jump without lagging the hand.

<div class="ref-item" id="motion-LEAD"><a class="ref-name" href="#motion-LEAD">motion.LEAD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/motion_tokens.blood#L23" target="_blank" rel="noopener" title="motion.LEAD on GitHub">pkg/motion/motion_tokens.blood ↗</a></div>

```blood sig
pub const motion.LEAD: Token
```

The leading edge of a selected indicator stretching to a new choice.

<div class="ref-item" id="motion-MAX_SETTLE"><a class="ref-name" href="#motion-MAX_SETTLE">motion.MAX_SETTLE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/spring.blood#L406" target="_blank" rel="noopener" title="motion.MAX_SETTLE on GitHub">pkg/motion/spring.blood ↗</a></div>

```blood sig
pub const motion.MAX_SETTLE: f32
```

The longest any segment may take to settle, in seconds. Extreme bounce/damping and tiny
residual tolerances smoothly taper to rest at this bounded horizon rather than spinning for
two minutes or snapping discontinuously.

<div class="ref-item" id="motion-MORPH"><a class="ref-name" href="#motion-MORPH">motion.MORPH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/motion_tokens.blood#L15" target="_blank" rel="noopener" title="motion.MORPH on GitHub">pkg/motion/motion_tokens.blood ↗</a></div>

```blood sig
pub const motion.MORPH: Token
```

One shape becoming another: a chip opening into its panel, a menu out of its button.

<div class="ref-item" id="motion-POP"><a class="ref-name" href="#motion-POP">motion.POP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/motion_tokens.blood#L17" target="_blank" rel="noopener" title="motion.POP on GitHub">pkg/motion/motion_tokens.blood ↗</a></div>

```blood sig
pub const motion.POP: Token
```

A release with a little life in it. Keep it to presses and confirmations.

<div class="ref-item" id="motion-REFLOW"><a class="ref-name" href="#motion-REFLOW">motion.REFLOW</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/motion_tokens.blood#L11" target="_blank" rel="noopener" title="motion.REFLOW on GitHub">pkg/motion/motion_tokens.blood ↗</a></div>

```blood sig
pub const motion.REFLOW: Token
```

Layout moving out of the way: siblings sliding into a gap, containers resizing.

<div class="ref-item" id="motion-SETTLE"><a class="ref-name" href="#motion-SETTLE">motion.SETTLE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/motion_tokens.blood#L9" target="_blank" rel="noopener" title="motion.SETTLE on GitHub">pkg/motion/motion_tokens.blood ↗</a></div>

```blood sig
pub const motion.SETTLE: Token
```

The default state change. Arrives and stops, no drama.

<div class="ref-item" id="motion-SNAP"><a class="ref-name" href="#motion-SNAP">motion.SNAP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/motion_tokens.blood#L7" target="_blank" rel="noopener" title="motion.SNAP on GitHub">pkg/motion/motion_tokens.blood ↗</a></div>

```blood sig
pub const motion.SNAP: Token
```

Small controls answering a click: indicators, widths that lead, exits.

<div class="ref-item" id="motion-SWIFT"><a class="ref-name" href="#motion-SWIFT">motion.SWIFT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/motion_tokens.blood#L21" target="_blank" rel="noopener" title="motion.SWIFT on GitHub">pkg/motion/motion_tokens.blood ↗</a></div>

```blood sig
pub const motion.SWIFT: Token
```

Small surfaces and parts answering a click: a dialog scaling in place, a switch's thumb.

<div class="ref-item" id="motion-TAU"><a class="ref-name" href="#motion-TAU">motion.TAU</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/motion.blood#L17" target="_blank" rel="noopener" title="motion.TAU on GitHub">pkg/motion/motion.blood ↗</a></div>

```blood sig
pub const motion.TAU: f32
```

<div class="ref-item" id="motion-TRAIL"><a class="ref-name" href="#motion-TRAIL">motion.TRAIL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/motion_tokens.blood#L25" target="_blank" rel="noopener" title="motion.TRAIL on GitHub">pkg/motion/motion_tokens.blood ↗</a></div>

```blood sig
pub const motion.TRAIL: Token
```

The trailing edge of a selected indicator stretching to a new choice.

<div class="ref-item" id="motion-WHEEL_RUN_IDLE"><a class="ref-name" href="#motion-WHEEL_RUN_IDLE">motion.WHEEL_RUN_IDLE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/wheel.blood#L33" target="_blank" rel="noopener" title="motion.WHEEL_RUN_IDLE on GitHub">pkg/motion/wheel.blood ↗</a></div>

```blood sig
pub const motion.WHEEL_RUN_IDLE: f64
```

Seconds of inactivity after which `WheelDeltaKind` starts a new wheel run.


## Trait implementations

<p class="ref-impls"><code id="motion-Eq_for_Ease">Eq for motion.Ease</code> <code id="motion-Eq_for_FlowError">Eq for motion.FlowError</code> <code id="motion-Eq_for_Spring">Eq for motion.Spring</code> <code id="motion-Eq_for_Token">Eq for motion.Token</code> <code id="motion-Eq_for_Value">Eq for motion.Value</code> <code id="motion-Eq_for_WheelBezier">Eq for motion.WheelBezier</code> <code id="motion-Eq_for_WheelCurve">Eq for motion.WheelCurve</code> <code id="motion-Eq_for_WheelCurveKind">Eq for motion.WheelCurveKind</code> <code id="motion-Eq_for_WheelDeltaKind">Eq for motion.WheelDeltaKind</code> <code id="motion-Eq_for_WheelEase">Eq for motion.WheelEase</code> <code id="motion-Hash_for_Spring">Hash for motion.Spring</code> <code id="motion-Odometer-Eq_for_Faces">Eq for motion.Odometer.Faces</code> <code id="motion-Odometer-Show_for_Faces">Show for motion.Odometer.Faces</code> <code id="motion-Show_for_Ease">Show for motion.Ease</code> <code id="motion-Show_for_FlowError">Show for motion.FlowError</code> <code id="motion-Show_for_Spring">Show for motion.Spring</code> <code id="motion-Show_for_Token">Show for motion.Token</code> <code id="motion-Show_for_Value">Show for motion.Value</code> <code id="motion-Show_for_WheelBezier">Show for motion.WheelBezier</code> <code id="motion-Show_for_WheelCurve">Show for motion.WheelCurve</code> <code id="motion-Show_for_WheelCurveKind">Show for motion.WheelCurveKind</code> <code id="motion-Show_for_WheelDeltaKind">Show for motion.WheelDeltaKind</code> <code id="motion-Show_for_WheelEase">Show for motion.WheelEase</code></p>


## Files

| File | Items |
|---|---|
| [pkg/motion/ease.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/ease.blood) | 13 |
| [pkg/motion/flow.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/flow.blood) | 19 |
| [pkg/motion/motion_tokens.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/motion_tokens.blood) | 12 |
| [pkg/motion/motion.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/motion.blood) | 11 |
| [pkg/motion/odometer.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/odometer.blood) | 14 |
| [pkg/motion/spring.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/spring.blood) | 11 |
| [pkg/motion/wheel.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/motion/wheel.blood) | 26 |

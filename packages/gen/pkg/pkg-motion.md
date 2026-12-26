---
title: motion
description: Springs, easing curves and sequences. 66 public items.
---

```sh
blood pkg add motion
```

This page has the README from [pkg/motion](https://github.com/anomalyco/blood/tree/v0.0.24/pkg/motion) at v0.0.24, then [every public item](#api). Its code samples are upstream's and weren't compiled for this site.

Pure-Blood, zero-FFI motion primitives reusable across UI, terminal apps, games
and WASM. `caps: []`, no dependencies and no `unsafe`; every file is namespace `motion`.

| File | Holds |
|---|---|
| `motion.blood` | `Spring`, `Token`, `TAU`, `omega`, `zeta`, `flat`, and the sprung `Value` (`rest`, `retarget`, `moving`, `advance`) |
| `spring.blood` | Closed-form `Pose`, `Form`, `Segment`, `segment`, `pose`, `sample`, `retarget_at`, `settle_within`, `settle_after`, `settling`, `MAX_SETTLE` |
| `motion_tokens.blood` | Designer spring tokens (`INSTANT` through `CAMERA`), generated from the motion-preset source |
| `ease.blood` | Analytic `Ease` curves, presets (`snap`, `whip`, `glide`, `crisp`, `exit`), `ease_eval`, `ease_at`, and eased windows |
| `flow.blood` | Measured `Reach` paths (`Knot`, `Mark`) and `Pulse` timing, with `FlowError` |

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
one-variant `FlowError.Timeline`. Tests live in `motion_tests.blood`.

## API

Generated with `blood map` and `blood show` from blood 0.0.24. Parameters borrow unless the signature says `mut` or `move`.

| File | Items |
|---|---|
| [pkg/motion/ease.blood](#pkg-motion-ease-blood) | 13 |
| [pkg/motion/flow.blood](#pkg-motion-flow-blood) | 19 |
| [pkg/motion/motion_tokens.blood](#pkg-motion-motion-tokens-blood) | 12 |
| [pkg/motion/motion.blood](#pkg-motion-motion-blood) | 11 |
| [pkg/motion/spring.blood](#pkg-motion-spring-blood) | 11 |

## pkg/motion/ease.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/ease.blood)

<p class="ref-kind">Enums</p>

<div class="ref-item" id="motion-Ease"><a class="ref-name" href="#motion-Ease">motion.Ease</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/ease.blood#L30" target="_blank" rel="noopener" aria-label="motion.Ease on GitHub">source ↗</a></div>

```blood sig
pub enum Ease { Linear, Smoothstep, CubicIn, CubicOut, CubicInOut, ExpoOut, QuadOut, QuadInOut, QuartOut, QuartInOut, QuintOut, QuintInOut, ExpoIn, ExpoInOut, CircOut, CircInOut, BackOut, Bezier { x1: f32, y1: f32, x2: f32, y2: f32 } }
```

Analytic easing curves whose value and first derivative are exact in closed form.

- `QuadOut`: Pow2: the gentlest launch of the power family (2x the mean speed).
- `CircOut`: A quarter circle: the fastest start of the named curves (a vertical tangent at `u = 0`).
- `BackOut`: Overshoots its target by 5.7% and settles back (`BACK_OVERSHOOT`).
- `Bezier { x1: f32, y1: f32, x2: f32, y2: f32 }`: The CSS / After Effects `cubic-bezier(x1, y1, x2, y2)`: a cubic from (0, 0) to (1, 1) with control points (`x1`, `y1`) and (`x2`, `y2`). `x1` and `x2` are clamped to `[0, 1]`; `y1` and `y2` may leave it to anticipate or overshoot.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="motion-BACK_OVERSHOOT"><a class="ref-name" href="#motion-BACK_OVERSHOOT">motion.BACK_OVERSHOOT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/ease.blood#L63" target="_blank" rel="noopener" aria-label="motion.BACK_OVERSHOOT on GitHub">source ↗</a></div>

```blood sig
pub const BACK_OVERSHOOT: f32
```

`BackOut`'s overshoot tension: 1.25 peaks 5.7% past the target (the classic 1.70158 peaks at
10% and reads as a bounce).

<div class="ref-item" id="motion-EASE_SLOPE_MAX"><a class="ref-name" href="#motion-EASE_SLOPE_MAX">motion.EASE_SLOPE_MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/ease.blood#L59" target="_blank" rel="noopener" aria-label="motion.EASE_SLOPE_MAX on GitHub">source ↗</a></div>

```blood sig
pub const EASE_SLOPE_MAX: f32
```

The slope `ease_eval` reports where a curve's tangent is vertical (`CircOut` at 0,
`CircInOut` at 0.5, a `Bezier` whose handle has `x = 0`), and the bound on every slope.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="motion-curve_window"><a class="ref-name" href="#motion-curve_window">motion.curve_window</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/ease.blood#L323" target="_blank" rel="noopener" aria-label="motion.curve_window on GitHub">source ↗</a></div>

```blood sig
pub fn curve_window(t_ns: u64, start_ns: u64, dur_ns: u64, e: Ease) -> f32
```

Progress of `t_ns` through `[start_ns, start_ns + dur_ns]` on curve `e`: 0 before, 1 after.

<div class="ref-item" id="motion-ease_at"><a class="ref-name" href="#motion-ease_at">motion.ease_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/ease.blood#L306" target="_blank" rel="noopener" aria-label="motion.ease_at on GitHub">source ↗</a></div>

```blood sig
pub fn ease_at(e: Ease, u: f32) -> f32
```

The value of `e` at `u` (clamped to `[0, 1]`).

<div class="ref-item" id="motion-ease_eval"><a class="ref-name" href="#motion-ease_eval">motion.ease_eval</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/ease.blood#L231" target="_blank" rel="noopener" aria-label="motion.ease_eval on GitHub">source ↗</a></div>

```blood sig
pub fn ease_eval(e: Ease, u: f32) -> (f32, f32)
```

Evaluates `e` at normalized `u` in `[0, 1]`, returning `(value, d_value / du)`. Outside the
range it holds the end value with the end slope.

<div class="ref-item" id="motion-Ease-crisp"><a class="ref-name" href="#motion-Ease-crisp">motion.Ease.crisp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/ease.blood#L91" target="_blank" rel="noopener" aria-label="motion.Ease.crisp on GitHub">source ↗</a></div>

```blood sig
pub fn Ease.crisp() -> Ease
```

An arrival with the hardest launch and the longest settle (`CircOut`).

<div class="ref-item" id="motion-Ease-exit"><a class="ref-name" href="#motion-Ease-exit">motion.Ease.exit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/ease.blood#L95" target="_blank" rel="noopener" aria-label="motion.Ease.exit on GitHub">source ↗</a></div>

```blood sig
pub fn Ease.exit() -> Ease
```

The default departure, `cubic-bezier(0.7, 0, 0.84, 0)`: accelerates away and never brakes.

<div class="ref-item" id="motion-Ease-glide"><a class="ref-name" href="#motion-Ease-glide">motion.Ease.glide</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/ease.blood#L87" target="_blank" rel="noopener" aria-label="motion.Ease.glide on GitHub">source ↗</a></div>

```blood sig
pub fn Ease.glide() -> Ease
```

An arrival that leaves more gently than `snap` (`QuintOut`).

<div class="ref-item" id="motion-Ease-snap"><a class="ref-name" href="#motion-Ease-snap">motion.Ease.snap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/ease.blood#L78" target="_blank" rel="noopener" aria-label="motion.Ease.snap on GitHub">source ↗</a></div>

```blood sig
pub fn Ease.snap() -> Ease
```

The default arrival, `cubic-bezier(0.16, 1, 0.3, 1)`: instant response, velvet landing.

<div class="ref-item" id="motion-Ease-whip"><a class="ref-name" href="#motion-Ease-whip">motion.Ease.whip</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/ease.blood#L83" target="_blank" rel="noopener" aria-label="motion.Ease.whip on GitHub">source ↗</a></div>

```blood sig
pub fn Ease.whip() -> Ease
```

The default rest-to-rest move, `cubic-bezier(0.83, 0, 0.17, 1)`: After Effects' 85% / 85%
speed graph, for camera moves and morphs.

<div class="ref-item" id="motion-snap_window"><a class="ref-name" href="#motion-snap_window">motion.snap_window</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/ease.blood#L328" target="_blank" rel="noopener" aria-label="motion.snap_window on GitHub">source ↗</a></div>

```blood sig
pub fn snap_window(t_ns: u64, start_ns: u64, dur_ns: u64) -> f32
```

`curve_window` on `Ease.snap()`: an arrival.

<div class="ref-item" id="motion-whip_window"><a class="ref-name" href="#motion-whip_window">motion.whip_window</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/ease.blood#L333" target="_blank" rel="noopener" aria-label="motion.whip_window on GitHub">source ↗</a></div>

```blood sig
pub fn whip_window(t_ns: u64, start_ns: u64, dur_ns: u64) -> f32
```

`curve_window` on `Ease.whip()`: a move from one rest to another.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="motion-Eq_for_Ease">Eq for motion.Ease</code> <code id="motion-Show_for_Ease">Show for motion.Ease</code></p>


## pkg/motion/flow.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/flow.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="motion-Knot"><a class="ref-name" href="#motion-Knot">motion.Knot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/flow.blood#L20" target="_blank" rel="noopener" aria-label="motion.Knot on GitHub">source ↗</a></div>

```blood sig
pub struct Knot { x: f32, y: f32, radius: f32, drag: f32 }
```

Radius is in drawing units. Drag multiplies distance: 2 takes twice as
long to traverse as 1. Use 1 everywhere for ordinary arc length.

<div class="ref-item" id="motion-Mark"><a class="ref-name" href="#motion-Mark">motion.Mark</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/flow.blood#L28" target="_blank" rel="noopener" aria-label="motion.Mark on GitHub">source ↗</a></div>

```blood sig
pub struct Mark { site: Knot, distance: f32 }
```

<div class="ref-item" id="motion-Pulse"><a class="ref-name" href="#motion-Pulse">motion.Pulse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/flow.blood#L140" target="_blank" rel="noopener" aria-label="motion.Pulse on GitHub">source ↗</a></div>

```blood sig
pub struct Pulse
```

<div class="ref-item" id="motion-Reach"><a class="ref-name" href="#motion-Reach">motion.Reach</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/flow.blood#L29" target="_blank" rel="noopener" aria-label="motion.Reach on GitHub">source ↗</a></div>

```blood sig
pub struct Reach
```

<p class="ref-kind">Enums</p>

<div class="ref-item" id="motion-FlowError"><a class="ref-name" href="#motion-FlowError">motion.FlowError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/flow.blood#L12" target="_blank" rel="noopener" aria-label="motion.FlowError on GitHub">source ↗</a></div>

```blood sig
pub enum FlowError { Timeline }
```

Why a reach or pulse was refused. Nothing is computed for refused input.

- `Timeline`: The start mark, a guide, a distance or a pulse timing was invalid or degenerate.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="motion-Knot-start"><a class="ref-name" href="#motion-Knot-start">motion.Knot.start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/flow.blood#L31" target="_blank" rel="noopener" aria-label="motion.Knot.start on GitHub">source ↗</a></div>

```blood sig
pub fn Knot.start(site: Knot) -> Mark
```

<div class="ref-item" id="motion-Mark-fork"><a class="ref-name" href="#motion-Mark-fork">motion.Mark.fork</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/flow.blood#L34" target="_blank" rel="noopener" aria-label="motion.Mark.fork on GitHub">source ↗</a></div>

```blood sig
pub fn Mark.fork(m: Mark, radius: f32) -> Mark
```

Start a narrower branch on exactly the same clock.

<div class="ref-item" id="motion-Mark-through"><a class="ref-name" href="#motion-Mark-through">motion.Mark.through</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/flow.blood#L105" target="_blank" rel="noopener" aria-label="motion.Mark.through on GitHub">source ↗</a></div>

```blood sig
pub fn Mark.through(m: Mark, guides: [Knot]) -> Reach fails { FlowError }
```

<div class="ref-item" id="motion-Pulse-at"><a class="ref-name" href="#motion-Pulse-at">motion.Pulse.at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/flow.blood#L162" target="_blank" rel="noopener" aria-label="motion.Pulse.at on GitHub">source ↗</a></div>

```blood sig
pub fn Pulse.at(p: Pulse, seconds: f64) -> f32
```

<div class="ref-item" id="motion-Pulse-between"><a class="ref-name" href="#motion-Pulse-between">motion.Pulse.between</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/flow.blood#L152" target="_blank" rel="noopener" aria-label="motion.Pulse.between on GitHub">source ↗</a></div>

```blood sig
pub fn Pulse.between(from: Mark, depart_s: f64, to: Mark, arrive_s: f64) -> Pulse fails { FlowError }
```

Fit to two crossings. Downstream and upstream arms can arrive at
different times while sharing a departure at their fork.

<div class="ref-item" id="motion-Pulse-cross"><a class="ref-name" href="#motion-Pulse-cross">motion.Pulse.cross</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/flow.blood#L143" target="_blank" rel="noopener" aria-label="motion.Pulse.cross on GitHub">source ↗</a></div>

```blood sig
pub fn Pulse.cross(mark: Mark, at_s: f64, speed: f32) -> Pulse fails { FlowError }
```

The pulse crosses this mark at `at_s`. Negative speeds run upstream.

<div class="ref-item" id="motion-Pulse-speed"><a class="ref-name" href="#motion-Pulse-speed">motion.Pulse.speed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/flow.blood#L160" target="_blank" rel="noopener" aria-label="motion.Pulse.speed on GitHub">source ↗</a></div>

```blood sig
pub fn Pulse.speed(p: Pulse) -> f32
```

<div class="ref-item" id="motion-Pulse-when"><a class="ref-name" href="#motion-Pulse-when">motion.Pulse.when</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/flow.blood#L166" target="_blank" rel="noopener" aria-label="motion.Pulse.when on GitHub">source ↗</a></div>

```blood sig
pub fn Pulse.when(p: Pulse, mark: Mark) -> f64
```

<div class="ref-item" id="motion-Reach-at"><a class="ref-name" href="#motion-Reach-at">motion.Reach.at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/flow.blood#L116" target="_blank" rel="noopener" aria-label="motion.Reach.at on GitHub">source ↗</a></div>

```blood sig
pub fn Reach.at(r: Reach, distance: f32) -> Mark
```

Clamp outside this branch. A camera can lead or trail the traveller
without inventing a position beyond the ends of the curve.

<div class="ref-item" id="motion-Reach-count"><a class="ref-name" href="#motion-Reach-count">motion.Reach.count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/flow.blood#L111" target="_blank" rel="noopener" aria-label="motion.Reach.count on GitHub">source ↗</a></div>

```blood sig
pub fn Reach.count(r: Reach) -> u64
```

<div class="ref-item" id="motion-Reach-first"><a class="ref-name" href="#motion-Reach-first">motion.Reach.first</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/flow.blood#L109" target="_blank" rel="noopener" aria-label="motion.Reach.first on GitHub">source ↗</a></div>

```blood sig
pub fn Reach.first(r: Reach) -> Mark
```

<div class="ref-item" id="motion-Reach-fraction"><a class="ref-name" href="#motion-Reach-fraction">motion.Reach.fraction</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/flow.blood#L131" target="_blank" rel="noopener" aria-label="motion.Reach.fraction on GitHub">source ↗</a></div>

```blood sig
pub fn Reach.fraction(r: Reach, t: f32) -> Mark
```

<div class="ref-item" id="motion-Reach-last"><a class="ref-name" href="#motion-Reach-last">motion.Reach.last</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/flow.blood#L110" target="_blank" rel="noopener" aria-label="motion.Reach.last on GitHub">source ↗</a></div>

```blood sig
pub fn Reach.last(r: Reach) -> Mark
```

<div class="ref-item" id="motion-Reach-mark"><a class="ref-name" href="#motion-Reach-mark">motion.Reach.mark</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/flow.blood#L112" target="_blank" rel="noopener" aria-label="motion.Reach.mark on GitHub">source ↗</a></div>

```blood sig
pub fn Reach.mark(r: Reach, i: u64) -> Mark
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="motion-Eq_for_FlowError">Eq for motion.FlowError</code> <code id="motion-Show_for_FlowError">Show for motion.FlowError</code></p>


## pkg/motion/motion_tokens.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/motion_tokens.blood)

<p class="ref-kind">Constants</p>

<div class="ref-item" id="motion-CAMERA"><a class="ref-name" href="#motion-CAMERA">motion.CAMERA</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/motion_tokens.blood#L27" target="_blank" rel="noopener" aria-label="motion.CAMERA on GitHub">source ↗</a></div>

```blood sig
pub const CAMERA: Token
```

A cinematic camera move in a film or explainer. An interactive pan or zoom uses glide.

<div class="ref-item" id="motion-DRIFT"><a class="ref-name" href="#motion-DRIFT">motion.DRIFT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/motion_tokens.blood#L19" target="_blank" rel="noopener" aria-label="motion.DRIFT on GitHub">source ↗</a></div>

```blood sig
pub const DRIFT: Token
```

Slow reveals and wipes the eye should follow, never utility UI.

<div class="ref-item" id="motion-GLIDE"><a class="ref-name" href="#motion-GLIDE">motion.GLIDE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/motion_tokens.blood#L13" target="_blank" rel="noopener" aria-label="motion.GLIDE on GitHub">source ↗</a></div>

```blood sig
pub const GLIDE: Token
```

Big surfaces travelling: drawers, sheets, pages.

<div class="ref-item" id="motion-INSTANT"><a class="ref-name" href="#motion-INSTANT">motion.INSTANT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/motion_tokens.blood#L5" target="_blank" rel="noopener" aria-label="motion.INSTANT on GitHub">source ↗</a></div>

```blood sig
pub const INSTANT: Token
```

Pointer-tied. Barely a spring: takes the edge off a jump without lagging the hand.

<div class="ref-item" id="motion-LEAD"><a class="ref-name" href="#motion-LEAD">motion.LEAD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/motion_tokens.blood#L23" target="_blank" rel="noopener" aria-label="motion.LEAD on GitHub">source ↗</a></div>

```blood sig
pub const LEAD: Token
```

The leading edge of a selected indicator stretching to a new choice.

<div class="ref-item" id="motion-MORPH"><a class="ref-name" href="#motion-MORPH">motion.MORPH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/motion_tokens.blood#L15" target="_blank" rel="noopener" aria-label="motion.MORPH on GitHub">source ↗</a></div>

```blood sig
pub const MORPH: Token
```

One shape becoming another: a chip opening into its panel, a menu out of its button.

<div class="ref-item" id="motion-POP"><a class="ref-name" href="#motion-POP">motion.POP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/motion_tokens.blood#L17" target="_blank" rel="noopener" aria-label="motion.POP on GitHub">source ↗</a></div>

```blood sig
pub const POP: Token
```

A release with a little life in it. Keep it to presses and confirmations.

<div class="ref-item" id="motion-REFLOW"><a class="ref-name" href="#motion-REFLOW">motion.REFLOW</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/motion_tokens.blood#L11" target="_blank" rel="noopener" aria-label="motion.REFLOW on GitHub">source ↗</a></div>

```blood sig
pub const REFLOW: Token
```

Layout moving out of the way: siblings sliding into a gap, containers resizing.

<div class="ref-item" id="motion-SETTLE"><a class="ref-name" href="#motion-SETTLE">motion.SETTLE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/motion_tokens.blood#L9" target="_blank" rel="noopener" aria-label="motion.SETTLE on GitHub">source ↗</a></div>

```blood sig
pub const SETTLE: Token
```

The default state change. Arrives and stops, no drama.

<div class="ref-item" id="motion-SNAP"><a class="ref-name" href="#motion-SNAP">motion.SNAP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/motion_tokens.blood#L7" target="_blank" rel="noopener" aria-label="motion.SNAP on GitHub">source ↗</a></div>

```blood sig
pub const SNAP: Token
```

Small controls answering a click: indicators, widths that lead, exits.

<div class="ref-item" id="motion-SWIFT"><a class="ref-name" href="#motion-SWIFT">motion.SWIFT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/motion_tokens.blood#L21" target="_blank" rel="noopener" aria-label="motion.SWIFT on GitHub">source ↗</a></div>

```blood sig
pub const SWIFT: Token
```

Small surfaces and parts answering a click: a dialog scaling in place, a switch's thumb.

<div class="ref-item" id="motion-TRAIL"><a class="ref-name" href="#motion-TRAIL">motion.TRAIL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/motion_tokens.blood#L25" target="_blank" rel="noopener" aria-label="motion.TRAIL on GitHub">source ↗</a></div>

```blood sig
pub const TRAIL: Token
```

The trailing edge of a selected indicator stretching to a new choice.


## pkg/motion/motion.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/motion.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="motion-Spring"><a class="ref-name" href="#motion-Spring">motion.Spring</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/motion.blood#L11" target="_blank" rel="noopener" aria-label="motion.Spring on GitHub">source ↗</a></div>

```blood sig
pub struct Spring { duration: f32, bounce: f32 }
```

A spring written as a designer writes one: it settles in about `duration` seconds; `bounce` 0 has no
overshoot. Mapping (SwiftUI, knobs): `duration` is clamped to `[0.01, 1.0e6]` (non-finite -> `0.01`),
`bounce` is clamped to `[-0.999, 0.999]` (NaN -> `0.0`), `omega = 2π / duration`, and
`zeta = 1 - bounce` for `bounce >= 0` or `1 / (1 + bounce)` for `bounce < 0`.

<div class="ref-item" id="motion-Token"><a class="ref-name" href="#motion-Token">motion.Token</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/motion.blood#L15" target="_blank" rel="noopener" aria-label="motion.Token on GitHub">source ↗</a></div>

```blood sig
pub struct Token { enter: Spring, exit: Spring }
```

A named token: the spring in and the shorter one out.

<div class="ref-item" id="motion-Value"><a class="ref-name" href="#motion-Value">motion.Value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/motion.blood#L42" target="_blank" rel="noopener" aria-label="motion.Value on GitHub">source ↗</a></div>

```blood sig
pub struct Value { x: f32, v: f32, to: f32 }
```

A sprung number: where it is drawn (`x`), how fast it moves (`v`) and where it is going.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="motion-TAU"><a class="ref-name" href="#motion-TAU">motion.TAU</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/motion.blood#L17" target="_blank" rel="noopener" aria-label="motion.TAU on GitHub">source ↗</a></div>

```blood sig
pub const TAU: f32
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="motion-advance"><a class="ref-name" href="#motion-advance">motion.advance</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/motion.blood#L62" target="_blank" rel="noopener" aria-label="motion.advance on GitHub">source ↗</a></div>

```blood sig
pub fn advance(mut m: Value, s: Spring, dt: f32, eps: f32) -> bool
```

Move it `dt` seconds along spring `s` toward its target, exactly (`sample`, no substeps), then
land on the target once it is within `eps` (in the caller's units: half a cell for terminal
geometry) and nearly still, so the last sub-cell creep doesn't keep a terminal repainting.
Returns whether it is still moving.

<div class="ref-item" id="motion-flat"><a class="ref-name" href="#motion-flat">motion.flat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/motion.blood#L38" target="_blank" rel="noopener" aria-label="motion.flat on GitHub">source ↗</a></div>

```blood sig
pub fn flat(s: Spring) -> Spring
```

`s` with its bounce taken out: utility UI keeps bounce 0 even on a bouncy token.

<div class="ref-item" id="motion-moving"><a class="ref-name" href="#motion-moving">motion.moving</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/motion.blood#L56" target="_blank" rel="noopener" aria-label="motion.moving on GitHub">source ↗</a></div>

```blood sig
pub fn moving(m: Value) -> bool
```

<div class="ref-item" id="motion-omega"><a class="ref-name" href="#motion-omega">motion.omega</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/motion.blood#L21" target="_blank" rel="noopener" aria-label="motion.omega on GitHub">source ↗</a></div>

```blood sig
pub fn omega(s: Spring) -> f32
```

<div class="ref-item" id="motion-rest"><a class="ref-name" href="#motion-rest">motion.rest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/motion.blood#L45" target="_blank" rel="noopener" aria-label="motion.rest on GitHub">source ↗</a></div>

```blood sig
pub fn rest(x: f32) -> Value
```

At rest at `x`: first paint and the user's own hand start here, with no animation.

<div class="ref-item" id="motion-retarget"><a class="ref-name" href="#motion-retarget">motion.retarget</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/motion.blood#L52" target="_blank" rel="noopener" aria-label="motion.retarget on GitHub">source ↗</a></div>

```blood sig
pub fn retarget(mut m: Value, to: f32)
```

Send it somewhere new from where it is drawn now, keeping its position and velocity exactly,
so a second press turns it around mid-flight instead of replaying from the start.

<div class="ref-item" id="motion-zeta"><a class="ref-name" href="#motion-zeta">motion.zeta</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/motion.blood#L32" target="_blank" rel="noopener" aria-label="motion.zeta on GitHub">source ↗</a></div>

```blood sig
pub fn zeta(s: Spring) -> f32
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="motion-Eq_for_Spring">Eq for motion.Spring</code> <code id="motion-Eq_for_Token">Eq for motion.Token</code> <code id="motion-Eq_for_Value">Eq for motion.Value</code> <code id="motion-Hash_for_Spring">Hash for motion.Spring</code> <code id="motion-Show_for_Spring">Show for motion.Spring</code> <code id="motion-Show_for_Token">Show for motion.Token</code> <code id="motion-Show_for_Value">Show for motion.Value</code></p>


## pkg/motion/spring.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/spring.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="motion-Pose"><a class="ref-name" href="#motion-Pose">motion.Pose</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/spring.blood#L13" target="_blank" rel="noopener" aria-label="motion.Pose on GitHub">source ↗</a></div>

```blood sig
pub struct Pose { x: f32, v: f32 }
```

Where a sprung value is (`x`) and how fast it moves (`v`, units a second).

<div class="ref-item" id="motion-Segment"><a class="ref-name" href="#motion-Segment">motion.Segment</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/spring.blood#L33" target="_blank" rel="noopener" aria-label="motion.Segment on GitHub">source ↗</a></div>

```blood sig
pub struct Segment { target: f32, x0: f32, v0: f32, form: Form }
```

One spring segment: it left `(x0, v0)` toward `target`, and `form` is the offset's closed form.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="motion-Form"><a class="ref-name" href="#motion-Form">motion.Form</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/spring.blood#L17" target="_blank" rel="noopener" aria-label="motion.Form on GitHub">source ↗</a></div>

```blood sig
pub enum Form { Rest, Under { decay: f32, omega: f32, x_cos: f32, x_sin: f32, v_cos: f32, v_sin: f32 }, Critical { decay: f32, x_const: f32, x_lin: f32, v_const: f32, v_lin: f32 }, Over { slow: f32, fast: f32, x_slow: f32, x_fast: f32 } }
```

A segment's offset from its target as a closed form in `t`, one variant per damping regime.

- `Rest`: Already at the target and still.
- `Under { decay: f32, omega: f32, x_cos: f32, x_sin: f32, v_cos: f32, v_sin: f32 }`: Underdamped: offset `e^(-decay t) (x_cos cos omega t + x_sin sin omega t)`, velocity `e^(-decay t) (v_cos cos omega t + v_sin sin omega t)`.
- `Critical { decay: f32, x_const: f32, x_lin: f32, v_const: f32, v_lin: f32 }`: Critically damped: offset `(x_const + x_lin t) e^(-decay t)`, velocity `(v_const + v_lin t) e^(-decay t)`.
- `Over { slow: f32, fast: f32, x_slow: f32, x_fast: f32 }`: Overdamped: offset `x_slow e^(slow t) + x_fast e^(fast t)`; `slow` and `fast` are the two negative roots, `slow` the nearer zero.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="motion-MAX_SETTLE"><a class="ref-name" href="#motion-MAX_SETTLE">motion.MAX_SETTLE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/spring.blood#L352" target="_blank" rel="noopener" aria-label="motion.MAX_SETTLE on GitHub">source ↗</a></div>

```blood sig
pub const MAX_SETTLE: f32
```

The longest any segment may take to settle, in seconds. Extreme bounce/damping and tiny
residual tolerances smoothly taper to rest at this bounded horizon rather than spinning for
two minutes or snapping discontinuously.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="motion-pose"><a class="ref-name" href="#motion-pose">motion.pose</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/spring.blood#L145" target="_blank" rel="noopener" aria-label="motion.pose on GitHub">source ↗</a></div>

```blood sig
pub fn pose(seg: Segment, t: f32) -> Pose
```

The pose `t` seconds into `seg`. At `t <= 0` (or `NaN`) it is `(x0, v0)`, so a retarget never
jumps and a clock that runs backwards cannot grow the pose; across `(SETTLE_TAPER_START,
MAX_SETTLE)` a C2 quintic envelope lands smoothly at `(target, 0.0)`, and at `t >= MAX_SETTLE`
(including `+Inf`) or once the exponential decays to `0.0`, it returns `(target, 0.0)`.

<div class="ref-item" id="motion-retarget_at"><a class="ref-name" href="#motion-retarget_at">motion.retarget_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/spring.blood#L193" target="_blank" rel="noopener" aria-label="motion.retarget_at on GitHub">source ↗</a></div>

```blood sig
pub fn retarget_at(s: Spring, seg: Segment, t: f32, target: f32) -> Segment
```

A new segment toward `target` from where `seg` is `t` seconds in, keeping its exact position
and velocity.

<div class="ref-item" id="motion-sample"><a class="ref-name" href="#motion-sample">motion.sample</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/spring.blood#L187" target="_blank" rel="noopener" aria-label="motion.sample on GitHub">source ↗</a></div>

```blood sig
pub fn sample(s: Spring, x0: f32, v0: f32, target: f32, t: f32) -> Pose
```

The pose `t` seconds after leaving `x0` with velocity `v0` toward
`target`, exact in every regime. Allocation-free; build the `segment` once to sample it often.

<div class="ref-item" id="motion-segment"><a class="ref-name" href="#motion-segment">motion.segment</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/spring.blood#L79" target="_blank" rel="noopener" aria-label="motion.segment on GitHub">source ↗</a></div>

```blood sig
pub fn segment(s: Spring, x0: f32, v0: f32, target: f32) -> Segment
```

The segment of spring `s` leaving `x0` with velocity `v0` toward `target`. Critical when
`|zeta - 1| < 1e-4`. Non-finite inputs or duration snap immediately to `Form.Rest`.

<div class="ref-item" id="motion-settle_after"><a class="ref-name" href="#motion-settle_after">motion.settle_after</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/spring.blood#L394" target="_blank" rel="noopener" aria-label="motion.settle_after on GitHub">source ↗</a></div>

```blood sig
pub fn settle_after(seg: Segment, eps: f32) -> f32
```

`settle_within` with thresholds `eps` in position and `10 eps` a second in speed.

<div class="ref-item" id="motion-settle_within"><a class="ref-name" href="#motion-settle_within">motion.settle_within</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/spring.blood#L358" target="_blank" rel="noopener" aria-label="motion.settle_within on GitHub">source ↗</a></div>

```blood sig
pub fn settle_within(seg: Segment, ep: f32, ev: f32) -> f32
```

Seconds into `seg` after which its offset stays within `ep` and its speed within `ev` (units a
second), capped at MAX_SETTLE. An upper bracket doubles from the regime's time scale, then 32
bisections shrink it, so the answer is an upper bound. About 70 `x.exp()` calls: call it when
a segment starts, never once a frame.

<div class="ref-item" id="motion-settling"><a class="ref-name" href="#motion-settling">motion.settling</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/motion/spring.blood#L400" target="_blank" rel="noopener" aria-label="motion.settling on GitHub">source ↗</a></div>

```blood sig
pub fn settling(s: Spring, eps: f32) -> f32
```

Seconds until a unit step (0 to 1 from rest) on `s` stays within
`eps` in position and `10 eps` a second in speed.


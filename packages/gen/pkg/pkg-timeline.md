---
title: timeline
description: Frame and shutter timing for video. 81 public items.
---

```sh
blood pkg add timeline
```

This page has the README from [pkg/timeline](https://github.com/anomalyco/blood/tree/v0.0.27/pkg/timeline) at v0.0.27, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Deterministic nanosecond timebase and edit-clock primitives in pure Blood: no capabilities, no
FFI, no dependencies, no UI or motion types.

| Module | Entry | Does |
|---|---|---|
| `time.blood` | `NS_PER_MS`, `NS_PER_S`, `ms`, `sec` | exact nanosecond conversions |
| | `Fps`, `Timebase`, `SubSamples`, `ShutterDeg`, `ShutterKernel` | refined integer and checked rational frame/shutter units and exposure kernels |
| | `frame_to_ns`, `frame_step_ns`, `total_frames_for`, `ns_to_frame` | drift-free exact integer and rational frame math |
| | `subsample_ns`, `shutter_weight` | centered sub-frame shutter taps and normalized symmetric weights |
| | `Span`, `Stagger` | choreographic beat intervals and ripple timing |
| | `ramp`, `smoother`, `ease_window`, `flash`, `to_secs_f32` | pure scalar envelopes over nanoseconds |
| | `loose_of_moves`, `loose_of_moves_shutter` | pure scalar motion-looseness envelopes |
| `edit_clock.blood` | `EditClock` | continuous source-clock editing (`capture`, `capture_timebase`, `play`, `ramp`, `at`, `when`, `exposure`, `duration`) |
| `shot_window.blood` | `ShotWindow`, `cut_frame` | inclusive shot intervals, pose clamping, exposure spans and cut-safe shutter taps |
| `time_ramp.blood` | `TimeRamp`, `SecondsRamp`, `TimePin`, `time_pin`, `SourceExposure`, `SpeedChange` | monotone pinned source clocks, first crossings, boundary exposure sampling and speed changes |
| | `Error` | typed `Timeline { detail }` refusal for clocks and ramps |

```blood show
let t = timeline.frame_to_ns(60, timeline.Fps(60u32))        // 1_000_000_000 ns
let shot = timeline.ShotWindow.at([timeline.ms(1000)], timeline.ms(1500))
let c = timeline.EditClock.capture(timeline.Fps(120u32), timeline.Fps(60u32), 80)?
c.play(120)?
let r = timeline.TimeRamp.compile([timeline.time_pin(0.0, 1.0, 1.0), timeline.time_pin(2.0, 2.0, 0.0)])?
```

## Contract

- **Exact time.** `frame_to_ns` floors `frame * 1_000_000_000 / fps` without intermediate
  overflow (saturating at `std.u64.MAX`); `ns_to_frame` is its exact integer inverse. Pure functions allocate nothing and
  are deterministic across machines.
- **Shutter sampling.** Sub-frame taps are symmetric around each frame centre, clamp safely at
  frame 0, and weights are bit-for-bit symmetric and sum to 1 up to per-tap `f32` rounding.
- **Edit clocks.** Takes advance by at least one captured frame per output tick; reversals are
  refused before any frame is duplicated. `exposure` rounds only at the captured-frame boundary.
- **Time ramps.** Pins need finite values, strictly increasing output times, and no hidden
  reversal inside a segment (a flat segment must stop). `first_crossing` returns the first visit
  of a source time; skipped source times return `None`.
- **Errors.** Failures are `Error.Timeline { detail }`; nothing is returned half-built.

## Out of scope

Canvas/render specs tied to `ui.Theme` (`CanvasSpec`, `EvenPx`, `BackingScale`,
`in_path_s`), linear-light color helpers (`mix_color`, `with_alpha`, `color_bytes`), arena IDs
(`TrackId`, `BeatId`, `TokenId`, `ClipId`), `Sample`, and the verifier-facing
`GlideClock` / `LOOSE_DT_NS` / `LOOSE_REACH` remain in downstream rendering packages.

## API

Generated with `blood map` and `blood show` from blood 0.0.27. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="timeline-EditClock"><a class="ref-name" href="#timeline-EditClock">timeline.EditClock</a><a class="ref-of" href="#of-timeline-EditClock">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/edit_clock.blood#L17" target="_blank" rel="noopener" title="timeline.EditClock on GitHub">pkg/timeline/edit_clock.blood ↗</a></div>

```blood sig
pub struct timeline.EditClock
```

A continuous source-clock edit over output frames.

<div class="ref-members" id="of-timeline-EditClock">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="timeline-EditClock-at" data-of="timeline.EditClock"><a class="ref-name" href="#timeline-EditClock-at">timeline.EditClock.at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/edit_clock.blood#L166" target="_blank" rel="noopener" title="timeline.EditClock.at on GitHub">pkg/timeline/edit_clock.blood ↗</a></div>

```blood sig
pub fn timeline.EditClock.at(c: EditClock, frame: f64) -> f64
```

Source playhead at output frame `frame`.

<div class="ref-item" id="timeline-EditClock-capture" data-of="timeline.EditClock"><a class="ref-name" href="#timeline-EditClock-capture">timeline.EditClock.capture</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/edit_clock.blood#L52" target="_blank" rel="noopener" title="timeline.EditClock.capture on GitHub">pkg/timeline/edit_clock.blood ↗</a></div>

```blood sig
pub fn timeline.EditClock.capture(source: Fps, delivery: Fps, first: u64) -> EditClock fails { Error }
```

Starts a clock at source frame `first`, delivering at `delivery` from a `source` capture.

<div class="ref-item" id="timeline-EditClock-capture_timebase" data-of="timeline.EditClock"><a class="ref-name" href="#timeline-EditClock-capture_timebase">timeline.EditClock.capture_timebase</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/edit_clock.blood#L44" target="_blank" rel="noopener" title="timeline.EditClock.capture_timebase on GitHub">pkg/timeline/edit_clock.blood ↗</a></div>

```blood sig
pub fn timeline.EditClock.capture_timebase(source: Timebase, delivery: Timebase, first: u64) -> EditClock fails { Error }
```

Starts a clock at source frame `first`, delivering at rational timebase `delivery` from a
`source` capture timebase. Fails `Error` when `source` is slower than `delivery`.

<div class="ref-item" id="timeline-EditClock-duration" data-of="timeline.EditClock"><a class="ref-name" href="#timeline-EditClock-duration">timeline.EditClock.duration</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/edit_clock.blood#L57" target="_blank" rel="noopener" title="timeline.EditClock.duration on GitHub">pkg/timeline/edit_clock.blood ↗</a></div>

```blood sig
pub fn timeline.EditClock.duration(c: EditClock) -> f64
```

Output duration in delivery frames of the programmed takes.

<div class="ref-item" id="timeline-EditClock-exposure" data-of="timeline.EditClock"><a class="ref-name" href="#timeline-EditClock-exposure">timeline.EditClock.exposure</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/edit_clock.blood#L178" target="_blank" rel="noopener" title="timeline.EditClock.exposure on GitHub">pkg/timeline/edit_clock.blood ↗</a></div>

```blood sig
pub fn timeline.EditClock.exposure(c: EditClock, frame: u64) -> u64
```

An exposure is one real image, never a dissolve of adjacent pointer poses. Rounds to the
nearest captured frame while leaving one frame per remaining in-range tick below the
exclusive end, so fractional-duration takes never duplicate their final exposure.

<div class="ref-item" id="timeline-EditClock-play" data-of="timeline.EditClock"><a class="ref-name" href="#timeline-EditClock-play">timeline.EditClock.play</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/edit_clock.blood#L100" target="_blank" rel="noopener" title="timeline.EditClock.play on GitHub">pkg/timeline/edit_clock.blood ↗</a></div>

```blood sig
pub fn timeline.EditClock.play(mut c: EditClock, to: u64) fails { Error }
```

Cruise at the current speed, up to but excluding source frame `to`.

<div class="ref-item" id="timeline-EditClock-ramp" data-of="timeline.EditClock"><a class="ref-name" href="#timeline-EditClock-ramp">timeline.EditClock.ramp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/edit_clock.blood#L107" target="_blank" rel="noopener" title="timeline.EditClock.ramp on GitHub">pkg/timeline/edit_clock.blood ↗</a></div>

```blood sig
pub fn timeline.EditClock.ramp(mut c: EditClock, to: u64, rate: f64) fails { Error }
```

Arrive at `rate` times real time at source frame `to`. Acceleration is zero on either side of
a join, so consecutive ramps can touch.

<div class="ref-item" id="timeline-EditClock-when" data-of="timeline.EditClock"><a class="ref-name" href="#timeline-EditClock-when">timeline.EditClock.when</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/edit_clock.blood#L200" target="_blank" rel="noopener" title="timeline.EditClock.when on GitHub">pkg/timeline/edit_clock.blood ↗</a></div>

```blood sig
pub fn timeline.EditClock.when(c: EditClock, source: u64) -> f64
```

First output frame whose playhead reaches source frame `source`.

</div>

<div class="ref-item" id="timeline-SecondsRamp"><a class="ref-name" href="#timeline-SecondsRamp">timeline.SecondsRamp</a><a class="ref-of" href="#of-timeline-SecondsRamp">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time_ramp.blood#L198" target="_blank" rel="noopener" title="timeline.SecondsRamp on GitHub">pkg/timeline/time_ramp.blood ↗</a></div>

```blood sig
pub struct timeline.SecondsRamp
```

A cue and a speed change are timed in seconds, not frame numbers. Require the delivery cadence
at the shutter boundary. A 180° exposure takes half a frame even when the speed ramps or the
timeline is retimed.

<div class="ref-members" id="of-timeline-SecondsRamp">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="timeline-SecondsRamp-at" data-of="timeline.SecondsRamp"><a class="ref-name" href="#timeline-SecondsRamp-at">timeline.SecondsRamp.at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time_ramp.blood#L208" target="_blank" rel="noopener" title="timeline.SecondsRamp.at on GitHub">pkg/timeline/time_ramp.blood ↗</a></div>

```blood sig
pub fn timeline.SecondsRamp.at(clock: SecondsRamp, seconds: f64) -> f64
```

Source seconds at output `seconds`.

<div class="ref-item" id="timeline-SecondsRamp-compile" data-of="timeline.SecondsRamp"><a class="ref-name" href="#timeline-SecondsRamp-compile">timeline.SecondsRamp.compile</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time_ramp.blood#L203" target="_blank" rel="noopener" title="timeline.SecondsRamp.compile on GitHub">pkg/timeline/time_ramp.blood ↗</a></div>

```blood sig
pub fn timeline.SecondsRamp.compile(pins: [TimePin]) -> SecondsRamp fails { Error }
```

Compiles a seconds-domain time ramp from `pins`.

<div class="ref-item" id="timeline-SecondsRamp-exposure" data-of="timeline.SecondsRamp"><a class="ref-name" href="#timeline-SecondsRamp-exposure">timeline.SecondsRamp.exposure</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time_ramp.blood#L219" target="_blank" rel="noopener" title="timeline.SecondsRamp.exposure on GitHub">pkg/timeline/time_ramp.blood ↗</a></div>

```blood sig
pub fn timeline.SecondsRamp.exposure(clock: SecondsRamp, centre_s: f64, fps: Fps, degrees: f64) -> SourceExposure
```

Source exposure around `centre_s` for a shutter of `degrees` at `fps` (negative or NaN
`degrees` is a closed shutter).

<div class="ref-item" id="timeline-SecondsRamp-first_crossing" data-of="timeline.SecondsRamp"><a class="ref-name" href="#timeline-SecondsRamp-first_crossing">timeline.SecondsRamp.first_crossing</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time_ramp.blood#L213" target="_blank" rel="noopener" title="timeline.SecondsRamp.first_crossing on GitHub">pkg/timeline/time_ramp.blood ↗</a></div>

```blood sig
pub fn timeline.SecondsRamp.first_crossing(clock: SecondsRamp, source_s: f64) -> Option<f64>
```

First output second whose source reaches `source_s`.

</div>

<div class="ref-item" id="timeline-ShotWindow"><a class="ref-name" href="#timeline-ShotWindow">timeline.ShotWindow</a><a class="ref-of" href="#of-timeline-ShotWindow">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/shot_window.blood#L8" target="_blank" rel="noopener" title="timeline.ShotWindow on GitHub">pkg/timeline/shot_window.blood ↗</a></div>

```blood sig
pub struct timeline.ShotWindow { first_ns: u64, last_ns: u64 }
```

Inclusive nanosecond interval of one shot. Defaults to the whole film.

<div class="ref-members" id="of-timeline-ShotWindow">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="timeline-ShotWindow-at" data-of="timeline.ShotWindow"><a class="ref-name" href="#timeline-ShotWindow-at">timeline.ShotWindow.at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/shot_window.blood#L14" target="_blank" rel="noopener" title="timeline.ShotWindow.at on GitHub">pkg/timeline/shot_window.blood ↗</a></div>

```blood sig
pub fn timeline.ShotWindow.at(cuts: [u64], t_ns: u64) -> ShotWindow
```

The shot containing `t_ns` for a cut list in any order; duplicate cuts are harmless.

<div class="ref-item" id="timeline-ShotWindow-pose_ns" data-of="timeline.ShotWindow"><a class="ref-name" href="#timeline-ShotWindow-pose_ns">timeline.ShotWindow.pose_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/shot_window.blood#L34" target="_blank" rel="noopener" title="timeline.ShotWindow.pose_ns on GitHub">pkg/timeline/shot_window.blood ↗</a></div>

```blood sig
pub fn timeline.ShotWindow.pose_ns(shot: ShotWindow, t_ns: u64, fps: Fps) -> u64
```

Replicate the nearest in-shot pose rather than measuring a glide across an edit. A still can be
inside a shot shorter than a frame.

<div class="ref-item" id="timeline-ShotWindow-span" data-of="timeline.ShotWindow"><a class="ref-name" href="#timeline-ShotWindow-span">timeline.ShotWindow.span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/shot_window.blood#L48" target="_blank" rel="noopener" title="timeline.ShotWindow.span on GitHub">pkg/timeline/shot_window.blood ↗</a></div>

```blood sig
pub fn timeline.ShotWindow.span(shot: ShotWindow, centre: u64, fps: Fps, shutter_deg: ShutterDeg) -> (u64, u64)
```

The exposed sub-interval of this shot around `centre`, clamped to the shot's bounds. Both ends
clamp to the shot so the interval stays ordered even when `centre` lies outside the shot.

<div class="ref-item" id="timeline-ShotWindow-tap" data-of="timeline.ShotWindow"><a class="ref-name" href="#timeline-ShotWindow-tap">timeline.ShotWindow.tap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/shot_window.blood#L75" target="_blank" rel="noopener" title="timeline.ShotWindow.tap on GitHub">pkg/timeline/shot_window.blood ↗</a></div>

```blood sig
pub fn timeline.ShotWindow.tap(shot: ShotWindow, frame: u64, ix: u8, fps: Fps, samples: SubSamples, shutter_deg: ShutterDeg) -> u64
```

At a cut, distribute the same weighted taps over the exposed part of this shot. Keep the exact
original sampling grid everywhere else, including the clamp at the very beginning of the film.

<div class="ref-item" id="timeline-ShotWindow-tap_ns" data-of="timeline.ShotWindow"><a class="ref-name" href="#timeline-ShotWindow-tap_ns">timeline.ShotWindow.tap_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/shot_window.blood#L59" target="_blank" rel="noopener" title="timeline.ShotWindow.tap_ns on GitHub">pkg/timeline/shot_window.blood ↗</a></div>

```blood sig
pub fn timeline.ShotWindow.tap_ns(shot: ShotWindow, centre: u64, ix: u8, fps: Fps, samples: SubSamples, shutter_deg: ShutterDeg) -> u64
```

At a cut, distribute the same weighted taps over the exposed part of this shot around `centre`
(an arbitrary timestamp in nanoseconds). Keep the exact original centered midpoint grid
everywhere else, including the clamp at the very beginning of the film.

</div>

<div class="ref-item" id="timeline-SourceExposure"><a class="ref-name" href="#timeline-SourceExposure">timeline.SourceExposure</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time_ramp.blood#L22" target="_blank" rel="noopener" title="timeline.SourceExposure on GitHub">pkg/timeline/time_ramp.blood ↗</a></div>

```blood sig
pub struct timeline.SourceExposure { open: f64, center: f64, close: f64 }
```

Source times at the open, centre and close of one output exposure.

<div class="ref-item" id="timeline-Span"><a class="ref-name" href="#timeline-Span">timeline.Span</a><a class="ref-of" href="#of-timeline-Span">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L430" target="_blank" rel="noopener" title="timeline.Span on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub struct timeline.Span { start_ns: u64, end_ns: u64 }
```

Choreographic beat interval: `end_ns` is when the next sequential beat may begin,
independent of how long background springs continue settling (`end_ns == start_ns` for impulses).

<div class="ref-members" id="of-timeline-Span">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="timeline-Span-after" data-of="timeline.Span"><a class="ref-name" href="#timeline-Span-after">timeline.Span.after</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L447" target="_blank" rel="noopener" title="timeline.Span.after on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub fn timeline.Span.after(s: Span, gap_ns: u64) -> u64
```

<div class="ref-item" id="timeline-Span-duration_ns" data-of="timeline.Span"><a class="ref-name" href="#timeline-Span-duration_ns">timeline.Span.duration_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L443" target="_blank" rel="noopener" title="timeline.Span.duration_ns on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub fn timeline.Span.duration_ns(s: Span) -> u64
```

<div class="ref-item" id="timeline-Span-early" data-of="timeline.Span"><a class="ref-name" href="#timeline-Span-early">timeline.Span.early</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L451" target="_blank" rel="noopener" title="timeline.Span.early on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub fn timeline.Span.early(s: Span, lead_ns: u64) -> u64
```

<div class="ref-item" id="timeline-Span-impulse" data-of="timeline.Span"><a class="ref-name" href="#timeline-Span-impulse">timeline.Span.impulse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L439" target="_blank" rel="noopener" title="timeline.Span.impulse on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub fn timeline.Span.impulse(at_ns: u64) -> Span
```

<div class="ref-item" id="timeline-Span-join" data-of="timeline.Span"><a class="ref-name" href="#timeline-Span-join">timeline.Span.join</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L459" target="_blank" rel="noopener" title="timeline.Span.join on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub fn timeline.Span.join(a: Span, b: Span) -> Span
```

<div class="ref-item" id="timeline-Span-new" data-of="timeline.Span"><a class="ref-name" href="#timeline-Span-new">timeline.Span.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L435" target="_blank" rel="noopener" title="timeline.Span.new on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub fn timeline.Span.new(start_ns: u64, end_ns: u64) -> Span
```

<div class="ref-item" id="timeline-Span-not_before" data-of="timeline.Span"><a class="ref-name" href="#timeline-Span-not_before">timeline.Span.not_before</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L455" target="_blank" rel="noopener" title="timeline.Span.not_before on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub fn timeline.Span.not_before(at_ns: u64, floor: Span) -> u64
```

</div>

<div class="ref-item" id="timeline-SpeedChange"><a class="ref-name" href="#timeline-SpeedChange">timeline.SpeedChange</a><a class="ref-of" href="#of-timeline-SpeedChange">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time_ramp.blood#L188" target="_blank" rel="noopener" title="timeline.SpeedChange on GitHub">pkg/timeline/time_ramp.blood ↗</a></div>

```blood sig
pub struct timeline.SpeedChange { initial: f64, hold: f64, blend: f64, final_rate: f64 }
```

A cue starts source time at zero. Both clocks are in seconds. Hold the initial rate, then ease
the *rate* over `blend` seconds. The playhead integrates the cosine once at build time, so the
source never stalls or jumps when a shot transitions out of slow motion.

<div class="ref-members" id="of-timeline-SpeedChange">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="timeline-SpeedChange-at_cue" data-of="timeline.SpeedChange"><a class="ref-name" href="#timeline-SpeedChange-at_cue">timeline.SpeedChange.at_cue</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time_ramp.blood#L372" target="_blank" rel="noopener" title="timeline.SpeedChange.at_cue on GitHub">pkg/timeline/time_ramp.blood ↗</a></div>

```blood sig
pub fn timeline.SpeedChange.at_cue(speed: SpeedChange, cue_ns: u64, end_ns: u64) -> SecondsRamp fails { Error }
```

Builds the seconds ramp for a speed change starting at `cue_ns` inside a take ending at `end_ns`.

</div>

<div class="ref-item" id="timeline-Stagger"><a class="ref-name" href="#timeline-Stagger">timeline.Stagger</a><a class="ref-of" href="#of-timeline-Stagger">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L468" target="_blank" rel="noopener" title="timeline.Stagger on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub struct timeline.Stagger { start_ns: u64, gap_ns: u64, count: u32 }
```

Ripple timing helper: `stagger.at(i)` spaces `count` items by `gap_ns`.

<div class="ref-members" id="of-timeline-Stagger">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="timeline-Stagger-at" data-of="timeline.Stagger"><a class="ref-name" href="#timeline-Stagger-at">timeline.Stagger.at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L478" target="_blank" rel="noopener" title="timeline.Stagger.at on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub fn timeline.Stagger.at(s: Stagger, ix: u64) -> u64
```

<div class="ref-item" id="timeline-Stagger-new" data-of="timeline.Stagger"><a class="ref-name" href="#timeline-Stagger-new">timeline.Stagger.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L474" target="_blank" rel="noopener" title="timeline.Stagger.new on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub fn timeline.Stagger.new(start_ns: u64, gap_ns: u64, count: u32) -> Stagger
```

<div class="ref-item" id="timeline-Stagger-span" data-of="timeline.Stagger"><a class="ref-name" href="#timeline-Stagger-span">timeline.Stagger.span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L482" target="_blank" rel="noopener" title="timeline.Stagger.span on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub fn timeline.Stagger.span(s: Stagger, item_dur_ns: u64) -> Span
```

</div>

<div class="ref-item" id="timeline-Timebase"><a class="ref-name" href="#timeline-Timebase">timeline.Timebase</a><a class="ref-of" href="#of-timeline-Timebase">12 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L63" target="_blank" rel="noopener" title="timeline.Timebase on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub struct timeline.Timebase
```

Strictly positive canonical rational frame rate (`num / den` frames per second).
Reduced by `gcd(num, den)` on construction so `num >= 1`, `den >= 1`, and `gcd(num, den) == 1`.

<div class="ref-members" id="of-timeline-Timebase">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="timeline-Timebase-den" data-of="timeline.Timebase"><a class="ref-name" href="#timeline-Timebase-den">timeline.Timebase.den</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L213" target="_blank" rel="noopener" title="timeline.Timebase.den on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub fn timeline.Timebase.den(tb: Timebase) -> u64
```

Canonical reduced denominator (seconds).

<div class="ref-item" id="timeline-Timebase-frame_step_ns" data-of="timeline.Timebase"><a class="ref-name" href="#timeline-Timebase-frame_step_ns">timeline.Timebase.frame_step_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L238" target="_blank" rel="noopener" title="timeline.Timebase.frame_step_ns on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub fn timeline.Timebase.frame_step_ns(tb: Timebase) -> u64
```

Exact floored duration of one frame (`floor(den * 1_000_000_000 / num)`),
saturating at `std.u64.MAX`.

<div class="ref-item" id="timeline-Timebase-frame_step_ns_checked" data-of="timeline.Timebase"><a class="ref-name" href="#timeline-Timebase-frame_step_ns_checked">timeline.Timebase.frame_step_ns_checked</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L232" target="_blank" rel="noopener" title="timeline.Timebase.frame_step_ns_checked on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub fn timeline.Timebase.frame_step_ns_checked(tb: Timebase) -> u64 fails { Error }
```

Exact floored duration of one frame (`floor(den * 1_000_000_000 / num)`).
Fails `Error.Timeline` when the result exceeds `std.u64.MAX`.

<div class="ref-item" id="timeline-Timebase-frame_to_ns" data-of="timeline.Timebase"><a class="ref-name" href="#timeline-Timebase-frame_to_ns">timeline.Timebase.frame_to_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L226" target="_blank" rel="noopener" title="timeline.Timebase.frame_to_ns on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub fn timeline.Timebase.frame_to_ns(tb: Timebase, frame: u64) -> u64
```

Exact drift-free timestamp for `frame`: `floor(frame * den * 1_000_000_000 / num)`,
saturating at `std.u64.MAX`.

<div class="ref-item" id="timeline-Timebase-frame_to_ns_checked" data-of="timeline.Timebase"><a class="ref-name" href="#timeline-Timebase-frame_to_ns_checked">timeline.Timebase.frame_to_ns_checked</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L217" target="_blank" rel="noopener" title="timeline.Timebase.frame_to_ns_checked on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub fn timeline.Timebase.frame_to_ns_checked(tb: Timebase, frame: u64) -> u64 fails { Error }
```

Exact drift-free timestamp for `frame`: `floor(frame * den * 1_000_000_000 / num)`.
Fails `Error.Timeline` when the result exceeds `std.u64.MAX`.

<div class="ref-item" id="timeline-Timebase-from_fps" data-of="timeline.Timebase"><a class="ref-name" href="#timeline-Timebase-from_fps">timeline.Timebase.from_fps</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L203" target="_blank" rel="noopener" title="timeline.Timebase.from_fps on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub fn timeline.Timebase.from_fps(fps: Fps) -> Timebase
```

Converts a refined integer frame rate `fps` to the canonical timebase `fps / 1`.

<div class="ref-item" id="timeline-Timebase-new" data-of="timeline.Timebase"><a class="ref-name" href="#timeline-Timebase-new">timeline.Timebase.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L193" target="_blank" rel="noopener" title="timeline.Timebase.new on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub fn timeline.Timebase.new(num: u64, den: u64) -> Timebase fails { Error }
```

Constructs a canonical rational timebase `num / den` frames per second.
Fails `Error.Timeline` when `num == 0` or `den == 0`.

<div class="ref-item" id="timeline-Timebase-ns_to_frame" data-of="timeline.Timebase"><a class="ref-name" href="#timeline-Timebase-ns_to_frame">timeline.Timebase.ns_to_frame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L253" target="_blank" rel="noopener" title="timeline.Timebase.ns_to_frame on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub fn timeline.Timebase.ns_to_frame(tb: Timebase, t_ns: u64) -> u64
```

Last frame whose exact floored nanosecond boundary is `<= t_ns`, saturating at `std.u64.MAX`.

<div class="ref-item" id="timeline-Timebase-ns_to_frame_checked" data-of="timeline.Timebase"><a class="ref-name" href="#timeline-Timebase-ns_to_frame_checked">timeline.Timebase.ns_to_frame_checked</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L245" target="_blank" rel="noopener" title="timeline.Timebase.ns_to_frame_checked on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub fn timeline.Timebase.ns_to_frame_checked(tb: Timebase, t_ns: u64) -> u64 fails { Error }
```

Last frame whose exact floored nanosecond boundary is `<= t_ns`:
`floor(((t_ns + 1) * num - 1) / (den * 1_000_000_000))`.
Fails `Error.Timeline` when the result exceeds `std.u64.MAX`.

<div class="ref-item" id="timeline-Timebase-num" data-of="timeline.Timebase"><a class="ref-name" href="#timeline-Timebase-num">timeline.Timebase.num</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L209" target="_blank" rel="noopener" title="timeline.Timebase.num on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub fn timeline.Timebase.num(tb: Timebase) -> u64
```

Canonical reduced numerator (frames).

<div class="ref-item" id="timeline-Timebase-total_frames_for" data-of="timeline.Timebase"><a class="ref-name" href="#timeline-Timebase-total_frames_for">timeline.Timebase.total_frames_for</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L271" target="_blank" rel="noopener" title="timeline.Timebase.total_frames_for on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub fn timeline.Timebase.total_frames_for(tb: Timebase, duration_ns: u64) -> u64
```

Total frame count covering `duration_ns` (at least 1 frame), saturating at `std.u64.MAX`.

<div class="ref-item" id="timeline-Timebase-total_frames_for_checked" data-of="timeline.Timebase"><a class="ref-name" href="#timeline-Timebase-total_frames_for_checked">timeline.Timebase.total_frames_for_checked</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L259" target="_blank" rel="noopener" title="timeline.Timebase.total_frames_for_checked on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub fn timeline.Timebase.total_frames_for_checked(tb: Timebase, duration_ns: u64) -> u64 fails { Error }
```

Total frame count covering `duration_ns` (at least 1 frame).
Fails `Error.Timeline` when the count exceeds `std.u64.MAX`.

</div>

<div class="ref-item" id="timeline-TimePin"><a class="ref-name" href="#timeline-TimePin">timeline.TimePin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time_ramp.blood#L9" target="_blank" rel="noopener" title="timeline.TimePin on GitHub">pkg/timeline/time_ramp.blood ↗</a></div>

```blood sig
pub struct timeline.TimePin { output: f64, source: f64, rate: f64 }
```

One binding of an output time to a source time and its signed rate.

<div class="ref-item" id="timeline-TimeRamp"><a class="ref-name" href="#timeline-TimeRamp">timeline.TimeRamp</a><a class="ref-of" href="#of-timeline-TimeRamp">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time_ramp.blood#L29" target="_blank" rel="noopener" title="timeline.TimeRamp on GitHub">pkg/timeline/time_ramp.blood ↗</a></div>

```blood sig
pub struct timeline.TimeRamp
```

A piecewise retimed source clock compiled from monotone output pins.

<div class="ref-members" id="of-timeline-TimeRamp">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="timeline-TimeRamp-at" data-of="timeline.TimeRamp"><a class="ref-name" href="#timeline-TimeRamp-at">timeline.TimeRamp.at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time_ramp.blood#L127" target="_blank" rel="noopener" title="timeline.TimeRamp.at on GitHub">pkg/timeline/time_ramp.blood ↗</a></div>

```blood sig
pub fn timeline.TimeRamp.at(clock: TimeRamp, t: f64) -> f64
```

Source time at output time `t` (clamped to the first or last pin outside the span; a NaN `t`
clamps to the first pin).

<div class="ref-item" id="timeline-TimeRamp-compile" data-of="timeline.TimeRamp"><a class="ref-name" href="#timeline-TimeRamp-compile">timeline.TimeRamp.compile</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time_ramp.blood#L105" target="_blank" rel="noopener" title="timeline.TimeRamp.compile on GitHub">pkg/timeline/time_ramp.blood ↗</a></div>

```blood sig
pub fn timeline.TimeRamp.compile(pins: [TimePin]) -> TimeRamp fails { Error }
```

Compiles `pins` (at least two, increasing output, no hidden reversal) into a time ramp.

<div class="ref-item" id="timeline-TimeRamp-exposure" data-of="timeline.TimeRamp"><a class="ref-name" href="#timeline-TimeRamp-exposure">timeline.TimeRamp.exposure</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time_ramp.blood#L150" target="_blank" rel="noopener" title="timeline.TimeRamp.exposure on GitHub">pkg/timeline/time_ramp.blood ↗</a></div>

```blood sig
pub fn timeline.TimeRamp.exposure(clock: TimeRamp, t: f64, shutter_deg: f64) -> SourceExposure
```

For pins in output **frames**. A cue in seconds uses `SecondsRamp`. Shutter angle is measured
against the output clock. Sample both boundaries, not centre ± instantaneous speed: the speed
can change inside this very shutter, including the last quarter frame of a stop. A negative or
NaN `shutter_deg` is a closed shutter: `open`, `center` and `close` all sample `t`.

<div class="ref-item" id="timeline-TimeRamp-first_crossing" data-of="timeline.TimeRamp"><a class="ref-name" href="#timeline-TimeRamp-first_crossing">timeline.TimeRamp.first_crossing</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time_ramp.blood#L163" target="_blank" rel="noopener" title="timeline.TimeRamp.first_crossing on GitHub">pkg/timeline/time_ramp.blood ↗</a></div>

```blood sig
pub fn timeline.TimeRamp.first_crossing(clock: TimeRamp, source: f64) -> Option<f64>
```

First output time that visits a given source time. Plateaus map to their first frame. A
retraced beat fires on the first pass; skipped source time outside the take has no timestamp.
Works in seconds, frames or ticks, provided pins and queries use the same units on each axis.

</div>


## Enums

<div class="ref-item" id="timeline-Error"><a class="ref-name" href="#timeline-Error">timeline.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L55" target="_blank" rel="noopener" title="timeline.Error on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub enum timeline.Error { Timeline { detail: str } }
```

Why a timebase, edit clock or time ramp refused its input.

- `Timeline { detail: str }`: A timebase, capture, take, speed change or ramp would break the clock's contract.

<div class="ref-item" id="timeline-ShutterKernel"><a class="ref-name" href="#timeline-ShutterKernel">timeline.ShutterKernel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L44" target="_blank" rel="noopener" title="timeline.ShutterKernel on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub enum timeline.ShutterKernel { Box, Trapezoid, Hann }
```

Temporal shutter exposure kernel used to weight sub-frame samples inside a frame window.

- `Box`: Uniform box window (`w(u) = 1.0`).
- `Trapezoid`: Rotary-blade trapezoid window with feathered entry/exit ramps (`r = max(0.20, 1/n)`).
- `Hann`: Raised-cosine Hann window (`w(u) = sin^2(pi * u)`, -31.5 dB first sidelobe).


## Refined types

<div class="ref-item" id="timeline-Fps"><a class="ref-name" href="#timeline-Fps">timeline.Fps</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L34" target="_blank" rel="noopener" title="timeline.Fps on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub type timeline.Fps = u32 where self >= 1 && self <= 240
```

Output frame rate (1..=240 fps).

<div class="ref-item" id="timeline-ShutterDeg"><a class="ref-name" href="#timeline-ShutterDeg">timeline.ShutterDeg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L40" target="_blank" rel="noopener" title="timeline.ShutterDeg on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub type timeline.ShutterDeg = u16 where self <= 360
```

Shutter angle in degrees (0..=360; 180 = standard half-frame cinema shutter).

<div class="ref-item" id="timeline-SubSamples"><a class="ref-name" href="#timeline-SubSamples">timeline.SubSamples</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L37" target="_blank" rel="noopener" title="timeline.SubSamples on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub type timeline.SubSamples = u8 where self >= 1 && self <= 16
```

Sub-frame shutter accumulation count (1 = crisp single sample; 2..=16 = linear-light motion blur).


## Functions

<div class="ref-item" id="timeline-cut_frame"><a class="ref-name" href="#timeline-cut_frame">timeline.cut_frame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/shot_window.blood#L27" target="_blank" rel="noopener" title="timeline.cut_frame on GitHub">pkg/timeline/shot_window.blood ↗</a></div>

```blood sig
pub fn timeline.cut_frame(cut_ns: u64, fps: Fps) -> u64
```

The first frame whose integer-nanosecond timestamp is at or after the cut.

<div class="ref-item" id="timeline-ease_window"><a class="ref-name" href="#timeline-ease_window">timeline.ease_window</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L513" target="_blank" rel="noopener" title="timeline.ease_window on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub fn timeline.ease_window(t_ns: u64, start_ns: u64, dur_ns: u64) -> f32
```

Eased window: `smoother(ramp(t_ns, start_ns, dur_ns))`.

<div class="ref-item" id="timeline-flash"><a class="ref-name" href="#timeline-flash">timeline.flash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L518" target="_blank" rel="noopener" title="timeline.flash on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub fn timeline.flash(t_ns: u64, at_ns: u64, decay_ns: u64) -> f32
```

A flash: zero before `at_ns`, instant attack to 1, then a convex decay to 0 over `decay_ns`.

<div class="ref-item" id="timeline-frame_step_ns"><a class="ref-name" href="#timeline-frame_step_ns">timeline.frame_step_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L314" target="_blank" rel="noopener" title="timeline.frame_step_ns on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub fn timeline.frame_step_ns(fps: Fps) -> u64
```

Exact frame duration in nanoseconds (`floor(1_000_000_000 / fps)`).

<div class="ref-item" id="timeline-frame_to_ns"><a class="ref-name" href="#timeline-frame_to_ns">timeline.frame_to_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L309" target="_blank" rel="noopener" title="timeline.frame_to_ns on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub fn timeline.frame_to_ns(frame: u64, fps: Fps) -> u64
```

Exact drift-free timestamp for `frame` at `fps`: `floor(frame * 1_000_000_000 / fps)`,
saturating at `std.u64.MAX`.

<div class="ref-item" id="timeline-loose_of_moves"><a class="ref-name" href="#timeline-loose_of_moves">timeline.loose_of_moves</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L536" target="_blank" rel="noopener" title="timeline.loose_of_moves on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub fn timeline.loose_of_moves(moved: [bool; 9]) -> f32
```

`loose` from sampled motion: `moved[k]` says whether the text moved into frame `k - 4`
(relative to now); the nearest moving frame sets how far the run has let go of the grid.

<div class="ref-item" id="timeline-loose_of_moves_shutter"><a class="ref-name" href="#timeline-loose_of_moves_shutter">timeline.loose_of_moves_shutter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L550" target="_blank" rel="noopener" title="timeline.loose_of_moves_shutter on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub fn timeline.loose_of_moves_shutter(moved: [bool; 9]) -> f32
```

Shutter-safe `loose` envelope: holds `1.0` whenever a run moves across either side of the
current frame's shutter window (`moved[4]` = `f-1 -> f` or `moved[5]` = `f -> f+1`), ramping
at `0.25` per frame on either side (well under the `0.35` `text_loose_pop` threshold).

<div class="ref-item" id="timeline-ms"><a class="ref-name" href="#timeline-ms">timeline.ms</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L11" target="_blank" rel="noopener" title="timeline.ms on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub fn timeline.ms(n: u64) -> u64
```

Converts `n` milliseconds to exact nanoseconds (saturating at `u64.MAX`).

<div class="ref-item" id="timeline-ns_to_frame"><a class="ref-name" href="#timeline-ns_to_frame">timeline.ns_to_frame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L324" target="_blank" rel="noopener" title="timeline.ns_to_frame on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub fn timeline.ns_to_frame(t_ns: u64, fps: Fps) -> u64
```

Last frame whose integer nanosecond boundary is `<= t_ns`, exact through `std.u64.MAX`.

<div class="ref-item" id="timeline-ramp"><a class="ref-name" href="#timeline-ramp">timeline.ramp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L494" target="_blank" rel="noopener" title="timeline.ramp on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub fn timeline.ramp(t_ns: u64, start_ns: u64, dur_ns: u64) -> f32
```

Linear progress of `t_ns` through `[start_ns, start_ns + dur_ns]`, clamped to `[0, 1]`.

<div class="ref-item" id="timeline-sec"><a class="ref-name" href="#timeline-sec">timeline.sec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L16" target="_blank" rel="noopener" title="timeline.sec on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub fn timeline.sec(s: f64) -> u64
```

Converts `s` seconds to the nearest nanosecond (halfway ties round up; clamps non-positive /
NaN to 0 and saturates at `std.u64.MAX`).

<div class="ref-item" id="timeline-shutter_weight"><a class="ref-name" href="#timeline-shutter_weight">timeline.shutter_weight</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L423" target="_blank" rel="noopener" title="timeline.shutter_weight on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub fn timeline.shutter_weight(kernel: ShutterKernel, k: u8, n: SubSamples) -> f32
```

Normalized shutter sample weight for tap `k` in `0..n` (`0.0` when `k >= n`).
Guaranteed bit-for-bit symmetric (`w(k) == w(n - 1 - k)`). Each tap is normalized in `f64` and
rounded to `f32` before returning, so `sum_{k=0..n-1} w(k)` carries per-tap `f32` rounding even
when accumulated in `f64`. For `n` in `1..=16`, the sum in increasing tap order `0..n` is
within `std.f32.EPSILON` of `1.0` in both `f32` and `f64`.

<div class="ref-item" id="timeline-smoother"><a class="ref-name" href="#timeline-smoother">timeline.smoother</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L505" target="_blank" rel="noopener" title="timeline.smoother on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub fn timeline.smoother(u: f32) -> f32
```

Minimum-jerk quintic smootherstep: continuous velocity and acceleration at both rests.

<div class="ref-item" id="timeline-subsample_ns"><a class="ref-name" href="#timeline-subsample_ns">timeline.subsample_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L359" target="_blank" rel="noopener" title="timeline.subsample_ns on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub fn timeline.subsample_ns(frame: u64, fps: Fps, sub_ix: u8, samples: SubSamples, shutter_deg: ShutterDeg) -> u64
```

Shutter sub-sample timestamp for `sub_ix` in `0..samples` placed at centered midpoints
`u_k = (k + 0.5) / n` inside `[base - open/2, base + open/2]` for `shutter_deg` of frame
`frame` at `fps` (clamped at `0` when `base < open/2` without `u64` underflow).

<div class="ref-item" id="timeline-time_pin"><a class="ref-name" href="#timeline-time_pin">timeline.time_pin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time_ramp.blood#L16" target="_blank" rel="noopener" title="timeline.time_pin on GitHub">pkg/timeline/time_ramp.blood ↗</a></div>

```blood sig
pub fn timeline.time_pin(output: f64, source: f64, rate: f64) -> TimePin
```

Constructs a time pin.

<div class="ref-item" id="timeline-to_secs_f32"><a class="ref-name" href="#timeline-to_secs_f32">timeline.to_secs_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L528" target="_blank" rel="noopener" title="timeline.to_secs_f32 on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub fn timeline.to_secs_f32(t_ns: u64) -> f32
```

Seconds since the scene start, as `f32`.

<div class="ref-item" id="timeline-total_frames_for"><a class="ref-name" href="#timeline-total_frames_for">timeline.total_frames_for</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L319" target="_blank" rel="noopener" title="timeline.total_frames_for on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub fn timeline.total_frames_for(duration_ns: u64, fps: Fps) -> u64
```

Total frame count covering `duration_ns` at `fps` (at least 1 frame for positive durations).


## Constants

<div class="ref-item" id="timeline-NS_PER_MS"><a class="ref-name" href="#timeline-NS_PER_MS">timeline.NS_PER_MS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L6" target="_blank" rel="noopener" title="timeline.NS_PER_MS on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub const timeline.NS_PER_MS: u64
```

<div class="ref-item" id="timeline-NS_PER_S"><a class="ref-name" href="#timeline-NS_PER_S">timeline.NS_PER_S</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L7" target="_blank" rel="noopener" title="timeline.NS_PER_S on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub const timeline.NS_PER_S: u64
```

<div class="ref-item" id="timeline-Timebase-NTSC_23_976"><a class="ref-name" href="#timeline-Timebase-NTSC_23_976">timeline.Timebase.NTSC_23_976</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L69" target="_blank" rel="noopener" title="timeline.Timebase.NTSC_23_976 on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub const timeline.Timebase.NTSC_23_976: Timebase
```

Standard NTSC film frame rate (`24000 / 1001` fps).

<div class="ref-item" id="timeline-Timebase-NTSC_29_97"><a class="ref-name" href="#timeline-Timebase-NTSC_29_97">timeline.Timebase.NTSC_29_97</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L72" target="_blank" rel="noopener" title="timeline.Timebase.NTSC_29_97 on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub const timeline.Timebase.NTSC_29_97: Timebase
```

Standard NTSC video frame rate (`30000 / 1001` fps).

<div class="ref-item" id="timeline-Timebase-NTSC_59_94"><a class="ref-name" href="#timeline-Timebase-NTSC_59_94">timeline.Timebase.NTSC_59_94</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood#L75" target="_blank" rel="noopener" title="timeline.Timebase.NTSC_59_94 on GitHub">pkg/timeline/time.blood ↗</a></div>

```blood sig
pub const timeline.Timebase.NTSC_59_94: Timebase
```

Standard NTSC high frame rate (`60000 / 1001` fps).


## Trait implementations

<p class="ref-impls"><code id="timeline-Eq_for_Error">Eq for timeline.Error</code> <code id="timeline-Eq_for_ShotWindow">Eq for timeline.ShotWindow</code> <code id="timeline-Eq_for_ShutterKernel">Eq for timeline.ShutterKernel</code> <code id="timeline-Eq_for_SourceExposure">Eq for timeline.SourceExposure</code> <code id="timeline-Eq_for_Span">Eq for timeline.Span</code> <code id="timeline-Eq_for_SpeedChange">Eq for timeline.SpeedChange</code> <code id="timeline-Eq_for_Stagger">Eq for timeline.Stagger</code> <code id="timeline-Eq_for_Timebase">Eq for timeline.Timebase</code> <code id="timeline-Eq_for_TimePin">Eq for timeline.TimePin</code> <code id="timeline-Hash_for_Timebase">Hash for timeline.Timebase</code> <code id="timeline-Ord_for_Timebase">Ord for timeline.Timebase</code> <code id="timeline-Show_for_Error">Show for timeline.Error</code> <code id="timeline-Show_for_ShotWindow">Show for timeline.ShotWindow</code> <code id="timeline-Show_for_ShutterKernel">Show for timeline.ShutterKernel</code> <code id="timeline-Show_for_SourceExposure">Show for timeline.SourceExposure</code> <code id="timeline-Show_for_Span">Show for timeline.Span</code> <code id="timeline-Show_for_SpeedChange">Show for timeline.SpeedChange</code> <code id="timeline-Show_for_Stagger">Show for timeline.Stagger</code> <code id="timeline-Show_for_Timebase">Show for timeline.Timebase</code> <code id="timeline-Show_for_TimePin">Show for timeline.TimePin</code></p>


## Files

| File | Items |
|---|---|
| [pkg/timeline/edit_clock.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/edit_clock.blood) | 9 |
| [pkg/timeline/shot_window.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/shot_window.blood) | 7 |
| [pkg/timeline/time_ramp.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time_ramp.blood) | 15 |
| [pkg/timeline/time.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/timeline/time.blood) | 50 |

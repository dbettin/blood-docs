---
title: audio
description: Sound synthesis, scores and ready-made effects. 792 public items.
---

```sh
blood pkg add audio
```

This page has the README from [pkg/audio](https://github.com/anomalyco/blood/tree/v0.0.28/pkg/audio) at v0.0.28, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

| Package | What it does |
|---|---|
| `audio` | Sound synthesis, scores and ready-made effects. |
| `audio.sfx` | Sound synthesis, scores and ready-made effects. |

Pure-Blood zero-allocation studio DSP, synthesizer racks, score DSL, and objective audio QA.

- **Capabilities:** `caps: []` (no `std.sys.Fs`). WAV encoding and decoding run in memory. Callers
  write bytes via `std.sys.Fs.write`. The render kernel uses no C FFI or warm heap allocations.
- **Layout:**
  - `core/` — sample buffers, polyphase Blackman-sinc resampling (`PolyphaseResampler`, stateful streaming `MonoResampler`) and bandlimited sinc sampling (`resample.blood`), mono/stereo 16/24-bit PCM and 32-bit IEEE float WAV encoding (plus byte-preserving arbitrary-channel interleaved 16-bit PCM via `encode_wav_pcm16` without float conversion or dither) plus 8/16/24/32-bit PCM and 32-bit float WAV decoding (mono fold-down for multichannel via `decode_wav_mono`), fast trig/exp math and 1% settling-time / exponential time-constant helpers (`settle_s_to_tau_ms`, `tau_ms_to_settle_s`, `tau_ms_coeff`), radix-2 FFT (including checked variants and `fft_radix2_shape_ok`) and Hann window, groove grids, harmony/scales, Foley-to-beat sync (`measure_transient_offset_s`, `schedule_delay_ms`), fixed-capacity power-of-two mono PCM ring buffer (`ring.blood`: `Ring`)
  - `dsp/` — oscillators, filters (SVF, 4-stage nonlinear ZDF `LadderFilter` & 2x oversampled `Ladder2x`, LR8 mono-bass, HP4, with `*_at_sr` rate-parameterized helpers), 2x/4x oversampled tape saturation (`TapeSaturator`, `TapeSaturator4x`), uniform partitioned-FFT convolution (`convolve.blood`: `Convolver`, `StereoConvolver` including true-stereo `LL/LR/RL/RR`), 16-voice polyphonic virtual-analog synth (`analog_poly.blood`, `analog_presets.blood`: `AnalogPolySynth`, `AnalogPolyVoice`, `AnalogPatch` with `moog_lead_or_bass`, `cs80_brass_pad`, `juno_strings`, `horror_drone`), 3-phase ensemble chorus and stereo tape wow/flutter (`modfx.blood`: `EnsembleChorus`, `TapeDrift`), 24-voice FM with pitch glide, sustain/gate release, configurable sample rate, custom operator ratios/levels/mod index, and per-operator ADSR (`FmVoice`, `FmPatch`, `FmOpEnv`), 3-band and 5-formant SATB vocal choir (`FormantFilter`, `VocalVoice`, `VoicePart`, `FormantShape5`), `< 1 cent` Karplus-Strong plucked string (`PluckVoice`), 8-bit NES/GameBoy chiptune (`ChipOsc`, `ChipVoice`), Reese with explicit `release` and configurable sample rate (`ReeseBass`), 2x oversampled `BraamHorn` (with key-tracking, dynamic bell flare, and breath/lip-buzz onset), 6-voice / 10 s `SwellBank` (with `add_from_buffer`), 16-mode modal resonators (including inharmonic cathedral `Bell`), 4-voice polyphonic CinemaDrum, orthogonal FDN reverb with configurable input HPF, 12-tap stereo early reflections, and passive 2-band LF/HF damping, `GritFx` (decimator/bitcrusher/tape/2-tap chorus), dynamics/limiting, automation, DC-removed chunk level metrics (`ChunkMetrics`, `measure_chunk`, `level_db`), pitch tools (`YinDetector`, TD-PSOLA `psola_shift`, phase-locked STFT `phase_vocoder_stretch` / `phase_vocoder_pitch_shift`), offline mouth de-clicker (`declick.blood`: `declick`, `DeclickStrength`), Silero-compatible VAD hysteresis and live endpointing (`vad.blood`: `VadParams`, `vad_probs_to_segments`, `LiveVadEndpoint`), and adaptive noise-floor pause segmentation (`pause.blood`: `SpeechFrames`, `SpeechFramer`, `PauseSegmenter`)
  - `score/` — declarative `Score`, `Rack`, typed `*Spec` DSL (`VocalSpec`, `PluckSpec`, `ChipSpec`, `BoomSpec`, `GlassSpec`, `ModalSpec`, `GritSpec`), offline, stem-separated (`StemBuffer`, `Score.bounce_stems`), and seamless-loop bounces (`LoopSpec`, `bounce_loop`, `master_loop`)
  - `verify/` — multi-rate BS.1770-4 LUFS, true-peak, LRA, spectral balance, click/seam QA; silent critic (`analyze_critic`: per-bar 20–50 Hz spread, bar-lag spectral-envelope correlation, `> 15 dB` sharp transients, `attack_loss_db`)
  - `tests/` — zero-allocation and DSP invariants; vocoder, Foley-sync and critic checks against real control signals (`tests/signals.blood`)

## audio.sfx

Deterministic procedural sound effects, calibrated foley, modal strikes, granular scanning, and
production cues in pure Blood (`caps: []`, zero FFI, zero filesystem access).

### Audio Stack Position

`pkg/audio/sfx` sits at **Layer 2 (Generation)** and depends downward **only** on `pkg/audio`:

| Layer | Role | Package |
|---|---|---|
| 1 | Signal processing, buffers, WAV codec, mastering, QA | `pkg/audio` |
| **2** | **Generation: procedural SFX, foley, instruments, effects** | **`pkg/audio/sfx`** |
| 3 | Plugin ABI | *(separate)* |
| 4 | Arrangement, mixer, timelines, songs | *(separate — e.g. `MixGraph`, `Ensemble`)* |
| 5 | Applications, sample kits, visualizers | *(separate)* |

`pkg/audio/sfx` owns no timelines, no `MixGraph`, no `std.sys.Fs` sample loaders, and no UI drawing.
Cues that accept external audio (`Track.mix_buffer`, `Track.grains`,
`Track.add_cinema_impact_with`) take pre-decoded `audio.Buffer` values or `[f32]` slices.

### Modules

- `track.blood` — `Track` interleaved stereo accumulator, zero-copy `to_buffer`,
  `master_clean` / `master_loop` (via `audio.master_buffer_lufs` / `audio.master_loop`),
  `mix_buffer` (via `audio.sinc_stereo_bandlimited` when downsampling, `audio.sinc8_stereo` when
  upsampling), `white_noise`, and 64-bit arbitrary-rate `Biquad`.
- `synth.blood` — `tap`, `chime`, `sweep`, `brush`, `glide_tone`, `sub_lock`, tactile UI/document
  foley presets (`key_tick`, `mouse_click`, `stamp_thunk`, `wipe_zip`, `modal_pop`, `tab_switch`,
  `ticker_tick`, `cha_ching`, `page_flip`, `highlighter_swipe`), `add_room_tone` (Paul Kellet
  pink noise), and `add_early_reflections` (Schroeder comb/allpass).
- `modal.blood` — 8-mode parallel 2-pole `f64` modal resonator (`ModalMaterial`, `strike`,
  `clack`, `friction`) with arbitrary sample rates, explicit `dur_ms` T60, `Felt`, and `> 8 kHz`
  contact-air excitation (complementing `audio.ModalVoice`'s fixed-48 kHz 16-mode SIMD voice).
- `sampler.blood` — pure-buffer `Track.sample` and `Track.sample_hit` one-shot playback
  (via `audio.sinc_stereo_bandlimited` and `audio.Buffer.onset_ns`, zero `Fs`).
- `grains.blood` — `GrainScan` and `Track.grains` (4-overlap Hann granular scanner over
  `audio.sinc_stereo_bandlimited` when `|step| > 1.0` and `audio.sinc8_stereo` otherwise).
- `velvet.blood` — `VelvetCue`, `add_bronze_gong`, and `add_velvet_swell` (bowed bass drone,
  sub-drop, and detuned bronze tam-tam).
- `foley.blood` — `FoleyLevel` (`Hero`, `Accent`, `Tactile`, `Shimmer`, `Bed`) calibrated gain
  vocabulary and high-level cues (`lock_hit`, `cascade_tick`, `whoosh`, `proof_stamp`,
  `verify_chime`, `key_press`).
- `cinema_sfx.blood` — `add_studio_bed` (seamless periodic drone + warmed air),
  `add_anticipation_riser`, `add_cinema_impact` (pure synthesis), `add_cinema_impact_with`
  (optional gated transient slices), `add_harmonic_tick`, and `harmonic_tick_hz`.
- `sfx_tests.blood` — hermetic tests (`marks: [.Leaf]`, zero WAV files on disk).

### Quick Example

```blood show
let tr = audio.sfx.Track.new(audio.ms_to_ns(2000.0), audio.SR)
tr.add_studio_bed(2.0, 55.0, -36.0)
tr.add_anticipation_riser(0.5, 0.25, -14.0)
tr.add_cinema_impact(0.5, 1.0, -6.0)
tr.add_harmonic_tick(0.75, audio.sfx.harmonic_tick_hz(3), 0.15, -14.0)
let mastered: audio.Buffer = tr.master_clean(-16.5, -1.6)
```

## API

Generated with `blood map` and `blood show` from blood 0.0.28. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="audio-AdsrEnv"><a class="ref-name" href="#audio-AdsrEnv">audio.AdsrEnv</a><a class="ref-of" href="#of-audio-AdsrEnv">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_presets.blood#L381" target="_blank" rel="noopener" title="audio.AdsrEnv on GitHub">pkg/audio/dsp/synth/analog_presets.blood ↗</a></div>

```blood sig
pub struct audio.AdsrEnv { stage: AdsrStage, value: f32, att_c: f32, dec_c: f32, sustain: f32, rel_c: f32 }
```

Exponential analog-style ADSR envelope (`24` bytes, `@derive(Copy)`).

<div class="ref-members" id="of-audio-AdsrEnv">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-AdsrEnv-gate_off" data-of="audio.AdsrEnv"><a class="ref-name" href="#audio-AdsrEnv-gate_off">audio.AdsrEnv.gate_off</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_presets.blood#L406" target="_blank" rel="noopener" title="audio.AdsrEnv.gate_off on GitHub">pkg/audio/dsp/synth/analog_presets.blood ↗</a></div>

```blood sig
fn audio.AdsrEnv.gate_off(mut e: AdsrEnv)
```

<div class="ref-item" id="audio-AdsrEnv-gate_on" data-of="audio.AdsrEnv"><a class="ref-name" href="#audio-AdsrEnv-gate_on">audio.AdsrEnv.gate_on</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_presets.blood#L401" target="_blank" rel="noopener" title="audio.AdsrEnv.gate_on on GitHub">pkg/audio/dsp/synth/analog_presets.blood ↗</a></div>

```blood sig
fn audio.AdsrEnv.gate_on(mut e: AdsrEnv, reset_zero: bool)
```

<div class="ref-item" id="audio-AdsrEnv-set_rates" data-of="audio.AdsrEnv"><a class="ref-name" href="#audio-AdsrEnv-set_rates">audio.AdsrEnv.set_rates</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_presets.blood#L390" target="_blank" rel="noopener" title="audio.AdsrEnv.set_rates on GitHub">pkg/audio/dsp/synth/analog_presets.blood ↗</a></div>

```blood sig
fn audio.AdsrEnv.set_rates(mut e: AdsrEnv, att_ms: f32, dec_ms: f32, sustain: f32, rel_ms: f32, sr: f32)
```

<div class="ref-item" id="audio-AdsrEnv-step" data-of="audio.AdsrEnv"><a class="ref-name" href="#audio-AdsrEnv-step">audio.AdsrEnv.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_presets.blood#L413" target="_blank" rel="noopener" title="audio.AdsrEnv.step on GitHub">pkg/audio/dsp/synth/analog_presets.blood ↗</a></div>

```blood sig
fn audio.AdsrEnv.step(mut e: AdsrEnv) -> f32
```

</div>

<div class="ref-item" id="audio-AllpassStage"><a class="ref-name" href="#audio-AllpassStage">audio.AllpassStage</a><a class="ref-of" href="#of-audio-AllpassStage">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/saturate.blood#L11" target="_blank" rel="noopener" title="audio.AllpassStage on GitHub">pkg/audio/dsp/fx/saturate.blood ↗</a></div>

```blood sig
pub struct audio.AllpassStage { a: f32, x1: f32, y1: f32 }
```

Single first-order allpass stage `H(z) = (a + z^-2) / (1 + a*z^-2)` inside a polyphase branch
(runs at 1x rate so `z^-1` in branch corresponds to `z^-2` at 2x rate).

<div class="ref-members" id="of-audio-AllpassStage">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-AllpassStage-flush_denorm" data-of="audio.AllpassStage"><a class="ref-name" href="#audio-AllpassStage-flush_denorm">audio.AllpassStage.flush_denorm</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/saturate.blood#L25" target="_blank" rel="noopener" title="audio.AllpassStage.flush_denorm on GitHub">pkg/audio/dsp/fx/saturate.blood ↗</a></div>

```blood sig
pub fn audio.AllpassStage.flush_denorm(mut st: AllpassStage)
```

Flushes subnormal delay samples (`x1`, `y1`) to zero.

<div class="ref-item" id="audio-AllpassStage-step" data-of="audio.AllpassStage"><a class="ref-name" href="#audio-AllpassStage-step">audio.AllpassStage.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/saturate.blood#L17" target="_blank" rel="noopener" title="audio.AllpassStage.step on GitHub">pkg/audio/dsp/fx/saturate.blood ↗</a></div>

```blood sig
pub fn audio.AllpassStage.step(mut st: AllpassStage, x: f32) -> f32
```

</div>

<div class="ref-item" id="audio-AnalogLfo"><a class="ref-name" href="#audio-AnalogLfo">audio.AnalogLfo</a><a class="ref-of" href="#of-audio-AnalogLfo">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_presets.blood#L451" target="_blank" rel="noopener" title="audio.AnalogLfo on GitHub">pkg/audio/dsp/synth/analog_presets.blood ↗</a></div>

```blood sig
pub struct audio.AnalogLfo { phase: f32, hold: f32, delay_env: f32, delay_inc: f32 }
```

Per-voice LFO with optional delayed fade-in (`16` bytes, `@derive(Copy)`).

<div class="ref-members" id="of-audio-AnalogLfo">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-AnalogLfo-on_note" data-of="audio.AnalogLfo"><a class="ref-name" href="#audio-AnalogLfo-on_note">audio.AnalogLfo.on_note</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_presets.blood#L458" target="_blank" rel="noopener" title="audio.AnalogLfo.on_note on GitHub">pkg/audio/dsp/synth/analog_presets.blood ↗</a></div>

```blood sig
fn audio.AnalogLfo.on_note(mut lfo: AnalogLfo, sync: bool, delay_ms: f32, sr: f32, mut rng: u64)
```

<div class="ref-item" id="audio-AnalogLfo-step" data-of="audio.AnalogLfo"><a class="ref-name" href="#audio-AnalogLfo-step">audio.AnalogLfo.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_presets.blood#L474" target="_blank" rel="noopener" title="audio.AnalogLfo.step on GitHub">pkg/audio/dsp/synth/analog_presets.blood ↗</a></div>

```blood sig
fn audio.AnalogLfo.step(mut lfo: AnalogLfo, shape: LfoShape, rate_hz: f32, sr: f32, mut rng: u64) -> f32
```

</div>

<div class="ref-item" id="audio-AnalogPatch"><a class="ref-name" href="#audio-AnalogPatch">audio.AnalogPatch</a><a class="ref-of" href="#of-audio-AnalogPatch">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_presets.blood#L18" target="_blank" rel="noopener" title="audio.AnalogPatch on GitHub">pkg/audio/dsp/synth/analog_presets.blood ↗</a></div>

```blood sig
pub struct audio.AnalogPatch { osc1_shape: OscShape, osc1_level: f32, osc1_pw: f32, osc1_semi: f32, osc1_detune: f32, osc2_shape: OscShape, osc2_level: f32, osc2_pw: f32, osc2_semi: f32, osc2_detune: f32, sub_oct: u8, sub_shape: OscShape, sub_level: f32, noise_level: f32, noise_pink: f32, unison: u8, unison_detune: f32, unison_spread: f32, hpf_cutoff_hz: f32, hpf_res: f32, hpf_env_oct: f32, lpf_cutoff_hz: f32, lpf_res: f32, lpf_drive: f32, lpf_keytrack: f32, lpf_vel_oct: f32, lpf_env_oct: f32, amp_attack_ms: f32, amp_decay_ms: f32, amp_sustain: f32, amp_release_ms: f32, mod_attack_ms: f32, mod_decay_ms: f32, mod_sustain: f32, mod_release_ms: f32, mod_pitch_st: f32, lfo1_shape: LfoShape, lfo1_rate_hz: f32, lfo1_sync: bool, lfo1_delay_ms: f32, lfo1_pitch_cents: f32, lfo1_pwm: f32, lfo1_cutoff_oct: f32, lfo2_shape: LfoShape, lfo2_rate_hz: f32, lfo2_sync: bool, lfo2_pitch_cents: f32, lfo2_pwm: f32, lfo2_cutoff_oct: f32, mod_wheel_pitch_cents: f32, mod_wheel_cutoff_oct: f32, glide_ms: f32, drift: f32, drift_cents: f32, pan_spread: f32, vel_amp: f32, gain: f32 }
```

Complete patch definition for `AnalogPolySynth`. Passed by borrow to avoid implicit large
copies; all numeric parameters are sanitized against non-finite values when applied.

- `osc1_shape: OscShape`: Oscillator 1 waveform.
- `osc1_level: f32`: Oscillator 1 linear mix level (`[0.0, 1.5]`).
- `osc1_pw: f32`: Oscillator 1 pulse width for `OscShape.Pulse` (`[0.05, 0.95]`).
- `osc1_semi: f32`: Oscillator 1 coarse pitch offset in semitones (`[-36.0, 36.0]`).
- `osc1_detune: f32`: Oscillator 1 fine detune in cents (`[-100.0, 100.0]`).
- `osc2_shape: OscShape`: Oscillator 2 waveform.
- `osc2_level: f32`: Oscillator 2 linear mix level (`[0.0, 1.5]`).
- `osc2_pw: f32`: Oscillator 2 pulse width for `OscShape.Pulse` (`[0.05, 0.95]`).
- `osc2_semi: f32`: Oscillator 2 coarse pitch offset in semitones (`[-36.0, 36.0]`).
- `osc2_detune: f32`: Oscillator 2 fine detune in cents (`[-100.0, 100.0]`).
- `sub_oct: u8`: Sub-oscillator octave drop below the note (`0` = off, `1` = -1 oct, `2` = -2 oct).
- `sub_shape: OscShape`: Sub-oscillator waveform (typically `OscShape.Sine` or `OscShape.Pulse`).
- `sub_level: f32`: Sub-oscillator linear mix level (`[0.0, 1.5]`).
- `noise_level: f32`: Noise generator mix level (`[0.0, 1.0]`).
- `noise_pink: f32`: Noise color blend (`0.0` = white, `1.0` = pink 1/f).
- `unison: u8`: Unison detuned sub-oscillator count per voice (`1..=8`).
- `unison_detune: f32`: Total symmetric unison detune spread in cents (`[0.0, 80.0]`).
- `unison_spread: f32`: Unison stereo pan width (`[0.0, 1.0]`).
- `hpf_cutoff_hz: f32`: CS-80 style pre-ladder resonant high-pass cutoff in Hz (`<= 20.0` bypasses HPF).
- `hpf_res: f32`: High-pass resonance in `[0.0, 0.95]` (mapped to `CytomicSvf` Q).
- `hpf_env_oct: f32`: Modulation envelope depth into HPF cutoff in octaves (`[-6.0, 6.0]`).
- `lpf_cutoff_hz: f32`: 2x oversampled 4-pole nonlinear `Ladder2x` base cutoff in Hz (`[20.0, 18000.0]`).
- `lpf_res: f32`: Ladder resonance in `[0.0, 1.0]` (`res_k` in `[0.0, 3.99]`).
- `lpf_drive: f32`: Ladder input drive (`[0.5, 4.0]`).
- `lpf_keytrack: f32`: Filter keyboard tracking relative to middle C (MIDI 60) (`[0.0, 1.0]`).
- `lpf_vel_oct: f32`: Velocity-to-LPF cutoff boost in octaves (`[0.0, 6.0]`).
- `lpf_env_oct: f32`: Modulation envelope depth into LPF cutoff in octaves (`[-6.0, 8.0]`).
- `amp_attack_ms: f32`: Amplitude envelope attack time in milliseconds (`[0.5, 12000.0]`).
- `amp_decay_ms: f32`: Amplitude envelope decay time in milliseconds (`[1.0, 15000.0]`).
- `amp_sustain: f32`: Amplitude envelope sustain level (`[0.0, 1.0]`).
- `amp_release_ms: f32`: Amplitude envelope release time in milliseconds (`[2.0, 18000.0]`).
- `mod_attack_ms: f32`: Filter/modulation envelope attack time in milliseconds (`[0.5, 12000.0]`).
- `mod_decay_ms: f32`: Filter/modulation envelope decay time in milliseconds (`[1.0, 15000.0]`).
- `mod_sustain: f32`: Filter/modulation envelope sustain level (`[0.0, 1.0]`).
- `mod_release_ms: f32`: Filter/modulation envelope release time in milliseconds (`[2.0, 18000.0]`).
- `mod_pitch_st: f32`: Modulation envelope pitch sweep in semitones (`[-24.0, 24.0]`).
- `lfo1_shape: LfoShape`: LFO 1 waveform.
- `lfo1_rate_hz: f32`: LFO 1 rate in Hz (`[0.02, 40.0]`).
- `lfo1_sync: bool`: Whether LFO 1 resets its phase on `note_on`.
- `lfo1_delay_ms: f32`: LFO 1 delayed fade-in time in milliseconds (`[0.0, 4000.0]`).
- `lfo1_pitch_cents: f32`: LFO 1 pitch vibrato depth in cents (`[-200.0, 200.0]`).
- `lfo1_pwm: f32`: LFO 1 pulse-width modulation depth (`[-0.45, 0.45]`).
- `lfo1_cutoff_oct: f32`: LFO 1 LPF cutoff modulation depth in octaves (`[-4.0, 4.0]`).
- `lfo2_shape: LfoShape`: LFO 2 waveform.
- `lfo2_rate_hz: f32`: LFO 2 rate in Hz (`[0.02, 40.0]`).
- `lfo2_sync: bool`: Whether LFO 2 resets its phase on `note_on`.
- `lfo2_pitch_cents: f32`: LFO 2 pitch vibrato depth in cents (`[-200.0, 200.0]`).
- `lfo2_pwm: f32`: LFO 2 pulse-width modulation depth (`[-0.45, 0.45]`).
- `lfo2_cutoff_oct: f32`: LFO 2 LPF cutoff modulation depth in octaves (`[-4.0, 4.0]`).
- `mod_wheel_pitch_cents: f32`: Extra LFO 1 vibrato depth (cents) added at full mod wheel (`1.0`).
- `mod_wheel_cutoff_oct: f32`: Extra LPF cutoff lift (octaves) added at full mod wheel (`1.0`).
- `glide_ms: f32`: Portamento / pitch glide time in milliseconds (`0.0` disables glide).
- `drift: f32`: Deterministic per-voice analog component drift amount (`[0.0, 1.0]`).
- `drift_cents: f32`: Peak slow pitch wander amplitude in cents at `drift = 1.0` (`[0.0, 25.0]`).
- `pan_spread: f32`: Subtle per-voice stereo pan spread (`[0.0, 1.0]`).
- `vel_amp: f32`: Velocity sensitivity for voice amplitude (`[0.0, 1.0]`).
- `gain: f32`: Per-voice output gain trim (`[0.0, 2.0]`).

<div class="ref-members" id="of-audio-AnalogPatch">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-AnalogPatch-cs80_brass_pad" data-of="audio.AnalogPatch"><a class="ref-name" href="#audio-AnalogPatch-cs80_brass_pad">audio.AnalogPatch.cs80_brass_pad</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_presets.blood#L200" target="_blank" rel="noopener" title="audio.AnalogPatch.cs80_brass_pad on GitHub">pkg/audio/dsp/synth/analog_presets.blood ↗</a></div>

```blood sig
pub fn audio.AnalogPatch.cs80_brass_pad() -> AnalogPatch
```

Lush CS-80 inspired dual-saw/pulse brass pad with resonant HPF into `Ladder2x`, slow filter
bloom, delayed vibrato, and wide stereo analog drift.

<div class="ref-item" id="audio-AnalogPatch-default" data-of="audio.AnalogPatch"><a class="ref-name" href="#audio-AnalogPatch-default">audio.AnalogPatch.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_presets.blood#L148" target="_blank" rel="noopener" title="audio.AnalogPatch.default on GitHub">pkg/audio/dsp/synth/analog_presets.blood ↗</a></div>

```blood sig
pub fn audio.AnalogPatch.default() -> AnalogPatch
```

Default balanced dual-saw subtractive patch.

<div class="ref-item" id="audio-AnalogPatch-horror_drone" data-of="audio.AnalogPatch"><a class="ref-name" href="#audio-AnalogPatch-horror_drone">audio.AnalogPatch.horror_drone</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_presets.blood#L305" target="_blank" rel="noopener" title="audio.AnalogPatch.horror_drone on GitHub">pkg/audio/dsp/synth/analog_presets.blood ↗</a></div>

```blood sig
pub fn audio.AnalogPatch.horror_drone() -> AnalogPatch
```

Dark detuned low-end sub-pad with wide 6-voice unison, heavy deterministic drift, pink noise,
and slow evolving `Ladder2x` modulation for tense cinema beds.

<div class="ref-item" id="audio-AnalogPatch-juno_strings" data-of="audio.AnalogPatch"><a class="ref-name" href="#audio-AnalogPatch-juno_strings">audio.AnalogPatch.juno_strings</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_presets.blood#L253" target="_blank" rel="noopener" title="audio.AnalogPatch.juno_strings on GitHub">pkg/audio/dsp/synth/analog_presets.blood ↗</a></div>

```blood sig
pub fn audio.AnalogPatch.juno_strings() -> AnalogPatch
```

Bright Juno-inspired PWM pulse + saw + sub string pad tailored for `EnsembleChorus`.

<div class="ref-item" id="audio-AnalogPatch-moog_lead_or_bass" data-of="audio.AnalogPatch"><a class="ref-name" href="#audio-AnalogPatch-moog_lead_or_bass">audio.AnalogPatch.moog_lead_or_bass</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_presets.blood#L153" target="_blank" rel="noopener" title="audio.AnalogPatch.moog_lead_or_bass on GitHub">pkg/audio/dsp/synth/analog_presets.blood ↗</a></div>

```blood sig
pub fn audio.AnalogPatch.moog_lead_or_bass() -> AnalogPatch
```

Fat dual-saw + `-1` oct square sub patch with warm driven `Ladder2x` and snappy filter decay.

</div>

<div class="ref-item" id="audio-AnalogPolySynth"><a class="ref-name" href="#audio-AnalogPolySynth">audio.AnalogPolySynth</a><a class="ref-of" href="#of-audio-AnalogPolySynth">15 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_poly.blood#L410" target="_blank" rel="noopener" title="audio.AnalogPolySynth on GitHub">pkg/audio/dsp/synth/analog_poly.blood ↗</a></div>

```blood sig
pub struct audio.AnalogPolySynth { patch: AnalogPatch, voices: std.Vec<AnalogPolyVoice>, max_voices: u64, sr: f32, seed: u64, seq: u64, mod_wheel: f32, pitch_bend_st: f32, last_note_oct: f32, has_last_note: bool }
```

Pre-allocated polyphonic virtual-analog synthesizer (default 16 voices, up to 32).

<div class="ref-members" id="of-audio-AnalogPolySynth">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-AnalogPolySynth-active_voices" data-of="audio.AnalogPolySynth"><a class="ref-name" href="#audio-AnalogPolySynth-active_voices">audio.AnalogPolySynth.active_voices</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_poly.blood#L617" target="_blank" rel="noopener" title="audio.AnalogPolySynth.active_voices on GitHub">pkg/audio/dsp/synth/analog_poly.blood ↗</a></div>

```blood sig
pub fn audio.AnalogPolySynth.active_voices(s: AnalogPolySynth) -> u64
```

Number of voices currently sounding (gated or releasing).

<div class="ref-item" id="audio-AnalogPolySynth-all_notes_off" data-of="audio.AnalogPolySynth"><a class="ref-name" href="#audio-AnalogPolySynth-all_notes_off">audio.AnalogPolySynth.all_notes_off</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_poly.blood#L596" target="_blank" rel="noopener" title="audio.AnalogPolySynth.all_notes_off on GitHub">pkg/audio/dsp/synth/analog_poly.blood ↗</a></div>

```blood sig
pub fn audio.AnalogPolySynth.all_notes_off(mut s: AnalogPolySynth)
```

Releases every currently gated voice so it decays cleanly along its release envelope.

<div class="ref-item" id="audio-AnalogPolySynth-new" data-of="audio.AnalogPolySynth"><a class="ref-name" href="#audio-AnalogPolySynth-new">audio.AnalogPolySynth.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_poly.blood#L424" target="_blank" rel="noopener" title="audio.AnalogPolySynth.new on GitHub">pkg/audio/dsp/synth/analog_poly.blood ↗</a></div>

```blood sig
pub fn audio.AnalogPolySynth.new(patch: AnalogPatch, seed: u64) -> AnalogPolySynth
```

Creates a 16-voice 48 kHz `AnalogPolySynth` loaded with `patch` and seeded deterministically.

<div class="ref-item" id="audio-AnalogPolySynth-note_off" data-of="audio.AnalogPolySynth"><a class="ref-name" href="#audio-AnalogPolySynth-note_off">audio.AnalogPolySynth.note_off</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_poly.blood#L580" target="_blank" rel="noopener" title="audio.AnalogPolySynth.note_off on GitHub">pkg/audio/dsp/synth/analog_poly.blood ↗</a></div>

```blood sig
pub fn audio.AnalogPolySynth.note_off(mut s: AnalogPolySynth, freq_hz: f32)
```

Releases all gated voices whose trigger-time pitch is within `0.15` semitones of `freq_hz`,
matched rate-independently (above the `8.0` Hz floor) across sample-rate changes while keeping
`note_midi` clamped for filter keytracking.

<div class="ref-item" id="audio-AnalogPolySynth-note_off_midi" data-of="audio.AnalogPolySynth"><a class="ref-name" href="#audio-AnalogPolySynth-note_off_midi">audio.AnalogPolySynth.note_off_midi</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_poly.blood#L589" target="_blank" rel="noopener" title="audio.AnalogPolySynth.note_off_midi on GitHub">pkg/audio/dsp/synth/analog_poly.blood ↗</a></div>

```blood sig
pub fn audio.AnalogPolySynth.note_off_midi(mut s: AnalogPolySynth, midi: f32)
```

Releases all gated voices matching fractional MIDI note `midi` (within `0.15` semitones),
clamping `midi` to `[-12.0, 140.0]` like `AnalogPolySynth.note_on_midi` and matching
rate-independently against trigger-time pitch while keeping `note_midi` clamped for keytracking.

<div class="ref-item" id="audio-AnalogPolySynth-note_on" data-of="audio.AnalogPolySynth"><a class="ref-name" href="#audio-AnalogPolySynth-note_on">audio.AnalogPolySynth.note_on</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_poly.blood#L539" target="_blank" rel="noopener" title="audio.AnalogPolySynth.note_on on GitHub">pkg/audio/dsp/synth/analog_poly.blood ↗</a></div>

```blood sig
pub fn audio.AnalogPolySynth.note_on(mut s: AnalogPolySynth, freq_hz: f32, vel: f32)
```

Triggers a note at `freq_hz` Hz with linear velocity `vel` (`[0.0, 1.25]`). Non-finite or
non-positive `freq_hz` / `vel` values are ignored.

<div class="ref-item" id="audio-AnalogPolySynth-note_on_midi" data-of="audio.AnalogPolySynth"><a class="ref-name" href="#audio-AnalogPolySynth-note_on_midi">audio.AnalogPolySynth.note_on_midi</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_poly.blood#L555" target="_blank" rel="noopener" title="audio.AnalogPolySynth.note_on_midi on GitHub">pkg/audio/dsp/synth/analog_poly.blood ↗</a></div>

```blood sig
pub fn audio.AnalogPolySynth.note_on_midi(mut s: AnalogPolySynth, midi: f32, vel: f32)
```

Triggers a note at fractional MIDI note number `midi` (`69.0 = A4 = 440 Hz`).

<div class="ref-item" id="audio-AnalogPolySynth-render_stereo_add" data-of="audio.AnalogPolySynth"><a class="ref-name" href="#audio-AnalogPolySynth-render_stereo_add">audio.AnalogPolySynth.render_stereo_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_poly.blood#L654" target="_blank" rel="noopener" title="audio.AnalogPolySynth.render_stereo_add on GitHub">pkg/audio/dsp/synth/analog_poly.blood ↗</a></div>

```blood sig
pub fn audio.AnalogPolySynth.render_stereo_add(mut s: AnalogPolySynth, mut out_lr: [f32], frames: u64)
```

Renders `frames` stereo frames (clamped to `out_lr.len / 2`) and adds them into the interleaved
stereo slice `out_lr` (`[L0, R0, L1, R1, ...]`) with zero heap allocations.

<div class="ref-item" id="audio-AnalogPolySynth-reset" data-of="audio.AnalogPolySynth"><a class="ref-name" href="#audio-AnalogPolySynth-reset">audio.AnalogPolySynth.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_poly.blood#L607" target="_blank" rel="noopener" title="audio.AnalogPolySynth.reset on GitHub">pkg/audio/dsp/synth/analog_poly.blood ↗</a></div>

```blood sig
pub fn audio.AnalogPolySynth.reset(mut s: AnalogPolySynth)
```

Immediately silences all voices and restores deterministic per-voice state from `seed`.

<div class="ref-item" id="audio-AnalogPolySynth-set_mod_wheel" data-of="audio.AnalogPolySynth"><a class="ref-name" href="#audio-AnalogPolySynth-set_mod_wheel">audio.AnalogPolySynth.set_mod_wheel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_poly.blood#L626" target="_blank" rel="noopener" title="audio.AnalogPolySynth.set_mod_wheel on GitHub">pkg/audio/dsp/synth/analog_poly.blood ↗</a></div>

```blood sig
pub fn audio.AnalogPolySynth.set_mod_wheel(mut s: AnalogPolySynth, amount: f32)
```

Sets the modulation wheel amount (`[0.0, 1.0]`). Non-finite values default to `0.0`.

<div class="ref-item" id="audio-AnalogPolySynth-set_patch" data-of="audio.AnalogPolySynth"><a class="ref-name" href="#audio-AnalogPolySynth-set_patch">audio.AnalogPolySynth.set_patch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_poly.blood#L455" target="_blank" rel="noopener" title="audio.AnalogPolySynth.set_patch on GitHub">pkg/audio/dsp/synth/analog_poly.blood ↗</a></div>

```blood sig
pub fn audio.AnalogPolySynth.set_patch(mut s: AnalogPolySynth, patch: AnalogPatch)
```

Replaces the active patch (borrows `patch`; zero heap allocations) and updates active envelope
rates smoothly for subsequent samples.

<div class="ref-item" id="audio-AnalogPolySynth-set_pitch_bend" data-of="audio.AnalogPolySynth"><a class="ref-name" href="#audio-AnalogPolySynth-set_pitch_bend">audio.AnalogPolySynth.set_pitch_bend</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_poly.blood#L631" target="_blank" rel="noopener" title="audio.AnalogPolySynth.set_pitch_bend on GitHub">pkg/audio/dsp/synth/analog_poly.blood ↗</a></div>

```blood sig
pub fn audio.AnalogPolySynth.set_pitch_bend(mut s: AnalogPolySynth, semitones: f32)
```

Sets pitch bend in semitones (`[-24.0, 24.0]`). Non-finite values default to `0.0`.

<div class="ref-item" id="audio-AnalogPolySynth-set_sample_rate" data-of="audio.AnalogPolySynth"><a class="ref-name" href="#audio-AnalogPolySynth-set_sample_rate">audio.AnalogPolySynth.set_sample_rate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_poly.blood#L468" target="_blank" rel="noopener" title="audio.AnalogPolySynth.set_sample_rate on GitHub">pkg/audio/dsp/synth/analog_poly.blood ↗</a></div>

```blood sig
pub fn audio.AnalogPolySynth.set_sample_rate(mut s: AnalogPolySynth, sr_hz: f32)
```

Updates the sample rate in Hz (non-positive or non-finite falls back to `SR_F32`).

<div class="ref-item" id="audio-AnalogPolySynth-step_stereo" data-of="audio.AnalogPolySynth"><a class="ref-name" href="#audio-AnalogPolySynth-step_stereo">audio.AnalogPolySynth.step_stereo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_poly.blood#L636" target="_blank" rel="noopener" title="audio.AnalogPolySynth.step_stereo on GitHub">pkg/audio/dsp/synth/analog_poly.blood ↗</a></div>

```blood sig
pub fn audio.AnalogPolySynth.step_stereo(mut s: AnalogPolySynth) -> (f32, f32)
```

Steps all active voices by one sample and returns their stereo sum `(left, right)`.

<div class="ref-item" id="audio-AnalogPolySynth-with_config" data-of="audio.AnalogPolySynth"><a class="ref-name" href="#audio-AnalogPolySynth-with_config">audio.AnalogPolySynth.with_config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_poly.blood#L430" target="_blank" rel="noopener" title="audio.AnalogPolySynth.with_config on GitHub">pkg/audio/dsp/synth/analog_poly.blood ↗</a></div>

```blood sig
pub fn audio.AnalogPolySynth.with_config(patch: AnalogPatch, max_voices: u64, sr_hz: f32, seed: u64) -> AnalogPolySynth
```

Creates an `AnalogPolySynth` with `max_voices` (clamped to `1..=32`; `0` selects `16`),
`sr_hz` (non-positive or non-finite falls back to `SR_F32`), and deterministic `seed`.

</div>

<div class="ref-item" id="audio-AnalogPolyVoice"><a class="ref-name" href="#audio-AnalogPolyVoice">audio.AnalogPolyVoice</a><a class="ref-of" href="#of-audio-AnalogPolyVoice">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_poly.blood#L29" target="_blank" rel="noopener" title="audio.AnalogPolyVoice on GitHub">pkg/audio/dsp/synth/analog_poly.blood ↗</a></div>

```blood sig
pub struct audio.AnalogPolyVoice { active: bool, gate: bool, note_seq: u64, note_midi: f32, vel: f32, cur_oct: f32, target_oct: f32, glide_c: f32, osc1: [PolyBlepOsc; 8], osc2: [PolyBlepOsc; 8], sub: PolyBlepOsc, pink: PinkNoise, rng: u64, drift_s0: f32, drift_s1: f32, drift_s2: f32, pitch_tol_cents: f32, cutoff_tol_oct: f32, pan_base: f32, amp_env: AdsrEnv, mod_env: AdsrEnv, lfo1: AnalogLfo, lfo2: AnalogLfo, hpf_l: CytomicSvf, hpf_r: CytomicSvf, hpf_on: bool, lpf_l: Ladder2x, lpf_r: Ladder2x, ctl_rem: u32, last_l: f32, last_r: f32, steal_l: f32, steal_r: f32, steal_decay: f32, .. }
```

One stereo voice of `AnalogPolySynth`. Omits `Copy` because it embeds two `Ladder2x`
filters; construct pools with `new_analog_pool` and borrow via `mut` or view.

<div class="ref-members" id="of-audio-AnalogPolyVoice">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-AnalogPolyVoice-new" data-of="audio.AnalogPolyVoice"><a class="ref-name" href="#audio-AnalogPolyVoice-new">audio.AnalogPolyVoice.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_poly.blood#L68" target="_blank" rel="noopener" title="audio.AnalogPolyVoice.new on GitHub">pkg/audio/dsp/synth/analog_poly.blood ↗</a></div>

```blood sig
pub fn audio.AnalogPolyVoice.new(sr_hz: f32, seed: u64) -> AnalogPolyVoice
```

Creates one idle `AnalogPolyVoice` seeded deterministically from `seed` for `sr_hz`.

<div class="ref-item" id="audio-AnalogPolyVoice-step" data-of="audio.AnalogPolyVoice"><a class="ref-name" href="#audio-AnalogPolyVoice-step">audio.AnalogPolyVoice.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_poly.blood#L258" target="_blank" rel="noopener" title="audio.AnalogPolyVoice.step on GitHub">pkg/audio/dsp/synth/analog_poly.blood ↗</a></div>

```blood sig
fn audio.AnalogPolyVoice.step(mut v: AnalogPolyVoice, p: AnalogPatch, mod_wheel: f32, bend_st: f32, sr: f32) -> (f32, f32)
```

<div class="ref-item" id="audio-AnalogPolyVoice-trigger" data-of="audio.AnalogPolyVoice"><a class="ref-name" href="#audio-AnalogPolyVoice-trigger">audio.AnalogPolyVoice.trigger</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_poly.blood#L180" target="_blank" rel="noopener" title="audio.AnalogPolyVoice.trigger on GitHub">pkg/audio/dsp/synth/analog_poly.blood ↗</a></div>

```blood sig
fn audio.AnalogPolyVoice.trigger(mut v: AnalogPolyVoice, p: AnalogPatch, freq_hz: f32, vel: f32, seq: u64, start_oct: f32, use_glide: bool, mod_wheel: f32, sr: f32)
```

</div>

<div class="ref-item" id="audio-AutoLanes"><a class="ref-name" href="#audio-AutoLanes">audio.AutoLanes</a><a class="ref-of" href="#of-audio-AutoLanes">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/automation.blood#L73" target="_blank" rel="noopener" title="audio.AutoLanes on GitHub">pkg/audio/dsp/automation.blood ↗</a></div>

```blood sig
pub struct audio.AutoLanes { ramps: [AutoRamp; 9], values: [f32; 9], touched: [bool; 9] }
```

Fixed-size automation state: `AUTO_LANES` ramps, their current values, and which lanes are live.

<div class="ref-members" id="of-audio-AutoLanes">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-AutoLanes-advance" data-of="audio.AutoLanes"><a class="ref-name" href="#audio-AutoLanes-advance">audio.AutoLanes.advance</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/automation.blood#L123" target="_blank" rel="noopener" title="audio.AutoLanes.advance on GitHub">pkg/audio/dsp/automation.blood ↗</a></div>

```blood sig
pub fn audio.AutoLanes.advance(mut a: AutoLanes, frames: u64)
```

Advances every live ramp by `frames` (one control quantum) and refreshes the lane values.

<div class="ref-item" id="audio-AutoLanes-new" data-of="audio.AutoLanes"><a class="ref-name" href="#audio-AutoLanes-new">audio.AutoLanes.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/automation.blood#L79" target="_blank" rel="noopener" title="audio.AutoLanes.new on GitHub">pkg/audio/dsp/automation.blood ↗</a></div>

```blood sig
pub fn audio.AutoLanes.new() -> AutoLanes
```

<div class="ref-item" id="audio-AutoLanes-reset" data-of="audio.AutoLanes"><a class="ref-name" href="#audio-AutoLanes-reset">audio.AutoLanes.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/automation.blood#L152" target="_blank" rel="noopener" title="audio.AutoLanes.reset on GitHub">pkg/audio/dsp/automation.blood ↗</a></div>

```blood sig
pub fn audio.AutoLanes.reset(mut a: AutoLanes)
```

<div class="ref-item" id="audio-AutoLanes-start" data-of="audio.AutoLanes"><a class="ref-name" href="#audio-AutoLanes-start">audio.AutoLanes.start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/automation.blood#L103" target="_blank" rel="noopener" title="audio.AutoLanes.start on GitHub">pkg/audio/dsp/automation.blood ↗</a></div>

```blood sig
pub fn audio.AutoLanes.start(mut a: AutoLanes, p: AutoParam, from: f32, to: f32, dur_frames: u64, curve: AutoCurve, from_current: bool)
```

Starts a ramp on `p` over `dur_frames` (`0` = immediate). With `from_current`, the ramp starts
from the lane's present value, using `from` as the rack fallback on first touch.

<div class="ref-item" id="audio-AutoLanes-start_lagged" data-of="audio.AutoLanes"><a class="ref-name" href="#audio-AutoLanes-start_lagged">audio.AutoLanes.start_lagged</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/automation.blood#L109" target="_blank" rel="noopener" title="audio.AutoLanes.start_lagged on GitHub">pkg/audio/dsp/automation.blood ↗</a></div>

```blood sig
pub fn audio.AutoLanes.start_lagged(mut a: AutoLanes, p: AutoParam, from: f32, to: f32, dur_frames: u64, curve: AutoCurve, from_current: bool, lag: u64)
```

`AutoLanes.start` for a ramp that begins `lag` frames after the last control boundary (a
mid-quantum event). Advances consume that lag before any time counts toward the ramp.

<div class="ref-item" id="audio-AutoLanes-value_or" data-of="audio.AutoLanes"><a class="ref-name" href="#audio-AutoLanes-value_or">audio.AutoLanes.value_or</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/automation.blood#L147" target="_blank" rel="noopener" title="audio.AutoLanes.value_or on GitHub">pkg/audio/dsp/automation.blood ↗</a></div>

```blood sig
pub fn audio.AutoLanes.value_or(a: AutoLanes, p: AutoParam, fallback: f32) -> f32
```

The lane value for `p`, or `fallback` while the lane has never been automated.

</div>

<div class="ref-item" id="audio-AutoRamp"><a class="ref-name" href="#audio-AutoRamp">audio.AutoRamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/automation.blood#L59" target="_blank" rel="noopener" title="audio.AutoRamp on GitHub">pkg/audio/dsp/automation.blood ↗</a></div>

```blood sig
pub struct audio.AutoRamp { active: bool, from: f32, to: f32, pos: u64, total: u64, curve: AutoCurve, lag: u64 }
```

- `lag: u64`: Frames of the current quantum that had already played when a mid-quantum ramp started; the next `advance` moves it only by the frames that really elapsed.

<div class="ref-item" id="audio-BeatGrid"><a class="ref-name" href="#audio-BeatGrid">audio.BeatGrid</a><a class="ref-of" href="#of-audio-BeatGrid">9 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/groove.blood#L6" target="_blank" rel="noopener" title="audio.BeatGrid on GitHub">pkg/audio/core/groove.blood ↗</a></div>

```blood sig
pub struct audio.BeatGrid { bpm: f64, beats_per_bar: u32, steps_per_beat: u32 }
```

Shared tempo & bar/beat/16th subdivision clock.

<div class="ref-members" id="of-audio-BeatGrid">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-BeatGrid-bar_beat_ns" data-of="audio.BeatGrid"><a class="ref-name" href="#audio-BeatGrid-bar_beat_ns">audio.BeatGrid.bar_beat_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/groove.blood#L47" target="_blank" rel="noopener" title="audio.BeatGrid.bar_beat_ns on GitHub">pkg/audio/core/groove.blood ↗</a></div>

```blood sig
pub fn audio.BeatGrid.bar_beat_ns(g: BeatGrid, bar_1based: u32, beat_1based: f64) -> u64
```

Nanosecond timestamp of 1-based `bar` (`1..`) and 1-based `beat` (`1.0..`, e.g. `1, 1.0` -> `0 ns`).

<div class="ref-item" id="audio-BeatGrid-bar_ns" data-of="audio.BeatGrid"><a class="ref-name" href="#audio-BeatGrid-bar_ns">audio.BeatGrid.bar_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/groove.blood#L38" target="_blank" rel="noopener" title="audio.BeatGrid.bar_ns on GitHub">pkg/audio/core/groove.blood ↗</a></div>

```blood sig
pub fn audio.BeatGrid.bar_ns(g: BeatGrid) -> u64
```

<div class="ref-item" id="audio-BeatGrid-bar_step_ns" data-of="audio.BeatGrid"><a class="ref-name" href="#audio-BeatGrid-bar_step_ns">audio.BeatGrid.bar_step_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/groove.blood#L55" target="_blank" rel="noopener" title="audio.BeatGrid.bar_step_ns on GitHub">pkg/audio/core/groove.blood ↗</a></div>

```blood sig
pub fn audio.BeatGrid.bar_step_ns(g: BeatGrid, bar_1based: u32, step_0based: u32) -> u64
```

Nanosecond timestamp of 1-based `bar` and 0-based 16th `step` (`0..15`).

<div class="ref-item" id="audio-BeatGrid-bars_ns" data-of="audio.BeatGrid"><a class="ref-name" href="#audio-BeatGrid-bars_ns">audio.BeatGrid.bars_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/groove.blood#L42" target="_blank" rel="noopener" title="audio.BeatGrid.bars_ns on GitHub">pkg/audio/core/groove.blood ↗</a></div>

```blood sig
pub fn audio.BeatGrid.bars_ns(g: BeatGrid, bars: u32) -> u64
```

<div class="ref-item" id="audio-BeatGrid-beat_ns" data-of="audio.BeatGrid"><a class="ref-name" href="#audio-BeatGrid-beat_ns">audio.BeatGrid.beat_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/groove.blood#L25" target="_blank" rel="noopener" title="audio.BeatGrid.beat_ns on GitHub">pkg/audio/core/groove.blood ↗</a></div>

```blood sig
pub fn audio.BeatGrid.beat_ns(g: BeatGrid) -> u64
```

<div class="ref-item" id="audio-BeatGrid-beat_s" data-of="audio.BeatGrid"><a class="ref-name" href="#audio-BeatGrid-beat_s">audio.BeatGrid.beat_s</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/groove.blood#L21" target="_blank" rel="noopener" title="audio.BeatGrid.beat_s on GitHub">pkg/audio/core/groove.blood ↗</a></div>

```blood sig
pub fn audio.BeatGrid.beat_s(g: BeatGrid) -> f64
```

<div class="ref-item" id="audio-BeatGrid-new" data-of="audio.BeatGrid"><a class="ref-name" href="#audio-BeatGrid-new">audio.BeatGrid.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/groove.blood#L17" target="_blank" rel="noopener" title="audio.BeatGrid.new on GitHub">pkg/audio/core/groove.blood ↗</a></div>

```blood sig
pub fn audio.BeatGrid.new(bpm: f64) -> BeatGrid
```

<div class="ref-item" id="audio-BeatGrid-step_ns" data-of="audio.BeatGrid"><a class="ref-name" href="#audio-BeatGrid-step_ns">audio.BeatGrid.step_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/groove.blood#L33" target="_blank" rel="noopener" title="audio.BeatGrid.step_ns on GitHub">pkg/audio/core/groove.blood ↗</a></div>

```blood sig
pub fn audio.BeatGrid.step_ns(g: BeatGrid) -> u64
```

<div class="ref-item" id="audio-BeatGrid-steps_per_bar" data-of="audio.BeatGrid"><a class="ref-name" href="#audio-BeatGrid-steps_per_bar">audio.BeatGrid.steps_per_bar</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/groove.blood#L29" target="_blank" rel="noopener" title="audio.BeatGrid.steps_per_bar on GitHub">pkg/audio/core/groove.blood ↗</a></div>

```blood sig
pub fn audio.BeatGrid.steps_per_bar(g: BeatGrid) -> u32
```

</div>

<div class="ref-item" id="audio-BoomSpec"><a class="ref-name" href="#audio-BoomSpec">audio.BoomSpec</a><a class="ref-of" href="#of-audio-BoomSpec">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/specs.blood#L85" target="_blank" rel="noopener" title="audio.BoomSpec on GitHub">pkg/audio/score/specs.blood ↗</a></div>

```blood sig
pub struct audio.BoomSpec { at_ns: u64, midi: f32, vel: f32, decay_ms: f32, punch: f32, grit: f32, room: f32 }
```

One monumental trailer `CinemaDrum` impact: 49 Hz-class sub, seismic tail, mallet crack + snap.

- `midi: f32`: Fractional MIDI note (`31.0` = G1 = 49.0 Hz).

<div class="ref-members" id="of-audio-BoomSpec">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-BoomSpec-at" data-of="audio.BoomSpec"><a class="ref-name" href="#audio-BoomSpec-at">audio.BoomSpec.at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/specs.blood#L96" target="_blank" rel="noopener" title="audio.BoomSpec.at on GitHub">pkg/audio/score/specs.blood ↗</a></div>

```blood sig
pub fn audio.BoomSpec.at(spec: BoomSpec, at_ns: u64) -> BoomSpec
```

</div>

<div class="ref-item" id="audio-BraamHorn"><a class="ref-name" href="#audio-BraamHorn">audio.BraamHorn</a><a class="ref-of" href="#of-audio-BraamHorn">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/braam.blood#L17" target="_blank" rel="noopener" title="audio.BraamHorn on GitHub">pkg/audio/dsp/synth/braam.blood ↗</a></div>

```blood sig
pub struct audio.BraamHorn { active: bool, gate: bool, cur_oct: f32, target_oct: f32, glide_c: f32, sub_phase: f32, ph_a: simd<f32, 4>, ph_b: simd<f32, 4>, ratios_a: simd<f32, 4>, ratios_b: simd<f32, 4>, tension_mix: f32, rem_frames: u64, swell_pos: u64, swell_frames: u64, swell_env: f32, lip_env: f32, lip_decay: f32, amp_env: f32, att_c: f32, rel_c: f32, breath_lfo: f32, vel: f32, grit: f32, room_send: f32, key_track: f32, bell_flare: f32, breath_amt: f32, rng: u64, breath_hp: CytomicSvf, breath_lp: CytomicSvf, flare_lp_l: f32, flare_lp_r: f32, steep_dn_l: HalfbandPoly, steep_dn_r: HalfbandPoly, ms_cut: MidSideLowCut, lad_l: LadderFilter, lad_r: LadderFilter, sat: TapeSaturator, post_side: Hp4, rev_lp_l: f32, rev_lp_r: f32 }
```

- `key_track: f32`: Filter cutoff key-tracking anchored at G1 (`49 Hz`, `[0.0, 1.0]`).
- `bell_flare: f32`: Velocity- and swell-coupled brass bell-flare high-shelf boost (`[0.0, 1.5]`).
- `breath_amt: f32`: Shaped breath / lip-buzz onset transient depth (`[0.0, 1.0]`).
- `post_side: Hp4`: Strips sub-145 Hz difference tones a dissonant minor-2nd saturation creates in Side.

<div class="ref-members" id="of-audio-BraamHorn">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-BraamHorn-new" data-of="audio.BraamHorn"><a class="ref-name" href="#audio-BraamHorn-new">audio.BraamHorn.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/braam.blood#L69" target="_blank" rel="noopener" title="audio.BraamHorn.new on GitHub">pkg/audio/dsp/synth/braam.blood ↗</a></div>

```blood sig
pub fn audio.BraamHorn.new() -> BraamHorn
```

<div class="ref-item" id="audio-BraamHorn-reset" data-of="audio.BraamHorn"><a class="ref-name" href="#audio-BraamHorn-reset">audio.BraamHorn.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/braam.blood#L113" target="_blank" rel="noopener" title="audio.BraamHorn.reset on GitHub">pkg/audio/dsp/synth/braam.blood ↗</a></div>

```blood sig
pub fn audio.BraamHorn.reset(mut br: BraamHorn)
```

<div class="ref-item" id="audio-BraamHorn-set_character" data-of="audio.BraamHorn"><a class="ref-name" href="#audio-BraamHorn-set_character">audio.BraamHorn.set_character</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/braam.blood#L84" target="_blank" rel="noopener" title="audio.BraamHorn.set_character on GitHub">pkg/audio/dsp/synth/braam.blood ↗</a></div>

```blood sig
pub fn audio.BraamHorn.set_character(mut br: BraamHorn, key_track: f32, bell_flare: f32, breath: f32)
```

Configures pitch `key_track` (`[0.0, 1.0]`, anchored at `49 Hz`), dynamic `bell_flare`
high-shelf brightness (`[0.0, 1.5]`), and onset `breath` / lip-buzz depth (`[0.0, 1.0]`).
Settings persist across subsequent `trigger` calls until `reset`.

<div class="ref-item" id="audio-BraamHorn-step" data-of="audio.BraamHorn"><a class="ref-name" href="#audio-BraamHorn-step">audio.BraamHorn.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/braam.blood#L223" target="_blank" rel="noopener" title="audio.BraamHorn.step on GitHub">pkg/audio/dsp/synth/braam.blood ↗</a></div>

```blood sig
pub fn audio.BraamHorn.step(mut br: BraamHorn) -> (f32, f32, f32, f32)
```

Steps 1 stereo sample of `BraamHorn`, returning `(dry_l, dry_r, rev_send_l, rev_send_r)`.

<div class="ref-item" id="audio-BraamHorn-trigger" data-of="audio.BraamHorn"><a class="ref-name" href="#audio-BraamHorn-trigger">audio.BraamHorn.trigger</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/braam.blood#L119" target="_blank" rel="noopener" title="audio.BraamHorn.trigger on GitHub">pkg/audio/dsp/synth/braam.blood ↗</a></div>

```blood sig
pub fn audio.BraamHorn.trigger(mut br: BraamHorn, freq_hz: f32, vel: f32, dur_frames: u64, swell_ms: f32, grit: f32, dissonant_st: f32, room: f32)
```

Triggers a dark `BRAAAM` low-brass swell at `freq_hz` held `dur_frames`, blooming across `swell_ms`
with optional `dissonant_st` tension partial (`0.0` = pure octave low brass; `1.0` = minor-2nd `Ab` rub).

<div class="ref-item" id="audio-BraamHorn-update_quantum" data-of="audio.BraamHorn"><a class="ref-name" href="#audio-BraamHorn-update_quantum">audio.BraamHorn.update_quantum</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/braam.blood#L201" target="_blank" rel="noopener" title="audio.BraamHorn.update_quantum on GitHub">pkg/audio/dsp/synth/braam.blood ↗</a></div>

```blood sig
pub fn audio.BraamHorn.update_quantum(mut br: BraamHorn)
```

Control-rate (`Q = 64`) update: sweeps the 4-pole nonlinear ZDF Ladder from `140 Hz` dark groan
to `1400..2400 Hz` snarling orchestral brass with zipper-free per-sample `g` ramps.

</div>

<div class="ref-item" id="audio-BraamSpec"><a class="ref-name" href="#audio-BraamSpec">audio.BraamSpec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/specs.blood#L100" target="_blank" rel="noopener" title="audio.BraamSpec on GitHub">pkg/audio/score/specs.blood ↗</a></div>

```blood sig
pub struct audio.BraamSpec { at_ns: u64, dur_ns: u64, midi: f32, vel: f32, swell_ms: f32, grit: f32, dissonant_st: f32, room: f32 }
```

One `BraamHorn` swell: 4-pole ladder bloom, tube snarl and an optional dissonant tension partial.

- `dissonant_st: f32`: Extra partial in semitones above the root (`1.0` = sinister minor-2nd brass rub).

<div class="ref-item" id="audio-Buffer"><a class="ref-name" href="#audio-Buffer">audio.Buffer</a><a class="ref-of" href="#of-audio-Buffer">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/buffer.blood#L22" target="_blank" rel="noopener" title="audio.Buffer on GitHub">pkg/audio/core/buffer.blood ↗</a></div>

```blood sig
pub struct audio.Buffer { sample_rate: u32, samples: std.Vec<f32> }
```

Interleaved stereo PCM buffer (`samples.len() == frames * 2`, `[L0, R0, L1, R1, ...]`).

<div class="ref-members" id="of-audio-Buffer">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-Buffer-all_finite" data-of="audio.Buffer"><a class="ref-name" href="#audio-Buffer-all_finite">audio.Buffer.all_finite</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/buffer.blood#L46" target="_blank" rel="noopener" title="audio.Buffer.all_finite on GitHub">pkg/audio/core/buffer.blood ↗</a></div>

```blood sig
pub fn audio.Buffer.all_finite(buf: Buffer) -> bool
```

Whether every sample of `buf`'s whole stereo frames is finite (no `NaN` or `±Inf`).

<div class="ref-item" id="audio-Buffer-attack_contrast_db" data-of="audio.Buffer"><a class="ref-name" href="#audio-Buffer-attack_contrast_db">audio.Buffer.attack_contrast_db</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/verify/critic.blood#L269" target="_blank" rel="noopener" title="audio.Buffer.attack_contrast_db on GitHub">pkg/audio/verify/critic.blood ↗</a></div>

```blood sig
pub fn audio.Buffer.attack_contrast_db(hit: Buffer) -> Option<f32>
```

Level of the first 20 ms after the loudest transient's onset over the following 20–200 ms body, in
dB. Gain-invariant. `.None` for a silent or non-finite hit (no `Buffer.sync_frame`) or one with
no body after its attack.

<div class="ref-item" id="audio-Buffer-frames" data-of="audio.Buffer"><a class="ref-name" href="#audio-Buffer-frames">audio.Buffer.frames</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/buffer.blood#L41" target="_blank" rel="noopener" title="audio.Buffer.frames on GitHub">pkg/audio/core/buffer.blood ↗</a></div>

```blood sig
pub fn audio.Buffer.frames(buf: Buffer) -> u64
```

<div class="ref-item" id="audio-Buffer-onset_frame" data-of="audio.Buffer"><a class="ref-name" href="#audio-Buffer-onset_frame">audio.Buffer.onset_frame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/buffer.blood#L90" target="_blank" rel="noopener" title="audio.Buffer.onset_frame on GitHub">pkg/audio/core/buffer.blood ↗</a></div>

```blood sig
pub fn audio.Buffer.onset_frame(clip: Buffer) -> u64
```

First stereo frame where `|sample| >= 10%` of the clip's peak (strips pre-roll before transient).

<div class="ref-item" id="audio-Buffer-onset_ns" data-of="audio.Buffer"><a class="ref-name" href="#audio-Buffer-onset_ns">audio.Buffer.onset_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/buffer.blood#L122" target="_blank" rel="noopener" title="audio.Buffer.onset_ns on GitHub">pkg/audio/core/buffer.blood ↗</a></div>

```blood sig
pub fn audio.Buffer.onset_ns(clip: Buffer) -> u64
```

<div class="ref-item" id="audio-Buffer-seam_delta" data-of="audio.Buffer"><a class="ref-name" href="#audio-Buffer-seam_delta">audio.Buffer.seam_delta</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/bounce.blood#L11" target="_blank" rel="noopener" title="audio.Buffer.seam_delta on GitHub">pkg/audio/score/bounce.blood ↗</a></div>

```blood sig
pub fn audio.Buffer.seam_delta(buf: Buffer) -> f32
```

Largest per-channel amplitude jump across the cyclic loop wrap (`last frame -> frame 0`).

<div class="ref-item" id="audio-Buffer-sharp_transients" data-of="audio.Buffer"><a class="ref-name" href="#audio-Buffer-sharp_transients">audio.Buffer.sharp_transients</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/verify/critic.blood#L193" target="_blank" rel="noopener" title="audio.Buffer.sharp_transients on GitHub">pkg/audio/verify/critic.blood ↗</a></div>

```blood sig
pub fn audio.Buffer.sharp_transients(buf: Buffer) -> u64
```

Counts attacks whose 1 ms RMS rises more than 15 dB over the preceding 10 ms, above -60 dBFS,
at least 50 ms apart. Window boundaries follow exact millisecond positions (any trailing partial
millisecond is normalized by its full 1 ms block width), and both history and refractory checks
wrap over the full loop length, so a hit on frame 0 counts. `0` for a non-finite sample.

<div class="ref-item" id="audio-Buffer-silent" data-of="audio.Buffer"><a class="ref-name" href="#audio-Buffer-silent">audio.Buffer.silent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/buffer.blood#L36" target="_blank" rel="noopener" title="audio.Buffer.silent on GitHub">pkg/audio/core/buffer.blood ↗</a></div>

```blood sig
pub fn audio.Buffer.silent(sample_rate: u32, frames: u64) -> Buffer
```

Allocates a zero-filled stereo `Buffer` of `frames` stereo frames at `sample_rate`.

<div class="ref-item" id="audio-Buffer-stitched_wrap_clicks" data-of="audio.Buffer"><a class="ref-name" href="#audio-Buffer-stitched_wrap_clicks">audio.Buffer.stitched_wrap_clicks</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/verify/qa.blood#L272" target="_blank" rel="noopener" title="audio.Buffer.stitched_wrap_clicks on GitHub">pkg/audio/verify/qa.blood ↗</a></div>

```blood sig
pub fn audio.Buffer.stitched_wrap_clicks(buf: Buffer) -> u64
```

Counts clicks at the wrap and up to four steps on either side. The last 4800 frames
(or the entire buffer if shorter) establish the local slope. Returns `1` for fewer than two frames
or a non-finite sample in the window.

<div class="ref-item" id="audio-Buffer-sync_frame" data-of="audio.Buffer"><a class="ref-name" href="#audio-Buffer-sync_frame">audio.Buffer.sync_frame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/foley_sync.blood#L52" target="_blank" rel="noopener" title="audio.Buffer.sync_frame on GitHub">pkg/audio/core/foley_sync.blood ↗</a></div>

```blood sig
pub fn audio.Buffer.sync_frame(clip: Buffer, anchor: SyncAnchor) -> Option<u64>
```

Frame of the `anchor` point of the loudest transient: the 1 ms block with the most energy, widened
back over the blocks within -20 dB of it. `.None` for a silent, empty or non-finite clip.

</div>

<div class="ref-item" id="audio-ChipOsc"><a class="ref-name" href="#audio-ChipOsc">audio.ChipOsc</a><a class="ref-of" href="#of-audio-ChipOsc">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/chiptune.blood#L56" target="_blank" rel="noopener" title="audio.ChipOsc on GitHub">pkg/audio/dsp/synth/chiptune.blood ↗</a></div>

```blood sig
pub struct audio.ChipOsc { phase: f32, lfsr: u16, noise_acc: f32, noise_out: f32 }
```

Standalone zero-alloc 8-bit chiptune oscillator kernel.

<div class="ref-members" id="of-audio-ChipOsc">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-ChipOsc-new" data-of="audio.ChipOsc"><a class="ref-name" href="#audio-ChipOsc-new">audio.ChipOsc.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/chiptune.blood#L63" target="_blank" rel="noopener" title="audio.ChipOsc.new on GitHub">pkg/audio/dsp/synth/chiptune.blood ↗</a></div>

```blood sig
pub fn audio.ChipOsc.new(seed: u64) -> ChipOsc
```

<div class="ref-item" id="audio-ChipOsc-step" data-of="audio.ChipOsc"><a class="ref-name" href="#audio-ChipOsc-step">audio.ChipOsc.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/chiptune.blood#L134" target="_blank" rel="noopener" title="audio.ChipOsc.step on GitHub">pkg/audio/dsp/synth/chiptune.blood ↗</a></div>

```blood sig
pub fn audio.ChipOsc.step(mut osc: ChipOsc, wave: ChipWave, freq_hz: f32, duty: ChipDuty) -> f32
```

<div class="ref-item" id="audio-ChipOsc-step_noise" data-of="audio.ChipOsc"><a class="ref-name" href="#audio-ChipOsc-step_noise">audio.ChipOsc.step_noise</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/chiptune.blood#L109" target="_blank" rel="noopener" title="audio.ChipOsc.step_noise on GitHub">pkg/audio/dsp/synth/chiptune.blood ↗</a></div>

```blood sig
pub fn audio.ChipOsc.step_noise(mut osc: ChipOsc, freq_hz: f32, metallic: bool) -> f32
```

Authentic 15-bit NES LFSR noise: mode 0 (`metallic = false`) clocks at `16 * freq_hz` for classic
explosion rumble to crisp hi-hats; mode 1 (`metallic = true`) clocks at `93 * freq_hz` so the 93-step
metallic loop plays chromatically in tune at `freq_hz`!

<div class="ref-item" id="audio-ChipOsc-step_pulse" data-of="audio.ChipOsc"><a class="ref-name" href="#audio-ChipOsc-step_pulse">audio.ChipOsc.step_pulse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/chiptune.blood#L76" target="_blank" rel="noopener" title="audio.ChipOsc.step_pulse on GitHub">pkg/audio/dsp/synth/chiptune.blood ↗</a></div>

```blood sig
pub fn audio.ChipOsc.step_pulse(mut osc: ChipOsc, freq_hz: f32, duty: ChipDuty) -> f32
```

Zero-DC band-limited PolyBLEP pulse with exact NES/GameBoy duty cycle (`12.5%`, `25%`, `50%`, `75%`).

<div class="ref-item" id="audio-ChipOsc-step_triangle" data-of="audio.ChipOsc"><a class="ref-name" href="#audio-ChipOsc-step_triangle">audio.ChipOsc.step_triangle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/chiptune.blood#L88" target="_blank" rel="noopener" title="audio.ChipOsc.step_triangle on GitHub">pkg/audio/dsp/synth/chiptune.blood ↗</a></div>

```blood sig
pub fn audio.ChipOsc.step_triangle(mut osc: ChipOsc, freq_hz: f32) -> f32
```

Quantized 4-bit 32-step NES 2A03 staircase triangle (`15..0, 0..15` -> 16 exact 4-bit DAC levels).

</div>

<div class="ref-item" id="audio-ChipSpec"><a class="ref-name" href="#audio-ChipSpec">audio.ChipSpec</a><a class="ref-of" href="#of-audio-ChipSpec">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/specs.blood#L257" target="_blank" rel="noopener" title="audio.ChipSpec on GitHub">pkg/audio/score/specs.blood ↗</a></div>

```blood sig
pub struct audio.ChipSpec { at_ns: u64, dur_ns: u64, midi: f32, vel: f32, pan: f32, wave: ChipWave, duty: ChipDuty, arp_hz: f32, st1: f32, st2: f32, attack_ms: f32, decay_ms: f32, sustain: f32, release_ms: f32, glide_st: f32, glide_ms: f32, room: f32, seed: std.Option<u64> }
```

One 8-bit NES / Game Boy chiptune note (`ScheduledEvent.Chip`): pulse (12.5/25/50/75% duty), 4-bit 32-step
NES triangle, or 15-bit LFSR noise (standard 32,767-step or 93-step metallic mode-1 loop), with
hardware 3-note arpeggiator (`arp_hz`, `st1`, `st2`) and continuous pitch glide (`glide_st`, `glide_ms`).

- `seed: std.Option<u64>`: Absent derives a stable per-event seed from the groove.

<div class="ref-members" id="of-audio-ChipSpec">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-ChipSpec-at" data-of="audio.ChipSpec"><a class="ref-name" href="#audio-ChipSpec-at">audio.ChipSpec.at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/specs.blood#L279" target="_blank" rel="noopener" title="audio.ChipSpec.at on GitHub">pkg/audio/score/specs.blood ↗</a></div>

```blood sig
pub fn audio.ChipSpec.at(spec: ChipSpec, at_ns: u64) -> ChipSpec
```

</div>

<div class="ref-item" id="audio-ChipVoice"><a class="ref-name" href="#audio-ChipVoice">audio.ChipVoice</a><a class="ref-of" href="#of-audio-ChipVoice">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/chiptune.blood#L145" target="_blank" rel="noopener" title="audio.ChipVoice on GitHub">pkg/audio/dsp/synth/chiptune.blood ↗</a></div>

```blood sig
pub struct audio.ChipVoice
```

Complete polyphonic 8-bit chiptune voice with 3-note arpeggiator, envelope, and continuous pitch glide.

<div class="ref-members" id="of-audio-ChipVoice">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-ChipVoice-current_hz" data-of="audio.ChipVoice"><a class="ref-name" href="#audio-ChipVoice-current_hz">audio.ChipVoice.current_hz</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/chiptune.blood#L280" target="_blank" rel="noopener" title="audio.ChipVoice.current_hz on GitHub">pkg/audio/dsp/synth/chiptune.blood ↗</a></div>

```blood sig
pub fn audio.ChipVoice.current_hz(v: ChipVoice) -> f32
```

Instantaneous active pitch in Hz (including continuous pitch glide and hardware 3-note arpeggiator).

<div class="ref-item" id="audio-ChipVoice-new" data-of="audio.ChipVoice"><a class="ref-name" href="#audio-ChipVoice-new">audio.ChipVoice.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/chiptune.blood#L179" target="_blank" rel="noopener" title="audio.ChipVoice.new on GitHub">pkg/audio/dsp/synth/chiptune.blood ↗</a></div>

```blood sig
pub fn audio.ChipVoice.new() -> ChipVoice
```

<div class="ref-item" id="audio-ChipVoice-reset" data-of="audio.ChipVoice"><a class="ref-name" href="#audio-ChipVoice-reset">audio.ChipVoice.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/chiptune.blood#L184" target="_blank" rel="noopener" title="audio.ChipVoice.reset on GitHub">pkg/audio/dsp/synth/chiptune.blood ↗</a></div>

```blood sig
pub fn audio.ChipVoice.reset(mut v: ChipVoice)
```

Silences the voice and resets its playback counters without allocating.

<div class="ref-item" id="audio-ChipVoice-step" data-of="audio.ChipVoice"><a class="ref-name" href="#audio-ChipVoice-step">audio.ChipVoice.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/chiptune.blood#L285" target="_blank" rel="noopener" title="audio.ChipVoice.step on GitHub">pkg/audio/dsp/synth/chiptune.blood ↗</a></div>

```blood sig
pub fn audio.ChipVoice.step(mut v: ChipVoice) -> (f32, f32)
```

<div class="ref-item" id="audio-ChipVoice-trigger" data-of="audio.ChipVoice"><a class="ref-name" href="#audio-ChipVoice-trigger">audio.ChipVoice.trigger</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/chiptune.blood#L197" target="_blank" rel="noopener" title="audio.ChipVoice.trigger on GitHub">pkg/audio/dsp/synth/chiptune.blood ↗</a></div>

```blood sig
pub fn audio.ChipVoice.trigger(mut v: ChipVoice, wave: ChipWave, duty: ChipDuty, freq_hz: f32, dur_frames: u64, vel: f32, pan: f32, arp_hz: f32, st1: f32, st2: f32, attack_ms: f32, decay_ms: f32, sustain: f32, release_ms: f32, glide_st: f32, glide_ms: f32, room: f32, seed: u64)
```

</div>

<div class="ref-item" id="audio-Chord"><a class="ref-name" href="#audio-Chord">audio.Chord</a><a class="ref-of" href="#of-audio-Chord">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/harmony.blood#L113" target="_blank" rel="noopener" title="audio.Chord on GitHub">pkg/audio/core/harmony.blood ↗</a></div>

```blood sig
pub struct audio.Chord { notes: [u8; 4], .. }
```

Up to 4-note voiced chord in MIDI note numbers.

<div class="ref-members" id="of-audio-Chord">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-Chord-count" data-of="audio.Chord"><a class="ref-name" href="#audio-Chord-count">audio.Chord.count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/harmony.blood#L120" target="_blank" rel="noopener" title="audio.Chord.count on GitHub">pkg/audio/core/harmony.blood ↗</a></div>

```blood sig
pub fn audio.Chord.count(chord: Chord) -> u8
```

How many of `notes` belong to the chord, from 1 to 4.

<div class="ref-item" id="audio-Chord-eerie_cluster" data-of="audio.Chord"><a class="ref-name" href="#audio-Chord-eerie_cluster">audio.Chord.eerie_cluster</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/harmony.blood#L169" target="_blank" rel="noopener" title="audio.Chord.eerie_cluster on GitHub">pkg/audio/core/harmony.blood ↗</a></div>

```blood sig
pub fn audio.Chord.eerie_cluster(root: u8) -> Chord
```

Eerie unresolved cluster (`D + Eb + A`): root, minor-2nd rub, and an open fifth that never settles.

<div class="ref-item" id="audio-Chord-from_intervals" data-of="audio.Chord"><a class="ref-name" href="#audio-Chord-from_intervals">audio.Chord.from_intervals</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/harmony.blood#L152" target="_blank" rel="noopener" title="audio.Chord.from_intervals on GitHub">pkg/audio/core/harmony.blood ↗</a></div>

```blood sig
pub fn audio.Chord.from_intervals(root: u8, a: i32, b: i32, c: i32, count: u8) -> Chord
```

Builds a chord from `root` (clamped to playable MIDI `12..=120`) plus up to three semitone
offsets relative to that clamped root, each clamped to `12..=120` (`count` = `1 + offsets used`).

<div class="ref-item" id="audio-Chord-minor_second_rub" data-of="audio.Chord"><a class="ref-name" href="#audio-Chord-minor_second_rub">audio.Chord.minor_second_rub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/harmony.blood#L159" target="_blank" rel="noopener" title="audio.Chord.minor_second_rub on GitHub">pkg/audio/core/harmony.blood ↗</a></div>

```blood sig
pub fn audio.Chord.minor_second_rub(root: u8) -> Chord
```

Half-step rub (`D + Eb`): two partials beating against each other at the minor second.

<div class="ref-item" id="audio-Chord-open_studio" data-of="audio.Chord"><a class="ref-name" href="#audio-Chord-open_studio">audio.Chord.open_studio</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/harmony.blood#L125" target="_blank" rel="noopener" title="audio.Chord.open_studio on GitHub">pkg/audio/core/harmony.blood ↗</a></div>

```blood sig
pub fn audio.Chord.open_studio(key: Key, degree_1based: i32, octave: i32) -> Chord
```

Open studio voicing (root, fifth, octave+third, octave+seventh) that avoids muddy low thirds.
Degree offsets match `key.scale` cardinality (`+3/+1/+4` for 5-note `Pentatonic`,
`+5/+2/+7` for 8-note `Diminished`, `+4/+2/+6` for 7-note scales).

<div class="ref-item" id="audio-Chord-tritone" data-of="audio.Chord"><a class="ref-name" href="#audio-Chord-tritone">audio.Chord.tritone</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/harmony.blood#L164" target="_blank" rel="noopener" title="audio.Chord.tritone on GitHub">pkg/audio/core/harmony.blood ↗</a></div>

```blood sig
pub fn audio.Chord.tritone(root: u8) -> Chord
```

Tritone dyad (`D + Ab`): the most unstable interval, splitting the octave in half.

</div>

<div class="ref-item" id="audio-ChordFan"><a class="ref-name" href="#audio-ChordFan">audio.ChordFan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/score.blood#L326" target="_blank" rel="noopener" title="audio.ChordFan on GitHub">pkg/audio/score/score.blood ↗</a></div>

```blood sig
pub struct audio.ChordFan { at_ns: u64, vel: f32 }
```

One fanned chord partial: its staggered onset and tapered velocity.

<div class="ref-item" id="audio-ChunkMetrics"><a class="ref-name" href="#audio-ChunkMetrics">audio.ChunkMetrics</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/level.blood#L15" target="_blank" rel="noopener" title="audio.ChunkMetrics on GitHub">pkg/audio/dsp/level.blood ↗</a></div>

```blood sig
pub struct audio.ChunkMetrics { mean: f32, peak: f32, rms: f32, level_db: f32 }
```

Summary metrics for one float sample chunk, with peak and RMS measured around `mean`.

<div class="ref-item" id="audio-CinemaDrum"><a class="ref-name" href="#audio-CinemaDrum">audio.CinemaDrum</a><a class="ref-of" href="#of-audio-CinemaDrum">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/cinema_drum.blood#L83" target="_blank" rel="noopener" title="audio.CinemaDrum on GitHub">pkg/audio/dsp/synth/cinema_drum.blood ↗</a></div>

```blood sig
pub struct audio.CinemaDrum { voices: [CinemaDrumVoice; 4], drained: bool, steal_l: f32, steal_r: f32, hall_lp_l: f32, hall_lp_r: f32 }
```

4-voice polyphonic trailer boom engine (`BOOM_POOL_MAX = 4`) with per-voice transformer saturation.

- `drained: bool`: True once all 4 voices and DC blockers have fully drained and cleared state.

<div class="ref-members" id="of-audio-CinemaDrum">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-CinemaDrum-new" data-of="audio.CinemaDrum"><a class="ref-name" href="#audio-CinemaDrum-new">audio.CinemaDrum.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/cinema_drum.blood#L93" target="_blank" rel="noopener" title="audio.CinemaDrum.new on GitHub">pkg/audio/dsp/synth/cinema_drum.blood ↗</a></div>

```blood sig
pub fn audio.CinemaDrum.new() -> CinemaDrum
```

<div class="ref-item" id="audio-CinemaDrum-reset" data-of="audio.CinemaDrum"><a class="ref-name" href="#audio-CinemaDrum-reset">audio.CinemaDrum.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/cinema_drum.blood#L97" target="_blank" rel="noopener" title="audio.CinemaDrum.reset on GitHub">pkg/audio/dsp/synth/cinema_drum.blood ↗</a></div>

```blood sig
pub fn audio.CinemaDrum.reset(mut drum: CinemaDrum)
```

<div class="ref-item" id="audio-CinemaDrum-step" data-of="audio.CinemaDrum"><a class="ref-name" href="#audio-CinemaDrum-step">audio.CinemaDrum.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/cinema_drum.blood#L286" target="_blank" rel="noopener" title="audio.CinemaDrum.step on GitHub">pkg/audio/dsp/synth/cinema_drum.blood ↗</a></div>

```blood sig
pub fn audio.CinemaDrum.step(mut drum: CinemaDrum, inject_denorm: bool) -> (f32, f32, f32, f32)
```

Steps all active `CinemaDrum` voices 1 sample, returning `(dry_l, dry_r, rev_send_l, rev_send_r)`.

<div class="ref-item" id="audio-CinemaDrum-trigger" data-of="audio.CinemaDrum"><a class="ref-name" href="#audio-CinemaDrum-trigger">audio.CinemaDrum.trigger</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/cinema_drum.blood#L147" target="_blank" rel="noopener" title="audio.CinemaDrum.trigger on GitHub">pkg/audio/dsp/synth/cinema_drum.blood ↗</a></div>

```blood sig
pub fn audio.CinemaDrum.trigger(mut drum: CinemaDrum, root_hz: f32, vel: f32, decay_ms: f32, punch: f32, grit: f32, room: f32, seed: u64, lock: SubPhaseLock)
```

Triggers a monumental trailer bass drum strike at `root_hz` (`46..54 Hz` typical, clamped `26..110 Hz`).
Active voices continue ringing polyphonically across `BOOM_POOL_MAX = 4` voices; `lock` names an
external sub to land on, otherwise a same-pitch ringing boom aligns phase constructively.

</div>

<div class="ref-item" id="audio-CinemaDrumVoice"><a class="ref-name" href="#audio-CinemaDrumVoice">audio.CinemaDrumVoice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/cinema_drum.blood#L36" target="_blank" rel="noopener" title="audio.CinemaDrumVoice on GitHub">pkg/audio/dsp/synth/cinema_drum.blood ↗</a></div>

```blood sig
pub struct audio.CinemaDrumVoice { active: bool, age: u32, max_frames: u32, root_hz: f32, cur_hz: f64, r_stage1: f64, r_stage2: f64, r_stage3: f64, mode_ph: simd<f32, 4>, mode_env: simd<f32, 4>, mode_decay: simd<f32, 4>, mode_weights: simd<f32, 4>, thud_env: f32, thud_decay: f32, crack_env: f32, crack_decay: f32, thud_gain: f32, crack_gain: f32, crack_lp_l: f32, crack_lp_r: f32, thud_svf: CytomicSvf, crack_svf_l: CytomicSvf, crack_svf_r: CytomicSvf, up: HalfbandPoly, dn: HalfbandPoly, dc_x: f32, dc_y: f32, last_out_l: f32, last_out_r: f32, vel_gain: f32, punch: f32, grit: f32, room_send: f32, rng_l: u64, rng_r: u64 }
```

- `cur_hz: f64`: Chirp pitch, stepped in f64 so it follows the closed form `cdrum_excess` sums exactly.

<div class="ref-item" id="audio-Convolver"><a class="ref-name" href="#audio-Convolver">audio.Convolver</a><a class="ref-of" href="#of-audio-Convolver">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/convolve.blood#L165" target="_blank" rel="noopener" title="audio.Convolver on GitHub">pkg/audio/dsp/fx/convolve.blood ↗</a></div>

```blood sig
pub struct audio.Convolver
```

Mono uniform partitioned overlap-save FFT convolver.

<div class="ref-members" id="of-audio-Convolver">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-Convolver-block_size" data-of="audio.Convolver"><a class="ref-name" href="#audio-Convolver-block_size">audio.Convolver.block_size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/convolve.blood#L199" target="_blank" rel="noopener" title="audio.Convolver.block_size on GitHub">pkg/audio/dsp/fx/convolve.blood ↗</a></div>

```blood sig
pub fn audio.Convolver.block_size(c: Convolver) -> u64
```

<div class="ref-item" id="audio-Convolver-ir_len" data-of="audio.Convolver"><a class="ref-name" href="#audio-Convolver-ir_len">audio.Convolver.ir_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/convolve.blood#L201" target="_blank" rel="noopener" title="audio.Convolver.ir_len on GitHub">pkg/audio/dsp/fx/convolve.blood ↗</a></div>

```blood sig
pub fn audio.Convolver.ir_len(c: Convolver) -> u64
```

<div class="ref-item" id="audio-Convolver-new" data-of="audio.Convolver"><a class="ref-name" href="#audio-Convolver-new">audio.Convolver.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/convolve.blood#L179" target="_blank" rel="noopener" title="audio.Convolver.new on GitHub">pkg/audio/dsp/fx/convolve.blood ↗</a></div>

```blood sig
pub fn audio.Convolver.new(ir: [f32], block_size: u64) -> Convolver
```

Builds a mono convolver for `ir` using `block_size` (zero selects `CONVOLVER_DEFAULT_BLOCK`;
otherwise clamped and rounded up to a power of two in `[256, 4096]`). Non-finite IR samples are
replaced with `0.0`, and IRs longer than `CONVOLVER_MAX_IR_SAMPLES` are truncated.

<div class="ref-item" id="audio-Convolver-partitions" data-of="audio.Convolver"><a class="ref-name" href="#audio-Convolver-partitions">audio.Convolver.partitions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/convolve.blood#L203" target="_blank" rel="noopener" title="audio.Convolver.partitions on GitHub">pkg/audio/dsp/fx/convolve.blood ↗</a></div>

```blood sig
pub fn audio.Convolver.partitions(c: Convolver) -> u64
```

<div class="ref-item" id="audio-Convolver-process_block" data-of="audio.Convolver"><a class="ref-name" href="#audio-Convolver-process_block">audio.Convolver.process_block</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/convolve.blood#L214" target="_blank" rel="noopener" title="audio.Convolver.process_block on GitHub">pkg/audio/dsp/fx/convolve.blood ↗</a></div>

```blood sig
pub fn audio.Convolver.process_block(mut c: Convolver, input: [f32], mut output: Vec<f32>)
```

Processes one `block_size()`-sample overlap-save frame with zero algorithmic latency.
Inputs shorter than `block_size()` are zero-padded (useful for final/tail flush blocks);
non-finite input samples are treated as `0.0`. Writes up to `min(block_size(), output.len())`
samples into `output`.

<div class="ref-item" id="audio-Convolver-process_buffer" data-of="audio.Convolver"><a class="ref-name" href="#audio-Convolver-process_buffer">audio.Convolver.process_buffer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/convolve.blood#L228" target="_blank" rel="noopener" title="audio.Convolver.process_buffer on GitHub">pkg/audio/dsp/fx/convolve.blood ↗</a></div>

```blood sig
pub fn audio.Convolver.process_buffer(mut c: Convolver, input: [f32], tail: bool) -> Buffer
```

Offline helper: resets `c`, convolves all of `input` into a stereo `Buffer` (dual-mono
L = R at `SR`), and flushes the full `ir_len() - 1` reverb tail when `tail` is `true`.

<div class="ref-item" id="audio-Convolver-reset" data-of="audio.Convolver"><a class="ref-name" href="#audio-Convolver-reset">audio.Convolver.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/convolve.blood#L206" target="_blank" rel="noopener" title="audio.Convolver.reset on GitHub">pkg/audio/dsp/fx/convolve.blood ↗</a></div>

```blood sig
pub fn audio.Convolver.reset(mut c: Convolver)
```

Clears the FDL history so subsequent output matches a freshly constructed convolver.

</div>

<div class="ref-item" id="audio-CriticReport"><a class="ref-name" href="#audio-CriticReport">audio.CriticReport</a><a class="ref-of" href="#of-audio-CriticReport">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/verify/critic.blood#L25" target="_blank" rel="noopener" title="audio.CriticReport on GitHub">pkg/audio/verify/critic.blood ↗</a></div>

```blood sig
pub struct audio.CriticReport { bars: u64, sub_spread_db: f32, bar_env_corr: std.Option<f32>, sharp_transients: u64 }
```

- `bars: u64`: Whole bars measured.
- `sub_spread_db: f32`: `NaN` for a buffer with a non-finite sample.
- `bar_env_corr: std.Option<f32>`: `.None` with fewer than two bars and a frame to compare, or a non-finite sample.

<div class="ref-members" id="of-audio-CriticReport">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-CriticReport-to_json" data-of="audio.CriticReport"><a class="ref-name" href="#audio-CriticReport-to_json">audio.CriticReport.to_json</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/verify/critic.blood#L312" target="_blank" rel="noopener" title="audio.CriticReport.to_json on GitHub">pkg/audio/verify/critic.blood ↗</a></div>

```blood sig
pub fn audio.CriticReport.to_json(rep: CriticReport) -> str
```

Formats `rep` as JSON with the QA report's number rules (`null` for missing or non-finite values).

</div>

<div class="ref-item" id="audio-CytomicSvf"><a class="ref-name" href="#audio-CytomicSvf">audio.CytomicSvf</a><a class="ref-of" href="#of-audio-CytomicSvf">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L28" target="_blank" rel="noopener" title="audio.CytomicSvf on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub struct audio.CytomicSvf { ic1eq: f32, ic2eq: f32, g: f32, k: f32, a1: f32, a2: f32, a3: f32 }
```

Andrew Simper's Cytomic TPT/ZDF State-Variable Filter (unconditionally stable under modulation).

<div class="ref-members" id="of-audio-CytomicSvf">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-CytomicSvf-flush_denorm" data-of="audio.CytomicSvf"><a class="ref-name" href="#audio-CytomicSvf-flush_denorm">audio.CytomicSvf.flush_denorm</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L70" target="_blank" rel="noopener" title="audio.CytomicSvf.flush_denorm on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.CytomicSvf.flush_denorm(mut f: CytomicSvf)
```

<div class="ref-item" id="audio-CytomicSvf-new" data-of="audio.CytomicSvf"><a class="ref-name" href="#audio-CytomicSvf-new">audio.CytomicSvf.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L38" target="_blank" rel="noopener" title="audio.CytomicSvf.new on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.CytomicSvf.new(cutoff_hz: f32, q: f32) -> CytomicSvf
```

<div class="ref-item" id="audio-CytomicSvf-new_at_sr" data-of="audio.CytomicSvf"><a class="ref-name" href="#audio-CytomicSvf-new_at_sr">audio.CytomicSvf.new_at_sr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L44" target="_blank" rel="noopener" title="audio.CytomicSvf.new_at_sr on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.CytomicSvf.new_at_sr(cutoff_hz: f32, q: f32, sr_hz: f32) -> CytomicSvf
```

<div class="ref-item" id="audio-CytomicSvf-set_params" data-of="audio.CytomicSvf"><a class="ref-name" href="#audio-CytomicSvf-set_params">audio.CytomicSvf.set_params</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L50" target="_blank" rel="noopener" title="audio.CytomicSvf.set_params on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.CytomicSvf.set_params(mut f: CytomicSvf, cutoff_hz: f32, q: f32)
```

<div class="ref-item" id="audio-CytomicSvf-set_params_at_sr" data-of="audio.CytomicSvf"><a class="ref-name" href="#audio-CytomicSvf-set_params_at_sr">audio.CytomicSvf.set_params_at_sr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L56" target="_blank" rel="noopener" title="audio.CytomicSvf.set_params_at_sr on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.CytomicSvf.set_params_at_sr(mut f: CytomicSvf, cutoff_hz: f32, q: f32, sr_hz: f32)
```

Updates filter coefficients at `sr_hz`. Clamps finite `q` to `[0.5, 200.0]` (non-finite falls
back to `0.5`) so damping `k = 1 / q >= 0.005` remains strictly passive and stable.

<div class="ref-item" id="audio-CytomicSvf-step" data-of="audio.CytomicSvf"><a class="ref-name" href="#audio-CytomicSvf-step">audio.CytomicSvf.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L85" target="_blank" rel="noopener" title="audio.CytomicSvf.step on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.CytomicSvf.step(mut f: CytomicSvf, mode: SvfMode, v0: f32) -> f32
```

<div class="ref-item" id="audio-CytomicSvf-step_lp_hp" data-of="audio.CytomicSvf"><a class="ref-name" href="#audio-CytomicSvf-step_lp_hp">audio.CytomicSvf.step_lp_hp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L76" target="_blank" rel="noopener" title="audio.CytomicSvf.step_lp_hp on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.CytomicSvf.step_lp_hp(mut f: CytomicSvf, v0: f32) -> (f32, f32)
```

Steps once and returns the low-pass and high-pass outputs of the same state `(lp, hp)`.

</div>

<div class="ref-item" id="audio-DrumPadConfig"><a class="ref-name" href="#audio-DrumPadConfig">audio.DrumPadConfig</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/drums.blood#L71" target="_blank" rel="noopener" title="audio.DrumPadConfig on GitHub">pkg/audio/dsp/synth/drums.blood ↗</a></div>

```blood sig
pub struct audio.DrumPadConfig { clip_slot: std.Option<u64>, clip_gain: f32, max_clip_ms: f32, synth_kind: PadSynthKind, synth_gain: f32, base_hz: f32, choke_group: std.Option<ChokeGroup>, pan: f32, reverb_send: f32, delay_send: f32 }
```

<div class="ref-item" id="audio-DrumSpec"><a class="ref-name" href="#audio-DrumSpec">audio.DrumSpec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/specs.blood#L163" target="_blank" rel="noopener" title="audio.DrumSpec on GitHub">pkg/audio/score/specs.blood ↗</a></div>

```blood sig
pub struct audio.DrumSpec { rack: Rack, at_ns: u64, role: PadRole, vel: f32, pitch_st: f32, pan: std.Option<f32> }
```

One drum / foley hit: `Rack` macros, pad role, level, semitone offset and stereo placement.

- `pan: std.Option<f32>`: Absent uses the pad default; zero explicitly centers the hit.

<div class="ref-item" id="audio-DrumVoice"><a class="ref-name" href="#audio-DrumVoice">audio.DrumVoice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/drums.blood#L132" target="_blank" rel="noopener" title="audio.DrumVoice on GitHub">pkg/audio/dsp/synth/drums.blood ↗</a></div>

```blood sig
pub struct audio.DrumVoice { active: bool, pad_idx: u8, choke_group: std.Option<ChokeGroup>, choking: bool, choke_gain: f32, age: u32, max_frames: u32, clip_slot: std.Option<u64>, clip_pos: f64, clip_step: f64, clip_end: u64, clip_gain: f32, synth_kind: PadSynthKind, synth_gain: f32, phase: f32, base_hz: f32, amp_env: f32, amp_decay: f32, pitch_fast: f32, pitch_slow: f32, hat_rate: f32, hat_ph_a: simd<f32, 4>, hat_ph_b: f32, hat_ph_c: f32, hat_lp: f32, svf: CytomicSvf, modal_slot: std.Option<u64>, rng: u64, pan_l: f32, pan_r: f32, rev_send: f32, dly_send: f32 }
```

Active polyphonic voice inside `HybridDrumRack`.

<div class="ref-item" id="audio-EnsembleChorus"><a class="ref-name" href="#audio-EnsembleChorus">audio.EnsembleChorus</a><a class="ref-of" href="#of-audio-EnsembleChorus">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/modfx.blood#L31" target="_blank" rel="noopener" title="audio.EnsembleChorus on GitHub">pkg/audio/dsp/fx/modfx.blood ↗</a></div>

```blood sig
pub struct audio.EnsembleChorus
```

3-phase (`0`, `120`, `240` deg) dual-LFO BBD-style stereo ensemble chorus with pre-allocated
power-of-two ring buffers, cubic Hermite taps (`hermite_tap`), and 1-pole HF BBD rolloff.

<div class="ref-members" id="of-audio-EnsembleChorus">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-EnsembleChorus-new" data-of="audio.EnsembleChorus"><a class="ref-name" href="#audio-EnsembleChorus-new">audio.EnsembleChorus.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/modfx.blood#L53" target="_blank" rel="noopener" title="audio.EnsembleChorus.new on GitHub">pkg/audio/dsp/fx/modfx.blood ↗</a></div>

```blood sig
pub fn audio.EnsembleChorus.new(mode: EnsembleMode, mix: f32) -> EnsembleChorus
```

Creates a 48 kHz `EnsembleChorus` in `mode` with dry/wet `mix` in `[0.0, 1.0]`.

<div class="ref-item" id="audio-EnsembleChorus-new_at_sr" data-of="audio.EnsembleChorus"><a class="ref-name" href="#audio-EnsembleChorus-new_at_sr">audio.EnsembleChorus.new_at_sr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/modfx.blood#L59" target="_blank" rel="noopener" title="audio.EnsembleChorus.new_at_sr on GitHub">pkg/audio/dsp/fx/modfx.blood ↗</a></div>

```blood sig
pub fn audio.EnsembleChorus.new_at_sr(mode: EnsembleMode, mix: f32, sr_hz: f32) -> EnsembleChorus
```

Creates an `EnsembleChorus` configured for `sr_hz` (non-positive or non-finite falls back to
`SR_F32`). Allocates the stereo ring buffers once.

<div class="ref-item" id="audio-EnsembleChorus-process_buffer" data-of="audio.EnsembleChorus"><a class="ref-name" href="#audio-EnsembleChorus-process_buffer">audio.EnsembleChorus.process_buffer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/modfx.blood#L188" target="_blank" rel="noopener" title="audio.EnsembleChorus.process_buffer on GitHub">pkg/audio/dsp/fx/modfx.blood ↗</a></div>

```blood sig
pub fn audio.EnsembleChorus.process_buffer(mut c: EnsembleChorus, mut buf: Buffer)
```

Processes an interleaved stereo `Buffer` in place with zero heap allocations.

<div class="ref-item" id="audio-EnsembleChorus-reset" data-of="audio.EnsembleChorus"><a class="ref-name" href="#audio-EnsembleChorus-reset">audio.EnsembleChorus.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/modfx.blood#L122" target="_blank" rel="noopener" title="audio.EnsembleChorus.reset on GitHub">pkg/audio/dsp/fx/modfx.blood ↗</a></div>

```blood sig
pub fn audio.EnsembleChorus.reset(mut c: EnsembleChorus)
```

Clears the stereo delay lines, BBD filter states, and LFO phases.

<div class="ref-item" id="audio-EnsembleChorus-set_mode" data-of="audio.EnsembleChorus"><a class="ref-name" href="#audio-EnsembleChorus-set_mode">audio.EnsembleChorus.set_mode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/modfx.blood#L87" target="_blank" rel="noopener" title="audio.EnsembleChorus.set_mode on GitHub">pkg/audio/dsp/fx/modfx.blood ↗</a></div>

```blood sig
pub fn audio.EnsembleChorus.set_mode(mut c: EnsembleChorus, mode: EnsembleMode)
```

Applies calibrated defaults for `mode` (leaving custom fields intact for `EnsembleMode.Custom`).

<div class="ref-item" id="audio-EnsembleChorus-set_params" data-of="audio.EnsembleChorus"><a class="ref-name" href="#audio-EnsembleChorus-set_params">audio.EnsembleChorus.set_params</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/modfx.blood#L105" target="_blank" rel="noopener" title="audio.EnsembleChorus.set_params on GitHub">pkg/audio/dsp/fx/modfx.blood ↗</a></div>

```blood sig
pub fn audio.EnsembleChorus.set_params(mut c: EnsembleChorus, rate_hz: f32, depth: f32, mix: f32)
```

Sets the slow LFO rate (`[0.05, 8.0] Hz`), overall depth multiplier (`[0.0, 2.0]`), and
equal-power dry/wet `mix` (`[0.0, 1.0]`).

<div class="ref-item" id="audio-EnsembleChorus-set_shimmer" data-of="audio.EnsembleChorus"><a class="ref-name" href="#audio-EnsembleChorus-set_shimmer">audio.EnsembleChorus.set_shimmer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/modfx.blood#L113" target="_blank" rel="noopener" title="audio.EnsembleChorus.set_shimmer on GitHub">pkg/audio/dsp/fx/modfx.blood ↗</a></div>

```blood sig
pub fn audio.EnsembleChorus.set_shimmer(mut c: EnsembleChorus, fast_rate_hz: f32, fast_depth_ms: f32, bbd_cutoff_hz: f32)
```

Configures the fast shimmer LFO rate (`[0.5, 20.0] Hz`), depth (`[0.0, 2.0] ms`), and 1-pole BBD
low-pass cutoff (`[1200.0, 20000.0] Hz`), switching `mode` to `EnsembleMode.Custom`.

<div class="ref-item" id="audio-EnsembleChorus-step" data-of="audio.EnsembleChorus"><a class="ref-name" href="#audio-EnsembleChorus-step">audio.EnsembleChorus.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/modfx.blood#L136" target="_blank" rel="noopener" title="audio.EnsembleChorus.step on GitHub">pkg/audio/dsp/fx/modfx.blood ↗</a></div>

```blood sig
pub fn audio.EnsembleChorus.step(mut c: EnsembleChorus, l_in: f32, r_in: f32) -> (f32, f32)
```

Processes one stereo frame `(l, r)` through the 3-phase ensemble chorus. Non-finite inputs are
treated as `0.0`. The delay lines keep filling at `mix = 0.0` so bypassing stays click-free.

</div>

<div class="ref-item" id="audio-Error"><a class="ref-name" href="#audio-Error">audio.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/buffer.blood#L13" target="_blank" rel="noopener" title="audio.Error on GitHub">pkg/audio/core/buffer.blood ↗</a></div>

```blood sig
pub struct audio.Error { detail: str }
```

Typed error for WAV codec and score parsing/IO boundaries.

<div class="ref-item" id="audio-FmOpEnv"><a class="ref-name" href="#audio-FmOpEnv">audio.FmOpEnv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/fm.blood#L26" target="_blank" rel="noopener" title="audio.FmOpEnv on GitHub">pkg/audio/dsp/synth/fm.blood ↗</a></div>

```blood sig
pub struct audio.FmOpEnv { attack_ms: f32, decay_ms: f32, sustain: f32, release_ms: f32 }
```

Per-operator ADSR envelope parameters for `FmVoice` (`attack_ms`, `decay_ms`, `release_ms` in
milliseconds; `decay_ms` and `release_ms` are 1% (-40 dB) settling times, not `1/e` time
constants; `sustain` in `[0.0, 1.0]`; `16` bytes, `@derive(Copy)`).

<div class="ref-item" id="audio-FmPatch"><a class="ref-name" href="#audio-FmPatch">audio.FmPatch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/fm.blood#L36" target="_blank" rel="noopener" title="audio.FmPatch on GitHub">pkg/audio/dsp/synth/fm.blood ↗</a></div>

```blood sig
pub struct audio.FmPatch { algo: FmAlgo, ratios: [f32; 4], levels: [f32; 4], mod_index: f32, feedback: f32, envs: [FmOpEnv; 4] }
```

Custom 4-operator FM patch for `FmVoice.trigger_custom`: routing `algo`, operator frequency
`ratios`, output gains / modulation indices `levels` (cycles of phase modulation for modulators),
global `mod_index` multiplier, operator 4 `feedback`, and per-operator ADSR `envs`.

<div class="ref-item" id="audio-FmVoice"><a class="ref-name" href="#audio-FmVoice">audio.FmVoice</a><a class="ref-of" href="#of-audio-FmVoice">18 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/fm.blood#L46" target="_blank" rel="noopener" title="audio.FmVoice on GitHub">pkg/audio/dsp/synth/fm.blood ↗</a></div>

```blood sig
pub struct audio.FmVoice { active: bool, gate: bool, age: u32, algo: FmAlgo, phases: simd<f32, 4>, dts_2x: simd<f32, 4>, base_dts_2x: simd<f32, 4>, envs: simd<f32, 4>, decays_2x: simd<f32, 4>, levels: simd<f32, 4>, base_levels: simd<f32, 4>, fb_amt: f32, fb_prev: f32, att_env: f32, att_inc: f32, attack_ms: f32, sustain: f32, release_ms: f32, rel_c: f32, rel_env: f32, sample_rate: f32, pan_l: f32, pan_r: f32, t_scale: f32, glide_ratio: f64, glide_step_2x: f64, glide_rem_2x: u64, base_freq_hz: f32, custom_env: bool, op_stage: [u8; 4], op_att_c: simd<f32, 4>, op_sus: simd<f32, 4>, op_rel_d: simd<f32, 4>, op_att_ms: [f32; 4], op_dec_ms: [f32; 4], op_rel_ms: [f32; 4], dn_l: HalfbandPoly, dn_r: HalfbandPoly }
```

<div class="ref-members" id="of-audio-FmVoice">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-FmVoice-current_ratio" data-of="audio.FmVoice"><a class="ref-name" href="#audio-FmVoice-current_ratio">audio.FmVoice.current_ratio</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/fm.blood#L511" target="_blank" rel="noopener" title="audio.FmVoice.current_ratio on GitHub">pkg/audio/dsp/synth/fm.blood ↗</a></div>

```blood sig
pub fn audio.FmVoice.current_ratio(v: FmVoice) -> f32
```

Instantaneous frequency multiplier applied by the continuous per-voice pitch glide (`1.0` at trigger).

<div class="ref-item" id="audio-FmVoice-is_active" data-of="audio.FmVoice"><a class="ref-name" href="#audio-FmVoice-is_active">audio.FmVoice.is_active</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/fm.blood#L150" target="_blank" rel="noopener" title="audio.FmVoice.is_active on GitHub">pkg/audio/dsp/synth/fm.blood ↗</a></div>

```blood sig
pub fn audio.FmVoice.is_active(v: FmVoice) -> bool
```

Whether the voice is currently sounding (gated or in its release tail).

<div class="ref-item" id="audio-FmVoice-new" data-of="audio.FmVoice"><a class="ref-name" href="#audio-FmVoice-new">audio.FmVoice.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/fm.blood#L87" target="_blank" rel="noopener" title="audio.FmVoice.new on GitHub">pkg/audio/dsp/synth/fm.blood ↗</a></div>

```blood sig
pub fn audio.FmVoice.new() -> FmVoice
```

<div class="ref-item" id="audio-FmVoice-new_with_rate" data-of="audio.FmVoice"><a class="ref-name" href="#audio-FmVoice-new_with_rate">audio.FmVoice.new_with_rate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/fm.blood#L93" target="_blank" rel="noopener" title="audio.FmVoice.new_with_rate on GitHub">pkg/audio/dsp/synth/fm.blood ↗</a></div>

```blood sig
pub fn audio.FmVoice.new_with_rate(sr_hz: f32) -> FmVoice
```

Creates an idle `FmVoice` configured for `sr_hz` Hz (non-positive or non-finite rates fall back
to `SR_F32`; positive rates are clamped to `[8000.0, 768000.0]`).

<div class="ref-item" id="audio-FmVoice-release" data-of="audio.FmVoice"><a class="ref-name" href="#audio-FmVoice-release">audio.FmVoice.release</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/fm.blood#L140" target="_blank" rel="noopener" title="audio.FmVoice.release on GitHub">pkg/audio/dsp/synth/fm.blood ↗</a></div>

```blood sig
pub fn audio.FmVoice.release(mut v: FmVoice)
```

Closes the gate so an active voice fades smoothly to silence over `release_ms` and then clears
`active`. Safe to call when already idle or releasing.

<div class="ref-item" id="audio-FmVoice-set_glide" data-of="audio.FmVoice"><a class="ref-name" href="#audio-FmVoice-set_glide">audio.FmVoice.set_glide</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/fm.blood#L321" target="_blank" rel="noopener" title="audio.FmVoice.set_glide on GitHub">pkg/audio/dsp/synth/fm.blood ↗</a></div>

```blood sig
pub fn audio.FmVoice.set_glide(mut v: FmVoice, glide_st: f32, glide_ms: f32)
```

Starts a continuous 2x-rate log-domain pitch glide across `glide_ms` by `glide_st` semitones from
the triggered note (`+12.0` = siren up one octave, `-26.0` = smooth 26-semitone pitch collapse).
Calling with `|glide_st| <= 0.0005` or `!(glide_ms > 0.05)` cancels any active, pending, or
finished glide (resetting `glide_ratio` to `1.0`, restoring Nyquist-clamped `base_dts_2x`, and
refreshing anti-alias HF roll-off), and is a no-op when not gliding.

<div class="ref-item" id="audio-FmVoice-set_mod_env" data-of="audio.FmVoice"><a class="ref-name" href="#audio-FmVoice-set_mod_env">audio.FmVoice.set_mod_env</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/fm.blood#L435" target="_blank" rel="noopener" title="audio.FmVoice.set_mod_env on GitHub">pkg/audio/dsp/synth/fm.blood ↗</a></div>

```blood sig
pub fn audio.FmVoice.set_mod_env(mut v: FmVoice, env: FmOpEnv)
```

Applies `env` to the active algorithm's modulator operators while keeping carrier ADSR envelopes
(initializes carriers to the voice's current attack/decay/sustain/release when not yet custom).

<div class="ref-item" id="audio-FmVoice-set_mod_index" data-of="audio.FmVoice"><a class="ref-name" href="#audio-FmVoice-set_mod_index">audio.FmVoice.set_mod_index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/fm.blood#L398" target="_blank" rel="noopener" title="audio.FmVoice.set_mod_index on GitHub">pkg/audio/dsp/synth/fm.blood ↗</a></div>

```blood sig
pub fn audio.FmVoice.set_mod_index(mut v: FmVoice, index: f32)
```

Sets the modulator phase-modulation index (`[0.0, 8.0]` cycles) for the active algorithm's
modulator lanes (lanes 1 & 3 for `TwoTwo`; lanes 1, 2, 3 for `ThreeToOne` and `Stack4`;
scales upper partials for `Additive4`).

<div class="ref-item" id="audio-FmVoice-set_op_envs" data-of="audio.FmVoice"><a class="ref-name" href="#audio-FmVoice-set_op_envs">audio.FmVoice.set_op_envs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/fm.blood#L412" target="_blank" rel="noopener" title="audio.FmVoice.set_op_envs on GitHub">pkg/audio/dsp/synth/fm.blood ↗</a></div>

```blood sig
pub fn audio.FmVoice.set_op_envs(mut v: FmVoice, envs: [FmOpEnv; 4])
```

Configures independent per-operator ADSR envelopes at 2x rate and restarts the envelope stages
for a freshly triggered voice.

<div class="ref-item" id="audio-FmVoice-set_op_levels" data-of="audio.FmVoice"><a class="ref-name" href="#audio-FmVoice-set_op_levels">audio.FmVoice.set_op_levels</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/fm.blood#L388" target="_blank" rel="noopener" title="audio.FmVoice.set_op_levels on GitHub">pkg/audio/dsp/synth/fm.blood ↗</a></div>

```blood sig
pub fn audio.FmVoice.set_op_levels(mut v: FmVoice, levels: [f32; 4])
```

Sets raw per-operator carrier gains / modulator phase-modulation indices (`[0.0, 8.0]` cycles).

<div class="ref-item" id="audio-FmVoice-set_ratios" data-of="audio.FmVoice"><a class="ref-name" href="#audio-FmVoice-set_ratios">audio.FmVoice.set_ratios</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/fm.blood#L382" target="_blank" rel="noopener" title="audio.FmVoice.set_ratios on GitHub">pkg/audio/dsp/synth/fm.blood ↗</a></div>

```blood sig
pub fn audio.FmVoice.set_ratios(mut v: FmVoice, ratios: [f32; 4])
```

Replaces all four operator frequency ratios (`[0.05, 32.0]`) relative to the last triggered
fundamental frequency, preserving anti-alias roll-off and active glide.

<div class="ref-item" id="audio-FmVoice-set_release" data-of="audio.FmVoice"><a class="ref-name" href="#audio-FmVoice-set_release">audio.FmVoice.set_release</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/fm.blood#L127" target="_blank" rel="noopener" title="audio.FmVoice.set_release on GitHub">pkg/audio/dsp/synth/fm.blood ↗</a></div>

```blood sig
pub fn audio.FmVoice.set_release(mut v: FmVoice, ms: f32)
```

Sets the release exponential time constant in milliseconds (`1..8000 ms`), preserved across triggers.

<div class="ref-item" id="audio-FmVoice-set_sample_rate" data-of="audio.FmVoice"><a class="ref-name" href="#audio-FmVoice-set_sample_rate">audio.FmVoice.set_sample_rate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/fm.blood#L105" target="_blank" rel="noopener" title="audio.FmVoice.set_sample_rate on GitHub">pkg/audio/dsp/synth/fm.blood ↗</a></div>

```blood sig
pub fn audio.FmVoice.set_sample_rate(mut v: FmVoice, sr_hz: f32)
```

Sets the voice's sample rate in Hz (default `SR_F32`). Non-positive or non-finite values fall
back to `SR_F32`; positive values are clamped to `[8000.0, 768000.0]`. Rescales phase increments,
anti-alias roll-off, envelope coefficients, and any active glide without clearing oscillator state.

<div class="ref-item" id="audio-FmVoice-set_sustain" data-of="audio.FmVoice"><a class="ref-name" href="#audio-FmVoice-set_sustain">audio.FmVoice.set_sustain</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/fm.blood#L134" target="_blank" rel="noopener" title="audio.FmVoice.set_sustain on GitHub">pkg/audio/dsp/synth/fm.blood ↗</a></div>

```blood sig
pub fn audio.FmVoice.set_sustain(mut v: FmVoice, sustain: f32)
```

Sets the operator sustain floor in `[0.0, 1.0]` held while the gate is open (`0.0` keeps the
default one-shot decaying pluck/drone behavior), preserved across triggers.

<div class="ref-item" id="audio-FmVoice-shape" data-of="audio.FmVoice"><a class="ref-name" href="#audio-FmVoice-shape">audio.FmVoice.shape</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/fm.blood#L284" target="_blank" rel="noopener" title="audio.FmVoice.shape on GitHub">pkg/audio/dsp/synth/fm.blood ↗</a></div>

```blood sig
pub fn audio.FmVoice.shape(mut v: FmVoice, attack_ms: f32, decay_mul: f32, detune_cents: f32)
```

Reshapes a just-triggered voice into a glass drone: `attack_ms` linear bloom (0 keeps the 1.2 ms
pluck attack), `decay_mul` stretches every operator decay, and `detune_cents` pulls the left
carrier (Op1) flat and the right carrier (Op3) sharp so the pair beats slowly across the stereo field.

<div class="ref-item" id="audio-FmVoice-step" data-of="audio.FmVoice"><a class="ref-name" href="#audio-FmVoice-step">audio.FmVoice.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/fm.blood#L579" target="_blank" rel="noopener" title="audio.FmVoice.step on GitHub">pkg/audio/dsp/synth/fm.blood ↗</a></div>

```blood sig
pub fn audio.FmVoice.step(mut v: FmVoice) -> (f32, f32)
```

Steps one stereo output sample at `v.sample_rate` using 2x oversampling + 8th-order polyphase
halfband decimation.

<div class="ref-item" id="audio-FmVoice-trigger" data-of="audio.FmVoice"><a class="ref-name" href="#audio-FmVoice-trigger">audio.FmVoice.trigger</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/fm.blood#L172" target="_blank" rel="noopener" title="audio.FmVoice.trigger on GitHub">pkg/audio/dsp/synth/fm.blood ↗</a></div>

```blood sig
pub fn audio.FmVoice.trigger(mut v: FmVoice, algo: FmAlgo, freq_hz: f32, vel: f32, pan: f32, bright: f32, tight: f32, warm: f32)
```

Triggers a 4-operator FM voice tuned to `freq_hz`, shaped by `bright`, `tight`, and `warm` macros.

<div class="ref-item" id="audio-FmVoice-trigger_custom" data-of="audio.FmVoice"><a class="ref-name" href="#audio-FmVoice-trigger_custom">audio.FmVoice.trigger_custom</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/fm.blood#L456" target="_blank" rel="noopener" title="audio.FmVoice.trigger_custom on GitHub">pkg/audio/dsp/synth/fm.blood ↗</a></div>

```blood sig
pub fn audio.FmVoice.trigger_custom(mut v: FmVoice, patch: FmPatch, freq_hz: f32, vel: f32, pan: f32)
```

Triggers a custom 4-operator FM patch (`ratios`, `levels`, `mod_index`, `feedback`, and
per-operator ADSR envelopes) at `freq_hz`, `vel`, and `pan` with zero heap allocations.

</div>

<div class="ref-item" id="audio-FormantBand"><a class="ref-name" href="#audio-FormantBand">audio.FormantBand</a><a class="ref-of" href="#of-audio-FormantBand">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/formant.blood#L285" target="_blank" rel="noopener" title="audio.FormantBand on GitHub">pkg/audio/dsp/synth/formant.blood ↗</a></div>

```blood sig
struct audio.FormantBand { x1: f32, x2: f32, y1: f32, y2: f32, cur_b0: f32, cur_na1: f32, cur_na2: f32, cur_w: f32, tgt_b0: f32, tgt_na1: f32, tgt_na2: f32, tgt_w: f32 }
```

Single smoothed RBJ bandpass resonator holding F5 alongside `FormantFilter`'s 4 SIMD lanes
(`48` bytes, `@derive(Copy)`).

<div class="ref-members" id="of-audio-FormantBand">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-FormantBand-reset" data-of="audio.FormantBand"><a class="ref-name" href="#audio-FormantBand-reset">audio.FormantBand.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/formant.blood#L319" target="_blank" rel="noopener" title="audio.FormantBand.reset on GitHub">pkg/audio/dsp/synth/formant.blood ↗</a></div>

```blood sig
fn audio.FormantBand.reset(mut b: FormantBand)
```

<div class="ref-item" id="audio-FormantBand-set" data-of="audio.FormantBand"><a class="ref-name" href="#audio-FormantBand-set">audio.FormantBand.set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/formant.blood#L311" target="_blank" rel="noopener" title="audio.FormantBand.set on GitHub">pkg/audio/dsp/synth/formant.blood ↗</a></div>

```blood sig
fn audio.FormantBand.set(mut b: FormantBand, fc: f32, bw: f32, gain: f32, snap: bool)
```

<div class="ref-item" id="audio-FormantBand-step" data-of="audio.FormantBand"><a class="ref-name" href="#audio-FormantBand-step">audio.FormantBand.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/formant.blood#L338" target="_blank" rel="noopener" title="audio.FormantBand.step on GitHub">pkg/audio/dsp/synth/formant.blood ↗</a></div>

```blood sig
fn audio.FormantBand.step(mut b: FormantBand, x: f32) -> f32
```

</div>

<div class="ref-item" id="audio-FormantFilter"><a class="ref-name" href="#audio-FormantFilter">audio.FormantFilter</a><a class="ref-of" href="#of-audio-FormantFilter">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/formant.blood#L95" target="_blank" rel="noopener" title="audio.FormantFilter on GitHub">pkg/audio/dsp/synth/formant.blood ↗</a></div>

```blood sig
pub struct audio.FormantFilter
```

3-band parallel RBJ biquad bandpass vocal resonator vectorized on `simd<f32, 4>` (lanes 0..2 = F1..F3).

<div class="ref-members" id="of-audio-FormantFilter">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-FormantFilter-from_shape" data-of="audio.FormantFilter"><a class="ref-name" href="#audio-FormantFilter-from_shape">audio.FormantFilter.from_shape</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/formant.blood#L133" target="_blank" rel="noopener" title="audio.FormantFilter.from_shape on GitHub">pkg/audio/dsp/synth/formant.blood ↗</a></div>

```blood sig
pub fn audio.FormantFilter.from_shape(shape: FormantShape) -> FormantFilter
```

<div class="ref-item" id="audio-FormantFilter-new" data-of="audio.FormantFilter"><a class="ref-name" href="#audio-FormantFilter-new">audio.FormantFilter.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/formant.blood#L147" target="_blank" rel="noopener" title="audio.FormantFilter.new on GitHub">pkg/audio/dsp/synth/formant.blood ↗</a></div>

```blood sig
pub fn audio.FormantFilter.new(v: Vowel) -> FormantFilter
```

<div class="ref-item" id="audio-FormantFilter-reset" data-of="audio.FormantFilter"><a class="ref-name" href="#audio-FormantFilter-reset">audio.FormantFilter.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/formant.blood#L181" target="_blank" rel="noopener" title="audio.FormantFilter.reset on GitHub">pkg/audio/dsp/synth/formant.blood ↗</a></div>

```blood sig
pub fn audio.FormantFilter.reset(mut f: FormantFilter)
```

<div class="ref-item" id="audio-FormantFilter-set_formants" data-of="audio.FormantFilter"><a class="ref-name" href="#audio-FormantFilter-set_formants">audio.FormantFilter.set_formants</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/formant.blood#L165" target="_blank" rel="noopener" title="audio.FormantFilter.set_formants on GitHub">pkg/audio/dsp/synth/formant.blood ↗</a></div>

```blood sig
pub fn audio.FormantFilter.set_formants(mut f: FormantFilter, shape: FormantShape)
```

Updates target formant shape; coefficients glide smoothly (~1.4 ms) inside the convex stability triangle.

<div class="ref-item" id="audio-FormantFilter-set_morph" data-of="audio.FormantFilter"><a class="ref-name" href="#audio-FormantFilter-set_morph">audio.FormantFilter.set_morph</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/formant.blood#L177" target="_blank" rel="noopener" title="audio.FormantFilter.set_morph on GitHub">pkg/audio/dsp/synth/formant.blood ↗</a></div>

```blood sig
pub fn audio.FormantFilter.set_morph(mut f: FormantFilter, a: Vowel, b: Vowel, t: f32)
```

<div class="ref-item" id="audio-FormantFilter-set_vowel" data-of="audio.FormantFilter"><a class="ref-name" href="#audio-FormantFilter-set_vowel">audio.FormantFilter.set_vowel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/formant.blood#L173" target="_blank" rel="noopener" title="audio.FormantFilter.set_vowel on GitHub">pkg/audio/dsp/synth/formant.blood ↗</a></div>

```blood sig
pub fn audio.FormantFilter.set_vowel(mut f: FormantFilter, v: Vowel)
```

<div class="ref-item" id="audio-FormantFilter-snap_formants" data-of="audio.FormantFilter"><a class="ref-name" href="#audio-FormantFilter-snap_formants">audio.FormantFilter.snap_formants</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/formant.blood#L152" target="_blank" rel="noopener" title="audio.FormantFilter.snap_formants on GitHub">pkg/audio/dsp/synth/formant.blood ↗</a></div>

```blood sig
pub fn audio.FormantFilter.snap_formants(mut f: FormantFilter, shape: FormantShape)
```

Snaps filter targets & active biquad coefficients immediately (use at note trigger).

<div class="ref-item" id="audio-FormantFilter-step" data-of="audio.FormantFilter"><a class="ref-name" href="#audio-FormantFilter-step">audio.FormantFilter.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/formant.blood#L189" target="_blank" rel="noopener" title="audio.FormantFilter.step on GitHub">pkg/audio/dsp/synth/formant.blood ↗</a></div>

```blood sig
pub fn audio.FormantFilter.step(mut f: FormantFilter, x: f32) -> f32
```

Steps one sample through all 3 parallel formant biquad resonators in SIMD (zero-allocation).

</div>

<div class="ref-item" id="audio-FormantShape"><a class="ref-name" href="#audio-FormantShape">audio.FormantShape</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/formant.blood#L27" target="_blank" rel="noopener" title="audio.FormantShape on GitHub">pkg/audio/dsp/synth/formant.blood ↗</a></div>

```blood sig
pub struct audio.FormantShape { freqs: [f32; 3], bws: [f32; 3], gains: [f32; 3] }
```

F1, F2, F3 center frequencies (Hz), -3 dB bandwidths (Hz), and linear peak gains for a vocal tract state.

<div class="ref-item" id="audio-FormantShape5"><a class="ref-name" href="#audio-FormantShape5">audio.FormantShape5</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/formant.blood#L219" target="_blank" rel="noopener" title="audio.FormantShape5 on GitHub">pkg/audio/dsp/synth/formant.blood ↗</a></div>

```blood sig
pub struct audio.FormantShape5 { freqs: [f32; 5], bws: [f32; 5], gains: [f32; 5] }
```

5-band vocal-tract formant shape (F1–F5 center frequencies, -3 dB bandwidths, peak gains;
`60` bytes, `@derive(Copy)`).

<div class="ref-item" id="audio-FrameLevel"><a class="ref-name" href="#audio-FrameLevel">audio.FrameLevel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/pause.blood#L20" target="_blank" rel="noopener" title="audio.FrameLevel on GitHub">pkg/audio/dsp/speech/pause.blood ↗</a></div>

```blood sig
pub struct audio.FrameLevel { quiet: bool, speech: bool }
```

Classification of one 20 ms frame against the adaptive noise floor.
A frame can be neither quiet nor speech, never both.

<div class="ref-item" id="audio-GlassSpec"><a class="ref-name" href="#audio-GlassSpec">audio.GlassSpec</a><a class="ref-of" href="#of-audio-GlassSpec">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/specs.blood#L129" target="_blank" rel="noopener" title="audio.GlassSpec on GitHub">pkg/audio/score/specs.blood ↗</a></div>

```blood sig
pub struct audio.GlassSpec { rack: Rack, at_ns: u64, midi: f32, vel: f32, pan: f32, attack_ms: f32, decay_mul: f32, detune_cents: f32, glide_st: f32, glide_ms: f32 }
```

One 4-op FM glass partial: `attack_ms <= 1.2` and `decay_mul == 1` is a pluck, otherwise a
slow-blooming drone whose L/R carriers are detuned `±detune_cents`.

<div class="ref-members" id="of-audio-GlassSpec">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-GlassSpec-at" data-of="audio.GlassSpec"><a class="ref-name" href="#audio-GlassSpec-at">audio.GlassSpec.at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/specs.blood#L142" target="_blank" rel="noopener" title="audio.GlassSpec.at on GitHub">pkg/audio/score/specs.blood ↗</a></div>

```blood sig
pub fn audio.GlassSpec.at(spec: GlassSpec, at_ns: u64) -> GlassSpec
```

</div>

<div class="ref-item" id="audio-GlueCompressor"><a class="ref-name" href="#audio-GlueCompressor">audio.GlueCompressor</a><a class="ref-of" href="#of-audio-GlueCompressor">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/dynamics.blood#L105" target="_blank" rel="noopener" title="audio.GlueCompressor on GitHub">pkg/audio/dsp/dynamics.blood ↗</a></div>

```blood sig
pub struct audio.GlueCompressor { sc_hp_l: CytomicSvf, sc_hp_r: CytomicSvf, env_lin: f32, thresh_db: f32, ratio: f32, makeup_lin: f32, mix: f32 }
```

SSL G-Series style stereo bus Glue compressor with 110 Hz sidechain HPF, power-sum linking, and parallel mix.

<div class="ref-members" id="of-audio-GlueCompressor">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-GlueCompressor-gain_lin" data-of="audio.GlueCompressor"><a class="ref-name" href="#audio-GlueCompressor-gain_lin">audio.GlueCompressor.gain_lin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/dynamics.blood#L145" target="_blank" rel="noopener" title="audio.GlueCompressor.gain_lin on GitHub">pkg/audio/dsp/dynamics.blood ↗</a></div>

```blood sig
pub fn audio.GlueCompressor.gain_lin(c: GlueCompressor) -> f32
```

Linear wet gain multiplier (`10^(gr_db/20) * makeup_lin`) for the compressor's current detector level.

<div class="ref-item" id="audio-GlueCompressor-new" data-of="audio.GlueCompressor"><a class="ref-name" href="#audio-GlueCompressor-new">audio.GlueCompressor.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/dynamics.blood#L115" target="_blank" rel="noopener" title="audio.GlueCompressor.new on GitHub">pkg/audio/dsp/dynamics.blood ↗</a></div>

```blood sig
pub fn audio.GlueCompressor.new(thresh_db: f32, ratio: f32, makeup_db: f32, mix: f32) -> GlueCompressor
```

<div class="ref-item" id="audio-GlueCompressor-step" data-of="audio.GlueCompressor"><a class="ref-name" href="#audio-GlueCompressor-step">audio.GlueCompressor.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/dynamics.blood#L127" target="_blank" rel="noopener" title="audio.GlueCompressor.step on GitHub">pkg/audio/dsp/dynamics.blood ↗</a></div>

```blood sig
pub fn audio.GlueCompressor.step(mut c: GlueCompressor, l: f32, r: f32) -> (f32, f32)
```

</div>

<div class="ref-item" id="audio-GritFx"><a class="ref-name" href="#audio-GritFx">audio.GritFx</a><a class="ref-of" href="#of-audio-GritFx">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/grit.blood#L14" target="_blank" rel="noopener" title="audio.GritFx on GitHub">pkg/audio/dsp/fx/grit.blood ↗</a></div>

```blood sig
pub struct audio.GritFx
```

<div class="ref-members" id="of-audio-GritFx">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-GritFx-default" data-of="audio.GritFx"><a class="ref-name" href="#audio-GritFx-default">audio.GritFx.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/grit.blood#L62" target="_blank" rel="noopener" title="audio.GritFx.default on GitHub">pkg/audio/dsp/fx/grit.blood ↗</a></div>

```blood sig
pub fn audio.GritFx.default() -> GritFx
```

<div class="ref-item" id="audio-GritFx-new" data-of="audio.GritFx"><a class="ref-name" href="#audio-GritFx-new">audio.GritFx.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/grit.blood#L38" target="_blank" rel="noopener" title="audio.GritFx.new on GitHub">pkg/audio/dsp/fx/grit.blood ↗</a></div>

```blood sig
pub fn audio.GritFx.new(bits: f32, downsample: f32, drive: f32, chorus_mix: f32) -> GritFx
```

Pre-allocates the 2048-frame stereo chorus ring once; all processing methods are
zero-allocation.

<div class="ref-item" id="audio-GritFx-process_buffer" data-of="audio.GritFx"><a class="ref-name" href="#audio-GritFx-process_buffer">audio.GritFx.process_buffer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/grit.blood#L172" target="_blank" rel="noopener" title="audio.GritFx.process_buffer on GitHub">pkg/audio/dsp/fx/grit.blood ↗</a></div>

```blood sig
pub fn audio.GritFx.process_buffer(mut fx: GritFx, mut buf: Buffer)
```

Processes an interleaved stereo `Buffer` in place with strictly zero heap allocations.

<div class="ref-item" id="audio-GritFx-reset" data-of="audio.GritFx"><a class="ref-name" href="#audio-GritFx-reset">audio.GritFx.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/grit.blood#L85" target="_blank" rel="noopener" title="audio.GritFx.reset on GitHub">pkg/audio/dsp/fx/grit.blood ↗</a></div>

```blood sig
pub fn audio.GritFx.reset(mut fx: GritFx)
```

<div class="ref-item" id="audio-GritFx-set_chorus" data-of="audio.GritFx"><a class="ref-name" href="#audio-GritFx-set_chorus">audio.GritFx.set_chorus</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/grit.blood#L77" target="_blank" rel="noopener" title="audio.GritFx.set_chorus on GitHub">pkg/audio/dsp/fx/grit.blood ↗</a></div>

```blood sig
pub fn audio.GritFx.set_chorus(mut fx: GritFx, rate_hz: f32, depth_ms: f32, mix: f32)
```

<div class="ref-item" id="audio-GritFx-set_params" data-of="audio.GritFx"><a class="ref-name" href="#audio-GritFx-set_params">audio.GritFx.set_params</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/grit.blood#L66" target="_blank" rel="noopener" title="audio.GritFx.set_params on GitHub">pkg/audio/dsp/fx/grit.blood ↗</a></div>

```blood sig
pub fn audio.GritFx.set_params(mut fx: GritFx, bits: f32, downsample: f32, drive: f32, chorus_mix: f32)
```

<div class="ref-item" id="audio-GritFx-step" data-of="audio.GritFx"><a class="ref-name" href="#audio-GritFx-step">audio.GritFx.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/grit.blood#L113" target="_blank" rel="noopener" title="audio.GritFx.step on GitHub">pkg/audio/dsp/fx/grit.blood ↗</a></div>

```blood sig
pub fn audio.GritFx.step(mut fx: GritFx, l: f32, r: f32) -> (f32, f32)
```

Processes one stereo frame `(l, r)` through decimator -> bitcrusher -> soft tape saturator -> 2-tap chorus.

</div>

<div class="ref-item" id="audio-GritSpec"><a class="ref-name" href="#audio-GritSpec">audio.GritSpec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/specs.blood#L283" target="_blank" rel="noopener" title="audio.GritSpec on GitHub">pkg/audio/score/specs.blood ↗</a></div>

```blood sig
pub struct audio.GritSpec { bits: f32, downsample: f32, drive: f32, chorus_mix: f32, chorus_rate_hz: f32, chorus_depth_ms: f32 }
```

Optional lo-fi & character bus FX specification for `Score.grit_fx` (`GritFx`).

<div class="ref-item" id="audio-Groove"><a class="ref-name" href="#audio-Groove">audio.Groove</a><a class="ref-of" href="#of-audio-Groove">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/groove.blood#L66" target="_blank" rel="noopener" title="audio.Groove on GitHub">pkg/audio/core/groove.blood ↗</a></div>

```blood sig
pub struct audio.Groove { grid: BeatGrid, swing_pct: f32, humanize_ms: f32, seed: u64 }
```

MPC-style swing + deterministic per-voice micro-timing pocket.

- `swing_pct: f32`: Akai MPC swing percentage (`50.0` = straight, `55.0` = tight electronic pocket, `66.7` = triplet).
- `humanize_ms: f32`: Deterministic micro-timing jitter cap in milliseconds (`0.0..=8.0`).

<div class="ref-members" id="of-audio-Groove">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-Groove-mpc" data-of="audio.Groove"><a class="ref-name" href="#audio-Groove-mpc">audio.Groove.mpc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/groove.blood#L79" target="_blank" rel="noopener" title="audio.Groove.mpc on GitHub">pkg/audio/core/groove.blood ↗</a></div>

```blood sig
pub fn audio.Groove.mpc(bpm: f64, swing_pct: f32) -> Groove
```

<div class="ref-item" id="audio-Groove-step_time_ns" data-of="audio.Groove"><a class="ref-name" href="#audio-Groove-step_time_ns">audio.Groove.step_time_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/groove.blood#L111" target="_blank" rel="noopener" title="audio.Groove.step_time_ns on GitHub">pkg/audio/core/groove.blood ↗</a></div>

```blood sig
pub fn audio.Groove.step_time_ns(g: Groove, global_step: u32, track_id: u32) -> u64
```

Computes the exact swung + humanized timestamp (ns) for `global_step` on `track_id`.
Bar downbeats get 20% of the jitter; step zero stays fixed.

<div class="ref-item" id="audio-Groove-straight" data-of="audio.Groove"><a class="ref-name" href="#audio-Groove-straight">audio.Groove.straight</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/groove.blood#L75" target="_blank" rel="noopener" title="audio.Groove.straight on GitHub">pkg/audio/core/groove.blood ↗</a></div>

```blood sig
pub fn audio.Groove.straight(bpm: f64) -> Groove
```

<div class="ref-item" id="audio-Groove-swung_step_ns" data-of="audio.Groove"><a class="ref-name" href="#audio-Groove-swung_step_ns">audio.Groove.swung_step_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/groove.blood#L97" target="_blank" rel="noopener" title="audio.Groove.swung_step_ns on GitHub">pkg/audio/core/groove.blood ↗</a></div>

```blood sig
pub fn audio.Groove.swung_step_ns(g: Groove, global_step: u64) -> u64
```

MPC grid time in nanoseconds, without per-track humanization.

<div class="ref-item" id="audio-Groove-with_humanize_ms" data-of="audio.Groove"><a class="ref-name" href="#audio-Groove-with_humanize_ms">audio.Groove.with_humanize_ms</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/groove.blood#L88" target="_blank" rel="noopener" title="audio.Groove.with_humanize_ms on GitHub">pkg/audio/core/groove.blood ↗</a></div>

```blood sig
pub fn audio.Groove.with_humanize_ms(g: Groove, ms: f32) -> Groove
```

<div class="ref-item" id="audio-Groove-with_seed" data-of="audio.Groove"><a class="ref-name" href="#audio-Groove-with_seed">audio.Groove.with_seed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/groove.blood#L92" target="_blank" rel="noopener" title="audio.Groove.with_seed on GitHub">pkg/audio/core/groove.blood ↗</a></div>

```blood sig
pub fn audio.Groove.with_seed(g: Groove, seed: u64) -> Groove
```

</div>

<div class="ref-item" id="audio-HalfbandPoly"><a class="ref-name" href="#audio-HalfbandPoly">audio.HalfbandPoly</a><a class="ref-of" href="#of-audio-HalfbandPoly">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/saturate.blood#L32" target="_blank" rel="noopener" title="audio.HalfbandPoly on GitHub">pkg/audio/dsp/fx/saturate.blood ↗</a></div>

```blood sig
pub struct audio.HalfbandPoly { b0_s0: AllpassStage, b0_s1: AllpassStage, b1_s0: AllpassStage, b1_s1: AllpassStage, b1_dly: f32 }
```

8th-order Neville/HIIR 2-branch polyphase halfband filter (> 72 dB stopband rejection).

<div class="ref-members" id="of-audio-HalfbandPoly">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-HalfbandPoly-downsample" data-of="audio.HalfbandPoly"><a class="ref-name" href="#audio-HalfbandPoly-downsample">audio.HalfbandPoly.downsample</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/saturate.blood#L61" target="_blank" rel="noopener" title="audio.HalfbandPoly.downsample on GitHub">pkg/audio/dsp/fx/saturate.blood ↗</a></div>

```blood sig
pub fn audio.HalfbandPoly.downsample(mut hb: HalfbandPoly, x0: f32, x1: f32) -> f32
```

Decimates two 96 kHz samples `(x0, x1)` back to one alias-filtered 48 kHz sample.

<div class="ref-item" id="audio-HalfbandPoly-flush_denorm" data-of="audio.HalfbandPoly"><a class="ref-name" href="#audio-HalfbandPoly-flush_denorm">audio.HalfbandPoly.flush_denorm</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/saturate.blood#L45" target="_blank" rel="noopener" title="audio.HalfbandPoly.flush_denorm on GitHub">pkg/audio/dsp/fx/saturate.blood ↗</a></div>

```blood sig
pub fn audio.HalfbandPoly.flush_denorm(mut hb: HalfbandPoly)
```

Flushes subnormal state across all four allpass stages and the branch-1 delay sample to zero.

<div class="ref-item" id="audio-HalfbandPoly-new" data-of="audio.HalfbandPoly"><a class="ref-name" href="#audio-HalfbandPoly-new">audio.HalfbandPoly.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/saturate.blood#L40" target="_blank" rel="noopener" title="audio.HalfbandPoly.new on GitHub">pkg/audio/dsp/fx/saturate.blood ↗</a></div>

```blood sig
pub fn audio.HalfbandPoly.new() -> HalfbandPoly
```

<div class="ref-item" id="audio-HalfbandPoly-upsample" data-of="audio.HalfbandPoly"><a class="ref-name" href="#audio-HalfbandPoly-upsample">audio.HalfbandPoly.upsample</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/saturate.blood#L54" target="_blank" rel="noopener" title="audio.HalfbandPoly.upsample on GitHub">pkg/audio/dsp/fx/saturate.blood ↗</a></div>

```blood sig
pub fn audio.HalfbandPoly.upsample(mut hb: HalfbandPoly, x: f32) -> (f32, f32)
```

Upsamples one 48 kHz sample `x` into two 96 kHz samples `(y0, y1)`.

</div>

<div class="ref-item" id="audio-HouseholderFdnReverb"><a class="ref-name" href="#audio-HouseholderFdnReverb">audio.HouseholderFdnReverb</a><a class="ref-of" href="#of-audio-HouseholderFdnReverb">9 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/space.blood#L31" target="_blank" rel="noopener" title="audio.HouseholderFdnReverb on GitHub">pkg/audio/dsp/fx/space.blood ↗</a></div>

```blood sig
pub struct audio.HouseholderFdnReverb { ring: std.Vec<f32>, pre_ring: std.Vec<f32>, diff1_l: std.Vec<f32>, diff2_l: std.Vec<f32>, diff1_r: std.Vec<f32>, diff2_r: std.Vec<f32>, head: u64, pre_samples: u64, in_hp_l: CytomicSvf, in_hp_r: CytomicSvf, lp_a: simd<f32, 4>, lp_b: simd<f32, 4>, lf_a: simd<f32, 4>, lf_b: simd<f32, 4>, gain_a: simd<f32, 4>, gain_b: simd<f32, 4>, pole_a: simd<f32, 4>, pole_b: simd<f32, 4>, lf_diff_a: simd<f32, 4>, lf_diff_b: simd<f32, 4>, lf_pole: simd<f32, 4>, len_a: [f32; 4], len_b: [f32; 4], er_dly_l: [u64; 12], er_dly_r: [u64; 12], er_lp_l: f32, er_lp_r: f32, t60_s: f32, damp: f32, lf_ratio: f32, lf_xover_hz: f32, lf_active: bool, size: f32, early_level: f32, lfo_a: f32, lfo_b: f32, mod_depth: f32, mod_custom: bool }
```

<div class="ref-members" id="of-audio-HouseholderFdnReverb">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-HouseholderFdnReverb-new" data-of="audio.HouseholderFdnReverb"><a class="ref-name" href="#audio-HouseholderFdnReverb-new">audio.HouseholderFdnReverb.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/space.blood#L74" target="_blank" rel="noopener" title="audio.HouseholderFdnReverb.new on GitHub">pkg/audio/dsp/fx/space.blood ↗</a></div>

```blood sig
pub fn audio.HouseholderFdnReverb.new(decay_t60_s: f32, predelay_ms: f32, damp: f32) -> HouseholderFdnReverb
```

Pre-allocates the 8x8192 FDN ring, pre-delay / early-reflection ring, and stereo diffusers.
Defaults: 240 Hz input HPF, early reflections disabled (`0.0`), 1-band LF/mid decay (`1.0`).

<div class="ref-item" id="audio-HouseholderFdnReverb-reset" data-of="audio.HouseholderFdnReverb"><a class="ref-name" href="#audio-HouseholderFdnReverb-reset">audio.HouseholderFdnReverb.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/space.blood#L234" target="_blank" rel="noopener" title="audio.HouseholderFdnReverb.reset on GitHub">pkg/audio/dsp/fx/space.blood ↗</a></div>

```blood sig
pub fn audio.HouseholderFdnReverb.reset(mut rev: HouseholderFdnReverb)
```

Clears every delay line, filter and LFO back to the state `new` builds, so a reset FDN renders
bit-identically to a fresh one.

<div class="ref-item" id="audio-HouseholderFdnReverb-set_early_level" data-of="audio.HouseholderFdnReverb"><a class="ref-name" href="#audio-HouseholderFdnReverb-set_early_level">audio.HouseholderFdnReverb.set_early_level</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/space.blood#L200" target="_blank" rel="noopener" title="audio.HouseholderFdnReverb.set_early_level on GitHub">pkg/audio/dsp/fx/space.blood ↗</a></div>

```blood sig
pub fn audio.HouseholderFdnReverb.set_early_level(mut rev: HouseholderFdnReverb, level: f32)
```

Sets the 12-tap stereo early-reflection mix level in `[0.0, 1.0]` (default `0.0`, disabled).

<div class="ref-item" id="audio-HouseholderFdnReverb-set_input_hpf_hz" data-of="audio.HouseholderFdnReverb"><a class="ref-name" href="#audio-HouseholderFdnReverb-set_input_hpf_hz">audio.HouseholderFdnReverb.set_input_hpf_hz</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/space.blood#L193" target="_blank" rel="noopener" title="audio.HouseholderFdnReverb.set_input_hpf_hz on GitHub">pkg/audio/dsp/fx/space.blood ↗</a></div>

```blood sig
pub fn audio.HouseholderFdnReverb.set_input_hpf_hz(mut rev: HouseholderFdnReverb, hz: f32)
```

Sets the stereo input high-pass cutoff in `[12.0, 2000.0]` Hz (default `240.0` Hz; non-finite
resets to `240.0`). Lowering to `60..90` Hz preserves low-string and timpani bloom.

<div class="ref-item" id="audio-HouseholderFdnReverb-set_lf_damp" data-of="audio.HouseholderFdnReverb"><a class="ref-name" href="#audio-HouseholderFdnReverb-set_lf_damp">audio.HouseholderFdnReverb.set_lf_damp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/space.blood#L212" target="_blank" rel="noopener" title="audio.HouseholderFdnReverb.set_lf_damp on GitHub">pkg/audio/dsp/fx/space.blood ↗</a></div>

```blood sig
pub fn audio.HouseholderFdnReverb.set_lf_damp(mut rev: HouseholderFdnReverb, lf_ratio: f32, crossover_hz: f32)
```

Enables a strictly passive 2-band low-shelf absorption stage per FDN line: `lf_ratio` scales
the low-band T60 in `[0.1, 2.5]` (`1.0` disables the shelf) below `crossover_hz` in
`[40.0, 2000.0]` Hz. Every line's shelf magnitude is monotonic between DC and Nyquist and
clamped at `<= 0.9995`, guaranteeing passive decay without runaway.

<div class="ref-item" id="audio-HouseholderFdnReverb-set_mod_depth" data-of="audio.HouseholderFdnReverb"><a class="ref-name" href="#audio-HouseholderFdnReverb-set_mod_depth">audio.HouseholderFdnReverb.set_mod_depth</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/space.blood#L227" target="_blank" rel="noopener" title="audio.HouseholderFdnReverb.set_mod_depth on GitHub">pkg/audio/dsp/fx/space.blood ↗</a></div>

```blood sig
pub fn audio.HouseholderFdnReverb.set_mod_depth(mut rev: HouseholderFdnReverb, depth: f32)
```

Overrides the quadrature LFO modulation depth in samples (`[0.0, 32.0]`). Preserved across
subsequent `set_params` and `set_size` calls.

<div class="ref-item" id="audio-HouseholderFdnReverb-set_params" data-of="audio.HouseholderFdnReverb"><a class="ref-name" href="#audio-HouseholderFdnReverb-set_params">audio.HouseholderFdnReverb.set_params</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/space.blood#L176" target="_blank" rel="noopener" title="audio.HouseholderFdnReverb.set_params on GitHub">pkg/audio/dsp/fx/space.blood ↗</a></div>

```blood sig
pub fn audio.HouseholderFdnReverb.set_params(mut rev: HouseholderFdnReverb, decay_t60_s: f32, predelay_ms: f32, damp: f32)
```

Updates decay time (`[0.2, 12.0] s`), pre-delay (`[0.0, 150.0] ms`), and HF damping (`[0.0, 1.0]`).

<div class="ref-item" id="audio-HouseholderFdnReverb-set_size" data-of="audio.HouseholderFdnReverb"><a class="ref-name" href="#audio-HouseholderFdnReverb-set_size">audio.HouseholderFdnReverb.set_size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/space.blood#L186" target="_blank" rel="noopener" title="audio.HouseholderFdnReverb.set_size on GitHub">pkg/audio/dsp/fx/space.blood ↗</a></div>

```blood sig
pub fn audio.HouseholderFdnReverb.set_size(mut rev: HouseholderFdnReverb, size: f32)
```

Scales all 8 FDN line lengths and early-reflection taps by `size in [0.5, 2.0]`
(`2.0` = ~124 ms longest line: a cathedral).

<div class="ref-item" id="audio-HouseholderFdnReverb-step" data-of="audio.HouseholderFdnReverb"><a class="ref-name" href="#audio-HouseholderFdnReverb-step">audio.HouseholderFdnReverb.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/space.blood#L273" target="_blank" rel="noopener" title="audio.HouseholderFdnReverb.step on GitHub">pkg/audio/dsp/fx/space.blood ↗</a></div>

```blood sig
pub fn audio.HouseholderFdnReverb.step(mut rev: HouseholderFdnReverb, send_l: f32, send_r: f32, inject_denorm: bool) -> (f32, f32)
```

Steps one stereo send sample `(send_l, send_r)` through the 8-line SIMD Householder FDN.

</div>

<div class="ref-item" id="audio-Hp4"><a class="ref-name" href="#audio-Hp4">audio.Hp4</a><a class="ref-of" href="#of-audio-Hp4">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L375" target="_blank" rel="noopener" title="audio.Hp4 on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub struct audio.Hp4 { a: CytomicSvf, b: CytomicSvf }
```

4th-order (24 dB/oct) Butterworth high-pass: two cascaded Cytomic sections (`Q` 0.541, 1.307).

<div class="ref-members" id="of-audio-Hp4">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-Hp4-flush_denorm" data-of="audio.Hp4"><a class="ref-name" href="#audio-Hp4-flush_denorm">audio.Hp4.flush_denorm</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L397" target="_blank" rel="noopener" title="audio.Hp4.flush_denorm on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.Hp4.flush_denorm(mut h: Hp4)
```

<div class="ref-item" id="audio-Hp4-new" data-of="audio.Hp4"><a class="ref-name" href="#audio-Hp4-new">audio.Hp4.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L380" target="_blank" rel="noopener" title="audio.Hp4.new on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.Hp4.new(cutoff_hz: f32) -> Hp4
```

<div class="ref-item" id="audio-Hp4-new_at_sr" data-of="audio.Hp4"><a class="ref-name" href="#audio-Hp4-new_at_sr">audio.Hp4.new_at_sr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L384" target="_blank" rel="noopener" title="audio.Hp4.new_at_sr on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.Hp4.new_at_sr(cutoff_hz: f32, sr_hz: f32) -> Hp4
```

<div class="ref-item" id="audio-Hp4-set_cutoff_at_sr" data-of="audio.Hp4"><a class="ref-name" href="#audio-Hp4-set_cutoff_at_sr">audio.Hp4.set_cutoff_at_sr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L388" target="_blank" rel="noopener" title="audio.Hp4.set_cutoff_at_sr on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.Hp4.set_cutoff_at_sr(mut h: Hp4, cutoff_hz: f32, sr_hz: f32)
```

<div class="ref-item" id="audio-Hp4-step" data-of="audio.Hp4"><a class="ref-name" href="#audio-Hp4-step">audio.Hp4.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L393" target="_blank" rel="noopener" title="audio.Hp4.step on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.Hp4.step(mut h: Hp4, x: f32) -> f32
```

</div>

<div class="ref-item" id="audio-HybridDrumRack"><a class="ref-name" href="#audio-HybridDrumRack">audio.HybridDrumRack</a><a class="ref-of" href="#of-audio-HybridDrumRack">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/drums.blood#L173" target="_blank" rel="noopener" title="audio.HybridDrumRack on GitHub">pkg/audio/dsp/synth/drums.blood ↗</a></div>

```blood sig
pub struct audio.HybridDrumRack
```

<div class="ref-members" id="of-audio-HybridDrumRack">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-HybridDrumRack-new" data-of="audio.HybridDrumRack"><a class="ref-name" href="#audio-HybridDrumRack-new">audio.HybridDrumRack.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/drums.blood#L190" target="_blank" rel="noopener" title="audio.HybridDrumRack.new on GitHub">pkg/audio/dsp/synth/drums.blood ↗</a></div>

```blood sig
pub fn audio.HybridDrumRack.new() -> HybridDrumRack
```

Pre-allocates the 16-pad configuration table, 20 hybrid voices, and 6 modal physical shells.

<div class="ref-item" id="audio-HybridDrumRack-reset" data-of="audio.HybridDrumRack"><a class="ref-name" href="#audio-HybridDrumRack-reset">audio.HybridDrumRack.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/drums.blood#L182" target="_blank" rel="noopener" title="audio.HybridDrumRack.reset on GitHub">pkg/audio/dsp/synth/drums.blood ↗</a></div>

```blood sig
pub fn audio.HybridDrumRack.reset(mut rack: HybridDrumRack)
```

Silences all active drum and modal voices and resets round-robin counters without allocating.

<div class="ref-item" id="audio-HybridDrumRack-step" data-of="audio.HybridDrumRack"><a class="ref-name" href="#audio-HybridDrumRack-step">audio.HybridDrumRack.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/drums.blood#L409" target="_blank" rel="noopener" title="audio.HybridDrumRack.step on GitHub">pkg/audio/dsp/synth/drums.blood ↗</a></div>

```blood sig
pub fn audio.HybridDrumRack.step(mut rack: HybridDrumRack, clips: [Buffer], inject_denorm: bool) -> (f32, f32, f32, f32, f32, f32)
```

Steps all active hybrid drum voices for 1 sample, returning `(dry_l, dry_r, rev_l, rev_r, dly_l, dly_r)`.

<div class="ref-item" id="audio-HybridDrumRack-trigger" data-of="audio.HybridDrumRack"><a class="ref-name" href="#audio-HybridDrumRack-trigger">audio.HybridDrumRack.trigger</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/drums.blood#L246" target="_blank" rel="noopener" title="audio.HybridDrumRack.trigger on GitHub">pkg/audio/dsp/synth/drums.blood ↗</a></div>

```blood sig
pub fn audio.HybridDrumRack.trigger(mut rack: HybridDrumRack, role: PadRole, clips: [Buffer], clip_onsets: [u64], vel: f32, pitch_semitones: f32, pan_override: Option<f32>, tight: f32, punch: f32, bright: f32, room: f32, seed: u64)
```

Triggers `role` with automatic choke-group fast-release (`2.5 ms`), onset stripping, and RR micro-variation.

</div>

<div class="ref-item" id="audio-Key"><a class="ref-name" href="#audio-Key">audio.Key</a><a class="ref-of" href="#of-audio-Key">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/harmony.blood#L25" target="_blank" rel="noopener" title="audio.Key on GitHub">pkg/audio/core/harmony.blood ↗</a></div>

```blood sig
pub struct audio.Key { root_pc: u8, scale: ScaleKind }
```

Musical key defined by pitch class `root_pc` (`0 = C, 2 = D, 5 = F, 7 = G, 9 = A, 10 = Bb`) and scale.

<div class="ref-members" id="of-audio-Key">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-Key-d_minor" data-of="audio.Key"><a class="ref-name" href="#audio-Key-d_minor">audio.Key.d_minor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/harmony.blood#L37" target="_blank" rel="noopener" title="audio.Key.d_minor on GitHub">pkg/audio/core/harmony.blood ↗</a></div>

```blood sig
pub fn audio.Key.d_minor() -> Key
```

<div class="ref-item" id="audio-Key-d_phrygian" data-of="audio.Key"><a class="ref-name" href="#audio-Key-d_phrygian">audio.Key.d_phrygian</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/harmony.blood#L38" target="_blank" rel="noopener" title="audio.Key.d_phrygian on GitHub">pkg/audio/core/harmony.blood ↗</a></div>

```blood sig
pub fn audio.Key.d_phrygian() -> Key
```

<div class="ref-item" id="audio-Key-degree_midi" data-of="audio.Key"><a class="ref-name" href="#audio-Key-degree_midi">audio.Key.degree_midi</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/harmony.blood#L107" target="_blank" rel="noopener" title="audio.Key.degree_midi on GitHub">pkg/audio/core/harmony.blood ↗</a></div>

```blood sig
pub fn audio.Key.degree_midi(key: Key, degree_1based: i32, octave: i32) -> u8
```

Resolves 1-based scale degree (`1 = root, 3 = third, 5 = fifth, 6 = sixth, 7 = seventh`) at
MIDI `octave` (`octave = 1` -> `C1 = 24`, `D1 = 26`; `octave = 2` -> `D2 = 38`; `octave = 4` -> `D4 = 62`).

<div class="ref-item" id="audio-Key-diminished" data-of="audio.Key"><a class="ref-name" href="#audio-Key-diminished">audio.Key.diminished</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/harmony.blood#L36" target="_blank" rel="noopener" title="audio.Key.diminished on GitHub">pkg/audio/core/harmony.blood ↗</a></div>

```blood sig
pub fn audio.Key.diminished(root_pc: u8) -> Key
```

<div class="ref-item" id="audio-Key-harmonic_minor" data-of="audio.Key"><a class="ref-name" href="#audio-Key-harmonic_minor">audio.Key.harmonic_minor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/harmony.blood#L35" target="_blank" rel="noopener" title="audio.Key.harmonic_minor on GitHub">pkg/audio/core/harmony.blood ↗</a></div>

```blood sig
pub fn audio.Key.harmonic_minor(root_pc: u8) -> Key
```

<div class="ref-item" id="audio-Key-locrian" data-of="audio.Key"><a class="ref-name" href="#audio-Key-locrian">audio.Key.locrian</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/harmony.blood#L34" target="_blank" rel="noopener" title="audio.Key.locrian on GitHub">pkg/audio/core/harmony.blood ↗</a></div>

```blood sig
pub fn audio.Key.locrian(root_pc: u8) -> Key
```

<div class="ref-item" id="audio-Key-major" data-of="audio.Key"><a class="ref-name" href="#audio-Key-major">audio.Key.major</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/harmony.blood#L31" target="_blank" rel="noopener" title="audio.Key.major on GitHub">pkg/audio/core/harmony.blood ↗</a></div>

```blood sig
pub fn audio.Key.major(root_pc: u8) -> Key
```

<div class="ref-item" id="audio-Key-minor" data-of="audio.Key"><a class="ref-name" href="#audio-Key-minor">audio.Key.minor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/harmony.blood#L30" target="_blank" rel="noopener" title="audio.Key.minor on GitHub">pkg/audio/core/harmony.blood ↗</a></div>

```blood sig
pub fn audio.Key.minor(root_pc: u8) -> Key
```

<div class="ref-item" id="audio-Key-pentatonic" data-of="audio.Key"><a class="ref-name" href="#audio-Key-pentatonic">audio.Key.pentatonic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/harmony.blood#L32" target="_blank" rel="noopener" title="audio.Key.pentatonic on GitHub">pkg/audio/core/harmony.blood ↗</a></div>

```blood sig
pub fn audio.Key.pentatonic(root_pc: u8) -> Key
```

<div class="ref-item" id="audio-Key-phrygian" data-of="audio.Key"><a class="ref-name" href="#audio-Key-phrygian">audio.Key.phrygian</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/harmony.blood#L33" target="_blank" rel="noopener" title="audio.Key.phrygian on GitHub">pkg/audio/core/harmony.blood ↗</a></div>

```blood sig
pub fn audio.Key.phrygian(root_pc: u8) -> Key
```

</div>

<div class="ref-item" id="audio-KitBank"><a class="ref-name" href="#audio-KitBank">audio.KitBank</a><a class="ref-of" href="#of-audio-KitBank">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/rack.blood#L91" target="_blank" rel="noopener" title="audio.KitBank on GitHub">pkg/audio/score/rack.blood ↗</a></div>

```blood sig
pub struct audio.KitBank
```

Pre-decoded kit WAV bank + pre-computed onset frame indices (`clips.len() == onsets.len()`).

<div class="ref-members" id="of-audio-KitBank">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-KitBank-empty" data-of="audio.KitBank"><a class="ref-name" href="#audio-KitBank-empty">audio.KitBank.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/rack.blood#L97" target="_blank" rel="noopener" title="audio.KitBank.empty on GitHub">pkg/audio/score/rack.blood ↗</a></div>

```blood sig
pub fn audio.KitBank.empty() -> KitBank
```

Pure DSP kit bank with zero external WAV dependencies (for hermetic unit tests).

<div class="ref-item" id="audio-KitBank-with_clips" data-of="audio.KitBank"><a class="ref-name" href="#audio-KitBank-with_clips">audio.KitBank.with_clips</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/rack.blood#L102" target="_blank" rel="noopener" title="audio.KitBank.with_clips on GitHub">pkg/audio/score/rack.blood ↗</a></div>

```blood sig
pub fn audio.KitBank.with_clips(move clips: Vec<Buffer>, move onsets: Vec<u64>) -> Option<KitBank>
```

Builds a `KitBank` from parallel `clips` and `onsets`, returning `.None` when lengths differ.

</div>

<div class="ref-item" id="audio-KWeightBiquad"><a class="ref-name" href="#audio-KWeightBiquad">audio.KWeightBiquad</a><a class="ref-of" href="#of-audio-KWeightBiquad">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/dynamics.blood#L165" target="_blank" rel="noopener" title="audio.KWeightBiquad on GitHub">pkg/audio/dsp/dynamics.blood ↗</a></div>

```blood sig
struct audio.KWeightBiquad { b0: f64, b1: f64, b2: f64, a1: f64, a2: f64, z1: f64, z2: f64 }
```

<div class="ref-members" id="of-audio-KWeightBiquad">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-KWeightBiquad-step" data-of="audio.KWeightBiquad"><a class="ref-name" href="#audio-KWeightBiquad-step">audio.KWeightBiquad.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/dynamics.blood#L177" target="_blank" rel="noopener" title="audio.KWeightBiquad.step on GitHub">pkg/audio/dsp/dynamics.blood ↗</a></div>

```blood sig
fn audio.KWeightBiquad.step(mut f: KWeightBiquad, x: f64) -> f64
```

</div>

<div class="ref-item" id="audio-KWeightHopMeter"><a class="ref-name" href="#audio-KWeightHopMeter">audio.KWeightHopMeter</a><a class="ref-of" href="#of-audio-KWeightHopMeter">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/dynamics.blood#L229" target="_blank" rel="noopener" title="audio.KWeightHopMeter on GitHub">pkg/audio/dsp/dynamics.blood ↗</a></div>

```blood sig
struct audio.KWeightHopMeter { s1_l: KWeightBiquad, s2_l: KWeightBiquad, s1_r: KWeightBiquad, s2_r: KWeightBiquad, hop_len: u64, cur_sum: f64, cur_n: u64, hop_e: std.Vec<f64> }
```

The one BS.1770-4 K-weighting chain + 100 ms hop accumulator behind every loudness read:
`measure_lufs` (whole buffer) and `master_window_lufs` (its window and its 1/16-rate estimate)
filter and hop through exactly this code, at exactly one sample rate.

<div class="ref-members" id="of-audio-KWeightHopMeter">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-KWeightHopMeter-frame" data-of="audio.KWeightHopMeter"><a class="ref-name" href="#audio-KWeightHopMeter-frame">audio.KWeightHopMeter.frame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/dynamics.blood#L258" target="_blank" rel="noopener" title="audio.KWeightHopMeter.frame on GitHub">pkg/audio/dsp/dynamics.blood ↗</a></div>

```blood sig
fn audio.KWeightHopMeter.frame(mut m: KWeightHopMeter, xl: f64, xr: f64) -> f64
```

Filters one stereo frame and returns its K-weighted energy `kl^2 + kr^2`.

<div class="ref-item" id="audio-KWeightHopMeter-new" data-of="audio.KWeightHopMeter"><a class="ref-name" href="#audio-KWeightHopMeter-new">audio.KWeightHopMeter.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/dynamics.blood#L240" target="_blank" rel="noopener" title="audio.KWeightHopMeter.new on GitHub">pkg/audio/dsp/dynamics.blood ↗</a></div>

```blood sig
fn audio.KWeightHopMeter.new(sr: u32, frames: u64) -> KWeightHopMeter
```

<div class="ref-item" id="audio-KWeightHopMeter-push" data-of="audio.KWeightHopMeter"><a class="ref-name" href="#audio-KWeightHopMeter-push">audio.KWeightHopMeter.push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/dynamics.blood#L267" target="_blank" rel="noopener" title="audio.KWeightHopMeter.push on GitHub">pkg/audio/dsp/dynamics.blood ↗</a></div>

```blood sig
fn audio.KWeightHopMeter.push(mut m: KWeightHopMeter, e: f64, frames: u64)
```

Folds `frames` frames of K-weighted energy `e` into the running 100 ms hop.

</div>

<div class="ref-item" id="audio-Ladder2x"><a class="ref-name" href="#audio-Ladder2x">audio.Ladder2x</a><a class="ref-of" href="#of-audio-Ladder2x">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L480" target="_blank" rel="noopener" title="audio.Ladder2x on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub struct audio.Ladder2x { core: LadderFilter, up: HalfbandPoly, dn: HalfbandPoly }
```

2x oversampled 4-pole nonlinear ZDF ladder wrapping `LadderFilter` inside the shared
8th-order HIIR `HalfbandPoly` upsampler and decimator from `dsp/saturate.blood`.

<div class="ref-members" id="of-audio-Ladder2x">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-Ladder2x-flush_denorm" data-of="audio.Ladder2x"><a class="ref-name" href="#audio-Ladder2x-flush_denorm">audio.Ladder2x.flush_denorm</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L520" target="_blank" rel="noopener" title="audio.Ladder2x.flush_denorm on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.Ladder2x.flush_denorm(mut f: Ladder2x)
```

<div class="ref-item" id="audio-Ladder2x-new" data-of="audio.Ladder2x"><a class="ref-name" href="#audio-Ladder2x-new">audio.Ladder2x.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L486" target="_blank" rel="noopener" title="audio.Ladder2x.new on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.Ladder2x.new(cutoff_hz: f32, resonance: f32, drive: f32) -> Ladder2x
```

<div class="ref-item" id="audio-Ladder2x-new_at_sr" data-of="audio.Ladder2x"><a class="ref-name" href="#audio-Ladder2x-new_at_sr">audio.Ladder2x.new_at_sr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L490" target="_blank" rel="noopener" title="audio.Ladder2x.new_at_sr on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.Ladder2x.new_at_sr(cutoff_hz: f32, resonance: f32, drive: f32, sr_hz: f32) -> Ladder2x
```

<div class="ref-item" id="audio-Ladder2x-set_params" data-of="audio.Ladder2x"><a class="ref-name" href="#audio-Ladder2x-set_params">audio.Ladder2x.set_params</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L496" target="_blank" rel="noopener" title="audio.Ladder2x.set_params on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.Ladder2x.set_params(mut f: Ladder2x, cutoff_hz: f32, resonance: f32, drive: f32)
```

<div class="ref-item" id="audio-Ladder2x-set_params_at_sr" data-of="audio.Ladder2x"><a class="ref-name" href="#audio-Ladder2x-set_params_at_sr">audio.Ladder2x.set_params_at_sr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L502" target="_blank" rel="noopener" title="audio.Ladder2x.set_params_at_sr on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.Ladder2x.set_params_at_sr(mut f: Ladder2x, cutoff_hz: f32, resonance: f32, drive: f32, sr_hz: f32)
```

Updates cutoff (clamped to `[12.0, 0.42 * sr_hz]`), resonance (`[0.0, 1.0]`), and drive
(`[0.5, 4.0]`) for an internal 2x core rate of `2 * sr_hz`.

<div class="ref-item" id="audio-Ladder2x-set_params_smooth" data-of="audio.Ladder2x"><a class="ref-name" href="#audio-Ladder2x-set_params_smooth">audio.Ladder2x.set_params_smooth</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L508" target="_blank" rel="noopener" title="audio.Ladder2x.set_params_smooth on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.Ladder2x.set_params_smooth(mut f: Ladder2x, cutoff_hz: f32, resonance: f32, drive: f32, frames: u32)
```

<div class="ref-item" id="audio-Ladder2x-set_params_smooth_at_sr" data-of="audio.Ladder2x"><a class="ref-name" href="#audio-Ladder2x-set_params_smooth_at_sr">audio.Ladder2x.set_params_smooth_at_sr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L513" target="_blank" rel="noopener" title="audio.Ladder2x.set_params_smooth_at_sr on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.Ladder2x.set_params_smooth_at_sr(mut f: Ladder2x, cutoff_hz: f32, resonance: f32, drive: f32, frames: u32, sr_hz: f32)
```

Glides cutoff and resonance across `frames` base-rate samples (`2 * frames` internal 2x steps).

<div class="ref-item" id="audio-Ladder2x-step" data-of="audio.Ladder2x"><a class="ref-name" href="#audio-Ladder2x-step">audio.Ladder2x.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L527" target="_blank" rel="noopener" title="audio.Ladder2x.step on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.Ladder2x.step(mut f: Ladder2x, x: f32) -> f32
```

Steps one base-rate sample through the 2x oversampled nonlinear ZDF ladder.

</div>

<div class="ref-item" id="audio-LadderFilter"><a class="ref-name" href="#audio-LadderFilter">audio.LadderFilter</a><a class="ref-of" href="#of-audio-LadderFilter">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L101" target="_blank" rel="noopener" title="audio.LadderFilter on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub struct audio.LadderFilter { s0: f32, s1: f32, s2: f32, s3: f32, g: f32, res_k: f32, drive: f32, g_step: f32, res_step: f32, g_target: f32, res_target: f32, ramp_left: u32 }
```

4-pole ZDF nonlinear transistor Ladder filter with bass-compensated resonance.

<div class="ref-members" id="of-audio-LadderFilter">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-LadderFilter-flush_denorm" data-of="audio.LadderFilter"><a class="ref-name" href="#audio-LadderFilter-flush_denorm">audio.LadderFilter.flush_denorm</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L201" target="_blank" rel="noopener" title="audio.LadderFilter.flush_denorm on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.LadderFilter.flush_denorm(mut lf: LadderFilter)
```

<div class="ref-item" id="audio-LadderFilter-new" data-of="audio.LadderFilter"><a class="ref-name" href="#audio-LadderFilter-new">audio.LadderFilter.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L116" target="_blank" rel="noopener" title="audio.LadderFilter.new on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.LadderFilter.new(cutoff_hz: f32, resonance: f32, drive: f32) -> LadderFilter
```

<div class="ref-item" id="audio-LadderFilter-new_at_sr" data-of="audio.LadderFilter"><a class="ref-name" href="#audio-LadderFilter-new_at_sr">audio.LadderFilter.new_at_sr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L122" target="_blank" rel="noopener" title="audio.LadderFilter.new_at_sr on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.LadderFilter.new_at_sr(cutoff_hz: f32, resonance: f32, drive: f32, sr_hz: f32) -> LadderFilter
```

<div class="ref-item" id="audio-LadderFilter-phase_at" data-of="audio.LadderFilter"><a class="ref-name" href="#audio-LadderFilter-phase_at">audio.LadderFilter.phase_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L317" target="_blank" rel="noopener" title="audio.LadderFilter.phase_at on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.LadderFilter.phase_at(lf: LadderFilter, hz: f32) -> f64
```

Small-signal phase (cycles) of the Ladder at `hz` with its current `g` and resonance at the
default `48 kHz` (`SR_F32`) sample rate.

<div class="ref-item" id="audio-LadderFilter-phase_at_sr" data-of="audio.LadderFilter"><a class="ref-name" href="#audio-LadderFilter-phase_at_sr">audio.LadderFilter.phase_at_sr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L301" target="_blank" rel="noopener" title="audio.LadderFilter.phase_at_sr on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.LadderFilter.phase_at_sr(lf: LadderFilter, hz: f32, sr_hz: f32) -> f64
```

Small-signal phase (cycles) of the Ladder at `hz` with its current `g` and resonance at
`sr_hz` (`hz` clamped to `[0.0, 0.5 * sr_hz]`; non-positive or non-finite `sr_hz` falls back
to `48 kHz`): `G^4 / (1 + k G^4)` of four TPT one-poles
`G(z) = g (1 + z^-1) / ((1 + g) - (1 - g) z^-1)`.

<div class="ref-item" id="audio-LadderFilter-set_params" data-of="audio.LadderFilter"><a class="ref-name" href="#audio-LadderFilter-set_params">audio.LadderFilter.set_params</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L128" target="_blank" rel="noopener" title="audio.LadderFilter.set_params on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.LadderFilter.set_params(mut lf: LadderFilter, cutoff_hz: f32, resonance: f32, drive: f32)
```

<div class="ref-item" id="audio-LadderFilter-set_params_at_sr" data-of="audio.LadderFilter"><a class="ref-name" href="#audio-LadderFilter-set_params_at_sr">audio.LadderFilter.set_params_at_sr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L187" target="_blank" rel="noopener" title="audio.LadderFilter.set_params_at_sr on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.LadderFilter.set_params_at_sr(mut lf: LadderFilter, cutoff_hz: f32, resonance: f32, drive: f32, sr_hz: f32)
```

Updates cutoff, resonance (`[0.0, 1.0]`, mapped to feedback gain `res_k in [0.0, 3.99]`), and
drive (`[0.5, 4.0]`) at `sr_hz`.

<div class="ref-item" id="audio-LadderFilter-set_params_smooth" data-of="audio.LadderFilter"><a class="ref-name" href="#audio-LadderFilter-set_params_smooth">audio.LadderFilter.set_params_smooth</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L193" target="_blank" rel="noopener" title="audio.LadderFilter.set_params_smooth on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.LadderFilter.set_params_smooth(mut lf: LadderFilter, cutoff_hz: f32, resonance: f32, drive: f32, frames: u32)
```

Glides cutoff and resonance linearly in the `g` domain across `frames` samples (one control
quantum), so a 64-frame control rate sweeps without zipper noise or resonance steps.

<div class="ref-item" id="audio-LadderFilter-set_params_smooth_at_sr" data-of="audio.LadderFilter"><a class="ref-name" href="#audio-LadderFilter-set_params_smooth_at_sr">audio.LadderFilter.set_params_smooth_at_sr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L197" target="_blank" rel="noopener" title="audio.LadderFilter.set_params_smooth_at_sr on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.LadderFilter.set_params_smooth_at_sr(mut lf: LadderFilter, cutoff_hz: f32, resonance: f32, drive: f32, frames: u32, sr_hz: f32)
```

<div class="ref-item" id="audio-LadderFilter-step" data-of="audio.LadderFilter"><a class="ref-name" href="#audio-LadderFilter-step">audio.LadderFilter.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L212" target="_blank" rel="noopener" title="audio.LadderFilter.step on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.LadderFilter.step(mut lf: LadderFilter, x: f32) -> f32
```

Steps the 4-stage transistor ladder using a pivotal nonlinear ZDF predictor followed by two
cyclic-bidiagonal Newton-Raphson iterations with `tanh7` on the differential input and all four
stages. Non-finite inputs are treated as `0.0`. The Jacobian determinant is strictly `>= 1.0`
for all `g >= 0`, `res_k >= 0`.

</div>

<div class="ref-item" id="audio-LaneHit"><a class="ref-name" href="#audio-LaneHit">audio.LaneHit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/score.blood#L182" target="_blank" rel="noopener" title="audio.LaneHit on GitHub">pkg/audio/score/score.blood ↗</a></div>

```blood sig
pub struct audio.LaneHit { g_step: u32, degree: u8, vel: f32, hold: u64 }
```

One 16th-note scale-degree onset scanned from a degree lane: its global step index, degree,
velocity, and hold length in steps (`'~'` followers, at least 1).

<div class="ref-item" id="audio-LimiterSmooth"><a class="ref-name" href="#audio-LimiterSmooth">audio.LimiterSmooth</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/dynamics.blood#L550" target="_blank" rel="noopener" title="audio.LimiterSmooth on GitHub">pkg/audio/dsp/dynamics.blood ↗</a></div>

```blood sig
struct audio.LimiterSmooth { dq_idx: [u64; 256], dq_val: [f64; 256], dq_head: u64, dq_len: u64, g_env: f64, ma1: [f64; 90], ma2: [f64; 90], ma1_sum: f64, ma2_sum: f64, ma_pos: u64, seeded: bool }
```

Shared O(1) monotonic-deque lookahead + 90 ms release + C1 dual-boxcar smoother for full & decimated passes.

<div class="ref-item" id="audio-LiveVadEndpoint"><a class="ref-name" href="#audio-LiveVadEndpoint">audio.LiveVadEndpoint</a><a class="ref-of" href="#of-audio-LiveVadEndpoint">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/vad.blood#L213" target="_blank" rel="noopener" title="audio.LiveVadEndpoint on GitHub">pkg/audio/dsp/speech/vad.blood ↗</a></div>

```blood sig
pub struct audio.LiveVadEndpoint { threshold: f32, neg_threshold: f32, frame_ms: u32, in_speech: u32, saw_speech: u32, speech_ms: u32, silence_ms: u32 }
```

Zero-allocation streaming VAD hysteresis tracker for live speech endpointing
(decides release-tail cutoff once trailing silence crosses `grace_ms`).

<div class="ref-members" id="of-audio-LiveVadEndpoint">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-LiveVadEndpoint-new" data-of="audio.LiveVadEndpoint"><a class="ref-name" href="#audio-LiveVadEndpoint-new">audio.LiveVadEndpoint.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/vad.blood#L225" target="_blank" rel="noopener" title="audio.LiveVadEndpoint.new on GitHub">pkg/audio/dsp/speech/vad.blood ↗</a></div>

```blood sig
pub fn audio.LiveVadEndpoint.new(threshold: f32, neg_threshold: f32, frame_ms: u32) -> LiveVadEndpoint
```

Creates a streaming endpoint tracker. Pass `neg_threshold < 0.0` for
`max(threshold - 0.15, 0.01)`; `frame_ms == 0` defaults to `32` ms.

<div class="ref-item" id="audio-LiveVadEndpoint-step" data-of="audio.LiveVadEndpoint"><a class="ref-name" href="#audio-LiveVadEndpoint-step">audio.LiveVadEndpoint.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/vad.blood#L247" target="_blank" rel="noopener" title="audio.LiveVadEndpoint.step on GitHub">pkg/audio/dsp/speech/vad.blood ↗</a></div>

```blood sig
pub fn audio.LiveVadEndpoint.step(mut ep: LiveVadEndpoint, prob: f32) -> u32
```

Feeds one frame probability `prob` (`[0, 1]`). Returns `1` while speech is active, `0` in
silence. Non-finite probabilities are ignored.

<div class="ref-item" id="audio-LiveVadEndpoint-tail_settled" data-of="audio.LiveVadEndpoint"><a class="ref-name" href="#audio-LiveVadEndpoint-tail_settled">audio.LiveVadEndpoint.tail_settled</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/vad.blood#L270" target="_blank" rel="noopener" title="audio.LiveVadEndpoint.tail_settled on GitHub">pkg/audio/dsp/speech/vad.blood ↗</a></div>

```blood sig
pub fn audio.LiveVadEndpoint.tail_settled(ep: LiveVadEndpoint, grace_ms: u32) -> bool
```

Returns `true` when speech has already been observed and followed by at least `grace_ms`
of trailing silence.

</div>

<div class="ref-item" id="audio-LoopSpec"><a class="ref-name" href="#audio-LoopSpec">audio.LoopSpec</a><a class="ref-of" href="#of-audio-LoopSpec">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/bounce.blood#L22" target="_blank" rel="noopener" title="audio.LoopSpec on GitHub">pkg/audio/score/bounce.blood ↗</a></div>

```blood sig
pub struct audio.LoopSpec { loop_ns: std.Option<u64>, tail_ns: u64, preroll_ns: u64, tail_fade_ns: u64, preroll_ms: f32 }
```

Seamless cyclic loop bounce specification for `Score.bounce_loop`.

- `loop_ns: std.Option<u64>`: Omit to use the full score; an explicit zero duration renders an empty loop.
- `tail_ns: u64`: Extra ring-out tail duration rendered past the loop end and wrapped additively onto the head.
- `preroll_ns: u64`: Optional lead-in rendered before the loop body (`[0 .. preroll_ns)` discarded after warming `Studio`; pair a silent automation lead-in with `tail_ns > 0`, or a full cyclic warm-up pass with `tail_ns = 0`).
- `tail_fade_ns: u64`: Smooth C1 fade over the very end of the rendered tail so cutting a long cavern never steps.
- `preroll_ms: f32`: Cyclic wrap context (`ms`) fed on each side into `master_loop` so limiter lookahead/release are warm.

<div class="ref-members" id="of-audio-LoopSpec">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-LoopSpec-bars" data-of="audio.LoopSpec"><a class="ref-name" href="#audio-LoopSpec-bars">audio.LoopSpec.bars</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/bounce.blood#L37" target="_blank" rel="noopener" title="audio.LoopSpec.bars on GitHub">pkg/audio/score/bounce.blood ↗</a></div>

```blood sig
pub fn audio.LoopSpec.bars(grid: BeatGrid, loop_bars: u32, tail_bars: u32) -> LoopSpec
```

Builds a bar-aligned `LoopSpec` for `loop_bars` of cyclic groove plus `tail_bars` of folded ring-out.

</div>

<div class="ref-item" id="audio-Lr8Split"><a class="ref-name" href="#audio-Lr8Split">audio.Lr8Split</a><a class="ref-of" href="#of-audio-Lr8Split">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L324" target="_blank" rel="noopener" title="audio.Lr8Split on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub struct audio.Lr8Split { a1: CytomicSvf, lp_b1: CytomicSvf, lp_a2: CytomicSvf, lp_b2: CytomicSvf, hp_b1: CytomicSvf, hp_a2: CytomicSvf, hp_b2: CytomicSvf }
```

One 48 dB/oct Linkwitz-Riley split (Butterworth-4 squared: sections `Q = 0.541, 1.307`, twice).
`lp + hp` is an exact allpass, so the two bands always sum flat with one shared phase.

<div class="ref-members" id="of-audio-Lr8Split">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-Lr8Split-flush_denorm" data-of="audio.Lr8Split"><a class="ref-name" href="#audio-Lr8Split-flush_denorm">audio.Lr8Split.flush_denorm</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L363" target="_blank" rel="noopener" title="audio.Lr8Split.flush_denorm on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.Lr8Split.flush_denorm(mut s: Lr8Split)
```

<div class="ref-item" id="audio-Lr8Split-new" data-of="audio.Lr8Split"><a class="ref-name" href="#audio-Lr8Split-new">audio.Lr8Split.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L334" target="_blank" rel="noopener" title="audio.Lr8Split.new on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.Lr8Split.new(fc: f32) -> Lr8Split
```

<div class="ref-item" id="audio-Lr8Split-reset_state" data-of="audio.Lr8Split"><a class="ref-name" href="#audio-Lr8Split-reset_state">audio.Lr8Split.reset_state</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L353" target="_blank" rel="noopener" title="audio.Lr8Split.reset_state on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.Lr8Split.reset_state(mut s: Lr8Split)
```

<div class="ref-item" id="audio-Lr8Split-step" data-of="audio.Lr8Split"><a class="ref-name" href="#audio-Lr8Split-step">audio.Lr8Split.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L346" target="_blank" rel="noopener" title="audio.Lr8Split.step on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.Lr8Split.step(mut s: Lr8Split, x: f32) -> (f32, f32)
```

</div>

<div class="ref-item" id="audio-LufsStats"><a class="ref-name" href="#audio-LufsStats">audio.LufsStats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/dynamics.blood#L423" target="_blank" rel="noopener" title="audio.LufsStats on GitHub">pkg/audio/dsp/dynamics.blood ↗</a></div>

```blood sig
pub struct audio.LufsStats { integrated_lufs: f32, max_momentary_lufs: f32, lra_lu: f32, true_peak_dbtp: f32, clipped_samples: u64 }
```

<div class="ref-item" id="audio-MidSideLowCut"><a class="ref-name" href="#audio-MidSideLowCut">audio.MidSideLowCut</a><a class="ref-of" href="#of-audio-MidSideLowCut">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L405" target="_blank" rel="noopener" title="audio.MidSideLowCut on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub struct audio.MidSideLowCut { mid: Hp4, side: Hp4 }
```

Mid/Side 4th-order low cut ahead of a nonlinear stereo stage: Mid high-passed at `mid_hz` and Side
at `side_hz`, so the sub stays mono while the growl lives above it.

<div class="ref-members" id="of-audio-MidSideLowCut">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-MidSideLowCut-flush_denorm" data-of="audio.MidSideLowCut"><a class="ref-name" href="#audio-MidSideLowCut-flush_denorm">audio.MidSideLowCut.flush_denorm</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L428" target="_blank" rel="noopener" title="audio.MidSideLowCut.flush_denorm on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.MidSideLowCut.flush_denorm(mut c: MidSideLowCut)
```

<div class="ref-item" id="audio-MidSideLowCut-new" data-of="audio.MidSideLowCut"><a class="ref-name" href="#audio-MidSideLowCut-new">audio.MidSideLowCut.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L410" target="_blank" rel="noopener" title="audio.MidSideLowCut.new on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.MidSideLowCut.new(mid_hz: f32, side_hz: f32) -> MidSideLowCut
```

<div class="ref-item" id="audio-MidSideLowCut-new_at_sr" data-of="audio.MidSideLowCut"><a class="ref-name" href="#audio-MidSideLowCut-new_at_sr">audio.MidSideLowCut.new_at_sr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L414" target="_blank" rel="noopener" title="audio.MidSideLowCut.new_at_sr on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.MidSideLowCut.new_at_sr(mid_hz: f32, side_hz: f32, sr_hz: f32) -> MidSideLowCut
```

<div class="ref-item" id="audio-MidSideLowCut-set_cutoffs_at_sr" data-of="audio.MidSideLowCut"><a class="ref-name" href="#audio-MidSideLowCut-set_cutoffs_at_sr">audio.MidSideLowCut.set_cutoffs_at_sr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L418" target="_blank" rel="noopener" title="audio.MidSideLowCut.set_cutoffs_at_sr on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.MidSideLowCut.set_cutoffs_at_sr(mut c: MidSideLowCut, mid_hz: f32, side_hz: f32, sr_hz: f32)
```

<div class="ref-item" id="audio-MidSideLowCut-step" data-of="audio.MidSideLowCut"><a class="ref-name" href="#audio-MidSideLowCut-step">audio.MidSideLowCut.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L424" target="_blank" rel="noopener" title="audio.MidSideLowCut.step on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.MidSideLowCut.step(mut c: MidSideLowCut, l: f32, r: f32) -> (f32, f32)
```

Splits one stereo sample into its low-cut Mid and Side bands.

</div>

<div class="ref-item" id="audio-ModalSpec"><a class="ref-name" href="#audio-ModalSpec">audio.ModalSpec</a><a class="ref-of" href="#of-audio-ModalSpec">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/specs.blood#L176" target="_blank" rel="noopener" title="audio.ModalSpec on GitHub">pkg/audio/score/specs.blood ↗</a></div>

```blood sig
pub struct audio.ModalSpec { at_ns: u64, midi: f32, vel: f32, pan: f32, material: ModalMaterial, tight: f32, bright: f32, room: f32, seed: std.Option<u64> }
```

One 16-mode physical resonator hit (`ScheduledEvent.ModalHit`): material, pitch, mallet brightness and
room send. Absent `seed` derives a stable per-event excitation seed from the groove.

- `seed: std.Option<u64>`: Absent derives a stable per-event seed from the groove.

<div class="ref-members" id="of-audio-ModalSpec">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-ModalSpec-at" data-of="audio.ModalSpec"><a class="ref-name" href="#audio-ModalSpec-at">audio.ModalSpec.at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/specs.blood#L189" target="_blank" rel="noopener" title="audio.ModalSpec.at on GitHub">pkg/audio/score/specs.blood ↗</a></div>

```blood sig
pub fn audio.ModalSpec.at(spec: ModalSpec, at_ns: u64) -> ModalSpec
```

</div>

<div class="ref-item" id="audio-ModalVoice"><a class="ref-name" href="#audio-ModalVoice">audio.ModalVoice</a><a class="ref-of" href="#of-audio-ModalVoice">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/modal.blood#L17" target="_blank" rel="noopener" title="audio.ModalVoice on GitHub">pkg/audio/dsp/synth/modal.blood ↗</a></div>

```blood sig
pub struct audio.ModalVoice
```

16 physical resonant modes stepped in 4 parallel `simd<f32, 4>` complex-phasor banks.

<div class="ref-members" id="of-audio-ModalVoice">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-ModalVoice-new" data-of="audio.ModalVoice"><a class="ref-name" href="#audio-ModalVoice-new">audio.ModalVoice.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/modal.blood#L34" target="_blank" rel="noopener" title="audio.ModalVoice.new on GitHub">pkg/audio/dsp/synth/modal.blood ↗</a></div>

```blood sig
pub fn audio.ModalVoice.new() -> ModalVoice
```

<div class="ref-item" id="audio-ModalVoice-reset" data-of="audio.ModalVoice"><a class="ref-name" href="#audio-ModalVoice-reset">audio.ModalVoice.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/modal.blood#L39" target="_blank" rel="noopener" title="audio.ModalVoice.reset on GitHub">pkg/audio/dsp/synth/modal.blood ↗</a></div>

```blood sig
pub fn audio.ModalVoice.reset(mut m: ModalVoice)
```

Silences the resonator and clears its playback counters without allocating.

<div class="ref-item" id="audio-ModalVoice-step" data-of="audio.ModalVoice"><a class="ref-name" href="#audio-ModalVoice-step">audio.ModalVoice.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/modal.blood#L172" target="_blank" rel="noopener" title="audio.ModalVoice.step on GitHub">pkg/audio/dsp/synth/modal.blood ↗</a></div>

```blood sig
pub fn audio.ModalVoice.step(mut m: ModalVoice, inject_denorm: bool) -> (f32, f32)
```

Steps all 16 modes in 4 `simd<f32, 4>` complex-phasor blocks and returns stereo `(L, R)`.

<div class="ref-item" id="audio-ModalVoice-trigger" data-of="audio.ModalVoice"><a class="ref-name" href="#audio-ModalVoice-trigger">audio.ModalVoice.trigger</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/modal.blood#L100" target="_blank" rel="noopener" title="audio.ModalVoice.trigger on GitHub">pkg/audio/dsp/synth/modal.blood ↗</a></div>

```blood sig
pub fn audio.ModalVoice.trigger(mut m: ModalVoice, mat: ModalMaterial, base_hz: f32, vel: f32, pan: f32, tight: f32, bright: f32, seed: u64)
```

Triggers the 16-mode physical resonator with deterministic mallet/clapper excitation.

</div>

<div class="ref-item" id="audio-MonoBassCrossover"><a class="ref-name" href="#audio-MonoBassCrossover">audio.MonoBassCrossover</a><a class="ref-of" href="#of-audio-MonoBassCrossover">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L439" target="_blank" rel="noopener" title="audio.MonoBassCrossover on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub struct audio.MonoBassCrossover { mid: Lr8Split, side: Lr8Split, p_mid: f32, p_side: f32 }
```

Mastering-grade mono-bass crossover: Mid (`0.5*(L+R)`) and Side (`0.5*(L-R)`) each pass through
the same 48 dB/oct Linkwitz-Riley split. Above the cutoff L/R are rebuilt untouched (the bands sum
to one allpass shared by both channels, so nothing smears); below it the Side band is dropped and
the mono low band is lifted by `sqrt(1 + P_side / P_mid)` (150 ms power followers, capped at
+3 dB), so a hard-panned or decorrelated sub keeps its energy instead of losing 6 dB per side.

<div class="ref-members" id="of-audio-MonoBassCrossover">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-MonoBassCrossover-flush_denorm" data-of="audio.MonoBassCrossover"><a class="ref-name" href="#audio-MonoBassCrossover-flush_denorm">audio.MonoBassCrossover.flush_denorm</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L460" target="_blank" rel="noopener" title="audio.MonoBassCrossover.flush_denorm on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.MonoBassCrossover.flush_denorm(mut xover: MonoBassCrossover)
```

<div class="ref-item" id="audio-MonoBassCrossover-new" data-of="audio.MonoBassCrossover"><a class="ref-name" href="#audio-MonoBassCrossover-new">audio.MonoBassCrossover.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L448" target="_blank" rel="noopener" title="audio.MonoBassCrossover.new on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.MonoBassCrossover.new(cutoff_hz: f32) -> MonoBassCrossover
```

<div class="ref-item" id="audio-MonoBassCrossover-reset_state" data-of="audio.MonoBassCrossover"><a class="ref-name" href="#audio-MonoBassCrossover-reset_state">audio.MonoBassCrossover.reset_state</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L453" target="_blank" rel="noopener" title="audio.MonoBassCrossover.reset_state on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.MonoBassCrossover.reset_state(mut xover: MonoBassCrossover)
```

<div class="ref-item" id="audio-MonoBassCrossover-step" data-of="audio.MonoBassCrossover"><a class="ref-name" href="#audio-MonoBassCrossover-step">audio.MonoBassCrossover.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L467" target="_blank" rel="noopener" title="audio.MonoBassCrossover.step on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub fn audio.MonoBassCrossover.step(mut xover: MonoBassCrossover, l: f32, r: f32) -> (f32, f32)
```

</div>

<div class="ref-item" id="audio-MonoResampler"><a class="ref-name" href="#audio-MonoResampler">audio.MonoResampler</a><a class="ref-of" href="#of-audio-MonoResampler">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/resample.blood#L195" target="_blank" rel="noopener" title="audio.MonoResampler on GitHub">pkg/audio/core/resample.blood ↗</a></div>

```blood sig
pub struct audio.MonoResampler
```

Stateful streaming mono resampler backed by a `PolyphaseResampler` Blackman-sinc filter bank.

Retains filter history and exact reduced-fraction phase across arbitrary input and output chunk
boundaries without heap allocation after `MonoResampler.new`. Non-finite input samples are
sanitized to `0.0`.

<div class="ref-members" id="of-audio-MonoResampler">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-MonoResampler-flush" data-of="audio.MonoResampler"><a class="ref-name" href="#audio-MonoResampler-flush">audio.MonoResampler.flush</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/resample.blood#L391" target="_blank" rel="noopener" title="audio.MonoResampler.flush on GitHub">pkg/audio/core/resample.blood ↗</a></div>

```blood sig
pub fn audio.MonoResampler.flush(mut r: MonoResampler, mut output: [f32]) -> u64
```

Drains remaining tail samples centered within the previously consumed input by feeding up to
`latency_samples` trailing zeros. Call repeatedly until it returns `0`; call `MonoResampler.reset`
before reusing the resampler for a new stream.

<div class="ref-item" id="audio-MonoResampler-input_rate" data-of="audio.MonoResampler"><a class="ref-name" href="#audio-MonoResampler-input_rate">audio.MonoResampler.input_rate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/resample.blood#L314" target="_blank" rel="noopener" title="audio.MonoResampler.input_rate on GitHub">pkg/audio/core/resample.blood ↗</a></div>

```blood sig
pub fn audio.MonoResampler.input_rate(r: MonoResampler) -> u32
```

Configured input sample rate in Hz.

<div class="ref-item" id="audio-MonoResampler-is_active" data-of="audio.MonoResampler"><a class="ref-name" href="#audio-MonoResampler-is_active">audio.MonoResampler.is_active</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/resample.blood#L308" target="_blank" rel="noopener" title="audio.MonoResampler.is_active on GitHub">pkg/audio/core/resample.blood ↗</a></div>

```blood sig
pub fn audio.MonoResampler.is_active(r: MonoResampler) -> bool
```

Whether both rates are non-zero (and the filter bank is valid when resampling).

<div class="ref-item" id="audio-MonoResampler-latency_samples" data-of="audio.MonoResampler"><a class="ref-name" href="#audio-MonoResampler-latency_samples">audio.MonoResampler.latency_samples</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/resample.blood#L324" target="_blank" rel="noopener" title="audio.MonoResampler.latency_samples on GitHub">pkg/audio/core/resample.blood ↗</a></div>

```blood sig
pub fn audio.MonoResampler.latency_samples(r: MonoResampler) -> u64
```

Filter lookahead latency in input samples (`0` when inactive or pass-through).

<div class="ref-item" id="audio-MonoResampler-new" data-of="audio.MonoResampler"><a class="ref-name" href="#audio-MonoResampler-new">audio.MonoResampler.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/resample.blood#L211" target="_blank" rel="noopener" title="audio.MonoResampler.new on GitHub">pkg/audio/core/resample.blood ↗</a></div>

```blood sig
pub fn audio.MonoResampler.new(input_sr: u32, output_sr: u32) -> MonoResampler
```

Builds a streaming mono resampler converting from `input_sr` to `output_sr`.
When either rate is `0`, the resampler is inactive and produces no samples. When the rates
match, it acts as a zero-latency finite-sanitizing pass-through.

<div class="ref-item" id="audio-MonoResampler-output_rate" data-of="audio.MonoResampler"><a class="ref-name" href="#audio-MonoResampler-output_rate">audio.MonoResampler.output_rate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/resample.blood#L319" target="_blank" rel="noopener" title="audio.MonoResampler.output_rate on GitHub">pkg/audio/core/resample.blood ↗</a></div>

```blood sig
pub fn audio.MonoResampler.output_rate(r: MonoResampler) -> u32
```

Configured output sample rate in Hz.

<div class="ref-item" id="audio-MonoResampler-process" data-of="audio.MonoResampler"><a class="ref-name" href="#audio-MonoResampler-process">audio.MonoResampler.process</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/resample.blood#L353" target="_blank" rel="noopener" title="audio.MonoResampler.process on GitHub">pkg/audio/core/resample.blood ↗</a></div>

```blood sig
pub fn audio.MonoResampler.process(mut r: MonoResampler, input: [f32], mut output: [f32]) -> ResampleCounts
```

Streams samples from `input` into `output`, returning how many input samples were consumed and
how many output samples were written. Stops without consuming further input once `output` is
full; when `written == output.len()`, call again with remaining (or empty) input to drain any
buffered output samples.

<div class="ref-item" id="audio-MonoResampler-reset" data-of="audio.MonoResampler"><a class="ref-name" href="#audio-MonoResampler-reset">audio.MonoResampler.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/resample.blood#L334" target="_blank" rel="noopener" title="audio.MonoResampler.reset on GitHub">pkg/audio/core/resample.blood ↗</a></div>

```blood sig
pub fn audio.MonoResampler.reset(mut r: MonoResampler)
```

Clears filter history and resets phase to the exact initial state of `MonoResampler.new`.

</div>

<div class="ref-item" id="audio-PauseSegmenter"><a class="ref-name" href="#audio-PauseSegmenter">audio.PauseSegmenter</a><a class="ref-of" href="#of-audio-PauseSegmenter">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/pause.blood#L183" target="_blank" rel="noopener" title="audio.PauseSegmenter on GitHub">pkg/audio/dsp/speech/pause.blood ↗</a></div>

```blood sig
pub struct audio.PauseSegmenter { thresholds: PauseThresholds, speech: SpeechFrames, frame: std.Vec<f32>, frame_len: u64, position: u64, piece_start: u64, silent_frames: u64, heard_speech: bool }
```

Splits continuous 16 kHz mono audio at the midpoint of natural pauses (zero heap
allocations after `new`).

<div class="ref-members" id="of-audio-PauseSegmenter">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-PauseSegmenter-default" data-of="audio.PauseSegmenter"><a class="ref-name" href="#audio-PauseSegmenter-default">audio.PauseSegmenter.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/pause.blood#L209" target="_blank" rel="noopener" title="audio.PauseSegmenter.default on GitHub">pkg/audio/dsp/speech/pause.blood ↗</a></div>

```blood sig
pub fn audio.PauseSegmenter.default() -> PauseSegmenter
```

Allocates a pause segmenter with `PauseThresholds.default`.

<div class="ref-item" id="audio-PauseSegmenter-for_dictation" data-of="audio.PauseSegmenter"><a class="ref-name" href="#audio-PauseSegmenter-for_dictation">audio.PauseSegmenter.for_dictation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/pause.blood#L214" target="_blank" rel="noopener" title="audio.PauseSegmenter.for_dictation on GitHub">pkg/audio/dsp/speech/pause.blood ↗</a></div>

```blood sig
pub fn audio.PauseSegmenter.for_dictation() -> PauseSegmenter
```

Allocates a pause segmenter with `PauseThresholds.dictation`.

<div class="ref-item" id="audio-PauseSegmenter-for_meeting" data-of="audio.PauseSegmenter"><a class="ref-name" href="#audio-PauseSegmenter-for_meeting">audio.PauseSegmenter.for_meeting</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/pause.blood#L219" target="_blank" rel="noopener" title="audio.PauseSegmenter.for_meeting on GitHub">pkg/audio/dsp/speech/pause.blood ↗</a></div>

```blood sig
pub fn audio.PauseSegmenter.for_meeting() -> PauseSegmenter
```

Allocates a pause segmenter with `PauseThresholds.meeting`.

<div class="ref-item" id="audio-PauseSegmenter-new" data-of="audio.PauseSegmenter"><a class="ref-name" href="#audio-PauseSegmenter-new">audio.PauseSegmenter.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/pause.blood#L195" target="_blank" rel="noopener" title="audio.PauseSegmenter.new on GitHub">pkg/audio/dsp/speech/pause.blood ↗</a></div>

```blood sig
pub fn audio.PauseSegmenter.new(thresholds: PauseThresholds) -> PauseSegmenter
```

Allocates a pause segmenter with the given `thresholds`.

<div class="ref-item" id="audio-PauseSegmenter-push" data-of="audio.PauseSegmenter"><a class="ref-name" href="#audio-PauseSegmenter-push">audio.PauseSegmenter.push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/pause.blood#L277" target="_blank" rel="noopener" title="audio.PauseSegmenter.push on GitHub">pkg/audio/dsp/speech/pause.blood ↗</a></div>

```blood sig
pub fn audio.PauseSegmenter.push(mut seg: PauseSegmenter, samples: [f32]) -> Option<u64>
```

Feeds contiguous 16 kHz mono samples and returns the last cut offset found, in absolute
samples from the start of the stream.

<div class="ref-item" id="audio-PauseSegmenter-push_cuts" data-of="audio.PauseSegmenter"><a class="ref-name" href="#audio-PauseSegmenter-push_cuts">audio.PauseSegmenter.push_cuts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/pause.blood#L261" target="_blank" rel="noopener" title="audio.PauseSegmenter.push_cuts on GitHub">pkg/audio/dsp/speech/pause.blood ↗</a></div>

```blood sig
pub fn audio.PauseSegmenter.push_cuts(mut seg: PauseSegmenter, samples: [f32], mut out_cuts: [u64]) -> u64
```

Feeds contiguous 16 kHz mono samples and writes every cut offset found (absolute samples
from stream start) into `out_cuts`. Stops before consuming another sample when `out_cuts`
fills; resume at the change in `position + frame_len` since the start of the call.

<div class="ref-item" id="audio-PauseSegmenter-set_piece_start" data-of="audio.PauseSegmenter"><a class="ref-name" href="#audio-PauseSegmenter-set_piece_start">audio.PauseSegmenter.set_piece_start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/pause.blood#L225" target="_blank" rel="noopener" title="audio.PauseSegmenter.set_piece_start on GitHub">pkg/audio/dsp/speech/pause.blood ↗</a></div>

```blood sig
pub fn audio.PauseSegmenter.set_piece_start(mut seg: PauseSegmenter, piece_start: u64)
```

Advances or resets `piece_start` (clamped to `seg.position`) and clears pending pause
state for the new piece.

</div>

<div class="ref-item" id="audio-PauseThresholds"><a class="ref-name" href="#audio-PauseThresholds">audio.PauseThresholds</a><a class="ref-of" href="#of-audio-PauseThresholds">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/pause.blood#L27" target="_blank" rel="noopener" title="audio.PauseThresholds on GitHub">pkg/audio/dsp/speech/pause.blood ↗</a></div>

```blood sig
pub struct audio.PauseThresholds { minimum_piece_ms: u32, pause_ms: u32, long_piece_ms: u32, long_piece_pause_ms: u32 }
```

Chunking thresholds for `PauseSegmenter` (all durations in milliseconds).

<div class="ref-members" id="of-audio-PauseThresholds">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-PauseThresholds-default" data-of="audio.PauseThresholds"><a class="ref-name" href="#audio-PauseThresholds-default">audio.PauseThresholds.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/pause.blood#L35" target="_blank" rel="noopener" title="audio.PauseThresholds.default on GitHub">pkg/audio/dsp/speech/pause.blood ↗</a></div>

```blood sig
pub fn audio.PauseThresholds.default() -> PauseThresholds
```

Balanced default profile: cuts at `>= 600 ms` after `3 s`, `>= 300 ms` after `8 s`.

<div class="ref-item" id="audio-PauseThresholds-dictation" data-of="audio.PauseThresholds"><a class="ref-name" href="#audio-PauseThresholds-dictation">audio.PauseThresholds.dictation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/pause.blood#L46" target="_blank" rel="noopener" title="audio.PauseThresholds.dictation on GitHub">pkg/audio/dsp/speech/pause.blood ↗</a></div>

```blood sig
pub fn audio.PauseThresholds.dictation() -> PauseThresholds
```

Long-dictation profile: keeps `< 12 s` clips whole, cuts at `>= 650 ms` pause (or
`>= 480 ms` once `>= 18 s`).

<div class="ref-item" id="audio-PauseThresholds-meeting" data-of="audio.PauseThresholds"><a class="ref-name" href="#audio-PauseThresholds-meeting">audio.PauseThresholds.meeting</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/pause.blood#L56" target="_blank" rel="noopener" title="audio.PauseThresholds.meeting on GitHub">pkg/audio/dsp/speech/pause.blood ↗</a></div>

```blood sig
pub fn audio.PauseThresholds.meeting() -> PauseThresholds
```

Meeting profile: cuts at `>= 600 ms` after `3 s`, `>= 480 ms` after `8 s`.

</div>

<div class="ref-item" id="audio-PingPongDelay"><a class="ref-name" href="#audio-PingPongDelay">audio.PingPongDelay</a><a class="ref-of" href="#of-audio-PingPongDelay">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/space.blood#L389" target="_blank" rel="noopener" title="audio.PingPongDelay on GitHub">pkg/audio/dsp/fx/space.blood ↗</a></div>

```blood sig
pub struct audio.PingPongDelay { buf_l: std.Vec<f32>, buf_r: std.Vec<f32>, head: u64, delay_samples: u64, feedback: f32, bp_l: CytomicSvf, bp_r: CytomicSvf }
```

Tempo-synced stereo ping-pong tape delay with bandpass feedback filtering & `tanh7` tape warmth.

<div class="ref-members" id="of-audio-PingPongDelay">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-PingPongDelay-new" data-of="audio.PingPongDelay"><a class="ref-name" href="#audio-PingPongDelay-new">audio.PingPongDelay.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/space.blood#L399" target="_blank" rel="noopener" title="audio.PingPongDelay.new on GitHub">pkg/audio/dsp/fx/space.blood ↗</a></div>

```blood sig
pub fn audio.PingPongDelay.new(delay_ms: f32, feedback: f32) -> PingPongDelay
```

<div class="ref-item" id="audio-PingPongDelay-reset" data-of="audio.PingPongDelay"><a class="ref-name" href="#audio-PingPongDelay-reset">audio.PingPongDelay.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/space.blood#L419" target="_blank" rel="noopener" title="audio.PingPongDelay.reset on GitHub">pkg/audio/dsp/fx/space.blood ↗</a></div>

```blood sig
pub fn audio.PingPongDelay.reset(mut d: PingPongDelay)
```

<div class="ref-item" id="audio-PingPongDelay-set_params" data-of="audio.PingPongDelay"><a class="ref-name" href="#audio-PingPongDelay-set_params">audio.PingPongDelay.set_params</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/space.blood#L413" target="_blank" rel="noopener" title="audio.PingPongDelay.set_params on GitHub">pkg/audio/dsp/fx/space.blood ↗</a></div>

```blood sig
pub fn audio.PingPongDelay.set_params(mut d: PingPongDelay, delay_ms: f32, feedback: f32)
```

<div class="ref-item" id="audio-PingPongDelay-step" data-of="audio.PingPongDelay"><a class="ref-name" href="#audio-PingPongDelay-step">audio.PingPongDelay.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/space.blood#L431" target="_blank" rel="noopener" title="audio.PingPongDelay.step on GitHub">pkg/audio/dsp/fx/space.blood ↗</a></div>

```blood sig
pub fn audio.PingPongDelay.step(mut d: PingPongDelay, send_l: f32, send_r: f32) -> (f32, f32)
```

</div>

<div class="ref-item" id="audio-PinkNoise"><a class="ref-name" href="#audio-PinkNoise">audio.PinkNoise</a><a class="ref-of" href="#of-audio-PinkNoise">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_presets.blood#L497" target="_blank" rel="noopener" title="audio.PinkNoise on GitHub">pkg/audio/dsp/synth/analog_presets.blood ↗</a></div>

```blood sig
struct audio.PinkNoise { b0: f32, b1: f32, b2: f32 }
```

3-pole Paul Kellet economy pink-noise filter (`12` bytes, `@derive(Copy)`).

<div class="ref-members" id="of-audio-PinkNoise">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-PinkNoise-step" data-of="audio.PinkNoise"><a class="ref-name" href="#audio-PinkNoise-step">audio.PinkNoise.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_presets.blood#L504" target="_blank" rel="noopener" title="audio.PinkNoise.step on GitHub">pkg/audio/dsp/synth/analog_presets.blood ↗</a></div>

```blood sig
fn audio.PinkNoise.step(mut pn: PinkNoise, white: f32) -> f32
```

</div>

<div class="ref-item" id="audio-PitchReading"><a class="ref-name" href="#audio-PitchReading">audio.PitchReading</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/vocoder.blood#L15" target="_blank" rel="noopener" title="audio.PitchReading on GitHub">pkg/audio/dsp/speech/vocoder.blood ↗</a></div>

```blood sig
pub struct audio.PitchReading { hz: f32, clarity: f32 }
```

One YIN reading: the fundamental in Hz and its clarity `1 - d'(tau)` in `[0, 1]` (1 = exactly periodic).

<div class="ref-item" id="audio-PluckSpec"><a class="ref-name" href="#audio-PluckSpec">audio.PluckSpec</a><a class="ref-of" href="#of-audio-PluckSpec">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/specs.blood#L223" target="_blank" rel="noopener" title="audio.PluckSpec on GitHub">pkg/audio/score/specs.blood ↗</a></div>

```blood sig
pub struct audio.PluckSpec { at_ns: u64, midi: f32, vel: f32, pan: f32, damping: f32, bright: f32, pick_pos: f32, room: f32, seed: std.Option<u64> }
```

One Karplus-Strong physical plucked-string note (`ScheduledEvent.StringPluck`): fractional allpass tuning
(`< 1 cent`), dispersionless damping, pick-position comb notch (`0.05..0.50`), and plectrum brightness.

- `seed: std.Option<u64>`: Absent derives a stable per-event seed from the groove.

<div class="ref-members" id="of-audio-PluckSpec">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-PluckSpec-at" data-of="audio.PluckSpec"><a class="ref-name" href="#audio-PluckSpec-at">audio.PluckSpec.at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/specs.blood#L236" target="_blank" rel="noopener" title="audio.PluckSpec.at on GitHub">pkg/audio/score/specs.blood ↗</a></div>

```blood sig
pub fn audio.PluckSpec.at(spec: PluckSpec, at_ns: u64) -> PluckSpec
```

<div class="ref-item" id="audio-PluckSpec-harpsichord" data-of="audio.PluckSpec"><a class="ref-name" href="#audio-PluckSpec-harpsichord">audio.PluckSpec.harpsichord</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/specs.blood#L239" target="_blank" rel="noopener" title="audio.PluckSpec.harpsichord on GitHub">pkg/audio/score/specs.blood ↗</a></div>

```blood sig
pub fn audio.PluckSpec.harpsichord(at_ns: u64, midi: f32, vel: f32) -> PluckSpec
```

Bright ponticello quill pluck (`pick_pos = 0.13`, open ring, sparkling upper partials).

<div class="ref-item" id="audio-PluckSpec-nylon_guitar" data-of="audio.PluckSpec"><a class="ref-name" href="#audio-PluckSpec-nylon_guitar">audio.PluckSpec.nylon_guitar</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/specs.blood#L244" target="_blank" rel="noopener" title="audio.PluckSpec.nylon_guitar on GitHub">pkg/audio/score/specs.blood ↗</a></div>

```blood sig
pub fn audio.PluckSpec.nylon_guitar(at_ns: u64, midi: f32, vel: f32) -> PluckSpec
```

Warm balanced classical nylon finger pluck (`pick_pos = 0.28`).

<div class="ref-item" id="audio-PluckSpec-upright_bass" data-of="audio.PluckSpec"><a class="ref-name" href="#audio-PluckSpec-upright_bass">audio.PluckSpec.upright_bass</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/specs.blood#L249" target="_blank" rel="noopener" title="audio.PluckSpec.upright_bass on GitHub">pkg/audio/score/specs.blood ↗</a></div>

```blood sig
pub fn audio.PluckSpec.upright_bass(at_ns: u64, midi: f32, vel: f32) -> PluckSpec
```

Woody sul-tasto acoustic upright bass pizzicato (`pick_pos = 0.45`, fleshy thumb excitation).

</div>

<div class="ref-item" id="audio-PluckVoice"><a class="ref-name" href="#audio-PluckVoice">audio.PluckVoice</a><a class="ref-of" href="#of-audio-PluckVoice">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/pluck.blood#L13" target="_blank" rel="noopener" title="audio.PluckVoice on GitHub">pkg/audio/dsp/synth/pluck.blood ↗</a></div>

```blood sig
pub struct audio.PluckVoice
```

<div class="ref-members" id="of-audio-PluckVoice">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-PluckVoice-new" data-of="audio.PluckVoice"><a class="ref-name" href="#audio-PluckVoice-new">audio.PluckVoice.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/pluck.blood#L38" target="_blank" rel="noopener" title="audio.PluckVoice.new on GitHub">pkg/audio/dsp/synth/pluck.blood ↗</a></div>

```blood sig
pub fn audio.PluckVoice.new() -> PluckVoice
```

<div class="ref-item" id="audio-PluckVoice-reset" data-of="audio.PluckVoice"><a class="ref-name" href="#audio-PluckVoice-reset">audio.PluckVoice.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/pluck.blood#L77" target="_blank" rel="noopener" title="audio.PluckVoice.reset on GitHub">pkg/audio/dsp/synth/pluck.blood ↗</a></div>

```blood sig
pub fn audio.PluckVoice.reset(mut p: PluckVoice)
```

<div class="ref-item" id="audio-PluckVoice-step" data-of="audio.PluckVoice"><a class="ref-name" href="#audio-PluckVoice-step">audio.PluckVoice.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/pluck.blood#L189" target="_blank" rel="noopener" title="audio.PluckVoice.step on GitHub">pkg/audio/dsp/synth/pluck.blood ↗</a></div>

```blood sig
pub fn audio.PluckVoice.step(mut p: PluckVoice) -> (f32, f32)
```

Steps one stereo sample `(l, r)` from the physical Karplus-Strong string (zero-allocation).

<div class="ref-item" id="audio-PluckVoice-trigger" data-of="audio.PluckVoice"><a class="ref-name" href="#audio-PluckVoice-trigger">audio.PluckVoice.trigger</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/pluck.blood#L89" target="_blank" rel="noopener" title="audio.PluckVoice.trigger on GitHub">pkg/audio/dsp/synth/pluck.blood ↗</a></div>

```blood sig
pub fn audio.PluckVoice.trigger(mut p: PluckVoice, freq_hz: f32, vel: f32, pan: f32, damping: f32, pick_pos: f32, bright: f32, room: f32, seed: u64)
```

Triggers a Karplus-Strong plucked string at `freq_hz` (`26..3200 Hz`) with `damping` (`0` = open long
sustain, `1` = tight palm mute), `pick_pos` (`0.05..0.50` bridge-to-middle comb notch), and `bright`.

</div>

<div class="ref-item" id="audio-PolyBlepOsc"><a class="ref-name" href="#audio-PolyBlepOsc">audio.PolyBlepOsc</a><a class="ref-of" href="#of-audio-PolyBlepOsc">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/osc.blood#L50" target="_blank" rel="noopener" title="audio.PolyBlepOsc on GitHub">pkg/audio/dsp/osc.blood ↗</a></div>

```blood sig
pub struct audio.PolyBlepOsc { phase: f32, tri_state: f32 }
```

Single band-limited oscillator state.

<div class="ref-members" id="of-audio-PolyBlepOsc">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-PolyBlepOsc-new" data-of="audio.PolyBlepOsc"><a class="ref-name" href="#audio-PolyBlepOsc-new">audio.PolyBlepOsc.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/osc.blood#L55" target="_blank" rel="noopener" title="audio.PolyBlepOsc.new on GitHub">pkg/audio/dsp/osc.blood ↗</a></div>

```blood sig
pub fn audio.PolyBlepOsc.new(init_phase: f32) -> PolyBlepOsc
```

<div class="ref-item" id="audio-PolyBlepOsc-step" data-of="audio.PolyBlepOsc"><a class="ref-name" href="#audio-PolyBlepOsc-step">audio.PolyBlepOsc.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/osc.blood#L88" target="_blank" rel="noopener" title="audio.PolyBlepOsc.step on GitHub">pkg/audio/dsp/osc.blood ↗</a></div>

```blood sig
pub fn audio.PolyBlepOsc.step(mut osc: PolyBlepOsc, shape: OscShape, freq_hz: f32, pw: f32) -> f32
```

</div>

<div class="ref-item" id="audio-PolyphaseResampler"><a class="ref-name" href="#audio-PolyphaseResampler">audio.PolyphaseResampler</a><a class="ref-of" href="#of-audio-PolyphaseResampler">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/resample.blood#L82" target="_blank" rel="noopener" title="audio.PolyphaseResampler on GitHub">pkg/audio/core/resample.blood ↗</a></div>

```blood sig
pub struct audio.PolyphaseResampler { radius: u64, phases: u64, input_sr: u32, output_sr: u32, weights: std.Vec<f32> }
```

Bounded polyphase Blackman-windowed sinc FIR filter bank for fixed-ratio stereo resampling.

Reuses exact fractional phases for rational rate ratios up to 256 phases and linearly
interpolates adjacent phases when the exact period is larger.

<div class="ref-members" id="of-audio-PolyphaseResampler">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-PolyphaseResampler-new" data-of="audio.PolyphaseResampler"><a class="ref-name" href="#audio-PolyphaseResampler-new">audio.PolyphaseResampler.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/resample.blood#L92" target="_blank" rel="noopener" title="audio.PolyphaseResampler.new on GitHub">pkg/audio/core/resample.blood ↗</a></div>

```blood sig
pub fn audio.PolyphaseResampler.new(input_sr: u32, output_sr: u32) -> PolyphaseResampler
```

Builds a polyphase Blackman-sinc filter bank converting from `input_sr` to `output_sr`.
Returns an empty pass-through/inactive bank when either rate is `0` or the rates match.

<div class="ref-item" id="audio-PolyphaseResampler-sample_stereo" data-of="audio.PolyphaseResampler"><a class="ref-name" href="#audio-PolyphaseResampler-sample_stereo">audio.PolyphaseResampler.sample_stereo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/resample.blood#L124" target="_blank" rel="noopener" title="audio.PolyphaseResampler.sample_stereo on GitHub">pkg/audio/core/resample.blood ↗</a></div>

```blood sig
pub fn audio.PolyphaseResampler.sample_stereo(f: PolyphaseResampler, data: [f32], first: u64, end: u64, out_idx: u64) -> (f32, f32)
```

Evaluates output stereo frame `out_idx` from the isolated source frame range `[first, end)`
of interleaved stereo `data`. Clamps taps to `[first, min(end, data.len() / 2) - 1]` so samples
outside the slice cannot ring in, and treats non-finite source samples as silence.

</div>

<div class="ref-item" id="audio-QaReport"><a class="ref-name" href="#audio-QaReport">audio.QaReport</a><a class="ref-of" href="#of-audio-QaReport">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/verify/qa.blood#L16" target="_blank" rel="noopener" title="audio.QaReport on GitHub">pkg/audio/verify/qa.blood ↗</a></div>

```blood sig
pub struct audio.QaReport { sample_rate: u32, frames: u64, duration_ms: u64, integrated_lufs: f32, max_momentary_lufs: f32, true_peak_dbtp: f32, lra_lu: f32, rms_dbfs: f32, peak_dbfs: f32, crest_factor_db: f32, sub_db: f32, low_db: f32, mid_db: f32, high_db: f32, sub_side_db: f32, stereo_correlation: f32, dc_offset: f32, click_count: u64, max_step: f32, seam_delta: f32, seam_ok: bool, clipped_samples: u64, passed: bool }
```

<div class="ref-members" id="of-audio-QaReport">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-QaReport-to_json" data-of="audio.QaReport"><a class="ref-name" href="#audio-QaReport-to_json">audio.QaReport.to_json</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/verify/qa.blood#L341" target="_blank" rel="noopener" title="audio.QaReport.to_json on GitHub">pkg/audio/verify/qa.blood ↗</a></div>

```blood sig
pub fn audio.QaReport.to_json(rep: QaReport) -> str
```

Formats `rep` as pretty JSON with fixed-decimal numbers, using `null` for non-finite measurements.

<div class="ref-item" id="audio-QaReport-to_table" data-of="audio.QaReport"><a class="ref-name" href="#audio-QaReport-to_table">audio.QaReport.to_table</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/verify/qa.blood#L373" target="_blank" rel="noopener" title="audio.QaReport.to_table on GitHub">pkg/audio/verify/qa.blood ↗</a></div>

```blood sig
pub fn audio.QaReport.to_table(rep: QaReport) -> str
```

Formats `rep` as a crisp human-readable studio QA summary table.

</div>

<div class="ref-item" id="audio-Rack"><a class="ref-name" href="#audio-Rack">audio.Rack</a><a class="ref-of" href="#of-audio-Rack">12 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/rack.blood#L7" target="_blank" rel="noopener" title="audio.Rack on GitHub">pkg/audio/score/rack.blood ↗</a></div>

```blood sig
pub struct audio.Rack
```

Curated studio rack preset with 6 musical macro controls (`0.0..=1.0`).

<div class="ref-members" id="of-audio-Rack">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-Rack-braun_kit" data-of="audio.Rack"><a class="ref-name" href="#audio-Rack-braun_kit">audio.Rack.braun_kit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/rack.blood#L18" target="_blank" rel="noopener" title="audio.Rack.braun_kit on GitHub">pkg/audio/score/rack.blood ↗</a></div>

```blood sig
pub fn audio.Rack.braun_kit() -> Rack
```

Tight minimal Teenage-Engineering / Braun electronic drum kit (hybrid acoustic transient + analog/modal shell).

<div class="ref-item" id="audio-Rack-bright" data-of="audio.Rack"><a class="ref-name" href="#audio-Rack-bright">audio.Rack.bright</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/rack.blood#L87" target="_blank" rel="noopener" title="audio.Rack.bright on GitHub">pkg/audio/score/rack.blood ↗</a></div>

```blood sig
pub fn audio.Rack.bright(r: Rack, v: f32) -> Rack
```

<div class="ref-item" id="audio-Rack-glass_fm_pluck" data-of="audio.Rack"><a class="ref-name" href="#audio-Rack-glass_fm_pluck">audio.Rack.glass_fm_pluck</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/rack.blood#L44" target="_blank" rel="noopener" title="audio.Rack.glass_fm_pluck on GitHub">pkg/audio/score/rack.blood ↗</a></div>

```blood sig
pub fn audio.Rack.glass_fm_pluck() -> Rack
```

Subtle, crisp 4-op Operator-style glassy arpeggio & chord stab with 8-line Householder FDN space.

<div class="ref-item" id="audio-Rack-grit" data-of="audio.Rack"><a class="ref-name" href="#audio-Rack-grit">audio.Rack.grit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/rack.blood#L84" target="_blank" rel="noopener" title="audio.Rack.grit on GitHub">pkg/audio/score/rack.blood ↗</a></div>

```blood sig
pub fn audio.Rack.grit(r: Rack, v: f32) -> Rack
```

<div class="ref-item" id="audio-Rack-hardware_foley" data-of="audio.Rack"><a class="ref-name" href="#audio-Rack-hardware_foley">audio.Rack.hardware_foley</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/rack.blood#L57" target="_blank" rel="noopener" title="audio.Rack.hardware_foley on GitHub">pkg/audio/score/rack.blood ↗</a></div>

```blood sig
pub fn audio.Rack.hardware_foley() -> Rack
```

Sampled ElevenLabs & mechanical foley transients layered with subtle 16-mode modal body + room send.

<div class="ref-item" id="audio-Rack-punch" data-of="audio.Rack"><a class="ref-name" href="#audio-Rack-punch">audio.Rack.punch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/rack.blood#L86" target="_blank" rel="noopener" title="audio.Rack.punch on GitHub">pkg/audio/score/rack.blood ↗</a></div>

```blood sig
pub fn audio.Rack.punch(r: Rack, v: f32) -> Rack
```

<div class="ref-item" id="audio-Rack-room" data-of="audio.Rack"><a class="ref-name" href="#audio-Rack-room">audio.Rack.room</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/rack.blood#L85" target="_blank" rel="noopener" title="audio.Rack.room on GitHub">pkg/audio/score/rack.blood ↗</a></div>

```blood sig
pub fn audio.Rack.room(r: Rack, v: f32) -> Rack
```

<div class="ref-item" id="audio-Rack-tension_riser" data-of="audio.Rack"><a class="ref-name" href="#audio-Rack-tension_riser">audio.Rack.tension_riser</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/rack.blood#L70" target="_blank" rel="noopener" title="audio.Rack.tension_riser on GitHub">pkg/audio/score/rack.blood ↗</a></div>

```blood sig
pub fn audio.Rack.tension_riser() -> Rack
```

Filtered stereo noise + pitched shimmer riser synced to exact bar transitions.

<div class="ref-item" id="audio-Rack-tight" data-of="audio.Rack"><a class="ref-name" href="#audio-Rack-tight">audio.Rack.tight</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/rack.blood#L82" target="_blank" rel="noopener" title="audio.Rack.tight on GitHub">pkg/audio/score/rack.blood ↗</a></div>

```blood sig
pub fn audio.Rack.tight(r: Rack, v: f32) -> Rack
```

<div class="ref-item" id="audio-Rack-warm" data-of="audio.Rack"><a class="ref-name" href="#audio-Rack-warm">audio.Rack.warm</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/rack.blood#L83" target="_blank" rel="noopener" title="audio.Rack.warm on GitHub">pkg/audio/score/rack.blood ↗</a></div>

```blood sig
pub fn audio.Rack.warm(r: Rack, v: f32) -> Rack
```

<div class="ref-item" id="audio-Rack-warm_analog_sub" data-of="audio.Rack"><a class="ref-name" href="#audio-Rack-warm_analog_sub">audio.Rack.warm_analog_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/rack.blood#L31" target="_blank" rel="noopener" title="audio.Rack.warm_analog_sub on GitHub">pkg/audio/score/rack.blood ↗</a></div>

```blood sig
pub fn audio.Rack.warm_analog_sub() -> Rack
```

Mono `< 120 Hz` + 2x tape-saturated warm analog sub bass with 2nd/3rd harmonics for laptop translation.

<div class="ref-item" id="audio-Rack-with_algo" data-of="audio.Rack"><a class="ref-name" href="#audio-Rack-with_algo">audio.Rack.with_algo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/rack.blood#L88" target="_blank" rel="noopener" title="audio.Rack.with_algo on GitHub">pkg/audio/score/rack.blood ↗</a></div>

```blood sig
pub fn audio.Rack.with_algo(r: Rack, algo: FmAlgo) -> Rack
```

</div>

<div class="ref-item" id="audio-ReeseBass"><a class="ref-name" href="#audio-ReeseBass">audio.ReeseBass</a><a class="ref-of" href="#of-audio-ReeseBass">11 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/reese.blood#L33" target="_blank" rel="noopener" title="audio.ReeseBass on GitHub">pkg/audio/dsp/synth/reese.blood ↗</a></div>

```blood sig
pub struct audio.ReeseBass { cur_oct: f32, target_oct: f32, glide_c: f32, bend_st: f32, sub_phase: f32, saw_ph: simd<f32, 4>, ratios: simd<f32, 4>, amp_env: f32, gate: bool, rem_frames: u64, att_c: f32, release_ms: f32, rel_c: f32, vel: f32, punch_env: f32, punch_c: f32, dive_oct: f32, glide_ms: f32, attack_ms: f32, sample_rate: f32, tone: ReeseTone, ms_cut: MidSideLowCut, lad_l: LadderFilter, lad_r: LadderFilter, sat: TapeSaturator }
```

<div class="ref-members" id="of-audio-ReeseBass">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-ReeseBass-current_hz" data-of="audio.ReeseBass"><a class="ref-name" href="#audio-ReeseBass-current_hz">audio.ReeseBass.current_hz</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/reese.blood#L202" target="_blank" rel="noopener" title="audio.ReeseBass.current_hz on GitHub">pkg/audio/dsp/synth/reese.blood ↗</a></div>

```blood sig
pub fn audio.ReeseBass.current_hz(r: ReeseBass) -> f32
```

Current pitch in Hz including glide, automation bend, and dive.

<div class="ref-item" id="audio-ReeseBass-is_active" data-of="audio.ReeseBass"><a class="ref-name" href="#audio-ReeseBass-is_active">audio.ReeseBass.is_active</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/reese.blood#L151" target="_blank" rel="noopener" title="audio.ReeseBass.is_active on GitHub">pkg/audio/dsp/synth/reese.blood ↗</a></div>

```blood sig
pub fn audio.ReeseBass.is_active(r: ReeseBass) -> bool
```

Whether the voice is gated or still sounding above the `-100 dB` release floor.

<div class="ref-item" id="audio-ReeseBass-new" data-of="audio.ReeseBass"><a class="ref-name" href="#audio-ReeseBass-new">audio.ReeseBass.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/reese.blood#L61" target="_blank" rel="noopener" title="audio.ReeseBass.new on GitHub">pkg/audio/dsp/synth/reese.blood ↗</a></div>

```blood sig
pub fn audio.ReeseBass.new() -> ReeseBass
```

<div class="ref-item" id="audio-ReeseBass-new_with_rate" data-of="audio.ReeseBass"><a class="ref-name" href="#audio-ReeseBass-new_with_rate">audio.ReeseBass.new_with_rate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/reese.blood#L67" target="_blank" rel="noopener" title="audio.ReeseBass.new_with_rate on GitHub">pkg/audio/dsp/synth/reese.blood ↗</a></div>

```blood sig
pub fn audio.ReeseBass.new_with_rate(sr_hz: f32) -> ReeseBass
```

Creates a `ReeseBass` configured for `sr_hz` Hz (non-positive or non-finite rates fall back to
`SR_F32`; positive rates are clamped to `[8000.0, 768000.0]`).

<div class="ref-item" id="audio-ReeseBass-release" data-of="audio.ReeseBass"><a class="ref-name" href="#audio-ReeseBass-release">audio.ReeseBass.release</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/reese.blood#L145" target="_blank" rel="noopener" title="audio.ReeseBass.release on GitHub">pkg/audio/dsp/synth/reese.blood ↗</a></div>

```blood sig
pub fn audio.ReeseBass.release(mut r: ReeseBass)
```

Closes the gate immediately so the note decays smoothly through `release_ms` to silence.
Safe to call when already idle or releasing.

<div class="ref-item" id="audio-ReeseBass-set_release" data-of="audio.ReeseBass"><a class="ref-name" href="#audio-ReeseBass-set_release">audio.ReeseBass.set_release</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/reese.blood#L138" target="_blank" rel="noopener" title="audio.ReeseBass.set_release on GitHub">pkg/audio/dsp/synth/reese.blood ↗</a></div>

```blood sig
pub fn audio.ReeseBass.set_release(mut r: ReeseBass, ms: f32)
```

<div class="ref-item" id="audio-ReeseBass-set_sample_rate" data-of="audio.ReeseBass"><a class="ref-name" href="#audio-ReeseBass-set_sample_rate">audio.ReeseBass.set_sample_rate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/reese.blood#L91" target="_blank" rel="noopener" title="audio.ReeseBass.set_sample_rate on GitHub">pkg/audio/dsp/synth/reese.blood ↗</a></div>

```blood sig
pub fn audio.ReeseBass.set_sample_rate(mut r: ReeseBass, sr_hz: f32)
```

Sets the voice's sample rate in Hz (default `SR_F32`). Non-positive or non-finite values fall
back to `SR_F32`; positive values are clamped to `[8000.0, 768000.0]`. Updates envelope and
filter coefficients without clearing filter state.

<div class="ref-item" id="audio-ReeseBass-set_tone" data-of="audio.ReeseBass"><a class="ref-name" href="#audio-ReeseBass-set_tone">audio.ReeseBass.set_tone</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/reese.blood#L107" target="_blank" rel="noopener" title="audio.ReeseBass.set_tone on GitHub">pkg/audio/dsp/synth/reese.blood ↗</a></div>

```blood sig
pub fn audio.ReeseBass.set_tone(mut r: ReeseBass, tone: ReeseTone)
```

Applies `tone`, recomputing the 4 per-saw frequency ratios once (never per sample).

<div class="ref-item" id="audio-ReeseBass-step" data-of="audio.ReeseBass"><a class="ref-name" href="#audio-ReeseBass-step">audio.ReeseBass.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/reese.blood#L207" target="_blank" rel="noopener" title="audio.ReeseBass.step on GitHub">pkg/audio/dsp/synth/reese.blood ↗</a></div>

```blood sig
pub fn audio.ReeseBass.step(mut r: ReeseBass) -> (f32, f32)
```

Steps one stereo sample `(L, R)`; the sub is identical in both channels (mono by construction).

<div class="ref-item" id="audio-ReeseBass-trigger" data-of="audio.ReeseBass"><a class="ref-name" href="#audio-ReeseBass-trigger">audio.ReeseBass.trigger</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/reese.blood#L157" target="_blank" rel="noopener" title="audio.ReeseBass.trigger on GitHub">pkg/audio/dsp/synth/reese.blood ↗</a></div>

```blood sig
pub fn audio.ReeseBass.trigger(mut r: ReeseBass, freq_hz: f32, vel: f32, dur_frames: u64, glide_ms: f32, attack_ms: f32, release_ms: f32, dive_oct: f32)
```

Starts (or legato-glides to) a note at `freq_hz` held `dur_frames`, with millisecond `attack_ms`
and `release_ms`, a log-domain `glide_ms`, and an optional `dive_oct` octave drop onto the note.

<div class="ref-item" id="audio-ReeseBass-update_quantum" data-of="audio.ReeseBass"><a class="ref-name" href="#audio-ReeseBass-update_quantum">audio.ReeseBass.update_quantum</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/reese.blood#L192" target="_blank" rel="noopener" title="audio.ReeseBass.update_quantum on GitHub">pkg/audio/dsp/synth/reese.blood ↗</a></div>

```blood sig
pub fn audio.ReeseBass.update_quantum(mut r: ReeseBass)
```

Control-rate (`Q = 64`) update: Ladder cutoff tracks the punch envelope with zipper-free ramps.

</div>

<div class="ref-item" id="audio-ReeseSpec"><a class="ref-name" href="#audio-ReeseSpec">audio.ReeseSpec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/specs.blood#L114" target="_blank" rel="noopener" title="audio.ReeseSpec on GitHub">pkg/audio/score/specs.blood ↗</a></div>

```blood sig
pub struct audio.ReeseSpec { rack: Rack, at_ns: u64, dur_ns: u64, midi: f32, vel: f32, glide_ms: f32, tone: ReeseTone, dive_oct: f32 }
```

One tectonic `ReeseBass` note: `Rack` macros drive attack/release and the room send.

- `dive_oct: f32`: Octaves the whole voice dives onto the note (`1.0` = one-octave tectonic hit).

<div class="ref-item" id="audio-ReeseTone"><a class="ref-name" href="#audio-ReeseTone">audio.ReeseTone</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/reese.blood#L14" target="_blank" rel="noopener" title="audio.ReeseTone on GitHub">pkg/audio/dsp/synth/reese.blood ↗</a></div>

```blood sig
pub struct audio.ReeseTone { cutoff_hz: f32, resonance: f32, grit: f32, warm: f32, detune_cents: f32, interval_st: f32, pair_b_mix: f32, reese_mix: f32, sub_mix: f32, env_amt: f32 }
```

Timbre of a Reese note: filter, drive, stereo beating, second-pair interval, and layer balance.

- `detune_cents: f32`: Each pair spreads `±detune_cents` around its pitch (`14` = slow menacing beat at D1).
- `interval_st: f32`: Pair B transposition in semitones (`-6` = tritone below, `1` = minor-2nd rub, `12` = octave).
- `env_amt: f32`: Octaves the Ladder cutoff opens on the note's punch envelope (`0..3`).

<div class="ref-item" id="audio-ResampleCounts"><a class="ref-name" href="#audio-ResampleCounts">audio.ResampleCounts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/resample.blood#L185" target="_blank" rel="noopener" title="audio.ResampleCounts on GitHub">pkg/audio/core/resample.blood ↗</a></div>

```blood sig
pub struct audio.ResampleCounts { consumed: u64, written: u64 }
```

Input and output sample counts returned by `MonoResampler.process`.

<div class="ref-item" id="audio-Ring"><a class="ref-name" href="#audio-Ring">audio.Ring</a><a class="ref-of" href="#of-audio-Ring">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/ring.blood#L17" target="_blank" rel="noopener" title="audio.Ring on GitHub">pkg/audio/core/ring.blood ↗</a></div>

```blood sig
pub struct audio.Ring { buf: std.Vec<f32>, mask: u64, head: u64, count: u64, dropped: u64 }
```

Fixed-capacity ring buffer over mono `f32` PCM samples.

<div class="ref-members" id="of-audio-Ring">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-Ring-available" data-of="audio.Ring"><a class="ref-name" href="#audio-Ring-available">audio.Ring.available</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/ring.blood#L44" target="_blank" rel="noopener" title="audio.Ring.available on GitHub">pkg/audio/core/ring.blood ↗</a></div>

```blood sig
pub fn audio.Ring.available(r: Ring) -> u64
```

Remaining free sample slots before overwriting or dropping.

<div class="ref-item" id="audio-Ring-capacity" data-of="audio.Ring"><a class="ref-name" href="#audio-Ring-capacity">audio.Ring.capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/ring.blood#L38" target="_blank" rel="noopener" title="audio.Ring.capacity on GitHub">pkg/audio/core/ring.blood ↗</a></div>

```blood sig
pub fn audio.Ring.capacity(r: Ring) -> u64
```

Total sample capacity (always a power of two).

<div class="ref-item" id="audio-Ring-clear" data-of="audio.Ring"><a class="ref-name" href="#audio-Ring-clear">audio.Ring.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/ring.blood#L50" target="_blank" rel="noopener" title="audio.Ring.clear on GitHub">pkg/audio/core/ring.blood ↗</a></div>

```blood sig
pub fn audio.Ring.clear(mut r: Ring)
```

Discards all buffered samples and resets the read cursor and drop counter.

<div class="ref-item" id="audio-Ring-drain_into" data-of="audio.Ring"><a class="ref-name" href="#audio-Ring-drain_into">audio.Ring.drain_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/ring.blood#L130" target="_blank" rel="noopener" title="audio.Ring.drain_into on GitHub">pkg/audio/core/ring.blood ↗</a></div>

```blood sig
pub fn audio.Ring.drain_into(mut r: Ring, mut out: [f32]) -> u64
```

Copies up to `out.len()` oldest unread samples into `out` and advances the read cursor.

<div class="ref-item" id="audio-Ring-is_empty" data-of="audio.Ring"><a class="ref-name" href="#audio-Ring-is_empty">audio.Ring.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/ring.blood#L47" target="_blank" rel="noopener" title="audio.Ring.is_empty on GitHub">pkg/audio/core/ring.blood ↗</a></div>

```blood sig
pub fn audio.Ring.is_empty(r: Ring) -> bool
```

Whether the ring currently holds zero unread samples.

<div class="ref-item" id="audio-Ring-len" data-of="audio.Ring"><a class="ref-name" href="#audio-Ring-len">audio.Ring.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/ring.blood#L41" target="_blank" rel="noopener" title="audio.Ring.len on GitHub">pkg/audio/core/ring.blood ↗</a></div>

```blood sig
pub fn audio.Ring.len(r: Ring) -> u64
```

Number of unread samples currently buffered.

<div class="ref-item" id="audio-Ring-new" data-of="audio.Ring"><a class="ref-name" href="#audio-Ring-new">audio.Ring.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/ring.blood#L26" target="_blank" rel="noopener" title="audio.Ring.new on GitHub">pkg/audio/core/ring.blood ↗</a></div>

```blood sig
pub fn audio.Ring.new(min_cap: u64) -> Ring
```

Allocates a ring buffer rounded up to the next power of two (at least `min_cap` samples).

<div class="ref-item" id="audio-Ring-push_bounded" data-of="audio.Ring"><a class="ref-name" href="#audio-Ring-push_bounded">audio.Ring.push_bounded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/ring.blood#L88" target="_blank" rel="noopener" title="audio.Ring.push_bounded on GitHub">pkg/audio/core/ring.blood ↗</a></div>

```blood sig
pub fn audio.Ring.push_bounded(mut r: Ring, samples: [f32]) -> u64
```

Pushes up to `available()` samples without overwriting unread audio. Returns how many
samples were written; overflow increments `r.dropped`.

<div class="ref-item" id="audio-Ring-push_overwrite" data-of="audio.Ring"><a class="ref-name" href="#audio-Ring-push_overwrite">audio.Ring.push_overwrite</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/ring.blood#L103" target="_blank" rel="noopener" title="audio.Ring.push_overwrite on GitHub">pkg/audio/core/ring.blood ↗</a></div>

```blood sig
pub fn audio.Ring.push_overwrite(mut r: Ring, samples: [f32])
```

Appends every sample, overwriting the oldest samples when full (suited for always-warm
pre-roll buffers). Increments `r.dropped` for every overwritten or skipped sample.

<div class="ref-item" id="audio-Ring-snapshot_tail" data-of="audio.Ring"><a class="ref-name" href="#audio-Ring-snapshot_tail">audio.Ring.snapshot_tail</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/ring.blood#L141" target="_blank" rel="noopener" title="audio.Ring.snapshot_tail on GitHub">pkg/audio/core/ring.blood ↗</a></div>

```blood sig
pub fn audio.Ring.snapshot_tail(r: Ring, want: u64, mut out: [f32]) -> u64
```

Copies up to the newest `want` samples (capped by `r.len()` and `out.len()`) in
oldest-to-newest order without consuming them.

</div>

<div class="ref-item" id="audio-Score"><a class="ref-name" href="#audio-Score">audio.Score</a><a class="ref-of" href="#of-audio-Score">39 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/score.blood#L6" target="_blank" rel="noopener" title="audio.Score on GitHub">pkg/audio/score/score.blood ↗</a></div>

```blood sig
pub struct audio.Score { groove: Groove, key: Key, dur_ns: u64, pump_db: f32, target_lufs: f32, ceiling_dbtp: f32, room_air_bed: std.Option<(u64, f32)>, space: std.Option<[f32; 4]>, grit: std.Option<GritSpec>, mono_hz: f32, tail_fade_ns: std.Option<u64>, events: std.Vec<ScheduledEvent>, track_counter: u32 }
```

- `room_air_bed: std.Option<(u64, f32)>`: Clip slot and gain in dB for the optional room bed.
- `space: std.Option<[f32; 4]>`: Shared FDN cavern [t60_s, predelay_ms, damp, size].
- `tail_fade_ns: std.Option<u64>`: Pre-master fade to silence from this timestamp through dur_ns.

<div class="ref-members" id="of-audio-Score">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-Score-automate_ns" data-of="audio.Score"><a class="ref-name" href="#audio-Score-automate_ns">audio.Score.automate_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/dark.blood#L136" target="_blank" rel="noopener" title="audio.Score.automate_ns on GitHub">pkg/audio/score/dark.blood ↗</a></div>

```blood sig
pub fn audio.Score.automate_ns(mut sc: Score, param: AutoParam, start_ns: u64, end_ns: u64, from: f32, to: f32, curve: AutoCurve)
```

Ramps `param` from `from` to `to` across `[start_ns, end_ns)` on `curve` (sample-accurate start).

<div class="ref-item" id="audio-Score-bass" data-of="audio.Score"><a class="ref-name" href="#audio-Score-bass">audio.Score.bass</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/score.blood#L215" target="_blank" rel="noopener" title="audio.Score.bass on GitHub">pkg/audio/score/score.blood ↗</a></div>

```blood sig
pub fn audio.Score.bass(mut sc: Score, rack: Rack, bar_start: u32, bar_end: u32, degree_steps: str, vels: str, octave: i32, glide_ms: f32)
```

Schedules a 16th-note scale-degree sub-bass pattern (`'1'..'9'` trigger degree, `'~'` holds, `'.'` rests).

<div class="ref-item" id="audio-Score-bass_note_ns" data-of="audio.Score"><a class="ref-name" href="#audio-Score-bass_note_ns">audio.Score.bass_note_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/score.blood#L255" target="_blank" rel="noopener" title="audio.Score.bass_note_ns on GitHub">pkg/audio/score/score.blood ↗</a></div>

```blood sig
pub fn audio.Score.bass_note_ns(mut sc: Score, rack: Rack, at_ns: u64, dur_ns: u64, midi_note: f32, vel: f32, glide_ms: f32)
```

Schedules an exact nanosecond sub-bass note (`midi_note` fractional for custom drops/bends).

<div class="ref-item" id="audio-Score-boom" data-of="audio.Score"><a class="ref-name" href="#audio-Score-boom">audio.Score.boom</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/dark.blood#L208" target="_blank" rel="noopener" title="audio.Score.boom on GitHub">pkg/audio/score/dark.blood ↗</a></div>

```blood sig
pub fn audio.Score.boom(mut sc: Score, spec: BoomSpec)
```

Schedules one typed monumental trailer bass drum impact (`BoomSpec`): `CinemaDrum` at exact
nanosecond `at_ns` (`midi` e.g. `31.0 = G1 = 49.0 Hz`, `decay_ms` seismic sub tail, `punch` mallet
crack & 3-stage snap, `grit` 2x analog transformer saturation, `room` dark IMAX cavern send).

<div class="ref-item" id="audio-Score-bounce" data-of="audio.Score"><a class="ref-name" href="#audio-Score-bounce">audio.Score.bounce</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/bounce.blood#L182" target="_blank" rel="noopener" title="audio.Score.bounce on GitHub">pkg/audio/score/bounce.blood ↗</a></div>

```blood sig
pub fn audio.Score.bounce(sc: Score, kit: KitBank) -> Buffer
```

Bounces `sc` offline as a non-looping one-shot cue: mixes `room_air` pre-master, applies smooth start/end
edge-guard fades (`144` / `4560` frames) plus optional `tail_fade_ns`, and masters to `target_lufs` / `ceiling_dbtp`.

<div class="ref-item" id="audio-Score-bounce_loop" data-of="audio.Score"><a class="ref-name" href="#audio-Score-bounce_loop">audio.Score.bounce_loop</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/bounce.blood#L205" target="_blank" rel="noopener" title="audio.Score.bounce_loop on GitHub">pkg/audio/score/bounce.blood ↗</a></div>

```blood sig
pub fn audio.Score.bounce_loop(sc: Score, kit: KitBank, spec: LoopSpec) -> Buffer
```

Bounces `sc` as a seamless cyclic loop: renders `preroll_ns + loop_ns + tail_ns` with zero edge-fade
destruction, wraps the ring-out tail additively onto the loop head, mixes any `room_air` pre-master,
and masters cyclically via `master_loop` across `[tail_preroll | loop | head_postroll]`.
Only the folded ring-out gets a fade. Applying the one-shot Score.tail_fade here
would drop the body to silence just before it wraps to the head.

<div class="ref-item" id="audio-Score-bounce_raw" data-of="audio.Score"><a class="ref-name" href="#audio-Score-bounce_raw">audio.Score.bounce_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/bounce.blood#L170" target="_blank" rel="noopener" title="audio.Score.bounce_raw on GitHub">pkg/audio/score/bounce.blood ↗</a></div>

```blood sig
pub fn audio.Score.bounce_raw(sc: Score, kit: KitBank) -> Buffer
```

Bounces `sc` raw (no edge fades, no mastering) in `1024`-frame chunks, mixing any `room_air` seamlessly.

<div class="ref-item" id="audio-Score-bounce_stems" data-of="audio.Score"><a class="ref-name" href="#audio-Score-bounce_stems">audio.Score.bounce_stems</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/bounce.blood#L259" target="_blank" rel="noopener" title="audio.Score.bounce_stems on GitHub">pkg/audio/score/bounce.blood ↗</a></div>

```blood sig
pub fn audio.Score.bounce_stems(sc: Score, kit: KitBank) -> Vec<StemBuffer>
```

Bounces `sc` into separated labeled stereo stems in a single studio pass, passing each active
stem through the score's shared mono-bass crossover and bus glue compressor gain curve so the
sample-wise sum of all returned stems matches `Score.bounce_raw` within `<= -120 dB` RMS
(including nonlinear `grit_fx` via the `"bus_grit"` stem and optional `"room_air"`). Silent
stems are omitted.

<div class="ref-item" id="audio-Score-braam" data-of="audio.Score"><a class="ref-name" href="#audio-Score-braam">audio.Score.braam</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/dark.blood#L228" target="_blank" rel="noopener" title="audio.Score.braam on GitHub">pkg/audio/score/dark.blood ↗</a></div>

```blood sig
pub fn audio.Score.braam(mut sc: Score, spec: BraamSpec)
```

Schedules one typed dark Hans Zimmer / Inception `BRAAAM` sub-horn swell (`BraamSpec`) held
`dur_ns`, blooming its 4-pole ZDF Ladder across `swell_ms` with `grit` tube snarl, an optional
`dissonant_st` tension partial (`1.0` = minor-2nd rub, `0.0` = pure octave brass) and `room` send.

<div class="ref-item" id="audio-Score-chip" data-of="audio.Score"><a class="ref-name" href="#audio-Score-chip">audio.Score.chip</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/voices.blood#L173" target="_blank" rel="noopener" title="audio.Score.chip on GitHub">pkg/audio/score/voices.blood ↗</a></div>

```blood sig
pub fn audio.Score.chip(mut sc: Score, wave: ChipWave, duty: ChipDuty, bar_start: u32, bar_end: u32, degree_steps: str, vels: str, octave: i32)
```

Schedules a 16th-note scale-degree 8-bit chiptune melody/bass lane across `[bar_start..=bar_end]`.

<div class="ref-item" id="audio-Score-chip_note" data-of="audio.Score"><a class="ref-name" href="#audio-Score-chip_note">audio.Score.chip_note</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/voices.blood#L144" target="_blank" rel="noopener" title="audio.Score.chip_note on GitHub">pkg/audio/score/voices.blood ↗</a></div>

```blood sig
pub fn audio.Score.chip_note(mut sc: Score, spec: ChipSpec)
```

Schedules one 8-bit NES / Game Boy chiptune note (`ChipSpec`) with optional 3-note arp & pitch glide.

<div class="ref-item" id="audio-Score-compile_studio" data-of="audio.Score"><a class="ref-name" href="#audio-Score-compile_studio">audio.Score.compile_studio</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/bounce.blood#L49" target="_blank" rel="noopener" title="audio.Score.compile_studio on GitHub">pkg/audio/score/bounce.blood ↗</a></div>

```blood sig
pub fn audio.Score.compile_studio(sc: Score) -> Studio
```

Compiles `sc` into a pre-allocated, event-sorted `Studio` ready for zero-allocation `render_block` calls.

<div class="ref-item" id="audio-Score-cue_ns" data-of="audio.Score"><a class="ref-name" href="#audio-Score-cue_ns">audio.Score.cue_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/score.blood#L367" target="_blank" rel="noopener" title="audio.Score.cue_ns on GitHub">pkg/audio/score/score.blood ↗</a></div>

```blood sig
pub fn audio.Score.cue_ns(mut sc: Score, rack: Rack, role: PadRole, at_ns: u64, gain_db: f32, pitch_st: f32, pan: f32)
```

Places an onset-aligned hybrid hardware foley + modal body cue at exact nanosecond `at_ns`.

<div class="ref-item" id="audio-Score-drum_hit" data-of="audio.Score"><a class="ref-name" href="#audio-Score-drum_hit">audio.Score.drum_hit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/score.blood#L136" target="_blank" rel="noopener" title="audio.Score.drum_hit on GitHub">pkg/audio/score/score.blood ↗</a></div>

```blood sig
pub fn audio.Score.drum_hit(mut sc: Score, spec: DrumSpec)
```

Places one typed drum / foley hit (`DrumSpec`) at its exact nanosecond.

<div class="ref-item" id="audio-Score-drums" data-of="audio.Score"><a class="ref-name" href="#audio-Score-drums">audio.Score.drums</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/score.blood#L68" target="_blank" rel="noopener" title="audio.Score.drums on GitHub">pkg/audio/score/score.blood ↗</a></div>

```blood sig
pub fn audio.Score.drums(mut sc: Score, rack: Rack, role: PadRole, bar_start: u32, bar_end: u32, steps: str, vels: str)
```

Schedules a 16th-note drum pattern across 1-based inclusive bars `[bar_start..=bar_end]`.

<div class="ref-item" id="audio-Score-drums_panned" data-of="audio.Score"><a class="ref-name" href="#audio-Score-drums_panned">audio.Score.drums_panned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/score.blood#L81" target="_blank" rel="noopener" title="audio.Score.drums_panned on GitHub">pkg/audio/score/score.blood ↗</a></div>

```blood sig
pub fn audio.Score.drums_panned(mut sc: Score, rack: Rack, role: PadRole, bar_start: u32, bar_end: u32, steps: str, vels: str, pan: Option<f32>, pitch_st: f32)
```

Schedules a 16th-note drum pattern with explicit stereo pan and semitone pitch offset.

<div class="ref-item" id="audio-Score-glass" data-of="audio.Score"><a class="ref-name" href="#audio-Score-glass">audio.Score.glass</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/dark.blood#L83" target="_blank" rel="noopener" title="audio.Score.glass on GitHub">pkg/audio/score/dark.blood ↗</a></div>

```blood sig
pub fn audio.Score.glass(mut sc: Score, spec: GlassSpec)
```

Schedules one typed FM glass partial (`GlassSpec`): a pluck when `attack_ms <= 1.2` and
`decay_mul == 1`, otherwise a slow-blooming drone whose L/R carriers are detuned `±detune_cents`.

<div class="ref-item" id="audio-Score-glass_chord_ns" data-of="audio.Score"><a class="ref-name" href="#audio-Score-glass_chord_ns">audio.Score.glass_chord_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/dark.blood#L107" target="_blank" rel="noopener" title="audio.Score.glass_chord_ns on GitHub">pkg/audio/score/dark.blood ↗</a></div>

```blood sig
pub fn audio.Score.glass_chord_ns(mut sc: Score, rack: Rack, at_ns: u64, chord: Chord, vel: f32, attack_ms: f32, decay_mul: f32, spread_cents: f32, stagger_ms: f32)
```

A glass cluster: every chord note blooms with its own micro-detune (`cluster_detune_cents`) and a
fanned stereo position, staggered by `stagger_ms`.

<div class="ref-item" id="audio-Score-grit_fx" data-of="audio.Score"><a class="ref-name" href="#audio-Score-grit_fx">audio.Score.grit_fx</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/voices.blood#L206" target="_blank" rel="noopener" title="audio.Score.grit_fx on GitHub">pkg/audio/score/voices.blood ↗</a></div>

```blood sig
pub fn audio.Score.grit_fx(mut sc: Score, spec: GritSpec)
```

Enables the zero-allocation `GritFx` character processor on the mix bus (decimator, bitcrusher,
2x oversampled soft tape drive, and 2-tap LFO stereo chorus).

<div class="ref-item" id="audio-Score-lock_steps" data-of="audio.Score"><a class="ref-name" href="#audio-Score-lock_steps">audio.Score.lock_steps</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/dark.blood#L154" target="_blank" rel="noopener" title="audio.Score.lock_steps on GitHub">pkg/audio/score/dark.blood ↗</a></div>

```blood sig
pub fn audio.Score.lock_steps(mut sc: Score, param: AutoParam, bar_start: u32, bar_end: u32, steps: str, lo: f32, hi: f32, glide_ms: f32)
```

Per-step parameter locks across `[bar_start..=bar_end]`: each digit `'0'..'9'` in `steps` locks
`param` to `lo + (hi - lo) * d / 9` on that 16th, gliding there from the lane's current value in
`glide_ms` (`0` = hard lock). The first glide starts at the rack setting. `'.'` leaves the lane where it is.
Odd-step locks follow groove swing without jitter; kicks stay on the straight grid.

<div class="ref-item" id="audio-Score-master_target" data-of="audio.Score"><a class="ref-name" href="#audio-Score-master_target">audio.Score.master_target</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/score.blood#L43" target="_blank" rel="noopener" title="audio.Score.master_target on GitHub">pkg/audio/score/score.blood ↗</a></div>

```blood sig
pub fn audio.Score.master_target(mut sc: Score, target_lufs: f32, ceiling_dbtp: f32)
```

<div class="ref-item" id="audio-Score-modal_hit" data-of="audio.Score"><a class="ref-name" href="#audio-Score-modal_hit">audio.Score.modal_hit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/score.blood#L160" target="_blank" rel="noopener" title="audio.Score.modal_hit on GitHub">pkg/audio/score/score.blood ↗</a></div>

```blood sig
pub fn audio.Score.modal_hit(mut sc: Score, spec: ModalSpec)
```

Triggers one typed 16-mode physical resonator hit (`ScheduledEvent.ModalHit`) — wood, glass, metal or
membrane body under a mallet/switch excitation, with its own room send.

<div class="ref-item" id="audio-Score-mono_below" data-of="audio.Score"><a class="ref-name" href="#audio-Score-mono_below">audio.Score.mono_below</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/dark.blood#L12" target="_blank" rel="noopener" title="audio.Score.mono_below on GitHub">pkg/audio/score/dark.blood ↗</a></div>

```blood sig
pub fn audio.Score.mono_below(mut sc: Score, hz: f32)
```

Collapses side content below `hz` to mono with the 48 dB/oct crossover (default 120 Hz).

<div class="ref-item" id="audio-Score-new" data-of="audio.Score"><a class="ref-name" href="#audio-Score-new">audio.Score.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/score.blood#L25" target="_blank" rel="noopener" title="audio.Score.new on GitHub">pkg/audio/score/score.blood ↗</a></div>

```blood sig
pub fn audio.Score.new(groove: Groove, key: Key, dur_ns: u64) -> Score
```

<div class="ref-item" id="audio-Score-pluck" data-of="audio.Score"><a class="ref-name" href="#audio-Score-pluck">audio.Score.pluck</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/score.blood#L275" target="_blank" rel="noopener" title="audio.Score.pluck on GitHub">pkg/audio/score/score.blood ↗</a></div>

```blood sig
pub fn audio.Score.pluck(mut sc: Score, rack: Rack, bar_start: u32, bar_end: u32, degree_steps: str, vels: str, octave: i32)
```

Schedules a 16th-note 4-op FM glassy arpeggio/pulse pattern across `[bar_start..=bar_end]`.
Notes pan to `-0.42` or `0.42` toward the quieter side of the current bar's squared-velocity
balance, breaking ties by bar parity so even-step and accented patterns stay centered.

<div class="ref-item" id="audio-Score-pluck_chord_ns" data-of="audio.Score"><a class="ref-name" href="#audio-Score-pluck_chord_ns">audio.Score.pluck_chord_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/score.blood#L345" target="_blank" rel="noopener" title="audio.Score.pluck_chord_ns on GitHub">pkg/audio/score/score.blood ↗</a></div>

```blood sig
pub fn audio.Score.pluck_chord_ns(mut sc: Score, rack: Rack, at_ns: u64, chord: Chord, vel: f32, stagger_ms: f32)
```

Triggers a voiced multi-note 4-op FM chord stab at `at_ns` with subtle stereo voice spread.

<div class="ref-item" id="audio-Score-reese" data-of="audio.Score"><a class="ref-name" href="#audio-Score-reese">audio.Score.reese</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/dark.blood#L51" target="_blank" rel="noopener" title="audio.Score.reese on GitHub">pkg/audio/score/dark.blood ↗</a></div>

```blood sig
pub fn audio.Score.reese(mut sc: Score, rack: Rack, bar_start: u32, bar_end: u32, degree_steps: str, vels: str, octave: i32, glide_ms: f32, tone: ReeseTone)
```

Schedules a 16th-note scale-degree Reese pattern (`'1'..'9'` onset, `'~'` hold, `'.'` rest).

<div class="ref-item" id="audio-Score-reese_note" data-of="audio.Score"><a class="ref-name" href="#audio-Score-reese_note">audio.Score.reese_note</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/dark.blood#L32" target="_blank" rel="noopener" title="audio.Score.reese_note on GitHub">pkg/audio/score/dark.blood ↗</a></div>

```blood sig
pub fn audio.Score.reese_note(mut sc: Score, spec: ReeseSpec)
```

Schedules one typed tectonic Reese note (`ReeseSpec`): `Rack` macros drive its attack, release
and room send, `tone` its timbre, `dive_oct` an optional octave dive.

<div class="ref-item" id="audio-Score-riser_ns" data-of="audio.Score"><a class="ref-name" href="#audio-Score-riser_ns">audio.Score.riser_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/score.blood#L373" target="_blank" rel="noopener" title="audio.Score.riser_ns on GitHub">pkg/audio/score/score.blood ↗</a></div>

```blood sig
pub fn audio.Score.riser_ns(mut sc: Score, rack: Rack, start_ns: u64, end_ns: u64, gain_db: f32)
```

Triggers a filtered stereo noise + shimmer tension riser spanning `[start_ns, end_ns)`.

<div class="ref-item" id="audio-Score-room_air" data-of="audio.Score"><a class="ref-name" href="#audio-Score-room_air">audio.Score.room_air</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/score.blood#L49" target="_blank" rel="noopener" title="audio.Score.room_air on GitHub">pkg/audio/score/score.blood ↗</a></div>

```blood sig
pub fn audio.Score.room_air(mut sc: Score, clip_slot: u64, gain_db: f32)
```

Mixes a continuous studio room-air recording underneath the mastered stems at its natural floor.

<div class="ref-item" id="audio-Score-sidechain_pulse_ns" data-of="audio.Score"><a class="ref-name" href="#audio-Score-sidechain_pulse_ns">audio.Score.sidechain_pulse_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/score.blood#L390" target="_blank" rel="noopener" title="audio.Score.sidechain_pulse_ns on GitHub">pkg/audio/score/score.blood ↗</a></div>

```blood sig
pub fn audio.Score.sidechain_pulse_ns(mut sc: Score, at_ns: u64, vel: f32)
```

Triggers an explicit sidechain pump envelope at `at_ns` (useful on ghost kicks or sub drops).

<div class="ref-item" id="audio-Score-sidechain_pump_db" data-of="audio.Score"><a class="ref-name" href="#audio-Score-sidechain_pump_db">audio.Score.sidechain_pump_db</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/score.blood#L39" target="_blank" rel="noopener" title="audio.Score.sidechain_pump_db on GitHub">pkg/audio/score/score.blood ↗</a></div>

```blood sig
pub fn audio.Score.sidechain_pump_db(mut sc: Score, db: f32)
```

<div class="ref-item" id="audio-Score-space" data-of="audio.Score"><a class="ref-name" href="#audio-Score-space">audio.Score.space</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/dark.blood#L7" target="_blank" rel="noopener" title="audio.Score.space on GitHub">pkg/audio/score/dark.blood ↗</a></div>

```blood sig
pub fn audio.Score.space(mut sc: Score, t60_s: f32, predelay_ms: f32, damp: f32, size: f32)
```

Shapes the shared FDN cavern for the whole score (`size` 0.5..1.35, `damp` 0..1 = darker tail).

<div class="ref-item" id="audio-Score-string_pluck" data-of="audio.Score"><a class="ref-name" href="#audio-Score-string_pluck">audio.Score.string_pluck</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/voices.blood#L85" target="_blank" rel="noopener" title="audio.Score.string_pluck on GitHub">pkg/audio/score/voices.blood ↗</a></div>

```blood sig
pub fn audio.Score.string_pluck(mut sc: Score, spec: PluckSpec)
```

Schedules one physical Karplus-Strong plucked-string note (`PluckSpec`).

<div class="ref-item" id="audio-Score-string_plucks" data-of="audio.Score"><a class="ref-name" href="#audio-Score-string_plucks">audio.Score.string_plucks</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/voices.blood#L103" target="_blank" rel="noopener" title="audio.Score.string_plucks on GitHub">pkg/audio/score/voices.blood ↗</a></div>

```blood sig
pub fn audio.Score.string_plucks(mut sc: Score, bar_start: u32, bar_end: u32, degree_steps: str, vels: str, octave: i32, damping: f32, pick_pos: f32, bright: f32)
```

Schedules a 16th-note scale-degree Karplus-Strong plucked-string pattern across `[bar_start..=bar_end]`.

<div class="ref-item" id="audio-Score-swell" data-of="audio.Score"><a class="ref-name" href="#audio-Score-swell">audio.Score.swell</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/dark.blood#L184" target="_blank" rel="noopener" title="audio.Score.swell on GitHub">pkg/audio/score/dark.blood ↗</a></div>

```blood sig
pub fn audio.Score.swell(mut sc: Score, cue: SwellCue)
```

A typed reverse-reverb pre-swell (`SwellCue`) that crests and cuts dead-clean exactly on its
`end_ns` downbeat (tone pitched at `midi`, `breath` 0 = tonal .. 1 = dark breath).

<div class="ref-item" id="audio-Score-tail_fade" data-of="audio.Score"><a class="ref-name" href="#audio-Score-tail_fade">audio.Score.tail_fade</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/dark.blood#L17" target="_blank" rel="noopener" title="audio.Score.tail_fade on GitHub">pkg/audio/score/dark.blood ↗</a></div>

```blood sig
pub fn audio.Score.tail_fade(mut sc: Score, start_ns: u64)
```

On one-shot bounces, fades the whole mix to silence from `start_ns` to the end of the score (pre-master).

<div class="ref-item" id="audio-Score-vocal_chord_ns" data-of="audio.Score"><a class="ref-name" href="#audio-Score-vocal_chord_ns">audio.Score.vocal_chord_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/voices.blood#L54" target="_blank" rel="noopener" title="audio.Score.vocal_chord_ns on GitHub">pkg/audio/score/voices.blood ↗</a></div>

```blood sig
pub fn audio.Score.vocal_chord_ns(mut sc: Score, at_ns: u64, dur_ns: u64, chord: Chord, vowel: Vowel, vowel_end: Vowel, vel: f32, stagger_ms: f32)
```

Schedules a multi-voice choir chord (`Chord`) morphing from `vowel` to `vowel_end` across `dur_ns`,
fanned across the stereo stage with natural human micro-detune.

<div class="ref-item" id="audio-Score-vocal_note" data-of="audio.Score"><a class="ref-name" href="#audio-Score-vocal_note">audio.Score.vocal_note</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/voices.blood#L23" target="_blank" rel="noopener" title="audio.Score.vocal_note on GitHub">pkg/audio/score/voices.blood ↗</a></div>

```blood sig
pub fn audio.Score.vocal_note(mut sc: Score, spec: VocalSpec)
```

Schedules one 3-band formant vocal / choir note (`VocalSpec`) with optional vowel morph & pitch glide.

</div>

<div class="ref-item" id="audio-sfx-Biquad"><a class="ref-name" href="#audio-sfx-Biquad">audio.sfx.Biquad</a><a class="ref-of" href="#of-audio-sfx-Biquad">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/track.blood#L246" target="_blank" rel="noopener" title="audio.sfx.Biquad on GitHub">pkg/audio/sfx/track.blood ↗</a></div>

```blood sig
pub struct audio.sfx.Biquad { b0: f64, b1: f64, b2: f64, a1: f64, a2: f64, z1: f64, z2: f64 }
```

Second-order Direct Form II Transposed biquad in `f64` for arbitrary sample rates
(complements `audio.CytomicSvf`, which runs at fixed 48 kHz in `f32`).

<div class="ref-members" id="of-audio-sfx-Biquad">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-sfx-Biquad-set_bandpass" data-of="audio.sfx.Biquad"><a class="ref-name" href="#audio-sfx-Biquad-set_bandpass">audio.sfx.Biquad.set_bandpass</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/track.blood#L265" target="_blank" rel="noopener" title="audio.sfx.Biquad.set_bandpass on GitHub">pkg/audio/sfx/track.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Biquad.set_bandpass(mut f: Biquad, sr: f64, f0: f64, q: f64)
```

Replaces `f`'s coefficients with a constant-0 dB-peak bandpass without clearing delay state.

<div class="ref-item" id="audio-sfx-Biquad-step" data-of="audio.sfx.Biquad"><a class="ref-name" href="#audio-sfx-Biquad-step">audio.sfx.Biquad.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/track.blood#L257" target="_blank" rel="noopener" title="audio.sfx.Biquad.step on GitHub">pkg/audio/sfx/track.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Biquad.step(mut f: Biquad, x: f64) -> f64
```

Advances `f` by one sample `x`.

</div>

<div class="ref-item" id="audio-sfx-GrainScan"><a class="ref-name" href="#audio-sfx-GrainScan">audio.sfx.GrainScan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/grains.blood#L9" target="_blank" rel="noopener" title="audio.sfx.GrainScan on GitHub">pkg/audio/sfx/grains.blood ↗</a></div>

```blood sig
pub struct audio.sfx.GrainScan { from_s: f64, to_s: f64, duration_s: f64, level_db: f32, pitch_st: f64, glide_st: f64, grain_ms: f64, scatter_ms: f64, spread_cents: f64, pan: f32, width: f32 }
```

Configuration for one granular scan pass (`Track.grains`).

- `from_s: f64`: Source position (seconds) where the scan starts.
- `to_s: f64`: Source position (seconds) where the scan ends.
- `duration_s: f64`: Output duration (seconds) on the destination track clock.
- `level_db: f32`: Peak-relative playback level in dB.
- `pitch_st: f64`: Initial grain pitch shift in semitones.
- `glide_st: f64`: Linear pitch glide across the scan in semitones.
- `grain_ms: f64`: Grain window length in milliseconds (four Hann windows overlap at 25% hop).
- `scatter_ms: f64`: Random read-head scatter radius in milliseconds.
- `spread_cents: f64`: Random per-grain detune radius in cents.
- `pan: f32`: Centre stereo pan (`-1.0` left .. `+1.0` right).
- `width: f32`: Random per-grain stereo pan spread radius.

<div class="ref-item" id="audio-sfx-Track"><a class="ref-name" href="#audio-sfx-Track">audio.sfx.Track</a><a class="ref-of" href="#of-audio-sfx-Track">44 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/track.blood#L19" target="_blank" rel="noopener" title="audio.sfx.Track on GitHub">pkg/audio/sfx/track.blood ↗</a></div>

```blood sig
pub struct audio.sfx.Track { sample_rate: u32, samples: std.Vec<f32>, rng: u64 }
```

Deterministic interleaved stereo procedural SFX track for sample-accurate cue rendering
with zero external assets.

<div class="ref-members" id="of-audio-sfx-Track">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-sfx-Track-add_anticipation_riser" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-add_anticipation_riser">audio.sfx.Track.add_anticipation_riser</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/cinema_sfx.blood#L334" target="_blank" rel="noopener" title="audio.sfx.Track.add_anticipation_riser on GitHub">pkg/audio/sfx/cinema_sfx.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.add_anticipation_riser(mut tr: Track, hit_s: f64, lead_s: f64, level_db: f32)
```

A breath in before a hit: band-passed air sweeping exponentially from `380 Hz` to `7.2 kHz`
over a quiet `36 -> 72 Hz` sub-rise, swelling exponentially for `lead_s` (voiced for
`0.18..0.36 s`) and peaking at `level_db` dBFS a few milliseconds before `hit_s`. Releases in
`3.5 ms` and is silent from `hit_s` on. A lead reaching before time 0 is shortened to fit.

<div class="ref-item" id="audio-sfx-Track-add_bronze_gong" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-add_bronze_gong">audio.sfx.Track.add_bronze_gong</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/velvet.blood#L130" target="_blank" rel="noopener" title="audio.sfx.Track.add_bronze_gong on GitHub">pkg/audio/sfx/velvet.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.add_bronze_gong(mut tr: Track, at_ns: u64, gain: f64)
```

Mixes a 5.5-second detuned bronze tam-tam strike into `tr` at `at_ns`, scaled by `gain`.

<div class="ref-item" id="audio-sfx-Track-add_cinema_impact" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-add_cinema_impact">audio.sfx.Track.add_cinema_impact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/cinema_sfx.blood#L512" target="_blank" rel="noopener" title="audio.sfx.Track.add_cinema_impact on GitHub">pkg/audio/sfx/cinema_sfx.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.add_cinema_impact(mut tr: Track, hit_s: f64, pitch: f64, level_db: f32)
```

Pure procedural cinema impact on `hit_s` peaking at `level_db` dBFS: a `92 -> 36 Hz` soft-clipped
sine sub-drop under synthesized felt/wood body and crisp metal edge transients.
`pitch` (clamped to `0.5..2.0`) tunes all three layers; exact silence returns within `140 ms`.

<div class="ref-item" id="audio-sfx-Track-add_cinema_impact_with" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-add_cinema_impact_with">audio.sfx.Track.add_cinema_impact_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/cinema_sfx.blood#L529" target="_blank" rel="noopener" title="audio.sfx.Track.add_cinema_impact_with on GitHub">pkg/audio/sfx/cinema_sfx.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.add_cinema_impact_with(mut tr: Track, body: [f32], body_sr: u32, edge: [f32], edge_sr: u32, hit_s: f64, pitch: f64, level_db: f32)
```

Cinema impact on `hit_s` layering caller-supplied stereo `body` (gated to `1.5 ms` lead,
`38 ms` hold, `52 ms` decay) and `edge` (`0.5 ms` lead, `7 ms` hold, `18 ms` decay) transients
over the `92 -> 36 Hz` sub-drop, peaking at `level_db` dBFS. Either slice may be empty
(e.g. `let empty: [f32; 0] = []`) to omit that layer.

<div class="ref-item" id="audio-sfx-Track-add_early_reflections" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-add_early_reflections">audio.sfx.Track.add_early_reflections</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/synth.blood#L585" target="_blank" rel="noopener" title="audio.sfx.Track.add_early_reflections on GitHub">pkg/audio/sfx/synth.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.add_early_reflections(mut tr: Track, mix: f32)
```

Applies decorrelated L/R Schroeder comb/allpass early reflections (`1557/1617` L vs `1583/1651` R
at 48 kHz) to widen stereo space cleanly without Haas comb-filtering when folded to mono.

<div class="ref-item" id="audio-sfx-Track-add_harmonic_tick" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-add_harmonic_tick">audio.sfx.Track.add_harmonic_tick</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/cinema_sfx.blood#L552" target="_blank" rel="noopener" title="audio.sfx.Track.add_harmonic_tick on GitHub">pkg/audio/sfx/cinema_sfx.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.add_harmonic_tick(mut tr: Track, hit_s: f64, freq_hz: f64, pan: f32, level_db: f32)
```

A small musical ping on `hit_s`: a damped glass resonance on `freq_hz` (e.g. `HARMONIC_D5`,
`harmonic_tick_hz(step)`) over a short wooden knock an octave below and a pure fundamental
that carries the pitch, at `pan` (`-1..1`), peaking at `level_db` dBFS and gone within `300 ms`.

<div class="ref-item" id="audio-sfx-Track-add_room_tone" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-add_room_tone">audio.sfx.Track.add_room_tone</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/synth.blood#L477" target="_blank" rel="noopener" title="audio.sfx.Track.add_room_tone on GitHub">pkg/audio/sfx/synth.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.add_room_tone(mut tr: Track, level_dbfs: f32)
```

Adds a deterministic decorrelated stereo 3-pole Paul Kellet pink-noise analog room floor
calibrated to `level_dbfs` RMS (e.g. `-42.0`), eliminating sterile exact-`0.0` silence.

<div class="ref-item" id="audio-sfx-Track-add_studio_bed" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-add_studio_bed">audio.sfx.Track.add_studio_bed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/cinema_sfx.blood#L164" target="_blank" rel="noopener" title="audio.sfx.Track.add_studio_bed on GitHub">pkg/audio/sfx/cinema_sfx.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.add_studio_bed(mut tr: Track, dur_s: f64, root_hz: f64, level_db: f32)
```

Lays a studio floor under the whole track: a soft sub-drone on `root_hz` (e.g. `55.0`, clamped
to `24..220`) with breathing upper harmonics and filtered air, calibrated to `level_db` dBFS
RMS (e.g. `-38.0`).

The bed is exactly periodic over `dur_s`: every overtone and breath completes a whole number of
cycles and the air repeats sample-for-sample with warmed filter state across the loop seam.

<div class="ref-item" id="audio-sfx-Track-add_velvet_swell" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-add_velvet_swell">audio.sfx.Track.add_velvet_swell</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/velvet.blood#L203" target="_blank" rel="noopener" title="audio.sfx.Track.add_velvet_swell on GitHub">pkg/audio/sfx/velvet.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.add_velvet_swell(mut tr: Track, at_ns: u64, cue: VelvetCue)
```

Mixes a bowed C1/C2 bass swell, low-pass harmonic sweep, sub-drop, and bronze tam-tam strike
into `tr` starting at `at_ns`.

<div class="ref-item" id="audio-sfx-Track-brush" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-brush">audio.sfx.Track.brush</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/synth.blood#L273" target="_blank" rel="noopener" title="audio.sfx.Track.brush on GitHub">pkg/audio/sfx/synth.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.brush(mut tr: Track, at_ns: u64, dur_ms: f64, f_hz: f64, pan: f32, gain: f64)
```

Short crisp pencil/brush stroke (bandpass-filtered micro-noise burst).

<div class="ref-item" id="audio-sfx-Track-cascade_tick" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-cascade_tick">audio.sfx.Track.cascade_tick</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/foley.blood#L52" target="_blank" rel="noopener" title="audio.sfx.Track.cascade_tick on GitHub">pkg/audio/sfx/foley.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.cascade_tick(mut tr: Track, t_ns: u64, step_ix: u64, pan: f32, lvl: FoleyLevel)
```

Step `step_ix` of a cascade: a pitched wood-block tick climbing a pentatonic ladder (an octave
up every five steps, capped at `3520 Hz`), so a domino or stagger rings upward.

<div class="ref-item" id="audio-sfx-Track-cha_ching" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-cha_ching">audio.sfx.Track.cha_ching</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/synth.blood#L433" target="_blank" rel="noopener" title="audio.sfx.Track.cha_ching on GitHub">pkg/audio/sfx/synth.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.cha_ching(mut tr: Track, at_ns: u64, gain: f64)
```

Classic two-stage register/completion sparkle (latch slide + twin bell harmonics).

<div class="ref-item" id="audio-sfx-Track-chime" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-chime">audio.sfx.Track.chime</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/synth.blood#L86" target="_blank" rel="noopener" title="audio.sfx.Track.chime on GitHub">pkg/audio/sfx/synth.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.chime(mut tr: Track, at_ns: u64, freq_hz: f64, dur_ms: f64, harm2: f64, pan: f32, gain: f64)
```

Crisp glass/crystalline chime with gentle attack, soft 2nd harmonic, and micro stereo shimmer.

<div class="ref-item" id="audio-sfx-Track-clack" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-clack">audio.sfx.Track.clack</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/modal.blood#L198" target="_blank" rel="noopener" title="audio.sfx.Track.clack on GitHub">pkg/audio/sfx/modal.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.clack(mut tr: Track, at_ns: u64, count: u32, span_ms: f64, pan: f32, gain: f64)
```

Decelerating split-flap wood-mode clack train (for odometer/ticker rolls and flap settles).

<div class="ref-item" id="audio-sfx-Track-frames" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-frames">audio.sfx.Track.frames</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/track.blood#L41" target="_blank" rel="noopener" title="audio.sfx.Track.frames on GitHub">pkg/audio/sfx/track.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.frames(tr: Track) -> u64
```

Number of interleaved stereo frames in `tr`.

<div class="ref-item" id="audio-sfx-Track-friction" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-friction">audio.sfx.Track.friction</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/modal.blood#L243" target="_blank" rel="noopener" title="audio.sfx.Track.friction on GitHub">pkg/audio/sfx/modal.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.friction(mut tr: Track, at_ns: u64, dur_ms: f64, f_lo: f64, f_hi: f64, pan0: f32, pan1: f32, gain: f64)
```

Bandpassed organic paper/marker grain noise sweep with stick-slip micro-texture.

<div class="ref-item" id="audio-sfx-Track-glide_tone" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-glide_tone">audio.sfx.Track.glide_tone</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/synth.blood#L308" target="_blank" rel="noopener" title="audio.sfx.Track.glide_tone on GitHub">pkg/audio/sfx/synth.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.glide_tone(mut tr: Track, at_ns: u64, dur_ms: f64, f_start: f64, f_end: f64, pan_start: f32, pan_end: f32, gain: f64)
```

Smooth curved harmonic pitch glide (for animated arcs, links, and transitions).

<div class="ref-item" id="audio-sfx-Track-grains" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-grains">audio.sfx.Track.grains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/grains.blood#L36" target="_blank" rel="noopener" title="audio.sfx.Track.grains on GitHub">pkg/audio/sfx/grains.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.grains(mut tr: Track, sound: audio.Buffer, at_ns: u64, scan: GrainScan)
```

Renders four overlapping Hann-windowed grain streams into `tr` starting at `at_ns`.
The whole train is tapered at both edges so a reversed strike cannot click at its tail.

<div class="ref-item" id="audio-sfx-Track-highlighter_swipe" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-highlighter_swipe">audio.sfx.Track.highlighter_swipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/synth.blood#L448" target="_blank" rel="noopener" title="audio.sfx.Track.highlighter_swipe on GitHub">pkg/audio/sfx/synth.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.highlighter_swipe(mut tr: Track, at_ns: u64, dur_ms: f64, pan0: f32, pan1: f32, gain: f64)
```

Warm felt-tip highlighter swipe across paper from `pan0` to `pan1`.

<div class="ref-item" id="audio-sfx-Track-key_press" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-key_press">audio.sfx.Track.key_press</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/foley.blood#L88" target="_blank" rel="noopener" title="audio.sfx.Track.key_press on GitHub">pkg/audio/sfx/foley.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.key_press(mut tr: Track, t_ns: u64, pan: f32, lvl: FoleyLevel)
```

A key press: a wood key tick with a faint metal switch click at `pan`.

<div class="ref-item" id="audio-sfx-Track-key_tick" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-key_tick">audio.sfx.Track.key_tick</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/synth.blood#L383" target="_blank" rel="noopener" title="audio.sfx.Track.key_tick on GitHub">pkg/audio/sfx/synth.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.key_tick(mut tr: Track, at_ns: u64, pan: f32, gain: f64)
```

Crisp tactile mechanical keycap tick.

<div class="ref-item" id="audio-sfx-Track-lock_hit" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-lock_hit">audio.sfx.Track.lock_hit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/foley.blood#L43" target="_blank" rel="noopener" title="audio.sfx.Track.lock_hit on GitHub">pkg/audio/sfx/foley.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.lock_hit(mut tr: Track, t_ns: u64, pitch_hz: f64, pan: f32, lvl: FoleyLevel)
```

A pitched lock-in impact: a bright metal strike at `pitch_hz`, a glass ring an octave below,
and a short wood body, all at `pan`.

<div class="ref-item" id="audio-sfx-Track-master_clean" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-master_clean">audio.sfx.Track.master_clean</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/track.blood#L54" target="_blank" rel="noopener" title="audio.sfx.Track.master_clean on GitHub">pkg/audio/sfx/track.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.master_clean(move tr: Track, target_lufs: f32, ceiling_dbtp: f32) -> audio.Buffer
```

Transparent broadcast master delegating to `audio.master_buffer_lufs` (BS.1770-4 integrated
loudness + 4x oversampled lookahead true-peak limiter).

<div class="ref-item" id="audio-sfx-Track-master_loop" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-master_loop">audio.sfx.Track.master_loop</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/track.blood#L60" target="_blank" rel="noopener" title="audio.sfx.Track.master_loop on GitHub">pkg/audio/sfx/track.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.master_loop(move tr: Track, target_lufs: f32, ceiling_dbtp: f32, preroll_ms: f32) -> audio.Buffer
```

Seam-warm cyclic loop master delegating to `audio.master_loop`.

<div class="ref-item" id="audio-sfx-Track-mix_buffer" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-mix_buffer">audio.sfx.Track.mix_buffer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/track.blood#L73" target="_blank" rel="noopener" title="audio.sfx.Track.mix_buffer on GitHub">pkg/audio/sfx/track.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.mix_buffer(mut tr: Track, src: audio.Buffer, start_ns: u64, gain_db: f32)
```

Additively mixes a stereo `audio.Buffer` into `tr` starting at `start_ns`, scaled by
`gain_db`. When sample rates differ, downsamples via `audio.sinc_stereo_bandlimited` and
upsamples via `audio.sinc8_stereo`.

<div class="ref-item" id="audio-sfx-Track-modal_pop" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-modal_pop">audio.sfx.Track.modal_pop</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/synth.blood#L415" target="_blank" rel="noopener" title="audio.sfx.Track.modal_pop on GitHub">pkg/audio/sfx/synth.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.modal_pop(mut tr: Track, at_ns: u64, gain: f64)
```

Warm, airy dialog/popover pop centred in the stereo field.

<div class="ref-item" id="audio-sfx-Track-mouse_click" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-mouse_click">audio.sfx.Track.mouse_click</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/synth.blood#L390" target="_blank" rel="noopener" title="audio.sfx.Track.mouse_click on GitHub">pkg/audio/sfx/synth.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.mouse_click(mut tr: Track, at_ns: u64, pan: f32, gain: f64)
```

Paired mouse-button down + up micro-impulse click (`52 ms` release gap).

<div class="ref-item" id="audio-sfx-Track-new" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-new">audio.sfx.Track.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/track.blood#L28" target="_blank" rel="noopener" title="audio.sfx.Track.new on GitHub">pkg/audio/sfx/track.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.new(duration_ns: u64, sample_rate: u32) -> Track
```

Allocates a silent stereo `Track` covering `duration_ns` at `sample_rate` Hz
(defaulting `0` to `audio.SR` and a `0`-frame duration to 1 second), capped at
`SFX_MAX_FRAMES` frames so no input can overflow or unboundedly allocate the buffer.

<div class="ref-item" id="audio-sfx-Track-page_flip" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-page_flip">audio.sfx.Track.page_flip</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/synth.blood#L440" target="_blank" rel="noopener" title="audio.sfx.Track.page_flip on GitHub">pkg/audio/sfx/synth.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.page_flip(mut tr: Track, at_ns: u64, pan: f32, gain: f64)
```

Organic paper page flip arcing across the stereo image around `pan`.

<div class="ref-item" id="audio-sfx-Track-proof_stamp" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-proof_stamp">audio.sfx.Track.proof_stamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/foley.blood#L73" target="_blank" rel="noopener" title="audio.sfx.Track.proof_stamp on GitHub">pkg/audio/sfx/foley.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.proof_stamp(mut tr: Track, t_ns: u64, lvl: FoleyLevel)
```

A heavy proof stamp: a clean `96 -> 48 Hz` sub lock under a felt-and-wood press.

<div class="ref-item" id="audio-sfx-Track-sample" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-sample">audio.sfx.Track.sample</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/sampler.blood#L98" target="_blank" rel="noopener" title="audio.sfx.Track.sample on GitHub">pkg/audio/sfx/sampler.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.sample(mut tr: Track, clip: audio.Buffer, at_ns: u64, gain_db: f64, pan: f32, pitch: f64)
```

Mixes `clip` into `tr` starting at `at_ns`, scaled by `gain_db`, panned across `[-1, +1]`
(equal-power, unity at centre), and played back `pitch` times faster through
[`audio.sinc_stereo_bandlimited`](pkg-audio.html#audio-sinc_stereo_bandlimited) with 3 ms raised-cosine fades at both ends.

Resamples `clip.sample_rate` to `tr.sample_rate` (a `0` clip rate inherits `tr.sample_rate`).
No-ops on a `0` track rate, fewer than 2 source frames, `pitch <= 0.01`, non-finite arguments,
overflowed/underflowed linear gain, or `at_ns` at/past the end of `tr`.

<div class="ref-item" id="audio-sfx-Track-sample_hit" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-sample_hit">audio.sfx.Track.sample_hit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/sampler.blood#L113" target="_blank" rel="noopener" title="audio.sfx.Track.sample_hit on GitHub">pkg/audio/sfx/sampler.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.sample_hit(mut tr: Track, clip: audio.Buffer, hit_ns: u64, gain_db: f64, pan: f32, pitch: f64)
```

Mixes `clip` via `Track.sample` so its detected transient (`audio.Buffer.onset_frame`
at `clip.sample_rate`, inheriting `tr.sample_rate` when `0`, scaled by `pitch`) lands on
`hit_ns` rather than its pre-roll later. When the scaled pre-roll exceeds `hit_ns`, skips the
pre-track playback frames while preserving the original edge fade position.

<div class="ref-item" id="audio-sfx-Track-stamp_thunk" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-stamp_thunk">audio.sfx.Track.stamp_thunk</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/synth.blood#L397" target="_blank" rel="noopener" title="audio.sfx.Track.stamp_thunk on GitHub">pkg/audio/sfx/synth.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.stamp_thunk(mut tr: Track, at_ns: u64, pan: f32, gain: f64)
```

Heavy rubber-stamp and desk body thump.

<div class="ref-item" id="audio-sfx-Track-strike" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-strike">audio.sfx.Track.strike</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/modal.blood#L83" target="_blank" rel="noopener" title="audio.sfx.Track.strike on GitHub">pkg/audio/sfx/modal.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.strike(mut tr: Track, at_ns: u64, mat: ModalMaterial, pitch_hz: f64, dur_ms: f64, brightness: f64, pan: f32, gain: f64)
```

8-mode parallel 2-pole modal resonator strike (`y = a1*y1 + a2*y2 + x`) excited by a crisp
`0.6 ms` bandpassed mallet/contact impulse for `> 8 kHz` transient air.

<div class="ref-item" id="audio-sfx-Track-sub_lock" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-sub_lock">audio.sfx.Track.sub_lock</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/synth.blood#L347" target="_blank" rel="noopener" title="audio.sfx.Track.sub_lock on GitHub">pkg/audio/sfx/synth.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.sub_lock(mut tr: Track, at_ns: u64, f_start: f64, f_end: f64, dur_ms: f64, gain: f64)
```

Tight, clean centred low-end lock thump for structural settles and accents.

<div class="ref-item" id="audio-sfx-Track-sweep" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-sweep">audio.sfx.Track.sweep</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/synth.blood#L224" target="_blank" rel="noopener" title="audio.sfx.Track.sweep on GitHub">pkg/audio/sfx/synth.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.sweep(mut tr: Track, at_ns: u64, dur_ms: f64, f_start: f64, f_end: f64, q: f64, pan_start: f32, pan_end: f32, gain: f64)
```

Bandpass-filtered optical air sweep gliding in frequency and stereo pan (Chamberlin SVF).

<div class="ref-item" id="audio-sfx-Track-tab_switch" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-tab_switch">audio.sfx.Track.tab_switch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/synth.blood#L421" target="_blank" rel="noopener" title="audio.sfx.Track.tab_switch on GitHub">pkg/audio/sfx/synth.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.tab_switch(mut tr: Track, at_ns: u64, pan: f32, gain: f64)
```

Crisp segmented-control / tab-pill switch detent.

<div class="ref-item" id="audio-sfx-Track-tap" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-tap">audio.sfx.Track.tap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/synth.blood#L28" target="_blank" rel="noopener" title="audio.sfx.Track.tap on GitHub">pkg/audio/sfx/synth.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.tap(mut tr: Track, at_ns: u64, freq_hz: f64, drop_ratio: f64, dur_ms: f64, click_mix: f64, pan: f32, gain: f64)
```

Tactile organic wood/felt micro-tap: fast pitch-dropping sine body + tiny 1.8 ms impulse click.
`gain` is linear, not decibels. It's clamped to -16 to 16, and a non-finite one is silent.

<div class="ref-item" id="audio-sfx-Track-ticker_tick" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-ticker_tick">audio.sfx.Track.ticker_tick</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/synth.blood#L427" target="_blank" rel="noopener" title="audio.sfx.Track.ticker_tick on GitHub">pkg/audio/sfx/synth.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.ticker_tick(mut tr: Track, at_ns: u64, pitch_ratio: f64, gain: f64)
```

Single precision odometer/counter detent scaled by `pitch_ratio`.

<div class="ref-item" id="audio-sfx-Track-to_buffer" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-to_buffer">audio.sfx.Track.to_buffer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/track.blood#L46" target="_blank" rel="noopener" title="audio.sfx.Track.to_buffer on GitHub">pkg/audio/sfx/track.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.to_buffer(move tr: Track) -> audio.Buffer
```

Transfers ownership of `tr`'s interleaved stereo buffer into an `audio.Buffer` with no copy.

<div class="ref-item" id="audio-sfx-Track-verify_chime" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-verify_chime">audio.sfx.Track.verify_chime</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/foley.blood#L81" target="_blank" rel="noopener" title="audio.sfx.Track.verify_chime on GitHub">pkg/audio/sfx/foley.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.verify_chime(mut tr: Track, t_ns: u64, lvl: FoleyLevel)
```

An all-clear chime: an open `G5 -> D6` glass fifth.

<div class="ref-item" id="audio-sfx-Track-white_noise" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-white_noise">audio.sfx.Track.white_noise</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/track.blood#L104" target="_blank" rel="noopener" title="audio.sfx.Track.white_noise on GitHub">pkg/audio/sfx/track.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.white_noise(mut tr: Track) -> f64
```

Next deterministic zero-mean uniform bipolar sample in `[-1.0, 1.0)` from `tr`'s RNG stream.

<div class="ref-item" id="audio-sfx-Track-whoosh" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-whoosh">audio.sfx.Track.whoosh</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/foley.blood#L59" target="_blank" rel="noopener" title="audio.sfx.Track.whoosh on GitHub">pkg/audio/sfx/foley.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.whoosh(mut tr: Track, t_ns: u64, dur_ms: f64, f0: f64, f1: f64, pan0: f32, pan1: f32, lvl: FoleyLevel)
```

A filtered air whoosh over `dur_ms`, gliding `f0 -> f1` Hz and panning `pan0 -> pan1`.

<div class="ref-item" id="audio-sfx-Track-wipe_zip" data-of="audio.sfx.Track"><a class="ref-name" href="#audio-sfx-Track-wipe_zip">audio.sfx.Track.wipe_zip</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/synth.blood#L404" target="_blank" rel="noopener" title="audio.sfx.Track.wipe_zip on GitHub">pkg/audio/sfx/synth.blood ↗</a></div>

```blood sig
pub fn audio.sfx.Track.wipe_zip(mut tr: Track, at_ns: u64, dur_ms: f64, pan: f32, gain: f64)
```

Fast bar-wipe / mask swipe with crisp nib start and end lock.

</div>

<div class="ref-item" id="audio-sfx-VelvetCue"><a class="ref-name" href="#audio-sfx-VelvetCue">audio.sfx.VelvetCue</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/velvet.blood#L12" target="_blank" rel="noopener" title="audio.sfx.VelvetCue on GitHub">pkg/audio/sfx/velvet.blood ↗</a></div>

```blood sig
pub struct audio.sfx.VelvetCue { dur_s: f64, hit_s: f64, bass_level: f64, sub_level: f64, gong_level: f64 }
```

Parameters for one bowed-bass + sub-drop + bronze-tam-tam swell (`Track.add_velvet_swell`).

- `dur_s: f64`: Total cue length in seconds.
- `hit_s: f64`: Impact time relative to cue start, in seconds (clamped to `[min(0.01, dur_s), dur_s]`).
- `bass_level: f64`: Linear gain of the bowed C1/C2 bass bed.
- `sub_level: f64`: Linear gain of the sub-drop on `hit_s`.
- `gong_level: f64`: Linear gain of the bronze tam-tam struck on `hit_s`.

<div class="ref-item" id="audio-sfx-VelvetRamp"><a class="ref-name" href="#audio-sfx-VelvetRamp">audio.sfx.VelvetRamp</a><a class="ref-of" href="#of-audio-sfx-VelvetRamp">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/velvet.blood#L46" target="_blank" rel="noopener" title="audio.sfx.VelvetRamp on GitHub">pkg/audio/sfx/velvet.blood ↗</a></div>

```blood sig
struct audio.sfx.VelvetRamp
```

Raised-cosine ramp `0.5 - 0.5 cos(pi u)` stepped through an interior phasor.

<div class="ref-members" id="of-audio-sfx-VelvetRamp">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-sfx-VelvetRamp-next" data-of="audio.sfx.VelvetRamp"><a class="ref-name" href="#audio-sfx-VelvetRamp-next">audio.sfx.VelvetRamp.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/velvet.blood#L58" target="_blank" rel="noopener" title="audio.sfx.VelvetRamp.next on GitHub">pkg/audio/sfx/velvet.blood ↗</a></div>

```blood sig
fn audio.sfx.VelvetRamp.next(mut r: VelvetRamp, u: f64, refresh: bool) -> f64
```

Value of the ramp at `u`; resets the phase on segment entry and at refresh samples.

</div>

<div class="ref-item" id="audio-SfzBank"><a class="ref-name" href="#audio-SfzBank">audio.SfzBank</a><a class="ref-of" href="#of-audio-SfzBank">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/sfz.blood#L106" target="_blank" rel="noopener" title="audio.SfzBank on GitHub">pkg/audio/sample/sfz.blood ↗</a></div>

```blood sig
pub struct audio.SfzBank { def: SfzDef, samples: std.Vec<Buffer> }
```

Loaded SFZ bank pairing a parsed `SfzDef` with caller-decoded stereo `Buffer`s
indexed by `region.sample_id`.

<div class="ref-members" id="of-audio-SfzBank">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-SfzBank-new" data-of="audio.SfzBank"><a class="ref-name" href="#audio-SfzBank-new">audio.SfzBank.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/sfz.blood#L111" target="_blank" rel="noopener" title="audio.SfzBank.new on GitHub">pkg/audio/sample/sfz.blood ↗</a></div>

```blood sig
pub fn audio.SfzBank.new(move def: SfzDef, move samples: Vec<Buffer>) -> SfzBank
```

</div>

<div class="ref-item" id="audio-SfzDef"><a class="ref-name" href="#audio-SfzDef">audio.SfzDef</a><a class="ref-of" href="#of-audio-SfzDef">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/sfz.blood#L98" target="_blank" rel="noopener" title="audio.SfzDef on GitHub">pkg/audio/sample/sfz.blood ↗</a></div>

```blood sig
pub struct audio.SfzDef { regions: std.Vec<SfzRegion>, sample_paths: std.Vec<str>, rejected_paths: u64 }
```

Parsed SFZ instrument definition. Each region's `sample_id` indexes the deduplicated, normalized,
traversal-free `sample_paths`.

<div class="ref-members" id="of-audio-SfzDef">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-SfzDef-match_regions" data-of="audio.SfzDef"><a class="ref-name" href="#audio-SfzDef-match_regions">audio.SfzDef.match_regions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/sfz.blood#L769" target="_blank" rel="noopener" title="audio.SfzDef.match_regions on GitHub">pkg/audio/sample/sfz.blood ↗</a></div>

```blood sig
pub fn audio.SfzDef.match_regions(def: SfzDef, key: u8, vel: u8, cc1: f32, rand_val: f32, seq_counters: SfzSeqCounters) -> Vec<u64>
```

Returns the indices of all regions in `def` matching `(key, vel, cc1, rand_val, seq_counters)`.

</div>

<div class="ref-item" id="audio-SfzNote"><a class="ref-name" href="#audio-SfzNote">audio.SfzNote</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/sfz.blood#L119" target="_blank" rel="noopener" title="audio.SfzNote on GitHub">pkg/audio/sample/sfz.blood ↗</a></div>

```blood sig
pub struct audio.SfzNote { key: u8, vel: u8, gain_db: f32, pan: f32, cc1: f32, detune_cents: f32 }
```

Note-on descriptor for `SfzPlayer.note_on`. `key`/`vel` are MIDI `0..127`, `pan` is in
`[-1.0, +1.0]` (summed with `region.pan / 100.0`), and `cc1` is `[0.0, 1.0]` (used when
`SfzPlayer.set_cc1` has not been called yet).

<div class="ref-item" id="audio-SfzPlayer"><a class="ref-name" href="#audio-SfzPlayer">audio.SfzPlayer</a><a class="ref-of" href="#of-audio-SfzPlayer">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/voice.blood#L67" target="_blank" rel="noopener" title="audio.SfzPlayer on GitHub">pkg/audio/sample/voice.blood ↗</a></div>

```blood sig
pub struct audio.SfzPlayer { sample_rate: u32, voices: std.Vec<SfzVoice>, rng: u64, seq_counters: SfzSeqCounters, cc1_target: f32, cc1_smooth: f32, cc1_coeff: f32, cc1_set: bool, pitch_bend_st: f32, next_birth: u64, .. }
```

Pre-allocated polyphonic SFZ player.

A `sample_rate` of `0` yields a safe silent no-op player. After `SfzPlayer.new`, note
triggering, CC1 updates, pitch bend, note-off, choke handling, and `SfzPlayer.render_stereo_add`
perform zero heap allocations.

<div class="ref-members" id="of-audio-SfzPlayer">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-SfzPlayer-active_voices" data-of="audio.SfzPlayer"><a class="ref-name" href="#audio-SfzPlayer-active_voices">audio.SfzPlayer.active_voices</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/voice.blood#L96" target="_blank" rel="noopener" title="audio.SfzPlayer.active_voices on GitHub">pkg/audio/sample/voice.blood ↗</a></div>

```blood sig
pub fn audio.SfzPlayer.active_voices(p: SfzPlayer) -> u64
```

Number of currently sounding voices (including releasing tails and delayed attacks).

<div class="ref-item" id="audio-SfzPlayer-all_notes_off" data-of="audio.SfzPlayer"><a class="ref-name" href="#audio-SfzPlayer-all_notes_off">audio.SfzPlayer.all_notes_off</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/voice.blood#L139" target="_blank" rel="noopener" title="audio.SfzPlayer.all_notes_off on GitHub">pkg/audio/sample/voice.blood ↗</a></div>

```blood sig
pub fn audio.SfzPlayer.all_notes_off(mut p: SfzPlayer)
```

Smoothly releases every active voice (including `OneShot` voices).

<div class="ref-item" id="audio-SfzPlayer-new" data-of="audio.SfzPlayer"><a class="ref-name" href="#audio-SfzPlayer-new">audio.SfzPlayer.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/voice.blood#L83" target="_blank" rel="noopener" title="audio.SfzPlayer.new on GitHub">pkg/audio/sample/voice.blood ↗</a></div>

```blood sig
pub fn audio.SfzPlayer.new(sample_rate: u32, max_voices: u64, seed: u64) -> SfzPlayer
```

Creates a player with up to `max_voices` pre-allocated voice slots (clamped to
`SFZ_MAX_VOICES_CAP`; `0` disables playback) and a deterministic `splitmix64` `seed`.

<div class="ref-item" id="audio-SfzPlayer-note_off" data-of="audio.SfzPlayer"><a class="ref-name" href="#audio-SfzPlayer-note_off">audio.SfzPlayer.note_off</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/voice.blood#L127" target="_blank" rel="noopener" title="audio.SfzPlayer.note_off on GitHub">pkg/audio/sample/voice.blood ↗</a></div>

```blood sig
pub fn audio.SfzPlayer.note_off(mut p: SfzPlayer, key: u8)
```

Releases all held voices for `key` (ignoring `SfzLoopMode.OneShot` voices per SFZ spec).

<div class="ref-item" id="audio-SfzPlayer-note_on" data-of="audio.SfzPlayer"><a class="ref-name" href="#audio-SfzPlayer-note_on">audio.SfzPlayer.note_on</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/voice.blood#L341" target="_blank" rel="noopener" title="audio.SfzPlayer.note_on on GitHub">pkg/audio/sample/voice.blood ↗</a></div>

```blood sig
pub fn audio.SfzPlayer.note_on(mut p: SfzPlayer, bank: SfzBank, note: SfzNote) -> u64
```

Triggers all matching regions in `bank` for `note`, returns the number of voices started.

Choke groups (`off_by`) silence previously active voices before spawning the new note's layers
so simultaneous dynamic layers sharing a group never choke one another.

<div class="ref-item" id="audio-SfzPlayer-render_stereo" data-of="audio.SfzPlayer"><a class="ref-name" href="#audio-SfzPlayer-render_stereo">audio.SfzPlayer.render_stereo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/voice.blood#L702" target="_blank" rel="noopener" title="audio.SfzPlayer.render_stereo on GitHub">pkg/audio/sample/voice.blood ↗</a></div>

```blood sig
pub fn audio.SfzPlayer.render_stereo(mut p: SfzPlayer, bank: SfzBank, frames: u64) -> Buffer
```

Allocates and renders `frames` stereo frames into a new `Buffer`.

<div class="ref-item" id="audio-SfzPlayer-render_stereo_add" data-of="audio.SfzPlayer"><a class="ref-name" href="#audio-SfzPlayer-render_stereo_add">audio.SfzPlayer.render_stereo_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/voice.blood#L637" target="_blank" rel="noopener" title="audio.SfzPlayer.render_stereo_add on GitHub">pkg/audio/sample/voice.blood ↗</a></div>

```blood sig
pub fn audio.SfzPlayer.render_stereo_add(mut p: SfzPlayer, bank: SfzBank, mut out: Vec<f32>, start_frame: u64, frames: u64)
```

Additively mixes `frames` interleaved stereo frames into `out` starting at `start_frame`.

Performs zero heap allocations and is invariant to chunking. Clamps cleanly when `start_frame`
or `frames` reaches the end of `out`, and no-ops when `sample_rate == 0`.

<div class="ref-item" id="audio-SfzPlayer-set_cc1" data-of="audio.SfzPlayer"><a class="ref-name" href="#audio-SfzPlayer-set_cc1">audio.SfzPlayer.set_cc1</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/voice.blood#L102" target="_blank" rel="noopener" title="audio.SfzPlayer.set_cc1 on GitHub">pkg/audio/sample/voice.blood ↗</a></div>

```blood sig
pub fn audio.SfzPlayer.set_cc1(mut p: SfzPlayer, value: f32)
```

Sets the global CC1 expression target in `[0.0, 1.0]` (smoothed per sample while notes ring;
snapped immediately when idle so the opening note starts at the requested dynamic).

<div class="ref-item" id="audio-SfzPlayer-set_cc1_midi" data-of="audio.SfzPlayer"><a class="ref-name" href="#audio-SfzPlayer-set_cc1_midi">audio.SfzPlayer.set_cc1_midi</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/voice.blood#L112" target="_blank" rel="noopener" title="audio.SfzPlayer.set_cc1_midi on GitHub">pkg/audio/sample/voice.blood ↗</a></div>

```blood sig
pub fn audio.SfzPlayer.set_cc1_midi(mut p: SfzPlayer, value: u8)
```

Sets the global CC1 expression target from a MIDI byte `0..127`.

<div class="ref-item" id="audio-SfzPlayer-set_pitch_bend" data-of="audio.SfzPlayer"><a class="ref-name" href="#audio-SfzPlayer-set_pitch_bend">audio.SfzPlayer.set_pitch_bend</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/voice.blood#L118" target="_blank" rel="noopener" title="audio.SfzPlayer.set_pitch_bend on GitHub">pkg/audio/sample/voice.blood ↗</a></div>

```blood sig
pub fn audio.SfzPlayer.set_pitch_bend(mut p: SfzPlayer, semitones: f32)
```

Sets global pitch bend in semitones (clamped to `[-48.0, 48.0]`; non-finite resets to `0.0`).

</div>

<div class="ref-item" id="audio-SfzRegion"><a class="ref-name" href="#audio-SfzRegion">audio.SfzRegion</a><a class="ref-of" href="#of-audio-SfzRegion">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/sfz.blood#L48" target="_blank" rel="noopener" title="audio.SfzRegion on GitHub">pkg/audio/sample/sfz.blood ↗</a></div>

```blood sig
pub struct audio.SfzRegion { sample_id: u64, lokey: u8, hikey: u8, pitch_keycenter: u8, transpose: i32, tune: f32, pitch_keytrack: f32, lovel: u8, hivel: u8, amp_veltrack: f32, locc1: u8, hicc1: u8, xf_velcurve: SfzCurve, xf_cccurve: SfzCurve, xfin_lovel: u8, xfin_hivel: u8, xfout_lovel: u8, xfout_hivel: u8, xfin_locc1: u8, xfin_hicc1: u8, xfout_locc1: u8, xfout_hicc1: u8, lorand: f32, hirand: f32, seq_length: u32, seq_position: u32, loop_mode: SfzLoopMode, loop_start: u64, loop_end: u64, loop_crossfade: f32, offset: u64, end: std.Option<u64>, ampeg_delay: f32, ampeg_attack: f32, ampeg_hold: f32, ampeg_decay: f32, ampeg_sustain: f32, ampeg_release: f32, volume: f32, pan: f32, cutoff: f32, resonance: f32, group: u32, off_by: u32, off_mode: SfzOffMode }
```

Parsed, inherited parameters for a single `<region>`.

`loop_end` and `end` follow the SFZ v1/v2 inclusive sample-frame convention (last played frame);
values at or past the buffer length clamp during playback. `cutoff <= 0.0` bypasses the filter.

<div class="ref-members" id="of-audio-SfzRegion">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-SfzRegion-cc1_xfade" data-of="audio.SfzRegion"><a class="ref-name" href="#audio-SfzRegion-cc1_xfade">audio.SfzRegion.cc1_xfade</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/sfz.blood#L724" target="_blank" rel="noopener" title="audio.SfzRegion.cc1_xfade on GitHub">pkg/audio/sample/sfz.blood ↗</a></div>

```blood sig
pub fn audio.SfzRegion.cc1_xfade(reg: SfzRegion, cc1: f32) -> f32
```

CC1 crossfade weight for `reg` at normalized `cc1` (`[0.0, 1.0]`).

<div class="ref-item" id="audio-SfzRegion-has_cc1_xfade" data-of="audio.SfzRegion"><a class="ref-name" href="#audio-SfzRegion-has_cc1_xfade">audio.SfzRegion.has_cc1_xfade</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/sfz.blood#L730" target="_blank" rel="noopener" title="audio.SfzRegion.has_cc1_xfade on GitHub">pkg/audio/sample/sfz.blood ↗</a></div>

```blood sig
pub fn audio.SfzRegion.has_cc1_xfade(reg: SfzRegion) -> bool
```

Whether `reg` configures any non-trivial CC1 crossfade ramp.

<div class="ref-item" id="audio-SfzRegion-matches" data-of="audio.SfzRegion"><a class="ref-name" href="#audio-SfzRegion-matches">audio.SfzRegion.matches</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/sfz.blood#L755" target="_blank" rel="noopener" title="audio.SfzRegion.matches on GitHub">pkg/audio/sample/sfz.blood ↗</a></div>

```blood sig
pub fn audio.SfzRegion.matches(reg: SfzRegion, key: u8, vel: u8, cc1: f32, rand_val: f32, seq_counter: u32) -> bool
```

Whether `reg` passes all trigger gates including `seq_length` / `seq_position`.

<div class="ref-item" id="audio-SfzRegion-matches_gate" data-of="audio.SfzRegion"><a class="ref-name" href="#audio-SfzRegion-matches_gate">audio.SfzRegion.matches_gate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/sfz.blood#L745" target="_blank" rel="noopener" title="audio.SfzRegion.matches_gate on GitHub">pkg/audio/sample/sfz.blood ↗</a></div>

```blood sig
pub fn audio.SfzRegion.matches_gate(reg: SfzRegion, key: u8, vel: u8, cc1: f32, rand_val: f32) -> bool
```

Whether `reg` passes the key, velocity, `locc1..hicc1`, and `lorand..hirand` gates.

<div class="ref-item" id="audio-SfzRegion-vel_gain" data-of="audio.SfzRegion"><a class="ref-name" href="#audio-SfzRegion-vel_gain">audio.SfzRegion.vel_gain</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/sfz.blood#L736" target="_blank" rel="noopener" title="audio.SfzRegion.vel_gain on GitHub">pkg/audio/sample/sfz.blood ↗</a></div>

```blood sig
pub fn audio.SfzRegion.vel_gain(reg: SfzRegion, vel: u8) -> f32
```

SFZ velocity amplitude tracking gain (squared MIDI curve) for `vel` in `0..127`.

<div class="ref-item" id="audio-SfzRegion-vel_xfade" data-of="audio.SfzRegion"><a class="ref-name" href="#audio-SfzRegion-vel_xfade">audio.SfzRegion.vel_xfade</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/sfz.blood#L718" target="_blank" rel="noopener" title="audio.SfzRegion.vel_xfade on GitHub">pkg/audio/sample/sfz.blood ↗</a></div>

```blood sig
pub fn audio.SfzRegion.vel_xfade(reg: SfzRegion, vel: u8) -> f32
```

Velocity crossfade weight for `reg` at MIDI velocity `vel` (`0..127`).

</div>

<div class="ref-item" id="audio-SfzScope"><a class="ref-name" href="#audio-SfzScope">audio.SfzScope</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/sfz.blood#L188" target="_blank" rel="noopener" title="audio.SfzScope on GitHub">pkg/audio/sample/sfz.blood ↗</a></div>

```blood sig
struct audio.SfzScope { reg: SfzRegion, sample: str, has_sample: bool, sample_too_long: bool, disabled: bool, .. }
```

<div class="ref-item" id="audio-SfzSeqCounters"><a class="ref-name" href="#audio-SfzSeqCounters">audio.SfzSeqCounters</a><a class="ref-of" href="#of-audio-SfzSeqCounters">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/sfz.blood#L138" target="_blank" rel="noopener" title="audio.SfzSeqCounters on GitHub">pkg/audio/sample/sfz.blood ↗</a></div>

```blood sig
pub struct audio.SfzSeqCounters { slots: std.Vec<SfzSeqSlot> }
```

Fixed-capacity deterministic per-`(key, group)` round-robin counter table (zero heap
allocations after `SfzSeqCounters.new`).

<div class="ref-members" id="of-audio-SfzSeqCounters">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-SfzSeqCounters-bump" data-of="audio.SfzSeqCounters"><a class="ref-name" href="#audio-SfzSeqCounters-bump">audio.SfzSeqCounters.bump</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/sfz.blood#L168" target="_blank" rel="noopener" title="audio.SfzSeqCounters.bump on GitHub">pkg/audio/sample/sfz.blood ↗</a></div>

```blood sig
pub fn audio.SfzSeqCounters.bump(mut sc: SfzSeqCounters, key: u8, group: u32)
```

Increments the 0-based trigger count for `(key, group)` with wrapping arithmetic.

<div class="ref-item" id="audio-SfzSeqCounters-get" data-of="audio.SfzSeqCounters"><a class="ref-name" href="#audio-SfzSeqCounters-get">audio.SfzSeqCounters.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/sfz.blood#L154" target="_blank" rel="noopener" title="audio.SfzSeqCounters.get on GitHub">pkg/audio/sample/sfz.blood ↗</a></div>

```blood sig
pub fn audio.SfzSeqCounters.get(sc: SfzSeqCounters, key: u8, group: u32) -> u32
```

Returns the current 0-based trigger count for `(key, group)`.

<div class="ref-item" id="audio-SfzSeqCounters-new" data-of="audio.SfzSeqCounters"><a class="ref-name" href="#audio-SfzSeqCounters-new">audio.SfzSeqCounters.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/sfz.blood#L142" target="_blank" rel="noopener" title="audio.SfzSeqCounters.new on GitHub">pkg/audio/sample/sfz.blood ↗</a></div>

```blood sig
pub fn audio.SfzSeqCounters.new() -> SfzSeqCounters
```

</div>

<div class="ref-item" id="audio-SfzSeqSlot"><a class="ref-name" href="#audio-SfzSeqSlot">audio.SfzSeqSlot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/sfz.blood#L129" target="_blank" rel="noopener" title="audio.SfzSeqSlot on GitHub">pkg/audio/sample/sfz.blood ↗</a></div>

```blood sig
struct audio.SfzSeqSlot { used: bool, key: u8, group: u32, count: u32 }
```

<div class="ref-item" id="audio-SfzVoice"><a class="ref-name" href="#audio-SfzVoice">audio.SfzVoice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/voice.blood#L33" target="_blank" rel="noopener" title="audio.SfzVoice on GitHub">pkg/audio/sample/voice.blood ↗</a></div>

```blood sig
pub struct audio.SfzVoice { active: bool, releasing: bool, choking: bool, region_idx: u64, sample_id: u64, pos: f64, key: u8, off_by: u32, off_mode: SfzOffMode, loop_mode: SfzLoopMode, has_cc1_xf: bool, env_stage: SfzEnvStage, env_level: f32, env_timer: u64, att_inc: f32, dec_coeff: f32, sustain_level: f32, rel_coeff: f32, choke_dec: f32, gain_l: f32, gain_r: f32, pitch_ratio: f64, use_filter: bool, filter_l: CytomicSvf, filter_r: CytomicSvf, birth_seq: u64 }
```

Active or idle voice slot inside `SfzPlayer`.

<div class="ref-item" id="audio-SidechainDucker"><a class="ref-name" href="#audio-SidechainDucker">audio.SidechainDucker</a><a class="ref-of" href="#of-audio-SidechainDucker">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/dynamics.blood#L10" target="_blank" rel="noopener" title="audio.SidechainDucker on GitHub">pkg/audio/dsp/dynamics.blood ↗</a></div>

```blood sig
pub struct audio.SidechainDucker { gain: f32, min_gain: f32, cur_min: f32, hold_rem: u32, ducking: bool, att_c: f32, rel_c: f32 }
```

Musical kick-triggered sidechain envelope ducker.

<div class="ref-members" id="of-audio-SidechainDucker">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-SidechainDucker-new" data-of="audio.SidechainDucker"><a class="ref-name" href="#audio-SidechainDucker-new">audio.SidechainDucker.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/dynamics.blood#L20" target="_blank" rel="noopener" title="audio.SidechainDucker.new on GitHub">pkg/audio/dsp/dynamics.blood ↗</a></div>

```blood sig
pub fn audio.SidechainDucker.new(pump_db: f32) -> SidechainDucker
```

<div class="ref-item" id="audio-SidechainDucker-set_pump_db" data-of="audio.SidechainDucker"><a class="ref-name" href="#audio-SidechainDucker-set_pump_db">audio.SidechainDucker.set_pump_db</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/dynamics.blood#L32" target="_blank" rel="noopener" title="audio.SidechainDucker.set_pump_db on GitHub">pkg/audio/dsp/dynamics.blood ↗</a></div>

```blood sig
pub fn audio.SidechainDucker.set_pump_db(mut d: SidechainDucker, pump_db: f32)
```

<div class="ref-item" id="audio-SidechainDucker-step" data-of="audio.SidechainDucker"><a class="ref-name" href="#audio-SidechainDucker-step">audio.SidechainDucker.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/dynamics.blood#L50" target="_blank" rel="noopener" title="audio.SidechainDucker.step on GitHub">pkg/audio/dsp/dynamics.blood ↗</a></div>

```blood sig
pub fn audio.SidechainDucker.step(mut d: SidechainDucker, l: f32, r: f32) -> (f32, f32)
```

<div class="ref-item" id="audio-SidechainDucker-trigger_kick" data-of="audio.SidechainDucker"><a class="ref-name" href="#audio-SidechainDucker-trigger_kick">audio.SidechainDucker.trigger_kick</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/dynamics.blood#L39" target="_blank" rel="noopener" title="audio.SidechainDucker.trigger_kick on GitHub">pkg/audio/dsp/dynamics.blood ↗</a></div>

```blood sig
pub fn audio.SidechainDucker.trigger_kick(mut d: SidechainDucker, vel: f32)
```

</div>

<div class="ref-item" id="audio-SpeechFramer"><a class="ref-name" href="#audio-SpeechFramer">audio.SpeechFramer</a><a class="ref-of" href="#of-audio-SpeechFramer">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/pause.blood#L124" target="_blank" rel="noopener" title="audio.SpeechFramer on GitHub">pkg/audio/dsp/speech/pause.blood ↗</a></div>

```blood sig
pub struct audio.SpeechFramer { speech: SpeechFrames, frame: std.Vec<f32>, frame_len: u64, last_speech: bool }
```

Buffers arbitrary-length 16 kHz chunks into exact 320-sample (20 ms) frames before
calling `SpeechFrames.classify`, keeping the noise-floor rise rate anchored at
~3 dB/s regardless of callback size. Zero heap allocations after `new`.

<div class="ref-members" id="of-audio-SpeechFramer">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-SpeechFramer-new" data-of="audio.SpeechFramer"><a class="ref-name" href="#audio-SpeechFramer-new">audio.SpeechFramer.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/pause.blood#L132" target="_blank" rel="noopener" title="audio.SpeechFramer.new on GitHub">pkg/audio/dsp/speech/pause.blood ↗</a></div>

```blood sig
pub fn audio.SpeechFramer.new() -> SpeechFramer
```

Allocates a new 20 ms speech framer.

<div class="ref-item" id="audio-SpeechFramer-push" data-of="audio.SpeechFramer"><a class="ref-name" href="#audio-SpeechFramer-push">audio.SpeechFramer.push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/pause.blood#L166" target="_blank" rel="noopener" title="audio.SpeechFramer.push on GitHub">pkg/audio/dsp/speech/pause.blood ↗</a></div>

```blood sig
pub fn audio.SpeechFramer.push(mut f: SpeechFramer, samples: [f32]) -> bool
```

Feeds `samples` and returns `true` if any completed 20 ms frame contained speech (or
returns the previous completed frame's classification when fewer than 320 samples have
accumulated).

<div class="ref-item" id="audio-SpeechFramer-reset" data-of="audio.SpeechFramer"><a class="ref-name" href="#audio-SpeechFramer-reset">audio.SpeechFramer.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/pause.blood#L143" target="_blank" rel="noopener" title="audio.SpeechFramer.reset on GitHub">pkg/audio/dsp/speech/pause.blood ↗</a></div>

```blood sig
pub fn audio.SpeechFramer.reset(mut f: SpeechFramer)
```

Drops any buffered partial frame and clears `last_speech` while retaining the learned
noise floor.

</div>

<div class="ref-item" id="audio-SpeechFrames"><a class="ref-name" href="#audio-SpeechFrames">audio.SpeechFrames</a><a class="ref-of" href="#of-audio-SpeechFrames">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/pause.blood#L72" target="_blank" rel="noopener" title="audio.SpeechFrames on GitHub">pkg/audio/dsp/speech/pause.blood ↗</a></div>

```blood sig
pub struct audio.SpeechFrames { floor_db: f32, has_floor: u32 }
```

Streaming adaptive noise floor over consecutive 20 ms 16 kHz frames.

<div class="ref-members" id="of-audio-SpeechFrames">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-SpeechFrames-classify" data-of="audio.SpeechFrames"><a class="ref-name" href="#audio-SpeechFrames-classify">audio.SpeechFrames.classify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/pause.blood#L107" target="_blank" rel="noopener" title="audio.SpeechFrames.classify on GitHub">pkg/audio/dsp/speech/pause.blood ↗</a></div>

```blood sig
pub fn audio.SpeechFrames.classify(mut sf: SpeechFrames, frame: [f32]) -> FrameLevel
```

Measures `frame`, updates the adaptive floor, and classifies it as quiet, speech, or
neither.

<div class="ref-item" id="audio-SpeechFrames-is_speech" data-of="audio.SpeechFrames"><a class="ref-name" href="#audio-SpeechFrames-is_speech">audio.SpeechFrames.is_speech</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/pause.blood#L117" target="_blank" rel="noopener" title="audio.SpeechFrames.is_speech on GitHub">pkg/audio/dsp/speech/pause.blood ↗</a></div>

```blood sig
pub fn audio.SpeechFrames.is_speech(mut sf: SpeechFrames, frame: [f32]) -> bool
```

Classifies `frame` and returns `true` when it exceeds the adaptive speech threshold.

<div class="ref-item" id="audio-SpeechFrames-measure" data-of="audio.SpeechFrames"><a class="ref-name" href="#audio-SpeechFrames-measure">audio.SpeechFrames.measure</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/pause.blood#L93" target="_blank" rel="noopener" title="audio.SpeechFrames.measure on GitHub">pkg/audio/dsp/speech/pause.blood ↗</a></div>

```blood sig
pub fn audio.SpeechFrames.measure(mut sf: SpeechFrames, frame: [f32]) -> (f32, f32)
```

Measures `frame` in dBFS via `level_db`, updates the adaptive floor, and returns
`(level_db, floor_db)`.

<div class="ref-item" id="audio-SpeechFrames-new" data-of="audio.SpeechFrames"><a class="ref-name" href="#audio-SpeechFrames-new">audio.SpeechFrames.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/pause.blood#L78" target="_blank" rel="noopener" title="audio.SpeechFrames.new on GitHub">pkg/audio/dsp/speech/pause.blood ↗</a></div>

```blood sig
pub fn audio.SpeechFrames.new() -> SpeechFrames
```

Creates an uninitialized noise-floor tracker; the first frame seeds `floor_db`.

<div class="ref-item" id="audio-SpeechFrames-quiet_at" data-of="audio.SpeechFrames"><a class="ref-name" href="#audio-SpeechFrames-quiet_at">audio.SpeechFrames.quiet_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/pause.blood#L83" target="_blank" rel="noopener" title="audio.SpeechFrames.quiet_at on GitHub">pkg/audio/dsp/speech/pause.blood ↗</a></div>

```blood sig
pub fn audio.SpeechFrames.quiet_at(level: f32, floor: f32) -> bool
```

Returns whether a frame at `level` dBFS counts as quiet relative to `floor` dBFS.

</div>

<div class="ref-item" id="audio-StemBuffer"><a class="ref-name" href="#audio-StemBuffer">audio.StemBuffer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/bounce.blood#L245" target="_blank" rel="noopener" title="audio.StemBuffer on GitHub">pkg/audio/score/bounce.blood ↗</a></div>

```blood sig
pub struct audio.StemBuffer { name: str, audio: Buffer }
```

One labeled stereo stem returned by `Score.bounce_stems`.

- `name: str`: Bus or voice-group label (e.g. `"drums"`, `"sub"`, `"reese"`, `"fm"`, `"vocal"`, `"pluck"`, `"chip"`, `"braam"`, `"swells"`, `"riser"`, `"delay"`, `"reverb"`, `"bus_grit"`, or `"room_air"`).
- `audio: Buffer`: Unmastered stereo PCM matching the score's sample rate and duration.

<div class="ref-item" id="audio-StepCell"><a class="ref-name" href="#audio-StepCell">audio.StepCell</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/specs.blood#L57" target="_blank" rel="noopener" title="audio.StepCell on GitHub">pkg/audio/score/specs.blood ↗</a></div>

```blood sig
pub struct audio.StepCell { hit: bool, hold: bool, degree: u8, vel: f32 }
```

One parsed 16th-note cell: `hit` (rhythm lanes), `hold` (`'~'` sustain), `degree` (1..15 melodic
lanes) and the resolved `vel`.

<div class="ref-item" id="audio-StereoConvolver"><a class="ref-name" href="#audio-StereoConvolver">audio.StereoConvolver</a><a class="ref-of" href="#of-audio-StereoConvolver">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/convolve.blood#L254" target="_blank" rel="noopener" title="audio.StereoConvolver on GitHub">pkg/audio/dsp/fx/convolve.blood ↗</a></div>

```blood sig
pub struct audio.StereoConvolver
```

Stereo uniform partitioned overlap-save FFT convolver sharing two input FDLs across mono-IR,
dual-mono stereo-IR, and true-stereo 4-channel (`LL/LR/RL/RR`) modes.

<div class="ref-members" id="of-audio-StereoConvolver">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-StereoConvolver-block_size" data-of="audio.StereoConvolver"><a class="ref-name" href="#audio-StereoConvolver-block_size">audio.StereoConvolver.block_size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/convolve.blood#L328" target="_blank" rel="noopener" title="audio.StereoConvolver.block_size on GitHub">pkg/audio/dsp/fx/convolve.blood ↗</a></div>

```blood sig
pub fn audio.StereoConvolver.block_size(c: StereoConvolver) -> u64
```

<div class="ref-item" id="audio-StereoConvolver-from_mono" data-of="audio.StereoConvolver"><a class="ref-name" href="#audio-StereoConvolver-from_mono">audio.StereoConvolver.from_mono</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/convolve.blood#L273" target="_blank" rel="noopener" title="audio.StereoConvolver.from_mono on GitHub">pkg/audio/dsp/fx/convolve.blood ↗</a></div>

```blood sig
pub fn audio.StereoConvolver.from_mono(ir: [f32], block_size: u64) -> StereoConvolver
```

Builds a stereo convolver applying a single mono `ir` independently to both L and R channels
without duplicating the partitioned IR spectra in memory.

<div class="ref-item" id="audio-StereoConvolver-from_stereo" data-of="audio.StereoConvolver"><a class="ref-name" href="#audio-StereoConvolver-from_stereo">audio.StereoConvolver.from_stereo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/convolve.blood#L282" target="_blank" rel="noopener" title="audio.StereoConvolver.from_stereo on GitHub">pkg/audio/dsp/fx/convolve.blood ↗</a></div>

```blood sig
pub fn audio.StereoConvolver.from_stereo(ir_l: [f32], ir_r: [f32], block_size: u64) -> StereoConvolver
```

Builds a dual-mono stereo convolver (`out_l = in_l * ir_l`, `out_r = in_r * ir_r`).

<div class="ref-item" id="audio-StereoConvolver-from_true_stereo" data-of="audio.StereoConvolver"><a class="ref-name" href="#audio-StereoConvolver-from_true_stereo">audio.StereoConvolver.from_true_stereo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/convolve.blood#L290" target="_blank" rel="noopener" title="audio.StereoConvolver.from_true_stereo on GitHub">pkg/audio/dsp/fx/convolve.blood ↗</a></div>

```blood sig
pub fn audio.StereoConvolver.from_true_stereo(ir_ll: [f32], ir_lr: [f32], ir_rl: [f32], ir_rr: [f32], block_size: u64) -> StereoConvolver
```

Builds a true-stereo 4-channel convolver using the standard input-to-output convention:
`out_l = in_l * ir_ll + in_r * ir_rl`, `out_r = in_l * ir_lr + in_r * ir_rr`.
Empty cross channels are skipped at zero runtime cost.

<div class="ref-item" id="audio-StereoConvolver-ir_len" data-of="audio.StereoConvolver"><a class="ref-name" href="#audio-StereoConvolver-ir_len">audio.StereoConvolver.ir_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/convolve.blood#L330" target="_blank" rel="noopener" title="audio.StereoConvolver.ir_len on GitHub">pkg/audio/dsp/fx/convolve.blood ↗</a></div>

```blood sig
pub fn audio.StereoConvolver.ir_len(c: StereoConvolver) -> u64
```

<div class="ref-item" id="audio-StereoConvolver-process_buffer" data-of="audio.StereoConvolver"><a class="ref-name" href="#audio-StereoConvolver-process_buffer">audio.StereoConvolver.process_buffer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/convolve.blood#L384" target="_blank" rel="noopener" title="audio.StereoConvolver.process_buffer on GitHub">pkg/audio/dsp/fx/convolve.blood ↗</a></div>

```blood sig
pub fn audio.StereoConvolver.process_buffer(mut c: StereoConvolver, in_l: [f32], in_r: [f32], tail: bool) -> Buffer
```

Offline helper: resets `c`, convolves `(in_l, in_r)` into an interleaved stereo `Buffer`
at `SR`, and flushes the full `ir_len() - 1` tail when `tail` is `true`.

<div class="ref-item" id="audio-StereoConvolver-process_stereo" data-of="audio.StereoConvolver"><a class="ref-name" href="#audio-StereoConvolver-process_stereo">audio.StereoConvolver.process_stereo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/convolve.blood#L339" target="_blank" rel="noopener" title="audio.StereoConvolver.process_stereo on GitHub">pkg/audio/dsp/fx/convolve.blood ↗</a></div>

```blood sig
pub fn audio.StereoConvolver.process_stereo(mut c: StereoConvolver, in_l: [f32], in_r: [f32], mut out_l: Vec<f32>, mut out_r: Vec<f32>)
```

Processes one `block_size()`-sample stereo overlap-save frame with zero algorithmic latency.

<div class="ref-item" id="audio-StereoConvolver-reset" data-of="audio.StereoConvolver"><a class="ref-name" href="#audio-StereoConvolver-reset">audio.StereoConvolver.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/convolve.blood#L333" target="_blank" rel="noopener" title="audio.StereoConvolver.reset on GitHub">pkg/audio/dsp/fx/convolve.blood ↗</a></div>

```blood sig
pub fn audio.StereoConvolver.reset(mut c: StereoConvolver)
```

Clears both channel FDL histories.

</div>

<div class="ref-item" id="audio-Studio"><a class="ref-name" href="#audio-Studio">audio.Studio</a><a class="ref-of" href="#of-audio-Studio">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/console.blood#L38" target="_blank" rel="noopener" title="audio.Studio on GitHub">pkg/audio/dsp/console.blood ↗</a></div>

```blood sig
pub struct audio.Studio { sub_gain: f32, fm_gain: f32, vocal_gain: f32, pluck_gain: f32, chip_gain: f32, reese_gain: f32, grit_fx: GritFx, .. }
```

The voice rack plus the FDN, ping-pong delay, sidechain, optional grit FX and glue bus.

- `grit_fx: GritFx`: Kept writable so `Score.compile_studio` can call `set_chorus`; `GritFx` itself is sealed.

<div class="ref-members" id="of-audio-Studio">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-Studio-new" data-of="audio.Studio"><a class="ref-name" href="#audio-Studio-new">audio.Studio.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/console.blood#L87" target="_blank" rel="noopener" title="audio.Studio.new on GitHub">pkg/audio/dsp/console.blood ↗</a></div>

```blood sig
pub fn audio.Studio.new(pump_db: f32, bpm: f64) -> Studio
```

<div class="ref-item" id="audio-Studio-render_block" data-of="audio.Studio"><a class="ref-name" href="#audio-Studio-render_block">audio.Studio.render_block</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/kernel.blood#L293" target="_blank" rel="noopener" title="audio.Studio.render_block on GitHub">pkg/audio/dsp/kernel.blood ↗</a></div>

```blood sig
pub fn audio.Studio.render_block(mut st: Studio, clips: [Buffer], clip_onsets: [u64], start_frame: u64, want_frames: u64, mut out_lr: [f32])
```

Zero-allocation audio kernel: renders up to `want_frames` stereo frames (bounded by
`out_lr.len / 2` and `std.u64.MAX - start_frame`) starting at `start_frame`, advancing the
control clock strictly on `Q = 64`-frame boundaries so any caller block size (`64`, `128`,
`4096`) yields bit-identical float32 samples.

Seek semantics: contiguous calls (`start_frame == next_frame`) keep all playback state;
backward seeks (`start_frame < next_frame`) call `Studio.rewind` to clear stale voices,
controls, swells, and effect tails before rebuilding automation at `start_frame`; forward seeks
(`start_frame > next_frame`) skip intermediate notes and rebuild automation at `start_frame`. A
forward seek keeps playing voices and effect tails, so for repeatable output call
`Studio.rewind` and render from frame `0`.

<div class="ref-item" id="audio-Studio-render_block_stems" data-of="audio.Studio"><a class="ref-name" href="#audio-Studio-render_block_stems">audio.Studio.render_block_stems</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/kernel.blood#L310" target="_blank" rel="noopener" title="audio.Studio.render_block_stems on GitHub">pkg/audio/dsp/kernel.blood ↗</a></div>

```blood sig
pub fn audio.Studio.render_block_stems(mut st: Studio, clips: [Buffer], clip_onsets: [u64], start_frame: u64, want_frames: u64, mut out_lr: [f32], mut out_stems: [f32], mut out_bus_gains: [f32])
```

Renders one block identically to `Studio.render_block` while also writing per-frame
post-fader/post-sidechain stereo stems into `out_stems` (`frames * STUDIO_STEM_COUNT * 2` floats,
frame-major) and per-frame `[mono_boost, glue_dry, glue_gr, glue_mix]` into `out_bus_gains`
(`frames * 4` floats) with zero heap allocations.

<div class="ref-item" id="audio-Studio-rewind" data-of="audio.Studio"><a class="ref-name" href="#audio-Studio-rewind">audio.Studio.rewind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/console.blood#L156" target="_blank" rel="noopener" title="audio.Studio.rewind on GitHub">pkg/audio/dsp/console.blood ↗</a></div>

```blood sig
pub fn audio.Studio.rewind(mut st: Studio)
```

Resets voice states and rewinds the pre-sorted event cursor so a warm `Studio` bounces again with 0 allocs.

<div class="ref-item" id="audio-Studio-set_events" data-of="audio.Studio"><a class="ref-name" href="#audio-Studio-set_events">audio.Studio.set_events</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/console.blood#L199" target="_blank" rel="noopener" title="audio.Studio.set_events on GitHub">pkg/audio/dsp/console.blood ↗</a></div>

```blood sig
pub fn audio.Studio.set_events(mut st: Studio, move evs: Vec<ScheduledEvent>)
```

Loads and time-sorts events prior to zero-allocation `render_block` calls.

<div class="ref-item" id="audio-Studio-set_grit" data-of="audio.Studio"><a class="ref-name" href="#audio-Studio-set_grit">audio.Studio.set_grit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/console.blood#L144" target="_blank" rel="noopener" title="audio.Studio.set_grit on GitHub">pkg/audio/dsp/console.blood ↗</a></div>

```blood sig
pub fn audio.Studio.set_grit(mut st: Studio, bits: f32, downsample: f32, drive: f32, chorus_mix: f32)
```

Configures the zero-allocation `GritFx` bus processor (decimator, bitcrusher, tape drive, 2-tap chorus).

<div class="ref-item" id="audio-Studio-set_mono_below" data-of="audio.Studio"><a class="ref-name" href="#audio-Studio-set_mono_below">audio.Studio.set_mono_below</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/console.blood#L151" target="_blank" rel="noopener" title="audio.Studio.set_mono_below on GitHub">pkg/audio/dsp/console.blood ↗</a></div>

```blood sig
pub fn audio.Studio.set_mono_below(mut st: Studio, hz: f32)
```

Sets the mono-bass crossover frequency (side content below it is removed with 48 dB/oct).

<div class="ref-item" id="audio-Studio-set_space" data-of="audio.Studio"><a class="ref-name" href="#audio-Studio-set_space">audio.Studio.set_space</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/console.blood#L138" target="_blank" rel="noopener" title="audio.Studio.set_space on GitHub">pkg/audio/dsp/console.blood ↗</a></div>

```blood sig
pub fn audio.Studio.set_space(mut st: Studio, t60_s: f32, predelay_ms: f32, damp: f32, size: f32)
```

Reshapes the shared FDN space: `t60_s` decay, `predelay_ms`, `damp` (HF absorption), `size` (0.5..1.35).

</div>

<div class="ref-item" id="audio-StudioControls"><a class="ref-name" href="#audio-StudioControls">audio.StudioControls</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/console.blood#L19" target="_blank" rel="noopener" title="audio.StudioControls on GitHub">pkg/audio/dsp/console.blood ↗</a></div>

```blood sig
pub struct audio.StudioControls { drum: [f32; 4], drum_target: [f32; 4], sub_warm: f32, sub_grit: f32, sub_bright: f32, fm_rev_send: f32, fm_dly_send: f32, modal_rev_send: f32, reese_rev_send: f32, send_mul: f32, glass_mul: f32 }
```

Rewind restores event-driven controls but keeps the user-configured bus gains.

<div class="ref-item" id="audio-SubPhaseLock"><a class="ref-name" href="#audio-SubPhaseLock">audio.SubPhaseLock</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/cinema_drum.blood#L29" target="_blank" rel="noopener" title="audio.SubPhaseLock on GitHub">pkg/audio/dsp/synth/cinema_drum.blood ↗</a></div>

```blood sig
pub struct audio.SubPhaseLock { locked: bool, phase: f32, chain_cycles: f64 }
```

Where a new boom's fundamental should land: the sounding sub's oscillator phase (cycles) at the
trigger sample, and the phase that sub's own output chain adds at the boom's root.

<div class="ref-item" id="audio-SwellBank"><a class="ref-name" href="#audio-SwellBank">audio.SwellBank</a><a class="ref-of" href="#of-audio-SwellBank">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/swell.blood#L65" target="_blank" rel="noopener" title="audio.SwellBank on GitHub">pkg/audio/dsp/synth/swell.blood ↗</a></div>

```blood sig
pub struct audio.SwellBank { buf: std.Vec<f32>, .. }
```

<div class="ref-members" id="of-audio-SwellBank">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-SwellBank-active_count" data-of="audio.SwellBank"><a class="ref-name" href="#audio-SwellBank-active_count">audio.SwellBank.active_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/swell.blood#L243" target="_blank" rel="noopener" title="audio.SwellBank.active_count on GitHub">pkg/audio/dsp/synth/swell.blood ↗</a></div>

```blood sig
pub fn audio.SwellBank.active_count(bank: SwellBank) -> u64
```

Number of currently playing swell voices (`0..=SWELL_VOICES`).

<div class="ref-item" id="audio-SwellBank-add" data-of="audio.SwellBank"><a class="ref-name" href="#audio-SwellBank-add">audio.SwellBank.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/swell.blood#L95" target="_blank" rel="noopener" title="audio.SwellBank.add on GitHub">pkg/audio/dsp/synth/swell.blood ↗</a></div>

```blood sig
pub fn audio.SwellBank.add(mut bank: SwellBank, spec: SwellSpec) -> u32
```

Renders `spec` into the bank and returns its slot index (allocates; never call while rendering).

<div class="ref-item" id="audio-SwellBank-add_from_buffer" data-of="audio.SwellBank"><a class="ref-name" href="#audio-SwellBank-add_from_buffer">audio.SwellBank.add_from_buffer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/swell.blood#L201" target="_blank" rel="noopener" title="audio.SwellBank.add_from_buffer on GitHub">pkg/audio/dsp/synth/swell.blood ↗</a></div>

```blood sig
pub fn audio.SwellBank.add_from_buffer(mut bank: SwellBank, source: Buffer, len_frames: u64, gain: f32) -> u32
```

Reverses `source` (an interleaved stereo `Buffer`, resampled from `source.sample_rate`
to `48 kHz` `SR` when they differ, treating `0` as `SR`) so its opening transient lands on the
crest, shapes it with the squared swell ride and 2 ms raised-cosine cut, normalizes its peak to
`gain` (`[0.0, 1.5]`; non-finite mutes), and stores it in the bank (allocates; call before
rendering). Pass `len_frames == 0` to match the resampled `48 kHz` frame count, clamped to
`[SWELL_MIN_FRAMES, SWELL_MAX_FRAMES]`.

<div class="ref-item" id="audio-SwellBank-clear" data-of="audio.SwellBank"><a class="ref-name" href="#audio-SwellBank-clear">audio.SwellBank.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/swell.blood#L88" target="_blank" rel="noopener" title="audio.SwellBank.clear on GitHub">pkg/audio/dsp/synth/swell.blood ↗</a></div>

```blood sig
pub fn audio.SwellBank.clear(mut bank: SwellBank)
```

Drops every rendered swell and stops playback, keeping the scratch FDN and buffers for reuse.

<div class="ref-item" id="audio-SwellBank-new" data-of="audio.SwellBank"><a class="ref-name" href="#audio-SwellBank-new">audio.SwellBank.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/swell.blood#L75" target="_blank" rel="noopener" title="audio.SwellBank.new on GitHub">pkg/audio/dsp/synth/swell.blood ↗</a></div>

```blood sig
pub fn audio.SwellBank.new() -> SwellBank
```

<div class="ref-item" id="audio-SwellBank-step" data-of="audio.SwellBank"><a class="ref-name" href="#audio-SwellBank-step">audio.SwellBank.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/swell.blood#L278" target="_blank" rel="noopener" title="audio.SwellBank.step on GitHub">pkg/audio/dsp/synth/swell.blood ↗</a></div>

```blood sig
pub fn audio.SwellBank.step(mut bank: SwellBank) -> (f32, f32)
```

Steps all playing swells one frame and returns their stereo sum.

<div class="ref-item" id="audio-SwellBank-stop_all" data-of="audio.SwellBank"><a class="ref-name" href="#audio-SwellBank-stop_all">audio.SwellBank.stop_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/swell.blood#L272" target="_blank" rel="noopener" title="audio.SwellBank.stop_all on GitHub">pkg/audio/dsp/synth/swell.blood ↗</a></div>

```blood sig
pub fn audio.SwellBank.stop_all(mut bank: SwellBank)
```

<div class="ref-item" id="audio-SwellBank-trigger" data-of="audio.SwellBank"><a class="ref-name" href="#audio-SwellBank-trigger">audio.SwellBank.trigger</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/swell.blood#L252" target="_blank" rel="noopener" title="audio.SwellBank.trigger on GitHub">pkg/audio/dsp/synth/swell.blood ↗</a></div>

```blood sig
pub fn audio.SwellBank.trigger(mut bank: SwellBank, slot: u32)
```

Starts playback of `slot` (zero-allocation), picking the first idle voice before round-robin stealing.

</div>

<div class="ref-item" id="audio-SwellCue"><a class="ref-name" href="#audio-SwellCue">audio.SwellCue</a><a class="ref-of" href="#of-audio-SwellCue">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/specs.blood#L147" target="_blank" rel="noopener" title="audio.SwellCue on GitHub">pkg/audio/score/specs.blood ↗</a></div>

```blood sig
pub struct audio.SwellCue { end_ns: u64, len_ns: u64, midi: f32, gain_db: f32, bright: f32, breath: f32, t60_s: f32 }
```

One reverse-reverb pre-swell that crests and cuts dead-clean on `end_ns`. Named `SwellCue` because
`dsp/swell.blood` already owns the render-time `SwellSpec` with frame-domain fields.

- `end_ns: u64`: Downbeat the swell lands on (the requested length is clamped to the bank limits).
- `breath: f32`: `0.0` = tonal, `1.0` = dark breath.

<div class="ref-members" id="of-audio-SwellCue">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-SwellCue-ending" data-of="audio.SwellCue"><a class="ref-name" href="#audio-SwellCue-ending">audio.SwellCue.ending</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/specs.blood#L159" target="_blank" rel="noopener" title="audio.SwellCue.ending on GitHub">pkg/audio/score/specs.blood ↗</a></div>

```blood sig
pub fn audio.SwellCue.ending(cue: SwellCue, end_ns: u64) -> SwellCue
```

</div>

<div class="ref-item" id="audio-SwellSlot"><a class="ref-name" href="#audio-SwellSlot">audio.SwellSlot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/swell.blood#L25" target="_blank" rel="noopener" title="audio.SwellSlot on GitHub">pkg/audio/dsp/synth/swell.blood ↗</a></div>

```blood sig
pub struct audio.SwellSlot
```

<div class="ref-item" id="audio-SwellSpec"><a class="ref-name" href="#audio-SwellSpec">audio.SwellSpec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/swell.blood#L14" target="_blank" rel="noopener" title="audio.SwellSpec on GitHub">pkg/audio/dsp/synth/swell.blood ↗</a></div>

```blood sig
pub struct audio.SwellSpec { freq_hz: f32, len_frames: u64, t60_s: f32, bright: f32, breath: f32, gain: f32, seed: u64 }
```

One pre-swell: pitch of its tone, length, cavern T60, tail brightness, breath vs tone, and peak gain.

<div class="ref-item" id="audio-SwellVoice"><a class="ref-name" href="#audio-SwellVoice">audio.SwellVoice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/swell.blood#L31" target="_blank" rel="noopener" title="audio.SwellVoice on GitHub">pkg/audio/dsp/synth/swell.blood ↗</a></div>

```blood sig
pub struct audio.SwellVoice
```

<div class="ref-item" id="audio-SyncStart"><a class="ref-name" href="#audio-SyncStart">audio.SyncStart</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/foley_sync.blood#L21" target="_blank" rel="noopener" title="audio.SyncStart on GitHub">pkg/audio/core/foley_sync.blood ↗</a></div>

```blood sig
pub struct audio.SyncStart { wait_ms: f32, skip_ms: f32 }
```

When to start a clip so its sync point lands on the beat: wait `wait_ms`, then play from
`skip_ms` into the clip. At most one of the two is non-zero.

<div class="ref-item" id="audio-TapeDrift"><a class="ref-name" href="#audio-TapeDrift">audio.TapeDrift</a><a class="ref-of" href="#of-audio-TapeDrift">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/modfx.blood#L200" target="_blank" rel="noopener" title="audio.TapeDrift on GitHub">pkg/audio/dsp/fx/modfx.blood ↗</a></div>

```blood sig
pub struct audio.TapeDrift
```

Deterministic stereo tape wow, flutter, and slow azimuth drift processor using cubic Hermite
fractional delay interpolation (`hermite_tap`).

<div class="ref-members" id="of-audio-TapeDrift">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-TapeDrift-new" data-of="audio.TapeDrift"><a class="ref-name" href="#audio-TapeDrift-new">audio.TapeDrift.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/modfx.blood#L229" target="_blank" rel="noopener" title="audio.TapeDrift.new on GitHub">pkg/audio/dsp/fx/modfx.blood ↗</a></div>

```blood sig
pub fn audio.TapeDrift.new(wow: f32, flutter: f32, seed: u64) -> TapeDrift
```

Creates a 48 kHz `TapeDrift` with `wow` and `flutter` amounts in `[0.0, 1.0]` and a
deterministic `seed` (used verbatim).

<div class="ref-item" id="audio-TapeDrift-new_at_sr" data-of="audio.TapeDrift"><a class="ref-name" href="#audio-TapeDrift-new_at_sr">audio.TapeDrift.new_at_sr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/modfx.blood#L235" target="_blank" rel="noopener" title="audio.TapeDrift.new_at_sr on GitHub">pkg/audio/dsp/fx/modfx.blood ↗</a></div>

```blood sig
pub fn audio.TapeDrift.new_at_sr(wow: f32, flutter: f32, sr_hz: f32, seed: u64) -> TapeDrift
```

Creates a `TapeDrift` configured for `sr_hz` (non-positive or non-finite falls back to
`SR_F32`). Allocates the stereo ring buffers once.

<div class="ref-item" id="audio-TapeDrift-process_buffer" data-of="audio.TapeDrift"><a class="ref-name" href="#audio-TapeDrift-process_buffer">audio.TapeDrift.process_buffer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/modfx.blood#L349" target="_blank" rel="noopener" title="audio.TapeDrift.process_buffer on GitHub">pkg/audio/dsp/fx/modfx.blood ↗</a></div>

```blood sig
pub fn audio.TapeDrift.process_buffer(mut td: TapeDrift, mut buf: Buffer)
```

Processes an interleaved stereo `Buffer` in place with zero heap allocations.

<div class="ref-item" id="audio-TapeDrift-reset" data-of="audio.TapeDrift"><a class="ref-name" href="#audio-TapeDrift-reset">audio.TapeDrift.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/modfx.blood#L285" target="_blank" rel="noopener" title="audio.TapeDrift.reset on GitHub">pkg/audio/dsp/fx/modfx.blood ↗</a></div>

```blood sig
pub fn audio.TapeDrift.reset(mut td: TapeDrift)
```

Clears the delay buffers and restores the deterministic PRNG and modulator phases from `seed`.

<div class="ref-item" id="audio-TapeDrift-set_params" data-of="audio.TapeDrift"><a class="ref-name" href="#audio-TapeDrift-set_params">audio.TapeDrift.set_params</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/modfx.blood#L271" target="_blank" rel="noopener" title="audio.TapeDrift.set_params on GitHub">pkg/audio/dsp/fx/modfx.blood ↗</a></div>

```blood sig
pub fn audio.TapeDrift.set_params(mut td: TapeDrift, wow: f32, flutter: f32, drift: f32, stereo: f32)
```

Sets `wow`, `flutter`, slow random `drift`, and `stereo` azimuth weave amounts (all `[0.0, 1.0]`).

<div class="ref-item" id="audio-TapeDrift-set_rates" data-of="audio.TapeDrift"><a class="ref-name" href="#audio-TapeDrift-set_rates">audio.TapeDrift.set_rates</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/modfx.blood#L279" target="_blank" rel="noopener" title="audio.TapeDrift.set_rates on GitHub">pkg/audio/dsp/fx/modfx.blood ↗</a></div>

```blood sig
pub fn audio.TapeDrift.set_rates(mut td: TapeDrift, wow_hz: f32, flutter_hz: f32)
```

Sets wow rate (`[0.1, 4.0] Hz`) and flutter primary rate (`[3.0, 20.0] Hz`).

<div class="ref-item" id="audio-TapeDrift-step" data-of="audio.TapeDrift"><a class="ref-name" href="#audio-TapeDrift-step">audio.TapeDrift.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/modfx.blood#L302" target="_blank" rel="noopener" title="audio.TapeDrift.step on GitHub">pkg/audio/dsp/fx/modfx.blood ↗</a></div>

```blood sig
pub fn audio.TapeDrift.step(mut td: TapeDrift, l_in: f32, r_in: f32) -> (f32, f32)
```

Processes one stereo frame `(l, r)` through the wow/flutter delay line. Non-finite inputs are
treated as `0.0`.

</div>

<div class="ref-item" id="audio-TapeSaturator"><a class="ref-name" href="#audio-TapeSaturator">audio.TapeSaturator</a><a class="ref-of" href="#of-audio-TapeSaturator">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/saturate.blood#L110" target="_blank" rel="noopener" title="audio.TapeSaturator on GitHub">pkg/audio/dsp/fx/saturate.blood ↗</a></div>

```blood sig
pub struct audio.TapeSaturator { up_l: HalfbandPoly, up_r: HalfbandPoly, dn_l: HalfbandPoly, dn_r: HalfbandPoly, dc_x_l: f32, dc_y_l: f32, dc_x_r: f32, dc_y_r: f32, dc_r: f32, .. }
```

Stereo 2x oversampled asymmetric tape/tube saturator with DC blocker.

<div class="ref-members" id="of-audio-TapeSaturator">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-TapeSaturator-new" data-of="audio.TapeSaturator"><a class="ref-name" href="#audio-TapeSaturator-new">audio.TapeSaturator.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/saturate.blood#L123" target="_blank" rel="noopener" title="audio.TapeSaturator.new on GitHub">pkg/audio/dsp/fx/saturate.blood ↗</a></div>

```blood sig
pub fn audio.TapeSaturator.new() -> TapeSaturator
```

<div class="ref-item" id="audio-TapeSaturator-set_sample_rate" data-of="audio.TapeSaturator"><a class="ref-name" href="#audio-TapeSaturator-set_sample_rate">audio.TapeSaturator.set_sample_rate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/saturate.blood#L128" target="_blank" rel="noopener" title="audio.TapeSaturator.set_sample_rate on GitHub">pkg/audio/dsp/fx/saturate.blood ↗</a></div>

```blood sig
pub fn audio.TapeSaturator.set_sample_rate(mut sat: TapeSaturator, sr_hz: f32)
```

Updates the 10 Hz DC-blocker pole for `sr_hz` (keeps `0.99869` verbatim at `SR_F32`).

<div class="ref-item" id="audio-TapeSaturator-step" data-of="audio.TapeSaturator"><a class="ref-name" href="#audio-TapeSaturator-step">audio.TapeSaturator.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/saturate.blood#L187" target="_blank" rel="noopener" title="audio.TapeSaturator.step on GitHub">pkg/audio/dsp/fx/saturate.blood ↗</a></div>

```blood sig
pub fn audio.TapeSaturator.step(mut sat: TapeSaturator, l: f32, r: f32, grit: f32, warm: f32) -> (f32, f32)
```

Processes one stereo sample through 2x oversampled asymmetric saturation (`grit in [0..1]`, `warm in [0..1]`).
With both macros at zero the curve is skipped but the halfband pair and DC blocker keep running, so
a stage that leaves and re-enters bypass never dumps a stale `dc_x` step or a 4-sample phase jump.

</div>

<div class="ref-item" id="audio-TapeSaturator4x"><a class="ref-name" href="#audio-TapeSaturator4x">audio.TapeSaturator4x</a><a class="ref-of" href="#of-audio-TapeSaturator4x">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/saturate.blood#L222" target="_blank" rel="noopener" title="audio.TapeSaturator4x on GitHub">pkg/audio/dsp/fx/saturate.blood ↗</a></div>

```blood sig
pub struct audio.TapeSaturator4x { up1_l: HalfbandPoly, up2_l: HalfbandPoly, up1_r: HalfbandPoly, up2_r: HalfbandPoly, dn2_l: HalfbandPoly, dn1_l: HalfbandPoly, dn2_r: HalfbandPoly, dn1_r: HalfbandPoly, dc_x_l: f32, dc_y_l: f32, dc_x_r: f32, dc_y_r: f32, dc_r: f32, .. }
```

Stereo 4x oversampled asymmetric tape/tube saturator cascading two `HalfbandPoly` upsamplers
and decimators per channel around `tube_shape_x4` and the shared 10 Hz DC blocker.

<div class="ref-members" id="of-audio-TapeSaturator4x">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-TapeSaturator4x-new" data-of="audio.TapeSaturator4x"><a class="ref-name" href="#audio-TapeSaturator4x-new">audio.TapeSaturator4x.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/saturate.blood#L239" target="_blank" rel="noopener" title="audio.TapeSaturator4x.new on GitHub">pkg/audio/dsp/fx/saturate.blood ↗</a></div>

```blood sig
pub fn audio.TapeSaturator4x.new() -> TapeSaturator4x
```

<div class="ref-item" id="audio-TapeSaturator4x-set_sample_rate" data-of="audio.TapeSaturator4x"><a class="ref-name" href="#audio-TapeSaturator4x-set_sample_rate">audio.TapeSaturator4x.set_sample_rate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/saturate.blood#L244" target="_blank" rel="noopener" title="audio.TapeSaturator4x.set_sample_rate on GitHub">pkg/audio/dsp/fx/saturate.blood ↗</a></div>

```blood sig
pub fn audio.TapeSaturator4x.set_sample_rate(mut sat: TapeSaturator4x, sr_hz: f32)
```

Updates the 10 Hz DC-blocker pole for `sr_hz` (keeps `0.99869` verbatim at `SR_F32`).

<div class="ref-item" id="audio-TapeSaturator4x-step" data-of="audio.TapeSaturator4x"><a class="ref-name" href="#audio-TapeSaturator4x-step">audio.TapeSaturator4x.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/saturate.blood#L251" target="_blank" rel="noopener" title="audio.TapeSaturator4x.step on GitHub">pkg/audio/dsp/fx/saturate.blood ↗</a></div>

```blood sig
pub fn audio.TapeSaturator4x.step(mut sat: TapeSaturator4x, l: f32, r: f32, grit: f32, warm: f32) -> (f32, f32)
```

Processes one stereo sample through 4x oversampled asymmetric saturation (`grit in [0..1]`,
`warm in [0..1]`), blending dry and wet inside the 4x domain to avoid comb filtering and keeping
the linear chain running during bypass.

</div>

<div class="ref-item" id="audio-TensionRiser"><a class="ref-name" href="#audio-TensionRiser">audio.TensionRiser</a><a class="ref-of" href="#of-audio-TensionRiser">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/riser.blood#L9" target="_blank" rel="noopener" title="audio.TensionRiser on GitHub">pkg/audio/dsp/synth/riser.blood ↗</a></div>

```blood sig
pub struct audio.TensionRiser { active: bool, pos: u64, total: u64, gain: f32, bright: f32, bp_l: CytomicSvf, bp_r: CytomicSvf, osc: UnisonSupersaw, rng: u64 }
```

Bar-synced stereo filtered noise + pitched shimmer tension riser (zero-allocation).

<div class="ref-members" id="of-audio-TensionRiser">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-TensionRiser-new" data-of="audio.TensionRiser"><a class="ref-name" href="#audio-TensionRiser-new">audio.TensionRiser.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/riser.blood#L24" target="_blank" rel="noopener" title="audio.TensionRiser.new on GitHub">pkg/audio/dsp/synth/riser.blood ↗</a></div>

```blood sig
pub fn audio.TensionRiser.new() -> TensionRiser
```

<div class="ref-item" id="audio-TensionRiser-step" data-of="audio.TensionRiser"><a class="ref-name" href="#audio-TensionRiser-step">audio.TensionRiser.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/riser.blood#L55" target="_blank" rel="noopener" title="audio.TensionRiser.step on GitHub">pkg/audio/dsp/synth/riser.blood ↗</a></div>

```blood sig
pub fn audio.TensionRiser.step(mut r: TensionRiser) -> (f32, f32)
```

<div class="ref-item" id="audio-TensionRiser-trigger" data-of="audio.TensionRiser"><a class="ref-name" href="#audio-TensionRiser-trigger">audio.TensionRiser.trigger</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/riser.blood#L32" target="_blank" rel="noopener" title="audio.TensionRiser.trigger on GitHub">pkg/audio/dsp/synth/riser.blood ↗</a></div>

```blood sig
pub fn audio.TensionRiser.trigger(mut r: TensionRiser, dur_frames: u64, gain: f32, bright: f32, seed: u64)
```

<div class="ref-item" id="audio-TensionRiser-update_quantum" data-of="audio.TensionRiser"><a class="ref-name" href="#audio-TensionRiser-update_quantum">audio.TensionRiser.update_quantum</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/riser.blood#L42" target="_blank" rel="noopener" title="audio.TensionRiser.update_quantum on GitHub">pkg/audio/dsp/synth/riser.blood ↗</a></div>

```blood sig
pub fn audio.TensionRiser.update_quantum(mut r: TensionRiser)
```

</div>

<div class="ref-item" id="audio-TransientShaper"><a class="ref-name" href="#audio-TransientShaper">audio.TransientShaper</a><a class="ref-of" href="#of-audio-TransientShaper">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/dynamics.blood#L66" target="_blank" rel="noopener" title="audio.TransientShaper on GitHub">pkg/audio/dsp/dynamics.blood ↗</a></div>

```blood sig
pub struct audio.TransientShaper { fast_env: f32, slow_env: f32 }
```

Differential dual-envelope drum transient shaper (`attack in [-1..+1]`, `sustain in [-1..+1]`).

<div class="ref-members" id="of-audio-TransientShaper">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-TransientShaper-new" data-of="audio.TransientShaper"><a class="ref-name" href="#audio-TransientShaper-new">audio.TransientShaper.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/dynamics.blood#L71" target="_blank" rel="noopener" title="audio.TransientShaper.new on GitHub">pkg/audio/dsp/dynamics.blood ↗</a></div>

```blood sig
pub fn audio.TransientShaper.new() -> TransientShaper
```

<div class="ref-item" id="audio-TransientShaper-step" data-of="audio.TransientShaper"><a class="ref-name" href="#audio-TransientShaper-step">audio.TransientShaper.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/dynamics.blood#L74" target="_blank" rel="noopener" title="audio.TransientShaper.step on GitHub">pkg/audio/dsp/dynamics.blood ↗</a></div>

```blood sig
pub fn audio.TransientShaper.step(mut ts: TransientShaper, l: f32, r: f32, punch: f32, tight: f32) -> (f32, f32)
```

</div>

<div class="ref-item" id="audio-UnisonSupersaw"><a class="ref-name" href="#audio-UnisonSupersaw">audio.UnisonSupersaw</a><a class="ref-of" href="#of-audio-UnisonSupersaw">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/osc.blood#L94" target="_blank" rel="noopener" title="audio.UnisonSupersaw on GitHub">pkg/audio/dsp/osc.blood ↗</a></div>

```blood sig
pub struct audio.UnisonSupersaw { ph_a: simd<f32, 4>, ph_b: simd<f32, 4> }
```

8-voice stereo unison supersaw vectorized across two `simd<f32, 4>` registers (`^1.7` detune).

<div class="ref-members" id="of-audio-UnisonSupersaw">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-UnisonSupersaw-new" data-of="audio.UnisonSupersaw"><a class="ref-name" href="#audio-UnisonSupersaw-new">audio.UnisonSupersaw.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/osc.blood#L99" target="_blank" rel="noopener" title="audio.UnisonSupersaw.new on GitHub">pkg/audio/dsp/osc.blood ↗</a></div>

```blood sig
pub fn audio.UnisonSupersaw.new(seed: u64) -> UnisonSupersaw
```

<div class="ref-item" id="audio-UnisonSupersaw-step" data-of="audio.UnisonSupersaw"><a class="ref-name" href="#audio-UnisonSupersaw-step">audio.UnisonSupersaw.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/osc.blood#L116" target="_blank" rel="noopener" title="audio.UnisonSupersaw.step on GitHub">pkg/audio/dsp/osc.blood ↗</a></div>

```blood sig
pub fn audio.UnisonSupersaw.step(mut u: UnisonSupersaw, freq_hz: f32, detune_cents: f32, width: f32) -> (f32, f32)
```

Steps 8 band-limited detuned saws in parallel and folds them into stereo `(L, R)`.

</div>

<div class="ref-item" id="audio-VadParams"><a class="ref-name" href="#audio-VadParams">audio.VadParams</a><a class="ref-of" href="#of-audio-VadParams">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/vad.blood#L10" target="_blank" rel="noopener" title="audio.VadParams on GitHub">pkg/audio/dsp/speech/vad.blood ↗</a></div>

```blood sig
pub struct audio.VadParams { threshold: f32, neg_threshold: f32, min_speech_ms: u32, min_silence_ms: u32, speech_pad_ms: u32, max_speech_ms: u32, min_silence_at_max_speech_ms: u32, use_max_possible_silence: u32 }
```

Hysteresis and segment-length thresholds for `vad_probs_to_segments`.

- `neg_threshold: f32`: Pass `< 0.0` for the Silero default `max(threshold - 0.15, 0.01)`.
- `max_speech_ms: u32`: `0` disables maximum-speech splitting.
- `use_max_possible_silence: u32`: Non-zero picks the longest candidate silence gap when splitting at `max_speech_ms`.

<div class="ref-members" id="of-audio-VadParams">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-VadParams-silero_default" data-of="audio.VadParams"><a class="ref-name" href="#audio-VadParams-silero_default">audio.VadParams.silero_default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/vad.blood#L25" target="_blank" rel="noopener" title="audio.VadParams.silero_default on GitHub">pkg/audio/dsp/speech/vad.blood ↗</a></div>

```blood sig
pub fn audio.VadParams.silero_default() -> VadParams
```

Default Silero VAD v6.2.3 parameters.

</div>

<div class="ref-item" id="audio-VocalSpec"><a class="ref-name" href="#audio-VocalSpec">audio.VocalSpec</a><a class="ref-of" href="#of-audio-VocalSpec">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/specs.blood#L195" target="_blank" rel="noopener" title="audio.VocalSpec on GitHub">pkg/audio/score/specs.blood ↗</a></div>

```blood sig
pub struct audio.VocalSpec { at_ns: u64, dur_ns: u64, midi: f32, vel: f32, pan: f32, vowel: Vowel, vowel_end: Vowel, morph: f32, attack_ms: f32, release_ms: f32, breath: f32, bright: f32, vibrato_cents: f32, vibrato_hz: f32, detune_cents: f32, glide_st: f32, glide_ms: f32, room: f32, seed: std.Option<u64> }
```

One 3-band parallel formant vocal / choir note (`ScheduledEvent.Vocal`): glottal pulse + aspiration breath
through F1/F2/F3 biquad bandpass resonators, smooth `vowel -> vowel_end` morphing across `dur_ns`,
delayed lyric vibrato, and continuous sample-by-sample pitch glide (`glide_st`, `glide_ms`).

- `seed: std.Option<u64>`: Absent derives a stable per-event seed from the groove.

<div class="ref-members" id="of-audio-VocalSpec">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-VocalSpec-at" data-of="audio.VocalSpec"><a class="ref-name" href="#audio-VocalSpec-at">audio.VocalSpec.at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/specs.blood#L218" target="_blank" rel="noopener" title="audio.VocalSpec.at on GitHub">pkg/audio/score/specs.blood ↗</a></div>

```blood sig
pub fn audio.VocalSpec.at(spec: VocalSpec, at_ns: u64) -> VocalSpec
```

</div>

<div class="ref-item" id="audio-VocalVoice"><a class="ref-name" href="#audio-VocalVoice">audio.VocalVoice</a><a class="ref-of" href="#of-audio-VocalVoice">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/formant.blood#L376" target="_blank" rel="noopener" title="audio.VocalVoice on GitHub">pkg/audio/dsp/synth/formant.blood ↗</a></div>

```blood sig
pub struct audio.VocalVoice
```

Complete polyphonic choir / solo vocal voice: glottal folds + aspiration breath + stereo `FormantFilter`.

<div class="ref-members" id="of-audio-VocalVoice">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-VocalVoice-current_hz" data-of="audio.VocalVoice"><a class="ref-name" href="#audio-VocalVoice-current_hz">audio.VocalVoice.current_hz</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/formant.blood#L600" target="_blank" rel="noopener" title="audio.VocalVoice.current_hz on GitHub">pkg/audio/dsp/synth/formant.blood ↗</a></div>

```blood sig
pub fn audio.VocalVoice.current_hz(v: VocalVoice) -> f32
```

Instantaneous center pitch in Hz including glide and vibrato, before stereo detuning.

<div class="ref-item" id="audio-VocalVoice-new" data-of="audio.VocalVoice"><a class="ref-name" href="#audio-VocalVoice-new">audio.VocalVoice.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/formant.blood#L429" target="_blank" rel="noopener" title="audio.VocalVoice.new on GitHub">pkg/audio/dsp/synth/formant.blood ↗</a></div>

```blood sig
pub fn audio.VocalVoice.new() -> VocalVoice
```

<div class="ref-item" id="audio-VocalVoice-new_part" data-of="audio.VocalVoice"><a class="ref-name" href="#audio-VocalVoice-new_part">audio.VocalVoice.new_part</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/formant.blood#L447" target="_blank" rel="noopener" title="audio.VocalVoice.new_part on GitHub">pkg/audio/dsp/synth/formant.blood ↗</a></div>

```blood sig
pub fn audio.VocalVoice.new_part(part: VoicePart) -> VocalVoice
```

Creates an idle `VocalVoice` configured for 5-formant SATB `part`.

<div class="ref-item" id="audio-VocalVoice-reset" data-of="audio.VocalVoice"><a class="ref-name" href="#audio-VocalVoice-reset">audio.VocalVoice.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/formant.blood#L434" target="_blank" rel="noopener" title="audio.VocalVoice.reset on GitHub">pkg/audio/dsp/synth/formant.blood ↗</a></div>

```blood sig
pub fn audio.VocalVoice.reset(mut v: VocalVoice)
```

Silences the voice and resets its filter and playback state without allocating.

<div class="ref-item" id="audio-VocalVoice-set_breath_tilt" data-of="audio.VocalVoice"><a class="ref-name" href="#audio-VocalVoice-set_breath_tilt">audio.VocalVoice.set_breath_tilt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/formant.blood#L484" target="_blank" rel="noopener" title="audio.VocalVoice.set_breath_tilt on GitHub">pkg/audio/dsp/synth/formant.blood ↗</a></div>

```blood sig
pub fn audio.VocalVoice.set_breath_tilt(mut v: VocalVoice, tilt: f32)
```

Adjusts the 5-formant aspiration breath-noise brightness tilt (`0.0` warm ~2.4 kHz .. `1.0`
airy ~8.2 kHz).

<div class="ref-item" id="audio-VocalVoice-set_part" data-of="audio.VocalVoice"><a class="ref-name" href="#audio-VocalVoice-set_part">audio.VocalVoice.set_part</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/formant.blood#L477" target="_blank" rel="noopener" title="audio.VocalVoice.set_part on GitHub">pkg/audio/dsp/synth/formant.blood ↗</a></div>

```blood sig
pub fn audio.VocalVoice.set_part(mut v: VocalVoice, part: Option<VoicePart>)
```

Selects a 5-formant SATB `VoicePart` (`.Some(part)`) or the 3-formant default (`.None`).
Persists across subsequent `trigger` calls; updates targets smoothly if the voice is active.

<div class="ref-item" id="audio-VocalVoice-step" data-of="audio.VocalVoice"><a class="ref-name" href="#audio-VocalVoice-step">audio.VocalVoice.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/formant.blood#L610" target="_blank" rel="noopener" title="audio.VocalVoice.step on GitHub">pkg/audio/dsp/synth/formant.blood ↗</a></div>

```blood sig
pub fn audio.VocalVoice.step(mut v: VocalVoice) -> (f32, f32)
```

Steps one stereo sample `(l, r)` from `VocalVoice` (zero-allocation).

<div class="ref-item" id="audio-VocalVoice-trigger" data-of="audio.VocalVoice"><a class="ref-name" href="#audio-VocalVoice-trigger">audio.VocalVoice.trigger</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/formant.blood#L496" target="_blank" rel="noopener" title="audio.VocalVoice.trigger on GitHub">pkg/audio/dsp/synth/formant.blood ↗</a></div>

```blood sig
pub fn audio.VocalVoice.trigger(mut v: VocalVoice, freq_hz: f32, dur_frames: u64, vel: f32, pan: f32, vowel: Vowel, vowel_end: Vowel, morph: f32, attack_ms: f32, release_ms: f32, breath: f32, bright: f32, vib_cents: f32, vib_hz: f32, detune_cents: f32, glide_st: f32, glide_ms: f32, room: f32, seed: u64)
```

</div>

<div class="ref-item" id="audio-WarmSubOsc"><a class="ref-name" href="#audio-WarmSubOsc">audio.WarmSubOsc</a><a class="ref-of" href="#of-audio-WarmSubOsc">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/osc.blood#L156" target="_blank" rel="noopener" title="audio.WarmSubOsc on GitHub">pkg/audio/dsp/osc.blood ↗</a></div>

```blood sig
pub struct audio.WarmSubOsc
```

Phase-locked warm sub-bass oscillator: fundamental sine + 2nd & 3rd upper harmonics + subtle
PolyBLEP saw edge + fast pitch-punch envelope so D1 (36.7 Hz) translates on laptop speakers.

<div class="ref-members" id="of-audio-WarmSubOsc">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-WarmSubOsc-current_hz" data-of="audio.WarmSubOsc"><a class="ref-name" href="#audio-WarmSubOsc-current_hz">audio.WarmSubOsc.current_hz</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/osc.blood#L242" target="_blank" rel="noopener" title="audio.WarmSubOsc.current_hz on GitHub">pkg/audio/dsp/osc.blood ↗</a></div>

```blood sig
pub fn audio.WarmSubOsc.current_hz(sub: WarmSubOsc) -> f32
```

Pitch the phase accumulator is advancing at right now (glide and punch knock included).

<div class="ref-item" id="audio-WarmSubOsc-new" data-of="audio.WarmSubOsc"><a class="ref-name" href="#audio-WarmSubOsc-new">audio.WarmSubOsc.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/osc.blood#L171" target="_blank" rel="noopener" title="audio.WarmSubOsc.new on GitHub">pkg/audio/dsp/osc.blood ↗</a></div>

```blood sig
pub fn audio.WarmSubOsc.new() -> WarmSubOsc
```

<div class="ref-item" id="audio-WarmSubOsc-set_tight" data-of="audio.WarmSubOsc"><a class="ref-name" href="#audio-WarmSubOsc-set_tight">audio.WarmSubOsc.set_tight</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/osc.blood#L178" target="_blank" rel="noopener" title="audio.WarmSubOsc.set_tight on GitHub">pkg/audio/dsp/osc.blood ↗</a></div>

```blood sig
pub fn audio.WarmSubOsc.set_tight(mut sub: WarmSubOsc, tight: f32)
```

Precomputes the release coefficient for the `tight` macro (a control-quantum constant).

<div class="ref-item" id="audio-WarmSubOsc-step" data-of="audio.WarmSubOsc"><a class="ref-name" href="#audio-WarmSubOsc-step">audio.WarmSubOsc.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/osc.blood#L203" target="_blank" rel="noopener" title="audio.WarmSubOsc.step on GitHub">pkg/audio/dsp/osc.blood ↗</a></div>

```blood sig
pub fn audio.WarmSubOsc.step(mut sub: WarmSubOsc, warm: f32) -> f32
```

<div class="ref-item" id="audio-WarmSubOsc-trigger" data-of="audio.WarmSubOsc"><a class="ref-name" href="#audio-WarmSubOsc-trigger">audio.WarmSubOsc.trigger</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/osc.blood#L184" target="_blank" rel="noopener" title="audio.WarmSubOsc.trigger on GitHub">pkg/audio/dsp/osc.blood ↗</a></div>

```blood sig
pub fn audio.WarmSubOsc.trigger(mut sub: WarmSubOsc, target_hz_in: f32, vel: f32, dur_frames: u64, glide_ms: f32, punch: f32)
```

</div>

<div class="ref-item" id="audio-WavClip"><a class="ref-name" href="#audio-WavClip">audio.WavClip</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/buffer.blood#L28" target="_blank" rel="noopener" title="audio.WavClip on GitHub">pkg/audio/core/buffer.blood ↗</a></div>

```blood sig
pub struct audio.WavClip { sample_rate: u32, source_channels: u16, bits_per_sample: u16, samples: std.Vec<f32> }
```

Mono clip with source format metadata. PCM is normalized; finite float samples retain their range.

<div class="ref-item" id="audio-YinDetector"><a class="ref-name" href="#audio-YinDetector">audio.YinDetector</a><a class="ref-of" href="#of-audio-YinDetector">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/vocoder.blood#L23" target="_blank" rel="noopener" title="audio.YinDetector on GitHub">pkg/audio/dsp/speech/vocoder.blood ↗</a></div>

```blood sig
pub struct audio.YinDetector { sample_rate: u32, window: u64, tau_min: u64, tau_max: u64, threshold: f32, cmndf: std.Vec<f32> }
```

YIN fundamental estimator (de Cheveigné & Kawahara 2002): squared-difference function,
cumulative-mean normalization, absolute threshold and parabolic lag interpolation. `new`
allocates the lag table once; `detect` allocates nothing.

<div class="ref-members" id="of-audio-YinDetector">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-YinDetector-detect" data-of="audio.YinDetector"><a class="ref-name" href="#audio-YinDetector-detect">audio.YinDetector.detect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/vocoder.blood#L64" target="_blank" rel="noopener" title="audio.YinDetector.detect on GitHub">pkg/audio/dsp/speech/vocoder.blood ↗</a></div>

```blood sig
pub fn audio.YinDetector.detect(mut d: YinDetector, x: [f32]) -> Option<PitchReading>
```

Estimates the fundamental of `x[0, span)`. `.None` when `x` is shorter than `YinDetector.span`,
silent, aperiodic, or not finite.

<div class="ref-item" id="audio-YinDetector-new" data-of="audio.YinDetector"><a class="ref-name" href="#audio-YinDetector-new">audio.YinDetector.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/vocoder.blood#L34" target="_blank" rel="noopener" title="audio.YinDetector.new on GitHub">pkg/audio/dsp/speech/vocoder.blood ↗</a></div>

```blood sig
pub fn audio.YinDetector.new(sample_rate: u32, min_hz: f32, max_hz: f32, window: u64) -> YinDetector
```

A detector for fundamentals in `[min_hz, max_hz]` integrating `window` samples (at least one
longest period). `sample_rate == 0` means 48 kHz.

<div class="ref-item" id="audio-YinDetector-span" data-of="audio.YinDetector"><a class="ref-name" href="#audio-YinDetector-span">audio.YinDetector.span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/vocoder.blood#L58" target="_blank" rel="noopener" title="audio.YinDetector.span on GitHub">pkg/audio/dsp/speech/vocoder.blood ↗</a></div>

```blood sig
pub fn audio.YinDetector.span(d: YinDetector) -> u64
```

Samples `detect` reads from the start of its slice.

</div>


## Enums

<div class="ref-item" id="audio-AdsrStage"><a class="ref-name" href="#audio-AdsrStage">audio.AdsrStage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_presets.blood#L371" target="_blank" rel="noopener" title="audio.AdsrStage on GitHub">pkg/audio/dsp/synth/analog_presets.blood ↗</a></div>

```blood sig
pub enum audio.AdsrStage { Idle, Attack, Decay, Sustain, Release }
```

Stage of an exponential `AdsrEnv`.

<div class="ref-item" id="audio-AutoCurve"><a class="ref-name" href="#audio-AutoCurve">audio.AutoCurve</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/automation.blood#L46" target="_blank" rel="noopener" title="audio.AutoCurve on GitHub">pkg/audio/dsp/automation.blood ↗</a></div>

```blood sig
pub enum audio.AutoCurve { Linear, Exp, EaseIn, EaseOut, Step }
```

- `Exp`: Geometric (log-domain) ramp: equal time per octave, for cutoffs and times.
- `EaseIn`: `u^2`: slow start, fast finish (risers into a downbeat).
- `EaseOut`: `1 - (1 - u)^2`: fast start, settles (filter snaps that relax).
- `Step`: Jumps to `to` at the ramp start (a hard parameter lock).

<div class="ref-item" id="audio-AutoParam"><a class="ref-name" href="#audio-AutoParam">audio.AutoParam</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/automation.blood#L8" target="_blank" rel="noopener" title="audio.AutoParam on GitHub">pkg/audio/dsp/automation.blood ↗</a></div>

```blood sig
pub enum audio.AutoParam { ReeseCutoff, ReeseResonance, ReeseGrit, ReeseMix, ReverbSend, PitchBend, BassRelease, DuckDepth, GlassGain }
```

- `ReeseCutoff`: Reese Ladder cutoff in Hz (ramps in the log domain with `AutoCurve.Exp`).
- `ReeseResonance`: Reese Ladder resonance `0..0.95`.
- `ReeseGrit`: Reese drive into the Ladder and tape stage `0..1`.
- `ReeseMix`: Reese saw layer level against the sub `0..1.5`.
- `ReverbSend`: Multiplier on every synth reverb send (Reese, FM glass, modal) `0..2`.
- `PitchBend`: Bass pitch bend in semitones (Reese voice).
- `BassRelease`: Reese release time in milliseconds (a per-step decay lock).
- `DuckDepth`: Sidechain pump depth in dB (`-18..0`).
- `GlassGain`: Master gain on the FM glass pool `0..2`.

<div class="ref-item" id="audio-ChipDuty"><a class="ref-name" href="#audio-ChipDuty">audio.ChipDuty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/chiptune.blood#L16" target="_blank" rel="noopener" title="audio.ChipDuty on GitHub">pkg/audio/dsp/synth/chiptune.blood ↗</a></div>

```blood sig
pub enum audio.ChipDuty { Duty12, Duty25, Duty50, Duty75 }
```

- `Duty12`: `12.5%` (1/8): biting thin NES lead.
- `Duty25`: `25.0%` (1/4): classic 8-bit melody voice.
- `Duty50`: `50.0%` (1/2): hollow pure odd-harmonic square wave.
- `Duty75`: `75.0%` (3/4): inverted 25% pulse sequence.

<div class="ref-item" id="audio-ChipWave"><a class="ref-name" href="#audio-ChipWave">audio.ChipWave</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/chiptune.blood#L37" target="_blank" rel="noopener" title="audio.ChipWave on GitHub">pkg/audio/dsp/synth/chiptune.blood ↗</a></div>

```blood sig
pub enum audio.ChipWave { Pulse, Triangle, Noise, NoiseMetallic }
```

- `NoiseMetallic`: NES 2A03 mode-1 short-loop LFSR (`bit0 ^ bit6`, exact 93-step metallic tonal buzz!).

<div class="ref-item" id="audio-ChokeGroup"><a class="ref-name" href="#audio-ChokeGroup">audio.ChokeGroup</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/drums.blood#L65" target="_blank" rel="noopener" title="audio.ChokeGroup on GitHub">pkg/audio/dsp/synth/drums.blood ↗</a></div>

```blood sig
pub enum audio.ChokeGroup { Hats, Kick }
```

Mutual-exclusion choke group for drum pads (2.5 ms linear fade on retrigger).

<div class="ref-item" id="audio-DeclickStrength"><a class="ref-name" href="#audio-DeclickStrength">audio.DeclickStrength</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/declick.blood#L7" target="_blank" rel="noopener" title="audio.DeclickStrength on GitHub">pkg/audio/dsp/speech/declick.blood ↗</a></div>

```blood sig
pub enum audio.DeclickStrength { Gentle, Balanced, Strong }
```

Detection sensitivity and wet/dry blend strength for `declick`.

<div class="ref-item" id="audio-EnsembleMode"><a class="ref-name" href="#audio-EnsembleMode">audio.EnsembleMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/modfx.blood#L18" target="_blank" rel="noopener" title="audio.EnsembleMode on GitHub">pkg/audio/dsp/fx/modfx.blood ↗</a></div>

```blood sig
pub enum audio.EnsembleMode { Solina, JunoI, JunoII, Custom }
```

Operating mode preset for `EnsembleChorus`.

- `Solina`: Classic 3-phase string-machine ensemble: slow `0.6 Hz` drift + `6.0 Hz` fast shimmer.
- `JunoI`: Gentle warm chorus (`0.51 Hz` slow sweep, minimal fast shimmer).
- `JunoII`: Deeper chorus (`0.86 Hz` slow sweep, wider stereo sweep).
- `Custom`: Custom user-configured rates, depths, and BBD cutoff.

<div class="ref-item" id="audio-FmAlgo"><a class="ref-name" href="#audio-FmAlgo">audio.FmAlgo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/fm.blood#L9" target="_blank" rel="noopener" title="audio.FmAlgo on GitHub">pkg/audio/dsp/synth/fm.blood ↗</a></div>

```blood sig
pub enum audio.FmAlgo { TwoTwo, ThreeToOne, Stack4, Additive4 }
```

- `TwoTwo`: `[Op2 -> Op1]` (left-leaning) + `[Op4 -> Op3]` (right-leaning): lush stereo glassy pluck.
- `ThreeToOne`: `(Op2 + Op3 + Op4) -> Op1`: crystalline multi-ratio bell / metallic transient.
- `Stack4`: `Op4 -> Op3 -> Op2 -> Op1`: deep cascaded woody/metallic Operator stack.
- `Additive4`: Pure 4-partial additive harmonic organ/chime.

<div class="ref-item" id="audio-LfoShape"><a class="ref-name" href="#audio-LfoShape">audio.LfoShape</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_presets.blood#L7" target="_blank" rel="noopener" title="audio.LfoShape on GitHub">pkg/audio/dsp/synth/analog_presets.blood ↗</a></div>

```blood sig
pub enum audio.LfoShape { Sine, Tri, SampleHold }
```

Low-frequency oscillator waveform for `AnalogPolySynth` modulation routing.

- `Sine`: Smooth sinusoidal modulation (classic vibrato, slow filter motion).
- `Tri`: Linear triangle modulation (classic Juno PWM and filter sweep).
- `SampleHold`: Stepped sample-and-hold latched once per LFO cycle from the voice's deterministic PRNG.

<div class="ref-item" id="audio-ModalMaterial"><a class="ref-name" href="#audio-ModalMaterial">audio.ModalMaterial</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/modal.blood#L6" target="_blank" rel="noopener" title="audio.ModalMaterial on GitHub">pkg/audio/dsp/synth/modal.blood ↗</a></div>

```blood sig
pub enum audio.ModalMaterial { Wood, Glass, Metal, Membrane, Bell }
```

- `Bell`: Inharmonic cast cathedral / tubular bell (`1.0, 2.0, 2.4, 3.0, 4.2, 5.4, ...`) with long metallic ring.

<div class="ref-item" id="audio-OscShape"><a class="ref-name" href="#audio-OscShape">audio.OscShape</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/osc.blood#L7" target="_blank" rel="noopener" title="audio.OscShape on GitHub">pkg/audio/dsp/osc.blood ↗</a></div>

```blood sig
pub enum audio.OscShape { Sine, Saw, Pulse, Tri }
```

<div class="ref-item" id="audio-PadRole"><a class="ref-name" href="#audio-PadRole">audio.PadRole</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/drums.blood#L10" target="_blank" rel="noopener" title="audio.PadRole on GitHub">pkg/audio/dsp/synth/drums.blood ↗</a></div>

```blood sig
pub enum audio.PadRole { Kick, ClosedHat, OpenHat, Rim, Clap, FoleyFlip, FoleyLock, FoleySwitch, FoleyRatchet, FoleyTick, FoleySlide, FoleyWave, FoleyThock, FoleyShutter, FoleySwoosh, FoleyRoll }
```

<div class="ref-item" id="audio-PadSynthKind"><a class="ref-name" href="#audio-PadSynthKind">audio.PadSynthKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/drums.blood#L51" target="_blank" rel="noopener" title="audio.PadSynthKind on GitHub">pkg/audio/dsp/synth/drums.blood ↗</a></div>

```blood sig
pub enum audio.PadSynthKind { None, AnalogKick, MetallicHatClosed, MetallicHatOpen, TactileRim, MicroClap, ModalWood, ModalMetal, ModalGlass }
```

<div class="ref-item" id="audio-ScaleKind"><a class="ref-name" href="#audio-ScaleKind">audio.ScaleKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/harmony.blood#L8" target="_blank" rel="noopener" title="audio.ScaleKind on GitHub">pkg/audio/core/harmony.blood ↗</a></div>

```blood sig
pub enum audio.ScaleKind { Minor, Major, Dorian, Pentatonic, Phrygian, Locrian, HarmonicMinor, Diminished }
```

- `Phrygian`: `b2` minor: the half-step rub above the root (`D -> Eb`).
- `Locrian`: `b2` + `b5`: diminished tonic triad, the darkest diatonic mode (`D Eb F G Ab Bb C`).
- `HarmonicMinor`: Minor with a raised leading tone (`C# -> D`).
- `Diminished`: 8-note half-whole octatonic (`D Eb F F# G# A B C`): symmetric, unresolved, menacing.

<div class="ref-item" id="audio-ScheduledEvent"><a class="ref-name" href="#audio-ScheduledEvent">audio.ScheduledEvent</a><a class="ref-of" href="#of-audio-ScheduledEvent">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/events.blood#L9" target="_blank" rel="noopener" title="audio.ScheduledEvent on GitHub">pkg/audio/dsp/events.blood ↗</a></div>

```blood sig
pub enum audio.ScheduledEvent { Drum { frame: u64, pad_role: PadRole, vel: f32, pan: std.Option<f32>, pitch_st: f32, tight: f32, warm: f32, grit: f32, room: f32, punch: f32, bright: f32, seed: u64 }, Drum.pan std.Option<f32>, SubBass { frame: u64, dur_frames: u64, freq_hz: f32, vel: f32, glide_ms: f32, tight: f32, warm: f32, grit: f32, punch: f32, bright: f32 }, FmPluck { frame: u64, fm_algo: FmAlgo, freq_hz: f32, vel: f32, pan: f32, tight: f32, warm: f32, room: f32, bright: f32, attack_ms: f32, decay_mul: f32, detune_cents: f32, glide_st: f32, glide_ms: f32 }, ModalHit { frame: u64, modal_mat: ModalMaterial, freq_hz: f32, vel: f32, pan: f32, tight: f32, bright: f32, room: f32, seed: u64 }, RiserStart { frame: u64, dur_frames: u64, vel: f32, bright: f32, seed: u64 }, SidechainPulse { frame: u64, vel: f32 }, Reese { frame: u64, dur_frames: u64, freq_hz: f32, vel: f32, glide_ms: f32, room: f32, reese: ReeseTone, attack_ms: f32, release_ms: f32, dive_oct: f32 }, Automate { frame: u64, dur_frames: u64, param: AutoParam, from: std.Option<f32>, to: f32, curve: AutoCurve }, Automate.from std.Option<f32>, ReverseSwell { frame: u64, spec: SwellSpec, slot: std.Option<u32> }, ReverseSwell.slot std.Option<u32>, CinemaBoom { frame: u64, freq_hz: f32, vel: f32, decay_ms: f32, punch: f32, grit: f32, room: f32, seed: u64 }, Braam { frame: u64, dur_frames: u64, freq_hz: f32, vel: f32, swell_ms: f32, grit: f32, dissonant_st: f32, room: f32 }, Vocal { frame: u64, dur_frames: u64, freq_hz: f32, vel: f32, pan: f32, vowel: Vowel, vowel_end: Vowel, morph: f32, attack_ms: f32, release_ms: f32, breath: f32, bright: f32, vib_cents: f32, vib_hz: f32, detune_cents: f32, glide_st: f32, glide_ms: f32, room: f32, seed: u64 }, StringPluck { frame: u64, freq_hz: f32, vel: f32, pan: f32, damping: f32, pick_pos: f32, bright: f32, room: f32, seed: u64 }, Chip { frame: u64, dur_frames: u64, wave: ChipWave, duty: ChipDuty, freq_hz: f32, vel: f32, pan: f32, arp_hz: f32, arp_st1: f32, arp_st2: f32, attack_ms: f32, decay_ms: f32, sustain: f32, release_ms: f32, glide_st: f32, glide_ms: f32, room: f32, seed: u64 } }
```

- `Drum.pan std.Option<f32>`: Absent uses the drum pad default; `.Some(0.0)` explicitly centers the hit.
- `Automate.from std.Option<f32>`: Absent starts from the lane's current value (falling back to the rack on first touch).
- `ReverseSwell.slot std.Option<u32>`: Populated by `Studio.set_events` once the swell is pre-rendered into `SwellBank`.

<div class="ref-members" id="of-audio-ScheduledEvent">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-ScheduledEvent-frame" data-of="audio.ScheduledEvent"><a class="ref-name" href="#audio-ScheduledEvent-frame">audio.ScheduledEvent.frame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/events.blood#L178" target="_blank" rel="noopener" title="audio.ScheduledEvent.frame on GitHub">pkg/audio/dsp/events.blood ↗</a></div>

```blood sig
pub fn audio.ScheduledEvent.frame(ev: ScheduledEvent) -> u64
```

Sample frame at which `ev` fires.

</div>

<div class="ref-item" id="audio-sfx-FoleyLevel"><a class="ref-name" href="#audio-sfx-FoleyLevel">audio.sfx.FoleyLevel</a><a class="ref-of" href="#of-audio-sfx-FoleyLevel">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/foley.blood#L11" target="_blank" rel="noopener" title="audio.sfx.FoleyLevel on GitHub">pkg/audio/sfx/foley.blood ↗</a></div>

```blood sig
pub enum audio.sfx.FoleyLevel { Hero, Accent, Tactile, Shimmer, Bed }
```

The role a sound plays in the mix, from the focal hit down to the room bed.

- `Hero`: The primary hit the beat lands on.
- `Accent`: Secondary impacts and stamps.
- `Tactile`: Keys, ticks and taps.
- `Shimmer`: Glints, chimes and air.
- `Bed`: Long washes and beds.

<div class="ref-members" id="of-audio-sfx-FoleyLevel">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="audio-sfx-FoleyLevel-gain" data-of="audio.sfx.FoleyLevel"><a class="ref-name" href="#audio-sfx-FoleyLevel-gain">audio.sfx.FoleyLevel.gain</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/foley.blood#L28" target="_blank" rel="noopener" title="audio.sfx.FoleyLevel.gain on GitHub">pkg/audio/sfx/foley.blood ↗</a></div>

```blood sig
pub fn audio.sfx.FoleyLevel.gain(lvl: FoleyLevel) -> f64
```

The calibrated linear gain of `lvl` (`Hero 0.30` .. `Bed 0.08`).

</div>

<div class="ref-item" id="audio-sfx-ModalMaterial"><a class="ref-name" href="#audio-sfx-ModalMaterial">audio.sfx.ModalMaterial</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/modal.blood#L11" target="_blank" rel="noopener" title="audio.sfx.ModalMaterial on GitHub">pkg/audio/sfx/modal.blood ↗</a></div>

```blood sig
pub enum audio.sfx.ModalMaterial { Wood, Glass, Metal, Bell, Felt }
```

Physical surface material for 8-mode modal resonator foley synthesis (`Track.strike`).

<div class="ref-item" id="audio-SfzCurve"><a class="ref-name" href="#audio-SfzCurve">audio.SfzCurve</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/sfz.blood#L28" target="_blank" rel="noopener" title="audio.SfzCurve on GitHub">pkg/audio/sample/sfz.blood ↗</a></div>

```blood sig
pub enum audio.SfzCurve { Power, Gain }
```

Crossfade taper curve (`xf_velcurve` and `xf_cccurve`).

- `Power`: Constant-power `sin(t * pi / 2)` fade-in / `cos(t * pi / 2)` fade-out (C1-smooth at edges).
- `Gain`: Linear amplitude ramp `t` / `1 - t`.

<div class="ref-item" id="audio-SfzEnvStage"><a class="ref-name" href="#audio-SfzEnvStage">audio.SfzEnvStage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/voice.blood#L23" target="_blank" rel="noopener" title="audio.SfzEnvStage on GitHub">pkg/audio/sample/voice.blood ↗</a></div>

```blood sig
pub enum audio.SfzEnvStage { Delay, Attack, Hold, Decay, Sustain, Release }
```

Stage of a voice's DAHDSR amplitude envelope.

<div class="ref-item" id="audio-SfzLoopMode"><a class="ref-name" href="#audio-SfzLoopMode">audio.SfzLoopMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/sfz.blood#L24" target="_blank" rel="noopener" title="audio.SfzLoopMode on GitHub">pkg/audio/sample/sfz.blood ↗</a></div>

```blood sig
pub enum audio.SfzLoopMode { NoLoop, OneShot, LoopContinuous, LoopSustain }
```

Playback loop policy for an SFZ region (`loop_mode`).

<div class="ref-item" id="audio-SfzOffMode"><a class="ref-name" href="#audio-SfzOffMode">audio.SfzOffMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/sfz.blood#L37" target="_blank" rel="noopener" title="audio.SfzOffMode on GitHub">pkg/audio/sample/sfz.blood ↗</a></div>

```blood sig
pub enum audio.SfzOffMode { Fast, Normal }
```

How an active voice responds when silenced by a matching `off_by` choke group (`off_mode`).

- `Fast`: Smooth 5 ms linear fade to silence.
- `Normal`: Normal `ampeg_release` envelope tail.

<div class="ref-item" id="audio-SfzSection"><a class="ref-name" href="#audio-SfzSection">audio.SfzSection</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/sfz.blood#L186" target="_blank" rel="noopener" title="audio.SfzSection on GitHub">pkg/audio/sample/sfz.blood ↗</a></div>

```blood sig
enum audio.SfzSection { None, Control, Global, Master, Group, Region, Other }
```

<div class="ref-item" id="audio-SvfMode"><a class="ref-name" href="#audio-SvfMode">audio.SvfMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L10" target="_blank" rel="noopener" title="audio.SvfMode on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub enum audio.SvfMode { LowPass, BandPass, HighPass, Notch }
```

<div class="ref-item" id="audio-SyncAnchor"><a class="ref-name" href="#audio-SyncAnchor">audio.SyncAnchor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/foley_sync.blood#L11" target="_blank" rel="noopener" title="audio.SyncAnchor on GitHub">pkg/audio/core/foley_sync.blood ↗</a></div>

```blood sig
pub enum audio.SyncAnchor { Onset, Peak }
```

The moment of a clip's loudest transient that is synced to a beat.

- `Onset`: The first sample of the transient reaching -20 dB of its peak sample.
- `Peak`: The transient's largest-magnitude sample.

<div class="ref-item" id="audio-VoicePart"><a class="ref-name" href="#audio-VoicePart">audio.VoicePart</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/formant.blood#L209" target="_blank" rel="noopener" title="audio.VoicePart on GitHub">pkg/audio/dsp/synth/formant.blood ↗</a></div>

```blood sig
pub enum audio.VoicePart { Soprano, Alto, Tenor, Bass }
```

Choral SATB voice part selecting calibrated 5-formant (F1–F5) tables with the 2.8–4.2 kHz
singer's formant presence and air cluster.

<div class="ref-item" id="audio-Vowel"><a class="ref-name" href="#audio-Vowel">audio.Vowel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/formant.blood#L17" target="_blank" rel="noopener" title="audio.Vowel on GitHub">pkg/audio/dsp/synth/formant.blood ↗</a></div>

```blood sig
pub enum audio.Vowel { A, E, I, O, U }
```


## Functions

<div class="ref-item" id="audio-analyze_critic"><a class="ref-name" href="#audio-analyze_critic">audio.analyze_critic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/verify/critic.blood#L290" target="_blank" rel="noopener" title="audio.analyze_critic on GitHub">pkg/audio/verify/critic.blood ↗</a></div>

```blood sig
pub fn audio.analyze_critic(buf: Buffer, bar_frames: u64) -> CriticReport
```

Measures the silent-critic loop metrics over whole bars of `bar_frames`. A non-finite sample leaves
every metric unmeasured (`NaN`, `.None`, `0`).

<div class="ref-item" id="audio-analyze_qa"><a class="ref-name" href="#audio-analyze_qa">audio.analyze_qa</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/verify/qa.blood#L265" target="_blank" rel="noopener" title="audio.analyze_qa on GitHub">pkg/audio/verify/qa.blood ↗</a></div>

```blood sig
pub fn audio.analyze_qa(buf: Buffer, target_lufs: f32, lufs_tol: f32, max_dbtp: f32) -> QaReport
```

Evaluates all signal-level QA metrics on one-shot `buf` against studio targets (`target_lufs ± lufs_tol`, `<= max_dbtp`).

<div class="ref-item" id="audio-analyze_qa_loop"><a class="ref-name" href="#audio-analyze_qa_loop">audio.analyze_qa_loop</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/verify/qa.blood#L69" target="_blank" rel="noopener" title="audio.analyze_qa_loop on GitHub">pkg/audio/verify/qa.blood ↗</a></div>

```blood sig
pub fn audio.analyze_qa_loop(buf: Buffer, target_lufs: f32, lufs_tol: f32, max_dbtp: f32, max_seam_delta: Option<f32>) -> QaReport
```

Evaluates signal-level QA, optionally checking the wrap step against a seam limit.
With `.None`, a valid one-shot satisfies the seam check without measuring a wrap click.
Non-finite samples fail QA before entering the loudness meter or the FFT.

<div class="ref-item" id="audio-apply_true_peak_limiter"><a class="ref-name" href="#audio-apply_true_peak_limiter">audio.apply_true_peak_limiter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/dynamics.blood#L613" target="_blank" rel="noopener" title="audio.apply_true_peak_limiter on GitHub">pkg/audio/dsp/dynamics.blood ↗</a></div>

```blood sig
pub fn audio.apply_true_peak_limiter(raw: [f32], mut dst: Vec<f32>, sr: u32, mul: f64, lim_ceil: f64)
```

Zero-allocation 192-sample lookahead C1-smoothed 4x true-peak brickwall limiter into `dst`.

<div class="ref-item" id="audio-attack_loss_db"><a class="ref-name" href="#audio-attack_loss_db">audio.attack_loss_db</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/verify/critic.blood#L284" target="_blank" rel="noopener" title="audio.attack_loss_db on GitHub">pkg/audio/verify/critic.blood ↗</a></div>

```blood sig
pub fn audio.attack_loss_db(dry: Buffer, wet: Buffer) -> Option<f32>
```

Attack contrast `dry` keeps and `wet` (the same hit after saturation, clipping or limiting) lost,
in dB: `0` when processing left the attack alone, positive when it flattened it.

<div class="ref-item" id="audio-cdiv_f64"><a class="ref-name" href="#audio-cdiv_f64">audio.cdiv_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/saturate.blood#L176" target="_blank" rel="noopener" title="audio.cdiv_f64 on GitHub">pkg/audio/dsp/fx/saturate.blood ↗</a></div>

```blood sig
pub fn audio.cdiv_f64(a: (f64, f64), b: (f64, f64)) -> (f64, f64)
```

<div class="ref-item" id="audio-chord_fan"><a class="ref-name" href="#audio-chord_fan">audio.chord_fan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/score.blood#L333" target="_blank" rel="noopener" title="audio.chord_fan on GitHub">pkg/audio/score/score.blood ↗</a></div>

```blood sig
pub fn audio.chord_fan(at_ns: u64, count: u8, vel: f32, stagger_ms: f32, vel_scale: f32, vel_drop: f32) -> Vec<ChordFan>
```

Fans a chord into `count` partials, each `stagger_ms` after the last with velocity tapered
`vel * (vel_scale - vel_drop * i)`, so the outer voices sit under the root.

<div class="ref-item" id="audio-clamp_f32"><a class="ref-name" href="#audio-clamp_f32">audio.clamp_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/fast_math.blood#L11" target="_blank" rel="noopener" title="audio.clamp_f32 on GitHub">pkg/audio/core/fast_math.blood ↗</a></div>

```blood sig
pub fn audio.clamp_f32(x: f32, lo: f32, hi: f32) -> f32
```

<div class="ref-item" id="audio-clamp_f64"><a class="ref-name" href="#audio-clamp_f64">audio.clamp_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/fast_math.blood#L21" target="_blank" rel="noopener" title="audio.clamp_f64 on GitHub">pkg/audio/core/fast_math.blood ↗</a></div>

```blood sig
pub fn audio.clamp_f64(x: f64, lo: f64, hi: f64) -> f64
```

<div class="ref-item" id="audio-cluster_detune_cents"><a class="ref-name" href="#audio-cluster_detune_cents">audio.cluster_detune_cents</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/harmony.blood#L175" target="_blank" rel="noopener" title="audio.cluster_detune_cents on GitHub">pkg/audio/core/harmony.blood ↗</a></div>

```blood sig
pub fn audio.cluster_detune_cents(i: u64, spread_cents: f32) -> f32
```

Deterministic micro-detune in cents for voice `i` of a cluster (`+s, -s, +0.6s, -0.6s`), so stacked
partials beat slowly instead of locking into a clean chord.

<div class="ref-item" id="audio-cmul_f64"><a class="ref-name" href="#audio-cmul_f64">audio.cmul_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/saturate.blood#L170" target="_blank" rel="noopener" title="audio.cmul_f64 on GitHub">pkg/audio/dsp/fx/saturate.blood ↗</a></div>

```blood sig
pub fn audio.cmul_f64(a: (f64, f64), b: (f64, f64)) -> (f64, f64)
```

<div class="ref-item" id="audio-db_to_lin"><a class="ref-name" href="#audio-db_to_lin">audio.db_to_lin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/buffer.blood#L71" target="_blank" rel="noopener" title="audio.db_to_lin on GitHub">pkg/audio/core/buffer.blood ↗</a></div>

```blood sig
pub fn audio.db_to_lin(db: f32) -> f32
```

Decibels to linear amplitude (`10^(db / 20)`).

<div class="ref-item" id="audio-declick"><a class="ref-name" href="#audio-declick">audio.declick</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/declick.blood#L186" target="_blank" rel="noopener" title="audio.declick on GitHub">pkg/audio/dsp/speech/declick.blood ↗</a></div>

```blood sig
pub fn audio.declick(mut pcm: [f32], sample_rate: u32, strength: DeclickStrength) -> Option<u64>
```

Repairs normalized mono PCM in place at `16_000` or `48_000` Hz. Returns the number of
patches applied, or `.None` without mutation for unsupported rates. The first and last
15 ms are not searched for peaks because both flanks are required for a decision.

<div class="ref-item" id="audio-decode_wav"><a class="ref-name" href="#audio-decode_wav">audio.decode_wav</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/buffer.blood#L381" target="_blank" rel="noopener" title="audio.decode_wav on GitHub">pkg/audio/core/buffer.blood ↗</a></div>

```blood sig
pub fn audio.decode_wav(data: [u8]) -> Buffer fails { Error }
```

Decodes a RIFF/WAVE byte slice to an interleaved stereo `Buffer` (mono duplicates both
channels). Accepts mono or stereo 8/16/24/32-bit PCM, 32-bit float, and
`WAVE_FORMAT_EXTENSIBLE` (with `cbSize >= 22` fitting inside `fmt ` and
`wValidBitsPerSample <= wBitsPerSample`, decoding left-aligned samples at container width).
Rejects headers where `nBlockAlign != nChannels * (wBitsPerSample / 8)`. Accepts streamed WAVs
whose `RIFF` and `data` sizes are both `0xFFFFFFFF`, reading remaining bytes to EOF and failing
if they are not frame-aligned, and accepts an odd-length final chunk ending at EOF without a
trailing RIFF pad byte. Multi-channel input uses `decode_wav_mono`. Keeps the file's
sample rate.

<div class="ref-item" id="audio-decode_wav_mono"><a class="ref-name" href="#audio-decode_wav_mono">audio.decode_wav_mono</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/buffer.blood#L418" target="_blank" rel="noopener" title="audio.decode_wav_mono on GitHub">pkg/audio/core/buffer.blood ↗</a></div>

```blood sig
pub fn audio.decode_wav_mono(data: [u8]) -> WavClip fails { Error }
```

Decodes a RIFF/WAVE byte slice into a mono `WavClip`, averaging all source channels equally.
Accepts any non-zero channel count with 8/16/24/32-bit PCM or 32-bit float, including
`WAVE_FORMAT_EXTENSIBLE` with a valid PCM or IEEE-float subformat GUID, `cbSize >= 22` fitting
inside `fmt `, and `wValidBitsPerSample <= wBitsPerSample` (decoded at container width, which is
reported in `bits_per_sample`). Rejects headers where
`nBlockAlign != nChannels * (wBitsPerSample / 8)` (including products exceeding `u16`). Accepts
streamed WAVs whose `RIFF` and `data` sizes are both `0xFFFFFFFF`, reading remaining bytes to
EOF and failing if they are not frame-aligned, and accepts an odd-length final chunk ending at
EOF without a trailing RIFF pad byte.

<div class="ref-item" id="audio-degree_lane"><a class="ref-name" href="#audio-degree_lane">audio.degree_lane</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/score.blood#L191" target="_blank" rel="noopener" title="audio.degree_lane on GitHub">pkg/audio/score/score.blood ↗</a></div>

```blood sig
pub fn audio.degree_lane(sc: Score, bar_start: u32, bar_end: u32, steps: str, vels: str) -> Vec<LaneHit>
```

Scans a `'1'..'9'`/`'~'`/`'.'` degree lane across `[bar_start..=bar_end]`, resolving every onset's
hold length once for `Score.bass` and `Score.reese`.

<div class="ref-item" id="audio-denorm_bias4"><a class="ref-name" href="#audio-denorm_bias4">audio.denorm_bias4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/fast_math.blood#L31" target="_blank" rel="noopener" title="audio.denorm_bias4 on GitHub">pkg/audio/core/fast_math.blood ↗</a></div>

```blood sig
pub fn audio.denorm_bias4() -> simd<f32, 4>
```

Small additive DC bias (`+1.0e-18`) injected once per 64-frame quantum into recursive SIMD lanes.

<div class="ref-item" id="audio-denorm_guard"><a class="ref-name" href="#audio-denorm_guard">audio.denorm_guard</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/fast_math.blood#L26" target="_blank" rel="noopener" title="audio.denorm_guard on GitHub">pkg/audio/core/fast_math.blood ↗</a></div>

```blood sig
pub fn audio.denorm_guard(x: f32) -> f32
```

Flushes IEEE-754 subnormals (`|x| < 1e-18`) cleanly to zero.

<div class="ref-item" id="audio-duck_depth_db"><a class="ref-name" href="#audio-duck_depth_db">audio.duck_depth_db</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/dynamics.blood#L27" target="_blank" rel="noopener" title="audio.duck_depth_db on GitHub">pkg/audio/dsp/dynamics.blood ↗</a></div>

```blood sig
pub fn audio.duck_depth_db(pump_db: f32) -> f32
```

<div class="ref-item" id="audio-encode_wav_f32"><a class="ref-name" href="#audio-encode_wav_f32">audio.encode_wav_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/buffer.blood#L575" target="_blank" rel="noopener" title="audio.encode_wav_f32 on GitHub">pkg/audio/core/buffer.blood ↗</a></div>

```blood sig
pub fn audio.encode_wav_f32(buf: Buffer) -> Vec<u8> fails { Error }
```

Encodes `buf` as an interleaved stereo 32-bit IEEE float WAV without clipping finite values.
A `sample_rate` of `0` defaults to `SR`. Fails with `Error` on `NaN` or infinity.

<div class="ref-item" id="audio-encode_wav_i16"><a class="ref-name" href="#audio-encode_wav_i16">audio.encode_wav_i16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/buffer.blood#L564" target="_blank" rel="noopener" title="audio.encode_wav_i16 on GitHub">pkg/audio/core/buffer.blood ↗</a></div>

```blood sig
pub fn audio.encode_wav_i16(buf: Buffer) -> Vec<u8> fails { Error }
```

Encodes `buf` as deterministic 16-bit signed PCM WAV with fixed-seed `splitmix64` TPDF dither.

<div class="ref-item" id="audio-encode_wav_i24"><a class="ref-name" href="#audio-encode_wav_i24">audio.encode_wav_i24</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/buffer.blood#L569" target="_blank" rel="noopener" title="audio.encode_wav_i24 on GitHub">pkg/audio/core/buffer.blood ↗</a></div>

```blood sig
pub fn audio.encode_wav_i24(buf: Buffer) -> Vec<u8> fails { Error }
```

Encodes `buf` as deterministic studio 24-bit signed PCM WAV with TPDF dither.

<div class="ref-item" id="audio-encode_wav_mono_f32"><a class="ref-name" href="#audio-encode_wav_mono_f32">audio.encode_wav_mono_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/buffer.blood#L593" target="_blank" rel="noopener" title="audio.encode_wav_mono_f32 on GitHub">pkg/audio/core/buffer.blood ↗</a></div>

```blood sig
pub fn audio.encode_wav_mono_f32(samples: [f32], sample_rate: u32) -> Vec<u8> fails { Error }
```

Encodes mono `samples` as a 32-bit IEEE float WAV without clipping finite values.
A `sample_rate` of `0` defaults to `SR`. Fails with `Error` on `NaN` or infinity.

<div class="ref-item" id="audio-encode_wav_mono_i16"><a class="ref-name" href="#audio-encode_wav_mono_i16">audio.encode_wav_mono_i16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/buffer.blood#L581" target="_blank" rel="noopener" title="audio.encode_wav_mono_i16 on GitHub">pkg/audio/core/buffer.blood ↗</a></div>

```blood sig
pub fn audio.encode_wav_mono_i16(samples: [f32], sample_rate: u32) -> Vec<u8> fails { Error }
```

Encodes mono `samples` as deterministic 16-bit signed PCM WAV with fixed-seed `splitmix64` TPDF dither.
A `sample_rate` of `0` defaults to `SR`.

<div class="ref-item" id="audio-encode_wav_mono_i24"><a class="ref-name" href="#audio-encode_wav_mono_i24">audio.encode_wav_mono_i24</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/buffer.blood#L587" target="_blank" rel="noopener" title="audio.encode_wav_mono_i24 on GitHub">pkg/audio/core/buffer.blood ↗</a></div>

```blood sig
pub fn audio.encode_wav_mono_i24(samples: [f32], sample_rate: u32) -> Vec<u8> fails { Error }
```

Encodes mono `samples` as deterministic studio 24-bit signed PCM WAV with TPDF dither.
A `sample_rate` of `0` defaults to `SR`.

<div class="ref-item" id="audio-encode_wav_pcm16"><a class="ref-name" href="#audio-encode_wav_pcm16">audio.encode_wav_pcm16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/buffer.blood#L602" target="_blank" rel="noopener" title="audio.encode_wav_pcm16 on GitHub">pkg/audio/core/buffer.blood ↗</a></div>

```blood sig
pub fn audio.encode_wav_pcm16(samples: [i16], sample_rate: u32, channels: u16) -> Vec<u8> fails { Error }
```

Encodes interleaved signed 16-bit PCM `samples` (`samples.len() == frames * channels`) as a
little-endian RIFF/WAVE file verbatim, with no float conversion, clipping, or dither (preserving
the full `i16` range including `std.i16.MIN`). A `sample_rate` of `0` defaults to `SR`. Fails
with `Error` when `channels == 0`, `samples.len()` is not a multiple of `channels`, or the
WAV header limits overflow.

<div class="ref-item" id="audio-equal_power_pan"><a class="ref-name" href="#audio-equal_power_pan">audio.equal_power_pan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/buffer.blood#L81" target="_blank" rel="noopener" title="audio.equal_power_pan on GitHub">pkg/audio/core/buffer.blood ↗</a></div>

```blood sig
pub fn audio.equal_power_pan(pan: f32) -> (f32, f32)
```

Equal-power stereo pan gains `(gain_l, gain_r)` for `pan in [-1.0, +1.0]` (`(1.0, 1.0)` at `0.0`).

<div class="ref-item" id="audio-fast_exp"><a class="ref-name" href="#audio-fast_exp">audio.fast_exp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/fast_math.blood#L191" target="_blank" rel="noopener" title="audio.fast_exp on GitHub">pkg/audio/core/fast_math.blood ↗</a></div>

```blood sig
pub fn audio.fast_exp(x: f32) -> f32
```

Fast `exp(x)` via `fast_exp2(x * log2(e))`.

<div class="ref-item" id="audio-fast_exp2"><a class="ref-name" href="#audio-fast_exp2">audio.fast_exp2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/fast_math.blood#L180" target="_blank" rel="noopener" title="audio.fast_exp2 on GitHub">pkg/audio/core/fast_math.blood ↗</a></div>

```blood sig
pub fn audio.fast_exp2(x: f32) -> f32
```

Fast IEEE-754 `2^x` (`x` clamped to `[-60.0, 60.0]`, `< 4e-6` relative error on that interval, zero `libm`).
Rounds to the nearest integer exponent so the polynomial only spans `f in [-0.5, 0.5]`: near
`x = 0` (every per-sample decay coefficient `exp(-1 / N)`) the result is exact to f32 precision.
(The earlier `floor` + 4th-order form returned `0.99925 * exp(x)` for tiny negative `x`, which
capped every envelope's T60 near 0.19 s whatever its design value.)

<div class="ref-item" id="audio-fast_sin01"><a class="ref-name" href="#audio-fast_sin01">audio.fast_sin01</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/fast_math.blood#L96" target="_blank" rel="noopener" title="audio.fast_sin01 on GitHub">pkg/audio/core/fast_math.blood ↗</a></div>

```blood sig
pub fn audio.fast_sin01(phase01: f32) -> f32
```

Branchless scalar 9th-order minimax `sin(2 * pi * phase01)` (`< 3e-7` error, zero memory loads).
Non-finite inputs wrap to phase `0.0` via `wrap01` and return `0.0`.

<div class="ref-item" id="audio-fast_sin01_x4"><a class="ref-name" href="#audio-fast_sin01_x4">audio.fast_sin01_x4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/fast_math.blood#L110" target="_blank" rel="noopener" title="audio.fast_sin01_x4 on GitHub">pkg/audio/core/fast_math.blood ↗</a></div>

```blood sig
pub fn audio.fast_sin01_x4(phase01: simd<f32, 4>) -> simd<f32, 4>
```

4-wide SIMD `sin(2 * pi * phase01)` using NEON/AVX FMA (`< 3e-7` error across all 4 lanes).
Finite lanes should lie in `[-1.0, 2.0)` (as in `wrap01_x4`); non-finite lanes wrap to `0.0`
and return `0.0`.

<div class="ref-item" id="audio-fft_radix2_inplace"><a class="ref-name" href="#audio-fft_radix2_inplace">audio.fft_radix2_inplace</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/fft.blood#L253" target="_blank" rel="noopener" title="audio.fft_radix2_inplace on GitHub">pkg/audio/core/fft.blood ↗</a></div>

```blood sig
pub fn audio.fft_radix2_inplace(mut re: Vec<f32>, mut im: Vec<f32>, n: u64)
```

In-place Radix-2 Cooley-Tukey complex FFT over `re[0, n)` and `im[0, n)`. Leaves both untouched
unless `n` is a power of two (at most `2^62`) within both lengths.

<div class="ref-item" id="audio-fft_radix2_inplace_checked"><a class="ref-name" href="#audio-fft_radix2_inplace_checked">audio.fft_radix2_inplace_checked</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/fft.blood#L301" target="_blank" rel="noopener" title="audio.fft_radix2_inplace_checked on GitHub">pkg/audio/core/fft.blood ↗</a></div>

```blood sig
pub fn audio.fft_radix2_inplace_checked(mut re: Vec<f32>, mut im: Vec<f32>, n: u64) fails { Error }
```

Checked in-place Radix-2 Cooley-Tukey complex FFT over `re[0, n)` and `im[0, n)`.
Fails with `Error` and leaves both buffers untouched unless `fft_radix2_shape_ok` holds.

<div class="ref-item" id="audio-fft_radix2_shape_ok"><a class="ref-name" href="#audio-fft_radix2_shape_ok">audio.fft_radix2_shape_ok</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/fft.blood#L14" target="_blank" rel="noopener" title="audio.fft_radix2_shape_ok on GitHub">pkg/audio/core/fft.blood ↗</a></div>

```blood sig
pub fn audio.fft_radix2_shape_ok(n: u64, re_len: u64, im_len: u64) -> bool
```

Whether `n` is a power of two no larger than `2^62` within both the `re_len` and `im_len` lengths.

<div class="ref-item" id="audio-fmt_fixed"><a class="ref-name" href="#audio-fmt_fixed">audio.fmt_fixed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/fast_math.blood#L260" target="_blank" rel="noopener" title="audio.fmt_fixed on GitHub">pkg/audio/core/fast_math.blood ↗</a></div>

```blood sig
pub fn audio.fmt_fixed(x: f32, decimals: u32) -> str
```

Formats `x` with up to six fixed decimal places, or `NaN`, `inf` or `-inf` for non-finite values.

<div class="ref-item" id="audio-frame_to_ns"><a class="ref-name" href="#audio-frame_to_ns">audio.frame_to_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/buffer.blood#L61" target="_blank" rel="noopener" title="audio.frame_to_ns on GitHub">pkg/audio/core/buffer.blood ↗</a></div>

```blood sig
pub fn audio.frame_to_ns(frame: u64, sr: u32) -> u64
```

Converts sample frame index at `sr` back to exact rounded nanoseconds, saturating at
`std.u64.MAX` on overflow.

<div class="ref-item" id="audio-hann_window"><a class="ref-name" href="#audio-hann_window">audio.hann_window</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/fft.blood#L426" target="_blank" rel="noopener" title="audio.hann_window on GitHub">pkg/audio/core/fft.blood ↗</a></div>

```blood sig
pub fn audio.hann_window(n: u64) -> Vec<f32>
```

Periodic Hann window `0.5 - 0.5 cos(2 pi i / n)`: copies `n / 4` apart sum to `2.0`, and their
squares to `1.5`.

<div class="ref-item" id="audio-hash_event_seed"><a class="ref-name" href="#audio-hash_event_seed">audio.hash_event_seed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/fast_math.blood#L241" target="_blank" rel="noopener" title="audio.hash_event_seed on GitHub">pkg/audio/core/fast_math.blood ↗</a></div>

```blood sig
pub fn audio.hash_event_seed(base_seed: u64, track_id: u32, event_idx: u32) -> u64
```

Order-independent deterministic seed hash for `(base_seed, track_id, event_index)`.

<div class="ref-item" id="audio-hermite_tap"><a class="ref-name" href="#audio-hermite_tap">audio.hermite_tap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/fast_math.blood#L80" target="_blank" rel="noopener" title="audio.hermite_tap on GitHub">pkg/audio/core/fast_math.blood ↗</a></div>

```blood sig
pub fn audio.hermite_tap(ring: [f32], base: u64, cap: u64, head: u64, delay_f: f32) -> f32
```

Fractional read on a power-of-two delay line. The caller keeps the four taps within
the delay range [2, cap - 2]. Moving taps use Hermite to avoid modulated HF loss.

<div class="ref-item" id="audio-hermite4"><a class="ref-name" href="#audio-hermite4">audio.hermite4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/fast_math.blood#L70" target="_blank" rel="noopener" title="audio.hermite4 on GitHub">pkg/audio/core/fast_math.blood ↗</a></div>

```blood sig
pub fn audio.hermite4(ym1: f32, y0: f32, y1: f32, y2: f32, t: f32) -> f32
```

Catmull-Rom interpolation between y0 and y1 at fraction t in [0, 1].

<div class="ref-item" id="audio-ifft_radix2_inplace"><a class="ref-name" href="#audio-ifft_radix2_inplace">audio.ifft_radix2_inplace</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/fft.blood#L288" target="_blank" rel="noopener" title="audio.ifft_radix2_inplace on GitHub">pkg/audio/core/fft.blood ↗</a></div>

```blood sig
pub fn audio.ifft_radix2_inplace(mut re: Vec<f32>, mut im: Vec<f32>, n: u64)
```

In-place inverse of `fft_radix2_inplace`, scaled by `1 / n` so a forward-inverse pair is the identity.
Leaves `re` and `im` untouched for the same shapes the forward transform refuses.

<div class="ref-item" id="audio-ifft_radix2_inplace_checked"><a class="ref-name" href="#audio-ifft_radix2_inplace_checked">audio.ifft_radix2_inplace_checked</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/fft.blood#L310" target="_blank" rel="noopener" title="audio.ifft_radix2_inplace_checked on GitHub">pkg/audio/core/fft.blood ↗</a></div>

```blood sig
pub fn audio.ifft_radix2_inplace_checked(mut re: Vec<f32>, mut im: Vec<f32>, n: u64) fails { Error }
```

Checked in-place inverse of `fft_radix2_inplace`, scaled by `1 / n`.
Fails with `Error` and leaves both buffers untouched unless `fft_radix2_shape_ok` holds.

<div class="ref-item" id="audio-k_weight_stage1"><a class="ref-name" href="#audio-k_weight_stage1">audio.k_weight_stage1</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/dynamics.blood#L187" target="_blank" rel="noopener" title="audio.k_weight_stage1 on GitHub">pkg/audio/dsp/dynamics.blood ↗</a></div>

```blood sig
fn audio.k_weight_stage1(sr: u32) -> KWeightBiquad
```

Stage 1 BS.1770-4 pre-filter (acoustic head high-shelf): the exact 48 kHz coefficients, otherwise
the bilinear transform of the same analog prototype at `sr` (24 kHz, 44.1 kHz, 96 kHz, ...).

<div class="ref-item" id="audio-k_weight_stage2"><a class="ref-name" href="#audio-k_weight_stage2">audio.k_weight_stage2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/dynamics.blood#L205" target="_blank" rel="noopener" title="audio.k_weight_stage2 on GitHub">pkg/audio/dsp/dynamics.blood ↗</a></div>

```blood sig
fn audio.k_weight_stage2(sr: u32) -> KWeightBiquad
```

Stage 2 BS.1770-4 RLB high-pass weighting filter, exact at 48 kHz and bilinear-derived
elsewhere. Table 2's unnormalized `(1, -2, 1)` carries `a0_ref` (+0.043 dB) passband gain,
preserved via `a0_ref / a0` so other rates match the 48 kHz response.

<div class="ref-item" id="audio-level_db"><a class="ref-name" href="#audio-level_db">audio.level_db</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/level.blood#L81" target="_blank" rel="noopener" title="audio.level_db on GitHub">pkg/audio/dsp/level.blood ↗</a></div>

```blood sig
pub fn audio.level_db(samples: [f32]) -> f32
```

DC-removed frame energy in dBFS; bit-for-bit equal to `measure_chunk(samples).level_db`.
Returns `-180.0` for empty or all-non-finite input.

<div class="ref-item" id="audio-lin_to_db"><a class="ref-name" href="#audio-lin_to_db">audio.lin_to_db</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/buffer.blood#L76" target="_blank" rel="noopener" title="audio.lin_to_db on GitHub">pkg/audio/core/buffer.blood ↗</a></div>

```blood sig
pub fn audio.lin_to_db(amp: f64) -> f32
```

Positive linear amplitude to dBFS (`20 * log10(amp)`), returning `-120.0` for silence.

<div class="ref-item" id="audio-master_buffer_lufs"><a class="ref-name" href="#audio-master_buffer_lufs">audio.master_buffer_lufs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/dynamics.blood#L805" target="_blank" rel="noopener" title="audio.master_buffer_lufs on GitHub">pkg/audio/dsp/dynamics.blood ↗</a></div>

```blood sig
pub fn audio.master_buffer_lufs(raw_buf: Buffer, target_lufs: f32, ceiling_dbtp: f32) -> Buffer
```

Masters `raw_buf` cleanly to `target_lufs` (ITU-R BS.1770-4) with `true_peak_dbtp <= ceiling_dbtp`.

<div class="ref-item" id="audio-master_loop"><a class="ref-name" href="#audio-master_loop">audio.master_loop</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/dynamics.blood#L818" target="_blank" rel="noopener" title="audio.master_loop on GitHub">pkg/audio/dsp/dynamics.blood ↗</a></div>

```blood sig
pub fn audio.master_loop(loop_buf: Buffer, target_lufs: f32, ceiling_dbtp: f32, preroll_ms: f32) -> Buffer
```

Masters a cyclic loop across `[tail_preroll | loop | head_postroll]` (`preroll_ms` on each side),
measuring BS.1770-4 LUFS and 4x true peak strictly on the middle `loop` window and returning the
exact middle `loop` frames so limiter lookahead, FIR history, and release match across the wrap seam.

<div class="ref-item" id="audio-measure_chunk"><a class="ref-name" href="#audio-measure_chunk">audio.measure_chunk</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/level.blood#L52" target="_blank" rel="noopener" title="audio.measure_chunk on GitHub">pkg/audio/dsp/level.blood ↗</a></div>

```blood sig
pub fn audio.measure_chunk(samples: [f32]) -> ChunkMetrics
```

Computes `mean`, DC-removed `peak`, DC-removed `rms`, and `level_db` (dBFS) with zero heap
allocations. Empty or all-non-finite input returns all zeros and `-180.0` dBFS. Non-finite
samples mixed with finite ones are ignored.

<div class="ref-item" id="audio-measure_lufs"><a class="ref-name" href="#audio-measure_lufs">audio.measure_lufs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/dynamics.blood#L433" target="_blank" rel="noopener" title="audio.measure_lufs on GitHub">pkg/audio/dsp/dynamics.blood ↗</a></div>

```blood sig
pub fn audio.measure_lufs(samples: [f32], sr: u32) -> LufsStats
```

Measures ITU-R BS.1770-4 integrated LUFS, max 400 ms momentary LUFS, LRA (10th..95th pct),
and 4x oversampled polyphase FIR true peak (`dBTP`), draining the 12-tap FIR tail with zeros.

<div class="ref-item" id="audio-measure_transient_offset_s"><a class="ref-name" href="#audio-measure_transient_offset_s">audio.measure_transient_offset_s</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/foley_sync.blood#L98" target="_blank" rel="noopener" title="audio.measure_transient_offset_s on GitHub">pkg/audio/core/foley_sync.blood ↗</a></div>

```blood sig
pub fn audio.measure_transient_offset_s(clip: Buffer, anchor: SyncAnchor) -> Option<f32>
```

Seconds from the start of `clip` to the `anchor` point of its loudest transient (its bite, grab
or lub). `.None` for a silent, empty or non-finite clip.

<div class="ref-item" id="audio-midi_to_hz"><a class="ref-name" href="#audio-midi_to_hz">audio.midi_to_hz</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/harmony.blood#L41" target="_blank" rel="noopener" title="audio.midi_to_hz on GitHub">pkg/audio/core/harmony.blood ↗</a></div>

```blood sig
pub fn audio.midi_to_hz(note: f32) -> f32
```

Converts fractional MIDI note (`69.0 = A4 = 440.0 Hz`, `26.0 = D1 = 36.708 Hz`) to Hz.

<div class="ref-item" id="audio-mix_resampled"><a class="ref-name" href="#audio-mix_resampled">audio.mix_resampled</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/resample.blood#L416" target="_blank" rel="noopener" title="audio.mix_resampled on GitHub">pkg/audio/core/resample.blood ↗</a></div>

```blood sig
pub fn audio.mix_resampled(mut samples: Vec<f32>, dst_sr: u32, src: Buffer, dst_start_ns: u64, src_in_f: u64, src_out_f: u64, gain_db: f32, fade_in_ms: f32, fade_out_ms: f32)
```

Additively mixes the stereo frame range `[src_in_f, src_out_f)` of `src` into interleaved stereo
`samples` (at `dst_sr` Hz) starting at `dst_start_ns`, scaled by `gain_db` with raised-cosine
`fade_in_ms` and `fade_out_ms` edge ramps.

Resamples via `PolyphaseResampler` when rates differ while keeping the trimmed slice isolated
at both boundaries. A `0` `src.sample_rate` inherits `dst_sr`. A `0` `dst_sr`, empty/inverted
range, non-finite `gain_db`, or start timestamp at/past the destination end is a no-op.

<div class="ref-item" id="audio-modal_material_ratios"><a class="ref-name" href="#audio-modal_material_ratios">audio.modal_material_ratios</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/modal.blood#L52" target="_blank" rel="noopener" title="audio.modal_material_ratios on GitHub">pkg/audio/dsp/synth/modal.blood ↗</a></div>

```blood sig
pub fn audio.modal_material_ratios(mat: ModalMaterial) -> [f32; 16]
```

Returns the 16 modal partial frequency ratios for `mat`.

<div class="ref-item" id="audio-ms_to_ns"><a class="ref-name" href="#audio-ms_to_ns">audio.ms_to_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/buffer.blood#L66" target="_blank" rel="noopener" title="audio.ms_to_ns on GitHub">pkg/audio/core/buffer.blood ↗</a></div>

```blood sig
pub fn audio.ms_to_ns(ms: f64) -> u64
```

<div class="ref-item" id="audio-new_analog_pool"><a class="ref-name" href="#audio-new_analog_pool">audio.new_analog_pool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_poly.blood#L126" target="_blank" rel="noopener" title="audio.new_analog_pool on GitHub">pkg/audio/dsp/synth/analog_poly.blood ↗</a></div>

```blood sig
pub fn audio.new_analog_pool(count: u64, sr_hz: f32, seed: u64) -> Vec<AnalogPolyVoice>
```

Allocates a fixed pool of `count` pre-allocated `AnalogPolyVoice` slots via a push loop
(matching `new_pluck_pool` for non-`Copy` voices).

<div class="ref-item" id="audio-new_pluck_pool"><a class="ref-name" href="#audio-new_pluck_pool">audio.new_pluck_pool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/pluck.blood#L64" target="_blank" rel="noopener" title="audio.new_pluck_pool on GitHub">pkg/audio/dsp/synth/pluck.blood ↗</a></div>

```blood sig
pub fn audio.new_pluck_pool(count: u64) -> Vec<PluckVoice>
```

Allocates a fixed pool of `count` pre-allocated `PluckVoice` instances (called once at `Studio.new`).

<div class="ref-item" id="audio-normalize_sfz_path"><a class="ref-name" href="#audio-normalize_sfz_path">audio.normalize_sfz_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/sfz.blood#L297" target="_blank" rel="noopener" title="audio.normalize_sfz_path on GitHub">pkg/audio/sample/sfz.blood ↗</a></div>

```blood sig
pub fn audio.normalize_sfz_path(default_path: str, sample: str) -> Option<str>
```

Trims leading and trailing whitespace from `default_path` and `sample`, then concatenates
`default_path` as a literal SFZ prefix directly before `sample` (no `/` inserted). Normalizes
`\` to `/`, removes `.` and duplicate `/`, and returns `.None` if `sample` or the normalized
path is empty, the combined or normalized path starts with `/`, `\`, or `~`, either input
contains a NUL byte or `:` (drive prefix or alternate stream), or any segment is `..`.

<div class="ref-item" id="audio-ns_to_frame"><a class="ref-name" href="#audio-ns_to_frame">audio.ns_to_frame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/buffer.blood#L54" target="_blank" rel="noopener" title="audio.ns_to_frame on GitHub">pkg/audio/core/buffer.blood ↗</a></div>

```blood sig
pub fn audio.ns_to_frame(ns: u64, sr: u32) -> u64
```

Converts nanoseconds to exact rounded sample frame at `sr`.

<div class="ref-item" id="audio-oversample_chain_phase"><a class="ref-name" href="#audio-oversample_chain_phase">audio.oversample_chain_phase</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/saturate.blood#L149" target="_blank" rel="noopener" title="audio.oversample_chain_phase on GitHub">pkg/audio/dsp/fx/saturate.blood ↗</a></div>

```blood sig
pub fn audio.oversample_chain_phase(hz: f32) -> f64
```

Phase (cycles) of the linear oversampling chain shared by `TapeSaturator` and `CinemaDrum` at
`hz` (clamped to `[0.0, 20000.0]`): halfband up + down (`0.5 * (A0(z)^2 + z^-1 A1(z)^2)` at 1x
rate) then the 10 Hz DC blocker. Lets a phase-locked voice pre-compensate the chain it plays
through against one that does not.

Assumes the hardcoded 48 kHz sample rate (`SR_F64`) and its matching default DC-blocker pole
`dc_r = 0.99869`; it does not adjust for non-48 kHz rates or poles updated via
`TapeSaturator.set_sample_rate`.

<div class="ref-item" id="audio-pad_role_index"><a class="ref-name" href="#audio-pad_role_index">audio.pad_role_index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/drums.blood#L29" target="_blank" rel="noopener" title="audio.pad_role_index on GitHub">pkg/audio/dsp/synth/drums.blood ↗</a></div>

```blood sig
pub fn audio.pad_role_index(role: PadRole) -> u64
```

<div class="ref-item" id="audio-parse_cell"><a class="ref-name" href="#audio-parse_cell">audio.parse_cell</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/specs.blood#L66" target="_blank" rel="noopener" title="audio.parse_cell on GitHub">pkg/audio/score/specs.blood ↗</a></div>

```blood sig
pub fn audio.parse_cell(step_ch: u8, vel_ch: u8, default_vel: f32) -> Option<StepCell>
```

Parses one `(step, velocity)` cell strictly. `vel_ch` = `'.'` / `'~'` keeps `default_vel`; any
character outside the ladder refuses the whole cell (`None`) instead of silently falling back.

<div class="ref-item" id="audio-parse_sfz"><a class="ref-name" href="#audio-parse_sfz">audio.parse_sfz</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/sfz.blood#L602" target="_blank" rel="noopener" title="audio.parse_sfz on GitHub">pkg/audio/sample/sfz.blood ↗</a></div>

```blood sig
pub fn audio.parse_sfz(text: str) -> SfzDef
```

Parses an SFZ v1/v2 document into an `SfzDef` with resolved, deduplicated sample paths.
Unknown opcodes, unsupported headers, and malformed numeric values are skipped cleanly.

<div class="ref-item" id="audio-parse_sfz_note"><a class="ref-name" href="#audio-parse_sfz_note">audio.parse_sfz_note</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/sfz.blood#L242" target="_blank" rel="noopener" title="audio.parse_sfz_note on GitHub">pkg/audio/sample/sfz.blood ↗</a></div>

```blood sig
pub fn audio.parse_sfz_note(raw: str) -> Option<u8>
```

Parses an SFZ MIDI note token: either a decimal integer in `0..=127` or an ASCII note name
using C4 = 60 (`c-1` = 0, `bb2` = 46, `f#3` = 54, `c4` = 60, `g9` = 127).

<div class="ref-item" id="audio-pattern_bar_end"><a class="ref-name" href="#audio-pattern_bar_end">audio.pattern_bar_end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/score.blood#L55" target="_blank" rel="noopener" title="audio.pattern_bar_end on GitHub">pkg/audio/score/score.blood ↗</a></div>

```blood sig
pub fn audio.pattern_bar_end(sc: Score, bar_end: u32) -> u32
```

Exclusive zero-based bar bound. Stop once even the earliest jittered onset is
past the score, and keep global step indices representable on the u32 groove clock.

<div class="ref-item" id="audio-pause_ms_to_samples"><a class="ref-name" href="#audio-pause_ms_to_samples">audio.pause_ms_to_samples</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/pause.blood#L66" target="_blank" rel="noopener" title="audio.pause_ms_to_samples on GitHub">pkg/audio/dsp/speech/pause.blood ↗</a></div>

```blood sig
pub fn audio.pause_ms_to_samples(ms: u32) -> u64
```

Converts milliseconds to sample count at the 16 kHz speech-analysis rate.

<div class="ref-item" id="audio-phase_vocoder_pitch_shift"><a class="ref-name" href="#audio-phase_vocoder_pitch_shift">audio.phase_vocoder_pitch_shift</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/vocoder.blood#L447" target="_blank" rel="noopener" title="audio.phase_vocoder_pitch_shift on GitHub">pkg/audio/dsp/speech/vocoder.blood ↗</a></div>

```blood sig
pub fn audio.phase_vocoder_pitch_shift(x: [f32], semitones: f32) -> Vec<f32>
```

Shifts the pitch of `x` by `semitones` (clamped to `[-24, 24]`) at constant duration: a phase
vocoder stretch by the pitch ratio, read back at that ratio with Hermite interpolation. Shifting
up first drops the bins that would fold past Nyquist.

<div class="ref-item" id="audio-phase_vocoder_stretch"><a class="ref-name" href="#audio-phase_vocoder_stretch">audio.phase_vocoder_stretch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/vocoder.blood#L440" target="_blank" rel="noopener" title="audio.phase_vocoder_stretch on GitHub">pkg/audio/dsp/speech/vocoder.blood ↗</a></div>

```blood sig
pub fn audio.phase_vocoder_stretch(x: [f32], stretch: f32) -> Vec<f32>
```

Time-stretches `x` by `stretch` (clamped to `[0.25, 4.0]`; 2.0 = twice as long) at constant
pitch. The result holds `round(x.len() * stretch)` samples.

<div class="ref-item" id="audio-pick_chip_voice"><a class="ref-name" href="#audio-pick_chip_voice">audio.pick_chip_voice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/chiptune.blood#L193" target="_blank" rel="noopener" title="audio.pick_chip_voice on GitHub">pkg/audio/dsp/synth/chiptune.blood ↗</a></div>

```blood sig
pub fn audio.pick_chip_voice(voices: [ChipVoice]) -> u64
```

Picks the first free `ChipVoice` slot, or steals the oldest active voice (`age` maximal).

<div class="ref-item" id="audio-pick_fm_voice"><a class="ref-name" href="#audio-pick_fm_voice">audio.pick_fm_voice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/fm.blood#L156" target="_blank" rel="noopener" title="audio.pick_fm_voice on GitHub">pkg/audio/dsp/synth/fm.blood ↗</a></div>

```blood sig
pub fn audio.pick_fm_voice(voices: [FmVoice]) -> u64
```

Picks the first inactive `FmVoice` slot in `voices`, or steals the oldest active voice (`age` maximal)
so sustaining glass/choir chords are never cut off while finished pluck slots are free.

<div class="ref-item" id="audio-pick_modal_voice"><a class="ref-name" href="#audio-pick_modal_voice">audio.pick_modal_voice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/modal.blood#L47" target="_blank" rel="noopener" title="audio.pick_modal_voice on GitHub">pkg/audio/dsp/synth/modal.blood ↗</a></div>

```blood sig
pub fn audio.pick_modal_voice(voices: [ModalVoice]) -> u64
```

Selects the first inactive `ModalVoice` slot, or steals the oldest active voice (`age` maximal).

<div class="ref-item" id="audio-pick_pluck_voice"><a class="ref-name" href="#audio-pick_pluck_voice">audio.pick_pluck_voice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/pluck.blood#L73" target="_blank" rel="noopener" title="audio.pick_pluck_voice on GitHub">pkg/audio/dsp/synth/pluck.blood ↗</a></div>

```blood sig
pub fn audio.pick_pluck_voice(voices: [PluckVoice]) -> u64
```

Picks the first free `PluckVoice` slot, or steals the oldest active voice (`age` maximal).

<div class="ref-item" id="audio-pick_vocal_voice"><a class="ref-name" href="#audio-pick_vocal_voice">audio.pick_vocal_voice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/formant.blood#L492" target="_blank" rel="noopener" title="audio.pick_vocal_voice on GitHub">pkg/audio/dsp/synth/formant.blood ↗</a></div>

```blood sig
pub fn audio.pick_vocal_voice(voices: [VocalVoice]) -> u64
```

Picks the first free `VocalVoice` slot, or steals the oldest active voice (`age` maximal).

<div class="ref-item" id="audio-pick_voice_slot"><a class="ref-name" href="#audio-pick_voice_slot">audio.pick_voice_slot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/voice_pick.blood#L6" target="_blank" rel="noopener" title="audio.pick_voice_slot on GitHub">pkg/audio/dsp/voice_pick.blood ↗</a></div>

```blood sig
pub fn audio.pick_voice_slot<T>(voices: [T], active: T -> bool, age: T -> u32) -> u64
```

Picks the first slot whose `active` is false, or steals the oldest active voice (`age` maximal,
first index on ties). An empty pool yields slot `0`. Callers carry the zero-allocation budget.

<div class="ref-item" id="audio-poly_blep"><a class="ref-name" href="#audio-poly_blep">audio.poly_blep</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/osc.blood#L15" target="_blank" rel="noopener" title="audio.poly_blep on GitHub">pkg/audio/dsp/osc.blood ↗</a></div>

```blood sig
pub fn audio.poly_blep(t: f32, dt: f32) -> f32
```

Quadratic PolyBLEP residual suppressing discontinuity aliasing on Saw & Pulse edges.

<div class="ref-item" id="audio-poly_blep_x4"><a class="ref-name" href="#audio-poly_blep_x4">audio.poly_blep_x4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/osc.blood#L29" target="_blank" rel="noopener" title="audio.poly_blep_x4 on GitHub">pkg/audio/dsp/osc.blood ↗</a></div>

```blood sig
pub fn audio.poly_blep_x4(t: simd<f32, 4>, dt: simd<f32, 4>) -> simd<f32, 4>
```

4-wide SIMD PolyBLEP residual across 4 parallel unison oscillator phases.

<div class="ref-item" id="audio-psola_marks"><a class="ref-name" href="#audio-psola_marks">audio.psola_marks</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/vocoder.blood#L164" target="_blank" rel="noopener" title="audio.psola_marks on GitHub">pkg/audio/dsp/speech/vocoder.blood ↗</a></div>

```blood sig
pub fn audio.psola_marks(x: [f32], period: f32) -> Vec<u64>
```

Pitch marks one `period` (samples) apart for `psola_shift`: the first on the largest sample of
`x[0, period)`, each next one on the largest sample within a quarter period of where the last
one predicts. Empty for an empty `x` or a period under two samples.

<div class="ref-item" id="audio-psola_shift"><a class="ref-name" href="#audio-psola_shift">audio.psola_shift</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/vocoder.blood#L192" target="_blank" rel="noopener" title="audio.psola_shift on GitHub">pkg/audio/dsp/speech/vocoder.blood ↗</a></div>

```blood sig
pub fn audio.psola_shift(x: [f32], marks: [u64], period: f32, ratio: f32) -> Vec<f32>
```

TD-PSOLA: shifts the pitch of `x` by `ratio` (clamped to `[0.5, 2.0]`; 1.5 = up a fifth) at
constant duration and formants. Each synthesis mark, `period / ratio` after the last, overlap-adds
the two-period Hann grain around the nearest analysis mark (from `psola_marks`) at its own
playback speed. Shifting up, grains overlap and are scaled by `1 / ratio` so the windows sum to
unity; shifting down, they no longer overlap at the marks and keep unit gain, so the peak never
grows. Every new harmonic lands on the input's spectral envelope, so a shift up thins a bass-heavy
voice. Without marks or a finite period of at least two samples, `x` comes back unshifted.

<div class="ref-item" id="audio-resampled_frames"><a class="ref-name" href="#audio-resampled_frames">audio.resampled_frames</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/resample.blood#L21" target="_blank" rel="noopener" title="audio.resampled_frames on GitHub">pkg/audio/core/resample.blood ↗</a></div>

```blood sig
pub fn audio.resampled_frames(frames: u64, input_sr: u32, output_sr: u32) -> u64
```

Rounded stereo frame count when converting `frames` from `input_sr` to `output_sr`.
Returns `0` when either rate is `0`, and saturates to `std.u64.MAX` on overflow.

<div class="ref-item" id="audio-rng_bipolar"><a class="ref-name" href="#audio-rng_bipolar">audio.rng_bipolar</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/fast_math.blood#L255" target="_blank" rel="noopener" title="audio.rng_bipolar on GitHub">pkg/audio/core/fast_math.blood ↗</a></div>

```blood sig
pub fn audio.rng_bipolar(mut state: u64) -> f32
```

Zero-mean bipolar white noise in `[-1.0, 1.0)` from `splitmix64`.

<div class="ref-item" id="audio-rng_u01"><a class="ref-name" href="#audio-rng_u01">audio.rng_u01</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/fast_math.blood#L249" target="_blank" rel="noopener" title="audio.rng_u01 on GitHub">pkg/audio/core/fast_math.blood ↗</a></div>

```blood sig
pub fn audio.rng_u01(mut state: u64) -> f32
```

Uniform float in `[0.0, 1.0)` from `splitmix64`.

<div class="ref-item" id="audio-satb_formants"><a class="ref-name" href="#audio-satb_formants">audio.satb_formants</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/formant.blood#L230" target="_blank" rel="noopener" title="audio.satb_formants on GitHub">pkg/audio/dsp/synth/formant.blood ↗</a></div>

```blood sig
pub fn audio.satb_formants(part: VoicePart, v: Vowel) -> FormantShape5
```

Calibrated 5-formant (F1–F5) SATB choir table for `part` and `v`.

<div class="ref-item" id="audio-satb_morph"><a class="ref-name" href="#audio-satb_morph">audio.satb_morph</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/formant.blood#L265" target="_blank" rel="noopener" title="audio.satb_morph on GitHub">pkg/audio/dsp/synth/formant.blood ↗</a></div>

```blood sig
pub fn audio.satb_morph(part: VoicePart, a: Vowel, b: Vowel, t: f32) -> FormantShape5
```

Geometrically interpolates F1–F5 center frequencies and linearly blends bandwidths and gains
between `a` (`t = 0.0`) and `b` (`t = 1.0`) for SATB `part`.

<div class="ref-item" id="audio-schedule_delay_ms"><a class="ref-name" href="#audio-schedule_delay_ms">audio.schedule_delay_ms</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/foley_sync.blood#L107" target="_blank" rel="noopener" title="audio.schedule_delay_ms on GitHub">pkg/audio/core/foley_sync.blood ↗</a></div>

```blood sig
pub fn audio.schedule_delay_ms(beat_in_ms: f32, offset_s: f32) -> SyncStart
```

When to start a clip whose sync point sits `offset_s` into it so that point lands on a beat
`beat_in_ms` from now. A beat closer than the offset starts now, skipping into the clip.
Non-finite inputs start now from the top.

<div class="ref-item" id="audio-settle_s_to_tau_ms"><a class="ref-name" href="#audio-settle_s_to_tau_ms">audio.settle_s_to_tau_ms</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/fast_math.blood#L202" target="_blank" rel="noopener" title="audio.settle_s_to_tau_ms on GitHub">pkg/audio/core/fast_math.blood ↗</a></div>

```blood sig
pub fn audio.settle_s_to_tau_ms(settle_s: f32) -> f32
```

Converts a 1% settling time in seconds (`exp(-settle_s / tau) = 0.01`) to the matching
exponential time constant `tau` in milliseconds. Non-positive or non-finite inputs return `0.0`.

<div class="ref-item" id="audio-sfx-biquad_bandpass"><a class="ref-name" href="#audio-sfx-biquad_bandpass">audio.sfx.biquad_bandpass</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/track.blood#L297" target="_blank" rel="noopener" title="audio.sfx.biquad_bandpass on GitHub">pkg/audio/sfx/track.blood ↗</a></div>

```blood sig
pub fn audio.sfx.biquad_bandpass(sr: f64, f0: f64, q: f64) -> Biquad
```

Constant-0 dB-peak-gain 2-pole bandpass biquad (Audio EQ Cookbook).

<div class="ref-item" id="audio-sfx-biquad_highpass"><a class="ref-name" href="#audio-sfx-biquad_highpass">audio.sfx.biquad_highpass</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/track.blood#L300" target="_blank" rel="noopener" title="audio.sfx.biquad_highpass on GitHub">pkg/audio/sfx/track.blood ↗</a></div>

```blood sig
pub fn audio.sfx.biquad_highpass(sr: f64, f0: f64, q: f64) -> Biquad
```

Second-order Butterworth/resonant high-pass biquad (Audio EQ Cookbook).

<div class="ref-item" id="audio-sfx-harmonic_tick_hz"><a class="ref-name" href="#audio-sfx-harmonic_tick_hz">audio.sfx.harmonic_tick_hz</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/cinema_sfx.blood#L29" target="_blank" rel="noopener" title="audio.sfx.harmonic_tick_hz on GitHub">pkg/audio/sfx/cinema_sfx.blood ↗</a></div>

```blood sig
pub fn audio.sfx.harmonic_tick_hz(step: u64) -> f64
```

Step `step` of the D major pentatonic ladder from D5, an octave up every five steps and capped
at D7: any run of `add_harmonic_tick`s walking it is in tune with itself.

<div class="ref-item" id="audio-sfz_xfade_gain"><a class="ref-name" href="#audio-sfz_xfade_gain">audio.sfz_xfade_gain</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/sfz.blood#L700" target="_blank" rel="noopener" title="audio.sfz_xfade_gain on GitHub">pkg/audio/sample/sfz.blood ↗</a></div>

```blood sig
pub fn audio.sfz_xfade_gain(x: f32, in_lo: u8, in_hi: u8, out_lo: u8, out_hi: u8, curve: SfzCurve) -> f32
```

Evaluates an SFZ fade-in/fade-out window at `x` in `[0.0, 127.0]`.

<div class="ref-item" id="audio-sinc_stereo_bandlimited"><a class="ref-name" href="#audio-sinc_stereo_bandlimited">audio.sinc_stereo_bandlimited</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/resample.blood#L476" target="_blank" rel="noopener" title="audio.sinc_stereo_bandlimited on GitHub">pkg/audio/core/resample.blood ↗</a></div>

```blood sig
pub fn audio.sinc_stereo_bandlimited(samples: [f32], src_frames: u64, sf: f64, step: f64) -> (f32, f32)
```

Pitch-ratio-aware Blackman-windowed bandlimited sinc stereo sampler.

`step` is the source-frames-per-output-frame stride (`pitch * src_sr / dst_sr`). When
`step > 1.0`, the sinc cutoff lowers to `0.92 / step` and the window half-width expands
proportionally (16 lobes per side, capped at 256 samples) so pitched-up playback suppresses
frequencies above destination Nyquist. Returns `(0.0, 0.0)` for out-of-range or non-finite
inputs, and treats non-finite source samples as silence.

<div class="ref-item" id="audio-sinc8_stereo"><a class="ref-name" href="#audio-sinc8_stereo">audio.sinc8_stereo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/drums.blood#L85" target="_blank" rel="noopener" title="audio.sinc8_stereo on GitHub">pkg/audio/dsp/synth/drums.blood ↗</a></div>

```blood sig
pub fn audio.sinc8_stereo(samples: [f32], src_frames: u64, sf: f64) -> (f32, f32)
```

8-tap Hann-windowed sinc stereo resampler (zero-allocation, zero `libm` calls!).

<div class="ref-item" id="audio-step_default_vel"><a class="ref-name" href="#audio-step_default_vel">audio.step_default_vel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/specs.blood#L44" target="_blank" rel="noopener" title="audio.step_default_vel on GitHub">pkg/audio/score/specs.blood ↗</a></div>

```blood sig
pub fn audio.step_default_vel(ch: u8) -> f32
```

Default velocity of a bare rhythm character when a lane has no velocity string: `'X'` = 1.0,
`'o'` = 0.38, every other hit = 0.78.

<div class="ref-item" id="audio-studio_stem_name"><a class="ref-name" href="#audio-studio_stem_name">audio.studio_stem_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/kernel.blood#L265" target="_blank" rel="noopener" title="audio.studio_stem_name on GitHub">pkg/audio/dsp/kernel.blood ↗</a></div>

```blood sig
pub fn audio.studio_stem_name(idx: u64) -> str
```

Canonical label for stem slot `idx` (`0..STUDIO_STEM_COUNT`).

<div class="ref-item" id="audio-swell_length"><a class="ref-name" href="#audio-swell_length">audio.swell_length</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/swell.blood#L57" target="_blank" rel="noopener" title="audio.swell_length on GitHub">pkg/audio/dsp/synth/swell.blood ↗</a></div>

```blood sig
pub fn audio.swell_length(frames: u64) -> u64
```

<div class="ref-item" id="audio-tanh7"><a class="ref-name" href="#audio-tanh7">audio.tanh7</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/fast_math.blood#L160" target="_blank" rel="noopener" title="audio.tanh7 on GitHub">pkg/audio/core/fast_math.blood ↗</a></div>

```blood sig
pub fn audio.tanh7(x: f32) -> f32
```

Rational tanh approximation (maximum absolute error about 1e-4). The input clamps
at ±4.97; the output plateaus near ±1 rather than snapping to it.

<div class="ref-item" id="audio-tanh7_x4"><a class="ref-name" href="#audio-tanh7_x4">audio.tanh7_x4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/fast_math.blood#L167" target="_blank" rel="noopener" title="audio.tanh7_x4 on GitHub">pkg/audio/core/fast_math.blood ↗</a></div>

```blood sig
pub fn audio.tanh7_x4(x: simd<f32, 4>) -> simd<f32, 4>
```

4-wide SIMD rational `tanh(x)` soft-clipper.

<div class="ref-item" id="audio-tau_ms_coeff"><a class="ref-name" href="#audio-tau_ms_coeff">audio.tau_ms_coeff</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/fast_math.blood#L219" target="_blank" rel="noopener" title="audio.tau_ms_coeff on GitHub">pkg/audio/core/fast_math.blood ↗</a></div>

```blood sig
pub fn audio.tau_ms_coeff(tau_ms: f32, sr_hz: f32) -> f32
```

One-pole smoothing coefficient `1 - exp(-1 / (tau_ms * 0.001 * sr_hz))` for stepping
`y += c * (target - y)` (decay multiplier `1 - c`). Non-positive or `NaN` `tau_ms` returns `1.0`,
`+inf` returns `0.0`, and non-positive or non-finite `sr_hz` falls back to `SR_F32`.

<div class="ref-item" id="audio-tau_ms_to_settle_s"><a class="ref-name" href="#audio-tau_ms_to_settle_s">audio.tau_ms_to_settle_s</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/fast_math.blood#L210" target="_blank" rel="noopener" title="audio.tau_ms_to_settle_s on GitHub">pkg/audio/core/fast_math.blood ↗</a></div>

```blood sig
pub fn audio.tau_ms_to_settle_s(tau_ms: f32) -> f32
```

Converts an exponential time constant `tau` in milliseconds to the matching 1% settling time in
seconds (`exp(-settle_s / tau) = 0.01`). Non-positive or non-finite inputs return `0.0`.

<div class="ref-item" id="audio-vad_probs_to_segments"><a class="ref-name" href="#audio-vad_probs_to_segments">audio.vad_probs_to_segments</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/vad.blood#L57" target="_blank" rel="noopener" title="audio.vad_probs_to_segments on GitHub">pkg/audio/dsp/speech/vad.blood ↗</a></div>

```blood sig
pub fn audio.vad_probs_to_segments(probs: [f32], n_samples: i64, frame_samples: i64, p: VadParams, mut out_starts: [i64], mut out_ends: [i64]) -> i64
```

Converts per-frame speech probabilities `probs` (each covering `frame_samples` at 16 kHz)
into padded `[start_sample, end_sample]` pairs written into `out_starts` and `out_ends`.
A `max_speech_ms` split at a candidate silence gap resumes where speech closed that gap
(including on the split frame), or stops when `use_max_possible_silence == 0` and that gap is
still open. Otherwise a hard split ends at the split frame and resumes there unless a silence
dip is open or begins there (including an open gap with no closed candidate when
`use_max_possible_silence != 0`). Returns the number of segments written
(`<= min(out_starts.len(), out_ends.len())`), or `-3` on invalid parameters; `probs.len()`
slots in each output slice always suffice, even for tiny `max_speech_ms`.

<div class="ref-item" id="audio-vowel_formants"><a class="ref-name" href="#audio-vowel_formants">audio.vowel_formants</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/formant.blood#L34" target="_blank" rel="noopener" title="audio.vowel_formants on GitHub">pkg/audio/dsp/synth/formant.blood ↗</a></div>

```blood sig
pub fn audio.vowel_formants(v: Vowel) -> FormantShape
```

Canonical sung human/choir formant table (F1, F2, F3 Hz + bandwidths + relative band weights).

<div class="ref-item" id="audio-vowel_morph"><a class="ref-name" href="#audio-vowel_morph">audio.vowel_morph</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/formant.blood#L66" target="_blank" rel="noopener" title="audio.vowel_morph on GitHub">pkg/audio/dsp/synth/formant.blood ↗</a></div>

```blood sig
pub fn audio.vowel_morph(a: Vowel, b: Vowel, t: f32) -> FormantShape
```

Smoothly interpolates between `a` (`t = 0.0`) and `b` (`t = 1.0`): center frequencies move
geometrically (log-pitch space) while bandwidths and band gains blend linearly.

<div class="ref-item" id="audio-wrap01"><a class="ref-name" href="#audio-wrap01">audio.wrap01</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/fast_math.blood#L38" target="_blank" rel="noopener" title="audio.wrap01 on GitHub">pkg/audio/core/fast_math.blood ↗</a></div>

```blood sig
pub fn audio.wrap01(u: f32) -> f32
```

Wraps an unconstrained `f32` phase into `[0.0, 1.0)`. NaN and `±inf` wrap to `0.0`, so one
poisoned sample can never latch into an oscillator, IIR or FDN phase forever.

<div class="ref-item" id="audio-wrap01_x4"><a class="ref-name" href="#audio-wrap01_x4">audio.wrap01_x4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/fast_math.blood#L59" target="_blank" rel="noopener" title="audio.wrap01_x4 on GitHub">pkg/audio/core/fast_math.blood ↗</a></div>

```blood sig
pub fn audio.wrap01_x4(u: simd<f32, 4>) -> simd<f32, 4>
```

Wraps a `simd<f32, 4>` phase vector in `[-1.0, 2.0)` into `[0.0, 1.0)` with zero `libm` calls.
Lanes holding NaN or `±inf` (every comparison false) wrap to `0.0`, as in `wrap01`.


## Constants

<div class="ref-item" id="audio-ANALOG_DEFAULT_VOICES"><a class="ref-name" href="#audio-ANALOG_DEFAULT_VOICES">audio.ANALOG_DEFAULT_VOICES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_poly.blood#L21" target="_blank" rel="noopener" title="audio.ANALOG_DEFAULT_VOICES on GitHub">pkg/audio/dsp/synth/analog_poly.blood ↗</a></div>

```blood sig
pub const audio.ANALOG_DEFAULT_VOICES: u64
```

Default voice count for `AnalogPolySynth.new`.

<div class="ref-item" id="audio-ANALOG_MAX_VOICES"><a class="ref-name" href="#audio-ANALOG_MAX_VOICES">audio.ANALOG_MAX_VOICES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_poly.blood#L23" target="_blank" rel="noopener" title="audio.ANALOG_MAX_VOICES on GitHub">pkg/audio/dsp/synth/analog_poly.blood ↗</a></div>

```blood sig
pub const audio.ANALOG_MAX_VOICES: u64
```

Maximum voice count accepted by `AnalogPolySynth.with_config`.

<div class="ref-item" id="audio-AUTO_LANES"><a class="ref-name" href="#audio-AUTO_LANES">audio.AUTO_LANES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/automation.blood#L29" target="_blank" rel="noopener" title="audio.AUTO_LANES on GitHub">pkg/audio/dsp/automation.blood ↗</a></div>

```blood sig
pub const audio.AUTO_LANES: u64
```

<div class="ref-item" id="audio-BRAAM_MIN_FRAMES"><a class="ref-name" href="#audio-BRAAM_MIN_FRAMES">audio.BRAAM_MIN_FRAMES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/braam.blood#L14" target="_blank" rel="noopener" title="audio.BRAAM_MIN_FRAMES on GitHub">pkg/audio/dsp/synth/braam.blood ↗</a></div>

```blood sig
pub const audio.BRAAM_MIN_FRAMES: u64
```

<div class="ref-item" id="audio-CHIP_MIN_FRAMES"><a class="ref-name" href="#audio-CHIP_MIN_FRAMES">audio.CHIP_MIN_FRAMES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/chiptune.blood#L10" target="_blank" rel="noopener" title="audio.CHIP_MIN_FRAMES on GitHub">pkg/audio/dsp/synth/chiptune.blood ↗</a></div>

```blood sig
pub const audio.CHIP_MIN_FRAMES: u64
```

<div class="ref-item" id="audio-CHIP_POOL_MAX"><a class="ref-name" href="#audio-CHIP_POOL_MAX">audio.CHIP_POOL_MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/console.blood#L12" target="_blank" rel="noopener" title="audio.CHIP_POOL_MAX on GitHub">pkg/audio/dsp/console.blood ↗</a></div>

```blood sig
pub const audio.CHIP_POOL_MAX: u64
```

<div class="ref-item" id="audio-CONVOLVER_DEFAULT_BLOCK"><a class="ref-name" href="#audio-CONVOLVER_DEFAULT_BLOCK">audio.CONVOLVER_DEFAULT_BLOCK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/convolve.blood#L12" target="_blank" rel="noopener" title="audio.CONVOLVER_DEFAULT_BLOCK on GitHub">pkg/audio/dsp/fx/convolve.blood ↗</a></div>

```blood sig
pub const audio.CONVOLVER_DEFAULT_BLOCK: u64
```

Default overlap-save partition size in samples (`FFT` length `2048`).

<div class="ref-item" id="audio-CONVOLVER_MAX_BLOCK"><a class="ref-name" href="#audio-CONVOLVER_MAX_BLOCK">audio.CONVOLVER_MAX_BLOCK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/convolve.blood#L16" target="_blank" rel="noopener" title="audio.CONVOLVER_MAX_BLOCK on GitHub">pkg/audio/dsp/fx/convolve.blood ↗</a></div>

```blood sig
pub const audio.CONVOLVER_MAX_BLOCK: u64
```

Maximum allowed partition size in samples (`FFT` length `8192`).

<div class="ref-item" id="audio-CONVOLVER_MAX_IR_SAMPLES"><a class="ref-name" href="#audio-CONVOLVER_MAX_IR_SAMPLES">audio.CONVOLVER_MAX_IR_SAMPLES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/convolve.blood#L19" target="_blank" rel="noopener" title="audio.CONVOLVER_MAX_IR_SAMPLES on GitHub">pkg/audio/dsp/fx/convolve.blood ↗</a></div>

```blood sig
pub const audio.CONVOLVER_MAX_IR_SAMPLES: u64
```

Upper bound on impulse-response length in samples (`20 s` at `48 kHz`) to keep upfront memory
bounded on oversized or corrupt inputs.

<div class="ref-item" id="audio-CONVOLVER_MIN_BLOCK"><a class="ref-name" href="#audio-CONVOLVER_MIN_BLOCK">audio.CONVOLVER_MIN_BLOCK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/convolve.blood#L14" target="_blank" rel="noopener" title="audio.CONVOLVER_MIN_BLOCK on GitHub">pkg/audio/dsp/fx/convolve.blood ↗</a></div>

```blood sig
pub const audio.CONVOLVER_MIN_BLOCK: u64
```

Minimum allowed partition size in samples (`FFT` length `512`).

<div class="ref-item" id="audio-DEC_FRAMES"><a class="ref-name" href="#audio-DEC_FRAMES">audio.DEC_FRAMES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/dynamics.blood#L546" target="_blank" rel="noopener" title="audio.DEC_FRAMES on GitHub">pkg/audio/dsp/dynamics.blood ↗</a></div>

```blood sig
const audio.DEC_FRAMES: u64
```

<div class="ref-item" id="audio-DEFAULT_EVENT_SEED"><a class="ref-name" href="#audio-DEFAULT_EVENT_SEED">audio.DEFAULT_EVENT_SEED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/events.blood#L6" target="_blank" rel="noopener" title="audio.DEFAULT_EVENT_SEED on GitHub">pkg/audio/dsp/events.blood ↗</a></div>

```blood sig
pub const audio.DEFAULT_EVENT_SEED: u64
```

Default seed used by event variants that carry per-hit randomization.

<div class="ref-item" id="audio-DENORM_BIAS"><a class="ref-name" href="#audio-DENORM_BIAS">audio.DENORM_BIAS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/fast_math.blood#L6" target="_blank" rel="noopener" title="audio.DENORM_BIAS on GitHub">pkg/audio/core/fast_math.blood ↗</a></div>

```blood sig
pub const audio.DENORM_BIAS: f32
```

<div class="ref-item" id="audio-DRUM_DEFAULTS"><a class="ref-name" href="#audio-DRUM_DEFAULTS">audio.DRUM_DEFAULTS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/console.blood#L15" target="_blank" rel="noopener" title="audio.DRUM_DEFAULTS on GitHub">pkg/audio/dsp/console.blood ↗</a></div>

```blood sig
const audio.DRUM_DEFAULTS: [f32; 4]
```

Per-event drum macros, in the same order as the drum shaper and tape controls.

<div class="ref-item" id="audio-DRUM_MODALS_MAX"><a class="ref-name" href="#audio-DRUM_MODALS_MAX">audio.DRUM_MODALS_MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/drums.blood#L171" target="_blank" rel="noopener" title="audio.DRUM_MODALS_MAX on GitHub">pkg/audio/dsp/synth/drums.blood ↗</a></div>

```blood sig
pub const audio.DRUM_MODALS_MAX: u64
```

<div class="ref-item" id="audio-DRUM_VOICES_MAX"><a class="ref-name" href="#audio-DRUM_VOICES_MAX">audio.DRUM_VOICES_MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/drums.blood#L170" target="_blank" rel="noopener" title="audio.DRUM_VOICES_MAX on GitHub">pkg/audio/dsp/synth/drums.blood ↗</a></div>

```blood sig
pub const audio.DRUM_VOICES_MAX: u64
```

<div class="ref-item" id="audio-FM_DEFAULT_RELEASE_MS"><a class="ref-name" href="#audio-FM_DEFAULT_RELEASE_MS">audio.FM_DEFAULT_RELEASE_MS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/fm.blood#L20" target="_blank" rel="noopener" title="audio.FM_DEFAULT_RELEASE_MS on GitHub">pkg/audio/dsp/synth/fm.blood ↗</a></div>

```blood sig
pub const audio.FM_DEFAULT_RELEASE_MS: f32
```

<div class="ref-item" id="audio-FM_POOL_MAX"><a class="ref-name" href="#audio-FM_POOL_MAX">audio.FM_POOL_MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/console.blood#L8" target="_blank" rel="noopener" title="audio.FM_POOL_MAX on GitHub">pkg/audio/dsp/console.blood ↗</a></div>

```blood sig
pub const audio.FM_POOL_MAX: u64
```

<div class="ref-item" id="audio-LIM_LA"><a class="ref-name" href="#audio-LIM_LA">audio.LIM_LA</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/dynamics.blood#L543" target="_blank" rel="noopener" title="audio.LIM_LA on GitHub">pkg/audio/dsp/dynamics.blood ↗</a></div>

```blood sig
const audio.LIM_LA: u64
```

<div class="ref-item" id="audio-LIM_MA"><a class="ref-name" href="#audio-LIM_MA">audio.LIM_MA</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/dynamics.blood#L545" target="_blank" rel="noopener" title="audio.LIM_MA on GitHub">pkg/audio/dsp/dynamics.blood ↗</a></div>

```blood sig
const audio.LIM_MA: u64
```

<div class="ref-item" id="audio-LIM_MASK"><a class="ref-name" href="#audio-LIM_MASK">audio.LIM_MASK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/dynamics.blood#L544" target="_blank" rel="noopener" title="audio.LIM_MASK on GitHub">pkg/audio/dsp/dynamics.blood ↗</a></div>

```blood sig
const audio.LIM_MASK: u64
```

<div class="ref-item" id="audio-LN_100_F32"><a class="ref-name" href="#audio-LN_100_F32">audio.LN_100_F32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/fast_math.blood#L196" target="_blank" rel="noopener" title="audio.LN_100_F32 on GitHub">pkg/audio/core/fast_math.blood ↗</a></div>

```blood sig
pub const audio.LN_100_F32: f32
```

`ln(100)`: `exp(-t / tau) = 0.01` (1% remaining, -40 dB) at `t = tau * ln(100)`.

<div class="ref-item" id="audio-MODAL_POOL_MAX"><a class="ref-name" href="#audio-MODAL_POOL_MAX">audio.MODAL_POOL_MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/console.blood#L9" target="_blank" rel="noopener" title="audio.MODAL_POOL_MAX on GitHub">pkg/audio/dsp/console.blood ↗</a></div>

```blood sig
pub const audio.MODAL_POOL_MAX: u64
```

<div class="ref-item" id="audio-MONO_CROSSOVER_DEFAULT_HZ"><a class="ref-name" href="#audio-MONO_CROSSOVER_DEFAULT_HZ">audio.MONO_CROSSOVER_DEFAULT_HZ</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood#L7" target="_blank" rel="noopener" title="audio.MONO_CROSSOVER_DEFAULT_HZ on GitHub">pkg/audio/dsp/filters.blood ↗</a></div>

```blood sig
pub const audio.MONO_CROSSOVER_DEFAULT_HZ: f32
```

<div class="ref-item" id="audio-PAUSE_FRAME_SAMPLES"><a class="ref-name" href="#audio-PAUSE_FRAME_SAMPLES">audio.PAUSE_FRAME_SAMPLES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/pause.blood#L8" target="_blank" rel="noopener" title="audio.PAUSE_FRAME_SAMPLES on GitHub">pkg/audio/dsp/speech/pause.blood ↗</a></div>

```blood sig
pub const audio.PAUSE_FRAME_SAMPLES: u64
```

Fixed 20 ms speech-analysis frame length at 16 kHz (`320` samples).

<div class="ref-item" id="audio-PI_F32"><a class="ref-name" href="#audio-PI_F32">audio.PI_F32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/fast_math.blood#L7" target="_blank" rel="noopener" title="audio.PI_F32 on GitHub">pkg/audio/core/fast_math.blood ↗</a></div>

```blood sig
pub const audio.PI_F32: f32
```

<div class="ref-item" id="audio-PLUCK_POOL_MAX"><a class="ref-name" href="#audio-PLUCK_POOL_MAX">audio.PLUCK_POOL_MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/console.blood#L11" target="_blank" rel="noopener" title="audio.PLUCK_POOL_MAX on GitHub">pkg/audio/dsp/console.blood ↗</a></div>

```blood sig
pub const audio.PLUCK_POOL_MAX: u64
```

<div class="ref-item" id="audio-PV_FFT_N"><a class="ref-name" href="#audio-PV_FFT_N">audio.PV_FFT_N</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/vocoder.blood#L8" target="_blank" rel="noopener" title="audio.PV_FFT_N on GitHub">pkg/audio/dsp/speech/vocoder.blood ↗</a></div>

```blood sig
pub const audio.PV_FFT_N: u64
```

Phase-vocoder frame (2048 points: 42.7 ms at 48 kHz) and synthesis hop (75% overlap).

<div class="ref-item" id="audio-PV_HOP"><a class="ref-name" href="#audio-PV_HOP">audio.PV_HOP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/vocoder.blood#L9" target="_blank" rel="noopener" title="audio.PV_HOP on GitHub">pkg/audio/dsp/speech/vocoder.blood ↗</a></div>

```blood sig
pub const audio.PV_HOP: u64
```

<div class="ref-item" id="audio-QUANTUM"><a class="ref-name" href="#audio-QUANTUM">audio.QUANTUM</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/buffer.blood#L9" target="_blank" rel="noopener" title="audio.QUANTUM on GitHub">pkg/audio/core/buffer.blood ↗</a></div>

```blood sig
pub const audio.QUANTUM: u64
```

<div class="ref-item" id="audio-REESE_DEFAULT_RELEASE_MS"><a class="ref-name" href="#audio-REESE_DEFAULT_RELEASE_MS">audio.REESE_DEFAULT_RELEASE_MS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/reese.blood#L30" target="_blank" rel="noopener" title="audio.REESE_DEFAULT_RELEASE_MS on GitHub">pkg/audio/dsp/synth/reese.blood ↗</a></div>

```blood sig
pub const audio.REESE_DEFAULT_RELEASE_MS: f32
```

<div class="ref-item" id="audio-RISER_MIN_FRAMES"><a class="ref-name" href="#audio-RISER_MIN_FRAMES">audio.RISER_MIN_FRAMES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/riser.blood#L5" target="_blank" rel="noopener" title="audio.RISER_MIN_FRAMES on GitHub">pkg/audio/dsp/synth/riser.blood ↗</a></div>

```blood sig
pub const audio.RISER_MIN_FRAMES: u64
```

<div class="ref-item" id="audio-sfx-BRONZE_GONG_S"><a class="ref-name" href="#audio-sfx-BRONZE_GONG_S">audio.sfx.BRONZE_GONG_S</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/velvet.blood#L8" target="_blank" rel="noopener" title="audio.sfx.BRONZE_GONG_S on GitHub">pkg/audio/sfx/velvet.blood ↗</a></div>

```blood sig
pub const audio.sfx.BRONZE_GONG_S: f64
```

Natural ring duration of the bronze tam-tam in seconds.

<div class="ref-item" id="audio-sfx-FOLEY_MIN_GAIN"><a class="ref-name" href="#audio-sfx-FOLEY_MIN_GAIN">audio.sfx.FOLEY_MIN_GAIN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/foley.blood#L25" target="_blank" rel="noopener" title="audio.sfx.FOLEY_MIN_GAIN on GitHub">pkg/audio/sfx/foley.blood ↗</a></div>

```blood sig
pub const audio.sfx.FOLEY_MIN_GAIN: f64
```

The quietest calibrated gain: anything below it tends to vanish after mastering.

<div class="ref-item" id="audio-sfx-HARMONIC_A5"><a class="ref-name" href="#audio-sfx-HARMONIC_A5">audio.sfx.HARMONIC_A5</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/cinema_sfx.blood#L21" target="_blank" rel="noopener" title="audio.sfx.HARMONIC_A5 on GitHub">pkg/audio/sfx/cinema_sfx.blood ↗</a></div>

```blood sig
pub const audio.sfx.HARMONIC_A5: f64
```

<div class="ref-item" id="audio-sfx-HARMONIC_D5"><a class="ref-name" href="#audio-sfx-HARMONIC_D5">audio.sfx.HARMONIC_D5</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/cinema_sfx.blood#L20" target="_blank" rel="noopener" title="audio.sfx.HARMONIC_D5 on GitHub">pkg/audio/sfx/cinema_sfx.blood ↗</a></div>

```blood sig
pub const audio.sfx.HARMONIC_D5: f64
```

D5, A5 and D6: the root, fifth and octave `add_harmonic_tick` rings best on.

<div class="ref-item" id="audio-sfx-HARMONIC_D6"><a class="ref-name" href="#audio-sfx-HARMONIC_D6">audio.sfx.HARMONIC_D6</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/cinema_sfx.blood#L22" target="_blank" rel="noopener" title="audio.sfx.HARMONIC_D6 on GitHub">pkg/audio/sfx/cinema_sfx.blood ↗</a></div>

```blood sig
pub const audio.sfx.HARMONIC_D6: f64
```

<div class="ref-item" id="audio-sfx-SFX_MAX_FRAMES"><a class="ref-name" href="#audio-sfx-SFX_MAX_FRAMES">audio.sfx.SFX_MAX_FRAMES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/track.blood#L15" target="_blank" rel="noopener" title="audio.sfx.SFX_MAX_FRAMES on GitHub">pkg/audio/sfx/track.blood ↗</a></div>

```blood sig
pub const audio.sfx.SFX_MAX_FRAMES: u64
```

Hard cap on stereo frames in one track (20 min at 48 kHz / 10 min at 96 kHz / 5 min at
192 kHz), keeping every track allocation and render loop bounded even for absurd inputs.

<div class="ref-item" id="audio-SFZ_DEFAULT_MAX_VOICES"><a class="ref-name" href="#audio-SFZ_DEFAULT_MAX_VOICES">audio.SFZ_DEFAULT_MAX_VOICES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/voice.blood#L10" target="_blank" rel="noopener" title="audio.SFZ_DEFAULT_MAX_VOICES on GitHub">pkg/audio/sample/voice.blood ↗</a></div>

```blood sig
pub const audio.SFZ_DEFAULT_MAX_VOICES: u64
```

<div class="ref-item" id="audio-SFZ_MAX_VOICES_CAP"><a class="ref-name" href="#audio-SFZ_MAX_VOICES_CAP">audio.SFZ_MAX_VOICES_CAP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/voice.blood#L11" target="_blank" rel="noopener" title="audio.SFZ_MAX_VOICES_CAP on GitHub">pkg/audio/sample/voice.blood ↗</a></div>

```blood sig
pub const audio.SFZ_MAX_VOICES_CAP: u64
```

<div class="ref-item" id="audio-SQRT2_F32"><a class="ref-name" href="#audio-SQRT2_F32">audio.SQRT2_F32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/fast_math.blood#L9" target="_blank" rel="noopener" title="audio.SQRT2_F32 on GitHub">pkg/audio/core/fast_math.blood ↗</a></div>

```blood sig
pub const audio.SQRT2_F32: f32
```

<div class="ref-item" id="audio-SR"><a class="ref-name" href="#audio-SR">audio.SR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/buffer.blood#L6" target="_blank" rel="noopener" title="audio.SR on GitHub">pkg/audio/core/buffer.blood ↗</a></div>

```blood sig
pub const audio.SR: u32
```

<div class="ref-item" id="audio-SR_F32"><a class="ref-name" href="#audio-SR_F32">audio.SR_F32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/buffer.blood#L7" target="_blank" rel="noopener" title="audio.SR_F32 on GitHub">pkg/audio/core/buffer.blood ↗</a></div>

```blood sig
pub const audio.SR_F32: f32
```

<div class="ref-item" id="audio-SR_F64"><a class="ref-name" href="#audio-SR_F64">audio.SR_F64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/buffer.blood#L8" target="_blank" rel="noopener" title="audio.SR_F64 on GitHub">pkg/audio/core/buffer.blood ↗</a></div>

```blood sig
pub const audio.SR_F64: f64
```

<div class="ref-item" id="audio-STUDIO_STEM_COUNT"><a class="ref-name" href="#audio-STUDIO_STEM_COUNT">audio.STUDIO_STEM_COUNT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/kernel.blood#L262" target="_blank" rel="noopener" title="audio.STUDIO_STEM_COUNT on GitHub">pkg/audio/dsp/kernel.blood ↗</a></div>

```blood sig
pub const audio.STUDIO_STEM_COUNT: u64
```

Number of pre-crossover bus stems captured by `Studio.render_block_stems`.

<div class="ref-item" id="audio-SWELL_MAX_FRAMES"><a class="ref-name" href="#audio-SWELL_MAX_FRAMES">audio.SWELL_MAX_FRAMES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/swell.blood#L55" target="_blank" rel="noopener" title="audio.SWELL_MAX_FRAMES on GitHub">pkg/audio/dsp/synth/swell.blood ↗</a></div>

```blood sig
pub const audio.SWELL_MAX_FRAMES: u64
```

Maximum swell duration (`10.0 s` at `48 kHz`).

<div class="ref-item" id="audio-SWELL_MIN_FRAMES"><a class="ref-name" href="#audio-SWELL_MIN_FRAMES">audio.SWELL_MIN_FRAMES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/swell.blood#L53" target="_blank" rel="noopener" title="audio.SWELL_MIN_FRAMES on GitHub">pkg/audio/dsp/synth/swell.blood ↗</a></div>

```blood sig
pub const audio.SWELL_MIN_FRAMES: u64
```

<div class="ref-item" id="audio-SWELL_VOICES"><a class="ref-name" href="#audio-SWELL_VOICES">audio.SWELL_VOICES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/swell.blood#L62" target="_blank" rel="noopener" title="audio.SWELL_VOICES on GitHub">pkg/audio/dsp/synth/swell.blood ↗</a></div>

```blood sig
pub const audio.SWELL_VOICES: u64
```

Number of concurrent overlapping reverse-swell playback voices.

<div class="ref-item" id="audio-TAU_F32"><a class="ref-name" href="#audio-TAU_F32">audio.TAU_F32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/fast_math.blood#L8" target="_blank" rel="noopener" title="audio.TAU_F32 on GitHub">pkg/audio/core/fast_math.blood ↗</a></div>

```blood sig
pub const audio.TAU_F32: f32
```

<div class="ref-item" id="audio-TP_FIR_P1"><a class="ref-name" href="#audio-TP_FIR_P1">audio.TP_FIR_P1</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/dynamics.blood#L277" target="_blank" rel="noopener" title="audio.TP_FIR_P1 on GitHub">pkg/audio/dsp/dynamics.blood ↗</a></div>

```blood sig
const audio.TP_FIR_P1: [f64; 12]
```

<div class="ref-item" id="audio-TP_FIR_P2"><a class="ref-name" href="#audio-TP_FIR_P2">audio.TP_FIR_P2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/dynamics.blood#L278" target="_blank" rel="noopener" title="audio.TP_FIR_P2 on GitHub">pkg/audio/dsp/dynamics.blood ↗</a></div>

```blood sig
const audio.TP_FIR_P2: [f64; 12]
```

<div class="ref-item" id="audio-TP_FIR_P3"><a class="ref-name" href="#audio-TP_FIR_P3">audio.TP_FIR_P3</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/dynamics.blood#L279" target="_blank" rel="noopener" title="audio.TP_FIR_P3 on GitHub">pkg/audio/dsp/dynamics.blood ↗</a></div>

```blood sig
const audio.TP_FIR_P3: [f64; 12]
```

<div class="ref-item" id="audio-VOCAL_MIN_FRAMES"><a class="ref-name" href="#audio-VOCAL_MIN_FRAMES">audio.VOCAL_MIN_FRAMES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/formant.blood#L12" target="_blank" rel="noopener" title="audio.VOCAL_MIN_FRAMES on GitHub">pkg/audio/dsp/synth/formant.blood ↗</a></div>

```blood sig
pub const audio.VOCAL_MIN_FRAMES: u64
```

<div class="ref-item" id="audio-VOCAL_POOL_MAX"><a class="ref-name" href="#audio-VOCAL_POOL_MAX">audio.VOCAL_POOL_MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/console.blood#L10" target="_blank" rel="noopener" title="audio.VOCAL_POOL_MAX on GitHub">pkg/audio/dsp/console.blood ↗</a></div>

```blood sig
pub const audio.VOCAL_POOL_MAX: u64
```

<div class="ref-item" id="audio-WARM_SUB_DEFAULT_REL_C"><a class="ref-name" href="#audio-WARM_SUB_DEFAULT_REL_C">audio.WARM_SUB_DEFAULT_REL_C</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/osc.blood#L151" target="_blank" rel="noopener" title="audio.WARM_SUB_DEFAULT_REL_C on GitHub">pkg/audio/dsp/osc.blood ↗</a></div>

```blood sig
const audio.WARM_SUB_DEFAULT_REL_C: f32
```

Exact `f32` release coefficient matching `WarmSubOsc.set_tight(0.75)` (`78 ms` at `48 kHz`).


## Trait implementations

<p class="ref-impls"><code id="audio-Eq_for_AdsrStage">Eq for audio.AdsrStage</code> <code id="audio-Eq_for_AutoCurve">Eq for audio.AutoCurve</code> <code id="audio-Eq_for_AutoParam">Eq for audio.AutoParam</code> <code id="audio-Eq_for_ChipDuty">Eq for audio.ChipDuty</code> <code id="audio-Eq_for_ChipWave">Eq for audio.ChipWave</code> <code id="audio-Eq_for_ChokeGroup">Eq for audio.ChokeGroup</code> <code id="audio-Eq_for_ChunkMetrics">Eq for audio.ChunkMetrics</code> <code id="audio-Eq_for_CriticReport">Eq for audio.CriticReport</code> <code id="audio-Eq_for_DeclickStrength">Eq for audio.DeclickStrength</code> <code id="audio-Eq_for_EnsembleMode">Eq for audio.EnsembleMode</code> <code id="audio-Eq_for_Error">Eq for audio.Error</code> <code id="audio-Eq_for_FmAlgo">Eq for audio.FmAlgo</code> <code id="audio-Eq_for_FrameLevel">Eq for audio.FrameLevel</code> <code id="audio-Eq_for_Key">Eq for audio.Key</code> <code id="audio-Eq_for_LfoShape">Eq for audio.LfoShape</code> <code id="audio-Eq_for_LiveVadEndpoint">Eq for audio.LiveVadEndpoint</code> <code id="audio-Eq_for_LoopSpec">Eq for audio.LoopSpec</code> <code id="audio-Eq_for_LufsStats">Eq for audio.LufsStats</code> <code id="audio-Eq_for_ModalMaterial">Eq for audio.ModalMaterial</code> <code id="audio-Eq_for_OscShape">Eq for audio.OscShape</code> <code id="audio-Eq_for_PadRole">Eq for audio.PadRole</code> <code id="audio-Eq_for_PadSynthKind">Eq for audio.PadSynthKind</code> <code id="audio-Eq_for_PauseThresholds">Eq for audio.PauseThresholds</code> <code id="audio-Eq_for_QaReport">Eq for audio.QaReport</code> <code id="audio-Eq_for_Rack">Eq for audio.Rack</code> <code id="audio-Eq_for_ReeseTone">Eq for audio.ReeseTone</code> <code id="audio-Eq_for_ResampleCounts">Eq for audio.ResampleCounts</code> <code id="audio-Eq_for_ScaleKind">Eq for audio.ScaleKind</code> <code id="audio-Eq_for_SfzCurve">Eq for audio.SfzCurve</code> <code id="audio-Eq_for_SfzEnvStage">Eq for audio.SfzEnvStage</code> <code id="audio-Eq_for_SfzLoopMode">Eq for audio.SfzLoopMode</code> <code id="audio-Eq_for_SfzOffMode">Eq for audio.SfzOffMode</code> <code id="audio-Eq_for_SfzSection">Eq for audio.SfzSection</code> <code id="audio-Eq_for_SpeechFrames">Eq for audio.SpeechFrames</code> <code id="audio-Eq_for_SvfMode">Eq for audio.SvfMode</code> <code id="audio-Eq_for_SyncAnchor">Eq for audio.SyncAnchor</code> <code id="audio-Eq_for_SyncStart">Eq for audio.SyncStart</code> <code id="audio-Eq_for_VadParams">Eq for audio.VadParams</code> <code id="audio-Eq_for_VoicePart">Eq for audio.VoicePart</code> <code id="audio-Eq_for_Vowel">Eq for audio.Vowel</code> <code id="audio-Json_for_CriticReport">std.Json for audio.CriticReport</code> <code id="audio-Json_for_CriticReportJson">std.Json for audio.CriticReportJson</code> <code id="audio-Json_for_QaReport">std.Json for audio.QaReport</code> <code id="audio-Json_for_QaReportJson">std.Json for audio.QaReportJson</code> <code id="audio-Json_for_SpectralBandsJson">std.Json for audio.SpectralBandsJson</code> <code id="audio-sfx-Eq_for_BreathCycle">Eq for audio.sfx.BreathCycle</code> <code id="audio-sfx-Eq_for_FoleyLevel">Eq for audio.sfx.FoleyLevel</code> <code id="audio-sfx-Eq_for_ModalMaterial">Eq for audio.sfx.ModalMaterial</code> <code id="audio-sfx-Show_for_FoleyLevel">Show for audio.sfx.FoleyLevel</code> <code id="audio-sfx-Show_for_GrainScan">Show for audio.sfx.GrainScan</code> <code id="audio-sfx-Show_for_ModalMaterial">Show for audio.sfx.ModalMaterial</code> <code id="audio-sfx-Show_for_VelvetCue">Show for audio.sfx.VelvetCue</code> <code id="audio-Show_for_AdsrStage">Show for audio.AdsrStage</code> <code id="audio-Show_for_AutoCurve">Show for audio.AutoCurve</code> <code id="audio-Show_for_AutoParam">Show for audio.AutoParam</code> <code id="audio-Show_for_ChipDuty">Show for audio.ChipDuty</code> <code id="audio-Show_for_ChipWave">Show for audio.ChipWave</code> <code id="audio-Show_for_ChokeGroup">Show for audio.ChokeGroup</code> <code id="audio-Show_for_ChunkMetrics">Show for audio.ChunkMetrics</code> <code id="audio-Show_for_CriticReport">Show for audio.CriticReport</code> <code id="audio-Show_for_DeclickStrength">Show for audio.DeclickStrength</code> <code id="audio-Show_for_EnsembleMode">Show for audio.EnsembleMode</code> <code id="audio-Show_for_Error">Show for audio.Error</code> <code id="audio-Show_for_FmAlgo">Show for audio.FmAlgo</code> <code id="audio-Show_for_FrameLevel">Show for audio.FrameLevel</code> <code id="audio-Show_for_Key">Show for audio.Key</code> <code id="audio-Show_for_LfoShape">Show for audio.LfoShape</code> <code id="audio-Show_for_LiveVadEndpoint">Show for audio.LiveVadEndpoint</code> <code id="audio-Show_for_LoopSpec">Show for audio.LoopSpec</code> <code id="audio-Show_for_LufsStats">Show for audio.LufsStats</code> <code id="audio-Show_for_ModalMaterial">Show for audio.ModalMaterial</code> <code id="audio-Show_for_OscShape">Show for audio.OscShape</code> <code id="audio-Show_for_PadRole">Show for audio.PadRole</code> <code id="audio-Show_for_PadSynthKind">Show for audio.PadSynthKind</code> <code id="audio-Show_for_PauseThresholds">Show for audio.PauseThresholds</code> <code id="audio-Show_for_PitchReading">Show for audio.PitchReading</code> <code id="audio-Show_for_QaReport">Show for audio.QaReport</code> <code id="audio-Show_for_Rack">Show for audio.Rack</code> <code id="audio-Show_for_ReeseTone">Show for audio.ReeseTone</code> <code id="audio-Show_for_ResampleCounts">Show for audio.ResampleCounts</code> <code id="audio-Show_for_ScaleKind">Show for audio.ScaleKind</code> <code id="audio-Show_for_SfzCurve">Show for audio.SfzCurve</code> <code id="audio-Show_for_SfzEnvStage">Show for audio.SfzEnvStage</code> <code id="audio-Show_for_SfzLoopMode">Show for audio.SfzLoopMode</code> <code id="audio-Show_for_SfzOffMode">Show for audio.SfzOffMode</code> <code id="audio-Show_for_SpeechFrames">Show for audio.SpeechFrames</code> <code id="audio-Show_for_SvfMode">Show for audio.SvfMode</code> <code id="audio-Show_for_SyncAnchor">Show for audio.SyncAnchor</code> <code id="audio-Show_for_SyncStart">Show for audio.SyncStart</code> <code id="audio-Show_for_VadParams">Show for audio.VadParams</code> <code id="audio-Show_for_VoicePart">Show for audio.VoicePart</code> <code id="audio-Show_for_Vowel">Show for audio.Vowel</code></p>


## Files

| File | Items |
|---|---|
| [pkg/audio/core/buffer.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/buffer.blood) | 27 |
| [pkg/audio/core/fast_math.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/fast_math.blood) | 26 |
| [pkg/audio/core/fft.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/fft.blood) | 6 |
| [pkg/audio/core/foley_sync.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/foley_sync.blood) | 5 |
| [pkg/audio/core/groove.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/groove.blood) | 17 |
| [pkg/audio/core/harmony.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/harmony.blood) | 21 |
| [pkg/audio/core/resample.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/resample.blood) | 16 |
| [pkg/audio/core/ring.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/core/ring.blood) | 11 |
| [pkg/audio/dsp/automation.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/automation.blood) | 11 |
| [pkg/audio/dsp/console.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/console.blood) | 14 |
| [pkg/audio/dsp/dynamics.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/dynamics.blood) | 34 |
| [pkg/audio/dsp/events.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/events.blood) | 3 |
| [pkg/audio/dsp/filters.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/filters.blood) | 52 |
| [pkg/audio/dsp/fx/convolve.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/convolve.blood) | 21 |
| [pkg/audio/dsp/fx/grit.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/grit.blood) | 8 |
| [pkg/audio/dsp/fx/modfx.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/modfx.blood) | 18 |
| [pkg/audio/dsp/fx/saturate.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/saturate.blood) | 19 |
| [pkg/audio/dsp/fx/space.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/fx/space.blood) | 15 |
| [pkg/audio/dsp/kernel.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/kernel.blood) | 4 |
| [pkg/audio/dsp/level.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/level.blood) | 3 |
| [pkg/audio/dsp/osc.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/osc.blood) | 16 |
| [pkg/audio/dsp/speech/declick.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/declick.blood) | 2 |
| [pkg/audio/dsp/speech/pause.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/pause.blood) | 25 |
| [pkg/audio/dsp/speech/vad.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/vad.blood) | 7 |
| [pkg/audio/dsp/speech/vocoder.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/speech/vocoder.blood) | 11 |
| [pkg/audio/dsp/synth/analog_poly.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_poly.blood) | 23 |
| [pkg/audio/dsp/synth/analog_presets.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/analog_presets.blood) | 18 |
| [pkg/audio/dsp/synth/braam.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/braam.blood) | 8 |
| [pkg/audio/dsp/synth/chiptune.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/chiptune.blood) | 16 |
| [pkg/audio/dsp/synth/cinema_drum.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/cinema_drum.blood) | 7 |
| [pkg/audio/dsp/synth/drums.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/drums.blood) | 14 |
| [pkg/audio/dsp/synth/fm.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/fm.blood) | 24 |
| [pkg/audio/dsp/synth/formant.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/formant.blood) | 32 |
| [pkg/audio/dsp/synth/modal.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/modal.blood) | 8 |
| [pkg/audio/dsp/synth/pluck.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/pluck.blood) | 7 |
| [pkg/audio/dsp/synth/reese.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/reese.blood) | 14 |
| [pkg/audio/dsp/synth/riser.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/riser.blood) | 6 |
| [pkg/audio/dsp/synth/swell.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/synth/swell.blood) | 16 |
| [pkg/audio/dsp/voice_pick.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/dsp/voice_pick.blood) | 1 |
| [pkg/audio/sample/sfz.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/sfz.blood) | 26 |
| [pkg/audio/sample/voice.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sample/voice.blood) | 15 |
| [pkg/audio/score/bounce.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/bounce.blood) | 9 |
| [pkg/audio/score/dark.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/dark.blood) | 12 |
| [pkg/audio/score/rack.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/rack.blood) | 16 |
| [pkg/audio/score/score.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/score.blood) | 21 |
| [pkg/audio/score/specs.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/specs.blood) | 24 |
| [pkg/audio/score/voices.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/score/voices.blood) | 7 |
| [pkg/audio/sfx/cinema_sfx.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/cinema_sfx.blood) | 9 |
| [pkg/audio/sfx/foley.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/foley.blood) | 9 |
| [pkg/audio/sfx/grains.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/grains.blood) | 2 |
| [pkg/audio/sfx/modal.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/modal.blood) | 4 |
| [pkg/audio/sfx/sampler.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/sampler.blood) | 2 |
| [pkg/audio/sfx/synth.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/synth.blood) | 18 |
| [pkg/audio/sfx/track.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/track.blood) | 14 |
| [pkg/audio/sfx/velvet.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/sfx/velvet.blood) | 6 |
| [pkg/audio/verify/critic.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/verify/critic.blood) | 6 |
| [pkg/audio/verify/qa.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/audio/verify/qa.blood) | 6 |

# Sinter Kit (Blood)

An open-source **100% Blood SDK** for building professional audio applications and instruments, built directly on Blood's official packages (`pkg/ui`, `pkg/audio`, `pkg/yaml`, `pkg/verify`) and typed effects.

## Live Demos & Native App

- **[ReBirth RB-338 + DX7 + Glitch FX Demo (Web)](https://pmaojo.github.io/sinter-kit-blood/rebirth.html)** — 2× TB-303 (`Acid303`), TR-808, TR-909, DX7/CZ/WT/Wobble chord synth, and master-insert `GlitchRack`. Both DSP audio and all vector canvas widgets (knobs, analog needle VUs, LED VUs, LEDs, XY pad, scope, spectrum) execute directly in `docs/sinter_engines.wasm` (standalone Blood WASM, zero imports).
- **[Sinter Kit Landing Page](https://pmaojo.github.io/sinter-kit-blood/)** — 12 instruments × 9 hardware themes + real Blood-generated SVGs (`docs/rebirth_silver.svg`, `docs/rebirth_dark.svg`).
- **Native macOS App (Blood)**: `apps/rebirth_app` uses `sinter_ui` + `ui.app.run` directly (zero HTML/JS). Package with `./scripts/build-macos-app.sh` or build automatically via GitHub Actions (`.github/workflows/macos-app.yml`).

## Workspace layout (DAW-ready Blood SDK)

- `pkg/sinter_protocol`: opaque IDs, physical/normalized `ParamSpec` curves, sample-accurate `EngineEvent`, and `AudioTelemetry`.
- `pkg/sinter_synth`: real-time safe `SynthEngine` and `AudioEffect` traits, fixed-capacity `VoiceManager` (stealing + choke groups), AHDSR `Envelope`, `ParamSmoother`, `Lfo`, `ModMatrix`, and `assert_engine_contract`.
- `pkg/sinter_dsp`: zero-allocation ADAA tanh waveshaper, RBJ `Biquad` with exact `magnitude_db` EQ response, fractional `StereoDelay` + `sync_delay_samples`, `PatternFilter` (ReBirth PCF), `StereoChorus`, `Compressor`, `Limiter`, 8-line Hadamard `FdnReverb`, and `GlitchRack` (`SweepFilter`, `GlitchRing`, 13 live hold lanes ported from `rackai-effects`).
- `pkg/sinter_nam`: real-time zero-allocation Neural Amp Modeler (`.nam`) inference in pure Blood (`LstmAmp`, dilated causal `WaveNetBlock`, and stereo `NamProcessor` over `audio.tanh7`).
- `pkg/sinter_engine`: multi-channel `MixerBus` (equal-power pan, solo-in-place, mute, metering), full stereo `MasterRack` (Distortion → PCF → Chorus → Compressor → Tempo-Synced Ping-Pong Delay → FDN Reverb → Limiter), and 4-unit `RebirthRack` with per-instrument continuous FX sends (`dist`, `pcf`, `glitch`, `delay`, `reverb`) into `GlitchRack` + `MasterRack`.
- `pkg/sinter_graph`: declarative `AudioGraphSpec`, topological compiler (rejecting undeclared cycles, allowing `feedback: true` 1-block delay edges), and zero-allocation `GraphRuntime`.
- `pkg/sinter_logic`: `Tempo`/`TimeSignature`/`MusicalPosition`, `Transport`, serializable `Project`/`Track`/`Clip`/`Note` document (`std.json` + `std.sys.Fs`), `History` undo/redo with coalescing, `MidiLearn`, scales/chords/voice leading, Euclidean/polymeter/conditional sequencers, `ChordSequencer` (Dub/Dubstep progressions), `Arpeggiator`, `ClockDivider`, `MidiFxChain`, `AutomationPlayer` (`Read`/`Touch`/`Latch`/`Write`) + `WarpMarker`s, `SessionGrid`, `swing_offset_beats`, `SongChain`, `CompiledArrangement`, `note_ops`, and `sample_edit`.
- `pkg/sinter_ui`: hardware UI SDK over Blood's `pkg/ui` with 9 themes (`studio_dark`, `classic_synth`, `west_coast`, `orbital_poly`, `micro_graphite`, `modern_flat`, `rebirth_silver`, `tr808_charcoal`, `tr909_classic`), pure gesture math, `VuBallistics`, SVG exporter, hardware controls (`knob`, `fader`, `vu_meter`, `led`, `xy_pad`, `step_row`, `piano_keyboard`, `rotary_selector`, TR-808 colored steps, rack screws), editors (`ahdsr_editor`, `eq_curve_display`, `waveform_display`, Bézier `patchbay`), and DAW views (`transport_bar`, `mixer_strip`, `piano_roll_view`, `timeline_view`).
- `pkg/sinter_catalog`: declarative catalogue of 12 instruments and 8 core effects with factory presets and automatic `PanelSpec` generation.
- `pkg/sinter_instruments`: all 12 built-in `SynthEngine`s + ReBirth-grade `Acid303`, `AcidPattern`/`AcidBank` (`A1..B4`), `ClassicDrumMachine` (`Tr808` / `Tr909`, 11 voices + hi-hat choke + per-voice `DrumVoiceSend`/`DrumFxBuses`), and `Dx7ChordSynth` (6-op DX7 FM, CZ Phase Distortion, Wavetable, Wobble Sub), all verified by `assert_engine_contract`.
- `pkg/sinter_sdk`: unified facade with declarative panel JSON and offline WAV bounce over `audio.core`.
- `apps/hello_synth`: vertical-slice polyphonic subtractive synth using `sinter_synth` + `audio.LadderFilter` + `sinter_ui` + `ui.app` (supports `--svg` headless panel export).
- `apps/rebirth_app`: native desktop ReBirth RB-338 + DX7 + Glitch FX UI app built directly with `sinter_ui` + `ui.app.run` (zero HTML/JS).
- `apps/sinter_cli`: CLI tool (`version`, `catalog`, `panel [theme] [out.svg]`, `rebirth-panel [theme] [out.svg]`).
- `apps/sinter_wasm`: standalone WebAssembly cdylib exporting all 12 engines, ReBirth/DX7/Glitch DSP (`sinter_rebirth_*`), and pure vector UI draw commands (`sinter_ui_*`).
- `bench/dubstep_vs_rust`: apples-to-apples Rust vs. Blood (`std.f64`, `audio.fast_math`, and zero-unsafe `std.simd.f32x4`) Dubstep Synth + 6 FX benchmark.

## Quick start

```sh
blood pkg lock
blood load .
blood check
blood test
```

Run the CLI or desktop UI demo (macOS Metal, or Linux with `wgpu-native` v29; WebAssembly with `wasm-ld` via `--target wasm32`):

```sh
blood run sinter_cli.main -- catalog
blood run hello_synth.main
```

## License

Dual MIT OR Apache-2.0.

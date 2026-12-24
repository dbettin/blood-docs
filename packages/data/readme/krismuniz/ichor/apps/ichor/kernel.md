# ichor

A monorepo for building audio plugins in [Blood](https://github.com/anomalyco/blood), plus the synths built with it. The framework is called **Vessel**. You write the DSP in Blood, describe the plugin in two JSON files, and write the editor as a web page. Vessel turns that into CLAP, VST3 and AUv2 plugins, a standalone app and a web app. Every build runs the same Blood kernel, compiled natively for the plugins and to WebAssembly for the browser. The two produce bit-identical output on each app's reference scene.

**Ichor** is the flagship app, an MPE wavetable synth. **Seed** is a small subtractive synth meant as the starting point for your own. Fork either one with `tools/new-app.sh`.

You can play both in the browser at [projects.krismuniz.com/ichor](https://projects.krismuniz.com/ichor/), and plugin builds for macOS, Linux and Windows are on the [releases page](https://github.com/krismuniz/ichor/releases).

> **Note:** `ichor` and `Vessel` are codenames. The product names come later.

## Making Your Own

Pick the app closest to what you want, then copy it under a new name & plugin id:

```sh
tools/new-app.sh drone "Drone" com.example.drone          # from Seed
tools/new-app.sh mywave "My Wave" com.example.mywave ichor  # from Ichor
tools/build.sh drone
```

The copy gets its own plugin id, AU codes, Blood package & browser storage, so it installs next to the original without clashing. From there you edit the kernel in `apps/drone/kernel`, the parameters in `apps/drone/params.json`, and the editor in `apps/drone/editor`. Seed's kernel is about 200 lines of voice logic on top of `pkg/dsp`, which makes it a good place to read first.

An app is a folder with four things in it:

```
apps/<app>/plugin.json   id, name, vendor, kind (instrument or effect), MPE, editor size, AU codes
apps/<app>/params.json   the parameter table, append-only
apps/<app>/kernel/       a Blood package that exports the Vessel kernel ABI
apps/<app>/editor/       the editor page (HTML, CSS, ES modules)
apps/<app>/check/        optional: scene.json for the native/web gate, and CLAP checks in C
```

The kernel ABI is about 20 functions, documented in [docs/kernel-abi.md](docs/kernel-abi.md). The host owns all memory, so the kernel never allocates, and a `@budget(max_heap_allocs: 0)` test proves it for every app.

## Ichor

- Two wavetable oscillators with six built-in tables of 16 frames each. Every frame is stored as a harmonic spectrum and rendered at 20 band limits half an octave apart, so notes keep their top end without aliasing.
- Up to 8 unison voices per oscillator with detune, blend and stereo spread, plus a sub oscillator and noise.
- A zero-delay-feedback state-variable filter (low, band, high, notch) with drive, key tracking and envelope.
- Amp and mod envelopes, an LFO with five shapes, a ping-pong delay and an eight-line FDN reverb.
- 16 voices, sustain pedal, pitch bend, sample-accurate notes and automation.
- MPE, with per-note bend, pressure and slide routed to wavetable position and cutoff. It reads MPE controllers over MIDI as well as CLAP and VST3 note expressions. The MIDI decoder lives in `pkg/dsp`, so the plugins and the web app read MPE the same way. The on-screen keys are expressive too. Hold one and drag up for pressure or sideways to bend.
- An editor that shows modulation live, with the playing wavetable frame, the modulated cutoff on the filter curve, depth rings on target knobs, envelope levels, the LFO's trace and an output scope.

## Build

You need Blood 0.0.21, Node 22, CMake 3.21 or later and a C/C++ toolchain. CLAP, clap-wrapper and choc are git submodules in `deps/`, so clone with `git clone --recursive` (or run `git submodule update --init` in an existing clone). On macOS, Blood's static library output also needs `brew install llvm@21 lld`.

```sh
tools/build.sh ichor        # tests, kernel, web app, consistency gate, plugins, app checks
tools/build.sh ichor web    # kernel and web app only
tools/build.sh all          # every app
```

Each app builds into `build/<app>`. The plugins land in `build/<app>/native/out` and the web app in `build/<app>/web`, which any static server can host. The page has to be served over HTTP, since browsers won't load ES modules or wasm from `file://`.

## Layout

```
pkg/dsp          the Blood DSP library: wavetables and FFT, SVF, ADSR, delay, FDN reverb, MIDI
vessel/clap      the CLAP core (plugin.c), the editor host (gui.cpp) and the kernel ABI (kernel.h)
vessel/web       the wasm engine, the AudioWorklet and the editor's bridge to either engine
vessel/kit       editor controls, the param model, boot and base styles
vessel/tools     codegen from plugin.json and params.json, and the asset embedder
vessel/CMakeLists.txt  one CMake project that builds any app through clap-wrapper
apps/ichor       the MPE wavetable synth
apps/seed        the starter synth
deps             CLAP, clap-wrapper and choc, as git submodules
tools            build, new-app, packaging, the Pages site, screenshots and the checks every app runs
site             the landing page for the web apps
docs/adr         architecture decisions, numbered, append-only
docs/research    the research each decision cites
```

`pkg/dsp` is a plain Blood package, so a project outside this repo can depend on it with `blood pkg add github:<owner>/<repo>@<tag> --path pkg/dsp`.

## How Decisions Get Made

Every choice that shapes the sound or the code gets an ADR in `docs/adr`. An ADR says what we decided, what we measured or read to decide it, and what would make us change our minds. Research notes live in `docs/research` with their sources.

Changes are gated on measurements such as allocations on the audio thread, native vs wasm output, plugin validators and pitch through the built binary. The gates and their status are in `docs/gates.md`.

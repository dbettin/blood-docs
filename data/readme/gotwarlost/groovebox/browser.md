# Pulse GB–08

A browser groovebox with a Blood WebAssembly audio engine and an editor built with Blood UI. WASM binaries are ignored by Git. Build both modules before serving a fresh checkout. Playback uses Node 20+ and a modern browser.

## Start

```sh
cd ~/projects/groovebox
node server.mjs
```

Open http://127.0.0.1:4173 and press Space. Selecting a groove or taal puts focus on the transport so Space immediately starts or stops playback. On narrow screens, scroll below the pads for the mixer. Use localhost because AudioWorklet requires a secure context. Set PORT to choose another port. The server only serves the application assets.

## Play

Choose **Drums** or **Tabla** at the top. Each remembers its pattern, tempo, timing, mixer, samples and 64 edits of undo history. Drums starts with Night drive and Tabla starts with Teentaal. Switching while playing starts the other pattern at beat one. Switching while stopped stays silent. Master volume and playback are shared and stay outside both histories.

Drums groups 18 one-bar grooves by genre. Tabla lists six taals. The menu opens over the running sequencer. Use Tab and Shift+Tab to navigate, Enter to expand a group or select a pattern, and Escape to dismiss. The menu shows Custom until the pads match a known pattern in the current cycle. A match updates the name without changing tempo, swing, speed, samples or mixer settings. Reselecting the current pattern preserves your edits. Choosing a different groove loads its rhythm, tempo, swing amount and swing division. Undo restores the previous pattern and timing. Your samples, mixer settings and master level stay in place.

The drum grid counts sixteenths as **1 e & a** through **4 e & a**, with step numbers underneath. The count follows the playhead at the selected swing amount.

Try Classic rock for a straight backbeat, Chicago shuffle for triplet eighths, and Jazz swing for a ride pattern played on the hats. The 1/8 swing setting moves the offbeat eighth inside each beat. The original 1/16 mode moves alternate sixteenths. Both keep the 16-pad grid and the same bar length. Older project files default to 1/16.

- Click or drag across pads to write or erase steps. Press Enter to toggle a focused pad. Space always starts or stops playback. A pad drag or channel fader drag counts as one edit.
- Undo with Cmd/Ctrl+Z and redo with Cmd/Ctrl+Shift+Z, or use the toolbar. The last 64 edits cover patterns, presets, timing, mixer controls and imported samples. Play and stop stay independent. A new edit after undo discards the redo branch.
- Opening a project stops playback and resets both histories. Rejected files leave the current session intact. History lasts only until you open a project or reload the page.
- Play voices with 1–8 or click their names. Mute and solo also affect auditioning. The closed hat chokes the open hat.
- Load a sample with the up arrow. Samples are decoded to 48 kHz mono, up to ten seconds and 32 MB per file. Each track retriggers a single voice.
- Save downloads both instruments, the selected mode, master level and imported sounds in one version 2 JSON file. Open also accepts version 1 projects. It selects the matching instrument and initializes the other with its default pattern. Save before refreshing. There is no autosave.
- Export WAV renders only the active instrument, one bar or taal cycle from step one at 48 kHz, stereo PCM16. Playback continues independently. Sound tails crossing the last step are cut at the bar boundary.

## Source

- `core/session.blood` owns both workspaces, playback intent and master level on the main thread. Each workspace has a ring of 65 versions that stores the current song plus up to 64 undo or redo steps. Each track holds a sample ID. The browser retains decoded PCM and filenames while any reachable version uses them.
- `core/commands.blood` applies typed commands. The browser passes UTF-8 JSON to `gb_dispatch` and reads `gb_snapshot` after changes. Only the current musical settings and changed audio buffers cross into the AudioWorklet. The worklet retains its own real-time render state.
- `core/catalog.blood` defines the 18 grooves and the stable IDs used in project files. Add grooves with one-based step lists. ID 3 is reserved for Custom.
- `core/taal.blood` defines each cycle as a sequence of typed bols, including rests, with its wave and group lengths. Blood compiles these into the same row masks used by the sequencer.
- `core/music.blood` checks saved musical settings and implements step queries and edits. `app.js` uses `gb_catalog` for stock sound names and manages decoded audio resources. Only the main thread encodes or decodes catalog and project data.

- `core/project.blood` writes version 2 projects and reads versions 1 and 2, including base64 sample encoding and validation. `SavedMusic` in `core/music.blood` supplies the legacy defaults. The browser passes UTF-8 labels and raw mono float32 PCM to Blood. A stock sample occupies a null slot in the file. Each imported sample can contain up to 480,000 frames. The project limit is 48,000,000 bytes for up to 16 sounds. The resource table always puts the eight drum rows first, followed by the eight tabla rows.
- `core/wav.blood` renders a copy of the engine in 1,024-frame blocks and writes the RIFF header and interleaved 16-bit samples. It preserves the original exporter’s truncation toward zero.
- `core/main.blood` synthesizes the stock drum and tabla kits. The original `gb_mix` and `gb_frames` helpers remain available for the reference tests.
- `core/engine.blood` owns transport, track cursors, gains, timing and commands. `core/render.blood` advances the sequencer, mixes voices and soft-clips the stereo output. Its render function has a zero-heap-allocation budget.
- `core/exports.blood` exposes the ABI. Each WASM instance has one host-allocated, Blood-initialized engine record and eight equal sample slots. Larger imports grow the slots and refresh memory views outside rendering. Dropping the instance releases the heap.
- `ui/` is the shared `panel` package. It depends only on `core` and `ui`. `view.blood` owns the scene and message handler, `transport.blood` the pattern picker and transport, `widgets.blood` the reusable controls and `sequencer.blood` the mixer and grid. `panel.blood` computes the same beat offsets for layout and drag hit testing.
- `browser/surface.blood` hosts the scene on `ui.web.Surface`. The browser draws Blood’s frame with the packaged Canvas 2D renderer. The standard accessibility and text input layers follow the scene. `browser.js` exchanges snapshots, actions and playhead events with the audio host.
- `engine.js` passes settings, samples and commands to Blood. A worklet callback calls `gb_render` once per block of up to 4,096 frames. Blood returns planar stereo and (step, frame offset) pairs. Both the AudioWorklet in `processor.js` and WAV export use this adapter. `app.js` hosts the UI, loads samples and handles browser file I/O.

## Trace a pattern selection

1. `patterns()` in `ui/transport.blood` uses a Blood kit popover, radio rows derived from the catalog and a single-open accordion for Drums. Choosing Rupak emits `.Choose(20)`.
2. `on()` in `ui/view.blood` closes the picker, requests focus on the Play button and queues the preset command. The stable path to that control works with both keyboard and pointer activation.
3. `browser.js` drains the action queue after the frame. `app.js` dispatches the command to the session, updates the worklet and returns a snapshot via `gb_update`.
4. The next draw reads the viewport dimensions. `grid_for()` divides the available space into groups of 3, 2 and 2. The mixer moves below the grid when the inner width drops below 800 points.

## Native integration

The same callbacks can be linked into a native Blood window. A minimal compile check in a package depending on `panel` and `ui` looks like this.

```blood
namespace desktop
pub fn main() -> u8 {
    provide { ui.WindowHost } {
        ui.run("Pulse", 1200.0, 800.0, panel.initial(), panel.draw, panel.on)
    }
}
```

This demonstrates the window boundary. A complete native host must consume `State.pending`, dispatch edits, call `State.update` with fresh snapshots, advance the playhead and implement platform audio and file operations. The headless scene test exercises the shared view without a browser.

## Development

This Mac has Blood 0.0.20 and Zig 0.13.0 in the ignored .tools directory. The build uses optimized development mode because the bundled linker is older than the LLVM version needed for release ThinLTO. The shared panel, web host and core share a Blood workspace and root `package.lock`. Both build scripts check and test the workspace, then build their respective WASM modules. Rebuild both after changing shared types or the catalog.

`panel.sh` also runs `prepare-host.mjs`. It copies the locked Blood package’s browser modules into the ignored `web/` directory, adds hooks for a retained window and frame completion, and selects Canvas 2D because the package omits the demo’s WebGPU shader. Review those hooks when upgrading Blood. The script fails if an expected integration point changes.

```sh
sh build.sh
sh panel.sh
node test.mjs
node tests/bench.mjs
PORT=0 node smoke.mjs
```

`tests/reference.mjs` preserves the JavaScript engine from bebe89b with one extra tick argument for sample offsets. The application never imports it. `tests/parity.mjs` compares both stereo channels (absolute tolerance 1e-6) and requires identical step numbers and offsets. The Node test covers changes during playback, including sample-bank growth. The browser test passes all 24 real presets to the comparison and exercises all four speeds for each taal. Set `REFERENCE_WASM` to a pre-migration core.wasm to use it for the reference side. Otherwise the reference calls the preserved helpers in the current binary.

The music tests use `tests/catalog.json`, a snapshot of the resolved Phase 1 catalog at 2346fd4. They compare all presets, including exact swing amounts, masks and taal strokes. Keep the fixture independent of the Blood implementation. When adding new presets, extend the expected cases and preserve existing IDs.

Blood tests cover history rollover, branching, sample references and gesture grouping. `tests/session.mjs` checks the WASM command boundary and atomic project loading. `tests/editor.mjs` exercises the real controls in Chrome and checks the settings delivered to the worklet.

The file tests cover version 1 project compatibility, Unicode labels, sample bytes and rejection without replacing the active song. Use `TEST_LARGE_PROJECT=1 node test.mjs` to include sixteen ten-second samples. The browser suite compares every WAV byte against the previous JavaScript encoding for all 42 timing variants.

The optional benchmark measures warmed rendering and channel copies in Node, with all eight voices active. It excludes browser scheduling and device latency. The Blood mixer evaluates a continued fraction for tanh between −2 and 2 and uses the standard library for larger peaks. A native test checks the approximation against the library.

The browser test uses Chrome and playwright-core. It measures a live AudioWorklet signal, checks playback and editing, validates a WAV, then imports it and reloads a saved project. The engine test compares 128-frame blocks against offline rendering.

This is a browser prototype. Native audio device support, a desktop host, MIDI, recording, persistent sessions and plug-ins are outside this build. There is no guarantee of glitch-free playback under load.

## Indian taals

In Tabla mode, choose Dadra (3+3), Rupak (3+2+2), Keherwa (4+4), Jhaptal (2+3+2+3), Deepchandi (3+4+3+4) or Teentaal (4+4+4+4). Each column is one matra. Taal presets start at 2×. Use 1×, 2×, 3× or 4× to play that many matras per BPM pulse. This speeds up the pattern without changing pitch or adding strokes. The Layakari control shows the duration of one cycle, which is also the WAV export length. At 120 BPM, Keherwa takes 4 seconds at 1× and 2 seconds at 2×. Saved projects retain their speed and older files open at 1×.

**Sam** is the first beat, **tali** is a clap and **khali** is a wave. Each division (vibhag) starts with a marker. X marks a clapped sam and counts as the first tali. Subsequent numbers count claps, skipping khali (0). Teentaal, Jhaptal and Deepchandi use X 2 0 3. Dadra and Keherwa use X 0. Rupak starts with sam and khali together, so its two claps are numbered 1 and 2, giving 0 1 2.

The theka is the characteristic pattern of strokes (bols) for a taal. On narrow grids, read the bols in groups from left to right, then top to bottom. A dash is a rest and ×2 means two voices play together.

These are simplified practice thekas with synthesized tabla-like strokes. They use a straight pulse so the swing controls are hidden. Each row triggers one bol. Editing or clearing keeps the cycle length. Choosing Drums restores its kit and sixteenth-note grid. Imported samples override the corresponding rows only in the instrument where you loaded them.

Pattern references include the [teaching chart](https://tanpura.online/articles/tabla-taals-chart/) and [BKRTC tabla syllabus](https://bkrtc.org/syllabus.php?l=hi&lang=bn&s=tabla). Stroke names and thekas vary across traditions.

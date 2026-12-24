# Pulse GB–08

A browser groovebox with a Blood WebAssembly audio engine and an editor built with Blood UI. WASM binaries are ignored by Git. Build both modules before serving a fresh checkout. Playback uses Node 20+ and a modern browser.

## Start

```sh
cd ~/projects/groovebox
node server.mjs
```

Open http://127.0.0.1:4173 and press Space. Selecting a groove or taal puts focus on the transport so Space immediately starts or stops playback. On narrow screens, scroll below the pads for the mixer. Use localhost because AudioWorklet requires a secure context. Set PORT to choose another port. The server only serves the application assets.

## Deploy to DreamHost

The public app is [gotwarlost.online/groovebox/](https://gotwarlost.online/groovebox/). Run the following from a checkout that can build both WASM modules. The local machine needs Node, curl, rsync and noninteractive SSH access via the `gwl` alias. DreamHost serves static files over HTTPS.

```sh
node deploy.mjs
node tests/live.mjs
```

The first command rebuilds, runs the Node tests and publishes the current working tree. Use `node deploy.mjs --check` to build and stage locally without connecting. Use `--existing-build` only when both modules and the generated web host are already current. The second command uses Playwright and installed Chrome to check HTTPS cache headers and start and stop audio with touch and mouse input.

Only the runtime files in `assets.mjs` are staged. The script creates `~/gotwarlost.online/groovebox/` on first use, with its own Apache settings. It leaves the domain root and its index alone. A content hash names each release under `groovebox/releases/`. The generated HTML base URL keeps the stylesheet, JavaScript imports, WASM and lazily loaded audio worklet together. Browsers revalidate the entry page and may cache versioned assets for a year.

The script compares every release file over HTTPS before replacing the app index with a single rename. Unchanged releases are reused. Older releases stay on the server for open tabs and rollback. When switching builds the script prints a rollback command. To switch manually, use `node deploy.mjs --activate BUILD_ID` with a previous 20-character ID from `ssh gwl 'ls gotwarlost.online/groovebox/releases'`. Reload an open page to pick up a new build.

## Play

Choose **Drums** or **Tabla** at the top. Each remembers its pattern, tempo, timing, mixer, samples and 64 edits of undo history. Drums starts with Night drive and Tabla starts with Teentaal. Switching while playing starts the other pattern at beat one. Switching while stopped stays silent. Master volume and playback are shared and stay outside both histories.

Drums groups 18 one-bar grooves by genre. Tabla groups 22 taals by matra count, covering 3 through 14 matras plus 16, 18 and 28. The current cycle’s group opens automatically, even after editing. The menu opens over the running sequencer. Use Tab and Shift+Tab to navigate, Enter to expand a group or select a pattern, and Escape to dismiss. The menu shows Custom until the pads match a known pattern in the current cycle. A match updates the name without changing tempo, swing, samples or mixer settings. Reselecting the current pattern preserves your edits. Choosing a different groove loads its rhythm, tempo, swing amount and swing division. Undo restores the previous pattern and timing. Your samples, mixer settings and master level stay in place.

The circle in the transport fills clockwise once per drum bar or tabla avartan. The top mark is the start of the cycle. The other ticks mark drum beats or the starts of vibhags, with Khali in blue. The fill follows the playhead even when the grid scrolls out of view. On narrow screens the circle replaces the playback status label above the counter.

The drum grid counts sixteenths as **1 e & a** through **4 e & a**, with step numbers underneath. A single playhead sweeps across all eight rows. Triggered pads brighten briefly. The line follows the audio clock, including swing and tabla subdivisions, and hides when you scroll away from the playing step. With reduced motion enabled it moves a step at a time.

Try Classic rock for a straight backbeat, Chicago shuffle for triplet eighths, and Jazz swing for a ride pattern played on the hats. The 1/8 swing setting moves the offbeat eighth inside each beat. The original 1/16 mode moves alternate sixteenths. Both keep the 16-pad grid and the same bar length. Older project files default to 1/16.

When the full pattern does not fit, swipe horizontally over the pads or counts. Voice names stay pinned. Use the scrollbar, page buttons, horizontal trackpad gestures or Shift+wheel to move through the pattern. **Follow** pages with playback and returns to the start on each loop. Manual scrolling turns it off. Tap Follow to resume.

- Drag the tempo slider to hear changes immediately. One Undo restores the tempo before the drag. Drums uses a linear BPM scale and Tabla uses a logarithmic MPM scale. Use − or + for single steps. With the slider focused, Left and Right adjust by one, or by ten with Shift.
- For an exact tempo, type into the number field. Press Enter or click away to apply it. Escape, an empty field or an out-of-range value restores the previous tempo.
- On touchscreens, tap a pad to toggle it or hold briefly before dragging to paint. Swipe vertically to scroll to the mixer.
- With a mouse, click or drag across pads to write or erase steps. Press Enter to toggle a focused pad. Space always starts or stops playback. A pad drag or channel fader drag counts as one edit.
- Undo with Cmd/Ctrl+Z and redo with Cmd/Ctrl+Shift+Z, or use the toolbar. The last 64 edits cover patterns, presets, timing, mixer controls and imported samples. Play and stop stay independent. A new edit after undo discards the redo branch.
- Opening a project stops playback and resets both histories. Rejected files leave the current session intact. History lasts only until you open a project or reload the page.
- Play voices with 1–8 or click their names. Mute and solo also affect auditioning. The closed hat chokes the open hat.
- Load a sample with the up arrow. Samples are decoded to 48 kHz mono, up to ten seconds and 32 MB per file. Each track retriggers a single voice.
- Save downloads both instruments, the selected mode, master level and imported sounds in one version 3 JSON file. Open also accepts versions 1 and 2. For version 1 it selects the matching instrument and initializes the other with its default pattern. Save before refreshing. There is no autosave.
- Export WAV renders only the active instrument, one bar or taal cycle from step one at 48 kHz, stereo PCM16. Playback continues independently. Sound tails crossing the last step are cut at the bar boundary.

## Source

- `core/session.blood` owns both workspaces, playback intent and master level on the main thread. Each workspace has a ring of 65 versions that stores the current song plus up to 64 undo or redo steps. Each track holds a sample ID. The browser retains decoded PCM and filenames while any reachable version uses them.
- `core/commands.blood` applies typed commands. The browser passes UTF-8 JSON to `gb_dispatch` and reads `gb_snapshot` after changes. Only the current musical settings and changed audio buffers cross into the AudioWorklet. The worklet retains its own real-time render state.
- `core/catalog.blood` defines the 18 grooves and the stable IDs used in project files. Add grooves with one-based step lists. ID 3 is reserved for Custom.
- `core/taal.blood` defines each cycle as a sequence of typed bols, including rests, with its khali positions and vibhag lengths. Blood compiles these into the same row masks used by the sequencer.
- `core/music.blood` checks saved musical settings and implements step queries and edits. `app.js` uses `gb_catalog` for stock sound names and manages decoded audio resources. Only the main thread encodes or decodes catalog and project data.

- `core/project.blood` writes version 3 projects and reads versions 1 through 3, including base64 sample encoding and validation. `SavedMusic` in `core/music.blood` supplies the legacy defaults. The browser passes UTF-8 labels and raw mono float32 PCM to Blood. A stock sample occupies a null slot in the file. Each imported sample can contain up to 480,000 frames. The project limit is 48,000,000 bytes for up to 16 sounds. The resource table always puts the eight drum rows first, followed by the eight tabla rows.
- `core/wav.blood` renders a copy of the engine in 1,024-frame blocks and writes the RIFF header and interleaved 16-bit samples. It preserves the original exporter’s truncation toward zero.
- `core/main.blood` synthesizes the stock drum and tabla kits. The original `gb_mix` and `gb_frames` helpers remain available for the reference tests.
- `core/engine.blood` owns transport, track cursors, gains, timing and commands. `core/render.blood` advances the sequencer, mixes voices and soft-clips the stereo output. Its render function has a zero-heap-allocation budget.
- `core/exports.blood` exposes the ABI. Each WASM instance has one host-allocated, Blood-initialized engine record and eight equal sample slots. Larger imports grow the slots and refresh memory views outside rendering. Dropping the instance releases the heap.
- `ui/` is the shared `panel` package. It depends only on `core` and `ui`. `view.blood` owns the scene and message handler, `transport.blood` the pattern picker and transport, `widgets.blood` the reusable controls and `sequencer.blood` the mixer and grid. `panel.blood` computes the same beat offsets for layout and drag hit testing.
- `browser/surface.blood` hosts the scene on `ui.web.Surface`. The browser draws Blood’s frame with the packaged Canvas 2D renderer. `prepare-host.mjs` includes `canvas-strokes.js` to paint the solid lines and arcs sent by Blood’s canvas. The standard accessibility and text input layers follow the scene. `browser.js` exchanges snapshots, actions and playhead events with the audio host.
- `engine.js` passes settings, samples and commands to Blood. A worklet callback calls `gb_render` once per block of up to 4,096 frames. Blood returns planar stereo and (step, frame offset) pairs. Both the AudioWorklet in `processor.js` and WAV export use this adapter. `app.js` hosts the UI, loads samples and handles browser file I/O.

## Trace a pattern selection

1. `patterns()` in `ui/transport.blood` uses a Blood kit popover, radio rows derived from the catalog and a single-open accordion for each instrument. Choosing Rupak emits `.Choose(20)`.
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

`tests/reference.mjs` adapts the JavaScript engine from bebe89b to read four mask words and report frame offsets. The application never imports it. `tests/parity.mjs` compares both stereo channels (absolute tolerance 1e-6) and checks each grid step and its frame offset against the reference engine. The Node test covers changes during playback, including sample-bank growth. The browser test passes all 40 presets to the comparison and checks each taal at its default MPM and at 80, 120 and 200 MPM. Set `REFERENCE_WASM` to a pre-migration core.wasm to use it for the reference side. Otherwise the reference calls the preserved helpers in the current binary.

The music tests use `tests/catalog.json`, a snapshot of the resolved Phase 1 catalog at 2346fd4. They compare the original presets, including exact swing amounts, masks and taal strokes. Keep the fixture independent of the Blood implementation. When adding new presets, extend the expected cases and preserve existing IDs.

Blood tests cover history rollover, branching, sample references and gesture grouping. `tests/session.mjs` checks the WASM command boundary and atomic project loading. `tests/editor.mjs` exercises the real controls in Chrome and checks the settings delivered to the worklet.

The file tests cover version 1 and 2 project compatibility, Unicode labels, sample bytes and rejection without replacing the active song. Use `TEST_LARGE_PROJECT=1 node test.mjs` to include sixteen ten-second samples. The browser suite compares every WAV byte against the previous JavaScript encoding for all 78 timing variants.

The optional benchmark measures warmed rendering and channel copies in Node, with all eight voices active. It excludes browser scheduling and device latency. The Blood mixer evaluates a continued fraction for tanh between −2 and 2 and uses the standard library for larger peaks. A native test checks the approximation against the library.

The browser test uses Chrome and playwright-core. It measures a live AudioWorklet signal, checks playback and editing, validates a WAV, then imports it and reloads a saved project. The engine test compares 128-frame blocks against offline rendering.

This is a browser prototype. Native audio device support, a desktop host, MIDI, recording, persistent sessions and plug-ins are outside this build. There is no guarantee of glitch-free playback under load.

## Indian taals

The original six thekas are Dadra (3+3), Rupak (3+2+2), Keherwa (4+4), Jhaptal (2+3+2+3), Deepchandi (3+4+3+4) or Teentaal (4+4+4+4). Each column in these six taals is one matra. Tabla tempo is measured in matras per minute (MPM), from 20 to 400. Drums keeps its 50–220 BPM range.

**Tabla accompaniment** plays the written theka once per avartan. Each column passes under the playhead once, including rests and subdivisions. The transport shows the duration of one avartan in seconds. WAV export covers exactly that cycle. At 120 MPM, both Teentaal and Rudra take eight seconds. Rudra has more attacks in those eight seconds because its score contains more bols.

Each preset has an explicit starting MPM. These are listening defaults, not traditional tempo classifications. Dadra starts at 200 MPM, Teentaal at 140 and Rudra at 112. Editing a pattern leaves the tempo alone. The sequencer does not model hand technique or enforce a physical speed limit.

Older projects keep their base MPM, notes, samples and mixer settings. The former Layakari multiplier is ignored on load. Saving writes a neutral `speed` of 1 for compatibility with older clients.

**Bhajani** (4+4) follows the supplied eight-matra chart. Each matra has two pads, numbered for the downbeat and marked **&** for the second half. NaDhin and NaTin use both pads of matras 2 and 6. Matras 3 and 7 start with a half-matra rest. The transport counts eight matras per cycle at every tempo.

**Sam** is the first beat, **tali** is a clap and **khali** is a wave. Each division (vibhag) starts with a marker. X marks a clapped sam and counts as the first tali. Subsequent numbers count claps, skipping khali (0). Teentaal, Jhaptal and Deepchandi use X 2 0 3. Dadra and Keherwa use X 0. Rupak starts with sam and khali together, so its two claps are numbered 1 and 2, giving 0 1 2.

The theka is the characteristic pattern of strokes (bols) for a taal. Bols and matra numbers scroll together above the pads. A dash is a rest and ×2 means two voices play together.

These are simplified practice thekas with synthesized tabla-like strokes. They use a straight pulse so the swing controls are hidden. Each row triggers one bol. Editing or clearing keeps the cycle length. Choosing Drums restores its kit and sixteenth-note grid. Imported samples override the corresponding rows only in the instrument where you loaded them.

### Historical thekas and transcription

The grid derives its resolution from the number of slots in the score divided by the sum of its vibhag lengths. Jayamangal, Shrishekhar, Ashtapadi and Brahma use two slots per displayed matra. The other historical thekas in the table use four, counted **1 e & a**. Brahmayog spans 72 editable slots. A row supports up to 128 slots in four unsigned 32-bit words. Follow advances at vibhag boundaries when possible.

Version 3 saves each instrument’s resolution alongside the masks. Older projects keep their original timing, including Bhajani’s half-beats. An older reduction can appear as Custom because its pads differ from the revised preset. Select the named taal to load the revised score. Undo restores the earlier version.

The fifteen taals listed below use the public-domain first edition of Prasanna Kumar Saha Banik’s [Mridanga Prabeshika (1915)](https://archive.org/details/dli.bengal.10689.3726). The table gives printed page numbers in the Bengali edition. Each link opens the corresponding scan.

| Matras in Pulse | Taal | Page |
| --- | --- | --- |
| 3 | Chapak | [129](https://archive.org/details/dli.bengal.10689.3726/page/n164/mode/1up) |
| 4 | Sarang | [133](https://archive.org/details/dli.bengal.10689.3726/page/n168/mode/1up) |
| 5 | Nandan | [131](https://archive.org/details/dli.bengal.10689.3726/page/n166/mode/1up) |
| 6 | Vijayanand | [125](https://archive.org/details/dli.bengal.10689.3726/page/n160/mode/1up), [126](https://archive.org/details/dli.bengal.10689.3726/page/n161/mode/1up) |
| 7 | Chachatput | [128](https://archive.org/details/dli.bengal.10689.3726/page/n163/mode/1up) |
| 8 | Jayamangal | [130](https://archive.org/details/dli.bengal.10689.3726/page/n165/mode/1up) |
| 8 | Khamsa | [122](https://archive.org/details/dli.bengal.10689.3726/page/n157/mode/1up) |
| 9 | Kandarpa | [131](https://archive.org/details/dli.bengal.10689.3726/page/n166/mode/1up) |
| 11 | Shrishekhar | [132](https://archive.org/details/dli.bengal.10689.3726/page/n167/mode/1up) |
| 12 | Mohan | [124](https://archive.org/details/dli.bengal.10689.3726/page/n159/mode/1up) |
| 13 | Dobahar | [127](https://archive.org/details/dli.bengal.10689.3726/page/n162/mode/1up) |
| 14 | Ashtapadi | [131](https://archive.org/details/dli.bengal.10689.3726/page/n166/mode/1up), [132](https://archive.org/details/dli.bengal.10689.3726/page/n167/mode/1up) |
| 16 | Rudra | [128](https://archive.org/details/dli.bengal.10689.3726/page/n163/mode/1up) |
| 18 | Brahmayog | [130](https://archive.org/details/dli.bengal.10689.3726/page/n165/mode/1up) |
| 28 | Brahma | [127](https://archive.org/details/dli.bengal.10689.3726/page/n162/mode/1up) |

These are interpretations of a pakhawaj manual for the eight existing tabla voices. The marks above the Bengali text locate the counted units. Within a unit the spacing is approximate. We place pairs on half-beats and divide compound strokes again when necessary. For instance, kete maps to Ka and Ti, tete to two Ti strokes, and gedi gene to Ge, Ti, Ge and Na. A blank slot adds no attack and lets the previous sample ring. The mappings and equal spacing are editorial choices. Tempo is an adjustable practice default. The source counts Brahma in 14 units. Pulse displays two subdivisions per unit, following the [28-count convention](https://digitabla.com/reference/tals-and-thekas/extended-list/). With two pads per displayed count the four khalis start at counts 3, 9, 17 and 27.

The counts here follow this edition and may differ from other traditions. For example, Sarang has two groups of two matras, and Ashtapadi has six single counts followed by four pairs. In Dobahar, the eighth count runs across a line break. Its less familiar strokes are approximations, including Ge for khun and Ti–Na for timak. A repeated Sam printed after the closing bar indicates the next cycle and is played only on wraparound.

Only the historical notation informed the new strokes. The app continues to synthesize its own sounds. No scanned pages, external samples or recordings are included.

Original six pattern references include the [teaching chart](https://tanpura.online/articles/tabla-taals-chart/) and [BKRTC tabla syllabus](https://bkrtc.org/syllabus.php?l=hi&lang=bn&s=tabla). Stroke names and thekas vary across traditions.

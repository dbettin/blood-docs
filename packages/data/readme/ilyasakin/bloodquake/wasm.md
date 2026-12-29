![bloodquake](docs/assets/bloodquake-banner.png)

[![Live Demo](https://img.shields.io/badge/Live%20Demo-ilyasakin.dev%2Fbloodquake-e5192e?style=for-the-badge)](https://ilyasakin.dev/bloodquake/)

> **Play it live in your browser:** **[ilyasakin.dev/bloodquake](https://ilyasakin.dev/bloodquake/)** — Zero-install Quake 1 Shareware (`pak0.pak`) running in a pure-Blood (`caps: []`, zero `unsafe`) zero-import WebAssembly engine with lightmaps, PVS, mouse-look, air-strafing, and WebAudio SFX.

# bloodquake

A real, playable **Quake 1 (`.pak` / BSP29 / `.mdl`) true-3D software engine** written from scratch in **pure Blood** (`caps: []`, zero `unsafe`, zero-import WebAssembly), compiling from one codebase to a native ANSI terminal host and a zero-dependency browser host ([ilyasakin.dev/bloodquake](https://ilyasakin.dev/bloodquake/)).

> First DOOM (`blooddoom`). Now Quake.

---

## Highlights & Guarantees

- **Pure Blood Core (`caps: []`, 0 `unsafe`):** Every parser, physics tick, AI step, and 3D pixel rasterizer in `core/` and `wasm/` runs with empty capabilities (`caps: []`) and zero `unsafe` blocks.
- **Zero-Import WebAssembly (~458 KB release):** Compiles directly to `wasm32-unknown-unknown` (`--emit cdylib`) with **`WebAssembly.Module.imports(mod).length === 0`** (verified at build time by `scripts/build.sh`), exposing a persistent handle ABI (28 exports, ABI v1) and achieving **280–614 FPS** raw 320×200 software rendering in persistent Wasm.
- **Authentic Quake 1 Formats & True 3D Rasterizer:**
  - `PACK` (`.pak`) archive reader, `palette.lmp`, `colormap.lmp`, `WAD2` (`gfx.wad`) status bar & `CONCHARS`, full **BSP29** (all 15 lumps) with RLE PVS visibility culling, and **IDPO v6 `.mdl`** alias models.
  - Perspective-correct 320×200 RGBA8888 software rasterizer with `1/z` depth buffer, 5-plane camera-space frustum + near-plane clipping, distance mipmapping (mip 0..3), bilinear lightmaps with Quake 1 dynamic lightstyles (`0..11`), animated `*water`/`*lava`/`*slime`/`*tele` sinusoidal UV + underwater screen warp, scrolling two-layer `sky*`, Z-buffered `.mdl` world & first-person viewmodels, and authentic `SBAR` HUD.
- **Quake 1 Gameplay & Physics:** Fixed 60 Hz (`16 ms`) deterministic simulation with mouse-look (yaw + pitch ±80°), authentic ground/air acceleration (`PM_AirAccelerate` air-strafing / bunnyhopping), 3D swimming & lava/slime hazards, brush hull collision (`trace_hull` + 18-unit stair step-up), interactive `func_door`, `func_plat`, `func_button`, `trigger_teleport`, `trigger_changelevel` (`start` → `e1m1`), 5 weapons (Axe, Shotgun, Super Shotgun, Nailgun, Rocket Launcher with splash damage & rocket-jumping), monster AI (`soldier`, `dog`, `ogre`, `knight`, `zombie`, `demon`), and a 29-sound SFX event ring.
- **Real `.pak` WebAudio + Procedural Fallback:** Zero-dependency browser host (`web/quake-audio.js`) decodes authentic 11025 Hz / 22050 Hz PCM WAVs directly from any loaded `pak0.pak` ArrayBuffer, with procedural Quake-style WebAudio synth SFX and dark ambient drone in built-in demo mode.
- **Instant Built-In Demo + Bring Your Own `.pak`:** Boots immediately into a multi-room deterministic demo BSP level (stone/metal/wood halls, scrolling sky courtyard, animated water & lava, flickering torch lightmaps, working door/lift/teleporter, weapons & monsters) with zero external files — or load Quake 1 Shareware (`pak0.pak`) via CLI or browser drag-and-drop.
- **100% Deterministic Native == Wasm Parity:** Exact bit-for-bit SHA-256 RGBA framebuffer and simulation state match across native CLI and zero-import Wasm (`node ./parity/run.mjs`).

---

## Architecture

| Path | Role | Constraints |
|---|---|---|
| `core/` | Deterministic math, `PACK`/`WAD2`/BSP29/`.mdl` parsers, 3D software rasterizer + HUD, Quake physics/entities/AI/weapons, SFX ring, `Engine` facade | `caps: []`, 0 `unsafe` |
| `wasm/` | Zero-import WebAssembly ABI (`bq_*` handle lifecycle, input, step, render, status JSON, SFX ring) | `caps: []`, 0 `unsafe`, 0 Wasm imports |
| `cli/` | Native host: interactive 24-bit truecolor half-block (`▀`) ANSI terminal player (`--play`), single-frame ANSI preview (`--demo-ansi`), and deterministic scripted headless runner (`--headless`) | Native `std.sys.Host` |
| `web/` | Zero-dependency static HTML/JS/CSS 4:3 CRT canvas + pointer-lock mouse-look + SOCD-safe WASD + WebAudio (`./` relative paths only, deployable at `https://ilyasakin.dev/bloodquake/`) | No bundler, no frameworks |
| `parity/` | Differential Native == Wasm SHA-256 parity harness & persistent Wasm benchmark (`parity/run.mjs`) | Node.js |
| `scripts/` | Build + zero-import verifier (`build.sh`), Shareware v1.06 fetcher (`fetch-quake-shareware.sh`), `wasm-ld` wrapper | POSIX/Bash |

---

## Quickstart

### 1. Check, Test, Lint & Build (Release)

Requires Blood `0.0.25` (`$HOME/.blood/bin/blood`), `wasm-ld` (LLVM `lld` or `rust-lld`), and Node.js:

```sh
export PATH="$HOME/.blood/bin:$PATH"

# Static checks, unit tests (25/25), and linter (0 findings)
blood check && blood test && blood lint

# Build native CLI (dist/bloodquake) and zero-import Wasm (dist/bloodquake.wasm -> web/bloodquake.wasm)
./scripts/build.sh --release
```

`scripts/build.sh` automatically asserts `WebAssembly.Module.imports(mod).length === 0` on `dist/bloodquake.wasm` and copies it into `web/bloodquake.wasm` at build time. Built `.wasm` and `.pak` binaries are gitignored and never committed.

### 2. Fetch Quake 1 Shareware v1.06 (`assets/pak0.pak`)

```sh
./scripts/fetch-quake-shareware.sh
```

Downloads `quake106.zip` from the Internet Archive (`Quake_802`), extracts `ID1/PAK0.PAK` from `resource.1` (LHA) into `assets/pak0.pak` (gitignored), and verifies its canonical SHA-256 (`35a9c55e5e5a284a159ad2a62e0e8def23d829561fe2f54eb402dbc0a9a946af`) and `PACK` directory entries. Idempotent on subsequent runs.

### 3. Play in the Native ANSI Terminal

```sh
# Built-in deterministic demo level (no external files needed)
./dist/bloodquake --play

# Quake 1 Shareware start hub or E1M1 Slipgate Complex
./dist/bloodquake --play --pak assets/pak0.pak --map start
./dist/bloodquake --play --pak assets/pak0.pak --map e1m1

# Render a single 80x25 truecolor half-block ANSI preview frame
./dist/bloodquake --demo-ansi --pak assets/pak0.pak --map e1m1
```

### 4. Play Locally in the Browser

```sh
# Optional: make Shareware pak0.pak auto-load in local dev (gitignored)
mkdir -p web/assets && cp assets/pak0.pak web/assets/pak0.pak

python3 -m http.server -d web 8080
# Open http://localhost:8080/
```

Without `web/assets/pak0.pak`, the browser host boots directly into the built-in demo level; drag and drop any Quake 1 `pak0.pak` onto the window (or click **Load .PAK**) to switch immediately into `start` and `e1m1`–`e1m8`. All asset paths in `web/` are relative (`./bloodquake.wasm`, `./bloodquake.js`, `./quake-audio.js`, `./assets/pak0.pak`) so `web/` deploys cleanly at subpath URLs such as `https://ilyasakin.dev/bloodquake/`.

---

## Controls

| Action | Browser (`web/`) | Native Terminal (`--play`) |
|---|---|---|
| Move / Strafe | `W` `A` `S` `D` (SOCD last-input-wins) | `W` `A` `S` `D` |
| Look (Yaw / Pitch) | Pointer-lock mouse (or drag / Arrow keys) | Arrow keys / `I` `J` `K` `L` |
| Jump / Swim Up | `Space` | `Space` |
| Fire | Left Click / `Ctrl` / `F` | `F` / `Enter` |
| Use / Activate | `E` | `E` |
| Run | `Shift` | `Shift` |
| Weapons (Axe / SG / SSG / NG / RL) | `1` – `5` | `1` – `5` |
| Map Selector / Next Map | `Tab` / `M` (or toolbar dropdown) | `M` / `Tab` |
| Pause / Release Mouse | `Esc` | `Q` / `Ctrl+C` (quit & restore TTY) |

---

## Native == Wasm Parity & Benchmarks

Run the full differential parity suite and persistent Wasm benchmark:

```sh
node ./parity/run.mjs
```

`parity/run.mjs` verifies:
1. **Zero Wasm host imports:** `WebAssembly.Module.imports(mod).length === 0`.
2. **Bit-identical 320×200 RGBA SHA-256 & simulation state parity** between `dist/bloodquake --headless` (native) and `dist/bloodquake.wasm` across 10 scripted multi-tick scenarios (movement, yaw+pitch mouse-look, air-strafe jumping, firing, weapon switching, doors/plats/teleports):
   - Built-in demo map (`demo`: 4 cases)
   - Quake 1 Shareware `assets/pak0.pak` `start` (3 cases + `bq_load_pak` hot-reload parity)
   - Quake 1 Shareware `assets/pak0.pak` `e1m1` (3 cases + `bq_load_pak` hot-reload parity)
3. **Non-trivial frame quality & motion distinctness** across every scenario (color count, luminance variance, and distinct frames as camera/player moves).

Verified baseline (v1.0.0, Apple Silicon, `--release`, **13/13 checks passing**, 0 pixel diffs):
- Built-in `demo`: **~1.63 ms/frame (~614 FPS)**
- Shareware `start`: **~3.18 ms/frame (~314 FPS)**
- Shareware `e1m1`: **~3.57 ms/frame (~280 FPS)**

---

## License & Assets

- Engine source code in this repository is licensed under the MIT License ([LICENSE](LICENSE)).
- Quake 1 Shareware data (`pak0.pak`) is © id Software and is **not** stored in this repository; `scripts/fetch-quake-shareware.sh` downloads it locally on demand for testing and play.

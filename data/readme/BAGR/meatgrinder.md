# MEATGRINDER: Night Shift at Slaughterhouse 13

**Play in the browser:** https://bagr.github.io/meatgrinder/

![MEATGRINDER title screen](docs/screenshots/title.png)

A gory side-scrolling platformer shooter written in **Blood** (0.0.22), running natively as a 64-bit Windows executable on a thin **SDL3** platform layer and in the browser as **WebAssembly** on GitHub Pages. Both builds run the same Blood game code and the same baked audio. It is 3:17 AM at Slaughterhouse 13, the automated abattoir has gone rogue, and Dex "Rip" Callahan is clocking in with a shotgun, a bad attitude, and a serious shortage of mops.

Everything you see is generated at runtime in Blood: the 1280x720 software renderer, the 5x7 bitmap font, five hand-built levels with their own tilesets, persistent blood decals and dismembered gibs. The soundtrack and 30 sound effects are composed and rendered offline with Blood's own `pkg/audio` and `pkg/audio.sfx` packages into `assets/audio/*.wav`, then played by SDL3 natively and WebAudio in the browser. There is no hand-written C DSP, no Win32/GDI code, and no image or font assets.

## Play

Run the prebuilt binary:

```powershell
.\meatgrinder.exe
```

Keep `assets/audio/` next to `meatgrinder.exe`. The Windows build statically links SDL3 3.4.22 into the executable and is linked as a GUI executable (`/SUBSYSTEM:WINDOWS`, PE subsystem 2), so there is no DLL to ship and launching it from Explorer, the Start menu, or a terminal opens only the game window — never a console window.

Or build it from source with Blood 0.0.22 (`blood` on `PATH`). The Windows toolchain needs Blood's native prerequisites: Clang/LLVM 16+ (`$BLOOD_CC`), MSVC C++ Build Tools and the Windows SDK:

```powershell
blood check
blood test
blood build meat.main -o meatgrinder.exe
.\meatgrinder.exe
```

The C/source layer is portable SDL3: on Linux/macOS install SDL3 development files (`libsdl3-dev` / `brew install sdl3`), keep `assets/audio/` beside the output binary, and run `blood build meat.main -o meatgrinder` there. The Windows build is the one verified in this repo; Linux/macOS use the same `platform.c` with a system SDL3 shared library and were not run in this Windows environment. The Windows static SDL3 library is vendored under `third_party/sdl3/` (see its README for provenance and license).

<details>
<summary>Regenerating the baked audio assets</summary>

The WAV files in `assets/audio/` are already checked in. To rebuild them from the Blood DSP source:

```powershell
cd tools\audio_bake
blood run bake.main
```

`tools/audio_bake/package.blood` depends on the official `audio.sfx` package, locked in `tools/audio_bake/package.lock` to the release matching Blood 0.0.22 (`audio` + `audio.sfx`, fetched into Blood's package cache on first run).
</details>

### WebAssembly / GitHub Pages

The same `.blood` sources also compile to a browser build. A small JavaScript platform layer supplies the 19 `gore_*` imports the game already calls, runs the unchanged game loop in a Web Worker, presents the software framebuffer on a canvas and plays the baked WAVs with WebAudio.

| | |
|---|---|
| ![MEATGRINDER WebAssembly title screen](docs/screenshots/web_title.png) WebAssembly title screen | ![MEATGRINDER WebAssembly gameplay](docs/screenshots/web_play.png) WebAssembly gameplay |

```powershell
node web/build.mjs          # same Blood sources -> web/dist/game.wasm + static site
node web/serve.mjs          # preview at http://127.0.0.1:8087/ (COOP/COEP headers)
node web/serve.mjs --port 8088 --no-headers                  # simulate GitHub Pages (service-worker isolation)
node web/serve.mjs --port 8089 --no-headers --base /repo/    # simulate a GitHub Pages project subpath
```

`web/dist/` is a self-contained static site (HTML/JS, `game.wasm`, `.nojekyll`, copied WAV assets). For GitHub Pages, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions** and push `main`/`master`; `.github/workflows/pages.yml` uploads `web/dist` and deploys it. All URLs are relative, so a project site at `https://<user>.github.io/<repo>/` works.

GitHub Pages cannot send COOP/COEP headers, which `SharedArrayBuffer` needs. `coi-serviceworker.js` adds those headers to same-origin responses; on the first visit the page registers it, reloads once, and then runs isolated on every later load. Browsers with service workers blocked show an explanatory error. Re-run `node web/build.mjs` and commit `web/dist/` whenever game or audio sources change. Full details, architecture and browser caveats are in [`web/README.md`](web/README.md).

### Controls

| Input | Action |
|---|---|
| `A` / `D` or `←` / `→` | Run |
| `Space`, `W` or `↑` | Jump, then double jump in the air (hold for height) |
| `Shift` or Right Mouse | Dash — invulnerable burst with afterimages, ~0.6 s cooldown |
| Mouse | Aim |
| Left Mouse or `J` | Fire |
| `Q` / mouse wheel | Cycle owned weapons |
| `1` – `4` | Select Ripper Shotgun, Meatgrinder SMG, Bonecutter Saw, Gore Cannon |
| `Esc` or `P` | Pause / resume |
| `R` | Restart from the pause, death and victory screens |
| `M` | Mute / unmute all audio |

**Mouse capture:** while you are actually playing (or on the level-clear screen), the native SDL3 build clips the pointer to the game client area so the cursor cannot escape the window; capture is released automatically when you pause, open a menu, die, win, or the window loses focus. In the browser build, gameplay hides the cursor over the canvas and clamps aim to the 1280×720 playfield; the OS pointer can still leave the canvas (browser Pointer Lock is not used).

## The five levels

The shift is now five separate, self-contained levels. Each one has its own tileset (background, floors, vats, crates, platforms, shutters and signs), its own layout, and its own set of hazards. Clearing a level opens a **LEVEL CLEAR** card showing the next stop; your weapons, ammo and score carry over, and you get +25 HP on clock-in. The next level loads fresh — the tileset never changes mid-level.

| # | Level | Tileset | What's different |
|---|---|---|---|
| 1 | **Loading Dock** | Blood-moon night sky, wooden dock planks, wooden meat crates | Two-wave arena with a charger and spitter finale. Teaches the controls. |
| 2 | **Kill Floor** | Rusted steel plates, grating platforms, hanging carcass hooks, saws | **Two arenas** separated by a saw corridor; three sliding saw blades; the SMG is waiting near the entrance. Both arenas must be cleared. |
| 3 | **Cold Storage** | Frozen teal panels, ice-capped metal, icicles, glowing cyan vats | **Moving hover platforms** carry you over two freezer gaps; the floor is **slippery ice** (less acceleration and friction); leech swarms, boomers and chargers; the Bonecutter Saw is just past the gaps. |
| 4 | **Boiler Room** | Copper pipes, brass boiler tanks with green sight glasses, copper catwalks, toxic green vats | **Periodic steam/flame vents** telegraph with a pulsing glow, then erupt. They burn you *and* enemies — lure boomers and chargers into them. The Gore Cannon sits past the third vent. |
| 5 | **The Grinder** | Scorched iron, glowing arches, giant gears, lava falls, molten seams | Stock-up corridor, then the boss arena. Three phases of **The Abattoir Tyrant**. |

| | |
|---|---|
| ![Loading Dock](docs/screenshots/loading_dock.png) Loading Dock | ![Kill Floor](docs/screenshots/kill_floor.png) Kill Floor combat |
| ![Cold Storage movers](docs/screenshots/cold_storage_movers.png) Cold Storage hover platforms | ![Cold Storage arena](docs/screenshots/cold_storage_arena.png) Cold Storage arena |
| ![Boiler Room entry](docs/screenshots/boiler_room_entry.png) Boiler Room vents | ![Boiler Room arena](docs/screenshots/boiler_room_arena.png) Boiler Room arena |
| ![Level clear](docs/screenshots/level_clear.png) Level clear card | ![The Abattoir Tyrant](docs/screenshots/boss.png) The Abattoir Tyrant |
| ![Victory](docs/screenshots/victory.png) Shift complete | |

## Weapons

| # | Weapon | Where | Behaviour |
|---|---|---|---|
| 1 | **Ripper Shotgun** | Start | Eight pellets at 1,650–1,980 px/s, heavy recoil and knockback. The best way to remove heads at point-blank range. |
| 2 | **Meatgrinder SMG** | Kill Floor entrance | Rapid automatic fire with tracer streaks, casing particles and steady damage. Ideal for the Tyrant's furnace weak point. |
| 3 | **Bonecutter Saw** | Cold Storage, past the hover platforms | A ricocheting sawblade projectile that slices through up to seven targets before expiring. |
| 4 | **Gore Cannon** | Boiler Room, past the vents | Arcing explosive rounds with a 170 px blast radius. Shreds groups and chains boomers. Careful at close range — it hurts you too. |

## Enemies, boss and gore

- **Shambler / Runt** — walking appetisers that lunge when close.
- **Spitter** — bloated acid-spitter that keeps its distance and lobs arcing globs.
- **Charger** — winds up, charges across the arena, and stuns itself on walls or shutters. Stunned chargers take extra damage.
- **Leech** — flying blood wasp that orbits, telegraphs, and dive-bombs.
- **Boomer** — waddles in, arms itself with a beeping fuse, and explodes. Explosions hurt everyone, including other enemies.
- **The Abattoir Tyrant** — stomps that send shockwaves along the floor, shoulder charges, fan volleys of sawblades, and summons minions at 62% and 30% health. The glowing chest furnace is the weak point (×1.55 damage); stunned Tyrants take even more.

Gore is simulated, not scripted: bullets and saws can decapitate enemies mid-fight, leaving the body stumbling for a moment before it drops. Blood particles splatter into persistent floor pools and wall clusters (capped to keep frames smooth), gibs bounce and pile up with real physics, and arterial fountains keep pumping. The HUD tracks score, kill combos, maximum combo, blood spilled in gallons, and gibs scattered. Taking a hit breaks your combo.

### Scoring and ranks

Each enemy has a base score; kills made within 3.2 seconds of each other build a combo multiplier (up to ×10). Each arena adds 500, each cleared level adds 750 + 250×level, and the Tyrant is worth 8,000. Final rank is based on score: **S** ≥ 28,000, **A** ≥ 20,000, **B** ≥ 13,000, otherwise **C**.

## Audio

No audio code is synthesised at runtime anymore; the offline baker in `tools/audio_bake` uses Blood's own audio packages and writes mastered 48 kHz stereo 16-bit WAVs into `assets/audio/`.

- **Music (`pkg/audio` Score DSL):** five arranged loops — menu D-minor ballad (78 BPM), combat D-minor industrial stomp (122 BPM), boss D-Phrygian assault (146 BPM), victory D-major sunrise (96 BPM) and death D-minor dirge (56 BPM). Each is layered from kit drums, sub bass, FM plucks/chords, hardware foley cues, dark-space reverb, sidechain pump and (on the boss and death themes) braams/booms. Loops are bounced with `Score.bounce_loop` + `LoopSpec` so the reverb/release tail folds seamlessly onto the head.
- **Sound effects (`pkg/audio.sfx`):** all 30 effects (weapons, gore, movement, pickups, enemies, boss, UI, steam vent and victory/death stings) are built from `Track` synthesis cues (`tap`, `chime`, `sweep`, `brush`, `glide_tone`, `sub_lock`, modal `strike`, `clack`, `friction`) and loudness/true-peak mastered.
- **Native playback (`platform.c`, SDL3):** loads the WAVs relative to the executable via `SDL_GetBasePath`, opens the default playback device through SDL3 (WASAPI on Windows, CoreAudio on macOS, ALSA/Pulse/PipeWire on Linux), keeps the current music loop queued ahead in its own stream, and plays SFX on a pool of 24 overlapping voice streams. Mute, mode switches and smooth looping are handled there.
- **Browser playback (`web/public/app.js`, WebAudio):** loads the same 35 WAVs with `decodeAudioData`, loops music via `AudioBufferSourceNode.loop`, fires overlapping SFX buffers, and resumes the `AudioContext` on the first click/key press. `worker.js` forwards `gore_music`/`gore_sfx`/`gore_set_mute` events from the WASM game loop.

## How it is built

| File | Role |
|---|---|
| `main.blood` | Window bootstrap, frame limiter, input polling, mouse-capture switching, audio command sync, render/present loop. |
| `platform.blood` | `extern service Gore` FFI declarations, logical key and SFX/music constants, edge-detected `Input` polling. |
| `platform.c` | Thin SDL3 platform layer: window + software renderer/texture presentation, input and mouse capture, timer, baked-WAV loading, SDL3 audio streams, and the Windows GUI-subsystem linker directives. |
| `third_party/sdl3/` | Vendored SDL3 3.4.22 headers, static Windows x64 library, license and build notes. |
| `assets/audio/` | Baked 48 kHz stereo 16-bit WAV music loops and 30 SFX generated by `tools/audio_bake`. |
| `tools/audio_bake/` | Blood package that composes/masters the audio with `pkg/audio` + `pkg/audio.sfx` and writes `assets/audio/`. |
| `web/` | WebAssembly build kit: `build.mjs` (stages the same Blood sources with a WASM manifest), `serve.mjs`, `public/` (canvas, WebAudio, worker platform, service-worker isolation shim), `wasm/` (`bootstrap.blood` + manifest) and `README.md`. |
| `web/dist/` | Self-contained static site for GitHub Pages: HTML/JS, `game.wasm` (~584 KB), `.nojekyll` and copied WAV assets. |
| `.github/workflows/pages.yml` | GitHub Actions workflow that uploads `web/dist` and deploys it to GitHub Pages. |
| `game.blood` | State types, constants, level metrics, and the five level builders (geometry, hazards, pickups, wave tables), `load_level`, `advance_level`, `start_run`. |
| `gfx.blood` | Software rasteriser: blended rectangles, gradients, ellipses, rings, thick capsule strokes, triangles, radial glows, bitmap text and number formatting. |
| `font.blood` | Generated 5x7 bitmap font (7 rows packed into a `u64` per glyph). Regenerate with `python tools/gen_font.py`. |
| `gore.blood` | Blood/acid/spark/fire/smoke particles, persistent decals, physical gibs, fountains, blasts and floating combat text. |
| `player.blood` | Movement, double jump, dash, moving-platform riding, ice friction, aiming, four weapons, pickups, saw hazards, projectiles, booms and explosions. |
| `enemies.blood` | Enemy AI, damage/decapitation/kill logic, boss state machine, multi-arena wave logic, steam vents, moving platforms, camera, level-clear transitions, QA helpers and `update_game`. |
| `render_bg.blood` | Five parallax backgrounds (including the new Boiler Room with boilers, sight glasses, pipes, steam and caged lamps), per-level foreground atmosphere, and the title-screen scene. |
| `render_world.blood` | Theme-specific floors, vats, crates, platforms, moving hover platforms, shutters, decals, vents, pickups, hazards, projectiles, gibs, particles and death bursts. |
| `render_actors.blood` | Procedural player, enemies and boss rendering. |
| `render_ui.blood` | Title UI, HUD, boss bar, wave indicator, banners, level-clear card, pause/death/victory screens, crosshair and cursors. |
| `render.blood` | Per-state frame composition. |
| `tests.blood` | 14 logic tests covering RNG/formatting, all five level layouts, weapon firing, projectile flight, kill/combo/gore counters, decapitation and bleed-out, boomer chain explosions, movement/pickups/pits, moving platforms, ice momentum, steam vents, single- and multi-arena clearing, level transitions, pause states, and the full boss → victory → restart flow. |

### Implementation notes

- **Blood compiler:** 0.0.22, Windows x86-64 native target plus `wasm32-unknown-unknown` cdylib target. All game logic, all rendering, gore, UI and state live in the same `.blood` files for both builds; `platform.c` is the thin native SDL3 layer and `web/public/*` is the thin browser platform layer.
- **Web/WASM build:** `web/build.mjs` copies the root `*.blood` sources (minus tests) into `web/.stage`, adds `web/wasm/bootstrap.blood` (exports `mg_start`), and builds with a WASM-only manifest (`ffi.symbols = ["gore_*", "mg_start"]`, `ld_flags = ["--allow-undefined", "--export-memory"]`, no C sources). The WASM module imports the 19 `gore_*` functions; `worker.js` implements them over shared memory and runs the unchanged `meat.main` loop. GitHub Pages isolation comes from `coi-serviceworker.js` (COOP/COEP headers added to same-origin responses) with a one-time reload on first visit.
- **Rendering:** 1280x720 `Vec<u32>` framebuffer (`0xAARRGGBB`) uploaded to an SDL3 streaming `ARGB8888` texture and presented by SDL3's software renderer with logical 1280x720 letterboxed presentation and nearest-neighbour scaling. The window is resizable and high-DPI aware; mouse positions are mapped back into 1280x720 logical coordinates with `SDL_RenderCoordinatesFromWindow`.
- **Mouse capture:** SDL3 window mouse grab + `SDL_SetWindowMouseRect` confines the pointer to the client area and hides the cursor during play/level-clear; capture is released and the cursor restored on pause, menus, death/victory, or focus loss.
- **Timestep:** variable `dt` clamped to 1–50 ms, with hit-stop freezes on heavy hits and 0.35× slow motion on the boss's death. The loop sleeps to target ~60 Hz.
- **Level state:** each level owns its floors, vats, crates, platforms, moving platforms, hazards, vents, pickups and wave spawn table. `load_level` rebuilds all of it, so changing tilesets happens only on the explicit level-clear screen.

## QA mode

Set `MEATGRINDER_QA=1` before launching to enable test hotkeys. They are dormant in normal runs:

| Key | Effect |
|---|---|
| `F1` | Toggle invincibility; refill health and all ammo (grants all weapons after the first second) |
| `F2` | Kill all current enemies; each press chips 30% of the boss's health to step through phases |
| `F3` | At a level entrance, warp to that level's first arena trigger. Inside a level, load the next level. On The Grinder, warp to the boss trigger |
| `F4` | Jump straight to The Grinder and warp into the boss fight with every weapon |

The helper scripts under `tools/` (`shot.ps1`, `qa.ps1`, `gen_font.py`) drove the automated input, cursor-capture and screenshot checks against the SDL window (`SDL_app` class); `qa.ps1` temporarily attaches to the foreground thread to give the game keyboard focus in scripted runs. They are not needed to play.

## Verification

Final gate on the shipped source tree (Blood 0.0.22, Windows x86-64):

```text
blood check   -> ok: check
blood lint    -> ok: 0 lint findings
blood test    -> 14 picked, 14 passed, 0 failed
blood build meat.main -o meatgrinder.exe -> ok (3,230,208 bytes, static SDL3 3.4.22)
node web/build.mjs -> ok (web/dist/game.wasm 583,558 bytes, 19 gore_* imports, 35 WAV assets, 15.9 MB site)
tools/audio_bake: blood check -> ok: check; blood run bake.main -> 35 WAVs (15.3 MB)
```

Additional manual/QA checks on the running native executable:

- Captured the title, gameplay, arena clear/level transition, boss fight and victory flow on the SDL3 build (`docs/screenshots/` holds the matching visuals) and re-ran the final native gate/smoke launch after adding the web build.
- Cursor capture (SDL3 mouse grab + mouse rect): during play, forcing the OS cursor to screen `(5, 5)` left it clamped at the client corner `(1280, 684)` with clip `1280,684–2560,1404`; after pausing, the clip was released to the full desktop and the cursor returned to `(5, 5)`.
- Mouse aim/fire: moved the pointer to logical `(980, 440)`, clicked once; the crosshair moved there, the muzzle flashed and shotgun ammo dropped from 24 to 23.
- Audio: launched from a different working directory; SDL resolved assets relative to the executable and logged `SDL audio ready on wasapi, loaded 5/5 music loops and 30/30 SFX`. Music/SFX streams ran through title, combat, level transition and boss/victory without errors.
- Verified the built PE has `Subsystem = 2` (Windows GUI), imports no `SDL3.dll` (static link), launches normally, renders the first frame and exits with code 0 on window close.

WebAssembly / GitHub Pages checks (automated with headless Chromium over CDP):

- **Direct COOP/COEP preview** (`node web/serve.mjs`, `http://127.0.0.1:8087/`): `crossOriginIsolated=true`, WASM ready, frames advancing (~40–54 FPS in headless Chromium), 35/35 WAVs decoded, `AudioContext` running, title music mode 1 → combat mode 2 on Enter, capture 0 → 1, SFX count increasing. Aiming at logical `(980, 440)` and firing moved the crosshair, flashed the muzzle, fired one SFX and reduced shotgun ammo 24 → 23 (screenshot check). Escape paused and cleared capture. Title/gameplay screenshots are `docs/screenshots/web_title.png` and `web_play.png`.
- **GitHub Pages no-header simulation** (`node web/serve.mjs --port 8088 --no-headers` and a project-subpath run with `--base /repo/`): `coi-serviceworker.js` registered, took control and reloaded once; `crossOriginIsolated=true`, 35/35 WAVs decoded, frames advancing, no browser console errors. Enter started gameplay (music mode 2, capture=1); the `/repo/` subpath run behaved identically.
- The WASM module exports `memory`, `__wasm_call_ctors`, `blood_alloc`, `blood_free`, `__blood_last_trap_ptr` and `mg_start`, and imports exactly the 19 `gore_*` platform functions; native `blood check`/`lint`/`test`/`build` and the SDL runtime smoke test still pass.

`blood-lint.json` allows `large_copy_struct` (gameplay state structs are intentionally `@derive(Copy)` for simple value semantics) and `indexed_for_mut` (arena/gate loops update indexed tables while mutating game data).

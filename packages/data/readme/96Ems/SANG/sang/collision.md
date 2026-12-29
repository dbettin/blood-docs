# SANG

![A golden cyborg facing a giant mechanical chimera in a rainy city street](docs/images/directive-chimera.jpg)

| | |
|---|---|
| ![A rooftop fight against a crowd of machines](docs/images/directive-crowd.jpg) | ![A fight in an underground laboratory](docs/images/directive-lab.jpg) |

*In-engine captures from **Directive**, an action RPG in development built
entirely on SANG: skinned characters, dynamic lights, shadows, bloom,
particles and rain. Nothing is retouched beyond cropping and resizing.*

**SANG** — *System for Authoring Native Games* — is a game engine library
written in [Blood](https://blood-lang.org). The name is also the French word
for "blood", a wink to the language it is built with.

SANG provides the building blocks a native game needs: deterministic
fixed-timestep simulation, glTF 2.0 loading with skeletal animation, a GPU
3D rendering pipeline (forward and deferred HDR), cameras, keyboard, mouse and
gamepad input, collisions, a generic movement controller, navigation, spatial audio, save files, and debugging
tools. It runs on Linux and Windows. It is a library, not an application: your
game owns the main loop and the window.

Scenes are plain text files, and the `sang` command checks, repairs and renders
them without opening a window, so a person and a coding agent work on the same
file and see the same image. Format 2 adds dated cinematic tracks (camera
shots, travelling, object look-at, shake, fade, character clips and blending,
lights, sound, music, subtitles, game events) with a deterministic reader and
`sang cine check` / `sang cine render`.

## What it does

### Simulation
- **Fixed-timestep engine** (`engine.blood`): 60 Hz deterministic ticks.
  `tick()` advances one step; `apply_input()` modifies state without
  advancing time, preserving bit-exact replays.
- **Reusable fixed clock** (package `sang.core.time`, `fixed_clock.blood`):
  `advance_fixed()` converts elapsed nanoseconds into bounded steps,
  independent of UI timers; `FRAME_NS`, `FIXED_DT` and `TICKS_PER_SECOND`
  live in the same package.
- **Static geometry world** (package `sang.collision`, folder
  `sang/collision/`: `collision.blood`, `solids.blood`): one bounded dense
  grid and collider store with simulation (XZ) and visual (3D) layers;
  circle/AABB/cylinder/yaw-box shapes, ray casts, sphere/capsule/ground queries,
  and an optional GroundField height grid for variable terrain. Pure package
  (`caps: []`, dep `math`); see [Collision package](#collision-package).
- **Navigation** (`navgrid.blood`): deterministic A* on the collision world with
  path smoothing, nearest reachable fallback, and shared flow fields for crowds.
- **Rigid-body physics** (`sang_physics` package): deterministic 3D rigid
  bodies — sub-stepped solver, friction, restitution, sleeping, `ccd` motion
  clamping, contact events. See [Rigid-body physics](#rigid-body-physics).
- **Movement controller** (package `sang.move.controller`): deterministic
  capsule controller over solid boxes and height-field ramps — move-and-slide,
  custom gravity, jump, walkable slopes, stairs/platform step-up, landing,
  surfaces, air control, multi-DOF input and state hashes. See
  [Movement controller](#movement-controller).
- **Visual physics** (`debris.blood`, `corpse.blood`, `body_contact.blood`,
  `weapon_contact.blood`): bouncing debris and corpse slide following an
  optional GroundField (corpses fit the ground plane under their witnesses),
  feet and hands placed on the world, weapons that avoid walls. Never touches
  the simulation.
- **Procedural terrain** (`procgen.blood`): deterministic height maps.
- **Procedural surfaces** (`procgen_surface.blood`): batched ground and
  building detail, street grid queries.
- **Deterministic parallel tasks** (package `sang.core.tasks`): explicit
  chunk tickets, caller-owned buffers, dynamic work-stealing tickets over
  `std.tasks`, and ordered bit-identical reductions for bounded CPU passes.
  See [Deterministic parallel tasks](#deterministic-parallel-tasks).

### Collision package

The optional pure package `sang.collision` (`sang/collision/`, namespace
`sang.collision`, `caps: []`, dep `math`, no FFI/GPU/UI) holds the unified
static geometry world: 2D XZ simulation queries and 3D visual solid queries
on one `CollisionWorld` and one bounded dense grid, with the optional
`GroundField` height grid. Consumers add `Dep { name: "sang.collision" }`
and use the package namespace:

```blood
let world = sang.collision.collision_world_new(4.0f32)
let box = sang.collision.collision_aabb(-4.0f32, -4.0f32, 4.0f32, 4.0f32)
let _ = sang.collision.add_box(mut world, box)
let moved = sang.collision.move_circle(world, 0.0f32, 0.0f32, 1.0f32, 0.0f32, 0.5f32)
```

Full API: [docs/api/simulation.md](docs/api/simulation.md) (2D XZ world) and
[docs/api/physics.md](docs/api/physics.md) (3D solids, height field, visual
contacts). Run `./scripts/blood test --release sang.collision --show-output`.

### Core packages

The V1 split extracts pure core packages under `sang/core/`:

- `sang.core.time` (`sang/core/time/`, `caps: []`, no deps): deterministic
  fixed clock (`fixed_clock`, `fixed_reset`, `advance_fixed`) and the 60 Hz
  constants (`TICKS_PER_SECOND`, `FRAME_NS`, `FIXED_DT`). Consumers add
  `Dep { name: "sang.core.time" }` and write `sang.core.time.fixed_clock(...)`,
  `sang.core.time.advance_fixed(mut clock, now)`.
- `sang.core.serialize` (`sang/core/serialize/`, `caps: []`, no deps): save
  envelope codec (`save_encode`, `save_decode`, `SaveError`, `SaveData`).
- `sang.core.io` (`sang/core/io/`, `caps: [.Fs]`, dep `sang.core.serialize`):
  atomic save files and per-user folders (`save_read_file`, `save_read`,
  `save_write`, `save_location`, `save_ensure_dir`, `SaveRead`,
  `SaveLocation`).
- `sang.core.input` (`sang/core/input/`, `caps: []`, no deps): pure input
  state and bindings (`InputEvent`, `KeysState`, actions, `MouseState`,
  gamepad state and dead zones, interaction helpers). Host-event adapters
  (`ui.engine.HostEvent` conversions, window polling, camera picking) and
  the gamepad FFI service stay in the `sang` package for now.

The demo `EngineState`/`tick`/`apply_input` stay in the `sang` package, not in
the core time package. Run tests per package, for example
`./scripts/blood test --release sang.core.time --show-output`.

### Rigid-body physics

The optional `sang_physics` package is a deterministic, CPU-only 3D
rigid-body engine written in pure Blood: bodies, convex shapes, compounds
and heightfields, a BVH broadphase, a sub-stepped soft-constraint solver
with friction, restitution, rolling resistance and sleeping, `ccd` motion
clamping for fast bodies, and contact events. Full API:
[docs/api/physics3d.md](docs/api/physics3d.md).

Query API (raycast, shape cast, overlap, closest point, shape distance,
with layer/mask/sensor filters) lives in the companion
`sang_physics.queries` package: [docs/api/physics-queries.md](docs/api/physics-queries.md),
parity-checked against `sang.collision` by
`examples/physics_queries`.

A dense-grid neighborhood index lives in `sang_physics` itself
(`grid_sort.blood`): a stable counting sort rebuilt from positions --
per-cell counts, prefix offsets, stable index placement -- with cell
iteration, radius queries and nearest-point lookup, and zero-allocation
rebuilds when the capacity is reserved. Full API:
[docs/api/grid-sort.md](docs/api/grid-sort.md), proven against a naive
reference by `examples/grid_sort`.

Captures from a small private test game built on the public API only —
ballistics against stacks, pins and breakable plates:

| | |
|---|---|
| ![stand1](docs/images/stand1.gif) | ![stand2](docs/images/stand2.gif) |
| Cylinder pyramid under cannon fire | Crate stacks toppled by a ball |
| ![stand3](docs/images/stand3.gif) | ![stand4](docs/images/stand4.gif) |
| Bottles and pins under fire | Breakable plates under fire |

Current limits: no joints yet, and convex shapes against triangle meshes
have no contact handler — the step fails with an explicit `UnsupportedPair`
error instead of tunneling silently. The `ccd` clamp covers convex parts;
trimesh and heightfield targets rely on their own contact handlers.

### Movement controller

The optional `sang.move.controller` package (namespace
`sang.r#move.controller` in source, because `move` is a Blood keyword)
provides a deterministic kinematic capsule controller. `move_step` takes an
explicit `MoveState`, `MoveInput`, `MoveConfig`, a static `MoveWorld` and a
fixed `dt`, and returns the next state with contacts and event flags. It
handles walls and sliding, thin-wall anti-tunneling, custom gravity, jumps,
slopes with a configurable limit, stairs/step-up, platforms, landing, ground
snapping and air control; it has no genre rules. Full reference:
[docs/api/move-controller.md](docs/api/move-controller.md).

```blood
let world = sang.r#move.controller.move_world_new(2.0f32)
let _ = sang.r#move.controller.move_world_add_box(mut world, 1.0f32, -1.0f32, 1.6f32, 1.0f32, 0.0f32, 0.2f32)
let config = sang.r#move.controller.MoveConfig {}
let state = sang.r#move.controller.MoveState { grounded: true, surface: .Ground }
let step = sang.r#move.controller.move_step(state, input, config, mut world, sang.r#move.controller.MOVE_FIXED_DT)?
state = step.state
```

All engine queries live in one internal adapter (`query_adapter.blood`) so a
later migration to `sang_physics.queries` stays local. `examples/move_probe`
runs a scripted course (stairs, platform, ramp, wall, bypass, jump, rest)
with a proof chain, human report, `--json` and exit codes 0/4/2/1:

```sh
./scripts/blood build move_probe.main --release -o out/move_probe
env -u LD_LIBRARY_PATH ./out/move_probe --json
./scripts/blood test --release sang.move.controller --show-output
./scripts/blood test --release move_probe --show-output
```

### Deterministic parallel tasks

The optional `sang.core.tasks` package (folder `sang/core/tasks/`,
namespace `sang.core.tasks`, `caps: []`, no FFI/GPU/UI dependency) splits a
bounded CPU pass into explicit contiguous tickets `(lo, len)`, claims them
dynamically through the `std.tasks` work-stealing combinators, and places
results in ticket order. `parallel_chunks` and `par_reduce` take an explicit
worker budget (1..64), `parallel_chunks_into` fills a caller-owned buffer
with zero allocation in the package, and `par_map` maps with dynamic
`chunk_len` tiles. `par_reduce` combines ticket partials sequentially in
ticket order, so its result is bit-for-bit identical to the sequential
reference `reduce_seq` for every worker count and repeat. Full reference:
[docs/api/tasks.md](docs/api/tasks.md).

```blood
let plan = sang.core.tasks.chunk_plan(n, 4096u64)?
let sum = sang.core.tasks.par_reduce<f32>(n, 4096u64, 4u64, 0.0f32,
    |ticket: u64| -> f32 { chunk_sum(items, sang.core.tasks.chunk_of(plan, ticket)) },
    |a: f32, b: f32| -> f32 { a + b })?
```

`examples/tasks_probe` runs the bounded proof (1 000 000 elements), compares
sequential against 1, 2 and 4 workers, checks `par_map` bit parity and hash
equality, and reports p50/p95 ns with the machine load average:

```sh
./scripts/blood build tasks_probe.main --release -o out/tasks_probe
env -u LD_LIBRARY_PATH ./out/tasks_probe --json
env -u LD_LIBRARY_PATH ./out/tasks_probe --deterministic --json
./scripts/blood test --release sang.core.tasks --show-output
./scripts/blood test --release tasks_probe --show-output
```

Limits: callbacks cannot capture another closure in Blood 0.0.25, so per-ticket
work is written inline or calls a named helper; a `Tasks.Deterministic` test
cannot run in `--release` (VM-fiber-only in the test runner), so the
deterministic scheduler is checked with `tasks_probe --deterministic`; small
inputs can be slower than the sequential path, and chunked float sums are
ordered by ticket rather than a naive left fold.

### Rendering
- **GPU 3D pass** (`gpu.blood`, `gpu_frame.blood`): real 3D on the host's
  device via wgpu-native, driven from Blood through command buffers. Native depth buffer, hardware clipping, indexed
  meshes. Encoded before the UI HUD on the same encoder.
- **GPU skinning + instancing** (`gpu_skin.blood`): 4-influence skinning,
  batched instanced draws (up to 256 instances per model type).
- **HDR deferred pipeline** (`gpu_hdr.blood`): offscreen HDR with G-buffer,
  direct PBR lighting, ACES tonemapping, linear-to-sRGB.
- **Shadows** (`gpu_shadow.blood`, `gpu_pcss.blood`): directional shadow
  maps with PCF 3x3 and PCSS soft shadows.
- **Bloom** (`gpu_bloom.blood`): HDR bloom, classic or pyramid quality.
- **Environment** (`gpu_env.blood`): analytical IBL, procedural detail, fog,
  wet ground, puddles and reflections.
- **Post-processing** (`gpu_post.blood`): SSAO, FXAA, color grading, dithering.
- **Transparent effects** (`gpu_fx.blood`): ground decals (optionally tilted
  onto a slope with `slope_x`/`slope_z`), occlusion cutout, X-ray silhouettes.
- **Textures** (`glb_texture.blood`, `gpu_tex.blood`): embedded GLB baseColor
  textures (PNG/JPEG, full mipmaps, sRGB, real UVs, textured static scenes via `glb_load_scene_textured`) and tangent-space normal
  maps on the textured model path (linear data, real UV tangents,
  renormalized mips and Toksvig roughness). Other texture maps are not
  supported yet.
- **Asynchronous loading** (`resources.blood`): one worker reads and decodes,
  uploads are spread over frames within a byte budget.
- **Headless PNG**: software rasterizer and PNG encoder for deterministic
  offscreen captures.

### Normal-map proof

`examples/normal_map` contains an armoured science-fiction door with a
51,234-triangle detailed mesh and a 66-triangle UV cage. A reproducible Blood
script bakes the detailed mesh into a 1024px orthographic normal map, then
renders light/mapped/detailed triplets in HDR with PCF shadows, painted metal,
a grazing key light and cyan/magenta neon lighting.

![Armoured door: low-poly without map, same low-poly with normal map, detailed mesh — left to right](docs/images/normal-map-door.gif)

*Left to right: low-poly without map (66 triangles), the same low-poly with its baked normal map (66 triangles), detailed mesh (51,234 triangles).*

```sh
./scripts/blood build normal_map.main --release -o out/normal-map
mkdir -p out/normalmaps
env -u LD_LIBRARY_PATH ./out/normal-map --out out/normalmaps --size 1024 --width 800 --height 800
```

### Water: Stylized and Realistic

`examples/water` demonstrates opt-in water zones on the HDR deferred path with
two open presets. `Realistic` is an art-direction starting point, not a photorealistic rendering mode. `Stylized` keeps the bright cartoon gradient, continuous
shore foam and sun trail. `Realistic` adds mirrored planar reflections,
clipped below-water refraction, a displaced Gerstner mesh, two-phase flow and
irregular foam. Both use real procedural rocks, posts and a bridge; the night
scene uses emissive cyan/magenta panels and their planar reflections instead of
striped environment cards.

![Stylized water](docs/images/water-stylized.gif)

![Realistic water](docs/images/water-realistic.gif)

[Side-by-side comparison board](docs/images/water-comparison.png)

```sh
./scripts/blood build water.main --release -o out/water
env -u LD_LIBRARY_PATH ./out/water --out out/water-stylized
env -u LD_LIBRARY_PATH ./out/water --realistic --out out/water-realistic
env -u LD_LIBRARY_PATH ./out/water --bench
```

The GIFs have 16 frames at 640x360. `--bench` measures disabled, Stylized and
Realistic cases with the same props and camera at 2560x1440, using real GPU
timestamps. Per-preset p50/p95, allocation arithmetic and the no-water identity
proof are in [docs/api/water.md](docs/api/water.md) and
[docs/CHANGELOG.md](docs/CHANGELOG.md).

Limits: one shared planar level per frame, orthographic oblique clipping,
adjustable but limited reflection geometry, screen-space disocclusion artifacts,
one directional Gerstner wave rather than a fluid solver, and no caustics or
rain-ring integration. The fullscreen target and the optional planar targets
are real memory costs.

### Animation
- **glTF 2.0 loader** (`glb.blood`): pure Blood, CPU-only. All clips,
  selection by index or name, non-indexed primitives, generated normals,
  CPU skinning (4 weights).
- **Static multi-mesh scenes**: all nodes/primitives, world transforms,
  materials (baseColor, emissive, metallic/roughness, doubleSided).
- **Rigged multi-mesh scenes**: all mesh+skin nodes with real
  JOINTS_0/WEIGHTS_0, shared skin, all clips, per-primitive materials.
- **Instance transforms** (`model_transform.blood`): position, yaw, scale, tint.

### Camera
- **Perspective** (`camera.blood`): eye/target/up, FOV, view-projection.
- **Isometric orthographic** (`ortho_camera.blood`): Y-up iso view with
  ground basis so WASD/arrows stay consistent at any rotation. Follow.
- **Dynamic orbit** (`orbit_camera.blood`): target, yaw, pitch, distance,
  zoom changed every frame with smoothed advancement. Limits are game
  parameters.

### Input and interface
- **Native mouse** (`sang.core.input.mouse*`; host adapters and picking in
  `sang`): state from raw host events, headless injection, screen-to-XZ picking
  for orthographic cameras.
- **Gamepad** (`sang.core.input` state; `GamepadHost` FFI in `sang`): hot-plug,
  dead zones, rumble; evdev on Linux, XInput on Windows.
- **Named actions** (`sang.core.input`): rebindable keyboard, mouse and gamepad
  bindings, saved to a versioned text file.
- **Interaction helpers** (`sang.core.input`): input aggregation.
- **Debug metrics** (`debug.blood`): FPS counted only on accepted presents.

### Audio
- **Procedural audio** (`audio.blood`): synthesized effects, 32-voice mixer
  with per-voice gain/pan/pitch.
- **Spatial audio** (`audio_spatial.blood`, `audio_reverb.blood`): sounds muffled
  by walls, computed from the collision world, and reverb per place.
- **WAV and OGG** (`wav.blood`, `ogg_vorbis.c`): PCM16 WAV and Ogg Vorbis music.
- **Audio device** (`audio_rt.blood`, `audio_host.c`): ALSA on Linux, WASAPI on
  Windows, with recovery when the device disappears.

### Game services
- **Save files** (packages `sang.core.serialize` and `sang.core.io`): atomic,
  versioned, with a backup copy, corruption detection and explicit migration.
- **Hot reload** (`reload.blood`): models and textures reload while the game
  runs, during development only; an invalid file keeps the previous version.

### Game proofs
- **Per-step fingerprints** (`replay.blood`): FNV-1a 64 over raw state bits,
  chained per tick; same seed + same inputs give the same chain on the same
  build and platform (cross-platform bit-exactness is not claimed).
- **Replay logs** (`replay.blood`): one input word per tick in a checksummed
  file; two runs compare fingerprint by fingerprint and report the first
  diverging tick.
- **Crash replays** (`replay.blood`): a failure is captured with its input log
  and minimized by delta debugging to the shortest log that still reproduces
  it.
- **Traversal bot** (`walk_bot.blood`): walks the deterministic navgrid path,
  one quantized input word per tick; a stuck bot reports the level not
  playable, with the replay that shows the problem. See
  [examples/proofs](examples/proofs/).

### Scenes and command line
- **Text scenes** (`scene*.blood`, [docs/SCENES.md](docs/SCENES.md)): models,
  prefabs, lights, ground, puddles and cameras in one readable file, with
  reversible edits.
- **Cinematics** (`scene_cine*.blood`, [docs/api/cinematics.md](docs/api/cinematics.md)):
  format 2 `track`/`key` blocks for camera plans and cuts, curved travelling,
  focal changes, object look-at, shake and fade; character clips, crossfades,
  movement with stride-driven clip time and gaze; light cues; sound, music,
  subtitles and game events. Pure deterministic evaluation at `t`, pause,
  bit-exact immediate finish, controls with `file:line:col` cause/remedy, and
  `sang cine check` / `sang cine render --at` / `--vignettes` on the shared
  scene render path.
- **`sang` command** (`cli/`, [docs/CLI.md](docs/CLI.md)): list, check, repair,
  edit, render and export a scene, or create a project. Every answer exists as
  JSON. The checks find floating objects, halos without a lamp and more, and
  give the cause and the fix.
- **Visual scene editor** (`editor/`, package `sang_editor`,
  [docs/api/editor.md](docs/api/editor.md)): native dark Blood UI around the
  shared 3D scene render path (3D viewport, object list, inspector, ambient
  and light controls, thumbnail model palette, persistent scene notes,
  clickable `scene_check` findings). Select in the list or the viewport,
  click-drag to move, wheel to rotate (+ Shift height, Ctrl/Primary scale),
  edit light colour/intensity/range/shadow and ambient exposure/colour with
  immediate viewport updates, add models from rendered previews, write notes
  saved with the scene (readable and resolvable from `sang scene notes` /
  `sang scene note`), snap, undo/redo, preview, save, reload on external
  changes with conflict detection, export a standalone folder. Every edit is
  a `SceneOp` on `SceneHistory`, and the same action sequence as `sang scene
  edit` writes the same bytes. Its **message box**
  ([docs/api/editor-messages.md](docs/api/editor-messages.md)) sends a
  natural-language request to a user-configured local command (no key, no
  network, nothing runs before the explicit Send click); the command edits a
  candidate copy, the editor shows a coloured before/after line diff, and the
  original file changes only after Accept. Dialogue over ACP is planned for a
  later batch; the configurable-free Notes mode works today.

### Tools
- **Demo viewer** (`viewer/`): loads a GLB, animates it in a native window,
  headless PNG capture. Demonstrates every rendering path.
- **GPU timing** (`gpu_timing.blood`): real GPU timestamps (p50/p95 per pass).
- **CPU scopes** (`cpu_scope.blood`): time per system, p50/p95/p99, CSV export.

## Native code and permissions

SANG asks for more than a pure Blood package, for these reasons:

- **Native code (FFI)**: a small C layer drives the window hook, the GPU host
  (wgpu-native), audio devices, gamepads, OGG decoding and CPU timers. Everything
  else is Blood. Packages that depend on `sang` or `ui` must grant FFI explicitly.
- **Files (`.Fs`)**: loading assets and saving user settings.
- **Processes (`.Process`)**: only the debug panel (`debug.blood`), which runs
  `nvidia-smi` with fixed arguments, and only while the panel is visible.
- **BLAKE3** in `vendor/image` identifies cached images. It protects nothing.

See [SECURITY.md](SECURITY.md) to report a vulnerability.

## Minimal example

A compilable, tested example lives in [`examples/minimal/`](examples/minimal/).
It demonstrates deterministic fixed-timestep simulation, the fixed clock,
and isometric camera projection:

```blood
fn simulate(steps: u64) -> sang.EngineState {
    let state = sang.EngineState {}
    let state = sang.apply_input(mut state, .Right)
    for _ in 0..steps { state = sang.tick(mut state) }
    state
}

test "minimal: fixed-timestep simulation is deterministic" {
    let a = simulate(30u64)
    let b = simulate(30u64)
    assert sang.same_state(a, b)
    assert a.tick == 30u64
}
```

Run it with:

```sh
blood test --release minimal
```

## Night street example

![A wet night street with a lamp post, two neon signs, a hound automaton and a hovering wasp drone](docs/images/street.jpg)

[`examples/street/`](examples/street/) is a small playable showcase written
for SANG: asynchronous GLB loading, model materialization, blended skeletal
poses, instances, dynamic lights, a directional shadow map, wet ground with
puddles and reflections, light fog, bloom, rain sprites and view culling on
the public API only.

```sh
./scripts/blood build street.main --release -o out/street
env -u LD_LIBRARY_PATH ./out/street --headless out/street.png --width 1280 --height 720
./scripts/blood test --release street --show-output
```

The street layout (materials, wet ground and puddles, shapes, environment
cards, models, instances, lights, camera, halos, groups, prefab, prefab
overrides, exceptions) lives in [`examples/street/street.scene`](examples/street/street.scene);
its animation logic stays in Blood and shares the single `sang.scene_render_*`
render path with the CLI (`examples/street --frozen` matches `sang scene
render` byte for byte). The scene format and check rules are in
[docs/SCENES.md](docs/SCENES.md), the `sang` command reference in
[docs/CLI.md](docs/CLI.md), and the API in
[docs/api/scene.md](docs/api/scene.md).

```sh
./scripts/blood build sang_cli.main --release -o out/sang
./out/sang scene check examples/street/street.scene
./out/sang scene render examples/street/street.scene --out out/street-scene.png
```

`examples/street/cine.scene` is a 24 s cinematic in the same street: four
camera shots (fade-in wide, curved travelling following the hound, wasp shot
with shake, crane-out with fade to black), two character tracks with clips,
crossfades and stride-driven walking, two light cues, sound and music cues,
four subtitles and six game events. Its images are in `docs/images/cine-*`
(establishing shot, hound shot, wasp shot and a reproducible 6-tile vignette
sheet). The scene check, deterministic reader and bit-exact immediate-finish
state are covered by `street_cine_tests.blood`.

```sh
./out/sang cine check examples/street/cine.scene
./out/sang cine render examples/street/cine.scene --at 3.0 --out out/cine-3.png --width 960 --height 540
./out/sang cine render examples/street/cine.scene --vignettes --out out/cine-sheet.png --width 960 --height 540
```

See [examples/README.md](examples/README.md) for the command list and what
the scene test checks, and [docs/GETTING_STARTED.md](docs/GETTING_STARTED.md)
for a complete guide from empty directory to animated model.

## Visual scene editor

![SANG editor: street scene viewport with object list, inspector, model library and findings](docs/images/editor-main.png)

The editor is the `editor/` program package (binary `out/sang-editor`,
package `sang_editor`). It shares the scene file, the reversible
`SceneOp`/`SceneHistory` operations and the SANG scene render path with the
CLI; the viewport draws the scene with the same `sang.scene_render_*` path
and the opaque UI panels sit over it via the ui host pre-pass.

```sh
# build once
./scripts/blood build sang_editor.main --release -o out/sang-editor

# windowed editor on a working copy of the street scene
env -u LD_LIBRARY_PATH ./out/sang-editor --scene examples/street/street.scene

# deterministic offscreen capture with the same UI and 3D pass
env -u LD_LIBRARY_PATH ./out/sang-editor --scene examples/street/street.scene \
  --width 1280 --height 720 --headless --shot out/editor.png --demo main

# message box: the command receives SANG_EDITOR_SCENE (candidate copy),
# SANG_EDITOR_REQUEST and SANG_EDITOR_ORIGINAL; Accept saves its result
env -u LD_LIBRARY_PATH ./out/sang-editor --scene examples/street/street.scene \
  --command "sh editor/fixtures/fake_agent.sh" --demo messages --headless \
  --shot out/editor-messages.png

# persistent notes panel, live light/ambient edits, and deterministic mouse demo frames
env -u LD_LIBRARY_PATH ./out/sang-editor --scene examples/street/street.scene \
  --width 1280 --height 720 --headless --shot out/editor-notes.png --demo notes
env -u LD_LIBRARY_PATH ./out/sang-editor --scene examples/street/street.scene \
  --width 1280 --height 720 --headless --shot out/editor-lights.png --demo lights
env -u LD_LIBRARY_PATH ./out/sang-editor --scene examples/street/street.scene \
  --width 960 --height 540 --headless --demo mouse --frames-dir out/mouse
```

Notes are ordinary format 1 `note` blocks in the scene file, linked to an
object, a position and an optional cinematic instant; read or resolve them
from a terminal with `sang scene notes <scene>` and `sang scene note resolve
<scene> <id>`. The viewport supports click-drag XZ movement, wheel rotation,
Shift+wheel height and Ctrl/Primary+wheel scale, all undoable; the light
inspector and ambient controls update the shared render path immediately; the
model palette shows rendered thumbnails. The message box sends nothing until
the explicit **Send** button; a command failure, timeout, empty change or
invalid candidate is reported without touching the scene. **Cancel** discards
a proposal; **Accept** installs it as one undoable history step and saves the
canonical scene. An empty command disables the box with an explanation.
Dialogue over ACP is planned for a second batch and is not implemented in v0.
`editor/editor_tests.blood` checks the model/messages/diff logic, notes and
CLI round trip, mouse/wheel/modifiers edits, thumbnail pixels and upload ids,
light/ambient edits, the fake-agent flow (cancelled and accepted), byte for
byte equivalence with `out/sang scene edit`, reload/conflict, export and
reproducible headless captures. The captures are
`docs/images/editor-main.png`, `docs/images/editor-messages.png`,
`docs/images/editor-edited.png`, `docs/images/editor-notes.png`,
`docs/images/editor-lights.png` and `docs/images/editor-mouse.gif`; the
interface is laid out for 1280x720 and 960x540.

## Prerequisites

On both systems: **Blood** 0.0.26 (pre-alpha), **wgpu-native** 29.0.1.1, and
**Clang** 19 or later (C23, `#embed`) for the C sources.

- **Linux x86-64**: Wayland or XCB, a **Vulkan** driver, and the development
  files of **ALSA** and **libvorbis**.
- **Windows x64**: a Direct3D 12 driver, and LLVM (`clang`, `lld-link`) on the
  `PATH`. Ogg and Vorbis are built from the vendored sources. Follow
  [the Windows workflow](.github/workflows/windows.yml) step by step: it is the
  exact recipe used to build and test.

## Installation as a dependency

Add SANG as a workspace member in your `workspace.blood`:

```
Workspace {
    members: [
        "my_game",
        "path/to/sang/sang",
        "path/to/sang/vendor/image",
        "path/to/sang/vendor/math",
        "path/to/sang/vendor/ui",
    ]
}
```

Then depend on it from your package:

```
Package {
    name: "my_game"
    deps: [
        Dep { name: "sang" },
        Dep { name: "math" },
        Dep { name: "ui", allow_ffi: true },
    ]
}
```

## Tests

```sh
./scripts/blood test --release sang
```

Tests are colocated with sources in `*_tests.blood` files. The example
packages have their own tests (`./scripts/blood test --release street`,
`./scripts/blood test --release crowd`,
`./scripts/blood test --release proofs`).

## Platforms tested

- **Linux x86-64**: Wayland and XCB, Vulkan. The reference platform, measured on
  a GTX 960.
- **Windows x64**: Direct3D 12, WASAPI, XInput. The test suite, the viewer and
  the street example are built and run on Windows by CI, on a dedicated branch.
  CI has no GPU, sound card or gamepad: rendering is checked with a
  software rasterizer, and speed, sound and gamepads on real Windows hardware
  are not measured yet.
- **macOS**: no port yet.

## Status and limits

SANG is **pre-alpha**, tracking the pre-alpha Blood language (0.0.26).
Expect breaking changes between any two versions. No backward
compatibility is guaranteed before 1.0.

Known limits:

- No macOS port exists; what one has to add is listed in
  [Architecture](docs/ARCHITECTURE.md).
- Editor v0 is a desktop editor validated on the Linux reference platform with
  the scene camera (no cinematic timeline editing, material/puddle authoring,
  multi-object selection or multi-window workspace yet; ACP dialogue is planned
  for a second batch). The message command runs synchronously on the UI
  thread with a timeout; the editor has no network access and stores no keys.
  Scenes whose relative model paths leave the working copy layout still open,
  with missing-model findings reported by `scene_check`.
- Windows is young: see the platforms above for what is not proven.
- The physics built into `sang` is visual only (debris, corpses). Real rigid
  bodies live in the optional [sang_physics](docs/api/physics3d.md) package
  (`Rigid-body physics` above): no joints yet, and convex shapes do not
  collide against triangle meshes (explicit `UnsupportedPair` error).
- The dense grid counting sort (`sang_physics` `grid_sort.blood`) is an XZ
  neighborhood index for many mobile points: fixed capacity chosen at
  construction, positions projected on the XZ plane, out-of-grid points
  excluded and counted. It complements the BVH broadphase; it is not a
  contact broadphase.
- Normal maps are sampled on the textured model path only (rigged and static
  scenes, synchronous and staged resource loader); cutout passes do not carry
  them yet, and other texture maps remain unsupported.
- The deferred HDR path requires a multi-primitive rigged scene.
- Audio output on Linux uses ALSA only.
- Water is available on the HDR deferred path only, with horizontal rect/disc
  zones (max 8), optional displaced Gerstner geometry, planar reflection and
  clipped refraction, and environment-map fallback. The view is orthographic,
  one planar level is shared per frame, and disocclusion remains screen-space;
  see [the water API and limits](docs/api/water.md).
- Deterministic parallel tasks (`sang.core.tasks`) are limited to bounded CPU passes over explicit `(lo, len)` chunks: worker budgets cap at 64, `par_map` and `parallel_chunks_into` use `Tasks.width()` rather than an explicit budget, the package allocates only bounded result buffers (or none with a caller buffer), small inputs can be slower than sequential, and chunked float reductions are ordered by ticket (bit-identical to `reduce_seq`, not a naive left fold). A Blood 0.0.25 parallel callback cannot capture another closure, so `par_reduce` takes a per-ticket callback and an ordered combine; `Tasks.Deterministic` cannot run in a `--release` test (use `tasks_probe --deterministic`).
- The software rasterizer is a fallback for headless captures.
- Game proofs are simulation-only: fingerprints prove bit-exact determinism on the same build and platform, not across platforms, and the traversal bot moves on the XZ plane with 8 quantized directions (no jumping, no dynamic obstacles).
- The movement controller is kinematic and capsule-only over static worlds (solid boxes and one bilinear height field): no moving platforms, rigid-body coupling, trimesh obstacles or non-vertical gravity; height-field terrain is point-sampled under the capsule center, and step-up may advance forward by up to one capsule radius.
- Cinematics (format 2) have no depth of field; camera fade darkens exposure,
  ambient and lights rather than compositing a 2D overlay (halos are not
  faded); `sang cine render` evaluates subtitles, music, sounds and events
  in the state and JSON report but does not play audio or burn subtitle text
  into the PNG; character crossfades blend two clips; bit-exactness is claimed
  on one build and platform only.

## Repository layout

```
sang/          the library package (namespace sang, no entry point)
sang/core/tasks/       optional deterministic parallel tasks package (sang.core.tasks)
sang/move/controller/  optional movement controller package (sang.move.controller)
sang_physics/  optional rigid-body package (namespace sang_physics) + dense grid counting sort (grid_sort.blood)
viewer/        demo viewer executable (namespace sang_viewer)
cli/           'sang' command-line application (namespace sang_cli)
examples/      example programs and proofs (examples/README.md)
docs/          documentation (API reference, guides, SCENES.md, CLI.md)
assets/        test models (GLB fixtures with their licenses)
scripts/       build, verification, and documentation scripts
skills/        agent skill documentation
tools/         compiler wrapper (wgpu-cc)
vendor/        vendored dependencies (abi, math, ui, verify, ...)
```

## License

MIT — see [LICENSE](LICENSE). Copyright (c) 2026 96Ems.

Bundled test models carry their own licenses; see
[assets/models/README.md](assets/models/README.md) for details.
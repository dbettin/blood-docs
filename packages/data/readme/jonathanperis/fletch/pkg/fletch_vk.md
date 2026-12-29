# Fletch

**A native 2D/3D game and graphics engine written in [Blood](https://blood-lang.org).**

Fletch pairs Raylib-style immediate-mode ergonomics with a strictly pure core (`caps: []`, zero FFI). One simulation runs deterministically inside headless CI software rasterization, natively on macOS Metal, Linux Vulkan, Windows D3D11, and in browsers via zero-import Wasm32 (WebGPU with WebGL2 and Canvas2D fallback) — backed by `92` statically proved bounds-check-free kernels.

- **Documentation:** [jonathanperis.dev/fletch/docs/](https://jonathanperis.dev/fletch/docs/)
- **API Reference:** [jonathanperis.dev/fletch/api/](https://jonathanperis.dev/fletch/api/)
- **Live Wasm32 Demos:** [jonathanperis.dev/fletch/demos/](https://jonathanperis.dev/fletch/demos/)

> The earlier Bend 2 implementation is preserved at git tag `archive/bend2`.

## Key Highlights

- **Pure-core architecture (`caps: []`):** All 10 pure packages declare zero capabilities, zero FFI, and zero `std.*` effect leaks. Games test deterministically with `Headless.Software`, `Headless.Audio`, `std.Tape` property shrinking, and binary `"FRPL"` input replays without a window server or GPU.
- **Modular 10-package pure DAG:** Depend only on what you ship — `fletch_audio` locks only `math` and `flac`; `fletch_physics2d` locks only `fletch_core` and `math`; `fletch_vk` and `fletch_metal_core` share pure GPU renderer wrappers across desktop/mobile backends; or depend on the thin `pkg/fletch` umbrella for everything.
- **Single-source WGSL shaders:** Write 2D post-FX and 3D vertex/fragment shaders once in WGSL and emit MSL 3.x, GLSL 450, HLSL 5.0, WGSL, and GLSL ES 3.00 alongside CPU evaluation.
- **Zero-import Wasm32:** Freestanding browser builds instantiate with `WebAssembly.instantiate(bytes, {})` — zero JS host imports, automatic WebGPU → WebGL2 → Canvas2D fallback, and streaming `AudioWorklet` output.
- **Static loop proofs:** Hot loops across physics, broadphase, cloth, rendering, typography, navigation, and audio are verified with `blood profile <fn> --prove` (`0 checked`) on Linux, macOS, and Windows CI.

## Quick Example

```blood
namespace my_game

pub fn main() -> u8 needs { std.sys.Stdio } {
    try {
        let out = provide { fletch.Headless.Software(128u32, 96u32) } {
            fletch_2d.clear_background(fletch_core.SLATE)
            fletch_2d.draw_circle(64, 48, 22.0f32, fletch_core.GOLD)
            fletch_2d.draw_text("FLETCH", 40, 8, 8, fletch_core.RAYWHITE)
            (fletch.Headless.snapshot_image(), fletch.Headless.checksum())
        }
        let png = fletch_2d.image_encode_png(out.0)?
        std.sys.Stdio.write_out("png=${png.len()}B fnv1a=${out.1}\n")?
        0u8
    } catch {
        image.Error.Malformed | image.Error.Unsupported | image.Error.PixelLimit { .. } => 1u8,
        std.sys.IoError { .. } => 1u8,
    }
}
```

Swap only the `provide` block to target a live native window (`fletch_mac.Window`, `fletch_linux.Window`, `fletch_win.Window`) with CoreAudio, PulseAudio/ALSA, or WASAPI output.

## Installation (`v0.1.0-beta.17`, Blood `0.0.22`)

```sh
export PATH="$HOME/.blood/bin:$PATH"

# Full pure umbrella (caps: [], zero FFI)
blood pkg add github:jonathanperis/fletch@v0.1.0-beta.17 --path pkg/fletch

# Or pick individual pure packages:
blood pkg add github:jonathanperis/fletch@v0.1.0-beta.17 --path pkg/fletch_audio
blood pkg add github:jonathanperis/fletch@v0.1.0-beta.17 --path pkg/fletch_physics2d

# Browser target (zero FFI, zero callbacks, zero JS imports):
blood pkg add github:jonathanperis/fletch@v0.1.0-beta.17 --path pkg/fletch_web

# Native target (macOS example; swap for fletch_linux or fletch_win):
blood pkg add github:jonathanperis/fletch@v0.1.0-beta.17 --path pkg/fletch_mac --allow-ffi
blood pkg lock && blood pkg fetch
```

External `.Git` consumers of native OS backends must explicitly allow the lock-free audio pull callback in `package.blood`:

```blood
Dep {
    name: "fletch_mac",
    source: .Git,
    url: "https://github.com/jonathanperis/fletch",
    tag: "v0.1.0-beta.17",
    path: "pkg/fletch_mac",
    allow_ffi: true,
    allow_callbacks: ["fletch_mac_audio_pull_cb"],
}
```

Callback names by backend: `fletch_mac_audio_pull_cb`, `fletch_ios_audio_pull_cb`, `fletch_linux_audio_pull_cb`, `fletch_android_audio_pull_cb`, `fletch_win_audio_pull_cb`.

## Platform Support

| Target | Package | Graphics | Audio | Status |
|---|---|---|---|---|
| Headless | `pkg/fletch` | Pure-Blood RGBA8 + depth + 2×2 MSAA + CPU WGSL | `Headless.Audio` | Tier 1 (CI: Linux, macOS, Windows) |
| macOS arm64 | `pkg/fletch_mac` | Metal (`CAMetalLayer`) | CoreAudio `AudioUnit` pull | Tier 1 (CI + ASan) |
| Linux x64 | `pkg/fletch_linux` | Vulkan 1.0 + `shaderc` (Wayland/X11) | PulseAudio / ALSA pull | Tier 1 (CI Lavapipe + Weston ASan) |
| Windows x64 | `pkg/fletch_win` | Direct3D 11 (WARP fallback) | WASAPI event pull | Tier 1 (CI WARP) |
| Web (Wasm32) | `pkg/fletch_web` | WebGPU · WebGL2 · Canvas2D | `AudioWorklet` | Tier 1 (CI ThinLTO + verifier) |
| iOS arm64 / Sim | `pkg/fletch_ios` | Metal (`UIKit` staticlib) | CoreAudio `AudioUnit` pull | Tier 2 Experimental (compile/link + ASan only) |
| Android arm64 | `pkg/fletch_android` | Vulkan 1.0/1.1 + `shaderc` (NDK) | `AAudio` pull | Tier 2 Experimental (NDK compile + host ASan only) |

## Package Architecture

All 10 pure packages declare `caps: []`, `test_caps: []`, and zero FFI. See the live [API Reference](https://jonathanperis.dev/fletch/api/) for exact module breakdowns, signatures, and doc comments.

| Package | Role | Direct Dependencies |
|---|---|---|
| `pkg/fletch_core` | Math/color/rect types, 82-key `Input`, `Time`, `Camera2D`, `TileMap2D`, `GridAStar`, `SpatialGrid2D`, `TransformGraph3D`, `"FRPL"` replays, `RenderState3D` | `math`, `color`, `image` |
| `pkg/fletch_audio` | Standalone WAV, FLAC, QOA, streaming Ogg Vorbis I & MP3 codecs, `Mixer`, priority voice stealing, 3D spatial voices, sub-buses, procedural SFX, DSP | `math`, `flac` |
| `pkg/fletch_physics2d` | Zero-graphics 3-DOF `PhysicsWorld2D`, 3-tree `DynamicBvh2D`, `QuadBvh2D`, anti-ghost `Chain2D`/`TileGrid2D`, 12-color SIMD TGS, joints, CCD, `CharacterState2D`, `"FPS2"` snapshots | `fletch_core`, `math` |
| `pkg/fletch_2d` | `Draw`, `Batcher`, shapes, textures/KTX2, analytic AA `Path2D`, TTF/TTC/CFF1/SDF/OpenType typography, WGSL 2D shaders, 16 `PostFxKind` presets, sprites, particles, trails | `fletch_core`, `math`, `image`, `shader`, `noise` |
| `pkg/fletch_ui` | Zero-global immediate-mode `UiContext`, widgets, modals, split panes, virtual lists, color picker, clipboard editor, gamepad focus ring | `fletch_core`, `fletch_2d`, `math` |
| `pkg/fletch_3d` | `Draw3D`, `Camera3D`, 16-light PBR GGX/clearcoat/SSS, CSM/PCSS shadows, `Skybox3D`/IBL, WGSL `Shader3D`, retained `GpuMeshId`, GPU skeletal skinning, glTF/OBJ, QEM LOD, `TerrainField`, `NavMesh3D`, IK | `fletch_core`, `fletch_2d`, `math`, `color`, `image`, `shader`, `materials` |
| `pkg/fletch_physics3d` | `QuadBvh3D`, `DynamicBvh3D`, ghost-edge elimination, 8-wide SIMD hull SAT/GJK+EPA, bullet CCD, sleep islands, pure 3-phase island stepping, `Ragdoll3D`, XPBD `Cloth3D`, `CharacterState3D`, `"FPS3"` snapshots | `fletch_core`, `fletch_3d`, `math` |
| `pkg/fletch` | Thin umbrella integrating 4 core pure packages (`fletch_core`, `fletch_2d`, `fletch_3d`, `fletch_physics2d`) plus `Headless.Software` and 2D debug/particle bridges; `fletch_audio`, `fletch_ui`, and `fletch_physics3d` are opt-in siblings | `fletch_core`, `fletch_2d`, `fletch_3d`, `fletch_physics2d`, `math`, `color`, `image`, `materials` |
| `pkg/fletch_vk` | Pure shared Vulkan renderer core wrapper used by `fletch_linux` and `fletch_android` | `fletch_core`, `fletch_2d`, `fletch_3d`, `math`, `image`, `abi` |
| `pkg/fletch_metal_core` | Pure shared Metal renderer core wrapper used by `fletch_mac` and `fletch_ios` | `fletch_core`, `fletch_2d`, `fletch_3d`, `math`, `image`, `abi` |

## Examples & Demos

| Example | Description |
|---|---|
| `examples/hello_frame/` | Minimal deterministic headless software frame (via thin `fletch` umbrella) |
| `examples/hello_mac/` | Interactive macOS Metal + CoreAudio window starter |
| `examples/hello_physics3d/` | Minimal pure-Blood 3D rigid-body simulation starter |
| `examples/star_runner/` | Playable 3D+2D+audio mini-game |
| `examples/showcase/` | Multi-scene stress suite and benchmark harnesses (`FLETCH_BENCH_*`) |
| `examples/nebula_drift/` + `nebula_drift_web/` | Canyon flyer 3D game sharing `examples/nebula_core/` across native & Wasm32 |
| `examples/terra_bot/` + `terra_bot_{linux,win,web}/` | 3D sandbox (terrain, IK, physics, decals) sharing `examples/terra_core/` |
| `examples/collision_arena_web/` | Interactive 3D physics, CCD, ghost-edge, hull SAT, ragdoll & cloth web showcase |
| `examples/lantern_hollow_core/` + `lantern_hollow_web/` | Zero-import Wasm32 2D craft showcase (`ShaderQuad2D`, `BlendMode.Screen`/`.Subtract`, stencil masking, `sample_screen`, SDF HUD) |
| `examples/fletch_web_demo/` | Standalone PBR & WGSL shader diorama web showcase |

## Building & Testing from Source

```sh
export PATH="$HOME/.blood/bin:$PATH"
git clone https://github.com/jonathanperis/fletch
cd fletch

blood pkg fetch
blood check
blood lint pkg/ examples/
blood test --skip-tag display
blood run hello_frame.main
```

Pass explicit paths to `blood lint pkg/ examples/` so the linter skips `.blood/pkgs/`. See [docs/BENCHMARKS.md](docs/BENCHMARKS.md) to run performance suites and Wasm32 verification scripts.

## Documentation

The [documentation site](https://jonathanperis.dev/fletch/) (`site/src/content/docs/` and generated `/api/` reference) is the canonical source of truth for guides, tutorials, and API documentation.

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — module boundaries, typed effects, GPU ABI, and verification model
- [docs/BENCHMARKS.md](docs/BENCHMARKS.md) — reproducible head-to-head, GPU, web payload, and subsystem benchmarks
- [docs/COMPARISON.md](docs/COMPARISON.md) — engineering comparison against SDL3, Raylib, LÖVE, Godot, Bevy, Box2D, Jolt, and Rapier
- [docs/ROADMAP.md](docs/ROADMAP.md) — current capabilities, near-term priorities, explicit non-goals, and support tiers
- [CHANGELOG.md](CHANGELOG.md) — SemVer release history
- [AGENTS.md](AGENTS.md) — contributor and tooling conventions

## License

Licensed under the [MIT License](LICENSE).

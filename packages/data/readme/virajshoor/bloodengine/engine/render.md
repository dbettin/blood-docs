<div align="center">

<img src="assets/icon.svg" width="96" height="96" alt="BloodEngine logo">

# BloodEngine

**A Godot-architecture 3D & 2D game engine written 100% in [Blood](https://github.com/anomalyco/blood) — built for macOS and Windows.**

![Pure Blood](https://img.shields.io/badge/Language-100%25%20Blood%20v0.0.20-b91c1c?style=flat-square)
![Platforms](https://img.shields.io/badge/Platforms-macOS%20%7C%20Windows%20%7C%20Headless-1e293b?style=flat-square)
![Tests](https://img.shields.io/badge/Tests-545%2F545%20Passing-16a34a?style=flat-square)
![Lint](https://img.shields.io/badge/Blood%20Lint-0%20Findings-0284c7?style=flat-square)
![Lines of Code](https://img.shields.io/badge/Pure%20Blood-40%2C170%20LOC-7c3aed?style=flat-square)

[Architecture](#architecture) · [Features](#features) · [Packages](#workspace-packages) · [Quick Start](#quick-start) · [Examples](#examples) · [macOS & Windows](#macos--windows-support) · [Performance](#performance--memory-safety)

</div>

---

## Why BloodEngine?

**BloodEngine** is a standalone, modular, Godot-inspired 3D and 2D game engine implemented exclusively in **Blood** (`67` `.blood` source files, `40,170` lines, zero C/C++/ObjC/Rust/Python dependencies).

Instead of an ECS/MonoBehaviour layout, BloodEngine follows **Godot's Node & Server architecture**:
- **SceneTree & Generational Nodes** — `NodePath` (`"/root/World/Player"`, `"../Camera"`), Signals (immediate, deferred, one-shot), Groups, `PackedScene` + `.bscn` text & JSON serialization, pause `ProcessMode`, and Editor `UndoRedoHistory`.
- **5-Mode Rendering & Raytracing (`RenderingServer`)** — Cook-Torrance GGX PBR software rasterizer with 3×3 PCF shadow maps, 12-bin SAH **BVH Whitted raytracer**, **Monte Carlo path tracer**, **Hybrid** G-buffer + raytraced shadows/reflections, Wireframe debug mode, **HDR Post-Processing** (Bloom, SSAO, FXAA, Color Grading), and native **macOS Metal MSL** + **Windows DirectX 12 HLSL** shader generation.
- **First-Class macOS & Windows Platform Layer (`DisplayServer`)** — Complete macOS `kVK_*` & Win32 `VK_*`/`KF_EXTENDED` keycode translation, Retina & Per-Monitor V2 DPI, `CAMetalLayer` & DX12 swapchain descriptors, Godot `MouseMode` (`Visible`, `Hidden`, `Captured`, `Confined`, `ConfinedHidden`) with warp-spike suppression & focus-loss recovery, and Godot `InputMap`.
- **Godot Control UI System (`be_ui`)** — Anchors, `AnchorPreset`s, 2-pass container layout (`VBox`, `HBox`, `Grid`, `Margin`, `Center`, `Split`, `Scroll`, `Tab`), rich widgets (`Button`, `CheckBox`, `Slider`, `ProgressBar`, `LineEdit`, `TreeView`), `Theme`/`StyleBoxFlat`, `MouseFilter` (`.Stop`, `.Pass`, `.Ignore`), keyboard focus cycling, and a pure-Blood 8×8 bitmap font RGBA8 compositor.
- **Full Gameplay Servers** — 3D Physics (`CharacterBody3D.move_and_slide`, OBB-OBB SAT, raycast, `Area3D`), 2D Physics (`PhysicsWorld2D`, `move_and_slide_2d`) + `TileMap2D` with greedy merged collision baking, `NavigationServer3D` (O(1)-reset A*, smoothing, `NavigationAgent3D` avoidance), `AnimationPlayer` + `AnimStateMachine` + `BlendSpace1D`, zero-alloc `CpuParticles3D`, `ProjectSettings` (`.cfg`), generational `ResourceCache`, and spatial 3D `AudioServer`.

---

## Architecture

```mermaid
flowchart TD
    math["be_math<br/>SIMD Vec/Mat4/Quat · Transform3D/2D · Aabb/Ray/Frustum<br/>FastNoise · Curve3D · SpatialHash3D · AllocSnapshot"]

    platform["be_platform<br/>DisplayServer (macOS / Windows / Headless)<br/>99 KeyCodes · Mouse Lock & Release · InputMap"]
    render["be_render<br/>RenderServer · PBR Rasterizer · 3x3 PCF Shadows<br/>12-bin SAH BVH Raytracer · Path Tracer · HDR PostFX · MSL/HLSL"]
    ui["be_ui<br/>Godot Controls · Anchors & Containers · StyleBox Theme<br/>MouseFilter & Focus Router · 8x8 Font & RGBA8 Compositor"]
    scene["be_scene<br/>SceneTree · Signals · Groups · PackedScene/.bscn<br/>Physics 3D/2D · TileMap2D · Navigation3D · AnimTree · Audio · UndoRedo"]

    runtime["be_engine<br/>Unified Fixed-Timestep Engine · SceneTree <-> RenderServer Sync<br/>FpsController · EditorHud Bridge · Showcase Scene · 47 E2E Tests"]

    math --> platform
    math --> render
    math --> ui
    math --> scene

    platform --> runtime
    render --> runtime
    ui --> runtime
    scene --> runtime
```

---

## Workspace Packages

All 6 packages live in a single Blood workspace ([workspace.blood](workspace.blood)) and pass `blood check`, `blood test`, `blood lint`, and `blood build` with **zero errors and zero lint findings**.

| Package | Path | Files | LOC | Tests | Core Responsibilities |
|---|---|---:|---:|---:|---|
| **`be_math`** | [`engine/math`](engine/math) | 10 | 3,198 | 58 | `Vec2/3/4`, `Quat`, `Basis`, `Transform2D/3D`, `Mat4` (SIMD), `Aabb`, `Ray` (`intersect_aabb_inv`), `Frustum`, `Color` (linear/sRGB/HSV/hex), zero-alloc `FastNoise` (2D/3D fBm/ridged/cellular), `Curve3D`, `SpatialHash3D`, `AllocSnapshot` |
| **`be_platform`** | [`engine/platform`](engine/platform) | 9 | 3,926 | 71 | Godot `DisplayServer`, macOS (`kVK_*`, Retina, `CAMetalLayer`, balanced `NSCursor`/`CGAssociate`) & Windows (`VK_*`/`KF_EXTENDED`, Per-Monitor V2 DPI, DX12 swapchain, balanced `ShowCursor`/`ClipCursor`/`WM_INPUT`), `InputState`, `MouseMode` lock/release/confine, `InputMap` |
| **`be_render`** | [`engine/render`](engine/render) | 14 | 9,003 | 110 | `RenderServer` (`.Rasterizer`, `.Wireframe`, `.Raytracer`, `.PathTracer`, `.Hybrid`), Cook-Torrance GGX PBR, 3×3 PCF `ShadowMap`, 12-bin SAH BVH, Whitted reflections/Snell refraction/TIR, Monte Carlo GI path tracer, HDR `PostProcess` (Bloom, SSAO, FXAA, Color Grading), 11 procedural 3D meshes + `.obj` parser, PPM/TGA export, Metal MSL & DirectX HLSL shaders |
| **`be_ui`** | [`engine/ui`](engine/ui) | 9 | 5,683 | 79 | Generational `UiTree`, `AnchorPreset`s, 2-pass layout solver, `VBox`/`HBox`/`Grid`/`Margin`/`Center`/`Split`/`Scroll`/`Tab` containers, `Label`/`Button`/`CheckBox`/`Slider`/`ProgressBar`/`LineEdit`/`TreeView`, `Theme.godot_dark()`, `MouseFilter` (`.Stop`/`.Pass`/`.Ignore`), Tab focus navigation, 8×8 ASCII bitmap font & RGBA8 compositor |
| **`be_scene`** | [`engine/scene`](engine/scene) | 19 | 15,453 | 180 | Godot `SceneTree` (14 `NodeKind`s, generational `NodeId`, `NodePath`), `SignalBus`, `GroupRegistry`, `PackedScene`/`.bscn`/JSON, `PhysicsWorld` (3D OBB-OBB SAT, `CharacterBody3D.move_and_slide`, `Area3D`, raycast), `PhysicsWorld2D` + `TileMap2D`, `NavigationServer3D` (O(1)-reset A*, smoothing, `NavigationAgent3D`), `AnimationPlayer` + `AnimStateMachine` + `BlendSpace1D`, `UndoRedoHistory`, `ProjectSettings` (`.cfg`), `ResourceCache`, zero-alloc `CpuParticles3D`, spatial 3D `AudioServer` |
| **`be_engine`** | [`engine/runtime`](engine/runtime) | 6 | 2,907 | 47 | Unified `Engine` runtime (`new_macos`, `new_windows`, `new_headless`, `new_for_host`), fixed-timestep physics accumulator, `SceneTree ↔ RenderServer` sync, `FpsController`, `EditorHud` UI↔Engine bridge (`_input → UI consume → _unhandled_input` + PostFX + HUD RGBA8 compositing), showcase scene |
| **Total** | **6 workspace members** | **67** | **40,170** | **545** | **100% pure Blood · 0 errors · 0 lint findings** |

---

## Features

### Rendering, Raytracing & Post-Processing (`be_render`)
- **Cook-Torrance GGX PBR Rasterizer:** Frustum culling, SIMD `Mat4.mul_vec4_simd` clip-space projection, Sutherland-Hodgman near-plane clipping, backface culling (respecting `double_sided`), incremental half-space edge scan conversion with perspective-correct `1/w` interpolation, Z-buffer, directional 3×3 PCF shadow maps, wireframe mode, and 2D quad batching.
- **BVH Whitted Raytracer & Monte Carlo Path Tracer:** 32-byte `BvhNode` flat array built with 12-bin SAH + midpoint fallback, iterative `[u32; 64]` stack traversal using precomputed `Ray.intersect_aabb_inv` (zero per-node divisions, zero heap allocations), cached triangle normals, fast occlusion-only shadow rays, iterative mirror reflections, Snell dielectric refraction + Schlick Fresnel + total internal reflection, deterministic seeded cosine-weighted GI path tracing with Russian Roulette, and **Hybrid** G-buffer + raytraced shadows/reflections.
- **HDR Post-Processing (`PostProcessConfig`):** Zero-steady-state-allocation Bloom (bright pass + separable Gaussian), depth-buffer SSAO, luminance-based FXAA, and Color Grading (exposure, contrast, saturation, vignette), followed by ACES Filmic / Reinhard / Linear tonemapping and sRGB RGBA8 resolve.
- **Procedural Geometry & Formats:** `cube`, `uv_sphere`, `plane`, `quad`, `cylinder`, `pyramid`, `torus`, `cone`, `capsule`, indexed-midpoint `icosphere`, `heightmap_grid`, `bake_transform`, `merge`, zero-alloc `flip_winding`, zero-copy Wavefront `.obj` parser, and lossless P6 PPM / 32-bit BGRA TGA exporters.

### macOS & Windows Platform, Key Controls & Mouse Lock (`be_platform`)
- **Cross-Platform `DisplayServer`:** Target-aware `detect_host_os()` (`std.os.target()`) plus explicit `DisplayServer.new_macos`, `DisplayServer.new_windows`, and `DisplayServer.new_headless`.
- **Exact OS Key Translation:** Full 99-key `KeyCode` table with O(1) array indexing, macOS `kVK_*` virtual keycodes, and Win32 `VK_*` + `KF_EXTENDED` (`E0`) disambiguation (Left/Right Shift/Ctrl/Alt, Numpad Enter vs Return).
- **Godot `MouseMode` Lock & Release:**
  - `.Visible`, `.Hidden`, `.Captured` (locked + hidden + raw relative deltas), `.Confined`, `.ConfinedHidden`.
  - Automatic first-delta warp-spike suppression on capture, cursor position save/restore on release, configurable Escape-to-release, focus-loss (`WM_KILLFOCUS` / blur) auto-release + stuck-key wipe (zero ghost movement after Alt+Tab / Cmd+Tab), optional click-to-relock, and balanced `NSCursor` / Win32 `ShowCursor` display counters that never drift.
- **Godot `InputMap`:** Named actions with multi-bindings (keys with wildcard or exact modifier chords, mouse buttons, mouse wheel), deadzones, `get_axis`, unit-circle-clamped `get_vector`, runtime rebinding, and 18 default Godot presets (`ui_*`, `move_*`, `jump`, `sprint`, `crouch`, `fire`, `toggle_mouse_lock`).

### Godot-Style SceneTree, Physics, Navigation, Animation & Audio (`be_scene`)
- **SceneTree & Nodes:** Flat generational arena (`NodeId { index, gen }`) eliminating dangling pointers and slot-reuse aliasing; `NodePath` resolution (`"/root/..."`, `"../..."`, `"."`), dirty-flag cached global transforms, `reparent(..., keep_global_transform)`, `queue_free` + `flush_queue_free` automatically pruning signals & groups, and pause-aware `ProcessMode`.
- **3D & 2D Physics + TileMap2D:** Frame-coherent X-axis sweep-and-prune broadphase, Sphere/Box/Capsule/Plane/OBB-OBB 15-axis SAT narrowphase, 32-bit collision layers/masks, impulse + Coulomb friction, `Area3D`/`Area2D` enter/exit events, raycasts, Godot's signature `CharacterBody3D.move_and_slide` & `move_and_slide_2d` (floor/wall/ceiling slope classification), and multi-layer `TileMap2D` with greedy merged static collider baking.
- **Navigation, Animation, Particles & Audio:** Generation-stamped O(1)-reset A* `NavigationServer3D` with string-pulling smoothing and `NavigationAgent3D` local avoidance; `AnimationPlayer`, `AnimStateMachine` (BFS multi-hop `travel`, crossfades with `Quat.slerp`), `BlendSpace1D`, and `Tween`; bounded Editor `UndoRedoHistory` with drag coalescing; `ProjectSettings` `.cfg` + generational `ResourceCache` with GC; fixed-pool zero-alloc `CpuParticles3D`; and multi-bus 3D spatial `AudioServer` with inverse-distance attenuation, equal-power stereo panning, and soft clipping.

### Godot Control UI System (`be_ui` + `be_engine.EditorHud`)
- Two-pass bottom-up min-size & top-down anchor/container layout solver.
- Complete Godot `MouseFilter` semantics (`.Stop`, `.Pass`, `.Ignore`), reverse-paint-order hit-testing, click-capture cancellation when releasing outside, slider/split-bar drag capture, `LineEdit` caret editing, `Tab`/`Shift+Tab` focus cycling, and live SceneTree `TreeView` inspector.
- Pure-Blood 8×8 ASCII bitmap font and scissor-clipped Porter-Duff alpha-blended RGBA8 UI compositor layered directly over the rendered 3D framebuffer.

---

## Quick Start

### 1. Install Blood (`v0.0.20+`)
```sh
curl -fsSLO https://github.com/anomalyco/blood/raw/HEAD/tools/install/install.sh && sh install.sh
export PATH="$HOME/.blood/bin:$PATH"
blood --version
```

### 2. Clone & Verify the Entire Workspace
```sh
git clone https://github.com/virajshoor/bloodengine.git
cd bloodengine

blood check
blood test
blood lint
blood build engine/runtime -o ./bloodengine
```

> **Note on testing:** BloodEngine is verified deterministically and headlessly via `blood test` (545 code tests covering rendering, raytracing, physics, UI, input, mouse lock/release, and macOS/Windows backends — no OS window is launched during tests).

---

## Examples

### Run a Cross-Platform Engine Frame with Raytracing, Mouse Lock & HUD

```blood
namespace my_game

pub fn run_headless_frame() -> be_engine.FrameStats fails { be_scene.SceneError } {
    let cfg = be_engine.EngineConfig.default()
    cfg.window.width = 320u32
    cfg.window.height = 180u32
    cfg.render.mode = .Raytracer // .Rasterizer | .Wireframe | .Raytracer | .PathTracer | .Hybrid

    // Use Engine.new_macos, Engine.new_windows, Engine.new_for_host, or Engine.new_headless
    let eng = be_engine.Engine.new_for_host(move cfg)
    let _ = be_engine.build_showcase_scene(mut eng)?

    // Godot-style HUD with live SceneTree TreeView, render-mode buttons, and PostFX toggle
    let hud = be_engine.EditorHud.new(320u32, 180u32)
    hud.sync_scene_tree_view(eng.scene)
    hud.enable_post_process = true

    // Capture mouse (suppresses initial warp spike; Escape releases & restores cursor position)
    eng.display.lock_mouse()
    eng.display.inject_event(.MouseMotion {
        pos: be_math.Vec2.new(160.0, 90.0)
        relative: be_math.Vec2.new(10.0, -3.0)
        modifiers: be_platform.Modifiers.none()
    })

    // Steps physics, FPS CharacterBody3D, animations, audio, raytracing, PostFX, and HUD composite
    hud.step_frame_with_hud(mut eng, be_engine.DEFAULT_FIXED_DT)
}
```

### Generate Native macOS Metal MSL & Windows HLSL Shaders

```blood
let mac_eng = be_engine.Engine.new_macos(be_engine.EngineConfig.default())
let (metal_pbr_msl, metal_rt_msl) = mac_eng.shader_bundle_for_platform()

let win_eng = be_engine.Engine.new_windows(be_engine.EngineConfig.default())
let (dx12_pbr_hlsl, dx12_rt_hlsl) = win_eng.shader_bundle_for_platform()
```

---

## macOS & Windows Support

| Capability | macOS (`TargetOs.MacOs`) | Windows (`TargetOs.Windows`) |
|---|---|---|
| **Keycode Translation** | Full `kVK_*` virtual keycodes + reverse lookup | Full `VK_*` + `KF_EXTENDED` (`E0`) L/R disambiguation |
| **DPI / Scaling** | Retina backing scale (`2.0x` logical ↔ physical) | Per-Monitor V2 DPI (`dpi / 96.0`, `WM_DPICHANGED`) |
| **Graphics Surface** | `MacOsSurfaceDescriptor` (`CAMetalLayer`, BGRA8Unorm_sRGB) | `Win32SurfaceDescriptor` (DX12 / Vulkan flip-discard swapchain) |
| **Shader Codegen** | Metal Shading Language (`generate_metal_pbr_msl` / `raytrace_msl`) | DirectX HLSL (`generate_hlsl_pbr_shader` / `raytrace_shader`) |
| **Mouse Lock & Release** | `MacOsCursorBridge` (`CGAssociateMouseAndMouseCursorPosition` + balanced `NSCursor`) | `Win32CursorBridge` (`ClipCursor` + `WM_INPUT` raw + balanced `ShowCursor`) |
| **Primary Shortcuts** | Command (`super_key`) | Control (`ctrl`) |

---

## Performance & Memory Safety

BloodEngine enforces strict zero-leak and zero-steady-state-allocation engineering across hot paths using Blood's compile-time ownership checker, `@budget(max_heap_allocs: 0, max_buffer_copies: 0)`, and `be_math.AllocSnapshot`:

- **SIMD Acceleration:** `std.simd.f32x4` matrix-vector projection (`Mat4.mul_vec4_simd`) and 4-wide batch point transforms (`Transform3D.transform_points_batch`).
- **Division-Free BVH Traversal:** Reciprocal ray directions computed once per ray (`Ray.inv_dir` + `Ray.intersect_aabb_inv`), cached triangle geometric normals, fast occlusion-only shadow tests, and fixed `[u32; 64]` stack traversal.
- **Zero-Alloc Hot Loops Verified by Tests:** Core math, `FastNoise`, `Curve3D`, rasterizer frames, Whitted & path-traced frames, HDR Post-Processing, 3D physics stepping & `move_and_slide`, A* `NavQueryScratch` pathfinding, `AnimStateMachine`, `CpuParticles3D`, and `AudioServer` mixing all reuse backing storage in place.
- **Generational Safety:** `NodeId`, `ControlId`, `ResourceId`, and `NavMapId` carry generation counters; `queue_free` / `remove_control` / `garbage_collect` clean up signals, groups, and focus/hover captures automatically.

---

## License

MIT — built with [Blood](https://github.com/anomalyco/blood).

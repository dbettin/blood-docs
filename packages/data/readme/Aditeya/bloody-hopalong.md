# Bloody Hopalong

A real-time Barry Martin Hopalong orbit visualizer written in Blood. It is a remake of [Hopalong Visoxide](https://github.com/Aditeya/hopalong-visoxide) (Rust, eframe/egui, wgpu).

![Screenshot](assets/screenshot.jpg)

![Light theme](assets/screenshot-light.jpg)

## What it does

- It computes 2D orbits with the Hopalong equations and three formula variants (square root, fourth root, logarithm).
- It replicates the orbit across depth levels and color subsets. The default configuration has 7 levels and 7 subsets, with 4000 points for each set (196,000 particles).
- It moves all particle sets toward the camera. A set that passes the camera goes back to the far end of the tunnel.
- It generates a new orbit each 3 seconds. Each set accepts the new orbit data when it next goes past the camera.
- It draws the settings panel, the FPS overlay, and the keyboard shortcuts.
- It follows the system desktop appearance. The settings panel uses a dark palette in dark mode and a light palette in light mode.

## Requirements

- Blood 0.0.19 (`blood`)
- Clang 16 or newer
- macOS 15 or newer on arm64, Linux x86-64-v3, or Linux arm64

## Build and run

```sh
blood test
blood build
./bloody_hopalong
```

`blood build` writes the executable `bloody_hopalong` in the package directory.

The benchmark prints the frame time for each stage:

```sh
./bloody_hopalong --bench
```

The GPU particle prototype (macOS Metal) starts with `--gpu`. You can also press `G` or use the GPU Particles check box in the Info section:

```sh
./bloody_hopalong --gpu
```

![GPU particle prototype](assets/gpu-prototype.jpg)

The Mac host also accepts offscreen render flags:

```sh
./bloody_hopalong --headless-render out.png --frames 60
BLOOD_UI_HEADLESS_SCRIPT=1 ./bloody_hopalong --headless-render out.png
```

The second command runs the host script: one pointer move, the Tab, Right, Down, and fullscreen keys, then frame ticks until it quits.

## Controls

| Key | Action |
|-----|--------|
| Tab | Show or hide the settings panel |
| Up / Down | Increase or decrease speed |
| Left / Right | Increase or decrease rotation speed |
| L | Switch mouse lock |
| C | Center the camera and switch mouse lock |
| R | Reset all settings to their default values |
| F | Switch fullscreen mode |
| G | Switch the GPU particle prototype on or off |
| Q | Quit |

The pointer controls the camera when mouse lock is off.

The settings panel has these controls:

- Speed, rotation speed, and camera field of view
- Points per subset, subset count, and level count
- Mouse Locked and Center Camera check boxes
- Reset Defaults and Quit buttons
- Show FPS Counter check box

## Project files

| File | Responsibility |
|------|----------------|
| `main.blood` | Entry point |
| `sim.blood` | Orbit math, camera state, settings, and particle-set data |
| `render.blood` | View-projection uniforms and camera math |
| `sprite.blood` | `galaxy.png` luminance sprite, sampling, and the 3×3 splat kernel |
| `raster.blood` | Parallel software particle rasterizer and RGBA frame output |
| `theme.blood` | System appearance probe and the light/dark UI palette |
| `app.blood` | Event loop, settings panel, input messages, and FPS overlay |
| `bench.blood` | Frame pipeline benchmark (`--bench`) |
| `gpu.blood` | GPU particle glue: Metal post-pass FFI and frame packing |
| `ffi/gpu_mac.m` | Metal particle renderer (instanced billboards, galaxy sprite, additive blend) |
| `ffi/gpu_stub.c` | GPU stub for Linux and Windows |
| `docs/performance.md` | Measurements, roofline bounds, and the speedup proof |
| `galaxy_data.blood` | Embedded `assets/galaxy.png` bytes |
| `ffi/theme_mac.m` | AppKit probe for the macOS system appearance |
| `ffi/theme_linux.c`, `ffi/theme_windows.c` | Dark-theme stubs for other targets |
| `sim_tests.blood` | Tests for the simulation and colors |
| `render_tests.blood` | Test for the camera uniforms |
| `sprite_tests.blood` | Tests for sprite decode, sampling, and the splat kernel |
| `raster_tests.blood` | Tests for the rasterizer |
| `theme_tests.blood` | Tests for the light and dark palettes |
| `app_tests.blood` | Tests for messages, the FPS window, and offscreen frames |

## How it works

1. `sim.blood` computes 2D points with the Hopalong equations, then normalizes all points to `[-1500, 1500]`.
2. `HopalongSim` keeps the current orbit for each subset and one baked copy for each particle set. A set takes a new copy only when it goes past the camera.
3. `raster.blood` renders in two parallel phases with `std.tasks.par_for_chunks_mut`. Phase 1 projects the 49 particle sets into flat splat records (one chunk for each set). Phase 2 splits the frame into 20 horizontal bands. Workers clear their band and add the splats for each particle in it (9 clamped byte taps). Fog scales each contribution.
4. `sprite.blood` decodes the embedded PNG with `pkg/image` and keeps one luminance value for each texel. For the 3×3 kernel, it integrates `lum * lum` over the sprite area that each buffer pixel cell covers. The footprint is the quad of the original billboard: 1% of the frame in each axis.
5. `app.blood` reads the window physical pixel size and renders the frame at that size. It uploads the frame as one UI image. The UI draws the image at the logical viewport size, so the output is 1:1 on Retina displays.
6. The loop presents the same UI scene again while only the image texture changes. It rebuilds the scene only for input, theme, or overlay changes. The UI draws the settings panel and the FPS overlay on top of the particle image.
7. Each 30 frames, `app.blood` asks the native probe for the system appearance. A change updates the palette and the window theme.
8. The event loop uses a monotonic timer for the frame delta. The poll wait adapts to the last frame time to hold a 60 Hz rate.
9. GPU mode (`--gpu`): `gpu.blood` packs the orbit points and set metadata into flat float buffers. `ffi/gpu_mac.m` draws 196,000 instanced billboard quads in a Metal post pass on the `pkg/ui` target texture. The shader ports `particle.wgsl` (clip-space billboard offset, exponential fog, additive galaxy sprite). The panel and FPS overlay stay visible through a fragment mask.

## Performance

The fastest 2560×1440 frame is the GPU prototype at about 1.3–1.45 ms (median). That is 9.4–10.2× faster than the 13.4 ms baseline. At max points (2.45M particles) the GPU frame takes 12.4–13.5 ms, which fits a 60 Hz display period. The parallel CPU frame takes 4.1–5.3 ms (2.5–3.2× faster at the median, up to 3.5× at best). Its floor with zero particles is 2.6–3.7 ms (clear, texture upload, and present).

A 1000× gain needs 13.4 µs per frame. That frame write alone needs 1100 GB/s of memory bandwidth, while this machine measures 40–82 GB/s for 16-byte stores. [docs/performance.md](docs/performance.md) has the stage measurements, the lower bounds, and the reproducibility steps.

The GPU prototype sends its frame data in 2–3 µs: orbit points live in a persistent Metal buffer and only sets whose baked orbit changed copy their points. Its full frame takes about 1.3–1.45 ms, faster than the parallel CPU path. Its billboard is 0.25× the original size. The central 64 px of the sprite is filtered to 16 px, so the particles show the bright core as crisp dots.

## Theme support

- On macOS, `ffi/theme_mac.m` reads `NSApp.effectiveAppearance` and reports dark or light mode.
- The application starts with the system theme. It polls the probe each 30 frames and switches when the system appearance changes.
- The particle field stays on a black canvas in both themes. The panel, controls, and overlay use `Palette.dark()` or `Palette.light()`.
- The Linux and Windows files are stubs that report dark mode. They do not read a desktop theme.

## Differences from Hopalong Visoxide

- The particle renderer runs on the CPU across worker threads. It does not use wgpu or a WGSL shader.
- Each particle is a 3×3 splat. The kernel weights are integrated from the embedded `galaxy.png` sprite at the original billboard footprint.
- The rasterizer adds bytes in sRGB space. The original shader blends in linear space on the GPU.
- The UI uses `pkg/ui` and `ui.kit` from Blood.
- The settings panel uses a scroll area. Its sections do not collapse.
- The criterion benchmark suite is not ported.

## Tests

```sh
blood test
```

The test suite has 41 tests:

- 21 simulation tests, ported from the Rust unit tests
- 1 camera-uniform test
- 5 rasterizer tests
- 5 sprite tests
- 3 theme tests
- 6 application tests, with headless Metal frame checks for both themes and for the GPU post pass when the host has a GPU

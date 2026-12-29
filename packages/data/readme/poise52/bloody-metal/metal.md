# <img src="docs/media/icon.png" width="36" height="36" alt=""> bloody-metal

**Native Metal 4 (`MTL4*`) bindings for Blood (`0.0.25`) on Apple Silicon (macOS 26+) — `220K–482K` native binaries, linear GPU handles, zero-alloc frame loop, adaptive 60–120 Hz / ProMotion.**

[![blood.so](https://blood.so/badges/poise52--bloody-metal.svg)](https://blood.so/project/poise52--bloody-metal/) [![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE) · [English](README.md) | [Русский](lang/README.ru.md)
[![BloodPkg](https://bloodpkg.org/badge/poise52/bloody-metal.svg)](https://bloodpkg.org/pkg/poise52/bloody-metal/)

| `shader_playground` · Example run: `100 FPS · CPU 0.09 ms · GPU 0.89 ms` | `sdf_cards` · Example run: `99 FPS` |
| :---: | :---: |
| ![Interactive Metal 4 shader playground example measurement at 100 FPS](docs/media/shader_playground.gif) | ![Triple-buffered SDF cards with analytic Gaussian shadows example measurement at 99 FPS](docs/media/sdf_cards.gif) |

**Example measurement (Apple M4, 100 Hz display, `1280×720`, macOS `27.2.1`, Blood `0.0.25`):** `220K–482K` native binaries · `100 FPS` (`CPU 0.09 ms` / `GPU 0.89 ms`) · `2.625 µs` CPU submit (`+83 ns` vs Obj-C) · `0 heap allocs/frame` · `32/32` tests · `0` lint findings.

## Offscreen gallery

| `mesh_or_rt` · `MTL4MeshRenderPipeline` (`1.61 ms` GPU) | `textured_cube` · depth + sampler + `abi.Metal` | `triangle` · offscreen Metal 4 |
| :---: | :---: | :---: |
| ![16-petal faceted mesh shader rosette](docs/media/mesh_or_rt.png) | ![Lit 3D checkerboard textured cube with depth buffer](docs/media/textured_cube.png) | ![Offscreen Metal 4 triangle](docs/media/triangle.png) |

## Features

- **Core Metal 4 API (`metal/`):** `MTL4CommandQueue` (`wait_event`, `commit_many`, `commit_with_feedback`), `MTL4CommandAllocator`, `MTL4CommandBuffer` (`use_residency_set`), `MTL4ArgumentTable` (`set_{address,buffer}_stride`), `MTLResidencySet`, `MTL4Compiler`, `MTLSharedEvent`, `Fence`, `MTL4RenderCommandEncoder` / `MTL4ComputeCommandEncoder` (barriers, `fill_buffer`, `generate_mipmaps`, `copy_texture_to_buffer`, indirect compute/draw/mesh, multi-stream vertex layouts), triple-buffered `FrameRing`, typed `MetalError` / `MetalErrorKind`, and zero-copy `Buffer` / `GpuBuffer<T>`.
- **Flagship Metal 4 APIs (`metal/v4.blood`):**
  - `MTL4CompilerTask` — async library/compute/render compilation
  - `MTL4Archive` / `MTL4PipelineDataSetSerializer` — binary pipeline archive and pipeline script export
  - `MTL4SpecializedFunctionDescriptor` — `bool`/`u32`/`i32`/`f32` function constants
  - `MTL4MeshRenderPipeline` — object + mesh shader pipelines (`draw_mesh_threadgroups`, `draw_mesh_indirect`)
  - `MTL4AccelerationStructure` — indexed/transformed triangle BLAS, instance `TLAS`, compaction/refit/copy, and `raytracing::intersector`
  - `MTL4TileRenderPipeline` — tile shaders (`dispatch_threads_per_tile`, `imageblock_sample_length`)
  - `MTL4BinaryFunction` / `MTL4StaticLinkingDescriptor` / `VisibleFunctionTable` — static & dynamic shader linking
  - `MTLHeap` & `MTL4MachineLearningPipeline` / `MTL4MachineLearningCommandEncoder` / `MTLTensor` — heap allocation, tensor buffers, and guarded `dispatch_network`
  - `MTL4Counters` — `MTL4CounterHeap` GPU timestamp ticks and nanosecond conversion
  - Zero-copy `IOSurface` → `MTLTexture` (`Texture.from_iosurface`)
- **Effect layer (`metal/gpu_service.blood`):** `Gpu` service with `GpuLive` (Apple Silicon Metal 4) and pure-Blood `GpuStub` (zero FFI, runs in CI without a GPU).
- **Textures, samplers and full render pipeline:** `TextureDesc` (`2D`, `2DArray`, `Cube`, `3D`, mipmaps, MSAA), `SamplerDesc`, depth/stencil attachments, `BlendMode`, MRT, `IndexBuffer` (`u16`/`u32`), vertex descriptors, scissor/cull/winding, copy/blit operations, and barriers.
- **Desktop windowing (`metal_window/`):** `CAMetalDisplayLink` adaptive frame pacing (60–120 Hz / ProMotion, guarded for macOS 14+), ring-buffered typed input queue (`EventKind`, `MouseButton`, `Modifiers`, `WindowEvent`, `poll_event`), HiDPI scaling, fullscreen toggle, cursor visibility, and min/max size limits.
- **Linear safety & zero-alloc hot loop:** Every GPU handle is a `linear struct` checked at compile time (`defer` / `errdefer`). `@derive(abi.Metal)` generates MSL headers directly from Blood `@repr(C)` types. `FrameRing` passes `@budget(max_heap_allocs: 0)`.
- **Tiny native binaries:** `compute` `220K`, `sdf_cards` `256K`, `shader_playground` `257K`, `mesh_or_rt` `448K`, `triangle` `448K`, `textured_cube` `482K` — see [docs/benchmarks.md](docs/benchmarks.md).

## Requirements

- Apple Silicon Mac with macOS `26.0+` (example measurements taken on Apple M4, 100 Hz display, macOS `27.2.1`)
- Blood `0.0.25`
- Xcode Command Line Tools (`Metal`, `Foundation`, `QuartzCore`, `AppKit`, `IOSurface`, `CoreFoundation`)
- **Shaders:** Supports **both** precompiled AOT `.metallib` archives (`Compiler.new_library_data`, verified on `MTL4Compiler` with a `10,293`-byte `.metallib` built via Xcode `MetalToolchain Build 27C47` for compute + render) **and** runtime MSL compilation (`Compiler.new_library_source`, no `MetalToolchain` required)

## Quick start

```sh
blood check && blood lint && blood test
blood run example_compute.main
blood run example_triangle.main
blood run example_textured_cube.main
blood run example_mesh_or_rt.main
blood run example_sdf_cards.main
blood run example_shader_playground.main
```

Measured on Apple M4 (Blood `0.0.25`):

```text
ok listed=0 picked=32 executed=31 passed=32 failed=0 skipped=0 refused=0 cached=1
device: Apple M4 (metal4=true)
vec_add 1048576 floats: 3431 us, last=1048576.5
rendered triangle.png (640x480) on Apple M4
rendered textured_cube.png (640x480) on Apple M4
rendered mesh_or_rt.png (640x480) on Apple M4 gpu=1609875ns (38637 ticks @ 24000000Hz)
```

Full measurements, binary sizes, and SDK notes are in [docs/benchmarks.md](docs/benchmarks.md).

## Cross-language Metal 4 comparison (Apple M4)

Reproduce with `python3 bench/run.py` ([`bench/README.md`](bench/README.md)). Same `vec_add.metallib` (`3,757 B`), `2,000`-slot `MTL4CounterHeap`, `tg=64`/`256`, identical timed window (`blood 0.0.25`, `Apple clang 21.0.0 -O3`, `Apple Swift 6.4.4 -O`, `rustc 1.98.1 + objc2-metal 0.3.2 --release lto=true`):

| Metric | Blood (`bloody-metal`) | Obj-C (`-O3`) | Swift (`-O`) | Rust (`objc2-metal 0.3.2`) |
| --- | --- | --- | --- | --- |
| Binary (`strip`) | `283.2 KiB` | `50.7 KiB` | `72.9 KiB` | `361.5 KiB` |
| Binary (unstripped) | `285.9 KiB` | `53.4 KiB` | `78.6 KiB` | `442.8 KiB` |
| Cold start med (p95, `n=25`) | `40.09 ms` (`43.90 ms`) | `39.87 ms` (`43.95 ms`) | `39.26 ms` (`42.40 ms`) | `39.89 ms` (`41.39 ms`) |
| CPU submit `1K` med (p95) | `2.625 µs` (`6.416 µs`) | `2.542 µs` (`6.166 µs`) | `2.583 µs` (`5.917 µs`) | `2.459 µs` (`6.291 µs`) |
| CPU submit `1M` med (p95) | `4.500 µs` (`9.000 µs`) | `4.333 µs` (`8.125 µs`) | `4.500 µs` (`8.750 µs`) | `4.334 µs` (`8.042 µs`) |
| GPU `1K` / `1M` med | `1.666 / 178.583 µs` | `1.667 / 168.667 µs` | `1.667 / 173.833 µs` | `1.667 / 190.625 µs` |
| Peak RSS (`cold` / `bench`) | `20.83 / 21.39 MiB` | `20.64 / 21.20 MiB` | `20.64 / 21.36 MiB` | `20.59 / 21.23 MiB` |

After eliminating 72 redundant runtime calls per iteration (`0` stray retains/releases/autoreleasepools/`@available`/stack canaries) and switching to zero-copy `Buffer` / `GpuBuffer` I/O (`-12.00 MiB` / `-36%` RSS), Blood is only **`+83 ns`** vs raw Objective-C on `1K` (run 3 tied at `2.542 µs`), **tied Swift** on `1M` (`4.500 µs`), compiles **`1.28×` smaller stripped (`1.55×` unstripped)** than Rust LTO `objc2-metal`, and keeps **`0` `unsafe` blocks** in app code (vs `19` in Rust). Full methodology in [docs/benchmarks.md](docs/benchmarks.md).

## Using in another Blood project

Add `metal` (and `abi` when using `@derive(abi.Metal)`) with `allow_ffi: true`:

```blood
deps: [
    Dep { name: "abi", source: .Blood }
    Dep {
        name: "metal"
        source: .Git { url: "https://github.com/poise52/bloody-metal.git", branch: "main", path: "metal" }
        allow_ffi: true
    }
]
```

For windowed apps add `metal_window` the same way (`path: "metal_window"`, `allow_ffi: true`).

## Hardware & SDK notes

- **ML pipelines:** On Apple M4 (macOS `27.2.1`), `MTLTensor` creation and `MTL4CommandBuffer.machineLearningCommandEncoder` succeed, but `newMachineLearningPipelineStateWithDescriptor:error:` throws `NSInvalidArgumentException` for standard MSL `_MTLLibrary` inputs (it expects a compiled ML network library). The shim guards this safely and returns `MetalErrorKind.ValidationFailed`.
- **Pipeline archive serialization:** Use `SERIALIZER_CAPTURE_BINARIES` (`2`) for binary archives and `SERIALIZER_CAPTURE_DESCRIPTORS` (`1`) for pipeline scripts; combining both flags fails on macOS `27.2.1` with `NO`/`err=nil`.
- **Cross-target SDKs:** Objective-C shims compile cleanly with 0 warnings for `macos`, `iphoneos`, `appletvos`, and `xros` (`27.3` SDKs). `iphonesimulator` omits `MTLGPUFamilyMetal4` / `MTL4*` declarations. `metal/package.blood` currently defines the verified `ffi.macos` link block only.

## Layout

| Path | Role |
| --- | --- |
| `metal/` | Headless Metal 4 library (core + v4 Obj-C ARC shims, `linear` wrappers, `Gpu` effect layer, 32 tests) |
| `metal_window/` | Optional macOS AppKit + `CAMetalDisplayLink` presentation and input layer |
| `examples/compute/` | `vec_add` over 1M floats using `MTL4ComputeCommandEncoder` |
| `examples/triangle/` | Offscreen Metal 4 triangle writing `triangle.png` via `pkg/image` |
| `examples/textured_cube/` | Offscreen 3D cube with depth buffer, indexed draw, texture, sampler, `abi.Metal` uniforms (`textured_cube.png`) |
| `examples/mesh_or_rt/` | Object + mesh shader (`MTL4MeshRenderPipeline`) procedural rosette with `MTL4CounterHeap` timing (`mesh_or_rt.png`) |
| `examples/sdf_cards/` | Live triple-buffered SDF cards with analytic Gaussian shadows |
| `examples/shader_playground/` | Interactive Metal 4 playground with mouse/scroll/keyboard controls and live FPS / CPU / GPU HUD |
| `.github/workflows/ci.yml` | GitHub Actions CI (`macos-26`, syntax checks, lint, tests, all 6 example builds) |
| `bench/` | Reproducible 4-language Metal 4 benchmark suite (`Blood`, `Obj-C`, `Swift`, `Rust objc2-metal`) |
| `docs/benchmarks.md` | Verified Apple M4 benchmarks, binary sizes, and SDK findings |
| `docs/media/` | Captured screenshots and GIF loops from the examples |

## License

MIT

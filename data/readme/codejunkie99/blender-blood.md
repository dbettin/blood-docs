# Blender-Blood

A lean, zero-`unsafe` 3D creation suite written in [Blood](https://github.com/anomalyco/blood) (`v0.0.22`) with real `.blend` (`2.83`–`5.0.3`) file compatibility, an Apple Silicon Metal GPU compute path tracer & volumetric solver, portable Vulkan SPIR-V compute backend, 2D Grease Pencil animation, real CPython 3 + NumPy `bpy` scripting, a Video Sequence Editor with native AVFoundation H.264 + AAC MP4 muxing, and a native Metal Studio UI.

## Usage Video

![Blender-Blood Usage Preview](demo/preview.gif)

- Full 1080p/30fps MP4 (`34.0 s`, `9.3 MB`): [demo/blender-blood-usage.mp4](demo/blender-blood-usage.mp4)
- Video review notes & storyboard: [video/REVIEW.md](video/REVIEW.md)

## Subsystems & Architecture

`30,093` lines total (`src/**/*.blood` + `native/*.{m,c,comp}`), compiling to a `4.4 MB` native macOS arm64 binary with `74/74` passing tests.

| Subsystem | Files | Capabilities |
|---|---|---|
| **Core Modeling & Sculpt** | `src/core/{bmesh,modifiers,sculpt,math_ext}.blood` | Arena-backed half-edge/radial `BMesh`, Euler ops, primitives (`prim_monkey`, `prim_grid`), UV unwrapping, 12 modifiers (`Subsurf`, `Bevel`, `Solidify`, `Mirror`, `Array`, `Displace`, `Boolean`, `Decimate`, `Screw`, `Wireframe`, `GeometryNodes`, `Armature`), 5 Sculpt brushes with X-mirror |
| **Nodes, Rigging & Physics** | `src/core/{shader_nodes,geonodes,armature,physics}.blood` | 22-node Shader graphs (`Noise`, `Voronoi`, `Checker`, `ColorRamp`, `Bump`, `PrincipledBSDF`, `GlassBSDF`, `Emission`), Geometry Nodes (point scatter & instancing), LBS Armature skinning, beveled Bezier curves, cubic F-Curves, rigid-body collisions, Verlet cloth, particle emitters |
| **2D Grease Pencil & 3D Fluid** | `src/core/{grease_pencil,fluid}.blood` | Layered 2D/3D Grease Pencil with onion-skinning & tubular mesh extrusion; 3D Eulerian incompressible Stable-Fluids smoke & fire solver with buoyancy, vorticity confinement & Jacobi projection |
| **CPython + NumPy `bpy` & VSE** | `src/core/{scripting,cpython_bpy,vse}.blood` | Dual-engine `bpy` scripting: real CPython 3 (`mesh.from_pydata`, `numpy.ndarray`, `numpy_wave` addon) via `std.sys.Process` + built-in pure-Blood `bpy` fallback; multi-channel VSE + 44.1 kHz 16-bit stereo WAV mixer + native `AVFoundation` H.264/AAC MP4 muxer (`native/avf_muxer.m`) |
| **Real `.blend` & Industry I/O** | `src/io/{blend,blend_write,gltf,obj,stl,mp4_muxer}.blood` | `.blend` `v0`/`v1` + Zstd/Gzip + `DNA1` SDNA decoder (`MVert`/`CustomData`/`AttributeStorage`, `bNodeTree`, packed images, curves, modifiers, lights, cameras, armatures, actions, Grease Pencil), `.blend` writer, glTF 2.0 / `.glb` (`KHR_lights_punctual`, hierarchies, textures), OBJ/MTL, STL, PLY, OpenUSD `.usda` |
| **Metal GPU & Vulkan SPIR-V** | `native/{cycles_metal.m,cycles_kernel.comp,cycles_vulkan.c}`, `src/render/*.blood` | Hardware Apple Silicon Metal GPU compute path tracer (volumetric smoke/fire raymarching + procedural shaders + `MTLRenderPipelineState` EEVEE-lite hardware 3D rasterizer), portable GLSL -> SPIR-V Vulkan compute backend (`cycles_kernel.spv`), 8-bin SAH BVH2 (`@budget(max_heap_allocs: 0)`), 5-pass À-Trous denoiser (albedo/normal AOVs), thin-lens DOF, Compositor (`Glare`, `AgX`/`ACES`/`Reinhard`) |
| **10-Workspace Metal Studio & CLI** | `src/studio/*.blood` | Native Metal/AppKit/CoreText UI (`Layout`, `Model`, `Sculpt`, `2D`, `Shade`, `Geo`, `Anim`, `Comp`, `Script`, `VSE`) with interactive orbit/pan/zoom/picking, Node/Graph/UV/VSE/Script editors, and headless CLI |

## Verified Real `.blend` Fixtures (`fixtures/`)

| File | Version & Compression | Parsed Content |
|---|---|---|
| `color_vortex.blend` | `v0` (`2.83`, Gzip) | `673` SDNA structs, `3` objects, `47` shader nodes |
| `curve_bevel_profile.blend` | `v0` (`2.91`, Gzip) | `686` SDNA structs, `7` objects, `3` beveled curves, `5` modifiers, `54` shader nodes |
| `compound_collision_chain.blend` | `v0` (`2.91`, Gzip) | `686` SDNA structs, `468` objects (`48,420` triangles), `4` actions |
| `cloth_brushes_demo.blend` | `v0` (`3.02`, Zstd) | `794` SDNA structs, `44` objects, `1` packed image, `16` curves, `20` modifiers |
| `custom_lighting_nodes-demo.blend` | `v1` (`5.0.3`, Zstd) | `999` SDNA structs, `AttributeStorage` meshes, `69` shader nodes, `5` lights |

*(Also tested externally on official `greasepencil-bike.blend` `2.82`: `145` objects, `9,077` Grease Pencil strokes, `663,063` points.)*

## Apple Silicon Metal GPU vs CPU Benchmark

Measured with `./blender-blood bench --tris 5000 --samples 8 --width 256 --height 256 --device auto` (`5,120` triangles, BVH build `2.75 ms`):

| Backend | Trace / Frame Time | Throughput |
|---|---|---|
| **Apple M5 Metal GPU (Cycles Compute)** | `5.57 ms` | **`94.08 MRays/sec`** |
| **Multi-threaded CPU (Cycles-Lite)** | `64.27 ms` | `8.16 MRays/sec` |
| **Apple M5 Metal Hardware 3D Rasterizer** | `2.94 ms` | `256x256` EEVEE-Lite pass |
| **Apple M5 Metal GPU Volumetric Smoke** | `7.73 ms` | `FluidDomain` raymarch |

## Build & Quick Start

Requires [Blood](https://github.com/anomalyco/blood) (`v0.0.22+`) on macOS arm64 (Apple Silicon):

```sh
blood check
blood test
blood build blender_blood.main -o ./blender-blood
```

Run the interactive Metal Studio or headless CLI:

```sh
# Interactive Studio workspaces
./blender-blood gui --open showcase
./blender-blood gui --open fixtures/compound_collision_chain.blend

# Metal GPU Cycles-lite render with procedural shaders, À-Trous denoiser & AgX
./blender-blood render showcase -o out.png --width 640 --height 480 --samples 32 --denoise --bloom 0.2 --tonemap agx --device metal

# Volumetric smoke/fire rendered on Metal GPU directly to H.264 MP4 (no ffmpeg required)
./blender-blood animate smoke -o smoke.mp4 --start 1 --end 12 --width 320 --height 240 --samples 8 --denoise --device metal

# Real CPython 3 + NumPy bpy script execution & Metal render
./blender-blood script numpy_wave --python-engine cpython --render numpy_wave.png --samples 16 --device metal

# VSE multi-track render directly to H.264 + AAC MP4 via AVFoundation
./blender-blood vse render -o vse_demo.mp4 --width 640 --height 360

# Inspect & convert real .blend files
./blender-blood inspect fixtures/custom_lighting_nodes-demo.blend
./blender-blood convert showcase -o showcase.blend

# Metal GPU vs CPU + Hardware Rasterizer + Vulkan probe benchmark
./blender-blood bench --tris 5000 --samples 8 --width 256 --height 256 --device auto
```

## Notes on Platform Support

- Hardware GPU path tracing & native MP4 muxing run out of the box on macOS Apple Silicon (`Metal` + `AVFoundation`).
- Portable Vulkan SPIR-V compute (`native/cycles_kernel.spv` + `native/cycles_vulkan.c`) loads `libvulkan` dynamically at runtime when a Vulkan ICD is present.

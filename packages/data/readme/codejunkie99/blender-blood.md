# Blender-Blood

A lean, zero-`unsafe` 3D creation suite written in [Blood](https://github.com/anomalyco/blood) (`v0.0.22`) with real `.blend` (`2.83`–`5.0.3`) file compatibility, an Apple Silicon Metal GPU compute path tracer, GPU À-Trous denoiser, hardware Metal EEVEE-lite rasterizer, volumetric smoke/fire solver, portable Vulkan SPIR-V compute backend, 2D Grease Pencil animation, real CPython 3 + NumPy `bpy` scripting, a Video Sequence Editor with native AVFoundation H.264 + AAC MP4 muxing, and a native Metal Studio UI.

## Usage Video

![Blender-Blood Usage Preview](demo/preview.gif)

- Full 1080p/30fps MP4 (`34.0 s`, `9.3 MB`): [demo/blender-blood-usage.mp4](demo/blender-blood-usage.mp4)
- Video review notes & storyboard: [video/REVIEW.md](video/REVIEW.md)

## Subsystems & Architecture

`35,750` lines total (`src/**/*.blood` + `native/*.{m,c,comp}`), compiling to a `4.6 MB` native macOS arm64 binary with `88/88` passing tests.

| Subsystem | Files | Capabilities |
|---|---|---|
| **Core Modeling, Text3D & Sculpt** | `src/core/{bmesh,modifiers,sculpt,text3d,math_ext}.blood` | Arena-backed half-edge/radial `BMesh`, Euler ops, Proportional Editing, Bisect Plane, Bridge Edge Loops, primitives (`prim_monkey`, `prim_grid`), 3D extruded `Text3dDef`, UV unwrapping, 16 modifiers (`Subsurf`, `Bevel`, `Solidify`, `Mirror`, `Array`, `Displace`, `Boolean`, `Decimate`, `Screw`, `Wireframe`, `SimpleDeform`, `Wave`, `Shrinkwrap`, `Remesh`, `GeometryNodes`, `Armature`), 5 Sculpt brushes + Weight Paint + UV Texture Paint |
| **Nodes, IK, Shape Keys & Physics** | `src/core/{shader_nodes,geonodes,armature,constraints_shapekeys,physics}.blood` | 22-node Shader graphs, Geometry Nodes, LBS Armatures + FABRIK Inverse Kinematics (`solve_ik_chain`), Shape Keys (`ShapeKey`), Object Constraints (`TrackTo`, `CopyLocation`, `CopyRotation`, `FollowPath`), beveled Bezier curves, cubic F-Curves, rigid-body collisions, Verlet cloth, particle emitters |
| **2D Grease Pencil & 3D Fluid** | `src/core/{grease_pencil,fluid}.blood` | Layered 2D/3D Grease Pencil with onion-skinning & tubular mesh extrusion; 3D Eulerian incompressible Stable-Fluids smoke & fire solver with buoyancy, vorticity confinement & Jacobi projection |
| **CPython + NumPy `bpy` & VSE** | `src/core/{scripting,cpython_bpy,vse}.blood` | Dual-engine `bpy` scripting: real CPython 3 (`mesh.from_pydata`, `numpy.ndarray`, `numpy_wave` addon) via `std.sys.Process` + built-in pure-Blood `bpy` fallback; multi-channel VSE + 44.1 kHz 16-bit stereo WAV mixer + native `AVFoundation` H.264/AAC MP4 muxer (`native/avf_muxer.m`) |
| **Real `.blend`, FBX, HDRI & glTF** | `src/io/{blend,blend_write,gltf,fbx,hdr,obj,stl,mp4_muxer}.blood` | `.blend` `v0`/`v1` + Zstd/Gzip + `DNA1` SDNA decoder (Meshes across `MVert`/`CustomData`/`AttributeStorage`, `bNodeTree`, packed images, curves, modifiers, Shape Keys, Vertex Groups, Constraints, World Sky, Timeline, lights, cameras, armatures, actions, Grease Pencil), `.blend` writer, glTF 2.0 / `.glb` (`KHR_lights_punctual`, skeletal `skins`, `animations`, hierarchies, textures), Autodesk FBX 7.4 ASCII, Radiance `.hdr` RGBE IBL, OBJ/MTL, STL, PLY, OpenUSD `.usda` |
| **Metal GPU & Vulkan SPIR-V** | `native/{cycles_metal.m,cycles_kernel.comp,cycles_vulkan.c}`, `src/render/*.blood` | Apple Silicon Metal GPU compute path tracer (volumetric smoke/fire raymarching, equirectangular HDRI IBL, image textures, procedural shaders), Metal GPU 5-pass À-Trous denoiser, `MTLRenderPipelineState` hardware EEVEE-lite rasterizer with MatCap modes (`Studio`/`Clay`/`Chrome`/`Normal`), portable GLSL -> SPIR-V Vulkan compute (`cycles_kernel.spv`), 8-bin SAH BVH2 (`@budget(max_heap_allocs: 0)`), thin-lens DOF, Compositor (`Glare`, `AgX`/`ACES`/`Reinhard`) |
| **10-Workspace Metal Studio & CLI** | `src/studio/*.blood` | Native Metal/AppKit/CoreText UI (`Layout`, `Model`, `Sculpt`, `2D`, `Shade`, `Geo`, `Anim`, `Comp`, `Script`, `VSE`) with `Undo`/`Redo`, `F3` Command Search Palette, interactive orbit/pan/zoom/picking, `Obj`/`Edit`/`Sculpt`/`Pose`/`TexPaint`/`WgtPaint` modes, Node/Graph/UV/VSE/Script editors, and headless CLI |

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

Measured with `./blender-blood bench --tris 5000 --samples 8 --width 256 --height 256 --device auto` (`5,120` triangles, BVH build `5.38 ms`):

| Backend | Trace / Frame Time | Throughput / Notes |
|---|---|---|
| **Apple M5 Metal GPU (Cycles Compute)** | `6.83 ms` | **`76.74 MRays/sec`** (`~14.7x` vs CPU) |
| **Multi-threaded CPU (Cycles-Lite)** | `100.36 ms` | `5.22 MRays/sec` |
| **Apple M5 Metal GPU 5-Pass Denoiser** | `3.35 ms` | À-Trous edge-stopping AOV denoise |
| **Apple M5 Metal Hardware 3D Rasterizer** | `3.06 ms` | `256x256` EEVEE-Lite pass |
| **Apple M5 Metal GPU Volumetric Smoke** | `11.94 ms` | `FluidDomain` raymarch |

## Build & Quick Start

Requires [Blood](https://github.com/anomalyco/blood) (`v0.0.22+`) on macOS arm64 (Apple Silicon):

```sh
blood check
blood test
blood build blender_blood.main -o ./blender-blood
```

Run the interactive Metal Studio or headless CLI:

```sh
# Interactive Studio workspaces (including Parity Studio with IK, ShapeKeys, Text3D, Constraints)
./blender-blood gui --open parity
./blender-blood gui --open showcase
./blender-blood gui --open fixtures/compound_collision_chain.blend

# Metal GPU Cycles-lite render with HDRI IBL & Metal GPU À-Trous denoiser
./blender-blood render parity --hdri studio -o parity.png --width 512 --height 384 --samples 24 --denoise --device metal

# Volumetric smoke/fire rendered on Metal GPU directly to H.264 MP4 (no ffmpeg required)
./blender-blood animate smoke -o smoke.mp4 --start 1 --end 12 --width 320 --height 240 --samples 8 --denoise --device metal

# Real CPython 3 + NumPy bpy script execution & Metal render
./blender-blood script numpy_wave --python-engine cpython --render numpy_wave.png --samples 16 --device metal

# VSE multi-track render directly to H.264 + AAC MP4 via AVFoundation
./blender-blood vse render -o vse_demo.mp4 --width 640 --height 360

# Inspect & convert real .blend / .fbx / .glb files
./blender-blood inspect fixtures/custom_lighting_nodes-demo.blend
./blender-blood convert parity -o parity.fbx
./blender-blood convert parity -o parity.blend

# Metal GPU vs CPU + Denoiser + Rasterizer + Vulkan probe benchmark
./blender-blood bench --tris 5000 --samples 8 --width 256 --height 256 --device auto
```

## Notes on Platform Support

- Hardware GPU path tracing, GPU denoising, hardware EEVEE rasterization, and native MP4 muxing run out of the box on macOS Apple Silicon (`Metal` + `AVFoundation`).
- Portable Vulkan SPIR-V compute (`native/cycles_kernel.spv` + `native/cycles_vulkan.c`) loads `libvulkan` dynamically at runtime when a Vulkan ICD is present.

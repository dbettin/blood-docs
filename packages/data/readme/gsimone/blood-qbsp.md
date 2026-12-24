<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/blood-qbsp-dark.svg">
    <img src="docs/assets/blood-qbsp.svg" width="480" alt="Blood QBSP">
  </picture>

  **An incremental Quake map compiler written in [Blood](https://blood-lang.org).**

  [Quick start](#quick-start) · [Capabilities](#capabilities) · [Benchmarks](#benchmarks) · [Mapping guide](docs/GUIDE.md) · [Roadmap](TODO.md)
</div>

Save a `.map` in TrenchBroom. Blood QBSP builds the map, collision hulls, visibility and lighting in one process. Leave it running and it reuses work across saves. If a brush opens a leak, the last good BSP stays playable.

![Two rooms from the colored example, with warm orange and cool blue light spilling around pillars](docs/assets/colored.jpg)

*Two views of [colored.map](examples/colored.map). A grid preview of the compiled geometry and RGB lightmaps, with one diffuse bounce.*

## Quick start

Install [Blood 0.0.20](https://github.com/anomalyco/blood/releases/tag/v0.0.20) with its matching standard library. From the repository root:

```sh
mkdir -p out
blood load .
blood build --release --lto=full qb.main -o out/blood-qbsp
out/blood-qbsp --bounce examples/colored.map out/colored.bsp
```

That produces `colored.bsp` and `colored.lit`. Put both in your game's `maps/` directory and run `map colored` in a source port such as QuakeSpasm. The four example maps use generated grid textures. You can compile them without game data or a WAD.

### Try an edit

```sh
cp examples/relay.map out/relay.map
out/blood-qbsp --watch --prt out/relay.map out/relay.bsp
```

Remove the brush between `// panel` and `// end panel` in the copy, then save. The doorway opens. The `partial:` line counts the nodes, portals, visibility results and light samples that survived the edit. Reload the level in your engine to see the change. Stop the watcher with Ctrl-C.

## Capabilities

| Stage | What it does |
| --- | --- |
| Maps | Classic Quake and Valve 220 projections, sloped brushes, detail and group brushes, doors, platforms, triggers and other brush models. |
| Geometry | Outside flood and leak checks, convex face merging, T-junction repair, beveled collision hulls for players and large monsters. |
| Visibility | Connected areas for `--preview`, conservative visibility by default, parallel portal clipping with `--full-vis`. Export a PRT1 file with `--prt`. |
| Lighting | Shadowed point lights, spotlights, soft sunlight and skylight. `--extra` takes four direct samples per luxel. `--lit` writes RGB; `--bounce` adds one diffuse reflection. |
| Materials | Repeat `--wad` to embed textures from multiple WAD2 files. Supports animated textures, sky, liquids, invisible clip brushes and ambient sound levels. |
| Output | BSP29 by default. `--bsp2` uses wider indices and floating-point bounds. A grayscale lightmap remains in the BSP when using RGB. |

**Experimental, Quake I only.** Start with a copy of your map. Large open maps can take tens of seconds in full VIS. Light styles, rotating models and texture-dependent reflectance are still on the [roadmap](TODO.md). See the [command reference and limits](docs/GUIDE.md) before shipping a map.

## Benchmarks

### Full builds with colored lighting and one bounce

Both tools started with the same adapted LibreQuake map and WAD and wrote BSP2, portal and RGB files. Times include process startup, geometry, collision, full visibility, lighting and disk I/O.

| Map | Threads | Blood QBSP | ericw-tools | Speedup |
| --- | ---: | ---: | ---: | ---: |
| Javelin | 1 | **1.864 s** | 2.158 s | 1.16× |
| Javelin | 2 | **0.953 s** | 1.396 s | 1.47× |
| The Wicked Night | 1 | **2.621 s** | 3.449 s | 1.32× |
| The Wicked Night | 2 | **1.471 s** | 1.932 s | 1.31× |

Linux, shared AMD EPYC 9554P VM, one warm-up and three timed runs per setting. Blood finished first in all 12 timed pairs. Blood gathers light with 64 rays per luxel. ericw-tools 2.0.0-alpha11 builds bounce emitters and generated 14–15% more luxels here. These medians measure elapsed time; visual equivalence is unproven. [Commands, methods and raw timings →](docs/RESULTS.md)

### Scaling on the original Javelin

Full VIS, BSP2 and one RGB bounce on an Apple M4 Pro, using the **unmodified** map and its original materials.

| Threads | 1 | 2 | 4 | 8 | 12 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Median | 1,689 ms | 878 ms | 462 ms | 267 ms | **238 ms** |

**7.09×** from one to twelve threads. All 20 builds produced byte-identical BSP, PRT and LIT files. [Run the scaling benchmark →](docs/SCALING.md)

### Other workloads

- [Fast visibility, ten adapted maps](docs/LIBREQUAKE.md#speed-after-the-compatibility-changes) · Single-CPU clean builds with direct lighting. The sums of the ten map medians were **2.82 s** for Blood, **7.56 s** for TyrUtils and **37.03 s** for ericw-tools.
- [Editing with full VIS](docs/SCALING.md#watching-geometry-edits) · On adapted Javelin the watcher took **57.6 ms** per geometry save at the median. Torture Pit took **1.33 s**. These measurements exclude editor polling and engine reload.
- [Visibility quality](docs/FULL-VIS.md) · Portal clipping, sight-line tests and a frame-by-frame comparison in TyrQuake.

## Compatibility and tests

Eleven of twelve [LibreQuake deathmatch maps](docs/LIBREQUAKE.md) compiled unchanged. Hyperborea leaks in both Blood and ericw-tools. QuakeSpasm loaded the eleven originals and a separately repaired Hyperborea with BSP2 and RGB lighting. The original remains a negative test.

```sh
blood check src/
blood lint src/
blood test --release src/
```

The compiler uses only Blood's standard library. [Source](src/) · [Example maps](examples/) · [Synthetic fixtures](bench/) · [Scaling runner](scaling/) · [Development notes](docs/RESULTS.md#earlier-measurements)

The Blood drop and wordmark come from Anomaly's [Blood](https://github.com/anomalyco/blood) press kit. [Artwork license](docs/assets/LICENSE).

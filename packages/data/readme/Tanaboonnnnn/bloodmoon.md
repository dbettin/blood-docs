<h1 align="center">Bloodmoon</h1>

<p align="center"><strong>A physically-based path tracer written entirely in Blood.</strong></p>

<p align="center">
  <a href="https://blood-lang.org"><img src="https://img.shields.io/badge/language-Blood%200.0.22-b91c1c?style=for-the-badge" alt="Language: Blood 0.0.22"></a>
  <a href="#testing--verification"><img src="https://img.shields.io/badge/tests-91%20passing-16a34a?style=for-the-badge" alt="Tests: 91 passing"></a>
  <a href="#what-is-blood"><img src="https://img.shields.io/badge/pure-Blood-991b1b?style=for-the-badge" alt="Pure Blood"></a>
  <a href="#architecture"><img src="https://img.shields.io/badge/renderer-path%20tracing-7f1d1d?style=for-the-badge" alt="Renderer: path tracing"></a>
  <a href="#quick-start"><img src="https://img.shields.io/badge/platform-native%20%2B%20wasm-1d4ed8?style=for-the-badge" alt="Platform: native + wasm"></a>
</p>

<p align="center">
  <a href="renders/democracy-monument.png"><img src="renders/democracy-monument.png" alt="The Democracy Monument at dusk, rendered by Bloodmoon" width="100%"></a>
</p>

<p align="center"><em>The Democracy Monument, Bangkok — modelled procedurally in <code>monument.blood</code> and rendered at 960×540, 64 samples per pixel.</em></p>

Bloodmoon is a physically-based Monte Carlo path tracer that renders 3D scenes to PNG images. Scenes come either from JSON files or from built-in procedural definitions — including the Democracy Monument, modelled from scratch in code. Every line in this repository is Blood: there is no C, Rust, JavaScript or Python anywhere in the source tree. It traces paths through a BVH with lambertian, metal, dielectric and emissive materials, renders 16×16 tiles in parallel across a task pool, tonemaps with ACES, and encodes PNGs through the first-party `image` package.

## Table of contents

- [Gallery](#gallery)
- [The Democracy Monument](#the-democracy-monument)
- [What is Blood?](#what-is-blood)
- [Architecture](#architecture)
- [Quick start](#quick-start)
- [Scene JSON schema](#scene-json-schema)
- [Results](#results)
- [Testing & verification](#testing--verification)
- [Project layout](#project-layout)
- [Pre-alpha caveats](#pre-alpha-caveats)
- [Credits](#credits)

## Gallery

Every image below was rendered by Bloodmoon on this device and lives in [`renders/`](renders/). Open [`gallery.html`](gallery.html) for the self-contained gallery — a dark single-page view with every render embedded as a base64 data URI, so it works offline from a single file.

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <a href="renders/democracy-monument.png"><img src="renders/democracy-monument.png" alt="Democracy Monument at dusk" width="100%"></a><br>
      <sub><b>Democracy Monument</b> · built-in <code>democracy-monument</code> · 960×540 · 64 spp</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <a href="renders/democracy-monument-closeup.png"><img src="renders/democracy-monument-closeup.png" alt="Democracy Monument close-up" width="100%"></a><br>
      <sub><b>Democracy Monument (close-up)</b> · built-in <code>democracy-monument</code> · 960×540 · 64 spp</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <a href="renders/bloodmoon-hero.png"><img src="renders/bloodmoon-hero.png" alt="Bloodmoon hero render" width="100%"></a><br>
      <sub><b>Bloodmoon (hero)</b> · built-in <code>bloodmoon</code> · 960×540 · 64 spp</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <a href="renders/cornell.png"><img src="renders/cornell.png" alt="Cornell box" width="100%"></a><br>
      <sub><b>Cornell Box</b> · built-in <code>cornell</code> · 640×360 · 32 spp</sub>
    </td>
  </tr>
</table>

<table>
  <tr>
    <td width="33%" align="center" valign="top">
      <a href="renders/spheres.png"><img src="renders/spheres.png" alt="Sphere field" width="100%"></a><br>
      <sub><b>Sphere Field</b> · built-in <code>spheres</code></sub>
    </td>
    <td width="33%" align="center" valign="top">
      <a href="renders/bloodmoon.png"><img src="renders/bloodmoon.png" alt="Bloodmoon" width="100%"></a><br>
      <sub><b>Bloodmoon</b> · built-in <code>bloodmoon</code></sub>
    </td>
    <td width="33%" align="center" valign="top">
      <a href="renders/glass.png"><img src="renders/glass.png" alt="Glass and metal" width="100%"></a><br>
      <sub><b>Glass and Metal</b> · built-in <code>glass</code></sub>
    </td>
  </tr>
  <tr>
    <td width="33%" align="center" valign="top">
      <a href="renders/rings.png"><img src="renders/rings.png" alt="Ring of spheres" width="100%"></a><br>
      <sub><b>Ring of Spheres</b> · <code>scenes/rings.json</code></sub>
    </td>
    <td width="33%" align="center" valign="top">
      <a href="renders/triangles.png"><img src="renders/triangles.png" alt="Tetrahedron and pyramid" width="100%"></a><br>
      <sub><b>Tetrahedron and Pyramid</b> · <code>scenes/triangles.json</code></sub>
    </td>
    <td width="33%" align="center" valign="top">
      <a href="renders/cornell-json.png"><img src="renders/cornell-json.png" alt="Cornell box from JSON" width="100%"></a><br>
      <sub><b>Cornell Box</b> · <code>scenes/cornell.json</code></sub>
    </td>
  </tr>
  <tr>
    <td width="33%" align="center" valign="top">
      <a href="renders/spheres-json.png"><img src="renders/spheres-json.png" alt="Sphere field from JSON" width="100%"></a><br>
      <sub><b>Sphere Field</b> · <code>scenes/spheres.json</code></sub>
    </td>
    <td width="33%" align="center" valign="top">
      <a href="renders/bloodmoon-json.png"><img src="renders/bloodmoon-json.png" alt="Bloodmoon from JSON" width="100%"></a><br>
      <sub><b>Bloodmoon</b> · <code>scenes/bloodmoon.json</code></sub>
    </td>
    <td width="33%" align="center" valign="top">
      <a href="renders/glass-json.png"><img src="renders/glass-json.png" alt="Glass and metal from JSON" width="100%"></a><br>
      <sub><b>Glass and Metal</b> · <code>scenes/glass.json</code></sub>
    </td>
  </tr>
</table>

- **Democracy Monument** — the newest showpiece: four golden wings, the red-gated turret, the 75-cannon fence and the roundabout under a 112-band dusk sky.
- **Democracy Monument (close-up)** — from the roundabout edge: bas-relief pedestals, floodlights and the constitution book on its golden tray.
- **Bloodmoon (hero)** — the title scene at double resolution and sample count: a red moon over dark reflective water.
- **Cornell Box** — red and green side walls, a ceiling light, a glass sphere and a metal sphere.
- **Sphere Field** — metal, glass and lambertian spheres on a matte ground under a soft blue sky.
- **Bloodmoon** — a large emissive red moon low over dark glossy water, with small spheres in the foreground.
- **Glass and Metal** — glass and metal spheres in front of a bright warm emissive backdrop.
- **Ring of Spheres** — eight spheres in a ring around a central glass sphere, alternating metal and lambertian.
- **Tetrahedron and Pyramid** — a red tetrahedron and a gold square pyramid built from 10 triangles, with glass and blue spheres.
- **JSON variants** — the Cornell, Sphere Field, Bloodmoon and Glass scenes loaded from `scenes/*.json` instead of built-in code.

## The Democracy Monument

The Democracy Monument (อนุสาวรีย์ประชาธิปไตย) stands in the middle of the roundabout on Ratchadamnoen Klang Avenue in Bangkok. Designed by Mew Aphaiwong and sculpted by Corrado Feroci (Silpa Bhirasri), it opened in 1939 to commemorate the 1932 Siamese Revolution that turned Thailand from an absolute into a constitutional monarchy. Bloodmoon builds it procedurally in [`monument.blood`](monument.blood) as the built-in scene `democracy-monument` and renders it at dusk.

### Symbolism

| Element | Meaning |
|---|---|
| Four wings, 24 m tall above the platform | 24 June 1932, the day of the revolution; the four wings stand for the army, navy, air force and police that guarded the new constitution |
| Base radius 24 m | The same date, 24 June |
| 75 small cannons around the outer ring | The year 2475 BE (Buddhist Era), i.e. 1932 AD |
| Central turret, 3 m high | The third month (June) of the traditional Thai calendar, and the three branches of government |
| Six gates around the turret | The six principles of the People's Party: independence, internal peace, equality, freedom, economy and education |
| Constitution manuscript box on the two-tier golden tray (พานแว่นฟ้า) | The 1932 constitution, guarded by the wings |
| Bas-relief panels at the base of the wings | Scenes of the People's Party's work and the lives of ordinary Thai people |

### What the procedural model includes

- **Four lofted golden blades** at 45°, 135°, 225° and 315°, rising from y = 6.15 to y = 25.5 (24 m above the platform) and leaning inward by 2.5 m. Half-width `21° · (1 − t^1.7)` gives a 42° base arc that stays broad through the lower half and tapers to a narrow tip; radial thickness goes from 1.4 m to 0.6 m, with a raised darker strip along the inner edge and four horizontal ribs across the outer face.
- **White pedestals with bas-reliefs** — 8.4 m wide × 3.6 m deep, with a gold base band, white trim, a gold cornice (9.1 m wide), six raised figure blocks on each outer and inner bas-relief panel, and four small warm floodlight boxes on each cornice.
- **Central turret** — plinth, body, gold trim bands, **six red gates** at 60° intervals (one facing the avenue) with gold frames and lintels, a fluted 16-ring × 48-side dome, the **golden two-tier tray** (พานแว่นฟ้า), the upright **golden constitution book** (1.8 × 0.55 × 2.1 m) with a raised border and emblem, and a cone finial to y = 13.15.
- **75 cannons + chain** — 75 dark six-sided posts at radius 24.3 on the outer step, linked by a thin dark chain ring at y = 2.25.
- **Stepped platform** — four stepped cylinders (radii 27.0, 26.2, 25.4, 24.6, each 0.35 m high) and a top disc of radius 24.0 at y = 1.5.
- **Roundabout and avenue** — 800 × 800 m glossy dark asphalt, dashed lane circles at radii 32 and 40, a solid ring at radius 28, Ratchadamnoen Klang avenue sidewalks and dashed lane lines along x, and Dinso road sidewalks along z.
- **Trees, lamps, buildings** — 24 trees (trunk + two foliage spheres), 24 street lamps with warm emissive globes, and 12 background buildings with grids of dark and warm-lit windows.
- **Dusk sky dome, sun and floodlights** — a radius-300 dome split into a 112-band visible dusk gradient (warm orange horizon → mauve → deep blue zenith) and a dimmer warm back half behind the camera; a low warm sun behind-left for rim light; eight warm floodlight spheres between the pedestals and the turret.

### Rendering it

```sh
source /home/tian-proxy/bloodmoon/env.sh
cd /home/tian-proxy/bloodmoon
blood run bloodmoon.main -- render democracy-monument renders/democracy-monument.png --width 960 --height 540 --samples 64
```

The close-up uses the same scene with the camera moved to eye `(6, 6, 40)`, target `(0, 12, 0)`, vertical FOV 50°. See [`docs/democracy-monument.md`](docs/democracy-monument.md) for the full model notes, simplifications and deviations.

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <a href="renders/democracy-monument.png"><img src="renders/democracy-monument.png" alt="Democracy Monument at dusk" width="100%"></a><br>
      <sub><b>Main view</b> — eye (8, 5, 61), target (0, 12, 0), vfov 38° · 960×540 · 64 spp</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <a href="renders/democracy-monument-closeup.png"><img src="renders/democracy-monument-closeup.png" alt="Democracy Monument close-up" width="100%"></a><br>
      <sub><b>Close-up</b> — eye (6, 6, 40), target (0, 12, 0), vfov 50° · 960×540 · 64 spp</sub>
    </td>
  </tr>
</table>

## What is Blood?

[Blood](https://blood-lang.org) is a statically typed, compiled systems language with explicit ownership and typed effects. Values are uniquely owned by default, borrows are read-only unless marked `mut`, and moves are written `move` at the call site. Side effects and failures are part of every function signature — `needs { std.sys.Fs } fails { std.sys.IoError }` — so capabilities such as filesystem, stdio and tasks must be declared and provided explicitly. It is at version 0.0.22 (early pre-alpha), with a small standard library, a built-in test runner (`blood test`), a linter (`blood lint`), a property-testing and model-checking package (`pkg/verify`), and native plus WebAssembly targets.

Everything in this repository is written in it: the vector math, the BVH, the materials, the path tracer, the procedural monument, the CLI, the PNG encoder wrapper and even the gallery generator. [`docs/blood-field-guide.md`](docs/blood-field-guide.md) is a practical guide to Blood 0.0.22 written while building this project — syntax, ownership, effects and failures, testing, concurrency, packages, tooling and the gotchas we actually hit.

## Architecture

| Module | Namespace | Role |
|---|---|---|
| [`math.blood`](math.blood) | `bloodmoon.math` | `Vec3`, `Ray`, SplitMix64 `Rng`, `Onb`, cosine-weighted hemisphere sampling, Schlick Fresnel |
| [`geom.blood`](geom.blood) | `bloodmoon.geom` | `Aabb`, `Shape` (sphere, quad, triangle), `Primitive`, flat-array `Bvh` with median split on the longest centroid axis |
| [`material.blood`](material.blood) | `bloodmoon.material` | `Lambertian`, `Metal`, `Dielectric` (Snell + Schlick) and `Emissive` scattering and emission |
| [`scene.blood`](scene.blood) | `bloodmoon.scene` | `SceneFile` JSON schema, look-at `Camera`, `Scene` construction, built-in scene registry |
| [`monument.blood`](monument.blood) | `bloodmoon.monument` | Procedural Democracy Monument: `scene()` builds the full dusk scene as a `SceneFile` → `Scene` |
| [`integrator.blood`](integrator.blood) | `bloodmoon.integrator` | Iterative path tracer (`radiance`) with Russian roulette, and tiled parallel `render` over 16×16 tiles |
| [`image_out.blood`](image_out.blood) | `bloodmoon.image_out` | `Framebuffer`, ACES filmic tonemap, sRGB transfer, PNG encoding via the `image` package |
| [`main.blood`](main.blood) | `bloodmoon` | CLI entry: `list`, `info`, `render` with flag parsing |
| [`gallery.blood`](gallery.blood) | `bloodmoon.gallery` | Reads the PNGs in `renders/`, base64-encodes them and writes `gallery.html` |

```mermaid
flowchart LR
    J["scenes/*.json"] -->|"std.json.decode SceneFile"| S["Scene<br/>scene.blood"]
    B["built-in scenes<br/>cornell, spheres, bloodmoon, glass"] --> S
    M["monument.blood<br/>procedural SceneFile"] -->|"Scene.builtin"| S
    S -->|"Bvh.build"| V["Bvh<br/>geom.blood"]
    S -->|"materials"| MT["Material<br/>material.blood"]
    V --> I["integrator.radiance / render<br/>integrator.blood"]
    MT --> I
    I -->|"Framebuffer"| F["Framebuffer<br/>image_out.blood"]
    F -->|"ACES tonemap + sRGB + PNG"| P["renders/*.png"]
    P -->|"gallery.blood"| G["gallery.html"]
```

## Quick start

Every shell needs the toolchain environment first — it puts `blood` 0.0.22, clang-19 and wasm-ld on `PATH` and sets `BLOOD_CC`:

```sh
source /home/tian-proxy/bloodmoon/env.sh
cd /home/tian-proxy/bloodmoon
```

Run the test suite (91 tests):

```sh
blood test
blood test --release
```

Inspect and render scenes with the CLI:

```sh
blood run bloodmoon.main -- list
blood run bloodmoon.main -- info democracy-monument
blood run bloodmoon.main -- render cornell renders/cornell.png
blood run bloodmoon.main -- render democracy-monument renders/democracy-monument.png \
    --width 960 --height 540 --samples 64
blood run bloodmoon.main -- render scenes/rings.json renders/rings.png \
    --width 640 --height 360 --samples 32 --depth 8 --seed 1 --exposure 1.0
```

`render` accepts a built-in scene name or a path to a JSON scene file. Flags `--width`, `--height`, `--samples`, `--depth`, `--seed` and `--exposure` override the scene's own values. On success it prints one line:

```
rendered cornell 640x360 32spp -> renders/cornell.png (22440 ms)
```

Built-in scenes (`blood run bloodmoon.main -- list`):

| Name | What it is |
|---|---|
| `cornell` | Classic Cornell box with a ceiling light, a glass sphere and a metal sphere |
| `spheres` | Fifteen metal, glass and lambertian spheres under a soft blue sky |
| `bloodmoon` | A large emissive red moon over dark glossy water |
| `glass` | Glass and metal spheres in front of a warm emissive backdrop |
| `democracy-monument` | The procedural Democracy Monument at dusk (960×540, 64 spp) |

Regenerate the gallery after rendering:

```sh
blood run bloodmoon.gallery.main
```

Check and lint the whole worktree:

```sh
blood check
blood lint
```

## Scene JSON schema

A scene file is a single JSON object decoded into `SceneFile` (`scene.blood`). Every field has a default, so a minimal file only needs `materials` and at least one primitive:

```json
{
  "name": "one-sphere",
  "width": 320, "height": 180, "samples": 16,
  "camera": { "eye": { "x": 0, "y": 0, "z": 3 }, "target": { "x": 0, "y": 0, "z": 0 }, "vfov_deg": 40 },
  "materials": [{ "kind": "lambertian", "albedo": { "r": 0.8, "g": 0.2, "b": 0.2 } }],
  "spheres": [{ "center": { "x": 0, "y": 0, "z": 0 }, "radius": 1.0, "material": 0 }]
}
```

| Field | Type | Default | Meaning |
|---|---|---|---|
| `name` | string | `"untitled"` | Scene name printed by the CLI |
| `camera.eye` | `{x, y, z}` | `(0, 0, 3)` | Camera position |
| `camera.target` | `{x, y, z}` | `(0, 0, 0)` | Look-at point |
| `camera.up` | `{x, y, z}` | `(0, 1, 0)` | Up vector |
| `camera.vfov_deg` | number | `40.0` | Vertical field of view in degrees |
| `width`, `height` | integer | `480`, `270` | Image size in pixels |
| `samples` | integer | `16` | Paths per pixel |
| `max_depth` | integer | `8` | Maximum bounces |
| `seed` | integer | `1` | RNG seed (renders are deterministic) |
| `exposure` | number | `1.0` | Linear multiplier before tonemapping |
| `background` | `{r, g, b}` | `(0.01, 0.01, 0.02)` | Radiance on a ray miss |
| `materials[]` | array | `[]` | Material palette, referenced by index |
| `spheres[]` | array | `[]` | `{ center: {x,y,z}, radius, material }` |
| `quads[]` | array | `[]` | `{ q, u, v, material }` — parallelogram `q + a*u + b*v`, `a, b` in `[0, 1]` |
| `triangles[]` | array | `[]` | `{ a, b, c, material }` |

Each material entry has `kind` plus the fields it uses:

| `kind` | Fields | Behaviour |
|---|---|---|
| `"lambertian"` | `albedo {r,g,b}` (default `0.8, 0.8, 0.8`) | Cosine-weighted diffuse bounce |
| `"metal"` | `albedo {r,g,b}`, `fuzz` (default `0.0`) | Mirror reflection with fuzz; rays below the surface are absorbed |
| `"dielectric"` | `ior` (default `1.5`) | Snell refraction with Schlick reflectance; entering vs exiting from the hit face |
| `"emissive"` | `emission {r,g,b}`, `strength` (default `0.0`) | Emits `emission * strength`; absorbs rays that hit it |

Coordinates are right-handed: +x right, +y up, +z toward the camera. Six example scenes live in [`scenes/`](scenes/):

| File | Scene |
|---|---|
| [`scenes/cornell.json`](scenes/cornell.json) | Classic Cornell box: red and green walls, ceiling light, glass and metal spheres |
| [`scenes/spheres.json`](scenes/spheres.json) | Fifteen spheres on a large matte ground quad under a pale blue sky |
| [`scenes/bloodmoon.json`](scenes/bloodmoon.json) | Red moon over dark glossy water with four foreground spheres |
| [`scenes/glass.json`](scenes/glass.json) | Glass and metal spheres in front of a warm emissive backdrop wall |
| [`scenes/rings.json`](scenes/rings.json) | Eight spheres in a ring around a central glass sphere |
| [`scenes/triangles.json`](scenes/triangles.json) | Red tetrahedron and gold square pyramid from 10 triangles, plus glass and blue spheres |

See [`scenes/README.md`](scenes/README.md) for a description of each.

## Results

All final renders are 640×360 at 32 samples per pixel (the hero and monument renders are 960×540 at 64 spp), max depth 8, seed 1, exposure 1.0, rendered on this device (Linux x86_64, 2 cores) with `blood run bloodmoon.main -- render ...`. Times are the wall-clock milliseconds printed by the CLI.

| Render | Scene source | Size | SPP | Time |
|---|---|---|---|---|
| [`renders/democracy-monument.png`](renders/democracy-monument.png) | built-in `democracy-monument` | 960×540 | 64 | 891070 ms |
| [`renders/democracy-monument-closeup.png`](renders/democracy-monument-closeup.png) | built-in `democracy-monument` (close-up camera) | 960×540 | 64 | 911381 ms |
| [`renders/bloodmoon-hero.png`](renders/bloodmoon-hero.png) | built-in `bloodmoon` | 960×540 | 64 | 40137 ms |
| [`renders/cornell.png`](renders/cornell.png) | built-in `cornell` | 640×360 | 32 | 22440 ms |
| [`renders/spheres.png`](renders/spheres.png) | built-in `spheres` | 640×360 | 32 | 15938 ms |
| [`renders/bloodmoon.png`](renders/bloodmoon.png) | built-in `bloodmoon` | 640×360 | 32 | 9068 ms |
| [`renders/glass.png`](renders/glass.png) | built-in `glass` | 640×360 | 32 | 10000 ms |
| [`renders/cornell-json.png`](renders/cornell-json.png) | `scenes/cornell.json` | 640×360 | 32 | 13951 ms |
| [`renders/spheres-json.png`](renders/spheres-json.png) | `scenes/spheres.json` | 640×360 | 32 | 13510 ms |
| [`renders/bloodmoon-json.png`](renders/bloodmoon-json.png) | `scenes/bloodmoon.json` | 640×360 | 32 | 7925 ms |
| [`renders/glass-json.png`](renders/glass-json.png) | `scenes/glass.json` | 640×360 | 32 | 13732 ms |
| [`renders/rings.png`](renders/rings.png) | `scenes/rings.json` | 640×360 | 32 | 11672 ms |
| [`renders/triangles.png`](renders/triangles.png) | `scenes/triangles.json` | 640×360 | 32 | 11323 ms |

- **Tests:** 91 passing across 9 test files (`math` 10, `geom` 12, `material` 13, `scene` 12, `monument` 6, `integrator` 10, `image_out` 6, `main` 11, `verify` 11 property/model-check tests).
- **Code size:** 5,706 lines of Blood in total — 3,006 lines in the 9 source modules (plus the 7-line `package.blood`), 2,693 lines of tests.
- **Democracy Monument:** 14,398 primitives (≈14,317 triangles, 1 quad, 81 spheres), 144 materials, 8,191 BVH nodes — built procedurally at startup in `monument.blood`.
- **Scene fix:** `scenes/bloodmoon.json` originally used an emissive moon of strength 8.0 with emission `(1.0, 0.07, 0.025)`. At that intensity the ACES tonemap clipped the moon to pale cream instead of red, so the moon was changed to emission `(1.0, 0.03, 0.015)` at strength 3.0 (the built-in scene uses 2.5) and re-rendered. No other scene needed changes.

## Testing & verification

| Layer | Where | What it checks |
|---|---|---|
| Unit tests | `*_tests.blood` (80 tests) | Math, geometry and BVH, materials, scene loading and built-ins, the integrator, PNG output, CLI argument parsing, and the monument's geometry, materials and ray-cast extents |
| Property tests | `verify_tests.blood` (`pkg/verify`) | BVH vs brute force on a known hit/miss and on random primitives and rays; `Vec3` dot symmetry, cross perpendicularity, norm unit length, reflect length preservation; camera centre ray; lambertian hemisphere scatter with albedo attenuation; scene JSON round-trip |
| Model check | `verify_tests.blood` (`pkg/verify` `Model`) | Tile queue: every 16×16 tile is claimed and completed exactly once, and a tile completed twice is caught |
| Static checks | `blood check`, `blood lint` | Type, ownership and effect checking plus lints; `blood-lint.json` allows `unwired_export` for tested public API helpers that production code does not call yet |

```sh
blood test            # 91 tests
blood test --release  # same, optimized
blood check           # ok: check
blood lint            # exit 0, 0 warnings
```

## Project layout

```
bloodmoon/
├── README.md
├── env.sh                  # toolchain environment (blood 0.0.22, clang-19, wasm-ld)
├── package.blood           # manifest: entry bloodmoon.main, deps image + verify
├── package.lock
├── blood-lint.json         # allows unwired_export for tested public API helpers
├── math.blood              # Vec3, Ray, Rng, Onb, sampling, Schlick
├── geom.blood              # Aabb, Shape, Primitive, Bvh
├── material.blood          # Lambertian, Metal, Dielectric, Emissive
├── scene.blood             # SceneFile JSON schema, Camera, Scene, built-ins
├── monument.blood          # procedural Democracy Monument
├── integrator.blood        # path tracer + tiled parallel render
├── image_out.blood         # Framebuffer, ACES, sRGB, PNG
├── main.blood              # CLI: list / info / render
├── gallery.blood           # renders/ -> gallery.html
├── *_tests.blood           # 9 test files, 91 tests (incl. verify_tests.blood)
├── docs/
│   ├── blood-field-guide.md
│   └── democracy-monument.md
├── scenes/
│   ├── README.md
│   └── *.json              # 6 JSON scenes
├── renders/                # 13 final PNGs
└── gallery.html            # self-contained gallery (all images inline)
```

## Pre-alpha caveats

- Blood 0.0.22 is pre-alpha: syntax and standard-library APIs change without backwards compatibility, and the compiler is the only implementation.
- Native builds need Clang 16+; on this device `env.sh` points `BLOOD_CC` at a rootless clang-19 and sets `LD_LIBRARY_PATH`.
- No operator overloading: vector math is written as explicit methods (`Vec3.add`, `Vec3.dot`, ...), and strings concatenate with interpolation (`"$a$b"`), not `+`.
- `let` bindings are mutable; `let mut` is rejected.
- The renderer has no next-event estimation or light sampling: emissive geometry is found by chance, so small or dim lights are noisy at 32 spp. There are no textures, no denoiser, no depth of field and no motion blur.
- The Democracy Monument's 14,398 primitives make it the heaviest scene: each 960×540, 64 spp render takes about 15 minutes on this device's 2 cores.
- `blood-lint.json` allows `unwired_export` because the public API includes tested helpers that production code does not call yet (`Aabb.surface_area`, `Bvh.bounds`, `Bvh.intersect_any`, `Shape.area`, `Framebuffer.add`, `Material.is_specular`, `Rng.below`, `Vec3.at`, `lerp`). Without the allow file `blood lint` reports those nine warnings plus advice-level notes.
- Crypto and TLS in the standard library are unaudited and not used here.

## Credits

Built with Blood 0.0.22 and clang-19. The renderer, tests, scenes, gallery and the procedural Democracy Monument model are all Blood source in this repository.

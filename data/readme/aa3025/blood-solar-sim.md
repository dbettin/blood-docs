# Solar System 3D (Blood)

An interactive 3D Solar System simulation written in [Blood](https://github.com/anomalyco/blood) using Blood's native GPU UI toolkit (`ui` and `ui.app`).

## Downloads

Prebuilt binaries are published on the [Releases page](https://github.com/aa3025/blood-solar-sim/releases/latest):

| Platform | Download | Notes |
| --- | --- | --- |
| **macOS (Apple Silicon, 15+)** | [`solar_system-macos-arm64.tar.gz`](https://github.com/aa3025/blood-solar-sim/releases/latest/download/solar_system-macos-arm64.tar.gz) | Extract & run `./solar_system` (if quarantined: `xattr -d com.apple.quarantine ./solar_system`) |
| **Linux (x86-64)** | [`solar_system-linux-x64.tar.gz`](https://github.com/aa3025/blood-solar-sim/releases/latest/download/solar_system-linux-x64.tar.gz) | Includes `libwgpu_native.so`; extract & run `./solar_system` (requires Vulkan + Wayland/X11) |
| **Windows (x86-64)** | [`solar_system-windows-x64.zip`](https://github.com/aa3025/blood-solar-sim/releases/latest/download/solar_system-windows-x64.zip) | Standalone D3D12/Win32 `solar_system.exe` (no extra DLLs) |
| **Checksums** | [`SHA256SUMS.txt`](https://github.com/aa3025/blood-solar-sim/releases/latest/download/SHA256SUMS.txt) | SHA-256 verification |

## Features

- **3D Keplerian orbital mechanics (`sim.blood`):** Exact Newton–Raphson Kepler equation solver with real semi-major axes, eccentricities, orbital inclinations, ascending nodes, arguments of periapsis, sidereal periods, and live vis-viva orbital speeds (km/s) for the Sun and all 8 planets (Mercury through Neptune).
- **Major moons & asteroid belt:** Earth's Moon, Jupiter's 4 Galilean moons (Io, Europa, Ganymede, Callisto), Saturn's Titan, a 160-body 3D main asteroid belt, and a 220-star 3D celestial sphere.
- **Seamless 3D Gouraud-shaded spheres:** Each planet and the Sun render as watertight 210-triangle GPU meshes (60 triangles for moons) with per-vertex 3D surface normals lit from the Sun—producing realistic full, gibbous, quarter, crescent, and night phases as you orbit around a planet, plus Blinn–Phong specular highlights, sunlit atmospheric Fresnel limb scattering, and a smooth radial solar corona.
- **Smooth 3D orbits & Saturn's rings:** Each planet's 3D elliptical orbit is rendered with 96 GPU quadratic Bézier arcs (1.875° angular resolution). Saturn's 26.7°-tilted rings are drawn as 24 ultra-thin concentric Bézier ringlets (C-ring, B-ring, Cassini Division, A-ring, Encke Gap, and F-ring) split cleanly behind and in front of Saturn's depth slot.
- **Interactive telemetry sidebar:** Simulation clock (days & years), play/pause, time-warp presets (`1d` to `1y` per second), layer toggles, camera focus picker, and live telemetry for the focused body.

## Controls

| Action | Input |
| --- | --- |
| Orbit 3D camera | Click & drag in viewport (or Arrow keys) |
| Zoom in / out | Scroll wheel / trackpad (or `+` / `-`) |
| Play / Pause | `Space` |
| Focus Sun / Planets | `0`–`8` (or click in sidebar) |
| Reset camera | `R` |
| Toggle 3D orbits | `O` |
| Toggle labels | `L` |
| Toggle moons | `M` |
| Toggle asteroid belt | `B` |
| Quit | `Esc` |

## Getting Started

### Prerequisites

Install the [Blood](https://github.com/anomalyco/blood) 0.0.20 toolchain matching `package.lock`:

```sh
curl -fsSLO https://github.com/anomalyco/blood/raw/refs/tags/v0.0.20/tools/install/install.sh &&
  sh install.sh --version 0.0.20
export PATH="$HOME/.blood/bin:$PATH"
```

Platform requirements for native `ui` windows:
- **macOS (Apple Silicon, macOS 15+):** Xcode Command Line Tools 16.3+ (uses Metal + AppKit).
- **Linux (`x86_64` / `arm64`):** Clang 19+, Vulkan driver, `wgpu-native` v29 in `/usr/local`, and dev packages for Wayland, XCB, `xkbcommon`, FreeType, HarfBuzz, Fontconfig, and D-Bus.
- **Windows (`x86_64`, experimental):** Clang 16+, `lld-link`, MSVC C++ Build Tools, and Windows SDK (uses Win32 + D3D12 + DirectWrite).

### Run, Test, and Build

```sh
# Fetch locked Blood packages (ui, ui.app) on a fresh clone
blood pkg fetch

# Run unit tests (orbital mechanics, 3D projection, phase shading, headless UI frame)
blood test

# Typecheck and lint
blood check
blood lint main.blood sim.blood sim_tests.blood

# Run directly
blood run

# Build a standalone native release executable
blood build solar_system.main --release -o solar_system
./solar_system
```

## Prebuilt CI Artifacts

GitHub Actions ([`.github/workflows/build.yml`](.github/workflows/build.yml)) builds downloadable binaries on every push and manual dispatch:
- **`solar_system-macos-arm64`** (self-contained macOS 15+ arm64 binary)
- **`solar_system-linux-x64`** (Linux x86-64 binary + `libwgpu_native.so` with `$ORIGIN` rpath, compiled from Blood's `--target linux-x64 --emit ir` bundle)
- **`solar_system-windows-x64`** (standalone Windows x86-64 `.exe`, compiled from Blood's `--target windows-x64 --emit ir` bundle)

## Project Structure

- `sim.blood` — 3D vector math, spherical orbit camera, Kepler solver, orbital specs, stars, asteroids, and simulation state.
- `main.blood` — Native GPU renderer (`ui` / `ui.app`), depth sorting, Gouraud sphere meshes, Bézier orbits & Saturn ringlets, input handling, and telemetry HUD.
- `sim_tests.blood` — Orbital physics, projection, 3D phase-lighting, and headless UI tests.
- `package.blood` / `package.lock` — Blood package manifest and lockfile.

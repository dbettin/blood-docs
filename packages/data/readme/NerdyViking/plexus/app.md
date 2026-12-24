<p align="center">
  <img src="docs/assets/plexus_hero_banner.jpg" alt="Plexus — Native Blood Launcher for Marrow" width="100%" />
</p>

# Plexus

**A native, GPU-accelerated Minecraft launcher written in [Blood](https://blood-lang.org/) for [Marrow](https://marrowmc.com/) — zero Electron, zero Chromium, zero Node, 100% native Vulkan & Wayland.**

> *"Wait — you built a Modrinth/GDLauncher-style desktop app in Blood?!"*
> Yes. Plexus is a fun, real, daily-drivable showcase of what is already possible with Anomaly's **Blood `0.0.21`** language (`pkg/ui` + `wgpu-native` + `bsqlite` + explicit `needs`/`provide`/`fails` effects) and the **Marrow** native Minecraft mod loader.

| Metric | Plexus |
| :--- | :--- |
| **Runtime** | Single native Linux binary (`~8 MB`), Wayland + Vulkan (`wgpu-native`) |
| **Electron / Chromium / JS** | **0 bytes** |
| **Codebase** | ~6,200 lines of Blood `0.0.21` + 3 small C11 FFI shims (`libcurl`/OpenSSL, `libpng`/`libjpeg`/`libwebp`, POSIX wake pipe) |
| **Verification** | OpenSSL EVP **SHA-512** on Modrinth downloads + **BLAKE3-256** via `marrow inspect` on fused `.clot` packs |
| **Security Model** | Explicit Blood capability effects (`core` has `caps: []`), strict HTTPS host & redirect-hop allowlist, brace-depth `marrow.blood` capability auditor |
| **License** | **MIT** — fork it, remix it, rip out pieces for your own Blood desktop apps |

---

## Live Vulkan Screenshots

Every frame below is rendered live by Plexus's native Blood `pkg/ui` + Vulkan pipeline — no browser engine, no webview, no CSS.

| Library | Instance Detail & Live Telemetry |
| :---: | :---: |
| ![Library](docs/screenshots/live_library.png) | ![Instance Detail](docs/screenshots/live_detail.png) |
| **Modrinth Discover** | **Tabbed Project Detail (Description / Changelog / Versions)** |
| ![Modrinth Discover](docs/screenshots/live_discover.png) | ![Project Detail](docs/screenshots/live_project_detail.png) |

---

## What Plexus Does

- **Instant Native Desktop Feel:** Launches straight into a dark obsidian-and-crimson Vulkan UI with a 72px navigation rail, animated crimson arterial hero wave, custom GPU-drawn vector icons, and smooth 120 FPS hover/click interactions.
- **Marrow-Native Mod Workflow:** Link local Blood mod directories, audit their declared capabilities right from `marrow.blood` (`.Hud` / `.Render` / `.WorldRead` / `.WorldWrite` / `.Net` / dangerous `.HostFs` / `.Fs` / `.Process`), compile & verify `.clot` packs with `marrow fuse --compile` + `marrow inspect`, toggle mods with automatic `.clot` sync, and watch live `marrow dev` hot-reloads in the Console tab.
- **Unmodified Vanilla + Marrow Launching:** Parses Mojang's official `<version>.json` for `1.21.1`, `26.1.2`, and `1.7.10`, extracts Linux `.so` natives atomically, and launches vanilla Minecraft directly with `-javaagent:marrow-agent-core.jar`, `-Dmarrow.dll=libmarrow.so`, `-Dmarrow.clot=...`, and `-Dmarrow.agent=true`.
- **Modrinth v2 Browser with Tabbed Project Pages:** Search Bloodstream shaders, resource packs, upstream asset JARs, and datapacks by version and license, browse full **Description**, **Changelog**, and **Versions** tabs, decode PNG/JPEG/WebP thumbnails straight into Vulkan textures, and install directly into any instance with strict HTTPS redirect allowlisting and OpenSSL EVP SHA-512 verification.
- **Live `--agent` Telemetry & Doctor:** Polls Marrow's loopback `control.json` (`127.0.0.1`, strict PID + Bearer-token verified) for live FPS, 1% lows, p95 frame time, and mod trap/quarantine alerts, plus one-click `marrow doctor --json` toolchain diagnostics.

---

## Why Building This in Blood + Marrow Was a Blast

Plexus isn't just a Minecraft launcher — it's a stress test of Blood's developer experience for real desktop software:

1. **Zero-I/O Core Enforced by the Compiler:** `plexus_core` declares `caps: []` in [core/package.blood](core/package.blood). Every parser (Mojang `version.json`, `marrow.blood`, Modrinth API v2, loopback HTTP/1.1) and URL/path validator is statically guaranteed pure and runs in milliseconds under `blood test`.
2. **Real GPU Desktop UI Without Leaving the Language:** `pkg/ui` and `ui.app.Runner` handle layout, typography, dialogs, text fields, custom vector canvas drawing (`c.cubic_bezier`, `c.pulse`, `c.tri_solid`), Vulkan image uploads, and even headless Vulkan rendering + synthetic pointer QA tests (`ui.Scene` + `ui.FakeShell`) inside `blood test`.
3. **Structured Effects & Clean Concurrency:** Background Modrinth HTTP/image decoding runs on a Blood `scope`/`fork` worker communicating over typed `std.sync.Channel` + a POSIX wakeup pipe registered into `Shell.fd`, while SQLite mutations use `sql.tx_with(.Immediate)` + `provide { sql.InTx(tx.id()) }` with automatic `defer` rollback.
4. **Marrow's Architecture Fits Like a Glove:** Because Marrow mods declare capabilities in `marrow.blood`, fuse into BLAKE3-verified `.clot` bundles, and expose a local `--agent` telemetry endpoint, a launcher can inspect mod permissions *before* launching and graph live frame times *while* playing.

---

## Architecture

```mermaid
flowchart LR
    Core["plexus_core (caps: [])<br/>Manifest Parser · Launch Planner<br/>Modrinth v2 · Agent Protocol"]
    IO["plexus_io (Fs, Net, Process, Env)<br/>SQLite · Marrow CLI · Modrinth Worker<br/>C11 Shims (libcurl · OpenSSL · PNG/JPEG/WebP)"]
    App["plexus_app (pkg/ui + wgpu/Wayland)<br/>Sidebar · Library · Instance Detail<br/>Discover + Project Tabs · Telemetry Canvas"]
    Marrow["Marrow CLI & Vanilla JVM<br/>marrow fuse / dev / inspect / doctor<br/>Loopback 127.0.0.1 --agent"]

    Core --> IO
    Core --> App
    IO --> App
    IO --> Marrow
```

---

## Quick Start (Linux / Wayland)

### Prerequisites

- **[Blood](https://blood-lang.org/) `0.0.21`** (`blood` on `PATH` or `~/.blood/bin/blood`)
- **[Marrow](https://marrowmc.com/)** (`marrow` on `PATH` or `~/.local/bin/marrow`)
- System libraries: `libcurl`, `openssl` (`libcrypto`), `libpng`, `libjpeg`, `libwebp`, `wayland-client`, `xkbcommon`, `freetype`, `harfbuzz`, `fontconfig`, `dbus-1`, and `wgpu-native` v29 in `/usr/local/lib`

### Build & Run

```bash
git clone https://github.com/NerdyViking/plexus.git
cd plexus

# Build and launch Plexus
./plexus.sh

# Force a clean rebuild or enable debug logging (~/.cache/plexus/debug.log)
./plexus.sh --rebuild
./plexus.sh --debug

# Optional: install desktop entry + 512px squircle icon
./install-desktop.sh
```

### Run the Test Suite

```bash
blood check
blood test plexus_core plexus_io plexus_app
```

> [!TIP]
> `vendor/` currently ships a local workspace copy of MIT-licensed Blood `0.0.21` `pkg/ui` to work around an external-package Linux `.deplibs` inline-asm build issue. Once fixed upstream, `app/package.blood` can switch straight back to `source: .Blood`.

---

## License

Released under the **[MIT License](LICENSE)** — do whatever you want with it! Built for fun to show off what [Blood](https://blood-lang.org/) and [Marrow](https://marrowmc.com/) can do.

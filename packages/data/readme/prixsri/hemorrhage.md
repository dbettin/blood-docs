# HEMORRHAGE

*A Blood-Powered Brick Breaker built in Blood-lang (`v0.0.22`).*

```text
██   ██ ███████ ███    ███  ██████  ██████  ██████   █████   ██████  ███████
██   ██ ██      ████  ████ ██    ██ ██   ██ ██   ██ ██   ██ ██       ██
███████ █████   ██ ████ ██ ██    ██ ██████  ██████  ███████ ██   ███ █████
██   ██ ██      ██  ██  ██ ██    ██ ██   ██ ██   ██ ██   ██ ██    ██ ██
██   ██ ███████ ██      ██  ██████  ██   ██ ██   ██ ██   ██  ██████  ███████
──────────────────/\───────/\────────────────────/\───────/\─────────────────
                \/       \/  Pulse. Parry. Bleed. \/       \/
```

Every hit pushes your BPM higher. Time your **Systole** pulse with the beating arterial frame to supercharge your ball, shatter regenerating **Clots**, detonate volatile **Cyst** chains, and paint the obsidian arena with persistent dripping crimson splatters — all rendered inside your terminal with **24-bit truecolor** and **2×4 octant sub-cell graphics**.

---

## Features

- **Systole Heartbeat Parry & On-Beat Pulse Surge:** Press `Space` / `W` / `↑` (or left-click) as the arena pulses to trigger a radial **Systole** shockwave. Hitting the beat awards **`ON BEAT!`** (`1.5×` bonus, shorter cooldown) and empowers nearby balls with extra damage against `Bone`, `Clot`, and `HeartCore` plus a 1-brick kill-pierce.
- **Living Clot Bricks:** Damaged **Clot** bricks flicker amber-crimson as they thicken and regenerate HP if left alone (slowed dramatically while `SlowCoag` is active).
- **Blood Pressure / BPM Engine & Live ECG Trace:** Combos and pressure drive your heart rate up toward `190 BPM`, accelerating gameplay and multiplying your score (`×1` / `×2` / `×4` / `×8`) alongside an animated **P-QRS-T ECG waveform** synced directly to `beat_phase`.
- **Persistent Blood Splatters & Drip Physics:** Every broken brick splashes crimson droplets, ivory marrow shards, and glowing sparks while leaving dripping **BloodStain** decals clinging to the dark walls (softened with `--low-fx` / `F`).
- **Cyst Chain Explosions:** Destroying a **Cyst** triggers a `3×3` radial chain detonation through neighboring bricks — including other Cysts — with hitstop and screen shake.
- **2×4 Octant Sub-cell Truecolor Terminal Graphics:** Smooth round balls, fading comet trails, expanding shockwaves, particles, and drips rendered via `pkg/terminal` octants, automatically degrading cleanly to `Block` and `Ascii` modes when needed.
- **Procedural Audio (Pure-Blood PulseAudio v35):** Zero external players, dependencies, or sound assets — a direct non-blocking Unix-socket PulseAudio v35 client (`PULSE_SERVER` → `$XDG_RUNTIME_DIR/pulse/native` → `/mnt/wslg/PulseServer`, working out of the box with WSLg and PipeWire) streaming `44.1 kHz` stereo `S16LE` from a 24-voice polyphonic mixer with a soft limiter. Synthesizes all **13** blood-themed procedural SFX (`PADDLE`, `WALL`, 4-tier D-minor pentatonic combo `BRICK` pops, `BONE`, `CLOT`, `CYST` sub rupture, `SYSTOLE` whoosh, `ON_BEAT` sting, `POWERUP`, `LIFE_LOST`, `LEVEL_CLEAR`, 980 Hz ECG flatline `GAME_OVER`, and subtle BPM-synced lub-dub `HEARTBEAT`), with silent graceful fallback when no audio server is available.

---

## Levels

Six hand-crafted, mirror-symmetric `12×8` levels escalate from welcoming arterial arches to a multi-HP anatomical boss heart, followed by **Endless Loop+**:

| # | Level | Base BPM | Layout & Gimmick | Clearable / Ribcage |
|---:|---|---:|---|---|
| 1 | **The Scratch** | `80` | Wide arterial arch of `Capillary` (`32`) with `Vein` (`8`) shoulders and twin `Cyst` (`2`) poppers for immediate chain reactions. | `42` / `0` |
| 2 | **Capillary Bed** | `92` | Alternating honeycomb lattice of `Capillary` (`24`), `Vein` (`6`), `Cyst` (`4`), and the first regenerating `Clot` bricks (`6`, 2 HP). | `40` / `0` |
| 3 | **Venous Valve** | `104` | Twin indestructible `Ribcage` valve deflectors framing a wide 4-column central corridor and 2-column side channels packed with `Vein` (`12`), `Clot` (`8`, 2 HP), `Capillary` (`18`), and a `Cyst` (`4`) core. | `42` / `4` |
| 4 | **The Marrow Vault** | `114` | Ivory `Bone` (`16`, 4 HP) bank-shot vault framed by corner `Ribcage` ribs guarding volatile `Cyst` (`8`) chains, `Vein` (`8`), `Clot` (`4`, 2 HP), and `Capillary` (`12`). | `48` / `4` |
| 5 | **The Coagulum** | `126` | Dense dual-core fortress of `Clot` (`22`, 3 HP), `Vein` (`22`), `Capillary` (`8`), and flanking `Cyst` (`8`) fuses guarding twin `HeartCore` nodes (`2`, 5 HP). | `62` / `0` |
| 6 | **Heart of Crimson** | `138` | Iconic anatomical heart silhouette with outer `Ribcage` rib accents, `Vein` (`20`) armor walls, `Clot` (`10`, 3 HP) valves, `Capillary` (`10`), `Cyst` (`8`) chambers, and a glowing central `2×2` `HeartCore` boss cluster (`4`, 7 HP). | `52` / `4` |

### Endless Loop+
After clearing **Heart of Crimson**, press `Enter` to enter **Endless Loop+**:
- Each loop adds **`+12 BPM`** (capped at **`168 BPM`** base).
- Tougher brick types scale modestly per loop: `Vein` (`+min(loop, 3)`), `Clot` (`+min(loop, 3)`), `Bone` (`+min(loop, 4)`), `HeartCore` (`+min(loop, 6)`).
- `Capillary` and `Cyst` stay crisp `1 HP` one-shots, and `Ribcage` placement never changes or blocks clearable bricks.

---

## Powerups

| Glyph | Label | Powerup | Effect |
|:---:|---|---|---|
| `M` | `MULTI` | **MultiBall** | Splits active balls (up to `6` balls in play). |
| `W` | `WIDE` | **WidePaddle** | Expands paddle width (`14s`). |
| `S` | `SLOW` | **SlowCoag** | Slows ball speed (`0.68×`) and `Clot` regeneration (`0.35×`) for `10s`. |
| `P` | `PIERCE` | **PierceSpear** | Balls slice straight through bricks without bouncing (`8s`). |
| `+` | `LIFE+` | **Transfusion** | Grants `+1` life (up to `5`), or `+1000` points at full lives. |
| `C` | `MAGNET` | **MagnetCatch** | Catches returning balls on the paddle for aimed re-launches (`12s`). |
| `B` | `BOMB` | **HemolysisBomb** | Detonates every live `Cyst` brick with full chain reactions and strikes up to `6` priority bricks. |

---

## Controls

| Action | Keyboard | Mouse |
|---|---|---|
| Move paddle | `A` / `H` / `←` and `D` / `L` / `→` | Move / drag pointer |
| Launch ball / **Systole** pulse | `Space`, `W`, `↑` | Left click |
| Start / confirm / continue | `Enter` (or `Space` on menus) | Left click |
| Pause / resume | `P` | — |
| Restart run / retry | `R` | — |
| Toggle low FX mode | `F` | — |
| Toggle mute | `M` | — |
| Quit | `Q`, `Esc`, `Ctrl+C` | — |

---

## CLI Flags

| Flag | Description |
|---|---|
| `-h`, `--help` | Print title, controls, flags, and exit `0`. |
| `-v`, `--version` | Print `hemorrhage 0.1.0` and exit `0`. |
| `--glyphs octant\|block\|ascii` | Override terminal glyph renderer (defaults to auto-detect from environment). |
| `--low-fx` | Start with reduced background splatter/FX intensity. |
| `--mute` | Start muted (lazily skips opening the PulseAudio socket). |
| `--smoke` | Run a headless `80×24` simulation + render smoke check (no TTY required) and exit `0`. |

---

## Requirements & Build / Run / Test

Requires **Blood-lang `v0.0.22`** (with `~/.blood/bin` on your `PATH`, or invoke `~/.blood/bin/blood` directly):

```bash
export PATH="$HOME/.blood/bin:$PATH"
```

```bash
# Load dependencies / package metadata (first time)
blood load .

# Type-check and lint
blood check
blood lint

# Run all unit tests
blood test

# Build release binary and play
blood build hemorrhage.main -o hemorrhage --release
./hemorrhage
```

Other quick checks:

```bash
./hemorrhage --help
./hemorrhage --version
./hemorrhage --smoke
```

> Minimum recommended terminal size: **`80×24`** (scales cleanly up to wide terminals like `160×50`; gracefully displays a resize prompt below `44×16`). Best experienced in a 24-bit truecolor terminal with Unicode octant support.

---

## Performance

Verified `--release` (`-O3`) benchmarks (`37/37` tests passing, `956K` native binary):

| Subsystem | Workload | Before | After | Speedup / Note |
|---|---|---:|---:|---|
| Simulation | `active_l6` (mean tick, 10k ticks) | `2.01 µs` | **`0.74 µs`** | **2.7×** (`O(1)` spatial `brick_grid` + `clearable_left`) |
| Simulation | `stress_max` (mean tick, 6 balls / 62 bricks / full FX) | `8.42 µs` | **`2.31 µs`** | **3.65×** (`11.4×` p99; zero-shift ring & swap-pop pools) |
| Render | `80×24` heavy stress (`render_mean`) | `172.2 µs` | **`66.1 µs`** | **2.60×** (`10 → 0` allocs/frame) |
| Render | `120×36` heavy stress (`render_mean`) | `261.0 µs` | **`104.4 µs`** | **2.50×** (`10 → 0` allocs/frame) |
| Render | Paused idle redraw | — | **`0` bytes** | Short-circuited when unchanged |
| Audio DSP | `44.1 kHz` stereo PA v35 mixer (735 frames / 16.67 ms) | — | **`0.58 µs`** idle / **`36.9 µs`** 4-voice / **`164.0 µs`** 24-voice | `0.003%` / `0.22%` / `0.98%` of 60 FPS frame |

---

## Project Layout

```text
package.blood            # Package manifest & terminal dependency
src/
  types.blood            # Shared constants, enums, SFX bitmask & state structs
  levels.blood           # 6 hand-crafted 12×8 levels & Endless Loop+ scaling
  levels_tests.blood     # Geometry, symmetry, reachability, wrapping & Loop+ tests
  sim.blood              # Spatial-grid physics, Systole parry, BPM/pressure, powerups & SFX emitter
  sim_tests.blood        # Headless simulation, physics, chain & powerup tests
  audio.blood            # Pure-Blood PulseAudio v35 client & 24-voice procedural synth
  audio_tests.blood      # Protocol encode/decode, 13-SFX, combo pitch, limiter & fallback tests
  render.blood           # Zero-alloc cached 24-bit truecolor + 2×4 octant renderer & ECG HUD
  render_tests.blood     # Screen layout, fallback mode, modal, zero-alloc & coordinate tests
  main.blood             # CLI flags, TTY loop, keyboard/mouse input, audio pump & entry point
```

---

## Push to GitHub

```bash
# After creating an empty repository on GitHub:
git remote add origin https://github.com/<your-user>/hemorrhage.git
git branch -M main
git push -u origin main
```

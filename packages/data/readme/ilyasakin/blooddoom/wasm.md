<p align="center">
  <a href="https://ilyasakin.dev/blooddoom/">
    <img src="docs/assets/blooddoom-banner.png" alt="blooddoom — Pure Blood DOOM Engine" width="100%" />
  </a>
</p>

<h1 align="center">blooddoom</h1>

<p align="center">
  <strong>"Can it run DOOM?"</strong> — A real, playable DOOM <code>.wad</code> engine written from scratch in <strong>pure Blood</strong> (<code>caps: []</code>, zero <code>unsafe</code>).
</p>

<p align="center">
  <a href="https://ilyasakin.dev/blooddoom/"><strong>▶ Play Live in Browser (https://ilyasakin.dev/blooddoom/)</strong></a>
</p>

---

## Highlights

- **Pure Blood Core (`caps: []`, zero `unsafe`):** Real DOOM `IWAD`/`PWAD` parser, 28-byte `NODES` BSP traversal, textured walls & 2-sided portals, horizontal fixed-point visplane flats (`R_MakeSpans`), `F_SKY1` parallax, `COLORMAP` light diminishing, depth-sorted clipped sprites, animated flats/walls, blinking sector lights, `SW1*`/`SW2*` switches, doors/lifts/exits, weapons & monster AI, and complete `STBAR` HUD.
- **Zero-Import WebAssembly (~294 KB):** Compiles straight to `wasm32-unknown-unknown` with `WebAssembly.Module.imports === []`, persistent Wasm engine handles, and `0.25–0.35 ms/frame` (~2,800–3,900 FPS raw engine capability) for silky native-refresh 4:3 CRT playback.
- **Real WAD Audio:** Built-in 140 Hz DMX `.MUS` & Standard MIDI WebAudio sequencer (OPL2/FM-style overdrive guitars, bass, rock drums) plus authentic `DS*` DMX 8-bit PCM SFX decoded directly from the loaded `.wad`.
- **Interactive Native Terminal:** Real-time raw-mode UTF-8 truecolor half-block ANSI gameplay (`./dist/blooddoom --play`).
- **100% Deterministic Native == Wasm Parity:** Bit-identical 320×200 RGBA framebuffer hashes across native arm64 CLI, Wasm batch, and Wasm persistent execution (`node parity/run.mjs`).
- **Open-Source Default + Bring Your Own WAD:** Ships with open-source **Freedoom Phase 1 (`freedoom1.wad`, BSD-3-Clause)** and an embedded copyright-free demo IWAD; drag-and-drop your own `doom1.wad` or any compatible `.wad` right onto the browser window.

## Quickstart

```sh
export PATH="$HOME/.blood/bin:$PATH"
blood check && blood test && blood lint
./scripts/build.sh

# Fetch open-source Freedoom Phase 1 (BSD-3-Clause) into assets/freedoom1.wad
./scripts/fetch-freedoom.sh

# Play interactively in your terminal (UTF-8 truecolor half-block ANSI)
./dist/blooddoom --play assets/freedoom1.wad

# Verify 3-way Native == Wasm deterministic framebuffer parity
node parity/run.mjs

# Play locally in the browser
cp assets/freedoom1.wad web/assets/freedoom1.wad
python3 -m http.server -d web 8080
# Open http://localhost:8080/
```

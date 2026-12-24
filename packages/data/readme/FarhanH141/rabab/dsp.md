# RABAB · رباب — ټنګ ټکور

**141 Labs — Interactive 3D Pukhtun Physical-Modeling Rabab & Mangay in a Traditional Hujra**  
*Zero-GC [Blood](https://github.com/anomalyco/blood) WebAssembly Acoustic Engine · Three.js r164 Procedural Lutherie · Web Audio AudioWorklet*

---

## 1. Cultural & Organological Foundation (پښتني رباب او منګی)

Known across Pakhtunkhwa and Afghanistan as the **"Lion of Instruments"** (*شېرِ سازونه*), the **Rabab** (رباب) is a short-necked, double-chambered plucked lute carved from a single seasoned block of **king mulberry wood** (*shah-toot* / شهتوت). Alongside the **Mangay** (منګی — a globular terracotta water pitcher fitted with a taut inner-tube rubber bass membrane over its mouth), it anchors **Tang Takor** (ټنګ ټکور): traditional Pukhtun musical gatherings held in the **Hujra** (حجره), lined with handwoven crimson-and-indigo *Qaleen* wool carpets, *toshak* bolsters, carved Swati walnut arches, and warm *charagh* oil-lamp light.

### Authentic Concert Peshawar / Kabul Rabab Anatomy (`86 cm` Body, `64 cm` Scale)

| Component | Pashto / Dari | Material & Construction | Acoustic & Visual Role |
|---|---|---|---|
| **Lower Chamber (*Kasa*)** | کاسه | Carved solid *shah-toot* mulberry (`19 cm` deep boat keel) | Deep parabolic hull generating `~165 Hz` Helmholtz chest resonance |
| **Skin Belly (*Pust*)** | پوست | Stretched goatskin laced around the lower *kasa* | Punchy `245 Hz` percussive bark, bridge pitch deflection & rapid `1.4–2.0 s` damping |
| **Pinched Waist (*Kamargah*)** | کمرګاه | Bilateral `52%` concave carved mulberry vaults | Signature scooped Rabab waist coupling lower skin chamber to upper wooden chamber (`~510 Hz`) |
| **Upper Chest (*Sina*)** | سينه | Seasoned mulberry faceplate + *Sadaf* nacre rosettes | Covers upper resonance box and serves as the unfretted upper fingerboard (`F4..D5`) |
| **Bridge (*Kharak*)** | خرک | Carved dark horn / wood resting on goatskin *pust* | Top grooves for melody strings, raised spur for *Shatir II*, lower tunnel for 13 *Sim-e-Tarab* |
| **Hollow Neck & 4 Frets** | دسته او پردې | Hollow neck + **4 tied movable gut *Parday*** | Four chromatic gut frets (`+1..+4` semitones) bridging the perfect-fourth open strings |
| **Sickle Pegbox (*Sar / Taj*)** | سر / تاج | Backward-arching pegbox + carved *Taj* crest fin | Holds 3 lateral T-shaped *Gushak* melody pegs + *Shatir* drone pegs |
| **Sympathetic Bank (*Sim-e-Tarab*)** | سيمِ طرب | 13 upper-neck side pegs + 13 diagonal bone *Goshak* eyelets | Fine high-carbon steel strings (`T60 ≈ 4.8–5.8 s`) blooming into a silvery modal halo |
| **Plectrum (*Shahbaz*)** | شهباز | Beveled triangular rosewood pick | Strikes downward (*Rast*) and alternates (*Da-Ra*) for rapid *Riz* tremolo |

> **Authentic Inverse-Guitar String Orientation:** Unlike a Western guitar, a Pukhtun Rabab places the highest-pitched lead melody string (**Kata**, `C4`) on **top (`+Y`)** — struck first by the downward *Rast* stroke of the *Shahbaz* — above **Miana** (`G3`, Tonic `Sa`) and **Bam** (`D3`, Low `Pa`), crowned by two high steel **Shatir** drones (`G4`, `D4`) while the `-Y` bottom neck spine stays peg-free for smooth left-hand shifts.

---

## 2. Zero-GC Blood WebAssembly Acoustic Engine (`dsp/` → `public/rabab.wasm`)

All audio synthesis executes inside a flat, pre-allocated `@repr(C)` `RababEngine` struct compiled to standalone `wasm32-unknown-unknown` via **Blood** with **zero heap allocations and zero garbage-collection pauses** inside `rabab_render`:

1. **5 Coupled Fractional-Delay String Waveguides (`Bam D3`, `Miana G3`, `Kata C4`, `Shatir I G4`, `Shatir II D4`):**
   - *Shahbaz* rosewood click + filtered noise excitation shaped by a bridge pick-position comb filter (`β ≈ 0.14`).
   - **Nonlinear Goatskin *Pust* Pitch Deflection:** Plucked gut/nylon strings deflect `+9.0 · v²` cents over `38 ms` as the flexible goatskin membrane yields beneath the *Kharak* bridge foot.
   - Expressive Pukhtun articulations: crisp *Rast* downstroke (`Normal`), ~14 Hz alternating *Da-Ra* plectrum tremolo (`Riz`), left-hand grace-note pitch glide (`Krintan`), and metallic *Parandkari* drone strikes (`Shatir`).
2. **4-Band Double-Chamber *Kasa / Pust / Kamargah* Formant Bank:**
   - Models the `165 Hz` mulberry bowl cavity, `210–285 Hz` tunable goatskin *Pust* fundamental, `510 Hz` *Kamargah* throat, and `1180 Hz` *Kharak* bone bridge bite.
3. **13-String *Sim-e-Tarab* Sympathetic Resonator Bank (`0..12`):**
   - Excited continuously by bridge velocity through an `80 ms` smoothing coupling send; retunes automatically across 4 *Rags* (**Bhairavi**, **Khamaj**, **Pahari**, **Yaman**) and exports real-time per-string energy to illuminate all 13 3D strings and bone eyelets.
4. **Physical-Modeling Pukhtun *Mangay* (منګی) Clay Pot Percussion:**
   - `DHUM (0)`: Stretched inner-tube rubber mouth Helmholtz pitch sweep (`158 → 92 Hz`).
   - `TAK (1)`: 4-mode inharmonic baked terracotta shoulder tap (`740 / 1195 / 1865 / 2740 Hz`).
   - `CHAP (2)`: Multi-burst bandpass Hujra *Attan* handclap / rolled-rim slap.
5. **Warm Hujra Walnut & *Qaleen* Room Reverb** + DC blocker + soft-clip master limiter.

---

## 3. Built-In Pukhtun Repertoire (5 Authentic Transcribed Songs)

| # | Pashto Title | Transliteration | Tala / Meter | Rag | Musical Highlights |
|---:|---|---|---|---|---|
| `01` | **بي بي شيرينې** | *Bibi Shirinay* | `6/8 Dadra` (`124 BPM`) | *Bhairavi* | Beloved Pukhtun/Kabuli folk melody with *Krintan* turns & *Shatir* cadences |
| `02` | **لار شه پېښور ته** | *Larsha Pekhawar Ta* | `4/4 Keherwa` (`132 BPM`) | *Bhairavi* | Upbeat Peshawar anthem with brisk 16th-note *Da-Ra* Naghma interlude |
| `03` | **ملي اتڼ** | *Milli Attan* | `7/8 Mogholi` (`3+2+2`, `138→154 BPM`) | *Khamaj* | Traditional circular dance gradually accelerating into the high *Antara* spin |
| `04` | **دا زمونږ زېبا وطن** | *Da Zamoong Zeba Watan* | `4/4 Keherwa` (`118 BPM`) | *Pahari* | Ustad Awal Mir homeland classic resolving onto *Ma-Karj* (`C4` open *Kata*) |
| `05` | **نغمهٔ خيبر** | *Naghma-e-Khyber* | `4/4 Tintal Qata` (`112 BPM`) | *Bhairavi* | Solo classical Hujra showcase: *Shakl* → *Astai* → 16th-note *Parandkari* → 3-fold *Seh/Tihai* |

> **Jam Over Mangay Mode:** Toggle **`JAM OVER MANGAY`** to mute automated Rabab melody events while keeping the song's *Mangay* rhythm cycle grooving, or dial down **`TEMPO (BPM)`** to learn each song's live 3D *Parda* & *Sargam* fingerings step-by-step.

---

## 4. Interactive 3D & Computer Keyboard Controls

| Action / Control | Input |
|---|---|
| **Pluck 3D String / Fret** | Click or tap directly on any 3D Rabab string, *Parda 1–4* gut fret, or *Sina* upper chest |
| **Strum Across Strings** | Hold pointer down on a 3D string and drag vertically across the strings (*OrbitControls* auto-locks) |
| **Play 3D *Mangay* Pot** | Tap black rubber mouth (`DHUM`), painted terracotta belly (`TAK`), or rolled rim (`CHAP`) |
| **Orbit / Zoom 3D Hujra** | Drag on the Hujra carpet/backdrop, or switch `HUJRA STAGE` · `LUTHIER CLOSEUP` · `FREE ORBIT` |
| **Play / Pause Song** | `Space` |
| **Play Active *Rag* Sargam** | Home row `A` `S` `D` `F` `G` `H` `J` `K` `L` `;` `'` |
| **Open Rabab Strings (`0..4`)** | `Q` (*Bam D3*) · `W` (*Miana G3*) · `E` (*Kata C4*) · `R` (*Shatir I G4*) · `T` (*Shatir II D4*) |
| ***Mangay* Percussion** | `Z` (`DHUM` Bass) · `X` (`TAK` Clay Ring) · `C` (`CHAP` Clap) |
| ***Riz* / *Krintan* Ornaments** | Hold `Shift` for *Riz* tremolo · Hold `Alt` (or Right-Click) for *Krintan* grace slide |
| **Select Song `01..05`** | `1` `2` `3` `4` `5` |

---

## 5. Local Development & Building `rabab.wasm` from Blood

### Serve the Zero-Build Web App Locally

`public/` uses native ES modules + Three.js CDN `importmap` with zero bundler step required:

```bash
npx serve public
# or:
python3 -m http.server 8080 --directory public
```

### Recompile the Blood WebAssembly DSP Engine (`dsp/`)

Install the [Blood compiler](https://github.com/anomalyco/blood) (`v0.0.21+`) and `wasm-ld` (`lld`), then run from `dsp/`:

```bash
cd dsp
blood check
blood lint
blood test
blood build --release --target wasm32-unknown-unknown --emit cdylib
cp .blood/build/release/wasm32-unknown-unknown/rabab_dsp.wasm ../public/rabab.wasm
```

### Deploy to Vercel

Configured out-of-the-box via [`vercel.json`](./vercel.json) (`"outputDirectory": "public"` with `Content-Type: application/wasm` headers).

---

*Crafted by **141 Labs** — Preserving Pukhtun acoustic heritage through Zero-GC systems engineering & real-time 3D physical modeling.*

# RABAB · رباب — ټنګ ټکور

**141 Labs — Interactive 3D Pukhtun Hybrid Commuted-Waveguide Rabab & Mangay in a Traditional Hujra**  
*Zero-GC [Blood](https://github.com/anomalyco/blood) WebAssembly Acoustic Engine · Three.js r164 HDR PBR & 4× MSAA Bloom · Real-Time Parda & Sargam Tablature*

---

## 1. Cultural & Organological Foundation (پښتني رباب او منګی)

Known across Pakhtunkhwa and Afghanistan as the **"Lion of Instruments"** (*شېرِ سازونه*), the **Rabab** (رباب) is a short-necked, double-chambered plucked lute carved from a single seasoned block of **king mulberry wood** (*shah-toot* / شهتوت). Alongside the **Mangay** (منګی — a globular terracotta water pitcher fitted with a taut inner-tube rubber bass membrane over its mouth), it anchors **Tang Takor** (ټنګ ټکور): traditional Pukhtun musical gatherings held in the **Hujra** (حجره), lined with handwoven crimson-and-indigo *Qaleen* wool carpets, *toshak* bolsters, carved Swati walnut arches, and warm *charagh* oil-lamp light.

### Authentic Concert Peshawar / Kabul Rabab Anatomy (`86 cm` Body, `64 cm` Scale)

| Component | Pashto / Dari | Material & Construction | Acoustic & Visual Role |
|---|---|---|---|
| **Lower Chamber (*Kasa*)** | کاسه | Carved solid *shah-toot* mulberry (`19 cm` deep boat keel) | Deep parabolic hull generating `~165 Hz` Helmholtz chest resonance & `+2..+3.5 dB` `H1` bloom |
| **Skin Belly (*Pust*)** | پوست | Stretched goatskin laced around the lower *kasa* | Punchy `~211 Hz` percussive knock, bridge pitch deflection & organic two-stage damping |
| **Pinched Waist (*Kamargah*)** | کمرګاه | Bilateral `52%` concave carved mulberry vaults | Signature scooped Rabab waist coupling lower skin chamber to upper wooden chamber (`~510 Hz`) |
| **Upper Chest (*Sina*)** | سينه | Seasoned mulberry faceplate + *Sadaf* nacre rosettes & pips | Covers upper resonance box and serves as the unfretted upper fingerboard (`F4..D5`, inlaid pips at `5, 7, 9, 12, 14`) |
| **Bridge (*Kharak*)** | خرک | Carved dark horn / bone resting on goatskin *pust* | Top grooves for melody strings, asymmetric *Jawari* spur for *Shatir*, lower tunnel for 13 *Sim-e-Tarab* |
| **Hollow Neck & 4 Frets** | دسته او پردې | Hollow neck + **4 tied movable gut *Parday*** | Four chromatic gut frets (`P1..P4`, `+1..+4` semitones) bridging the perfect-fourth open strings |
| **Sickle Pegbox (*Sar / Taj*)** | سر / تاج | Backward-arching pegbox + carved *Taj* crest fin | Holds 3 lateral T-shaped *Gushak* melody pegs + *Shatir* drone pegs |
| **Sympathetic Bank (*Sim-e-Tarab*)** | سيمِ طرب | 13 upper-neck side pegs + 13 diagonal bone *Goshak* eyelets | Fine high-carbon steel strings (`~ -18.4 dB` cathedral halo) blooming in solo *Shakl* breath rests |
| **Plectrum (*Shahbaz*)** | شهباز | Beveled triangular rosewood pick | Two-stage pick-catch & beveled slip-release for *Rast/Chap*, *Riz* tremolo & *Parandkari* |

> **Authentic Inverse-Guitar String Orientation:** Unlike a Western guitar, a Pukhtun Rabab places the highest-pitched lead melody string (**Kata**, `C4`) on **top (`+Y`)** — struck first by the downward *Rast* stroke of the *Shahbaz* — above **Miana** (`G3`, Tonic `Sa`) and **Bam** (`D3`, Low `Pe₀`), crowned by two high steel **Shatir / Sim-e-Barchak** drones (`G4`, `D4`) while the `-Y` bottom neck spine stays peg-free for smooth left-hand *Meend* glides.

---

## 2. Hybrid Commuted-Waveguide Deconvolution Architecture (`dsp/` → `public/rabab.wasm`)

All audio synthesis executes inside a flat, pre-allocated `@repr(C)` `RababEngine` struct compiled to standalone `wasm32-unknown-unknown` via **Blood** with **zero heap allocations (`@budget(max_heap_allocs: 0)`) and zero garbage-collection pauses** inside `rabab_render`:

1. **Minimum-Phase Deconvolved Hybrid Commuted Waveguide Synthesis (`0.00%` Sustain FIR Cost):**
   - Deconvolved across **276 real close-miked solo Peshawari & Kabuli Rabab plucks** (`327`-pluck harmonic, `T60`, and *Pust* benchmark dataset), a macro-whitened **`128`-tap (`2.67 ms @ 48 kHz`) minimum-phase carved-mulberry & goatskin residual FIR (`RABAB_BODY_FIR`)** is pre-convolved with the *Shahbaz* excitation + pick-position comb **once at note-on** into `StringWaveguide.commuted_buf: [f32; 384]`.
   - Applies physical pick-contact damping (`contact_damp < 1.0`) strictly during actual plectrum contact (`pos < contact_damp_len`) while keeping the trailing 128-tap IR ringout linear (`contact_mult = 1.0`), preserving full upper-*Sina* (`C5..D5`) attack energy and **100% stationary body formants during *Meend* and *Krintan* pitch slides** at **0 MACs/sample** during sustain.
2. **Nonlinear Physical Articulation (`Elements` + `Rings` + FAUST `pm.lib`):**
   - **Two-Stage *Shahbaz* Catch & Slip-Release:** `1.3 ms` opposite-polarity flesh/wood pick-catch arrest tick before beveled rosewood release, paired with pitch- and `vel²`-coupled excitation bandwidth (`1.15–3.65 kHz`) so soft *Shakl* phrases sing velvety-dark while *Sam* accents snap with hollow wooden bark.
   - **Goatskin *Pust* Deflection & Asymmetric Curved-Bone *Jawari* FM:** Plucked strings deflect in pitch as the taut `~211 Hz` goatskin yields beneath the *Kharak* bridge, while steel *Shatir I (`G4`)* & *Sim-e-Barchak (`D4`)* apply asymmetric curved-bridge delay-length FM for organic *Jawari* overtone shimmer.
   - **6 Expressive Ornaments & Breath Rests:** Crisp *Rast/Chap* (`Normal`), ~15.8 Hz wrist tremolo (`Riz`), upper-Rag grace pull-off (`Krintan`), high steel *Parandkari* drone (`Shatir`), continuous vocal pitch-glide (`Meend`), single-stroke 3-note left-hand turn (`Murki`), and resonant `midi == 0` *Sim-e-Tarab* breath pauses.
3. **13-String *Sim-e-Tarab* Sympathetic Bank + Tunable Double-Chamber *Kasa / Pust* Formants:**
   - Retunes across 4 *Rags* (**Bhairavi**, **Khamaj**, **Pahari**, **Yaman**), radiating a measured `~ -18.4 dB` shimmering steel halo during solo *Shakl* breath rests.
4. **Physical-Modeling Pukhtun *Mangay* (منګی) Clay Pot Percussion & Hujra Room Reverb:**
   - Independent **`P_AUTO_MANGAY` (Param `11`)** separates automated sequencer *Mangay* accompaniment from manual `P_MANGAY_LEVEL` (`DHUM` rubber-mouth Helmholtz sweep, `TAK` 4-mode terracotta ring, `CHAP` rim slap), allowing **100% pure unplugged solo Rabab** playback while manual 3D *Mangay* taps and `Z/X/C` triggers remain live anytime.

---

## 3. Cinema-Grade Three.js HDR Lutherie & Live 4-Lane *Parda & Sargam* Tablature (`public/`)

- **Charagh-Tinted HDR `RoomEnvironment` PMREM + 4× MSAA `HalfFloatType` Bloom:** Area-light HDR softboxes (`radiance 18..36`) + madder *Qaleen* / walnut bounce illuminate French-polished *Shah-Toot* `clearcoat`, thin-film iridescent *Sadaf* mother-of-pearl 8-pointed star rosettes & upper-*Sina* intonation pips (`frets 5, 7, 9, 12, 14`), 18 vibrating strings, stretched *Mangay* rubber, and a background brass *Charagh* oil lamp through a Retina-safe 4× MSAA `EffectComposer` + `UnrealBloomPass(0.20, 0.46, 0.92)` + `OutputPass`.
- **Live 60fps 4-Lane *Parda & Sargam* Scrolling Tablature (`TAB`):** Zero-alloc Wasm song introspection (`rabab_get_song_meta`, `rabab_get_song_note_packed`, `rabab_get_song_note_dur` + meter `6` `song_beat_pos`) drives a HiDPI 4-lane inverse-guitar learning highway (`Shatir`, `Kata C4`, `Miana G3`, `Bam D3`) displaying Sargam syllables, fret badges (`0`, `P1–P4`, `S5–S14`), ornament curves (`~` *Riz*, `⌒` *Krintan*, `↗` *Meend*, `∿` *Murki*), and **`0.5×` | `0.75×` | `1.0×` Learner Speed Pills**.

---

## 4. Built-In Pukhtun Repertoire (8 Authentic Pieces — Pure Solo First!)

| # | Pashto Title | Title | Mode & Meter | Rag | Provenance & Musical Highlights |
|---:|---|---|---|---|---|
| `01` | **کستوري کليوالي** | *Kesturi Kelliwali* | `Pure Solo · 108 BPM` | *Khamaj* | Direct solo transcription of **Ikram Ullah Khan** (Peshawar): village `0.375+0.625` lilt, high *Sina* `D5/A4` cascade, *Murki* & *Meend* |
| `02` | **نغمهٔ بيرمي** | *Rag Bairami Shakl* | `Pure Solo · 98 BPM` | *Bhairavi* | **Ustad Mohammad Omar / Prof. John Baily (OART Ch. 6.6)**: spacious unaccompanied *Shakl* with *Sim-e-Tarab* breath pauses → 16-matra *Astai* → *Du-Lai Parandkari* & *Seh* |
| `03` | **لار شه پېښور ته** | *Larsha Pekhawar Ta* | `4/4 Keherwa · 132 BPM` | *Bhairavi* | Peshawar folk classic opening with the authentic *"Awal Rhythm"* `Sa₁` hook, dotted vocal bounce & *Komal Ra* (`Ab3`) cadences |
| `04` | **بي بي شيرينې** | *Bibi Shirinay* | `6/8 Dadra · 124 BPM` | *Bhairavi* | Beloved Pukhtun folk melody phrased with `0.75+0.25` *Dadra* lilt, *Meend* glides, *Barchak* pickups & breath rests |
| `05` | **پېښوري تماشه** | *Tamasha Groove* | `3+3+2 · 128 BPM` | *Pahari* | Khumariyaan-inspired syncopated Peshawari acoustic riff (`V A V V` *Shahbazkari* drive soaring to `C5` on the *Sina*) |
| `06` | **ملي اتڼ** | *Milli Attan* | `7/8 Attan · 138→154 BPM` | *Khamaj* | Traditional `3+2+2` Mogholi circle dance gradually accelerating per cycle into the high *Antara* spin |
| `07` | **دا زمونږ زېبا وطن** | *Da Zamoong Zeba Watan* | `4/4 Keherwa · 118 BPM` | *Pahari* | **Ustad Awal Mir** homeland anthem with open *Ma-Karj* (`C4`) pickup *Meend*, *Murki* turns & soaring *Sina* refrain |
| `08` | **نغمهٔ خيبر** | *Naghma-e-Khyber* | `Tintal Qata · 112 BPM` | *Bhairavi* | Classical Hujra suite: unaccompanied *Shakl* intro → *Astai* → 16th-note *Parandkari* → 3-fold *Seh / Tihai* |

> **3-State Accompaniment Switcher:** Toggle **`PURE SOLO`** (100% unplugged solo Rabab — default on boot!), **`+ MANGAY`** (full Hujra *Tang Takor* ensemble), or **`JAM DRUMS`** (mutes automated lead Rabab so you solo live over the *Mangay* groove!).

---

## 5. Expressive *Meend* Playability & Keyboard Controls

| Action / Control | Input |
|---|---|
| **Pluck 3D String / Fret** | Click or tap any 3D Rabab string over *Parda 1–4* or the inlaid *Sina* mother-of-pearl pips (`5, 7, 9, 12, 14`) |
| **Continuous 3D *Meend* Glide** | Pluck any 3D melody string and **drag horizontally along the neck (`X` axis)** to bend & slide pitch continuously |
| **3D *Shahbaz* Strum** | Hold pointer on a 3D string and **drag vertically across strings (`Y` axis)** (*OrbitControls* auto-locks) |
| **Sargam Ribbon *Meend* Drag** | Click and **drag across the 17 Sargam pads** (`Pe₀ D3 .. Pe₁ D5`) for smooth vocal *Meend* glides |
| **`AUTO SHATIR` Weaver** | Toggle **`AUTO SHATIR`** to weave subtle off-beat *Shatir* (`G4` / *Barchak* `D4`) *Parandkari* strokes after live notes |
| **Play 3D *Mangay* Pot** | Tap black rubber mouth (`DHUM`), painted terracotta belly (`TAK`), or rolled rim (`CHAP`) — always active! |
| **Play / Pause & Modes** | `Space` Play/Pause · `M` toggle `PURE SOLO` / `+ MANGAY` · `B` toggle Scrolling Tablature · `1–8` select Song `01–08` |
| **Play Active *Rag* Sargam** | Home row `A` `S` `D` `F` `G` `H` `J` `K` `L` `;` `'` (mapped cleanly across `D3..D5` in all 4 *Rags*!) |
| **Open Strings & *Mangay*** | `Q` (*Bam D3*) · `W` (*Miana G3*) · `E` (*Kata C4*) · `R` (*Shatir I G4*) · `T` (*Shatir II D4*) · `Z` `X` `C` *Mangay* |
| ***Riz* / *Krintan* Ornaments** | Hold `Shift` for *Riz* tremolo · Hold `Alt` (or Right-Click) for *Krintan* grace pull-off |

---

## 6. Local Development & Building `rabab.wasm` from Blood

### Serve the Zero-Build Web App Locally

`public/` uses native ES modules + Three.js `0.164.1` CDN `importmap` with zero bundler step required:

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

## 7. Documentation

- [`docs/BLUEPRINT.md`](docs/BLUEPRINT.md) — Hybrid Commuted Waveguide DSP, Open-Source Physics (`STK` / `FAUST` / `Elements` / `Rings`), HDR 3D Hujra & Scrolling Tablature Blueprint
- [`docs/TUNING_AND_REPERTOIRE.md`](docs/TUNING_AND_REPERTOIRE.md) — Real Solo Rabab Deconvolution (`327` Plucks), Concert & *Sim-e-Tarab* *Rag* Tunings, and 8-Piece Pukhtun Repertoire
- [`docs/SPEC.md`](docs/SPEC.md) — Pukhtun/Kabuli Rabab Organology, 3D Luthier Coordinates, *Mangay* Acoustics & Hujra Design Tokens

---

*Crafted by **141 Labs** — Preserving Pukhtun acoustic heritage through Zero-GC systems engineering, real-instrument spectral deconvolution & real-time 3D physical modeling.*

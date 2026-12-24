# GB Tracker

A music tracker for macOS that makes songs with the sound of the original Game Boy (DMG).

The app emulates the Game Boy audio hardware at the register level. A small sound driver reads
your patterns 59.73 times per second (the Game Boy frame rate) and writes the sound registers,
as a real Game Boy music engine does. Your song can use only the sounds the real hardware can make.

It is written in [Blood](https://github.com/anomalyco/blood), with a small C file for audio output.
The interface uses [IBM Plex Mono](https://github.com/IBM/plex) (SIL Open Font License, see
`assets/fonts/OFL.txt`).

![GB Tracker with the neon-chase example song open](docs/screenshot.png)

The whole app is **2.4 MB** (a 1.9 MB program and 0.4 MB of fonts), or 1.1 MB as a zip file.
It has no dependencies outside macOS.

## Build and run

You need macOS 15 or later on Apple Silicon, Xcode Command Line Tools, and the Blood toolchain
(`~/.blood/bin` on your `PATH`).

```sh
./scripts/bundle.sh                 # builds "build/GB Tracker.app"
open "build/GB Tracker.app"
```

## Install

Copy the app into your Applications folder:

```sh
./scripts/bundle.sh
cp -R "build/GB Tracker.app" /Applications/
```

Then open GB Tracker from Spotlight, Launchpad or Finder like any other app. To keep it in the
Dock, right-click its Dock icon while it runs and choose **Options > Keep in Dock**. To update,
run the same two commands again. To uninstall, move `/Applications/GB Tracker.app` to the Trash.

The build script signs the app ad hoc, so it runs on the Mac that built it. To run it on another
Mac, that Mac must allow it in **System Settings > Privacy & Security**.

To run the program directly:

```sh
blood build -o build/gbt
./build/gbt                          # opens the demo song
./build/gbt examples/effects-tour.gbt --play
```

## The window

| Area | What it does |
|---|---|
| Top bar | Play the song, loop the current pattern, stop. Set the speed, the octave for the keyboard, and the step (rows the cursor moves after each note). New, Open, Save, Export WAV. |
| Song order (left) | The list of patterns the song plays from top to bottom. Add, clone, move or remove positions, and change the pattern at a position. |
| Pattern (center) | 64 rows and 4 channels. Each channel has a note, an instrument and an effect. The scopes show each channel's output. Click **On** to mute a channel. |
| Instruments (right) | 15 instruments, the instrument editor and the wave editor. |

## Keyboard

| Key | Action |
|---|---|
| `Z` to `M`, `Q` to `P` | Play and enter notes (two octaves, like a piano) |
| `1` | Note off |
| `[` and `]` | Octave down and up |
| `-` and `=` | Previous and next instrument |
| Arrow keys | Move the cursor. Shift+Up and Shift+Down move 16 rows. |
| `Option+Up`, `Option+Down` | Jump to the top or bottom row (also `Home` and `End`) |
| `Tab`, `Shift+Tab` | Next and previous channel |
| `Delete` | Clear the field under the cursor |
| `Space` | Play or stop the song |
| `Enter` | Loop the current pattern. `Shift+Enter` plays from the cursor row. |
| `Esc` | Stop |
| `?` | Open or close the help screen. It explains every feature. |
| `Cmd+S`, `Cmd+Shift+S`, `Cmd+O`, `Cmd+N` | Save, save as, open, new |
| `Cmd+E` | Export a WAV file |
| `Cmd+C`, `Cmd+V` | Copy the pattern, paste it into the current pattern |
| `Shift+[`, `Shift+]` | Move the note under the cursor down or up one octave |
| `Cmd+Up`, `Cmd+Down` | Move all notes of the current channel by a semitone |
| `Cmd+Shift+Up`, `Cmd+Shift+Down` | Move all notes of the current channel by an octave |
| `Cmd+Left`, `Cmd+Right` | Previous and next order position |

In the instrument column, type a number from 1 to 15. In the effect column, type the effect
letter and then two hex digits.

## The four channels

| Channel | Hardware | Sound |
|---|---|---|
| 1 Pulse 1 | Square wave with 4 duty cycles, volume envelope, length counter and pitch sweep | Leads, chords, laser effects |
| 2 Pulse 2 | The same, with no sweep | Harmony, echo, arpeggios |
| 3 Wave | 32 samples of 4 bits from wave RAM, volume 100 %, 50 % or 25 % | Bass, flutes, custom tones |
| 4 Noise | 15-bit or 7-bit LFSR noise with a volume envelope | Drums, hi-hats, explosions |

Any instrument can play on any channel. Each channel reads the settings for its own type.

## Effects

| Effect | Meaning |
|---|---|
| `0xy` | Arpeggio: cycle the note, +x and +y semitones every tick |
| `1xx` | Slide the pitch up by xx each tick |
| `2xx` | Slide the pitch down by xx each tick |
| `3xx` | Glide to the new note at speed xx |
| `4xy` | Vibrato with speed x and depth y |
| `5xx` | Master volume (NR50): left x, right y, each 0 to 7 |
| `8xx` | Panning (NR51): bits 7-4 left, bits 3-0 right |
| `9xx` | Duty cycle 0 to 3 (pulse channels) |
| `Bxx` | Jump to order position xx (decimal) |
| `Cxx` | Set the volume 0 to F (restarts the note on pulse and noise) |
| `Dxx` | Go to the next pattern and start at row xx (decimal) |
| `Exx` | Cut the note after xx ticks |
| `Fxx` | Speed: ticks per row, 1 to 31 |

## How the emulation works

- `src/apu.blood` emulates the DMG APU: the duty patterns, the 11-bit period timers, the frame
  sequencer (length at 256 Hz, sweep at 128 Hz, envelopes at 64 Hz), the 15/7-bit LFSR, the
  wave channel (including the hardware quirk that the first sample after a trigger is sample 1),
  the DACs, NR50/NR51 mixing and the high-pass filter of the output capacitor.
- The APU counts time in T-cycles of the 4 194 304 Hz clock. For each 48 kHz output sample it
  integrates the exact area under every channel's waveform. This keeps the hard edges of the
  hardware without the aliasing of point sampling.
- `src/player.blood` is the sound driver. It writes the registers the way a real driver does:
  for example, it keeps the DACs on, mutes a note with volume 0, and turns the wave DAC off to
  load a new wave table.
- `native/gbt_audio.c` sends the rendered audio to Core Audio through a lock-free ring buffer.

## Example songs

Open these with `Cmd+O`. Each song has its own instruments and wave tables.

| File | What it shows |
|---|---|
| `examples/demo.gbt` | The song the app opens with. Open it to get the demo back. |
| `examples/neon-chase.gbt` | Fast action track: arpeggio chords, glides, vibrato, duty changes, a riser, a volume fade-in. |
| `examples/lunar-lullaby.gbt` | Slow and spacious: swelling pads, stereo bells (panning), echo, a fade-out. |
| `examples/circuit-funk.gbt` | Slap bass with note cuts, a "wah" lead from duty changes, accented hi-hats, a vowel-wave solo. |
| `examples/core-meltdown.gbt` | Boss battle: siren, stutter gate, lasers, diminished arpeggios, speed changes, an early pattern break. |
| `examples/sound-fx-lab.gbt` | Game sound effects: coin, jump, laser, power-up, siren, teleport, explosion, 1-up. |
| `examples/effects-tour.gbt` | A short tour of the main effects. |

`scripts/make_examples.py` writes the songs above (not `demo.gbt` or `effects-tour.gbt`).
`./build/gbt --write-demo examples/demo.gbt` writes the demo song.

## Files

Songs are saved as `.gbt` text files. A song file holds the patterns, the order, all 15
instruments with their names, and all 16 wave tables. WAV exports are 16-bit stereo at 48 kHz.

## Tests and diagnostics

```sh
blood test src/              # emulation, driver, editor and file tests
blood check && blood lint
./build/gbt --audio-check    # plays 3 s through the audio device and reports the result
./build/gbt --export demo out.wav
```

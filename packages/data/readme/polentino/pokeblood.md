# pokeblood

Pokémon Red in [Blood](https://github.com/anomalyco/blood), compiled to WebAssembly. The source is a translation
of [pret/pokered](https://github.com/pret/pokered) at `1982c0c`.

## Play

### Online

Go to https://polentino.github.io/pokeblood/ & enjoy :tada:

### Offline

```sh
blood run dev.main -- build
blood run dev.main -- serve
```

Open http://127.0.0.1:8000. The browser keeps your save.

To play on a phone in the same network, use `share` in place of `serve` and open `http://ADDRESS:8000` on the phone. On
a Mac, `ipconfig getifaddr en0` prints the address. Anyone in the network can open the page while `share` runs.

`build` needs a Clang and a `wasm-ld` that support wasm32. On a Mac, `brew install llvm lld` installs both. If they are
not in Homebrew's folder, set `BLOOD_CC` and `BLOOD_WASM_LD` to their paths.

## What is where

| Path            | Contents                                                                                                                               |
|-----------------|----------------------------------------------------------------------------------------------------------------------------------------|
| `src/machine/`  | The Game Boy's registers, memory, video, sound and scheduler                                                                           |
| `src/web/`      | The page around the game, and the functions the browser calls                                                                          |
| `src/game/`     | The translated game, with one file per pokered assembly file and one function per routine. `translate` generates it, so do not edit it |
| `tools/dev/`    | The `build`, `serve`, `share` and `translate` commands                                                                                 |
| `tools/verify/` | The comparison with the original ROM                                                                                                   |
| `web/`          | The HTML, the JavaScript and the console photo                                                                                         |

In `src/web/`, `page.blood` lays out, draws and animates the page, and handles taps. `ink.blood` draws shapes,
`letters.blood` writes with the game's font, and `jpeg.blood` decodes the photo. `exports.blood` lists the functions the
browser calls.

The page is one canvas, and Blood draws every pixel in it. Browsers give taps, keys, sound and files only to JavaScript,
so `web/main.js` passes them on to Blood.

`web/console.jpg` is a [photo from Smash Jump](https://www.smashjump.com/wp-content/uploads/2025/02/57.jpeg), cropped
and straightened.

## How the translation works

Each routine is a function that matches on `g.pc`. Each arm of the match is a stretch of code that the game enters only
at the top. Arms are named after the original labels.

A call pushes a return address on the game's own stack and goes back to `dispatch`. Blood's own calls would not work
here, because the game edits that stack. It also has to pause at the end of every frame, often in the middle of a
routine.

`g.tick(n)` counts CPU cycles. Random numbers and screen effects depend on that count.

`src/game/overread.blood` holds the original machine code as plain bytes. Nothing runs it. The game reads past the end
of some tables and expects to find those bytes.

## Regenerate

`translate` assembles the original ROM twice, so it needs `make`, a C compiler and [rgbds](https://rgbds.gbdev.io)
1.0.4. It stops if the ROM does not match pret's published hash.

```sh
git clone https://github.com/pret/pokered reference/pokered
git -C reference/pokered checkout 1982c0c
blood run dev.main -- translate RGBDS_DIR
```

Leave out `RGBDS_DIR` if rgbds is on your `PATH`.

## Test

```sh
blood test
blood run --release verify.main
```

`verify` needs the files that `translate` leaves in `.work/`. It runs the translation next to a separate interpreter
that plays the original ROM, and compares the whole console after every frame. This takes about 45 seconds on eight
cores. To try a different set of scenarios, add a number, as in `blood run --release verify.main -- 5000`.

Scenarios start from random progress. Some of them are states that the real game can never reach, and the original
crashes there too. `verify` reports these as `no translated code at …`. Check the address before you dismiss one,
because a missed routine gives the same message.

`verify` cannot find mistakes in `src/machine/`, because both sides use it. `tools/verify/screens.txt` covers part of
that gap with hashes of 226 screens, from power-on to Pallet Town. When they were recorded, 203 of them
matched [PyBoy](https://github.com/Baekalfen/PyBoy) exactly.

## Limits

- The game does not support link cable play. It acts as if no cable is plugged in.
- Glitches that run code from RAM stop the game.
- The picture has the original four shades of grey. The game does not support Super Game Boy borders and colours.

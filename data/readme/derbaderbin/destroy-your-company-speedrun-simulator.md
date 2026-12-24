# Destroy your company Speedrun Simulator

A parody browser game written in [Blood](https://github.com/anomalyco/blood) 0.0.21.

You are the founder of **Helikey**, a fictional AI reseller. The run starts at a hyped launch and ends when the company collapses. Categories are Tutorial, Any%, and 100%. The live timer, splits, golds, medals, and personal bests follow speedrun rules. The real-world gap is labeled **Real life: 2h 02m 38s**. Beating that clock is automatic; the medals and personal bests are the race.

This is a parody. It is not affiliated with anyone mentioned in the short Inspired by note. Everything in the game is made up.

## Play

Hosted build: https://derbaderbin.github.io/destroy-your-company-speedrun-simulator/

- Tap or click a category. Tutorial is the guided incident route.
- Keyboard: `1`/`Enter` Tutorial, `2` Any%, `3` 100%, `A`/`B`/`C`/`D` choices, Space skill, `R` reset, `M` mute, `Esc` title.
- Personal bests save in `localStorage`.

## Blood version

Pinned to **Blood 0.0.21** (`toolchain: "0.0.21"` in `package.blood`). Linux needs glibc 2.27+ and Clang 16+. Wasm needs `wasm-ld`.

```sh
curl -fsSL -o /tmp/install.sh https://raw.githubusercontent.com/anomalyco/blood/HEAD/tools/install/install.sh
sh /tmp/install.sh --version 0.0.21
export PATH="$HOME/.blood/bin:$PATH"
blood --version   # blood 0.0.21
```

## Build, test, run

```sh
blood check
blood test
blood lint
python3 scripts/make_og.py
sh scripts/build.sh
```

`scripts/build.sh` writes a static site to `dist/`. Serve it under the Pages subpath:

```sh
mkdir -p /tmp/pages/destroy-your-company-speedrun-simulator
cp -a dist/. /tmp/pages/destroy-your-company-speedrun-simulator/
python3 -m http.server 8080 --directory /tmp/pages
# open http://127.0.0.1:8080/destroy-your-company-speedrun-simulator/
```

## What is Blood

Game state, rules, timing, scoring, content, software rendering, font, and sound synthesis are Blood, compiled to `game.wasm`. `web/host.js` only loads the module, blits the framebuffer, and forwards pointer, keyboard, time, `localStorage`, clipboard, and Web Audio.

## Hosting

`.github/workflows/pages.yml` installs Blood 0.0.21, runs check/test/lint, builds the wasm, and deploys `dist/` to GitHub Pages from `main`. Building Blood in CI is the source of truth; the wasm is not committed. Pages must be enabled separately. All asset paths are relative so they work under `/destroy-your-company-speedrun-simulator/`.

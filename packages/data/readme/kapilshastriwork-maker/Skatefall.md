# Snow Bail

A one-screen, pass-and-play browser game: **one skater on a keyboard vs one thrower on a mouse** in a snowy half-pipe. Each player skates one 60-second round while the other throws snowballs, then you swap seats. Highest skating score wins.

Built with [Blood](https://github.com/anomalyco/blood) **0.0.22** and compiled to WebAssembly. No game engine, no JavaScript libraries — the simulation, rules and software renderer are all Blood; `web/index.html` is a thin host that copies the pixel buffer to a canvas and forwards input.

> **Desktop only.** Snow Bail needs a physical keyboard and mouse. Phones and tablets show a short "play this on a computer" message instead of the game; there are no touch controls.

## Play

Play it at **<https://kapilshastriwork-maker.github.io/Skatefall/>**.

The game is hosted on GitHub Pages from the `web/` folder (see [Deploying](#deploying)). Every push to `main` publishes it with `.github/workflows/pages.yml`; the site lives under the repository subpath (`/Skatefall/`), and all asset paths are relative so it works there.

## How a match works

1. **Title screen** — controls for both players. Press `Space` or click to start.
2. **Round 1** — Player 1 skates on the keyboard while Player 2 throws snowballs with the mouse.
3. **Swap seats** — Player 1 takes the mouse, Player 2 takes the keyboard.
4. **Round 2** — Player 2 skates, Player 1 throws.
5. **Results** — both scores, the winner (or a tie) and near-miss counts. `Space` or a click starts an instant rematch with everything reset.

- Each round lasts **60 seconds** or ends on the **third fall**.
- A **fall** is either a bad landing or getting knocked down by a hard snowball to the head or torso — both cost one of your 3 lives and reset your combo.
- The higher skating score after both players have skated wins.

### Scoring

- **Tricks:** a landed flip scores 300 per full 360 rotation, a completed 360 spin scores 200; both are multiplied by your current combo (up to x5). Every landed trick raises the combo by 1.
- **Combo reset:** any fall resets the combo to x1 (the points you already earned are kept).
- **Near miss:** a snowball that passes close to your drawn rider without hitting pays a flat **+150** once per snowball. Crouching, flipping or turning edge-on in a 360 spin really changes your silhouette, so those moves can dodge — and earn the bonus.
- **Wobble vs knockdown:** a weak hit (slow throw) or any hit on an arm/leg makes you wobble and recover; a hard head or torso hit knocks you down.

## Controls

| | Skater (keyboard) | Thrower (mouse) |
|---|---|---|
| Move / aim | `←` / `→` (or `A` / `D`) lean; in the air they **flip** (full rotations count, release aligned to land) | Drag and release to throw; a dotted arc previews the shot |
| Crouch / pump | `↓` / `S` crouch; stand up in the bottom of the pipe to pump (from rest this pushes off) | — |
| Hop / spin | `Space` ollie · `X` 360 spin (landing mid-spin bails) | — |
| Snowball | — | `Q` switch the thrower between the left and right snow bank (6 s cooldown) |
| Both | `P` pause / resume (the game also pauses automatically when the tab loses focus) | `Space` or click confirms Title / Swap / Results screens · `R` returns to the title |

> `B` is an undocumented testing key that forces a bail (it counts as a fall).

## Build from source

Requirements:

- **Blood 0.0.22** (`blood 0.0.22`, commit `#bf91a928`, store vintage `#97d9c993`) on your `PATH`
- **LLVM / Clang 23.1.7** with `wasm-ld` for the `wasm32-unknown-unknown` target on your `PATH`
- **Node.js** (optional, only for the stress test) and Python or any static file server for local testing

From the repository root:

```powershell
blood check
blood test --engine vm
blood lint
blood build snow_bail.main.root --target wasm32-unknown-unknown --emit cdylib -o web/game.wasm
```

`blood test --engine vm` runs the pure-logic tests in Blood's VM (the native test lane needs MSVC/Windows SDK libraries). The prebuilt `web/game.wasm` is committed so `web/` is directly hostable, but rebuild it after any `src/` change.

Run locally:

```powershell
python -m http.server 8000 --directory web
# open http://localhost:8000/
```

Long stress test (loads `web/game.wasm` directly in Node, no dependencies):

```powershell
node scripts/stress.mjs
```

## Deploying

`.github/workflows/pages.yml` deploys the `web/` folder to GitHub Pages on every push to `main` (or manually via **Run workflow**):

1. In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions** (required once; the default `GITHUB_TOKEN` cannot enable Pages by itself).
2. Push to `main` (or re-run the workflow). The workflow uploads `web/` and deploys it at <https://kapilshastriwork-maker.github.io/Skatefall/>.

Because `web/index.html` loads `./game.wasm` relatively, the game works from any subpath (the repository is `Skatefall` with a capital `S`, and the Pages URL matches it).

## Project layout

```
src/            Blood source (simulation, rules, renderer, wasm exports, tests)
web/            Static site: index.html + built game.wasm
scripts/        Node stress test
.github/        GitHub Actions Pages workflow
PLAN.md / AGENTS.md  Build plan and contributor notes
```

- `src/tuning.blood` — every gameplay tuning value in one file
- `src/physics.blood`, `ragdoll.blood`, `pipe.blood`, `board.blood` — 2D Verlet physics, ragdoll, half-pipe shape, skateboard
- `src/skater.blood`, `score.blood` — riding, pump, ollie, flips, 360 spin, landing checks, wobble, trick scoring
- `src/snowball.blood` — thrower, drag/cooldown, snowball flight, swept collision against the drawn rider, snow bursts, near-miss detection
- `src/game.blood` — pure match loop: title, 60 s / 3-fall rounds, swap seats, pause, results, rematch
- `src/render.blood`, `main.blood` — software pixel renderer and the wasm exports used by the page

## Built with

- **Blood 0.0.22** — the whole game (logic + software renderer) is written in Blood and compiled to WebAssembly (`wasm32-unknown-unknown`, `cdylib`).
- **LLVM 23.1.7** — `wasm-ld` / Clang toolchain for the wasm build.
- No external runtime dependencies: `game.wasm` imports nothing.

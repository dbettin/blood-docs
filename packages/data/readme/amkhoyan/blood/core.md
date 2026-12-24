# Nardi

Long nardi (նարդի) written in [Blood](https://github.com/anomalyco/blood). Play it in a terminal or in a browser, against an easy or a hard computer, or with a friend on the same screen. It speaks Armenian and English, and the computer teases you in Armenian.

![The game in a browser](docs/browser.png)

![The game in a terminal](docs/terminal.png)

## Play in a terminal

Install Blood on Linux or macOS:

```sh
curl -fsSLO https://github.com/anomalyco/blood/raw/HEAD/tools/install/install.sh && sh install.sh
export PATH="$HOME/.blood/bin:$PATH"
```

Then, in this folder:

```sh
blood pkg fetch
blood build nardi.terminal.main -o nardi
./nardi
```

The window must be at least 80 by 23 characters. Choose with the arrows and play with Enter, or click. U undoes, M goes to the menu, L changes the language, T turns the teasing on or off, Q quits.

## Play in a browser

This build also needs Clang and `wasm-ld` (the `clang` and `lld` packages on Ubuntu).

```sh
sh web/build.sh
python3 -m http.server -d web/dist
```

Open http://localhost:8000. Click or tap a checker, then a green spot. `web/dist` is a plain static site, so any web host can serve it.

## Rules

Each player has 15 checkers on one point, called the head. Both move the same way around the board. Bring all of yours to your last six points, then bear them off. The first to bear off all 15 wins.

- You can't land on a point that holds an opposing checker. Nothing is ever hit.
- One checker may leave the head each turn. On your first turn, a 3-3, 4-4 or 6-6 lets two leave.
- A double is played four times.
- You must play both dice if you can. If only one can be played, it must be the larger when there is a choice.
- You can't block six points in a row unless an opposing checker is already ahead of the block. This is checked after every single move, not only at the end of a turn.
- A win is 1 point (oyn), or 2 (mars) if the loser has borne off nothing. The winner starts the next game.

House rules differ. These follow the [Nardy Union](https://nardyunion.com/en/rules) and [Wikipedia](https://en.wikipedia.org/wiki/Long_Nardy), without the last turn that some rules give the second player for a draw.

## The code

All the text is in `core/words.blood`, Armenian and English side by side. The computer's teasing and the roll names are in `core/taunts.blood`, where the comments say which lines were found in Armenian writing and which were made up for the game.

| Folder | What it holds |
| --- | --- |
| `core` | The rules, the computer player and the state of a match. Both versions use it. |
| `terminal` | The terminal screen, built with Blood's `tui` package. |
| `web` | The browser screen, built with Blood's `ui` package and compiled to WebAssembly. |

`blood check` checks the code and `blood test` runs the tests, which include whole games played at random and by the computer.

`web/wasm_shims.c` supplies a few functions that Blood 0.0.21 leaves out when it links for WebAssembly. A later Blood may not need it.

## Credits

`web/exports.blood` is adapted from Blood's own UI preview tool, and the browser build copies Blood's JavaScript host files. Both are under Blood's MIT license, in `web/page/LICENSE-blood`.

# bloodsweeper

![Demo: a huge eye wakes up in a sea of blood, then somebody clicks a drop and blood floods the screen](docs/demo.gif)

Minesweeper with a no-guess assist, written in [Blood](https://github.com/anomalyco/blood), interface
included. **Play: https://cleto.dev/bloodsweeper/**

It is the sequel to [minebender](https://github.com/luiscleto/minebender), the same game in Bend 2.
Mines are drops of blood and flags are bandages. Red always means blood: nothing safe is drawn in it.
Hit a drop and it all comes out.

## The show

Something is watching you play. It only knows what you can see, so it won't give a drop away. Each loss
opens another eye.

The ray tracer, both fluid simulations, the camera and every sound are Blood too, running on your
processor in a worker. Stir the blood with the mouse, or shake the window. Sound is off until you turn it
on, effects can be switched off, and with reduced motion they start off.

## The assist

Press it when you are stuck. If no hidden cell is provably dry from what you can see (the numbers and
the drop count), it opens a dry one, so no game needs a guess. If one could be deduced, you lose, and
that cell is shown. Bandages don't count as knowledge.

## What is where

| | |
|---|---|
| `game/` | the rules, the solver, and the laws they must obey (`laws_tests.blood`) |
| `play/` | input, clock, levels, statistics |
| `app/` | everything on screen, and what the browser calls |
| `gore/` | the show: ray tracer, fluids, director, synthesiser |
| `docs/` | the page: a little HTML and JavaScript, and what `build.sh` compiles |

`game/` and `play/` declare `caps: []`, so the compiler refuses them any clock, file, network or
randomness. The solver takes a `Knowledge`, never a `Game`, so it can't peek at the drops.

## Checked, not proven

minebender's laws are *proven* in Bend, for every board. Here the same laws are *tested*:

- in every game on five small boards, up to 4 by 3, by walking every reachable state (`verify`'s
  model checker). On 3 by 2 and 4 by 2 that includes every bandage and chord.
- in random games on boards up to 20 cells, against a brute-force list of every possible layout
- by the solver playing 60 full games, which it must always win

That is strong evidence, not a proof for all boards.

## Building

Needs Blood 0.0.19, `wasm-ld` (package `lld`) and `patch`.

```sh
./check.sh   # types, lint, laws, app logic, the show
./build.sh   # compiles to WebAssembly and fills docs/
python3 -m http.server -d docs
```

`NOTES.md` has the decisions, the limits, and what to know about Blood 0.0.19.

## License

MIT (see `LICENSE`). `docs/blood/` is Blood's web host, slightly patched (`tools/host.patch`).
It and `docs/gore/` hold compiler output that includes parts of Blood's runtime and standard library: MIT, see
`docs/blood/LICENSE`. The fonts are [OpenMono](https://github.com/anomalyco/openmono) and
[Anton](https://github.com/googlefonts/AntonFont), under the SIL Open Font License
(`docs/fonts/OFL-*.txt`).

A fan project, not affiliated with Anomaly.

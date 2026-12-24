# Santa vs Everybody

**Play it: [santa-vs-everybody.vercel.app](https://santa-vs-everybody.vercel.app)**, on a computer or a phone.

[![Santa vs Everybody](web/card.jpg)](https://santa-vs-everybody.vercel.app)

A 3D brawl in a square ring, written in [Blood](https://github.com/anomalyco/blood). Santa has laced up a pair of green gloves, and three opponents are waiting in the snow: two elves stacked on each other's shoulders, a reindeer on its hind legs, and, last and worst, two kids who throw his own presents at him.

Every fifth hit puts the other one on the floor, and Santa steps back while they get up. At nothing it is a knockout: over the ropes and into the snow, or into them and back. The kids are the exception to the blood: they never bleed, never leave the ring, and when they lose they sit down and wave a white flag.

After each fight, the knockout and your best run of hits are there as two short upright videos to keep or share.

## Playing

| | |
|---|---|
| WASD or arrows | move; the camera stays on the other one, so left and right circle him |
| J, K, or the mouse buttons | left and right. Left then right makes a combination |
| hold J or K | hook, uppercut |
| L or Shift | block |
| space and a direction | roll: nothing can touch you for a moment |
| I or E | throw a present, when the meter is green |
| Escape, R | menu, restart the fight |
| N, M | music (in the lobby and between fights), all sound |

Big blows come with a big wind-up, and light punches do not stop them. Block, or roll out of the way, then hit back: it counts for more. A charge can be blocked, but it shoves Santa back. On a phone there is a stick on the left and buttons on the right, and once the meter is green some punches throw a present by themselves.

## What Blood does

The fighters and their poses, the hits, the ragdolls, the blood, the computer's side, every 3D model, the crowd, the camera, the sound effects and the music in the lobby are Blood, compiled to WebAssembly. The game uses no image or model files, and the only sound files are the voices, made with ElevenLabs. `web/host.js` does what only a browser can: WebGL calls, playing sound, reading keys, writing the score. `web/intro.js` stages the scene before each level, `web/replay.js` makes the two videos. `web/glsl` holds the shaders.

| | |
|---|---|
| `core/arena.blood` | the ring, the stands, the neighbourhood |
| `core/pose.blood` | stances, and the elbows and knees that follow from them |
| `core/fight.blood` | moves, hits, knockdowns, blood, camera |
| `core/mind.blood` | how each opponent thinks, and a Santa that plays by itself |
| `core/rag.blood` | bodies that have been let go |
| `core/shape.blood` | the models, built from nine shapes |
| `core/sound.blood` | sound effects, and Jingle Bells (James Pierpont, 1857) |
| `core/fight_tests.blood` | tests of the rules, one of which wins a whole run |

## Build

Blood 0.0.19, and a recent `clang` and `lld`:

```bash
blood test --release
./build.sh   # dist/index.html, one file
```

The other one: [Bloody Santa](https://github.com/nathanqueme/bloody-santa).

MIT licence.

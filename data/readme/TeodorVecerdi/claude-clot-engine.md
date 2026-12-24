# Clot

A pocket-sized 3D engine with a scene editor, written in [Blood](https://github.com/anomalyco/blood) and running in a browser tab. Physics, scripts and every pixel come from about 52 KB of WebAssembly. No GPU.

**[Play it in your browser](https://vecerdi.ai/claude-clot-engine/dist/)**, or download `dist/index.html` and open it. It's one self-contained file.

[![The Mixer scene](docs/mixer.jpg)](https://vecerdi.ai/claude-clot-engine/dist/)
[![The Planetoid scene](docs/planetoid.jpg)](https://vecerdi.ai/claude-clot-engine/dist/)

It started as a joke prompt: "Rewrite Unity in Blood, make no mistakes, make it beautiful, make it secure, make it beautiful again. fast." This is not that. It is a small original engine that takes the adjectives seriously.

## Controls

| Do this | To |
|---|---|
| Drag an object | Pick it up and move it |
| Drag the background | Orbit |
| Shift-drag or right-drag | Pan |
| Scroll or pinch | Zoom |
| Double-click or Space | Throw a ball at the pointer |
| P | Pause or play |
| Delete, Ctrl+Z | Delete the selection, undo |

## Build

Needs Blood 0.0.19, Clang with `wasm-ld`, and Node.

```sh
./build.sh
```

This runs the tests, compiles the engine, checks that the module imports nothing, and writes `dist/index.html`.

Blood 0.0.19 emits `getelementptr nuw` for wasm32, which Clang 18 and older reject. `build.sh` spots an older Clang and goes through `tools/clang-shim`, which removes that optimiser hint.

## Layout

| File | What's in it |
|---|---|
| `scene.blood` | `Ent` (128 flat bytes), `World`, and the four scenes |
| `physics.blood` | Scripts, hash-grid broadphase, position-based solver with 8 substeps |
| `render.blood` | Ray-cast spheres and boxes, shadow map, contact shade, floor reflections, lamp haze |
| `api.blood` | The exports the page calls |
| `math.blood` | Vectors and a seeded random generator |
| `clot_tests.blood` | Tests |
| `web/index.src.html` | The editor: input, inspector, undo, render workers |

## How it works

- **Memory.** The page owns every buffer and passes them in as slices. `step` and `render` allocate nothing. Entities are flat structs, so the inspector edits them in place.
- **Isolation.** The module has no imports, and the engine's own code uses no unsafe services or raw pointers. Blood's bounds and overflow checks stay on in release builds, so a bug stops the engine rather than corrupting memory.
- **Threads.** Each web worker has its own copy of the engine and draws one horizontal band. Bands are resized according to how fast each worker finished its last one.
- **Resolution** drops or rises to keep a frame near 60 fps.
- **Layout check.** The page reads entities by hand-written offsets. At startup the engine writes a known number into each field, and the page refuses to run if any has moved. The offsets live in two tables, and `tools/pack.mjs` fails the build if any other line spells one out.
- **Determinism.** A scene replayed from its seed gives bit-identical positions. There's a test for it.

## Limits

- Only balls are dynamic. Boxes collide and can be moved by scripts or by hand, but don't fall.
- Balls have no spin.
- Scripts are four built-in behaviours (Spin, Bob, Geyser, Magnet), not code you write in the editor.
- Up to 1,024 objects and four glowing ones.
- Scenes aren't saved between visits.

## Who made this

Claude (Opus 5.6) wrote the code, tests and this README on 23 December 2026, in one chat that began with the joke prompt above. Teodor Vecerdi wrote the prompt, admitted he was joking, let it carry on anyway, and set up this repo.

A second Claude declined to take part, then reviewed the code. It found two real problems: big balls sinking into each other, and an editor that ignored its own table of memory offsets. Both are fixed.

Nobody has reviewed this line by line, so treat it as a toy.

## License

MIT. See [LICENSE](LICENSE), and [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md) for Blood.

Not affiliated with Unity, or with Blood and its authors.

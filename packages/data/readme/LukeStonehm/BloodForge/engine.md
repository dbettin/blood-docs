# BloodForge

BloodForge is a code-first 2D game engine for [Blood](https://github.com/anomalyco/blood). Write your game as a Blood struct, update it at a fixed rate and draw to a Vulkan canvas. The same game can run in a window or render offscreen for tests.

## Start a game

With the [Linux build tools](#install-on-linux) installed, run these commands from the repository root:

```sh
make new GAME=firefly
make run GAME=firefly
```

This creates `games/firefly/main.blood` and `games/firefly/package.blood`. Edit `main.blood` and rerun the second command to see your changes. The starter uses shapes and synthesized sound, so you can begin without asset files. To choose another name, replace `firefly` in both commands.

- **New to Blood?** Follow the [first change](docs/guide.md#your-first-change) or the [Unity-to-Blood guide](docs/guide.md#from-unity-to-blood).
- **Already have a project?** [Add `forge` as a local or Git dependency](docs/guide.md#use-the-engine-in-a-separate-repository).

## How the engine works

Your game implements [`forge.Game`](engine/runtime.blood). Start it with `forge.run(config, move game)` or pass `move assets` as a third argument. The engine calls two methods:

| Method | When it runs | What goes here |
| --- | --- | --- |
| `update` | Once per simulation tick, 120 times per second by default | Read `tick.input`, advance state using `tick.dt` and trigger sounds. |
| `draw` | Once per rendered frame | Interpolate positions with `alpha` and draw the world and interface to `forge.Canvas`. |

The reusable [`forge` package](engine) includes:

- **Rendering:** [sprites, shapes and text](engine/canvas.blood), [texture atlases and animation](docs/guide.md#load-sprites-and-animate-them), [2D cameras](engine/camera.blood) and [particles](engine/particles.blood). A logical canvas keeps drawing and mouse coordinates aligned as the window resizes.
- **Scenes and collision:** [sprite scenes and entity handles](engine/scene.blood), plus [swept tile collisions](engine/physics.blood) with sliding and one-way platforms.
- **Input and replay:** [keyboard, mouse and gamepad state](engine/input.blood) with [tick-by-tick recording and playback](docs/guide.md#record-a-run).
- **Audio:** a [32-voice stereo mixer](engine/audio.blood) for PCM WAV samples and synthesized tones.

The [SDL3 host](engine/native/platform.c) and [Vulkan renderer](engine/native/vk_backend.c) are written in C. The renderer also supports [perspective-correct textured triangles](engine/mesh.blood). See the [3D notes](docs/guide.md#the-path-to-3d) for current limits, including the lack of a depth buffer.

## Examples

| Example | What to explore | Run from the repository root |
| --- | --- | --- |
| [First Light](examples/hello/main.blood) | Click to move a bouncing light. The game loop, input and sound fit in one file. | `make hello` |
| [Prism](examples/prism/main.blood) | Drag to rotate a projected mesh under a 2D overlay. Space toggles automatic rotation. | `make run GAME=prism` |
| [Emberline](examples/emberline/README.md) | Explore animation, tile collisions, checkpoints and replay in a platformer. Includes Windows build instructions. | `make run GAME=emberline` |

## Install on Linux

Install Git, GNU Make, Clang 16 or newer, SDL3 development files, Vulkan headers, the Vulkan loader and a driver for your GPU. On Arch or EndeavourOS with a working graphics driver:

```sh
sudo pacman -S --needed git make clang curl sdl3 vulkan-headers vulkan-icd-loader
```

The workspace pins [Blood 0.0.19](https://github.com/anomalyco/blood/tree/v0.0.19/docs/guide). To install it with the upstream installer:

```sh
curl -fsSLo install-blood.sh https://raw.githubusercontent.com/anomalyco/blood/v0.0.19/tools/install/install.sh
sh install-blood.sh --version 0.0.19
export PATH="$HOME/.blood/bin:$PATH"
blood --version
```

Make adds `~/.blood/bin` to its own path and fetches the `math` and `image` packages pinned in [package.lock](package.lock). Compiled shaders ship with the engine. After editing GLSL, run `make shaders` with `glslc` installed (`shaderc` on Arch).

## Run, test and package

Use `GAME` to select a project and `ARGS` to pass runtime options. For the game created above:

```sh
make run GAME=firefly ARGS='--help'
make run GAME=firefly ARGS='--fullscreen --integer-scale'
make run GAME=firefly ARGS='--headless --frames 120 --capture build/frame.png'
make release GAME=firefly
```

In a window, **F1** toggles statistics, **F11** toggles fullscreen and **F12** saves a screenshot. Headless mode advances one tick per frame with no window or audio device. It still needs a Vulkan driver.

`make release GAME=firefly` puts an optimized Linux executable, license notices and any files from `games/firefly/assets/` in `build/release/firefly/`. Keep the directory together. The target system needs SDL3, the Vulkan loader and a driver.

| Command | Purpose |
| --- | --- |
| `make check` | Check Blood code, lint the workspace and check native C warnings. |
| `make test` | Run CPU tests without a display or GPU. |
| `make verify` | Also exercise Vulkan readback, render the examples and compare replay captures. |
| `make clean` | Remove the generated `build/` directory, including release packages and captures. |
| `make help` | List build targets. |

For software Vulkan, point `VK_DRIVER_FILES` at your lavapipe manifest, for example `VK_DRIVER_FILES=/usr/share/vulkan/icd.d/lvp_icd.json make verify`. See [testing your game](docs/guide.md#test-your-game) and [troubleshooting](docs/guide.md#troubleshooting).

[Continuous integration](https://github.com/LukeStonehm/BloodForge/actions/workflows/ci.yml) runs `make verify` with software Vulkan on pull requests and pushes to `master`. It also cross-compiles Windows x64 object files, rebuilds the shaders and checks that the packaged Linux game renders the same frame as the development build. A maintainer must approve runs from outside contributors’ forks.

## License

BloodForge and its bundled examples use the [GNU Lesser General Public License, version 3 only](LICENSE) (`LGPL-3.0-only`). It incorporates the [GNU GPLv3 terms](licenses/GPL-3.0.txt).

If you distribute a game linked with BloodForge, review [LGPLv3 section 4](https://www.gnu.org/licenses/lgpl-3.0.en.html#section4) for notice, source and relinking requirements. The Linux `make release` target leaves source distribution to you.

The Blood runtime, `math` and `image` retain their [MIT license](licenses/blood/LICENSE) and [third-party notices](licenses/blood/THIRD-PARTY-NOTICES.md).

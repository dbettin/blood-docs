# Blood Tank

![Blood pours over the word BLOOD while the Blood mascot stands on top](docs/screenshot.jpg)

*A frame from the Mac preview, which runs the same Blood code as the PS5.*

**[Read the write-up](https://sudolabs.nz/blog/blood-tank-blood-lang-on-ps5)**, with a video of it running on a PS5.

A PS5 full of blood. Tilt the controller and it sloshes. The physics, graphics and sound are written in [Blood](https://github.com/anomalyco/blood)
and run live on the console's CPU: 14,000 particles at 60 fps, with no GPU rendering. The blood's shape is worked out at 960×540, then lit at full 1080p.

About 420 lines of C open the screen, controller and speakers, turn controller input into forces, run the threads and copy finished frames to the display. Blood has no PS5 target, so the build compiles its Linux x86-64
output for the PS5 and answers the few Linux libc calls in `ps5/compat.c`.

**You need a console that can already run homebrew apps.** There is no jailbreak or exploit here, and no help with one.

| Control | Does |
|---|---|
| Tilt, shake or flip the controller | Moves the blood (left stick works too) |
| Touchpad | Stir |
| L2 | Zero gravity |
| R2 | Pull it into a beating ball |
| Cross or Square | Shockwave |
| Circle | Empty the tank and pour again |
| Triangle | Swap left and right, if tilt feels reversed |
| L3 | Show the Blood version and frame rate |
| Options | Quit |

## Try it on a Mac

Needs an Apple silicon Mac, Blood 0.0.26, Clang and ffmpeg. `./build-mac.sh` renders a scripted preview to `build/preview.mp4`.

## Build for PS5

1. Install Blood 0.0.26, the Xcode command line tools and LLVM 18 (`brew install llvm@18`). Set `LLVM_BIN` if LLVM is somewhere else.
2. Download [ps5-payload-sdk](https://github.com/ps5-payload-dev/sdk/releases) v0.50, unpack it, and set `PS5_PAYLOAD_SDK` to that folder.
3. Run `./build-ps5.sh`. The app lands in `dist/PPSA96666`.
4. With an FTP server on port 2121 of the console, run `./deploy.sh <ps5-ip>`. It copies the app to `/data/homebrew`, where ShadowMount+ (needed on the console) finds it.

Built on macOS and run on firmware 14.10. Other setups are untested. Frame timings land in `/data/blood-tank.log` on the console.

## Layout

- `core/`: the Blood code. `world` (letters), `fluid` (physics), `paint` (graphics), `sound`, `mascot`.
- `host/`: threads and the order of passes, plus the Mac preview.
- `ps5/`: screen, controller, audio, startup and libc shim. `ps5/vendor/` is other people's packaging code.

## Licence and credits

GPL-3.0, see [LICENSE](LICENSE). Credits and third-party licences are in [CREDITS.md](CREDITS.md).

A fan project. Not affiliated with or endorsed by Sony Interactive Entertainment or the Blood project. "PlayStation" and "PS5" are trademarks of
Sony Interactive Entertainment. Use at your own risk.

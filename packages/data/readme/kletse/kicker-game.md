<div align="center">

<img src="docs/kicker.svg" alt="Kicker" width="360">

**Arcade snowboarding for macOS, built in [Blood](https://github.com/anomalyco/blood).**

[Build and play](#build-and-play) · [Courses](#courses) · [Controls](#controls) · [Tricks](#tricks) · [Riders](#riders) · [License](#license)

</div>

Race five rivals down a mountain or through a starship. Every trick you land earns boost.
Spend it to catch the pack, or save up for a signature trick on the next jump.

https://github.com/user-attachments/assets/c8c96d7a-d7fe-4cea-9dc5-2b7c9d632e61

*Turn on sound for both course themes*

## Build and play

You'll need an **Apple silicon Mac running macOS 15 or later** and an internet connection for the first build.
Run the commands below in **Terminal**. The music and voice recordings are in the repository. You don't need an API key to play.

### 1. Set up your Mac

Install Apple's [Command Line Tools](https://developer.apple.com/documentation/xcode/installing-the-command-line-tools/)
for Git, Python 3 and the macOS build tools. If they're already installed, skip this command.

```sh
xcode-select --install
```

Wait for the installer to finish, then check that the tools are available.

```sh
git --version
python3 --version
xcrun --find clang
```

To hear the stadium announcer and the ship's computer, install [FFmpeg](https://ffmpeg.org/download.html)
before building. If you use [Homebrew](https://brew.sh/), run `brew install ffmpeg`.
The game still plays music and sound effects without FFmpeg. You can install it later and rebuild to add both voices.

### 2. Install Blood 0.0.19

Kicker uses [Blood 0.0.19](https://github.com/anomalyco/blood/releases/tag/v0.0.19).
The [installer](https://github.com/anomalyco/blood/blob/v0.0.19/tools/install/install.sh) sets this version as your default.
Skip this step if `~/.blood/bin/blood --version` already reports `0.0.19`.

```sh
installer=$(mktemp) &&
  curl -fsSL https://raw.githubusercontent.com/anomalyco/blood/v0.0.19/tools/install/install.sh -o "$installer" &&
  sh "$installer" --version 0.0.19
~/.blood/bin/blood --version
```

### 3. Get the game and build the app

Run these commands from the folder where you want to keep the source. If you already have the repository,
open its folder in Terminal and start with `~/.blood/bin/blood pkg fetch`. This fetches the `math` and `noise`
packages pinned in [package.lock](package.lock).

```sh
git clone https://github.com/kletse/kicker-game.git
cd kicker-game
~/.blood/bin/blood pkg fetch
tools/build.sh
open Kicker.app
```

When the build finishes, you'll find **Kicker.app** in the project folder. You can drag it into **Applications**
and launch it from Finder. Your records and settings live in `~/Library/Application Support/Kicker/`.

<details>
<summary>Build tips and updates</summary>

- **Blood installed elsewhere?** Run your copy of `blood pkg fetch`, then use `BLOOD=/path/to/blood tools/build.sh`.
- **Using a different Blood version for another project?** Add `--no-default` to the installer command.
  Use `~/.blood/toolchains/v0.0.19/blood` for the version check and package fetch, then run
  `BLOOD="$HOME/.blood/toolchains/v0.0.19/blood" tools/build.sh`.
- **Missing commentary?** Check that `ffmpeg -version` works in the same Terminal window, then run `tools/build.sh` again.
- **Updating the game?** Quit Kicker and run the following in the project folder. If you copied the app into Applications,
  replace that copy with the new build.

```sh
git pull --ff-only
~/.blood/bin/blood pkg fetch
tools/build.sh
open Kicker.app
```

</details>

## Courses

<p align="center">
  <img src="docs/raven-couloir.jpg" width="49%" alt="Riders launching off the summit at Raven Couloir">
  <img src="docs/vesper-ark.jpg" width="49%" alt="A rider carving through neon gates inside Vesper Ark">
</p>

**Raven Couloir** starts with a drop off the summit. Thread the ice caves, grind the rails and take the old
bobsled run over the road into the village. The stadium announcer calls the race over *No Brakes*.

**Vesper Ark** is home to two million people. Their city wraps all the way around the inside of the hull.
Ride a ribbon of snow through the gardens as the ship jumps to light speed. Its computer would like you
to remain seated.

Press **Space** or the **bottom face button** to start. Use the arrow keys or D-pad to move up to the course
name, then left or right to switch places. Choose an event, then a rider, outfit and board. Press **Space**
or the **bottom face button** again to ride.

| Raven Couloir | Vesper Ark | Goal |
| --- | --- | --- |
| Race | Rush Hour | Beat five rivals. The top three earn medals. |
| Showoff | Prime Time | Score tricks before time runs out. Checkpoints buy more time. |
| Time Trial | Light Speed | Ride solo and beat your best splits. |
| Freeride | Shore Leave | Explore side routes and practise landings without a clock. |

## Controls

| Move | Keyboard | Controller |
| --- | --- | --- |
| Steer on snow, spin in the air | `A` / `D` | Left stick or D-pad left / right |
| Tuck, front flip | `W` | Left stick or D-pad up |
| Brake, backflip | `S` | Left stick or D-pad down |
| Charge a jump, release to launch | `Space` | Bottom face button |
| Cancel a charge | `X` | Click left stick |
| Boost, tweak a grab | `Shift` | Left face button |
| Grab the board | `J` `K` `L` `;` | L1 L2 R1 R2 |
| Press the nose / tail | `E` / `Q` | Right stick up / down |
| Shove a rival | `←` / `→` | Right stick left / right |
| Look back | `V` | Right face button |
| Cycle cameras | `C` | Top face button |
| Return to the course | `R` | Select |
| Pause | `Esc` | Start |

## Tricks

**Try a spinning Method.** Hold `Space` as you approach a jump. Hold `D` to wind up, release `Space` at the lip,
then hold `K` in the air. Let go of the grab and stop spinning before you touch down.

**Keep the combo alive.** A clean landing with a new trick raises your multiplier up to **20×**. You get half the
points on landing and the rest when the combo ends. Ride normally for 3.5 seconds to collect, or press the nose
or tail to stretch the timer to the next jump. A crash costs you the uncollected points.

**Light up KICKER.** Fill the meter to go *red hot*. Boost is free while you're hot. Hold boost and a grab
in the air, then land the signature trick to light a letter. At three letters you go *white hot*. Use boost with
two grab buttons together to pull off your rider's own trick. Light all six for unlimited boost to the finish.

## Riders

All eight riders are available from the start. Each has four outfits and three boards. Changing boards affects
edging, speed, stability and tricks.

| Rider | Riding style | Signature trick |
| --- | --- | --- |
| Bram Okoro | Former BMX racer who sticks the landing | Cobblestone Waltz |
| Linnea Frost | Downhill racer with a sharp edge | Red Gate |
| Juno Vale | Quick spins in a borrowed jacket | Loose Change |
| Tomás Rey | Stuntman and all-rounder | Second Take |
| Odalys Quill | Circus acrobat with the highest trick stat | Sawdust Swing |
| Hilde Brandt | Thirty years in mountain rescue, steady on rough snow | Sledge Patrol |
| Kit Sorrel | Fastest in the field, cooks wax in a soup pan | Test Flight |
| Ziggy Abara | All-rounder with a good ear for the beat | Needle Drop |

## Inside Kicker

The game calls Metal, AppKit and AVFoundation directly from Blood. The [race simulation](race.blood) runs
at 120 Hz. The trailers replay those races with their own cameras. Even the ship's soundtrack,
[*Two Million Windows*](song.blood), is written in Blood.

- [Development guide](AGENTS.md) · [Design notes](PLAN.md) · [Music](assets/music/README.md)
- Run `~/.blood/bin/blood check` to check types and `~/.blood/bin/blood test --timeout=90` to run the tests.
- With FFmpeg installed, run `tools/film.sh` for the mountain trailer, `SHIP=1 tools/film.sh` for the ship or
  `tools/onetake.sh` for a race in one shot.

<details>
<summary>Recording new announcer lines</summary>

Edit [the voice lines](tools/voice_lines.json), copy `config.example.json` to `config.local.json` and add a Vercel
AI Gateway key there. Run `python3 tools/voices.py` to generate the changed recordings, then `tools/build.sh`
to apply the stadium sound and bundle them. Keep `config.local.json` out of Git.

</details>

## License

Copyright 2026 Ward Werbrouck. The code, music, voices and pictures in this repository are available under the
[PolyForm Noncommercial License 1.0.0](LICENSE.md). You may play, change and share Kicker for any noncommercial
purpose. Commercial use needs a separate license from me. The source is available, but this isn't an open source license.

Please open an issue before you write any code. I can't accept pull requests without a separate agreement, because
I want to stay free to license the whole game commercially. Bug reports and ideas are always welcome.

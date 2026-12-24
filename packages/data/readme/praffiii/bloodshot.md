![bloodshot's menu with HiDPI, size, color mode, brightness and volume for a monitor, next to the window that asks whether to keep a change](docs/hero.png)

# bloodshot

Display controls for the macOS menu bar, written in [Blood](https://github.com/anomalyco/blood).

- **Sharp text.** Turn HiDPI on or off and pick how much fits on the screen.
- **The right colors.** Switch a monitor from YCbCr to full RGB, which macOS has no setting for.
- **It stays that way.** The color mode you keep comes back after you unplug the monitor or the Mac sleeps.
- **Brightness and volume.** Two sliders change the monitor itself, so you can forget the buttons behind it.
- **No black screen to get stuck on.** A new size or color mode goes back by itself unless you say you can see it.
- **Scripts and coding agents** can do all of it from the terminal.
- **Small and private.** 1.3 MB, and it never uses the network.

## Why RGB matters

macOS sometimes sends a monitor a YCbCr signal, made for TVs, even though the monitor also takes RGB. Text can then get
colored edges, and black can look gray. Many people only notice that their new monitor looks worse on a Mac than on a PC.

bloodshot shows which signal your monitor gets and lets you change it:

```
$ bloodshot
24E3
  size   1920x1080 HiDPI, 144 Hz
  color  8-bit RGB full
         or 8-bit YCbCr limited
  brightness  100%
  volume      91%
```

## Install

Needs an Apple Silicon Mac with macOS 26 or newer.

1. [Download bloodshot](https://github.com/praffiii/bloodshot/releases/latest/download/bloodshot.zip), unzip it and move
   it to Applications.
2. Open it. macOS stops it the first time, because bloodshot isn't signed with a paid Apple developer account. Go to
   **System Settings → Privacy & Security**, scroll down and choose **Open Anyway**. An eye appears in the menu bar.
3. Turn on **Open at Login** in its menu. macOS forgets the color mode when you log out, and bloodshot brings it back.

Quit other display apps such as BetterDisplay first, so that they don't change the same settings.

## Use it

Click the eye. Each display has its own part of the menu, with only what that display can do.

| | What it changes |
|---|---|
| **High Resolution (HiDPI)** | draws everything at twice the detail, for smoother text |
| **Size** | how much fits on the screen, at the same refresh rate |
| **Color Mode** | the signal the monitor gets: RGB or YCbCr, full or limited range, and the bit depth |
| **Sun and speaker** | the monitor's own brightness and volume |

### If the screen goes black

A monitor can stay black for some seconds after its color mode changes. That is normal. bloodshot asks on every screen
whether to keep the change, and goes back after 30 seconds without an answer. So if you see nothing, wait.

## From the terminal

The command line tool is inside the app, at `bloodshot.app/Contents/Helpers/bloodshot`.

```sh
bloodshot                    # show every display
bloodshot sizes              # list the sizes a display offers
bloodshot hidpi on           # or off
bloodshot size 1600x900
bloodshot color rgb          # or ycbcr, or a full name like "10-bit RGB full"
bloodshot brightness 60      # 0 to 100
bloodshot volume 30          # 0 to 100
```

| Option | |
|---|---|
| `--display NAME` | picks a display by its name or id, needed only with more than one external display |
| `--json` | shows every display as JSON |
| `--yes` | keeps a new size or color mode without asking |

Without a terminal to ask in, bloodshot refuses to change a size or color mode unless you add `--yes`. **Nothing goes back
by itself then**, even if the screen stays black.

## Light on your Mac

![Three numbers for bloodshot: 19 MB of memory while it waits, at most 0.2% of one processor core, and 1.3 MB on disk.](docs/light.png)

- **Memory** is 19 MB while it waits in the menu bar, and about 26 MB right after you open the menu. macOS recorded a short
  peak of 81 MB.
- **Processor** is the higher of two measurements, 40 and 55 seconds long.

The numbers are from one Mac: Apple M4, 16 GB, macOS 27.0.1, one external monitor, bloodshot 0.1.0, December 2026.

## How it works

```mermaid
flowchart TD
    you([You]) --> bar[Menu bar]
    you --> cli[Terminal]
    bar --> run[The same commands, in Blood]
    cli --> run
    run -- size, HiDPI, color mode --> mac[macOS]
    run -- brightness, volume --> cable[The monitor's cable]
    mac --> monitor([Monitor])
    cable --> monitor
    run -- the color mode you keep --> file[(colors.json)]
    file -- after a reconnect, sleep or login --> run
```

- **The menu and the terminal run the same code.** A menu item is only a command with its words filled in.
- **A new size or color mode is a trial.** Until you keep it, it belongs to the running program, and macOS is meant to drop
  it if bloodshot crashes.
- **Brightness and volume live in the monitor.** bloodshot sends DDC/CI commands over the cable, the same thing the
  monitor's buttons do, and reads the value back.
- **Blood decides, Objective-C asks macOS.** Tests replace the Mac with a fake one, so they never touch a real screen.

The color modes you keep are in `~/Library/Application Support/bloodshot/colors.json`. Delete it to forget them.

## What bloodshot doesn't do

- **It only has the controls above.** For virtual screens, extra XDR brightness, picture-in-picture or custom resolutions,
  use [BetterDisplay](https://github.com/waydabber/BetterDisplay), which does far more.
- **It doesn't add sizes.** It offers what macOS lists for a display. For some monitors, that includes few or no HiDPI sizes.
- **Not every monitor listens.** Brightness and volume need DDC/CI, which some monitors, adapters and hubs don't pass on.
  The sliders are then missing.
- **No slider for the built-in screen.** The keyboard and Control Center already have one.
- **No brightness keys yet** for external monitors.
- **It can break.** macOS has no public way to change the color mode or to talk to a monitor, so bloodshot uses private
  functions that any update can change. It is tested on one Mac with one monitor.

## Build it yourself

Needs Xcode Command Line Tools and Blood 0.0.21.

```sh
tools/bundle.sh
open build/bloodshot.app
```

| File | Holds |
|---|---|
| `main.blood` | the commands, and the trial that goes back |
| `displays.blood`, `mac/displays.m` | what macOS and the monitor say and take |
| `memory.blood` | the color modes you keep |
| `bar/bar.blood`, `bar/bar.m` | the menu, the sliders and the window that asks |
| `tools/bundle.sh` | builds the app and the zip |

Run `blood check`, `blood lint` and `blood test` after a change.

## More in Blood

- [vein](https://github.com/praffiii/vein), a Spotify player for the menu bar
- [clot](https://github.com/praffiii/clot), a screenshot app you can draw on

## Thanks

To [ForceRGB](https://github.com/mattymannnn/ForceRGB) and [m1ddc](https://github.com/waydabber/m1ddc), which showed how
macOS changes color modes and talks to monitors.

## License

[MIT](LICENSE)

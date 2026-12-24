# senn-waybar

Sennheiser MOMENTUM 5 headphones in Waybar: their battery in the bar, and a popup to control them. Written in
[Blood](https://github.com/anomalyco/blood).

![The popup's three pages: sound, settings and devices](screenshots/popup.png)

In the bar, the colour shows the noise-control mode (adaptive, custom, off) or a low battery:

![The item in the bar, in four colours](screenshots/bar.png)

> **Only for the MOMENTUM 5 with firmware 6.21.5.** On other firmware it shows everything and changes nothing.
> Unofficial, and not connected to Sennheiser.

## Install

You need:

- [sennctl](https://github.com/binoverfl0w/sennctl), which does all the talking to the headphones
- 64-bit x86 Linux with Wayland, Waybar and a Vulkan driver
- [Blood](https://github.com/anomalyco/blood#install) 0.0.19 in `~/.blood/bin` or on the path, and Clang 19 or newer
- `curl`, `unzip`, and the development files of Wayland, XCB, xkbcommon, FreeType, HarfBuzz and Fontconfig.
  On Arch: `clang curl unzip wayland libxcb libxkbcommon freetype2 harfbuzz fontconfig`
- PipeWire's `pw-record` (`pipewire-audio` on Arch) and `setpriv` (util-linux), for the waves; without them the
  waves only drift
- a [Nerd Font](https://www.nerdfonts.com) for the headphone icon in the bar

```sh
git clone https://github.com/binoverfl0w/senn-waybar
cd senn-waybar
./build.sh --install    # fetches wgpu-native into this folder once; links ~/.local/bin/senn-popup
senn-popup --demo       # simulated headphones
```

Then copy from `examples/`:

- `waybar.jsonc` into the Waybar settings, and `"custom/senn"` into one of the lists of modules
- `style.css` into its styles; the colours and animations are names from a theme, so use your own
- `hyprland.lua`, a window rule that places the popup under the bar, if you use Hyprland's Lua settings. Elsewhere,
  make the window `senn-popup` float at 420 by 664.

Waybar often does not search `~/.local/bin`, so the examples use full paths. The popup looks for `sennctl` in
`$SENNCTL`, then in `~/.local/bin`, then on the path.

## The popup

The waves are what this computer plays to the headphones, split into five bands with the bass at the bottom; the
closer to quiet, the less of them reaches the ears. Sound from a phone cannot be heard from here, so then they only
drift. Listening needs PipeWire's `pw-record`, happens only while the popup is open, and keeps nothing.

Drag the scene or the track to set the level. The sheet below has three pages: sound (drag the curve, or click a
preset, drawn as its curve), settings and devices. Point at a tile, icon or device to read what it is. Turning
Multipoint off takes two clicks, because the headphones then drop a device, maybe this computer.

Keys: left and right change the level, `m` the mode, `w` wind reduction, `1` `2` `3` or Tab the page, Escape closes.
It closes by itself 1.5 seconds after another window takes the focus.

## Files

| File | What it does |
|---|---|
| `wire.blood` | The JSON lines of `sennctl serve`, version 1 |
| `talk.blood` | Runs `sennctl` and passes lines both ways |
| `headset.blood` | The headphones as the popup sees them |
| `model.blood` | What is shown, and what clicks and drags do |
| `draw.blood`, `paint.blood`, `icons.blood` | Layout and pictures |
| `sound.blood` | The music in the waves |
| `main.blood` | The window |
| `pkg/` | Copies of Blood's packages; `pkg/README.md` says why |

Run `blood check` and `blood test` after edits. One test talks to the installed `sennctl` with simulated headphones, so
that the two projects cannot drift apart unnoticed; it fails when `sennctl` is not installed.

## License

[MIT](LICENSE). `pkg/` is Blood's, also MIT: see `pkg/LICENSE` and `pkg/THIRD-PARTY-NOTICES.md`.

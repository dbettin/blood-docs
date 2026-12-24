# clot

![clot's logo and name next to a recording of clot: drawing a box, text, an arrow, a filled box over the card number and two step numbers on an order page](docs/hero.gif)

A fast screenshot app for macOS that you can draw on, written in [Blood](https://github.com/anomalyco/blood).

- **Fast.** The screen freezes about 40 ms after the hotkey, on a 4K screen.
- **Draw right there.** No second window. Shapes stay editable until you finish.
- **Hide for real.** The filled box replaces what is under it. clot has no blur, since blurred and pixelated text can be recovered.
- **Made for coding agents.** One key saves the picture and copies its path, ready to paste in a terminal.
- **Private.** clot never uses the network. A copied picture isn't saved anywhere.
- **Small.** 2 MB, in your menu bar.

It is an experiment: how good can a small Mac app be in a very new language?

## Install

Needs an Apple Silicon Mac with macOS 15.2 or newer.

1. [Download clot](https://github.com/praffiii/clot/releases/latest/download/clot.zip), unzip it and move it to Applications.
2. Open it. macOS stops it the first time, because clot isn't signed with a paid Apple developer account. Go to **System Settings → Privacy & Security**, scroll down and choose **Open Anyway**. A drop appears in the menu bar.
3. Press **⌘⇧2** and allow **Screen Recording** when macOS asks. Then quit clot from the drop's menu and open it again.

## Use it

Press **⌘⇧2**. Then drag an area, or click a window.

### Draw

| Key | Tool | |
|---|---|---|
| `P` | Pen | draws freely |
| `A` | Arrow | points at something |
| `B` | Box | puts a frame around it |
| `T` | Text | click, type, `Enter` |
| `N` | Step number | counts 1, 2, 3, and renumbers when you delete one |
| `H` | Hide | covers a password or a face |
| `V` | Select | moves a shape, `⌫` deletes it |

`⌘Z` undoes and `⇧⌘Z` redoes. A color applies to the selected shape and to the next ones. Drag the edges of the area to crop it.

### Finish

| Key | Clipboard gets | Saved as a file |
|---|---|---|
| `Enter` or `⌘C` | the picture | no |
| `⌘Enter` | the file's path | yes |
| `⌘S` | nothing | yes, and Finder shows it |
| `Esc` | nothing | no |

Files go to `~/Pictures/clot`.

### With a coding agent

A terminal can't take a picture from the clipboard, but it can take a path. Press `⌘Enter`, then paste it into your agent:

```
The total is wrong, fix it: /Users/you/Pictures/clot/clot-20261224-165042.png
```

## Speed

![Three numbers for clot: 43 ms to a frozen screen, 15 MB of memory after opening and 2.2 MB on disk.](docs/speed.png)

- **Speed** is the median time from the hotkey until the display shows the frozen screen, over 18 captures. The first capture after opening clot can be slower: it took 30 to 125 ms.
- **clot's own part** is less than 1 ms. The rest is macOS, which takes the picture, and the display. A busy Mac makes that slower.
- **Memory** is 15 MB after opening clot, and up to 35 MB once you have copied pictures. While you draw on a 4K screen, it is 110 to 210 MB.

The numbers are from one Mac: Apple M4, 16 GB, macOS 27.0.1, a 3840 × 2160 screen at 144 Hz, clot 0.2.1, December 2026. `tools/speed.m` measures the time.

## How it works

```mermaid
flowchart TD
    key([⌘⇧2]) --> capture[macOS captures the screen]
    capture --> frozen[macOS shows its own picture<br>over the whole screen]
    frozen --> draw[You pick an area and draw.<br>Shapes stay a list, so they can be moved and undone]
    draw --> render[The same code draws capture and shapes again,<br>without the toolbar]
    render --> png[The area becomes a PNG]
    png --> clipboard([Clipboard])
    png --> file([~/Pictures/clot])
```

- **The screen is captured before you pick**, so a menu or a tooltip stays in the picture while you choose.
- **What you see is what you get.** One function draws the shapes, for the screen and for the picture.
- **Blood does most of the work.** An Objective-C file asks macOS for what Blood can't: the menu bar item, the hotkey, the capture, the frozen screen and the clipboard's picture.

## What clot doesn't do

- No video, scrolling capture, text recognition or uploads.
- One screen at a time: the one the pointer is on.
- The hotkey can't be changed yet.
- Text can't be edited once you finish typing it, only moved, recolored or deleted.
- Pictures are in sRGB, so the strongest colors of a wide-gamut display get a little weaker.

## Build it yourself

Needs Xcode Command Line Tools and Blood 0.0.21.

```sh
tools/certificate.sh  # once, optional
tools/bundle.sh
open build/clot.app
```

macOS ties the Screen Recording permission to the app's signature. `tools/certificate.sh` makes a free certificate in your login keychain, so that the permission survives the next build. Without it, macOS asks again after each build. macOS may ask for your password to use the certificate. Choose **Allow**, not **Always Allow**: any program that can sign as clot can also record your screen.

If you used the downloaded clot before, its signature is another one. Run `tccutil reset ScreenCapture local.clot` once, so that macOS asks again.

| File | Holds |
|---|---|
| `main.blood` | the window and the main loop |
| `state.blood` | what every key and click does |
| `shapes.blood` | the shapes, and how they are drawn on the screen and in the picture |
| `overlay.blood` | the area and the toolbar, over the frozen screen |
| `export.blood` | the PNG |
| `mac.blood`, `mac/clot.m` | the menu bar item, the hotkey, the capture, the frozen screen and the clipboard |
| `tools/speed.m` | measures the time from the hotkey to a dark screen |

Run `blood check` and `blood test` after a change.

## License

[MIT](LICENSE)

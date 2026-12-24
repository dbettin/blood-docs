# Matteframe

A simple guide for recording your Mac's screen in exact 16:9, vertical, square and more.

MacBook screens are taller than 16:9, so a full-screen recording gets black bars or loses its edges. Matteframe marks the part of your screen that is exactly 16:9. Line your windows up inside it, then crop OBS to match. Recording for another format? Pick one of the other [shapes](#shapes).

![The 16:9 frame on a 14-inch MacBook Pro screen, with the rest dimmed](assets/screenshot.png)

- **Nothing to edit out.** The line and the dimming sit only outside the frame, so they are gone once OBS is cropped.
- **Stays out of the way.** It floats above every app and Space, and clicks go straight through it.
- **Small.** Under half a megabyte, no permissions, no Dock icon, idle when idle.

## Install

Needs an Apple silicon Mac with macOS 15 or later.

```sh
brew install --cask blankeos/tap/matteframe
```

### First launch

Matteframe is not notarized by Apple, so macOS blocks it the first time. To allow it:

1. Open Matteframe and close the warning.
2. Go to **System Settings > Privacy & Security** and scroll down to **Security**.
3. Click **Open Anyway** next to Matteframe.

macOS asks again after each update. If you would rather not allow it, [build it yourself](#build-it-yourself).

## Use it with OBS

1. Open Matteframe. Click its menu bar icon, then click the crop numbers to copy them.
2. In OBS, add a **macOS Screen Capture** source for that display. Select it, press **⌘E** and type the numbers into **Crop**.
3. Press **⌘F** to fit it to the canvas. Use a canvas of the same [shape](#shapes), such as 1920x1080 for 16:9.

The crop stays right until you change the position, the shape or your display's resolution.

<img src="assets/menu.png" width="428" alt="The Matteframe menu, with position, the list of shapes, dimming, the OBS crop and help">

| | |
|---|---|
| Show or hide | **⌃⌥⌘M** from any app |
| Move to another screen | Hide it, then show it with the pointer on that screen |
| Can't find the icon | Open Matteframe again: the menu opens at the pointer |
| Quit | **Quit Matteframe** in the menu |

### Shapes

| Shape | OBS canvas |
|---|---|
| 21:9 | 2520x1080 |
| **16:9** (default) | 1920x1080 |
| 16:10 | 1920x1200 |
| 4:3 | 1440x1080 |
| 1:1 | 1080x1080 |
| 4:5 | 1080x1350 |
| 9:16 | 1080x1920 |

### Good to know

- The frame grows in whole steps, such as 16x9, so the ratio is exact and no edge lands on half a pixel. That can leave a few points free at the sides.
- On a screen that is already 16:9, the frame shrinks to leave out the menu bar. If your menu bar hides itself, it fills the screen.

## Build it yourself

You need the Xcode Command Line Tools and [Blood](https://github.com/anomalyco/blood). Then:

```sh
git clone https://github.com/Blankeos/matteframe && cd matteframe
scripts/bundle.sh && open build/Matteframe.app
```

An app you build on your own Mac opens without the warning.

## Written in Blood

[Blood](https://github.com/anomalyco/blood) is a young language, still pre-alpha, so expect it to change. `package.blood` pins the compiler version this was built with.

All of the app is Blood, and it calls AppKit directly. The one Objective-C file, `objc.m`, holds only a comment: it makes the linker mark the binary as one that uses Objective-C, and Blood does not do that yet.

## License

[MIT](LICENSE). Not affiliated with OBS or Apple.

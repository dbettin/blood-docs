<p align="center">
  <img src="assets/icon.svg" width="96" alt="Atelier icon" />
</p>

<h1 align="center">Atelier</h1>

<p align="center">
  A fast, private picture viewer for the Mac, with the everyday edits built in.<br />
  Free, open source, and written entirely in <a href="https://github.com/anomalyco/blood">Blood</a>.
</p>

<p align="center">
  <a href="https://atelier.srlgpta.xyz/atelier.dmg"><b>Download for Mac</b></a> ·
  <a href="https://atelier.srlgpta.xyz">Website</a> ·
  <a href="https://github.com/saral-gupta7/atelier/releases">Releases</a> ·
  <a href="#privacy-and-security">Privacy and security</a>
</p>

<p align="center">
  <a href="https://atelier.srlgpta.xyz/film/atelier.mp4?v=4"><img src="assets/film.webp" width="800" alt="A film of Atelier: cutting out a hummingbird, trying filters, selecting shapes, marking up, splitting the window, straightening a page, hiding private details, searching, making a collage and exporting" /></a>
  <br />
  <sub><a href="https://atelier.srlgpta.xyz/film/atelier.mp4?v=4">Watch the film with sound</a> (54 seconds)</sub>
</p>

## Contents

- [Features](#features)
- [Requirements](#requirements)
- [Install](#install)
- [Privacy and security](#privacy-and-security)
- [Getting started](#getting-started)
- [Keyboard shortcuts](#keyboard-shortcuts)
- [Supported formats](#supported-formats)
- [Configuration](#configuration)
- [Uninstall](#uninstall)
- [Build from source](#build-from-source)
- [Support](#support)
- [Licence and credits](#licence-and-credits)

## Features

- **View.** Browse a folder as tiles or as a detailed list, and open several pictures side by side.
- **Try without saving.** Filters, light, colour, turning and flipping are only previews until you choose to edit.
- **Edit.** Crop, draw, add arrows and text, and select a part of a picture in any of eight shapes.
- **Cut out.** Separate the subject of a picture from its background.
- **Hide private details.** Find faces, email addresses, phone numbers and card numbers, and cover them.
- **Straighten a page.** Turn a photo of a document into a flat page.
- **Search.** Find pictures by name, format, colour, shape, year, camera or file size.
- **Make a collage.** Lay out several pictures on one page.
- **Export.** Save as JPEG, PNG, HEIC, WebP, TIFF, AVIF or PDF, and set a size limit if you need one.
- **Make it yours.** 28 themes, and full control by keyboard or by mouse.

## Requirements

- A Mac with Apple silicon (M1 or later)
- macOS 15 or later

Intel Macs and Windows are not supported. Linux is not part of the current release.

## Install

1. Download [atelier.dmg](https://atelier.srlgpta.xyz/atelier.dmg). The link leads to the latest file on this repository's [Releases](https://github.com/saral-gupta7/atelier/releases) page.
2. Open the file and drag **Atelier** into **Applications**.
3. Open Atelier. The first time, macOS will block it. Here is why, and what to do.

### Why macOS shows a warning

Atelier is **not signed with an Apple Developer certificate and has not been notarised by Apple**. This means Apple has not checked the app or confirmed who made it, so macOS asks you to decide. To allow it:

1. Close the warning.
2. Open **System Settings**, then **Privacy & Security**.
3. Scroll down to the message about Atelier and click **Open Anyway**.
4. Confirm. macOS asks only once for each version you install.

Apple describes the same steps in [Safely open apps on your Mac](https://support.apple.com/en-us/102445). You never need to turn off Gatekeeper or any other protection to use Atelier. If you would rather not run an app that isn't notarised, you can [build it from source](#build-from-source).

### Check your download (recommended)

Every release includes a SHA-256 checksum. If you downloaded the file to your Downloads folder, run this in Terminal:

```sh
cd ~/Downloads
curl -sL https://github.com/saral-gupta7/atelier/releases/latest/download/SHA256SUMS.txt | shasum -a 256 -c
```

The result should be `atelier-macos-arm64.dmg: OK`. This shows that your file is identical to the one published here. If it says anything else, delete the file and download it again.

## Privacy and security

**Your pictures stay on your Mac.** Atelier has no account, no adverts, no analytics and no automatic updates. It contains no code for connecting to the internet.

| Question | Answer |
|---|---|
| Does it go online? | No. The app does not use any networking functions. |
| Where are faces, text and subjects recognised? | On your Mac, by Apple's Vision framework, which is part of macOS. |
| Does it need an administrator password? | Not to run. macOS may ask for yours when you allow the app for the first time. |
| Does it run in the background? | Only while it is open. It installs no login items, helpers or extensions. |
| Does the website count visits? | Yes, with Vercel Web Analytics, which uses no cookies. This is only the website, and never the app. |
| Can I read the code? | Yes. All of the app's code is in this repository, under the MIT licence. |

### Permissions

Atelier works without any of these. macOS asks you first, and you can change your answer at any time in **System Settings → Privacy & Security**.

| Permission | When it is asked for | What it is for |
|---|---|---|
| Desktop, Documents and Downloads folders | When you open pictures there, or agree to let Atelier look for folders with pictures | Showing those pictures |
| Screen Recording | When you take a screenshot with Atelier (`⌃⌥4`) | Capturing the part of the screen you select |

Atelier asks before it looks for folders with pictures. You can turn this, and the screenshot shortcut, off in Settings (`⌘,`).

### What happens to your files

- **Viewing never changes a file.** A picture is only written when you save, export or rename it, or use a tool that does so.
- **Saving keeps the original.** Before Atelier first writes over a picture, it stores an exact copy. Press `u` to go back to it, even on another day. If the copy cannot be stored, nothing is saved.
- **Deleting asks first**, and moves pictures to the Trash, where you can restore them.
- **Exports leave out the camera details and location** unless you turn on **Camera and place**. Saving a picture, or a copy of it, keeps them.

### What Atelier stores

Everything is kept in one folder on your Mac, `~/.local/state/atelier`:

- your settings and the paths of recently opened folders
- details of pictures it has read, so that search is quick
- the originals of pictures you have saved over
- pictures you have set as your wallpaper

### Good to know

- Atelier is not sandboxed. Like many apps from outside the App Store, it can reach the files your user account can reach, within the limits macOS sets.
- It has not been reviewed by an independent security auditor.
- Automatic detection can miss things. Always check a picture yourself before you share it.
- There is no automatic updater. New versions appear on the [Releases](https://github.com/saral-gupta7/atelier/releases) page.

### Check it yourself

With Atelier in your Applications folder, this lists any common networking functions the app uses. It should print nothing:

```sh
nm -u /Applications/Atelier.app/Contents/MacOS/atelier | grep -iE "socket|getaddrinfo|URLSession|CFNetwork|nw_"
```

## Getting started

1. Open a folder with `⌘N`, or choose pictures with `⇧⌘N`.
2. Move between pictures with `←` and `→`, and press `Space` to see them all.
3. Press `t` to try filters, or `a` for light and colour. Nothing is saved.
4. Press `e` to start editing, and `⌘S` to save.
5. Press `?` to see every shortcut.

You don't need to learn the keys: the main actions have buttons too. Single-letter shortcuts can be turned off in Settings.

## Keyboard shortcuts

<details>
<summary><b>Viewing</b></summary>

| Key | Action |
|---|---|
| `h` `l` or `←` `→` | Previous and next picture |
| `+` `-` `0`, pinch, or `⌘` and scroll | Zoom |
| `Space` | Show all pictures, and go back |
| `r` `f` | Turn and flip |
| `a` | Light and colour |
| `t` | Filters: `Enter` keeps one, `Esc` leaves the picture as it was |
| `\` | Compare before and after |
| `y` or `⌘C` | Copy the picture as it looks |
| `gy` `gp` | Copy the edits of one picture, and paste them on others |
| `gw` | Set as wallpaper |
| `⌘D` `⇧⌘D` | Split to the right, or below |
| `H` `J` `K` `L` | Move between splits |
| `⇧⌘↩` | Give one split the whole window, and put it back |
| `q` | Close this split |
| `⌘.` | Show nothing but the picture |
| `⌃⌥4` | Take a screenshot, from any app while Atelier is open |

</details>

<details>
<summary><b>Editing</b> (press <code>e</code> to start and to finish)</summary>

| Key | Action |
|---|---|
| `v` | Select a part: rectangle, rounded, ellipse, arch, triangle, polygon, star or lasso |
| then `c` `y` `o` `⌫` | Crop to it, copy it, open it beside, or erase it |
| then `b` `x` `n` | Blur, pixelate, or make grey |
| then `s` `g` `f` `d` | Outline, highlight, fill, or spotlight |
| then `r` | Remove every edit inside it |
| `p` `A` `s` `i` | Pen, arrow, frame and text |
| `u` | Undo |
| `w` or `⌘S` | Save, and keep the original |
| `gx` or `⇧⌘S` | Export |

</details>

<details>
<summary><b>All pictures</b> (press <code>Space</code>)</summary>

| Key | Action |
|---|---|
| `Enter` | Open |
| `m` | Choose several |
| `c` | Switch between tiles and details |
| `O` | Sort |
| `/` | Search: a name, or `png`, `blue`, `tall`, `2024`, `canon`, `>5mb` |
| `T` | Tools: rename, turn, filter, export, collage or PDF, for all those chosen |
| `d` | Move to the Trash, after asking |
| `⇧⌘H` | Come here from anywhere |

</details>

`T` also opens the tools for a single picture: cut out, hide private details, straighten a page, pick a colour, measure, and add a background.

## Supported formats

| | Formats |
|---|---|
| **Open** | JPEG, PNG, WebP, GIF, BMP, QOI, PPM, HEIC, AVIF, TIFF, SVG and camera RAW |
| **Export** | JPEG, PNG, HEIC, WebP, TIFF, AVIF and PDF |

HEIC, AVIF, TIFF, SVG and RAW files are read by macOS, so support for a particular camera depends on your version of macOS.

## Configuration

Settings are under `⌘,` and themes under `⌘T`. If you prefer a file, Atelier runs the commands in `~/.config/atelier/atelierrc` when it starts, one on each line:

```
" Lines that start with a quotation mark are comments
theme arrakis
```

## Uninstall

1. Quit Atelier and move it from **Applications** to the Trash.
2. To remove its data as well, delete these folders:

```sh
rm -r ~/.local/state/atelier
rm -r ~/.config/atelier   # only if you made a configuration file
```

> [!WARNING]
> `~/.local/state/atelier` holds the originals of pictures you have saved over. Once it is deleted, those pictures can no longer be taken back to how they were. If you set your wallpaper from Atelier, that picture is stored there too.

## Build from source

You need a Mac with Apple silicon and [Blood](https://github.com/anomalyco/blood) 0.0.19.

```sh
git clone https://github.com/saral-gupta7/atelier.git
cd atelier
blood pkg fetch
blood test
scripts/mac.sh
```

The last command creates `dist/atelier-macos-arm64.dmg`, in the same way as the published release. To build only the program, run `blood build atelierapp.main -o atelier`.

| Folder | Contents |
|---|---|
| `core/` | Pictures, edits, selections, splits and shortcuts |
| `sight/` | The connection to macOS image recognition and formats |
| `app/` | The window and everything drawn in it |
| `assets/` | Icon, typefaces and theme paintings |
| `scripts/` | Build scripts. `linux.sh` is an unsupported build for Linux |
| `web/` | The website |

## Support

Found a problem or have an idea? [Open an issue](https://github.com/saral-gupta7/atelier/issues) and include your macOS version and the version of Atelier. Issues are public, so please don't attach private pictures.

## Licence and credits

Atelier is released under the [MIT licence](LICENSE), without warranty. The typefaces, [Geist](https://vercel.com/font) and [Newsreader](https://github.com/productiontype/Newsreader), are under the SIL Open Font License; their licences are in [assets/fonts](assets/fonts).

<details>
<summary><b>Pictures and music in the film and on the website</b></summary>

<br />

These are not covered by the MIT licence. The pictures come from [Wikimedia Commons](https://commons.wikimedia.org). They are cropped, and some are recoloured or cut out.

Photographs under Creative Commons Attribution licences are by Marinelson Almeida, Vyacheslav Argenberg, Paolo Costa Baldi, Thomas Bresson, George Chernilevsky, Diliff, ESO, Jorge Franganillo, Joaquim Alves Gaspar, Michael Gäbler, Jean-Pol Grandmont, Thomas Heins, Julian Herzog, David Kernan, Alexis Lours, Christian Mehlführer, Andy Morffew, Murdockcrc, Poconaco, Ram Samudrala, Vald0506, William Warby and Wwelles14. The other photographs, paintings and prints are free of rights. Every title, licence and link is listed under Credits on [the website](https://atelier.srlgpta.xyz).

The music is "Funkee Monkeee", "Simon Says" and "Too Hot" by Michael Ramir C., from [Mixkit](https://mixkit.co/free-stock-music/), under Mixkit's own licence.

</details>

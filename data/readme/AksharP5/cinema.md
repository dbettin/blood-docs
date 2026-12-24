<div align="center">

<img src="assets/icon.svg" width="72" alt="">

# Cinema

**Record a web app as layers. Direct it like a film.**

[Get started](#get-started) · [Film reference](docs/film.md) · [Limitations](docs/limitations.md) · [Performance](docs/performance.md)

<img src="assets/demo.webp" width="800" alt="An issue tracker replayed from recorded layers. It comes apart in 3D, changes theme, keeps running, has a title rewritten, and folds back into the page.">

</div>

This whole film comes from one recording of an app in its dark theme. The light theme, the new title and every camera move came afterwards, with no browser involved. [Watch it at 1080p](assets/demo.mp4), or read [the script that directs it](examples/tracker/offline.film).

A screen recorder saves pixels. Cinema saves what the page was made of on every frame: each box and line of text, with its name, place, stacking, clipping, styles and font. It then draws the page again itself, so you can still change a color, fix a typo or pull the interface apart months later.

- **It looks like the real page.** On the demo, 0.05% of pixels differ visibly from Chromium's own. You can [measure your app](#check-a-replay) too.
- **Text stays sharp at any angle.** Cinema draws letters from the font's outlines, in 3D as well as flat.
- **It is fast.** Recording 9.4 seconds of the demo takes 1.6 seconds. Rendering its 24 second film at 1080p60 takes 10.
- **It stays on your machine.** Each recording gets an empty browser with no profile and no internet.

Cinema is written in [Blood](https://github.com/anomalyco/blood), including the font reader, the rasterizer and the camera. Chromium is needed only while recording. ffmpeg is needed only to write video.

## Get started

You need Linux, [Blood](https://github.com/anomalyco/blood#get-started) 0.0.19, Chromium or Chrome, ffmpeg and fontconfig.

```sh
git clone https://github.com/AksharP5/cinema && cd cinema
blood pkg fetch
blood build cinema.main -o cinema

./cinema capture examples/tracker/index.html \
  --steps examples/tracker/offline.steps --reference \
  -o examples/tracker/offline.take
./cinema render examples/tracker/offline.film -o demo.mp4
```

That records the demo app and makes the film above.

## Record your own app

Point Cinema at an HTML file or a local server:

```sh
cinema capture http://localhost:3000 -o checkout.take
```

That records the first second. To record more, write down what should happen on the page. This is `checkout.steps`:

```
wait 500
click search
type "Lamp" over 600
mark results
click "button.buy"
wait 800
```

A target is a layer name or a CSS selector.

```sh
cinema capture http://localhost:3000 --steps checkout.steps -o checkout.take
```

The page runs on a clock that Cinema controls, so animations play at a steady 60 frames per second even when the machine is busy.

Name the parts you want to direct with `data-layer`, or give them an `id`. A layer keeps its name while the page moves it, restyles it or rerenders around it.

```html
<header data-layer="toolbar">
```

`cinema layers checkout.take --at results` lists what was on screen at a mark. [More about recording](docs/capture.md).

## Direct it

A `.film` file is a list of instructions. `play` and `hold` take time, and everything else starts where it stands.

```
take checkout.take
size 1920x1080
pad 80
radius 12
backdrop #cfd4de

play results
view yaw -30 pitch 22 spread 110 over 1500
theme --accent #2f6bff over 600
text title "Desk lamp"
hold 2000
home over 1200
play end
```

`view` turns the camera and lifts the layers apart. `home` puts everything back exactly where it was, and the app carries on. `theme` takes a CSS variable or a whole stylesheet, and changes exactly what the page colored with it, hover states and `color-mix()` included.

```sh
cinema render checkout.film -o checkout.mp4
cinema still checkout.film --at 3000 -o poster.png
```

`render` also writes `.webm`, `.mov`, `.gif`, or numbered PNGs when the output is a folder. [Every instruction](docs/film.md).

## Check a replay

Record with `--reference` to keep Chromium's own picture of every frame. `check` compares the replay with them:

```
$ cinema check examples/tracker/offline.take
147 different frames compared
  mean difference     0.044% of full scale
  visibly different   0.05% of pixels
  worst frame         0.246% of pixels, at 3583 ms
```

`--max 0.5` makes it fail above half a percent, for use in CI.

Here is the same check on pages nobody designed for Cinema. They are documentation that Linux packages install, scrolled by 500 pixels.

| Page | Visibly different pixels |
|---|---:|
| xz | 0.18% |
| polkit | 0.26% |
| neon | 0.27% |
| OpenJPEG | 0.29% |
| CMake | 0.30% |
| pyudev | 0.37% |
| ImageMagick | 0.38% |
| v4l-utils | 0.48% |
| LibreOffice help | 0.60% |

"Visibly" means a color channel is off by more than 24 out of 255.

The [gallery example](examples/gallery/index.html) collects what is hard to draw again: turned boxes, frosted glass, native controls, a canvas, an embedded page, five scripts and emoji. Its replay differs from Chromium in 0.13% of pixels, and it comes apart like any other page.

<img src="assets/gallery.webp" width="800" alt="The gallery page taken apart in 3D, with every card and its contents still in place.">

Some things are still out of reach. `capture` prints a note about the ones it met, and [the limitations](docs/limitations.md) list the rest.

## Privacy

Cinema never opens your browser profile, so there are no tabs, cookies or logins to record. It can reach only this machine unless you allow a host by name. It leaves out passwords, even after the page reveals them, along with card fields, one-time codes and anything inside `data-private`. It saves no HTML, scripts or network traffic.

A take does hold every other word the page showed. Read [what is in a take](docs/capture.md#what-is-in-a-take) before you share one.

## Use it with other tools

`capture`, `layers`, `render` and `check` print JSON with `--json`. Cinema exits with `1` when something goes wrong, `2` when the command itself is wrong, and `3` when `check` goes over `--max`.

If you work with a coding agent, give it [the Cinema skill](skills/cinema/SKILL.md). It explains how to record a page, direct it and check the result.

`cinema export` writes the named layers of a take as [plain JSON](docs/interchange.md), with their places and text at each moment. Every command that shows a take reads the same JSON back, so other tools can feed Cinema too.

## Contributing

```sh
blood check
blood test
blood bench
scripts/bench.sh
```

[AGENTS.md](AGENTS.md) explains how the code is laid out. If a page replays badly, open an issue with a small HTML file and the picture from `cinema check TAKE -o worst.png`.

## License

[MIT](LICENSE). The examples use the [Inter](https://github.com/rsms/inter) typeface under the [SIL Open Font License](examples/tracker/fonts/OFL.txt).

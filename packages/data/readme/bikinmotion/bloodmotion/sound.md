<div align="center">

# bloodmotion: HTML to video without a browser

**Render HTML, CSS, SVG, canvas, WebGL and GSAP animations to MP4, WebM, MOV or GIF from the command line. No Chrome, no Puppeteer, no GPU needed.**

[![CI](https://github.com/bikinmotion/bloodmotion/actions/workflows/ci.yml/badge.svg?branch=dev)](https://github.com/bikinmotion/bloodmotion/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/bikinmotion/bloodmotion?color=e5431f)](https://github.com/bikinmotion/bloodmotion/releases/latest)
[![Licence: Apache-2.0](https://img.shields.io/badge/licence-Apache--2.0-blue)](LICENSE)
![Linux, macOS, Windows](https://img.shields.io/badge/runs%20on-Linux%20%7C%20macOS%20%7C%20Windows-555)

[Install](#install) · [First film](#your-first-film) · [AI agents](#make-videos-with-an-ai-agent) · [Speed](#speed) · [Commands](#commands) · [Questions](#questions) · [Watch the launch film](https://bikinmotion.id/motion-engine)

<a href="https://bikinmotion.id/motion-engine"><img src="examples/launch-film.webp" width="100%" alt="Seven seconds of the bloodmotion launch film: particles, WebGL glass and a GSAP timeline, all rendered from an HTML page to video without a browser"></a>

Sponsored by

<a href="https://kenari.id"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/sponsors/kenari-on-canvas.svg"><img src="docs/sponsors/kenari.svg" height="48" alt="kenari"></picture></a>

</div>

bloodmotion is an open source HTML to video renderer. You write a web page the [HyperFrames](https://github.com/heygen-com/hyperframes) way, and the program draws every frame itself and writes the film with its sound. It has its own HTML and CSS engine, so there is no browser to install or start.

- **Fast.** A 60 second film in 1080p60 renders in 16.1 seconds on 8 cores. HyperFrames takes 110.7 on the same type of machine.
- **The same picture as Chrome.** 280 pictures of 70 real productions, each at SSIM 0.99 or more against Chrome.
- **Quick changes.** Render again after a change and only the frames that look different are drawn: 300 of 3,600 after one new word in the launch film.
- **Clear about its limits.** `bloodmotion check` lists everything a page asks for that the engine does not draw.
- **Made for scripts and agents.** One command, JSON reports, exit codes, and a skill file for coding agents.

## Install

**Linux and macOS.** Linux on x86-64 or arm64 (Ubuntu 24.04, Debian 13, Fedora 40 or newer), or macOS 15 and newer on Apple silicon:

```sh
curl -fsSL https://github.com/bikinmotion/bloodmotion/releases/latest/download/install.sh | sh
```

**Windows 10 and 11.** On x86-64, in PowerShell. WSL2 is not needed:

```powershell
irm https://github.com/bikinmotion/bloodmotion/releases/latest/download/install.ps1 | iex
```

You also need [ffmpeg](https://ffmpeg.org): `sudo apt install ffmpeg`, `brew install ffmpeg` or `winget install Gyan.FFmpeg`. On Fedora take the one from [RPM Fusion](https://rpmfusion.org), because Fedora's own cannot write H.264 above draft quality. It reads video files and encodes everything above draft quality. `bloodmotion doctor` says whether anything is missing.

The installer checks the download against its checksum, puts the program into `~/.local/share/bloodmotion` and a link into `~/.local/bin`, on Windows into `%LOCALAPPDATA%\bloodmotion`. Run it again to update, and delete these to remove it. `BLOODMOTION_VERSION=0.5.0` takes one version. You can also unpack an archive from [the releases](https://github.com/bikinmotion/bloodmotion/releases) yourself. On macOS take the installer, because the program is not notarized by Apple and a copy from the browser is blocked.

What does not work yet: pages with WebGL on macOS, pages with WebGPU anywhere but on Linux with x86-64, Macs with an Intel processor, and Windows on arm64.

## Your first film

Save this as `film/index.html`. It is a complete page:

```html
<!doctype html>
<html><head><meta charset="utf-8"><style>
body { margin: 0; background: #101820; }
#root { position: relative; width: 1280px; height: 720px; overflow: hidden; }
h1 { position: absolute; left: 110px; top: 250px; margin: 0; color: #fff;
  font: 700 120px Inter; animation: rise .8s ease-out both; }
@keyframes rise { from { opacity: 0; transform: translateY(80px); } }
</style></head>
<body><div id="root" data-composition-id="main" data-start="0" data-duration="3"
  data-width="1280" data-height="720">
<h1>Hello, film</h1>
</div></body></html>
```

    bloodmotion render film/ -o hello.mp4

For longer films put the movement into one GSAP timeline. The [skill file](skills/bloodmotion/SKILL.md) explains scenes, sound and clips on one page, and [`examples/launch-film`](examples/launch-film) is the whole film from the top of this page. Scripts, fonts and pictures are read from disk, never from the network, so put them next to the page.

## Make videos with an AI agent

A coding agent can make the whole film: it writes the page, looks at still pictures of it, fixes it and renders. [`skills/bloodmotion/SKILL.md`](skills/bloodmotion/SKILL.md) teaches it how. Put the file where your agent looks for skills:

| Agent | Folder in your project | For all projects |
|---|---|---|
| Claude Code | `.claude/skills/bloodmotion/` | `~/.claude/skills/bloodmotion/` |
| Codex, OpenCode and others that read Agent Skills | `.agents/skills/bloodmotion/` | `~/.agents/skills/bloodmotion/` |
| Cursor | `.cursor/skills/bloodmotion/` | `~/.cursor/skills/bloodmotion/` |

```sh
mkdir -p ~/.claude/skills/bloodmotion && cd ~/.claude/skills/bloodmotion
curl -fsSLO https://raw.githubusercontent.com/bikinmotion/bloodmotion/main/skills/bloodmotion/SKILL.md
```

Then ask for a film:

> Make a 15 second launch video for my app, 1080p, from the texts in README.md. Three scenes, fast cuts, dark background. Show me the still pictures before you render.

An agent without skills works too. Tell it: "Read https://raw.githubusercontent.com/bikinmotion/bloodmotion/main/skills/bloodmotion/SKILL.md and make a film about ...".

What an agent gets from the program:

- `check --json` names every fault of the page and everything the engine cannot draw. Exit code 0 is clean, 1 has findings, 2 is a wrong order.
- `snapshot --review --json` writes sheets of every scene and every cut, which the agent can look at.
- `render --quiet` says nothing unless something went wrong, and the exit code tells.
- After a change only the frames that look different are drawn again, so many small corrections cost little.

## Speed

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/speed-dark.svg">
  <img src="docs/speed-light.svg" width="880" alt="Bar chart: the same 60 second film takes bloodmotion 16.1 seconds and HyperFrames 110.7 seconds">
</picture>

| | Fastest of 5 | Middle of 5 |
|---|---|---|
| bloodmotion | **16.1 s** | 17.0 s |
| HyperFrames 0.10.69, 7 workers, its fastest setting | 110.7 s | 143.7 s |
| HyperFrames 0.10.69, 5 workers, its best middle | 130.1 s | 136.7 s |

The film is [`examples/launch-film`](examples/launch-film). Both programs ran on the same type of cloud machine (Zen 4, 8 cores, no GPU) on 2026-12-26. Films differ: over our productions bloodmotion is 4 to 10 times as fast.

## Commands

| Command | What it does |
|---|---|
| `bloodmotion render film/ -o film.mp4` | HTML to MP4. `--quality draft` while you work, `high` for the last one |
| `bloodmotion render film/ --format webm` | HTML to WebM, or `mov`, `gif`, `png-sequence`, all with a transparent background |
| `bloodmotion render film/ --resolution 4k --fps 60` | another size or rate |
| `bloodmotion render film/ --batch rows.json -o 'out/{name}.mp4'` | one page, many videos, with other texts in each |
| `bloodmotion check film/ --json` | what is wrong with the page, and what this engine cannot do |
| `bloodmotion snapshot film/ --review` | sheets of stills from every scene and cut |
| `bloodmotion doctor` | is everything there that a render needs? |

`bloodmotion --help` lists the rest. [`tests/export/README.md`](tests/export/README.md) compares every word with the HyperFrames command line.

## Questions

### How do I convert HTML to video without Chrome or Puppeteer?

Install bloodmotion and run `bloodmotion render page.html -o film.mp4`. The page needs a root element with a size and a length, as in [the first film](#your-first-film).

### Is it an alternative to HyperFrames?

Yes. It reads the same pages and takes the same command line words for `render`, `check` and `snapshot`. `bloodmotion check` tells you whether a page uses something it does not support, and then you can render that page with HyperFrames.

### Which animations can it render?

CSS animations, GSAP, Lottie, Anime.js, SVG with filters, canvas 2D, WebGL and WebGL2, WebGPU, also through three.js, and `<video>` clips. WebGL does not work on macOS yet, and WebGPU only on Linux with x86-64.

### Does it need a GPU?

No. All numbers on this page were measured without one, except these: on Linux with x86-64, a graphics card draws WebGL when there is one. 39 public WebGL pages of HyperFrames' catalog then took 38 seconds in place of 288, each as fast as before or up to 32 times as fast, but for five very short ones that lost up to 0.2 seconds (drafts, Ryzen 9 9950X with 15 cores, RTX 5070 Ti, 2026-12-27). Four pages with heavy shaders make up most of that. Pages without WebGL and WebGPU gain nothing.

WebGPU is made for a card, and without one the processor draws the pages that say they need it (`data-requires-webgpu`). 39 pages of the catalog took 37 seconds with an RTX 4070 Ti SUPER and 157 seconds with the processor beside it, an i7-14700 (drafts, nearly all of them 2 seconds long, 2026-12-27). HyperFrames needed 39 seconds for eight of them on the same card, and bloodmotion 7.

Shaders give the same numbers on the card as on the processor, bit for bit. What remains are fine differences at edges, and film grain gets another pattern. `bloodmotion doctor` says whether your card is used, and `--no-browser-gpu` leaves it out. On a bare Ubuntu server the driver of NVIDIA also needs `apt install libegl1 libxext6`.

### Can I use it for commercial work?

Yes. The licence is Apache-2.0.

## How it is made

Everything is written in [Blood](https://github.com/anomalyco/blood): the HTML and CSS engine, the text shaping, the rasterizer, the sound (it reads WAV and MP3, mixes, and writes AAC), and the H.264 encoder that drafts go through. Two things are not. JavaScriptCore runs the scripts of a page, and FFmpeg reads video files and encodes everything above draft quality. Chrome is only the judge in our tests.

| What | Measured |
|---|---|
| 70 real productions, 280 pictures | all at SSIM 0.99 or more against Chrome, mean 0.9981 |
| Preview cards, style modules and canvas pages, 2208 pictures | 2183 at SSIM 0.99 or more |
| Whole films with sound | four films compared with HyperFrames renders: same length, loudness within 0.01 dB |
| Speed | 4 to 10 times HyperFrames for frames alone, on the same 8 core cloud machine. The launch film as a whole: 6.88 times |

## Take part

`dev` is where work goes: branch from it and open pull requests against it. GitHub builds and tests every one on Linux (x86-64 and arm64), macOS and Windows. `main` holds what is released. To release, raise `VERSION` in `app/doctor.blood`, write a section in `CHANGELOG.md`, and merge `dev` into `main`. The rest happens by itself: build, tests, installs on empty machines, and then the release.

`AGENTS.md` holds the map of the code, the rules and the known gaps.

<details>
<summary>Build and test from source</summary>

    tools/host           # once on a machine that is not Linux on x86-64
    tools/build          # out/bloodmotion, about 40 s from nothing
    tools/test           # unit tests
    tools/pages          # small pages against Chrome's stored pictures
    tools/score          # whole productions at four moments each, against Chrome's pictures of them. Bring your own, see tools/ref.mjs
    tools/export         # every format next to HyperFrames' own files
    tools/commands       # the command line, word by word
    tools/again          # a film made again after changes, against one made from nothing
    tools/ways <page>    # does a frame look the same, whichever way the page got there?
    tools/twice <page>   # the same bytes with another number of processes?
    tools/costs <page>   # where the processor time of a render goes
    tools/drawn <page>   # what the drawing spends its time on
    tools/alike <old program> <page>   # do two programs draw the same pixels, and how fast?
    tools/encoder <page> # the encoder of drafts against x264: time, size and looks
    tools/exact          # does every decoder see the pictures the encoder reckoned with?
    tools/card           # does WebGL come out the same through the process that holds a graphics card?
    tools/steady <page>  # does a frame have the same pixels when nothing is kept from the ones before?
    tools/found          # check over the 70 productions
    tools/package        # dist/bloodmotion/, the folder to ship


`tools/env.sh` says where Blood and the reference pictures are looked for. Set `BLOOD_HOME` and `REF` to change that. `workspace.blood` names the version of Blood, and `tools/blood toolchain install <version>` brings it here.

</details>

Found a hole? Report it privately, as [SECURITY.md](.github/SECURITY.md) says. A page can run scripts and read your files, so only render pages you trust.

## Sponsors

[kenari](https://kenari.id) is an LLM gateway: one endpoint for the OpenAI and the Anthropic API, many model providers behind it, billed in Indonesian rupiah.

## Licence

Apache-2.0, see [`LICENSE`](LICENSE). Copyright 2026 Ginanjar Noviawan. `NOTICE.md` names the licences of the parts that others made.

## Thanks

[HyperFrames](https://github.com/heygen-com/hyperframes) by HeyGen (Apache-2.0) made the way of writing films that this engine reads, and parts of its runtime run in here unchanged. The launch film uses GSAP, Phosphor and Simple Icons, and the fonts Unbounded, Plus Jakarta Sans and JetBrains Mono. The marks in it belong to their owners.

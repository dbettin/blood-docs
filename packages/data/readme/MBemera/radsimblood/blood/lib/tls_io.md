<p align="center">
  <img src="docs/media/boot-bleed.gif" width="800" alt="Blood runs down the screen, then drains away to reveal the RadSim Sanguine artwork">
</p>

<h1 align="center">RadSim Blood</h1>

<p align="center">
  <b>A coding agent for your terminal, rewritten in Blood as one native binary.</b><br>
  <i>blood remembers. blood learns.</i>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/written_in-Blood_0.0.19-e11d48?style=flat-square&labelColor=0a0506" alt="Written in Blood 0.0.19">
  <img src="https://img.shields.io/badge/Python-not_needed-ff6b7a?style=flat-square&labelColor=0a0506" alt="Python not needed">
  <img src="https://img.shields.io/badge/license-MIT-7f1d1d?style=flat-square&labelColor=0a0506" alt="MIT license">
</p>

Give RadSim a task and it reads and edits files, runs commands, uses git, and reports back. This is [RadSim](https://github.com/MBemera/Radsim) rewritten in [Blood](https://github.com/anomalyco/blood), with a new look, its own typeface and a memory that lasts between sessions.

## The design

### It bleeds when it starts

Glossy 3D blood runs down over whatever is in your terminal, covers the screen, then drains away to reveal the RadSim banner. It takes about 2.5 seconds and any key skips it. The 73 frames were rendered in [Baku](https://github.com/anomalyco/baku) and are drawn over your live terminal.

| Setting | What you see |
|---|---|
| `/animations full` | The full bleed |
| `/animations subtle` | The banner animates in place |
| `/animations off` | The banner is just printed |

The full bleed needs Ghostty, Kitty or WezTerm running locally, a window of at least 70×14, and the source checkout. Anywhere else, including tmux and SSH, you get the in-place animation.

### Its own typeface: Sanguine

<p align="center">
  <img src="design/renders/sanguine-specimen.png" width="800" alt="Specimen sheet for the Sanguine typeface">
</p>

Sanguine is a faceted 5×8 display face drawn from scratch for RadSim. The agent replies in Sanguine, in blood red, while what you type stays in your normal terminal font, so you can always tell who is talking.

<p align="center">
  <img src="design/renders/sanguine-agent-font-options.png" width="800" alt="The four Sanguine agent styles: Classic, Bold, Italic and Bold Italic">
</p>

Pick a voice with `/font agent 1-4`, or use `/font agent off` for plain text. If replies still look plain, restart your terminal so it loads the font; `/font` tells you why. Use `/copy` to copy a reply as normal text.

The font is also available on its own at [MBemera/sanguine](https://github.com/MBemera/sanguine).

### The Blood Wraith

<p align="center">
  <img src="design/baku-blood-wraith.png" width="420" alt="The Blood Wraith, a faceted hooded figure with glowing, bleeding eyes">
</p>

RadSim's mascot. The terminal version is drawn by Blood code, and you can export it:

```sh
radsim-blood --render-logo wraith.svg
```

The same palette runs through the blood-pump spinner, progress bars, token meters, task panel and coloured diffs.

## Small and fast

| | RadSim Blood | Python RadSim 1.8.0 |
|---|---|---|
| Cold start (`--help`) | 2.69 ms | 82.17 ms |
| Idle RAM | 3.4 MB | 74.6 MB |
| Install size | 4.3 MB | 70.3 MB |
| Live OpenRouter chat | 1.60 s | 3.87 s |
| Live multi-tool run | 6.52 s | 6.44 s |

<sub>Same Linux x86-64 machine, using `google/gemini-3.5-flash-lite` through OpenRouter. Timings and RAM were measured on 23 December 2026, and the RadSim Blood binary size on 24 December. The size leaves out the 1.6 MB memory engine.</sub>

## Install

You need Clang 16+ and Blood 0.0.19, on Linux (x86-64 or arm64) or macOS (Apple Silicon).

**1. Install Blood**

```sh
curl -fsSLO https://github.com/anomalyco/blood/raw/HEAD/tools/install/install.sh && sh install.sh
export PATH="$HOME/.blood/bin:$PATH"
```

**2. Build RadSim Blood**

```sh
git clone https://github.com/MBemera/radsimblood.git
cd radsimblood
./build.sh
```

**3. Put it on your `PATH`**

```sh
mkdir -p ~/.local/bin
ln -sf "$PWD/blood/bin/radsim-blood" ~/.local/bin/radsim-blood
ln -sf "$PWD/blood/bin/bbb" ~/.local/bin/bbb
export PATH="$HOME/.local/bin:$PATH"
```

Keep the checkout: the boot bleed and self-rebuilding use it.

## Run

```sh
radsim-blood
```

The first run walks you through the terms, a provider and model, and your API key, which is saved to `~/.radsim/.env`. Run `radsim-blood --setup` to go through it again.

It works with OpenRouter, OpenAI, Anthropic and RunPod/vLLM. For a one-off task:

```sh
radsim-blood --print "Explain the layout of this repo"
```

## What else it does

- **Remembers.** [Blood Brain Barrier](https://github.com/MBemera/blood-brain-barrier) keeps memory on your machine and recalls it as you work. See `/memory`.
- **Learns.** It saves procedures that worked and reuses them. See `/skills`.
- **Takes your own commands.** Make one with `/cmd create <name> <prompt>`.
- **Rebuilds itself.** It can check, test and rebuild its own Blood source.

## More

- [README-BLOOD.md](README-BLOOD.md): every flag and command, how it compares with Python RadSim, and known gaps
- [design/](design): the scenes, font sources and renders
- [DISCLAIMER.md](DISCLAIMER.md) and [LICENSE](LICENSE)

Blood 0.0.19 is pre-alpha and its TLS is unaudited, so treat this as experimental.

<sub>GitHub doesn't recognise Blood yet, so this repo shows no language bar. The app is written in Blood; the Python and JavaScript files are design and test helpers.</sub>

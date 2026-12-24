# radsim-blood

## About RadSim

[RadSim](https://github.com/MBemera/Radsim) is a coding agent that runs in your terminal. You give it a task, and it reads and edits files, runs commands, uses git, and reports back.

## The rewrite

radsim-blood is RadSim rewritten in [Blood](https://github.com/anomalyco/blood) 0.0.19 as a single native binary. It doesn't need Python installed. It keeps the same RadSim command-line, startup banner and tools.

## Stats

radsim-blood vs Python RadSim 1.8.0, same Linux x86-64 machine, live runs on `google/gemini-3.5-flash-lite` via OpenRouter.

| | radsim-blood | Python RadSim |
|---|---|---|
| Cold start (`--help`) | 2.69 ms | 82.17 ms |
| Idle RAM | 3.4 MB | 74.6 MB |
| Install size | 2.64 MB | 70.3 MB |
| Live OpenRouter chat | 1.60 s | 3.87 s |
| Live multi-tool run | 6.52 s | 6.44 s |
| Live runs completed | 3/3 | 3/3 |

That's about 30× faster cold start, about 22× less idle RAM and about 27× smaller install.

## Install

You need Blood 0.0.19 (Linux x86-64 or arm64, or macOS on Apple Silicon). To install Blood:

```sh
curl -fsSLO https://github.com/anomalyco/blood/raw/HEAD/tools/install/install.sh && sh install.sh
export PATH="$HOME/.blood/bin:$PATH"
```

Then build and install radsim-blood:

```sh
git clone https://github.com/MBemera/radsim-blood.git
cd radsim-blood
./build.sh
mkdir -p ~/.local/bin
install -m 755 blood/bin/radsim-blood ~/.local/bin/radsim-blood
```

Check it installed:

```sh
radsim-blood --version
radsim-blood --help
```

If `radsim-blood` isn't found, add `~/.local/bin` to your `PATH`: `export PATH="$HOME/.local/bin:$PATH"`.

## Run

```sh
radsim-blood
```

The first time you run `radsim-blood`, the same setup wizard as Python RadSim walks you through accepting the terms, choosing a provider and model, and pasting your API key. It saves the key to `~/.radsim/.env` and goes straight into the `radsim>` prompt. You can also export `OPENROUTER_API_KEY` directly (or `OPENAI_API_KEY`, `ANTHROPIC_API_KEY` or `RUNPOD_API_KEY` with `--provider`). Run `radsim-blood --setup` or type `/setup` to run the wizard again.

Blood 0.0.19 is pre-alpha and its TLS is unaudited, so treat this as experimental.

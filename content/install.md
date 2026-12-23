---
title: Install
description: Install the blood command, check that it works and keep it up to date.
---

## Run the installer

On macOS or Linux, run:

```sh
curl -fsSLO https://github.com/anomalyco/blood/raw/HEAD/tools/install/install.sh &&
  sh install.sh
export PATH="$HOME/.blood/bin:$PATH"
blood --version
```

The installer puts `blood` and a precompiled standard library in `~/.blood`, and checks both against their SHA-256 sums. Add the `export` line to your shell's startup file so new terminals find `blood`.

You can also paste this prompt into a coding agent, which reads Blood's skill and installs it for you:

```text
Set up Blood from https://github.com/anomalyco/blood and read its skill.
```

## What you need

| Platform | Needs |
|---|---|
| macOS 15+ on Apple silicon | Xcode Command Line Tools |
| Linux x86-64 | glibc 2.27+, Clang 16+, an Intel Haswell or AMD Zen CPU or newer |
| Linux arm64 | glibc 2.27+, Clang 16+, an AWS Graviton2 or Raspberry Pi 5 CPU or newer |
| Windows 10/11 x86-64 | Experimental. See the [Windows guide](https://github.com/anomalyco/blood/blob/main/docs/windows-bootstrap.md). |

Blood compiles through Clang. On Debian or Ubuntu, `sudo apt install clang lld` installs it. If Clang isn't there, `blood test --engine vm` still runs tests in Blood's own interpreter.

By default Blood builds for recent CPUs: AVX2 on x86-64 and the Apple M1 on Macs. To build programs for older CPUs, set `BLOOD_CPU=generic`. WebAssembly builds also need `wasm-ld`.

## Keep it up to date

```sh
blood update           # install the latest release
blood update --check   # only say whether there is one
```

Blood never checks for updates by itself and sends no usage data. `blood update` fetches with `curl` (or `gh`), checks each archive's SHA-256 sum and refuses to downgrade. Blood can keep a local log of the commands you run, in `~/.blood/calls.jsonl`, but only when you turn it on with the `BLOOD_CALLS` environment variable. The log never leaves your machine.

Each release ships its upgrade notes next to the compiler, in `~/.blood/toolchains/<version>/share/migrations/`. `UPGRADE.md` covers what changed, and `api-diff.txt` lists every std signature that was added, removed or changed. Until 1.0, any release can break syntax, APIs and the cache format, so read both before you upgrade a real project.

A project can pin a compiler version. When you run `blood` inside it, Blood switches to that version and downloads it if you don't have it. See [Compiler versions](packages#compiler-version).

## Editor support

The repository's [`editors/`](https://github.com/anomalyco/blood/tree/main/editors) folder has highlighting for the common editors:

| Editor | What's there |
|---|---|
| VS Code, Cursor, Windsurf, VSCodium | A TextMate grammar packaged as an extension, in [`editors/textmate`](https://github.com/anomalyco/blood/tree/main/editors/textmate). It also works with Shiki and other TextMate highlighters. |
| Zed | An extension, in [`editors/zed`](https://github.com/anomalyco/blood/tree/main/editors/zed). Install it with **zed: install dev extension**. |
| Neovim 0.10+ | Filetype detection and `nvim-treesitter` setup, in [`editors/nvim`](https://github.com/anomalyco/blood/tree/main/editors/nvim). With lazy.nvim: `{ "anomalyco/blood", rtp = "editors/nvim" }`. |
| Anything with Tree-sitter | The grammar, published ready to compile at [anomalyco/tree-sitter-blood](https://github.com/anomalyco/tree-sitter-blood) |

`blood lsp` is a language server with diagnostics, hover, go to definition and symbols. The editor plugins don't start it for you yet, so point your editor's LSP client at `blood lsp` yourself.

## Offline help

The `blood` binary carries its own short guides, so you can read them without a network:

```sh
blood guide            # a one-screen start
blood guide std        # everyday std signatures
blood guide list       # every topic: language, ownership, effects, testing, ...
blood guide effects    # one topic
```

Next: [make your first project](first-project).

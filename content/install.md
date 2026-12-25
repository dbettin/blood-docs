---
title: Install
description: On macOS and Linux, one script installs the blood command.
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
| Windows 10/11 x86-64 | Experimental. See the [Windows guide](https://github.com/anomalyco/blood/blob/HEAD/docs/windows-bootstrap.md). |

Blood compiles through Clang, which you can install on Debian or Ubuntu with `sudo apt install clang lld`, and WebAssembly builds also need `wasm-ld`. Without Clang you can still run tests in Blood's own interpreter with `blood test --engine vm`.

By default Blood builds for recent CPUs: AVX2 on x86-64, Armv8.2 with dot product on Linux arm64, and the Apple M1 on Macs. If your programs have to run on older machines, set `BLOOD_CPU=generic`.

## Windows

Windows x86-64 support is experimental. Since 0.0.21, each release includes a `blood-<version>-windows-x86_64.zip` archive. Download [`install.ps1`](https://raw.githubusercontent.com/anomalyco/blood/HEAD/tools/install/install.ps1), read it, then run it:

```powershell
pwsh -File install.ps1 -Version latest
```

The installer checks the archive's SHA-256 sum, needs no administrator rights, installs into `%LOCALAPPDATA%\Programs\Blood` and adds its `bin` folder to your user `PATH`, so open a new terminal before you run `blood --version`. Pass `-Version X.Y.Z` to pick a release, `-InstallRoot DIR` to install somewhere else, or `-NoPathUpdate` to leave `PATH` alone.

To build programs you also need Clang 16 or newer with `lld-link`, the Visual Studio Build Tools with the C++ desktop workload, and a Windows 10 or 11 SDK. The [Windows guide](https://github.com/anomalyco/blood/blob/HEAD/docs/windows-bootstrap.md) covers building Blood from source and what has been tested.

## Keep it up to date

```sh
blood update           # install the latest release
blood update --check   # only say whether there is one
```

`blood update` reads `anoma.ly/release` to find the latest version, downloads it with `curl` (or `gh`), checks each archive's SHA-256 sum and refuses to downgrade. `--check` exits 0 when you're current, 1 when there's an update and 2 on an error. Blood never checks for updates on its own, and `BLOOD_OFFLINE=1` turns off its network access.

`blood update` doesn't work on Windows yet, so run `install.ps1` again instead.

Blood sends no usage data. If you set the `BLOOD_CALLS` environment variable, it logs the commands you run to `~/.blood/calls.jsonl` on your machine.

Each release ships its upgrade notes next to the compiler, in `~/.blood/toolchains/v<version>/share/migrations/`. `UPGRADE.md` covers what changed, and `api-diff.txt` lists every std signature that was added, removed or changed. Until 1.0, any release can break syntax, APIs and the cache format, so read both before you upgrade a project.

A project can [pin a compiler version](packages#compiler-version). When you run `blood` inside it, Blood switches to that version and downloads it if you don't have it, though the download doesn't work on Windows yet. Blood 0.0.20 changed the cache format, and pins older than 0.0.20 are still refused, so update an old pin with `blood toolchain use 0.0.22`.

## Editor support

The repository's [`editors/`](https://github.com/anomalyco/blood/tree/HEAD/editors) folder has highlighting for the common editors:

| Editor | What's there |
|---|---|
| VS Code, Cursor, Windsurf, VSCodium | A TextMate grammar packaged as an extension, in [`editors/textmate`](https://github.com/anomalyco/blood/tree/HEAD/editors/textmate). It also works with Shiki and other TextMate highlighters. |
| Zed | An extension, in [`editors/zed`](https://github.com/anomalyco/blood/tree/HEAD/editors/zed). Install it with **zed: install dev extension**. |
| Neovim 0.10+ | Filetype detection and `nvim-treesitter` setup, in [`editors/nvim`](https://github.com/anomalyco/blood/tree/HEAD/editors/nvim). With lazy.nvim: `{ "anomalyco/blood", rtp = "editors/nvim" }`. |
| Anything with Tree-sitter | The grammar, published ready to compile at [anomalyco/tree-sitter-blood](https://github.com/anomalyco/tree-sitter-blood) |

For diagnostics, hover, go to definition, document and workspace symbols, and folding ranges, there's `blood lsp`, a language server that talks over stdio. The editor plugins don't start it for you yet, so point your editor's LSP client at `blood lsp` yourself.

## Offline help

Short guides are compiled into the `blood` binary, so they work without a network connection:

```sh
blood guide            # a one-screen start
blood guide std        # everyday std signatures
blood guide list       # every topic: language, ownership, effects, testing, ...
blood guide effects    # one topic
```

Next: [make your first project](first-project).

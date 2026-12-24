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

By default Blood builds for recent CPUs: AVX2 on x86-64, Armv8.2 with dot product on Linux arm64, and the Apple M1 on Macs. To build programs for older CPUs, set `BLOOD_CPU=generic`. WebAssembly builds also need `wasm-ld`.

## Windows

Windows x86-64 support is experimental. Since 0.0.21, each release includes a `blood-<version>-windows-x86_64.zip` archive. Download [`install.ps1`](https://raw.githubusercontent.com/anomalyco/blood/HEAD/tools/install/install.ps1), read it, then run it:

```powershell
pwsh -File install.ps1 -Version latest
```

The installer checks the archive's SHA-256 sum, needs no administrator rights, installs into `%LOCALAPPDATA%\Programs\Blood` and adds its `bin` folder to your user `PATH`. Open a new terminal before you run `blood --version`. `-Version X.Y.Z` picks a release, `-InstallRoot DIR` another folder, and `-NoPathUpdate` leaves `PATH` alone.

To build programs you also need Clang 16 or newer with `lld-link`, the Visual Studio Build Tools with the C++ desktop workload, and a Windows 10 or 11 SDK. The [Windows guide](https://github.com/anomalyco/blood/blob/main/docs/windows-bootstrap.md) covers building Blood from source and what has been tested.

## Keep it up to date

```sh
blood update           # install the latest release
blood update --check   # only say whether there is one
```

`blood update` reads `anoma.ly/release` to find the latest version, downloads it with `curl` (or `gh`), checks each archive's SHA-256 sum and refuses to downgrade. `--check` exits 0 when you're current, 1 when there's an update and 2 on an error. Blood never checks for updates by itself. `BLOOD_OFFLINE=1` turns off network access.

On Windows, `blood update` doesn't work yet. Run `install.ps1` again instead.

Blood sends no usage data. If you set the `BLOOD_CALLS` environment variable, it logs the commands you run to `~/.blood/calls.jsonl` on your machine.

Each release ships its upgrade notes next to the compiler, in `~/.blood/toolchains/v<version>/share/migrations/`. `UPGRADE.md` covers what changed, and `api-diff.txt` lists every std signature that was added, removed or changed. Until 1.0, any release can break syntax, APIs and the cache format, so read both before you upgrade a project.

A project can pin a compiler version. When you run `blood` inside it, Blood switches to that version and downloads it if you don't have it. Blood 0.0.20 changed the cache format, and 0.0.21 still refuses pins older than 0.0.20, so update an old pin with `blood toolchain use 0.0.21`. Downloading a pinned version doesn't work on Windows yet. See [Compiler versions](packages#compiler-version).

## Editor support

The repository's [`editors/`](https://github.com/anomalyco/blood/tree/main/editors) folder has highlighting for the common editors:

| Editor | What's there |
|---|---|
| VS Code, Cursor, Windsurf, VSCodium | A TextMate grammar packaged as an extension, in [`editors/textmate`](https://github.com/anomalyco/blood/tree/main/editors/textmate). It also works with Shiki and other TextMate highlighters. |
| Zed | An extension, in [`editors/zed`](https://github.com/anomalyco/blood/tree/main/editors/zed). Install it with **zed: install dev extension**. |
| Neovim 0.10+ | Filetype detection and `nvim-treesitter` setup, in [`editors/nvim`](https://github.com/anomalyco/blood/tree/main/editors/nvim). With lazy.nvim: `{ "anomalyco/blood", rtp = "editors/nvim" }`. |
| Anything with Tree-sitter | The grammar, published ready to compile at [anomalyco/tree-sitter-blood](https://github.com/anomalyco/tree-sitter-blood) |

`blood lsp` is a language server that talks over stdio. It supports diagnostics, hover, go to definition, document and workspace symbols, and folding ranges. The editor plugins don't start it for you yet, so point your editor's LSP client at `blood lsp` yourself.

## Offline help

The `blood` binary includes short guides you can read offline:

```sh
blood guide            # a one-screen start
blood guide std        # everyday std signatures
blood guide list       # every topic: language, ownership, effects, testing, ...
blood guide effects    # one topic
```

Next: [make your first project](first-project).

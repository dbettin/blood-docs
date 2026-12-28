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

The installer puts `blood` and a precompiled standard library in `~/.blood`. It checks both against their SHA-256 sums. Add the `export` line to your shell's startup file so new terminals find `blood`.

If you use a coding agent, you can paste this prompt into it instead. The agent reads Blood's skill and installs Blood for you:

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

Blood compiles through Clang. On Debian or Ubuntu, install it with `sudo apt install clang lld`. WebAssembly builds also need `wasm-ld`. If you don't have Clang, you can still run tests in Blood's own interpreter with `blood test --engine vm`.

By default Blood builds for recent CPUs: AVX2 on x86-64, Armv8.2 with dot product on Linux arm64, and the Apple M1 on Macs. If your programs have to run on older machines, set `BLOOD_CPU=generic`.

## Windows

Windows x86-64 support is experimental. Since 0.0.21, each release includes a `blood-<version>-windows-x86_64.zip` archive. Download [`install.ps1`](https://raw.githubusercontent.com/anomalyco/blood/HEAD/tools/install/install.ps1), read it, then run it:

```powershell
pwsh -File install.ps1 -Version latest
```

The installer checks the archive's SHA-256 sum and doesn't need administrator rights. It installs into `%LOCALAPPDATA%\Programs\Blood` and adds its `bin` folder to your user `PATH`, so open a new terminal before you run `blood --version`. Pass `-Version X.Y.Z` to pick a release, `-InstallRoot DIR` to install somewhere else, or `-NoPathUpdate` to leave `PATH` alone.

To build programs you also need Clang 16 or newer with `lld-link`, the Visual Studio Build Tools with the C++ desktop workload, and a Windows 10 or 11 SDK. The [Windows guide](https://github.com/anomalyco/blood/blob/HEAD/docs/windows-bootstrap.md) explains how to build Blood from source and lists what has been tested.

## Keep it up to date

```sh
blood update           # install the latest release
blood update --check   # only say whether there is one
```

`blood update` looks up the latest version at `anoma.ly/release` and downloads it with `curl` (or `gh`). It checks each archive's SHA-256 sum and never installs a version older than the one you have. `--check` exits 0 when you're current, 1 when there's an update and 2 on an error. Blood never checks for updates on its own. If you set `BLOOD_OFFLINE=1`, it doesn't touch the network at all.

On Windows, where `blood update` doesn't work yet, run `install.ps1` again to update.

Blood sends no usage data. If you set the `BLOOD_CALLS` environment variable, it logs the commands you run to `~/.blood/calls.jsonl` on your machine.

Each release ships its upgrade notes next to the compiler, in `~/.blood/toolchains/v<version>/share/migrations/`. `UPGRADE.md` describes what changed. `api-diff.txt` lists every std signature that was added, removed or changed. Read both before you upgrade a project, because until 1.0 any release can break syntax, APIs and the cache format.

A project can [pin a compiler version](packages#compiler-version). When you run `blood` inside it, Blood switches to that version and downloads it if you don't have it, though the download doesn't work on Windows yet. Blood {{VERSION}} refuses to run in a project pinned to anything older. Update the pin with `blood toolchain use {{VERSION}}`.

## Editor support

Neovim can use `blood lsp`, the language server in the compiler, for errors, hover and go to definition. Zed and VS Code have highlighting only. [Editor support](editors) has the setup for each one.

## Offline help

Short guides are compiled into the `blood` binary and work without a network connection:

```sh
blood guide            # a one-screen start
blood guide std        # everyday std signatures
blood guide list       # every topic: language, ownership, effects, testing, ...
blood guide effects    # one topic
```

Next: [make your first project](first-project).

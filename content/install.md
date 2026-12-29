---
title: Install
description: Blood has prebuilt releases for Macs with Apple silicon, Linux on x86-64 and arm64, and, as an experiment, Windows on x86-64.
---

## Install Blood

Blood compiles your programs through Clang, and every system needs Clang 16 or newer. The steps differ for each system.

<div class="os" data-os="macOS">

### macOS

You need macOS 15 or newer on an Apple silicon Mac. Clang comes with the Xcode Command Line Tools. If you don't have them, install them first:

```sh
xcode-select --install
```

Then run the installer:

```sh
curl -fsSL https://blood-lang.org/install.sh | sh
export PATH="$HOME/.blood/bin:$PATH"
blood --version
```

The installer puts `blood` and a precompiled standard library in `~/.blood`. It checks both against their SHA-256 sums before it unpacks them. Add the `export` line to `~/.zshrc` so new terminals find `blood`.

Apple's Clang can't build WebAssembly. For `--target wasm32-wasip1` builds, run `brew install llvm lld`. Blood finds Homebrew's Clang without any setup.

</div>

<div class="os" data-os="Linux">

### Linux

You need glibc 2.27 or newer. On x86-64, the oldest CPUs Blood runs on are Intel Haswell and AMD Zen. On arm64, they're the AWS Graviton2 and the Raspberry Pi 5.

Install Clang and `lld` with your distribution's package manager. The `lld` package also gives you `wasm-ld` for WebAssembly builds.

```sh
sudo apt install clang lld     # Debian, Ubuntu
sudo dnf install clang lld     # Fedora
sudo pacman -S clang lld       # Arch
```

Check the version with `clang --version`. Ubuntu 22.04 and Debian 12 still install Clang 14. On those, add a newer release from [apt.llvm.org](https://apt.llvm.org), such as `clang-19`. Blood uses the newest `clang-NN` it finds on your `PATH`.

Then run the installer:

```sh
curl -fsSL https://blood-lang.org/install.sh | sh
export PATH="$HOME/.blood/bin:$PATH"
blood --version
```

The installer puts `blood` and a precompiled standard library in `~/.blood`. It checks both against their SHA-256 sums before it unpacks them. Add the `export` line to `~/.bashrc`, or your shell's startup file, so new terminals find `blood`.

Blood builds for recent CPUs by default: AVX2 on x86-64 and Armv8.2 with dot product on arm64. If your programs have to run on older machines, set `BLOOD_CPU=generic`.

</div>

<div class="os" data-os="Windows">

### Windows

Windows support is experimental. You need 64-bit Windows 10 or 11 on x86-64. Blood links with Clang's `lld-link` against the Windows SDK, so install LLVM and the Visual Studio Build Tools with the C++ desktop workload:

```powershell
winget install LLVM.LLVM
winget install Microsoft.VisualStudio.2022.BuildTools --override "--quiet --wait --add Microsoft.VisualStudio.Workload.VCTools --includeRecommended"
```

Blood finds Clang in LLVM's usual install folder, so it doesn't have to be on your `PATH`.

Each release has a `blood-<version>-windows-x86_64.zip` archive. Download the installer script, read it, then run it:

```powershell
Invoke-WebRequest https://raw.githubusercontent.com/anomalyco/blood/HEAD/tools/install/install.ps1 -OutFile install.ps1
pwsh -File install.ps1 -Version latest
```

`pwsh` is PowerShell 7. The script also runs in the Windows PowerShell 5.1 that comes with Windows, as `powershell -File install.ps1 -Version latest`.

The installer checks the archive's SHA-256 sum and doesn't need administrator rights. It installs into `%LOCALAPPDATA%\Programs\Blood` and adds its `bin` folder to your user `PATH`. Open a new terminal before you run `blood --version`. Pass `-Version X.Y.Z` to pick a release, `-InstallRoot DIR` to install somewhere else, or `-NoPathUpdate` to leave `PATH` alone.

To update, run `install.ps1` again, because `blood update` doesn't work on Windows yet. For programs that have to run on CPUs without AVX2, set `BLOOD_CPU=x86-64`. The [Windows guide](https://github.com/anomalyco/blood/blob/v{{VERSION}}/docs/windows-bootstrap.md) explains how to build Blood from source and lists what has been tested.

</div>

If you don't have Clang yet, you can still run tests in Blood's own interpreter with `blood test --engine vm`.

## With a coding agent

If you use a coding agent, you can paste this prompt into it instead. The agent reads Blood's skill and installs Blood for you:

```text
Set up Blood from https://github.com/anomalyco/blood and read its skill.
```

## Keep it up to date

```sh
blood update           # install the latest release
blood update --check   # only say whether there is one
```

On macOS and Linux, `blood update` looks up the latest version at `anoma.ly/release` and downloads it with `curl` (or `gh`). It checks each archive's SHA-256 sum and never installs a version older than the one you have. `--check` exits 0 when you're current, 1 when there's an update and 2 on an error. Blood never checks for updates on its own. If you set `BLOOD_OFFLINE=1`, it doesn't touch the network at all.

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

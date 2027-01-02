---
title: Getting started
description: Install Blood on macOS, Linux or Windows, then set up your editor to show its errors as you type.
---

Blood runs on Macs with Apple silicon and on Linux. Windows support is experimental. Once Blood is installed, your editor can run its language server, `blood lsp`, which ships with the compiler.

## Install Blood

Blood compiles your programs through Clang, so every system needs Clang 16 or newer. Building for arm64 on macOS or Linux needs more: Clang 18, or Apple's Clang 17.

Install Clang first, then run Blood's installer. The steps differ for each system.

<div class="os" data-os="macOS">

### macOS

You need macOS 15 or newer on an Apple silicon Mac. Clang comes with the Xcode Command Line Tools. If you don't have them, install them first:

```sh
xcode-select --install
```

Since Blood 0.0.30, `clang --version` has to print Apple clang version 17 or newer, which comes with Xcode 16.3 and its Command Line Tools. With an older Clang, every build stops with an error that names the Clang it found.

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

Check the version with `clang --version`. Ubuntu 22.04 and Debian 12 still install Clang 14. On those, add a newer release from [apt.llvm.org](https://apt.llvm.org), such as `clang-19`.

Blood uses the newest `clang-NN` it finds on your `PATH`. On an arm64 machine, or to build for one, Blood 0.0.30 needs Clang 18 or newer. Debian 12 has no `clang-18` package, so install `clang-19` and `lld-19` there.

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

The installer checks the archive's SHA-256 sum and doesn't need administrator rights. It installs into `%LOCALAPPDATA%\Programs\Blood` and adds its `bin` folder to your user `PATH`. Open a new terminal before you run `blood --version`.

| Option | What it does |
|---|---|
| `-Version X.Y.Z` | Picks a release |
| `-InstallRoot DIR` | Installs somewhere else |
| `-NoPathUpdate` | Leaves `PATH` alone |

To update, run `install.ps1` again, because `blood update` doesn't work on Windows yet. For programs that have to run on CPUs without AVX2, set `BLOOD_CPU=x86-64`. The [Windows guide](https://github.com/anomalyco/blood/blob/v{{VERSION}}/docs/windows-bootstrap.md) explains how to build Blood from source and lists what has been tested.

</div>

If you don't have Clang yet, you can still run tests in Blood's own interpreter with `blood test --engine vm`.

## With a coding agent

If you use a coding agent, you can paste this prompt into it instead. The agent reads Blood's skill and installs Blood for you:

```text
Set up Blood from https://github.com/anomalyco/blood and read its skill.
```

The [Agents](with-agents) section has the rest: how to install the [Blood skill](agent-skill) by hand, and how to connect an agent to this site's [MCP server](mcp) so it can search these docs and run Blood code.

## Editor support

Blood's language server, `blood lsp`, ships with the compiler. It marks errors as you type, shows a name's signature and doc comment on hover, and jumps to definitions. It can't complete, rename or format code yet.

<div class="ed-cards">
<a class="ed-card" href="#neovim"><span class="ed-head"><span class="ed-icon nvim"></span><b>Neovim</b></span><span class="ed-chip on">Language server</span></a>
<a class="ed-card" href="#vs-code"><span class="ed-head"><span class="ed-icon vscode"></span><b>VS Code</b></span><span class="ed-chip on">Community extension</span></a>
<a class="ed-card" href="#jetbrains-ides"><span class="ed-head"><span class="ed-icon jetbrains"></span><b>JetBrains</b></span><span class="ed-chip on">Community plugin</span></a>
<a class="ed-card" href="#zed"><span class="ed-head"><span class="ed-icon zed"></span><b>Zed</b></span><span class="ed-chip">Highlighting only</span></a>
</div>

### Neovim

With Neovim 0.11 or newer, add this to `init.lua`:

```lua title="init.lua"
vim.filetype.add({ extension = { blood = "blood" } })

vim.lsp.config("blood", {
  cmd = { "blood", "lsp" },
  filetypes = { "blood" },
  root_markers = { "workspace.blood", "package.blood" },
})
vim.lsp.enable("blood")
```

The server starts when you open a `.blood` file in a package. If nothing happens, run `:checkhealth vim.lsp`.

For highlighting and indentation, add Blood's `editors/nvim` folder with lazy.nvim:

```lua title="lua/plugins/blood.lua"
return {
  "anomalyco/blood",
  tag = "v{{VERSION}}",
  config = function(plugin)
    local dir = plugin.dir .. "/editors/nvim"
    vim.opt.rtp:append(dir)
    vim.cmd.source(dir .. "/ftdetect/blood.lua")
  end,
}
```

Then follow the [Tree-sitter steps](https://github.com/anomalyco/blood/blob/v{{VERSION}}/editors/nvim/README.md#2-tree-sitter-highlighting-and-folds) in Blood's Neovim notes and run `:TSInstall blood`.

### VS Code

Install a community extension from the marketplace. Each one runs `blood lsp` and needs `blood` on your `PATH`.

| Extension | Adds |
|---|---|
| [Blood, by Legacy Code HQ](https://marketplace.visualstudio.com/items?itemName=legacycodehq.blood) | Completion and find references. The most installed |
| [Blood Tools](https://marketplace.visualstudio.com/items?itemName=r5n.blood-tools) | Completion, rename, quick fixes, debugging and a test runner |
| [Bloodier](https://marketplace.visualstudio.com/items?itemName=bloodier.bloodier) | A code formatter, completion and a test runner |
| [Blood, by tobilg](https://marketplace.visualstudio.com/items?itemName=tobilg.vscode-blood) | The language server and a file icon, nothing else |

Cursor, Windsurf and VSCodium find the first three on Open VSX.

> [!NOTE]
> These come from other people and weren't tested for these docs. Turn on one at a time, or you'll see every error twice.

### JetBrains IDEs

Install [Blood Language](https://plugins.jetbrains.com/plugin/37676-blood-language) from **Settings | Plugins | Marketplace**, in any JetBrains IDE from 2026.2 on.

- Errors and tests come from the `blood` on your `PATH`.
- Completion, rename and quick fixes come from the plugin itself, not from `blood lsp`.

It's a community plugin and wasn't tested for these docs.

### Zed

1. Run `git clone https://github.com/anomalyco/blood`.
2. In Zed, run **zed: install dev extension** from the command palette.
3. Choose the `editors/zed` folder.

You get highlighting, indentation and the outline. Zed doesn't show errors yet ([#4295](https://github.com/anomalyco/blood/issues/4295)), so run `blood check` in its terminal.

### Other editors

Set the editor's language server command to `blood lsp`. It talks over standard input and output.

For highlighting, use one of these:

- Sublime Text: copy [one file](https://github.com/anomalyco/blood/blob/v{{VERSION}}/editors/sublime/README.md#install).
- TextMate grammars, as Shiki reads them: [`blood.tmLanguage.json`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/editors/textmate).
- Tree-sitter: [`editors/tree-sitter`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/editors/tree-sitter) in Blood's repository.

## Keep it up to date

```sh
blood update           # install the latest release
blood update --check   # only say whether there is one
```

On macOS and Linux, `blood update` looks up the latest version at `anoma.ly/release` and downloads it with `curl` (or `gh`). It checks each archive's SHA-256 sum. It never installs a version older than the one you have.

`--check` sets the exit code:

- 0 when you're current
- 1 when there's an update
- 2 on an error

Blood never checks for updates on its own. If you set `BLOOD_OFFLINE=1`, it doesn't touch the network at all.

Blood sends no usage data. If you set the `BLOOD_CALLS` environment variable, it logs the commands you run to `~/.blood/calls.jsonl` on your machine.

Each release ships its upgrade notes next to the compiler, in `~/.blood/toolchains/v<version>/share/migrations/`. - `UPGRADE.md` describes what changed.
- `api-diff.txt` lists every std signature that was added, removed or changed.

Read both before you upgrade a project, because until 1.0 any release can break syntax, APIs and the cache format.

A project can [pin a compiler version](packages#compiler-version). When you run `blood` inside it, Blood switches to that version and downloads it if you don't have it. The download doesn't work on Windows yet.

Blood {{VERSION}} refuses to run in a project pinned to anything older. Update the pin with `blood toolchain use {{VERSION}}`.

## Using Blood in CI

On GitHub Actions, Blood's `setup-blood` action installs the compiler your project pins with `toolchain:` in `workspace.blood` or `package.blood`, and caches it between runs. It runs on Linux x86-64 and macOS arm64 runners. You still install Clang yourself.

The action's package cache points at `~/.cache/blood/pkgs`, but since 0.0.23 Blood keeps fetched packages in `~/.cache/blood/v1/pkgs`, so that cache restores nothing. Cache the right folder with `actions/cache`, as this workflow does. It also keeps `~/.cache/blood/objs`, the compiled objects Blood can reuse:

```yaml
name: CI

on: [push, pull_request]

permissions:
  contents: read

jobs:
  test:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v7

      - name: Install Clang
        run: sudo apt-get update -qq && sudo apt-get install -y -qq clang lld

      - id: blood
        uses: anomalyco/blood/.github/actions/setup-blood@v{{VERSION}}

      - name: Cache Blood packages and objects
        uses: actions/cache@v4
        with:
          path: |
            ~/.cache/blood/v1/pkgs
            ~/.cache/blood/objs
          key: blood-${{ runner.os }}-${{ steps.blood.outputs.version }}-${{ hashFiles('**/package.lock') }}
          restore-keys: |
            blood-${{ runner.os }}-${{ steps.blood.outputs.version }}-

      - run: blood pkg fetch
      - run: blood check
      - run: blood test
```

The `@v{{VERSION}}` tag picks the action's own code. The compiler version still comes from your pin.

If you set `BLOOD_CACHE_DIR`, Blood uses that folder instead of `~/.cache/blood` and keeps packages in its `v1/pkgs`. Cache that path. It has to be outside the checkout.

For a private repository or private packages, pass `token: ${{ secrets.GITHUB_TOKEN }}` (or a token that can read them) to the action.

> [!WARNING]
> The action signs `gh` in on the runner with that token. Use it only on runners that are thrown away after the job, as GitHub's own are.

Without a terminal, Blood doesn't download a missing pinned compiler: it stops with a message to run `blood toolchain install`. The action installs the pinned version, so this only matters if you install Blood another way. Set `BLOOD_TOOLCHAIN_AUTO=1` to let Blood download it.

`blood pkg fetch --frozen` works only from the cache and never runs `git`.

A fresh clone starts with an empty store, so the first `blood check` in a job rebuilds what the cached objects don't cover.

Blood can keep a store in a folder you name with `BLOOD_DB`, a setting Blood plans to remove. If you use it:

- Put it outside the checkout.
- Give each workspace its own folder. Since 0.0.26 a store that belongs to another workspace makes the command exit 2.

Instead of the action, you can run the install script, as this site's own CI does. It reads the pin from `workspace.blood`:

```yaml
      - name: Install the Blood version workspace.blood pins
        run: |
          version=$(sed -n 's/.*toolchain: "\(.*\)".*/\1/p' workspace.blood)
          curl -fsSL "https://raw.githubusercontent.com/anomalyco/blood/v$version/tools/install/install.sh" -o "$RUNNER_TEMP/install.sh"
          sh "$RUNNER_TEMP/install.sh" --version "$version"
          echo "$HOME/.blood/bin" >> "$GITHUB_PATH"
```

## Offline help

Short guides are compiled into the `blood` binary and work without a network connection:

```sh
blood guide            # a one-screen start
blood guide std        # everyday std signatures
blood guide list       # every topic: language, ownership, effects, testing, ...
blood guide effects    # one topic
```

Next: [make your first project](first-project).

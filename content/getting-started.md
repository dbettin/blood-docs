---
title: Getting started
description: Install Blood on macOS, Linux or Windows, then set up your editor to show its errors as you type.
---

Blood runs on Macs with Apple silicon and on Linux. Windows support is experimental. Once Blood is installed, your editor can run its language server, `blood lsp`, which ships with the compiler.

## Install Blood

Blood compiles your programs through Clang, so every system needs Clang 16 or newer. Building for arm64 on macOS or Linux needs more: Clang 18, or Apple's Clang 17. Install Clang first, then run Blood's installer. The steps differ for each system.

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

Check the version with `clang --version`. Ubuntu 22.04 and Debian 12 still install Clang 14. On those, add a newer release from [apt.llvm.org](https://apt.llvm.org), such as `clang-19`. Blood uses the newest `clang-NN` it finds on your `PATH`. On an arm64 machine, or to build for one, Blood 0.0.30 needs Clang 18 or newer. Debian 12 has no `clang-18` package, so install `clang-19` and `lld-19` there.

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

The [Agents](with-agents) section has the rest: how to install the [Blood skill](agent-skill) by hand, and how to connect an agent to this site's [MCP server](mcp) so it can search these docs and run Blood code.

## Editor support

Blood's language server ships with the compiler as `blood lsp`.

- It marks errors while you type, before you save.
- Hover over a name and it shows the signature and doc comment.
- It jumps to definitions and folds blocks.
- It lists the symbols that editors put in their outline.

The extensions in Blood's own repository don't start it yet. Outside Neovim, you need a community extension or your editor's own language server setting.

<div class="ed-cards">
<a class="ed-card" href="#neovim"><span class="ed-head"><span class="ed-icon nvim"></span><b>Neovim</b></span><span class="ed-chip on">Language server</span></a>
<a class="ed-card" href="#vs-code-and-compatible-editors"><span class="ed-head"><span class="ed-icon vscode"></span><b>VS Code</b></span><span class="ed-chip on">Community extension</span></a>
<a class="ed-card" href="#zed"><span class="ed-head"><span class="ed-icon zed"></span><b>Zed</b></span><span class="ed-chip">Highlighting only</span></a>
<a class="ed-card" href="#other-editors"><span class="ed-head"><span class="ed-icon other"></span><b>Other editors</b></span><span class="ed-chip">Your own setup</span></a>
</div>

### Feature support

<div class="ed-matrix">

| | <span class="ed-icon nvim"></span>Neovim | <span class="ed-icon vscode"></span>VS Code<small>Blood's extension</small> | <span class="ed-icon vscode"></span>VS Code<small>community</small> | <span class="ed-icon zed"></span>Zed | <span class="ed-icon sublime"></span>Sublime Text |
|---|---|---|---|---|---|
| Highlighting | <i class="y">Yes</i> | <i class="y">Yes</i> | <i class="y">Yes</i> | <i class="y">Yes</i> | <i class="y">Yes</i> |
| Errors as you type | <i class="y">Yes</i> | <i class="n">No</i> | <i class="y">Yes</i> | <i class="n">No</i> | <i class="n">No</i> |
| Hover docs | <i class="y">Yes</i> | <i class="n">No</i> | <i class="y">Yes</i> | <i class="n">No</i> | <i class="n">No</i> |
| Go to definition | <i class="y">Yes</i> | <i class="n">No</i> | <i class="y">Yes</i> | <i class="n">No</i> | <i class="n">No</i> |
| Outline | <i class="y">Yes</i> | <i class="n">No</i> | <i class="y">Yes</i> | <i class="y">Yes</i> | <i class="n">No</i> |
| Completion | <i class="n">No</i> | <i class="n">No</i> | <i class="y">Yes</i> | <i class="n">No</i> | <i class="n">No</i> |
| Formatting | <i class="n">No</i> | <i class="n">No</i> | <i class="y">Yes</i><small>Bloodier</small> | <i class="n">No</i> | <i class="n">No</i> |

</div>

The Neovim column was tested with Blood 0.0.26. The Zed, Sublime Text and first VS Code columns come from the editor files in Blood 0.0.26. The community column comes from the extensions' own pages.

### Neovim

You need Neovim 0.11 or newer, with `blood` on the `PATH` Neovim starts with. Add this to `init.lua`:

```lua title="init.lua"
vim.filetype.add({ extension = { blood = "blood" } })

vim.lsp.config("blood", {
  cmd = { "blood", "lsp" },
  filetypes = { "blood" },
  root_markers = { "workspace.blood", "package.blood" },
})
vim.lsp.enable("blood")
```

The server attaches when you open a `.blood` file in a package. Neovim's usual keys then work:

| Key | What it does |
|---|---|
| `K` | Shows the signature and doc comment |
| `Ctrl-]` | Goes to the definition |
| `gO` | Lists the file's symbols |
| `]d` and `[d` | Move to the next or previous error |

If nothing happens, run `:checkhealth vim.lsp`. When Neovim can't find the compiler, it prints `'blood' is not executable`.

This setup was tested with Blood 0.0.26 and Neovim 0.13.0. A type error showed up while the change was still unsaved. Hover, go to definition, the file's symbols and folding also worked.

For highlighting, add the [Tree-sitter grammar](https://github.com/anomalyco/tree-sitter-blood):

1. Add the `nvim-treesitter` lines from Blood's [Neovim notes](https://github.com/anomalyco/blood/blob/v{{VERSION}}/editors/nvim/README.md#2-tree-sitter-highlighting-and-folds). The notes have lines for both branches of `nvim-treesitter`.
2. Run `:TSInstall blood` to build the grammar.

The mirror still holds the grammar from Blood 0.0.19. Newer syntax, such as trailing closures without parentheses and `let assert`, can highlight wrongly. For the current grammar, run `npx tree-sitter generate` in `editors/tree-sitter/` of a Blood checkout at v{{VERSION}}. Then point the same lines at that folder, as the notes show.

#### Indentation and comments with lazy.nvim

Blood's `editors/nvim` folder adds indentation, `//` comments for `gc` and `gq`, and the Tree-sitter queries. With lazy.nvim, add this plugin spec:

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

The lazy.nvim snippet in Blood's Neovim README at 0.0.26 doesn't work as written: lazy.nvim has no `rtp` option, so Neovim never loads the folder's indentation and comment settings.

### VS Code and compatible editors

Blood's own extension isn't in the marketplace. Build it from a copy of the repository:

```sh title="Terminal"
git clone https://github.com/anomalyco/blood
cd blood/editors/textmate
bunx @vscode/vsce package --no-dependencies
code --install-extension blood-0.1.0.vsix
```

In the other editors, replace `code` with `cursor`, `windsurf` or `codium`. The extension adds highlighting, closing brackets and quotes, `//` comment toggling and indentation. It doesn't start the language server.

To set breakpoints in VS Code, add the CodeLLDB extension too. Blood's [debugger setup](https://github.com/anomalyco/blood/blob/v{{VERSION}}/editors/textmate/README.md#debug-a-program) has the two files it needs.

#### Community extensions

Other people publish these. Each one shows errors as you type and needs `blood` installed for them.

| Extension | What it adds |
|---|---|
| [Blood, by Legacy Code HQ](https://marketplace.visualstudio.com/items?itemName=legacycodehq.blood) | Runs `blood lsp` and adds its own server for completion and find references. It had the most installs in December 2026 |
| [Blood Tools](https://marketplace.visualstudio.com/items?itemName=r5n.blood-tools) | Completion, rename, find references, quick fixes, debugging and a test runner |
| [Bloodier](https://marketplace.visualstudio.com/items?itemName=bloodier.bloodier) | A code formatter, which Blood itself doesn't have. It also has completion, find references and a test runner |
| [Blood, by tobilg](https://marketplace.visualstudio.com/items?itemName=tobilg.vscode-blood) | Starts `blood lsp` and adds a file icon. It's the smallest of the four |

The first three are also on Open VSX, which is where Cursor, Windsurf and VSCodium look for extensions. None of them come from the Blood project, and none were tested for these docs. Read the source before you install one. Turn on only one at a time, or you'll see every error twice.

### IntelliJ IDEA and other JetBrains IDEs

[Blood Language](https://plugins.jetbrains.com/plugin/37676-blood-language) is a community plugin for IntelliJ IDEA, Android Studio and the other JetBrains IDEs from 2026.2 on. Install it from **Settings | Plugins | Marketplace**. It runs the `blood` on your `PATH` for compiler errors as you type and for tests, which it shows as a tree you can rerun.

It doesn't use `blood lsp`. The plugin finds names itself, which gives it completion, rename and find usages. Completion fits the place you type: inside `needs { }` it offers only services, and inside `fails { }` only errors. Quick fixes add everything a function's `needs` or `fails` lacks, fill in missing `match` arms, or wrap a failing call in `try` and `catch`.

Version 1.150 added Extract Function, Change Signature, Implement Trait and Call Hierarchy. It also shows the warnings of `blood lint` once a file has no errors. Version 1.151 writes the type of a `let` that doesn't state one in gray. Version 1.152 goes from a service to the layers and `provide` blocks that supply it, from the icon at `needs` or with **Navigate | Related Symbol**. Tests that Blood skipped because they passed before with the same code get a gray check mark instead of a green one. New versions come out on [GitHub](https://github.com/jonnyzzz/ij-blood/releases) first and can take two working days to reach the Marketplace.

The plugin doesn't infer types the way the compiler does. Its README says a method call can then lead to several definitions or to none, and Extract Function refuses code whose types it isn't sure of. Eugene Petrenko writes it, [on GitHub](https://github.com/jonnyzzz/ij-blood). It wasn't tested for these docs.

### Zed

The Blood extension isn't in Zed's extension store. To install it from a copy of the Blood repository:

1. Run `git clone https://github.com/anomalyco/blood`.
2. In Zed, open the command palette and run **zed: install dev extension**.
3. Choose the `editors/zed` folder in your copy.

You get highlighting, matching brackets, indentation and the outline panel. Zed won't show errors or hover text, because the extension doesn't start `blood lsp` yet ([#4295](https://github.com/anomalyco/blood/issues/4295)). Until it does, run `blood check` in Zed's terminal.

### Other editors

If your editor lets you name a language server's command, use `blood lsp`. It talks over standard input and output. Some editors add `--stdio` to the command, which works since 0.0.26.

For highlighting in Sublime Text, copy [one file](https://github.com/anomalyco/blood/blob/v{{VERSION}}/editors/sublime/README.md#install). Editors and highlighters that read TextMate grammars, such as Shiki, can load [`blood.tmLanguage.json`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/editors/textmate). For editors that use Tree-sitter, take the [Tree-sitter grammar](https://github.com/anomalyco/tree-sitter-blood). That mirror is still at Blood 0.0.19; the current grammar is in [`editors/tree-sitter`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/editors/tree-sitter), where you generate the parser yourself.

### What the language server can't do yet

| Missing | What to do instead | Issue |
|---|---|---|
| Completion, rename and find references | `blood show --callers NAME` lists a function's callers | [#932](https://github.com/anomalyco/blood/issues/932) |
| Going to a definition in `std` | `blood show NAME` prints its source | [#2117](https://github.com/anomalyco/blood/issues/2117) |
| Formatting | There's no `blood fmt` either. Bloodier has its own formatter | [#1166](https://github.com/anomalyco/blood/issues/1166) |
| Picking up a new Blood on macOS | Restart the editor after you update | [#4231](https://github.com/anomalyco/blood/issues/4231) |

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

Each release ships its upgrade notes next to the compiler, in `~/.blood/toolchains/v<version>/share/migrations/`. `UPGRADE.md` describes what changed. `api-diff.txt` lists every std signature that was added, removed or changed. Read both before you upgrade a project, because until 1.0 any release can break syntax, APIs and the cache format.

A project can [pin a compiler version](packages#compiler-version). When you run `blood` inside it, Blood switches to that version and downloads it if you don't have it, though the download doesn't work on Windows yet. Blood {{VERSION}} refuses to run in a project pinned to anything older. Update the pin with `blood toolchain use {{VERSION}}`.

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

Without a terminal, Blood doesn't download a missing pinned compiler: it stops and tells you to run `blood toolchain install`. The action installs the pinned version, so this only matters if you install Blood another way. Set `BLOOD_TOOLCHAIN_AUTO=1` to let Blood download it. `blood pkg fetch --frozen` works only from the cache and never runs `git`.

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

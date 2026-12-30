---
title: Editor support
description: Neovim can run Blood's language server today. VS Code needs a community extension for it, and Zed only highlights Blood for now.
---

Blood's language server ships with the compiler as `blood lsp`. It marks errors while you type, before you save. Hover over a name and it shows the signature and doc comment. It also jumps to definitions, folds blocks and lists the symbols that editors put in their outline. The extensions in Blood's own repository don't start it yet. Outside Neovim, you need a community extension or your editor's own language server setting.

<div class="ed-cards">
<a class="ed-card" href="#neovim"><span class="ed-head"><span class="ed-icon nvim"></span><b>Neovim</b></span><span class="ed-chip on">Language server</span></a>
<a class="ed-card" href="#vs-code-and-compatible-editors"><span class="ed-head"><span class="ed-icon vscode"></span><b>VS Code</b></span><span class="ed-chip on">Community extension</span></a>
<a class="ed-card" href="#zed"><span class="ed-head"><span class="ed-icon zed"></span><b>Zed</b></span><span class="ed-chip">Highlighting only</span></a>
<a class="ed-card" href="#other-editors"><span class="ed-head"><span class="ed-icon other"></span><b>Other editors</b></span><span class="ed-chip">Your own setup</span></a>
</div>

## Feature support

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

## Neovim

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

For highlighting, add the [Tree-sitter grammar](https://github.com/anomalyco/tree-sitter-blood). Blood's [Neovim notes](https://github.com/anomalyco/blood/blob/v{{VERSION}}/editors/nvim/README.md#2-tree-sitter-highlighting-and-folds) have the `nvim-treesitter` lines for both of its branches. Once those are in, `:TSInstall blood` builds the grammar. The mirror still holds the grammar from Blood 0.0.19, so newer syntax such as trailing closures without parentheses and `let assert` can highlight wrongly. For the current grammar, run `npx tree-sitter generate` in `editors/tree-sitter/` of a Blood checkout at v{{VERSION}} and point the same lines at that folder, as the notes show.

### Indentation and comments with lazy.nvim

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

## VS Code and compatible editors

Blood's own extension isn't in the marketplace. Build it from a copy of the repository:

```sh title="Terminal"
git clone https://github.com/anomalyco/blood
cd blood/editors/textmate
bunx @vscode/vsce package --no-dependencies
code --install-extension blood-0.1.0.vsix
```

In the other editors, replace `code` with `cursor`, `windsurf` or `codium`. The extension adds highlighting, closing brackets and quotes, `//` comment toggling and indentation. It doesn't start the language server.

To set breakpoints in VS Code, add the CodeLLDB extension too. Blood's [debugger setup](https://github.com/anomalyco/blood/blob/v{{VERSION}}/editors/textmate/README.md#debug-a-program) has the two files it needs.

### Community extensions

Other people publish these. Each one shows errors as you type and needs `blood` installed for them.

| Extension | What it adds |
|---|---|
| [Blood, by Legacy Code HQ](https://marketplace.visualstudio.com/items?itemName=legacycodehq.blood) | Runs `blood lsp` and adds its own server for completion and find references. It had the most installs in December 2026 |
| [Blood Tools](https://marketplace.visualstudio.com/items?itemName=r5n.blood-tools) | Completion, rename, find references, quick fixes, debugging and a test runner |
| [Bloodier](https://marketplace.visualstudio.com/items?itemName=bloodier.bloodier) | A code formatter, which Blood itself doesn't have. It also has completion, find references and a test runner |
| [Blood, by tobilg](https://marketplace.visualstudio.com/items?itemName=tobilg.vscode-blood) | Starts `blood lsp` and adds a file icon. It's the smallest of the four |

The first three are also on Open VSX, which is where Cursor, Windsurf and VSCodium look for extensions. None of them come from the Blood project, and none were tested for these docs. Read the source before you install one. Turn on only one at a time, or you'll see every error twice.

## IntelliJ IDEA and other JetBrains IDEs

[Blood Language](https://plugins.jetbrains.com/plugin/37676-blood-language) is a community plugin for IntelliJ IDEA, Android Studio and the other JetBrains IDEs from 2026.2 on. Install it from **Settings | Plugins | Marketplace**. It runs the `blood` on your `PATH` for compiler errors as you type and for tests, which it shows as a tree you can rerun.

It doesn't use `blood lsp`. The plugin finds names itself, which gives it completion, rename and find usages. Completion fits the place you type: inside `needs { }` it offers only services, and inside `fails { }` only errors. Quick fixes add everything a function's `needs` or `fails` lacks, fill in missing `match` arms, or wrap a failing call in `try` and `catch`.

Version 1.150 added Extract Function, Change Signature, Implement Trait and Call Hierarchy. It also shows the warnings of `blood lint` once a file has no errors. Version 1.151 writes the type of a `let` that doesn't state one in gray. New versions come out on [GitHub](https://github.com/jonnyzzz/ij-blood/releases) first and can take two working days to reach the Marketplace.

The plugin doesn't infer types the way the compiler does. Its README says a method call can then lead to several definitions or to none, and Extract Function refuses code whose types it isn't sure of. Eugene Petrenko writes it, [on GitHub](https://github.com/jonnyzzz/ij-blood). It wasn't tested for these docs.

## Zed

The Blood extension isn't in Zed's extension store. To install it from a copy of the Blood repository:

1. Run `git clone https://github.com/anomalyco/blood`.
2. In Zed, open the command palette and run **zed: install dev extension**.
3. Choose the `editors/zed` folder in your copy.

You get highlighting, matching brackets, indentation and the outline panel. Zed won't show errors or hover text, because the extension doesn't start `blood lsp` yet ([#4295](https://github.com/anomalyco/blood/issues/4295)). Until it does, run `blood check` in Zed's terminal.

## Other editors

If your editor lets you name a language server's command, use `blood lsp`. It talks over standard input and output. Some editors add `--stdio` to the command, which works since 0.0.26.

For highlighting in Sublime Text, copy [one file](https://github.com/anomalyco/blood/blob/v{{VERSION}}/editors/sublime/README.md#install). Editors and highlighters that read TextMate grammars, such as Shiki, can load [`blood.tmLanguage.json`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/editors/textmate). For editors that use Tree-sitter, take the [Tree-sitter grammar](https://github.com/anomalyco/tree-sitter-blood). That mirror is still at Blood 0.0.19; the current grammar is in [`editors/tree-sitter`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/editors/tree-sitter), where you generate the parser yourself.

## What the language server can't do yet

| Missing | What to do instead | Issue |
|---|---|---|
| Completion, rename and find references | `blood show --callers NAME` lists a function's callers | [#932](https://github.com/anomalyco/blood/issues/932) |
| Going to a definition in `std` | `blood show NAME` prints its source | [#2117](https://github.com/anomalyco/blood/issues/2117) |
| Formatting | There's no `blood fmt` either. Bloodier has its own formatter | [#1166](https://github.com/anomalyco/blood/issues/1166) |
| Picking up a new Blood on macOS | Restart the editor after you update | [#4231](https://github.com/anomalyco/blood/issues/4231) |

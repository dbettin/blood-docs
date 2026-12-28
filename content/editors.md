---
title: Editor support
description: You can use Blood's language server in Neovim today, or in VS Code through a community extension. Zed doesn't support it yet.
---

Blood's language server ships with the compiler as `blood lsp`. It reports errors before you save, shows a function's signature and doc comment when you hover, jumps to definitions and folds blocks. It can also list the symbols in a file or across the workspace; editors use that for their outline and symbol search. The Blood project's own editor extensions don't start it yet.

| Editor | Highlighting | Language server |
|---|---|---|
| [Neovim](#neovim) | Yes, with the Tree-sitter grammar | Yes, with the setup below |
| [Zed](#zed) | Yes, plus brackets, indentation and an outline | Not yet |
| [VS Code, Cursor, Windsurf, VSCodium](#vs-code-and-compatible-editors) | Yes, plus brackets and `//` comments | Through a [community extension](#community-extensions-for-vs-code) |
| [Anything else](#other-editors) | With a TextMate or Tree-sitter grammar | If the editor lets you name the command |

## Neovim

You need Neovim 0.11 or newer. Add this to `init.lua`:

```lua
vim.filetype.add({ extension = { blood = "blood" } })

vim.lsp.config("blood", {
  cmd = { "blood", "lsp" },
  filetypes = { "blood" },
  root_markers = { "workspace.blood", "package.blood" },
})
vim.lsp.enable("blood")
```

The server attaches when you open a `.blood` file in a package. From then on Neovim's usual keys work: `K` shows the signature and docs, `Ctrl-]` goes to the definition, and `gO` lists the file's symbols. If nothing happens, run `:checkhealth vim.lsp` and check that `blood` is on the `PATH` Neovim was started with.

This setup was tested with Blood 0.0.24 and Neovim 0.13.0. Hover, go to definition, file and workspace symbols and folding all worked. A type error showed up before the file was saved.

For highlighting, add the [Tree-sitter grammar](https://github.com/anomalyco/tree-sitter-blood). Blood's [Neovim notes](https://github.com/anomalyco/blood/blob/v{{VERSION}}/editors/nvim/README.md#2-tree-sitter-highlighting-and-folds) have the `nvim-treesitter` lines for both of its branches. Once those are in, `:TSInstall blood` builds the grammar.

## Zed

The Blood extension isn't in Zed's extension store. To install it from a copy of the Blood repository:

1. Run `git clone https://github.com/anomalyco/blood`.
2. In Zed, open the command palette and run **zed: install dev extension**.
3. Choose the `editors/zed` folder in your copy.

You get highlighting, matching brackets, indentation and the outline panel. Zed won't show errors or hover text, because the extension doesn't start `blood lsp` (support is planned in [#4295](https://github.com/anomalyco/blood/issues/4295)). Until then, run `blood check` in Zed's terminal.

## VS Code and compatible editors

The VS Code extension also has to be built from the repository. From your copy of it:

```sh
cd editors/textmate
bunx @vscode/vsce package --no-dependencies
code --install-extension blood-0.1.0.vsix
```

In the other editors, replace `code` with `cursor`, `windsurf` or `codium`. The extension adds highlighting, closing brackets and quotes, `//` comment toggling and indentation. Like the Zed one, it doesn't start the language server.

To set breakpoints in VS Code, add the CodeLLDB extension too. Blood's [debugger setup](https://github.com/anomalyco/blood/blob/v{{VERSION}}/editors/textmate/README.md#debug-a-program) has the two files that needs.

### Community extensions for VS Code

These are published by other people and run `blood lsp` for you:

| Extension | What it adds |
|---|---|
| [Blood, by Legacy Code HQ](https://marketplace.visualstudio.com/items?itemName=legacycodehq.blood) | Highlighting and the language server. It had the most installs in December 2026 |
| [Blood Tools](https://marketplace.visualstudio.com/items?itemName=r5n.blood-tools) | Its own completion, find references, rename and test running on top. It's also on Open VSX, which Cursor, Windsurf and VSCodium use |
| [Blood, by tobilg](https://marketplace.visualstudio.com/items?itemName=tobilg.vscode-blood) | Highlighting, the language server and an outline |

[Bloodier](https://marketplace.visualstudio.com/items?itemName=bloodier.bloodier) adds a code formatter. Blood itself doesn't have one. None of these extensions come from the Blood project, and none were tested for these docs; the feature lists come from their own pages. Look at the source before you install one. If you turn on more than one that runs the language server, you'll see every error twice.

## Other editors

If your editor lets you name a language server's command, use `blood lsp`. It talks over standard input and output. Some editors add `--stdio` to the command; remove it, because 0.0.25 refuses that flag.

For highlighting in Sublime Text, copy [one file](https://github.com/anomalyco/blood/blob/v{{VERSION}}/editors/sublime/README.md#install). For anything else, load [`blood.tmLanguage.json`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/editors/textmate) if it takes TextMate grammars, as Shiki does, or use the [Tree-sitter grammar](https://github.com/anomalyco/tree-sitter-blood).

## What the language server can't do yet

- It has no completion, rename or find references ([#932](https://github.com/anomalyco/blood/issues/932)). To find a function's callers, run `blood show --callers NAME`.
- Going to the definition of something in `std` finds nothing ([#2117](https://github.com/anomalyco/blood/issues/2117)). `blood show NAME` prints its source.
- It can't format code, and there's no `blood fmt` command either ([#1166](https://github.com/anomalyco/blood/issues/1166)).
- On macOS it can go stale after you update Blood ([#4231](https://github.com/anomalyco/blood/issues/4231)). Restart the editor if it does.

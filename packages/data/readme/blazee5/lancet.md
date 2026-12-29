# Lancet

**A small, sharp code editor written from scratch in [Blood](https://blood-lang.org).**

It opens a 1 GB log in a quarter of a second and holds it in under 80 MB of memory.
No Electron, no web view. One 4.9 MB file.

![Lancet with four cursors in its own source code](docs/lancet.png)

> [!WARNING]
> Lancet is a first version, and Blood itself is pre-alpha. Keep backups of files you care about.

## Benchmarks

| | Lancet | Zed 1.33 | VS Code 1.136 |
|---|---:|---:|---:|
| 1 GB log: window on screen | **0.18 s** | 1.1 s | 0.27 s |
| 1 GB log: finished loading | **0.24 s** | 23.5 s | 3.1 s |
| 1 GB log: processor time spent | **0.13 s** | 27 s | 8.3 s |
| 1 GB log: memory | **51 MB** | 3,134 MB | 2,145 MB |
| 33 KB file: window on screen | **0.15 s** | 0.25 s | 0.29 s |
| 33 KB file: memory | **53 MB** | 131 MB | 990 MB |

Apple M5 Pro, 24 GB, macOS 27.2, file already in the system cache, clean profiles without extensions, one to four runs
each. The machine matters: with a simulator and a game engine running next to it, Lancet took 0.5 to 4.5 s to open the
same log.

**"Finished loading" is not "text on screen".** It is the moment the app stops working hard: under 8% of one core for a
second. Zed shows the start of the file long before that, after roughly three seconds, and keeps loading behind it. By
the same rule Lancet is done at 0.18 s; the table has the later moment when its first frame with text is drawn.

Memory is the footprint macOS reports for the whole process tree, three seconds after the app settles. The numbers come
from an earlier log of the same size with 8.6 million lines; the generator below writes 8.0 million.

The table was measured on the first version. The current build opens the same log just as fast (0.17 s) and uses 71 to
78 MB. The build before it used 55 MB in the same test: the difference is one more picture of the window, drawn as soon
as the exact letter width is known instead of at the first key press. A language server is a separate program and adds its own memory: a small Blood file with Blood's server
running takes 292 MB in total.

Run it yourself:

```sh
python3 compare/make_log.py /tmp/big.log
swiftc -O compare/launch.swift -o launch
./launch lancet 30 ./lancet /tmp/big.log
./launch zed 60 /Applications/Zed.app/Contents/MacOS/zed --user-data-dir /tmp/zed-data /tmp/big.log
```

## What it does

- **Huge files.** Edit, undo, search and save a gigabyte. Typing stays at the display's 120 Hz.
- **Many cursors.** `⌘D` picks the next match, `⌥`-click adds a cursor, one undo takes it all back.
- **Language servers.** Problems, completion, hover, go to definition, references, rename, symbols and formatting, as far
  as the server supports them. Without one, completion offers words from the file.
- **Find and replace** in the whole file, with results while you type. Regular expressions work too, `$1` included.
- **Search in files** with `⌘⇧F`.
- **Terminal** in a panel below the text: your own shell, colors, mouse, full-screen programs such as vim.
- **Git.** A panel beside the text lists what changed. Compare, stage, commit and push without leaving the editor. The
  branch is in the status bar, and marks show the lines you added, changed or removed.
- **Word wrap** with `⌥Z`.
- **Picks up where you left off.** Folder, tabs, theme and font size come back after a restart.
- **Your VS Code setup.** Reads the themes you have installed and your `keybindings.json`.
- **Files and commands.** Folder tree, tabs, `⌘P` for files, `⌘⇧P` for commands. File icons take their colors from your theme.
- **Shortcuts work in a Russian layout** without switching.

![Searching a 1 GB log](docs/big-file.png)

![The terminal below the text](docs/terminal.png)

![Changes, a comparison and a commit message](docs/git.png)

## Shortcuts

| | |
|---|---|
| Complete | `⌃Space` |
| Describe what's under the caret | `⌘⇧I`, or rest the mouse on it |
| Definition, back | `F12`, `⌃-` |
| References | `⇧F12` |
| Rename | `F2` |
| Symbols in the file | `⌘R` |
| Next, previous problem | `F8`, `⇧F8` |
| Format | `⇧⌥F` |
| Regular expressions in find | `⌥⌘R` |
| Terminal | ``⌃` `` |
| Git changes | `⌃⇧G` |
| Commit what is staged | `⌘↩` in the message |
| Open the file from a comparison | `↩` |

Everything else is in `⌘⇧P`, and `keybindings.json` can change it.

## Git

`+` and `−` stage and unstage a file, or all of them from the heading. Commit takes only what is staged. Push sends the
current branch, and publishes it to `origin` the first time. Both run your hooks in the background; a second click on the
button stops them. If something fails, git's own words appear in the panel.

Lancet uses the `git` you have installed and the sign-in you already set up for it. It never asks for a password, never
forces a push and never throws your changes away.

## Language servers

Lancet starts a server when you open a file it knows and the server is installed. It looks for:

| Language | Server |
|---|---|
| Blood | `blood lsp` (no completion or rename yet) |
| Go | `gopls` |
| C, C++, Objective-C | `clangd` |
| Rust | `rust-analyzer` |
| Swift | `sourcekit-lsp` |
| TypeScript, JavaScript | `typescript-language-server` |
| Python | `basedpyright`, `pyright` or `pylsp` |
| Zig | `zls` |
| Lua | `lua-language-server` |

The Blood, Go and C servers have been tried with Lancet; the rest follow the same protocol but haven't been.

A server may run code from the project you open, the same as in other editors. Open only folders you trust.

## What it doesn't do yet

No pull, branch switching, history or blame, and files are staged whole. One terminal at a time, no debugger, no extensions. macOS on Apple Silicon only.

## Build

You need [Blood](https://github.com/anomalyco/blood#get-started) 0.0.23.

```sh
git clone https://github.com/blazee5/lancet && cd lancet
blood build lancet.main -o lancet
./lancet .
```

## How it works

The file is mapped into memory and never copied. Edits live in a [piece table](text.blood): a list of slices that point
either at the original bytes or at the text you typed. Undo swaps slices back. An index with one entry per 8 KB finds
any line without scanning the file. Only the lines on screen are highlighted and drawn.

About 8,200 lines of Blood, tests included. Run them with `blood test`.

## License

[MIT](LICENSE)

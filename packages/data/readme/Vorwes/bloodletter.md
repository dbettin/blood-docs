# bloodletter

A Markdown reader for the terminal. The command is `blt`.

![blt showing a Markdown file, with the file tree on the left](docs/blt.png)

- Headings, lists, tables, callouts and highlighted code, wrapped to your window
- A file tree, a table of contents, and search through one file or all of them
- Links between Markdown files open inside blt, and `backspace` goes back
- The page updates when the file changes, and `E` opens it in your editor
- Reads from a pipe, and copies code blocks
- Four color themes, and your coding agent can make you more

It is written in [Blood](https://blood-lang.org) with [batatui](https://github.com/orhun/batatui).

## Install

Download the file for your system from [Releases](https://github.com/Vorwes/bloodletter/releases/latest), and
put `blt` in a folder that is on your `PATH`.

| System | File |
|---|---|
| Linux | `blt-linux-x86_64.tar.gz` or `blt-linux-arm64.tar.gz` |
| macOS 15 or newer, Apple silicon | `blt-macos-arm64.tar.gz` |
| Windows 10 or 11 | `blt-windows-x86_64.zip` |

On Linux and macOS, this does it. Change the file name for your system:

```sh
curl -fsSL https://github.com/Vorwes/bloodletter/releases/latest/download/blt-linux-x86_64.tar.gz | tar xz
mkdir -p ~/.local/bin && mv blt-*/blt ~/.local/bin/
```

The programs aren't signed. If you download with a browser, macOS blocks `blt` until you run
`xattr -d com.apple.quarantine blt`, and Windows may ask before the first start. On Windows, use
[Windows Terminal](https://aka.ms/terminal).

### Build it yourself

You need [Blood](https://github.com/anomalyco/blood).

```sh
git clone https://github.com/Vorwes/bloodletter.git
cd bloodletter
blood build -o target/release/blt
```

## Use

```sh
blt README.md    # read a file
blt              # pick a file from this folder
blt notes/       # pick a file from another folder

git show v1.0:README.md | blt    # read what another program prints
```

Press `?` for the keys and `q` to quit. When the output is a pipe, blt prints the page as plain text.

## Keys

| Key | Action |
|---|---|
| `j` `k`, arrows, mouse wheel | Scroll |
| `space` `b`, `PgDn` `PgUp` | Scroll a page |
| `d` `u` | Scroll half a page |
| `g` `G` | Go to the start or the end |
| `[` `]` | Previous or next heading |
| `t` | Show or hide the table of contents. Click a heading to go to it |
| `tab` | Move between the page and the sidebar |
| `o` | Outline: pick a heading with `j` `k` and Enter |
| `l` `L` | Next or previous link |
| Enter or click | Open the link |
| `backspace` | Go back |
| `e` | Show or hide the files |
| `E` | Edit the file in your editor |
| `/` then `n` `N` | Search, then next or previous match |
| `s` | Search the text of all files |
| `esc` | Clear the search |
| `y` | Copy the first code block on screen. Press it again for the next one |
| `T` | Choose a color theme |
| `?` | Help |
| `q` | Quit |

In the table of contents, `j` and `k` move through the headings and the page follows. Enter or `tab`
keeps the new place, and `esc` goes back to where you were.

## Searching all files

`s` searches the text of every Markdown file in the folder you're in and the ones inside it. Results show
up while you type. Move with the arrows, and press Enter or click to open the file at that line, with every
match marked. `s` again brings the list back.

It finds the text as you read it, so `very important` also finds `very **important**`, or the two words on
separate lines. Hidden files, `node_modules` and files over 16 MB are skipped.

## Editing

`E` opens the file in your editor, at the line you're reading. Close the editor to come back to the
updated page. In the file explorer, `E` edits the chosen file.

`blt` uses the editor in `VISUAL` or `EDITOR`, such as `nvim` or `code --wait`. If neither is set, it
uses one that comes with your system. Vim, Neovim, Emacs, nano, micro, Helix, Kakoune, VS Code, Zed,
Sublime Text and a few others open at the right line, and any other editor opens the file.

## Files

`e` opens a tree of folders and Markdown files on the left. It stays open while you read.

| Key | Action |
|---|---|
| `j` `k`, arrows | Move through the tree |
| Enter, `l` or click | Open a file, or fold and unfold a folder |
| `h` | Fold the folder, or go out of it |
| `-`, or click the top row | Show the folder above |
| `/` | Find a file by name in this folder and the ones inside it |
| `esc` or `tab` | Go to the page. `tab` comes back |
| `e` | Close the tree |

Only folders with Markdown files somewhere inside are shown. Hidden files are left out, and `/` skips
`node_modules`.

## Themes

![The four themes: blood, bone, bruise and iron](docs/themes.png)

Press `T` to choose a theme. The page shows each one as you move. `blood`, `bone`, `bruise` and `iron` come
with blt.

To get your own, tell your coding agent what you want:

```
Read ~/.config/bloodletter/AGENTS.md, then make me a theme: dark green, like a forest
```

On Windows the file is `%APPDATA%\bloodletter\AGENTS.md`.

It makes the theme and switches to it, and an open blt changes colors in front of you. Keep talking to it
until you like the result. To add a theme someone shared, give your agent the link. `y` in the theme list
copies the first part of that line.

blt puts the `AGENTS.md` there the first time you open it. A theme is a small file with named colors, so you
can also make one by hand: the [same instructions](themes/AGENTS.md) explain every color and the commands
`--new-theme`, `--check-theme` and `--use-theme`.

## Links and changes

Links to other Markdown files and to sections (`guide.md`, `#keys`, `guide.md#keys`) open inside blt.

When the file changes, blt shows the new version, keeps your place and says `Updated` for a moment.

## Limits

- The table of contents needs a window at least 64 columns wide. In narrower ones,
  `t` and `tab` open the outline, and the files take the whole window.
- Images show as their description. Footnotes and math show as plain text.
- Web links open with your terminal's own link support, if it has any. Links to other kinds of local
  files don't open.
- Copying needs a terminal that lets programs use the clipboard. Most do, but macOS Terminal doesn't.
  tmux needs `set -g set-clipboard on`.
- Searching all files reads them, so OneDrive downloads the Markdown files it only keeps online.
- Text from a pipe shows once all of it has arrived.

## Development

```sh
blood test src/tests/bloodletter_tests.blood
blood check src/main.blood src/tests/bloodletter_tests.blood
blood build --dev -o target/debug/blt    # builds faster, runs slower
```

Name the files when you run `blood check`. On its own it also checks batatui's demo program, which
asks for more access than `package.blood` gives it, and fails. Here batatui only draws. It can't use
your terminal, files or network by itself.

To release a version, change it in `package.blood` and `src/main.blood`, then push a tag such as `v0.1.0`.
GitHub builds and tests every system and makes a draft release.

After changing `package.blood`, run `blood pkg lock`. After changing the `themes` folder, run
`sh tools/bundle-themes.sh`.

## License

[MIT](LICENSE)

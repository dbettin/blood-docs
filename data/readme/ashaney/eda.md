<p align="center">
  <img src="assets/banner.jpg" alt="eda (枝) — Miller-columns terminal file manager written in Blood" width="100%">
</p>

<p align="center">
  <img src="assets/icon.jpg" alt="eda icon" width="56" valign="middle">&nbsp;&nbsp;
  <strong>eda (枝)</strong> — A fast Miller-columns terminal file manager written in <a href="https://github.com/anomalyco/blood">Blood</a>.
</p>

---

`eda` (Japanese *branch*) is a 3-pane terminal file manager inspired by `ranger`, `yazi`, and `nnn`, built on Blood's first-party `terminal`, `git`, `md`, `syntax`, `fuzzy`, `image`, and `walk` packages with zero external C libraries.

> **Pre-alpha note:** Tested on **Blood 0.0.20** (Linux x86-64). Blood is early pre-alpha and changes quickly before 1.0.

## Features

### Browse

- **Three framed panes** for the parent folder, the files, and a preview, in a sumi-ink and vermilion palette that follows your terminal's light or dark background (24-bit truecolor with automatic 256-color fallback; `NO_COLOR` is respected). Below 44 columns only the file list is shown.
- **Fast in huge folders and repos:** git status and previews load on background threads, folders already on screen open without being read again, and only visible rows are looked up on disk.
- **Live updates:** files created, changed, or deleted by other programs show up on their own, with the cursor and scroll kept in place (inotify on Linux, a once-a-second check elsewhere).
- **Details at a glance:** each row shows size and age and marks executables (`*`) and symlinks (`↳`). The status bar adds permissions and where a symlink points.
- **Sorting** by name, size (largest first), or date (newest first), always with folders on top. `file2` sorts before `file10`.
- **Git awareness (`pkg/git`):** the active branch and dirty count in the top bar, `M`/`A`/`R`/`D`/`?`/`!` badges next to changed files, and `·` on folders that hold changes.
- **Tabs:** up to 9, and Eda remembers where the cursor was in every folder.
- **Mouse:** click to select, and scroll the file list or the preview, whichever is under the pointer.
- **No hidden file names:** names that are not valid UTF-8 are shown with their bytes spelled out (`caf\xE9.txt`) and can be opened, copied, renamed, and trashed. Only the fuzzy jump leaves them out.

### Preview

- **Markdown** rendered with styled headings, lists, quotes, tables, and emphasis (`pkg/md`).
- **Code** with syntax highlighting and line numbers (`pkg/syntax`) for `.blood`, `.rs`, `.py`, `.sh`, `.json`, `.js`/`.ts`, `.c`/`.h`, `.sql`, and `.diff`.
- **Pictures** drawn in the terminal's own cells (`pkg/image`): PNG, JPEG, GIF (first frame), WebP, BMP, QOI, and binary PPM, turned upright by their EXIF data. No graphics protocol needed; Ghostty, kitty, and WezTerm get the finest detail. Files over 64 MB or 32 megapixels (120 for JPEG) are not drawn.
- **Folders** as a listing with an item count.
- **Large files, binaries, and special files** are safe to pass over: Eda reads only the first 48 KiB and shows up to 260 lines.

### Find

- **Filter (`/`):** narrows the current folder as you type.
- **Fuzzy jump (`f` or `Ctrl-p`):** searches every file below the current folder, up to 100,000 of them, respecting `.gitignore` (`pkg/walk` + `pkg/fuzzy`). It lights up the matched letters, previews each match, and takes you to the file you choose.
- **Search syntax:** both take several words in any order, plus `'exact`, `^start`, `end$`, and `!not`. Case matters only when you type a capital.
- **Most used folders (`z`):** lists the folders you spend time in, best first, and narrows to paths that contain what you type. A folder counts once you have stayed for two seconds.
- **Bookmarks (`m<a-z>`, `'<a-z>`)** last between runs, and **quick jumps (`g`)** cover home, config, downloads, `/tmp`, and `/`.

### Change files

- **Copy, move, and trash** one item, or mark several (`Space`), even across folders. The trash prompt says when marked items are in another folder.
- **Background copies:** anything that has to copy data runs while you keep browsing, with progress in the status bar. `Esc` stops it and removes the unfinished item; `q` quits once it is done.
- **Undo (`u`):** puts back the last trash, move, or rename, one after another, for as long as Eda is open.
- **Bulk rename:** mark items and press `R` to edit all their names in `$EDITOR`. Items may trade names, and nothing changes if any new name would clash.
- **Nothing is overwritten:** create, rename, move, and undo refuse a name that is taken, and pasting adds a number instead (`notes.txt.1`). Moving an item into the folder it is already in leaves it alone.
- **Careful by default:** copies appear under their real name only when complete and keep their permissions, and moves also keep their dates. Eda refuses to paste a folder into itself, cross a mount point inside a copied folder, or move, rename, or trash a folder that is open in a tab or holds one that is.
- **Standard trash:** `D` follows the FreeDesktop spec, so your desktop's trash can restore the files too.
- **`--read-only`** turns off every change to files, along with undo, setting bookmarks, `z` history, `$EDITOR`, `$SHELL`, and `o`. Browsing and copying to the clipboard still work.

### Work with your shell

- **Editor, shell, and apps:** open a file in `$EDITOR` (`e` or `Enter`) or its default app (`o`), start `$SHELL` in the current folder (`S`), or suspend with `Ctrl-z`.
- **Clipboard:** `yp` copies the path of the item, or of everything marked, and `yn` copies its name. Both work over SSH (OSC 52) and inside tmux. Only when you SSH from inside tmux to the machine Eda runs on, add `set -g allow-passthrough on` to the `~/.tmux.conf` you connect from.
- **`cd` on quit:** `eda --init` prints a shell function that leaves you in the folder where you quit.
- **File picker:** `--pick` and `--choose-file` hand the chosen files to a script or an editor. Mark several to pick them together; `--print0` separates them with NUL bytes.

## Build and install

Requires [Blood 0.0.20](https://github.com/anomalyco/blood) and Clang 16+ on Linux or macOS.

```sh
git clone https://github.com/ashaney/eda.git
cd eda
blood test && blood check
blood build eda.main --opt z --lto full -o eda
install -m 755 eda ~/.local/bin/eda
```

`--opt z --lto full` makes the binary about a quarter smaller. Some keys take up to 0.3 ms longer; leave both flags out for the fastest build.

## Usage

```sh
eda                                # browse the current directory
eda /path/to/dir                   # start in a specific directory
eda --hidden                       # show dotfiles on startup (-a)
eda --read-only                    # disable all write actions, editor, and shell
eda --pick                         # print chosen file(s) to stdout on Enter (-p)
eda --pick --print0                # NUL-delimited picker output
eda --choose-file /tmp/picked      # write chosen file(s) to a file
eda --cwd-file /tmp/eda.cwd        # write final directory on clean quit
eda --help                         # list the options and keys (-h)
```

`Enter` picks in `--pick` mode, where the editor and shell keys are off. Eda exits with 0 after a normal quit, 130 after `Ctrl-c` (writing no files and no picks), and 2 on an error.

### Shell `cd`-on-quit wrapper

Generate a shell function `e` that changes your shell's working directory to wherever you quit `eda`:

**Bash** (`~/.bashrc`):
```sh
eval "$(eda --init bash)"
```

**Zsh** (`~/.zshrc`):
```zsh
eval "$(eda --init zsh)"
```

**Fish** (`~/.config/fish/config.fish`):
```fish
eda --init fish | source
```

## Environment

| Variable | Used for |
|---|---|
| `EDITOR`, then `VISUAL` | Editing and bulk rename (default `vi`). Arguments and quotes work: `code --wait` |
| `SHELL` | `S` (default `/bin/bash`) |
| `OPENER` | `o` (default `xdg-open` on Linux, `open` on macOS) |
| `XDG_STATE_HOME` | `eda/bookmarks` and `eda/visits`, the `z` history (default `~/.local/state`) |
| `XDG_DATA_HOME` | `Trash` (default `~/.local/share`) |
| `XDG_CONFIG_HOME` | Where `gc` goes (default `~/.config`) |
| `NO_COLOR` | Any value that is not empty turns color off |
| `BLOOD_TERM_GLYPHS` | How pictures are drawn: `octant`, `block`, or `ascii`. Eda picks one for your terminal |

## Keybindings

| Key | Action |
|---|---|
| `j` / `k`, `Down` / `Up`, `Ctrl-n` for down | Move selection |
| `h` / `l`, `Left` / `Right`, `Backspace` for parent | Parent directory / enter directory |
| `Enter` | Enter directory, pick file (`--pick`), or open file in `$EDITOR` |
| `gg` / `G`, `Home` / `End` | Jump to top / bottom |
| `Ctrl-d` / `Ctrl-u`, `PgDn` / `PgUp` | Half a page / a full page down and up |
| `J` / `K` | Scroll preview pane |
| Click, wheel | Select a file; scroll the files or the preview |
| `f` / `Ctrl-p` | Recursive fuzzy jump across subtree |
| `/` | Live fuzzy filter in current directory (`Enter` keep, `Esc` clear) |
| `z` | Jump to one of your most used folders |
| `g` | Quick-jump menu (`g` top, `h` `~`, `c` config, `d` `~/Downloads`, `t` `/tmp`, `/` root) |
| `m<a-z>` / `'<a-z>` | Save / jump to persistent bookmark |
| `~` / `-` | Jump to home / previous directory |
| `t` / `x` / `[` `]` / `1`–`9` | New / close / switch tabs |
| `.` / `s` / `r` | Toggle dotfiles / cycle sort (`name`, `size`, `mtime`) / reload |
| `Space` / `v` | Toggle mark / clear marks |
| `yy` / `dd` / `p` | Copy / cut / confirm paste |
| `yp` / `yn` | Copy path / filename to clipboard |
| `a` | Create a file, or a folder when the name ends with `/` |
| `R` | Rename, or edit all marked names in `$EDITOR` |
| `D` | Trash, after a confirmation |
| `u` | Undo the last trash, move, or rename |
| `e` / `S` / `o` | Open in `$EDITOR` / start `$SHELL` / open in the default app |
| `Ctrl-z` | Suspend |
| `?` | Toggle in-app keybinding help |
| `Esc` | Stop a running copy, clear the filter, or quit |
| `q` | Quit, once any running copy is done |
| `Ctrl-c` | Quit at once, stopping any copy and writing nothing for the shell |

In the `f` and `z` panels, `Up` / `Down` or `Ctrl-p` / `Ctrl-n` choose a match, `Enter` goes there, and `Esc` closes. `Ctrl-u` clears the text in any prompt, and pasting works.

## License

[MIT](LICENSE)

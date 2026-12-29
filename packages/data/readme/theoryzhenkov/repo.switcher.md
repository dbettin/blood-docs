# switcher

![The switcher's list of windows, sessions and projects](docs/launch.png)

A list of Zellij sessions, windows, projects and apps that floats over everything in [Ghostty](https://ghostty.org)'s quick terminal. Type to filter, press a key to act. For macOS, written in [Blood](https://blood-lang.org).

It opens in about 35 ms: the median of 26 key presses on one Mac, timed from the key to the window.

This is a personal tool, shared as it is. It needs Ghostty, [Zellij](https://zellij.dev) and [AeroSpace](https://github.com/nikitabobko/AeroSpace), and is used with versions 1.4, 0.46 and 0.23. With AeroSpace before 0.21 it works, but answers more slowly.

## Install

With [Nix](https://nixos.org):

```sh
nix profile install github:theoryzhenkov/repo.switcher
```

Then connect it to Ghostty:

1. Save [`examples/start.sh`](examples/start.sh) as `~/.config/ghostty/start.sh`, and set your project folders in it.
2. Add [`examples/config`](examples/config) to `~/.config/ghostty/config`. It makes every Ghostty window run Zellij, which is how the switcher tells which window shows which session.
3. Restart Ghostty and allow it under System Settings > Privacy & Security > Accessibility, so the shortcut works from any app.
4. Press `ctrl+shift+space`.

## Keys

| Key | Action |
|---|---|
| `enter` | Go to the session or window, or open the project or app |
| `option+1` to `option+9`, `option+0` | Go to that result; `0` is the tenth |
| `tab` | Show more actions for the row |
| `ctrl+o` | Bring the window to the current workspace |
| `ctrl+x` | Close the window; a Zellij session keeps running |
| `ctrl+n` | Start a session with the typed name |
| `esc` | Hide |
| `ctrl+c` | Quit; the next opening starts a new one |

`tab` opens the actions, each with a letter:

| Key | Action | For |
|---|---|---|
| `m` | Move to a workspace, by its letter | windows, open sessions |
| `o` | Bring here | windows, open sessions |
| `f` | Fullscreen, or back | windows, open sessions |
| `t` | Float, or tile again | windows, open sessions |
| `x` | Close the window | windows, open sessions |
| `q` | Quit the app | windows, apps |
| `r` | Restart the app | windows, apps |
| `k` | Force quit the app, losing unsaved work | windows, apps |
| `s` | Show in Finder | apps, projects |

An app that asks about unsaved work before it quits is restarted only if it closes within ten seconds.

The query takes fzf's syntax: `'exact`, `^start`, `end$`, `!not`.

## Settings

`start.sh` sets two variables:

| Variable | Meaning |
|---|---|
| `SWITCHER_PROJECTS` | Folders to list as projects, with colons between. `*` stands for any name and is the name shown: `~/code/*`, `~/work/*/prj.*`. Without it, no projects are listed |
| `SWITCHER_DIR` | Where sessions started with `ctrl+n` begin. Without it, your home folder |

Names that start with the query come first, then looser matches.

`~/.config/ghostty/switcher-favorites` holds favourites and aliases. A star makes a favourite, which leads the list in red. Aliases are other names to find something by, and need no star. Changes apply the next time the switcher opens. A name covers every row that has it; put `session`, `window`, `project` or `app` before it to mean only that one.

```
# name = aliases, separated by commas
Telegram = messenger, chat
* Zen
* TIDAL = music
* app Ghostty
```

## How it fits together

Ghostty shows and hides the window, and `start.sh` starts this program in it. The program keeps running while hidden, so it opens at once. It reads the list again whenever the window appears.

- `rows`, `matching`, `plan`, `menu` and `picker` decide everything and touch nothing, so the unit tests cover them.
- `system` and `aerospace` read from the machine and act on it. They ask AeroSpace over its socket, which is quicker than its command, and run the `aerospace` command whenever the socket gives no usable answer.
- `main` is the loop between them and the terminal.

## Work on it

```sh
nix develop
just check
just test   # unit tests, then the built program in a hidden terminal with stand-ins
```

Blood is before 1.0 and breaks compatibility between releases. `package.blood` and `flake.nix` pin the compiler, and both move together.

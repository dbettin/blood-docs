<div align="center">

# btmux

**tmux for agents, written in [Blood](https://github.com/anomalyco/blood).**

</div>

Start a program in the background, type into it, read its screen, and see whether it's still alive. btmux copies
tmux 3.5a: the commands below take the same flags and give the same output, messages and exit codes, so a tmux
script that sticks to them works as it is.

```sh
btmux new-session -d -s api 'npm run dev'
btmux capture-pane -p -t api -S -40
btmux send-keys -t api C-c
btmux list-panes -a -F '#{session_name} #{pane_current_command} #{pane_dead}'
```

## What it does

| Command | Flags |
|---|---|
| `new-session` | `-d -s -n -c -x -y` |
| `new-window` | `-d -t -n -c` |
| `respawn-pane` | `-k -c -t` |
| `send-keys` | `-t -l` |
| `capture-pane` | `-p -t -S -E -J -e` |
| `display-message` | `-p -t -F` |
| `list-sessions` | `-F` |
| `list-windows` | `-a -t -F` |
| `list-panes` | `-a -s -t -F` |
| `has-session`, `kill-session` | `-t` |
| `kill-server` | |
| `set-option` | `-g -w -p -t -u -q` |
| `show-options` | `-g -w -p -t -v -q` |
| `set-window-option` | `-g -t -u -q` |
| `show-window-options` | `-g -t -v` |

The options are `remain-on-exit`, `history-limit` and `automatic-rename`. Short names (`ls`, `neww`) and beginnings
(`list-p`) work too, and so do several commands in one call with `;` between them. A tmux command or flag that isn't
here ends with an error that names it.

Before the command, `-L` and `-S` choose the socket and `-V` prints the version.

## What's different from tmux

- You can't attach to a session or split a window.
- It has its own sockets in `/tmp/btmux-UID/`, so it runs next to tmux and never touches your tmux sessions.
- Programs inside find `BTMUX` and `BTMUX_PANE` instead of `TMUX` and `TMUX_PANE`.
- A pane keeps 50,000 lines of history instead of 2,000.
- It doesn't read `~/.tmux.conf`.

## Run it

You need Linux, Blood 0.0.22 and clang 19.

```sh
mkdir -p build && BLOOD_CC=/usr/bin/clang-19 blood build btmux.main -o build/btmux
build/btmux new-session -d -s api 'npm run dev'
```

## Code

```
main.blood     runs the client or the server
client/        sends your command to the server and starts one when there is none
server/        one loop that serves every client and every pane
commands/      finds the command you typed, reads its flags and words its errors
sessions/      sessions, and what -t means
windows/       windows, their names and their layout
panes/         programs, their screens, and reading those back
keys/          the bytes behind Enter, C-c and Up
formats/       #{session_name} and everything else in -F
options/       the three options and where they are kept
```

Each folder keeps its fixed values in `configuration.blood` and its types in `models.blood`.

`./check.sh` checks, lints, builds and tests everything. It needs tmux 3.5a, because the tests run the same commands
through the real tmux and through btmux and expect the same answer.

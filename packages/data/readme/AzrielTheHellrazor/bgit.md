# bgit

A minimal, fast terminal Git UI written in [Blood](https://github.com/anomalyco/blood) (`v0.0.26`) using `pkg/tui` and `pkg/terminal`.

## Features

- 3-panel layout: `Status` (staged, unstaged, untracked), `Commits`, and color-coded `Diff`
- Interactive staging/unstaging (`Space`) and commit modal (`c`)
- Zero C/FFI git bindings: runs `git` CLI via Blood's typed `std.sys.Process` effect
- Single ~1 MB native binary with headless `tui.TestApp` tests

## Keybindings

| Key | Action |
|---|---|
| `Tab` | Switch active panel (`Status` -> `Commits` -> `Diff`) |
| `j` / `k` or `Down` / `Up` | Move selection or scroll diff |
| `Space` | Stage / unstage selected file |
| `c` | Open commit message modal (`Enter` commit, `Esc` cancel) |
| `r` | Refresh repository state |
| `q` | Quit |

## Build & Run

Requires Blood `0.0.26+` and `git`.

```sh
blood check
blood lint
blood test
blood build -o ./bgit
./bgit
```

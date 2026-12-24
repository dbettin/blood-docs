<div align="center">

# Vampire

**See what's holding a port, and stop the dev servers you forgot about.**

[Install](#install) · [Beetleblood](https://github.com/voidwell-dev/beetleblood) · [Coroner](https://github.com/voidwell-dev/coroner) · [Murmur](https://github.com/voidwell-dev/murmur)

![Vampire showing nine sample dev processes, four review flags and five TCP listeners](docs/vampire.png)

</div>

```sh
vampire 3000
```

Vampire is a terminal monitor for development processes, written in [Blood](https://github.com/anomalyco/blood). It shows each one's project, port, memory, age and family, and flags those worth a second look.

## Install

You need [Blood 0.0.19](https://github.com/anomalyco/blood/releases/tag/v0.0.19) and its [build prerequisites](https://github.com/anomalyco/blood/tree/v0.0.19#get-started).

```sh
git clone https://github.com/voidwell-dev/vampire.git
cd vampire
blood pkg fetch
blood build -o ./vampire
cp vampire ~/.local/bin/
```

If `~/.local/bin` isn't on your `PATH`, copy it to a folder that is.

Run `vampire --demo` to try the controls on made-up processes.

## Use

```sh
vampire                 # Watch your own development processes
vampire 3000            # Find the owner of TCP port 3000
vampire --review        # Start with jobs worth a second look
vampire --ports --once  # Print your TCP listeners and exit
vampire --json          # Print a JSON array for scripts
```

Vampire scans every two seconds. It prints a single snapshot when either stdin or stdout is redirected. Use `--filter TEXT` to start with a search, or type `/` in the dashboard. The display needs at least 48 columns and 12 rows. Set `NO_COLOR=1` for monochrome.

## Controls

| Key | Action |
| --- | --- |
| `1` / `2` / `3` or Tab | Switch between Dev, Review and Ports |
| ↑ / ↓, PgUp / PgDn, `g` / `G` | Move, page, jump to the first or last row |
| Enter | Inspect the process, working directory, executable, TCP listeners, parents and children |
| `/` | Search by tool, process name, directory, PID or port. Use `:3000` for an exact port |
| `s` / `r` | Cycle through memory, age and name sorting / refresh now |
| Space | Mark or unmark a process |
| `k` | Review marked PIDs, or the highlighted PID when nothing is marked |
| `y` | Send SIGTERM from the confirmation screen |
| Esc | Cancel, go back, clear marks or clear the search |
| `?` / `q` | Show help / quit |

Switching views clears marks. Filtering drops marks on hidden rows. You can also click a row, click its circle to mark it, or use the mouse wheel.

## Reading the numbers

**Review** flags a recognized dev process when its parent is PID 1, its age reaches eight hours, or its resident memory reaches 1 GiB. Each is a reason to inspect it. An intentionally backgrounded service can match all three. The inspector shows the evidence. CPU activity appears after two live readings and uses one core as 100%.

**Visible RSS** sums resident memory for the filtered list. **Flagged RSS** counts each flagged row once. Marking a job switches the second total to marked RSS. Shared pages can appear in multiple processes, so these figures can overestimate freed memory.

**Ports** includes other applications with visible listening TCP sockets. Multiple addresses can share one port. Open the inspector for the full list. System permissions can hide some process details. Vampire uses process names and selected arguments to recognize tools. It never prints the raw command line or environment. Snapshots can include local paths.

## Stopping jobs

Rows marked × are read only. Vampire protects itself, its ancestors and unrecognized listeners, and disables signaling when running as root. It skips other users' processes and requires both real and effective user IDs to match.

The confirmation screen freezes the list. Vampire checks ownership, ancestry, program and start time again before signaling individual PIDs. It skips changed or missing jobs. There is still a small race between the final identity check and the OS signal call. No process group is targeted and there is no forced kill. A successful send means the OS accepted SIGTERM. A job can handle or ignore the signal, and a supervisor can restart it.

## Development

The interactive app and stop flow were tested on Apple Silicon macOS. On Linux ARM64, the demo and a live TCP listener lookup were tested in a container.

```sh
blood test
blood check vampire
blood lint vampire
```

Name `vampire` when checking. A bare `blood check` also checks bpm's own executable entry point, which Blood 0.0.19 rejects when bpm is a dependency.

The terminal renderer comes from Blood's `terminal` package. The process reader and number formatting come from [Anomaly's bpm](https://github.com/anomalyco/blood/tree/v0.0.19/apps/bpm), pinned in `package.lock`. The native executable needs no background service.

## License

[MIT](LICENSE) © 2026 Lucas de Bona Sartor. Blood's packages, including bpm, are under [Anomaly's MIT license](https://github.com/anomalyco/blood/blob/v0.0.19/LICENSE).

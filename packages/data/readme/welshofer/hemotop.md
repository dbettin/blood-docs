# Hemotop

**A read-only terminal system monitor written in [Blood](https://github.com/anomalyco/blood).** Watch per-core CPU, memory, disk I/O, and network traffic alongside a searchable process tree.

![Hemotop on macOS showing 18 CPU cores, memory and disk usage, network history, and processes sorted by CPU](docs/hemotop.png)

*Captured on macOS in a 136 × 34 terminal. Process names, PIDs, and usernames have been replaced with examples for privacy.*

Hemotop is an unofficial port of the core [btop++](https://github.com/aristocratos/btop) dashboard. It reads OS counters directly and draws the screen with Blood's `terminal` and `ui.tokens` packages. It doesn't launch btop, run shell commands, or need a graphical desktop.

## Quick start

Install [Blood 0.0.20](https://github.com/anomalyco/blood/releases/tag/v0.0.20), Clang 16 or later, and Git. On macOS, use the Xcode Command Line Tools. Hemotop has been run on Apple Silicon. The Linux collectors have fixture tests but haven't been verified on a live Linux system.

```sh
git clone https://github.com/welshofer/hemotop.git
cd hemotop
blood pkg fetch
blood build -o hemotop
./hemotop
```

Press `?` for help and `q` to quit. The four panels fit in 80 × 24 cells, with a minimum of 72 × 19. In a smaller window, press `1` through `4` to hide panels.

## Examples

```sh
./hemotop -u 500 -f clang        # refresh twice a second and filter for clang
./hemotop --tree --sort memory   # order siblings by resident memory
./hemotop -p 2                   # CPU, memory, disk, and network without the process list
./hemotop --once                 # print a single plain-text dashboard
./hemotop --help
```

Hemotop takes two initial readings to measure rates, then refreshes every two seconds by default. If either stdin or stdout isn't a terminal, it prints one 100-column snapshot and exits. The snapshot shows one page of processes, not every row.

Use `-l` to limit colors to 256, `-t` for 16 colors and ASCII graphs, or `NO_COLOR=1` for monochrome.

## Controls

| Keys | Action |
| --- | --- |
| `1` `2` `3` `4` | Toggle CPU, memory, network, or processes |
| `p` / `P` | Cycle the four layouts forward / backward |
| `+` / `-` | Increase / decrease the refresh interval by 100 ms |
| `d` / `i` | Show or hide disk usage / switch to disk I/O graphs |
| `b` / `n` | Previous / next network interface |
| `y` / `z` | Link the graph scales / toggle totals since reset |
| Up, Down, Page Up, Page Down, Home, End | Select and scroll processes |
| Left, Right, `r` | Change sort column or reverse the order |
| `f` or `/` | Filter by program, username or exact PID; Enter accepts, Esc cancels, Delete clears |
| Enter / Esc | Show details / close details, release selection, or clear a filter |
| `e`, Space, `E` | Toggle tree, fold the selected branch, or fold/unfold all |
| `u` | Pause only the process list; other counters keep updating |
| `c` / `%` | Toggle per-core CPU / memory as a percentage of physical RAM |
| `?`, `h`, F1 / `q`, Ctrl-C | Help / quit |

Click rows to select, scroll with the wheel, and click column headings to sort. The interval, interface and sort controls in the panel borders are clickable.

## Reading the numbers

- **CPU:** Process CPU is a share of the whole machine. Press `c` to count one busy core as 100%. A dash means the OS withheld task statistics.
- **Memory:** Process memory is resident size. Used RAM is active plus wired memory on macOS, and total minus `MemAvailable` on Linux.
- **Disk:** Sizes use powers of 1024. Space used on `/` includes capacity unavailable to the current user, including space shared with other APFS volumes. Read and write speeds cover all drives seen in both samples.
- **Network:** Rates are bytes per second for one interface. Hemotop starts with the non-loopback interface reporting the most cumulative traffic. Graphs retain up to 1,024 samples.

The monitor displays process names, not full command lines or environment variables. It cannot send signals or change priorities. GPU, battery, temperature, saved configuration, and upstream themes are not implemented.

## Development

Run `blood run` to start from source, `blood test` for the test suite, and `blood check` to check the whole package. Tests cover live sampling of the test process, synthetic kernel records, counter resets, PID reuse, and terminal layout and input.

The [macOS collector](macos.blood) uses Mach, `sysctl`, libproc, CoreFoundation, and IOKit. The [Linux collector](linux.blood) reads `/proc` and `/sys/block`. Both feed the same [sampling and history logic](monitor.blood) and [process table](processes.blood).

## Credits and license

Copyright 2026 Hemotop contributors. Licensed under the [Apache License 2.0](LICENSE).

Thanks to Aristocratos and the [btop++ contributors](https://github.com/aristocratos/btop/tree/d6bc536030fb0485a0cc944f47a18ee61c258aa3) for the original dashboard and controls. Hemotop is an independent implementation, not an official btop release. The [Blood toolchain and packages](https://github.com/anomalyco/blood/blob/v0.0.20/LICENSE) are MIT-licensed.

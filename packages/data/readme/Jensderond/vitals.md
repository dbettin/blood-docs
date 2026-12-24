# Vitals

A system monitor that fits your screen, from a phone to a big terminal. It shows
which apps use the CPU and memory, and finds and stops programs you forgot
about. On a phone it works with touch and keeps working when the keyboard takes
half the screen. With more room it becomes a dashboard with graphs, disks, and
network. It runs on Linux and macOS and is written in
[Blood](https://github.com/anomalyco/blood).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/dashboard-dark.png">
  <img src="docs/dashboard-light.png" alt="The dashboard on a big terminal: the CPU, memory and network as lines on ECG paper with big figures next to them, the disks below, and a list of apps with their CPU, memory and age">
</picture>

On a phone, tap an app to see its processes, and tap a process to stop it:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/phone-dark.png">
  <img src="docs/phone-light.png" alt="Three phone screens: the list of apps, the processes of one app, and one process with buttons to stop it or cancel">
</picture>

## Installation

```bash
curl -fsSL https://github.com/Jensderond/vitals/releases/latest/download/install.sh | sh
```

This puts one file, `vitals`, in `~/.local/bin`. Delete that file to uninstall.
Set `VITALS_DIR` to install somewhere else.

It works on:

- **Linux** — any distribution on x86-64 or arm64, including Alpine and
  Raspberry Pi OS (64-bit)
- **macOS** — version 15 or newer on Apple Silicon

You can also get the files from the
[releases](https://github.com/Jensderond/vitals/releases). Apple hasn't
notarized the macOS version, so macOS can block it when you download it with a
browser. The command above doesn't have that problem.

### Updates

Vitals keeps itself up to date. When you open the live view, it asks GitHub for
the newest version, at most once an hour. It downloads a new version in the
background and says so on the screen, and you get it the next time you start
Vitals.

Run `vitals --update` to update right away. Set the environment variable
`VITALS_NO_UPDATE=1` to turn off the automatic updates. A copy that you built
from source never updates itself.

## Usage

Open the live view, or print the top 10 and exit:

```bash
vitals
vitals --once
```

You can tap apps, column titles, and the bottom line, or use these keys:

| Key      | Action                               |
| -------- | ------------------------------------ |
| Up, Down | Select an app or a process           |
| Enter    | Open the details                     |
| Esc      | Go back                              |
| `/`      | Search                               |
| `c`, `m` | Sort by CPU or memory                |
| `a`      | Sort by age, to find what you forgot |
| `x`      | Stop the open process                |
| `g`      | Group by app or list every process   |
| `d`      | Switch between dashboard and compact |
| `q`      | Go back or quit                      |

### Search

Press `/`, or tap `find` at the bottom, and type a part of a name or command, or
a whole PID. The list changes while you type. An app stays in the list with only
the processes that match, so its figures cover those.

Press Enter to open the selected app. When you go back, the list still has only
what you searched for, so that you can sort it. Press `/` to change the search,
and Esc to clear it.

### Use the dashboard

From 100 columns and 24 rows on, Vitals shows the dashboard: the CPU, memory,
and network over time at the top, then the disks, and your apps below them. The
details of an app open in the same place as the list, so the graphs stay in
view.

The graphs move twice a second. The list and the figures change every 2 seconds,
so that a row stays in place long enough to select it. On macOS, the memory and
network graphs also get a new value every 2 seconds.

Press `d` for the compact view. This helps when your phone shows only the left
part of a terminal that was sized for a bigger screen, such as a shared tmux
session.

### Light and dark

Vitals follows your terminal. On a light background it looks like an ECG on
paper, where red means that something needs attention. On a dark background it
is the same ECG in blood red, where a filled tile means that, and on a big
enough screen every core hangs from the line above your apps as a drip.

The colors also change while Vitals is open, if your terminal reports the
change. A terminal that doesn't tell its background gets the dark colors.

### Close what you forgot about

Press `a` to see how long your programs have been running, with the oldest
first, such as a dev server from last month. This list leaves out what you
didn't start yourself: system services, other users' processes and, on macOS,
installed apps.

Open a process and press `x` to stop it. Vitals asks you to confirm with `y`,
and then asks the process to stop, so it can clean up. If it is still running a
few seconds later, you can force it. You can't stop processes of other users
unless you run Vitals as root.

### What the figures mean

A CPU figure of 100% is one full core, so an app can go above it. The memory of
an app counts what its processes share only once on Linux. On macOS, it adds up
the figures that Activity Monitor shows. For processes of other users, such as
`WindowServer`, those figures are up to 10 seconds old.

Network figures leave out containers and VPNs, because their traffic also goes
through a real network card. Disks leave out network drives.

## Building from source

You need [Blood](https://github.com/anomalyco/blood) 0.0.22 and a C compiler:
the Xcode Command Line Tools on macOS, or Clang 16 or newer on Linux.

```bash
git clone https://github.com/Jensderond/vitals.git
cd vitals
blood pkg fetch
blood build -o ./vitals
```

Check the code and run the tests after a change:

```bash
blood check
blood test
```

To release a version, change it in `package.blood` and `update.blood`, and push
a tag such as `v0.1.0` with the release notes as its message.

## License

[MIT](LICENSE)

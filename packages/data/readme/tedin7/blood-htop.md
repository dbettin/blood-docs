# blood-htop

An interactive process viewer for Linux, in the spirit of `htop`, written in [Blood](https://github.com/anomalyco/blood).

![The main screen, with an invented machine](docs/htop.png)

- Each processor as a thin bar, with a history of the last readings. With too many for bars, one tile each.
- Memory, cache and swap; load, uptime, network, disk and processor temperature.
- Processes in a list or a tree, with small bars for processor and memory use. The program's name stands out from its folder and its arguments.
- Colour means load: teal is calm, amber is busy, coral is full. In the light look, sage, terracotta and oxide.
- Filter while you type, tag several processes, send a signal, change the priority. The mouse works too.
- A light look, warm paper with sage and terracotta, and a dark one. It follows the terminal's background; `L` changes it.

![The light look](docs/light.png)

- It is written in Blood, so `b` lets some run down the screen. The table stays readable and keeps working.

![Blood running down the screen](docs/blood.png)

- It adapts to the window. In a small one it looks like this:

![A small window](docs/small.png)

## Build

You need Blood 0.0.19 and Clang 16 or later.

```sh
git clone https://github.com/tedin7/blood-htop
cd blood-htop
blood pkg fetch
blood build htop.main --release -o ./htop
./htop
```

`./htop --demo` shows an invented machine. Put the binary in your `PATH` under another name if you also use the original `htop`.

## Keys

| Key | What it does |
|---|---|
| `↑` `↓` `PgUp` `PgDn` `g` `G` | move |
| `/` | filter by command, user or PID; `Esc` clears |
| `t` | tree |
| `s`, or a click on a title | choose the order |
| `P` `M` `T` `N` | order by processor, memory, time, PID |
| `I` | turn the order round |
| `u` | only the selected process's user, again for all |
| `K` | show kernel threads |
| `space`, `U` | tag, clear the tags |
| `k` | send a signal |
| `[` `]` | raise or lower the priority |
| `Enter` | details |
| `z` | pause |
| `L` | light or dark |
| `b` | let blood run down the screen; again, or `Esc`, to stop |
| `?` | help |
| `q` | quit |

The function keys of `htop` for these actions work as well: F1, F3 to F10.

## Options

```
-d, --delay SECONDS     time between readings, 0.2 to 60 (default 1.5)
-s, --sort COLUMN       pid user nice virt res cpu mem time command
-t, --tree              start with the tree
-u, --user NAME         only this user's processes
-f, --filter TEXT       only processes that match TEXT
    --root DIR          read DIR/proc, DIR/sys and DIR/etc instead of this system's
    --light, --dark     the look; otherwise it follows the terminal
    --blood             let blood run down the screen
    --once [COLSxROWS]  print one frame and exit
    --demo              show an invented machine
```

## How much it uses

Processor (of one core) and memory (resident), both refreshing every second. Mean of three runs of one minute for each program, in turn, on each machine, 24 December 2026.

| Linux server | Processor, htop | Processor, blood-htop | Memory, htop | Memory, blood-htop |
|---|---|---|---|---|
| about 800 processes, htop 3.4.1 | 10.9% | 1.6% | 10.0 MB | 4.1 MB |
| about 290 processes, htop 3.4.1 | 9.9% | 3.4% | 5.4 MB | 3.0 MB |
| about 450 processes, htop 3.2.2 | 5.1% | 0.7% | 6.6 MB | 3.3 MB |

blood-htop has fewer features than htop, and this explains part of the difference. In a shorter check with threads hidden, htop still used about 4 to 6 times more processor. With the blood running it draws all the time and uses more.

## Good to know

- 100% in the CPU% column is one processor in full use.
- Before a signal or a priority change, the program checks that the PID still belongs to the same process.
- With `--root` or `--demo`, processes can be looked at but not changed.
- Control characters in command lines are removed before they reach the terminal.
- Where the system hides its processor counters, as Android does, processor use comes from the idle clocks in `/sys` instead. They can lag for a moment, so these figures are a little less exact. Load and uptime then come from the kernel through `sysinfo`, and disk use is what the visible processes read and wrote. Network use has no other source and shows `n/a`. Where the idle clocks are missing too, the CPU panel says so; the figures of each process still work.

## What is missing

Compared with the original: a setup screen and saved settings, single threads as rows, processor affinity, `strace` and `lsof` views, I/O for each process, cgroups and containers, and systems other than Linux.

## What it asks for

The package uses `std.sys.Host` to read `/proc`, `/sys` and `/etc/passwd`, C calls to send signals and to change priorities (`kill`, `setpriority`), one to read load and uptime (`sysinfo`), and Blood's own `terminal` package with `.Env` and FFI. It opens no network connection and writes no file.

## Tests

```sh
blood test
```

## About

This is an independent project. It is not part of Blood or of `htop`, and it contains no code from `htop`. It was written with the help of AI. MIT licence.

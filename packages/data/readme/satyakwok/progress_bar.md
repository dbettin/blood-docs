# progress_bar

Progress bars and spinners for the terminal. For [Blood](https://github.com/anomalyco/blood).

## What you get

```text
Halfway there
Download  [============================]  100%  50 MB/50 MB  in 4s
Search     420  in 2s
Parse    [====================>       ]   76%  46/60  33/s  1s left
Compile  [=========>                  ]   37%  34/90  24/s  3s left
Link     [=============>              ]   50%  20/40  14/s  2s left
```

This is `blood run demo.main` in a terminal of 90 columns, while its three
tasks still run. In a file or a pipe the same program writes this:

```text
Halfway there
Download  100%  50 MB/50 MB  in 4s
Search  420  in 2s
Parse  100%  60/60  in 1s
Link  100%  40/40  in 2s
Compile  100%  90/90  in 3s
```

## Install

```sh
blood pkg add github:satyakwok/progress_bar@v0.1.0 --caps Clock,Stdio,Tty
```

The library needs three capabilities: the clock, standard error, and the size
of the terminal. It cannot touch files or the network, and the compiler checks
that. It has no dependencies.

## Example

```blood
namespace short

pub fn main() needs { std.sys.Clock, std.sys.Stdio, std.sys.Tty } {
    let bar = progress_bar.Bar.start(50, label: "Copy")
    defer bar.finish()
    for _ in 0..50 {
        std.sys.Clock.sleep(std.time.millis(40))
        bar.add(1)
    }
}
```

Run it with `blood run short.main`. A test compares this block with
`examples/short/main.blood`.

Forgetting `finish` is a compile error. `defer bar.finish()` covers every way
out of the function.

## API

| Call | What it does |
|---|---|
| `Bar.start(total, label: "Copy", unit: .Bytes)` | starts a bar |
| `Bar.spinner(label: "Search")` | starts a spinner, when the total is not known |
| `bar.add(n)`, `bar.set(done)` | moves it, `set` may go back |
| `bar.done()` | what is done so far |
| `bar.tick()` | draws again while you wait |
| `bar.set_total(n)`, `bar.set_label(s)` | changes it, a spinner with a total becomes a bar |
| `bar.print(text)` | writes a line above the bar |
| `bar.finish()` | ends it and leaves the real numbers, also at 40% |
| `bar.clear()` | ends it and takes it off the terminal |
| `Bars.start()` | starts a group of lines |
| `bars.bar(total, label: "a")`, `bars.spinner(label: "b")` | adds a line, returns a `Line` |
| `bars.add(line, n)`, `bars.set(line, done)` | moves one line |
| `bars.set_total(line, n)`, `bars.set_label(line, s)` | changes one line |
| `bars.end(line)` | ends one line, its time stops |
| `bars.tick()`, `bars.print(text)`, `bars.finish()`, `bars.clear()` | the same as for `Bar` |
| `format_bytes(n)`, `format_duration(secs)` | `4.2 MB`, `3m 05s` |

Options come last and all have a default: `label`, `unit` (`.Count` or
`.Bytes`) and, for `Bar`, `draw`. `Bars.start(.Never)` sets it for a group.

Tasks can share `Bars` in a `std.sync.Mutex`. See
[examples/demo](examples/demo/main.blood).

## How it behaves

- Everything goes to standard error, so standard output stays clean.
- It draws at most once in 100 ms. `print`, `finish` and `clear` do not wait.
- Without a terminal it writes one plain line per bar, when the bar ends, and
  no escape codes. With `draw: .Never` only `print` writes.
- No call can fail. If standard error breaks, the drawing stops and your
  program goes on.
- The rate looks back about 10 seconds, so it falls when work stops. That
  needs calls: use `tick` while you wait.
- In a narrow window parts go from the right. The percent stays.
- With more bars than rows, running bars go before ended ones. The others do
  not show, also not after `finish`.
- Control characters in a label become spaces. Text for `print` is written as
  it is.
- Bytes go in steps of 1000 and round down.

## When not to use it

- You draw the full screen. Use the `tui` package of Blood.
- Other code writes to the terminal at the same time. Send that text through
  `print`, or it will mix with the bars.
- The terminal cannot do escape codes (`TERM=dumb`). The library does not look
  at `TERM`. Use `draw: .Never`.

## What is tested

Run `blood check`, `blood test` and `blood lint`. The tests cover the exact
lines, every width from 20 to 130 columns, the draw limit, a broken standard
error, more bars than rows, labels with escape codes, and tasks that share
bars. The demo was looked at in tmux at 90 and 45 columns, and through `cat`.

Not tested: Windows, macOS, and terminals other than tmux. The size of the
window is read once, at the start. If you make it narrower later, lines are
cut at the edge.

Tested on Blood 0.0.23.

Experimental: Blood is pre-alpha and may break this.

See [CONTRIBUTING.md](CONTRIBUTING.md) to send a change and [SECURITY.md](SECURITY.md) to report a security problem.

## License

MIT

---
title: Command-line apps with cli
description: The cli library turns the fields of a struct into command-line options, with help text and shell completions. std.sys adds signals, color, pipes and the terminal.
---

`cli` ships with `std`, so there's no package to add. You refer to it as plain `cli`, without a `std.` prefix.

## Parsing into a struct

Derive `cli.Command` on a struct and each field becomes an option. `cli.run` parses the arguments and prints help or an error when it needs to.

If the line is valid, it calls your closure with the parsed struct. The closure's return value is the exit code:

```blood
/// Greet people.
@derive(cli.Command)
@cli.Command(name: "greet", version: "greet 0.1.0")
pub struct Greet {
    @cli.Command(positional: true, help: "Who to greet") names: Vec<str>,
    @cli.Command(short: "n", help: "How many times") count: u64 = 1,
    @cli.Command(short: "l", help: "Shout") loud: bool,
}

fn greeting(name: str, loud: bool) -> str {
    if loud { "HELLO, ${name.upper()}!" } else { "hello, $name" }
}

pub fn main() -> u8 needs { std.sys.Env, std.sys.Process, std.sys.Stdio } fails { std.sys.IoError } {
    cli.run<Greet> { g =>
        for name in g.names {
            for _ in 0..g.count { std.sys.Stdio.write_out("${greeting(name, g.loud)}\n")? }
        }
        0
    }
}

test "options can come before or after names" {
    let g = cli.parse<Greet>(["ana", "-n", "2", "bo", "--loud"])?
    assert g.names == ["ana", "bo"] && g.count == 2 && g.loud
}
```

The package needs `caps: [.Env, .Process, .Stdio]` in its [manifest](packages). `cli.run` uses `Process` only to find the program's own file name for the help text. You can leave it out if you pass the name and version yourself with `cli.run_as<Greet>("greet", "greet 0.1.0") { g => ... }`.

Every `cli` program accepts `-h`, `--help`, `--help-all` and `--completions`, plus `-V` and `--version` if you set a `version`. The version text is printed as you wrote it, so include the program's name.

## Fields and types

A field's type decides how its value is read. Its name becomes the option name in kebab case: `max_count` becomes `--max-count`. If you don't set `help`, the field's `///` comment is used as its help text.

| Type | On the command line |
|---|---|
| `bool` | A flag. `false` when absent |
| `str`, integers from 8 to 64 bits, `f32`, `f64` | One value. Required unless the field has a default |
| `Option<T>` | `.None` when absent |
| `Vec<T>` | Repeat the option, or give several operands. Empty when absent |
| `(A, B)` with `arity: 2` | Two values: `--size 800 600` |
| `std.path.OsPath` | A path that may not be valid UTF-8 |
| `cli.RawOperand` | The same for operands. `is_stdin()` tells `-` from a file named `-` given after `--` |
| `cli.Toggle` | A flag that also takes `--name=true` and `--name=false` |
| `std.sys.ColorMode` | `never`, `always` or `auto` |

- A value can be written as `--depth 3`, `--depth=3`, `-d 3` or `-d3`.
- Short flags combine, so `-iv` means `-i -v`.
- Everything after `--` is an operand.
- Giving a single-value option twice is an error unless you set `last_wins: true`.

### Your own value types

Put `@derive(cli.Value)` on an enum whose variants carry no data, and the option accepts the variant names in kebab case and lists them in help. To change how one variant is accepted, put `@cli.Value(...)` on it:

| Attribute | Effect |
|---|---|
| `name` | A different spelling |
| `alias` | Extra spellings, separated by spaces |
| `case_insensitive` | Accept any case |
| `hidden: true` | Accept the value without listing it |

For any other type, implement the `cli.Value` trait yourself:

```blood
@derive(Copy, Eq, Show, cli.Value)
pub enum Format { Png, @cli.Value(alias: "jpg", case_insensitive: true) Jpeg }

/// A TCP port. 0 is refused.
@derive(Copy, Eq, Show)
pub struct Port { n: u16 }

impl cli.Value for Port {
    fn kind() -> cli.Kind { .One }
    fn read(move texts: Vec<str>) -> Self fails { cli.ValueError } {
        let n = cli.Value.read<u16>(texts.clone())?
        if n == 0 { fail cli.ValueError { text: "0", expected: "a port from 1 to 65535" } }
        Port { n }
    }
    fn choices() -> Vec<str> { [] }
}

@derive(cli.Command)
pub struct Preview {
    format: Format = .Png,
    port: Port = Port { n: 8080 },
}

test "custom values" {
    let p = cli.parse<Preview>(["--format", "JPG", "--port", "80"])?
    assert p.format == .Jpeg && p.port.n == 80
    let said = try { let _ = cli.parse<Preview>(["--port", "0"])?; "" } catch { u => u.message.clone() }
    assert said.starts_with("error: invalid value '0' for '--port <PORT>': expected a port from 1 to 65535")
}
```

Help shows the default of a number or string field. It doesn't show the default of an enum field like `format`, so if users need to know it, put it in the help text.

## Subcommands

For a tool with subcommands, derive `cli.Command` on an enum. Each variant is a subcommand.

A variant can hold its options as fields, or hold another `cli.Command` type. `Shot` combines shared options with its subcommands by giving a struct a field whose type is a command:

```blood
/// Options every subcommand accepts.
@derive(cli.Command)
pub struct Global {
    @cli.Command(short: "v", count: true, help: "Say more; repeat for more") verbose: u8,
    @cli.Command(negatable: true, help: "Color the output") color: bool = true,
}

@derive(cli.Command)
pub struct Take {
    @cli.Command(positional: true, help: "Page to open") url: str,
    @cli.Command(help: "Hide these selectors", delimiter: ",") hide: Vec<str>,
    @cli.Command(help: "Width and height", arity: 2, value_name: "W H") size: Option<(u32, u32)>,
    @cli.Command(conflicts: "size", help: "Capture the whole page") full: bool,
    @cli.Command(env: "SHOT_TOKEN", help: "Login token", section: "Login") token: Option<str>,
    @cli.Command(short_help: false, help: "Milliseconds to wait first") delay: u64 = 0,
    @cli.Command(hidden: true, help: "Print browser traffic") trace: bool,
}

@derive(cli.Command)
pub enum Action {
    /// Take a picture of a page
    Take(Take),
    @cli.Command(help: "List saved pictures", alias: "ls")
    List { @cli.Command(short: "n", help: "Show at most this many") limit: u64 = 20 },
}

/// Take pictures of web pages.
@derive(cli.Command)
@cli.Command(name: "shot", version: "shot 0.3.0")
pub struct Shot { global: Global, action: Action }

test "shared options work after the subcommand" {
    let s = cli.parse<Shot>(["take", "blood-lang.org", "-vv", "--no-color", "--hide", ".ad,.nav"])?
    assert s.global.verbose == 2 && !s.global.color
    assert s.action is .Take(t) && t.hide == [".ad", ".nav"]
    assert cli.parse<Shot>(["ls", "-n", "3"])?.action is .List { limit: 3 }
}
```

`shot -h` prints:

```text
Take pictures of web pages.

Usage: shot [OPTIONS] <COMMAND>

Commands:
  take      Take a picture of a page
  list, ls  List saved pictures

Options:
  -v, --verbose     Say more; repeat for more
      --[no-]color  Color the output [default: true]
  -h, --help        Print help
  -V, --version     Print version
```

Each subcommand's line comes from the comment or `help` on its variant. A comment on the struct the variant holds isn't used.

To do something when no subcommand is given, mark one variant `root: true`. Its options and operands then belong to the bare command.

## Three levels of help

- `-h` prints the short page. In `shot`, it leaves out `--delay` because it has `short_help: false`.
- `--help` adds the longer parts.
- `--help-all` adds hidden options as well. `--trace` is `hidden`, so only `--help-all` shows it.

When a page leaves something out, its last line tells you which flag shows more.

`section` puts an option under a heading of its own (`token` goes under `Login:`). `value_name` changes the placeholder, and `after_help` on the type adds text at the end.

## Environment variables

With `env: "SHOT_TOKEN"`, an option that isn't on the command line takes its value from that environment variable. If the variable isn't set either, the option gets its default. Help shows `[env: SHOT_TOKEN]`.

`cli.run`, `cli.run_as`, `cli.parse_self` and `cli.try_parse_env_as` read the environment. `cli.parse` sees only the arguments you pass it, so a test that uses it gets the same result on every machine.

> [!WARNING]
> `require` counts only what is on the command line. If `--private` has `require: "token"` and the token comes from `SHOT_TOKEN`, blood 0.0.21 still refuses the line. Check the pair in your own code if a variable should be enough.

## Errors

A bad line prints an error to standard error and exits with code 2. Close misspellings get a suggestion:

```text
$ shot tkae
error: unrecognized subcommand 'tkae'

  tip: a similar subcommand exists: 'take'

Usage: shot [OPTIONS] <COMMAND>

For more information, try '--help'.
```

If you parse without `cli.run`, the failure is a `cli.Usage`. `cli.report(u)` prints it to the right stream and returns its `code`:

- 0 for help, version and completions
- 2 for a mistake
- 1, since 0.0.28, when it can't write help, version or completions to stdout, as with `--help > /dev/full`

A pipe closed by the reader still returns 0 once the program [ignores SIGPIPE](#piping-into-head).

To refuse a line for a reason of your own, call `cli.refuse("...")`. It returns a `cli.Usage` that you then `fail` with.

If other programs read your tool's errors, switch the error style to `.Compact` for a single line or `.Json` for a single object:

```blood
@derive(cli.Command)
pub struct Walk { depth: u64 = 1 }

fn say(move style: cli.ErrorStyle) -> str {
    let spec = cli.with_error_style(cli.describe<Walk>("walk"), style)
    try { let _ = cli.parse_spec<Walk>(move spec, ["--dept", "3"])?; "" } catch { u => cli.show(move u) }
}

test "error styles" {
    assert say(.Compact { prefix: "walk" }).trim() == "walk: unrecognized flag '--dept' (did you mean '--depth'?)"
    assert say(.Json).trim() == r#"{"kind":"unknown_flag","cmd":"walk","flag":"--dept","suggestion":"--depth"}"#
}
```

## Shell completions

Every program that uses `cli.run` can print a completion script for bash, zsh or fish:

```sh
source <(shot --completions bash)
shot --completions zsh > ~/.zfunc/_shot
shot --completions fish > ~/.config/fish/completions/shot.fish
```

The zsh line needs `~/.zfunc` on your `fpath`. Scripts complete subcommands, options and the values of a `cli.Value` enum. For other options, set `complete` to `"files"`, `"dirs"`, `"none"` or a list of words separated by spaces.

## Stopping on Ctrl-C

`std.sys.Signals.open([.Int, .Term])` starts watching signals and returns a `std.sys.SignalWatcher`. While it's open, those signals no longer end the process. You read them instead and stop when it suits you.

The signals you can watch are `.Int`, `.Term`, `.Hup`, `.Quit`, `.Usr1` and `.Usr2`.

| Call | Does |
|---|---|
| `Signals.wait(w, timeout_ns)` | Waits for a signal. `.None` when the timeout passes first. Pass `.None` as the timeout to wait for good |
| `Signals.try_recv(w)` | A signal that already arrived, or `.None`. Never blocks |
| `Signals.poll_fd(w)` | The descriptor to add to your own poll loop |
| `w.close()` | Stops watching and puts the old behavior back |

The watcher is [linear](linear-types), so put `close` in a `defer`. A long-running loop checks for a signal between pieces of work, so a stop never lands halfway through one. In a test, `std.sys.Signals.Test` stands in for the real signals and `std.sys.Signals.Test.inject` raises one:

```blood
/// Works through `jobs` until a watched signal arrives, and answers how many it finished.
fn work(jobs: Vec<str>, signals: std.sys.SignalWatcher) -> u64 needs { std.sys.Signals } fails { std.sys.IoError } {
    let done: u64 = 0
    for _job in jobs {
        if std.sys.Signals.try_recv(signals)? is .Some(_) { break }
        done += 1
    }
    done
}

test "a signal stops the loop between jobs" {
    provide { std.sys.Signals.Test } {
        let signals = std.sys.Signals.open([.Int, .Term])?
        defer signals.close() ?? ()
        assert work(["a", "b"], signals)? == 2
        std.sys.Signals.Test.inject(.Term)
        assert work(["c", "d"], signals)? == 0
        assert std.sys.Signals.Test.is_watching(.Int)
    }
}
```

In `main`, `std.sys.Host` provides the real signals. They need `.Process` in the package's `caps`. This program prints a line every second until you press Ctrl-C, then exits with 130, the code shells expect after `SIGINT`:

```blood show
pub fn main() -> u8 fails { std.sys.IoError } {
    provide { std.sys.Host } {
        let signals = std.sys.Signals.open([.Int, .Term])?
        defer signals.close() ?? ()
        loop {
            match std.sys.Signals.wait(signals, .Some(1_000_000_000))? {
                .Some(.Int) => return 130,
                .Some(_) => return 143,
                .None => std.sys.Stdio.write_out("still working\n")?,
            }
        }
    }
}
```

On Linux, open the watcher before you start worker threads, because new threads copy the signal settings of the thread that starts them. Programs you start with `std.sys.Process` get the normal signal behavior back, not your watcher's. For an HTTP server, `http.serve_on_signals` does this loop for you (see [HTTP](http)).

## Color output

`std.sys.ColorMode` is `.Never`, `.Always` or `.Auto`. As a `cli` field it reads `--color never`, `--color always` or `--color auto`. `ColorMode.parse` takes the same three words and fails with `std.Malformed` on anything else:

```blood
@derive(cli.Command)
pub struct Paint {
    @cli.Command(help: "When to use color") color: std.sys.ColorMode = .Auto,
}

test "--color takes never, always or auto" {
    assert cli.parse<Paint>(["--color", "never"])?.color == .Never
    assert cli.parse<Paint>([])?.color == .Auto
    assert std.sys.ColorMode.parse("always")? == .Always
    let refused = try { let _ = std.sys.ColorMode.parse("on")?; false } catch { std.Malformed { .. } => true }
    assert refused
    assert std.sys.ColorDepth.Truecolor >= .C256 && std.sys.ColorDepth.C16 < .C256
}
```

`mode.is_enabled(fd)` decides whether to write color escapes to descriptor `fd`: `1` for standard output, `2` for standard error. `.Never` and `.Always` mean what they say. `.Auto` checks, in this order:

1. A non-empty `NO_COLOR` turns color off.
2. A `FORCE_COLOR` or `CLICOLOR_FORCE` that is non-empty and not `0` turns it on, even into a pipe.
3. `CLICOLOR=0` or `TERM=dumb` turns it off.
4. Otherwise color is on only when `fd` is a terminal.

On Windows, `is_enabled` also switches the console into the mode that understands escapes. It answers `false`, even for `.Always`, on an old console that can't. `is_enabled` needs `std.os.Libc`, so the package must declare `ffi: Ffi {}` in its [manifest](packages) to call it:

```blood show
pub fn main() fails { std.sys.IoError } {
    provide { std.sys.Host, std.os.Libc } {
        let ok = if std.sys.ColorMode.Auto.is_enabled(1) { "\x1b[32mok\x1b[0m" } else { "ok" }
        std.sys.Stdio.write_out("$ok\n")?
    }
}
```

`std.sys.ColorDepth` names how many colors a terminal shows: `.Mono`, `.C16`, `.C256` or `.Truecolor`. The variants are ordered, so `depth >= .C256` is true for 256 colors or more.

`std` doesn't detect the depth for you. The type is there so libraries agree on the names.

## Piping into head

When the program reading your output exits early, as `head` does, the next write to the pipe raises `SIGPIPE`. Blood leaves `SIGPIPE` as the program inherited it, which usually means the process ends at once, without running `defer` blocks.

To finish quietly instead, call `std.sys.Process.ignore_sigpipe()` at the start of `main`. A write to a closed pipe then fails with `std.sys.IoError` of kind `BrokenPipe`.

`std.sys.Stdio.write_out_or_broken_pipe(bytes)` turns that one error into `false`, so you can stop writing and exit normally. Any other write error still fails. The test layer `std.sys.Stdio.BrokenPipe` acts like a closed pipe:

```blood
/// Prints each line, stopping when the reader goes away. Answers how many it printed.
fn emit(lines: Vec<str>) -> u64 needs { std.sys.Stdio } fails { std.sys.IoError } {
    let n: u64 = 0
    for line in lines {
        if !std.sys.Stdio.write_out_or_broken_pipe("$line\n")? { break }
        n += 1
    }
    n
}

test "a closed pipe ends the output quietly" {
    provide { std.sys.Stdio.BrokenPipe } { assert emit(["a", "b"])? == 0 }
    provide { std.sys.Stdio.Capture } {
        assert emit(["a", "b"])? == 2
        assert std.sys.Stdio.Capture.stdout_text()? == "a\nb\n"
    }
}
```

```blood show
pub fn main() -> u8 fails { std.sys.IoError } {
    provide { std.sys.Host } {
        std.sys.Process.ignore_sigpipe()
        for i in 0..1_000_000 {
            if !std.sys.Stdio.write_out_or_broken_pipe("line $i\n")? { break }
        }
        0
    }
}
```

`prog | head -2` then prints two lines and `prog` exits with 0.

Tools such as `grep` and `cat` instead end by `SIGPIPE`, so a shell sees status 141. For that, hold `std.sys.ignore_sigpipe_scoped()` while you write. It returns a linear `std.sys.SigpipeGuard`, which you end in one of two ways:

- `guard.reraise()` puts the old `SIGPIPE` behavior back and sends `SIGPIPE` to the process.
- `guard.restore()` only puts the old behavior back.

If `SIGPIPE` was already ignored when the program started, `reraise` returns instead of ending the process. Return an exit code after it:

```blood show
fn print_all() -> bool needs { std.sys.Stdio } fails { std.sys.IoError } {
    for i in 0..1_000_000 {
        if !std.sys.Stdio.write_out_or_broken_pipe("line $i\n")? { return false }
    }
    true
}

pub fn main() -> u8 fails { std.os.Errno } {
    provide { std.sys.Host } {
        let guard = std.sys.ignore_sigpipe_scoped()?
        let code: u8 = try { if print_all()? { 0 } else { 141 } } catch {
            std.sys.IoError { kind, path } => { std.sys.Stdio.eprintln("error: $path: $kind"); 1 }
        }
        if code == 141 { guard.reraise() } else { guard.restore() }
        code
    }
}
```

Both ways need `.Process` in the package's `caps`. A closed pipe is normal for a command-line tool, so don't print an error for it. Report the other write errors.

## Terminal size and raw mode

The `std.sys.Tty` service talks to the terminal behind a descriptor. `std.sys.Host` provides the real one, and the package needs `.Tty` in its `caps`.

| Call | Does |
|---|---|
| `Tty.winsize(fd)` | A `std.sys.Winsize` with `rows`, `cols`, `x_pixels` and `y_pixels`. Pixels are 0 on Windows |
| `Tty.raw_mode(fd)` | Raw mode: keys arrive one at a time, not echoed, and Ctrl-C arrives as the byte 3 instead of a signal. Returns the old mode |
| `Tty.restore(fd, mode)` | Puts back the mode `raw_mode` returned |
| `Tty.prompt_no_echo(prompt, max_bytes)` | Reads one line from standard input without showing it, for a password |

A descriptor that isn't a terminal fails with an `IoError` whose code is `ENOTTY`, so piped output falls back to a fixed width.

The calls take a `std.os.Fd`. For the standard streams, borrow the number with `std.os.from_raw` and hand it back with `std.os.into_raw`, so the stream isn't closed. Since 0.0.29, `from_raw` needs `std.os.Libc`, so the package declares `ffi: Ffi {}` in its [manifest](packages).

`std` has no test layer for `Tty`, but a layer of your own is three functions:

```blood
/// The width to wrap output to: the terminal's columns, or 80 when stdout is no terminal.
fn width() -> u64 needs { std.sys.Tty, std.os.Libc } {
    let out = std.os.from_raw(1)
    let size = (try std.sys.Tty.winsize(out)).ok()
    let _ = std.os.into_raw(move out)
    if size is .Some(ws) && ws.cols > 0 { ws.cols.to_u64() } else { 80 }
}

layer NarrowTty: std.sys.Tty {
    fn winsize(_fd: std.os.Fd) -> std.sys.Winsize fails { std.sys.IoError } {
        std.sys.Winsize { rows: 24, cols: 40, x_pixels: 0, y_pixels: 0 }
    }
    fn raw_mode(_fd: std.os.Fd) -> std.sys.TtyMode fails { std.sys.IoError } {
        std.sys.TtyMode { words: [0; 9] }
    }
    fn restore(_fd: std.os.Fd, _mode: std.sys.TtyMode) fails { std.sys.IoError } {}
}

layer NoTty: std.sys.Tty {
    fn winsize(_fd: std.os.Fd) -> std.sys.Winsize fails { std.sys.IoError } {
        fail std.sys.io_of(std.os.ENOTTY, "")
    }
    fn raw_mode(_fd: std.os.Fd) -> std.sys.TtyMode fails { std.sys.IoError } {
        fail std.sys.io_of(std.os.ENOTTY, "")
    }
    fn restore(_fd: std.os.Fd, _mode: std.sys.TtyMode) fails { std.sys.IoError } {}
}

test "the width falls back to 80" {
    provide { NarrowTty, std.os.Libc } { assert width() == 40 }
    provide { NoTty, std.os.Libc } { assert width() == 80 }
}
```

Always put `restore` in a `defer` right after `raw_mode`, or a failure leaves the user's shell in raw mode. Raw mode also stops turning `\n` into a new line at the left edge, so write `\r\n`:

```blood show
pub fn main() fails { std.sys.IoError } {
    provide { std.sys.Host, std.os.Libc } {
        let stdin = std.os.from_raw(0)
        defer { let _ = std.os.into_raw(move stdin) }
        let saved = std.sys.Tty.raw_mode(stdin)?
        defer { std.sys.Tty.restore(stdin, saved) ?? () }
        std.sys.Stdio.write_out("Press a key\r\n")?
        let key = std.bytes.Bytes.with_capacity(8)
        let _ = std.sys.Stdio.read_in(mut key)?
        std.sys.Stdio.write_out("You pressed ${key.len()} byte(s)\r\n")?
    }
}
```

## Printing untrusted text

A file name, log line or HTTP header can hold bytes that a terminal acts on. An escape sequence can clear the screen or rewrite the title. A BiDi control can make `fdp.exe` display as `exe.pdf`.

Before you print text you didn't write, pass it through `std.text.escape_term_hazards`. It replaces each risky character with a visible escape and leaves everything else as it was:

```blood
test "escape text before printing it" {
    let name = "invoice\u{202E}fdp.exe\x1b[2J"
    assert std.text.escape_term_hazards(name) == "invoice\\u{202e}fdp.exe\\x1b[2J"
    assert std.text.escape_term_hazards("tab\there\n") == "tab\\there\\n"
    assert std.text.is_term_hazard(0x1b) && !std.text.is_term_hazard(0x41)
    assert std.text.term_hazard_at("a\tb", 1) is .Some(d) && d.len == 1
}
```

The risky characters are:

- the C0 controls (below `0x20`, including tab and newline)
- DEL
- the C1 controls (`U+0080` to `U+009F`)
- the line and paragraph separators `U+2028` and `U+2029`
- the BiDi controls

`\n`, `\r`, `\t` and `\0` keep their short escapes. Other ASCII controls become `\xHH`, and the rest become `\u{...}`.

`is_term_hazard(c)` tests one code point. `term_hazard_at(bytes, i)` decodes the risky character that starts at byte `i`, if there is one. Use those two when you want to drop or color the characters instead of escaping them.

## Attribute reference

These go in `@cli.Command(...)` on a field:

| Attribute | Effect |
|---|---|
| `positional` | An operand, read by position instead of by name |
| `short`, `long` | `-x`, and a different `--name` |
| `alias` | More names, separated by spaces |
| `help`, `value_name`, `section` | Text, placeholder and heading in help |
| `hidden`, `short_help: false` | Show only in `--help-all`; leave out of `-h` |
| `default` | The default as text. A field's own `= value` does the same |
| `env` | Environment variable to fall back to |
| `count` | Count a repeated flag: `-vvv` is 3. Needs an unsigned integer |
| `negatable` | Also accept `--no-name` |
| `negate` | Exact spellings that undo the option, such as `"-N --no-heading"` |
| `negate_help` | Its own help line for the undo spelling, or `"hidden"` to leave it out of help |
| `last_wins` | Allow repeats and keep the last value |
| `arity` | Values per use |
| `delimiter` | Split each value on this text |
| `default_missing` | The value when the option is given bare. `--color` then uses this, and any other value needs the `=`, as in `--color=never` |
| `require`, `conflicts` | Fields that must, or must not, be given with this one |
| `expand` | Options this flag stands for: `expand: "--depth=9 --plain"` |
| `trailing_var_arg` | After the first operand, take everything as operands. Useful for wrapping another command |
| `allow_hyphen_values` | Operands may start with `-` |
| `allow_non_letter_hyphens` | The same, but only when no letter follows, as in `-1` |
| `early_exit` | Skip the check for missing arguments, as `--help` does |
| `prescan` | Let `cli.prescan` read this option before the real parse |
| `complete` | What the shell should offer |

`name`, `about`, `version` and `after_help` go on the type. A variant takes `help`, `alias` and `root`.

The compiler checks all of them. Two options with the same name won't compile, and neither will a `conflicts` that names no field.

### A group of flags as one enum

When several flags pick one setting, mark every variant `flag: true` and use the enum as a field:

```blood
@derive(Copy, Eq, Show, cli.Command)
pub enum Case {
    @cli.Command(flag: true, short: "s", help: "Match case") Sensitive,
    @cli.Command(flag: true, short: "i", help: "Ignore case") Ignore,
}

@derive(cli.Command)
pub struct Find {
    case: Option<Case>,
    @cli.Command(positional: true) pattern: str,
}

test "the last flag wins" {
    assert cli.parse<Find>(["-s", "-i", "blood"])?.case == .Some(.Ignore)
    assert cli.parse<Find>(["blood"])?.case is .None
}
```

Add `exclusive: true` to the field to refuse a second flag from the group instead.

To read the attribute list offline, run `blood show --docs cli.Command`. `blood map --sig 'cli.*'` lists the functions for building a parser by hand.

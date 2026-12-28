---
title: Command-line apps with cli
description: The cli library turns the fields of a struct into command-line options, with help text and shell completions.
---

`cli` ships with `std`, so there's no package to add. You refer to it as plain `cli`, without a `std.` prefix.

## Parsing into a struct

Derive `cli.Command` on a struct and each field becomes an option. `cli.run` parses the arguments and prints help or an error when it needs to. If the line is valid, it calls your closure with the parsed struct. The closure's return value is the exit code:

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

A value can be written as `--depth 3`, `--depth=3`, `-d 3` or `-d3`. Short flags combine, so `-iv` means `-i -v`. Everything after `--` is an operand. Giving a single-value option twice is an error unless you set `last_wins: true`.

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

For a tool with subcommands, derive `cli.Command` on an enum. Each variant is a subcommand. A variant can hold its options as fields, or hold another `cli.Command` type. `Shot` combines shared options with its subcommands by giving a struct a field whose type is a command:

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

`-h` prints the short page. `--help` adds the longer parts, and `--help-all` adds hidden options as well. In `shot`, `-h` leaves out `--delay` because it has `short_help: false`. `--trace` is `hidden`, so only `--help-all` shows it. When a page leaves something out, its last line tells you which flag shows more.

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

If you parse without `cli.run`, the failure is a `cli.Usage`. Its `code` is 0 for help, version and completions, and 2 for a mistake. `cli.report(u)` prints it to the right stream and returns that code.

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

`name`, `about`, `version` and `after_help` go on the type. A variant takes `help`, `alias` and `root`. The compiler checks all of them. Two options with the same name won't compile, and neither will a `conflicts` that names no field.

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

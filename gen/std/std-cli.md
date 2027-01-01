---
title: std/cli
description: Command-line parsing: @derive(cli.Command), cli.Value, help, completions and test helpers.
---

`std/cli` has 91 public items in blood 0.0.30. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Traits

<div class="ref-item" id="cli-Command"><a class="ref-name" href="#cli-Command">cli.Command</a><a class="ref-of" href="#of-cli-Command">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/lib.blood#L285" target="_blank" rel="noopener" title="cli.Command on GitHub">std/cli/lib.blood ↗</a></div>

```blood sig
pub trait cli.Command
```

`header` names the program and gives its about, version and after-help text. `spec` adds
this type's arguments (a struct) or subcommands (an enum) to command `cmd`, and `decode` reads
them back from `m`. The header's `name` is the program's name when it is the root;
[`cli.parse_self`](std-cli.html#cli-parse_self) and [`cli.run`](std-cli.html#cli-run) take the basename of the running executable's path as
reported by `std.sys.Process.self_path()`, so `@derive(cli.Command)` on `struct Args` shows
the binary's name rather than `args`.

On a function, `@derive(cli.Command) fn resize(@cli.Command(short: "w") width: u64)` writes
`Command_for_resize`, a program entry that parses its arguments into the function's
parameters (the same options a struct with those fields would take, the doc comment's first
line as its help) and calls it. It returns the
function's `u8` (or 0 for `()`), and 2 after printing a usage error; it provides
`std.sys.SystemEnv`, `std.sys.SystemStdio` and the function's own `needs`, so a CLI needs no
`std.os.Libc` (no FFI) to run.

Accepted `@cli.Command(...)` keys:
- Header keys (type-level on a struct or enum only): `name` (root program name; default
  acronym-aware kebab-case type name; explicit `""` falls back), `about` (root about line;
  default first line of the type doc comment, or `""` for an option-group enum or when a
  `root: true` variant provides its own help; explicit `""` falls back), `version`
  (printed by `-V` / `--version`), `after_help` (emitted verbatim on `-h`, `--help`, and
  `--help-all` with a leading blank line and trailing `\n` when absent, before the tier tip).
- Field and variant keys:
  - Role and cardinality: `positional`, `root`, `flag`, `count`, `last_wins`,
    `exclusive`, `arity`, `default_missing`, `delimiter`.
  - Spellings, negation and macros: `short`, `long`, `alias`, `negatable`, `negate`,
    `negate_help`, `expand`.
  - Scanning, relations and environment: `allow_hyphen_values`,
    `allow_non_letter_hyphens`, `trailing_var_arg`, `prescan`, `early_exit`, `env`,
    `require`, `conflicts`.
  - Documentation, help tiers and completions: `section`, `help`, `default`,
    `value_name`, `hidden`, `short_help`, `complete`.

<div class="ref-members" id="of-cli-Command">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="cli-Command-decode" data-of="cli.Command"><a class="ref-name" href="#cli-Command-decode">cli.Command.decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/lib.blood#L288" target="_blank" rel="noopener" title="cli.Command.decode on GitHub">std/cli/lib.blood ↗</a></div>

```blood sig
fn cli.Command.decode(m: Matches, cmd: CmdId) -> Self from {} fails { Usage }
```

<div class="ref-item" id="cli-Command-header" data-of="cli.Command"><a class="ref-name" href="#cli-Command-header">cli.Command.header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/lib.blood#L286" target="_blank" rel="noopener" title="cli.Command.header on GitHub">std/cli/lib.blood ↗</a></div>

```blood sig
fn cli.Command.header() -> Header
```

<div class="ref-item" id="cli-Command-spec" data-of="cli.Command"><a class="ref-name" href="#cli-Command-spec">cli.Command.spec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/lib.blood#L287" target="_blank" rel="noopener" title="cli.Command.spec on GitHub">std/cli/lib.blood ↗</a></div>

```blood sig
fn cli.Command.spec(mut s: Spec, cmd: CmdId)
```

</div>

<div class="ref-item" id="cli-Value"><a class="ref-name" href="#cli-Value">cli.Value</a><a class="ref-of" href="#of-cli-Value">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/lib.blood#L193" target="_blank" rel="noopener" title="cli.Value on GitHub">std/cli/lib.blood ↗</a></div>

```blood sig
pub trait cli.Value
```

A type an argument's text reads as. `kind` says how many values it takes, `read` gets every
text given for it in order (none for an absent `Maybe`, `Many` or flag), and `choices` lists
the spellings a reader may type (`[]` when the type takes free text), which `--help` prints as
`[possible values: …]` and completions offer. Deriving `cli.Value` on a unit-variant enum `T`
also emits `T.parse(text: str) -> T fails { cli.ValueError }` alongside the impl.

`@cli.Value(...)` on a unit variant accepts:
- `name`: primary spelling (default: the variant name in kebab case).
- `alias`: space-separated aliases.
- `case_insensitive`: ASCII case-insensitive match.
- `hidden`: accepted when read, omitted from completions and expected values.

<div class="ref-members" id="of-cli-Value">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="cli-Value-choices" data-of="cli.Value"><a class="ref-name" href="#cli-Value-choices">cli.Value.choices</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/lib.blood#L196" target="_blank" rel="noopener" title="cli.Value.choices on GitHub">std/cli/lib.blood ↗</a></div>

```blood sig
fn cli.Value.choices() -> std.Vec<str>
```

<div class="ref-item" id="cli-Value-kind" data-of="cli.Value"><a class="ref-name" href="#cli-Value-kind">cli.Value.kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/lib.blood#L194" target="_blank" rel="noopener" title="cli.Value.kind on GitHub">std/cli/lib.blood ↗</a></div>

```blood sig
fn cli.Value.kind() -> Kind
```

<div class="ref-item" id="cli-Value-read" data-of="cli.Value"><a class="ref-name" href="#cli-Value-read">cli.Value.read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/lib.blood#L195" target="_blank" rel="noopener" title="cli.Value.read on GitHub">std/cli/lib.blood ↗</a></div>

```blood sig
fn cli.Value.read(move texts: std.Vec<str>) -> Self fails { ValueError }
```

</div>


## Structs

<div class="ref-item" id="cli-Arg"><a class="ref-name" href="#cli-Arg">cli.Arg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/spec.blood#L28" target="_blank" rel="noopener" title="cli.Arg on GitHub">std/cli/spec.blood ↗</a></div>

```blood sig
pub struct cli.Arg { field: str, default: std.Option<str>, .. }
```

One argument of command `cmd`, read into the field `field`; `default` is the text read
when none was given, `form` says how argv names and consumes it, and `opts` carries the v2
keys that do not change how it is spelled.

<div class="ref-item" id="cli-ArgId"><a class="ref-name" href="#cli-ArgId">cli.ArgId</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/lib.blood#L43" target="_blank" rel="noopener" title="cli.ArgId on GitHub">std/cli/lib.blood ↗</a></div>

```blood sig
pub struct cli.ArgId
```

An opaque id for one field of one command in a [`cli.Spec`](std-cli.html#cli-Spec).

<div class="ref-item" id="cli-ArgOptions"><a class="ref-name" href="#cli-ArgOptions">cli.ArgOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/lib.blood#L50" target="_blank" rel="noopener" title="cli.ArgOptions on GitHub">std/cli/lib.blood ↗</a></div>

```blood sig
pub struct cli.ArgOptions { default_missing: str, delimiter: str, negate: std.Vec<str>, expand: std.Vec<str>, allow_hyphen_values: bool, allow_non_letter_hyphens: bool, trailing_var_arg: bool, prescan: bool, early_exit: bool, require: std.Vec<str>, conflicts: std.Vec<str>, env: str, raw_bytes: bool, raw_pair_value: bool }
```

Runtime form of the v2 `@cli.Command(...)` keys that are not spellings: the matcher reads
them from `cli.Arg.opts`. Every field is empty/false unless the attribute said otherwise.

- `default_missing: str`: Optional-value switch text (`--verify` reads this, `--verify=x` reads `"x"`).
- `delimiter: str`: Split every value token on this text before reading it.
- `negate: std.Vec<str>`: Exact negation tokens (`-N`, `--no-line-number`), without the leading dashes removed.
- `expand: std.Vec<str>`: Tokens this flag expands to where it is hit.
- `allow_hyphen_values: bool`: A positional accepts hyphen-leading tokens no option claims.
- `allow_non_letter_hyphens: bool`: A positional accepts ASCII hyphen-leading tokens whose second byte is not an ASCII letter or `-` (such as `-1`, `-.a`, `-$x`), while still rejecting unknown `-z` / `--foo` flags.
- `trailing_var_arg: bool`: A repeated positional stops option scanning at its first operand without marking later operands `after_double_dash` (only a literal `--` does).
- `prescan: bool`: `cli.prescan` records this argument.
- `early_exit: bool`: Presence skips the missing-argument checks.
- `require: std.Vec<str>`: Sibling fields this argument requires when hit.
- `conflicts: std.Vec<str>`: Sibling fields this argument cannot be combined with.
- `env: str`: Environment fallback variable (sampled into `cli.Matches.env_vals`).
- `raw_bytes: bool`: Preserves raw OS-byte tokens in [`cli.matches_bytes`](std-cli.html#cli-matches_bytes) on POSIX without UTF-8 validation (set automatically for [`std.path.OsPath`](std-path.html#std-path-OsPath) and [`cli.RawOperand`](std-cli.html#cli-RawOperand) fields).
- `raw_pair_value: bool`: Preserves raw OS bytes on the second token of a 2-arity `(str, std.path.OsPath)` option on POSIX while still validating the first token (`str`) as strict UTF-8.

<div class="ref-item" id="cli-Attrs"><a class="ref-name" href="#cli-Attrs">cli.Attrs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/lib.blood#L119" target="_blank" rel="noopener" title="cli.Attrs on GitHub">std/cli/lib.blood ↗</a></div>

```blood sig
pub struct cli.Attrs { role: ArgRole, help: str, opts: ArgOptions, section: str, hidden: bool, short_help: bool, complete: str, choices: std.Vec<str> }
```

Argument metadata passed to [`cli.arg`](std-cli.html#cli-arg): its [`cli.ArgRole`](std-cli.html#cli-ArgRole), its help line, and the matcher
keys [`cli.ArgOptions`](std-cli.html#cli-ArgOptions) carries.

- `section: str`: Section heading the argument is listed under (`""` = `Arguments` / `Options`).
- `hidden: bool`: Omitted from `-h`, `--help`, offered shell completions, and typo suggestions (still recognized when typed); shown by `--help-all` and `man`.
- `short_help: bool`: Whether `-h` lists the argument at all (`false` defers its row to `--help`).
- `complete: str`: What a shell should offer as the value (`""` uses the type's `choices()`).
- `choices: std.Vec<str>`: The spellings the value type accepts, which help lists and completions offer.

<div class="ref-item" id="cli-Cmd"><a class="ref-name" href="#cli-Cmd">cli.Cmd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/spec.blood#L6" target="_blank" rel="noopener" title="cli.Cmd on GitHub">std/cli/spec.blood ↗</a></div>

```blood sig
pub struct cli.Cmd { name: str, hidden: bool, .. }
```

One command: its name, its line in its parent's help, its parent (itself for the root), and
whether it is `parent`'s unnamed default action (`root: true` on an enum variant).

- `hidden: bool`: Omitted from `-h`, `--help`, offered shell completions, and typo suggestions (still recognized when typed); shown by `--help-all` and `man` (`@cli.Command(hidden: true)`).

<div class="ref-item" id="cli-CmdId"><a class="ref-name" href="#cli-CmdId">cli.CmdId</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/lib.blood#L39" target="_blank" rel="noopener" title="cli.CmdId on GitHub">std/cli/lib.blood ↗</a></div>

```blood sig
pub struct cli.CmdId
```

An opaque id for a command in a [`cli.Spec`](std-cli.html#cli-Spec) (the root is [`cli.ROOT_CMD`](std-cli.html#cli-ROOT_CMD)).

<div class="ref-item" id="cli-EnvVal"><a class="ref-name" href="#cli-EnvVal">cli.EnvVal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/spec.blood#L105" target="_blank" rel="noopener" title="cli.EnvVal on GitHub">std/cli/spec.blood ↗</a></div>

```blood sig
pub struct cli.EnvVal { name: str, value: str }
```

One environment fallback sampled at a process entry point: the variable it came from and
its value. `decode` reads these instead of the environment, so it stays pure.

<div class="ref-item" id="cli-Header"><a class="ref-name" href="#cli-Header">cli.Header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/lib.blood#L30" target="_blank" rel="noopener" title="cli.Header on GitHub">std/cli/lib.blood ↗</a></div>

```blood sig
pub struct cli.Header { name: str, about: str, version: str, after_help: str }
```

A command's root header: its program name, about line, version text and after-help text.
`@derive(cli.Command)` populates it from type-level `@cli.Command(name: ..., about: ..., version: ..., after_help: ...)` (see [`cli.Command`](std-cli.html#cli-Command) for fallback and root help-tier rules).

<div class="ref-item" id="cli-Hit"><a class="ref-name" href="#cli-Hit">cli.Hit</a><a class="ref-of" href="#of-cli-Hit">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/spec.blood#L70" target="_blank" rel="noopener" title="cli.Hit on GitHub">std/cli/spec.blood ↗</a></div>

```blood sig
pub struct cli.Hit { arg: ArgId, text: std.Option<str>, after_double_dash: bool, arg_no: u64, .. }
```

One occurrence given on the command line: the argument's id ([`cli.Spec.field`](std-cli.html#cli-Spec-field) names its
field), its first value text (`None` for a bare flag), the exact spelling the user typed,
whether a positional appeared after `--`, any additional tokens consumed by a multi-arity
option (`arity > 1`), and whether it resets the field to its declared initializer (`--no-<option>`).

<div class="ref-members" id="of-cli-Hit">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="cli-Hit-os_path" data-of="cli.Hit"><a class="ref-name" href="#cli-Hit-os_path">cli.Hit.os_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/spec.blood#L84" target="_blank" rel="noopener" title="cli.Hit.os_path on GitHub">std/cli/spec.blood ↗</a></div>

```blood sig
pub fn cli.Hit.os_path(h: Hit) -> std.path.OsPath
```

The first value as a lossless [`std.path.OsPath`](std-path.html#std-path-OsPath): raw OS bytes from [`cli.matches_bytes`](std-cli.html#cli-matches_bytes)
when present, else the UTF-8 text, or an empty path for a bare flag.

</div>

<div class="ref-item" id="cli-Matches"><a class="ref-name" href="#cli-Matches">cli.Matches</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/spec.blood#L113" target="_blank" rel="noopener" title="cli.Matches on GitHub">std/cli/spec.blood ↗</a></div>

```blood sig
pub struct cli.Matches { spec: Spec, hits: std.Vec<Hit>, env_vals: std.Vec<EnvVal>, .. }
```

What `matches` found: every occurrence given, the commands entered (the root first), the
per-argument hit index, and the environment fallbacks the entry point sampled. Matching
transfers the spec here; pass `spec.clone()` to reuse it or to match against a `const`.

<div class="ref-item" id="cli-RawOperand"><a class="ref-name" href="#cli-RawOperand">cli.RawOperand</a><a class="ref-of" href="#of-cli-RawOperand">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/lib.blood#L151" target="_blank" rel="noopener" title="cli.RawOperand on GitHub">std/cli/lib.blood ↗</a></div>

```blood sig
pub struct cli.RawOperand { path: std.path.OsPath, after_double_dash: bool }
```

One positional argument carrying lossless OS bytes ([`std.path.OsPath`](std-path.html#std-path-OsPath)) and whether it
appeared after a literal `--`, so a file tool keeps non-UTF-8 paths and tells `-` (stdin)
from `-- -` (a literal file named `-`).

- `path: std.path.OsPath`: The operand's raw bytes.
- `after_double_dash: bool`: Whether the operand appeared after a literal `--` (not merely after `trailing_var_arg` stopped option scanning).

<div class="ref-members" id="of-cli-RawOperand">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="cli-RawOperand-is_stdin" data-of="cli.RawOperand"><a class="ref-name" href="#cli-RawOperand-is_stdin">cli.RawOperand.is_stdin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/lib.blood#L160" target="_blank" rel="noopener" title="cli.RawOperand.is_stdin on GitHub">std/cli/lib.blood ↗</a></div>

```blood sig
pub fn cli.RawOperand.is_stdin(op: cli.RawOperand) -> bool
```

Whether `op` is a bare `-` before a literal `--` (the POSIX stdin/stdout convention).

</div>

<div class="ref-item" id="cli-Spec"><a class="ref-name" href="#cli-Spec">cli.Spec</a><a class="ref-of" href="#of-cli-Spec">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/spec.blood#L53" target="_blank" rel="noopener" title="cli.Spec on GitHub">std/cli/spec.blood ↗</a></div>

```blood sig
pub struct cli.Spec { cmds: std.Vec<Cmd>, args: std.Vec<Arg>, version: str, usage_lines: std.Vec<str>, wrap: u64, error_style: ErrorStyle, .. }
```

Every command and argument of a program, the root first. Help, usage, errors and parsing
all read this one value.

- `usage_lines: std.Vec<str>`: Usage lines printed verbatim under `Usage:`; empty renders the computed line.
- `wrap: u64`: The column help wraps at, in terminal cells (`0` leaves every line unwrapped).
- `error_style: ErrorStyle`: How [`cli.render_error`](std-cli.html#cli-render_error) words a refused command line.

<div class="ref-members" id="of-cli-Spec">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="cli-Spec-command_name" data-of="cli.Spec"><a class="ref-name" href="#cli-Spec-command_name">cli.Spec.command_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/spec.blood#L469" target="_blank" rel="noopener" title="cli.Spec.command_name on GitHub">std/cli/spec.blood ↗</a></div>

```blood sig
pub fn cli.Spec.command_name(s: cli.Spec, cmd: cli.CmdId) -> view str
```

The name of command `cmd`, or `""` for a default subcommand (made by [`cli.default_sub`](std-cli.html#cli-default_sub)).
`cmd` must come from this spec; an id this spec did not make is a caller bug and may trap
indexing `s.cmds`.

<div class="ref-item" id="cli-Spec-field" data-of="cli.Spec"><a class="ref-name" href="#cli-Spec-field">cli.Spec.field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/spec.blood#L462" target="_blank" rel="noopener" title="cli.Spec.field on GitHub">std/cli/spec.blood ↗</a></div>

```blood sig
pub fn cli.Spec.field(s: cli.Spec, arg: cli.ArgId) -> view str
```

The field name `arg` refers to. `arg` must come from this spec; an id this spec did not
make is a caller bug and may trap indexing `s.args`.

<div class="ref-item" id="cli-Spec-find_arg" data-of="cli.Spec"><a class="ref-name" href="#cli-Spec-find_arg">cli.Spec.find_arg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/spec.blood#L450" target="_blank" rel="noopener" title="cli.Spec.find_arg on GitHub">std/cli/spec.blood ↗</a></div>

```blood sig
pub fn cli.Spec.find_arg(s: cli.Spec, cmd: cli.CmdId, field: str) -> Option<cli.ArgId>
```

The id of `field` on `cmd`, or `.None` when `cmd` declares no such argument.

<div class="ref-item" id="cli-Spec-find_child" data-of="cli.Spec"><a class="ref-name" href="#cli-Spec-find_child">cli.Spec.find_child</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/spec.blood#L442" target="_blank" rel="noopener" title="cli.Spec.find_child on GitHub">std/cli/spec.blood ↗</a></div>

```blood sig
pub fn cli.Spec.find_child(s: cli.Spec, cmd: cli.CmdId, name: str) -> Option<cli.CmdId>
```

The child of `cmd` named `name` (or answering to it as an alias), or `.None` when it has none.

<div class="ref-item" id="cli-Spec-find_option" data-of="cli.Spec"><a class="ref-name" href="#cli-Spec-find_option">cli.Spec.find_option</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/scan.blood#L72" target="_blank" rel="noopener" title="cli.Spec.find_option on GitHub">std/cli/scan.blood ↗</a></div>

```blood sig
pub fn cli.Spec.find_option(s: cli.Spec, cmd: cli.CmdId, spelling: str) -> Option<cli.ArgId>
```

The id of the argument of `cmd` whose complete token spelling is `spelling`: `--<long>`,
`-<short>`, or an exact-token alias such as `+i` or `-safe`; `.None` for anything else
(empty, bare names, sentinels `-`, `+`, `--`). Only `cmd`'s own declarations count:
inherited or default-action options are not searched, and undeclared built-ins (`--help`,
`-h`, `--help-all`, `--version`, `-V`, `--completions`) have no id. It matches the spelling
as written, without synthesizing `--no-<flag>`/`negate:` spellings or splitting `--name=value`
or a short cluster `-abc`; a declared long `no-config` or exact-token alias `-abc` matches
normally.

</div>

<div class="ref-item" id="cli-Toggle"><a class="ref-name" href="#cli-Toggle">cli.Toggle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/lib.blood#L580" target="_blank" rel="noopener" title="cli.Toggle on GitHub">std/cli/lib.blood ↗</a></div>

```blood sig
pub struct cli.Toggle { on: bool }
```

A boolean flag that also accepts `--flag=true` and `--flag=false`, last occurrence winning.

<div class="ref-item" id="cli-Usage"><a class="ref-name" href="#cli-Usage">cli.Usage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/lib.blood#L219" target="_blank" rel="noopener" title="cli.Usage on GitHub">std/cli/lib.blood ↗</a></div>

```blood sig
pub struct cli.Usage { message: str, usage: str, code: u8, kind: UsageKind }
```

Why parsing stopped. `message` is what the outcome prints: the help page, the version line,
the completion script, or the [`cli.render_error`](std-cli.html#cli-render_error) block of a refused line (rendered once,
when the line was refused). `usage` is the usage line of the command it happened in, and
`kind` carries the structured outcome, so a caller branches on facts instead of prose.

<div class="ref-item" id="cli-Utf8Error"><a class="ref-name" href="#cli-Utf8Error">cli.Utf8Error</a><a class="ref-of" href="#of-cli-Utf8Error">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/lib.blood#L595" target="_blank" rel="noopener" title="cli.Utf8Error on GitHub">std/cli/lib.blood ↗</a></div>

```blood sig
pub struct cli.Utf8Error { index: u64, at: u64, byte: u8 }
```

A raw command-line argument in `argv[1..]` whose bytes are not valid UTF-8:
`index` is 1-based (`1` for `argv[1]`), `at` is the byte offset within that argument of the
first invalid byte (a continuation byte when a sequence breaks after its lead, or the
argument's length when it ends mid-sequence, where `byte` is 0), and `byte` is the byte at `at`.

<div class="ref-members" id="of-cli-Utf8Error">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="cli-Utf8Error-message" data-of="cli.Utf8Error"><a class="ref-name" href="#cli-Utf8Error-message">cli.Utf8Error.message</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/lib.blood#L603" target="_blank" rel="noopener" title="cli.Utf8Error.message on GitHub">std/cli/lib.blood ↗</a></div>

```blood sig
pub fn cli.Utf8Error.message(e: cli.Utf8Error) -> str
```

Formats `e` without ever echoing a lossy `U+FFFD` spelling:
`"argument <index> is not valid UTF-8 (byte <at>: 0x<hh>)"`.

</div>

<div class="ref-item" id="cli-ValueError"><a class="ref-name" href="#cli-ValueError">cli.ValueError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/lib.blood#L167" target="_blank" rel="noopener" title="cli.ValueError on GitHub">std/cli/lib.blood ↗</a></div>

```blood sig
pub struct cli.ValueError { text: str, expected: str, detail: str }
```

Why a value's text doesn't read: the text, what was expected instead, and, when they differ,
the domain diagnostic to print verbatim (`"unknown encoding 'x'"`).

- `text: str`: The text that failed.
- `expected: str`: What the argument wanted (`"a number"`).
- `detail: str`: A domain diagnostic, printed instead of `expected` when non-empty.


## Enums

<div class="ref-item" id="cli-ArgRole"><a class="ref-name" href="#cli-ArgRole">cli.ArgRole</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/lib.blood#L89" target="_blank" rel="noopener" title="cli.ArgRole on GitHub">std/cli/lib.blood ↗</a></div>

```blood sig
pub enum cli.ArgRole { Option { short: str, long: str, aliases: std.Vec<str>, last_wins: bool, arity: u8, value_name: str, default: std.Option<str> }, Flag { short: str, long: str, aliases: std.Vec<str>, negatable: bool, default: std.Option<str> }, Count { short: str, long: str, aliases: std.Vec<str> }, Positional { value_name: str, default: std.Option<str> } }
```

What role an argument plays on a command. Illegal combinations (such as a positional with
`short`/`long`/`count`/`negatable`/`arity`, a count flag with `last_wins`/`negatable`/
`default`/`value_name`, or a flag with `arity`/`value_name`) cannot be constructed.

<div class="ref-item" id="cli-ErrorStyle"><a class="ref-name" href="#cli-ErrorStyle">cli.ErrorStyle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/error.blood#L107" target="_blank" rel="noopener" title="cli.ErrorStyle on GitHub">std/cli/error.blood ↗</a></div>

```blood sig
pub enum cli.ErrorStyle { Clap, Compact { prefix: str }, Json }
```

How a usage error is written: clap's block, ripgrep's one line, or one JSON object for a
`--json` CLI. All three read the same [`cli.ParseError`](std-cli.html#cli-ParseError), so a program that answers both
people and machines cannot word the same miss two ways.

- `Clap`: clap 4's block: `error: ..`, an indented `  tip: ..`, `Usage: ..`, then the `--help` hint, ending with one newline.
- `Compact { prefix: str }`: One line for a POSIX filter: `<prefix>: unrecognized flag '--foo'`. An empty `prefix` writes the message alone, for a caller already inside its own prefix.
- `Json`: One JSON object on one line, every string escaped by `std.json`.

<div class="ref-item" id="cli-HelpLevel"><a class="ref-name" href="#cli-HelpLevel">cli.HelpLevel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/help.blood#L13" target="_blank" rel="noopener" title="cli.HelpLevel on GitHub">std/cli/help.blood ↗</a></div>

```blood sig
pub enum cli.HelpLevel { Short, Long, All }
```

Which tier of help to render: `-h` shows one line per argument, `--help` shows the full text,
and `--help-all` adds the arguments and subcommands marked hidden.

- `Short`: `-h`: the first paragraph, one line per row, nothing long-only or hidden.
- `Long`: `--help`: the full about text and every argument's full help.
- `All`: `--help-all`: `Long` plus `hidden` arguments and subcommands.

<div class="ref-item" id="cli-Kind"><a class="ref-name" href="#cli-Kind">cli.Kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/lib.blood#L139" target="_blank" rel="noopener" title="cli.Kind on GitHub">std/cli/lib.blood ↗</a></div>

```blood sig
pub enum cli.Kind { Flag, Toggle, One, Maybe, Many }
```

How many times an argument takes a value: never (a flag or `--flag=true|false` toggle),
exactly once, at most once, or any number of times.

<div class="ref-item" id="cli-ParseError"><a class="ref-name" href="#cli-ParseError">cli.ParseError</a><a class="ref-of" href="#of-cli-ParseError">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/error.blood#L21" target="_blank" rel="noopener" title="cli.ParseError on GitHub">std/cli/error.blood ↗</a></div>

```blood sig
pub enum cli.ParseError { UnknownFlag { cmd: CmdId, flag: str, suggestion: std.Option<str>, pass_through_tip: bool }, UnknownSubcommand { cmd: CmdId, name: str, suggestion: std.Option<str> }, UnexpectedArgument { cmd: CmdId, token: str }, UnexpectedValue { cmd: CmdId, arg: std.Option<ArgId>, flag: str, value: str }, MissingValue { cmd: CmdId, arg: std.Option<ArgId>, flag: str, need: u8, got: u8 }, InvalidValue { cmd: CmdId, arg: ArgId, flag: str, raw: str, expected: str, detail: str }, Duplicate { cmd: CmdId, arg: ArgId, flag: str }, MissingRequired { cmd: CmdId, args: std.Vec<ArgId> }, MissingSubcommand { cmd: CmdId }, Conflict { cmd: CmdId, first: ArgId, first_flag: str, second: ArgId, second_flag: str }, MissingDependency { cmd: CmdId, arg: ArgId, flag: str, required: ArgId }, Custom { cmd: CmdId, message: str } }
```

Why a command line was refused, as data.

Every variant names the command it happened in ([`cli.CmdId`](std-cli.html#cli-CmdId)) and keeps `flag` as the user
spelled it, so `-d` and `--depth` stay apart and a renderer needs no argv. `arg` is the
field the error is about when there is one ([`cli.ArgId`](std-cli.html#cli-ArgId)); `.None` covers `--help=true`
and `--version=false`, which name no field. `suggestion` is the closest option or
subcommand name.

- `UnknownFlag { cmd: CmdId, flag: str, suggestion: std.Option<str>, pass_through_tip: bool }`: A token that starts with `-` and names no option of the command.
- `UnknownSubcommand { cmd: CmdId, name: str, suggestion: std.Option<str> }`: A word in a subcommand's place that names no subcommand.
- `UnexpectedArgument { cmd: CmdId, token: str }`: A positional operand the command has no room for.
- `UnexpectedValue { cmd: CmdId, arg: std.Option<ArgId>, flag: str, value: str }`: `--flag=value` on a flag that takes no value.
- `MissingValue { cmd: CmdId, arg: std.Option<ArgId>, flag: str, need: u8, got: u8 }`: An option left at the end of the line with too few values. `arg` is `.None` for a built-in spelling the arena does not declare (`--completions`), where `flag` is the name.
- `InvalidValue { cmd: CmdId, arg: ArgId, flag: str, raw: str, expected: str, detail: str }`: A value the argument's type refused; `detail` is the domain diagnostic when it has one (`"unknown encoding 'x'"`), and `expected` is what the type wanted otherwise.
- `Duplicate { cmd: CmdId, arg: ArgId, flag: str }`: A single-value option given twice without `last_wins`.
- `MissingRequired { cmd: CmdId, args: std.Vec<ArgId> }`: Required arguments that were never given.
- `MissingSubcommand { cmd: CmdId }`: A command with subcommands that was given none.
- `Conflict { cmd: CmdId, first: ArgId, first_flag: str, second: ArgId, second_flag: str }`: Two arguments a `conflicts:` relation keeps apart, both as the user spelled them.
- `MissingDependency { cmd: CmdId, arg: ArgId, flag: str, required: ArgId }`: An argument hit without a sibling its `require:` relation demands.
- `Custom { cmd: CmdId, message: str }`: A refusal a `decode` (or the program) worded itself.

<div class="ref-members" id="of-cli-ParseError">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="cli-ParseError-cmd" data-of="cli.ParseError"><a class="ref-name" href="#cli-ParseError-cmd">cli.ParseError.cmd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/error.blood#L121" target="_blank" rel="noopener" title="cli.ParseError.cmd on GitHub">std/cli/error.blood ↗</a></div>

```blood sig
pub fn cli.ParseError.cmd(err: cli.ParseError) -> cli.CmdId
```

The command `err` happened in.

</div>

<div class="ref-item" id="cli-Shell"><a class="ref-name" href="#cli-Shell">cli.Shell</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/complete.blood#L13" target="_blank" rel="noopener" title="cli.Shell on GitHub">std/cli/complete.blood ↗</a></div>

```blood sig
pub enum cli.Shell { Bash, Zsh, Fish }
```

A shell whose completion script [`cli.complete`](std-cli.html#cli-complete) can emit.

- `Bash`: A bash function registered with `complete -F`.
- `Zsh`: A zsh `_arguments` file with `#compdef`.
- `Fish`: A fish list of `complete` entries.

<div class="ref-item" id="cli-UsageKind"><a class="ref-name" href="#cli-UsageKind">cli.UsageKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/lib.blood#L204" target="_blank" rel="noopener" title="cli.UsageKind on GitHub">std/cli/lib.blood ↗</a></div>

```blood sig
pub enum cli.UsageKind { Help { level: HelpLevel }, Version, Completion { shell: Shell }, Error { err: ParseError } }
```

Why parsing stopped, as data: the help tier `-h`/`--help`/`--help-all` asked for (`code` 0),
`--version` (`code` 0), the shell `--completions` asked for (`code` 0), or the [`cli.ParseError`](std-cli.html#cli-ParseError)
that refused the line (`code` 2). The payload says what happened, so a caller never re-words a
message and every renderer reads the same facts.

- `Help { level: HelpLevel }`: `-h` (`Short`), `--help` (`Long`) or `--help-all` (`All`); `message` is the page.
- `Version`: `-V` or `--version`; `message` is the version line.
- `Completion { shell: Shell }`: `--completions <SHELL>`; `message` is the script and `spec` is the tree it completes.
- `Error { err: ParseError }`: A refused command line, rendered from `err` against `spec` in `spec.error_style`.


## Functions

<div class="ref-item" id="cli-arg"><a class="ref-name" href="#cli-arg">cli.arg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/spec.blood#L236" target="_blank" rel="noopener" title="cli.arg on GitHub">std/cli/spec.blood ↗</a></div>

```blood sig
pub fn cli.arg(mut s: cli.Spec, cmd: cli.CmdId, move field: str, kind: cli.Kind, move a: cli.Attrs) -> cli.ArgId
```

Adds the argument for `field` to command `cmd`, normalizing `a.role` (`Positional`, `Option`,
`Flag`, or `Count`) into `s.args`, and returns its id. Traps `requires_violation` when the
spec already holds `std.u32.MAX` arguments.

<div class="ref-item" id="cli-chosen"><a class="ref-name" href="#cli-chosen">cli.chosen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/matches.blood#L154" target="_blank" rel="noopener" title="cli.chosen on GitHub">std/cli/matches.blood ↗</a></div>

```blood sig
pub fn cli.chosen(m: cli.Matches, cmd: cli.CmdId) -> cli.CmdId
```

The subcommand entered under `cmd` (`cmd` itself when none was).

<div class="ref-item" id="cli-complete"><a class="ref-name" href="#cli-complete">cli.complete</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/complete.blood#L486" target="_blank" rel="noopener" title="cli.complete on GitHub">std/cli/complete.blood ↗</a></div>

```blood sig
pub fn cli.complete(s: cli.Spec, shell: cli.Shell) -> str
```

The completion script for `s` in `shell`: every option's value completes from the argument's
own `complete:` text or its value type's `choices()`, and anything unhinted falls back to the
shell's file completion.

<div class="ref-item" id="cli-conflicts_of"><a class="ref-name" href="#cli-conflicts_of">cli.conflicts_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/matches.blood#L167" target="_blank" rel="noopener" title="cli.conflicts_of on GitHub">std/cli/matches.blood ↗</a></div>

```blood sig
pub fn cli.conflicts_of(m: cli.Matches, cmd: cli.CmdId, move fields: Vec<str>) -> cli.Usage
```

The refusal of an option-group field given more than one arm: the first two arms set are the
conflict, named as the user spelled them. The field names are the group's own keys, so no
caller has to remember which arm came first.

<div class="ref-item" id="cli-count_hits"><a class="ref-name" href="#cli-count_hits">cli.count_hits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/matches.blood#L108" target="_blank" rel="noopener" title="cli.count_hits on GitHub">std/cli/matches.blood ↗</a></div>

```blood sig
pub fn cli.count_hits(m: cli.Matches, cmd: cli.CmdId, field: str) -> u64
```

Number of times `field` of `cmd` appeared on the command line (`0` when absent or undeclared).
For a `Count` flag, a `negate` spelling clears the running count.

<div class="ref-item" id="cli-decode_words"><a class="ref-name" href="#cli-decode_words">cli.decode_words</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/lib.blood#L616" target="_blank" rel="noopener" title="cli.decode_words on GitHub">std/cli/lib.blood ↗</a></div>

```blood sig
pub fn cli.decode_words(raw: [std.bytes.Bytes]) -> Vec<str> fails { cli.Utf8Error }
```

Decodes every raw argument in `raw` (`argv[1..]`) to one `str` before option parsing or
filesystem access, failing [`cli.Utf8Error`](std-cli.html#cli-Utf8Error) on the first ill-formed token.

<div class="ref-item" id="cli-default_sub"><a class="ref-name" href="#cli-default_sub">cli.default_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/spec.blood#L417" target="_blank" rel="noopener" title="cli.default_sub on GitHub">std/cli/spec.blood ↗</a></div>

```blood sig
pub fn cli.default_sub(mut s: cli.Spec, parent: cli.CmdId, move help: str) -> cli.CmdId
```

Adds `parent`'s default action (`help` becomes `parent`'s about text when `parent` has none),
or returns the one `parent` already has. Traps `requires_violation` when it must add one and
the spec already holds `std.u32.MAX` commands.

<div class="ref-item" id="cli-describe"><a class="ref-name" href="#cli-describe">cli.describe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/spec.blood#L219" target="_blank" rel="noopener" title="cli.describe on GitHub">std/cli/spec.blood ↗</a></div>

```blood sig
pub fn cli.describe<T: cli.Command>(name: str) -> cli.Spec
```

Every command and argument of `T` under a root named `name` (`cli.Command.header<T>().name` when
`name` is empty), carrying `cli.Command.header<T>().about` as the root command's about text and
applying non-empty `version` and `after_help`.

<div class="ref-item" id="cli-help"><a class="ref-name" href="#cli-help">cli.help</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/help.blood#L514" target="_blank" rel="noopener" title="cli.help on GitHub">std/cli/help.blood ↗</a></div>

```blood sig
pub fn cli.help(s: cli.Spec, cmd: cli.CmdId, level: cli.HelpLevel) -> str
```

The help page for `cmd` at `level`: the about text, the `Usage:` block, the named sections,
the ancestor options under `Global Options:`, the after-help text, and the tip naming the tier
that holds what this one leaves out.

<div class="ref-item" id="cli-hide"><a class="ref-name" href="#cli-hide">cli.hide</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/spec.blood#L286" target="_blank" rel="noopener" title="cli.hide on GitHub">std/cli/spec.blood ↗</a></div>

```blood sig
pub fn cli.hide(mut s: cli.Spec, cmd: cli.CmdId)
```

Marks `cmd` hidden: `-h`, `--help`, offered completions, and typo suggestions omit it (still
recognized when typed); `--help-all` and `man` list it
(a `@cli.Command(hidden: true)` variant, or a hand-built spec's own).

<div class="ref-item" id="cli-hit_arg_nos"><a class="ref-name" href="#cli-hit_arg_nos">cli.hit_arg_nos</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/matches.blood#L84" target="_blank" rel="noopener" title="cli.hit_arg_nos on GitHub">std/cli/matches.blood ↗</a></div>

```blood sig
pub fn cli.hit_arg_nos(m: cli.Matches, cmd: cli.CmdId, field: str) -> Vec<u64>
```

1-based `argv[1..]` indices for each value contributed by active occurrences of `field` on
`cmd` (repeating the occurrence's index for multi-arity or delimiter-split hits, and `0` for
`expand`-injected tokens), clearing on `--no-<option>` resets. `env` and declared default
fallbacks have no entry, so an unset or reset field returns `[]`.

<div class="ref-item" id="cli-invalid"><a class="ref-name" href="#cli-invalid">cli.invalid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/matches.blood#L196" target="_blank" rel="noopener" title="cli.invalid on GitHub">std/cli/matches.blood ↗</a></div>

```blood sig
pub fn cli.invalid(m: cli.Matches, cmd: cli.CmdId, field: str, text: str, expected: str, detail: str) -> cli.Usage
```

`invalid value 'TEXT' for '--name <NAME>': expected E`, for `field` of `cmd`; the undeclared
refusal when `cmd` declares no argument for `field`.

<div class="ref-item" id="cli-last_of"><a class="ref-name" href="#cli-last_of">cli.last_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/matches.blood#L117" target="_blank" rel="noopener" title="cli.last_of on GitHub">std/cli/matches.blood ↗</a></div>

```blood sig
pub fn cli.last_of(m: cli.Matches, cmd: cli.CmdId, fields: Vec<str>) -> Option<str>
```

The field name in `fields` hit last on `cmd`, or `None` when none appeared.

<div class="ref-item" id="cli-match_env_bytes"><a class="ref-name" href="#cli-match_env_bytes">cli.match_env_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/parse.blood#L75" target="_blank" rel="noopener" title="cli.match_env_bytes on GitHub">std/cli/parse.blood ↗</a></div>

```blood sig
pub fn cli.match_env_bytes(move spec: cli.Spec) -> cli.Matches needs { std.sys.Env } fails { cli.Usage }
```

Matches the process's own raw OS-byte command line (`std.os.args_bytes()`) and environment
fallbacks against `spec`, sampling `env` before checking relations and required arguments.
Needs only `std.sys.Env` (zero `.Ffi`).

<div class="ref-item" id="cli-matches"><a class="ref-name" href="#cli-matches">cli.matches</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/parse.blood#L426" target="_blank" rel="noopener" title="cli.matches on GitHub">std/cli/parse.blood ↗</a></div>

```blood sig
pub fn cli.matches(move s: cli.Spec, args: Vec<str>) -> cli.Matches fails { cli.Usage }
```

Reads the UTF-8 words in `args`, transferring `s` into the resulting [`cli.Matches`](std-cli.html#cli-Matches).

<div class="ref-item" id="cli-matches_bytes"><a class="ref-name" href="#cli-matches_bytes">cli.matches_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/parse.blood#L719" target="_blank" rel="noopener" title="cli.matches_bytes on GitHub">std/cli/parse.blood ↗</a></div>

```blood sig
pub fn cli.matches_bytes(move s: cli.Spec, args: [std.bytes.Bytes]) -> cli.Matches fails { cli.Usage }
```

Reads raw OS-byte `args` (`argv[1..]`) against `s`: preserves raw bytes in `OsPath` and
`RawOperand` arguments on POSIX while failing closed (`code` 2) on ill-formed UTF-8 in every
other token (and on all tokens when `std.os.target_os() == 2u8`).

<div class="ref-item" id="cli-matches_bytes_target"><a class="ref-name" href="#cli-matches_bytes_target">cli.matches_bytes_target</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/parse.blood#L712" target="_blank" rel="noopener" title="cli.matches_bytes_target on GitHub">std/cli/parse.blood ↗</a></div>

```blood sig
pub fn cli.matches_bytes_target(move spec: cli.Spec, args: [std.bytes.Bytes], os: u8) -> cli.Matches fails { cli.Usage }
```

Target-OS-parameterized byte-token matcher (`os == 2u8` disables raw OS-byte relaxation on
Windows while POSIX preserves raw bytes on `raw_bytes` / `raw_pair_value` arguments). Every
non-raw token in `args` (`argv[1..]`) is validated as strict UTF-8 left-to-right — including
tokens following `--help`, `-h`, `--version`, `-V`, or overridden `last_wins` options — while
valid-UTF-8 `--help` / `--version` lines still short-circuit with `code` 0.

<div class="ref-item" id="cli-next_value_words_bytes"><a class="ref-name" href="#cli-next_value_words_bytes">cli.next_value_words_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/scan.blood#L950" target="_blank" rel="noopener" title="cli.next_value_words_bytes on GitHub">std/cli/scan.blood ↗</a></div>

```blood sig
pub fn cli.next_value_words_bytes(s: cli.Spec, token: [u8]) -> u64
```

Steps over value tokens in raw OS argv bytes without decoding inline non-UTF-8 values
(`--file=<RAW>` or `-f<RAW>`), for pre-scans and callers of [`cli.prescan`](std-cli.html#cli-prescan). Reads `token`
through `argv_token`, the classifier the matcher uses.

<div class="ref-item" id="cli-parse"><a class="ref-name" href="#cli-parse">cli.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/parse.blood#L20" target="_blank" rel="noopener" title="cli.parse on GitHub">std/cli/parse.blood ↗</a></div>

```blood sig
pub fn cli.parse<T: cli.Command>(args: Vec<str>) -> T fails { cli.Usage }
```

Parses `args` (without the program's name) as a `T`, using `cli.Command.header<T>()` for
the root name and version. Fails with `code` 0 for `-h` / `--help` and, when the header's
`version` is non-empty, `-V` / `--version` (`cli.UsageKind.Version`), or with the message
and usage on error.

<div class="ref-item" id="cli-parse_bytes"><a class="ref-name" href="#cli-parse_bytes">cli.parse_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/parse.blood#L45" target="_blank" rel="noopener" title="cli.parse_bytes on GitHub">std/cli/parse.blood ↗</a></div>

```blood sig
pub fn cli.parse_bytes<T: cli.Command>(args: [std.bytes.Bytes]) -> T fails { cli.Usage }
```

Parses raw OS-byte `args` (`argv[1..]`) as a `T`, using `cli.Command.header<T>()` for the
root name and version, short-circuiting `-h` / `--help` and header-driven `-V` / `--version`
(`code` 0, `cli.UsageKind.Version`) before required-argument checks. Preserves non-UTF-8
bytes in [`std.path.OsPath`](std-path.html#std-path-OsPath) / [`cli.RawOperand`](std-cli.html#cli-RawOperand) fields on POSIX and rejects ill-formed UTF-8
everywhere else (`code` 2).

<div class="ref-item" id="cli-parse_self"><a class="ref-name" href="#cli-parse_self">cli.parse_self</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/parse.blood#L95" target="_blank" rel="noopener" title="cli.parse_self on GitHub">std/cli/parse.blood ↗</a></div>

```blood sig
pub fn cli.parse_self<T: cli.Command>() -> T needs { std.sys.Env, std.sys.Process } fails { cli.Usage }
```

Parses the process's own command line as a `T`, naming the program after the basename of the
executable running it, or after `cli.Command.header<T>().name` when the platform cannot report its path.

<div class="ref-item" id="cli-parse_spec"><a class="ref-name" href="#cli-parse_spec">cli.parse_spec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/parse.blood#L35" target="_blank" rel="noopener" title="cli.parse_spec on GitHub">std/cli/parse.blood ↗</a></div>

```blood sig
pub fn cli.parse_spec<T: cli.Command>(move s: cli.Spec, args: [str]) -> T fails { cli.Usage }
```

Parses `args` against `s` and decodes `T` at the root command.

<div class="ref-item" id="cli-parse_versioned"><a class="ref-name" href="#cli-parse_versioned">cli.parse_versioned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/parse.blood#L28" target="_blank" rel="noopener" title="cli.parse_versioned on GitHub">std/cli/parse.blood ↗</a></div>

```blood sig
pub fn cli.parse_versioned<T: cli.Command>(name: str, version: str, args: Vec<str>) -> T fails { cli.Usage }
```

Parses `args` as a `T` whose root command is named `name` (`cli.Command.header<T>().name` when
`name` is empty), short-circuiting `-V` / `--version` to `Usage` (`code` 0) before
required-argument checks. A non-empty `version` overrides the header's version; an empty
`version` keeps it.

<div class="ref-item" id="cli-parse_versioned_bytes"><a class="ref-name" href="#cli-parse_versioned_bytes">cli.parse_versioned_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/parse.blood#L51" target="_blank" rel="noopener" title="cli.parse_versioned_bytes on GitHub">std/cli/parse.blood ↗</a></div>

```blood sig
pub fn cli.parse_versioned_bytes<T: cli.Command>(name: str, version: str, args: [std.bytes.Bytes]) -> T fails { cli.Usage }
```

Parses raw OS-byte `args` as a `T` with `name` and `-V` / `--version`: a non-empty `version`
overrides the header's version, and an empty one keeps it.

<div class="ref-item" id="cli-positional_after_dd"><a class="ref-name" href="#cli-positional_after_dd">cli.positional_after_dd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/matches.blood#L93" target="_blank" rel="noopener" title="cli.positional_after_dd on GitHub">std/cli/matches.blood ↗</a></div>

```blood sig
pub fn cli.positional_after_dd(m: cli.Matches, index: u64) -> bool
```

Whether the `index`-th positional hit in `m` (0-based across all positional hits in parse
order) appeared after `--`, or `false` when `index` is out of range.

<div class="ref-item" id="cli-prescan"><a class="ref-name" href="#cli-prescan">cli.prescan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/parse.blood#L389" target="_blank" rel="noopener" title="cli.prescan on GitHub">std/cli/parse.blood ↗</a></div>

```blood sig
pub fn cli.prescan(s: cli.Spec, args: [str]) -> Vec<cli.Hit>
```

Every `prescan: true` argument `args` names, in order, without failing. Tokens come from the
matcher's own `ArgvFeed` and are read by its own classifier (`argv_token`,
`lookup_long`, `short_read`, `take_of`, `cli_word`), so `expand` tokens are read
where the matcher reads them (a short cluster's after any value its later units owe), and a
token this cannot place is skipped where the matcher would refuse it. A value token of a
known option is stepped over, inline or not (`--config x`, `--pair=a b` and `-pa b` never
read a value as a flag, and a `default_missing` flag takes no word at all); a negate spelling
counts as that argument's off state; a flag in a short cluster records no value;
`--completions` spends its shell word; a hyphen operand (`-7`) fills its positional; a
`trailing_var_arg` positional stops the scan at its first operand; and scanning stops at
`--`, or where an `expand` cycle spends the expansion budget. Each hit sets `arg_no` to the
1-based index in `args` of its last consumed token (`0` when `expand`-injected), matching
[`cli.matches`](std-cli.html#cli-matches).

<div class="ref-item" id="cli-read_u64"><a class="ref-name" href="#cli-read_u64">cli.read_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/lib.blood#L325" target="_blank" rel="noopener" title="cli.read_u64 on GitHub">std/cli/lib.blood ↗</a></div>

```blood sig
pub fn cli.read_u64(text: str) -> u64 fails { cli.ValueError }
```

Parses an unsigned decimal integer (optional single leading `+`, matching `std.num.parse_u64`).

<div class="ref-item" id="cli-refuse"><a class="ref-name" href="#cli-refuse">cli.refuse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/lib.blood#L228" target="_blank" rel="noopener" title="cli.refuse on GitHub">std/cli/lib.blood ↗</a></div>

```blood sig
pub fn cli.refuse(move message: str) -> cli.Usage
```

A refusal a program words itself (`code` 2): `message` verbatim, carried as a
`cli.ParseError.Custom` so a structured reader sees the same text.

<div class="ref-item" id="cli-render_error"><a class="ref-name" href="#cli-render_error">cli.render_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/error.blood#L568" target="_blank" rel="noopener" title="cli.render_error on GitHub">std/cli/error.blood ↗</a></div>

```blood sig
pub fn cli.render_error(s: cli.Spec, err: cli.ParseError, style: cli.ErrorStyle) -> str
```

The complete diagnostic `err` prints to standard error, ending in one newline: clap's block
with the `Usage:` line and `--help` hint, or the single compact line, or the single JSON
line.

<div class="ref-item" id="cli-report"><a class="ref-name" href="#cli-report">cli.report</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/parse.blood#L183" target="_blank" rel="noopener" title="cli.report on GitHub">std/cli/parse.blood ↗</a></div>

```blood sig
pub fn cli.report(move u: cli.Usage) -> u8 needs { std.sys.Stdio }
```

Prints `u` (help, version, or completions when `code == 0` to standard output; non-zero errors
to standard error) and returns the exit code to end with: `catch { u => cli.report(u) }` in
`main`. Needs only `std.sys.Stdio`, so a CLI reports usage without `std.os.Libc` and the FFI
capability cliff.

When `code == 0`, writes via [`std.sys.Stdio.write_out_or_broken_pipe`](std-sys.html#std-sys-Stdio-write_out_or_broken_pipe): returns `0` on
success or `std.sys.IoKind.BrokenPipe`, and returns `1` without writing to standard error on
any other `std.sys.IoError`. Callers that want a program-prefixed diagnostic or another exit
code can handle `u.code == 0` with `write_out_or_broken_pipe` directly. Inherited `SIGPIPE`
disposition is unchanged; see [`std.sys.Stdio.write_out_or_broken_pipe`](std-sys.html#std-sys-Stdio-write_out_or_broken_pipe) for ignoring
`SIGPIPE` on POSIX so a closed reader yields `BrokenPipe` instead of ending the process.

<div class="ref-item" id="cli-root"><a class="ref-name" href="#cli-root">cli.root</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/spec.blood#L174" target="_blank" rel="noopener" title="cli.root on GitHub">std/cli/spec.blood ↗</a></div>

```blood sig
pub fn cli.root(move name: str, move help: str) -> cli.Spec
```

A spec with only the root command, `name`, whose help starts with `help` (empty for none).

<div class="ref-item" id="cli-run"><a class="ref-name" href="#cli-run">cli.run</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/parse.blood#L106" target="_blank" rel="noopener" title="cli.run on GitHub">std/cli/parse.blood ↗</a></div>

```blood sig
pub fn cli.run<T: cli.Command>(body: |T| -> u8 fails E) -> u8 needs { std.sys.Env, std.sys.Process, std.sys.Stdio } fails E
```

Runs a `T` as the whole program: parses the process's own command line, names usage after the
executable, and reports `--help`, `--version` or a usage error through `cli.report`. Otherwise
hands the parsed `T` to `body` and answers its exit code, so a successful parse is never
silently dropped on the floor. Marked `@inline` so `body` can use ambient services from the
caller's scope and propagate failures (`fails E`).

<div class="ref-item" id="cli-run_as"><a class="ref-name" href="#cli-run_as">cli.run_as</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/parse.blood#L121" target="_blank" rel="noopener" title="cli.run_as on GitHub">std/cli/parse.blood ↗</a></div>

```blood sig
pub fn cli.run_as<T: cli.Command>(name: str, version: str, body: |T| -> u8 fails E) -> u8 needs { std.sys.Env, std.sys.Stdio } fails E
```

Runs a `T` as the whole program without `std.sys.Process`: parses the process's own command
line and environment under `name` (`cli.Command.header<T>().name` when empty) and `version` (an
empty `version` keeps the header's version and a non-empty one overrides it, for `-V` /
`--version`), and reports `--help`, `--version` or a usage error through `cli.report`.
Otherwise hands the parsed `T` to `body` and answers its exit code.

<div class="ref-item" id="cli-show"><a class="ref-name" href="#cli-show">cli.show</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/parse.blood#L200" target="_blank" rel="noopener" title="cli.show on GitHub">std/cli/parse.blood ↗</a></div>

```blood sig
pub fn cli.show(move u: cli.Usage) -> str
```

The complete text `u` prints: the page, version line, completion script, or the
[`cli.render_error`](std-cli.html#cli-render_error) block `usage_error` rendered when the line was refused.

<div class="ref-item" id="cli-sub"><a class="ref-name" href="#cli-sub">cli.sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/spec.blood#L277" target="_blank" rel="noopener" title="cli.sub on GitHub">std/cli/spec.blood ↗</a></div>

```blood sig
pub fn cli.sub(mut s: cli.Spec, parent: cli.CmdId, move name: str, move help: str) -> cli.CmdId
```

Adds `parent`'s subcommand `name` with its about line `help` and returns its id. Traps
`requires_violation` when the spec already holds `std.u32.MAX` commands.

<div class="ref-item" id="cli-sub_aliased"><a class="ref-name" href="#cli-sub_aliased">cli.sub_aliased</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/spec.blood#L293" target="_blank" rel="noopener" title="cli.sub_aliased on GitHub">std/cli/spec.blood ↗</a></div>

```blood sig
pub fn cli.sub_aliased(mut s: cli.Spec, parent: cli.CmdId, move name: str, move aliases: Vec<str>, move help: str) -> cli.CmdId
```

Adds `parent`'s subcommand `name`, also entered by every name in `aliases`
(`get, info, show` for `name: "get"` and `aliases: ["info", "show"]`). Traps
`requires_violation` when the spec already holds `std.u32.MAX` commands.

<div class="ref-item" id="cli-testing-assert_bad_utf8_named"><a class="ref-name" href="#cli-testing-assert_bad_utf8_named">cli.testing.assert_bad_utf8_named</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/testing/contract.blood#L35" target="_blank" rel="noopener" title="cli.testing.assert_bad_utf8_named on GitHub">std/cli/testing/contract.blood ↗</a></div>

```blood sig
pub fn cli.testing.assert_bad_utf8_named(msg: str, arg: u64) needs { std.test.Asserts }
```

Asserts `msg` names non-UTF-8 argument `arg` and never echoes U+FFFD, for parsers that wrap
the canonical sentence in their own prefix or suffix.

<div class="ref-item" id="cli-testing-bad_utf8"><a class="ref-name" href="#cli-testing-bad_utf8">cli.testing.bad_utf8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/testing/contract.blood#L18" target="_blank" rel="noopener" title="cli.testing.bad_utf8 on GitHub">std/cli/testing/contract.blood ↗</a></div>

```blood sig
pub fn cli.testing.bad_utf8(arg: u64, at: u64, byte: u8) -> str
```

The exact sentence `std.cli` prints for a rejected argument, from its one formatter:
`argument <arg> is not valid UTF-8 (byte <at>: 0x<hh>)`.

<div class="ref-item" id="cli-testing-bad_utf8_line_prefixed"><a class="ref-name" href="#cli-testing-bad_utf8_line_prefixed">cli.testing.bad_utf8_line_prefixed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/testing/contract.blood#L29" target="_blank" rel="noopener" title="cli.testing.bad_utf8_line_prefixed on GitHub">std/cli/testing/contract.blood ↗</a></div>

```blood sig
pub fn cli.testing.bad_utf8_line_prefixed(name: str, arg: u64, at: u64, byte: u8) -> str
```

The prefixed sentence as a tool writes it to stderr: one line, newline included.

<div class="ref-item" id="cli-testing-bad_utf8_prefixed"><a class="ref-name" href="#cli-testing-bad_utf8_prefixed">cli.testing.bad_utf8_prefixed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/testing/contract.blood#L24" target="_blank" rel="noopener" title="cli.testing.bad_utf8_prefixed on GitHub">std/cli/testing/contract.blood ↗</a></div>

```blood sig
pub fn cli.testing.bad_utf8_prefixed(name: str, arg: u64, at: u64, byte: u8) -> str
```

The same sentence behind the tool's `name: ` prefix, as `bgrep` and `bfzf` print it.

<div class="ref-item" id="cli-testing-raw_arg"><a class="ref-name" href="#cli-testing-raw_arg">cli.testing.raw_arg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/testing/contract.blood#L9" target="_blank" rel="noopener" title="cli.testing.raw_arg on GitHub">std/cli/testing/contract.blood ↗</a></div>

```blood sig
pub fn cli.testing.raw_arg(prefix: str, tail: [u8]) -> std.bytes.Bytes
```

`prefix` followed by `tail` as raw argv bytes: `raw_arg("-f", [0xff])` is `-f\xff`.

<div class="ref-item" id="cli-testing-seed_sibling"><a class="ref-name" href="#cli-testing-seed_sibling">cli.testing.seed_sibling</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/testing/contract.blood#L42" target="_blank" rel="noopener" title="cli.testing.seed_sibling on GitHub">std/cli/testing/contract.blood ↗</a></div>

```blood sig
pub fn cli.testing.seed_sibling(raw_path: std.bytes.Bytes, raw_body: [u8], fffd_path: str, fffd_body: [u8]) needs { std.sys.Fs } fails { std.sys.IoError }
```

Seeds a raw-byte path with `raw_body` and its lossy `U+FFFD` sibling with `fffd_body`, so a
caller can prove the tool read or wrote only the raw path.

<div class="ref-item" id="cli-texts"><a class="ref-name" href="#cli-texts">cli.texts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/matches.blood#L70" target="_blank" rel="noopener" title="cli.texts on GitHub">std/cli/matches.blood ↗</a></div>

```blood sig
pub fn cli.texts(m: cli.Matches, cmd: cli.CmdId, field: str) -> Vec<str>
```

Every text given for `field` of `cmd`, in order; its default when none is set right now; none
when `cmd` declares no argument for `field`. An empty value is one text like any other, a bare
flag contributes `"true"` (`"false"` when negated), and a multi-arity option contributes each
occurrence's tokens in order. A `--no-<option>` reset clears what came before it, so a reset
argument is as unset as one never given and falls back to `env` then its declared default.

<div class="ref-item" id="cli-try_parse_env_as"><a class="ref-name" href="#cli-try_parse_env_as">cli.try_parse_env_as</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/parse.blood#L87" target="_blank" rel="noopener" title="cli.try_parse_env_as on GitHub">std/cli/parse.blood ↗</a></div>

```blood sig
pub fn cli.try_parse_env_as<T: cli.Command>(name: str, version: str) -> T needs { std.sys.Env } fails { cli.Usage }
```

Parses the process's own raw command line and environment variables as a `T`, naming the root
command `name` (`cli.Command.header<T>().name` when `name` is empty) and advertising the
header's `version` for `-V` / `--version` unless a non-empty `version` overrides it. Needs only
`std.sys.Env` (no `std.sys.Process`, zero `.Ffi`), preserves raw non-UTF-8 bytes in
[`std.path.OsPath`](std-path.html#std-path-OsPath) / [`cli.RawOperand`](std-cli.html#cli-RawOperand) fields on POSIX, and fails closed on ill-formed UTF-8
in text/scalar arguments without lossy `U+FFFD` decoding.

<div class="ref-item" id="cli-usage"><a class="ref-name" href="#cli-usage">cli.usage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/spec.blood#L719" target="_blank" rel="noopener" title="cli.usage on GitHub">std/cli/spec.blood ↗</a></div>

```blood sig
pub fn cli.usage(s: cli.Spec, cmd: cli.CmdId) -> str
```

`Usage: app serve [OPTIONS] --port <PORT> <PATH> [ROW] <COMMAND>`. A default action's operand
commits the command line to that action, so when the default action takes operands the
command goes on a second line (`Usage: app [OPTIONS] [FILE]\n       app <COMMAND>`), never
after operands it cannot follow.

<div class="ref-item" id="cli-with_after_help"><a class="ref-name" href="#cli-with_after_help">cli.with_after_help</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/spec.blood#L192" target="_blank" rel="noopener" title="cli.with_after_help on GitHub">std/cli/spec.blood ↗</a></div>

```blood sig
pub fn cli.with_after_help(move s: cli.Spec, text: str) -> cli.Spec
```

Appends `text` after the sections of the root command's `--help` output (separated by a blank
line, ending with a newline). An empty `text` leaves `--help` unchanged.

<div class="ref-item" id="cli-with_error_style"><a class="ref-name" href="#cli-with_error_style">cli.with_error_style</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/spec.blood#L211" target="_blank" rel="noopener" title="cli.with_error_style on GitHub">std/cli/spec.blood ↗</a></div>

```blood sig
pub fn cli.with_error_style(move s: cli.Spec, move style: cli.ErrorStyle) -> cli.Spec
```

Words a refused command line in `style` (clap's block, ripgrep's one line, or one JSON object).

<div class="ref-item" id="cli-with_usage_lines"><a class="ref-name" href="#cli-with_usage_lines">cli.with_usage_lines</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/spec.blood#L199" target="_blank" rel="noopener" title="cli.with_usage_lines on GitHub">std/cli/spec.blood ↗</a></div>

```blood sig
pub fn cli.with_usage_lines(move s: cli.Spec, move lines: Vec<str>) -> cli.Spec
```

Prints `lines` verbatim under the root command's `Usage:`, one per line (empty restores the
computed line), so a program with several real spellings (`app add <NAME>`) says them itself.

<div class="ref-item" id="cli-with_version"><a class="ref-name" href="#cli-with_version">cli.with_version</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/spec.blood#L185" target="_blank" rel="noopener" title="cli.with_version on GitHub">std/cli/spec.blood ↗</a></div>

```blood sig
pub fn cli.with_version(move s: cli.Spec, version: str) -> cli.Spec
```

Attaches `version` to `s`, enabling `-V` / `--version` short-circuit (`code` 0) before
required-argument checks (matching `-h` / `--help`). An empty `version` leaves it disabled.

<div class="ref-item" id="cli-with_wrap"><a class="ref-name" href="#cli-with_wrap">cli.with_wrap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/spec.blood#L205" target="_blank" rel="noopener" title="cli.with_wrap on GitHub">std/cli/spec.blood ↗</a></div>

```blood sig
pub fn cli.with_wrap(move s: cli.Spec, width: u64) -> cli.Spec
```

Wraps help at `width` terminal cells (`0` leaves every line unwrapped).


## Constants

<div class="ref-item" id="cli-ROOT_CMD"><a class="ref-name" href="#cli-ROOT_CMD">cli.ROOT_CMD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/lib.blood#L46" target="_blank" rel="noopener" title="cli.ROOT_CMD on GitHub">std/cli/lib.blood ↗</a></div>

```blood sig
pub const cli.ROOT_CMD: cli.CmdId
```

The root command every spec starts with.


## Trait implementations

<p class="ref-impls"><code id="cli-cli_Value_for_bool">cli.Value for bool</code> <code id="cli-cli_Value_for_bytes_Bytes">cli.Value for std.bytes.Bytes</code> <code id="cli-cli_Value_for_cli_RawOperand">cli.Value for cli.RawOperand</code> <code id="cli-cli_Value_for_cli_Toggle">cli.Value for cli.Toggle</code> <code id="cli-cli_Value_for_f32">cli.Value for f32</code> <code id="cli-cli_Value_for_f64">cli.Value for f64</code> <code id="cli-cli_Value_for_i16">cli.Value for i16</code> <code id="cli-cli_Value_for_i32">cli.Value for i32</code> <code id="cli-cli_Value_for_i64">cli.Value for i64</code> <code id="cli-cli_Value_for_i8">cli.Value for i8</code> <code id="cli-cli_Value_for_Option">impl&lt;T: cli.Value> cli.Value for std.Option&lt;T></code> <code id="cli-cli_Value_for_path_OsPath">cli.Value for std.path.OsPath</code> <code id="cli-cli_Value_for_str">cli.Value for str</code> <code id="cli-cli_Value_for_sys_ColorMode">cli.Value for std.sys.ColorMode</code> <code id="cli-cli_Value_for_tuple2_A_B">impl&lt;A: cli.Value, B: cli.Value> cli.Value for (A, B)</code> <code id="cli-cli_Value_for_u16">cli.Value for u16</code> <code id="cli-cli_Value_for_u32">cli.Value for u32</code> <code id="cli-cli_Value_for_u64">cli.Value for u64</code> <code id="cli-cli_Value_for_u8">cli.Value for u8</code> <code id="cli-cli_Value_for_Vec">impl&lt;T: cli.Value> cli.Value for std.Vec&lt;T></code> <code id="cli-Eq_for_ArgId">std.Eq for cli.ArgId</code> <code id="cli-Eq_for_ArgRole">std.Eq for cli.ArgRole</code> <code id="cli-Eq_for_CmdId">std.Eq for cli.CmdId</code> <code id="cli-Eq_for_CompleteKind">std.Eq for cli.CompleteKind</code> <code id="cli-Eq_for_EnvVal">std.Eq for cli.EnvVal</code> <code id="cli-Eq_for_ErrorStyle">std.Eq for cli.ErrorStyle</code> <code id="cli-Eq_for_Header">std.Eq for cli.Header</code> <code id="cli-Eq_for_HelpLevel">std.Eq for cli.HelpLevel</code> <code id="cli-Eq_for_Kind">std.Eq for cli.Kind</code> <code id="cli-Eq_for_ParseError">std.Eq for cli.ParseError</code> <code id="cli-Eq_for_RawOperand">std.Eq for cli.RawOperand</code> <code id="cli-Eq_for_Shell">std.Eq for cli.Shell</code> <code id="cli-Eq_for_Toggle">std.Eq for cli.Toggle</code> <code id="cli-Eq_for_UsageKind">std.Eq for cli.UsageKind</code> <code id="cli-Eq_for_Utf8Error">std.Eq for cli.Utf8Error</code> <code id="cli-Eq_for_ValueError">std.Eq for cli.ValueError</code> <code id="cli-Hash_for_ArgId">std.Hash for cli.ArgId</code> <code id="cli-Hash_for_CmdId">std.Hash for cli.CmdId</code> <code id="cli-Ord_for_ArgId">std.Ord for cli.ArgId</code> <code id="cli-Ord_for_CmdId">std.Ord for cli.CmdId</code> <code id="cli-Show_for_ArgId">std.Show for cli.ArgId</code> <code id="cli-Show_for_ArgRole">std.Show for cli.ArgRole</code> <code id="cli-Show_for_CmdId">std.Show for cli.CmdId</code> <code id="cli-Show_for_CompleteKind">std.Show for cli.CompleteKind</code> <code id="cli-Show_for_EnvVal">std.Show for cli.EnvVal</code> <code id="cli-Show_for_ErrorStyle">std.Show for cli.ErrorStyle</code> <code id="cli-Show_for_Header">std.Show for cli.Header</code> <code id="cli-Show_for_HelpLevel">std.Show for cli.HelpLevel</code> <code id="cli-Show_for_Kind">std.Show for cli.Kind</code> <code id="cli-Show_for_ParseError">std.Show for cli.ParseError</code> <code id="cli-Show_for_RawOperand">std.Show for cli.RawOperand</code> <code id="cli-Show_for_Shell">std.Show for cli.Shell</code> <code id="cli-Show_for_Toggle">std.Show for cli.Toggle</code> <code id="cli-Show_for_UsageKind">std.Show for cli.UsageKind</code> <code id="cli-Show_for_Utf8Error">std.Show for cli.Utf8Error</code> <code id="cli-Show_for_ValueError">std.Show for cli.ValueError</code></p>


## Files

| File | Items |
|---|---|
| [std/cli/complete.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/complete.blood) | 2 |
| [std/cli/error.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/error.blood) | 4 |
| [std/cli/help.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/help.blood) | 2 |
| [std/cli/lib.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/lib.blood) | 27 |
| [std/cli/matches.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/matches.blood) | 8 |
| [std/cli/parse.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/parse.blood) | 16 |
| [std/cli/scan.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/scan.blood) | 2 |
| [std/cli/spec.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/spec.blood) | 24 |
| [std/cli/testing/contract.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/cli/testing/contract.blood) | 6 |

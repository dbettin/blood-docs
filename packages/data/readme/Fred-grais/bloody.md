<div align="center">

<img src="docs/assets/cover.svg" alt="bloody: an interactive console for Blood projects" width="100%">

<br>

[![check](https://github.com/Fred-grais/bloody/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/Fred-grais/bloody/actions/workflows/check.yml) [![Blood 0.0.25](https://img.shields.io/badge/Blood-0.0.25-ed2344)](https://github.com/anomalyco/blood) [![Status: early](https://img.shields.io/badge/status-early-f0c27b)](docs/roadmap.md) [![License: MIT](https://img.shields.io/badge/license-MIT-a98a90)](#license)

**[Install](#install)** · **[At the prompt](#at-the-prompt)** · **[Services](#services)** · **[Databases](#databases)** · **[Scripts](#scripts)** · **[Docs](#docs)**

</div>

`bloody` is to [Blood](https://blood-lang.org) what `rails console` is to Rails: type a line of code and run it with your whole application in reach, while developing or when debugging production.

<div align="center">
<img src="docs/assets/demo.svg" alt="A console session: calling total(pen(), 2) prints 500, reserve(9) fails with OutOfStock, a variable is made and changed, and Tab lists its fields" width="820">
<br>
<sub>Real output from <a href="examples/shop"><code>examples/shop</code></a>. The colors are the picture's own.</sub>
</div>

## Highlights

- **Your whole project in reach.** Call any public function and see the value, the failure or the compiler's error. Edits to your code apply to the next line.
- **Real compiled Blood.** No interpreter and no separate dialect: each line is compiled with your project, usually in under a second.
- **Variables that last.** `let` keeps values between lines, and a line that fails or crashes leaves them as they were.
- **Careful with production.** Outside development, databases are read-only until you say otherwise, and lines never see the password.
- **Comfortable.** Completion, history search, multi-line entries, and Ctrl-C that stops a line without closing the console.
- **Scripts too.** `bloody run` gives a whole file the same services and the same database rules.

> [!WARNING]
> `bloody` is early, and Blood itself is pre-alpha: its authors say not to use its cryptography and TLS in production. Read [Safety](docs/safety.md) before connecting to a database you care about.

## Install

On Linux with glibc, or macOS 15+ on Apple Silicon (untested):

```sh
git clone https://github.com/Fred-grais/bloody.git
cd bloody
sh tools/setup.sh     # Blood 0.0.25 and Clang, if they are missing
sh tools/install.sh   # builds bloody into ~/.local/bin
```

Then, in any folder of a Blood project:

```sh
bloody console
```

<details>
<summary><b>Requirements, upgrading and uninstalling</b></summary>
<br>

- Lines are compiled as you type them, so `bloody` needs `blood`, Clang and the project's source on the same machine. `setup.sh` uses `sudo apt-get` if it has to install Clang.
- The first line of a project takes longer, up to 15 seconds or so if it uses SQLite.
- Set `BLOODY_BIN` to install into another folder. The installer tells you if a folder is missing from your `PATH`.
- To upgrade, run `git pull` and then both scripts again.
- To uninstall, delete `~/.local/bin/bloody`. Your history is in `~/.local/state/bloody`, and the cache in `~/.cache/bloody`.

</details>

## At the prompt

| Key | What it does |
|---|---|
| <kbd>Tab</kbd> | Completes names, fields, methods and commands. After `(`, shows what a function takes |
| <kbd>↑</kbd> <kbd>↓</kbd> | Bring back earlier entries, from earlier sessions too |
| <kbd>Ctrl</kbd> <kbd>R</kbd> | Searches them |
| <kbd>Ctrl</kbd> <kbd>C</kbd> | Stops a line that takes too long |
| <kbd>Alt</kbd> <kbd>Enter</kbd> | Adds a line. An entry also continues by itself while a bracket is open |
| <kbd>Ctrl</kbd> <kbd>D</kbd> | Leaves |

`help` explains the rest, and `vars` lists your variables. An entry that starts with a space isn't saved for later sessions, and `history = false` in an environment saves none.

## Services

Functions that need services, such as a mailer, get them from a `console.toml` next to `package.blood`. Each one is written as it would be inside `provide { ... }`:

```toml
[development]
services = ['shop.Mailer.Print']

[production]
services = ['shop.Mailer.From(std.sys.Env.var("MAIL_FROM") ?? "shop@example.com")']
```

`development` is the default. Choose another with `bloody console --env production`.

## Databases

Name the environment variable that holds the address (`postgres://...` or `sqlite:PATH`), never the address itself:

```toml
[production]
database = "DATABASE_URL"
```

A separate process holds the connection and enforces the mode, out of reach of the lines you type:

<div align="center">
<img src="docs/assets/modes.svg" alt="Read-only, the default outside development: a write is refused. With --sandbox, writes work and are undone when you leave. With --write, they are kept, after asking you first." width="100%">
</div>

- A sandbox that goes unused for 15 minutes is undone too, to release its locks. Change that with `idle_seconds`.
- The modes cover this database only. **Other services act for real**: a production mailer sends real mail in every mode.
- For PostgreSQL over TLS, use `sslmode=verify-full`.

[Safety](docs/safety.md) says exactly what is enforced, what isn't, and which settings there are.

## Scripts

`bloody run` runs a file of statements:

```text
$ cat restock.bloody
let left = reserve(2)?
std.sys.Stdio.write_out("$left left\n")?
$ bloody run restock.bloody examples/shop --env production
1 left
```

The whole file is compiled first, so a mistake on the last line means that nothing runs.

<details>
<summary><b>Arguments, exit status, writing from a script</b></summary>
<br>

- A script runs in the project's folder, reads your input, and gets what follows `--` as `std.os.args()`.
- It exits with 0, with 1 if it failed, or with N after `return N`.
- A failure halfway doesn't undo what came before. Group changes with `sql.tx`, and try them with `--sandbox` first.
- Without a terminal, `--write` needs `--confirm production`.
- It can declare functions, types and constants, anywhere outside brackets. As in any Blood code, a function says what it `needs` and `fails` with; only the statements do without.
- With `#!/usr/bin/env -S bloody run` as its first line, it is a command of its own.
- Inside the project, don't call it `.blood`: Blood would compile it as part of the project.

</details>

## How it works

```mermaid
flowchart LR
    you([Your line]) --> compile[Compiled with<br>your project]
    compile --> run[Runs once, in a<br>process of its own]
    run <--> keeper[Keeper<br>your variables]
    run <--> guard[Guard<br>read-only, sandbox, write]
    guard <--> db[(Database)]
```

Blood has no `eval`, so every line becomes a small program. The project's folder isn't touched: the compiler works on a private copy. [Architecture](docs/architecture.md) has the details and the measurements.

## Docs

- **[Architecture](docs/architecture.md)**: how a compiled language gets a console
- **[Safety](docs/safety.md)**: rules for connecting to real databases
- **[Roadmap](docs/roadmap.md)**: what is done, and what isn't
- **[Decisions](docs/decisions/)**: why things are the way they are
- **[Blood notes](docs/blood-notes.md)**: language surprises found along the way
- **[AGENTS.md](AGENTS.md)**: instructions for coding agents

## Contributing

The dev container sets itself up. Elsewhere, after `sh tools/setup.sh`:

```sh
blood run -- console examples/shop   # try a change without installing it
sh tools/check.sh                    # all the tests
```

## License

[MIT](LICENSE), © 2026 Grais Frédéric.

The pictures use [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono), under the [SIL Open Font License](docs/assets/font/OFL.txt).

<div align="center">
<br>
<img src="docs/assets/logo.svg" alt="" width="48">
</div>

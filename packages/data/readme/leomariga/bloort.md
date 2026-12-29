<p align="center">
  <img src="assets/logo.svg" alt="bloort" width="560">
</p>

<p align="center">
  <b>Simple interactive prompts for <a href="https://github.com/anomalyco/blood">Blood</a> command-line programs.</b>
</p>

<p align="center">
  <a href="https://github.com/leomariga/bloort/actions/workflows/ci.yml"><img src="https://github.com/leomariga/bloort/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <img src="https://img.shields.io/badge/Blood-0.0.26-b80f2e" alt="Blood 0.0.26">
  <img src="https://img.shields.io/badge/dependencies-0-2ea44f" alt="No dependencies">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT license"></a>
</p>

<p align="center">
  <img src="assets/demo.gif" alt="A vampire picking a drink with the arrow keys, then answering a yes/no question" width="560">
</p>

Simple prompts in the spirit of Rust's
[inquire](https://github.com/mikaelmello/inquire) and JavaScript's
[Inquirer](https://github.com/SBoudrias/Inquirer.js).

## Install

```sh
blood pkg add github:leomariga/bloort@v0.1.0 --caps Stdio,Tty
```

## Usage

```rust
let drinks: [str; 3] = ["O negative", "A positive", "Tomato juice"]

let chosen: u64 = bloort.select("Tonight's drink, Count?", drinks)?  // index of the drink
let warm: bool = bloort.confirm("Warm it up?", false)?               // yes or no
```

<details>
<summary>Full program, with error handling</summary>

```rust
namespace demo

fn ask() needs { std.sys.Stdio, std.sys.Tty } fails { std.sys.IoError, bloort.Cancelled, bloort.NoOptions } {
    let drinks = ["O negative", "A positive", "B positive", "Tomato juice"]
    let chosen = bloort.select("Tonight's drink, Count?", drinks)?
    let warm = bloort.confirm("Warm it up?", false)?
    let drink = drinks[chosen]
    let style = if warm { "warm" } else { "chilled" }
    std.sys.Stdio.write_out(std.bytes.of_str("One $style $drink, coming up.\n"))?
}

pub fn main() -> u8 needs { std.sys.Stdio, std.sys.Tty } {
    try {
        ask()?
        0
    } catch {
        bloort.Cancelled { .. } => 130,
        bloort.NoOptions { .. } => 1,
        std.sys.IoError { .. } => {
            std.sys.Stdio.eprintln("demo needs a terminal")
            1
        },
    }
}
```

</details>

## Why bloort

- **Simple.** Two functions. No setup, no builders, no event loop.
- **Light.** Under 200 lines of pure Blood, with zero dependencies.
- **Contained.** It asks only for terminal access: no files, no network.

## API

| Function | Returns | Keys |
|---|---|---|
| `bloort.confirm(question, default)` | `bool` | `y`, `n`, Enter takes the default |
| `bloort.select(question, options)` | index of the chosen option | Up/Down or `k`/`j`, Enter |

Ctrl-C, Ctrl-D, Escape and end of input fail with `bloort.Cancelled`. An empty
list fails with `bloort.NoOptions`. When standard input is not a terminal, both
functions fail with `std.sys.IoError`.

Long lists scroll, and long labels are cut to the terminal width (counted in
characters, so wide characters such as CJK or emoji may still wrap).

Prompts are written to standard error, so your program's standard output stays
clean for pipes.

## Status

Version 0.1.0, early. Blood is pre-alpha and changes often; `bloort` is
developed with Blood 0.0.26 and has been tried on Linux only.

Not there yet: picking several options, text input, filtering a list by typing
and custom colors.

## Development

Everything runs in a container, so only Docker is needed:

```sh
make build   # build the image (Clang and a pinned Blood)
make check   # type and ownership check
make test    # run the tests
make lint    # lint
make demo    # try the prompts
```

## License

[MIT](LICENSE)

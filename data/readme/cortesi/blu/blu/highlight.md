# <img src="sandbox/web/mark.svg" width="32" alt=""> blu

Embed [Luau](https://luau.org/) in [Blood](https://github.com/anomalyco/blood).
blu is a port of [Ruau](https://github.com/cortesi/ruau) with a type checker, bytecode compiler
and virtual machine. The same code runs natively and in the browser through WebAssembly.

**[Open the playground](https://cortesi.github.io/blu/#welcome)** · [Embed blu](blu/README.md#quickstart) · [Use the CLI](blu/README.md#the-command-line-tool) · [Build from source](docs/development.md)

[![Open the sunflower example in the blu playground. Luau source on the left draws 700 colored seeds on the right.](docs/images/playground.png)](https://cortesi.github.io/blu/#welcome)

Change `700` to `300` in the call to `sunflower` and press **Run**. All [22 examples](sandbox/examples/) run in your browser.

## Features

- **Language** — Lexer, parser, syntax trees, type inference, type functions and type checking across modules.
- **Compiler and VM** — Two optimization levels, bytecode listings, standard library, metatables, coroutines and garbage collection.
- **Embedding** — Isolated sessions, `require`, reusable functions, typed Blood values and host objects, and generated Luau declarations.
- **Limits** — Set budgets for compilation, type checking, VM steps and memory. Resume scripts that run out of steps.
- **Developer tools** — Luau and JSON highlighting, host API lookup, dead code detection and a CLI for `check`, `run`, `parse` and `highlight`.
- **Playground** — Multi-file editor, live diagnostics, hover types, canvas animations, shareable projects, bytecode and line-by-line profiling.

## Profile a script

[Compare two Fibonacci functions](https://cortesi.github.io/blu/#gas-profile/gas).
The **Gas** tab shows the work charged to each source line. Click the longest bar to jump
to the recursive function, then compare it with the version that remembers earlier results.

[![Open the Fibonacci example with the Gas tab selected. The profile ranks lines by VM work.](docs/images/gas-profile.png)](https://cortesi.github.io/blu/#gas-profile/gas)

## Run locally

With the [pinned Blood toolchain](workspace.blood) and Python 3.10 or newer, run

```sh
./check.sh
.blood/blu run -e 'print(6 * 7)'
```

For the [playground](sandbox/README.md), install Node.js, npm and `wasm-ld`, then run
`./sandbox/play.sh` and open [localhost:8731](http://127.0.0.1:8731/).

blu is experimental. The compiler does not support class declarations yet. See
[known type checker differences](blu/corpus/types/pending.txt) and
[deliberate differences from Ruau](docs/design.md#different-on-purpose).

[MIT license](LICENSE)

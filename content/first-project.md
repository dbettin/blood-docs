---
title: Your first project
description: blood new gives you a package that already builds and has a test in it.
---

## Make a package

```sh
blood new hello && cd hello
```

That creates a `.gitattributes`, a `.gitignore` (it leaves out the `.blood/` cache and built binaries) and these three files:

| File | Holds |
|---|---|
| `package.blood` | The manifest: the package's name, version and entry point |
| `main.blood` | The code and its first test |
| `AGENTS.md` | Notes for coding agents that work in the folder |

The manifest is itself Blood syntax:

```blood show title="package.blood"
Package {
    name: "hello"
    version: "0.1.0"
    entry: "hello.main"
}
```

Here's `main.blood`:

```blood title="main.blood"
namespace hello

pub fn greet() -> str {
    "hello from hello\n"
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out(greet())?
}

test "greets" {
    assert greet() == "hello from hello\n"
}
```

There's no import list. Everything below `namespace hello` is named `hello.something`, and you write anything else by its full path, like `std.sys.Stdio`.

On `main`, `needs` lists the standard I/O it uses and `fails` lists the error it can return. The `?` passes that error up.

## Test, run, build

```sh
blood test     # ok ... passed=1 failed=0
blood run      # hello from hello
blood build -o ./hello && ./hello
```

`blood run` builds the entry point named in the manifest and runs it. `blood build` writes a native binary instead, about 100 KB for this project.

## Edit, test, check

`blood test` checks only the code your tests reach. It also reruns only the tests whose results could have changed. Code that no test reaches (here, `main`) can go unchecked, so run `blood check` and `blood lint` when you're done to cover everything.

Blood stores checked results in a [cache](cli#the-store) outside your project. It still reads your files from disk each time you run it. There's no separate build step to keep in sync.

## Make a test fail

Change the test to expect the wrong text and run `blood test` again:

```text
hello.greets (depth 0, Direct) native
  fail cases=1: blood failure: assert failed in hello:hello.greets#5564f6eb39c0 (main.blood:12)
"hello from hello
" != "hi
"

  rerun: blood test hello.greets --engine native
listed=0 picked=1 executed=1 passed=0 failed=1 skipped=0 refused=0
```

A failed `assert a == b` prints both values, and the `rerun:` line gives the command to run only that test.

## Print while debugging

`dbg(expr)` prints a value to stderr with its file and line, and returns it unchanged:

```blood
fn area(w: u64, h: u64) -> u64 {
    dbg(w * h)
}

test "area of a 3 by 4 rectangle" { assert area(3, 4) == 12 }
```

Release builds remove `dbg` calls and warn about them.

## Scripts

`blood run` also takes a single file outside any project:

```sh
blood run script.blood -- some arguments
```

On macOS and Linux you can put this `#!` line at the top of the script, mark the file executable, and run it like any other program:

```sh
#!/usr/bin/env -S blood run
```

`std.os.args()[0]` is the first argument after `--`, not the script's name. A built program works the same way: its own name is never in the list. Reading the arguments needs `std.sys.Env`.

A script sees only `std`. `blood run file.blood` doesn't load the packages of the project around it, even when `package.blood` lists them, so a call such as `csv.count_rows` fails with `unbound_name: csv`.

A script inside a package folder is also part of that package. `blood check` and `blood test` load every `.blood` file in the folder and its subfolders, scripts included.

Two scripts that each declare `pub fn main()` without a `namespace` line give a `duplicate_definition` error, because both define `main`. You have two ways out:

- Start each script with its own `namespace`, such as `namespace hello.scripts.report`. The package then checks it, and `blood run hello.scripts.report.main` runs it with the package's dependencies.
- List the scripts in the manifest's `unloaded` field, as in `unloaded: ["scripts/*.blood"]`, so the package skips them.

Next, try the [tour](tour), a set of short lessons whose programs you can edit and run in the browser.

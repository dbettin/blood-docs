---
title: Your first project
description: Make a package, run its test, build a binary and learn the edit-test loop.
---

## Make a package

```sh
blood new hello && cd hello
```

That makes three files, plus a `.gitignore` that leaves out the `.blood/` cache and built binaries, and a `.gitattributes`:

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

And `main.blood`:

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

There's no import list. `namespace hello` names everything below it, and you reach anything else by its full path, such as `std.sys.Stdio`. `main` says it needs standard I/O and can fail with an I/O error, and `?` passes that error up.

## Test, run, build

```sh
blood test     # ok ... passed=1 failed=0
blood run      # hello from hello
blood build -o ./hello && ./hello
```

`blood test` finds the tests that could be affected by what changed and runs only those. `blood run` builds the entry from the manifest and runs it. `blood build` makes a native binary. This one is about 100 KB.

## The loop

1. Edit a `.blood` file.
2. Run `blood test`. It checks the code the tests reach and reruns only tests whose answers could have changed.
3. When you're done, run `blood check` and `blood lint` once over everything.

You need step 3 because `blood test` can skip code no test reaches, such as `main`.

Blood stores checked results in a `.blood/` folder next to your code and reads your edits from disk each time you run it, so there's no separate build step to keep in sync.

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

An `assert a == b` shows both values when it fails, so you rarely need a print.

## Print while debugging

`dbg(expr)` prints a value to stderr with its file and line, and returns it unchanged:

```blood
fn area(w: u64, h: u64) -> u64 {
    dbg(w * h)
}

test "area of a 3 by 4 rectangle" { assert area(3, 4) == 12 }
```

Release builds strip `dbg` and warn about it, so it can't leak into a shipped program.

## Scripts

`blood run` also takes a single file outside any project:

```sh
blood run script.blood -- some arguments
```

A script can start with a `#!` line, so on macOS and Linux you can make it executable and run it directly:

```sh
#!/usr/bin/env -S blood run
```

`std.os.args()[0]` is the first argument after `--`, not the script's name. Reading the arguments needs `std.sys.Env`.

Next, try the [tour](tour), eleven short examples you can step through.

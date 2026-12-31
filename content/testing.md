---
title: Testing
description: Tests live next to the code they check. When you run blood test, it runs only the ones your change could affect.
---

## Writing a test

```blood
pub fn greet(name: str) -> str { "hello, $name" }

test "greets by name" {
    assert greet("blood") == "hello, blood"
}
```

Put a `test` block in the same file as the code, or in a sibling file named `foo_tests.blood` (builds leave those files out). If an `assert` on `a == b` fails, the output shows both values. For two strings it also shows where they differ.

A test's name becomes a definition in its namespace, so `test "greet"` next to `fn greet` is a `duplicate_definition`. Name tests after the behavior they check.

Tests can use `?` and `provide`. You don't write a `fails` list on a test; the compiler infers it.

## Assertion helpers

A helper function can make checks too if it declares `needs { std.test.Asserts }`. Every test provides that service, and a failed check in the helper fails the test that called it. Outside tests, a failed `assert` traps, which stops the program.

```blood
pub fn shout(s: str) -> str { "$s!" }

fn check_shout(s: str) needs { std.test.Asserts } {
    std.test.assert_eq("shout", shout(s), "$s!")
}

test "shouting" {
    check_shout("hi")
    std.test.expect(shout("hey"), "hey!")
}
```

| Helper | Checks |
|---|---|
| `std.test.assert_eq(label, got, want)` | Two values are equal, printing `label` on failure |
| `std.test.assert_msg(ok, label)` | `ok` is true, printing `label` on failure |
| `std.test.assert_ne(label, got, unexpected)` | Two values differ. Since 0.0.29 |
| `std.test.assert_close(label, got, want, tol)` | Two `f64` values are at most `tol` apart. Since 0.0.29 |
| `std.test.assert_contains(label, text, part)` | `text` contains `part`. Since 0.0.29 |
| `std.test.fail_msg(label)` | Fails the test with `label` |
| `std.test.expect(got, content)` | `got` equals the text `content` |

`std.test.wait_until(timeout, poll, cond)` calls `cond` every `poll` until it returns `true` or `timeout` passes, and returns whether it did. It needs `std.sys.Clock`, so give the test `Clock.Test` to keep it from really waiting.

Failures from these report the caller's line. When an `expect` fails, `blood test --update` rewrites its `content` in your source to what the code produced. Review the change with `git diff`.

`--update` keeps the kind of string you wrote. A `"""` block stays a block, with its indentation, and a raw string such as `r"C:\dir"` stays raw. So multi-line output stays readable as a block:

```blood
pub fn report() -> str { "name: blood\nlines: 3\n" }

test "report lists name and lines" {
    std.test.expect(report(), """
        name: blood
        lines: 3

        """)
}
```

It rewrites only a string written out in full. An interpolated one, such as `"$want"`, is left alone, and the run says `expect update skipped: cannot update interpolated string literal`.

## Test layers

Your code reaches the disk and the clock through [services](effects). A test can swap in a different implementation of a service, called a layer, that keeps everything in memory:

```blood
pub fn save(path: str, body: str) needs { std.sys.Fs } fails { std.sys.IoError } {
    std.sys.write_text(path, body)?
}

test "save writes the file" {
    provide { std.sys.MemFs } {
        save("today.txt", "buy milk")?
        assert std.sys.Fs.read_text("today.txt")? == "buy milk"
    }
}
```

| Layer | Gives the test |
|---|---|
| `std.sys.MemFs` | An in-memory file system, fresh per `provide` |
| `std.sys.Fs.Empty` | A file system where every read fails |
| `std.sys.Clock.Fixed` | A clock stuck at 0 |
| `std.sys.Clock.Test` | A clock you move with `std.sys.Clock.Test.advance(d)` |
| `std.sys.Stdio.Capture` | Captured stdout and stderr, and stdin you feed |
| `std.sys.Stdio.Null`, `.BrokenPipe`, `.Full` | Output that's discarded, or fails the way pipes and disks do |
| `std.sys.Env.Test` | Environment variables and arguments you set |
| `std.sys.Random.Fixed` | Repeatable random numbers |
| `std.sim.NetEnv` | In-memory sockets |
| `std.sim.SimDisk` with `std.sys.SimFs` | A disk that can lose power. `std.sim.sim_fs_cut_sweep` cuts the power at every step of a save; see [Simulation](simulation#crashing-at-every-step) |
| `std.tasks.Tasks.Deterministic` | Seeded, repeatable concurrency |
| `http.Call.Loopback` | HTTP calls that go straight to your router |
| `sql.sqlite.Memory` | An in-memory SQLite database. It needs a `std.sys.Clock` and, since 0.0.27, a `std.sys.Random` in the same `provide`, such as `provide { std.sys.Clock.Fixed, std.sys.Random.Fixed, sql.sqlite.Memory }`. The random source seeds SQL's `random()` and `randomblob()` |

When a test needs a real disk, `std.test.TempDir` makes a folder under the system's temp directory. It's linear: you have to use it up exactly once, by calling `close` (which deletes it), `close_quiet`, or `keep` (which returns its path).

| Constructor | Needs |
|---|---|
| `TempDir.new()` | `std.sys.Fs` and `std.sys.Env` |
| `with_prefix(p)` | `std.sys.Fs` and `std.sys.Env` |
| `new_in(base, p)` | `std.sys.Fs` only |

`std.test.with_temp_dir(prefix) { dir => ... }` creates the folder, passes its path to the closure and deletes it afterwards:

```blood
test "writes into a scratch folder" {
    provide { std.sys.SystemFs, std.sys.SystemEnv } {
        let n = std.test.with_temp_dir("demo") { dir =>
            std.sys.write_text("$dir/a.txt", "x")?
            std.sys.Fs.read_text("$dir/a.txt")?.len()
        }?
        assert n == 1
    }
}
```

A failed `assert` or a trap skips `defer` and cleanup. `blood test` gives native tests that touch the host a temp directory (mode `0700` on Linux and macOS).

> [!WARNING]
> In 0.0.26, tests that run in parallel can share one temp directory, so give each test's files their own names. Blood's next release gives each test a directory of its own.

When the test ends, `blood test` deletes that directory along with any folders made under it. A folder you make somewhere else with `new_in` is removed only if the code returns or fails normally.

## Debugging output

`dbg(expr)` prints a value and its source location to stderr, then returns the value. On WebAssembly it prints nothing. To see what passing tests printed, run `blood test --show-output`.

`blood build` makes a release build unless you pass `--dev`. Release builds strip out `dbg` calls and print a warning:

```text
warning[dbg_in_release]: `dbg` is stripped in release builds (called from dbgp.greet); pass `--dev` or use `blood run` to print
```

`blood test --release` warns the same way. Inside a dependency, `dbg` is refused with `dbg_in_external`. If you publish a package, log through `std.Log` instead.

## blood test

```sh
blood test                    # tests affected by what changed
blood test main.blood         # tests for one file, and its direct callers
blood test -k parse           # tests whose name contains "parse"
blood test --list             # list without running
blood test --failed           # rerun the last failures
blood test --release          # optimized build
blood test --engine vm        # Blood's interpreter, no Clang needed
blood test --slowest 10
```

`blood test` caches each test's result, keyed by everything the test reaches. If the test's code, its dependencies and the compiler are all unchanged, it isn't run again and shows up as `cached`. [Content addressing](content-addressing) shows which edits count as a change.

Naming a file runs the tests in its sibling `*_tests.blood` file and in the functions one step up the call graph. If a name would select more than 500 tests, add `--all-reaching`. A run that matches no test exits with status 2.

## Skip, tag and time-limit a test

```blood
@tag("slow")
@timeout(secs: 30)
test "adds up a long list" {
    let total: u64 = 0
    for i in 0..1000 { total += i }
    assert total == 499500
}

@target(os: "linux")
test "runs only on Linux" { assert true }
```

| Attribute | Effect |
|---|---|
| `@skip("why")` | Doesn't run the test, and prints the reason. The reason is required |
| `@timeout(secs: n)`, `@timeout(ms: n)` | Stops the test after that long |
| `@tag("slow", "net")` | Labels it for `blood test --tag slow` and `--skip-tag slow` |
| `@target(os: "linux")` | Runs it only on that system. Repeat `os:` for more than one |

The same attributes work on a [`prop`](property-testing#prop-the-short-form), which is a test that Blood runs with generated values.

## Budgets in tests

`@budget` turns a performance expectation into a test:

```blood
pub fn sum(xs: [u64]) -> u64 {
    let t: u64 = 0
    for x in xs { t += x }
    t
}

@budget(max_heap_allocs: 0)
pub fn sum_without_allocating(xs: [u64]) -> u64 { sum(xs) }

test "sum doesn't allocate" {
    let xs: [u64; 4] = [1, 2, 3, 4]
    assert sum_without_allocating(xs) == 10
}
```

If `sum` ever allocates, the test traps with `heap_budget_exceeded` at the allocation that broke the budget. The compiler never inlines a function that has a budget, so put the budget on a small wrapper like this one instead of on `sum`.

## Property tests and model checking

[Property tests](property-testing) run your checks on generated input. When one fails, Blood cuts the input down to the smallest case that still fails. [Model checking](model-checking) explores every state that a model you write can reach.

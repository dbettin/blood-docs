---
title: Testing
description: Test blocks, assertions, test layers for the outside world and the blood test command.
---

## Writing a test

```blood
pub fn greet(name: str) -> str { "hello, $name" }

test "greets by name" {
    assert greet("blood") == "hello, blood"
}
```

A `test` block can go in the same file as the code, or in a sibling file named `foo_tests.blood`, which builds leave out. Each `assert` is one check. When `a == b` fails, the output shows both values, including the difference between two strings.

A test's name becomes a definition in its namespace, so it can't match a function's name, and `test "greet"` next to `fn greet` is a `duplicate_definition`. Name tests after the behavior instead.

Tests can use `?` and `provide`, and their `fails` list is inferred.

## Assertion helpers

A helper function can check things too, if it declares `needs { std.test.Asserts }`. Tests supply that service, so a failed check in the helper fails the test that called it. In ordinary code, a failed `assert` traps.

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
| `std.test.fail_msg(label)` | Fails the test with `label` |
| `std.test.expect(got, content)` | `got` equals the text `content` |

Failures from these report the caller's line. When an `expect` fails, `blood test --update` rewrites its `content` in your source to what the code produced, so you can review the change with `git diff`.

## Test layers

Every effect a test might have goes through a [service](effects), so a test can swap in a layer that stays in memory:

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
| `std.tasks.Tasks.Deterministic` | Seeded, repeatable concurrency |
| `http.Call.Loopback` | HTTP calls that go straight to your router |
| `sql.sqlite.Memory` | An in-memory SQLite database. Since 0.0.20 it needs a `std.sys.Clock` in the same `provide`, such as `provide { std.sys.Clock.Fixed, sql.sqlite.Memory }` |

When a test needs a real disk, `std.test.TempDir` makes a folder under the system's temp directory. It's linear, so you must `close` it (which deletes it), `close_quiet` it, or `keep` it, which returns its path. `TempDir.new()` and `with_prefix(p)` need `std.sys.Fs` and `std.sys.Env`, and `new_in(base, p)` needs only `std.sys.Fs`. `std.test.with_temp_dir(prefix) { dir => ... }` makes one, runs the closure with its path, and deletes it afterwards:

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

A failed `assert` or a trap skips `defer` and cleanup. `blood test` gives each native test that touches the host its own temp directory (mode `0700` on Linux and macOS) and deletes it when the test ends, so folders made under it don't pile up. A folder you make with `new_in` somewhere else is only removed when the code returns or fails normally.

## Debugging output

`dbg(expr)` prints a value to stderr with its location and returns it, though on WebAssembly it prints nothing. To see what passing tests printed, run `blood test --show-output`.

`blood build` makes a release build unless you pass `--dev`, and release builds strip `dbg` calls with a warning:

```text
warning[dbg_in_release]: `dbg` is stripped in release builds (called from dbgp.greet); pass `--dev` or use `blood run` to print
```

`blood test --release` warns the same way. `dbg` in a dependency is refused (`dbg_in_external`), so shared packages should log through `std.Log`.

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

`blood test` caches results per test, keyed by everything the test reaches. A test whose code, dependencies and compiler haven't changed isn't run again and reports as `cached`, which keeps reruns fast in a large codebase.

Naming a file runs the tests in its sibling `*_tests.blood` file and in the functions one step up the call graph. If a name would select more than 500 tests, add `--all-reaching`. A run that matches no test exits with status 2.

## Skip, tag and time-limit a test

Attributes above a test change how it runs:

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

They also work on a [`prop`](property-testing#prop-the-short-form), a test that gets generated values.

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

If `sum` ever allocates, the test traps with `heap_budget_exceeded` at the allocation that broke the budget. Put budgets on a small wrapper like this, not on the hot function, because a budget stops inlining.

## Property tests and model checking

When a handful of examples isn't enough, [property tests](property-testing) run a test on generated input and shrink any failure, and [model checking](model-checking) checks every reachable state of a model.

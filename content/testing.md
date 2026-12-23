---
title: Testing
description: Test blocks, assertions, test layers for the outside world and the blood test command.
---

## Tests sit next to the code

```blood
pub fn greet(name: str) -> str { "hello, $name" }

test "greets by name" {
    assert greet("blood") == "hello, blood"
}
```

A `test` block can go in the same file as the code, or in a sibling file named `foo_tests.blood`, which builds leave out. Each `assert` is one check. When `a == b` fails, the output shows both values, including the difference between two strings.

A test's name becomes a definition in its namespace, so it can't match a function's name. `test "greet"` next to `fn greet` is a `duplicate_definition`; describe the behavior instead.

Tests can use `?` and `provide`. Their `fails` list is inferred.

## Replace the outside world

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
| `sql.sqlite.Memory` | An in-memory SQLite database |

When a test really needs disk, `std.r#test.TempDir` makes a folder. It's linear, so you must `close` it (which deletes it) or `keep` it.

## Debugging output

`dbg(expr)` prints a value to stderr with its location and returns it. `blood test --show-output` shows what passing tests printed. Shared packages should log through `std.Log` instead; `dbg` in a dependency is refused (`dbg_in_external`).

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

`blood test` caches results per test, keyed by everything the test reaches. A test whose code, dependencies and compiler haven't changed isn't run again; it reports as `cached`. That's what makes the edit-test loop fast in a large codebase.

Naming a file runs the tests in its sibling `*_tests.blood` file and in the functions one step up the call graph. If a name would select more than 500 tests, add `--all-reaching`. A run that matches no test exits with status 2.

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

## Beyond examples

Example tests check the cases you thought of. Blood also has [property tests](property-testing), which check cases you didn't, and [model checking](model-checking), which checks every reachable state.

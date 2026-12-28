---
title: Layers in depth
description: A layer is one implementation of a service; a provide block chooses which one your code gets. Layers can keep state and wrap other layers.
---

A [service](effects) is a set of operations, like `Notes.save`, that a function can call once it lists the service in `needs`. A layer is one implementation of a service. A `Notes` service might have one layer that keeps notes in memory and another that keeps them in a database; the code that saves a note is the same for both.

A small layer is only a few functions. Bigger layers keep state, or open a connection when their `provide` block starts and close it when the block ends. A layer can also wrap another layer, for example to add logging.

## State in a layer

A layer keeps state in `let` fields. The state lives as long as the `provide` block that built the layer.

```blood
pub service Notes {
    fn save(text: str) -> u64;
    fn get(id: u64) -> str fails { NotFound };
}

pub layer Notes.Memory: Notes {
    let items: Mutex<Vec<str>> = Mutex.new([])
    fn save(text: str) -> u64 { save_in(items, text) }
    fn get(id: u64) -> str fails { NotFound } { get_in(items, id)? }
}

priv fn save_in(items: Mutex<Vec<str>>, text: str) -> u64 {
    items.with { mut v =>
        v.push(text.clone())
        v.len() - 1
    }
}

priv fn get_in(items: Mutex<Vec<str>>, id: u64) -> str fails { NotFound } {
    let found = items.with { mut v => v.get_cloned(id) }
    let .Some(t) = found else { fail NotFound {} }
    t
}

test "memory notes" {
    provide { Notes.Memory } {
        let id = Notes.save("buy milk")
        assert Notes.get(id)? == "buy milk"
        assert (Notes.get(99) ?? "none") == "none"
    }
}
```

Operations can read layer state directly. To change it, keep it behind a `Mutex` (or another `std.sync` type) and change it inside `with`. A closure in an operation body can't capture layer state yet, so the example does its work in helpers like `save_in`, which take the state as a parameter.

A layer can also take parameters, by `view` or `move`. It can declare `fails` for errors that happen while it's being built. Its `let` steps run in order when the `provide` block starts, and they're dropped in reverse order when the block ends. `defer` and `errdefer` steps register cleanup:

```blood show
pub layer Memory: sql.Db, Sqlite needs { std.sys.Clock } fails { sql.Error } {
    let pool: Pool = mem_pool_open(DEFAULT_BUSY_TIMEOUT_MS)?
    defer mem_pool_close(move pool)
    fn dialect() -> sql.Dialect { .Sqlite }
    ...
}
```

That's the in-memory SQLite layer from `pkg/sql`. A layer can't capture a `mut` borrow (`layer_captures_borrow`), because the layer could outlive what it borrowed.

## Wrapping a layer

When a layer needs the same service it provides, it wraps whichever layer of that service sits beneath it. Write out the operations you want to change, then `..` to pass the rest through:

```blood
pub service Log {
    fn write(line: str) -> u64;
    fn count() -> u64;
}

pub layer Log.Memory: Log {
    let lines: Mutex<Vec<str>> = Mutex.new([])
    fn write(line: str) -> u64 { push_line(lines, line) }
    fn count() -> u64 { count_lines(lines) }
}

priv fn push_line(lines: Mutex<Vec<str>>, line: str) -> u64 {
    lines.with { mut v =>
        v.push(line.clone())
        v.len()
    }
}

priv fn count_lines(lines: Mutex<Vec<str>>) -> u64 {
    lines.with { mut v => v.len() }
}

pub layer Log.Stamped: Log needs { Log, std.sys.Clock } {
    fn write(line: str) -> u64 { Log.write("[${std.sys.Clock.now()}] $line") }
    ..
}

pub layer Log.Upper: Log needs { Log } {
    fn write(line: str) -> u64 { Log.write("> $line") }
    ..
}

test "wrapping layers" {
    provide { std.sys.Clock.Fixed, Log.Memory, Log.Stamped, Log.Upper } {
        let n = Log.write("hello")
        assert n == 1 && Log.count() == 1
    }
}
```

Wrapping layers go on top of the base layer wherever the base sits in the list. Among themselves they stack left to right, so the last one you write is closest to the body. In the test above, a write goes through `Log.Upper` first, then `Log.Stamped`, then `Log.Memory`. Layers that take arguments follow the same rule: in `provide { Log.Memory, Log.Tag(2), Log.Tag(3) }`, `Log.Tag(3)` is closest to the body.

Up to 0.0.20, bare names like `Log.Upper` stacked in a fixed order that ignored the order you wrote. If you relied on that order, check your `provide` lists.

```blood
pub service Tag {
    fn wrap(s: str) -> str;
}

pub layer Tag.Plain: Tag {
    fn wrap(s: str) -> str { s.clone() }
}

pub layer Tag.A: Tag needs { Tag } {
    fn wrap(s: str) -> str { Tag.wrap("A($s)") }
}

pub layer Tag.B: Tag needs { Tag } {
    fn wrap(s: str) -> str { Tag.wrap("B($s)") }
}

test "the last wrapper runs first" {
    provide { Tag.Plain, Tag.A, Tag.B } { assert Tag.wrap("x") == "A(B(x))" }
    provide { Tag.B, Tag.A, Tag.Plain } { assert Tag.wrap("x") == "B(A(x))" }
}
```

`Tag.B` is written last in the first `provide`, so it wraps `x` first and `Tag.A` wraps the result.

## How provide orders layers

Within one `provide`, you can list layers for different services in any order. Blood sorts them by what they need. When it can't, you get one of these errors:

| Problem | Error |
|---|---|
| A layer needs a service that nothing provides | `missing_provider` |
| Two layers for the same service don't wrap each other | `ambiguous_provider` |
| Layers need each other in a cycle | `provider_cycle` |

To choose between layers that provide several services, write `Service = Layer`.

## Where provide is allowed

Only `main` and tests provide the system's services, such as the file system and the network. Any other function can provide one only if that service is already in its own `needs`; otherwise the checker refuses it with `service_wiring`. Without this rule, a function could provide the file system to itself and use the disk without listing it in `needs`.

Any function may write `provide { std.mem.Arena }`, because an [arena](memory#arenas) only hands out memory.

## Services that cross threads

Worker threads in a pool can use a service that's marked `shareable`, and most `std.sys` services are. [Data-parallel workers](parallelism) can't use any other kind.

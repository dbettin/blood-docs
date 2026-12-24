---
title: Layers in depth
description: Writing layers that keep state, wrap other layers or clean up after themselves, and how provide puts them in order.
---

A [service](effects) says what can be asked for, and a layer is the code that answers. For a `Notes` service, one layer might keep notes in memory and another in a database, and the code that saves a note can't tell which it got.

A small layer is only a few functions. This page is for the ones that have to remember something, open and close a connection, or add logging around another layer.

## State in a layer

A layer can keep state in `let` fields, and that state lives as long as the `provide` block that built it.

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

Operations can read layer state, but to change it you keep it behind a `Mutex` (or another `std.sync` type) and change it inside `with`. A closure in an operation body can't capture layer state yet, so do the work in small helper functions that take the state as a parameter.

A layer can also take parameters, by `view` or `move`, and declare `fails` for errors while it's being built. `let` steps run in order when the `provide` block starts and are dropped in reverse order when it ends, while `defer` and `errdefer` steps register cleanup:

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

A layer that needs the same service it provides wraps whatever is beneath it. Write the operations you change and `..` to pass the rest through:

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

Wrapping layers stack on top of the base layer, wherever the base sits in the list. They stack left to right, so the last one written sits closest to the body. In the test above, a write goes through `Log.Upper` first, then `Log.Stamped`, then `Log.Memory`. Layers called with arguments, such as `provide { Log.Memory, Log.Tag(2), Log.Tag(3) }`, follow the same rule, so `Log.Tag(3)` sits closest to the body.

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

Within one `provide`, layers for different services can come in any order, because Blood sorts them by what they need. A layer whose service nobody provides is `missing_provider`, two layers for the same service that don't wrap each other are `ambiguous_provider`, and a cycle is `provider_cycle`.

To choose between layers that provide several services, write `Service = Layer`.

## Who may provide what

Only roots, meaning `main` and tests, provide the system's services such as the file system and the network. A helper function that wants to provide one must already hold that service in its own `needs`, or the checker refuses it with `service_wiring`. Without this rule, a function could start using the disk by providing it to itself, and its `needs` would no longer tell you what it touches.

Any function may write `provide { std.mem.Arena }`, because an [arena](memory#arenas) only hands out memory.

## Services that cross threads

A service marked `shareable`, as most `std.sys` services are, can be used from worker threads in a pool. [Data-parallel workers](parallelism) can only reach shareable services.

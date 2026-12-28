---
title: Layers in depth
description: A layer is one implementation of a service; a provide block chooses which one your code gets. Layers can keep state and wrap other layers.
---

A [service](effects) is a set of operations, like `Notes.save`, that a function can call once it lists the service in `needs`. A layer is one implementation of a service. A `Notes` service might have one layer that keeps notes in memory and another that keeps them in a database; the code that saves a note is the same for both.

A small layer is only a few functions. Bigger layers keep state, or open a connection when their `provide` block starts and close it when the block ends. A layer can also [wrap another layer](#wrapping-layers) to change part of what it does, even when both the service and the code using it belong to someone else.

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

## Wrapping layers

A wrapping layer sits on top of another layer of the same service and changes some of its operations. You can wrap services you didn't write, including the ones in `std`. This one puts a tag in front of every line printed with `eprintln`:

```blood title="main.blood"
layer Tag(name: str): std.sys.Stdio needs { std.sys.Stdio } {
    fn eprintln(s: str) { std.sys.Stdio.eprintln("[$name] $s") }
    ..
}

pub fn main() needs { std.sys.Stdio } {
    provide { Tag("api"), Tag("db") } {
        std.sys.Stdio.eprintln("connected")
    }
    std.sys.Stdio.eprintln("connected")
}
```

```text
$ blood run
[api] [db] connected
connected
```

`Tag` both provides `std.sys.Stdio` and lists it in `needs`. That makes it a wrapper: when its `eprintln` calls `std.sys.Stdio.eprintln`, the call goes to the layer underneath. The `..` passes every operation you didn't write straight through.

The two tags add up, because `Tag("db")` hands its line to `Tag("api")`. The second line has no tag, since the wrappers stop at the end of the `provide` block.

### Changing what a library does

A wrapper reaches every function called inside the block, even one in a package you can't edit. Suppose `save` below comes from someone else's library. `handle` tags its output with the current request, and `save` stays as it is:

```blood
layer Tag(name: str): std.sys.Stdio needs { std.sys.Stdio } {
    fn eprintln(s: str) { std.sys.Stdio.eprintln("[$name] $s") }
    ..
}

fn save(id: u64) needs { std.sys.Stdio } { std.sys.Stdio.eprintln("saved $id") }

fn handle(id: u64) needs { std.sys.Stdio } {
    provide { Tag("request $id") } { save(id) }
}

test "only the request is tagged" {
    provide { std.sys.Stdio.Capture } {
        handle(7)
        save(8)
        let printed = std.sys.Stdio.Capture.stderr_text()?
        assert printed == "[request 7] saved 7\nsaved 8\n"
    }
}
```

In JavaScript or Python you might replace the library's print function while the program runs, which changes it for all the code in the process. Here only the code inside the block is affected, which is why `save(8)` prints no tag.

A wrapper has two limits:

- It only sees calls that go through a service. If a library function has no `needs`, there's nothing to wrap.
- It only changes the operations you write. `Tag` leaves `std.sys.Stdio.write_err_bytes` alone, so text sent that way has no tag.

Blood's own packages come with wrappers for common jobs. [`log.With`](logging#sinks-and-filters) adds fields to every `std.Log` event, [`http.Client.Bearer`](http-sql#calling-other-apis) adds a token to every request, and [`sql.ReadOnly`](http-sql#batches-and-middleware) refuses `exec` calls instead of passing them on.

### Stacking order

The last wrapper in the list is closest to your code, so it runs first. Swapping two wrappers changes the result:

```blood
layer Tag(name: str): std.sys.Stdio needs { std.sys.Stdio } {
    fn eprintln(s: str) { std.sys.Stdio.eprintln("[$name] $s") }
    ..
}

layer Stamped: std.sys.Stdio needs { std.sys.Stdio, std.sys.Clock } {
    fn eprintln(s: str) { std.sys.Stdio.eprintln("${std.sys.Clock.now()} $s") }
    ..
}

test "the last wrapper runs first" {
    provide { std.sys.Clock.Fixed, std.sys.Stdio.Capture, Stamped, Tag("api") } {
        std.sys.Stdio.eprintln("saved")
        assert std.sys.Stdio.Capture.stderr_text()? == "0 [api] saved\n"
    }
    provide { std.sys.Clock.Fixed, std.sys.Stdio.Capture, Tag("api"), Stamped } {
        std.sys.Stdio.eprintln("saved")
        assert std.sys.Stdio.Capture.stderr_text()? == "[api] 0 saved\n"
    }
}
```

`Stamped` shows that a wrapper can need other services too, here the clock.

The base layer, `std.sys.Stdio.Capture` in this test, always goes at the bottom. It doesn't matter where you list it.

Up to 0.0.20, bare names like `Stamped` stacked in a fixed order that ignored the order you wrote. If you relied on that order, check your `provide` lists.

### When a wrapper is refused

| You wrote | Error | Fix |
|---|---|---|
| Some of the operations, with no `..` | `layer_service_mismatch`: `layer is missing required op` | Add `..` at the end of the layer |
| `..`, but the service isn't in the layer's `needs` | `layer_service_mismatch` | Add `needs { S }`, where `S` is the service you're wrapping |
| `..` in a layer that provides two services | `layer_service_mismatch` | Write one layer for each service |
| A wrapper with nothing underneath | `missing_provider` | Put a base layer in the same `provide`, or list the service in the function's `needs` |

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

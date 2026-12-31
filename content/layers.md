---
title: Layers in depth
description: A layer is one implementation of a service; a provide block chooses which one your code gets. Layers can keep state and wrap other layers.
---

A [service](effects) is a set of operations, like `Notes.save`, that a function can call once it lists the service in `needs`. A layer is one implementation of a service.

A `Notes` service might have one layer that keeps notes in memory and another that keeps them in a database. The code that saves a note is the same for both.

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

## Mutable state in a layer

An operation sees the layer's `let` fields through a shared view, so `n += 1` on a plain `let n: u64` field is refused with `cannot_mutate_immutable_borrow`. For a small value, such as a counter, a simulated clock or the seed of a random number generator, keep it in a `std.cell.Cell<T>`:

| Method | What it does |
|---|---|
| `get` | Returns a copy of the value. |
| `set(x)` | Stores a new value. |
| `replace(x)` | Stores a new value and returns the old one. |

A `Cell` takes no lock. It only holds values that copy as plain bits, such as numbers and `bool`.

```blood
pub service Ids { fn next() -> u64; }

pub layer Ids.Counter(start: u64): Ids {
    let n: std.cell.Cell<u64> = std.cell.Cell.new(start)
    fn next() -> u64 { n.replace(n.get() + 1) }
}

test "a counting layer" {
    provide { Ids.Counter(100) } {
        assert Ids.next() == 100
        assert Ids.next() == 101
    }
    provide { Ids.Counter(100) } { assert Ids.next() == 100 }
}
```

Each `provide` builds a new layer, so the second block starts counting from 100 again.

A `Cell` works only in one thread. If the service is marked `shareable`, worker threads may call the layer at the same time, and a `Cell` field is refused with `layer_service_mismatch`. Use a `Mutex`, as in [State in a layer](#state-in-a-layer), or a `std.sync.Atomic` there instead:

```blood refused=layer_service_mismatch
pub shareable service Hits { fn bump() -> u64; }

pub layer Hits.Counter: Hits {
    let n: std.cell.Cell<u64> = std.cell.Cell.new(0)
    fn bump() -> u64 { n.replace(n.get() + 1) + 1 }
}

test "count hits" {
    provide { Hits.Counter } { assert Hits.bump() == 1 }
}
```

## Parameters, setup and cleanup

A layer can take parameters, like a function. It takes each one by `view` or by `move`. A `mut` parameter is refused with `layer_captures_borrow`, because the layer could outlive what it borrowed. For state the layer changes, use a `Mutex` as `Notes.Memory` does.

The `let`, `defer` and `errdefer` lines in a layer are its steps. They run in the order you wrote them when the `provide` block starts. When the block ends, the layer is dropped and its `defer` steps run. Each step is one direct call, such as `let pool: Pool = open_pool(n)?` or `defer close_pool(move pool)`, and a `let` step needs its type written out.

Within one `provide`, a layer is built after the layers it needs and dropped before them. Here `Cache.OnDb` needs `Db`, so `Db.Logged` opens first and closes last, whatever order the list is in:

```blood
pub service Db { fn query(q: str) -> str; }
pub service Cache { fn get(k: str) -> str; }

pub layer Db.Logged(name: str): Db needs { std.sys.Stdio } {
    let label: str = open(name)
    defer close(label)
    fn query(q: str) -> str { "$label:$q" }
}

pub layer Cache.OnDb: Cache needs { Db, std.sys.Stdio } {
    let label: str = open("cache")
    defer close(label)
    fn get(k: str) -> str { Db.query(k) }
}

priv fn open(name: str) -> str needs { std.sys.Stdio } {
    std.sys.Stdio.eprintln("open $name")
    name.clone()
}

priv fn close(name: str) needs { std.sys.Stdio } {
    std.sys.Stdio.eprintln("close $name")
}

test "layers open in order and close in reverse" {
    provide { std.sys.Stdio.Capture } {
        let v = provide { Cache.OnDb, Db.Logged("db") } {
            std.sys.Stdio.eprintln("body")
            Cache.get("k")
        }
        assert v == "db:k"
        assert std.sys.Stdio.Capture.stderr_text()? == "open db\nopen cache\nbody\nclose cache\nclose db\n"
    }
}
```

<figure class="ov ov-life" aria-label="Db.Logged opens, then Cache.OnDb opens, the body runs, then Cache.OnDb closes and Db.Logged closes">
<ol><li><b>open db</b><span><code>Db.Logged</code> has no layer to wait for</span></li><li><b>open cache</b><span><code>Cache.OnDb</code> needs <code>Db</code></span></li><li class="hot"><b>body</b><span>The code inside the block</span></li><li><b>close cache</b><span>Dropped first</span></li><li><b>close db</b><span>Dropped last</span></li></ol>
</figure>

The test also shows that a `provide` block has a value: it's the value of the block's last line, here `Cache.get("k")`.

### Layers that can fail while they're built

A layer that can fail during setup lists the errors after its services, as in `fails { BadKey }`. The failure surfaces at the `provide`, so you handle it there like any other:

```blood
pub struct BadKey {}

pub service Store { fn get(key: str) -> str; }

pub layer Store.Remote(key: str): Store fails { BadKey } {
    let token: str = check_key(key)?
    fn get(k: str) -> str { "$token:$k" }
}

priv fn check_key(key: str) -> str fails { BadKey } {
    if key.is_empty() { fail BadKey {} }
    key.clone()
}

test "a layer that fails to build" {
    let r = try { provide { Store.Remote("") } { Store.get("a") } } catch { BadKey {} => "bad key" }
    assert r == "bad key"
    let s = try { provide { Store.Remote("t") } { Store.get("a") } } catch { BadKey {} => "bad key" }
    assert s == "t:a"
}
```

An `errdefer` step runs only when something after it fails: a later step, or the code inside the block. Use it to undo a half-finished setup. It can't fail itself.

Here is a real layer, the in-memory SQLite one from `pkg/sql`. It can fail with `sql.Error` while it opens the pool, and it closes the pool when the block ends:

```blood show
pub layer Memory: sql.Db, Sqlite needs { std.sys.Clock } fails { sql.Error } {
    let pool: Pool = mem_pool_open(DEFAULT_BUSY_TIMEOUT_MS)?
    defer mem_pool_close(move pool)
    fn dialect() -> sql.Dialect { .Sqlite }
    ...
}
```

### Operations that fail

A service operation lists its errors like a function does. A layer may leave some of them out, when it can't fail that way, but callers still go by the service's list. Code that calls `Store.get` has to handle `Down` here, even inside a `provide` of `Store.Fixed`, which never fails:

```blood
pub struct Down {}

pub service Store { fn get(key: str) -> str fails { Down }; }

pub layer Store.Fixed: Store {
    fn get(key: str) -> str { "v:$key" }
}

test "callers see the service's fails list" {
    provide { Store.Fixed } {
        assert Store.get("a")? == "v:a"
    }
}
```

## One layer for several services

A layer can implement more than one service. `Both` below provides `AB` and `C`. To take only some of them, write `Service = Layer`. Here `AB` comes from `Both` and `C` from `C.Ten`:

```blood
pub service AB { fn a() -> u64; fn b() -> u64; }
pub service C { fn c() -> u64; }

pub layer Both: AB, C {
    fn a() -> u64 { 1 }
    fn b() -> u64 { 2 }
    fn c() -> u64 { 3 }
}

pub layer C.Ten: C { fn c() -> u64 { 10 } }

test "pick a service from a layer" {
    provide { Both } { assert AB.a() + C.c() == 4 }
    provide { AB = Both, C.Ten } { assert AB.a() + C.c() == 11 }
}
```

Writing `provide { Both, C.Ten }` would give `C` twice, which is refused with `ambiguous_provider`.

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

<figure class="ov ov-stack" aria-label="The call goes from main through Tag db, then Tag api, to the real standard error">
<ol><li class="top"><code>eprintln("connected")</code><span>The call in <code>main</code></span></li><li><code>Tag("db")</code><span>Listed last, so it runs first: <code>[db] connected</code></span></li><li><code>Tag("api")</code><span><code>[api] [db] connected</code></span></li><li class="base"><code>std.sys.SystemStdio</code><span>The base layer from <code>main</code>'s <code>needs</code> writes the line</span></li></ol>
</figure>

The `..` also passes on operations that have a default body in the service. If the base layer has its own version of one, calls reach that version, and the default doesn't apply.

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

Blood's own packages come with wrappers for common jobs:

| Wrapper | What it does |
|---|---|
| [`log.With`](logging#sinks-and-filters) | Adds fields to every `std.Log` event. |
| [`http.Client.Bearer`](http#calling-other-apis) | Adds a token to every request. |
| [`sql.ReadOnly`](sql#batches-and-middleware) | Refuses `exec` calls instead of passing them on. |
| `std.sys.Env.Overlay(patch)` | Wraps `std.sys.Env` to set or hide a few variables and reads the rest from the layer underneath. It's in `std`. |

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
| A recursive function wraps the service again on every call | `provider_cycle` |

To take one service from a layer that provides several, write `Service = Layer`, as in [One layer for several services](#one-layer-for-several-services).

The last row catches a stack that would grow without limit. Each call to `count` below would add another `Io.Add` on top of the last one:

```blood refused=provider_cycle
pub service Io { fn put(x: u64) -> u64; }
pub layer Io.Live: Io { fn put(x: u64) -> u64 { x } }
pub layer Io.Add(n: u64): Io needs { Io } { fn put(x: u64) -> u64 { Io.put(x + n) } }

fn count(n: u64) -> u64 needs { Io } {
    if n == 0 { return Io.put(0) }
    provide { Io.Add(n) } { count(n - 1) }
}

test "wrap on every call" {
    provide { Io.Live } { assert count(3) == 6 }
}
```

Pass the running total as a parameter instead.

## Where provide is allowed

Only `main` and tests provide the system's services, such as the file system and the network. Any other function can provide one only if that service is already in its own `needs`. Otherwise the checker refuses it with `service_wiring`.

Without this rule, a function could provide the file system to itself and use the disk without listing it in `needs`.

Any function may write `provide { std.mem.Arena }`, because an [arena](memory#arenas) only hands out memory.

## Services that cross threads

Worker threads in a pool can use a service that's marked `shareable`, and most `std.sys` services are. [Data-parallel workers](parallelism) can't use any other kind.

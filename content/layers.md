---
title: Writing layers
description: A layer is one implementation of a service. It can keep state, take parameters, and open and close resources with its provide block.
---

A [service](effects) lists operations, and a layer gives them bodies. A small layer is only a few functions. Bigger layers keep state, or open a connection when their `provide` block starts and close it when the block ends.

## State in a layer

A layer keeps state in `let` fields. The state lives as long as the `provide` block that built the layer. Here is the notes app's in-memory layer again, with a `count` operation added:

```blood
@derive(Show)
pub struct NotFound { id: u64 }

pub service Notes {
    fn add(text: str) -> u64;
    fn get(id: u64) -> str fails { NotFound };
    fn count() -> u64;
}

pub layer Notes.Memory: Notes {
    let items: Mutex<Vec<str>> = Mutex.new([])
    fn add(text: str) -> u64 { items.with { mut v => v.push(text.clone()); v.len() - 1 } }
    fn get(id: u64) -> str fails { NotFound } {
        items.with { mut v => v.get_cloned(id) } ?? fail NotFound { id }
    }
    fn count() -> u64 { items.with { mut v => v.len() } }
}

test "memory notes" {
    provide { Notes.Memory } {
        let id = Notes.add("buy milk")
        assert Notes.get(id)? == "buy milk"
        assert Notes.count() == 1
    }
    provide { Notes.Memory } { assert Notes.count() == 0 }
}
```

An operation sees the layer's fields through a shared view, so it can read them but not assign to them. To change a field, keep it behind a `Mutex` (or another `std.sync` type) and change it inside `with`. Each `provide` builds a new layer, so the second block starts with no notes.

## Mutable state in a layer

Because operations see fields through a shared view, `n += 1` on a plain `let n: u64` field is refused with `cannot_mutate_immutable_borrow`. For a small value, such as a counter, a simulated clock or the seed of a random number generator, keep it in a `std.cell.Cell<T>`:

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

A `Cell` works only in one thread, so a layer of a `shareable` service can't have one. [Callbacks and threads](effects-callbacks#services-that-cross-threads) shows what to use there.

| The state | Keep it in |
|---|---|
| A list, a map or a string | `Mutex<T>`, changed inside `with` |
| A number or a `bool`, in a service only one thread uses | `std.cell.Cell<T>` |
| A number in a `shareable` service | `std.sync.Atomic<T>` |
| A value set once when the layer is built | A plain `let` field |

## Parameters, setup and cleanup

A layer can take parameters, like a function. It takes each one by `view` or by `move`.

A `mut` parameter is refused with `layer_captures_borrow`, because the layer could outlive what it borrowed. For state the layer changes, use a `Mutex` as `Notes.Memory` does.

The `let`, `defer` and `errdefer` lines in a layer are its steps. They run in the order you wrote them when the `provide` block starts. When the block ends, the layer is dropped and its `defer` steps run.

Each step is one direct call, such as `let pool: Pool = open_pool(n)?` or `defer close_pool(move pool)`. A `let` step needs its type written out.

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

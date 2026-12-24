---
title: What's in std
description: The parts of Blood's standard library you use every day, followed by a list of every module.
---

## Names in scope

Blood has no imports. Besides built-in types such as `str`, `bool` and the numbers, a handful of names are in scope everywhere: `Vec`, `Map`, `Set`, `Option`, `Result`, `Ordering`, `NotFound`, `Mutex`, and traits such as `Eq`, `Ord`, `Hash` and `Copy`. Everything else you write with its full path, such as `std.text.join` or `std.sys.Fs.read_text`, so you can tell where a name comes from without scrolling up, and so can a coding agent.

To see what a module has:

```sh
blood map --sig 'std.text.*'
blood show --docs std.path.join
```

Parameters borrow unless the signature says `mut` or `move`. Functions that can fail say so with `fails`, and functions that touch the outside world say so with `needs`.

## Text

```blood
test "everyday text" {
    let line = "  name = blood  "
    let parts = line.trim().split(" = ")
    assert parts.len() == 2
    assert parts[1] == "blood"
    assert std.text.join(parts, ":") == "name:blood"
    assert line.contains("blood") && !line.starts_with("name")
    let n = std.num.parse_u64("42")?
    assert "$n items" == "42 items"
}
```

| Call | Returns |
|---|---|
| `s.len()`, `s.is_empty()`, `s.byte(i)` | Length in bytes; empty check; one byte |
| `s.contains(t)`, `starts_with`, `ends_with` | `bool` |
| `s.find(t)` | The byte offset; fails with `NotFound` |
| `s.trim()`, `s.split(sep)`, `s.lines()`, `s.replace(a, b)` | New owned values |
| `s[a..b]` | A view; traps if it cuts a UTF-8 character |
| `s.chars()` | Code points, for `for c in ...` |
| `std.text.join(parts, sep)` | `str` |
| `std.text.from_utf8(bytes)` | `str`; fails with `Malformed` |
| `std.num.parse_u64(s)`, `parse_i64`, `parse_f64` | Numbers; fail with `Malformed`, and the integer ones also with `Overflow` |

`str` holds up to 23 bytes inline without allocating. For building large output, use `std.bytes.Bytes`, covered in [Text and bytes](text-bytes).

## Collections

```blood
test "vectors and maps" {
    let xs: Vec<u64> = [5, 3, 9]
    xs.push(1)
    xs.sort()
    assert xs[0] == 1 && xs.len() == 4

    let ages: Map<str, u64> = Map.new()
    ages.insert("ada", 36)
    ages.insert("bo", 7)
    assert ages.contains("ada")
    let bo = ages.lookup("bo") ?? 0
    assert bo == 7
}
```

| Type | Notes |
|---|---|
| `Vec<T>` | Growable array. `v[i]` traps out of bounds; `v.get_view(i)` returns an `Option` without copying |
| `Map<K, V>`, `Set<T>` | Hash map and set. They keep insertion order until you remove something |
| `std.OrderedMap<K, V>` | Keeps insertion order through removals |
| `std.SecureMap<K, V>` | Seeded SipHash. Use it for keys from users or the network |
| `std.VecDeque<T>` | A ring buffer for queues |
| `std.SlotMap<T>` | Values behind keys it hands out. A removed value's key stops matching |
| `std.BTreeMap`, `std.BinaryHeap`, `std.arena.Arena`, `@derive(std.SoA)` | Ordered maps, priority queues, tables indexed by typed IDs, struct-of-arrays |

`Map` and `Set` hash without a random seed, so they're fast and deterministic but [not safe against chosen keys](defaults#maps).

`std.SlotMap` is new in 0.0.21. `insert` returns a `SlotMap.Key<T>`, and a lookup is two array reads with no hashing. Each key carries a generation, so after `remove` the old key finds nothing, even when a new value reuses the slot. Use it for things you add and remove while other code holds on to them, such as connections or timers. `key.raw()` turns a key into one `u64` for a poll token or a timer payload, and `SlotMap.Key.from_raw` turns it back. Raw words are easy to guess, so a word that comes from a peer is input to check, not proof of access. Use `std.arena.Arena` when nothing is ever removed.

```blood
test "slot map keys go stale" {
    let conns: std.SlotMap<str> = std.SlotMap.new<str>()
    let a = conns.insert("ada")
    let b = conns.insert("bo")
    assert conns.remove(a) == .Some("ada")
    let c = conns.insert("cy")
    assert conns.get_view(a) is .None
    assert c != a && conns.len() == 2
    assert std.SlotMap.Key.from_raw<str>(b.raw()) == .Some(b)
}
```

A removal moves the last value into the gap, so it changes the order of `values_view()` but never a key.

## JSON

```blood
@derive(std.Json, Eq, Show)
pub struct Point { x: i64, y: i64 }

test "json round trip" {
    let text = std.json.encode(Point { x: 1, y: -2 })
    assert text == r#"{"x":1,"y":-2}"#
    let back: Point = std.json.decode<Point>(text)?
    assert back == Point { x: 1, y: -2 }
}
```

`std.json.Cursor` reads fields from a document without decoding all of it, and `std.json.format_pretty` indents. Decoding fails with `std.json.Bad`.

## Files, processes and the outside world

Files, processes and the rest of the outside world are reached through [services](effects), so a function lists the ones it uses in `needs` and `main` provides them all with `std.sys.Host`:

| Service | Has |
|---|---|
| `std.sys.Fs` | `read_text`, `read`, `write`, `list`, `exists`, `make_dir_all`, `open`; and `std.sys.write_text` |
| `std.sys.Stdio` | `read_in`, `write_out`, `eprintln` |
| `std.sys.Env` | `var(name)`, `arg(i)`; and `std.os.args()` |
| `std.sys.Clock` | Wall and monotonic time |
| `std.sys.Random` | Random bytes and numbers |
| `std.sys.Net` | TCP and UDP sockets, DNS |
| `std.sys.Process` | Run programs and read their output |
| `std.Log` | Structured logging |

Each has [test layers](testing#test-layers) that stay in memory: `std.sys.MemFs`, `Clock.Test`, `Stdio.Capture`, `Env.Test`, `Random.Fixed`.

## Picking a fast path for the CPU

`std.cpu`, new in 0.0.21, asks whether the running machine supports AVX-512, so you can pick a faster code path: `has_avx512_v4()` for the x86-64-v4 base, and `has_avx512_vnni()`, `has_avx512_vbmi2()` and `has_avx512_bitalg()` for the extensions. Each returns `false` where the code can't run safely: on other architectures, on macOS x86-64, in builds that target a baseline CPU or turn the feature off, in the VM and on the direct native backend. Because the answer depends on the machine, a `const` initializer or compile-time code such as a deriver can't call them.

```blood
test "the extensions include the base" {
    if std.cpu.has_avx512_vnni() { assert std.cpu.has_avx512_v4() }
}
```

## Beside std

Two libraries ship with `std` under their own paths: `cli`, which builds [command-line apps](command-line-apps), and `bind.Pack`, a compact positional codec for caches and handoffs inside one build.

`blood guide std` prints a one-screen card of the everyday signatures.

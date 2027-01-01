---
title: What's in std
description: The standard library comes with the compiler, so there's nothing to add to your manifest.
---

Run `blood guide std` for a one-screen card of the everyday signatures.

## Names in scope

Blood has no imports. Besides built-in types such as `str`, `bool` and the numbers, a handful of names are in scope everywhere: `Vec`, `Map`, `Set`, `Option`, `Result`, `Ordering`, `NotFound`, `Mutex`, and traits such as `Eq`, `Ord`, `Hash` and `Copy`. Everything else is written with its full path, such as `std.text.join` or `std.sys.Fs.read_text`.

To see what a module has:

```sh
blood map --sig 'std.text.*'
blood show --docs std.path.join
```

When you read a signature, a parameter without `mut` or `move` is borrowed, so the value stays yours after the call. `fails` lists the errors the function can fail with. `needs` lists the services it uses; `std.sys.Fs`, for example, is the one for files.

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

A `str` of up to 23 bytes is stored inline, with no allocation. To build large output, use `std.bytes.Bytes` instead ([Strings](strings#building-text-fast) explains it).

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

`Map` and `Set` hash without a random seed. That keeps them fast and their behavior the same on every run, but they [aren't safe against keys an attacker chooses](types#securemap).

`std.SlotMap` is new in 0.0.21. Use it for things you add and remove while other code holds on to them, such as connections or timers. When you never remove anything, use `std.arena.Arena` instead.

`insert` returns a `SlotMap.Key<T>`, and looking one up takes two array reads with no hashing. Each key also carries a generation. Once you `remove` a value, its old key finds nothing, even after a new value reuses the slot.

If you need to pass a key as a number (for a poll token or a timer payload), `key.raw()` turns it into one `u64`. `SlotMap.Key.from_raw` turns it back.

> [!WARNING]
> Raw numbers are easy to guess. Check one that comes from a peer like any other input: having it doesn't mean the peer may use that slot.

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

When you remove a value, the last value moves into the gap. That changes the order of `values_view()`. It never changes a key.

## JSON

`@derive(std.Json)` gives a type a JSON form, and `std.json.encode` and `std.json.decode` convert it. A failed decode gives `std.json.Bad`.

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

For JSON without a fixed shape, big documents, streams and pretty printing, see [JSON](json).

## Files, processes and other services

A [service](effects) is a set of operations, such as file access, that a function must list in `needs` before it can use them. In `main`, `std.sys.Host` provides all of these at once:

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

Each also has [test layers](testing#test-layers), versions for tests that keep everything in memory: `std.sys.MemFs`, `Clock.Test`, `Stdio.Capture`, `Env.Test`, `Random.Fixed`.

## CPU feature detection

`std.cpu`, new in 0.0.21, tells you whether the machine your program is running on supports AVX-512 or AES instructions. Use it to pick a faster code path.

| Function | Checks for |
|---|---|
| `has_avx512_v4()` | The x86-64-v4 base. |
| `has_avx512_vnni()`, `has_avx512_vbmi()`, `has_avx512_vbmi2()`, `has_avx512_bitalg()` | The AVX-512 extensions. |
| `has_aes()` | AES-NI. |
| `has_vaes()` | 256-bit VAES, which doesn't need AVX-512. For the 512-bit form, check `has_avx512_v4() && has_vaes()`. |

Each returns `false` wherever the code can't run safely:

- on other architectures, and on macOS x86-64
- in builds that target a baseline CPU or turn the feature off
- in the VM and the direct native backend

The result depends on the machine, so compile-time code can't call these functions. That includes a `const` initializer and a deriver.

```blood
test "the extensions include the base" {
    if std.cpu.has_avx512_vnni() { assert std.cpu.has_avx512_v4() }
}
```

## cli and bind

Two libraries come with `std` but live under their own paths. `cli` builds [command-line apps](command-line-apps). `bind.Pack` is a compact codec that stores fields by position, meant for caches and handoffs inside one build.

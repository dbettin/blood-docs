---
title: Standard library
description: What's in std, what's in scope without a path, and the everyday signatures for text, collections, JSON, files and paths.
---

## Full paths, a small prelude

Blood has no imports. Besides built-in types such as `str`, `bool` and the numbers, a handful of names are in scope everywhere: `Vec`, `Map`, `Set`, `Option`, `Result`, `Ordering`, `NotFound`, `Mutex`, and traits such as `Eq`, `Ord`, `Hash` and `Copy`. Everything else you write with its full path, such as `std.text.join` or `std.sys.Fs.read_text`. A reader never has to scroll up to learn where a name came from, and neither does an agent.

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
| `std.num.parse_u64(s)`, `parse_i64`, `parse_f64` | Numbers; fail with `Malformed` or `Overflow` |

`str` holds up to 23 bytes inline without allocating. For building large output, use `std.bytes.Bytes`. See [Text and bytes](text-bytes).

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
| `std.btree`, `std.heap`, `std.slot_map`, `std.soa` | Ordered trees, priority queues, stable handles, struct-of-arrays |

`Map` and `Set` hash without a random seed, so they're fast and deterministic but not safe against chosen keys. See [Defaults](defaults#maps).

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

These are [services](effects). A function lists the ones it uses in `needs`, and `main` provides them all with `std.sys.Host`:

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

Each has test layers that stay in memory: `std.sys.MemFs`, `Clock.Test`, `Stdio.Capture`, `Env.Test`, `Random.Fixed`. See [Testing](testing#replace-the-outside-world).

## The rest of std

| Area | Modules |
|---|---|
| Text and encodings | `std.text`, `std.unicode`, `std.utf16`, `std.enc` (hex, base32, base64), `std.url`, `std.mime`, `std.uuid`, `std.parse` |
| Bytes | `std.bytes` (`Bytes`, `Reader`, `Writer`), `std.buf`, `std.bits` |
| Numbers | `std.num`, `std.math`, `std.bigint`, `std.rand` |
| Paths and time | `std.path`, `std.time` |
| Compression | `std.compress.gzip`, `.deflate`, `.zstd` |
| Hashing and crypto | `std.hash` (fast hashes, CRC-32, BLAKE3), `std.crypto` (SHA-2, AES-GCM, ChaCha20, Ed25519 and more; unaudited) |
| Concurrency | `std.tasks`, `std.sync` (`Shared`, `Mutex`, `Channel`, atomics), `std.sim` (deterministic simulation) |
| Memory | `std.mem` (`Arena`, `take`, `replace`, `size_of`) |
| Performance | `std.perf` (clock, allocation counters, `Bencher`), `std.simd` |
| Testing | `std.r#test` (`TempDir`, `MemFs`), `std.Tape` (generated input) |
| Command lines | `std.cli`, with `@derive(cli.Command)` |
| C and the OS | `std.ffi`, `std.os` |

`blood guide std` prints a one-screen card of the everyday signatures, kept in sync with the compiler. The [Std reference](std-reference) lists every public item, 6,241 of them, with signatures and docs.

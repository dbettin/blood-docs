---
title: Memory
description: Blood frees a value when its owner goes away, and an arena frees many at once.
---

## When memory is freed

The compiler decides where each value is freed, based on where its [owner](ownership) goes away. There's no garbage collector.

Ordinary values aren't reference counted or copied on write either. If your program copies something on the heap, there's a `.clone()` in the code that does it.

Reference counts exist only in the types built for sharing between threads: `Shared<T>`, `Channel<T>`, `Sink<T>` and `std.sys.Waker`.

## Layout

On 64-bit targets:

| Type | Size | Notes |
|---|---|---|
| `buf<T>` | 24 bytes | `{ ptr, len, cap }`, the storage under `Vec` |
| `Vec<T>` | 24 bytes | One `buf` |
| `str` | 24 bytes | Up to 23 bytes stored inline, with no allocation |
| `Box<T>` | 8 bytes | One value on the heap, with one owner. `Option<Box<T>>` is 8 bytes too. |

`Box<T>` is one pointer, so it's 4 bytes on 32-bit targets. Up to 0.0.20 it was 24 bytes.

Each cell of a recursive enum has one owner and no header. `.clone()` deep-copies them without recursion, so a deep tree can't overflow the stack. Static text and borrowed text are never freed in place.

```blood
test "sizes" {
    assert std.mem.size_of<Vec<u64>>() == 24
    assert std.mem.size_of<str>() == 24
    assert std.mem.size_of<Box<u64>>() == 8
    assert std.mem.size_of<Option<Box<u64>>>() == 8
}
```

## Arenas

An arena hands out memory from one large chunk and frees all of it at once. Write `provide { std.mem.Arena }` to set one up for a block of code. Slices you make inside that block can't leave it:

```blood
pub fn sum_of_doubles(n: u64) -> u64 {
    provide { std.mem.Arena } {
        let xs: [u64] = std.slice.new(n, 2)
        let t: u64 = 0
        for x in xs { t += x }
        t
    }
}

test "arena" { assert sum_of_doubles(5) == 10 }
```

`std.mem.Arena` is a [service](effects), like `std.sys.Fs` for files. It's the one service any function may provide without permission, since all it does is hand out memory. Arena memory doesn't count toward `@budget` limits.

## Stable keys with SlotMap

`std.SlotMap<T>` (new in 0.0.21) stores values under keys that it hands out. It suits values that come and go while other code refers to them by key, like connections or timers.

A lookup is two array reads. The values themselves sit next to each other, so walking them costs the same as walking a `Vec`.

```blood
test "slot map" {
    let m = std.SlotMap.new<str>()
    let a = m.insert("a")
    let b = m.insert("b")
    assert m.remove(a) is .Some("a")
    assert !m.contains(a)
    assert m.get_view(b) is .Some("b")
    let c = m.insert("c")
    assert c != a && m.len() == 2
}
```

When you remove a value, its key goes stale. A stale key never matches the value that later reuses its slot: `get_view` and `remove` return `.None` for it, and `update` fails with `NotFound`.

Removing moves the last value into the gap. That changes the order of `values_view()` but doesn't change any key.

If a key has to travel as a plain number (in a poll token or a timer payload), `key.raw()` turns it into a nonzero `u64`. `SlotMap.Key.from_raw(n)` turns it back. It gives `.None` for a number no map hands out.

> [!WARNING]
> Raw keys are easy to guess, so check one that comes from outside like any other input.

`into_values(move m)` ends the map and returns its values. A map of linear values has to end this way.

If you never remove anything, use an arena instead. If you already have a key for each value, use `Map`.

## Reusing buffers

`v.clear()` and `b.clear()` keep their capacity, so a loop can reuse one buffer:

```blood
test "reuse a buffer" {
    let out = std.bytes.Bytes.with_capacity(64)
    let total: u64 = 0
    for i in 0..3u64 {
        out.clear()
        out.push_str("line ")
        out.push_u64(i)
        total += out.len()
    }
    assert total == 18
}
```

`std.perf.heap_allocs()` and `std.perf.buffer_copies()` count the allocations and copies made on the current thread. A test can use them to assert that a [hot path](performance) allocates nothing.

## Sharing between threads

| Type | Use it for |
|---|---|
| `std.sync.Atomic<T>` | One integer or `bool` that threads update |
| `std.sync.Mutex<T>` | A value behind a lock, stored inline, no heap |
| `std.sync.Shared<T>` | One value owned by several threads, with an atomic count. Linear: each holder releases it. |
| `std.sync.Channel<T>` | Passing values from thread to thread |

`Shared<T>` is a [linear type](linear-types). Every holder has to release it exactly once, and if one doesn't, the build fails. The [Shared state](shared-state) page shows how to use each of these.

## The allocator

Each thread keeps the small blocks it frees and reuses them. It gives everything back when it exits.

| Block size | Where it goes |
|---|---|
| Up to 4 KiB | Per-thread free lists, holding at most about 202 KiB per thread |
| 32 and 64 bytes | 16 KiB slabs. After a burst, an ordinary thread keeps up to a quarter of its peak, within 4 to 64 MiB. A pool worker keeps 512 KiB between batches and 128 KiB when idle. |
| Larger | Straight to the system allocator |

These environment variables help find memory bugs:

| Variable | Effect |
|---|---|
| `BLOOD_RT_SCRUB=1` | Fills freed memory with `0xDD` and checks it before reuse |
| `BLOOD_RT_NOCACHE=1` | Sends every allocation to the system allocator, for ASan, `leaks` and Instruments. `--asan` turns it on for you on Linux and macOS. |
| `BLOOD_RT_GUARD=1` | Puts allocations next to guard pages |

`blood test` and `blood build` also accept `--asan`, `--tsan` and `--ubsan`.

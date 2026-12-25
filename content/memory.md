---
title: Memory
description: Blood frees a value when its owner goes away, and an arena frees many at once.
---

## When memory is freed

The compiler picks the point where each value is freed, based on where its [owner](ownership) goes away. There's no garbage collector, ordinary values aren't reference counted or copied on write, and if your program copies something on the heap you'll see a `.clone()` in the code that does it.

Reference counts exist only in the types built for sharing between threads, and their names tell you: `Shared<T>`, `Channel<T>`, `Sink<T>` and `std.sys.Waker`.

## Layout

On 64-bit targets:

| Type | Size | Notes |
|---|---|---|
| `buf<T>` | 24 bytes | `{ ptr, len, cap }`, the storage under `Vec` |
| `Vec<T>` | 24 bytes | One `buf` |
| `str` | 24 bytes | Up to 23 bytes stored inline, with no allocation |
| `Box<T>` | 8 bytes | One value on the heap, with one owner. `Option<Box<T>>` is 8 bytes too. |

`Box<T>` is one pointer, so it's 4 bytes on 32-bit targets. Up to 0.0.20 it was 24 bytes.

Recursive enum cells have no header and one owner each, and `.clone()` deep-copies them without recursion, so deep trees can't overflow the stack. Static text and borrowed text are never freed in place.

```blood
test "sizes" {
    assert std.mem.size_of<Vec<u64>>() == 24
    assert std.mem.size_of<str>() == 24
    assert std.mem.size_of<Box<u64>>() == 8
    assert std.mem.size_of<Option<Box<u64>>>() == 8
}
```

## Arenas

An arena hands out memory from one block and frees it all at once. `provide { std.mem.Arena }` sets one up for a block, and slices made inside can't leave it:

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

An arena is the one service that needs no permission, because it only hands out memory, so any function can provide one. Arena memory doesn't count toward `@budget` limits.

## Stable keys with SlotMap

`std.SlotMap<T>` (new in 0.0.21) stores values under keys it hands out. Use it when values come and go and other code holds on to them by key, such as connections or timers. Lookups are two array reads, and the values sit next to each other, so walking them costs the same as walking a `Vec`.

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

A removed value's key goes stale and never matches the value that later reuses its slot. `get_view` and `remove` return `.None` for a stale key, and `update` fails with `NotFound`. Removing moves the last value into the gap, so the order of `values_view()` changes but no key does. `key.raw()` turns a key into a nonzero `u64`, for a poll token or a timer payload, and `SlotMap.Key.from_raw(n)` turns it back, or gives `.None` for a word no map hands out. A raw word is easy to guess, so treat one that comes from outside as input to check.

`into_values(move m)` ends the map and returns its values, which is how a map of linear values ends. When nothing is ever removed, use an arena instead, and when you already have a key, use `Map`.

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

`std.perf.heap_allocs()` and `std.perf.buffer_copies()` count allocations and copies on the current thread, so a test can assert that a [hot path](performance) allocates nothing.

## Sharing between threads

| Type | Use it for |
|---|---|
| `std.sync.Atomic<T>` | One integer or `bool` that threads update |
| `std.sync.Mutex<T>` | A value behind a lock, stored inline, no heap |
| `std.sync.Shared<T>` | One value owned by several threads, with an atomic count. Linear: each holder releases it. |
| `std.sync.Channel<T>` | Passing values from thread to thread |

If you forget to release a `Shared<T>`, the build fails, since it's a [linear type](linear-types). The [channels and sync](channels-sync) page shows how to use each of these.

## The allocator

Each thread keeps freed small blocks and reuses them. After a burst, a thread keeps part of its peak, and it gives everything back when it exits. Larger blocks go to the system allocator.

Three variables help find memory bugs:

| Variable | Effect |
|---|---|
| `BLOOD_RT_SCRUB=1` | Fills freed memory with `0xDD` and checks it before reuse |
| `BLOOD_RT_NOCACHE=1` | Sends every allocation to the system allocator, for ASan, `leaks` and Instruments |
| `BLOOD_RT_GUARD=1` | Puts allocations next to guard pages |

`blood test` and `blood build` also accept `--asan`, `--tsan` and `--ubsan`.

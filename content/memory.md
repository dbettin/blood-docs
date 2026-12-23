---
title: Memory
description: How values are laid out, why nothing is reference counted behind your back, arenas, sharing between threads and the allocator.
---

## No garbage collector, no hidden counts

Blood frees memory when its owner goes away, at a point the compiler chose. There's no garbage collector, no hidden reference counting and no copy-on-write. If a line of code copies heap memory, you can see a `.clone()` in it.

Only the types built for sharing between threads count references, and they say so in their names: `Shared<T>`, `Channel<T>`, `Sink<T>` and `std.sys.Waker`.

## Layout

On 64-bit targets:

| Type | Size | Notes |
|---|---|---|
| `buf<T>` | 24 bytes | `{ ptr, len, cap }`, the storage under `Vec` |
| `Vec<T>` | 24 bytes | One `buf` |
| `str` | 24 bytes | Up to 23 bytes stored inline, with no allocation |
| `Box<T>` | 24 bytes | One value on the heap, with one owner |

Recursive enum cells have no header and one owner each. `.clone()` deep-copies them without recursion, so deep trees can't overflow the stack.

Static text and borrowed text are never freed in place.

```blood
test "sizes" {
    assert std.mem.size_of<Vec<u64>>() == 24
    assert std.mem.size_of<str>() == 24
    assert std.mem.size_of<Box<u64>>() == 24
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

Any function can provide an arena; it's the one service that needs no permission, because it only hands out memory. Arena memory doesn't count toward `@budget` limits.

## Reusing buffers

The cheapest allocation is the one you don't make again. `v.clear()` and `b.clear()` keep their capacity, so a loop can reuse one buffer:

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

`std.perf.heap_allocs()` and `std.perf.buffer_copies()` count allocations and copies on the current thread, so a test can assert a hot path allocates nothing. See [Performance](performance).

## Sharing between threads

| Type | Use it for |
|---|---|
| `std.sync.Atomic<T>` | One integer or `bool` that threads update |
| `std.sync.Mutex<T>` | A value behind a lock, stored inline, no heap |
| `std.sync.Shared<T>` | One value owned by several threads, with an atomic count. Linear: each holder releases it. |
| `std.sync.Channel<T>` | Passing values from thread to thread |

`Shared<T>` is linear, so a forgotten release is a compile error rather than a leak. See [Channels and sync](channels-sync).

## The allocator

Each thread keeps freed small blocks and reuses them. After a burst, a thread keeps part of its peak; a thread gives everything back when it exits. Larger blocks go to the system allocator.

Three variables help find memory bugs:

| Variable | Effect |
|---|---|
| `BLOOD_RT_SCRUB=1` | Fills freed memory with `0xDD` and checks it before reuse |
| `BLOOD_RT_NOCACHE=1` | Sends every allocation to the system allocator, for ASan, `leaks` and Instruments |
| `BLOOD_RT_GUARD=1` | Puts allocations next to guard pages |

`blood test` and `blood build` also accept `--asan`, `--tsan` and `--ubsan`.

---
title: Performance
description: Benchmarks with blood bench, profiling with blood profile, allocation budgets, and the habits that keep hot loops free of copies.
---

## Measure before you change anything

Run old and new code on the same machine, change one thing, and interleave the runs. Blood ships the tools for each question, so you rarely need anything outside the `blood` command.

| Question | Command |
|---|---|
| Where does my program spend its time? | `blood profile ENTRY --lines`, and `--callers NAME` for who calls a function |
| What does this function compile to? | `blood profile ENTRY --fn NAME --asm` |
| What allocates, and what's still live at exit? | `blood profile ENTRY --alloc`, `--heap-live` |
| Which bounds checks and traps are left? | `blood profile ENTRY --static` |
| Did it get slower? | `--save TAG` now, `--compare TAG` later. It exits 2 when instructions, allocations or copies go up |
| Which of two programs is faster? | `--against CMD` runs them in pairs |
| Which stage of the compiler is slow? | add `--self-profile` to any `blood` command |

## Benchmarks are functions

`blood bench` builds and runs every public function whose name starts with `bench_`. It takes one `mut b: std.perf.Bencher`, loops while `b.step()` says so, and returns a `u64` so the work can't be optimized away.

```blood
pub fn bench_sum(mut b: std.perf.Bencher) -> u64 {
    let acc: u64 = 0u64
    while b.step() {
        acc = acc.wrapping_add(1u64)
    }
    acc
}
```

```sh
blood bench                     # every bench_ function
blood bench -k sum --samples 50
blood bench --save before       # keep this run
blood bench --compare before    # and compare a later one against it
```

A benchmark can't have `needs`, `fails`, `requires` or type parameters. Keep the measured work inside the `while` loop.

## Count allocations in a test

Inside a program, `std.perf.now_ns()` reads a fast clock, and `std.perf.heap_allocs()` counts allocations on the current thread. Warm the code up once, then check that a second run allocates nothing:

```blood
fn total(xs: [u64]) -> u64 {
    let sum: u64 = 0
    for x in xs { sum = sum + x }
    sum
}

test "summing allocates nothing" {
    let xs: Vec<u64> = [1, 2, 3, 4]
    let _ = total(xs)
    let before = std.perf.heap_allocs()
    let n = total(xs)
    assert std.perf.heap_allocs() == before
    assert n == 10
}
```

`@budget` does the same thing as an attribute. It stops the program with `heap_budget_exceeded` at the allocation that broke the limit, so the trap points at the culprit. A budget keeps a function from being inlined, so put it on a small test wrapper, not on the hot function itself. See [Testing](testing#budgets-in-tests).

## Release builds still check overflow

`blood build` keeps overflow checks in release builds. Arithmetic that overflows traps with `integer_overflow` instead of wrapping silently. When you compare Blood with another language, give the rival the same checks (for Rust, `rustc -O -C overflow-checks=yes`) and the same CPU target.

When wrapping is what you want, say so per function:

```blood
@overflow(wrap)
fn hash_step(h: u64, b: u8) -> u64 {
    h * 1099511628211 + b.to_u64()
}

test "wrapping hash step" {
    let h = hash_step(18446744073709551615, 1)
    assert h != 0
}
```

`@overflow(wrap)` wraps `+`, `-`, `*` and unary `-`, and masks shift counts. Dividing by zero still traps.

## Build flags worth trying

| Flag | Effect |
|---|---|
| `--opt 3` | More optimization |
| `--lto thin` | Link-time optimization across packages |
| `--pgo generate`, then `--pgo use=merged.profdata` | Profile-guided optimization. Collect the profile again after real changes |
| `BLOOD_CPU=x86-64-v4` | Target a newer CPU (AVX-512). The default is AVX2 |
| `BLOOD_THREADS=N` | Width of the task pool |

## Habits that avoid hidden copies

Blood never copies behind your back with reference counts or copy-on-write, but some calls clone because their signatures say they return an owned value. The common ones:

| This clones | This borrows |
|---|---|
| `v.get(i)` | `v[i]` or `v.get_view(i)` |
| `m.get(k)` | `m.get_view(k)` |
| `Vec.slice(v, a, b)` | `v.view_of()[a..b]` |
| `Vec.append_cloned(mut v, more)` | `append_move(mut v, move more)` |

Other habits that pay off:

- Reuse buffers. `v.clear()` keeps its capacity; `Vec.with_capacity<T>(n)` sizes it once.
- Build output in a `std.bytes.Bytes` with `push_str`, `push_bytes` and `push_u64`, and copy runs with `push_bytes(d[a..b])` instead of byte by byte.
- Don't call `v.remove(0)` in a loop. Each call shifts the rest. Use `std.VecDeque`, a cursor, or reverse once and `pop`.
- Move big buffers instead of cloning them, and sort once at the end instead of inside the loop.

## SIMD without unsafe

Safe Blood code can compare 32 bytes at a time. `std.simd.u8x32.load` is bounds-checked like any index, but the loop condition `pos + 32 <= data.len()` already proves the load stays inside the slice, so a release build drops the extra check:

```blood
fn has_byte(data: [u8], b: u8) -> bool {
    let needle = std.simd.u8x32.splat(b)
    let pos: u64 = 0
    while pos + 32 <= data.len() {
        let block = std.simd.u8x32.load(data, pos)
        if (block == needle).any() { return true }
        pos += 32
    }
    data[pos..].any { byte => byte == b }
}

test "finds a byte in the tail and in a full block" {
    let text = "the loop compares 32 bytes at a time, then checks the remaining bytes."
    assert has_byte(text, 98)
    assert !has_byte(text, 90)
}
```

There's no `unsafe` keyword to reach for. `blood profile ENTRY --static` lists the bounds checks and traps that survived optimization, and `--prove` counts the ones the compiler removed, so you can see whether a hot loop kept any. Blood's WebAssembly benchmark module, which beats Rust's on size, contains no unsafe code.

## SIMD and parallel loops

`std.simd` has fixed-width vectors such as `u8x32` with `load_slice` and `store_slice`. For data-parallel loops, `std.tasks.par_for_chunks_mut` splits a slice across the task pool (see [Parallelism](parallelism)). Pad atomics that different threads write with `std.sync.CachePadded<T>` so they don't share a cache line.

For how all this plays out against Rust and C, see the [benchmarks](benchmarks).

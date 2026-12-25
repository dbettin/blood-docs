---
title: Performance
description: Run blood profile before you change anything, because it shows which lines take the time.
---

## Measure before you change anything

Run old and new code on the same machine, change one thing at a time, and interleave the runs. Most of what you'll want to know, `blood` can tell you directly:

| Question | Command |
|---|---|
| Where does my program spend its time? | `blood profile ENTRY --lines`, and `--callers NAME` for who calls a function |
| What does this function compile to? | `blood profile ENTRY --fn NAME --asm` |
| What allocates, and what's still live at exit? | `blood profile ENTRY --alloc`, `--heap-live` |
| Which bounds checks and traps are left? | `blood profile ENTRY --static` |
| Did it get slower? | `--save TAG` now, `--compare TAG` later. It exits 2 when instructions, allocations or copies go up |
| Which of two programs is faster? | `--against CMD` runs them in pairs (`--runs` even, 6 or more) |
| How many checks did the compiler remove? | `blood profile ENTRY --prove` |
| What runs most in a PGO profile? | `blood profile --profdata PATH` (counts, not time) |
| Which stage of the compiler is slow? | add `--self-profile` to any `blood` command |

`blood profile` also compares the program's stdout across runs, rival programs and saved baselines, so add `--no-checksum` if your output changes from run to run.

## Writing benchmarks

`blood bench` builds and runs every public function whose name starts with `bench_`. Each one takes a single `mut b: std.perf.Bencher`, loops while `b.step()` says so, and returns a `u64` so the work can't be optimized away.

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

Keep the measured work inside the `while` loop. A benchmark can't have `needs`, `fails`, `requires` or type parameters, and if any benchmark `blood bench` selects declares `needs`, it runs none of them and exits 1, naming the function (`unsupported_service_needs` with `--json`). Provide an in-memory layer inside the body instead, or measure host services from `main` or a test.

## Count allocations in a test

Inside a program, `std.perf.now_ns()` reads a fast clock, and `std.perf.heap_allocs()`, `heap_bytes()` and `buffer_copies()` count allocations, bytes allocated and buffer copies on the current thread, so in parallel code you check inside each worker. `x.black_box()` keeps a number or `bool` from being optimized away. To test that a hot path doesn't allocate, warm the code up once, then check that a second run allocates nothing:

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

[`@budget`](testing#budgets-in-tests) does the same thing as an attribute and stops the program with `heap_budget_exceeded` at the allocation that broke the limit, so you can see which one it was. A budget keeps a function from being inlined, so put it on a small test wrapper rather than on the hot function itself.

## Release builds still check overflow

`blood build` keeps overflow checks in release builds, so arithmetic that overflows traps with `integer_overflow`. When you compare Blood with another language, give it the same checks (for Rust, `rustc -O -C overflow-checks=yes`) and the same CPU target.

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
| `BLOOD_THREADS=N` | Width of the task pool, `1` to `4096`, up to `Tasks.carrier_limit()`. `0` or an invalid value falls back to the CPU count |
| `BLOOD_JOBS=N`, `BLOOD_OBJ_CACHE=0` | Compiler workers; turn off the object cache |

## Avoiding copies

Blood adds no hidden reference counts or copy-on-write, but some calls do clone because their signature returns an owned value. Each of these has a form that borrows instead:

| This clones | This borrows |
|---|---|
| `v.get(i)` | `v[i]` or `v.get_view(i)` |
| `m.get(k)` | `m.get_view(k)` |
| `Vec.slice(v, a, b)` | `v.view_of()[a..b]` |
| `Vec.append_cloned(mut v, more)` | `append_move(mut v, move more)` |

Reuse buffers where you can: `v.clear()` keeps its capacity, and `Vec.with_capacity<T>(n)` sizes one once. Build output in a `std.bytes.Bytes` with `push_str`, `push_bytes` and `push_u64`, and copy a run of bytes with `push_bytes(d[a..b])` instead of byte by byte. Calling `v.remove(0)` in a loop shifts the rest of the vector every time, so use `std.VecDeque` or a cursor, or reverse once and `pop`. Big buffers should be moved rather than cloned, and a sort belongs at the end, once, instead of inside the loop.

## Bounds-checked SIMD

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

Blood has no `unsafe` keyword. To see whether a hot loop kept any, `blood profile ENTRY --static` lists the bounds checks and traps left after optimization, and `--prove` counts the ones the compiler removed. Blood's WebAssembly benchmark module, which is smaller than Rust's, contains no unsafe code.

## SIMD and parallel loops

`std.simd` has fixed-width vectors such as `u8x32` with `load_slice` and `store_slice`. For data-parallel loops, [`std.tasks.par_for_chunks_mut`](parallelism) splits a slice across the task pool. Pad atomics that different threads write with `std.sync.CachePadded<T>` so they don't share a cache line.

The [benchmarks](benchmarks) page compares Blood with Rust and C.

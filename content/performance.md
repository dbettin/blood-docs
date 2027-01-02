---
title: Performance
description: Run blood profile before you change anything, because it shows which lines take the time.
---

## Profiling

To compare old and new code, run both on the same machine and change one thing at a time. Interleave the runs (old, new, old, new) instead of doing all of one first.

| To find | Command |
|---|---|
| The lines that take the time | `blood profile ENTRY --lines`, and `--callers NAME` for who calls a function |
| The assembly for a function | `blood profile ENTRY --fn NAME --asm` |
| What allocates, and what's still live at exit | `blood profile ENTRY --alloc`, `--heap-live` |
| The bounds checks and traps that are left | `blood profile ENTRY --static` |
| Whether a program got slower | `--save TAG` now, `--compare TAG` later. It exits 2 when instructions, allocations or copies go up, and 1 when no benchmark matches the saved run |
| The faster of two programs | `--against CMD` runs them in pairs (`--runs` even, 6 or more) |
| How many checks the compiler removed | `blood profile ENTRY --prove` |
| What runs most in a PGO profile | `blood profile --profdata PATH` (counts, not time) |
| The slow stage of the compiler | add `--self-profile` to any `blood` command |

`blood profile` also checks that stdout matches across runs, `--against` programs and saved baselines. If your program's output changes from run to run, add `--no-checksum`.

## Writing benchmarks

`blood bench` builds and runs every public function whose name starts with `bench_`. A benchmark takes one argument, `mut b: std.perf.Bencher`, and runs its work inside `while b.step() { ... }`. Return a `u64` from it, so the compiler can't optimize the work away.

```blood
pub fn bench_sum(mut b: std.perf.Bencher) -> u64 {
    let acc: u64 = 0u64
    while b.step() {
        acc = acc.wrapping_add(1u64)
    }
    acc
}

test "bench_sum counts the steps it ran" {
    let cfg = std.perf.BenchConfig { warmup_batches: 0, samples: 3, fixed_batch_iters: .Some(1000) }
    let b = std.perf.Bencher.with_config("sum", cfg)
    assert bench_sum(mut b) == 3000
}
```

```sh
blood bench                     # every bench_ function
blood bench -k sum --samples 50
blood bench --save before       # keep this run
blood bench --compare before    # and compare a later one against it
```

A benchmark can't have `needs`, `fails`, `requires` or type parameters. If any benchmark that `blood bench` selects declares `needs`, it runs none of them. It names the function and exits 1 (with `--json`, the error is `unsupported_service_needs`).

When the code you measure uses a service (something it lists in `needs`), provide an in-memory layer, an implementation of that service, inside the benchmark body. To measure the real host services, time them from `main` or a test instead.

## Count allocations in a test

Inside a program, these functions measure the code:

| Function | What it does |
|---|---|
| `std.perf.now_ns()` | Reads a fast clock. |
| `std.perf.heap_allocs()` | Counts allocations. |
| `heap_bytes()` | Counts bytes allocated. |
| `buffer_copies()` | Counts buffer copies. |
| `x.black_box()` | Keeps a number or `bool` from being optimized away. |

The three counters count only the current thread. In parallel code, read them inside each worker.

To test that a hot path doesn't allocate, run it once to warm it up. Then check that a second run allocates nothing:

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

You can also set the limit with the [`@budget`](testing#budgets-in-tests) attribute. It stops the program with `heap_budget_exceeded` at the allocation that goes over. Put it on a small test wrapper rather than on the hot function itself, because a function with a budget can't be inlined.

## Overflow checks in release builds

`blood build` keeps overflow checks in release builds. Arithmetic that overflows traps with `integer_overflow`. When you compare Blood with another language, give it the same checks (for Rust, `rustc -O -C overflow-checks=yes`) and the same CPU target.

To wrap instead, mark the function:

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

## Build flags

| Flag | Effect |
|---|---|
| `--opt 3` | More optimization |
| `--lto thin` | Link-time optimization across packages |
| `--pgo generate`, then `--pgo use=merged.profdata` | Profile-guided optimization. Collect the profile again after real changes |
| `BLOOD_CPU=x86-64-v4` | Target a newer CPU (AVX-512). The default is AVX2 |
| `BLOOD_THREADS=N` | Width of the task pool, `1` to `4096`, up to `Tasks.carrier_limit()`. `0` or an invalid value falls back to the CPU count |
| `BLOOD_JOBS=N`, `BLOOD_OBJ_CACHE=0` | Compiler workers; turn off the object cache |

### Profile-guided optimization

PGO takes four steps: build an instrumented program, run it on typical input, merge the raw profiles, and build again with the merged profile:

```sh
blood build app.main --pgo generate -o app-gen
./app-gen                                   # writes default_*.profraw here
llvm-profdata-19 merge -o merged.profdata *.profraw
blood build app.main --pgo use=merged.profdata -o app
```

`--pgo generate=DIR` writes the `.profraw` files to `DIR` instead of the current folder.

Blood doesn't ship `llvm-profdata`. Blood compiles through your Clang, so the merge needs the `llvm-profdata` from the same LLVM release as that Clang:

- With `clang-19`, use `llvm-profdata-19`, as above.
- With Apple's Clang on macOS, run `xcrun llvm-profdata merge` instead of Homebrew's.

If the versions don't match, `--pgo use=` fails and the error names the `llvm-profdata` to use. Passing an unmerged `.profraw` to `--pgo use=` fails the same way.

`blood profile --profdata PATH` shows which functions ran most. It takes a `.profdata` file, a `.profraw` file or a folder of them, and merges raw files itself.

It finds an `llvm-profdata` near your Clang or on your `PATH`. To pick a specific one, set `BLOOD_LLVM_BIN` to the folder that holds it, such as `BLOOD_LLVM_BIN=/usr/lib/llvm-19/bin`.

## Avoiding copies

Blood never adds hidden reference counting or copy-on-write. Some calls do clone, though, because their signature returns an owned value. Each of these has a form that borrows instead:

| This clones | This borrows |
|---|---|
| `v.get(i)` | `v[i]` or `v.get_view(i)` |
| `m.get(k)` | `m.get_view(k)` |
| `Vec.slice(v, a, b)` | `v.view_of()[a..b]` |
| `Vec.append_cloned(mut v, more)` | `append_move(mut v, move more)` |

Reuse buffers where you can. `v.clear()` keeps the vector's capacity, and `Vec.with_capacity<T>(n)` sizes a new one up front. Build output in a `std.bytes.Bytes` with `push_str`, `push_bytes` and `push_u64`; to copy a run of bytes, call `push_bytes(d[a..b])` once instead of pushing byte by byte.

- Avoid `v.remove(0)` in a loop. It shifts the rest of the vector every time. Use a `std.VecDeque` or a cursor, or reverse the vector once and `pop`.
- Move big buffers instead of cloning them.
- If you need sorted output, sort once at the end instead of inside the loop.

## Bounds-checked SIMD

Safe Blood code can compare 32 bytes at a time. `std.simd.u8x32.load` is bounds-checked like any index. Here, though, the loop condition `pos + 32 <= data.len()` already proves that the load stays inside the slice, and a release build drops the extra check:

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

Blood has no `unsafe` keyword. Blood's WebAssembly benchmark module is smaller than Rust's, with no unsafe code in it.

To see the bounds checks and traps a hot loop still has after optimization, run `blood profile ENTRY --static`. `--prove` counts the ones the compiler removed.

## SIMD and parallel loops

`std.simd` has fixed-width vectors such as `u8x32` with `load_slice` and `store_slice`. The wide integer lanes include `u32x16`, `u64x2`, `u64x4` and `u64x8`. Each has these operations:

- `splat`, `load`, `load_slice` and `store_slice`
- `popcount`, `rotate_left`, `wrapping_add` and `sat_add`
- `select`
- reductions such as `reduce_add`

An out-of-range `lane`, `load` or `store` traps like any index.

This counts the set bits in a slice of words, four words at a time:

```blood
fn count_bits(words: [u64]) -> u64 {
    let acc = std.simd.u64x4.splat(0)
    let i: u64 = 0
    while i + 4 <= words.len() {
        acc = acc.wrapping_add(std.simd.u64x4.load_slice(words, i).popcount())
        i += 4
    }
    let total = acc.reduce_add()
    for w in words[i..] { total += w.popcount() }
    total
}

test "counts bits four words at a time" {
    let words: Vec<u64> = [255, 1, 0, 3, 7]
    assert count_bits(words) == 8 + 1 + 0 + 2 + 3
}
```

For data-parallel loops, [`std.tasks.par_for_chunks_mut`](parallelism) splits a slice into chunks and runs them on the threads of the task pool. Pad atomics that different threads write with `std.sync.CachePadded<T>` so they don't share a cache line.

## Working with raw bits

`std.BitSet` stores its bits as little-endian `u64` words: bit `i` lives in word `i >> 6`, at bit `i & 63`.

`words()` borrows those words. You can hand them to a SIMD loop like `count_bits` above, write them to a file or hash them.

`BitSet.from_words` builds a set from words you already have. It trims trailing zero words. It returns `None` when the set would be larger than `std.BitSet.MAX_WORDS` (16,777,216 words).

```blood
#> fn count_bits(words: [u64]) -> u64 {
#>     let acc = std.simd.u64x4.splat(0)
#>     let i: u64 = 0
#>     while i + 4 <= words.len() {
#>         acc = acc.wrapping_add(std.simd.u64x4.load_slice(words, i).popcount())
#>         i += 4
#>     }
#>     let total = acc.reduce_add()
#>     for w in words[i..] { total += w.popcount() }
#>     total
#> }
test "bitset words round trip" {
    let s = std.BitSet.new()
    let _ = s.set(3)
    let _ = s.set(130)
    assert s.words().len() == 3
    assert count_bits(s.words()) == 2

    let words: Vec<u64> = [9, 0, 0]
    let t = std.BitSet.from_words(words) ?? std.BitSet.new()
    assert t.words().len() == 1
    assert t.get(0) && t.get(3)
}
```

For whole numbers of any size, `std.bigint.BigInt` has `is_power_of_two`, which is `false` for zero and negatives, and `trailing_zeros`, which returns `None` for zero:

```blood
test "powers of two" {
    let x = std.bigint.BigInt.from_u64(1).shl(100)
    assert x.is_power_of_two()
    assert x.trailing_zeros() == .Some(100)
    assert !std.bigint.BigInt.from_u64(12).is_power_of_two()
    assert std.bigint.BigInt.zero().trailing_zeros() == .None
}
```

The [benchmarks](benchmarks) page compares Blood with Rust and C.

---
title: Performance overview
description: Blood compiles to native code through LLVM, with no garbage collector. In the project's published runs it kept pace with C, and safe Blood beat several C and C++ libraries at their own file formats.
---

Small programs ported line for line from C ran within 9% of Clang's `-O3` build in four of five tests. In those four, the runs couldn't tell which side was faster. In the fifth, spectral-norm, C was faster: 329 ms against Blood's 395 ms.

Code written the usual way in safe Blood did better against real libraries:

- It encoded a 4K PNG in 306 ms, where libpng took 3.9 seconds.
- It parsed a JSON stream 1.4 times as fast as simdjson.

These are the Blood project's own numbers, measured with Blood 0.0.17 and not repeated for 0.0.26. Treat them as a sign of what's possible, and time your own code before you rely on them.

<figure class="ov" aria-label="Measure, save a baseline, change one thing, then compare">
<ol class="ov-steps"><li><b>Measure</b><code>blood bench</code><span>Median and p95 time for each benchmark</span></li><li><b>Save</b><code>--save before</code><span>Keeps this run as a baseline</span></li><li><b>Change</b><code>--lto thin</code><span>One flag or one function at a time</span></li><li class="end"><b>Compare</b><code>--compare before</code><span>The same benchmarks against the baseline</span></li></ol>
</figure>

## Published results

The [benchmarks](benchmarks) page has all 41 published comparisons, including the ones Blood loses. These rows show the range:

| Against | Result |
|---|---|
| C programs, compiled by Clang with `-O3` | Four of five line-for-line ports were inconclusive, within 9% either way. Spectral-norm was slower in Blood. |
| Image and JSON libraries, such as libpng, libjpeg-turbo, simdjson and yyjson | Ten of 19 comparisons favored Blood clearly enough to count. It encoded a photo as PNG 12.7 times as fast as libpng. The other nine were inconclusive. In one of those, Blood took 48 ms to parse `twitter.json` into typed structs, and yyjson took 35 ms. |
| Compression libraries | Blood was 1.3 to 1.8 times as fast as libdeflate, but noisy control runs kept those results from counting. Against liblz4 the runs were inconclusive. |
| Rust, compiled to WebAssembly | One module with six workloads, built for speed, was 70 KB after gzip. Rust's was 96 KB. These sizes are from Blood 0.0.18. |

Compile times are a separate measurement, and they're provisional: one to three runs each. After an edit to one function body in a project of a million lines, `blood check` took 81 ms where `cargo check` took 7.6 seconds.

A cold release build took 62 seconds against Cargo's 42. [Incremental compilation](incremental) explains the difference.

## LLVM

Blood's compiler checks your code and writes LLVM IR, the input format of the optimizer that Clang and Rust also use. LLVM optimizes it and writes the machine code. On x86-64 it targets CPUs with AVX2 (`x86-64-v3`) unless you set `BLOOD_CPU`, and `BLOOD_CPU=native` builds for the machine you're on.

`blood build` and `blood run` always go through LLVM. On Apple silicon Macs, `blood test` uses Blood's own code generator instead. It compiles faster, but its code ran 3 to 40 times slower in one comparison.

Don't time code with `blood test`. [LLVM and Clang](llvm#engines) has the details.

## Checks in release builds

Release builds keep their safety checks. Arithmetic that overflows and an index past the end both trap: the program stops and prints an error such as `integer_overflow`. LLVM drops a check when it can prove the check never fails, as in a loop whose condition already keeps the index in range.

To see the checks left in a hot loop, run `blood profile app.main --static`. When you compare Blood with Rust, build Rust with overflow checks on (`-C overflow-checks=yes`). [Overflow checks](performance#overflow-checks-in-release-builds) shows how to let one function wrap instead.

## Memory

Blood has no garbage collector, and nothing pauses your program to free memory. The compiler frees each value when its owner goes away, as [Memory overview](memory-overview) explains. It never adds reference counting or copy-on-write that you didn't ask for.

The allocator keeps small freed blocks in a list for each thread and hands them out again. A `str` of up to 23 bytes needs no allocation at all.

Some calls do copy, because they return a value you own: `v.get(i)` returns a copy of the element, and `v[i]` borrows it. [Avoiding copies](performance#avoiding-copies) lists the others.

## Effects

A function that reads files or the clock lists a service in its `needs`, such as `std.sys.Fs`. A service is an interface, and `main` or a test provides the layer that implements it.

The compiler turns each service call into a direct call to that layer. Swapping in a fake for a test costs nothing in the real program.

Generic code has no lookup either. The compiler makes a copy of it for each type you use, and traits only use static dispatch.

## The runtime

Every program carries a small runtime: the allocator, and the pool of OS threads that runs tasks under `std.tasks.PoolTasks`. The pool is as wide as the number of CPUs, and `BLOOD_THREADS` changes that.

A task that waits for a timer or a socket keeps its OS thread until the wait is over. With 1 to 16 CPUs, about 250 tasks can wait at once.

Blood has no async runtime yet, so a server with thousands of slow connections needs `http.serve` or `std.sys.Poll`, which watch many sockets from one thread. [No async runtime](missing-features#no-async-runtime) covers the options.

## Measuring your own code

A function whose name starts with `bench_` is a benchmark. It takes a `std.perf.Bencher` and repeats its work inside `while b.step()`. It returns a number so that LLVM can't remove the work as unused:

```blood
pub fn checksum(data: [u8]) -> u64 {
    let h: u64 = 14695981039346656037
    for byte in data {
        h = (h ^ byte.to_u64()).wrapping_mul(1099511628211)
    }
    h
}

pub fn bench_checksum(mut b: std.perf.Bencher) -> u64 {
    let data: Vec<u8> = []
    for i in 0..65536 { data.push((i % 251).to_u8()) }
    let acc: u64 = 0
    while b.step() {
        acc = acc ^ checksum(data)
    }
    acc
}

test "checksum of a known input" {
    assert checksum("a") == 12638187200555641996
}
```

`blood bench` builds it at `-O3` and runs it:

```text
name                median ns/iter  p95 ns/iter  peak RSS
---------------------------------------------------------
app.bench_checksum           89706        93043   1.7 MiB
bench: 1 benchmark (-O3)
```

To find the slow lines in a whole program, run `blood profile app.main --lines`. On Linux it needs `perf`, and it tells you how to install it.

Once you know where the time goes, try these:

- `--lto thin` optimizes across packages when the program is linked.
- Profile-guided optimization rebuilds the program using counts from a run on real input.

[Build flags](performance#build-flags) has the steps.

## Pages in this section

<div class="ov-cards">

| Page | Read it to |
|---|---|
| [Benchmarks](benchmarks) | See every published comparison with Rust, C and C libraries, and how each one was measured |
| [Tools built in Blood](tools) | Compare bgrep, bjq and the other Blood tools with ripgrep, jq and the tools they replace |
| [Performance](performance) | Profile a program, write benchmarks, and use LTO, PGO and SIMD |

</div>

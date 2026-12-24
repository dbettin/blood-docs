# blood_nif

Write NIFs in [Blood](https://blood-lang.org/) and call them from Elixir.

**Experimental.** Blood is pre-alpha and promises no compatibility before 1.0.
A NIF shares memory with the VM, so a faulty one can crash every process in it.

You need Blood 0.0.22 and clang on `PATH`, and an OTP installation with
`erl_nif.h`. Any other Blood version stops the build, because the format shared
with it may have changed. Set `BLOOD_NIF_UNTESTED_BLOOD=1` to try one anyway,
and run your tests.

| Platform | The test suite has run on |
|---|---|
| macOS arm64 | OTP 27, 28 and 29, Elixir 1.19 and 1.20 |
| Linux arm64, glibc | Debian 13, OTP 27, Elixir 1.18. Ubuntu 24.04, OTP 28, Elixir 1.20 |
| Linux arm64, musl | Alpine 3.25, OTP 28, Elixir 1.20. Blood needs `gcompat` there |
| Linux x86-64, glibc | Ubuntu 24.04, OTP 27 and 29, Elixir 1.18 and 1.20 |
| Linux x86-64, musl | Alpine 3.25, OTP 28, Elixir 1.20, also with `gcompat` |

Windows is not supported.

## Installation

Add `blood_nif` to `mix.exs`. It is only needed while compiling:

```elixir
def deps do
  [{:blood_nif, "~> 0.1.0", runtime: false}]
end
```

Then install Blood 0.0.22 from its
[releases](https://github.com/anomalyco/blood/releases/tag/v0.0.22) and put
`blood` on `PATH`. The [changelog](CHANGELOG.md) lists what changed in each
version.

## Quick start

Create `native/stats/package.blood`:

```blood
Package { name: "stats", deps: [Dep { name: "nif" }] }
```

and `native/stats/src/stats.blood`:

```blood
namespace stats

pub enum StatsError { Empty }

/// The mean of a list of numbers.
@derive(nif.Nif)
pub fn mean(xs: [f64]) -> f64 fails { StatsError } {
    if xs.len() == 0 { fail StatsError.Empty }
    let total: f64 = 0.0
    for x in xs { total += x }
    total / xs.len().to_f64()
}
```

Then name the crate in a module:

```elixir
defmodule MyApp.Stats do
  use BloodNif, otp_app: :my_app, crate: "stats"
end

MyApp.Stats.mean([1.0, 2.0])  #=> {:ok, 1.5}
MyApp.Stats.mean([])          #=> {:error, :empty}
```

The functions, their docs and their typespecs come from the Blood source. Mix
rebuilds when a source file is added, changed or removed. `examples/demo` is a
complete project. The `nif` package is supplied during the build, so `blood
check` run directly in your package cannot find it: use `mix compile`.

## Choosing a scheduler

| Derive | Runs on | Use for |
|---|---|---|
| `nif.Nif` | dirty CPU | Anything that computes. The safe default. |
| `nif.NifIo` | dirty I/O | Work that mostly waits. |
| `nif.NifFast` | an ordinary scheduler | Work bounded well under a millisecond. |

In one measurement a trivial call took about 0.3 µs on an ordinary scheduler
and 1.3 µs on a dirty one.

## Types

| Blood | Elixir |
|---|---|
| `u8`..`u64`, `i8`..`i64` | integer, checked against the range |
| `f32`, `f64` | float. Integers are refused |
| `bool` | `true`, `false` |
| `str` | UTF-8 binary |
| `[u8]`, `Vec<u8>` | binary. `[u8]` is borrowed without a copy |
| `[T]`, `Vec<T>` | list |
| `(A, B)`, `(A, B, C)` | tuple |
| `Option<T>` | value or `nil` |
| `Map<K, V>` with `str` or integer keys | map |
| struct | map with atom keys. Extra keys are ignored |
| enum | `:not_found`, `{:circle, %{radius: 1.0}}` or `{:rect, 1, 2}` |
| `Result<T, E>`, returned only | `{:ok, t}` or `{:error, e}` |
| `()`, returned only | `:ok` |

Structs and enums used in signatures need `@derive(bind.Pack)`. An enum used
only as a failure does not. Atoms come only from names in your source.

Anything else, including recursive types and functions that are generic or need
services, stops the build with the function and parameter named.

## Errors

- A wrong argument raises `ArgumentError`. So does invalid UTF-8, and more than
  16 MiB of lists, maps and structs in one call. Top-level binaries and strings
  have no such limit.
- `fails { E }` returns `{:ok, value}` or `{:error, reason}`.
- A trap, such as an overflow or a bad index, raises `ErlangError` with
  `{:blood_trap, code, message}`. The VM survives, but memory the call owned can
  leak. Treat a trap as a bug.
- A NaN or infinite result raises `{:blood_nif, :non_finite_float}`.

### Deep recursion

**Stack overflow is not a trap: it kills the VM.** Scheduler stacks are small. A
simple recursive function crashed somewhere between 2,000 and 10,000 levels on
Linux arm64, and between 10,000 and 20,000 on macOS. If the depth depends on
input, do one of these:

- Use a loop with your own `Vec` as the stack.
- Give the function a budget. It then traps, which the VM survives:

  ```blood
  @derive(nif.Nif) @budget(max_steps: 20000)
  pub fn walk(nodes: [u32], start: u64) -> u64 { ... }
  ```

  A step is not a call, so test that the limit traps before the stack runs out.
- Start the VM with `+sssdcpu 8192` (and `+sssdio 8192` for `nif.NifIo`), the
  largest stack it allows. The same function then passed a million levels. This
  moves the limit and does not remove it. It does not
  apply to `nif.NifFast`.

## Resources

`@derive(nif.Resource)` keeps a value in Blood and gives Erlang a reference:

```blood
@derive(nif.Resource) pub struct Counter { total: u64 }
@derive(nif.Nif) pub fn counter() -> Counter { Counter { total: 0 } }
@derive(nif.Nif) pub fn add(mut c: Counter, n: u64) -> u64 { c.total += n; c.total }
```

Calls on one value run one at a time. The value is freed when the last
reference is collected. Return a resource on its own, not inside another type.

- A trap while a value is borrowed poisons it: later calls raise
  `{:blood_nif, :poisoned_resource}`. Its slot is freed, but the memory it
  owned leaks.
- After a hot upgrade to a changed library, old references raise
  `{:blood_nif, :stale_resource}`.
- A library holds at most 65,536 live values. The next raises
  `{:blood_nif, :too_many_resources}`.

## Shipping prebuilt libraries

```elixir
use BloodNif,
  otp_app: :my_app,
  crate: "stats",
  precompiled: [version: "1.0.0", base_url: "https://example.com/releases/v1.0.0"]
```

On each platform, then once with every file collected in `artifacts`:

```sh
export BLOOD_NIF_BUILD=1 MIX_ENV=prod
mix blood_nif.package MyApp.Stats --output artifacts
mix blood_nif.checksum MyApp.Stats --input artifacts
```

Upload the libraries and add `checksum-*.term` to your package's `:files`.
Users then need neither Blood nor clang. A library that does not match its
checksum stops the build. A platform you did not publish builds from source,
as do versions ending in `-dev`.

Libraries target macOS 15.0 unless `MACOSX_DEPLOYMENT_TARGET` says otherwise.
On Linux set `BLOOD_CPU=generic`, and build on the oldest glibc you support:
libraries built on Debian 13 need glibc 2.34.

## Writing the C yourself

`shim: "shim.c"` links a C file from your package instead of generating one.
You register the functions and write the Elixir stubs. See `test/native/hello`.

## Development

```sh
mix test
sh test/smoke/smoke.sh   # the hand-written shim from plain Erlang
sh test/asan/asan.sh     # the suite under AddressSanitizer
sh test/asan/leaks.sh    # leaks, on Linux, after asan.sh
sh test/consumer.sh      # the Hex package in a new project
sh ci/release-gate.sh    # what still blocks a release
```

`BLOOD_NIF_SANITIZE=address` builds your own NIF for AddressSanitizer. See
`test/asan/asan.sh` for how to start the VM with it.

[DESIGN.md](DESIGN.md) explains how it works, and
[REVIEW.md](https://github.com/dl-alexandre/blood_nif/blob/main/REVIEW.md)
lists what was reviewed and what is still open.

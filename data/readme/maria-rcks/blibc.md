<picture>
  <source media="(prefers-color-scheme: dark)" srcset="logo/wordmark-dark.svg">
  <img src="logo/wordmark-light.svg" alt="blibc" height="56">
</picture>

A C library that Linux programs can use in place of glibc, written in [Blood](https://blood-lang.org). busybox, Lua, SQLite, zstd and redis link with it unchanged.

**Do not rely on it yet:** faults that could crash a program were fixed on December 24, 2026, and the independent check of the fixes is still running. [Known faults](STATUS.md#known-faults). Never put it in place of a system's own C library.

## How much faster

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/numbers-dark.svg">
  <img src="docs/numbers-light.svg" alt="Start a small program: blibc 190 µs, musl 203 µs, glibc 391 µs. Read a 17 digit number: blibc 22 ns, LLVM 49 ns, glibc 77 ns, musl 204 ns. Search with a regex: blibc 34 µs, glibc 65 µs, musl 306 µs. SQLite, 60,000 rows: glibc 120 ms, blibc 124 ms, musl 170 ms. Heap, 16 busy threads: mimalloc 271 ms, blibc 321 ms, tcmalloc 365 ms, jemalloc 567 ms, glibc 569 ms, musl 5.2 s. Lua, 400,000 tables: blibc 188 ms, glibc 204 ms, musl 223 ms." width="760">
</picture>

Fastest in 231 of 1,194 tests, tied in 400, behind in 563. Behind mostly in handling text on processors without AVX-512. Measured before the last fixes. [All numbers](docs/table.md)

## Build

```sh
build/build.sh        # needs Blood 0.0.20, clang, lld and LLVM 18 or newer, Python 3 and binutils
```

[Linking a program with it](docs/guide.md#build)

[In detail](docs/guide.md) · [How it works](DESIGN.md) · [What works](STATUS.md)

## License

[MIT](LICENSE). [THIRD-PARTY.md](THIRD-PARTY.md) names what comes from others.

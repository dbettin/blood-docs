<picture>
  <source media="(prefers-color-scheme: dark)" srcset="logo/wordmark-dark.svg">
  <img src="logo/wordmark-light.svg" alt="blibc" height="56">
</picture>

A C library that Linux programs can use in place of glibc, written in [Blood](https://blood-lang.org). busybox, Lua, SQLite, zstd and redis link with it unchanged.

**Young, and checked:** on December 24, 2026, commit e343a5a passed an independent check that attacked it below real logins, on a Debian started by systemd. Processors without AVX-512 were only emulated, and no program has run on it for days. [What was checked, and what is known to differ](STATUS.md#checked-by-somebody-else). Try it in a container or a virtual machine first.

## How much faster

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/numbers-dark.svg">
  <img src="docs/numbers-light.svg" alt="Start a small program: blibc 70 µs, musl 72 µs, glibc 138 µs. Read a 17 digit number: blibc 14.5 ns, LLVM 37 ns, glibc 60 ns, musl 145 ns. Search with a regex: blibc 22 µs, glibc 35 µs, musl 195 µs. SQLite, 60,000 rows: glibc 96 ms, blibc 100 ms, musl 136 ms. Heap, 16 busy threads: mimalloc 171 ms, blibc 263 ms, tcmalloc 310 ms, jemalloc 357 ms, glibc 438 ms, musl 6.5 s. Lua, 400,000 tables: blibc 168 ms, glibc 180 ms, musl 220 ms." width="760">
</picture>

Fastest in 385 of 1,195 tests, tied in 447, behind in 363. Behind mostly in mathematics, which was measured before its last changes, and in handling text on processors without AVX-512. [All numbers](docs/table.md)

## Build

```sh
build/build.sh        # needs Blood 0.0.22, clang, lld and LLVM 18 or newer, Python 3 and binutils
```

[Linking a program with it](docs/guide.md#build)

[In detail](docs/guide.md) · [How it works](DESIGN.md) · [What works](STATUS.md)

## License

[MIT](LICENSE). [THIRD-PARTY.md](THIRD-PARTY.md) names what comes from others.

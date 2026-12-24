<picture>
  <source media="(prefers-color-scheme: dark)" srcset="logo/wordmark-dark.svg">
  <img src="logo/wordmark-light.svg" alt="brep" height="56">
</picture>

GNU `grep` and `find` for Linux, rewritten in [Blood](https://blood-lang.org): the same options, output, order and exit codes, in less time.

**Don't rely on `find -delete`, `-exec`, `-execdir` or `-ok` where there is no original.** There brep runs them itself, and an independent check of that isn't finished.

## How much faster

<!-- picture -->
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/numbers-dark.svg">
  <img src="docs/numbers-light.svg" alt="Search one small file: brep 0.3 ms, krep 0.4 ms, GNU 0.7 ms, bgrep 0.9 ms, ripgrep 1.5 ms, ugrep 2.0 ms, git grep 2.6 ms, sift 2.7 ms. Search a folder of 40 files: brep 0.4 ms, GNU 0.8 ms, krep 1.1 ms, frg 1.3 ms, bgrep 1.5 ms, sift 2.4 ms, git grep 2.5 ms, ag 2.8 ms, ugrep 3.4 ms, ripgrep 3.5 ms. A rare name in a whole source tree: brep 56 ms, bgrep 95 ms, ripgrep 127 ms, ugrep 169 ms, sift 194 ms, krep 274 ms, git grep 752 ms, GNU 1.1 s, ag 1.2 s, frg 1.3 s. Search a large log: brep 20 ms, bgrep 37 ms, ripgrep 106 ms, ugrep 136 ms, krep 219 ms, sift 570 ms, GNU 696 ms, git grep 822 ms. Find in a folder of 40 files: brep 0.4 ms, bfd 0.9 ms, uutils 0.9 ms, GNU 1.0 ms, bfs 2.1 ms, fdf 3.1 ms, fd 3.8 ms. Find files by name in a source tree: bfd 9.8 ms, brep 10 ms, fdf 11 ms, fd 22 ms, bfs 42 ms, GNU 74 ms, uutils 123 ms." width="760">
</picture>
<!-- /picture -->

Fastest in 34 of 56 tests, tied in 5, behind in 17. bfd leads in listing large trees, and bgrep in searching them with few cores. brep prints in GNU's order, and those two don't. [All numbers](docs/numbers.md)

**Known faults:** `grep -r` can miss lines in `/proc` and on a failing disk, and both programs can follow a link that takes a folder's place meanwhile. [Which ones](docs/how-it-works.md#known-faults)

## Build

```sh
./build        # needs Blood 0.0.22, clang 16 or newer, lld and musl-dev; makes grep and find
```

Put them in a folder that comes first on `PATH`, and leave the originals in `/usr/bin`.

[In detail](docs/guide.md)

## License

[GPL-3.0-or-later](LICENSE), because parts are written after GNU's source. [ORIGINS.md](ORIGINS.md) says which, [THIRD-PARTY.md](THIRD-PARTY.md) what else is used.

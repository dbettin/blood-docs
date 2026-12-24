<picture>
  <source media="(prefers-color-scheme: dark)" srcset="logo/wordmark-dark.svg">
  <img src="logo/wordmark-light.svg" alt="brep" height="56">
</picture>

GNU grep and find for Linux, rewritten in [Blood](https://blood-lang.org): the same options, output, order and exit codes, in less time.

## How much faster

<!-- picture -->
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/numbers-dark.svg">
  <img src="docs/numbers-light.svg" alt="Search one small file: brep 0.3 ms, krep 0.4 ms, GNU 0.7 ms, bgrep 0.9 ms, ripgrep 1.5 ms, ugrep 2.0 ms, git grep 2.6 ms, sift 2.7 ms. Search a folder of 40 files: brep 0.4 ms, GNU 0.8 ms, krep 1.1 ms, frg 1.3 ms, bgrep 1.5 ms, sift 2.4 ms, git grep 2.5 ms, ag 2.8 ms, ugrep 3.4 ms, ripgrep 3.5 ms. A rare name in a whole source tree: brep 56 ms, bgrep 95 ms, ripgrep 127 ms, ugrep 169 ms, sift 194 ms, krep 274 ms, git grep 752 ms, GNU 1.1 s, ag 1.2 s, frg 1.3 s. Search a large log: brep 20 ms, bgrep 37 ms, ripgrep 106 ms, ugrep 136 ms, krep 219 ms, sift 570 ms, GNU 696 ms, git grep 822 ms. Find in a folder of 40 files: brep 0.4 ms, bfd 0.9 ms, uutils 0.9 ms, GNU 1.0 ms, bfs 2.1 ms, fdf 3.1 ms, fd 3.8 ms. Find files by name in a source tree: bfd 9.8 ms, brep 10 ms, fdf 11 ms, fd 22 ms, bfs 42 ms, GNU 74 ms, uutils 123 ms." width="760">
</picture>
<!-- /picture -->

Fastest in 34 of 56 tests, tied in 5, behind in 17. It is behind on listing large trees, where bfd leads, and in searching them with few cores, where bgrep does. brep always prints in GNU's order, and those two don't.

[All tests](docs/numbers.md)

## Build

You need Blood 0.0.20, clang 16 or newer, lld and musl-dev.

```sh
./build        # makes dist/linux-x86_64/grep and find
```

Put them in a folder that comes first on `PATH`. The originals have to stay in `/usr/bin`. It runs on x86-64 and is checked against GNU grep 3.11 and findutils 4.10 on Debian 13. Early work.

## What it answers itself

- **grep:** basic, extended and fixed patterns with `-n -i -v -o -c -l -L -q -r -x -h -H -s -a -I -Z -m -A -B -C -e -f`, `--color`, `--include`, `--exclude` and `--exclude-dir`, in the C, C.UTF-8 and en_US.UTF-8 locales.
- **find:** `-name -iname -path -ipath -type -size -mtime -mmin -maxdepth -mindepth -prune -print -print0 -printf -quit` with `!`, `-o`, `-a` and parentheses.

Everything else, such as `grep -P`, `grep -w` and `find -exec`, goes to the original before anything is read or written. Without an original, brep says so and ends with 127. [The full list, and the known differences](docs/how-it-works.md#what-the-originals-still-answer).

**Don't rely on `find -delete`, `-exec`, `-execdir` or `-ok` where there is no original yet.** There brep runs them itself, which is new, and an independent check isn't finished. With the original in `/usr/bin`, that one gets these calls.

GNU's own tests give the same results as with the originals. With `test/suites.sh` that is 92 passed and 33 skipped for grep, most of them for lack of other locales, and 507 passed and 2 skipped for findutils. Random calls and patterns, over half a million on this version, gave no difference.

## License

[GPL-3.0-or-later](LICENSE), because parts are written after GNU's source. [ORIGINS.md](ORIGINS.md) says which, [THIRD-PARTY.md](THIRD-PARTY.md) what else is used.

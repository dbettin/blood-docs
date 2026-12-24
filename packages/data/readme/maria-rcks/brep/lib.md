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
  <img src="docs/numbers-light.svg" alt="Search one small file: brep 0.8 ms, krep 1.0 ms, GNU 1.5 ms, bgrep 1.8 ms, ripgrep 2.2 ms, ugrep 3.8 ms, git grep 5.4 ms, sift 6.4 ms. Search a folder of 40 files: brep 1.5 ms, GNU 2.1 ms, frg 2.8 ms, krep 4.0 ms, bgrep 6.4 ms, git grep 9.1 ms, sift 9.2 ms, ugrep 9.4 ms, ripgrep 9.7 ms, ag 9.9 ms. A rare name in a whole source tree: brep 153 ms, bgrep 180 ms, ugrep 274 ms, ripgrep 339 ms, sift 671 ms, GNU 1.4 s, krep 2.0 s, git grep 2.0 s, frg 2.2 s, ag 2.3 s. Search a large log: brep 30 ms, bgrep 96 ms, ripgrep 102 ms, ugrep 216 ms, krep 234 ms, GNU 841 ms, sift 852 ms, git grep 1.3 s. Find in a folder of 40 files: brep 0.8 ms, bfd 1.8 ms, uutils 1.9 ms, GNU 2.0 ms, bfs 6.2 ms, fdf 10 ms, fd 12 ms. Find files by name in a source tree: brep 18 ms, bfd 24 ms, fdf 25 ms, fd 72 ms, bfs 98 ms, GNU 129 ms, uutils 203 ms." width="760">
</picture>
<!-- /picture -->

Fastest in 42 of 56 tests, tied in 9, behind in 5. It is behind GNU's programs in listing two levels of folders and in searching 40 files on 4 cores, behind bgrep in a pattern for words with an umlaut on 4 cores, and behind bfd and fd in two searches by name in the smaller tree: on one core, and from a cold disk. brep prints in GNU's order, and bgrep, bfd and fd don't. [All numbers](docs/numbers.md)

## Build

```sh
./build        # needs Blood 0.0.22, clang 16 or newer, lld and musl-dev; makes grep and find
```

Put them in a folder that comes first on `PATH`, and leave the originals in `/usr/bin`.

[In detail](docs/guide.md)

## License

[GPL-3.0-or-later](LICENSE), because parts are written after GNU's source. [ORIGINS.md](ORIGINS.md) says which, [THIRD-PARTY.md](THIRD-PARTY.md) what else is used.

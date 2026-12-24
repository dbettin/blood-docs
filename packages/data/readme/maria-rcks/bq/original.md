<picture>
  <source media="(prefers-color-scheme: dark)" srcset="logo/wordmark-dark.svg">
  <img src="logo/wordmark-light.svg" alt="bq" height="56">
</picture>

`jq` for Linux, written in [Blood](https://blood-lang.org) and built on Anomaly's [`bjq`](https://github.com/anomalyco/blood): the same output and exit codes as jq 1.7.1, in less time. Calls that it isn't sure about go to the original.

## How much faster

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/numbers-dark.svg">
  <img src="docs/numbers-light.svg" alt="Read one field of a small file: bq 553 µs, jql 720 µs, bjq 748 µs, jj 1.0 ms, jq 1.8 1.5 ms, jaq 1.7 ms, gojq 1.9 ms, jq 1.7 2.0 ms. Read a field of each line, 100 MB: bq 36 ms, jsift 46 ms, bjq 131 ms, jql 742 ms, jq 1.7 1.3 s, jq 1.8 1.4 s, jaq 1.5 s, xq 1.5 s. Pick objects from 100 MB: bjq 177 ms, bq 186 ms, jq 1.7 2.4 s, jq 1.8 2.6 s, gojq 3.1 s, jaq 3.2 s, xq 4.4 s. Group and count, 100 MB: bjq 118 ms, bq 131 ms, jaq 3.2 s, gojq 3.6 s, jq 1.7 5.4 s, jq 1.8 5.5 s. Print one object of 100 MB: bq 246 ms, jj 405 ms, bjq 1.9 s, jaq 2.6 s, jq 1.7 3.9 s, jq 1.8 4.1 s. Count the items of 100 MB: rq 80 ms, bq 110 ms, bjq 111 ms, jj 207 ms, jq 1.7 2.3 s, gojq 2.8 s, jq 1.8 2.8 s, xq 3.2 s." width="760">
</picture>

Fastest in 22 of 55 tests, tied in 23, behind in 10. Behind are the keys of one huge object and the items of a large array (rq), 100 MB of piped lines (jsift), and grouping (bjq). [All numbers](docs/numbers.md)

## Build

```sh
./build        # needs Blood 0.0.22, clang 16 or newer, lld and musl-tools; makes out/jq
```

Put it in a folder that comes first on `PATH`, and leave the original in `/usr/bin`, at version 1.7.1. It runs on x86-64 with AVX2.

[In detail](docs/guide.md)

## License

[MIT](LICENSE). [ORIGINS.md](ORIGINS.md) lists what was read, [THIRD-PARTY.md](THIRD-PARTY.md) what is in here from others.

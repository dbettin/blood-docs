<picture>
  <source media="(prefers-color-scheme: dark)" srcset="logo/wordmark-dark.svg">
  <img src="logo/wordmark-light.svg" alt="bed" height="56">
</picture>

`sed` for Linux, written in [Blood](https://blood-lang.org) and built on Anomaly's [`bsed`](https://github.com/anomalyco/blood): the same output, exit codes and files as GNU sed 4.9, in less time. Calls that it isn't sure about go to the original.

## How much faster

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/numbers-dark.svg">
  <img src="docs/numbers-light.svg" alt="Replace a word in 100 MB: bed 14 ms, bsed 14 ms, ripgrep 243 ms, uutils 268 ms, GNU sed 406 ms, FreeBSD 494 ms, Perl 498 ms, sd 710 ms. Replace a pattern in 100 MB: bed 30 ms, bsed 38 ms, ripgrep 202 ms, GNU sed 321 ms, Perl 371 ms, uutils 579 ms, sd 657 ms, BusyBox 876 ms. Print lines 100 to 200 of a small file: bed 309 µs, toybox 474 µs, bsed 584 µs, BusyBox 738 µs, FreeBSD 810 µs, uutils 886 µs, GNU sed 934 µs, Perl 1.4 ms. Edit 20 small files: bed 1.5 ms, bsed 1.8 ms, BusyBox 2.1 ms, FreeBSD 2.2 ms, sd 2.3 ms, GNU sed 2.4 ms, uutils 2.8 ms, Perl 3.3 ms. Find lines by a pattern in a 100 MB pipe: bed 41 ms, ripgrep 63 ms, Perl 262 ms, GNU sed 285 ms, FreeBSD 460 ms, uutils 567 ms, BusyBox 659 ms, bsed 661 ms. Print one line: toybox 246 µs, bed 281 µs, BusyBox 415 µs, bsed 582 µs, FreeBSD 729 µs, GNU sed 843 µs, uutils 866 µs, Perl 1.3 ms." width="760">
</picture>

Fastest in 38 of 63 tests, tied in 15, behind in 10. Behind are the start and one tiny file (toybox), a pattern in piped text with umlauts (ripgrep, bsed), and four where bsed leads by 5 to 20%. [All numbers](docs/numbers.md)

## Build

```sh
./build        # needs Blood 0.0.22, clang 16 or newer, lld and musl-tools; makes out/sed
```

Put it in a folder that comes first on `PATH`, and leave the original in `/usr/bin`. It runs on x86-64 with AVX2.

[In detail](docs/guide.md)

## License

[GPL-3.0-or-later](LICENSE), like GNU sed. [ORIGINS.md](ORIGINS.md) says why, [THIRD-PARTY.md](THIRD-PARTY.md) what is in here from others.

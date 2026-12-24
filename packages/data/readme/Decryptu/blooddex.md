<div align="center">

# blooddex

[![Blood](https://img.shields.io/badge/Blood-0.0.19-crimson)](https://github.com/anomalyco/blood)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A fast, lightweight Pokemon sprite viewer for your terminal written in [Blood](https://github.com/anomalyco/blood).

A port of [zigdex](https://github.com/Decryptu/zigdex), [goosedex](https://github.com/Decryptu/goosedex) and [rattledex](https://github.com/Decryptu/rattledex) to compare the languages on the same program: same assets, same sprite format, byte-for-byte the same output.

</div>

## Features

- Random Pokemon with 1/128 shiny chance
- Shiny variant support
- Sprites embedded in binary (works offline)
- Single self-contained executable
- Zero heap allocations at runtime (verified with `blood profile --alloc`)
- Memory-safe with compile-time ownership checks and typed effects
- Optimized for shell startup scripts

## Blood vs Zig vs Goose

All three embed the same 1025 Pokemon and 447 alternate forms, and print identical bytes for every one of them, regular and shiny (checked by `test.sh`). Measured on macOS 27, Apple Silicon, with `./bench.sh` (`hyperfine -N`, 3000 runs of `random`):

| | blooddex | zigdex | goosedex | pokeget | krabby |
|:---|---:|---:|---:|---:|---:|
| Mean time | 1.29 ms | **1.17 ms** | 1.23 ms | 1.76 ms | 4.26 ms |
| Peak memory | 1.61 MiB | **1.56 MiB** | **1.56 MiB** | 3.42 MiB | 6.47 MiB |
| Binary size | 1.22 MB | 1.23 MB | **1.21 MB** | 4.24 MB | 24.50 MB |

<sub>An empty compiled Blood program takes about 1.23 ms (median) and 1.45 MiB on the same Mac. pokeget 1.6.7, krabby 0.3.0, zigdex built with Zig 0.17.1 `-Doptimize=fast`, goosedex with its Makefile (`cc -O2`), blooddex with Blood 0.0.19 (`--opt s --lto full`).</sub>

| | blooddex | goosedex | zigdex |
|:---|---:|---:|---:|
| Embedded sprite data | **1,062,158 bytes** | 1,070,223 bytes | 1,076,521 bytes |
| Clean build | 4.1 s | **2.5 s** | 7.3 s |
| Runtime heap allocations | **0** | 0 | 0 |
| Lines of code, program | 603 | 457 | **330** |
| Lines of code, build-time tools and build files | 742 | 819 | **435** |
| Lines of code, tests | 144 | 94 | **39** |

What the numbers say:

- **Speed:** blooddex runs within ~0.06–0.12 ms of zigdex and goosedex on `random`, and beats goosedex on `pikachu` (1.22 ms vs 1.38 ms) and `1 25 150` (1.23 ms vs 1.31 ms). Virtually all of its runtime is Blood's runtime startup (an empty Blood binary already takes ~1.23 ms and imports 43 libSystem symbols); blooddex's own work (argument parsing, lookup, inflate, render) takes ~70–85 µs.
- **Size and memory:** Blood's `std.compress.deflate` at level 9 packs the 1472 sprites into 1,062,158 bytes — smaller than both zigdex and goosedex. Combined with compact 16-byte `Pokemon` and 8-byte `Key` tables and `--opt s --lto full`, the stripped binary lands at 1.22 MB (smaller than zigdex's 1.23 MB) with 1.61 MiB peak RSS and zero heap allocations.
- **Code:** Blood's standard library includes `std.json` and `std.compress.deflate` (which kept the build-time generator short and fast). At runtime, blooddex carries a small stack-only raw DEFLATE decoder (`src/inflate.blood`) and stack-buffered `Out` writer (`src/out.blood`) to keep runtime heap allocations at zero.
- **Build:** `make` compiles the generator, compresses all 1472 sprites, and builds the LTO binary in 4.1 seconds.

For x86-64 Linux numbers comparing `zigdex`, `goosedex` and `rattledex` (Rattle only targets x86-64 Linux), see [rattledex](https://github.com/Decryptu/rattledex).

## Installation

### Manual Installation

Download the binary for your system from the [releases page](https://github.com/Decryptu/blooddex/releases) and add it to your PATH. There are builds for macOS Apple Silicon (`aarch64`) and Linux (`x86_64` and `aarch64`).

## Building

You need the [Blood compiler](https://github.com/anomalyco/blood) (`v0.0.19` or later) on your PATH (or `make BLOOD=/path/to/blood`).

```bash
make
make test
./bench.sh
```

This will:

1. Build the sprite generator (`tools/generate`) and run it over the `assets/` directory, writing `src/pokedex.blood`
2. Compile `blooddex` with `--opt s --lto full`, strip it, and embed all 1025 Pokemon sprites and 447 alternate forms directly into the binary
3. Run Blood's unit tests (`blood test`) and verify every sprite byte-for-byte against `zigdex`, `goosedex` and `rattledex` (`./test.sh`)

## Usage

```bash
# Random Pokemon among the 1025 species, not their alternate forms (1/128 chance for shiny)
blooddex random
blooddex --random

# Specific Pokemon by name
blooddex pikachu
blooddex bulbasaur charmander squirtle

# By Pokedex number
blooddex 25
blooddex 1 4 7

# Force shiny variant
blooddex pikachu --shiny
blooddex random --shiny

# Hide Pokemon name
blooddex pikachu --hide-name
blooddex random --hide-name
```

## Shell Integration

Add to your `.zshrc` or `.bashrc`:

```bash
# Show random Pokemon on terminal start, but not in scripts, scp or sftp
[[ $- == *i* ]] && blooddex --random --hide-name

# Or with fastfetch
alias fastfetch='blooddex --random --hide-name | command fastfetch --logo-type file-raw --logo -'
```

## Project Structure

```tree
blooddex/
├── package.blood            # Package manifest
├── src/
│   ├── main.blood           # Entry point, effect wiring, random seed
│   ├── args.blood           # Argument parser
│   ├── sprites.blood        # Pokemon lookup and half-block renderer
│   ├── inflate.blood        # Stack-only raw DEFLATE decoder
│   ├── out.blood            # Stack-buffered stdout writer
│   ├── tests.blood          # Unit tests
│   └── pokedex.blood        # Generated: sprite data and lookup tables
├── tools/
│   └── generate/            # Build-time sprite embedder in Blood
├── assets/
│   ├── pokemon.json
│   └── colorscripts/
│       ├── regular/         # Normal sprites
│       └── shiny/           # Shiny variants
├── test.sh
├── bench.sh
└── Makefile
```

## Implementation Details

### Compile-Time Sprite Embedding

- `tools/generate` runs during the build, parses `assets/pokemon.json` with `std.json.Cursor`, and replays each ANSI sprite into a pixel grid
- Every sprite is stored as a palette plus two pixels per cell, with 256-color sprites converted to truecolor and transparent borders cropped
- Each Pokemon's regular and shiny sprites share one raw deflate stream compressed with `std.compress.deflate` at level 9
- Blood has no `@embedFile`, so the generator writes the blob into 17 `const` byte-string chunks (`DATA_0`..`DATA_16`, each <= 64 KiB) in `src/pokedex.blood` that no sprite or string crosses, alongside compact 16-byte `Pokemon` and 8-byte `Key` tables
- At runtime, non-shiny requests stop inflating as soon as the regular sprite's length is reached, skipping the shiny half of the stream

### Pokemon Lookup

- Case-insensitive name matching (`pikachu`, `FLABÉBÉ`, `"Charizard (Mega X)"`), with a straight or curly apostrophe (`"Farfetch'd"`)
- Slug matching (`charizard-mega-x`)
- Pokedex number (`25`, `150`)

Names and slugs are resolved with a binary search over a table sorted at build time. Unknown names and options are reported on stderr and make `blooddex` exit with status 1.

### Startup, and what Blood taught us

- `blood profile --alloc` pinpointed the only runtime heap allocations (`std.bytes.Bytes` and `std.sys.Random.bytes`). Replacing them with an 8 KiB stack-buffered `Out` writer (`src/out.blood`) calling `std.os.write_raw_all` directly and an `extern service` calling `getentropy` into `[u8; 8]` brought runtime allocations to **0 bytes**.
- Marking `inflate_raw` with `@inline(never)` prevents LLVM from duplicating the decoder across the 17 chunk-dispatch arms of `data_inflate`, cutting code size by ~10 KiB.
- `@overflow(wrap)` on the hot deflate and rendering loops lets LLVM drop overflow traps without sacrificing bounds safety.
- `blood build --opt s --lto full` shaves another ~33 KiB off the stripped binary (1.22 MB vs 1.25 MB at `--opt 3`) with virtually identical wall time.

## Command-Line Options

| Option | Short | Description |
|--------|-------|-------------|
| `--random` | `-r` | Display random Pokemon (1/128 shiny) |
| `--shiny` | `-s` | Force shiny variant |
| `--hide-name` | | Don't print Pokemon name |
| `--help` | `-h` | Show help message |

## Requirements

- Blood 0.0.19 or later (to build)
- Terminal with ANSI color support

## License

MIT

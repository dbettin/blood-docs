# bgzip

Pure-Blood RFC 1952 `gzip` compressor, decompressor, and CLI — featuring RFC 1951 DEFLATE/INFLATE and slice-by-4 CRC-32 with zero FFI.

## Packages

- **`pkg/gzip`** — Pure-Blood library implementing:
  - Slice-by-4 IEEE 802.3 CRC-32 (`crc32.blood`, four precomputed 256-entry `u32` tables)
  - RFC 1951 DEFLATE compression (`deflate.blood`, stored blocks + fixed-Huffman LZ77 with precomputed reversed-code/length/distance tables, 2-way direct hash for `-1`, and tuned hash chains for `-2..-9`)
  - RFC 1951 INFLATE decompression (`inflate.blood`, 9-bit direct Huffman lookup table, register-promoted bulk bit refill, RLE/memmove match copies, and capacity hinting)
  - RFC 1952 gzip framing, multi-member streams, zero-copy single-member fast path, and inspection (`gzip.blood`)
  - Unit & round-trip tests (`gzip_tests.blood`)
- **`apps/bgzip`** — Drop-in gzip-compatible CLI (`main.blood`, `bgzip_tests.blood`) built on `pkg/gzip`.

## Build & Test

```sh
blood test
blood lint
blood build
```

### Install as a Blood package

Blood's `blood pkg` installs third-party packages directly from Git tags (there is no central PyPI/crates.io server):

```sh
blood pkg add --name=gzip https://github.com/ChargingTrex/bgzip --tag=v0.1.0
```

## CLI Usage

```sh
bgzip [OPTIONS] [FILE...]
```

When no file is passed (or `-` is specified), `bgzip` reads from `stdin` and writes raw binary bytes to `stdout`. Short flags can be bundled (e.g., `-dk`, `-dc`, `-kf9`, `-kv`, `-tf`, `-rkf`, `-S.z`).

### Options

| Flag | Description |
| --- | --- |
| `-c`, `--stdout`, `--to-stdout` | Write output to stdout, keeping input files |
| `-d`, `--decompress`, `--uncompress` | Decompress compressed files |
| `-f`, `--force` | Overwrite existing output files |
| `-k`, `--keep` | Keep input files (do not delete after compress/decompress) |
| `-l`, `--list` | List compressed/uncompressed sizes, compression ratio, member count, and filename |
| `-n`, `--no-name` | Do not save original filename and zero mtime |
| `-N`, `--name` | Save original filename and mtime (default) |
| `-o`, `--output PATH` | Write output to `PATH` (single input file; cannot combine with `-c`) |
| `-q`, `--quiet` | Suppress non-fatal messages and warnings |
| `-r`, `--recursive` | Operate recursively on directories |
| `-S`, `--suffix SUF` | Use suffix `SUF` instead of `.gz` |
| `-t`, `--test` | Test compressed file integrity |
| `-v`, `--verbose` | Print compression/decompression ratio per file to stderr |
| `-0` .. `-9` | Compression level (`0` = stored, `1` = fast, `6` = default, `9` = best) |
| `--fast` | Alias for `-1` |
| `--best` | Alias for `-9` |
| `-V`, `--version` | Print version (`bgzip 0.1.0 (pure Blood 0.0.26)`) |
| `-h`, `--help` | Show help message |
| `--` | End of options (remaining arguments are treated as paths) |

### GNU `gzip` Feature Parity

Covers **~85% of everyday GNU `gzip` workflows**: bundled short flags, `-c`/binary stdin-stdout pipes, `-d`, `-f`, `-k`, `-l`, `-n`/`-N`, `-q`, `-r`, `-S`/`--suffix`, `-t`, `-v`, `-0..-9`, `--fast`/`--best`, `-V`/`--version`, `-h`/`--help`, `--`, multi-member streams, and full RFC 1951/1952 interop (decodes GNU dynamic-Huffman streams; `gzip -t` / `gzip -dc` pass on `bgzip` output).

Not yet implemented: dynamic Huffman encoding (so `bgzip` output is larger than GNU `gzip` on text), parallel multi-core block compression, `-a`/`--ascii`, `-L`/`--license`, and `--rsyncable`.

### Examples

```sh
# Compress a file (keeps original)
bgzip -k notes.txt

# Compress from stdin to stdout at level 9
bgzip -c --best < notes.txt > notes.txt.gz

# Compress recursively with a custom suffix and verbose ratio output
bgzip -rv -S .bgz ./docs

# Compress with no header filename or timestamp
bgzip -nk notes.txt

# Test archive integrity and list metadata
bgzip -tf notes.txt.gz
bgzip -l notes.txt.gz

# Decompress a file (bundled flags, keeps .gz archive)
bgzip -dk notes.txt.gz
```

## Benchmarks

Measured inside the `blood-toolchain` Linux container (`gzip 1.12` vs `bgzip` built with `blood build -o /tmp/bgzip_bench`, Blood `0.0.26`) on a **2,640,672-byte** Blood source corpus (median of 3 runs):

```sh
find "$PROJECTS_ROOT" -name "*.blood" -not -path "*/.*" | sort | tr "\n" "\0" | xargs -0 cat | head -c 2640672 > /tmp/corpus.blood
```

| Workload | GNU `gzip 1.12` | `bgzip` (pure Blood) | Output Size (`gzip` / `bgzip`) | Speedup |
| --- | ---: | ---: | ---: | ---: |
| Compress `-1` | 31 ms `[31, 31, 31]` | **24 ms** `[24, 24, 23]` | 751,266 B / 864,468 B | **1.29x** (22.6% faster) |
| Compress `-6` | 78 ms `[78, 78, 82]` | **37 ms** `[37, 37, 38]` | 601,920 B / 741,064 B | **2.11x** (52.6% faster) |
| Decompress `-d` (`gnu6.gz`) | 16 ms `[16, 17, 16]` | **14 ms** `[14, 14, 13]` | 2,640,672 B / 2,640,672 B | **1.14x** (12.5% faster) |
| Decompress `-d` (`blood6.gz`) | — | **14 ms** `[14, 13, 14]` | 2,640,672 B | **1.14x vs GNU `gzip -d`** |

All outputs verified byte-for-byte with `cmp`, plus bidirectional interop (`gzip -t`, `gzip -dc`, `gzip -9` → `bgzip -d`, and binary stdin/stdout pipes). Note that `bgzip` uses fixed Huffman encoding, so it trades ~15–23% larger compressed output for higher compression speed.

## License

MIT License — see [LICENSE](LICENSE).

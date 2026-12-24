# bpe (Blood)

High-performance, **100% `tiktoken`-compatible** pure-**Blood** Byte-Pair Encoding (BPE) tokenizer — **6.5×–9.3× faster single-core and 10.6×–14.4× faster 4-core than OpenAI's Rust `tiktoken 0.14.0`**, with zero external dependencies and zero-allocation hot-loop encoding.

## Why `bpe`?

- **Bit-exact OpenAI `tiktoken` compatibility** — verified with **0 token mismatches** against `tiktoken 0.14.0` across **`cl100k_base`** (GPT-4 / GPT-3.5), **`o200k_base`** (GPT-4o / o1 / o3), and **`r50k_base`** (GPT-2) over contractions, numbers, source code, whitespace/CRLF, CJK/Arabic/Cyrillic/Greek/combining-mark Unicode, emojis, long runs (`>= 128B`), and special tokens.
- **Regex-free deterministic Unicode pre-tokenizer** — replaces backtracking `fancy-regex` with a table-driven UTF-8 state machine (`pretokenize.blood` + `unicode_table.blood`) generated directly from `tiktoken 0.14.0`'s Unicode property classes.
- **Packed `u64` inline keys + O(1) 2-byte LUT** — tokens `< 8` bytes pack directly into a `u64` key (equal keys guarantee exact byte equality without touching the token arena), and all 2-byte merges hit a direct 65,536-entry flat table with zero hashing.
- **Hybrid `merge_short` + O(n log n) heap `merge_long`** — stays fast even on adversarial megabyte single-character runs, with a reusable `EncodeScratch` verified at **`@budget(max_heap_allocs: 0)`** on warmed `encode_into`.
- **Multi-core batch encoding** — `Tokenizer.encode_batch` runs lock-free across all CPU cores via `std.tasks.par_map_dynamic`.
- **In-library BPE training (`bpe.train`) + zero-capability pure core** — train custom tokenizers or parse `.tiktoken` text with **zero OS capabilities**; `from_tiktoken_file` uses `std.sys.Fs` and is tested on `std.sys.MemFs()`.
- **Zero external dependencies**, `0` `blood lint` findings, property-tested with `std.Tape`.

## Benchmarks vs OpenAI `tiktoken 0.14.0` (Rust)

Measured on Linux `aarch64` (4-core ARM, 181.8 KiB mixed English prose + Blood source code + Markdown + multilingual Unicode corpus, Blood `v0.0.19 -O3` vs `tiktoken 0.14.0` Rust/PyO3; **0 token mismatches** across all 3 encodings):

| Encoding | Tokens | `bpe` Blood `-O3` (1-core) | `tiktoken 0.14.0` Rust (1-core) | Speedup (1-core) | `bpe` Blood `-O3` (4-core) | `tiktoken 0.14.0` Rust (4-core) | Speedup (4-core) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `cl100k_base` (100k vocab) | 51,825 | **44.3 MB/s** | 4.8 MB/s | **9.2× faster** | **75.2 MB/s** | 5.9 MB/s | **12.7× faster** |
| `o200k_base` (200k vocab) | 50,427 | **65.4 MB/s** | 10.1 MB/s | **6.5× faster** | **153.1 MB/s** | 10.6 MB/s | **14.4× faster** |
| `r50k_base` (50k vocab) | 78,414 | **58.5 MB/s** | 6.3 MB/s | **9.3× faster** | **133.2 MB/s** | 12.6 MB/s | **10.6× faster** |

Reproduce library checks, tests, and microbenchmarks locally:

```sh
blood check && blood lint && blood test && blood bench --samples 15
```

## Installation

```sh
# Pure zero-capability mode (from_tiktoken_str, from_ranks, bpe.train, encode/decode):
blood pkg add github:superintelligenceco/bpe@v0.1.0

# With filesystem loading (`Tokenizer.from_tiktoken_file`):
blood pkg add github:superintelligenceco/bpe@v0.1.0 --caps=Fs
```

## Quick Start

```blood
namespace app

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, bpe.BpeError } {
    // Train a custom BPE tokenizer in pure Blood (zero OS caps, zero external files)
    let corpus = "Blood makes systems programming fast and safe. Blood makes tokenizers fast.\n"
    let tok = bpe.train(corpus, 290u32, bpe.Pattern.Cl100k)?

    // Or load an official OpenAI .tiktoken vocabulary (requires --caps=Fs for file I/O):
    // let tok = bpe.Tokenizer.from_tiktoken_file("o200k_base.tiktoken", bpe.Pattern.O200k.special_tokens())?
    //     .with_pattern(bpe.Pattern.O200k)

    // Zero-allocation encoding loop with reusable EncodeScratch
    let scratch = bpe.EncodeScratch.with_capacity(256u64)
    let ids: Vec<u32> = Vec.with_capacity(256u64)
    tok.encode_into("Blood makes tokenizers fast!", mut scratch, mut ids)

    let text = tok.decode(ids.view_of())
    std.sys.Stdio.write_out("tokens=${ids.len()} decoded=$text\n")?
}
```

## API Overview

| Type / Function | Description |
| --- | --- |
| `bpe.Pattern` | `Pattern.Cl100k`, `Pattern.O200k`, `Pattern.R50k` + `Pattern.special_tokens()` |
| `Tokenizer.from_tiktoken_str` / `from_tiktoken_file` | Load standard `<base64> <rank>` `.tiktoken` vocabularies |
| `Tokenizer.from_ranks` / `to_tiktoken_str` | Build from `Map<Vec<u8>, u32>` or serialize back to `.tiktoken` |
| `bpe.train` | Train a deterministic byte-level BPE tokenizer from any byte corpus |
| `Tokenizer.encode_into` / `EncodeScratch` | Zero-allocation hot-path encoding into caller-owned buffers |
| `Tokenizer.encode_ordinary` / `encode_bytes` | Encode plain text or arbitrary raw bytes (safe for untrusted user text) |
| `Tokenizer.encode_with_special` / `encode_with_special_into` | Encode recognizing special tokens (earliest, then longest wins) |
| `Tokenizer.encode_batch` | Multi-core parallel batch encoding via `std.tasks.par_map_dynamic` |
| `Tokenizer.count_tokens` / `count_tokens_with` | Count tokens without allocating an output `Vec<u32>` |
| `Tokenizer.decode` / `decode_bytes` / `try_decode_bytes` / `decode_into` | O(1) flat-arena decoding |

## License

MIT

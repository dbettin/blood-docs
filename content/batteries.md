---
title: Batteries included
description: The libraries that ship with Blood, from SQL and HTTP to native UI, compression, regex and image codecs, and how to add one.
---

## The libraries live with the compiler

Blood's packages are in the same repository as the compiler and are tested with it on every change. `blood pkg add csv` fetches the version that matches your compiler, so a library and the compiler can't drift apart. Most are written in Blood all the way down: the SQLite engine, the TLS stack, the regex engine and the image codecs included.

```sh
blood pkg add csv
blood map 'csv.*' --docs     # what it offers
```

Some of it is already in the standard library, with nothing to add:

```blood
test "gzip round trip" {
    let text = "blood blood blood blood blood blood"
    let packed = std.compress.gzip.compress(text)
    let back = std.compress.gzip.decompress(packed, 1024)?
    assert back.len() == text.len()
    assert packed.len() < text.len()
}
```

`std` covers JSON, gzip, Deflate and Zstandard, hashing, SHA-2 and other cryptography, UTF-8 text, paths, time, SIMD, tasks and channels, and the file, socket, process and clock services. See [Standard library](std).

> [!WARNING]
> Packages marked *early* below have had the least use; expect bugs and API changes. Blood's cryptography and TLS (`std.crypto`, `tls`, `jwt`, `bls`, `kzg`, `merkle`, `secp256k1`) are unaudited. Don't use them in production.

## Apps and terminals

| Package | Does |
|---|---|
| `ui` | GPU-drawn native windows on macOS, Linux and Windows, plus iOS, Android and the web. See [Native UI](native-ui) |
| `ui.app`, `ui.desktop` | Run a desktop app; file dialogs, links, badges, notifications |
| `tui` | Full-screen and inline terminal apps |
| `terminal`, `vt`, `pty` | Terminal input and drawing; a terminal emulator without a window; programs in a pseudo-terminal |
| `motion` | Springs, easing curves and sequences |

## Databases

| Package | Does |
|---|---|
| `sql`, `sql.sqlite`, `sql.pg` | One interface for SQL, with rows decoded into your structs. See [HTTP and SQL](http-sql) |
| `bsqlite` | Reads and writes SQLite 3 files, in Blood. Also usable from C and WebAssembly |
| `pg` | A PostgreSQL client |
| `kv` | An embedded key-value store |
| `redis` *(early)* | A Redis client |

## Networking

| Package | Does |
|---|---|
| `http` | HTTP/1.1 and HTTP/2 clients and servers, routing, SSE and WebSockets |
| `http.h3` *(early)*, `quic` *(early)* | HTTP/3 and QUIC |
| `tls`, `tls.io` | TLS 1.3 and certificate checks |
| `grpc` | gRPC clients and servers |
| `jsonrpc` *(early)* | JSON-RPC 2.0 |
| `jwt` *(early)* | JSON Web Tokens |
| `ratelimit` *(early)*, `schedule`, `pool` | Rate limits; retry schedules with jitter; bounded resource pools |

## Data formats

| Package | Does |
|---|---|
| `csv` | CSV and TSV, with SIMD scanning |
| `toml` | Parse, edit and format TOML, keeping comments |
| `yaml` *(early)* | YAML 1.2.2 |
| `xml` | XML 1.0, a chunk at a time |
| `md` | Markdown and GFM to HTML or terminal text |
| `proto`, `proto.gen` | Protobuf, with code generation |
| `cbor` *(early)*, `msgpack` *(early)* | Binary encodings |
| `arrow` *(early)*, `parquet` *(early)* | Columnar data |
| `pdf` | Read, split and merge PDFs; extract text |
| `config` | Settings from `.env` and TOML, with secrets kept out of errors |
| `semver` *(early)*, `gguf` *(early)*, `mermaid` | Versions; model file headers; diagrams to SVG |

## Compression and archives

| Package | Does |
|---|---|
| `std.compress` | gzip, Deflate and Zstandard |
| `brotli` | Brotli decoding |
| `lz4` *(early)*, `snappy` *(early)*, `xz` *(early)* | More codecs |
| `zip`, `tar` | Archives |

## Text and search

| Package | Does |
|---|---|
| `regex` | Regular expressions. Powers `bgrep`, which is faster than ripgrep on three of six [benchmark](benchmarks) searches and ties on the rest |
| `diff` | Diffs, patches and three-way merges |
| `fuzzy` | Scored fuzzy matching for pickers |
| `syntax`, `tree_sitter` | A fast highlighting lexer for ten languages; Tree-sitter grammars with incremental edits |
| `grammar` | Constrain model output to a JSON Schema, regex or EBNF grammar |
| `ansi` | Find terminal control sequences in text |

## Graphics, audio and math

| Package | Does |
|---|---|
| `image` | Decode, resize and encode images |
| `color`, `svg`, `shader` | Color spaces and LUTs; SVG on the CPU; WGSL shaders that also run on the CPU |
| `audio`, `flac` *(early)*, `ffv1` *(early)* | Sound synthesis; lossless audio and video |
| `math`, `math.tex` | Vectors, matrices, quaternions; LaTeX math layout |
| `blas` *(early)*, `kmeans`, `noise` | Linear algebra; clustering; procedural noise |
| `decimal` *(early)*, `rational` *(early)*, `uint` *(early)* | Exact money math; fractions; 128- to 512-bit integers |
| `bitmap`, `cache`, `graph`, `sketch`, `trie` *(all early)* | Roaring bitmaps; LRU and TinyLFU caches; graphs; Bloom filters and HyperLogLog; radix tries |
| `time`, `timeline` | Time zones; frame timing for video |

## Systems and testing

| Package | Does |
|---|---|
| `verify` | Property tests, model checking and simulation. See [Model checking](model-checking) |
| `abi` | C, Metal, WGSL and HLSL declarations from Blood types |
| `objc`, `jni` *(early)* | Objective-C and Java interop |
| `binfmt` | ELF, Mach-O, PE, archives and DWARF line tables |
| `git` *(early)* | Read a local Git repository |
| `walk`, `watch` | Walk directories honoring `.gitignore`; watch a tree for changes |
| `log`, `metrics` *(early)*, `otel` *(early)* | Where logs go; Prometheus metrics; OpenTelemetry tracing |

## Apps built on them

The Blood repository also has complete tools built from these packages: `bgrep` (a grep), `bfd` (a find), `bjq` (a jq), plus the examples in `examples/`, such as an LLM gateway. They're the programs the [benchmarks](benchmarks) race against ripgrep, fd and jq.

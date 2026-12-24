---
title: Batteries included
description: The packages that ship with Blood, and how to add one to a project.
---

## The libraries live with the compiler

Blood's packages are in the compiler's repository and are tested with it on every change. `blood pkg add csv` fetches the version that matches your compiler. Most are written entirely in Blood, including the SQLite engine, the TLS stack, the regex engine and the image codecs.

```sh
blood pkg add csv
blood map 'csv.*' --docs     # what it offers
```

Some of this is in the standard library, so there's no package to add:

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
> Packages marked *early* below have had the least testing and use, so expect more bugs and API changes there. Nobody has audited Blood's cryptography or TLS: `std.crypto`, BLAKE3 in `std.hash`, `tls`, `bls`, `kzg`, `merkle`, `secp256k1`, and anything built on them, such as `jwt`. Don't use them in production.

Each name below links to the package's folder in the Blood repository at v0.0.21, and most folders have a README. The groups and the *early* marks follow [`pkg/README.md`](https://github.com/anomalyco/blood/blob/v0.0.21/pkg/README.md). A name with a dot, such as `sql.sqlite`, is a separate package that you add on its own.

## Data formats

- [`arrow`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/arrow) *(early)*: Apache Arrow arrays, record batches, compute kernels and IPC files
- [`cbor`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/cbor) *(early)*: CBOR encoding and decoding
- [`config`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/config): Settings merged from `.env` and TOML, with secrets kept out of errors
- [`csv`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/csv): CSV and TSV reading and writing
- [`gguf`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/gguf) *(early)*: GGUF model headers, metadata and tensor tables
- [`md`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/md): Markdown and GFM to HTML or terminal text
- [`mermaid`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/mermaid): Mermaid diagrams, laid out and exported as SVG
- [`msgpack`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/msgpack) *(early)*: MessagePack encoding and decoding
- [`parquet`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/parquet) *(early)*: Reads Apache Parquet files
- [`pdf`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/pdf): Reads, splits and merges PDFs, and extracts raw text
- [`proto`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/proto): Protobuf encoding and decoding
- [`proto.gen`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/proto/gen): Protobuf code generation
- [`semver`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/semver) *(early)*: Semantic versions and version requirements
- [`toml`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/toml): Parses, edits and formats TOML, keeping comments
- [`xml`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/xml): Scans XML 1.0 a chunk at a time
- [`yaml`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/yaml) *(early)*: Parses and writes YAML 1.2.2

## Compression and archives

- [`brotli`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/brotli): Decodes Brotli
- [`lz4`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/lz4) *(early)*: LZ4 blocks and frames
- [`snappy`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/snappy) *(early)*: Snappy blocks and frames
- [`tar`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/tar): Tar archives (USTAR, PAX and GNU)
- [`xz`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/xz) *(early)*: XZ and LZMA2
- [`zip`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/zip): ZIP archives

Gzip, Deflate and Zstandard are in `std.compress`.

## Databases

- [`bsqlite`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/bsqlite): Reads and writes SQLite 3 files, in Blood
- [`bsqlite.cabi`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/bsqlite/cabi): `bsqlite` for C and WebAssembly
- [`kv`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/kv): An embedded key-value store
- [`pg`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/pg): A PostgreSQL client
- [`redis`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/redis) *(early)*: A Redis client
- [`sql`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/sql): One interface for SQL databases. See [HTTP and SQL](http-sql).
- [`sql.sqlite`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/sql/sqlite): `sql` on SQLite, through `bsqlite`
- [`sql.pg`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/sql/pg): `sql` on PostgreSQL, through `pg`

## Networking

- [`grpc`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/grpc): GRPC clients and servers
- [`http`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/http): HTTP/1.1 and HTTP/2 clients and servers, routing, SSE and WebSockets. See [HTTP and SQL](http-sql).
- [`http.h3`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/http/h3) *(early)*: HTTP/3 over `quic`
- [`http.tls`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/http/tls): HTTPS for `http` clients
- [`jsonrpc`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/jsonrpc) *(early)*: JSON-RPC 2.0 messages, clients and servers
- [`jwt`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/jwt) *(early)*: Signs and verifies JSON Web Tokens
- [`quic`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/quic) *(early)*: QUIC through ngtcp2 and OpenSSL
- [`tls`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/tls): TLS 1.3 and certificate checks, without sockets
- [`tls.io`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/tls/io): TLS 1.3 over sockets

## Text and search

- [`ansi`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/ansi): Finds terminal control sequences in text
- [`diff`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/diff): Diffs, patches and three-way merges
- [`fuzzy`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/fuzzy): Scored fuzzy matching for pickers
- [`grammar`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/grammar): Constrains model output to a JSON Schema, regex or EBNF grammar
- [`regex`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/regex): Regular expressions
- [`syntax`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/syntax): A fast lexer for highlighting ten languages
- [`tree_sitter`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/tree_sitter): Runs Tree-sitter grammars, with incremental edits

## Collections and numbers

- [`bitmap`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/bitmap) *(early)*: Dense and Roaring bitmaps
- [`blas`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/blas) *(early)*: Vector and matrix routines in Blood
- [`blas.cblas`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/blas/cblas) *(early)*: `blas` on Accelerate and OpenBLAS
- [`cache`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/cache) *(early)*: Bounded caches with LRU or TinyLFU eviction and expiry
- [`decimal`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/decimal) *(early)*: Exact decimal arithmetic for money
- [`graph`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/graph) *(early)*: Graphs, traversals and shortest paths
- [`kmeans`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/kmeans): K-means clustering
- [`math`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/math): 2D and 3D vectors, matrices and quaternions
- [`math.tex`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/math/tex): Parses and lays out LaTeX math
- [`pool`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/pool): Bounded pools for connections and other resources
- [`ratelimit`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/ratelimit) *(early)*: Token-bucket rate limits
- [`rational`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/rational) *(early)*: Exact fractions
- [`schedule`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/schedule): Retry and repeat schedules with jitter
- [`sketch`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/sketch) *(early)*: Bloom and cuckoo filters, HyperLogLog, Count-Min and KLL
- [`trie`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/trie) *(early)*: Radix tries and IP routing tables
- [`uint`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/uint) *(early)*: 128, 256 and 512-bit unsigned integers

## Cryptography

- [`bls`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/bls) *(early)*: BLS12-381 signatures, through the native `blst` library
- [`kzg`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/kzg) *(early)*: KZG polynomial commitments, through `blst`
- [`merkle`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/merkle) *(early)*: Merkle trees and inclusion proofs
- [`secp256k1`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/secp256k1) *(early)*: ECDSA verification and key recovery, through `libsecp256k1`

Hashes, SHA-2, AES-GCM, ChaCha20 and Ed25519 are in `std.hash` and `std.crypto`.

## Interfaces

- [`ui`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/ui): Native windows on macOS, Linux and Windows, plus iOS, Android and the web. See [Native UI](native-ui).
- [`ui.app`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/ui/app): Runs a desktop `ui` app
- [`ui.desktop`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/ui/desktop): File dialogs, links, dock badges and notifications on macOS; dialogs and links on Windows
- [`ui.terminal`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/ui/terminal): A terminal pane for `ui`
- [`ui.android`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/ui/android): The Android host for `ui`
- [`ui.web`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/ui/web): The browser host for `ui`
- [`tui`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/tui): Full-screen and inline terminal apps. See [Native UI](native-ui#terminal-apps).
- [`terminal`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/terminal): Terminal screens, input decoding and drawing, under `tui`
- [`vt`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/vt): A terminal emulator without a window
- [`pty`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/pty): Starts programs in a pseudo-terminal
- [`ui.inbox`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/ui/inbox): Brings results from background work to the UI thread
- [`ui.inbox.darwin`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/ui/inbox/darwin): `ui.inbox` on the macOS and iOS main queue
- [`ui.authority`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/ui/authority): Input routing and control lifetimes, under `ui`
- [`ui.doc`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/ui/doc): The text document that editors share, under `ui`
- [`ui.handoff`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/ui/handoff): App state carried across code reloads, under `ui`
- [`ui.render_plan`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/ui/render_plan): The render pass graph, under `ui`
- [`ui.tokens`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/ui/tokens): Themes, keys and text measurement shared by `ui` and `tui`

## Graphics, audio and time

- [`audio`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/audio): Sound synthesis and scores
- [`audio.sfx`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/audio/sfx): Ready-made sound effects
- [`color`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/color): Color spaces, corrections and `.cube` LUTs
- [`ffv1`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/ffv1) *(early)*: Reads and writes FFV1 lossless video frames
- [`flac`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/flac) *(early)*: Reads and writes FLAC audio
- [`gpu`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/gpu): Building blocks for GPU hosts, with a simulator for tests
- [`image`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/image): Decodes, resizes and encodes images
- [`image.cabi`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/image/cabi): `image` for C and WebAssembly
- [`materials`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/materials): Twenty OpenPBR materials and procedural surfaces
- [`motion`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/motion): Springs, easing curves and sequences
- [`noise`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/noise): Seeded procedural noise
- [`shader`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/shader): WGSL fragment shaders that also run on the CPU
- [`svg`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/svg): Parses SVG and draws it on the CPU
- [`time`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/time): Time zones
- [`timeline`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/timeline): Frame and shutter timing for video

## Systems and testing

- [`abi`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/abi): C, Metal, WGSL and HLSL headers from Blood structs
- [`binfmt`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/binfmt): ELF, Mach-O, PE, archives and DWARF line tables
- [`blood_core`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/core): Shared types for assets, snapshots and caches
- [`git`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/git) *(early)*: Reads a local Git repository: index, objects, refs, history, diffs and status
- [`jni`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/jni) *(early)*: Java Native Interface bindings
- [`log`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/log): Where `std.Log` output goes: stderr, files or memory
- [`log.otlp`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/log/otlp): Sends `std.Log` output to an OpenTelemetry collector
- [`metrics`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/metrics) *(early)*: Prometheus counters, gauges and histograms
- [`objc`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/objc): Objective-C interop
- [`otel`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/otel) *(early)*: OpenTelemetry tracing
- [`verify`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/verify): Property tests, model checking and simulation. See [Model checking](model-checking).
- [`walk`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/walk): Walks directories, following `.gitignore`
- [`watch`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/watch): Watches a directory tree for changes
- [`watch.cabi`](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/watch/cabi): `watch` for C

## Apps built on them

The Blood repository also has complete tools built from these packages, `bgrep` (a grep), `bfd` (a find) and `bjq` (a jq), plus the examples in `examples/`, such as an LLM gateway. The [benchmarks](benchmarks) compare the three tools with ripgrep, fd and jq.

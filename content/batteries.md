---
title: First-party packages
description: First-party packages live in the same repository as the compiler.
---

Most first-party packages are written entirely in Blood, including the SQLite engine, the TLS stack, the regex engine and the image codecs. Each one is tested with the compiler on every change.

## Adding a package

`blood pkg add csv` fetches the version of `csv` that matches the compiler you have:

```sh
blood pkg add csv
blood map 'csv.*' --docs     # what it offers
```

If you don't know the name, search for it. This works without a project or a connection:

```text
$ blood pkg search brotli
brotli  [pure]  Brotli codec  (blood pkg add brotli)
```

The brackets show the capabilities the package needs. `pure` means none.

Gzip and some other common formats are in the standard library and need no package:

```blood
test "gzip round trip" {
    let text = "blood blood blood blood blood blood"
    let packed = std.compress.gzip.compress(text)
    let back = std.compress.gzip.decompress(packed, 1024)?
    assert back.len() == text.len()
    assert packed.len() < text.len()
}
```

The standard library, [`std`](std), covers JSON, gzip, Deflate and Zstandard, hashing, SHA-2 and other cryptography, UTF-8 text, paths, time, SIMD, tasks and channels, and the file, socket, process and clock services.

> [!WARNING]
> Packages marked *early* have had the least testing and use. Expect more bugs and API changes in them. Nobody has audited Blood's cryptography or TLS: `std.crypto`, BLAKE3 in `std.hash`, `tls`, `crypto`, `bls`, `kzg`, `merkle`, `secp256k1`, and anything built on them, such as `jwt`. Don't use them in production.

Each package name links to its folder in the Blood repository at v{{VERSION}}, where most have a README. The groups and the *early* marks follow [`pkg/README.md`](https://github.com/anomalyco/blood/blob/v{{VERSION}}/pkg/README.md). The *alpha* marks come from the packages' own READMEs. A name with a dot, such as `sql.sqlite`, is a separate package that you add on its own.

## Data formats

- [`arrow`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/arrow) *(early)*: Apache Arrow arrays, record batches, compute kernels and IPC files
- [`bibtex`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/bibtex) *(early)*: Reads BibTeX databases. New in 0.0.29
- [`cbor`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/cbor) *(early)*: CBOR encoding and decoding
- [`config`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/config): Settings from `.env` and TOML files, with secrets kept out of errors
- [`csv`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/csv): CSV and TSV reading and writing
- [`epub`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/epub) *(early)*: Reads and writes EPUB books. New in 0.0.29
- [`gguf`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/gguf) *(early)*: GGUF model headers, metadata and tensor tables
- [`html`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/html) *(early)*: Escapes HTML, CSS, JavaScript and URLs for where they appear, with `html"..."` strings that escape what you interpolate. Since 0.0.29 it also [parses HTML](text-formats#reading-html) into a tree
- [`md`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/md): Markdown and GFM to HTML or terminal text
- [`mermaid`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/mermaid): Mermaid flowcharts, pie charts, and sequence, state and class diagrams, laid out and exported as SVG. `render_text` draws a diagram as plain text for a terminal, with box-drawing characters or ASCII, and `to_text` does the same for a diagram you already laid out
- [`msgpack`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/msgpack) *(early)*: MessagePack encoding and decoding
- [`parquet`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/parquet) *(early)*: Reads and writes Apache Parquet files
- [`pdf`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/pdf) *(alpha)*: Reads, splits and merges PDFs, and extracts raw text. Since 0.0.29 it also reads the title, page sizes and outline
- [`proto`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/proto): Protobuf encoding and decoding
- [`proto.gen`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/proto/gen): Protobuf code generation
- [`semver`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/semver) *(early)*: Semantic versions and version requirements
- [`toml`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/toml): Parses, edits and formats TOML, keeping comments
- [`xml`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/xml): Scans XML 1.0 a chunk at a time, and writes it
- [`yaml`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/yaml) *(early)*: Parses and writes YAML 1.2.2

## Compression and archives

- [`brotli`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/brotli): Compresses and decompresses Brotli
- [`lz4`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/lz4) *(early)*: LZ4 blocks and frames
- [`snappy`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/snappy) *(early)*: Snappy blocks and frames
- [`tar`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/tar): Tar archives (USTAR, PAX and GNU)
- [`xz`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/xz) *(early)*: XZ and LZMA2
- [`zip`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/zip): ZIP archives

Gzip, Deflate and Zstandard are in `std.compress`.

## Databases

- [`bsqlite`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/bsqlite): Reads and writes SQLite 3 files, in Blood
- [`bsqlite.cabi`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/bsqlite/cabi): `bsqlite` for C and WebAssembly
- [`kv`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/kv): An embedded key-value store
- [`pg`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/pg): A PostgreSQL client
- [`redis`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/redis) *(early)*: A Redis client
- [`sql`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/sql): [One interface for SQL databases](sql)
- [`sql.sqlite`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/sql/sqlite): `sql` on SQLite, through `bsqlite`
- [`sql.pg`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/sql/pg): `sql` on PostgreSQL, through `pg`

## Networking

- [`grpc`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/grpc): gRPC clients and servers
- [`http`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/http): [HTTP/1.1 and HTTP/2 clients and servers](http), routing, OpenAPI, SSE and WebSockets
- [`http.h3`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/http/h3) *(early)*: HTTP/3 clients and servers over `quic`, with QPACK and HTTP/3 datagrams. It has no server push, priorities or 0-RTT requests yet
- [`http.tls`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/http/tls): HTTPS for `http` clients
- [`jsonrpc`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/jsonrpc) *(early)*: JSON-RPC 2.0 messages, clients and servers
- [`jwt`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/jwt) *(early)*: Signs and verifies JSON Web Tokens
- [`mcp`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/mcp) *(early)*: Model Context Protocol servers, and [`mcp.stdio`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/mcp/stdio) to run one over standard I/O. Since 0.0.27 it also has a client, [`mcp.client`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/mcp/client), which [`mcp.process`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/mcp/process) connects to a server it starts as a subprocess; Streamable HTTP for both sides in [`mcp.http`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/mcp/http); OAuth helpers in [`mcp.oauth`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/mcp/oauth); the Events, Skills and Tasks extensions in [`mcp.events`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/mcp/events), [`mcp.skills`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/mcp/skills) and [`mcp.tasks`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/mcp/tasks); and an in-memory client and server pair for tests in [`mcp.testing`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/mcp/testing)
- [`quic`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/quic) *(early)*: QUIC v1 through ngtcp2 and OpenSSL, on macOS and Linux only. It has no 0-RTT, client certificates, Retry tokens or client connection migration yet, and one `Server` runs on one socket and one thread
- [`s3.sigv4`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/s3/sigv4) *(early)*: Signs AWS requests and presigned URLs with SigV4, for S3 and other AWS APIs. It sends nothing itself, so pair it with `http`. New in 0.0.29
- [`tls`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/tls): TLS 1.3 and certificate checks, without sockets
- [`tls.awslc`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/tls/awslc) *(early)*: TLS 1.3 clients and servers on AWS-LC, linked statically. New in 0.0.28, replacing `tls.openssl`
- [`tls.io`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/tls/io): TLS 1.3 over sockets

## Text and search

- [`ansi`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/ansi): Finds terminal control sequences in text
- [`diff`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/diff): Diffs, patches and three-way merges
- [`fuzzy`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/fuzzy): Scored fuzzy matching for pickers
- [`grammar`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/grammar): Constrains model output to a JSON Schema, regex or EBNF grammar
- [`regex`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/regex): Regular expressions
- [`syntax`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/syntax): A fast lexer for highlighting ten languages
- [`text.font`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/text/font) *(early)*: Reads TrueType and OpenType fonts
- [`tree_sitter`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/tree_sitter) *(alpha)*: Runs Tree-sitter grammars, with incremental edits. It reads grammars only as prebuilt `.bstb` tables, and Blood ships no tool to make them

## Collections and numbers

- [`bitmap`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/bitmap) *(early)*: Roaring bitmaps, for large sets of integers
- [`blas`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/blas) *(early)*: Vector and matrix routines in Blood
- [`blas.cblas`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/blas/cblas) *(early)*: `blas` on Accelerate and OpenBLAS
- [`cache`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/cache) *(early)*: Bounded caches with LRU or TinyLFU eviction and expiry. Callers that miss the same key can share one load
- [`decimal`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/decimal) *(early)*: Exact decimal arithmetic for money
- [`graph`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/graph) *(early)*: Graphs, traversals and shortest paths
- [`kmeans`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/kmeans): K-means clustering
- [`math`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/math): 2D and 3D vectors, matrices and quaternions in `f32`, with `f64` versions in `DVec2`, `DVec3`, `DVec4`, `DMat3`, `DMat4` and `DQuat`
- [`math.tex`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/math/tex): Parses and lays out LaTeX math
- [`pool`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/pool): Bounded pools for connections and other resources
- [`ratelimit`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/ratelimit) *(early)*: Token-bucket and GCRA rate limits
- [`rational`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/rational) *(early)*: Exact fractions
- [`schedule`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/schedule): Retry and repeat schedules with backoff, jitter and cron expressions
- [`sketch`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/sketch) *(early)*: Bloom and cuckoo filters, HyperLogLog, Count-Min and KLL
- [`trie`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/trie) *(early)*: Radix tries and IP routing tables
- [`uint`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/uint) *(early)*: 128, 256 and 512-bit unsigned integers

## Cryptography

- [`bls`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/bls) *(early)*: BLS12-381 signatures, through the native `blst` library
- [`crypto`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/crypto) *(early)*: One interface for cryptography, so you can swap the library behind it
- [`crypto.awslc`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/crypto/awslc) *(early)*: `crypto` on AWS-LC and the reference Argon2, linked statically. New in 0.0.28, replacing `crypto.openssl`. Since 0.0.29 it also [signs with RSA and ECDSA](security#signing-with-rsa-and-ecdsa)
- [`kzg`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/kzg) *(early)*: KZG polynomial commitments, through `blst`
- [`merkle`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/merkle) *(early)*: Merkle trees and inclusion proofs
- [`secp256k1`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/secp256k1) *(early)*: ECDSA verification and key recovery, through `libsecp256k1`

Hashes, SHA-2, AES-GCM, ChaCha20 and Ed25519 are in `std.hash` and `std.crypto`.

## Interfaces

- [`ui`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/ui): [Native windows](native-ui) on macOS, Linux and Windows, plus iOS, Android and the web
- [`ui.app`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/ui/app): Runs a desktop `ui` app
- [`ui.desktop`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/ui/desktop): File dialogs, links, dock badges and notifications on macOS; dialogs and links on Windows
- [`ui.terminal`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/ui/terminal): A terminal pane for `ui`
- [`ui.android`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/ui/android): The Android host for `ui`
- [`ui.web`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/ui/web): The browser host for `ui`
- [`tui`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/tui): [Full-screen and inline terminal apps](native-ui#terminal-apps)
- [`terminal`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/terminal): Terminal screens, input decoding and drawing, under `tui`
- [`vt`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/vt): A terminal emulator without a window
- [`pty`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/pty): Starts programs in a pseudo-terminal
- [`ui.authority`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/ui/authority): Input routing and control lifetimes, under `ui`
- [`ui.doc`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/ui/doc): The text document that editors share, under `ui`
- [`ui.handoff`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/ui/handoff): App state carried across code reloads, under `ui`
- [`ui.render_plan`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/ui/render_plan): The render pass graph, under `ui`
- [`ui.tokens`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/ui/tokens): Themes, keys and text measurement shared by `ui` and `tui`

## Graphics, audio and time

- [`audio`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/audio): Sound synthesis and scores
- [`audio.sfx`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/audio/sfx): Ready-made sound effects
- [`color`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/color): Color spaces, corrections and `.cube` LUTs
- [`ffv1`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/ffv1) *(early)*: Reads and writes FFV1 lossless video frames
- [`flac`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/flac) *(early)*: Reads and writes FLAC audio
- [`gpu`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/gpu): Building blocks for GPU hosts, with a simulator for tests
- [`image`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/image): Decodes, resizes and encodes PNG, JPEG, GIF, WebP, BMP, QOI, PPM, TGA and TIFF. `png_decode_16` and `tiff_decode_16` keep 16-bit samples in an `Image16`, and `png_encode_16` and `tiff_encode_16` write them
- [`image.cabi`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/image/cabi): `image` for C and WebAssembly
- [`materials`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/materials): Twenty OpenPBR materials and procedural surfaces
- [`motion`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/motion): Springs, easing curves and sequences
- [`noise`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/noise): Seeded procedural noise
- [`shader`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/shader): WGSL fragment shaders that also run on the CPU
- [`svg`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/svg) *(alpha)*: Parses SVG and draws it on the CPU
- [`time`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/time): Time zones
- [`timeline`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/timeline): Frame and shutter timing for video

## Systems and testing

- [`abi`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/abi): C, Metal, WGSL and HLSL headers from Blood structs
- [`binfmt`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/binfmt): ELF, Mach-O, PE, archives and DWARF line tables
- [`blood_core`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/core): Shared types for assets, snapshots and caches
- [`git`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/git) *(early)*: Reads a local Git repository: index, objects, refs, history, diffs and status
- [`git.config`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/git/config) *(early)*: Reads Git config files
- [`jni`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/jni) *(early)*: Java Native Interface bindings
- [`log`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/log): Where `std.Log` output goes: stderr, files or memory
- [`lua`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/lua) *(early)*: A sandboxed Lua 5.1 interpreter
- [`metrics`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/metrics) *(early)*: Prometheus counters, gauges and histograms
- [`objc`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/objc): Objective-C interop
- [`otel`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/otel) *(early)*: OpenTelemetry traces, metrics and logs
- [`otel.grpc`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/otel/grpc) *(early)*: Sends them to a collector over gRPC
- [`otel.http`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/otel/http) *(early)*: Sends them over HTTP, `std.Log` output included
- [`verify`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/verify): Property tests, [model checking](model-checking) and simulation
- [`walk`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/walk): Walks directories, following `.gitignore`
- [`watch`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/watch): Watches a directory tree for changes
- [`watch.cabi`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/watch/cabi): `watch` for C

## Apps built on them

The Blood repository also has complete tools built from these packages: `bgrep` (a grep), `bfd` (a find) and `bjq` (a jq). The [benchmarks](benchmarks) compare them with ripgrep, fd and jq. The programs in `examples/`, like the LLM gateway, use the same packages.

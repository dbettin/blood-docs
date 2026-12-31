---
title: Package reference
description: Every package that ships with Blood, with its README and all 19947 public items.
---

Blood's own packages live in its repository and are versioned with the compiler. [First-party packages](batteries) sorts them by what they're for. Add one with `blood pkg add NAME`, and look things up offline with `blood map 'NAME.*' --docs`.

Packages marked early have had the least testing. Blood's cryptography and TLS are **unaudited**, so don't use them in production.

| Package | What it does | Items |
|---|---|---|
| [abi](pkg-abi) | C, Metal, WGSL and HLSL headers from Blood structs. | 20 |
| [ansi](pkg-ansi) | Finds terminal control sequences in text. | 6 |
| [arrow](pkg-arrow) | Early. Apache Arrow arrays, record batches, compute kernels and IPC files. | 449 |
| [audio](pkg-audio) | Sound synthesis, scores and ready-made effects. | 776 |
| [bibtex](pkg-bibtex) | Early. BibTeX database reader. | 6 |
| [binfmt](pkg-binfmt) | ELF, Mach-O, PE, archives and DWARF line tables. | 405 |
| [bitmap](pkg-bitmap) | Early. Roaring bitmaps. | 89 |
| [blas](pkg-blas) | Early. Vector and matrix routines, in Blood or on Accelerate and OpenBLAS. | 31 |
| [bls](pkg-bls) | Early. BLS12-381 signatures, through the native `blst` library. | 61 |
| [brotli](pkg-brotli) | Brotli codec. | 18 |
| [bsqlite](pkg-bsqlite) | Reads and writes SQLite 3 files (plus C/Wasm). | 395 |
| [cache](pkg-cache) | Early. Bounded LRU/TinyLFU caches with TTL/TTI and single-flight loading. | 109 |
| [cbor](pkg-cbor) | Early. CBOR encoding and decoding. | 175 |
| [color](pkg-color) | Color spaces, corrections and `.cube` LUTs. | 62 |
| [config](pkg-config) | Settings from `.env` (dotenv) and TOML, secrets kept out of errors. | 59 |
| [blood_core](pkg-core) | Shared types for assets, snapshots and caches. | 98 |
| [crypto](pkg-crypto) | Early. Swappable `Crypto` service. | 100 |
| [csv](pkg-csv) | CSV and TSV reading and writing. | 84 |
| [decimal](pkg-decimal) | Early. Exact decimal arithmetic for money. | 88 |
| [diff](pkg-diff) | Diffs, patches and three-way merges. | 151 |
| [epub](pkg-epub) | Early. EPUB container reading and writing. | 16 |
| [ffv1](pkg-ffv1) | Early. Reads and writes FFV1 lossless video frames. | 24 |
| [flac](pkg-flac) | Early. Reads and writes FLAC audio. | 30 |
| [fuzzy](pkg-fuzzy) | Scored fuzzy matching for pickers. | 39 |
| [gguf](pkg-gguf) | Early. GGUF model headers, metadata and tensor tables. | 74 |
| [git](pkg-git) | Early. Reads a local Git repository: index, objects, refs, history, diffs and status. | 207 |
| [gpu](pkg-gpu) | Building blocks for GPU hosts, with a simulator for tests. | 228 |
| [grammar](pkg-grammar) | Constrains model output to a JSON Schema, regex or EBNF grammar. | 40 |
| [graph](pkg-graph) | Early. Graphs, traversals and shortest paths. | 225 |
| [grpc](pkg-grpc) | GRPC clients and servers. | 294 |
| [html](pkg-html) | Early. Entities and escaping. | 213 |
| [http](pkg-http) | HTTP/1.1 and HTTP/2 clients/servers, routing, OpenAPI, SSE and WebSockets. | 1808 |
| [image](pkg-image) | Decodes, resizes and encodes images, also from C and WebAssembly. | 413 |
| [jni](pkg-jni) | Early. Java Native Interface bindings. | 186 |
| [jsonrpc](pkg-jsonrpc) | Early. JSON-RPC 2.0 messages, clients and servers. | 183 |
| [jwt](pkg-jwt) | Early. Signs and verifies JSON Web Tokens. | 73 |
| [kmeans](pkg-kmeans) | K-means clustering. | 18 |
| [kv](pkg-kv) | An embedded key-value store. | 191 |
| [kzg](pkg-kzg) | Early. KZG polynomial commitments, through `blst`. | 126 |
| [log](pkg-log) | Where `std.Log` output goes: stderr, files or memory. | 56 |
| [lua](pkg-lua) | Early. Sandboxed Lua 5.1 interpreter. | 44 |
| [lz4](pkg-lz4) | Early. LZ4 blocks and frames. | 29 |
| [materials](pkg-materials) | Twenty OpenPBR materials and procedural surfaces. | 10 |
| [math](pkg-math) | 2D and 3D vectors, matrices and quaternions. | 544 |
| [mcp](pkg-mcp) | Early. MCP server, client and extensions. | 681 |
| [md](pkg-md) | Markdown and GFM to HTML or terminal text. | 57 |
| [merkle](pkg-merkle) | Early. Merkle trees and inclusion proofs. | 60 |
| [mermaid](pkg-mermaid) | Mermaid diagrams, laid out and exported as SVG. | 134 |
| [metrics](pkg-metrics) | Early. Prometheus counters, gauges and histograms. | 155 |
| [motion](pkg-motion) | Springs, easing curves and sequences. | 106 |
| [msgpack](pkg-msgpack) | Early. MessagePack encoding and decoding. | 195 |
| [noise](pkg-noise) | Seeded procedural noise. | 51 |
| [objc](pkg-objc) | Objective-C interop. | 153 |
| [otel](pkg-otel) | Early. OpenTelemetry tracing and codecs. | 299 |
| [parquet](pkg-parquet) | Early. Reads and writes Parquet. | 68 |
| [pdf](pkg-pdf) | Reads, splits and merges PDFs, and extracts raw text. | 65 |
| [pg](pkg-pg) | A PostgreSQL client. | 217 |
| [pool](pkg-pool) | Bounded pools for connections and other resources. | 47 |
| [proto](pkg-proto) | Protobuf encoding, decoding and code generation. | 245 |
| [pty](pkg-pty) | Starts programs in a pseudo-terminal. | 35 |
| [quic](pkg-quic) | Early. QUIC through ngtcp2 and OpenSSL. | 158 |
| [ratelimit](pkg-ratelimit) | Early. Token-bucket and GCRA rate limits. | 129 |
| [rational](pkg-rational) | Early. Exact fractions. | 64 |
| [redis](pkg-redis) | Early. A Redis client. | 211 |
| [regex](pkg-regex) | Regular expressions. | 247 |
| [s3.sigv4](pkg-s3) | Early. AWS SigV4 request signing. | 11 |
| [schedule](pkg-schedule) | Retry/repeat schedules: backoff, jitter and 5-field cron. | 83 |
| [secp256k1](pkg-secp256k1) | Early. ECDSA verification and key recovery, through `libsecp256k1`. | 40 |
| [semver](pkg-semver) | Early. Semantic versions and version requirements. | 49 |
| [shader](pkg-shader) | WGSL fragment shaders that also run on the CPU. | 167 |
| [sketch](pkg-sketch) | Early. Bloom and cuckoo filters, HyperLogLog, Count-Min and KLL. | 132 |
| [snappy](pkg-snappy) | Early. Snappy blocks and frames. | 38 |
| [sql](pkg-sql) | One interface for SQL databases, on `bsqlite` or `pg`. | 360 |
| [svg](pkg-svg) | Parses SVG and draws it on the CPU. | 87 |
| [syntax](pkg-syntax) | A fast lexer for highlighting ten languages. | 12 |
| [tar](pkg-tar) | Tar archives (USTAR, PAX and GNU). | 46 |
| [terminal](pkg-terminal) | Terminal screens, input decoding and drawing, under `tui`. | 444 |
| [text.font](pkg-text) | Early. TrueType/OpenType parser. | 64 |
| [time](pkg-time) | Time zones. | 21 |
| [timeline](pkg-timeline) | Frame and shutter timing for video. | 81 |
| [tls](pkg-tls) | TLS 1.3 service and certificate checks; only `tls.io` uses sockets. | 363 |
| [toml](pkg-toml) | Parses, edits and formats TOML, keeping comments. | 265 |
| [tree_sitter](pkg-tree_sitter) | Runs Tree-sitter grammars, with incremental edits. | 244 |
| [trie](pkg-trie) | Early. Radix tries and IP routing tables. | 132 |
| [tui](pkg-tui) | Full-screen and inline terminal apps. | 417 |
| [ui](pkg-ui) | Native windows on macOS, Linux and Windows, plus iOS, Android and the web. | 3583 |
| [uint](pkg-uint) | Early. 128, 256 and 512-bit unsigned integers. | 340 |
| [verify](pkg-verify) | Property tests, model checking and simulation. | 187 |
| [vt](pkg-vt) | A terminal emulator without a window. | 664 |
| [walk](pkg-walk) | Walks directories, following `.gitignore`. | 157 |
| [watch](pkg-watch) | Watches a directory tree for changes, also from C. | 100 |
| [xml](pkg-xml) | Scans XML 1.0 a chunk at a time. | 65 |
| [xz](pkg-xz) | Early. XZ and LZMA2. | 77 |
| [yaml](pkg-yaml) | Early. Parses and writes YAML 1.2.2. | 60 |
| [zip](pkg-zip) | ZIP archives. | 28 |

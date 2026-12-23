---
title: Std reference
description: Every public item in Blood's standard library, 6241 in all, with its signature and doc comment, grouped by area.
---

These pages are generated from the compiler with `blood --json map --sig --docs 'std.*'` for blood 0.0.19, so every signature matches what the compiler accepts. For a guided tour of the everyday parts, read [Standard library](std) first.

Inside a project, the same answers are a command away:

```sh
blood map --sig 'std.text.*'          # one area's signatures
blood show --docs std.path.join       # one item
blood map --sig 'std.*gzip*'          # search by name
```

| Area | What's there | Items |
|---|---|---|
| [std/algebra](std-algebra) | Set and map algebra: union, intersection, difference, filter and map_values. | 13 |
| [std/arena](std-arena) | std.mem.Arena: scratch memory freed all at once when a provide block ends. | 41 |
| [std/asserts](std-asserts) | assert_eq, expect and the Asserts service blood test provides. | 9 |
| [std/bigint](std-bigint) | Arbitrary-precision integers. | 34 |
| [std/bit](std-bit) | BitFlags: fieldless enums as bit masks, plus bit sets. | 178 |
| [std/bits](std-bits) | Bit tricks on integers: counts, rotations, masks. | 60 |
| [std/btree](std-btree) | BTreeMap and BTreeSet, ordered by std.Ord. | 37 |
| [std/bytes](std-bytes) | std.bytes.Bytes, Reader and Writer: building and parsing binary data and text. | 275 |
| [std/compress](std-compress) | gzip, Deflate, zlib and Zstandard. | 169 |
| [std/copy](std-copy) | The Copy, Clone and related marker traits. | 7 |
| [std/core](std-core) | The Show trait and min, max, clamp. | 4 |
| [std/crypto](std-crypto) | SHA-1/2/3, BLAKE2, AES-GCM, ChaCha20-Poly1305, Ed25519, X25519, HMAC, HKDF, Argon2. Unaudited. | 373 |
| [std/draw](std-draw) | The Draw trait: values drawn from a std.Tape for property tests. | 17 |
| [std/enc](std-enc) | Hex, base32, base64 and percent encoding. | 45 |
| [std/ffi](std-ffi) | C strings, raw pointers and sizes for calling C. | 67 |
| [std/fs_ops](std-fs_ops) | TempFile and directory walks with reports. | 12 |
| [std/gen](std-gen) | std.Gen: generated values for property tests. | 28 |
| [std/hash](std-hash) | BLAKE3 (unaudited), XXH64 and CRC-32C. | 29 |
| [std/hash_fast](std-hash_fast) | FNV, CRC-32 hardware paths and the Hasher trait. | 22 |
| [std/heap](std-heap) | BinaryHeap, a priority queue. | 18 |
| [std/hot](std-hot) | Hot reloading of code into a running host. | 67 |
| [std/io](std-io) | Buffered line readers over file descriptors. | 40 |
| [std/iter](std-iter) | Ranges and the Iter trait. | 7 |
| [std/json](std-json) | JSON encoding, decoding, cursors and pretty printing. | 269 |
| [std/log](std-log) | std.Log: structured logging as a service. | 49 |
| [std/map](std-map) | Map, Set, OrderedMap and SecureMap. | 135 |
| [std/math](std-math) | Floating-point and integer math. | 110 |
| [std/mem](std-mem) | Memory: size_of, take, replace, swap, Box and arenas. | 71 |
| [std/meta](std-meta) | Compile-time reflection used by @derive. | 193 |
| [std/mime](std-mime) | MIME types from file extensions. | 2 |
| [std/num](std-num) | Number parsing, conversions and the Eq, Ord, Hash and Default traits. | 287 |
| [std/option](std-option) | Option<T>. | 7 |
| [std/option_ops](std-option_ops) | Option.map, and_then, filter, map_or, ok_or. | 6 |
| [std/ord](std-ord) | Ordering.reverse, then, then_with and by_key. | 4 |
| [std/os](std-os) | Operating system calls: file descriptors, processes, signals, errno. | 526 |
| [std/parse](std-parse) | Number and boolean parsing: parse_i64, parse_bool, radix parsing. | 18 |
| [std/patch](std-patch) | FieldPatch: leave, clear or replace a field in a partial update. | 9 |
| [std/path](std-path) | Paths: join, normalize, relative, Windows and POSIX flavors. | 105 |
| [std/perf](std-perf) | Clocks, allocation counters, benchmarks and statistics. | 139 |
| [std/rand](std-rand) | Rng and the std.sys.Random service. | 24 |
| [std/result](std-result) | Result<T, E>. | 11 |
| [std/sim](std-sim) | Deterministic simulation: networks, disks and clocks under test. | 139 |
| [std/simd](std-simd) | Fixed-width SIMD vectors such as u8x32 and f32x8. | 473 |
| [std/slice](std-slice) | Operations on slices. | 37 |
| [std/soa](std-soa) | Struct-of-arrays storage, with @derive(std.SoA). | 2 |
| [std/sort](std-sort) | Stable sort_by_key for vectors and slices. | 3 |
| [std/sync](std-sync) | Shared, Mutex, Channel, atomics and other synchronization. | 211 |
| [std/sys](std-sys) | The services programs use to reach the outside world: files, stdio, environment, clock, network, processes. | 1186 |
| [std/tape](std-tape) | std.Tape: recorded random input for property tests and replay. | 54 |
| [std/tasks](std-tasks) | Tasks, pools, par_map, race, timeouts and cancellation. | 85 |
| [std/test](std-test) | Test helpers: TempDir, MemFs, capture layers. | 99 |
| [std/text](std-text) | Text: str methods, joining, UTF-8 decoding. | 166 |
| [std/time](std-time) | Dates, times, durations, instants and calendar math. | 54 |
| [std/tuple](std-tuple) | Tuple helpers. | 0 |
| [std/unicode](std-unicode) | Grapheme clusters, display width and case folding. | 23 |
| [std/url](std-url) | URL parsing and building. | 39 |
| [std/utf16](std-utf16) | UTF-16 conversion. | 12 |
| [std/uuid](std-uuid) | UUIDs. | 14 |
| [std/vec](std-vec) | Vec, VecDeque and vector algorithms. | 106 |
| [std/worklist](std-worklist) | IdSet and dense ID worklists for graph algorithms. | 21 |

Left out: `std/rt`, the runtime the compiler calls into. Programs don't call it directly.

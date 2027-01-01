## Every module

std has 6853 public items in blood 0.0.30, and each one links to its source on GitHub.

| Module | What's there | Items |
|---|---|---|
| [std/algebra](std-algebra) | Set and map algebra: union, intersection, difference, filter and map_values. | 13 |
| [std/arena](std-arena) | std.mem.Arena: scratch memory freed all at once when a provide block ends. | 43 |
| [std/asserts](std-asserts) | assert_eq, expect and the Asserts service blood test provides. | 16 |
| [std/bigint](std-bigint) | Arbitrary-precision integers. | 36 |
| [std/bind](std-bind) | bind.Pack: a compact binary codec for structs and enums. | 41 |
| [std/bit](std-bit) | BitFlags: fieldless enums as bit masks, plus bit sets. | 182 |
| [std/bits](std-bits) | Bit tricks on integers: counts, rotations, masks. | 64 |
| [std/btree](std-btree) | BTreeMap and BTreeSet, ordered by std.Ord. | 38 |
| [std/bytes](std-bytes) | std.bytes.Bytes and Reader: building and parsing binary data and text. | 251 |
| [std/cell](std-cell) | Cell: a value you can change through a borrow, on one thread. | 6 |
| [std/cli](std-cli) | Command-line parsing: @derive(cli.Command), cli.Value, help, completions and test helpers. | 91 |
| [std/compress](std-compress) | gzip, Deflate, zlib and Zstandard. | 172 |
| [std/copy](std-copy) | The Copy, Clone and related marker traits. | 7 |
| [std/core](std-core) | The Show trait and min, max, clamp. | 5 |
| [std/cpu](std-cpu) | AVX-512 and AES feature checks for the CPU a program runs on. | 7 |
| [std/crypto](std-crypto) | SHA-1/2/3, BLAKE2, AES-GCM, ChaCha20-Poly1305, Ed25519, X25519, HMAC, HKDF, Argon2. Unaudited. | 405 |
| [std/draw](std-draw) | The Draw trait: values drawn from a std.Tape for property tests. | 18 |
| [std/enc](std-enc) | Hex, base32, base64 and percent encoding. | 47 |
| [std/ffi](std-ffi) | C strings, raw pointers and sizes for calling C. | 67 |
| [std/fs_ops](std-fs_ops) | TempFile and directory walks with reports. | 12 |
| [std/gen](std-gen) | std.Gen: generated values for property tests. | 31 |
| [std/hash](std-hash) | BLAKE3 (unaudited), XXH64 and CRC-32C. | 30 |
| [std/hash_fast](std-hash_fast) | FNV, CRC-32 hardware paths and the Hasher trait. | 24 |
| [std/heap](std-heap) | BinaryHeap, a priority queue. | 18 |
| [std/hot](std-hot) | Hot reloading of code into a running host. | 43 |
| [std/io](std-io) | Line readers for stdin and file descriptors, and buffered stdout. | 40 |
| [std/iter](std-iter) | Ranges and the Iter trait. | 8 |
| [std/json](std-json) | JSON encoding, decoding, cursors and pretty printing. | 276 |
| [std/log](std-log) | std.Log: structured logging as a service. | 63 |
| [std/map](std-map) | Map, Set, OrderedMap and SecureMap. | 139 |
| [std/math](std-math) | Floating-point and integer math. | 114 |
| [std/mem](std-mem) | Memory: size_of, take, replace, swap, Box and arenas. | 73 |
| [std/meta](std-meta) | Compile-time reflection used by @derive. | 203 |
| [std/mime](std-mime) | MIME types from file extensions. | 5 |
| [std/num](std-num) | Number parsing, conversions and the Eq, Ord, Hash and Default traits. | 302 |
| [std/option](std-option) | Option: a value that may be missing. | 7 |
| [std/option_ops](std-option_ops) | Option.map, and_then, filter, map_or, ok_or. | 8 |
| [std/ord](std-ord) | Ordering.reverse, then, then_with and by_key. | 4 |
| [std/os](std-os) | Operating system calls: file descriptors, processes, signals, errno. | 581 |
| [std/parse](std-parse) | Number and boolean parsing: parse_i64, parse_bool, radix parsing. | 19 |
| [std/patch](std-patch) | FieldPatch: leave, clear or replace a field in a partial update. | 9 |
| [std/path](std-path) | Paths: join, normalize, relative, Windows and POSIX flavors. | 107 |
| [std/perf](std-perf) | Clocks, allocation counters, benchmarks and statistics. | 137 |
| [std/rand](std-rand) | Rng and the std.sys.Random service. | 26 |
| [std/result](std-result) | Result: a value or the error that replaced it. | 11 |
| [std/sim](std-sim) | Deterministic simulation: networks, disks and clocks under test. | 237 |
| [std/simd](std-simd) | Fixed-width SIMD vectors such as u8x32 and f32x8. | 658 |
| [std/slice](std-slice) | Operations on slices. | 46 |
| [std/slot_map](std-slot_map) | SlotMap: values under stable keys, with O(1) insert, lookup and removal. | 20 |
| [std/soa](std-soa) | Struct-of-arrays storage, with @derive(std.SoA). | 2 |
| [std/sort](std-sort) | Stable sort_by_key for vectors and slices. | 4 |
| [std/sync](std-sync) | Shared, Mutex, Channel, atomics and other synchronization. | 166 |
| [std/sys](std-sys) | The services programs use to reach the outside world: files, stdio, environment, clock, network, processes. | 1180 |
| [std/tape](std-tape) | std.Tape: recorded random input for property tests and replay. | 51 |
| [std/tasks](std-tasks) | Tasks, pools, par_map, race, timeouts and cancellation. | 66 |
| [std/test](std-test) | Test helpers: TempDir, MemFs, capture layers. | 131 |
| [std/text](std-text) | Text: str methods, joining, UTF-8 decoding. | 177 |
| [std/time](std-time) | Dates, times, durations, instants and calendar math. | 55 |
| [std/tuple](std-tuple) | Tuple helpers. | 0 |
| [std/unicode](std-unicode) | Grapheme clusters, display width and case folding. | 23 |
| [std/url](std-url) | URL parsing and building. | 55 |
| [std/utf16](std-utf16) | UTF-16 conversion. | 12 |
| [std/uuid](std-uuid) | UUIDs. | 14 |
| [std/vec](std-vec) | Vec, VecDeque and vector algorithms. | 128 |
| [std/worklist](std-worklist) | IdSet and dense ID worklists for graph algorithms. | 21 |
| [std/ws](std-ws) | The compiler's diagnostic and trace types, the shape of `blood --json` diagnostics. | 8 |

Left out: `std/rt` and the other `std.rt` items, the runtime the compiler calls into, and `cli.internal`, which the `cli` derives use. Programs don't call them directly.

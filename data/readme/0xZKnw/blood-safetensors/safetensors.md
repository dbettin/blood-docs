# blood-safetensors

A small, safe Safetensors reader for Blood 0.0.19. It parses and validates
untrusted `.safetensors` bytes using Blood's `std.json` DOM and file I/O, owns
its file bytes, and exposes little-endian typed accessors plus raw tensor data.
For large checkpoints, `safetensors.Reader` validates the same header/tensor
layout through a single regular-file descriptor and streams bounded payload
chunks instead of holding the full tensor payload in host memory.

The repository is a Blood workspace whose only member is the `safetensors`
library package (`namespace safetensors`). It has no third-party dependencies.

## Layout

```
workspace.blood                      Workspace { members: ["safetensors"] }
safetensors/package.blood            Package { name: "safetensors" }
safetensors/safetensors.blood        Library implementation
safetensors/safetensors_tests.blood  Release tests (valid + malformed inputs)
safetensors/fixtures/                Independent reference fixtures
scripts/gen_fixtures.py              Standard-library Python fixture generator
Makefile                             check / lint / test / release-test
```

## Quick use

```blood
namespace demo

pub fn load_first(path: str) -> f32 needs { std.sys.Fs } fails { safetensors.Error } {
    let file = safetensors.parse_file(path, 512_000_000)?
    let values = file.f32s("embed.weight")?
    values[0]
}

pub fn from_bytes(data: [u8]) -> Vec<f32> fails { safetensors.Error } {
    let file = safetensors.parse(data)?
    file.f32s("embed.weight")?
}
```

`parse` copies `data` into `File`'s owned buffer; changing or freeing the
original input afterwards cannot change the loaded file. `parse_file` requires
the `std.sys.Fs` capability (`std.sys.Host` or `std.sys.MemFs` in tests). A
typical root provides `std.sys.Host`:

```blood
provide { std.sys.Host } {
    let file = safetensors.parse_file("model.safetensors", 2_000_000_000)?
    // ...
}
```

For a large file where the tensor payload should stay out of host memory,
open a validated streaming `Reader` and copy bounded chunks:

```blood
provide { std.sys.Host } {
    let reader = safetensors.Reader.open("model.safetensors", 2_200_000_000)?
    defer safetensors.Reader.close(move reader)
    let at = 0u64
    let total = reader.byte_len("embed.weight")?
    while at < total {
        let chunk = reader.chunk("embed.weight", at)? // <= READ_CHUNK_BYTES
        // copy `chunk` at offset `at` (for example into a GPU buffer)
        at += chunk.len()
    }
}
```

## Public API

### Required entry points

- `safetensors.parse(data: [u8]) -> File fails { Error }`
- `File.f32s(name: str) -> Vec<f32> fails { Error }`
- `File.shape(name: str) -> Vec<u64> fails { Error }`
- `Error { pub message: str }`

### `File` (single file, owns bytes)

- `parse_file(path: str, max_bytes: u64) -> File needs { std.sys.Fs } fails { Error }`
  reads a regular file with the complete file size capped at `max_bytes`
  (`max_bytes` must be at least 8).
- `len`, `is_empty`, `names() -> Vec<str>`, `contains(name) -> bool`,
  `file_size() -> u64`. Tensor names are sorted lexicographically.
- `dtype(name) -> DType`, `shape(name) -> Vec<u64>`,
  `numel(name) -> u64`, `byte_len(name) -> u64`,
  `offsets(name) -> (u64, u64)` (relative to the data section).
- `raw(name) -> [u8]` returns a slice borrowed from the file's owned bytes.
- Typed decoders, each checking the tensor dtype and returning `Error` on a
  mismatch or unknown tensor:
  - `f32s(name) -> Vec<f32>`, `f64s(name) -> Vec<f64>` (IEEE-754 values
    reconstructed from little-endian bit patterns, preserving NaNs, signed zero,
    and infinities bit-for-bit);
  - `f16_bits(name) -> Vec<u16>`, `bf16_bits(name) -> Vec<u16>` (raw 16-bit
    patterns);
  - `bools`, `u8s`, `i8s`, `u16s`, `i16s`, `u32s`, `i32s`, `u64s`, `i64s`;
  - `F8_E4M3`, `F8_E5M2`, and `F8_E8M0` tensors are recognized and exposed via
    `raw` (and validated for byte length).
- `metadata(key) -> Option<str>`, `metadata_len() -> u64`,
  `metadata_keys() -> Vec<str>`; metadata is never listed as a tensor.

### `DType`

`@derive(Copy, Eq)` enum with `Bool`, `U8`, `I8`, `U16`, `I16`, `F16`,
`BF16`, `U32`, `I32`, `F32`, `F64`, `U64`, `I64`, `F8E4M3`, `F8E5M2`,
`F8E8M0`. Methods: `name() -> str` (canonical Safetensors spelling),
`size() -> u64`, `DType.parse(name) -> DType fails { Error }`.

### `Reader` (streaming, bounded memory)

`Reader` is a linear handle over one open regular-file descriptor. It validates
the complete header, tensor layout, metadata, and BOOL payload constraints
before returning, then serves tensor bytes in bounded chunks without loading or
retaining the data section in host memory. It has no typed decoders or
whole-tensor `raw` accessor; use `chunk` and copy into the destination.

- `safetensors.READ_CHUNK_BYTES = 1 MiB` — fixed maximum chunk size and size of
  each reader's reusable chunk buffer.
- `safetensors.Reader.open(path: str, max_bytes: u64) -> Reader needs { std.sys.Fs } fails { Error }`
  opens `path` once with `OpenHow.ReadNonBlock`, requires `Fs.stat_fd` to report
  a regular file (`FileKind.File`) whose size is at most `max_bytes` (`max_bytes`
  must be at least 8), reads the 8-byte length prefix and complete header, and
  runs the same checks as `parse`/`parse_file`. BOOL payload ranges are scanned
  through a reusable bounded buffer so every byte is validated as 0 or 1 before
  `open` succeeds. No tensor payload is retained by the reader.
- `Reader.close(move r: Reader) needs { std.sys.Fs }` consumes the linear handle
  and closes its descriptor with `close_quiet` semantics (close errors ignored).
- Inspection mirrors `File` on validated header metadata without touching the
  payload: `len`, `is_empty`, `names`, `contains`, `file_size`, `dtype`, `shape`,
  `numel`, `byte_len`, `offsets`, `metadata`, `metadata_len`, `metadata_keys`.
  Names are sorted lexicographically; metadata keys are sorted; `offsets` are
  relative to the start of the data section.
- `Reader.chunk(mut r: Reader, name: str, offset: u64) -> [u8] needs { std.sys.Fs } fails { Error }`
  reads at most `min(READ_CHUNK_BYTES, byte_len(name) - offset)` bytes of `name`
  starting at tensor-relative `offset` with `Fs.read_at` on the reader's open
  descriptor. `offset == byte_len(name)` returns an empty slice (valid for
  zero-length tensors); `offset > byte_len(name)` and unknown names fail.
  Short/truncated reads (for example if the file is truncated after `open`) fail
  with `Error`. The returned slice borrows the reader's reusable chunk buffer
  and is valid only until the next `Reader.chunk` call; it cannot outlive the
  reader. The reader never allocates per chunk and never reads beyond the
  validated tensor range.

### Sharded models (`model.safetensors.index.json`)

- `Index.parse(data: [u8]) -> Index fails { Error }`
  validates the index JSON and its shard path strings. `len`, `is_empty`,
  `names()`, `shards()` (sorted unique), `contains(tensor)`,
  `shard_of(tensor) -> Option<str>`, `entries() -> Vec<(str, str)>`,
  `total_size() -> Option<u64>`.
- `Model.load(index_path: str, max_total_bytes: u64) -> Model needs { std.sys.Fs } fails { Error }`
  loads the index and every referenced shard into memory, then verifies the
  weight map against the actual shard contents. `max_total_bytes` is the cap
  on the sum of shard file sizes and also caps the index read (at
  `min(max_total_bytes, MAX_INDEX_BYTES)`), so it must be at least the index
  file size.
- `Model` exposes `len`, `is_empty`, `names()`, `shards()`, `contains`,
  `shard_of`, `total_size()` (declared value), `data_bytes()` (computed sum of
  tensor payloads), and the same `dtype`, `shape`, `numel`, `byte_len`, `raw`,
  and typed decoders as `File` (`raw` borrows from the model).
- Shard names are local relative paths only. `..`, `.` segments, empty
  segments, absolute paths, backslashes, drive colons, NUL, and control bytes
  are rejected by `Index.parse`. `Model.load` additionally resolves the index
  directory and each shard through `std.path.resolve`, requires the resolved
  shard to remain inside the resolved index directory, and reads it with
  `std.sys.Fs.read_regular_bounded_nofollow` (so `..` and symlink escapes are
  rejected, and only regular files are read).

## Validation performed

For every file, `parse`/`parse_file` checks before returning:

1. At least 8 bytes exist for the little-endian `u64` header length.
2. Header length is at most `MAX_HEADER_BYTES` (100,000,000) and fits in the
   remaining file without wraparound.
3. Byte 0 of the header is `{` (leading whitespace and empty headers are
   rejected; trailing space padding is accepted). The header is valid UTF-8
   JSON, its root is an object, and parsing consumes the whole header. Deeply
   nested JSON is rejected by `std.json`.
4. Every non-`__metadata__` entry is an object with exactly `dtype`, `shape`,
   and `data_offsets`; duplicate JSON fields and unknown fields are rejected.
5. `dtype` is a known byte-sized canonical name; sub-byte and unknown names
   fail. `shape` is an array of non-negative integers fitting `u64`.
6. Element count (`product(shape)`) and byte size (`numel * dtype.size`) are
   computed with checked arithmetic; overflow is an error. A zero dimension
   makes the product zero.
7. `data_offsets` is an array of exactly two non-negative integers fitting
   `u64`, with `begin <= end <= data_len` and
   `end - begin == numel * dtype.size`.
8. Tensor names are non-empty and unique (duplicate JSON keys included).
9. After sorting ranges by `(begin, end)`, every range starts exactly where
   the previous range ended (zero-length tensors are allowed at boundaries),
   ranges never overlap, and the last range ends exactly at `data_len` — no
   holes, no overlaps, and no trailing padding bytes in the data section.
10. `BOOL` payload bytes are only `0` or `1`.
11. `__metadata__`, if present once, is an object whose values are all strings,
    with no duplicate keys; `__metadata__` is excluded from tensors.

`Reader.open` enforces the same constraints 1–11 before returning. Header and
layout checks share the same parsing code as `parse`/`parse_file`; BOOL payload
bytes (check 10) are validated by streaming only BOOL tensor ranges through the
reusable chunk buffer, so the payload is never held in host memory. File open,
stat, header-read, and payload-read failures all surface as `safetensors.Error`,
and a file that shrinks after `open` fails on the affected `Reader.chunk` call.

`Index.parse` checks UTF-8 JSON structure, rejects duplicate/unknown root
fields, requires `weight_map` values to be strings and safe relative paths,
rejects duplicate tensor names, validates `metadata` if present, and checks
`metadata.total_size` as an unsigned integer. `Model.load` additionally
rejects missing or unreadable shards, budget overruns, tensors mapped to a
shard that lacks them, shard tensors absent from the index, cross-shard
duplicate tensors, malformed shard files, and a declared `total_size` that does
not equal the sum of loaded tensor payload bytes.

## Limitations

- **`File` and sharded `Model` are in-memory.** `parse` copies the input,
  `parse_file` reads the whole file, and `Model.load` keeps every shard in
  memory. There is no `mmap` or lazy shard loading; use `max_bytes` /
  `max_total_bytes` budgets to bound memory. For single-file checkpoints that
  do not fit in host memory, `safetensors.Reader` streams validated bounded
  chunks from one regular-file descriptor and never stores the payload
  (it still reads the complete header, capped at `MAX_HEADER_BYTES`, and scans
  BOOL payload ranges once to validate them).
- **Limits are constants.** `MAX_HEADER_BYTES = 100_000_000` and
  `MAX_INDEX_BYTES = 64_000_000`. There is no custom-limit variant of `parse`.
- **Byte-sized dtypes only.** `F4`, `F6_E2M3`, and `F6_E3M2` are rejected.
  FP8 (E4M3/E5M2/E8M0) is validated and available via `raw` only (no typed FP8
  array decoder). FP16/BF16 are exposed as raw 16-bit bit patterns; converting
  them to `f32` is left to the caller. Decoded arrays are always new `Vec`s.
- **Strict schema.** Unknown fields in tensor entries, extra root fields in an
  index, duplicate JSON keys, empty tensor names, and non-string metadata
  values are rejected even if a looser reader might ignore them. This is
  intentional for untrusted input.
- **No text metadata for sharded models.** `Model` exposes tensor data and
  index metadata totals, not per-shard `__metadata__` strings.
- **Worst-case quadratic parsing for very wide objects.** The `std.json` DOM
  iterator (`DocField`) exposes only keys, not value handles, so every field
  value is fetched with `DocNode.get(key)`. Treat each lookup as linear in the
  object's field count, making an object with `k` fields O(k²). This is
  bounded by `MAX_HEADER_BYTES` but can still be slow for adversarial headers
  containing very many tensors or metadata keys.
- **Local filesystem only.** There is no HTTP, Hugging Face Hub, remote URL,
  or download support. `Model.load` requires an already-local index file and
  local shard files in (or below) that index's directory.
- **Shard confinement assumes no concurrent directory mutation.** `Model.load`
  checks confinement by resolving the index directory and each shard path,
  then reads the resolved path with `read_regular_bounded_nofollow`. This
  rejects `..` and existing symlink escapes, but it is not an atomic
  openat-style sandbox: a concurrent attacker able to rename directories or
  swap symlinks between resolution and open could race it. Use a private
  directory or OS-level confinement if concurrent mutation is in scope.
- **No concurrency or mmap APIs.** `File`, `Index`, and `Model` are ordinary
  owned values; views returned by `raw` are tied to the owning value by the
  language's borrow checker. `Reader` is a linear value that must be closed,
  and slices from `Reader.chunk` borrow its reusable buffer only until the next
  `chunk` call. `Reader` uses positional reads on one open descriptor, not
  `mmap`, and assumes the file contents are not concurrently mutated; a
  concurrent truncation is reported as an `Error` on the affected `chunk`.

## Tests and fixtures

Run from the repository root (the fixture test reads
`safetensors/fixtures/...`):

```sh
make check
make lint
make test          # debug/native tests
make release-test  # optimized release tests
make all           # check + lint + test + release-test
```

The Makefile uses `$(HOME)/.blood/bin/blood` by default; override it with
`BLOOD=/path/to/blood make test` if Blood is installed elsewhere. Local build
and test state under `.blood/` is git-ignored and can be removed with
`make clean`.

The suite has 24 tests covering the reference fixture (19 tensors across F32,
F64, F16, BF16, integer, BOOL, FP8 and zero-element shapes plus Unicode and
escaped keys/metadata), owned-input behavior, `parse_file` bounds and regular
file checks, exact offset boundaries, malformed headers/tensors/offsets/
metadata/indexes and shard mappings, and the streaming `Reader` (fixture byte
equivalence, multi-chunk reads beyond `READ_CHUNK_BYTES`, empty headers and
aliased zero-length offsets, malformed/truncated/oversized/non-regular files,
streamed BOOL validation, chunk-offset bounds, and truncation after open).
Release tests are the same suite run with `blood test --release`.

`scripts/gen_fixtures.py` is an independent Python standard-library generator
(writing the format by hand with `struct` and `json`, not a Safetensors
library). Regenerate the checked-in fixtures with `make fixtures`; the sharded
fixture under `safetensors/fixtures/shards/` contains two shards and an index.
All checked-in fixtures are tiny synthetic payloads produced solely by this
script (handful of scalar values and small matrices); no real model weights or
external datasets are included.

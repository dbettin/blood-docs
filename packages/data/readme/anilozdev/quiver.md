# Quiver

[![CI](https://github.com/anilozdev/quiver/actions/workflows/ci.yml/badge.svg)](https://github.com/anilozdev/quiver/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Blood 0.0.20](https://img.shields.io/badge/blood-0.0.20-orange.svg)](https://github.com/anomalyco/blood)

Arrow and Parquet support for [Blood](https://blood-lang.org), the systems
language with typed effects, ownership and a self-hosting compiler.

Quiver fills the Arrow/Parquet gaps in Blood's bundled packages: a table type,
a Parquet writer, and a Parquet reader that rebuilds Arrow record batches.
Blood's `parquet` package reads metadata and aggregate queries; Quiver reads and
writes whole columns.

## Install

Add Quiver to a Blood package with its pinned release tag:

```sh
blood pkg add github:anilozdev/quiver@v0.1.2
```

Requires Blood 0.0.20 or newer. Quiver's `package.lock` pins the official
`arrow`, `parquet`, `snappy`, `lz4` and `brotli` packages; run
`blood pkg fetch` once in a fresh checkout.

## Features

- `quiver.Table`: an Arrow schema plus record batches, with row/column counts.
- `quiver.parquet.encode` / `encode_table`: Arrow to Parquet.
  - One row group per record batch, optionally split into data pages
    (`Options { max_page_rows: n }`).
  - PLAIN or dictionary values, V1 or V2 data pages
    (`Options { page_version: .V2 }`), optional Snappy, Gzip, Zstd or
    LZ4_RAW compression.
  - Boolean, signed/unsigned integers, float32/float64, UTF-8 and binary
    strings, fixed-size binary, date32/date64, time, timestamp and duration.
  - Timestamps can be written as INT96 with
    `Options { int96_timestamps: true }`.
  - Temporal logical types: DATE, TIME_MILLIS/MICROS/NANOS and
    TIMESTAMP_MILLIS/MICROS/NANOS (converted type where one exists, plus
    `LogicalType`). Date64 is written as DATE days, second-unit times are
    scaled to milliseconds.
  - Nested `List` and `Struct` columns, with full repetition/definition
    levels (Dremel shredding). Arrow `List<Struct<key, value>>` columns are
    written with Parquet's `MAP` logical type.
  - Arrow `Dictionary` columns become Parquet dictionary pages with
    RLE_DICTIONARY codes.
  - Low-cardinality plain columns are dictionary-encoded automatically.
  - `Options.value_encoding` selects the value encoding per leaf kind:
    `.Delta` writes integer leaves as DELTA_BINARY_PACKED,
    `.ByteStreamSplit` writes float leaves as BYTE_STREAM_SPLIT,
    `.DeltaLengthByteArray` and `.DeltaByteArray` write byte-array leaves as
    DELTA_LENGTH_BYTE_ARRAY / DELTA_BYTE_ARRAY (other leaves fall back to
    PLAIN).
  - Per-column statistics (min/max/null count) for every leaf type,
    including INT96 and fixed-size binary, and `TYPE_DEFINED_ORDER` column
    orders, so readers can prune row groups and pages.
  - Page indexes: a `ColumnIndex` (per-page min/max/null counts) and an
    `OffsetIndex` (page locations), recorded in the footer.
  - Optional split-block bloom filters (`Options { bloom_filter: true }`).
- `quiver.parquet.decode_file`: Parquet to Arrow for flat or nested
  List/Struct schemas, including Parquet `MAP` (both 2-level and 3-level
  layouts) as `List<Struct<key, value>>`.
  - Row-group pruning via statistics, page indexes and bloom filters works
    for root columns with one or many leaves; a filter on a nested column is
    existential (any leaf under it may match).
  - Quiver's own footer parser (`read_file_metadata`).
  - Handles V1 and V2 data pages, PLAIN, dictionary, DELTA_BINARY_PACKED,
    DELTA_LENGTH_BYTE_ARRAY, DELTA_BYTE_ARRAY and BYTE_STREAM_SPLIT
    encodings, RLE-encoded booleans, and RLE or legacy BIT_PACKED levels.
  - Reads INT96 timestamps and FIXED_LEN_BYTE_ARRAY values.
  - Decodes Snappy, Gzip, Zstd, LZ4, LZ4_RAW and Brotli compressed pages.
  - Rebuilds nested arrays from repetition/definition levels.
  - Reads back the page indexes for page-level pruning (`page_can_match`)
    and bloom filters (`read_bloom_filter`, `bloom_can_match`).
  - `decode_file_filtered` prunes whole row groups with column statistics,
    page indexes and bloom filters before decoding them.
  - `decode_file_filtered_rows` skips non-matching pages of every filter
    column while decoding (flat and nested schemas, multiple filters).
  - List and Struct filters are existential: a container row matches when any
    value under it matches; null containers never match.
  - Boolean filters use `.Int { v: 0 | 1 }` (Parquet's `PredValue` has no
    boolean variant); unsigned columns are compared unsigned during pruning.
  - Nested results are filtered by row mask for Leaf, List and Struct columns.
  - A decode followed by an encode reproduces Quiver-written files byte for
    byte, and pyarrow's files read back as equal tables.
- `quiver.parquet.CompactWriter` / `CompactReader`: Thrift compact protocol.

Round trips are covered by tests through Blood's own `parquet` reader, and the
output is verified against Apache Arrow's reference implementation (pyarrow):
files written by Quiver are read by pyarrow, and pyarrow files (including its
default dictionary-encoded, Snappy-compressed V2 pages) converted by Quiver
read back as equal tables. Fixtures live in `testdata/`.

## CLI

The package has a small demo entry:

```sh
blood run -- write /tmp/quiver_demo.parquet [snappy|gzip|zstd|lz4] [v2] [delta|bss|dla|dba]
blood run -- convert /tmp/in.parquet /tmp/out.parquet [int96] [v2] [nodict] [bloom] [multipage] [delta|bss|dla|dba]
blood run -- convert /tmp/pyarrow_in.parquet /tmp/quiver_out.parquet
blood run -- ipc2parquet /tmp/in.arrow /tmp/out.parquet
blood run -- inspect /tmp/out.parquet
blood run -- dict /tmp/in.parquet /tmp/out.parquet
blood run -- filter /tmp/in.parquet /tmp/out.parquet 0 eq 50
```

`convert` reads any flat or nested Parquet file and writes it back,
`dict` additionally rebuilds Arrow Dictionary columns (including nested
leaves), `ipc2parquet` bridges Arrow IPC files into Parquet, and `filter` keeps only the
rows matching one column predicate (0-based root column index, op one of
`eq ne lt le gt ge`; the value is parsed as int, float, boolean (`true`/`false`)
or text from the leaf types under that column). Row groups are pruned first with statistics, page indexes
and bloom filters, then the decoded rows are filtered exactly.

## Layout

| Path | Contents |
|---|---|
| `lib.blood` | Package constants |
| `main.blood` | Demo CLI (`write`, `convert`, `ipc2parquet`, `inspect`, `dict`, `filter`) |
| `table.blood` | `quiver.Table` |
| `error.blood` | `quiver.Error` |
| `parquet/compact.blood` | Thrift compact-protocol writer |
| `parquet/thrift_reader.blood` | Thrift compact-protocol reader |
| `parquet/meta_reader.blood` | Parquet footer parser |
| `parquet/writer.blood` | Arrow to Parquet encoder |
| `parquet/encodings.blood` | Delta and byte-stream-split decoders |
| `parquet/reader.blood` | Shared page and level primitives |
| `parquet/deep_entries.blood` | Column chunk entry decoder |
| `parquet/deep_plan.blood` | Parquet schema to Arrow plan |
| `parquet/deep_reader.blood` | Nested assembly and `decode_file` |
| `parquet/*_tests.blood` | Tests |

## Development

The Blood toolchain is vendored under `.tools/blood` (not checked in):

```sh
.tools/blood/blood check
.tools/blood/blood test
```

Dependencies (`arrow`, `parquet`, `snappy`, `lz4`, `brotli`) come from Blood's
own package repository and are pinned in `package.lock`. CI installs Blood
0.0.20 with a SHA-256 check and runs `check` and `test`.

## Contributing

Bug reports, feature requests and pull requests are welcome. See
[CONTRIBUTING.md](CONTRIBUTING.md) for the local setup and verification steps,
or open a [discussion](https://github.com/anilozdev/quiver/discussions) for
design questions.

## License

MIT — see `LICENSE`.

## Known limits

- Dictionary-encoded columns read back as their value type by default;
  `decode_file_dictionary` rebuilds Arrow Dictionary arrays for flat and nested
  `List`/`Struct` leaves whose column chunks had a dictionary page (Parquet has
  no Arrow dictionary logical type to restore exactly).
- Parquet `MAP` columns are read and written with the `MAP` logical annotation,
  but represented in Arrow as `List<Struct<key, value>>` (both fields nullable
  to hold empty/null map slots), since Blood's `arrow` package has no native
  `MapArray`. Parquet has no Union type at all.

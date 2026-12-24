# blood-columnar (`columnar`)

Pure-[Blood](https://github.com/anomalyco/blood) (`caps: []`, zero runtime dependencies, zero FFI) vectorized columnar engine primitives: `LogicalType`, `Value`, `Schema`, `ValidityMask`, `ColumnVector`, `DataChunk`, `SelectionVector`, SIMD reduction/filter/hash kernels, and SQL total-order comparisons.

## Features

- **SQL type system & scalar values** — `LogicalType` (`Null`, `Bool`, `Int64`, `Float64`, `Varchar`, `Date`, `Timestamp`, `Blob`) with DuckDB-compatible SQL type-name parsing (`LogicalType.parse`), `Value` casting (`Value.cast_to`), canonical IEEE-754 float hashing (`-0.0 == +0.0`, canonical NaN), SQL grouping equality (`Value.key_eq`), total ordering (`Value.cmp_sql`, `cmp_f64_total`), and DuckDB-compatible date/timestamp/blob display formatting.
- **L1-sized vectorized batches** — `STANDARD_VECTOR_SIZE = 2048`, pay-for-what-you-use typed `ColumnVector` backing buffers, zero-allocation all-valid `ValidityMask` bitmaps, `SelectionVector` row indexing, and `DataChunk` slicing/filtering/appending.
- **SIMD & vectorized kernels** — `std.simd.f64x4` reductions (`simd_sum_f64`, `simd_min_max_f64`), element-wise vector arithmetic (`simd_add_f64`, `simd_mul_f64`), unrolled `i64` sum/min/max and fused filter-sum (`simd_sum_i64`, `simd_min_max_i64`, `simd_filter_sum_i64`), predicate selection (`filter_i64_to_sel`, `filter_f64_to_sel`), and multi-key vectorized column hashing (`hash_column_into`).
- **Pure Blood** — `caps: []`, zero dependencies, no `unsafe`, no FFI.

## Installation

Add `columnar` to your Blood package (targets Blood `v0.0.21`):

```sh
blood pkg add --name columnar --path pkg/columnar github:adonm/blood-data@v0.1.0
```

Or add the dependency directly in `package.blood`:

```blood
deps: [Dep { name: "columnar", source: .Git { url: "https://github.com/adonm/blood-data.git", tag: "v0.1.0", path: "pkg/columnar" } }]
```

## Usage

### Build and filter a `DataChunk`

```blood
let ids = columnar.ColumnVector.from_i64([10, 20, 30, 40])
let vals = columnar.ColumnVector.from_f64([1.5, 2.5, 3.5, 4.5])
let chunk = columnar.DataChunk.from_columns([move ids, move vals])

let sel = columnar.filter_i64_to_sel(
    chunk.columns[0].ints.view_of(),
    chunk.columns[0].validity,
    .Ge,
    20,
)
let filtered = chunk.apply_selection(sel)
assert filtered.row_count == 3
```

### SIMD reductions and SQL total ordering

```blood
let xs: Vec<f64> = [1.0, 2.0, 3.0, 4.0, 5.0]
let total = columnar.simd_sum_f64(xs.view_of())
assert total == 15.0

assert columnar.cmp_f64_total(1.0, 2.0) is .Less
assert columnar.Value.cmp_sql(.Int64(5), .Null) is .Less
```

### Dates, timestamps, and schemas

```blood
let .Some(days) = columnar.parse_date_days("2026-09-01") else { return }
assert columnar.format_date_days(days) == "2026-09-01"

let schema = columnar.Schema.new([
    columnar.ColumnDef { name: "id", ty: .Int64 },
    columnar.ColumnDef { name: "created_at", ty: .Timestamp },
])
assert schema.find_column("CREATED_AT") is .Some(1)
```

## Public API (`namespace columnar`)

### Types & Schema (`types.blood`)

| Symbol | Description |
|---|---|
| `LogicalType` | `@derive(Copy, Eq, Hash, Show)` enum (`Null`, `Bool`, `Int64`, `Float64`, `Varchar`, `Date`, `Timestamp`, `Blob`); `.label`, `.parse` |
| `Value` | Scalar SQL value enum; `.ty`, `.is_null`, `.key_eq`, `.cmp_sql`, `.hash_u64`, `.to_display_str`, `.cast_to` |
| `ColumnDef` / `Schema` | Relational column metadata and case-insensitive `.find_column` lookup |
| `cmp_f64_total`, `canonical_f64_bits` | Total-order IEEE-754 float comparison and canonical NaN/`-0.0` bit normalization |
| `hash_u64_mix`, `hash_bytes_fnv` | Fast 64-bit mixing and FNV-1a byte hashing |
| `parse_date_days`, `format_date_days`, `format_timestamp_us`, `format_blob_display`, `format_f64_clean` | DuckDB-compatible date (AD/BC/infinity), microsecond timestamp, blob, and float formatting |

### Vectors & Chunks (`chunk.blood`)

| Symbol | Description |
|---|---|
| `STANDARD_VECTOR_SIZE` | Standard L1-friendly batch size (`2048`) |
| `ValidityMask` | Packed 64-bit validity bitmap with zero-alloc all-valid fast path (`.all_valid_mask`, `.ensure_allocated`, `.is_valid`, `.set_null`, `.set_valid`, `.count_valid`) |
| `SelectionVector` | Compact `Vec<u32>` row index vector (`.with_capacity`, `.len`, `.is_empty`) |
| `ColumnVector` | Typed columnar vector (`.with_capacity`, `.from_i64`, `.from_f64`, `.from_str`, `.from_bool`, `.from_date`, `.from_timestamp`, `.constant`, `.push_null`, `.push_bool`, `.push_i64`, `.push_f64`, `.push_str`, `.push_value`, `.get_value`, `.take_sel`, `.slice_rows`, `.append`) |
| `DataChunk` | Columnar batch of `ColumnVector`s (`.empty_for_schema`, `.from_columns`, `.apply_selection`, `.slice_rows`, `.append`) |

### SIMD & Vectorized Kernels (`simd_kernels.blood`)

| Symbol | Description |
|---|---|
| `CmpOp` | Comparison predicate opcode (`Eq`, `Ne`, `Lt`, `Le`, `Gt`, `Ge`) |
| `simd_sum_i64`, `simd_sum_f64` | Vectorized sum reductions |
| `simd_min_max_i64`, `simd_min_max_f64` | Vectorized min/max reductions |
| `simd_add_f64`, `simd_mul_f64` | `f64x4` element-wise binary arithmetic |
| `simd_filter_sum_i64` | Fused zero-materialization filter + sum kernel |
| `filter_i64_to_sel`, `filter_f64_to_sel` | Predicate evaluation into a `SelectionVector` |
| `hash_column_into` | Vectorized single- and multi-column row hashing |

## Development

```sh
blood check --all-errors
blood lint columnar
blood test
```

## License

Apache-2.0 — see [LICENSE](LICENSE).

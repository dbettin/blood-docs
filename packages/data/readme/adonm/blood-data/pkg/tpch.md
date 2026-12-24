# blood-tpch (`tpch`)

Pure-[Blood](https://github.com/anomalyco/blood) (`caps: []`, zero FFI) deterministic **TPC-H** benchmark dataset generator producing [`blood-columnar`](https://github.com/adonm/blood-columnar) tables, along with canonical TPC-H SQL benchmark queries.

## Features

- **All 8 canonical TPC-H tables** — deterministically generates `region`, `nation`, `supplier`, `customer`, `part`, `partsupp`, `orders`, and `lineitem` at any scale factor (`sf`, e.g. `0.001`, `0.01`, `0.1`, `1.0`).
- **Referential integrity & consistent totals** — `orders` and `lineitem` are generated together so `o_totalprice`, `o_orderstatus`, foreign keys, date ranges (`1992-01-01`..`1998-08-02`), and lineitem ship/commit/receipt date ordering are consistent.
- **Vectorized columnar output** — each table is partitioned into `columnar.DataChunk` batches of `columnar.STANDARD_VECTOR_SIZE` (`2048`) rows with typed `columnar.Schema` definitions.
- **Canonical TPC-H SQL queries** — `tpch.tpch_query(qnum)` returns formatted SQL for TPC-H queries `1`, `3`, `5`, `6`, `10`, `12`, `14`, and `19`.
- **Pure Blood** — `caps: []`, no `unsafe`, no FFI, depends only on `columnar`.

## Installation

Add `tpch` to your Blood package (targets Blood `v0.0.21`):

```sh
blood pkg add --name tpch --path pkg/tpch github:adonm/blood-data@v0.1.0
```

Or add the dependency directly in `package.blood`:

```blood
deps: [Dep { name: "tpch", source: .Git { url: "https://github.com/adonm/blood-data.git", tag: "v0.1.0", path: "pkg/tpch" } }]
```

## Usage

### Generate a TPC-H dataset

```blood
let tables = tpch.generate_tpch(0.01)
for i in 0..tables.len() {
    let t = tables[i]
    // t.name: str ("region", "nation", ..., "lineitem")
    // t.schema: columnar.Schema
    // t.chunks: Vec<columnar.DataChunk>
}
```

### Retrieve a canonical TPC-H SQL query

```blood
let .Some(q1) = tpch.tpch_query(1) else { return }
let .Some(q6) = tpch.tpch_query(6) else { return }
```

## Public API (`namespace tpch`)

| Symbol | Signature | Description |
|---|---|---|
| `Table` | `pub struct Table { pub name: str, pub schema: columnar.Schema, pub chunks: Vec<columnar.DataChunk> }` | One generated TPC-H table with its schema and `DataChunk` batches |
| `generate_tpch` | `(sf: f64) -> Vec<Table>` | Deterministically generate all 8 canonical TPC-H tables at scale factor `sf` |
| `tpch_query` | `(qnum: u64) -> Option<str>` | Return canonical SQL for TPC-H queries `1`, `3`, `5`, `6`, `10`, `12`, `14`, `19` |

## Development

```sh
blood pkg fetch
blood check --all-errors
blood lint tpch
blood test
```

## License

Apache-2.0 — see [LICENSE](LICENSE).

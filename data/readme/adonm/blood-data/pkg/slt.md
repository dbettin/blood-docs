# blood-slt (`slt`)

Pure-[Blood](https://github.com/anomalyco/blood) (`caps: []`, zero `unsafe`, zero FFI) SQLLogicTest (`.test`) parser, `loop`/`foreach` expander, DuckDB-compatible value formatter, result comparator, MD5 hash verifier, and capability-typed pluggable test runner (`SltExecutor`).

## Features

- **Full SQLLogicTest parser & preprocessor** — `parse_slt` / `parse_slt_file` and `preprocess_slt_lines` supporting `statement ok|error|maybe`, `query <types> [nosort|rowsort|valuesort] [conn] [label]`, `loop`, `concurrentloop`, `foreach`, `concurrentforeach` (including multi-variable tuples, `<integral>`, `<signed>`, `<unsigned>`, `<numeric>`, `<alltypes>`, `<all_types_columns>`, `<compression>`, `<empty>`, and `!exclusion` macros), loop-variable `onlyif`/`skipif`/`continue`, `require`, `require-env`, `require-env-not`, `test-env`, `load`, `restart`, `reconnect`, `mode skip|unskip`, `halt`, `hash-threshold`, `reset label`, `set seed|variable|ignore_error_messages`, multi-statement SQL splitting (`split_sql_statements`), and `{TEST_DIR}`/`{DATA_DIR}` placeholder substitution.
- **DuckDB-compatible value formatting** — `format_slt_value`, `format_slt_value_with_tz`, `format_tz_offset`, `format_slt_cell`, and `format_slt_cell_with_tz` (with pluggable timezone formatter callback), ISO WKB/EWKB to OGC WKT geometry rendering (`try_format_wkb_as_wkt`), and context-aware nested `LIST`/`STRUCT`/`MAP`/`TUPLE`/`UNION` vs raw JSON display.
- **Honest result comparison & hashing** — `compare_slt_result` / `compare_slt_result_with_tz` supporting `nosort`, `rowsort`, `valuesort`, `<N> values hashing to <md5>` (`compute_slt_hash`, `md5_hex`), IEEE-754 floating-point tolerance (`-0.0 == 0.0`, `NaN == NaN`, signed `±inf`, exact integer comparison), `<REGEX>:` / `<!REGEX>:` cell and whole-output patterns, `<FILE>:` pipe-CSV expected results (`parse_slt_file_expected`), and strict error-class/regex matching (`statement_error_matches`).
- **Capability-typed pluggable runner** — provide `SltExecutor` (`fn exec_sql(conn: str, sql: str) -> SltExecOutcome`) and run full `.test` suites with `run_slt_script(src)` or `run_slt_script_with_control(...)` on any Blood SQL engine (`bsqlite`, `duckblood`, custom engines, or mock executors).
- **Pure Blood** — `caps: []`, depends only on [`blood-columnar`](https://github.com/adonm/blood-columnar) and Blood's bundled `regex` package.

## Installation

Add `slt` to your Blood package (targets Blood `v0.0.21`):

```sh
blood pkg add --name slt --path pkg/slt github:adonm/blood-data@v0.1.0
```

Or add the dependency directly in `package.blood`:

```blood
deps: [Dep { name: "slt", source: .Git { url: "https://github.com/adonm/blood-data.git", tag: "v0.1.0", path: "pkg/slt" } }]
```

## Usage

### Run a SQLLogicTest script against any SQL engine

```blood
layer MySqlEngine: slt.SltExecutor {
    fn exec_sql(conn: str, sql: str) -> slt.SltExecOutcome {
        // Execute `sql` on `conn` and return `.Ok(slt.SltQueryTable.from_chunks(schema, chunks))`
        // or `.Err(message)`.
        .Ok(slt.SltQueryTable { columns: ["x"], rows: [[.Int64(1)]] })
    }
}

test "run slt" {
    provide { MySqlEngine } {
        let report = slt.run_slt_script("""
query I
SELECT 1
----
1
""")
        assert report.is_ok()
        assert report.passed == 1
    }
}
```

### Parse and inspect a `.test` file without executing

```blood
let parsed = slt.parse_slt("""
loop i 1 4
query I
SELECT ${i}
----
${i}
endloop
""")
assert parsed.steps.len() == 3
```

### Format & compare results with custom timezone formatting

```blood
let table = slt.SltQueryTable.from_chunks(schema, chunks.view_of())
let mismatch = slt.compare_slt_result_with_tz(
    table,
    "IT",
    .RowSort,
    ["1\t2026-01-01 09:00:00+09"],
    slt.SltCompareContext { sql: "SELECT id, ts FROM events", tz_name: "Asia/Tokyo" },
) { utc_us, _tz => slt.format_slt_timestamptz_us(utc_us, 9 * 3600) }
assert mismatch.is_none()
```

## Public API (`namespace slt`)

### Data Types (`types.blood`)

| Symbol | Description |
|---|---|
| `SltSortMode`, `SltMode`, `SltStatementExpect`, `NestedFormatMode` | Core SLT enums |
| `SltStepKind`, `SltStep`, `SltParsedFile` | Parsed `.test` directive AST |
| `SltFailure`, `SltReport` | Structured test results (`.is_ok`) |
| `SltRunOptions`, `SltPathContext`, `SltColContext`, `SltCompareContext` | Runner & formatting configuration |
| `SltCell`, `SltQueryTable`, `SltExecOutcome` | Tabular results (`.empty`, `.from_chunks`, `.col_count`, `.row_count`) |
| `SltControlEvent`, `SltControlResult` | Optional lifecycle & `<FILE>:` hook types |

### Parser & Preprocessor (`parser.blood`)

| Symbol | Description |
|---|---|
| `parse_slt`, `parse_slt_file`, `parse_slt_lines` | Preprocess and parse `.test` scripts into `SltParsedFile` |
| `preprocess_slt`, `preprocess_slt_lines` | Expand `loop`, `concurrentloop`, `foreach`, `concurrentforeach`, and conditional `continue` |
| `expand_foreach_macros`, `eval_slt_cond_expr` | Macro expansion and compound `onlyif`/`skipif` expression evaluation |
| `split_sql_statements`, `strip_sql_line_comments`, `extract_select_item_exprs` | Quote/comment/dollar-tag-aware SQL splitting and projection parsing |
| `apply_slt_placeholders`, `derive_slt_work_dir`, `sanitize_slt_test_id`, `derive_slt_test_uuid` | Path & template variable substitution |

### Formatting & Comparison (`format.blood`, `compare.blood`)

| Symbol | Description |
|---|---|
| `format_slt_value`, `format_slt_value_with_tz`, `format_slt_cell`, `format_slt_cell_with_tz` | Scalar and context-aware DuckDB cell formatting |
| `format_tz_offset`, `format_slt_timestamp_us`, `format_slt_timestamptz_us`, `try_format_wkb_as_wkt` | Timestamp/TZ and WKB->WKT formatters |
| `classify_nested_col_mode`, `is_timestamptz_column`, `record_tstz_columns_from_sql` | Context-aware column display classification |
| `compare_slt_result`, `compare_slt_result_with_tz`, `compare_slt_cells` | Result verification (`nosort`, `rowsort`, `valuesort`, hash, regex) |
| `cell_matches_slt`, `row_matches_slt`, `float_within_slt_tol` | Cell/row and IEEE-754 float tolerance matching |
| `md5_hex`, `md5_hex_str`, `compute_slt_hash`, `parse_values_hashing_line` | MD5 digest and `values hashing to` verification |
| `regex_matches_text`, `statement_error_matches`, `error_is_ignored`, `normalize_error_key`, `parse_slt_file_expected` | Regex, error-class, and `<FILE>:` helpers |

### Pluggable Runner (`runner.blood`)

| Symbol | Description |
|---|---|
| `SltExecutor` | `pub service` with `fn exec_sql(conn: str, sql: str) -> SltExecOutcome` |
| `SltControl`, `DefaultSltControl` | Optional `pub service` and default layer for `require`/`load`/`restart`/`<FILE>:` hooks |
| `run_slt_script`, `run_slt_script_with_options`, `run_slt_parsed` | Run scripts or parsed files against `SltExecutor` |
| `run_slt_script_with_control`, `run_slt_parsed_with_control` | Run with custom `SltControl` layer |

## Development

```sh
blood pkg fetch
blood check --all-errors
blood lint slt
blood test
```

## License

Apache-2.0 — see [LICENSE](LICENSE).

# bsqlc

**bsqlc** is a predictable, configuration-first, type-safe SQL-to-Blood code generator for **PostgreSQL**, **MySQL**, and **SQLite** — inspired by Go's `sqlc`, Rust's `sqlx`, and Blood's `bproto`.

Write standard SQL migrations and annotated queries; `bsqlc` resolves your schema catalog, infers exact Blood types and nullability (including `LEFT JOIN`, `COALESCE`, CTEs, PostgreSQL `ENUM`s, and `sqlc.slice`), checks queries statically with `vet`, and emits deterministic, lint-clean Blood `0.0.26` code backed by `pkg/sql` and a SHA-256 `bsqlc.manifest`.

- **Pure Blood, zero FFI, minimal capabilities** (`[.Env, .Fs, .Stdio]`, only dependency is `pkg/toml`).
- **Multi-dialect**: PostgreSQL (`$1`, `::cast`, `$$...$$`, `CREATE TYPE ... AS ENUM`), MySQL (`` `ident` ``, `TINYINT(1)`, `UNSIGNED`, `?`), and SQLite (`[ident]`, `?`, `?1`, `RETURNING`).
- **Migration-aware**: automatically strips Down sections from `tofu` (`-- +tofu Down`), `goose` (`-- +goose Down`), and `dbmate` (`-- migrate:down`) migrations.
- **Effect-first mocking**: optionally emits `pub service Querier` + `pub layer QuerierLive: Querier needs { sql.Db }` so tests can `provide` a mock layer with zero database setup.
- **Deterministic & CI-safe**: atomic file writes, sorted `bsqlc.manifest` with SHA-256 checksums, `bsqlc check` for byte-for-byte drift detection, and `--prune` removing only verified manifest-owned orphans.
- **Agent-first DX**: every command supports `--json` output, deterministic schema inspection via `bsqlc schema --json`, and strict exit codes (`0` ok, `1` drift/vet failed, `2` error).

---

## Quickstart

### 1. Use Without Installing (`blood run` — Go `go tool` / `go generate` Style)

Because `bsqlc` is a pure-Blood package, your workspace can pin it in `package.lock` and invoke it via `blood run` with zero global binary installation:

```blood
// tools/package.blood (workspace member)
Package {
    name: "tools"
    src: "."
    deps: [
        Dep { name: "bsqlc", source: .Git { url: "https://github.com/immannino/bsqlc.git", tag: "v0.1.2" }, caps: [.Env, .Fs, .Stdio] }
    ]
}

// tools/bsqlc.blood — pass-through CLI shim
namespace tools.bsqlc
pub fn main() -> u8 { provide { std.sys.Host } { bsqlc.cli_main() } }
```

Then run directly from your workspace root (Blood compiles once and caches the binary):

```sh
blood run tools.bsqlc -- generate
blood run tools.bsqlc -- check
blood run tools.bsqlc -- vet --json
```

For multi-tool `go generate ./...` pipelines, call `bsqlc.exec(["generate", "--config", "bsqlc.toml"])` (returns `u8` exit status) or `bsqlc.run_cli(args)` (returns structured `Outcome { code, stdout, stderr }` without touching stdio).

### 2. Or Build the Standalone CLI Binary

Requires Blood `0.0.26` (`workspace.blood` pins `toolchain: "0.0.26"`).

```sh
blood build bsqlc.main -o target/bsqlc
```

### 2. Initialize a project

```sh
bsqlc init --engine sqlite
# or: --engine postgresql | --engine mysql
```

This creates `bsqlc.toml`, `migrations/001_init.sql`, and `queries/users.sql`.

### 3. Inspect schema, vet queries, generate, and check

```sh
bsqlc schema          # inspect resolved tables, enums, and Blood types
bsqlc vet             # static SQL reliability and dialect checks
bsqlc generate        # emit models.gen.blood, <stem>.gen.blood, querier.gen.blood, bsqlc.manifest
bsqlc check           # verify byte-for-byte reproducibility (exit 1 on drift)
```

---

## Configuration (`bsqlc.toml`)

Configuration is strictly validated — unknown keys, unsupported engines, unsafe paths (`..`, absolute `out`, control bytes), or duplicate output directories fail immediately with exit code `2`.

```toml
version = "1"

# Optional global type overrides applied to all [[sql]] packages
[[overrides]]
db_type = "uuid"
blood_type = "str"

[[sql]]
engine = "postgresql"          # "postgresql" | "mysql" | "sqlite"
schema = ["migrations/"]       # files or directories (sorted deterministically)
queries = ["queries/"]         # files or directories (sorted deterministically)
out = "src/db"                 # output directory (relative, safe path)
namespace = "myapp.db"         # optional; defaults to last segment of `out`
emit_json_tags = true          # @derive(std.Json)
emit_eq_show = true            # @derive(Eq, Show)
emit_service = true            # emit `pub service Querier` + `pub layer QuerierLive`
params_struct_threshold = 3    # emit `<Query>Params` struct when param count >= threshold (0 disables)
strict_order_by = false        # error on :many or LIMIT queries without ORDER BY
forbid_select_star = false     # error on SELECT * / t.*
require_where_on_mutation = true # error on UPDATE / DELETE without WHERE

# Package-specific overrides take precedence over top-level [[overrides]]
[[sql.overrides]]
column = "users.metadata"
blood_type = "str"
nullable = false
```

---

## Query Annotations & Macros

Annotate each query in your `.sql` files with `-- name: <Name> :<cmd>`:

| Annotation | Generated Return Type | `pkg/sql` Runner |
| --- | --- | --- |
| `:one` | `Model` / `<Name>Row` / scalar `T` | `.query_one<T>()` or `.scalar<T>()` |
| `:opt` | `Option<Model>` / `Option<<Name>Row>` / `Option<T>` | `.query_opt<T>()` or `.scalar_opt<T>()` |
| `:many` | `Vec<Model>` / `Vec<<Name>Row>` | `.query_as<T>()` |
| `:exec` | `()` | `let _ = q.exec()?` |
| `:execrows` | `i64` | `q.exec()?` |
| `:returning_one` | `Model` / `<Name>Row` | `.returning_one<T>()` |
| `:returning_opt` | `Option<Model>` / `Option<<Name>Row>` | `.returning_opt<T>()` |
| `:returning_all` | `Vec<Model>` / `Vec<<Name>Row>` | `.returning_all<T>()` |

### Named & Slice Macros

- `sqlc.arg('name')` — bind a named parameter (inferred type from surrounding SQL context).
- `sqlc.narg('name')` — bind a named nullable parameter (`Option<T>`).
- `sqlc.slice('ids')` — bind a slice parameter (`[T]` or `Vec<T>` in `*Params`) rendered via `sql.list(...)`. Both `WHERE id IN (sqlc.slice('ids'))` and `WHERE id IN sqlc.slice('ids')` are handled cleanly without double parentheses.

---

## Generated Blood Code & `Querier` Mocking

For a query file like `queries/users.sql`, `bsqlc` generates:

- `models.gen.blood` — `@derive(sql.Row, ...)` structs for tables/views plus PostgreSQL enum types implementing `sql.ToVal`, `sql.FromVal`, and `sql.Param`.
- `<stem>.gen.blood` — custom `*Row` structs (only when results do not match a table model 1:1 and are not single-column scalars), `*Params` structs, and `pub fn <snake_name>(...) -> ... needs { sql.Db } fails { sql.Error }` functions built with `sql.QueryBuilder` (`sql.begin`/`b.lit`/`b.val`/`b.finish`) for automatic dialect placeholder rendering and prepared-statement caching.
- `querier.gen.blood` — `pub service Querier` and `pub layer QuerierLive: Querier needs { sql.Db }`.
- `bsqlc.manifest` — deterministic sorted manifest recording output SHA-256, source SHA-256, output path, and source list.

See [examples/sqlite_app](examples/sqlite_app) for a complete runnable Blood `0.0.26` application tested against both `sql.sqlite.Memory` and a database-free `MockQuerier` layer.

---

## Multi-Dialect Type Mapping

| SQL Type | PostgreSQL | MySQL | SQLite |
| --- | --- | --- | --- |
| `BOOLEAN` / `BOOL` / `TINYINT(1)` | `bool` | `bool` | `bool` |
| `TINYINT` / `TINYINT UNSIGNED` | `i16` | `i8` / `u8` | `i64` |
| `SMALLINT` / `SMALLINT UNSIGNED` | `i16` | `i16` / `u16` | `i64` |
| `INT` / `INTEGER` / `INT UNSIGNED` | `i32` | `i32` / `u32` | `i64` |
| `BIGINT` / `BIGSERIAL` / `BIGINT UNSIGNED` | `i64` | `i64` / `u64` | `i64` |
| `REAL` / `FLOAT` | `f32` | `f32` | `f64` |
| `DOUBLE PRECISION` / `DOUBLE` | `f64` | `f64` | `f64` |
| `TEXT` / `VARCHAR` / `UUID` / `JSONB` / `TIMESTAMP*` / `NUMERIC` | `str` | `str` | `str` |
| `BYTEA` / `BLOB` / `VARBINARY` | `Vec<u8>` | `Vec<u8>` | `Vec<u8>` |
| `CREATE TYPE foo AS ENUM (...)` | `Foo` enum | — | — |

Nullable columns and columns from `LEFT` / `RIGHT` / `FULL` outer joins automatically wrap in `Option<T>`.

---

## CLI Reference

| Command | Description |
| --- | --- |
| `bsqlc init [--engine postgresql\|mysql\|sqlite] [--dir DIR]` | Scaffold `bsqlc.toml`, `migrations/`, and `queries/` |
| `bsqlc generate [--config FILE] [--prune] [--json]` | Generate Blood code and `bsqlc.manifest` |
| `bsqlc check [--config FILE] [--json]` | Verify generated files and manifest match sources byte-for-byte |
| `bsqlc vet [--config FILE] [--json]` | Run static SQL reliability and dialect checks |
| `bsqlc schema [--config FILE] [--json]` | Print resolved schema catalog (tables, views, enums, Blood types) |
| `bsqlc version` | Print `bsqlc` version |

### Exit Codes

- `0` — Success
- `1` — `check` detected drift/missing/stale files, or `vet` reported errors
- `2` — Usage, configuration, SQL parse, or I/O error

---

## License

MIT — see [LICENSE](LICENSE).

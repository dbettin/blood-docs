# tofu (鹅血 / E Xie — Goose Blood Tofu)

**Database-agnostic SQL schema migration library, CLI runner, offline linter, and zero-FS Blood embedder.**

Named after *é xiě* (鹅血 / goose blood tofu) — an homage to [`pressly/goose`](https://github.com/pressly/goose) and the classic, solid culinary block made from goose blood — `tofu` brings solid, predictable, reversible schema migrations to the [Blood](https://github.com/anomalyco/blood) ecosystem. It combines the best ideas from Go's `goose`/`dbmate`/`atlas`, Rust's `sqlx migrate`/`refinery`, and Blood's `needs { sql.Db }` capability model + `bproto` manifest discipline, with structured `--json` outputs designed for both humans and LLM coding agents.

---

## Highlights

- **100% Pure Blood, Zero FFI** — minimal capabilities, runs natively on macOS and Linux.
- **Database-Agnostic Core (`needs { sql.Db }`)** — works unchanged against **SQLite** (`sql.sqlite`), **PostgreSQL** (`sql.pg`), **DuckDB** (`czernina`), custom MySQL/other `sql.Db` layers, or `sql.Recorder` in unit tests. Zero coupling to connection strings in the library API.
- **Bidirectional & Ecosystem-Friendly SQL Format** — supports `-- +tofu Up` / `-- +tofu Down`, `-- +goose Up` / `-- +goose Down`, `-- migrate:up` / `-- migrate:down`, raw forward-only `.sql`, `-- +tofu StatementBegin`/`StatementEnd`, and `-- +tofu NO TRANSACTION`.
- **Dialect-Aware SQL Statement Splitter** — handles single/double/backtick quotes, `E'...'`, `[brackets]`, `--` line comments, nested `/* ... */` block comments, PostgreSQL `$$` / `$tag$` dollar-quoted blocks, SQLite `CREATE TRIGGER ... BEGIN ... END;` (including `CASE ... END`), and `StatementBegin`/`StatementEnd`.
- **Production-Safe State Tracking & Locking**:
  - Configurable history table (`tofu_migrations`) recording `version`, `name`, SHA-256 `checksum`, `applied_at_ms`, `execution_ms`, and `dirty` flag.
  - Portable single-row database lock (`tofu_migrations_lock`) with owner ID, automatic `defer` release, stale-lock TTL reclamation, and explicit `force_unlock`.
  - Atomic per-migration transactions (unless `-- +tofu NO TRANSACTION`, which marks `dirty = 1` before running and blocks further runs until inspected and recovered via `mark_clean` / `force_version`).
  - Read-only `status`, `plan_up`, `plan_down`, and `verify` (safe even under `sql.ReadOnly`!).
- **Offline Migration Linter (`tofu lint`)** — catches duplicate versions, malformed filenames, missing `Down` sections, destructive DDL (`DROP TABLE`, `DROP COLUMN`, `TRUNCATE`, unbounded `DELETE`), non-transactional DDL (`CREATE INDEX CONCURRENTLY`, `VACUUM`, `ALTER TYPE ... ADD VALUE`) without `NO TRANSACTION`, explicit `BEGIN`/`COMMIT`, and unterminated quotes/comments/blocks — with zero DB connection.
- **Zero-FS Blood Embedder (`tofu embed`)** — compiles `migrations/*.sql` into a deterministic `.blood` module exposing both `migrations() -> Vec<tofu.Migration>` and drop-in `sql_migrations() -> Vec<sql.Migration>`, paired with a SHA-256 `tofu.manifest` and `tofu embed --check` for CI drift detection.
- **Agent-First `--json` Output** — every report (`StatusReport`, `PlanReport`, `RunReport`, `VerifyReport`, `LintReport`, `EmbedReport`) derives `std.Json`, `Eq`, and `Show` with predictable exit codes (`0` ok, `1` check/lint/verify/drift failed, `2` usage/config/DB error).

---

## Installation

### As a Blood Package

Add `tofu` to your `package.blood`:

```blood
Dep {
    name: "tofu"
    source: .Git { url: "https://github.com/immannino/tofu.git", tag: "v0.1.2" }
    caps: [.Clock, .Env, .Fs, .Net, .Random, .Stdio]
}
```

### Zero-Install `blood run` (`go tool` / `go generate` Style)

Pin `tofu` in a `tools/` workspace member and invoke it via `blood run` with zero global binary install:

```blood
// tools/tofu.blood — full CLI (migrations + offline commands)
namespace tools.tofu
pub fn main() -> u8 { provide { std.sys.Host } { tofu.cli_main() } }
```

For codegen/CI pipelines (`embed`, `lint`, `create`) that should hold **zero network/random/TLS capabilities**, use the offline entry points (`needs { std.sys.Fs, std.sys.Env, std.sys.Clock, std.sys.Stdio }` only):

```blood
// tools/gen.blood — chain tofu embed + bsqlc + boapi in one `blood run tools.gen`
namespace tools.gen
pub fn main() -> u8 {
    provide { std.sys.Host } {
        let code = tofu.exec_offline(["embed", "--dir", "migrations", "--out", "src/migrations.gen.blood"])
        if code != 0u8 { return code }
        tofu.exec_offline(["lint", "--dir", "migrations", "--strict"])
    }
}
```

Available programmatic helpers: `tofu.cli_main()`, `tofu.exec(args)`, `tofu.run_cli(args)`, and zero-network `tofu.cli_main_offline()`, `tofu.exec_offline(args)`, `tofu.run_offline_cli(args)`.

### Build the CLI Binary

Requires Blood `0.0.26` (pinned in `workspace.blood`):

```sh
blood build tofu.main -o target/tofu
./target/tofu --help
```

---

## Library Usage (Works with Any `sql.Db` Layer)

### SQLite (`sql.sqlite`)

```blood
provide { std.sys.Clock.Live, sql.sqlite.Open("app.db", .{}) } {
    let ms = migrations.migrations() // from `tofu embed` or `tofu.load_dir("migrations")?`
    let plan = tofu.plan_up(ms.view_of(), tofu.Options {})?
    let report = tofu.up(ms.view_of(), tofu.Options {})?
    let check = tofu.verify(ms.view_of(), tofu.Options {})?
    assert check.ok
}
```

### PostgreSQL (`sql.pg`)

```blood
let pool = sql.pg.Pool.open_url("postgres://app:secret@127.0.0.1:5432/mydb")?
defer pool.close()
provide { std.sys.Clock.Live, sql.pg.Pooled(pool) } {
    let report = tofu.up(migrations.migrations().view_of(), tofu.Options {})?
}
```

### DuckDB (`czernina`) or Custom `sql.Db` Layers

Because `tofu`'s engine depends only on `needs { sql.Db }` (and `std.sys.Clock` for timestamps/durations), you can run it against DuckDB via [czernina](https://github.com/immannino/czernina), MySQL, or any custom `sql.Db` layer without changing a line of migration code:

```blood
provide { std.sys.Clock.Live, czernina.Open("analytics.duckdb") } {
    let report = tofu.up(migrations.migrations().view_of(), tofu.Options {})?
}
```

---

## Migration File Format

Files live in `migrations/` (configurable) and follow `<version>_<name>.sql` with either sequential (`0001_create_users.sql`) or timestamp (`20261227101500_create_users.sql`) versions.

```sql
-- +tofu Up
CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    email TEXT NOT NULL UNIQUE
);

-- +tofu StatementBegin
CREATE TRIGGER users_audit AFTER INSERT ON users BEGIN
    INSERT INTO audit_log(action) VALUES ('user_created');
END;
-- +tofu StatementEnd

-- +tofu Down
DROP TRIGGER users_audit;
DROP TABLE users;
```

Non-transactional DDL (e.g., PostgreSQL `CREATE INDEX CONCURRENTLY` or `VACUUM`):

```sql
-- +tofu NO TRANSACTION
-- +tofu Up
CREATE INDEX CONCURRENTLY idx_users_email ON users(email);

-- +tofu Down
DROP INDEX CONCURRENTLY idx_users_email;
```

`tofu` also recognizes `-- +goose Up` / `-- +goose Down` / `-- +goose NO TRANSACTION` / `-- +goose StatementBegin|End` and `-- migrate:up` / `-- migrate:down` (`transaction:false`), as well as markerless forward-only `.sql` files.

---

## CLI Reference

Configuration is read in priority order: **CLI flags > `TOFU_*` env vars > `tofu.toml` > defaults**.

Supported environment variables: `TOFU_DIR`, `TOFU_DATABASE_URL`, `TOFU_TABLE`, `TOFU_LOCK_TABLE`, `TOFU_DIALECT`.

Supported CLI database URLs: `sqlite://<path>`, `sqlite::memory:`, `file:<path>`, `postgres://...`, `postgresql://...`.

```sh
# Scaffold tofu.toml and migrations/
tofu init --db sqlite://app.db

# Create sequential or timestamped migrations
tofu create create_users --seq
tofu create add_users_index --timestamp --no-tx

# Static safety checks (no DB required)
tofu lint --dialect postgres --strict --json

# Dry-run plan, apply, verify, rollback, redo
tofu plan --db sqlite://app.db --json
tofu up --db sqlite://app.db --dry-run --json
tofu up --db sqlite://app.db --steps 1 --json
tofu up --db sqlite://app.db --to 3 --json
tofu status --db sqlite://app.db --json
tofu verify --db sqlite://app.db --json
tofu down --db sqlite://app.db --steps 1 --json
tofu redo --db sqlite://app.db --json

# Recovery tools
tofu unlock --db sqlite://app.db --json
tofu mark-clean 3 --db sqlite://app.db --json
tofu force 2 --db sqlite://app.db --json

# Zero-FS Blood embedder & CI drift check
tofu embed --dir migrations --out src/migrations.gen.blood --namespace app.migrations
tofu embed --dir migrations --out src/migrations.gen.blood --namespace app.migrations --check
```

---

## Offline Linter Rules (`tofu lint`)

| Code | Severity | Description |
|---|---|---|
| `TOFU001` | Error | Invalid migration filename (`<version>_<name>.sql`) |
| `TOFU002` | Error | Duplicate migration version number |
| `TOFU003` | Warning | Mixed sequential/timestamp style, unpadded sort mismatch, or version gap |
| `TOFU004` | Warning / Error (`--require-down`) | Missing `-- +tofu Down` section |
| `TOFU005` | Error | Empty `Up` section (no executable SQL statements) |
| `TOFU006` | Warning | Empty `Down` section |
| `TOFU007` | Error | Unterminated quote, comment, dollar-quote, or mismatched `StatementBegin`/`End` |
| `TOFU008` | Error | Non-transactional DDL (`CONCURRENTLY`, `VACUUM`, `ALTER TYPE ... ADD VALUE`, `CREATE/DROP DATABASE`) without `-- +tofu NO TRANSACTION` |
| `TOFU009` | Warning | Destructive SQL in `Up` (`DROP TABLE`, `DROP COLUMN`, `TRUNCATE`, `DELETE` without `WHERE`) |
| `TOFU010` | Error | Explicit `BEGIN`/`COMMIT`/`ROLLBACK` inside a transactional migration |
| `TOFU011` | Error | Duplicate `Up` or `Down` marker in the same file |

---

## LLM / Coding Agent Workflow

Every inspection and mutation command supports `--json` and deterministic exit codes:

1. `tofu lint --dir migrations --json` — catch unsafe DDL or syntax issues offline before touching any DB.
2. `tofu plan --db ... --json` — inspect exact statements that will execute without mutating state.
3. `tofu up --db ... --dry-run --json` — simulate target version and step count.
4. `tofu up --db ... --json` — apply pending migrations with lock + checksum verification.
5. `tofu verify --db ... --json` — verify zero checksum drift, missing files, or dirty states (`0` = clean, `1` = drift/dirty).
6. `tofu embed --dir migrations --out src/migrations.gen.blood --check --json` — enforce zero-FS embedded code is up to date in CI (`0` = clean, `1` = drift).

---

## Development

```sh
blood check
blood lint
blood test
blood build tofu.main -o target/tofu
```

## License

MIT — see [LICENSE](LICENSE).

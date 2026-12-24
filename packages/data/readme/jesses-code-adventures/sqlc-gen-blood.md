# sqlc-gen-blood

A sqlc **JSON process plugin written in Blood**, targeting Blood 0.0.19.
sqlc performs SQL/schema analysis; this plugin emits Blood structs and functions
using the existing `sql.Db` service. No Go generator or new database driver.

```sh
mkdir -p .build
blood build -o .build/sqlc-gen-blood
blood check
blood test
```

Requires sqlc 1.31.1 (or compatible JSON process-plugin support):

```yaml
version: "2"
plugins:
  - name: blood
    process:
      cmd: /path/to/sqlc-gen-blood/.build/sqlc-gen-blood
      format: json
sql:
  - engine: postgresql
    schema: migrations
    queries: queries
    codegen:
      - plugin: blood
        out: generated/db
        options:
          namespace: db
```

The consuming Blood package must depend on `sql` and provide a database layer,
such as `sql.pg.Pooled`. Generated functions declare `needs { sql.Db }` and
`fails { sql.Error }`; use `sql.InTx` to run them in an existing transaction.

## Initial contract

- PostgreSQL only; `:one`, `:many`, `:exec`, `:execrows`.
- Emits `QueryParams` when parameters exist and `QueryRow` for result rows,
  in a single deterministic `queries.blood`.
- Nullable values become `Option<T>`. Common integers, floats, boolean, text
  and `bytea` map to native types.
- UUID, numeric, JSON/JSONB, date and timestamps currently map to **strings**,
  preserving text/precision rather than pretending to have rich codecs.
- SQL is preserved in collision-safe raw Blood string literals.
- Refuses arrays, `sqlc.slice`, `sqlc.embed`, custom types/enums, unsupported
  modes, invalid identifiers, and detected generated-name collisions.
- Schema inference remains sqlc's responsibility. This is not full parity with
  sqlc's Go backend; type overrides, table models and batch/COPY generation are
  not implemented.

The sibling `test-blood` project demonstrates real sqlc invocation, compilation,
nullable parameters, and database execution. Run its `make integration` for
the end-to-end test.

Development tooling only; Blood remains pre-alpha.

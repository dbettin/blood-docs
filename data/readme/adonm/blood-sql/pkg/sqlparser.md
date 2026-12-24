# `sqlparser`

Pure-[Blood](https://github.com/anomalyco/blood) (`caps: []`, zero runtime dependencies, zero FFI) **DuckDB 2.0 & PostgreSQL-dialect SQL lexer, AST, and parser**.

Part of the [`adonm/blood-sql`](../../README.md) monorepo.

## Installation

Add `sqlparser` to your Blood package (targets Blood `v0.0.21`):

```sh
blood pkg add --name sqlparser --path pkg/sqlparser github:adonm/blood-sql@v0.1.0
```

Or directly in `package.blood`:

```blood
deps: [
    Dep {
        name: "sqlparser"
        source: .Git { url: "https://github.com/adonm/blood-sql.git", tag: "v0.1.0", path: "pkg/sqlparser" }
    }
]
```

## Features

- **DuckDB 2.0 & Friendly SQL** — `FROM`-first queries, trailing commas, colon aliases (`a: col0`), `SELECT * EXCLUDE / REPLACE / RENAME`, `COLUMNS(...)`, `UNPACK`, `GROUP BY ALL`, `ORDER BY ALL`, `UNION [ALL] BY NAME`, `INSERT ... BY NAME`, `TRY_CAST` / `TRY(...)`, `ASOF JOIN`, `PIVOT` / `UNPIVOT`, `QUALIFY`, `USING SAMPLE`, `ATTACH` / `DETACH`, `CREATE [PERSISTENT] SECRET`, `CREATE MACRO` (scalar & table), `COPY ... TO / FROM`, `SUMMARIZE`, `DESCRIBE`, and `SET VARIABLE`.
- **Full analytical & PostgreSQL SQL** — CTEs (`WITH [RECURSIVE]`, `[NOT] MATERIALIZED`, `USING KEY`), `LATERAL`, `WITH ORDINALITY`, `GROUPING SETS` / `ROLLUP` / `CUBE`, `DISTINCT ON`, window functions (`PARTITION BY`, `ORDER BY`, `ROWS`/`RANGE`/`GROUPS` frames with expression bounds, `IGNORE NULLS`, named `WINDOW` clauses), `FILTER (WHERE ...)`, `WITHIN GROUP`, `MATCH_RECOGNIZE`, `MERGE INTO`, `CREATE [RECURSIVE] VIEW`, `CREATE TRIGGER`, `ALTER SEQUENCE`, `COMMENT ON`, `EXPLAIN`, `PREPARE` / `EXECUTE`, and savepoints.
- **Flat arena AST & bounded recursion** — all `Expr`, `Query`, and `TableRef` nodes live in a single `AstArena` indexed by `Copy` handles (`ExprId`, `QueryId`, `TableRefId`), with strict expression-depth guards returning typed `ParseError`.

## Usage

```blood
let parsed = sqlparser.parse_sql("""
    WITH recent AS (
        SELECT id, group_id, val::DOUBLE AS v
        FROM read_parquet('s3://lake/events.parquet')
        WHERE id >= 100
    )
    SELECT group_id, count(*) AS cnt, sum(v) AS total
    FROM recent
    GROUP BY ALL
    ORDER BY total DESC NULLS LAST
    LIMIT 10
""")?

let stmts = sqlparser.parse_script("SELECT 1; SELECT 2;")?
let (arena, eid) = sqlparser.parse_expr_sql("items[1:10:2]")?
let tokens = sqlparser.tokenize("SELECT 1 + 2 AS three")?
```

## License

Apache-2.0 — see [LICENSE](../../LICENSE).

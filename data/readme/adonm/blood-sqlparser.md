# blood-sqlparser (`sqlparser`)

Pure-[Blood](https://github.com/anomalyco/blood) (`caps: []`, zero runtime dependencies, zero FFI) **DuckDB 2.0 & PostgreSQL-dialect SQL lexer, AST, and parser**.

Produces a flat, arena-indexed AST (`AstArena` with `ExprId` / `QueryId` / `TableRefId` handles — zero refcounting, zero pointer cycles) covering DuckDB 2.0 Friendly SQL, full SQL:2016 analytical queries, `MATCH_RECOGNIZE`, `MERGE INTO`, DDL/DML, and PostgreSQL syntax.

## Features

- **DuckDB 2.0 & Friendly SQL** — `FROM`-first queries, trailing commas, colon aliases (`a: col0`), `SELECT * EXCLUDE / REPLACE / RENAME`, `COLUMNS(...)`, `UNPACK`, `GROUP BY ALL`, `ORDER BY ALL`, `UNION [ALL] BY NAME`, `INSERT ... BY NAME`, `TRY_CAST` / `TRY(...)`, `ASOF JOIN`, `PIVOT` / `UNPIVOT`, `QUALIFY`, `USING SAMPLE`, `ATTACH` / `DETACH`, `CREATE [PERSISTENT] SECRET`, `CREATE MACRO` (scalar & table), `COPY ... TO / FROM`, `SUMMARIZE`, `DESCRIBE`, and `SET VARIABLE`.
- **Full analytical & PostgreSQL SQL** — CTEs (`WITH [RECURSIVE]`, `[NOT] MATERIALIZED`, `USING KEY`), `LATERAL`, `WITH ORDINALITY`, `GROUPING SETS` / `ROLLUP` / `CUBE`, `DISTINCT ON`, window functions (`PARTITION BY`, `ORDER BY`, `ROWS`/`RANGE`/`GROUPS` frames with expression bounds, `IGNORE NULLS`, named `WINDOW` clauses), `FILTER (WHERE ...)`, `WITHIN GROUP`, `MATCH_RECOGNIZE` (`PARTITION BY`, `ORDER BY`, `MEASURES`, `ONE/ALL ROWS PER MATCH`, `OMIT EMPTY MATCHES`, `WITH UNMATCHED ROWS`, `AFTER MATCH SKIP`, `PATTERN`, `SUBSET`, `DEFINE`), `MERGE INTO`, `CREATE [RECURSIVE] VIEW`, `CREATE TRIGGER`, `ALTER SEQUENCE`, `COMMENT ON`, `EXPLAIN`, `PREPARE` / `EXECUTE`, and savepoints.
- **Rich expression & literal grammar** — Unicode whitespace, dollar-quoted strings (`$$...$$`, `$tag$...$tag$`), `E'...'` escapes, bit/hex strings, 128-bit & underscore-separated numeric literals, `::` cast chains, array/list/struct/map literals, Python-style subscripts & slices (`s[1:10:2]`), list comprehensions, lambdas (`x -> expr`, `lambda x: expr`), regex & JSON operators (`->`, `->>`, `~`, `~*`, `!~`, `!~*`), and `INTERVAL` expressions.
- **Flat arena AST & bounded recursion** — all `Expr`, `Query`, and `TableRef` nodes live in a single `AstArena` indexed by `Copy` handles (`ExprId`, `QueryId`, `TableRefId`), with strict expression-depth guards so malformed or deeply nested SQL fails cleanly with a typed `ParseError` instead of trapping or overflowing the stack.
- **Pure Blood** — `caps: []`, zero runtime dependencies, zero `unsafe`, zero FFI.

## Installation

Add `sqlparser` to your Blood package (targets Blood `v0.0.21`):

```sh
blood pkg add --name sqlparser github:adonm/blood-sqlparser@v0.1.0
```

Or add the dependency directly in `package.blood`:

```blood
deps: [Dep { name: "sqlparser", source: .Git { url: "https://github.com/adonm/blood-sqlparser.git", tag: "v0.1.0" } }]
```

## Usage

### Parse a single SQL statement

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

match parsed.stmt {
    .Query(qid) => {
        let q = parsed.arena.queries[qid.raw.to_u64()]
        // inspect `Query.Select(SelectStmt)` and resolve `ExprId` / `TableRefId` via `parsed.arena`
    }
    _ => {}
}
```

### Parse a multi-statement SQL script

```blood
let stmts = sqlparser.parse_script("""
    CREATE TABLE items (id BIGINT PRIMARY KEY, name VARCHAR NOT NULL);
    INSERT INTO items VALUES (1, 'alpha'), (2, 'beta');
    FROM items SELECT * EXCLUDE (id) ORDER BY name;
""")?
assert stmts.len() == 3
```

### Parse a standalone expression or tokenize SQL

```blood
let (arena, eid) = sqlparser.parse_expr_sql("items[1:10:2]")?
assert arena.exprs[eid.raw.to_u64()] is .Slice { .. }

let tokens = sqlparser.tokenize("SELECT 1 + 2 AS three")?
assert tokens.last().kind == .Eof
```

### Format diagnostics on parse errors

```blood
let res = try sqlparser.parse_sql("SELECT FROM")
if res is .Err(err) {
    std.sys.Stdio.eprintln(sqlparser.ParseError.format(err))
}
```

## Public API (`namespace sqlparser`)

### Entrypoints (`parser.blood` & `lexer.blood`)

| Symbol | Signature | Description |
|---|---|---|
| `parse_sql` | `(src: str) -> ParsedStmt fails { ParseError }` | Parse a single SQL statement |
| `parse_script` | `(src: str) -> Vec<ParsedStmt> fails { ParseError }` | Parse a semicolon-separated SQL script |
| `parse_expr_sql` | `(src: str) -> (AstArena, ExprId) fails { ParseError }` | Parse a standalone SQL expression |
| `tokenize` | `(src: str) -> Vec<Token> fails { ParseError }` | Lex SQL source into `Token`s ending with `.Eof` |
| `ParseError` | `@derive(Eq, Show) pub struct ParseError { pub message: str, pub offset: u64 }` | Typed lex/parse error with byte offset (`ParseError.format`) |
| `Token`, `TokenKind` | Token with `kind`, `text`, and byte `offset` | Lexer token stream types |
| `to_upper_ascii`, `unicode_space_len` | Lexer helpers | ASCII uppercasing & Unicode whitespace width |

### AST Types (`ast.blood`)

| Symbol | Description |
|---|---|
| `ParsedStmt` | Top-level result `{ arena: AstArena, stmt: Stmt }` |
| `AstArena` | Flat node arena `{ exprs: Vec<Expr>, queries: Vec<Query>, table_refs: Vec<TableRef> }` with `new`, `add_expr`, `add_query`, `add_table_ref` |
| `ExprId`, `QueryId`, `TableRefId` | `Copy` `u32` handles into `AstArena` |
| `Stmt` | Top-level statements (`Query`, `CreateTable`, `CreateView`, `DropTable`, `DropView`, `CreateMacro`, `DropMacro`, `CreateSchema`, `DropSchema`, `UseSchema`, `CreateSequence`, `AlterSequence`, `DropSequence`, `CreateType`, `DropType`, `CreateIndex`, `DropIndex`, `TruncateTable`, `Insert`, `Delete`, `Update`, `MergeInto`, `CreateTrigger`, `DropTrigger`, `AlterTable`, `Attach`, `Detach`, `CreateSecret`, `DropSecret`, `CopyTo`, `CopyFrom`, `ExportDatabase`, `ImportDatabase`, `CopyFromDatabase`, `BeginTx`, `CommitTx`, `RollbackTx`, `Savepoint`, `ReleaseSavepoint`, `RollbackTo`, `Checkpoint`, `Prepare`, `ExecutePrepared`, `Deallocate`, `Explain`, `CommentOn`, `Describe`, `Summarize`, `ShowTables`, `ShowExternalResources`, `Pragma`, `SetOption`, `ResetOption`, `SetVariable`) |
| `Query`, `SelectStmt`, `CteDef`, `SelectItem`, `OrderItem`, `SetOpKind` | Query nodes (`Select`, `SetOp`, `Values`, `Pivot`, `Unpivot`) |
| `TableRef`, `JoinKind`, `MergeClause` | `FROM`/join relations (`Table`, `File`, `TableFunc`, `Subquery`, `Join`, `Pivot`, `Unpivot`, `Sample`, `MatchRecognize`, `DescribeSubquery`) |
| `Expr`, `UnaryOp`, `BinaryOp`, `WindowSpec`, `WindowFrame`, `FrameKind`, `FrameBound` | Full expression and window AST nodes |

## Development

```sh
blood pkg fetch
blood check --all-errors
blood lint sqlparser
blood test
```

## License

Apache-2.0 — see [LICENSE](LICENSE).

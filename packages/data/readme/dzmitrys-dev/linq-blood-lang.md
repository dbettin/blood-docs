[![BloodPkg](https://bloodpkg.org/badge/dzmitrys-dev/linq-blood-lang.svg)](https://bloodpkg.org/pkg/dzmitrys-dev/linq-blood-lang/)

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/linq-logo-on-dark.svg">
    <img src="docs/assets/linq-logo-on-light.svg" alt="linq" width="300">
  </picture>
</p>

[![CI](https://github.com/dzmitrys-dev/linq-blood-lang/actions/workflows/ci.yml/badge.svg)](https://github.com/dzmitrys-dev/linq-blood-lang/actions/workflows/ci.yml)

linq is a query library for the [Blood](https://github.com/anomalyco/blood) programming language.
Filter, sort, group and join lists in memory, or process a stream one item at a time. A typed SQL
builder covers SQLite and PostgreSQL. Most names follow C# LINQ.

> **Pre-alpha.** Version 0.5.0 works with Blood 0.0.24, 0.0.25 and 0.0.26, which are pre-alpha too.
> The [upgrade guide](docs/upgrade/0.5.md) names what can break.

[Documentation](https://dzmitrys-dev.github.io/linq-blood-lang/docs/) ·
[Coming from C#](https://dzmitrys-dev.github.io/linq-blood-lang/docs/csharp/) ·
[What works](https://dzmitrys-dev.github.io/linq-blood-lang/docs/status/) ·
[What can change](STABILITY.md) ·
[Changelog](CHANGELOG.md)

## Example

```blood
pub fn eager_names() -> Vec<str> {
    linq.from_vec(demo.people())
        .where({ p => p.age >= 18 })
        .where({ p => p.city == "Oslo" })
        .order_by({ p => p.age })
        .select({ move p => p.name })
        .to_vec()
}
```

For the six people of the [sample package](site/demo/src/people.blood) it returns:

```text
[Emil, Vera, Anna]
```

The same question for a database table. Columns are typed, and values never become part of the SQL
text:

```blood
pub fn sql_people() -> Vec<demo.Person> needs { sql.Db } fails { sql.Error } {
    linq.sql.from<demo.Person>()
        .where(linq.sql.ge(demo.Person.c().age, 18i64))
        .where(linq.sql.eq(demo.Person.c().city, "Oslo"))
        .order_by(linq.sql.asc(demo.Person.c().age))
        .query_as()?
}
```

## Install

Run this in the folder of your `package.blood`:

```sh
blood pkg add sql --caps Clock
blood pkg add github:dzmitrys-dev/linq-blood-lang@v0.5.0 --name linq --caps Clock
```

linq uses Blood's own `sql` package, which reads the clock. That is why both commands name `Clock`.

The [quickstart](https://dzmitrys-dev.github.io/linq-blood-lang/docs/quickstart/) goes from an empty
folder to a passing test. To run SQL, you also need a
[database adapter](https://dzmitrys-dev.github.io/linq-blood-lang/docs/database/).

## Four ways to query

Start with `linq`. Take another one when you have the reason in the table.

| Use | When |
|---|---|
| [`linq`](https://dzmitrys-dev.github.io/linq-blood-lang/docs/collections/) | The list is in memory and small. Each step runs at once. |
| [`linq.iter`](https://dzmitrys-dev.github.io/linq-blood-lang/docs/lazy/) | The source is large, or you need a part of it. Streaming steps allocate nothing. |
| [`linq.query`](https://dzmitrys-dev.github.io/linq-blood-lang/docs/query/) | You want `let` and `into` from C# query syntax, written as a chain. |
| [`linq.sql`](https://dzmitrys-dev.github.io/linq-blood-lang/docs/sql/) | The data is in SQLite or PostgreSQL. |

## What changed since 0.2.0

0.5.0 compiles with Blood 0.0.26, which wants `sql` declared in your `package.blood`, and generic functions of your own that
call one of 24 names need the bound `std.Storable`. See the [0.5 upgrade guide](docs/upgrade/0.5.md).

0.4.1 fixes issue #1: `KeysetQ.where_required(pred)` fails closed on empty, blank or empty-option
scopes before any query or `each_batch` database call, and a `SelectQ.where_required(pred)` guard is
kept through `.keyset()`. See the [0.4.1 release notes](docs/releases/0.4.1.md).

0.4.0 adds production proof: measured build cost, 1,000,000-row keyset latency, fixed-rate pool p99,
migration cache tests, PostgreSQL 14/18 and PgBouncer CI, and a pinned sample Kardio app. There are
no API changes from 0.3.0; see the [0.4.0 release notes](docs/releases/0.4.0.md).

0.3.0 adds rows and relations (`into<R>`, `Joined<A, B>`, batched `load_by`), keyset paging,
optimistic versioned updates, chunked all-or-nothing writes, `where_required`, escaped text search
and query tags. See the [0.3.0 release notes](docs/releases/0.3.0.md) and
[production proof](docs/production-proof.md).

0.2.0 fixed the four SQL defects of 0.1.0:

- `.distinct().count()`, `limit`/`offset` and `group_by` now return the number of rows the query
  itself returns; a plain query still renders plain `COUNT(*)`.
- `linq.sql.desc(col)` renders `col DESC` without `NULLS LAST`, so PostgreSQL uses an ordinary index.
  PostgreSQL now places NULLs first; use `linq.sql.order(col, sql.Dir.Desc, sql.Nulls.Last)` when the
  old placement matters.
- `linq.sql.sum` and `linq.sql.avg` of integer columns decode as the documented number type on SQLite
  and PostgreSQL; overflow is an error.
- A typed column from a table outside `from`/`join` fails `sql.Error.Usage` before the query runs.

New SQL helpers: `select.set_expr` for `age = age + 1`, `excluded(col)` / `do_update_excluded` for
upserts, `eq_opt` (and `ne_opt`, `lt_opt`, `le_opt`, `gt_opt`, `ge_opt`) for optional foreign keys, and
`for_update(.SkipLocked)` / `for_update(.NoWait)` on PostgreSQL. See the
[0.2 upgrade guide](docs/upgrade/0.2.md), [SQL builder docs](docs/sql-builder.md) and
[changelog](CHANGELOG.md).

The tests run queries on SQLite and golden SQL for PostgreSQL; CI also runs the shared query suite on
a live PostgreSQL 18 (set `LINQ_PG_URL` to run the live tests locally). Blood's TLS and cryptography are
unaudited. To report a security problem, read [`SECURITY.md`](SECURITY.md).

## When to use something else

- **A plain loop**, when a tiny step runs millions of times. See the
  [benchmarks](docs/benchmarks.md), including the cases that linq loses.
- **Blood's own `sql` package**, when you prefer to write SQL text yourself.
- **[Spatter](https://github.com/rvcas/spatter)**, when you need MySQL or migrations. It is a typed
  SQL builder too. It does not query collections.
- **Entity Framework habits:** linq does not track objects, load related rows or translate lambdas to
  SQL.

## For coding agents

Copy [`skills/linq`](skills/linq/SKILL.md) to the skill folder of your agent. The site has
[`llms.txt`](https://dzmitrys-dev.github.io/linq-blood-lang/llms.txt) and a Markdown copy of each page.

## Develop

```sh
blood check
blood lint
blood test
blood test --release
python3 scripts/doc_audit.py
node scripts/check-presentation.mjs
```

[`docs/`](docs/) holds the reference: [operators](docs/operators.md), [contract](docs/contract.md),
[SQL builder](docs/sql-builder.md), [benchmarks](docs/benchmarks.md),
[comparison with pkg/sql and Spatter](docs/comparison.md), [production proof](docs/production-proof.md) and
[0.2.0 release notes](docs/releases/0.2.0.md).
[`site/`](site/README.md) is the source of the website.

## A star

If linq helps you, [star it on GitHub](https://github.com/dzmitrys-dev/linq-blood-lang). GitHub uses stars in its rankings, so others can find it.
The agent skill and `llms.txt` carry [the same request](docs/star.md) for the user of an agent: once, after a test
passes, and the user decides.

## License

[MIT](LICENSE)

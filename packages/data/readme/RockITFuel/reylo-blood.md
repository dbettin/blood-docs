# reylo-blood

Checks the SQL queries of a [Blood](https://github.com/anomalyco/blood) program against a **real PostgreSQL** and your own migrations, before the program runs. Inspired by Reylo and [sqlx](https://github.com/launchbadge/sqlx).

You write plain `.sql` files and plain Blood structs. The check applies your migrations to a scratch database, asks Postgres to analyse each query, and compares the answer with the structs:

- **Column types**: `repeats integer` does not fit a `str` field.
- **Nullability**, also after a `LEFT JOIN`, in aggregates and in expressions.
- **Parameter types**: field _n_ of the params struct is `$n`.
- **Row count**: `:one`, `:optional`, `:many` or `:exec` has to be what the query can really give.
- **Id types**: a `DeviceId` passed where the column is an `AlarmId`.

What it cannot prove, it does not accept: a column "can be null", a query is `:many`, and SQL it does not know is refused by name.

It runs as a test or as a command. `blood check` on its own does not read SQL.

## Install

Blood v0.0.22 and PostgreSQL 16.

1. Add `sql`, which `@derive(sql.Row)` needs in your own package:

   ```sh
   blood pkg add sql --caps Clock
   ```

2. The Postgres client under this package needs access of its own. Put this in your `package.blood`, or in `workspace.blood` if you have one:

   ```blood
   grants: [
       Grant { via: ["reylo_blood", "pg"], caps: [.Clock, .Fs, .Net, .Random] }
       Grant { via: ["reylo_blood", "pg", "tls"], caps: [.Fs] }
       Grant { via: ["reylo_blood", "pg", "tls.io"], caps: [.Fs, .Net] }
   ]
   ```

   Without `sql` in your own `deps`, also add `Grant { via: ["reylo_blood", "sql"], caps: [.Clock] }`.

3. Add this package and check:

   ```sh
   blood pkg add github:RockITFuel/reylo-blood@v0.1.0 --name reylo_blood --caps Clock,Fs,Net,Random
   blood check
   ```

## Use

A header above each query names its row count and its structs:

```sql
-- name: UnresolvedForRule :optional
-- params: alarms.RuleParams
-- row: alarms.RepeatsRow
SELECT id, repeats
FROM alarm
WHERE device_id = $1 AND rule = $2 AND state <> 'resolved';
```

```blood
pub struct RuleParams {
    pub device_id: DeviceId,
    pub rule: str,
}

@derive(sql.Row)
pub struct RepeatsRow {
    pub id: AlarmId,
    pub repeats: i32,
}
```

`:optional` is accepted here because of a partial unique index on `(device_id, rule) WHERE state <> 'resolved'`. Without that index the answer is `expected :many`.

A comment in a migration gives a column an id type, and foreign keys pass it on:

```sql
COMMENT ON COLUMN device.id IS '@brand DeviceId';
```

### As a test

```blood
test "every query fits" {
    provide { std.sys.Host } {
        let problems = try {
            let report = reylo_blood.check_folders(reylo_blood.Options {
                url: "postgres://postgres@localhost:5432/postgres", migrations: "migrations", queries: "queries", sources: ["."],
            })?
            std.text.join(["${p.file}:${p.line}: ${p.message}" for p in report.problems], "\n")
        } catch { reylo_blood.Fault { message } => message }
        std.test.assert_eq_str("queries", problems, "")
    }
}
```

### As a command

```sh
git clone https://github.com/RockITFuel/reylo-blood && cd reylo-blood
mkdir -p out && blood build reylo_cli.main -o out/reylo_blood

out/reylo_blood --database-url postgres://$USER@localhost:5432/postgres \
  --migrations examples/alarms-pg/migrations \
  --queries examples/alarms-pg/queries \
  --sources examples/alarms-pg
```

```
4 migrations, 8 queries, 0 problems
```

Exit status: 0 everything fits, 1 a mismatch, 2 the check could not run. `REYLO_BLOOD_DATABASE_URL` keeps a password out of the command line.

## What it catches

`blood check` accepts [`examples/alarms-pg/broken`](examples/alarms-pg/broken). With `--queries examples/alarms-pg/broken/queries` the check gives (paths shortened):

```
broken.blood:9: SwappedId: alarms_broken.SwappedParams.device_id ($1): expected DeviceId, found alarms.AlarmId
broken.blood:15: WrongType: alarms_broken.WrongTypeRow.repeats: expected i32, found str
broken.blood:21: NullableAsRequired: alarms_broken.SnoozeRow.snoozed_until: column `snoozed_until` can be null; expected Option<reylo_blood.Timestamptz>, found reylo_blood.Timestamptz
broken.blood:26: ThroughView: alarms_broken.MessageRow.message: column `message` can be null; expected Option<str>, found str
queries/broken.sql:14: NotOneRow: expected :many, found :one: nothing proves that it gives at most one row
queries/broken.sql:28: RenamedColumn: column "title" does not exist
queries/broken.sql:37: UnionOfTwo: expected :many, found :optional: nothing proves that it gives at most one row
queries/broken.sql:43: Recursive: not supported: WITH RECURSIVE r
4 migrations, 8 queries, 8 problems
```

Views and `UNION` are allowed, but prove less: a view column can always be null, and a `UNION` is always `:many`. `WITH RECURSIVE` and `MERGE` are refused.

## How it works

1. The migrations run in a new database `reylo_blood_<random>`, which is dropped at the end. The database in the URL is only used to connect.
2. Each query is sent as `PREPARE`, for its types, and as the body of a `BEGIN ATOMIC` function. Postgres stores that body as an analysed tree in `pg_proc.prosqlbody`. Your queries are never executed.
3. The tree and the catalog give nullability, row count and id types. The structs are read from your `.blood` files.

## Tests

```sh
blood check && blood lint && blood test --all-reaching --timeout 150
```

The live tests make and drop scratch databases on `postgres://$USER@localhost:5432/postgres`, or on `REYLO_BLOOD_TEST_URL`. They need a superuser, because one of them installs `file_fdw`. Leave them out with `--skip-tag live`.

The proofs are held against rows from a real server: no null where none is allowed, and no row too many.

- 237 hand-written queries, many of them cases where the obvious answer is wrong
- 72 statements for the id types
- 3,000 generated queries, from a fixed seed

`blood lint` exits with 0 and prints advice about `tls`, a dependency of `pg`.

## Limits

- **Nothing ties the SQL that runs to the SQL that was checked.** Your program loads the `.sql` text, passes the parameters in order and picks `query_one`, `query_opt` or `query_as` itself.
- **PostgreSQL 16 only.** The stored tree is internal to Postgres and changes between major versions, so another version is refused.
- **Only a server on this machine**, over TCP or a unix socket. The connection is not encrypted.
- **Migrations are trusted code.** Statements that reach outside the scratch database are refused by name, but this is not a sandbox. Use a role with `CREATEDB` that is not a superuser.
- **A correct query can be refused** when the proof is missing.

[docs/limits.md](docs/limits.md) has the full list.

Two open issues in Blood's own Postgres packages matter when you run the queries:

- [anomalyco/blood#2528](https://github.com/anomalyco/blood/issues/2528): `last_server_error` of a `sql.pg` pool can return the error of another request.
- [anomalyco/blood#3804](https://github.com/anomalyco/blood/issues/3804): `pg` has no read timeout after connecting, so a query on a server that stops answering never returns. This check uses `pg` too.

## Licence

MIT

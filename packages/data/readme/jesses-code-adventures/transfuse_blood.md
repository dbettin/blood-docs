# Transfuse

PostgreSQL migrations in Blood. An initial reimplementation of
[Tern](https://github.com/jackc/tern)'s migration workflow, using Blood's native
`pg` driver. The executable does not invoke Go, Tern, psql, or a shell.
`../test-blood` is the first consumer; Trails remains on Tern.

## Build and use

Requires Blood 0.0.19 and its native build prerequisites. This directory has a
standalone Blood workspace and a lockfile.

```sh
make build
export DATABASE_URL='postgres://postgres:postgres@127.0.0.1:5439/test_blood?sslmode=disable'
.build/transfuse new create_widgets -m migrations
# Edit migrations/001_create_widgets.sql before running it.
.build/transfuse migrate -m migrations
.build/transfuse status -m migrations
.build/transfuse migrate -m migrations -d -1
.build/transfuse migrate -m migrations -d -+1
.build/transfuse print-migrations -m migrations
.build/transfuse embed generated/migrations.blood -m migrations --namespace app_migrations
```

`migrate` defaults to `last`. Destinations also accept an absolute version
including `0`, `+N` steps forward, `-N` steps back, and `-+N` to redo the previous
N steps. `override-version N` explicitly changes the recorded version without
executing SQL; use it only after independently checking an existing schema.
`new NAME` creates the next file exclusively and refuses invalid sequences.
`print-migrations` renders both directions without connecting to Postgres.
`embed OUTPUT.blood` writes a Blood module with `migrations()` and `VERSION_TABLE`;
`--namespace` defaults to `transfuse_embedded`. Create the output directory first.
The generated module preserves the rendered SQL as raw strings, including SQL
dollar bodies. Templates and config are resolved when embedding, so rebuild after
changing their inputs.

## Files and configuration

Files are named `001_description.sql`, `002_description.sql`, etc. Numeric
sequences start at 1 and must be contiguous; duplicates and gaps are errors.
Nonmigration files and directories are ignored. All files are read and rendered
before connecting. A missing rollback is irreversible.

```sql
CREATE TABLE widgets (id bigint PRIMARY KEY);

---- create above / drop below ----

DROP TABLE widgets;
```

`-c FILE` reads a Tern-style INI file. Without it, an optional `./tern.conf` is
used. `-m DIR` selects migrations independently of the config path. Supported
`[database]` keys are `host`, `port`, `database`, `user`, `password`, `sslmode`,
`conn_string` (a PostgreSQL URL), and `version_table`. SSL modes follow the Blood
driver: `disable`, `prefer`, `require`, `verify-full`. The default version table
is `public.schema_version`; simple `table` and `schema.table` names are accepted
and quoted. Prefer a qualified, application-specific table when sharing a database.

```ini
[database]
host = {{env "DB_HOST"}}
port = {{env "DB_PORT"}}
database = {{env "DB_NAME"}}
user = {{env "DB_USER"}}
password = {{env "DB_PASSWORD"}}
version_table = public.schema_version

[data]
prefix = demo
```

Connection precedence is config fields, then config `conn_string`, then
`DATABASE_URL`, then `--conn-string`. Explicit `--host`, `--port`, `--database`,
`--user`, `--password`, and `--sslmode` override the chosen connection. Config
must still parse even when a URL overrides its connection fields.
`--version-table` overrides the configured table.

Migration templates support `{{ .key }}` from `[data]`, `{{env "KEY"}}`,
`{{ install_snapshot "NAME" }}` (renders `snapshots/NAME/install.sql`), and
`{{ template "relative/file.sql" . }}`. Snapshot includes resolve within that
snapshot. Unknown actions, missing data, traversal paths and excessive recursion
fail before connecting. All 24 current Trails migrations and their snapshots
render successfully without modifying their sources.

## Database behavior

- A dedicated connection holds Tern's advisory lock `9628173550095224` across
  version-table initialization and the entire run. Tern and Transfuse serialize
  against the same database, including concurrent first runs.
- The version table contains one `version int4` row. Existing Tern histories are
  read directly. Missing/multiple/null rows and out-of-range versions fail closed.
- Each migration and its version update commit together. SQL errors roll back
  that step; earlier successful steps remain committed. All rollback steps are
  checked for irreversibility before starting the rollback.
- `---- tern: disable-tx ----` in a direction opts that direction out of its
  transaction. A PostgreSQL-aware splitter handles strings, quoted identifiers,
  dollar bodies and nested comments, allowing `CREATE INDEX CONCURRENTLY`.
  On failure, earlier statements in that step can remain applied while the
  recorded version stays unchanged; repair the partial change before retrying.
- `RESET ALL` runs after migration SQL, before the version update. Migration
  scripts should not issue transaction-control statements, change the version
  table, or release advisory locks.
- No automatic adoption of golang-migrate histories or checksum-based drift
  detection. Applied files must be treated as immutable. The demo's initial
  `CREATE TABLE IF NOT EXISTS` is a deliberate, application-specific baseline.

## Compatibility limits

This first version implements the migration commands above, not Tern's entire
CLI or Go template language. It does not implement Sprig, template control flow,
named template definitions, `code`, `gengen`, `renumber`, SSH tunnels, Unix socket
connections, libpq keyword connection strings, multiple config files or custom
root certificate options. Unsupported commands, config keys and template actions
are errors. Use ordinary PostgreSQL SQL files and the listed template forms.

## Tests

```sh
make test          # Blood check + unit tests
make integration   # temporary, authenticated local PostgreSQL
```

Integration tests require PostgreSQL tools (`initdb`, `pg_ctl`, `psql`) and
Python 3.10+. They cover up/down/redo, snapshots, nontransactional concurrent
indexes, rollback, concurrent migrators and initialization, INI/env config,
invalid versions and explicit overrides. If Tern is installed, they also have
Tern resume a Transfuse history and Transfuse resume Tern's. All test data and
processes are isolated and cleaned up.

The reusable `transfuse.load`, `transfuse.run`, and parsing helpers are in the
same package; `run` accepts a borrowed native `pg.Conn` and returns the resulting
version. The caller owns and closes the connection.

`transfuse.migrate_url(url, migrations, version_table)` opens and closes a dedicated
native connection and migrates to the latest embedded version. `test-blood` calls
this before starting its queue, workers or HTTP when `AUTO_MIGRATE=true`; no CLI
process, migration files or working-directory convention is needed at runtime.
Its optional fourth `quiet` argument defaults to `false`. Applications pass `true`
to suppress per-step progress while keeping migration failures and their names.

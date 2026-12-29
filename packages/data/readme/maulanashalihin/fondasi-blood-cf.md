# fondasi-blood-cf

[![CI](https://github.com/maulanashalihin/fondasi-blood-cf/actions/workflows/ci.yml/badge.svg)](https://github.com/maulanashalihin/fondasi-blood-cf/actions)
[![Coverage](https://codecov.io/gh/maulanashalihin/fondasi-blood-cf/graph/badge.svg)](https://codecov.io/gh/maulanashalihin/fondasi-blood-cf)
[![Blood](https://img.shields.io/badge/blood-0.0.25%2B-red)](https://blood-lang.org)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)

Fullstack app (auth + todos/notes + JSON API) written in
[Blood](https://blood-lang.org), compiled to WebAssembly and
deployed on **Cloudflare Workers + Durable Objects**.

**Live demo:** [fondasi-blood.bisnis-maulanashalihin.workers.dev](https://fondasi-blood.bisnis-maulanashalihin.workers.dev) —
open it, register any email/password, and try the todos app.
(Public demo instance; its data persists in the Durable Object.)

## Install

Run the installer first — it installs the mandatory Blood toolchain (and the fondasi CLI):

```sh
curl -fsSL https://fondasi.dev/install.sh | sh -s -- --blood
```

Then get the app, either way — scaffold it:

```sh
fondasi new blood-cf my-app
cd my-app
```

Or clone this repo:

```sh
git clone https://github.com/maulanashalihin/fondasi-blood-cf.git
cd fondasi-blood-cf
```

Continue with Develop below: build the wasm entry, run the local harness, then deploy.

## Prerequisites

- Blood v0.0.25+ (via the installer above)
- Clang + `wasm-ld` for the wasm link (macOS: Xcode CLT + `brew install lld`; Linux: clang + lld)
- Bun (local test harness) and wrangler logged in (`wrangler login`, or the `cf` CLI) for deploy.

## How it runs on Cloudflare

```
Browser
  -> Worker (tools/fondasi-cf/cf/src/index.js)
     -> Durable Object "app" (class FondasiDb)
        1. marshals env + request (method/path/headers/body)
           into wasm buffers, calls fondasi_handle(...) once
        2. SQL crosses back through the cf_do_sql import and runs
           synchronously on ctx.storage.sql (the DO's own SQLite)
        3. parses status/headers/body out of the response buffer
     <- Response
```

- The wasm module runs the whole app per request: routing,
  handlers, templates, validation. SQL executes in the Durable
  Object's SQLite storage via the `cf_do_sql` host import —
  no database image is copied in or out of the wasm.
- Writes execute synchronously in their own transaction
  (`WriteTransport.Direct`): Blood wasm tasks do not schedule a
  forked writer from a plain export in toolchain v0.0.25
  (see `RESEARCH-CF.md`).
- Host imports (bridged from JS): `cf_now_ns` (clock),
  `cf_random_fill` (entropy), `cf_do_sql` (SQL). No JSPI needed —
  `ctx.storage.sql.exec` is synchronous.
- `/health` is answered by the JS host directly (`ok\n`, no DB work).

## Database

The database is the Durable Object's own **SQLite storage**
(`ctx.storage.sql`, synchronous per-query API). Application code
never touches SQL directly: every query goes through the `Shim`
service (`src/db/shim.blood`), implemented on Cloudflare by
`DosqlShim` (in `tools/fondasi-cf/src/main.blood`) with one
prepared statement per
operation and owner-scoping (`AND user_id = ?`) in the SQL itself.
(The Blood test suite uses the file-backed `Shim.Bsql`
implementation in `src/db/bsqlite_shim.blood` instead.)

Per request: Blood builds config, applies pending migrations
(`init_db_do` — each migration's up-SQL and its
`schema_migrations` row land in one atomic multi-statement exec;
embedded consts in `src/db/migrations.blood`, checksum-tracked),
then dispatches. Reads run directly; writes execute via
`WriteTransport.Direct`, one transaction per job, replying only
after the statement commits (DO SQL execs are implicit
transactions; explicit `BEGIN` is not supported there, and the
Shim's begin/commit ops are documented no-ops on this backend).

Consequences:

- **Durable**: data lives in DO SQLite storage — it survives
  isolate eviction and redeploys (verified live through the
  fase-2 migration: existing logins and todos intact).
- **Consistent**: one DO serializes all requests, so there is
  exactly one writer at a time — matching the single-writer design.
- **Cost**: per-query work is proportional to rows touched, not
  DB size (the previous whole-image design, since replaced, is
  documented in `RESEARCH-CF.md`). DO SQL bills rows read/written
  on paid plans; limits that matter here: 100 bound params per
  query, 8 MB per row/blob, JS-number precision (schema values
  are ids and epoch-ms, safely below 2^53).
- **Backup**: DO SQLite supports point-in-time recovery
  (bookmarks, 30 days) and one-command export to a `.sqlite`
  file: `cf durable-objects export --worker <name> --class FondasiDb --name app`.
- **Local/tests**: the Bun harness (`cf/local-test.mjs`) implements
  the same `cf_do_sql` import over a `bun:sqlite` file, so a
  restart is a fresh wasm instance over the same file; the Blood
  test suite uses file mode (`Shim.Bsql(false)`) on MemFs/real
  temp files.

## Backup & download database

The live database is the Durable Object's SQLite storage. Download
a portable `.sqlite` copy any time (this does not wake the object
or interrupt traffic):

```sh
cf durable-objects export --worker fondasi-blood --class FondasiDb --name app \
  --output ~/backups/fondasi-blood-$(date +%Y%m%d-%H%M).sqlite

sqlite3 <downloaded-file> "PRAGMA integrity_check;"   # must print: ok
sqlite3 <downloaded-file> "SELECT 'users', COUNT(*) FROM users UNION ALL SELECT 'todos', COUNT(*) FROM todos;"
```

Notes:

- Default export is the latest cold-storage state and can lag
  recent writes slightly; pass `--timestamp <time>` or
  `--bookmark <bookmark>` for an earlier point-in-time state
  (the command prints the exported bookmark).
- The file contains password hashes and session token hashes —
  treat it like a credential: keep it **outside the repo**,
  `chmod 600`, never commit it.
- Agent-driven alternative: reference
  [`prompts/download-db.md`](prompts/download-db.md) from your AI
  agent — it runs the same export plus verification checks.
- Restore is a separate, deliberate procedure (temporary import
  route + re-deploy); in-place point-in-time recovery via
  bookmarks (30 days) is the simpler in-Cloudflare alternative.

## Features

- Auth: register / login / logout, argon2id passwords, remember-me
  sessions (only SHA-256 of the token stored), CSRF double-submit
  (enforced in prod), auth rate limiting, security headers,
  dummy-hash timing equalization for unknown emails.
- Todos: per-user, server-rendered pages that work without JS,
  HTMX/Alpine enhancements, paginated, owner-scoped in SQL.
- Profile + password change, admin user overview, named API-key
  management (raw key shown once).
- Machine API: Bearer JSON API (`/api/v1/todos|notes`), RFC 8628
  device flow (`/device` + `/api/v1/device/start|token`).
- Embedded fingerprinted CSS/JS/favicon; `/health` (static) and
  `/healthz` (DB ping) endpoints.

## Develop

Build the wasm first. A fresh clone/scaffold has no `app.wasm`
(it is a gitignored build artifact), and `wrangler dev` fails with
ENOENT until it exists. Rebuild after every Blood change — never
test or deploy a stale wasm.

```sh
./tools/fondasi-cf/cf/build.sh
```

Prints the wasm size and its gzip size.

Local end-to-end harness — register -> session -> create todo ->
isolate restart over the same DB file. Must print `LOCALTEST PASS`:

```sh
bun tools/fondasi-cf/cf/local-test.mjs
```

The harness database is `/tmp/fondasi-cf-local-test.db`; delete
that file to reset it to empty.

Run the real Worker locally in workerd (`http://localhost:8787`):

```sh
cd tools/fondasi-cf/cf && wrangler dev
```

Local Durable Object state lives in `tools/fondasi-cf/cf/.wrangler/`
(gitignored); delete that directory to reset local data.

Blood check + test suite (75 tests), from the repo root
(`dev.sh` fetches dependencies on a fresh clone):

```sh
./scripts/dev.sh check
./scripts/dev.sh test
```

The loop: edit -> `check`/`test` -> rebuild the wasm (`build.sh`)
-> harness -> `wrangler dev`.

If you edit `web/assets/input.css`, regenerate the committed CSS
const with `./scripts/dev.sh css` (needs Bun). Favicon changes use
`./scripts/dev.sh favicon`. Never hand-edit the generated files.

## Deploy

```sh
./tools/fondasi-cf/cf/build.sh
cd tools/fondasi-cf/cf
CLOUDFLARE_ACCOUNT_ID=<your-account-id> wrangler deploy
```

With multiple Cloudflare accounts, select one via the env var —
never commit an account id or any secret. Live URL:
`https://fondasi-blood.<your-subdomain>.workers.dev`. The Durable
Object class is SQLite-backed (migration v1 in `cf/wrangler.toml`);
redeploys keep DO storage.

Verify after deploying: `GET /health` returns `ok`, then register
through the browser (or curl with the CSRF cookie + hidden
`csrf_token` field), create a todo, reload — it must persist.

Config comes from wrangler `[vars]` / secrets, passed per request:

| Var | Meaning |
|---|---|
| `BASE_URL` | public origin; defaults to the request origin |
| `APP_ENV` | `prod` in `wrangler.toml` (CSRF + Secure cookies on) |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | leave empty in v1 (see limits) |

### Deploy via prompts (agent-driven)

Two ready-made prompts in [`prompts/`](prompts/) drive the same
steps with an AI agent (e.g. OpenCode, Claude Code) — reference the
file in your agent chat and answer its questions:

- **First deploy:** `@prompts/deploy-cloudflare.md` — fill the
  placeholders once (`WORKER` name from `wrangler.toml`,
  `CLOUDFLARE_ACCOUNT_ID` via env only — never committed,
  optional `BASE_URL`). The agent verifies locally (check, tests,
  coverage, `cf/build.sh`, local harness), deploys with wrangler,
  then verifies the live URL end-to-end, stopping at the first
  red check.
- **Routine update:** `@prompts/update-cloudflare.md` — no
  placeholders. Same local verification, deploy, live check that
  existing accounts/data still work, and `wrangler rollback`
  instructions if anything is red.

The manual steps above are exactly what these prompts automate.

## Repository layout

Blood workspace (`workspace.blood`) with two members:

- **`.` — `fondasi_blood`**: the app. `src/handler/` routes and
  dispatch, `src/db/` data layer (Shim service, file-mode
  implementation for tests, migrations, write transport), `src/auth/`,
  `src/middleware/`, `src/templates/`, `src/assets.blood`.
- **`tools/fondasi-cf` — `fondasi_cf`**: the wasm entry
  (`src/main.blood`: JS bridges + `fondasi_handle` export) and the
  JS host (`cf/src/index.js`, `cf/wrangler.toml`, `cf/build.sh`,
  `cf/local-test.mjs`).

`RESEARCH-CF.md` is the dated engineering log for the port
(decisions and probe evidence).

## Known limits (v1)

- **Google OAuth is off**: the entry provides the stub HTTP client;
  leave `GOOGLE_*` empty. Wiring an OAuth fetch bridge is the follow-up.
- **`/public/*` hand files are not served** by the Blood lane;
  serve them as Workers static assets in front of the Worker if needed.
- **Bodies are text** (urlencoded forms / JSON — all current routes).
- **One DO serializes all traffic** — deliberate (single-writer
  design). Throughput ceiling is one request at a time per DO.
- **Writes commit per job** (no group batching on CF).
- **SSE `/events`** has no live hub/ticker on CF yet.

## License

MIT — see [LICENSE](LICENSE).

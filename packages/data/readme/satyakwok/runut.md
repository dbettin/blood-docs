# runut

[![A folded log opens. A red line runs from the last error back to the first problem, a warning in payments: db pool empty, waited 480ms.](docs/runut.gif)](https://runut.satyakwok.dev)

[![Verified on Blood 0.0.25](https://awesome-blood.pages.dev/badges/satyakwok/runut.svg)](https://awesome-blood.pages.dev/projects/satyakwok/runut)

Finds failed requests in JSON or logfmt logs, groups them by the first problem
seen, and shows one example timeline for each group. You do not give it a
request ID or a healthy log to compare with. The logs can also be `.gz` files.

**[runut.satyakwok.dev](https://runut.satyakwok.dev)**: see how it works, or
try it on your own log. It runs in the page, and your log stays in your browser.

[Example](#example) | [Install](#install) | [Use](#use) |
[What it reads](#what-it-reads) | [How it works](#how-it-works) |
[Limits](#limits)

## Example

Four services log the same requests. `gateway` has the most errors, but it
is not where the trouble starts:

```text
$ runut gateway.log orders.log payments.log stock.log
40 failed requests, first problem seen in payments:
  db pool empty, waited <n>ms
  first 2026-01-05T10:00:05.318Z, last 2026-01-05T10:00:15.185Z
  example 7e40c08aa508fea8, 10 lines:
      10:00:05.002  gateway   info   POST /checkout from user 3628  gateway.log:1995
      10:00:05.005  orders    info   order started for cart 8e6f9d39-80a0-41ff-a63b-976d18ebdd5f  orders.log:1997
      10:00:05.008  stock     info   reserve sku 0ef2fdf5 x2  stock.log:2001
      10:00:05.014  stock     info   reserved in 9ms  stock.log:2004
      10:00:05.018  payments  info   charge 96.96 EUR  payments.log:2009
    > 10:00:05.318  payments  warn   db pool empty, waited 474ms  payments.log:2124
      10:00:05.818  payments  error  charge failed: no db connection  payments.log:2324
      10:00:05.820  orders    error  payment call failed for cart 8e6f9d39-80a0-41ff-a63b-976d18ebdd5f  orders.log:2322
      10:00:05.822  gateway   error  upstream orders returned 500 [status 502]  gateway.log:2323
      10:00:05.823  gateway   error  POST /checkout failed for user 3628 [status 502]  gateway.log:2324

[...]

4 files, 24,082 lines, 0 skipped (not JSON or logfmt), 75 failed requests, 0 failed lines without an ID
```

`>` marks the first problem seen. `[...]` stands for two more groups, of 25 and
10 requests. The logs come from the [generator](#development) in this repo.

## Install

On Linux, download the program. It is one static file, so it runs on any distro.
On arm64, change `x86_64` in the first line to `arm64`. On macOS,
[build from source](#build-from-source).

```sh
name=runut-0.4.0-linux-x86_64
url=https://github.com/satyakwok/runut/releases/download/v0.4.0
curl -fL -O "$url/$name.tar.gz" -O "$url/SHA256SUMS.txt"
sha256sum --ignore-missing -c SHA256SUMS.txt
tar -xzf "$name.tar.gz"
mkdir -p ~/.local/bin
cp "$name/runut" ~/.local/bin/
~/.local/bin/runut --version
```

To type only `runut`, `~/.local/bin` has to be in your `PATH`.

### Build from source

You need [Blood](https://github.com/anomalyco/blood) 0.0.24 and Clang 16 or
newer. On macOS you need version 15 or newer and Apple silicon.

```sh
git clone https://github.com/satyakwok/runut
cd runut
blood build --release runut.main -o ./runut
mkdir -p ~/.local/bin
cp runut ~/.local/bin/
```

## Use

Give it the logs of all services that handle the same requests:

```sh
runut gateway.log orders.log payments.log
runut --json *.log
runut app.log app.log.1.gz
cat app.log | runut
```

From containers:

```sh
docker compose logs --no-color | runut
docker logs api 2>&1 | runut
kubectl logs deploy/api | runut
```

`docker compose logs` has the lines of all services, so runut can follow a
request from one to the next. The service is the name before `|`. `docker logs`
needs `2>&1`, or the lines a program wrote to standard error are missing, and
those are often the errors.

The files Docker keeps on disk (`*-json.log`) work too, and so does the journal,
with or without `-o json`:

```sh
journalctl -u api -o json | runut
```

| Option | What it does |
|---|---|
| `--id NAME` | sets the field that holds the request ID |
| `--all` | shows all groups, not only the 10 biggest |
| `--json` | prints the same data as JSON |
| `--keep-warnings` | uses every warning, also the [common ones](#common-warnings-are-skipped) |
| `--version` | prints the version. Please add it to bug reports |

With no file, or with `-`, it reads standard input. Exit code 0 means it ran,
also when it found failures. 2 means wrong use or a file that cannot be read.

"No failed requests found" means runut understood every file. If it could not
read more than half of the lines in one of them, or no line there has a level
or status it knows, it prints "Cannot tell if requests failed" and why. Empty
lines and empty files do not count. With `--json` the reason is in
`cannot_tell`.

## What it reads

One JSON object or one logfmt entry (`key=value key=value`) per line. Other
lines are skipped and counted. The logs of Fastify (pino), winston, structlog
and Go's slog work.

Some tools put text before each line. runut takes it off when the line is not
JSON or logfmt by itself:

| From | Looks like |
|---|---|
| docker compose | `api-1  \| {...}` |
| Kubernetes log files | `2026-12-27T10:00:02.5Z stdout F {...}` |
| stern | `api-7d9f api {...}`, also with the namespace first |
| `kubectl logs --prefix` | `[pod/api-7d9f/api] {...}` |
| journalctl | `Dec 27 10:00:02 host api[12]: {...}`, also with `-o short-iso` |
| only a time | `2026-12-27T10:00:02.5Z {...}` |

A line without a service gets the name before `|`. A line without a time gets
the one before it, if that has a time zone. Color codes in that text are fine.
Other text before a line is not taken off, so normal text with a brace in it is
still skipped. For stern, the pod name has to end like the ones Kubernetes
makes. Long lines that Kubernetes cut into parts are skipped.

Docker's files on disk and `journalctl -o json` put each line as text inside
another JSON object. runut reads the line inside. If that has no time, it uses
the one around it. Docker cuts lines longer than 16 KB into parts, and those are
skipped.

The same logs as gzip files work too, for example from log rotation. runut
looks at the first bytes, not at the name. When the file name is used as the
service, `.gz` at the end is left out.

| What | Field names, the first one found is used |
|---|---|
| time | `time`, `ts`, `timestamp`, `@timestamp`, `@t`, `Timestamp`: RFC 3339, or Unix seconds or milliseconds |
| level | `level`, `severity`, `lvl`, `log.level`, `SeverityText`, `@l`, in any case |
| message | `msg`, `message`, `event`, `Body`, `@m`, `@mt` |
| service | `service`, `service.name`, or else the file name |
| status | `status`, `statusCode`, `res.statusCode`, `StatusCode`, `DownstreamStatus`, `http.response.status_code`, `httpRequest.status` |
| request ID | the list below |

A line can have more than one ID. The first name in this list is used:

1. `request_id`
2. `requestId`
3. `trace_id`
4. `traceId`
5. `correlation_id`
6. `reqId`
7. `RequestId`
8. `req_id`
9. `x-request-id`, in any case
10. `req.id`
11. `TraceId`
12. `trace.id`
13. `@tr`
14. `logging.googleapis.com/trace`, only the part after the last `/`

All of them but `req.id` and `trace.id` also work inside `mdc`. A span ID or a
user ID is never used. `--id NAME` replaces the list.

A name with a dot is the same as an object: `"log.level":"error"` or
`"log":{"level":"error"}`. That works for `--id` too, like `--id ctx.job`.

These names cover ECS, the OpenTelemetry log fields, the compact JSON of
Serilog, Google Cloud, Traefik access logs, pino-http and logback. OTLP files,
which start with `resourceLogs`, are not read.

Levels can be words, also like `Information`, `err` or `panic`, or the numbers
of pino.

## How it works

1. A line is failed if its level is error or fatal, or its status is 500 or
   more. A request is failed if one of its lines is.
2. All lines of a failed request, from all files, are sorted by time. The
   first problem is the earliest line with level warn, error or fatal, or with
   status 500 or more.
3. Requests with the same service and message are one group. UUIDs, hex
   values and numbers in the message are replaced by `<id>`, `<hex>` and
   `<n>`.

### Common warnings are skipped

A warning can be in every kind of request. So
runut compares it with the requests that did not fail. It is skipped if its
share in failed requests is less than 2 times its share in successful ones, or
if fewer than 3 failed requests have it. A warning that no successful request
has is never skipped. With fewer than 20 successful requests nothing is skipped.
Skipped warnings are always listed:

```text
Skipped warnings, about as common in requests that did not fail:
  gateway: token expires soon
    in 33.3% of failed requests (25 of 75), 24.8% of successful ones (725 of 2,925)
    came before the first problem in 25 failed requests
  Use --keep-warnings to use them.
```

### Short IDs stay in one process

Fastify counts `req-1`, `req-2` and so on in
each process. So a short counter ID only joins lines with the same file and the
same `pid`. Longer IDs join lines in all files.

### Failed lines without a request ID

They are grouped by service and message in a
part of their own. That part shows failures, not first problems.

## A test with real services

Three small services on one machine (Fastify, Python, Go with SQLite), with a
locked database, a stopped service and a frozen one. 1,241 requests failed.
runut found all of them and put 1,215 in the right group. The other 26 were
wrong because the service that was stuck logged nothing while it waited, so
another service logged a problem first.

## Speed

192 MiB of generated logs (1.4 million lines, 12 cores, files already in the
page cache) took 0.60 s and 23 MB of memory with the Linux file.

## Limits

- "First problem seen" is not the cause. The cause may not be in the logs.
- The order between services depends on their clocks. If one clock is off by
  a second, the wrong service can come first.
- A harmless warning that is 2 or more times as common in failed requests can
  be picked as the first problem. A real warning that is also common in
  successful requests can be skipped.
- Short IDs that are shared between services, like `17`, are not joined. Use
  long, unique IDs. In Fastify that is the `genReqId` option.
- Without a `pid` in the log, a restart inside one file can mix two requests
  with the same short ID. runut prints a `WARNING` when that is possible.
- A failure that logs no error level and no status of 500 or more is not seen.
- A time without a time zone cannot be read. Such lines are shown last and
  marked `no time`.
- It keeps at most 500,000 failed requests, 1,500,000 of their lines and 20,000
  groups, and skips lines longer than 16 MiB. It compares warnings in at most
  500,000 requests, then in a sample. The output says when a limit is reached.

Log files are never changed. Standard input is copied to a private temp file,
and gzip files are unpacked into it, because runut reads everything twice. The
file is gone when runut ends. It needs as much room as the unpacked logs.

## Development

```sh
blood check
blood test
blood lint
```

To make the logs of the example:

```sh
mkdir logs
blood run loggen.main -- logs 7 3000 40 25 10
```

The website is in `site/` and `web/`. `site/build.sh OUT` tests it and builds it
into the folder `OUT`. It also needs Node and `wasm-ld`, which is part of LLD.

## License

MIT

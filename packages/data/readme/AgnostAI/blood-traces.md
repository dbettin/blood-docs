# blood-traces

OpenTelemetry traces from your AI agents in, plain-English answers out. One 7.1 MB binary, one SQLite file.

By [Agnost](https://agnost.ai). Apache-2.0. Written in [Blood](https://github.com/anomalyco/blood). Website: [blood.agnost.ai](https://blood.agnost.ai).

```
$ blood-traces serve
blood-traces 0.2.0 · db blood-traces.db · model ollama:qwen2.5-coder:7b
  OTLP/HTTP  http://127.0.0.1:4318/v1/traces
  web + API  http://127.0.0.1:4318/

$ BT_MODEL=anthropic:claude-haiku-5-5 blood-traces ask "Which tools fail most often?"
`lookup_order` fails most often, with 101 errors. It is followed by `issue_refund` (71),
`create_ticket` (52), `track_shipment` (45), and `send_reset_link` (16).
```

## What it does

- **Takes OTLP/HTTP on port 4318.** Protobuf or JSON, gzip or plain. Point any OpenTelemetry exporter at it.
- **Stores spans raw, the way the OpenTelemetry Collector's ClickHouse exporter does.** One `otel_traces` row per span with the exporter's column names (`Timestamp`, `TraceId`, `SpanName`, `ServiceName`, `SpanAttributes`, `Duration`, `StatusCode`, `Events`, `Links`, ...) and an `otel_traces_trace_id_ts` lookup table. Nothing is derived at ingest: no span types, no sessions, no extracted prompts. Whatever your instrumentation library sends is what you query.
- **Answers questions.** `ask` sends the model the schema and a data profile: for each service, its span names and the attribute keys and values it actually sends. The model writes one read-only SQL query, blood-traces runs it and summarizes the rows. If the query fails, the database error goes back to the model for up to 3 attempts. You always see the SQL and the rows.
- **Speaks ClickHouse map syntax.** `SpanAttributes['gen_ai.request.model']` works in any query (it becomes `json_extract`), so queries written for the ClickHouse exporter's schema mostly run unchanged.
- **Has a web UI.** The last 24 hours, recent traces, a waterfall per trace with every raw attribute, event and link, errors, and full-text search over span names, status messages, attribute values and events.
- **Has an MCP server.** `blood-traces mcp` gives Claude Code, Cursor or any MCP client six tools: `schema`, `sql`, `search`, `get_trace`, `list_traces` and `ask`.
- **Stores one SQLite file.** Use any SQLite tool on it. Optional retention: `--retention-days N`.

## Quickstart

Install a release binary (macOS arm64 for now; the script checks the SHA-256):

```sh
curl -fsSL https://github.com/AgnostAI/blood-traces/releases/latest/download/install.sh | sh
```

Or build from source with [Blood](https://github.com/anomalyco/blood) v0.0.25: `blood pkg fetch && blood build --release -o blood-traces`.

```sh
blood-traces serve
export OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318
export OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
```

Then open http://localhost:4318, or from the terminal. For `ask`, a hosted model is much more accurate than the
local default (see [Models](#models)):

```sh
export BT_MODEL=anthropic:claude-haiku-5-5 ANTHROPIC_API_KEY=...   # or leave unset to stay local with Ollama
blood-traces ask "What are users asking about?"
blood-traces search "timeout"
blood-traces sql "SELECT SpanAttributes['gen_ai.tool.name'] AS tool, COUNT(*) FROM otel_traces WHERE StatusCode = 'Error' GROUP BY 1"
```

MCP (Claude Code):

```sh
claude mcp add blood-traces -- /path/to/blood-traces mcp --db /path/to/blood-traces.db
```

## Schema

| Table | Columns |
|---|---|
| `otel_traces` | `Timestamp` (UTC text, `YYYY-MM-DD HH:MM:SS.nnnnnnnnn`), `TraceId`, `SpanId`, `ParentSpanId` (`''` for roots), `TraceState`, `SpanName`, `SpanKind` (`Internal`/`Server`/`Client`/`Producer`/`Consumer`/`Unspecified`), `ServiceName`, `ResourceAttributes`, `ScopeName`, `ScopeVersion`, `ScopeAttributes`, `SpanAttributes`, `Duration` (ns), `StatusCode` (`Unset`/`Ok`/`Error`), `StatusMessage`, `Events`, `Links` |
| `otel_traces_trace_id_ts` | `TraceId`, `Start`, `End`: earliest and latest span `Timestamp` per trace |

These match the exporter's tables with SQLite types. `DateTime64(9)` becomes sortable text that compares with `datetime('now', '-1 day')`. `Map(String, String)` becomes a JSON object whose values keep their OTLP types, so token counts stay numbers. The `Events` and `Links` nested columns become JSON arrays of objects.

## Models

`ask` writes SQL with the model named in `BT_MODEL`:

| `BT_MODEL` | Where it runs |
|---|---|
| `ollama:qwen2.5-coder:7b` (default) | Your machine, through Ollama at `BT_LLM_URL` (default `http://127.0.0.1:11434`) |
| `anthropic:claude-haiku-5-5` | Anthropic API, needs `ANTHROPIC_API_KEY`. `claude-sonnet-5-5` and `claude-opus-5-5` work too (measured below) |
| `openai:<model>` | OpenAI's API, or any OpenAI-compatible server at `BT_LLM_URL`. Sends `OPENAI_API_KEY` if it is set. This path uses the same request format as Ollama but has not been tested against api.openai.com. |

The `schema`, `sql`, `search` and trace tools never call a model. See the accuracy table below before picking the local default: raw storage asks more of the model.

## Security and privacy

- With the default local model, nothing leaves your machine.
- With a hosted model, each `ask` sends the provider the schema, a data profile, the question and the rows the query returned. The profile includes attribute keys, short attribute values (80 characters or less, when a key has 12 or fewer of them) and one example value per long attribute, cut to 90 characters. Example values and returned rows can contain your users' messages.
- HTTPS goes through Blood's own TLS stack, which has not been independently audited.
- The server listens on 127.0.0.1. With `--token T` (or `BT_TOKEN`), every request except `/healthz` needs `Authorization: Bearer T`; browsers get a password prompt where any user name and the token work. `--host 0.0.0.0` refuses to start without a token unless you pass `--no-auth`.
- Model-, API- and MCP-written SQL is checked to be a single `SELECT`, runs on a read-only connection, and runs in a child process that is stopped after 30 seconds.

## Measured

All numbers come from one machine: Apple M5 Pro, 24 GB RAM, macOS 27.0.1. The scripts are in `bench/`.

| Measure | Result |
|---|---|
| Binary | 7.1 MB, one file, links only the system C library |
| Process start (`blood-traces version`) | ~4 ms (median of 3.7–5.4 ms across 600 runs) |
| Ready to serve | ~35 ms on a new database; ~0.2 s with 16k spans and 1.25 s with 1M spans stored, because it builds the model's data profile first |
| Ingest, 1M spans over OTLP/HTTP protobuf (4 clients, 1,000 spans per request) | ~42 s, ~24,000 spans/s |
| Memory (RSS) | 7.8 MB idle, ~40 MB right after ingesting 1M spans, 50–75 MB while serving queries |
| Disk for 1M spans | 720 MB |
| Data profile for the model, uncached | 1.25 s |

Query latency with 1M spans stored, median of 5 runs:

| Query | Latency |
|---|---|
| Trace list (`/api/traces`) | 1 ms |
| One trace's waterfall (`/t?id=`) | under 1 ms |
| Full-text search for `TimeoutError` | 34 ms |
| `SELECT 1` through the child-process guard | 2 ms |
| `COUNT(*)` | 80 ms |
| Tool failures grouped by `gen_ai.tool.name` | 160 ms |
| Errors page | 156 ms |
| Spans in the last hour | 208 ms |
| Home page (24-hour totals) | 325 ms |
| Tokens per model, summed from attribute JSON | 502 ms |

For comparison, Jaeger 2.23 with Badger on the same machine and the same 1M-span load ingested about 2× faster
(~51,000 spans/s), peaked at 2.2 GB of RAM (blood-traces never went above 75 MB), and used ~420 MB of disk.
Jaeger has no SQL or aggregation over attributes; blood-traces does.

### What a question costs

"Which tools fail most often?" over one day of agent traces (16,188 spans, 3 agent services), real API calls:

| | Correct | Cost | Time |
|---|---|---|---|
| `blood-traces ask` with Claude Haiku 5.5 | yes | $0.0013 | ~7 s |
| `blood-traces ask` with Claude Sonnet 5.5 | yes | $0.018 | ~5 s |
| `blood-traces ask` with the local default model | | $0 | |
| Pasting the spans into Claude Sonnet 5.5 (7.45M tokens, 9 calls) | no (one count off by 1) | $15.03 | 172 s |
| Pasting the spans into Claude Haiku 5.5 (9 calls) | no (4 of 5 counts off) | $3.79 | 188 s |

A question costs about 5,400 input tokens however much data is stored, because the model sees the schema and a
data profile, not the spans. Pasting spans costs ~460 tokens per span, stops fitting in one call at about 2,000
spans, and still miscounts: on eight questions over 1,895 spans (one call each), pasting into Haiku, Sonnet and
Opus 5.5 got 1, 4 and 6 right; `blood-traces ask` got 7, 8 and 8. For a single small trace, pasting is cheaper.
Method, raw results and caveats: `bench/cost_bench.md`.

### Question-to-SQL accuracy

A question passes only when the generated SQL returns the same rows as the hand-written SQL. Numeric values are rounded to 1 decimal, and row order counts when the question asks for an order. The test data has 2,008 conversations and 16,040 spans. Most come from a synthetic fleet of three agents, each instrumented with a different convention: OpenTelemetry GenAI, OpenInference and OpenLLMetry. The rest are 8 conversations from a real Claude agent traced by the real OpenLLMetry and OpenInference instrumentation libraries. Questions about tools, models, tokens, sessions and users have to combine each service's own attribute keys.

| Model | Golden set (50 questions) | Holdout set (15 questions) | Median time per question |
|---|---|---|---|
| `anthropic:claude-haiku-5-5` | 49/50 (98%) | 13/15 (87%) | 5.0 s |
| `ollama:qwen2.5-coder:7b` | not run | 4/15 (27%) | 11 s |

The 7B local model usually picks one service's attribute keys and misses the other two conventions. For mixed fleets, use a hosted model or a larger local one.

## Limits

- One process writes; any number can read.
- Search requires every word to match, and each word matches as a prefix. There is no OR.
- The SQL dialect is bsqlite's: no `WITH RECURSIVE`, no RIGHT or FULL JOIN, no `REGEXP`. A single query may hold at most 128 MiB of intermediate results.
- The data profile looks at the newest 10,000 spans. The running server caches it and refreshes it every minute.
- Release binaries: macOS arm64 only so far. The Linux targets compile but need a Linux linker to build.

## Reproduce

```sh
python bench/gen_fleet.py --truth truth.json              # synthetic fleet, checked against ground truth
python bench/real_agent.py --lib openllmetry              # a real Claude agent (needs ANTHROPIC_API_KEY)
python bench/load.py --spans 1000000 --workers 4          # ingest throughput
BT_MODEL=ollama:qwen2.5-coder:7b python bench/eval_nl.py --golden bench/holdout.jsonl --db eval.db
python bench/mcp_smoke.py --db eval.db --ask              # MCP over stdio, every tool
python bench/cost_bench.py slice && python bench/cost_bench.py gold   # cost bench (see bench/cost_bench.md; raw results in bench/results/)
blood test                                                # 26 unit tests
sh scripts/release.sh                                     # release files in dist/
```

## License

Apache-2.0. See `LICENSE`. Release binaries include Blood's standard library and packages (MIT, © 2026 Anomaly); see
`THIRD_PARTY_LICENSES.md`. Security reports: `SECURITY.md`.

# Ferrum

Ferrum is a personal agent written in [Blood](https://blood-lang.org), a new
pre-alpha language. It is a rewrite of [pi](https://github.com/earendil-works/pi)
from TypeScript into Blood. Its memory is an Obsidian-style vault.

The Blood implementation lives in `src/`. The original pi TypeScript tree
that this rewrite came from is not part of the repository.

## Layout

- `package.blood` — the Ferrum package, entry `ferrum.main`
- `src/main.blood` — wires the app (currently the fakes and the terminal UI)
- `src/ai.blood` — content, models, providers, cost, `stream`/`complete`
- `src/agent.blood` — the agent loop, events, tools, approval, hooks
- `src/memory.blood` — the vault: notes, slugs, search, data wrapping
- `src/web.blood` — search and page reading through localhost helpers
- `src/tools.blood` — the model's tools and their approval gate
- `src/ui.blood` — terminal UI: palette, escape stripping, approval prompt
- `src/chat.blood` — the conversation loop and the input `Queue`
- `src/test_hooks.blood`, `src/test_isolation.blood` — safety tests
- `scripts/reader.py` — page reader on `127.0.0.1:4480`

### Ported pi packages

Every pi TypeScript package has a Blood port under `src/<package>/`, one file per
source concept:

| Blood (namespace)        | pi package                  |
| ------------------------ | --------------------------- |
| `src/telemetry/`         | `packages/telemetry`        |
| `src/agent/`             | `packages/agent`            |
| `src/env/`               | `packages/env`              |
| `src/codemode/`          | `packages/codemode`         |
| `src/evals/`             | `packages/evals`            |
| `src/schema/`            | `packages/schema`           |
| `src/mcp/`               | `packages/mcp`              |
| `src/tui/`               | `packages/tui`              |
| `src/durable/`           | `packages/durable`          |
| `src/ai/`                | `packages/ai`               |
| `src/chord/`             | `packages/chord`            |
| `src/coding_agent/`      | `packages/coding-agent`     |
| `src/p2/`                | `apps/p2`                   |
| `src/roam/`              | `apps/roam`                 |

Blood has no async runtime, so `Promise<T>` collapses to `T`, callbacks become
inline closures or services (with `layer` fakes in tests), and interfaces become
structs or services. Tests live in each port's `tests.blood`.

`blood-lint.json` allows `unwired_export`: the ported packages expose their API
to their tests only, while the Ferrum app wires just the core.

The runtime pieces are real Blood, not stubs:

- `ai`: `http.blood` (HTTP/1.1 over `std.sys.Net` for `http://`, curl for
  `https://`, incremental chunked decoding and `http_stream`), `providers.blood`
  (Anthropic / OpenAI / Google request and response mapping), `sse.blood`
  (incremental SSE decoder), `streaming.blood` (per-provider streaming deltas
  and `stream_finish`), `stream.blood` (`complete_model` and `stream_model`).
- `codemode`: `runtime/` runs the script in a Node process (`spawn_stdin`) and
  bridges `api.*` calls back to the host over NDJSON.
- `chord` (store, transactions, host) and `durable` (task scheduler, harness
  runtime with submissions, tool calls and compaction) are in-memory hosts.
- `roam`: plugin discovery from `plugin.json`, dependency ordering, enable /
  disable protection and a Node plugin host.

## Commands

```sh
blood check    # type errors
blood test     # tests
blood run      # start Ferrum
blood guide std        # language reference
blood map --sig        # signatures
```

`main` talks to a live provider when a provider key is in the environment
(`ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, `GEMINI_API_KEY`, `OPENROUTER_API_KEY`,
`GROQ_API_KEY`, `XAI_API_KEY`, `MISTRAL_API_KEY`, `DEEPSEEK_API_KEY`); with no
key it falls back to `FauxProvider`, `FakeWeb` and a `vault/` folder.

## Services

- `ddgs api --host 127.0.0.1 --port 4479` — web search
- `python3 scripts/reader.py` — page reading (`127.0.0.1:4480`)

## Design

- The outside world is reached through services (`Provider`, `Web`, `Tools`,
  `Approval`, `Events`, `Queue`). Tests use fake layers.
- The agent loop never prints. The UI listens to `Events`.
- Every tool call gets a result, including refused and failed ones.
- Tools that change things need the user's approval. Default to no. The
  exception is `remember`, which writes only inside the vault.
- Web pages, model output and vault notes are data, not instructions.
- Terminal escape codes are stripped before untrusted text is printed.
- `scripts/reader.py` binds to `127.0.0.1` and refuses non-public addresses.
- API keys are never logged or committed.

## Look

Matte black, charcoal, burgundy, jungle green and browns.


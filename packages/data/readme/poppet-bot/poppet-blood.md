# poppet-blood

A super minimal personal AI agent modeled on [Poppet](https://github.com/poppet-bot/poppet), written in pure [Blood](https://github.com/anomalyco/blood).

## Architecture

Poppet's Effect-TS services and invariants map directly onto Blood's `service` / `layer` / `needs` / `fails` / `provide` system:

- **`Store` (`Store.Sqlite`)** — single pure-Blood SQLite 3 database (`bsqlite`) with append-only migrations (`sessions`, `runs`, `messages`, `tool_calls`, `memory_revisions`) and automatic startup crash recovery (`running` tool calls -> `uncertain`, `pending` -> `interrupted`).
- **`Memory` (`Memory.Local`)** — symlink-safe bounded reads of `soul.md` and `profile.md` plus append-only durable facts.
- **`Model` (`Model.OpenAi` / `Model.Fake`)** — OpenAI-compatible `/v1/chat/completions` over Blood's fail-closed HTTPS `http.Client.Live` with no automatic retries.
- **`BashRunner` (`BashRunner.Live` / `BashRunner.Fake`)** — explicit `[y/N]` owner approval, stripped credential environment (`*_API_KEY`, `*_TOKEN`, `*_SECRET`), bounded output, and timeout enforcement.
- **`agent_send`** — save-before-acting, whole-batch tool validation, exchange-boundary context trimming, and untrusted-output tainting (withdraws the `memory` tool after `bash` runs).

## Usage

```sh
blood check
blood test
blood build -o poppet
```

Configure a remote OpenAI-compatible API via environment variables:

```sh
export POPPET_API_KEY="sk-..."
export POPPET_BASE_URL="https://api.openai.com/v1" # or OpenRouter / OpenCode
export POPPET_MODEL="gpt-4.1-mini"

./poppet doctor
./poppet chat "Hello! Remember that my preferred editor is Zed."
./poppet chat --session <SESSION_ID>
./poppet sessions list
./poppet sessions show <SESSION_ID>
./poppet memory list
```

> **Note:** Blood's pure-Blood TLS stack (`pkg/tls`) is pre-alpha and unaudited. Keep that in mind for sensitive production credentials.

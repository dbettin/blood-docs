# bleed

**Find where your AI coding agents bleed tokens. Written in pure [Blood](https://github.com/anomalyco/blood).**

`bleed` is a single native binary (~6 MB) with **zero C/FFI, zero `libsqlite3`, zero Node/Electron, and zero cloud uploads**. It reads your local agent databases and JSONL transcripts directly on disk in milliseconds and shows *why* your sessions burn tokens: context snowballs, cache misses, tool output floods, reasoning overhead, and per-turn spikes.

## Supported Agents (Auto-Detected)

| Agent | Default Local Path | Reader |
|---|---|---|
| **OpenCode** | `$XDG_DATA_HOME/opencode/opencode.db`, `~/.local/share/opencode/opencode.db`, `~/Library/Application Support/opencode/opencode.db` | Pure-Blood [`bsqlite`](https://github.com/anomalyco/blood) (no C SQLite) |
| **Claude Code** | `~/.claude/projects/*/*.jsonl`, `~/.config/claude/projects/*/*.jsonl` | Zero-alloc `std.json.Cursor` |
| **OpenAI Codex CLI** | `~/.codex/sessions/YYYY/MM/DD/rollout-*.jsonl` | Zero-alloc `std.json.Cursor` |
| **Antigravity** | `~/.gemini/antigravity-cli/brain/*/.system_generated/logs/transcript.jsonl` | Zero-alloc `std.json.Cursor` |
| **Any JSONL** | Drag & drop in Bleed Studio UI | 100% client-side in browser |

## Quick Start

Requires the [Blood](https://github.com/anomalyco/blood) toolchain (`v0.0.22+`) and Clang 16+:

```sh
git clone https://github.com/adri-cry/bleed.git
cd bleed

blood build bleed.main -o ./bleed

# Try immediately with built-in multi-agent demo data (no local logs required)
./bleed scan --demo
./bleed serve --demo --port 7337

# Scan your real local agents
./bleed scan
./bleed leaks
./bleed inspect <session-id-prefix>
./bleed fix                 # copy-pasteable rules for AGENTS.md / CLAUDE.md
./bleed serve --port 7337   # open http://127.0.0.1:7337
```

## Example CLI Output

```text
● bleed AI Agent Token & Trace Profiler (pure Blood + bsqlite)
  scanned 71.7 MB across 100 sessions (48 opencode, 52 antigravity) in 55 ms

SUMMARY
  Total Tokens : 847.4M  (in: 33.4M  cache: 808.4M  out: 3.8M  think: 1.6M)
  Cache Hit    : 96%  (est. API eq: $186.53 | saved by cache: $813.31)
  Tool Bloat   : 36.7 MB across 6862 calls (~9.6M context tokens)
  Bleed Alerts : 79 findings
```

## What `bleed` Detects

- **`CONTEXT_SNOWBALL` / `CONTEXT_HEAVY`**: Long threads repeatedly re-sending massive prompts.
- **`CACHE_COLD` / `CACHE_CHURN`**: Low prompt-cache hit rates from model hopping or cache TTL expiry.
- **`TOOL_FLOOD`**: Shell/read tools injecting megabytes of unfiltered stdout or whole files into context.
- **`REASONING_HEAVY`**: Hidden thinking tokens dominating visible output.
- **`SPIKE_TURN`**: Single-turn uncached token jumps that permanently inflate every subsequent turn.
- **`bleed fix`**: Generates concrete, data-backed Markdown rules ready to paste into `AGENTS.md` or `CLAUDE.md`.

## Architecture & Testing

- **Zero C/FFI:** Uses Blood's pure-Blood `bsqlite`, `http`, and `std.json.Cursor` packages.
- **Typed Effects & Property Tests:** Tested with `std.Tape` property shrinking, `std.sys.MemFs` in-memory multi-agent fixtures, and socketless `http.call` loopback tests:

```sh
blood check
blood test
blood lint model.blood demo.blood ingest.blood cli.blood server.blood main.blood
```

## Security & Privacy

- Reads local files read-only; never contacts any remote API.
- `bleed serve` binds to `127.0.0.1` only and has **no authentication**. Do not expose it on public networks.
- Built with pre-alpha Blood (`v0.0.22`). Cost figures are reference list-price estimates, not billing invoices.

## License

[MIT](LICENSE)

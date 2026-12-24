# Hemogram

**A read-only lens over your OpenCode sessions, Engram memories and Obsidian vault — written in [Blood](https://blood-lang.org).**

Your agents already leave a trail: OpenCode records every session, worktree, todo and dollar; Engram keeps the decisions and discoveries that survived; Obsidian holds the journal, the notes and the open checkboxes. Hemogram joins those three local stores **by project and by worktree** and answers two questions in one command, or through MCP:

- *Where did I leave off, and what do I already know about this?*
- *What is still open, what does it cost, and is the vault in sync?*

It is a single native binary with no runtime and no daemon. It opens every source **read-only**: it never writes to `opencode.db`, `engram.db` or your vault.

```sh
$ hemogram resume --project web_app --limit 2
sources: opencode ok engram ok vault ok

journal 2026-12-23 · Daily Notes/2026-12-23.md · 2 open
  - [ ] Book the dentist #health
  - [ ] Finish the quarterly report

== web_app  /home/dev/workspace/WEB_APP
  worktrees
    task-142-pagination-fix  opencode  4 sessions  last 2h  odin (plan)  Pagination audit  $1.20
    task-157-copy-review  claude  3 memory sessions  last 1d
    main  opencode  74 sessions  last 3d  odin (plan)  Weekly triage  $2.23
  recent sessions
    2026-12-23 13:12  odin (plan)  gpt-5.5  task-142-pagination-fix  Pagination audit  $0.42
  memory (Engram) · 1 review due
    2026-12-23 10:04  decision  Keep cursor pagination for reports  [api/pagination]
  open todos (OpenCode) · 3 total
    - Add a regression test  [high]  (Pagination audit)
  notes (Obsidian)
    apps/meeting-notes/2026-12-23 Weekly meeting.notes.md  (2 open)
  open tasks (Obsidian)
    - [ ] Confirm the staging deploy  — apps/sprint.md
```

## Why three sources

| Source | Default path | What Hemogram reads | What it never touches |
| --- | --- | --- | --- |
| **OpenCode** (`2.x`, schema `session_v2`, tested on 2.6.7) | `~/.local/share/opencode/opencode.db` | `session_v2`, `project`, `todo` | credentials, messages, parts, prompts |
| **Engram** (`3.x`, tested on 3.7.0) | `~/.engram/engram.db` | `observations` (without auto `session_summary` rows), worktree rows of `sessions` | settings, sync state, prompts |
| **Obsidian** | auto-detected under `~/Documents`, or configured | `*.md` notes: open checkboxes, daily notes, paths and titles | hidden folders (`.obsidian`, `.trash`), attachments, `*.transcript.md` |

Each adapter is small and independent. If one store is missing or has an unknown schema, the other two still answer and `hemogram health` tells you exactly which one failed and why.

## Install

Hemogram is built with [Blood](https://github.com/anomalyco/blood) **0.0.20** (early pre-alpha — `package.lock` pins the exact packages). You need Blood on `PATH` and Clang 16+ to link.

```sh
# 1. Blood toolchain (see the Blood README for other platforms)
curl -fsSLO https://github.com/anomalyco/blood/raw/HEAD/tools/install/install.sh && sh install.sh
export PATH="$HOME/.blood/bin:$PATH"

# 2. Build and install
git clone https://github.com/Maty910/hemogram && cd hemogram
blood test
blood build -o ~/.local/bin/hemogram
hemogram health
```

Then optionally create a config template:

```sh
hemogram init    # writes ~/.config/hemogram/config.toml (never overwrites)
```

## CLI

```text
hemogram resume  [--project P] [--limit N] [--json | --jsonl]   # journal + per-project worktrees, sessions, memories, todos, notes, tasks
hemogram brief   [--project P] [--limit N] [--json]             # the same as Markdown to paste into an agent session
hemogram usage   [--days N] [--json | --jsonl]                  # cost, tokens and runs per project, agent role and model
hemogram tasks   [--project P] [--since N] [--json | --jsonl]   # open checkboxes from the vault
hemogram health  [--json]                                       # source status, database sizes, free pages, warnings
hemogram mcp                                                    # MCP server over stdio (JSON-RPC 2.0, one message per line)
hemogram init                                                   # write a config template
```

- `--project P` matches a lowercase project key or any substring of it (`web_app`, `finance`, `mobile`). Without it, `resume` shows the 8 most recently active projects; `--json` lists every project.
- `--limit N` sets how many sessions, memories, todos, notes and tasks are shown per project (default 3, max 20). Worktree lists are capped at 8 lines in text output; JSON has all of them.
- `--days 0` (usage) means all time. `--since N` (tasks) keeps only tasks from notes dated within the last `N` days; undated tasks are left out in that mode.
- `--jsonl` prints one JSON object per line — ideal for `bjq` from the Blood tool suite:

```sh
hemogram tasks --since 7 --jsonl | bjq -r '"\(.date)  \(.text)"'
hemogram resume --json       | bjq '.projects[] | {project, worktrees: (.worktrees | length)}'
```

### Worktrees, not just projects

A project key comes from the repository root, so a worktree is grouped under its real project and shown as its own task:

- `<repo>/.claude/worktrees/<slug>` → task `<slug>`
- `~/.local/share/opencode/worktree/<hash>/<slug>` → task `<slug>`, repository from the OpenCode project row
- the main checkout → task `main`

A worktree seen only in Engram's recorded session directories (for example a Claude worktree with no OpenCode session yet) still shows up with runtime `claude` and its memory-session count. When both runtimes touched the same slug it reads `mixed`.

## MCP server

`hemogram mcp` speaks newline-delimited JSON-RPC 2.0 on stdin/stdout, which is exactly the MCP stdio transport. Register it like any other local MCP server in `opencode.json` (OpenCode 2.x layout, same as Engram):

```json
{
  "mcp": {
    "servers": {
      "hemogram": {
        "type": "local",
        "command": ["/home/you/.local/bin/hemogram", "mcp"],
        "enabled": true
      }
    }
  }
}
```

Tools exposed:

| Tool | Arguments | Returns |
| --- | --- | --- |
| `hemogram_resume` | `project?`, `limit?` | The same text as `hemogram resume` (journal, worktrees, sessions, memories, todos, notes, tasks). |
| `hemogram_usage` | `days?` | The same text as `hemogram usage`. |
| `hemogram_tasks` | `project?`, `since?` | The same text as `hemogram tasks`. |
| `hemogram_health` | — | The same text as `hemogram health`. |

The trait boundary is deliberate: `jsonrpc.Handler` is pure, so `serve` prepares each `tools/call` result outside the handler and the handler only frames the reply. A smoke test that needs no OpenCode session:

```sh
printf '%s\n' \
  '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"smoke","version":"0"}}}' \
  '{"jsonrpc":"2.0","id":2,"method":"tools/list"}' \
  '{"jsonrpc":"2.0","method":"notifications/initialized"}' | hemogram mcp
```

## Configuration

Everything is optional. Precedence: defaults → `~/.config/hemogram/config.toml` → environment variables.

```toml
# ~/.config/hemogram/config.toml
# opencode_db = "~/.local/share/opencode/opencode.db"
# engram_db = "~/.engram/engram.db"
# vault = "~/Documents/MyVault"      # auto-detected under ~/Documents when omitted
# daily_folder = "Daily Notes"

# Agent names recorded by OpenCode → roles shown next to them.
[roles]
odin = "plan"
thor = "build"
heimdall = "review"

# Match Obsidian notes to a project: folders by path prefix, keywords by note title (case-sensitive).
[projects.web_app]
folders = ["apps/**"]
keywords = ["DEV-", "Web App"]
```

| Environment variable | Overrides |
| --- | --- |
| `HEMOGRAM_OPENCODE_DB` | OpenCode database path |
| `HEMOGRAM_ENGRAM_DB` | Engram database path |
| `HEMOGRAM_VAULT` | Obsidian vault path |
| `HEMOGRAM_CONFIG` | Config file path |

Notes are assigned to a project by its rule when one exists (folders match the path prefix, keywords match the note title), otherwise by the lowercase project key appearing in the note path or title. Keywords are case-sensitive so acronyms such as `DEV-` do not match words like `dev-remoto`. Daily notes are read by their file name (`YYYY-MM-DD.md` or `YYYY-MM-DD ...md`) anywhere under `daily_folder`.

## Health

`hemogram health` reports sizes, schema detection and warnings:

```text
Hemogram health: ok

opencode  ok  /home/you/.local/share/opencode/opencode.db
  11.4 GB file · 2.9 GB used · 8.4 GB free (74%) · schema session_v2 · 2830 sessions · 351 open todos
engram    ok  /home/you/.engram/engram.db
  124.7 MB file · 8248 observations · 5851 memories · 183 review due
vault     ok  /home/you/Documents/MyVault
  605 notes · 1315 open tasks · latest daily 2026-12-23

warnings
  - opencode.db is 74% free pages (~8.4 GB reclaimable with an offline VACUUM)
  - 183 Engram memories are due for review
```

The file size and free-page numbers come from the 100-byte SQLite header, read with a single positioned read — the 12 GB database is never scanned for this. Hemogram does not run `VACUUM`; that needs an exclusive lock and should be done with OpenCode closed.

## How it is built

| File | Role |
| --- | --- |
| `opencode.blood` | Read-only `bsqlite` adapter: sessions + project base, worktree split, open todos, model id from the JSON column. |
| `engram.blood` | Read-only `bsqlite` adapter: memories (no `session_summary`), review-due flags, worktree session directories. |
| `vault.blood` | Recursive markdown scan (`std.sys.Fs`): notes, daily notes, `- [ ]` checkboxes, `#tags`. |
| `config.blood` | Defaults, TOML config (`pkg/toml`), vault auto-detection, project rules and agent roles. |
| `core.blood` | Aggregation into views: resume, usage, health, tasks. Sorting and totals use integer cents. |
| `model.blood` | `@derive(std.Json)` views shared by `--json` and tests. |
| `render.blood` | Plain-text and Markdown renderers. |
| `mcp.blood` | `pkg/jsonrpc` handler + stdio framing for the MCP server. |
| `main.blood` | CLI parsing and dispatch. |

Tests live next to the code (`test "..."` blocks, 22 cases) and never touch your real databases: adapters are exercised against synthetic structs, and the SQLite header parser, worktree splitting, vault parsing, config rules, usage/resume/tasks aggregation, renderers and the JSON-RPC handler are unit-tested.

```sh
blood test          # unit tests
blood check         # types and ownership
blood lint          # style and dead code (dependency advisories may appear)
```

## Status and roadmap

`0.1.0` — first working cut. Verified against OpenCode 2.6.7 (`session_v2`), Engram 3.7.0 and an Obsidian vault with 600+ notes.

Planned, roughly by value:

- **Worktree claim + conflict radar**: spot two active worktrees of the same repository and stale/orphan worktrees before an agent opens another one.
- **Terminal UI** with Blood's own `pkg/tui`: worktrees, journal tasks and memories in one screen (native `pkg/ui` later; it needs `wgpu-native` and Vulkan headers on Linux).
- **Session-start brief** injected by an editor/agent hook.
- **Index cache** for very large vaults and an FTS pass over note text.

## License

MIT © 2026 Matías Chacón. Built with [Blood](https://github.com/anomalyco/blood), its `bsqlite`, `jsonrpc` and `toml` packages.

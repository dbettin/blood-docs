<div align="center">

# Bloom

**Open-source, native, local-first Enterprise Instant Messaging built from scratch in [Blood](https://github.com/anomalyco/blood).**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Language: Blood v0.0.22](https://img.shields.io/badge/Blood-v0.0.22-6374FF.svg)](https://github.com/anomalyco/blood)
[![Architecture: Local-First](https://img.shields.io/badge/Architecture-Local--First-10B981.svg)](docs/architecture.md)

[Features](#features) · [Screenshots](#screenshots) · [Architecture](#architecture) · [Quick Start](#quick-start) · [Contributing](CONTRIBUTING.md)

</div>

---

**Bloom** is a Clean Room, native desktop + backend Enterprise IM monorepo engineered in idiomatic **Blood**. It combines instant offline-first SQLite persistence, real-time HTTP + RFC 6455 WebSocket sync backed by PostgreSQL 18, and a custom GPU-rendered desktop interface calibrated for both English and CJK (中英文混排) communication.

## Screenshots

### Dark Mode — Channel Stream & Thread Inspector
![Bloom Dark Mode — Messages & Thread Inspector](docs/screenshots/01-messages-dark.png)

### Light Mode — Channel Stream & Thread Inspector
![Bloom Light Mode — Messages & Thread Inspector](docs/screenshots/02-messages-light.png)

### Cross-Channel Threads Hub
![Bloom Dark Mode — Threads Hub](docs/screenshots/03-threads-dark.png)

### Organization People Directory (Light Mode)
![Bloom Light Mode — People Directory](docs/screenshots/04-people-light.png)

### Fuzzy Command Palette (`Cmd+K`)
![Bloom Dark Mode — Fuzzy Command Palette](docs/screenshots/05-palette-dark.png)

---

## Features

- **Pure Enterprise IM Focus**: Workspaces, public & private channels, direct messages, threaded discussions, emoji reactions (rendered via crisp GPU vector icons), pinned messages, channel info/members drawer, and a team People directory with live presence.
- **Native GPU Desktop UI**: Written in Blood's native GPU `ui` runtime (`wgpu-native` / Vulkan / Metal) with explicit Dark & Light themes, multi-weight CJK + Latin typography (`Noto Sans CJK SC` / `PingFang SC` / `Microsoft YaHei UI`), and UTF-8-safe Kinsoku line wrapping.
- **Local-First Architecture**: Every message, reaction toggle, and read cursor commits immediately to local SQLite (`bsqlite` WAL + `local_outbox` + FTS5 full-text & CJK search) for 0 ms perceived latency, then reconciles idempotently with the server via `client_op_id` and monotonic server `seq`.
- **Single Portable SQL Layer**: `bloom.storage` codes against Blood's `needs { sql.Db }` service once and runs identically on **SQLite** (desktop client & fast in-memory unit tests) and **PostgreSQL 18** (backend server).
- **HTTP + RFC 6455 WebSocket Backend**: Single-listener `http.Exchange` server with HS256 JWT auth, batch push/pull sync endpoints, RFC 6455 WebSocket upgrade (`http.Outcome.Upgrade`), and a workspace-scoped `RealtimeHub` pub-sub fan-out.
- **Instant `Cmd+K` Fuzzy Navigation**: Powered by Blood's `pkg/fuzzy` scorer for jumping across channels, DMs, people, messages, and quick actions.
- **Strict Capability Isolation**: Pure packages (`bloom.core`, `bloom.protocol`, `bloom.ui`) declare `caps: []` — enforced at compile time by Blood.

---

## Architecture

See [docs/architecture.md](docs/architecture.md) for the complete system design, capability matrix, sync protocol, and trade-offs, and [docs/design-system.md](docs/design-system.md) for the Bloom visual design system.

```text
bloom/
├── workspace.blood          # Blood monorepo workspace & transitive capability grants
├── package.lock             # Pinned first-party Blood dependencies
├── docs/
│   ├── architecture.md      # System engineering architecture & ADRs
│   ├── design-system.md     # Light/Dark palette, CJK+Latin typography, layout & motion
│   └── screenshots/         # GPU-rendered desktop screenshots
├── third_party/
│   └── blood-ui/            # MIT-licensed Blood native GPU UI runtime (v0.0.22)
├── pkg/
│   ├── core/                # Pure IM domain models, rich text parser, sync primitives (caps: [])
│   ├── protocol/            # REST DTOs, routes, RFC 6455 WebSocket envelopes (caps: [])
│   ├── storage/             # Portable SQLite & PostgreSQL migrations + `sql.Db` repositories
│   ├── sync/                # Local-first outbox, conflict merge, FTS5 + CJK search, HTTP sync
│   ├── server/              # HS256 JWT auth, HTTP + WS `Exchange` server, `RealtimeHub`
│   └── ui/                  # Bloom Design System, GPU vector icons, pure IM desktop views (caps: [])
└── apps/
    ├── bloom-desktop/       # Native GPU desktop client + local SQLite + screenshot/E2E CLI
    └── bloom-server/        # Standalone HTTP + WebSocket backend (PostgreSQL 18 / SQLite)
```

---

## Quick Start

### Prerequisites

- [Blood](https://github.com/anomalyco/blood) `v0.0.22` (`blood` on `PATH`)
- Clang + LLD linker
- `wgpu-native` (`v29.0.1.1`) headers & shared library (for `bloom-desktop` and `pkg/ui` tests)
- PostgreSQL 18+ (optional; SQLite works out of the box for local development and tests)

### Check, Test & Build

```sh
# 1. Verify types, ownership, and capability manifests across the monorepo
blood check

# 2. Run all unit & integration tests (core, protocol, SQLite storage, sync, HTTP+WS server, headless UI)
blood test pkg/core/ pkg/protocol/ pkg/storage/ pkg/sync/ pkg/server/ pkg/ui/

# 3. Build native binaries
mkdir -p target
blood build bloom_server.main -o target/bloom-server
blood build bloom_desktop.main -o target/bloom-desktop
```

### Run Backend & Desktop Client

```sh
# Start the HTTP + WebSocket server (SQLite dev mode with seeded IM workspace)
./target/bloom-server --host 127.0.0.1 --port 8080 --sqlite bloom-server.db --seed

# Or back it with PostgreSQL 18:
# ./target/bloom-server --host 127.0.0.1 --port 8080 \
#   --database-url "postgres://user:pass@127.0.0.1:5432/bloom" --seed

# Launch Bloom Desktop (native GPU window with local SQLite store)
./target/bloom-desktop --db bloom-local.db

# Render headless GPU screenshots (Dark & Light modes)
./target/bloom-desktop --screenshot-dir target/screenshots
```

---

## Security Notice

> [!WARNING]
> Bloom is built on **Blood `v0.0.22`**, an early pre-alpha language toolchain. Blood's pure-Blood cryptography (`std.crypto`), JWT implementation (`pkg/jwt`), and TLS stack (`pkg/tls`) are **unaudited** and **must not be used in production** internet-facing deployments. See [SECURITY.md](SECURITY.md) for details.

## License

Released under the [MIT License](LICENSE). Includes the MIT-licensed Blood native UI runtime (`v0.0.22`) in `third_party/blood-ui/`.

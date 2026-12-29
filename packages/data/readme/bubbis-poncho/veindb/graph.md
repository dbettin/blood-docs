<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/hero-banner-night.png" />
    <img src="assets/hero-banner.png" alt="VeinDB — Yet another database that no-one asked for. Poncho flies toward three constellations shaped like leaves. Built in Blood." width="100%" />
  </picture>
</p>

<p align="center">
  <a href="#30-second-quickstart"><strong>Quickstart</strong></a> &nbsp;·&nbsp;
  <a href="#the-receipts">Benchmarks</a> &nbsp;·&nbsp;
  <a href="bindings/README.md">Bindings</a> &nbsp;·&nbsp;
  <a href="examples/README.md">Examples</a> &nbsp;·&nbsp;
  <a href="#documentation-map">Documentation</a> &nbsp;·&nbsp;
  <a href="https://bubbis-poncho.github.io/veindb/">Website →</a>
</p>

**VeinDB** is an embedded multi-model database written in [Blood](https://github.com/anomalyco/blood).
The full **1.93 MiB** binary runs inside your application, with no background server.

Say you want to find articles about energy, filter them by vector similarity, and keep only authors
within two hops of a collaborator. [One SQL query](#one-engine-every-model) can do all three
against the same snapshot. You can also branch the store, try an edit, and inspect the diff before merging.

> **Pre-alpha** · One process owns each store on a trusted local filesystem. The disk format can still change.
> See the [current limits](#honest-boundaries-pre-alpha) before using VeinDB with data you need to keep.

## The Receipts

Every number below comes from reproducible local scripts (`scripts/v2-trials`, `scripts/profile-check`, `scripts/modularity-check`, `scripts/compare`, `scripts/guest-capacity`) on Linux x86-64 with Blood `0.0.25`. No magic cloud clusters, no disabled `fsync`.

| Metric | Measured Result | Notes & Conditions |
|---|---:|---|
| **Minimal / Standard / Full binary** | **1.38 / 1.53 / 1.93 MiB** | Single library package; **912** LLVM IR exclusions verified by compiler reachability DCE |
| **Mapped field point read (`EV03`)** | **0.158 µs** (158 ns) | 1,024 rows via `open_mapped`; prepared SQL: **0.491 µs**; Python batch ABI: **1.653 µs** |
| **Direct warm graph traversal** | **0.189 ms** | 128 two-root depth-3 walks, 4,096 nodes, 12,288 edges, 8,233 verified visits |
| **Cached projected traversal** | **12.74 µs** (`walk_buffer`) | **14.79 µs** with `walk_into`; **0.335 ms** incremental refresh vs **19.23 ms** full rebuild (**57×**) |
| **Durable synchronized updates** | **5,127 updates/s** | Prepared WAL (`reserve_writes` + `fdatasync`), `strace`-verified sync before ack + `SIGKILL` recovery |
| **Named snapshot latency** | **0.186 ms max** | Slowest snapshot across **134** alternating write/snapshot runs (reopen-verified) |
| **Idle RAM / 64 concurrent txns** | **3.10 MiB** / **4.04 MiB** | Resident RSS for point client / C ABI store with 64 overlapping optimistic transactions open |
| **Larger-than-RAM execution** | **128 MiB in 112 MiB VM** | QEMU Linux guest, **0 swap**: wrote, disk-spilled `ORDER BY`, scrubbed, copied, reopened |
| **Crash & power-cut resilience** | **696 simulated cuts** | Blood algebraic-effect `SimFs` + `WitnessDisk`; **0** lost acknowledged commits + WAL prefix salvage |

> **Honest caveat:** Unmapped explicit reads take ~10.4 µs (use `open_mapped` for sub-µs lookups). Plain unprepared writes use full `fsync` (~2,405/s vs SQLite's 4,948/s); prepared `reserve_writes` sustains 5,064–5,420 `fdatasync`/s on Linux. See [evidence/README.md](evidence/README.md) for raw logs and exact conditions.

---

## One Engine. Every Model.

The document store supports SQL, Cypher graph traversal, BM25 full-text search, HNSW vectors,
spatial R-trees and columnar analytics. Writable branches, bitemporal queries and reactive
subscriptions share the same transaction history.

### 1. Relational + Full-Text + Vector + Graph in *One* Consistent Query

```blood
let sql = vein.HybridSql.prepare(r#"
    SELECT d.id, a.name, hybrid_score(d) AS score
    FROM Doc d
    JOIN Author a ON d.author = a.id
    WHERE d.price >= 10
      AND text_match(d.text, 'energy')
      AND vector_similarity(d.vec, $v) > 0.8
      AND graph_distance(a, $root) <= 2
    ORDER BY score DESC
    LIMIT 10
"#)?
let hits = db.hybrid_sql(index, sql, args, vein.QueryBudget {})?
```

### 2. Git-Style Writable Database Branches & Bitemporal Time Travel

```blood
db.name_snapshot("q1_close")?
db.branch("what_if_pricing", "q1_close")?
db.edit_branch("what_if_pricing", proposed_changes)?

let delta = db.diff("what_if_pricing")?   // Inspect exact vertex/edge diff
db.merge("what_if_pricing")?              // Or db.drop_reference("what_if_pricing")?

// Historical relational SQL (joins, GROUP BY, RANK) + bitemporal valid-time queries:
let past = db.read(
    "SELECT price FROM Doc VALID AT ? USING (start, end) AS OF q1_close",
    [.Int(12)], vein.QueryBudget {},
)?
```

### 3. Live Reactive Grouped Subscriptions & 12.7 µs Graph Walks

```blood
// Incremental grouped diffs on commit — no full-table rescan on poll
let sub = db.subscribe_bound(
    "SUBSCRIBE SELECT dept, SUM(price) FROM Doc WHERE price >= ? GROUP BY dept",
    [.UInt(10)],
)?
let events = db.poll(mut sub, 16)?

// Reusable zero-allocation projected traversal
let proj = db.project("Imports", .In)?
let scratch = vein.Scratch.new()
let out = vein.Walk {}
proj.walk_into(mut scratch, [42], 3, 100, mut out)?
```

---

## Why Blood? (The Secret Sauce)

VeinDB isn't just "ported to Blood for fun"—Blood's type system solves four classic database-engineering headaches at compile time:

1. **Linear Handles That Cannot Leak:** `vein.Database`, `vein.Transaction`, and `vein.DiskProjection` are `linear struct`s. Forgetting to close a database, leaking a transaction, or touching `db` after `let tx = db.begin()` is a **compile error**, not a runtime corruption bug.
2. **Statically Sandboxed Engine (`caps: [.Fs]`):** `graph/package.blood` grants the engine *only* filesystem access. It is statically impossible for VeinDB to open a network socket, read your environment variables, or spawn a shell.
3. **Deterministic Power-Cut Testing With Zero Mocks:** Production code simply declares `needs { std.sys.Fs }`. Our crash suite wraps real `vein.Database` calls inside Blood's algebraic effect layers—injecting seeded `EIO`, `ENOSPC`, torn writes, and simulated power cuts directly below the storage layer:
   ```blood
   provide { WitnessDisk } {
       provide { std.sys.SimFs } {
           // Real Database.create / commit / copy_to / reopen under deterministic faults
       }
   }
   ```
4. **Zero `#ifdef` Feature-Flag Hell:** One cohesive `vein` library compiles to **1.38 MiB** if you only use KV/documents, **1.53 MiB** with SQL + Graph, or **1.93 MiB** with all eight feature families enabled—verified automatically against emitted LLVM IR (`scripts/modularity-check`).

---

## 30-Second Quickstart

Install [Blood `0.0.25`](https://blood-lang.org) (`curl -fsSL https://blood-lang.org/install.sh | sh`), then clone and run:

```sh
git clone https://github.com/bubbis-poncho/veindb.git
cd veindb
blood pkg fetch

# Run the full test suite, typecheck, lint, and build ./vein-pilot
scripts/check

# Try the CLI demo, graph blast-radius walk, and SQL EXPLAIN ANALYZE
run=$(mktemp -d)
./vein-pilot demo "$run/sample"
./vein-pilot impact "$run/sample/graph" src/types.rs
./vein-pilot read "$run/sample/graph" 'EXPLAIN ANALYZE SELECT name FROM RepoFile WHERE id=1'
```

### Build the 1.64 MiB Shared Library (`libvein.so`) for C, C++, Python, Go & Rust

```sh
blood --frozen build vein_abi --release --emit cdylib -o ./libvein.so

# Run the Python smoke test (zero external Python dependencies)
run=$(mktemp -d)
python3 -B bindings/smoke.py ./libvein.so "$run/catalog"

# Or verify all 5 languages (C, C++17, Python, Go, Rust) at once
scripts/abi-check
```

<details>
<summary><strong>Python example</strong> (zero-dependency <code>ctypes</code> + concurrent snapshots)</summary>

```python
from bindings.vein import Store

db = Store("./libvein.so", "/tmp/my-vein-store")
db.create()

with db.connect() as w:
    w.begin()
    w.stage(
        vertices=[{"id": 1, "kind": "User", "name": "ada", "props": '{"role":"admin"}'}],
        edges=[],
    )
    w.commit()

    # Detached concurrent reader snapshot
    with w.snapshot() as r:
        print(r.query("SELECT name FROM User WHERE id = ?", [1]))
```

</details>

<details>
<summary><strong>Blood native embed example</strong> (linear handle + <code>errdefer</code>)</summary>

```blood
let db = vein.Database.create(path)?
{
    errdefer db.close_quiet()
    db.reserve_writes(2097152)?
    db.commit(vein.Batch {
        vertices: [
            vein.Vertex { id: 1, kind: "File", name: "main.blood" },
            vein.Vertex { id: 2, kind: "File", name: "lib.blood" },
        ],
        edges: [vein.Edge { src: 1, dst: 2, label: "Imports" }],
    })?
    let impacted = db.walk([2], "Imports", .In, 3, 100)?
}
db.close()?
```

</details>

<details>
<summary><strong>Go, Rust, C++17, and C11 bindings</strong></summary>

See [bindings/README.md](bindings/README.md) and runnable smoke clients in:
- C11: [bindings/vein.h](bindings/vein.h) · [bindings/smoke.c](bindings/smoke.c)
- C++17 (header-only RAII): [bindings/vein.hpp](bindings/vein.hpp) · [bindings/smoke.cpp](bindings/smoke.cpp)
- Go (`cgo`): [bindings/go/vein.go](bindings/go/vein.go) · [bindings/go/vein_test.go](bindings/go/vein_test.go)
- Rust (`veindb` crate): [bindings/rust/src/lib.rs](bindings/rust/src/lib.rs) · [bindings/rust/src/main.rs](bindings/rust/src/main.rs)

</details>

### Try VeinDB With Your Coding Agent

VeinDB ships with a first-class agent skill at [skills/veindb/SKILL.md](skills/veindb/SKILL.md) and contributor guide at [AGENTS.md](AGENTS.md). Paste this into Claude Code, OpenCode, Cursor, or Antigravity:

```text
Set up Blood from https://github.com/anomalyco/blood and VeinDB from https://github.com/bubbis-poncho/veindb, read skills/veindb/SKILL.md, and build a local app with hybrid search and copy-on-write database branches.
```

---

## Three Real Apps Built With VeinDB

All three live in [`examples/`](examples/README.md) as workspace members (keeping `graph/`'s `caps: [.Fs]` sandbox and `profiles/` binary size gates pure):

| Example App | What It Does | VeinDB + Blood Superpowers Used |
|---|---|---|
| [**`examples/agent-brain`**](examples/agent-brain/README.md) | **Local AI Agent Memory & Codebase MCP Server** — plug straight into Claude Code, OpenCode, Cursor, or Antigravity over stdio MCP | Stdio MCP JSON-RPC 2.0, 1-query Hybrid SQL (`BM25 + HNSW + Graph`), **Agent Sandbox Branches** (`branch`/`diff`/`merge` before mutating main memory), Bitemporal recall (`VALID AT ... AS OF`) |
| [**`examples/web-explorer`**](examples/web-explorer/README.md) | **Single-Binary Hybrid Web Explorer & Playground** — zero Node, zero Docker, zero external DB; one ~2 MiB Blood executable serving a live browser UI | Pure-`std` `std.sys.Net` HTTP server, live SQL / Cypher `MATCH` / Hybrid SQL runner, 2D Spatial R-tree + Interval bitmap canvas, visual `EXPLAIN ANALYZE`, interactive Branch & Diff UI |
| [**`examples/sbom-radar`**](examples/sbom-radar/README.md) | **Supply-Chain CVE Blast-Radius & Patch Time-Machine** — parses real lockfiles (`package.lock`, `Cargo.lock`, `go.mod`) to trace zero-day exposure | V2 `walk_into` + Cypher `MATCH` transitive blast radius, Bitemporal breach-window audit (`VALID AT ... AS OF` + V2 Historical SQL), CoW patch-preview branches, live `SUBSCRIBE` team risk budgets |

```sh
blood --frozen run agent_brain.main -- --demo "$(mktemp -d)/brain"
blood --frozen run sbom_radar.main -- demo "$(mktemp -d)/sbom"
blood --frozen run web_explorer.main -- --db "$(mktemp -d)/atlas" --port 8080
```

---

## Documentation Map

| Topic | Guide |
|---|---|
| Binary codec (`EV03`), typed scalars & schemas | [docs/CODEC.md](docs/CODEC.md) · [docs/catalog.md](docs/catalog.md) |
| MVCC, savepoints & 64 optimistic concurrent txns | [docs/transaction.md](docs/transaction.md) · [docs/WRITE-V2.md](docs/WRITE-V2.md) |
| SQL, historical SQL (`AS OF`), Cypher `MATCH` & spill | [docs/query.md](docs/query.md) · [docs/relational.md](docs/relational.md) · [docs/pattern.md](docs/pattern.md) · [docs/SPILL.md](docs/SPILL.md) |
| Live adjacency pages, reusable walks & disk projections | [docs/WALK-V2.md](docs/WALK-V2.md) · [docs/dynamic.md](docs/dynamic.md) · [docs/DISK.md](docs/DISK.md) |
| BM25 postings, HNSW/adaptive vectors, R-tree & Hybrid SQL | [docs/POSTINGS.md](docs/POSTINGS.md) · [docs/SEARCH.md](docs/SEARCH.md) · [docs/FILTERS.md](docs/FILTERS.md) · [docs/HYBRID.md](docs/HYBRID.md) |
| Branches, bitemporal SQL, differential backups & retention | [docs/history.md](docs/history.md) · [docs/BRANCHES.md](docs/BRANCHES.md) · [docs/BITEMPORAL.md](docs/BITEMPORAL.md) |
| Columnar analytics, `SUBSCRIBE`, `RowWatch` & self-tuning | [docs/COLUMNAR.md](docs/COLUMNAR.md) · [docs/LIVE_BOUND.md](docs/LIVE_BOUND.md) · [docs/WATCH.md](docs/WATCH.md) · [docs/advisor.md](docs/advisor.md) |
| Fault simulation, WAL salvage, scrubbing & bounded copies | [docs/FAULTS.md](docs/FAULTS.md) · [docs/SALVAGE.md](docs/SALVAGE.md) · [docs/SCRUB.md](docs/SCRUB.md) · [docs/copy.md](docs/copy.md) |
| Modularity profiles & C/C++/Py/Go/Rust bindings | [profiles/FEATURES.md](profiles/FEATURES.md) · [docs/MODULARITY.md](docs/MODULARITY.md) · [bindings/README.md](bindings/README.md) |

---

## Honest Boundaries (Pre-Alpha)

VeinDB is experimental and built on pre-alpha Blood `0.0.25`. Know the sharp edges before using it:

- **Single-process store ownership:** One application owns each directory on a trusted local filesystem. No network server, replication, or clustering (by design).
- **Pre-1.0 disk format:** `vein/1` and `vein/2` formats may evolve before 1.0. Keep source data rebuildable and test restores into fresh directories.
- **No encryption at rest yet:** `xxh64` protects against accidental corruption, not adversarial tampering. See [SECURITY.md](SECURITY.md).
- **Bounded SQL & C ABI surface:** SQL covers 1 inner equi-`JOIN`, 1 `GROUP BY` key, rank windows, and uncorrelated `IN` subqueries. `libvein.so` currently targets Linux (`pthreads` for ABI v2 sessions) and exposes CRUD, transactions, optimistic concurrency, cursors, snapshots, and `SELECT`/`MATCH`/`EXPLAIN`; branches, hybrid SQL, and `SUBSCRIBE` are Blood-native today.
- **Hardware qualification:** Crash resilience is proven across 696 simulated power cuts and `SIGKILL` tests, not yet on physical power-loss test rigs.

---

## Contributing & License

Contributions, benchmarks, bindings PRs, and weird example apps are welcome—read [CONTRIBUTING.md](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md).

Dual-licensed under [**MIT**](LICENSE-MIT) or [**Apache-2.0**](LICENSE-APACHE), at your option.

Meet Poncho on the [Daylight](https://bubbis-poncho.github.io/veindb/?theme=day), [Night](https://bubbis-poncho.github.io/veindb/?theme=night) or [Blood](https://bubbis-poncho.github.io/veindb/?theme=blood) version of the site. [Download the artwork](assets/README.md).

<sub>If VeinDB saved you a daemon, taught you something cool about Blood, or made you laugh—drop a ⭐ on <a href="https://github.com/bubbis-poncho/veindb">bubbis-poncho/veindb</a>.</sub>

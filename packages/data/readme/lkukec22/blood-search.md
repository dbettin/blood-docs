<p align="center">
  <img src="assets/icon.png" alt="blood-search icon" width="112" />
</p>

<h1 align="center">blood-search</h1>

<p align="center">
  Fast, zero-key web search for developers and AI agents in one native <a href="https://github.com/anomalyco/blood">Blood</a> binary.
</p>

[![Listed on blood.so](https://blood.so/badges/lkukec22--blood-search.svg)](https://blood.so/project/lkukec22--blood-search/?utm_source=github&utm_medium=badge)

Use it as a **CLI**, a **SearXNG-compatible HTTP server**, or an **MCP server** over 28 free public sources plus Exa's free MCP endpoint. No Python, no Docker, no API keys required.

```sh
blood-search "raft consensus"
blood-search 'site:github.com/searxng/searxng "results" -django'
blood-search fetch https://man.archlinux.org/man/core/curl/curl.1.en --find=--proto
blood-search fetch https://x.com/jack/status/20
blood-search serve --bind 127.0.0.1:8888
blood-search mcp
```

## Why blood-search?

- **Tiny & fast:** One native binary (~4-7 MB RAM while serving, 0% idle CPU, 0.2 ms RAM-cached repeats).
- **Built for AI agents:** Compact Markdown & JSON snippets (2-6 KB instead of 17-100 KB dumps), native `site:`, `"quoted phrase"` and `-exclude` operators, and `fetch --find` to jump straight to matching sections inside huge docs or PDFs.
- **28 keyless sources + Exa MCP:** Searches 28 free APIs in parallel (GitHub, StackOverflow, HN and HN comments, Lobsters, Wikipedia, OpenAlex, arXiv, HAL, Internet Archive texts/PDFs, DuckDuckGo Lite, PyPI, Mwmbl, LessWrong, `man.archlinux.org`, `docs.rs`, MDN, etc.) alongside Exa's free public MCP (`https://mcp.exa.ai/mcp`). Every source runs behind a 3-strike half-open circuit breaker so rate-limited or dead upstreams never stall your search.
- **Rare-context escape hatch:** `--cat=rare` (or the `search_rare` MCP tool) fans out over Internet Archive texts, HN comments, HAL theses, Mwmbl small web, LessWrong and Marginalia to escape mid-tail AI slop.
- **Clean ranking & dedup:** Weighted RRF (`k = 20`) + BM25F scoring, English suffix stemming, freshness bonus on tech/AI queries, popularity/official-docs boosts, query-biased sentence snippets, URL canonicalization, near-duplicate clustering (trigram Jaccard), and a 3-per-host cap. SEO-slop and unreliable hosts (content farms, ResearchGate, Academia.edu, Scribd) are downranked.
- **Two-stage hydration:** Top-K results get their snippets upgraded from the live page (disable with `--no-hydrate` or `BLOOD_SEARCH_NO_HYDRATE=1`).
- **Dead links recovered:** `fetch` and `fetch_smart` support optional recovery through the Wayback Machine on 404, 410 or empty bodies.
- **X/Twitter without auth:** `fetch` recognizes X/Twitter status URLs (`x.com`, `twitter.com`, `fxtwitter.com`, `vxtwitter.com`, `fixupx.com`) and renders the post as Markdown from FxTwitter JSON, falling back to Twitter's public oEmbed endpoint.
- **Safe by default:** `serve` binds IPv4 loopback only; `fetch` blocks private/loopback/reserved IPs (with DNS pinning, redirect checks, and `curl --globoff`).

## Install

**Requirements:** `curl` (required), `getent` (Linux) or `dscacheutil` (macOS, built-in) for `fetch` DNS checks, and optional `pdftotext` (`poppler-utils`) for PDFs.

**Download prebuilt binary:** Use v0.3.2 or later for the network restrictions described here. Check the downloaded file against `SHA256SUMS.txt` on the release page.

```sh
# macOS (Apple Silicon)
curl -fsSL "https://github.com/lkukec22/blood-search/releases/latest/download/blood-search-macos-arm64" -o ~/.local/bin/blood-search
chmod +x ~/.local/bin/blood-search

# Linux (x86_64 or aarch64)
curl -fsSL "https://github.com/lkukec22/blood-search/releases/latest/download/blood-search-linux-$(uname -m)" -o ~/.local/bin/blood-search
chmod +x ~/.local/bin/blood-search
```

Or build from source with the [Blood toolchain](https://github.com/anomalyco/blood) `0.0.26` (zero package dependencies, pinned in `package.blood`):

```sh
blood check && blood test && blood build -o blood-search
```

## Usage

```sh
# Search (Markdown by default, or --json / --compact)
blood-search "postgres advisory locks"
blood-search --cat=it "rust tokio select"
blood-search --cat=science "flashattention"
blood-search --cat=blogs "lmax disruptor"
blood-search --cat=rare "gwern spaced repetition"
blood-search --no-hydrate --json --limit=20 "sqlite fts5"

# Fetch one page as clean Markdown (or jump straight to a term)
blood-search fetch https://example.com/docs --max-chars=4000
blood-search fetch https://man.archlinux.org/man/core/curl/curl.1.en --find=--proto

# Fetch an X/Twitter status without login or API keys
blood-search fetch https://x.com/jack/status/20
blood-search fetch https://twitter.com/jack/status/20 --max-chars=4000
```

With `BLOOD_SEARCH_WAYBACK=1`, `fetch` recovers dead links through the Wayback Machine on 404, 410 or empty bodies. For X/Twitter status URLs it tries FxTwitter JSON first (author, text, media, quote, poll and article sections) and falls back to `publish.twitter.com/oEmbed` when FxTwitter fails. Profiles, searches and non-status X URLs are rejected rather than fetched.

See [examples/](examples/) for a runnable CLI tour (`examples/basic_search.sh`) and MCP/daemon snippets.

### Categories

| `--cat` | Sources |
| --- | --- |
| `general` *(default)* | Wikipedia, DDG Instant, DDG Lite, HN, Lobsters, StackOverflow, GitHub repos & issues, `man.archlinux.org` (CLI queries), Exa MCP |
| `it` | GitHub repos & issues, StackOverflow, Unix SE, ArchWiki, `man.archlinux.org`, PyPI (Python), MDN/npm (web), `docs.rs`/crates.io (Rust), Exa MCP |
| `science` | OpenAlex, arXiv, Crossref, EuropePMC, Hugging Face Papers, HAL |
| `blogs` | Hacker News, HN comments, Lobsters, Marginalia, Mwmbl, Exa MCP |
| `facts` | Wikipedia, Wikidata |
| `rare` | Internet Archive texts/PDFs, HN comments, HAL, Mwmbl, LessWrong, Marginalia |

### Run as an MCP server

Add to Claude Code, OpenCode, Cursor, or any MCP client:

```json
{
  "mcpServers": {
    "blood_search": {
      "command": "/path/to/blood-search",
      "args": ["mcp"]
    }
  }
}
```

Exposes 6 tools over stdio JSON-RPC 2.0: `search_web`, `search_papers`, `search_blogs`, `search_code`, `search_rare`, and `fetch_smart` (with `offset` and `find`). Identical in-flight requests coalesce through a running `serve` daemon when one is reachable (`BLOOD_SEARCH_DAEMON_URL`).

### Run as a SearXNG drop-in daemon

```sh
./blood-search serve --bind 127.0.0.1:8888
curl -s "http://127.0.0.1:8888/search?format=json&q=raft&categories=it&limit=10"
```

The daemon accepts loopback connections only. Run clients in the same network namespace. LAN and Docker bridge binds are refused. See [security and privacy](SECURITY.md).

## Commands

| Command | Purpose |
| --- | --- |
| `blood-search <query>` | Fan out over the free engines and print Markdown (default command). |
| `blood-search search <query>` | Explicit search subcommand; same flags as the default. |
| `blood-search fetch <url>` | Fetch one public page as Markdown (`--max-chars`, `--find`); Wayback fallback and X/Twitter status support. |
| `blood-search serve` | HTTP daemon: `/healthz` plus SearXNG-compatible `/search?format=json`. |
| `blood-search mcp` | JSON-RPC 2.0 MCP server over stdio (6 tools). |
| `blood-search --help` / `--version` | Print usage or the version string. |

| Flag | Purpose |
| --- | --- |
| `--json` / `--compact` | Lean SearXNG-compatible JSON, or JSON with 120-char snippets. |
| `--cat=general\|it\|science\|blogs\|facts\|rare` | Pick a source set (also `--cat CAT`). |
| `--limit=N` | Distinct sites to return, 1-40 (default 20). |
| `--no-hydrate` | Skip two-stage top-K snippet hydration. |
| `--max-chars=N` | Maximum characters for `fetch`, 500-24000 (default 12000). |
| `--find=TERM` | Jump to up to 3 context windows around matches in `fetch`. |
| `--bind=ADDR[,ADDR]` | IPv4 loopback address(es) for `serve` (default `127.0.0.1:8888`). |

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `BLOOD_SEARCH_EXA` | `1` | Set `0` to disable Exa MCP and use only the 28 keyless sources |
| `EXA_API_KEY` / `BLOOD_SEARCH_EXA_KEY` | unset | Optional Exa key for higher limits (sent via a private `0600` curl config, never in URL/argv) |
| `BLOOD_SEARCH_CACHE_DIR` | `~/.cache/blood-search` | Disk cache and circuit-breaker state require a private directory (mode `0700`). Shared directories are skipped. |
| `BLOOD_SEARCH_NO_CACHE` | unset | Set `1` to bypass all caches and breakers |
| `BLOOD_SEARCH_DAEMON_URL` | `http://127.0.0.1:8888` | Local daemon at `http://127.0.0.1:PORT` |
| `BLOOD_SEARCH_NO_DAEMON` | unset | Set `1` to never proxy search requests through a daemon |
| `BLOOD_SEARCH_NO_HYDRATE` | unset | Set `1` to disable two-stage top-K snippet hydration |
| `BLOOD_SEARCH_FIRECRAWL_URL` | unset | Local scraper at `http://127.0.0.1:PORT` |
| `BLOOD_SEARCH_TRUST_FIRECRAWL` | unset | Set to `1` only for an isolated local scraper that enforces its own DNS and redirect policy. |
| `BLOOD_SEARCH_WAYBACK` | unset | Set to `1` to send failed public URLs to archive.org. URLs with queries or fragments skip both services. |
| `BLOOD_SEARCH_SERVE_WORKERS` | `8` | HTTP worker threads (max `32`) |
| `BLOOD_SEARCH_USER_AGENT` | `blood-search/0.2 (...)` | Custom User-Agent header |
| `TMPDIR` | `/tmp` | Scratch directory for `fetch` |

## Tests

```sh
blood check && blood test
blood lint
bandage
```

The full release gate:

```sh
blood check && blood test && blood lint && bandage && blood build -o blood-search
```

Benchmark harnesses (need a built binary and network):

```sh
python3 bench/bench.py --binary ./blood-search
python3 bench/eval_quality.py --bin ./blood-search
```

## Benchmarks

Measured on 8 queries (`limit=20`, reproduced with `python3 bench/bench.py --binary ./blood-search`):

| Engine | Cold p50 | Repeat p50 | Payload | Unique hosts | RAM |
| --- | --- | --- | --- | --- | --- |
| **blood-search** *(general)* | 2245 ms | **0.2 ms** | **6.0 KB** | 10.8 | **6.9 MB** |
| **blood-search** *(it, compact)* | 1764 ms | **0.2 ms** | **5.3 KB** | 10.8 | **6.9 MB** |
| **SearXNG** *(Docker default)* | **286 ms** | 283 ms | 17.4 KB | **17.9** | 97.8 MB |

Quality across 24 real queries is tracked with `python3 bench/eval_quality.py --bin ./blood-search` (host diversity, snippet rate, near-duplicate rate, primary-source ratio, latency).

- **When `blood-search` wins:** Tiny RAM (14x smaller than Docker SearXNG), 3x smaller agent payloads, instant 0.2 ms cached repeats, `fetch --find` for huge docs/PDFs, and zero-key developer/paper/code lookups.
- **When it doesn't:** A full SearXNG install crawls more cold open-web hosts; paid neural APIs (Exa/Brave) still win broad consumer or SaaS vendor-doc queries once Exa's free rate limit trips.

## Limitations

- **Pre-alpha ecosystem:** Blood `0.0.26` is young; APIs and toolchain behavior can change between releases. Pin `toolchain: "0.0.26"` in `package.blood` and re-test upgrades.
- **Public upstreams, no SLA:** All 28 keyless sources and FxTwitter/oEmbed are third-party free endpoints. They can rate-limit, change shape, or disappear; circuit breakers and Wayback fallback reduce impact but cannot guarantee coverage.
- **Exa free tier:** Exa MCP is rate-limited without a key and automatically cools down for 60 s, falling back to the keyless sources.
- **Cold latency:** Parallel fan-out is slower cold than a local SearXNG cache (see Benchmarks); repeated queries hit the 0.2 ms cache and hydration can be disabled with `--no-hydrate`.
- **X/Twitter scope:** Only public status URLs are supported (no profiles, timelines, search, DMs, or protected accounts). Output depends on FxTwitter or oEmbed availability and omits media bytes.
- **No daemon auth or TLS:** `serve` accepts loopback connections only; it has no authentication, TLS, or multi-tenant isolation. Do not expose it to the public internet.
- **Local state:** Cache and circuit-breaker files live under `~/.cache/blood-search`; clear them or set `BLOOD_SEARCH_NO_CACHE=1` if results look stale.
- **Fetch constraints:** Requires `curl`, plus `getent`/`dscacheutil` for DNS checks; PDFs need `pdftotext`. Private, loopback and reserved IPs are blocked by design.
- **Ranking heuristics:** Dedup, slop downranking and host caps are tuned for developer/agent queries and can drop useful duplicate-host pages; `--limit` is capped at 40.

## Development & License

MIT License, 2026 Luka Kukec. See [LICENSE](LICENSE).

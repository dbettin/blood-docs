# Transfusion - An Inference Endpoint Manager in Blood

## Project Description

Transfusion is an experimental project in the style of [llama-swap](https://github.com/mostlygeek/llama-swap) that
facilitates hosting and hot loading/unloading of local inference models behind a single HTTP endpoint. It
supervises [llama.cpp](https://github.com/ggml-org/llama.cpp)'s `llama-server` directly (including native GGUF header inspection for weight and KV-cache sizing), and also supports arbitrary HTTP inference
provider services (tested with [Inkspren](https://github.com/KirinDave/inkspren)).

Transfusion should be considered experimental, as it is written in
[Blood](https://github.com/anomalyco/blood), which is itself pre-alpha and experimental.

### Highlights

- **Hardware & external VRAM/UMA budgeting**: Probes live GPU memory via AMD DRM sysfs (GTT + VRAM for unified-memory hosts like Strix Halo) or `nvidia-smi` for discrete NVIDIA GPUs, subtracting non-Transfusion GPU usage (`external_mib`) so models co-reside when headroom allows and evict cleanly by `(priority, LRU)` when memory is tight.
- **Stream-safe lifecycle**: Coalesces concurrent cold starts, never evicts or TTL-expires a model with active in-flight streams, isolates child backends in their own process group (`own_group`), and supports an optional operator `hold_file` that pauses cold loads (`HTTP 503`) while letting already-loaded models keep serving.
- **Bidirectional OpenAI ↔ Anthropic translation**: Accepts both OpenAI (`/v1/chat/completions`) and Anthropic Messages (`/v1/messages`) requests against *any* configured backend — including multimodal vision (`image` ↔ `image_url`), tool calls, reasoning/thinking blocks (`reasoning_content` ↔ `thinking` / `thinking_delta`), request parameter stripping (`strip_params`), and incremental SSE streaming.
- **Programmatic interrogation & realtime SSE**: Explicit desired-vs-actual model state, post-load observed VRAM deltas, TTFT/token analytics, and a live SSE telemetry stream for external dashboards or CLI inspection.
- **Event-driven accept loop**: Uses `epoll` (Linux) / `kqueue` (macOS) over both the listening socket and `signalfd` for sub-millisecond accept latency, zero idle wakeups, and clean `SIGINT`/`SIGTERM` draining.

## Getting Started

### Prerequisites

- **Linux** (`x86_64` or `arm64`, glibc 2.27+, Clang 16+) or **macOS** (`arm64`, Xcode Command Line Tools)
- The [Blood](https://github.com/anomalyco/blood) compiler toolchain:

```sh
curl -fsSLO https://github.com/anomalyco/blood/raw/HEAD/tools/install/install.sh && sh install.sh
export PATH="$HOME/.blood/bin:$PATH"
```

### Build & Test

```sh
blood check
blood test --release
blood build transfusion.main -o ./transfusion
```

*(Note: on some Linux distributions using newer Clang with GNU `ld` rather than `lld`, Blood's default `--dev` native linker may report a TLS section mismatch against the prebuilt `std-archive`; `--release`, `blood build`, and `blood test --engine vm` work cleanly.)*

To run the end-to-end integration test suite (spawns local mock OpenAI and Anthropic backends and verifies co-residence, VRAM eviction, vision/thinking SSE translation, analytics, and SSE events):

```sh
python3 scripts/e2e_test.py
```

### Configuration

Transfusion uses TOML with reusable `[backends.<name>]` presets and high-level `[models.<id>]` declarations. Starting-point configs are included in [`examples/`](examples/):

- [`examples/amd-uma-128gb.toml`](examples/amd-uma-128gb.toml) — AMD unified-memory host (co-residing a pinned Anthropic Messages backend alongside a `llama-server` vision model)
- [`examples/nvidia-24gb.toml`](examples/nvidia-24gb.toml) — 24 GB discrete NVIDIA GPU workstation with live `nvidia-smi` external VRAM tracking

If you already have a `llama-swap` YAML config, you can import it directly (or pass `.yaml` straight to `serve`/`check`):

```sh
./transfusion import-yaml /path/to/llama-swap-config.yaml --out transfusion.toml
```

## Example Invocation

Validate a config against live hardware memory and local `.gguf` headers before serving:

```sh
./transfusion check --config transfusion.toml
```

Inspect a single `.gguf` file's architecture, tensor footprint, and estimated KV cache:

```sh
./transfusion inspect /path/to/model.gguf --ctx 131072 --kv-quant f16
```

Start the proxy server:

```sh
./transfusion serve --config transfusion.toml --listen 127.0.0.1:8080
```

Call any configured model via **Anthropic Messages** (`/v1/messages`) or **OpenAI Chat Completions** (`/v1/chat/completions`) — Transfusion handles cold loading, protocol translation, and SSE streaming transparently:

```sh
# Anthropic Messages API (works even if the target backend speaks OpenAI)
curl -N http://127.0.0.1:8080/v1/messages \
  -H 'Content-Type: application/json' \
  -d '{
    "model": "vision-chat",
    "max_tokens": 256,
    "stream": true,
    "messages": [{"role": "user", "content": "Hello!"}]
  }'

# OpenAI Chat Completions API (works even if the target backend speaks Anthropic)
curl -N http://127.0.0.1:8080/v1/chat/completions \
  -H 'Content-Type: application/json' \
  -d '{
    "model": "primary-chat",
    "max_tokens": 256,
    "stream": true,
    "messages": [{"role": "user", "content": "Hello!"}]
  }'
```

## Live Serving Analytics

Transfusion exposes structured JSON and SSE interrogation endpoints (strictly metadata and performance telemetry — no prompts or completions are recorded) alongside built-in CLI commands.

### HTTP Endpoints

| Endpoint | Purpose |
| :--- | :--- |
| `GET /health` | Liveness check (`200 OK`) |
| `GET /running` | `llama-swap`-compatible list of currently loaded/starting models (`{"running": [...]}`) |
| `GET /v1/models` | Unified model catalog compatible with OpenAI and Anthropic clients |
| `GET /v1/transfusion/status` | Full `schema_version: 1` snapshot: live hardware/external VRAM breakdown, lifetime totals, explicit `desired_models`, `loaded_models` (with configured `vram_mib` and post-load observed `measured_vram_mib`), per-model `desired`/`actual`/`in_sync` reconciliation table, and recent evictions |
| `GET /v1/transfusion/analytics?limit=50` | Per-model lifetime rollups (`cold_loads`, `avg_load_ms`, `avg_ttft_ms`, `avg_tok_per_sec`, token counts, evictions) plus a bounded 128-entry recent request ledger (`seq`, protocols, `translated`, `stream`, HTTP status, `duration_ms`, `ttft_ms`, token counts, `tok_per_sec`) |
| `GET /v1/transfusion/events` | Realtime SSE stream (`Last-Event-ID` and `?since=SEQ` replay supported). Emits an immediate `snapshot` followed by live `model_loading`, `model_ready`, `model_unloaded`, `model_crashed`, `request_started`, `request_completed`, and 2.5 s `heartbeat` frames |
| `POST /v1/transfusion/unload/<model>` | Operator unload (returns `409` if streams are active unless `?force=true` is passed) |

### Explicit Desired vs Actual State

Because event streams alone can drift if a watcher reconnects or misses transitions, both `GET /v1/transfusion/status` and the initial SSE `snapshot` explicitly report what Transfusion believes **should** be loaded (`desired_models` and per-model `desired` / `desired_reason` / `actual` / `in_sync`):

- A `pinned = true` model reports `desired: "resident"` (`desired_reason: "pinned"`) even before its first cold load (`actual: "cold"`, `in_sync: false`), flipping to `in_sync: true` once `actual: "ready"`.
- Dynamically loaded models report `desired: "resident"` (`"active_requests"` or `"loaded"`) while resident, and `desired: "unloaded"` (`"cold"`) once evicted or idle-expired.

### CLI Interrogation

```sh
# Human-readable status with desired vs actual model state (add --json for raw output)
./transfusion status --url http://127.0.0.1:8080

# Per-model rollups and recent request ledger (add --json for raw output)
./transfusion analytics --url http://127.0.0.1:8080 --limit 20

# Live SSE event tail
./transfusion events --url http://127.0.0.1:8080
```

Example `transfusion status` output:

```text
Transfusion (http://127.0.0.1:8080)  uptime=3s  loads=open  event_seq=4
  Memory (amd-sysfs:card1): 128448 MiB total · managed=19000 · external=7359 · reserve=12288 · available=89801 MiB
  Totals: active=0 · requests=1 (translated=1) · completion_tokens=48 · evictions=0
  Models (desired vs actual):
    - primary-chat [anthropic]  desired=resident(pinned)  actual=ready [sync]  vram=19000MiB observed=12026MiB  active=0  reqs=1
    - vision-chat [openai]  desired=unloaded(cold)  actual=cold [sync]  vram=20538MiB  active=0  reqs=0
```

## Security Note

Transfusion binds to `127.0.0.1` by default and does not implement authentication or TLS termination. If you expose it beyond localhost, place it behind a trusted VPN or authenticating reverse proxy.

## License

[MIT](LICENSE)


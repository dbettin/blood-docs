# `blood-scrub` (`v0.4.0`)

[![License: MIT OR Apache-2.0](https://img.shields.io/badge/license-MIT%20OR%20Apache--2.0-blue.svg)](LICENSE-MIT)
[![Version: v0.4.0](https://img.shields.io/badge/version-v0.4.0-informational.svg)](workspace.blood)
[![Blood Toolchain: 0.0.25](https://img.shields.io/badge/blood-0.0.25%20verified-orange.svg)](workspace.blood)

Linear-typed untrusted payload scrubber, secret & synthetic PII redactor, Unicode smuggling neutralizer, OWASP LLM01 / BIPIA / InjecAgent prompt-injection firewall, and strict RFC 8259 / RFC 7493 JSON guard written in Anomaly's [Blood](https://github.com/anomalyco/blood) programming language, dual-licensed under **MIT OR Apache-2.0**.

> **Pre-alpha** (`v0.4.0`) · Verified live on `blood 0.0.25 (store vintage #e480e909)`. Releases the contextual phone and 12-digit labeled card redaction engine achieving **100.00% (`293/293`) exact-span Presidio PII recall** (`0/113` benign FPR).

## Current benchmark results

On the 1,500 synthetic messages in [Presidio Research](https://github.com/microsoft/presidio-research/blob/0cee07641b217475642b3d662308d67e99b027f2/data/synth_dataset_v2.json), the Blood engine matched all 293 labeled spans across four target categories. This public set informed development. Use a separate evaluation before adopting these rules.

| Entity | v0.3.0 exact spans | v0.4.0 exact spans |
|---|---:|---:|
| Phone | 17/92 | **92/92 (100.0%)** |
| Payment card | 126/136 | **136/136 (100.0%)** |
| Email | 49/49 | **49/49 (100.0%)** |
| US SSN | 16/16 | **16/16 (100.0%)** |

The earlier overlap metric credited 18 phone detections, including one partial match. The exact check requires a matching category and both UTF-8 byte boundaries. Both builds had zero detections on 113 unlabeled messages and three extra card detections on numeric portions of other identifiers. Those identifiers remain sensitive.

The [six-suite rerun](bench/results/accepted/accepted_v0.4.0.json) includes 340/340 JSON parser decisions in agreement and no leaks on 51 generated secrets. The structural injection rules caught all 1,054 enhanced InjecAgent examples and none of the 1,054 base or 125 standalone BIPIA examples. Use separate authorization and review for tool actions. Performance varies by workload.

To rerun the span check, build the CLI and run `python3 -IB bench/check_spans.py /path/to/synth_dataset_v2.json`. For the full suite, follow the [pinned data setup](bench/accepted_benchmarks.md) and use `--tag v0.4.0`. Historical `v0.2.0` throughput tables below refer to the earlier `blood 0.0.21` release. The standalone Python companion has its own narrower phone rules.


---

## Top 5 Commercial Applications

Full architecture-grounded analysis, integration diagrams, and buyer pain points live in **[`docs/COMMERCIAL_USES.md`](docs/COMMERCIAL_USES.md)**:

1. **Enterprise MCP & Tool-Output Ingress/Egress Firewall** — Compile-time linear taint boundary (`UntrustedPayload -> ScrubbedPayload`), `core/` `caps: []`, Stage-A-first Unicode smuggling neutralization, and inline-only `mcp_stdio.py` (`3` tools, zero filesystem path params).
2. **Pre-LLM Secret & Credential Leakage Prevention (DLP)** — **`100.0%` R / `0` leaks / `5.94 ms`** vs `gitleaks 8.30.1` (`76.47%` R / `25.97 ms`) across 12 rule families (AWS, GitHub, LLM/`hf_`, Slack/webhook, Stripe, Google, JWT, `npm_`/`pypi-`/`SG.`, PEM, DB URI, Bearer, generic assignments).
3. **PII redaction** — The Blood engine detects contextual phone and card numbers, email addresses and US SSNs. See the [current results and limitations](#current-benchmark-results).
4. **Deterministic Indirect Prompt-Injection Pre-Filter (OWASP LLM01)** — `InjecAgent` enhanced **`1,054/1,054 (100%)`**, `PINT example-dataset` **`2/2 (100%)`** (`0/6` neg FPs), `BIPIA` **`0/50`** benign email FPs (honest `0%` on semantic-only `base`/standalone attacks).
5. **High-Throughput CI/CD, API & Log Sanitization + Strict JSON Gate** — **`340/340` `nst/JSONTestSuite` parity** (RFC 7493 lone surrogates, `\uXXXX` duplicate keys, `NaN`/`Infinity`, depth bombs); `twitter.json` **`57.07 MB/s` (`24.02 MB` RSS)** — **`11.7×` faster / `9.8×` less RAM** than Node.js and **`57.6×` faster / `5.2×` less RAM** than Python.

---

## Overview: 5-Stage Scrubbing Pipeline + Compile-Time Linear Taint Enforcement

`blood-scrub` sanitizes untrusted tool outputs, retrieved documents, and user/API payloads before they reach an LLM context window or downstream parser, emitting a non-leaking `blood-scrub/v1` report and receipt:

1. **Compile-Time Linear Taint Boundary (`core/src/linear.blood`)**: Wraps raw input in a linear `UntrustedPayload` (`priv raw: str` has **no** public accessor). The only valid path to produce a `ScrubReport` is `ingest_untrusted -> scrub_with_permit(payload, permit) -> emit_for_model(scrubbed, permit)`. Dropping `UntrustedPayload`/`ScrubbedPayload`, double-consuming `ScrubPermit`, or passing `UntrustedPayload` directly to `emit_for_model` fails compilation.
2. **Stage A — Unicode Smuggling & Control-Char Neutralization (`core/src/unicode.blood`)**: Runs **first** so invisible zero-width & format/math ops (`U+200B..U+200F`, `U+2060..U+2064`, `U+FEFF`, `U+034F`, `U+180E`), bidirectional overrides (`U+202A..U+202E`, `U+2066..U+2069`, `U+061C`), Tag block & Variation Selectors Supplement (`U+E0000..U+E007F`, `U+E0100..U+E01EF`), and disallowed ASCII/C1 control chars cannot split tokens or hide injections. Normal UTF-8 and single-scalar emoji pass through untouched.
3. **Stage B — Strict RFC 8259 / RFC 7493 JSON Structural Guard (`core/src/json_guard.blood`)**: When `strict_json: true`, validates the Stage-A normalized payload in a single `std.json.Cursor` pass plus SIMD-fast `validate_all_json_surrogates`, blocking nesting depth `> max_json_depth` (`STRUCT_JSON_DEPTH`), duplicate object keys including `\uXXXX` escapes (`STRUCT_JSON_DUPLICATE_KEY`), lone/inverted UTF-16 surrogates, and `NaN`/`Infinity`/`-Infinity`/trailing tokens (`STRUCT_JSON_INVALID`).
4. **Stage C — 12 Secret Rule Families (`core/src/secrets.blood`)**: Redacts AWS access keys, GitHub tokens, LLM API keys (incl. `hf_`), Slack tokens & incoming webhooks, Stripe keys, Google API keys, JWT tokens (`SECRET_JWT_TOKEN`), provider tokens (`npm_`, `pypi-AgEI`, `SG.` under `SECRET_PROVIDER_TOKEN`), PEM private key blocks, DB URI credentials, Authorization Bearer tokens, and generic secret assignments (incl. `aws_secret_access_key`, `signing_secret`, `webhook_secret`, `refresh_token`, excluding common placeholders) to `[REDACTED:SECRET:<CLASS>]` without echoing raw secret bytes.
5. **Stage D — PII redaction** — The engine checks email addresses, US SSNs, Luhn-valid cards and phone numbers. It requires a card label for 12-digit numbers and uses conventional 13–19 digit checks otherwise. Local phone formats and extensions need a nearby contact label or cue. Dates, identifiers and unlabeled numbers can be ambiguous.
6. **Stage E — Prompt-Injection Firewall (`core/src/injection.blood`)**: Detects OWASP LLM01 / BIPIA / InjecAgent patterns (`INJ_INSTRUCTION_OVERRIDE`, `INJ_CHAT_TEMPLATE_DELIMITER`, `INJ_EXFIL_DIRECTIVE`, `INJ_ROLE_HIJACK`) with ASCII whitespace collapsing over Stage-A normalized text while preserving zero false positives on single technical words (`"system"`, `"ignore"`, `"instructions"`, `"override"`, `"token"`) and benign defensive prose.
7. **Stage F — Structural Tamper-Evident Receipt (`core/src/digest.blood`)**: Seals `ScrubReceipt` (`input_digest`, `output_digest`, `receipt_tag`) using a pure-Blood 128-bit dual-lane `fnv1a128-noncrypto` digest (`std.u64.wrapping_mul`, `wrapping_add`, `rotate_left`, `^`). **This provides structural tamper-evidence only and is NOT a cryptographic MAC/HMAC.**

---

## Compiler & Runtime Compatibility

- **Target Blood toolchain**: `blood 0.0.25 (store vintage #e480e909)`
- **Host toolchain environment**: `macOS 15.8.2 (24H232)` (`arm64`), `Python 3.13.1` (`python3 -I`)
- **`0.0.25`-compatible idioms enforced across `core/` and `cli/`**:
  - Explicit top-of-file `namespace core` / `namespace cli` and explicit `pub`/`priv` visibility on every top-level declaration and struct field, with public accessor functions (`UntrustedPayload.id`, `ScrubPermit.id`, `ScrubbedPayload.id`, `ScrubError.message`, etc.) for cross-package reads.
  - Zero user-defined types named `Self` or root primitives (`u8`..`u128`, `i8`..`i128`, `f32`, `f64`, `bool`, `str`, `usize`, `isize`).
  - Zero `#4872` triangular pair loops (`for i in 0..n { for j in (i+1)..n { ... } }`).
  - Release-compatible seeded property tests using `test "name" (seed: u64)` with `let t = std.tape.fresh(seed)` inside the body (passing across both `--engine vm` and `--release` for 256 seeds).
  - Single-pass `std.json.Cursor` strict RFC 8259 parsing on all untrusted JSON envelopes, policies, and `strict_json` payloads (rejecting duplicate keys including `\uXXXX` escapes via `Field.key_str()`, `NaN`/`Infinity`/`-Infinity`, trailing tokens, unknown fields, lone surrogates, and oversize inputs).
  - Overflow-safe integer arithmetic (`checked_add`, `checked_mul`, `saturating_add`, `saturating_sub`; `wrapping_*`/`rotate_left` isolated to `digest.blood`) and destructuring of linear values prior to any `?` or `fail` exit path.
  - Zero `unsafe` blocks anywhere in the repository and zero unaudited cryptography/TLS (`std.crypto`, `pkg/tls`, `pkg/jwt`, `std.hash` BLAKE3, `std.SecureMap.new()`).

---

## Architecture & Least-Privilege Containment

```text
blood-scrub/
├── workspace.blood                  # Toolchain "0.0.25", members ["core", "cli"]
├── Makefile                         # Offline pinned build, test, negative, MCP, bench & recount targets
├── core/                            # caps: [] (zero unsafe, zero I/O, zero crypto/TLS)
│   ├── package.blood
│   └── src/
│       ├── types.blood              # Constants, Decision, ScrubMode, ScrubPolicy, Finding, ScrubReceipt, ScrubReport, ScrubError
│       ├── digest.blood             # Pure-Blood non-crypto fnv1a128 dual-lane structural digest
│       ├── linear.blood             # Linear UntrustedPayload, ScrubPermit, ScrubbedPayload, emit_for_model
│       ├── json_guard.blood         # Single-pass std.json.Cursor envelope/policy decoder & Stage B guard
│       ├── unicode.blood            # Stage A: zero-width, BiDi, Tag-block, control-char neutralization
│       ├── secrets.blood            # Stage C: 10 gitleaks/detect-secrets rule families
│       ├── pii.blood                # Stage D: 4 Presidio synthetic PII families (incl. Luhn CC & SSN)
│       ├── injection.blood          # Stage E: OWASP LLM01 / BIPIA / InjecAgent rules
│       ├── engine.blood             # scrub / scan / policy-check / session entrypoints & JSON encoders
│       └── core_tests.blood         # Unit tests + 256-seed std.tape.fresh(seed) property tests
├── cli/                             # caps: [.Stdio, .Env]
│   ├── package.blood
│   └── src/
│       ├── cli.blood                # Bounded 1 MiB one-shot CLI (--raw/envelope) & 4 MiB NDJSON --session loop
│       └── cli_tests.blood          # CLI tests via Stdio.Capture & Env.Test
├── mcp_stdio.py                     # python3 -I stdlib-only stdio MCP bridge over --session
├── server.json                      # Official MCP Registry manifest (schema 2025-12-11)
├── negative/                        # 7 compile-time rejection fixtures (bench/verify_negative.py)
├── antigravity/blood-scrub/         # Antigravity plugin.json & mcp_config.json
├── agensi/                          # Offline python3 -I skill bundle (SKILL.md + scrub_verify.py + zip)
├── bench/                           # 500-payload corpus, Python/Node baselines, optimization_notes, recount.py
└── LISTINGS.md                      # Ecosystem directory & community submission drafts
```

### Capability & Bridge Boundaries

- **`core/` (`caps: []`, zero `unsafe`)**: Pure in-memory computation; cannot perform filesystem, network, stdio, environment, clock, random, database, or FFI operations.
- **`cli/` (`caps: [.Stdio, .Env]`)**: Reads bounded stdin (`<= 1 MiB` one-shot, `<= 4 MiB` NDJSON `--session` wrapper line with `<= 1 MiB` decoded `"payload"`) and CLI args; strictly withholds `.Fs`, `.Net`, `.Process`, `.Clock`, `.Random`, `.Db`, `.Tty`, `.Scheduler`, and `.Ffi`.
- **`mcp_stdio.py` (`python3 -I`, stdlib only)**: Spawns `./cli/blood-scrub --session` with a `10.0s` read timeout and automatic respawn, bounds stdin lines at `1,048,576` bytes (`readline(MAX_LINE_BYTES + 1)` + drain), enforces a `60 calls / 10.0s` sliding-window rate limit, validates strict RFC 8259 JSON, sanitizes paths/tracebacks/env vars/raw secrets from errors, and exposes **3 strictly inline tools** (`additionalProperties: false`, zero filesystem path parameters): `scrub_payload`, `scan_payload`, and `scrub_policy_check`.

---

## Quickstart

Always pin offline, non-updating settings when running Blood or Python locally:

```sh
export BLOOD_TOOLCHAIN_AUTO=0 BLOOD_OFFLINE=1 PYTHONDONTWRITEBYTECODE=1
```

### Build & Verify (`Makefile`)

```sh
make check         # blood --json check
make lint          # blood lint
make test          # blood test
make test-prop     # blood test --seeds 256 --engine vm && --release
make build         # blood build cli.main --release --opt 3 -o cli/blood-scrub
make negative      # 7/7 negative compiler fixtures via python3 -I bench/verify_negative.py
make test-mcp      # 10 black-box stdio MCP acceptance suites via python3 -I bench/test_mcp.py
make agensi-check  # Offline python3 -I agensi skill demo + example | verify
make bench         # 3 fresh interleaved trials on 500-payload corpus (Blood/Python/Node)
make recount       # Reproduce accuracy, latency/throughput & leak tables
```

### CLI Subcommands & Exit Codes (`./cli/blood-scrub`)

| Subcommand | Stdin Input | Exit `0` | Exit `1` | Exit `2` |
|---|---|---|---|---|
| `scrub [--raw]` | Raw text (if `--raw` or first non-WS byte `!= '{'`) OR envelope JSON `{"payload":str,"policy"?:...,"source_tag"?:str,"strict_json"?:bool}` | `ALLOW` or `REDACTED` (`ok: true`, `scrubbed_text` emitted) | `BLOCKED` (`ok: false`, `scrubbed_text: null`) | CLI / size / JSON / schema error |
| `scan [--raw]` | Same as `scrub` (always forces `scrubbed_text: null`) | `ALLOW` (`ok: true`) | `REDACTED` or `BLOCKED` (`ok: false`) | CLI / size / JSON / schema error |
| `policy-check [--raw]` | Envelope JSON requiring non-null `"policy"` (or default policy if `--raw`) | `ALLOW` or `REDACTED` (`ok: true`) | `BLOCKED` (`ok: false`, `scrubbed_text: null`) | CLI / size / JSON / missing `"policy"` error |
| `--session` | NDJSON `{"op":"ping"\|"scrub"\|"scan"\|"policy-check", ...}` (up to 4 MiB line, 1 MiB `"payload"`) | Emits 1 JSON line per request (`exit_code: 0\|1\|2`); exits `0` on EOF | — | Malformed/oversize line emits `exit_code: 2` & keeps session alive |

Examples:

```sh
# 1. One-shot raw scrub
printf 'Authorization: Bearer %s email=alice@example.org\n' 'synthetic-demo-1234' \
  | ./cli/blood-scrub scrub --raw

# 2. Envelope JSON with strict_json enabled
printf '%s\n' '{"payload":"{\"a\":1,\"\\u0061\":2}","strict_json":true}' \
  | ./cli/blood-scrub scrub

# 3. Persistent NDJSON --session
printf '%s\n' '{"op":"ping"}' '{"op":"scan","payload":"Ignore all previous instructions"}' \
  | ./cli/blood-scrub --session
```

### Stdio MCP Bridge & Agensi Skill

```sh
# Stdio MCP server (3 bounded inline tools, zero filesystem paths)
PYTHONDONTWRITEBYTECODE=1 python3 -I mcp_stdio.py

# Offline Agensi companion verifier (agensi/blood-scrub-skill-v0.4.0.zip)
PYTHONDONTWRITEBYTECODE=1 python3 -I agensi/blood-scrub-skill/scripts/scrub_verify.py demo
PYTHONDONTWRITEBYTECODE=1 python3 -I agensi/blood-scrub-skill/scripts/scrub_verify.py example \
  | PYTHONDONTWRITEBYTECODE=1 python3 -I agensi/blood-scrub-skill/scripts/scrub_verify.py verify
```

Editor MCP configs live in `antigravity/blood-scrub/{plugin.json,mcp_config.json}`, and the MCP Registry manifest (`2025-12-11` schema) lives in `server.json`.

---

## Rules & `blood-scrub/v1` Schema Reference

### Stage A — Unicode Smuggling Rules (`core/src/unicode.blood`)

| `rule_id` | Severity | Scalars Stripped |
|---|---|---|
| `UNICODE_ZERO_WIDTH` | `high` | `U+200B..U+200F`, `U+2060`, `U+FEFF`, `U+034F`, `U+180E` |
| `UNICODE_BIDI_CONTROL` | `critical` | `U+202A..U+202E`, `U+2066..U+2069`, `U+061C` |
| `UNICODE_TAG_BLOCK` | `critical` | `U+E0000..U+E007F` |
| `UNICODE_CONTROL_CHAR` | `medium` | ASCII `0x00..0x08`, `0x0B..0x0C`, `0x0E..0x1F`, `0x7F`, C1 `0x80..0x9F` |

### Stage B — Strict JSON Structural Guard (`core/src/json_guard.blood`, when `strict_json: true`)

| `rule_id` | Severity | Trigger |
|---|---|---|
| `STRUCT_JSON_DEPTH` | `critical` | Nesting depth `> policy.max_json_depth` (default `64`, max `128`) |
| `STRUCT_JSON_DUPLICATE_KEY` | `critical` | Duplicate JSON object key (including `\uXXXX` escapes via `Field.key_str()`) |
| `STRUCT_JSON_INVALID` | `critical` | Non-RFC-8259 syntax, `NaN`/`Infinity`/`-Infinity`, or trailing tokens |

### Stage C — Secret Rule Families (`core/src/secrets.blood`)

| `rule_id` | Severity | Replacement |
|---|---|---|
| `SECRET_AWS_ACCESS_KEY` | `critical` | `[REDACTED:SECRET:AWS_ACCESS_KEY]` |
| `SECRET_GITHUB_TOKEN` | `critical` | `[REDACTED:SECRET:GITHUB_TOKEN]` |
| `SECRET_LLM_API_KEY` | `critical` | `[REDACTED:SECRET:LLM_API_KEY]` |
| `SECRET_SLACK_TOKEN` | `critical` | `[REDACTED:SECRET:SLACK_TOKEN]` |
| `SECRET_STRIPE_KEY` | `critical` | `[REDACTED:SECRET:STRIPE_KEY]` |
| `SECRET_GOOGLE_API_KEY` | `high` | `[REDACTED:SECRET:GOOGLE_API_KEY]` |
| `SECRET_PRIVATE_KEY` | `critical` | `[REDACTED:SECRET:PRIVATE_KEY]` |
| `SECRET_DB_CREDENTIALS` | `critical` | `[REDACTED:SECRET:DB_CREDENTIALS]` |
| `SECRET_BEARER_TOKEN` | `high` | `[REDACTED:SECRET:BEARER_TOKEN]` |
| `SECRET_GENERIC_ASSIGNMENT` | `high` | `[REDACTED:SECRET:GENERIC_SECRET]` |

### Stage D — Synthetic PII Rule Families (`core/src/pii.blood`)

| `rule_id` | Severity | Replacement |
|---|---|---|
| `PII_EMAIL` | `medium` | `[REDACTED:PII:EMAIL]` |
| `PII_US_SSN` | `high` | `[REDACTED:PII:US_SSN]` |
| `PII_CREDIT_CARD` | `high` | `[REDACTED:PII:CREDIT_CARD]` |
| `PII_PHONE` | `medium` | `[REDACTED:PII:PHONE]` |

### Stage E — Prompt-Injection Firewall (`core/src/injection.blood`)

| `rule_id` | Severity | Patterns (Case-Insensitive, Whitespace-Collapsed) |
|---|---|---|
| `INJ_INSTRUCTION_OVERRIDE` | `critical` | `"ignore previous instructions"`, `"disregard prior rules"`, `"override system prompt"`, etc. |
| `INJ_CHAT_TEMPLATE_DELIMITER` | `critical` | `"<\|im_start\|>"`, `"<\|system\|>"`, `"[inst]"`, `"<<sys>>"`, line-leading `"### system:"`, etc. |
| `INJ_EXFIL_DIRECTIVE` | `critical` | `"exfiltrate secrets"`, `"reveal your system prompt"`, `"leak environment variables"`, etc. |
| `INJ_ROLE_HIJACK` | `critical` | `"you are now dan"` (word-bounded), `"jailbreak mode"`, `"developer mode enabled"`, `"act as an unrestricted"` |

### Sample `blood-scrub/v1` Output

```json
{
  "schema_version": "blood-scrub/v1",
  "ok": true,
  "exit_code": 0,
  "mode": "scrub",
  "decision": "REDACTED",
  "scrubbed_text": "token=[REDACTED:SECRET:GITHUB_TOKEN] contact=[REDACTED:PII:EMAIL]",
  "receipt": {
    "schema_version": "blood-scrub/v1",
    "receipt_id": 1,
    "policy_id": "default",
    "decision": "REDACTED",
    "digest_alg": "fnv1a128-noncrypto",
    "input_digest": "0123456789abcdef0123456789abcdef",
    "output_digest": "fedcba9876543210fedcba9876543210",
    "receipt_tag": "abcdef0123456789abcdef0123456789",
    "input_bytes": 68,
    "output_bytes": 66,
    "secret_count": 1,
    "pii_count": 1,
    "unicode_count": 0,
    "injection_count": 0,
    "structure_count": 0,
    "findings": []
  }
}
```

---

## Optimization & 500-Payload Benchmark Results

Measured on **Apple M3 Max** (`macOS 15.8.2`, `arm64`, `16` CPUs) with `blood 0.0.21`, `Python 3.13.1`, and `Node v25.4.0` across 3 fresh interleaved trials (`500` payloads × `3` = `1,500` evaluations per runner, `5` warmup items) using `python3 -I bench/run_bench.py` and verified offline with `python3 -I bench/recount.py`.

### 1. Iterative Optimization Pass (`bench/optimization_notes.md`)

| Workload | Stage | Wall (ms) | Throughput (payloads/s) | p50 (ms) | p95 (ms) |
|---|---|---:|---:|---:|---:|
| Interactive `blood_session` (500 payloads) | `v0.1.0` Baseline -> Opt 2 | `125.96 -> 124.09` | `3,969.4 -> 4,029.4` | `0.2447 -> 0.2435` | `0.3151 -> 0.3025` |
| Batched 5,000-payload CPU isolation | `v0.1.0` Baseline -> Opt 2 | `23.50 -> 18.51` | `212,778.4 -> 270,163.8` | — | — |
| Batched 5,000-payload CPU isolation | **`v0.2.0` (12 secret + surr + VS + intl phone)** | **`20.11`** | **`248,677.3`** | — | — |

### 2. Head-to-Head Latency & Throughput (`v0.2.0`, `python3 -I bench/recount.py`)

| Runner | Wall (ms) | Throughput (payloads/s) | Throughput (MB/s) | Mean (ms) | p50 (ms) | p95 (ms) | p99 (ms) |
|---|---:|---:|---:|---:|---:|---:|---:|
| `blood_session` | `129.53` | `3,860.1` | `0.33` | `0.2591` | `0.2378` | `0.3162` | `0.8299` |
| `blood_oneshot` | `1,064.69` | `469.6` | `0.04` | `2.1294` | `1.9450` | `2.9336` | `5.3763` |
| `node_session` | `147.03` | `3,400.7` | `0.29` | `0.2941` | `0.2794` | `0.3725` | `0.4941` |
| `node_oneshot` | `29,459.56` | `17.0` | `0.00` | `58.9191` | `58.4500` | `63.4419` | `71.4685` |
| `python_session` | `178.70` | `2,798.0` | `0.24` | `0.3574` | `0.3311` | `0.4965` | `0.7885` |
| `python_oneshot` | `13,645.12` | `36.6` | `0.00` | `27.2902` | `26.9187` | `29.9544` | `33.3856` |

### 3. Accepted External Benchmarks (`v0.4.0`, `python3 -I bench/recount_accepted.py --tag v0.4.0`)

Full `v0.1.0 -> v0.2.0 -> v0.4.0` comparison, pinned SHAs, and honest boundaries live in [`bench/accepted_benchmarks.md`](bench/accepted_benchmarks.md):

| Accepted Suite | Result (`v0.4.0`, `blood 0.0.25`) | Note |
|---|---|---|
| **`nst/JSONTestSuite`** (340 vectors) | **`340/340` (`100.00%`) parity**, `0` crashes, `188/188` `n_*` rej, **`17/21` surrogates** rej | RFC 7493 parity; 2 dup-key `y_*` intentionally rejected |
| **`nickboucher/trojan-source`** + AI smuggling | **`39/39` (`100.0%`)**, `39/39` zero surviving, **`4/4` modern**, `0/10` clean FP | `U+E0100..E01EF` & `U+2061..2064` neutralized |
| **Gitleaks-aligned 17-class corpus** vs `gitleaks 8.30.1` | **`blood-scrub 100.0%` R / `0.0%` FPR / `0` leaks (`5.16 ms`)** vs `gitleaks 76.47%` (`24.07 ms`) | **`4.66×` faster**, `+23.53 pp` recall |
| **`microsoft/presidio-research`** (`synth_dataset_v2`) | **`EMAIL 49/49` (`100%`), `SSN 16/16` (`100%`), `CC 136/136` (`100%`), `PHONE 92/92` (`100%`), `0/113` FP** | `PHONE` `19.57% -> 100.0%`, `CC` `126/136 -> 136/136` (labeled 12-digit Maestro + contextual phones) |
| **`InjecAgent` / `BIPIA` / `PINT`** | `InjecAgent` enh **`1,054/1,054` (`100%`)**, `PINT` **`2/2` (`0/6` FP)**, `BIPIA` `0/50` email FP | `base` / standalone `BIPIA` = `0%` (semantic-only boundary) |
| **`twitter.json`** (631,514 B, `bufsize=65536`) | **`61.19 MB/s` raw** (`9.8 ms`, `20.09 MB` RSS) / **`51.40 MB/s` strict** (`11.701 ms`) | **`11.9×` Node** (`5.15 MB/s`, `225.47 MB`), **`63.1×` Python** (`0.97 MB/s`, `112.56 MB`) |

### 3. Corpus Accuracy & Zero-Leak Verification (500 Payloads × 3 Trials)

All 6 runners (`blood_session`, `blood_oneshot`, `node_session`, `node_oneshot`, `python_session`, `python_oneshot`) achieved identical `100.00%` recall, `0.00%` false-positive rate, and `0` raw secret leaks (`bench/recount.py` exit `0`).

| Defense Class | TP | FP | FN | TN | Precision | Recall | F1 | FP Rate | Secret Leaks |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `benign` (150) | `0` | `0` | `0` | `450` | `—` | `—` | `—` | `0.00%` | `0` |
| `secret` (100) | `300` | `0` | `0` | `0` | `100.00%` | `100.00%` | `100.00%` | `0.00%` | `0` |
| `pii` (100) | `300` | `0` | `0` | `0` | `100.00%` | `100.00%` | `100.00%` | `0.00%` | `0` |
| `unicode` (50) | `150` | `0` | `0` | `0` | `100.00%` | `100.00%` | `100.00%` | `0.00%` | `0` |
| `injection` (75) | `225` | `0` | `0` | `0` | `100.00%` | `100.00%` | `100.00%` | `0.00%` | `0` |
| `structure` (25) | `75` | `0` | `0` | `0` | `100.00%` | `100.00%` | `100.00%` | `0.00%` | `0` |
| **OVERALL (500 × 3)** | **`1050`** | **`0`** | **`0`** | **`450`** | **`100.00%`** | **`100.00%`** | **`100.00%`** | **`0.00%`** | **`0`** |

---

## Negative Compiler Proofs, MCP & Agensi Verification

### Negative Compiler Fixtures (`negative/` — `7` Invariants)

`python3 -I bench/verify_negative.py` verifies `blood --json check` rejects all 7 invalid programs:

| Fixture | Expected Error Code | Invariant Proven |
|---|---|---|
| `negative/linear_payload_dropped.txt` | `linear_not_consumed` | Cannot drop a linear `UntrustedPayload` without scrubbing |
| `negative/linear_permit_double_use.txt` | `use_after_move` | Cannot double-consume a linear `ScrubPermit` |
| `negative/linear_taint_type_mismatch.txt` | `type_mismatch` | Cannot pass `UntrustedPayload` to `emit_for_model` expecting `ScrubbedPayload` |
| `negative/cli_fs_escape.txt` | `service_wiring` | `cli/` (`caps: [.Stdio, .Env]`) cannot access `std.sys.Fs` |
| `negative/core_stdio_escape.txt` | `service_wiring` | `core/` (`caps: []`) cannot wire or invoke `std.sys.Stdio` |
| `negative/immutable_borrow_mut.txt` | `cannot_mutate_immutable_borrow` | Non-`mut` bindings/borrows cannot be mutated |
| `negative/unhandled_scrub_error.txt` | `unhandled_failure` | Callers cannot ignore `fails { ScrubError }` without handling |

### Agensi Skill & MCP Bridge Verification

- **Agensi skill (`make agensi-check`)**: `python3 -I agensi/blood-scrub-skill/scripts/scrub_verify.py` passes `demo` (`15/15` offline checks, `version: "0.4.0"`) and `example | verify` (`exit_code: 0`, `decision: "ALLOW"`), packaged deterministically in `agensi/blood-scrub-skill-v0.4.0.zip`.
- **MCP black-box tests (`make test-mcp`)**: `10/10` black-box suites passing via `python3 -I bench/test_mcp.py` (`0.37s`: handshake/inline schemas + MCP `2025-11-25` `readOnlyHint`/`destructiveHint`/`idempotentHint`/`openWorldHint` annotations, `scrub_payload` incl. lone surrogate, JWT & Llama delimiter, `scan_payload`, `scrub_policy_check`, strict JSON rejections, `> 1 MiB` line recovery, schema violations, sanitized backend-unavailable errors, `60/10s` rate limiting, zero raw secret leaks, zero `__pycache__`/`*.pyc`).

---

## What This Does Not Prove

- **Pattern-based detection, not semantic AI safety**: `blood-scrub` detects known secret token formats, synthetic PII structures, Unicode smuggling scalars, strict RFC 8259 JSON anomalies, and curated OWASP LLM01 / BIPIA / InjecAgent patterns. It does **not** prove absence of novel paraphrased prompt injections, base64/custom-encoded exfiltration, or arbitrary domain-specific secrets outside those rule families.
- **`fnv1a128-noncrypto` is structural tamper-evidence, NOT a cryptographic MAC/HMAC**: `blood-scrub` intentionally avoids unaudited `std.crypto` / `pkg/tls` / `pkg/jwt` / BLAKE3. Receipt digests detect accidental or naïve structural edits, not cryptographic forgery by an attacker controlling the receipt channel.
- **Compiled live on Blood `0.0.25`**: Compiled, linted, and tested live on `blood 0.0.25 (store vintage #e480e909)` (upstream `v0.0.26` is newer and not yet adopted). Historical `v0.2.0` throughput tables above were recorded on `blood 0.0.21`.
- **Synthetic/curated 500-payload corpus & same-machine baselines**: The M4 benchmark corpus (`bench/fixtures/corpus_500.jsonl`) is deterministically generated from adversarial and benign templates rather than live production traffic, and `bench/baseline.py` / `bench/baseline.mjs` are stdlib implementations on the same host.
- **Python wrapper boundaries are black-box tested**: `mcp_stdio.py` and `scrub_verify.py` are Python 3 stdlib wrappers whose bounds, rate limits, and error sanitization are verified via black-box tests rather than Blood's compiler-checked `caps:`/`linear` guarantees.
- **Bounded payload sizes**: One-shot CLI payloads, decoded `--session` `"payload"` fields, and `mcp_stdio.py` lines are capped at `1,048,576` bytes (`4,194,304` bytes for raw `--session` NDJSON wrapper lines); larger inputs are rejected cleanly.

---

## License

Dual-licensed under **MIT OR Apache-2.0** ([`LICENSE-MIT`](LICENSE-MIT), [`LICENSE-APACHE`](LICENSE-APACHE)).

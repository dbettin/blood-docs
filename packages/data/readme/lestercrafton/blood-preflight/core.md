# `blood-preflight` (`v0.4.0`)

[![License: MIT OR Apache-2.0](https://img.shields.io/badge/license-MIT%20OR%20Apache--2.0-blue.svg)](LICENSE-MIT)
[![Version: v0.4.0](https://img.shields.io/badge/version-v0.4.0-informational.svg)](workspace.blood)
[![Blood Toolchain: 0.0.25](https://img.shields.io/badge/blood-0.0.25%20verified-orange.svg)](workspace.blood)
[![SARIF: 2.1.0](https://img.shields.io/badge/SARIF-2.1.0-brightgreen.svg)](core/src/sarif.blood)

Static cross-version (`0.0.21 -> 0.0.25`) compatibility checker, **28-rule** cross-language habit & parse-error hint engine, multi-file `package.blood` `caps:`/`deps` auditor (`audit_package`), **OASIS SARIF 2.1.0** emitter, and normalized JSON diagnostic adapter written in Anomaly's [Blood](https://github.com/anomalyco/blood) programming language, dual-licensed under **MIT OR Apache-2.0**.

> **Status**: Pre-alpha (`v0.4.0`). Compiled, linted, and verified live offline against `blood 0.0.25 (store vintage #e480e909)` on `macOS 15.8.2 (24H232)` (`arm64`), and statically benchmarked against **3,565** real `.blood` files from `anomalyco/blood@v0.0.25` (**112.16 MiB**) and Nicolas Seriot's **318-vector** `JSONTestSuite`.

---

## Why `blood-preflight`? Top 5 Economic Value Propositions

Designed so developers, CI pipelines, and AI coding agents immediately understand *why* to call it before or alongside `blood check`:

1. **~1,560× faster pre-compiler error gate (`0.035 ms` vs `54.66 ms` warm `blood --json check`, `1,596×` vs `55.81 ms` warm `blood lint --json`)**  
   Catches **28** recurring foreign-language traps (`9/9` of `anomalyco/blood#5817`, `12/12` zero-ambiguity `#7804` + retired `.copy()`) and **9** `0.0.21 -> 0.0.25` breaks in microseconds — eliminating wasted compiler spawns and costly LLM repair turns.
2. **52.8%–90.3% LLM context-token cost reduction on compiler diagnostics**  
   Strips ANSI escapes and compiler telemetry (`work`, `causes`, `answers`, `head`, `roots`) into compact `blood-preflight/v1` JSON with Blood fix hints and `trap_rule` annotations: **52.84% byte / 52.79% BPE-approx token cut** on synthetic logs, **67.26% byte cut** (`1,622 -> 531 B`) on live broken `blood --json check` output, and **90.31% byte cut** (`1,537 -> 149 B`) on live warm `blood --json check` telemetry — plus zero double-counting on dual v0+v1 `blood lint --json`.
3. **Zero-trust, auto-approvable agent boundary**  
   Compile-time least privilege (`core/` `caps: []`, zero `unsafe`; `cli/` `caps: [.Stdio, .Env]`) + linear `AuditPermit`/`CheckToken` pipeline (proven by **6/6** negative compiler fixtures), **318/318** cross-layer parity on Nicolas Seriot's `JSONTestSuite` (`188/188` `n_*` rejected, `10/10` lone/inverted UTF-16 `i_*` surrogates rejected, duplicate keys rejected), and MCP `2025-11-25` annotations (`readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true`, `openWorldHint: false`) on all **6** inline-only tools.
4. **Automated `0.0.21 -> 0.0.25` migration & multi-file least-privilege `caps:` gate**  
   Flags `OLDEST_CHECKOUT_PIN`, `#4872` triangular pair loops, VM-only `std.Tape` tests, removed `0.0.21` APIs, `Fs` `nlink`, and lint v0/v1 drift. Multi-file `audit_package` unions capability usage across every file in a package — eliminating single-file false positives (`CAPS_OVERBROAD_UNUSED` **`8 -> 0`** across 8 real local Blood packages).
5. **Universal CI, IDE & Agent interoperability**  
   One engine serving native Blood CLI, persistent NDJSON `--session` (**26,174 items/s**, **4.59×** Node / **17.40×** Python on the 500-fixture corpus; **52.6 MiB/s** / **1,672.7 files/s** across 112.16 MiB of real upstream Blood source), **OASIS SARIF 2.1.0** (`sarif` / `preflight_sarif` for GitHub Code Scanning & VS Code), **6** stdio MCP tools (`python3 -I mcp_stdio.py`), and a zero-dependency `python3 -I` Agensi skill (`v0.2.0`).

---

## Recognized Benchmarks (`v0.2.0`)

All recognized benchmark outputs are saved in `bench/results/` and reproducible via `make bench-recognized` and `make bench && make recount`.

### 1. Nicolas Seriot's `nst/JSONTestSuite` (`test_parsing`, 318 Vectors)

| Layer | `y_*` Accepted (Policy) | `n_*` Rejected | `i_*` Rejected / Accepted | Cross-Layer Parity |
|---|---:|---:|---:|---:|
| `v0.1.0` Blood core (`json_guard.blood`) | `93/95` *(2 dup-key rejected)* | `188/188` (`100%`) | `15` rej / `20` acc | `308/318` *(10 lone surrogates accepted)* |
| **`v0.2.0` Blood core (`json_guard.blood`)** | **`93/95`** *(2 dup-key rejected)* | **`188/188` (`100%`)** | **`25` rej / `10` acc** | **`318/318` (`100.00%`)** |
| **`v0.2.0` `mcp_stdio.py`** | **`93/95`** *(2 dup-key rejected)* | **`188/188` (`100%`)** | **`25` rej / `10` acc** | **`318/318` (`100.00%`)** |

- Blood core now enforces RFC 7493 / I-JSON UTF-16 surrogate pair integrity via a SIMD fast-path (`validate_all_json_surrogates` — zero allocations on ASCII JSON, rejecting **17/21** surrogate vectors including all 10 lone/inverted `i_*` vectors that `mcp_stdio.py` rejects).
- Both layers intentionally reject `y_object_duplicated_key.json` and `y_object_duplicated_key_and_value.json` as an anti-smuggling security policy.

### 2. Upstream `anomalyco/blood@v0.0.25` Wild Corpus (`3,565` Files, `112.16 MiB`)

Scanned statically via `python3 -I bench/bench_wild_blood.py` (`{examples,std,pkg,apps,bench}`):

| Run | Clean Files | Throughput | Hard-Error FPs (`TRAP_BLOCK_COMMENT`, `TRAP_RUST_PATH_SEP`, `TRAP_BARE_SOME_OK`, `TRAP_STRING_TYPE`) | New `v0.2.0` Rule FPs (10 rules) |
|---|---:|---:|---:|---:|
| `v0.1.0` `strict` | `2,868 / 3,565` (`80.45%`) | `1,510.4 files/s` (`47.5 MiB/s`) | `31` *(25 `::<T>`, 3 enum/tuple, 2 `${...}`, 1 enum)* | — |
| **`v0.2.0` `strict`** | **`2,908 / 3,565` (`81.57%`)** | `1,080.6 files/s` (`34.0 MiB/s`) | **`0`** | **`0`** |
| **`v0.2.0` `compiler`** | **`3,493 / 3,565` (`97.98%`)** | **`1,672.7 files/s` (`52.6 MiB/s`)** | **`0`** | **`0`** |

- **Remaining findings in `mode="compiler"` (69–72/3,565 files; `v0.4.0` eliminates the 16 `SoA.iter()` FPs)**: legitimate compatibility/API findings (`52` `COMPAT_TRIANGULAR_PAIR_LOOP`, `28` `COMPAT_FS_IMPL_MISSING_NLINK`, `8` `COMPAT_VM_ONLY_TEST_TAPE`, `1` `COMPAT_LINT_JSON_SCHEMA_V0_V1` in `std/ws/api_tests.blood`). In `v0.4.0`, `mode="compiler"` allows `.iter()` (valid on `SoA.iter()`), eliminating all `16` `TRAP_ITER_METHOD` FPs from `v0.2.0`/`v0.3.0` while keeping `.into_iter()`/`.iter_mut()` flagged in both modes and `.iter()` flagged in `mode="strict"`. (Note: upstream `anomalyco/blood@v0.0.25` was not re-cloned locally for this release, so the exact post-fix clean-file count is verified by unit test against `Particle.SoA.iter()` rather than re-running the 3,565-file scan.)
- **Local `0.0.21` toolchain examples (`16` files)**: `TRAP_SEMICOLON_STMT` FPs dropped **`4 -> 0`** (`15/16` clean; only `examples/idioms.blood:40` legitimately flags `#4872` triangular pair loop).
- **Local Blood packages (`8` packages across `blood-preflight`, `blood-cassette`, `blood-mcp-http`, `blood-planner`, `blood-outages`)**: `CAPS_OVERBROAD_UNUSED` FPs dropped **`8 -> 0`** switching from single-file `audit` to multi-file `audit_package`.
- **Two real lexer/rule bugs caught & fixed via wild dogfooding**:
  - `$$` escape before `{` in Blood strings (`"$${0"` in `regex_tests.blood` / `symbol.blood`) previously leaked quote parity; fixing it eliminated 4 `TRAP_INC_DEC_OP` FPs.
  - `.includes(.Enum)` in `pkg/proto/gen/breaking.blood` triggered `TRAP_JS_STRING_METHOD`; narrowing `.includes(` to exclude leading-dot enum arguments eliminated 11 FPs.

### 3. Official `anomalyco/blood#5817`, `#7804`, Live `blood 0.0.21` Speedup & Compression

Reproduced via `python3 -I bench/bench_issues_and_compiler.py`:

| Metric | `v0.1.0` | `v0.2.0` | Notes |
|---|---:|---:|---|
| **`#5817` syntax habit recall** | `2 / 9` (`22.2%`) | **`9 / 9` (`100.0%`)** | `**`, `<>`, `++`, `[a:b]`, `do..while`, `case X:`, `catch (e)`, `async fn`, `fn(x) { .. }` |
| **`#7804` + retired `.copy()` recall** | `3 / 12` (`25.0%`) | **`12 / 12` (`100.0%`)** | Zero-ambiguity JS/Python methods & globals (`startsWith`, `endsWith`, `includes`, `indexOf`, `toUpperCase`, `toLowerCase`, `toFixed`, `toString`, `Math.sin`, `parseFloat`, `JSON.stringify`, `.copy()`); intentionally omits colliding `.set`/`.has`/`.delete`/`.join`/`.first`/`.last` |
| **Preflight vs warm `blood --json check`** | — | **`1,563.6×` faster** | `0.035 ms` median (`--session`) vs `54.66 ms` warm `blood --json check` |
| **Preflight vs warm `blood lint --json`** | — | **`1,596.6×` faster** | `0.035 ms` median (`--session`) vs `55.81 ms` warm `blood lint --json` |
| **Live broken `blood --json check` compression** | — | **`67.26%` bytes / `67.24%` tokens** | `1,622 -> 531 B` (`406 -> 133` BPE-approx) |
| **Live warm `blood --json check` compression** | — | **`90.31%` bytes / `90.13%` tokens** | `1,537 -> 149 B` (`385 -> 38` BPE-approx) |
| **Live clean `blood lint --json` *(already minimal)*** | — | `66 -> 149 B` (`-125.76%`) | Clean `lint` output omits telemetry, so the normalized envelope is larger |
| **OASIS SARIF 2.1.0 conformance** | — | **`valid: true` (`0` errors)** | Verified `$schema`, `version: "2.1.0"`, `tool.driver.rules`, `results`, `physicalLocation`, `invocations` |

### 4. 500-Fixture Head-to-Head Recount (`v0.2.0`, `python3 -I bench/recount.py`)

Median across 3 interleaved trials on Apple M3 Max (16 CPUs, 48.0 GiB RAM), `macOS 15.8.2 (24H232)`, `blood 0.0.21`, `Python 3.13.1`, `Node.js v25.4.0`:

| Runner | Wall (ms) | Throughput (items/s) | Mean (ms) | p50 (ms) | p95 (ms) | p99 (ms) |
|---|---:|---:|---:|---:|---:|---:|
| `blood_session` | `19.10` | **`26,174.1`** | `0.0303` | **`0.0156`** | `0.1000` | `0.1234` |
| `blood_oneshot` | `1,470.83` | `339.9` | `2.8670` | `2.8008` | `4.2528` | `5.4335` |
| `node_session` | `87.77` | `5,696.7` | `0.1630` | `0.1124` | `0.4270` | `0.9359` |
| `node_oneshot` | `38,121.04` | `13.1` | `76.1126` | `73.7660` | `97.8424` | `116.1578` |
| `python_session` | `332.45` | `1,504.0` | `0.6519` | `0.3027` | `3.0306` | `3.1911` |
| `python_oneshot` | `23,988.99` | `20.8` | `47.8763` | `45.0470` | `62.9025` | `74.6569` |

- `blood_session` is **4.59× faster** in throughput (**7.21×** lower p50) than `node_session`, and **17.40× faster** (**19.40×** lower p50) than `python_session`.
- **Accuracy (all 6 runners, 3 trials pooled = 1,500 evaluations each)**: `1,050 TP`, `0 FP`, `0 FN`, `450 TN` — **`100.00%` Precision, `100.00%` Recall, `100.00%` F1, `0.00%` FP Rate**.
- **Synthetic log compression (50 `normalize` logs)**: `48,128 -> 22,695` bytes (**`52.84%`**), `1,359 -> 969` WS tokens (**`28.70%`**), `12,052 -> 5,690` BPE-approx tokens (**`52.79%`**).

---

## Architecture & Least-Privilege Containment

```text
blood-preflight/
├── workspace.blood                 # Toolchain "0.0.25", members ["core", "cli"]
├── Makefile                        # Offline build, test, negative, MCP, bench, bench-recognized & recount
├── core/                           # caps: [] (zero unsafe, zero I/O)
│   ├── package.blood               # v0.4.0
│   └── src/
│       ├── types.blood             # blood-preflight/v1 DTOs, PackageSource, AuditPackageInput, PreflightError
│       ├── linear.blood            # Linear AuditPermit / CheckToken stage machine
│       ├── lexer.blood             # Single-pass Blood lexer ($$, ${...}, raw/block strings, // & /* */)
│       ├── json_guard.blood        # Strict RFC 8259 / RFC 7493 Cursor validator (surrogates + mode + sources)
│       ├── habits.blood            # 28 cross-language habit trap rules (#5817/#7804/.copy()) + strict/compiler mode
│       ├── compat.blood            # 9 0.0.21 -> 0.0.25 compatibility rules (#4790/#4872)
│       ├── caps_audit.blood        # Single- & multi-file manifest caps:/deps auditor (#952/#1601)
│       ├── diag_norm.blood         # ANSI & Blood JSON normalizer + trap_rule enrichment (#4123)
│       ├── sarif.blood             # OASIS SARIF 2.1.0 encoder
│       ├── engine.blood            # Audit/AuditPackage/Sarif/Compat/Explain/Normalize entrypoints
│       └── core_tests.blood        # Unit & 256-seed property tests
├── cli/                            # caps: [.Stdio, .Env]
│   ├── package.blood               # v0.4.0
│   └── src/
│       ├── cli.blood               # Bounded CLI & persistent NDJSON --session loop
│       └── cli_tests.blood         # CLI tests under Stdio.Capture & Env.Test
├── mcp_stdio.py                    # python3 -I stdlib-only stdio MCP bridge (6 readOnlyHint tools)
├── server.json                     # Official MCP Registry manifest (schema 2025-12-11, v0.2.0)
├── negative/                       # 6 compile-time rejection fixtures (bench/verify_negative.py)
├── antigravity/blood-preflight/    # Antigravity plugin.json & mcp_config.json (v0.2.0)
├── agensi/                         # Offline python3 -I skill bundle (SKILL.md + preflight_verify.py + v0.4.0.zip)
├── bench/                          # corpus_500, JSONTestSuite/wild-blood/compiler scripts & saved results
└── LISTINGS.md                     # Ecosystem directory & community submission drafts
```

### Capability & Bridge Boundaries

- **`core/` (`caps: []`, zero `unsafe`)**: Pure computation over in-memory strings and byte slices; zero filesystem, network, stdio, env, clock, random, database, or FFI access.
- **`cli/` (`caps: [.Stdio, .Env]`)**: Reads stdin (`<= 1 MiB` one-shot, `<= 4 MiB` NDJSON session line with `<= 1 MiB` decoded fields/cumulative package sources) and CLI args; withholds `.Fs`, `.Net`, `.Process`, `.Clock`, `.Random`, `.Db`, `.Tty`, `.Scheduler`, and `.Ffi`.
- **`mcp_stdio.py` (`python3 -I`, stdlib only)**: Spawns `./cli/blood-preflight --session` with `10.0 s` read timeout and automatic respawn, `1 MiB` line cap, `60 calls / 10.0 s` rate limit, strict RFC 8259 / RFC 7493 JSON validation (duplicate keys incl. `\uXXXX`, `NaN`/`Infinity`, lone UTF-16 surrogates, invalid UTF-8), error sanitization, and **6 strictly inline, read-only annotated tools** (`additionalProperties: false`, zero filesystem path arguments):
  - `preflight_audit` (supports `mode: "strict" | "compiler"`)
  - `preflight_audit_package` (multi-file capability union)
  - `preflight_sarif` (OASIS SARIF 2.1.0 output)
  - `preflight_explain`
  - `preflight_compat`
  - `preflight_normalize`

---

## Quickstart

Always pin offline, non-updating toolchain settings:

```sh
export BLOOD_TOOLCHAIN_AUTO=0 BLOOD_OFFLINE=1 PYTHONDONTWRITEBYTECODE=1
```

### Build & Verify (`Makefile`)

```sh
make check             # blood --json check
make lint              # blood lint (0 findings)
make test              # blood test (63 unit + CLI Stdio.Capture/Env.Test + property tests)
make test-prop         # blood test --seeds 256 --engine vm && --release (4/4 suites each)
make build             # blood build cli.main --release --opt 3 -o cli/blood-preflight
make negative          # 6/6 negative compiler fixtures via python3 -I bench/verify_negative.py
make test-mcp          # 12/12 black-box stdio MCP acceptance suites
make agensi-check      # Offline python3 -I agensi skill demo (15/15) + example | verify
make bench             # 3 fresh interleaved trials on 500-fixture corpus (Blood/Python/Node)
make bench-recognized  # JSONTestSuite + anomalyco/blood wild corpus + #5817/#7804 + live compiler + SARIF
make recount           # Reproduce 500-fixture accuracy, latency/throughput & token-reduction tables
```

### CLI Subcommands & Exit Codes (`./cli/blood-preflight`)

| Subcommand | Stdin Input | Exit `0` | Exit `1` | Exit `2` |
|---|---|---|---|---|
| `audit` | `{"source":str,"manifest"?:str\|null,"target_version"?:str,"file"?:str,"mode"?:"strict"\|"compiler"}` | `verdict == "clean"` | `verdict == "issues"` | Error |
| `audit_package` | `{"sources":[{"file":str,"source":str},...],"manifest"?:str\|null,"target_version"?:str,"mode"?:"strict"\|"compiler"}` | `verdict == "clean"` | `verdict == "issues"` | Error |
| `sarif` | `AuditInput` OR `AuditPackageInput` JSON | `0` findings (SARIF 2.1.0) | Findings present (SARIF 2.1.0) | Error |
| `compat` | `{"source":str,"manifest"?:str\|null,"target_version"?:str,"file"?:str}` | `compatible == true` | `compatible == false` | Error |
| `explain` | `{"text":str,"source"?:str\|null}` OR raw ANSI/JSON Blood compiler output | `0` diagnostics & findings | Diagnostics/findings present | Error |
| `normalize` | `{"raw":str}` OR raw ANSI/JSON Blood compiler output | `0` diagnostics | Diagnostics present | Error |
| `--session` | NDJSON `{"op":"audit"\|"audit_package"\|"sarif"\|"compat"\|"explain"\|"normalize"\|"ping", ...}` | Emits 1 JSON line per request; exits `0` on EOF | — | Error line; keeps session alive |

Examples:

```sh
# 1. Multi-file package audit (unions caps across files)
printf '%s\n' '{"sources":[{"file":"a.blood","source":"namespace p\npub fn a() { let _ = std.os.args() }\n"},{"file":"b.blood","source":"namespace p\npub fn b(s: str) needs { std.sys.Stdio } { std.sys.Stdio.eprintln(s) }\n"}],"manifest":"Package {\n  name: \"p\"\n  caps: [.Stdio, .Env]\n}\n"}' \
  | ./cli/blood-preflight audit_package

# 2. OASIS SARIF 2.1.0 output for GitHub Code Scanning / VS Code
printf '%s\n' '{"source":"namespace p\npub fn f(x: u64) -> u64 { x <> 0u64 }\n","file":"p.blood"}' \
  | ./cli/blood-preflight sarif

# 3. Compiler-mode audit (skips style-only ';' and missing pub/priv)
printf '%s\n' '{"source":"namespace p\nfn helper(x: u64) -> u64 { let y: u64 = x;\n y }\n","mode":"compiler"}' \
  | ./cli/blood-preflight audit
```

### Stdio MCP Bridge & Agensi Skill

```sh
PYTHONDONTWRITEBYTECODE=1 python3 -I mcp_stdio.py
PYTHONDONTWRITEBYTECODE=1 python3 -I agensi/blood-preflight-check/scripts/preflight_verify.py demo
```

---

## Exact Rules & Normalized Schema (`blood-preflight/v1`)

### 1. Cross-Language Habit Rules (`core/src/habits.blood` — 28 Rules)

All rules run over tokens outside string literals (`"..."`, `"""..."""`, `r#"..."#`, `b"..."`, `'...'`, handling `$$` escapes and nested `${...}` interpolations) and `//` line comments; `/*` emits `TRAP_BLOCK_COMMENT` once without cascading inner traps. Style-only rules marked *(strict)* are suppressed when `mode == "compiler"`.

| # | `rule_id` | Trigger | Replacement Hint |
|---:|---|---|---|
| 1 | `TRAP_POW_OP` | `**` operator | Repeated multiplication or `std.math` helpers |
| 2 | `TRAP_ASYNC_FN` | `async fn` or standalone `await` | `std.tasks`, `fork`, and `Channel`/`Sink` |
| 3 | `TRAP_CAMEL_STARTS_ENDS_WITH` | `.startsWith(` or `.endsWith(` | `.starts_with(...)` / `.ends_with(...)` |
| 4 | `TRAP_JSON_JS_API` | `JSON.stringify` or `JSON.parse` | `std.json.encode`, `std.json.decode<T>`, or `std.json.Cursor` |
| 5 | `TRAP_STRING_TYPE` | `String`/`Substring` type or ctor (exempts `.String` & enum variants) | `str`, `view str`, or `std.bytes.Bytes` |
| 6 | `TRAP_BLOCK_COMMENT` | `/* ... */` block comment | Use `//` or `///` line comments |
| 7 | `TRAP_IMPORT_FROM` | Leading `import `, `from ... import`, or `use ...::` | Declare `namespace` and use dot paths (`std.text.trim`) |
| 8 | `TRAP_AS_CAST` | Standalone `as` cast between expr and type | `.to_u64()`, `.to_i64()`, `.to_u8()`, `.to_f64()`, etc. |
| 9 | `TRAP_LET_MUT` | `let mut ` binding | Plain `let` (`mut` is only for borrows) |
| 10 | `TRAP_TRIPLE_EQ` | `===` or `!==` | `==` or `!=` |
| 11 | `TRAP_PRINTLN_MACRO` | `println!`, `eprintln!`, `format!`, or `vec!` | `std.sys.Stdio.eprintln`, `"$x"`, or `Vec.new()` |
| 12 | `TRAP_STD_COLLECTIONS` | `std.collections` or `std::collections` | `@prelude` (`Vec`/`Map`/`Set`) or `std.OrderedMap`/`VecDeque`/`SecureMap` |
| 13 | `TRAP_ITER_METHOD` | `.iter()`, `.into_iter()`, or `.iter_mut()` | `for x in xs` / `mut xs` / `move xs`, `.map`, `.filter`, `.fold` |
| 14 | `TRAP_MISSING_NAMESPACE` | Missing top-level `namespace <pkg>` | Add `namespace <pkg>` at top of file |
| 15 | `TRAP_MISSING_VISIBILITY` *(strict)* | Top-level `fn`/`struct`/`enum`/`trait`/`type`/`const`/`linear` without `pub`/`priv` | Prefix with explicit `pub` or `priv` |
| 16 | `TRAP_RUST_PATH_SEP` | `::` path separator (exempts Blood turbofish `::<T>`) | Dot paths (`std.Vec`, `Option.Some(x)`) |
| 17 | `TRAP_SEMICOLON_STMT` *(strict)* | Trailing `;` on statement lines (exempts `[T; N]`, bodyless sigs, single-line `{ s; }`) | Omit `;` at statement ends |
| 18 | `TRAP_BARE_SOME_OK` | Bare `Some(`, `Ok(`, `Err(` in expr position (exempts patterns incl. `(Some(x), Some(y)) =>` & enum variants) | `.Some(x)` / `.Ok(v)` / `.Err(e)` or `Option.Some(x)` |
| 19 | `TRAP_DIAMOND_NEQ` | `<>` inequality operator (`#5817`) | Use `!=` |
| 20 | `TRAP_INC_DEC_OP` | `++` or `--` operator (`#5817`) | Use `i += 1` or `i -= 1` |
| 21 | `TRAP_PYTHON_SLICE` | Python slicing `xs[a:b]` (`#5817`, exempts comprehensions/types) | Use `xs[a..b]` |
| 22 | `TRAP_DO_WHILE` | `do { ... } while` (`#5817`) | Use `loop { ... if !cond { break } }` |
| 23 | `TRAP_SWITCH_CASE` | `switch (...)` / `case X:` (`#5817`) | Use `match x { Pat => ..., _ => ... }` |
| 24 | `TRAP_CATCH_PAREN` | `catch (e)` (`#5817`) | Use `catch { Err => ..., _ => ... }` |
| 25 | `TRAP_ANON_FN_EXPR` | `= fn(...) { ... }` (`#5817`, exempts `:` fn-pointer types) | Use `{ x => ... }` closure syntax |
| 26 | `TRAP_JS_STRING_METHOD` | `.indexOf`, `.toUpperCase`, `.toLowerCase`, `.toFixed`, `.toString`, `.includes` *(exempts `fn .includes` & `.includes(.Enum)`)* (`#7804`) | `.find()`, `.contains()`, `.to_ascii_uppercase()`, `.to_ascii_lowercase()`, `"$x"` |
| 27 | `TRAP_JS_MATH_PARSE` | `Math.<fn\|const>`, `parseFloat(`, `parseInt(` (`#7804`) | `std.math.*`, float methods, `std.num.parse_f64` / `parse_i64` |
| 28 | `TRAP_RETIRED_COPY` | `.copy()` (0-arg, exempts `fn .copy`) | `.clone()` or `.to_owned()` (views) |

### 2. Cross-Version `0.0.21 -> 0.0.25` Compatibility Rules (`core/src/compat.blood` — 9 Rules)

| # | `rule_id` | Trigger | Migration Guidance |
|---:|---|---|---|
| 1 | `COMPAT_OLD_TOOLCHAIN_PIN` | `toolchain: "0.0.X"` (`X < 23`) when `target_version >= 0.0.23` | Update pin for `0.0.25` (`OLDEST_CHECKOUT_PIN` rejects `< 0.0.23`) |
| 2 | `COMPAT_SELF_OR_PRIMITIVE_TYPE_DEF` | User type named `Self`, `u8`..`u128`, `i8`..`i128`, `f32`, `f64`, `bool`, `str`, `usize`, `isize` | Rename user type (`0.0.25` reserves `Self` & primitive names) |
| 3 | `COMPAT_TRIANGULAR_PAIR_LOOP` | Nested `for j in (i + 1)..` inside `for i in ...` (`#4872`) | Flatten with `loop (...)` or extract an inner helper function |
| 4 | `COMPAT_VM_ONLY_TEST_TAPE` | `test "..." (... std.Tape)` parameter | Use `test "name" (seed: u64)` + `std.tape.fresh(seed)` for `--release` |
| 5 | `COMPAT_HTTP_POOL_REMOVED` | `http.Pool` or `FetchRequest` | Migrate to `pool` package and updated `http` client API |
| 6 | `COMPAT_MUTEX_WITH_TRY_REMOVED` | `.with_try(`, `Mutex.with_try`, or `Shared.with_try` | Use `Mutex.with`/`try_with` or `Shared.with_mutex`/`try_with_mutex` |
| 7 | `COMPAT_META_VALUE_STACK_REMOVED` | `std.meta.value_stack` | Remove internal meta stack access |
| 8 | `COMPAT_FS_IMPL_MISSING_NLINK` | `impl`/`layer` for `Fs` / `std.sys.Fs` omitting `nlink` (exempts `..` forwarding) | Populate `nlink` in `Stat`/metadata implementations |
| 9 | `COMPAT_LINT_JSON_SCHEMA_V0_V1` | Consuming `blood lint --json` v0 `diagnostics`/`blocked_callers` without `findings`/`suggestion` | Handle v1 `findings` (`rule`, `def_name`, `suggestion`) alongside v0 |

### 3. Manifest `caps:` & Dependency Audit Rules (`core/src/caps_audit.blood` — 6 Rules)

Checks `Package { ... }` `caps: [...]`, `test_caps`, `deps`, and `test_deps` against `11` capability tokens (`.Fs`, `.Net`, `.Process`, `.Env`, `.Stdio`, `.Tty`, `.Clock`, `.Random`, `.Db`, `.Scheduler`, `.Ffi`) and known Blood ecosystem packages (both single-file `audit` and multi-file package-wide `audit_package`):

- `CAPS_UNDECLARED` (`error`): source uses a capability not in `declared_caps` (or `test_caps` inside `test`).
- `CAPS_OVERBROAD_UNUSED` (`warning`): explicit `caps:` grants a capability never referenced in source (or across any file in `audit_package`).
- `CAPS_OMITTED` (`warning`): `Package { ... }` omits `caps:` entirely.
- `CAPS_MANIFEST_INVALID` (`error`): supplied manifest is empty or malformed.
- `DEPS_UNLISTED_PACKAGE` (`error`): source calls `<pkg>.<Member>` for a known ecosystem package missing from `deps`/`test_deps`.
- `DEPS_DUPLICATE` (`error`): same package listed in both `deps` and `test_deps`.

---

## Negative Compiler Proofs (`make negative` — `6/6` Rejected)

| Fixture | Verified Compiler Error Code | Invariant Proven |
|---|---|---|
| `negative/linear_permit_skipped.txt` | `linear_not_consumed` | Cannot drop a linear `AuditPermit` without completing stages |
| `negative/linear_token_double_use.txt` | `use_after_move` | Cannot double-consume a linear `CheckToken` |
| `negative/cli_fs_escape.txt` | `service_wiring` | `cli/` (`caps: [.Stdio, .Env]`) cannot access `std.sys.Fs` |
| `negative/core_stdio_escape.txt` | `service_wiring` | `core/` (`caps: []`) cannot wire or invoke `std.sys.Stdio` |
| `negative/immutable_borrow_mut.txt` | `cannot_mutate_immutable_borrow` | Non-`mut` bindings/borrows cannot be mutated |
| `negative/unhandled_preflight_error.txt` | `unhandled_failure` | Callers cannot ignore `fails { PreflightError }` without handling |

---

## What This Does Not Prove

- **Static preflight only — does not replace `blood check`, `blood lint`, or `blood test`**: `blood-preflight` performs lexical, manifest, SARIF, and diagnostic normalization checks over supplied inline text. It does not perform full type inference, borrow/linearity checking, effect/provider resolution, or codegen.
- **Compiled live on Blood `0.0.25`**: Compiled, linted, and tested live against `blood 0.0.25 (store vintage #e480e909)` (upstream `v0.0.26` is newer and not yet adopted). Historical `v0.2.0` wild-corpus/speedup tables above were recorded against `blood 0.0.21` and `anomalyco/blood@v0.0.25`.
- **Head-to-head `corpus_500.jsonl` is synthetic/idiom-based**: `100.00%` P/R/F1 and `0.00%` FP on `corpus_500.jsonl` apply to that 500-fixture corpus; wild-code precision is separately reported on `anomalyco/blood@v0.0.25` (`3,565` files).
- **Clean `blood lint --json` is not shrunk**: A clean `blood lint --json` reply (`66 B`) has no telemetry fields, so wrapping it in `blood-preflight/v1` expands it to `149 B` (`-125.76%`).
- **Bounded 1 MiB payloads**: One-shot CLI inputs, cumulative `audit_package` sources, and `mcp_stdio.py` lines are capped at `1,048,576` bytes (`4,194,304` bytes for raw `--session` NDJSON wrapper lines).

---

## License

Dual-licensed under **MIT OR Apache-2.0** ([`LICENSE-MIT`](LICENSE-MIT), [`LICENSE-APACHE`](LICENSE-APACHE)).

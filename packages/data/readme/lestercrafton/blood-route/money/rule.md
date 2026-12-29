# Blood Route

**Which support requests can a local rule classify before an agent calls a model?**

Blood Route suggests a queue, records the evidence used and lets a reviewer replay the decision. It runs offline. A label such as `order_status` describes an intent. It grants no permission to open an order, change an account or move money.

[Run the example](#quickstart) · [Check the four benchmarks](bench/CONSENSUS.md) · [Test USD arithmetic](money/README.md) · [Check the Blood code](core/src/route.blood) · [Connect an MCP client](#local-mcp)

Experimental v0.3.0 · MIT OR Apache-2.0 · blood_version: 0.0.25

[Report a vulnerability privately](SECURITY.md#report-a-vulnerability-privately)

## How often did it get the label right?

The consensus rule made **689 local suggestions on 12,254 held-out requests**. All 689 matched the expected intent. The other 11,565 requests were deferred. These results say nothing about the accuracy of the deferred decisions.

| Comparison | Correct local | Incorrect local | Model queue | Human queue |
|---|---:|---:|---:|---:|
| v0.2 phrase rule on CLINC150 and BANKING77 | 421 | 6 | 8,153 | 0 |
| v0.3 consensus on those same requests | 430 | 0 | 7,257 | 893 |
| v0.3 consensus on two additional corpora | 259 | 0 | 3,143 | 272 |

The new rule deferred all six prior mistakes. It required repeated agreement from reviewed examples, then checked both individual words and adjacent word pairs. **Human referrals increased.** No actual model calls, labor or savings were measured. [Reproduce the comparison](bench/CONSENSUS.md) or [inspect the old baseline](bench/README.md).

**For exact numerical decisions**, the [separate USD checker](money/README.md) matched an arbitrary-precision reference in one million synthetic cases. It also passed an exhaustive check of 186,624 small inputs. It checks one line item against a supplied cap. Neither component authorizes payments or equipment controls. Use both for offline evaluation.

**Further checks for v0.3.0**. [A Lean proof](money/README.md#what-is-proved) covers the mathematical model of the USD rule for all 64-bit inputs. [A separate experiment](bench/EXPERIENCE.md) shows how more reviewed examples affected 5,101 validation requests, including the break-even cost of extra human referrals.

## Quickstart

Use an existing Blood 0.0.25 compiler, make and Python 3.10 or newer. The Makefile disables automatic toolchain downloads. No Python packages, API keys or running servers are required.

```sh
make build
python3 -IB pilot.py examples/consensus.json
python3 -IB pilot.py examples/consensus.json --verify examples/consensus-receipt.json
```

The [fictional batch](examples/consensus.json) covers a match, an unknown question, missing information, mandatory review, stale evidence and stalled work. The first request should produce `local / match / order_status`. Change the first request to require human review and run it again. Its label should disappear and the original receipt should fail verification.

### Use your own evidence

Copy the example in private storage. Use an opaque, versioned scope for one tenant, task, access level and policy. Supply independently reviewed text and label pairs. Reserve `oos` for examples outside the supported categories. Keep model predictions out of the reviewed set. The pilot rebuilds the rule index from that file on each run.

Use an opaque ID for each new question. The host supplies evidence freshness, required human review, missing facts and the number of consecutive steps without progress. This program does not discover those facts. Maximum batch size is 1,000 queries and 50,000 reviewed pairs within 16 MiB. All rows must share a scope. A malformed batch stops as a unit.

```sh
python3 -IB pilot.py examples/consensus.json > example-result.json
python3 -IB pilot.py examples/consensus.json --verify example-result.json
```

Keep the original evidence and [receipt](examples/consensus-receipt.json) together under access controls. The receipt includes the policy version, canonical input digest, row IDs, suggestions, reasons and support for the selected rule. In consensus mode, support counts reviewed texts for the selected word pair. Local receipts also record the weakest word count, the most distinctive word’s votes and total, and both similarity gaps in millionths. IDs, labels and digests can be sensitive. Replaying checks consistency against the supplied input. It cannot establish who supplied that input or whether it is true. Someone able to rewrite both files can generate a consistent replacement.

## Decision order

| First applicable condition | Queue | Next step for the host |
| --- | --- | --- |
| Review required or at least three stalled steps | human | Pause for review. |
| Missing evidence | fetch | Request the missing fact through an authorized source. |
| Conflicting candidates | human | Resolve the disagreement. |
| Unreviewed, expired, out of scope or no match | model | Use the existing fallback policy and budget. |
| Reviewed, current, same-scope match | local | Compare the proposed label with an independent answer. |

For a pilot, run alongside the existing process without affecting its decisions. Track total cost per correctly completed request, wrong labels, skipped reviews and missed tasks. A tool call after an agent has started reasoning may already incur inference cost.

## Interfaces

The [consensus host](consensus.py) builds a single-scope index and checks support and conflicts. The [Blood core](core/src) computes keys, checks the supplied candidate and applies the decision order above. Its package declares no capabilities. The [CLI](cli/src/main.blood) uses standard I/O and arguments. A raw caller can invent evidence flags. Use a trusted host to obtain those values and keep action permissions separate.

- Use `consensus` in the pilot. It uses up to 64 ASCII alphanumeric tokens per row. Longer training rows are ignored and longer queries cannot match locally. An empty normalized query rejects the batch. [Full rule and thresholds](bench/LOCK.md). The low-level CLI expects a two-word example plus integer evidence fields `support`, `least`, `votes`, `total`, `word_gap` and `mixed_gap`. The pilot supplies them. Do not accept these counts directly from an untrusted requester.
- `exact` requires identical UTF-8 text. `fold` folds ASCII case, collapses space, tab, CR and LF, and removes trailing whitespace and .!? characters. Use only where those differences are immaterial.
- `phrase` extracts runs of ASCII letters and digits, lowercases them and checks a consecutive four-token phrase. Other characters are separators. A nonempty text with an empty normalized key is invalid. The raw CLI checks one candidate. Use the pilot for the full support and conflict checks.
- The CLI accepts one JSON object on stdin up to 65,536 bytes, or one per line with `--session`. Invalid input returns `{"error":"invalid"}` and exit code 2 in one-shot mode. In a session the next line can proceed. Any failure requires a fallback. Do not use malformed results.
- All fields shown below are required. Text and example are limited to 4,096 UTF-8 bytes each, scope and label fields to 256 bytes, stalls to 0–1,000,000. The current scope and input text must be nonempty.

```sh
echo '{"op":"key","mode":"fold","text":"Order Status?"}' | cli/blood-route
echo '{"op":"route","mode":"exact","text":"hello","example":"hello","label":"greeting","scope":"support:v1","saved_scope":"support:v1","reviewed":true,"conflict":false,"fresh":true,"needs_human":false,"missing":false,"stalls":0}' | cli/blood-route
```

### Local MCP

From the built checkout run `python3 -I mcp_stdio.py` over stdio. [Example client configuration](antigravity/blood-route/mcp_config.json). Replace the relative path with the full path if running elsewhere. Three read-only tools are available. Use `route_consensus` with the [sample batch](examples/consensus.json) as the arguments. It accepts up to 128 reviewed pairs and eight queries with up to 256 bytes per text. The 64 KiB wire limit still applies. The original `route_key` and `route_decide` tools take the objects above without `op` and support exact and fold only. The server performs no retrieval or dispatch. Keys can contain the full input. Use only redacted examples.

The [standalone skill](agensi/blood-route-check/SKILL.md) provides independent Python checks for exact and fold only. Run `python3 -I agensi/blood-route-check/scripts/route_verify.py demo` without a compiler.

## Verification

```sh
make all
python3 -IB bench/run.py --fetch --check bench/results.json
make recount
python3 -IB bench/independent.py --data ../blood-route-data --fetch
make consensus
make money
```

Only commands with `--fetch` retrieve public evaluation data. See [dataset licenses and frozen protocol](bench/PROTOCOL.md). The scorer reconstructs every prediction with a second implementation and compares it to the expected label. The batch pilot uses a separate policy check but shares the host index. Compiler checks include two negative capability probes. Other tests cover 1,536 policy combinations, malformed input, altered receipts and MCP behavior.

For the previous phrase rule only, [one timing run](bench/timing.json) on an Apple M3 Max took a median 30.594 ms per 996 requests over 15 batches. This repeats six synthetic requests against 15 examples in a warm Python process. It includes two Blood CLI starts, indexing and in-memory receipt generation. Actual throughput depends on the input distribution, index size, runtime and hardware.

Blood is pre-alpha. This project is for evaluation and read-only integration. It does not sign evidence, authenticate users, send requests, or certify settlement, insurance or financial decisions.

<p align="center">
  <img src="docs/assets/blood-triage-hero.jpg" alt="BloodTriage — inspect AI model packages and release binaries before you run them" width="100%" />
</p>

<p align="center">
  <strong>Check a model before you pull it. See what changed before you upgrade.</strong>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-dc1d34?style=flat-square" alt="MIT License" /></a>
  <img src="https://img.shields.io/badge/version-v0.4.0%20experimental-18181b?style=flat-square" alt="v0.4.0 experimental" />
  <img src="https://img.shields.io/badge/written%20in-Blood%200.0.22-dc1d34?style=flat-square" alt="Written in Blood 0.0.22" />
  <img src="https://img.shields.io/badge/support-HF%20%7C%20Ollama%20%7C%20GGUF%20%7C%20Safetensors%20%7C%20Pickle%20%7C%20ONNX%20%7C%20MCP-18181b?style=flat-square" alt="HF | Ollama | GGUF | Safetensors | Pickle | ONNX | MCP" />
</p>

---

**BloodTriage** is a local preflight scanner for AI model packages and release binaries, written in [**Blood**](https://github.com/anomalyco/blood).

Give it a Hugging Face or Ollama link, a local snapshot or a release artifact. It tells you which files it inspected, which loader or template deserves review and which bytes it never read. Public scans need **no API key, model runtime or Ollama daemon**.

> [!NOTE]
> **Independent project.** BloodTriage uses [Blood 0.0.22](https://github.com/anomalyco/blood) and has no affiliation with Anomaly or the Blood language team.
> Explore [BloodDB](https://github.com/0xkernveil/BloodDB) for versioned local data and [BloodLog](https://github.com/0xkernveil/BloodLog) for streaming log analysis.

[Quick start](#quick-start) · [25-model report](bench/public-models-report.md) · [Agent skill](skills/blood-triage/SKILL.md) · [MCP](mcp/README.md) · [GitHub Action](action.yml)

---

## Why BloodTriage?

A checkpoint can use Safetensors while its repository still ships a custom Python loader. A model update can change the chat template while leaving the tensor layout intact. BloodTriage checks those parts together.

- **Zero-download preflight.** Skip the full checkpoint download. The scanner fetches manifests, selected companion files and bounded HTTP ranges. These can include payload bytes or an entire small file.
- **Supply-chain review with `diff-model`.** Compare Hub commits, Ollama selections or local snapshots. Separate new warnings from existing ones and trace changes to files, loader settings, prompts and tensor descriptors.
- **Zero execution of inspected code.** Check Python references, Pickle opcodes, ONNX external paths, Keras components and PEFT adapters without importing code, unpickling objects, rendering templates or running inference.
- **Model Security BOM.** Save a JSON inventory with revision, code signals, per-file coverage and separate fields for computed and declared hashes.
- **Release binaries and archives.** Inspect ELF64, PE32/PE32+, 64-bit and universal Mach-O, ZIP and plain TAR. Review imports, section permissions, entropy and signature state.

<p align="center">
  <img src="docs/assets/blood-triage-workflow.jpg" alt="Inspect a model link, compare revisions and save the findings and coverage" width="100%" />
</p>

---

## Verified 25-Model Public Scan

**77.68 GiB of nominal weights → 13.92 MiB of HTTP responses.** The [recorded run](bench/public-models-report.md) covered 21 Hugging Face selections and 4 Ollama tags on December 23, 2026.

<p align="center">
  <img src="docs/assets/blood-triage-benchmarks.jpg" alt="25 public model selections, 13.92 MiB of HTTP responses and 2.52 seconds median scan time" width="100%" />
</p>

| Measure | Recorded result |
| --- | --- |
| HTTP transfer | 13.50 MiB of response bodies, **13.92 MiB** including response headers |
| Median time per scan | **2.52 s** on the measured connection |
| Model results | **24 `ok`**, **1 `review`**, 0 invalid or incomplete |
| Selected files | **146 checked**, **0 failed**, **0 skipped** by limits |
| Coverage | 115 complete hashes, 31 partial reads, 207 inventory entries outside selection |

**Why did Phi-3 Mini need review?** At the [recorded revision](https://huggingface.co/microsoft/Phi-3-mini-4k-instruct/tree/f39ac1d28e925b323eae81227eaba4464caced4e), `config.json` declared `auto_map` and `sample_finetune.py` used `trust_remote_code=True`. Review the mapped loader and the example separately. Neither finding establishes malicious intent.

The [raw evidence](bench/public-models-report.json) identifies the earlier measured build (`4bbc676`), its executable hash and the observed revisions. Response totals exclude requests, TLS and network overhead. The sample measures transfer and latency on selected inputs. It cannot establish detection accuracy.

---

## How BloodTriage Compares

| Tool | Good first question | What still needs review |
| --- | --- | --- |
| **BloodTriage** | Which loader, template or artifact changed between these two snapshots? | Unread weights, runtime behavior and files outside the selection |
| [Protect AI ModelScan](https://github.com/protectai/modelscan) | Does a local model contain a known serialization risk? | Compare revisions and inspect surrounding repository code separately |
| [Hugging Face Hub badges](https://huggingface.co/docs/hub/security-malware) | What scan status does the Hub show for this hosted file? | Check the exact revision, local changes and files from other registries |
| `strings` and manual inspection | Where does a particular literal occur, and how does the loader use it? | Reconstruct file structure, offsets and coverage, then repeat for each update |

These workflows complement one another. The public run measured BloodTriage alone.

---

## Agent-First & CI/CD

**Agent skill.** Copy [`skills/blood-triage/`](skills/blood-triage/SKILL.md) into your agent’s skills directory. Ask it to check the exact revision before recommending a pull and to list anything left unchecked.

**MCP.** Start the [zero-dependency stdio server](mcp/README.md) with `python3 -I mcp/blood_triage_mcp.py` after building the CLI. It exposes `scan_model`, `diff_model`, `verify_lock` and `scan_local_path`. Set `--root` to allow a specific local directory. Add `--offline` to disable network targets.

**GitHub Actions.** The [reusable Action](action.yml) writes SARIF 2.1.0, optionally uploads it, then applies the severity gate. In a job with Code Scanning enabled, grant `contents: read`, `actions: read` and `security-events: write`. After checkout, use an existing model declaration as the alert location.

```yaml
- uses: 0xkernveil/BloodTriage@v0.3.0
  with:
    model: https://huggingface.co/microsoft/Phi-3-mini-4k-instruct@f39ac1d28e925b323eae81227eaba4464caced4e
    fail-on: warning
    upload-sarif: 'true'
    sarif-anchor: models.lock
```

Replace `models.lock` with your checked-in file and pin the Action to a reviewed commit in production. The Phi-3 example is expected to trigger the warning gate. See the [complete workflow](.github/workflows/model-security-example.yml) for a local checkout example.

---

## Quick Start

Use Apple Silicon macOS or Linux on ARM64 or x86-64 with Git, Make, curl and Clang. The demo, tests and agent integrations use Python 3.10+. HTTPS tests also require the OpenSSL CLI.

```sh
git clone https://github.com/0xkernveil/BloodTriage.git
cd BloodTriage
make bootstrap && make
./blood-triage --version
make demo
```

Bootstrap verifies the downloaded archive, checks the compiler binary on every run and fetches five locked dependencies. The offline demo compares two synthetic GGUF files. Look for a changed template and 12 extra bytes starting with `MZ`. The standalone executable is `build/blood-triage`. Remote checks call `/usr/bin/curl`.

### Inspect a model and save its BOM

```sh
./blood-triage model https://huggingface.co/microsoft/Phi-3-mini-4k-instruct
./blood-triage model https://ollama.com/library/qwen2.5:0.5b
./blood-triage model --bom https://hf.co/Qwen/Qwen2.5-0.5B-Instruct > model.bom.json
./blood-triage model --fail-on warning -- ./my-model
```

Hub scans resolve the revision to a commit. Ollama scans identify the received manifest by SHA-256. A directory includes companions. A single local file stands alone. In the BOM, `sha256` covers a full file and `declared_sha256` comes from a manifest.

### Verify a reviewed model lockfile

```sh
./blood-triage verify-lock --fail-on warning --json models.lock.json
./blood-triage verify-lock --offline --bom local.lock.json
```

The [lockfile contract and example](docs/inspection.md#lockfile-verification) cover Hub commit pins, Ollama manifest digests, whole-file and directory SHA-256, custom loaders, PEFT and pickle-backed formats. The gate checks entries in order. It returns 1 for policy violations or drift and 2 for incomplete checks. Keep policy changes under review.

In the v0.4 checkout, supply exactly one of `model` or `lockfile` to the Action. Lock results point at the declaration itself.

```yaml
- uses: ./
  with:
    lockfile: models.lock.json
    fail-on: warning
```

For large Hub GGUF repositories the scanner checks shard sequences across the listing, prioritizes companions and reports unselected quantizations and later shards under `outside_selection`. A successful scan covers the selected files only.

### Compare revisions before updating a lockfile

```sh
repo=https://huggingface.co/microsoft/Phi-3-mini-4k-instruct
old=0a67737cc96d2554230f90338b163bc6380a2a85
new=f39ac1d28e925b323eae81227eaba4464caced4e
./blood-triage diff-model --fail-on warning --base "$old" --head "$new" "$repo"
./blood-triage diff-model --json ./approved ./candidate > change.json
```

Check `new_findings`, `resolved_findings` and the coverage on each side. Missing evidence can leave a comparison incomplete.

### Inspect a binary or archive

```sh
./blood-triage scan --verbose --x86 build/blood-triage
./blood-triage scan --ndjson incoming.zip rootfs.tar
./blood-triage scan --sarif -- ./releases > release.sarif
./blood-triage diff --full old.gguf new.gguf
```

| Exit | Meaning |
| --- | --- |
| `0` | Completed below the selected threshold |
| `1` | Policy triggered, input invalid or a file `diff` found a change |
| `2` | Invalid arguments or incomplete inspection, including transport errors and exhausted limits |

`verify-lock`, `model` and `scan` default to `--fail-on error`. The default for `diff-model` is `info`. Use `warning` to focus on new warnings, errors and review-worthy field changes.

---

## Honest Limitations

- **An `ok` result applies only to inspected data.** Matching headers cannot prove weight equality. Static inspection cannot determine model behavior, training history or publisher intent.
- **Selection is bounded.** Defaults per repository are 16 selected files, 96 MiB of response bodies and 96 Range calls. Each side of a diff has its own budget. Check `outside_selection`, `failed`, `skipped` and `partial_files` before accepting a BOM.
- **Format coverage varies.** Pickle checks cannot resolve all dynamic references. ONNX external tensor paths are inspected without fetching targets. See the [inspection contract](docs/inspection.md) for per-format limits.
- **Treat reports and inputs as sensitive.** Use read-only snapshots, low privileges and restricted network access. Reports may contain paths and identifiers. Follow the [security policy](SECURITY.md) for credentials and private reporting.

## Verify Everything Yourself

```sh
BLOOD_NO_VERDICT_CACHE=1 make verify
python3 -m unittest discover -s bench -p 'test_*.py'
python3 scripts/scan_public_pack.py --check
make release
make linux  # Requires Zig and Clang
```

The report check recomputes saved totals offline. The [verification guide](docs/verification.md) covers replay, sanitizer checks and cross-compilation. Run Linux tests on each target architecture before relying on runtime compatibility.

## Documentation Map

| Guide | What it covers |
| --- | --- |
| [Inspection contract](docs/inspection.md) | Formats, findings, selection rules, byte limits and authentication |
| [Public model report](bench/public-models-report.md) · [Raw JSON](bench/public-models-report.json) | Pinned inputs, transfer counters, findings and replay |
| [Verification](docs/verification.md) · [Historical benchmarks](bench/README.md) | Fixtures, checks, prior measurements and methodology |
| [Agent skill](skills/blood-triage/SKILL.md) · [MCP](mcp/README.md) · [Action](action.yml) | Local clients, integration boundaries and CI policy |
| [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) | Release changes, development and private reporting |

## License

[MIT](LICENSE) © 2026 0xkernveil. See [third-party notices](THIRD_PARTY.md) for dependency licenses.

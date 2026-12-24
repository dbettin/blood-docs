# blood-scanner

Static security scanner and trust-scoring tool for [Blood](https://github.com/anomalyco/blood) projects — written in Blood itself.

It walks a project directory without executing anything, runs six check categories, emits findings with severities, and computes a normalized 0–100 trust score with a letter grade. Scanning is fully static and read-only: no project code ever runs, the target directory is never written to, and no network access is needed.

> **Maturity:** Blood is early pre-alpha — no backward compatibility before 1.0, and its crypto/TLS are unaudited. This tool has the same maturity; findings are advisory signals, not a security guarantee.

## Install

Requires a Blood toolchain (`0.0.20`):

```sh
curl -fsSLO https://github.com/anomalyco/blood/raw/HEAD/tools/install/install.sh &&
  sh install.sh --version 0.0.20
export PATH="$HOME/.blood/bin:$PATH"
```

Then build the scanner:

```sh
git clone https://github.com/hashgraph-online/blood-scanner
cd blood-scanner
blood build blood_scanner.main -o ./blood-scanner
```

## Usage

```sh
blood-scanner scan <dir> [flags]
```

```console
$ blood-scanner scan .
🩸 Blood Scanner v0.1.0
Scanning: .
Package: blood_scanner
Toolchain pin: 0.0.20
Files: 22 scanned, 2 skipped

── Manifest & Packaging (18/18) ──
  ✅ package.blood manifest found                     +4   package.blood found (name: blood_scanner)
  ...
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Final Score: 100/100 (A - Excellent)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

### Flags

| Flag | Default | Description |
| ---- | ------- | ----------- |
| `--format` | `text` | `text`, `json`, `markdown`, or `sarif` |
| `--output`, `-o` | – | Also write the report to a file |
| `--min-score` | `0` | Exit 1 when the score is below the threshold (0–100) |
| `--fail-on-severity` | `none` | Exit 1 when any finding reaches `critical`/`high`/`medium`/`low`/`info` |
| `--strict` | off | Exit 1 when any finding is present |
| `--baseline` | – | Suppression file (see below) |

### Exit codes

- `0` — scan completed, all thresholds passed
- `1` — scan completed but a threshold failed (`--min-score`, `--fail-on-severity`, `--strict`)
- `2` — invalid arguments or a directory/report IO error

### Baseline suppressions

`--baseline FILE` suppresses findings by rule ID, optionally scoped to a path substring — one per line, `#` comments and blank lines allowed:

```text
# suppress every HARDCODED_SECRET finding
HARDCODED_SECRET
# suppress only in vendored fixtures
HARDCODED_SECRET:tests/fixtures
LIBC_BYPASS:vendor/
```

A check that failed solely on suppressed findings is re-passed at full points and the score is recomputed. This repository's [`.blood-scanner-baseline`](.blood-scanner-baseline) shows a real example: the scanner's own signature strings and test fixtures necessarily contain the patterns it detects.

## What it checks

Six categories, 27 checks total. Failing checks lose their points; `n/a` checks are excluded from the denominator, so an absent feature (e.g. no GitHub workflows) never hurts the score.

### Manifest & Packaging

- `package.blood` exists and declares a package name
- Compiler `toolchain:` pinned (package or workspace manifest) — Blood has no back-compat guarantee before 1.0
- `version:` declared
- `package.lock` committed when dependencies exist
- `.Git` dependencies pinned to `tag:` or `rev:`, never a floating `branch:`

### Security

- No hardcoded secrets (AWS/GitHub/GitLab/Slack/OpenAI key shapes, private-key blocks, `password`/`token`/`api_key` literals)
- No `ffi`/`allow_ffi`/`allow_callbacks` grants — native code runs with full privileges, outside Blood's sandbox
- No `std.Unsafe` or FFI attribute usage in sources
- Unaffected or honestly documented use of `pkg/tls`, JWT/BLS/KZG/secp256k1 packages and `std.crypto`/BLAKE3 — all marked unaudited upstream
- No `std.os.Libc`/`std.os.print`-style calls that bypass `std.sys.*` capability services
- No `std.sys.Process` run/spawn calls (child-process execution)
- No `sh -c`/`bash -c`/`cmd /c`/`powershell -c` wrappers or `curl|wget … | sh` installers
- No long base64/hex literals that could embed hidden payloads

### Operational Security

- Third-party `uses:` references pinned to 40-char commit SHAs
- No `permissions: write-all` in workflows
- No `pull_request_target`/`workflow_run` checking out untrusted head refs
- `.gitignore` excludes `.blood/` stores — a committed store can smuggle build state

### Best Practices

- `README`, `LICENSE`, `SECURITY.md` present
- At least one `*_tests.blood`/`tests.blood`/`*_spec.blood` file
- No committed `.env*` files (`.env.example`/`.env.sample` allowed)

### Ecosystem Manifest

- `blood-resource.json` parses as strict v1 JSON (`deny_unknown_fields`)
- Required fields in spec shape (`specVersion`, `name`, `kind`, `summary`, `url`)
- Honesty: `stable` maturity on a pre-alpha toolchain earns a low-severity note; unlabeled usage commands are flagged

### Code Quality

- No `dbg(` in shipped (non-test) sources
- No unresolved merge-conflict markers

## Scoring

```
score = round(total_earned_points / total_possible_points * 100)
```

Each check has equal weight within its own pass/fail; non-applicable checks are excluded. Grade bands mirror the standard trust-report convention: `A ≥ 90`, `B ≥ 80`, `C ≥ 70`, `D ≥ 60`, `F < 60`.

## Output formats

- `text` — the default human report
- `json` — `blood-scan-result.v1` schema: score, grade, severity counts, per-category checks, and every finding (`ruleId`, `severity`, `category`, `filePath`, `lineNumber`)
- `markdown` — summary suitable for step summaries and PR comments
- `sarif` — SARIF 2.1.0 for `github/codeql-action/upload-sarif` (high+ → `error`, medium → `warning`, else `note`)

## GitHub Action

This repo ships a composite action at its root, so consumers can gate contributions without installing anything by hand:

```yaml
- uses: hashgraph-online/blood-scanner@v0.1.0
  with:
    plugin_dir: .
    min_score: 80
    fail_on_severity: high
```

Inputs: `plugin_dir`, `min_score` (default `80`), `fail_on_severity` (default `high`), `strict`, `format`, `baseline`, `blood_version` (default `0.0.20`), `scanner_ref` (build source, default `main`), `write_step_summary` (default `true`), `upload_sarif` (default `false`), `sarif_file` (default `scan.sarif`). The action installs the pinned Blood toolchain, builds the scanner at `scanner_ref`, scans `plugin_dir`, and exposes `score` as an output.

## Development

```sh
blood check        # type/effect checks
blood test         # the suite
blood build blood_scanner.main -o ./blood-scanner.exe
```

On macOS with the 27.x SDK you may need `BLOOD_CC=/opt/homebrew/opt/llvm/bin/clang` (brew `llvm`) or `SDKROOT` pointed at an older Xcode SDK — the system toolchain's `libSystem.tbd` breaks `ld` for Blood's emitter output. CI on Linux uses the stock compiler.

## License

Apache-2.0 — see [LICENSE](LICENSE).

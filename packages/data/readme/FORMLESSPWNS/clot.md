# clot

Zero-dependency trust-boundary bug hunter, secret redactor, SARIF emitter, and stdio MCP server written in pure [Blood](https://blood-lang.org/) (`v0.0.20`).

One standalone native binary (~399 KB on Linux x86-64) covers five jobs:

- **`clot map <path>`** ranks hotspot files by weighted risk score (`S1`=10, `S2`=5, `S3`=3, `S4`=1).
- **`clot hunt <path>`** scans C, C++, Rust, Go, Python, JS/TS, Solidity, Blood, YAML workflows, shell scripts, and agent configs (`.mcp.json`, `SKILL.md`, `AGENTS.md`, `CLAUDE.md`) for TLS/auth bypasses, Trojan Source / hidden bidi unicode, unbounded reads, CI script injection, and secrets (`--json`, `--sarif`, `--top N`, `--max-stage 1..4`).
- **`clot diff [patch]`** gates staged git diffs (`git diff --cached | ./clot diff --max-stage 3`) on newly added lines only.
- **`clot redact [file]`** scrubs AWS, GitHub, GitLab, Stripe, Anthropic, OpenAI, Hugging Face, npm, Slack, Google keys, Bearer headers, and PEM private keys.
- **`clot mcp`** serves single-line NDJSON JSON-RPC 2.0 tools (`clot_hunt` with optional `context: true` ±2-line triage windows, `clot_map`, `clot_diff`, `clot_redact`) via `.mcp.json`.

## Capabilities and safety

`package.blood` declares `caps: [.Fs, .Stdio, .Env]`. Zero external packages, zero C code, zero `unsafe`, zero network access. Symlinks and files over 2 MiB are skipped.

## Quickstart

### GitHub Codespaces

Open this repo in a Codespace. `.devcontainer/devcontainer.json` installs `clang`, verifies Blood `v0.0.20` by SHA-256 (x86-64 and arm64), runs tests and lint, and compiles `./clot` automatically.

### Local Linux (x86-64 or arm64)

```sh
sh .devcontainer/install-blood.sh
export PATH="$HOME/.blood/bin:$PATH"
make check build
```

## Usage

```sh
./clot map . --top 5
./clot hunt . --max-stage 2 --json > receipts.jsonl
./clot hunt . --sarif > clot.sarif
git diff --cached | ./clot diff --max-stage 3 --top 5
cat leak.log | ./clot redact
./clot mcp
```

Suppress reviewed lines inline with `// clot:ignore` or `# clot:ignore`, or add path substrings and `rule:<name>` entries to `.clotignore` at the repo root. Enable the local pre-commit gate with `make install-hooks`. Exit codes: `0` clean, `1` findings, `2` usage or input error.

## License

MIT

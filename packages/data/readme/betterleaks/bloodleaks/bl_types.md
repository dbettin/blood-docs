# Bloodleaks

<p align="center">
  <img src="docs/assets/bloodleaks-cube.gif" alt="Rotating red Bloodleaks cube" width="160" height="160" />
</p>

<p align="center">
  <a href="https://discord.gg/VMXn6hj3bT"><img src="https://img.shields.io/badge/Discord-Join-5865F2?logo=discord&amp;logoColor=white" alt="Join our Discord" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT license" /></a>
  <img src="https://img.shields.io/badge/status-experimental-840f18" alt="Experimental status" />
  <br />
  <a href="https://x.com/lookatcomputer"><img src="https://img.shields.io/badge/%40lookatcomputer-000000?logo=x&amp;logoColor=white" alt="@lookatcomputer on X" /></a>
</p>

> [!WARNING]
> **Experimental:** `bloodleaks` is an early, experimental port of [Betterleaks](https://github.com/betterleaks/betterleaks) written in Blood, and may contain bugs or incomplete feature parity, and is not recommended for production (duh). For production scanning, use the main Go release of [Betterleaks](https://github.com/betterleaks/betterleaks). Really I'm just seeing how tiny we can get the binary

Bloodleaks is a scary (and tiny) secrets scanner written in Blood.

### Benchmarks

Apple M5 (10 cores, `darwin/arm64`), Betterleaks (`main`, Go `re2`) vs Bloodleaks (`blood 0.0.19`):

| Metric | Betterleaks (Go) | Bloodleaks (Blood) |
|---|---:|---:|
| Binary size | 37.0 MiB (25.3 MiB stripped) | **7.7 MiB** (**5.5 MiB** `--opt z`) |
| Startup | 19.7 ms | **19.6 ms** |
| `rails` (`fs`) | 321 ms | **311 ms** |
| `gitlab` (`fs`) | **3.69 s** | 4.67 s |
| Peak memory | 89.5 MiB | **45.2 MiB** |

### Usage

```bash
# Scan the filesystem
bloodleaks fs /path/to/target

# Validate and analyze identity and permissions
bloodleaks fs /path/to/target -a

# Scan a local git repository
bloodleaks git /path/to/repo

# Scan a container image, archive, or OCI layout
bloodleaks container registry.example.com/team/api:1.2.3

# Validate or analyze a single credential directly
printf '%s\n' "$GITHUB_TOKEN" | bloodleaks validate --rule github-pat
printf '%s\n' "$GITHUB_TOKEN" | bloodleaks analyze --rule github-pat

# Validate or inspect configuration
bloodleaks config check
bloodleaks config show ids
```

**Exit codes:** `0` = clean / ok, `1` = completed scan with findings (override with `--exit-code`), `2` = error or incomplete scan.

### Workspace Layout

The Blood workspace (`workspace.blood`) is organized into modular packages:

- `bl_cli` (`bloodleaks`) — CLI entrypoint, flag parsing, filesystem source, and terminal/JSON/JSONL reporting
- `bl_scan` — Core scanner, redaction, guards, and finding assembly
- `bl_config` — TOML configuration loader, validation, and context windows
- `bl_expr` — Expr evaluator for `prefilter`, `filter`, `validate`, and `analyze` expressions
- `bl_analyze` — Provider credential validation and identity/permission analysis
- `bl_git`, `bl_git_core`, `bl_git_diff` — Local Git repository, object/pack, and diff scanning
- `bl_container`, `bl_container_core` — Container image, OCI layout, archive, and daemon scanning
- `bl_archive` — Recursive archive extraction
- `bl_aho`, `bl_codec`, `bl_types`, `bl_assets` — Aho-Corasick prefiltering, recursive decoding, shared types, and embedded default config

### Development

```bash
blood check
blood test
blood build --release bloodleaks.main
```

### Configuration

`bloodleaks` uses the same `betterleaks.toml` format and embedded default ruleset as upstream Betterleaks. Refer to the [default config](https://github.com/betterleaks/betterleaks/blob/main/config/betterleaks.toml) and [config docs](https://github.com/betterleaks/betterleaks/blob/main/docs/config.md) for rule syntax and Expr filtering, validation, and analysis examples.

---

**Join our community** [Discord](https://discord.gg/VMXn6hj3bT) | [X.com](https://x.com/lookatcomputer)

# harun

Replay browser DevTools **"Copy as cURL"** commands or direct URLs with matching browser TLS, JA3/JA4, HTTP/2, and HTTP/3 fingerprints, WAF spoof checks, and baseline drift audits, powered by [blood-tls-client](https://github.com/ahmethacibalgil/blood-tls-client) (`v0.2.3`).

[![CI](https://github.com/ahmethacibalgil/harun/actions/workflows/ci.yml/badge.svg)](https://github.com/ahmethacibalgil/harun/actions/workflows/ci.yml)
![Blood v0.0.26](https://img.shields.io/badge/Blood-v0.0.26-991b1b)
![License: MIT](https://img.shields.io/badge/license-MIT-15803d)

---

## Why `harun`?

You open Chrome/Firefox/Safari DevTools, right-click a request, choose **Copy as cURL**, and paste it into your terminal. Even though every header and cookie matches the browser, you get **`403 Forbidden`** or a WAF challenge page because standard `curl` has a completely different TLS ClientHello (JA3/JA4) and HTTP/2 header-order fingerprint.

`harun` parses the DevTools `curl` command, **auto-detects the browser profile** from `sec-ch-ua` / `User-Agent`, preserves raw `Cookie` values and exact wire header order, and replays it with a real browser TLS/HTTP2/HTTP3 stack.

---

## Authorized use

`harun` is for testing sites and APIs that you own or have permission to test: debugging your own requests, and checking whether your WAF treats real and fake browsers as you expect.

- It does not solve CAPTCHAs or JavaScript challenges. It only reports that it saw one.
- It can pass a block that looks only at the client fingerprint, so do not use it to get around access controls on other people's sites.
- A copied request can contain your live session. Start with `--dry-run`, which sends nothing, and be careful with `POST`, `PUT`, `PATCH` and `DELETE`.
- `harun` does not limit which hosts you call, and there is no delay between matrix requests by default. Use `--delay-ms` on shared or production systems.
- The example files only call the public test services `httpbin.org` and `tls.peet.ws`, with made-up credentials.

---

## Quick setup with an AI agent

Paste this into Claude Code, Codex, Cursor, or Antigravity:

```text
Install harun from https://github.com/ahmethacibalgil/harun (read AGENTS.md first). Install the binary for this OS, verify with `harun --version` and `harun --list-profiles --json`, and run a safe `--dry-run --json` check against examples/post-json-cookies.curl.
```

For full agent schemas, exit codes, and safety rules, see [AGENTS.md](AGENTS.md).

---

## Installation

### Option 1: Prebuilt binary (recommended, no Blood compiler or `sudo` needed)

Supported hosts: **macOS (`arm64`)** and **Linux (`x86_64`)**.

```sh
curl -fsSLO https://raw.githubusercontent.com/ahmethacibalgil/harun/main/install.sh
sh install.sh
```

`install.sh` downloads the matching release archive and `SHA256SUMS.txt` from GitHub Releases, verifies the SHA-256 checksum, bundles `libtls-client`, and installs `harun` into `~/.local/bin/harun`. Pin a specific version with `HARUN_VERSION=v0.3.2 sh install.sh`.

### Option 2: Build from source

Requires Blood compiler `v0.0.26` (`blood --version`) and `libtls-client`:

```sh
curl -fsSLO https://raw.githubusercontent.com/ahmethacibalgil/blood-tls-client/v0.2.3/native/fetch_or_build.sh
chmod +x fetch_or_build.sh
./fetch_or_build.sh --install

blood pkg fetch
blood build harun.main -o ~/.local/bin/harun
harun --version
```

---

## Usage scenarios

### 1. Replay a DevTools "Copy as cURL" straight from clipboard (human workflow)

In Chrome, Firefox, or Safari DevTools -> Network tab -> right-click request -> **Copy as cURL (bash)**:

```sh
# Auto-detects Chrome/Firefox/Safari profile from User-Agent / sec-ch-ua
pbpaste | harun

# Pipe JSON cleanly to jq while seeing profile, HTTP status, timing, and size on stderr
pbpaste | harun -v | jq .
```

### 2. Swap an expired token or header without editing the clipboard

```sh
pbpaste | harun -H 'Authorization: Bearer fresh_token' -v --fail
```

### 3. Force a specific browser fingerprint

Default `--profile auto` matches `User-Agent` / `sec-ch-ua` (falling back to `chrome_154`). Override explicitly anytime:

```sh
pbpaste | harun --profile firefox148 -v
pbpaste | harun --profile safari27_2 -v
pbpaste | harun --profile custom:chrome_154
```

Unknown profile names fail fast with exit code `2` (never silently falling back to a default browser). Run `harun --list-profiles` to see all 33 built-in profiles.

### 4. Download protected binary files (images, PDFs, archives)

```sh
# Save directly to disk
harun --file examples/binary-png.curl --out /tmp/sample.png -v

# Or pipe raw binary bytes to stdout without UTF-8 corruption
pbpaste | harun --raw > image.png
```

### 5. Debug behind a proxy with automatic credential redaction

```sh
harun --file examples/fingerprint-chrome.curl -x 'http://user:pass@127.0.0.1:8080' -v
```

If the request fails, `scheme://user:pass@host` credentials (both proxy and target URL userinfo) are automatically redacted to `scheme://***@host`.

### 6. Multi-profile WAF / CDN audit matrix & CI policy gate (`v0.2`)

Test a direct URL or a DevTools cURL across real browser profiles (`chrome154`, `firefox148`, `safari27_2`, `okhttp4_android_13`, and `http1` / `<profile>+h1`) to catch unintended WAF blocks, HTTP/1.1 regressions, or header/redirect/HTML-challenge divergence:

```sh
# Direct URL: default 5-profile matrix (fail CI with exit 23 on divergence)
harun https://example.com --profiles default --expect-consistent

# Same with a DevTools cURL file and JSON output
harun --profiles default --expect-consistent --json --file examples/fingerprint-chrome.curl

# Verify a protected route blocks all profiles (e.g. HTTP 403 or any WAF challenge), keeping original UA to test spoof detection
harun https://example.com/admin --profiles default --keep-ua --expect-block 403 --delay-ms 150 --json

# Save a redacted JSON audit report (Authorization, Cookie, Set-Cookie, and URL credentials automatically masked)
harun https://example.com --profiles chrome154,firefox148,safari27_2,http1 --json --out audit-report.json
```

- `--adapt-ua` (default in matrix): aligns `User-Agent` and Chromium `sec-ch-ua*` (`sec-ch-ua`, `sec-ch-ua-full-version`, `sec-ch-ua-full-version-list`) per profile, and strips Chrome-only `sec-ch-ua*` headers for Firefox/Safari/OkHttp to avoid false-positive WAF blocks. Pass `--keep-ua` to intentionally test UA-vs-TLS spoof detection.
- `--expect-consistent`: checks `status`, header/redirect/body WAF challenge signals (Cloudflare JS `Just a moment...`/`_cf_chl_opt`, Akamai Bot Manager `_abck`/`Access Denied`, Imperva `_Incapsula_Resource`, AWS WAF captcha, DataDome, PerimeterX), and redirect targets; dynamic `body_blake3` hashes and `cf-ray` values are recorded in the report without causing false positives.

### 7. TLS/UA spoof detection matrix (`--spoof-check`, `v0.3.0`)

Verify in CI whether your WAF actually catches mismatched TLS vs User-Agent clients while allowing genuine Chrome traffic:

```sh
# Audit mode (prints spoof_caught per spoof row)
harun https://example.com --spoof-check --json

# CI gate: genuine_chrome must pass AND all 3 spoof vectors must be blocked (exit 23 on failure)
harun https://example.com --spoof-check --expect-block any --json
```

Runs 4 vectors: `genuine_chrome` (Chrome 154 TLS + H2 + Chrome UA), `spoof_chrome_tls_firefox_ua` (Chrome TLS + Firefox UA), `spoof_http1_chrome_ua` (HTTP/1.1 + Chrome UA), and `spoof_okhttp_tls_chrome_ua` (OkHttp TLS + Chrome UA). If `genuine_chrome` itself is blocked (`baseline_blocked: true`), `harun` exits `23` with `"genuine profile also blocked"` and never counts it as spoof detection.

### 8. WAF / Edge baseline drift gate (`--compare baseline.json`, `v0.3.0`)

```sh
# 1. Record a known-good baseline
harun https://example.com --profiles default --json --out baseline.json

# 2. Re-check in CI (automatically replays baseline's exact profile list; exits 23 on status, bidirectional WAF challenge, or redirect drift)
harun https://example.com --compare baseline.json --json

# Also fail on HTTP/2 -> HTTP/1.1 protocol downgrades
harun https://example.com --compare baseline.json --strict-protocol --json
```

### 9. Multipart file uploads (`curl -F`, `v0.3.0`)

```sh
harun -- curl 'https://httpbin.org/post' -F 'name=harun' -F 'file=@/tmp/sample.png;type=image/png'
```

### 10. AI agent & automation workflow (`--json` + `--max-bytes`)

```sh
# Step 1: Inspect parsed request safely (no network call; auth & cookies redacted to ***)
harun --dry-run --json --file examples/post-json-cookies.curl

# Step 2: Replay with a single JSON line and bounded body size to protect agent context
harun --json --max-bytes 32768 --fail --file examples/fingerprint-firefox.curl
```

Example `--json` output:

```json
{"ok":true,"status":200,"protocol":"HTTP/2.0","profile":"firefox_135","auto_profile":true,"url":"https://tls.peet.ws/api/all","target":"https://tls.peet.ws/api/all","elapsed_ms":314,"bytes":10081,"truncated":true,"headers":{"Content-Type":["application/json"]},"body_encoding":"utf8","body":"{...}"}
```

Errors in `--json` mode also emit a single JSON line (`{"ok":false,"error_kind":"...","message":"...","exit_code":...}`).

---

## Runnable examples

See [examples/README.md](examples/README.md) for ready-to-run `.curl` fixtures:

| Example | Command | Focus |
|---|---|---|
| [`examples/fingerprint-chrome.curl`](examples/fingerprint-chrome.curl) | `harun -f examples/fingerprint-chrome.curl -v` | Auto-detects `chrome_133` from `sec-ch-ua` |
| [`examples/fingerprint-firefox.curl`](examples/fingerprint-firefox.curl) | `harun -f examples/fingerprint-firefox.curl -v` | Auto-detects `firefox_135` from `User-Agent` |
| [`examples/post-json-cookies.curl`](examples/post-json-cookies.curl) | `harun -f examples/post-json-cookies.curl -H 'Authorization: Bearer fresh' --dry-run --json` | Raw `Cookie` header order, `-H` override, secret redaction |
| [`examples/binary-png.curl`](examples/binary-png.curl) | `harun -f examples/binary-png.curl --out /tmp/sample.png -v` | Auto-detects `safari_27_2` + binary download |
| [`examples/query-and-auth.curl`](examples/query-and-auth.curl) | `harun -f examples/query-and-auth.curl --json --max-bytes 4096` | `-G --data-urlencode` + `-u` Basic Auth + agent `--json` |

---

## CLI options

| Flag | Description |
|---|---|
| `-p, --profile <name>` | Browser profile (default: `auto`; e.g. `chrome154`, `firefox148`, `safari27_2`, `custom:<id>`). |
| `--profiles <csv\|default>` | Run a multi-profile audit matrix (`default` = `chrome154,firefox148,safari27_2,okhttp4_android_13,http1`; supports `<profile>+h1`). |
| `--spoof-check` | Run 4-way TLS/UA spoof matrix (`genuine_chrome` vs Firefox UA, HTTP/1.1, OkHttp TLS). Conflicts with `--profiles`/`-p`. |
| `--compare <baseline.json>` | Compare matrix run against a saved JSON baseline (auto-runs baseline profiles if `--profiles` omitted; exit `23` on drift, exit `2` on URL/method mismatch). |
| `--strict-protocol` | Also fail `--compare` (`exit 23`) on protocol downgrades (e.g. `HTTP/2.0` -> `HTTP/1.1`). |
| `--adapt-ua` / `--keep-ua` | Adapt `User-Agent` & strip non-Chromium `sec-ch-ua*` per matrix profile (default), or keep original headers for WAF spoof testing. |
| `--expect-consistent` | CI gate: exit `23` if `status`, WAF challenge signal, or redirect target diverges across matrix profiles. |
| `--expect-block <st\|any>` | CI gate: exit `23` if any matrix profile is not blocked with `<status>` (e.g. `403`) or `any` (`401`/`403`/`429`/`503`/WAF challenge). |
| `--delay-ms <ms>` | Sleep `<ms>` milliseconds between matrix profile requests to avoid burst rate limits (default: `0`). |
| `-H, --header <K: V>` | Override or add a request header (repeatable). |
| `-x, --proxy <url>` | Override proxy URL (`http://`, `https://`, `socks5://`). |
| `-o, --out <path>` | Save raw response bytes to file. |
| `-f, --file <path>` | Read cURL command from file instead of stdin. |
| `-i, --include` | Print response status line and headers before body. |
| `-v, --verbose` | Print request/response summary (profile, status, timing, byte size) to stderr. |
| `--json` | Emit a single structured JSON object on stdout (replay, `--dry-run`, `--list-profiles`, matrix, and errors; `Set-Cookie` redacted by default). |
| `--max-bytes <n>` | Truncate stdout/JSON response body at `<n>` bytes (UTF-8 safe for text). |
| `--show-secrets` | Do not redact sensitive headers (`Authorization`, `Cookie`, `Set-Cookie`) or URL credentials in JSON output. |
| `--raw` | Request raw response bytes when writing to stdout (for binary pipes). |
| `--fail` | Exit with code `22` on HTTP `4xx`/`5xx` responses (matches `curl --fail`). |
| `--timeout-ms <ms>` | Request timeout in milliseconds (default: `30000`). |
| `--dry-run` | Parse and print summary without sending a network request. |
| `--list-profiles` | List all 33 built-in browser profiles (supports `--json`). |
| `-h, --help` | Show help. |
| `--version` | Show version. |

## Exit codes

| Code | Meaning |
|---|---|
| `0` | Success (HTTP response received, or `--dry-run` / `--list-profiles` / `--help` / `--version` ok) |
| `1` | Transport, timeout, FFI, or file I/O error |
| `2` | CLI flag error, invalid profile, cURL parse error, or unreadable input file |
| `22` | HTTP `4xx` / `5xx` when `--fail` is set (single replay) |
| `23` | Matrix policy violation (`--expect-consistent` or `--expect-block`) |

## Notes
- Built on `tls_client` (`core`) and `tls_client.native` (`native`, `allow_ffi: true`) from `blood-tls-client` `v0.2.3`.
- Unit tests use `tls_client.Transport.Fixed`, `std.sys.MemFs`, `std.sys.Clock.Fixed`, and `std.sys.Random.Fixed` with zero network or disk side effects (`blood check && blood lint && blood test`).
- Supports POSIX/bash **"Copy as cURL"** (including `-F` / `--form` multipart uploads) as well as direct `http://`/`https://` URLs. Windows `cmd` (`^` escapes) and `.har` multi-request session replay are planned for `v0.4`.
- On hosts where Go's runtime and Blood's crash-trace signal handler conflict, run with `BLOOD_BACKTRACE=0`.

## License

MIT. See [LICENSE](LICENSE).

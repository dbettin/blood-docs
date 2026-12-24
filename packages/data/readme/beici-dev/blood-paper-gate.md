# blood-paper-gate

Number provenance gate for rendered papers, written in [Blood](https://github.com/anomalyco/blood) (`v0.0.22`).
A standalone, Python-free port of the number-audit core of [beici-dev/claimforge](https://github.com/beici-dev/claimforge) (Apache-2.0).

## Why
Every decimal in a rendered manuscript must be traceable to a named result value (value audit) or rendered by a named slot (binding audit). The comparison is by formatted digits, not float equality, so the audited digits are exactly the digits a reader sees.

- **Exact Python `format` parity**: `fmt.blood` rounds the exact binary value of an `f64` half-to-even with `std.bigint` (532/532 differential assertions vs Python `format(v, ".1f"..".4f")` and percentage form).
- **Non-result stripping**: URLs, DOIs, `Section N.N`, `Table/Figure N`, Markdown heading numbers, `见 N.N 节`, `§N.N` are blanked with byte offsets preserved.
- **Two modes**: `numbers` (manifest), `binding` (slot spans).

## Build (verified on Windows x86-64)
```powershell
$env:BLOOD_CC = 'C:\Program Files\LLVM\bin\clang.exe'
blood pkg fetch
blood test
blood check
blood build -o blood-paper-gate.exe
```

## Usage
```sh
./blood-paper-gate numbers manifest.json paper.txt [--allow allowlist.txt]
./blood-paper-gate binding paper.txt spans.json [--allow allowlist.txt]
```
JSON report on stdout: `{"checked":N,"issues":[...],"verdict":"PASS|REJECT"}`.
Exit codes: `0` PASS, `1` REJECT, `2` I/O or format error.

`spans.json` is a JSON array of `{"lo": start_byte, "hi": end_byte}` byte offsets into `paper.txt` (UTF-8, LF). Do not convert line endings between computing spans and running the audit.

## Differential verification
4/4 cases match Python `claimforge` (`audit_numbers`, `audit_binding`, allowlists, line numbers, reject verdicts) on `claimforge/examples/demo`, plus 532 exact-formatting assertions.

## Status
Blood is pre-alpha (no back-compat before 1.0; Windows support experimental in 0.x). Use as a bypass gate alongside the Python implementation, not as the sole provenance check.

## License
Apache-2.0 (includes ported logic from `claimforge`, Apache-2.0; see `NOTICE`).

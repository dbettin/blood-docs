# blood-deck-gate

Automated quality gate for generated PPTX decks, written in [Blood](https://github.com/anomalyco/blood) (`v0.0.22`).
Ports the text, title, notes, phrasing and safe-area rules of [INK-Q/paper-seminar-deck](https://github.com/INK-Q/paper-seminar-deck) `scripts/lint_deck.py` (MIT) using pure-Blood `pkg/zip` + `pkg/xml` + `pkg/regex` — no python-pptx.

## Checks
- Conclusion title: length <= 44 Unicode characters, no question/suspense phrasing.
- Speaker notes present on content slides (2..N-1).
- Raw LaTeX / backtick leaks, combining diacritics U+0300..U+036F, half-width comma/semicolon in Chinese prose.
- Academic phrasing rules (flagged hype / meta-narrative / colloquialisms).
- Simple right-edge and bottom-edge safe-area checks from OOXML EMU geometry.
- Acronym first-appearance audit.

## Build (verified on Windows x86-64)
```powershell
$env:BLOOD_CC = 'C:\Program Files\LLVM\bin\clang.exe'
blood pkg fetch
blood test
blood check
blood build -o blood-deck-gate.exe
```

## Usage
```sh
./blood-deck-gate deck.pptx [--slide-width 13.333]
```
JSON report on stdout: `{"slides":N,"findings":[...],"acronyms":[...],"verdict":"PASS|REJECT"}`.
Exit codes: `0` PASS, `1` REJECT, `2` I/O or format error.

## Verification
On the 17-slide `国科大构造作用与成矿_汇报.pptx`, both the Python linter and this gate report the same 5 title findings (slides 2, 5, 16×3). Rendering-based visual QA is still required after the automated gate passes.

## Status
Blood is pre-alpha; use alongside the Python linter, not as the sole deck gate.

## License
MIT (includes ported rules from paper-seminar-deck, MIT; see `NOTICE`).

# blood-site

Pure-Blood static site generator for the `beici-dev` research-software website.
Replaces the Astro 7 / Node.js toolchain with [Blood](https://github.com/anomalyco/blood) `v0.0.22`,
`pkg/md` (CommonMark/GFM to HTML5) and `std.sys.Fs` — no Node, no Astro, no npm install.

## Source content
`content/` is copied verbatim from `beici-dev/beici-dev.github.io/src/content`
(12 English + 12 Chinese project pages, 1 English + 1 Chinese note).
`public/` carries the original stylesheet, favicon, og image and figures, so the generated
site keeps the same visual system, bilingual switch and dark/light toggle.

## Build locally
```powershell
$env:BLOOD_CC = 'C:\Program Files\LLVM\bin\clang.exe'
blood pkg fetch
blood test
blood check
blood build -o blood-site-gen.exe
./blood-site-gen.exe --content content --out dist --site https://beici-dev.github.io/blood-site/
```
Output: **20 HTML pages** (matching the Astro build) + `rss.xml` + `sitemap.xml` + static assets.

## Verification (2026-12-25)
- `blood test` 4/4, `blood check` ok, `blood build` ok
- `html-validate` on all 20 generated pages: **0 errors, 0 warnings**
- `linkinator` internal crawl: **22 links OK**
- `axe-core` (WCAG 2 A/AA) on all 20 pages: **0 violations**

## Deployment
GitHub Actions installs pinned Blood `v0.0.22`, verifies the generator, builds `dist/`,
and deploys it to GitHub Pages (`https://beici-dev.github.io/blood-site/`).
The original Astro site at `https://beici-dev.github.io/` remains untouched.

## License
MIT — content copyright beici-dev; see `NOTICE`.

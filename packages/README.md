<p align="center">
  <img src="docs/assets/hemo.png" width="170" alt="Hemo-chan, the blood drop character from Blood's website, waving">
</p>

<h1 align="center">Blood Vials</h1>

<p align="center">
  The Blood package browser: an unofficial index of packages for the <a href="https://github.com/anomalyco/blood">Blood</a> programming language, with search, a page per package and its source. It's live at <a href="https://vials.blooddocs.dev">vials.blooddocs.dev</a>.<br>
  Not affiliated with or endorsed by the Blood language project.
</p>

<p align="center">
  <a href="https://github.com/anomalyco/blood"><img alt="Blood 0.0.28" src="https://img.shields.io/badge/Blood-0.0.28-7f1d1d"></a>
  <img alt="3,314 packages" src="https://img.shields.io/badge/packages-3%2C314-b91c1c">
  <a href="#for-agents"><img alt="MCP 2026-07-28" src="https://img.shields.io/badge/MCP-2026--07--28-b91c1c"></a>
  <img alt="Unofficial" src="https://img.shields.io/badge/unofficial-not%20affiliated-444">
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-444"></a>
</p>

<p align="center">
  <a href="#whats-in-it">What's in it</a> ·
  <a href="#scores-and-ratings">Scores and ratings</a> ·
  <a href="#build">Build</a> ·
  <a href="#run-it-on-a-server">Run it on a server</a> ·
  <a href="#for-agents">For agents</a>
</p>

<p align="center">
  <img src="docs/assets/home.jpg" width="820" alt="The home page: 3,046 packages, filters for Blood's own and community packages, and cards with each package's score">
</p>

## What's in it

- **3,314 packages.** 92 ship with Blood 0.0.28, and 3,222 come from 1,082 GitHub repositories.
- **A page per package** with the command to add it, the capabilities it asks for, its README, its dependencies and, for Blood's own packages, every public item with its signature.
- **Search and filters** by name, category, kind, and whether a package links C code, uses unaudited crypto or needs permissions. Press `/` to search from any page.
- **A source browser** at `/src/`, with highlighted files and links to each line. It's its own package, [`source`](../pkg/source/), which other Blood sites can add.
- **A score you can check** line by line, and star ratings from visitors.
- **An MCP server** at `/mcp`, so agents can search packages, read their pages and read their source.
- **An hourly job** that finds new packages on GitHub and rebuilds the site.

Blood has no central registry, so Vials doesn't host packages. It points at Git repositories and at Blood's own `pkg/` folder. Community packages are read as text and never compiled or run.

## Scores and ratings

The **score** (0 to 100) adds up seven checks that anyone can repeat by reading a package's files: README, doc comments on public items, tests, an example, a release tag, a license, and a recent commit. [`content/scoring.md`](content/scoring.md) lists the rule, and `listing.score` in [`tools/lib/listing.blood`](tools/lib/listing.blood) is the code. Each package page shows every line of its score.

**Ratings** are one to five stars from visitors, one per package per browser, kept by the server in a JSON file. They start empty and never change the score. A package shows its average from three ratings up. GitHub stars are shown on community pages but don't count either.

## Build

The tools are written in Blood 0.0.28, and the site lists the packages that ship with it. You need [Blood](https://github.com/anomalyco/blood#get-started), plus `git` and a signed-in `gh` to gather community packages.

The site's programs are members of this repository's Blood workspace: `pkg/listing` and `apps/vials`, `apps/refresh`, `apps/catalog` and `apps/scout`, next to the docs site's. They share the toolchain, `package.lock`, and `manual` and `chrome`, which highlight code, turn Markdown into pages and lay out the API reference. Run these from the repository root:

```sh
blood test                                                         # every test in the repository
blood run refresh.gen.main -- blood packages CHECKOUT              # Blood's own packages into data/blood.json
blood run refresh.gen.main -- community packages CACHE             # GitHub packages into data/community.json
blood run refresh.gen.main -- source packages SRC CHECKOUT CACHE   # package files for the source browser
blood run refresh.build.main -- packages                           # the site into packages/dist/
(cd apps/vials && blood run -- 4322 ../../packages/dist ../../packages/ratings.json SRC)
```

`CHECKOUT` is the Blood repository at the `v0.0.28` tag. `CACHE` holds a trimmed clone of each community repository: only its folders and `.blood` and Markdown files, plus a note of the commit, so a repository that hasn't changed isn't cloned again. It comes to about 2 GB. `community ../.. CACHE --only owner/repo` refreshes one repository. `source` copies each package's `.blood` and Markdown files, at the commit the site read, into `SRC`, which stays out of git. Files over 1 MB and anything that isn't a regular file are left out.

| Package | What it does |
|---|---|
| `pkg/listing` | The `Listing` record and the score |
| `pkg/source` | The source browser, a package of its own that any `http` server can add: see [its README](../pkg/source/README.md) |
| `apps/scout` | Finds and reads packages into `data/` |
| `apps/catalog` | Markdown to HTML, package pages, search indexes, `packages.json`, `llms.txt` |
| `apps/vials` | The web server, the source browser at `/src/` and the ratings API |
| `apps/refresh` | The hourly refresh: scan, copy source, build, swap in |

`gen/pkg/` holds the API reference of the packages that ship with Blood 0.0.28, from `extract packages`, run against a checkout of Blood at that tag with `blood map` on one folder of `pkg/` at a time, since mapping all of it at once needs more than 7 GB of memory. It isn't regenerated by the hourly job. Its items are laid out by `pkg/hemopedia`, the layout the std reference uses, with the examples in `../examples/pkg/`.

`gen/api/OWNER/REPO/` holds the API reference of community packages whose repositories are listed in `data/api-docs.txt`. The hourly job rewrites it with `pkg/reference`, which clones each repository at the commit the scan read and reads it with `blood map`. That is the one place the job runs the compiler on someone else's code, so a repository is read only after someone adds it to the list. Its doc comments are marked as unreviewed, so their raw HTML is dropped as a README's is. Examples come from the repository's `examples/api/`, or from `../examples/api/OWNER/REPO/` when it has none. Run it by hand with `blood run extract.main -- api packages WORK`. The browser scripts in `assets/` are plain JavaScript; `site.css` and the fonts come from the docs site.

## Run it on a server

Build the binaries with `blood build vials.main -o vials` in `apps/vials` and `blood build refresh.main -o refresh` in `apps/refresh`.

- **Serve** with `vials PORT DIST RATINGS SRC`. `$PORT` overrides the port. Keep `RATINGS` outside `dist/`. To serve the site under a path such as `/vials/`, set `BASE=/vials` for both the build and the server. The live site sits at the root of its host and sets no `BASE`.
- **Ratings are limited** to 30 per client an hour. Set `RATE_LIMIT` (count) and `RATE_WINDOW` (seconds) to change that. The server counts a client by the last address in `X-Forwarded-For`, which exe.dev's proxy appends, so run it behind that proxy or another one that appends the visitor's address.
- **Refresh** with `refresh SITE CHECKOUT CACHE SRC DIST`, where `SITE` is a writable copy of this folder. It needs `git` and `gh` with a GitHub token. It never commits: the data it writes stays on the host, and `packages/data/` in git changes only when someone commits a snapshot. It builds everything next to the live folders and swaps each one in at once. When a scan finds more than a tenth fewer packages than the last one, it stops and leaves the site as it was. Restart `vials` afterwards, since it reads `DIST` when it starts.
- **MCP** answers at `/mcp`. It refuses `Host` names other than loopback ones and those in `MCP_HOSTS`, a comma-separated list such as `vials.blooddocs.dev,blooddocs.dev`, so list the server's public name there. A browser request whose `Origin` isn't loopback or in `MCP_ORIGINS`, such as `https://vials.blooddocs.dev`, gets 403, so list the site's own origin there for its pages to call MCP.
- **Names link to the docs**: std items and signatures in API pages go to the docs at blooddocs.dev, or to the site in `DOCS_URL`. A copy built under a `BASE` links the docs on its own host instead.
- **Shared files**: the look and the reference layout come from the docs site: `assets/site.css`, `assets/reference.js`, the fonts and the logo, plus `gen/std/index.json` for links. The build takes them from the repository around this folder, or from `SITE/shared` on a server. [`deploy/pack-packages.sh`](../deploy/pack-packages.sh) packs everything a server needs.

[`deploy/`](../deploy/) has the systemd units for an exe.dev VM: the server on port 8100 at the root, which the docs server forwards vials.blooddocs.dev to, and a timer that runs the job every hour and then restarts the server. A run takes about ten minutes once the cache is full; the first one, which clones every repository, takes about half an hour, and the timer skips an hour while a run is still going. The job reads its token from `/etc/blood-packages/github.env`.

## For agents

The server speaks [MCP](https://modelcontextprotocol.io) 2026-07-28 over Streamable HTTP at `/mcp`, which is `https://vials.blooddocs.dev/mcp` live, built on [bloody-mcp](https://github.com/dbettin/bloody-mcp). Its tools are `search_packages`, `get_package`, `list_source` and `read_source`.

`/llms.txt` lists every package with its score. Each page has a Markdown twin (`/p/csv.md`), which the server also sends to requests that accept `text/markdown`. `/packages.json` has every package's facts and score lines. `/src/p/csv/?raw` lists a package's files as plain text, and `/src/p/csv/csv.blood?raw` returns one.

## License

MIT. See [LICENSE](LICENSE). READMEs shown on community package pages belong to their authors.

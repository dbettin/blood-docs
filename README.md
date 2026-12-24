<p align="center">
  <img src="docs/assets/hemo.png" width="170" alt="Hemo-chan, the blood drop character from Blood's website, waving">
</p>

<h1 align="center">Blood Docs</h1>

<p align="center">
  Unofficial documentation for the <a href="https://github.com/anomalyco/blood">Blood</a> programming language.<br>
  Not affiliated with or endorsed by the Blood language project.
</p>

<p align="center">
  <a href="https://github.com/anomalyco/blood"><img alt="Blood 0.0.22" src="https://img.shields.io/badge/Blood-0.0.22-7f1d1d"></a>
  <a href="#build"><img alt="198 examples tested" src="https://img.shields.io/badge/examples-198%20tested-b91c1c"></a>
  <img alt="Unofficial" src="https://img.shields.io/badge/unofficial-not%20affiliated-444">
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-444"></a>
</p>

<p align="center">
  <a href="#build">Build</a> ·
  <a href="#deploy">Deploy</a> ·
  <a href="#keeping-up-with-blood">Keeping up with Blood</a> ·
  <a href="#license">License</a>
</p>

- **Tested examples.** 198 Blood examples are compiled, and their tests run, before the site is built. The ones that are wrong on purpose have to fail with the error the page names.
- **A tour you can run.** 17 short lessons, each with a program you can edit and run in the browser as WebAssembly. The playground works the same way.
- **The whole standard library,** generated from the compiler and searchable down to single functions.
- **Reference pages** for the `blood` command, the package format and the changelog, where you pick a release to see what changed.
- **Made for agents too.** Every page has a Markdown copy, and the site has an `llms.txt` and an MCP server at `/mcp`.
- **A package index** in [`packages/`](packages/): search, a page and a score for each of over 3,000 Blood packages, their source, ratings and its own MCP server.
- **Built with Blood.** The tools that build, test, serve and update the site are written in it.

<p align="center">
  <img src="docs/assets/tour.jpg" width="820" alt="The ownership lesson in the tour, with its text on the left and a program to run on the right">
</p>

There's also a [horror novel edition](#the-book) at `/book/`.

## Build

The tools that build, check and serve the site are written in Blood, as one workspace: programs in [`apps/`](apps), and the library they share in [`pkg/`](pkg). You only need [Blood](https://github.com/anomalyco/blood#get-started).

```sh
blood test                               # the tools' own tests
blood run docsverify.main                # compile and test every example, writes verified.json
blood run docsbuild.main                 # write the site to dist/
blood run bookbuild.main                 # add the book to dist/book/
blood run docsmcp.main -- site 4321 dist # serve the site, playground and MCP
```

| Package | What it does |
|---|---|
| `pkg/docslib` | Sidebar order, code-block parsing and syntax highlighting, shared by the others |
| `apps/docsbuild` | Markdown to HTML, search index, per-page Markdown, `llms.txt` |
| `apps/bookbuild` | The same pages as a horror novel at `dist/book/` |
| `apps/docsverify` | Compiles every example and runs its tests |
| `apps/docsgen` | `std`, `guide` and `runnable`: the pages in `gen/` and `data/runnable.json` |
| `apps/docsrelease` | Looks for a new Blood release and updates the site for it |
| `apps/docsmcp` | The web server, the playground's compile endpoint and the docs MCP server (`site`, `http` or `stdio`) |

`gen/` holds pages generated from the installed compiler. Rebuild them with:

```sh
blood run docsgen.main -- std    # the std reference
blood run docsgen.main -- guide  # the blood guide cards
```

## Deploy

The live copy runs on a Linux machine with systemd. To install or update one, pack the site here, copy `deploy.tar.xz` and `deploy/setup.sh` to `/tmp` on the machine, and run the script there with `sudo bash`:

```sh
sh deploy/pack.sh
```

It sets up the server on port 8000 and an [hourly job](#keeping-up-with-blood) that follows Blood's releases. Pushing to GitHub doesn't deploy anything: [CI](.github/workflows/ci.yml) only tests the tools and examples, builds the site and the book, and checks that they're served.

To run the server on its own, build a binary once with `blood build docsmcp.main -o docsmcp`, then run `docsmcp site PORT DIST` from the site folder. It serves the site, the playground's compile endpoint and the docs MCP server at `/mcp`, all on one port. `$PORT` overrides the port argument. The compile endpoint needs Linux, because it caps each compile with `prlimit`. `apps/docsmcp` uses the [Bloody MCP SDK](https://github.com/dbettin/bloody-mcp), pinned to a commit from its `main` branch.

Set `DOCS_HOSTS` to the host names people reach the server by, separated by commas, such as `docs.example.com`. `/mcp` answers `403` to any other name except `localhost`, which keeps other websites from reaching a server on your own machine.

## Keeping up with Blood

`docsrelease SITE STATE` is meant to run every hour. It asks GitHub for Blood's newest release. When there's a new one, it installs it in `STATE`, regenerates `gen/` and runs every example on a copy of the site. If they all pass, it rebuilds the site and points `STATE/dist` at the new build. If any fail, the pages stay on the release before, with a notice on the changelog, until you install fixed sources and delete `STATE/held`. Each run also refreshes the changelog's list of commits that aren't released yet.

Put the five binaries (`docsrelease`, `docsbuild`, `bookbuild`, `docsgen`, `docsverify`) in one folder, because `docsrelease` runs the others from its own. `docsbuild` reads `data/releases.json`, which `docsrelease` writes.

The browser scripts in `assets/` are plain JavaScript.

A new Blood install compiles its standard library for WebAssembly on the first playground build, which takes longer than the 20 s compile limit. Build any program with `blood build --target wasm32-wasip1` once after installing, or every Run fails until you do.

## The book

<p align="center">
  <img src="docs/assets/book-spread.jpg" width="820" alt="An open spread of the book: the end of one chapter on the left, and Chapter IV, A tour of Blood, on the right with a runnable program">
</p>

`/book/` is the same docs bound as a horror novel you page through, with Hemo-chan on the cover. It has parts and chapters, a contents drawer, an index with page numbers, search, zoom, and bookmarks and notes that stay in the reader's browser and export to a file. Programs with `pub fn main` get a Run button that uses the playground's compiler.

`apps/bookbuild` reads the reading order from `docslib`, and the text from `content/` and `data/`, and writes `dist/book/` after `docsbuild`, which empties `dist/` first. `docsrelease` runs it in the same build. The page itself is in [`book/`](book): `index.html`, `book.css` and `book.js`, which lay the text into fixed 520 × 760 pages when the book opens, so page numbers are the same on every screen. The book leaves out the playground and the std reference and links here for them.

## License

MIT. See [LICENSE](LICENSE), which also covers the material copied from Blood and blood-lang.org. The book's fonts are under the SIL Open Font License ([book/fonts/LICENSE](book/fonts/LICENSE)), and Hemo-chan's rig comes from Blood's website ([book/hemo/NOTICE](book/hemo/NOTICE)).

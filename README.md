# Blood docs (unofficial)

Unofficial documentation for the [Blood](https://github.com/anomalyco/blood) programming language, in the style of [blood-lang.org](https://blood-lang.org). Not affiliated with or endorsed by the Blood team.

Every Blood example on the site is compiled, and its tests run, with the newest Blood release before the site is built. The site also has standard library pages generated from the compiler, a tour with programs you can run, an animated benchmarks page, a changelog, a WebAssembly playground and an `llms.txt` for coding agents.

## Build

The tools that build, check and serve the site are written in Blood, in [`tools/`](tools). You only need [Blood](https://github.com/anomalyco/blood#get-started).

```sh
cd tools
blood test                                  # the tools' own tests
(cd verify && blood run -- )                # compile and test every example, writes verified.json
(cd build  && blood run -- ../..)           # write the site to dist/
(cd mcp && blood run -- site 4321 ../../dist) # serve the site, playground and MCP
```

For a deployed server, build a binary once with `cd tools/mcp && blood build docsmcp.main -o docsmcp`, then run `docsmcp site PORT DIST` from the site folder. It serves the site, the playground's compile endpoint and the docs MCP server at `/mcp`, all on one port. `$PORT` overrides the port argument. The compile endpoint needs Linux, because it caps each compile with `prlimit`. `tools/mcp` is a separate package, not a workspace member, because it depends on the [Bloody MCP SDK](https://github.com/dbettin/blood-mcp-sdk), pinned to v0.3.0. That release doesn't build with Blood 0.0.21, so `tools/mcp` is pinned to Blood 0.0.20.

| Package | What it does |
|---|---|
| `tools/lib` (`docslib`) | Sidebar order, code-block parsing and syntax highlighting, shared by the others |
| `tools/build` (`docsbuild`) | Markdown to HTML, search index, per-page Markdown, `llms.txt` |
| `tools/verify` (`docsverify`) | Compiles every example and runs its tests |
| `tools/gen` (`docsgen`) | `std`, `guide` and `runnable`: the pages in `gen/` and `data/runnable.json` |
| `tools/release` (`docsrelease`) | Looks for a new Blood release and updates the site for it |
| `tools/mcp` (`docsmcp`) | The web server, the playground's compile endpoint and the docs MCP server (`site`, `http` or `stdio`) |

`gen/` holds pages generated from the installed compiler. Rebuild them from `tools/gen`:

```sh
blood run -- std ../..                    # the std reference
blood run -- guide ../..                  # the blood guide cards
```

## Keeping up with Blood

`docsrelease SITE STATE` is meant to run every hour. It asks GitHub for Blood's newest release. When there's a new one, it installs it in `STATE`, regenerates `gen/` and runs every example on a copy of the site. If they all pass, it rebuilds the site and points `STATE/dist` at the new build. If any fail, the pages stay on the release before, with a notice on the changelog, until you install fixed sources and delete `STATE/held`. Each run also refreshes the changelog's list of commits that aren't released yet.

Put the four binaries (`docsrelease`, `docsbuild`, `docsgen`, `docsverify`) in one folder, because `docsrelease` runs the others from its own. `docsbuild` reads `data/releases.json`, which `docsrelease` writes.

The browser scripts in `assets/` are plain JavaScript.

## License

MIT. See [LICENSE](LICENSE), which also covers the material copied from Blood and blood-lang.org.

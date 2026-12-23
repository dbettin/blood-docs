# Blood docs (unofficial)

Unofficial documentation for the [Blood](https://github.com/anomalyco/blood) programming language, in the style of [blood-lang.org](https://blood-lang.org). Not affiliated with or endorsed by the Blood team.

Every Blood example on the site is compiled, and its tests run, with blood 0.0.19 before the site is built. The site also has a std reference generated from the compiler, an animated benchmarks page, a WebAssembly playground and an `llms.txt` for coding agents.

## Build

The tools that build, check and serve the site are written in Blood, in [`tools/`](tools). You only need [Blood](https://github.com/anomalyco/blood#get-started).

```sh
cd tools
blood test                                  # the tools' own tests
(cd verify && blood run -- )                # compile and test every example, writes verified.json
(cd build  && blood run -- ../..)           # write the site to dist/
(cd serve  && blood run -- 4321 ../../dist) # serve dist/ and the playground's build endpoint
```

For a deployed server, build a binary once with `cd tools/serve && blood build -o docsserve` and run `docsserve PORT DIST`. `$PORT` overrides the port argument.

| Package | What it does |
|---|---|
| `tools/lib` (`docslib`) | Sidebar order, code-block parsing and syntax highlighting, shared by the others |
| `tools/build` (`docsbuild`) | Markdown to HTML, search index, per-page Markdown, `llms.txt` |
| `tools/verify` (`docsverify`) | Compiles every example and runs its tests |
| `tools/gen` (`docsgen`) | `std`, `guide` and `runnable`: the pages in `gen/` and `data/runnable.json` |
| `tools/serve` (`docsserve`) | The web server and the playground's compile endpoint |

`gen/` holds pages generated from the installed compiler. Rebuild them from `tools/gen` with `blood run -- std ../.. PROJECT` (any Blood project) and `blood run -- guide ../..`.

The browser scripts in `assets/` are plain JavaScript.

## License

MIT. See [LICENSE](LICENSE), which also covers the material copied from Blood and blood-lang.org.

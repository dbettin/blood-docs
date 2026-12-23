# Blood docs (unofficial)

Unofficial documentation for the [Blood](https://github.com/anomalyco/blood) programming language, in the style of [blood-lang.org](https://blood-lang.org). Not affiliated with or endorsed by the Blood team.

Every Blood example on the site is compiled, and its tests run, with blood 0.0.19 before the site is built. The site also has a std reference generated from the compiler, an animated benchmarks page, a WebAssembly playground and an `llms.txt` for coding agents.

## Build

You need Node.js and [Blood](https://github.com/anomalyco/blood#get-started).

```sh
npm install
node verify.mjs   # compile and test every example, writes verified.json
node build.mjs    # write the site to dist/
node serve.mjs    # serve dist/ and the playground's build endpoint
```

`gen/` holds pages generated from the installed compiler. Rebuild them with `node gen-std.mjs` and `node gen-guide.mjs`.

## License

MIT. See [LICENSE](LICENSE), which also covers the material copied from Blood and blood-lang.org.

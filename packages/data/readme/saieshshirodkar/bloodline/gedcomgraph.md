# Bloodline

Give it a GEDCOM file and it draws your family tree as an SVG. Pick anyone to start from.

<img src="output.svg" width="800">

Blood port of the original Rust engine. The library lives in `gedcomgraph/` (parser, model, walker and layout engine, connector lines, fonts and SVG rendering) and the command line tool in `gedcomgraph-cli/`.

## Quick start

```sh
blood build gedcomgraphcli.main -o dist/gedcomgraph
./dist/gedcomgraph example.ged output.svg 4 I3
```

After the input file come the output path, the scale (default 4), and the person id. Without an output path the program prints a text summary.

## Checks

```sh
blood load .
blood test .
blood check . && blood lint .
```

## Pipeline

GEDCOM text goes through the parser into person and family records, the walker picks nodes around a fulcrum person, layout places them in generation rows, and the renderer measures cards with system fonts and writes SVG.

## Docs

[Overview](docs/overview.md), [usage](docs/usage.md), [architecture](docs/architecture.md), [GEDCOM](docs/gedcom.md), [development](docs/development.md), [source modules](gedcomgraph/src/README.md).

## License

MIT. See [LICENSE](LICENSE).

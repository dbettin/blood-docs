<div align="center">
  <img src="docs/logo.svg" width="160" alt="Stackula logo: a vampire bat drawn as a flame graph">
  <h1>Stackula</h1>
</div>

Interactive flame graphs from the command line: a port of
[FlameGraph](https://github.com/brendangregg/FlameGraph) to
[Blood](https://github.com/anomalyco/blood). It collapses profiler output,
compares profiles and writes a self-contained SVG you can zoom and search.

[![A flame graph of JavaScriptCore running a script](examples/javascriptcore.svg)](examples/javascriptcore.svg)

## Build and try it

Needs Blood 0.0.19 and Clang 16 or later. This recreates the image above:

```sh
blood build stackula.main -o stackula

./stackula --title "JavaScriptCore at work" \
  --subtitle "examples/workload.js on macOS, sampled every millisecond" \
  --bgcolors dark --countname ms --minwidth 0.3 \
  -o demo.svg examples/javascriptcore.folded
```

Open `demo.svg` in a browser. Click a frame to zoom, press `/` to search and
`Esc` to go back.

## Use it

```sh
# Linux
perf script | ./stackula --perf --colors java > cpu.svg

# macOS
sample Safari 5 -file safari.txt
./stackula --format sample -o safari.svg safari.txt

# What changed: red frames grew, blue ones shrank
./stackula collapse perf before.txt > before.folded
./stackula collapse perf after.txt > after.folded
./stackula diff before.folded after.folded | ./stackula > diff.svg
```

It also reads DTrace, bpftrace and folded stacks. `flamegraph.pl` options work
too; see `./stackula --help`.

## Test it

Run `blood test`. [Compatibility](docs/compatibility.md) covers testing against
FlameGraph, and what differs or is missing.

## License

[CDDL 1.0](docs/cddl1.txt), like the FlameGraph programs it derives from. Flame
graphs were invented by Brendan Gregg; [NOTICE](NOTICE) has full credits.

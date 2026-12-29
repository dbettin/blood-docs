<div align="center">

# 🩸 hemogram

**Mermaid-syntax flowcharts, drawn by [Blood](https://github.com/anomalyco/blood).**

<a href="docs/demo.mp4"><img src="docs/demo.gif" alt="hemogram: flowchart text turning into a diagram, and a 200-node chart timed against Mermaid" width="960"></a>

**[Try it in your browser](https://lucianfialho.github.io/hemogram/)** · [Watch with sound](docs/demo.mp4) · [Quick start](#quick-start) · [What it supports](#what-it-supports) · [About the numbers](#about-the-numbers)

</div>

hemogram reads a subset of Mermaid's flowchart syntax and writes SVG. It runs as a command line tool, or as a
small WebAssembly module in the browser. It is not affiliated with Mermaid and is not a drop-in replacement.

## Quick start

You need [Blood](https://github.com/anomalyco/blood) 0.0.25.

```sh
blood build -o hemogram
./hemogram example.mmd > flow.svg
```

The playground is a single HTML file that runs hemogram and Mermaid on the same source and times both.
Building it also needs `wasm-ld` (the one in a stable Rust toolchain works), `npm` and `python3`:

```sh
./playground/build.sh   # writes playground/index.html
```

It has 18 examples, a live editor, zoom and drag, and English and Portuguese. It draws a soft light style,
while the command line tool writes a dark red theme.

## A chart

```
flowchart LR
  dev([You]) --> idea{{Idea}}
  idea --> blood[Write it<br/>in Blood]
  blood --> test{Tests pass?}
  test -->|no| blood
  test -->|yes| ship(((Ship)))
```

## What it supports

| | |
|---|---|
| Direction | `graph` / `flowchart` with `TD`, `TB`, `BT`, `LR`, `RL` |
| Shapes | `[ ]` `( )` `(( ))` `((( )))` `([ ])` `[( )]` `[[ ]]` `{ }` `{{ }}` `> ]` `[/ /]` `[\ \]` `[/ \]` `[\ /]`, and every documented `@{ shape: ... }` name |
| Links | `-->` `---` `==>` `-.->` `--o` `--x` `<-->` `~~~`, longer forms, self-links, with `\|labels\|` or `-- labels -->`, and `A & B --> C` |
| Grouping | nested `subgraph ... end`, links to and from a subgraph, `direction` inside one that no link crosses |
| Text | `<br/>`, wrapping of long labels, markdown strings shown as plain text, a front matter `title`, hyphens inside ids |
| Styling | `classDef`, `class`, `:::`, `style` |
| Fonts | `font-family`, `font-size`, `font-weight`, `font-style`, and `%%{init}%%` with `fontFamily` / `fontSize` |

Styles accept `fill`, `stroke`, `stroke-width`, `stroke-dasharray` and `color`. `click` and `linkStyle` are ignored.

**Not supported:** icons, images, edge ids, collapsed subgraphs, bold or italic
text, and every diagram type other than flowcharts. The command line estimates text width, so an unusual font
may not fit (the playground measures it). Large graphs get wavy long edges.

For more than flowcharts, use Blood's own [`mermaid` package](https://github.com/anomalyco/blood/tree/main/pkg/mermaid).

## Bugs found in Blood's mermaid package

hemogram doubles as a test bench: the [scoreboard](score/) draws the same charts with mermaid.js, hemogram and
Blood's own `mermaid` package, and what differs gets a closer look. Reported so far:

| Issue | What | Status |
|---|---|---|
| [anomalyco/blood#10753](https://github.com/anomalyco/blood/issues/10753) | `direction` ignored when a subgraph is linked | fixed |
| [anomalyco/blood#10752](https://github.com/anomalyco/blood/issues/10752) | `A@{ shape: ... }` refused | open |

## Roadmap

No dates.

- [ ] Shorter, straighter edges in large graphs

Other diagram types are not planned.

## About the numbers

In the video, a 200-node chart takes about 7 ms in hemogram and about 570 ms in Mermaid 12.4.1: the median of
20 runs, from source text to SVG on screen, effects off, on one Apple Silicon Mac. Your numbers will differ.

hemogram is faster mainly because it does far less than Mermaid (text width is estimated, routing is simpler),
not because of the language.

## Development

```sh
blood check
blood test
```

The video was cut and captioned with [Bloodshot](https://github.com/anomalyco/bloodshot), a film studio also
written in Blood. Its diagrams are hemogram output, recoloured for the film.

## License

[MIT](LICENSE)

# blood-web-md

Markdown rendering for [Blood-web](https://github.com/anomalyco/blood-web), written in [Blood](https://github.com/anomalyco/blood).

> [!WARNING]
> Experimental, pre-1.0 software. This is an independent project, not maintained by Anomaly.

Uses Blood's official Markdown and syntax packages to render articles as HTML, with footnotes and highlighted code blocks. It came out of the Blood-web rewrite of [raquezha.net](https://raquezha.net/).

## Features

- Footnotes, repeated references, backlinks, and continuation paragraphs.
- Native fenced-code highlighting with a GitHub Light palette and configurable CSS class.
- No Node, npm, browser runtime, or host capabilities required by the renderer.
- Optional compatibility mode for the original site's Markdown markup.

The package returns article HTML; Blood-web handles the page, layout, routing, and publication.

## Install

v0.1.1 targets Blood 0.0.26. Install it once the prerelease is published:

```sh
blood pkg add github:raquezha/blood-web-md@v0.1.1 --name content_render
```

For Blood 0.0.25, use the [v0.1.0 prerelease](https://github.com/raquezha/blood-web-md/releases/tag/v0.1.0). Check [releases](https://github.com/raquezha/blood-web-md/releases) for published tags.

## Usage

The package namespace is `content_render`. Pass Markdown to `render` and use the resulting HTML as article content in your Blood-web layout.

```blood
let html = content_render.render("# Hello\n\nThis is **Blood-web**.")
```

Output:

```html
<h1 id="hello">Hello</h1>
<p>This is <strong>Blood-web</strong>.</p>
```

## Examples

### Footnotes

Markdown:

```markdown
Blood is a general-purpose language[^blood].
The same note can be referenced again[^blood].

[^blood]: See the Blood language documentation.
```

Call `content_render.render(source)` with the Markdown above. The renderer numbers the references, emits a footnote section, and creates a backlink for each occurrence.

HTML excerpt:

```html
<sup><a href="#user-content-fn-blood" id="user-content-fnref-blood" data-footnote-ref aria-describedby="footnote-label">1</a></sup>
<sup><a href="#user-content-fn-blood" id="user-content-fnref-blood-2" data-footnote-ref aria-describedby="footnote-label">1</a></sup>
```

Both links point to the same note; the note contains links back to both references.

### Syntax highlighting

Markdown:

````markdown
```kotlin
val message = "Hello, Blood"
```
````

The same `content_render.render(source)` call produces a code block with the language metadata, inline token colors, and a scrollable container. No client-side highlighter is required.

Kotlin sample (GitHub preview):

```kotlin
val message = "Hello, Blood"
```

The package's HTML includes labels and styles such as `class="blood-code github-light"`, `data-language="kotlin"` and colored token spans. GitHub renders the preview above using its own highlighter; the generated HTML uses Blood's native syntax package.

### Customize the code-block class

Render Markdown and highlight the resulting HTML separately:

```blood
let html = content_render.render_footnotes(source, md.Options.plain(), false)
let highlighted = content_render.highlight_html(html, "article-code")
```

This uses the same default palette, but lets your layout target the generated blocks with its own `article-code` CSS class.

Raw HTML is disabled by default. This is not a complete HTML sanitizer, CommonMark/GFM extension suite, or TextMate grammar implementation. Do not use it with untrusted input without a reviewed sanitizer. The explicit site-compatibility flag preserves the original site's heading markers, task-list markup, and unnamed fences. Typography and heading normalization remain in the site.

## Measured parity

Blood 0.0.25, Clang 19.1.7, Linux x86-64, December 28, 2026. Blood-web revision `0cad9e775519704e4b986a0b8c9a15ffa6078bd4`.

| Check | Result |
| --- | ---: |
| Standalone package tests (extraction baseline) | 5/5 passed |
| Workspace tests (includes package tests) | 353/353 passed |
| Existing site output files | 69/69 byte-identical |
| Future-content checks | 95 fixtures, 162/162 files byte-identical |
| Invalid metadata cases | 11/11 rejected by both builds |

The site builds were compiled independently before and after extraction. The standalone manifest was tested using a local mirror of the exact pinned upstream package sources; that mirror's lockfile is not distributed. The browser tests were not rerun: the refactored build produced identical browser inputs. These results cover the tested corpus, not arbitrary future content.

See [parity-result.json](parity-result.json) for the future-content and negative-case results.

## Layout

- `api.blood`: article rendering entry point
- `footnotes.blood`: Markdown extension
- `code_blocks.blood`: HTML code-block rendering
- `highlight.blood`: supplementary native tokenizers
- `render_tests.blood`: package unit tests

## Build & test

Requires Blood 0.0.26 and Clang 16 or later.

```sh
blood pkg fetch
blood check --frozen
blood test --frozen
bash scripts/test-consumer.sh
```

Use a local dependency while developing. The site-specific integration patch is kept separately from this package; the module-consuming build was verified, but its optional shell wrapper has not yet been run end-to-end.

## Status

Blood packages are distributed through Git tags. See the [package guide](https://github.com/anomalyco/blood/blob/v0.0.26/docs/guide/packages.md). The v0.1.1 candidate updates compiler and dependency pins without changing the renderer API. The earlier measurements above remain tied to Blood 0.0.25.

Footnotes are currently outside the official [md package's supported extensions](https://github.com/anomalyco/blood/blob/dev/pkg/md/README.md). The project reuses its renderer and syntax lexer; the local additions are intentionally bounded. MIT licensed. The API may change before 1.0. See [CONTRIBUTING.md](CONTRIBUTING.md) for the contribution and release workflow and [SECURITY.md](SECURITY.md) for private vulnerability reporting.

# blood-docs

A local Markdown docs previewer with live reload, in one native binary, written in [Blood](https://github.com/anomalyco/blood).

![blood-docs showing a configuration page right after a live reload: the new "Dead-letter queue" section is highlighted and an "Updated" toast is shown](docs/screenshot.png)

```sh
./blood-docs examples/docs
# blood-docs: http://127.0.0.1:8080/
```

Open the URL and you get:

- **Sidebar:** every `.md` file in the folder and its subfolders, grouped by folder, with the open page highlighted.
- **Rendered pages:** headings, code blocks, tables, lists, blockquotes, inline code, and links between `.md` files.
- **Outline:** an "On this page" list of the page's headings.
- **Search:** instant search over titles and text. Click a result to jump to the matching section.
- **Live reload:** save a file in your editor and the open page updates in place, keeping your scroll position. New and deleted files show up in the sidebar.

There is no Node, no npm, no CDN and no web fonts. The HTML, CSS and JS are compiled into the binary, so it works fully offline.

## Quickstart

You need Blood v0.0.20 and Clang 16 or newer. Blood uses Clang to build native binaries; set `BLOOD_CC=/path/to/clang` if it is not on `PATH`.

```sh
git clone <this repo> && cd blood-docs
blood build -o blood-docs
./blood-docs examples/docs
./blood-docs path/to/your/docs --port 8081
```

The server binds to `127.0.0.1` only. The default port is `8080`. A missing folder gives a one-line error and exit code 1.

## How it works

| Part | Uses |
|---|---|
| HTTP server, routes and Server-Sent Events | Blood's first-party `http` package |
| Markdown to HTML | `md` |
| Finding `.md` files | `walk` |
| Live reload | the server checks file sizes and modification times every 150 ms and pushes changes to the browser over SSE |

Live reload polls instead of using Blood's `watch` package. That was a simple choice, not a verdict on `watch`, which was not tried.

API:

- `GET /api/docs` lists the docs and their titles.
- `GET /api/doc?path=guides/deploying.md` returns a page as HTML plus its outline.
- `GET /api/search?q=backoff` returns matches with snippets and the search time in `ms`.
- `GET /api/events` is the SSE stream of changed paths.

Paths must be relative `.md` paths inside the docs folder. Anything else gets a JSON error: `400` for a bad path (including any `..`), `403` for a path or symbolic link that leaves the folder, `404` for a missing doc.

Source layout:

| File | Lines | What |
|---|---:|---|
| `src/main.blood` | 63 | arguments, startup errors, server |
| `src/server.blood` | 112 | routes, search, SSE change events |
| `src/library.blood` | 73 | walking the folder, change detection, path safety |
| `src/page.blood` | 193 | Markdown to HTML, outline, search snippets |
| `src/ui.blood` | 441 | embedded web UI: 141 lines of CSS, 267 of JS, 33 of HTML and Blood |
| `src/blood_docs_tests.blood` | 155 | 10 tests |

## Tests

```sh
blood check && blood test && blood lint src
```

The tests cover:

- rendering headings, code blocks and tables, and escaping raw HTML
- walking the sample docs
- search, including snippets around multi-byte text
- detecting created, edited and removed files and publishing the change
- refusing paths and symbolic links outside the docs folder
- the page and the JSON API

## Numbers

Measured once on one Linux x86-64 machine with the sample docs. Treat these as rough figures, not benchmarks.

| Measure | Value |
|---|---|
| Binary size | 1,927,504 bytes (about 1.9 MB) from a clean checkout, dynamically linked against libc |
| Memory while serving | about 3.5 MB (`VmRSS`) |
| Startup | about 1.8 ms until the port accepts connections |
| Search | about 0.3 ms per HTTP request; the server reports a few microseconds of search time |
| Live reload | about 100 ms median from a file save to the browser event (20 edits, range 22 to 144 ms) |

## Status

Blood is pre-alpha (v0.0.20), and so is this app. It is meant for previewing local docs, not for production use. Known limits: local images are not served, hidden files are skipped, case-insensitive search only folds ASCII letters, and any path containing `..` is refused. The sample docs in `examples/` describe a fictional tool.

## How it was built

Claude Code (Opus 5.6) wrote the Blood code and the web UI, using the agent skill that ships with Blood (`share/skill` in the release archive). It took two prompts: the first built the app, and the second fixed the spacing of the Live indicator after a browser check. The result was reviewed and tested before release.

## License

MIT. See [LICENSE](LICENSE).

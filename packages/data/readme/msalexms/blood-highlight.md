# blood-highlight

**Line-based syntax highlighting for Blood.** Tell a file's language from its name, then turn one line at a time into coloured spans, carrying multi-line comments and strings from each line to the next.

Requires Blood 0.0.19. Blood is pre-alpha, so expect this library to change with it.

## Install

In your `package.blood`:

```blood
deps: [
    Dep { name: "highlight", source: .Git { url: "https://github.com/msalexms/blood-highlight", tag: "v0.1.0" } }
]
```

Then run `blood pkg lock`.

## Use

```blood
let lang = highlight.detect("main.rs", source)
let state = highlight.State.start()
for text in source.split("\n") {
    let (spans, next) = highlight.line(lang, text, state)
    for span in spans {
        // text[span.start..span.end] is a span.kind
    }
    state = next
}
```

## API

| API | What it does |
| --- | --- |
| `detect(file_name, content)` | The language from a name or path; else from a `#!` line or the first 4096 bytes; else `Generic` |
| `line(lang, text, state)` | The spans of one line (without its line break) and the state for the next |
| `advance(lang, text, state)` | Only the state, without building spans |
| `State` | Comparable and copyable; `State.start()` before the first line |
| `Span`, `Kind` | `start`, `end` in bytes; `Text`, `Comment`, `String`, `Number`, `Keyword`, `Func`, `Type`, `Key`, `Punct`, `Heading`, `Error`, `Warn`, `Ok` |
| `Lang.id`, `Lang.is_stateful` | A short name; whether a line can depend on the lines above |

For any input, spans are in order, do not overlap, lie on UTF-8 boundaries and together cover the line.

## Languages

Rust, Blood, Python, JavaScript / TypeScript, JSON, TOML, YAML, shell, INI and config files, Nginx, Markdown, HTML / XML, CSS, Go, C / C++, Java / C# / Kotlin, PHP, SQL, Lua, Dockerfile, Makefile, logs, plain text, and a generic fallback.

## Limits

- A scanner, not a parser: it does not know scopes, so colouring is approximate.
- `Java` also covers C#, Kotlin, Swift, Scala and Dart, with the C keyword list.
- Interpolations are coloured as part of their string; a shell-style variable in braces ends with its line.
- Markdown fences are not highlighted in their own language.
- Shell, SQL and YAML strings and here-documents are not followed onto the next line (a trailing backslash is).
- `<script>` and `<style>` contents are coloured as markup text.

## Develop

```sh
blood test
```

## License

MIT, see [LICENSE](LICENSE).

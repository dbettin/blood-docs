---
title: CSV, TOML, regex and Markdown
description: Blood's own csv, toml, regex, md, yaml, xml and html packages read and write everyday text formats in pure Blood, with no capabilities.
---

Each format has its own package in Blood's repository. Add the one you need:

```sh
blood pkg add csv
```

The same goes for `toml`, `regex`, `md`, `yaml`, `xml`, `html` and `bibtex`. None of them needs a capability: they do no I/O, so you read the file yourself with [std.sys.Fs](files-processes) and pass them the text or bytes. Each package's full API is on its page in [Vials](https://vials.blooddocs.dev/).

## Reading and writing CSV

[`csv`](https://vials.blooddocs.dev/p/csv.html) reads bytes, not strings. A `Cursor` walks the input one record at a time and decodes each into an `OwnedRecord`, which you reuse for every row.

`rec.field(i)` is a view of the decoded bytes: outer quotes are gone and doubled quotes are collapsed. Treat the first record as the header yourself:

```blood
test "read rows with a header" {
    let data: [u8] = "name,city\n\"Lee, Ann\",\"Oslo \"\"North\"\"\"\nBo,Rome\n"
    let opts = csv.Options.rfc4180()
    let cur = csv.Cursor.new(csv.bom_len(data), 1)
    let rec = csv.OwnedRecord.new()
    let header: Vec<str> = []
    let cities: Vec<str> = []
    while cur.next_record(data, opts, mut rec)? is .Some(row) {
        if header.is_empty() {
            for i in 0..rec.len() { header.push(std.text.from_utf8_slice(rec.field(i))?) }
        } else {
            cities.push(std.text.from_utf8_slice(rec.field(1))?)
        }
    }
    assert header[1] == "city"
    assert cities[0] == "Oslo \"North\"" && cities[1] == "Rome"
}
```

`Cursor.new(start, line)` takes the byte offset to start at and the first line number. Passing `csv.bom_len(data)` skips a UTF-8 byte order mark; otherwise the mark is part of the first field. `Options.tsv()` reads tab-separated files, and `csv.Options { delimiter: ';' }` sets another delimiter.

To write, append each field with `csv.write_field`, which adds quotes only when the field needs them. You add the delimiters and the line ending:

```blood
test "write rows" {
    let opts = csv.Options.rfc4180()
    let out = std.bytes.Bytes.new()
    for row in [["id", "note"], ["1", "plain"], ["2", "has, comma"]] {
        for i in 0..row.len() {
            if i > 0 { out.push_byte(',') }
            csv.write_field(mut out, row[i], opts)
        }
        out.push_byte('\n')
    }
    assert out.to_str()? == "id,note\n1,plain\n2,\"has, comma\"\n"
}
```

`csv.write_record(mut out, rec, opts)` writes a whole `OwnedRecord`, so converting CSV to TSV is a read loop with `write_record(mut out, rec, csv.Options.tsv())`.

Quoting is permissive by default: a stray quote inside a plain field is kept as text. Set `strict_quotes: true` to reject it.

A quoted field that never closes always fails. Errors carry a 1-based line and byte offset:

```blood
test "an unclosed quote fails" {
    let data: [u8] = "a,\"open\n"
    let rec = csv.OwnedRecord.new()
    let cur = csv.Cursor.new(0, 1)
    let got = try cur.next_record(data, csv.Options.rfc4180(), mut rec)
    assert got is .Err(csv.Error.UnclosedQuote { line: 1, .. })
}
```

For large files, `csv.StreamReader` takes the input a chunk at a time, and `Cursor.next_row` gives field spans that borrow the input instead of copying it. Rows can have different numbers of fields. A record is limited to 16 MiB of field bytes and 65,536 fields unless you raise `max_field_bytes` or `max_fields_per_row`.

## Parsing TOML

[`toml`](https://vials.blooddocs.dev/p/toml.html) parses TOML 1.1 into a `toml.Value` tree. `toml.parse(text)` returns the top-level table. The `get_str`, `get_int`, `get_bool`, `get_float`, `get_table` and `get_array` methods return `None` when the key is missing or holds a different type, so `??` gives each setting a default:

```blood
test "read a config" {
    let text = "name = \"shop\"\n\n[server]\nhost = \"0.0.0.0\"\nport = 8080\n\n[[job]]\nsteps = [\"test\", \"ship\"]\n"
    let doc = toml.parse(text)?
    assert (doc.get_str("name") ?? "") == "shop"
    let server = doc.get_table("server") ?? toml.Value.Table([])
    assert (server.get_int("port") ?? 80) == 8080
    assert (server.get_bool("tls") ?? false) == false
    let step = toml.Value.query(move doc, "job[0].steps[-1]")?
    assert step is .Some(.Str("ship"))
}
```

Keys are literal: `get("server.port")` looks for one key named `server.port`. Use `get_table` step by step, or `toml.Value.query`, which takes a path with dots and indexes (`[-1]` is the last element) and consumes the document.

The package doesn't decode into a struct. To load settings into a typed struct, with environment overrides and secrets kept out of error messages, use the [`config`](https://vials.blooddocs.dev/p/config.html) package, which reads TOML through this one.

A bad document fails with `toml.Error`, which has a 1-based `line` and `col`, a byte `offset` and a message:

```blood
test "a parse error says where" {
    let got = try toml.parse("port = 8080\nport = 9090\n")
    if got is .Err(e) {
        assert e.line == 2 && e.col == 1
    } else {
        assert false
    }
}
```

Duplicate keys, out-of-range integers and invalid dates are all errors. Integers are signed 64-bit. Pass `toml.Spec.V1_0` to `toml.parse_with` to accept only TOML 1.0.

The package can also edit a document in place without losing its comments (`toml.set_value`, `toml.delete_path`) and format it (`toml.format`).

## Matching with regex

[`regex`](https://vials.blooddocs.dev/p/regex.html) is a regular expression engine written in Blood. Compile a pattern once with `regex.Matcher.compile`, then search with it. Spans are half-open byte offsets:

```blood
test "match, find and capture" {
    let date = regex.Matcher.compile("(?P<year>\\d{4})-(?P<month>\\d{2})", regex.CompileOptions {})?
    assert regex.is_match(date, "due 2026-12")
    assert !date.matches("due 2026-12")
    let span = regex.find(date, "due 2026-12") ?? regex.Span { lo: 0, hi: 0 }
    assert span.lo == 4 && span.hi == 11

    let hay = "from 2025-01 to 2026-12"
    let caps = date.captures(hay) ?? regex.Captures.span(0, 0)
    assert (caps.text(hay, 1) ?? "") == "2025"
    assert caps.named("month") == .Some((10u64, 12u64))
    assert date.captures_all(hay).len() == 2
}
```

`is_match` and `find` look anywhere in the input; `matches` asks whether the whole input matches. A pattern the engine can't compile fails with `regex.Refused`, which says where in the pattern and why.

There is no replace function. Walk the matches and fill a template with `regex.expand_template`, which understands `$1`, `$name`, `${name}` and `$$`. Blood strings interpolate `$`, so write each template `$` as `$$` in the source:

```blood
fn swap_dates(text: str) -> str fails { regex.Refused, std.Malformed } {
    let date = regex.Matcher.compile("(?P<y>\\d{4})-(?P<m>\\d{2})", regex.CompileOptions {})?
    let bytes: [u8] = text
    let out = std.bytes.Bytes.new()
    let at: u64 = 0
    for caps in date.captures_all(text) {
        if caps.get(0) is .Some(whole) {
            out.push_bytes(bytes[at..whole.lo])
            out.push_bytes(regex.expand_template("$$m/$$y", text, caps).view_of())
            at = whole.hi
        }
    }
    out.push_bytes(bytes[at..bytes.len])
    out.to_str()?
}

test "replace with captures" {
    assert swap_dates("from 2025-01 to 2026-12.")? == "from 01/2025 to 12/2026."
}
```

The syntax is close to Rust's `regex` crate and RE2. It supports:

- classes, and `\d \w \s`
- Unicode properties such as `\p{Greek}` (UCD 16.0.0)
- the anchors `^ $ \A \z \b`
- named groups
- greedy and lazy repeats
- the inline flags `i m s x U`

The default engine never backtracks. Matching and searching run in time linear in the input, and capture extraction is bounded too.

Backreferences, lookbehind and positive lookahead are refused. Negative lookahead works only over one character or class. When you need those, `regex.compile_pcre` is a separate backtracking engine that gives up when a match exceeds its step budget.

Set `dialect: .PosixEre` or `.PosixBre` in `CompileOptions` for POSIX syntax.

With the default options, a pattern also has to fit compile-time limits: 4,096 bytes and 64 captures. For a long or user-supplied pattern, pass `regex.CompileOptions { budget: .Runtime }`, which raises the limits and falls back to a slower engine instead of refusing.

## Rendering Markdown

[`md`](https://vials.blooddocs.dev/p/md.html) renders Markdown to HTML or to styled terminal text. `md.to_html` gives headings an `id`; pick a dialect with `md.to_html_with` and `md.Options.commonmark()` or `md.Options.gfm()`:

```blood
test "markdown to html" {
    assert md.to_html("# Notes") == "<h1 id=\"notes\">Notes</h1>\n"
    assert md.to_html_with("# Notes", md.Options.commonmark()) == "<h1>Notes</h1>\n"
    let tasks = md.to_html_with("- [x] Ship it", md.Options.gfm())
    assert tasks.contains("checkbox")
    assert md.to_ansi("**Ready**", 80).contains("Ready")
}
```

`md.to_ansi(src, width)` wraps at `width` columns and adds terminal styles.

Every HTML mode escapes raw HTML in the input, and links and images may only point to relative URLs, `http:`, `https:` or `mailto:`. A link to any other scheme keeps its text and loses the link:

```blood
test "html in markdown is escaped" {
    let html = md.to_html("<script>alert(1)</script> [x](javascript:alert(1))")
    assert !html.contains("<script>") && html.contains("&lt;script&gt;")
    assert !html.contains("href")
}
```

For trusted input, set `unsafe_html = true` on the options to pass raw HTML through. The terminal renderer strips escape sequences and control characters from the input before it adds its own. Footnotes aren't supported.

## Reading YAML

[`yaml`](https://vials.blooddocs.dev/p/yaml.html) is *early*. It parses YAML 1.2.2 into a `yaml.Doc`, a flat table of nodes that you walk by `NodeId`.

| Function | What it does |
|---|---|
| `doc.get(map, key)` | Finds a key in a mapping. |
| `doc.at(seq, i)` | Finds an item in a sequence. |
| `as_str`, `as_i64`, `as_bool`, `as_f64` | Read a scalar under the YAML 1.2 Core Schema. |

Each lookup returns an `Option`, so a small function that uses `?` reads best:

```blood
fn port(doc: yaml.Doc) -> Option<i64> {
    doc.as_i64(doc.get(doc.root_id()?, "port")?)
}

fn second_tag(doc: yaml.Doc) -> Option<str> {
    let tags = doc.get(doc.root_id()?, "tags")?
    doc.as_str(doc.at(tags, 1)?)
}

test "read yaml values" {
    let doc = yaml.Doc.parse("name: shop\nport: 8080\ntags: [web, api]\n")?
    assert port(doc) == .Some(8080)
    assert second_tag(doc) == .Some("api")
}
```

A syntax error fails with `yaml.Error`, which has a `kind`, 1-based `line` and `col`, and a message. `yaml.emit` writes a document back out.

`yaml.Doc.parse` takes the input as bytes, so a `str` or a file's `[u8]` both work. Its second argument is a `yaml.Options`, which defaults to `yaml.Options {}`.

By default duplicate keys are accepted and aliases are not checked. To reject them, pass `yaml.Options { allow_duplicate_keys: false }` or `validate_aliases: true`.

`yaml.Options` also caps depth, node count and alias expansion. A file with several `---` documents needs `documents: .Stream`; the default `yaml.Documents` value, `.Single`, reads one.

`yaml.emit` takes an optional `yaml.EmitOptions`. Since 0.0.29, an `indent` of `0` means 1 space, not 2.

The package aims at the official YAML test suite, but its README claims no pass count.

> [!NOTE]
> Since 0.0.27, `as_f64` returns `.None` for a plain integer such as `8080`, as the Core Schema says. Read those with `as_i64`, or tag the value `!!float`.
>
> In 0.0.29 the 27 parse functions became three methods. `yaml.Doc.parse` is the plain one. `yaml.Doc.parse_into` reuses a `Doc` and scratch space, and `yaml.Doc.parse_view_into` keeps views into your input instead of copying it.
>
> `yaml.parse(s)` is now `yaml.Doc.parse(s)`, and `parse_with(s, o)` is `yaml.Doc.parse(s, o)`. `parse_into` takes the `mut doc` first.
>
> `Doc.as_bytes` and `Doc.as_bytes_with` return an `Option`, and `Doc.bytes_of` is gone. `yaml.emit_with_src` takes its options as a defaulted last argument.

## Scanning XML

[`xml`](https://vials.blooddocs.dev/p/xml.html) is a token scanner, not a tree builder. Push the input in, call `finish`, then call `next` until it returns `.NeedMore` or `.Eof`. Each `.Token` is a span into `s.buffer()`:

```blood
test "read an attribute" {
    let s = xml.Scanner.new()
    s.push("<book><sheet name=\"Q&amp;A\"/></book>")
    s.finish()
    let found = ""
    loop {
        match s.next()? {
            .Token { token } => {
                if token.named(s.buffer(), "sheet") && token.attr(s.buffer(), "name") is .Some(attr) {
                    found = attr.value(s.buffer())
                }
            },
            .NeedMore | .Eof => break,
        }
    }
    assert found == "Q&A"
}
```

`attr.value` decodes the five predefined entities and numeric references. Text tokens aren't decoded for you; call `xml.decode(token.content(buf))`. `xml.escape_text` and `xml.escape_attr` escape text you write out.

The scanner checks well-formed tokens, names and characters, and it never loads a DTD or an external entity. It doesn't match start tags to end tags, check for a single root element, resolve namespaces, or normalize line endings and whitespace: that is up to you. A malformed token fails with `xml.Error.Malformed` and stops the scanner for good.

Since 0.0.29, `xml.Writer` writes XML and escapes it for you. It checks as it goes: an attribute after the element's text, an end tag with nothing open, or a name that isn't a valid XML name fails with `xml.Writer.Error`, and the output stays as it was before that call.

```blood
test "write a feed" {
    let w = xml.Writer.new()
    w.declaration()?
    w.begin_element("feed")?
    w.attr("lang", "en")?
    w.text_element("title", "Fish & chips")?
    w.end_element()?
    assert w.finish()? == "<?xml version=\"1.0\" encoding=\"UTF-8\"?><feed lang=\"en\"><title>Fish &amp; chips</title></feed>"
}
```

`xml.Writer.Options` sets `indent`, whether an empty element is written `<a/>` or `<a></a>`, and limits on depth and size.

## Reading HTML

Since 0.0.29, [`html`](https://vials.blooddocs.dev/p/html.html) parses a page into an `html.Tree`, the way a browser would forgive it: unclosed `<p>` tags and unquoted attributes are fine. Nodes are numbered, and the document is node 0:

```blood
test "find a link on a page" {
    let page = "<html><head><title>Shop</title></head><body><p>Hi <a href=/cart>cart</a><p>bye</body></html>"
    let tree = html.parse(page)?
    assert tree.title() == .Some("Shop")
    let link = tree.find_first(0, "a") ?? 0
    assert tree.attr(link, "href") == .Some("/cart")
    assert tree.text_content(link) == "cart"
}
```

`children`, `walk` and `nodes` go through the rest of the tree. `html.ParseOptions` caps the input size, node count, attributes and depth, and a page over a cap fails with `html.ParseError`. The parser doesn't run scripts or load anything the page links to.

## Books and bibliographies

Three packages, all new in 0.0.29 and marked early, read other document formats:

- [`bibtex`](https://vials.blooddocs.dev/p/bibtex.html) reads a BibTeX file into entries, in order. `bibtex.parse(src)` fails with a `bibtex.Error` that has a `kind` and a byte offset `at`.
- [`epub`](https://vials.blooddocs.dev/p/epub.html) opens an EPUB 2 or 3 book with `epub.Book.open(bytes)` and lists its metadata, manifest and chapters. `epub.encode(metadata, chapters)` writes an EPUB 3 book.
- [`pdf`](https://vials.blooddocs.dev/p/pdf.html) gets `pdf.read_info` for the title and author, `pdf.page_box` for page sizes and `pdf.read_outlines` for the table of contents.

```blood
test "read a reference" {
    let refs = bibtex.parse("@book{knuth84, title = {The TeXbook}, year = 1984}")?
    assert refs[0].key == "knuth84" && refs[0].kind == "book"
    assert refs[0].get("title") == .Some("The TeXbook")
}
```

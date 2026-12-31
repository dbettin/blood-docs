---
title: hemopedia.text
description: The text tools hemopedia is made of. Turns Markdown into HTML with headings, code blocks and links, highlights Blood code, and finds the names in a page that have docs of their own. Pure: no capabilities. 54 public items.
---

<!-- untrusted -->

The text tools hemopedia is made of. Turns Markdown into HTML with headings, code blocks and links, highlights Blood code, and finds the names in a page that have docs of their own. Pure: no capabilities.

<!-- /untrusted -->

```sh
blood pkg add github:dbettin/hemopedia --rev 3e3e4a075a1e3a0284d24eb1d8971596d1a9a736 --path pkg/hemopedia/text --name hemopedia.text
```

## API

Generated with `blood map` and `blood show` from blood 0.0.28. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="hemopedia-text-Doc"><a class="ref-name" href="#hemopedia-text-Doc">hemopedia.text.Doc</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/render.blood#L29" target="_blank" rel="noopener" title="hemopedia.text.Doc on GitHub">pkg/hemopedia/text/render.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct hemopedia.text.Doc { slug: str, trusted: bool, package: str }
```

Whose Markdown it is.

- `trusted: bool`: False for a README nobody here reviewed: its raw HTML is dropped, its images show their alt text, and names in it aren't links.
- `package: str`: The package the page documents, whose names it may use on their own, or "".



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-Fence"><a class="ref-name" href="#hemopedia-text-Fence">hemopedia.text.Fence</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/snippets.blood#L41" target="_blank" rel="noopener" title="hemopedia.text.Fence on GitHub">pkg/hemopedia/text/snippets.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct hemopedia.text.Fence { start: u64, end: u64, info: str, code: str }
```

One fenced block as the extract regex finds it: `start..end` is the whole match in the page,
`info` the rest of the opening line and `code` the lines up to the closing fence, each with
its line feed.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-Info"><a class="ref-name" href="#hemopedia-text-Info">hemopedia.text.Info</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/snippets.blood#L27" target="_blank" rel="noopener" title="hemopedia.text.Info on GitHub">pkg/hemopedia/text/snippets.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct hemopedia.text.Info { lang: str, title: str, refused: str, mode: Mode, local: bool }
```

A fence's info string, read.

- `local: bool`: `local`: checked and tested, but given no Run button, because the Lab runs tasks one after another and the test needs `blood test`'s fibers to pass.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-Names"><a class="ref-name" href="#hemopedia-text-Names">hemopedia.text.Names</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/names.blood#L7" target="_blank" rel="noopener" title="hemopedia.text.Names on GitHub">pkg/hemopedia/text/names.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct hemopedia.text.Names { docs: str, items: std.Map<str, str>, modules: std.Set<str>, commands: std.Set<str>, codes: std.Set<str> }
```

Everything a name in inline code can link to.

- `docs: str`: What the docs' URLs start with: "" on the docs site itself, or `/`.
- `items: std.Map<str, str>`: Full item names, such as `std.Vec.push`, to their URLs.
- `modules: std.Set<str>`: Std module pages, such as `std-json`.
- `commands: std.Set<str>`: Commands with a section on the blood command page.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-Rendered"><a class="ref-name" href="#hemopedia-text-Rendered">hemopedia.text.Rendered</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/render.blood#L46" target="_blank" rel="noopener" title="hemopedia.text.Rendered on GitHub">pkg/hemopedia/text/render.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct hemopedia.text.Rendered { html: str, toc: std.Vec<TocEntry> }
```

A page's HTML and its table of contents.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-Site"><a class="ref-name" href="#hemopedia-text-Site">hemopedia.text.Site</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/render.blood#L15" target="_blank" rel="noopener" title="hemopedia.text.Site on GitHub">pkg/hemopedia/text/render.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct hemopedia.text.Site { version: str, pages: std.Map<str, str>, verified: std.Map<str, Verdict>, runnable: std.Set<str>, names: Names, lab: str }
```

What rendering any page of a site needs to know.

- `version: str`: The Blood release the examples were checked with.
- `pages: std.Map<str, str>`: Page names links can use, such as `effects` or `pkg-http`, and where they are.
- `runnable: std.Set<str>`: The blocks the Lab can run.
- `lab: str`: Where a Run link sends its program, with `#code=` after it.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-Snippet"><a class="ref-name" href="#hemopedia-text-Snippet">hemopedia.text.Snippet</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/snippets.blood#L50" target="_blank" rel="noopener" title="hemopedia.text.Snippet on GitHub">pkg/hemopedia/text/snippets.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct hemopedia.text.Snippet { info: Info, code: str, id: str }
```

A checked or refused block, with its id for verified.json and data/runnable.json.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-TocEntry"><a class="ref-name" href="#hemopedia-text-TocEntry">hemopedia.text.TocEntry</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/render.blood#L39" target="_blank" rel="noopener" title="hemopedia.text.TocEntry on GitHub">pkg/hemopedia/text/render.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct hemopedia.text.TocEntry { depth: u64, id: str, html: str }
```

A level 2 or 3 heading, for the page's table of contents.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-Verdict"><a class="ref-name" href="#hemopedia-text-Verdict">hemopedia.text.Verdict</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/render.blood#L9" target="_blank" rel="noopener" title="hemopedia.text.Verdict on GitHub">pkg/hemopedia/text/render.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct hemopedia.text.Verdict { ok: bool, tests: u64 }
```

One code block's docsverify result.



<!-- /untrusted -->


## Enums

<div class="ref-item" id="hemopedia-text-Mode"><a class="ref-name" href="#hemopedia-text-Mode">hemopedia.text.Mode</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/snippets.blood#L14" target="_blank" rel="noopener" title="hemopedia.text.Mode on GitHub">pkg/hemopedia/text/snippets.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub enum hemopedia.text.Mode { None, Check, Show, Refused }
```

What the build and the verifier do with a block.

- `None`: Not a Blood block.
- `Check`: Compiled and its tests run.
- `Show`: Shown only.
- `Refused`: Must be refused with the diagnostic codes in `Info.refused`.



<!-- /untrusted -->


## Functions

<div class="ref-item" id="hemopedia-text-blood"><a class="ref-name" href="#hemopedia-text-blood">hemopedia.text.blood</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/highlight.blood#L330" target="_blank" rel="noopener" title="hemopedia.text.blood on GitHub">pkg/hemopedia/text/highlight.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.blood(src: str) -> str
```

Highlights Blood source.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-blood_into"><a class="ref-name" href="#hemopedia-text-blood_into">hemopedia.text.blood_into</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/highlight.blood#L220" target="_blank" rel="noopener" title="hemopedia.text.blood_into on GitHub">pkg/hemopedia/text/highlight.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.blood_into(mut out: std.bytes.Bytes, s: [u8])
```

Highlights Blood source into `out`.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-char_at"><a class="ref-name" href="#hemopedia-text-char_at">hemopedia.text.char_at</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/text.blood#L81" target="_blank" rel="noopener" title="hemopedia.text.char_at on GitHub">pkg/hemopedia/text/text.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.char_at(s: [u8], at: u64) -> (u32, u64)
```

The scalar at `at` in UTF-8 `s` and its byte length. Malformed bytes read as one byte each.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-compiled"><a class="ref-name" href="#hemopedia-text-compiled">hemopedia.text.compiled</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/snippets.blood#L135" target="_blank" rel="noopener" title="hemopedia.text.compiled on GitHub">pkg/hemopedia/text/snippets.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.compiled(code: str) -> str
```

The code as the compiler sees it: hidden lines shown without their `#> ` marker.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-esc"><a class="ref-name" href="#hemopedia-text-esc">hemopedia.text.esc</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/html.blood#L21" target="_blank" rel="noopener" title="hemopedia.text.esc on GitHub">pkg/hemopedia/text/html.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.esc(s: str) -> str
```

`esc(s)` as a `str`.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-extract"><a class="ref-name" href="#hemopedia-text-extract">hemopedia.text.extract</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/snippets.blood#L213" target="_blank" rel="noopener" title="hemopedia.text.extract on GitHub">pkg/hemopedia/text/snippets.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.extract(slug: str, markdown: str) -> Vec<Snippet>
```

The checked and refused Blood blocks in a page, with their ids.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-fences"><a class="ref-name" href="#hemopedia-text-fences">hemopedia.text.fences</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/snippets.blood#L169" target="_blank" rel="noopener" title="hemopedia.text.fences on GitHub">pkg/hemopedia/text/snippets.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.fences(markdown: str) -> Vec<Fence>
```

Every fenced block in `markdown`, as the regex /^```([^\n]*)\n([\s\S]*?)^```[ \t]*$/gm finds them.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-find_from"><a class="ref-name" href="#hemopedia-text-find_from">hemopedia.text.find_from</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/text.blood#L68" target="_blank" rel="noopener" title="hemopedia.text.find_from on GitHub">pkg/hemopedia/text/text.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.find_from(s: [u8], from: u64, pat: [u8]) -> u64
```

The first offset at or after `from` where `pat` starts, or `s.len()`.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-highlight"><a class="ref-name" href="#hemopedia-text-highlight">hemopedia.text.highlight</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/highlight.blood#L596" target="_blank" rel="noopener" title="hemopedia.text.highlight on GitHub">pkg/hemopedia/text/highlight.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.highlight(code: str, lang: str) -> str
```

Highlights `code` in `lang` as HTML.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-highlight_into"><a class="ref-name" href="#hemopedia-text-highlight_into">hemopedia.text.highlight_into</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/highlight.blood#L515" target="_blank" rel="noopener" title="hemopedia.text.highlight_into on GitHub">pkg/hemopedia/text/highlight.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.highlight_into(mut out: std.bytes.Bytes, code: [u8], lang: str)
```

Highlights `code` in `lang` into `out`; languages it doesn't know are only escaped.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-is_word"><a class="ref-name" href="#hemopedia-text-is_word">hemopedia.text.is_word</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/text.blood#L54" target="_blank" rel="noopener" title="hemopedia.text.is_word on GitHub">pkg/hemopedia/text/text.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.is_word(b: u8) -> bool
```

Whether `b` is a JavaScript regex word character, `[A-Za-z0-9_]`.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-lang_of"><a class="ref-name" href="#hemopedia-text-lang_of">hemopedia.text.lang_of</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/source.blood#L7" target="_blank" rel="noopener" title="hemopedia.text.lang_of on GitHub">pkg/hemopedia/text/source.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.lang_of(name: str) -> str
```

The highlighter `highlight_into` uses for a file, by its name.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-line_count"><a class="ref-name" href="#hemopedia-text-line_count">hemopedia.text.line_count</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/source.blood#L16" target="_blank" rel="noopener" title="hemopedia.text.line_count on GitHub">pkg/hemopedia/text/source.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.line_count(text: str) -> u64
```

Lines in a file's text, counting a last line without a line feed.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-lines_into"><a class="ref-name" href="#hemopedia-text-lines_into">hemopedia.text.lines_into</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/highlight.blood#L528" target="_blank" rel="noopener" title="hemopedia.text.lines_into on GitHub">pkg/hemopedia/text/highlight.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.lines_into(mut out: std.bytes.Bytes, html: [u8])
```

Appends `html`, highlighted code, with each line in a `<span class="ln">` whose `--i` is the
line's indent in columns, so CSS can wrap a long line under its own indent. A span still open
at a line feed closes before it and opens again after it. The indent goes in a `<span class="in">`,
so CSS can keep a line from wrapping right after it, and a `<wbr>` follows each `.` or `(`
that comes before a name. Each line keeps its line feed, so the text stays the same.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-link_sig"><a class="ref-name" href="#hemopedia-text-link_sig">hemopedia.text.link_sig</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/names.blood#L72" target="_blank" rel="noopener" title="hemopedia.text.link_sig on GitHub">pkg/hemopedia/text/names.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.link_sig(names: Names, doc: Doc, text: str, html: str) -> str
```

A signature's highlighted `html` with every name it uses linked, except the name it
declares. `text` is the signature the HTML shows.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-md_into"><a class="ref-name" href="#hemopedia-text-md_into">hemopedia.text.md_into</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/source.blood#L99" target="_blank" rel="noopener" title="hemopedia.text.md_into on GitHub">pkg/hemopedia/text/source.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.md_into(mut out: std.bytes.Bytes, s: [u8])
```

Highlights Markdown into `out`: front matter and HTML comments, headings, inline code, link
targets, and each fenced block in its own language.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-other_into"><a class="ref-name" href="#hemopedia-text-other_into">hemopedia.text.other_into</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/highlight.blood#L469" target="_blank" rel="noopener" title="hemopedia.text.other_into on GitHub">pkg/hemopedia/text/highlight.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.other_into(mut out: std.bytes.Bytes, s: [u8], lang: str)
```

Highlights Rust, Zig, Go or TypeScript source into `out`.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-parse_info"><a class="ref-name" href="#hemopedia-text-parse_info">hemopedia.text.parse_info</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/snippets.blood#L96" target="_blank" rel="noopener" title="hemopedia.text.parse_info on GitHub">pkg/hemopedia/text/snippets.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.parse_info(info: str) -> Info
```

Reads a fence's info string.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-plain"><a class="ref-name" href="#hemopedia-text-plain">hemopedia.text.plain</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/html.blood#L130" target="_blank" rel="noopener" title="hemopedia.text.plain on GitHub">pkg/hemopedia/text/html.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.plain(html: [u8]) -> str
```

Text for the search index: tags become spaces, four entities are decoded, blank runs
collapse to one space and the ends are trimmed.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-push_esc"><a class="ref-name" href="#hemopedia-text-push_esc">hemopedia.text.push_esc</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/html.blood#L6" target="_blank" rel="noopener" title="hemopedia.text.push_esc on GitHub">pkg/hemopedia/text/html.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.push_esc(mut out: std.bytes.Bytes, s: [u8])
```

Appends `s` with `& < > "` escaped.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-push_escaped"><a class="ref-name" href="#hemopedia-text-push_escaped">hemopedia.text.push_escaped</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/highlight.blood#L8" target="_blank" rel="noopener" title="hemopedia.text.push_escaped on GitHub">pkg/hemopedia/text/highlight.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.push_escaped(mut out: std.bytes.Bytes, s: [u8])
```

Appends `s` with `&`, `<` and `>` escaped.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-push_filter"><a class="ref-name" href="#hemopedia-text-push_filter">hemopedia.text.push_filter</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/text.blood#L100" target="_blank" rel="noopener" title="hemopedia.text.push_filter on GitHub">pkg/hemopedia/text/text.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.push_filter(mut out: std.bytes.Bytes, what: str)
```

A box that narrows the list after it. Hidden until the page's script runs.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-push_json_str"><a class="ref-name" href="#hemopedia-text-push_json_str">hemopedia.text.push_json_str</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/html.blood#L198" target="_blank" rel="noopener" title="hemopedia.text.push_json_str on GitHub">pkg/hemopedia/text/html.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.push_json_str(mut out: std.bytes.Bytes, s: [u8])
```

Appends `s` as JSON.stringify writes a string.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-push_text"><a class="ref-name" href="#hemopedia-text-push_text">hemopedia.text.push_text</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/html.blood#L28" target="_blank" rel="noopener" title="hemopedia.text.push_text on GitHub">pkg/hemopedia/text/html.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.push_text(mut out: std.bytes.Bytes, s: [u8])
```

Appends text the way marked escapes it: `& < > " '`.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-render"><a class="ref-name" href="#hemopedia-text-render">hemopedia.text.render</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/render.blood#L482" target="_blank" rel="noopener" title="hemopedia.text.render on GitHub">pkg/hemopedia/text/render.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.render(site: Site, doc: Doc, body: str) -> Rendered
```

Renders a page's Markdown body.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-safe_url"><a class="ref-name" href="#hemopedia-text-safe_url">hemopedia.text.safe_url</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/render.blood#L123" target="_blank" rel="noopener" title="hemopedia.text.safe_url on GitHub">pkg/hemopedia/text/render.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.safe_url(url: [u8]) -> [u8]
```

`url`, or `#` when its scheme could run script.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-shell"><a class="ref-name" href="#hemopedia-text-shell">hemopedia.text.shell</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/highlight.blood#L439" target="_blank" rel="noopener" title="hemopedia.text.shell on GitHub">pkg/hemopedia/text/highlight.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.shell(src: str) -> str
```

Highlights shell commands.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-shell_into"><a class="ref-name" href="#hemopedia-text-shell_into">hemopedia.text.shell_into</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/highlight.blood#L427" target="_blank" rel="noopener" title="hemopedia.text.shell_into on GitHub">pkg/hemopedia/text/highlight.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.shell_into(mut out: std.bytes.Bytes, s: [u8])
```

Highlights shell commands into `out`: the command, flags, operators, quoted words and comments.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-slice_units"><a class="ref-name" href="#hemopedia-text-slice_units">hemopedia.text.slice_units</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/html.blood#L168" target="_blank" rel="noopener" title="hemopedia.text.slice_units on GitHub">pkg/hemopedia/text/html.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.slice_units(s: str, units: u64) -> str
```

The first `units` UTF-16 code units of `s`, like JavaScript's `s.slice(0, units)`.
A cut inside a surrogate pair keeps the whole character.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-slugify"><a class="ref-name" href="#hemopedia-text-slugify">hemopedia.text.slugify</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/html.blood#L55" target="_blank" rel="noopener" title="hemopedia.text.slugify on GitHub">pkg/hemopedia/text/html.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.slugify(html: [u8]) -> str
```

A heading's id: lower case, tags, entities and quotes dropped, other runs become `-`.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-snippet_id"><a class="ref-name" href="#hemopedia-text-snippet_id">hemopedia.text.snippet_id</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/snippets.blood#L151" target="_blank" rel="noopener" title="hemopedia.text.snippet_id on GitHub">pkg/hemopedia/text/snippets.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.snippet_id(slug: str, code: str) -> str
```

`slug-` plus the first 10 hex digits of the SHA-256 of the compiled code.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-source_view_into"><a class="ref-name" href="#hemopedia-text-source_view_into">hemopedia.text.source_view_into</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/source.blood#L27" target="_blank" rel="noopener" title="hemopedia.text.source_view_into on GitHub">pkg/hemopedia/text/source.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.source_view_into(mut out: std.bytes.Bytes, text: str, lang: str, anchors: bool)
```

`text` highlighted as `lang` in a `src-view` box, with a number for each line. With `anchors`
each number is a link to itself (`#L12`); without, they are plain text, for a box shown inside
another page.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-space_len"><a class="ref-name" href="#hemopedia-text-space_len">hemopedia.text.space_len</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/text.blood#L8" target="_blank" rel="noopener" title="hemopedia.text.space_len on GitHub">pkg/hemopedia/text/text.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.space_len(s: [u8], at: u64) -> u64
```

Byte length of the JavaScript `\s` character at `at` in `s`, or 0 when there is none.
Covers ASCII space, tab, LF, VT, FF and CR plus the Unicode spaces JavaScript counts.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-starts_at"><a class="ref-name" href="#hemopedia-text-starts_at">hemopedia.text.starts_at</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/text.blood#L59" target="_blank" rel="noopener" title="hemopedia.text.starts_at on GitHub">pkg/hemopedia/text/text.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.starts_at(s: [u8], at: u64, pre: [u8]) -> bool
```

Whether `s[at..]` starts with `pre`.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-strip_links"><a class="ref-name" href="#hemopedia-text-strip_links">hemopedia.text.strip_links</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/html.blood#L100" target="_blank" rel="noopener" title="hemopedia.text.strip_links on GitHub">pkg/hemopedia/text/html.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.strip_links(html: [u8]) -> str
```

Drops every `<a ...>` and `</a>`, as `.replace(/<a[^>]*>|<\/a>/g, '')`.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-target"><a class="ref-name" href="#hemopedia-text-target">hemopedia.text.target</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/names.blood#L23" target="_blank" rel="noopener" title="hemopedia.text.target on GitHub">pkg/hemopedia/text/names.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.target(names: Names, doc: Doc, text: str) -> Option<str>
```

Where the inline code `text` in `doc` is documented, or none.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-to_text"><a class="ref-name" href="#hemopedia-text-to_text">hemopedia.text.to_text</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/html.blood#L43" target="_blank" rel="noopener" title="hemopedia.text.to_text on GitHub">pkg/hemopedia/text/html.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.to_text(b: std.bytes.Bytes) -> str
```

The bytes of `b` as text. Every builder here appends whole UTF-8 sequences.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-trim"><a class="ref-name" href="#hemopedia-text-trim">hemopedia.text.trim</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/text.blood#L31" target="_blank" rel="noopener" title="hemopedia.text.trim on GitHub">pkg/hemopedia/text/text.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.trim(s: [u8]) -> [u8]
```

`s.trim()` as JavaScript does it.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-trim_str"><a class="ref-name" href="#hemopedia-text-trim_str">hemopedia.text.trim_str</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/text.blood#L48" target="_blank" rel="noopener" title="hemopedia.text.trim_str on GitHub">pkg/hemopedia/text/text.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.trim_str(s: str) -> str
```

`s.trim()` as JavaScript does it, as a `str`.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-upto"><a class="ref-name" href="#hemopedia-text-upto">hemopedia.text.upto</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/text.blood#L94" target="_blank" rel="noopener" title="hemopedia.text.upto on GitHub">pkg/hemopedia/text/text.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.upto(h: [u8], at: u64, end: [u8]) -> str
```

The text of `h` from `at` up to `end`, or to the end of `h`; "" when `at` is past the end.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-uri_component"><a class="ref-name" href="#hemopedia-text-uri_component">hemopedia.text.uri_component</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/html.blood#L181" target="_blank" rel="noopener" title="hemopedia.text.uri_component on GitHub">pkg/hemopedia/text/html.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.uri_component(s: [u8]) -> str
```

`encodeURIComponent(s)`.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-visible"><a class="ref-name" href="#hemopedia-text-visible">hemopedia.text.visible</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/snippets.blood#L115" target="_blank" rel="noopener" title="hemopedia.text.visible on GitHub">pkg/hemopedia/text/snippets.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.text.visible(code: str) -> str
```

The code as the page shows it: hidden lines dropped.



<!-- /untrusted -->


## Constants

<div class="ref-item" id="hemopedia-text-UNTRUSTED_END"><a class="ref-name" href="#hemopedia-text-UNTRUSTED_END">hemopedia.text.UNTRUSTED_END</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/text.blood#L110" target="_blank" rel="noopener" title="hemopedia.text.UNTRUSTED_END on GitHub">pkg/hemopedia/text/text.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const hemopedia.text.UNTRUSTED_END: str
```



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-text-UNTRUSTED_START"><a class="ref-name" href="#hemopedia-text-UNTRUSTED_START">hemopedia.text.UNTRUSTED_START</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/text.blood#L109" target="_blank" rel="noopener" title="hemopedia.text.UNTRUSTED_START on GitHub">pkg/hemopedia/text/text.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const hemopedia.text.UNTRUSTED_START: str
```

Lines that mark a part of a trusted page's Markdown as written by someone nobody here
reviewed, such as a community package's doc comments. hemopedia.text renders that part as it renders
a README, and hemopedia's agent Markdown keeps it as text. Each is a line of its own with blank
lines around it. Whoever writes the part between them must take `&lt;!--` out of it, so that it
can't end the part itself.



<!-- /untrusted -->


## Trait implementations

<p class="ref-impls"><code id="hemopedia-text-Eq_for_Fence">Eq for hemopedia.text.Fence</code> <code id="hemopedia-text-Eq_for_Info">Eq for hemopedia.text.Info</code> <code id="hemopedia-text-Eq_for_Mode">Eq for hemopedia.text.Mode</code> <code id="hemopedia-text-Eq_for_Snippet">Eq for hemopedia.text.Snippet</code> <code id="hemopedia-text-Show_for_Fence">Show for hemopedia.text.Fence</code> <code id="hemopedia-text-Show_for_Info">Show for hemopedia.text.Info</code> <code id="hemopedia-text-Show_for_Mode">Show for hemopedia.text.Mode</code> <code id="hemopedia-text-Show_for_Snippet">Show for hemopedia.text.Snippet</code></p>


## Files

| File | Items |
|---|---|
| [pkg/hemopedia/text/highlight.blood](https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/highlight.blood) | 9 |
| [pkg/hemopedia/text/html.blood](https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/html.blood) | 10 |
| [pkg/hemopedia/text/names.blood](https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/names.blood) | 3 |
| [pkg/hemopedia/text/render.blood](https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/render.blood) | 7 |
| [pkg/hemopedia/text/snippets.blood](https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/snippets.blood) | 10 |
| [pkg/hemopedia/text/source.blood](https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/source.blood) | 4 |
| [pkg/hemopedia/text/text.blood](https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/text/text.blood) | 11 |

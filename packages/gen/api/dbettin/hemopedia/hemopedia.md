---
title: hemopedia
description: API reference pages for Blood code, the layout the unofficial Blood docs use for std and for packages. `markdown` writes a page's items by kind, Traits first, each with its example; `page` turns the rendered HTML into cards with an index, methods inside their type, and examples you can run. Pure: no capabilities. 23 public items.
---

<!-- untrusted -->

API reference pages for Blood code, the layout the unofficial Blood docs use for std and for packages. `markdown` writes a page's items by kind, Traits first, each with its example; `page` turns the rendered HTML into cards with an index, methods inside their type, and examples you can run. Pure: no capabilities.

<!-- /untrusted -->

```sh
blood pkg add github:dbettin/hemopedia --rev 3e3e4a075a1e3a0284d24eb1d8971596d1a9a736 --path pkg/hemopedia --name hemopedia
```

## API

Generated with `blood map` and `blood show` from blood 0.0.28. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="hemopedia-Example"><a class="ref-name" href="#hemopedia-Example">hemopedia.Example</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/reference.blood#L13" target="_blank" rel="noopener" title="hemopedia.Example on GitHub">pkg/hemopedia/reference.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct hemopedia.Example { top: str, body: str, main: str, dep: str, add: str }
```

An item's example: the lines of a `main`, and the code they need above it (types, impls).
`main` is the line that opens it, such as `pub fn main() needs { std.sys.Stdio } fails { .. }`.
`dep` names the package the example adds, or is "". `add` is the command that adds it, or ""
for `blood pkg add DEP`, which works for Blood's own.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-Item"><a class="ref-name" href="#hemopedia-Item">hemopedia.Item</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/reference.blood#L24" target="_blank" rel="noopener" title="hemopedia.Item on GitHub">pkg/hemopedia/reference.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct hemopedia.Item { name: str, kind: str, file: str, url: str, text: str, example: Example }
```

One item of a reference page. `text` is the Markdown after its name, or for a trait
implementation the HTML of what implements what. An empty `example.body` means none.

- `kind: str`: As `blood map` names it (`struct`, `fn`, `impl`), or `op` and `method` for the members of services and traits.
- `url: str`: Where its source is on the web.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-Options"><a class="ref-name" href="#hemopedia-Options">hemopedia.Options</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/page.blood#L8" target="_blank" rel="noopener" title="hemopedia.Options on GitHub">pkg/hemopedia/page.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct hemopedia.Options { prefixes: std.Vec<str>, build: str, assets: str }
```

How `page` lays a page out.

- `prefixes: std.Vec<str>`: Names drop the first of these that fits, in the index: `std.time.` makes `std.time.Date` read `Date`.
- `build: str`: Where the page's script POSTs an example to compile it to wasm32-wasip1, such as `/api/build`. "" leaves the Run button off.
- `assets: str`: The folder `hemopedia.css` and `hemopedia.js` are served from, such as `assets/`, which the page links to; "" when the site includes them itself.



<!-- /untrusted -->


## Functions

<div class="ref-item" id="hemopedia-agent_markdown"><a class="ref-name" href="#hemopedia-agent_markdown">hemopedia.agent_markdown</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/agent.blood#L121" target="_blank" rel="noopener" title="hemopedia.agent_markdown on GitHub">pkg/hemopedia/agent.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.agent_markdown(markdown: str) -> str
```

`markdown` with the site's HTML as plain Markdown, and no runs of blank lines.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-anchor"><a class="ref-name" href="#hemopedia-anchor">hemopedia.anchor</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/reference.blood#L81" target="_blank" rel="noopener" title="hemopedia.anchor on GitHub">pkg/hemopedia/reference.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.anchor(name: str) -> str
```

An item's HTML id: each run of characters outside `[A-Za-z0-9_]` becomes `-`.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-attr_escape"><a class="ref-name" href="#hemopedia-attr_escape">hemopedia.attr_escape</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/reference.blood#L136" target="_blank" rel="noopener" title="hemopedia.attr_escape on GitHub">pkg/hemopedia/reference.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.attr_escape(s: str) -> str
```

`s` as an attribute value: `&`, `"`, `<` and `>` escaped.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-examples"><a class="ref-name" href="#hemopedia-examples">hemopedia.examples</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/examples.blood#L49" target="_blank" rel="noopener" title="hemopedia.examples on GitHub">pkg/hemopedia/examples.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.examples(src: str, dep: str) -> Map<str, Example>
```

The examples in `src` by the name of the item each is for. `dep` is the package of Blood's
own they use, or "".



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-fence"><a class="ref-name" href="#hemopedia-fence">hemopedia.fence</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/reference.blood#L239" target="_blank" rel="noopener" title="hemopedia.fence on GitHub">pkg/hemopedia/reference.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.fence(code: str) -> str
```

A code fence for `code`: three backticks, or one more than the longest run of them in `code`,
so that no line of it can end the block.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-first_sentence"><a class="ref-name" href="#hemopedia-first_sentence">hemopedia.first_sentence</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/page.blood#L148" target="_blank" rel="noopener" title="hemopedia.first_sentence on GitHub">pkg/hemopedia/page.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.first_sentence(doc: str) -> str
```

The first sentence of the first paragraph in `doc`, as HTML: up to the first `.` followed by
a space or the paragraph's end, outside any tag or element.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-inline_html"><a class="ref-name" href="#hemopedia-inline_html">hemopedia.inline_html</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/agent.blood#L39" target="_blank" rel="noopener" title="hemopedia.inline_html on GitHub">pkg/hemopedia/agent.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.inline_html(line: str) -> str
```

One line with inline HTML as Markdown: `<code>` becomes backticks, `<b>` bold, `<a href>`
a link, `<li>` a list item, and wrappers such as `<div>` and `<span>` go. Text in backticks
is left alone.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-item_section"><a class="ref-name" href="#hemopedia-item_section">hemopedia.item_section</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/agent.blood#L198" target="_blank" rel="noopener" title="hemopedia.item_section on GitHub">pkg/hemopedia/agent.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.item_section(markdown: str, anchor: str) -> Option<str>
```

The part of `markdown`'s output for the item with HTML id `anchor`: its signature block, doc
text and example, up to the next item or heading, or none.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-locale_compare"><a class="ref-name" href="#hemopedia-locale_compare">hemopedia.locale_compare</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/reference.blood#L112" target="_blank" rel="noopener" title="hemopedia.locale_compare on GitHub">pkg/hemopedia/reference.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.locale_compare(a: str, b: str) -> Ordering
```

`a.localeCompare(b)` for names and paths of `[A-Za-z0-9_./-]`: letters compare without case
first, then lower case sorts before upper case at the first difference.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-main_line"><a class="ref-name" href="#hemopedia-main_line">hemopedia.main_line</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/examples.blood#L39" target="_blank" rel="noopener" title="hemopedia.main_line on GitHub">pkg/hemopedia/examples.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.main_line(line: str) -> str
```

`pub fn main() needs { .. } fails { .. }` for `fn ex_x() needs { .. } fails { .. } {`, or ""
when the line isn't a function without parameters.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-markdown"><a class="ref-name" href="#hemopedia-markdown">hemopedia.markdown</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/reference.blood#L169" target="_blank" rel="noopener" title="hemopedia.markdown on GitHub">pkg/hemopedia/reference.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.markdown(items: [Item], file_url: str) -> str
```

The Markdown of a page's items: a section per kind, sorted by name, then a table of the files
they're in. Each type, trait and service is followed by its methods and operations. The ones
of a type that isn't on the page, such as `str`, keep a section. `file_url` is what a file's
path is appended to, or "" to leave files and items without links.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-no_example"><a class="ref-name" href="#hemopedia-no_example">hemopedia.no_example</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/reference.blood#L37" target="_blank" rel="noopener" title="hemopedia.no_example on GitHub">pkg/hemopedia/reference.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.no_example() -> Example
```

No example.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-owner_of"><a class="ref-name" href="#hemopedia-owner_of">hemopedia.owner_of</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/reference.blood#L61" target="_blank" rel="noopener" title="hemopedia.owner_of on GitHub">pkg/hemopedia/reference.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.owner_of(name: str) -> str
```

`std.Vec` for `std.Vec.push`, or "" for a name without a dot.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-page"><a class="ref-name" href="#hemopedia-page">hemopedia.page</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/page.blood#L282" target="_blank" rel="noopener" title="hemopedia.page on GitHub">pkg/hemopedia/page.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.page(html: str, o: Options) -> str
```

A page's HTML laid out as a reference, when it holds `markdown`'s items: else unchanged.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-tag_attr"><a class="ref-name" href="#hemopedia-tag_attr">hemopedia.tag_attr</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/agent.blood#L11" target="_blank" rel="noopener" title="hemopedia.tag_attr on GitHub">pkg/hemopedia/agent.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.tag_attr(tag: str, name: str) -> str
```

The value of attribute `name` in the tag text `tag`, entities decoded, or "".



<!-- /untrusted -->


## Constants

<div class="ref-item" id="hemopedia-BADGE"><a class="ref-name" href="#hemopedia-BADGE">hemopedia.BADGE</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/badge.blood#L5" target="_blank" rel="noopener" title="hemopedia.BADGE on GitHub">pkg/hemopedia/badge.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const hemopedia.BADGE: str
```

The "Made with hemopedia" badge, an inline SVG for a page's footer. It takes the page's colors
(`--ink`, `--ink-2`, `--red`), and its words are outlines, so it needs no font.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-CSS"><a class="ref-name" href="#hemopedia-CSS">hemopedia.CSS</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/css.blood#L5" target="_blank" rel="noopener" title="hemopedia.CSS on GitHub">pkg/hemopedia/css.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const hemopedia.CSS: str
```

The stylesheet `page`'s HTML needs, as `assets/hemopedia.css`. It reads the site's colors and
fonts (`--panel`, `--ink`, `--mono`, `--sans` and the like) and falls back to dark ones.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-JS"><a class="ref-name" href="#hemopedia-JS">hemopedia.JS</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/js.blood#L7" target="_blank" rel="noopener" title="hemopedia.JS on GitHub">pkg/hemopedia/js.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const hemopedia.JS: str
```

The script `page`'s HTML needs, as `assets/hemopedia.js`: the index's filter, opening a method
a link points at, and the examples' buttons. Run POSTs the whole program to the page's build
URL and runs the wasm32-wasip1 module it gets back in a worker, with only `fd_write` and
`proc_exit`, for at most 5 s.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-START"><a class="ref-name" href="#hemopedia-START">hemopedia.START</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/reference.blood#L40" target="_blank" rel="noopener" title="hemopedia.START on GitHub">pkg/hemopedia/reference.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const hemopedia.START: str
```

What comes before a page's items in its Markdown, and where `page` puts its index.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-TAGS"><a class="ref-name" href="#hemopedia-TAGS">hemopedia.TAGS</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/agent.blood#L8" target="_blank" rel="noopener" title="hemopedia.TAGS on GitHub">pkg/hemopedia/agent.blood ↗</a></div>

<!-- untrusted -->

```blood sig
const hemopedia.TAGS: [str; 21]
```

The tags turned into Markdown or dropped. Any other `<`, such as `Vec<T>` in prose, stays.



<!-- /untrusted -->


## Trait implementations

<p class="ref-impls"><code id="hemopedia-Eq_for_Example">Eq for hemopedia.Example</code> <code id="hemopedia-Eq_for_Item">Eq for hemopedia.Item</code> <code id="hemopedia-Show_for_Example">Show for hemopedia.Example</code> <code id="hemopedia-Show_for_Item">Show for hemopedia.Item</code></p>


## Files

| File | Items |
|---|---|
| [pkg/hemopedia/agent.blood](https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/agent.blood) | 5 |
| [pkg/hemopedia/badge.blood](https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/badge.blood) | 1 |
| [pkg/hemopedia/css.blood](https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/css.blood) | 1 |
| [pkg/hemopedia/examples.blood](https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/examples.blood) | 2 |
| [pkg/hemopedia/js.blood](https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/js.blood) | 1 |
| [pkg/hemopedia/page.blood](https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/page.blood) | 3 |
| [pkg/hemopedia/reference.blood](https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/reference.blood) | 10 |

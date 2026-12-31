---
title: hemopedia.gen
description: API docs for any Blood workspace or package, like `cargo doc`. Reads the source with `blood map` and `blood show`, and writes a page per package with every public item, its doc comment, its example and its source line, as Markdown and HTML, with a search index and an llms.txt. `hemopedia_cli` is the command that runs it. 61 public items.
---

<!-- untrusted -->

API docs for any Blood workspace or package, like `cargo doc`. Reads the source with `blood map` and `blood show`, and writes a page per package with every public item, its doc comment, its example and its source line, as Markdown and HTML, with a search index and an llms.txt. `hemopedia_cli` is the command that runs it.

<!-- /untrusted -->

```sh
blood pkg add github:dbettin/hemopedia --rev 3e3e4a075a1e3a0284d24eb1d8971596d1a9a736 --path pkg/hemopedia/gen --name hemopedia.gen
```

## API

Generated with `blood map` and `blood show` from blood 0.0.28. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="hemopedia-gen-Args"><a class="ref-name" href="#hemopedia-gen-Args">hemopedia.gen.Args</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/main.blood#L28" target="_blank" rel="noopener" title="hemopedia.gen.Args on GitHub">pkg/hemopedia/gen/main.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct hemopedia.gen.Args { project: str, out: str, repo: std.Option<str>, rev: std.Option<str>, examples: str, build: str, markdown: bool, guides: std.Vec<str>, foot: std.Vec<str>, style: str, badge: bool }
```

The command's settings, from its arguments.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-Failed"><a class="ref-name" href="#hemopedia-gen-Failed">hemopedia.gen.Failed</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/run.blood#L6" target="_blank" rel="noopener" title="hemopedia.gen.Failed on GitHub">pkg/hemopedia/gen/run.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct hemopedia.gen.Failed { why: str }
```

A command failed or printed something the generator can't read.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-Generated"><a class="ref-name" href="#hemopedia-gen-Generated">hemopedia.gen.Generated</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/project.blood#L44" target="_blank" rel="noopener" title="hemopedia.gen.Generated on GitHub">pkg/hemopedia/gen/project.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct hemopedia.gen.Generated { title: str, about: str, packages: std.Vec<Package>, slugs: std.Vec<str>, counts: std.Vec<u64>, version: str, guides: std.Vec<Guide>, repo: str }
```

What `generate` wrote.

- `title: str`: The project's name: its root package, else its repository's name, else its first package's.
- `about: str`: What the README's first paragraph says, or "".
- `slugs: std.Vec<str>`: Each package's page slug, in the order of `packages`.
- `counts: std.Vec<u64>`: Public items in each package, in the order of `packages`.
- `version: str`: The `blood --version` that read the source, such as `blood 0.0.26`.
- `repo: str`: `Options.repo`.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-Grouped"><a class="ref-name" href="#hemopedia-gen-Grouped">hemopedia.gen.Grouped</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/items.blood#L210" target="_blank" rel="noopener" title="hemopedia.gen.Grouped on GitHub">pkg/hemopedia/gen/items.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct hemopedia.gen.Grouped { pages: std.Vec<str>, items: std.Map<str, std.Vec<Item>>, home: std.Map<str, str>, rows: std.Vec<str> }
```

Items split into pages, with where each one's docs live.

- `pages: std.Vec<str>`: Page slugs, sorted.
- `home: std.Map<str, str>`: Item name to URL, to turn ``std.x.y`` references into links.
- `rows: std.Vec<str>`: The items of index.json: name, URL and search text, as JSON arrays.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-Guide"><a class="ref-name" href="#hemopedia-gen-Guide">hemopedia.gen.Guide</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/guides.blood#L8" target="_blank" rel="noopener" title="hemopedia.gen.Guide on GitHub">pkg/hemopedia/gen/guides.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct hemopedia.gen.Guide { path: str, slug: str, title: str, about: str, foot: bool }
```

A guide's page.

- `path: str`: The file, from the project root.
- `title: str`: Its first heading, or its slug.
- `about: str`: Its first paragraph, or "".
- `foot: bool`: Whether the footer links it instead of the menu.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-Item"><a class="ref-name" href="#hemopedia-gen-Item">hemopedia.gen.Item</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/items.blood#L10" target="_blank" rel="noopener" title="hemopedia.gen.Item on GitHub">pkg/hemopedia/gen/items.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct hemopedia.gen.Item { name: str, file: str, kind: str, sig: str, doc: str, module: str }
```

One public item as `blood map` lists it; `doc` is "" when it has none. `module` is the folder
of the package it's in, from the project root.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-Options"><a class="ref-name" href="#hemopedia-gen-Options">hemopedia.gen.Options</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/project.blood#L15" target="_blank" rel="noopener" title="hemopedia.gen.Options on GitHub">pkg/hemopedia/gen/project.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct hemopedia.gen.Options { repo: str, rev: str, examples: str, known: std.Map<str, str>, guides: std.Vec<str>, foot: std.Vec<str> }
```

What `generate` documents and where its links go.

- `repo: str`: The project's repository on GitHub, such as `https://github.com/me/thing`. Source links and install commands use it; "" leaves both out.
- `rev: str`: The tag or commit links and install commands pin, such as `v1.2.0`.
- `examples: str`: A folder of the project with examples, read as `hemopedia.examples` reads a file; "" or a missing folder for none.
- `known: std.Map<str, str>`: Links for names outside the project, such as std's: full name to URL.
- `guides: std.Vec<str>`: Markdown files of the project, from its root, that become pages, in menu order. With any, the README is the whole overview and its HTML and images are kept, so pass them only for a project you trust.
- `foot: std.Vec<str>`: More guides, linked from every page's footer instead of the menu, such as an About page.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-Package"><a class="ref-name" href="#hemopedia-gen-Package">hemopedia.gen.Package</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/project.blood#L37" target="_blank" rel="noopener" title="hemopedia.gen.Package on GitHub">pkg/hemopedia/gen/project.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct hemopedia.gen.Package { dir: str, name: str, about: str }
```

A package of a project: its folder from the project root ("" for the root), its manifest name
and the doc comment above its manifest.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-Source"><a class="ref-name" href="#hemopedia-gen-Source">hemopedia.gen.Source</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/source.blood#L6" target="_blank" rel="noopener" title="hemopedia.gen.Source on GitHub">pkg/hemopedia/gen/source.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct hemopedia.gen.Source { repo: str, rev: str, lines: std.Map<str, u64> }
```

Definitions by `FILE NAME`, such as `std/uuid.blood std.Uuid.parse`, each with its line.

- `repo: str`: The repository on GitHub, such as `https://github.com/anomalyco/blood`, or "" for no links.
- `rev: str`: The tag or commit the links use, such as `v0.0.26`.



<!-- /untrusted -->


## Functions

<div class="ref-item" id="hemopedia-gen-add_definitions"><a class="ref-name" href="#hemopedia-gen-add_definitions">hemopedia.gen.add_definitions</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/source.blood#L43" target="_blank" rel="noopener" title="hemopedia.gen.add_definitions on GitHub">pkg/hemopedia/gen/source.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.add_definitions(mut lines: Map<str, u64>, file: str, text: str)
```

Adds the definitions in `text`, the source of `file`, to `lines`. The first one of a name wins.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-add_members"><a class="ref-name" href="#hemopedia-gen-add_members">hemopedia.gen.add_members</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/items.blood#L62" target="_blank" rel="noopener" title="hemopedia.gen.add_members on GitHub">pkg/hemopedia/gen/items.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.add_members(move items: Vec<Item>, project: str) -> Vec<Item> needs { std.sys.Process, std.sys.Env } fails { std.sys.IoError, std.json.Bad, Failed }
```



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-add_tree"><a class="ref-name" href="#hemopedia-gen-add_tree">hemopedia.gen.add_tree</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/source.blood#L68" target="_blank" rel="noopener" title="hemopedia.gen.add_tree on GitHub">pkg/hemopedia/gen/source.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.add_tree(mut lines: Map<str, u64>, root: str, dir: str) needs { std.sys.Fs } fails { std.sys.IoError, std.Malformed }
```

Adds the definitions in every `.blood` file under `dir`, a folder of `root`, to `lines`.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-blood_path"><a class="ref-name" href="#hemopedia-gen-blood_path">hemopedia.gen.blood_path</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/run.blood#L9" target="_blank" rel="noopener" title="hemopedia.gen.blood_path on GitHub">pkg/hemopedia/gen/run.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.blood_path() -> str needs { std.sys.Env }
```

The compiler to run: `$BLOOD`, else `blood` on the `PATH`.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-clean_sig"><a class="ref-name" href="#hemopedia-gen-clean_sig">hemopedia.gen.clean_sig</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/text.blood#L22" target="_blank" rel="noopener" title="hemopedia.gen.clean_sig on GitHub">pkg/hemopedia/gen/text.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.clean_sig(s: str) -> str
```

A signature on one line: `r#` dropped, whitespace runs become one space, `( ` and `, )`
closed up, then trimmed.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-clear_output"><a class="ref-name" href="#hemopedia-gen-clear_output">hemopedia.gen.clear_output</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/project.blood#L192" target="_blank" rel="noopener" title="hemopedia.gen.clear_output on GitHub">pkg/hemopedia/gen/project.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.clear_output(out: str) needs { std.sys.Fs } fails { std.sys.IoError, Failed }
```

Empties `out` for a new set of pages, or makes it. A folder that holds anything but a set this
generator wrote is left alone, so a wrong path can't delete someone's files.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-count_real"><a class="ref-name" href="#hemopedia-gen-count_real">hemopedia.gen.count_real</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/items.blood#L151" target="_blank" rel="noopener" title="hemopedia.gen.count_real on GitHub">pkg/hemopedia/gen/items.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.count_real(xs: [Item]) -> u64
```



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-environment"><a class="ref-name" href="#hemopedia-gen-environment">hemopedia.gen.environment</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/run.blood#L14" target="_blank" rel="noopener" title="hemopedia.gen.environment on GitHub">pkg/hemopedia/gen/run.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.environment(no_color: bool) -> Vec<str> needs { std.sys.Env }
```

The process environment, plus `NO_COLOR=1` when `no_color`.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-find_packages"><a class="ref-name" href="#hemopedia-gen-find_packages">hemopedia.gen.find_packages</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/project.blood#L102" target="_blank" rel="noopener" title="hemopedia.gen.find_packages on GitHub">pkg/hemopedia/gen/project.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.find_packages(root: str, dir: str, mut out: Vec<Package>) needs { std.sys.Fs } fails { std.sys.IoError, std.Malformed }
```

The packages in `dir` of `root` and the folders below it, parents first.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-first_paragraph"><a class="ref-name" href="#hemopedia-gen-first_paragraph">hemopedia.gen.first_paragraph</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/project.blood#L166" target="_blank" rel="noopener" title="hemopedia.gen.first_paragraph on GitHub">pkg/hemopedia/gen/project.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.first_paragraph(md: str) -> str
```

The first paragraph of a README that is plain text: not a heading, a badge, an image or a
list. HTML tags around it, as in a centered header, are dropped.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-fresh_dir"><a class="ref-name" href="#hemopedia-gen-fresh_dir">hemopedia.gen.fresh_dir</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/items.blood#L266" target="_blank" rel="noopener" title="hemopedia.gen.fresh_dir on GitHub">pkg/hemopedia/gen/items.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.fresh_dir(out: str) needs { std.sys.Fs } fails { std.sys.IoError }
```

Empties or creates the folder `out`.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-front_matter"><a class="ref-name" href="#hemopedia-gen-front_matter">hemopedia.gen.front_matter</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/items.blood#L179" target="_blank" rel="noopener" title="hemopedia.gen.front_matter on GitHub">pkg/hemopedia/gen/items.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.front_matter(title: str, description: str) -> str
```

The front matter of a generated page.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-generate"><a class="ref-name" href="#hemopedia-gen-generate">hemopedia.gen.generate</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/project.blood#L213" target="_blank" rel="noopener" title="hemopedia.gen.generate on GitHub">pkg/hemopedia/gen/project.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.generate(root: str, out: str, o: Options) -> Generated needs { std.sys.Fs, std.sys.Process, std.sys.Env } fails { std.sys.IoError, std.Malformed, std.json.Bad, Failed }
```

Writes the API docs of the project in `root` into `out`, which is emptied first: OVERVIEW.md,
one SLUG.md per package, INDEX and llms.txt. Runs `blood` in `root`, which needs its
dependencies fetched (`blood pkg fetch`).



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-github_path"><a class="ref-name" href="#hemopedia-gen-github_path">hemopedia.gen.github_path</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/project.blood#L123" target="_blank" rel="noopener" title="hemopedia.gen.github_path on GitHub">pkg/hemopedia/gen/project.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.github_path(url: str) -> str
```

`owner/repo` for a GitHub URL such as `https://github.com/owner/repo.git` or
`git@github.com:owner/repo`, or "".



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-group"><a class="ref-name" href="#hemopedia-gen-group">hemopedia.gen.group</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/items.blood#L222" target="_blank" rel="noopener" title="hemopedia.gen.group on GitHub">pkg/hemopedia/gen/items.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.group(items: Vec<Item>, page: (Item) -> str, move known: Map<str, str>) -> Grouped
```

Splits `items` into pages, `SLUG.html`, by the slug `page` gives each; an item whose slug is ""
is left out. `known` holds links from another reference.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-heading_rows"><a class="ref-name" href="#hemopedia-gen-heading_rows">hemopedia.gen.heading_rows</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/guides.blood#L133" target="_blank" rel="noopener" title="hemopedia.gen.heading_rows on GitHub">pkg/hemopedia/gen/guides.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.heading_rows(title: str, slug: str, md: str) -> Vec<str>
```

Search rows for the headings of the page `slug`, as `group` writes an item's: `TITLE: HEADING`,
its URL and the first paragraph under it. The ids are the ones hemopedia.text gives the headings.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-install_command"><a class="ref-name" href="#hemopedia-gen-install_command">hemopedia.gen.install_command</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/project.blood#L133" target="_blank" rel="noopener" title="hemopedia.gen.install_command on GitHub">pkg/hemopedia/gen/project.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.install_command(o: Options, p: Package) -> str
```

The command that adds `p` from the project's GitHub repository at `rev`, or "".



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-is_alnum"><a class="ref-name" href="#hemopedia-gen-is_alnum">hemopedia.gen.is_alnum</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/text.blood#L11" target="_blank" rel="noopener" title="hemopedia.gen.is_alnum on GitHub">pkg/hemopedia/gen/text.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.is_alnum(b: u8) -> bool
```

Whether `b` is an ASCII letter or digit.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-is_space"><a class="ref-name" href="#hemopedia-gen-is_space">hemopedia.gen.is_space</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/text.blood#L6" target="_blank" rel="noopener" title="hemopedia.gen.is_space on GitHub">pkg/hemopedia/gen/text.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.is_space(b: u8) -> bool
```

Whether `b` is ASCII whitespace.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-item_sections"><a class="ref-name" href="#hemopedia-gen-item_sections">hemopedia.gen.item_sections</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/items.blood#L192" target="_blank" rel="noopener" title="hemopedia.gen.item_sections on GitHub">pkg/hemopedia/gen/items.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.item_sections(xs: Vec<Item>, home: Map<str, str>, src: Source, examples: Map<str, hemopedia.Example>, trusted: bool) -> str
```

The items of one page, by kind, each with its example from `examples` when it has one. Files
and items link to `src`. Unless `trusted`, as for a community project, the signatures and doc
comments are marked `untrusted`.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-link_refs"><a class="ref-name" href="#hemopedia-gen-link_refs">hemopedia.gen.link_refs</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/items.blood#L130" target="_blank" rel="noopener" title="hemopedia.gen.link_refs on GitHub">pkg/hemopedia/gen/items.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.link_refs(doc: str, home: Map<str, str>) -> str
```

``std.x.y`` references in a doc comment as links to where `home` documents them, or as code.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-link_text"><a class="ref-name" href="#hemopedia-gen-link_text">hemopedia.gen.link_text</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/guides.blood#L21" target="_blank" rel="noopener" title="hemopedia.gen.link_text on GitHub">pkg/hemopedia/gen/guides.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.link_text(s: str) -> str
```

`s` with each Markdown link as its text.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-manifest_about"><a class="ref-name" href="#hemopedia-gen-manifest_about">hemopedia.gen.manifest_about</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/project.blood#L74" target="_blank" rel="noopener" title="hemopedia.gen.manifest_about on GitHub">pkg/hemopedia/gen/project.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.manifest_about(text: str) -> str
```

The `///` comment above `Package {` in a package.blood as one paragraph, without the name in
backticks that often starts it: "`csv`: Reads CSV." is "Reads CSV.".



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-manifest_name"><a class="ref-name" href="#hemopedia-gen-manifest_name">hemopedia.gen.manifest_name</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/project.blood#L62" target="_blank" rel="noopener" title="hemopedia.gen.manifest_name on GitHub">pkg/hemopedia/gen/project.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.manifest_name(text: str) -> str
```

The `name: "..."` of a package.blood, or "".



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-page_markdown"><a class="ref-name" href="#hemopedia-gen-page_markdown">hemopedia.gen.page_markdown</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/guides.blood#L110" target="_blank" rel="noopener" title="hemopedia.gen.page_markdown on GitHub">pkg/hemopedia/gen/guides.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.page_markdown(text: str, dir: str, o: Options, pages: Map<str, str>, mut files: Vec<str>) -> str
```

The Markdown of a file in the folder `dir` as a page's: its title goes, Blood blocks are shown
without being compiled, and relative links are resolved as `resolve` says. On a site with
guides a `rust` block is Blood too: GitHub has no colors for Blood, so projects borrow Rust's.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-page_slug"><a class="ref-name" href="#hemopedia-gen-page_slug">hemopedia.gen.page_slug</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/project.blood#L117" target="_blank" rel="noopener" title="hemopedia.gen.page_slug on GitHub">pkg/hemopedia/gen/project.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.page_slug(name: str) -> str
```

A package's page slug: `bloody_mcp.http` is `bloody_mcp-http`.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-parse_args"><a class="ref-name" href="#hemopedia-gen-parse_args">hemopedia.gen.parse_args</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/main.blood#L43" target="_blank" rel="noopener" title="hemopedia.gen.parse_args on GitHub">pkg/hemopedia/gen/main.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.parse_args(args: [str]) -> Result<Args, str>
```

`args` read as the command's arguments, or why they can't be: "" when they ask for help.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-push_json_str"><a class="ref-name" href="#hemopedia-gen-push_json_str">hemopedia.gen.push_json_str</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/text.blood#L39" target="_blank" rel="noopener" title="hemopedia.gen.push_json_str on GitHub">pkg/hemopedia/gen/text.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.push_json_str(mut out: str, s: str)
```

`s` as a JSON string, as JSON.stringify writes it.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-read_examples"><a class="ref-name" href="#hemopedia-gen-read_examples">hemopedia.gen.read_examples</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/items.blood#L260" target="_blank" rel="noopener" title="hemopedia.gen.read_examples on GitHub">pkg/hemopedia/gen/items.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.read_examples(path: str, dep: str) -> Map<str, hemopedia.Example> needs { std.sys.Fs } fails { std.sys.IoError, std.Malformed }
```

The examples in the file `path`, by item, or none when there's no such file. `dep` is the
package of Blood's own they use, or "".



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-read_guide"><a class="ref-name" href="#hemopedia-gen-read_guide">hemopedia.gen.read_guide</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/guides.blood#L41" target="_blank" rel="noopener" title="hemopedia.gen.read_guide on GitHub">pkg/hemopedia/gen/guides.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.read_guide(path: str, text: str) -> Guide
```

The guide in the file `path`, whose Markdown is `text`.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-read_items"><a class="ref-name" href="#hemopedia-gen-read_items">hemopedia.gen.read_items</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/items.blood#L20" target="_blank" rel="noopener" title="hemopedia.gen.read_items on GitHub">pkg/hemopedia/gen/items.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.read_items(json: str) -> Vec<Item> fails { std.json.Bad }
```

The public items in `blood --json map` output, test files left out, in the order listed.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-read_members"><a class="ref-name" href="#hemopedia-gen-read_members">hemopedia.gen.read_members</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/items.blood#L37" target="_blank" rel="noopener" title="hemopedia.gen.read_members on GitHub">pkg/hemopedia/gen/items.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.read_members(owner: Item, text: str, docs: Map<str, str>) -> Vec<Item>
```

The operations or methods in `blood --json show --sig` text for `owner`, as items with full
names: `  fn read(path: str)` of std.sys.Fs is `fn std.sys.Fs.read(path: str)`. Private ones
are left out.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-readme_markdown"><a class="ref-name" href="#hemopedia-gen-readme_markdown">hemopedia.gen.readme_markdown</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/project.blood#L145" target="_blank" rel="noopener" title="hemopedia.gen.readme_markdown on GitHub">pkg/hemopedia/gen/project.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.readme_markdown(text: str, o: Options) -> str
```

A README's Markdown for the overview: its title goes, Blood blocks are shown without being
compiled, and relative links point at the repository when there is one.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-run"><a class="ref-name" href="#hemopedia-gen-run">hemopedia.gen.run</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/main.blood#L88" target="_blank" rel="noopener" title="hemopedia.gen.run on GitHub">pkg/hemopedia/gen/main.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.run(args: [str]) -> u8 needs { std.sys.Fs, std.sys.Stdio, std.sys.Env, std.sys.Process }
```

Runs the command; `args` are its arguments. Returns the exit status.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-run_blood"><a class="ref-name" href="#hemopedia-gen-run_blood">hemopedia.gen.run_blood</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/run.blood#L26" target="_blank" rel="noopener" title="hemopedia.gen.run_blood on GitHub">pkg/hemopedia/gen/run.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.run_blood(args: [str], cwd: str, no_color: bool) -> str needs { std.sys.Process, std.sys.Env } fails { std.sys.IoError, Failed }
```

The standard output of `blood ARGS` run in `cwd`, as execFileSync returns it: a non-zero
exit fails with the first line of what it printed.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-run_tool"><a class="ref-name" href="#hemopedia-gen-run_tool">hemopedia.gen.run_tool</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/run.blood#L31" target="_blank" rel="noopener" title="hemopedia.gen.run_tool on GitHub">pkg/hemopedia/gen/run.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.run_tool(program: str, args: [str], cwd: str, no_color: bool) -> str needs { std.sys.Process, std.sys.Env } fails { std.sys.IoError, Failed }
```

`run_blood` for any `program`.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-search_text"><a class="ref-name" href="#hemopedia-gen-search_text">hemopedia.gen.search_text</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/items.blood#L159" target="_blank" rel="noopener" title="hemopedia.gen.search_text on GitHub">pkg/hemopedia/gen/items.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.search_text(x: Item) -> str
```

What the site's search matches and shows for an item besides its name: the signature, `//`, then
the first paragraph of its doc comment as plain text, cut at a word past 240 bytes.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-skip_dir"><a class="ref-name" href="#hemopedia-gen-skip_dir">hemopedia.gen.skip_dir</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/project.blood#L96" target="_blank" rel="noopener" title="hemopedia.gen.skip_dir on GitHub">pkg/hemopedia/gen/project.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.skip_dir(name: str) -> bool
```

Folders never searched for packages: tool state, other people's code, and programs that use
the packages rather than being them.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-source_url"><a class="ref-name" href="#hemopedia-gen-source_url">hemopedia.gen.source_url</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/source.blood#L16" target="_blank" rel="noopener" title="hemopedia.gen.source_url on GitHub">pkg/hemopedia/gen/source.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.source_url(src: Source, file: str, name: str) -> str
```

The GitHub page for `file`, at `name`'s line when it's known, or "" when `src` has no
repository.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-split_front"><a class="ref-name" href="#hemopedia-gen-split_front">hemopedia.gen.split_front</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/html.blood#L179" target="_blank" rel="noopener" title="hemopedia.gen.split_front on GitHub">pkg/hemopedia/gen/html.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.split_front(md: str) -> (str, str)
```

A Markdown page's title and its body without the front matter.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-strip_tags"><a class="ref-name" href="#hemopedia-gen-strip_tags">hemopedia.gen.strip_tags</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/project.blood#L151" target="_blank" rel="noopener" title="hemopedia.gen.strip_tags on GitHub">pkg/hemopedia/gen/project.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.strip_tags(s: str) -> str
```

`s` without its HTML tags.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-trim"><a class="ref-name" href="#hemopedia-gen-trim">hemopedia.gen.trim</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/text.blood#L16" target="_blank" rel="noopener" title="hemopedia.gen.trim on GitHub">pkg/hemopedia/gen/text.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.trim(s: str) -> str
```

`s.trim()`.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-untrusted"><a class="ref-name" href="#hemopedia-gen-untrusted">hemopedia.gen.untrusted</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/items.blood#L185" target="_blank" rel="noopener" title="hemopedia.gen.untrusted on GitHub">pkg/hemopedia/gen/items.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.untrusted(md: str) -> str
```

`md` marked as written by someone nobody here reviewed, for hemopedia.text to drop its HTML. `&lt;!--` in
it becomes text, so it can't end the mark early.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-write"><a class="ref-name" href="#hemopedia-gen-write">hemopedia.gen.write</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/run.blood#L50" target="_blank" rel="noopener" title="hemopedia.gen.write on GitHub">pkg/hemopedia/gen/run.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.write(path: str, text: str) needs { std.sys.Fs } fails { std.sys.IoError }
```

Writes `text` to `path`.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-write_html"><a class="ref-name" href="#hemopedia-gen-write_html">hemopedia.gen.write_html</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/html.blood#L278" target="_blank" rel="noopener" title="hemopedia.gen.write_html on GitHub">pkg/hemopedia/gen/html.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.write_html(out: str, g: Generated, build: str, style: str = "", badge: bool = true) needs { std.sys.Fs } fails { std.sys.IoError, std.Malformed, std.json.Bad, Failed }
```

Writes an HTML page next to each Markdown page `generate` wrote into `out`, and their assets.
`build` is where Run sends an example to compile, or "" to leave Run off. `style` is a folder
with a `style.css` that comes after the page's own, and the files it uses, or "". `badge` puts
"Made with hemopedia" in each page's footer.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-write_index"><a class="ref-name" href="#hemopedia-gen-write_index">hemopedia.gen.write_index</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/items.blood#L248" target="_blank" rel="noopener" title="hemopedia.gen.write_index on GitHub">pkg/hemopedia/gen/items.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.gen.write_index(out: str, slugs: [str], rows: [str]) needs { std.sys.Fs } fails { std.sys.IoError }
```

Writes index.json: the page slugs in sidebar order and every item.



<!-- /untrusted -->


## Constants

<div class="ref-item" id="hemopedia-gen-FONTS_CSS"><a class="ref-name" href="#hemopedia-gen-FONTS_CSS">hemopedia.gen.FONTS_CSS</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/fonts.blood#L4" target="_blank" rel="noopener" title="hemopedia.gen.FONTS_CSS on GitHub">pkg/hemopedia/gen/fonts.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const hemopedia.gen.FONTS_CSS: str
```

The pages' fonts as `assets/fonts.css`, inside the stylesheet because Blood can't embed files.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-INDEX"><a class="ref-name" href="#hemopedia-gen-INDEX">hemopedia.gen.INDEX</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/project.blood#L9" target="_blank" rel="noopener" title="hemopedia.gen.INDEX on GitHub">pkg/hemopedia/gen/project.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const hemopedia.gen.INDEX: str
```

The file every generated folder holds, which says the folder is the generator's to replace.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-OVERVIEW"><a class="ref-name" href="#hemopedia-gen-OVERVIEW">hemopedia.gen.OVERVIEW</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/project.blood#L12" target="_blank" rel="noopener" title="hemopedia.gen.OVERVIEW on GitHub">pkg/hemopedia/gen/project.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const hemopedia.gen.OVERVIEW: str
```

The overview page's slug.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-SHELL_CSS"><a class="ref-name" href="#hemopedia-gen-SHELL_CSS">hemopedia.gen.SHELL_CSS</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/html.blood#L8" target="_blank" rel="noopener" title="hemopedia.gen.SHELL_CSS on GitHub">pkg/hemopedia/gen/html.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const hemopedia.gen.SHELL_CSS: str
```

The page shell's stylesheet: the docs site's colors and type, dark unless the reader's system
asks for light.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-SHELL_JS"><a class="ref-name" href="#hemopedia-gen-SHELL_JS">hemopedia.gen.SHELL_JS</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/html.blood#L123" target="_blank" rel="noopener" title="hemopedia.gen.SHELL_JS on GitHub">pkg/hemopedia/gen/html.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const hemopedia.gen.SHELL_JS: str
```

The search box's script. It reads `window.hemopediaIndex`, which assets/search.js sets: rows of
name, URL and search text.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-gen-USAGE"><a class="ref-name" href="#hemopedia-gen-USAGE">hemopedia.gen.USAGE</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/main.blood#L5" target="_blank" rel="noopener" title="hemopedia.gen.USAGE on GitHub">pkg/hemopedia/gen/main.blood ↗</a></div>

<!-- untrusted -->

```blood sig
const hemopedia.gen.USAGE: str
```



<!-- /untrusted -->


## Trait implementations

<p class="ref-impls"><code id="hemopedia-gen-Eq_for_Args">Eq for hemopedia.gen.Args</code> <code id="hemopedia-gen-Eq_for_Guide">Eq for hemopedia.gen.Guide</code> <code id="hemopedia-gen-Eq_for_Item">Eq for hemopedia.gen.Item</code> <code id="hemopedia-gen-Eq_for_Package">Eq for hemopedia.gen.Package</code> <code id="hemopedia-gen-Show_for_Args">Show for hemopedia.gen.Args</code> <code id="hemopedia-gen-Show_for_Guide">Show for hemopedia.gen.Guide</code> <code id="hemopedia-gen-Show_for_Item">Show for hemopedia.gen.Item</code> <code id="hemopedia-gen-Show_for_Package">Show for hemopedia.gen.Package</code></p>


## Files

| File | Items |
|---|---|
| [pkg/hemopedia/gen/fonts.blood](https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/fonts.blood) | 1 |
| [pkg/hemopedia/gen/guides.blood](https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/guides.blood) | 5 |
| [pkg/hemopedia/gen/html.blood](https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/html.blood) | 4 |
| [pkg/hemopedia/gen/items.blood](https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/items.blood) | 15 |
| [pkg/hemopedia/gen/main.blood](https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/main.blood) | 4 |
| [pkg/hemopedia/gen/project.blood](https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/project.blood) | 17 |
| [pkg/hemopedia/gen/run.blood](https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/run.blood) | 6 |
| [pkg/hemopedia/gen/source.blood](https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/source.blood) | 4 |
| [pkg/hemopedia/gen/text.blood](https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/gen/text.blood) | 5 |

---
title: hemopedia.mcp
description: The API docs `hemopedia.gen` wrote, for agents over MCP. Tools to search the items, look one up with its signature, doc and example, and read a package's page, to add to a server of your own or to serve on their own. Built on the Bloody MCP SDK. 16 public items.
---

<!-- untrusted -->

The API docs `hemopedia.gen` wrote, for agents over MCP. Tools to search the items, look one up with its signature, doc and example, and read a package's page, to add to a server of your own or to serve on their own. Built on the Bloody MCP SDK.

<!-- /untrusted -->

```sh
blood pkg add github:dbettin/hemopedia --rev 3e3e4a075a1e3a0284d24eb1d8971596d1a9a736 --path pkg/hemopedia/mcp --name hemopedia.mcp
```

## API

Generated with `blood map` and `blood show` from blood 0.0.28. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="hemopedia-mcp-Api"><a class="ref-name" href="#hemopedia-mcp-Api">hemopedia.mcp.Api</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/mcp/mcp.blood#L30" target="_blank" rel="noopener" title="hemopedia.mcp.Api on GitHub">pkg/hemopedia/mcp/mcp.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct hemopedia.mcp.Api { pages: std.Vec<Page>, items: std.Vec<Entry> }
```

A set of API docs in memory, from one or more folders `hemopedia.gen` wrote.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-mcp-Entry"><a class="ref-name" href="#hemopedia-mcp-Entry">hemopedia.mcp.Entry</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/mcp/mcp.blood#L22" target="_blank" rel="noopener" title="hemopedia.mcp.Entry on GitHub">pkg/hemopedia/mcp/mcp.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct hemopedia.mcp.Entry { name: str, page: str, id: str, text: str }
```

One public item: its full name, its page's slug, its HTML id there and what search matches,
its signature and the first paragraph of its doc comment.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-mcp-Page"><a class="ref-name" href="#hemopedia-mcp-Page">hemopedia.mcp.Page</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/mcp/mcp.blood#L9" target="_blank" rel="noopener" title="hemopedia.mcp.Page on GitHub">pkg/hemopedia/mcp/mcp.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct hemopedia.mcp.Page { slug: str, title: str, description: str, markdown: str, url: str }
```

One page of API docs: a package's, or a project's overview.

- `markdown: str`: As `hemopedia.gen` wrote it, with the HTML the layout needs.
- `url: str`: Where the page is on the web, or "".



<!-- /untrusted -->


## Layers

<div class="ref-item" id="hemopedia-mcp-Server"><a class="ref-name" href="#hemopedia-mcp-Server">hemopedia.mcp.Server</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/mcp/mcp.blood#L246" target="_blank" rel="noopener" title="hemopedia.mcp.Server on GitHub">pkg/hemopedia/mcp/mcp.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub layer hemopedia.mcp.Server(move api: Api, move name: str): bloody_mcp.Handler
```

A server for one project's API docs, as `hemopedia mcp` runs it.



<!-- /untrusted -->


## Functions

<div class="ref-item" id="hemopedia-mcp-add_dir"><a class="ref-name" href="#hemopedia-mcp-add_dir">hemopedia.mcp.add_dir</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/mcp/mcp.blood#L55" target="_blank" rel="noopener" title="hemopedia.mcp.add_dir on GitHub">pkg/hemopedia/mcp/mcp.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.mcp.add_dir(mut api: Api, dir: str, web: str, rename: Map<str, str>) needs { std.sys.Fs } fails { std.sys.IoError, std.Malformed, std.json.Bad }
```

Adds the docs `hemopedia.gen` wrote into `dir`. A page's URL is `web` and its slug, such as
`https://example.com/api/csv.html`; `web` "" leaves pages without one. With `rename`, a page
whose slug it has is called what it maps to, so several projects' docs can share one Api
without their overview pages clashing; pages it leaves out keep their slug.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-mcp-call"><a class="ref-name" href="#hemopedia-mcp-call">hemopedia.mcp.call</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/mcp/mcp.blood#L203" target="_blank" rel="noopener" title="hemopedia.mcp.call on GitHub">pkg/hemopedia/mcp/mcp.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.mcp.call(api: Api, call: bloody_mcp.Tool.Call) -> Option<bloody_mcp.Tool.Result> fails { jsonrpc.RpcError }
```

Answers a call to one of `tools`, or `.None` when `call` names another tool.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-mcp-empty"><a class="ref-name" href="#hemopedia-mcp-empty">hemopedia.mcp.empty</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/mcp/mcp.blood#L36" target="_blank" rel="noopener" title="hemopedia.mcp.empty on GitHub">pkg/hemopedia/mcp/mcp.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.mcp.empty() -> Api
```

No docs yet.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-mcp-find_items"><a class="ref-name" href="#hemopedia-mcp-find_items">hemopedia.mcp.find_items</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/mcp/mcp.blood#L123" target="_blank" rel="noopener" title="hemopedia.mcp.find_items on GitHub">pkg/hemopedia/mcp/mcp.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.mcp.find_items(api: Api, name: str) -> Vec<Entry>
```

The items `name` names: the one with that full name, or else the ones whose name ends with
it after a dot (`Client.call` finds `bloody_mcp.http.Client.call`).



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-mcp-find_page"><a class="ref-name" href="#hemopedia-mcp-find_page">hemopedia.mcp.find_page</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/mcp/mcp.blood#L78" target="_blank" rel="noopener" title="hemopedia.mcp.find_page on GitHub">pkg/hemopedia/mcp/mcp.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.mcp.find_page(api: Api, slug: str) -> Option<Page>
```

The page with `slug`, or its title, without case.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-mcp-item_markdown"><a class="ref-name" href="#hemopedia-mcp-item_markdown">hemopedia.mcp.item_markdown</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/mcp/mcp.blood#L151" target="_blank" rel="noopener" title="hemopedia.mcp.item_markdown on GitHub">pkg/hemopedia/mcp/mcp.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.mcp.item_markdown(api: Api, e: Entry) -> str
```

One item as Markdown for an agent: its signature, doc comment and example, from its page. For
a guide's heading, the text under it.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-mcp-match_score"><a class="ref-name" href="#hemopedia-mcp-match_score">hemopedia.mcp.match_score</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/mcp/mcp.blood#L88" target="_blank" rel="noopener" title="hemopedia.mcp.match_score on GitHub">pkg/hemopedia/mcp/mcp.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.mcp.match_score(e: Entry, words: [str]) -> u64
```

How well an item matches the lower-case words of a query, 0 for not at all: each word scores
8 for the last part of the name (`push` in `std.Vec.push`), 5 for its start, 3 for anywhere in
the name and 1 for the signature or doc.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-mcp-search"><a class="ref-name" href="#hemopedia-mcp-search">hemopedia.mcp.search</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/mcp/mcp.blood#L103" target="_blank" rel="noopener" title="hemopedia.mcp.search on GitHub">pkg/hemopedia/mcp/mcp.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.mcp.search(api: Api, query: str, limit: u64) -> Vec<Entry>
```

The best `limit` items for `query`, best first; ties go to the shorter name.



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-mcp-tools"><a class="ref-name" href="#hemopedia-mcp-tools">hemopedia.mcp.tools</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/mcp/mcp.blood#L194" target="_blank" rel="noopener" title="hemopedia.mcp.tools on GitHub">pkg/hemopedia/mcp/mcp.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn hemopedia.mcp.tools(what: str) -> Vec<bloody_mcp.Tool>
```

The API docs tools, to list next to a server's own. `what` says whose API it is, such as
"Blood packages'" or "bloody-mcp's".



<!-- /untrusted -->


## Constants

<div class="ref-item" id="hemopedia-mcp-LOOKUP"><a class="ref-name" href="#hemopedia-mcp-LOOKUP">hemopedia.mcp.LOOKUP</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/mcp/mcp.blood#L181" target="_blank" rel="noopener" title="hemopedia.mcp.LOOKUP on GitHub">pkg/hemopedia/mcp/mcp.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const hemopedia.mcp.LOOKUP: str
```



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-mcp-READ"><a class="ref-name" href="#hemopedia-mcp-READ">hemopedia.mcp.READ</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/mcp/mcp.blood#L182" target="_blank" rel="noopener" title="hemopedia.mcp.READ on GitHub">pkg/hemopedia/mcp/mcp.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const hemopedia.mcp.READ: str
```



<!-- /untrusted -->

<div class="ref-item" id="hemopedia-mcp-SEARCH"><a class="ref-name" href="#hemopedia-mcp-SEARCH">hemopedia.mcp.SEARCH</a><a class="ref-src" href="https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/mcp/mcp.blood#L180" target="_blank" rel="noopener" title="hemopedia.mcp.SEARCH on GitHub">pkg/hemopedia/mcp/mcp.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const hemopedia.mcp.SEARCH: str
```

The tools' names.



<!-- /untrusted -->


## Trait implementations

<p class="ref-impls"><code id="hemopedia-mcp-Args_for_LookupArgs">bloody_mcp.Args for hemopedia.mcp.LookupArgs</code> <code id="hemopedia-mcp-Args_for_ReadArgs">bloody_mcp.Args for hemopedia.mcp.ReadArgs</code> <code id="hemopedia-mcp-Args_for_SearchArgs">bloody_mcp.Args for hemopedia.mcp.SearchArgs</code> <code id="hemopedia-mcp-Eq_for_Entry">Eq for hemopedia.mcp.Entry</code> <code id="hemopedia-mcp-Eq_for_Page">Eq for hemopedia.mcp.Page</code> <code id="hemopedia-mcp-Json_for_LookupArgs">std.Json for hemopedia.mcp.LookupArgs</code> <code id="hemopedia-mcp-Json_for_ReadArgs">std.Json for hemopedia.mcp.ReadArgs</code> <code id="hemopedia-mcp-Json_for_SearchArgs">std.Json for hemopedia.mcp.SearchArgs</code> <code id="hemopedia-mcp-Show_for_Entry">Show for hemopedia.mcp.Entry</code> <code id="hemopedia-mcp-Show_for_Page">Show for hemopedia.mcp.Page</code></p>


## Files

| File | Items |
|---|---|
| [pkg/hemopedia/mcp/mcp.blood](https://github.com/dbettin/hemopedia/blob/3e3e4a075a1e3a0284d24eb1d8971596d1a9a736/pkg/hemopedia/mcp/mcp.blood) | 16 |

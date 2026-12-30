---
title: bloody_mcp.ext.cards
description: Preview support for Server Cards (SEP-2127, extension `io.modelcontextprotocol/server-card`). It serves a server's card at `<MCP URL>/server-card` and an AI Catalog at `/.well-known/ai-catalog.json`, and fetches both on the client side. The extension may still change; add this package only to opt in. 43 public items.
---

<!-- untrusted -->

Preview support for Server Cards (SEP-2127, extension `io.modelcontextprotocol/server-card`). It serves a server's card at `<MCP URL>/server-card` and an AI Catalog at `/.well-known/ai-catalog.json`, and fetches both on the client side. The extension may still change; add this package only to opt in.

<!-- /untrusted -->

```sh
blood pkg add github:dbettin/bloody-mcp --rev 680cad14304242cf0f7d1fac5a85b4777723e123 --path pkg/bloody_mcp/ext/cards --name bloody_mcp.ext.cards
```

## API

Generated with `blood map` and `blood show` from blood 0.0.27. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="bloody_mcp-ext-cards-Catalog"><a class="ref-name" href="#bloody_mcp-ext-cards-Catalog">bloody_mcp.ext.cards.Catalog</a><a class="ref-of" href="#of-bloody_mcp-ext-cards-Catalog">2 methods</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L346" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.Catalog on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.cards.Catalog { spec_version: str, host: std.Option<bloody_mcp.ext.cards.Catalog.Host>, entries: std.Vec<bloody_mcp.ext.cards.Catalog.Entry> }
```

An AI Catalog: the AI artifacts a domain publishes, here MCP Server Cards.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-ext-cards-Catalog">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-ext-cards-Catalog-cards" data-of="bloody_mcp.ext.cards.Catalog"><a class="ref-name" href="#bloody_mcp-ext-cards-Catalog-cards">bloody_mcp.ext.cards.Catalog.cards</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L354" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.Catalog.cards on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.cards.Catalog.cards(c: Catalog) -> Vec<Catalog.Entry>
```

The entries that hold Server Cards, by `url` or inline.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-cards-Catalog-check" data-of="bloody_mcp.ext.cards.Catalog"><a class="ref-name" href="#bloody_mcp-ext-cards-Catalog-check">bloody_mcp.ext.cards.Catalog.check</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L364" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.Catalog.check on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.cards.Catalog.check(c: Catalog) fails { Error }
```

Checks each entry: an identifier, and exactly one of `url` (an http or https URL) and `data`
(a valid card) for a Server Card entry.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-ext-cards-Catalog-Entry"><a class="ref-name" href="#bloody_mcp-ext-cards-Catalog-Entry">bloody_mcp.ext.cards.Catalog.Entry</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L320" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.Catalog.Entry on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.cards.Catalog.Entry { identifier: str, kind: str, url: std.Option<str>, data: std.Option<bloody_mcp.ext.cards.ServerCard> }
```

One entry of an AI Catalog: a card by `url`, or inline as `data`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-cards-Catalog-Host"><a class="ref-name" href="#bloody_mcp-ext-cards-Catalog-Host">bloody_mcp.ext.cards.Catalog.Host</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L333" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.Catalog.Host on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.cards.Catalog.Host { display_name: str, identifier: std.Option<str>, documentation_url: std.Option<str>, logo_url: std.Option<str> }
```

Who publishes a catalog.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-cards-Document"><a class="ref-name" href="#bloody_mcp-ext-cards-Document">bloody_mcp.ext.cards.Document</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L439" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.Document on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.cards.Document { path: str, body: str, kind: str }
```

One document `Serve` answers.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-cards-Documents"><a class="ref-name" href="#bloody_mcp-ext-cards-Documents">bloody_mcp.ext.cards.Documents</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L447" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.Documents on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.cards.Documents { items: std.Vec<Document>, first_route_id: u32 }
```

The documents of a `Site`, checked and written once, for `Serve`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-cards-Error"><a class="ref-name" href="#bloody_mcp-ext-cards-Error">bloody_mcp.ext.cards.Error</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L187" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.Error on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.cards.Error { message: str }
```

Why a card, catalog or fetched document isn't valid.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-cards-Header"><a class="ref-name" href="#bloody_mcp-ext-cards-Header">bloody_mcp.ext.cards.Header</a><a class="ref-of" href="#of-bloody_mcp-ext-cards-Header">1 method</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L56" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.Header on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.cards.Header { name: str, description: std.Option<str>, is_required: std.Option<bool>, is_secret: std.Option<bool>, format: std.Option<str>, default_value: std.Option<str>, placeholder: std.Option<str>, value: std.Option<str>, choices: std.Vec<str>, variables: std.Map<str, Input> }
```

An HTTP header a remote requires or accepts (`KeyValueInput` in the schema).

- `variables: std.Map<str, Input>`: Variables that `{name}` placeholders in `value` refer to.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-ext-cards-Header">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-ext-cards-Header-required" data-of="bloody_mcp.ext.cards.Header"><a class="ref-name" href="#bloody_mcp-ext-cards-Header-required">bloody_mcp.ext.cards.Header.required</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L80" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.Header.required on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.cards.Header.required(name: str, description: str, secret: bool) -> Header
```

A header the user must supply, such as an API key: required, and secret when `secret`.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-ext-cards-Hosted"><a class="ref-name" href="#bloody_mcp-ext-cards-Hosted">bloody_mcp.ext.cards.Hosted</a><a class="ref-of" href="#of-bloody_mcp-ext-cards-Hosted">2 methods</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L382" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.Hosted on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.cards.Hosted { card: ServerCard, url: str, path: str, body: str }
```

A card and where it's served: `card_url` of its first remote.

- `url: str`: The absolute URL of the card, which the catalog lists.
- `path: str`: The path `Serve` answers it on.
- `body: str`: The card as JSON, written once.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-ext-cards-Hosted">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-ext-cards-Hosted-entry" data-of="bloody_mcp.ext.cards.Hosted"><a class="ref-name" href="#bloody_mcp-ext-cards-Hosted-entry">bloody_mcp.ext.cards.Hosted.entry</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L402" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.Hosted.entry on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.cards.Hosted.entry(h: Hosted) -> Catalog.Entry
```

How the catalog lists this card.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-cards-Hosted-new" data-of="bloody_mcp.ext.cards.Hosted"><a class="ref-name" href="#bloody_mcp-ext-cards-Hosted-new">bloody_mcp.ext.cards.Hosted.new</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L393" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.Hosted.new on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.cards.Hosted.new(card: ServerCard) -> Hosted fails { Error }
```

`card`, checked, served next to its first remote's endpoint.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-ext-cards-Icon"><a class="ref-name" href="#bloody_mcp-ext-cards-Icon">bloody_mcp.ext.cards.Icon</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L133" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.Icon on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.cards.Icon { src: str, mime_type: std.Option<str>, sizes: std.Vec<str>, theme: std.Option<bloody_mcp.Icon.Theme> }
```

An icon a client can show.

- `theme: std.Option<bloody_mcp.Icon.Theme>`: `"light"` or `"dark"`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-cards-Input"><a class="ref-name" href="#bloody_mcp-ext-cards-Input">bloody_mcp.ext.cards.Input</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L32" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.Input on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.cards.Input { description: std.Option<str>, is_required: std.Option<bool>, is_secret: std.Option<bool>, format: std.Option<str>, default_value: std.Option<str>, placeholder: std.Option<str>, value: std.Option<str>, choices: std.Vec<str> }
```

A value a user supplies or a card presets, for a remote's URL variables and headers.

- `format: std.Option<str>`: `"string"`, `"number"`, `"boolean"` or `"filepath"`.
- `value: std.Option<str>`: A preset value the user can't change. `{name}` refers to the input's own variables.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-cards-Remote"><a class="ref-name" href="#bloody_mcp-ext-cards-Remote">bloody_mcp.ext.cards.Remote</a><a class="ref-of" href="#of-bloody_mcp-ext-cards-Remote">2 methods</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L87" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.Remote on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.cards.Remote { kind: str, url: str, headers: std.Vec<Header>, variables: std.Map<str, Input>, supported_protocol_versions: std.Vec<str>, extensions_info: str }
```

Where and how to connect to the server over HTTP.

- `kind: str`: `"streamable-http"` or `"sse"`.
- `url: str`: The endpoint, possibly with `{name}` placeholders from `variables`.
- `extensions_info: str`: A JSON object from extension identifiers to information a client needs before connecting; empty means absent. It does not say which extensions the server supports.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-ext-cards-Remote">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-ext-cards-Remote-streamable_http" data-of="bloody_mcp.ext.cards.Remote"><a class="ref-name" href="#bloody_mcp-ext-cards-Remote-streamable_http">bloody_mcp.ext.cards.Remote.streamable_http</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L106" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.Remote.streamable_http on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.cards.Remote.streamable_http(url: str) -> Remote
```

A Streamable HTTP remote at `url` that speaks the protocol versions this SDK speaks.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-cards-Remote-with_header" data-of="bloody_mcp.ext.cards.Remote"><a class="ref-name" href="#bloody_mcp-ext-cards-Remote-with_header">bloody_mcp.ext.cards.Remote.with_header</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L111" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.Remote.with_header on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.cards.Remote.with_header(move r: Remote, header: Header) -> Remote
```

The remote with `header` added.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-ext-cards-Repository"><a class="ref-name" href="#bloody_mcp-ext-cards-Repository">bloody_mcp.ext.cards.Repository</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L120" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.Repository on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.cards.Repository { url: str, source: str, subfolder: std.Option<str>, id: std.Option<str> }
```

Where the server's source lives.

- `source: str`: The hosting service, such as `"github"`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-cards-ServerCard"><a class="ref-name" href="#bloody_mcp-ext-cards-ServerCard">bloody_mcp.ext.cards.ServerCard</a><a class="ref-of" href="#of-bloody_mcp-ext-cards-ServerCard">2 methods</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L148" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.ServerCard on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.cards.ServerCard { schema: str, name: str, version: str, description: str, title: std.Option<str>, website_url: std.Option<str>, repository: std.Option<Repository>, icons: std.Vec<Icon>, remotes: std.Vec<Remote>, meta: str }
```

A Server Card: a remote server's identity and connection details. It lists no tools,
prompts or resources, which a client reads at run time.

- `name: str`: Reverse-DNS name with one slash, such as `com.example/weather`.
- `description: str`: What the server does, in 1 to 100 characters.
- `meta: str`: A JSON object of namespaced vendor data; empty means absent.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-ext-cards-ServerCard">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-ext-cards-ServerCard-check" data-of="bloody_mcp.ext.cards.ServerCard"><a class="ref-name" href="#bloody_mcp-ext-cards-ServerCard-check">bloody_mcp.ext.cards.ServerCard.check</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L196" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.ServerCard.check on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.cards.ServerCard.check(c: ServerCard) fails { Error }
```

Checks the card against the schema's rules, failing with the first one it breaks.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-cards-ServerCard-from_info" data-of="bloody_mcp.ext.cards.ServerCard"><a class="ref-name" href="#bloody_mcp-ext-cards-ServerCard-from_info">bloody_mcp.ext.cards.ServerCard.from_info</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L174" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.ServerCard.from_info on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.cards.ServerCard.from_info(name: str, info: bloody_mcp.Implementation, url: str) -> ServerCard
```

The card of a server named `name` (reverse DNS, such as `com.example/weather`) with the
identity in `info`, reached at the Streamable HTTP endpoint `url`. Its description is
`info.description`, or `info.name` when that is unset.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-ext-cards-Site"><a class="ref-name" href="#bloody_mcp-ext-cards-Site">bloody_mcp.ext.cards.Site</a><a class="ref-of" href="#of-bloody_mcp-ext-cards-Site">2 methods</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L408" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.Site on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.cards.Site { cards: std.Vec<Hosted>, catalog: bool, host: std.Option<bloody_mcp.ext.cards.Catalog.Host>, extra: std.Vec<bloody_mcp.ext.cards.Catalog.Entry>, first_route_id: u32 }
```

What `Serve` answers: the hosted cards and, when `catalog` is set, an AI Catalog listing
them and `extra` entries, at `CATALOG_PATH`.

- `catalog: bool`: Serve `/.well-known/ai-catalog.json`.
- `extra: std.Vec<bloody_mcp.ext.cards.Catalog.Entry>`: Entries for cards hosted elsewhere, or inline cards.
- `first_route_id: u32`: The first route id the documents take, two per document (`GET` and `OPTIONS`). Choose ids no other layer uses; `bloody_mcp.http.Endpoint` takes 0 and 1.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-ext-cards-Site">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-ext-cards-Site-catalog_document" data-of="bloody_mcp.ext.cards.Site"><a class="ref-name" href="#bloody_mcp-ext-cards-Site-catalog_document">bloody_mcp.ext.cards.Site.catalog_document</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L422" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.Site.catalog_document on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.cards.Site.catalog_document(s: Site) -> Catalog fails { Error }
```

The catalog `Serve` publishes for `site`, failing when two cards share a name or URL or an
entry is invalid.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-cards-Site-documents" data-of="bloody_mcp.ext.cards.Site"><a class="ref-name" href="#bloody_mcp-ext-cards-Site-documents">bloody_mcp.ext.cards.Site.documents</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L453" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.Site.documents on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.cards.Site.documents(s: Site) -> Documents fails { Error }
```

The site's documents, failing when its catalog is invalid or two documents share a path.



<!-- /untrusted -->

</div>


## Layers

<div class="ref-item" id="bloody_mcp-ext-cards-Serve"><a class="ref-name" href="#bloody_mcp-ext-cards-Serve">bloody_mcp.ext.cards.Serve</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L499" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.Serve on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub layer bloody_mcp.ext.cards.Serve(docs: Documents): http.Exchange needs { http.Exchange }
```

Serves `docs`, from `Site.documents`, above the `http.Exchange` below, which answers every
other request.



<!-- /untrusted -->


## Functions

<div class="ref-item" id="bloody_mcp-ext-cards-card_url"><a class="ref-name" href="#bloody_mcp-ext-cards-card_url">bloody_mcp.ext.cards.card_url</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L282" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.card_url on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.cards.card_url(endpoint: str) -> str
```

The URL the card of the endpoint at `endpoint` is served at: the endpoint's URL, without its
query or fragment, plus `/server-card`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-cards-catalog_identifier"><a class="ref-name" href="#bloody_mcp-ext-cards-catalog_identifier">bloody_mcp.ext.cards.catalog_identifier</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L302" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.catalog_identifier on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.cards.catalog_identifier(card_name: str) -> str
```

The AI Catalog identifier of the card named `namespace/name`: `urn:air:<namespace with its
labels reversed>:mcp:<name>`, so `com.example/weather` is `urn:air:example.com:mcp:weather`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-cards-discover"><a class="ref-name" href="#bloody_mcp-ext-cards-discover">bloody_mcp.ext.cards.discover</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L572" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.discover on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.cards.discover(origin: str) -> Vec<ServerCard> needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, http.HostLookup } fails { Error, http.ClientError }
```

Every Server Card the domain at `origin` lists: inline cards as given, and cards by `url`
fetched. Fails on the first card it can't read.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-cards-etag"><a class="ref-name" href="#bloody_mcp-ext-cards-etag">bloody_mcp.ext.cards.etag</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L492" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.etag on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.cards.etag(body: str) -> str
```

A strong entity tag: the base64 SHA-256 of `body`, quoted.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-cards-fetch_card"><a class="ref-name" href="#bloody_mcp-ext-cards-fetch_card">bloody_mcp.ext.cards.fetch_card</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L566" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.fetch_card on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.cards.fetch_card(url: str) -> ServerCard needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, http.HostLookup } fails { Error, http.ClientError }
```

The Server Card at `url`, asked for with its media type.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-cards-fetch_catalog"><a class="ref-name" href="#bloody_mcp-ext-cards-fetch_catalog">bloody_mcp.ext.cards.fetch_catalog</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L559" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.fetch_catalog on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.cards.fetch_catalog(origin: str) -> Catalog needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, http.HostLookup } fails { Error, http.ClientError }
```

The AI Catalog of the domain at `origin` (such as `https://example.com`), from
`CATALOG_PATH`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-cards-parse_card"><a class="ref-name" href="#bloody_mcp-ext-cards-parse_card">bloody_mcp.ext.cards.parse_card</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L551" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.parse_card on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.cards.parse_card(body: str) -> ServerCard fails { Error }
```

`body` as a valid Server Card.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-cards-parse_catalog"><a class="ref-name" href="#bloody_mcp-ext-cards-parse_catalog">bloody_mcp.ext.cards.parse_catalog</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L544" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.parse_catalog on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.cards.parse_catalog(body: str) -> Catalog fails { Error }
```

`body` as a valid AI Catalog.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-cards-respond"><a class="ref-name" href="#bloody_mcp-ext-cards-respond">bloody_mcp.ext.cards.respond</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L469" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.respond on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.cards.respond(method: str, known: Option<str>, body: str, kind: str) -> http.Response
```

The HTTP answer to a `method` request for a discovery document `body` of media type `kind`,
with the request's `If-None-Match` header `known`: the document with CORS, caching and an
`ETag`, `304` when `known` already names it, `204` to a CORS preflight, and `405` to anything
but `GET`, `HEAD` and `OPTIONS`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-cards-url_path"><a class="ref-name" href="#bloody_mcp-ext-cards-url_path">bloody_mcp.ext.cards.url_path</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L291" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.url_path on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.cards.url_path(url: str) -> str
```

The path part of `url` (`/` when it has none), without its query or fragment.



<!-- /untrusted -->


## Constants

<div class="ref-item" id="bloody_mcp-ext-cards-CARD_SCHEMA"><a class="ref-name" href="#bloody_mcp-ext-cards-CARD_SCHEMA">bloody_mcp.ext.cards.CARD_SCHEMA</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L15" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.CARD_SCHEMA on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.ext.cards.CARD_SCHEMA: str
```

The JSON Schema every card names in `$schema`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-cards-CARD_SUFFIX"><a class="ref-name" href="#bloody_mcp-ext-cards-CARD_SUFFIX">bloody_mcp.ext.cards.CARD_SUFFIX</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L23" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.CARD_SUFFIX on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.ext.cards.CARD_SUFFIX: str
```

The suffix a card's location adds to the MCP endpoint's URL.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-cards-CARD_TYPE"><a class="ref-name" href="#bloody_mcp-ext-cards-CARD_TYPE">bloody_mcp.ext.cards.CARD_TYPE</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L17" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.CARD_TYPE on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.ext.cards.CARD_TYPE: str
```

The media type of a Server Card.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-cards-CATALOG_PATH"><a class="ref-name" href="#bloody_mcp-ext-cards-CATALOG_PATH">bloody_mcp.ext.cards.CATALOG_PATH</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L21" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.CATALOG_PATH on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.ext.cards.CATALOG_PATH: str
```

Where a domain publishes its AI Catalog.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-cards-CATALOG_TYPE"><a class="ref-name" href="#bloody_mcp-ext-cards-CATALOG_TYPE">bloody_mcp.ext.cards.CATALOG_TYPE</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L19" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.CATALOG_TYPE on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.ext.cards.CATALOG_TYPE: str
```

The media type of an AI Catalog.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-cards-EXTENSION"><a class="ref-name" href="#bloody_mcp-ext-cards-EXTENSION">bloody_mcp.ext.cards.EXTENSION</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L13" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.EXTENSION on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.ext.cards.EXTENSION: str
```

The extension identifier.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-cards-MAX_DOCUMENT_BYTES"><a class="ref-name" href="#bloody_mcp-ext-cards-MAX_DOCUMENT_BYTES">bloody_mcp.ext.cards.MAX_DOCUMENT_BYTES</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood#L541" target="_blank" rel="noopener" title="bloody_mcp.ext.cards.MAX_DOCUMENT_BYTES on GitHub">pkg/bloody_mcp/ext/cards/cards.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.ext.cards.MAX_DOCUMENT_BYTES: u64
```

The largest discovery document `fetch_catalog` and `fetch_card` read, 1 MiB.



<!-- /untrusted -->


## Trait implementations

<p class="ref-impls"><code id="bloody_mcp-ext-cards-Catalog-Eq_for_Entry">Eq for bloody_mcp.ext.cards.Catalog.Entry</code> <code id="bloody_mcp-ext-cards-Catalog-Eq_for_Host">Eq for bloody_mcp.ext.cards.Catalog.Host</code> <code id="bloody_mcp-ext-cards-Catalog-Json_for_Entry">std.Json for bloody_mcp.ext.cards.Catalog.Entry</code> <code id="bloody_mcp-ext-cards-Catalog-Json_for_Host">std.Json for bloody_mcp.ext.cards.Catalog.Host</code> <code id="bloody_mcp-ext-cards-Catalog-Show_for_Entry">Show for bloody_mcp.ext.cards.Catalog.Entry</code> <code id="bloody_mcp-ext-cards-Catalog-Show_for_Host">Show for bloody_mcp.ext.cards.Catalog.Host</code> <code id="bloody_mcp-ext-cards-Eq_for_Catalog">Eq for bloody_mcp.ext.cards.Catalog</code> <code id="bloody_mcp-ext-cards-Eq_for_Document">Eq for bloody_mcp.ext.cards.Document</code> <code id="bloody_mcp-ext-cards-Eq_for_Documents">Eq for bloody_mcp.ext.cards.Documents</code> <code id="bloody_mcp-ext-cards-Eq_for_Error">Eq for bloody_mcp.ext.cards.Error</code> <code id="bloody_mcp-ext-cards-Eq_for_Header">Eq for bloody_mcp.ext.cards.Header</code> <code id="bloody_mcp-ext-cards-Eq_for_Hosted">Eq for bloody_mcp.ext.cards.Hosted</code> <code id="bloody_mcp-ext-cards-Eq_for_Icon">Eq for bloody_mcp.ext.cards.Icon</code> <code id="bloody_mcp-ext-cards-Eq_for_Input">Eq for bloody_mcp.ext.cards.Input</code> <code id="bloody_mcp-ext-cards-Eq_for_Remote">Eq for bloody_mcp.ext.cards.Remote</code> <code id="bloody_mcp-ext-cards-Eq_for_Repository">Eq for bloody_mcp.ext.cards.Repository</code> <code id="bloody_mcp-ext-cards-Eq_for_ServerCard">Eq for bloody_mcp.ext.cards.ServerCard</code> <code id="bloody_mcp-ext-cards-Json_for_Catalog">std.Json for bloody_mcp.ext.cards.Catalog</code> <code id="bloody_mcp-ext-cards-Json_for_Header">std.Json for bloody_mcp.ext.cards.Header</code> <code id="bloody_mcp-ext-cards-Json_for_Icon">std.Json for bloody_mcp.ext.cards.Icon</code> <code id="bloody_mcp-ext-cards-Json_for_Input">std.Json for bloody_mcp.ext.cards.Input</code> <code id="bloody_mcp-ext-cards-Json_for_Remote">std.Json for bloody_mcp.ext.cards.Remote</code> <code id="bloody_mcp-ext-cards-Json_for_Repository">std.Json for bloody_mcp.ext.cards.Repository</code> <code id="bloody_mcp-ext-cards-Json_for_ServerCard">std.Json for bloody_mcp.ext.cards.ServerCard</code> <code id="bloody_mcp-ext-cards-Show_for_Catalog">Show for bloody_mcp.ext.cards.Catalog</code> <code id="bloody_mcp-ext-cards-Show_for_Document">Show for bloody_mcp.ext.cards.Document</code> <code id="bloody_mcp-ext-cards-Show_for_Documents">Show for bloody_mcp.ext.cards.Documents</code> <code id="bloody_mcp-ext-cards-Show_for_Error">Show for bloody_mcp.ext.cards.Error</code> <code id="bloody_mcp-ext-cards-Show_for_Header">Show for bloody_mcp.ext.cards.Header</code> <code id="bloody_mcp-ext-cards-Show_for_Hosted">Show for bloody_mcp.ext.cards.Hosted</code> <code id="bloody_mcp-ext-cards-Show_for_Icon">Show for bloody_mcp.ext.cards.Icon</code> <code id="bloody_mcp-ext-cards-Show_for_Input">Show for bloody_mcp.ext.cards.Input</code> <code id="bloody_mcp-ext-cards-Show_for_Remote">Show for bloody_mcp.ext.cards.Remote</code> <code id="bloody_mcp-ext-cards-Show_for_Repository">Show for bloody_mcp.ext.cards.Repository</code> <code id="bloody_mcp-ext-cards-Show_for_ServerCard">Show for bloody_mcp.ext.cards.ServerCard</code></p>


## Files

| File | Items |
|---|---|
| [pkg/bloody_mcp/ext/cards/cards.blood](https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/cards/cards.blood) | 43 |

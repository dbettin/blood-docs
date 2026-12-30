---
title: bloody_mcp.ext.apps
description: MCP Apps (unofficial, from a draft SEP that may change). Tools that show an HTML view in the client. 9 public items.
---

<!-- untrusted -->

MCP Apps (unofficial, from a draft SEP that may change). Tools that show an HTML view in the client.

<!-- /untrusted -->

```sh
blood pkg add github:dbettin/bloody-mcp --rev 133dbf54d3cbd421cb2e9d8eedcc2becc9763625 --path pkg/bloody_mcp/ext/apps --name bloody_mcp.ext.apps
```

## API

Generated with `blood map` and `blood show` from blood 0.0.26. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="bloody_mcp-ext-apps-View"><a class="ref-name" href="#bloody_mcp-ext-apps-View">bloody_mcp.ext.apps.View</a><a class="ref-of" href="#of-bloody_mcp-ext-apps-View">2 methods</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/ext/apps/apps.blood#L22" target="_blank" rel="noopener" title="bloody_mcp.ext.apps.View on GitHub">pkg/bloody_mcp/ext/apps/apps.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.apps.View { uri: str, name: str, description: std.Option<str>, html: str, connect_to: std.Vec<str>, load_from: std.Vec<str>, frame: std.Vec<str>, base_uris: std.Vec<str>, permissions: std.Vec<bloody_mcp.ext.apps.View.Permission>, domain: std.Option<str>, border: std.Option<bool> }
```

An HTML page the host shows for a tool. The page runs with no network access and no outside
scripts unless the origin lists below allow them, so bundle its scripts and styles inline.

- `uri: str`: A `ui://` URI, such as `ui://weather/forecast`.
- `connect_to: std.Vec<str>`: Origins the page may `fetch` from or open WebSockets to.
- `load_from: std.Vec<str>`: Origins the page may load scripts, styles, images and fonts from.
- `frame: std.Vec<str>`: Origins the page may embed in frames.
- `base_uris: std.Vec<str>`: Origins the page's `<base>` may point at.
- `domain: std.Option<str>`: A dedicated sandbox origin, in the format the host documents.
- `border: std.Option<bool>`: Whether the host draws a border and background around the view; `.None` leaves it to the host.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-ext-apps-View">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-ext-apps-View-contents" data-of="bloody_mcp.ext.apps.View"><a class="ref-name" href="#bloody_mcp-ext-apps-View-contents">bloody_mcp.ext.apps.View.contents</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/ext/apps/apps.blood#L50" target="_blank" rel="noopener" title="bloody_mcp.ext.apps.View.contents on GitHub">pkg/bloody_mcp/ext/apps/apps.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.apps.View.contents(v: View) -> bloody_mcp.Resource.Contents
```

The view's page, for `resources/read`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-apps-View-resource" data-of="bloody_mcp.ext.apps.View"><a class="ref-name" href="#bloody_mcp-ext-apps-View-resource">bloody_mcp.ext.apps.View.resource</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/ext/apps/apps.blood#L45" target="_blank" rel="noopener" title="bloody_mcp.ext.apps.View.resource on GitHub">pkg/bloody_mcp/ext/apps/apps.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.apps.View.resource(v: View) -> bloody_mcp.Resource
```

The view for `resources/list`.



<!-- /untrusted -->

</div>


## Enums

<div class="ref-item" id="bloody_mcp-ext-apps-View-Permission"><a class="ref-name" href="#bloody_mcp-ext-apps-View-Permission">bloody_mcp.ext.apps.View.Permission</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/ext/apps/apps.blood#L13" target="_blank" rel="noopener" title="bloody_mcp.ext.apps.View.Permission on GitHub">pkg/bloody_mcp/ext/apps/apps.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub enum bloody_mcp.ext.apps.View.Permission { Camera, Microphone, Geolocation, ClipboardWrite }
```

A browser feature a view asks the host for. Hosts may refuse; a view should check for the
feature before using it.



<!-- /untrusted -->


## Functions

<div class="ref-item" id="bloody_mcp-ext-apps-for_view_only"><a class="ref-name" href="#bloody_mcp-ext-apps-for_view_only">bloody_mcp.ext.apps.for_view_only</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/ext/apps/apps.blood#L88" target="_blank" rel="noopener" title="bloody_mcp.ext.apps.for_view_only on GitHub">pkg/bloody_mcp/ext/apps/apps.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.apps.for_view_only(move tool: bloody_mcp.Tool, view_uri: str) -> bloody_mcp.Tool
```

`tool` for the view at `view_uri` to call, hidden from the model. Hosts list it to the view
only.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-apps-supported"><a class="ref-name" href="#bloody_mcp-ext-apps-supported">bloody_mcp.ext.apps.supported</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/ext/apps/apps.blood#L110" target="_blank" rel="noopener" title="bloody_mcp.ext.apps.supported on GitHub">pkg/bloody_mcp/ext/apps/apps.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.apps.supported(ctx: bloody_mcp.Context) -> bool
```

Whether the client said it can show app views. Offer a text-only tool when it can't; a
tool with a view must return useful content either way.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-apps-with_view"><a class="ref-name" href="#bloody_mcp-ext-apps-with_view">bloody_mcp.ext.apps.with_view</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/ext/apps/apps.blood#L82" target="_blank" rel="noopener" title="bloody_mcp.ext.apps.with_view on GitHub">pkg/bloody_mcp/ext/apps/apps.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.apps.with_view(move tool: bloody_mcp.Tool, view_uri: str) -> bloody_mcp.Tool
```

`tool` showing the view at `view_uri` with its results. The model can call it as usual.



<!-- /untrusted -->


## Constants

<div class="ref-item" id="bloody_mcp-ext-apps-EXTENSION"><a class="ref-name" href="#bloody_mcp-ext-apps-EXTENSION">bloody_mcp.ext.apps.EXTENSION</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/ext/apps/apps.blood#L6" target="_blank" rel="noopener" title="bloody_mcp.ext.apps.EXTENSION on GitHub">pkg/bloody_mcp/ext/apps/apps.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.ext.apps.EXTENSION: str
```

The extension identifier in `capabilities.extensions`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-apps-MIME_TYPE"><a class="ref-name" href="#bloody_mcp-ext-apps-MIME_TYPE">bloody_mcp.ext.apps.MIME_TYPE</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/ext/apps/apps.blood#L8" target="_blank" rel="noopener" title="bloody_mcp.ext.apps.MIME_TYPE on GitHub">pkg/bloody_mcp/ext/apps/apps.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.ext.apps.MIME_TYPE: str
```

The MIME type of an app view.



<!-- /untrusted -->


## Trait implementations

<p class="ref-impls"><code id="bloody_mcp-ext-apps-View-Eq_for_Permission">Eq for bloody_mcp.ext.apps.View.Permission</code> <code id="bloody_mcp-ext-apps-View-Show_for_Permission">Show for bloody_mcp.ext.apps.View.Permission</code></p>


## Files

| File | Items |
|---|---|
| [pkg/bloody_mcp/ext/apps/apps.blood](https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/ext/apps/apps.blood) | 9 |

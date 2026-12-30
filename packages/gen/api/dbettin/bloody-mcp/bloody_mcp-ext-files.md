---
title: bloody_mcp.ext.files
description: Preview support for the file uploads and downloads extension (SEP-3635, `io.modelcontextprotocol/files`): file arguments marked with `x-mcp-file`, files sent inline in the tool call, and download targets a tool lists in its result. Out-of-band uploads are not implemented yet. The extension is a draft that may still change; add this package only to opt in. 26 public items.
---

<!-- untrusted -->

Preview support for the file uploads and downloads extension (SEP-3635, `io.modelcontextprotocol/files`): file arguments marked with `x-mcp-file`, files sent inline in the tool call, and download targets a tool lists in its result. Out-of-band uploads are not implemented yet. The extension is a draft that may still change; add this package only to opt in.

<!-- /untrusted -->

```sh
blood pkg add github:dbettin/bloody-mcp --rev 680cad14304242cf0f7d1fac5a85b4777723e123 --path pkg/bloody_mcp/ext/files --name bloody_mcp.ext.files
```

## API

Generated with `blood map` and `blood show` from blood 0.0.27. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="bloody_mcp-ext-files-Digest"><a class="ref-name" href="#bloody_mcp-ext-files-Digest">bloody_mcp.ext.files.Digest</a><a class="ref-of" href="#of-bloody_mcp-ext-files-Digest">1 method</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/files/files.blood#L66" target="_blank" rel="noopener" title="bloody_mcp.ext.files.Digest on GitHub">pkg/bloody_mcp/ext/files/files.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.files.Digest { algorithm: str, value: str }
```

A SHA-256 digest of a file's bytes, as unpadded base64url.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-ext-files-Digest">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-ext-files-Digest-from_bytes" data-of="bloody_mcp.ext.files.Digest"><a class="ref-name" href="#bloody_mcp-ext-files-Digest-from_bytes">bloody_mcp.ext.files.Digest.from_bytes</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/files/files.blood#L72" target="_blank" rel="noopener" title="bloody_mcp.ext.files.Digest.from_bytes on GitHub">pkg/bloody_mcp/ext/files/files.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.files.Digest.from_bytes(bytes: [u8]) -> Digest
```

The SHA-256 digest of `bytes`.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-ext-files-DownloadTarget"><a class="ref-name" href="#bloody_mcp-ext-files-DownloadTarget">bloody_mcp.ext.files.DownloadTarget</a><a class="ref-of" href="#of-bloody_mcp-ext-files-DownloadTarget">1 method</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/files/files.blood#L257" target="_blank" rel="noopener" title="bloody_mcp.ext.files.DownloadTarget on GitHub">pkg/bloody_mcp/ext/files/files.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.files.DownloadTarget { name: std.Option<str>, mime_type: str, size: u64, digest: std.Option<Digest>, url: std.Option<str>, path: std.Option<str>, headers: std.Map<str, str>, credentials: str, expires_at: std.Option<str>, meta: str }
```

A file a tool's result lets the client fetch (`DownloadTarget`).

- `size: u64`: The size in bytes after any `Content-Encoding` is removed.
- `url: std.Option<str>`: An absolute `https` URL; exactly one of `url` and `path` is set.
- `path: std.Option<str>`: A path under the MCP address.
- `headers: std.Map<str, str>`: Headers the client sends with the `GET`.
- `credentials: str`: `omit`: the target authorizes itself. `include`: the client attaches its MCP credential.
- `expires_at: std.Option<str>`: RFC 3339; the client shouldn't start after it.
- `meta: str`: Not used for the transfer.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-ext-files-DownloadTarget">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-ext-files-DownloadTarget-at" data-of="bloody_mcp.ext.files.DownloadTarget"><a class="ref-name" href="#bloody_mcp-ext-files-DownloadTarget-at">bloody_mcp.ext.files.DownloadTarget.at</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/files/files.blood#L286" target="_blank" rel="noopener" title="bloody_mcp.ext.files.DownloadTarget.at on GitHub">pkg/bloody_mcp/ext/files/files.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.files.DownloadTarget.at(url: str, name: str, mime_type: str, size: u64, digest: Option<Digest> = .None) -> DownloadTarget
```

A target at `url` (which carries its own authorization) for a file of `size` bytes whose
contents hash to `digest`.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-ext-files-Error"><a class="ref-name" href="#bloody_mcp-ext-files-Error">bloody_mcp.ext.files.Error</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/files/files.blood#L306" target="_blank" rel="noopener" title="bloody_mcp.ext.files.Error on GitHub">pkg/bloody_mcp/ext/files/files.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.files.Error { message: str }
```

Why a target is refused.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-files-FileArgument"><a class="ref-name" href="#bloody_mcp-ext-files-FileArgument">bloody_mcp.ext.files.FileArgument</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/files/files.blood#L130" target="_blank" rel="noopener" title="bloody_mcp.ext.files.FileArgument on GitHub">pkg/bloody_mcp/ext/files/files.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.files.FileArgument { property: str, many: bool, accept: std.Vec<str>, max_size: u64, require_digest: bool }
```

A file argument a tool's input schema declares with `x-mcp-file`.

- `property: str`: The top-level property holding the file, or the array of files.
- `many: bool`: Whether the property is an array of files.
- `max_size: u64`: 0 for no limit.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-files-FileInput"><a class="ref-name" href="#bloody_mcp-ext-files-FileInput">bloody_mcp.ext.files.FileInput</a><a class="ref-of" href="#of-bloody_mcp-ext-files-FileInput">1 method</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/files/files.blood#L79" target="_blank" rel="noopener" title="bloody_mcp.ext.files.FileInput on GitHub">pkg/bloody_mcp/ext/files/files.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.files.FileInput { id: str, name: std.Option<str>, mime_type: str, size: u64, digest: std.Option<Digest>, data: std.Option<str> }
```

One file passed to a tool (`FileInput`).

- `id: str`: Unique within the call, 1 to 128 characters.
- `size: u64`: The decoded size in bytes.
- `data: std.Option<str>`: The bytes, base64-encoded, when the file travels inline.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-ext-files-FileInput">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-ext-files-FileInput-inline" data-of="bloody_mcp.ext.files.FileInput"><a class="ref-name" href="#bloody_mcp-ext-files-FileInput-inline">bloody_mcp.ext.files.FileInput.inline</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/files/files.blood#L96" target="_blank" rel="noopener" title="bloody_mcp.ext.files.FileInput.inline on GitHub">pkg/bloody_mcp/ext/files/files.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.files.FileInput.inline(id: str, name: str, mime_type: str, bytes: [u8]) -> FileInput
```

The file `id` holding `bytes`, sent inline, with its size and digest. An empty file carries
no `data`, as the extension requires.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-ext-files-ReceivedFile"><a class="ref-name" href="#bloody_mcp-ext-files-ReceivedFile">bloody_mcp.ext.files.ReceivedFile</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/files/files.blood#L173" target="_blank" rel="noopener" title="bloody_mcp.ext.files.ReceivedFile on GitHub">pkg/bloody_mcp/ext/files/files.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.files.ReceivedFile { argument: str, input: FileInput, bytes: std.Vec<u8> }
```

A file a tool received, checked, with its bytes.

- `argument: str`: The argument it came in.



<!-- /untrusted -->


## Enums

<div class="ref-item" id="bloody_mcp-ext-files-Where"><a class="ref-name" href="#bloody_mcp-ext-files-Where">bloody_mcp.ext.files.Where</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/files/files.blood#L317" target="_blank" rel="noopener" title="bloody_mcp.ext.files.Where on GitHub">pkg/bloody_mcp/ext/files/files.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub enum bloody_mcp.ext.files.Where { Server, Stdio, Http { address: str } }
```

Where a target is checked: by a server issuing it, or by a client over stdio or over
Streamable HTTP to the MCP address `address`.



<!-- /untrusted -->


## Functions

<div class="ref-item" id="bloody_mcp-ext-files-accepts_downloads"><a class="ref-name" href="#bloody_mcp-ext-files-accepts_downloads">bloody_mcp.ext.files.accepts_downloads</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/files/files.blood#L49" target="_blank" rel="noopener" title="bloody_mcp.ext.files.accepts_downloads on GitHub">pkg/bloody_mcp/ext/files/files.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.files.accepts_downloads(ctx: bloody_mcp.Context) -> bool
```

Whether the request behind `ctx` declared the `download` setting.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-files-check_download"><a class="ref-name" href="#bloody_mcp-ext-files-check_download">bloody_mcp.ext.files.check_download</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/files/files.blood#L464" target="_blank" rel="noopener" title="bloody_mcp.ext.files.check_download on GitHub">pkg/bloody_mcp/ext/files/files.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.files.check_download(t: DownloadTarget, bytes: [u8]) fails { Error }
```

Checks downloaded `bytes` against the target's `size` and `digest`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-files-check_target"><a class="ref-name" href="#bloody_mcp-ext-files-check_target">bloody_mcp.ext.files.check_target</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/files/files.blood#L340" target="_blank" rel="noopener" title="bloody_mcp.ext.files.check_target on GitHub">pkg/bloody_mcp/ext/files/files.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.files.check_target(t: DownloadTarget, at: Where) fails { Error }
```

Checks `t` against the extension's rules for every target: exactly one of `url` and `path`;
an absolute `https` URL without userinfo (or `http` on loopback); a path of safe segments;
no forbidden or routing headers; `include` only on a path or the MCP address's origin; and
over stdio, only `url` targets that omit credentials.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-files-client_capabilities"><a class="ref-name" href="#bloody_mcp-ext-files-client_capabilities">bloody_mcp.ext.files.client_capabilities</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/files/files.blood#L32" target="_blank" rel="noopener" title="bloody_mcp.ext.files.client_capabilities on GitHub">pkg/bloody_mcp/ext/files/files.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.files.client_capabilities(download: bool) -> str
```

The client capabilities of a client that sends files inline and, with `download`, accepts
download targets: a JSON object for `with_capabilities`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-files-downloads"><a class="ref-name" href="#bloody_mcp-ext-files-downloads">bloody_mcp.ext.files.downloads</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/files/files.blood#L450" target="_blank" rel="noopener" title="bloody_mcp.ext.files.downloads on GitHub">pkg/bloody_mcp/ext/files/files.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.files.downloads(meta: str, at: Where) -> Vec<DownloadTarget> fails { Error }
```

The download targets in `meta`, the `_meta` of a tool result as JSON text, each checked for
a client at `at`. Fails on the first invalid one; an absent list is empty.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-files-fetch"><a class="ref-name" href="#bloody_mcp-ext-files-fetch">bloody_mcp.ext.files.fetch</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/files/files.blood#L489" target="_blank" rel="noopener" title="bloody_mcp.ext.files.fetch on GitHub">pkg/bloody_mcp/ext/files/files.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.files.fetch(t: DownloadTarget, at: Where, credential: Option<str> = .None) -> Vec<u8> needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, http.HostLookup } fails { Error, http.ClientError }
```

Fetches the file `t` names, checked for a client at `at`. `credential` is the
`Authorization` value the client sends to the MCP address, attached only to an `include`
target. Refuses redirects, `401` and `403` alike, and stops reading once the bytes pass the
declared size; then checks the size and digest. Non-global addresses are refused unless the
URL names a loopback host.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-files-file_arguments"><a class="ref-name" href="#bloody_mcp-ext-files-file_arguments">bloody_mcp.ext.files.file_arguments</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/files/files.blood#L143" target="_blank" rel="noopener" title="bloody_mcp.ext.files.file_arguments on GitHub">pkg/bloody_mcp/ext/files/files.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.files.file_arguments(input_schema: str) -> Vec<FileArgument>
```

The file arguments of `input_schema`: top-level properties whose schema, or whose `items`
schema, carries `x-mcp-file`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-files-file_schema"><a class="ref-name" href="#bloody_mcp-ext-files-file_schema">bloody_mcp.ext.files.file_schema</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/files/files.blood#L111" target="_blank" rel="noopener" title="bloody_mcp.ext.files.file_schema on GitHub">pkg/bloody_mcp/ext/files/files.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.files.file_schema(accept: Vec<str>, max_size: u64, require_digest: bool) -> str
```

The JSON Schema of a file argument: the `FileInput` shape, marked with `x-mcp-file` so a
host lets the user pick the file. `accept` lists media types (`image/png`, `image/*`) or
extensions (`.pdf`); `max_size` limits each file (0 for no limit); with `require_digest`, the
tool requires a SHA-256 digest, which `receive` then checks.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-files-is_safe_path"><a class="ref-name" href="#bloody_mcp-ext-files-is_safe_path">bloody_mcp.ext.files.is_safe_path</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/files/files.blood#L394" target="_blank" rel="noopener" title="bloody_mcp.ext.files.is_safe_path on GitHub">pkg/bloody_mcp/ext/files/files.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.files.is_safe_path(p: str) -> bool
```

`1*( "/" segment )`: each segment one or more of `A-Z a-z 0-9 - _ ~ .`, and not `.` or `..`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-files-max_inline_bytes"><a class="ref-name" href="#bloody_mcp-ext-files-max_inline_bytes">bloody_mcp.ext.files.max_inline_bytes</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/files/files.blood#L39" target="_blank" rel="noopener" title="bloody_mcp.ext.files.max_inline_bytes on GitHub">pkg/bloody_mcp/ext/files/files.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.files.max_inline_bytes(discovered: bloody_mcp.DiscoverResult) -> u64
```

The largest total of inline files the server behind `discovered` accepts in one request;
`0` when it accepts none or didn't advertise the extension.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-files-offer_downloads"><a class="ref-name" href="#bloody_mcp-ext-files-offer_downloads">bloody_mcp.ext.files.offer_downloads</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/files/files.blood#L293" target="_blank" rel="noopener" title="bloody_mcp.ext.files.offer_downloads on GitHub">pkg/bloody_mcp/ext/files/files.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.files.offer_downloads(mut ctx: bloody_mcp.Context, targets: Vec<DownloadTarget>) fails { jsonrpc.RpcError }
```

Lists `targets` in the `_meta` of the result of the tool call behind `ctx`, failing with
Missing required client capability (`-32021`) when the request didn't declare `download`.
The tool must also describe the result in its content, without the targets.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-files-receive"><a class="ref-name" href="#bloody_mcp-ext-files-receive">bloody_mcp.ext.files.receive</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/files/files.blood#L186" target="_blank" rel="noopener" title="bloody_mcp.ext.files.receive on GitHub">pkg/bloody_mcp/ext/files/files.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.files.receive(arguments: str, input_schema: str, max_inline_bytes: u64) -> Vec<ReceivedFile> fails { Error }
```

Checks the files in a `tools/call`'s `arguments` (a JSON object as text) against the file
arguments of `input_schema`, with at most `max_inline_bytes` of inline data in all (what the
server advertised). Returns the files with their bytes, or why the call must fail with
`isError` before the tool runs: a duplicate `id`, a size, type or digest that doesn't check
out, inline data over the limit or undecodable, or a file sent without its bytes, which this
server can't take out of band.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-files-resolve"><a class="ref-name" href="#bloody_mcp-ext-files-resolve">bloody_mcp.ext.files.resolve</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/files/files.blood#L439" target="_blank" rel="noopener" title="bloody_mcp.ext.files.resolve on GitHub">pkg/bloody_mcp/ext/files/files.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.files.resolve(t: DownloadTarget, address: str) -> str
```

The URL a target is fetched from: its `url`, or its `path` appended to the MCP address
`address` before any query, without a doubled `/`, keeping the address's query.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-files-safe_name"><a class="ref-name" href="#bloody_mcp-ext-files-safe_name">bloody_mcp.ext.files.safe_name</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/files/files.blood#L473" target="_blank" rel="noopener" title="bloody_mcp.ext.files.safe_name on GitHub">pkg/bloody_mcp/ext/files/files.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.files.safe_name(t: DownloadTarget) -> str
```

A safe file name for `t`: the base name of its `name` after both `/` and `\`, or `file`
when that is empty, `.` or `..`. A client saves only under a directory it controls.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-files-settings"><a class="ref-name" href="#bloody_mcp-ext-files-settings">bloody_mcp.ext.files.settings</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/files/files.blood#L26" target="_blank" rel="noopener" title="bloody_mcp.ext.files.settings on GitHub">pkg/bloody_mcp/ext/files/files.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.files.settings(max_inline_bytes: u64) -> str
```

The extension's settings for `ServerInfo.with_extension`: files up to `max_inline_bytes` in
total per request accepted inline (none when `0`).



<!-- /untrusted -->


## Constants

<div class="ref-item" id="bloody_mcp-ext-files-EXTENSION"><a class="ref-name" href="#bloody_mcp-ext-files-EXTENSION">bloody_mcp.ext.files.EXTENSION</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/files/files.blood#L18" target="_blank" rel="noopener" title="bloody_mcp.ext.files.EXTENSION on GitHub">pkg/bloody_mcp/ext/files/files.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.ext.files.EXTENSION: str
```

The extension identifier.



<!-- /untrusted -->


## Trait implementations

<p class="ref-impls"><code id="bloody_mcp-ext-files-Eq_for_Digest">Eq for bloody_mcp.ext.files.Digest</code> <code id="bloody_mcp-ext-files-Eq_for_DownloadTarget">Eq for bloody_mcp.ext.files.DownloadTarget</code> <code id="bloody_mcp-ext-files-Eq_for_Error">Eq for bloody_mcp.ext.files.Error</code> <code id="bloody_mcp-ext-files-Eq_for_FileArgument">Eq for bloody_mcp.ext.files.FileArgument</code> <code id="bloody_mcp-ext-files-Eq_for_FileInput">Eq for bloody_mcp.ext.files.FileInput</code> <code id="bloody_mcp-ext-files-Eq_for_ReceivedFile">Eq for bloody_mcp.ext.files.ReceivedFile</code> <code id="bloody_mcp-ext-files-Eq_for_Where">Eq for bloody_mcp.ext.files.Where</code> <code id="bloody_mcp-ext-files-Json_for_Digest">std.Json for bloody_mcp.ext.files.Digest</code> <code id="bloody_mcp-ext-files-Json_for_DownloadTarget">std.Json for bloody_mcp.ext.files.DownloadTarget</code> <code id="bloody_mcp-ext-files-Json_for_FileInput">std.Json for bloody_mcp.ext.files.FileInput</code> <code id="bloody_mcp-ext-files-Show_for_Digest">Show for bloody_mcp.ext.files.Digest</code> <code id="bloody_mcp-ext-files-Show_for_DownloadTarget">Show for bloody_mcp.ext.files.DownloadTarget</code> <code id="bloody_mcp-ext-files-Show_for_Error">Show for bloody_mcp.ext.files.Error</code> <code id="bloody_mcp-ext-files-Show_for_FileArgument">Show for bloody_mcp.ext.files.FileArgument</code> <code id="bloody_mcp-ext-files-Show_for_FileInput">Show for bloody_mcp.ext.files.FileInput</code> <code id="bloody_mcp-ext-files-Show_for_ReceivedFile">Show for bloody_mcp.ext.files.ReceivedFile</code> <code id="bloody_mcp-ext-files-Show_for_Where">Show for bloody_mcp.ext.files.Where</code></p>


## Files

| File | Items |
|---|---|
| [pkg/bloody_mcp/ext/files/files.blood](https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/ext/files/files.blood) | 26 |

---
title: bloody_mcp.ext.skills
description: The skills extension (unofficial, from a draft SEP that may change), for servers that offer skills and clients that read them. 17 public items.
---

<!-- untrusted -->

The skills extension (unofficial, from a draft SEP that may change), for servers that offer skills and clients that read them.

<!-- /untrusted -->

```sh
blood pkg add github:dbettin/bloody-mcp --rev 133dbf54d3cbd421cb2e9d8eedcc2becc9763625 --path pkg/bloody_mcp/ext/skills --name bloody_mcp.ext.skills
```

## API

Generated with `blood map` and `blood show` from blood 0.0.26. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="bloody_mcp-ext-skills-Catalog"><a class="ref-name" href="#bloody_mcp-ext-skills-Catalog">bloody_mcp.ext.skills.Catalog</a><a class="ref-of" href="#of-bloody_mcp-ext-skills-Catalog">5 methods</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/ext/skills/skills.blood#L28" target="_blank" rel="noopener" title="bloody_mcp.ext.skills.Catalog on GitHub">pkg/bloody_mcp/ext/skills/skills.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.skills.Catalog
```

Skills served from a fixed set of files. Every folder holding a `SKILL.md` is a skill; a
file belongs to the deepest skill folder that contains it.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-ext-skills-Catalog">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-ext-skills-Catalog-new" data-of="bloody_mcp.ext.skills.Catalog"><a class="ref-name" href="#bloody_mcp-ext-skills-Catalog-new">bloody_mcp.ext.skills.Catalog.new</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/ext/skills/skills.blood#L51" target="_blank" rel="noopener" title="bloody_mcp.ext.skills.Catalog.new on GitHub">pkg/bloody_mcp/ext/skills/skills.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.skills.Catalog.new(files: Vec<File>, page_size: u64 = 50) -> Catalog fails { Error }
```

Builds the catalog from `files`, or fails saying which skill is invalid: a `SKILL.md` without
frontmatter, a `name` that isn't 1-64 lowercase letters, digits and hyphens or doesn't match
its folder, no `description`, or a skill over the size limits. Lists and directories return
`page_size` items at a time.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-skills-Catalog-read" data-of="bloody_mcp.ext.skills.Catalog"><a class="ref-name" href="#bloody_mcp-ext-skills-Catalog-read">bloody_mcp.ext.skills.Catalog.read</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/ext/skills/skills.blood#L160" target="_blank" rel="noopener" title="bloody_mcp.ext.skills.Catalog.read on GitHub">pkg/bloody_mcp/ext/skills/skills.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.skills.Catalog.read(s: Catalog, uri: str) -> Option<bloody_mcp.Resource.Result>
```

The contents of the skill file at `uri`, for `resources/read`; `.None` when there is none.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-skills-Catalog-request" data-of="bloody_mcp.ext.skills.Catalog"><a class="ref-name" href="#bloody_mcp-ext-skills-Catalog-request">bloody_mcp.ext.skills.Catalog.request</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/ext/skills/skills.blood#L92" target="_blank" rel="noopener" title="bloody_mcp.ext.skills.Catalog.request on GitHub">pkg/bloody_mcp/ext/skills/skills.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.skills.Catalog.request(s: Catalog, method: str, params: str) -> Option<str> fails { jsonrpc.RpcError }
```

Answers `skills/list`, `skills/get` and `resources/directory/read`; `.None` for any other
method. Call it from `bloody_mcp.Handler.extension_request`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-skills-Catalog-resources" data-of="bloody_mcp.ext.skills.Catalog"><a class="ref-name" href="#bloody_mcp-ext-skills-Catalog-resources">bloody_mcp.ext.skills.Catalog.resources</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/ext/skills/skills.blood#L137" target="_blank" rel="noopener" title="bloody_mcp.ext.skills.Catalog.resources on GitHub">pkg/bloody_mcp/ext/skills/skills.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.skills.Catalog.resources(s: Catalog) -> Vec<bloody_mcp.Resource>
```

Each skill's `SKILL.md` as a resource named and described by its frontmatter, for
`resources/list`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-skills-Catalog-settings" data-of="bloody_mcp.ext.skills.Catalog"><a class="ref-name" href="#bloody_mcp-ext-skills-Catalog-settings">bloody_mcp.ext.skills.Catalog.settings</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/ext/skills/skills.blood#L86" target="_blank" rel="noopener" title="bloody_mcp.ext.skills.Catalog.settings on GitHub">pkg/bloody_mcp/ext/skills/skills.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.skills.Catalog.settings(s: Catalog) -> str
```

The extension's settings for `capabilities.extensions`.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-ext-skills-Entry"><a class="ref-name" href="#bloody_mcp-ext-skills-Entry">bloody_mcp.ext.skills.Entry</a><a class="ref-of" href="#of-bloody_mcp-ext-skills-Entry">2 methods</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/ext/skills/skills_client.blood#L7" target="_blank" rel="noopener" title="bloody_mcp.ext.skills.Entry on GitHub">pkg/bloody_mcp/ext/skills/skills_client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.skills.Entry { uri: str, frontmatter: str, resources: str }
```

One skill as `skills/list` and `skills/get` describe it.

- `uri: str`: The URI of the skill's `SKILL.md`.
- `frontmatter: str`: The `SKILL.md` frontmatter as a JSON object.
- `resources: str`: The file manifest as a JSON array, or `"dynamic"` for generated content.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-ext-skills-Entry">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-ext-skills-Entry-files" data-of="bloody_mcp.ext.skills.Entry"><a class="ref-name" href="#bloody_mcp-ext-skills-Entry-files">bloody_mcp.ext.skills.Entry.files</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/ext/skills/skills_client.blood#L34" target="_blank" rel="noopener" title="bloody_mcp.ext.skills.Entry.files on GitHub">pkg/bloody_mcp/ext/skills/skills_client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.skills.Entry.files(e: Entry) -> Vec<str>
```

The URIs of the skill's files, `SKILL.md` included; none for a dynamic skill.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-skills-Entry-verify" data-of="bloody_mcp.ext.skills.Entry"><a class="ref-name" href="#bloody_mcp-ext-skills-Entry-verify">bloody_mcp.ext.skills.Entry.verify</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/ext/skills/skills_client.blood#L43" target="_blank" rel="noopener" title="bloody_mcp.ext.skills.Entry.verify on GitHub">pkg/bloody_mcp/ext/skills/skills_client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.skills.Entry.verify(e: Entry, uri: str, contents: bloody_mcp.Resource.Contents) fails { Error }
```

Checks `contents`, read from `uri`, against the entry before the host uses it: the file must
be in the manifest with the same size and SHA-256 digest, and `SKILL.md` must carry the same
frontmatter as the entry. A dynamic skill skips the size and digest. Fails saying what is wrong.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-ext-skills-Error"><a class="ref-name" href="#bloody_mcp-ext-skills-Error">bloody_mcp.ext.skills.Error</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/ext/skills/skills.blood#L39" target="_blank" rel="noopener" title="bloody_mcp.ext.skills.Error on GitHub">pkg/bloody_mcp/ext/skills/skills.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.skills.Error { message: str }
```

Why a skill catalog or a skill's file isn't valid.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-skills-File"><a class="ref-name" href="#bloody_mcp-ext-skills-File">bloody_mcp.ext.skills.File</a><a class="ref-of" href="#of-bloody_mcp-ext-skills-File">1 method</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/ext/skills/skills.blood#L16" target="_blank" rel="noopener" title="bloody_mcp.ext.skills.File on GitHub">pkg/bloody_mcp/ext/skills/skills.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.skills.File { path: str, bytes: std.Vec<u8> }
```

One file of a skill tree, by its path relative to the tree's root, such as
`pdf-processing/references/FORMS.md`.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-ext-skills-File">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-ext-skills-File-text" data-of="bloody_mcp.ext.skills.File"><a class="ref-name" href="#bloody_mcp-ext-skills-File-text">bloody_mcp.ext.skills.File.text</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/ext/skills/skills.blood#L22" target="_blank" rel="noopener" title="bloody_mcp.ext.skills.File.text on GitHub">pkg/bloody_mcp/ext/skills/skills.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ext.skills.File.text(path: str, text: str) -> File
```

A text file at `path`.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-ext-skills-GetResult"><a class="ref-name" href="#bloody_mcp-ext-skills-GetResult">bloody_mcp.ext.skills.GetResult</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/ext/skills/skills_client.blood#L29" target="_blank" rel="noopener" title="bloody_mcp.ext.skills.GetResult on GitHub">pkg/bloody_mcp/ext/skills/skills_client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.skills.GetResult { skill: Entry }
```

The answer to `skills/get`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-skills-ListResult"><a class="ref-name" href="#bloody_mcp-ext-skills-ListResult">bloody_mcp.ext.skills.ListResult</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/ext/skills/skills_client.blood#L21" target="_blank" rel="noopener" title="bloody_mcp.ext.skills.ListResult on GitHub">pkg/bloody_mcp/ext/skills/skills_client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ext.skills.ListResult { skills: std.Vec<Entry>, next_cursor: std.Option<str> }
```

A page of `skills/list`.



<!-- /untrusted -->


## Constants

<div class="ref-item" id="bloody_mcp-ext-skills-EXTENSION"><a class="ref-name" href="#bloody_mcp-ext-skills-EXTENSION">bloody_mcp.ext.skills.EXTENSION</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/ext/skills/skills.blood#L7" target="_blank" rel="noopener" title="bloody_mcp.ext.skills.EXTENSION on GitHub">pkg/bloody_mcp/ext/skills/skills.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.ext.skills.EXTENSION: str
```

The skills extension's identifier.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-skills-MAX_BYTES"><a class="ref-name" href="#bloody_mcp-ext-skills-MAX_BYTES">bloody_mcp.ext.skills.MAX_BYTES</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/ext/skills/skills.blood#L11" target="_blank" rel="noopener" title="bloody_mcp.ext.skills.MAX_BYTES on GitHub">pkg/bloody_mcp/ext/skills/skills.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.ext.skills.MAX_BYTES: u64
```



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ext-skills-MAX_FILES"><a class="ref-name" href="#bloody_mcp-ext-skills-MAX_FILES">bloody_mcp.ext.skills.MAX_FILES</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/ext/skills/skills.blood#L10" target="_blank" rel="noopener" title="bloody_mcp.ext.skills.MAX_FILES on GitHub">pkg/bloody_mcp/ext/skills/skills.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.ext.skills.MAX_FILES: u64
```

The most files one skill may hold, and their total size in bytes.



<!-- /untrusted -->


## Trait implementations

<p class="ref-impls"><code id="bloody_mcp-ext-skills-Eq_for_Entry">Eq for bloody_mcp.ext.skills.Entry</code> <code id="bloody_mcp-ext-skills-Eq_for_Error">Eq for bloody_mcp.ext.skills.Error</code> <code id="bloody_mcp-ext-skills-Eq_for_File">Eq for bloody_mcp.ext.skills.File</code> <code id="bloody_mcp-ext-skills-Eq_for_GetResult">Eq for bloody_mcp.ext.skills.GetResult</code> <code id="bloody_mcp-ext-skills-Eq_for_ListResult">Eq for bloody_mcp.ext.skills.ListResult</code> <code id="bloody_mcp-ext-skills-Json_for_Entry">std.Json for bloody_mcp.ext.skills.Entry</code> <code id="bloody_mcp-ext-skills-Json_for_GetResult">std.Json for bloody_mcp.ext.skills.GetResult</code> <code id="bloody_mcp-ext-skills-Json_for_ListResult">std.Json for bloody_mcp.ext.skills.ListResult</code> <code id="bloody_mcp-ext-skills-Show_for_Entry">Show for bloody_mcp.ext.skills.Entry</code> <code id="bloody_mcp-ext-skills-Show_for_Error">Show for bloody_mcp.ext.skills.Error</code> <code id="bloody_mcp-ext-skills-Show_for_File">Show for bloody_mcp.ext.skills.File</code> <code id="bloody_mcp-ext-skills-Show_for_GetResult">Show for bloody_mcp.ext.skills.GetResult</code> <code id="bloody_mcp-ext-skills-Show_for_ListResult">Show for bloody_mcp.ext.skills.ListResult</code></p>


## Files

| File | Items |
|---|---|
| [pkg/bloody_mcp/ext/skills/skills_client.blood](https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/ext/skills/skills_client.blood) | 5 |
| [pkg/bloody_mcp/ext/skills/skills.blood](https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/ext/skills/skills.blood) | 12 |

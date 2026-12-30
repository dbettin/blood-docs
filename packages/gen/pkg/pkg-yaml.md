---
title: yaml
description: Early. Parses and writes YAML 1.2.2. 87 public items.
---

```sh
blood pkg add yaml
```

This page has the README from [pkg/yaml](https://github.com/anomalyco/blood/tree/v0.0.28/pkg/yaml) at v0.0.28, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Pure-Blood, zero-`unsafe` YAML 1.2.2 parser and emitter (`namespace yaml`, no capabilities required,
no FFI).

## Design
- **Flat 16-byte preorder tape** (`Doc`) with a sparse side table for anchors and tags, so common
  untagged scalars carry no heap allocation or per-node property pointer.
- **Borrowed-source zero-copy parsing** (`Doc.parse_view_into*`, `Doc.parse_bytes_view_into`,
  `Doc.parse_all_view_into*`) reusing caller-owned `ParseScratch` and `Doc` buffers, plus owned
  `parse*` / `Doc.parse*` entry points that retain a copy of the source. View-parsed `Doc` values
  track `has_src` and `src_len`, so owned-source calls (`get`, `as_bytes`, `as_str`, `is_null`,
  `emit`, `emit_with`, `Doc.to_events`, etc.) return `.None`, `false`, or empty when no source is
  retained (non-empty view parses). Callers must pass the same unmodified `src` to borrowed-source
  calls (`*_with` accessors, `Doc.bytes_of`, `emit_with_src`, `Doc.to_events_with`). Bounds checks
  prevent out-of-bounds traps without verifying source identity: per-node accessors check only the
  referenced span (returning `.None`, `false`, or empty for out-of-range spans, and skipping
  out-of-range keys in `get_with`), while `emit_with_src` and `Doc.to_events_with` return `""` when
  `src.len < doc.src_len`. They do not reject a different buffer that passes those length checks
  (such as a same-length replacement), and per-node accessors still read a `src` truncated past the
  accessed node; arena-decoded scalars and tags come from `Doc`'s arena.
- **SIMD-accelerated scanning** (`std.simd.u8x32`) with full RFC 3629 UTF-8 and YAML 1.2.2
  `c-printable` validation on every parse (allowing `nb-json` characters inside quoted scalars).
- **Lazy YAML 1.2.2 Core Schema resolution** (`is_null*`, `as_bool*`, `as_i64*`, `as_u64*`,
  `as_f64*`) and bounded alias resolution (`resolve`, `resolve_with_budget`) backed by a reusable
  per-document open-addressing anchor index.
- **Configurable safety limits** (`Options`: `max_depth`, `max_nodes`, `max_alias_expansions`,
  `max_decoded_bytes`, `max_input_bytes`, `allow_duplicate_keys`, `validate_aliases`, `hash_seed`).
  `max_input_bytes` is hard-capped at `MAX_SAFE_INPUT` (`0x3FFF_FFFF`, 1 GiB - 1), `max_nodes` and
  `max_decoded_bytes` are clamped to `0x7FFF_FFFF` (2 GiB - 1, initial node pre-reservation capped
  at 1,048,576 nodes), and each document allows at most `MAX_TAG_HANDLES` (`256`) `%TAG` directives.

## Conformance & Compatibility
- Targets the official `yaml-test-suite` (`data-2022-01-17`) with exact `test.event` output via
  `Doc.to_events`. The full-suite runner and its case-level results, including how error cases
  are scored, are not checked in, so no pass count is claimed here; `yaml_tests.blood` covers
  `test.event` formatting and error cases.
- Default `Options.default()` enables `allow_duplicate_keys: true` and `validate_aliases: false`
  (matching `yaml-test-suite`, `libyaml`, and `rapidyaml`); set `allow_duplicate_keys: false` or
  `validate_aliases: true` for strict key/alias rejection.
- `allow_duplicate_keys: false` compares keys by resolved tag and canonical value (YAML 1.2.2,
  3.2.1.3): `1` and `0x1`, `~` and `null`, or an alias and its target are the same key, while `1`,
  `1.0` and `"1"` are three. Collection keys compare by content, and mapping entries in any order.
  Floats compare as `f64`. An integer longer than 1024 decimal digits is compared only with other
  decimals. An alias inside the collection it names compares by which collection that is.
- `get` matches the text of a key, following an alias key to its target, so `get(map, "1")` does not
  find `0x1`.

## API
- **Types:** `Doc`, `ParseScratch`, `NodeId`, `NodeKind`, `ScalarStyle`, `Options`, `EmitOptions`,
  `Error`, `ErrorKind`
- **Parse:** `parse`, `parse_bytes`, `parse_with`, `parse_bytes_with`, `parse_all`,
  `parse_all_bytes`, `parse_all_with`, `parse_all_bytes_with`, `Doc.parse*`, `Doc.parse*_into*`,
  `Doc.parse*_view_into*`
- **Inspect:** `root_id`, `doc_root`, `doc_count`, `kind`, `scalar_style`, `is_flow`,
  `child_count`, `pair_count`, `first_child`, `next_sibling`, `next_child`, `subtree_end`, `at`,
  `get`, `get_with`, `as_bytes*`, `as_str*`, `anchor*`, `tag*`, `alias_name*`, `resolve*`,
  `is_null*`, `as_bool*`, `as_i64*`, `as_u64*`, `as_f64*`
- **Emit:** `emit`, `emit_with`, `emit_with_src`, `Doc.to_events`, `Doc.to_events_with`

## API

Generated with `blood map` and `blood show` from blood 0.0.28. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="yaml-Doc"><a class="ref-name" href="#yaml-Doc">yaml.Doc</a><a class="ref-of" href="#of-yaml-Doc">63 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L253" target="_blank" rel="noopener" title="yaml.Doc on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub struct yaml.Doc
```

Parsed YAML 1.2.2 document stream stored as a flat tape of 16-byte nodes.

Use `parse` / `Doc.parse` / `Doc.parse_into` to populate `src` for self-contained
accessors, or `Doc.parse_view_into` / `Doc.parse_bytes_view_into` to leave `src` empty and
read scalars zero-copy via the `*_with` accessors passing the caller's byte slice.

<div class="ref-members" id="of-yaml-Doc">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="yaml-Doc-alias_name" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-alias_name">yaml.Doc.alias_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L794" target="_blank" rel="noopener" title="yaml.Doc.alias_name on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.alias_name(doc: Doc, id: NodeId) -> Option<[u8]> from { doc }
```

Alias name bytes of an `Alias` node (without `*`), or `.None` for other kinds.

<div class="ref-item" id="yaml-Doc-alias_name_with" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-alias_name_with">yaml.Doc.alias_name_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L800" target="_blank" rel="noopener" title="yaml.Doc.alias_name_with on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.alias_name_with(doc: Doc, src: [u8], id: NodeId) -> Option<[u8]> from { doc, src }
```

Zero-copy-source variant of `Doc.alias_name`.

<div class="ref-item" id="yaml-Doc-anchor" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-anchor">yaml.Doc.anchor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L763" target="_blank" rel="noopener" title="yaml.Doc.anchor on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.anchor(doc: Doc, id: NodeId) -> Option<[u8]> from { doc }
```

Anchor name bytes attached to `id` (without `&`), or `.None`.

<div class="ref-item" id="yaml-Doc-anchor_with" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-anchor_with">yaml.Doc.anchor_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L769" target="_blank" rel="noopener" title="yaml.Doc.anchor_with on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.anchor_with(doc: Doc, src: [u8], id: NodeId) -> Option<[u8]> from { doc, src }
```

Zero-copy-source variant of `Doc.anchor`.

<div class="ref-item" id="yaml-Doc-as_bool" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-as_bool">yaml.Doc.as_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc/core_schema.blood#L346" target="_blank" rel="noopener" title="yaml.Doc.as_bool on GitHub">pkg/yaml/doc/core_schema.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.as_bool(doc: Doc, id: NodeId) -> Option<bool>
```

Core Schema boolean (`true`/`True`/`TRUE`/`false`/`False`/`FALSE`).

<div class="ref-item" id="yaml-Doc-as_bool_with" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-as_bool_with">yaml.Doc.as_bool_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc/core_schema.blood#L352" target="_blank" rel="noopener" title="yaml.Doc.as_bool_with on GitHub">pkg/yaml/doc/core_schema.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.as_bool_with(doc: Doc, src: [u8], id: NodeId) -> Option<bool>
```

Zero-copy-source variant of `Doc.as_bool`.

<div class="ref-item" id="yaml-Doc-as_bytes" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-as_bytes">yaml.Doc.as_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L737" target="_blank" rel="noopener" title="yaml.Doc.as_bytes on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.as_bytes(doc: Doc, id: NodeId) -> [u8] from { doc }
```

Decoded UTF-8 bytes of a `Scalar` (or name bytes of an `Alias`), reading `doc`'s owned source.
Returns empty on view-parsed documents without a retained source copy.

<div class="ref-item" id="yaml-Doc-as_bytes_with" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-as_bytes_with">yaml.Doc.as_bytes_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L716" target="_blank" rel="noopener" title="yaml.Doc.as_bytes_with on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.as_bytes_with(doc: Doc, src: [u8], id: NodeId) -> [u8] from { doc, src }
```

Decoded UTF-8 bytes of a `Scalar` (or name bytes of an `Alias`), or empty for containers or
when `src` is shorter than the referenced span.

<div class="ref-item" id="yaml-Doc-as_f64" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-as_f64">yaml.Doc.as_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc/core_schema.blood#L383" target="_blank" rel="noopener" title="yaml.Doc.as_f64 on GitHub">pkg/yaml/doc/core_schema.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.as_f64(doc: Doc, id: NodeId) -> Option<f64>
```

Core Schema IEEE-754 float (decimal, scientific, `.inf`/`.Inf`/`.INF`, `.nan`/`.NaN`/`.NAN`).
Untagged plain integers resolve as `!!int` and return `.None` unless tagged `!!float`.

<div class="ref-item" id="yaml-Doc-as_f64_with" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-as_f64_with">yaml.Doc.as_f64_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc/core_schema.blood#L389" target="_blank" rel="noopener" title="yaml.Doc.as_f64_with on GitHub">pkg/yaml/doc/core_schema.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.as_f64_with(doc: Doc, src: [u8], id: NodeId) -> Option<f64>
```

Zero-copy-source variant of `Doc.as_f64`.

<div class="ref-item" id="yaml-Doc-as_i64" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-as_i64">yaml.Doc.as_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc/core_schema.blood#L358" target="_blank" rel="noopener" title="yaml.Doc.as_i64 on GitHub">pkg/yaml/doc/core_schema.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.as_i64(doc: Doc, id: NodeId) -> Option<i64>
```

Core Schema signed 64-bit integer (`[-+]?[0-9]+`, `0o[0-7]+`, `0x[0-9a-fA-F]+`).

<div class="ref-item" id="yaml-Doc-as_i64_with" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-as_i64_with">yaml.Doc.as_i64_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc/core_schema.blood#L364" target="_blank" rel="noopener" title="yaml.Doc.as_i64_with on GitHub">pkg/yaml/doc/core_schema.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.as_i64_with(doc: Doc, src: [u8], id: NodeId) -> Option<i64>
```

Zero-copy-source variant of `Doc.as_i64`.

<div class="ref-item" id="yaml-Doc-as_str" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-as_str">yaml.Doc.as_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L743" target="_blank" rel="noopener" title="yaml.Doc.as_str on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.as_str(doc: Doc, id: NodeId) -> Option<str>
```

Owned `str` copy of a `Scalar` node, or `.None` for non-scalars or view-parsed documents.

<div class="ref-item" id="yaml-Doc-as_str_with" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-as_str_with">yaml.Doc.as_str_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L749" target="_blank" rel="noopener" title="yaml.Doc.as_str_with on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.as_str_with(doc: Doc, src: [u8], id: NodeId) -> Option<str>
```

Zero-copy-source variant of `Doc.as_str`.

<div class="ref-item" id="yaml-Doc-as_u64" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-as_u64">yaml.Doc.as_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc/core_schema.blood#L370" target="_blank" rel="noopener" title="yaml.Doc.as_u64 on GitHub">pkg/yaml/doc/core_schema.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.as_u64(doc: Doc, id: NodeId) -> Option<u64>
```

Core Schema unsigned 64-bit integer (`[+]?[0-9]+`, `0o[0-7]+`, `0x[0-9a-fA-F]+`).

<div class="ref-item" id="yaml-Doc-as_u64_with" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-as_u64_with">yaml.Doc.as_u64_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc/core_schema.blood#L376" target="_blank" rel="noopener" title="yaml.Doc.as_u64_with on GitHub">pkg/yaml/doc/core_schema.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.as_u64_with(doc: Doc, src: [u8], id: NodeId) -> Option<u64>
```

Zero-copy-source variant of `Doc.as_u64`.

<div class="ref-item" id="yaml-Doc-at" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-at">yaml.Doc.at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L606" target="_blank" rel="noopener" title="yaml.Doc.at on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.at(doc: Doc, id: NodeId, i: u64) -> Option<NodeId>
```

Returns the `i`-th direct child of `id` (`Seq` element, `Doc` root, or alternating `Map`
key/value slot), or `.None` if out of bounds.

<div class="ref-item" id="yaml-Doc-bytes_of" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-bytes_of">yaml.Doc.bytes_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L730" target="_blank" rel="noopener" title="yaml.Doc.bytes_of on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.bytes_of(doc: Doc, src: [u8], id: NodeId) -> [u8] from { doc, src }
```

Alias of `Doc.as_bytes_with`.

<div class="ref-item" id="yaml-Doc-child_count" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-child_count">yaml.Doc.child_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L547" target="_blank" rel="noopener" title="yaml.Doc.child_count on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.child_count(doc: Doc, id: NodeId) -> u64
```

Direct child count (`2 * pairs` for `Map`, alternating key and value; `0` for scalars/aliases).

<div class="ref-item" id="yaml-Doc-doc_count" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-doc_count">yaml.Doc.doc_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L468" target="_blank" rel="noopener" title="yaml.Doc.doc_count on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.doc_count(doc: Doc) -> u64
```

Number of documents in the parsed stream (`0` for an empty or comment-only stream).

<div class="ref-item" id="yaml-Doc-doc_id" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-doc_id">yaml.Doc.doc_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L474" target="_blank" rel="noopener" title="yaml.Doc.doc_id on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.doc_id(doc: Doc, i: u64) -> Option<NodeId>
```

The `Doc` wrapper node for document `i`, or `.None` if out of range.

<div class="ref-item" id="yaml-Doc-doc_root" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-doc_root">yaml.Doc.doc_root</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L480" target="_blank" rel="noopener" title="yaml.Doc.doc_root on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.doc_root(doc: Doc, i: u64) -> Option<NodeId>
```

The root content node of document `i`, or `.None` if out of range or empty.

<div class="ref-item" id="yaml-Doc-first_child" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-first_child">yaml.Doc.first_child</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L565" target="_blank" rel="noopener" title="yaml.Doc.first_child on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.first_child(doc: Doc, id: NodeId) -> Option<NodeId>
```

First direct child of a container (`Doc`, `Map`, `Seq`), or `.None` if empty or a leaf.

<div class="ref-item" id="yaml-Doc-get" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-get">yaml.Doc.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L624" target="_blank" rel="noopener" title="yaml.Doc.get on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.get(doc: Doc, id: NodeId, key: str) -> Option<NodeId>
```

Looks up the value for scalar key `key` in a `Map` node (last matching key wins). Matches the
decoded text of a key, following a key written as an alias to its target.

<div class="ref-item" id="yaml-Doc-get_with" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-get_with">yaml.Doc.get_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L630" target="_blank" rel="noopener" title="yaml.Doc.get_with on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.get_with(doc: Doc, src: [u8], id: NodeId, key: str) -> Option<NodeId>
```

Zero-copy-source variant of `Doc.get` for documents parsed with `Doc.parse_view_into`.

<div class="ref-item" id="yaml-Doc-is_flow" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-is_flow">yaml.Doc.is_flow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L540" target="_blank" rel="noopener" title="yaml.Doc.is_flow on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.is_flow(doc: Doc, id: NodeId) -> bool
```

`true` when `id` is a flow-style mapping (`{...}`) or sequence (`[...]`).

<div class="ref-item" id="yaml-Doc-is_null" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-is_null">yaml.Doc.is_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc/core_schema.blood#L334" target="_blank" rel="noopener" title="yaml.Doc.is_null on GitHub">pkg/yaml/doc/core_schema.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.is_null(doc: Doc, id: NodeId) -> bool
```

`true` when `id` resolves to Core Schema `null` (`""`, `~`, `null`, `Null`, `NULL`).

<div class="ref-item" id="yaml-Doc-is_null_with" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-is_null_with">yaml.Doc.is_null_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc/core_schema.blood#L340" target="_blank" rel="noopener" title="yaml.Doc.is_null_with on GitHub">pkg/yaml/doc/core_schema.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.is_null_with(doc: Doc, src: [u8], id: NodeId) -> bool
```

Zero-copy-source variant of `Doc.is_null`.

<div class="ref-item" id="yaml-Doc-kind" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-kind">yaml.Doc.kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L512" target="_blank" rel="noopener" title="yaml.Doc.kind on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.kind(doc: Doc, id: NodeId) -> NodeKind
```

Kind of node `id` (defaults to `.Scalar` if `id` is out of range).

<div class="ref-item" id="yaml-Doc-new" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-new">yaml.Doc.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L266" target="_blank" rel="noopener" title="yaml.Doc.new on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.new() -> Doc
```

Creates an empty `Doc` with no initial heap allocation.

<div class="ref-item" id="yaml-Doc-next_child" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-next_child">yaml.Doc.next_child</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L597" target="_blank" rel="noopener" title="yaml.Doc.next_child on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.next_child(doc: Doc, parent: NodeId, cur: NodeId) -> Option<NodeId>
```

Next direct child of `parent` after `cur`, or `.None` when `cur` is the last child
(or `parent` is out of range / `cur` is not strictly after `parent`).

<div class="ref-item" id="yaml-Doc-next_sibling" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-next_sibling">yaml.Doc.next_sibling</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L589" target="_blank" rel="noopener" title="yaml.Doc.next_sibling on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.next_sibling(doc: Doc, id: NodeId) -> Option<NodeId>
```

Node immediately following `id`'s subtree in the flat tape, or `.None` at tape end.
Pair with `Doc.child_count` or `Doc.next_child` when iterating inside a specific parent.

<div class="ref-item" id="yaml-Doc-node_count" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-node_count">yaml.Doc.node_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L494" target="_blank" rel="noopener" title="yaml.Doc.node_count on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.node_count(doc: Doc) -> u64
```

Total number of raw nodes stored in the flat tape (including `Doc` wrapper nodes).

<div class="ref-item" id="yaml-Doc-pair_count" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-pair_count">yaml.Doc.pair_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L556" target="_blank" rel="noopener" title="yaml.Doc.pair_count on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.pair_count(doc: Doc, id: NodeId) -> u64
```

Number of key/value pairs in a `Map` node (`0` for non-maps).

<div class="ref-item" id="yaml-Doc-parse" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-parse">yaml.Doc.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L358" target="_blank" rel="noopener" title="yaml.Doc.parse on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.parse(input: str) -> Doc fails { Error }
```

Parses a single YAML 1.2.2 document from `input` using default `Options`.

<div class="ref-item" id="yaml-Doc-parse_all" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-parse_all">yaml.Doc.parse_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L381" target="_blank" rel="noopener" title="yaml.Doc.parse_all on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.parse_all(input: str) -> Doc fails { Error }
```

Parses a YAML 1.2.2 stream from `input` using default `Options`.

<div class="ref-item" id="yaml-Doc-parse_all_bytes" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-parse_all_bytes">yaml.Doc.parse_all_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L386" target="_blank" rel="noopener" title="yaml.Doc.parse_all_bytes on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.parse_all_bytes(input: [u8]) -> Doc fails { Error }
```

Parses a YAML 1.2.2 stream from `input` bytes using default `Options`.

<div class="ref-item" id="yaml-Doc-parse_all_bytes_into" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-parse_all_bytes_into">yaml.Doc.parse_all_bytes_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L432" target="_blank" rel="noopener" title="yaml.Doc.parse_all_bytes_into on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.parse_all_bytes_into(input: [u8], mut scratch: ParseScratch, mut doc: Doc) fails { Error }
```

Parses a multi-document stream into `doc`, copying `input` bytes into `doc`.

<div class="ref-item" id="yaml-Doc-parse_all_bytes_with" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-parse_all_bytes_with">yaml.Doc.parse_all_bytes_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L396" target="_blank" rel="noopener" title="yaml.Doc.parse_all_bytes_with on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.parse_all_bytes_with(input: [u8], options: Options) -> Doc fails { Error }
```

Parses a YAML 1.2.2 stream from `input` bytes with `options`.

<div class="ref-item" id="yaml-Doc-parse_all_into" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-parse_all_into">yaml.Doc.parse_all_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L426" target="_blank" rel="noopener" title="yaml.Doc.parse_all_into on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.parse_all_into(input: str, mut scratch: ParseScratch, mut doc: Doc) fails { Error }
```

Parses a multi-document stream into `doc`, copying `input` into `doc`.

<div class="ref-item" id="yaml-Doc-parse_all_view_into" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-parse_all_view_into">yaml.Doc.parse_all_view_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L453" target="_blank" rel="noopener" title="yaml.Doc.parse_all_view_into on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.parse_all_view_into(src: [u8], mut scratch: ParseScratch, mut doc: Doc) fails { Error }
```

Zero-copy parse of a multi-document YAML stream into `doc` without copying `src`.

<div class="ref-item" id="yaml-Doc-parse_all_view_into_with" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-parse_all_view_into_with">yaml.Doc.parse_all_view_into_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L458" target="_blank" rel="noopener" title="yaml.Doc.parse_all_view_into_with on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.parse_all_view_into_with(src: [u8], options: Options, mut scratch: ParseScratch, mut doc: Doc) fails { Error }
```

Zero-copy parse of a multi-document YAML stream into `doc` with `options`.

<div class="ref-item" id="yaml-Doc-parse_all_with" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-parse_all_with">yaml.Doc.parse_all_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L391" target="_blank" rel="noopener" title="yaml.Doc.parse_all_with on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.parse_all_with(input: str, options: Options) -> Doc fails { Error }
```

Parses a YAML 1.2.2 stream from `input` with `options`.

<div class="ref-item" id="yaml-Doc-parse_bytes" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-parse_bytes">yaml.Doc.parse_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L363" target="_blank" rel="noopener" title="yaml.Doc.parse_bytes on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.parse_bytes(input: [u8]) -> Doc fails { Error }
```

Parses a single YAML 1.2.2 document from `input` bytes using default `Options`.

<div class="ref-item" id="yaml-Doc-parse_bytes_into" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-parse_bytes_into">yaml.Doc.parse_bytes_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L410" target="_blank" rel="noopener" title="yaml.Doc.parse_bytes_into on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.parse_bytes_into(input: [u8], mut scratch: ParseScratch, mut doc: Doc) fails { Error }
```

Parses a single YAML document into `doc`, copying `input` into `doc`'s retained source buffer.

<div class="ref-item" id="yaml-Doc-parse_bytes_into_with" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-parse_bytes_into_with">yaml.Doc.parse_bytes_into_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L421" target="_blank" rel="noopener" title="yaml.Doc.parse_bytes_into_with on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.parse_bytes_into_with(input: [u8], options: Options, mut scratch: ParseScratch, mut doc: Doc) fails { Error }
```

Parses a single YAML document into `doc` with `options`, copying `input` bytes into `doc`.

<div class="ref-item" id="yaml-Doc-parse_bytes_view_into" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-parse_bytes_view_into">yaml.Doc.parse_bytes_view_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L443" target="_blank" rel="noopener" title="yaml.Doc.parse_bytes_view_into on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.parse_bytes_view_into(src: [u8], mut scratch: ParseScratch, mut doc: Doc) fails { Error }
```

Alias of `Doc.parse_view_into` for zero-copy byte-slice parsing.

<div class="ref-item" id="yaml-Doc-parse_bytes_with" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-parse_bytes_with">yaml.Doc.parse_bytes_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L373" target="_blank" rel="noopener" title="yaml.Doc.parse_bytes_with on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.parse_bytes_with(input: [u8], options: Options) -> Doc fails { Error }
```

Parses a single YAML 1.2.2 document from `input` bytes with `options`.

<div class="ref-item" id="yaml-Doc-parse_into" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-parse_into">yaml.Doc.parse_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L404" target="_blank" rel="noopener" title="yaml.Doc.parse_into on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.parse_into(input: str, mut scratch: ParseScratch, mut doc: Doc) fails { Error }
```

Parses a single YAML document into `doc`, copying `input` into `doc`'s retained source buffer.

<div class="ref-item" id="yaml-Doc-parse_into_with" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-parse_into_with">yaml.Doc.parse_into_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L415" target="_blank" rel="noopener" title="yaml.Doc.parse_into_with on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.parse_into_with(input: str, options: Options, mut scratch: ParseScratch, mut doc: Doc) fails { Error }
```

Parses a single YAML document into `doc` with `options`, copying `input` into `doc`.

<div class="ref-item" id="yaml-Doc-parse_view_into" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-parse_view_into">yaml.Doc.parse_view_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L438" target="_blank" rel="noopener" title="yaml.Doc.parse_view_into on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.parse_view_into(src: [u8], mut scratch: ParseScratch, mut doc: Doc) fails { Error }
```

Zero-copy parse of a single YAML document into `doc` without copying `src` into `doc`.
Pass the same `src` slice to `*_with` accessors such as `Doc.as_bytes_with`.

<div class="ref-item" id="yaml-Doc-parse_view_into_with" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-parse_view_into_with">yaml.Doc.parse_view_into_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L448" target="_blank" rel="noopener" title="yaml.Doc.parse_view_into_with on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.parse_view_into_with(src: [u8], options: Options, mut scratch: ParseScratch, mut doc: Doc) fails { Error }
```

Zero-copy parse of a single YAML document into `doc` with `options`.

<div class="ref-item" id="yaml-Doc-parse_with" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-parse_with">yaml.Doc.parse_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L368" target="_blank" rel="noopener" title="yaml.Doc.parse_with on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.parse_with(input: str, options: Options) -> Doc fails { Error }
```

Parses a single YAML 1.2.2 document from `input` with `options`.

<div class="ref-item" id="yaml-Doc-reset" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-reset">yaml.Doc.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L281" target="_blank" rel="noopener" title="yaml.Doc.reset on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.reset(mut doc: Doc)
```

Clears all parsed nodes and retained buffers while keeping their backing capacity.

<div class="ref-item" id="yaml-Doc-resolve" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-resolve">yaml.Doc.resolve</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L810" target="_blank" rel="noopener" title="yaml.Doc.resolve on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.resolve(doc: Doc, id: NodeId) -> Option<NodeId>
```

Resolves an `Alias` node to its target node, respecting `Options.max_alias_expansions`.
Returns `.Some(id)` unchanged for non-alias nodes, and `.None` if unresolved or over budget.

<div class="ref-item" id="yaml-Doc-resolve_with_budget" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-resolve_with_budget">yaml.Doc.resolve_with_budget</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L816" target="_blank" rel="noopener" title="yaml.Doc.resolve_with_budget on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.resolve_with_budget(doc: Doc, id: NodeId, mut budget: u64) -> Option<NodeId>
```

Resolves an `Alias` node while decrementing a caller-owned expansion `budget`.

<div class="ref-item" id="yaml-Doc-root_id" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-root_id">yaml.Doc.root_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L488" target="_blank" rel="noopener" title="yaml.Doc.root_id on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.root_id(doc: Doc) -> Option<NodeId>
```

The root content node of the first document, or `.None` for an empty stream.

<div class="ref-item" id="yaml-Doc-scalar_style" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-scalar_style">yaml.Doc.scalar_style</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L525" target="_blank" rel="noopener" title="yaml.Doc.scalar_style on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.scalar_style(doc: Doc, id: NodeId) -> ScalarStyle
```

Syntactic style of a `Scalar` node (defaults to `.Plain` for non-scalars).

<div class="ref-item" id="yaml-Doc-subtree_end" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-subtree_end">yaml.Doc.subtree_end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L580" target="_blank" rel="noopener" title="yaml.Doc.subtree_end on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.subtree_end(doc: Doc, id: NodeId) -> u32
```

Exclusive end tape index of `id`'s subtree (`id.idx + 1` for leaves).

<div class="ref-item" id="yaml-Doc-tag" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-tag">yaml.Doc.tag</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L779" target="_blank" rel="noopener" title="yaml.Doc.tag on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.tag(doc: Doc, id: NodeId) -> Option<[u8]> from { doc }
```

Resolved tag bytes attached to `id` (without `<` / `>`), or `.None`.

<div class="ref-item" id="yaml-Doc-tag_with" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-tag_with">yaml.Doc.tag_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L785" target="_blank" rel="noopener" title="yaml.Doc.tag_with on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.tag_with(doc: Doc, src: [u8], id: NodeId) -> Option<[u8]> from { doc, src }
```

Zero-copy-source variant of `Doc.tag`.

<div class="ref-item" id="yaml-Doc-to_events" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-to_events">yaml.Doc.to_events</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/emit.blood#L57" target="_blank" rel="noopener" title="yaml.Doc.to_events on GitHub">pkg/yaml/emit.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.to_events(doc: Doc) -> str
```

Serializes `doc` into `yaml-test-suite` `test.event` format using `doc`'s owned source buffer.
Returns `""` on view-parsed documents without a retained source copy.

<div class="ref-item" id="yaml-Doc-to_events_with" data-of="yaml.Doc"><a class="ref-name" href="#yaml-Doc-to_events_with">yaml.Doc.to_events_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/emit.blood#L64" target="_blank" rel="noopener" title="yaml.Doc.to_events_with on GitHub">pkg/yaml/emit.blood ↗</a></div>

```blood sig
pub fn yaml.Doc.to_events_with(doc: Doc, src: [u8]) -> str
```

Zero-copy-source variant of `Doc.to_events` for documents parsed with `Doc.parse_view_into`.
Returns `""` if `src` is shorter than the source parsed into `doc`.

</div>

<div class="ref-item" id="yaml-EmitOptions"><a class="ref-name" href="#yaml-EmitOptions">yaml.EmitOptions</a><a class="ref-of" href="#of-yaml-EmitOptions">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L57" target="_blank" rel="noopener" title="yaml.EmitOptions on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub struct yaml.EmitOptions { indent: u8, explicit_start: bool, canonical: bool }
```

Formatting options for `emit_with` and `emit_with_src`.

<div class="ref-members" id="of-yaml-EmitOptions">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="yaml-EmitOptions-default" data-of="yaml.EmitOptions"><a class="ref-name" href="#yaml-EmitOptions-default">yaml.EmitOptions.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L64" target="_blank" rel="noopener" title="yaml.EmitOptions.default on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.EmitOptions.default() -> EmitOptions
```

Returns the default YAML emission `EmitOptions`.

</div>

<div class="ref-item" id="yaml-Error"><a class="ref-name" href="#yaml-Error">yaml.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L29" target="_blank" rel="noopener" title="yaml.Error on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub struct yaml.Error { kind: ErrorKind, line: u64, col: u64, offset: u64, msg: str }
```

Diagnostic returned when YAML parsing fails, with 1-based line and Unicode scalar column plus
a 0-based byte offset into the input.

<div class="ref-item" id="yaml-NodeId"><a class="ref-name" href="#yaml-NodeId">yaml.NodeId</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L90" target="_blank" rel="noopener" title="yaml.NodeId on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub struct yaml.NodeId { idx: u32 }
```

Compact 4-byte handle identifying one node inside its owning `Doc`.

<div class="ref-item" id="yaml-Options"><a class="ref-name" href="#yaml-Options">yaml.Options</a><a class="ref-of" href="#of-yaml-Options">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L39" target="_blank" rel="noopener" title="yaml.Options on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub struct yaml.Options { max_depth: u64, max_nodes: u64, max_alias_expansions: u64, max_decoded_bytes: u64, max_input_bytes: u64, allow_duplicate_keys: bool, validate_aliases: bool, hash_seed: u64 }
```

Limits and behavioral flags controlling `Doc` parsing and alias resolution.

<div class="ref-members" id="of-yaml-Options">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="yaml-Options-default" data-of="yaml.Options"><a class="ref-name" href="#yaml-Options-default">yaml.Options.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L51" target="_blank" rel="noopener" title="yaml.Options.default on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.Options.default() -> Options
```

Returns the default YAML 1.2.2 parsing `Options`.

</div>

<div class="ref-item" id="yaml-ParseScratch"><a class="ref-name" href="#yaml-ParseScratch">yaml.ParseScratch</a><a class="ref-of" href="#of-yaml-ParseScratch">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L217" target="_blank" rel="noopener" title="yaml.ParseScratch on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub struct yaml.ParseScratch
```

Reusable scratch buffers retained across repeated parses (`frames`, `tag_handles`, outer
property stack, duplicate-key classes, and per-document anchor lookup index).

<div class="ref-members" id="of-yaml-ParseScratch">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="yaml-ParseScratch-clear" data-of="yaml.ParseScratch"><a class="ref-name" href="#yaml-ParseScratch-clear">yaml.ParseScratch.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L239" target="_blank" rel="noopener" title="yaml.ParseScratch.clear on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.ParseScratch.clear(mut scratch: ParseScratch)
```

Clears all entries in `scratch` while keeping allocated capacity for reuse.

<div class="ref-item" id="yaml-ParseScratch-new" data-of="yaml.ParseScratch"><a class="ref-name" href="#yaml-ParseScratch-new">yaml.ParseScratch.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L227" target="_blank" rel="noopener" title="yaml.ParseScratch.new on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.ParseScratch.new() -> ParseScratch
```

Creates an empty `ParseScratch` with no initial heap allocation.

</div>


## Enums

<div class="ref-item" id="yaml-ErrorKind"><a class="ref-name" href="#yaml-ErrorKind">yaml.ErrorKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L7" target="_blank" rel="noopener" title="yaml.ErrorKind on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub enum yaml.ErrorKind { Syntax, UnexpectedEof, InvalidUtf8, InvalidEscape, InvalidIndent, InvalidTab, InvalidDirective, DuplicateKey, UndefinedAlias, MultipleDocuments, ImplicitKeyTooLong, DepthLimit, NodeLimit, AliasLimit, DecodedLimit, InputTooLarge }
```

Specific failure category reported in `Error`.

<div class="ref-item" id="yaml-NodeKind"><a class="ref-name" href="#yaml-NodeKind">yaml.NodeKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L70" target="_blank" rel="noopener" title="yaml.NodeKind on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub enum yaml.NodeKind { Doc, Map, Seq, Scalar, Alias }
```

Discriminant of a node inside a parsed `Doc`.

<div class="ref-item" id="yaml-ScalarStyle"><a class="ref-name" href="#yaml-ScalarStyle">yaml.ScalarStyle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L80" target="_blank" rel="noopener" title="yaml.ScalarStyle on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub enum yaml.ScalarStyle { Plain, Single, Double, Literal, Folded }
```

Original syntactic style of a `Scalar` node.


## Functions

<div class="ref-item" id="yaml-emit"><a class="ref-name" href="#yaml-emit">yaml.emit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/emit.blood#L566" target="_blank" rel="noopener" title="yaml.emit on GitHub">pkg/yaml/emit.blood ↗</a></div>

```blood sig
pub fn yaml.emit(doc: Doc) -> str
```

Emits `doc` as YAML 1.2.2 using default `EmitOptions`.

<div class="ref-item" id="yaml-emit_with"><a class="ref-name" href="#yaml-emit_with">yaml.emit_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/emit.blood#L572" target="_blank" rel="noopener" title="yaml.emit_with on GitHub">pkg/yaml/emit.blood ↗</a></div>

```blood sig
pub fn yaml.emit_with(doc: Doc, options: EmitOptions) -> str
```

Emits `doc` as YAML 1.2.2 using `options` and `doc`'s owned source buffer.
Returns `""` on view-parsed documents without a retained source copy.

<div class="ref-item" id="yaml-emit_with_src"><a class="ref-name" href="#yaml-emit_with_src">yaml.emit_with_src</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/emit.blood#L579" target="_blank" rel="noopener" title="yaml.emit_with_src on GitHub">pkg/yaml/emit.blood ↗</a></div>

```blood sig
pub fn yaml.emit_with_src(doc: Doc, src: [u8], options: EmitOptions) -> str
```

Zero-copy-source variant of `emit_with` for documents parsed with `Doc.parse_view_into`.
Returns `""` if `src` is shorter than the source parsed into `doc`.

<div class="ref-item" id="yaml-parse"><a class="ref-name" href="#yaml-parse">yaml.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L318" target="_blank" rel="noopener" title="yaml.parse on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.parse(input: str) -> Doc fails { Error }
```

Parses a single YAML 1.2.2 document from `input` using default `Options`.

<div class="ref-item" id="yaml-parse_all"><a class="ref-name" href="#yaml-parse_all">yaml.parse_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L338" target="_blank" rel="noopener" title="yaml.parse_all on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.parse_all(input: str) -> Doc fails { Error }
```

Parses a YAML 1.2.2 stream (zero or more documents) from `input` using default `Options`.

<div class="ref-item" id="yaml-parse_all_bytes"><a class="ref-name" href="#yaml-parse_all_bytes">yaml.parse_all_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L343" target="_blank" rel="noopener" title="yaml.parse_all_bytes on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.parse_all_bytes(input: [u8]) -> Doc fails { Error }
```

Parses a YAML 1.2.2 stream from UTF-8 `input` bytes using default `Options`.

<div class="ref-item" id="yaml-parse_all_bytes_with"><a class="ref-name" href="#yaml-parse_all_bytes_with">yaml.parse_all_bytes_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L353" target="_blank" rel="noopener" title="yaml.parse_all_bytes_with on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.parse_all_bytes_with(input: [u8], options: Options) -> Doc fails { Error }
```

Parses a YAML 1.2.2 stream from UTF-8 `input` bytes using `options`.

<div class="ref-item" id="yaml-parse_all_with"><a class="ref-name" href="#yaml-parse_all_with">yaml.parse_all_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L348" target="_blank" rel="noopener" title="yaml.parse_all_with on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.parse_all_with(input: str, options: Options) -> Doc fails { Error }
```

Parses a YAML 1.2.2 stream from `input` using `options`.

<div class="ref-item" id="yaml-parse_bytes"><a class="ref-name" href="#yaml-parse_bytes">yaml.parse_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L323" target="_blank" rel="noopener" title="yaml.parse_bytes on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.parse_bytes(input: [u8]) -> Doc fails { Error }
```

Parses a single YAML 1.2.2 document from UTF-8 `input` bytes using default `Options`.

<div class="ref-item" id="yaml-parse_bytes_with"><a class="ref-name" href="#yaml-parse_bytes_with">yaml.parse_bytes_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L333" target="_blank" rel="noopener" title="yaml.parse_bytes_with on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.parse_bytes_with(input: [u8], options: Options) -> Doc fails { Error }
```

Parses a single YAML 1.2.2 document from UTF-8 `input` bytes using `options`.

<div class="ref-item" id="yaml-parse_with"><a class="ref-name" href="#yaml-parse_with">yaml.parse_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood#L328" target="_blank" rel="noopener" title="yaml.parse_with on GitHub">pkg/yaml/doc.blood ↗</a></div>

```blood sig
pub fn yaml.parse_with(input: str, options: Options) -> Doc fails { Error }
```

Parses a single YAML 1.2.2 document from `input` using `options`.


## Trait implementations

<p class="ref-impls"><code id="yaml-Eq_for_EmitOptions">Eq for yaml.EmitOptions</code> <code id="yaml-Eq_for_Error">Eq for yaml.Error</code> <code id="yaml-Eq_for_ErrorKind">Eq for yaml.ErrorKind</code> <code id="yaml-Eq_for_NodeId">Eq for yaml.NodeId</code> <code id="yaml-Eq_for_NodeKind">Eq for yaml.NodeKind</code> <code id="yaml-Eq_for_Options">Eq for yaml.Options</code> <code id="yaml-Eq_for_PreOpenMap">Eq for yaml.PreOpenMap</code> <code id="yaml-Eq_for_ScalarStyle">Eq for yaml.ScalarStyle</code> <code id="yaml-Show_for_Error">Show for yaml.Error</code> <code id="yaml-Show_for_ErrorKind">Show for yaml.ErrorKind</code> <code id="yaml-Show_for_NodeId">Show for yaml.NodeId</code> <code id="yaml-Show_for_NodeKind">Show for yaml.NodeKind</code> <code id="yaml-Show_for_ScalarStyle">Show for yaml.ScalarStyle</code></p>


## Files

| File | Items |
|---|---|
| [pkg/yaml/doc.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc.blood) | 72 |
| [pkg/yaml/doc/core_schema.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/doc/core_schema.blood) | 10 |
| [pkg/yaml/emit.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/emit.blood) | 5 |
| [pkg/yaml/parse.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/yaml/parse.blood) | 0 |

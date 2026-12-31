---
title: blood_core
description: Shared types for assets, snapshots and caches. 98 public items.
---

```sh
blood pkg add blood_core
```

This page has the README from [pkg/core](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/core) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Relocatable workspace member (`namespace blood_core`) providing shared value types and content-addressed helpers for assets, snapshots, caching, identity, and queries. Consumers can mount this directory under any name.

## Files

- `assets.blood` — relative UTF-8 asset paths and namespace path mapping
- `cache.blood`, `store.blood` — content-addressed digests and storage helpers
- `identity.blood`, `query.blood`, `snapshot.blood` — identifiers, queries, and snapshot records

## Tests

```sh
blood check pkg/core/
blood test pkg/core/
```

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Traits

<div class="ref-item" id="blood_core-BloodStore"><a class="ref-name" href="#blood_core-BloodStore">blood_core.BloodStore</a><a class="ref-of" href="#of-blood_core-BloodStore">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/store.blood#L94" target="_blank" rel="noopener" title="blood_core.BloodStore on GitHub">pkg/core/store.blood ↗</a></div>

```blood sig
pub trait blood_core.BloodStore
```

The sole writer, bound to one target branch. Failure leaves the root untouched.
A batch describes one proposed state relative to its base. Validate final claims,
never intermediate spellings. Conflicting writes to one cell are invalid.
Ok describes the next logical state; the host must durably install it before acknowledging.

<div class="ref-members" id="of-blood_core-BloodStore">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="blood_core-BloodStore-commit_batch" data-of="blood_core.BloodStore"><a class="ref-name" href="#blood_core-BloodStore-commit_batch">blood_core.BloodStore.commit_batch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/store.blood#L95" target="_blank" rel="noopener" title="blood_core.BloodStore.commit_batch on GitHub">pkg/core/store.blood ↗</a></div>

```blood sig
fn blood_core.BloodStore.commit_batch(mut store: Self, base_snapshot: Snapshot, move edits: std.Vec<EditOp>) -> std.Result<Snapshot, Conflict> from {}
```

</div>

<div class="ref-item" id="blood_core-Catalog"><a class="ref-name" href="#blood_core-Catalog">blood_core.Catalog</a><a class="ref-of" href="#of-blood_core-Catalog">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/store.blood#L99" target="_blank" rel="noopener" title="blood_core.Catalog on GitHub">pkg/core/store.blood ↗</a></div>

```blood sig
pub trait blood_core.Catalog
```

Cold traversal for projection and inspection. Hot queries use only SnapshotSource.

<div class="ref-members" id="of-blood_core-Catalog">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="blood_core-Catalog-assets" data-of="blood_core.Catalog"><a class="ref-name" href="#blood_core-Catalog-assets">blood_core.Catalog.assets</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/store.blood#L101" target="_blank" rel="noopener" title="blood_core.Catalog.assets on GitHub">pkg/core/store.blood ↗</a></div>

```blood sig
fn blood_core.Catalog.assets(store: Self, at: Snapshot) -> std.Vec<AssetEntry> from {} fails { SourceFault }
```

<div class="ref-item" id="blood_core-Catalog-blob" data-of="blood_core.Catalog"><a class="ref-name" href="#blood_core-Catalog-blob">blood_core.Catalog.blob</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/store.blood#L102" target="_blank" rel="noopener" title="blood_core.Catalog.blob on GitHub">pkg/core/store.blood ↗</a></div>

```blood sig
fn blood_core.Catalog.blob(store: Self, id: ContentDigest) -> [u8] from store fails { SourceFault }
```

<div class="ref-item" id="blood_core-Catalog-definitions" data-of="blood_core.Catalog"><a class="ref-name" href="#blood_core-Catalog-definitions">blood_core.Catalog.definitions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/store.blood#L100" target="_blank" rel="noopener" title="blood_core.Catalog.definitions on GitHub">pkg/core/store.blood ↗</a></div>

```blood sig
fn blood_core.Catalog.definitions(store: Self, at: Snapshot) -> std.Vec<DefEntry> from {} fails { SourceFault }
```

</div>

<div class="ref-item" id="blood_core-Query"><a class="ref-name" href="#blood_core-Query">blood_core.Query</a><a class="ref-of" href="#of-blood_core-Query">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/query.blood#L90" target="_blank" rel="noopener" title="blood_core.Query on GitHub">pkg/core/query.blood ↗</a></div>

```blood sig
pub trait blood_core.Query<S, T>
```

Pin via S inside the engine. A caller cannot substitute its own change list.
Only the host holding both fences may publish a root's proposal.

<div class="ref-members" id="of-blood_core-Query">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="blood_core-Query-evaluate" data-of="blood_core.Query"><a class="ref-name" href="#blood_core-Query-evaluate">blood_core.Query.evaluate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/query.blood#L91" target="_blank" rel="noopener" title="blood_core.Query.evaluate on GitHub">pkg/core/query.blood ↗</a></div>

```blood sig
fn blood_core.Query.evaluate(mut engine: Self, source: S, stage: T, probe: Probe) -> Proposal from {} fails { ReadFault, SourceFault }
```

</div>

<div class="ref-item" id="blood_core-Reads"><a class="ref-name" href="#blood_core-Reads">blood_core.Reads</a><a class="ref-of" href="#of-blood_core-Reads">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/query.blood#L42" target="_blank" rel="noopener" title="blood_core.Reads on GitHub">pkg/core/query.blood ↗</a></div>

```blood sig
pub trait blood_core.Reads
```

The producer sees this capability alone. A peer records an ordered call site,
not an observation of a prior peer value. Gaps are sticky across the wave.

<div class="ref-members" id="of-blood_core-Reads">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="blood_core-Reads-observe" data-of="blood_core.Reads"><a class="ref-name" href="#blood_core-Reads-observe">blood_core.Reads.observe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/query.blood#L43" target="_blank" rel="noopener" title="blood_core.Reads.observe on GitHub">pkg/core/query.blood ↗</a></div>

```blood sig
fn blood_core.Reads.observe(mut ctx: Self, selector: Selector) -> std.Option<Answer> from {} fails { ReadFault }
```

<div class="ref-item" id="blood_core-Reads-peer" data-of="blood_core.Reads"><a class="ref-name" href="#blood_core-Reads-peer">blood_core.Reads.peer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/query.blood#L44" target="_blank" rel="noopener" title="blood_core.Reads.peer on GitHub">pkg/core/query.blood ↗</a></div>

```blood sig
fn blood_core.Reads.peer(mut ctx: Self, target: OutputKey)
```

<div class="ref-item" id="blood_core-Reads-untracked" data-of="blood_core.Reads"><a class="ref-name" href="#blood_core-Reads-untracked">blood_core.Reads.untracked</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/query.blood#L45" target="_blank" rel="noopener" title="blood_core.Reads.untracked on GitHub">pkg/core/query.blood ↗</a></div>

```blood sig
fn blood_core.Reads.untracked(mut ctx: Self, reason: Gap)
```

</div>

<div class="ref-item" id="blood_core-SnapshotSource"><a class="ref-name" href="#blood_core-SnapshotSource">blood_core.SnapshotSource</a><a class="ref-of" href="#of-blood_core-SnapshotSource">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/snapshot.blood#L43" target="_blank" rel="noopener" title="blood_core.SnapshotSource on GitHub">pkg/core/snapshot.blood ↗</a></div>

```blood sig
pub trait blood_core.SnapshotSource
```

Pure reads on an admitted, pinned image. Enumerate only for cold/recovery paths.
Only a settled miss has no bytes. A stale pin or an unreadable fact fails.

<div class="ref-members" id="of-blood_core-SnapshotSource">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="blood_core-SnapshotSource-fetch" data-of="blood_core.SnapshotSource"><a class="ref-name" href="#blood_core-SnapshotSource-fetch">blood_core.SnapshotSource.fetch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/snapshot.blood#L46" target="_blank" rel="noopener" title="blood_core.SnapshotSource.fetch on GitHub">pkg/core/snapshot.blood ↗</a></div>

```blood sig
fn blood_core.SnapshotSource.fetch(source: Self, at: SnapshotId, key: InputKey) -> Input from source fails { SourceFault }
```

<div class="ref-item" id="blood_core-SnapshotSource-keys" data-of="blood_core.SnapshotSource"><a class="ref-name" href="#blood_core-SnapshotSource-keys">blood_core.SnapshotSource.keys</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/snapshot.blood#L45" target="_blank" rel="noopener" title="blood_core.SnapshotSource.keys on GitHub">pkg/core/snapshot.blood ↗</a></div>

```blood sig
fn blood_core.SnapshotSource.keys(source: Self, at: SnapshotId) -> std.Vec<InputKey> from {} fails { SourceFault }
```

<div class="ref-item" id="blood_core-SnapshotSource-pin" data-of="blood_core.SnapshotSource"><a class="ref-name" href="#blood_core-SnapshotSource-pin">blood_core.SnapshotSource.pin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/snapshot.blood#L44" target="_blank" rel="noopener" title="blood_core.SnapshotSource.pin on GitHub">pkg/core/snapshot.blood ↗</a></div>

```blood sig
fn blood_core.SnapshotSource.pin(source: Self, base: std.Option<SnapshotId>) -> SnapshotView from {} fails { SourceFault }
```

</div>

<div class="ref-item" id="blood_core-Stage"><a class="ref-name" href="#blood_core-Stage">blood_core.Stage</a><a class="ref-of" href="#of-blood_core-Stage">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/query.blood#L49" target="_blank" rel="noopener" title="blood_core.Stage on GitHub">pkg/core/query.blood ↗</a></div>

```blood sig
pub trait blood_core.Stage<R>
```

Implement generically for R: Reads. No source, cache or filesystem in scope.

<div class="ref-members" id="of-blood_core-Stage">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="blood_core-Stage-produce" data-of="blood_core.Stage"><a class="ref-name" href="#blood_core-Stage-produce">blood_core.Stage.produce</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/query.blood#L50" target="_blank" rel="noopener" title="blood_core.Stage.produce on GitHub">pkg/core/query.blood ↗</a></div>

```blood sig
fn blood_core.Stage.produce(stage: Self, mut ctx: R, product: Product) -> std.Vec<Output> from {} fails { ReadFault }
```

</div>


## Structs

<div class="ref-item" id="blood_core-AssetEntry"><a class="ref-name" href="#blood_core-AssetEntry">blood_core.AssetEntry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/assets.blood#L50" target="_blank" rel="noopener" title="blood_core.AssetEntry on GitHub">pkg/core/assets.blood ↗</a></div>

```blood sig
pub struct blood_core.AssetEntry { spec: AssetSpec, blob: ContentDigest }
```

<div class="ref-item" id="blood_core-AssetSpec"><a class="ref-name" href="#blood_core-AssetSpec">blood_core.AssetSpec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/assets.blood#L47" target="_blank" rel="noopener" title="blood_core.AssetSpec on GitHub">pkg/core/assets.blood ↗</a></div>

```blood sig
pub struct blood_core.AssetSpec { path: WorkspacePath, kind: AssetKind, mode: FileMode, stability: Stability }
```

<div class="ref-item" id="blood_core-CacheEntry"><a class="ref-name" href="#blood_core-CacheEntry">blood_core.CacheEntry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/query.blood#L83" target="_blank" rel="noopener" title="blood_core.CacheEntry on GitHub">pkg/core/query.blood ↗</a></div>

```blood sig
pub struct blood_core.CacheEntry { key: CacheKey, outputs: std.Vec<Projection>, peers: std.Vec<OutputKey> }
```

Evidence is data, never a permission to serve a hit.

<div class="ref-item" id="blood_core-CacheKey"><a class="ref-name" href="#blood_core-CacheKey">blood_core.CacheKey</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/query.blood#L60" target="_blank" rel="noopener" title="blood_core.CacheKey on GitHub">pkg/core/query.blood ↗</a></div>

```blood sig
pub struct blood_core.CacheKey { probe: Probe, reads: std.Vec<Read> }
```

Canonical wire: reads are non-empty and strictly ascend by packed selector, so no empty,
unsorted, duplicate or contradictory key decodes. Fields stay readable for in-memory callers.

<div class="ref-item" id="blood_core-CacheSpace"><a class="ref-name" href="#blood_core-CacheSpace">blood_core.CacheSpace</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/identity.blood#L174" target="_blank" rel="noopener" title="blood_core.CacheSpace on GitHub">pkg/core/identity.blood ↗</a></div>

```blood sig
pub struct blood_core.CacheSpace { toolchain: ContentDigest, format: u32 }
```

A toolchain and wire format shared by all targets and runners.

<div class="ref-item" id="blood_core-CheckoutGen"><a class="ref-name" href="#blood_core-CheckoutGen">blood_core.CheckoutGen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/snapshot.blood#L7" target="_blank" rel="noopener" title="blood_core.CheckoutGen on GitHub">pkg/core/snapshot.blood ↗</a></div>

```blood sig
pub struct blood_core.CheckoutGen { value: u64 }
```

<div class="ref-item" id="blood_core-ContentDigest"><a class="ref-name" href="#blood_core-ContentDigest">blood_core.ContentDigest</a><a class="ref-of" href="#of-blood_core-ContentDigest">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/identity.blood#L22" target="_blank" rel="noopener" title="blood_core.ContentDigest on GitHub">pkg/core/identity.blood ↗</a></div>

```blood sig
pub struct blood_core.ContentDigest { a: u64, b: u64, c: u64, d: u64 }
```

Same word layout and bind.Pack representation as blood.Hash.

<div class="ref-members" id="of-blood_core-ContentDigest">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="blood_core-ContentDigest-append_le" data-of="blood_core.ContentDigest"><a class="ref-name" href="#blood_core-ContentDigest-append_le">blood_core.ContentDigest.append_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/identity.blood#L77" target="_blank" rel="noopener" title="blood_core.ContentDigest.append_le on GitHub">pkg/core/identity.blood ↗</a></div>

```blood sig
pub fn blood_core.ContentDigest.append_le(h: ContentDigest, mut out: std.bytes.Bytes)
```

The 32-byte little-endian word layout every on-disk frame and trailer uses.

<div class="ref-item" id="blood_core-ContentDigest-is_zero" data-of="blood_core.ContentDigest"><a class="ref-name" href="#blood_core-ContentDigest-is_zero">blood_core.ContentDigest.is_zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/identity.blood#L74" target="_blank" rel="noopener" title="blood_core.ContentDigest.is_zero on GitHub">pkg/core/identity.blood ↗</a></div>

```blood sig
pub fn blood_core.ContentDigest.is_zero(h: ContentDigest) -> bool
```

<div class="ref-item" id="blood_core-ContentDigest-load_le" data-of="blood_core.ContentDigest"><a class="ref-name" href="#blood_core-ContentDigest-load_le">blood_core.ContentDigest.load_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/identity.blood#L85" target="_blank" rel="noopener" title="blood_core.ContentDigest.load_le on GitHub">pkg/core/identity.blood ↗</a></div>

```blood sig
pub fn blood_core.ContentDigest.load_le(raw: [u8], at: u64) -> Option<ContentDigest>
```

Reads the 32 bytes at `at`; `.None` when fewer remain.

<div class="ref-item" id="blood_core-ContentDigest-zero" data-of="blood_core.ContentDigest"><a class="ref-name" href="#blood_core-ContentDigest-zero">blood_core.ContentDigest.zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/identity.blood#L72" target="_blank" rel="noopener" title="blood_core.ContentDigest.zero on GitHub">pkg/core/identity.blood ↗</a></div>

```blood sig
pub fn blood_core.ContentDigest.zero() -> ContentDigest
```

The all-zero digest names no blob; stores use it for an empty root.

</div>

<div class="ref-item" id="blood_core-ContentHash"><a class="ref-name" href="#blood_core-ContentHash">blood_core.ContentHash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/store.blood#L26" target="_blank" rel="noopener" title="blood_core.ContentHash on GitHub">pkg/core/store.blood ↗</a></div>

```blood sig
pub struct blood_core.ContentHash { blob: ContentDigest }
```

<div class="ref-item" id="blood_core-DefContent"><a class="ref-name" href="#blood_core-DefContent">blood_core.DefContent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/store.blood#L33" target="_blank" rel="noopener" title="blood_core.DefContent on GitHub">pkg/core/store.blood ↗</a></div>

```blood sig
pub struct blood_core.DefContent { form: std.Vec<u8>, slots: std.Vec<DefId> }
```

One immutable blob per definition. Its form includes documentation for
the definition and its members, local names and type-parameter names.
Each slot names a definition; only the snapshot selects its body.
Slots are in semantic use order, including repeats, never sorted.

<div class="ref-item" id="blood_core-DefDraft"><a class="ref-name" href="#blood_core-DefDraft">blood_core.DefDraft</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/store.blood#L62" target="_blank" rel="noopener" title="blood_core.DefDraft on GitHub">pkg/core/store.blood ↗</a></div>

```blood sig
pub struct blood_core.DefDraft { form: std.Vec<u8>, slots: std.Vec<DraftTarget> }
```

<div class="ref-item" id="blood_core-DefEntry"><a class="ref-name" href="#blood_core-DefEntry">blood_core.DefEntry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/store.blood#L44" target="_blank" rel="noopener" title="blood_core.DefEntry on GitHub">pkg/core/store.blood ↗</a></div>

```blood sig
pub struct blood_core.DefEntry { id: DefId, content: ContentHash, name: DefName }
```

Join the content and name indexes by DefId; a rename leaves the blob alone.

<div class="ref-item" id="blood_core-DefId"><a class="ref-name" href="#blood_core-DefId">blood_core.DefId</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/identity.blood#L5" target="_blank" rel="noopener" title="blood_core.DefId on GitHub">pkg/core/identity.blood ↗</a></div>

```blood sig
pub struct blood_core.DefId { hi: u64, lo: u64 }
```

Permanent definition identity. Only the snapshot owner allocates both words.

<div class="ref-item" id="blood_core-DefName"><a class="ref-name" href="#blood_core-DefName">blood_core.DefName</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/store.blood#L40" target="_blank" rel="noopener" title="blood_core.DefName on GitHub">pkg/core/store.blood ↗</a></div>

```blood sig
pub struct blood_core.DefName { pkg: str, ns: str, label: str }
```

Logical package and namespace govern lookup. The label may itself be dotted
(e.g. a method); it never supplies a namespace or a file name.

<div class="ref-item" id="blood_core-DomainDigest"><a class="ref-name" href="#blood_core-DomainDigest">blood_core.DomainDigest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/identity.blood#L178" target="_blank" rel="noopener" title="blood_core.DomainDigest on GitHub">pkg/core/identity.blood ↗</a></div>

```blood sig
pub struct blood_core.DomainDigest { space: CacheSpace, policy: ContentDigest }
```

Rules include the ordered stage certificates and std identity.

<div class="ref-item" id="blood_core-DraftId"><a class="ref-name" href="#blood_core-DraftId">blood_core.DraftId</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/store.blood#L53" target="_blank" rel="noopener" title="blood_core.DraftId on GitHub">pkg/core/store.blood ↗</a></div>

```blood sig
pub struct blood_core.DraftId { index: u32 }
```

Batch-local handles allow forward references and mutually recursive creations.
FromParent requires a verified source branch; it cannot revive a retired id.

<div class="ref-item" id="blood_core-Input"><a class="ref-name" href="#blood_core-Input">blood_core.Input</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/snapshot.blood#L39" target="_blank" rel="noopener" title="blood_core.Input on GitHub">pkg/core/snapshot.blood ↗</a></div>

```blood sig
pub struct blood_core.Input { bytes: std.Option<[u8]>, stability: Stability }
```

Stability travels with the borrow, including a negative host probe.

<div class="ref-item" id="blood_core-InputKey"><a class="ref-name" href="#blood_core-InputKey">blood_core.InputKey</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/identity.blood#L226" target="_blank" rel="noopener" title="blood_core.InputKey on GitHub">pkg/core/identity.blood ↗</a></div>

```blood sig
pub struct blood_core.InputKey { subject: Subject, kind: InputKind, argument: std.Option<ContentDigest> }
```

<div class="ref-item" id="blood_core-Output"><a class="ref-name" href="#blood_core-Output">blood_core.Output</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/query.blood#L33" target="_blank" rel="noopener" title="blood_core.Output on GitHub">pkg/core/query.blood ↗</a></div>

```blood sig
pub struct blood_core.Output { facet: Facet, answer: Answer }
```

<div class="ref-item" id="blood_core-OutputKey"><a class="ref-name" href="#blood_core-OutputKey">blood_core.OutputKey</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/query.blood#L18" target="_blank" rel="noopener" title="blood_core.OutputKey on GitHub">pkg/core/query.blood ↗</a></div>

```blood sig
pub struct blood_core.OutputKey { provider: Product, facet: Facet }
```

<div class="ref-item" id="blood_core-Probe"><a class="ref-name" href="#blood_core-Probe">blood_core.Probe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/query.blood#L55" target="_blank" rel="noopener" title="blood_core.Probe on GitHub">pkg/core/query.blood ↗</a></div>

```blood sig
pub struct blood_core.Probe { domain: DomainDigest, product: Product }
```

Local form and parameters are ordinary observations, recorded once.

<div class="ref-item" id="blood_core-Product"><a class="ref-name" href="#blood_core-Product">blood_core.Product</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/query.blood#L8" target="_blank" rel="noopener" title="blood_core.Product on GitHub">pkg/core/query.blood ↗</a></div>

```blood sig
pub struct blood_core.Product { subject: Subject, phase: Phase, specialization: std.Option<ContentDigest> }
```

<div class="ref-item" id="blood_core-Projection"><a class="ref-name" href="#blood_core-Projection">blood_core.Projection</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/query.blood#L79" target="_blank" rel="noopener" title="blood_core.Projection on GitHub">pkg/core/query.blood ↗</a></div>

```blood sig
pub struct blood_core.Projection { facet: Facet, digest: ContentDigest }
```

<div class="ref-item" id="blood_core-Proposal"><a class="ref-name" href="#blood_core-Proposal">blood_core.Proposal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/query.blood#L86" target="_blank" rel="noopener" title="blood_core.Proposal on GitHub">pkg/core/query.blood ↗</a></div>

```blood sig
pub struct blood_core.Proposal { fence: PublishFence, outputs: std.Vec<Output>, evidence: Evidence }
```

<div class="ref-item" id="blood_core-PublishFence"><a class="ref-name" href="#blood_core-PublishFence">blood_core.PublishFence</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/snapshot.blood#L11" target="_blank" rel="noopener" title="blood_core.PublishFence on GitHub">pkg/core/snapshot.blood ↗</a></div>

```blood sig
pub struct blood_core.PublishFence { scope: ContentDigest, head: SnapshotId, generation: CheckoutGen, exact: ContentDigest }
```

Scope binds a branch to its checkout owner (or native transaction owner).

<div class="ref-item" id="blood_core-Read"><a class="ref-name" href="#blood_core-Read">blood_core.Read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/query.blood#L27" target="_blank" rel="noopener" title="blood_core.Read on GitHub">pkg/core/query.blood ↗</a></div>

```blood sig
pub struct blood_core.Read { selector: Selector, seen: Presence }
```

<div class="ref-item" id="blood_core-Snapshot"><a class="ref-name" href="#blood_core-Snapshot">blood_core.Snapshot</a><a class="ref-of" href="#of-blood_core-Snapshot">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/store.blood#L15" target="_blank" rel="noopener" title="blood_core.Snapshot on GitHub">pkg/core/store.blood ↗</a></div>

```blood sig
pub struct blood_core.Snapshot { image: WorkspaceImage, indexes: ContentDigest, parents: Parents }
```

Reverting bytes may recover the same image, but never erases revision ancestry.

<div class="ref-members" id="of-blood_core-Snapshot">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="blood_core-Snapshot-id" data-of="blood_core.Snapshot"><a class="ref-name" href="#blood_core-Snapshot-id">blood_core.Snapshot.id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/store.blood#L21" target="_blank" rel="noopener" title="blood_core.Snapshot.id on GitHub">pkg/core/store.blood ↗</a></div>

```blood sig
pub fn blood_core.Snapshot.id(s: Snapshot) -> SnapshotId
```

</div>

<div class="ref-item" id="blood_core-SnapshotId"><a class="ref-name" href="#blood_core-SnapshotId">blood_core.SnapshotId</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/snapshot.blood#L4" target="_blank" rel="noopener" title="blood_core.SnapshotId on GitHub">pkg/core/snapshot.blood ↗</a></div>

```blood sig
pub struct blood_core.SnapshotId { root: ContentDigest }
```

<div class="ref-item" id="blood_core-SnapshotView"><a class="ref-name" href="#blood_core-SnapshotView">blood_core.SnapshotView</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/snapshot.blood#L32" target="_blank" rel="noopener" title="blood_core.SnapshotView on GitHub">pkg/core/snapshot.blood ↗</a></div>

```blood sig
pub struct blood_core.SnapshotView { fence: PublishFence, delta: Delta }
```

<div class="ref-item" id="blood_core-WorkspaceImage"><a class="ref-name" href="#blood_core-WorkspaceImage">blood_core.WorkspaceImage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/store.blood#L7" target="_blank" rel="noopener" title="blood_core.WorkspaceImage on GitHub">pkg/core/store.blood ↗</a></div>

```blood sig
pub struct blood_core.WorkspaceImage { definitions: ContentDigest, bindings: ContentDigest, assets: ContentDigest }
```

<div class="ref-item" id="blood_core-WorkspacePath"><a class="ref-name" href="#blood_core-WorkspacePath">blood_core.WorkspacePath</a><a class="ref-of" href="#of-blood_core-WorkspacePath">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/assets.blood#L5" target="_blank" rel="noopener" title="blood_core.WorkspacePath on GitHub">pkg/core/assets.blood ↗</a></div>

```blood sig
pub struct blood_core.WorkspacePath
```

Slash-separated, case-preserving, relative UTF-8. Physical alias resolution belongs to the host.

<div class="ref-members" id="of-blood_core-WorkspacePath">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="blood_core-WorkspacePath-parse" data-of="blood_core.WorkspacePath"><a class="ref-name" href="#blood_core-WorkspacePath-parse">blood_core.WorkspacePath.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/assets.blood#L8" target="_blank" rel="noopener" title="blood_core.WorkspacePath.parse on GitHub">pkg/core/assets.blood ↗</a></div>

```blood sig
pub fn blood_core.WorkspacePath.parse(text: str) -> Option<WorkspacePath>
```

One byte scan: no segment list is allocated, and an empty, dot or dot-dot segment fails.

<div class="ref-item" id="blood_core-WorkspacePath-text" data-of="blood_core.WorkspacePath"><a class="ref-name" href="#blood_core-WorkspacePath-text">blood_core.WorkspacePath.text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/assets.blood#L25" target="_blank" rel="noopener" title="blood_core.WorkspacePath.text on GitHub">pkg/core/assets.blood ↗</a></div>

```blood sig
pub fn blood_core.WorkspacePath.text(path: WorkspacePath) -> view str from { path }
```

</div>


## Enums

<div class="ref-item" id="blood_core-Answer"><a class="ref-name" href="#blood_core-Answer">blood_core.Answer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/query.blood#L30" target="_blank" rel="noopener" title="blood_core.Answer on GitHub">pkg/core/query.blood ↗</a></div>

```blood sig
pub enum blood_core.Answer { Ready (std.Vec<u8>), Rejected (std.Vec<u8>), Passed (std.Vec<u8>), Failed (std.Vec<u8>), Blocked (std.Vec<u8>) }
```

<div class="ref-item" id="blood_core-AssetClash"><a class="ref-name" href="#blood_core-AssetClash">blood_core.AssetClash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/store.blood#L79" target="_blank" rel="noopener" title="blood_core.AssetClash on GitHub">pkg/core/store.blood ↗</a></div>

```blood sig
pub enum blood_core.AssetClash { Path, Contents, DeleteEdit, Mode, Policy }
```

<div class="ref-item" id="blood_core-AssetKind"><a class="ref-name" href="#blood_core-AssetKind">blood_core.AssetKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/assets.blood#L44" target="_blank" rel="noopener" title="blood_core.AssetKind on GitHub">pkg/core/assets.blood ↗</a></div>

```blood sig
pub enum blood_core.AssetKind { Text, Binary }
```

Ordinary files are path-addressed. Blood source is derived from bindings.

<div class="ref-item" id="blood_core-Birth"><a class="ref-name" href="#blood_core-Birth">blood_core.Birth</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/store.blood#L56" target="_blank" rel="noopener" title="blood_core.Birth on GitHub">pkg/core/store.blood ↗</a></div>

```blood sig
pub enum blood_core.Birth { Fresh (DraftId), FromParent { parent: SnapshotId, id: DefId } }
```

<div class="ref-item" id="blood_core-Conflict"><a class="ref-name" href="#blood_core-Conflict">blood_core.Conflict</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/store.blood#L82" target="_blank" rel="noopener" title="blood_core.Conflict on GitHub">pkg/core/store.blood ↗</a></div>

```blood sig
pub enum blood_core.Conflict { UnknownBase (SnapshotId), InvalidBatch, Definition { id: DefId, part: DefClash }, Asset { path: WorkspacePath, part: AssetClash }, Unrepresentable (WorkspacePath) }
```

<div class="ref-item" id="blood_core-DefClash"><a class="ref-name" href="#blood_core-DefClash">blood_core.DefClash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/store.blood#L76" target="_blank" rel="noopener" title="blood_core.DefClash on GitHub">pkg/core/store.blood ↗</a></div>

```blood sig
pub enum blood_core.DefClash { Name, Body, DeleteEdit, MissingTarget }
```

<div class="ref-item" id="blood_core-DefEvent"><a class="ref-name" href="#blood_core-DefEvent">blood_core.DefEvent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/snapshot.blood#L20" target="_blank" rel="noopener" title="blood_core.DefEvent on GitHub">pkg/core/snapshot.blood ↗</a></div>

```blood sig
pub enum blood_core.DefEvent { Create (DefId), Rename { id: DefId, before: ContentDigest, after: ContentDigest }, Delete (DefId) }
```

A removed and recreated binding produces Delete(old) and Create(fresh), even at one path.

<div class="ref-item" id="blood_core-Delta"><a class="ref-name" href="#blood_core-Delta">blood_core.Delta</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/snapshot.blood#L27" target="_blank" rel="noopener" title="blood_core.Delta on GitHub">pkg/core/snapshot.blood ↗</a></div>

```blood sig
pub enum blood_core.Delta { Reconcile, Changes { base: SnapshotId, touched: std.Vec<InputKey>, events: std.Vec<DefEvent> } }
```

Only K2 supplies the exact keys whose final state differs, including tombstones.

<div class="ref-item" id="blood_core-DraftTarget"><a class="ref-name" href="#blood_core-DraftTarget">blood_core.DraftTarget</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/store.blood#L59" target="_blank" rel="noopener" title="blood_core.DraftTarget on GitHub">pkg/core/store.blood ↗</a></div>

```blood sig
pub enum blood_core.DraftTarget { Bound (DefId), Local (DraftId) }
```

<div class="ref-item" id="blood_core-EditOp"><a class="ref-name" href="#blood_core-EditOp">blood_core.EditOp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/store.blood#L66" target="_blank" rel="noopener" title="blood_core.EditOp on GitHub">pkg/core/store.blood ↗</a></div>

```blood sig
pub enum blood_core.EditOp { CreateDef { birth: Birth, name: DefName, body: DefDraft }, UpdateDef { id: DefId, body: DefDraft }, RenameDef { id: DefId, name: DefName }, DeleteDef (DefId), PutAsset { spec: AssetSpec, bytes: std.Vec<u8> }, DeleteAsset (WorkspacePath) }
```

The closed content mutation vocabulary. Bytes enter with the edit, never via a side put.

<div class="ref-item" id="blood_core-Evidence"><a class="ref-name" href="#blood_core-Evidence">blood_core.Evidence</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/query.blood#L85" target="_blank" rel="noopener" title="blood_core.Evidence on GitHub">pkg/core/query.blood ↗</a></div>

```blood sig
pub enum blood_core.Evidence { Tracked (CacheEntry), RunOnly (Gap) }
```

<div class="ref-item" id="blood_core-Facet"><a class="ref-name" href="#blood_core-Facet">blood_core.Facet</a><a class="ref-of" href="#of-blood_core-Facet">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/query.blood#L11" target="_blank" rel="noopener" title="blood_core.Facet on GitHub">pkg/core/query.blood ↗</a></div>

```blood sig
pub enum blood_core.Facet { Generated, Members, Signature, Effects, Abi, TypedCore, ControlFlowLoan, CheckedUnit, BakedValue, Behavior, Object, LinkInputs, Executable, Verdict, Diagnostics, Calls, Parameters, Failure, StepEdges, Body, DevRow, DevInput, TestCones, Fields, TestManifest }
```

<div class="ref-members" id="of-blood_core-Facet">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="blood_core-Facet-tag" data-of="blood_core.Facet"><a class="ref-name" href="#blood_core-Facet-tag">blood_core.Facet.tag</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/cache.blood#L252" target="_blank" rel="noopener" title="blood_core.Facet.tag on GitHub">pkg/core/cache.blood ↗</a></div>

```blood sig
pub fn blood_core.Facet.tag(facet: Facet) -> u8
```

A facet's `bind.Pack` variant tag: its declaration position, one byte.

</div>

<div class="ref-item" id="blood_core-FileMode"><a class="ref-name" href="#blood_core-FileMode">blood_core.FileMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/assets.blood#L40" target="_blank" rel="noopener" title="blood_core.FileMode on GitHub">pkg/core/assets.blood ↗</a></div>

```blood sig
pub enum blood_core.FileMode { Regular, Executable, Symlink }
```

<div class="ref-item" id="blood_core-Gap"><a class="ref-name" href="#blood_core-Gap">blood_core.Gap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/query.blood#L36" target="_blank" rel="noopener" title="blood_core.Gap on GitHub">pkg/core/query.blood ↗</a></div>

```blood sig
pub enum blood_core.Gap { Unsealed, UnknownReach }
```

<div class="ref-item" id="blood_core-InputKind"><a class="ref-name" href="#blood_core-InputKind">blood_core.InputKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/identity.blood#L206" target="_blank" rel="noopener" title="blood_core.InputKind on GitHub">pkg/core/identity.blood ↗</a></div>

```blood sig
pub enum blood_core.InputKind { Form, Binding, Candidates, Membership, AssetBytes, AssetMetadata, Environment, Parameter }
```

<div class="ref-item" id="blood_core-Parents"><a class="ref-name" href="#blood_core-Parents">blood_core.Parents</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/store.blood#L4" target="_blank" rel="noopener" title="blood_core.Parents on GitHub">pkg/core/store.blood ↗</a></div>

```blood sig
pub enum blood_core.Parents { Genesis, One (SnapshotId), Merge { left: SnapshotId, right: SnapshotId } }
```

<div class="ref-item" id="blood_core-Phase"><a class="ref-name" href="#blood_core-Phase">blood_core.Phase</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/query.blood#L5" target="_blank" rel="noopener" title="blood_core.Phase on GitHub">pkg/core/query.blood ↗</a></div>

```blood sig
pub enum blood_core.Phase { Expand, Members, Contract, Access, Check, Emit, Behavior, Link, Test, Bake, Instance, Verify, Unit, CountedUnit }
```

Wire tags, not a scheduling order.

<div class="ref-item" id="blood_core-Presence"><a class="ref-name" href="#blood_core-Presence">blood_core.Presence</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/query.blood#L24" target="_blank" rel="noopener" title="blood_core.Presence on GitHub">pkg/core/query.blood ↗</a></div>

```blood sig
pub enum blood_core.Presence { Absent, Present (ContentDigest) }
```

<div class="ref-item" id="blood_core-ReadFault"><a class="ref-name" href="#blood_core-ReadFault">blood_core.ReadFault</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/query.blood#L38" target="_blank" rel="noopener" title="blood_core.ReadFault on GitHub">pkg/core/query.blood ↗</a></div>

```blood sig
pub enum blood_core.ReadFault { Need (Product), Unavailable, Inconsistent }
```

<div class="ref-item" id="blood_core-Selector"><a class="ref-name" href="#blood_core-Selector">blood_core.Selector</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/query.blood#L21" target="_blank" rel="noopener" title="blood_core.Selector on GitHub">pkg/core/query.blood ↗</a></div>

```blood sig
pub enum blood_core.Selector { Input (InputKey), Output (OutputKey) }
```

<div class="ref-item" id="blood_core-SourceFault"><a class="ref-name" href="#blood_core-SourceFault">blood_core.SourceFault</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/snapshot.blood#L35" target="_blank" rel="noopener" title="blood_core.SourceFault on GitHub">pkg/core/snapshot.blood ↗</a></div>

```blood sig
pub enum blood_core.SourceFault { Superseded, Unavailable, Corrupt, Conflict, Exhausted }
```

<div class="ref-item" id="blood_core-Stability"><a class="ref-name" href="#blood_core-Stability">blood_core.Stability</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/assets.blood#L37" target="_blank" rel="noopener" title="blood_core.Stability on GitHub">pkg/core/assets.blood ↗</a></div>

```blood sig
pub enum blood_core.Stability { Sealed, HostVolatile }
```

<div class="ref-item" id="blood_core-Subject"><a class="ref-name" href="#blood_core-Subject">blood_core.Subject</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/identity.blood#L187" target="_blank" rel="noopener" title="blood_core.Subject on GitHub">pkg/core/identity.blood ↗</a></div>

```blood sig
pub enum blood_core.Subject { Member (DefId), Bucket (ContentDigest), Group (ContentDigest), Root (ContentDigest), Asset (ContentDigest) }
```

Content-addressed descriptors name stable questions, never their current answers.


## Functions

<div class="ref-item" id="blood_core-asset_key"><a class="ref-name" href="#blood_core-asset_key">blood_core.asset_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/assets.blood#L58" target="_blank" rel="noopener" title="blood_core.asset_key on GitHub">pkg/core/assets.blood ↗</a></div>

```blood sig
pub fn blood_core.asset_key(path: WorkspacePath) -> InputKey
```

A lookup subscribes to a path even when no blob exists there yet.

<div class="ref-item" id="blood_core-asset_metadata"><a class="ref-name" href="#blood_core-asset_metadata">blood_core.asset_metadata</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/assets.blood#L62" target="_blank" rel="noopener" title="blood_core.asset_metadata on GitHub">pkg/core/assets.blood ↗</a></div>

```blood sig
pub fn blood_core.asset_metadata(path: WorkspacePath) -> InputKey
```

<div class="ref-item" id="blood_core-blob_id"><a class="ref-name" href="#blood_core-blob_id">blood_core.blob_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/assets.blood#L52" target="_blank" rel="noopener" title="blood_core.blob_id on GitHub">pkg/core/assets.blood ↗</a></div>

```blood sig
pub fn blood_core.blob_id(bytes: [u8]) -> ContentDigest
```

<div class="ref-item" id="blood_core-cache_key"><a class="ref-name" href="#blood_core-cache_key">blood_core.cache_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/cache.blood#L218" target="_blank" rel="noopener" title="blood_core.cache_key on GitHub">pkg/core/cache.blood ↗</a></div>

```blood sig
pub fn blood_core.cache_key(probe: Probe, move reads: Vec<Read>) -> CacheKey fails { ReadFault }
```

Sort by *encoded selector bytes*, not by numeric word order. Equal repetitions
collapse; two different observations of one selector cannot inhabit one pin.
An already canonical list is kept as is. Otherwise any order among equal selectors gives
the same key: equal reads collapse, and two different ones stay adjacent and fail.

<div class="ref-item" id="blood_core-content_hash"><a class="ref-name" href="#blood_core-content_hash">blood_core.content_hash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/store.blood#L35" target="_blank" rel="noopener" title="blood_core.content_hash on GitHub">pkg/core/store.blood ↗</a></div>

```blood sig
pub fn blood_core.content_hash(body: DefContent) -> ContentHash
```

<div class="ref-item" id="blood_core-digest"><a class="ref-name" href="#blood_core-digest">blood_core.digest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/identity.blood#L39" target="_blank" rel="noopener" title="blood_core.digest on GitHub">pkg/core/identity.blood ↗</a></div>

```blood sig
pub fn blood_core.digest(tag: str, bytes: [u8]) -> ContentDigest
```

<div class="ref-item" id="blood_core-domain"><a class="ref-name" href="#blood_core-domain">blood_core.domain</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/identity.blood#L180" target="_blank" rel="noopener" title="blood_core.domain on GitHub">pkg/core/identity.blood ↗</a></div>

```blood sig
pub fn blood_core.domain(space: CacheSpace, rules: ContentDigest, target_options: ContentDigest, runtime: ContentDigest) -> DomainDigest
```

<div class="ref-item" id="blood_core-facet_digest"><a class="ref-name" href="#blood_core-facet_digest">blood_core.facet_digest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/cache.blood#L248" target="_blank" rel="noopener" title="blood_core.facet_digest on GitHub">pkg/core/cache.blood ↗</a></div>

```blood sig
pub fn blood_core.facet_digest(packed_output: [u8]) -> ContentDigest
```

The one facet answer identity, so its domain tag is stated once.

<div class="ref-item" id="blood_core-input_digest"><a class="ref-name" href="#blood_core-input_digest">blood_core.input_digest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/cache.blood#L20" target="_blank" rel="noopener" title="blood_core.input_digest on GitHub">pkg/core/cache.blood ↗</a></div>

```blood sig
pub fn blood_core.input_digest(bytes: [u8]) -> ContentDigest
```

<div class="ref-item" id="blood_core-judgment"><a class="ref-name" href="#blood_core-judgment">blood_core.judgment</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/cache.blood#L236" target="_blank" rel="noopener" title="blood_core.judgment on GitHub">pkg/core/cache.blood ↗</a></div>

```blood sig
pub fn blood_core.judgment(key: CacheKey) -> ContentDigest fails { ReadFault }
```

Reject noncanonical wire input. Never repair a decoded candidate into a hit.

<div class="ref-item" id="blood_core-namespace_path"><a class="ref-name" href="#blood_core-namespace_path">blood_core.namespace_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/assets.blood#L67" target="_blank" rel="noopener" title="blood_core.namespace_path on GitHub">pkg/core/assets.blood ↗</a></div>

```blood sig
pub fn blood_core.namespace_path(ns: str) -> Option<WorkspacePath>
```

Relative to the package source root. An unnamed scope cannot alias a named one.

<div class="ref-item" id="blood_core-packed"><a class="ref-name" href="#blood_core-packed">blood_core.packed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/identity.blood#L47" target="_blank" rel="noopener" title="blood_core.packed on GitHub">pkg/core/identity.blood ↗</a></div>

```blood sig
pub fn blood_core.packed<T: bind.Pack>(value: T) -> Vec<u8>
```

<div class="ref-item" id="blood_core-path_id"><a class="ref-name" href="#blood_core-path_id">blood_core.path_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/assets.blood#L55" target="_blank" rel="noopener" title="blood_core.path_id on GitHub">pkg/core/assets.blood ↗</a></div>

```blood sig
pub fn blood_core.path_id(path: WorkspacePath) -> ContentDigest
```

The one path identity every asset lookup subscribes to.

<div class="ref-item" id="blood_core-projection"><a class="ref-name" href="#blood_core-projection">blood_core.projection</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/cache.blood#L315" target="_blank" rel="noopener" title="blood_core.projection on GitHub">pkg/core/cache.blood ↗</a></div>

```blood sig
pub fn blood_core.projection(output: Output) -> Projection
```

Hashes the packed output without packing it, so a projection allocates nothing.

<div class="ref-item" id="blood_core-ready_digest"><a class="ref-name" href="#blood_core-ready_digest">blood_core.ready_digest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/cache.blood#L310" target="_blank" rel="noopener" title="blood_core.ready_digest on GitHub">pkg/core/cache.blood ↗</a></div>

```blood sig
pub fn blood_core.ready_digest(facet: Facet, payload: [u8]) -> ContentDigest
```

Hashes a borrowed `.Ready` facet payload without copying it into an owned `Output`.

<div class="ref-item" id="blood_core-request_id"><a class="ref-name" href="#blood_core-request_id">blood_core.request_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/cache.blood#L22" target="_blank" rel="noopener" title="blood_core.request_id on GitHub">pkg/core/cache.blood ↗</a></div>

```blood sig
pub fn blood_core.request_id(probe: Probe) -> ContentDigest
```

<div class="ref-item" id="blood_core-unpacked"><a class="ref-name" href="#blood_core-unpacked">blood_core.unpacked</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/identity.blood#L58" target="_blank" rel="noopener" title="blood_core.unpacked on GitHub">pkg/core/identity.blood ↗</a></div>

```blood sig
pub fn blood_core.unpacked<T: bind.Pack>(bytes: [u8]) -> T fails { Malformed }
```

The inverse of `packed`: exactly one value, and a trailing byte is malformed.
Refuses messages over 16 MiB; a larger record needs `unpacked_within`.

<div class="ref-item" id="blood_core-unpacked_within"><a class="ref-name" href="#blood_core-unpacked_within">blood_core.unpacked_within</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/identity.blood#L64" target="_blank" rel="noopener" title="blood_core.unpacked_within on GitHub">pkg/core/identity.blood ↗</a></div>

```blood sig
pub fn blood_core.unpacked_within<T: bind.Pack>(bytes: [u8], max_bytes: u64) -> T fails { Malformed }
```

`unpacked` under the caller's own byte budget instead of the default 16 MiB cap.
Still exactly one value: bytes past `max_bytes` or past the last argument are malformed.


## Constants

<div class="ref-item" id="blood_core-CACHE_FORMAT"><a class="ref-name" href="#blood_core-CACHE_FORMAT">blood_core.CACHE_FORMAT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/identity.blood#L170" target="_blank" rel="noopener" title="blood_core.CACHE_FORMAT on GitHub">pkg/core/identity.blood ↗</a></div>

```blood sig
pub const blood_core.CACHE_FORMAT: u32
```

Format 52 adds `store_v2` named heads (`HeadId`, `Anchor`/`Frame`/`Base` `log_gen`,
`std_genesis`, `heads`), bumping `WAL_FORMAT` (`0x4b325706`) and `BASE_FORMAT`
(`0x4b32570700000000`).
Format 51 adds `BodyMemberKind.Concrete.infer: Option<blood.prove.InferHints>` so `Access`
defers `Mode.Infer` promotion of concrete units to `Instance`.
Format 50 adds `SigNode.{Struct,Service,Trait}.sealed` (`blood.sig.v18`, `blood.sig.shell.v4`)
for bare `@sealed` declarations.
Format 49 restricts `ImplOwnership.Marker` to `@derive` stubs and sets
`SigShellRow.is_private` for bare and `@derive` `impl`s referencing private traits, trait
args, target types, or generic bounds, bumping `FORM_VERSION` to 7,
`blood.drive.checkout-content.v9`, and `blood.drive.checkout-policy.v7`.
Format 48 indexes public companions of non-file-only `priv` struct/enum/refined owners in
`Method`/`StdMethod` buckets (gated to the owner's `(pkg, ns, realm)` home), bumping
`FORM_VERSION` to 6, `blood.drive.checkout-content.v8`, and `blood.drive.checkout-policy.v6`.
Format 47 adds `SigValue.Make{Struct,Enum}.used_default` (`b2.sig.v17`),
`FrontTypesAnswer.Checked.{folded, op_folded}`, `BodyMemberSealed.spliced`,
`BodyMemberKind.ImplOps.op_spliced`, `ValueBody.spliced`, `InstanceBody.spliced`, and the
`(.Behavior, .Effects)` `DeriverProvenance` facet for `@deriver` helper-cone ceilings.
Format 46 removes `IntrinsicId.CellDropAt` (renumbering later intrinsic ordinals) and
`BirSlotOwn.CellDrop` (BIR wire v33, `CLOSE_CACHE_VERSION` 10).
Format 45 adds `Op.Intrinsic.closure` for typed fork cleanup targets and switches `fork`
lowering to `BirOp.Fork` with `Sink`/`JobOnce`/`Worker`/`Cleanup` role stamping.
Format 44 adds `Fault.slot_lineages` so `Stage.Check` rejections carry diagnostic-referenced
appended or rebased slot lineages for rendering.
Format 43 bumps `SLOT_FORM_VERSION` to 5 for `Open.BracedEnumInit` so default workspace
stores do not reuse accepted v4 slot forms across upgrades.
Format 42 adds `BirOp.Fork`, `ForkRole`, `FnHeader.fork_role`, `BodyMarks.fork_role`
(bumping `CLOSE_CACHE_VERSION` to 9), `InstanceBody.cond_rt_bits`, and `UnitBody` fork helpers.
Format 41 adds `UnitCall.target_mask` to `.Calls` so `.Link`, `.Unit` summaries, and close
prune target-dead `std.os.target()` call cones (emitting 1-hop ABI stubs and bumping
`CLOSE_CACHE_VERSION` to 8).
Format 40 removes write-only `Facet.EmbeddedBody`, densely renumbering `Facet` tags to
`0..=24` (`blood.core.facet.v2`) and shrinking `std.front` to 8 columns
(`blood.query.std-front.v3`).
Format 39 adds `Reflection.doc` and `Reflection.member_docs` to `(.Emit, .Behavior)` so
derivers observe item and member doc comments on non-target declarations in `std.meta.Schema`.
Format 38 adds `CandidateBucket.{StdMethod, StdOpenDot, StdTraitHelper}` for `pkg == "std"`
lookups under `QtScope.StdOnly`, bumping `blood.query.candidates.v5`, `FORM_VERSION` to 5,
`blood.drive.checkout-content.v7`, and `blood.drive.checkout-policy.v5`.
Format 37 adds `EscapeTransfer.StoreBehind` for open stores that may write behind a handle
and `witness_impls` to `FrontTypesAnswer.Header` and `FrontTypesAnswer.Checked` so `Access`
demands committed witness `impl` proofs (`b2.facts-sig.v16`, `b2.solved-unit.v21`,
`b2.query.seal.v35`, `b2.query.selection.v29`).
Format 36 tracks copied-element loans and whole moved-argument transfers
(`OriginSource.CopiedReadOnly`, `EscapeRow.transfer`,
`ResultOrigin.direct_slice`; `b2.facts-sig.v15`, `b2.solved-unit.v20`,
`b2.query.seal.v34`, `b2.query.selection.v28`).
Format 35 adds `SlotBoundKind.ServiceStateless` and `SlotBoundKind.CallbackDetached`
(`b2.facts-sig.v14`) for dedicated OS-thread crossing bounds.
Format 34 adds `SigValue.AssertMessage` (`b2.sig.v16`) for layer assertion messages.
Format 33 adds `FrontTypesAnswer.Checked.impl_written_ops`,
`BodyMemberKind.ImplOps.written_ops`, and `UnitBody.source_name` so `@deriver`-generated
impls that omit defaulted trait methods inherit the trait's default bodies and source ownership.
Format 32 adds generic contract proofs to TypedCore and flags them in CheckedUnit.
Format 31 adds `PkgMeta.deps` and `PkgMeta.test_deps`, `SigShellRow.{derived_companion,
derived_primary, is_private}`, `StdRow.reserved_members`, and `CandidateBucket.{PubMember, PrivMember}`,
bumping `PROBE_VERSION` to 21, `K2_MANIFEST_VERSION` to 5 (`b2.drive.k2-sysroot.v5`),
`b2.drive.std-file.v8`, `b2.drive.k2-std-rows.v3`, `b2.drive.checkout-policy.v3`,
`b2.drive.checkout-content.v6`, and `b2.query.candidates.v4`.
Format 30 carries source binder indices in BIR and layer members in source maps
(BIR wire v31, `b2.solved-unit.v19`, `b2.query.seal.v32`, `b2.query.selection.v26`).
Format 29 adds explicit `CCallback.ctx_param: Option<u8>` and `CSignature.ctx_params: Vec<u8>`
(BIR wire v29, `b2.solved-unit.v17`, `b2.query.seal.v30`, `b2.query.selection.v24`).
Format 28 added `@budget(..., runtime: bool)` and `BirOp.BufPushWithinCap` (BIR wire v28,
`b2.sig.v15`, `b2.cfg.v8`, `b2.block.expand.cfg.v8`, `b2.block.inst.cfg.v8`,
`b2.cfg.instance.v8`, `b2.solved-unit.v16`, `b2.query.seal.v29`, `b2.query.selection.v23`).
Format 27 added `FnHeader.inline_never` and `FnHeader.target_features` (`b2.cfg.v7`,
`b2.block.expand.cfg.v7`, `b2.block.inst.cfg.v7`, `b2.cfg.instance.v7`,
`b2.solved-unit.v15`, `b2.query.seal.v28`, `b2.query.selection.v22`).
Format 26 adds `PkgMeta.name` (`compiler/ir/trust.blood`) so ingest enforces external-package
namespace ownership, bumping `PROBE_VERSION` to 18, `K2_MANIFEST_VERSION` to 4
(`b2.drive.k2-sysroot.v4`), `b2.drive.checkout-policy.v2`, and `b2.drive.checkout-content.v5`.
Format 25 adds cooperative interruption (`BirTerminator.Interrupt`, `BirOp.InterruptTake`, BIR wire v26,
`b2.cfg.v6`, `b2.facts-sig.v13`, `b2.solved-unit.v14`, `EFTD`, `scan-table.v14`).
Format 24 adds `SigGeneric.default` (`b2.sig.v14`, `b2.sig.shell.v3`) for trailing default
generic type arguments on `struct`, `enum`, and `trait` declarations.
Format 23 adds `FailureSet.fail_exit_owner` (`EFTC`, `scan-table.v11` / `BLST` v12) so `$own` move twins of fallible functions share their base function's `fail_exit` symbol, on top of format 22 (`FrontBodyKind.Trait` and `SigNode.Trait.defaults`, `b2.sig.v13`, `b2.sig.shell.v2`), format 21 (`BirField.private`, BIR wire v25, `b2.solved-unit.v13`, `EFTB`), format 20 (`SigNode.Fn.defaults` and the empty `SigOp.defaults` slot, `b2.sig.v12`, for trailing default function parameters), format 19 (`ProvideCheck.in_nested_body` so `Access` agrees with `Check` on excluding nested `BodyAmbient.Inherit` closures and forked tasks from the direct-dep FFI waiver), format 18 (`FactsSig.host_reach` / `b2.facts-sig.v12` and `FrontTypesAnswer.Checked.provides`), format 17 (`SigShellRow.interpolator` for `@interpolator` enforcement across modules), format 16 (`UnitAbi.callback_results` for canonical `UnitRef.CallbackResult` layouts reachable from an instance's ABI or failure set), and format 15 (raw 32 B/16 B pack digests and DefIds, sorted delta-encoded memo reads, omitted trailing empty Diagnostics, content-deduplicated output blobs, deduplicated bloom bands, `ContractEffects.default_layer`, and Release `UnitBody` bound to `b2.query.checked-unit.v1`).


## Trait implementations

<p class="ref-impls"><code id="blood_core-bind_Pack_for_CacheKey">bind.Pack for blood_core.CacheKey</code> <code id="blood_core-bind_Pack_for_WorkspacePath">bind.Pack for blood_core.WorkspacePath</code> <code id="blood_core-Eq_for_Answer">Eq for blood_core.Answer</code> <code id="blood_core-Eq_for_AssetClash">Eq for blood_core.AssetClash</code> <code id="blood_core-Eq_for_AssetEntry">Eq for blood_core.AssetEntry</code> <code id="blood_core-Eq_for_AssetKind">Eq for blood_core.AssetKind</code> <code id="blood_core-Eq_for_AssetSpec">Eq for blood_core.AssetSpec</code> <code id="blood_core-Eq_for_Birth">Eq for blood_core.Birth</code> <code id="blood_core-Eq_for_CacheEntry">Eq for blood_core.CacheEntry</code> <code id="blood_core-Eq_for_CacheKey">Eq for blood_core.CacheKey</code> <code id="blood_core-Eq_for_CacheSpace">Eq for blood_core.CacheSpace</code> <code id="blood_core-Eq_for_CheckoutGen">Eq for blood_core.CheckoutGen</code> <code id="blood_core-Eq_for_Conflict">Eq for blood_core.Conflict</code> <code id="blood_core-Eq_for_ContentDigest">std.Eq for blood_core.ContentDigest</code> <code id="blood_core-Eq_for_ContentHash">Eq for blood_core.ContentHash</code> <code id="blood_core-Eq_for_DefClash">Eq for blood_core.DefClash</code> <code id="blood_core-Eq_for_DefContent">Eq for blood_core.DefContent</code> <code id="blood_core-Eq_for_DefDraft">Eq for blood_core.DefDraft</code> <code id="blood_core-Eq_for_DefEntry">Eq for blood_core.DefEntry</code> <code id="blood_core-Eq_for_DefEvent">Eq for blood_core.DefEvent</code> <code id="blood_core-Eq_for_DefId">std.Eq for blood_core.DefId</code> <code id="blood_core-Eq_for_DefName">Eq for blood_core.DefName</code> <code id="blood_core-Eq_for_DomainDigest">Eq for blood_core.DomainDigest</code> <code id="blood_core-Eq_for_DraftId">Eq for blood_core.DraftId</code> <code id="blood_core-Eq_for_DraftTarget">Eq for blood_core.DraftTarget</code> <code id="blood_core-Eq_for_EditOp">Eq for blood_core.EditOp</code> <code id="blood_core-Eq_for_Facet">Eq for blood_core.Facet</code> <code id="blood_core-Eq_for_FileMode">Eq for blood_core.FileMode</code> <code id="blood_core-Eq_for_Gap">Eq for blood_core.Gap</code> <code id="blood_core-Eq_for_InputKey">std.Eq for blood_core.InputKey</code> <code id="blood_core-Eq_for_InputKind">std.Eq for blood_core.InputKind</code> <code id="blood_core-Eq_for_Output">Eq for blood_core.Output</code> <code id="blood_core-Eq_for_OutputKey">Eq for blood_core.OutputKey</code> <code id="blood_core-Eq_for_Parents">Eq for blood_core.Parents</code> <code id="blood_core-Eq_for_Phase">Eq for blood_core.Phase</code> <code id="blood_core-Eq_for_Presence">Eq for blood_core.Presence</code> <code id="blood_core-Eq_for_Probe">Eq for blood_core.Probe</code> <code id="blood_core-Eq_for_Product">Eq for blood_core.Product</code> <code id="blood_core-Eq_for_Projection">Eq for blood_core.Projection</code> <code id="blood_core-Eq_for_PublishFence">Eq for blood_core.PublishFence</code> <code id="blood_core-Eq_for_Read">Eq for blood_core.Read</code> <code id="blood_core-Eq_for_ReadFault">Eq for blood_core.ReadFault</code> <code id="blood_core-Eq_for_Selector">Eq for blood_core.Selector</code> <code id="blood_core-Eq_for_Snapshot">Eq for blood_core.Snapshot</code> <code id="blood_core-Eq_for_SnapshotId">Eq for blood_core.SnapshotId</code> <code id="blood_core-Eq_for_SourceFault">Eq for blood_core.SourceFault</code> <code id="blood_core-Eq_for_Stability">Eq for blood_core.Stability</code> <code id="blood_core-Eq_for_Subject">std.Eq for blood_core.Subject</code> <code id="blood_core-Eq_for_WorkspaceImage">Eq for blood_core.WorkspaceImage</code> <code id="blood_core-Eq_for_WorkspacePath">Eq for blood_core.WorkspacePath</code> <code id="blood_core-Hash_for_CacheSpace">Hash for blood_core.CacheSpace</code> <code id="blood_core-Hash_for_ContentDigest">std.Hash for blood_core.ContentDigest</code> <code id="blood_core-Hash_for_ContentHash">Hash for blood_core.ContentHash</code> <code id="blood_core-Hash_for_DefId">std.Hash for blood_core.DefId</code> <code id="blood_core-Hash_for_DefName">Hash for blood_core.DefName</code> <code id="blood_core-Hash_for_DomainDigest">Hash for blood_core.DomainDigest</code> <code id="blood_core-Hash_for_DraftId">Hash for blood_core.DraftId</code> <code id="blood_core-Hash_for_Facet">Hash for blood_core.Facet</code> <code id="blood_core-Hash_for_InputKey">Hash for blood_core.InputKey</code> <code id="blood_core-Hash_for_InputKind">std.Hash for blood_core.InputKind</code> <code id="blood_core-Hash_for_OutputKey">Hash for blood_core.OutputKey</code> <code id="blood_core-Hash_for_Phase">Hash for blood_core.Phase</code> <code id="blood_core-Hash_for_Presence">Hash for blood_core.Presence</code> <code id="blood_core-Hash_for_Probe">Hash for blood_core.Probe</code> <code id="blood_core-Hash_for_Product">Hash for blood_core.Product</code> <code id="blood_core-Hash_for_Read">Hash for blood_core.Read</code> <code id="blood_core-Hash_for_Selector">Hash for blood_core.Selector</code> <code id="blood_core-Hash_for_SnapshotId">Hash for blood_core.SnapshotId</code> <code id="blood_core-Hash_for_Subject">Hash for blood_core.Subject</code> <code id="blood_core-Hash_for_WorkspacePath">Hash for blood_core.WorkspacePath</code> <code id="blood_core-Ord_for_ContentDigest">Ord for blood_core.ContentDigest</code> <code id="blood_core-Ord_for_ContentHash">Ord for blood_core.ContentHash</code> <code id="blood_core-Ord_for_DefId">Ord for blood_core.DefId</code> <code id="blood_core-Ord_for_DefName">Ord for blood_core.DefName</code> <code id="blood_core-Ord_for_DraftId">Ord for blood_core.DraftId</code> <code id="blood_core-Ord_for_Facet">Ord for blood_core.Facet</code> <code id="blood_core-Ord_for_InputKind">Ord for blood_core.InputKind</code> <code id="blood_core-Ord_for_Phase">Ord for blood_core.Phase</code> <code id="blood_core-Ord_for_SnapshotId">Ord for blood_core.SnapshotId</code> <code id="blood_core-Ord_for_WorkspacePath">Ord for blood_core.WorkspacePath</code> <code id="blood_core-Pack_for_Answer">bind.Pack for blood_core.Answer</code> <code id="blood_core-Pack_for_AssetEntry">bind.Pack for blood_core.AssetEntry</code> <code id="blood_core-Pack_for_AssetKind">bind.Pack for blood_core.AssetKind</code> <code id="blood_core-Pack_for_AssetSpec">bind.Pack for blood_core.AssetSpec</code> <code id="blood_core-Pack_for_Birth">bind.Pack for blood_core.Birth</code> <code id="blood_core-Pack_for_CacheEntry">bind.Pack for blood_core.CacheEntry</code> <code id="blood_core-Pack_for_CacheSpace">bind.Pack for blood_core.CacheSpace</code> <code id="blood_core-Pack_for_CheckoutGen">bind.Pack for blood_core.CheckoutGen</code> <code id="blood_core-Pack_for_ContentDigest">bind.Pack for blood_core.ContentDigest</code> <code id="blood_core-Pack_for_ContentHash">bind.Pack for blood_core.ContentHash</code> <code id="blood_core-Pack_for_DefContent">bind.Pack for blood_core.DefContent</code> <code id="blood_core-Pack_for_DefDraft">bind.Pack for blood_core.DefDraft</code> <code id="blood_core-Pack_for_DefEntry">bind.Pack for blood_core.DefEntry</code> <code id="blood_core-Pack_for_DefEvent">bind.Pack for blood_core.DefEvent</code> <code id="blood_core-Pack_for_DefId">bind.Pack for blood_core.DefId</code> <code id="blood_core-Pack_for_DefName">bind.Pack for blood_core.DefName</code> <code id="blood_core-Pack_for_DomainDigest">bind.Pack for blood_core.DomainDigest</code> <code id="blood_core-Pack_for_DraftId">bind.Pack for blood_core.DraftId</code> <code id="blood_core-Pack_for_DraftTarget">bind.Pack for blood_core.DraftTarget</code> <code id="blood_core-Pack_for_EditOp">bind.Pack for blood_core.EditOp</code> <code id="blood_core-Pack_for_Facet">bind.Pack for blood_core.Facet</code> <code id="blood_core-Pack_for_FileMode">bind.Pack for blood_core.FileMode</code> <code id="blood_core-Pack_for_InputKey">bind.Pack for blood_core.InputKey</code> <code id="blood_core-Pack_for_InputKind">bind.Pack for blood_core.InputKind</code> <code id="blood_core-Pack_for_Output">bind.Pack for blood_core.Output</code> <code id="blood_core-Pack_for_OutputKey">bind.Pack for blood_core.OutputKey</code> <code id="blood_core-Pack_for_Parents">bind.Pack for blood_core.Parents</code> <code id="blood_core-Pack_for_Phase">bind.Pack for blood_core.Phase</code> <code id="blood_core-Pack_for_Presence">bind.Pack for blood_core.Presence</code> <code id="blood_core-Pack_for_Probe">bind.Pack for blood_core.Probe</code> <code id="blood_core-Pack_for_Product">bind.Pack for blood_core.Product</code> <code id="blood_core-Pack_for_Projection">bind.Pack for blood_core.Projection</code> <code id="blood_core-Pack_for_PublishFence">bind.Pack for blood_core.PublishFence</code> <code id="blood_core-Pack_for_Read">bind.Pack for blood_core.Read</code> <code id="blood_core-Pack_for_Selector">bind.Pack for blood_core.Selector</code> <code id="blood_core-Pack_for_Snapshot">bind.Pack for blood_core.Snapshot</code> <code id="blood_core-Pack_for_SnapshotId">bind.Pack for blood_core.SnapshotId</code> <code id="blood_core-Pack_for_Stability">bind.Pack for blood_core.Stability</code> <code id="blood_core-Pack_for_Subject">bind.Pack for blood_core.Subject</code> <code id="blood_core-Pack_for_WorkspaceImage">bind.Pack for blood_core.WorkspaceImage</code></p>


## Files

| File | Items |
|---|---|
| [pkg/core/assets.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/assets.blood) | 13 |
| [pkg/core/cache.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/cache.blood) | 8 |
| [pkg/core/identity.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/identity.blood) | 17 |
| [pkg/core/query.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/query.blood) | 25 |
| [pkg/core/snapshot.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/snapshot.blood) | 12 |
| [pkg/core/store.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/core/store.blood) | 23 |

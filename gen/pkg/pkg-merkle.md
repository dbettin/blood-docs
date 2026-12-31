---
title: merkle
description: Early. Merkle trees and inclusion proofs. 60 public items.
---

```sh
blood pkg add merkle
```

This page has the README from [pkg/merkle](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/merkle) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

> [!WARNING]
> **The Blood `pkg/merkle` package is early pre-alpha and unaudited. Do not use it in production.** APIs will change.

Reusable, domain-separated binary Merkle trees in pure Blood (`caps: []`, no FFI, zero `unsafe`).

Implements **RFC 6962 §2.1 / RFC 9162 §2.1** (Certificate Transparency Merkle Tree Hash and
inclusion audit paths) over SHA-256 (`HashAlg.Sha256`) and the same domain-separated binary tree
construction over 32-byte BLAKE3 (`HashAlg.Blake3`).

## Construction & Security Properties

Given an ordered sequence of `n` leaves `D = [d_0, d_1, ..., d_{n-1}]`:

- **Empty tree (`n = 0`):** `MTH({}) = H("")`
- **Single leaf (`n = 1`):** `MTH({d_0}) = H(0x00 || d_0)`
- **Multiple leaves (`n > 1`):** split at `k`, the largest power of two strictly less than `n`
  (`k < n <= 2k`), and compute:
  `MTH(D[0..n]) = H(0x01 || MTH(D[0..k]) || MTH(D[k..n]))`

Key invariants:

1. **Domain separation:** empty trees (0 bytes), leaf preimages (`0x00 || data`), and interior nodes
   (`0x01 || left || right`, 65 bytes) occupy disjoint preimage domains, preventing leaf/node
   second-preimage confusion.
2. **No duplicate-leaf malleability:** unpaired trailing subtrees are promoted rather than
   duplicated, so every tree size `n` has a unique canonical shape (`[A, B, C]` never collides with
   `[A, B, C, C]`).
3. **Strict, `TreeHead`-pinned verification:** every `Proof.verify*` method takes a committed
   `TreeHead { alg, tree_size, root }` and rejects empty trees, algorithm mismatches, `tree_size`
   mismatches, out-of-range leaf indices, truncated proofs, and trailing extra siblings before
   hashing interior nodes. Use `Proof.verify_at` (or `Proof.verify_leaf_hash_at`) to additionally
   pin `leaf_index` (important whenever duplicate leaf payloads can exist in a tree).
4. **Constant-time digest equality:** `Digest` implements `Eq` via `std.crypto.ct_eq_fixed`.
5. **Low-allocation hot paths:** leaf/node hashing, `RootHasher`, `root_from_leaf_hashes`, and
   `Proof.verify*` perform zero heap allocations; `Tree.from_leaf_hashes`, `Tree.from_strs`, and
   pre-sized `Builder.with_capacity` + `Builder.finish` build the full tree in one contiguous
   allocation.

## API

### Constants & Core Types

```blood show
pub const DIGEST_LEN: u64 = 32
pub const LEAF_PREFIX: u8 = 0x00
pub const NODE_PREFIX: u8 = 0x01
pub const MAX_PROOF_DEPTH: u64 = 64

@derive(Copy, Eq, Show)
pub enum HashAlg { Sha256, Blake3 }

@derive(Copy)
pub struct Digest { pub bytes: [u8; 32] } // Eq (constant-time), std.Show (lowercase hex)

@derive(Copy, Eq, Show)
pub struct TreeHead {
    pub alg: HashAlg,
    pub tree_size: u64,
    pub root: Digest,
}

@derive(Copy, Eq, Show)
pub enum Error {
    EmptyTree,
    IndexOutOfRange { index: u64, tree_size: u64 },
    InvalidProofLength { expected: u64, actual: u64 },
    AlgorithmMismatch { expected: HashAlg, actual: HashAlg },
    TreeSizeMismatch { expected: u64, actual: u64 },
    LeafIndexMismatch { expected: u64, actual: u64 },
    RootMismatch,
    InvalidDigestLength { actual: u64 },
    InvalidHex { at: u64 },
    MalformedEncoding { at: u64 },
}
```

### Digest & Domain-Separated Hashing

```blood show
pub fn Digest.zero() -> Digest
pub fn Digest.from_bytes(bytes: [u8]) -> Digest fails { Error }
pub fn Digest.from_hex(hex: str) -> Digest fails { Error }
pub fn Digest.to_hex(d: Digest) -> str

pub fn HashAlg.empty_root(alg: HashAlg) -> Digest
pub fn HashAlg.hash_leaf(alg: HashAlg, data: [u8]) -> Digest
pub fn HashAlg.hash_node(alg: HashAlg, left: Digest, right: Digest) -> Digest
pub fn expected_proof_len(leaf_index: u64, tree_size: u64) -> u64 fails { Error }
```

### Streaming Root Computation (fixed 2 KiB stack frontier, zero heap allocations)

```blood show
pub struct RootHasher {
    // private: a 64-slot power-of-two frontier
}

pub fn RootHasher.new(alg: HashAlg) -> RootHasher
pub fn RootHasher.alg(h: RootHasher) -> HashAlg
pub fn RootHasher.len(h: RootHasher) -> u64
pub fn RootHasher.is_empty(h: RootHasher) -> bool
pub fn RootHasher.reset(mut h: RootHasher)
pub fn RootHasher.push_leaf(mut h: RootHasher, data: [u8])
pub fn RootHasher.push_leaf_hash(mut h: RootHasher, leaf_hash: Digest)
pub fn RootHasher.root(h: RootHasher) -> Digest
pub fn RootHasher.head(h: RootHasher) -> TreeHead

pub fn root_from_leaf_hashes(alg: HashAlg, leaves: [Digest]) -> Digest
pub fn root_from_strs(alg: HashAlg, leaves: [str]) -> Digest
```

### Tree Construction & Inclusion Proof Generation

```blood show
pub struct Builder {
    // private: a flat leaf/node buffer
}

pub fn Builder.new(alg: HashAlg) -> Builder
pub fn Builder.with_capacity(alg: HashAlg, leaf_cap: u64) -> Builder
pub fn Builder.alg(b: Builder) -> HashAlg
pub fn Builder.len(b: Builder) -> u64
pub fn Builder.is_empty(b: Builder) -> bool
pub fn Builder.push_leaf(mut b: Builder, data: [u8])
pub fn Builder.push_leaf_hash(mut b: Builder, leaf_hash: Digest)
pub fn Builder.finish(move b: Builder) -> Tree

pub struct Tree {
    // private: all levels' digests in a single allocation
}

pub fn Tree.new(alg: HashAlg) -> Tree
pub fn Tree.from_leaf_hashes(alg: HashAlg, leaves: [Digest]) -> Tree
pub fn Tree.from_strs(alg: HashAlg, leaves: [str]) -> Tree
pub fn Tree.alg(t: Tree) -> HashAlg
pub fn Tree.len(t: Tree) -> u64
pub fn Tree.is_empty(t: Tree) -> bool
pub fn Tree.root(t: Tree) -> Digest
pub fn Tree.head(t: Tree) -> TreeHead
pub fn Tree.leaf_hash(t: Tree, index: u64) -> Digest fails { Error }
pub fn Tree.proof(t: Tree, index: u64) -> Proof fails { Error }
```

### Inclusion Proofs, Strict Verification & Wire Codec

```blood show
pub struct Proof {
    pub alg: HashAlg,
    pub leaf_index: u64,
    pub tree_size: u64,
    pub siblings: Vec<Digest>,
} // implements Eq

pub fn Proof.new(alg: HashAlg, leaf_index: u64, tree_size: u64, move siblings: Vec<Digest>) -> Proof
pub fn Proof.depth(p: Proof) -> u64
pub fn Proof.validate_shape(p: Proof) fails { Error }
pub fn Proof.compute_root(p: Proof, leaf_data: [u8]) -> Digest fails { Error }
pub fn Proof.compute_root_from_leaf_hash(p: Proof, leaf_hash: Digest) -> Digest fails { Error }
pub fn Proof.verify(p: Proof, head: TreeHead, leaf_data: [u8]) fails { Error }
pub fn Proof.verify_at(p: Proof, head: TreeHead, leaf_index: u64, leaf_data: [u8]) fails { Error }
pub fn Proof.verify_leaf_hash(p: Proof, head: TreeHead, leaf_hash: Digest) fails { Error }
pub fn Proof.verify_leaf_hash_at(p: Proof, head: TreeHead, leaf_index: u64, leaf_hash: Digest) fails { Error }
pub fn Proof.encode(p: Proof) -> Vec<u8> fails { Error }
pub fn Proof.decode(bytes: [u8]) -> Proof fails { Error }
```

#### Canonical Proof Wire Format (`Proof.encode` / `Proof.decode`)

All multi-byte integers are big-endian:

| Offset | Size | Field |
| --- | ---: | --- |
| `0` | 1 | Version (`0x01`) |
| `1` | 1 | Algorithm (`0x01` = `Sha256`, `0x02` = `Blake3`) |
| `2` | 8 | `leaf_index` (`u64` BE) |
| `10` | 8 | `tree_size` (`u64` BE) |
| `18` | 2 | `sibling_count` (`u16` BE, must be `<= 64` and equal `expected_proof_len(leaf_index, tree_size)`) |
| `20` | `32 * sibling_count` | Sibling digests from leaf level up to root |

`Proof.decode` rejects unknown version or algorithm tags, empty trees, out-of-range indices,
sibling counts above `MAX_PROOF_DEPTH` or not matching `expected_proof_len`, truncated buffers,
and any trailing bytes.

## Example

```blood show
let b: merkle.Builder = merkle.Builder.new(.Sha256)
b.push_leaf("record-0")
b.push_leaf("record-1")
b.push_leaf("record-2")
let tree: merkle.Tree = b.finish()

let head: merkle.TreeHead = tree.head()
let proof: merkle.Proof = tree.proof(1)?
let wire: Vec<u8> = proof.encode()?

// Strict verification on the verifier side:
let decoded: merkle.Proof = merkle.Proof.decode(wire.view_of())?
decoded.verify_at(head, 1, "record-1")?
```

## Verification

Run focused checks, tests, and lints in `pkg/merkle/`:

```sh
blood check pkg/merkle/
blood test pkg/merkle/
blood lint pkg/merkle/
```

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="merkle-Builder"><a class="ref-name" href="#merkle-Builder">merkle.Builder</a><a class="ref-of" href="#of-merkle-Builder">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/tree.blood#L181" target="_blank" rel="noopener" title="merkle.Builder on GitHub">pkg/merkle/tree.blood ↗</a></div>

```blood sig
pub struct merkle.Builder
```

Incremental builder that collects domain-separated leaf hashes and finishes into an
immutable `Tree`.

When created via `Builder.with_capacity`, reserves the exact flat storage for all levels
of a `leaf_cap`-leaf tree so `Builder.finish` performs zero reallocations when at most
`leaf_cap` leaves are pushed.

<div class="ref-members" id="of-merkle-Builder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="merkle-Builder-alg" data-of="merkle.Builder"><a class="ref-name" href="#merkle-Builder-alg">merkle.Builder.alg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/tree.blood#L202" target="_blank" rel="noopener" title="merkle.Builder.alg on GitHub">pkg/merkle/tree.blood ↗</a></div>

```blood sig
pub fn merkle.Builder.alg(b: Builder) -> HashAlg
```

Hash algorithm configured on `b`.

<div class="ref-item" id="merkle-Builder-finish" data-of="merkle.Builder"><a class="ref-name" href="#merkle-Builder-finish">merkle.Builder.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/tree.blood#L229" target="_blank" rel="noopener" title="merkle.Builder.finish on GitHub">pkg/merkle/tree.blood ↗</a></div>

```blood sig
pub fn merkle.Builder.finish(move b: Builder) -> Tree
```

Consumes `b` and builds the immutable binary Merkle `Tree`.

<div class="ref-item" id="merkle-Builder-is_empty" data-of="merkle.Builder"><a class="ref-name" href="#merkle-Builder-is_empty">merkle.Builder.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/tree.blood#L214" target="_blank" rel="noopener" title="merkle.Builder.is_empty on GitHub">pkg/merkle/tree.blood ↗</a></div>

```blood sig
pub fn merkle.Builder.is_empty(b: Builder) -> bool
```

Whether no leaves have been pushed yet.

<div class="ref-item" id="merkle-Builder-len" data-of="merkle.Builder"><a class="ref-name" href="#merkle-Builder-len">merkle.Builder.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/tree.blood#L208" target="_blank" rel="noopener" title="merkle.Builder.len on GitHub">pkg/merkle/tree.blood ↗</a></div>

```blood sig
pub fn merkle.Builder.len(b: Builder) -> u64
```

Number of leaves pushed so far.

<div class="ref-item" id="merkle-Builder-new" data-of="merkle.Builder"><a class="ref-name" href="#merkle-Builder-new">merkle.Builder.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/tree.blood#L187" target="_blank" rel="noopener" title="merkle.Builder.new on GitHub">pkg/merkle/tree.blood ↗</a></div>

```blood sig
pub fn merkle.Builder.new(alg: HashAlg) -> Builder
```

Starts an empty `Builder` for `alg`.

<div class="ref-item" id="merkle-Builder-push_leaf" data-of="merkle.Builder"><a class="ref-name" href="#merkle-Builder-push_leaf">merkle.Builder.push_leaf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/tree.blood#L219" target="_blank" rel="noopener" title="merkle.Builder.push_leaf on GitHub">pkg/merkle/tree.blood ↗</a></div>

```blood sig
pub fn merkle.Builder.push_leaf(mut b: Builder, data: [u8])
```

Hashes `data` with `b.alg.hash_leaf(data)` and appends it to `b`.

<div class="ref-item" id="merkle-Builder-push_leaf_hash" data-of="merkle.Builder"><a class="ref-name" href="#merkle-Builder-push_leaf_hash">merkle.Builder.push_leaf_hash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/tree.blood#L224" target="_blank" rel="noopener" title="merkle.Builder.push_leaf_hash on GitHub">pkg/merkle/tree.blood ↗</a></div>

```blood sig
pub fn merkle.Builder.push_leaf_hash(mut b: Builder, leaf_hash: Digest)
```

Appends an already domain-separated leaf digest (`alg.hash_leaf(data)`) to `b`.

<div class="ref-item" id="merkle-Builder-with_capacity" data-of="merkle.Builder"><a class="ref-name" href="#merkle-Builder-with_capacity">merkle.Builder.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/tree.blood#L193" target="_blank" rel="noopener" title="merkle.Builder.with_capacity on GitHub">pkg/merkle/tree.blood ↗</a></div>

```blood sig
pub fn merkle.Builder.with_capacity(alg: HashAlg, leaf_cap: u64) -> Builder
```

Starts a `Builder` pre-reserved for all levels of a tree with up to `leaf_cap` leaves,
avoiding reallocation in `Builder.finish`.

</div>

<div class="ref-item" id="merkle-Digest"><a class="ref-name" href="#merkle-Digest">merkle.Digest</a><a class="ref-of" href="#of-merkle-Digest">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/merkle.blood#L64" target="_blank" rel="noopener" title="merkle.Digest on GitHub">pkg/merkle/merkle.blood ↗</a></div>

```blood sig
pub struct merkle.Digest { bytes: [u8; 32] }
```

A 32-byte Merkle digest (leaf hash, interior node hash, or tree root).

Equality (`==`) compares all 32 bytes in constant time via `std.crypto.ct_eq_fixed`.

<div class="ref-members" id="of-merkle-Digest">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="merkle-Digest-from_bytes" data-of="merkle.Digest"><a class="ref-name" href="#merkle-Digest-from_bytes">merkle.Digest.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/merkle.blood#L127" target="_blank" rel="noopener" title="merkle.Digest.from_bytes on GitHub">pkg/merkle/merkle.blood ↗</a></div>

```blood sig
pub fn merkle.Digest.from_bytes(bytes: [u8]) -> Digest fails { Error }
```

Copies a 32-byte slice into a `Digest`, failing `Error.InvalidDigestLength` for any
other length.

<div class="ref-item" id="merkle-Digest-from_hex" data-of="merkle.Digest"><a class="ref-name" href="#merkle-Digest-from_hex">merkle.Digest.from_hex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/merkle.blood#L139" target="_blank" rel="noopener" title="merkle.Digest.from_hex on GitHub">pkg/merkle/merkle.blood ↗</a></div>

```blood sig
pub fn merkle.Digest.from_hex(hex: str) -> Digest fails { Error }
```

Parses a 64-character hexadecimal string (lower or upper case) into a `Digest`.

<div class="ref-item" id="merkle-Digest-to_hex" data-of="merkle.Digest"><a class="ref-name" href="#merkle-Digest-to_hex">merkle.Digest.to_hex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/merkle.blood#L152" target="_blank" rel="noopener" title="merkle.Digest.to_hex on GitHub">pkg/merkle/merkle.blood ↗</a></div>

```blood sig
pub fn merkle.Digest.to_hex(d: Digest) -> str
```

Formats `d` as 64 lowercase hexadecimal digits.

<div class="ref-item" id="merkle-Digest-zero" data-of="merkle.Digest"><a class="ref-name" href="#merkle-Digest-zero">merkle.Digest.zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/merkle.blood#L121" target="_blank" rel="noopener" title="merkle.Digest.zero on GitHub">pkg/merkle/merkle.blood ↗</a></div>

```blood sig
pub fn merkle.Digest.zero() -> Digest
```

Returns the all-zero 32-byte digest.

</div>

<div class="ref-item" id="merkle-Proof"><a class="ref-name" href="#merkle-Proof">merkle.Proof</a><a class="ref-of" href="#of-merkle-Proof">11 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/proof.blood#L29" target="_blank" rel="noopener" title="merkle.Proof on GitHub">pkg/merkle/proof.blood ↗</a></div>

```blood sig
pub struct merkle.Proof { alg: HashAlg, leaf_index: u64, tree_size: u64, siblings: std.Vec<Digest> }
```

An RFC 6962 / RFC 9162 inclusion proof (audit path) binding a single leaf at `leaf_index`
in a tree of `tree_size` leaves to its root under `alg`.

`siblings` stores sibling subtree digests from the leaf level up to the root. Every
verification routine validates `tree_size > 0`, `leaf_index < tree_size`, exact canonical
sibling length, and committed `TreeHead` metadata regardless of how the `Proof` value
was constructed.

<div class="ref-members" id="of-merkle-Proof">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="merkle-Proof-compute_root" data-of="merkle.Proof"><a class="ref-name" href="#merkle-Proof-compute_root">merkle.Proof.compute_root</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/proof.blood#L101" target="_blank" rel="noopener" title="merkle.Proof.compute_root on GitHub">pkg/merkle/proof.blood ↗</a></div>

```blood sig
pub fn merkle.Proof.compute_root(p: Proof, leaf_data: [u8]) -> Digest fails { Error }
```

Validates proof shape first, then hashes `leaf_data` with `p.alg.hash_leaf` and recomputes the
Merkle root implied by `p`.

<div class="ref-item" id="merkle-Proof-compute_root_from_leaf_hash" data-of="merkle.Proof"><a class="ref-name" href="#merkle-Proof-compute_root_from_leaf_hash">merkle.Proof.compute_root_from_leaf_hash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/proof.blood#L94" target="_blank" rel="noopener" title="merkle.Proof.compute_root_from_leaf_hash on GitHub">pkg/merkle/proof.blood ↗</a></div>

```blood sig
pub fn merkle.Proof.compute_root_from_leaf_hash(p: Proof, leaf_hash: Digest) -> Digest fails { Error }
```

Recomputes the Merkle root implied by `p` and a pre-hashed, domain-separated `leaf_hash`
(`p.alg.hash_leaf(leaf_data)`), following RFC 9162 §2.1.3.2 strictly.

Rejects empty trees, out-of-range leaf indices, truncated proofs, and proofs with trailing
extra siblings before hashing any interior nodes.

Callers must pass a domain-separated leaf digest computed by `HashAlg.hash_leaf`, never
raw unprefixed bytes or an interior node digest; prefer `Proof.compute_root` when raw
leaf bytes are available.

<div class="ref-item" id="merkle-Proof-decode" data-of="merkle.Proof"><a class="ref-name" href="#merkle-Proof-decode">merkle.Proof.decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/proof.blood#L224" target="_blank" rel="noopener" title="merkle.Proof.decode on GitHub">pkg/merkle/proof.blood ↗</a></div>

```blood sig
pub fn merkle.Proof.decode(bytes: [u8]) -> Proof fails { Error }
```

Strictly decodes a canonical binary-encoded `Proof`.

Rejects truncated buffers, unknown version or algorithm tags, sibling counts exceeding
`MAX_PROOF_DEPTH` or mismatching `expected_proof_len`, invalid `(leaf_index, tree_size)`,
and any trailing bytes.

<div class="ref-item" id="merkle-Proof-depth" data-of="merkle.Proof"><a class="ref-name" href="#merkle-Proof-depth">merkle.Proof.depth</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/proof.blood#L46" target="_blank" rel="noopener" title="merkle.Proof.depth on GitHub">pkg/merkle/proof.blood ↗</a></div>

```blood sig
pub fn merkle.Proof.depth(p: Proof) -> u64
```

Number of sibling digests carried by `p`.

<div class="ref-item" id="merkle-Proof-encode" data-of="merkle.Proof"><a class="ref-name" href="#merkle-Proof-encode">merkle.Proof.encode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/proof.blood#L197" target="_blank" rel="noopener" title="merkle.Proof.encode on GitHub">pkg/merkle/proof.blood ↗</a></div>

```blood sig
pub fn merkle.Proof.encode(p: Proof) -> Vec<u8> fails { Error }
```

Encodes `p` into its canonical binary wire format after validating its shape.

Wire layout (all integers big-endian):
`version: u8 (= 1) || alg: u8 (1 = Sha256, 2 = Blake3) || leaf_index: u64 || tree_size: u64 || sibling_count: u16 || siblings[sibling_count] (32 B each)`.

<div class="ref-item" id="merkle-Proof-new" data-of="merkle.Proof"><a class="ref-name" href="#merkle-Proof-new">merkle.Proof.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/proof.blood#L40" target="_blank" rel="noopener" title="merkle.Proof.new on GitHub">pkg/merkle/proof.blood ↗</a></div>

```blood sig
pub fn merkle.Proof.new(alg: HashAlg, leaf_index: u64, tree_size: u64, move siblings: Vec<Digest>) -> Proof
```

Constructs a `Proof` from its components.

Construction does not trust or skip checks; call `Proof.validate_shape` or a `verify*`
method to validate invariants.

<div class="ref-item" id="merkle-Proof-validate_shape" data-of="merkle.Proof"><a class="ref-name" href="#merkle-Proof-validate_shape">merkle.Proof.validate_shape</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/proof.blood#L52" target="_blank" rel="noopener" title="merkle.Proof.validate_shape on GitHub">pkg/merkle/proof.blood ↗</a></div>

```blood sig
pub fn merkle.Proof.validate_shape(p: Proof) fails { Error }
```

Validates structural invariants of `p` without hashing:
`tree_size > 0`, `leaf_index < tree_size`, and `siblings.len() == expected_proof_len(...)`.

<div class="ref-item" id="merkle-Proof-verify" data-of="merkle.Proof"><a class="ref-name" href="#merkle-Proof-verify">merkle.Proof.verify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/proof.blood#L133" target="_blank" rel="noopener" title="merkle.Proof.verify on GitHub">pkg/merkle/proof.blood ↗</a></div>

```blood sig
pub fn merkle.Proof.verify(p: Proof, head: TreeHead, leaf_data: [u8]) fails { Error }
```

Strictly verifies that `leaf_data` is included at `p.leaf_index` in the committed `head`.

Pins `head.alg`, `head.tree_size`, canonical proof depth, domain-separated leaf and node
hashing, and constant-time root equality (`Digest ==`). Use `Proof.verify_at` when the
caller also expects a specific `leaf_index`.

<div class="ref-item" id="merkle-Proof-verify_at" data-of="merkle.Proof"><a class="ref-name" href="#merkle-Proof-verify_at">merkle.Proof.verify_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/proof.blood#L145" target="_blank" rel="noopener" title="merkle.Proof.verify_at on GitHub">pkg/merkle/proof.blood ↗</a></div>

```blood sig
pub fn merkle.Proof.verify_at(p: Proof, head: TreeHead, leaf_index: u64, leaf_data: [u8]) fails { Error }
```

Strictly verifies that `leaf_data` is included at the pinned `leaf_index` in `head`.

Enforces every check of `Proof.verify` plus `leaf_index < head.tree_size` and
`p.leaf_index == leaf_index`.

<div class="ref-item" id="merkle-Proof-verify_leaf_hash" data-of="merkle.Proof"><a class="ref-name" href="#merkle-Proof-verify_leaf_hash">merkle.Proof.verify_leaf_hash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/proof.blood#L155" target="_blank" rel="noopener" title="merkle.Proof.verify_leaf_hash on GitHub">pkg/merkle/proof.blood ↗</a></div>

```blood sig
pub fn merkle.Proof.verify_leaf_hash(p: Proof, head: TreeHead, leaf_hash: Digest) fails { Error }
```

Strictly verifies that a pre-hashed, domain-separated `leaf_hash` (`head.alg.hash_leaf(data)`)
is included at `p.leaf_index` in the committed `head`.

<div class="ref-item" id="merkle-Proof-verify_leaf_hash_at" data-of="merkle.Proof"><a class="ref-name" href="#merkle-Proof-verify_leaf_hash_at">merkle.Proof.verify_leaf_hash_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/proof.blood#L165" target="_blank" rel="noopener" title="merkle.Proof.verify_leaf_hash_at on GitHub">pkg/merkle/proof.blood ↗</a></div>

```blood sig
pub fn merkle.Proof.verify_leaf_hash_at(p: Proof, head: TreeHead, leaf_index: u64, leaf_hash: Digest) fails { Error }
```

Strictly verifies that a pre-hashed, domain-separated `leaf_hash` (`head.alg.hash_leaf(data)`)
is included at the pinned `leaf_index` in `head`.

</div>

<div class="ref-item" id="merkle-RootHasher"><a class="ref-name" href="#merkle-RootHasher">merkle.RootHasher</a><a class="ref-of" href="#of-merkle-RootHasher">9 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/tree.blood#L19" target="_blank" rel="noopener" title="merkle.RootHasher on GitHub">pkg/merkle/tree.blood ↗</a></div>

```blood sig
pub struct merkle.RootHasher
```

Streaming, zero-allocation RFC 6962 / RFC 9162 Merkle root hasher.

Maintains the frontier of complete power-of-two subtrees on the stack (at most 64 digests,
supporting up to `2^64 - 1` leaves). Calling `RootHasher.root` or `RootHasher.head` is
non-destructive: callers may snapshot intermediate roots and continue pushing leaves.

<div class="ref-members" id="of-merkle-RootHasher">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="merkle-RootHasher-alg" data-of="merkle.RootHasher"><a class="ref-name" href="#merkle-RootHasher-alg">merkle.RootHasher.alg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/tree.blood#L36" target="_blank" rel="noopener" title="merkle.RootHasher.alg on GitHub">pkg/merkle/tree.blood ↗</a></div>

```blood sig
pub fn merkle.RootHasher.alg(h: RootHasher) -> HashAlg
```

Hash algorithm configured on `h`.

<div class="ref-item" id="merkle-RootHasher-head" data-of="merkle.RootHasher"><a class="ref-name" href="#merkle-RootHasher-head">merkle.RootHasher.head</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/tree.blood#L112" target="_blank" rel="noopener" title="merkle.RootHasher.head on GitHub">pkg/merkle/tree.blood ↗</a></div>

```blood sig
pub fn merkle.RootHasher.head(h: RootHasher) -> TreeHead
```

Snapshots the current committed `TreeHead` (`alg`, `tree_size`, `root`) without
modifying `h`.

<div class="ref-item" id="merkle-RootHasher-is_empty" data-of="merkle.RootHasher"><a class="ref-name" href="#merkle-RootHasher-is_empty">merkle.RootHasher.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/tree.blood#L48" target="_blank" rel="noopener" title="merkle.RootHasher.is_empty on GitHub">pkg/merkle/tree.blood ↗</a></div>

```blood sig
pub fn merkle.RootHasher.is_empty(h: RootHasher) -> bool
```

Whether no leaves have been absorbed yet.

<div class="ref-item" id="merkle-RootHasher-len" data-of="merkle.RootHasher"><a class="ref-name" href="#merkle-RootHasher-len">merkle.RootHasher.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/tree.blood#L42" target="_blank" rel="noopener" title="merkle.RootHasher.len on GitHub">pkg/merkle/tree.blood ↗</a></div>

```blood sig
pub fn merkle.RootHasher.len(h: RootHasher) -> u64
```

Number of leaves absorbed so far.

<div class="ref-item" id="merkle-RootHasher-new" data-of="merkle.RootHasher"><a class="ref-name" href="#merkle-RootHasher-new">merkle.RootHasher.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/tree.blood#L26" target="_blank" rel="noopener" title="merkle.RootHasher.new on GitHub">pkg/merkle/tree.blood ↗</a></div>

```blood sig
pub fn merkle.RootHasher.new(alg: HashAlg) -> RootHasher
```

Starts an empty streaming `RootHasher` for `alg`.

<div class="ref-item" id="merkle-RootHasher-push_leaf" data-of="merkle.RootHasher"><a class="ref-name" href="#merkle-RootHasher-push_leaf">merkle.RootHasher.push_leaf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/tree.blood#L78" target="_blank" rel="noopener" title="merkle.RootHasher.push_leaf on GitHub">pkg/merkle/tree.blood ↗</a></div>

```blood sig
pub fn merkle.RootHasher.push_leaf(mut h: RootHasher, data: [u8]) requires h.count < 0xffff_ffff_ffff_ffffu64
```

Hashes `data` with `h.alg.hash_leaf(data)` and appends it to `h`.

<div class="ref-item" id="merkle-RootHasher-push_leaf_hash" data-of="merkle.RootHasher"><a class="ref-name" href="#merkle-RootHasher-push_leaf_hash">merkle.RootHasher.push_leaf_hash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/tree.blood#L58" target="_blank" rel="noopener" title="merkle.RootHasher.push_leaf_hash on GitHub">pkg/merkle/tree.blood ↗</a></div>

```blood sig
pub fn merkle.RootHasher.push_leaf_hash(mut h: RootHasher, leaf_hash: Digest) requires h.count < 0xffff_ffff_ffff_ffffu64
```

Appends one pre-hashed, domain-separated leaf digest (`alg.hash_leaf(data)`) to `h`.

<div class="ref-item" id="merkle-RootHasher-reset" data-of="merkle.RootHasher"><a class="ref-name" href="#merkle-RootHasher-reset">merkle.RootHasher.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/tree.blood#L53" target="_blank" rel="noopener" title="merkle.RootHasher.reset on GitHub">pkg/merkle/tree.blood ↗</a></div>

```blood sig
pub fn merkle.RootHasher.reset(mut h: RootHasher)
```

Resets `h` to an empty tree while keeping its `HashAlg`.

<div class="ref-item" id="merkle-RootHasher-root" data-of="merkle.RootHasher"><a class="ref-name" href="#merkle-RootHasher-root">merkle.RootHasher.root</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/tree.blood#L86" target="_blank" rel="noopener" title="merkle.RootHasher.root on GitHub">pkg/merkle/tree.blood ↗</a></div>

```blood sig
pub fn merkle.RootHasher.root(h: RootHasher) -> Digest
```

Computes the current Merkle root without modifying `h`.

Returns `h.alg.empty_root()` when `h.len() == 0`.

</div>

<div class="ref-item" id="merkle-Tree"><a class="ref-name" href="#merkle-Tree">merkle.Tree</a><a class="ref-of" href="#of-merkle-Tree">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/tree.blood#L235" target="_blank" rel="noopener" title="merkle.Tree on GitHub">pkg/merkle/tree.blood ↗</a></div>

```blood sig
pub struct merkle.Tree
```

An immutable, single-allocation flat-storage binary Merkle tree supporting `O(1)` root,
head, and leaf-hash lookups and `O(log n)` zero-rehash inclusion proof generation.

<div class="ref-members" id="of-merkle-Tree">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="merkle-Tree-alg" data-of="merkle.Tree"><a class="ref-name" href="#merkle-Tree-alg">merkle.Tree.alg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/tree.blood#L323" target="_blank" rel="noopener" title="merkle.Tree.alg on GitHub">pkg/merkle/tree.blood ↗</a></div>

```blood sig
pub fn merkle.Tree.alg(t: Tree) -> HashAlg
```

Hash algorithm used to build `t`.

<div class="ref-item" id="merkle-Tree-from_leaf_hashes" data-of="merkle.Tree"><a class="ref-name" href="#merkle-Tree-from_leaf_hashes">merkle.Tree.from_leaf_hashes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/tree.blood#L252" target="_blank" rel="noopener" title="merkle.Tree.from_leaf_hashes on GitHub">pkg/merkle/tree.blood ↗</a></div>

```blood sig
pub fn merkle.Tree.from_leaf_hashes(alg: HashAlg, leaves: [Digest]) -> Tree
```

Builds a `Tree` from pre-hashed, domain-separated leaf digests (`alg.hash_leaf(data)`)
in a single heap allocation.

<div class="ref-item" id="merkle-Tree-from_strs" data-of="merkle.Tree"><a class="ref-name" href="#merkle-Tree-from_strs">merkle.Tree.from_strs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/tree.blood#L266" target="_blank" rel="noopener" title="merkle.Tree.from_strs on GitHub">pkg/merkle/tree.blood ↗</a></div>

```blood sig
pub fn merkle.Tree.from_strs(alg: HashAlg, leaves: [str]) -> Tree
```

Builds a `Tree` from UTF-8 string leaves, hashing each leaf with `alg.hash_leaf` in a
single heap allocation.

<div class="ref-item" id="merkle-Tree-head" data-of="merkle.Tree"><a class="ref-name" href="#merkle-Tree-head">merkle.Tree.head</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/tree.blood#L350" target="_blank" rel="noopener" title="merkle.Tree.head on GitHub">pkg/merkle/tree.blood ↗</a></div>

```blood sig
pub fn merkle.Tree.head(t: Tree) -> TreeHead
```

Returns the committed `TreeHead` (`alg`, `tree_size`, `root`) of `t`.

<div class="ref-item" id="merkle-Tree-is_empty" data-of="merkle.Tree"><a class="ref-name" href="#merkle-Tree-is_empty">merkle.Tree.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/tree.blood#L335" target="_blank" rel="noopener" title="merkle.Tree.is_empty on GitHub">pkg/merkle/tree.blood ↗</a></div>

```blood sig
pub fn merkle.Tree.is_empty(t: Tree) -> bool
```

Whether `t` contains zero leaves.

<div class="ref-item" id="merkle-Tree-leaf_hash" data-of="merkle.Tree"><a class="ref-name" href="#merkle-Tree-leaf_hash">merkle.Tree.leaf_hash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/tree.blood#L362" target="_blank" rel="noopener" title="merkle.Tree.leaf_hash on GitHub">pkg/merkle/tree.blood ↗</a></div>

```blood sig
pub fn merkle.Tree.leaf_hash(t: Tree, index: u64) -> Digest fails { Error }
```

Returns the domain-separated leaf digest at `index`.

Fails `Error.EmptyTree` when `t` is empty and `Error.IndexOutOfRange` when
`index >= t.len()`.

<div class="ref-item" id="merkle-Tree-len" data-of="merkle.Tree"><a class="ref-name" href="#merkle-Tree-len">merkle.Tree.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/tree.blood#L329" target="_blank" rel="noopener" title="merkle.Tree.len on GitHub">pkg/merkle/tree.blood ↗</a></div>

```blood sig
pub fn merkle.Tree.len(t: Tree) -> u64
```

Number of leaves in `t`.

<div class="ref-item" id="merkle-Tree-new" data-of="merkle.Tree"><a class="ref-name" href="#merkle-Tree-new">merkle.Tree.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/tree.blood#L242" target="_blank" rel="noopener" title="merkle.Tree.new on GitHub">pkg/merkle/tree.blood ↗</a></div>

```blood sig
pub fn merkle.Tree.new(alg: HashAlg) -> Tree
```

Constructs an empty `Tree` for `alg`.

<div class="ref-item" id="merkle-Tree-proof" data-of="merkle.Tree"><a class="ref-name" href="#merkle-Tree-proof">merkle.Tree.proof</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/tree.blood#L376" target="_blank" rel="noopener" title="merkle.Tree.proof on GitHub">pkg/merkle/tree.blood ↗</a></div>

```blood sig
pub fn merkle.Tree.proof(t: Tree, index: u64) -> Proof fails { Error }
```

Generates the canonical RFC 6962 / RFC 9162 inclusion proof for the leaf at `index`.

Fails `Error.EmptyTree` when `t` is empty and `Error.IndexOutOfRange` when
`index >= t.len()`.

<div class="ref-item" id="merkle-Tree-root" data-of="merkle.Tree"><a class="ref-name" href="#merkle-Tree-root">merkle.Tree.root</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/tree.blood#L341" target="_blank" rel="noopener" title="merkle.Tree.root on GitHub">pkg/merkle/tree.blood ↗</a></div>

```blood sig
pub fn merkle.Tree.root(t: Tree) -> Digest
```

Root digest of `t` (`alg.empty_root()` when `t` is empty).

</div>

<div class="ref-item" id="merkle-TreeHead"><a class="ref-name" href="#merkle-TreeHead">merkle.TreeHead</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/merkle.blood#L88" target="_blank" rel="noopener" title="merkle.TreeHead on GitHub">pkg/merkle/merkle.blood ↗</a></div>

```blood sig
pub struct merkle.TreeHead { alg: HashAlg, tree_size: u64, root: Digest }
```

A committed Merkle tree head pairing the hash algorithm, leaf count, and root digest.

Under RFC 6962 / RFC 9162, a root digest alone does not bind `tree_size` for leaves inside
a complete left power-of-two subtree, nor does it identify `alg`. Passing a trusted
`TreeHead` to `Proof.verify` ensures every verification pins `alg`, `tree_size`, and
`root` together.


## Enums

<div class="ref-item" id="merkle-Error"><a class="ref-name" href="#merkle-Error">merkle.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/merkle.blood#L96" target="_blank" rel="noopener" title="merkle.Error on GitHub">pkg/merkle/merkle.blood ↗</a></div>

```blood sig
pub enum merkle.Error { EmptyTree, IndexOutOfRange { index: u64, tree_size: u64 }, InvalidProofLength { expected: u64, actual: u64 }, AlgorithmMismatch { expected: HashAlg, actual: HashAlg }, TreeSizeMismatch { expected: u64, actual: u64 }, LeafIndexMismatch { expected: u64, actual: u64 }, RootMismatch, InvalidDigestLength { actual: u64 }, InvalidHex { at: u64 }, MalformedEncoding { at: u64 } }
```

Typed failure modes for Merkle operations, strict proof verification, and decoding.

- `EmptyTree`: Operation requires at least one leaf (`tree_size == 0`).
- `IndexOutOfRange { index: u64, tree_size: u64 }`: Leaf index is not within `0..tree_size`.
- `InvalidProofLength { expected: u64, actual: u64 }`: Proof sibling count does not equal the unique canonical depth for `(leaf_index, tree_size)`.
- `AlgorithmMismatch { expected: HashAlg, actual: HashAlg }`: Proof hash algorithm does not match the caller's expected `HashAlg`.
- `TreeSizeMismatch { expected: u64, actual: u64 }`: Proof's `tree_size` does not match the committed `TreeHead.tree_size`.
- `LeafIndexMismatch { expected: u64, actual: u64 }`: Proof's `leaf_index` does not match the caller's pinned `leaf_index`.
- `RootMismatch`: Recomputed Merkle root does not match the expected root digest.
- `InvalidDigestLength { actual: u64 }`: Raw digest slice length was not `DIGEST_LEN` (32 bytes).
- `InvalidHex { at: u64 }`: Hex-encoded digest was not 64 valid ASCII hexadecimal digits.
- `MalformedEncoding { at: u64 }`: Binary-encoded proof is truncated, has trailing bytes, or carries an invalid header field.

<div class="ref-item" id="merkle-HashAlg"><a class="ref-name" href="#merkle-HashAlg">merkle.HashAlg</a><a class="ref-of" href="#of-merkle-HashAlg">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/merkle.blood#L55" target="_blank" rel="noopener" title="merkle.HashAlg on GitHub">pkg/merkle/merkle.blood ↗</a></div>

```blood sig
pub enum merkle.HashAlg { Sha256, Blake3 }
```

Cryptographic hash algorithm paired with RFC 6962 / RFC 9162 domain separation.

- `Sha256` implements RFC 6962 §2.1 / RFC 9162 §2.1 verbatim.
- `Blake3` applies the same `0x00`/`0x01` domain-separated binary tree construction with
  32-byte BLAKE3.

<div class="ref-members" id="of-merkle-HashAlg">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="merkle-HashAlg-empty_root" data-of="merkle.HashAlg"><a class="ref-name" href="#merkle-HashAlg-empty_root">merkle.HashAlg.empty_root</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/merkle.blood#L158" target="_blank" rel="noopener" title="merkle.HashAlg.empty_root on GitHub">pkg/merkle/merkle.blood ↗</a></div>

```blood sig
pub fn merkle.HashAlg.empty_root(alg: HashAlg) -> Digest
```

Canonical root digest of an empty tree (`H("")`) under `alg`.

<div class="ref-item" id="merkle-HashAlg-hash_leaf" data-of="merkle.HashAlg"><a class="ref-name" href="#merkle-HashAlg-hash_leaf">merkle.HashAlg.hash_leaf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/merkle.blood#L296" target="_blank" rel="noopener" title="merkle.HashAlg.hash_leaf on GitHub">pkg/merkle/merkle.blood ↗</a></div>

```blood sig
pub fn merkle.HashAlg.hash_leaf(alg: HashAlg, data: [u8]) -> Digest
```

Domain-separated leaf hash: `H(0x00 || data)` under `alg`.

Uses a zero-allocation stack fast path for short leaves (`<= 127` bytes for SHA-256 and
`<= 1023` bytes for BLAKE3) to avoid initializing streaming hasher state, and falls back to
outlined streaming (SHA-256) or SIMD-aligned subtree composition (BLAKE3) for larger payloads.

<div class="ref-item" id="merkle-HashAlg-hash_node" data-of="merkle.HashAlg"><a class="ref-name" href="#merkle-HashAlg-hash_node">merkle.HashAlg.hash_node</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/merkle.blood#L327" target="_blank" rel="noopener" title="merkle.HashAlg.hash_node on GitHub">pkg/merkle/merkle.blood ↗</a></div>

```blood sig
pub fn merkle.HashAlg.hash_node(alg: HashAlg, left: Digest, right: Digest) -> Digest
```

Domain-separated interior node hash: `H(0x01 || left || right)` under `alg`.

Assembles the 65-byte preimage on the stack without heap allocation.

</div>


## Functions

<div class="ref-item" id="merkle-expected_proof_len"><a class="ref-name" href="#merkle-expected_proof_len">merkle.expected_proof_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/merkle.blood#L345" target="_blank" rel="noopener" title="merkle.expected_proof_len on GitHub">pkg/merkle/merkle.blood ↗</a></div>

```blood sig
pub fn merkle.expected_proof_len(leaf_index: u64, tree_size: u64) -> u64 fails { Error }
```

Unique canonical inclusion proof length (sibling count) for `leaf_index` in a tree of
`tree_size` leaves under RFC 6962 / RFC 9162.

Fails `Error.EmptyTree` when `tree_size == 0` and `Error.IndexOutOfRange` when
`leaf_index >= tree_size`.

<div class="ref-item" id="merkle-root_from_leaf_hashes"><a class="ref-name" href="#merkle-root_from_leaf_hashes">merkle.root_from_leaf_hashes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/tree.blood#L122" target="_blank" rel="noopener" title="merkle.root_from_leaf_hashes on GitHub">pkg/merkle/tree.blood ↗</a></div>

```blood sig
pub fn merkle.root_from_leaf_hashes(alg: HashAlg, leaves: [Digest]) -> Digest
```

Computes the Merkle root of pre-hashed, domain-separated leaf digests using a fixed 2 KiB
stack frontier and zero heap allocations.

<div class="ref-item" id="merkle-root_from_strs"><a class="ref-name" href="#merkle-root_from_strs">merkle.root_from_strs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/tree.blood#L142" target="_blank" rel="noopener" title="merkle.root_from_strs on GitHub">pkg/merkle/tree.blood ↗</a></div>

```blood sig
pub fn merkle.root_from_strs(alg: HashAlg, leaves: [str]) -> Digest
```

Computes the Merkle root of UTF-8 string leaves using a fixed 2 KiB stack frontier and zero
heap allocations.


## Constants

<div class="ref-item" id="merkle-DIGEST_LEN"><a class="ref-name" href="#merkle-DIGEST_LEN">merkle.DIGEST_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/merkle.blood#L21" target="_blank" rel="noopener" title="merkle.DIGEST_LEN on GitHub">pkg/merkle/merkle.blood ↗</a></div>

```blood sig
pub const merkle.DIGEST_LEN: u64
```

Byte length of every Merkle digest (SHA-256 and BLAKE3 both produce 32-byte digests).

<div class="ref-item" id="merkle-LEAF_PREFIX"><a class="ref-name" href="#merkle-LEAF_PREFIX">merkle.LEAF_PREFIX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/merkle.blood#L24" target="_blank" rel="noopener" title="merkle.LEAF_PREFIX on GitHub">pkg/merkle/merkle.blood ↗</a></div>

```blood sig
pub const merkle.LEAF_PREFIX: u8
```

Domain-separation prefix byte prepended to every leaf payload: `H(0x00 || leaf_data)`.

<div class="ref-item" id="merkle-MAX_PROOF_DEPTH"><a class="ref-name" href="#merkle-MAX_PROOF_DEPTH">merkle.MAX_PROOF_DEPTH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/merkle.blood#L31" target="_blank" rel="noopener" title="merkle.MAX_PROOF_DEPTH on GitHub">pkg/merkle/merkle.blood ↗</a></div>

```blood sig
pub const merkle.MAX_PROOF_DEPTH: u64
```

Maximum valid inclusion proof sibling count for any `u64` tree size (`tree_size <= 2^64 - 1`).

<div class="ref-item" id="merkle-NODE_PREFIX"><a class="ref-name" href="#merkle-NODE_PREFIX">merkle.NODE_PREFIX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/merkle.blood#L28" target="_blank" rel="noopener" title="merkle.NODE_PREFIX on GitHub">pkg/merkle/merkle.blood ↗</a></div>

```blood sig
pub const merkle.NODE_PREFIX: u8
```

Domain-separation prefix byte prepended to every interior node pair:
`H(0x01 || left || right)`.


## Trait implementations

<p class="ref-impls"><code id="merkle-Eq_for_Digest">std.Eq for merkle.Digest</code> <code id="merkle-Eq_for_Error">Eq for merkle.Error</code> <code id="merkle-Eq_for_HashAlg">Eq for merkle.HashAlg</code> <code id="merkle-Eq_for_Proof">Eq for merkle.Proof</code> <code id="merkle-Eq_for_TreeHead">Eq for merkle.TreeHead</code> <code id="merkle-Show_for_Digest">std.Show for merkle.Digest</code> <code id="merkle-Show_for_Error">Show for merkle.Error</code> <code id="merkle-Show_for_HashAlg">Show for merkle.HashAlg</code> <code id="merkle-Show_for_TreeHead">Show for merkle.TreeHead</code></p>


## Files

| File | Items |
|---|---|
| [pkg/merkle/merkle.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/merkle.blood) | 16 |
| [pkg/merkle/proof.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/proof.blood) | 12 |
| [pkg/merkle/tree.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/merkle/tree.blood) | 32 |

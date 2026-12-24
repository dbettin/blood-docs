---
title: trie
description: Early. Radix tries and IP routing tables. 143 public items.
---

```sh
blood pkg add trie
```

This page has the README from [pkg/trie](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/trie) at v0.0.21, then [every public item](#api). Its code samples are upstream's and weren't compiled for this site.

Arena-backed adaptive compressed radix/Patricia tries (`RadixMap<V>`, `RadixSet`) and 8-bit-stride IPv4/IPv6 CIDR routing tables (`Ipv4Table<V>`, `Ipv6Table<V>`, `IpTable<V>`) with exact, prefix, and longest-prefix lookup. Pure Blood: `caps: []`, no FFI, zero `unsafe`.

## Example

```blood show
let routes: trie.RadixMap<str> = trie.RadixMap.new()
routes.insert_str("/api/v1/", "v1-default")
routes.insert_str("/api/v1/users/", "users-service")
if routes.longest_prefix_str("/api/v1/users/42/profile") is .Some((matched_len, svc)) {
    // matched_len == 14, svc == "users-service"
}

let fib: trie.IpTable<u32> = trie.IpTable.new()
fib.insert(trie.IpNet.parse("0.0.0.0/0")?, 1u32)
fib.insert(trie.IpNet.parse("10.0.0.0/8")?, 10u32)
fib.insert(trie.IpNet.parse("2001:db8::/32")?, 60u32)
let next_hop: Option<view u32> = fib.longest_prefix_view(.V4(std.sys.Ipv4Addr.parse("10.42.0.1")?))
```

## API

### Radix trie

`RadixMap<V>`: `new`, `with_capacity`, `len`, `is_empty`, `clear`, `compact`; mutation `insert`, `insert_str`, `replace`, `replace_str`, `remove`, `remove_str`, `remove_prefix -> u64`; lookup `get_view`, `get_str`, `get_cloned`, `contains`, `contains_str`, `longest_prefix`, `longest_prefix_str`, `longest_prefix_cloned`, `for_each_prefixes_of`, `has_prefix`, `count_prefix`; scans `for_each`, `for_each_prefix`, `keys_with_prefix`, `entries_with_prefix_cloned`, `min_cloned`, `max_cloned`.

`RadixSet` wraps `RadixMap<()>`: `insert`, `insert_str`, `contains`, `contains_str`, `remove`, `remove_prefix`, `longest_prefix_len`, `has_prefix`, `count_prefix`, `for_each`, `for_each_prefix`.

Callback shapes: `RadixMap.for_each_prefixes_of` takes `(u64, V) -> () fails E`; `RadixMap.for_each` and `for_each_prefix` take `([u8], V) -> () fails E`; `RadixSet.for_each` and `for_each_prefix` take `([u8]) -> () fails E`; callbacks propagate `fails E`. `get_view` and `get_str` return `Option<view V>`, while `longest_prefix` and `longest_prefix_str` return `Option<(u64, view V)>` (matched byte length plus value view), without requiring `Clone`, `Default`, or `Storable` on `V`; cloned variants require `V: std.Clone`.

### CIDR and IP routing

`Error` variants: `InvalidPrefixLen { len: u8, max: u8 }`, `NonZeroHostBits`, `MalformedCidr { at: u64 }`.

`Ipv4Net` and `Ipv6Net` are canonical CIDR prefix types built on `std.sys.Ipv4Addr` / `Ipv6Addr`; `IpNet` wraps `.V4` / `.V6`. Constructors guarantee `prefix_len <= 32` / `<= 128` with masked host bits; `new_strict` / `parse_strict` reject non-zero host bits. Shared methods: `parse`, `parse_strict`, `prefix_len`, `contains`, `contains_net`, `overlaps`; `Ipv4Net` and `Ipv6Net` also provide `new`, `new_strict`, and `supernet`; `Ipv4Net` additionally provides `from_bits(bits, prefix_len)` and `mask`.

`Ipv4Table<V>`, `Ipv6Table<V>`, and `IpTable<V>`: `new`, `insert`, `replace`, `remove`, `get_view`, `contains`, `longest_prefix`, `longest_prefix_view`, `for_each`, `overlaps` (`Ipv4Table` and `Ipv6Table` also provide `for_each_matching`, `for_each_supernet`, and `for_each_subnet`). Table callbacks use `(Ipv4Net, V) -> () fails E` (or the matching IPv6/`IpNet` type). `longest_prefix` returns `Option<(Net, view V)>`; `longest_prefix_view` returns `Option<view V>`.

## Properties and limits

- `RadixMap` uses a flat arena of 32-byte `RadixNode` entries indexed by `u32` IDs with free-list recycling and no per-node heap allocations. Adaptive fanout uses `NodeLeaf`, `NodeOne`, inline `NodeTwo` / `NodeThree` (for `<= 8`-byte edge prefixes), `Node4`, SIMD `Node16` (`std.simd.u8x16`), `Node48`, and `Node256`, with shrink hysteresis (`36 / 12 / 3`).
- Edge prefixes up to 16 bytes are inline (`prefix_lo`, `prefix_hi`); longer prefixes live in `prefix_pool: buf<u8>` with disjoint ownership and compaction via `compact`. Values live in `values: buf<V>` with O(1) swap-remove via `val_owner`. Deletes re-compress Patricia chains by merging single-child non-value internal nodes without temporary heap buffers for `<= 256`-byte merges.
- `get_view`, `get_str`, `contains`, `longest_prefix`, `longest_prefix_str`, `has_prefix`, and `for_each_prefixes_of` allocate zero heap memory. `for_each` / `for_each_prefix` use a stack-only fast path for keys up to 128 bytes and depth up to 24, spilling transparently for deeper or longer keys.
- IP tables use 8-bit-stride compressed nodes. Sub-stride prefixes `/0..=/7` use a 256-bit `[u64; 4]` bitset with `[u8; 4]` popcount offsets and a 32-entry ancestor mask table; exact `/8` entries are parent-slot `fringe` entries and lone deeper routes are path-compressed `leaf` entries. `Ipv6Table` stores multi-octet skips in `skips: buf<Skip6>` and jumps to the first diverging byte; non-skipping hops compute the next octet speculatively. Depth 0 uses a 256-entry `root_children` array. Prefix/child lists share a bucketed `U32Slab` arena (`2..=256`, free-bucket reuse). `remove` collapses empty and single-child stride nodes.
- Tables are mutable single-owner structures, not persistent copy-on-write tries.
- Arena capacity is bounded to `2^24 - 1` skipped IPv6 internal nodes, `2^30 - 1` entries/nodes for `Ipv4Table` / `Ipv6Table`, and `2^32 - 1` for `RadixMap`.
- IPv6 path compression adds mutation overhead during splits and bottom-up delete promotion, trading churn cost for faster lookups on deep shared IPv6 host chains. `RadixMap`'s 32-byte arena and inline-prefix storage trade some memory for lookup speed.

## Verification

```sh
blood test pkg/trie/
```

## API

Generated with `blood map` and `blood show` from blood 0.0.21. Parameters borrow unless the signature says `mut` or `move`.

| File | Items |
|---|---|
| [pkg/trie/cidr.blood](#pkg-trie-cidr-blood) | 44 |
| [pkg/trie/radix_iter.blood](#pkg-trie-radix-iter-blood) | 26 |
| [pkg/trie/radix.blood](#pkg-trie-radix-blood) | 22 |
| [pkg/trie/route.blood](#pkg-trie-route-blood) | 50 |
| [pkg/trie/trie.blood](#pkg-trie-trie-blood) | 1 |

## pkg/trie/cidr.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="trie-Ipv4Net"><a class="ref-name" href="#trie-Ipv4Net">trie.Ipv4Net</a></div>

```blood sig
pub struct Ipv4Net
```

A canonical IPv4 CIDR prefix (`addr/prefix_len`, with `prefix_len <= 32` and host bits zeroed).

<div class="ref-item" id="trie-Ipv6Net"><a class="ref-name" href="#trie-Ipv6Net">trie.Ipv6Net</a></div>

```blood sig
pub struct Ipv6Net
```

A canonical IPv6 CIDR prefix (`addr/prefix_len`, with `prefix_len <= 128` and host bits zeroed).

<p class="ref-kind">Enums</p>

<div class="ref-item" id="trie-IpNet"><a class="ref-name" href="#trie-IpNet">trie.IpNet</a></div>

```blood sig
pub enum IpNet { V4 (Ipv4Net), V6 (Ipv6Net) }
```

An IPv4 or IPv6 CIDR prefix.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="trie-IpNet-contains"><a class="ref-name" href="#trie-IpNet-contains">trie.IpNet.contains</a></div>

```blood sig
pub fn IpNet.contains(n: IpNet, ip: std.sys.IpAddr) -> bool
```

Returns `true` when `ip` matches the address family and falls inside `n`.

<div class="ref-item" id="trie-IpNet-contains_net"><a class="ref-name" href="#trie-IpNet-contains_net">trie.IpNet.contains_net</a></div>

```blood sig
pub fn IpNet.contains_net(n: IpNet, other: IpNet) -> bool
```

Returns `true` when `n` and `other` have the same family and `n` contains `other`.

<div class="ref-item" id="trie-IpNet-family"><a class="ref-name" href="#trie-IpNet-family">trie.IpNet.family</a></div>

```blood sig
pub fn IpNet.family(n: IpNet) -> std.sys.IpFamily
```

Returns the address family of `n`.

<div class="ref-item" id="trie-IpNet-overlaps"><a class="ref-name" href="#trie-IpNet-overlaps">trie.IpNet.overlaps</a></div>

```blood sig
pub fn IpNet.overlaps(n: IpNet, other: IpNet) -> bool
```

Returns `true` when `n` and `other` share at least one address.

<div class="ref-item" id="trie-IpNet-parse"><a class="ref-name" href="#trie-IpNet-parse">trie.IpNet.parse</a></div>

```blood sig
pub fn IpNet.parse(s: str) -> IpNet fails { Error }
```

Parses an IPv4 or IPv6 CIDR string, masking host bits.

<div class="ref-item" id="trie-IpNet-parse_bytes"><a class="ref-name" href="#trie-IpNet-parse_bytes">trie.IpNet.parse_bytes</a></div>

```blood sig
pub fn IpNet.parse_bytes(bs: [u8]) -> IpNet fails { Error }
```

Parses an IPv4 or IPv6 CIDR byte slice, masking host bits.

<div class="ref-item" id="trie-IpNet-parse_strict"><a class="ref-name" href="#trie-IpNet-parse_strict">trie.IpNet.parse_strict</a></div>

```blood sig
pub fn IpNet.parse_strict(s: str) -> IpNet fails { Error }
```

Parses an IPv4 or IPv6 CIDR string, rejecting any non-zero host bits.

<div class="ref-item" id="trie-IpNet-prefix_len"><a class="ref-name" href="#trie-IpNet-prefix_len">trie.IpNet.prefix_len</a></div>

```blood sig
pub fn IpNet.prefix_len(n: IpNet) -> u8
```

Prefix length in bits (`0..=32` for IPv4, `0..=128` for IPv6).

<div class="ref-item" id="trie-IpNet-text"><a class="ref-name" href="#trie-IpNet-text">trie.IpNet.text</a></div>

```blood sig
pub fn IpNet.text(n: IpNet) -> str
```

Formats `n` in canonical CIDR text.

<div class="ref-item" id="trie-Ipv4Net-addr"><a class="ref-name" href="#trie-Ipv4Net-addr">trie.Ipv4Net.addr</a></div>

```blood sig
pub fn Ipv4Net.addr(n: Ipv4Net) -> std.sys.Ipv4Addr
```

Canonical network address (host bits are always zero).

<div class="ref-item" id="trie-Ipv4Net-broadcast"><a class="ref-name" href="#trie-Ipv4Net-broadcast">trie.Ipv4Net.broadcast</a></div>

```blood sig
pub fn Ipv4Net.broadcast(n: Ipv4Net) -> std.sys.Ipv4Addr
```

Broadcast (last) address in the subnet.

<div class="ref-item" id="trie-Ipv4Net-contains"><a class="ref-name" href="#trie-Ipv4Net-contains">trie.Ipv4Net.contains</a></div>

```blood sig
pub fn Ipv4Net.contains(n: Ipv4Net, ip: std.sys.Ipv4Addr) -> bool
```

Returns `true` when `ip` falls inside `n`.

<div class="ref-item" id="trie-Ipv4Net-contains_net"><a class="ref-name" href="#trie-Ipv4Net-contains_net">trie.Ipv4Net.contains_net</a></div>

```blood sig
pub fn Ipv4Net.contains_net(n: Ipv4Net, other: Ipv4Net) -> bool
```

Returns `true` when every address in `other` is contained in `n`.

<div class="ref-item" id="trie-Ipv4Net-default_route"><a class="ref-name" href="#trie-Ipv4Net-default_route">trie.Ipv4Net.default_route</a></div>

```blood sig
pub fn Ipv4Net.default_route() -> Ipv4Net
```

Returns the default IPv4 route `0.0.0.0/0`.

<div class="ref-item" id="trie-Ipv4Net-from_bits"><a class="ref-name" href="#trie-Ipv4Net-from_bits">trie.Ipv4Net.from_bits</a></div>

```blood sig
pub fn Ipv4Net.from_bits(bits: u32, prefix_len: u8) -> Ipv4Net fails { Error }
```

Constructs an `Ipv4Net` from a host-order `u32` (first octet in top byte), masking host bits.

<div class="ref-item" id="trie-Ipv4Net-host"><a class="ref-name" href="#trie-Ipv4Net-host">trie.Ipv4Net.host</a></div>

```blood sig
pub fn Ipv4Net.host(addr: std.sys.Ipv4Addr) -> Ipv4Net
```

Returns a `/32` host route for `addr`.

<div class="ref-item" id="trie-Ipv4Net-mask"><a class="ref-name" href="#trie-Ipv4Net-mask">trie.Ipv4Net.mask</a></div>

```blood sig
pub fn Ipv4Net.mask(n: Ipv4Net) -> u32
```

32-bit network mask with the top `prefix_len` bits set.

<div class="ref-item" id="trie-Ipv4Net-new"><a class="ref-name" href="#trie-Ipv4Net-new">trie.Ipv4Net.new</a></div>

```blood sig
pub fn Ipv4Net.new(addr: std.sys.Ipv4Addr, prefix_len: u8) -> Ipv4Net fails { Error }
```

Constructs an `Ipv4Net`, masking off host bits beyond `prefix_len`.

<div class="ref-item" id="trie-Ipv4Net-new_strict"><a class="ref-name" href="#trie-Ipv4Net-new_strict">trie.Ipv4Net.new_strict</a></div>

```blood sig
pub fn Ipv4Net.new_strict(addr: std.sys.Ipv4Addr, prefix_len: u8) -> Ipv4Net fails { Error }
```

Constructs an `Ipv4Net`, failing with `Error.NonZeroHostBits` if any bit beyond `prefix_len`
is set.

<div class="ref-item" id="trie-Ipv4Net-overlaps"><a class="ref-name" href="#trie-Ipv4Net-overlaps">trie.Ipv4Net.overlaps</a></div>

```blood sig
pub fn Ipv4Net.overlaps(n: Ipv4Net, other: Ipv4Net) -> bool
```

Returns `true` when `n` and `other` share at least one address.

<div class="ref-item" id="trie-Ipv4Net-parse"><a class="ref-name" href="#trie-Ipv4Net-parse">trie.Ipv4Net.parse</a></div>

```blood sig
pub fn Ipv4Net.parse(s: str) -> Ipv4Net fails { Error }
```

Parses an IPv4 CIDR string (`"10.0.0.0/8"`), masking host bits.

<div class="ref-item" id="trie-Ipv4Net-parse_bytes"><a class="ref-name" href="#trie-Ipv4Net-parse_bytes">trie.Ipv4Net.parse_bytes</a></div>

```blood sig
pub fn Ipv4Net.parse_bytes(bs: [u8]) -> Ipv4Net fails { Error }
```

Parses an IPv4 CIDR byte slice, masking host bits.

<div class="ref-item" id="trie-Ipv4Net-parse_strict"><a class="ref-name" href="#trie-Ipv4Net-parse_strict">trie.Ipv4Net.parse_strict</a></div>

```blood sig
pub fn Ipv4Net.parse_strict(s: str) -> Ipv4Net fails { Error }
```

Parses an IPv4 CIDR string, rejecting any non-zero host bits.

<div class="ref-item" id="trie-Ipv4Net-prefix_len"><a class="ref-name" href="#trie-Ipv4Net-prefix_len">trie.Ipv4Net.prefix_len</a></div>

```blood sig
pub fn Ipv4Net.prefix_len(n: Ipv4Net) -> u8
```

Prefix length in bits (`0..=32`).

<div class="ref-item" id="trie-Ipv4Net-supernet"><a class="ref-name" href="#trie-Ipv4Net-supernet">trie.Ipv4Net.supernet</a></div>

```blood sig
pub fn Ipv4Net.supernet(n: Ipv4Net, new_len: u8) -> Ipv4Net fails { Error }
```

Truncates `n` to a shorter (or equal) supernet of length `new_len`.

<div class="ref-item" id="trie-Ipv4Net-text"><a class="ref-name" href="#trie-Ipv4Net-text">trie.Ipv4Net.text</a></div>

```blood sig
pub fn Ipv4Net.text(n: Ipv4Net) -> str
```

Formats `n` as canonical `"a.b.c.d/len"`.

<div class="ref-item" id="trie-Ipv6Net-addr"><a class="ref-name" href="#trie-Ipv6Net-addr">trie.Ipv6Net.addr</a></div>

```blood sig
pub fn Ipv6Net.addr(n: Ipv6Net) -> std.sys.Ipv6Addr
```

Canonical network address (host bits are always zero).

<div class="ref-item" id="trie-Ipv6Net-contains"><a class="ref-name" href="#trie-Ipv6Net-contains">trie.Ipv6Net.contains</a></div>

```blood sig
pub fn Ipv6Net.contains(n: Ipv6Net, ip: std.sys.Ipv6Addr) -> bool
```

Returns `true` when `ip` falls inside `n`.

<div class="ref-item" id="trie-Ipv6Net-contains_net"><a class="ref-name" href="#trie-Ipv6Net-contains_net">trie.Ipv6Net.contains_net</a></div>

```blood sig
pub fn Ipv6Net.contains_net(n: Ipv6Net, other: Ipv6Net) -> bool
```

Returns `true` when every address in `other` is contained in `n`.

<div class="ref-item" id="trie-Ipv6Net-default_route"><a class="ref-name" href="#trie-Ipv6Net-default_route">trie.Ipv6Net.default_route</a></div>

```blood sig
pub fn Ipv6Net.default_route() -> Ipv6Net
```

Returns the default IPv6 route `::/0`.

<div class="ref-item" id="trie-Ipv6Net-host"><a class="ref-name" href="#trie-Ipv6Net-host">trie.Ipv6Net.host</a></div>

```blood sig
pub fn Ipv6Net.host(addr: std.sys.Ipv6Addr) -> Ipv6Net
```

Returns a `/128` host route for `addr`.

<div class="ref-item" id="trie-Ipv6Net-last_addr"><a class="ref-name" href="#trie-Ipv6Net-last_addr">trie.Ipv6Net.last_addr</a></div>

```blood sig
pub fn Ipv6Net.last_addr(n: Ipv6Net) -> std.sys.Ipv6Addr
```

Last address in the IPv6 subnet.

<div class="ref-item" id="trie-Ipv6Net-new"><a class="ref-name" href="#trie-Ipv6Net-new">trie.Ipv6Net.new</a></div>

```blood sig
pub fn Ipv6Net.new(addr: std.sys.Ipv6Addr, prefix_len: u8) -> Ipv6Net fails { Error }
```

Constructs an `Ipv6Net`, masking off host bits beyond `prefix_len`.

<div class="ref-item" id="trie-Ipv6Net-new_strict"><a class="ref-name" href="#trie-Ipv6Net-new_strict">trie.Ipv6Net.new_strict</a></div>

```blood sig
pub fn Ipv6Net.new_strict(addr: std.sys.Ipv6Addr, prefix_len: u8) -> Ipv6Net fails { Error }
```

Constructs an `Ipv6Net`, failing with `Error.NonZeroHostBits` if any bit beyond `prefix_len`
is set.

<div class="ref-item" id="trie-Ipv6Net-overlaps"><a class="ref-name" href="#trie-Ipv6Net-overlaps">trie.Ipv6Net.overlaps</a></div>

```blood sig
pub fn Ipv6Net.overlaps(n: Ipv6Net, other: Ipv6Net) -> bool
```

Returns `true` when `n` and `other` share at least one address.

<div class="ref-item" id="trie-Ipv6Net-parse"><a class="ref-name" href="#trie-Ipv6Net-parse">trie.Ipv6Net.parse</a></div>

```blood sig
pub fn Ipv6Net.parse(s: str) -> Ipv6Net fails { Error }
```

Parses an IPv6 CIDR string (`"2001:db8::/32"`), masking host bits.

<div class="ref-item" id="trie-Ipv6Net-parse_bytes"><a class="ref-name" href="#trie-Ipv6Net-parse_bytes">trie.Ipv6Net.parse_bytes</a></div>

```blood sig
pub fn Ipv6Net.parse_bytes(bs: [u8]) -> Ipv6Net fails { Error }
```

Parses an IPv6 CIDR byte slice, masking host bits.

<div class="ref-item" id="trie-Ipv6Net-parse_strict"><a class="ref-name" href="#trie-Ipv6Net-parse_strict">trie.Ipv6Net.parse_strict</a></div>

```blood sig
pub fn Ipv6Net.parse_strict(s: str) -> Ipv6Net fails { Error }
```

Parses an IPv6 CIDR string, rejecting any non-zero host bits.

<div class="ref-item" id="trie-Ipv6Net-prefix_len"><a class="ref-name" href="#trie-Ipv6Net-prefix_len">trie.Ipv6Net.prefix_len</a></div>

```blood sig
pub fn Ipv6Net.prefix_len(n: Ipv6Net) -> u8
```

Prefix length in bits (`0..=128`).

<div class="ref-item" id="trie-Ipv6Net-supernet"><a class="ref-name" href="#trie-Ipv6Net-supernet">trie.Ipv6Net.supernet</a></div>

```blood sig
pub fn Ipv6Net.supernet(n: Ipv6Net, new_len: u8) -> Ipv6Net fails { Error }
```

Truncates `n` to a shorter (or equal) supernet of length `new_len`.

<div class="ref-item" id="trie-Ipv6Net-text"><a class="ref-name" href="#trie-Ipv6Net-text">trie.Ipv6Net.text</a></div>

```blood sig
pub fn Ipv6Net.text(n: Ipv6Net) -> str
```

Formats `n` as canonical RFC 5952 `"addr/len"`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="trie-Eq_for_IpNet">Eq for trie.IpNet</code> <code id="trie-Eq_for_Ipv4Net">Eq for trie.Ipv4Net</code> <code id="trie-Eq_for_Ipv6Net">Eq for trie.Ipv6Net</code> <code id="trie-Hash_for_IpNet">Hash for trie.IpNet</code> <code id="trie-Hash_for_Ipv4Net">Hash for trie.Ipv4Net</code> <code id="trie-Hash_for_Ipv6Net">Hash for trie.Ipv6Net</code> <code id="trie-Ord_for_IpNet">Ord for trie.IpNet</code> <code id="trie-Ord_for_Ipv4Net">Ord for trie.Ipv4Net</code> <code id="trie-Ord_for_Ipv6Net">Ord for trie.Ipv6Net</code> <code id="trie-Show_for_IpNet">std.Show for trie.IpNet</code> <code id="trie-Show_for_Ipv4Net">std.Show for trie.Ipv4Net</code> <code id="trie-Show_for_Ipv6Net">std.Show for trie.Ipv6Net</code></p>


## pkg/trie/radix_iter.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="trie-RadixSet"><a class="ref-name" href="#trie-RadixSet">trie.RadixSet</a></div>

```blood sig
pub struct RadixSet
```

An adaptive compressed byte radix set backed by [`trie.RadixMap`](pkg-trie.html#trie-RadixMap).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="trie-RadixMap-count_prefix"><a class="ref-name" href="#trie-RadixMap-count_prefix">trie.RadixMap.count_prefix</a></div>

```blood sig
pub fn RadixMap.count_prefix<V>(m: RadixMap<V>, prefix: [u8]) -> u64
```

Counts entries in `m` whose key starts with `prefix`.

<div class="ref-item" id="trie-RadixMap-entries_with_prefix_cloned"><a class="ref-name" href="#trie-RadixMap-entries_with_prefix_cloned">trie.RadixMap.entries_with_prefix_cloned</a></div>

```blood sig
pub fn RadixMap.entries_with_prefix_cloned<V: std.Clone>(m: RadixMap<V>, prefix: [u8]) -> Vec<(Vec<u8>, V)>
```

Collects owned copies of all `(key, value)` pairs starting with `prefix` in lexicographic order.

<div class="ref-item" id="trie-RadixMap-for_each"><a class="ref-name" href="#trie-RadixMap-for_each">trie.RadixMap.for_each</a></div>

```blood sig
pub fn RadixMap.for_each<V>(m: RadixMap<V>, f: |[u8], V| -> () fails E) fails E
```

Visits every `(key, value)` entry in `m` in ascending unsigned lexicographic byte order.
Performs zero heap allocations when keys are `<= 128` bytes and trie depth is `<= 24`.

<div class="ref-item" id="trie-RadixMap-for_each_prefix"><a class="ref-name" href="#trie-RadixMap-for_each_prefix">trie.RadixMap.for_each_prefix</a></div>

```blood sig
pub fn RadixMap.for_each_prefix<V>(m: RadixMap<V>, prefix: [u8], f: |[u8], V| -> () fails E) fails E
```

Visits every `(key, value)` entry whose key starts with `prefix` in ascending lexicographic
byte order. Performs zero heap allocations when matched keys are `<= 128` bytes and subtree
depth is `<= 24`.

<div class="ref-item" id="trie-RadixMap-has_prefix"><a class="ref-name" href="#trie-RadixMap-has_prefix">trie.RadixMap.has_prefix</a></div>

```blood sig
pub fn RadixMap.has_prefix<V>(m: RadixMap<V>, prefix: [u8]) -> bool
```

Returns `true` if any key in `m` begins with `prefix`. Zero heap allocations.

<div class="ref-item" id="trie-RadixMap-keys_with_prefix"><a class="ref-name" href="#trie-RadixMap-keys_with_prefix">trie.RadixMap.keys_with_prefix</a></div>

```blood sig
pub fn RadixMap.keys_with_prefix<V>(m: RadixMap<V>, prefix: [u8]) -> Vec<Vec<u8>>
```

Collects owned copies of all keys starting with `prefix` in lexicographic order.

<div class="ref-item" id="trie-RadixMap-max_cloned"><a class="ref-name" href="#trie-RadixMap-max_cloned">trie.RadixMap.max_cloned</a></div>

```blood sig
pub fn RadixMap.max_cloned<V: std.Clone>(m: RadixMap<V>) -> Option<(Vec<u8>, V)>
```

Returns the lexicographically largest `(key, value)` pair, or `.None` if empty.

<div class="ref-item" id="trie-RadixMap-min_cloned"><a class="ref-name" href="#trie-RadixMap-min_cloned">trie.RadixMap.min_cloned</a></div>

```blood sig
pub fn RadixMap.min_cloned<V: std.Clone>(m: RadixMap<V>) -> Option<(Vec<u8>, V)>
```

Returns the lexicographically smallest `(key, value)` pair, or `.None` if empty.

<div class="ref-item" id="trie-RadixMap-remove_prefix"><a class="ref-name" href="#trie-RadixMap-remove_prefix">trie.RadixMap.remove_prefix</a></div>

```blood sig
pub fn RadixMap.remove_prefix<V>(mut m: RadixMap<V>, prefix: [u8]) -> u64
```

Removes every entry whose key starts with `prefix`, returning the count removed.

<div class="ref-item" id="trie-RadixSet-clear"><a class="ref-name" href="#trie-RadixSet-clear">trie.RadixSet.clear</a></div>

```blood sig
pub fn RadixSet.clear(mut s: RadixSet)
```

<div class="ref-item" id="trie-RadixSet-contains"><a class="ref-name" href="#trie-RadixSet-contains">trie.RadixSet.contains</a></div>

```blood sig
pub fn RadixSet.contains(s: RadixSet, key: [u8]) -> bool
```

<div class="ref-item" id="trie-RadixSet-contains_str"><a class="ref-name" href="#trie-RadixSet-contains_str">trie.RadixSet.contains_str</a></div>

```blood sig
pub fn RadixSet.contains_str(s: RadixSet, key: str) -> bool
```

<div class="ref-item" id="trie-RadixSet-count_prefix"><a class="ref-name" href="#trie-RadixSet-count_prefix">trie.RadixSet.count_prefix</a></div>

```blood sig
pub fn RadixSet.count_prefix(s: RadixSet, prefix: [u8]) -> u64
```

<div class="ref-item" id="trie-RadixSet-for_each"><a class="ref-name" href="#trie-RadixSet-for_each">trie.RadixSet.for_each</a></div>

```blood sig
pub fn RadixSet.for_each(s: RadixSet, f: |[u8]| -> () fails E) fails E
```

<div class="ref-item" id="trie-RadixSet-for_each_prefix"><a class="ref-name" href="#trie-RadixSet-for_each_prefix">trie.RadixSet.for_each_prefix</a></div>

```blood sig
pub fn RadixSet.for_each_prefix(s: RadixSet, prefix: [u8], f: |[u8]| -> () fails E) fails E
```

<div class="ref-item" id="trie-RadixSet-has_prefix"><a class="ref-name" href="#trie-RadixSet-has_prefix">trie.RadixSet.has_prefix</a></div>

```blood sig
pub fn RadixSet.has_prefix(s: RadixSet, prefix: [u8]) -> bool
```

<div class="ref-item" id="trie-RadixSet-insert"><a class="ref-name" href="#trie-RadixSet-insert">trie.RadixSet.insert</a></div>

```blood sig
pub fn RadixSet.insert(mut s: RadixSet, key: [u8]) -> bool
```

<div class="ref-item" id="trie-RadixSet-insert_str"><a class="ref-name" href="#trie-RadixSet-insert_str">trie.RadixSet.insert_str</a></div>

```blood sig
pub fn RadixSet.insert_str(mut s: RadixSet, key: str) -> bool
```

<div class="ref-item" id="trie-RadixSet-is_empty"><a class="ref-name" href="#trie-RadixSet-is_empty">trie.RadixSet.is_empty</a></div>

```blood sig
pub fn RadixSet.is_empty(s: RadixSet) -> bool
```

<div class="ref-item" id="trie-RadixSet-len"><a class="ref-name" href="#trie-RadixSet-len">trie.RadixSet.len</a></div>

```blood sig
pub fn RadixSet.len(s: RadixSet) -> u64
```

<div class="ref-item" id="trie-RadixSet-longest_prefix_len"><a class="ref-name" href="#trie-RadixSet-longest_prefix_len">trie.RadixSet.longest_prefix_len</a></div>

```blood sig
pub fn RadixSet.longest_prefix_len(s: RadixSet, key: [u8]) -> Option<u64>
```

<div class="ref-item" id="trie-RadixSet-new"><a class="ref-name" href="#trie-RadixSet-new">trie.RadixSet.new</a></div>

```blood sig
pub fn RadixSet.new() -> RadixSet
```

<div class="ref-item" id="trie-RadixSet-remove"><a class="ref-name" href="#trie-RadixSet-remove">trie.RadixSet.remove</a></div>

```blood sig
pub fn RadixSet.remove(mut s: RadixSet, key: [u8]) -> bool
```

<div class="ref-item" id="trie-RadixSet-remove_prefix"><a class="ref-name" href="#trie-RadixSet-remove_prefix">trie.RadixSet.remove_prefix</a></div>

```blood sig
pub fn RadixSet.remove_prefix(mut s: RadixSet, prefix: [u8]) -> u64
```

<div class="ref-item" id="trie-RadixSet-with_capacity"><a class="ref-name" href="#trie-RadixSet-with_capacity">trie.RadixSet.with_capacity</a></div>

```blood sig
pub fn RadixSet.with_capacity(cap: u64) -> RadixSet
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="trie-Default_for_RadixMap">impl&lt;V> std.Default for trie.RadixMap&lt;V></code> <code id="trie-Default_for_RadixSet">std.Default for trie.RadixSet</code></p>


## pkg/trie/radix.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="trie-RadixMap"><a class="ref-name" href="#trie-RadixMap">trie.RadixMap</a></div>

```blood sig
pub struct RadixMap<V>
```

An adaptive compressed byte radix/Patricia trie mapping arbitrary `[u8]` keys to `V`.

Exact lookup (`get_view`, `get_str`), longest-prefix lookup (`longest_prefix`,
`longest_prefix_str`), ancestor scans (`for_each_prefixes_of`), and stack-bounded
`for_each` / `for_each_prefix` traversals perform zero heap allocations and require no
`Clone`, `Default`, or `Storable` bound on `V`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="trie-RadixMap-clear"><a class="ref-name" href="#trie-RadixMap-clear">trie.RadixMap.clear</a></div>

```blood sig
pub fn RadixMap.clear<V>(mut m: RadixMap<V>)
```

Removes all entries while retaining backing arena capacity.

<div class="ref-item" id="trie-RadixMap-compact"><a class="ref-name" href="#trie-RadixMap-compact">trie.RadixMap.compact</a></div>

```blood sig
pub fn RadixMap.compact<V>(mut m: RadixMap<V>)
```

Compacts dead bytes from the out-of-line prefix pool. Called automatically under heavy churn.

<div class="ref-item" id="trie-RadixMap-contains"><a class="ref-name" href="#trie-RadixMap-contains">trie.RadixMap.contains</a></div>

```blood sig
pub fn RadixMap.contains<V>(m: RadixMap<V>, key: [u8]) -> bool
```

Returns `true` if `key` is present in `m`. Zero heap allocations.

<div class="ref-item" id="trie-RadixMap-contains_str"><a class="ref-name" href="#trie-RadixMap-contains_str">trie.RadixMap.contains_str</a></div>

```blood sig
pub fn RadixMap.contains_str<V>(m: RadixMap<V>, key: str) -> bool
```

Returns `true` if UTF-8 string `key` is present in `m`. Zero heap allocations.

<div class="ref-item" id="trie-RadixMap-for_each_prefixes_of"><a class="ref-name" href="#trie-RadixMap-for_each_prefixes_of">trie.RadixMap.for_each_prefixes_of</a></div>

```blood sig
pub fn RadixMap.for_each_prefixes_of<V>(m: RadixMap<V>, key: [u8], f: |u64, V| -> () fails E) fails E
```

Calls `f(prefix_len, value)` for every stored prefix of `key` in shortest-to-longest order,
with zero heap allocations.

<div class="ref-item" id="trie-RadixMap-get_cloned"><a class="ref-name" href="#trie-RadixMap-get_cloned">trie.RadixMap.get_cloned</a></div>

```blood sig
pub fn RadixMap.get_cloned<V: std.Clone>(m: RadixMap<V>, key: [u8]) -> Option<V>
```

Returns a cloned copy of the value stored at `key`, or `.None` if absent.

<div class="ref-item" id="trie-RadixMap-get_str"><a class="ref-name" href="#trie-RadixMap-get_str">trie.RadixMap.get_str</a></div>

```blood sig
pub fn RadixMap.get_str<V>(m: RadixMap<V>, key: str) -> Option<view V>
```

Borrows the value stored at UTF-8 string `key`, or `.None` if absent. Zero heap allocations.

<div class="ref-item" id="trie-RadixMap-get_view"><a class="ref-name" href="#trie-RadixMap-get_view">trie.RadixMap.get_view</a></div>

```blood sig
pub fn RadixMap.get_view<V>(m: RadixMap<V>, key: [u8]) -> Option<view V>
```

Borrows the value stored at `key`, or `.None` if absent. Zero heap allocations.

<div class="ref-item" id="trie-RadixMap-insert"><a class="ref-name" href="#trie-RadixMap-insert">trie.RadixMap.insert</a></div>

```blood sig
pub fn RadixMap.insert<V>(mut m: RadixMap<V>, key: [u8], move val: V)
```

Inserts `(key, val)` into `m`, overwriting any previous value for `key`.

<div class="ref-item" id="trie-RadixMap-insert_str"><a class="ref-name" href="#trie-RadixMap-insert_str">trie.RadixMap.insert_str</a></div>

```blood sig
pub fn RadixMap.insert_str<V>(mut m: RadixMap<V>, key: str, move val: V)
```

Inserts UTF-8 string `(key, val)` into `m`, overwriting any previous value for `key`.

<div class="ref-item" id="trie-RadixMap-is_empty"><a class="ref-name" href="#trie-RadixMap-is_empty">trie.RadixMap.is_empty</a></div>

```blood sig
pub fn RadixMap.is_empty<V>(m: RadixMap<V>) -> bool
```

Returns `true` when `m` holds zero entries.

<div class="ref-item" id="trie-RadixMap-len"><a class="ref-name" href="#trie-RadixMap-len">trie.RadixMap.len</a></div>

```blood sig
pub fn RadixMap.len<V>(m: RadixMap<V>) -> u64
```

Number of key-value entries stored in `m`.

<div class="ref-item" id="trie-RadixMap-longest_prefix"><a class="ref-name" href="#trie-RadixMap-longest_prefix">trie.RadixMap.longest_prefix</a></div>

```blood sig
pub fn RadixMap.longest_prefix<V>(m: RadixMap<V>, key: [u8]) -> Option<(u64, view V)>
```

Finds the longest key in `m` that is a byte prefix of `key`, returning
`.Some((matched_len, value_view))` with zero heap allocations.

<div class="ref-item" id="trie-RadixMap-longest_prefix_cloned"><a class="ref-name" href="#trie-RadixMap-longest_prefix_cloned">trie.RadixMap.longest_prefix_cloned</a></div>

```blood sig
pub fn RadixMap.longest_prefix_cloned<V: std.Clone>(m: RadixMap<V>, key: [u8]) -> Option<(u64, V)>
```

Finds the longest key in `m` that is a byte prefix of `key`, returning a cloned value.

<div class="ref-item" id="trie-RadixMap-longest_prefix_str"><a class="ref-name" href="#trie-RadixMap-longest_prefix_str">trie.RadixMap.longest_prefix_str</a></div>

```blood sig
pub fn RadixMap.longest_prefix_str<V>(m: RadixMap<V>, key: str) -> Option<(u64, view V)>
```

Finds the longest key in `m` that is a byte prefix of `key`, returning
`.Some((matched_len, value_view))` with zero heap allocations.

<div class="ref-item" id="trie-RadixMap-new"><a class="ref-name" href="#trie-RadixMap-new">trie.RadixMap.new</a></div>

```blood sig
pub fn RadixMap.new<V>() -> RadixMap<V>
```

Creates an empty `RadixMap`. Allocates nothing until the first insert.

<div class="ref-item" id="trie-RadixMap-remove"><a class="ref-name" href="#trie-RadixMap-remove">trie.RadixMap.remove</a></div>

```blood sig
pub fn RadixMap.remove<V>(mut m: RadixMap<V>, key: [u8]) -> Option<V>
```

Removes `key` from `m` and returns its stored value, re-compressing affected paths.

<div class="ref-item" id="trie-RadixMap-remove_str"><a class="ref-name" href="#trie-RadixMap-remove_str">trie.RadixMap.remove_str</a></div>

```blood sig
pub fn RadixMap.remove_str<V>(mut m: RadixMap<V>, key: str) -> Option<V>
```

Removes UTF-8 string `key` from `m` and returns its stored value.

<div class="ref-item" id="trie-RadixMap-replace"><a class="ref-name" href="#trie-RadixMap-replace">trie.RadixMap.replace</a></div>

```blood sig
pub fn RadixMap.replace<V>(mut m: RadixMap<V>, key: [u8], move val: V) -> Option<V>
```

Inserts `(key, value)` into `m`, returning the previous value if `key` already existed.

<div class="ref-item" id="trie-RadixMap-replace_str"><a class="ref-name" href="#trie-RadixMap-replace_str">trie.RadixMap.replace_str</a></div>

```blood sig
pub fn RadixMap.replace_str<V>(mut m: RadixMap<V>, key: str, move val: V) -> Option<V>
```

Inserts UTF-8 string `(key, val)` into `m`, returning any previous value for `key`.

<div class="ref-item" id="trie-RadixMap-with_capacity"><a class="ref-name" href="#trie-RadixMap-with_capacity">trie.RadixMap.with_capacity</a></div>

```blood sig
pub fn RadixMap.with_capacity<V>(cap: u64) -> RadixMap<V>
```

Creates an empty `RadixMap` pre-sized for approximately `cap` keys.


## pkg/trie/route.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="trie-IpTable"><a class="ref-name" href="#trie-IpTable">trie.IpTable</a></div>

```blood sig
pub struct IpTable<V>
```

A dual-stack IPv4/IPv6 CIDR routing table backed by independent [`trie.Ipv4Table`](pkg-trie.html#trie-Ipv4Table) and
[`trie.Ipv6Table`](pkg-trie.html#trie-Ipv6Table) tries.

<div class="ref-item" id="trie-Ipv4Table"><a class="ref-name" href="#trie-Ipv4Table">trie.Ipv4Table</a></div>

```blood sig
pub struct Ipv4Table<V>
```

An 8-bit-stride compressed IPv4 CIDR routing table mapping [`trie.Ipv4Net`](pkg-trie.html#trie-Ipv4Net) prefixes to `V`.

Exact lookup, longest-prefix match (`longest_prefix`, `longest_prefix_view`), and supernet
scans perform zero heap allocations and touch at most 4 stride levels (3 for typical `/24`
BGP prefixes). No `Clone`, `Default`, or `Storable` bound is required on `V`.

<div class="ref-item" id="trie-Ipv6Table"><a class="ref-name" href="#trie-Ipv6Table">trie.Ipv6Table</a></div>

```blood sig
pub struct Ipv6Table<V>
```

An 8-bit-stride path-compressed IPv6 CIDR routing table mapping [`trie.Ipv6Net`](pkg-trie.html#trie-Ipv6Net) prefixes to `V`.

Exact lookup, longest-prefix match (`longest_prefix`, `longest_prefix_view`), and supernet
scans perform zero heap allocations. Multi-octet shared chains store their skipped prefix in
a sparse `skips` table and jump straight to the first diverging byte, while non-skipping hops
stay inside compact 88-byte stride nodes with zero skip-table reads. No `Clone`, `Default`, or
`Storable` bound is required on `V`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="trie-IpTable-clear"><a class="ref-name" href="#trie-IpTable-clear">trie.IpTable.clear</a></div>

```blood sig
pub fn IpTable.clear<V>(mut t: IpTable<V>)
```

Removes all IPv4 and IPv6 routes.

<div class="ref-item" id="trie-IpTable-contains"><a class="ref-name" href="#trie-IpTable-contains">trie.IpTable.contains</a></div>

```blood sig
pub fn IpTable.contains<V>(t: IpTable<V>, net: IpNet) -> bool
```

Returns `true` if exact prefix `net` is stored in `t`.

<div class="ref-item" id="trie-IpTable-for_each"><a class="ref-name" href="#trie-IpTable-for_each">trie.IpTable.for_each</a></div>

```blood sig
pub fn IpTable.for_each<V>(t: IpTable<V>, f: |IpNet, V| -> () fails E) fails E
```

Visits every IPv4 route followed by every IPv6 route in canonical ascending order.

<div class="ref-item" id="trie-IpTable-get_view"><a class="ref-name" href="#trie-IpTable-get_view">trie.IpTable.get_view</a></div>

```blood sig
pub fn IpTable.get_view<V>(t: IpTable<V>, net: IpNet) -> Option<view V>
```

Borrows the value stored for exact prefix `net`.

<div class="ref-item" id="trie-IpTable-insert"><a class="ref-name" href="#trie-IpTable-insert">trie.IpTable.insert</a></div>

```blood sig
pub fn IpTable.insert<V>(mut t: IpTable<V>, net: IpNet, move val: V)
```

Inserts `(net, val)` into `t`, overwriting any previous value for `net`.

<div class="ref-item" id="trie-IpTable-is_empty"><a class="ref-name" href="#trie-IpTable-is_empty">trie.IpTable.is_empty</a></div>

```blood sig
pub fn IpTable.is_empty<V>(t: IpTable<V>) -> bool
```

Returns `true` when `t` holds zero routes.

<div class="ref-item" id="trie-IpTable-len"><a class="ref-name" href="#trie-IpTable-len">trie.IpTable.len</a></div>

```blood sig
pub fn IpTable.len<V>(t: IpTable<V>) -> u64
```

Total number of IPv4 + IPv6 routes stored in `t`.

<div class="ref-item" id="trie-IpTable-len_v4"><a class="ref-name" href="#trie-IpTable-len_v4">trie.IpTable.len_v4</a></div>

```blood sig
pub fn IpTable.len_v4<V>(t: IpTable<V>) -> u64
```

Number of IPv4 routes stored in `t`.

<div class="ref-item" id="trie-IpTable-len_v6"><a class="ref-name" href="#trie-IpTable-len_v6">trie.IpTable.len_v6</a></div>

```blood sig
pub fn IpTable.len_v6<V>(t: IpTable<V>) -> u64
```

Number of IPv6 routes stored in `t`.

<div class="ref-item" id="trie-IpTable-longest_prefix"><a class="ref-name" href="#trie-IpTable-longest_prefix">trie.IpTable.longest_prefix</a></div>

```blood sig
pub fn IpTable.longest_prefix<V>(t: IpTable<V>, ip: std.sys.IpAddr) -> Option<(IpNet, view V)>
```

Finds the longest matching route for `ip` with zero heap allocations.

<div class="ref-item" id="trie-IpTable-longest_prefix_view"><a class="ref-name" href="#trie-IpTable-longest_prefix_view">trie.IpTable.longest_prefix_view</a></div>

```blood sig
pub fn IpTable.longest_prefix_view<V>(t: IpTable<V>, ip: std.sys.IpAddr) -> Option<view V>
```

Finds the longest matching route's value for `ip` with zero heap allocations.

<div class="ref-item" id="trie-IpTable-new"><a class="ref-name" href="#trie-IpTable-new">trie.IpTable.new</a></div>

```blood sig
pub fn IpTable.new<V>() -> IpTable<V>
```

Creates an empty dual-stack `IpTable`.

<div class="ref-item" id="trie-IpTable-overlaps"><a class="ref-name" href="#trie-IpTable-overlaps">trie.IpTable.overlaps</a></div>

```blood sig
pub fn IpTable.overlaps<V>(t: IpTable<V>, net: IpNet) -> bool
```

Returns `true` if any route in `t` overlaps `net`.

<div class="ref-item" id="trie-IpTable-remove"><a class="ref-name" href="#trie-IpTable-remove">trie.IpTable.remove</a></div>

```blood sig
pub fn IpTable.remove<V>(mut t: IpTable<V>, net: IpNet) -> Option<V>
```

Removes the exact prefix `net` from `t` and returns its value.

<div class="ref-item" id="trie-IpTable-replace"><a class="ref-name" href="#trie-IpTable-replace">trie.IpTable.replace</a></div>

```blood sig
pub fn IpTable.replace<V>(mut t: IpTable<V>, net: IpNet, move val: V) -> Option<V>
```

Inserts `(net, val)` into `t`, returning any previous value for `net`.

<div class="ref-item" id="trie-Ipv4Table-clear"><a class="ref-name" href="#trie-Ipv4Table-clear">trie.Ipv4Table.clear</a></div>

```blood sig
pub fn Ipv4Table.clear<V>(mut t: Ipv4Table<V>)
```

Removes all routes while retaining backing capacity.

<div class="ref-item" id="trie-Ipv4Table-contains"><a class="ref-name" href="#trie-Ipv4Table-contains">trie.Ipv4Table.contains</a></div>

```blood sig
pub fn Ipv4Table.contains<V>(t: Ipv4Table<V>, net: Ipv4Net) -> bool
```

Returns `true` if the exact prefix `net` is stored in `t`. Zero allocations.

<div class="ref-item" id="trie-Ipv4Table-for_each"><a class="ref-name" href="#trie-Ipv4Table-for_each">trie.Ipv4Table.for_each</a></div>

```blood sig
pub fn Ipv4Table.for_each<V>(t: Ipv4Table<V>, f: |Ipv4Net, V| -> () fails E) fails E
```

Visits every route in `t` in canonical ascending `(addr, prefix_len)` order.

<div class="ref-item" id="trie-Ipv4Table-for_each_matching"><a class="ref-name" href="#trie-Ipv4Table-for_each_matching">trie.Ipv4Table.for_each_matching</a></div>

```blood sig
pub fn Ipv4Table.for_each_matching<V>(t: Ipv4Table<V>, ip: std.sys.Ipv4Addr, f: |Ipv4Net, V| -> () fails E) fails E
```

Visits every stored route covering `ip` in shortest-to-longest prefix order (zero allocations).

<div class="ref-item" id="trie-Ipv4Table-for_each_subnet"><a class="ref-name" href="#trie-Ipv4Table-for_each_subnet">trie.Ipv4Table.for_each_subnet</a></div>

```blood sig
pub fn Ipv4Table.for_each_subnet<V>(t: Ipv4Table<V>, net: Ipv4Net, f: |Ipv4Net, V| -> () fails E) fails E
```

Visits every stored subnet contained in `net` (including `net` itself if present) in canonical
ascending `(addr, prefix_len)` order.

<div class="ref-item" id="trie-Ipv4Table-for_each_supernet"><a class="ref-name" href="#trie-Ipv4Table-for_each_supernet">trie.Ipv4Table.for_each_supernet</a></div>

```blood sig
pub fn Ipv4Table.for_each_supernet<V>(t: Ipv4Table<V>, net: Ipv4Net, f: |Ipv4Net, V| -> () fails E) fails E
```

Visits every stored supernet covering `net` (including `net` itself if present) in
shortest-to-longest prefix order (zero allocations).

<div class="ref-item" id="trie-Ipv4Table-get_view"><a class="ref-name" href="#trie-Ipv4Table-get_view">trie.Ipv4Table.get_view</a></div>

```blood sig
pub fn Ipv4Table.get_view<V>(t: Ipv4Table<V>, net: Ipv4Net) -> Option<view V>
```

Borrows the value stored for the exact prefix `net`, or `.None` if absent. Zero allocations.

<div class="ref-item" id="trie-Ipv4Table-insert"><a class="ref-name" href="#trie-Ipv4Table-insert">trie.Ipv4Table.insert</a></div>

```blood sig
pub fn Ipv4Table.insert<V>(mut t: Ipv4Table<V>, net: Ipv4Net, move val: V)
```

Inserts `(net, val)` into `t`, overwriting any existing route for `net`.

<div class="ref-item" id="trie-Ipv4Table-is_empty"><a class="ref-name" href="#trie-Ipv4Table-is_empty">trie.Ipv4Table.is_empty</a></div>

```blood sig
pub fn Ipv4Table.is_empty<V>(t: Ipv4Table<V>) -> bool
```

Returns `true` when `t` holds zero routes.

<div class="ref-item" id="trie-Ipv4Table-len"><a class="ref-name" href="#trie-Ipv4Table-len">trie.Ipv4Table.len</a></div>

```blood sig
pub fn Ipv4Table.len<V>(t: Ipv4Table<V>) -> u64
```

Number of CIDR routes stored in `t`.

<div class="ref-item" id="trie-Ipv4Table-longest_prefix"><a class="ref-name" href="#trie-Ipv4Table-longest_prefix">trie.Ipv4Table.longest_prefix</a></div>

```blood sig
pub fn Ipv4Table.longest_prefix<V>(t: Ipv4Table<V>, ip: std.sys.Ipv4Addr) -> Option<(Ipv4Net, view V)>
```

Finds the longest matching route for `ip`, returning `.Some((matched_net, value_view))`
with zero heap allocations.

<div class="ref-item" id="trie-Ipv4Table-longest_prefix_view"><a class="ref-name" href="#trie-Ipv4Table-longest_prefix_view">trie.Ipv4Table.longest_prefix_view</a></div>

```blood sig
pub fn Ipv4Table.longest_prefix_view<V>(t: Ipv4Table<V>, ip: std.sys.Ipv4Addr) -> Option<view V>
```

Finds the longest matching route's value for `ip` with zero heap allocations.

<div class="ref-item" id="trie-Ipv4Table-new"><a class="ref-name" href="#trie-Ipv4Table-new">trie.Ipv4Table.new</a></div>

```blood sig
pub fn Ipv4Table.new<V>() -> Ipv4Table<V>
```

Creates an empty `Ipv4Table`. Allocates nothing until the first insert.

<div class="ref-item" id="trie-Ipv4Table-overlaps"><a class="ref-name" href="#trie-Ipv4Table-overlaps">trie.Ipv4Table.overlaps</a></div>

```blood sig
pub fn Ipv4Table.overlaps<V>(t: Ipv4Table<V>, net: Ipv4Net) -> bool
```

Returns `true` if any stored route in `t` overlaps `net` (either as a supernet or subnet).
Runs in O(depth) with zero heap allocations.

<div class="ref-item" id="trie-Ipv4Table-remove"><a class="ref-name" href="#trie-Ipv4Table-remove">trie.Ipv4Table.remove</a></div>

```blood sig
pub fn Ipv4Table.remove<V>(mut t: Ipv4Table<V>, net: Ipv4Net) -> Option<V>
```

Removes the exact prefix `net` from `t` and returns its value, collapsing empty or
single-route stride nodes back into leaves/fringes.

<div class="ref-item" id="trie-Ipv4Table-replace"><a class="ref-name" href="#trie-Ipv4Table-replace">trie.Ipv4Table.replace</a></div>

```blood sig
pub fn Ipv4Table.replace<V>(mut t: Ipv4Table<V>, net: Ipv4Net, move val: V) -> Option<V>
```

Inserts `(net, val)` into `t`, returning the previous value if `net` was already present.

<div class="ref-item" id="trie-Ipv6Table-clear"><a class="ref-name" href="#trie-Ipv6Table-clear">trie.Ipv6Table.clear</a></div>

```blood sig
pub fn Ipv6Table.clear<V>(mut t: Ipv6Table<V>)
```

Removes all routes while retaining backing capacity.

<div class="ref-item" id="trie-Ipv6Table-contains"><a class="ref-name" href="#trie-Ipv6Table-contains">trie.Ipv6Table.contains</a></div>

```blood sig
pub fn Ipv6Table.contains<V>(t: Ipv6Table<V>, net: Ipv6Net) -> bool
```

Returns `true` if the exact prefix `net` is stored in `t`. Zero allocations.

<div class="ref-item" id="trie-Ipv6Table-for_each"><a class="ref-name" href="#trie-Ipv6Table-for_each">trie.Ipv6Table.for_each</a></div>

```blood sig
pub fn Ipv6Table.for_each<V>(t: Ipv6Table<V>, f: |Ipv6Net, V| -> () fails E) fails E
```

Visits every route in `t` in canonical ascending `(addr, prefix_len)` order.

<div class="ref-item" id="trie-Ipv6Table-for_each_matching"><a class="ref-name" href="#trie-Ipv6Table-for_each_matching">trie.Ipv6Table.for_each_matching</a></div>

```blood sig
pub fn Ipv6Table.for_each_matching<V>(t: Ipv6Table<V>, ip: std.sys.Ipv6Addr, f: |Ipv6Net, V| -> () fails E) fails E
```

Visits every stored route covering `ip` in shortest-to-longest prefix order (zero allocations).

<div class="ref-item" id="trie-Ipv6Table-for_each_subnet"><a class="ref-name" href="#trie-Ipv6Table-for_each_subnet">trie.Ipv6Table.for_each_subnet</a></div>

```blood sig
pub fn Ipv6Table.for_each_subnet<V>(t: Ipv6Table<V>, net: Ipv6Net, f: |Ipv6Net, V| -> () fails E) fails E
```

Visits every stored subnet contained in `net` (including `net` itself if present) in canonical
ascending `(addr, prefix_len)` order.

<div class="ref-item" id="trie-Ipv6Table-for_each_supernet"><a class="ref-name" href="#trie-Ipv6Table-for_each_supernet">trie.Ipv6Table.for_each_supernet</a></div>

```blood sig
pub fn Ipv6Table.for_each_supernet<V>(t: Ipv6Table<V>, net: Ipv6Net, f: |Ipv6Net, V| -> () fails E) fails E
```

Visits every stored supernet covering `net` (including `net` itself if present) in
shortest-to-longest prefix order.

<div class="ref-item" id="trie-Ipv6Table-get_view"><a class="ref-name" href="#trie-Ipv6Table-get_view">trie.Ipv6Table.get_view</a></div>

```blood sig
pub fn Ipv6Table.get_view<V>(t: Ipv6Table<V>, net: Ipv6Net) -> Option<view V>
```

Borrows the value stored for the exact prefix `net`, or `.None` if absent. Zero allocations.

<div class="ref-item" id="trie-Ipv6Table-insert"><a class="ref-name" href="#trie-Ipv6Table-insert">trie.Ipv6Table.insert</a></div>

```blood sig
pub fn Ipv6Table.insert<V>(mut t: Ipv6Table<V>, net: Ipv6Net, move val: V)
```

Inserts `(net, val)` into `t`, overwriting any existing route for `net`.

<div class="ref-item" id="trie-Ipv6Table-is_empty"><a class="ref-name" href="#trie-Ipv6Table-is_empty">trie.Ipv6Table.is_empty</a></div>

```blood sig
pub fn Ipv6Table.is_empty<V>(t: Ipv6Table<V>) -> bool
```

Returns `true` when `t` holds zero routes.

<div class="ref-item" id="trie-Ipv6Table-len"><a class="ref-name" href="#trie-Ipv6Table-len">trie.Ipv6Table.len</a></div>

```blood sig
pub fn Ipv6Table.len<V>(t: Ipv6Table<V>) -> u64
```

Number of CIDR routes stored in `t`.

<div class="ref-item" id="trie-Ipv6Table-longest_prefix"><a class="ref-name" href="#trie-Ipv6Table-longest_prefix">trie.Ipv6Table.longest_prefix</a></div>

```blood sig
pub fn Ipv6Table.longest_prefix<V>(t: Ipv6Table<V>, ip: std.sys.Ipv6Addr) -> Option<(Ipv6Net, view V)>
```

Finds the longest matching route for `ip`, returning `.Some((matched_net, value_view))`
with zero heap allocations.

<div class="ref-item" id="trie-Ipv6Table-longest_prefix_view"><a class="ref-name" href="#trie-Ipv6Table-longest_prefix_view">trie.Ipv6Table.longest_prefix_view</a></div>

```blood sig
pub fn Ipv6Table.longest_prefix_view<V>(t: Ipv6Table<V>, ip: std.sys.Ipv6Addr) -> Option<view V>
```

Finds the longest matching route's value for `ip` with zero heap allocations.

<div class="ref-item" id="trie-Ipv6Table-new"><a class="ref-name" href="#trie-Ipv6Table-new">trie.Ipv6Table.new</a></div>

```blood sig
pub fn Ipv6Table.new<V>() -> Ipv6Table<V>
```

Creates an empty `Ipv6Table`. Allocates nothing until the first insert.

<div class="ref-item" id="trie-Ipv6Table-overlaps"><a class="ref-name" href="#trie-Ipv6Table-overlaps">trie.Ipv6Table.overlaps</a></div>

```blood sig
pub fn Ipv6Table.overlaps<V>(t: Ipv6Table<V>, net: Ipv6Net) -> bool
```

Returns `true` if any stored route in `t` overlaps `net`.
Runs in O(depth) with zero heap allocations.

<div class="ref-item" id="trie-Ipv6Table-remove"><a class="ref-name" href="#trie-Ipv6Table-remove">trie.Ipv6Table.remove</a></div>

```blood sig
pub fn Ipv6Table.remove<V>(mut t: Ipv6Table<V>, net: Ipv6Net) -> Option<V>
```

Removes the exact prefix `net` from `t` and returns its value, collapsing empty or
single-child stride nodes back into compressed edges, leaves, and fringes.

<div class="ref-item" id="trie-Ipv6Table-replace"><a class="ref-name" href="#trie-Ipv6Table-replace">trie.Ipv6Table.replace</a></div>

```blood sig
pub fn Ipv6Table.replace<V>(mut t: Ipv6Table<V>, net: Ipv6Net, move val: V) -> Option<V>
```

Inserts `(net, val)` into `t`, returning the previous value if `net` was already present.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="trie-Default_for_IpTable">impl&lt;V> std.Default for trie.IpTable&lt;V></code> <code id="trie-Default_for_Ipv4Table">impl&lt;V> std.Default for trie.Ipv4Table&lt;V></code> <code id="trie-Default_for_Ipv6Table">impl&lt;V> std.Default for trie.Ipv6Table&lt;V></code></p>


## pkg/trie/trie.blood

<p class="ref-kind">Enums</p>

<div class="ref-item" id="trie-Error"><a class="ref-name" href="#trie-Error">trie.Error</a></div>

```blood sig
pub enum Error { InvalidPrefixLen { len: u8, max: u8 }, NonZeroHostBits, MalformedCidr { at: u64 } }
```

Errors produced when constructing or parsing CIDR network prefixes.

- `InvalidPrefixLen { len: u8, max: u8 }`: Prefix length exceeds the address width (`> 32` for IPv4 or `> 128` for IPv6), or a `supernet` request asked for a longer prefix than the current network.
- `NonZeroHostBits`: Strict construction or parsing saw non-zero host bits after the prefix boundary.
- `MalformedCidr { at: u64 }`: Malformed CIDR text at byte offset `at`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="trie-Eq_for_Error">Eq for trie.Error</code> <code id="trie-Hash_for_Error">Hash for trie.Error</code> <code id="trie-Show_for_Error">Show for trie.Error</code></p>


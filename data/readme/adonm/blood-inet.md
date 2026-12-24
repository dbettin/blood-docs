# blood-inet (`inet`)

Pure-[Blood](https://github.com/anomalyco/blood) (`caps: []`, zero runtime dependencies, zero FFI) **IPv4** and **IPv6** CIDR parsing, RFC 5952 canonical formatting, containment, overlap, and subnet math library.

## Features

- **IPv4 & IPv6 parsing** — strict dotted-quad IPv4 (`192.168.1.5`, `192.168.1.0/24`), compressed and full IPv6 (`::1`, `2001:db8::1/64`), and IPv4-embedded IPv6 tails (`::ffff:192.168.1.1/128`), rejecting malformed inputs, leading-zero decimal octets/masks, and out-of-range prefix lengths without trapping.
- **RFC 5952 canonical IPv6 formatting** — lowercase hex, minimal digits per 16-bit group, longest run (`>= 2`) zero compression with leftmost tie-breaking, and single-zero preservation.
- **Subnet math & predicates** — masked `network()`, `broadcast()`, formatted `netmask()`, CIDR containment (`contains` / `>>=`), strict containment (`contains_strict` / `>>`), prefix overlap (`overlaps` / `&&`), and private/local/loopback range detection (`is_private`).
- **Compact value representation** — `@derive(Copy, Eq, Hash, Show)` `Inet` value with canonical 16-byte storage (IPv4 octets in `addr[0..4]`, trailing bytes zeroed).
- **Pure Blood** — `caps: []`, zero runtime dependencies, no `unsafe`, no FFI.

## Installation

Add `inet` to your Blood package (targets Blood `v0.0.22`):

```sh
blood pkg add --name inet github:adonm/blood-inet@v0.1.0
```

Or add the dependency directly in `package.blood`:

```blood
deps: [Dep { name: "inet", source: .Git { url: "https://github.com/adonm/blood-inet.git", tag: "v0.1.0" } }]
```

## Usage

### Parse and inspect IPv4 and IPv6 CIDR prefixes

```blood
let .Some(cidr) = inet.parse("192.168.1.5/24") else { return }
let host = cidr.host()                       // "192.168.1.5"
let network = cidr.network().format_cidr()   // "192.168.1.0/24"
let bcast = cidr.broadcast().format_cidr()   // "192.168.1.255/24"
let mask = cidr.netmask()                    // "255.255.255.0"

let .Some(v6) = inet.parse("2001:0db8:0000:0000:0000:0000:0000:0001/64") else { return }
let canonical = v6.format_cidr()             // "2001:db8::1/64"
```

### Subnet containment, overlap, and private range checks

```blood
let .Some(vpc) = inet.parse("10.20.0.0/16") else { return }
let .Some(subnet) = inet.parse("10.20.32.0/20") else { return }
let .Some(peer) = inet.parse("10.20.33.44") else { return }

assert vpc.contains_strict(subnet)
assert subnet.contains(peer)
assert vpc.overlaps(subnet)
assert peer.is_private()
```

### Construct directly from raw address bytes

```blood
let .Some(v4) = inet.Inet.from_ipv4([10, 0, 0, 1], 8) else { return }
let .Some(v6) = inet.Inet.from_ipv6([0xfe, 0x80, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1], 64) else { return }
```

## Public API (`namespace inet`)

| Symbol | Signature | Description |
|---|---|---|
| `Inet` | `@derive(Copy, Eq, Hash, Show) pub struct Inet { pub is_v6: bool, pub addr: [u8; 16], pub mask: u8 }` | IPv4/IPv6 address and CIDR prefix length |
| `parse` | `(s: str) -> Option<Inet>` | Parse an IPv4 or IPv6 host or CIDR string |
| `Inet.parse` | `(s: str) -> Option<Inet>` | Companion alias for `inet.parse` |
| `Inet.from_ipv4` | `(octets: [u8; 4], mask: u8) -> Option<Inet>` | Construct an IPv4 `Inet` (`mask <= 32`) |
| `Inet.from_ipv6` | `(addr: [u8; 16], mask: u8) -> Option<Inet>` | Construct an IPv6 `Inet` (`mask <= 128`) |
| `Inet.is_ipv4` | `(ip: Inet) -> bool` | `true` if `ip` is IPv4 |
| `Inet.is_ipv6` | `(ip: Inet) -> bool` | `true` if `ip` is IPv6 |
| `Inet.family` | `(ip: Inet) -> i64` | Address family (`4` or `6`) |
| `Inet.masklen` | `(ip: Inet) -> i64` | Prefix length (`0..=32` or `0..=128`) |
| `Inet.host` | `(ip: Inet) -> str` | Host address without `/prefix` (dotted-quad or RFC 5952) |
| `Inet.format_cidr` | `(ip: Inet) -> str` | Full CIDR string `"<host>/<mask>"` |
| `Inet.network` | `(ip: Inet) -> Inet` | Masked network address (host bits cleared, keeps `mask`) |
| `Inet.broadcast` | `(ip: Inet) -> Inet` | Broadcast address (host bits set, keeps `mask`) |
| `Inet.netmask` | `(ip: Inet) -> str` | Netmask formatted as an address string |
| `Inet.contains` | `(net: Inet, sub: Inet) -> bool` | `true` if `net` contains `sub` (or equals its network) |
| `Inet.contains_strict` | `(net: Inet, sub: Inet) -> bool` | `true` if `net` strictly contains `sub` |
| `Inet.overlaps` | `(a: Inet, b: Inet) -> bool` | `true` if `a` and `b` share at least one address |
| `Inet.is_private` | `(ip: Inet) -> bool` | `true` if `ip` lies entirely within private, local, or loopback ranges |

## Development

```sh
blood pkg fetch
blood check --all-errors
blood lint inet
blood test
```

## License

Apache-2.0 — see [LICENSE](LICENSE).

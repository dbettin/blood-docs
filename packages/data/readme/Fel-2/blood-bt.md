# bloodbt

A standalone BitTorrent library and CLI written in [Blood](https://github.com/anomalyco/blood).
Extracted from the STREM port, decoupled from the app, with the missing engine,
seeding, resume, torrent creation and tooling pieces filled in.

> **Status:** experimental. Protocol core and local loopback tests pass, but this
> is not a hardened production client yet. See [Limitations](#limitations).

## What is implemented

- **Metainfo & magnets** — bencode codec with raw info-dict span preservation,
  SHA-1, `.torrent` parsing (info hash from original bytes, announce lists,
  `url-list`), magnet parsing with both 40-char hex and 32-char base32 `btih`,
  and magnet generation.
- **Torrent creation** — build single-file `.torrent` files with configurable
  piece size and trackers.
- **Peer discovery** — parallel UDP (BEP 15) and HTTP tracker announces plus
  concurrent mainline DHT (BEP 5) `get_peers` lookups. DHT nodes can be persisted
  and reloaded with `dht.lookup_peers_cached`.
- **Full DHT routing node** (`bloodbt.dht_node`) — 160 k-buckets with k=8 node
  replacement, XOR-distance closest-node lookup, compact node/peer encoding,
  persistence with node IDs, and packet handling for `ping`, `find_node`,
  `get_peers` (token + stored peers) and `announce_peer`, including a UDP server
  loop and peer store TTL/cap.
- **Metadata** — parallel BEP 10/BEP 9 `ut_metadata` race with cancellation;
  pipelined metadata pieces; winning peer is promoted to the first download slot.
- **Peer wire** — handshake, fast extension flags, bitfield/have/have-all,
  interested/unchoke, pipelined block requests, piece responses and upload
  requests. Block-size 16 KiB and chunked metadata, over TCP or uTP.
- **Engine** — disk-backed selected-file downloader with cooperative
  multi-peer pieces:
  - chunk-level scheduling (`16 blocks` = 256 KiB units) per piece,
  - failed/choked peer work is released and reassigned without discarding
    other peers' received chunks,
  - SHA-1 piece verification with full-piece rollback on corruption,
  - `.btresume` bitmap of verified pieces; caller preserves the output file with
    `ensure_output` and reopens with `new_core_with_resume`,
  - progress with partial bytes, live peers and upload counter,
  - optional local HTTP/1.1 range bridge (`206 Partial Content`) for streaming.
- **Seeding** — `bloodbt.seed` accepts incoming peer connections, sends the
  bitfield, unchokes interested peers, serves 16 KiB blocks from a data root
  (single- or multi-file torrents), and tracks uploaded bytes/requests. Accepts
  plaintext, MSE/PE-encrypted, and uTP connections (`--encrypt`, `--utp`).
- **Web seeds (BEP 19)** — `bloodbt.webseed` fetches missing pieces with HTTP
  Range requests from `url-list`; wired into `download`/session as background
  workers alongside peers (single-file and full in-file pieces).
- **NAT traversal** — `bloodbt.nat` implements NAT-PMP (external address, port
  map, delete) with `/proc/net/route` gateway discovery, plus UPnP IGD SSDP
  discovery, description XML parsing, and SOAP `AddPortMapping` /
  `DeletePortMapping`; CLI `bloodbt portmap` tries NAT-PMP then UPnP.
- **MSE/PE encryption** — `bloodbt.mse` implements the DH-768 key exchange
  handshake, SHA-1 derived req/key material, verification constant and
  RC4-drop1024 stream with plaintext/RC4 negotiation. Wired into peer
  connections and the seeding server; `--encrypt off|prefer|require` on
  `download`/`seed` selects the policy. Verified against libtorrent with forced
  encryption over TCP and uTP in both directions.
- **µTP (BEP 29)** — `bloodbt.utp` implements the UDP transport: version-1 packet
  codec with extension chain and selective ACK, SYN/STATE/DATA/FIN/RESET
  handshake with reversed connection IDs, reliable in-order delivery with
  reorder buffer, cumulative/selective ACKs, retransmission timeout, timestamps
  and LEDBAT-style congestion control. Wired through `bloodbt.wire` into the
  peer engine and seed server (`--utp`), with optional MSE/PE encryption over
  uTP, verified against libtorrent's uTP transport in both directions.
- **Source binding** — optional `bloodbt.bind.Layer(source_ip)` network layer to
  bind all HTTP/UDP/TCP traffic to a specific interface IP (e.g. bypass a VPN).
- **CLI** — `info`, `prepare`, `download`, `seed`, `create`, `portmap`.

## Build and test

Requires Blood 0.0.20 and its packages fetched with `blood pkg fetch`.

```sh
blood pkg fetch
blood check
blood test                # 34 tests, including loopback seed/download, MSE/UDP handshakes, uTP transport, DHT protocol and NAT/UPnP parsing
blood build bloodbt.cli.main -o bloodbt
```

Live network checks are opt-in:

```sh
BLOODBT_LIVE_TEST=1 blood test -k live
```

## CLI

```sh
# Inspect a magnet or .torrent inline
bloodbt info ./data.torrent
bloodbt info 'magnet:?xt=urn:btih:61065ea115b7cc3e8db9fb5ab1f6f327f08bd1c9'

# Resolve metadata from the swarm and list files/peers
bloodbt prepare 'magnet:?xt=urn:btih:...' --timeout 60

# Download a magnet (or .torrent); resumes from <out>.btresume
bloodbt download 'magnet:?xt=urn:btih:...' --dest ./downloads --workers 24
bloodbt download ./data.torrent --out ./movie.mkv --progress-json

# Trackerless/local downloads: add peers directly
bloodbt download ./data.torrent --peer 127.0.0.1:6881 --out ./copy.bin

# Require MSE/PE encrypted peer connections
bloodbt download ./data.torrent --encrypt require --out ./copy.bin

# Seed a complete file/folder on a port
bloodbt seed ./data.torrent ./data-root --port 6881
bloodbt seed ./data.torrent ./data-root --port 6881 --duration 60

# Run an encrypted seed, or seed/download over uTP/UDP instead of TCP
bloodbt seed ./data.torrent ./data-root --port 6881 --encrypt require
bloodbt seed ./data.torrent ./data-root --port 6881 --utp
bloodbt seed ./data.torrent ./data-root --port 6881 --utp --encrypt require
bloodbt download ./data.torrent --peer 127.0.0.1:6881 --utp --out ./copy.bin
bloodbt download ./data.torrent --peer 127.0.0.1:6881 --utp --encrypt require --out ./copy.bin

# Create a single-file .torrent
bloodbt create ./movie.mkv --out movie.torrent \
  --tracker udp://tracker.opentrackr.org:1337/announce \
  --web-seed http://seed.example/movie.mkv \
  --piece-size 262144

# Try NAT-PMP then UPnP for an inbound port
bloodbt portmap --protocol tcp --private 6881 --public 6881 --lifetime 3600 --internal 192.168.1.50
```

`BLOODBT_SOURCE_IP=192.168.1.50 bloodbt download ...` activates the source-IP
binding layer for all traffic.

## Library use

Add this repository/package as a Blood dependency (package name `bloodbt`) and
use the namespaces directly:

```blood
let m = match bloodbt.meta.parse_magnet(magnet_text) {
    .Some(x) => x,
    .None => return,
}
let opts = bloodbt.session.default_options(bloodbt.peer.make_peer_id(1u64))
opts.trackers = bloodbt.session.default_trackers()
let prep = bloodbt.session.prepare_magnet(m, opts)?
let file = match bloodbt.meta.select_file(prep.info.clone(), Option.None) {
    .Some(f) => f,
    .None => return,
}
let summary = bloodbt.session.download_from_prepared(
    prep, file, "/downloads", opts.peer_id, 24u64, 600_000u64,
)?
```

Use `download_file_ex_encrypt` / `download_from_prepared_encrypt` for MSE
policy, or `download_file_ex_utp` / `download_from_prepared_utp` for uTP; the
combined variant is `download_file_ex_with_network(..., encrypt_policy, transport)`.
For custom progress loops or streaming use `engine.new_core_with_resume`,
`engine.worker`, `engine.progress`, `engine.bridge_main`; for seeding use
`seed.bind` + `seed.serve` (TCP/MSE) or `seed.serve_utp_once` /
`seed.serve_utp_loop` (uTP).

Namespaces:

| Namespace | Purpose |
|---|---|
| `bloodbt.bencode`, `bloodbt.sha1`, `bloodbt.urlcode` | wire primitives |
| `bloodbt.meta` | magnets, `.torrent` / info dictionaries, file selection, piece checks |
| `bloodbt.create` | build single-file `.torrent` files |
| `bloodbt.tracker`, `bloodbt.dht` | peer discovery (trackers + DHT, optional DHT node cache) |
| `bloodbt.dht_node` | full routing table, DHT query/response protocol, peer store, UDP server |
| `bloodbt.webseed` | BEP 19 HTTP Range web-seed piece fetching |
| `bloodbt.nat` | NAT-PMP and UPnP IGD port mapping |
| `bloodbt.mse` | MSE/PE DH handshake, crypto negotiation and RC4 stream |
| `bloodbt.utp` | BEP 29 µTP UDP transport, reliability, selective ACK, LEDBAT |
| `bloodbt.wire` | TCP/MSE/uTP stream abstraction used by peer wire and seeding |
| `bloodbt.peer` | BitTorrent wire protocol and BEP 9/10 metadata |
| `bloodbt.engine` | download scheduler, on-disk piece store, resume, range bridge |
| `bloodbt.session` | high-level prepare/discover/download helpers |
| `bloodbt.seed` | seeding server + stats |
| `bloodbt.bind` | optional source-IP network layer |
| `bloodbt.cli` | example CLI / binary entry |

## Added while splitting from STREM

Compared with the code as it lived inside STREM:

- standalone package layout, public session API, CLI demo
- `.torrent` file parsing with exact raw `info` hashing; base32 magnets; magnet builder
- torrent creation (`bloodbt.create`)
- chunk-level piece scheduler with per-chunk ownership/release (no whole-piece
  rollback when one peer fails), verified-piece `.btresume` persistence and
  `ensure_output` preserving partial downloads
- seeding server (`bloodbt.seed`) and upload-request handling in the engine
- DHT node cache (`load_nodes`/`save_nodes`/`lookup_peers_cached`)
- full DHT routing table + packet protocol/server (`dht_node`)
- BEP 19 web-seed worker (`webseed` + `engine.webseed_worker`)
- NAT-PMP + UPnP IGD mapping (`nat` + `bloodbt portmap`)
- MSE/PE handshake and RC4 encrypted stream (`mse`), wired into TCP and uTP
  peer/server flows
- µTP BEP 29 UDP transport (`utp`) with reliable stream and congestion control,
  wired into peer/server via `wire`, including MSE/PE over uTP
- loopback end-to-end seed→download tests (plaintext, MSE, uTP), scheduler test,
  resume test and torrent creation test
- cleaned STREM-specific naming, paths and env vars (`BLOODBT_LIVE_TEST`,
  `BLOODBT_SOURCE_IP`)

## Limitations

- `seed --utp` is sequential: one uTP connection at a time, rebinding the UDP
  port between connections in loop mode.
- Engine stores only the selected file; resume trusts verified-piece records in
  `.btresume` (no re-hash on load). Partial received chunks are not persisted.
- Web seeds work for single-file torrents and pieces fully contained in the
  selected file; boundary pieces in a multi-file torrent fall back to peers.
- `seed` serves one connection at a time (60 s idle timeout) and expects the
  data root to contain the complete torrent layout.
- NAT-PMP/UPnP parsing and protocol code are unit-tested; live router mapping was
  not exercised in this environment.
- `create` builds single-file torrents and reads the file into memory; directory
  torrent creation and streaming piece hashing are not implemented.

## License

MIT — see [LICENSE](LICENSE).

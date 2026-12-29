# Plasmin

A BitTorrent client written in [Blood](https://hol.org/blood-lang), with a command line, a background daemon, a browser UI, and a qBittorrent-compatible Web API.

Status: early. It downloads and seeds real torrents and magnet links today, but it is not yet a full replacement for qBittorrent. See [Feature parity](#feature-parity).

## Build

Needs Blood 0.0.26 and Clang 16+ (macOS 15+ arm64, Linux x86-64-v3 or arm64; Windows is experimental upstream).

```sh
blood test                                  # unit tests for every package
python3 tools/embed.py                      # after editing webui/index.html
blood build plasmin.main -o bin/plasmin
tools/bench.sh                              # loopback speed test, see below
```

## Versioning and releases

`VERSION` is the single source of truth. `pkg/engine/version.blood` and the `version`
field in `app/plasmin/package.blood` are generated/synchronized from it by
`python3 tools/version.py sync`; `plasmin --version` and the Web API `buildInfo` report it.

```sh
python3 tools/version.py check              # verify version metadata
tools/release.sh patch --dry-run            # preview: patch | minor | major | X.Y.Z
tools/release.sh patch                      # test, bump, commit, tag, and push
tools/build_release.sh --output dist        # build a local release archive
```

Pushing a `vX.Y.Z` tag runs `.github/workflows/release.yml`, which verifies the tag,
runs the checks, builds archives for macOS arm64, Linux x86-64, and Linux arm64, writes
`SHA256SUMS.txt`, and creates the GitHub Release. Update `CHANGELOG.md` under
`## [Unreleased]` before running `tools/release.sh`. A project-local agent skill with the
same workflow is in `.agents/skills/plasmin-release/SKILL.md`.

## Use

```sh
# one-shot download (exits when done; --seed keeps seeding)
plasmin download "magnet:?xt=urn:btih:..." -o ~/Downloads
plasmin download ubuntu.torrent --sequential

# daemon with web UI on http://127.0.0.1:8080
plasmin daemon --state ~/.config/plasmin -o ~/Downloads --port 6881 --web-port 8080

# remote control (same Web API the browser uses)
plasmin add "magnet:?xt=urn:btih:..." --category linux --tags iso
plasmin list --filter downloading
plasmin files e75a1a6b
plasmin prio e75a1a6b --files 0,2 --prio 0
plasmin pause all
plasmin set-pref max_active_downloads=5 dl_limit=2000000

# local tools
plasmin info file.torrent
plasmin magnet file.torrent
plasmin create ./folder -o folder.torrent -t udp://tracker.opentrackr.org:1337/announce
```

Run `plasmin help` for every command. Set `PLASMIN_URL` to point remote commands at another daemon. `plasmin download` takes `--no-dht` to stay off the DHT and `--max-peers N`.

### Web UI security

The web UI listens on `127.0.0.1` unless `--web-address` (preference `web_ui_address`) says otherwise. Set a password with `--password` or the `web_ui_password` preference; when it is empty, no login is required, so keep the web UI on `127.0.0.1` in that case.

Three checks guard the Web API against other web pages open in the same browser. They are on by default:

- `web_ui_host_header_validation_enabled`: a request must name the host by IP address, `localhost`, or a name listed in `web_ui_domain_list`. This stops DNS rebinding.
- `web_ui_csrf_protection_enabled`: a request that carries an `Origin` or `Referer` from another site is refused.
- Anything that changes state must be a `POST`.

Scripts that call the API with `curl` need no change unless they send a foreign `Origin` header or use `GET` for actions.

### Limits on .torrent files

A .torrent file or magnet metadata is refused when it is larger than 64 MiB, nests deeper than 64 levels, has more than 500,000 files or 2,097,152 pieces, or uses pieces larger than 256 MiB. File names with `..`, absolute paths, empty or over-long parts are refused, and Plasmin never writes through a symbolic link inside the download folder.

## Benchmark

`tools/bench.sh` starts one or more Plasmin seeders and one Plasmin leecher on the loopback interface, downloads random data, compares the result with the source byte for byte, and prints the speed, the time to the first block, CPU time and peak memory per run, then the median.

```sh
tools/bench.sh                              # 1 seeder, 1 GiB, 3 runs
N=8 tools/bench.sh                          # 8 seeders (same as tools/bench_multi.sh)
PIECE=32768 RUNS=5 tools/bench.sh           # many small pieces
SIZE_MB=256 KEEP_LOGS=1 tools/bench.sh      # keep each run's output in /tmp/plasmin-bench
```

The speed runs from the first block received to the last piece written. Loopback numbers say how much overhead the client adds; they are not what a real swarm delivers.

## Layout

Each package is independent and has its own tests.

| Package | Purpose |
|---|---|
| `pkg/bencode` | Bencode decode/encode (canonical), raw span lookup for info-hashes |
| `pkg/metainfo` | `.torrent` parsing, info-hash, magnet links (hex and base32), hex/base32/URL codecs |
| `pkg/wire` | Peer wire protocol: handshake, all BEP 3/6/10 messages, bitfields, ut_metadata, ut_pex |
| `pkg/tracker` | HTTP(S) and UDP (BEP 15) announces, compact peer lists |
| `pkg/dht` | Mainline DHT (BEP 5): KRPC, routing table, iterative get_peers, announce_peer, answering queries |
| `pkg/storage` | Maps pieces onto files, positional reads/writes, hash checking, move and delete |
| `pkg/engine` | Session state, piece picker, peer/tracker/DHT/checker workers, choking, queueing, limits, resume data, status views |
| `app/plasmin` | CLI, daemon, Web API (`/api/v2/...`), embedded web UI |

Concurrency: one shared session behind a mutex, served by worker tasks plus the HTTP server. One task starts all outgoing connections and hands each to a peer worker once it is through; one task runs every UDP tracker announce over a single socket; the DHT runs several lookups at a time. Peer workers wait on the system's readiness queue for the first 32 connections and fall back to short naps beyond that (and on Windows). Finished pieces are hashed and written by two to four disk workers behind a small queue, through a shared pool of open files. The web UI asks for changes only (`sync/maindata` with `rid`), served from snapshots so a slow browser never holds the session lock.

## Feature parity

Compared with qBittorrent 5.

Done:

- Magnet links: `xt` (hex and base32), `dn`, `tr`, `ws`, `x.pe`, `xl`, `so` (BEP 53); metadata download from peers (BEP 9)
- DHT (BEP 5), peer exchange (BEP 11), fast extension (BEP 6), extension protocol (BEP 10)
- HTTP, HTTPS and UDP trackers; multi-tracker lists (BEP 12); tracker add, edit, remove
- Rarest-first picking, endgame, snubbed-peer handling, sequential download, first/last piece priority
- File priorities (skip, normal, high, maximum), padding files (BEP 47), private torrents (BEP 27)
- Tit-for-tat choking with an optimistic unchoke slot
- Global, per-torrent and alternative speed limits
- Queueing (max active downloads, uploads, torrents), force start, queue positions
- Share limits by ratio and seeding time, with pause/remove/remove-with-files actions
- Incomplete download folder (`temp_path_enabled`, `temp_path`), moved to the save path on completion
- Adding .torrent files by http(s) URL through the Web API
- Categories with save paths, tags, rename, set location (moves files), recheck, reannounce
- Banned IP list, manual peer adding
- Fast resume across restarts
- Torrent creator, `.torrent` export, magnet copy
- qBittorrent Web API v2: auth, app, log, transfer, sync/maindata, torrents (info, properties, files, trackers, peers, pieceStates, add with multipart upload, and all common actions), so tools that speak the qBittorrent API can drive it
- Browser UI: list with sorting and filters, status/category/tag sidebar, detail tabs (general with piece map, trackers, peers, content with priorities, log), add dialog with file upload and drag and drop, context menu, settings, alt-speed toggle, dark mode

Not done yet:

- Protocol encryption (MSE/PE) and uTP (BEP 29); TCP only
- IPv6 peers and trackers; Local Service Discovery (BEP 14); UPnP / NAT-PMP port mapping
- Downloading from web seeds (BEP 19 URLs are parsed and kept, not used)
- BitTorrent v2 and hybrid torrents (BEP 52)
- RSS feeds and auto-download rules, search plugins, watched folders
- IP filter files, proxies, super seeding, scrape, HTTPS for the web UI
- Incoming peers are accepted, but their address is not recorded yet, so they cannot be banned by address
- Signal handling: stop the daemon with `plasmin shutdown` (or the Web API) so resume data is saved

Known limits:

- Windows builds compile but are untested. File-name rules there reject reserved names instead of renaming them, and readiness-based waiting is off.
- A recheck that is under way runs to the end before the daemon stops.

- Blood's TLS library only speaks TLS 1.3. For HTTPS trackers on TLS 1.2 (Ubuntu's, for example) Plasmin falls back to the system `curl`.
- Blood is pre-alpha and its crypto and TLS are unaudited.

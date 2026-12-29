# bpcap

Fast `.pcap` and `.pcapng` analysis, automated network triage and an MCP server for AI agents. One 0.8 MB native
binary, no dependencies, written in pure [Blood](https://github.com/anomalyco/blood).

It triages a 177 MB capture of 200,000 packets in **22 ms**, process startup included. A `dpkt` script takes 812 ms.

```console
$ bpcap triage office.pcap
office.pcap: pcap, 13 packets, 899 B, 7.475 s
3 high, 2 medium, 1 info

HIGH    No answer from 10.0.0.9:5432
        4 SYNs from 10.0.0.5 got neither a SYN-ACK nor a reset.
        Usually a firewall dropping packets, a host that is down, or a wrong address. Check rules and routes on the path.
        packets: 8, 9, 10, 11

HIGH    HTTP 503 from shop.example.com
        1 response: GET /admin.
        The server or something behind it failed. Match the time with its logs.
        packets: 7

HIGH    Password for shop.example.com sent in cleartext
        1 request carried Authorization: Basic over unencrypted HTTP. Anyone on the path can read it.
        Treat the credential as leaked: replace it, then serve this only over HTTPS.
        packets: 6

MEDIUM  10.0.0.9:6379 refused connections
        1 connection attempt from 10.0.0.5 got a reset.
        Nothing is listening on that port, or a firewall rejects it. Check that the service is running and bound to this address.
        packets: 13

MEDIUM  Slow DNS answers from 10.0.0.1
        1 answer took over 150 ms; the slowest took 420.0 ms. Names include shop.example.com.
        Applications wait for this before they can connect. Try a closer resolver and check its cache and upstreams.
        packets: 2

INFO    Unencrypted HTTP traffic
        1 exchange in cleartext, with shop.example.com.
        Move these services to HTTPS unless the network is trusted.
        packets: 6
```

Packet numbers match Wireshark's, so you can jump straight to the evidence.

## Quickstart

You need Blood 0.0.23 and Clang 16 or later, on macOS 15+ (arm64) or Linux.

```sh
blood build --release -o bpcap
install -m 755 bpcap ~/.local/bin/
```

```sh
bpcap summary capture.pcap                 # packets, protocols, top talkers and ports, TLS names
bpcap triage  capture.pcapng --md          # findings as Markdown, for a ticket
bpcap flows   capture.pcap --top 10        # largest TCP and UDP flows
bpcap dns     capture.pcap                 # lookups, answers and latency
bpcap packets capture.pcap --proto tls --host 10.0.0.5 --port 443 --limit 20
```

Every command takes `--json`. `--proto` accepts `tcp`, `udp`, `dns`, `http`, `tls`, `icmp` and `arp`. Exit status
is 0 for success, 1 if the file can't be read and 2 for bad usage. Findings don't change the exit status.

## Use it from an AI agent

`bpcap mcp` speaks the Model Context Protocol and offers five read-only tools: `pcap_summary`, `pcap_triage`,
`pcap_flows`, `pcap_dns` and `pcap_packets`.

**Claude Code**

```sh
claude mcp add bpcap -- /absolute/path/to/bpcap mcp
```

**Cursor** (`~/.cursor/mcp.json`), **Antigravity**, and anything else that takes an `mcpServers` block:

```json
{
  "mcpServers": {
    "bpcap": { "command": "/absolute/path/to/bpcap", "args": ["mcp"] }
  }
}
```

The server can read any capture your user account can. It never writes files, and `package.blood` grants it no
network or process access. Passwords and cookies are reported but their values are never printed. Host names and
paths come from the traffic, so they are reduced to printable ASCII and the server tells the agent to treat them as
data, not instructions.

## What triage finds

| Area | Findings |
|---|---|
| TCP | retransmissions, duplicate ACKs, zero windows, unanswered SYNs, refused connections, resets, handshakes over 200 ms |
| DNS | NXDOMAIN, SERVFAIL, REFUSED, queries with no answer, answers over 150 ms |
| HTTP | 5xx and 4xx responses, cleartext traffic, Basic credentials and cookies in cleartext |
| TLS | alerts sent before encryption starts, such as `handshake_failure` |
| Network | port scans (15 or more ports), ARP sweeps (50 or more hosts), one IP claimed by two MAC addresses |

Each finding has a severity, an explanation, a next step and the packet numbers behind it. After ten findings of one
kind, the rest are rolled into one.

## Benchmarks

![Time to analyze 200,000 packets: bpcap, Python struct, dpkt and Wireshark tshark](docs/benchmarks.svg)

Wall-clock time of a fresh process, medians, on an Apple M5 with Python 3.14.9, dpkt 1.9.8 and TShark (Wireshark) 5.0.1.
The captures are synthetic, from `bench/generate.py`. The benchmark first checks that `bpcap` and the Python parsers report the same results.

| Capture | Command | bpcap | Python `struct` | Python `dpkt` | `tshark` (Wireshark 5.0) |
|---|---|--:|--:|--:|--:|
| 2,000 packets, 1.8 MB | summary | **2.9 ms** | 17.1 ms (6.0x) | 35.9 ms (12.6x) | 76.1 ms (26.6x) |
| | triage | **2.8 ms** | 15.5 ms (5.5x) | 35.0 ms (12.4x) | 69.1 ms (24.6x) |
| 200,000 packets, 177 MB | summary | **22.2 ms** | 214.9 ms (9.7x) | 876.4 ms (39.4x) | 1,254.3 ms (56.4x) |
| | triage | **22.0 ms** | 154.7 ms (7.0x) | 792.2 ms (36.0x) | 573.0 ms (26.1x) |
| 1,000,000 packets, 886 MB | summary | **102.8 ms** | 1,008.2 ms (9.8x) | 4,230.7 ms (41.1x) | 6,108.7 ms (59.4x) |
| | triage | **102.5 ms** | 717.4 ms (7.0x) | 3,888.2 ms (37.9x) | 2,754.2 ms (26.9x) |

- **Runs:** 15, 7 and 3 per cell, from the smallest capture to the largest. Files were already in the disk cache.
- **Startup:** 2.5 ms for `bpcap --version`, 10.4 ms for an empty Python script.
- **Memory:** 12 MB peak on the 177 MB file and 56 MB on the 886 MB file. Files are streamed, not loaded.
- **Binary:** 849,042 bytes on macOS arm64, linked only to the system C library.
- **Not a level field:** the Python triage scripts make fewer checks than bpcap does. `tshark` was not installed on
  this machine, so there is no figure for it.

```sh
uv run --no-project --with dpkt python bench/bench.py
```

## What it handles

- **Files:** pcap in both byte orders with µs or ns timestamps, and pcapng with several sections and interfaces.
  Reads pipes too: `bpcap triage /dev/stdin`.
- **Links:** Ethernet with 802.1Q and stacked VLAN tags, raw IP, Linux cooked capture (SLL and SLL2), NULL/loopback.
- **Protocols:** ARP, IPv4, IPv6 with extension headers, ICMP, ICMPv6, TCP, UDP, DNS, TLS ClientHello (server name,
  ALPN, versions) and alerts, HTTP/1.x.
- **Damaged files:** a truncated or corrupt capture gives you everything up to the damage, plus a warning.

## What it doesn't

- **Decrypt anything:** TLS 1.3 alerts and HTTPS contents stay unreadable.
- **Reassemble whole streams:** only the first 16 KB of each direction is joined, enough for a ClientHello or HTTP headers
  split across packets. IP fragments are counted but not reassembled.
- **Decode other links:** PPP, HDLC, 802.11 and MPLS packets are counted, not dissected.
- **Spot duplicated captures:** a mirror port that records each packet twice looks like retransmissions.
- **See what wasn't captured:** a one-sided capture makes healthy servers look silent.

## How it works

| File in `src/` | Job |
|---|---|
| `capture.blood` | Streams pcap and pcapng frames through one reused buffer |
| `dissect.blood`, `addr.blood` | Link, network and transport headers |
| `dns.blood`, `tls.blood`, `http.blood` | Application protocols |
| `engine.blood` | Flows, TCP health, DNS matching, HTTP exchanges, ARP |
| `triage.blood` | Turns what the engine saw into ranked findings |
| `report.blood`, `packets.blood` | Summaries, talkers, packet filters |
| `render.blood`, `json.blood`, `text.blood` | Text, JSON and Markdown output |
| `mcp.blood`, `bpcap.blood` | MCP server and command line |

## Develop

```sh
blood test                       # captures built in memory, damaged at every length, and full MCP sessions
blood check && blood lint
python3 bench/fuzz.py DIR 60     # damages the captures in DIR and runs ./bpcap on them
```

## License

[MIT](LICENSE)

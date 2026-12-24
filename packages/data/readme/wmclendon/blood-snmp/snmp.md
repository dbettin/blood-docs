# blood-snmp

Pure-Blood SNMP client library (`snmp`) and `bsnmpwalk`, a small walk/get CLI.

Repository: https://github.com/wmclendon/blood-snmp

The library has no C/FFI and no `net-snmp` dependency. It supports read-only SNMPv2c and SNMPv3 USM: `GET`, `GETNEXT`, `GETBULK`, and `walk`.

Pinned toolchain: **Blood v0.0.19**. Blood is pre-alpha; APIs can change before 1.0.

**Crypto disclaimer:** Blood's `std.crypto` is early pre-alpha and unaudited. SNMPv3 authentication and privacy in this library are not for production security use until that changes. AES-128-CFB uses a pure-Blood AES-128 block encrypt because Blood 0.0.19 does not export a public raw AES block or CFB mode.

This is the `v0.1.0-alpha.1` release. The Git tag is `v0.1.0-alpha.1`. Blood's package manifest accepts the pre-release version, so `package.blood` uses `0.1.0-alpha.1`.

## Install Blood

```sh
curl -fsSLO https://github.com/anomalyco/blood/raw/HEAD/install.sh
sh install.sh
export PATH="$HOME/.blood/bin:$PATH"
blood --version
```

Use Blood **v0.0.19**. Clang 16+ and `lld` are required on Linux.

## Build, test, and install `bsnmpwalk`

```sh
blood check
blood lint
blood test
blood build bsnmpwalk.main -o ./bin/bsnmpwalk
install -m 755 ./bin/bsnmpwalk ~/.local/bin/bsnmpwalk
```

## Library quickstart

`Client` methods need the `snmp.transport.Transport` service. Live code uses `snmp.transport.Transport.Live()`. Tests can `provide { snmp.transport.Transport.Memory(agent) }` with an in-memory MIB.

### SNMPv2c

```blood
let target = snmp.udp.resolve("127.0.0.1", 161)?
let cfg = snmp.client.Config.v2c(target, "public")
provide { snmp.transport.Transport.Live() } {
    let c = snmp.client.Client.open(cfg)?
    let root = snmp.tables.parse_root(snmp.tables.SYSTEM)?
    let walked = snmp.client.walk(mut c, root)?
    for vb in walked.varbinds {
        let line = snmp.value.format_line(vb.oid, snmp.mock.clone_value(vb.value))
    }
}
```

### SNMPv3 `authPriv`

```blood
let target = snmp.udp.resolve("127.0.0.1", 161)?
let cfg = snmp.client.Config.v3(
    target,
    "v3authprivsha",
    .AuthPriv,
    .Sha1,
    "authpass1234",
    .Aes128,
    "privpass1234",
    "",
)
provide { snmp.transport.Transport.Live() } {
    let c = snmp.client.Client.open(cfg)?
    let oid = snmp.oid.parse("1.3.6.1.2.1.1.5.0")?
    let vb = snmp.client.get_one(mut c, oid)?
    let name = snmp.value.as_str(snmp.mock.clone_value(vb.value)) ?? ""
}
```

`Config` / `Client.open` cover both versions. `Client.new` and `Client.v3` remain available. `get`, `get_many`, `get_one`, `get_next`, `get_bulk`, and `walk` are the request primitives.

OID helpers: `is_prefix_of`, `suffix`, `index_arcs`, `last_arc`, `append_arc`. Value accessors: `as_str`, `as_bytes`, `as_i64`, `as_u64`, `as_oid`, `as_ip`, `as_mac`, plus `format_ip` and `format_mac`.

Well-known roots live in `snmp.tables`: `SYSTEM`, `IF_TABLE`, `IF_X_TABLE`, `IP_ADDR_TABLE`, `IP_NET_TO_MEDIA`, `DOT1D_TP_FDB`, `LLDP_REM_TABLE`, `CDP_CACHE_TABLE`.

See `examples/README.md` for the same snippets, including table-index extraction.

Walk policy:

- Default walk uses `GETBULK` (`max_rep` 25).
- On `tooBig`, the client retries with a smaller repetition count, then falls back to `GETNEXT`.
- If the agent errors on `GETBULK`, the walk falls back to `GETNEXT`.
- The walk stops when an OID leaves the subtree, on `EndOfMibView`, or on an empty response.
- Every returned OID must be strictly greater than the previous one. A non-monotonic agent fails with `WalkLoop`.

SNMPv3 USM:

- The first v3 request is an engine-discovery probe (`noAuthNoPriv`, empty engine ID).
- `usmStatsUnknownEngineIDs` Reports supply `engineID`, boots, and time.
- `usmStatsNotInTimeWindows` Reports resynchronize boots/time and retry.
- Security levels: `noAuthNoPriv`, `authNoPriv`, `authPriv`.
- Authentication: HMAC-MD5-96, HMAC-SHA-1-96, HMAC-SHA-256-192.
- Privacy: AES-128-CFB (RFC 3826).

## Depend on `snmp`

Add the library from Git tag `v0.1.0-alpha.1`. External Git packages get no capabilities by default, so grant `.Net` and `.Clock` for live UDP, DNS, poll timeouts, and the clock:

```blood
Package {
    name: "my-app"
    version: "0.1.0"
    deps: [
        Dep { name: "snmp", source: .Git { url: "https://github.com/wmclendon/blood-snmp.git", tag: "v0.1.0-alpha.1", path: "snmp" }, caps: [.Net, .Clock] }
    ]
}
```

Then import `snmp` and run a GET or walk:

```blood
let target = snmp.udp.resolve("127.0.0.1", 161)?
let cfg = snmp.client.Config.v2c(target, "public")
provide { snmp.transport.Transport.Live() } {
    let c = snmp.client.Client.open(cfg)?
    let oid = snmp.oid.parse("1.3.6.1.2.1.1.5.0")?
    let vb = snmp.client.get_one(mut c, oid)?
    let root = snmp.tables.parse_root(snmp.tables.SYSTEM)?
    let walked = snmp.client.walk(mut c, root)?
}
```

For a local checkout, Blood 0.0.19 path dependencies must be members of a workspace at their common ancestor:

```blood
Workspace { members: ["my-app", "blood-snmp/snmp"] }
```

```blood
Package {
    name: "my-app"
    version: "0.1.0"
    deps: [
        Dep { name: "snmp", source: .Path { path: "../blood-snmp/snmp" } }
    ]
}
```

## `bsnmpwalk`

```sh
bsnmpwalk -c public 127.0.0.1
bsnmpwalk -c public -p 161 --no-bulk 127.0.0.1 1.3.6.1.2.1
bsnmpwalk --get 127.0.0.1 1.3.6.1.2.1.1.5.0
bsnmpwalk --json 127.0.0.1

# SNMPv3
bsnmpwalk -v 3 -u v3noauth -l noAuthNoPriv -p 1161 127.0.0.1
bsnmpwalk -v 3 -u v3authsha -l authNoPriv -a SHA -A authpass1234 -p 1161 127.0.0.1 --get 1.3.6.1.2.1.1.5.0
bsnmpwalk -v 3 -u v3authprivsha -l authPriv -a SHA -A authpass1234 -x AES -X privpass1234 -p 1161 127.0.0.1
bsnmpwalk -v 3 -u v3authpriv256 -l authPriv -a SHA-256 -A authpass1234 -x AES -X privpass1234 -p 1161 127.0.0.1
```

Passphrases can also come from `SNMP_AUTH_PASS` and `SNMP_PRIV_PASS` when `-A` / `-X` are omitted.

| Flag | Default | Meaning |
|---|---|---|
| `-c`, `--community` | `public` | SNMPv2c community |
| `-v`, `--snmp-version` | `2c` | SNMP version (`2c` or `3`) |
| `-p`, `--port` | `161` | UDP port |
| `-t`, `--timeout` | `2000` | Per-request timeout in milliseconds |
| `-r`, `--retries` | `2` | Retransmissions after a timeout |
| `--max-rep` | `25` | `GETBULK` max-repetitions |
| `--bulk` | on | Use `GETBULK` walking |
| `--no-bulk` | off | Force `GETNEXT` walking |
| `--get` | off | Single `GET` of the given OID |
| `--json` | off | JSON output |
| `-u`, `--user` | | SNMPv3 USM user name |
| `-l`, `--level` | `noAuthNoPriv` | `noAuthNoPriv`, `authNoPriv`, or `authPriv` |
| `-a`, `--auth-proto` | `SHA` | `SHA`, `SHA-256`, or `MD5` |
| `-A`, `--auth-pass` | | SNMPv3 auth passphrase |
| `-x`, `--priv-proto` | `AES` | SNMPv3 privacy protocol (`AES`) |
| `-X`, `--priv-pass` | | SNMPv3 privacy passphrase |
| `--context` | empty | SNMPv3 context name |
| `-h`, `--help` / `--version` | | Help and program version |
| `<host> [root-oid]` | root `1.3.6.1.2.1.1` | Target and optional root OID |

Text output is `net-snmp`-familiar:

```text
.1.3.6.1.2.1.1.1.0 = STRING: "MockOS 1.0"
.1.3.6.1.2.1.1.3.0 = Timeticks: (123456) 0:20:34.56
```

A summary line goes to stderr. Exit status is `0` on success and `1` on failure. `-h` exits `0`.

`--version` prints the program version. SNMP version is `-v` / `--snmp-version`, because Blood's CLI derive reserves `--version`.

## Layout

```text
workspace.blood
snmp/          reusable library
bsnmpwalk/     demo CLI
examples/      library snippets
```

Blood packages keep sources at the package root (`blood new --lib`), not under `src/`.

## Limitations

- Read-only: no `SET`, traps, or informs.
- SNMPv3 privacy is AES-128 only. DES is not implemented.
- Community strings and `noAuthNoPriv` payloads travel without encryption. Do not log secrets.
- One request at a time per client.
- Receive timeouts use a non-blocking socket plus `std.sys.Poll`; Blood 0.0.19 has no public `SO_RCVTIMEO` setter.
- Blood 0.0.19 `std.crypto` publishes HMAC-SHA1/SHA-256 and MD5, but not HMAC-MD5 or raw AES. This library builds HMAC-MD5 from MD5 and implements AES-128-CFB in pure Blood.

## License

MIT. See `LICENSE`.

# `quack_wire`

Pure-[Blood](https://github.com/anomalyco/blood) (`caps: []`, zero runtime dependencies, zero FFI) **DuckDB Quack v3** binary wire protocol codec — byte-for-byte compatible with official DuckDB `v2.0.1` (`LOAD quack; ATTACH 'quack:...'`).

Part of the [`adonm/blood-sql`](../../README.md) monorepo.

## Installation

Add `quack_wire` to your Blood package (targets Blood `v0.0.21`):

```sh
blood pkg add --name quack_wire --path pkg/quack_wire github:adonm/blood-sql@v0.1.0
```

Or directly in `package.blood`:

```blood
deps: [
    Dep {
        name: "quack_wire"
        source: .Git { url: "https://github.com/adonm/blood-sql.git", tag: "v0.1.0", path: "pkg/quack_wire" }
    }
]
```

## Features

- **DuckDB binary framing (`BinaryWriter` / `BinaryReader`)** — standard ULEB128/SLEB128 VarInts, little-endian IEEE-754 `f32`/`f64`, 128-bit `HugeInt`, `optional_idx`, length-prefixed UTF-8 strings, byte slices, key-value string maps, and `0xFFFF`-terminated tagged objects.
- **Full DuckDB `v2.0.1` type & vector codec** — `LogicalType` (primitives, `DECIMAL`, `LIST`, `STRUCT`, `MAP`, `ARRAY`, `ENUM`, `GEOMETRY`, aliases, collations), `StorageVersion::V2_0_0` `VARCHAR`/`BLOB` (`107`/`108`/`109`) plus legacy `102` strings, 64-bit packed `ValidityMask` bitmaps, `FLAT`/`CONSTANT`/`SEQUENCE`/`DICTIONARY` vectors, lossless `LIST(VARCHAR)` columns, and nullable `DataChunkWrapper` framing.
- **All 14 Quack v3 RPC messages** — `ConnectionRequest`, `ConnectionResponse`, `PrepareRequest`, `PrepareResponse`, `FetchRequest`, `FetchResponse`, `SendDataRequest`, `SendDataResponse`, `SuccessResponse`, `DisconnectMessage`, `CancelRequest`, `Acknowledgement`, `HeartbeatRequest`, and `ErrorResponse` (including trailing chunk blobs).

## Usage

```blood
let req = quack_wire.Envelope {
    header: quack_wire.MessageHeader {
        msg_type: .ConnectionRequest
        client_query_id: .Some(1)
    }
    body: .ConnectionRequest(quack_wire.ConnectionRequest {
        auth_string: "secret-token"
        client_duckdb_version: quack_wire.DEFAULT_DUCKDB_VERSION
        client_platform: quack_wire.DEFAULT_PLATFORM
        min_supported_quack_version: quack_wire.PROTOCOL_VERSION
        max_supported_quack_version: quack_wire.PROTOCOL_VERSION
        client_id: "my-blood-client"
        heartbeat_timeout_seconds: 60
    })
}

let bytes = quack_wire.encode_envelope(req)
let decoded = quack_wire.decode_envelope(bytes.view_of())?
assert decoded.header.msg_type == .ConnectionRequest
```

## License

Apache-2.0 — see [LICENSE](../../LICENSE).

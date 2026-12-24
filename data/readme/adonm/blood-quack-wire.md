# blood-quack-wire (`quack_wire`)

Pure-[Blood](https://github.com/anomalyco/blood) (`caps: []`, zero runtime dependencies, zero FFI) **DuckDB Quack v3** binary wire protocol codec — byte-for-byte compatible with official DuckDB `v2.0.1` (`LOAD quack; ATTACH 'quack:...'`).

Lets any Blood client or server speak DuckDB's Quack v3 binary RPC and `StorageVersion::V2_0_0` columnar `DataChunk` wire format without pulling in a full SQL engine.

## Features

- **DuckDB binary framing (`BinaryWriter` / `BinaryReader`)** — standard ULEB128/SLEB128 VarInts, little-endian IEEE-754 `f32`/`f64`, 128-bit `HugeInt`, `optional_idx`, length-prefixed UTF-8 strings, byte slices, key-value string maps, and `0xFFFF`-terminated tagged objects.
- **Full DuckDB `v2.0.1` type & vector codec** — `LogicalType` (primitives, `DECIMAL`, `LIST`, `STRUCT`, `MAP`, `ARRAY`, `ENUM`, `GEOMETRY`, aliases, collations), `StorageVersion::V2_0_0` `VARCHAR`/`BLOB` (`107`/`108`/`109`) plus legacy `102` strings, 64-bit packed `ValidityMask` bitmaps, `FLAT`/`CONSTANT`/`SEQUENCE`/`DICTIONARY` vectors, lossless `LIST(VARCHAR)` columns, and nullable `DataChunkWrapper` framing.
- **All 14 Quack v3 RPC messages** — `ConnectionRequest`, `ConnectionResponse`, `PrepareRequest`, `PrepareResponse`, `FetchRequest`, `FetchResponse`, `SendDataRequest`, `SendDataResponse`, `SuccessResponse`, `DisconnectMessage`, `CancelRequest`, `Acknowledgement`, `HeartbeatRequest`, and `ErrorResponse` (including trailing chunk blobs).
- **Standalone & fuzz-hardened** — self-contained `ColumnType`, `ColumnSpec`, `Value`, `ColumnVector`, and `RowBatch` types with strict allocation, nesting-depth, and varint-overflow bounds; rejects malformed or truncated wire payloads with typed `quack_wire.Error` values instead of trapping.
- **Pure Blood** — `caps: []`, zero runtime dependencies, zero `unsafe`, zero FFI.

## Installation

Add `quack_wire` to your Blood package (targets Blood `v0.0.21`):

```sh
blood pkg add --name quack_wire github:adonm/blood-quack-wire@v0.1.0
```

Or add the dependency directly in `package.blood`:

```blood
deps: [Dep { name: "quack_wire", source: .Git { url: "https://github.com/adonm/blood-quack-wire.git", tag: "v0.1.0" } }]
```

## Usage

### Encode and decode a Quack v3 handshake envelope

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

### Build a `RowBatch` and frame a `PrepareResponse`

```blood
let specs: Vec<quack_wire.ColumnSpec> = [
    quack_wire.ColumnSpec.from_column_type("id", .Int64),
    quack_wire.ColumnSpec.from_column_type("name", .Varchar),
]
let rows: Vec<Vec<quack_wire.Value>> = [
    [.Int64(10), .Varchar("alpha")],
    [.Int64(20), .Null],
]
let batch = quack_wire.RowBatch.from_rows(specs.view_of(), rows.view_of())

let resp = quack_wire.Envelope {
    header: quack_wire.MessageHeader { msg_type: .PrepareResponse }
    body: .PrepareResponse(quack_wire.PrepareResponse.with_schema(
        specs.view_of(),
        [move batch],
        quack_wire.HugeInt { upper: 0, lower: 42 },
        false,
    ))
}

let wire = resp.encode()
let parsed = quack_wire.Envelope.decode(wire.view_of())?
```

### Low-level `BinaryWriter` / `BinaryReader` primitives

```blood
let w = quack_wire.BinaryWriter.new()
w.write_uleb128(2048)
w.write_sleb128(-2053)
w.write_str("hello")
w.write_logical_type(quack_wire.LogicalType.decimal(10, 2))

let r = quack_wire.BinaryReader.from_bytes(w.as_bytes())
assert r.read_uleb128()? == 2048
assert r.read_sleb128()? == -2053
assert r.read_str()? == "hello"
assert r.read_logical_type()? == quack_wire.LogicalType.decimal(10, 2)
```

## Public API (`namespace quack_wire`)

### Protocol Framing (`protocol.blood`)

| Symbol | Description |
|---|---|
| `PROTOCOL_VERSION`, `CONTENT_TYPE`, `ENDPOINT_PATH`, `DEFAULT_DUCKDB_VERSION`, `DEFAULT_PLATFORM`, `DEFAULT_INLINE_ROWS`, `MAX_HEARTBEAT_TIMEOUT_SECONDS` | DuckDB Quack v3 protocol constants (`v3`, `application/vnd.duckdb`, `/quack`) |
| `MessageType` | All 14 Quack v3 message codes + `Invalid` (`to_wire`, `from_wire`, `label`) |
| `MessageHeader`, `Body`, `Envelope` | Full RPC frame (`Envelope.encode`, `Envelope.decode`) |
| `ConnectionRequest`, `ConnectionResponse`, `PrepareRequest`, `PrepareResponse`, `FetchRequest`, `FetchResponse`, `SendDataRequest`, `SendDataResponse`, `CancelRequest`, `Acknowledgement`, `ErrorResponse` | Typed payload structs for all 14 Quack v3 RPC messages (`PrepareResponse.with_schema`, `PrepareResponse.schema`) |
| `write_message_header`, `read_message_header` | Low-level `MessageHeader` framing |
| `encode_envelope`, `decode_envelope` | Encode/decode complete Quack v3 frames including trailing chunk blobs |
| `encode_success_response`, `encode_error_response` | Convenience encoders for `SuccessResponse` and `ErrorResponse` |

### Standalone Types & Columnar Batches (`types.blood`)

| Symbol | Description |
|---|---|
| `Error` (`Error.message`) | Typed codec error (`UnexpectedEof`, `FieldMismatch`, `ExpectedTerminator`, `Overflow`, `InvalidValue`, `UnsupportedType`) |
| `HugeInt`, `format_uuid` | DuckDB 128-bit signed integer (`zero`, `is_zero`, `to_hex_key`) and `8-4-4-4-12` UUID formatter |
| `ColumnType` (`ColumnType.label`) | Standalone columnar storage type (`Null`, `Bool`, `Int64`, `Float64`, `Varchar`, `Date`, `Timestamp`, `Blob`) |
| `LogicalType`, `StructField`, `TYPE_ID_*`, `TYPE_INFO_*`, `VECTOR_TYPE_*` | Full DuckDB v2.0.1 wire `LogicalType` (`primitive`, `decimal`, `list`, `struct_ty`, `map_ty`, `array_ty`, `from_column_type`, `to_column_type`) |
| `ColumnSpec` | Named column descriptor (`ColumnSpec.from_column_type`) |
| `Value` | Scalar value (`ty`, `is_null`, `equals`, `to_display_str`, `cast_to`) |
| `ValidityMask`, `ColumnVector`, `Column`, `RowBatch` | Columnar storage with packed 64-bit validity bitmaps, lossless `LIST(VARCHAR)` support, and row/column builders (`RowBatch.from_vectors`, `from_columns`, `from_rows`, `get_value`, `equals`) |

### Binary Codec (`codec.blood`)

| Symbol | Description |
|---|---|
| `BinaryWriter` | DuckDB `v2.0.1` `BinarySerializer` (`write_uleb128`, `write_sleb128`, `write_f32_le`, `write_f64_le`, `write_hugeint`, `write_optional_idx`, `write_str`, `write_data_ptr`, `prop_*`, `write_logical_type`, `write_column_vector`, `write_list_varchar_vector`, `write_column`, `write_row_batch`, `write_row_batch_wrapper`) |
| `BinaryReader` | DuckDB `v2.0.1` `BinaryDeserializer` (`read_uleb128`, `read_sleb128`, `read_f32_le`, `read_f64_le`, `read_hugeint`, `read_optional_idx`, `read_str`, `read_data_ptr`, `read_str_map`, `read_logical_type`, `read_vector`, `read_column`, `read_row_batch`, `read_row_batch_wrapper`) |
| `validity_mask_byte_len` | Compute DuckDB's 8-byte-aligned validity bitmap size `((count + 63) / 64) * 8` |

## Development

```sh
blood pkg fetch
blood check --all-errors
blood lint quack_wire
blood test
```

## License

Apache-2.0 — see [LICENSE](LICENSE).

# blood-chargewire (`chargewire`)

Pure-[Blood](https://github.com/anomalyco/blood) (`caps: [.Clock, .Random]`, zero `unsafe`, zero FFI) **Chargewire 1.0** (Spec 2.7.1) HTTP / Apache Arrow IPC SQL & ADBC server protocol library.

Provides a complete, transport-agnostic, engine-agnostic Chargewire 1.0 protocol state machine (`Server`, `HttpRequest` -> `HttpResponse`) and rich Apache Arrow IPC wire codec that any Blood database engine (`bsqlite`, embedded analytics engines, Postgres proxies, or custom stores) can plug into by implementing the `SqlBackend` service.

## Features

- **Full Chargewire 1.0 protocol state machine (`protocol.blood`)** — discovery (`GET /chargewire`), health & draining (`GET /chargewire/v1/health`), CORS & preflight `OPTIONS`, RFC 9457 `application/problem+json` errors, request header/body limits (`431`/`413`), OAuth password grant (`POST /auth/token`), **Bearer & HTTP Basic auth** (with `token_expired` distinction), sessions (`POST`/`GET`/`PATCH`/`DELETE`), idle & `idle_in_transaction` eviction, transactions (`commit`/`rollback`/autocommit), statements (sync Arrow streaming, async `Prefer: respond-async`, `Prefer: wait=N`, cancel, statement timeout, multi-partition `interleaved`/`any`, `from_batch` resumption, result retention expiry, `Idempotency-Key`, `Chargewire-Query-Tag`), JSON & Arrow IPC prepared statements, single & partitioned bulk ingest (including mid-upload disconnect hook `on_body_aborted`), and **all 10 Flight SQL metadata endpoints**.
- **Rich Apache Arrow IPC codec (`arrow_wire.blood`)** — strict EOS & bounds validation plus lossless encoding/decoding for `Int8`/`16`/`32`/`64`, `UInt8`/`16`/`32`/`64`, `Float32`/`64`, `Bool`, `Utf8`, `LargeUtf8`, `Binary`, `Date32`, `Time64(us)`, `Timestamp(unit, tz)`, exact 128-bit `Decimal128(p, s)`, bridged FlatBuffers `Interval(YearMonth/DayTime/MonthDayNano)` (`Type = 11`), `List<T>`, `Struct`, bridged FlatBuffers `Map<K, V>` (`Type = 17`, `keysSorted`), `Dictionary`, and `Null`, with **LZ4_FRAME** and **Zstd** body compression.
- **Engine-agnostic `SqlBackend` service (`backend.blood`)** — clean `pub shareable service SqlBackend` with sensible defaults for metadata/options, plus a thread-safe in-memory `SqlBackend.Memory` (`MemoryBackendHandle`) for tests, prototypes, and embedded servers.
- **Minimal dependencies & capabilities** — depends ONLY on Blood's `arrow` package at runtime (`verify` in tests), declares `caps: [.Clock, .Random]`, zero `unsafe`, zero FFI.

## Installation

Add `chargewire` to your Blood package (targets Blood `v0.0.21`):

```sh
blood pkg add --name chargewire --caps Clock,Random github:adonm/blood-chargewire@v0.1.0
```

Or add the dependency directly in `package.blood`:

```blood
deps: [
    Dep {
        name: "chargewire"
        source: .Git { url: "https://github.com/adonm/blood-chargewire.git", tag: "v0.1.0" }
        caps: [.Clock, .Random]
    }
]
```

## Usage

### Serve Chargewire 1.0 with the built-in `SqlBackend.Memory` layer

```blood
let mem = chargewire.MemoryBackendHandle.new()
defer chargewire.MemoryBackendHandle.release(move mem)

let srv = chargewire.Server.new(chargewire.Config {
    server_name: "my-engine"
    server_version: "1.0.0"
    username: "admin"
    password: "secret"
})

provide {
    chargewire.SqlBackend.Memory(move mem.inner.share()),
    std.sys.Clock.Live,
    std.sys.Random.Live,
} {
    // 1. Authenticate
    let auth_resp = srv.handle(chargewire.HttpRequest {
        method: "POST"
        path: "/chargewire/v1/auth/token"
        query: ""
        headers: [("Content-Type", chargewire.MEDIA_JSON)]
        body: std.bytes.of_str("{\"grant_type\":\"password\",\"username\":\"admin\",\"password\":\"secret\"}")
    })
    assert auth_resp.status == 200
}
```

### Plug in your own SQL engine via `SqlBackend`

```blood
layer MyEngineBackend: chargewire.SqlBackend {
    fn server_info() -> chargewire.ServerInfo {
        chargewire.ServerInfo { server_name: "my-db", server_version: "1.0.0" }
    }

    fn execute(
        ctx: chargewire.SessionContext,
        sql: str,
        is_async: bool,
        timeout_ms: Option<u64>,
    ) -> chargewire.ExecResult fails { chargewire.Error } {
        // Dispatch SQL to your engine and return `ExecResult.rows(...)` or `ExecResult.update(...)`
        let schema = chargewire.Schema.new([chargewire.ColumnSpec.new("ok", .Bool)])
        let batch = chargewire.RowBatch.from_columns([chargewire.ColumnVector.from_bool([1])])
        chargewire.ExecResult.rows(move schema, [move batch])
    }

    fn prepare(ctx: chargewire.SessionContext, sql: str) -> chargewire.PrepareInfo fails { chargewire.Error } {
        chargewire.PrepareInfo {
            parameter_schema: arrow.Schema.new([])
            result_kind: .Some(.Rows)
        }
    }

    fn ingest(
        ctx: chargewire.SessionContext,
        target: chargewire.IngestTarget,
        arrow_schema: arrow.Schema,
        schema: chargewire.Schema,
        batches: [chargewire.RowBatch],
    ) -> u64 fails { chargewire.Error } {
        // Write decoded columnar batches into `target.table`
        let total: u64 = 0
        for b in batches { total += b.row_count }
        total
    }
}
```

### Encode and decode rich Arrow IPC streams directly

```blood
let schema = chargewire.Schema.new([
    chargewire.ColumnSpec.with_logical("amount", .Decimal128 { precision: 10, scale: 2 }, true),
    chargewire.ColumnSpec.with_logical("span", .IntervalMdn, true),
    chargewire.ColumnSpec.with_logical("tags", .List { item: Box.new(.Utf8) }, true),
    chargewire.ColumnSpec.with_logical("attrs", .Map { key: Box.new(.Utf8), value: Box.new(.Int32), keys_sorted: false }, true),
])
let batch = chargewire.RowBatch.from_rows(
    schema.columns.view_of(),
    [[.Float64(49.95), .Varchar("1 month 2 days"), .Varchar("[\"a\",\"b\"]"), .Varchar("{\"k\":1}")]],
)

let wire = chargewire.encode_arrow_stream(schema, [move batch], "zstd")?
let (arrow_schema, decoded_schema, decoded_batches) = chargewire.decode_arrow_stream_with_schema(wire.view_of())?
```

## Public API (`namespace chargewire`)

### Protocol State Machine (`protocol.blood`)

| Symbol | Description |
|---|---|
| `MEDIA_JSON`, `MEDIA_PROBLEM`, `MEDIA_ARROW` | Canonical Chargewire media types |
| `HttpRequest`, `HttpResponse`, `Config` | Transport-agnostic HTTP request/response envelopes and server configuration |
| `Server` | Chargewire 1.0 server state machine (`new`, `set_draining`, `on_body_aborted`, `handle`) |
| `bind_sql_parameters`, `parse_query_params`, `parse_prefer_header` | Injection-safe SQL `?`/`$1`/`$name` binding, URL query parser, `Prefer` header parser |

### Engine-Agnostic Backend (`backend.blood`)

| Symbol | Description |
|---|---|
| `SqlBackend` | `pub shareable service` connecting any SQL engine to Chargewire 1.0 (`server_info`, `open_session`, `close_session`, `validate_catalog`, `validate_schema`, `apply_custom_option`, `execute`, `prepare`, `begin_tx`, `commit_tx`, `rollback_tx`, `cancel_statement`, `ingest`, and `list_*` metadata hooks) |
| `MemoryTable`, `MemoryBackendState`, `MemoryBackendHandle`, `SqlBackend.Memory` | Thread-safe in-memory reference `SqlBackend` implementation |

### Rich Arrow IPC Codec & Metadata Builders (`arrow_wire.blood`)

| Symbol | Description |
|---|---|
| `parse_ipc_compression_header`, `codec_from_name` | `Chargewire-IPC-Compression` negotiation (`none`, `lz4_frame`, `zstd`) |
| `MapKeyOrder`, `new_interval_mdn_field`, `field_interval_kind`, `new_map_field`, `field_map_keys_sorted` | FlatBuffers extension bridges for Arrow `Interval` (tag 11) and `Map` (tag 17) |
| `schema_to_arrow`, `table_schema_to_flight_arrow_schema`, `logical_type_to_arrow_field`, `arrow_field_to_logical_type`, `sql_type_to_arrow_field`, `sql_type_to_arrow_type`, `arrow_field_to_sql_name` | Lossless type mapping across `chargewire`, `arrow`, and SQL/Flight SQL metadata |
| `encode_arrow_stream`, `encode_arrow_stream_typed`, `encode_arrow_batches`, `encode_arrow_schema_base64`, `encode_raw_arrow_schema_base64`, `encode_arrow_schema_message` | Arrow IPC stream and encapsulated schema encoders |
| `decode_arrow_batches_strict`, `decode_arrow_stream_strict`, `decode_arrow_stream_with_schema` | Strict EOS-checked, bounds-validated Arrow IPC stream decoders |
| `format_decimal128_checked`, `parse_decimal_to_i128`, `format_mdn_interval`, `parse_interval_to_mdn` | Exact 128-bit decimal and `MonthDayNanoInterval` codecs |
| `build_catalogs_stream`, `build_db_schemas_stream`, `build_tables_stream`, `build_table_types_stream`, `build_primary_keys_stream`, `build_keys_stream`, `build_type_info_stream` | All Flight SQL Arrow metadata stream builders |

### Standalone Types & Columnar Batches (`types.blood`)

| Symbol | Description |
|---|---|
| `Error` (`message`, `sqlstate`, `code`, `http_status`) | Unified typed error for Arrow wire codec and `SqlBackend` operations |
| `ColumnType`, `LogicalType`, `StructField`, `ColumnSpec`, `Schema` | Standalone columnar and rich nested logical type descriptors |
| `Value`, `ValidityMask`, `ColumnVector`, `RowBatch` | Columnar batch storage with 64-bit packed validity bitmaps |
| `ResultKind`, `TxState`, `IngestMode`, `IngestTarget`, `SessionOption`, `SessionContext`, `SqlParams`, `ExecResult`, `PrepareInfo`, `TableSchema`, `CatalogObject`, `DbSchemaInfo`, `TableMetaRow`, `PrimaryKeyRow`, `ForeignKeyRow`, `ServerInfo` | Chargewire protocol & catalog metadata payload types |

## Development

```sh
blood pkg fetch
blood check --all-errors
blood lint chargewire
blood test
```

## License

Apache-2.0 — see [LICENSE](LICENSE).

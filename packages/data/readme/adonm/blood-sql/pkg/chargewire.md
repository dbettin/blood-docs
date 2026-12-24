# `chargewire`

Pure-[Blood](https://github.com/anomalyco/blood) (`caps: [.Clock, .Random]`, zero `unsafe`, zero FFI) **Chargewire 1.0** (Spec 2.7.1) HTTP / Apache Arrow IPC SQL & ADBC server protocol library.

Part of the [`adonm/blood-sql`](../../README.md) monorepo.

## Installation

Add `chargewire` to your Blood package (targets Blood `v0.0.21`):

```sh
blood pkg add --name chargewire --path pkg/chargewire --caps Clock,Random github:adonm/blood-sql@v0.1.0
```

Or directly in `package.blood`:

```blood
deps: [
    Dep {
        name: "chargewire"
        source: .Git { url: "https://github.com/adonm/blood-sql.git", tag: "v0.1.0", path: "pkg/chargewire" }
        caps: [.Clock, .Random]
    }
]
```

## Features

- **Full Chargewire 1.0 protocol state machine (`protocol.blood`)** — discovery (`GET /chargewire`), health & draining (`GET /chargewire/v1/health`), CORS & preflight `OPTIONS`, RFC 9457 `application/problem+json` errors, request header/body limits (`431`/`413`), OAuth password grant (`POST /auth/token`), Bearer & HTTP Basic auth, sessions, transactions, sync/async/partitioned statements, prepared statements, bulk ingest, and all 10 Flight SQL metadata endpoints.
- **Rich Apache Arrow IPC codec (`arrow_wire.blood`)** — strict EOS & bounds validation plus lossless encoding/decoding for `Int`/`UInt`/`Float`/`Bool`/`Utf8`/`LargeUtf8`/`Binary`/`Date32`/`Time64`/`Timestamp`, exact 128-bit `Decimal128`, bridged FlatBuffers `Interval` & `Map`, `List`, `Struct`, `Dictionary`, and `Null`, with **LZ4_FRAME** and **Zstd** body compression.
- **Engine-agnostic `SqlBackend` service (`backend.blood`)** — `pub shareable service SqlBackend` plus thread-safe in-memory `SqlBackend.Memory` (`MemoryBackendHandle`).

## Usage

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

## License

Apache-2.0 — see [LICENSE](../../LICENSE).

# boapi

Spec-first **OpenAPI 3.0 & 3.1 → Blood** code generator coupling **models + `@derive(http.Api)` server contracts + ergonomic typed SDK clients**, built in pure Blood `0.0.26` with zero FFI.

## Highlights

- **Coupled single-spec generation (`mode = "all"`):** emits three clean, deterministic files from one OpenAPI 3.0 or 3.1 spec (YAML or JSON):
  - `models.gen.blood` — `@derive(std.Json, Eq, Show)` structs, string enums (with `.as_str()` / `.from_str()`), `allOf` merged structs, `oneOf`/`anyOf` tagged unions, Blood keyword escaping paired with `@std.Json(rename: "...")`, and inline `.validate()` methods enforcing OpenAPI constraints (`minLength`, `maxLength`, `minimum`, `maximum`, `exclusiveMinimum`, `exclusiveMaximum`, `minItems`, `maxItems`).
  - `server.gen.blood` — Blood-native `@derive(http.Api)` `service` contract with `@http.get`/`post`/`put`/`patch`/`delete`, `@http.body`, `@http.query_params`, `@http.headers`, `@http.cookies`, `http.ParamValue` impls for OpenAPI string enums, domain error enum implementing `http.Status` & RFC 9457 `http.Problem`, and `loopback_client()` for zero-socket tests via `http.Call.Loopback`.
  - `sdk.gen.blood` — Speakeasy/Stainless-inspired ergonomic typed SDK over `needs { http.Client }` with typed `Auth` (generated from `components.securitySchemes`), `ClientConfig`, structured `SdkError` (with automatic RFC 9457 `http.ProblemDetails` decoding), URL/query percent-encoding, and tag-grouped resource sub-clients (`client.pets().list_pets(...)`) plus top-level methods. 100% testable without sockets via `http.Client.Stub`.
- **Deterministic manifest & CI drift detection:** writes `boapi.manifest` with sorted SHA-256 digests; `boapi check` verifies byte-for-byte freshness and `--prune` removes stale generated files safely.
- **Built-in developer & LLM agent tooling:**
  - `boapi lint [--strict] [--json]` — checks OpenAPI quality & Blood codegen readiness (unresolved `$ref`, missing/duplicate `operationId`, path template vs parameter mismatches, duplicate route shapes, untyped schemas).
  - `boapi diff <old-spec> <new-spec> [--json]` — breaking-change detector (removed operations/fields/enum values, newly required params/fields, type or success-status changes) exiting `1` on breaking changes.
  - `boapi inspect [--json]` — compact summary of endpoints, auth helpers, schemas, and generated Blood symbol names designed for both humans and LLM coding agents.

## Quickstart

### Zero-Install `blood run` (`go tool` / `go generate` Style)

Pin `boapi` in a `tools/` workspace member and run it via `blood run` with zero global installation:

```blood
// tools/package.blood (workspace member)
Package {
    name: "tools"
    src: "."
    deps: [
        Dep { name: "boapi", source: .Git { url: "https://github.com/immannino/boapi.git", tag: "v0.1.2" }, caps: [.Env, .Fs, .Stdio] }
    ]
}

// tools/boapi.blood — 1-line CLI shim
namespace tools.boapi
pub fn main() -> u8 { provide { std.sys.Host } { boapi.cli_main() } }
```

```sh
blood run tools.boapi -- generate
blood run tools.boapi -- check
blood run tools.boapi -- diff old.yaml openapi.yaml
```

For multi-tool `go generate ./...` scripts, call `boapi.exec(["generate", "--config", "boapi.toml"])` (returns `u8` exit status) or `boapi.run_cli(args)` (returns `Outcome { code, stdout, stderr }` in-process).

### Or Build the Standalone CLI Binary

Build the CLI with Blood `0.0.26`:

```sh
blood build boapi.main -o target/boapi
```

Scaffold a new API project and generate code:

```sh
./target/boapi init
./target/boapi generate
./target/boapi check
./target/boapi lint
./target/boapi inspect
```

## Configuration (`boapi.toml`)

```toml
spec = "openapi.yaml"              # .yaml, .yml, or .json (OpenAPI 3.0 & 3.1)
out = "src/api"                    # Output directory for *.gen.blood & boapi.manifest
namespace = "api"                  # Blood namespace for generated files
mode = "all"                       # "all" | "models" | "server" | "sdk"
service_name = "Petstore"          # Defaults to PascalCase(info.title) or "Api"
group_by_tag = true                # Emit tag-grouped SDK sub-clients (e.g. client.pets())
emit_validation = true             # Emit .validate() methods on generated structs
emit_problem_details = true        # Emit http.Problem impl & ProblemDetails decoding on SDK errors
emit_loopback_helpers = true       # Emit loopback_client() helper for http.Call.Loopback tests
sdk_retry_defaults = true          # Default ClientConfig.max_retries = 3 (0 when false)
sdk_default_timeout_ms = 30000     # Default ClientConfig.timeout_ms

# Optional custom OpenAPI schema/format overrides:
[[type_overrides]]
format = "uuid"
blood_type = "str"
```

## Using Generated Code

### Server (`@derive(http.Api)` + `http.Call.Loopback`)

Implement a Blood `layer` for the generated service and test it in-process without sockets:

```blood
test "in-process server round-trip" {
    provide { PetstoreInMemory, Petstore.Http.App, http.Call.Loopback } {
        let api = loopback_client()
        let created = api.create_pet(CreatePetRequest { name: "Biscuit", type_: "corgi" })?
        assert api.get_pet(created.id, .None)?.name == "Biscuit"
    }
}
```

### Typed SDK (`needs { http.Client }` + `http.Client.Stub`)

```blood
test "typed SDK over stub transport" {
    provide { http.Client.Stub(.empty()) } {
        http.ClientStubCtrl.on_get("/v2/store/inventory", 200u16, "{\"available\":7}")
        let cfg = ClientConfig.new("https://api.petstore.example/v2")
            .with_auth(Auth.bearer_auth("tok_live_123"))
        let client = PetstoreClient.with_config(cfg)
        assert client.store().get_inventory()?.lookup("available") == .Some(7i64)
    }
}
```

See [examples/petstore](examples/petstore) for a complete, checked-in OpenAPI 3.1 specification, its generated `models.gen.blood` / `server.gen.blood` / `sdk.gen.blood`, and passing end-to-end tests.

## CLI Reference

| Command | Description | Exit Codes |
|---|---|---|
| `boapi init [--dir DIR] [--force]` | Scaffold starter `boapi.toml` + `openapi.yaml` | `0` ok, `2` error |
| `boapi generate [--config FILE \| --spec FILE --out DIR] [--mode ...] [--prune] [--json]` | Generate Blood code and update `boapi.manifest` | `0` ok, `2` error |
| `boapi check [--config FILE \| --spec FILE --out DIR] [--mode ...] [--json]` | Byte-for-byte drift check against `boapi.manifest` | `0` clean, `1` drift, `2` error |
| `boapi lint [--config FILE \| --spec FILE] [--strict] [--json]` | Lint OpenAPI spec for quality & codegen readiness | `0` clean, `1` issues, `2` error |
| `boapi diff <old-spec> <new-spec> [--json]` | Detect breaking vs non-breaking API changes | `0` compatible, `1` breaking, `2` error |
| `boapi inspect [--config FILE \| --spec FILE] [--json]` | Compact endpoint, auth, schema & Blood symbol summary | `0` ok, `2` error |
| `boapi version` / `boapi --help` | Print version or usage | `0` |

## Development

```sh
blood check
blood lint
blood test
blood build boapi.main -o target/boapi
./target/boapi check --config examples/petstore/boapi.toml
```

## License

MIT — see [LICENSE](LICENSE).

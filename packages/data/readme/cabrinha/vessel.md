<p align="center">
  <img src="assets/logo.png" width="160" alt="vessel logo">
</p>

<h1 align="center">vessel</h1>

<p align="center">
  <a href="https://github.com/cabrinha/vessel/actions/workflows/ci.yml"><img src="https://github.com/cabrinha/vessel/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <img src="https://img.shields.io/badge/blood-0.0.22-crimson" alt="Blood 0.0.22">
  <img src="https://img.shields.io/badge/license-MIT-blue" alt="License: MIT">
</p>

**A native Kubernetes client for [Blood](https://blood-lang.org).**

*Blood flows through vessels, and vessels carry containers.*

`vessel` is a lean, zero-cluster-testable Kubernetes API client built on Blood's first-party `http` and `yaml` packages, designed to pair naturally with [`vitals`](https://github.com/cabrinha/vitals) (OpenTelemetry).

## Install

No `--name` flag needed — `vessel` is a valid Blood package identifier:

```sh
blood pkg add github:cabrinha/vessel@v0.2.3
```

## Quick start

```blood
let cfg: vessel.KubeConfig = vessel.KubeConfig.from_env()?
let client: vessel.KubeClient = vessel.KubeClient.new(move cfg)

let pods: vessel.ResourceList<vessel.Pod> = client.pods("default").list()?
```

### Local dev (`kubectl proxy`)

Blood's default `http.Client.Live` refuses cleartext `http://` and private/loopback IPs. When talking to `kubectl proxy --port=8001`, provide `http.ClientFetch` explicitly:

```blood
let fetch_cfg = http.ClientFetchConfig {
    allow_http: true,
    allow_private_ips: true,
}
provide {
    http.DnsLookup,
    http.ClientFetch(fetch_cfg),
} {
    let client = vessel.KubeClient.new(vessel.KubeConfig.new("http://127.0.0.1:8001"))
    let pods = client.pods("default").list()?
}
```

## What's included

- **Core Kubernetes types** ([`src/types.blood`](src/types.blood)): `KubeError` (`Config`, `Http`, `ApiStatus`, `Json`, `Io`, `Gone`), `TypeMeta`, `ObjectMeta` (`r#namespace`), `OwnerReference`, `ListMeta`, `Status`, `ListOptions`, `PatchType` (`StrategicMerge`, `Merge`, `JsonPatch`, `ServerSideApply`), `ApiResource` (core `/api/v1`, grouped `/apis/<g>/<v>`, and `ApiResource.crd`), `WatchEventKind`, and `WatchEvent` (`.decode_object<T>()`).
- **Config loading** ([`src/config.blood`](src/config.blood)): `KubeConfig.in_cluster()` (reads `KUBERNETES_SERVICE_HOST`/`PORT` and ServiceAccount files via `std.sys.Env` + `std.sys.Fs`), `KubeConfig.from_yaml()` (via `pkg/yaml` + base64 CA decode), and `KubeConfig.from_env()`.
- **REST client & watch decoder** ([`src/client.blood`](src/client.blood)): `KubeClient` (`get_raw`, `list_raw`, `create_raw`, `replace_raw`, `patch_raw`, `delete_raw`, `get_status_raw`, `patch_status_raw`), `410` → `KubeError.Gone`, JSON `Status` error decoding, and `parse_watch_events(ndjson)`.
- **Typed resource clients** ([`src/resources.blood`](src/resources.blood)): `KubeObject`, `ResourceList<T>`, `ResourceClient<T>`, and built-in models for `Namespace`, `ConfigMap`, `Secret`, `Pod`, `Deployment`, `Lease`, and `Event` (`client.pods("default").list()?`, etc.).
- **Watch loop helper** ([`src/watch.blood`](src/watch.blood)): `WatchState`, `WatchStepOutcome`, `apply_watch_events`, and `list_watch_step` with bookmark tracking and automatic `410 Gone` relist recovery.
- **Leader election** ([`src/lease.blood`](src/lease.blood)): `LeaseConfig`, `LeaseOutcome`, and `try_acquire_or_renew_at` over `coordination.k8s.io/v1` `Lease` objects.
- **Controller primitives** ([`src/controller.blood`](src/controller.blood)): `WorkKey`, `ReconcileResult`, `ControllerConfig`, `backoff_delay_ms`, and deduplicating FIFO `WorkQueue` with retry tracking.
- **Zero-cluster tests** ([`src/vessel_tests.blood`](src/vessel_tests.blood)): runs entirely over `http.Client.Stub`, `std.sys.MemFs`, and fake `std.sys.Env`.

## Known Blood `0.0.22` limitation

`http.Client.Live` / `ClientFetchConfig` does not yet support per-client custom CA bundles or client-certificate mTLS (tracked in [anomalyco/blood#2936](https://github.com/anomalyco/blood/issues/2936)). In-cluster bearer-token auth works via a custom `std.sys.TlsRoots` layer returning `ca.crt`, and local dev works via `kubectl proxy` or a token-based kubeconfig context.

## Development

```sh
blood pkg fetch
blood check --all-errors
blood lint
blood test
blood test --release
```

## License

[MIT](LICENSE)

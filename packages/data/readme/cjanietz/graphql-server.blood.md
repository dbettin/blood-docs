# graphql-server.blood

Embed GraphQL in a Blood application. Compile a schema, validate operations
and execute queries with your own resolvers. The optional [HTTP adapter](docs/http.md)
shares the core's version and lives in the same repository.

## Install from GitHub

Use Blood 0.0.20 with its matching std-store and Clang 16 or newer.
From a client package, run

```sh
blood pkg add github:cjanietz/graphql-server.blood --name=graphql_server --branch=main
blood pkg lock
```

Commit the client lockfile to keep the resolved server and parser revisions.
The core requires no grants. To try it from an empty directory, first create
`package.blood` containing `Package { name: "client" }`, run the commands
above, then save the [query example](examples/query.blood.example) as
`query_tests.blood` in that directory.

```sh
blood test -k 'consumer greeting'
```

The example resolves `{ hello }` against `type Query { hello: String! }`
and checks the exact response `{"data":{"hello":"Ada"}}`.
For a network endpoint, follow the [HTTP workspace quickstart](docs/http.md).
See [schema compilation](docs/schema.md) and [request preparation](docs/validation.md)
for the next steps.

## Develop locally

From the repository root run

```sh
blood pkg fetch
sh tests/consumer.sh
```

The [basic example](examples/basic.blood.example) runs in a separate package and checks that `graphql_server.version()` returns `"0.1.0"` without requiring any grants.

See [development](docs/development.md) for setup and local Git exclusions.

The [architecture notes](docs/architecture.md) describe native HTTP integration and compiler experiments. The [roadmap](docs/roadmap.md) lists planned server features.

[Contributing](CONTRIBUTING.md) · [Security reports](SECURITY.md) · [Changelog](CHANGELOG.md)

[Execute a prepared operation](docs/execution.md) or [configure a direct server](docs/server.md).

## Integrations

- [Native HTTP adapter and loopback example](docs/http.md)
- [Resource budgets and cancellation](docs/protections.md)
- [Caches, persisted operations and telemetry](docs/extensions.md)
- [Event sources, SSE and WebSocket sessions](docs/subscriptions.md)

Run `sh tests/http.sh fetch` after the core fetch, then `sh tests/verify.sh`
for offline debug, release, external consumer and loopback checks. The
loopback test binds an ephemeral port on 127.0.0.1. Streaming protocol tests
use in-memory frames. See the [coverage notes](docs/roadmap.md).

Both packages are available under the [MIT license](LICENSE).

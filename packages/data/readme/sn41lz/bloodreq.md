# bloodreq

An HTTP, REST and GraphQL client, collection runner, load tester and local web UI in one 3.2 MB
native binary. No Electron, no account, no runtime. Written in [Blood](https://github.com/anomalyco/blood) 0.0.23.

![The bloodreq web UI: request index, editor, and a response with its timing drawn to scale](docs/ui.png)

```sh
bloodreq GET https://api.github.com/zen           # one request
bloodreq run examples/api.http                    # a collection, with checks
bloodreq bench http://localhost:8766/ -n 5000     # load
bloodreq ui --collection examples                 # http://localhost:8765
```

## Build

You need Blood 0.0.23 and Clang 16 or later.

```sh
blood pkg fetch        # once, for Blood's own http and TLS packages
blood build --release -o bloodreq
```

There is a small API built in to try things on: `bloodreq demo` listens on port 8766, and both files
in `examples/` run against it.

## Send a request

```sh
bloodreq POST :3000/items -d '{"name":"bolt"}' --json
bloodreq GET {{host}}/me --env .env -H "Authorization: Bearer {{token}}"
bloodreq https://api.example.com/graphql --graphql '{ me { id } }'
bloodreq PUT https://api.example.com/doc -d @doc.json --curl    # print the curl command instead
```

The output has the status, total time, size, time per phase, headers and formatted JSON. `--raw`
writes only the body, `--headers-only` leaves it out, `-L` follows redirects and `--fail` exits 1
on a 4xx or 5xx. `bloodreq --help` lists the rest.

## Run a collection

`run` takes a `.http` file (the VS Code REST Client and JetBrains format) or a Postman v2.1
collection, sends its requests in order, and exits 1 if any fails.

```
  #  RESULT  STATUS        TIME        SIZE  CHECKS  REQUEST
  1  pass    200        1.71 ms        37 B     3/3  GET    Service is up
  2  pass    200       0.375 ms        40 B     2/2  POST   Log in
  3  pass    200       0.323 ms        41 B     2/2  GET    Who am I, with the captured token
```

Checks are comments, so other editors still open the file:

```http
### Log in
# @name login
# @assert status == 200
# @assert json.token exists
# @capture token = json.token
POST {{host}}/login
Content-Type: application/json

{ "user": "ada", "password": "engine" }

### Who am I
# @assert json.roles contains "admin"
# @assert time < 500
GET {{host}}/me
Authorization: Bearer {{token}}
```

| | |
|---|---|
| Subjects | `status`, `time` (ms), `size` (bytes), `body`, `header.Name`, `json.path[0].to.value` |
| Operators | `==` `!=` `<` `<=` `>` `>=` `contains` `exists` `missing` |
| Variables | `@name = value` in the file, `--env .env`, `--var name=value`; later ones win |
| Built in | `{{$guid}}` `{{$timestamp}}` `{{$isoTimestamp}}` `{{$randomInt 1 10}}` `{{$processEnv NAME}}` `{{$dotenv NAME}}` |
| Earlier responses | `{{login.response.body.$.token}}`, `{{login.response.headers.Location}}` |

A request with no checks passes when its status is below 400.

`bloodreq import postman.json -o api.http` converts a Postman collection: folders, variables,
inherited auth, and raw, form and GraphQL bodies.

**Test scripts.** There is no JavaScript engine. Common one-line assertions in JetBrains and Postman
scripts (`client.assert(response.status === 200)`, `pm.response.to.have.status(200)`,
`pm.expect(json.id).to.eql(1)`, `pm.environment.set(...)`) become checks and captures. Anything
else is listed as skipped in the report, never silently passed.

## Load test

`bench` sends `-n` requests over `-c` connections, one Blood task per connection in a single task
scope, and prints requests per second, throughput, min/p50/p95/p99/max latency, a histogram and the
status counts. One extra request goes first, to find out early if the server is unreachable. It exits
1 if any request got no response; error statuses are counted but don't fail the run.

## Web UI

`bloodreq ui` serves one embedded page. Requests go out from the bloodreq process, so CORS never
applies. You can edit the method, URL, headers, body and variables, see the response with its
timing drawn to scale, and copy any request as curl. Edits last until you reload; your files are
never written.

- It listens on 127.0.0.1 only, checks the `Host` header, and refuses API calls from other web pages.
- The last 100 requests are kept in `~/.bloodreq/history.json`, readable only by you. Variables are
  stored as `{{names}}`, but a secret typed straight into a header or body is stored as typed.

## Benchmarks

![bloodreq benchmarks vs curl, Python urllib, and Node.js fetch](docs/benchmarks.svg)

Apple M5 (10 cores), macOS 27.2.1, release build. Each `bench` row is the median of three runs
against `bloodreq demo` (a 37-byte JSON reply) over loopback.

| Single HTTP GET (cold start → body) | Median | vs `bloodreq` |
|---|---:|---:|
| **`bloodreq`** (Blood) | **2.9 ms** | 1× |
| `curl` (C) | 6.2 ms | 2.1× slower |
| `python3` (`urllib`) | 45.7 ms | 15.6× slower |
| `node` (`fetch`) | 96.8 ms | 33.1× slower |

| Concurrent load (`16` connections, loopback) | Requests/s | vs `bloodreq` |
|---|---:|---:|
| **`bloodreq bench`** (Blood) | **91,095 req/s** | 1× |
| `node` (`fetch`, 16 workers) | 16,621 req/s | 5.5× slower |

| Connections | Requests/s | p50 | p95 | p99 |
|---:|---:|---:|---:|---:|
| 1 | 25,065 | 0.035 ms | 0.057 ms | 0.108 ms |
| 16 | 91,095 | 0.168 ms | 0.261 ms | 0.391 ms |
| 64 | 114,968 | 0.467 ms | 0.955 ms | 1.64 ms |

Client and server share the machine and its cores, so this shows what bloodreq can generate, not what
a server behind a network would do.

| | |
|---|---:|
| Binary | 3,188,709 bytes |
| `bloodreq --version`, start to exit | 2.9 ms |
| `bloodreq ui`, start to the whole page received | 3.4 ms |
| `bloodreq ui`, memory after serving the page | 4.2 MiB |

Times are medians of 100 runs (40 for the UI) and include creating the process, which takes 1.9 ms on this machine
for `/usr/bin/true`.

## Limits

- HTTPS is TLS 1.3 only, through Blood's own TLS library, which has not had an independent audit.
  Servers that stop at TLS 1.2 can't be reached.
- HTTP/1.1 only. No proxies, client certificates, cookie jar or file uploads from Postman form data.
- `-d` and collection bodies must be UTF-8. Responses can be any bytes, up to 64 MiB.
- Latency in `bench` is measured per connection as it goes (closed loop), so a stalled server
  lowers the request rate instead of queueing up late requests.

## Develop

```sh
blood check && blood lint && blood test
```

The 59 tests cover the parsers and formatting, and run the client, runner, load tester and UI API
over real loopback sockets. The page is `web/index.html`; run `tools/embed-page.sh` after editing it.

MIT licensed.

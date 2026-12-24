# blood-hub

A small, read-only Hugging Face model Hub client toolkit for Blood 0.0.19. It builds safe
`huggingface.co` URLs, parses model metadata and `siblings`, produces bounded download
plans, and strictly validates resumable byte-range responses. Network access is injected
through a one-method `hub.Transport` service, so the package itself contains no sockets,
TLS, HTTP implementation, credentials, token handling, or file writes.

> [!WARNING]
> **Pre-alpha, read-only, not for production.** This package targets the Hugging Face Hub
> HTTP API shape as fixtures, not a guarantee of current service behavior. Blood's TLS and
> cryptography (used by the official `pkg/http` client when you provide a real transport) are
> early pre-alpha and unaudited; their APIs will change. There is no authentication or
> private/gated repository support, no live download implementation, and no checksum
> verification of downloaded bytes. Use only for public, read-only work with a transport you
> trust and whose limits you enforce.

## What works now (exact scope)

### 1. Safe URL construction (`hub/url.blood`)

All URLs are hard-coded to `https://huggingface.co`; callers cannot supply an origin.

| Function | Result |
|---|---|
| `model_api_url(repo)` | `https://huggingface.co/api/models/{repo}?blobs=true` |
| `model_revision_api_url(repo, revision)` | `https://huggingface.co/api/models/{repo}/revision/{revision}?blobs=true` |
| `file_url(repo, revision, path)` | `https://huggingface.co/{repo}/resolve/{revision}/{encoded-path}` |
| `encode_path_segment(segment)` | RFC 3986 unreserved bytes kept; everything else `%XX` uppercase |

Validation rules, enforced by `validate_repo`, `validate_revision`, and `validate_path`:

- **Repository:** exactly `owner/name`. Each segment is 1–96 bytes of ASCII
  `[A-Za-z0-9._-]`, is not `.` or `..`, and the whole id is at most 200 bytes. Single-segment
  names, extra slashes, whitespace, `%`, `?`, `#`, and controls are rejected.
- **Revision:** one path segment of 1–128 bytes from `[A-Za-z0-9._-]`, not `.` or `..`.
  Simple branches, tags, and commit SHAs are in scope. Slashed refs such as `refs/pr/1`
  are intentionally rejected; pass a commit SHA or simple ref name.
- **File path:** 1–1024 bytes and at most 128 `/`-separated segments. Empty paths, leading
  or trailing `/`, empty segments (`a//b`), `.`/`..` segments, backslashes, and ASCII
  control bytes (`< 0x20` and `0x7f`) are rejected. Spaces, Unicode, `?`, `#`, `%`, and
  other non-control UTF-8 bytes are allowed and percent-encoded per segment, so they can
  never inject a query, fragment, or additional path structure.

Every failed validation reports `UrlError.Repo`, `UrlError.Revision`, or `UrlError.Path`
with a short reason.

### 2. Model metadata and sibling parsing (`hub/metadata.blood`)

`parse_model_info(json) -> ModelInfo fails { MetadataError }` decodes a model API metadata
object and returns a reduced, owned model:

- `id` (or fallback `modelId`) is required and must pass `validate_repo`;
- `sha`, `private`, `gated`, `disabled`, `tags`, and `siblings` are supported;
- `gated` accepts a boolean, a non-empty string (`"auto"`, `"manual"`, …), or `null`;
  other types fail;
- unknown top-level, sibling, and LFS fields are ignored by the JSON decoder;
- `siblings` must be present (it may be empty), and each entry needs a safe `rfilename`;
- duplicate sibling paths fail;
- a non-empty `blobId` is retained; an empty one fails;
- an `lfs` object requires `sha256` (exactly 64 ASCII hex digits) and `size`;
  `pointerSize` is optional;
- `size` comes from the sibling's `size`, otherwise `lfs.size`; if both are present and
  disagree, parsing fails; if neither is present, `size` is `None`;
- wrong JSON types, missing required fields, trailing/malformed JSON, and unsafe paths fail
  closed.

The parser does not read model cards, tree listings, dataset/space metadata, or gated
status details beyond the fields above.

### 3. Bounded download plans (`hub/plan.blood`)

`build_plan(info, repo, revision, limits = PlanLimits {})` returns a `DownloadPlan` in
metadata sibling order. Every planned file carries its validated `path`, required `size`,
percent-encoded revision-pinned resolve `url`, and optional LFS `sha256`.

Default limits:

| Limit | Default | Failure |
|---|---|---|
| files | 64 | `PlanError.TooManyFiles` |
| one file size | 8 GiB (8,589,934,592 bytes) | `PlanError.FileTooLarge` |
| total size | 16 GiB (17,179,869,184 bytes) | `PlanError.TotalTooLarge` |

Limits are inclusive maxima. Planning also fails with `PlanError.NoFiles` for an empty
sibling list, `PlanError.UnknownSize` if any sibling has no known size, `PlanError.DuplicatePath`,
or `PlanError.Url` for an invalid target/path. Overflow-safe running-total checks are used.
There is no filtering or pattern selection: the plan covers all siblings in `info`.

### 4. Resumable range response validation (`hub/range.blood`)

`validate_range_response(resp, expectation)` validates a buffered response against
`RangeExpectation { start, end, total, etag }` where `start` and `end` are **inclusive**
byte offsets and `total` is the known complete file size. It never writes or appends
bytes; it returns one of:

- `RangeOutcome.Partial { start, end, total, etag }` — usable as a chunk to append at
  `start` (the caller owns the transport's response body);
- `RangeOutcome.Complete { total, etag }` — the server returned the whole representation;
  the caller must replace any partial file, never append it.

Validation rules:

- **Expectation:** `total > 0`, `start <= end`, `end < total`, and an optional `etag` must
  be non-empty. Violations fail with `RangeError.InvalidExpectation`.
- **`206 Partial Content`:**
  - exactly one `Content-Range` header is required and must parse as strict
    `bytes start-end/total` (no `*`, no wrong unit, no extra members, no overflow);
  - parsed `start`, `end`, and `total` must all equal the expectation;
  - when an expected `ETag` is supplied, the response must carry an `ETag` whose trimmed
    text equals it exactly (missing counts as a mismatch);
  - the body length must be exactly `end - start + 1`;
  - an optional `Content-Length` must be a valid decimal equal to the body length;
  - duplicate `Content-Range`, `Content-Length`, or `ETag` headers fail.
- **`200 OK`:** accepted only when `start == 0`; the body must be exactly `total` bytes,
  optional `Content-Length` must equal the body length, and optional `ETag` matching
  follows the same rule. A `200` for `start > 0` fails with `RangeError.UnexpectedFull`
  so a full response can never be appended at a non-zero offset.
- **Everything else:** other statuses (including `404` and `416`) fail with
  `RangeError.UnexpectedStatus`; missing `Content-Range`, malformed values, length
  mismatches, and ETag mismatches fail with their specific `RangeError` variants.

`range_header_value(start, end)` returns the HTTP header value `bytes start-end` and checks
`start <= end`. `parse_content_range(value)` exposes the strict header parser.

ETag handling is an exact trimmed-string comparison only: no weak/strong validator
semantics are inferred, and no ETag is generated. Actual payload bytes and LFS SHA-256
digests are not verified here.

### 5. Injected-transport client (`hub/client.blood`, `hub/types.blood`)

`hub.Transport` is a single read-only operation:

```blood
pub service Transport {
    fn get(req: Request) -> Response fails { TransportError };
}
```

`Request` contains the full URL, a small set of headers, and `max_response_bytes`.
`Response` contains `status`, text headers, and raw body bytes. `TransportError` carries a
short `detail`. Transports own TLS, DNS, timeouts, redirects, connection pooling, buffering
limits, and trust roots. In particular, a production transport should pass
`req.max_response_bytes` to its HTTP client and return raw, undecompressed bytes for range
requests so byte offsets stay meaningful.

`Client.new(repo, revision, max_response_bytes = 8_388_608)` validates its target and
provides three operations:

- `fetch_model_info()` — sends `GET model_revision_api_url(repo, revision)` with only
  `Accept: application/json`; accepts any 2xx, rejects other statuses with
  `ClientError.HttpStatus`, rejects bodies over the byte ceiling, validates UTF-8, and
  parses metadata. No `Authorization` or credential header is ever added.
- `plan_download(info, limits = PlanLimits {})` — wraps `build_plan` for the client's
  target.
- `fetch_range(path, expectation)` — sends `GET file_url(...)` with
  `Accept-Encoding: identity` and `Range: bytes start-end`; validates with
  `validate_range_response` and returns a `RangeOutcome`. It never adds credentials.
  The transport must follow HTTPS redirects and must not transparently decompress the
  body.

Client failures are `ClientError.Url`, `.Transport`, `.HttpStatus`, `.ResponseTooLarge`,
`.Metadata`, `.Plan`, or `.Range`. The post-receipt size check is a backstop; the injected
transport remains responsible for bounding buffering and time.

## What is deliberately absent

- No implementation of HTTP, TLS, DNS, sockets, redirects, or retries.
- No access tokens, credentials, cookies, login flows, gated-repository acceptance, or
  private repositories. Public repositories only.
- No file writes, partial-file management, resume-state storage, checksum verification,
  or CLI.
- No live model downloads, network tests, or committed credentials.
- No filters/globs in plans, no tree-listing API parsing, no LFS batch API, no datasets or
  Spaces, and no slashed revision refs.
- No request bodies or methods other than GET.

## Wiring Blood's official `http` client

This repository's tests use an in-memory scripted `Transport`; the package has no external
dependencies. To use real HTTPS, add Blood's official `http` package in your application
(`blood pkg add http` prints the exact 0.0.19 manifest `Dep` and `Grant` lines) and adapt
it to `hub.Transport`:

1. Implement a small `layer ...: hub.Transport needs { http.Client }` whose `get` builds
   `http.ClientRequest.get(req.url)`, adds each `hub.Header` with `.with_header`, sets
   `.with_max_response_bytes(req.max_response_bytes)`, and executes through the official
   redirect helper (`http.execute_with_redirects` with an explicit `http.RedirectConfig`) or
   `http.Client.execute` when no redirects are expected. Do not add any authorization
   header inside the adapter.
2. Map `http.ClientResponse` back into `hub.Response`: copy `status`, copy header entries
   (decode raw field bytes as text; the Hub range headers are ASCII), and copy the raw
   `body: Vec<u8>`. Convert any `http.ClientError` into `hub.TransportError` with a short
   detail, without embedding credentials.
3. Provide an official `http.Client` such as `http.ClientFetch(http.ClientFetchConfig.default())`
   (single-hop HTTP/1.1) alongside your adapter. `ClientFetch` is single-hop and refuses
   cleartext and private IPs by default; `execute_with_redirects` handles HTTPS redirects.
   Hub's resolve URL may redirect to a CDN, so redirect handling or a direct response is
   required for real file reads.

Caveats from Blood 0.0.19's `pkg/http`: TLS and cryptography are early pre-alpha and
unaudited; `ClientFetch` uses IPv4-only dialing, has no pooling/keep-alive, and enforces
phase timeouts; `Client.Reactor` adds pooling/streaming with fail-closed cleartext and
private-IP policies. APIs are expected to change. This package does not abstract those
policies away: your transport choice defines the security boundary.

## Tests and tooling

```sh
make check       # blood check hub
make test        # blood test hub --release
make test-debug  # blood test hub
make lint        # blood lint hub
```

All 9 tests are offline and fixture-driven. They load `hub/fixtures/model_*.json` and
`range_*.txt` and supply simulated responses through `FixtureTransport`, which also asserts
the expected URL, `Range`/`Accept`/`Accept-Encoding` headers, byte ceiling, and the absence
of `Authorization`. Coverage includes:

- URL validation, origin pinning, percent-encoding, query/fragment injection attempts, and
  traversal rejection;
- metadata fixtures with sizes/LFS fields, gated strings, fallback ids, unknown keys, and
  failing malformed/unsafe fixtures;
- bounded plans, exact-limit acceptance, empty/unknown/duplicate cases, and URL encoding;
- strict `Content-Range` parsing, exact `206` chunks, `200` full fallback, wrong spans or
  totals, bad bodies/lengths, duplicate headers, ETag mismatches, and unsafe resumes
  (`200` at a non-zero offset);
- end-to-end client fixture calls for metadata fetch, planning, partial/full range reads,
  transport errors, status errors, oversized responses, and bad JSON.

No live network requests are made.

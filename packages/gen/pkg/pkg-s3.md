---
title: s3.sigv4
description: Early. AWS SigV4 request signing. 11 public items.
---

```sh
blood pkg add s3.sigv4
```

This page has the README from [pkg/s3](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/s3) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

> [!WARNING]
> **The Blood `pkg/s3/sigv4` package is early pre-alpha and unaudited. Do not use it in production.** APIs will change.

Pure-Blood AWS Signature Version 4 (`AWS4-HMAC-SHA256`) request header and presigned URL signing.
Zero FFI, `caps: []`, and a single dependency on `crypto`.

`sign` and `presign_url` declare `needs { crypto.Crypto }` for HMAC-SHA-256 key derivation and
signing. Provide a backend layer at the entry point (such as `crypto.awslc.Sys` and
`crypto.awslc.Live` at an authorized root, or `crypto.Unaudited` in tests). Unkeyed payload and
canonical-request hashing use `std.crypto.sha256`, which is unaudited.

## Usage

```blood show
let credentials = s3.sigv4.Credentials {
    access_key_id: "AKIAIOSFODNN7EXAMPLE",
    secret_access_key: std.Redacted.new("wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY"),
}
let scope = s3.sigv4.Scope { region_name: "us-east-1" }
let input = s3.sigv4.SignInput {
    method: "GET",
    path: "/test.txt",
    headers: [("host", "examplebucket.s3.amazonaws.com")],
    payload: s3.sigv4.hash_payload(b""),
    timestamp: std.time.parse_rfc3339("2013-05-24T00:00:00Z")?,
}
let signed = provide { crypto.Unaudited } {
    s3.sigv4.sign(credentials, scope, input)?
}
```

## Contracts

- **Paths:** `SignInput.path` is raw (unencoded), must start with `'/'`, and rejects CR, LF, NUL,
  `'?'`, and `'#'`. `path_encoding` defaults to `PathEncoding.Single` (for S3), which preserves
  `//` and keeps `.`/`..` literal in the URL, percent-encoding each segment once with RFC 3986
  unreserved bytes and uppercase hex. Pass `PathEncoding.Double` for most non-S3 services: it
  collapses `//`, resolves `.`/`..`, encodes once for the returned URL in `presign_url`, and encodes
  twice for the canonical request.
- **Headers:** `headers` must contain a single non-empty `host`. Names are lowercased and sorted;
  values reject ASCII control bytes forbidden by RFC 9110 §5.5 (`< 0x20` except HTAB, and `0x7F`),
  are trimmed, collapse internal SP/HTAB runs to a single SP, and merge duplicates with `,` in
  input order. `sign` supplies `x-amz-date`, `x-amz-content-sha256`, and optional
  `x-amz-security-token`, rejecting caller-supplied copies of those headers or `authorization`.
- **Presigned URLs:** `endpoint` must be `http://` or `https://` plus `host[:port]` (optional
  single trailing `'/'`, no userinfo, path, query, or fragment). Both `endpoint` and `host` are
  ASCII-lowercased with the scheme's default port (`:443` for `https`, `:80` for `http`) stripped,
  must match, and share that single normalized authority in the signature and emitted URL.
  `expires` must be whole seconds in `1..=604_800`. Reserved `X-Amz-*` query keys and
  caller-supplied `authorization`, `x-amz-date`, and `x-amz-security-token` headers are rejected.
  A caller-supplied `x-amz-content-sha256` header must match `input.payload`. S3 presigned URLs
  normally use `payload: .Unsigned`; passing `PayloadHash.Sha256` for `s3` requires a matching
  `x-amz-content-sha256` header in `input.headers`.
- **Timestamps:** UTC timestamps are truncated to whole seconds; timestamps before
  `1970-01-01T00:00:00Z` fail with `Error.Kind.InvalidTimestamp`.
- **Secrets:** `Credentials` and `SignedHeaders` redact secrets, tokens, and `authorization` in
  `std.Show`. `Error` messages never echo secrets, tokens, or signatures. Intermediate signing keys,
  the signature buffer, and the pre-sized canonical request and string to sign are wiped via
  `std.crypto.Wipe.wipe_in_place`. Note that `std.Redacted<str>` does not zeroize on drop, and
  `presign_url` holds the percent-encoded `X-Amz-Security-Token` in `str`.

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="s3-sigv4-Credentials"><a class="ref-name" href="#s3-sigv4-Credentials">s3.sigv4.Credentials</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/s3/sigv4/lib.blood#L45" target="_blank" rel="noopener" title="s3.sigv4.Credentials on GitHub">pkg/s3/sigv4/lib.blood ↗</a></div>

```blood sig
pub struct s3.sigv4.Credentials { access_key_id: str, secret_access_key: std.Redacted<str>, session_token: std.Option<std.Redacted<str>> }
```

Signing credentials. `secret_access_key` and `session_token` use `std.Redacted` so `Show`
prints `"<REDACTED>"` and `Eq` is intentionally omitted.

<div class="ref-item" id="s3-sigv4-Error"><a class="ref-name" href="#s3-sigv4-Error">s3.sigv4.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/s3/sigv4/lib.blood#L126" target="_blank" rel="noopener" title="s3.sigv4.Error on GitHub">pkg/s3/sigv4/lib.blood ↗</a></div>

```blood sig
pub struct s3.sigv4.Error { kind: s3.sigv4.Error.Kind, message: str }
```

Signing or validation failure. Messages never echo secrets, session tokens, or signatures.

<div class="ref-item" id="s3-sigv4-Scope"><a class="ref-name" href="#s3-sigv4-Scope">s3.sigv4.Scope</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/s3/sigv4/lib.blood#L53" target="_blank" rel="noopener" title="s3.sigv4.Scope on GitHub">pkg/s3/sigv4/lib.blood ↗</a></div>

```blood sig
pub struct s3.sigv4.Scope { region_name: str, service_name: str }
```

Credential scope region and service name (for example `us-east-1` and `s3`).

<div class="ref-item" id="s3-sigv4-SignedHeaders"><a class="ref-name" href="#s3-sigv4-SignedHeaders">s3.sigv4.SignedHeaders</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/s3/sigv4/lib.blood#L90" target="_blank" rel="noopener" title="s3.sigv4.SignedHeaders on GitHub">pkg/s3/sigv4/lib.blood ↗</a></div>

```blood sig
pub struct s3.sigv4.SignedHeaders { authorization: str, amz_date: str, content_sha256: str, security_token: std.Option<std.Redacted<str>> }
```

Headers produced by `sign`. `std.Show` redacts `authorization` and `security_token` so signed
credentials and signatures do not leak into logs.

- `amz_date: str`: UTC timestamp formatted as `YYYYMMDD'T'HHMMSS'Z'`.
- `content_sha256: str`: 64-character lowercase SHA-256 hex digest or `"UNSIGNED-PAYLOAD"`.

<div class="ref-item" id="s3-sigv4-SignInput"><a class="ref-name" href="#s3-sigv4-SignInput">s3.sigv4.SignInput</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/s3/sigv4/lib.blood#L79" target="_blank" rel="noopener" title="s3.sigv4.SignInput on GitHub">pkg/s3/sigv4/lib.blood ↗</a></div>

```blood sig
pub struct s3.sigv4.SignInput { method: str, path: str, query: std.Vec<(str, str)>, headers: std.Vec<(str, str)>, payload: PayloadHash, timestamp: std.time.Timestamp }
```

Request fields to sign. `path` is raw (unencoded) and must start with `'/'`; `headers` must
include a single non-empty `host` header.


## Enums

<div class="ref-item" id="s3-sigv4-Error-Kind"><a class="ref-name" href="#s3-sigv4-Error-Kind">s3.sigv4.Error.Kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/s3/sigv4/lib.blood#L113" target="_blank" rel="noopener" title="s3.sigv4.Error.Kind on GitHub">pkg/s3/sigv4/lib.blood ↗</a></div>

```blood sig
pub enum s3.sigv4.Error.Kind { InvalidCredentials, InvalidScope, InvalidMethod, InvalidHeader, InvalidUrl, InvalidExpiry, InvalidTimestamp, Crypto }
```

Failure category returned by `sign` and `presign_url`.

<div class="ref-item" id="s3-sigv4-PathEncoding"><a class="ref-name" href="#s3-sigv4-PathEncoding">s3.sigv4.PathEncoding</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/s3/sigv4/lib.blood#L60" target="_blank" rel="noopener" title="s3.sigv4.PathEncoding on GitHub">pkg/s3/sigv4/lib.blood ↗</a></div>

```blood sig
pub enum s3.sigv4.PathEncoding { Single, Double }
```

Canonical URI normalization and percent-encoding mode.

- `Single`: Encode each raw segment once without collapsing `//` or resolving dot-segments (S3).
- `Double`: Collapse `//`, resolve `.`/`..`, and encode each segment twice for the canonical request.

<div class="ref-item" id="s3-sigv4-PayloadHash"><a class="ref-name" href="#s3-sigv4-PayloadHash">s3.sigv4.PayloadHash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/s3/sigv4/lib.blood#L69" target="_blank" rel="noopener" title="s3.sigv4.PayloadHash on GitHub">pkg/s3/sigv4/lib.blood ↗</a></div>

```blood sig
pub enum s3.sigv4.PayloadHash { Sha256 ([u8; 32]), Unsigned }
```

Payload digest included in the canonical request and `x-amz-content-sha256`.

- `Sha256 ([u8; 32])`: Precomputed SHA-256 digest of the request body (see `hash_payload`).
- `Unsigned`: Literal `UNSIGNED-PAYLOAD` marker.


## Functions

<div class="ref-item" id="s3-sigv4-hash_payload"><a class="ref-name" href="#s3-sigv4-hash_payload">s3.sigv4.hash_payload</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/s3/sigv4/lib.blood#L183" target="_blank" rel="noopener" title="s3.sigv4.hash_payload on GitHub">pkg/s3/sigv4/lib.blood ↗</a></div>

```blood sig
pub fn s3.sigv4.hash_payload(body: [u8]) -> PayloadHash
```

Computes the unkeyed SHA-256 `PayloadHash` of `body`.

<div class="ref-item" id="s3-sigv4-presign_url"><a class="ref-name" href="#s3-sigv4-presign_url">s3.sigv4.presign_url</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/s3/sigv4/lib.blood#L253" target="_blank" rel="noopener" title="s3.sigv4.presign_url on GitHub">pkg/s3/sigv4/lib.blood ↗</a></div>

```blood sig
pub fn s3.sigv4.presign_url(credentials: Credentials, scope: Scope, endpoint: str, input: SignInput, expires: std.time.Duration, path_encoding: PathEncoding = .Single) -> str needs { crypto.Crypto } fails { Error }
```

Builds a presigned URL carrying `X-Amz-*` query parameters and a trailing `X-Amz-Signature`.

`endpoint` must be `http://` or `https://` followed by `host[:port]` (optional single trailing
`'/'`, no userinfo, path, query, or fragment). Both `endpoint` and the `host` header in
`input.headers` are ASCII-lowercased with the scheme's default port (`:443` for `https`, `:80`
for `http`) stripped; they must match, and the normalized authority is used for both the
canonical `host` header and the returned URL. `expires` must be whole seconds in `1..=604_800`
(7 days).

Rejects caller-supplied `authorization`, `x-amz-date`, and `x-amz-security-token` headers, and
rejects `x-amz-content-sha256` when it does not match `input.payload`. S3 presigned URLs
normally use `payload: .Unsigned`; when `scope.service_name` is `"s3"` (ASCII
case-insensitive), `PayloadHash.Sha256` is rejected with `Error.Kind.InvalidHeader` unless a
matching `x-amz-content-sha256` header is included in `input.headers`. `path_encoding` defaults
to `.Single`, which keeps `.` and `..` literal in the URL; pass `.Double` for most non-S3
services.

<div class="ref-item" id="s3-sigv4-sign"><a class="ref-name" href="#s3-sigv4-sign">s3.sigv4.sign</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/s3/sigv4/lib.blood#L193" target="_blank" rel="noopener" title="s3.sigv4.sign on GitHub">pkg/s3/sigv4/lib.blood ↗</a></div>

```blood sig
pub fn s3.sigv4.sign(credentials: Credentials, scope: Scope, input: SignInput, path_encoding: PathEncoding = .Single) -> SignedHeaders needs { crypto.Crypto } fails { Error }
```

Signs an HTTP request and returns the `Authorization`, `x-amz-date`, `x-amz-content-sha256`,
and optional `x-amz-security-token` header values.

Rejects caller-supplied `authorization`, `x-amz-date`, `x-amz-content-sha256`, and
`x-amz-security-token` headers with `Error.Kind.InvalidHeader` so signed headers cannot diverge
from the returned `SignedHeaders`.


## Trait implementations

<p class="ref-impls"><code id="s3-sigv4-Eq_for_Error">Eq for s3.sigv4.Error</code> <code id="s3-sigv4-Eq_for_HeaderMode">Eq for s3.sigv4.HeaderMode</code> <code id="s3-sigv4-Eq_for_PathEncoding">Eq for s3.sigv4.PathEncoding</code> <code id="s3-sigv4-Eq_for_PayloadHash">Eq for s3.sigv4.PayloadHash</code> <code id="s3-sigv4-Eq_for_Scope">Eq for s3.sigv4.Scope</code> <code id="s3-sigv4-Eq_for_SignInput">Eq for s3.sigv4.SignInput</code> <code id="s3-sigv4-Error-Eq_for_Kind">Eq for s3.sigv4.Error.Kind</code> <code id="s3-sigv4-Error-Show_for_Kind">Show for s3.sigv4.Error.Kind</code> <code id="s3-sigv4-Show_for_Credentials">Show for s3.sigv4.Credentials</code> <code id="s3-sigv4-Show_for_Error">std.Show for s3.sigv4.Error</code> <code id="s3-sigv4-Show_for_PathEncoding">Show for s3.sigv4.PathEncoding</code> <code id="s3-sigv4-Show_for_PayloadHash">Show for s3.sigv4.PayloadHash</code> <code id="s3-sigv4-Show_for_Scope">Show for s3.sigv4.Scope</code> <code id="s3-sigv4-Show_for_SignedHeaders">std.Show for s3.sigv4.SignedHeaders</code> <code id="s3-sigv4-Show_for_SignInput">Show for s3.sigv4.SignInput</code></p>


## Files

| File | Items |
|---|---|
| [pkg/s3/sigv4/lib.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/s3/sigv4/lib.blood) | 11 |

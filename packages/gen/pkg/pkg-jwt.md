---
title: jwt
description: Early. Signs and verifies JSON Web Tokens. 73 public items.
---

```sh
blood pkg add jwt
```

This page has the README from [pkg/jwt](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/jwt) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

> [!WARNING]
> **The Blood `pkg/jwt` package is early pre-alpha and unaudited. Do not use it in production.** APIs will change.

JSON Web Token (JWT / JWS) signing and defensive verification in pure Blood (`caps: []`, zero FFI,
zero `unsafe`), built on `crypto.Crypto` (`pkg/crypto`), `std.enc`, and `std.json`.

Implements **RFC 7519** (JWT), **RFC 7515** (JWS Compact Serialization), **RFC 7518 §3.2**
(HMAC-SHA-256/384/512), **RFC 8037 §3.1** (EdDSA over Ed25519), and **RFC 8725** (JWT Best Current
Practices).

## Supported Scope & Non-Goals

**Supported:**
- JWS Compact Serialization (`header.payload.signature`, 3 unpadded base64url segments).
- Algorithms backed by `crypto.Crypto` (callers explicitly `provide` a backend such as `crypto.Unaudited` or `crypto.awslc.Live`; `pkg/jwt` never provides one):
  - `HS256` (HMAC-SHA-256, 32-byte tag, minimum 32-byte key per RFC 7518 §3.2)
  - `HS384` (HMAC-SHA-384, 48-byte tag, minimum 48-byte key per RFC 7518 §3.2)
  - `HS512` (HMAC-SHA-512, 64-byte tag, minimum 64-byte key per RFC 7518 §3.2)
  - `EdDSA` (RFC 8032 Ed25519, 64-byte signature, 32-byte seed / public key)
- Typed, algorithm-pinned keys (`SigningKey`, `VerifyingKey`) with redacted `Show` and `std.crypto.Wipe` zeroization.
- Explicit algorithm allowlist (`Validation.allowed_algorithms: AlgorithmSet`), fail-closed
  defaults (`require_exp: true`, `leeway: 0`, `audience: .Absent` so any present `aud` is rejected
  unless `Validation.AudiencePolicy` is set to `.Contains`, `.RequireNonEmpty`, or `.Any`, per
  RFC 7519 §4.1.3), caller-supplied Unix time (`now: i64`, no ambient
  clock), overflow-safe temporal bounds, `require_{exp,nbf,iat,iss,sub,jti}`, and explicit
  RFC 7519 §5.1 / RFC 8725 §3.11 `typ` enforcement (with `"application/"` media-type normalization).
- Registered RFC 7519 §4.1 claims (`iss`, `sub`, `aud` single-string or string-array, `exp`, `nbf`,
  `iat`, `jti`, including fractional `NumericDate` support) plus typed custom payloads via
  `@derive(std.Json)` (`sign_typed`, `verify_typed<T>`).
- Safe `kid`-based key rotation via `peek_header`, returning a distinct `UnverifiedHeader` type.
- External-algorithm JWS inspection and verification via `peek_raw_header_with` and `verify_with`
  (`RawHeader` / `RawToken`, stack-buffered signatures up to `MAX_EXTERNAL_SIG_BYTES` = 1024 bytes,
  reusing the same RFC 8725 verify-before-decode, strict base64url, header, `Limits`, and claims
  checks without adding crypto dependencies or capabilities).

**Explicitly out of scope (fail closed):**
- `"alg": "none"` (unsecured JWTs) — unconditionally rejected.
- RSA (`RS*`/`PS*`) and NIST ECDSA (`ES256`/`ES384`/`ES512`) — not part of `crypto.Crypto`;
  callers provide their own verifier callback via `verify_with`.
- JWE (encrypted 5-segment tokens, `"enc"`), JWS JSON Serialization, detached/unencoded payloads
  (`"b64": false`, RFC 7797), compression (`"zip"`), and `"crit"` critical header extensions.
- Remote key fetching (`jku`/`x5u`/JWKS HTTP) or trusting embedded header keys (`jwk`/`x5c`) —
  `caps: []` guarantees zero network or ambient I/O access; callers always supply a `VerifyingKey`.
- Nested JWTs (`cty: "JWT"`) are not automatically unwrapped; callers inspect `header.cty`.
- Pre-1.0 pure-Blood cryptography (`std.crypto`) has not yet been independently audited.

## Security Properties (RFC 8725)

1. **Double algorithm pinning:** Verification requires both `validation.allowed_algorithms.contains(alg)`
   (non-empty allowlist) and `key.algorithm() == alg`. An Ed25519 public key can never verify an
   `HS256` token, and an `HS256` key can never verify an `HS512` token.
2. **Verify before parsing payload:** Cryptographic signature verification runs over
   `token[0..second_dot]` before the payload segment is base64url-decoded or parsed as JSON.
3. **Strict unpadded base64url (RFC 4648 §5):** Rejects `=` padding, `+`/`/` standard-alphabet
   bytes, whitespace, invalid lengths (`len % 4 == 1`), and non-zero unused trailing bits.
4. **Strict RFC 8259 JSON & duplicate-key rejection:** Rejects trailing bytes, unpaired UTF-16
   surrogates, non-object payloads, and duplicate top-level keys (including Unicode-escaped aliases
   such as `"\\u0061lg"` / `"\\u0065xp"`) in both header and payload.
5. **Bounded resources (`Limits`):** Caps encoded token size (16 KiB), decoded header (4 KiB),
   decoded payload (16 KiB), top-level field counts (64 / 256), and `aud` array length (64) before
   allocating.
6. **Overflow-safe time checks & constant-time MACs:** `exp`/`nbf`/`iat` checks handle arbitrary
   `i64` timestamps and `u64` leeway without overflow; HMAC tags are compared with
   `std.crypto.ct_eq_fixed` and temporary tag/MAC buffers are wiped via `std.mem.volatile_zero`.

## API Overview

```blood show
// Keys (algorithm-pinned, redacted Show, std.crypto.Wipe)
pub fn SigningKey.hs256(secret: [u8]) -> SigningKey fails { Error }
pub fn SigningKey.hs384(secret: [u8]) -> SigningKey fails { Error }
pub fn SigningKey.hs512(secret: [u8]) -> SigningKey fails { Error }
pub fn SigningKey.ed25519_seed(seed: [u8]) -> SigningKey fails { Error }
pub fn SigningKey.ed25519_from_array(seed: [u8; 32]) -> SigningKey
pub fn SigningKey.verifying_key(k: SigningKey) -> VerifyingKey needs { crypto.Crypto } fails { Error }
pub fn SigningKey.wipe(mut k: SigningKey)

pub fn VerifyingKey.hs256(secret: [u8]) -> VerifyingKey fails { Error }
pub fn VerifyingKey.hs384(secret: [u8]) -> VerifyingKey fails { Error }
pub fn VerifyingKey.hs512(secret: [u8]) -> VerifyingKey fails { Error }
pub fn VerifyingKey.ed25519_public(public_key: [u8]) -> VerifyingKey fails { Error }
pub fn VerifyingKey.ed25519_from_array(public_key: [u8; 32]) -> VerifyingKey
pub fn VerifyingKey.wipe(mut k: VerifyingKey)

// Signing
pub fn sign(header: Header, claims: Claims, key: SigningKey) -> str needs { crypto.Crypto } fails { Error }
pub fn sign_into(header: Header, claims: Claims, key: SigningKey, mut out: std.bytes.Bytes) needs { crypto.Crypto } fails { Error }
pub fn sign_typed<T: std.Json>(header: Header, payload: T, key: SigningKey) -> str needs { crypto.Crypto } fails { Error }
pub fn sign_typed_into<T: std.Json>(header: Header, payload: T, key: SigningKey, mut out: std.bytes.Bytes) needs { crypto.Crypto } fails { Error }
pub fn sign_raw_payload(header: Header, payload_json: [u8], key: SigningKey) -> str needs { crypto.Crypto } fails { Error }
pub fn sign_raw_payload_into(header: Header, payload_json: [u8], key: SigningKey, mut out: std.bytes.Bytes) needs { crypto.Crypto } fails { Error }

// Inspection & Verification
pub fn peek_header(token: str) -> UnverifiedHeader fails { Error }
pub fn peek_header_with(token: str, limits: Limits) -> UnverifiedHeader fails { Error }
pub fn verify(token: str, key: VerifyingKey, validation: Validation) -> Token needs { crypto.Crypto } fails { Error }
pub fn verify_claims(token: str, key: VerifyingKey, validation: Validation) -> VerifiedClaims needs { crypto.Crypto } fails { Error }
pub fn verify_typed<T: std.Json>(token: str, key: VerifyingKey, validation: Validation) -> TypedToken<T> needs { crypto.Crypto } fails { Error }
pub fn validate_claims(claims: Claims, validation: Validation) fails { Error }

// External-Algorithm Inspection & Verification (pass AlgorithmSet.empty() in Validation)
pub const MAX_EXTERNAL_SIG_BYTES: u64 = 1024
pub fn peek_raw_header_with(token: str, limits: Limits = Limits.default()) -> RawHeader fails { Error }
pub fn verify_with(
    token: str,
    allowed_algs: [str],
    validation: Validation,
    max_sig_bytes: u64,
    verify_sig: (RawHeader, [u8], [u8]) -> bool,
) -> RawToken fails { Error }
```

## Example

```blood show
@derive(std.Json)
struct SessionClaims {
    pub iss: str
    pub sub: str
    pub aud: jwt.Audience
    pub exp: i64
    pub tenant_id: str
    pub role: str
}

provide { crypto.Unaudited } {
    let sk = jwt.SigningKey.ed25519_from_array(seed)
    let vk = sk.verifying_key()?

    let token = jwt.sign_typed(
        jwt.Header.with_typ(.EdDSA, "at+jwt"),
        SessionClaims {
            iss: "https://auth.example.test",
            sub: "user_42",
            aud: .Single("api.example.test"),
            exp: now + 3600,
            tenant_id: "org_1",
            role: "admin",
        },
        sk,
    )?

    let policy = jwt.Validation {
        allowed_algorithms: jwt.AlgorithmSet.only(.EdDSA),
        now,
        issuer: .Some("https://auth.example.test"),
        audience: .Contains("api.example.test"),
        required_typ: .Some("at+jwt"),
    }
    let verified = jwt.verify_typed<SessionClaims>(token, vk, policy)?
}
```

## Verification

```sh
blood check pkg/jwt/
blood test pkg/jwt/
blood test --release pkg/jwt/
blood lint pkg/jwt/
```

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="jwt-AlgorithmSet"><a class="ref-name" href="#jwt-AlgorithmSet">jwt.AlgorithmSet</a><a class="ref-of" href="#of-jwt-AlgorithmSet">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L107" target="_blank" rel="noopener" title="jwt.AlgorithmSet on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub struct jwt.AlgorithmSet
```

Explicit set of allowed `Algorithm` values for verification (RFC 8725 §3.1).

An empty set always fails closed with `Error.EmptyAlgorithmPolicy`.

<div class="ref-members" id="of-jwt-AlgorithmSet">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jwt-AlgorithmSet-contains" data-of="jwt.AlgorithmSet"><a class="ref-name" href="#jwt-AlgorithmSet-contains">jwt.AlgorithmSet.contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L131" target="_blank" rel="noopener" title="jwt.AlgorithmSet.contains on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub fn jwt.AlgorithmSet.contains(set: AlgorithmSet, alg: Algorithm) -> bool
```

Whether `alg` is permitted by `set`.

<div class="ref-item" id="jwt-AlgorithmSet-empty" data-of="jwt.AlgorithmSet"><a class="ref-name" href="#jwt-AlgorithmSet-empty">jwt.AlgorithmSet.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L113" target="_blank" rel="noopener" title="jwt.AlgorithmSet.empty on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub fn jwt.AlgorithmSet.empty() -> AlgorithmSet
```

An empty algorithm policy (fails closed on verify).

<div class="ref-item" id="jwt-AlgorithmSet-is_empty" data-of="jwt.AlgorithmSet"><a class="ref-name" href="#jwt-AlgorithmSet-is_empty">jwt.AlgorithmSet.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L137" target="_blank" rel="noopener" title="jwt.AlgorithmSet.is_empty on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub fn jwt.AlgorithmSet.is_empty(set: AlgorithmSet) -> bool
```

Whether `set` permits no algorithms.

<div class="ref-item" id="jwt-AlgorithmSet-len" data-of="jwt.AlgorithmSet"><a class="ref-name" href="#jwt-AlgorithmSet-len">jwt.AlgorithmSet.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L143" target="_blank" rel="noopener" title="jwt.AlgorithmSet.len on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub fn jwt.AlgorithmSet.len(set: AlgorithmSet) -> u64
```

Number of permitted algorithms in `set`.

<div class="ref-item" id="jwt-AlgorithmSet-only" data-of="jwt.AlgorithmSet"><a class="ref-name" href="#jwt-AlgorithmSet-only">jwt.AlgorithmSet.only</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L119" target="_blank" rel="noopener" title="jwt.AlgorithmSet.only on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub fn jwt.AlgorithmSet.only(alg: Algorithm) -> AlgorithmSet
```

A policy permitting only `alg`.

<div class="ref-item" id="jwt-AlgorithmSet-with" data-of="jwt.AlgorithmSet"><a class="ref-name" href="#jwt-AlgorithmSet-with">jwt.AlgorithmSet.with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L125" target="_blank" rel="noopener" title="jwt.AlgorithmSet.with on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub fn jwt.AlgorithmSet.with(set: AlgorithmSet, alg: Algorithm) -> AlgorithmSet
```

Returns a new policy that also permits `alg`.

</div>

<div class="ref-item" id="jwt-Claims"><a class="ref-name" href="#jwt-Claims">jwt.Claims</a><a class="ref-of" href="#of-jwt-Claims">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L398" target="_blank" rel="noopener" title="jwt.Claims on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub struct jwt.Claims { iss: std.Option<str>, sub: std.Option<str>, aud: std.Option<Audience>, exp: std.Option<i64>, nbf: std.Option<i64>, iat: std.Option<i64>, jti: std.Option<str> }
```

RFC 7519 §4.1 registered JWT claims set.

<div class="ref-members" id="of-jwt-Claims">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jwt-Claims-empty" data-of="jwt.Claims"><a class="ref-name" href="#jwt-Claims-empty">jwt.Claims.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L410" target="_blank" rel="noopener" title="jwt.Claims.empty on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub fn jwt.Claims.empty() -> Claims
```

An empty registered claims set (every field `.None`).

</div>

<div class="ref-item" id="jwt-Header"><a class="ref-name" href="#jwt-Header">jwt.Header</a><a class="ref-of" href="#of-jwt-Header">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L273" target="_blank" rel="noopener" title="jwt.Header on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub struct jwt.Header { alg: Algorithm, typ: std.Option<str>, cty: std.Option<str>, kid: std.Option<str> }
```

Verified JWS protected header (RFC 7515 §4, RFC 7519 §5).

<div class="ref-members" id="of-jwt-Header">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jwt-Header-new" data-of="jwt.Header"><a class="ref-name" href="#jwt-Header-new">jwt.Header.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L282" target="_blank" rel="noopener" title="jwt.Header.new on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub fn jwt.Header.new(alg: Algorithm) -> Header
```

Creates a standard JWT header (`typ: "JWT"`) for `alg`.

<div class="ref-item" id="jwt-Header-with_kid" data-of="jwt.Header"><a class="ref-name" href="#jwt-Header-with_kid">jwt.Header.with_kid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L288" target="_blank" rel="noopener" title="jwt.Header.with_kid on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub fn jwt.Header.with_kid(alg: Algorithm, kid: str) -> Header
```

Creates a standard JWT header (`typ: "JWT"`) with a key identifier `kid`.

<div class="ref-item" id="jwt-Header-with_typ" data-of="jwt.Header"><a class="ref-name" href="#jwt-Header-with_typ">jwt.Header.with_typ</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L294" target="_blank" rel="noopener" title="jwt.Header.with_typ on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub fn jwt.Header.with_typ(alg: Algorithm, typ: str) -> Header
```

Creates a header with explicit RFC 8725 §3.11 typing (for example `"at+jwt"`).

</div>

<div class="ref-item" id="jwt-Limits"><a class="ref-name" href="#jwt-Limits">jwt.Limits</a><a class="ref-of" href="#of-jwt-Limits">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L249" target="_blank" rel="noopener" title="jwt.Limits on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub struct jwt.Limits { max_token_bytes: u64, max_header_bytes: u64, max_payload_bytes: u64, max_header_fields: u64, max_payload_fields: u64, max_audience_entries: u64 }
```

Bounded resource limits enforced before decoding or allocating untrusted tokens.

- `max_token_bytes: u64`: Maximum encoded compact token length in bytes (default: 16 KiB).
- `max_header_bytes: u64`: Maximum decoded protected header length in bytes (default: 4 KiB).
- `max_payload_bytes: u64`: Maximum decoded payload length in bytes (default: 16 KiB).
- `max_header_fields: u64`: Maximum top-level JSON fields in the protected header (default: 64).
- `max_payload_fields: u64`: Maximum top-level JSON fields in the payload (default: 256).
- `max_audience_entries: u64`: Maximum entries in an `aud` claim array (default: 64).

<div class="ref-members" id="of-jwt-Limits">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jwt-Limits-default" data-of="jwt.Limits"><a class="ref-name" href="#jwt-Limits-default">jwt.Limits.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L267" target="_blank" rel="noopener" title="jwt.Limits.default on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub fn jwt.Limits.default() -> Limits
```

Default defensive limits (16 KiB token/payload, 4 KiB header, 64 header fields, 256 payload
fields, 64 audience entries).

</div>

<div class="ref-item" id="jwt-RawHeader"><a class="ref-name" href="#jwt-RawHeader">jwt.RawHeader</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L316" target="_blank" rel="noopener" title="jwt.RawHeader on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub struct jwt.RawHeader { alg: str, typ: std.Option<str>, cty: std.Option<str>, kid: std.Option<str> }
```

JWS protected header with an unparsed JOSE `alg` string, used by `peek_raw_header_with`
and `verify_with` for algorithms outside `Algorithm`.

When returned by `peek_raw_header_with`, the header is unverified and must only be used
for routing hints (such as `kid`) until `verify_with` succeeds. When returned inside
`RawToken`, the signature has been accepted by the caller's verification callback.

<div class="ref-item" id="jwt-RawToken"><a class="ref-name" href="#jwt-RawToken">jwt.RawToken</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L582" target="_blank" rel="noopener" title="jwt.RawToken on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub struct jwt.RawToken { header: RawHeader, claims: Claims, payload_json: str }
```

Verified JWT returned by `verify_with`, decoded into its verified `RawHeader`, registered
`Claims`, and strict-JSON `payload_json`.

<div class="ref-item" id="jwt-SigningKey"><a class="ref-name" href="#jwt-SigningKey">jwt.SigningKey</a><a class="ref-of" href="#of-jwt-SigningKey">9 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/keys.blood#L72" target="_blank" rel="noopener" title="jwt.SigningKey on GitHub">pkg/jwt/keys.blood ↗</a></div>

```blood sig
pub struct jwt.SigningKey
```

Algorithm-pinned JWT signing key used with `crypto.Crypto`.

Intentionally non-`Copy` and redacted in `Show`. HMAC keys enforce RFC 7518 §3.2 minimum
lengths (32 / 48 / 64 bytes for `HS256` / `HS384` / `HS512`). Call `SigningKey.wipe` to
zeroize all key material in place.

<div class="ref-members" id="of-jwt-SigningKey">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jwt-SigningKey-algorithm" data-of="jwt.SigningKey"><a class="ref-name" href="#jwt-SigningKey-algorithm">jwt.SigningKey.algorithm</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/keys.blood#L120" target="_blank" rel="noopener" title="jwt.SigningKey.algorithm on GitHub">pkg/jwt/keys.blood ↗</a></div>

```blood sig
pub fn jwt.SigningKey.algorithm(k: SigningKey) -> Algorithm
```

The algorithm pinned to `k`.

<div class="ref-item" id="jwt-SigningKey-ed25519_from_array" data-of="jwt.SigningKey"><a class="ref-name" href="#jwt-SigningKey-ed25519_from_array">jwt.SigningKey.ed25519_from_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/keys.blood#L112" target="_blank" rel="noopener" title="jwt.SigningKey.ed25519_from_array on GitHub">pkg/jwt/keys.blood ↗</a></div>

```blood sig
pub fn jwt.SigningKey.ed25519_from_array(seed: [u8; 32]) -> SigningKey
```

Constructs an `EdDSA` (Ed25519) signing key from a fixed 32-byte seed array.

<div class="ref-item" id="jwt-SigningKey-ed25519_seed" data-of="jwt.SigningKey"><a class="ref-name" href="#jwt-SigningKey-ed25519_seed">jwt.SigningKey.ed25519_seed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/keys.blood#L101" target="_blank" rel="noopener" title="jwt.SigningKey.ed25519_seed on GitHub">pkg/jwt/keys.blood ↗</a></div>

```blood sig
pub fn jwt.SigningKey.ed25519_seed(seed: [u8]) -> SigningKey fails { Error }
```

Constructs an `EdDSA` (Ed25519) signing key from a 32-byte RFC 8032 seed slice.

<div class="ref-item" id="jwt-SigningKey-hs256" data-of="jwt.SigningKey"><a class="ref-name" href="#jwt-SigningKey-hs256">jwt.SigningKey.hs256</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/keys.blood#L77" target="_blank" rel="noopener" title="jwt.SigningKey.hs256 on GitHub">pkg/jwt/keys.blood ↗</a></div>

```blood sig
pub fn jwt.SigningKey.hs256(secret: [u8]) -> SigningKey fails { Error }
```

Constructs an `HS256` signing key. Fails `Error.InvalidKeyLength` if `secret.len() < 32`.

<div class="ref-item" id="jwt-SigningKey-hs384" data-of="jwt.SigningKey"><a class="ref-name" href="#jwt-SigningKey-hs384">jwt.SigningKey.hs384</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/keys.blood#L85" target="_blank" rel="noopener" title="jwt.SigningKey.hs384 on GitHub">pkg/jwt/keys.blood ↗</a></div>

```blood sig
pub fn jwt.SigningKey.hs384(secret: [u8]) -> SigningKey fails { Error }
```

Constructs an `HS384` signing key. Fails `Error.InvalidKeyLength` if `secret.len() < 48`.

<div class="ref-item" id="jwt-SigningKey-hs512" data-of="jwt.SigningKey"><a class="ref-name" href="#jwt-SigningKey-hs512">jwt.SigningKey.hs512</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/keys.blood#L93" target="_blank" rel="noopener" title="jwt.SigningKey.hs512 on GitHub">pkg/jwt/keys.blood ↗</a></div>

```blood sig
pub fn jwt.SigningKey.hs512(secret: [u8]) -> SigningKey fails { Error }
```

Constructs an `HS512` signing key. Fails `Error.InvalidKeyLength` if `secret.len() < 64`.

<div class="ref-item" id="jwt-SigningKey-is_wiped" data-of="jwt.SigningKey"><a class="ref-name" href="#jwt-SigningKey-is_wiped">jwt.SigningKey.is_wiped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/keys.blood#L126" target="_blank" rel="noopener" title="jwt.SigningKey.is_wiped on GitHub">pkg/jwt/keys.blood ↗</a></div>

```blood sig
pub fn jwt.SigningKey.is_wiped(k: SigningKey) -> bool
```

Whether `k` has been wiped via `SigningKey.wipe`.

<div class="ref-item" id="jwt-SigningKey-verifying_key" data-of="jwt.SigningKey"><a class="ref-name" href="#jwt-SigningKey-verifying_key">jwt.SigningKey.verifying_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/keys.blood#L137" target="_blank" rel="noopener" title="jwt.SigningKey.verifying_key on GitHub">pkg/jwt/keys.blood ↗</a></div>

```blood sig
pub fn jwt.SigningKey.verifying_key(k: SigningKey) -> VerifyingKey needs { crypto.Crypto } fails { Error }
```

Derives the matching `VerifyingKey` (the Ed25519 public key for `EdDSA` via `crypto.Crypto`,
or a copy of the HMAC secret for `HS256`/`HS384`/`HS512`).

<div class="ref-item" id="jwt-SigningKey-wipe" data-of="jwt.SigningKey"><a class="ref-name" href="#jwt-SigningKey-wipe">jwt.SigningKey.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/keys.blood#L131" target="_blank" rel="noopener" title="jwt.SigningKey.wipe on GitHub">pkg/jwt/keys.blood ↗</a></div>

```blood sig
pub fn jwt.SigningKey.wipe(mut k: SigningKey)
```

Zeroizes all key material in `k` in place using DSE-proof volatile wipes.

</div>

<div class="ref-item" id="jwt-Token"><a class="ref-name" href="#jwt-Token">jwt.Token</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L558" target="_blank" rel="noopener" title="jwt.Token on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub struct jwt.Token { header: Header, claims: Claims, payload_json: str }
```

Verified JWT decoded into its protected header, registered claims, and raw payload JSON.

<div class="ref-item" id="jwt-TypedToken"><a class="ref-name" href="#jwt-TypedToken">jwt.TypedToken</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L574" target="_blank" rel="noopener" title="jwt.TypedToken on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub struct jwt.TypedToken<T> { header: Header, payload: T }
```

Verified JWT whose payload was decoded into a caller-defined `T: std.Json` struct after
signature and registered-claim validation succeeded.

<div class="ref-item" id="jwt-UnverifiedHeader"><a class="ref-name" href="#jwt-UnverifiedHeader">jwt.UnverifiedHeader</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L302" target="_blank" rel="noopener" title="jwt.UnverifiedHeader on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub struct jwt.UnverifiedHeader { alg: Algorithm, typ: std.Option<str>, cty: std.Option<str>, kid: std.Option<str> }
```

Protected header parsed from an unverified compact JWS token (for key lookup via `kid`).

Kept distinct from `Header` so untrusted headers cannot be confused with verified headers.

<div class="ref-item" id="jwt-Validation"><a class="ref-name" href="#jwt-Validation">jwt.Validation</a><a class="ref-of" href="#of-jwt-Validation">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L484" target="_blank" rel="noopener" title="jwt.Validation on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub struct jwt.Validation { allowed_algorithms: AlgorithmSet, now: i64, leeway: u64, require_exp: bool, require_nbf: bool, require_iat: bool, require_iss: bool, require_sub: bool, require_jti: bool, reject_future_iat: bool, issuer: std.Option<str>, audience: jwt.Validation.AudiencePolicy, subject: std.Option<str>, required_typ: std.Option<str>, limits: Limits }
```

Explicit verification policy with caller-supplied Unix timestamp (`now`, seconds since epoch).

Defaults are fail-closed: `require_exp: true`, `leeway: 0`, `audience: .Absent`
(rejecting any present `aud` claim, per RFC 7519 §4.1.3), explicit `allowed_algorithms`,
and bounded `Limits`.

- `allowed_algorithms: AlgorithmSet`: Algorithms explicitly permitted for verification by `verify`, `verify_claims`, and `verify_typed` (must be non-empty). Ignored by `verify_with`, which uses its `allowed_algs` parameter instead (pass `AlgorithmSet.empty`).
- `now: i64`: Caller-supplied current Unix time in seconds (no ambient clock access).
- `leeway: u64`: Allowed clock skew in seconds for `exp`, `nbf`, and `iat` checks (default: 0).
- `require_exp: bool`: Require the `exp` claim to be present (default: `true`).
- `require_nbf: bool`: Require the `nbf` claim to be present (default: `false`).
- `require_iat: bool`: Require the `iat` claim to be present (default: `false`).
- `require_iss: bool`: Require the `iss` claim to be present (default: `false`).
- `require_sub: bool`: Require the `sub` claim to be present (default: `false`).
- `require_jti: bool`: Require the `jti` claim to be present (default: `false`).
- `reject_future_iat: bool`: Reject tokens whose `iat` claim is strictly after `now + leeway` (default: `false`).
- `issuer: std.Option<str>`: When `.Some(want)`, require `iss` to be present and equal to `want`.
- `audience: jwt.Validation.AudiencePolicy`: Policy for validating the `aud` claim (default: `.Absent`, rejecting any present `aud` per RFC 7519 §4.1.3). Parsing in `verify*` still type-checks `aud` and enforces `Limits.max_audience_entries` before this policy runs; `validate_claims` checks only the already-parsed `Claims`.
- `subject: std.Option<str>`: When `.Some(want)`, require `sub` to be present and equal to `want`.
- `required_typ: std.Option<str>`: When `.Some(want)`, require header `typ` to match `want` (ASCII case-insensitive; RFC 7519 §5.1 / RFC 8725 §3.11). A leading ASCII-case-insensitive `"application/"` prefix is stripped when the remainder is non-empty and contains no `'/'`, so `"application/JWT"` matches `"JWT"`.
- `limits: Limits`: Resource caps enforced before decoding or allocating.

<div class="ref-members" id="of-jwt-Validation">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jwt-Validation-new" data-of="jwt.Validation"><a class="ref-name" href="#jwt-Validation-new">jwt.Validation.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L540" target="_blank" rel="noopener" title="jwt.Validation.new on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub fn jwt.Validation.new(alg: Algorithm, now: i64) -> Validation
```

Builds a fail-closed `Validation` policy allowing only `alg` at supplied Unix time `now`.

<div class="ref-item" id="jwt-Validation-with_algorithms" data-of="jwt.Validation"><a class="ref-name" href="#jwt-Validation-with_algorithms">jwt.Validation.with_algorithms</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L549" target="_blank" rel="noopener" title="jwt.Validation.with_algorithms on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub fn jwt.Validation.with_algorithms(allowed: AlgorithmSet, now: i64) -> Validation
```

Builds a fail-closed `Validation` policy allowing `allowed` at supplied Unix time `now`.

</div>

<div class="ref-item" id="jwt-VerifiedClaims"><a class="ref-name" href="#jwt-VerifiedClaims">jwt.VerifiedClaims</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L566" target="_blank" rel="noopener" title="jwt.VerifiedClaims on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub struct jwt.VerifiedClaims { header: Header, claims: Claims }
```

Verified JWT decoded into its protected header and registered claims without copying raw JSON.

<div class="ref-item" id="jwt-VerifyingKey"><a class="ref-name" href="#jwt-VerifyingKey">jwt.VerifyingKey</a><a class="ref-of" href="#of-jwt-VerifyingKey">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/keys.blood#L179" target="_blank" rel="noopener" title="jwt.VerifyingKey on GitHub">pkg/jwt/keys.blood ↗</a></div>

```blood sig
pub struct jwt.VerifyingKey
```

Algorithm-pinned JWT verifying key used with `crypto.Crypto`.

Intentionally non-`Copy` and redacted in `Show`. Symmetric keys cannot be used to verify
asymmetric tokens and vice versa (RFC 8725 §3.1/§3.2). Call `VerifyingKey.wipe` to zeroize
all key material in place.

<div class="ref-members" id="of-jwt-VerifyingKey">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jwt-VerifyingKey-algorithm" data-of="jwt.VerifyingKey"><a class="ref-name" href="#jwt-VerifyingKey-algorithm">jwt.VerifyingKey.algorithm</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/keys.blood#L227" target="_blank" rel="noopener" title="jwt.VerifyingKey.algorithm on GitHub">pkg/jwt/keys.blood ↗</a></div>

```blood sig
pub fn jwt.VerifyingKey.algorithm(k: VerifyingKey) -> Algorithm
```

The algorithm pinned to `k`.

<div class="ref-item" id="jwt-VerifyingKey-ed25519_from_array" data-of="jwt.VerifyingKey"><a class="ref-name" href="#jwt-VerifyingKey-ed25519_from_array">jwt.VerifyingKey.ed25519_from_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/keys.blood#L219" target="_blank" rel="noopener" title="jwt.VerifyingKey.ed25519_from_array on GitHub">pkg/jwt/keys.blood ↗</a></div>

```blood sig
pub fn jwt.VerifyingKey.ed25519_from_array(public_key: [u8; 32]) -> VerifyingKey
```

Constructs an `EdDSA` (Ed25519) verifying key from a fixed 32-byte public key array.

<div class="ref-item" id="jwt-VerifyingKey-ed25519_public" data-of="jwt.VerifyingKey"><a class="ref-name" href="#jwt-VerifyingKey-ed25519_public">jwt.VerifyingKey.ed25519_public</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/keys.blood#L208" target="_blank" rel="noopener" title="jwt.VerifyingKey.ed25519_public on GitHub">pkg/jwt/keys.blood ↗</a></div>

```blood sig
pub fn jwt.VerifyingKey.ed25519_public(public_key: [u8]) -> VerifyingKey fails { Error }
```

Constructs an `EdDSA` (Ed25519) verifying key from a 32-byte RFC 8032 public key slice.

<div class="ref-item" id="jwt-VerifyingKey-hs256" data-of="jwt.VerifyingKey"><a class="ref-name" href="#jwt-VerifyingKey-hs256">jwt.VerifyingKey.hs256</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/keys.blood#L184" target="_blank" rel="noopener" title="jwt.VerifyingKey.hs256 on GitHub">pkg/jwt/keys.blood ↗</a></div>

```blood sig
pub fn jwt.VerifyingKey.hs256(secret: [u8]) -> VerifyingKey fails { Error }
```

Constructs an `HS256` verifying key. Fails `Error.InvalidKeyLength` if `secret.len() < 32`.

<div class="ref-item" id="jwt-VerifyingKey-hs384" data-of="jwt.VerifyingKey"><a class="ref-name" href="#jwt-VerifyingKey-hs384">jwt.VerifyingKey.hs384</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/keys.blood#L192" target="_blank" rel="noopener" title="jwt.VerifyingKey.hs384 on GitHub">pkg/jwt/keys.blood ↗</a></div>

```blood sig
pub fn jwt.VerifyingKey.hs384(secret: [u8]) -> VerifyingKey fails { Error }
```

Constructs an `HS384` verifying key. Fails `Error.InvalidKeyLength` if `secret.len() < 48`.

<div class="ref-item" id="jwt-VerifyingKey-hs512" data-of="jwt.VerifyingKey"><a class="ref-name" href="#jwt-VerifyingKey-hs512">jwt.VerifyingKey.hs512</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/keys.blood#L200" target="_blank" rel="noopener" title="jwt.VerifyingKey.hs512 on GitHub">pkg/jwt/keys.blood ↗</a></div>

```blood sig
pub fn jwt.VerifyingKey.hs512(secret: [u8]) -> VerifyingKey fails { Error }
```

Constructs an `HS512` verifying key. Fails `Error.InvalidKeyLength` if `secret.len() < 64`.

<div class="ref-item" id="jwt-VerifyingKey-is_wiped" data-of="jwt.VerifyingKey"><a class="ref-name" href="#jwt-VerifyingKey-is_wiped">jwt.VerifyingKey.is_wiped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/keys.blood#L233" target="_blank" rel="noopener" title="jwt.VerifyingKey.is_wiped on GitHub">pkg/jwt/keys.blood ↗</a></div>

```blood sig
pub fn jwt.VerifyingKey.is_wiped(k: VerifyingKey) -> bool
```

Whether `k` has been wiped via `VerifyingKey.wipe`.

<div class="ref-item" id="jwt-VerifyingKey-wipe" data-of="jwt.VerifyingKey"><a class="ref-name" href="#jwt-VerifyingKey-wipe">jwt.VerifyingKey.wipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/keys.blood#L238" target="_blank" rel="noopener" title="jwt.VerifyingKey.wipe on GitHub">pkg/jwt/keys.blood ↗</a></div>

```blood sig
pub fn jwt.VerifyingKey.wipe(mut k: VerifyingKey)
```

Zeroizes all key material in `k` in place using DSE-proof volatile wipes.

</div>


## Enums

<div class="ref-item" id="jwt-Algorithm"><a class="ref-name" href="#jwt-Algorithm">jwt.Algorithm</a><a class="ref-of" href="#of-jwt-Algorithm">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L12" target="_blank" rel="noopener" title="jwt.Algorithm on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub enum jwt.Algorithm { HS256, HS384, HS512, EdDSA }
```

Supported JWS signature and MAC algorithms (RFC 7518 §3.2, RFC 8037 §3.1).

The unsecured `"none"` algorithm is intentionally absent and unconditionally rejected
(RFC 8725 §3.2).

- `HS256`: HMAC using SHA-256 (RFC 7518 §3.2; 32-byte tag, minimum 32-byte key).
- `HS384`: HMAC using SHA-384 (RFC 7518 §3.2; 48-byte tag, minimum 48-byte key).
- `HS512`: HMAC using SHA-512 (RFC 7518 §3.2; 64-byte tag, minimum 64-byte key).
- `EdDSA`: EdDSA over Ed25519 (RFC 8037 §3.1; 64-byte signature, 32-byte seed/public key).

<div class="ref-members" id="of-jwt-Algorithm">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jwt-Algorithm-as_str" data-of="jwt.Algorithm"><a class="ref-name" href="#jwt-Algorithm-as_str">jwt.Algorithm.as_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L25" target="_blank" rel="noopener" title="jwt.Algorithm.as_str on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub fn jwt.Algorithm.as_str(alg: Algorithm) -> str
```

Canonical JOSE `alg` header string for `alg`.

<div class="ref-item" id="jwt-Algorithm-is_symmetric" data-of="jwt.Algorithm"><a class="ref-name" href="#jwt-Algorithm-is_symmetric">jwt.Algorithm.is_symmetric</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L89" target="_blank" rel="noopener" title="jwt.Algorithm.is_symmetric on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub fn jwt.Algorithm.is_symmetric(alg: Algorithm) -> bool
```

Whether `alg` uses a shared symmetric secret (`HS256`/`HS384`/`HS512`).

<div class="ref-item" id="jwt-Algorithm-min_hmac_key_len" data-of="jwt.Algorithm"><a class="ref-name" href="#jwt-Algorithm-min_hmac_key_len">jwt.Algorithm.min_hmac_key_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L78" target="_blank" rel="noopener" title="jwt.Algorithm.min_hmac_key_len on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub fn jwt.Algorithm.min_hmac_key_len(alg: Algorithm) -> u64
```

Minimum HMAC key length in bytes per RFC 7518 §3.2 (`0` for asymmetric `EdDSA`).

<div class="ref-item" id="jwt-Algorithm-parse" data-of="jwt.Algorithm"><a class="ref-name" href="#jwt-Algorithm-parse">jwt.Algorithm.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L36" target="_blank" rel="noopener" title="jwt.Algorithm.parse on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub fn jwt.Algorithm.parse(s: str) -> Algorithm fails { Error }
```

Parses a JOSE `alg` string. Rejects `"none"` and any unsupported algorithm.

<div class="ref-item" id="jwt-Algorithm-signature_len" data-of="jwt.Algorithm"><a class="ref-name" href="#jwt-Algorithm-signature_len">jwt.Algorithm.signature_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L56" target="_blank" rel="noopener" title="jwt.Algorithm.signature_len on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub fn jwt.Algorithm.signature_len(alg: Algorithm) -> u64
```

Raw signature or MAC length in bytes for `alg`.

</div>

<div class="ref-item" id="jwt-Audience"><a class="ref-name" href="#jwt-Audience">jwt.Audience</a><a class="ref-of" href="#of-jwt-Audience">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L325" target="_blank" rel="noopener" title="jwt.Audience on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub enum jwt.Audience { Single (str), Many (std.Vec<str>) }
```

RFC 7519 §4.1.3 `aud` claim: either a single string or an array of strings.

<div class="ref-members" id="of-jwt-Audience">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jwt-Audience-contains" data-of="jwt.Audience"><a class="ref-name" href="#jwt-Audience-contains">jwt.Audience.contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L331" target="_blank" rel="noopener" title="jwt.Audience.contains on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub fn jwt.Audience.contains(aud: Audience, want: str) -> bool
```

Whether `aud` contains an exact match for `want`.

<div class="ref-item" id="jwt-Audience-is_empty" data-of="jwt.Audience"><a class="ref-name" href="#jwt-Audience-is_empty">jwt.Audience.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L352" target="_blank" rel="noopener" title="jwt.Audience.is_empty on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub fn jwt.Audience.is_empty(aud: Audience) -> bool
```

Whether `aud` has zero entries (an empty array).

<div class="ref-item" id="jwt-Audience-len" data-of="jwt.Audience"><a class="ref-name" href="#jwt-Audience-len">jwt.Audience.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L344" target="_blank" rel="noopener" title="jwt.Audience.len on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub fn jwt.Audience.len(aud: Audience) -> u64
```

Number of audience entries.

</div>

<div class="ref-item" id="jwt-ClaimName"><a class="ref-name" href="#jwt-ClaimName">jwt.ClaimName</a><a class="ref-of" href="#of-jwt-ClaimName">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L157" target="_blank" rel="noopener" title="jwt.ClaimName on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub enum jwt.ClaimName { Iss, Sub, Aud, Exp, Nbf, Iat, Jti }
```

Registered RFC 7519 §4.1 claim name reported in claim validation errors.

<div class="ref-members" id="of-jwt-ClaimName">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jwt-ClaimName-as_str" data-of="jwt.ClaimName"><a class="ref-name" href="#jwt-ClaimName-as_str">jwt.ClaimName.as_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L169" target="_blank" rel="noopener" title="jwt.ClaimName.as_str on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub fn jwt.ClaimName.as_str(c: ClaimName) -> str
```

Wire claim name for `c`.

</div>

<div class="ref-item" id="jwt-Error"><a class="ref-name" href="#jwt-Error">jwt.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L183" target="_blank" rel="noopener" title="jwt.Error on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub enum jwt.Error { MalformedToken, TokenTooLarge { max: u64, actual: u64 }, InvalidBase64 { segment: Segment }, InvalidJson { segment: Segment, at: u64 }, DuplicateKey { segment: Segment }, InvalidHeader, UnsupportedHeaderParam, UnsupportedAlgorithm, EmptyAlgorithmPolicy, AlgorithmNotAllowed { actual: Algorithm }, KeyAlgorithmMismatch { key: Algorithm, token: Algorithm }, InvalidKeyLength { expected_min: u64, actual: u64 }, KeyWiped, InvalidSignature, InvalidType, InvalidClaimType { claim: ClaimName }, MissingClaim { claim: ClaimName }, Expired { exp: i64, now: i64 }, NotYetValid { nbf: i64, now: i64 }, IssuedInFuture { iat: i64, now: i64 }, InvalidIssuer, InvalidAudience, InvalidSubject, PayloadNotObject, Crypto (crypto.Error) }
```

Errors raised by key construction, signing, parsing, and verification.

- `MalformedToken`: Compact token did not have exactly three non-empty `.`-separated segments, or contained disallowed framing bytes.
- `TokenTooLarge { max: u64, actual: u64 }`: Input or decoded segment exceeded a configured `Limits` cap, or `verify_with`'s `max_sig_bytes` exceeded `MAX_EXTERNAL_SIG_BYTES`.
- `InvalidBase64 { segment: Segment }`: A segment was not valid strict unpadded base64url (RFC 4648 §5 / RFC 7515 §2).
- `InvalidJson { segment: Segment, at: u64 }`: Decoded header or payload was not a valid single RFC 8259 JSON object.
- `DuplicateKey { segment: Segment }`: Protected header or payload contained duplicate top-level JSON member names (RFC 7515 §4 / RFC 7519 §4).
- `InvalidHeader`: Header lacked `"alg"` or had a non-string `"alg"`, `"typ"`, `"cty"`, or `"kid"`.
- `UnsupportedHeaderParam`: Header contained an unsupported critical/extension parameter (`crit`, `b64`, `zip`, `enc`).
- `UnsupportedAlgorithm`: Header `"alg"` (or an entry in `verify_with`'s `allowed_algs`) was `"none"`, empty, unsupported, or not permitted by `verify_with`'s `allowed_algs`.
- `EmptyAlgorithmPolicy`: `Validation.allowed_algorithms` was empty in `verify`/`verify_claims`/`verify_typed`, or `allowed_algs` was empty in `verify_with` (fail closed).
- `AlgorithmNotAllowed { actual: Algorithm }`: Token `"alg"` was not permitted by `Validation.allowed_algorithms` (RFC 8725 §3.1).
- `KeyAlgorithmMismatch { key: Algorithm, token: Algorithm }`: Token or header `"alg"` did not match the supplied key's pinned algorithm (RFC 8725 §3.1/§3.2).
- `InvalidKeyLength { expected_min: u64, actual: u64 }`: Key material failed algorithm length requirements (RFC 7518 §3.2 / RFC 8032).
- `KeyWiped`: Key material had already been zeroized via `wipe`.
- `InvalidSignature`: Signature byte length or cryptographic verification failed.
- `InvalidType`: Header `"typ"` did not match `Validation.required_typ` (RFC 8725 §3.11).
- `InvalidClaimType { claim: ClaimName }`: Registered claim had an invalid JSON type or non-finite / out-of-range NumericDate.
- `MissingClaim { claim: ClaimName }`: A claim required by `Validation` was absent.
- `Expired { exp: i64, now: i64 }`: Token `exp` was at or before `now - leeway` (RFC 7519 §4.1.4).
- `NotYetValid { nbf: i64, now: i64 }`: Token `nbf` was after `now + leeway` (RFC 7519 §4.1.5).
- `IssuedInFuture { iat: i64, now: i64 }`: Token `iat` was after `now + leeway` with `reject_future_iat: true`.
- `InvalidIssuer`: Token `iss` did not match `Validation.issuer`.
- `InvalidAudience`: Token `aud` violated `Validation.audience`: present under `.Absent` (RFC 7519 §4.1.3), missing the expected entry under `.Contains`, or an empty array (`[]`) under `.RequireNonEmpty`.
- `InvalidSubject`: Token `sub` did not match `Validation.subject`.
- `PayloadNotObject`: Payload passed to signing was not a single JSON object.
- `Crypto (crypto.Error)`: The active `crypto.Crypto` backend rejected or failed a cryptographic operation.

<div class="ref-item" id="jwt-Segment"><a class="ref-name" href="#jwt-Segment">jwt.Segment</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L149" target="_blank" rel="noopener" title="jwt.Segment on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub enum jwt.Segment { Header, Payload, Signature }
```

Compact JWS segment identifier reported in decoding errors.

<div class="ref-item" id="jwt-Validation-AudiencePolicy"><a class="ref-name" href="#jwt-Validation-AudiencePolicy">jwt.Validation.AudiencePolicy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L526" target="_blank" rel="noopener" title="jwt.Validation.AudiencePolicy on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub enum jwt.Validation.AudiencePolicy { Absent, Contains (str), RequireNonEmpty, Any }
```

Policy for validating the `aud` (audience) claim (RFC 7519 §4.1.3).

- `Absent`: Reject any token carrying an `aud` claim with `Error.InvalidAudience` (default).
- `Contains (str)`: Require `aud` to be present and contain the given entry.
- `RequireNonEmpty`: Require `aud` to be present and not an empty array (`[]`), matching `Audience.is_empty` (empty-string entries such as `""` and `[""]` are treated as present entries).
- `Any`: Accept tokens whether `aud` is absent or present with any value.


## Functions

<div class="ref-item" id="jwt-peek_header"><a class="ref-name" href="#jwt-peek_header">jwt.peek_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/verify.blood#L460" target="_blank" rel="noopener" title="jwt.peek_header on GitHub">pkg/jwt/verify.blood ↗</a></div>

```blood sig
pub fn jwt.peek_header(token: str) -> UnverifiedHeader fails { Error }
```

Parses the unverified protected header of a compact JWS token using default `Limits`.

Use this only to read routing hints such as `kid` before choosing a `VerifyingKey`;
never trust its contents until `verify`, `verify_claims`, or `verify_typed` succeeds.

<div class="ref-item" id="jwt-peek_header_with"><a class="ref-name" href="#jwt-peek_header_with">jwt.peek_header_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/verify.blood#L465" target="_blank" rel="noopener" title="jwt.peek_header_with on GitHub">pkg/jwt/verify.blood ↗</a></div>

```blood sig
pub fn jwt.peek_header_with(token: str, limits: Limits) -> UnverifiedHeader fails { Error }
```

Parses the unverified protected header of a compact JWS token using custom `limits`.

<div class="ref-item" id="jwt-peek_raw_header_with"><a class="ref-name" href="#jwt-peek_raw_header_with">jwt.peek_raw_header_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/verify.blood#L482" target="_blank" rel="noopener" title="jwt.peek_raw_header_with on GitHub">pkg/jwt/verify.blood ↗</a></div>

```blood sig
pub fn jwt.peek_raw_header_with(token: str, limits: Limits = Limits.default()) -> RawHeader fails { Error }
```

Parses the unverified protected header of a compact JWS token using `limits`, retaining `alg`
as a raw `str` for algorithms outside `Algorithm` (such as `RS256` or `ES256`).

Enforces compact framing, applicable pre-decode `Limits` (`max_token_bytes`,
`max_header_bytes`, `max_header_fields`, and `max_payload_bytes`), strict unpadded base64url
header decoding, UTF-8/surrogate rejection, top-level duplicate-key rejection (including
Unicode escapes), and `crit`/`b64`/`zip`/`enc` rejection. Payload and signature segments are
not decoded. When `alg` is evaluated, empty or `"none"` (ASCII case-insensitive) values are
rejected with `Error.UnsupportedAlgorithm` (an unsecured token with an empty signature fails
`Error.MalformedToken` during compact framing). Never trust the returned fields until
`verify_with` succeeds.

<div class="ref-item" id="jwt-sign"><a class="ref-name" href="#jwt-sign">jwt.sign</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/encode.blood#L309" target="_blank" rel="noopener" title="jwt.sign on GitHub">pkg/jwt/encode.blood ↗</a></div>

```blood sig
pub fn jwt.sign(header: Header, claims: Claims, key: SigningKey) -> str needs { crypto.Crypto } fails { Error }
```

Signs registered `claims` into a compact JWS JWT string.

<div class="ref-item" id="jwt-sign_into"><a class="ref-name" href="#jwt-sign_into">jwt.sign_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/encode.blood#L296" target="_blank" rel="noopener" title="jwt.sign_into on GitHub">pkg/jwt/encode.blood ↗</a></div>

```blood sig
pub fn jwt.sign_into(header: Header, claims: Claims, key: SigningKey, mut out: std.bytes.Bytes) needs { crypto.Crypto } fails { Error }
```

Appends a signed compact JWT for registered `claims` into `out`.

Reusing a pre-allocated `out` buffer achieves zero heap allocations for headers `<= 128` B
and payloads `<= 2048` B.

<div class="ref-item" id="jwt-sign_raw_payload"><a class="ref-name" href="#jwt-sign_raw_payload">jwt.sign_raw_payload</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/encode.blood#L435" target="_blank" rel="noopener" title="jwt.sign_raw_payload on GitHub">pkg/jwt/encode.blood ↗</a></div>

```blood sig
pub fn jwt.sign_raw_payload(header: Header, payload_json: [u8], key: SigningKey) -> str needs { crypto.Crypto } fails { Error }
```

Validates that `payload_json` is a single strict RFC 8259 JSON object with no duplicate
top-level member names, then signs it into a compact JWS JWT string.

<div class="ref-item" id="jwt-sign_raw_payload_into"><a class="ref-name" href="#jwt-sign_raw_payload_into">jwt.sign_raw_payload_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/encode.blood#L422" target="_blank" rel="noopener" title="jwt.sign_raw_payload_into on GitHub">pkg/jwt/encode.blood ↗</a></div>

```blood sig
pub fn jwt.sign_raw_payload_into(header: Header, payload_json: [u8], key: SigningKey, mut out: std.bytes.Bytes) needs { crypto.Crypto } fails { Error }
```

Validates that `payload_json` is a single strict RFC 8259 JSON object with no duplicate
top-level member names, then appends a signed compact JWT to `out`.

<div class="ref-item" id="jwt-sign_typed"><a class="ref-name" href="#jwt-sign_typed">jwt.sign_typed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/encode.blood#L405" target="_blank" rel="noopener" title="jwt.sign_typed on GitHub">pkg/jwt/encode.blood ↗</a></div>

```blood sig
pub fn jwt.sign_typed<T: std.Json>(header: Header, payload: T, key: SigningKey) -> str needs { crypto.Crypto } fails { Error }
```

Signs any `T: std.Json` object payload into a compact JWS JWT string.

<div class="ref-item" id="jwt-sign_typed_into"><a class="ref-name" href="#jwt-sign_typed_into">jwt.sign_typed_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/encode.blood#L384" target="_blank" rel="noopener" title="jwt.sign_typed_into on GitHub">pkg/jwt/encode.blood ↗</a></div>

```blood sig
pub fn jwt.sign_typed_into<T: std.Json>(header: Header, payload: T, key: SigningKey, mut out: std.bytes.Bytes) needs { crypto.Crypto } fails { Error }
```

Appends a signed compact JWT for any `T: std.Json` object payload into `out`.

Fails `Error.PayloadNotObject` if `payload` does not serialize to a JSON object.

<div class="ref-item" id="jwt-validate_claims"><a class="ref-name" href="#jwt-validate_claims">jwt.validate_claims</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/verify.blood#L875" target="_blank" rel="noopener" title="jwt.validate_claims on GitHub">pkg/jwt/verify.blood ↗</a></div>

```blood sig
pub fn jwt.validate_claims(claims: Claims, validation: Validation) fails { Error }
```

Validates registered `claims` against `validation` using the supplied `validation.now`
timestamp and `validation.leeway` (overflow-safe).

<div class="ref-item" id="jwt-verify"><a class="ref-name" href="#jwt-verify">jwt.verify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/verify.blood#L1027" target="_blank" rel="noopener" title="jwt.verify on GitHub">pkg/jwt/verify.blood ↗</a></div>

```blood sig
pub fn jwt.verify(token: str, key: VerifyingKey, validation: Validation) -> Token needs { crypto.Crypto } fails { Error }
```

Verifies a compact JWT's signature and registered claims, returning the verified header,
registered `Claims`, and strict-JSON `payload_json`.

<div class="ref-item" id="jwt-verify_claims"><a class="ref-name" href="#jwt-verify_claims">jwt.verify_claims</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/verify.blood#L978" target="_blank" rel="noopener" title="jwt.verify_claims on GitHub">pkg/jwt/verify.blood ↗</a></div>

```blood sig
pub fn jwt.verify_claims(token: str, key: VerifyingKey, validation: Validation) -> VerifiedClaims needs { crypto.Crypto } fails { Error }
```

Verifies a compact JWT's signature and registered claims, returning the verified header and
registered `Claims` without allocating a copy of the raw payload JSON.

<div class="ref-item" id="jwt-verify_typed"><a class="ref-name" href="#jwt-verify_typed">jwt.verify_typed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/verify.blood#L1148" target="_blank" rel="noopener" title="jwt.verify_typed on GitHub">pkg/jwt/verify.blood ↗</a></div>

```blood sig
pub fn jwt.verify_typed<T: std.Json>(token: str, key: VerifyingKey, validation: Validation) -> TypedToken<T> needs { crypto.Crypto } fails { Error }
```

Verifies a compact JWT's signature and registered claims, then decodes the verified payload
JSON into `T: std.Json`.

<div class="ref-item" id="jwt-verify_with"><a class="ref-name" href="#jwt-verify_with">jwt.verify_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/verify.blood#L1059" target="_blank" rel="noopener" title="jwt.verify_with on GitHub">pkg/jwt/verify.blood ↗</a></div>

```blood sig
pub fn jwt.verify_with(token: str, allowed_algs: [str], validation: Validation, max_sig_bytes: u64, verify_sig: (RawHeader, [u8], [u8]) -> bool) -> RawToken fails { Error }
```

Verifies a compact JWT using a caller-supplied signature callback for external algorithms
(such as `RS256`, `ES256`, or `PS384`), without requiring `crypto.Crypto` or extra dependencies.

Enforces RFC 8725 defenses before invoking `verify_sig`:
- `allowed_algs` must be non-empty (else `Error.EmptyAlgorithmPolicy`) and must not contain
  empty strings or `"none"` in any ASCII case (else `Error.UnsupportedAlgorithm`).
  `validation.allowed_algorithms` is ignored (never unioned with `allowed_algs`); pass
  `AlgorithmSet.empty`.
- `1 <= max_sig_bytes <= MAX_EXTERNAL_SIG_BYTES` (1024; stack-allocated buffer covering
  RSA-8192). `0` fails `Error.InvalidSignature`; values above `MAX_EXTERNAL_SIG_BYTES`
  fail `Error.TokenTooLarge`.
- Compact framing, `Limits`, strict unpadded base64url header/signature decoding, UTF-8 and
  surrogate rejection, duplicate-key rejection (including Unicode escapes),
  `crit`/`b64`/`zip`/`enc` rejection, exact (case-sensitive) `header.alg` membership in
  `allowed_algs`, `validation.required_typ`, and decoded signature length `<= max_sig_bytes`
  (else `Error.InvalidSignature`).
- Calls `verify_sig(header, signing_input, sig_bytes)` over `header_b64.payload_b64` **before**
  decoding the payload or running `validate_claims`; returning `false` fails
  `Error.InvalidSignature` without decoding, parsing, or validating payload contents.

The `verify_sig` callback must treat every field of `RawHeader` as untrusted until
verification succeeds, bind the selected key to the exact permitted algorithm, enforce
algorithm-specific signature length and format (`max_sig_bytes` is only an upper bound),
verify over the unchanged `signing_input`, and return `false` on missing keys, malformed
signatures, or verification failure.


## Constants

<div class="ref-item" id="jwt-MAX_EXTERNAL_SIG_BYTES"><a class="ref-name" href="#jwt-MAX_EXTERNAL_SIG_BYTES">jwt.MAX_EXTERNAL_SIG_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood#L245" target="_blank" rel="noopener" title="jwt.MAX_EXTERNAL_SIG_BYTES on GitHub">pkg/jwt/types.blood ↗</a></div>

```blood sig
pub const jwt.MAX_EXTERNAL_SIG_BYTES: u64
```

Maximum decoded signature length in bytes accepted by `verify_with` (1024 bytes; covers
RSA-8192 without heap allocation).


## Trait implementations

<p class="ref-impls"><code id="jwt-crypto_Wipe_for_SigningKey">std.crypto.Wipe for jwt.SigningKey</code> <code id="jwt-crypto_Wipe_for_VerifyingKey">std.crypto.Wipe for jwt.VerifyingKey</code> <code id="jwt-Eq_for_Algorithm">Eq for jwt.Algorithm</code> <code id="jwt-Eq_for_AlgorithmSet">Eq for jwt.AlgorithmSet</code> <code id="jwt-Eq_for_Audience">Eq for jwt.Audience</code> <code id="jwt-Eq_for_ClaimName">Eq for jwt.ClaimName</code> <code id="jwt-Eq_for_Claims">Eq for jwt.Claims</code> <code id="jwt-Eq_for_Error">Eq for jwt.Error</code> <code id="jwt-Eq_for_Header">Eq for jwt.Header</code> <code id="jwt-Eq_for_Limits">Eq for jwt.Limits</code> <code id="jwt-Eq_for_RawHeader">Eq for jwt.RawHeader</code> <code id="jwt-Eq_for_RawToken">Eq for jwt.RawToken</code> <code id="jwt-Eq_for_Segment">Eq for jwt.Segment</code> <code id="jwt-Eq_for_Token">Eq for jwt.Token</code> <code id="jwt-Eq_for_TypedToken">impl&lt;T> Eq for jwt.TypedToken&lt;T></code> <code id="jwt-Eq_for_UnverifiedHeader">Eq for jwt.UnverifiedHeader</code> <code id="jwt-Eq_for_Validation">Eq for jwt.Validation</code> <code id="jwt-Eq_for_VerifiedClaims">Eq for jwt.VerifiedClaims</code> <code id="jwt-Hash_for_Algorithm">Hash for jwt.Algorithm</code> <code id="jwt-Json_for_Audience">std.Json for jwt.Audience</code> <code id="jwt-Ord_for_Algorithm">Ord for jwt.Algorithm</code> <code id="jwt-Show_for_Algorithm">Show for jwt.Algorithm</code> <code id="jwt-Show_for_AlgorithmSet">Show for jwt.AlgorithmSet</code> <code id="jwt-Show_for_Audience">Show for jwt.Audience</code> <code id="jwt-Show_for_ClaimName">Show for jwt.ClaimName</code> <code id="jwt-Show_for_Claims">Show for jwt.Claims</code> <code id="jwt-Show_for_Error">Show for jwt.Error</code> <code id="jwt-Show_for_Header">Show for jwt.Header</code> <code id="jwt-Show_for_Limits">Show for jwt.Limits</code> <code id="jwt-Show_for_RawHeader">Show for jwt.RawHeader</code> <code id="jwt-Show_for_RawToken">Show for jwt.RawToken</code> <code id="jwt-Show_for_Segment">Show for jwt.Segment</code> <code id="jwt-Show_for_SigningKey">std.Show for jwt.SigningKey</code> <code id="jwt-Show_for_Token">Show for jwt.Token</code> <code id="jwt-Show_for_TypedToken">impl&lt;T> Show for jwt.TypedToken&lt;T></code> <code id="jwt-Show_for_UnverifiedHeader">Show for jwt.UnverifiedHeader</code> <code id="jwt-Show_for_Validation">Show for jwt.Validation</code> <code id="jwt-Show_for_VerifiedClaims">Show for jwt.VerifiedClaims</code> <code id="jwt-Show_for_VerifyingKey">std.Show for jwt.VerifyingKey</code> <code id="jwt-Validation-Eq_for_AudiencePolicy">Eq for jwt.Validation.AudiencePolicy</code> <code id="jwt-Validation-Show_for_AudiencePolicy">Show for jwt.Validation.AudiencePolicy</code></p>


## Files

| File | Items |
|---|---|
| [pkg/jwt/encode.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/encode.blood) | 6 |
| [pkg/jwt/keys.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/keys.blood) | 19 |
| [pkg/jwt/types.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/types.blood) | 40 |
| [pkg/jwt/verify.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jwt/verify.blood) | 8 |
